---
id: STORY-SEI-RCV-003
title: Receiving - Capture and check the invoice for the intended recipient
type: story-draft
status: draft
owner: Jiaxin He
created: 2026-11-27
updated: 2026-11-30
confluence:
  publish: false
  page_id: ""
---

# Receiving - Capture and check the invoice for the intended recipient

## Context

An incoming file must belong to the intended business and pass the required integrity, safety and format checks before dependent ERP processing. Save the exact source file or an approved immutable reference before later work can fail.

An authorised connector may use operation PUBLISH to record the incoming invoice in the API. Resource creation and upload acceptance are not proof that the content is safe or valid. Preserve separate invalid, unsupported, unsafe and unfinished findings; do not turn an unfinished check into success.

Validate the file with external XML entities and network resolution disabled. An error after capture must recover from the saved evidence rather than fetch or create the same invoice again.

## Acceptance Criteria

### Scenario 1 - Captured file passes required checks (success)

GIVEN the file source, intended business and environment are verified  
WHEN recipient, integrity, safety and received-format checks all pass  
THEN eligible dependent processing can continue from the saved source evidence  
AND any PUBLISH result remains separate from those content-check results.

### Scenario 2 - Recipient does not match the selected business (failure)

GIVEN the file cannot be matched to the intended recipient and product context  
WHEN intake eligibility is checked  
THEN protected disclosure and ERP delivery are held  
AND the mismatch and responsible owner are returned without leaking another client's file.

### Scenario 3 - Content is unsafe, corrupt or invalid (failure)

GIVEN a required safety, integrity or format check fails  
WHEN processing attempts to continue  
THEN only the affected work is restricted with an actionable result  
AND the original evidence is retained for authorised investigation without resolving external XML content.

### Scenario 4 - Check is pending or later processing fails (recovery)

GIVEN source capture succeeded but a required check is unfinished or later handoff failed  
WHEN recovery runs  
THEN pending validation remains pending and only affected work is resumed  
AND successful capture is not undone or duplicated.

## Notes & References

- [SPEC-SEI-026 - Section 3.2, receiving handoff; RCV-01-05](https://confluence.sage.com/pages/viewpage.action?pageId=943980648).
- [SPEC-SEI-027 - Section 4, open engineering decisions; RET-G01/04/06/07/09](https://confluence.sage.com/pages/viewpage.action?pageId=943980652).
- [Spain OpenAPI - commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/spain-einvoicing.api.yaml).

RET-G01: recipient mapping. RET-G04: source-file binding. RET-G06: public input. RET-G07: actual validation profiles/rules. RET-G09: durable capture/recovery. The branch does not define a scan-result field or validate safe UBL merely by accepting application/xml. Phase 1 must not invoke Phase 3 receiving conversion.

The referenced feature branch is contract evidence, not proof of a deployed Spain implementation. Resolve differences with older specs before implementation.

## ERP use cases

SUPPLIER INVOICE RECEIPT: SIR.1.5. SUPPLIER INVOICE LIFECYCLE: SIL.1.1. These are intake prerequisites, not complete coverage of download, status interpretation or ERP accounting.
