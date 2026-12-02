---
id: STORY-SEI-LIF-011
title: Lifecycle - Report full effective buyer payment
type: story-draft
status: draft
owner: Jiaxin He
created: 2026-11-30
updated: 2026-11-30
related:
  - STORY-SEI-LIF-004
confluence:
  publish: false
  page_id: ""
---

# Lifecycle - Report full effective buyer payment

## Context

**Draft for review.**

A buyer needs to report that an invoice has been paid in full where the Spain obligation and payment conditions are confirmed. The product reports the full effective payment and returns its confirmed, failed or pending public result. This reports a payment; it does not make the payment or post it in ERP.

Applicability, prepaid exceptions, dates and amounts still need qualification. If a response is lost, recover the same saved report without changing its details, reporting another payment or resending the invoice.

## Acceptance Criteria

### Scenario 1 - [API contract] Accept a qualified full-payment request (success)

GIVEN full-payment eligibility, buyer authority and the Spain mapping are approved and the product supplies the required e-InvoiceStatus body and headers  
WHEN it calls POST /datasets/{datasetId}/e-invoices/{e-invoiceId}/status with the mapped status/statusAttributes and operation REQUEST  
THEN the shared Global API returns 201 with the new status record data.id  
AND that response does not prove the public destination accepted the payment report.

### Scenario 2 - [API contract] Report the accepted payment snapshot (success)

GIVEN the Global API retains the accepted payment statusId and exact status/statusAttributes snapshot  
WHEN it POSTs REPORT_STATUS for that invoice and snapshot to /datasets/{datasetId}/accesspoints/{accessPointId}/commands  
THEN the connector returns 202 for asynchronous acceptance  
AND reports the accepted revision rather than later current invoice data.

### Scenario 3 - [Business control] Only partial or instructed payment is evidenced (failure)

GIVEN payment is only partial or instructed  
WHEN public full-payment eligibility is assessed  
THEN no public PAYMENT report is sent from that evidence  
AND the actual fact and next required action remain visible.

### Scenario 4 - [Business control] Required fact or applicability is unresolved (failure)

GIVEN a required date, prepaid exception or applicable amount/date rule cannot be established  
WHEN public reporting is checked  
THEN only the affected report stays held with its decision owner  
AND missing facts are not guessed or erased.

### Scenario 5 - [Business control] One destination fails after another succeeds (recovery)

GIVEN the payment fact and one destination success are saved  
WHEN another destination fails or has an uncertain result  
THEN only that original reporting attempt is recovered  
AND bank payment, invoice sending and successful reports are not repeated.

### Scenario 6 - [API contract] Retry the same reporting command (recovery)

GIVEN the caller retains the accepted command's key, statusId and snapshot  
WHEN the Global API repeats the commands POST with the same Idempotency-Key and payload  
THEN the connector returns the original acceptance without another queued command  
AND the same statusId and snapshot is acknowledged with 202 without being executed again.

### Scenario 7 - [API contract] Reuse identity with changed reporting data (failure)

GIVEN a command key or immutable reporting statusId was already accepted  
WHEN the Global API reuses it with a changed payload or snapshot at the commands POST  
THEN the connector returns 409  
AND does not execute the changed report as the earlier revision.

### Scenario 8 - [API contract] Read a failed lifecycle attempt (failure)

GIVEN the caller may read an invoice whose history contains operationStatus ERROR  
WHEN it calls GET /datasets/{datasetId}/e-invoices/{e-invoiceId}?includeAttachments=false  
THEN the API returns 200 with available history/error evidence and no attachment generation  
AND the failed attempt remains distinct from the last successful business outcome.

### Scenario 9 - [Business control] Public effect remains unknown (failure)

GIVEN an external report or cancellation may already have taken effect  
WHEN supported evidence cannot resolve its result  
THEN the original attempt remains owned and unresolved  
AND unsafe repetition, replacement or whole-invoice resend is blocked.

## Notes & References

**Local review only. Not approved for Jira publication.**

API contract scenarios describe the pinned feature-branch contract, not verified deployment. Business control scenarios state product requirements; they are not claims of a documented endpoint. Contract gap scenarios require an agreed interface or mapping before implementation.

API examples assume authentication, dataset permission and valid path identifiers. Documented JSON request bodies use application/vnd.api+json. Include Idempotency-Key where required; this alone does not prove a replay guarantee beyond the documented operation.

Full-payment eligibility and the Spain dates, amounts and indicators are business/country rules requiring a qualified mapping. A string status and open statusAttributes do not establish that mapping. The product creates the status record; the Global API sends its immutable snapshot to the connector. Payment reporting is not bank processing or ERP posting.

- [SPEC-SEI-029 - Sections 5.1-5.2, PAYMENT, prepaid exception and LCS-SPFE-R05/06](https://confluence.sage.com/pages/viewpage.action?pageId=937965384).
- [SPEC-SEI-030 - Mapping/rule qualification and LIF-G03/04/07/08](https://confluence.sage.com/pages/viewpage.action?pageId=937965388).
- [SPEC-SEI-041 - Proposed payment field mapping and unresolved action bindings](https://confluence.sage.com/pages/viewpage.action?pageId=937965396).
- [Shared e-invoicing OpenAPI - commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/eInvoicingApi.yaml).
- [Spain OpenAPI - commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/spain-einvoicing.api.yaml).
LIF-G03: payment action semantics. LIF-G04: typed inputs/executable mapping. LIF-G07: actor/historical destination. LIF-G08: applicability, calendar and prepaid exception. No France payment UUID or unapproved spfe property namespace is copied into the branch.
The referenced feature branch is contract evidence, not proof of a deployed Spain implementation. Resolve differences with older specs before implementation.
- [SPEC-SEI-029 - LCS-R06/07/14 and LCS-A26/27, separate transition outcomes](https://confluence.sage.com/pages/viewpage.action?pageId=937965384).
- [SPEC-SEI-030 - Section 2.3 and LIF-G02/05/06, recovery evidence](https://confluence.sage.com/pages/viewpage.action?pageId=937965388).
- [SPEC-SEI-041 - Errors and safe follow-up; exact attempt fields to confirm](https://confluence.sage.com/pages/viewpage.action?pageId=937965396).
- [External webhook contract - commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/webhooks-einvoicing-external.yaml).
LIF-G02: correct attempt/history contract. LIF-G05: event security and correlation. LIF-G06: end-to-end repeat/reconciliation evidence. Command deduplication does not establish every external SPFE effect or a status-POST replay guarantee.

Source components: STORY-SEI-LIF-004. These are coverage inputs, not separate delivery stories.
Shared control references: STORY-SEI-LIF-006. Their applicable scenarios are included above.

## ERP use cases

SUPPLIER INVOICE LIFECYCLE: SIL.4.1, SIL.4.2, SIL.4.3, SIL.4.4; SIL.11.1, SIL.11.2, SIL.11.3, SIL.11.4. Public reporting only, before or after ERP import. Payment execution, posting and reconciliation inside the ERP are excluded.

CUSTOMER INVOICE LIFECYCLE: CIL.1.2, CIL.4.2, supporting recovery cases. Report-specific errors are mapped in LIF03-05. Certificate restoration remains Onboarding work; no whole-invoice resend follows from these mappings.
