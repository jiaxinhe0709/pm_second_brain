---
id: STORY-SEI-ONB-004
title: Onboarding - Use or replace a suitable public-platform certificate
type: story-draft
status: draft
owner: Jiaxin He
created: 2026-11-30
updated: 2026-11-30
confluence:
  publish: false
  page_id: ""
---

# Onboarding - Use or replace a suitable public-platform certificate

## Context

Public-platform operations use an existing protected credential in Connections Service. The new Spain address request carries its reference in `data.attributes.extendedAttributes.connectionId`; it does not upload, create or update that connection.

Before a dependent public action, confirm that the selected credential is suitable for the business, purpose and environment. Reuse an accepted delegate credential where permitted rather than requiring every customer to upload one. Keep credential validity separate from business identity, official representation and actual public access.

Use the existing Tax/Connections flow to replace missing, expired, revoked or unsuitable material. Never return private keys or secret values in address responses, logs or errors.

## Acceptance Criteria

### Scenario 1 - Reference an existing suitable connection (success)

GIVEN Connections Service already holds a suitable credential for the permitted action  
WHEN the product submits valid Spain address setup with that connectionId  
THEN the API retains the connection reference with the address  
AND does not create another connection or expose credential contents.

### Scenario 2 - Required connection reference is missing (failure)

GIVEN a Spain address request omits extendedAttributes.connectionId  
WHEN the API validates the request  
THEN it returns 400  
AND does not register an address with an invented credential reference.

### Scenario 3 - Credential is unsuitable or cannot be checked (failure)

GIVEN the required credential is expired, revoked, unsuitable or its acceptance cannot be confirmed  
WHEN public-action readiness is assessed  
THEN the dependent function remains failed or pending with the correction owner  
AND a successful address POST does not prove that the credential works at SPFE.

### Scenario 4 - Credential replacement is requested (recovery)

GIVEN an authorised user needs to replace protected credential material  
WHEN the existing Tax/Connections process confirms the replacement  
THEN setup refreshes only the affected readiness checks  
AND does not mutate an address's immutable connectionId through PUT or disturb unrelated clients.

## Notes & References

- [SPEC-SEI-038 - ONB-03 and ONB-A25, independent certificate and authority checks](https://confluence.sage.com/pages/viewpage.action?pageId=936509725).
- [SPEC-SEI-039 - Section 2, GAP-02/03/06](https://confluence.sage.com/pages/viewpage.action?pageId=936509735).
- [SPEC-SEI-040 - Section 2, certificate provisioning, selection and returned references](https://confluence.sage.com/pages/viewpage.action?pageId=938804297).
- [Spain OpenAPI - commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/spain-einvoicing.api.yaml).

GAP-02: resource relationships. GAP-03: delegate authority. GAP-06: credential acceptance, replacement and reference ownership. The Spain address PUT does not allow connectionId changes; any rebinding needs a separately agreed contract. Tax upload and replacement response codes are not established by this API branch.

The referenced feature branch is contract evidence, not proof of a deployed Spain implementation. Resolve differences with older specs before implementation.

## ERP use cases

ONBOARDING: ON.3.2. MODIFYING COMPANY SETTINGS: MCS.1.1, MCS.1.2. SUPPLIER INVOICE RECEIPT: SIR.1.2. These cover certificate setup and restoration. Invoice-specific retries remain with Sending, Receiving or Lifecycle after access is restored.
