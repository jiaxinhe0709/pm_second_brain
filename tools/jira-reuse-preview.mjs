import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { digest, inspectJira, loadStories, makeClient, renderDescription, reviewMatches } from './jira-story-review.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const approvedExistingKeys = ['EIM-6744', 'EIM-6745', 'EIM-6746', 'EIM-6747', 'EIM-6748', 'EIM-6749', 'EIM-6758'];
const sections = ['Context', 'Acceptance Criteria', 'Notes & References', 'ERP use cases'];
const protectedFields = ['summary', 'issuetype', 'status', 'priority', 'assignee', 'reporter', 'components', 'fixVersions', 'labels', 'duedate', 'parent'];

function storySections(story) {
  const parts = story.draft.split(/^## (.+)$/m);
  const result = {};
  for (let index = 1; index < parts.length; index += 2) result[parts[index].trim()] = parts[index + 1].trim();
  assert.deepEqual(Object.keys(result), sections, `${story.id}: unexpected story section layout`);
  return result;
}

export function combineDrafts(stories, existingDescription = '') {
  assert.ok(stories.length);
  const parsed = stories.map(story => ({ story, parts: storySections(story) }));
  const lines = ['## Context', '',
    '**Draft for review.**', ''];
  if (existingDescription.trim()) lines.push('### Existing description retained', '', existingDescription.trim(), '');
  for (const [index, item] of parsed.entries()) {
    if (stories.length > 1) lines.push(`### ${item.story.title}`, '');
    if (index > 0) lines.push(`Source story ID: ${item.story.id}`, '');
    lines.push(item.parts.Context, '');
  }
  lines.push('## Acceptance Criteria', '');
  for (const item of parsed) {
    if (stories.length > 1) lines.push(`### ${item.story.title}`, '');
    const acceptance = stories.length > 1 ? item.parts['Acceptance Criteria'].replace(/^### /gm, '#### ') : item.parts['Acceptance Criteria'];
    lines.push(acceptance, '');
  }
  lines.push('## Notes & References', '');
  const referenceLines = new Set(parsed.flatMap(item => item.parts['Notes & References'].split('\n')));
  lines.push([...referenceLines].join('\n').trim(), '', '## ERP use cases', '');
  for (const item of parsed) {
    if (stories.length > 1) lines.push(`### ${item.story.title}`, '');
    lines.push(item.parts['ERP use cases'], '');
  }
  const markdown = lines.join('\n').trim() + '\n';
  const description = renderDescription(markdown, stories[0].id).replace(/^#### (.+)$/gm, 'h4. $1');
  for (const story of stories) assert.ok(description.includes(`Source story ID: ${story.id}`));
  return { markdown, description };
}

export async function authoredDescription(key, stories) {
  const directory = path.join(root, 'work/story-review/jira-descriptions');
  const registry = JSON.parse(await fs.readFile(path.join(directory, 'manifest.json'), 'utf8'));
  const entry = registry.descriptions[key];
  assert.ok(entry, `${key}: missing authored description`);
  assert.equal(path.basename(entry.file), entry.file);
  assert.deepEqual(entry.sources.toSorted(), stories.map(story => story.id).toSorted(), `${key}: authored description does not match the approved source group`);
  const text = await fs.readFile(path.join(directory, entry.file), 'utf8');
  assert.ok(text.includes('status: draft\n') && text.includes('publish: false\n'));
  const body = text.replace(/^---\n[\s\S]*?\n---\n/, '').trimStart().replace(/^# .+\n\s*/, '');
  const parts = storySections({ draft: body, id: key });
  const scenarios = [...parts['Acceptance Criteria'].matchAll(/^### Scenario (\d+) - .+\n([\s\S]*?)(?=^### |$(?![\s\S]))/gm)];
  assert.ok(scenarios.length, `${key}: missing acceptance scenarios`);
  for (const [index, scenario] of scenarios.entries()) {
    assert.equal(Number(scenario[1]), index + 1, `${key}: scenario numbering`);
    for (const word of ['GIVEN', 'WHEN', 'THEN']) assert.ok(new RegExp(`^${word} `, 'm').test(scenario[2]), `${key}: missing ${word}`);
  }
  assert.ok(parts['Notes & References'].includes('https://confluence.sage.com/'));
  assert.ok(parts['Notes & References'].includes('c2dfbd0cbe65d89fea138fef0cfb854851c49793'));
  for (const story of stories) {
    for (const item of story.erp_cases) assert.ok(parts['ERP use cases'].includes(item.id), `${key}: missing mapped ERP case ${item.id}`);
  }
  const markers = stories.slice(1).map(story => `Source story ID: ${story.id}`).join('\n');
  const markdown = body.replace('## Context\n', '## Context\n\n**Draft for review.**\n')
    .replace('\n## ERP use cases\n', `\n${markers}\n\n## ERP use cases\n`);
  const description = renderDescription(markdown, stories[0].id);
  for (const story of stories) assert.ok(description.includes(`Source story ID: ${story.id}`));
  return { markdown, description, source: path.relative(root, path.join(directory, entry.file)), source_hash: digest(text) };
}

export function validateRestrictedPayload(action, config) {
  const expected = action.action === 'update_existing'
    ? ['description', config.epic_field_id]
    : ['project', 'issuetype', 'summary', 'description', config.epic_field_id];
  assert.deepEqual(Object.keys(action.proposed_payload.fields).toSorted(), expected.toSorted(), 'Payload contains an unapproved Jira field');
  assert.equal(action.proposed_payload.fields[config.epic_field_id], config.epic_key);
  assert.equal(typeof action.proposed_payload.fields.description, 'string');
  if (action.action !== 'update_existing') {
    assert.equal(action.proposed_payload.fields.project.key, config.project_key);
    assert.equal(action.proposed_payload.fields.issuetype.id, config.issue_type_id);
    assert.match(action.proposed_payload.fields.summary, /^(Onboarding|Sending|Receiving|Lifecycle|Offboarding) - /);
  }
}

export async function buildReusePlan(stories, inspection, client) {
  const config = inspection.config;
  const byId = new Map(stories.map(story => [story.id, story]));
  const groups = new Map();
  const used = new Set();
  for (const review of config.scope_reviews.filter(review => review.relation === 'overlap')) {
    assert.equal(review.issues.length, 1, 'Resolve ambiguous many-target overlap before generating an update');
    const key = review.issues[0];
    const group = groups.get(key) || [];
    for (const id of review.stories) {
      assert.ok(byId.has(id) && !used.has(id), 'Source draft is missing or assigned to multiple update targets');
      used.add(id);
      group.push(byId.get(id));
    }
    groups.set(key, group);
  }
  assert.deepEqual([...groups.keys()].toSorted(), approvedExistingKeys.toSorted(), 'Reuse targets differ from the approved seven-issue grouping');
  const newStories = stories.filter(story => !used.has(story.id));
  assert.equal(newStories.length, 21, 'New-story count differs from the approved 21-story grouping');
  assert.equal(stories.length, 44);
  const actions = [];
  const blockers = [...inspection.blockers];
  for (const [key, group] of groups) {
    const current = await client.get(`/rest/api/2/issue/${key}`, {
      fields: ['project', 'description', 'updated', config.epic_field_id, ...protectedFields].join(','),
    });
    assert.equal(current.key, key);
    assert.equal(current.fields.project.key, config.project_key);
    assert.equal(current.fields.issuetype.id, config.issue_type_id, `${key}: target is not the selected Story type`);
    const currentEpic = current.fields[config.epic_field_id] || null;
    if (currentEpic && currentEpic !== config.epic_key) blockers.push(`${key}: already belongs to another epic; do not overwrite that link automatically.`);
    assert.ok(current.fields.description == null || typeof current.fields.description === 'string');
    const originalDescription = current.fields.description || '';
    for (const story of group) {
      if (originalDescription.includes(`Source story ID: ${story.id}`)) blockers.push(`${key}: already contains ${story.id}; reconcile earlier application instead of appending again.`);
      const other = reviewMatches(story, inspection.issues.filter(issue => issue.key !== key), config).filter(match => match.score >= 0.99);
      if (other.length) blockers.push(`${story.id}: source identity/title is already present in ${other.map(match => match.key).join(', ')}.`);
    }
    try {
      const metadata = await client.get(`/rest/api/2/issue/${key}/editmeta`);
      for (const field of ['description', config.epic_field_id]) {
        if (!(field in (metadata.fields || {}))) blockers.push(`${key}: ${field} is not available in edit metadata.`);
      }
    } catch {
      blockers.push(`${key}: edit metadata could not be read; resolve permission or screen support before updates.`);
    }
    const content = await authoredDescription(key, group);
    const protectedSnapshot = Object.fromEntries(protectedFields.map(field => [field, current.fields[field] ?? null]));
    actions.push({
      action: 'update_existing', key, summary: current.fields.summary, current_status: current.fields.status?.name,
      current_fix_versions: (current.fields.fixVersions || []).map(version => version.name),
      source_story_ids: group.map(story => story.id), source_hashes: Object.fromEntries(group.map(story => [story.id, story.input_hash])),
      before_description_hash: digest(originalDescription), before_protected_fields_hash: digest(JSON.stringify(protectedSnapshot)),
      before_updated: current.fields.updated, before_epic: currentEpic,
      authored_source: content.source, authored_source_hash: content.source_hash,
      proposed_payload: { fields: { description: content.description, [config.epic_field_id]: config.epic_key } },
      description_markdown: content.markdown,
    });
  }
  for (const story of newStories) {
    const matches = reviewMatches(story, inspection.issues, config);
    const hardMatches = matches.filter(match => match.score >= 0.99);
    if (hardMatches.length) blockers.push(`${story.id}: existing identity/title in ${hardMatches.map(match => match.key).join(', ')}; do not create.`);
    const content = combineDrafts([story]);
    actions.push({
      action: 'create_draft', key: null, summary: story.title, source_story_ids: [story.id],
      source_hashes: { [story.id]: story.input_hash }, related_existing_issues: matches,
      proposed_payload: { fields: {
        project: { key: config.project_key }, issuetype: { id: config.issue_type_id }, summary: story.title,
        description: content.description, [config.epic_field_id]: config.epic_key,
      } },
      description_markdown: content.markdown,
    });
  }
  for (const action of actions) {
    validateRestrictedPayload(action, config);
    if (action.proposed_payload.fields.description.length > 32767) blockers.push(`${action.key || action.summary}: description exceeds 32,767 characters; refine it before any push.`);
  }
  const mappedIds = actions.flatMap(action => action.source_story_ids);
  assert.equal(mappedIds.length, 44);
  assert.equal(new Set(mappedIds).size, 44);
  return {
    schema_version: 1, mode: 'REUSE_AND_CREATE_DRY_RUN', generated_at: new Date().toISOString(), jira_writes_enabled: false,
    base_url: config.base_url, project_key: config.project_key, epic_key: config.epic_key, epic_field_id: config.epic_field_id,
    visible_project_issues_reviewed: inspection.issues.length, config_hash: digest(JSON.stringify(config)),
    grouping_approved: true, payloads_approved_for_write: false,
    existing_updates: groups.size, new_drafts: newStories.length, source_drafts: stories.length,
    unchanged_fields: protectedFields, blockers, actions,
    limits: 'Dry run only. Existing Summary and status stay unchanged. New stories use Jira initial defaults; Draft for review is description wording, not a workflow transition. No optional fields, including Component, Labels or Fix Version, are sent. Jira audit timestamps and configured automation are outside a later client payload guarantee.',
  };
}

export async function writeReusePlan(plan, directory) {
  await fs.mkdir(directory, { recursive: true, mode: 0o700 });
  await fs.writeFile(path.join(directory, 'plan.json'), JSON.stringify(plan, null, 2) + '\n', { mode: 0o600 });
  const lines = ['# Reuse existing issues and add missing drafts', '',
    '**Dry run only. No Jira changes. Payloads are not yet approved for writing.**', '',
    `${plan.existing_updates} existing issues would receive only Epic Link and Description. ${plan.new_drafts} new draft-for-review stories would be created. All ${plan.source_drafts} local drafts are included exactly once.`, '',
    `Generated: ${plan.generated_at}. Visible project issues checked: ${plan.visible_project_issues_reviewed}.`, '',
    plan.limits, '', 'Existing-issue previews use individually authored descriptions, not concatenated source drafts. Live Jira descriptions remain unchanged until separate approval. Current Summary and other protected fields are not renamed. Source IDs remain inside descriptions for duplicate recovery, not at the start of Summary.', '',
    '## Blockers', '', ...(plan.blockers.length ? plan.blockers.map(blocker => `- ${blocker}`) : ['None detected by this preflight. This is not approval to write.']), '',
    '| Action | Summary | Description preview |', '|---|---|---|'];
  for (const [index, action] of plan.actions.entries()) {
    const filename = `${String(index + 1).padStart(2, '0')}-${action.key || action.source_story_ids[0]}.md`;
    const preview = [`# ${action.summary}`, '',
      `Action: ${action.action}${action.key ? `, ${action.key}` : ''}. Proposed epic: ${plan.epic_key}.`, '',
      action.action === 'update_existing' ? 'Existing Summary, status and all other unapproved fields stay unchanged.' : 'Required creation fields only. No release, Component, Labels, assignee, priority or status is requested.', '',
      action.description_markdown];
    await fs.writeFile(path.join(directory, filename), preview.join('\n'), { mode: 0o600 });
    const label = action.key ? `[Update ${action.key}](${plan.base_url}/browse/${action.key})` : 'New draft';
    lines.push(`| ${label} | ${action.summary.replaceAll('|', '\\|')} | [Review description](${filename}) |`);
  }
  lines.push('', 'Review the complete descriptions and exact field payloads in plan.json before approving a write step. Any later publisher must recheck current issues, source hashes and protected fields, journal successful keys, and stop on an uncertain creation result. No such write command is part of this preview.', '');
  await fs.writeFile(path.join(directory, 'README.md'), lines.join('\n'), { mode: 0o600 });
}

export async function main(args = process.argv.slice(2)) {
  assert.ok(!args.length || (args.length === 1 && args[0] === '--dry-run'), 'Only --dry-run is supported; no Jira write command exists');
  execFileSync(process.execPath, [path.join(root, 'tools/story-review.mjs'), '--check', 'all'], { cwd: root, stdio: 'inherit' });
  process.loadEnvFile(path.join(root, '.env'));
  const config = JSON.parse(await fs.readFile(path.join(root, 'config/jira-story-review.json'), 'utf8'));
  assert.equal(config.publication_enabled, false);
  const client = makeClient(config.base_url, process.env.JIRA_PAT);
  const inspection = await inspectJira(client, config);
  const plan = await buildReusePlan(await loadStories(), inspection, client);
  const directory = path.join(root, '.jira-story-review.local/reuse-preview');
  await writeReusePlan(plan, directory);
  console.log(`DRY RUN: ${plan.existing_updates} existing updates, ${plan.new_drafts} new draft stories; ${plan.blockers.length} blockers; 0 Jira writes. Review: ${path.relative(root, path.join(directory, 'README.md'))}`);
  if (plan.blockers.length) {
    for (const blocker of plan.blockers) console.log(blocker);
    process.exitCode = 1;
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch(error => {
    console.error(`Reuse preview stopped: ${error.message}`);
    console.error('No Jira write was attempted. Earlier preview files are not a fresh approval.');
    process.exitCode = 1;
  });
}