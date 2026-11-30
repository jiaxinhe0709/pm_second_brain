---
id: JIRA-EIM-6748
title: Receiving - Download the permitted saved public UBL file
type: story-draft
status: draft
owner: Jiaxin He
created: 2026-11-30
updated: 2026-11-30
confluence:
  publish: false
  page_id: ""
---

# Receiving - Download the permitted saved public UBL file

## Context

An authorised user selects a saved structured UBL file through the product. Retrieve attachment information through `GET /datasets/{datasetId}/e-invoices/{e-invoiceId}` with includeAttachments=true, then use the returned downloadUrl for the intended file.

The API exposes filename, mimetype and filetype; these labels do not independently prove a legal public original. Verify the source role and safety evidence before access. Do not construct storage URLs or expose another client's file.

Saved-file access is separate from live SPFE acquisition, ERP import and buyer acceptance. A safe independently permitted saved download must not require another successful public pull or ERP handoff. Recover only the affected transfer when a link expires or the download is interrupted.

## Acceptance Criteria

### Scenario 1 - Obtain the saved UBL reference (success)

GIVEN the product may read the invoice and its intended safe UBL attachment is available  
WHEN it retrieves detail with includeAttachments=true or the default setting  
THEN the API returns 200 with available attachment metadata and downloadUrl  
AND the product selects the structured file rather than a readable companion.

### Scenario 2 - Attachments were excluded (alternative)

GIVEN the product requests includeAttachments=false  
WHEN detail is returned  
THEN the API returns 200 without attachments and skips URL generation  
AND the product requests attachment information before starting a file download.

### Scenario 3 - Invoice is missing or access is denied (failure)

GIVEN the requested invoice is not found or the authenticated caller lacks dataset permission  
WHEN detail and file access are requested  
THEN the API returns the documented 404 or 403 respectively  
AND supplies no protected file URL.

### Scenario 4 - Source or ERP handoff is unavailable (alternative)

GIVEN the safe saved file remains independently permitted  
WHEN the user requests it while live public access or ERP delivery is unavailable  
THEN supported saved-file access remains available  
AND no new invoice or source capture is created solely to repair another operation.

### Scenario 5 - Link expiry or interrupted transfer needs recovery (recovery)

GIVEN the transfer failed or link expiry is established  
WHEN supported file-access recovery is requested  
THEN current permission and the original file binding are rechecked  
AND only that transfer is recovered without assuming a renewal endpoint not defined by the contract.

### Scenario 6 - File is unsafe, corrupt or unexpectedly missing (failure)

GIVEN the saved file cannot pass its required safety or integrity checks  
WHEN ordinary access is assessed  
THEN access is restricted and an owned restore/investigation action is returned  
AND unchecked content is not transferred as a successful original.

## Notes & References

- [SPEC-SEI-026 - RSD-07, RET-API-03 and file-role boundaries](https://confluence.sage.com/pages/viewpage.action?pageId=943980648).
- [SPEC-SEI-027 - RET-G01/04/05/06 and saved-file recovery](https://confluence.sage.com/pages/viewpage.action?pageId=943980652).
- [SPEC-SEI-042 - Existing saved-file evidence](https://confluence.sage.com/pages/viewpage.action?pageId=943980662).
- [Spain OpenAPI - Retrieve-Invoice and attachment schemas, commit c2dfbd0](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/spain-einvoicing.api.yaml).

The branch does not define the storage service's binary response, a separate renewal operation or complete restore implementation. Public UBL access does not allocate PDFs, multiple attachments or private downloads to this scope.

## ERP use cases

SUPPLIER INVOICE LIFECYCLE: SIL.1.1, SIL.1.2, SIL.1.3, SIL.1.4, SIL.6.2, SIL.7.2, SIL.8.2. Download only; ERP posting/import and source wording anomalies still need their own review.