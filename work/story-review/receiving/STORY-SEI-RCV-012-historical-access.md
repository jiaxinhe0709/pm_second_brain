---
id: STORY-SEI-RCV-012
title: Receiving - Preserve permitted historical access and evidence
type: story-draft
status: draft
owner: Jiaxin He
created: 2026-11-27
updated: 2026-11-30
confluence:
  publish: false
  page_id: ""
---

# Receiving - Preserve permitted historical access and evidence

## Context

A business may change or end public access while earlier invoice evidence must remain retained under approved rules. Keep the original source, route and file-role context. Retention does not grant a caller continuing permission to view records.

Authorised saved access uses the normal invoice detail/file path while the resource is retained. The API query description says retention limits availability but does not define a universal retention duration. Full export, holds and deletion schedules require the shared Records and Offboarding contracts; a dataset or credential change is not a deletion instruction.

## Acceptance Criteria

### Scenario 1 - Permitted historical invoice is retained (success)

GIVEN the record is retained and the caller has current permission  
WHEN it calls the invoice detail GET  
THEN the API returns 200 with available historical information  
AND keeps its original source context rather than applying a new route retrospectively.

### Scenario 2 - Permission ended but the record is retained (failure)

GIVEN the caller no longer has dataset permission  
WHEN it requests a retained invoice or its file information  
THEN the API returns 403  
AND retention is not used as authority to disclose the record.

### Scenario 3 - Retention no longer provides the requested resource (failure)

GIVEN the requested resource is not available under its approved retention rules  
WHEN an authorised product retrieves that invoice ID  
THEN the API returns its documented not-found result  
AND no fixed archive period or complete public archive is inferred from the missing record.

### Scenario 4 - A hold or required export prevents deletion (alternative)

GIVEN a record has an applicable approved hold or an unmet export-before-disposal condition  
WHEN disposition is assessed through the owning capability  
THEN affected deletion remains blocked  
AND expiry of a product login is not recorded as successful disposal.

### Scenario 5 - Retained content is missing or corrupt unexpectedly (failure)

GIVEN evidence that should remain retained is missing or fails integrity  
WHEN historical access is requested  
THEN an owned restore or investigation case is opened  
AND the failure is not silently treated as authorised expiry or replaced with another representation.

## Notes & References

- [SPEC-SEI-026 - Section 3.1, source acquisition and stored-file access; RSD-09](https://confluence.sage.com/pages/viewpage.action?pageId=943980648).
- [SPEC-SEI-027 - Section 4, open engineering decisions; RET-G01/05/09](https://confluence.sage.com/pages/viewpage.action?pageId=943980652).
- [Spain OpenAPI - commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/spain-einvoicing.api.yaml).

RET-G01: historical read authority. RET-G05: actual retention, holds, export and saved access. RET-G09: restore/support ownership. No fixed post-exit period or Records API is established by the invoice GET contract.

The referenced feature branch is contract evidence, not proof of a deployed Spain implementation. Resolve differences with older specs before implementation.

## ERP use cases

MODIFYING COMPANY SETTINGS: MCS.2.1, MCS.2.2, MCS.9.1. Cross-epic preservation dependency only. Exact post-exit rights remain open. The source table assigns supplier-disable MSS.7.1 to Phase 2, so it is excluded from this Phase 1 mapping.
