---
id: STORY-SEI-LIF-001
title: Lifecycle - Collect and refresh public invoice status evidence
type: story-draft
status: draft
owner: Jiaxin He
created: 2026-11-30
updated: 2026-11-30
confluence:
  publish: false
  page_id: ""
---

# Lifecycle - Collect and refresh public invoice status evidence

## Context

Products need public invoice changes already collected by the connector and recorded by the Global API. Keep public-platform consultation separate from reading saved API history.

An authorised connector records a received status through `POST /datasets/{datasetId}/e-invoices/{e-invoiceId}/status` using `operation: PUBLISH` and the string `status`. The API creates an e-InvoiceStatus record with its own statusId. Publication must not trigger another REPORT_STATUS command.

For saved incremental reads, query invoice modifiedAt windows without a status filter and follow links.next until absent. Public discovery itself uses the actual SPFE query contract, not the API resource's modifiedAt date.

## Acceptance Criteria

### Scenario 1 - Publish collected evidence without a command loop (success)

GIVEN the connector is authorised for the matching invoice and dataset  
WHEN it POSTs a valid status with operation PUBLISH  
THEN the API returns 201 with the status record's data.id  
AND does not create another REPORT_STATUS command from that publication.

### Scenario 2 - Read saved API changes (success)

GIVEN an authorised product has a valid modifiedAt window no longer than seven days  
WHEN it queries saved invoices without a status filter and follows every continuation  
THEN the API returns the documented 200 pages  
AND the product handles repeated change identities rather than assuming a snapshot.

### Scenario 3 - Status request is invalid (failure)

GIVEN status or operation is missing or operation has an invalid value  
WHEN the status POST is validated  
THEN the API returns 400  
AND the invalid request is not recorded as successful public reporting.

### Scenario 4 - Source refresh cannot complete (failure)

GIVEN public consultation fails or evidence is incomplete  
WHEN Lifecycle cannot obtain a reliable new result  
THEN it retains the last evidenced outcome with its age, gap and owner  
AND a saved-history read is not described as successful new AEAT consultation.

## Notes & References

- [SPEC-SEI-029 - Section 3, LCS-01-03/06; LCS-R08/11, collection versus saved reads](https://confluence.sage.com/pages/viewpage.action?pageId=937965384).
- [SPEC-SEI-030 - Sections 2-3, public query reuse; LIF-G01/02/05](https://confluence.sage.com/pages/viewpage.action?pageId=937965388).
- [SPEC-SEI-041 - Existing history/read calls and Spain mapping limits](https://confluence.sage.com/pages/viewpage.action?pageId=937965396).
- [Shared e-invoicing OpenAPI - commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/eInvoicingApi.yaml).
- [Spain OpenAPI - commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/spain-einvoicing.api.yaml).
- [External webhook contract - commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/webhooks-einvoicing-external.yaml).

LIF-G01: source/country binding. LIF-G02: history and query coverage. LIF-G05: event identity/correlation. The status route is in the shared API. No polling frequency, scheduler-setting API or AEAT webhook is introduced.

The referenced feature branch is contract evidence, not proof of a deployed Spain implementation. Resolve differences with older specs before implementation.

## ERP use cases

CUSTOMER INVOICE LIFECYCLE: CIL.1.1, CIL.1.2, CIL.4.1, CIL.4.2. SUPPLIER INVOICE RECEIPT: SIR.1.1, status slice only. ONBOARDING: ON.8.1, ON.8.2. MODIFYING COMPANY SETTINGS: MCS.8.1, MCS.8.2. Schedule-setting persistence and source-to-product status interpretation remain partial/open coverage; these rows do not define a new configuration endpoint.
