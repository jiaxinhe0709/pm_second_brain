---
id: STORY-SEI-SND-016
title: Sending - Handle a required PDF companion
type: story-draft
status: draft
owner: Jiaxin He
created: 2026-11-30
updated: 2026-11-30
related:
  - STORY-SEI-SND-011
confluence:
  publish: false
  page_id: ""
---

# Sending - Handle a required PDF companion

## Context

**Draft for review.**

A recipient may need a PDF companion as well as the invoice sent through the public platform. Where this requirement and a supported recipient channel are confirmed, the product handles the PDF and keeps it linked to the same invoice. Its delivery result is separate from the public UBL submission result, so a failed PDF transfer must not cause another invoice submission.

This capability remains conditional. A PDF attachment alone does not establish a delivery obligation, a supported channel or proof of recipient delivery.

## Acceptance Criteria

### Scenario 1 - [Contract gap] Required companion is supplied (success)

GIVEN the product rule requires a PDF for the invoice  
WHEN the local product provides a safe file matching the final revision  
THEN the flow retains that revision/file binding  
AND uses only the separately approved recipient-delivery channel.

### Scenario 2 - [Business control] Required PDF or channel is missing (failure)

GIVEN the PDF is missing, unsafe or mismatched, or no permitted recipient channel is established  
WHEN readiness is assessed  
THEN the affected obligation remains open with the product or channel owner  
AND application/pdf support is not treated as public-platform delivery proof.

### Scenario 3 - [Business control] Construct the public submission (success)

GIVEN the structured public invoice action is ready  
WHEN its SPFE request is built  
THEN the PDF companion is excluded from that public request  
AND its recipient-delivery result remains separate.

### Scenario 4 - [Contract gap] Companion delivery fails after structured success (recovery)

GIVEN the structured invoice was submitted successfully  
WHEN only the separate PDF action fails or has an unknown result  
THEN recovery preserves structured-invoice success and addresses only the PDF action  
AND does not create another invoice or repeat a successful public transmission.

## Notes & References

**Local review only. Not approved for Jira publication.**

API contract scenarios describe the pinned feature-branch contract, not verified deployment. Business control scenarios state product requirements; they are not claims of a documented endpoint. Contract gap scenarios require an agreed interface or mapping before implementation.

API examples assume authentication, dataset permission and valid path identifiers. Documented JSON request bodies use application/vnd.api+json. Include Idempotency-Key where required; this alone does not prove a replay guarantee beyond the documented operation.

The attachment mimetype enum includes application/pdf, but it does not define PDF generation, recipient delivery, email, proof of delivery or recovery for that channel. Excluding the companion from the SPFE request is the recorded product/country rule, not a generic schema rejection of PDFs. A qualified delivery contract is still required.

- [SPEC-SEI-023 - Transitional PDF behaviour; OUT-PDF-R01/02 and OUT-PDF-A01-03](https://confluence.sage.com/pages/viewpage.action?pageId=937951484).
- [SPEC-SEI-024 - Section 3.3, PDF delivery qualification; SND-G03/05/08](https://confluence.sage.com/pages/viewpage.action?pageId=937951488).
- [Spain OpenAPI - commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/spain-einvoicing.api.yaml).
SND-G03: file binding and safety. SND-G05: separate result evidence. SND-G08: applicability, channel, timing, operational owner and release. No PDF-generation, email or channel-recovery endpoint is inferred from the attachment enum.
The referenced feature branch is contract evidence, not proof of a deployed Spain implementation. Resolve differences with older specs before implementation.

Source components: STORY-SEI-SND-011. These are coverage inputs, not separate delivery stories.

## ERP use cases

No exact transitional-PDF case exists in the supplied ERP table. This candidate follows the recorded product rule and remains conditional on applicability, channel qualification and release allocation.
