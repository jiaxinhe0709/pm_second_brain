---
id: STORY-SEI-ONB-005
title: Onboarding - Keep public-platform test and production setup separate
type: story-draft
status: draft
owner: Jiaxin He
created: 2026-11-30
updated: 2026-11-30
confluence:
  publish: false
  page_id: ""
---

# Onboarding - Keep public-platform test and production setup separate

## Context

Products can test Spain public-platform flows before using production. Each address, credential reference, readiness result and invoice action must remain bound to its intended environment.

The contract's dataset, access-point and connection identifiers are references, not proof of environment or permission. Confirm the selected environment through trusted configuration and the permitted credential binding. A successful PRE check must not mark production ready or send a production request.

## Acceptance Criteria

### Scenario 1 - Run public setup in the selected test environment (success)

GIVEN the product selected a permitted test dataset, access point and credential binding  
WHEN it creates or reads the Spain address  
THEN only the configured test integration is used  
AND production setup and readiness remain unchanged.

### Scenario 2 - Reject a cross-environment binding (failure)

GIVEN a setup or invoice request combines references from incompatible environments  
WHEN protected execution is assessed  
THEN dependent work stops before a call to the wrong environment  
AND returns the required configuration correction without exposing protected values.

### Scenario 3 - Do not promote test evidence to production (alternative)

GIVEN the public test checks passed  
WHEN the product reads readiness results  
THEN it identifies that evidence as test-only  
AND production still requires its own access and operating evidence.

### Scenario 4 - Keep Spain settings out of another country (success)

GIVEN the shared API also serves another country  
WHEN Spain environment configuration or validation changes  
THEN the other country's service bindings and behaviour remain unchanged.

## Notes & References

- [SPEC-SEI-038 - Section 4, ONB-R01/03/12/14/24, environment and country separation](https://confluence.sage.com/pages/viewpage.action?pageId=936509725).
- [SPEC-SEI-039 - Section 2, GAP-02/06/08](https://confluence.sage.com/pages/viewpage.action?pageId=936509735).
- [Spain OpenAPI - commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/spain-einvoicing.api.yaml).

GAP-02: Spain environment/service identifiers. GAP-06: credential and environment binding. GAP-08: actual build and supported environments. The branch does not define a new environment-check endpoint or a specific business error code for every mismatch.

The referenced feature branch is contract evidence, not proof of a deployed Spain implementation. Resolve differences with older specs before implementation.

## ERP use cases

No exact environment-isolation case exists in the supplied ERP table. Add these checks to each affected journey's testing; the draft does not claim that a separate implementation is required.
