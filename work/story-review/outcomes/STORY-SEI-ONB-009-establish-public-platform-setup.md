---
id: STORY-SEI-ONB-009
title: Onboarding - Establish public-platform setup
type: story-draft
status: draft
owner: Jiaxin He
created: 2026-11-30
updated: 2026-11-30
related:
  - STORY-SEI-ONB-001
  - STORY-SEI-ONB-002
  - STORY-SEI-ONB-005
  - STORY-SEI-ONB-006
  - STORY-SEI-ONB-007
  - STORY-SEI-ONB-008
confluence:
  publish: false
  page_id: ""
---

# Onboarding - Establish public-platform setup

## Context

**Draft for review.**

A business needs to set up access to Spain's public e-invoicing platform. Before a requested function is marked ready, the business's NIF and the caller's authority must be confirmed, and a valid certificate suitable for that function and environment must be available. Missing or unconfirmed checks must leave that function not ready.

The product can read or save the business's address setup, but a saved address alone does not prove readiness or register the business with AEAT. Client approval and certificate management are covered by their own stories.

## Acceptance Criteria

### Scenario 1 - [API contract] Retrieve saved public setup (success)

GIVEN an authenticated product is authorised for the dataset and an address exists  
WHEN it calls GET /datasets/{datasetId}/accesspoints/{accessPointId}/addresses/{addressValue}  
THEN the API returns 200 with the matching AccessPointAddress resource  
AND returns its address metadata and existing connectionId without creating or changing setup.

### Scenario 2 - [API contract] Address does not exist (failure)

GIVEN the caller may access the requested dataset  
AND the requested address does not exist in that access point  
WHEN it calls the single-address GET operation  
THEN the API returns 404  
AND does not create an address to repair the read.

### Scenario 3 - [API contract] Caller cannot access the dataset (failure)

GIVEN an authenticated caller is not authorised for the dataset  
WHEN it requests the address  
THEN the API returns 403  
AND returns no protected address or connection reference.

### Scenario 4 - [API contract] Lookup fails rather than confirming absence (failure)

GIVEN an authorised product requests the saved address  
WHEN GET /datasets/{datasetId}/accesspoints/{accessPointId}/addresses/{addressValue} returns a documented service error rather than 404  
THEN the caller keeps the lookup result unconfirmed  
AND does not interpret the error as an absent address or start another registration.

### Scenario 5 - [Business control] Authorised business setup proceeds (success)

GIVEN the product has a valid business/dataset mapping and current permission for the selected action  
WHEN it submits a valid Spanish address request  
THEN the API processes it within that dataset and represented-business scope  
AND does not substitute the accountant's own NIF for the client's NIF.

### Scenario 6 - [API contract] Authenticated caller has no dataset permission (failure)

GIVEN the caller is authenticated but lacks permission for the requested dataset  
WHEN it calls a protected address operation  
THEN the API returns 403  
AND performs no protected setup work.

### Scenario 7 - [API contract] Address type is not Spanish NIF (failure)

GIVEN an authorised product supplies the required headers and address body but accesspointAddress.type is not es.nif  
WHEN it calls POST /datasets/{datasetId}/accesspoints/{accessPointId}/addresses  
THEN the API returns the documented 400 validation response  
AND does not create that invalid address. This is an address-type check, not an official NIF census check.

### Scenario 8 - [Business control] Identity or delegated permission is unconfirmed (failure)

GIVEN a business NIF, accountant relationship or required action authority cannot be confirmed  
WHEN setup readiness is assessed  
THEN the affected function remains blocked with the missing evidence and responsible owner  
AND a saved credential or successful login does not override the failed check.

### Scenario 9 - [Business control] Run public setup in the selected test environment (success)

GIVEN the product selected a permitted test dataset, access point and credential binding  
WHEN it creates or reads the Spain address  
THEN only the configured test integration is used  
AND production setup and readiness remain unchanged.

### Scenario 10 - [Business control] Reject a cross-environment binding (failure)

GIVEN a setup or invoice request combines references from incompatible environments  
WHEN protected execution is assessed  
THEN dependent work stops before a call to the wrong environment  
AND returns the required configuration correction without exposing protected values.

### Scenario 11 - [Business control] Do not promote test evidence to production (alternative)

GIVEN the public test checks passed  
WHEN the product reads readiness results  
THEN it identifies that evidence as test-only  
AND production still requires its own access and operating evidence.

### Scenario 12 - [Business control] Keep Spain settings out of another country (success)

GIVEN the shared API also serves another country  
WHEN Spain environment configuration or validation changes  
THEN the other country's service bindings and behaviour remain unchanged.

### Scenario 13 - [API contract] Register a valid Spanish address (success)

GIVEN an authorised product supplies the required headers, data.type AccessPointAddress, an es.nif address/value, an existing extendedAttributes.connectionId and top-level meta.auditData  
WHEN it calls POST /datasets/{datasetId}/accesspoints/{accessPointId}/addresses  
THEN the API returns 201 with the saved AccessPointAddress and its address value as data.id  
AND does not return the submitted auditData or claim that NIF, authority or certificate readiness has been proved.

### Scenario 14 - [API contract] Required setup information is missing (failure)

GIVEN an authorised product omits a required address field, extendedAttributes.connectionId or required meta.auditData field  
WHEN it calls POST /datasets/{datasetId}/accesspoints/{accessPointId}/addresses  
THEN the API returns the documented 400 validation response  
AND no address is created from that invalid request.

### Scenario 15 - [API contract] Address is already registered in the access point (failure)

GIVEN an address value is already registered within the selected access point  
WHEN an authorised product requests a conflicting registration through the address POST  
THEN the API returns 409  
AND does not create a second address for that value. This does not establish a general replay guarantee for every setup request.

### Scenario 16 - [API contract] Read the address after setup (success)

GIVEN address creation completed  
WHEN the product calls the single-address GET operation  
THEN the API returns 200 with saved address metadata and connectionId  
AND setup assesses actual public readiness separately without sending a test invoice.

### Scenario 17 - [API contract] Read saved setup without executing invoice work (success)

GIVEN an authorised product requests a saved Spanish address  
WHEN the single-address GET completes  
THEN the API returns 200 with the documented configuration  
AND does not create a sending command, start collection or return auditData.

### Scenario 18 - [API contract] Update a supported address setting (success)

GIVEN an authorised product supplies the required PUT headers and body, data.id equals addressValue, and only effectiveDate, endDate or usage is changed  
WHEN it calls PUT /datasets/{datasetId}/accesspoints/{accessPointId}/addresses/{addressValue}  
THEN the API returns 200 with the saved address metadata  
AND type, value and connectionId remain unchanged. Supported usage values are SEND and EREPORTING, not RECEIVE.

### Scenario 19 - [Contract gap] Attempt an immutable or unsupported change (failure)

GIVEN a request attempts to change an address's type, value or connectionId, or has a mismatched data.id  
WHEN the immutable-field error binding is qualified  
THEN document the exact rejected request and supported error response before treating this as an executable API test  
AND do not silently rebind the address or claim receiving readiness. Do not select 400 or 409 solely because both occur in the generic response list.

### Scenario 20 - [Business control] Existing configuration does not establish readiness (alternative)

GIVEN an address is saved but a required public permission or access check remains unresolved  
WHEN setup results are displayed  
THEN the saved configuration remains readable  
AND the affected function remains unconfirmed with its next action rather than being marked ready.

### Scenario 21 - [API contract] Recover a successful address creation after a lost response (recovery)

GIVEN an address POST response was lost but the caller knows the requested address and existing connection reference  
WHEN an authorised GET of that same address returns 200 with matching saved values  
THEN the caller reuses the established saved result  
AND does not register another address. If the read cannot prove the result, the setup remains unresolved.

### Scenario 22 - [API contract] Correct a validation failure (recovery)

GIVEN address creation returned 400 before a resource was created and the caller corrected the invalid fields  
WHEN it sends a valid request to the same address POST operation  
THEN the API returns its documented creation result for the corrected request  
AND the caller keeps unrelated valid setup unchanged. Request-key handling must follow the selected API contract.

### Scenario 23 - [Business control] Earlier effect cannot be established (failure)

GIVEN the original setup may have changed state but its result cannot be established safely  
WHEN the product evaluates a retry  
THEN it keeps the original context and a pending support action  
AND does not delete and recreate the address or treat a failed lookup as proof of absence.

### Scenario 24 - [Business control] A later update conflicts with current state (failure)

GIVEN another request changed setup or the intended update is incompatible with the current address  
WHEN the product receives the documented setup-conflict result  
THEN the product reads and reviews the current setup before another mutation  
AND does not overwrite the conflicting state through an automatic repair.

## Notes & References

**Local review only. Not approved for Jira publication.**

API contract scenarios describe the pinned feature-branch contract, not verified deployment. Business control scenarios state product requirements; they are not claims of a documented endpoint. Contract gap scenarios require an agreed interface or mapping before implementation.

API examples assume authentication, dataset permission and valid path identifiers. Documented JSON request bodies use application/vnd.api+json. Include Idempotency-Key where required; this alone does not prove a replay guarantee beyond the documented operation.

The address APIs save and retrieve configuration. They do not prove NIF census validity, legal representation, certificate validity or complete readiness. Those checks need qualified capabilities and business evidence. An authenticated caller's dataset permission is not the same as authority to represent a business. Required audit fields include company name/address/postalCode/countryCode and user firstName/lastName/jobTitle/emailAddress. Retain the supplied NIF; do not substitute the accountant's NIF. The exact error mapping for immutable-field changes still needs confirmation.

- [SPEC-SEI-038 - ONB-01 and ONB-10, capture requested functions and assess current setup](https://confluence.sage.com/pages/viewpage.action?pageId=936509725).
- [SPEC-SEI-039 - Section 2, GAP-01/02/04; Section 3.1, shared prerequisites](https://confluence.sage.com/pages/viewpage.action?pageId=936509735).
- [SPEC-SEI-040 - API-02, existing connection lookup; SPFE applicability remains open](https://confluence.sage.com/pages/viewpage.action?pageId=938804297).
- [Shared e-invoicing OpenAPI - commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/eInvoicingApi.yaml).
- [Spain OpenAPI - commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/spain-einvoicing.api.yaml).
GAP-01: confirm the product/SXS business-to-dataset mapping. GAP-02: reconcile the new address resource with the older connection model. GAP-04: establish the original result before repeating a setup mutation. These are not new SXS contracts.
The referenced feature branch is contract evidence, not proof of a deployed Spain implementation. Resolve differences with older specs before implementation.
- [SPEC-SEI-038 - ONB-02/03, identity, authority and independent prerequisites](https://confluence.sage.com/pages/viewpage.action?pageId=936509725).
- [SPEC-SEI-039 - Section 2, GAP-01/03/06](https://confluence.sage.com/pages/viewpage.action?pageId=936509735).
GAP-01: business/client mapping. GAP-03: accepted authority evidence. GAP-06: actual identity and credential interfaces. The generic API 403 is not a new official-representation or census-check contract. Spain rules must not become another country's defaults.
- [SPEC-SEI-038 - Section 4, ONB-R01/03/12/14/24, environment and country separation](https://confluence.sage.com/pages/viewpage.action?pageId=936509725).
- [SPEC-SEI-039 - Section 2, GAP-02/06/08](https://confluence.sage.com/pages/viewpage.action?pageId=936509735).
GAP-02: Spain environment/service identifiers. GAP-06: credential and environment binding. GAP-08: actual build and supported environments. The branch does not define a new environment-check endpoint or a specific business error code for every mismatch.
- [SPEC-SEI-038 - ONB-04, publish public readiness](https://confluence.sage.com/pages/viewpage.action?pageId=936509725).
- [SPEC-SEI-039 - Section 3.2, SPFE WSDL onboarding boundary; GAP-02/05/06](https://confluence.sage.com/pages/viewpage.action?pageId=936509735).
- [SPEC-SEI-040 - Section 3, additional interfaces to confirm](https://confluence.sage.com/pages/viewpage.action?pageId=938804297).
GAP-02: reconcile this address API with the older setup model. GAP-05: result and per-function readiness meaning. GAP-06: accepted public access evidence. Audit user.jobTitle is required by the schema but may be null; do not make a client-reported identity authoritative.
- [SPEC-SEI-038 - ONB-10/11 setup results and ONB-07 separate platform-use decision](https://confluence.sage.com/pages/viewpage.action?pageId=936509725).
- [SPEC-SEI-039 - Section 2, GAP-02/05/08; public applicability and separate activation](https://confluence.sage.com/pages/viewpage.action?pageId=936509735).
GAP-02: Phase 1 usage/resource interpretation. GAP-05: readiness versus saved configuration. GAP-08: supported build. API support for dates/usage does not by itself enable the broader platform-use transition described in later-phase specs.
- [SPEC-SEI-038 - ONB-08/11, recovery and returned actions](https://confluence.sage.com/pages/viewpage.action?pageId=936509725).
- [SPEC-SEI-039 - Section 3.5, uncertainty and recovery; GAP-04/05/07/08](https://confluence.sage.com/pages/viewpage.action?pageId=936509735).
GAP-04: original-result lookup, key scope and concurrency. GAP-05: progress meanings. GAP-07: contract differences. GAP-08: support ownership. Do not apply a fixed retry interval or the connector-command replay guarantee to all setup calls without evidence.

Source components: STORY-SEI-ONB-001, STORY-SEI-ONB-002, STORY-SEI-ONB-005, STORY-SEI-ONB-006, STORY-SEI-ONB-007, STORY-SEI-ONB-008. These are coverage inputs, not separate delivery stories.

## ERP use cases

ONBOARDING: ON.1.1, ON.2.1, ON.3.1. These support the setup lookup. They do not prove SXS integration coverage or require the Domain Service to implement product screens.

ONBOARDING: ON.3.1, supporting context only. The table has no exact NIF-verification, accountant-authority or country-isolation case. These checks come from the owning spec, not an inferred ERP API contract.

No exact environment-isolation case exists in the supplied ERP table. Add these checks to each affected journey's testing; the draft does not claim that a separate implementation is required.

ONBOARDING: ON.3.3, ON.3.4. The table calls this a connection. It does not establish an AEAT registration operation or prove that the existing connection API supports SPFE.

ONBOARDING: ON.3.5, ON.7.1, ON.9.1, ON.9.2. Partial mapping only. Product preferences, automatic sending and route activation are not completed by returning setup results. The Phase 1 usage contract remains an explicit open decision.

ONBOARDING: ON.3.4. MODIFYING COMPANY SETTINGS: MCS.1.2. Setup recovery only. Polling-configuration failures require the schedule-setting decision linked from Receiving R01; they are not evidence of another setup endpoint.
