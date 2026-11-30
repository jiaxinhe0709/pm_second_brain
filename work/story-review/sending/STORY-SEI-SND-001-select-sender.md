---
id: STORY-SEI-SND-001
title: Sending - Choose a permitted public sender connection
type: story-draft
status: draft
owner: Jiaxin He
created: 2026-11-30
updated: 2026-11-30
confluence:
  publish: false
  page_id: ""
---

# Sending - Choose a permitted public sender connection

## Context

Before submitting an invoice, the product needs the business's permitted sender address and access point. Use the shared `GET /accesspoints` catalogue and `GET /datasets/{datasetId}/addresses`; read a selected Spanish address with its single-address GET where needed.

A catalogue entry alone is not the customer's registration. Check the dataset address, its effective dates, supported usage and existing connection reference before offering it for sending. The product then supplies `accessPointId` in the invoice POST. Do not silently select another sender or change saved setup.

## Acceptance Criteria

### Scenario 1 - Discover access points and saved business addresses (success)

GIVEN an authenticated product is authorised for the dataset  
WHEN it calls GET /accesspoints and GET /datasets/{datasetId}/addresses  
THEN the APIs return their documented 200 responses  
AND the product distinguishes catalogue entries from addresses actually saved for its business.

### Scenario 2 - Use a current permitted sender (success)

GIVEN the selected Spanish address is effective and permitted for sending  
WHEN the product prepares an invoice for that accessPointId  
THEN it retains that explicit selection and existing connection reference  
AND rechecks the affected permission and readiness before execution.

### Scenario 3 - Selected sender is missing, expired or unconfirmed (failure)

GIVEN no saved, current and permitted sending address establishes the requested selection  
WHEN sending is assessed  
THEN the product holds submission and identifies the setup or refresh action  
AND does not create an address or switch sender automatically.

### Scenario 4 - Caller is not authorised for the dataset (failure)

GIVEN an authenticated caller lacks dataset permission  
WHEN it requests protected dataset addresses  
THEN the API returns 403  
AND discloses no protected address or connection reference.

## Notes & References

- [SPEC-SEI-023 - OUT-00/08/10 and OUT-A23/25, sender selection](https://confluence.sage.com/pages/viewpage.action?pageId=937951484).
- [SPEC-SEI-024 - Section 2.0, connected access points; SND-G02/09](https://confluence.sage.com/pages/viewpage.action?pageId=937951488).
- [SPEC-SEI-043 - Section 1.1, sender selection semantics](https://confluence.sage.com/pages/viewpage.action?pageId=937965432).
- [Shared e-invoicing OpenAPI - commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/eInvoicingApi.yaml).
- [Spain OpenAPI - commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/spain-einvoicing.api.yaml).

SND-G02: actual sender and destination eligibility. SND-G09: reconcile the new address APIs with older connection reads and prove the selected build supports each offered function. Usage has SEND and EREPORTING, not a RECEIVE enum. Catalogue availability does not prove public access.

The referenced feature branch is contract evidence, not proof of a deployed Spain implementation. Resolve differences with older specs before implementation.

## ERP use cases

CUSTOMER INVOICE ISSUANCE: CII.1.1. Sender-selection support only. Product configuration and existing connection API support still need confirmation.
