---
id: STORY-SEI-OFF-002
title: Offboarding - Keep earlier invoice duties assigned and accessible after exit
type: story-draft
status: draft
owner: Jiaxin He
created: 2026-11-30
updated: 2026-11-30
confluence:
  publish: false
  page_id: ""
---

# Offboarding - Keep earlier invoice duties assigned and accessible after exit

## Context

Before removing planned Sage public access, confirm how unfinished earlier invoice work will continue. Each duty needs an authorised actor, usable channel, due date and evidence. A new owner must accept transferred responsibility.

Retained invoice access uses its normal permitted detail/file path. A 200 GET or downloaded package is not proof that the recipient can perform old public reports or has accepted those duties. Receiving owns the saved-read rules and Lifecycle owns report execution.

For business closure, Legal/Tax may accept an evidenced decision that no replacement platform is needed. Do not force a new connection just to satisfy a stage label.

## Acceptance Criteria

### Scenario 1 - Earlier duties have confirmed continuation (success)

GIVEN unfinished invoice or reporting duties exist  
WHEN planned access removal is reviewed  
THEN each duty has a permitted actor, usable channel, due date and evidence  
AND any receiving owner accepts the transferred responsibility.

### Scenario 2 - Required historical access is missing (failure)

GIVEN removing access would prevent an earlier required duty and no valid alternative is confirmed  
WHEN planned release is assessed  
THEN that dependent removal remains held with an owner  
AND subscription or support expiry does not mark the duty complete.

### Scenario 3 - Files are retrieved but duties are not accepted (alternative)

GIVEN an authorised recipient obtains invoice detail or files  
WHEN historical handover is assessed  
THEN file access and delivery are recorded separately  
AND public authority, operational capability and accepted duties still need evidence.

### Scenario 4 - Closure does not require another platform (alternative)

GIVEN Legal/Tax approves closure evidence and future-receipt treatment  
WHEN exit prerequisites are assessed  
THEN the approved no-destination decision is retained  
AND earlier work remains assigned without forced replacement-platform onboarding.

## Notes & References

- [SPEC-SEI-032 - OFF-03/05, OFF-S01/09 and OFF-A25/26/28, continuing-work checks](https://confluence.sage.com/pages/viewpage.action?pageId=958536719).
- [SPEC-SEI-033 - Historical processing and GAP-03/05/06](https://confluence.sage.com/pages/viewpage.action?pageId=958536723).
- [Spain OpenAPI - commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/spain-einvoicing.api.yaml).

GAP-03: usable continuing access. GAP-05: accepted duties and post-exit authority. GAP-06: closure and country evidence. An existing connection or successful public query does not grant another actor general authority over earlier invoices.

The referenced feature branch is contract evidence, not proof of a deployed Spain implementation. Resolve differences with older specs before implementation.

## ERP use cases

MODIFYING COMPANY SETTINGS: MCS.2.1, MCS.9.1, cross-journey dependencies only. The table does not define the complete post-exit authority or handover contract.
