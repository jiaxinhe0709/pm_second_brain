---
id: STORY-SEI-RCV-009
title: Receiving - Deliver an invoice and recover a lost ERP confirmation
type: story-draft
status: draft
owner: Jiaxin He
created: 2026-11-27
updated: 2026-11-30
confluence:
  publish: false
  page_id: ""
---

# Receiving - Deliver an invoice and recover a lost ERP confirmation

## Context

After receiving checks, the product may take an eligible saved invoice into its ERP. Keep that handoff and any product confirmation separate from API resource creation, file download and public-source receipt.

Use the same stable delivery identity when recovering an uncertain handoff. First establish whether the ERP already received it; do not create another supplier invoice or refetch the public source just because a reply was lost.

The new OpenAPI does not define a dedicated ERP-delivery or receipt-lookup endpoint. A 200 invoice GET or download is not proof of ERP receipt, journal creation or posting. The product receipt/repeat contract must be agreed before this story can be implemented.

## Acceptance Criteria

### Scenario 1 - Product confirms the original handoff (success)

GIVEN an eligible saved invoice has a retained delivery identity  
WHEN the product's agreed receipt contract confirms that delivery  
THEN receipt is recorded against the same identity  
AND no accounting posting or buyer acceptance is inferred from technical receipt.

### Scenario 2 - Reply was lost after product receipt (recovery)

GIVEN the ERP already received the invoice but the response was lost  
WHEN supported original-result checking establishes that receipt  
THEN the existing receipt is retained  
AND another invoice or delivery identity is not created.

### Scenario 3 - Delivery result remains unknown (failure)

GIVEN the product contract cannot establish the earlier effect or a safe repeat  
WHEN recovery is assessed  
THEN the delivery remains unresolved with an owner and next action  
AND the API does not claim completion from an invoice GET or download.

### Scenario 4 - A safe repeat is supported (recovery)

GIVEN the agreed product contract makes repeating the handoff safe  
WHEN currently authorised recovery repeats only the affected delivery  
THEN it uses the same identity and saved file  
AND verifies the receipt without repeating public acquisition.

## Notes & References

- [SPEC-SEI-026 - Section 3.2, receiving handoff; RCV-07/09](https://confluence.sage.com/pages/viewpage.action?pageId=943980648).
- [SPEC-SEI-027 - Section 4, open engineering decisions; RET-G01/05/09](https://confluence.sage.com/pages/viewpage.action?pageId=943980652).
- [Spain OpenAPI - commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/spain-einvoicing.api.yaml).

RET-G01: identity and authority. RET-G05: product receipt/read contract. RET-G09: safe repeated handoff and support. ERP accounting/import rules remain product-owned. No receipt endpoint, wire field or HTTP status is invented.

The referenced feature branch is contract evidence, not proof of a deployed Spain implementation. Resolve differences with older specs before implementation.

## ERP use cases

SUPPLIER INVOICE LIFECYCLE: SIL.6.7, SIL.7.7, SIL.8.7. Platform-handoff recovery only; these cases still need local ERP creation/import recovery rules. Phase 2 cases are excluded from this batch.
