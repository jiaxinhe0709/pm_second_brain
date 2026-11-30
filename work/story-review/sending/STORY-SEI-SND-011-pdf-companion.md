---
id: STORY-SEI-SND-011
title: Sending - Handle a required PDF companion separately from public submission
type: story-draft
status: draft
owner: Jiaxin He
created: 2026-11-30
updated: 2026-11-30
confluence:
  publish: false
  page_id: ""
---

# Sending - Handle a required PDF companion separately from public submission

## Context

Where the agreed transitional product rule requires a readable PDF, the local product generates it for the exact final invoice revision. A readable companion is not the structured UBL invoice or a faithful public copy.

The shared attachment schema permits application/pdf and Human_Readable, but that transport vocabulary does not prove the public platform accepts a PDF. Exclude the companion from the public SPFE request, including MIME attachments. Public structured delivery needs a separately approved recipient channel for the PDF.

Track the companion's result separately. PDF-only failure must not resend a successful structured invoice or change its proved public outcome.

## Acceptance Criteria

### Scenario 1 - Required companion is supplied (success)

GIVEN the product rule requires a PDF for the invoice  
WHEN the local product provides a safe file matching the final revision  
THEN the flow retains that revision/file binding  
AND uses only the separately approved recipient-delivery channel.

### Scenario 2 - Required PDF or channel is missing (failure)

GIVEN the PDF is missing, unsafe or mismatched, or no permitted recipient channel is established  
WHEN readiness is assessed  
THEN the affected obligation remains open with the product or channel owner  
AND application/pdf support is not treated as public-platform delivery proof.

### Scenario 3 - Construct the public submission (success)

GIVEN the structured public invoice action is ready  
WHEN its SPFE request is built  
THEN the PDF companion is excluded from that public request  
AND its recipient-delivery result remains separate.

### Scenario 4 - Companion delivery fails after structured success (recovery)

GIVEN the structured invoice was submitted successfully  
WHEN only the separate PDF action fails or has an unknown result  
THEN recovery preserves structured-invoice success and addresses only the PDF action  
AND does not create another invoice or repeat a successful public transmission.

## Notes & References

- [SPEC-SEI-023 - Transitional PDF behaviour; OUT-PDF-R01/02 and OUT-PDF-A01-03](https://confluence.sage.com/pages/viewpage.action?pageId=937951484).
- [SPEC-SEI-024 - Section 3.3, PDF delivery qualification; SND-G03/05/08](https://confluence.sage.com/pages/viewpage.action?pageId=937951488).
- [Spain OpenAPI - commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/spain-einvoicing.api.yaml).

SND-G03: file binding and safety. SND-G05: separate result evidence. SND-G08: applicability, channel, timing, operational owner and release. No PDF-generation, email or channel-recovery endpoint is inferred from the attachment enum.

The referenced feature branch is contract evidence, not proof of a deployed Spain implementation. Resolve differences with older specs before implementation.

## ERP use cases

No exact transitional-PDF case exists in the supplied ERP table. This candidate follows the recorded product rule and remains conditional on applicability, channel qualification and release allocation.
