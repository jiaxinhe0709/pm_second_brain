---
id: STORY-SEI-RCV-001
title: Receiving - Collect public invoices and recover collection gaps
type: story-draft
status: draft
owner: Jiaxin He
created: 2026-11-27
updated: 2026-11-30
confluence:
  publish: false
  page_id: ""
---

# Receiving - Collect public invoices and recover collection gaps

## Context

Products need incoming public invoices and later changes even when no customer is signed in. Background public collection must retain which source range and items were saved, checked or excluded under an approved rule.

Public discovery/download uses its own SPFE contract and authority. The product-facing GET invoice filter uses API resource createdAt/modifiedAt; it must not be mistaken for an AEAT presentation-date query. The pinned connector command schema does not define a PULL_INVOICES command.

After public acquisition, an authorised connector records incoming invoices through operation PUBLISH and publishes supported status evidence. It must not cause another external send. Recover only missing coverage after a failed page or restart, preserving completed capture and original invoice identities.

## Acceptance Criteria

### Scenario 1 - Collect without an interactive user (success)

GIVEN public collection is enabled with current business and environment authority  
WHEN the agreed background trigger runs  
THEN the collector uses the supported public discovery/download method  
AND retains proved progress without requiring a signed-in customer.

### Scenario 2 - Record an acquired public invoice (success)

GIVEN a qualified public invoice has been acquired for the intended business  
WHEN the authorised connector records it with operation PUBLISH  
THEN the API returns its documented 201 resource result  
AND no new SEND_INVOICE command is triggered by that publication.

### Scenario 3 - Recover a partial page or interrupted run (recovery)

GIVEN some invoices were saved and classified before collection stopped  
WHEN bounded collection recovery runs  
THEN it preserves those items and their identities  
AND resumes the unproved range without marking unsaved items as complete.

### Scenario 4 - Source failure or access loss prevents collection (failure)

GIVEN the public query fails or authority for the affected business ends  
WHEN collection cannot safely continue  
THEN the result retains the gap, last confirmed progress, next action and owner  
AND does not report successful empty discovery or disturb other authorised businesses.

## Notes & References

- [SPEC-SEI-026 - Section 3.1, source acquisition and stored-file access; RSD-01-06/08](https://confluence.sage.com/pages/viewpage.action?pageId=943980648).
- [SPEC-SEI-027 - Section 4, open engineering decisions; RET-G01/03/06/09](https://confluence.sage.com/pages/viewpage.action?pageId=943980652).
- [SPEC-SEI-042 - Existing retrieval API reference; qualify public discovery and download operations](https://confluence.sage.com/pages/viewpage.action?pageId=943980662).
- [Spain OpenAPI - commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/spain-einvoicing.api.yaml).

RET-G01: source/business mapping. RET-G03: cadence, source continuation and API change-window handling. RET-G06: actual public query/download binding. RET-G09: saved progress, retries and support. Do not equate public acquisition completion with an empty saved-record list.

The referenced feature branch is contract evidence, not proof of a deployed Spain implementation. Resolve differences with older specs before implementation.

## ERP use cases

SUPPLIER INVOICE RECEIPT: SIR.1.1, SIR.1.3, SIR.1.4. ONBOARDING: ON.8.1, ON.8.2. MODIFYING COMPANY SETTINGS: MCS.8.1, MCS.8.2. Scheduling settings are partial mappings; lifecycle status meanings and local settings persistence are not completed by this story.
