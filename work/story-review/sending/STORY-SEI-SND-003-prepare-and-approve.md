---
id: STORY-SEI-SND-003
title: Sending - Check invoice data and required approval before sending
type: story-draft
status: draft
owner: Jiaxin He
created: 2026-11-30
updated: 2026-11-30
confluence:
  publish: false
  page_id: ""
---

# Sending - Check invoice data and required approval before sending

## Context

A product must prepare complete invoice facts and obtain any required approval before asking the service to send the final invoice. The selected approval must cover that exact business, action and invoice revision.

The API branch starts at a source-document invoice POST; it does not define a separate Spain draft-preparation or ERP issuance endpoint. Keep those product handoffs separate. A changed final candidate invalidates affected preparation and approval. The ERP owns issuance; the API does not acquire that responsibility by returning 201.

The same checks apply when the product's permitted automatic flow initiates sending. Automatic operation must record the applicable approval policy rather than bypass it.

## Acceptance Criteria

### Scenario 1 - Final candidate is prepared and approved (success)

GIVEN required invoice facts, action permission and the applicable approval are current  
WHEN the product prepares the final candidate for submission  
THEN the sending flow receives the exact approved revision  
AND preparation itself does not issue or transmit an invoice.

### Scenario 2 - Required facts or approval are absent (failure)

GIVEN mandatory business facts or an eligible decision are missing  
WHEN preparation is assessed  
THEN the affected work remains held with the correction or approval owner  
AND a later valid API shape does not bypass that hold.

### Scenario 3 - Material invoice input changes (failure)

GIVEN preparation or approval exists for an earlier revision  
WHEN material final data changes  
THEN affected preparation and approval are repeated for the new revision  
AND earlier issued fiscal content is not overwritten.

### Scenario 4 - Automatic product flow starts a request (success)

GIVEN the product has an enabled automatic flow and a permitted approval policy  
WHEN it submits one invoice  
THEN the same business, revision and action checks apply  
AND the actor and policy evidence remain available for review.

## Notes & References

- [SPEC-SEI-023 - OUT-01-08 and OUT-Q01/03, preparation, approval and ERP issuance](https://confluence.sage.com/pages/viewpage.action?pageId=937951484).
- [SPEC-SEI-024 - Section 1, preparation and final handoff; SND-G01/06](https://confluence.sage.com/pages/viewpage.action?pageId=937951488).
- [Spain OpenAPI - commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/spain-einvoicing.api.yaml).

SND-G01: complete-data and final-revision handoff. SND-G06: product/API boundary, OUT-Q01 approval and OUT-Q03 ERP issuance coordination. No draft endpoint, bulk coordinator or new HTTP code is invented.

The referenced feature branch is contract evidence, not proof of a deployed Spain implementation. Resolve differences with older specs before implementation.

## ERP use cases

CUSTOMER INVOICE ISSUANCE: CII.1.1, CII.7.1. These map to a single invoice's preparation. ERP posting and the automatic trigger remain product work; the current file-upload contract does not establish a complete draft API.
