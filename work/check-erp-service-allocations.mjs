import fs from 'node:fs/promises';
import assert from 'node:assert/strict';

const dataPath = '/tmp/erp-domain-services-b814540b/compact-data.json';
const data = JSON.parse(await fs.readFile(dataPath, 'utf8'));
const outputs = [
  'ERP-use-cases.csv',
  'outputs/erp-domain-services-b814540b/erp-use-cases-concise-domain-service-mapping.csv',
];
const quote = value => `"${String(value).replaceAll('"', '""')}"`;
const serialize = payload => '\uFEFF' + [payload.headers, ...payload.rows].map(row => row.map(quote).join(',')).join('\r\n') + '\r\n';
const before = serialize(data);
for (const output of outputs) {
  assert.equal(await fs.readFile(output, 'utf8'), before, `Source changed: ${output}; review before updating`);
}
const counts = {};
let transformationRows = 0;
for (const row of data.rows) {
  if (row[5] === 'Transformation service') {
    const note = row[0] === 'SUPPLIER INVOICE LIFECYCLE'
      ? 'Source allocation is unsupported: ERP accounting creation, matching and import recovery need local ERP ownership. DTS conversion is not accounting creation (SPEC026 RCV-06/07; NOTE004 G2).'
      : 'DTS is the preferred preparation/conversion reuse candidate, not proof of build support or complete validation ownership. ERP owns issuance; template and validation contracts need qualification (SPEC022 sections 4/5; SPEC023; SPEC008).';
    const lines = row[6].split('\n').filter(line => !line.startsWith('Service allocation:'));
    lines.splice(1, 0, `Service allocation: ${note}`);
    row[6] = lines.join('\n');
    transformationRows += 1;
  }
  if (row[5].trim()) continue;
  const [epic, , identifier] = row;
  let classification;
  let note;
  if (epic === 'ONBOARDING' && identifier === 'ON.1.1') {
    classification = 'Setup coordination';
    note = 'ERP entry and E-Invoice setup coordination (SPEC037 section 4; SPEC038 ONB-01/10). Blank does not mean no Domain Service involvement.';
  } else if (epic === 'ONBOARDING' && identifier === 'ON.2.1') {
    classification = 'SXS ownership open';
    note = 'ERP/SXS integration prerequisite; exact mapping API ownership remains open (SPEC038 ONB-10). Do not infer Connections Service ownership from the word connected.';
  } else if ((epic === 'ONBOARDING' && /^ON\.[3456]\.5$/.test(identifier)) ||
             (epic === 'MODIFYING COMPANY SETTINGS' && /^MCS\.[56]\.1$/.test(identifier))) {
    classification = 'Platform usage controls';
    note = 'E-Invoice coordinates setup; routing/invoice-feature owners control authorised platform use (SPEC037 section 4; SPEC038 ONB-07). This is not only an ERP preference.';
  } else if ((epic === 'ONBOARDING' && /^ON\.[78]\./.test(identifier)) ||
             (epic === 'MODIFYING COMPANY SETTINGS' && /^MCS\.8\./.test(identifier))) {
    classification = 'Scheduling ownership open';
    note = 'ERP setting plus sending/collection capability. Setting persistence, scheduler/API ownership and effective change remain open; do not assign either service as confirmed (SPEC023 decisions; SPEC026 decisions; NOTE004 G1).';
  } else if (epic === 'MODIFYING CUSTOMER SETTINGS' && /^MCS\.2\.[23]$/.test(identifier)) {
    classification = 'ERP display only';
    note = 'ERP display-only action; no direct Domain Service call is established. Keep blank for this step, not for subsequent sending. The field rule still needs ERP agreement (NOTE004 section 4).';
  } else if ((epic === 'MODIFYING CUSTOMER SETTINGS' && identifier === 'MCS.8.1') ||
             (epic === 'MODIFYING SUPPLIER SETTINGS' && identifier === 'MSS.7.1')) {
    classification = 'ERP preference and downstream controls';
    note = 'ERP preference scope remains open. Any effect on sending/collection needs qualified E-Invoice controls; preserve pending invoices and earlier duties (NOTE004 section 4; SPEC023/SPEC026).';
  } else if (epic === 'MODIFYING SUPPLIER SETTINGS' ||
             (epic === 'ONBOARDING' && /^ON\.(9|10)\.2$/.test(identifier))) {
    classification = 'ERP preference and downstream controls';
    note = 'ERP supplier default plus E-Invoice receiving-access checks. A supplier source is not the buyer receiving connection; save/API ownership remains open (SPEC026 retrieval setup; NOTE004 section 4).';
  } else if (epic === 'MODIFYING CUSTOMER SETTINGS' ||
             (epic === 'ONBOARDING' && /^ON\.(9|10)\.1$/.test(identifier))) {
    classification = 'ERP preference and downstream controls';
    note = 'ERP customer default plus E-Invoice sender/destination qualification at send time. Default-save ownership remains open; do not assume a Connections Service call (SPEC023 OUT-00/10; NOTE004 section 4).';
  } else {
    assert.fail(`Unreviewed blank: ${epic} / ${identifier}`);
  }
  const lines = row[6].split('\n').filter(line => !line.startsWith('Service allocation:'));
  lines.splice(1, 0, `Service allocation: ${note}`);
  row[6] = lines.join('\n');
  counts[classification] = (counts[classification] || 0) + 1;
}
assert.equal(Object.values(counts).reduce((total, count) => total + count, 0), 36);
assert.equal(transformationRows, 22);
const updated = serialize(data);
for (const output of outputs) await fs.writeFile(output, updated, 'utf8');
await fs.writeFile(dataPath, JSON.stringify(data, null, 2));
console.log(JSON.stringify({ blankRowsReviewed: 36, transformationRowsReviewed: transformationRows, originalServiceCells: 'unchanged', counts }));