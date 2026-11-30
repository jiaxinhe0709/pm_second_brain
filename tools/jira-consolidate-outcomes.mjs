import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { loadStories, renderDescription, digest } from './jira-story-review.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const documentDirectory = 'work/story-review/outcomes';
const sections = ['Context', 'Acceptance Criteria', 'Notes & References', 'ERP use cases'];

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
  const notes = [...new Set(inputs.flatMap(item => item.parts['Notes & References'].split('\n')).filter(line => line.trim()))];
  const erp = [...new Set(inputs.map(item => item.parts['ERP use cases']))];
  const body = ['## Context', '', '**Draft for review.**', '', group.context, '', '## Acceptance Criteria', '',
    ...scenarios.flatMap((scenario, index) => [`### Scenario ${index + 1} - ${scenario.name}`, '', scenario.body, '']),
    '## Notes & References', '', ...notes, '',
    `Source components: ${group.sources.join(', ')}. These are coverage inputs, not separate delivery stories.`,
    ...(group.shared_controls?.length ? [`Shared control references: ${group.shared_controls.join(', ')}. Their applicable scenarios are included above.`] : []),
    '', '## ERP use cases', '', ...erp.flatMap(text => [text, ''])].join('\n').trim() + '\n';
  const markers = group.sources.map(id => `Source story ID: ${id}`).join('\n');
  const description = renderDescription(body.replace('\n## ERP use cases\n', `\n${markers}\n\n## ERP use cases\n`), group.id);
  assert.ok(description.length <= 32767, `${group.id}: description exceeds Jira limit`);
  for (const { story, parts } of inputs) {
    assert.ok(parts['Notes & References'].includes('https://confluence.sage.com/'));
    for (const gate of story.gates) assert.ok(body.includes(gate), `${group.id}: lost gate ${gate}`);
    for (const item of story.erp_cases) assert.ok(body.includes(item.id), `${group.id}: lost ERP reference ${item.id}`);
  }
  const markdown = ['---', `id: ${group.id}`, `title: ${group.title}`, 'type: story-draft', 'status: draft', 'owner: Jiaxin He',
    'created: 2026-11-30', 'updated: 2026-11-30', 'related:', ...group.sources.map(id => `  - ${id}`),
    'confluence:', '  publish: false', '  page_id: ""', '---', '', `# ${group.title}`, '', body].join('\n');
  return { body, markdown, description, coverage, scenario_count: scenarios.length, hash: digest(markdown) };
}

export async function loadOutcomes() {
  const manifest = JSON.parse(await fs.readFile(path.join(root, 'config/jira-outcome-consolidation.json'), 'utf8'));
  const stories = await loadStories();
  const byId = validateManifest(manifest, stories);
  return { manifest, stories, byId, outcomes: manifest.groups.map(group => ({ ...group, ...renderOutcome(group, byId) })) };
}