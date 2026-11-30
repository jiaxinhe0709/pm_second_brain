---
id: STORY-SEI-SND-010
title: Sending - Cancel an eligible earlier public submission
type: story-draft
status: draft
owner: Jiaxin He
created: 2026-11-30
updated: 2026-11-30
confluence:
  publish: false
  page_id: ""
---

# Sending - Cancel an eligible earlier public submission

## Context

An issuer may request cancellation of an eligible earlier public submission. Keep that action separate from cancelling a payment/rejection report and from TBAI/VERI*FACTU fiscal voiding.

The proposed spec requires both an allowed invoice state and a reason showing the operation did not take place. Full buyer rejection alone does not cancel the invoice. Preserve the exact earlier business, environment, destination and original/copy action.

The pinned Spain command schema defines SEND_INVOICE and REPORT_STATUS, not a generic invoice-cancellation command. No method, payload, wire status or successful cancellation response is established here. Keep this as a conditional draft until Architecture and Compliance approve the eligibility and public binding.

## Acceptance Criteria

### Scenario 1 - Cancellation support is not established (failure)

GIVEN no approved cancellation binding exists for the selected build and public contract  
WHEN the issuer requests invoice cancellation  
THEN the action remains unexecuted with the required Architecture/Compliance decision  
AND REPORT_STATUS is not used as an invented cancellation substitute.

### Scenario 2 - Proposed eligibility does not pass (failure)

GIVEN the operation took place, the state disallows cancellation or the earlier target is ambiguous  
WHEN cancellation is assessed  
THEN the request is held or refused with the permitted next action  
AND today's sender selection does not retarget the earlier submission.

### Scenario 3 - Qualified cancellation result is uncertain (recovery)

GIVEN a future approved cancellation operation may already have taken effect  
WHEN its result is lost  
THEN recovery checks that original attempt before any repeat  
AND does not create a replacement invoice to hide uncertainty.

### Scenario 4 - Approved cancellation is evidenced (success)

GIVEN the cancellation rules and actual contract are approved and the exact result is established  
WHEN Sending hands that result to Lifecycle  
THEN Lifecycle applies only the approved finality and numbering rules  
AND request receipt or a technical catalogue capability does not authorise fiscal-number reuse.

## Notes & References

- [SPEC-SEI-023 - Proposed cancellation eligibility; OUT-SPFE-R02 and SD-CANCEL01, including source conflicts](https://confluence.sage.com/pages/viewpage.action?pageId=937951484).
- [SPEC-SEI-024 - Section 2.4, proposed cancellation interaction; SND-G04/05/07](https://confluence.sage.com/pages/viewpage.action?pageId=937951488).
- [Spain OpenAPI - commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/spain-einvoicing.api.yaml).

SND-G04: exact target and repetition. SND-G05: response correlation. SND-G07: cancellation contract and legal/source conflicts. This branch does not close SD-CANCEL01 or the separate public cancellation business-document review. No HTTP code is invented for an absent operation.

The referenced feature branch is contract evidence, not proof of a deployed Spain implementation. Resolve differences with older specs before implementation.

## ERP use cases

CUSTOMER INVOICE LIFECYCLE: CIL.7.1, CIL.7.2. Private-route CIL.8.1/8.2 are excluded despite source PHASE 1. CIL.9.1/9.2 and CIL.10.1/10.2 concern separate TBAI/VERI*FACTU fiscal work and are not implemented by this candidate.
