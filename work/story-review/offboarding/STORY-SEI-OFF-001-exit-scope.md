---
id: STORY-SEI-OFF-001
title: Offboarding - Agree which public access and services will end
type: story-draft
status: draft
owner: Jiaxin He
created: 2026-11-30
updated: 2026-11-30
confluence:
  publish: false
  page_id: ""
---

# Offboarding - Agree which public access and services will end

## Context

A business user or authorised representative chooses Disconnect or stop a service in the product. Confirm exactly which businesses, directions, environment and Sage services should end, and which must remain.

Before a planned stop, identify in-flight invoices, earlier reporting duties, shared credentials, retained records and independent contracts. Show the proposed end and remaining actions before confirmation. A partial exit must not remove another client's access or cancel a retained platform agreement.

The new branch exposes address reads and date/usage updates, not a complete customer-exit API. This story owns the exit request and inventory, not an invented DELETE or external deregistration call.

## Acceptance Criteria

### Scenario 1 - Confirm the selected exit scope (success)

GIVEN the caller may request exit for the selected business and services  
WHEN the product reviews the request  
THEN it records the exact selected scope and affected-work inventory  
AND shows what will stop, what remains, pending actions and owners for confirmation.

### Scenario 2 - Authority or scope is unclear (failure)

GIVEN permission or affected business/directions cannot be confirmed  
WHEN a planned stop is requested  
THEN changes remain held with the missing decision and owner  
AND unselected services and clients remain unchanged.

### Scenario 3 - Product-only or partial exit is selected (alternative)

GIVEN the customer ends one product or part of the setup  
WHEN consequences are assessed  
THEN retained platform agreements and shared dependencies are evaluated separately  
AND disabling a product preference is not claimed as completed full exit.

## Notes & References

- [SPEC-SEI-032 - Section 1, OFF-S01/06-10; OFF-01/02 and OFF-R17](https://confluence.sage.com/pages/viewpage.action?pageId=958536719).
- [SPEC-SEI-033 - Section 4, GAP-03/05/06 and public-access limits](https://confluence.sage.com/pages/viewpage.action?pageId=958536723).
- [Spain OpenAPI - commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/spain-einvoicing.api.yaml).

GAP-03: business/contract authority. GAP-05: exit terms and duties. GAP-06: Spain access rules. The branch does not establish an exit-case endpoint, initial workflow status or complete public deregistration operation.

The referenced feature branch is contract evidence, not proof of a deployed Spain implementation. Resolve differences with older specs before implementation.

## ERP use cases

MODIFYING COMPANY SETTINGS: MCS.2.1, MCS.9.1. Request and inventory coverage only. Removing configuration or disabling a preference is not proof that exit, reporting, contracts or record duties are complete.
