---
id: STORY-SEI-LIF-010
title: Lifecycle - Report an authorised buyer rejection
type: story-draft
status: draft
owner: Jiaxin He
created: 2026-11-30
updated: 2026-11-30
related:
  - STORY-SEI-LIF-003
  - STORY-SEI-LIF-006
confluence:
  publish: false
  page_id: ""
---

# Lifecycle - Report an authorised buyer rejection

## Context

**Draft for review.**

A buyer needs to report that it rejects an invoice where the Spain obligation and the caller's authority are confirmed. The product sends the rejection report and shows whether the public result is confirmed, failed or pending. Acknowledging the request does not mean that the public platform accepted the report.

If the result is uncertain, recover the same report without creating another rejection or resending the invoice. Keep the saved report details unchanged during recovery. Recording an observation must not send the report again.

## Acceptance Criteria

### Scenario 1 - [API contract] Accept an eligible rejection request (success)

GIVEN buyer authority and the Spain rejection mapping are approved, and the product supplies the required headers, data.type e-InvoiceStatus, mapped status/statusAttributes and operation REQUEST  
WHEN it calls POST /datasets/{datasetId}/e-invoices/{e-invoiceId}/status  
THEN the shared Global API returns 201 with the new immutable status record data.id  
AND that response does not claim that public reporting completed.

### Scenario 2 - [API contract] Command the exact accepted revision (success)

GIVEN the Global API retains the accepted rejection statusId and exact status/statusAttributes snapshot  
WHEN it POSTs a ConnectorCommand with commandType REPORT_STATUS, eInvoiceId and that snapshot in extendedAttributes to /datasets/{datasetId}/accesspoints/{accessPointId}/commands  
THEN the connector returns 202 for asynchronous acceptance  
AND processes the accepted revision rather than reading a later current invoice status.

### Scenario 3 - [Business control] Required facts or public eligibility are missing (failure)

GIVEN rejection date, reason, buyer authority, public invoice presence or the action mapping is unconfirmed  
WHEN reporting eligibility is checked  
THEN the affected report is held or rejected before dispatch with the missing fact and owner  
AND a valid business decision is not erased or converted into invoice cancellation.

### Scenario 4 - [Business control] Report conflicts with an earlier payment (failure)

GIVEN an active payment communication conflicts with the requested rejection  
WHEN public reporting is assessed  
THEN the applicable correction/original-result check runs first  
AND no incompatible second report is blindly sent.

### Scenario 5 - [API contract] Retry the same reporting command (recovery)

GIVEN the connector accepted a reporting command and the caller retains its key, statusId and snapshot  
WHEN the Global API repeats the commands POST with the same Idempotency-Key and payload  
THEN the connector returns the original acceptance without enqueueing another command  
AND repeating the same statusId and snapshot is acknowledged with 202 without executing it again.

### Scenario 6 - [API contract] Reuse identity with changed reporting data (failure)

GIVEN a command key or immutable reporting statusId has already been accepted  
WHEN the Global API reuses that key with a changed payload or that statusId with a changed snapshot at the commands POST  
THEN the connector returns 409  
AND does not execute the changed report as the earlier revision.

### Scenario 7 - [API contract] Read a failed lifecycle attempt (failure)

GIVEN a saved history item records operationStatus ERROR and the product may read that invoice  
WHEN it calls GET /datasets/{datasetId}/e-invoices/{e-invoiceId}?includeAttachments=false  
THEN the API returns 200 with available history/error information and no attachment generation  
AND the caller keeps the failed attempt distinct from the last successful invoice outcome.

### Scenario 8 - [Business control] Public effect remains unknown (failure)

GIVEN an external report or cancellation may already have taken effect  
WHEN supported evidence cannot resolve its result  
THEN the original attempt remains owned and unresolved  
AND unsafe repetition, replacement or whole-invoice resend is blocked.

## Notes & References

**Local review only. Not approved for Jira publication.**

API contract scenarios describe the pinned feature-branch contract, not verified deployment. Business control scenarios state product requirements; they are not claims of a documented endpoint. Contract gap scenarios require an agreed interface or mapping before implementation.

API examples assume authentication, dataset permission and valid path identifiers. Documented JSON request bodies use application/vnd.api+json. Include Idempotency-Key where required; this alone does not prove a replay guarantee beyond the documented operation.

There are two contracts: the product POSTs an e-InvoiceStatus to the shared Global API, and the Global API POSTs REPORT_STATUS to the Spain connector. The schema accepts a string status and open statusAttributes; it does not supply a typed Spain rejection date/reason mapping. Those values and public eligibility must be approved before enabling the action. Preserve each immutable statusId and accepted snapshot. Idempotency-Key replay for commands is not the same as a complete status-POST replay guarantee.

- [SPEC-SEI-029 - Section 5.2, REJECTION; LCS-R04-06/12/13 and LCS-SPFE-R05/06](https://confluence.sage.com/pages/viewpage.action?pageId=937965384).
- [SPEC-SEI-030 - Spain reporting fit and LIF-G03/04/07/08](https://confluence.sage.com/pages/viewpage.action?pageId=937965388).
- [SPEC-SEI-041 - SPFE action and field mapping; proposed command binding](https://confluence.sage.com/pages/viewpage.action?pageId=937965396).
- [Shared e-invoicing OpenAPI - commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/eInvoicingApi.yaml).
- [Spain OpenAPI - commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/spain-einvoicing.api.yaml).
LIF-G03: action/actor meaning. LIF-G04: approved date/reason fields, XML and rules. LIF-G07: reporting authority/channel. LIF-G08: applicability and enabled release. REJECTION is the external event meaning, not an automatically approved API status literal.
The referenced feature branch is contract evidence, not proof of a deployed Spain implementation. Resolve differences with older specs before implementation.
- [SPEC-SEI-029 - LCS-R06/07/14 and LCS-A26/27, separate transition outcomes](https://confluence.sage.com/pages/viewpage.action?pageId=937965384).
- [SPEC-SEI-030 - Section 2.3 and LIF-G02/05/06, recovery evidence](https://confluence.sage.com/pages/viewpage.action?pageId=937965388).
- [SPEC-SEI-041 - Errors and safe follow-up; exact attempt fields to confirm](https://confluence.sage.com/pages/viewpage.action?pageId=937965396).
- [External webhook contract - commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/webhooks-einvoicing-external.yaml).
LIF-G02: correct attempt/history contract. LIF-G05: event security and correlation. LIF-G06: end-to-end repeat/reconciliation evidence. Command deduplication does not establish every external SPFE effect or a status-POST replay guarantee.

Source components: STORY-SEI-LIF-003, STORY-SEI-LIF-006. These are coverage inputs, not separate delivery stories.

## ERP use cases

SUPPLIER INVOICE LIFECYCLE: SIL.2.1, SIL.2.2, SIL.2.3, SIL.2.4; SIL.9.1, SIL.9.2, SIL.9.3, SIL.9.4. These use the same reporting rule before or after import. Certificate repair and report recovery are shared dependencies, not eight separate stories.

CUSTOMER INVOICE LIFECYCLE: CIL.1.2, CIL.4.2, supporting recovery cases. Report-specific errors are mapped in LIF03-05. Certificate restoration remains Onboarding work; no whole-invoice resend follows from these mappings.
