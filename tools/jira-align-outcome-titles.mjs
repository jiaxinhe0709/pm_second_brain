import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { digest, makeClient } from './jira-story-review.mjs';
import { fieldHashes, saveJournal } from './jira-push-sending.mjs';
import { loadOutcomes, assertPublicationAllowed } from './jira-consolidate-outcomes.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const directory = path.join(root, '.jira-story-review.local/title-alignment');
const checkedFields = [...Object.keys(fieldHashes({})), 'description', 'project', 'resolution', 'customfield_10800'];

export function protectedSnapshot(fields) {
  return Object.fromEntries(checkedFields.filter(field => field !== 'summary').map(field => [field, digest(JSON.stringify(fields[field] ?? null))]));
}

export function validateRename(key, payload, approved) {
  assert.ok(Object.hasOwn(approved, key), 'Issue is outside the 19 retained outcomes');
  assert.deepEqual(Object.keys(payload), ['fields']);
  assert.deepEqual(Object.keys(payload.fields), ['summary'], 'Only Summary may change');
  assert.equal(payload.fields.summary, approved[key]);
  assert.match(payload.fields.summary, /^(Onboarding|Sending|Receiving|Lifecycle|Offboarding) - [A-Z]/);
  assert.ok(!payload.fields.summary.includes('[draft]'));
  assert.ok(payload.fields.summary.length <= 255);
}

export function makeTitleWriter(token, approved, fetcher = fetch) {
  assert.ok(token && !/[\r\n]/.test(token));
  return async (key, payload) => {
    validateRename(key, payload, approved);
    let response;
    try {
      response = await fetcher(`https://jira.sage.com/rest/api/2/issue/${key}`, { method: 'PUT', redirect: 'error', signal: AbortSignal.timeout(30000),
        headers: { Authorization: `Bearer ${token}`, Accept: 'application/json', 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    } catch { throw new Error('Rename result is uncertain. Reconcile this key; no automatic retry.'); }
    if (!response.ok) throw new Error(`Jira returned HTTP ${response.status}. Stop and reconcile before another attempt.`);
  };
}

export function verifyRename(fields, title, before) {
  assert.equal(fields.summary, title);
  assert.deepEqual(protectedSnapshot(fields), before, 'A field other than Summary changed; stop without automatic rollback');
}

async function json(filename, fallback) {
  try { return JSON.parse(await fs.readFile(filename, 'utf8')); } catch (error) { if (error.code !== 'ENOENT') throw error; return fallback; }
}

export async function main(args = process.argv.slice(2)) {
  const live = args.length === 2 && args[0] === '--live' && args[1] === 'ALIGN-19-OUTCOME-TITLES';
  assert.ok(!args.length || live, 'Default is preview. Live requires --live ALIGN-19-OUTCOME-TITLES');
  if (live) await assertPublicationAllowed();
  const consolidated = await json(path.join(root, '.jira-story-review.local/outcome-consolidation/journal.json'));
  assert.equal(consolidated.stage, 'complete');
  const { outcomes } = await loadOutcomes();
  const approved = Object.fromEntries(outcomes.map(outcome => [consolidated.mapping[outcome.id], outcome.title]));
  assert.equal(Object.keys(approved).length, 19);
  assert.equal(new Set(Object.values(approved)).size, 19);
  for (const key of Object.keys(approved)) assert.match(key, /^EIM-\d+$/);
  assert.ok(consolidated.duplicates.every(item => !Object.hasOwn(approved, item.key)));
  const sourceHash = digest(JSON.stringify(approved));
  await fs.mkdir(directory, { recursive: true, mode: 0o700 });
  const journalPath = path.join(directory, 'journal.json');
  const journal = await json(journalPath, { schema_version: 1, source_hash: sourceHash, entries: {} });
  assert.equal(journal.source_hash, sourceHash, 'Approved titles changed after an attempt');
  process.loadEnvFile(path.join(root, '.env'));
  const client = makeClient('https://jira.sage.com', process.env.JIRA_PAT);
  const read = key => client.get(`/rest/api/2/issue/${key}`, { fields: [...checkedFields, 'updated'].join(',') });
  const plan = [];
  for (const outcome of outcomes) {
    const key = consolidated.mapping[outcome.id];
    const current = await read(key);
    assert.equal(current.fields.project.key, 'EIM');
    assert.equal(current.fields.issuetype.id, '7');
    assert.equal(current.fields.customfield_10800, 'EIM-6909');
    assert.ok(current.fields.description.includes(`Source story ID: ${outcome.id}`));
    const previous = consolidated.results.find(item => item.id === outcome.id);
    assert.ok(previous && previous.key === key);
    const payload = { fields: { summary: outcome.title } };
    validateRename(key, payload, approved);
    const entry = journal.entries[key];
    if (entry) verifyRename(current.fields, outcome.title, entry.protected_before);
    else assert.ok(current.fields.summary === previous.actual_summary || current.fields.summary === outcome.title, `${key}: title was edited after consolidation; review before overwriting`);
    const changed = current.fields.summary !== outcome.title;
    if (changed) {
      const metadata = await client.get(`/rest/api/2/issue/${key}/editmeta`);
      assert.ok(metadata.fields?.summary, `${key}: Summary is not editable`);
    }
    plan.push({ key, id: outcome.id, before_summary: current.fields.summary, target: outcome.title, change: changed,
      snapshot: digest(JSON.stringify(current.fields)), protected_before: protectedSnapshot(current.fields), payload });
  }
  await fs.writeFile(path.join(directory, 'plan.json'), JSON.stringify({ generated_at: new Date().toISOString(), source_hash: sourceHash, changes: plan, jira_writes_enabled: false }, null, 2) + '\n', { mode: 0o600 });
  console.log(`Title preflight: ${plan.filter(item => item.change).length} Summary-only updates; ${plan.filter(item => !item.change).length} already match. Duplicates are excluded.`);
  if (!live) { console.log('Preview only. 0 Jira writes.'); return; }
  const lockPath = path.join(root, '.jira-story-review.local/sending-push/live.lock');
  const lock = await fs.open(lockPath, 'wx', 0o600);
  try {
    const write = makeTitleWriter(process.env.JIRA_PAT, approved);
    assert.equal(digest(JSON.stringify(Object.fromEntries((await loadOutcomes()).outcomes.map(outcome => [consolidated.mapping[outcome.id], outcome.title])))), sourceHash);
    for (const action of plan) {
      if (action.change) {
        const current = await read(action.key);
        assert.equal(digest(JSON.stringify(current.fields)), action.snapshot, `${action.key}: concurrent edit`);
        assert.ok(!journal.entries[action.key], 'An earlier attempt is unresolved; no automatic retry');
        journal.entries[action.key] = { stage: 'attempt_started', before_summary: action.before_summary, target: action.target, protected_before: action.protected_before };
        await saveJournal(journalPath, journal);
        await write(action.key, action.payload);
      }
      const saved = await read(action.key);
      verifyRename(saved.fields, action.target, journal.entries[action.key]?.protected_before || action.protected_before);
      journal.entries[action.key] = { ...journal.entries[action.key], stage: 'verified', before_summary: journal.entries[action.key]?.before_summary || action.before_summary,
        target: action.target, protected_before: journal.entries[action.key]?.protected_before || action.protected_before, verified_at: new Date().toISOString() };
      await saveJournal(journalPath, journal);
      console.log(`${action.key}: ${action.target}${action.change ? ' [renamed]' : ' [already aligned]'}`);
    }
    for (const action of plan) verifyRename((await read(action.key)).fields, action.target, journal.entries[action.key].protected_before);
    journal.stage = 'complete';
    journal.results = plan.map(item => ({ id: item.id, key: item.key, title: item.target, previous_title: journal.entries[item.key].before_summary }));
    journal.verified_at = new Date().toISOString();
    await saveJournal(journalPath, journal);
    console.log('COMPLETE: all 19 Jira summaries match the outcome names; descriptions, statuses and other checked fields are unchanged.');
  } finally { await lock.close(); await fs.unlink(lockPath); }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main().catch(error => { console.error(`Title alignment stopped: ${error.message}`); process.exitCode = 1; });