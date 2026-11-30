---
id: STORY-SEI-ONB-006
title: Onboarding - Check public access for each requested function
type: story-draft
status: draft
owner: Jiaxin He
created: 2026-11-30
updated: 2026-11-30
confluence:
  publish: false
  page_id: ""
---

# Onboarding - Check public access for each requested function

## Context

A product must register the business's Spanish address against the selected public access point and then show what setup is saved. Use `POST /datasets/{datasetId}/accesspoints/{accessPointId}/addresses`.

The request contains `data.type: AccessPointAddress`, `accesspointAddress.type: es.nif`, its NIF `value`, the existing `extendedAttributes.connectionId`, and top-level `meta.auditData`. Audit data contains company and user details supplied by the caller; it is not authoritative identity or permission evidence.

The API returns `201` with the created address. The address value must be unique within the access point. Use the single-address GET to read it afterwards. This is Sage address setup, not an AEAT enrolment operation, and its success does not prove every public function is ready.

## Acceptance Criteria

### Scenario 1 - Register a valid Spanish address (success)

GIVEN an authorised product supplies a valid dataset, access point, NIF address, existing connectionId and required auditData  
WHEN it calls POST /datasets/{datasetId}/accesspoints/{accessPointId}/addresses  
THEN the API returns 201 with an AccessPointAddress resource  
AND uses the address value as data.id without returning the submitted auditData.

### Scenario 2 - Required setup information is missing (failure)

GIVEN the request omits a required address field, connectionId or auditData value  
WHEN the API validates the address POST  
THEN it returns 400  
AND returns the documented request-validation error without completing address setup.

### Scenario 3 - Address is already registered in the access point (failure)

GIVEN the same address value already exists within the selected access point  
WHEN another conflicting registration is requested  
THEN the API returns 409  
AND does not create a second address resource for that value.

### Scenario 4 - Read the address after setup (success)

GIVEN address creation completed  
WHEN the product calls the single-address GET operation  
THEN the API returns 200 with saved address metadata and connectionId  
AND setup assesses actual public readiness separately without sending a test invoice.

## Notes & References

- [SPEC-SEI-038 - ONB-04, publish public readiness](https://confluence.sage.com/pages/viewpage.action?pageId=936509725).
- [SPEC-SEI-039 - Section 3.2, SPFE WSDL onboarding boundary; GAP-02/05/06](https://confluence.sage.com/pages/viewpage.action?pageId=936509735).
- [SPEC-SEI-040 - Section 3, additional interfaces to confirm](https://confluence.sage.com/pages/viewpage.action?pageId=938804297).
- [Spain OpenAPI - commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/spain-einvoicing.api.yaml).

GAP-02: reconcile this address API with the older setup model. GAP-05: result and per-function readiness meaning. GAP-06: accepted public access evidence. Audit user.jobTitle is required by the schema but may be null; do not make a client-reported identity authoritative.

The referenced feature branch is contract evidence, not proof of a deployed Spain implementation. Resolve differences with older specs before implementation.

## ERP use cases

ONBOARDING: ON.3.3, ON.3.4. The table calls this a connection. It does not establish an AEAT registration operation or prove that the existing connection API supports SPFE.
