---
id: STORY-SEI-SND-008
title: Sending - Recover repeated or uncertain sending without duplicate effects
type: story-draft
status: draft
owner: Jiaxin He
created: 2026-11-30
updated: 2026-11-30
confluence:
  publish: false
  page_id: ""
---

# Sending - Recover repeated or uncertain sending without duplicate effects

## Context

A timeout or retry must not send the same invoice action twice. For the Global API-to-connector `POST .../commands` operation, `Idempotency-Key` is the stable command identity. Reuse it unchanged with the same payload when retrying that command.

The contract returns the original acceptance result without enqueueing another command for an identical retry. The same key with changed payload returns 409. This guarantee applies to commands; it does not establish an invoice-create lookup by key, an upload-renewal API or the effect of every earlier POST.

If the invoice ID or external effect is unknown, retain the original input and check the agreed evidence before another sending action. Restore credentials separately; restoring access does not restore withdrawn business permission.

## Acceptance Criteria

### Scenario 1 - Retry the same send command (recovery)

GIVEN the original SEND_INVOICE command and Idempotency-Key are retained  
WHEN the Global API repeats the command with the same key and payload  
THEN the connector returns the original acceptance result  
AND does not enqueue another command for that retry.

### Scenario 2 - Reuse a command key with different input (failure)

GIVEN a command key was already accepted  
WHEN a request reuses it with a different payload  
THEN the commands API returns 409  
AND does not execute the changed command under the earlier identity.

### Scenario 3 - Invoice-create response was lost (failure)

GIVEN invoice creation may have succeeded but the product did not retain its ID  
WHEN a supported exact sourceInvoiceId query is assessed for recovery  
THEN only results within the authenticated submitting system and access point may be used  
AND if those results cannot establish the original effect the case remains pending rather than blindly creating another invoice.

### Scenario 4 - Permission ends before another protected action (failure)

GIVEN business or action permission has been withdrawn  
WHEN another protected execution is requested  
THEN that execution stops  
AND known earlier effects remain preserved for a currently authorised recovery owner.

## Notes & References

- [SPEC-SEI-023 - Exceptions, errors and recovery; OUT-A08/16/18/20/24](https://confluence.sage.com/pages/viewpage.action?pageId=937951484).
- [SPEC-SEI-024 - Section 2.3, missing or uncertain result; SND-G04/05/07](https://confluence.sage.com/pages/viewpage.action?pageId=937951488).
- [Spain OpenAPI - commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/spain-einvoicing.api.yaml).

SND-G04: distinguish command replay from invoice-create and upload recovery. SND-G05: reliable original outcome. SND-G07: error-stage/retry ownership. Querying saved records is not a general idempotency-key discovery contract; no fixed retry period is selected.

The referenced feature branch is contract evidence, not proof of a deployed Spain implementation. Resolve differences with older specs before implementation.

## ERP use cases

CUSTOMER INVOICE ISSUANCE: CII.1.4, CII.1.5, CII.1.7, CII.1.8; CII.4.4, CII.4.5, CII.4.7, CII.4.8; CII.7.2, CII.7.3, CII.7.5, CII.7.6. Source descriptions about platform login credentials need contract review; they do not prove SPFE username/password authentication. Certificate repair and invoice recovery remain separate results.
