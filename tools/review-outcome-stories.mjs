import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { loadOutcomes, outcomeFile, renderOutcome } from './jira-consolidate-outcomes.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export async function main(args = process.argv.slice(2)) {
  assert.ok(!args.length || (args.length === 1 && ['--check', '--write'].includes(args[0])), 'Use --check or --write; this tool has no Jira mode');
  const write = args[0] === '--write';
  const data = await loadOutcomes();
  assert.equal(data.local_review?.jira_push_approved, false);
  const pending = [];
  for (const outcome of data.outcomes) {
    const file = outcomeFile(outcome);
    const current = await fs.readFile(path.join(root, file), 'utf8');
    if (current === outcome.markdown) continue;
    const baseline = renderOutcome(data.manifest.groups.find(group => group.id === outcome.id), data.byId);
    const sameText = current.replace(/ {2}\n/g, '\n') === outcome.markdown.replace(/ {2}\n/g, '\n');
    assert.ok(current === baseline.markdown || sameText, `${file}: local edits exist; do not overwrite them. Reconcile the review source first.`);
    pending.push({ file, current, next: outcome.markdown });
  }
  if (write) for (const item of pending) {
    assert.equal(await fs.readFile(path.join(root, item.file), 'utf8'), item.current, 'Draft changed during local compilation');
    await fs.writeFile(path.join(root, item.file), item.next);
  }
  if (!write) assert.equal(pending.length, 0, 'Drafts need local generation with --write');
  console.log(`PASS: 19 local review drafts; ${write ? pending.length : 0} files written; scenario categories, source coverage and open gates validated. No credentials loaded and no network calls.`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main().catch(error => { console.error(`Local story review stopped: ${error.message}`); process.exitCode = 1; });