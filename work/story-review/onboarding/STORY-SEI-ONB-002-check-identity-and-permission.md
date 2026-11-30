---
id: STORY-SEI-ONB-002
title: Onboarding - Check business identity and permission for public setup
type: story-draft
status: draft
owner: Jiaxin He
created: 2026-11-30
updated: 2026-11-30
confluence:
  publish: false
  page_id: ""
---

# Onboarding - Check business identity and permission for public setup

## Context

A product must not use a valid login, address value or connection reference to act for another business. Check the authenticated caller's permission for the dataset and the represented business before protected address or invoice work.

The Spain address contract accepts `accesspointAddress.type: es.nif`. Its `value` is the business tax identifier (NIF), including an NIE where that identifier serves as the individual's NIF. The contract delegates authoritative format and checksum validation to the market; a non-empty string alone does not confirm the taxpayer or representation.

For an accountant, keep the acting firm, selected client and required action permission separate. Client approval is covered by the approval story and does not replace official representation.

## Acceptance Criteria

### Scenario 1 - Authorised business setup proceeds (success)

GIVEN the product has a valid business/dataset mapping and current permission for the selected action  
WHEN it submits a valid Spanish address request  
THEN the API processes it within that dataset and represented-business scope  
AND does not substitute the accountant's own NIF for the client's NIF.

### Scenario 2 - Authenticated caller has no dataset permission (failure)

GIVEN the caller is authenticated but lacks permission for the requested dataset  
WHEN it calls a protected address operation  
THEN the API returns 403  
AND performs no protected setup work.

### Scenario 3 - Address type is not Spanish NIF (failure)

GIVEN the product submits a Spain address with a type other than es.nif  
WHEN the request is validated  
THEN the API returns 400 for the invalid request  
AND does not register that address.

### Scenario 4 - Identity or delegated permission is unconfirmed (failure)

GIVEN a business NIF, accountant relationship or required action authority cannot be confirmed  
WHEN setup readiness is assessed  
THEN the affected function remains blocked with the missing evidence and responsible owner  
AND a saved credential or successful login does not override the failed check.

## Notes & References

- [SPEC-SEI-038 - ONB-02/03, identity, authority and independent prerequisites](https://confluence.sage.com/pages/viewpage.action?pageId=936509725).
- [SPEC-SEI-039 - Section 2, GAP-01/03/06](https://confluence.sage.com/pages/viewpage.action?pageId=936509735).
- [Spain OpenAPI - commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/spain-einvoicing.api.yaml).

GAP-01: business/client mapping. GAP-03: accepted authority evidence. GAP-06: actual identity and credential interfaces. The generic API 403 is not a new official-representation or census-check contract. Spain rules must not become another country's defaults.

The referenced feature branch is contract evidence, not proof of a deployed Spain implementation. Resolve differences with older specs before implementation.

## ERP use cases

ONBOARDING: ON.3.1, supporting context only. The table has no exact NIF-verification, accountant-authority or country-isolation case. These checks come from the owning spec, not an inferred ERP API contract.
