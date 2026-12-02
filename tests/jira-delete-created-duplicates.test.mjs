import test from 'node:test';
import assert from 'node:assert/strict';
import { approvedKeys, makeDeleteClient, proveCandidates } from '../tools/jira-delete-created-duplicates.mjs';
import { deletedDuplicateKeys } from '../tools/jira-consolidate-outcomes.mjs';

test('only the exact 21 created duplicates qualify; retained outcomes are excluded', () => {
  const consolidated = { stage: 'complete', results: Array.from({ length: 19 }, (_, index) => ({ key: `EIM-${9000 + index}` })), duplicates: approvedKeys.map(key => ({ key, owner: 'EIM-9000' })) };
  proveCandidates(consolidated, new Set(approvedKeys));
  assert.throws(() => proveCandidates(consolidated, new Set(approvedKeys.slice(1))));
  const bad = structuredClone(consolidated);
  bad.results[0].key = approvedKeys[0];
  assert.throws(() => proveCandidates(bad, new Set(approvedKeys)));
});

test('DELETE excludes subtasks, redirects, request bodies and every retained key', async () => {
  let calls = 0;
  const client = makeDeleteClient('dummy-token', async (url, options) => {
    calls++;
    assert.equal(url, 'https://jira.sage.com/rest/api/2/issue/EIM-7000?deleteSubtasks=false');
    assert.equal(options.method, 'DELETE');
    assert.equal(options.redirect, 'error');
    assert.equal(options.body, undefined);
    return { status: 204 };
  });
  await client.remove('EIM-7000');
  for (const key of ['EIM-6744', 'EIM-6999', 'EIM-9999']) await assert.rejects(client.remove(key));
  assert.equal(calls, 1);
});

test('uncertain deletion never retries or exposes credentials', async () => {
  let calls = 0;
  const client = makeDeleteClient('dummy-token', async () => { calls++; throw new Error('dummy-token'); });
  await assert.rejects(client.remove('EIM-7000'), error => error.message.includes('uncertain') && !error.message.includes('dummy-token'));
  assert.equal(calls, 1);
});

test('read-back distinguishes absence from permission errors', async () => {
  assert.equal(await makeDeleteClient('dummy-token', async () => ({ status: 404 })).read('EIM-7000'), null);
  await assert.rejects(makeDeleteClient('dummy-token', async () => ({ status: 403, ok: false })).read('EIM-7000'), /403/);
});

test('reports show deletion only for matching verified receipt entries', () => {
  const duplicates = approvedKeys.map(key => ({ key, owner: 'EIM-6744' }));
  const receipt = { stage: 'complete', approved_keys: approvedKeys, entries: Object.fromEntries(duplicates.map(item => [item.key, { stage: 'verified_deleted', owner: item.owner }])) };
  assert.equal(deletedDuplicateKeys(receipt, duplicates).size, 21);
  assert.equal(deletedDuplicateKeys(null, duplicates).size, 0);
  delete receipt.entries[approvedKeys[0]];
  assert.throws(() => deletedDuplicateKeys(receipt, duplicates), /missing verified keys/);
});