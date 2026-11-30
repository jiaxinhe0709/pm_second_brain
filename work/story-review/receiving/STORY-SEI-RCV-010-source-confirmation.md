---
id: STORY-SEI-RCV-010
title: Receiving - Confirm to the public source only where required
type: story-draft
status: draft
owner: Jiaxin He
created: 2026-11-27
updated: 2026-11-30
confluence:
  publish: false
  page_id: ""
---

# Receiving - Confirm to the public source only where required

## Context

A source acknowledgement may be needed after a receiving step, but only when the selected public contract defines it. Keep source acknowledgement, ERP receipt and buyer acceptance as different results.

The new API's REQUEST/PUBLISH modes prevent command loops; they do not establish an AEAT receiving acknowledgement. SEND_INVOICE and REPORT_STATUS are not a generic source-confirmation command. Determine whether any separate public action is required before creating implementation work.

## Acceptance Criteria

### Scenario 1 - No separate public acknowledgement is required (alternative)

GIVEN the reviewed public contract requires no separate confirmation  
WHEN receiving completes the relevant step  
THEN no invented acknowledgement is sent  
AND the qualification decision is retained for deferring separate implementation.

### Scenario 2 - A separate acknowledgement is required and supported (success)

GIVEN an actual public contract defines the acknowledgement and its prerequisite point  
WHEN that point is reached with current authority  
THEN only the supported operation is applied  
AND its original attempt and evidenced outcome are retained separately.

### Scenario 3 - Acknowledgement effect is uncertain (failure)

GIVEN a required external acknowledgement may already have taken effect  
WHEN recovery cannot establish its original result or a safe repeat  
THEN it stays unresolved with a manual owner and next action  
AND no generic status report or repeat is used to hide the uncertainty.

### Scenario 4 - Source outcome is recorded (success)

GIVEN the source acknowledgement has an evidenced result  
WHEN that result is exposed  
THEN it describes only the source outcome proved by the evidence  
AND does not imply ERP receipt or commercial acceptance.

## Notes & References

- [SPEC-SEI-026 - Section 3.2, receiving handoff; RCV-08](https://confluence.sage.com/pages/viewpage.action?pageId=943980648).
- [SPEC-SEI-027 - Section 4, open engineering decisions; RET-G02/06/09](https://confluence.sage.com/pages/viewpage.action?pageId=943980652).
- [Spain OpenAPI - commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/spain-einvoicing.api.yaml).

RET-G02: actual read/acknowledgement effects. RET-G06: public contract applicability. RET-G09: recovery owner. No API endpoint, payload or HTTP response is assumed for an acknowledgement absent from this branch.

The referenced feature branch is contract evidence, not proof of a deployed Spain implementation. Resolve differences with older specs before implementation.

## ERP use cases

No exact ERP case. SIR.1.5 is adjacent receiving context, not evidence that a source acknowledgement is required. Add acceptance trace only after qualification.
