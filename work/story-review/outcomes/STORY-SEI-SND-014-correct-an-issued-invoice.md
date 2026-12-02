---
id: STORY-SEI-SND-014
title: Sending - Correct an issued invoice
type: story-draft
status: draft
owner: Jiaxin He
created: 2026-11-30
updated: 2026-11-30
related:
  - STORY-SEI-SND-009
confluence:
  publish: false
  page_id: ""
---

# Sending - Correct an issued invoice

## Context

**Draft for review.**

A seller needs to correct an invoice that has already been issued. The correction is a separately numbered rectifying invoice that refers to the original and goes through the normal sending flow. The original invoice remains unchanged, and each invoice keeps its own history. A prior rejection is not required.

This is not cancellation of the original submission or repair of a file format. The applicable Spain rules determine the rectifying invoice type; not every correction is a credit note.

## Acceptance Criteria

### Scenario 1 - [Business control] Start correction of an issued invoice (success)

GIVEN the seller is authorised to correct an issued invoice and its incorrect fiscal facts are identified  
WHEN the ERP prepares a separately numbered rectifying invoice that references the original  
THEN the integration receives that new invoice's identity, approved revision and required references  
AND the original invoice and its evidence remain unchanged. Prior rejection is not required.

### Scenario 2 - [API contract] Submit the prepared rectifying invoice (success)

GIVEN an authorised product has the approved rectifying invoice, its own source identity and required headers and attachment metadata  
WHEN it calls POST /datasets/{datasetId}/e-invoices with data.type e-Invoice and operation REQUEST under the qualified Spain mapping  
THEN the API returns 201 with a new data.id and upload references  
AND does not overwrite or cancel the original resource. The 201 does not prove legal completeness or public acceptance.

### Scenario 3 - [Business control] Correction references or mapping are missing (failure)

GIVEN the original cannot be identified or required correction data/document mapping is unconfirmed  
WHEN final preparation is assessed  
THEN external sending remains blocked with the missing information and owner  
AND an accepted API shape does not establish a legally complete rectifying invoice.

### Scenario 4 - [API contract] Invoice POST is invalid (failure)

GIVEN the rectifying-invoice request omits a required operation, attachments or another required API value  
WHEN the product calls POST /datasets/{datasetId}/e-invoices  
THEN the API returns its documented 400 validation response  
AND the original issued invoice remains unchanged.

### Scenario 5 - [Business control] Rectifying invoice receives later outcomes (alternative)

GIVEN the separate rectifying invoice has entered normal sending  
WHEN its technical, buyer or payment evidence is recorded  
THEN those results belong to its own history  
AND do not overwrite the original outcome or reopen a cancelled invoice.

### Scenario 6 - [Contract gap] Only technical representation needs repair (recovery)

GIVEN the approved classification says the fiscal facts are correct and only representation or transport needs repair  
WHEN the supported repair contract is qualified  
THEN recover only the affected original action and revalidate the final bytes  
AND do not assume an attachment-replacement endpoint or create a fiscal rectifying invoice solely for a technical repair.

### Scenario 7 - [Business control] Correction or earlier sending effect is uncertain (failure)

GIVEN the permitted correction path or original external effect cannot be established  
WHEN the product asks to correct, resend or cancel  
THEN the affected action remains held with its decision owner  
AND a fresh POST or cancellation is not used to hide uncertainty.

## Notes & References

**Local review only. Not approved for Jira publication.**

API contract scenarios describe the pinned feature-branch contract, not verified deployment. Business control scenarios state product requirements; they are not claims of a documented endpoint. Contract gap scenarios require an agreed interface or mapping before implementation.

API examples assume authentication, dataset permission and valid path identifiers. Documented JSON request bodies use application/vnd.api+json. Include Idempotency-Key where required; this alone does not prove a replay guarantee beyond the documented operation.

The ERP creates the separately numbered rectifying invoice. The Global API accepts it through the normal invoice POST; it has no correctInvoice operation. The original-reference mapping and Spain document type need qualification. Not every correction is CREDIT_NOTE. A UI Correct action is a product prerequisite, not an API operation.

- [SPEC-SEI-023 - Entry actions: Correct; SPEC-SEI-015 IC-12 handoff; OUT-A09/10 and correction boundaries](https://confluence.sage.com/pages/viewpage.action?pageId=937951484).
- [SPEC-SEI-024 - Sections 2.4 and 3.2, correction limits; SND-G03/04/07](https://confluence.sage.com/pages/viewpage.action?pageId=937951488).
- [Spain OpenAPI - commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/spain-einvoicing.api.yaml).
SND-G03: rectifying-document type, original references, validation and source files. SND-G04: distinct correction identity versus safe repeated transmission. SND-G07: error mappings and SD-CANCEL01 source conflicts. No dedicated correctInvoice contract or fixed fiscal correction code is assumed.
The referenced feature branch is contract evidence, not proof of a deployed Spain implementation. Resolve differences with older specs before implementation.

Source components: STORY-SEI-SND-009. These are coverage inputs, not separate delivery stories.

## ERP use cases

CUSTOMER INVOICE ISSUANCE: CII.1.6, CII.4.6, CII.7.4 cover only technical-rejection classification and recovery. The explicit Correct action and separately numbered rectifying invoice come from the owning specs; the table does not provide complete coverage of that business journey.
