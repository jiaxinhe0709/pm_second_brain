---
id: STORY-SEI-ONB-007
title: Onboarding - Return public setup results without starting platform use
type: story-draft
status: draft
owner: Jiaxin He
created: 2026-11-30
updated: 2026-11-30
confluence:
  publish: false
  page_id: ""
---

# Onboarding - Return public setup results without starting platform use

## Context

After setup, the product needs the saved address configuration without accidentally starting invoice work. Read it through the single-address GET operation. Return its effective dates, usage and existing connection reference; do not return the submitted auditData.

Where a permitted configuration change is requested, the address PUT accepts only `effectiveDate`, `endDate` and `usage`. Its `data.id` must match `addressValue`, and the existing connectionId must not change. The documented usage values are `SEND` and `EREPORTING`; do not invent a `RECEIVE` value.

Saved configuration is not proof of public access, active routing or an automatic-send schedule. This story does not start collection or send an invoice because setup completed.

## Acceptance Criteria

### Scenario 1 - Read saved setup without executing invoice work (success)

GIVEN an authorised product requests a saved Spanish address  
WHEN the single-address GET completes  
THEN the API returns 200 with the documented configuration  
AND does not create a sending command, start collection or return auditData.

### Scenario 2 - Update a supported address setting (success)

GIVEN the product may update the existing address and supplies current auditData  
AND data.id matches addressValue and the existing connectionId is unchanged  
WHEN it calls PUT with permitted dates or usage  
THEN the API returns 200 with the updated address  
AND only the requested mutable metadata changes.

### Scenario 3 - Attempt an immutable or unsupported change (failure)

GIVEN the request changes the address type, value or connectionId, mismatches data.id or supplies an unsupported usage value  
WHEN the address PUT is validated  
THEN the API returns the documented validation or conflict error  
AND does not silently rebind the address or manufacture receiving readiness.

### Scenario 4 - Existing configuration does not establish readiness (alternative)

GIVEN an address is saved but a required public permission or access check remains unresolved  
WHEN setup results are displayed  
THEN the saved configuration remains readable  
AND the affected function remains unconfirmed with its next action rather than being marked ready.

## Notes & References

- [SPEC-SEI-038 - ONB-10/11 setup results and ONB-07 separate platform-use decision](https://confluence.sage.com/pages/viewpage.action?pageId=936509725).
- [SPEC-SEI-039 - Section 2, GAP-02/05/08; public applicability and separate activation](https://confluence.sage.com/pages/viewpage.action?pageId=936509735).
- [Spain OpenAPI - commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/spain-einvoicing.api.yaml).

GAP-02: Phase 1 usage/resource interpretation. GAP-05: readiness versus saved configuration. GAP-08: supported build. API support for dates/usage does not by itself enable the broader platform-use transition described in later-phase specs.

The referenced feature branch is contract evidence, not proof of a deployed Spain implementation. Resolve differences with older specs before implementation.

## ERP use cases

ONBOARDING: ON.3.5, ON.7.1, ON.9.1, ON.9.2. Partial mapping only. Product preferences, automatic sending and route activation are not completed by returning setup results. The Phase 1 usage contract remains an explicit open decision.
