---
id: STORY-SEI-SND-013
title: Sending - Submit an invoice and return a reliable result
type: story-draft
status: draft
owner: Jiaxin He
created: 2026-11-30
updated: 2026-12-03
related:
  - STORY-SEI-SND-005
  - STORY-SEI-SND-006
  - STORY-SEI-SND-007
  - STORY-SEI-SND-008
confluence:
  publish: false
  page_id: ""
---

# Sending - Submit an invoice and return a reliable result

## Context

**Draft for review.**

A business needs to send a prepared invoice through Spain's public platform and know whether the platform accepted it, refused it or has not yet confirmed the result.

If a transfer fails or a response is lost, the product must recover the same submission without sending the invoice twice. It must show the confirmed result or explain what is still unknown, who must act and what happens next.

The product supplies the completed invoice file. Sending several invoices together uses the batch story; correcting issued content and cancelling an earlier submission keep their own rules.

## Acceptance Criteria

### Scenario 1 - [API contract] Create or validate the invoice resource (Scenario Outline)

GIVEN the caller has the role and dataset permission required for the selected operation  
AND it supplies `Idempotency-Key` and `Content-Type: application/vnd.api+json`  
WHEN it calls `POST /datasets/{datasetId}/e-invoices` with `data.type = e-Invoice` and the request variant below  
THEN the Global API returns the documented response for that variant  
AND a successful result retains `data.id`, `datasetId`, `accessPointId`, the prepared revision and returned attachment upload references  
AND resource creation is not recorded as public acceptance.  
  
| Caller and request variant | HTTP result | Required effect |  
|---|---|---|  
| Authorised product; `operation = REQUEST`; selected public `accessPointId`; `attachments` with required `filename` and supported `mimetype` | `201` | Create the resource for the sending flow and retain `sourceInvoiceId` when supplied. |  
| Authorised connector; valid `operation = PUBLISH` body for an acquired invoice | `201` | Record the resource without creating a `SEND_INVOICE` command. |  
| Required `operation`, `attachments` or `accessPointId` property is omitted, or a declared attachment lacks `filename` or `mimetype` | `400` | Return the documented validation failure; no successful creation is asserted. Test each missing field separately. |  
  
The schema permits null `accessPointId`; a ready non-null public selection is a separate qualified business condition under SND-G02. PUBLISH is a command-loop guard, not another receiving deliverable in this story.

### Scenario 2 - [Business control] Transfer the declared prepared file (success)

GIVEN the product retained `data.id` and a valid `uploadUrl` for a declared attachment  
AND the file-transfer contract and completion checks are qualified under SND-G03/04  
WHEN the product transfers the exact prepared file  
THEN transfer evidence remains bound to that invoice, attachment, revision and file hash  
AND the required safety, profile and request-to-file checks must pass before dependent external execution  
AND upload completion is not recorded as public acceptance.

### Scenario 3 - [Business control] Recover only the affected file transfer (Scenario Outline)

GIVEN one declared transfer is affected while the existing invoice resource and confirmed successful transfers are retained  
WHEN the product evaluates the original file binding, current permission and available recovery evidence  
THEN it applies the supported outcome below without creating another invoice resource or repeating a confirmed successful transfer.  
  
| Transfer condition | Required next action |  
|---|---|  
| Confirmed failure with a qualified safe-resume method | Resume only the affected attachment under its original invoice identity. |  
| Confirmed URL expiry with a qualified renewal method | Obtain permitted renewed access for the same saved file binding. |  
| Lost response, unknown effect or no qualified recovery method | Keep the transfer unresolved with its references, missing evidence and API/Operations owner; do not guess completion or retry unsafely. |  
  
Binary-transfer HTTP results and renewal operations remain SND-G03/04 decisions; invoice POST does not define them.

### Scenario 4 - [API contract] Accept or replay the connector send command (Scenario Outline)

GIVEN the Global API has the accepted `eInvoiceId` and the required pre-execution file checks passed  
AND it supplies the required headers and a `ConnectorCommand` with `commandType = SEND_INVOICE`, `eInvoiceId` and `extendedAttributes`  
WHEN it calls `POST /datasets/{datasetId}/accesspoints/{accessPointId}/commands`  
THEN the connector applies the documented command-key behaviour below  
AND an acknowledgement remains distinct from the final public result.  
  
| Command identity and input | HTTP result | Queue/execution effect |  
|---|---|---|  
| New `Idempotency-Key` and valid command | `202` | Accept the original asynchronous command. |  
| Accepted key repeated with identical payload | Original acceptance result | Return that result without enqueueing another command. |  
| Accepted key reused with changed payload | `409` | Do not execute changed input under the original identity. |  
  
This replay contract does not establish invoice-create or external SPFE replay safety.

### Scenario 5 - [Business control] Return the evidenced public result (Scenario Outline)

GIVEN result interpretation and correlation are qualified under SND-G05/07  
WHEN the product evaluates public evidence against the original business, environment, invoice identity, final revision and submission attempt  
THEN it exposes the supported outcome below with its evidence time and original action reference  
AND it records a matched result once, preserves issued content and keeps technical admission separate from buyer decisions and payment.  
  
| Evidence | Result and safe next action |  
|---|---|  
| Reliable matched public acceptance | Show confirmed public acceptance; preserve that fact if a later observation fails. |  
| Reliable matched public refusal | Retain the original source response and return the qualified correction, platform-recovery or support action. Do not convert it into buyer commercial rejection. |  
| Only API acknowledgement, timeout, failed observation or incomplete evidence | Keep the original effect unresolved; show missing evidence, evidence age, next reconciliation action and owner. Do not create another submission or change the route. |  
  
Neither `201`, `202`, webhook delivery nor `operationStatus = COMPLETED` alone establishes public acceptance. No new public-success status literal is selected here.

### Scenario 6 - [API contract] Read the relevant processing attempt (success or failure)

GIVEN the product is authorised for `datasetId` and retained the invoice ID  
WHEN it calls `GET /datasets/{datasetId}/e-invoices/{e-invoiceId}?includeAttachments=false`  
THEN the Global API returns its documented `200` resource with available `currentStatus` and `history`, omits `attachments` and skips download-URL generation  
AND the product evaluates the matching attempt rather than array order or the HTTP success of the read  
AND an item with `operationStatus = ERROR` exposes available `errorCode` and the qualified next action while the last independently confirmed business result remains retained.

### Scenario 7 - [Business control] Recover the original request after a lost result (Scenario Outline)

GIVEN a creation response or later result was lost and the product retains its original request context  
WHEN it uses the documented read appropriate to the identity it still knows  
THEN recovery follows the evidence below and never treats a failed or empty lookup as proof that a new send is safe.  
  
| Retained identity and observation | Read / recovery outcome |  
|---|---|  
| Invoice ID known; notification missed or repeated | Authorised detail GET with `includeAttachments=false`; reconcile the available history under the original identity. |  
| Invoice ID known; detail GET returns documented `404` | Keep the original submission unresolved and owned. Do not create a replacement resource solely to repair the read. |  
| Invoice ID lost; exact `sourceInvoiceId` retained | Use the supported exact source-ID query. It is scoped to the authenticated submitting system and access point. Reuse a match only after the original identity/revision is proved. |  
| Source query fails or yields zero, multiple or conflicting/unproved matches | Keep the effect unresolved under SND-G04 with an evidence-check action; do not issue another invoice POST. |  
  
Notification completeness, ordering and any request-key discovery beyond this query remain unqualified.

### Scenario 8 - [Business control] Prevent repeated or changed final requests from creating another send (Scenario Outline)

GIVEN SND-G04 has qualified product-request identity, final-input binding and concurrent/restart recovery  
WHEN manual, automatic or concurrent callers submit the same qualified final identity  
THEN the product preserves the original request and applies the rule below before external execution.  
  
| Input under that identity | Required result |  
|---|---|  
| Same business, revision, file hash, selected route and action purpose | Resolve to existing work and its result or unresolved original attempt; only one external invoice action can execute. |  
| Changed content, destination or purpose | Return an owned conflict/revision decision without overwriting the original or bypassing uncertainty with a fresh key. |  
  
An `Idempotency-Key` or `sourceInvoiceId` alone does not prove this guarantee. The product-request conflict HTTP representation remains open; do not copy command `409` behaviour into invoice POST.

### Scenario 9 - [Business control] Hold unmatched or contradictory result evidence (failure)

GIVEN evidence is for another business/environment, cannot be matched to the original action, conflicts with confirmed facts, or arrives late or more than once  
WHEN the product verifies that evidence before changing the displayed submission result  
THEN unmatched/conflicting evidence cannot advance the outcome and remains only within its permitted investigation scope  
AND repeated matched evidence cannot create another external execution  
AND arrival order alone cannot erase a later confirmed fact  
AND unresolved interpretation returns the original-result check and its owner under SND-G05.

### Scenario 10 - [Business control] Keep blocked work isolated and preserve prior effects (failure or alternative)

GIVEN one request is blocked by withdrawn authority or an unmet invoice-specific check  
WHEN another protected execution is assessed  
THEN the affected new action is blocked and its reason and owner remain visible  
AND completed or possibly completed effects retain their original invoice, route and attempt references for a currently authorised recovery owner  
AND another independent invoice that passes its own checks can proceed under its own identity  
AND neither request repeats, hides or changes the other invoice's effects.

## Dependencies and open decisions

**Local review only. Not approved for Jira publication.**

API contract checks cite the pinned contract. Business control checks state required outcomes. Neither label proves deployment; missing contracts and qualification evidence are listed below.

This story is complete only when the original submission has an evidenced result or an owned unresolved outcome and safe recovery path. `201` confirms resource creation; `202` confirms connector-command acceptance. Neither alone proves public acceptance. Product-generated UBL is the input under NOTE-SEI-002 S8. Ten scenarios cover the core outcome; examples vary one operation or decision. The earlier numbered review remains traceable in the local review source.

**Done boundary:** resource creation, file transfer, public result observation and recovery belong to this outcome. A successful acknowledgement alone does not complete the story. Preparation must respect [NOTE-SEI-002 S8 — product-generated UBL](../../../specs/invoice-sending/NOTE-SEI-002-sending-questions-and-decisions.md#s8); no draft-generation API or mandatory transformation is introduced here.

| Dependency / decision | Evidence needed and blocked behaviour | Roles to confirm |
|---|---|---|
| SND-G02 | Supported public route, represented-business/access-point binding and required permission. Schema acceptance cannot prove readiness. | API / Spain Integration |
| SND-G03 | Accepted product-generated files, profile/identity/safety checks and exact execution trigger. If transformation is required, assess existing DTS first and qualify its build, contracts, mappings, Spain rules and operations. | API / Validation / Integration; DTS where required |
| SND-G04, SND-G05 and SND-G07 | End-to-end request identity/concurrency, safe file recovery, original-result lookup, public-result correlation and error/next-action mapping. Without applicable evidence, dependent execution/recovery remains held. These gates replace the former design-qualification scenario. | API / Integration / Operations / Lifecycle |
| SND-G06 / OUT-Q03 | Product issuance and completed-file handoff, including lost/partial results. Product generation ownership is settled by S8; any remaining older preparation passages need alignment, not automatic adoption. | Product / API |
| [STORY-SEI-SND-017 — Sage Active batch outcome](../candidates/STORY-SEI-SND-017-send-a-sage-active-invoice-batch.md) | Separate candidate for grouping, per-invoice results and partial-batch recovery. No bulk request shape or release is assumed. | Sage Active / API / Operations |
| [Q20.2 — ERP result delivery](../../../specs/invoice-sending/NOTE-SEI-002-sending-questions-and-decisions.md#q20-2) | Assess existing Notification Service subscription, scope, correlation and missed-event recovery for Active; confirm other ERP response needs. No subscription endpoint or new notification service is introduced here. | Product / API / Events |

Roles above are proposed contacts, not accepted assignments. Request/command replay are separate contracts. No retry interval, complete status enum, public deadline or deployment readiness is inferred. Correction and cancellation remain their owning stories.

Source components: STORY-SEI-SND-005, STORY-SEI-SND-006, STORY-SEI-SND-007, STORY-SEI-SND-008. These are coverage inputs, not separate delivery stories.

## References and product coverage

| Source / product | Supported behaviour | Limit |
|---|---|---|
| [SPEC-SEI-023 — OUT-11–15; OUT-A08/18/20/22/24](../../../specs/invoice-sending/SPEC-SEI-023-invoice-sending-logical-feature-specification.md#6-functional-acceptance) · [published view](https://confluence.sage.com/pages/viewpage.action?pageId=937951484) | Final-file checks, original-action recovery, independent outcomes, concurrency and evidence. | Proposed functional rules; latest product-generation ownership is in NOTE-SEI-002 S8. |
| [SPEC-SEI-024 — sequence/reuse](../../../specs/invoice-sending/SPEC-SEI-024-invoice-sending-sequence-and-reuse-assessment.md) · [SPEC-SEI-043 — API assessment](../../../specs/invoice-sending/api-reference/SPEC-SEI-043-invoice-sending-api-reference.md) | Sections 2.1–2.3 and 3.2/3.4: handoff, files, results, errors and recovery. | Source conflicts and implementation qualification stay open. |
| [Spain API — commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/spain-einvoicing.api.yaml) | Invoice POST/GET/query, commands POST; `SendInvoiceRequest`, `SendInvoiceConnectorCommandAttributes`, `InvoiceHistoryItemResponse`. | Contract evidence, not deployment proof. Binary transfer and final public-result mappings remain gated. |
| [External webhook — same commit](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/webhooks-einvoicing-external.yaml) | Notification observation boundary. | A Sage webhook is not an AEAT webhook or proof of public acceptance. |
| Sage 50/200 — CUSTOMER INVOICE ISSUANCE: CII.1.3; CII.4.1, CII.4.3; CII.7.1 | Per-invoice sending and result within manual, multiple-invoice or automatic product flows. | Workbook provenance is Sage 50/200. Product selection/scheduling and external packaging remain separate decisions. |
| Sage 50/200 — CUSTOMER INVOICE ISSUANCE: CII.1.4, CII.1.5, CII.1.7, CII.1.8; CII.4.4, CII.4.5, CII.4.7, CII.4.8; CII.7.2, CII.7.3, CII.7.5, CII.7.6 | Credential/outage recovery dependency; original effects established before any repeat. | Source login wording does not prove SPFE username/password authentication. Certificate repair belongs to Onboarding. |
| Sage Active — supplied EBNC-75945 under EBNC-52971; Notification Service/result-reception rows; [input comparison](../product-input-comparison.html) | Completed product-generated UBL, invoice submission and result visibility. | Batch coordination is STORY-SEI-SND-017. Subscription and response contracts remain Q20.2. Product V1/V2 is separate from programme phases. |

This rewrite accounts for all 26 earlier review items: 23 map to the ten scenarios above; three design/integration items map to the named dependencies. The source ledger is in `config/jira-local-story-review.json`. Workbook counts do not establish Sage Active coverage.
