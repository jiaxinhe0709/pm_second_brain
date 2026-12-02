import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { digest, makeClient } from './jira-story-review.mjs';
import { fieldHashes, saveJournal } from './jira-push-sending.mjs';
import { loadOutcomes, outcomeFile, assertPublicationAllowed } from './jira-consolidate-outcomes.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const directory = path.join(root, '.jira-story-review.local/context-refresh');
const checkedFields = [...Object.keys(fieldHashes({})), 'description', 'project', 'resolution', 'customfield_10800'];

export function splitContext(text, jira = true) {
  const start = jira ? 'h2. Context\n' : '## Context\n';
  const end = jira ? '\nh2. Acceptance Criteria\n' : '\n## Acceptance Criteria\n';
  const startIndex = text.indexOf(start);
  const endIndex = text.indexOf(end);
  assert.ok(startIndex >= 0 && endIndex > startIndex, 'Expected one Context before Acceptance Criteria');
  assert.equal(text.indexOf(start, startIndex + start.length), -1);
  assert.equal(text.indexOf(end, endIndex + end.length), -1);
  return { before: text.slice(0, startIndex + start.length), context: text.slice(startIndex + start.length, endIndex), after: text.slice(endIndex) };
}

export function verifyContextOnly(before, after, jira = true) {
  const left = splitContext(before, jira);
  const right = splitContext(after, jira);
  assert.equal(left.before, right.before, 'Text before Context changed');
  assert.equal(left.after, right.after, 'Acceptance criteria or later sections changed');
}

export function immutableFields(fields) {
  return Object.fromEntries(checkedFields.filter(field => field !== 'description').map(field => [field, digest(JSON.stringify(fields[field] ?? null))]));
}

export function validateContextUpdate(key, payload, approved, beforeDescription) {
  assert.ok(Object.hasOwn(approved, key), 'Issue is outside the 16 non-Onboarding outcomes');
  assert.deepEqual(Object.keys(payload), ['fields']);
  assert.deepEqual(Object.keys(payload.fields), ['description'], 'Only Description may change');
  assert.equal(payload.fields.description, approved[key]);
  assert.ok(payload.fields.description.length <= 32767);
  verifyContextOnly(beforeDescription, payload.fields.description);
}

export function makeContextWriter(token, approved, beforeDescriptions, fetcher = fetch) {
  assert.ok(token && !/[\r\n]/.test(token));
  return async (key, payload) => {
    validateContextUpdate(key, payload, approved, beforeDescriptions[key]);
    let response;
    try { response = await fetcher(`https://jira.sage.com/rest/api/2/issue/${key}`, { method: 'PUT', redirect: 'error', signal: AbortSignal.timeout(30000),
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/json', 'Content-Type': 'application/json' }, body: JSON.stringify(payload) }); }
    catch { throw new Error('Context update result is uncertain. Reconcile this key; no automatic retry.'); }
    if (!response.ok) throw new Error(`Jira returned HTTP ${response.status}. Stop and reconcile before retrying.`);
  };
}

async function json(filename, fallback) {
  try { return JSON.parse(await fs.readFile(filename, 'utf8')); } catch (error) { if (error.code !== 'ENOENT') throw error; return fallback; }
}

export async function main(args = process.argv.slice(2)) {
  const live = args.length === 2 && args[0] === '--live' && args[1] === 'REFRESH-16-OUTCOME-CONTEXTS';
  assert.ok(!args.length || live, 'Default is preview. Live requires --live REFRESH-16-OUTCOME-CONTEXTS');
  if (live) await assertPublicationAllowed();
  const data = await loadOutcomes();
  const consolidated = await json(path.join(root, '.jira-story-review.local/outcome-consolidation/journal.json'));
  assert.equal(consolidated.stage, 'complete');
  const outcomes = data.outcomes.filter(outcome => outcome.journey !== 'onboarding');
  assert.equal(outcomes.length, 16);
  const approved = Object.fromEntries(outcomes.map(outcome => [consolidated.mapping[outcome.id], outcome.description]));
  assert.equal(Object.keys(approved).length, 16);
  assert.ok(data.outcomes.filter(item => item.journey === 'onboarding').every(item => !Object.hasOwn(approved, consolidated.mapping[item.id])));
  const sourceHash = digest(JSON.stringify(outcomes.map(outcome => [outcome.id, outcome.hash])));
  await fs.mkdir(directory, { recursive: true, mode: 0o700 });
  const journalPath = path.join(directory, 'journal.json');
  const journal = await json(journalPath, { schema_version: 1, source_hash: sourceHash, entries: {} });
  assert.equal(journal.source_hash, sourceHash, 'Source changed after an earlier attempt');
  process.loadEnvFile(path.join(root, '.env'));
  const client = makeClient('https://jira.sage.com', process.env.JIRA_PAT);
  const read = key => client.get(`/rest/api/2/issue/${key}`, { fields: [...checkedFields, 'updated'].join(',') });
  const onboardingSnapshots = new Map();
  for (const outcome of data.outcomes.filter(item => item.journey === 'onboarding')) {
    const key = consolidated.mapping[outcome.id];
    onboardingSnapshots.set(key, digest(JSON.stringify((await read(key)).fields)));
  }
  const plan = [];
  const beforeDescriptions = {};
  for (const outcome of outcomes) {
    const key = consolidated.mapping[outcome.id];
    const current = await read(key);
    assert.equal(current.fields.project.key, 'EIM');
    assert.equal(current.fields.customfield_10800, 'EIM-6909');
    assert.equal(current.fields.summary, outcome.title);
    assert.ok(current.fields.description.includes(`Source story ID: ${outcome.id}`));
    const payload = { fields: { description: outcome.description } };
    validateContextUpdate(key, payload, approved, current.fields.description);
    const entry = journal.entries[key];
    if (entry) {
      assert.equal(current.fields.description, outcome.description, 'Earlier update is unresolved; reconcile before retrying');
      assert.deepEqual(immutableFields(current.fields), entry.before_fields);
    }
    const localPath = path.join(root, outcomeFile(outcome));
    const local = await fs.readFile(localPath, 'utf8');
    verifyContextOnly(local, outcome.markdown, false);
    const metadata = await client.get(`/rest/api/2/issue/${key}/editmeta`);
    assert.ok(metadata.fields?.description);
    beforeDescriptions[key] = current.fields.description;
    plan.push({ key, id: outcome.id, title: outcome.title, payload, before_fields: immutableFields(current.fields),
      snapshot: digest(JSON.stringify(current.fields)), local_hash: digest(local), local_file: outcomeFile(outcome), local_markdown: outcome.markdown,
      changed: current.fields.description !== outcome.description });
  }
  await fs.writeFile(path.join(directory, 'plan.json'), JSON.stringify({ generated_at: new Date().toISOString(), jira_writes_enabled: false, actions: plan }, null, 2) + '\n', { mode: 0o600 });
  console.log(`Context preflight: ${plan.filter(item => item.changed).length} Context-only updates; 3 Onboarding stories excluded. All acceptance criteria and later sections match.`);
  if (!live) { console.log('Preview only. 0 Jira writes.'); return; }
  const lockPath = path.join(root, '.jira-story-review.local/sending-push/live.lock');
  const lock = await fs.open(lockPath, 'wx', 0o600);
  try {
    const write = makeContextWriter(process.env.JIRA_PAT, approved, beforeDescriptions);
    assert.equal(digest(JSON.stringify((await loadOutcomes()).outcomes.filter(item => item.journey !== 'onboarding').map(item => [item.id, item.hash]))), sourceHash);
    for (const action of plan) {
      const current = await read(action.key);
      assert.equal(digest(JSON.stringify(current.fields)), action.snapshot, `${action.key}: concurrent edit`);
      const localPath = path.join(root, action.local_file);
      assert.equal(digest(await fs.readFile(localPath, 'utf8')), action.local_hash, 'Local draft was edited after preflight');
      if (action.changed) {
        assert.ok(!journal.entries[action.key]);
        journal.entries[action.key] = { stage: 'attempt_started', before_fields: action.before_fields, target_hash: digest(action.payload.fields.description), local_file: action.local_file };
        await saveJournal(journalPath, journal);
        await write(action.key, action.payload);
      }
      const saved = await read(action.key);
      assert.equal(saved.fields.description, action.payload.fields.description);
      assert.deepEqual(immutableFields(saved.fields), action.before_fields);
      await fs.writeFile(localPath, action.local_markdown);
      journal.entries[action.key] = { ...journal.entries[action.key], stage: 'verified', before_fields: action.before_fields, target_hash: digest(action.payload.fields.description), local_file: action.local_file };
      await saveJournal(journalPath, journal);
      console.log(`Context verified: ${action.key} | ${action.title}`);
    }
    for (const action of plan) {
      const saved = await read(action.key);
      assert.equal(saved.fields.description, action.payload.fields.description);
      assert.deepEqual(immutableFields(saved.fields), action.before_fields);
    }
    for (const [key, hash] of onboardingSnapshots) assert.equal(digest(JSON.stringify((await read(key)).fields)), hash, `${key}: Onboarding changed during this batch`);
    journal.stage = 'complete';
    journal.results = plan.map(item => ({ id: item.id, key: item.key, title: item.title, local_file: item.local_file }));
    journal.verified_at = new Date().toISOString();
    await saveJournal(journalPath, journal);
    console.log('COMPLETE: 16 business Contexts updated in Jira and local drafts. All non-Context text and other fields unchanged; Onboarding untouched.');
  } finally { await lock.close(); await fs.unlink(lockPath); }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main().catch(error => { console.error(`Context refresh stopped: ${error.message}`); process.exitCode = 1; });