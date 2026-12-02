---
id: STORY-SEI-OFF-010
title: Offboarding - Hand over evidence and agree post-exit access
type: story-draft
status: draft
owner: Jiaxin He
created: 2026-11-30
updated: 2026-11-30
related:
  - STORY-SEI-OFF-005
  - STORY-SEI-OFF-006
confluence:
  publish: false
  page_id: ""
---

# Offboarding - Hand over evidence and agree post-exit access

## Context

**Draft for review.**

After ending public-platform services, the business still needs the agreed invoice records and evidence, plus clear terms for later access. Hand over the agreed material, identify anything missing or unavailable, and name who must resolve it. Agree what remains accessible, for how long and under whose responsibility.

A handover attempt does not prove that the recipient received a complete set. Access to retained records does not allow new sending, collection or reporting. The handover and post-exit access process still needs qualification, and ending services does not by itself authorise deletion.

## Acceptance Criteria

### Scenario 1 - [Contract gap] Agreed evidence is delivered or archive access is verified (success)

GIVEN the recipient is authorised and the agreed inventory is complete  
WHEN the supported export/archive process completes its checks  
THEN exact source files and distinct original/copy/derived roles are retained  
AND agreed coverage, integrity evidence and the usable access path are provided.

### Scenario 2 - [Contract gap] Package is incomplete or unreadable (failure)

GIVEN a required file is missing, a part is corrupt or relationships do not reconcile  
WHEN package validation runs  
THEN the omission and repair owner are exposed  
AND no complete-export result or invented receipt is recorded.

### Scenario 3 - [Contract gap] Access expires or later evidence arrives (recovery)

GIVEN an export link expires or relevant evidence arrives after the snapshot  
WHEN supported recovery is requested  
THEN recipient permission is rechecked and renewed access or a linked addition is supplied where permitted  
AND earlier snapshots and receipts remain retained.

### Scenario 4 - [Contract gap] Downloaded files do not establish accepted duties (alternative)

GIVEN the recipient retrieves an export  
WHEN handover progress is recorded  
THEN download stays distinct from accepted custody and business duties  
AND the earlier-work owner obtains the additional acceptance and authority evidence.

### Scenario 5 - [Business control] Approved exit terms are shown (success)

GIVEN the applicable terms and responsible owners are approved  
WHEN the customer reviews planned exit  
THEN continuing channels, dates, unresolved work and escalation are shown  
AND support, general access, copy access and retention remain distinct.

### Scenario 6 - [Business control] Required work remains open at expiry (failure)

GIVEN a support/access end date approaches while a duty or agreed export is unfinished  
WHEN expiry is assessed  
THEN its owner decides a permitted continuation or evidenced handover  
AND the date alone does not complete the duty or restore new-work permission.

### Scenario 7 - [Business control] Customer has not retrieved or accepted the export (alternative)

GIVEN evidence was made available but retrieval or acceptance is unconfirmed  
WHEN the notice/access period ends  
THEN only the approved non-response policy applies  
AND silence is not treated as delivery, acceptance or deletion consent.

### Scenario 8 - [Business control] Retention continues after general access ends (alternative)

GIVEN an approved hold or retention requirement still applies  
WHEN record disposition is assessed  
THEN shared Records rules and a responsible custodian govern the retained evidence  
AND revoked callers do not obtain protected invoice access because records still exist.

## Notes & References

**Local review only. Not approved for Jira publication.**

API contract scenarios describe the pinned feature-branch contract, not verified deployment. Business control scenarios state product requirements; they are not claims of a documented endpoint. Contract gap scenarios require an agreed interface or mapping before implementation.

API examples assume authentication, dataset permission and valid path identifiers. Documented JSON request bodies use application/vnd.api+json. Include Idempotency-Key where required; this alone does not prove a replay guarantee beyond the documented operation.

The pinned APIs do not define a complete evidence export, archive package, handover receipt, custody acceptance, renewed export link or post-exit entitlement operation. Define those interfaces and owners before API implementation. An invoice download is not proof of complete export, accepted custody or transfer of earlier duties. Retention and deletion remain governed by their owning Records rules.

- [SPEC-SEI-032 - Section 5, export and evidence handover; OFF-07, OFF-R13/14 and OFF-A18/19/21/25](https://confluence.sage.com/pages/viewpage.action?pageId=958536719).
- [SPEC-SEI-033 - Section 2.3 and GAP-03/04/05, Records and accepted-custody checks](https://confluence.sage.com/pages/viewpage.action?pageId=958536723).
- [Spain OpenAPI - commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/spain-einvoicing.api.yaml).
GAP-03: recipient permission. GAP-04: complete package, delivery and accepted custody. GAP-05: terms and duties. No export schema, transfer limit or HTTP response is invented. Copying unchanged source bytes does not require DTS transformation.
The referenced feature branch is contract evidence, not proof of a deployed Spain implementation. Resolve differences with older specs before implementation.
- [SPEC-SEI-032 - Section 4, support, access and expiry; OFF-R12/14/15 and OFF-Q01/03/06](https://confluence.sage.com/pages/viewpage.action?pageId=958536719).
- [SPEC-SEI-033 - GAP-03/04/05, post-exit access and approved periods](https://confluence.sage.com/pages/viewpage.action?pageId=958536723).
GAP-03: actual restricted access after cancellation. GAP-04: records/custody. GAP-05: approved periods, legal roles and deletion. No common duration or SLA is established by this branch.

Source components: STORY-SEI-OFF-005, STORY-SEI-OFF-006. These are coverage inputs, not separate delivery stories.

## ERP use cases

MODIFYING COMPANY SETTINGS: MCS.2.1, adjacent exit context only. No exact export or accepted-custody case exists. Qualify existing Records work and link dependencies rather than assuming a new implementation.

MODIFYING COMPANY SETTINGS: MCS.9.1, supporting dependency only. Company disablement does not settle historical access, export, support or legal retention terms. Receiving R12 remains the read/hold implementation boundary.
