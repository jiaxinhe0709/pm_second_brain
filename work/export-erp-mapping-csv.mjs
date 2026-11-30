import fs from 'node:fs/promises';
import assert from 'node:assert/strict';

const data = JSON.parse(await fs.readFile('/tmp/erp-domain-services-b814540b/compact-data.json', 'utf8'));
assert.equal(data.rows.length, 369);
assert.ok(data.rows.every(row => row.length === 7));
const quote = value => `"${String(value).replaceAll('"', '""')}"`;
const csv = '\uFEFF' + [data.headers, ...data.rows].map(row => row.map(quote).join(',')).join('\r\n') + '\r\n';
const output = 'outputs/erp-domain-services-b814540b/erp-use-cases-concise-domain-service-mapping.csv';
await fs.writeFile(output, csv, 'utf8');
console.log(`Exported ${data.rows.length} rows to ${output}`);