---
id: STORY-SEI-SND-015
title: Sending - Cancel an eligible public submission
type: story-draft
status: draft
owner: Jiaxin He
created: 2026-11-30
updated: 2026-11-30
related:
  - STORY-SEI-SND-010
confluence:
  publish: false
  page_id: ""
---

# Sending - Cancel an eligible public submission

## Context

**Draft for review.**

A business needs to request cancellation of an earlier public-platform submission where the Spain rules and supported contract allow it. The product checks that the action is permitted, requests cancellation and shows whether it is confirmed, failed or still pending. The original invoice and its evidence remain available; a request alone must not mark it as cancelled.

This does not correct invoice content, cancel a buyer payment or rejection report, or establish a TBAI or VERI*FACTU fiscal void. The capability remains conditional on confirmed eligibility and contract support.

## Acceptance Criteria

### Scenario 1 - [Contract gap] Cancellation support is not established (failure)

GIVEN no approved cancellation binding exists for the selected build and public contract  
WHEN the issuer requests invoice cancellation  
THEN the action remains unexecuted with the required Architecture/Compliance decision  
AND REPORT_STATUS is not used as an invented cancellation substitute.

### Scenario 2 - [Business control] Proposed eligibility does not pass (failure)

GIVEN the operation took place, the state disallows cancellation or the earlier target is ambiguous  
WHEN cancellation is assessed  
THEN the request is held or refused with the permitted next action  
AND today's sender selection does not retarget the earlier submission.

### Scenario 3 - [Contract gap] Qualified cancellation result is uncertain (recovery)

GIVEN a future approved cancellation operation may already have taken effect  
WHEN its result is lost  
THEN recovery checks that original attempt before any repeat  
AND does not create a replacement invoice to hide uncertainty.

### Scenario 4 - [Contract gap] Approved cancellation is evidenced (success)

GIVEN the cancellation rules and actual contract are approved and the exact result is established  
WHEN Sending hands that result to Lifecycle  
THEN Lifecycle applies only the approved finality and numbering rules  
AND request receipt or a technical catalogue capability does not authorise fiscal-number reuse.

## Notes & References

**Local review only. Not approved for Jira publication.**

API contract scenarios describe the pinned feature-branch contract, not verified deployment. Business control scenarios state product requirements; they are not claims of a documented endpoint. Contract gap scenarios require an agreed interface or mapping before implementation.

API examples assume authentication, dataset permission and valid path identifiers. Documented JSON request bodies use application/vnd.api+json. Include Idempotency-Key where required; this alone does not prove a replay guarantee beyond the documented operation.

The reviewed SPFE bundle contains a CancelInvoice SOAP operation, but the pinned Global API does not expose a qualified invoice-cancellation request or cancellation command. Its command variants are SEND_INVOICE and REPORT_STATUS. Keep this story conditional until the caller, target identity, request, response and business rules are approved. Do not invent a REST cancellation status or use REPORT_STATUS as a substitute.

- [SPEC-SEI-023 - Proposed cancellation eligibility; OUT-SPFE-R02 and SD-CANCEL01, including source conflicts](https://confluence.sage.com/pages/viewpage.action?pageId=937951484).
- [SPEC-SEI-024 - Section 2.4, proposed cancellation interaction; SND-G04/05/07](https://confluence.sage.com/pages/viewpage.action?pageId=937951488).
- [Spain OpenAPI - commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/spain-einvoicing.api.yaml).
SND-G04: exact target and repetition. SND-G05: response correlation. SND-G07: cancellation contract and legal/source conflicts. This branch does not close SD-CANCEL01 or the separate public cancellation business-document review. No HTTP code is invented for an absent operation.
The referenced feature branch is contract evidence, not proof of a deployed Spain implementation. Resolve differences with older specs before implementation.

Source components: STORY-SEI-SND-010. These are coverage inputs, not separate delivery stories.

## ERP use cases

CUSTOMER INVOICE LIFECYCLE: CIL.7.1, CIL.7.2. Private-route CIL.8.1/8.2 are excluded despite source PHASE 1. CIL.9.1/9.2 and CIL.10.1/10.2 concern separate TBAI/VERI*FACTU fiscal work and are not implemented by this candidate.
