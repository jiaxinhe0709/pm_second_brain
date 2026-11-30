---
id: STORY-SEI-LIF-002
title: Lifecycle - Show distinct invoice outcomes and their history
type: story-draft
status: draft
owner: Jiaxin He
created: 2026-11-30
updated: 2026-11-30
confluence:
  publish: false
  page_id: ""
---

# Lifecycle - Show distinct invoice outcomes and their history

## Context

An authorised product reads an invoice's business result and processing attempts using the invoice detail GET. Use includeAttachments=false for status observation without generating download URLs.

The response uses currentStatus.statusId/currentStatus.status. Each history item may carry statusId, status, operationStatus, errorCode, statusAttributes and metadata. IN_PROGRESS, COMPLETED and ERROR describe an attempt. Processing completion is not proof of buyer acceptance, full payment or all reports completing.

Preserve source meanings, explicit versus derived facts and correction history. Unknown or contradictory evidence must not silently overwrite the last supported business result.

## Acceptance Criteria

### Scenario 1 - Read outcomes and history (success)

GIVEN the caller may access the retained invoice  
WHEN it calls the detail GET with includeAttachments=false  
THEN the API returns 200 with available currentStatus and history  
AND omits attachments and skips download-URL generation.

### Scenario 2 - Later attempt failed (failure)

GIVEN a later history item has operationStatus ERROR  
WHEN the product reads lifecycle progress  
THEN it shows that failed attempt and available error evidence separately  
AND does not erase the earlier successful business fact solely because the new attempt failed.

### Scenario 3 - Evidence conflicts or arrives out of order (failure)

GIVEN source meaning, order or identity cannot establish one safe new outcome  
WHEN Lifecycle interprets the evidence  
THEN raw history and the last supported result remain retained for owned review  
AND no winner is guessed from timestamp or array position alone.

### Scenario 4 - Caller lacks dataset permission (failure)

GIVEN an authenticated caller is not authorised for the dataset  
WHEN it retrieves invoice lifecycle detail  
THEN the API returns 403  
AND returns no protected outcome or history.

## Notes & References

- [SPEC-SEI-029 - Section 4, LCS-R01-03/07/08/14 and draft source mappings](https://confluence.sage.com/pages/viewpage.action?pageId=937965384).
- [SPEC-SEI-030 - Sections 3.1 and 4, source namespaces and LIF-G02/03/05](https://confluence.sage.com/pages/viewpage.action?pageId=937965388).
- [Spain OpenAPI - commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/spain-einvoicing.api.yaml).
- [Shared e-invoicing OpenAPI - commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/eInvoicingApi.yaml).

LIF-G02: exact history schema. LIF-G03: status/actor mappings. LIF-G05: attempt correlation. Older UUID statusCode examples are not this branch's string status contract. Do not import a France workflow or numeric order as the Spain state machine.

The referenced feature branch is contract evidence, not proof of a deployed Spain implementation. Resolve differences with older specs before implementation.

## ERP use cases

CUSTOMER INVOICE LIFECYCLE: CIL.1.5, CIL.1.6, CIL.1.7, CIL.1.8, CIL.4.5, CIL.4.6, CIL.4.7, CIL.4.8. SUPPLIER INVOICE RECEIPT: SIR.1.5, SIR.1.8, SIR.1.9, SIR.1.10, SIR.1.11. These are evidence/view mappings, not approval of every outgoing command. Repeated rejection wording and product-specific labels in the source need ERP review.
