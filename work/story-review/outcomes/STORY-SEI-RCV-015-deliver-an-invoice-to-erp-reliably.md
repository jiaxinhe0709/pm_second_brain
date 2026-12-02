---
id: STORY-SEI-RCV-015
title: Receiving - Deliver an invoice to ERP reliably
type: story-draft
status: draft
owner: Jiaxin He
created: 2026-11-30
updated: 2026-11-30
related:
  - STORY-SEI-RCV-009
  - STORY-SEI-RCV-010
confluence:
  publish: false
  page_id: ""
---

# Receiving - Deliver an invoice to ERP reliably

## Context

**Draft for review.**

A business needs a captured and checked invoice to reach its ERP once, even if delivery is repeated or the confirmation is lost. Use the saved invoice identity to establish what was delivered before attempting another import. ERP accounting, supplier creation and matching remain ERP responsibilities.

Confirm receipt to the public source only where a verified requirement and contract require it, and only after the required saving or delivery step is complete. Source confirmation does not mean that ERP accounting succeeded or that the buyer accepted the invoice. The exact delivery and confirmation contracts still need qualification.

## Acceptance Criteria

### Scenario 1 - [Contract gap] Product confirms the original handoff (success)

GIVEN an eligible saved invoice has a retained delivery identity  
WHEN the product's agreed receipt contract confirms that delivery  
THEN receipt is recorded against the same identity  
AND no accounting posting or buyer acceptance is inferred from technical receipt.

### Scenario 2 - [Contract gap] Reply was lost after product receipt (recovery)

GIVEN the ERP already received the invoice but the response was lost  
WHEN supported original-result checking establishes that receipt  
THEN the existing receipt is retained  
AND another invoice or delivery identity is not created.

### Scenario 3 - [Business control] Delivery result remains unknown (failure)

GIVEN the product contract cannot establish the earlier effect or a safe repeat  
WHEN recovery is assessed  
THEN the delivery remains unresolved with an owner and next action  
AND the API does not claim completion from an invoice GET or download.

### Scenario 4 - [Contract gap] A safe repeat is supported (recovery)

GIVEN the agreed product contract makes repeating the handoff safe  
WHEN currently authorised recovery repeats only the affected delivery  
THEN it uses the same identity and saved file  
AND verifies the receipt without repeating public acquisition.

### Scenario 5 - [Business control] No separate public acknowledgement is required (alternative)

GIVEN the reviewed public contract requires no separate confirmation  
WHEN receiving completes the relevant step  
THEN no invented acknowledgement is sent  
AND the qualification decision is retained for deferring separate implementation.

### Scenario 6 - [Contract gap] A separate acknowledgement is required and supported (success)

GIVEN an actual public contract defines the acknowledgement and its prerequisite point  
WHEN that point is reached with current authority  
THEN only the supported operation is applied  
AND its original attempt and evidenced outcome are retained separately.

### Scenario 7 - [Contract gap] Acknowledgement effect is uncertain (failure)

GIVEN a required external acknowledgement may already have taken effect  
WHEN recovery cannot establish its original result or a safe repeat  
THEN it stays unresolved with a manual owner and next action  
AND no generic status report or repeat is used to hide the uncertainty.

### Scenario 8 - [Contract gap] Source outcome is recorded (success)

GIVEN the source acknowledgement has an evidenced result  
WHEN that result is exposed  
THEN it describes only the source outcome proved by the evidence  
AND does not imply ERP receipt or commercial acceptance.

## Notes & References

**Local review only. Not approved for Jira publication.**

API contract scenarios describe the pinned feature-branch contract, not verified deployment. Business control scenarios state product requirements; they are not claims of a documented endpoint. Contract gap scenarios require an agreed interface or mapping before implementation.

API examples assume authentication, dataset permission and valid path identifiers. Documented JSON request bodies use application/vnd.api+json. Include Idempotency-Key where required; this alone does not prove a replay guarantee beyond the documented operation.

The pinned API has no ERP-receipt or general public-source acknowledgement endpoint. Define whether ERP pulls saved files or receives a delivery, then qualify the caller, receipt identity, response and safe-recovery contract. An invoice GET, download or status POST is not proof of ERP import, business acceptance or an acknowledgement required by SPFE. Business controls remain requirements, not implemented API claims.

- [SPEC-SEI-026 - Section 3.2, receiving handoff; RCV-07/09](https://confluence.sage.com/pages/viewpage.action?pageId=943980648).
- [SPEC-SEI-027 - Section 4, open engineering decisions; RET-G01/05/09](https://confluence.sage.com/pages/viewpage.action?pageId=943980652).
- [Spain OpenAPI - commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/spain-einvoicing.api.yaml).
RET-G01: identity and authority. RET-G05: product receipt/read contract. RET-G09: safe repeated handoff and support. ERP accounting/import rules remain product-owned. No receipt endpoint, wire field or HTTP status is invented.
The referenced feature branch is contract evidence, not proof of a deployed Spain implementation. Resolve differences with older specs before implementation.
- [SPEC-SEI-026 - Section 3.2, receiving handoff; RCV-08](https://confluence.sage.com/pages/viewpage.action?pageId=943980648).
- [SPEC-SEI-027 - Section 4, open engineering decisions; RET-G02/06/09](https://confluence.sage.com/pages/viewpage.action?pageId=943980652).
RET-G02: actual read/acknowledgement effects. RET-G06: public contract applicability. RET-G09: recovery owner. No API endpoint, payload or HTTP response is assumed for an acknowledgement absent from this branch.

Source components: STORY-SEI-RCV-009, STORY-SEI-RCV-010. These are coverage inputs, not separate delivery stories.

## ERP use cases

SUPPLIER INVOICE LIFECYCLE: SIL.6.7, SIL.7.7, SIL.8.7. Platform-handoff recovery only; these cases still need local ERP creation/import recovery rules. Phase 2 cases are excluded from this batch.

No exact ERP case. SIR.1.5 is adjacent receiving context, not evidence that a source acknowledgement is required. Add acceptance trace only after qualification.
