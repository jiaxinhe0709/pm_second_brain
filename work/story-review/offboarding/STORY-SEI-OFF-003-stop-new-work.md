---
id: STORY-SEI-OFF-003
title: Offboarding - Stop new public work at a confirmed boundary
type: story-draft
status: draft
owner: Jiaxin He
created: 2026-11-30
updated: 2026-11-30
confluence:
  publish: false
  page_id: ""
---

# Offboarding - Stop new public work at a confirmed boundary

## Context

A planned stop needs an observed boundary after which the selected Sage service starts no new work. Record its time zone and how queued, accepted and uncertain invoices are assigned.

Where the agreed implementation uses address metadata, PUT can save endDate, effectiveDate or usage with current auditData, matching data.id/addressValue and unchanged connectionId. Its 200 response confirms the address update, not every downstream stop or public-side effect.

Keep accepted or uncertain sends with their original route and attempt. Late incoming evidence is handled through a permitted historical path rather than discarded. This story does not switch the customer to a private platform.

## Acceptance Criteria

### Scenario 1 - Save an authorised stop-related address date (success)

GIVEN the selected stop uses a supported address-date update with current permission and required auditData  
WHEN the product PUTs the permitted endDate with the matching address identity  
THEN the API returns 200 with updated address metadata  
AND actual sending/collection-stop effects are confirmed separately before exit is called complete.

### Scenario 2 - Existing send is in progress or uncertain (alternative)

GIVEN a send was accepted or may already have taken effect  
WHEN the confirmed stop boundary is crossed  
THEN it remains associated with the original context and recovery owner  
AND it is not replayed through another route because of queue or request time.

### Scenario 3 - Late old-route evidence arrives (alternative)

GIVEN earlier work produces late invoice or status evidence after the stop  
WHEN the permitted historical path receives it  
THEN source identity and duplicate checks remain applied  
AND it is not discarded or turned into a new business invoice.

### Scenario 4 - Actual stop effect cannot be established (failure)

GIVEN a requested change may have happened but its downstream effect is unknown  
WHEN exit progress is returned  
THEN the uncertainty and recovery owner remain visible  
AND a saved date is not reported as proof that all new work stopped.

## Notes & References

- [SPEC-SEI-032 - Section 3, what stops at cutoff; OFF-04, OFF-R11 and OFF-A14/15](https://confluence.sage.com/pages/viewpage.action?pageId=958536719).
- [SPEC-SEI-033 - Stop/reconciliation qualification; GAP-01/02/06](https://confluence.sage.com/pages/viewpage.action?pageId=958536723).
- [Spain OpenAPI - commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/spain-einvoicing.api.yaml).

GAP-01: stop/removal contract. GAP-02: actual observation and races. GAP-06: Spain continuity rules. Address PUT has no authority to alter issued invoices or reassign uncertain external work automatically.

The referenced feature branch is contract evidence, not proof of a deployed Spain implementation. Resolve differences with older specs before implementation.

## ERP use cases

MODIFYING COMPANY SETTINGS: MCS.2.1, MCS.9.1. Selected new-work stop only; a local configuration change does not establish public-side effects or completed historical work.
