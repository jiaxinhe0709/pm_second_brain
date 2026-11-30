---
id: STORY-SEI-OFF-006
title: Offboarding - Agree post-exit access and record-handling terms
type: story-draft
status: draft
owner: Jiaxin He
created: 2026-11-30
updated: 2026-11-30
confluence:
  publish: false
  page_id: ""
---

# Offboarding - Agree post-exit access and record-handling terms

## Context

Before planned exit, agree the continuing access, support, archive/export path and record-handling rules. Each approved expiry needs its own start event, owner and time zone; product access, support, duties and retained records may end at different times.

Use the normal permitted invoice GET/file path while resources remain retained. Do not treat general product-login expiry as deletion, or retained data as continuing authority to read it. The API does not define a universal post-exit retention/support period or a disposition endpoint.

The spec's numeric planning periods remain proposals. Legal copy rights, holds, non-response and deletion rules need their own applicability decision, not a value copied from the French examples.

## Acceptance Criteria

### Scenario 1 - Approved exit terms are shown (success)

GIVEN the applicable terms and responsible owners are approved  
WHEN the customer reviews planned exit  
THEN continuing channels, dates, unresolved work and escalation are shown  
AND support, general access, copy access and retention remain distinct.

### Scenario 2 - Required work remains open at expiry (failure)

GIVEN a support/access end date approaches while a duty or agreed export is unfinished  
WHEN expiry is assessed  
THEN its owner decides a permitted continuation or evidenced handover  
AND the date alone does not complete the duty or restore new-work permission.

### Scenario 3 - Customer has not retrieved or accepted the export (alternative)

GIVEN evidence was made available but retrieval or acceptance is unconfirmed  
WHEN the notice/access period ends  
THEN only the approved non-response policy applies  
AND silence is not treated as delivery, acceptance or deletion consent.

### Scenario 4 - Retention continues after general access ends (alternative)

GIVEN an approved hold or retention requirement still applies  
WHEN record disposition is assessed  
THEN shared Records rules and a responsible custodian govern the retained evidence  
AND revoked callers do not obtain protected invoice access because records still exist.

## Notes & References

- [SPEC-SEI-032 - Section 4, support, access and expiry; OFF-R12/14/15 and OFF-Q01/03/06](https://confluence.sage.com/pages/viewpage.action?pageId=958536719).
- [SPEC-SEI-033 - GAP-03/04/05, post-exit access and approved periods](https://confluence.sage.com/pages/viewpage.action?pageId=958536723).
- [Spain OpenAPI - commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/spain-einvoicing.api.yaml).

GAP-03: actual restricted access after cancellation. GAP-04: records/custody. GAP-05: approved periods, legal roles and deletion. No common duration or SLA is established by this branch.

The referenced feature branch is contract evidence, not proof of a deployed Spain implementation. Resolve differences with older specs before implementation.

## ERP use cases

MODIFYING COMPANY SETTINGS: MCS.9.1, supporting dependency only. Company disablement does not settle historical access, export, support or legal retention terms. Receiving R12 remains the read/hold implementation boundary.
