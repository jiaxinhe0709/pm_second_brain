import test from 'node:test';
import assert from 'node:assert/strict';
import { makeTitleWriter, protectedSnapshot, validateRename, verifyRename } from '../tools/jira-align-outcome-titles.mjs';
import { loadOutcomes, titleAlignmentNotice } from '../tools/jira-consolidate-outcomes.mjs';

const approved = { 'EIM-6744': 'Onboarding - Establish public-platform setup' };
const payload = { fields: { summary: approved['EIM-6744'] } };

test('only the approved key and exact Summary-only payload can be written', () => {
  validateRename('EIM-6744', payload, approved);
  assert.throws(() => validateRename('EIM-7000', payload, approved));
  assert.throws(() => validateRename('EIM-6744', { fields: { ...payload.fields, description: 'Changed' } }, approved));
  assert.throws(() => validateRename('EIM-6744', { fields: { summary: 'Onboarding - Another title' } }, approved));
  assert.throws(() => validateRename('EIM-6744', { fields: { ...payload.fields, status: { name: 'New' } } }, approved));
});

test('PUT has no optional fields or redirects and never targets duplicates', async () => {
  let calls = 0;
  const write = makeTitleWriter('dummy-token', approved, async (url, options) => {
    calls++;
    assert.equal(url, 'https://jira.sage.com/rest/api/2/issue/EIM-6744');
    assert.equal(options.method, 'PUT');
    assert.equal(options.redirect, 'error');
    assert.deepEqual(JSON.parse(options.body), payload);
    return { ok: true, status: 204 };
  });
  await write('EIM-6744', payload);
  await assert.rejects(write('EIM-7000', payload));
  assert.equal(calls, 1);
});

test('read-back permits only Summary and audit timestamp changes', () => {
  const before = { summary: 'Old', description: 'Same criteria', status: { name: 'New' }, components: [], updated: 'old' };
  verifyRename({ ...before, summary: approved['EIM-6744'], updated: 'new' }, approved['EIM-6744'], protectedSnapshot(before));
  assert.throws(() => verifyRename({ ...before, summary: approved['EIM-6744'], description: 'Changed' }, approved['EIM-6744'], protectedSnapshot(before)));
  assert.throws(() => verifyRename({ ...before, summary: approved['EIM-6744'], status: { name: 'Done' } }, approved['EIM-6744'], protectedSnapshot(before)));
});

test('an uncertain result never retries or exposes the token', async () => {
  let calls = 0;
  const write = makeTitleWriter('dummy-token', approved, async () => { calls++; throw new Error('dummy-token'); });
  await assert.rejects(write('EIM-6744', payload), error => error.message.includes('uncertain') && !error.message.includes('dummy-token'));
  assert.equal(calls, 1);
});

test('reports claim aligned names only when the complete receipt matches all 19 outcomes', async () => {
  const { outcomes } = await loadOutcomes();
  const mapping = Object.fromEntries(outcomes.map((item, index) => [item.id, `EIM-${9000 + index}`]));
  const receipt = { stage: 'complete', results: outcomes.map(item => ({ id: item.id, key: mapping[item.id], title: item.title })) };
  assert.ok(titleAlignmentNotice(receipt, outcomes, mapping).includes('now match'));
  receipt.results[0].title = 'Old name';
  assert.ok(!titleAlignmentNotice(receipt, outcomes, mapping).includes('now match'));
  assert.ok(!titleAlignmentNotice(null, outcomes, mapping).includes('now match'));
});