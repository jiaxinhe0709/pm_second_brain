---
id: STORY-SEI-LIF-012
title: Lifecycle - Cancel or replace an earlier buyer report
type: story-draft
status: draft
owner: Jiaxin He
created: 2026-11-30
updated: 2026-11-30
related:
  - STORY-SEI-LIF-005
confluence:
  publish: false
  page_id: ""
---

# Lifecycle - Cancel or replace an earlier buyer report

## Context

**Draft for review.**

A buyer may need to withdraw or correct an earlier payment or rejection report. Where the supported Spain rules allow it, cancel the identified report and submit a replacement only after its required cancellation result is confirmed. Keep the earlier report and the replacement linked in the history.

This does not cancel the invoice, undo the actual payment or establish buyer acceptance. If a result is uncertain, establish what happened before repeating the action. The cancellation and replacement contract must be confirmed before this behaviour is enabled.

## Acceptance Criteria

### Scenario 1 - [Contract gap] Request correction of an identified report (success)

GIVEN the buyer needs to cancel or correct an identified earlier payment or rejection report  
WHEN its supported Spain-to-Global-API binding is qualified  
THEN define the approved status, required attributes, original target references, request operation and observable result  
AND do not claim a dedicated cancellation endpoint, HTTP result or enabled public behaviour before that decision.

### Scenario 2 - [Contract gap] Cancellation is confirmed before replacement (recovery)

GIVEN the approved public procedure requires confirmed cancellation before replacement  
WHEN evidence establishes that exact cancellation through the qualified contract  
THEN a separately checked replacement may proceed with linked history  
AND do not treat a 201 status record or 202 reporting-command acknowledgement as final cancellation confirmation.

### Scenario 3 - [Business control] Cancellation result is uncertain (failure)

GIVEN the earlier cancellation may have taken effect but its result is unknown  
WHEN a replacement is requested  
THEN replacement remains held while the original result is checked  
AND no fresh report or changed key bypasses uncertainty.

### Scenario 4 - [Business control] Public eligibility or action binding is absent (failure)

GIVEN invoice presence, non-cancelled state, authority or the correction mapping is unconfirmed  
WHEN report cancellation is assessed  
THEN no affected public command is dispatched  
AND the missing evidence and responsible owner are returned.

### Scenario 5 - [API contract] Retry the same reporting command (recovery)

GIVEN a qualified reporting command was accepted and its key, statusId and snapshot are retained  
WHEN the Global API repeats POST /datasets/{datasetId}/accesspoints/{accessPointId}/commands with the same key and payload  
THEN the connector returns the original acceptance without another queued command  
AND the same statusId and snapshot is acknowledged with 202 without another execution.

### Scenario 6 - [API contract] Reuse identity with changed reporting data (failure)

GIVEN a reporting command key or immutable statusId was already accepted  
WHEN the Global API reuses it with changed input or snapshot at the commands POST  
THEN the connector returns 409  
AND does not execute the changed report as the earlier revision.

### Scenario 7 - [API contract] Read a failed lifecycle attempt (failure)

GIVEN an authorised caller reads an invoice with an operationStatus ERROR history item  
WHEN it calls GET /datasets/{datasetId}/e-invoices/{e-invoiceId}?includeAttachments=false  
THEN the API returns 200 with available history/error evidence and no attachment generation  
AND the failed attempt remains distinct from the last successful invoice outcome.

### Scenario 8 - [Business control] Public effect remains unknown (failure)

GIVEN an external report or cancellation may already have taken effect  
WHEN supported evidence cannot resolve its result  
THEN the original attempt remains owned and unresolved  
AND unsafe repetition, replacement or whole-invoice resend is blocked.

## Notes & References

**Local review only. Not approved for Jira publication.**

API contract scenarios describe the pinned feature-branch contract, not verified deployment. Business control scenarios state product requirements; they are not claims of a documented endpoint. Contract gap scenarios require an agreed interface or mapping before implementation.

API examples assume authentication, dataset permission and valid path identifiers. Documented JSON request bodies use application/vnd.api+json. Include Idempotency-Key where required; this alone does not prove a replay guarantee beyond the documented operation.

The shared status API and REPORT_STATUS command are documented, but the selected CANCELPAYMENT/CANCELREJECTION status literals, fields, target references and public mapping are not fully established by the schema. Qualify that binding before enabling report cancellation. The replay cases below test an already qualified reporting command; they do not prove that the cancellation business action is implemented.

- [SPEC-SEI-029 - SPFE reporting-action restrictions; CANCELPAYMENT/CANCELREJECTION and LCS-SPFE-R07](https://confluence.sage.com/pages/viewpage.action?pageId=937965384).
- [SPEC-SEI-030 - Section 2.3, uncertain cancellation; LIF-G04/06/07](https://confluence.sage.com/pages/viewpage.action?pageId=937965388).
- [SPEC-SEI-041 - Proposed report-cancellation bindings and field mapping](https://confluence.sage.com/pages/viewpage.action?pageId=937965396).
- [Shared e-invoicing OpenAPI - commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/eInvoicingApi.yaml).
- [Spain OpenAPI - commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/spain-einvoicing.api.yaml).
LIF-G04: correction action and XML binding. LIF-G06: original-result lookup/repeats. LIF-G07: historical actor/channel. No invoice-cancellation endpoint or explicit buyer acceptance is inferred from report cancellation.
The referenced feature branch is contract evidence, not proof of a deployed Spain implementation. Resolve differences with older specs before implementation.
- [SPEC-SEI-029 - LCS-R06/07/14 and LCS-A26/27, separate transition outcomes](https://confluence.sage.com/pages/viewpage.action?pageId=937965384).
- [SPEC-SEI-030 - Section 2.3 and LIF-G02/05/06, recovery evidence](https://confluence.sage.com/pages/viewpage.action?pageId=937965388).
- [SPEC-SEI-041 - Errors and safe follow-up; exact attempt fields to confirm](https://confluence.sage.com/pages/viewpage.action?pageId=937965396).
- [External webhook contract - commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/webhooks-einvoicing-external.yaml).
LIF-G02: correct attempt/history contract. LIF-G05: event security and correlation. LIF-G06: end-to-end repeat/reconciliation evidence. Command deduplication does not establish every external SPFE effect or a status-POST replay guarantee.

Source components: STORY-SEI-LIF-005. These are coverage inputs, not separate delivery stories.
Shared control references: STORY-SEI-LIF-006. Their applicable scenarios are included above.

## ERP use cases

SUPPLIER INVOICE LIFECYCLE: SIL.3.1, SIL.3.2, SIL.3.3, SIL.3.4; SIL.5.1, SIL.5.2, SIL.5.3, SIL.5.4; SIL.10.1, SIL.10.2, SIL.10.3, SIL.10.4; SIL.12.1, SIL.12.2, SIL.12.3, SIL.12.4. Same report-correction behaviour before or after import, not invoice withdrawal or reversal of actual payment.

CUSTOMER INVOICE LIFECYCLE: CIL.1.2, CIL.4.2, supporting recovery cases. Report-specific errors are mapped in LIF03-05. Certificate restoration remains Onboarding work; no whole-invoice resend follows from these mappings.
