---
id: STORY-SEI-RCV-005
title: Receiving - Recover a missing original through approved public access
type: story-draft
status: draft
owner: Jiaxin He
created: 2026-11-27
updated: 2026-11-30
confluence:
  publish: false
  page_id: ""
---

# Receiving - Recover a missing original through approved public access

## Context

If an original file is missing, first check whether a verified original is already saved. Use permitted public retrieval only when the intended original still needs recovery. Do not treat a faithful copy or sender confirmation as the original.

The product-facing invoice GET exposes saved attachments; it does not define a new public-source fetch or an automatic private-to-public fallback. Any newly recovered file must pass source, recipient, safety and role checks before original-dependent ERP processing continues.

Safe authorised copy access may continue independently. Failed original retrieval does not authorise invoice cancellation or fiscal correction.

## Acceptance Criteria

### Scenario 1 - Verified original is already saved (success)

GIVEN the intended verified original is retained  
WHEN original recovery is requested  
THEN reuse that saved file through the permitted access path  
AND do not fetch or create the same invoice again.

### Scenario 2 - Original is recovered from the public source (recovery)

GIVEN current public authority and a supported method identify the intended original  
WHEN retrieval returns that file  
THEN save its source evidence and run the required recipient, safety and relationship checks  
AND release original-dependent work only after those checks pass.

### Scenario 3 - Only a copy or sender confirmation is returned (alternative)

GIVEN no verified original is available  
WHEN recovery obtains only a copy or sender confirmation  
THEN original-dependent ERP work remains pending  
AND the copy keeps its label and independently permitted access.

### Scenario 4 - Access or source failure prevents recovery (failure)

GIVEN access is denied or the public source is unavailable  
WHEN the original cannot be obtained  
THEN preserve the failed attempt, missing-original result and next owner/action  
AND do not invent another authorised source, cancellation or correction action.

## Notes & References

- [SPEC-SEI-026 - Original-file retrieval; RSD-01/03/04/07 and RCV-04/09](https://confluence.sage.com/pages/viewpage.action?pageId=943980648).
- [SPEC-SEI-027 - Section 4, open engineering decisions; RET-G01/04/06/09](https://confluence.sage.com/pages/viewpage.action?pageId=943980652).
- [Spain OpenAPI - commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/spain-einvoicing.api.yaml).

RET-G01: authority. RET-G04: original/source binding. RET-G06: public retrieval method. RET-G09: actual matching and recovery support. No new GET parameter or connector command is inferred to fetch a missing original.

The referenced feature branch is contract evidence, not proof of a deployed Spain implementation. Resolve differences with older specs before implementation.

## ERP use cases

SUPPLIER INVOICE RECEIPT: SIR.1.3, an adjacent outage case only. No explicit missing-original ERP journey exists in the table; this draft does not establish complete recovery coverage for it.
