---
id: STORY-SEI-RCV-014
title: Receiving - Find, inspect and download received invoices
type: story-draft
status: draft
owner: Jiaxin He
created: 2026-11-30
updated: 2026-11-30
related:
  - STORY-SEI-RCV-006
  - STORY-SEI-RCV-007
  - STORY-SEI-RCV-008
confluence:
  publish: false
  page_id: ""
---

# Receiving - Find, inspect and download received invoices

## Context

**Draft for review.**

A business needs to find a received invoice, inspect its details and download the correct saved file. The result must distinguish an original from a copy where that relationship is established; an attachment label alone is not proof. Only files available to the currently authorised caller may be downloaded.

Listing, opening or downloading saved invoices does not collect them again from the public platform or import them into ERP. Follow the supported search and paging rules so that repeated results do not hide invoices or create duplicates.

## Acceptance Criteria

### Scenario 1 - [API contract] List invoices for a valid date window (success)

GIVEN an authorised product has a valid dataset and a supported filter
AND each supplied date range is complete, inclusive, at second precision and no longer than seven days
WHEN it calls GET /datasets/{datasetId}/e-invoices
THEN the E-Invoice API returns 200
AND returns only permitted invoices matching every supplied condition.

### Scenario 2 - [API contract] Find an invoice by its source identifier (success)

GIVEN an authorised product supplies an exact sourceInvoiceId filter without dates
WHEN it calls GET /datasets/{datasetId}/e-invoices
THEN the E-Invoice API returns 200
AND limits matches to the authenticated submitting system and access point.

### Scenario 3 - [API contract] Follow the next page (success)

GIVEN a response contains links.next
WHEN the product follows that URL without changing the original query
THEN the E-Invoice API returns 200 with the next permitted page
AND provides the next continuation while more results remain
AND the product continues until links.next is absent, even if an earlier page was short.

### Scenario 4 - [API contract] No matching saved invoices (success)

GIVEN a valid permitted query has no matching records
WHEN the product calls GET /datasets/{datasetId}/e-invoices
THEN the E-Invoice API returns 200 with an empty result
AND that result does not claim that public-platform collection is complete.

### Scenario 5 - [API contract] Query has no supported selection window (failure)

GIVEN a request is unfiltered, has only a status condition or supplies an incomplete date range
AND it is not an allowed exact sourceInvoiceId lookup
WHEN the product calls GET /datasets/{datasetId}/e-invoices
THEN the E-Invoice API returns 400
AND identifies the invalid query rather than returning an unbounded invoice list.

### Scenario 6 - [API contract] Query uses an unsupported range or operator (failure)

GIVEN a query has an invalid timestamp, a range longer than seven days or an unsupported operator, wildcard or sorting request
WHEN the product calls GET /datasets/{datasetId}/e-invoices
THEN the E-Invoice API returns 400
AND does not silently ignore the invalid condition.

### Scenario 7 - [API contract] Cursor is used with another query (failure)

GIVEN a cursor was issued for a different filter
WHEN the product sends it in page[after] with the changed query
THEN the E-Invoice API returns 400
AND does not disclose results under a different scope.

### Scenario 8 - [API contract] Caller cannot access the dataset (failure)

GIVEN the authenticated caller lacks permission for the requested dataset
WHEN it requests the first or a later page
THEN the E-Invoice API returns 403
AND returns no protected invoice records.

### Scenario 9 - [Business control] Records change while the product reads pages (alternative)

GIVEN invoice records change during paging or fall on two inclusive window boundaries
WHEN the product combines the returned records
THEN it does not rely on page order or a consistent snapshot
AND handles repeated invoice/change identities without creating another business invoice.

### Scenario 10 - [API contract] Retrieve invoice detail with available attachment choices (success)

GIVEN an authorised product has the saved invoice ID  
WHEN it calls GET /datasets/{datasetId}/e-invoices/{e-invoiceId} with includeAttachments=true or omits that parameter  
THEN the API returns 200 with the resource and available attachment information  
AND the caller does not treat an attachment filetype as proof of the legal original/copy role.

### Scenario 11 - [API contract] Retrieve status without generating download URLs (success)

GIVEN an authorised product needs invoice metadata or history without file links  
WHEN it calls GET /datasets/{datasetId}/e-invoices/{e-invoiceId}?includeAttachments=false  
THEN the API returns 200, omits attachments and skips download-URL generation  
AND this read does not acquire a new file from SPFE or record ERP receipt.

### Scenario 12 - [API contract] Invoice does not exist (failure)

GIVEN the caller may access the dataset but the specified e-invoice ID is not found  
WHEN it calls the detail GET  
THEN the API returns 404  
AND no replacement invoice is created by the read.

### Scenario 13 - [API contract] Caller lacks dataset permission (failure)

GIVEN the authenticated caller is not authorised for that dataset  
WHEN it requests invoice detail  
THEN the API returns 403  
AND returns no protected invoice or attachment URL.

### Scenario 14 - [Business control] Detail is incomplete (alternative)

GIVEN the resource exists but some metadata or files are unavailable  
WHEN detail is returned  
THEN only available evidenced information is shown  
AND the read does not manufacture history, record ERP receipt or accept the invoice.

### Scenario 15 - [API contract] Obtain a saved public UBL file reference (success)

GIVEN the caller may read the saved invoice and its intended structured attachment is available  
WHEN it calls GET /datasets/{datasetId}/e-invoices/{e-invoiceId} with includeAttachments=true  
THEN the API returns 200 with the available attachment metadata and downloadUrl  
AND the caller selects the intended structured file. The GET does not itself prove binary download completion or file integrity.

### Scenario 16 - [API contract] Attachments were explicitly excluded (alternative)

GIVEN the product retrieves invoice detail with includeAttachments=false  
WHEN the API returns 200  
THEN attachments is omitted and no download URLs are generated by that read  
AND the product must request attachment information before starting a file download.

### Scenario 17 - [API contract] Caller cannot access the invoice (failure)

GIVEN the authenticated caller lacks dataset permission  
WHEN it requests the invoice and attachment information  
THEN the API returns 403  
AND provides no protected file URL.

### Scenario 18 - [Contract gap] Link expires or transfer is interrupted (recovery)

GIVEN the original saved file is still permitted but the transfer fails or access expires  
WHEN the product requests recovery  
THEN current permission and the original file binding are rechecked through the supported file-access contract  
AND no new invoice or public-source capture is created solely to repair transfer.

### Scenario 19 - [Business control] Saved file is unsafe, missing or corrupt (failure)

GIVEN safety or integrity evidence does not permit the selected content  
WHEN ordinary download is assessed  
THEN access is restricted and an owned restore/investigation action is returned  
AND unchecked content is not transferred as a successful original.

## Notes & References

**Local review only. Not approved for Jira publication.**

API contract scenarios describe the pinned feature-branch contract, not verified deployment. Business control scenarios state product requirements; they are not claims of a documented endpoint. Contract gap scenarios require an agreed interface or mapping before implementation.

API examples assume authentication, dataset permission and valid path identifiers. Documented JSON request bodies use application/vnd.api+json. Include Idempotency-Key where required; this alone does not prove a replay guarantee beyond the documented operation.

These are reads of saved Global API resources, not live public-platform collection. Date windows and sourceInvoiceId scope follow the pinned query contract. Do not assume order, a stable snapshot or original/copy meaning from generic attachment labels. Download URLs are references to a separate file transfer; expiry, renewal, transfer errors and integrity checks need their own qualified contract.

- [SPEC-SEI-026 - Customer list, open and download; RSD-01/03/07 and RET-API-01](https://confluence.sage.com/pages/viewpage.action?pageId=943980648).
- [SPEC-SEI-027 - Section 4, open engineering decisions; RET-G01/03/06](https://confluence.sage.com/pages/viewpage.action?pageId=943980652).
- [SPEC-SEI-042 - Existing retrieval API reference; confirm applicable operations and response contracts](https://confluence.sage.com/pages/viewpage.action?pageId=943980662).
- [Spain OpenAPI - Query-Invoices, GET /datasets/{datasetId}/e-invoices; commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/spain-einvoicing.api.yaml).
The feature branch is a proposed contract baseline, not proof of deployment. RET-G01 still covers business/dataset and record-ID binding; RET-G03 still covers collection progress, cursor-expiry recovery and retention limits; RET-G06 still covers the public integration. Page-size and rate limits remain undefined. Reconcile older spec pagination wording with this contract before implementation. Release allocation is outside this description.
- [SPEC-SEI-026 - Customer list, open and download; RSD-07 and RET-API-02](https://confluence.sage.com/pages/viewpage.action?pageId=943980648).
- [SPEC-SEI-027 - Section 4, open engineering decisions; RET-G01/04/08](https://confluence.sage.com/pages/viewpage.action?pageId=943980652).
- [SPEC-SEI-042 - Existing retrieval API reference; confirm detail and attachment contracts](https://confluence.sage.com/pages/viewpage.action?pageId=943980662).
- [Spain OpenAPI - commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/spain-einvoicing.api.yaml).
RET-G01: dataset and record binding. RET-G04: role evidence. RET-G08: required detail/representation coverage. A 200 resource response does not prove complete public history. Reconcile availableAttachments and file-role meaning with the selected build rather than promising generated PDFs.
The referenced feature branch is contract evidence, not proof of a deployed Spain implementation. Resolve differences with older specs before implementation.
- [SPEC-SEI-026 - Customer list, open and download; RSD-07 and RET-API-03](https://confluence.sage.com/pages/viewpage.action?pageId=943980648).
- [SPEC-SEI-027 - Section 4, open engineering decisions; RET-G01/04/05/06](https://confluence.sage.com/pages/viewpage.action?pageId=943980652).
- [SPEC-SEI-042 - Existing retrieval API reference; confirm saved-file access and renewal contracts](https://confluence.sage.com/pages/viewpage.action?pageId=943980662).
RET-G01: permission. RET-G04: safe file/source binding. RET-G05: actual saved-file/expiry/restore contract. RET-G06: public download coverage. The branch does not establish a separate renewal endpoint or the binary storage service's HTTP responses.

Source components: STORY-SEI-RCV-006, STORY-SEI-RCV-007, STORY-SEI-RCV-008. These are coverage inputs, not separate delivery stories.

## ERP use cases

SUPPLIER INVOICE RECEIPT: SIR.1.1, supporting mapping only. The spreadsheet does not explicitly state the product-facing list or pagination cases. Add those acceptance cases during joint refinement.

SUPPLIER INVOICE RECEIPT: SIR.1.5, supporting information mapping only. The spreadsheet has no explicit invoice-open case. Lifecycle status rules remain outside this draft.

SUPPLIER INVOICE LIFECYCLE: SIL.1.1, SIL.1.2, SIL.1.3, SIL.1.4, SIL.6.2, SIL.7.2, SIL.8.2. Public download slice only; posting/import and private-source cases are not covered. Source wording anomalies in SIL.7.2 remain for ERP review.
