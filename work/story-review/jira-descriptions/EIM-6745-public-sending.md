---
id: JIRA-EIM-6745
title: Sending - Submit and correct public invoices with safe result recovery
type: story-draft
status: draft
owner: Jiaxin He
created: 2026-11-30
updated: 2026-11-30
confluence:
  publish: false
  page_id: ""
---

# Sending - Submit and correct public invoices with safe result recovery

## Context

A business or authorised accountant needs to send a final invoice through SPFE, see its actual result and recover failures without creating another external effect. Discover the business's saved sender addresses, confirm the intended recipient path and apply current authority, approval and final-file checks. A catalogue entry alone is not business registration or public readiness.

The product calls `POST /datasets/{datasetId}/e-invoices` with the required headers, `data.type: e-Invoice`, `operation: REQUEST`, selected `accessPointId` and attachments. Each attachment requires filename and mimetype. Include supported source identity, invoice number, document/category metadata and connection reference under the agreed Spain mapping. Validate the final UBL and preserve issued fiscal facts.

The API returns `201` with the generated invoice ID and upload references. Upload each declared file through its returned URL. Resource creation and upload do not prove SPFE admission. The Global API's `SEND_INVOICE` command uses the accepted eInvoiceId; its `202` acknowledges asynchronous acceptance, not completion.

Read results through the invoice detail GET, normally with `includeAttachments=false`. Use the relevant history item and distinguish technical admission, buyer decisions and payment. A status-updated event prompts a read; missing events or failed reads must not resend the invoice.

**Correct** is an explicit business action. The ERP prepares a separately numbered rectifying invoice referencing the original, then sends it through the normal REQUEST flow with its own validation, approval, identity and lifecycle. Preserve the original content/history. Technical routing or representation repair is different and must not alter issued fiscal facts. The branch defines no separate correctInvoice operation or PATCH of the issued original.

`PUBLISH` records invoice information from an authorised connector/market and must not trigger another command. For command retries, reuse the same Idempotency-Key and payload; the same key with changed input returns 409. Do not apply that command guarantee automatically to invoice creation or file transfer.

## Acceptance Criteria

### Scenario 1 - Submit a valid prepared invoice (success)

GIVEN the product has current action authority, required approval, a permitted sender/path and a valid final file manifest  
WHEN it POSTs the invoice with operation REQUEST and the required fields  
THEN the API returns 201 with the new invoice data.id and upload references  
AND public execution and final results remain separately tracked.

### Scenario 2 - Invalid mandatory request data (failure)

GIVEN operation, attachments or another required API value is missing or invalid  
WHEN the invoice POST is validated  
THEN the API returns 400  
AND no invalid request is presented as accepted public sending.

### Scenario 3 - Caller is not authorised (failure)

GIVEN an authenticated caller lacks dataset permission  
WHEN it requests protected invoice creation or detail  
THEN the API returns 403  
AND performs no protected sending action or disclosure.

### Scenario 4 - Identity, recipient or content is not ready (failure)

GIVEN sender readiness, destination, required approval or final-file consistency cannot be established  
WHEN final execution eligibility is assessed  
THEN affected transmission remains held with the missing decision and owner  
AND no automatic route change, public fallback or silent issued-content repair occurs.

### Scenario 5 - File transfer fails after resource creation (recovery)

GIVEN some declared uploads succeeded and another failed, expired or has an uncertain result  
WHEN recovery is assessed  
THEN the original invoice and good file bindings are preserved  
AND only supported affected-file recovery is used, not another invoice POST for new URLs.

### Scenario 6 - Accept and retry the original send command (success)

GIVEN the Global API sends a supported SEND_INVOICE command with stable identity  
WHEN the commands endpoint accepts it  
THEN it returns 202 for asynchronous acceptance  
AND an identical key/payload retry returns the original acceptance without another queued command.

### Scenario 7 - Command identity conflicts (failure)

GIVEN a command key was already accepted  
WHEN a retry supplies a different payload under that key  
THEN the commands endpoint returns 409  
AND the changed action is not executed under the earlier identity.

### Scenario 8 - Read the matching sending result (success)

GIVEN the product retained the accepted invoice ID and may read it  
WHEN it calls the detail GET with includeAttachments=false  
THEN the API returns 200 with available status/history and no attachment generation  
AND ERROR on the relevant attempt is not hidden by a broad current status or delivered webhook.

### Scenario 9 - Original effect remains unknown (failure)

GIVEN creation, transmission or ERP issuance may already have taken effect  
WHEN supported evidence cannot establish the original result  
THEN that action remains pending with its original context and owner  
AND no new key, route, invoice or cancellation is used to hide uncertainty.

### Scenario 10 - Correct an issued invoice (success)

GIVEN the caller may correct an issued invoice with incorrect fiscal facts  
WHEN the ERP prepares a separately numbered rectifying invoice with the required original references and submits it through normal REQUEST sending  
THEN the API returns its new resource result after valid request acceptance  
AND the original invoice is not overwritten or cancelled; both retain independent history.

### Scenario 11 - Only technical representation needs repair (recovery)

GIVEN approved classification confirms the original fiscal facts are correct  
WHEN a permitted routing or UBL representation repair is prepared  
THEN exact final bytes are checked and only the affected original action is recovered safely  
AND a buyer rejection or rectifying invoice is not manufactured solely from the technical failure.

### Scenario 12 - Connector publishes invoice information (success)

GIVEN an authorised connector uses operation PUBLISH  
WHEN the API records that invoice  
THEN it returns the documented 201 result  
AND no new SEND_INVOICE command is triggered from publication.

## Notes & References

- [SPEC-SEI-023 - Send, Correct and Cancel entry actions; OUT-00-15, OUT-A06/09/10/18/20/23/25](https://confluence.sage.com/pages/viewpage.action?pageId=937951484).
- [SPEC-SEI-024 - Sending sequences, source conflicts and SND-G01/02/03/04/05/06/07/09](https://confluence.sage.com/pages/viewpage.action?pageId=937951488).
- [SPEC-SEI-043 - Request/file handling and Spain mapping](https://confluence.sage.com/pages/viewpage.action?pageId=937965432).
- [Spain OpenAPI - invoice create/query/detail and commands, commit c2dfbd0](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/spain-einvoicing.api.yaml).
- [Shared OpenAPI - access-point/dataset address reads, same commit](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/eInvoicingApi.yaml).
- [External webhooks - einvoice.statusupdated, same commit](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/webhooks-einvoicing-external.yaml).

The branch is not deployment evidence. Reconcile per-invoice identities, null accessPointId, final UBL/profile checks, ERP issuance and copy coordination. Media enums do not establish Spain conformance. Binary upload renewal/resume is not defined here. Invoice cancellation and separate PDF delivery remain their own conditional drafts. Internal source drafts retain detailed acceptance; do not infer a bulk API from a multi-invoice product action.

## ERP use cases

CUSTOMER INVOICE ISSUANCE: CII.1.1, CII.1.2, CII.1.3, CII.1.4, CII.1.5, CII.1.6, CII.1.7, CII.1.8; CII.4.1, CII.4.2, CII.4.3, CII.4.4, CII.4.5, CII.4.6, CII.4.7, CII.4.8; CII.7.1, CII.7.2, CII.7.3, CII.7.4, CII.7.5, CII.7.6. These map per-invoice sending/recovery, not ERP posting or a new bulk coordinator. The explicit Correct path is spec-led; the table does not fully cover it. Private-route CII.2.1 is excluded despite its Phase 1 label.