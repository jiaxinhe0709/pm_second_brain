import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { buildReport, loadStories, makeClient, readCreateFields, readProjectIssues, reviewMatches, sourceLabel } from '../tools/jira-story-review.mjs';
import { authoredDescription, combineDrafts, validateRestrictedPayload } from '../tools/jira-reuse-preview.mjs';

const config = {
  base_url: 'https://jira.example.test', project_key: 'EIM', epic_key: 'EIM-6909', component_name: 'Spain Connector',
  issue_type: 'Story', max_visible_issues: 10, epic_field_id: 'customfield_10800', known_review_issues: {},
};
const story = {
  id: 'STORY-SEI-RCV-008', journey: 'receiving', title: 'Receiving - Provide authorised public UBL download',
  label: sourceLabel('STORY-SEI-RCV-008'), erp_cases: [], review_status: 'pending', description: 'h2. Context',
};

test('modern create metadata is fully paginated and incomplete pages fail closed', async () => {
  const pages = [
    { startAt: 0, total: 2, values: [{ fieldId: 'summary', required: true }] },
    { startAt: 1, total: 2, values: [{ fieldId: 'customfield_10800', required: false }] },
  ];
  let pageIndex = 0;
  const fields = await readCreateFields({ get: async endpoint => {
    assert.equal(endpoint, '/rest/api/2/issue/createmeta/EIM/issuetypes/7');
    return pages[pageIndex++];
  } }, config, '7');
  assert.deepEqual(Object.keys(fields), ['summary', 'customfield_10800']);
  await assert.rejects(readCreateFields({ get: async () => ({ startAt: 0, total: 2, values: [] }) }, config, '7'));
});

test('project-wide search includes closed and unparented issues without filtering to one epic', async () => {
  let pageIndex = 0;
  const pages = [
    { startAt: 0, total: 2, issues: [{ key: 'EIM-1', fields: { status: { name: 'Done' } } }] },
    { startAt: 1, total: 2, issues: [{ key: 'EIM-2', fields: {} }] },
  ];
  const issues = await readProjectIssues({ get: async (endpoint, query) => {
    assert.equal(endpoint, '/rest/api/2/search');
    assert.equal(query.jql, 'project = "EIM" ORDER BY key ASC');
    return pages[pageIndex++];
  } }, config);
  assert.equal(issues.length, 2);
  let reads = 0;
  await assert.rejects(readProjectIssues({ get: async () => reads++ ? { total: 2, issues: [] } : pages[0] }, config));
});

test('stable source identity blocks duplicates despite different titles or epics', () => {
  const matches = reviewMatches(story, [{ key: 'EIM-1', fields: { summary: 'Old name', labels: [story.label], status: { name: 'Done' }, customfield_10800: 'EIM-999' } }], config);
  assert.equal(matches[0].score, 1);
  assert.equal(matches[0].epic, 'EIM-999');
  const report = buildReport([story], config, { config, issues: [{ key: 'EIM-1', fields: { summary: 'Old name', labels: [story.label] } }], blockers: [] });
  assert.equal(report.stories[0].decision, 'LINK_EXISTING_IDENTITY');
  assert.equal(report.stories[0].ready_to_create, false);
});

test('reviewed scope detects a broad existing placeholder without claiming exact equivalence', () => {
  const settings = { ...config, scope_reviews: [{ stories: [story.id], issues: ['EIM-6748'], relation: 'overlap', assessment: 'Compare the existing download draft.' }] };
  const matches = reviewMatches(story, [{ key: 'EIM-6748', fields: { summary: '[draft] Download UBL from Public platform (Receiving)' } }], settings);
  assert.equal(matches[0].score, 0.9);
  assert.ok(matches[0].reasons.some(reason => reason.includes('Reviewed overlap')));
});

test('generic Test in Production is not a Spain scope match', () => {
  const environmentStory = { ...story, title: 'Onboarding - Keep public-platform test and production setup separate' };
  assert.deepEqual(reviewMatches(environmentStory, [{ key: 'EIM-2347', fields: { summary: 'Test in Production' } }], config), []);
});

test('client can only send read requests and suppresses token-bearing errors', async () => {
  let options;
  const client = makeClient(config.base_url, 'dummy-token', async (url, request) => {
    options = request;
    assert.equal(url.origin, 'https://jira.example.test');
    assert.ok(!url.href.includes('dummy-token'));
    return { ok: true, json: async () => ({}) };
  });
  await client.get('/rest/api/2/field');
  assert.equal(options.method, 'GET');
  assert.equal(options.redirect, 'error');
  await assert.rejects(client.get('https://elsewhere.example.test/rest/api/2/field'));
  const failed = makeClient(config.base_url, 'dummy-token', async () => { throw new Error('dummy-token'); });
  await assert.rejects(failed.get('/rest/api/2/field'), error => !error.message.includes('dummy-token'));
});

test('offline previews stay unchecked and never gain a release or create approval', () => {
  const report = buildReport([story], config);
  assert.equal(report.stories[0].decision, 'NOT_CHECKED_OFFLINE');
  assert.equal(report.stories[0].ready_to_create, false);
  assert.equal(report.jira_writes_enabled, false);
  assert.ok(!('fixVersions' in report.stories[0].proposed_payload.fields));
  assert.equal(report.stories[0].proposed_payload.fields.summary, story.title);
});

test('the known overlap review covers all seven newly discovered production placeholders', async () => {
  const settings = JSON.parse(await fs.readFile(new URL('../config/jira-story-review.json', import.meta.url), 'utf8'));
  const keys = new Set(settings.scope_reviews.filter(review => review.relation === 'overlap').flatMap(review => review.issues));
  for (const key of ['EIM-6744', 'EIM-6745', 'EIM-6746', 'EIM-6747', 'EIM-6748', 'EIM-6749', 'EIM-6758']) assert.ok(keys.has(key));
});

test('reuse descriptions retain existing text, combine source identities and end with ERP cases', () => {
  const makeStory = (id, title) => ({ id, title, draft: `# ${title}\n\n## Context\n\nKeep this requirement.\n\n## Acceptance Criteria\n\n### Scenario 1 - Read\nGIVEN permission\nWHEN requested\nTHEN return records\n\n## Notes & References\n\n- [SPEC](https://confluence.example.test/page).\n\n## ERP use cases\n\nSIR.1.1.\n` });
  const result = combineDrafts([makeStory('STORY-SEI-RCV-001', 'Receiving - Collect'), makeStory('STORY-SEI-RCV-006', 'Receiving - List')], 'Original issue context.');
  assert.ok(result.description.includes('Original issue context.'));
  assert.ok(result.description.includes('Draft for review'));
  assert.ok(result.description.includes('Source story ID: STORY-SEI-RCV-001'));
  assert.ok(result.description.includes('Source story ID: STORY-SEI-RCV-006'));
  assert.ok(result.description.includes('h4. Scenario 1'));
  assert.ok(result.description.endsWith('SIR.1.1.'));
});

test('existing issue updates allow only Description and Epic Link', () => {
  const action = { action: 'update_existing', proposed_payload: { fields: { description: 'Draft for review', customfield_10800: 'EIM-6909' } } };
  validateRestrictedPayload(action, config);
  for (const field of ['summary', 'status', 'components', 'labels', 'fixVersions', 'assignee', 'priority']) {
    assert.throws(() => validateRestrictedPayload({ ...action, proposed_payload: { fields: { ...action.proposed_payload.fields, [field]: 'not allowed' } } }, config));
  }
});

test('new draft payloads omit every optional field', () => {
  const settings = { ...config, issue_type_id: '7' };
  const action = { action: 'create_draft', proposed_payload: { fields: {
    project: { key: 'EIM' }, issuetype: { id: '7' }, summary: 'Receiving - Check records', description: 'Draft for review', customfield_10800: 'EIM-6909',
  } } };
  validateRestrictedPayload(action, settings);
  assert.throws(() => validateRestrictedPayload({ ...action, proposed_payload: { fields: { ...action.proposed_payload.fields, components: [] } } }, settings));
});

test('all seven reuse targets use coherent authored descriptions with complete source markers', async () => {
  const settings = JSON.parse(await fs.readFile(new URL('../config/jira-story-review.json', import.meta.url), 'utf8'));
  const stories = await loadStories();
  const byId = new Map(stories.map(story => [story.id, story]));
  for (const rule of settings.scope_reviews.filter(rule => rule.relation === 'overlap')) {
    const group = rule.stories.map(id => byId.get(id));
    const result = await authoredDescription(rule.issues[0], group);
    assert.equal(result.markdown.split('## Context\n').length, 2);
    assert.equal(result.markdown.split('## Acceptance Criteria\n').length, 2);
    assert.ok(!result.markdown.includes('### Existing description retained'));
    assert.ok(!result.description.includes('This description is a delivery draft'));
    for (const story of group) assert.ok(result.description.includes(`Source story ID: ${story.id}`));
    assert.ok(result.source_hash);
  }
});

test('Correct is an explicit issued-invoice path, not an invented correctInvoice endpoint', async () => {
  const stories = await loadStories();
  const correction = stories.find(story => story.id === 'STORY-SEI-SND-009');
  assert.ok(correction.title.includes('Correct an issued invoice'));
  assert.ok(correction.draft.includes('separately numbered rectifying invoice'));
  assert.ok(correction.draft.includes('POST /datasets/{datasetId}/e-invoices'));
  assert.ok(correction.draft.includes('no operation or field named `correctInvoice`'));
});