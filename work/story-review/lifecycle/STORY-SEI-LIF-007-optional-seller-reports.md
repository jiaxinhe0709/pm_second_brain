---
id: STORY-SEI-LIF-007
title: Lifecycle - Qualify optional seller reports and their corrections
type: story-draft
status: draft
owner: Jiaxin He
created: 2026-11-30
updated: 2026-11-30
confluence:
  publish: false
  page_id: ""
---

# Lifecycle - Qualify optional seller reports and their corrections

## Context

The public set includes optional issuer full collection (SETTLEMENT), non-payment (DEFAULT) and their cancellations (CANCELSETTLEMENT and CANCELDEFAULT). Keep these actions disabled until Product approves scope and Engineering proves actor, field and public binding support.

Valid incoming evidence may remain readable while its outgoing command is disabled. A writable generic status string does not automatically enable every Spain report. Full collection and non-payment cannot remain active together, and partial collection is not full settlement.

Where approved later, reuse status REQUEST and immutable REPORT_STATUS snapshots with the seller's authority and original invoice context.

## Acceptance Criteria

### Scenario 1 - Optional command is not enabled (failure)

GIVEN Product has not approved the action or its implementation binding is unproved  
WHEN the product requests that issuer report  
THEN the command is not dispatched and the limitation/owner is returned  
AND permitted incoming evidence stays readable.

### Scenario 2 - Enabled issuer report has complete facts (success)

GIVEN approved scope, current seller authority and all required facts/contracts  
WHEN the seller submits the agreed action  
THEN the correct issuer report family and destination are used  
AND its accepted status revision and final result remain separate.

### Scenario 3 - Partial collection or incompatible report is supplied (failure)

GIVEN evidence is partial collection or conflicts with an active collection/non-payment communication  
WHEN public eligibility is assessed  
THEN a false full-settlement or incompatible report is blocked  
AND any correction targets the actual earlier report without erasing facts.

## Notes & References

- [SPEC-SEI-029 - Section 5.2, issuer report families; LCS-R12/13 and reporting restrictions](https://confluence.sage.com/pages/viewpage.action?pageId=937965384).
- [SPEC-SEI-030 - Optional action scope and LIF-G04/07/08](https://confluence.sage.com/pages/viewpage.action?pageId=937965388).
- [SPEC-SEI-041 - Proposed eight-action mapping and missing action bindings](https://confluence.sage.com/pages/viewpage.action?pageId=937965396).
- [Shared e-invoicing OpenAPI - commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/eInvoicingApi.yaml).
- [Spain OpenAPI - commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/spain-einvoicing.api.yaml).

LIF-G04: issuer action/XML mapping. LIF-G07: seller authority/reporting ownership. LIF-G08: optional scope/release. These remain conditional drafts, not automatically enabled statuses in the branch.

The referenced feature branch is contract evidence, not proof of a deployed Spain implementation. Resolve differences with older specs before implementation.

## ERP use cases

No exact outgoing optional-seller-report case is mapped. SIR.1.8-11 describe incoming observations and are mapped to LIF02; they do not prove writable seller commands or approve optional scope.
