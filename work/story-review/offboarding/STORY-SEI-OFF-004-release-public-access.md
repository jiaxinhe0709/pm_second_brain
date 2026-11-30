---
id: STORY-SEI-OFF-004
title: Offboarding - Remove only the selected Sage public access
type: story-draft
status: draft
owner: Jiaxin He
created: 2026-11-30
updated: 2026-11-30
confluence:
  publish: false
  page_id: ""
---

# Offboarding - Remove only the selected Sage public access

## Context

After the planned-stop and earlier-duty checks, end only the selected Sage public access. Keep product entitlement, platform agreement, official representation and protected credential release as separate actions and results.

The branch permits selected address metadata updates but defines no address DELETE, credential-deletion or SPFE deregistration operation. Do not use a whole-connection removal merely because a narrower change is needed. Retained businesses, directions and historical duties may share that dependency.

If automation is unsupported, use only a permitted manual step with an owner and completion evidence. An acknowledgement, absent address or changed date alone is not completed exit.

## Acceptance Criteria

### Scenario 1 - Supported selected release is confirmed (success)

GIVEN the exact release is authorised and earlier-work dependencies are satisfied  
WHEN the supported action has reliable completion evidence  
THEN only the selected Sage access is marked ended  
AND retained clients, services and independent contracts remain unchanged.

### Scenario 2 - Access or credentials are shared (failure)

GIVEN the requested removal would affect retained authorised work  
WHEN release is assessed  
THEN a supported narrower action is used or release remains held with an owner  
AND the whole shared connection or credential is not deleted.

### Scenario 3 - No supported automated operation exists (alternative)

GIVEN the branch and selected public binding do not establish the needed removal  
WHEN the exit action is planned  
THEN a permitted manual step, owner and required evidence are identified  
AND no fictional DELETE or SPFE deregistration result is reported.

### Scenario 4 - Only metadata or acknowledgement is available (failure)

GIVEN the evidence is only an address update, acknowledgement or missing address  
WHEN completed release is assessed  
THEN the original action and actual effect are reconciled first  
AND dependent removal remains pending until supported evidence resolves it.

## Notes & References

- [SPEC-SEI-032 - OFF-06, OFF-S01/07 and OFF-A20/23/26, independent release](https://confluence.sage.com/pages/viewpage.action?pageId=958536719).
- [SPEC-SEI-033 - Sections 3.1/3.3 and GAP-01/02/03/06, public contract limits](https://confluence.sage.com/pages/viewpage.action?pageId=958536723).
- [Spain OpenAPI - commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/spain-einvoicing.api.yaml).

GAP-01: supported scope. GAP-02: completion/recovery. GAP-03: shared access/contract relationships. GAP-06: public representation. No default certificate revocation or external agreement termination is implied.

The referenced feature branch is contract evidence, not proof of a deployed Spain implementation. Resolve differences with older specs before implementation.

## ERP use cases

MODIFYING COMPANY SETTINGS: MCS.2.1, MCS.2.2. No promise of a DELETE endpoint for SPFE, automatic mandate withdrawal or cancellation of a separate product/platform contract.
