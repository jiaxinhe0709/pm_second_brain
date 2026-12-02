import test from 'node:test';
import assert from 'node:assert/strict';
import { loadOutcomes, outcomeFile } from '../tools/jira-consolidate-outcomes.mjs';
import { verifyContextOnly, validateContextUpdate, makeContextWriter, immutableFields } from '../tools/jira-refresh-outcome-contexts.mjs';

const before = 'h2. Context\n\nOld business text.\n\nh2. Acceptance Criteria\n\nGIVEN a request\nWHEN checked\nTHEN return a result\n\nh2. Notes & References\n\nKeep this.\n';
const after = before.replace('Old business text.', 'Clear business action and outcome.');
const approved = { 'EIM-6745': after };

test('only Context may change, never acceptance criteria, Notes or source metadata', () => {
  verifyContextOnly(before, after);
  assert.throws(() => verifyContextOnly(before, after.replace('Keep this.', 'Changed notes.')));
  assert.throws(() => verifyContextOnly(before, after.replace('return a result', 'create a new requirement')));
  assert.throws(() => verifyContextOnly(before, 'Wrong format'));
});

test('only an exact Description-only update to an approved non-Onboarding story is allowed', () => {
  validateContextUpdate('EIM-6745', { fields: { description: after } }, approved, before);
  assert.throws(() => validateContextUpdate('EIM-6744', { fields: { description: after } }, approved, before));
  assert.throws(() => validateContextUpdate('EIM-6745', { fields: { description: after, summary: 'Renamed' } }, approved, before));
  assert.throws(() => validateContextUpdate('EIM-6745', { fields: { description: before } }, approved, before));
});

test('writer sends one PUT, disables redirects, and never retries an uncertain effect', async () => {
  let calls = 0;
  const writer = makeContextWriter('dummy-token', approved, { 'EIM-6745': before }, async (url, options) => {
    calls++;
    assert.equal(url, 'https://jira.sage.com/rest/api/2/issue/EIM-6745');
    assert.equal(options.method, 'PUT');
    assert.equal(options.redirect, 'error');
    assert.deepEqual(Object.keys(JSON.parse(options.body).fields), ['description']);
    throw new Error('dummy-token');
  });
  await assert.rejects(writer('EIM-6745', { fields: { description: after } }), error => error.message.includes('uncertain') && !error.message.includes('dummy-token'));
  assert.equal(calls, 1);
});

test('titles, status, releases and other fields remain protected independently of Description', () => {
  const fields = { summary: 'Same name', description: before, status: { name: 'New' }, fixVersions: [] };
  assert.deepEqual(immutableFields(fields), immutableFields({ ...fields, description: after }));
  assert.notDeepEqual(immutableFields(fields), immutableFields({ ...fields, summary: 'Renamed' }));
  assert.notDeepEqual(immutableFields(fields), immutableFields({ ...fields, status: { name: 'Done' } }));
});

test('business contexts state correction/cancellation, originals/copies and exit duties without API prose', async () => {
  const { outcomes } = await loadOutcomes();
  const context = id => outcomes.find(item => item.id === id).context;
  assert.match(context('STORY-SEI-SND-012'), /correcting.*cancelling/);
  assert.match(context('STORY-SEI-SND-014'), /separately numbered rectifying invoice/);
  assert.match(context('STORY-SEI-SND-015'), /confirmed, failed or still pending/);
  assert.match(context('STORY-SEI-RCV-013'), /original invoice file with a copy/);
  assert.match(context('STORY-SEI-RCV-014'), /original from a copy/);
  assert.match(context('STORY-SEI-OFF-008'), /stop using selected public-platform services/);
  assert.match(context('STORY-SEI-OFF-009'), /stop new work/);
  assert.match(context('STORY-SEI-OFF-010'), /what remains accessible/);
  for (const outcome of outcomes.filter(item => item.journey !== 'onboarding')) {
    assert.doesNotMatch(outcome.context, /\/datasets|statusId|statusAttributes|accessPointId|connectionId|\b201\b|\b202\b/);
    assert.ok(outcome.context.split(/\s+/).length <= 110, outcomeFile(outcome));
  }
});