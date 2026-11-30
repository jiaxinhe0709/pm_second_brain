import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const journeys = ['onboarding', 'sending', 'receiving', 'lifecycle', 'offboarding'];
const stopWords = new Set('a an the and or to for from through of in on with without public platform spfe spain invoice invoices e invoicing onboarding sending receiving lifecycle offboarding'.split(' '));
const synonyms = new Map([
  ['send', 'submit'], ['sent', 'submit'], ['submission', 'submit'], ['submissions', 'submit'],
  ['retrieve', 'collect'], ['retrieval', 'collect'], ['received', 'receive'],
  ['query', 'consult'], ['consultation', 'consult'], ['statuses', 'status'],
  ['certificate', 'credential'], ['certificates', 'credential'], ['credentials', 'credential'],
  ['failure', 'error'], ['failed', 'error'], ['errors', 'error'],
  ['recovery', 'recover'], ['repeated', 'repeat'], ['details', 'detail'], ['files', 'file'],
]);

export function digest(value) {
  return crypto.createHash('sha256').update(value).digest('hex');
}

export function sourceLabel(storyId) {
  assert.match(storyId, /^STORY-SEI-(ONB|SND|RCV|LIF|OFF)-\d{3}$/);
  return `pm-second-brain-${storyId.toLowerCase()}`;
}

export function normalTitle(title) {
  return title.toLowerCase().replace(/^(onboarding|sending|receiving|lifecycle|offboarding)\s*-\s*/, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

function titleTokens(title) {
  return new Set(normalTitle(title).split(' ').filter(token => token && !stopWords.has(token))
    .map(token => synonyms.get(token) || token));
}

export function renderDescription(draft, storyId) {
  const content = draft.replace(/^---\n[\s\S]*?\n---\n/, '').trimStart().replace(/^# .+\n\s*/, '');
  assert.ok(content.startsWith('## Context\n'), 'Story body must start with Context after its main heading');
  const marked = content.replace('## Context\n', `## Context\n\nSource story ID: ${storyId}\n`);
  return marked.split('\n').map(line => line
    .replace(/^### (.+)$/, 'h3. $1')
    .replace(/^## (.+)$/, 'h2. $1')
    .replace(/\[([^\]]+)\]\((https:\/\/[^)]+)\)/g, '[$1|$2]')
    .replace(/\*\*([^*]+)\*\*/g, '*$1*')
    .replace(/`([^`]+)`/g, '{{$1}}')
    .replace(/^- /, '* '))
    .map(line => /^(GIVEN|WHEN|THEN|AND)\b/.test(line) ? `${line} \\\\` : line).join('\n').trim();
}

export async function loadStories(directory = root) {
  const stories = [];
  for (const journey of journeys) {
    const batch = path.join(directory, 'work/story-review', journey);
    const manifestText = await fs.readFile(path.join(batch, 'manifest.json'), 'utf8');
    const manifest = JSON.parse(manifestText);
    for (const story of manifest.stories) {
      assert.equal(path.basename(story.file), story.file);
      const draft = await fs.readFile(path.join(batch, story.file), 'utf8');
      const title = draft.match(/^title: (.+)$/m)?.[1];
      assert.ok(title?.startsWith(`${manifest.journey} - `));
      assert.ok(!/^(?:R\d+|ONB\d+|SND\d+|LIF\d+|OFF\d+)\s*:/.test(title));
      stories.push({ ...story, journey, title, draft, source_file: path.relative(directory, path.join(batch, story.file)),
        input_hash: digest(manifestText + '\n' + draft), label: sourceLabel(story.id),
        description: renderDescription(draft, story.id) });
    }
  }
  assert.equal(new Set(stories.map(story => story.id)).size, stories.length);
  return stories;
}

export function reviewMatches(story, issues, config) {
  const tokens = titleTokens(story.title);
  const caseIds = story.erp_cases.map(item => item.id);
  return issues.flatMap(issue => {
    const fields = issue.fields || {};
    const summary = String(fields.summary || '');
    const description = typeof fields.description === 'string' ? fields.description : JSON.stringify(fields.description || '');
    const labels = fields.labels || [];
    const reasons = [];
    let score = 0;
    if (labels.includes(story.label) || new RegExp(`\\b${story.id}\\b`).test(description)) {
      reasons.push('Same permanent source-story identity; do not create another issue.');
      score = 1;
    }
    if (normalTitle(summary) === normalTitle(story.title)) {
      reasons.push('Same title after removing the functional prefix and punctuation.');
      score = Math.max(score, 0.99);
    }
    const otherTokens = titleTokens(summary);
    const overlap = [...tokens].filter(token => otherTokens.has(token));
    const similarity = overlap.length / Math.max(1, Math.min(tokens.size, otherTokens.size));
    const otherCountry = /\b(france|french|germany|german)\b/i.test(summary) && !/\b(spain|spanish|spfe)\b/i.test(summary);
    const spainContext = /\b(spain|spanish|spfe)\b/i.test(summary) || fields[config.epic_field_id] === config.epic_key
      || (fields.components || []).some(component => component.id === config.component_id || component.name === config.component_name);
    if (!otherCountry && overlap.length >= 2 && similarity >= 0.5 && (spainContext || overlap.length >= 3)) {
      reasons.push(`Title overlap for manual scope review: ${overlap.join(', ')}.`);
      score = Math.max(score, similarity * 0.8);
    }
    const matchedCases = caseIds.filter(caseId => new RegExp(`\\b${caseId.replaceAll('.', '\\.')}\\b`).test(description));
    if (matchedCases.length) {
      reasons.push(`ERP case references overlap: ${matchedCases.join(', ')}; shared cases are not proof of duplicate scope.`);
      score = Math.max(score, 0.65);
    }
    if ((config.known_review_issues[story.journey] || []).includes(issue.key)) {
      reasons.push('Existing work identified in the supplied screenshots; compare actual scope and completed work.');
      score = Math.max(score, 0.4);
    }
    for (const review of config.scope_reviews || []) {
      if (!review.stories.includes(story.id) || !review.issues.includes(issue.key)) continue;
      reasons.push(`Reviewed ${review.relation}: ${review.assessment}`);
      score = Math.max(score, review.relation === 'overlap' ? 0.9 : 0.45);
    }
    if (!reasons.length) return [];
    return [{ key: issue.key, summary, status: fields.status?.name || 'Unknown', issue_type: fields.issuetype?.name || 'Unknown',
      epic: fields[config.epic_field_id] || fields.parent?.key || null,
      fix_versions: (fields.fixVersions || []).map(version => version.name), reasons, score }];
  }).sort((left, right) => right.score - left.score || left.key.localeCompare(right.key));
}

export function makeClient(baseUrl, token, fetcher = fetch) {
  const base = new URL(baseUrl);
  assert.equal(base.protocol, 'https:', 'Jira must use HTTPS');
  assert.ok(!base.username && !base.password && !base.search && !base.hash, 'Use a Jira base URL without credentials or query parameters');
  assert.ok(token && !/[\r\n]/.test(token), 'Set JIRA_PAT locally; never pass it as a command argument');
  return {
    async get(endpoint, query = {}) {
      assert.ok(endpoint.startsWith('/rest/api/2/'), 'Only Jira REST v2 read endpoints are allowed');
      const url = new URL(base.href.replace(/\/$/, '') + endpoint);
      assert.equal(url.origin, base.origin);
      for (const [name, value] of Object.entries(query)) url.searchParams.set(name, String(value));
      let response;
      try {
        response = await fetcher(url, { method: 'GET', redirect: 'error', signal: AbortSignal.timeout(30000),
          headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' } });
      } catch {
        throw new Error(`Jira GET ${endpoint} failed or timed out. No write was attempted.`);
      }
      if (!response.ok) throw new Error(`Jira GET ${endpoint}: HTTP ${response.status}. Check PAT access, VPN and project permissions. No write was attempted.`);
      try { return await response.json(); } catch { throw new Error(`Jira GET ${endpoint} did not return JSON. Check the base URL and sign-in gateway.`); }
    },
  };
}

export async function readProjectIssues(client, config) {
  const issues = [];
  const seen = new Set();
  let total;
  while (total === undefined || issues.length < total) {
    const page = await client.get('/rest/api/2/search', {
      jql: `project = "${config.project_key}" ORDER BY key ASC`, startAt: issues.length, maxResults: 100,
      fields: ['summary', 'description', 'labels', 'status', 'issuetype', 'parent', 'components', 'fixVersions', 'updated', config.epic_field_id].filter(Boolean).join(','),
    });
    assert.ok(Number.isInteger(page.total) && page.total >= 0 && Array.isArray(page.issues), 'Jira search returned an incomplete response');
    if (total !== undefined) assert.equal(page.total, total, 'Project changed during pagination; repeat the dry run before reviewing duplicates');
    total = page.total;
    assert.ok(total <= config.max_visible_issues, 'Visible project exceeds the configured review limit; no duplicate clearance is claimed');
    if (page.startAt !== undefined) assert.equal(page.startAt, issues.length, 'Unexpected Jira page boundary');
    assert.ok(page.issues.length || issues.length === total, 'Jira search stopped before all visible issues were read');
    for (const issue of page.issues) {
      assert.ok(issue.key?.startsWith(config.project_key + '-') && !seen.has(issue.key), 'Duplicate or wrong-project search result; repeat the dry run');
      seen.add(issue.key);
      issues.push(issue);
    }
  }
  assert.equal(issues.length, total, 'Search coverage is incomplete');
  return issues;
}

export async function readCreateFields(client, config, issueTypeId) {
  assert.match(String(issueTypeId), /^\d+$/, 'Resolve a valid Story issue-type ID before reading create fields');
  const fields = {};
  let total;
  while (total === undefined || Object.keys(fields).length < total) {
    const startAt = Object.keys(fields).length;
    const page = await client.get(`/rest/api/2/issue/createmeta/${config.project_key}/issuetypes/${issueTypeId}`, {
      startAt, maxResults: 100,
    });
    assert.ok(Array.isArray(page.values) && Number.isInteger(page.total) && page.total >= 0 && page.total <= 1000, 'Create-field metadata is incomplete or exceeds the review limit');
    if (total !== undefined) assert.equal(page.total, total, 'Create-field metadata changed during pagination');
    total = page.total;
    assert.equal(page.startAt, startAt, 'Unexpected create-field page boundary');
    assert.ok(page.values.length || startAt === total, 'Create-field metadata stopped before completion');
    for (const field of page.values) {
      const fieldId = field.fieldId || field.id || field.key;
      assert.ok(typeof fieldId === 'string' && !Object.hasOwn(fields, fieldId), 'Missing or repeated create-field identity');
      fields[fieldId] = field;
    }
  }
  assert.equal(Object.keys(fields).length, total, 'Create-field coverage is incomplete');
  return fields;
}

export async function inspectJira(client, config) {
  const server = await client.get('/rest/api/2/serverInfo');
  assert.ok(['server', 'data center', 'datacenter'].includes(String(server.deploymentType).toLowerCase()), 'This trial supports Jira Server/Data Center PAT authentication only; confirm another deployment before proceeding');
  await client.get('/rest/api/2/myself');
  const fields = await client.get('/rest/api/2/field');
  assert.ok(Array.isArray(fields));
  const epicFields = fields.filter(field => field.schema?.custom === 'com.pyxis.greenhopper.jira:gh-epic-link' || field.name === 'Epic Link');
  assert.equal(epicFields.length, 1, 'Cannot uniquely identify Epic Link; manual field review is required');
  const epicFieldId = epicFields[0].id;
  const project = await client.get(`/rest/api/2/project/${config.project_key}`);
  const epic = await client.get(`/rest/api/2/issue/${config.epic_key}`, { fields: 'summary,issuetype,project' });
  assert.equal(epic.fields.project.key, config.project_key);
  assert.equal(epic.fields.issuetype.name, 'Epic', 'Selected parent is not an Epic');
  const components = (project.components || []).filter(component => component.name === config.component_name);
  const issueTypes = (project.issueTypes || []).filter(issueType => issueType.name === config.issue_type && !issueType.subtask);
  const blockers = [];
  if (components.length !== 1) blockers.push('The configured Component is missing or ambiguous.');
  if (issueTypes.length !== 1) blockers.push('The configured Story issue type is missing or ambiguous.');
  let createFields = {};
  try {
    createFields = await readCreateFields(client, config, issueTypes[0]?.id);
    if (!Object.keys(createFields).length) blockers.push('Story create-field metadata is unavailable; check create permission and the project screen.');
  } catch {
    blockers.push('Story create-field metadata could not be read; resolve required fields and permissions before any push.');
  }
  for (const field of ['summary', 'description', 'components', 'labels', epicFieldId]) {
    if (!(field in createFields)) blockers.push(`The Story create screen does not establish support for ${field}.`);
  }
  const supplied = new Set(['project', 'issuetype', 'summary', 'description', 'components', 'labels', epicFieldId]);
  for (const [fieldId, field] of Object.entries(createFields)) {
    if (field.required && !field.hasDefaultValue && field.defaultValue == null && !supplied.has(fieldId)) {
      blockers.push(`Required field needs a reviewed value: ${field.name || fieldId} (${fieldId}).`);
    }
  }
  const resolved = { ...config, epic_field_id: epicFieldId, component_id: components[0]?.id, issue_type_id: issueTypes[0]?.id };
  const issues = await readProjectIssues(client, resolved);
  const missingKnown = [...new Set(Object.values(config.known_review_issues).flat())].filter(key => !issues.some(issue => issue.key === key));
  if (missingKnown.length) blockers.push(`Previously identified issues are not visible: ${missingKnown.join(', ')}. Resolve visibility before duplicate review.`);
  return { config: resolved, issues, blockers, server: { deployment_type: server.deploymentType, version: server.version },
    epic: { key: config.epic_key, summary: epic.fields.summary } };
}

export function buildReport(stories, config, inspection = null) {
  const online = inspection !== null;
  const settings = inspection?.config || config;
  const items = stories.map(story => {
    const matches = online ? reviewMatches(story, inspection.issues, settings) : [];
    const sameIdentity = matches.some(match => match.score === 1);
    const exactTitle = matches.some(match => match.score >= 0.99);
    const fields = {
      project: { key: settings.project_key },
      issuetype: settings.issue_type_id ? { id: settings.issue_type_id } : { name: settings.issue_type },
      summary: story.title, description: story.description,
      components: [settings.component_id ? { id: settings.component_id } : { name: settings.component_name }],
      labels: [story.label],
    };
    if (settings.epic_field_id) fields[settings.epic_field_id] = settings.epic_key;
    return {
      source_story_id: story.id, source_file: story.source_file, input_hash: story.input_hash, title: story.title,
      review_status: story.review_status, existing_manifest_jira_key: story.jira_key,
      decision: !online ? 'NOT_CHECKED_OFFLINE' : sameIdentity ? 'LINK_EXISTING_IDENTITY' : exactTitle ? 'REVIEW_EXACT_TITLE' : matches.length ? 'REVIEW_POSSIBLE_OVERLAP' : 'REVIEW_NO_AUTOMATIC_MATCH',
      ready_to_create: false,
      reasons: ['Dry run only. Manual scope/duplicate review and explicit batch approval are still required.',
        ...(story.review_status === 'pending' || story.review_status === 'changes_requested' ? ['Story wording has not been accepted for refinement.'] : []),
        ...(inspection?.blockers || [])],
      match_count: matches.length, matches,
      proposed_payload: { fields },
      unresolved_fields: settings.epic_field_id ? [] : [{ name: 'Epic Link', intended_value: settings.epic_key, reason: 'Discover the real custom-field ID from Jira.' }],
      fix_version: null,
    };
  });
  return {
    schema_version: 1, mode: online ? 'READ_ONLY_JIRA_DRY_RUN' : 'OFFLINE_PREVIEW', generated_at: new Date().toISOString(),
    base_url: settings.base_url, project_key: settings.project_key, proposed_epic: settings.epic_key,
    jira_writes_enabled: false, visible_project_issues_reviewed: inspection?.issues.length ?? null,
    scope_limit: 'Only issues visible to the PAT in this project are reviewed. Text similarity suggests overlap; it cannot prove semantic uniqueness. Concurrent changes require a fresh review before a later push.',
    metadata_blockers: inspection?.blockers || ['No Jira metadata or existing issues were read.'],
    server: inspection?.server || null,
    stories: items,
  };
}

export async function writeReport(report, directory) {
  await fs.mkdir(directory, { recursive: true, mode: 0o700 });
  await fs.writeFile(path.join(directory, 'report.json'), JSON.stringify(report, null, 2) + '\n', { mode: 0o600 });
  const rows = ['# Jira story dry run', '', `Mode: **${report.mode}**. Jira writes: **disabled**.`, '',
    `Project: ${report.project_key}. Proposed epic: ${report.proposed_epic}. Stories: ${report.stories.length}.`, '',
    `Visible project issues reviewed: ${report.visible_project_issues_reviewed ?? 'Not checked'}.`, '', report.scope_limit, '',
    'No draft is cleared for automatic creation. Review report.json for proposed payloads, required fields and candidate scope overlaps. No existing issue is updated or moved.', '',
    '## Metadata and access blockers', '', ...report.metadata_blockers.map(blocker => `- ${blocker}`), '',
    '| Story title | Duplicate-review result | Candidate existing issues |', '|---|---|---|'];
  for (const story of report.stories) {
    const matches = story.matches.map(match => `[${match.key}](${report.base_url}/browse/${match.key})`).join(', ') || 'None found by this check';
    rows.push(`| ${story.title.replaceAll('|', '\\|')} | ${story.decision} | ${matches} |`);
  }
  rows.push('', 'The source-story marker in each proposed description and its stable label support future rerun checks. No marker is added to the Jira Summary. A later batch publisher must recheck live issues, save each created key durably, and stop on an uncertain POST result instead of retrying blindly.', '');
  await fs.writeFile(path.join(directory, 'README.md'), rows.join('\n'), { mode: 0o600 });
}

export async function main(args = process.argv.slice(2)) {
  assert.ok(args.length <= 1 && (!args.length || ['--dry-run', '--offline', '--help'].includes(args[0])), 'Use --dry-run or --offline. No Jira write command is installed.');
  if (args[0] === '--help') {
    console.log('node tools/jira-story-review.mjs --offline\nnode tools/jira-story-review.mjs --dry-run\nDry run reads all visible EIM issues using JIRA_PAT from the environment or ignored .env. Reports are stored in .jira-story-review.local. No Jira writes exist.');
    return;
  }
  const config = JSON.parse(await fs.readFile(path.join(root, 'config/jira-story-review.json'), 'utf8'));
  assert.equal(config.schema_version, 1);
  assert.equal(config.publication_enabled, false);
  assert.match(config.project_key, /^[A-Z][A-Z0-9_]*$/);
  assert.match(config.epic_key, new RegExp(`^${config.project_key}-\\d+$`));
  execFileSync(process.execPath, [path.join(root, 'tools/story-review.mjs'), '--check', 'all'], { cwd: root, stdio: 'inherit' });
  const stories = await loadStories();
  const offline = args[0] === '--offline';
  let inspection = null;
  if (!offline) {
    try { process.loadEnvFile(path.join(root, '.env')); } catch (error) { if (error.code !== 'ENOENT') throw new Error('Could not load the local environment file. Do not include credentials in chat.'); }
    assert.ok(process.env.JIRA_PAT, 'JIRA_PAT is not configured. Set it locally in the ignored .env file or environment, not in chat. --offline can preview wording without checking Jira.');
    inspection = await inspectJira(makeClient(config.base_url, process.env.JIRA_PAT), config);
  }
  const report = buildReport(stories, config, inspection);
  const directory = path.join(root, '.jira-story-review.local', offline ? 'offline' : 'dry-run');
  await writeReport(report, directory);
  console.log(`${report.mode}: ${stories.length} proposed stories; ${report.visible_project_issues_reviewed ?? 0} visible issues reviewed; 0 Jira writes. Report: ${path.relative(root, path.join(directory, 'README.md'))}`);
  if (offline) console.log('Existing Jira issues were NOT checked. No duplicate-free claim is made.');
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch(error => {
    console.error(`Jira review stopped: ${error.message}`);
    console.error('No Jira write was attempted. Any older preview files are not a fresh duplicate review.');
    process.exitCode = 1;
  });
}