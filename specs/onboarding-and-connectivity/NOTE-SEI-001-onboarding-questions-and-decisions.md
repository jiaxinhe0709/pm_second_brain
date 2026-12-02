---
id: NOTE-SEI-001
title: Onboarding questions and decisions
type: note
status: draft
owner: Jiaxin He
created: 2026-11-18
updated: 2026-12-02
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

This note contains the business discussion cards, the original question register and the meeting outcomes from 2 December 2026. The register retains its IDs and distinguishes answered parts from remaining questions. Recording a discussion does not approve an API contract or prove that the software is ready.

ERP means the customer's business software. NIF is the Spanish tax identifier. SPFE is Spain's public e-invoicing platform. The table is the source for these questions. [SPEC-SEI-039 GAP-01–08](SPEC-SEI-039-customer-onboarding-and-connectivity-sequence-and-reuse-assessment.md#2-open-engineering-decisions) lists the technical checks still needed. The [shared glossary](../../context/GLO-SEI-001-e-invoicing-terminology.md) explains other terms. This log keeps the original note's ID, NOTE-SEI-001.

<a id="meeting-outcomes-2026-12-02"></a>

## Meeting outcomes — 2 December 2026

Source: [R13](#r13). Times below are elapsed recording times. The affected cards contain the detailed outcome and remaining question.

- **Agreed initial private-provider scope:** the customer contracts and registers with the provider outside the Sage application. Sage then connects the existing business account. See [S03](#meeting-card-s03), 12:07–14:44.
- **Authentication working direction:** distinguish Sage's access to the provider from credentials the provider needs to act for the customer. Extra customer inputs remain provider-specific. Connections Service was confirmed as the intended place for required credentials; exact provider support remains unverified. See [S03](#meeting-card-s03), 3:32–10:46 and 14:52–15:18.
- **Sending direction confirmed:** several sending platforms can be configured; select one route for each invoice. Receiving through several platforms needs further validation. See [S04](#meeting-card-s04), 16:34–25:35.
- **Dataset case retained:** one Sage 50 setup uses the same dataset for sending and receiving. Different products or installations can require several datasets for the same business. The permitted combinations and access rules remain open. See [S09](#meeting-card-s09), 25:40–29:46.
- **Still unanswered:** when a usage change becomes effective ([S05](#meeting-card-s05), 15:22–16:34). Certificate-choice and expiry rules under S05, and unsupported-provider handling under [S08](#meeting-card-s08), were not resolved in this meeting.

**Receiving policy to reconcile:** Ronald proposed using the original when available and the copy otherwise (21:10–24:41). The discussion did not settle whether this means file access or automatic ERP intake. [SPEC026 — Copy-only behaviour](../invoice-receiving/SPEC-SEI-026-invoice-retrieval-logical-feature-specification.md#copy-only-engineering-behaviour) permits labelled copy access but keeps automatic ERP intake pending until the original passes checks. Record the meeting proposal for clarification; it does not replace that selected policy. The remaining receiving checks are under S04.

**Follow-up:** prepare sending and receiving sessions, with receiving last (30:06–31:04). Named action owners and firm due dates were not assigned. Owner suggestions in the register are not meeting assignments.

<a id="onboarding-deep-dive-agenda"></a>

## Onboarding deep dive — scenarios, cases and ERP requirements

**Objective:** Explain the onboarding situations and resolve the remaining business decisions. There are nine cards: the original eight scenarios and José's dataset question, S09. Private-provider authentication is part of S03, not a separate business scenario.

**Follow-up order:** Discuss the remaining gaps in S09, S03, S05, S04 and S08 first. Keep S01, S02, S06 and S07 as reference examples. S04 now includes the receiving questions raised on 2 December. The ERP Excel describes the current and next steps; do not repeat them here. A requirement listed in the Excel is not proof of a completed solution.

**References:** [ERP use-case sheet](../../outputs/erp-domain-services-b814540b/erp-use-cases-concise-domain-service-mapping.csv): ON = ONBOARDING; MCS = MODIFYING COMPANY SETTINGS. Match by epic and ID because other epics reuse MCS IDs. Names and IDs below are fictional; `NIF-DEMO-*` values are labels, not valid tax identifiers. Use the existing [SPEC037 — Customer journey](SPEC-SEI-037-customer-onboarding-and-connectivity-solution-summary.md#6-end-to-end-workflow) and [SPEC038 — Logical workflow](SPEC-SEI-038-customer-onboarding-and-connectivity-logical-feature-specification.md#onboarding-process) alongside the cards.

**Discuss first — remaining business decisions and solution gaps**

<a id="meeting-card-s09"></a>

### S09 — One business wants separate datasets for sending and receiving

**Business situation**

Alba Retail uses one product to send invoices and another product to receive them. Each product has its own dataset. Both datasets would use the same business NIF on Provider A. An accountant and client using different products is another example.

Example: `DS-001-SEND` and `DS-001-RECEIVE`, both for `NIF-DEMO-01`.

**Still to agree**

Which combinations of products, datasets and sending/receiving roles are allowed on the same platform? How do we keep each dataset's access and responsibilities clear? See [Q31.1](#q31-1).

**Already defined**

On 2 December, Nestor confirmed that a single Sage 50 setup uses the same dataset for sending and receiving. Sharon raised the accountant/client case; Ronald and José retained the multiple-product or installation case. Several datasets for the same business therefore remain in scope. The suggested registration key was a proposal, not an agreed schema. [R13](#r13), 25:40–29:46. The current API's registration rules do not settle the business policy across datasets. [R5](#r5).

**ERP spec references:** ON.1.1 / ON.2.1; MCS.5.1 / MCS.6.1 are related references only. There is no exact ERP case for this arrangement.

**Record:** Partly answered. Confirm the permitted arrangements and access rules; owner and due date not assigned.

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

**2 December scope decision:** Ronald proposed, and the room and Xavier agreed, that initial private-provider onboarding starts with an existing provider account. Contracting and provider registration take place outside the Sage application. Sage links the account after confirming that the provider recognises the selected business. [R13](#r13), 12:07–14:44.

**Authentication working direction:** Sage and the provider agree how their systems identify each other. Request a customer certificate or other customer information only for a confirmed provider requirement. A certificate used by the provider for the customer's actions has a different purpose from identifying Sage. Ronald reported a possible B2B Router certificate-upload need; this does not replace the documented API-key method above. José confirmed Connections Service for required credentials, including a Sage or customer certificate where applicable. Provider requirements, supported operations and exact input fields still need evidence. [R13](#r13), 3:32–10:46 and 14:52–15:18.

The Excel lists the required setup and error cases. [SPEC038 ONB-05](SPEC-SEI-038-customer-onboarding-and-connectivity-logical-feature-specification.md#67-onb-05-configure-private-choice) defines the account-linking journey. The complete access-setup solution still needs provider-specific evidence under [SPEC039 GAP-06/08](SPEC-SEI-039-customer-onboarding-and-connectivity-sequence-and-reuse-assessment.md#gap-06). Confirm who connects to whose API before choosing the customer inputs. Detailed API mechanics stay in the [provider assessment](../../research/private-platform-integration/02-platform-api-assessment.md#1-certificate-and-credential-management).

First Sage setup is illustrated under S01; later changes belong under S05; investigation ownership belongs under S08. Check [Q08.1](#q08-1) / [Q08.2](#q08-2) before discussing them again.

**ERP spec references:** ON.4.1–ON.4.5; ON.5.1–ON.5.5; ON.6.1–ON.6.5; ON.10.1 / ON.10.2. MCS.3.1 / MCS.3.2 and MCS.4.1 / MCS.4.2 are related change cases. API-key and OAuth journeys need an explicit mapping to the ERP cases; they are not automatically username/password flows.

**Record:** Initial account scope agreed; provider-specific access remains partly answered. Evidence owners and due dates not assigned.

<a id="meeting-card-s05"></a>

### S05 — Change or extend setup that already works in Sage

**Business situation**

Encina Services already sends invoices through Sage and Provider A. It now wants to add receiving. It also wants to know which certificate is used for a user action and for automatic retrieval, when no user is present to choose one.

Example: `DS-005`, `NIF-DEMO-05`, saved certificate reference `CERT-005`.

**Still to agree**

- When does adding receiving become effective? What does the customer see while the change is pending or fails, and how is a difference between Sage and provider settings resolved? This question was raised but not answered. [R13](#r13), 15:22–16:34.
- Can sending and automatic retrieval use different certificates? What must the customer do if the retrieval certificate expires?

These questions can apply to public or private setup. Check recorded answers under [Q06.2](#q06-2)–[Q06.5](#q06-5).

**Already defined**

The Excel lists usage changes, credential changes and their errors, automatic sending, retrieval and polling settings. Usage editing is documented in [R5](#r5). Keep independent sending available while added receiving is incomplete. Do not repeat initial private-provider authentication here; S03 owns that discussion.

**ERP spec references:** MCS.1.1 / MCS.1.2; MCS.3.1 / MCS.3.2; MCS.4.1 / MCS.4.2; MCS.5.1 / MCS.6.1; ON.7.1; ON.8.1 / ON.8.2; MCS.8.1 / MCS.8.2. Per-action certificate choice and separate retrieval-certificate selection have no exact ERP row.

**Record:** Usage timing remains open. Certificate-choice and expiry rules were not resolved on 2 December; owner and due date not assigned.

<a id="meeting-card-s04"></a>

### S04 — Send through one platform and receive through another

**Business situation**

Delta Manufacturing sends through Provider A and adds SPFE for receiving. Private sending works while public receiving setup is incomplete. If Delta later receives through Provider A as well, the same invoice may arrive from more than one source.

Example: both setups use `DS-004` and `NIF-DEMO-04`.

**Already defined / meeting direction**

Each platform has its own setup result. Adding one does not replace the other. Preserve independent working setup when another path fails. [R5](#r5); SPEC038 ONB-08/10/11.

José and Ronald confirmed several configured sending platforms with one selected route per invoice. For receiving, the agreed goal was to expose one business invoice to the ERP when it arrives more than once. The matching and source-selection method was not decided. [R13](#r13), 16:34–25:35.

**Still to agree**

- Which combinations of receiving platforms are permitted? Confirm provider and network restrictions; the meeting did not verify them.
- How do we prove that arrivals through different platforms represent the same invoice, preserve their original/copy roles and prevent duplicate ERP intake? Which team owns this check?
- Test original-first, copy-first, repeated originals and conflicting-content examples before selecting the handling rule. Resolve copy-only ERP eligibility against the [policy clarification above](#meeting-outcomes-2026-12-02).

**ERP spec references:** ON.3.1–ON.3.5; the applicable ON.4.1–ON.4.5 / ON.5.1–ON.5.5 / ON.6.1–ON.6.5 path; ON.9.2 / ON.10.1. The combined-platform case and arrivals through several receiving platforms have no dedicated ERP row.

**Record:** Sending direction confirmed; receiving combinations and duplicate handling need evidence. Owner and due date not assigned.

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

Example: `DS-001`, `NIF-DEMO-01`; provider account `ACCOUNT-A-001`, established outside Sage if a private provider is selected.

**Already defined**

Review the selected business and complete the required setup. For the initial private-provider scope, complete contracting and provider registration outside the Sage application first; see the [S03 scope decision](#meeting-card-s03). Starting platform use is a separate confirmation. Provider-specific access gaps are discussed once under S03; the multiple-dataset case is S09.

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

This register preserves the original question IDs. Q31.1, Q08.1 and Q08.2 include the partial answers from 2 December. Other states are unchanged; that meeting did not resolve them. Use the cards above to avoid repeating an answered part.

The entries add detail to [Q31 business mapping](../../work/spain-solution-review-questions.html#q31), [Q06 certificates](../../work/spain-solution-review-questions.html#q06) and [Q08 setup checks](../../work/spain-solution-review-questions.html#q08). Those questions keep their IDs and answers. [Q29 accountant batches](../../work/spain-solution-review-questions.html#q29) and [Q32 pre-registration](../../work/spain-solution-review-questions.html#q32) remain open in the workshop list.

<!-- onboarding-log-table:start -->
| ID and area | Current understanding | Question or decision needed | State | Decision or evidence | Suggested owner and next action | Affected specs or diagrams |
|---|---|---|---|---|---|---|
| <a id="q31-1"></a>Q31.1 — Company and dataset | A single Sage 50 setup uses one dataset for sending and receiving. Different products or installations can require several datasets for the same business NIF. | Which dataset/NIF combinations and sending/receiving roles are permitted on the same platform? Confirm access separation and provider constraints. Other company/location relationships also need ERP evidence. | Partly answered | Nestor explained the single Sage 50 case; Sharon raised accountant/client products; Ronald and José retained the multiple-product or installation case. [R13](#r13), 25:40–29:46. This partly answers José's original question, [R8](#r8). A suggested registration key was not an agreed schema. [R5](#r5) establishes API uniqueness scope, not the full business policy. | ERP/Product and Architecture: document the permitted arrangements. Identity and E-Invoice/Provider Integration: verify authority for each dataset and provider constraints. Owner and date not assigned in the meeting. | SPEC038 business identity; SPEC039 GAP-01/02; shared-prerequisites diagram. |
| <a id="q06-1"></a>Q06.1 — Show the customer a list of certificates | Proposal: use certificate management and Connections Service to store and use certificates. The ERP shows the customer a list of certificates they are allowed to use. | Can the existing service return that list and explain what each certificate can be used for? Which checks can it provide so the Domain Service does not repeat them? | Open | The documented provider list is not a list of saved certificates. Support for this business-to-business use still needs checking. [R2](#r2) [R3](#r3) | Certificate and Connections teams: confirm the available API, returned information and supported uses. | SPEC001; SPEC039 GAP-06; SPEC040 §2; shared-prerequisites sequence. |
| <a id="q31-2"></a>Q31.2 — How datasets, NIFs and certificates relate | The business we act for and the certificate we use are separate things. | Can one dataset or NIF use several certificates? Can one certificate be used for several NIFs? We must not assume each dataset has exactly one NIF and one certificate. | Open | These relationships are not agreed. Having a certificate does not prove permission to act for a business. [R1](#r1) | ERP, Identity and Certificate teams: show the allowed relationships and how access to each business stays separate. | SPEC038 prerequisites; SPEC039 GAP-01/02/03/06. |
| <a id="q06-2"></a>Q06.2 — Use a different certificate after setup | Meeting understanding: a customer who sets up with certificate A should later be able to use another certificate, if it is accepted and authorised for the action. | Does the customer replace the saved certificate, keep several certificates, choose one each time, or use a combination? Which changes require the setup checks to run again? | Open | Recorded on 18 November. The meeting point still needs confirmation. | Product and ERP teams: agree the choices with Certificate and E-Invoice teams. Confirm which checks must run again. | SPEC038 ONB-03/10; SPEC039 GAP-06; setup/change sequences. |
| <a id="q06-3"></a>Q06.3 — Save or pass the certificate choice | Proposal: the ERP records the customer choice and passes a certificate reference through the agreed API. It does not pass the private key. | Does the choice change saved settings or apply to one action only? Can an existing API support it? The method and request fields are not agreed; do not assume POST. | Open | The Spain Anti-Fraud Legislation (ES AFL) service documents selection using `Connection-Id`. That does not confirm the same API works for B2B e-invoicing. [R2](#r2) [R3](#r3) | API, Architecture and Connections teams: check the existing API before proposing a change. | SPEC040 §2; SPEC039 GAP-06/07; supported-change sequence. |
| <a id="q06-4"></a>Q06.4 — Choose a certificate when sending | Proposal: the customer chooses a certificate that is accepted and authorised to send for the selected business NIF. | Who checks access to the dataset and NIF, permission to act, and certificate validity when sending starts? Does the customer use a saved default, choose each time, or have both options? | Open | The customer choice does not prove permission. The teams still need to agree who performs each check. [R1](#r1) [R2](#r2) | Product, ERP, Identity, Certificate and Sending teams: agree certificate selection and the checks at sending time. | SPEC038 prerequisites; SPEC001; sending SPEC023/024; sending sequence. |
| <a id="q06-5"></a>Q06.5 — Choose a certificate for automatic retrieval | If invoices are retrieved in the background, the system may need a saved certificate choice. | Can sending and retrieval use different certificates? What should happen if the saved retrieval certificate expires or can no longer be used for that business? | Open | No certificate-choice or recovery rule is agreed for retrieval. | Receiving, Product and Certificate teams: agree the saved choice, checks and recovery steps. | SPEC038 requested functions; receiving SPEC026/027; retrieval sequence. |
| <a id="q06-6"></a>Q06.6 — Choose the public-platform URL | The reviewed SPFE API files give different URLs for an electronic certificate and an electronic seal, a type of certificate used by an organisation. The URL also depends on the environment, such as test or production. | Which service chooses the URL? Changing to another certificate of the same type does not by itself mean the URL must change. | Open | The test-environment SendInvoice file defines separate certificate and seal URLs. This does not prove the software supports them or the caller has permission. [R4](#r4) | Public Integration and Certificate teams: check how certificate type and environment select the URL in the actual software. | SPEC001 CM-SPFE-R01; SPEC011 transport; public integration sequence. |
| <a id="q06-7"></a>Q06.7 — Return the certificate connection ID | The system needs to return and retain a reference that selects the certificate without exposing it. | Is that reference the certificate `Connection-Id`? How does it relate to the dataset and NIF? Is it the same as the E-Invoice platform `connectionId`, linked to it, or separate? | Open | ES AFL documents a certificate connection ID. It does not confirm that this is the E-Invoice platform connection ID. [R2](#r2) [R3](#r3) | Connections and E-Invoice API teams: provide one example from the same environment showing both IDs. | SPEC039 GAP-02/06; SPEC040 §2.3; prerequisite/setup sequences. |
| <a id="q08-1"></a>Q08.1 — Set up an account with a private platform | Initial private-provider onboarding starts with an existing provider account. Contracting and provider registration take place outside the Sage application. Having an account does not itself confirm Sage access. | For each selected provider, how do we confirm the correct business account and requested functions? What customer authorisation is needed, and what happens if linking stops or fails? | Partly answered | Ronald proposed the initial scope; the room and Xavier agreed. Sage links the business after the provider recognises it. [R13](#r13), 12:07–14:44; S03. This settles where initial provider registration takes place. Provider-specific access and completion evidence remain open. | Provider Integration and Product: confirm account recognition, access and recovery with each provider. Named owner and date not assigned in the meeting. | SPEC038 ONB-05; SPEC039 GAP-02/06/08; private-setup diagram. |
| <a id="q08-2"></a>Q08.2 — Extra setup fields for a private platform | Working direction: distinguish Sage-to-provider authentication from credentials needed for customer actions. Collect extra customer inputs only where the provider requires them. Connections Service is intended to hold required credentials. | Which customer inputs and authorisations does each provider require, for what purpose? Which values can be reused? Confirm the provider contract and supported Connections Service operations before finalising fields or diagrams. | Partly answered | Ronald and José described the authentication direction, 3:32–10:46; José confirmed Connections Service in response to Nestor, 14:52–15:18. [R13](#r13). The exact provider requirements and fields remain open. A reported B2B Router customer-certificate use does not establish certificate API authentication. See S03 and [SPEC046 connector assessment](../provider-connectors/SPEC-SEI-046-provider-connector-api-sequences-and-reuse-assessment.md#private-platforms-integrating-as-connectors). | Architecture, Engineering and Provider Integration: obtain each provider contract and confirm inputs, credential purpose and implementation support. Named owner and date not assigned in the meeting. | SPEC038 ONB-05; SPEC039 GAP-02/08; private-setup diagram. |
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


<a id="r13"></a>
**R13 — Onboarding deep-dive meeting, 2 December 2026:** user-supplied transcript, `Spain e-invoicing — Onboarding and connectivity further dive.docx`, recording title ending `20261202_092118-Grabación de la reunión`, duration 31m 04s. Locators are elapsed recording times: authentication and provider-specific inputs, 3:32–10:46; existing-account scope, 12:07–14:44; Connections Service, 14:52–15:18; unanswered usage-change timing, 15:22–16:34; several sending platforms and one route per invoice, 16:34–17:15; receiving combinations, duplicate handling and original/copy proposals, 17:15–25:35; dataset/product relationships, 25:40–29:46; further sessions, 30:06–31:04. Key contributors were Ronald Lozano Manzi, José Martinez Fuentes, Nestor Zarzoso Guillamon, Sharon Logan and Xavier Murciano Rebullida. The transcript supports the attributed discussion and scope decision, not provider-contract verification, an approved matching algorithm or production readiness. Automated transcription contains unclear terms; network-specific restrictions require original provider evidence. The source remains with the supplied attachment; no raw transcript is stored in this repository.
