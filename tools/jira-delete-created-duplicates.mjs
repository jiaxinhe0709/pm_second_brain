import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { digest, makeClient } from './jira-story-review.mjs';
import { fieldHashes, saveJournal } from './jira-push-sending.mjs';
import { protectedSnapshot } from './jira-align-outcome-titles.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const directory = path.join(root, '.jira-story-review.local/delete-created-duplicates');
export const approvedKeys = Object.freeze(['EIM-7016', 'EIM-7017', 'EIM-7019', 'EIM-7020', 'EIM-7021', 'EIM-7000', 'EIM-7001', 'EIM-7003', 'EIM-7004', 'EIM-7005', 'EIM-7006', 'EIM-7008', 'EIM-7009', 'EIM-7010', 'EIM-7011', 'EIM-7012', 'EIM-7014', 'EIM-7023', 'EIM-7024', 'EIM-7027', 'EIM-7028']);
const fields = [...Object.keys(fieldHashes({})), 'project', 'description', 'updated', 'resolution', 'customfield_10800', 'subtasks', 'attachment', 'comment', 'worklog', 'issuelinks'].join(',');

export function proveCandidates(consolidated, created) {
  assert.equal(consolidated.stage, 'complete');
  assert.equal(consolidated.results.length, 19);
  assert.deepEqual(consolidated.duplicates.map(item => item.key).toSorted(), approvedKeys.toSorted());
  const retained = new Set(consolidated.results.map(item => item.key));
  assert.equal(retained.size, 19);
  for (const duplicate of consolidated.duplicates) {
    assert.ok(created.has(duplicate.key), 'Candidate was not proven to be created by our batch');
    assert.ok(!retained.has(duplicate.key), 'Never delete a retained outcome');
    assert.ok(retained.has(duplicate.owner));
  }
}

export function verifyCandidate(issue, duplicate, consolidated) {
  const values = issue.fields;
  assert.ok(approvedKeys.includes(issue.key));
  assert.equal(issue.key, duplicate.key);
  assert.equal(values.project?.key, 'EIM');
  assert.equal(values.issuetype?.id, '7');
  assert.equal(values.customfield_10800, 'EIM-6909');
  assert.equal(values.status?.name, 'Discarded');
  assert.equal(values.resolution?.name, 'Duplicate');
  assert.equal(values.subtasks?.length, 0, 'Candidate has subtasks');
  assert.equal(values.attachment?.length, 0, 'Candidate has attachments');
  assert.equal(values.comment?.total, 0, 'Candidate has comments');
  assert.equal(values.worklog?.total, 0, 'Candidate has logged work');
  assert.equal(values.issuelinks?.length, 0, 'Candidate has issue links');
  const note = consolidated.entries[`note:${issue.key}`];
  const resolved = consolidated.entries[`resolve:${issue.key}`];
  assert.equal(resolved.stage, 'verified');
  assert.equal(digest(JSON.stringify({ fields: { description: values.description, customfield_10800: 'EIM-6909' } })), note.payload_hash, 'Duplicate description changed');
  const hashes = fieldHashes(values);
  assert.deepEqual(hashes, { ...resolved.before_hashes, status: hashes.status }, 'Duplicate protected fields changed');
}

export function makeDeleteClient(token, fetcher = fetch) {
  assert.ok(token && !/[\r\n]/.test(token));
  const options = { headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' }, redirect: 'error' };
  return {
    async read(key) {
      assert.match(key, /^EIM-\d+$/);
      let response;
      try { response = await fetcher(`https://jira.sage.com/rest/api/2/issue/${key}?fields=${encodeURIComponent(fields)}`, { ...options, method: 'GET', signal: AbortSignal.timeout(30000) }); }
      catch { throw new Error('Issue read failed; stop before further deletion.'); }
      if (response.status === 404) return null;
      if (!response.ok) throw new Error(`Issue read returned HTTP ${response.status}`);
      return response.json();
    },
    async remove(key) {
      assert.ok(approvedKeys.includes(key), 'Deletion is outside the approved 21 created duplicates');
      let response;
      try { response = await fetcher(`https://jira.sage.com/rest/api/2/issue/${key}?deleteSubtasks=false`, { ...options, method: 'DELETE', signal: AbortSignal.timeout(30000) }); }
      catch { throw new Error('Deletion result is uncertain. Reconcile this key; no automatic retry.'); }
      if (response.status !== 204) throw new Error(`Deletion returned HTTP ${response.status}. Stop and reconcile this key.`);
    },
  };
}

async function json(filename) { return JSON.parse(await fs.readFile(path.join(root, filename), 'utf8')); }

export async function main(args = process.argv.slice(2)) {
  const live = args.length === 2 && args[0] === '--live' && args[1] === 'DELETE-21-CREATED-DUPLICATES';
  assert.ok(!args.length || live, 'Default is preview. Live requires --live DELETE-21-CREATED-DUPLICATES');
  const consolidated = await json('.jira-story-review.local/outcome-consolidation/journal.json');
  const naming = await json('.jira-story-review.local/title-alignment/journal.json');
  assert.equal(naming.stage, 'complete');
  const created = new Set();
  for (const journey of ['onboarding', 'sending', 'receiving', 'offboarding']) {
    const old = await json(`.jira-story-review.local/individual-stories/${journey}/journal.json`);
    for (const entry of Object.values(old.entries)) if (entry.stage === 'verified' && !entry.before_field_hashes) created.add(entry.result_key);
  }
  const initial = await json('.jira-story-review.local/sending-push/journal.json');
  for (const [id, entry] of Object.entries(initial.actions)) if (id.startsWith('STORY-') && entry.stage === 'verified') created.add(entry.result_key);
  proveCandidates(consolidated, created);
  process.loadEnvFile(path.join(root, '.env'));
  const permissions = await makeClient('https://jira.sage.com', process.env.JIRA_PAT).get('/rest/api/2/mypermissions', { projectKey: 'EIM', permissions: 'DELETE_ISSUES' });
  assert.equal(permissions.permissions?.DELETE_ISSUES?.havePermission, true);
  const client = makeDeleteClient(process.env.JIRA_PAT);
  await fs.mkdir(directory, { recursive: true, mode: 0o700 });
  const journalPath = path.join(directory, 'journal.json');
  let journal;
  try { journal = await json('.jira-story-review.local/delete-created-duplicates/journal.json'); } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    journal = { schema_version: 1, entries: {}, approved_keys: approvedKeys, retained_keys: consolidated.results.map(item => item.key) };
  }
  assert.deepEqual(journal.approved_keys, approvedKeys);
  const retained = new Map();
  for (const result of consolidated.results) {
    const current = await client.read(result.key);
    assert.ok(current, 'Retained outcome is missing');
    assert.equal(current.fields.summary, naming.entries[result.key].target);
    assert.deepEqual(protectedSnapshot(current.fields), naming.entries[result.key].protected_before, 'Retained outcome changed after title alignment');
    retained.set(result.key, digest(JSON.stringify(current.fields)));
  }
  const snapshots = new Map();
  for (const duplicate of consolidated.duplicates) {
    const current = await client.read(duplicate.key);
    if (!current) { assert.ok(journal.entries[duplicate.key], 'Candidate is already missing without a delete receipt'); continue; }
    assert.ok(!journal.entries[duplicate.key], 'Prior deletion attempt needs reconciliation; no automatic retry');
    verifyCandidate(current, duplicate, consolidated);
    snapshots.set(duplicate.key, digest(JSON.stringify(current.fields)));
  }
  console.log(`Delete preflight passed: ${snapshots.size} approved duplicates, 19 retained outcomes checked; no subtasks, attachments, comments, worklogs or issue links on deletion candidates.`);
  if (!live) { console.log('Preview only. 0 Jira deletions.'); return; }
  const lockPath = path.join(root, '.jira-story-review.local/sending-push/live.lock');
  const lock = await fs.open(lockPath, 'wx', 0o600);
  try {
    for (const duplicate of consolidated.duplicates) {
      const current = await client.read(duplicate.key);
      if (current) {
        assert.ok(!journal.entries[duplicate.key]);
        assert.equal(digest(JSON.stringify(current.fields)), snapshots.get(duplicate.key), 'Candidate changed after preflight');
        assert.equal(digest(JSON.stringify((await client.read(duplicate.owner))?.fields)), retained.get(duplicate.owner), 'Retained owner changed; stop');
        verifyCandidate(current, duplicate, consolidated);
        journal.entries[duplicate.key] = { stage: 'attempt_started', owner: duplicate.owner, before_hash: snapshots.get(duplicate.key), started_at: new Date().toISOString() };
        await saveJournal(journalPath, journal);
        await client.remove(duplicate.key);
        journal.entries[duplicate.key].stage = 'delete_returned';
        await saveJournal(journalPath, journal);
      } else assert.ok(journal.entries[duplicate.key]);
      assert.equal(await client.read(duplicate.key), null, 'Issue is still present after DELETE');
      journal.entries[duplicate.key].stage = 'verified_deleted';
      journal.entries[duplicate.key].verified_at = new Date().toISOString();
      await saveJournal(journalPath, journal);
      console.log(`Deleted and verified absent: ${duplicate.key}; kept ${duplicate.owner}`);
    }
    for (const [key, hash] of retained) assert.equal(digest(JSON.stringify((await client.read(key))?.fields)), hash, `${key}: retained outcome changed; investigate without rollback`);
    journal.stage = 'complete';
    journal.verified_at = new Date().toISOString();
    await saveJournal(journalPath, journal);
    console.log('COMPLETE: 21 created duplicates deleted and verified absent. All 19 retained outcomes unchanged.');
  } finally { await lock.close(); await fs.unlink(lockPath); }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main().catch(error => { console.error(`Duplicate deletion stopped: ${error.message}`); process.exitCode = 1; });