---
id: NOTE-SEI-001
title: Onboarding questions and decisions
type: note
status: draft
owner: Jiaxin He
created: 2026-11-18
updated: 2026-12-01
related:
  - SPEC-SEI-001
  - SPEC-SEI-037
  - SPEC-SEI-038
  - SPEC-SEI-039
  - SPEC-SEI-040
confluence:
  publish: false
  page_id: ""
---

# Onboarding questions and decisions

This note contains the business discussion cards and the question register from 18–19 November 2026. Use the discussion cards to resolve remaining gaps. The older register retains its IDs and recorded states for traceability; an older Open entry is not evidence that its full question still needs discussion. Recording a question does not approve a product rule or service allocation.

ERP means the customer's business software. NIF is the Spanish tax identifier. SPFE is Spain's public e-invoicing platform. The table is the source for these questions. [SPEC-SEI-039 GAP-01–08](SPEC-SEI-039-customer-onboarding-and-connectivity-sequence-and-reuse-assessment.md#2-open-engineering-decisions) lists the technical checks still needed. The [shared glossary](../../context/GLO-SEI-001-e-invoicing-terminology.md) explains other terms. This log keeps the original note's ID, NOTE-SEI-001.

<a id="onboarding-deep-dive-agenda"></a>

## Onboarding deep dive — scenarios, cases and ERP requirements

**Objective:** Explain the onboarding situations and resolve the remaining business decisions. There are nine cards: the original eight scenarios and José's dataset question, S09. Private-provider authentication is part of S03, not a separate business scenario.

**Meeting order:** Discuss S09, S03, S05 and S08 first, but only where an answer is still missing. Keep S01, S02, S04, S06 and S07 as reference examples. The ERP Excel describes the current and next steps; do not repeat them here. A requirement listed in the Excel is not proof of a completed solution.

**References:** [ERP use-case sheet](../../outputs/erp-domain-services-b814540b/erp-use-cases-concise-domain-service-mapping.csv): ON = ONBOARDING; MCS = MODIFYING COMPANY SETTINGS. Match by epic and ID because other epics reuse MCS IDs. Names and IDs below are fictional; `NIF-DEMO-*` values are labels, not valid tax identifiers. Use the existing [SPEC037 — Customer journey](SPEC-SEI-037-customer-onboarding-and-connectivity-solution-summary.md#6-end-to-end-workflow) and [SPEC038 — Logical workflow](SPEC-SEI-038-customer-onboarding-and-connectivity-logical-feature-specification.md#onboarding-process) alongside the cards.

**Discuss first — remaining business decisions and solution gaps**

<a id="meeting-card-s09"></a>

### S09 — One business wants separate datasets for sending and receiving

**Business situation**

Alba Retail wants to use Provider A through two datasets: one sends invoices and the other receives them. Both datasets would use the same business NIF on the same platform.

Example: `DS-001-SEND` and `DS-001-RECEIVE`, both for `NIF-DEMO-01`.

**Still to agree**

Is this arrangement allowed? If yes, how do we keep each dataset's access and responsibilities clear? See under [Q31.1](#q31-1) and [R8](#r8).

**Already defined**

One dataset can use several platforms. That is a different arrangement. The current API's registration rules do not settle the business policy across datasets. [R5](#r5).

**ERP spec references:** ON.1.1 / ON.2.1; MCS.5.1 / MCS.6.1 are related references only. There is no exact ERP case for this arrangement.

**Record:** Decision: ___; remaining check, owner and due date: ___.

<a id="meeting-card-s03"></a>
<a id="meeting-card-s10"></a>
<a id="meeting-card-s11"></a>

### S03 — Connect Sage to an existing private-provider account

**Business situation**

Cobre Supplies already uses a private e-invoicing provider. It wants to keep that provider and let Sage send or receive invoices through its existing account.

Example: `DS-003`, `NIF-DEMO-03`, provider account `ACCOUNT-A-003`.

**Still to agree**

- For each selected provider, what must the customer provide or authorise, and what must they complete outside Sage?
- What confirms that Sage has access to the correct business account and requested functions?

**Provider-specific access**

These are variations of this scenario, not separate scenarios:

- **B2B Router:** API key. [R9](#r9).
- **Banqup:** OAuth authorisation, using application credentials or customer consent. Select the Sage flow. [R10](#r10).
- **ZeroComa:** tokens are described publicly; the detailed contract is still needed. [R11](#r11).
- **SERES:** the API authentication method is not confirmed. [R12](#r12).
- **Certificate or login authentication:** use only where the selected provider contract requires it. The ERP wording does not by itself establish which provider uses either method. Certificate signing is a separate purpose.

**Already defined / remaining solution gap**

The Excel lists the required setup and error cases. [SPEC038 ONB-05](SPEC-SEI-038-customer-onboarding-and-connectivity-logical-feature-specification.md#67-onb-05-configure-private-choice) defines the account-linking journey. The complete access-setup solution still needs provider-specific evidence under [SPEC039 GAP-06/08](SPEC-SEI-039-customer-onboarding-and-connectivity-sequence-and-reuse-assessment.md#gap-06). Confirm who connects to whose API before choosing the customer inputs. Detailed API mechanics stay in the [provider assessment](../../research/private-platform-integration/02-platform-api-assessment.md#1-certificate-and-credential-management).

New-account setup starts under S01; later changes belong under S05; investigation ownership belongs under S08. Check existing answers to [Q08.1](#q08-1) / [Q08.2](#q08-2) before discussing them again.

**ERP spec references:** ON.4.1–ON.4.5; ON.5.1–ON.5.5; ON.6.1–ON.6.5; ON.10.1 / ON.10.2. MCS.3.1 / MCS.3.2 and MCS.4.1 / MCS.4.2 are related change cases. API-key and OAuth journeys need an explicit mapping to the ERP cases; they are not automatically username/password flows.

**Record:** Decision by provider: ___; required evidence, owner and due date: ___.

<a id="meeting-card-s05"></a>

### S05 — Change or extend setup that already works in Sage

**Business situation**

Encina Services already sends invoices through Sage and Provider A. It now wants to add receiving. It also wants to know which certificate is used for a user action and for automatic retrieval, when no user is present to choose one.

Example: `DS-005`, `NIF-DEMO-05`, saved certificate reference `CERT-005`.

**Still to agree**

- Can sending and automatic retrieval use different certificates? What must the customer do if the retrieval certificate expires?

These questions can apply to public or private setup. Check recorded answers under [Q06.2](#q06-2)–[Q06.5](#q06-5).

**Already defined**

The Excel lists usage changes, credential changes and their errors, automatic sending, retrieval and polling settings. Usage editing is documented in [R5](#r5). Keep independent sending available while added receiving is incomplete. Do not repeat initial private-provider authentication here; S03 owns that discussion.

**ERP spec references:** MCS.1.1 / MCS.1.2; MCS.3.1 / MCS.3.2; MCS.4.1 / MCS.4.2; MCS.5.1 / MCS.6.1; ON.7.1; ON.8.1 / ON.8.2; MCS.8.1 / MCS.8.2. Per-action certificate choice and separate retrieval-certificate selection have no exact ERP row.

**Record:** Certificate policy: ___; remaining check, owner and due date: ___.

<a id="meeting-card-s08"></a>

### S08 — The provider is unsupported, or setup cannot be confirmed

**Business situation**

Horizonte Design asks to use unsupported Provider Z. In a separate example, it has applied to a supported provider but cannot tell whether setup completed.

Example: `DS-008`, `NIF-DEMO-08`.

**Still to agree**

Does the product show only supported providers, or also accept requests for another provider? Who contacts and updates the customer when setup needs investigation?

**Already defined**

The ERP sheet lists standard connection errors. Check an uncertain request's original outcome before repeating it. The connected list shows completed connections; absence does not explain a pending or failed application. [R6](#r6), [R7](#r7). Provider-specific access requirements stay under S03.

**ERP spec references:** ON.3.4 / ON.4.4 / ON.5.4 / ON.6.4 cover connection errors only. Unsupported-provider requests and follow-up for an unknown result have no exact ERP row. See [Q08.1](#q08-1) and SPEC038 §3.2.

**Record:** Product choice / follow-up owner: ___; remaining check and due date: ___.

**Reference examples — business behaviour already documented**

<a id="meeting-card-s01"></a>

### S01 — Start e-invoicing in Sage for the first time

**Business situation**

Alba Retail has no e-invoicing setup in Sage. It chooses a supported platform and wants to complete its first setup.

Example: `DS-001`, `NIF-DEMO-01`; new provider account `ACCOUNT-A-001` if required.

**Already defined**

Review the selected business and complete the required setup. A private provider may require a new account before it can be connected to Sage. Starting platform use is a separate confirmation. Provider-specific access gaps are discussed once under S03; the two-dataset proposal is S09.

**ERP spec references:** ON.1.1 / ON.2.1 and the applicable public ON.3.1–ON.3.5 or private ON.4.1–ON.4.5 / ON.5.1–ON.5.5 / ON.6.1–ON.6.5 path. SPEC038 ONB-01/03/05/07 defines the high-level journey, not a completed provider-specific implementation.

**Meeting use:** Reference only; discuss a new gap under its owning card.

<a id="meeting-card-s02"></a>

### S02 — Use Sage with an existing public-platform account

**Business situation**

Brisa Consulting already uses SPFE, Spain's public platform, outside Sage. It now wants to use that public service through Sage and reuse suitable existing access details.

Example: `DS-002`, `NIF-DEMO-02`, saved certificate reference `CERT-002`.

**Already defined**

Existing SPFE use does not itself confirm Sage access. Complete only missing checks. SPEC038 ONB-03/04/10 and [R5](#r5) / [R6](#r6) describe the distinction. Later certificate-choice questions belong under S05.

**ERP spec references:** ON.3.1–ON.3.5; ON.9.1 / ON.9.2. The existing-direct-use variation has no dedicated ERP row.

**Meeting use:** Reference only; no additional business decision identified.

<a id="meeting-card-s04"></a>

### S04 — Send through one platform and receive through another

**Business situation**

Delta Manufacturing sends through Provider A and adds SPFE for receiving. Private sending works while public receiving setup is incomplete.

Example: both setups use `DS-004` and `NIF-DEMO-04`.

**Already defined**

Each platform has its own setup result. Adding one does not replace the other. Preserve independent working setup when another path fails. [R5](#r5); SPEC038 ONB-08/10/11.

**ERP spec references:** ON.3.1–ON.3.5; the applicable ON.4.1–ON.4.5 / ON.5.1–ON.5.5 / ON.6.1–ON.6.5 path; ON.9.2 / ON.10.1. The combined-platform case has no dedicated ERP row.

**Meeting use:** Reference only; access setup belongs under S03 and investigation under S08.

<a id="meeting-card-s06"></a>

### S06 — Change the platform used for future invoices

**Business situation**

Faro Wholesale sends through SPFE and wants future sending to use Provider A. It still needs access to earlier invoices handled through SPFE.

Example: `DS-006`, `NIF-DEMO-06`, target account `ACCOUNT-A-006`.

**Already defined**

Adding a platform does not itself switch invoice handling. Confirm an enabled change, its direction and start; preserve earlier-invoice access. Receiving stays unchanged unless included. Private-to-private switching remains disabled. SPEC038 ONB-07/09 owns these rules.

**ERP spec references:** MCS.5.1 / MCS.6.1; ON.10.1 are partial switch references. MCS.2.1 / MCS.2.2; MCS.7.1 / MCS.7.2; MCS.9.1 concern removal or disabling and belong to [SPEC032 — Offboarding](../offboarding/SPEC-SEI-032-customer-offboarding-logical-feature-specification.md#classification-and-scope).

**Meeting use:** Reference only; a switch does not automatically require full offboarding.

<a id="meeting-card-s07"></a>

### S07 — Add B2B invoicing while government invoicing continues

**Business situation**

Girasol Engineering already invoices government customers through B2G. It adds business-to-business invoicing. If B2B setup fails, its government-invoicing setup must keep working.

Example: `DS-007`, `NIF-DEMO-07`, existing setup `SETUP-B2G-007`.

**Already defined**

Preserve B2G setup and assess B2B separately. Reuse evidence only where suitable for B2B. SPEC038 S07 / ONB-10 states this behaviour.

**ERP spec references:** ON.3.1–ON.3.5; ON.9.1 / ON.9.2 cover the new public B2B setup. Preserving B2G needs explicit acceptance coverage; there is no dedicated ERP row.

**Meeting use:** Reference only; no additional business decision identified.

### ERP matching check

The nine cards retain all **29 ONBOARDING** and **15 MODIFYING COMPANY SETTINGS** references: **39** onboarding-related rows and **five** removal/disablement rows assigned to offboarding under S06. Certificate, login and either-method cases are matched under S03; later credential changes remain under S05. Each card identifies partial matches. Reference matching does not mean that the complete solution is specified or implemented.

## Questions and decisions

This dated register preserves the original entries and states. Use R5–R8 and the discussion cards above to identify which parts have since been answered; reconcile remaining entries when the business decision evidence is recorded.

The entries add detail to [Q31 business mapping](../../work/spain-solution-review-questions.html#q31), [Q06 certificates](../../work/spain-solution-review-questions.html#q06) and [Q08 setup checks](../../work/spain-solution-review-questions.html#q08). Those questions keep their IDs and answers. [Q29 accountant batches](../../work/spain-solution-review-questions.html#q29) and [Q32 pre-registration](../../work/spain-solution-review-questions.html#q32) remain open in the workshop list.

<!-- onboarding-log-table:start -->
| ID and area | Current understanding | Question or decision needed | State | Decision or evidence | Suggested owner and next action | Affected specs or diagrams |
|---|---|---|---|---|---|---|
| <a id="q31-1"></a>Q31.1 — Company and dataset | The ERP identifies the selected company, its dataset and its NIF. The current API scopes address uniqueness to dataset and platform; this is separate from the permitted business arrangement. | Does one dataset represent one company and NIF, several business locations, or another relationship? Can the same NIF be registered through two datasets on the same platform, one for sending and one for receiving? Confirm the permitted business arrangement and access separation. | Open | Original discussion: 18 November, [R1](#r1). José added the same-platform/two-dataset question at 09:08 on 1 December; see [R8](#r8). Example: `NIF-DEMO-01`, Provider A, `DS-001-SEND` and `DS-001-RECEIVE`. [R5](#r5) establishes API uniqueness scope, not the approved ERP/provider business policy. No answer to this added question is recorded here. | ERP/Product and Architecture: confirm the allowed arrangement. Identity and E-Invoice/Provider Integration: verify per-dataset authority and provider constraints. | SPEC038 business identity; SPEC039 GAP-01/02; shared-prerequisites diagram. |
| <a id="q06-1"></a>Q06.1 — Show the customer a list of certificates | Proposal: use certificate management and Connections Service to store and use certificates. The ERP shows the customer a list of certificates they are allowed to use. | Can the existing service return that list and explain what each certificate can be used for? Which checks can it provide so the Domain Service does not repeat them? | Open | The documented provider list is not a list of saved certificates. Support for this business-to-business use still needs checking. [R2](#r2) [R3](#r3) | Certificate and Connections teams: confirm the available API, returned information and supported uses. | SPEC001; SPEC039 GAP-06; SPEC040 §2; shared-prerequisites sequence. |
| <a id="q31-2"></a>Q31.2 — How datasets, NIFs and certificates relate | The business we act for and the certificate we use are separate things. | Can one dataset or NIF use several certificates? Can one certificate be used for several NIFs? We must not assume each dataset has exactly one NIF and one certificate. | Open | These relationships are not agreed. Having a certificate does not prove permission to act for a business. [R1](#r1) | ERP, Identity and Certificate teams: show the allowed relationships and how access to each business stays separate. | SPEC038 prerequisites; SPEC039 GAP-01/02/03/06. |
| <a id="q06-2"></a>Q06.2 — Use a different certificate after setup | Meeting understanding: a customer who sets up with certificate A should later be able to use another certificate, if it is accepted and authorised for the action. | Does the customer replace the saved certificate, keep several certificates, choose one each time, or use a combination? Which changes require the setup checks to run again? | Open | Recorded on 18 November. The meeting point still needs confirmation. | Product and ERP teams: agree the choices with Certificate and E-Invoice teams. Confirm which checks must run again. | SPEC038 ONB-03/10; SPEC039 GAP-06; setup/change sequences. |
| <a id="q06-3"></a>Q06.3 — Save or pass the certificate choice | Proposal: the ERP records the customer choice and passes a certificate reference through the agreed API. It does not pass the private key. | Does the choice change saved settings or apply to one action only? Can an existing API support it? The method and request fields are not agreed; do not assume POST. | Open | The Spain Anti-Fraud Legislation (ES AFL) service documents selection using `Connection-Id`. That does not confirm the same API works for B2B e-invoicing. [R2](#r2) [R3](#r3) | API, Architecture and Connections teams: check the existing API before proposing a change. | SPEC040 §2; SPEC039 GAP-06/07; supported-change sequence. |
| <a id="q06-4"></a>Q06.4 — Choose a certificate when sending | Proposal: the customer chooses a certificate that is accepted and authorised to send for the selected business NIF. | Who checks access to the dataset and NIF, permission to act, and certificate validity when sending starts? Does the customer use a saved default, choose each time, or have both options? | Open | The customer choice does not prove permission. The teams still need to agree who performs each check. [R1](#r1) [R2](#r2) | Product, ERP, Identity, Certificate and Sending teams: agree certificate selection and the checks at sending time. | SPEC038 prerequisites; SPEC001; sending SPEC023/024; sending sequence. |
| <a id="q06-5"></a>Q06.5 — Choose a certificate for automatic retrieval | If invoices are retrieved in the background, the system may need a saved certificate choice. | Can sending and retrieval use different certificates? What should happen if the saved retrieval certificate expires or can no longer be used for that business? | Open | No certificate-choice or recovery rule is agreed for retrieval. | Receiving, Product and Certificate teams: agree the saved choice, checks and recovery steps. | SPEC038 requested functions; receiving SPEC026/027; retrieval sequence. |
| <a id="q06-6"></a>Q06.6 — Choose the public-platform URL | The reviewed SPFE API files give different URLs for an electronic certificate and an electronic seal, a type of certificate used by an organisation. The URL also depends on the environment, such as test or production. | Which service chooses the URL? Changing to another certificate of the same type does not by itself mean the URL must change. | Open | The test-environment SendInvoice file defines separate certificate and seal URLs. This does not prove the software supports them or the caller has permission. [R4](#r4) | Public Integration and Certificate teams: check how certificate type and environment select the URL in the actual software. | SPEC001 CM-SPFE-R01; SPEC011 transport; public integration sequence. |
| <a id="q06-7"></a>Q06.7 — Return the certificate connection ID | The system needs to return and retain a reference that selects the certificate without exposing it. | Is that reference the certificate `Connection-Id`? How does it relate to the dataset and NIF? Is it the same as the E-Invoice platform `connectionId`, linked to it, or separate? | Open | ES AFL documents a certificate connection ID. It does not confirm that this is the E-Invoice platform connection ID. [R2](#r2) [R3](#r3) | Connections and E-Invoice API teams: provide one example from the same environment showing both IDs. | SPEC039 GAP-02/06; SPEC040 §2.3; prerequisite/setup sequences. |
| <a id="q08-1"></a>Q08.1 — Set up an account with a private platform | Each provider may use a website, an API, a manual process or a combination. Having a provider account does not mean Sage is connected to it. | For each provider, what must the customer do, what access details are needed, and how do we know setup is complete? What happens if setup stops or fails? | Open | ONB-05 already separates the provider account from the Sage connection. Each provider process still needs checking. [R1](#r1) | Provider Integration and Product teams: confirm each provider process with Architecture and Engineering. | SPEC038 ONB-05; SPEC039 GAP-02/06/08; private-setup diagram. |
| <a id="q08-2"></a>Q08.2 — Extra setup fields for a private platform | A private platform may need extra or different setup fields compared with SPFE. Check each provider separately. | Which fields are required? Which saved values can we reuse, and which must the customer enter? Flag this in the diagram. Confirm the fields against the provider API or setup instructions. | Open | Suggested on 19 November for Architecture and Engineering review. No specific fields or diagram changes are approved here. PROPOSAL: See [SPEC-SEI-046 — Private platforms integrating as connectors](../provider-connectors/SPEC-SEI-046-provider-connector-api-sequences-and-reuse-assessment.md#private-platforms-integrating-as-connectors): connector credentials and dataset permissions remain OPEN. | Architecture, Engineering and Provider Integration teams: confirm the fields and the setup step that uses them. | SPEC038 ONB-05; SPEC039 GAP-02/08; private-setup diagram. |
<!-- onboarding-log-table:end -->

## Diagram note to consider

For Q08.2, place this concise annotation beside **ONB-05 — Configure private choice** when the diagram is next revised:

> Private-platform setup: This provider may need extra or different setup fields compared with SPFE. Architecture and Engineering must confirm the fields. See Q08.2 in NOTE-SEI-001.

Wait for answers about certificate choice and team responsibilities before changing the other diagrams. Sending and receiving diagrams should link to this discussion where they use the same certificate rules.

## Evidence and decision handling

- **Open:** we still need an answer. **Proposed answer:** an answer has been suggested but not agreed. **Partly answered:** we have an answer or evidence for only part of the question. **Decision recorded:** record who agreed, when, the source and what they agreed. An agreed decision does not mean the software is built or tested.
- The owner column suggests who to ask. Owners and due dates still need agreement. Do not present a meeting note as a confirmed decision.
- Edit this table, then run `python3 tools/render_onboarding_question_log.py` to update the HTML. Keep one answer here. The HTML displays it and links back to it. Existing workshop and GAP IDs keep their meaning.

## Source references

<a id="r1"></a>
**R1 — Product and engineering context:** [SPEC038 prerequisites](SPEC-SEI-038-customer-onboarding-and-connectivity-logical-feature-specification.md#65-onb-03-assess-prerequisites), [ONB-05](SPEC-SEI-038-customer-onboarding-and-connectivity-logical-feature-specification.md#67-onb-05-configure-private-choice) and [SPEC039 GAP register](SPEC-SEI-039-customer-onboarding-and-connectivity-sequence-and-reuse-assessment.md#2-open-engineering-decisions), repository drafts. These drafts describe the current proposal and checks still needed. They do not confirm the new choices or prove that the software is ready for production.

<a id="r2"></a>
**R2 — Choosing a certificate:** [Sage certificate management reviewed extract](../../context/Tax%20API/Certificates/sage-certificate-management-guide-extract.md), original Confluence page 759615024 v6, read 26 October 2026, credential-selection row. Describes certificate selection using `Connection-Id` for ES AFL, the Spain Anti-Fraud Legislation service. We still need to check B2B e-invoicing use and what is running today.

<a id="r3"></a>
**R3 — Find a provider and upload a certificate:** [AEAT upload reviewed extract](../../context/Tax%20API/Certificates/aeat-certificate-upload-guide-extract.md), guide received 27 October 2026; The original version and URL were not supplied. Sections “Obtain provider ID for Spain AEAT”, “Upload certificate” and “Source conflicts and limits” separate finding a provider from uploading a certificate. B2B use and the relationship between connection IDs still need confirmation.

<a id="r4"></a>
**R4 — Certificate types and URLs:** [Original SendInvoice WSDL](../../context/WSDL%20servicios%20web%20-%20PRE_23_11_26/SendInvoice.wsdl), reviewed local test release labelled 23 November 2026, `wsdl:documentation` access text and `SendInvoiceCertPort` / `SendInvoiceSealPort` addresses. The [manifest](../../assets/regulatory/spain/spfe/source-manifest.json) selects this baseline; [RES-SEI-002 release review](../../context/RES-SEI-002-spain-public-platform-technical-evidence.md#pre-wsdl-and-supporting-evidence-reviewed-23-november-2026) records the missing evidence. Defined URLs do not prove certificate acceptance, permission to act for a business, or working software.


<a id="r5"></a>
**R5 — Current Spain onboarding and usage contract:** [Spain API](https://github.com/Sage/ds-eInvoicing/blob/e3bdd91c359664fae97610a160259d3f423b3c2d/doc/spain-einvoicing.api.yaml), OpenAPI version 1.0.0, reviewed 1 December 2026 at branch commit `e3bdd91c359664fae97610a160259d3f423b3c2d`; `Post-Spain-AccessPoint-Address`, `Put-Spain-AccessPoint-Address`, `AccessPointAddressExtendedAttributes` and `AccessPointAddressMutableAttributes`. Documents separate registrations for the same NIF across access points, reuse of an existing Connections Service reference, and updates to dates/usage while retaining that reference. The explicit usage enum remains SEND/EREPORTING; a full receiving/both mapping is not established. Does not decide ERP business/dataset relationships, certificate-selection policy, customer provider-account steps, offboarding or runtime availability.

<a id="r6"></a>
**R6 — Current connected setup list:** [Universal API](https://github.com/Sage/ds-eInvoicing/blob/e3bdd91c359664fae97610a160259d3f423b3c2d/doc/eInvoicingApi.yaml), version 1.0.0 at the same reviewed commit; `Get-Dataset-Addresses`, `DatasetAddressesResponse`, `Post-AccessPoint-Address` and `Put-AccessPoint-Address`. The list contains connected addresses only; pending/failed attempts are excluded. Separate registrations and scoped usage/date updates are documented. This evidence answers the directory behaviour, not every permission or business-readiness condition.

<a id="r7"></a>
**R7 — Onboarding outcome notifications:** [External webhooks](https://github.com/Sage/ds-eInvoicing/blob/e3bdd91c359664fae97610a160259d3f423b3c2d/doc/webhooks-einvoicing-external.yaml), version 1.0.0 at the same reviewed commit; Overview, `AccessPointAddressEventData` and `accesspointaddress.completed`/`accesspointaddress.updated`. Connector-originated notifications may contain provider failures; the Universal API does not store those failures. Optional notifications do not replace the connected-state read. Customer follow-up ownership is not defined here.


<a id="r8"></a>
**R8 — Same NIF across datasets on one platform:** [José's Teams question](https://teams.microsoft.com/l/message/19%3A00d91d7cd4214c39b134bcfa3b18ed6b%40thread.v2/1796116093530?context=%7B%22contextType%22%3A%22chat%22%7D), e-invoicing Spain requirements-analysis chat, José Martinez Fuentes, 1 December 2026 at 09:08 UTC; [usage clarification](https://teams.microsoft.com/l/message/19%3A00d91d7cd4214c39b134bcfa3b18ed6b%40thread.v2/1796116678728?context=%7B%22contextType%22%3A%22chat%22%7D), 09:18 UTC. Asks whether NIF uniqueness applies across datasets on the same access point, using separate sending and receiving datasets as the example. This is a question, not approval or a confirmed provider rule. It extends Q31.1. For this meeting, S09 gives the question its own card alongside the original eight scenarios. It does not reopen the documented same-dataset/multiple-platform case or change the eight scenario IDs in SPEC038.


<a id="r9"></a>
**R9 — B2B Router API access:** [Official API introduction](https://docs.b2brouter.net/en/developers/start-using-our-api/introduction/), page updated 6 October 2026, rechecked 1 December 2026; Authentication and Standard keys/restricted keys. Establishes `X-B2B-API-Key` for calls into B2B Router. Does not establish certificate API access, Sage credential provisioning or the selected Spain service contract.

<a id="r10"></a>
**R10 — Banqup API access:** [Choose your integration](https://docs.btx.banqup.com/docs/api-guides/getting-started/choose-integration), sections A/B, and [API authentication](https://docs.btx.banqup.com/docs/api-guides/api-fundamentals/api-authentication), Authentication/Authorization; public guides, no explicit contract version, rechecked 1 December 2026. Establish OAuth Client Credentials and Authorization Code options and bearer-token access. Sage flow, resource grants and Spain service entitlement remain to select or qualify.

<a id="r11"></a>
**R11 — ZeroComa public API description:** [Developer page](https://www.zerocoma.com/soluciones-transformacion-digital/factura-electronica-para-desarrolladores/), token authentication, Swagger and documentation FAQ; undated, rechecked 1 December 2026. States token-based access and offers documentation/Swagger. No public full endpoint contract was located in this check. Entra ID/SAML2's role and the selected service's token mechanics remain unconfirmed; this is not evidence that no API exists.

<a id="r12"></a>
**R12 — SERES public evidence and limit:** [e-Factura](https://www.groupseres.com/e-factura), ERP/API integration section, and [customer area](https://www.groupseres.com/area-cliente); undated pages, rechecked 1 December 2026. Confirm public integration claims and customer-facing access resources. No selected e-invoicing API authentication contract was found in the reviewed public sources. Portal login or signing certificates do not establish API authentication. The similarly named SEDIPUALB@ municipal-registry API is excluded.
