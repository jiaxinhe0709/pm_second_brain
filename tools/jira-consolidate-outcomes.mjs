import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { loadStories, renderDescription, digest, inspectJira, makeClient, normalTitle } from './jira-story-review.mjs';
import { validateRestrictedPayload } from './jira-reuse-preview.mjs';
import { fieldHashes, saveJournal, verifyExisting, verifyCreated } from './jira-push-sending.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const documentDirectory = 'work/story-review/outcomes';
const sections = ['Context', 'Acceptance Criteria', 'Notes & References', 'ERP use cases'];

export function outcomeFile(outcome) {
  const slug = outcome.title.split(' - ')[1].toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return `${documentDirectory}/${outcome.id}-${slug}.md`;
}

export function candidateFile(outcome) {
  assert.match(outcome.id, /^STORY-SEI-[A-Z]+-\d+$/);
  return outcomeFile(outcome).replace('/outcomes/', '/candidates/');
}

export function validateManifest(manifest, stories) {
  assert.equal(manifest.epic_key, 'EIM-6909');
  assert.equal(manifest.groups.length, 19);
  const expected = { onboarding: 3, sending: 5, receiving: 4, lifecycle: 4, offboarding: 3 };
  const byId = new Map(stories.map(story => [story.id, story]));
  const owned = manifest.groups.flatMap(group => group.sources);
  assert.equal(new Set(owned).size, owned.length, 'A component has more than one authoritative outcome');
  assert.deepEqual([...owned, ...manifest.deferred_sources].toSorted(), [...byId.keys()].toSorted());
  assert.deepEqual(manifest.deferred_sources, ['STORY-SEI-LIF-007']);
  assert.equal(new Set(manifest.groups.map(group => group.id)).size, 19);
  const keys = manifest.groups.map(group => group.key).filter(Boolean);
  assert.equal(keys.length, 17);
  assert.equal(new Set(keys).size, keys.length);
  for (const [journey, count] of Object.entries(expected)) assert.equal(manifest.groups.filter(group => group.journey === journey).length, count);
  for (const group of manifest.groups) {
    assert.ok(!byId.has(group.id), 'Outcome must have a new permanent ID');
    assert.ok(group.sources.length && group.context.trim());
    assert.ok(group.title.startsWith(group.journey[0].toUpperCase() + group.journey.slice(1) + ' - '));
    if (group.key) assert.match(group.key, /^EIM-\d+$/);
    for (const id of [...group.sources, ...(group.shared_controls || [])]) assert.equal(byId.get(id)?.journey, group.journey);
  }
  return byId;
}

function parseSections(story) {
  const parts = story.draft.split(/^## (.+)$/m);
  const result = {};
  for (let index = 1; index < parts.length; index += 2) result[parts[index].trim()] = parts[index + 1].trim();
  assert.deepEqual(Object.keys(result), sections);
  return result;
}

export function renderOutcome(group, byId) {
  const inputs = [...group.sources, ...(group.shared_controls || [])].map(id => ({ story: byId.get(id), parts: parseSections(byId.get(id)) }));
  const scenarios = [];
  const seen = new Map();
  const coverage = {};
  for (const { story, parts } of inputs) {
    const blocks = parts['Acceptance Criteria'].split(/^### Scenario \d+ - /m).slice(1);
    assert.ok(blocks.length);
    coverage[story.id] = [];
    for (const block of blocks) {
      const newline = block.indexOf('\n');
      const name = block.slice(0, newline).trim();
      const body = block.slice(newline + 1).trim();
      for (const keyword of ['GIVEN', 'WHEN', 'THEN']) assert.match(body, new RegExp(`^${keyword} `, 'm'));
      const identity = body.replace(/\s+/g, ' ');
      if (!seen.has(identity)) {
        scenarios.push({ name, body });
        seen.set(identity, scenarios.length);
      }
      coverage[story.id].push(seen.get(identity));
    }
  }
  const review = group.local_review;
  const reviewCoverage = {};
  let baselineScenarioCount = scenarios.length;
  if (review) {
    const api = new Set(review.api_scenarios);
    const gaps = new Set(review.gap_scenarios);
    for (const number of [...api, ...gaps, ...Object.keys(review.replacements || {}).map(Number), ...Object.keys(review.scenario_titles || {}).map(Number)]) assert.ok(Number.isInteger(number) && number > 0 && number <= scenarios.length, `${group.id}: invalid review scenario number`);
    assert.ok([...api].every(number => !gaps.has(number)), 'Scenario has conflicting review categories');
    for (const [index, scenario] of scenarios.entries()) {
      const number = index + 1;
      scenario.name = `[${api.has(number) ? 'API contract' : gaps.has(number) ? 'Contract gap' : 'Business control'}] ${review.scenario_titles?.[number] || scenario.name}`;
      if (review.replacements?.[number]) scenario.body = review.replacements[number].replace(/\n/g, '  \n');
      for (const keyword of ['GIVEN', 'WHEN', 'THEN']) assert.match(scenario.body, new RegExp(`^${keyword} `, 'm'));
    }
    for (const addition of review.additional_scenarios || []) {
      assert.ok(['API contract', 'Business control', 'Contract gap'].includes(addition.category), `${group.id}: invalid additional scenario category`);
      assert.ok(typeof addition.name === 'string' && addition.name.trim() && !/[\r\n]/.test(addition.name), `${group.id}: invalid additional scenario title`);
      assert.ok(typeof addition.body === 'string', `${group.id}: missing additional scenario body`);
      for (const keyword of ['GIVEN', 'WHEN', 'THEN']) assert.match(addition.body, new RegExp(`^${keyword} `, 'm'));
      scenarios.push({ name: `[${addition.category}] ${addition.name}`, body: addition.body.replace(/\n/g, '  \n') });
    }
    baselineScenarioCount = scenarios.length;
    if (review.scenario_plan) {
      const mapping = new Map();
      const claim = (number, disposition) => {
        assert.ok(Number.isInteger(number) && number > 0 && number <= baselineScenarioCount, `${group.id}: invalid covered scenario`);
        assert.ok(!Object.hasOwn(reviewCoverage, number), `${group.id}: scenario ${number} has more than one owner`);
        reviewCoverage[number] = disposition;
      };
      const revised = review.scenario_plan.map((item, index) => {
        assert.ok(['API contract', 'Business control'].includes(item.category), `${group.id}: design questions belong in dependencies`);
        assert.ok(typeof item.name === 'string' && item.name.trim() && !/[\r\n]/.test(item.name));
        for (const keyword of ['GIVEN', 'WHEN', 'THEN']) assert.match(item.body, new RegExp(`^${keyword} `, 'm'));
        assert.ok(Array.isArray(item.covers) && item.covers.length);
        for (const number of item.covers) {
          claim(number, { kind: 'scenario', scenario: index + 1 });
          mapping.set(number, index + 1);
        }
        return { name: `[${item.category}] ${item.name}`, body: item.body.replace(/\n/g, '  \n') };
      });
      for (const item of review.dependencies_coverage || []) {
        assert.ok(item.target && item.reason && review.notes?.includes(item.target), `${group.id}: missing dependency trace`);
        claim(item.number, { kind: 'dependency', target: item.target, reason: item.reason });
      }
      assert.equal(Object.keys(reviewCoverage).length, baselineScenarioCount, `${group.id}: review scenario coverage is incomplete`);
      for (const [id, numbers] of Object.entries(coverage)) {
        coverage[id] = numbers.map(number => {
          assert.ok(mapping.has(number), `${group.id}: component acceptance must retain an owning scenario`);
          return mapping.get(number);
        });
      }
      scenarios.splice(0, scenarios.length, ...revised);
    }
  }
  const decisionHeading = review?.use_story_template ? 'Dependencies and open decisions' : 'Notes & References';
  const coverageHeading = review?.use_story_template ? 'References and product coverage' : 'ERP use cases';
  const notes = review?.notes === undefined
    ? [...new Set(inputs.flatMap(item => item.parts['Notes & References'].split('\n')).filter(line => line.trim()))]
    : [review.notes];
  const erp = review?.erp_use_cases === undefined ? [...new Set(inputs.map(item => item.parts['ERP use cases']))] : [review.erp_use_cases];
  const body = ['## Context', '', '**Draft for review.**', '', group.context, '', '## Acceptance Criteria', '',
    ...scenarios.flatMap((scenario, index) => [`### Scenario ${index + 1} - ${scenario.name}`, '', scenario.body, '']),
    `## ${decisionHeading}`, '',
    ...(review ? ['**Local review only. Not approved for Jira publication.**', '',
      ...(review.use_story_template
        ? ['API contract checks cite the pinned contract. Business control checks state required outcomes. Neither label proves deployment; missing contracts and qualification evidence are listed below.', '']
        : ['API contract scenarios describe the pinned feature-branch contract, not verified deployment. Business control scenarios state product requirements; they are not claims of a documented endpoint. Contract gap scenarios require an agreed interface or mapping before implementation.', '',
          'API examples assume authentication, dataset permission and valid path identifiers. Documented JSON request bodies use application/vnd.api+json. Include Idempotency-Key where required; this alone does not prove a replay guarantee beyond the documented operation.', '']),
      review.boundary, ''] : []),
    ...notes, '',
    ...(group.sources.length ? [`Source components: ${group.sources.join(', ')}. These are coverage inputs, not separate delivery stories.`] : [group.source_note]),
    ...(group.shared_controls?.length ? [`Shared control references: ${group.shared_controls.join(', ')}. Their applicable scenarios are included above.`] : []),
    '', `## ${coverageHeading}`, '', ...erp.flatMap(text => [text, ''])].join('\n').trim() + '\n';
  const markers = group.sources.map(id => `Source story ID: ${id}`).join('\n');
  const description = renderDescription(body.replace(`\n## ${coverageHeading}\n`, `\n${markers}\n\n## ${coverageHeading}\n`), group.id);
  assert.ok(description.length <= 32767, `${group.id}: description exceeds Jira limit`);
  for (const { story, parts } of inputs) {
    assert.ok(parts['Notes & References'].includes('https://confluence.sage.com/'));
    for (const gate of story.gates) assert.ok(body.includes(gate), `${group.id}: lost gate ${gate}`);
    for (const item of story.erp_cases) assert.ok(body.includes(item.id), `${group.id}: lost ERP reference ${item.id}`);
  }
  if (review?.updated) assert.match(review.updated, /^\d{4}-\d{2}-\d{2}$/, `${group.id}: invalid review date`);
  const markdown = ['---', `id: ${group.id}`, `title: ${group.title}`, 'type: story-draft', 'status: draft', 'owner: Jiaxin He',
    `created: ${group.created || '2026-11-30'}`, `updated: ${review?.updated || '2026-11-30'}`, 'related:', ...(group.related || group.sources).map(id => `  - ${id}`),
    'confluence:', '  publish: false', '  page_id: ""', '---', '', `# ${group.title}`, '', body].join('\n');
  return { body, markdown, description, coverage, review_coverage: reviewCoverage, baseline_scenario_count: baselineScenarioCount, scenario_count: scenarios.length, hash: digest(markdown) };
}

export async function loadOutcomes() {
  const manifest = JSON.parse(await fs.readFile(path.join(root, 'config/jira-outcome-consolidation.json'), 'utf8'));
  const stories = await loadStories();
  const byId = validateManifest(manifest, stories);
  let localReview = null;
  try { localReview = JSON.parse(await fs.readFile(path.join(root, 'config/jira-local-story-review.json'), 'utf8')); }
  catch (error) { if (error.code !== 'ENOENT') throw error; }
  if (localReview) {
    assert.equal(localReview.mode, 'local-review-only');
    assert.equal(localReview.jira_push_approved, false);
    assert.deepEqual(Object.keys(localReview.stories).toSorted(), manifest.groups.map(group => group.id).toSorted());
  }
  const candidates = (localReview?.candidates || []).map(candidate => {
    assert.ok(!byId.has(candidate.id) && !manifest.groups.some(group => group.id === candidate.id), 'Candidate ID already exists');
    assert.equal(candidate.key, null, 'A new local candidate has no Jira key');
    assert.deepEqual(candidate.sources, [], 'Product candidates do not re-own component source markers');
    assert.ok(candidate.related?.length && candidate.source_note);
    return { ...candidate, ...renderOutcome(candidate, byId) };
  });
  assert.equal(new Set(candidates.map(item => item.id)).size, candidates.length);
  return { manifest, stories, byId, local_review: localReview, candidates, outcomes: manifest.groups.map(original => {
    const review = localReview?.stories[original.id];
    const group = review ? { ...original, context: review.context || original.context, local_review: review } : original;
    return { ...group, ...renderOutcome(group, byId) };
  }) };
}

export async function assertPublicationAllowed() {
  let review;
  try { review = JSON.parse(await fs.readFile(path.join(root, 'config/jira-local-story-review.json'), 'utf8')); }
  catch (error) { if (error.code !== 'ENOENT') throw error; return; }
  assert.equal(review.jira_push_approved, true, 'Local story review is not approved for Jira publication. Review locally and obtain explicit approval first.');
}

const localDirectory = path.join(root, '.jira-story-review.local/outcome-consolidation');
const protectedFields = Object.keys(fieldHashes({}));

export function duplicateTransition(metadata) {
  const candidates = metadata.transitions.filter(item => item.to?.name === 'Discarded'
    && item.fields?.resolution?.allowedValues?.some(value => value.name === 'Duplicate')
    && Object.entries(item.fields || {}).every(([field, value]) => field === 'resolution' || !value.required));
  assert.equal(candidates.length, 1, 'No unique direct Discarded / Duplicate transition; stop for workflow review');
  return { transition: { id: candidates[0].id }, fields: { resolution: { id: candidates[0].fields.resolution.allowedValues.find(value => value.name === 'Duplicate').id } } };
}

export function validateWrite(action, config, allowed) {
  assert.equal(config.base_url, 'https://jira.sage.com');
  assert.equal(config.project_key, 'EIM');
  assert.equal(config.epic_key, 'EIM-6909');
  if (action.role === 'duplicate_transition') {
    assert.ok(allowed.duplicates[action.key]);
    assert.deepEqual(action.payload, allowed.duplicates[action.key]);
    assert.deepEqual(Object.keys(action.payload).toSorted(), ['fields', 'transition']);
    assert.deepEqual(Object.keys(action.payload.fields), ['resolution']);
    assert.equal(action.payload.fields.resolution.id, '3');
    return;
  }
  const creating = action.role === 'outcome_create';
  assert.ok(creating ? allowed.creates.includes(action.id) && !action.key
    : action.role === 'outcome_update' ? allowed.updates.includes(action.key)
      : action.role === 'duplicate_note' && Object.hasOwn(allowed.duplicates, action.key), 'Unapproved issue or action');
  validateRestrictedPayload({ action: creating ? 'create_draft' : 'update_existing', proposed_payload: action.payload }, config);
  assert.ok(action.payload.fields.description.length <= 32767);
}

export function makeWriter(config, token, allowed, fetcher = fetch) {
  assert.ok(token && !/[\r\n]/.test(token));
  return async action => {
    validateWrite(action, config, allowed);
    const creating = action.role === 'outcome_create';
    const endpoint = creating ? '/rest/api/2/issue' : `/rest/api/2/issue/${action.key}${action.role === 'duplicate_transition' ? '/transitions' : ''}`;
    let response;
    try {
      response = await fetcher(config.base_url + endpoint, { method: creating || action.role === 'duplicate_transition' ? 'POST' : 'PUT',
        redirect: 'error', signal: AbortSignal.timeout(30000), headers: { Authorization: `Bearer ${token}`, Accept: 'application/json', 'Content-Type': 'application/json' }, body: JSON.stringify(action.payload) });
    } catch { throw new Error('Uncertain Jira write. Reconcile the original effect; do not retry automatically.'); }
    if (!response.ok) throw new Error(`Jira returned HTTP ${response.status}. Stop and reconcile before another attempt.`);
    if (!creating) return action.key;
    let result;
    try { result = await response.json(); } catch { throw new Error('Creation response is unreadable. Reconcile the source marker; do not repeat POST.'); }
    assert.match(result.key || '', /^EIM-\d+$/);
    return result.key;
  };
}

async function readIssue(client, key, config) {
  return client.get(`/rest/api/2/issue/${key}`, { fields: [...protectedFields, 'project', 'description', 'updated', 'resolution', config.epic_field_id].join(',') });
}

function snapshot(issue, config) {
  return { protected: fieldHashes(issue.fields), description: digest(issue.fields.description || ''), updated: issue.fields.updated,
    epic: issue.fields[config.epic_field_id] || null, resolution: digest(JSON.stringify(issue.fields.resolution ?? null)) };
}

async function readJson(filename, fallback) {
  try { return JSON.parse(await fs.readFile(filename, 'utf8')); } catch (error) { if (error.code !== 'ENOENT') throw error; return fallback; }
}

async function verifyOriginal(issue, originalId, originals, config) {
  const old = originals.get(originalId);
  if (old) {
    assert.equal(old.key, issue.key);
    const { entry, update } = old;
    assert.equal(entry?.stage, 'verified');
    const fields = { ...(update ? {} : { project: { key: config.project_key }, issuetype: { id: config.issue_type_id }, summary: issue.fields.summary }),
      description: issue.fields.description, [config.epic_field_id]: config.epic_key };
    assert.equal(digest(JSON.stringify({ fields })), entry.payload_hash, `${issue.key}: description or title changed since the verified individual batch`);
    assert.equal(issue.fields[config.epic_field_id], config.epic_key);
  } else {
    assert.ok(['EIM-6758', 'EIM-6749'].includes(issue.key));
    const oldPlan = await readJson(path.join(root, '.jira-story-review.local/reuse-preview/plan.json'));
    const before = oldPlan.actions.find(action => action.key === issue.key);
    assert.equal(digest(issue.fields.description || ''), before.before_description_hash);
    const protectedSnapshot = Object.fromEntries(oldPlan.unchanged_fields.map(field => [field, issue.fields[field] ?? null]));
    assert.equal(digest(JSON.stringify(protectedSnapshot)), before.before_protected_fields_hash);
    assert.equal(issue.fields[config.epic_field_id] || null, before.before_epic);
  }
  assert.equal(issue.fields.status.name, 'New', `${issue.key}: work has progressed; review before consolidation`);
  assert.equal(issue.fields.resolution, null);
}

async function originalInventory() {
  const inventory = new Map();
  const oldSending = await readJson(path.join(root, '.jira-story-review.local/sending-push/journal.json'));
  const updateKeys = new Set(['EIM-6744', 'EIM-6746', 'EIM-6745', 'EIM-6747', 'EIM-6748']);
  for (const journey of ['onboarding', 'sending', 'receiving', 'offboarding']) {
    const journal = await readJson(path.join(root, `.jira-story-review.local/individual-stories/${journey}/journal.json`));
    assert.equal(journal.stage, 'complete');
    for (const [id, key] of Object.entries(journal.mapping)) inventory.set(id, { key, update: updateKeys.has(key), entry: journal.entries[id] || oldSending.actions[id] });
  }
  assert.equal(inventory.size, 36);
  return inventory;
}

async function writeDocuments(data) {
  await fs.mkdir(path.join(root, documentDirectory), { recursive: true });
  for (const outcome of data.outcomes) {
    const filename = path.join(root, outcomeFile(outcome));
    const earlierName = path.join(root, documentDirectory, outcome.id + '.md');
    try {
      assert.equal(await fs.readFile(earlierName, 'utf8'), outcome.markdown, 'Do not replace an edited draft');
      await fs.link(earlierName, filename);
      await fs.unlink(earlierName);
    } catch (error) { if (error.code !== 'ENOENT') throw error; }
    try { await fs.writeFile(filename, outcome.markdown, { flag: 'wx' }); } catch (error) {
      if (error.code !== 'EEXIST') throw error;
      assert.equal(await fs.readFile(filename, 'utf8'), outcome.markdown, `${outcome.id}: generated draft was edited; do not overwrite it`);
    }
  }
}

export function titleAlignmentNotice(receipt, outcomes, mapping) {
  const aligned = receipt?.stage === 'complete' && receipt.results?.length === 19
    && outcomes.every(outcome => receipt.results.some(item => item.id === outcome.id && item.key === mapping[outcome.id] && item.title === outcome.title));
  return aligned ? 'All 19 Jira summaries now match the outcome titles after the separately approved Summary-only alignment.'
    : 'The index uses canonical outcome titles; the original consolidation preserved existing Jira summaries. Any later title alignment needs a matching verified receipt.';
}

export function deletedDuplicateKeys(receipt, duplicates) {
  if (!receipt) return new Set();
  assert.deepEqual(receipt.approved_keys.toSorted(), duplicates.map(item => item.key).toSorted(), 'Deletion receipt has a different scope');
  const deleted = new Set(duplicates.filter(item => receipt.entries[item.key]?.stage === 'verified_deleted' && receipt.entries[item.key].owner === item.owner).map(item => item.key));
  if (receipt.stage === 'complete') assert.equal(deleted.size, duplicates.length, 'Complete deletion receipt is missing verified keys');
  return deleted;
}

async function writeReports(data, journal) {
  assert.equal(journal.stage, 'complete');
  assert.equal(journal.results.length, 19);
  assert.equal(journal.duplicates.length, 21);
  const naming = titleAlignmentNotice(await readJson(path.join(root, '.jira-story-review.local/title-alignment/journal.json'), null), data.outcomes, journal.mapping);
  const deleted = deletedDuplicateKeys(await readJson(path.join(root, '.jira-story-review.local/delete-created-duplicates/journal.json'), null), journal.duplicates);
  const title = journey => journey[0].toUpperCase() + journey.slice(1);
  const index = ['# Phase 1 outcome stories', '',
    ...(data.local_review ? ['**Local review only. Not approved for Jira publication.** The linked drafts contain unpublished API-scenario revisions. Jira links identify the existing issues, not confirmation that their descriptions match these drafts.', ''] : []),
    '**Current delivery review: 19 outcome stories under EIM-6909.** Review these stories instead of implementing the 44 historical component drafts separately.', '',
    `All retained issues were verified as New. ${naming} This is draft-for-review scope, not implementation approval. Releases, Components, owners and other protected fields were preserved.`, '',
    'All original acceptance scenarios, ERP references and open gates are retained. The coverage inputs below link the unchanged original drafts. Shared environment-isolation checks are included in approval and certificate outcomes; shared report recovery is included in payment and correction outcomes.', ''];
  const dashboard = ['# Jira outcome consolidation', '',
    ...(data.local_review ? ['**Local API-scenario review pending.** Local draft links show unpublished revisions. Jira remains on the last approved wording; no push is authorised by this report.', ''] : []),
    `**Applied and verified on 30 November 2026:** 19 retained outcome stories under [EIM-6909](https://jira.sage.com/browse/EIM-6909). Of the 21 absorbed issues, ${deleted.size} have been permanently deleted with explicit approval; any remaining issues are Discarded / Duplicate.`, '',
    '| Journey | Current outcome stories |', '|---|---|',
    ...['onboarding', 'sending', 'receiving', 'lifecycle', 'offboarding'].map(journey => `| ${title(journey)} | ${data.outcomes.filter(item => item.journey === journey).length} |`), '',
    `The user approved duplicate resolution after consolidation. All retained issues remain New with draft-for-review descriptions. ${naming} Their releases, Components, assignees and other protected fields were preserved. Only EIM-7029 and EIM-7030 were newly created in the consolidation batch.`, '',
    '[Review the current local outcome drafts and complete source mapping](../../work/story-review/outcomes/README.md). Original component drafts remain unchanged; they are not additional delivery stories. Optional seller reporting remains a gated local candidate. Derived acceptance and the four-day input remain unverified, not enabled rules.', '',
    '| Outcome | Jira | Local draft |', '|---|---|---|'];
  for (const journey of ['onboarding', 'sending', 'receiving', 'lifecycle', 'offboarding']) {
    index.push(`## ${title(journey)}`, '', '| Outcome | Jira | Coverage inputs |', '|---|---|---|');
    for (const outcome of data.outcomes.filter(item => item.journey === journey)) {
      const key = journal.mapping[outcome.id];
      assert.match(key || '', /^EIM-\d+$/);
      const file = outcomeFile(outcome);
      const coverage = outcome.sources.map(id => `[${id}](${path.relative(documentDirectory, data.byId.get(id).source_file)})`).join(', ');
      index.push(`| [${outcome.title}](${path.basename(file)}) | [${key}](https://jira.sage.com/browse/${key}) | ${coverage} |`);
      dashboard.push(`| ${outcome.title} | [${key}](https://jira.sage.com/browse/${key}) | [Review](../../${file}) |`);
      journal.results.find(item => item.id === outcome.id).document = file;
    }
    index.push('');
  }
  const deferred = data.byId.get('STORY-SEI-LIF-007');
  index.push('## Deferred Candidate', '', `[Optional seller reporting](${path.relative(documentDirectory, deferred.source_file)}) remains a local qualification candidate. It is not a fifth committed Lifecycle delivery story.`, '',
    '## Consolidation Record', '', '[Verified Jira mapping and duplicate dispositions](../../../.jira-story-review.local/reuse-preview/README.md). The original journey indexes and earlier receipts are historical. The source grouping is in [the consolidation manifest](../../../config/jira-outcome-consolidation.json).', '');
  dashboard.push('', '## Absorbed Issues', '',
    deleted.size ? `${deleted.size} created duplicates have been permanently deleted and verified absent. Their criteria and gates remain in the retained outcomes. Original local drafts and journals preserve the source mapping; deleted Jira history is no longer available. Deleted keys below are historical references, not live issue links.`
      : 'Each issue below is Discarded with resolution Duplicate. Its criteria and gates are retained in the target; the forwarding description and Jira history preserve traceability. No issues were deleted.', '',
    '| Duplicate | Retained outcome |', '|---|---|', ...journal.duplicates.map(item => `| ${deleted.has(item.key) ? `${item.key} (deleted)` : `[${item.key}](https://jira.sage.com/browse/${item.key})`} | [${item.owner}](https://jira.sage.com/browse/${item.owner}) |`), '',
    '## Evidence and Historical Plans', '',
    '[Current consolidation plan](../outcome-consolidation/plan.json) and journal record the verified source coverage and writes. Earlier [seven-target preview](plan.json), individual-story receipts and publishers are historical; do not replay them or recreate absorbed stories. The current [master review guide](../../work/story-review/README.md) starts from the outcome index. No Confluence publication or source-spec status changed.', '');
  await fs.writeFile(path.join(root, documentDirectory, 'README.md'), index.join('\n'));
  await fs.writeFile(path.join(root, '.jira-story-review.local/reuse-preview/README.md'), dashboard.join('\n'), { mode: 0o600 });
  const planPath = path.join(localDirectory, 'plan.json');
  const plan = await readJson(planPath);
  for (const action of plan.actions) action.document = outcomeFile(data.outcomes.find(item => item.id === action.id));
  await fs.writeFile(planPath, JSON.stringify(plan, null, 2) + '\n', { mode: 0o600 });
  await saveJournal(path.join(localDirectory, 'journal.json'), journal);
}

export async function main(args = process.argv.slice(2)) {
  if (args.length === 1 && args[0] === '--reports') {
    const data = await loadOutcomes();
    const journal = await readJson(path.join(localDirectory, 'journal.json'));
    assert.equal(journal.stage, 'complete', 'Reports require the completed verified batch');
    await writeDocuments(data);
    await writeReports(data, journal);
    console.log('Updated the current outcome index and Jira dashboard from the completed journal. No Jira calls.');
    return;
  }
  const live = args.length === 2 && args[0] === '--live' && args[1] === 'CONSOLIDATE-EIM-6909';
  assert.ok(!args.length || live, 'Default is a preview. Live requires --live CONSOLIDATE-EIM-6909');
  if (live) await assertPublicationAllowed();
  execFileSync(process.execPath, [path.join(root, 'tools/story-review.mjs'), '--check', 'all'], { cwd: root, stdio: 'inherit' });
  const data = await loadOutcomes();
  await writeDocuments(data);
  await fs.mkdir(localDirectory, { recursive: true, mode: 0o700 });
  const journalPath = path.join(localDirectory, 'journal.json');
  const journal = await readJson(journalPath, { schema_version: 1, entries: {}, mapping: {}, resolutions: {} });
  const sourceHash = digest(JSON.stringify({ manifest: data.manifest, sources: data.stories.map(story => [story.id, story.input_hash]) }));
  if (journal.source_hash) assert.equal(journal.source_hash, sourceHash, 'Inputs changed after an attempt; do not reuse approval');
  journal.source_hash = sourceHash;
  process.loadEnvFile(path.join(root, '.env'));
  const configured = await readJson(path.join(root, 'config/jira-story-review.json'));
  const client = makeClient(configured.base_url, process.env.JIRA_PAT);
  const inspection = await inspectJira(client, configured);
  assert.equal(inspection.blockers.length, 0);
  const config = inspection.config;
  const originals = await originalInventory();
  const retained = new Set(data.outcomes.map(outcome => outcome.key).filter(Boolean));
  const actions = [];
  const duplicates = [];
  const allowed = { updates: [...retained], creates: data.outcomes.filter(outcome => !outcome.key).map(outcome => outcome.id), duplicates: {} };
  const sourceOwners = new Map(data.outcomes.flatMap(outcome => outcome.sources.map(id => [id, outcome])));
  for (const outcome of data.outcomes) {
    const key = outcome.key || journal.mapping[outcome.id] || null;
    const fields = outcome.key ? { description: outcome.description, [config.epic_field_id]: config.epic_key }
      : { project: { key: config.project_key }, issuetype: { id: config.issue_type_id }, summary: outcome.title, description: outcome.description, [config.epic_field_id]: config.epic_key };
    const action = { id: outcome.id, role: outcome.key ? 'outcome_update' : 'outcome_create', key: outcome.key, summary: outcome.title,
      payload: { fields }, sources: outcome.sources, coverage: outcome.coverage, document: outcomeFile(outcome) };
    validateWrite(action, config, allowed);
    const entry = journal.entries[action.id];
    if (entry) assert.equal(entry.payload_hash, digest(JSON.stringify(action.payload)));
    const matches = inspection.issues.filter(issue => String(issue.fields.description || '').includes(`Source story ID: ${outcome.id}`)
      || (!outcome.key && normalTitle(issue.fields.summary || '') === normalTitle(outcome.title)));
    assert.ok(matches.length <= 1, `${outcome.id}: ambiguous existing outcome`);
    if (entry) {
      const effectKey = key || entry.result_key || matches[0]?.key;
      assert.ok(effectKey, `${outcome.id}: prior effect is uncertain; reconcile manually`);
      const current = await readIssue(client, effectKey, config);
      if (outcome.key) verifyExisting(current.fields, { proposed_payload: action.payload }, config, entry.before_hashes);
      else verifyCreated(current.fields, { summary: outcome.title, proposed_payload: action.payload }, config);
      action.applied_key = effectKey;
    } else if (outcome.key) {
      assert.equal(matches.length, 0);
      const current = await readIssue(client, key, config);
      const originalId = [...originals].find(([, value]) => value.key === key)?.[0];
      await verifyOriginal(current, originalId, originals, config);
      action.before = snapshot(current, config);
      const metadata = await client.get(`/rest/api/2/issue/${key}/editmeta`);
      assert.ok(metadata.fields?.description && metadata.fields?.[config.epic_field_id]);
    } else assert.equal(matches.length, 0, 'Existing outcome has no journal; review instead of creating');
    actions.push(action);
  }
  for (const [originalId, original] of originals) {
    if (retained.has(original.key)) continue;
    const owner = sourceOwners.get(originalId);
    assert.ok(owner?.key);
    const fields = { description: `h2. Consolidated delivery scope\n\nThis delivery slice is covered by [${owner.title}|${config.base_url}/browse/${owner.key}].\n\nDo not implement this issue separately. Its acceptance criteria, open gates and ERP references are retained in the consolidated outcome and its linked local source documents. The earlier description remains in Jira history.\n\nHistorical component: ${originalId}.`, [config.epic_field_id]: config.epic_key };
    const current = await readIssue(client, original.key, config);
    const noteId = `note:${original.key}`;
    const entry = journal.entries[noteId];
    if (entry) {
      assert.equal(digest(JSON.stringify({ fields })), entry.payload_hash);
      assert.equal(current.fields.description, fields.description);
      const expected = { ...entry.before_hashes };
      if (journal.entries[`resolve:${original.key}`]) expected.status = fieldHashes(current.fields).status;
      verifyExisting(current.fields, { proposed_payload: { fields } }, config, expected);
    } else await verifyOriginal(current, originalId, originals, config);
    let transition = journal.resolutions[original.key];
    if (journal.entries[`resolve:${original.key}`]) {
      assert.equal(current.fields.status.name, 'Discarded');
      assert.equal(current.fields.resolution?.name, 'Duplicate');
    } else {
      assert.equal(current.fields.status.name, 'New');
      transition = duplicateTransition(await client.get(`/rest/api/2/issue/${original.key}/transitions`, { expand: 'transitions.fields' }));
    }
    assert.ok(transition);
    allowed.duplicates[original.key] = transition;
    duplicates.push({ id: noteId, role: 'duplicate_note', key: original.key, owner: owner.key, original_id: originalId, payload: { fields }, before: snapshot(current, config), transition });
  }
  assert.equal(duplicates.length, 21);
  for (const action of duplicates) validateWrite(action, config, allowed);
  const plan = { generated_at: new Date().toISOString(), source_hash: sourceHash, mode: 'CONSOLIDATION_PREVIEW', jira_writes_enabled: false,
    retained_outcomes: 19, new_issues: 2, duplicate_resolutions: 21, visible_issues: inspection.issues.length, actions, duplicates, deferred_sources: data.manifest.deferred_sources };
  await fs.writeFile(path.join(localDirectory, 'plan.json'), JSON.stringify(plan, null, 2) + '\n', { mode: 0o600 });
  console.log(`Consolidation preflight: 17 retained issues, 2 new Lifecycle stories, 21 Duplicate resolutions; ${inspection.issues.length} visible issues checked.`);
  if (!live) { console.log('Preview only. 0 Jira writes.'); return; }
  const lockPath = path.join(root, '.jira-story-review.local/sending-push/live.lock');
  const lock = await fs.open(lockPath, 'wx', 0o600);
  try {
    const write = makeWriter(config, process.env.JIRA_PAT, allowed);
    const currentInputs = await loadOutcomes();
    assert.equal(digest(JSON.stringify({ manifest: currentInputs.manifest, sources: currentInputs.stories.map(story => [story.id, story.input_hash]) })), sourceHash);
    for (const action of [...actions.filter(item => item.role === 'outcome_create'), ...actions.filter(item => item.role === 'outcome_update')]) {
      if (action.applied_key) {
        journal.mapping[action.id] = action.applied_key;
        journal.entries[action.id].stage = 'verified';
        await saveJournal(journalPath, journal);
        continue;
      }
      let before;
      if (action.key) {
        before = await readIssue(client, action.key, config);
        assert.deepEqual(snapshot(before, config), action.before, `${action.key}: concurrent edit`);
      } else {
        const search = await client.get('/rest/api/2/search', { jql: `project = EIM AND (text ~ "${action.id}" OR summary ~ "${action.summary}")`, maxResults: 100, fields: 'summary,description' });
        assert.ok(Number.isInteger(search.total) && search.total <= 100 && search.issues.length === search.total);
        assert.ok(!search.issues.some(issue => String(issue.fields.description).includes(`Source story ID: ${action.id}`) || normalTitle(issue.fields.summary) === normalTitle(action.summary)), 'A duplicate appeared before creation');
      }
      const entry = { stage: 'attempt_started', payload_hash: digest(JSON.stringify(action.payload)), before_hashes: before ? fieldHashes(before.fields) : null };
      journal.entries[action.id] = entry;
      await saveJournal(journalPath, journal);
      entry.result_key = await write(action);
      entry.stage = 'write_returned';
      await saveJournal(journalPath, journal);
      const current = await readIssue(client, entry.result_key, config);
      if (action.key) verifyExisting(current.fields, { proposed_payload: action.payload }, config, entry.before_hashes);
      else verifyCreated(current.fields, { summary: action.summary, proposed_payload: action.payload }, config);
      entry.stage = 'verified';
      journal.mapping[action.id] = entry.result_key;
      await saveJournal(journalPath, journal);
      console.log(`Outcome verified: ${entry.result_key} | ${action.summary}`);
    }
    assert.equal(Object.keys(journal.mapping).length, 19, 'Do not close anything before all retained outcomes exist');
    for (const action of duplicates) {
      const current = await readIssue(client, action.key, config);
      if (!journal.entries[action.id]) {
        assert.deepEqual(snapshot(current, config), action.before, `${action.key}: concurrent edit before duplicate note`);
        journal.entries[action.id] = { stage: 'attempt_started', payload_hash: digest(JSON.stringify(action.payload)), before_hashes: fieldHashes(current.fields) };
        await saveJournal(journalPath, journal);
        await write(action);
        const saved = await readIssue(client, action.key, config);
        verifyExisting(saved.fields, { proposed_payload: action.payload }, config, journal.entries[action.id].before_hashes);
        journal.entries[action.id].stage = 'verified';
        await saveJournal(journalPath, journal);
      }
      const resolveId = `resolve:${action.key}`;
      if (!journal.entries[resolveId]) {
        const before = await readIssue(client, action.key, config);
        verifyExisting(before.fields, { proposed_payload: action.payload }, config, journal.entries[action.id].before_hashes);
        assert.equal(before.fields.status.name, 'New');
        const transition = duplicateTransition(await client.get(`/rest/api/2/issue/${action.key}/transitions`, { expand: 'transitions.fields' }));
        assert.deepEqual(transition, action.transition);
        journal.resolutions[action.key] = transition;
        journal.entries[resolveId] = { stage: 'attempt_started', before_hashes: fieldHashes(before.fields) };
        await saveJournal(journalPath, journal);
        await write({ id: resolveId, key: action.key, role: 'duplicate_transition', payload: transition });
      }
      const saved = await readIssue(client, action.key, config);
      assert.equal(saved.fields.status.name, 'Discarded');
      assert.equal(saved.fields.resolution?.name, 'Duplicate');
      const expected = { ...journal.entries[resolveId].before_hashes, status: fieldHashes(saved.fields).status };
      verifyExisting(saved.fields, { proposed_payload: action.payload }, config, expected);
      journal.entries[resolveId].stage = 'verified';
      await saveJournal(journalPath, journal);
      console.log(`Duplicate verified: ${action.key} -> ${action.owner}`);
    }
    const results = [];
    for (const outcome of data.outcomes) {
      const key = journal.mapping[outcome.id];
      const current = await readIssue(client, key, config);
      const action = actions.find(item => item.id === outcome.id);
      if (outcome.key) verifyExisting(current.fields, { proposed_payload: action.payload }, config, journal.entries[outcome.id].before_hashes);
      else verifyCreated(current.fields, { summary: outcome.title, proposed_payload: action.payload }, config);
      assert.equal(current.fields.status.name, 'New');
      results.push({ id: outcome.id, journey: outcome.journey, key, title: outcome.title, actual_summary: current.fields.summary, status: current.fields.status.name, sources: outcome.sources, document: outcomeFile(outcome) });
    }
    const finalInspection = await inspectJira(client, configured);
    for (const outcome of data.outcomes) for (const id of [outcome.id, ...outcome.sources]) {
      const owners = finalInspection.issues.filter(issue => String(issue.fields.description || '').includes(`Source story ID: ${id}`)).map(issue => issue.key);
      assert.deepEqual(owners, [journal.mapping[outcome.id]], `${id}: authoritative coverage is duplicated or missing`);
    }
    journal.stage = 'complete';
    journal.results = results;
    journal.duplicates = duplicates.map(action => ({ key: action.key, owner: action.owner, original_id: action.original_id, status: 'Discarded', resolution: 'Duplicate' }));
    journal.verified_at = new Date().toISOString();
    await saveJournal(journalPath, journal);
    await writeReports(data, journal);
    console.log('COMPLETE: 19 retained outcomes, 21 Discarded / Duplicate issues; unique source ownership verified. Optional seller reporting remains local and gated.');
  } finally { await lock.close(); await fs.unlink(lockPath); }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main().catch(error => { console.error(`Outcome consolidation stopped: ${error.message}`); process.exitCode = 1; });
