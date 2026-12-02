---
id: STORY-SEI-LIF-009
title: Lifecycle - Retrieve invoice status and history
type: story-draft
status: draft
owner: Jiaxin He
created: 2026-11-30
updated: 2026-11-30
related:
  - STORY-SEI-LIF-001
  - STORY-SEI-LIF-002
  - STORY-SEI-LIF-008
confluence:
  publish: false
  page_id: ""
---

# Lifecycle - Retrieve invoice status and history

## Context

**Draft for review.**

A business needs to know what has happened to an invoice and see the evidence behind its current status. Collect the available public results and retain their history. Show a pending or failed attempt separately from the confirmed business outcome. A cancellation request is not a cancelled invoice, and cancelling a buyer report is not cancelling the invoice.

Do not infer buyer acceptance from elapsed time unless the rule, start event and calendar are verified. The workshop four-day wording does not authorise an automatic acceptance timer.

## Acceptance Criteria

### Scenario 1 - [API contract] Publish collected evidence without a command loop (success)

GIVEN an authorised connector has the matching invoice ID and supplies Idempotency-Key, data.type e-InvoiceStatus, status and operation PUBLISH  
WHEN it calls POST /datasets/{datasetId}/e-invoices/{e-invoiceId}/status in the shared Global API  
THEN the API returns 201 with the new status record data.id  
AND does not trigger another REPORT_STATUS command.

### Scenario 2 - [API contract] Read saved API changes (success)

GIVEN an authorised product supplies a complete valid modifiedAt window of no more than seven days  
WHEN it calls GET /datasets/{datasetId}/e-invoices with that supported filter and follows every links.next  
THEN the API returns its documented 200 pages  
AND the caller reconciles repeated change identities without assuming order or a consistent snapshot.

### Scenario 3 - [API contract] Status request is invalid (failure)

GIVEN the status body omits required status or operation, or supplies an invalid operation value  
WHEN the caller sends POST /datasets/{datasetId}/e-invoices/{e-invoiceId}/status  
THEN the API returns its documented 400 validation response  
AND the request is not treated as successful public reporting.

### Scenario 4 - [Business control] Source refresh cannot complete (failure)

GIVEN public consultation fails or evidence is incomplete  
WHEN Lifecycle cannot obtain a reliable new result  
THEN it retains the last evidenced outcome with its age, gap and owner  
AND a saved-history read is not described as successful new AEAT consultation.

### Scenario 5 - [API contract] Read outcomes and history (success)

GIVEN the caller has dataset permission and the saved invoice exists  
WHEN it calls GET /datasets/{datasetId}/e-invoices/{e-invoiceId}?includeAttachments=false  
THEN the API returns 200 with available currentStatus and history  
AND omits attachments and skips download-URL generation.

### Scenario 6 - [Business control] Later attempt failed (failure)

GIVEN a later history item has operationStatus ERROR  
WHEN the product reads lifecycle progress  
THEN it shows that failed attempt and available error evidence separately  
AND does not erase the earlier successful business fact solely because the new attempt failed.

### Scenario 7 - [Business control] Evidence conflicts or arrives out of order (failure)

GIVEN source meaning, order or identity cannot establish one safe new outcome  
WHEN Lifecycle interprets the evidence  
THEN raw history and the last supported result remain retained for owned review  
AND no winner is guessed from timestamp or array position alone.

### Scenario 8 - [API contract] Caller lacks dataset permission (failure)

GIVEN an authenticated caller lacks permission for the dataset  
WHEN it calls GET /datasets/{datasetId}/e-invoices/{e-invoiceId}  
THEN the API returns 403  
AND returns no protected outcome or history.

### Scenario 9 - [Business control] Proposed timer is not verified (failure)

GIVEN the four-day rule, start event or calendar is unconfirmed  
WHEN Lifecycle evaluates elapsed time  
THEN that proposed timer is not activated  
AND no explicit buyer acceptance or automatic public acceptance report is invented.

### Scenario 10 - [Contract gap] Approved derived rule applies (success)

GIVEN an approved applicable rule and sufficient current evidence establish derived acceptance  
WHEN the rule is evaluated  
THEN the outcome is labelled derived with its evidence and rule version  
AND stays distinct from buyer decisions and public reporting results.

### Scenario 11 - [Business control] Cancellation is requested but not established (alternative)

GIVEN no reliable matching result establishes completed issuer cancellation  
WHEN Lifecycle reads action progress  
THEN request, failure or unknown results stay separate  
AND cancelled is not set from rejection or request acceptance alone.

### Scenario 12 - [Business control] Approved cancellation is confirmed (success)

GIVEN the approved model and exact public evidence establish cancellation  
WHEN Lifecycle records the outcome  
THEN the original document and history remain retained under approved finality rules  
AND a rectifying invoice's later lifecycle stays independent.

## Notes & References

**Local review only. Not approved for Jira publication.**

API contract scenarios describe the pinned feature-branch contract, not verified deployment. Business control scenarios state product requirements; they are not claims of a documented endpoint. Contract gap scenarios require an agreed interface or mapping before implementation.

API examples assume authentication, dataset permission and valid path identifiers. Documented JSON request bodies use application/vnd.api+json. Include Idempotency-Key where required; this alone does not prove a replay guarantee beyond the documented operation.

The product reads saved invoice resources; the connector publishes source evidence through the shared status endpoint. The status mapping, ordering, derived states and public refresh contract are separate qualification work. No four-day timer or derived-acceptance field is established by the API schema. A Sage webhook is not an AEAT webhook.

- [SPEC-SEI-029 - Section 3, LCS-01-03/06; LCS-R08/11, collection versus saved reads](https://confluence.sage.com/pages/viewpage.action?pageId=937965384).
- [SPEC-SEI-030 - Sections 2-3, public query reuse; LIF-G01/02/05](https://confluence.sage.com/pages/viewpage.action?pageId=937965388).
- [SPEC-SEI-041 - Existing history/read calls and Spain mapping limits](https://confluence.sage.com/pages/viewpage.action?pageId=937965396).
- [Shared e-invoicing OpenAPI - commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/eInvoicingApi.yaml).
- [Spain OpenAPI - commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/spain-einvoicing.api.yaml).
- [External webhook contract - commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/webhooks-einvoicing-external.yaml).
LIF-G01: source/country binding. LIF-G02: history and query coverage. LIF-G05: event identity/correlation. The status route is in the shared API. No polling frequency, scheduler-setting API or AEAT webhook is introduced.
The referenced feature branch is contract evidence, not proof of a deployed Spain implementation. Resolve differences with older specs before implementation.
- [SPEC-SEI-029 - Section 4, LCS-R01-03/07/08/14 and draft source mappings](https://confluence.sage.com/pages/viewpage.action?pageId=937965384).
- [SPEC-SEI-030 - Sections 3.1 and 4, source namespaces and LIF-G02/03/05](https://confluence.sage.com/pages/viewpage.action?pageId=937965388).
LIF-G02: exact history schema. LIF-G03: status/actor mappings. LIF-G05: attempt correlation. Older UUID statusCode examples are not this branch's string status contract. Do not import a France workflow or numeric order as the Spain state machine.
- [SPEC-SEI-029 - Proposed Spain invoice states and SD-CANCEL01; four-day verification remains pending](https://confluence.sage.com/pages/viewpage.action?pageId=937965384).
- [SPEC-SEI-030 - Proposed-state qualification extension; LIF-G03/04/07/08](https://confluence.sage.com/pages/viewpage.action?pageId=937965388).
LIF-G03: approved product-state semantics. LIF-G04: public mapping. LIF-G07: authority. LIF-G08: timer verification/enabled scope. No status literal, four-day job or cancellation command is selected by this conditional story.

Source components: STORY-SEI-LIF-001, STORY-SEI-LIF-002, STORY-SEI-LIF-008. These are coverage inputs, not separate delivery stories.

## ERP use cases

CUSTOMER INVOICE LIFECYCLE: CIL.1.1, CIL.1.2, CIL.4.1, CIL.4.2. SUPPLIER INVOICE RECEIPT: SIR.1.1, status slice only. ONBOARDING: ON.8.1, ON.8.2. MODIFYING COMPANY SETTINGS: MCS.8.1, MCS.8.2. Schedule-setting persistence and source-to-product status interpretation remain partial/open coverage; these rows do not define a new configuration endpoint.

CUSTOMER INVOICE LIFECYCLE: CIL.1.5, CIL.1.6, CIL.1.7, CIL.1.8, CIL.4.5, CIL.4.6, CIL.4.7, CIL.4.8. SUPPLIER INVOICE RECEIPT: SIR.1.5, SIR.1.8, SIR.1.9, SIR.1.10, SIR.1.11. These are evidence/view mappings, not approval of every outgoing command. Repeated rejection wording and product-specific labels in the source need ERP review.

CUSTOMER INVOICE LIFECYCLE: CIL.1.3, CIL.1.4, CIL.4.3, CIL.4.4. SUPPLIER INVOICE RECEIPT: SIR.1.6, SIR.1.7. These include four-day wording that is not approved timer evidence. Keep the cases pending joint ERP/Compliance review rather than silently implementing an assumption.
