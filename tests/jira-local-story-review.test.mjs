import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { loadOutcomes, renderOutcome, assertPublicationAllowed } from '../tools/jira-consolidate-outcomes.mjs';

test('all 19 local drafts are unapproved and every numbered scenario has an explicit review category', async () => {
  const { outcomes, local_review: review, manifest, byId } = await loadOutcomes();
  assert.equal(review.jira_push_approved, false);
  assert.equal(outcomes.length, 19);
  for (const outcome of outcomes) {
    assert.ok(outcome.body.includes('Not approved for Jira publication'));
    const original = renderOutcome(manifest.groups.find(group => group.id === outcome.id), byId);
    assert.equal(outcome.baseline_scenario_count, original.scenario_count + (outcome.local_review.additional_scenarios?.length || 0));
    if (outcome.local_review.scenario_plan) {
      assert.equal(outcome.scenario_count, outcome.local_review.scenario_plan.length);
      assert.equal(Object.keys(outcome.review_coverage).length, outcome.baseline_scenario_count);
      for (const [id, numbers] of Object.entries(original.coverage)) assert.deepEqual(outcome.coverage[id], numbers.map(number => outcome.review_coverage[number].scenario));
    } else assert.deepEqual(outcome.coverage, original.coverage);
    const headings = [...outcome.body.matchAll(/^### Scenario (\d+) - \[(API contract|Business control|Contract gap)\]/gm)];
    assert.equal(headings.length, outcome.scenario_count);
    for (const [index, heading] of headings.entries()) assert.equal(Number(heading[1]), index + 1);
    for (const { story } of outcome.sources.map(id => ({ story: byId.get(id) }))) for (const gate of story.gates) assert.ok(outcome.body.includes(gate));
  }
});

test('local acceptance additions preserve source numbering and reject invalid scenario content', async () => {
  const { outcomes, manifest, byId } = await loadOutcomes();
  const example = outcomes.find(item => item.id === 'STORY-SEI-SND-013');
  const original = manifest.groups.find(item => item.id === example.id);
  const baseline = renderOutcome(original, byId);
  for (const [id, numbers] of Object.entries(baseline.coverage)) assert.deepEqual(example.coverage[id], numbers.map(number => example.review_coverage[number].scenario));
  assert.equal(example.scenario_count, 10);
  assert.equal(example.baseline_scenario_count, 26);
  assert.equal(example.local_review.api_scenarios.includes(1), false, 'Retaining upload references is a business check, not another API response');
  const group = { ...original, context: example.context, local_review: structuredClone(example.local_review) };
  group.local_review.additional_scenarios[0].category = 'Implemented';
  assert.throws(() => renderOutcome(group, byId), /invalid additional scenario category/);
  group.local_review = structuredClone(example.local_review);
  group.local_review.additional_scenarios[0].body = 'GIVEN a result\nWHEN observed';
  assert.throws(() => renderOutcome(group, byId), /THEN/);
  group.local_review = structuredClone(example.local_review);
  group.local_review.scenario_titles[17] = 'Overwrites an added scenario';
  assert.throws(() => renderOutcome(group, byId), /invalid review scenario number/);
  group.local_review = structuredClone(example.local_review);
  group.local_review.additional_scenarios[0].name = 'Invalid\n## Context';
  assert.throws(() => renderOutcome(group, byId), /invalid additional scenario title/);
});

test('a rewritten story cannot omit earlier acceptance or give it two owners', async () => {
  const { outcomes, manifest, byId } = await loadOutcomes();
  const example = outcomes.find(item => item.id === 'STORY-SEI-SND-013');
  const original = manifest.groups.find(item => item.id === example.id);
  const group = { ...original, context: example.context, local_review: structuredClone(example.local_review) };
  group.local_review.scenario_plan[0].covers.pop();
  assert.throws(() => renderOutcome(group, byId), /coverage is incomplete/);
  group.local_review = structuredClone(example.local_review);
  group.local_review.scenario_plan[1].covers.push(1);
  assert.throws(() => renderOutcome(group, byId), /more than one owner/);
});

test('the separate batch candidate has no Jira key or component ownership', async () => {
  const { candidates, outcomes } = await loadOutcomes();
  assert.equal(candidates.length, 1);
  const batch = candidates[0];
  assert.equal(batch.id, 'STORY-SEI-SND-017');
  assert.equal(batch.key, null);
  assert.deepEqual(batch.sources, []);
  assert.equal(batch.scenario_count, 6);
  assert.equal(outcomes.some(item => item.id === batch.id), false);
  for (const heading of ['Context','Acceptance Criteria','Dependencies and open decisions','References and product coverage']) assert.ok(batch.body.includes(`## ${heading}`));
  assert.match(batch.markdown, /created: 2026-12-03/);
  assert.match(batch.markdown, /publish: false/);
});

test('the local review keeps readiness, legal file roles and missing-operation limits explicit', async () => {
  const { outcomes } = await loadOutcomes();
  const get = id => outcomes.find(item => item.id === id);
  assert.match(get('STORY-SEI-ONB-009').context, /NIF.*authority.*valid certificate/);
  assert.match(get('STORY-SEI-ONB-011').context, /Saving that connection reference does not validate/);
  assert.match(get('STORY-SEI-RCV-013').context, /faithful public copy/);
  for (const id of ['STORY-SEI-SND-015','STORY-SEI-SND-016','STORY-SEI-RCV-015','STORY-SEI-OFF-008','STORY-SEI-OFF-010']) assert.equal(get(id).local_review.api_scenarios.length, 0);
});

test('media types, operations and command variants used by the review match the pinned original cache', async context => {
  let spain;
  try { spain = JSON.parse(await fs.readFile(new URL('../.jira-story-review.local/api-contract-review/spain.json', import.meta.url), 'utf8')); }
  catch (error) { if (error.code !== 'ENOENT') throw error; context.skip('Private API originals are not cached in this checkout'); return; }
  const shared = JSON.parse(await fs.readFile(new URL('../.jira-story-review.local/api-contract-review/shared.json', import.meta.url), 'utf8'));
  const resolve = (document, value) => value.$ref ? value.$ref.slice(2).split('/').reduce((result, key) => result[key], document) : value;
  for (const [document, route] of [[spain,'/datasets/{datasetId}/e-invoices'],[spain,'/datasets/{datasetId}/accesspoints/{accessPointId}/addresses'],[spain,'/datasets/{datasetId}/accesspoints/{accessPointId}/commands'],[shared,'/datasets/{datasetId}/e-invoices/{e-invoiceId}/status']]) {
    const body = resolve(document, document.paths[route].post.requestBody);
    assert.ok(body.content['application/vnd.api+json']);
  }
  assert.equal(Object.keys(spain.paths).some(route => /correctInvoice|cancelInvoice|offboard/i.test(route)), false);
});

test('the local-only review blocks publication before any Jira request', async () => {
  await assert.rejects(assertPublicationAllowed(), /not approved for Jira publication/);
  const tool = await fs.readFile(new URL('../tools/review-outcome-stories.mjs', import.meta.url), 'utf8');
  assert.doesNotMatch(tool, /makeClient|loadEnvFile|fetch\(/);
});
