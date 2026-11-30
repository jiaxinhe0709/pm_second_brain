import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { digest, inspectJira, loadStories, makeClient, normalTitle } from './jira-story-review.mjs';
import { authoredDescription, combineDrafts, validateRestrictedPayload } from './jira-reuse-preview.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const confirmation = 'PUSH-SENDING-EIM-6909';
const expectedSources = Array.from({ length: 11 }, (_, index) => `STORY-SEI-SND-${String(index + 1).padStart(3, '0')}`);
const protectedFields = ['summary', 'issuetype', 'status', 'priority', 'assignee', 'reporter', 'components', 'fixVersions', 'labels', 'duedate', 'parent'];

export function selectSending(plan, config) {
  assert.equal(plan.mode, 'REUSE_AND_CREATE_DRY_RUN');
  assert.equal(plan.base_url, 'https://jira.sage.com');
  assert.equal(plan.base_url, config.base_url);
  assert.equal(plan.project_key, 'EIM');
  assert.equal(plan.epic_key, 'EIM-6909');
  assert.equal(plan.epic_field_id, config.epic_field_id);
  assert.equal(plan.blockers.length, 0, 'Resolve saved-preview blockers first');
  const actions = plan.actions.filter(action => action.source_story_ids.some(id => id.startsWith('STORY-SEI-SND-')));
  assert.equal(actions.length, 3, 'Sending batch must contain exactly three Jira actions');
  assert.ok(actions.every(action => action.source_story_ids.every(id => id.startsWith('STORY-SEI-SND-'))), 'Batch mixes non-sending sources');
  const updates = actions.filter(action => action.action === 'update_existing');
  assert.equal(updates.length, 1);
  assert.equal(updates[0].key, 'EIM-6745', 'Only EIM-6745 may be updated');
  assert.deepEqual(updates[0].source_story_ids.toSorted(), expectedSources.slice(0, 9));
  assert.deepEqual(actions.filter(action => action.action === 'create_draft').flatMap(action => action.source_story_ids).toSorted(), expectedSources.slice(9));
  for (const action of actions) {
    validateRestrictedPayload(action, config);
    assert.ok(action.proposed_payload.fields.description.includes('Draft for review'));
    assert.ok(action.proposed_payload.fields.description.length <= 32767);
    for (const id of action.source_story_ids) assert.ok(action.proposed_payload.fields.description.includes(`Source story ID: ${id}`));
  }
  return actions;
}

export function findExisting(action, issues) {
  const matches = issues.filter(issue => {
    const description = String(issue.fields?.description || '');
    return action.source_story_ids.some(id => description.includes(`Source story ID: ${id}`))
      || (action.action === 'create_draft' && normalTitle(issue.fields?.summary || '') === normalTitle(action.summary));
  });
  assert.ok(matches.length <= 1, 'Multiple source/title matches exist; review duplicates manually');
  if (action.action === 'update_existing') {
    assert.ok(matches.every(issue => issue.key === action.key), 'Sending source identity already exists on another issue');
  }
  return matches[0] || null;
}

export function fieldHashes(fields) {
  return Object.fromEntries(protectedFields.map(field => [field, digest(JSON.stringify(fields[field] ?? null))]));
}

export function verifyExisting(fields, action, config, beforeHashes) {
  assert.equal(fields.description, action.proposed_payload.fields.description, 'Saved description differs from approved content');
  assert.equal(fields[config.epic_field_id], config.epic_key, 'Epic Link was not saved as requested');
  for (const field of protectedFields) {
    assert.equal(digest(JSON.stringify(fields[field] ?? null)), beforeHashes[field], `Protected field changed: ${field}. Stop and review; no automatic rollback.`);
  }
}

export function verifyCreated(fields, action, config) {
  assert.equal(fields.project?.key, config.project_key);
  assert.equal(fields.issuetype?.id, config.issue_type_id);
  assert.equal(fields.summary, action.summary);
  assert.equal(fields.description, action.proposed_payload.fields.description);
  assert.equal(fields[config.epic_field_id], config.epic_key);
}

export function makeSendingWriter(baseUrl, token, config, fetcher = fetch) {
  assert.equal(baseUrl, 'https://jira.sage.com');
  assert.ok(token && !/[\r\n]/.test(token));
  return async action => {
    validateRestrictedPayload(action, config);
    assert.ok(action.source_story_ids.every(id => expectedSources.includes(id)), 'Write is outside the Sending batch');
    const update = action.action === 'update_existing';
    assert.ok(!update || action.key === 'EIM-6745', 'Only the approved existing issue may be updated');
    assert.ok(update || (action.action === 'create_draft' && action.source_story_ids.length === 1 && expectedSources.slice(9).includes(action.source_story_ids[0])), 'Only the two approved new Sending drafts may be created');
    const endpoint = update ? '/rest/api/2/issue/EIM-6745' : '/rest/api/2/issue';
    let response;
    try {
      response = await fetcher(new URL(baseUrl + endpoint), {
        method: update ? 'PUT' : 'POST', redirect: 'error', signal: AbortSignal.timeout(30000),
        headers: { Authorization: `Bearer ${token}`, Accept: 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify(action.proposed_payload),
      });
    } catch {
      throw new Error('Jira write result is uncertain. Stop and reconcile the original attempt; do not retry blindly.');
    }
    if (!response.ok) throw new Error(`Jira write returned HTTP ${response.status}. Stop; inspect the original effect and permissions before any new attempt.`);
    if (update) return { key: 'EIM-6745', http_status: response.status };
    let result;
    try { result = await response.json(); } catch { throw new Error('Jira may have created the issue but its response was unreadable. Stop and reconcile; do not repeat POST.'); }
    assert.match(result.key || '', /^EIM-\d+$/, 'Create result has no reliable issue key; stop and reconcile before any retry');
    return { key: result.key, http_status: response.status };
  };
}

export async function saveJournal(filename, journal) {
  const temporary = filename + '.' + crypto.randomUUID() + '.tmp';
  const handle = await fs.open(temporary, 'wx', 0o600);
  try { await handle.writeFile(JSON.stringify(journal, null, 2) + '\n'); await handle.sync(); } finally { await handle.close(); }
  await fs.rename(temporary, filename);
  const directory = await fs.open(path.dirname(filename), 'r');
  try { await directory.sync(); } finally { await directory.close(); }
}

export async function getIssue(client, key, config) {
  assert.match(key, /^EIM-\d+$/);
  return client.get(`/rest/api/2/issue/${key}`, {
    fields: ['project', 'description', 'updated', config.epic_field_id, ...protectedFields].join(','),
  });
}

export async function main(args = process.argv.slice(2)) {
  assert.ok(args.length === 0 || (args.length === 2 && args[0] === '--live' && args[1] === confirmation), `Preview is the default. Live use requires --live ${confirmation}`);
  const live = args.length === 2;
  execFileSync(process.execPath, [path.join(root, 'tools/story-review.mjs'), '--check', 'sending'], { cwd: root, stdio: 'inherit' });
  process.loadEnvFile(path.join(root, '.env'));
  const configured = JSON.parse(await fs.readFile(path.join(root, 'config/jira-story-review.json'), 'utf8'));
  const client = makeClient(configured.base_url, process.env.JIRA_PAT);
  const inspection = await inspectJira(client, configured);
  assert.equal(inspection.blockers.length, 0, 'Resolve current Jira metadata/access blockers first');
  const config = inspection.config;
  const plan = JSON.parse(await fs.readFile(path.join(root, '.jira-story-review.local/reuse-preview/plan.json'), 'utf8'));
  const actions = selectSending(plan, config);
  const stories = new Map((await loadStories()).map(story => [story.id, story]));
  for (const action of actions) {
    const group = action.source_story_ids.map(id => stories.get(id));
    assert.ok(group.every(Boolean));
    for (const story of group) assert.equal(action.source_hashes[story.id], story.input_hash, `${story.id}: changed since the reviewed preview`);
    const content = action.action === 'update_existing' ? await authoredDescription(action.key, group) : combineDrafts(group);
    assert.equal(content.description, action.proposed_payload.fields.description, 'Proposed description changed since preview');
    if (action.authored_source_hash) assert.equal(content.source_hash, action.authored_source_hash);
    findExisting(action, inspection.issues);
  }
  const directory = path.join(root, '.jira-story-review.local/sending-push');
  await fs.mkdir(directory, { recursive: true, mode: 0o700 });
  const journalPath = path.join(directory, 'journal.json');
  let journal;
  try { journal = JSON.parse(await fs.readFile(journalPath, 'utf8')); } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    journal = { schema_version: 1, epic_key: config.epic_key, actions: {} };
  }
  assert.equal(journal.schema_version, 1);
  assert.equal(journal.epic_key, config.epic_key);
  for (const action of actions) {
    const identity = action.action === 'update_existing' ? action.key : action.source_story_ids[0];
    const entry = journal.actions[identity];
    const matched = findExisting(action, inspection.issues);
    if (entry) assert.equal(entry.payload_hash, digest(JSON.stringify(action.proposed_payload)), 'Journal content differs; do not reuse an earlier live approval');
    if (action.action === 'create_draft' && matched) {
      assert.ok(entry?.result_key === matched.key, `An existing issue matches ${action.summary}; link/review it instead of creating or silently updating it`);
    }
    if (entry && entry.stage !== 'verified') {
      assert.ok(entry.result_key, 'An earlier Sending write has an uncertain result without a saved key. Reconcile manually; no automatic POST retry.');
      const current = await getIssue(client, entry.result_key, config);
      if (action.action === 'update_existing') verifyExisting(current.fields, action, config, entry.before_field_hashes);
      else verifyCreated(current.fields, action, config);
      entry.stage = 'verified';
      entry.verified_at = new Date().toISOString();
      if (live) await saveJournal(journalPath, journal);
    }
    if (entry?.stage === 'verified') {
      const current = await getIssue(client, entry.result_key, config);
      if (action.action === 'update_existing') verifyExisting(current.fields, action, config, entry.before_field_hashes);
      else verifyCreated(current.fields, action, config);
      console.log(`Already verified: ${entry.result_key}. No repeated write.`);
      continue;
    }
    if (action.action === 'update_existing') {
      const current = await getIssue(client, action.key, config);
      const snapshot = Object.fromEntries(protectedFields.map(field => [field, current.fields[field] ?? null]));
      assert.equal(digest(JSON.stringify(snapshot)), action.before_protected_fields_hash, 'Existing issue fields changed since preview; generate and review a new preview');
      assert.equal(digest(current.fields.description || ''), action.before_description_hash, 'Existing description changed since preview');
      assert.equal(current.fields.updated, action.before_updated, 'Existing issue changed since preview');
      assert.equal(current.fields[config.epic_field_id] || null, action.before_epic);
      const metadata = await client.get(`/rest/api/2/issue/${action.key}/editmeta`);
      assert.ok(metadata.fields?.description && metadata.fields?.[config.epic_field_id], 'Description/Epic Link is not editable');
    }
  }
  console.log(`Sending preflight passed: 1 existing issue + 2 new drafts; ${inspection.issues.length} visible issues checked.`);
  if (!live) { console.log('Preview only. 0 Jira writes.'); return; }
  const lockPath = path.join(directory, 'live.lock');
  const lock = await fs.open(lockPath, 'wx', 0o600);
  try {
    const write = makeSendingWriter(config.base_url, process.env.JIRA_PAT, config);
    for (const action of actions) {
      const identity = action.action === 'update_existing' ? action.key : action.source_story_ids[0];
      if (journal.actions[identity]?.stage === 'verified') continue;
      let before;
      if (action.action === 'update_existing') {
        before = await getIssue(client, action.key, config);
        assert.equal(before.fields.updated, action.before_updated, 'Existing issue changed immediately before write; stop');
        assert.equal(digest(before.fields.description || ''), action.before_description_hash);
      } else {
        const search = await client.get('/rest/api/2/search', {
          jql: `project = EIM AND text ~ "${action.source_story_ids[0]}"`, maxResults: 100,
          fields: ['summary', 'description', config.epic_field_id].join(','),
        });
        assert.ok(Number.isInteger(search.total) && search.total <= 100 && search.issues.length === search.total, 'Immediate duplicate check is incomplete');
        assert.equal(findExisting(action, search.issues), null, 'A source/title duplicate appeared immediately before creation');
      }
      const entry = {
        stage: 'attempt_started', action: action.action, source_story_ids: action.source_story_ids,
        payload_hash: digest(JSON.stringify(action.proposed_payload)), started_at: new Date().toISOString(),
        ...(before ? { before_field_hashes: fieldHashes(before.fields), existing_key: action.key } : {}),
      };
      journal.actions[identity] = entry;
      await saveJournal(journalPath, journal);
      try {
        const result = await write(action);
        entry.result_key = result.key;
        entry.http_status = result.http_status;
        entry.stage = 'write_returned';
        await saveJournal(journalPath, journal);
        const saved = await getIssue(client, result.key, config);
        if (action.action === 'update_existing') verifyExisting(saved.fields, action, config, entry.before_field_hashes);
        else verifyCreated(saved.fields, action, config);
        entry.stage = 'verified';
        entry.verified_at = new Date().toISOString();
        entry.actual_initial_status = saved.fields.status?.name;
        await saveJournal(journalPath, journal);
        console.log(`Verified ${action.action}: ${result.key} | ${saved.fields.summary} | status ${saved.fields.status?.name}`);
      } catch {
        entry.stage = 'uncertain';
        await saveJournal(journalPath, journal);
        throw new Error(`Stopped at ${identity}. The effect needs reconciliation; no automatic retry or later batch action was attempted.`);
      }
    }
    console.log('Sending batch complete. Existing protected fields verified unchanged. No other journey was written.');
  } finally {
    await lock.close();
    await fs.unlink(lockPath);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch(error => { console.error(`Sending batch stopped: ${error.message}`); process.exitCode = 1; });
}