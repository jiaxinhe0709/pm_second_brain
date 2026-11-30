---
id: STORY-SEI-SND-009
title: Sending - Correct an issued invoice and send its rectifying invoice
type: story-draft
status: draft
owner: Jiaxin He
created: 2026-11-30
updated: 2026-11-30
confluence:
  publish: false
  page_id: ""
---

# Sending - Correct an issued invoice and send its rectifying invoice

## Context

A business or its authorised accountant selects **Correct** when an issued invoice's fiscal content needs correction. This is separate from Send and Cancel; correction does not require a prior rejection.

Under SPEC-SEI-015 IC-12 and the Sending entry-action rule, the ERP prepares a separately numbered rectifying invoice referencing the original. Preserve the original content, number and history. The new invoice receives its own preparation, validation, approval, sending and lifecycle results.

Submit the prepared rectifying invoice through `POST /datasets/{datasetId}/e-invoices` with `operation: REQUEST`, using the qualified Spain document mapping and required original references. The API returns `201` with a new e-invoice ID and upload references, not proof of public admission.

The branch has no operation or field named `correctInvoice`. Do not invent a PATCH of the issued original, assume every rectification is a CREDIT_NOTE, or add undocumented reference fields to the API envelope. Bind required references through the actual invoice content and agreed mapping.

A rejection caused only by sending, routing or UBL representation is different. Where the approved classification allows it, repair that representation through safe recovery of the original action without changing issued fiscal facts. Wrong amounts, NIF or tax require the rectifying-invoice path.

## Acceptance Criteria

### Scenario 1 - Start correction of an issued invoice (success)

GIVEN an issued invoice has incorrect fiscal content and the caller may correct it  
WHEN the user selects Correct in the product  
THEN the ERP starts a separately numbered rectifying invoice referencing the original  
AND preserves the original and its evidence without requiring prior rejection.

### Scenario 2 - Submit the prepared rectifying invoice (success)

GIVEN the rectifying invoice has its own number, source identity, required references and valid final files  
AND current authority, approval, sender and destination checks pass  
WHEN the product calls POST /datasets/{datasetId}/e-invoices with operation REQUEST and the approved Spain mapping  
THEN the API returns 201 with a new e-invoice data.id and upload references  
AND does not overwrite or cancel the original resource.

### Scenario 3 - Correction references or mapping are missing (failure)

GIVEN the original cannot be identified or required correction data/document mapping is unconfirmed  
WHEN final preparation is assessed  
THEN external sending remains blocked with the missing information and owner  
AND an accepted API shape does not establish a legally complete rectifying invoice.

### Scenario 4 - Invoice POST is invalid (failure)

GIVEN the rectifying-invoice POST omits operation, attachments or another required API value  
WHEN the API validates the request  
THEN it returns 400  
AND the issued original remains unchanged.

### Scenario 5 - Rectifying invoice receives later outcomes (alternative)

GIVEN the separate rectifying invoice has entered normal sending  
WHEN its technical, buyer or payment evidence is recorded  
THEN those results belong to its own history  
AND do not overwrite the original outcome or reopen a cancelled invoice.

### Scenario 6 - Only technical representation needs repair (recovery)

GIVEN approved classification confirms that issued fiscal facts are correct  
WHEN a permitted routing or UBL representation repair is made  
THEN final bytes are revalidated and only the affected original action is recovered safely  
AND no rectifying invoice is created solely to repair transport or representation.

### Scenario 7 - Correction or earlier sending effect is uncertain (failure)

GIVEN the permitted correction path or original external effect cannot be established  
WHEN the product asks to correct, resend or cancel  
THEN the affected action remains held with its decision owner  
AND a fresh POST or cancellation is not used to hide uncertainty.

## Notes & References

- [SPEC-SEI-023 - Entry actions: Correct; SPEC-SEI-015 IC-12 handoff; OUT-A09/10 and correction boundaries](https://confluence.sage.com/pages/viewpage.action?pageId=937951484).
- [SPEC-SEI-024 - Sections 2.4 and 3.2, correction limits; SND-G03/04/07](https://confluence.sage.com/pages/viewpage.action?pageId=937951488).
- [Spain OpenAPI - commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/spain-einvoicing.api.yaml).

SND-G03: rectifying-document type, original references, validation and source files. SND-G04: distinct correction identity versus safe repeated transmission. SND-G07: error mappings and SD-CANCEL01 source conflicts. No dedicated correctInvoice contract or fixed fiscal correction code is assumed.

The referenced feature branch is contract evidence, not proof of a deployed Spain implementation. Resolve differences with older specs before implementation.

## ERP use cases

CUSTOMER INVOICE ISSUANCE: CII.1.6, CII.4.6, CII.7.4 cover only technical-rejection classification and recovery. The explicit Correct action and separately numbered rectifying invoice come from the owning specs; the table does not provide complete coverage of that business journey.
