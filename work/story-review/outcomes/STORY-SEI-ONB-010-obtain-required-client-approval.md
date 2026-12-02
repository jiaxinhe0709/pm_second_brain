---
id: STORY-SEI-ONB-010
title: Onboarding - Obtain required client approval
type: story-draft
status: draft
owner: Jiaxin He
created: 2026-11-30
updated: 2026-11-30
related:
  - STORY-SEI-ONB-003
confluence:
  publish: false
  page_id: ""
---

# Onboarding - Obtain required client approval

## Context

**Draft for review.**

An accountant may need the client's approval before starting a selected setup action. The decision must identify the client and action, and be given by a permitted approver. A missing, refused, expired or withdrawn approval must not let dependent work proceed.

Client approval is separate from permission to access a dataset and from legal authority to represent the business. The approval workflow and its API contract are not defined by the current Spain address API.

## Acceptance Criteria

### Scenario 1 - [Business control] Reuse current approval (success)

GIVEN valid approval exists for the same client, action and request version  
WHEN setup checks whether approval is required  
THEN it reuses that decision without asking the client again  
AND still checks current official authority and action permission.

### Scenario 2 - [Contract gap] Request a missing decision (alternative)

GIVEN the selected action requires client approval and no valid decision is available  
WHEN the approval workflow and interface are designed  
THEN identify the permitted approver, decision input, request version, result and refusal/expiry behaviour  
AND keep dependent setup blocked until the required decision is established. No endpoint, pending resource or HTTP status is asserted by this draft.

### Scenario 3 - [Business control] Changed or withdrawn approval cannot be reused (failure)

GIVEN input changed or approval expired, was refused or was withdrawn  
WHEN the product attempts to resume setup  
THEN the affected step remains blocked  
AND returns the decision needed and its responsible actor.

### Scenario 4 - [Business control] Client access ends while approval is pending (failure)

GIVEN the accountant no longer has access to the selected client  
WHEN another protected step is attempted  
THEN that work stops  
AND earlier evidence remains available only to a currently authorised owner.

### Scenario 5 - [Business control] Run public setup in the selected test environment (success)

GIVEN the product selected a permitted test dataset, access point and credential binding  
WHEN it creates or reads the Spain address  
THEN only the configured test integration is used  
AND production setup and readiness remain unchanged.

### Scenario 6 - [Business control] Reject a cross-environment binding (failure)

GIVEN a setup or invoice request combines references from incompatible environments  
WHEN protected execution is assessed  
THEN dependent work stops before a call to the wrong environment  
AND returns the required configuration correction without exposing protected values.

### Scenario 7 - [Business control] Do not promote test evidence to production (alternative)

GIVEN the public test checks passed  
WHEN the product reads readiness results  
THEN it identifies that evidence as test-only  
AND production still requires its own access and operating evidence.

### Scenario 8 - [Business control] Keep Spain settings out of another country (success)

GIVEN the shared API also serves another country  
WHEN Spain environment configuration or validation changes  
THEN the other country's service bindings and behaviour remain unchanged.

## Notes & References

**Local review only. Not approved for Jira publication.**

API contract scenarios describe the pinned feature-branch contract, not verified deployment. Business control scenarios state product requirements; they are not claims of a documented endpoint. Contract gap scenarios require an agreed interface or mapping before implementation.

API examples assume authentication, dataset permission and valid path identifiers. Documented JSON request bodies use application/vnd.api+json. Include Idempotency-Key where required; this alone does not prove a replay guarantee beyond the documented operation.

These scenarios specify approval and isolation controls, not an existing approval endpoint. Define the caller, approval request, decision resource, observable result and error contract before this is ready for API implementation. Do not infer approval from a 201 address response or a successful login.

- [SPEC-SEI-038 - ONB-12, coordinate client approval and evidence](https://confluence.sage.com/pages/viewpage.action?pageId=936509725).
- [SPEC-SEI-039 - Section 2, GAP-03/04/06](https://confluence.sage.com/pages/viewpage.action?pageId=936509735).
- [Spain OpenAPI - commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/spain-einvoicing.api.yaml).
GAP-03: eligible approver and evidence. GAP-04: changed/repeated requests. GAP-06: existing approval interfaces. Do not copy France SIREN ownership or last-one-wins rules into Spain approval. No HTTP response is invented for an approval endpoint absent from this branch.
The referenced feature branch is contract evidence, not proof of a deployed Spain implementation. Resolve differences with older specs before implementation.
- [SPEC-SEI-038 - Section 4, ONB-R01/03/12/14/24, environment and country separation](https://confluence.sage.com/pages/viewpage.action?pageId=936509725).
- [SPEC-SEI-039 - Section 2, GAP-02/06/08](https://confluence.sage.com/pages/viewpage.action?pageId=936509735).
GAP-02: Spain environment/service identifiers. GAP-06: credential and environment binding. GAP-08: actual build and supported environments. The branch does not define a new environment-check endpoint or a specific business error code for every mismatch.

Source components: STORY-SEI-ONB-003. These are coverage inputs, not separate delivery stories.
Shared control references: STORY-SEI-ONB-005. Their applicable scenarios are included above.

## ERP use cases

No exact client-approval case exists in the supplied ERP table. This is a spec-led dependency. Existing approval work may satisfy it after review; do not create duplicate implementation solely because this draft exists.

No exact environment-isolation case exists in the supplied ERP table. Add these checks to each affected journey's testing; the draft does not claim that a separate implementation is required.
