---
id: STORY-SEI-SND-017
title: Sending - Send a Sage Active invoice batch
type: story-draft
status: draft
owner: Jiaxin He
created: 2026-12-03
updated: 2026-12-03
related:
  - STORY-SEI-SND-013
  - NOTE-SEI-002
confluence:
  publish: false
  page_id: ""
---

# Sending - Send a Sage Active invoice batch

## Context

**Draft for review.**

A Sage Active business needs to send several prepared invoices together and see what happened to each one. If only some invoices fail or their results are missing, successful submissions must remain complete while the affected invoices are recovered.

The business should not need to manage technical package identifiers. Sage Active supplies the completed invoice files. The way the product groups requests and the public platform receives packages still needs agreement.

## Acceptance Criteria

### Scenario 1 - [Business control] Retain one sending identity and result for every selected invoice (success)

GIVEN Sage Active supplies a permitted set of prepared UBL 2.5 invoices for the selected business and environment  
AND the batch handoff and capacity limits are qualified under Q30.4  
WHEN the product starts the supported sending process  
THEN every accepted item retains its stable invoice/request identity, revision and file binding  
AND the product can account for each selected item's accepted, refused or unresolved handoff result  
AND a batch acknowledgement alone does not mark any invoice as publicly accepted.

### Scenario 2 - [Business control] Keep successful and unsuccessful items independent (alternative)

GIVEN the selected set contains invoices with confirmed public acceptance, confirmed refusal and unresolved results  
WHEN Sage Active displays batch progress  
THEN it exposes the core sending result, evidence time and next action for each item  
AND an invoice's failure does not erase or repeat another invoice's known success  
AND unaccounted or unresolved items keep the batch incomplete rather than disappearing from the result.

### Scenario 3 - [Business control] Recover only failed or unresolved items (recovery)

GIVEN the original selection and each known invoice/result binding are retained  
WHEN the product resumes after a partial response, timeout or restart  
THEN it first establishes the original effect for each affected item through STORY-SEI-SND-013  
AND only qualified remaining work may resume under the same item identity  
AND confirmed successful items are not reissued because a customer repeats the batch action.

### Scenario 4 - [Business control] Prevent overlap from repeating the same invoice (failure or alternative)

GIVEN manual, automatic or overlapping selections include the same prepared invoice revision  
WHEN each selection invokes the qualified sending handoff  
THEN the core sending identity/concurrency rule applies to that invoice across the selections  
AND progress remains attributable to each customer selection without creating another external invoice action  
AND another authorised business or client remains isolated.

### Scenario 5 - [Business control] Expose a risk to the agreed sending target (failure)

GIVEN the product's creation-day target has an agreed date basis, time zone, cutoff, operating policy and evidenced capacity  
WHEN an outage, incomplete file or unresolved submission puts an item at risk of that target  
THEN the product shows the affected item, retained evidence, next action and responsible owner  
AND does not hide the item, reset its creation/issue date or repeat a possible external effect to claim completion.  
  
Until those target conditions are agreed, the dependency remains open; this scenario defines no legal deadline or delivery guarantee.

### Scenario 6 - [Business control] Keep technical packaging out of customer input (success)

GIVEN Sage Active has the invoice identities and the customer has selected the work to send  
WHEN supported API requests and public-platform packages are formed  
THEN the process retains the correlation needed to return individual invoice results  
AND it does not require a customer-entered technical package identifier solely to provide that traceability  
AND external package size, certificate/authority grouping and partial admission follow only the qualified transport contract.

## Dependencies and open decisions

**Local review only. Not approved for Jira publication.**

API contract checks cite the pinned contract. Business control checks state required outcomes. Neither label proves deployment; missing contracts and qualification evidence are listed below.

This candidate defines the batch outcome around STORY-SEI-SND-013. Product selection, API call grouping and SPFE transport packages are separate concerns. The candidate does not choose a bulk endpoint, add a coordinator service or commit a delivery release.

**Readiness:** this is a local product-integration candidate. Its functional outcome is defined; the batch binding and capacity evidence are still open. [STORY-SEI-SND-013 — core sending and recovery](../outcomes/STORY-SEI-SND-013-submit-an-invoice-and-return-a-reliable-result.md) owns individual invoice submission, result meaning and repeat safety.

| Dependency / decision | Evidence needed / blocked behaviour | Roles to confirm |
|---|---|---|
| Q30.4 — handoff and capacity | Compare supported repeated per-invoice requests and any existing bulk capability. Agree limits, concurrent work, excess-demand handling and recovery before selecting the call shape. A new endpoint is not presumed. | Sage Active / API / Architecture / Operations |
| Q30.8 — individual results | Agree the selected-item inventory, immediate/later results and correlation among customer selection, invoice, attempt and external package. No silent item loss. | Product / API / Events / Integration |
| SND-G04 / SND-G06 | Prove the core per-invoice identity across batch/manual/automatic overlap and product handoff/restarts. | Product / API / Operations |
| Creation-day planning target | Confirm the governing rule, date basis, time zone, cutoff, outages and capacity. No date or legal requirement is established by the pasted plan alone. | Product / Compliance / Operations |
| Q20.2 / SND-G05 | Reuse and qualify Notification Service subscription/results with saved-read recovery. No notification endpoint or new service is assumed. | Product / API / Events |
| SND-G02/07 — public transport | Qualify actual package limits, per-invoice authority, accepted file/profile, source-result mapping and partial admission. Product batching does not establish SPFE packaging or copy support. | Spain Integration / API |

Roles are proposed contacts. The input plan's inconsistent dates and link mismatches remain in the product-input comparison. Private-platform exchange and accounting implementation are outside this public-platform candidate.

Source input: Sage Active planning table supplied 3 December 2026; EBNC-75945 and batch considerations. This is a separate local candidate, not another owner of the 44 component source markers.

## References and product coverage

| Source / product | Behaviour supported | Coverage limit |
|---|---|---|
| [NOTE-SEI-002 — Q30.4](../../../specs/invoice-sending/NOTE-SEI-002-sending-questions-and-decisions.md#q30-4), [Q30.8](../../../specs/invoice-sending/NOTE-SEI-002-sending-questions-and-decisions.md#q30-8), [S8](../../../specs/invoice-sending/NOTE-SEI-002-sending-questions-and-decisions.md#s8) | Batch alternatives, per-invoice results and product-generated UBL. | Call shape, coordination responsibility, capacity and final results remain open. |
| [SPEC-SEI-023 — OUT-A18/20/24 and OUT-SPFE-A04](../../../specs/invoice-sending/SPEC-SEI-023-invoice-sending-logical-feature-specification.md#6-functional-acceptance) | Repeat safety, partial/lost results and independent invoices; external admission checks. | Existing batch/authority/source conflicts remain unqualified. |
| Sage Active — EBNC-75945 under EBNC-52971; batch and timing considerations in [the supplied plan record](../product-input-comparison.html) | Primary product input: send several invoices, retain individual results and recover partial completion. | Supplied planning input, not a live Jira contract or release commitment. V1/V2 does not identify a Domain Services phase. |
| Sage 50/200 — CUSTOMER INVOICE ISSUANCE: CII.4.1–CII.4.8; CII.7.1–CII.7.6 | Adjacent multiple-invoice and automatic-flow evidence. | Does not establish that the Active workflow or its interface is identical; original row ownership stays with the existing core sources. |

No Jira issue key or Fix Version is allocated to this candidate.
