---
id: STORY-SEI-RCV-007
title: Receiving - Return invoice details and available file choices
type: story-draft
status: draft
owner: Jiaxin He
created: 2026-11-27
updated: 2026-11-30
confluence:
  publish: false
  page_id: ""
---

# Receiving - Return invoice details and available file choices

## Context

A product opens an invoice by its saved e-invoice ID. Use `GET /datasets/{datasetId}/e-invoices/{e-invoiceId}` for that same permitted dataset.

The response contains the invoice resource and available metadata, currentStatus and history. With the default includeAttachments=true it may contain attachment choices and downloadUrl values. With includeAttachments=false, attachments is omitted and URL generation is skipped. Do not treat a missing attachment or null/absent metadata as complete content.

Opening detail is not ERP receipt, buyer acceptance or a sending command. File transfer and lifecycle action requests are separate operations.

## Acceptance Criteria

### Scenario 1 - Retrieve invoice detail with available attachment choices (success)

GIVEN an authorised product has the invoice's saved ID  
WHEN it calls the detail GET with includeAttachments=true or omits that parameter  
THEN the API returns 200 with the matching e-Invoice resource and available attachment information  
AND original, copy and derived roles are not inferred from a generic file label alone.

### Scenario 2 - Retrieve status without generating download URLs (success)

GIVEN the product needs invoice metadata or history only  
WHEN it calls the detail GET with includeAttachments=false  
THEN the API returns 200  
AND omits attachments and skips download-URL generation.

### Scenario 3 - Invoice does not exist (failure)

GIVEN the caller may access the dataset but the specified e-invoice ID is not found  
WHEN it calls the detail GET  
THEN the API returns 404  
AND no replacement invoice is created by the read.

### Scenario 4 - Caller lacks dataset permission (failure)

GIVEN the authenticated caller is not authorised for that dataset  
WHEN it requests invoice detail  
THEN the API returns 403  
AND returns no protected invoice or attachment URL.

### Scenario 5 - Detail is incomplete (alternative)

GIVEN the resource exists but some metadata or files are unavailable  
WHEN detail is returned  
THEN only available evidenced information is shown  
AND the read does not manufacture history, record ERP receipt or accept the invoice.

## Notes & References

- [SPEC-SEI-026 - Customer list, open and download; RSD-07 and RET-API-02](https://confluence.sage.com/pages/viewpage.action?pageId=943980648).
- [SPEC-SEI-027 - Section 4, open engineering decisions; RET-G01/04/08](https://confluence.sage.com/pages/viewpage.action?pageId=943980652).
- [SPEC-SEI-042 - Existing retrieval API reference; confirm detail and attachment contracts](https://confluence.sage.com/pages/viewpage.action?pageId=943980662).
- [Spain OpenAPI - commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/spain-einvoicing.api.yaml).

RET-G01: dataset and record binding. RET-G04: role evidence. RET-G08: required detail/representation coverage. A 200 resource response does not prove complete public history. Reconcile availableAttachments and file-role meaning with the selected build rather than promising generated PDFs.

The referenced feature branch is contract evidence, not proof of a deployed Spain implementation. Resolve differences with older specs before implementation.

## ERP use cases

SUPPLIER INVOICE RECEIPT: SIR.1.5, supporting information mapping only. The spreadsheet has no explicit invoice-open case. Lifecycle status rules remain outside this draft.
