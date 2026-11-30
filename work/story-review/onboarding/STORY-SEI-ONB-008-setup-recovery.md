---
id: STORY-SEI-ONB-008
title: Onboarding - Resume incomplete public setup without creating it twice
type: story-draft
status: draft
owner: Jiaxin He
created: 2026-11-30
updated: 2026-11-30
confluence:
  publish: false
  page_id: ""
---

# Onboarding - Resume incomplete public setup without creating it twice

## Context

An address setup request can fail validation, time out or succeed before the product saves its response. Recover the original work rather than creating duplicate addresses or credentials.

Keep the original dataset, access point, address value, payload and `Idempotency-Key`. Read the known address where possible. If a failed read cannot establish whether the earlier mutation took effect, leave setup pending for an owned check. The branch requires an idempotency header for setup mutations, but its detailed command retry guarantee must not be assumed to cover address creation automatically.

## Acceptance Criteria

### Scenario 1 - Recover a successful address creation after a lost response (recovery)

GIVEN the product lost the POST response but knows the requested address  
WHEN a permitted single-address GET establishes that the saved resource matches the request  
THEN the product retains that existing result  
AND does not register another address or create another credential.

### Scenario 2 - Correct a validation failure (recovery)

GIVEN the address request was rejected with 400 before setup completed  
WHEN the responsible user corrects the invalid fields  
THEN the product resumes only the affected supported setup action  
AND keeps unrelated valid setup intact.

### Scenario 3 - Earlier effect cannot be established (failure)

GIVEN the original setup may have changed state but its result cannot be established safely  
WHEN the product evaluates a retry  
THEN it keeps the original context and a pending support action  
AND does not delete and recreate the address or treat a failed lookup as proof of absence.

### Scenario 4 - A later update conflicts with current state (failure)

GIVEN another request changed setup or the intended update is incompatible with the current address  
WHEN the product receives the documented setup-conflict result  
THEN the product reads and reviews the current setup before another mutation  
AND does not overwrite the conflicting state through an automatic repair.

## Notes & References

- [SPEC-SEI-038 - ONB-08/11, recovery and returned actions](https://confluence.sage.com/pages/viewpage.action?pageId=936509725).
- [SPEC-SEI-039 - Section 3.5, uncertainty and recovery; GAP-04/05/07/08](https://confluence.sage.com/pages/viewpage.action?pageId=936509735).
- [Spain OpenAPI - commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/spain-einvoicing.api.yaml).

GAP-04: original-result lookup, key scope and concurrency. GAP-05: progress meanings. GAP-07: contract differences. GAP-08: support ownership. Do not apply a fixed retry interval or the connector-command replay guarantee to all setup calls without evidence.

The referenced feature branch is contract evidence, not proof of a deployed Spain implementation. Resolve differences with older specs before implementation.

## ERP use cases

ONBOARDING: ON.3.4. MODIFYING COMPANY SETTINGS: MCS.1.2. Setup recovery only. Polling-configuration failures require the schedule-setting decision linked from Receiving R01; they are not evidence of another setup endpoint.
