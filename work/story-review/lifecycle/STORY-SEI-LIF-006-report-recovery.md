---
id: STORY-SEI-LIF-006
title: Lifecycle - Recover a failed transition or uncertain report
type: story-draft
status: draft
owner: Jiaxin He
created: 2026-11-30
updated: 2026-11-30
confluence:
  publish: false
  page_id: ""
---

# Lifecycle - Recover a failed transition or uncertain report

## Context

A lifecycle request, connector command and public report result are separate records. Recover the original attempt after a lost reply instead of creating another invoice or report.

The Global API assigns an immutable statusId to each accepted update. REPORT_STATUS carries that ID and exact accepted status/statusAttributes. An identical command-key retry returns the original acceptance without re-enqueueing; changed key input returns 409. Repeating the same statusId and snapshot is acknowledged with 202 but is not executed again; changing that snapshot under the same statusId returns 409.

Read the relevant attempt in invoice GET history. ERROR preserves the last successful business result; a 201, 202 or delivered webhook is not proof of public completion.

## Acceptance Criteria

### Scenario 1 - Retry the same reporting command (recovery)

GIVEN the original command key, statusId and snapshot are saved  
WHEN the same command is retried unchanged  
THEN the connector returns the original acceptance without another queued command  
AND the same statusId and snapshot is not reported again.

### Scenario 2 - Reuse identity with changed reporting data (failure)

GIVEN a command key or immutable reporting statusId was already accepted  
WHEN it is reused with changed input or snapshot  
THEN the commands API returns 409  
AND the changed report is not executed as the earlier revision.

### Scenario 3 - Read a failed lifecycle attempt (failure)

GIVEN a history item has operationStatus ERROR  
WHEN an authorised product retrieves the invoice with includeAttachments=false  
THEN the API returns 200 with available history/error evidence and no attachment generation  
AND that failed attempt stays distinct from the last successful invoice status.

### Scenario 4 - Public effect remains unknown (failure)

GIVEN an external report or cancellation may already have taken effect  
WHEN supported evidence cannot resolve its result  
THEN the original attempt remains owned and unresolved  
AND unsafe repetition, replacement or whole-invoice resend is blocked.

## Notes & References

- [SPEC-SEI-029 - LCS-R06/07/14 and LCS-A26/27, separate transition outcomes](https://confluence.sage.com/pages/viewpage.action?pageId=937965384).
- [SPEC-SEI-030 - Section 2.3 and LIF-G02/05/06, recovery evidence](https://confluence.sage.com/pages/viewpage.action?pageId=937965388).
- [SPEC-SEI-041 - Errors and safe follow-up; exact attempt fields to confirm](https://confluence.sage.com/pages/viewpage.action?pageId=937965396).
- [Shared e-invoicing OpenAPI - commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/eInvoicingApi.yaml).
- [Spain OpenAPI - commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/spain-einvoicing.api.yaml).
- [External webhook contract - commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/webhooks-einvoicing-external.yaml).

LIF-G02: correct attempt/history contract. LIF-G05: event security and correlation. LIF-G06: end-to-end repeat/reconciliation evidence. Command deduplication does not establish every external SPFE effect or a status-POST replay guarantee.

The referenced feature branch is contract evidence, not proof of a deployed Spain implementation. Resolve differences with older specs before implementation.

## ERP use cases

CUSTOMER INVOICE LIFECYCLE: CIL.1.2, CIL.4.2, supporting recovery cases. Report-specific errors are mapped in LIF03-05. Certificate restoration remains Onboarding work; no whole-invoice resend follows from these mappings.
