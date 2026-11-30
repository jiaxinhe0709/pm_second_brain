---
id: STORY-SEI-SND-006
title: Sending - Submit one prepared invoice through the public platform
type: story-draft
status: draft
owner: Jiaxin He
created: 2026-11-30
updated: 2026-11-30
confluence:
  publish: false
  page_id: ""
---

# Sending - Submit one prepared invoice through the public platform

## Context

The product submits one prepared invoice using `POST /datasets/{datasetId}/e-invoices`. Use `data.type: e-Invoice`, `operation: REQUEST`, the selected `accessPointId` and required attachments. Supply the available sourceInvoiceId, invoiceNumber, document/category metadata and the Connections Service reference according to the agreed Spain mapping.

The API returns 201 when the invoice resource is created. That response is not proof that the file was uploaded, SPFE admitted it or the buyer received it. The Global API's later SEND_INVOICE command uses the accepted eInvoiceId; its 202 acknowledges asynchronous command acceptance only.

`operation: PUBLISH` is for an authorised connector or market to record an invoice already published. It must not issue another connector command. Keep those actor roles and effects distinct.

## Acceptance Criteria

### Scenario 1 - Create a valid sending request (success)

GIVEN an authorised product supplies the required headers and a valid REQUEST invoice payload  
WHEN it calls POST /datasets/{datasetId}/e-invoices  
THEN the API returns 201 with the generated data.id and attachment upload references  
AND later public execution is tracked separately.

### Scenario 2 - Required operation or attachment data is missing (failure)

GIVEN operation, attachments or another required request property is missing or invalid  
WHEN the invoice POST is validated  
THEN the API returns 400  
AND does not treat an invalid request as an accepted sending action.

### Scenario 3 - Publish an already received invoice without sending it again (success)

GIVEN an authorised connector publishes invoice information using operation PUBLISH  
WHEN the API records the invoice  
THEN it returns the documented 201 resource result  
AND does not trigger another SEND_INVOICE command.

### Scenario 4 - Accept the connector send command (success)

GIVEN the Global API has an accepted invoice and a permitted SEND_INVOICE command  
WHEN it calls the selected access point's commands operation  
THEN the connector returns 202 for asynchronous acceptance  
AND final admission or failure remains a separate result.

## Notes & References

- [SPEC-SEI-023 - OUT-06/10-13, OUT-Q03 and public admission boundaries](https://confluence.sage.com/pages/viewpage.action?pageId=937951484).
- [SPEC-SEI-024 - Sections 2.1-2.2, submission and independent actions; SND-G02/04/06](https://confluence.sage.com/pages/viewpage.action?pageId=937951488).
- [SPEC-SEI-043 - Sending API reference and proposed Spain request](https://confluence.sage.com/pages/viewpage.action?pageId=937965432).
- [Spain OpenAPI - commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/spain-einvoicing.api.yaml).

SND-G02: public path and business binding. SND-G04: original action/repeat safety. SND-G06: ERP handoff and OUT-Q03. The branch requires accessPointId but permits null in its schema; the product must not equate null with a ready public route. No same-input 409 guarantee is invented for invoice POST merely because commands define one.

The referenced feature branch is contract evidence, not proof of a deployed Spain implementation. Resolve differences with older specs before implementation.

## ERP use cases

CUSTOMER INVOICE ISSUANCE: CII.1.3, CII.4.1, CII.4.3, CII.7.1. Domain Service sending outcome only. Bulk UI and automatic scheduling remain product concerns; public transport batching needs separate contract evidence.
