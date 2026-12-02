---
id: STORY-SEI-OFF-008
title: Offboarding - Agree exit scope and earlier invoice duties
type: story-draft
status: draft
owner: Jiaxin He
created: 2026-11-30
updated: 2026-11-30
related:
  - STORY-SEI-OFF-001
  - STORY-SEI-OFF-002
confluence:
  publish: false
  page_id: ""
---

# Offboarding - Agree exit scope and earlier invoice duties

## Context

**Draft for review.**

A business wants to stop using selected public-platform services through Sage, or an accountant needs to end access for one client. Before anything stops, agree which client, services and environment are affected and when the exit takes effect. Identify unfinished invoices and reports, and agree who will complete each remaining duty.

Ending services must not abandon earlier invoice obligations, delete evidence or remove another client's access. The agreed scope and responsibilities must be clear before access is stopped.

## Acceptance Criteria

### Scenario 1 - [Business control] Confirm the selected exit scope (success)

GIVEN the caller may request exit for the selected business and services  
WHEN the product reviews the request  
THEN it records the exact selected scope and affected-work inventory  
AND shows what will stop, what remains, pending actions and owners for confirmation.

### Scenario 2 - [Business control] Authority or scope is unclear (failure)

GIVEN permission or affected business/directions cannot be confirmed  
WHEN a planned stop is requested  
THEN changes remain held with the missing decision and owner  
AND unselected services and clients remain unchanged.

### Scenario 3 - [Business control] Product-only or partial exit is selected (alternative)

GIVEN the customer ends one product or part of the setup  
WHEN consequences are assessed  
THEN retained platform agreements and shared dependencies are evaluated separately  
AND disabling a product preference is not claimed as completed full exit.

### Scenario 4 - [Business control] Earlier duties have confirmed continuation (success)

GIVEN unfinished invoice or reporting duties exist  
WHEN planned access removal is reviewed  
THEN each duty has a permitted actor, usable channel, due date and evidence  
AND any receiving owner accepts the transferred responsibility.

### Scenario 5 - [Business control] Required historical access is missing (failure)

GIVEN removing access would prevent an earlier required duty and no valid alternative is confirmed  
WHEN planned release is assessed  
THEN that dependent removal remains held with an owner  
AND subscription or support expiry does not mark the duty complete.

### Scenario 6 - [Business control] Files are retrieved but duties are not accepted (alternative)

GIVEN an authorised recipient obtains invoice detail or files  
WHEN historical handover is assessed  
THEN file access and delivery are recorded separately  
AND public authority, operational capability and accepted duties still need evidence.

### Scenario 7 - [Business control] Closure does not require another platform (alternative)

GIVEN Legal/Tax approves closure evidence and future-receipt treatment  
WHEN exit prerequisites are assessed  
THEN the approved no-destination decision is retained  
AND earlier work remains assigned without forced replacement-platform onboarding.

## Notes & References

**Local review only. Not approved for Jira publication.**

API contract scenarios describe the pinned feature-branch contract, not verified deployment. Business control scenarios state product requirements; they are not claims of a documented endpoint. Contract gap scenarios require an agreed interface or mapping before implementation.

API examples assume authentication, dataset permission and valid path identifiers. Documented JSON request bodies use application/vnd.api+json. Include Idempotency-Key where required; this alone does not prove a replay guarantee beyond the documented operation.

These scenarios are exit-planning and earlier-duty controls. The pinned APIs have no exit-plan, affected-work inventory, approval or responsibility-transfer operation. Define the caller and observable plan/result contract if automated coordination is required. Do not treat an address GET as confirmation of an approved exit plan.

- [SPEC-SEI-032 - Section 1, OFF-S01/06-10; OFF-01/02 and OFF-R17](https://confluence.sage.com/pages/viewpage.action?pageId=958536719).
- [SPEC-SEI-033 - Section 4, GAP-03/05/06 and public-access limits](https://confluence.sage.com/pages/viewpage.action?pageId=958536723).
- [Spain OpenAPI - commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/spain-einvoicing.api.yaml).
GAP-03: business/contract authority. GAP-05: exit terms and duties. GAP-06: Spain access rules. The branch does not establish an exit-case endpoint, initial workflow status or complete public deregistration operation.
The referenced feature branch is contract evidence, not proof of a deployed Spain implementation. Resolve differences with older specs before implementation.
- [SPEC-SEI-032 - OFF-03/05, OFF-S01/09 and OFF-A25/26/28, continuing-work checks](https://confluence.sage.com/pages/viewpage.action?pageId=958536719).
- [SPEC-SEI-033 - Historical processing and GAP-03/05/06](https://confluence.sage.com/pages/viewpage.action?pageId=958536723).
GAP-03: usable continuing access. GAP-05: accepted duties and post-exit authority. GAP-06: closure and country evidence. An existing connection or successful public query does not grant another actor general authority over earlier invoices.

Source components: STORY-SEI-OFF-001, STORY-SEI-OFF-002. These are coverage inputs, not separate delivery stories.

## ERP use cases

MODIFYING COMPANY SETTINGS: MCS.2.1, MCS.9.1. Request and inventory coverage only. Removing configuration or disabling a preference is not proof that exit, reporting, contracts or record duties are complete.

MODIFYING COMPANY SETTINGS: MCS.2.1, MCS.9.1, cross-journey dependencies only. The table does not define the complete post-exit authority or handover contract.
