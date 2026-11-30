---
id: STORY-SEI-LIF-005
title: Lifecycle - Cancel and replace an earlier buyer report safely
type: story-draft
status: draft
owner: Jiaxin He
created: 2026-11-30
updated: 2026-11-30
confluence:
  publish: false
  page_id: ""
---

# Lifecycle - Cancel and replace an earlier buyer report safely

## Context

An authorised buyer may retract an earlier public payment or rejection communication using the applicable CANCELPAYMENT or CANCELREJECTION business action. Preserve the invoice and actual payment/decision fact. Cancelling a report does not withdraw the invoice or create buyer acceptance.

Before a changed replacement, establish the exact earlier report and its cancellation result. Retain all required public invoice references and the original reporting channel. A local report ID alone does not establish public invoice presence or authority.

Where the approved action registry uses the shared status flow, retain the accepted 201 statusId and command the exact correction snapshot. The generic status field and REPORT_STATUS command do not define the still-missing Spain cancellation bindings by themselves.

## Acceptance Criteria

### Scenario 1 - Request correction of an identified report (success)

GIVEN the earlier report, invoice references, authority and approved correction binding are established  
WHEN the buyer submits the mapped cancellation request  
THEN the accepted correction receives its own record and result  
AND the original report and business fact remain retained.

### Scenario 2 - Cancellation is confirmed before replacement (recovery)

GIVEN the public procedure requires cancellation before a changed report  
WHEN reliable evidence confirms the exact cancellation  
THEN a separately checked replacement may proceed  
AND original, cancellation and replacement history remain linked.

### Scenario 3 - Cancellation result is uncertain (failure)

GIVEN the earlier cancellation may have taken effect but its result is unknown  
WHEN a replacement is requested  
THEN replacement remains held while the original result is checked  
AND no fresh report or changed key bypasses uncertainty.

### Scenario 4 - Public eligibility or action binding is absent (failure)

GIVEN invoice presence, non-cancelled state, authority or the correction mapping is unconfirmed  
WHEN report cancellation is assessed  
THEN no affected public command is dispatched  
AND the missing evidence and responsible owner are returned.

## Notes & References

- [SPEC-SEI-029 - SPFE reporting-action restrictions; CANCELPAYMENT/CANCELREJECTION and LCS-SPFE-R07](https://confluence.sage.com/pages/viewpage.action?pageId=937965384).
- [SPEC-SEI-030 - Section 2.3, uncertain cancellation; LIF-G04/06/07](https://confluence.sage.com/pages/viewpage.action?pageId=937965388).
- [SPEC-SEI-041 - Proposed report-cancellation bindings and field mapping](https://confluence.sage.com/pages/viewpage.action?pageId=937965396).
- [Shared e-invoicing OpenAPI - commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/eInvoicingApi.yaml).
- [Spain OpenAPI - commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/spain-einvoicing.api.yaml).

LIF-G04: correction action and XML binding. LIF-G06: original-result lookup/repeats. LIF-G07: historical actor/channel. No invoice-cancellation endpoint or explicit buyer acceptance is inferred from report cancellation.

The referenced feature branch is contract evidence, not proof of a deployed Spain implementation. Resolve differences with older specs before implementation.

## ERP use cases

SUPPLIER INVOICE LIFECYCLE: SIL.3.1, SIL.3.2, SIL.3.3, SIL.3.4; SIL.5.1, SIL.5.2, SIL.5.3, SIL.5.4; SIL.10.1, SIL.10.2, SIL.10.3, SIL.10.4; SIL.12.1, SIL.12.2, SIL.12.3, SIL.12.4. Same report-correction behaviour before or after import, not invoice withdrawal or reversal of actual payment.
