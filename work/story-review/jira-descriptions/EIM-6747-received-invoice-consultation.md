---
id: JIRA-EIM-6747
title: Receiving - Collect public invoices and expose saved list and detail
type: story-draft
status: draft
owner: Jiaxin He
created: 2026-11-30
updated: 2026-11-30
confluence:
  publish: false
  page_id: ""
---

# Receiving - Collect public invoices and expose saved list and detail

## Context

A product needs received public invoices even when no customer is signed in, then needs to list and open the saved records. These are two different operations: the connector acquires invoices through qualified SPFE discovery/download, while products query records already held by the Global API.

Public collection retains proved range/item progress and preserves good capture across failures. An authorised connector records acquired invoices using `operation: PUBLISH`; this must not trigger another send. The command schema does not define a general pull-invoices command, and API createdAt/modifiedAt windows are not AEAT presentation-date windows.

Products use `GET /datasets/{datasetId}/e-invoices` with a supported filter. Each supplied createdAt/modifiedAt range is complete, inclusive, second-precision and no longer than seven days. An exact sourceInvoiceId lookup may omit dates and is scoped to the authenticated submitting system and access point. Filters use AND; status-only/unfiltered queries, OR, NOT, wildcards and sorting are unsupported.

Follow links.next until absent. Results have no guaranteed order or consistent snapshot, so short pages and repeated boundary records do not prove completion. Products reconcile by invoice/change identity rather than relying on order.

Open saved detail through the invoice-ID GET. With includeAttachments=false, attachments is omitted and URL generation is skipped. A 200 read does not prove complete public acquisition, ERP receipt or buyer acceptance. File transfer and lifecycle actions remain separate choices.

## Acceptance Criteria

### Scenario 1 - Collect without a signed-in user (success)

GIVEN enabled public collection has current authority and a supported public contract  
WHEN the background trigger runs  
THEN the collector obtains eligible source evidence and saves proved progress  
AND recording the acquired invoice with PUBLISH returns its resource result without another SEND_INVOICE command.

### Scenario 2 - Recover an interrupted public collection (recovery)

GIVEN some invoices were saved and classified before a source failure  
WHEN bounded recovery runs  
THEN good capture and original identities remain retained  
AND only unproved coverage is recovered without reporting an incomplete range as complete.

### Scenario 3 - Query saved invoices in a valid window (success)

GIVEN an authorised product supplies supported filters and valid complete ranges no longer than seven days  
WHEN it calls the invoice collection GET  
THEN the API returns 200 with matching permitted saved records  
AND every supplied condition is applied using AND.

### Scenario 4 - Use exact sourceInvoiceId lookup without dates (success)

GIVEN the product supplies an allowed exact sourceInvoiceId filter  
WHEN it queries saved invoices without dates  
THEN the API returns 200  
AND restricts matches to the authenticated submitting system and access point.

### Scenario 5 - Continue until the last page (success)

GIVEN a response contains links.next  
WHEN the product follows it with the original query  
THEN the API returns the next permitted page  
AND the product continues until links.next is absent, handling repeats without assuming snapshot order.

### Scenario 6 - Invalid query or mismatched cursor (failure)

GIVEN a query has an invalid/incomplete range, spans more than seven days, uses an unsupported selection or reuses a cursor with another filter  
WHEN the collection GET validates it  
THEN the API returns 400  
AND does not silently ignore the invalid condition or broaden access.

### Scenario 7 - Open a retained invoice without attachment generation (success)

GIVEN the caller may access the invoice ID  
WHEN it calls the detail GET with includeAttachments=false  
THEN the API returns 200 with available metadata and history  
AND omits attachments and skips download-URL generation without creating any business action.

### Scenario 8 - Empty result, missing invoice or denied access (failure)

GIVEN a valid list has no matches, a permitted detail ID is absent, or the authenticated caller lacks dataset access  
WHEN the corresponding list/detail operation runs  
THEN a valid empty list returns 200, missing detail returns 404, and denied dataset access returns 403  
AND none of those results is presented as proof of completed public collection.

## Notes & References

- [SPEC-SEI-026 - RSD-01-08, public acquisition and customer list/open/download](https://confluence.sage.com/pages/viewpage.action?pageId=943980648).
- [SPEC-SEI-027 - RET-G01/03/04/06/08/09, source/query/detail qualification](https://confluence.sage.com/pages/viewpage.action?pageId=943980652).
- [SPEC-SEI-042 - Retrieval API evidence and Spain differences](https://confluence.sage.com/pages/viewpage.action?pageId=943980662).
- [Spain OpenAPI - Query-Invoices, Retrieve-Invoice and publication, commit c2dfbd0](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/spain-einvoicing.api.yaml).

Reconcile the older pagination expectation with the explicit non-snapshot branch contract. Cursor expiry recovery, page-size/rate limits, retention cutoff and complete source-to-product freshness representation remain unresolved. The branch does not prove deployed collection support. Scope can be split by the team without creating overlapping copies of the existing issue.

## ERP use cases

SUPPLIER INVOICE RECEIPT: SIR.1.1, SIR.1.3, SIR.1.4, SIR.1.5. ONBOARDING: ON.8.1, ON.8.2. MODIFYING COMPANY SETTINGS: MCS.8.1, MCS.8.2. Scheduling settings and list/detail cases have partial ERP coverage; these rows do not establish another configuration API.