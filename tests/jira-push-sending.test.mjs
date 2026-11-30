import test from 'node:test';
import assert from 'node:assert/strict';
import { findExisting, makeSendingWriter, selectSending, verifyCreated } from '../tools/jira-push-sending.mjs';

const config = { base_url: 'https://jira.sage.com', project_key: 'EIM', epic_key: 'EIM-6909', epic_field_id: 'customfield_10800', issue_type_id: '7' };
const create = id => ({ action: 'create_draft', key: null, summary: 'Sending - Test ' + id, source_story_ids: [id], proposed_payload: { fields: {
  project: { key: 'EIM' }, issuetype: { id: '7' }, summary: 'Sending - Test ' + id,
  description: 'Draft for review\nSource story ID: ' + id, customfield_10800: 'EIM-6909',
} } });
const update = { action: 'update_existing', key: 'EIM-6745', source_story_ids: Array.from({ length: 9 }, (_, index) => `STORY-SEI-SND-${String(index + 1).padStart(3, '0')}`), proposed_payload: { fields: {
  description: 'Draft for review\n' + Array.from({ length: 9 }, (_, index) => `Source story ID: STORY-SEI-SND-${String(index + 1).padStart(3, '0')}`).join('\n'), customfield_10800: 'EIM-6909',
} } };
const plan = { mode: 'REUSE_AND_CREATE_DRY_RUN', ...config, blockers: [], actions: [update, create('STORY-SEI-SND-010'), create('STORY-SEI-SND-011')] };

test('only the exact three Sending actions can be selected', () => {
  assert.equal(selectSending(plan, config).length, 3);
  assert.throws(() => selectSending({ ...plan, actions: [...plan.actions, create('STORY-SEI-SND-012')] }, config));
  assert.throws(() => selectSending({ ...plan, actions: [{ ...update, key: 'EIM-6744' }, ...plan.actions.slice(1)] }, config));
  assert.throws(() => selectSending({ ...plan, epic_key: 'EIM-999' }, config));
});

test('protected fields cannot enter an existing issue write', async () => {
  let requests = 0;
  const writer = makeSendingWriter(config.base_url, 'dummy-token', config, async () => { requests++; return { ok: true, status: 204 }; });
  await writer(update);
  assert.equal(requests, 1);
  await assert.rejects(writer({ ...update, proposed_payload: { fields: { ...update.proposed_payload.fields, summary: 'Renamed' } } }));
  await assert.rejects(writer({ ...update, key: 'EIM-6744' }));
  assert.equal(requests, 1);
});

test('creation sends no optional fields, disables redirects and verifies its key', async () => {
  let request;
  const writer = makeSendingWriter(config.base_url, 'dummy-token', config, async (url, options) => {
    request = options;
    assert.equal(url.href, 'https://jira.sage.com/rest/api/2/issue');
    return { ok: true, status: 201, json: async () => ({ key: 'EIM-9999' }) };
  });
  const action = create('STORY-SEI-SND-010');
  assert.equal((await writer(action)).key, 'EIM-9999');
  assert.equal(request.method, 'POST');
  assert.equal(request.redirect, 'error');
  assert.deepEqual(Object.keys(JSON.parse(request.body).fields).toSorted(), ['project', 'issuetype', 'summary', 'description', 'customfield_10800'].toSorted());
  verifyCreated({ ...action.proposed_payload.fields }, action, config);
});

test('a failed or unreadable create response is never retried automatically', async () => {
  let attempts = 0;
  const writer = makeSendingWriter(config.base_url, 'dummy-token', config, async () => { attempts++; throw new Error('dummy-token'); });
  await assert.rejects(writer(create('STORY-SEI-SND-010')), error => error.message.includes('uncertain') && !error.message.includes('dummy-token'));
  assert.equal(attempts, 1);
  const unreadable = makeSendingWriter(config.base_url, 'dummy-token', config, async () => ({ ok: true, status: 201, json: async () => { throw new Error('Bad body'); } }));
  await assert.rejects(unreadable(create('STORY-SEI-SND-010')), /do not repeat POST/);
});

test('duplicate source identities and old-title matches stop creation', () => {
  const action = create('STORY-SEI-SND-010');
  assert.equal(findExisting(action, [{ key: 'EIM-1', fields: { summary: 'An older title', description: 'Source story ID: STORY-SEI-SND-010' } }]).key, 'EIM-1');
  assert.throws(() => findExisting(action, [
    { key: 'EIM-1', fields: { summary: action.summary } },
    { key: 'EIM-2', fields: { summary: action.summary } },
  ]));
});