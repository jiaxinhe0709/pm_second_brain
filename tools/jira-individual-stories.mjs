import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { digest, inspectJira, loadStories, makeClient, normalTitle } from './jira-story-review.mjs';
import { combineDrafts, validateRestrictedPayload } from './jira-reuse-preview.mjs';
import { fieldHashes, getIssue, saveJournal, verifyCreated, verifyExisting } from './jira-push-sending.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const scopes = {
  onboarding: {
    ids: Array.from({ length: 8 }, (_, index) => `STORY-SEI-ONB-${String(index + 1).padStart(3, '0')}`),
    updates: { 'STORY-SEI-ONB-006': 'EIM-6744', 'STORY-SEI-ONB-004': 'EIM-6746' },
    keep: {},
  },
  sending: {
    ids: Array.from({ length: 11 }, (_, index) => `STORY-SEI-SND-${String(index + 1).padStart(3, '0')}`),
    updates: { 'STORY-SEI-SND-006': 'EIM-6745' },
    keep: { 'STORY-SEI-SND-010': 'EIM-6998', 'STORY-SEI-SND-011': 'EIM-6999' },
  },
  receiving: {
    ids: [1, 3, 4, 5, 6, 7, 8, 9, 10, 12].map(number => `STORY-SEI-RCV-${String(number).padStart(3, '0')}`),
    updates: { 'STORY-SEI-RCV-001': 'EIM-6747', 'STORY-SEI-RCV-008': 'EIM-6748' },
    keep: {},
  },
  lifecycle: {
    ids: Array.from({ length: 8 }, (_, index) => `STORY-SEI-LIF-${String(index + 1).padStart(3, '0')}`),
    updates: { 'STORY-SEI-LIF-001': 'EIM-6758', 'STORY-SEI-LIF-003': 'EIM-6749' },
    keep: {},
  },
  offboarding: {
    ids: Array.from({ length: 7 }, (_, index) => `STORY-SEI-OFF-${String(index + 1).padStart(3, '0')}`),
    updates: {},
    keep: {},
  },
};

export function actionFor(story, scope, config, mapping = null, allStories = []) {
  assert.ok(scope.ids.includes(story.id));
  assert.ok(!scope.keep[story.id], 'Retained issue must not be written');
  let description = combineDrafts([story]).description;
  if (mapping) {
    const related = allStories.filter(item => item.id !== story.id).map(item => {
      assert.match(mapping[item.id] || '', /^EIM-\d+$/, 'Resolve every related issue before narrowing a description');
      return `* [${item.title}|https://jira.sage.com/browse/${mapping[item.id]}]`;
    });
    description = description.replace('\nh2. ERP use cases\n', `\nh3. Related stories\n\n${related.join('\n')}\n\nh2. ERP use cases\n`);
  }
  const key = scope.updates[story.id];
  return { action: key ? 'update_existing' : 'create_draft', key: key || null, summary: story.title, source_story_ids: [story.id],
    proposed_payload: { fields: key ? { description, [config.epic_field_id]: config.epic_key } : {
      project: { key: config.project_key }, issuetype: { id: config.issue_type_id }, summary: story.title,
      description, [config.epic_field_id]: config.epic_key,
    } } };
}

export function validateIndividual(action, scope, config) {
  assert.equal(config.base_url, 'https://jira.sage.com');
  assert.equal(config.project_key, 'EIM');
  assert.equal(config.epic_key, 'EIM-6909');
  validateRestrictedPayload(action, config);
  assert.equal(action.source_story_ids.length, 1);
  const id = action.source_story_ids[0];
  assert.ok(scope.ids.includes(id) && !scope.keep[id], 'Action is outside the authorised group');
  assert.equal(action.key, scope.updates[id] || null);
  assert.equal(action.action, scope.updates[id] ? 'update_existing' : 'create_draft');
  assert.ok(action.proposed_payload.fields.description.includes('Draft for review'));
  assert.ok(action.proposed_payload.fields.description.length <= 32767);
  for (const otherId of scope.ids) assert.equal(action.proposed_payload.fields.description.includes(`Source story ID: ${otherId}`), otherId === id, 'Description has duplicate or missing source ownership');
}

export function matchesFor(story, issues, scope) {
  const transferringFrom = new Set(Object.values(scope.updates));
  const matches = issues.filter(issue => !transferringFrom.has(issue.key) && (
    String(issue.fields?.description || '').includes(`Source story ID: ${story.id}`)
    || normalTitle(issue.fields?.summary || '') === normalTitle(story.title)
  ));
  assert.ok(matches.length <= 1, `${story.id}: multiple existing matches need review`);
  return matches[0] || null;
}

export function makeIndividualWriter(scope, config, token, fetcher = fetch) {
  assert.ok(token && !/[\r\n]/.test(token));
  return async action => {
    validateIndividual(action, scope, config);
    const update = action.action === 'update_existing';
    let response;
    try {
      response = await fetcher(new URL(config.base_url + (update ? `/rest/api/2/issue/${action.key}` : '/rest/api/2/issue')), {
        method: update ? 'PUT' : 'POST', redirect: 'error', signal: AbortSignal.timeout(30000),
        headers: { Authorization: `Bearer ${token}`, Accept: 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify(action.proposed_payload),
      });
    } catch { throw new Error('Write result is uncertain. Reconcile the original effect; do not retry automatically.'); }
    if (!response.ok) throw new Error(`Jira returned HTTP ${response.status}; stop and review the original effect before another attempt.`);
    if (update) return { key: action.key, http_status: response.status };
    let body;
    try { body = await response.json(); } catch { throw new Error('Creation may have succeeded but its response is unreadable. Do not retry POST.'); }
    assert.match(body.key || '', /^EIM-\d+$/, 'Creation has no reliable key; reconcile before retrying');
    return { key: body.key, http_status: response.status };
  };
}

function snapshot(issue, config) {
  return { protected: fieldHashes(issue.fields), description_hash: digest(issue.fields.description || ''),
    updated: issue.fields.updated, epic: issue.fields[config.epic_field_id] || null };
}

function sameSnapshot(current, expected, config) {
  assert.deepEqual(snapshot(current, config), expected, 'Existing issue changed; do not overwrite concurrent edits');
}

async function checkOldTarget(journey, issue, config) {
  if (journey === 'sending') {
    const old = JSON.parse(await fs.readFile(path.join(root, '.jira-story-review.local/sending-push/journal.json'), 'utf8'));
    assert.equal(old.actions['EIM-6745']?.stage, 'verified');
    assert.equal(digest(JSON.stringify({ fields: { description: issue.fields.description, [config.epic_field_id]: config.epic_key } })), old.actions['EIM-6745'].payload_hash, 'Published consolidated Sending description changed; review it before splitting');
  } else {
    const preview = JSON.parse(await fs.readFile(path.join(root, '.jira-story-review.local/reuse-preview/plan.json'), 'utf8'));
    const original = preview.actions.find(action => action.key === issue.key);
    assert.ok(original);
    assert.equal(digest(issue.fields.description || ''), original.before_description_hash, `${issue.key}: original description changed since preview`);
    assert.equal(digest(JSON.stringify(Object.fromEntries(preview.unchanged_fields.map(field => [field, issue.fields[field] ?? null])))), original.before_protected_fields_hash, `${issue.key}: protected fields changed since preview`);
  }
}

export async function main(args = process.argv.slice(2)) {
  if (args.includes('--live')) {
    try {
      await fs.access(path.join(root, '.jira-story-review.local/outcome-consolidation/journal.json'));
      throw new Error('Outcome consolidation exists. Do not restore individual-story payloads; use the current outcome review.');
    } catch (error) { if (error.code !== 'ENOENT') throw error; }
  }
  const journey = args[0];
  const scope = scopes[journey];
  assert.ok(scope, 'Select onboarding, sending, receiving, lifecycle or offboarding');
  const live = args.length === 3 && args[1] === '--live' && args[2] === `PUSH-INDIVIDUAL-${journey.toUpperCase()}`;
  assert.ok(args.length === 1 || live, 'Default is preview; live requires the exact group confirmation');
  execFileSync(process.execPath, [path.join(root, 'tools/story-review.mjs'), '--check', journey], { cwd: root, stdio: 'inherit' });
  process.loadEnvFile(path.join(root, '.env'));
  const configured = JSON.parse(await fs.readFile(path.join(root, 'config/jira-story-review.json'), 'utf8'));
  const client = makeClient(configured.base_url, process.env.JIRA_PAT);
  const inspection = await inspectJira(client, configured);
  assert.equal(inspection.blockers.length, 0, 'Resolve current API metadata/access blockers');
  const config = inspection.config;
  const stories = (await loadStories()).filter(story => story.journey === journey);
  assert.deepEqual(stories.map(story => story.id).toSorted(), scope.ids.toSorted());
  const directory = path.join(root, '.jira-story-review.local/individual-stories', journey);
  await fs.mkdir(directory, { recursive: true, mode: 0o700 });
  const journalPath = path.join(directory, 'journal.json');
  let journal;
  try { journal = JSON.parse(await fs.readFile(journalPath, 'utf8')); } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    journal = { schema_version: 1, journey, epic_key: config.epic_key, entries: {}, mapping: { ...scope.updates, ...scope.keep } };
  }
  assert.equal(journal.journey, journey);
  assert.equal(journal.epic_key, config.epic_key);
  const plan = { journey, generated_at: new Date().toISOString(), writes_enabled: false, snapshots: {},
    source_hashes: Object.fromEntries(stories.map(story => [story.id, story.input_hash])), mapping: journal.mapping, actions: [] };
  for (const story of stories) {
    if (scope.keep[story.id]) {
      const current = await getIssue(client, scope.keep[story.id], config);
      assert.equal(current.fields[config.epic_field_id], config.epic_key);
      assert.ok(String(current.fields.description).includes(`Source story ID: ${story.id}`));
      plan.snapshots[current.key] = snapshot(current, config);
      continue;
    }
    const action = actionFor(story, scope, config);
    validateIndividual(action, scope, config);
    plan.actions.push(action);
    const entry = journal.entries[story.id];
    if (scope.updates[story.id]) {
      const current = await getIssue(client, action.key, config);
      assert.equal(current.fields.project.key, config.project_key);
      assert.equal(current.fields.issuetype.id, config.issue_type_id);
      assert.ok(!current.fields[config.epic_field_id] || current.fields[config.epic_field_id] === config.epic_key);
      if (!entry) await checkOldTarget(journey, current, config);
      plan.snapshots[action.key] = snapshot(current, config);
      const metadata = await client.get(`/rest/api/2/issue/${action.key}/editmeta`);
      assert.ok(metadata.fields?.description && metadata.fields?.[config.epic_field_id]);
    } else {
      if (entry) assert.equal(entry.payload_hash, digest(JSON.stringify(action.proposed_payload)), 'Source changed after an earlier attempt');
      const match = matchesFor(story, inspection.issues, scope);
      const key = entry?.result_key || match?.key;
      if (entry && !key) throw new Error(`${story.id}: prior creation is uncertain without a key; reconcile manually`);
      if (entry?.result_key && match) assert.equal(entry.result_key, match.key);
      if (key) {
        verifyCreated((await getIssue(client, key, config)).fields, action, config);
        journal.mapping[story.id] = key;
        if (live) { journal.entries[story.id] = { ...entry, stage: 'verified', result_key: key, payload_hash: digest(JSON.stringify(action.proposed_payload)) }; await saveJournal(journalPath, journal); }
      }
    }
  }
  await fs.writeFile(path.join(directory, 'plan.json'), JSON.stringify(plan, null, 2) + '\n', { mode: 0o600 });
  const creates = plan.actions.filter(action => action.action === 'create_draft' && !journal.mapping[action.source_story_ids[0]]);
  console.log(`${journey} preflight: ${creates.length} missing stories, ${Object.keys(scope.updates).length} scoped updates, ${Object.keys(scope.keep).length} retained unchanged; ${inspection.issues.length} visible issues checked.`);
  if (!live) { console.log('Preview only. 0 Jira writes.'); return; }
  const lockPath = path.join(root, '.jira-story-review.local/sending-push/live.lock');
  const lock = await fs.open(lockPath, 'wx', 0o600);
  try {
    const write = makeIndividualWriter(scope, config, process.env.JIRA_PAT);
    for (const action of creates) {
      const id = action.source_story_ids[0];
      const story = stories.find(item => item.id === id);
      const search = await client.get('/rest/api/2/search', { jql: `project = EIM AND (text ~ "${id}" OR summary ~ "${story.title.replace(/["\\]/g, '')}")`, maxResults: 100, fields: 'summary,description' });
      assert.ok(Number.isInteger(search.total) && search.total <= 100 && search.issues.length === search.total, 'Immediate duplicate check is incomplete');
      assert.equal(matchesFor(story, search.issues, scope), null, 'A duplicate appeared immediately before creation');
      const entry = { stage: 'attempt_started', payload_hash: digest(JSON.stringify(action.proposed_payload)), started_at: new Date().toISOString() };
      journal.entries[id] = entry;
      await saveJournal(journalPath, journal);
      try {
        const result = await write(action);
        entry.result_key = result.key;
        entry.stage = 'write_returned';
        await saveJournal(journalPath, journal);
        const current = await getIssue(client, result.key, config);
        verifyCreated(current.fields, action, config);
        entry.stage = 'verified';
        journal.mapping[id] = result.key;
        await saveJournal(journalPath, journal);
        console.log(`Created and verified ${result.key} | ${current.fields.summary} | ${current.fields.status?.name}`);
      } catch { throw new Error(`${id}: write needs reconciliation; no automatic retry. Existing broad descriptions have not yet been narrowed.`); }
    }
    const currentSources = new Map((await loadStories()).map(story => [story.id, story]));
    for (const story of stories) assert.equal(currentSources.get(story.id).input_hash, plan.source_hashes[story.id], 'Source changed during batch; stop before updates');
    for (const story of stories.filter(item => scope.updates[item.id])) {
      const action = actionFor(story, scope, config, journal.mapping, stories);
      validateIndividual(action, scope, config);
      const prior = journal.entries[story.id];
      if (prior) assert.equal(prior.payload_hash, digest(JSON.stringify(action.proposed_payload)), 'Update differs from the earlier attempt');
      const before = await getIssue(client, action.key, config);
      if (prior && before.fields.description === action.proposed_payload.fields.description) {
        verifyExisting(before.fields, action, config, prior.before_field_hashes);
        prior.stage = 'verified';
        await saveJournal(journalPath, journal);
        continue;
      }
      assert.ok(!prior, 'Earlier update is unresolved; reconcile before repeating PUT');
      sameSnapshot(before, plan.snapshots[action.key], config);
      const entry = { stage: 'attempt_started', result_key: action.key, payload_hash: digest(JSON.stringify(action.proposed_payload)), before_field_hashes: fieldHashes(before.fields), started_at: new Date().toISOString() };
      journal.entries[story.id] = entry;
      await saveJournal(journalPath, journal);
      try {
        await write(action);
        entry.stage = 'write_returned';
        await saveJournal(journalPath, journal);
        verifyExisting((await getIssue(client, action.key, config)).fields, action, config, entry.before_field_hashes);
        entry.stage = 'verified';
        await saveJournal(journalPath, journal);
        console.log(`Updated and verified ${action.key}: individual scope, related-story links, protected fields unchanged.`);
      } catch { throw new Error(`${action.key}: update needs reconciliation; created keys are journalled. No automatic retry.`); }
    }
    const ownership = new Map(scope.ids.map(id => [id, []]));
    const results = [];
    for (const story of stories) {
      const key = journal.mapping[story.id];
      const current = await getIssue(client, key, config);
      assert.equal(current.fields[config.epic_field_id], config.epic_key);
      if (scope.keep[story.id]) sameSnapshot(current, plan.snapshots[key], config);
      for (const id of scope.ids) if (String(current.fields.description).includes(`Source story ID: ${id}`)) ownership.get(id).push(key);
      results.push({ id: story.id, key, title: current.fields.summary, status: current.fields.status?.name });
    }
    assert.equal(new Set(results.map(item => item.key)).size, scope.ids.length);
    for (const [id, owners] of ownership) assert.deepEqual(owners, [journal.mapping[id]], `${id}: coverage is missing or duplicated`);
    journal.stage = 'complete';
    journal.results = results;
    journal.verified_at = new Date().toISOString();
    await saveJournal(journalPath, journal);
    const lines = [`# ${journey} individual-story receipt`, '', `Applied and verified: ${results.length} separate stories under EIM-6909.`, '',
      'Existing titles, status, releases, Components, Labels and other protected fields were preserved. New issues use only required creation fields plus Epic Link and remain Draft for review in their descriptions. Source ownership occurs exactly once across this set.', '',
      '| Story | Status |', '|---|---|', ...results.map(item => `| [${item.key} - ${item.title}](https://jira.sage.com/browse/${item.key}) | ${item.status} |`), '',
      'The journal is the current per-story mapping. Earlier consolidated previews and receipts are historical. The batch made no workflow transitions or implementation-approval decisions.', ''];
    await fs.writeFile(path.join(directory, 'README.md'), lines.join('\n'), { mode: 0o600 });
    console.log(`${journey} complete: ${results.length} distinct issues, unique source coverage and protected fields verified.`);
  } finally { await lock.close(); await fs.unlink(lockPath); }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main().catch(error => { console.error(`Individual-story batch stopped: ${error.message}`); process.exitCode = 1; });