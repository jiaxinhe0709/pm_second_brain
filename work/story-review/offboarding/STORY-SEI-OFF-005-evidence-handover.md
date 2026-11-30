---
id: STORY-SEI-OFF-005
title: Offboarding - Provide the agreed invoice evidence handover
type: story-draft
status: draft
owner: Jiaxin He
created: 2026-11-30
updated: 2026-11-30
confluence:
  publish: false
  page_id: ""
---

# Offboarding - Provide the agreed invoice evidence handover

## Context

An authorised customer needs an agreed evidence export or verified continuing archive for the selected business and period. Include held invoice files, source roles, lifecycle/reporting evidence and unfinished-work information within that agreement. State omissions explicitly.

The invoice detail GET and returned downloadUrl values can contribute saved files, but are not a complete export endpoint. Where a package is required, provide its snapshot boundary, file identities, relationships, counts and integrity hashes through the owning Records contract.

Keep availability, download, accepted custody and transferred business duties separate. Add later relevant evidence as a linked delta. Never include private keys, tokens or reusable credentials.

## Acceptance Criteria

### Scenario 1 - Agreed evidence is delivered or archive access is verified (success)

GIVEN the recipient is authorised and the agreed inventory is complete  
WHEN the supported export/archive process completes its checks  
THEN exact source files and distinct original/copy/derived roles are retained  
AND agreed coverage, integrity evidence and the usable access path are provided.

### Scenario 2 - Package is incomplete or unreadable (failure)

GIVEN a required file is missing, a part is corrupt or relationships do not reconcile  
WHEN package validation runs  
THEN the omission and repair owner are exposed  
AND no complete-export result or invented receipt is recorded.

### Scenario 3 - Access expires or later evidence arrives (recovery)

GIVEN an export link expires or relevant evidence arrives after the snapshot  
WHEN supported recovery is requested  
THEN recipient permission is rechecked and renewed access or a linked addition is supplied where permitted  
AND earlier snapshots and receipts remain retained.

### Scenario 4 - Downloaded files do not establish accepted duties (alternative)

GIVEN the recipient retrieves an export  
WHEN handover progress is recorded  
THEN download stays distinct from accepted custody and business duties  
AND the earlier-work owner obtains the additional acceptance and authority evidence.

## Notes & References

- [SPEC-SEI-032 - Section 5, export and evidence handover; OFF-07, OFF-R13/14 and OFF-A18/19/21/25](https://confluence.sage.com/pages/viewpage.action?pageId=958536719).
- [SPEC-SEI-033 - Section 2.3 and GAP-03/04/05, Records and accepted-custody checks](https://confluence.sage.com/pages/viewpage.action?pageId=958536723).
- [Spain OpenAPI - commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/spain-einvoicing.api.yaml).

GAP-03: recipient permission. GAP-04: complete package, delivery and accepted custody. GAP-05: terms and duties. No export schema, transfer limit or HTTP response is invented. Copying unchanged source bytes does not require DTS transformation.

The referenced feature branch is contract evidence, not proof of a deployed Spain implementation. Resolve differences with older specs before implementation.

## ERP use cases

MODIFYING COMPANY SETTINGS: MCS.2.1, adjacent exit context only. No exact export or accepted-custody case exists. Qualify existing Records work and link dependencies rather than assuming a new implementation.
