---
id: STORY-SEI-SND-004
title: Sending - Prepare and validate the final public UBL file
type: story-draft
status: draft
owner: Jiaxin He
created: 2026-11-30
updated: 2026-11-30
confluence:
  publish: false
  page_id: ""
---

# Sending - Prepare and validate the final public UBL file

## Context

Before a public transmission, validate the actual final UBL file against the invoice identity, represented business, document type, Spain profile and original/copy purpose. An accepted POST or uploaded file does not establish that its contents are correct.

Assess existing DTS transformation and validation first. Preserve issued business facts, source bytes and the final bytes/hash used by the action. XML processing must not resolve external entities or fetch network resources.

The new API permits application/xml and text/xml, and also retains a ubl-2.1/xml media value. That enum does not by itself establish the accepted Spain UBL 2.5 profile or a complete validation pack. Public validation failures must stop the affected external action, not silently repair issued fiscal data.

## Acceptance Criteria

### Scenario 1 - Final file passes the applicable Spain checks (success)

GIVEN the selected mapping, profile and rules have accepted executable evidence  
WHEN final validation runs on the exact bytes to be sent  
THEN eligible sending can continue with the retained file hash and applied versions  
AND transformation preserves the invoice's business meaning.

### Scenario 2 - File and request identify different invoices (failure)

GIVEN the uploaded content conflicts with the request or approved final revision  
WHEN content validation runs  
THEN transmission stops and the result identifies the mismatch and correction owner  
AND the issued file is not silently rewritten.

### Scenario 3 - Validation fails after the resource was created (failure)

GIVEN the API already created the invoice resource and file upload completed  
WHEN later file validation fails  
THEN the failure remains associated with that original invoice and attempt  
AND the 201 or upload result is not shown as successful public submission.

### Scenario 4 - Rules or format support are not qualified (failure)

GIVEN an accepted Spain profile, required rule or DTS execution path is unproved  
WHEN the final file is assessed  
THEN the affected action remains held with an evidence owner  
AND France rules and other-country mappings remain unchanged.

## Notes & References

- [SPEC-SEI-023 - OUT-08/11 and OUT-A06, exact-file validation and transformation](https://confluence.sage.com/pages/viewpage.action?pageId=937951484).
- [SPEC-SEI-024 - Sections 1 and 3.1, transformation reuse; SND-G01/03/07](https://confluence.sage.com/pages/viewpage.action?pageId=937951488).
- [SPEC-SEI-043 - Supplied SendInvoices example assessment and file handling](https://confluence.sage.com/pages/viewpage.action?pageId=937965432).
- [Spain OpenAPI - commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/spain-einvoicing.api.yaml).

SND-G01: input/final data. SND-G03: DTS build, contracts, profile, mappings, rules and trust. SND-G07: resolve schema/media/source differences. The API does not define a standalone validation endpoint or make its attachment enum the Spain legal profile.

The referenced feature branch is contract evidence, not proof of a deployed Spain implementation. Resolve differences with older specs before implementation.

## ERP use cases

CUSTOMER INVOICE ISSUANCE: CII.1.2, CII.4.2. Validation only; a multi-invoice product action still needs a separate result for each invoice. This does not move ERP invoice creation or bookkeeping to DTS.
