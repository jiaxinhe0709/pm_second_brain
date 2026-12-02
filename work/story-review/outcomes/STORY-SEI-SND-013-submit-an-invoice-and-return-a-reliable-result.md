---
id: STORY-SEI-SND-013
title: Sending - Submit an invoice and return a reliable result
type: story-draft
status: draft
owner: Jiaxin He
created: 2026-11-30
updated: 2026-12-01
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

A business needs to send an invoice through Spain's public platform and see whether the platform accepted it, refused it or has not yet returned a confirmed result.

If sending is interrupted, continue the same submission. Keep completed work and do not send a second invoice because a response was lost. Show what happened, what must happen next and who must act.

This story starts with a prepared invoice. Preparing or correcting invoice content and cancelling an earlier submission belong to separate stories.

## Acceptance Criteria

### Scenario 1 - [Business control] Retain the created invoice and upload references (success)

GIVEN the invoice POST in Scenario 5 returned `201` with `data.id` and attachment upload references  
WHEN the product records the creation result  
THEN it retains `datasetId`, `accessPointId`, `data.id` and each returned attachment reference with the prepared invoice revision  
AND retains `sourceInvoiceId` when supplied, so recovery can identify the original request  
AND does not display creation or an `uploadUrl` as confirmed public acceptance.

### Scenario 2 - [Contract gap] Upload the declared attachment (success)

GIVEN the product retained `data.id` and an `uploadUrl` for the declared attachment  
AND the selected binary-transfer contract and completion evidence are qualified under SND-G03/04  
WHEN the product transfers the exact prepared file through that contract  
THEN it records the transfer result against the same invoice, attachment and file hash  
AND keeps public submission pending until the required file checks and public result are established.  
  
No binary-transfer HTTP response is specified by the pinned invoice POST.

### Scenario 3 - [Contract gap] Recover one failed or expired upload (recovery)

GIVEN some declared attachment transfers are confirmed complete and another failed or its URL expired  
WHEN the product applies the qualified SND-G04 recovery method to the affected attachment  
THEN it retains `data.id`, the prepared revision and all confirmed successful transfers  
AND resumes or renews only the affected transfer after checking current permission and the original file binding  
AND does not create another invoice resource to obtain new upload references.

### Scenario 4 - [Contract gap] Hold an upload with an unknown result (failure)

GIVEN an upload response was lost or an upload URL cannot be used  
AND no qualified observation, renewal or safe-repeat contract can establish the original transfer result  
WHEN the product assesses transfer recovery  
THEN the affected transfer remains unresolved under its original invoice and attachment references  
AND the result identifies the missing evidence and the API or Operations owner under SND-G04  
AND no fresh invoice POST or unqualified transfer retry is used to bypass the unknown result.

### Scenario 5 - [API contract] Create a sending request (success)

GIVEN the product is authenticated and authorised for `datasetId`  
AND it supplies `Idempotency-Key` and `Content-Type: application/vnd.api+json`  
AND the body has `data.type = e-Invoice`, `data.attributes.operation = REQUEST`, the qualified public `accessPointId` and declared `attachments`  
AND each declared attachment has the required `filename` and supported `mimetype`  
WHEN the product calls `POST /datasets/{datasetId}/e-invoices`  
THEN the Global API returns `201` with the generated `data.id` and the documented attachment upload references  
AND resource creation remains separate from upload completion and public acceptance.

### Scenario 6 - [API contract] Reject a request with missing required fields (failure)

GIVEN the product is authorised for `datasetId`  
AND the request omits `operation`, `attachments`, `accessPointId`, or a declared attachment's required `filename` or `mimetype`  
WHEN the product calls `POST /datasets/{datasetId}/e-invoices`  
THEN the Global API returns its documented `400` validation response  
AND the product retains the validation result and the correction action without treating the request as a completed submission.  
  
The schema permits a null `accessPointId`. Whether the selected public route is ready is a separate business check under SND-G02; this scenario does not assign null a schema error.

### Scenario 7 - [API contract] Record an acquired invoice without starting a send command (success)

GIVEN an authorised connector records an acquired invoice for the permitted business  
AND it supplies the required headers and a valid `e-Invoice` body with `operation = PUBLISH`  
WHEN it calls `POST /datasets/{datasetId}/e-invoices`  
THEN the Global API returns the documented `201` resource result  
AND does not generate a `SEND_INVOICE` command for that publication.

### Scenario 8 - [API contract] Accept the connector send command (success)

GIVEN the Global API has the accepted `eInvoiceId` and the required files passed the qualified pre-execution checks  
AND it supplies `Idempotency-Key` and `Content-Type: application/vnd.api+json`  
AND the body has `data.type = ConnectorCommand` and `data.attributes` containing `commandType = SEND_INVOICE`, `eInvoiceId` and `extendedAttributes`  
WHEN the Global API calls `POST /datasets/{datasetId}/accesspoints/{accessPointId}/commands`  
THEN the connector returns `202` for asynchronous command acceptance  
AND public submission remains pending until a matching qualified public result is recorded.

### Scenario 9 - [API contract] Read the saved invoice and processing history (success)

GIVEN the product is authorised for `datasetId` and retained the accepted invoice's `data.id`  
WHEN it calls `GET /datasets/{datasetId}/e-invoices/{e-invoiceId}?includeAttachments=false`  
THEN the Global API returns `200` with available `currentStatus` and `history`  
AND omits `attachments` and does not generate download URLs for that read  
AND the product evaluates the relevant attempt under Scenarios 10 and 17–19 rather than interpreting `200` as sending success.

### Scenario 10 - [Business control] Show the failed processing attempt (failure)

GIVEN the relevant `history[]` item has `operationStatus = ERROR`  
WHEN the product evaluates that processing attempt  
THEN it shows that attempt's failure and available `errorCode` with the qualified correction, platform-recovery or support action  
AND retains the last independently confirmed public result  
AND does not infer public acceptance from `currentStatus`, `operationStatus = COMPLETED` or successful webhook delivery.

### Scenario 11 - [API contract] Handle an invoice ID that is not found (failure)

GIVEN the product is authorised for `datasetId` but the requested `e-invoiceId` is not found  
WHEN it calls `GET /datasets/{datasetId}/e-invoices/{e-invoiceId}`  
THEN the Global API returns `404`  
AND the product retains the unresolved original submission and its evidence-check action  
AND does not infer that no external effect occurred or create another invoice solely because of that read.

### Scenario 12 - [API contract] Read the original invoice after a missed notification (recovery)

GIVEN the product retained the accepted invoice ID and a notification was missed or repeated  
WHEN the authorised product calls `GET /datasets/{datasetId}/e-invoices/{e-invoiceId}?includeAttachments=false`  
THEN the Global API returns its documented current resource and available history  
AND the product reconciles those results against the original invoice and submission attempt  
AND does not issue another invoice POST or send command because the notification is absent.  
  
Webhook order, completeness and public-result correlation still require SND-G05 qualification.

### Scenario 13 - [API contract] Repeat an accepted connector command with the same input (recovery)

GIVEN the connector accepted a `SEND_INVOICE` command under a retained `Idempotency-Key`  
WHEN the Global API repeats the commands POST with the same key and identical payload  
THEN the connector returns the original acceptance result without enqueueing another command  
AND the product continues to observe the original public action rather than counting the acknowledgement as another submission.

### Scenario 14 - [API contract] Reject changed input under an accepted command key (failure)

GIVEN the connector accepted a command under an `Idempotency-Key`  
WHEN the Global API reuses that key with a different payload at the commands POST  
THEN the connector returns `409`  
AND does not execute the changed command under the original key.  
  
This response is documented for connector commands. It is not an invoice-create replay guarantee.

### Scenario 15 - [API contract] Find the original resource after a lost creation response (recovery)

GIVEN an invoice-create response was lost before the product retained `data.id`  
AND the product retained the exact original `sourceInvoiceId`  
WHEN the authorised product calls `GET /datasets/{datasetId}/e-invoices` using the supported exact `sourceInvoiceId` filter  
THEN the Global API returns its documented query result within the authenticated submitting-system and access-point scope  
AND the product verifies the original request identity and revision before using a matching resource  
AND zero, multiple, conflicting or unproved matches keep the original effect unresolved under SND-G04; they do not authorise a new invoice POST.

### Scenario 16 - [Business control] Stop new execution after authority is withdrawn (failure)

GIVEN authority for the represented business or sending action was withdrawn after preparation  
WHEN another protected execution is assessed  
THEN that new execution is blocked  
AND completed or possibly completed external actions retain their original invoice, route and attempt references  
AND only a currently authorised owner can continue reconciliation or permitted recovery.

### Scenario 17 - [Business control] Record confirmed public acceptance (success)

GIVEN qualified public evidence confirms acceptance of the original submission  
AND the evidence matches the retained business, environment, invoice identity, prepared revision and original action under SND-G05/07  
WHEN the product evaluates the matched result with the saved invoice history  
THEN it shows confirmed public acceptance with its source, observation time and original action reference  
AND records the confirmed result once without another invoice POST or `SEND_INVOICE` execution  
AND keeps that result separate from buyer acceptance and payment.  
  
Source: SPEC-SEI-023 OUT-13/14/15 and OUT-A22. The public-result field/code mapping remains subject to SND-G05/07.

### Scenario 18 - [Business control] Record a confirmed public refusal (failure)

GIVEN qualified public evidence refuses the original submission and matches its retained action context  
WHEN the product interprets that response under the approved source/error mapping  
THEN it retains the source response, the affected action and the evidenced refusal  
AND identifies whether the next action belongs to customer correction, platform recovery or support  
AND does not convert technical refusal into a buyer commercial rejection or change issued invoice content  
AND does not repeat the submission unless the original effect and selected recovery contract establish that repetition is safe.  
  
Source: SPEC-SEI-023 OUT-13/15, OUT-A08/10/20 and SND-G04/07. Source business codes are not HTTP response codes.

### Scenario 19 - [Business control] Keep an unconfirmed public effect unresolved (recovery)

GIVEN resource creation or command acceptance succeeded but no reliable matched public result is available  
WHEN observation times out, a detail read fails, or the available history does not establish the public effect  
THEN the product keeps that original submission unresolved with the last confirmed evidence and its age  
AND returns the missing evidence, next reconciliation action and responsible owner  
AND does not treat `201`, `202`, an empty query or `operationStatus = COMPLETED` alone as public acceptance or proof of no effect  
AND does not create a new invoice or change the route to bypass the uncertainty.  
  
Source: SPEC-SEI-023 OUT-A08/20/22 and SND-G04/05. Retry intervals and escalation limits are not set by this story.

### Scenario 20 - [Business control] Handle repeated product submissions across callers and restarts (recovery)

GIVEN requests have the same qualified business identity, invoice revision, final file hash, selected route and action purpose  
AND SND-G04 has established the identity, safe-repeat and concurrency controls for the product submission boundary  
WHEN those requests repeat, race across callers or resume after a restart  
THEN the product resolves them to the existing accepted work and only one external invoice action can execute  
AND every caller receives the established result or the same unresolved original action  
AND generating separate command keys cannot bypass the shared final-request identity.  
  
Source: SPEC-SEI-023 OUT-02/07/12 and OUT-A18. `sourceInvoiceId` or an `Idempotency-Key` header alone does not prove this guarantee.

### Scenario 21 - [Business control] Hold changed content under the original request identity (failure)

GIVEN an earlier final request retains its qualified identity, revision, file hash, route and possible external effect  
WHEN another request reuses that identity with changed content, destination or action purpose  
THEN the product preserves the earlier request and its result  
AND returns the conflict for an authorised revision or correction decision before another execution  
AND does not overwrite the original file, silently change its route or use a fresh key to bypass the unresolved effect.  
  
Source: SPEC-SEI-023 OUT-07/10/13 and OUT-A18. The invoice-create HTTP response for this business conflict remains a SND-G04 contract decision.

### Scenario 22 - [Contract gap] Hold execution without qualified replay or result evidence (failure)

GIVEN the selected build has no qualified end-to-end request-identity control or no mapping that correlates public results to the original action  
WHEN the product assesses readiness to enable submission or recover an uncertain request  
THEN the affected execution remains blocked under SND-G04/05/07  
AND the API and Operations owners must supply the applicable identity/replay contract, input binding, supported observation, result/error mapping and race/restart test evidence  
AND the documented connector-command replay guarantee is not accepted as proof of invoice-create or external SPFE replay safety.  
  
This is a qualification gate. It does not define an additional endpoint, status field or HTTP response.

### Scenario 23 - [Business control] Reject unmatched evidence and preserve later confirmed facts (failure)

GIVEN a notification or public result is for another business/environment, cannot be matched to the original action, conflicts with confirmed evidence, or arrives late or more than once  
WHEN the product verifies the evidence before applying a result  
THEN unmatched or conflicting evidence cannot advance the submission outcome and is retained only within its permitted investigation scope  
AND a repeated matched result is recorded without another external execution  
AND late evidence cannot erase a later confirmed fact merely because of arrival order  
AND uncertainty returns the original-result check and owner under SND-G05.  
  
Source: SPEC-SEI-023 OUT-A22. The source authentication, event identity and ordering rules require qualification.

### Scenario 24 - [Business control] Keep another invoice independent of a failed submission (alternative)

GIVEN one invoice's submission failed or remains unresolved  
AND another invoice has its own identity and passes the required authority, preparation and route checks  
WHEN the product submits the second invoice  
THEN the first invoice remains visible with its original result, next action and owner  
AND the second invoice can proceed independently under its own submission identity  
AND neither action repeats or hides the other invoice's external effects.  
  
Source: SPEC-SEI-023 OUT-A24. The product supplies each invoice separately; this scenario does not define a bulk API.

## Notes & References

**Local review only. Not approved for Jira publication.**

API contract scenarios describe the pinned feature-branch contract, not verified deployment. Business control scenarios state product requirements; they are not claims of a documented endpoint. Contract gap scenarios require an agreed interface or mapping before implementation.

API examples assume authentication, dataset permission and valid path identifiers. Documented JSON request bodies use application/vnd.api+json. Include Idempotency-Key where required; this alone does not prove a replay guarantee beyond the documented operation.

The product creates and reads invoice resources. The Global API sends `SEND_INVOICE` commands to the Spain connector. The two POST operations use `application/vnd.api+json` and their own `Idempotency-Key`. Their acknowledgements have different meanings: `201` creates a resource; `202` accepts a connector command. Neither proves public acceptance. Scenarios 17–24 add business acceptance and qualification checks; they do not claim new API fields or deployed support.

Scenario numbers 1–16 retain the original component traceability. They are independent checks, not the execution order. Scenarios 17–24 address the missing public-result and repeated-request checks identified by the local validation.

| Source | Exact scope used here | Limit |
|---|---|---|
| [SPEC-SEI-023 — OUT-11–15; OUT-A08/18/20/22/24](../../../specs/invoice-sending/SPEC-SEI-023-invoice-sending-logical-feature-specification.md#6-functional-acceptance) · [published view](https://confluence.sage.com/pages/viewpage.action?pageId=937951484) | Final-file checks, original-action recovery, independent outcomes, repeated requests and evidence correlation. | Proposed functional controls; no new wire response or implementation approval. |
| [SPEC-SEI-024 — sequence and reuse assessment](../../../specs/invoice-sending/SPEC-SEI-024-invoice-sending-sequence-and-reuse-assessment.md) · [published view](https://confluence.sage.com/pages/viewpage.action?pageId=937951488) | Sections 2.1–2.3, 3.2 and 3.4: submission, result recovery, errors and reuse. | Qualify actual build coverage and retry ownership. |
| [SPEC-SEI-043 — sending API reference](../../../specs/invoice-sending/api-reference/SPEC-SEI-043-invoice-sending-api-reference.md) · [published view](https://confluence.sage.com/pages/viewpage.action?pageId=937965432) | Invoice/file handling and proposed response/error mapping. | Older France evidence and Spain proposals do not override the pinned branch contract. |
| [Spain OpenAPI — commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/spain-einvoicing.api.yaml) | Invoice POST/GET/query; commands POST; `SendInvoiceRequest`, `SendInvoiceConnectorCommandAttributes`, `InvoiceHistoryItemResponse`. | Feature-branch contract evidence, not deployment proof. Binary-transfer results and public-result correlation remain unqualified. |
| [External webhook contract — same commit](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/webhooks-einvoicing-external.yaml) | Notification observation and recovery boundary. | A Sage webhook is not an AEAT webhook or proof of public acceptance. |

| Gate | Evidence needed before the affected path is enabled | Accountable roles |
|---|---|---|
| SND-G02 | Qualified public route and represented-business/access-point binding. A schema-null `accessPointId` cannot establish readiness. | API / Spain Integration |
| SND-G03 | Required attachments, exact final bytes, safety/validation checks and the actual execution trigger. Assess existing DTS as the preferred transformation reuse candidate; qualify its build, contracts, Spain mappings/rules and operations. | Format / DTS / API |
| SND-G04 | Product request identity, input binding, race/restart handling, invoice-create discovery, binary upload recovery and safe-repeat limits. | API / Operations |
| SND-G05 | Source authentication and matching of the public result to the business, environment, invoice and original attempt. | API / Lifecycle / Integration |
| SND-G06 | ERP issuance/preparation handoff under OUT-Q03, including partial or lost results. | Product / API |
| SND-G07 | Exact public admission/refusal and error mappings, supported profile/media binding, and the next action for each supported result. Keep Spain rules isolated from other countries. | API / Spain Integration / Validation |

No fixed retry interval or public-success status literal is selected here. Correction of issued fiscal content follows the owning correction story. Invoice cancellation and separate PDF delivery keep their own contracts and results.

Source components: STORY-SEI-SND-005, STORY-SEI-SND-006, STORY-SEI-SND-007, STORY-SEI-SND-008. These are coverage inputs, not separate delivery stories.

## ERP use cases

| ERP cases — CUSTOMER INVOICE ISSUANCE | Coverage and boundary |
|---|---|
| CII.1.3; CII.4.1, CII.4.3; CII.7.1 | Per-invoice submission and result, including confirmed public success/refusal and an unresolved effect. Multi-invoice UI and automatic scheduling remain product concerns. |
| CII.1.4, CII.1.5, CII.1.7, CII.1.8; CII.4.4, CII.4.5, CII.4.7, CII.4.8; CII.7.2, CII.7.3, CII.7.5, CII.7.6 | Credential/outage recovery dependency. Establish the original effect before retry. Source wording about login credentials does not establish SPFE username/password authentication. Certificate repair remains Onboarding work. |

The workbook has no exact partial-upload, concurrent-request or public-result-correlation row. Those checks come from SPEC-SEI-023 OUT-A18/20/22/24. They are not new ERP scope or evidence of a bulk API.
