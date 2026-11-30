---
id: JIRA-EIM-6744
title: Onboarding - Register and retrieve a Spanish public-platform address
type: story-draft
status: draft
owner: Jiaxin He
created: 2026-11-30
updated: 2026-11-30
confluence:
  publish: false
  page_id: ""
---

# Onboarding - Register and retrieve a Spanish public-platform address

## Context

A product setting up public-platform access must be able to read an existing Spanish address or register a missing one without duplicating setup. Resolve the permitted business/dataset context first. An unavailable lookup means setup is unconfirmed, not absent.

Use the shared dataset-address list and the Spain single-address GET to read saved setup. Register a missing address through `POST /datasets/{datasetId}/accesspoints/{accessPointId}/addresses` with:

- `data.type: AccessPointAddress`.
- `data.attributes.accesspointAddress.type: es.nif` and the business NIF in `value`.
- `data.attributes.extendedAttributes.connectionId` for an existing Connections Service connection.
- Top-level `meta.auditData` containing the required company and user details.
- The required `Idempotency-Key` and current caller permissions.

The POST returns `201` with the address resource. Its `data.id` is the address value. The single-address GET returns `200` with saved address metadata and the connection reference, without the submitted audit data. Address value is unique within the access point.

This is Sage address setup, not AEAT enrolment. A created address or client-reported audit identity does not prove public access, delegated authority or readiness for every function. Retain the original request when a response is lost, and do not delete/recreate setup to repair an unknown effect.

## Acceptance Criteria

### Scenario 1 - Read existing address setup (success)

GIVEN an authorised product has the dataset, access point and Spanish address value  
WHEN it calls the single-address GET operation  
THEN the API returns 200 with the matching address and connectionId  
AND does not create setup or return the submitted auditData.

### Scenario 2 - Register a valid missing address (success)

GIVEN the product may register the address and supplies the required Spanish address, existing connectionId, headers and auditData  
WHEN it calls the address POST  
THEN the API returns 201 with an AccessPointAddress resource  
AND the operation does not create or modify the Connections Service connection.

### Scenario 3 - Mandatory input is missing (failure)

GIVEN a required address, connectionId or auditData value is absent or invalid  
WHEN the POST request is validated  
THEN the API returns 400 with the documented validation response  
AND does not complete invalid address setup.

### Scenario 4 - Address value conflicts with existing setup (failure)

GIVEN the address value already exists within the access point  
WHEN a conflicting registration is requested  
THEN the API returns 409  
AND does not create a duplicate address.

### Scenario 5 - Caller lacks dataset permission (failure)

GIVEN the caller is authenticated but not authorised for the dataset  
WHEN it requests protected address access or creation  
THEN the API returns 403  
AND discloses no protected setup or credential reference.

### Scenario 6 - Recover a lost creation result (recovery)

GIVEN address creation may have succeeded but its response was lost  
WHEN a permitted address read establishes matching saved setup  
THEN the product reuses that result without another creation  
AND an unavailable or inconclusive read leaves the original request pending for owned recovery.

### Scenario 7 - Saved setup does not prove readiness (alternative)

GIVEN an address exists but a public permission, credential or function check remains unresolved  
WHEN setup results are shown  
THEN saved configuration stays distinct from readiness  
AND no test invoice or fictional AEAT onboarding call is sent to close the gap.

## Notes & References

- [SPEC-SEI-038 - ONB-01/04/08/10, setup reuse, public readiness and recovery](https://confluence.sage.com/pages/viewpage.action?pageId=936509725).
- [SPEC-SEI-039 - GAP-01/02/04/05/06/07/08 and public-access evidence](https://confluence.sage.com/pages/viewpage.action?pageId=936509735).
- [Spain OpenAPI - address POST/GET, commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/spain-einvoicing.api.yaml).
- [Shared OpenAPI - Get-Dataset-Addresses, same commit](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/eInvoicingApi.yaml).

Feature-branch evidence does not establish deployment. Confirm business mapping, official authority, public readiness and setup replay semantics separately. The command endpoint's retry guarantee is not automatically an address-POST guarantee. This local review title does not rename the existing Jira issue.

## ERP use cases

ONBOARDING: ON.1.1, ON.2.1, ON.3.1, ON.3.3, ON.3.4. MODIFYING COMPANY SETTINGS: MCS.1.2. Product SXS integration, certificate repair and screens remain their own dependencies.