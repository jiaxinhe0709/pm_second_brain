---
id: JIRA-EIM-6749
title: Lifecycle - Request public buyer reports and recover their exact revisions
type: story-draft
status: draft
owner: Jiaxin He
created: 2026-11-30
updated: 2026-11-30
confluence:
  publish: false
  page_id: ""
---

# Lifecycle - Request public buyer reports and recover their exact revisions

## Context

An authorised buyer or representative needs to report an applicable commercial rejection or full effective payment and correct an earlier report where required. Keep the saved business fact, accepted request, connector attempt and each destination's result separate.

The shared `POST /datasets/{datasetId}/e-invoices/{e-invoiceId}/status` accepts operation REQUEST and the approved string status/statusAttributes mapping. Its 201 response identifies the new status record. It does not establish public reporting success.

The Global API commands REPORT_STATUS with the immutable accepted statusId and exact status/statusAttributes snapshot. The connector returns 202 for asynchronous acceptance and processes that revision, not the invoice's latest status. Same-key/same-payload retries preserve the original acceptance without re-enqueueing. Repeating the same statusId/snapshot is acknowledged without another execution; changed input under an existing key or statusId returns 409.

Before public dispatch, qualify invoice presence, represented reporting party, required invoice references and event-specific dates/reasons. Partial or instructed payment is not full effective payment. Payment and rejection cannot remain active together; retract the appropriate earlier report before a changed replacement where the public procedure requires it.

CANCELPAYMENT/CANCELREJECTION retract communications, not the invoice or actual payment fact. Keep replacement held while cancellation is uncertain. The branch's open statusAttributes object does not itself define typed Spain action bindings or all Annex II fields. Optional seller reports and invoice cancellation remain separate scope.

## Acceptance Criteria

### Scenario 1 - Accept a qualified buyer report request (success)

GIVEN current buyer authority, applicable reporting scope and all required facts under an approved Spain mapping  
WHEN the product POSTs the mapped status with operation REQUEST  
THEN the API returns 201 with a new status record ID  
AND the saved fact and each reporting destination keep separate results.

### Scenario 2 - Required API request values are invalid (failure)

GIVEN status or operation is missing or operation is invalid  
WHEN the status POST validates the request  
THEN the API returns 400  
AND does not dispatch an invalid accepted status revision.

### Scenario 3 - Required Spain facts or action binding are missing (failure)

GIVEN invoice presence, authority, rejection date/reason, full-payment facts, required dates or a selected public action binding is unconfirmed  
WHEN reporting eligibility is checked  
THEN affected dispatch stays held or is rejected with the missing fact and owner  
AND a saved business fact is not erased or turned into a guessed public report.

### Scenario 4 - Command the exact accepted revision (success)

GIVEN the Global API has retained the accepted statusId and snapshot  
WHEN it submits REPORT_STATUS to the selected connector commands operation  
THEN the connector returns 202 for asynchronous acceptance  
AND reports that revision instead of reading a later current status.

### Scenario 5 - Repeat the identical command or snapshot (recovery)

GIVEN the command or reporting revision was already accepted  
WHEN the same command key/payload or same statusId/snapshot is repeated  
THEN the original acceptance or documented 202 acknowledgement is returned without another execution  
AND no duplicate report is queued to repair a lost response.

### Scenario 6 - Reuse identity with changed reporting data (failure)

GIVEN a key or reporting statusId was already accepted  
WHEN it is reused with changed input or snapshot  
THEN the commands API returns 409  
AND does not execute changed reporting data as the earlier revision.

### Scenario 7 - Correct an earlier buyer communication (success)

GIVEN an identified earlier report, complete invoice references and an approved correction mapping  
WHEN the authorised cancellation is confirmed through its own result  
THEN a separately checked replacement may proceed where required  
AND original report, cancellation, replacement and business fact remain retained.

### Scenario 8 - Cancellation or public effect is uncertain (failure)

GIVEN the original report/cancellation may have taken effect but reliable evidence is unavailable  
WHEN replacement or repetition is requested  
THEN it remains held with the original references and owner  
AND no new key, route or whole-invoice resend is used to bypass uncertainty.

### Scenario 9 - Read failed processing without losing known success (failure)

GIVEN the relevant history item has operationStatus ERROR or one destination failed after another succeeded  
WHEN the product reads invoice detail with includeAttachments=false  
THEN the API returns 200 with available history/error evidence and no attachment generation  
AND prior successful status and destination results remain intact.

## Notes & References

- [SPEC-SEI-029 - Sections 4-5, buyer report meanings, restrictions and LCS-SPFE-R05-07](https://confluence.sage.com/pages/viewpage.action?pageId=937965384).
- [SPEC-SEI-030 - LIF-G02/03/04/05/06/07/08, action/field and recovery qualification](https://confluence.sage.com/pages/viewpage.action?pageId=937965388).
- [SPEC-SEI-041 - Older proposed field/action mapping to reconcile](https://confluence.sage.com/pages/viewpage.action?pageId=937965396).
- [Shared OpenAPI - LifecycleChange-Document, commit c2dfbd0](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/eInvoicingApi.yaml).
- [Spain OpenAPI - REPORT_STATUS command and immutable snapshot, same commit](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/spain-einvoicing.api.yaml).

The feature branch does not prove deployed Spain mapping. Confirm typed Annex II inputs, exceptions, full-payment evidence, actual public results and historical authority. No France UUID, universal retry schedule or new public status is assumed. The command guarantee does not resolve every external SPFE effect or define a report-cancellation lookup by itself.

## ERP use cases

SUPPLIER INVOICE LIFECYCLE: SIL.2.1, SIL.2.2, SIL.2.3, SIL.2.4; SIL.3.1, SIL.3.2, SIL.3.3, SIL.3.4; SIL.4.1, SIL.4.2, SIL.4.3, SIL.4.4; SIL.5.1, SIL.5.2, SIL.5.3, SIL.5.4; SIL.9.1, SIL.9.2, SIL.9.3, SIL.9.4; SIL.10.1, SIL.10.2, SIL.10.3, SIL.10.4; SIL.11.1, SIL.11.2, SIL.11.3, SIL.11.4; SIL.12.1, SIL.12.2, SIL.12.3, SIL.12.4. CUSTOMER INVOICE LIFECYCLE: CIL.1.2, CIL.4.2. Same report behaviour before/after ERP import; bank payment, ERP posting and complete source-field coverage remain separate.