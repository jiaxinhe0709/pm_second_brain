---
id: STORY-SEI-SND-012
title: Sending - Prepare an invoice for public submission
type: story-draft
status: draft
owner: Jiaxin He
created: 2026-11-30
updated: 2026-11-30
related:
  - STORY-SEI-SND-001
  - STORY-SEI-SND-002
  - STORY-SEI-SND-003
  - STORY-SEI-SND-004
confluence:
  publish: false
  page_id: ""
---

# Sending - Prepare an invoice for public submission

## Context

**Draft for review.**

A business needs to prepare a new invoice or a rectifying invoice for sending through Spain's public platform. Before sending, the product checks the sender, recipient, invoice data and any required approval, then prepares the final UBL file. Missing or invalid information must be corrected before submission.

This story prepares the invoice; it does not send it. Sending, correcting an already issued invoice and cancelling an earlier public submission are separate actions covered by their own stories.

## Acceptance Criteria

### Scenario 1 - [API contract] Discover access points and saved business addresses (success)

GIVEN an authenticated product is authorised for the selected dataset  
WHEN it calls GET /accesspoints and GET /datasets/{datasetId}/addresses  
THEN the APIs return their documented 200 catalogue and saved-address results  
AND the caller distinguishes an available access point from an address actually configured for the business.

### Scenario 2 - [Business control] Use a current permitted sender (success)

GIVEN the selected Spanish address is effective and permitted for sending  
WHEN the product prepares an invoice for that accessPointId  
THEN it retains that explicit selection and existing connection reference  
AND rechecks the affected permission and readiness before execution.

### Scenario 3 - [Business control] Selected sender is missing, expired or unconfirmed (failure)

GIVEN no saved, current and permitted sending address establishes the requested selection  
WHEN sending is assessed  
THEN the product holds submission and identifies the setup or refresh action  
AND does not create an address or switch sender automatically.

### Scenario 4 - [API contract] Caller is not authorised for the dataset (failure)

GIVEN an authenticated caller lacks permission for the selected dataset  
WHEN it calls GET /datasets/{datasetId}/addresses  
THEN the API returns 403  
AND does not disclose protected address or connection data.

### Scenario 5 - [Business control] Recipient path is established before submission (success)

GIVEN the product has a permitted sender and sufficient agreed evidence of the intended recipient path  
WHEN it prepares the public invoice request  
THEN it retains the intended recipient context with that invoice  
AND does not fan out to another route.

### Scenario 6 - [Business control] Recipient information is missing or conflicts (failure)

GIVEN supplied recipient information conflicts with resolved evidence or the destination is unknown  
WHEN sending eligibility is checked  
THEN transmission is held with the missing decision and responsible owner  
AND no default recipient platform is invented.

### Scenario 7 - [Contract gap] A supported destination check fails (failure)

GIVEN the intended recipient destination cannot be established through an approved method  
WHEN preparation reaches the destination check  
THEN record the missing lookup contract or unavailable evidence and keep sending held  
AND do not invent a recipient-search endpoint, treat a timeout as not found or choose another route automatically.

### Scenario 8 - [Business control] Final candidate is prepared and approved (success)

GIVEN required invoice facts, action permission and the applicable approval are current  
WHEN the product prepares the final candidate for submission  
THEN the sending flow receives the exact approved revision  
AND preparation itself does not issue or transmit an invoice.

### Scenario 9 - [Business control] Required facts or approval are absent (failure)

GIVEN mandatory business facts or an eligible decision are missing  
WHEN preparation is assessed  
THEN the affected work remains held with the correction or approval owner  
AND a later valid API shape does not bypass that hold.

### Scenario 10 - [Business control] Material invoice input changes (failure)

GIVEN preparation or approval exists for an earlier revision  
WHEN material final data changes  
THEN affected preparation and approval are repeated for the new revision  
AND earlier issued fiscal content is not overwritten.

### Scenario 11 - [Business control] Automatic product flow starts a request (success)

GIVEN the product has an enabled automatic flow and a permitted approval policy  
WHEN it submits one invoice  
THEN the same business, revision and action checks apply  
AND the actor and policy evidence remain available for review.

### Scenario 12 - [Business control] Final file passes the applicable Spain checks (success)

GIVEN the selected mapping, profile and rules have accepted executable evidence  
WHEN final validation runs on the exact bytes to be sent  
THEN eligible sending can continue with the retained file hash and applied versions  
AND transformation preserves the invoice's business meaning.

### Scenario 13 - [Business control] File and request identify different invoices (failure)

GIVEN the uploaded content conflicts with the request or approved final revision  
WHEN content validation runs  
THEN transmission stops and the result identifies the mismatch and correction owner  
AND the issued file is not silently rewritten.

### Scenario 14 - [Business control] Validation fails after the resource was created (failure)

GIVEN the API already created the invoice resource and file upload completed  
WHEN later file validation fails  
THEN the failure remains associated with that original invoice and attempt  
AND the 201 or upload result is not shown as successful public submission.

### Scenario 15 - [Business control] Rules or format support are not qualified (failure)

GIVEN an accepted Spain profile, required rule or DTS execution path is unproved  
WHEN the final file is assessed  
THEN the affected action remains held with an evidence owner  
AND France rules and other-country mappings remain unchanged.

## Notes & References

**Local review only. Not approved for Jira publication.**

API contract scenarios describe the pinned feature-branch contract, not verified deployment. Business control scenarios state product requirements; they are not claims of a documented endpoint. Contract gap scenarios require an agreed interface or mapping before implementation.

API examples assume authentication, dataset permission and valid path identifiers. Documented JSON request bodies use application/vnd.api+json. Include Idempotency-Key where required; this alone does not prove a replay guarantee beyond the documented operation.

The shared API supplies access-point and saved-address reads. Invoice approval, generation and validation are business/product controls, not a standalone preparation endpoint in the pinned API. A recipient destination lookup and executable Spain validation profile still need qualification. Keep ERP invoice issuance separate from preparing a file.

- [SPEC-SEI-023 - OUT-00/08/10 and OUT-A23/25, sender selection](https://confluence.sage.com/pages/viewpage.action?pageId=937951484).
- [SPEC-SEI-024 - Section 2.0, connected access points; SND-G02/09](https://confluence.sage.com/pages/viewpage.action?pageId=937951488).
- [SPEC-SEI-043 - Section 1.1, sender selection semantics](https://confluence.sage.com/pages/viewpage.action?pageId=937965432).
- [Shared e-invoicing OpenAPI - commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/eInvoicingApi.yaml).
- [Spain OpenAPI - commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/spain-einvoicing.api.yaml).
SND-G02: actual sender and destination eligibility. SND-G09: reconcile the new address APIs with older connection reads and prove the selected build supports each offered function. Usage has SEND and EREPORTING, not a RECEIVE enum. Catalogue availability does not prove public access.
The referenced feature branch is contract evidence, not proof of a deployed Spain implementation. Resolve differences with older specs before implementation.
- [SPEC-SEI-023 - OUT-09/10, six-case recipient rule and source conflict; OUT-A03-05/23](https://confluence.sage.com/pages/viewpage.action?pageId=937951484).
- [SPEC-SEI-024 - Section 2.2, public paths and evidence limits; SND-G02/09](https://confluence.sage.com/pages/viewpage.action?pageId=937951488).
- [SPEC-SEI-043 - Section 1.2, proposed per-invoice identities and platforms](https://confluence.sage.com/pages/viewpage.action?pageId=937965432).
SND-G02 owns destination evidence and the OUT-09 source conflict. SND-G09 owns the supported sender-to-recipient path. No recipient-search response or new mandatory recipient property is claimed from an API that does not define one.
- [SPEC-SEI-023 - OUT-01-08 and OUT-Q01/03, preparation, approval and ERP issuance](https://confluence.sage.com/pages/viewpage.action?pageId=937951484).
- [SPEC-SEI-024 - Section 1, preparation and final handoff; SND-G01/06](https://confluence.sage.com/pages/viewpage.action?pageId=937951488).
SND-G01: complete-data and final-revision handoff. SND-G06: product/API boundary, OUT-Q01 approval and OUT-Q03 ERP issuance coordination. No draft endpoint, bulk coordinator or new HTTP code is invented.
- [SPEC-SEI-023 - OUT-08/11 and OUT-A06, exact-file validation and transformation](https://confluence.sage.com/pages/viewpage.action?pageId=937951484).
- [SPEC-SEI-024 - Sections 1 and 3.1, transformation reuse; SND-G01/03/07](https://confluence.sage.com/pages/viewpage.action?pageId=937951488).
- [SPEC-SEI-043 - Supplied SendInvoices example assessment and file handling](https://confluence.sage.com/pages/viewpage.action?pageId=937965432).
SND-G01: input/final data. SND-G03: DTS build, contracts, profile, mappings, rules and trust. SND-G07: resolve schema/media/source differences. The API does not define a standalone validation endpoint or make its attachment enum the Spain legal profile.

Source components: STORY-SEI-SND-001, STORY-SEI-SND-002, STORY-SEI-SND-003, STORY-SEI-SND-004. These are coverage inputs, not separate delivery stories.

## ERP use cases

CUSTOMER INVOICE ISSUANCE: CII.1.1. Sender-selection support only. Product configuration and existing connection API support still need confirmation.

CUSTOMER INVOICE ISSUANCE: CII.1.1, supporting route context. No exact recipient-directory case exists. CII.2.1 mentions a private route despite being labelled Phase 1; it is not included in this public-only story.

CUSTOMER INVOICE ISSUANCE: CII.1.1, CII.7.1. These map to a single invoice's preparation. ERP posting and the automatic trigger remain product work; the current file-upload contract does not establish a complete draft API.

CUSTOMER INVOICE ISSUANCE: CII.1.2, CII.4.2. Validation only; a multi-invoice product action still needs a separate result for each invoice. This does not move ERP invoice creation or bookkeeping to DTS.
