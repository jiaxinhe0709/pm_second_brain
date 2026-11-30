---
id: STORY-SEI-ONB-001
title: Onboarding - Review the selected business's current public setup
type: story-draft
status: draft
owner: Jiaxin He
created: 2026-11-30
updated: 2026-11-30
confluence:
  publish: false
  page_id: ""
---

# Onboarding - Review the selected business's current public setup

## Context

Before adding public-platform setup, the product needs the selected business's existing address and connection reference. This avoids asking the user to enter setup again or creating another address when the earlier request already succeeded.

Use the shared `GET /datasets/{datasetId}/addresses` to discover saved dataset addresses. Read a selected Spanish address through `GET /datasets/{datasetId}/accesspoints/{accessPointId}/addresses/{addressValue}`.

The API must return the address only within the caller's permitted dataset. For the single-address response, `data.id` is the address value, `attributes.accesspointAddress.type` is `es.nif`, and `attributes.extendedAttributes.connectionId` identifies the existing Connections Service connection. Submitted audit data must not be returned. A saved address is not proof that sending or receiving is ready.

## Acceptance Criteria

### Scenario 1 - Retrieve saved public setup (success)

GIVEN an authenticated product is authorised for the dataset and an address exists  
WHEN it calls GET /datasets/{datasetId}/accesspoints/{accessPointId}/addresses/{addressValue}  
THEN the API returns 200 with the matching AccessPointAddress resource  
AND returns its address metadata and existing connectionId without creating or changing setup.

### Scenario 2 - Address does not exist (failure)

GIVEN the caller may access the requested dataset  
AND the requested address does not exist in that access point  
WHEN it calls the single-address GET operation  
THEN the API returns 404  
AND does not create an address to repair the read.

### Scenario 3 - Caller cannot access the dataset (failure)

GIVEN an authenticated caller is not authorised for the dataset  
WHEN it requests the address  
THEN the API returns 403  
AND returns no protected address or connection reference.

### Scenario 4 - Lookup fails rather than confirming absence (failure)

GIVEN the address lookup cannot complete because of a service or dependency failure  
WHEN the product receives the documented error response  
THEN it keeps the setup result unconfirmed  
AND does not treat the failure as 404 or start duplicate setup.

## Notes & References

- [SPEC-SEI-038 - ONB-01 and ONB-10, capture requested functions and assess current setup](https://confluence.sage.com/pages/viewpage.action?pageId=936509725).
- [SPEC-SEI-039 - Section 2, GAP-01/02/04; Section 3.1, shared prerequisites](https://confluence.sage.com/pages/viewpage.action?pageId=936509735).
- [SPEC-SEI-040 - API-02, existing connection lookup; SPFE applicability remains open](https://confluence.sage.com/pages/viewpage.action?pageId=938804297).
- [Shared e-invoicing OpenAPI - commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/eInvoicingApi.yaml).
- [Spain OpenAPI - commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/spain-einvoicing.api.yaml).

GAP-01: confirm the product/SXS business-to-dataset mapping. GAP-02: reconcile the new address resource with the older connection model. GAP-04: establish the original result before repeating a setup mutation. These are not new SXS contracts.

The referenced feature branch is contract evidence, not proof of a deployed Spain implementation. Resolve differences with older specs before implementation.

## ERP use cases

ONBOARDING: ON.1.1, ON.2.1, ON.3.1. These support the setup lookup. They do not prove SXS integration coverage or require the Domain Service to implement product screens.
