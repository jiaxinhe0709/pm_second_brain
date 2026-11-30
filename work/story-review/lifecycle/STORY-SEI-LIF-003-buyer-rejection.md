---
id: STORY-SEI-LIF-003
title: Lifecycle - Report an authorised buyer rejection to the public platform
type: story-draft
status: draft
owner: Jiaxin He
created: 2026-11-30
updated: 2026-11-30
confluence:
  publish: false
  page_id: ""
---

# Lifecycle - Report an authorised buyer rejection to the public platform

## Context

A buyer or authorised representative records a commercial rejection. Where reporting applies, the agreed Spain mapping must produce the public REJECTION communication with the invoice references, buyer authority, rejection date and permitted reason. A technical send failure must not create that business report.

Use the shared status POST with operation REQUEST and the approved string status/statusAttributes mapping. Its 201 response identifies the accepted status record, not public success. The Global API sends REPORT_STATUS with the immutable statusId and exact accepted status snapshot. The connector must report that revision, not a later current status.

The branch leaves statusAttributes open; typed Spain fields and public eligibility still require agreement. Preserve the business decision while a report is held.

## Acceptance Criteria

### Scenario 1 - Accept an eligible rejection request (success)

GIVEN current buyer authority, required rejection facts and an approved enabled Spain mapping  
WHEN the product POSTs the mapped status with operation REQUEST  
THEN the API returns 201 with the new status record ID  
AND that response does not claim that public reporting completed.

### Scenario 2 - Command the exact accepted revision (success)

GIVEN the original accepted rejection statusId and snapshot are retained  
WHEN the Global API submits REPORT_STATUS for that snapshot  
THEN the commands API returns 202 for asynchronous acceptance  
AND the connector does not substitute a later invoice status.

### Scenario 3 - Required facts or public eligibility are missing (failure)

GIVEN rejection date, reason, buyer authority, public invoice presence or the action mapping is unconfirmed  
WHEN reporting eligibility is checked  
THEN the affected report is held or rejected before dispatch with the missing fact and owner  
AND a valid business decision is not erased or converted into invoice cancellation.

### Scenario 4 - Report conflicts with an earlier payment (failure)

GIVEN an active payment communication conflicts with the requested rejection  
WHEN public reporting is assessed  
THEN the applicable correction/original-result check runs first  
AND no incompatible second report is blindly sent.

## Notes & References

- [SPEC-SEI-029 - Section 5.2, REJECTION; LCS-R04-06/12/13 and LCS-SPFE-R05/06](https://confluence.sage.com/pages/viewpage.action?pageId=937965384).
- [SPEC-SEI-030 - Spain reporting fit and LIF-G03/04/07/08](https://confluence.sage.com/pages/viewpage.action?pageId=937965388).
- [SPEC-SEI-041 - SPFE action and field mapping; proposed command binding](https://confluence.sage.com/pages/viewpage.action?pageId=937965396).
- [Shared e-invoicing OpenAPI - commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/eInvoicingApi.yaml).
- [Spain OpenAPI - commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/spain-einvoicing.api.yaml).

LIF-G03: action/actor meaning. LIF-G04: approved date/reason fields, XML and rules. LIF-G07: reporting authority/channel. LIF-G08: applicability and enabled release. REJECTION is the external event meaning, not an automatically approved API status literal.

The referenced feature branch is contract evidence, not proof of a deployed Spain implementation. Resolve differences with older specs before implementation.

## ERP use cases

SUPPLIER INVOICE LIFECYCLE: SIL.2.1, SIL.2.2, SIL.2.3, SIL.2.4; SIL.9.1, SIL.9.2, SIL.9.3, SIL.9.4. These use the same reporting rule before or after import. Certificate repair and report recovery are shared dependencies, not eight separate stories.
