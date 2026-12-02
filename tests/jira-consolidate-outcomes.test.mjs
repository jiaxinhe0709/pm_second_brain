import test from 'node:test';
import assert from 'node:assert/strict';
import { loadOutcomes, validateManifest, duplicateTransition, makeWriter } from '../tools/jira-consolidate-outcomes.mjs';

test('nineteen outcomes cover all 44 components with only optional seller reporting deferred', async () => {
  const { manifest, stories, outcomes } = await loadOutcomes();
  assert.equal(outcomes.length, 19);
  assert.equal(outcomes.filter(item => !item.key).length, 2);
  for (const outcome of outcomes) {
    assert.ok(outcome.markdown.includes('publish: false'));
    assert.equal((outcome.body.match(/^## Context$/gm) || []).length, 1);
    assert.equal((outcome.description.match(new RegExp(`Source story ID: ${outcome.id}`, 'g')) || []).length, 1);
    for (const id of [...outcome.sources, ...(outcome.shared_controls || [])]) {
      const original = stories.find(story => story.id === id);
      const scenarios = original.draft.split('## Acceptance Criteria')[1].split('## Notes & References')[0];
      assert.equal(outcome.coverage[id].length, (scenarios.match(/^### Scenario /gm) || []).length);
      for (const number of outcome.coverage[id]) assert.ok(number > 0 && number <= outcome.scenario_count);
    }
  }
  const bad = structuredClone(manifest);
  bad.groups[0].sources.push(bad.groups[1].sources[0]);
  assert.throws(() => validateManifest(bad, stories), /more than one/);
});

test('shared environment and report-recovery checks remain in all dependent outcomes', async () => {
  const { outcomes } = await loadOutcomes();
  for (const id of ['STORY-SEI-ONB-010', 'STORY-SEI-ONB-011']) assert.ok(outcomes.find(item => item.id === id).coverage['STORY-SEI-ONB-005'].length);
  for (const id of ['STORY-SEI-LIF-011', 'STORY-SEI-LIF-012']) assert.ok(outcomes.find(item => item.id === id).coverage['STORY-SEI-LIF-006'].length);
  assert.ok(outcomes.find(item => item.id === 'STORY-SEI-LIF-009').body.includes('four-day'));
});

const config = { base_url: 'https://jira.sage.com', project_key: 'EIM', epic_key: 'EIM-6909', epic_field_id: 'customfield_10800', issue_type_id: '7' };
const transition = { transition: { id: '111' }, fields: { resolution: { id: '3' } } };
const allowed = { updates: ['EIM-6744'], creates: ['STORY-SEI-LIF-011'], duplicates: { 'EIM-7000': transition } };

test('only direct Discarded / Duplicate transitions without extra required fields qualify', () => {
  const metadata = { transitions: [{ id: '111', to: { name: 'Discarded' }, fields: { resolution: { required: true, allowedValues: [{ id: '3', name: 'Duplicate' }] } } }] };
  assert.deepEqual(duplicateTransition(metadata), transition);
  metadata.transitions[0].fields.assignee = { required: true };
  assert.throws(() => duplicateTransition(metadata));
});

test('writes cannot rename issues, alter releases, transition retained issues or resolve as Done', async () => {
  let calls = 0;
  const writer = makeWriter(config, 'dummy-token', allowed, async () => { calls++; return { ok: true, status: 204 }; });
  const action = { id: 'test', role: 'outcome_update', key: 'EIM-6744', payload: { fields: { description: 'Draft for review', customfield_10800: 'EIM-6909' } } };
  await writer(action);
  await assert.rejects(writer({ ...action, key: 'EIM-9999' }));
  await assert.rejects(writer({ ...action, payload: { fields: { ...action.payload.fields, summary: 'Renamed' } } }));
  await assert.rejects(writer({ ...action, payload: { fields: { ...action.payload.fields, fixVersions: [] } } }));
  await assert.rejects(writer({ role: 'duplicate_transition', key: 'EIM-6744', payload: transition }));
  await assert.rejects(writer({ role: 'duplicate_transition', key: 'EIM-7000', payload: { transition: { id: '111' }, fields: { resolution: { id: '7' } } } }));
  assert.equal(calls, 1);
});

test('uncertain writes never retry and do not expose credentials', async () => {
  let calls = 0;
  const writer = makeWriter(config, 'dummy-token', allowed, async () => { calls++; throw new Error('dummy-token'); });
  await assert.rejects(writer({ role: 'duplicate_transition', key: 'EIM-7000', payload: transition }), error => error.message.includes('Uncertain') && !error.message.includes('dummy-token'));
  assert.equal(calls, 1);
});