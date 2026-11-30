import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const command = process.argv[2] || '--check';
const journey = process.argv[3] || 'receiving';
const journeys = ['onboarding', 'sending', 'receiving', 'lifecycle', 'offboarding'];
assert.ok(['--init', '--check', '--index'].includes(command), 'Use --init, --check or --index; no publishing command exists');
if (journey === 'all') {
  assert.notEqual(command, '--init', 'Initialise new journeys separately; existing baselines must not be replaced');
  const storyIds = new Set();
  let exitCode = 0;
  for (const selected of journeys) {
    const selectedManifest = JSON.parse(await fs.readFile(path.join(root, 'work/story-review', selected, 'manifest.json'), 'utf8'));
    for (const story of selectedManifest.stories) {
      assert.ok(!storyIds.has(story.id), `Duplicate story ID across journeys: ${story.id}`);
      storyIds.add(story.id);
    }
    const result = spawnSync(process.execPath, [fileURLToPath(import.meta.url), command, selected], { stdio: 'inherit' });
    if (result.error) throw result.error;
    if (result.status !== 0) exitCode = 1;
  }
  console.log(`Checked ${storyIds.size} story IDs across ${journeys.length} Phase 1 journeys.`);
  process.exit(exitCode);
}
assert.ok(journeys.includes(journey), 'Choose onboarding, sending, receiving, lifecycle, offboarding or all');
const batch = path.join(root, 'work/story-review', journey);
const baselinePath = path.join(batch, 'source-baseline.json');
const manifest = JSON.parse(await fs.readFile(path.join(batch, 'manifest.json'), 'utf8'));
const apiBaseline = JSON.parse(await fs.readFile(path.join(root, 'work/story-review/api-contract-baseline.json'), 'utf8'));
assert.match(apiBaseline.commit, /^[a-f0-9]{40}$/);
assert.equal(manifest.schema_version, 1);
assert.equal(manifest.programme_phase, 1);
assert.equal(manifest.publication_enabled, false, 'This prototype cannot enable publication');
assert.equal(manifest.structure_confirmed, false, 'Review structure is provisional; revise the workflow before confirming it');
assert.ok(manifest.stories.length > 0);
assert.equal(new Set(manifest.stories.map(story => story.id)).size, manifest.stories.length);

function localPath(relative) {
  const resolved = path.resolve(root, relative);
  assert.ok(resolved.startsWith(root + path.sep), `Path outside repository: ${relative}`);
  return resolved;
}

function hasAnchor(text, anchor) {
  if (text.includes(`id="${anchor}"`)) return true;
  return [...text.matchAll(/^#{1,6}\s+(.+)$/gm)].some(match => match[1].toLowerCase()
    .replace(/[^\p{L}\p{N}\s_-]/gu, '').trim().replace(/\s/g, '-') === anchor);
}

function confluenceUrl(source) {
  const pageId = source.match(/^  page_id: ["'](\d+)["']$/m)?.[1];
  assert.ok(pageId, 'Referenced specification has no mapped Confluence page');
  return `https://confluence.sage.com/pages/viewpage.action?pageId=${pageId}`;
}

const publishedSpecs = new Map();
for (const sourcePath of manifest.shared_sources) {
  if (!sourcePath.endsWith('.md')) continue;
  const source = await fs.readFile(localPath(sourcePath), 'utf8');
  const specId = source.match(/^id: (SPEC-SEI-\d+)$/m)?.[1];
  if (specId) publishedSpecs.set(specId, confluenceUrl(source));
}

const sourcePaths = new Set([manifest.erp_source, ...manifest.shared_sources]);
const storyTitles = new Map();
for (const story of manifest.stories) {
  assert.deepEqual(story.applicable_phases, [1], `${story.id}: only Phase 1 is allowed`);
  assert.equal(story.target_version, null, `${story.id}: release allocations remain unconfirmed`);
  assert.equal(story.jira_key, null, `${story.id}: existing Jira reconciliation has not happened`);
  assert.ok(['pending', 'changes_requested', 'accepted_for_refinement', 'deferred'].includes(story.review_status));
  assert.ok(story.gates.length > 0 && story.coverage_limit);
  assert.ok(story.refs.length > 0);
  const draftPath = path.resolve(batch, story.file);
  assert.equal(path.dirname(draftPath), batch);
  const draft = await fs.readFile(draftPath, 'utf8');
  assert.ok(draft.startsWith(`---\nid: ${story.id}\n`));
  const title = draft.match(/^title: (.+)$/m)?.[1];
  assert.ok(title?.startsWith(`${manifest.journey} - `), `${story.id}: title must start with ${manifest.journey} - `);
  assert.equal(draft.match(/^# (.+)$/m)?.[1], title, `${story.id}: heading must match title`);
  storyTitles.set(story.id, title);
  for (const metadata of ['status: draft', 'owner: Jiaxin He', 'publish: false']) {
    assert.ok(draft.includes(metadata), `${story.id}: missing ${metadata}`);
  }
  assert.ok(/^created: \d{4}-\d{2}-\d{2}$/m.test(draft), `${story.id}: missing creation date`);
  assert.ok(/^updated: \d{4}-\d{2}-\d{2}$/m.test(draft), `${story.id}: missing update date`);
  for (const heading of ['Context', 'Acceptance Criteria', 'Notes & References', 'ERP use cases']) {
    assert.ok(draft.includes(`## ${heading}`), `${story.id}: missing ${heading}`);
  }
  const acceptance = draft.split('## Acceptance Criteria\n')[1].split(/^## /m)[0];
  const scenarios = [...acceptance.matchAll(/^### Scenario (\d+) - .+\n([\s\S]*?)(?=^### |$(?![\s\S]))/gm)];
  assert.ok(scenarios.length > 0, `${story.id}: missing numbered acceptance scenarios`);
  for (const [index, scenario] of scenarios.entries()) {
    assert.equal(Number(scenario[1]), index + 1, `${story.id}: scenario numbering is not sequential`);
    for (const keyword of ['GIVEN', 'WHEN', 'THEN']) {
      assert.ok(new RegExp(`^${keyword}\\b`, 'm').test(scenario[2]), `${story.id}: scenario ${scenario[1]} missing ${keyword}`);
    }
  }
  const notes = draft.split('## Notes & References\n')[1].split(/^## /m)[0];
  assert.ok(Object.values(apiBaseline.documents).some(source => notes.includes(source.url)), `${story.id}: missing pinned API reference`);
  for (const link of notes.matchAll(/\[([^\]]+)\]\(([^)]+)\)/g)) {
    assert.ok(link[2].startsWith('https://'), `${story.id}: Notes & References must use published links, not local files`);
    const specId = link[1].match(/\bSPEC-SEI-\d+\b/)?.[0];
    if (specId) {
      assert.ok(publishedSpecs.has(specId), `${story.id}: specification link has no registered source: ${specId}`);
      assert.equal(link[2], publishedSpecs.get(specId), `${story.id}: wrong Confluence page for ${specId}`);
    }
  }
  const assessment = await fs.readFile(localPath(manifest.assessment_source || manifest.shared_sources[2]), 'utf8');
  assert.ok(notes.includes(confluenceUrl(assessment)), `${story.id}: qualification assessment not linked in Notes & References`);
  for (const reference of story.refs) {
    const source = await fs.readFile(localPath(reference.path), 'utf8');
    assert.ok(hasAnchor(source, reference.anchor), `${story.id}: missing source anchor ${reference.anchor}`);
    assert.ok(notes.includes(confluenceUrl(source)), `${story.id}: associated specification not linked in Notes & References`);
    sourcePaths.add(reference.path);
  }
  for (const gate of story.gates) {
    assert.ok(draft.includes(gate), `${story.id}: missing gate ${gate}`);
    assert.ok(assessment.includes(gate), `Unknown qualification gate ${gate}`);
  }
  for (const item of story.erp_cases) {
    assert.ok(draft.includes(item.id), `${story.id}: missing ERP case ${item.id}`);
  }
  for (const link of draft.matchAll(/\]\(([^)]+)\)/g)) {
    if (/^https?:\/\//.test(link[1])) continue;
    const [filename, anchor] = link[1].split('#');
    const destination = path.resolve(batch, decodeURIComponent(filename));
    assert.ok(destination.startsWith(root + path.sep));
    const content = await fs.readFile(destination, 'utf8');
    if (anchor) assert.ok(hasAnchor(content, anchor), `${story.id}: broken link ${link[1]}`);
  }
}

const erpValidation = `import csv, io, json, sys
payload = json.load(sys.stdin)
reader = csv.DictReader(io.StringIO(payload['csv'].lstrip('\\ufeff'), newline=''))
assert {'EPIC', 'USE CASE', 'PHASE'} <= set(reader.fieldnames or []), 'Missing ERP identity columns'
rows = list(reader)
identities = {(row['EPIC'], row['USE CASE']): row for row in rows}
assert len(identities) == len(rows), 'Duplicate epic/use-case identity in ERP source'
for story in payload['stories']:
    for case in story['erp_cases']:
        identity = (case['epic'], case['id'])
        assert identity in identities, f"{story['id']}: missing ERP case {identity}"
        assert identities[identity]['PHASE'] == '1', f"{story['id']}: ERP source phase is not 1: {identity}"
print(f'ERP mappings verified against {len(rows)} source rows')
`;
console.log(execFileSync('python3', ['-c', erpValidation], {
  cwd: root,
  input: JSON.stringify({ csv: await fs.readFile(localPath(manifest.erp_source), 'utf8'), stories: manifest.stories }),
  encoding: 'utf8',
}).trim());

const hashes = {};
for (const source of sourcePaths) {
  hashes[source] = crypto.createHash('sha256').update(await fs.readFile(localPath(source))).digest('hex');
}
if (command === '--init') {
  const snapshot = {
    captured_on: new Date().toISOString(),
    git_revision: execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim(),
    note: 'Content hashes include current uncommitted files. This is an initial review baseline, not approval or a clean-Git claim.',
    files: hashes,
  };
  await fs.writeFile(baselinePath, JSON.stringify(snapshot, null, 2) + '\n', { flag: 'wx' });
}
const baseline = JSON.parse(await fs.readFile(baselinePath, 'utf8'));
const changed = [...new Set([...Object.keys(baseline.files), ...Object.keys(hashes)])]
  .filter(source => baseline.files[source] !== hashes[source]);
if (command !== '--check') {
  const lines = [
    `# ${manifest.journey} story review`, '',
    'Phase 1 only. Review each draft before developer refinement. Jira structure, target versions and ownership remain unconfirmed. No publishing capability is installed.', '',
    'The manifest holds provisional metadata and mappings; individual Markdown drafts hold reviewable story wording. Specifications remain authoritative for behaviour. Edit drafts directly; this helper never regenerates them.', '',
    `Spec/ERP source check: **${changed.length ? 'Changed sources - re-review required' : 'Matches initial snapshot'}**. Snapshot Git revision: \`${baseline.git_revision}\`; file hashes also capture uncommitted inputs.`, '',
    `API contract evidence is pinned separately at \`${apiBaseline.commit}\` in [the API baseline](../api-contract-baseline.json). It is feature-branch evidence, not proof of deployment or an accepted replacement for every older spec decision.`, '',
    '| Capability / story | Spec reference | ERP cases | Applicable phase | Target version / suggestion | Jira | Review / open gates |',
    '|---|---|---|---|---|---|---|',
  ];
  for (const story of manifest.stories) {
    const refs = [];
    for (const reference of story.refs) {
      const source = await fs.readFile(localPath(reference.path), 'utf8');
      refs.push(`[${reference.ids}](${confluenceUrl(source)})`);
    }
    const cases = story.erp_cases.map(item => `${item.epic}: ${item.id}`).join('; ') || 'No exact ERP case';
    const impacted = changed.includes(manifest.erp_source) || manifest.shared_sources.some(source => changed.includes(source)) || story.refs.some(reference => changed.includes(reference.path));
    const review = impacted ? `${story.review_status}; source changed - re-review` : story.review_status;
    lines.push(`| [${storyTitles.get(story.id)}](${story.file}) | ${refs.join('; ')} | ${cases} | 1 | Unassigned${story.suggested_release ? `; suggested ${story.suggested_release}` : ''} | Not mapped | ${review}; ${story.gates.join(', ')} |`);
  }
  lines.push('', '## Coverage limits', '');
  for (const story of manifest.stories) lines.push(`- ${story.candidate}: ${story.coverage_limit}`);
  lines.push('', '## Outside this batch', '', ...manifest.excluded.map(item => `- ${item.candidate}: ${item.reason}`), '',
    'Other journeys retain their owning stories. ERP accounting and product screens are outside the Domain Service scope unless stated. This index is not complete ERP acceptance coverage.', '',
    '## Changes since initial snapshot', '', ...(changed.length ? changed.map(source => `- ${source}`) : ['None.']), '',
    `Run \`node tools/story-review.mjs --check ${journey}\` to validate and detect changes. Run \`node tools/story-review.mjs --index ${journey}\` to refresh only this index. Source changes never overwrite drafts or reset the baseline.`, '');
  await fs.writeFile(path.join(batch, 'README.md'), lines.join('\n'));
}
console.log(`PASS: ${manifest.stories.length} Phase 1 drafts; numbered scenarios, Confluence references, source anchors and provisional metadata validated. ${changed.length} changed source files.`);
if (changed.length) {
  console.log(changed.join('\n'));
  process.exitCode = 1;
}