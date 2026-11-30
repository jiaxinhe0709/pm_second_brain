import test from 'node:test';
import assert from 'node:assert/strict';
import { loadOutcomes, validateManifest } from '../tools/jira-consolidate-outcomes.mjs';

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