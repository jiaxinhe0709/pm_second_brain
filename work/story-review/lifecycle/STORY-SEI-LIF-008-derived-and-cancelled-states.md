---
id: STORY-SEI-LIF-008
title: Lifecycle - Keep derived acceptance and confirmed invoice cancellation distinct
type: story-draft
status: draft
owner: Jiaxin He
created: 2026-11-30
updated: 2026-11-30
confluence:
  publish: false
  page_id: ""
---

# Lifecycle - Keep derived acceptance and confirmed invoice cancellation distinct

## Context

The proposed Spain model distinguishes explicit decisions, derived acceptance and confirmed issuer cancellation. Keep each meaning and source visible rather than inferring it from a generic status or elapsed time.

The four-day acceptance trigger is workshop input still awaiting legal verification, including its start event and calendar. The OpenAPI does not establish that timer or a new public acceptance report.

Sending owns qualified invoice cancellation and its uncertain result. Lifecycle records only the evidenced outcome after finality/numbering rules are approved. Full rejection, report cancellation and request receipt are not invoice cancellation.

## Acceptance Criteria

### Scenario 1 - Proposed timer is not verified (failure)

GIVEN the four-day rule, start event or calendar is unconfirmed  
WHEN Lifecycle evaluates elapsed time  
THEN that proposed timer is not activated  
AND no explicit buyer acceptance or automatic public acceptance report is invented.

### Scenario 2 - Approved derived rule applies (success)

GIVEN an approved applicable rule and sufficient current evidence establish derived acceptance  
WHEN the rule is evaluated  
THEN the outcome is labelled derived with its evidence and rule version  
AND stays distinct from buyer decisions and public reporting results.

### Scenario 3 - Cancellation is requested but not established (alternative)

GIVEN no reliable matching result establishes completed issuer cancellation  
WHEN Lifecycle reads action progress  
THEN request, failure or unknown results stay separate  
AND cancelled is not set from rejection or request acceptance alone.

### Scenario 4 - Approved cancellation is confirmed (success)

GIVEN the approved model and exact public evidence establish cancellation  
WHEN Lifecycle records the outcome  
THEN the original document and history remain retained under approved finality rules  
AND a rectifying invoice's later lifecycle stays independent.

## Notes & References

- [SPEC-SEI-029 - Proposed Spain invoice states and SD-CANCEL01; four-day verification remains pending](https://confluence.sage.com/pages/viewpage.action?pageId=937965384).
- [SPEC-SEI-030 - Proposed-state qualification extension; LIF-G03/04/07/08](https://confluence.sage.com/pages/viewpage.action?pageId=937965388).
- [Shared e-invoicing OpenAPI - commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/eInvoicingApi.yaml).
- [Spain OpenAPI - commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/spain-einvoicing.api.yaml).

LIF-G03: approved product-state semantics. LIF-G04: public mapping. LIF-G07: authority. LIF-G08: timer verification/enabled scope. No status literal, four-day job or cancellation command is selected by this conditional story.

The referenced feature branch is contract evidence, not proof of a deployed Spain implementation. Resolve differences with older specs before implementation.

## ERP use cases

CUSTOMER INVOICE LIFECYCLE: CIL.1.3, CIL.1.4, CIL.4.3, CIL.4.4. SUPPLIER INVOICE RECEIPT: SIR.1.6, SIR.1.7. These include four-day wording that is not approved timer evidence. Keep the cases pending joint ERP/Compliance review rather than silently implementing an assumption.
