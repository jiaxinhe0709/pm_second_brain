---
id: STORY-SEI-RCV-016
title: Receiving - Preserve permitted historical invoice access
type: story-draft
status: draft
owner: Jiaxin He
created: 2026-11-30
updated: 2026-11-30
related:
  - STORY-SEI-RCV-012
confluence:
  publish: false
  page_id: ""
---

# Receiving - Preserve permitted historical invoice access

## Context

**Draft for review.**

A business may still need earlier invoices and their evidence after its public-platform setup changes or its services end. Preserve permitted access to the saved originals, copies and history under the applicable authority and retention conditions. Do not present an unavailable original as available merely because a copy remains.

Access to saved history does not restore permission to collect or submit new invoices. Agreeing exit terms and ending public access belong to the Offboarding stories.

## Acceptance Criteria

### Scenario 1 - [API contract] Permitted historical invoice is retained (success)

GIVEN a saved historical invoice is retained and the caller has current dataset permission  
WHEN it calls GET /datasets/{datasetId}/e-invoices/{e-invoiceId}  
THEN the API returns 200 with available saved invoice information  
AND the caller keeps the recorded source context. This does not promise a retention period or continued live-source access.

### Scenario 2 - [API contract] Permission ended but the record is retained (failure)

GIVEN the caller no longer has permission for the dataset  
WHEN it calls GET /datasets/{datasetId}/e-invoices/{e-invoiceId}  
THEN the API returns 403  
AND retained data is not disclosed merely because it still exists.

### Scenario 3 - [API contract] Retention no longer provides the requested resource (failure)

GIVEN the caller is authorised but the requested invoice resource is not found  
WHEN it calls GET /datasets/{datasetId}/e-invoices/{e-invoiceId}  
THEN the API returns 404  
AND the caller does not infer that a retention deadline expired or that a required original was lawfully deleted.

### Scenario 4 - [Business control] A hold or required export prevents deletion (alternative)

GIVEN a record has an applicable approved hold or an unmet export-before-disposal condition  
WHEN disposition is assessed through the owning capability  
THEN affected deletion remains blocked  
AND expiry of a product login is not recorded as successful disposal.

### Scenario 5 - [Business control] Retained content is missing or corrupt unexpectedly (failure)

GIVEN evidence that should remain retained is missing or fails integrity  
WHEN historical access is requested  
THEN an owned restore or investigation case is opened  
AND the failure is not silently treated as authorised expiry or replaced with another representation.

## Notes & References

**Local review only. Not approved for Jira publication.**

API contract scenarios describe the pinned feature-branch contract, not verified deployment. Business control scenarios state product requirements; they are not claims of a documented endpoint. Contract gap scenarios require an agreed interface or mapping before implementation.

API examples assume authentication, dataset permission and valid path identifiers. Documented JSON request bodies use application/vnd.api+json. Include Idempotency-Key where required; this alone does not prove a replay guarantee beyond the documented operation.

The detail API supports authorised reads and 403/404 responses. It does not define retention periods, holds, disposal, restore or post-exit entitlements. Missing data must not be interpreted as authorised expiry without the owning Records decision.

- [SPEC-SEI-026 - Section 3.1, source acquisition and stored-file access; RSD-09](https://confluence.sage.com/pages/viewpage.action?pageId=943980648).
- [SPEC-SEI-027 - Section 4, open engineering decisions; RET-G01/05/09](https://confluence.sage.com/pages/viewpage.action?pageId=943980652).
- [Spain OpenAPI - commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/spain-einvoicing.api.yaml).
RET-G01: historical read authority. RET-G05: actual retention, holds, export and saved access. RET-G09: restore/support ownership. No fixed post-exit period or Records API is established by the invoice GET contract.
The referenced feature branch is contract evidence, not proof of a deployed Spain implementation. Resolve differences with older specs before implementation.

Source components: STORY-SEI-RCV-012. These are coverage inputs, not separate delivery stories.

## ERP use cases

MODIFYING COMPANY SETTINGS: MCS.2.1, MCS.2.2, MCS.9.1. Cross-epic preservation dependency only. Exact post-exit rights remain open. The source table assigns supplier-disable MSS.7.1 to Phase 2, so it is excluded from this Phase 1 mapping.
