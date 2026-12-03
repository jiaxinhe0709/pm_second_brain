---
id: SPEC-SEI-033
title: Customer Offboarding Sequence and Reuse Assessment
type: solution-spec
status: draft
owner: Jiaxin He
product: spain-e-invoicing
created: 2026-10-22
updated: 2026-12-01
reviewers: []
related:
  - SPEC-SEI-003
  - SPEC-SEI-031
  - SPEC-SEI-032
  - PRD-SEI-243
  - SPEC-SEI-014
  - SPEC-SEI-016
  - SPEC-SEI-021
  - SPEC-SEI-027
  - SPEC-SEI-030
  - SPEC-SEI-008
  - GLO-SEI-001
  - RES-SEI-002
confluence:
  publish: true
  space_key: DNBU
  parent_page_id: "918651071"
  page_id: "958536723"
  layout: two_left_sidebar
  toc: true
---

# Customer Offboarding Sequence and Reuse Assessment

[Solution Summary](SPEC-SEI-031-customer-offboarding-solution-summary.md) · [Logical Feature Specification](SPEC-SEI-032-customer-offboarding-logical-feature-specification.md) · [Feature folder](README.md)

## Revision overview

This separate draft assesses how the proposed OFF journey in [SPEC-SEI-003](../archive/SPEC-SEI-003-offboarding-solution-specification.md) could use existing APIs and shared capabilities. It adds saved FR disconnection evidence, Spain/provider differences, export dependencies and engineering qualification gates. The predecessor remains unchanged and selected for stable Confluence page `923861391`.

Existing OFF-INT-01–10 and OFF-D01–09 remain proposed logical operations/records in the predecessor. They are not newly approved endpoints or deployment boundaries. Support periods, historical authority, archive terms and production implementation coverage remain open. No new API is designed here.

## 1 Engineering direction and product impact

**Check the existing onboarding, connection, routing, lifecycle and records APIs before adding an exit API.** A connection DELETE may support one removal step in OFF-06. It does not complete the whole exit. The exit also needs permission, a list of affected work, the applicable G3 check, responsibility for earlier invoices, records access and data-handling rules. [SPEC032 §1](SPEC-SEI-032-customer-offboarding-logical-feature-specification.md#1-scope-actors-and-observable-outcomes) defines the customer scenarios. Its OFF-S01–10 are not new API operations. REF-PRODUCT; INT-AP03.

| Scope | Reuse or change to assess | Effect on integrating products |
|---|---|---|
| Sage private-platform departure | Retain shared OFF gates and qualify the actual Sage connector's address/direction removal. | Present requested versus observed outcome and stop only selected new traffic. Do not label `202` as completed exit. |
| External private-platform departure | Bind each operator's contract, authority, notice, export and observation behaviour. | Show provider-owned/manual steps and blockers. No promise of universal automated removal. |
| Product-only cancellation | Separate product entitlement from platform agreement and historical/archive access. | Establish a usable post-cancellation login/request path and scope. Current implementation unknown. |
| Historical processing | Reuse invoice origin, lifecycle obligations, reports and case recovery. | Permit only confirmed historical operations after cutoff; preserve unselected scope. |
| Export and disposition | Reuse records/retrieval and secure delivery where qualified. | Expose scope, snapshot, omissions, readiness, retrieval and acceptance separately. No evidenced complete offboarding export API is supplied. |
| Public destination or direct recovery | Reuse qualified public access/retrieval where the actor is authorised. | Public technical readiness is not permission to deregister another provider or replace all private records. |
| End Sage access to SPFE — OFF-S01 | Qualify selected Sage access removal and any separately requested representation change. | Record continuing actor/channel and independent results. No supplied contract establishes SPFE customer deregistration. OFF-Q02/04. |
| Public-to-private switch — OFF-S02 | Onboarding qualifies the destination; routing owns one enabled receiving change. | Preserve earlier public context. Exact publication/change sequence, applicable duties and implementation coverage remain GAP-06. |
| Business closure or incident — OFF-S09/10 | Reuse scoped evidence review and incident controls where proven. | Cessation needs an evidenced G3 branch. Incident containment cannot wait for G3/G5; subsequent switching or exit needs separate qualification. |

The scope is Spain. Shared gates, case patterns and audit controls are design-reuse candidates. Spain identity, publication, public-copy/reporting and data-policy bindings remain local. Existing implementation coverage is unknown until the selected build, contract and operations pass the gates below. Terms follow the [glossary](../../context/GLO-SEI-001-e-invoicing-terminology.md).

## 2 High-level sequences

These tables describe proposed logical sequences, not an approved allocation to services. Actors and shared capabilities can map to existing components after engineering review. A country/provider boundary represents the relevant rules and external contract.

### 2.1 Planned private-platform departure

| Step | Interaction | Evidence or branch |
|---|---|---|
| 1 | Authorised customer/product → existing case/authority capabilities: request exact scope and terms. | OFF-01/02, R12: authority, dependency inventory and exit statement; no external mutation. |
| 2 | Transition owner → destination operator and routing capabilities: qualify destination and record intended boundary. | OFF-03: observe supported direction, destination and receiving-publication conditions; block if unproved. |
| 3 | Transition owner → shared routing and country/provider action: commit and observe one scoped cutoff. | OFF-04: expected/actual route version and independently observed provider state. Unknown effects enter OFF-08. |
| 4 | Historical owner → original invoice/lifecycle capabilities: finish or hand over earlier work. | OFF-05: original identifiers, due dates, actor/channel and accepted handover. No automatic replay via destination. |
| 5 | Release owner → qualified update/disconnect operation; notification/detail observation confirms result. | OFF-06: choose address, direction or whole-connection action only after dependency checks. INT-AP02/03; address absence alone is insufficient. |
| 6 | Records/customer → qualified export/archive capabilities: validate package and record delivery/disposition. | OFF-07, R13: export can begin earlier. Completion evidence and later schedules are separate from disconnect. |

For destination adoption, use the current [onboarding sequence assessment, SPEC039](../onboarding-and-connectivity/SPEC-SEI-039-customer-onboarding-and-connectivity-sequence-and-reuse-assessment.md). The previous operator's release is independently evidenced. A combined request uses one coordinated transition, not competing route commits in onboarding and offboarding. Public-access-only exit uses the continuing-channel G3 branch; business closure uses OFF-S09. OFF-S10 containment precedes this planned sequence when required and does not itself authorise a new route. REF-PRODUCT; SPEC-SEI-014 SPC-04/08.

### 2.2 Unknown disconnection or late provider evidence

| Step | Interaction | Evidence or branch |
|---|---|---|
| 1 | Product/operations receives timeout, `202`, event or incomplete detail. | Keep original action/correlation and selected scope. An event is a prompt to observe, not proof of every exit gate. |
| 2 | Recovery owner → qualified state/detail query or provider support: observe original result. | INT-AP03/05/06 do not supply a universal original-operation reconciliation guarantee. Missing query coverage is GAP-02. |
| 3 | Recovery owner compares intended action with observed addresses/provider records and remaining invoices. | Absent address may follow failed creation as well as removal. Correlate action history and provider evidence. |
| 4 | Recovery owner resumes, conflicts or holds the same transition under evidenced safety rules. | No blind DELETE/recreate, no reset of prior invoice origin and no dependent credential deletion. |

INT-AP06's platform-managed retry horizon and INT-AP05's seven-day error observations are source-specific. Neither defines this feature's support period, retry permission or audit retention. Capture required evidence before a source observation expires. Conflicting guide retry/escalation wording stays unqualified.

### 2.3 Export and historical handover

| Step | Interaction | Evidence or branch |
|---|---|---|
| 1 | Records owner → invoice, lifecycle and exit sources: inventory and authorise a snapshot. | OFF-D03/06/08; distinguish held records, obtainable external evidence and gaps. |
| 2 | Qualified retrieval → original provider/public download where authorised. | Fetch missing allowed files using the actual contract. Preserve source-original versus public-copy classification. SPFE-S02/03/12/13. |
| 3 | Export capability → authorised recipient: deliver validated package/manifest through a scoped channel. | OFF-R13/14; no supplied endpoint establishes this whole operation. GAP-04. |
| 4 | Customer/destination → exit case: acknowledge received version; accept historical obligations separately where applicable. | Download receipt does not prove import, legal authority or operational handover. |
| 5 | Historical processing → Records: supply later deltas and disposition evidence. | Keep ongoing duties and data-class schedules owned after general access ends. OFF-R12/13. |

## 3 Existing API and capability reuse

### How the onboarding APIs support a platform switch

The [complete customer switch journey is defined once in SPEC038](../onboarding-and-connectivity/SPEC-SEI-038-customer-onboarding-and-connectivity-logical-feature-specification.md#switch-platform-one-customer-journey). This assessment covers the APIs and exit work used by that journey; it does not define another customer switch process.

The customer starts one **Switch platform** request in E-invoicing settings, as defined in [SPEC038](../onboarding-and-connectivity/SPEC-SEI-038-customer-onboarding-and-connectivity-logical-feature-specification.md#e-invoicing-settings-intended-interaction). The API steps below support that single journey. Separate API calls do not require separate customer onboarding and offboarding requests.

The existing onboarding APIs can support **connection setup during a switch**. The saved contracts do not define a single API call that completes a platform switch. [SPEC039 §3.4](../onboarding-and-connectivity/SPEC-SEI-039-customer-onboarding-and-connectivity-sequence-and-reuse-assessment.md#34-supported-change) owns the onboarding sequence; [SPEC040](../onboarding-and-connectivity/api-reference/SPEC-SEI-040-existing-e-invoice-onboarding-api-reference.md) owns the call examples. REF-ONB-API.

| Step in the switch | Existing call to assess | What the documented call does | What still needs confirmation |
|---|---|---|---|
| Set up a missing connection to the selected access point | [API-03 — Connect](../onboarding-and-connectivity/api-reference/SPEC-SEI-040-existing-e-invoice-onboarding-api-reference.md#api-03): `POST /connectors/{accessPointId}/datasets/{datasetId}/connect` | Creates a dataset/access-point connection with initial addresses. | How Spain platforms map to `accessPointId` and connections, required provider inputs, and SPFE applicability. Do not assume every switch needs a new connection. Onboarding GAP-02/04/06. |
| Change setup within an existing connection | [API-05 — Update setup](../onboarding-and-connectivity/api-reference/SPEC-SEI-040-existing-e-invoice-onboarding-api-reference.md#api-05): `PUT /connectors/{accessPointId}/datasets/{datasetId}/connections/{connectionId}/` | Adds an address with `action: "add"` or changes an existing address's `effectiveDate` and/or `endDate` with `action: "update"`. Both actions can be in one request. | Spain address rules, supported providers and exact deployed version. This PUT does not move an existing connection to another `accessPointId` or complete a platform migration. Later guide claims about removal remain separate from saved FR-05. Onboarding GAP-02/06/07/08. |
| Check the setup result | [API-04 — Read connection](../onboarding-and-connectivity/api-reference/SPEC-SEI-040-existing-e-invoice-onboarding-api-reference.md#api-04): `GET /connectors/{accessPointId}/datasets/{datasetId}/connections/{connectionId}/` | Returns documented connection/address details for the selected connection. | Completion evidence, current state and Spain support. A `200`, `CONNECTED` or address result alone does not prove that invoice routing changed. Onboarding GAP-05/06; offboarding GAP-02. |
| Start using the new platform and end selected old access | Routing controls in SPEC-SEI-014, then applicable OFF-04/06 actions | The design requires one authorised change for new invoices, with earlier work kept separate. | No approved routing-change endpoint is established by API-03/05. Confirm start, earlier-invoice access, old-provider actions and recovery. Onboarding GAP-06/08; offboarding GAP-01/02/05/06. |

Engineering must confirm the selected Spain model and running API version before this reuse is called supported. Private A → private B remains disabled in current onboarding scope. Keep API IDs and gap owners aligned with SPEC039/040; do not create a second switch implementation in offboarding.

### 3.1 Saved FR contracts and guide evidence

| Source capability and exact evidenced operation | Reuse assessment and Spain/provider changes | Gap, owner and release evidence |
|---|---|---|
| INT-AP02; `PUT /connectors/{accessPointId}/datasets/{datasetId}/connections/{connectionId}/`. Saved FR-05 OpenAPI `1.0.0`. | Candidate for scoped date/address changes. The later guide describes `remove` from API v1.1.0 and usage changes; do not silently add those to the saved schema. Spain address identity and granularity need binding. | GAP-01; FR API and provider owners: pin OpenAPI/build, action enum, usage semantics, dates and partial effects. Test OFF-A20/23. |
| INT-AP03 guide; `DELETE /connectors/{accessPointId}/datasets/{datasetId}/connections/{connectionId}`; response `202` with no success body. | Whole-connection disconnection candidate. Guide sequence includes a trailing slash while the operation card does not. It cannot safely implement partial exit unless the full affected scope is proven. | GAP-01/02; connector owner: actual signature, provider coverage, authority, acknowledgement and recovery. No saved complete DELETE OpenAPI was supplied. |
| INT-AP03/06; `e-invoicing.accesspointconnection.updated`, followed by detail read. | Reuse notification/observation pattern. Guide states no separate offboarding event. Do not create a fictional DEACTIVATED status; removed/expired addresses disappear. | GAP-02; API/Operations owners: event/correlation, duplicate/out-of-order delivery, address-specific outcomes and authoritative external confirmation. |
| FR-04; `GET /connectors/{accessPointId}/datasets/{datasetId}/connections/{connectionId}/`; OpenAPI `1.0.0`. | Candidate for saved connection/address observation; does not alone prove correct legal entity mapping or original action outcome. INT-AP05 has failed-absent-address evidence. | GAP-02/03; API/Identity owners: freshness, history, missing resource semantics, shared scope and source reconciliation. |
| INT-AP06; `GET /datasets/{datasetId}/accesspoints`. | Recover known dataset connector/connection references. Dataset CONNECTED/DISCONNECTED is too coarse to establish selected-address release or complete customer exit. | GAP-03; dataset owner: actual dataset/entity/address cardinality and isolation. Do not assume one dataset always means one entity. |
| Dataset provisioning/deletion, INT-DS01. | Saved guide says external dataset deletion is unavailable and points to support; its prerequisite wording also mentions delete. Treat deletion availability as unresolved. | GAP-03; dataset owner: contract and manual process. Dataset deletion is not a substitute for connection removal, record disposition or mandate withdrawal. |

Keep exact source field names and provider statuses. INT-AP05's upstream error strings must not become Spain errors or public invoice-report states. A supported request can still have partial, unknown or provider-rejected results.

### 3.2 Shared capability and implementation qualification

| Source capability | Retained design / local change | Unknown coverage, owner and evidence gate |
|---|---|---|
| SPEC-SEI-003 OFF-INT-01–03/10, D01–03/09: case, authority and inventory | Reuse scoped request, audit, blockers and original-operation recovery patterns. Bind actual authority and customer access after product cancellation. | GAP-03/05; Identity/Operations/Product owners: existing builds, entitlement/retention behaviour, multi-client isolation and runbook. Design reuse only until demonstrated. |
| SPEC-SEI-014 SPC-04/07/08; OFF-INT-04/05, D04/05: routing | Reuse one route transition and preserved invoice context. Bind Spain receiving publication and each operator's sequence. | GAP-01/06; Routing/provider owners: transaction boundary, concurrency, staged cutoff and external observations. |
| SPEC-SEI-009 and lifecycle SEI030; OFF-INT-06, D06: earlier obligations | Reuse event provenance, independent reporting results and cases. Bind post-switch actor/channel and purpose-limited access. | GAP-05; Legal/Tax, lifecycle and provider owners: authority, actual old-invoice operations, recipient/issuer distinction, duplicates and deadlines. |
| SPEC-SEI-016 and retrieval SEI027; OFF-INT-08, D08: records/download | Reuse authorised stored-file retrieval and preservation patterns. Add exit snapshot, manifest, deltas and post-cancellation access only where missing. | GAP-04; Records/Product owners: original coverage, package completeness, size/resume limits, delivery and accepted custody. Existing full export implementation unknown. |
| SPEC-SEI-008 DTS | Preferred transformation candidate where an additional export syntax or readable representation is required. Preserve source files as separate evidence. | GAP-04; DTS/Records owners: deployed build, accepted contracts, exact mappings, country rule packs, fidelity and operations. No transformation is needed merely to copy unchanged source bytes. |
| Existing security/credential and commercial capabilities; OFF-INT-07, D07 | Reuse independent release, least privilege and shared-dependency checks. Bind scope/entitlement/mandate to actual provider contracts. | GAP-03/05; Security/Commercial/provider owners: post-exit restricted mode, revocation, incident exceptions and contract separation. |

### 3.3 Spain public evidence

SPFE-S02 Articles 9–11 establish recovery/download and access context. The supplied service catalogue and WSDLs establish particular query, download and event operations. They supply no named platform-offboarding or archive-transfer operation. This is a limit of the supplied snapshot, not proof that no later capability exists. OFF-Q04 requires current contract qualification.

| Evidence | Relevance to offboarding | Limit to preserve |
|---|---|---|
| SPFE-S15 `GetRegisteredInvoice`; SPFE-S14 `GetInvoices` | Candidate inventory discovery and identifier consultation under qualified authority. | Metadata consultation does not supply invoice files or a complete private-provider history. Query coverage/checkpoints need proof. |
| SPFE-S12 `DownloadInvoicesByID`; SPFE-S13 `DownloadInvoicesByLOC` | Candidate file acquisition for an authorised evidence package. | Downloaded public original/copy must keep its classification. Batch limits and authorization differ; do not infer a complete exit export from a successful batch. |
| SPFE-S11 `CustomerInvoiceEvents`; SPFE-S17 `SupplierInvoiceEvents` | Candidate continued reporting through an authorised channel. | Contracts do not assign the post-switch actor or grant a new platform authority over old invoices. OFF-Q02 remains open. |
| SPFE-S08 formats and referenced XSDs | Bind the selected public operation's transport/schema when reused. | Formats v0.1.0 is draft with pending sections; header XSDs are not a complete business/exit schema. Existing SPFE conflicts remain gates. |

The detailed public retrieval/reporting contracts stay in their owning feature specs. No new public endpoint, country default or country-neutral copy/reporting rule is introduced by this set.

## 4 Engineering gaps and acceptance evidence

| Gap | Decision/evidence needed | Accountable roles / consequence |
|---|---|---|
| GAP-01 Removal scope and provider sequence | Pin the actual version/build and country/provider contract; qualify address/direction/whole-connection removal, notice, dates, receiving propagation and shared dependencies. | Connector/Routing/provider owners; blocks affected automated cutoff/release. OFF-Q04. |
| GAP-02 Completion and reconciliation | Demonstrate action correlation, state freshness, asynchronous completion, timeouts, absent-address ambiguity, partial effects and retry safety. | API/Operations/provider owners; no `202`-to-complete shortcut. OFF-A05/23. |
| GAP-03 Entity, relationship and post-exit access | Qualify dataset/entity/address mapping, delegate authority, platform versus product contract and independent credentials. [Annex A](#annex-a-evidence-historical-data-export-after-disconnection) records ERP/product decisions to be determined: post-cancellation access, copy/export period and duration, customer communication (available information, channel and duration), and PPFE arrangements agreed with each platform. | Identity, dataset, Product/Commercial/Security for dependency qualification; accountable post-exit access/export owner TBD in PRD-SEI-243. Blocks unsupported partial release or historical/export access promises. OFF-A13/20. |
| GAP-04 Export and accepted custody | [Annex A](#annex-a-evidence-historical-data-export-after-disconnection) records per-invoice retrieval evidence, not a proven complete offboarding export. ERP/product must determine post-cancellation export scope, internal processing-history retention/export and duration, and bulk-export scope after the RSD-G09 Product assessment. Technical unknowns remain byte-for-byte retention and retrieval of original invoice/source files, in-flight/retry-queued invoices at cutoff, and SPFE historical coverage pending Compliance confirmation. Qualify agreed inventory coverage, originals/copies, events/receipts, secure resumable delivery, manifest integrity, deltas, destination import and disposition. | Records, retrieval, DTS and destination for capability qualification; accountable post-exit access/export owner TBD. Blocks complete-export or transferred-custody claims. OFF-Q05; OFF-A18/19/25. |
| GAP-05 Earlier duties and time periods | Resolve OFF-Q01/02/03/06 with product terms, legal roles, applicable rights, retention schedules, permitted actors/channels and operational escalation. | Product/Operations/Legal/Tax/Privacy/Security/providers; blocks dependent expiry, credential release or deletion. OFF-A16/17/21/22. |
| GAP-06 Current Spain evidence and isolation | Qualify authoritative receiving change sequence, public access/representation, cross-provider work and applicable effective dates. Keep all local rules out of another country's defaults. | Spain Compliance and platform owners; blocks affected activation. OFF-A10/24. |

For each gap, record a named owner, source/version, tested build/environment, date and accepted result before passing its gate. A missing automated capability can use a controlled manual step only where the contract and authority permit it.

| API qualification check | Required evidence and functional trace |
|---|---|
| Partial disconnect compatibility | Run selected-address/direction removal against the pinned build while another address/entity/direction remains active. Check observations and event payloads. OFF-A12/20/23; GAP-01/03. |
| Unknown effect and duplicate recovery | Simulate timeout after provider acceptance, repeated/out-of-order events and lost internal persistence. Observe the original action; no duplicate removal/recreate or historical resend. OFF-A03/05/14/23; GAP-02. |
| Post-cancellation authorisation | End the product entitlement, exercise permitted historical/export/copy paths, reject new-traffic and revoked-delegate attempts, then revoke only dependencies that have ended. OFF-A13/16/17/20/22; GAP-03/05. |
| Export completeness and handover | Compare source inventory to package/manifest, open all parts, validate relationships/hashes, simulate missed/late records and expired links, and distinguish receipt from accepted obligations. OFF-A18/19/21/25; GAP-04. |
| Country and provider regression | Show that Spain bindings do not change FR address/status meanings or another provider's removal rules. An unqualified provider cannot pass through a shared default. OFF-A10/24; GAP-06. |

These checks are evidence requirements, not executed tests. API documentation alone does not establish availability, conformance, export coverage or production readiness.

## REF Source references

| Source ID | Original source, version/date and exact locator | Supported claims and limits |
|---|---|---|
| REF-PRODUCT | [PRD-SEI-243](../../prds/PRD-SEI-243-customer-offboarding-and-provider-exit.md), draft 5 October 2026, OFR1–15/OD1–8; [SPEC-SEI-003](../archive/SPEC-SEI-003-offboarding-solution-specification.md), updated 8 October, Parts 2–4; [SPEC-SEI-014](../SPEC-SEI-014-shared-platform-connectivity-and-routing-solution-specification.md), SPC-04/07/08. | Product scope and proposed interaction/reuse boundaries. Not an approved API. |
| INT-AP02/03/05/06 | [Saved source guide extract](<../../context/FR API/Onboarding/access-point-guides-evidence-extract.md>), received 22 October 2026; Update addresses safely, Remove accesspoint connection, Accesspoint connection updated event, Retention window and Status sections under the matching IDs. | The available saved guide evidence. Original standalone offboarding guide/OpenAPI not supplied. v1.1.0 removal, 0.1.7 disconnect link and 1.10.0 error link are unaligned. |
| FR-04 | [Saved detail OpenAPI](<../../context/FR API/Onboarding/get-accesspoint-connection.md>), `info.version: 1.0.0`; `Get-AccessPoint-Connection`, path and response `accessPointAddresses`. | Exact saved detail contract; deployment/provider support untested. |
| FR-05 | [Saved update OpenAPI](<../../context/FR API/Onboarding/put-accesspoint-connection.md>), `info.version: 1.0.0`; `Put-AccessPoint-Connection`, address-action schema, examples and usage restrictions. | Saved schema differs from later guide claims. Resolve the selected version before implementing removal. |
| FR-03 | [Saved connect OpenAPI](<../../context/FR API/Onboarding/new-accesspoint-connection.md>), `info.version: 1.0.0`; `New-AccessPoint-Connection`, request/response and address examples. | Documents connection creation and initial addresses. Does not establish the Spain platform-to-access-point mapping or a complete switch. |
| REF-ONB-API | [SPEC039](../onboarding-and-connectivity/SPEC-SEI-039-customer-onboarding-and-connectivity-sequence-and-reuse-assessment.md), §3.4 supported change and GAP-02/06/07/08; [SPEC040](../onboarding-and-connectivity/api-reference/SPEC-SEI-040-existing-e-invoice-onboarding-api-reference.md), API-03/04/05; current repository drafts. | Canonical onboarding reuse analysis and examples. FR-03/04/05 establish the saved API operations; Spain applicability, routing execution and private-to-private support remain open or disabled as stated. |
| INT-DS01 | [Saved dataset guide extract](<../../context/FR API/Onboarding/network-onboarding-create-dataset-guide-extract.md>), received 22 October 2026; What is a dataset?, Ownership and access, Prerequisites / Workflow summary / Steps 1–2, and Review clarification sections. | Dataset deletion availability conflict and unconfirmed cardinality. Does not prove dataset deletion or universal entity mapping. |
| SPFE-S02 | [Original BOE PDF](../../context/BOE-A-2026-20587.pdf), Order HAC/1028/2026, published 5 October 2026; Articles 8–11; [official text](https://www.boe.es/buscar/doc.php?id=BOE-A-2026-20587). | Public report responses, recovery/download and access framework; no private full-exit contract. |
| SPFE-S03 | [Original service catalogue PDF](<../../context/Descripción servicios web/Catálogo de servicios/20261013/CatalogoServicios.pdf>), v0.1.0, 9 October 2026; sections 6.4–6.9, pp. 12–19. | Specific query/download/event descriptions and limits. No complete export/inventory or original-operation safety guarantee. |
| SPFE-S08 | [Original input/output formats PDF](<../../context/archive/original-technical-baseline/Descripción servicios web/Formatos entrada y salida/20261013/FormatosEntradaSalida.pdf>), v0.1.0, 9 October 2026; sections 4–5. | Draft transport/format evidence. Pending sections and source conflicts remain unresolved. |
| SPFE-S12/13 | [DownloadInvoicesByID.wsdl](<../../context/WSDL servicios web - PRE_23_11_26/DownloadInvoicesByID.wsdl>) and [DownloadInvoicesByLOC.wsdl](<../../context/WSDL servicios web - PRE_23_11_26/DownloadInvoicesByLOC.wsdl>), PRE release 23 November 2026; named operations, bindings and certificate ports. | Exact configured file-download operations, not tested availability or complete archive transfer. |
| SPFE-S14/15 | [GetInvoices.wsdl](<../../context/WSDL servicios web - PRE_23_11_26/GetInvoices.wsdl>) and [GetRegisteredInvoice.wsdl](<../../context/WSDL servicios web - PRE_23_11_26/GetRegisteredInvoice.wsdl>), PRE release 23 November 2026; named operations/bindings. | Consultation operations, not invoice files or universal recipient-directory queries. |
| SPFE-S11/17 | [CustomerInvoiceEvents.wsdl](<../../context/WSDL servicios web - PRE_23_11_26/CustomerInvoiceEvents.wsdl>) and [SupplierInvoiceEvents.wsdl](<../../context/WSDL servicios web - PRE_23_11_26/SupplierInvoiceEvents.wsdl>), PRE release 23 November 2026; named operations/bindings. | Event submission contracts. No post-switch authority allocation. |

The original-file inventory and authority limits remain in [RES-SEI-002](../../context/RES-SEI-002-spain-public-platform-technical-evidence.md). The local examples and English extracts are reading aids, not proof of field-mapping completeness or implementation readiness. Copy-right and privacy sources, with their limits, are in SPEC-SEI-032 REF beside the owning behaviour.

## Annex A Evidence: Historical Data Export After Disconnection

**Scope:** Spain e-invoicing historical export only. Current state: December 2026. This annex records evidence; it does **not** define retention periods, post-cancellation commercial policy, PPFE arrangements, or a target solution.

### A.1 Evidence summary

| Area | Current evidence | After disconnection | Classification |
|---|---|---|---|
| **Invoice files / original payloads** | Inspected shared Domain Services code supports per-invoice Query → Retrieve → attachment download for authorised customers. [RES-SEI-012 §2 C01/C07](../../research/private-platform-integration/01-sage-current-capabilities.md#2-capability-table). The FR guide documents original/source attachment retention ([INT-RCV01, Polling, formats, and extracted data](<../../context/FR API/Receiving/receive-e-invoice-guide-extract.md#polling-formats-and-extracted-data>)), but **whether original invoice/source files are retained and retrievable byte-for-byte remains unresolved**. The hashing/provenance controls in [SPEC-SEI-008 Part 2 §2, UM-05/06](../SPEC-SEI-008-spain-ubl-mapper-migration-to-dts-solution-specification.md#2-runtime-lifecycle) and source-capture/read controls in [SPEC-SEI-010 Part 2, RSD-04/07](../SPEC-SEI-010-consult-and-download-ubl-from-public-platform-for-einvoices-received.md#activity-lifecycle) are **draft design evidence, not implemented behaviour**. They do not demonstrate byte-for-byte retention and retrieval in the current Spain implementation. SPFE technical documentation describes invoice query/download services; it does not verify Sage implementation in Spain. | Sage API availability after disconnection is not established. | **Existing shared retrieval / Draft preservation design / Spain implementation unverified** |
| **Historical invoices** | Historical invoices can be queried/listed through existing shared Domain Services mechanisms, subject to documented query/pagination constraints. [RES-SEI-012 §2 C07](../../research/private-platform-integration/01-sage-current-capabilities.md#2-capability-table). | Whether the ERP/application continues to expose them after cancellation is an ERP/product decision. | **Existing shared capability / Spain applicability unconfirmed** |
| **Lifecycle / status history** | Inspected shared Domain Services code exposes invoice history/status information. [RES-SEI-012 §2 C09](../../research/private-platform-integration/01-sage-current-capabilities.md#2-capability-table). SPFE documentation describes final issuer/recipient states, not necessarily Sage's complete intermediate processing history. | Exportability after disconnection is not established. | **Existing shared capability / Spain applicability unconfirmed** |
| **Receipts / acknowledgements** | The FR retrieval guide documents some lifecycle/processing evidence ([INT-RCV01 §3.1](<../../context/FR API/Receiving/receive-e-invoice-guide-extract.md#31-retrieve-the-new-e-invoice>)). No evidence shows a complete exit package containing all receipts/acknowledgements (not found in the sources reviewed for this annex: RES-SEI-012, INT-RCV01/03, SPEC-SEI-016, SPEC-SEI-010). | Not proven exportable after disconnection. | **Unclear** |
| **Processing / audit evidence** | Inspected shared Sage code and the documented FR Retrieve API expose processing information including status/error history, timestamps and technical identifiers used for processing/support. [RES-SEI-012 §2 C09/C22](../../research/private-platform-integration/01-sage-current-capabilities.md#2-capability-table); [INT-RCV03](<../../context/FR API/Receiving/retrieve-e-invoice.openapi.json>), `components.schemas.invoiceHistoryItem`, including `meta.createdAt`. | Whether this internal history is retained/exportable after disconnection, and for how long, remains to be determined. | **Inspected shared code / FR API documentation / Spain implementation unverified** |
| **Errors / rejections** | Inspected shared code exposes processing/error history. [RES-SEI-012 §2 C09/C21](../../research/private-platform-integration/01-sage-current-capabilities.md#2-capability-table). | Post-disconnection exportability is not established. | **Existing shared capability / Spain applicability unconfirmed** |
| **Attachments** | Inspected shared code and the FR retrieval guide describe invoice-related attachments/download links. [RES-SEI-012 §2 C07](../../research/private-platform-integration/01-sage-current-capabilities.md#2-capability-table); [INT-RCV01 §4](<../../context/FR API/Receiving/receive-e-invoice-guide-extract.md#4-download-invoice-attachments>). | Continued availability after disconnection depends on application/access behaviour. | **Existing shared capability / FR API documentation / Spain implementation unverified** |
| **In-flight / retry-queued work** | SPEC-SEI-032 discusses unfinished work/cutover handling, but this is proposal material. **Current implementation behaviour for invoices still processing or queued for retry at cutoff remains unknown.** | No implemented behaviour has been evidenced for completion before export, export as pending, later delta export, handover, or retained access until completion. | **Not found / Proposal** |
| **Bulk export** | Multi-file ZIP/bulk export is **documented as out of scope pending Product assessment (RSD-G09)**: [SPEC-SEI-016, Source intake and download scope, ZIP row](../archive/SPEC-SEI-016-invoice-receiving-retrieval-and-download-solution-specification.md#source-intake-and-download-scope); [SPEC-SEI-010, Open decisions and production gates, RSD-G09](../SPEC-SEI-010-consult-and-download-ubl-from-public-platform-for-einvoices-received.md#open-decisions-and-production-gates). No implemented offboarding bulk-export capability has been evidenced (not found in the sources reviewed for this annex: RES-SEI-012, INT-RCV01/03, SPEC-SEI-016, SPEC-SEI-010). | Not proven. | **Draft scope proposal / Implementation not evidenced** |
| **Completeness evidence** | Existing pagination/query mechanisms do not demonstrate that an exit export contains every required invoice, event, receipt and processing record. Manifest/count/hash concepts appear in SPEC-SEI-032 only. | Not proven. | **Not found / Proposal** |

**Current expectation:** after cancellation the customer usually keeps read-only access to data in the application; API access is not planned unless legally required. To be confirmed per ERP/application. This is not confirmed behaviour.

**Evidence limits:** [RES-SEI-012 §1](../../research/private-platform-integration/01-sage-current-capabilities.md#1-summary) records code inspection on 23 November 2026, not verified production deployment. INT-RCV01 is supplied FR guide evidence received 22 October 2026. INT-RCV03 is supplied OpenAPI `1.0.0`, received 13 November 2026 ([snapshot register](<../../context/FR API/Receiving/openapi-source-snapshots.json>)). These sources do not confirm Spain or post-cancellation availability.

### A.2 What appears available elsewhere

#### SPFE

Evidence supports invoice query/download and final-state information independently of Sage's normal invoice retrieval path.

The remaining pending question is whether SPFE provides the customer with sufficient historical information after leaving Sage, particularly the extent of historical/status information available.

#### PPFE

No common behaviour should be assumed.

A customer may stop using Sage while continuing with the same private platform through another application. Historical access/export therefore **needs to be agreed with each platform**.

### A.3 Information that appears Sage-specific

The strongest candidate for information that may not be reproducible from SPFE/PPFE is **Sage processing evidence**, including where evidenced:

- intermediate processing/status history;
- errors and retry information;
- processing timestamps;
- trace/correlation identifiers;
- routing/processing metadata;
- unfinished or retry-queued processing state at cutoff.

These records may therefore matter more to an offboarding assessment than duplicating invoice documents already obtainable from another authoritative platform.

Whether this internal processing history is retained/exportable after disconnection, and for how long, remains an **ERP/product decision to be determined**.

### A.4 Decisions still to be made

These are **ERP/product decisions, not open technical questions**:

1. Whether post-cancellation access is provided by each ERP/application.
2. Whether customers receive a period in which they can obtain a copy of their data.
3. The duration and commercial conditions of any such period. The duration may need to align with each private platform's own access/retention policy, so it may differ by platform.
4. Whether an ERP/application provides a historical export after cancellation.
5. **Whether Sage internal processing history is retained/exportable after disconnection and for how long.**
6. **Who is accountable for post-exit access and export; PRD-SEI-243 currently records the owner as TBD.**
7. **How the ERP/application informs the customer what historical information remains available, through which channel, and for how long.**
8. What PPFE access/export arrangements apply — **to be agreed with each private platform**.
9. Whether bulk/export capability should be brought into scope following the **Product assessment referenced by RSD-G09** ([SPEC-SEI-010, Open decisions and production gates, RSD-G09](../SPEC-SEI-010-consult-and-download-ubl-from-public-platform-for-einvoices-received.md#open-decisions-and-production-gates)).
10. How long Sage retains the customer's e-invoices and related records after disconnection (subject to legal/retention constraints).

The previous **90-day period is not an approved policy or requirement** and must not be used as current behaviour. It came from a draft proposal for transition assistance / self-service export.

### A.5 Information still unknown

#### Original-file fidelity

- **Unknown:** whether original invoice/source files are retained and retrievable **byte-for-byte**, rather than reconstructed or re-serialised for retrieval.
- This affects whether an export can be evidenced as containing the actual original file.

**Draft design evidence:** [SPEC-SEI-008 Part 2 §2, UM-01/05/06/08](../SPEC-SEI-008-spain-ubl-mapper-migration-to-dts-solution-specification.md#2-runtime-lifecycle) proposes source/digest capture, exact-byte hashes, immutable result provenance and checksum-verified transfer for transformation inputs/results. [SPEC-SEI-010 Part 2, RSD-04/07](../SPEC-SEI-010-consult-and-download-ubl-from-public-platform-for-einvoices-received.md#activity-lifecycle) proposes source-byte capture and integrity checks on stored-file reads; [Part 3, RSD-D04/D06](../SPEC-SEI-010-consult-and-download-ubl-from-public-platform-for-einvoices-received.md#data-and-ownership) separates source and derived artefacts. These are proposed design controls, not evidence of implemented byte-for-byte retention and retrieval in Spain. They do not establish a Spain legal requirement for such preservation.

#### In-flight / retry-queued invoices

- **Unknown:** how the **current implementation** handles invoices that are still processing or queued for retry when disconnection occurs.
- No current evidence establishes whether they are completed before cutoff, exported as pending, processed later, handed over, or made available through a later retrieval.

#### SPFE

- **Pending:** what historical information remains directly available to the customer through SPFE independently of Sage, particularly whether the available information is sufficient beyond invoice documents and final states.
- Confirmation remains pending with Compliance.

Post-cancellation access duration, export windows and PPFE arrangements are **not included here as technical unknowns** because the latest clarification establishes them as ERP/product decisions to be determined.

### A.6 Evidence-based conclusion

Spain e-invoicing already has useful **per-invoice retrieval capabilities**, so the technical gap is **not simply that customers cannot retrieve historical invoices**. [RES-SEI-012 §2 C07](../../research/private-platform-integration/01-sage-current-capabilities.md#2-capability-table); the A.1 evidence limits apply.

What is **not currently evidenced** is an implemented mechanism that can, after disconnection:

1. export the relevant historical dataset as an offboarding dataset rather than normal invoice-by-invoice retrieval;
2. include Sage-specific processing/history evidence where required;
3. demonstrate whether exported original files are the **byte-for-byte originals**;
4. deal demonstrably with **in-flight and retry-queued records** at cutoff; and
5. prove export completeness through an inventory, reconciliation, counts, hashes, or equivalent evidence.

Bulk export should not simply be described as absent: it is **documented as out of scope pending Product assessment (RSD-G09)** ([SPEC-SEI-016, Source intake and download scope, ZIP row](../archive/SPEC-SEI-016-invoice-receiving-retrieval-and-download-solution-specification.md#source-intake-and-download-scope); [SPEC-SEI-010, Open decisions and production gates, RSD-G09](../SPEC-SEI-010-consult-and-download-ubl-from-public-platform-for-einvoices-received.md#open-decisions-and-production-gates)), while no implemented offboarding bulk-export capability has been evidenced (not found in the sources reviewed for this annex: RES-SEI-012, INT-RCV01/03, SPEC-SEI-016, SPEC-SEI-010).

Therefore, **additional capability may be required**, but the exact requirement cannot yet be determined solely from the technical evidence. It depends on the ERP/product decisions above, the unresolved original-file and in-flight-processing questions, and the remaining SPFE evidence.

SPEC-SEI-032's export package, manifest and transition concepts remain **proposal material**, not evidence that those capabilities exist today.
