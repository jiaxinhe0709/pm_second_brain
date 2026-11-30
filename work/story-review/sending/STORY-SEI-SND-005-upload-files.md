---
id: STORY-SEI-SND-005
title: Sending - Upload final invoice files and recover failed transfers
type: story-draft
status: draft
owner: Jiaxin He
created: 2026-11-30
updated: 2026-11-30
confluence:
  publish: false
  page_id: ""
---

# Sending - Upload final invoice files and recover failed transfers

## Context

After invoice creation, the product uploads each declared file to the uploadUrl returned for that attachment. Keep the upload linked to the same e-invoice ID, filename, media type and intended file role.

The Spain invoice POST requires attachments; each declared attachment requires filename and mimetype. Its 201 response includes the invoice data.id and attachment upload references. Use the returned URL rather than constructing a storage endpoint.

Preserve successful uploads when another transfer fails. Do not create another invoice just to obtain links, replace issued bytes silently or treat upload success as public admission. The pinned OpenAPI does not define upload-URL renewal, partial-transfer resume or the binary transfer's exact response contract.

## Acceptance Criteria

### Scenario 1 - Receive file-upload references (success)

GIVEN the product submits a valid invoice request with declared attachment names and media types  
WHEN POST /datasets/{datasetId}/e-invoices creates the resource  
THEN the API returns 201 with the invoice ID and documented attachment upload references  
AND the product retains those references for the same invoice.

### Scenario 2 - Upload the declared file (success)

GIVEN the product has a valid returned uploadUrl for a declared attachment  
WHEN it transfers the matching file through that URL's supported contract  
THEN the transfer result stays linked to that invoice and attachment  
AND upload completion alone does not establish safety, validation or recipient delivery.

### Scenario 3 - One transfer fails or expires (recovery)

GIVEN some declared uploads succeeded and another transfer failed or expired  
WHEN recovery is assessed  
THEN good file bindings and the existing invoice resource are preserved  
AND only a supported recovery method is used for the affected file.

### Scenario 4 - Transfer effect or renewal support is unknown (failure)

GIVEN the upload response is lost or the URL cannot be used and no safe recovery contract is available  
WHEN the product requests recovery  
THEN the affected file remains pending with its original references and owner  
AND no new invoice POST is used as a repair instruction.

## Notes & References

- [SPEC-SEI-023 - Exceptions, errors and recovery; OUT-11 and OUT-A06/20](https://confluence.sage.com/pages/viewpage.action?pageId=937951484).
- [SPEC-SEI-024 - Section 3, upload behaviour and SND-G03/04](https://confluence.sage.com/pages/viewpage.action?pageId=937951488).
- [SPEC-SEI-043 - Invoice document and file handling](https://confluence.sage.com/pages/viewpage.action?pageId=937965432).
- [Spain OpenAPI - commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/spain-einvoicing.api.yaml).

SND-G03: required files, safety and completion trigger. SND-G04: upload expiry, observation and safe resume. The earlier guide's upload status is separate evidence; do not copy it into a branch that does not define the transfer operation.

The referenced feature branch is contract evidence, not proof of a deployed Spain implementation. Resolve differences with older specs before implementation.

## ERP use cases

CUSTOMER INVOICE ISSUANCE: CII.1.3, supporting submission context only. The table has no exact partial-upload case. Upload recovery must be confirmed against the selected contract before implementation.
