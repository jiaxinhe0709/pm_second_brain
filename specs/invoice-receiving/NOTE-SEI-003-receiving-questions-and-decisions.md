---
id: NOTE-SEI-003
title: Receiving questions and decisions
type: note
status: draft
owner: Jiaxin He
created: 2026-11-20
updated: 2026-12-04
related:
  - NOTE-SEI-001
  - NOTE-SEI-002
  - NOTE-SEI-006
  - NOTE-SEI-007
  - SPEC-SEI-008
  - SPEC-SEI-025
  - SPEC-SEI-026
  - SPEC-SEI-027
  - SPEC-SEI-029
  - RES-SEI-002
confluence:
  publish: false
  page_id: ""
---

# Receiving questions and decisions

Use the receiving cards below for the business discussion. The existing register retains the 20 November requirements and 23 November original/copy clarification, with their question IDs and decision states. ERP means the customer's business software. SPFE is Spain's public e-invoicing platform. [SPEC026](SPEC-SEI-026-invoice-retrieval-logical-feature-specification.md#copy-only-engineering-behaviour) owns the required behaviour; [SPEC027](SPEC-SEI-027-invoice-retrieval-sequence-and-reuse-assessment.md#4-open-engineering-decisions) owns engineering qualification. Recording a question or answer does not approve a design or prove implementation readiness.

<a id="exchange-discussion-groups"></a>

## Exchange e-invoice parent card

Open [NOTE-SEI-006 — Exchange e-invoice end-to-end review](../NOTE-SEI-006-exchange-e-invoice-review.md) for the shared objective, four routes, agenda and links to all three child cards. This receiving card owns R01–R09 and the question register below.

<a id="receiving-deep-dive-agenda"></a>

## Receiving deep dive — scenarios, gaps and questions

**Objective:** Agree how an authorised business obtains incoming invoices, accesses their files and receives each eligible invoice once in its ERP. Viewing, downloading, ERP receipt and buyer acceptance are separate outcomes. Use the [SPEC025 workflow](SPEC-SEI-025-invoice-retrieval-solution-summary.md#4-end-to-end-workflow) alongside the cards.

**Suggested order:** Start with R01, then prioritise R02–R04 from the [2 December receiving follow-up](../onboarding-and-connectivity/NOTE-SEI-001-onboarding-questions-and-decisions.md#meeting-card-s04). Continue with R05–R09. Examples are fictional. Card labels organise the discussion; existing Q IDs remain the detailed register references.

<a id="receiving-card-r01"></a>

### R01 — Receive invoices while nobody is signed in

**Business situation**

Alba Retail has completed receiving setup. Supplier invoices arrive overnight. After an outage, Alba needs the invoices missed during the interruption.

**Still to agree**

- When does first collection start, and how much earlier history must it include?
- What collection frequency and customer refresh controls are needed? How does the customer see the last successful collection and any gap?
- After an outage, what confirms that the missing period has been recovered?

**Already defined**

Automatic public collection and recovery of missed items are required in [SPEC026 scenarios](SPEC-SEI-026-invoice-retrieval-logical-feature-specification.md#2-scenarios-and-observable-outcomes). A failed collection is not an empty successful result. Each private provider's transfer method still needs confirmation. The effective time for adding receiving remains an [onboarding S05 question](../onboarding-and-connectivity/NOTE-SEI-001-onboarding-questions-and-decisions.md#meeting-card-s05).

**ERP references:** SUPPLIER INVOICE RECEIPT SIR.1.1–1.4 / SIR.2.1–2.5 in the [saved use-case review](../../outputs/erp-domain-services-b814540b/erp-use-cases-concise-domain-service-mapping.csv). These cases do not settle collection frequency or history coverage.

<a id="receiving-card-r02"></a>

### R02 — The same invoice arrives through several platforms

**Business situation**

Delta Manufacturing receives INV-DEMO-002 through Provider A and SPFE. The original may arrive first, the copy may arrive first, or the same source may send an item again.

**Still to agree**

- Which receiving-platform combinations are permitted? Onboarding S04 owns that setup decision.
- What evidence proves that two arrivals represent the same invoice? What happens when the content differs?
- Can we demonstrate original-first, copy-first, repeated-original and simultaneous-arrival cases without creating a second ERP invoice?

**Already defined**

[Q14.1](#q14-1) owns duplicate and conflict questions. [Q14.2](#q14-2) owns file-role evidence. Keep each arrival's source and role. A corrective invoice must not be discarded merely because it refers to an earlier invoice. The [2 December outcome](../onboarding-and-connectivity/NOTE-SEI-001-onboarding-questions-and-decisions.md#meeting-card-s04) confirms the one-business-invoice goal; matching and permitted source combinations remain open.

<a id="receiving-card-r03"></a>

### R03 — Only the public copy is available

**Business situation**

Cobre Supplies can access a faithful copy in SPFE. Sage does not yet hold the original from its private receiving provider. The original arrives later.

**Still to agree**

- Did the 2 December proposal to use the original when available and the copy otherwise mean customer file access or automatic ERP intake?
- Confirm whether the selected copy-access policy remains the intended product rule. If a change is requested, what evidence and PRD decision are needed?
- What tells the customer that the original is still pending? When it arrives, how do we retain the same invoice and its history?

**Already defined**

[Q14.3](#q14-3) records permitted authorised copy view/download and automatic ERP intake pending the original and required checks. The [2 December clarification](../onboarding-and-connectivity/NOTE-SEI-001-onboarding-questions-and-decisions.md#meeting-outcomes-2026-12-02) did not replace that policy. Buyer-action eligibility belongs to [Q14.4](#q14-4) and the lifecycle discussion.

<a id="receiving-card-r04"></a>

### R04 — The original cannot be retrieved

**Business situation**

Encina Services sees an invoice reference or copy, but its private-provider access has expired. In another case, access works but the provider cannot return the original.

**Still to agree**

- Which checks distinguish an access problem, provider outage, missing file and uncertain delivery?
- Which authorised alternative sources can be used? Who investigates, and when does the customer need to act?
- After access is restored, how does collection resume without missing or repeating invoices?

**Already defined**

[Q14.5](#q14-5) owns original recovery. Missing access does not prove that the invoice was never delivered. Check recipient setup and the receiving provider before asking the sender to investigate unresolved delivery. Use [onboarding S05](../onboarding-and-connectivity/NOTE-SEI-001-onboarding-questions-and-decisions.md#meeting-card-s05) for the unresolved automatic-retrieval certificate and expiry rules.

<a id="receiving-card-r05"></a>

### R05 — The received file cannot yet be processed

**Business situation**

Faro Wholesale receives an unsupported format or a file that fails checks. In a separate case, saving the original fails before conversion can start.

**Still to agree**

- Which received formats and profiles are supported for the selected release and provider?
- What does the customer see when a file is invalid, unsupported or still being checked? Who corrects the issue?
- What work must wait if saving the original fails? Which safe file access remains available after a later processing failure?

**Already defined / solution qualification**

[Q16.1](#q16-1) owns preservation before conversion. [SPEC026 RCV-05/06](SPEC-SEI-026-invoice-retrieval-logical-feature-specification.md#32-receiving-handoff) currently limits conversion to Phase 3 non-UBL-2.5 input; other formats in Phases 1–2 remain pending for format resolution. Assess existing DTS, Sage's Document Transformation Service, first for that conversion scope. Its actual build, accepted formats, Spain mappings and operations still need evidence. This is a reuse candidate, not proof of working support. Keep Spain rules separate from shared processing.

<a id="receiving-card-r06"></a>

### R06 — The ERP does not confirm receipt

**Business situation**

Horizonte Design's invoice passes receiving checks. Its ERP is unavailable, or it creates the invoice but the confirmation is lost.

**Still to agree**

- What does the ERP receive, and what exactly confirms successful handoff?
- How does each ERP recover a missed notification or uncertain response without creating another invoice?
- If an ERP import or posting step fails after handoff, what result and next action does the customer see?

**Already defined**

Use [Q14.1](#q14-1) for duplicate prevention and [SPEC026 receiving handoff](SPEC-SEI-026-invoice-retrieval-logical-feature-specification.md#32-receiving-handoff) for confirmation and recovery. The [Sage Active/X3 question in NOTE-SEI-002 Q20.2](../invoice-sending/NOTE-SEI-002-sending-questions-and-decisions.md#q20-2) still needs receiving applicability confirmed. Source retrieval success does not establish ERP receipt or posting.

**ERP references:** SUPPLIER INVOICE LIFECYCLE SIL.6–8 / SIL.19–21 contain import and local accounting cases. Confirm the handoff boundary with each ERP; these rows do not prove an implemented delivery contract.

<a id="receiving-card-r07"></a>

### R07 — An accountant or another product receives for the same business

**Business situation**

An accountant manages Alba and Cobre. Alba also uses different products for sending and receiving, with separate datasets for the same business.

**Still to agree**

- Which product or dataset is permitted to receive each invoice? Is delivery to several authorised products required?
- How do we keep client permissions, invoices and recovery work separate?
- If a receiving connection or target ERP changes, where do late invoices go, and who retains historical access?

**Already defined**

[Onboarding S09](../onboarding-and-connectivity/NOTE-SEI-001-onboarding-questions-and-decisions.md#meeting-card-s09) owns permitted dataset arrangements. Receiving must use the qualified mapping and hold an unclear target, as defined in [SPEC026 setup context](SPEC-SEI-026-invoice-retrieval-logical-feature-specification.md#retrieval-setup-context). Preventing repeated delivery to one ERP does not decide whether several products may receive authorised deliveries.

<a id="receiving-card-r08"></a>

### R08 — View an invoice and download a saved file

**Business situation**

Lucía opens the received-invoice list, selects an invoice and chooses a file to download. The provider is temporarily offline, or a previously returned download link has expired.

**Still to agree**

- Which filters, details, file choices and collection-freshness information does each ERP need?
- Can each enabled provider support authorised access to saved files? What happens when a link expires or a saved file is unavailable?
- How does the customer distinguish a copy, original and generated readable file?

**Already defined**

[SPEC026 View invoice list → Select and open invoice → Download file](SPEC-SEI-026-invoice-retrieval-logical-feature-specification.md#customer-list-open-and-download) owns this journey for sent and received invoices. Download is optional. Saved-content access does not require successful ERP delivery. Opening or downloading an invoice does not accept it.

**ERP references:** SUPPLIER INVOICE RECEIPT SIR.1.5 / SIR.2.6 and SUPPLIER INVOICE LIFECYCLE SIL.1 / SIL.13–14 are related display/download cases; they do not cover every saved-file access condition.

<a id="receiving-card-r09"></a>

### R09 — An invoice already has a business status when it arrives

**Business situation**

Delta receives an invoice or copy after a payment or rejection has already been reported. Its original file may still be missing. Two platforms may show different status evidence.

**Still to agree**

- How are the file and status evidence matched to the same invoice, with their source and time?
- What does the customer see while the sources disagree or status information is incomplete?
- Which lifecycle checks resolve the discrepancy without changing a paid invoice to unpaid merely because original retrieval is pending?

**Already defined**

[Q14.6](#q14-6) owns the receiving/lifecycle evidence question. [SPEC029 status comparison](../invoice-lifecycle/SPEC-SEI-029-invoice-lifecycle-logical-feature-specification.md#general-status-comparison) owns business-state meanings. ERP-sheet age-based status wording needs qualification against that source; do not adopt it as a new automatic transition during receiving.

**Record for each card:** Decision or remaining evidence; accountable owner; target date; affected Q/spec reference. Owners and dates are not assigned by this draft.

<a id="lifecycle-discussion-outline"></a>

## Lifecycle discussion

The separate [Lifecycle child card — NOTE-SEI-007](../invoice-lifecycle/NOTE-SEI-007-lifecycle-questions-and-decisions.md#lifecycle-deep-dive-agenda) now owns the five discussion cases. Use it for business decisions, payment facts and reporting; keep the receiving dependencies in [Q14.4](#q14-4) and [Q14.6](#q14-6).

## Questions and decisions

The entries add detail to [Q14 retrieval](../../work/spain-solution-review-questions.html#q14) and [Q16 original files](../../work/spain-solution-review-questions.html#q16). Those questions keep their IDs and answers.

<!-- receiving-log-table:start -->
| ID and area | Current understanding | Question or decision needed | State | Decision or evidence | Suggested owner and next action | Affected specs or diagrams |
|---|---|---|---|---|---|---|
| <a id="q14-1"></a>Q14.1 — Avoid sending the same invoice to the ERP twice | ERP requirement supplied by the user: the Domain Service must check for duplicates before passing retrieved invoices to the ERP. Keep a record of each arrival and its source. | How do we recognise the same invoice arriving again, including a public copy and a private original? How do we distinguish a correction or changed file? What if two copies arrive together, or delivery to the ERP must be retried? | Open | Requirement and Domain Service responsibility supplied on 20 November. SPEC026 proposes related checks. Exact matching rules, reliable delivery and software support still need confirmation. [R1](#r1) | Receiving, API and ERP teams: agree matching, handling of conflicts and delivery rules. Test that retries do not create duplicate ERP records. | SPEC026 RCV-07/08 and RSD-A05/06; SPEC027 RET-G04/07/09; deduplication/ERP handoff sequence. |
| <a id="q14-2"></a>Q14.2 — Identify an original or faithful copy | SPFE can hold either role. Private exchange creates a separately marked faithful copy; public issuance/interconnection needs no additional copy. The copy is not a draft or a file created only after retrieval fails. | What exchange and file-role evidence does each provider supply? Do not classify a file from its platform name alone. | Partly answered | Legal route and copy-role evidence reviewed 23 November. The confirmed Spain public profile uses `cbc:CopyIndicator`; it does not prove invoice matching, receiving readiness or a particular provider implementation. [R3](#r3) [R4](#r4) | Integration/provider and Records: qualify roles, recipient access and matching for each enabled route under RET-G01/04/05/07. | [SPEC025 use cases 1–3](SPEC-SEI-025-invoice-retrieval-solution-summary.md#retrieval-use-cases); [SPEC026 Spain roles](SPEC-SEI-026-invoice-retrieval-logical-feature-specification.md#spain-original-and-faithful-copy-scenarios). |
| <a id="q14-3"></a>Q14.3 — Show the copy while ERP intake waits for the original | Selected product policy permits safe authorised copy view/download and keeps automatic ERP intake pending the original and required checks. Label the file and retrieval state separately. | Reconcile the policy into the canonical PRD and prove later-original handling. Preserve decisions/payment history and prevent a second ERP invoice. | Decision recorded | User product direction recorded in SPEC026 REF-COPY-POLICY on 13 November; clarified for engineering on 23 November. This is an ERP product rule, not a legal ban on every copy-only business action or proof that the feature is built. [R1](#r1) | Product owns PRD alignment. Receiving, Records and ERP owners qualify access, matching and delivery under RET-G04/07/09/10. | [SPEC026 engineering behaviour](SPEC-SEI-026-invoice-retrieval-logical-feature-specification.md#copy-only-engineering-behaviour); [SPEC025 copy-only explanation](SPEC-SEI-025-invoice-retrieval-solution-summary.md#copy-only-access-and-actions). |
| <a id="q14-4"></a>Q14.4 — Approve, reject, post or pay when only the copy is available | View/download permission does not enable buyer commands. Eligibility remains open for each action; the copy label alone is not a general legal prohibition. | Decide approval, commercial rejection, posting and payment separately. What verified invoice data, authority, document evidence and reporting channel does each require? | Open | Reviewed sources distinguish invoice/copy access from status/payment reporting. They do not establish a blanket original-fetch condition for every action. Invoice preservation and VAT evidence have their own rules; faithful-copy equivalence is not established. [R3](#r3) [R6](#r6) | Product/Compliance, Lifecycle and target ERP owners: close each action/evidence decision before enabling the affected command. Reporting must be assessed separately from ERP intake. | [SPEC026 open copy-only actions](SPEC-SEI-026-invoice-retrieval-logical-feature-specification.md#copy-only-actions); [SPEC029 action controls](../invoice-lifecycle/SPEC-SEI-029-invoice-lifecycle-logical-feature-specification.md#4-functional-requirements-and-invariants). |
| <a id="q14-5"></a>Q14.5 — Recover the original and explain who acts next | Sage lacking the original does not prove that it was never issued or delivered. Check recipient setup/access and the receiving provider before unresolved delivery is escalated to the sender. | Which independently authorised sources, recovery triggers and provider checks are supported? A copy does not prove current platform/account readiness. | Partly answered | Recovery explanation reviewed 23 November. Sender confirmation does not turn a copy into an original or supply missing bytes. Ask for the destination or existing original if needed. Retrieval failure alone does not require cancellation or correction. Source combinations and retry limits remain unqualified. [R1](#r1) [R4](#r4) [R5](#r5) | Integration/Identity and Receiving: qualify recovery and show reason, attempted source, next action and owner. Customer restores setup/access; receiving provider investigates delivery; sender helps if unresolved. | [SPEC026 original retrieval](SPEC-SEI-026-invoice-retrieval-logical-feature-specification.md#original-file-retrieval); [SPEC025 all 11 use cases](SPEC-SEI-025-invoice-retrieval-solution-summary.md#retrieval-use-cases). |
| <a id="q14-6"></a>Q14.6 — Keep one invoice lifecycle and separate file/report results | An original and matched copy represent one business invoice, not two payable invoices. SPFE can hold payment/rejection information for an invoice represented by a copy. Show business status separately from original retrieval and communication results. | How are current status evidence, source/time and the invoice identity matched? Do not assume a downloaded file has the latest status or that platforms synchronise automatically. | Partly answered | Status/reporting evidence reviewed 23 November. A paid invoice may still have original retrieval pending. Copy admission/rejection is a communication result, not buyer acceptance/rejection. Actual file/status matching and action/report support remain open. [R3](#r3) | Lifecycle, Receiving and Records: qualify matching and source evidence, preserve history, prevent duplicate decisions/reports and assess reporting deadlines independently of retrieval. | [SPEC025 status distinction and paid example](SPEC-SEI-025-invoice-retrieval-solution-summary.md#original-faithful-copy-and-status); [SPEC029 status comparison](../invoice-lifecycle/SPEC-SEI-029-invoice-lifecycle-logical-feature-specification.md#general-status-comparison). |
| <a id="q16-1"></a>Q16.1 — Keep the original file before converting it | User requirement: save the exact original before converting it. Link each converted file to its original. Do not replace the original with the converted file. | Who stores the files, who can access them, and how long are they kept? How do we trace each converted file back to its original? Apply this to sending and receiving. What conversion or delivery work must wait if saving the original fails? | Open | SPEC026 and SPEC008 already propose related controls. We still need to confirm working storage, approved retention rules and recovery from backups. [R1](#r1) [R2](#r2) | Records, Receiving, DTS, Sending and Security teams: confirm who saves the original, which rules apply and how files can be recovered. | SPEC026 source capture/conversion; SPEC008; sending preparation; archive-before-transformation sequence. |
<!-- receiving-log-table:end -->

## Related decisions and diagram follow-up

[NOTE-SEI-002 Q20.2](../invoice-sending/NOTE-SEI-002-sending-questions-and-decisions.md#q20-2) records the Sage Active notification and X3 response questions. Confirm whether they apply to receiving, sending or both. Detailed diagrams must retain saving the original before conversion, and duplicate/conflict checks before ERP handoff. Q14.1 and Q16.1 retain the open implementation questions.

The user requested a **diagram copy only**, then asked for the latest drawing in SPEC025 on 23 November. The [combined workflow](../../assets/diagrams/invoice-retrieval-combined-workflow.svg) is now the embedded summary drawing, with its own [Draw.io source](../../assets/diagrams/invoice-retrieval-combined-workflow.drawio) and [PNG](../../assets/diagrams/invoice-retrieval-combined-workflow.png). It combines shared intake, automatic ERP receiving and customer access, with a return to file checks after recovery. The previous summary assets and detailed diagram remain intact. SPEC025 remains the summary document and selected publishing source; no successor document or publication change is required. Displaying this layout does not resolve the open action decisions or prove implementation readiness.

Use the decision states in [NOTE-SEI-001](../onboarding-and-connectivity/NOTE-SEI-001-onboarding-questions-and-decisions.md#evidence-and-decision-handling). Owners and due dates still need agreement. Recording the requirements does not approve the detailed design or change a document's status. Update this table, then run `python3 tools/render_question_logs.py` to update the HTML.

## Source references

<a id="r1"></a>
**R1 — Current receiving draft:** [SPEC026 customer scenarios](SPEC-SEI-026-invoice-retrieval-logical-feature-specification.md#2-scenarios-and-observable-outcomes) and activities RCV-01, RCV-06/07/08. These describe saving originals, conversion, duplicate checks and passing invoices to the ERP. SPEC027 lists the checks needed to prove the software supports them. A label saying “copy” or “original” does not prove two files represent the same invoice.

<a id="r2"></a>
**R2 — File conversion proposal:** [SPEC008 field-preservation controls](../SPEC-SEI-008-spain-ubl-mapper-migration-to-dts-solution-specification.md#spfe-source-contract-binding), draft. Assess DTS, Sage's Document Transformation Service, first. Check its software version, field mappings, country rules, links between original and converted files, and operating support for the selected Spain use. A proposed design does not prove that this is built and working.

<a id="r3"></a>
**R3 — Published Spain exchange, copy and reporting rules:** [RD 238/2026](https://www.boe.es/buscar/doc.php?id=BOE-A-2026-7295), published 31 March 2026, Articles 8(2), 9(5), 11(9), 12(1)–(6); [Order HAC/1028/2026](https://www.boe.es/buscar/doc.php?id=BOE-A-2026-20587), published 5 October 2026, Articles 3(4), 4, 5(5)–(6), 6–11 and Annex I BT-ES-1. Reviewed 23 November 2026. These establish exchange/file roles, copy-admission outcomes, invoice identity, separate status/payment communications and access. They do not prove private-provider implementation, automatic synchronisation or eligibility for every copy-only command. Source IDs ES-RD10 and SPFE-S02 in SPEC025/026 retain the precise bindings.

<a id="r4"></a>
**R4 — AEAT explanation:** [Obligations of participants](https://sede.agenciatributaria.gob.es/Sede/iva/factura-electronica/cuestiones-generales/obligaciones-intervinientes-sistema-factura-electronica.html), page version/date unstated; reviewed 23 November 2026, second obligation and recipient-reporting bullets. Explains the marked copy as information derived from an original that may use another syntax. It does not establish receiving readiness, a provider lookup contract or a universal view/download-only restriction.

<a id="r5"></a>
**R5 — Reviewed technical baseline and limits:** [Source manifest](../../assets/regulatory/spain/spfe/source-manifest.json), `current_wsdl_baseline`, and [RES-SEI-002 release review](../../context/RES-SEI-002-spain-public-platform-technical-evidence.md#pre-wsdl-and-supporting-evidence-reviewed-23-november-2026), reviewed PRE release 23 November 2026. Selected originals: [GetRegisteredInvoice](<../../context/WSDL servicios web - PRE_23_11_26/GetRegisteredInvoice.wsdl>), [GetInvoices](<../../context/WSDL servicios web - PRE_23_11_26/GetInvoices.wsdl>), [DownloadInvoicesByID](<../../context/WSDL servicios web - PRE_23_11_26/DownloadInvoicesByID.wsdl>) and [DownloadInvoicesByLOC](<../../context/WSDL servicios web - PRE_23_11_26/DownloadInvoicesByLOC.wsdl>), named operations, message parts and MIME documentation. These establish transport; opaque attachments do not provide a complete business schema, current provider-readiness field, private-provider access or a working implementation.

<a id="r6"></a>
**R6 — Invoice and VAT evidence limits:** [RD 1619/2012](https://www.boe.es/buscar/act.php?id=BOE-A-2012-14696), consolidated update 31 March 2026, Articles 14, 17, 19–21; [VAT Law 37/1992](https://www.boe.es/buscar/act.php?id=BOE-A-1992-28740#a97), consolidated update 7 October 2026, Article 97(1)–(2). Reviewed 23 November 2026. Original delivery, statutory duplicates, preservation and VAT supporting documents have distinct requirements. Do not infer that an SPFE faithful copy is a statutory duplicate or automatically sufficient accounting/VAT evidence. Compliance must decide the affected use; these provisions do not establish a blanket ban on every buyer action.
