import test from 'node:test';
import assert from 'node:assert/strict';
import { actionFor, makeIndividualWriter, matchesFor, scopes, validateIndividual } from '../tools/jira-individual-stories.mjs';

const config = { base_url: 'https://jira.sage.com', project_key: 'EIM', epic_key: 'EIM-6909', epic_field_id: 'customfield_10800', issue_type_id: '7' };
const source = id => ({ id, title: `${id.includes('SND') ? 'Sending' : 'Receiving'} - Example`, draft: '# Example\n\n## Context\n\nOne outcome.\n\n## Acceptance Criteria\n\n### Scenario 1 - Check\nGIVEN permission\nWHEN requested\nTHEN succeed\n\n## Notes & References\n\n- [Spec](https://confluence.example.test/page).\n\n## ERP use cases\n\nCII.1.3.\n' });

test('individual scopes have the agreed eight creations and existing targets', () => {
  assert.equal(scopes.sending.ids.filter(id => !scopes.sending.updates[id] && !scopes.sending.keep[id]).length, 8);
  assert.equal(scopes.receiving.ids.filter(id => !scopes.receiving.updates[id]).length, 8);
  assert.equal(scopes.receiving.updates['STORY-SEI-RCV-001'], 'EIM-6747');
  assert.equal(scopes.receiving.updates['STORY-SEI-RCV-008'], 'EIM-6748');
});

test('retained stories and other journeys cannot be written', () => {
  assert.throws(() => actionFor(source('STORY-SEI-SND-010'), scopes.sending, config));
  assert.throws(() => actionFor(source('STORY-SEI-ONB-001'), scopes.receiving, config));
});

test('Onboarding reuses setup and certificate issues while Offboarding has seven creates', () => {
  assert.equal(scopes.onboarding.ids.length, 8);
  assert.equal(scopes.onboarding.ids.filter(id => !scopes.onboarding.updates[id]).length, 6);
  assert.equal(scopes.onboarding.updates['STORY-SEI-ONB-006'], 'EIM-6744');
  assert.equal(scopes.onboarding.updates['STORY-SEI-ONB-004'], 'EIM-6746');
  assert.equal(scopes.offboarding.ids.length, 7);
  assert.deepEqual(scopes.offboarding.updates, {});
});

test('Lifecycle has exactly eight individual stories with two precise reuse targets', () => {
  assert.equal(scopes.lifecycle.ids.length, 8);
  assert.equal(scopes.lifecycle.ids.filter(id => !scopes.lifecycle.updates[id]).length, 6);
  assert.deepEqual(scopes.lifecycle.updates, { 'STORY-SEI-LIF-001': 'EIM-6758', 'STORY-SEI-LIF-003': 'EIM-6749' });
  const stories = scopes.lifecycle.ids.map(source);
  const mapping = Object.fromEntries(stories.map((story, index) => [story.id, `EIM-${9000 + index}`]));
  for (const id of Object.keys(scopes.lifecycle.updates)) {
    const action = actionFor(source(id), scopes.lifecycle, config, mapping, stories);
    validateIndividual(action, scopes.lifecycle, config);
    assert.equal([...action.proposed_payload.fields.description.matchAll(/Source story ID:/g)].length, 1);
    assert.equal([...action.proposed_payload.fields.description.matchAll(/https:\/\/jira.sage.com\/browse\/EIM-/g)].length, 7);
  }
});

test('Lifecycle cannot write another journey, another target or protected fields', async () => {
  let calls = 0;
  const writer = makeIndividualWriter(scopes.lifecycle, config, 'dummy-token', async () => { calls++; return { ok: true, status: 204 }; });
  const action = actionFor(source('STORY-SEI-LIF-003'), scopes.lifecycle, config);
  await writer(action);
  await assert.rejects(writer({ ...action, key: 'EIM-6758' }));
  await assert.rejects(writer({ ...action, source_story_ids: ['STORY-SEI-SND-006'] }));
  await assert.rejects(writer({ ...action, proposed_payload: { fields: { ...action.proposed_payload.fields, summary: 'Renamed' } } }));
  await assert.rejects(writer({ ...action, proposed_payload: { fields: { ...action.proposed_payload.fields, status: { name: 'Approved' } } } }));
  assert.throws(() => actionFor(source('STORY-SEI-LIF-009'), scopes.lifecycle, config));
  assert.equal(calls, 1);
});

test('Onboarding and Offboarding writers reject other targets and optional fields', async () => {
  for (const [journey, id] of [['onboarding', 'STORY-SEI-ONB-006'], ['offboarding', 'STORY-SEI-OFF-001']]) {
    let calls = 0;
    const scope = scopes[journey];
    const writer = makeIndividualWriter(scope, config, 'dummy-token', async () => {
      calls++;
      return { ok: true, status: 201, json: async () => ({ key: 'EIM-9001' }) };
    });
    const action = actionFor(source(id), scope, config);
    await writer(action);
    await assert.rejects(writer({ ...action, key: 'EIM-6749' }));
    await assert.rejects(writer({ ...action, source_story_ids: ['STORY-SEI-LIF-001'] }));
    await assert.rejects(writer({ ...action, proposed_payload: { fields: { ...action.proposed_payload.fields, fixVersions: [{ name: 'Spain Connector 1.0' }] } } }));
    assert.equal(calls, 1);
  }
});

test('narrowed descriptions have one source marker and links to the remaining issues', () => {
  const stories = scopes.sending.ids.map(source);
  const mapping = Object.fromEntries(stories.map((story, index) => [story.id, `EIM-${9000 + index}`]));
  const action = actionFor(source('STORY-SEI-SND-006'), scopes.sending, config, mapping, stories);
  validateIndividual(action, scopes.sending, config);
  assert.equal(action.key, 'EIM-6745');
  assert.equal([...action.proposed_payload.fields.description.matchAll(/Source story ID:/g)].length, 1);
  assert.equal([...action.proposed_payload.fields.description.matchAll(/https:\/\/jira.sage.com\/browse\/EIM-/g)].length, 10);
});

test('only scoped Description/Epic Link fields can be updated', async () => {
  let calls = 0;
  const writer = makeIndividualWriter(scopes.receiving, config, 'dummy-token', async () => { calls++; return { ok: true, status: 204 }; });
  const action = actionFor(source('STORY-SEI-RCV-001'), scopes.receiving, config);
  await writer(action);
  await assert.rejects(writer({ ...action, key: 'EIM-6745' }));
  await assert.rejects(writer({ ...action, proposed_payload: { fields: { ...action.proposed_payload.fields, summary: 'Renamed' } } }));
  assert.equal(calls, 1);
});

test('creates omit optional fields and never retry an uncertain effect', async () => {
  let calls = 0;
  const writer = makeIndividualWriter(scopes.receiving, config, 'dummy-token', async (url, options) => {
    calls++;
    assert.equal(options.method, 'POST');
    assert.equal(options.redirect, 'error');
    assert.deepEqual(Object.keys(JSON.parse(options.body).fields).toSorted(), ['project','issuetype','summary','description','customfield_10800'].toSorted());
    throw new Error('dummy-token');
  });
  await assert.rejects(writer(actionFor(source('STORY-SEI-RCV-006'), scopes.receiving, config)), error => !error.message.includes('dummy-token') && error.message.includes('uncertain'));
  assert.equal(calls, 1);
});

test('existing umbrella ownership is ignored only for the approved split targets', () => {
  const story = source('STORY-SEI-SND-001');
  assert.equal(matchesFor(story, [{ key: 'EIM-6745', fields: { description: `Source story ID: ${story.id}` } }], scopes.sending), null);
  assert.equal(matchesFor(story, [{ key: 'EIM-9000', fields: { description: `Source story ID: ${story.id}` } }], scopes.sending).key, 'EIM-9000');
});