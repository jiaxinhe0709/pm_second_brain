---
id: STORY-SEI-ONB-003
title: Onboarding - Obtain missing client approval for public setup
type: story-draft
status: draft
owner: Jiaxin He
created: 2026-11-30
updated: 2026-11-30
confluence:
  publish: false
  page_id: ""
---

# Onboarding - Obtain missing client approval for public setup

## Context

An accountant may need the client's approval before completing a public-setup action. Ask an eligible person only when the required decision is missing, and record which client, action and request version they approved.

Reuse a current decision for unchanged input. Expired, refused or withdrawn approval must not authorise later work. The new OpenAPI does not define a client-approval endpoint, notification or storage model; this story states the required approval behaviour for integration with the existing approval capability.

## Acceptance Criteria

### Scenario 1 - Reuse current approval (success)

GIVEN valid approval exists for the same client, action and request version  
WHEN setup checks whether approval is required  
THEN it reuses that decision without asking the client again  
AND still checks current official authority and action permission.

### Scenario 2 - Request a missing decision (alternative)

GIVEN the action requires approval and no valid decision is present  
WHEN the accountant starts that action  
THEN setup records a pending decision for the eligible approver  
AND dependent work does not start before the decision is supplied.

### Scenario 3 - Changed or withdrawn approval cannot be reused (failure)

GIVEN input changed or approval expired, was refused or was withdrawn  
WHEN the product attempts to resume setup  
THEN the affected step remains blocked  
AND returns the decision needed and its responsible actor.

### Scenario 4 - Client access ends while approval is pending (failure)

GIVEN the accountant no longer has access to the selected client  
WHEN another protected step is attempted  
THEN that work stops  
AND earlier evidence remains available only to a currently authorised owner.

## Notes & References

- [SPEC-SEI-038 - ONB-12, coordinate client approval and evidence](https://confluence.sage.com/pages/viewpage.action?pageId=936509725).
- [SPEC-SEI-039 - Section 2, GAP-03/04/06](https://confluence.sage.com/pages/viewpage.action?pageId=936509735).
- [Spain OpenAPI - commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/spain-einvoicing.api.yaml).

GAP-03: eligible approver and evidence. GAP-04: changed/repeated requests. GAP-06: existing approval interfaces. Do not copy France SIREN ownership or last-one-wins rules into Spain approval. No HTTP response is invented for an approval endpoint absent from this branch.

The referenced feature branch is contract evidence, not proof of a deployed Spain implementation. Resolve differences with older specs before implementation.

## ERP use cases

No exact client-approval case exists in the supplied ERP table. This is a spec-led dependency. Existing approval work may satisfy it after review; do not create duplicate implementation solely because this draft exists.
