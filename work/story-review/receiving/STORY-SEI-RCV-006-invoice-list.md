---
id: STORY-SEI-RCV-006
title: Receiving - List permitted invoices one page at a time
type: story-draft
status: draft
owner: Jiaxin He
created: 2026-11-27
updated: 2026-11-30
confluence:
  publish: false
  page_id: ""
---

# Receiving - List permitted invoices one page at a time

## Context

A product needs to find invoices already recorded by the E-Invoice API, so it can show invoice history and collect later changes without retrieving each invoice separately.

Use `GET /datasets/{datasetId}/e-invoices` with the documented `filter` parameter. A query must contain a complete `createdAt` and/or `modifiedAt` range. Each supplied range is inclusive, uses second precision and covers no more than seven days. An exact `sourceInvoiceId` lookup may omit dates; that lookup is limited to the authenticated submitting system and access point.

The API must:

- Return `200` with the matching permitted invoices and the collection links.
- Apply all supported filter conditions together using AND. Do not support unfiltered queries, status-only queries, OR, NOT, wildcards or sorting.
- Return an opaque continuation in `links.next` while more results remain. The caller follows that link until it is absent; a short page does not mean collection is complete.
- Reject a cursor used with a different query rather than changing the scope of its results.

Results have no guaranteed order and are not a consistent snapshot. Inclusive date boundaries and changes during paging can repeat records. The product must use invoice/change identity when combining pages and adjacent windows; the API does not promise a duplicate-free snapshot.

Public-platform acquisition belongs to the collection story. This story lists saved API records; it does not define an AEAT query, product screen, total count or page-size limit.

## Acceptance Criteria

### Scenario 1 - List invoices for a valid date window (success)
GIVEN an authorised product has a valid dataset and a supported filter
AND each supplied date range is complete, inclusive, at second precision and no longer than seven days
WHEN it calls GET /datasets/{datasetId}/e-invoices
THEN the E-Invoice API returns 200
AND returns only permitted invoices matching every supplied condition.

### Scenario 2 - Find an invoice by its source identifier (success)
GIVEN an authorised product supplies an exact sourceInvoiceId filter without dates
WHEN it calls GET /datasets/{datasetId}/e-invoices
THEN the E-Invoice API returns 200
AND limits matches to the authenticated submitting system and access point.

### Scenario 3 - Follow the next page (success)
GIVEN a response contains links.next
WHEN the product follows that URL without changing the original query
THEN the E-Invoice API returns 200 with the next permitted page
AND provides the next continuation while more results remain
AND the product continues until links.next is absent, even if an earlier page was short.

### Scenario 4 - No matching saved invoices (success)
GIVEN a valid permitted query has no matching records
WHEN the product calls GET /datasets/{datasetId}/e-invoices
THEN the E-Invoice API returns 200 with an empty result
AND that result does not claim that public-platform collection is complete.

### Scenario 5 - Query has no supported selection window (failure)
GIVEN a request is unfiltered, has only a status condition or supplies an incomplete date range
AND it is not an allowed exact sourceInvoiceId lookup
WHEN the product calls GET /datasets/{datasetId}/e-invoices
THEN the E-Invoice API returns 400
AND identifies the invalid query rather than returning an unbounded invoice list.

### Scenario 6 - Query uses an unsupported range or operator (failure)
GIVEN a query has an invalid timestamp, a range longer than seven days or an unsupported operator, wildcard or sorting request
WHEN the product calls GET /datasets/{datasetId}/e-invoices
THEN the E-Invoice API returns 400
AND does not silently ignore the invalid condition.

### Scenario 7 - Cursor is used with another query (failure)
GIVEN a cursor was issued for a different filter
WHEN the product sends it in page[after] with the changed query
THEN the E-Invoice API returns 400
AND does not disclose results under a different scope.

### Scenario 8 - Caller cannot access the dataset (failure)
GIVEN the authenticated caller lacks permission for the requested dataset
WHEN it requests the first or a later page
THEN the E-Invoice API returns 403
AND returns no protected invoice records.

### Scenario 9 - Records change while the product reads pages (alternative)
GIVEN invoice records change during paging or fall on two inclusive window boundaries
WHEN the product combines the returned records
THEN it does not rely on page order or a consistent snapshot
AND handles repeated invoice/change identities without creating another business invoice.

## Notes & References

- [SPEC-SEI-026 - Customer list, open and download; RSD-01/03/07 and RET-API-01](https://confluence.sage.com/pages/viewpage.action?pageId=943980648).
- [SPEC-SEI-027 - Section 4, open engineering decisions; RET-G01/03/06](https://confluence.sage.com/pages/viewpage.action?pageId=943980652).
- [SPEC-SEI-042 - Existing retrieval API reference; confirm applicable operations and response contracts](https://confluence.sage.com/pages/viewpage.action?pageId=943980662).
- [Spain OpenAPI - Query-Invoices, GET /datasets/{datasetId}/e-invoices; commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/spain-einvoicing.api.yaml).

The feature branch is a proposed contract baseline, not proof of deployment. RET-G01 still covers business/dataset and record-ID binding; RET-G03 still covers collection progress, cursor-expiry recovery and retention limits; RET-G06 still covers the public integration. Page-size and rate limits remain undefined. Reconcile older spec pagination wording with this contract before implementation. Release allocation is outside this description.

## ERP use cases

SUPPLIER INVOICE RECEIPT: SIR.1.1, supporting mapping only. The spreadsheet does not explicitly state the product-facing list or pagination cases. Add those acceptance cases during joint refinement.