---
id: STORY-SEI-SND-007
title: Sending - Return the sending result and safe next action
type: story-draft
status: draft
owner: Jiaxin He
created: 2026-11-30
updated: 2026-11-30
confluence:
  publish: false
  page_id: ""
---

# Sending - Return the sending result and safe next action

## Context

The product needs the result of the original sending action after resource creation and upload. Use `GET /datasets/{datasetId}/e-invoices/{e-invoiceId}?includeAttachments=false` for status-only observation without generating file download URLs.

Read the relevant history item, including statusId, status, operationStatus and errorCode. The currentStatus view is not a substitute for the outcome of a particular attempt. The external einvoice.statusupdated webhook prompts a result read; arrival of the event does not establish successful public admission or buyer acceptance.

Keep raw public outcomes and later buyer/payment meanings separate. Do not send the invoice again because a notification is missing or a read failed.

## Acceptance Criteria

### Scenario 1 - Read the original invoice result (success)

GIVEN the product retained the accepted e-invoice ID and may access its dataset  
WHEN it retrieves the invoice with includeAttachments=false  
THEN the API returns 200 with current status and available history  
AND omits attachments and skips download-URL generation.

### Scenario 2 - Relevant processing attempt failed (failure)

GIVEN the matching history item has operationStatus ERROR  
WHEN the product reads sending progress  
THEN it presents that attempt's failure and available error evidence  
AND does not infer success from a broad current status or completed webhook delivery.

### Scenario 3 - Invoice is not found (failure)

GIVEN the caller is permitted but the requested e-invoice ID is not found  
WHEN the product retrieves it  
THEN the API returns 404  
AND the product does not automatically create another invoice to repair the missing read.

### Scenario 4 - Notification is absent or repeated (recovery)

GIVEN the accepted invoice ID is known  
WHEN a notification is missed, delayed or repeated  
THEN the product uses the supported detail/history read for that original invoice  
AND preserves previously established outcomes rather than starting another send.

## Notes & References

- [SPEC-SEI-023 - OUT-13-15 and OUT-A22/24, results and independent invoices](https://confluence.sage.com/pages/viewpage.action?pageId=937951484).
- [SPEC-SEI-024 - Sections 3.2 and 3.4, result/error meanings; SND-G04/05/07](https://confluence.sage.com/pages/viewpage.action?pageId=937951488).
- [SPEC-SEI-043 - Response, notification and error proposal](https://confluence.sage.com/pages/viewpage.action?pageId=937965432).
- [Spain OpenAPI - commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/spain-einvoicing.api.yaml).
- [External webhook contract - commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/webhooks-einvoicing-external.yaml).

SND-G04: original-result lookup. SND-G05: event security and status/attempt correlation. SND-G07: source/error mappings. The external webhook belongs to Sage's contract, not an AEAT webhook. Do not copy France status UUIDs into the branch's string status field.

The referenced feature branch is contract evidence, not proof of a deployed Spain implementation. Resolve differences with older specs before implementation.

## ERP use cases

CUSTOMER INVOICE ISSUANCE: CII.1.3, CII.4.3, technical sending result only. Buyer decisions, payment reporting and invoice-list presentation keep their owning stories.
