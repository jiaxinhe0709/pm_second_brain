---
id: JIRA-EIM-6758
title: Lifecycle - Publish and read public invoice outcome evidence
type: story-draft
status: draft
owner: Jiaxin He
created: 2026-11-30
updated: 2026-11-30
confluence:
  publish: false
  page_id: ""
---

# Lifecycle - Publish and read public invoice outcome evidence

## Context

The connector collects public invoice evidence and records it for products to read without creating another external report. Use the shared status POST with operation PUBLISH and the string status. The API returns 201 with a distinct e-InvoiceStatus record ID; publication must not trigger another REPORT_STATUS command.

Products read the invoice detail GET, normally with includeAttachments=false. The currentStatus view and individual history results are different: history includes statusId, status, operationStatus, errorCode and statusAttributes where available. Processing COMPLETED is not proof of buyer acceptance, full payment or every report completing.

Incremental saved-record collection uses valid modifiedAt windows without a status filter. Follow links.next until absent and reconcile repeated change identities. Public SPFE queries, saved API reads and external Sage webhooks are separate contracts.

Unknown, late or conflicting evidence must not erase the last supported business result. Retain source meaning, explicit/derived distinctions and correction history. A source publication or webhook arrival is not permission to resend an invoice.

## Acceptance Criteria

### Scenario 1 - Publish a received status without echoing a command (success)

GIVEN the connector may publish evidence for the matching invoice and dataset  
WHEN it POSTs a valid status with operation PUBLISH  
THEN the API returns 201 with the status record ID  
AND no new REPORT_STATUS command is triggered.

### Scenario 2 - Invalid status publication (failure)

GIVEN required status or operation is missing or operation is invalid  
WHEN the status POST is validated  
THEN the API returns 400  
AND the invalid request is not presented as a successful business report.

### Scenario 3 - Read invoice outcomes without attachment work (success)

GIVEN the product may access the invoice  
WHEN it retrieves detail with includeAttachments=false  
THEN the API returns 200 with available currentStatus/history  
AND omits attachments and skips URL generation.

### Scenario 4 - Later processing attempt failed (failure)

GIVEN the matching later history item has operationStatus ERROR  
WHEN lifecycle progress is shown  
THEN that failed attempt and its evidence remain distinct from the last successful business result  
AND request receipt or a broad current label does not hide the failure.

### Scenario 5 - Recover missed or delayed evidence (recovery)

GIVEN saved API records changed in a permitted modifiedAt range  
WHEN the product follows the supported query and continuation links  
THEN it receives documented 200 pages and reconciles repeats by identity  
AND does not assume page order, snapshot consistency or a new AEAT consultation.

### Scenario 6 - Unknown or conflicting source evidence (failure)

GIVEN evidence cannot establish one safe interpreted outcome  
WHEN Lifecycle maps it  
THEN it preserves raw history and the last supported result for owned review  
AND does not guess from array position, timestamp or a France workflow.

### Scenario 7 - Source or detail refresh fails (failure)

GIVEN a required source consultation or result read cannot complete  
WHEN refresh is assessed  
THEN the prior evidenced outcome and freshness limitation remain visible  
AND failure is not treated as an empty result, report success or resend instruction.

## Notes & References

- [SPEC-SEI-029 - LCS-01-06, LCS-R01-03/07/08/11/14 and distinct outcomes](https://confluence.sage.com/pages/viewpage.action?pageId=937965384).
- [SPEC-SEI-030 - LIF-G01/02/03/05, source/history mapping and correlation](https://confluence.sage.com/pages/viewpage.action?pageId=937965388).
- [SPEC-SEI-041 - Older lifecycle API evidence to reconcile](https://confluence.sage.com/pages/viewpage.action?pageId=937965396).
- [Shared OpenAPI - LifecycleChange-Document, commit c2dfbd0](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/eInvoicingApi.yaml).
- [Spain OpenAPI - Query-Invoices and Retrieve-Invoice, same commit](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/spain-einvoicing.api.yaml).
- [External webhooks - einvoice.statusupdated, same commit](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/webhooks-einvoicing-external.yaml).

String status fields replace older UUID assumptions at this branch boundary; approved Spain meanings and executable mappings remain to qualify. No AEAT webhook, four-day timer or generic report command follows from readable evidence. Scheduling settings and complete freshness representation remain open integration work.

## ERP use cases

CUSTOMER INVOICE LIFECYCLE: CIL.1.1, CIL.1.2, CIL.1.5, CIL.1.6, CIL.1.7, CIL.1.8; CIL.4.1, CIL.4.2, CIL.4.5, CIL.4.6, CIL.4.7, CIL.4.8. SUPPLIER INVOICE RECEIPT: SIR.1.1, SIR.1.5, SIR.1.8, SIR.1.9, SIR.1.10, SIR.1.11. ONBOARDING: ON.8.1, ON.8.2. MODIFYING COMPANY SETTINGS: MCS.8.1, MCS.8.2. Status/schedule-settings coverage is partial; incoming optional evidence does not enable outgoing optional commands.