---
id: JIRA-EIM-6746
title: Onboarding - Use the existing certificate connection for public access
type: story-draft
status: draft
owner: Jiaxin He
created: 2026-11-30
updated: 2026-11-30
confluence:
  publish: false
  page_id: ""
---

# Onboarding - Use the existing certificate connection for public access

## Context

The product must reference a suitable credential already held by Connections Service when configuring Spain public access. The Spain address API takes `extendedAttributes.connectionId`; it does not upload, create or replace the credential.

Reuse a suitable protected reference for the business, purpose and environment. Where permitted, an authorised accountant/platform credential may be used instead of requiring a customer upload. Credential validity, business identity, official representation and actual public readiness are separate checks.

Missing, expired, revoked or unsuitable material follows the existing Tax/Connections correction flow. Refresh affected readiness after a confirmed replacement. Do not expose keys or secret material, assume E-Invoice resource IDs are interchangeable with credential IDs, or mutate the address's immutable connectionId through PUT.

## Acceptance Criteria

### Scenario 1 - Reuse a suitable credential reference (success)

GIVEN Connections Service holds a suitable credential for the permitted business, action and environment  
WHEN the product submits valid address setup with that connectionId  
THEN the API retains the reference with the address  
AND does not create another connection or return protected credential contents.

### Scenario 2 - Address request lacks its required reference (failure)

GIVEN a Spain address request omits extendedAttributes.connectionId  
WHEN the request is validated  
THEN the API returns 400  
AND does not invent a reference or complete that address setup.

### Scenario 3 - Required credential is unsuitable (failure)

GIVEN a credential is missing, expired, revoked or unsuitable for the intended purpose  
WHEN public-action readiness is checked  
THEN the dependent function stays blocked with its correction owner  
AND a saved address or valid NIF does not override the credential failure.

### Scenario 4 - Credential acceptance cannot be confirmed (failure)

GIVEN the credential check or acceptance evidence is unavailable  
WHEN readiness is assessed  
THEN the affected result remains pending  
AND successful upload or address creation is not presented as working SPFE access.

### Scenario 5 - Replace credentials through the owning capability (recovery)

GIVEN an authorised replacement is needed  
WHEN the supported Tax/Connections flow confirms that replacement  
THEN only the affected readiness checks are refreshed  
AND unrelated clients, directions and earlier evidence remain unchanged.

## Notes & References

- [SPEC-SEI-038 - ONB-03 and ONB-A25, independent prerequisites](https://confluence.sage.com/pages/viewpage.action?pageId=936509725).
- [SPEC-SEI-039 - GAP-02/03/06, certificate references and authority](https://confluence.sage.com/pages/viewpage.action?pageId=936509735).
- [SPEC-SEI-040 - Certificate provisioning and selection evidence](https://confluence.sage.com/pages/viewpage.action?pageId=938804297).
- [Spain OpenAPI - address connection references and immutable PUT binding, commit c2dfbd0](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/spain-einvoicing.api.yaml).

No Tax upload/replacement status code or rebinding endpoint is inferred from this branch. Existing certificate PoC/design work is evidence to qualify, not proof that all production scenarios are implemented.

## ERP use cases

ONBOARDING: ON.3.2. MODIFYING COMPANY SETTINGS: MCS.1.1, MCS.1.2. SUPPLIER INVOICE RECEIPT: SIR.1.2. Invoice retries remain separate from credential repair.