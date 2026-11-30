---
id: STORY-SEI-SND-002
title: Sending - Confirm the intended public-invoice recipient destination
type: story-draft
status: draft
owner: Jiaxin He
created: 2026-11-30
updated: 2026-11-30
confluence:
  publish: false
  page_id: ""
---

# Sending - Confirm the intended public-invoice recipient destination

## Context

The product must send an invoice to the intended recipient through an approved path. A recipient NIF identifies a taxpayer, not a receiving platform. Confirm the recipient information and selected path before requesting external sending.

The pinned Spain invoice request defines accessPointId and a connection reference but does not establish a general recipient-directory lookup. Its address-directory POST registers directory data; it is not evidence of an AEAT recipient-search operation. Do not add a recipient lookup or new sender/recipient fields from an older proposal without reconciling the contract.

When a selected integration can resolve the destination, use its agreed evidence. A failed lookup is not proof of no match and must not trigger automatic public fallback.

## Acceptance Criteria

### Scenario 1 - Recipient path is established before submission (success)

GIVEN the product has a permitted sender and sufficient agreed evidence of the intended recipient path  
WHEN it prepares the public invoice request  
THEN it retains the intended recipient context with that invoice  
AND does not fan out to another route.

### Scenario 2 - Recipient information is missing or conflicts (failure)

GIVEN supplied recipient information conflicts with resolved evidence or the destination is unknown  
WHEN sending eligibility is checked  
THEN transmission is held with the missing decision and responsible owner  
AND no default recipient platform is invented.

### Scenario 3 - A supported destination check fails (failure)

GIVEN the chosen integration has an agreed destination-check method  
WHEN that check times out or is unavailable  
THEN the result remains unconfirmed and only the permitted check recovery is attempted  
AND the failure is not treated as not found or permission to send another original.

## Notes & References

- [SPEC-SEI-023 - OUT-09/10, six-case recipient rule and source conflict; OUT-A03-05/23](https://confluence.sage.com/pages/viewpage.action?pageId=937951484).
- [SPEC-SEI-024 - Section 2.2, public paths and evidence limits; SND-G02/09](https://confluence.sage.com/pages/viewpage.action?pageId=937951488).
- [SPEC-SEI-043 - Section 1.2, proposed per-invoice identities and platforms](https://confluence.sage.com/pages/viewpage.action?pageId=937965432).
- [Spain OpenAPI - commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/spain-einvoicing.api.yaml).

SND-G02 owns destination evidence and the OUT-09 source conflict. SND-G09 owns the supported sender-to-recipient path. No recipient-search response or new mandatory recipient property is claimed from an API that does not define one.

The referenced feature branch is contract evidence, not proof of a deployed Spain implementation. Resolve differences with older specs before implementation.

## ERP use cases

CUSTOMER INVOICE ISSUANCE: CII.1.1, supporting route context. No exact recipient-directory case exists. CII.2.1 mentions a private route despite being labelled Phase 1; it is not included in this public-only story.
