---
id: STORY-SEI-OFF-009
title: Offboarding - End selected public access safely
type: story-draft
status: draft
owner: Jiaxin He
created: 2026-11-30
updated: 2026-11-30
related:
  - STORY-SEI-OFF-003
  - STORY-SEI-OFF-004
  - STORY-SEI-OFF-007
confluence:
  publish: false
  page_id: ""
---

# Offboarding - End selected public access safely

## Context

**Draft for review.**

At the agreed exit time, the business needs Sage to stop new work for the selected public-platform services and remove only the access included in the exit. Earlier invoice duties and unrelated clients or services must remain protected. Show which stop or removal actions are confirmed, pending or failed.

If a result is uncertain, establish what was stopped before repeating an action. Changing an address date alone does not prove that access has ended. The supported stop and release process still needs qualification; do not assume public deregistration, delete evidence or automatically restore removed access.

## Acceptance Criteria

### Scenario 1 - [API contract] Save an authorised stop-related address date (success)

GIVEN the authorised caller supplies the required address PUT headers/body, matching data.id/addressValue, unchanged type/value/connectionId and a permitted endDate  
WHEN it calls PUT /datasets/{datasetId}/accesspoints/{accessPointId}/addresses/{addressValue}  
THEN the API returns 200 with updated address metadata  
AND the caller does not treat that result as proof of a complete sending or collection stop.

### Scenario 2 - [Business control] Existing send is in progress or uncertain (alternative)

GIVEN a send was accepted or may already have taken effect  
WHEN the confirmed stop boundary is crossed  
THEN it remains associated with the original context and recovery owner  
AND it is not replayed through another route because of queue or request time.

### Scenario 3 - [Business control] Late old-route evidence arrives (alternative)

GIVEN earlier work produces late invoice or status evidence after the stop  
WHEN the permitted historical path receives it  
THEN source identity and duplicate checks remain applied  
AND it is not discarded or turned into a new business invoice.

### Scenario 4 - [Business control] Actual stop effect cannot be established (failure)

GIVEN a requested change may have happened but its downstream effect is unknown  
WHEN exit progress is returned  
THEN the uncertainty and recovery owner remain visible  
AND a saved date is not reported as proof that all new work stopped.

### Scenario 5 - [Contract gap] Supported selected release is confirmed (success)

GIVEN the exact release is authorised and earlier-work dependencies are satisfied  
WHEN the supported action has reliable completion evidence  
THEN only the selected Sage access is marked ended  
AND retained clients, services and independent contracts remain unchanged.

### Scenario 6 - [Business control] Access or credentials are shared (failure)

GIVEN the requested removal would affect retained authorised work  
WHEN release is assessed  
THEN a supported narrower action is used or release remains held with an owner  
AND the whole shared connection or credential is not deleted.

### Scenario 7 - [Contract gap] No supported automated operation exists (alternative)

GIVEN the branch and selected public binding do not establish the needed removal  
WHEN the exit action is planned  
THEN a permitted manual step, owner and required evidence are identified  
AND no fictional DELETE or SPFE deregistration result is reported.

### Scenario 8 - [Business control] Only metadata or acknowledgement is available (failure)

GIVEN the evidence is only an address update, acknowledgement or missing address  
WHEN completed release is assessed  
THEN the original action and actual effect are reconciled first  
AND dependent removal remains pending until supported evidence resolves it.

### Scenario 9 - [Business control] Original exit effect is established (recovery)

GIVEN the original operation and exact selected scope are retained  
WHEN reliable supported evidence establishes its actual result  
THEN completed work is recorded once and only safe remaining work resumes  
AND earlier invoice identities and unselected services stay unchanged.

### Scenario 10 - [API contract] Saved address read cannot establish complete exit (failure)

GIVEN address metadata is the only supported evidence available for the selected exit  
WHEN the authorised caller uses GET /datasets/{datasetId}/accesspoints/{accessPointId}/addresses/{addressValue}  
THEN a 200 response establishes only the saved address resource and a documented 404 establishes only that it was not found  
AND neither response proves complete offboarding or permits dependent credential removal.

### Scenario 11 - [Business control] Pending exit is cancelled (alternative)

GIVEN the customer asks to cancel unfinished exit  
WHEN its actual earlier effects are reviewed  
THEN only reversible work proven safe is stopped  
AND reversing a completed external change needs a new controlled decision.

### Scenario 12 - [Business control] Compromised access needs immediate containment (failure)

GIVEN current incident authority permits containment  
WHEN unsafe access is identified  
THEN affected unsafe access is stopped without waiting for planned handover  
AND unavailable historical paths, notices and recovery duties are recorded without claiming a completed switch.

## Notes & References

**Local review only. Not approved for Jira publication.**

API contract scenarios describe the pinned feature-branch contract, not verified deployment. Business control scenarios state product requirements; they are not claims of a documented endpoint. Contract gap scenarios require an agreed interface or mapping before implementation.

API examples assume authentication, dataset permission and valid path identifiers. Documented JSON request bodies use application/vnd.api+json. Include Idempotency-Key where required; this alone does not prove a replay guarantee beyond the documented operation.

Only the address metadata update/read is documented here. No address DELETE, complete stop/release command, complete offboarding operation or SPFE deregistration is defined by the pinned Global API. Country/service effects must be qualified separately. Changing endDate, receiving 200 or no longer finding an address does not prove that all new sending/collection stopped.

- [SPEC-SEI-032 - Section 3, what stops at cutoff; OFF-04, OFF-R11 and OFF-A14/15](https://confluence.sage.com/pages/viewpage.action?pageId=958536719).
- [SPEC-SEI-033 - Stop/reconciliation qualification; GAP-01/02/06](https://confluence.sage.com/pages/viewpage.action?pageId=958536723).
- [Spain OpenAPI - commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/spain-einvoicing.api.yaml).
GAP-01: stop/removal contract. GAP-02: actual observation and races. GAP-06: Spain continuity rules. Address PUT has no authority to alter issued invoices or reassign uncertain external work automatically.
The referenced feature branch is contract evidence, not proof of a deployed Spain implementation. Resolve differences with older specs before implementation.
- [SPEC-SEI-032 - OFF-06, OFF-S01/07 and OFF-A20/23/26, independent release](https://confluence.sage.com/pages/viewpage.action?pageId=958536719).
- [SPEC-SEI-033 - Sections 3.1/3.3 and GAP-01/02/03/06, public contract limits](https://confluence.sage.com/pages/viewpage.action?pageId=958536723).
GAP-01: supported scope. GAP-02: completion/recovery. GAP-03: shared access/contract relationships. GAP-06: public representation. No default certificate revocation or external agreement termination is implied.
- [SPEC-SEI-032 - OFF-08, OFF-S10 and OFF-A22/23, recovery and incident entry](https://confluence.sage.com/pages/viewpage.action?pageId=958536719).
- [SPEC-SEI-033 - Section 2.2 and GAP-02/03/05, unknown removal and operations evidence](https://confluence.sage.com/pages/viewpage.action?pageId=958536723).
GAP-02: original-effect observation. GAP-03: incident/business authority. GAP-05: support and continuing-duty recovery. No undocumented rollback endpoint or automatic return to an earlier route is introduced.

Source components: STORY-SEI-OFF-003, STORY-SEI-OFF-004, STORY-SEI-OFF-007. These are coverage inputs, not separate delivery stories.

## ERP use cases

MODIFYING COMPANY SETTINGS: MCS.2.1, MCS.9.1. Selected new-work stop only; a local configuration change does not establish public-side effects or completed historical work.

MODIFYING COMPANY SETTINGS: MCS.2.1, MCS.2.2. No promise of a DELETE endpoint for SPFE, automatic mandate withdrawal or cancellation of a separate product/platform contract.

MODIFYING COMPANY SETTINGS: MCS.2.2. Adjacent exit-recovery mapping. The table has no exact compromised-access case; incident handling follows the owning spec and existing Security/Operations processes.
