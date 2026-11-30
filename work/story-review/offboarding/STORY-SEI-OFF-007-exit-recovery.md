---
id: STORY-SEI-OFF-007
title: Offboarding - Recover uncertain exit results and contain unsafe access
type: story-draft
status: draft
owner: Jiaxin He
created: 2026-11-30
updated: 2026-11-30
confluence:
  publish: false
  page_id: ""
---

# Offboarding - Recover uncertain exit results and contain unsafe access

## Context

A setup-ending action may time out after an external effect. Keep its original request, selected scope and known results. Check that effect before another removal or reversal rather than deleting/recreating setup.

The address GET can read saved metadata, but cannot independently prove every public-side access or mandate result. A completed change needs a newly authorised controlled reversal; cancelling unfinished work can stop only what is safe to stop.

An incident responder may contain compromised access immediately under incident authority without waiting for planned historical handover. Record the resulting access gaps and duty-recovery owners. Containment does not approve another platform or prove continuity.

## Acceptance Criteria

### Scenario 1 - Original exit effect is established (recovery)

GIVEN the original operation and exact selected scope are retained  
WHEN reliable supported evidence establishes its actual result  
THEN completed work is recorded once and only safe remaining work resumes  
AND earlier invoice identities and unselected services stay unchanged.

### Scenario 2 - Saved address read cannot establish complete exit (failure)

GIVEN a 200 address GET, missing address or local date is the only evidence  
WHEN downstream exit completion remains unconfirmed  
THEN the affected result stays pending with its evidence owner  
AND dependent credential removal or blind repeated changes are blocked.

### Scenario 3 - Pending exit is cancelled (alternative)

GIVEN the customer asks to cancel unfinished exit  
WHEN its actual earlier effects are reviewed  
THEN only reversible work proven safe is stopped  
AND reversing a completed external change needs a new controlled decision.

### Scenario 4 - Compromised access needs immediate containment (failure)

GIVEN current incident authority permits containment  
WHEN unsafe access is identified  
THEN affected unsafe access is stopped without waiting for planned handover  
AND unavailable historical paths, notices and recovery duties are recorded without claiming a completed switch.

## Notes & References

- [SPEC-SEI-032 - OFF-08, OFF-S10 and OFF-A22/23, recovery and incident entry](https://confluence.sage.com/pages/viewpage.action?pageId=958536719).
- [SPEC-SEI-033 - Section 2.2 and GAP-02/03/05, unknown removal and operations evidence](https://confluence.sage.com/pages/viewpage.action?pageId=958536723).
- [Spain OpenAPI - commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/spain-einvoicing.api.yaml).

GAP-02: original-effect observation. GAP-03: incident/business authority. GAP-05: support and continuing-duty recovery. No undocumented rollback endpoint or automatic return to an earlier route is introduced.

The referenced feature branch is contract evidence, not proof of a deployed Spain implementation. Resolve differences with older specs before implementation.

## ERP use cases

MODIFYING COMPANY SETTINGS: MCS.2.2. Adjacent exit-recovery mapping. The table has no exact compromised-access case; incident handling follows the owning spec and existing Security/Operations processes.
