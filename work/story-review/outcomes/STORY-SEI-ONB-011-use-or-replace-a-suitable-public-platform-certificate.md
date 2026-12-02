---
id: STORY-SEI-ONB-011
title: Onboarding - Use or replace a suitable public-platform certificate
type: story-draft
status: draft
owner: Jiaxin He
created: 2026-11-30
updated: 2026-11-30
related:
  - STORY-SEI-ONB-004
confluence:
  publish: false
  page_id: ""
---

# Onboarding - Use or replace a suitable public-platform certificate

## Context

**Draft for review.**

A business needs a valid certificate before a public-platform function can be marked ready. The certificate must be suitable for the selected function, business and environment. Reuse an existing suitable certificate where possible; an expired, revoked, unsuitable or unconfirmed certificate must leave the affected function not ready.

The caller may refer to an existing connection during address setup. Saving that connection reference does not validate the certificate or prove authority to represent the business. Certificate upload, checks and replacement need a qualified Tax/Connections contract.

## Acceptance Criteria

### Scenario 1 - [API contract] Reference an existing suitable connection (success)

GIVEN an authorised caller supplies valid address setup, required auditData and the connectionId of an existing connection  
WHEN it calls POST /datasets/{datasetId}/accesspoints/{accessPointId}/addresses  
THEN the API returns 201 and retains that connection reference on the saved address  
AND neither creates a connection nor proves certificate validity from that response alone.

### Scenario 2 - [API contract] Required connection reference is missing (failure)

GIVEN an authorised caller omits extendedAttributes.connectionId from the required address body  
WHEN it calls POST /datasets/{datasetId}/accesspoints/{accessPointId}/addresses  
THEN the API returns the documented 400 validation response  
AND does not invent a connection reference.

### Scenario 3 - [Business control] Credential is unsuitable or cannot be checked (failure)

GIVEN the required credential is expired, revoked, unsuitable or its acceptance cannot be confirmed  
WHEN public-action readiness is assessed  
THEN the dependent function remains failed or pending with the correction owner  
AND a successful address POST does not prove that the credential works at SPFE.

### Scenario 4 - [Contract gap] Credential replacement is requested (recovery)

GIVEN a user is authorised to replace the certificate and the supported Tax/Connections contract has been qualified  
WHEN replacement is confirmed through that contract  
THEN recheck the affected public-function readiness without changing unrelated clients  
AND do not claim a replacement endpoint, status code or an address PUT that changes connectionId until that binding is confirmed.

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

The confirmed API behaviour here is storage of an existing connectionId on an address. Certificate provisioning, validity checks and replacement are separate capabilities whose exact contracts are not established by the Spain OpenAPI. A valid certificate and effective delegated authority are separate checks. Do not invent a certificate upload operation or change the address's immutable connectionId through PUT.

- [SPEC-SEI-038 - ONB-03 and ONB-A25, independent certificate and authority checks](https://confluence.sage.com/pages/viewpage.action?pageId=936509725).
- [SPEC-SEI-039 - Section 2, GAP-02/03/06](https://confluence.sage.com/pages/viewpage.action?pageId=936509735).
- [SPEC-SEI-040 - Section 2, certificate provisioning, selection and returned references](https://confluence.sage.com/pages/viewpage.action?pageId=938804297).
- [Spain OpenAPI - commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/spain-einvoicing.api.yaml).
GAP-02: resource relationships. GAP-03: delegate authority. GAP-06: credential acceptance, replacement and reference ownership. The Spain address PUT does not allow connectionId changes; any rebinding needs a separately agreed contract. Tax upload and replacement response codes are not established by this API branch.
The referenced feature branch is contract evidence, not proof of a deployed Spain implementation. Resolve differences with older specs before implementation.
- [SPEC-SEI-038 - Section 4, ONB-R01/03/12/14/24, environment and country separation](https://confluence.sage.com/pages/viewpage.action?pageId=936509725).
- [SPEC-SEI-039 - Section 2, GAP-02/06/08](https://confluence.sage.com/pages/viewpage.action?pageId=936509735).
GAP-02: Spain environment/service identifiers. GAP-06: credential and environment binding. GAP-08: actual build and supported environments. The branch does not define a new environment-check endpoint or a specific business error code for every mismatch.

Source components: STORY-SEI-ONB-004. These are coverage inputs, not separate delivery stories.
Shared control references: STORY-SEI-ONB-005. Their applicable scenarios are included above.

## ERP use cases

ONBOARDING: ON.3.2. MODIFYING COMPANY SETTINGS: MCS.1.1, MCS.1.2. SUPPLIER INVOICE RECEIPT: SIR.1.2. These cover certificate setup and restoration. Invoice-specific retries remain with Sending, Receiving or Lifecycle after access is restored.

No exact environment-isolation case exists in the supplied ERP table. Add these checks to each affected journey's testing; the draft does not claim that a separate implementation is required.
