---
id: STORY-SEI-LIF-004
title: Lifecycle - Report full effective buyer payment
type: story-draft
status: draft
owner: Jiaxin He
created: 2026-11-30
updated: 2026-11-30
confluence:
  publish: false
  page_id: ""
---

# Lifecycle - Report full effective buyer payment

## Context

A buyer's full effective payment may require separate issuer and public communications. Save the actual payment fact, then evaluate each duty, exception and destination independently. A payment instruction or partial amount does not establish full effective payment.

Where enabled, use the shared status POST with operation REQUEST and the approved payment status/statusAttributes mapping. The API returns 201 with a status record ID. A later REPORT_STATUS command carries that statusId and exact payment snapshot; 202 is only command acceptance.

An open statusAttributes object does not establish Spain payment dates, due dates or conditional indicators. Resolve saved invoice references and disputed predicates before public PAYMENT dispatch. This story reports payment; it does not execute bank payment or ERP posting.

## Acceptance Criteria

### Scenario 1 - Accept a qualified full-payment request (success)

GIVEN full effective payment, current buyer authority and approved required Spain facts are present  
WHEN the product submits the mapped status with operation REQUEST  
THEN the API returns 201 with a status record ID  
AND each required destination keeps its own report result.

### Scenario 2 - Report the accepted payment snapshot (success)

GIVEN the accepted payment statusId and snapshot are retained  
WHEN the Global API submits REPORT_STATUS  
THEN the connector returns 202 for asynchronous acceptance  
AND reports that revision rather than later current invoice data.

### Scenario 3 - Only partial or instructed payment is evidenced (failure)

GIVEN payment is only partial or instructed  
WHEN public full-payment eligibility is assessed  
THEN no public PAYMENT report is sent from that evidence  
AND the actual fact and next required action remain visible.

### Scenario 4 - Required fact or applicability is unresolved (failure)

GIVEN a required date, prepaid exception or applicable amount/date rule cannot be established  
WHEN public reporting is checked  
THEN only the affected report stays held with its decision owner  
AND missing facts are not guessed or erased.

### Scenario 5 - One destination fails after another succeeds (recovery)

GIVEN the payment fact and one destination success are saved  
WHEN another destination fails or has an uncertain result  
THEN only that original reporting attempt is recovered  
AND bank payment, invoice sending and successful reports are not repeated.

## Notes & References

- [SPEC-SEI-029 - Sections 5.1-5.2, PAYMENT, prepaid exception and LCS-SPFE-R05/06](https://confluence.sage.com/pages/viewpage.action?pageId=937965384).
- [SPEC-SEI-030 - Mapping/rule qualification and LIF-G03/04/07/08](https://confluence.sage.com/pages/viewpage.action?pageId=937965388).
- [SPEC-SEI-041 - Proposed payment field mapping and unresolved action bindings](https://confluence.sage.com/pages/viewpage.action?pageId=937965396).
- [Shared e-invoicing OpenAPI - commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/eInvoicingApi.yaml).
- [Spain OpenAPI - commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/spain-einvoicing.api.yaml).

LIF-G03: payment action semantics. LIF-G04: typed inputs/executable mapping. LIF-G07: actor/historical destination. LIF-G08: applicability, calendar and prepaid exception. No France payment UUID or unapproved spfe property namespace is copied into the branch.

The referenced feature branch is contract evidence, not proof of a deployed Spain implementation. Resolve differences with older specs before implementation.

## ERP use cases

SUPPLIER INVOICE LIFECYCLE: SIL.4.1, SIL.4.2, SIL.4.3, SIL.4.4; SIL.11.1, SIL.11.2, SIL.11.3, SIL.11.4. Public reporting only, before or after ERP import. Payment execution, posting and reconciliation inside the ERP are excluded.
