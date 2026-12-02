---
id: STORY-SEI-RCV-013
title: Receiving - Collect and capture valid public invoices
type: story-draft
status: draft
owner: Jiaxin He
created: 2026-11-30
updated: 2026-11-30
related:
  - STORY-SEI-RCV-001
  - STORY-SEI-RCV-003
  - STORY-SEI-RCV-004
  - STORY-SEI-RCV-005
confluence:
  publish: false
  page_id: ""
---

# Receiving - Collect and capture valid public invoices

## Context

**Draft for review.**

A business needs to retrieve invoices without confusing an original invoice file with a copy. The original invoice is the one issued or exchanged with the recipient. A faithful public copy is a separate representation of an invoice exchanged through another route. A file returned by the public platform is not automatically the original.

Keep the file's source and role, avoid duplicate invoices, and recover a missing original only through an authorised, supported source. Hold original-dependent work if only a copy is available. This Phase 1 story does not enable private-source retrieval.

## Acceptance Criteria

### Scenario 1 - [Contract gap] Collect without an interactive user (success)

GIVEN public collection is enabled with current business and environment authority  
WHEN the agreed background trigger runs  
THEN the collector uses the supported public discovery/download method  
AND retains proved progress without requiring a signed-in customer.

### Scenario 2 - [API contract] Record an acquired public invoice (success)

GIVEN an authorised connector has acquired an invoice for the selected business and supplies the required invoice headers, attachments and accessPointId  
WHEN it calls POST /datasets/{datasetId}/e-invoices with data.type e-Invoice and operation PUBLISH  
THEN the API returns the documented 201 resource result  
AND does not trigger SEND_INVOICE. That response alone does not prove successful safety checks or ERP delivery.

### Scenario 3 - [Contract gap] Recover a partial page or interrupted run (recovery)

GIVEN some invoices were saved and classified before collection stopped  
WHEN bounded collection recovery runs  
THEN it preserves those items and their identities  
AND resumes the unproved range without marking unsaved items as complete.

### Scenario 4 - [Business control] Source failure or access loss prevents collection (failure)

GIVEN the public query fails or authority for the affected business ends  
WHEN collection cannot safely continue  
THEN the result retains the gap, last confirmed progress, next action and owner  
AND does not report successful empty discovery or disturb other authorised businesses.

### Scenario 5 - [Business control] Captured file passes required checks (success)

GIVEN the file source, intended business and environment are verified  
WHEN recipient, integrity, safety and received-format checks all pass  
THEN eligible dependent processing can continue from the saved source evidence  
AND any PUBLISH result remains separate from those content-check results.

### Scenario 6 - [Business control] Recipient does not match the selected business (failure)

GIVEN the file cannot be matched to the intended recipient and product context  
WHEN intake eligibility is checked  
THEN protected disclosure and ERP delivery are held  
AND the mismatch and responsible owner are returned without leaking another client's file.

### Scenario 7 - [Business control] Content is unsafe, corrupt or invalid (failure)

GIVEN a required safety, integrity or format check fails  
WHEN processing attempts to continue  
THEN only the affected work is restricted with an actionable result  
AND the original evidence is retained for authorised investigation without resolving external XML content.

### Scenario 8 - [Business control] Check is pending or later processing fails (recovery)

GIVEN source capture succeeded but a required check is unfinished or later handoff failed  
WHEN recovery runs  
THEN pending validation remains pending and only affected work is resumed  
AND successful capture is not undone or duplicated.

### Scenario 9 - [Business control] Same public observation repeats (alternative)

GIVEN a source item was already captured with verified invoice identity  
WHEN the source returns it again  
THEN preserve the repeated observation under the existing identity  
AND do not create another ERP invoice from that repetition.

### Scenario 10 - [Business control] Original and copy relationship is established (success)

GIVEN two files have sufficient source and business-identity evidence  
WHEN the approved relationship checks establish that they represent the same business invoice  
THEN retain both files and their distinct roles  
AND do not derive legal original status solely from an attachment filetype value.

### Scenario 11 - [Business control] Content or role conflicts (failure)

GIVEN files disagree materially or their source role is uncertain  
WHEN relationship assessment runs  
THEN preserve both observations and hold affected linking or handoff for an owner  
AND do not resolve the conflict by overwriting a file.

### Scenario 12 - [Business control] A correction invoice arrives (alternative)

GIVEN a separately identified correction references an earlier invoice  
WHEN it is captured  
THEN retain its own identity and original reference  
AND preserve the predecessor's content and history.

### Scenario 13 - [API contract] Verified original is already saved (success)

GIVEN qualified source evidence identifies the required original and that file is already saved under a permitted invoice  
WHEN the authorised caller uses GET /datasets/{datasetId}/e-invoices/{e-invoiceId} with includeAttachments=true  
THEN the API returns the available saved attachment information under its documented 200 response  
AND the caller reuses the verified saved file without inferring original status from filetype alone or starting a new acquisition.

### Scenario 14 - [Contract gap] Original is recovered from the public source (recovery)

GIVEN current public authority and a supported method identify the intended original  
WHEN retrieval returns that file  
THEN save its source evidence and run the required recipient, safety and relationship checks  
AND release original-dependent work only after those checks pass.

### Scenario 15 - [Business control] Only a copy or sender confirmation is returned (alternative)

GIVEN no verified original is available  
WHEN recovery obtains only a copy or sender confirmation  
THEN original-dependent ERP work remains pending  
AND the copy keeps its label and independently permitted access.

### Scenario 16 - [Contract gap] Access or source failure prevents recovery (failure)

GIVEN access is denied or the public source is unavailable  
WHEN the original cannot be obtained  
THEN preserve the failed attempt, missing-original result and next owner/action  
AND do not invent another authorised source, cancellation or correction action.

## Notes & References

**Local review only. Not approved for Jira publication.**

API contract scenarios describe the pinned feature-branch contract, not verified deployment. Business control scenarios state product requirements; they are not claims of a documented endpoint. Contract gap scenarios require an agreed interface or mapping before implementation.

API examples assume authentication, dataset permission and valid path identifiers. Documented JSON request bodies use application/vnd.api+json. Include Idempotency-Key where required; this alone does not prove a replay guarantee beyond the documented operation.

Public-source acquisition is different from querying already saved Global API records. The reviewed public WSDLs do not establish a Global API collection trigger, checkpoint or scheduler contract. PUBLISH records an acquired invoice; 201 is not proof of file safety or validation. Attachment filetype labels do not establish the legal original/faithful-copy relationship. The role and source evidence mapping must be qualified; a missing private-route original is not fetched by inventing a public command.

- [SPEC-SEI-026 - Section 3.1, source acquisition and stored-file access; RSD-01-06/08](https://confluence.sage.com/pages/viewpage.action?pageId=943980648).
- [SPEC-SEI-027 - Section 4, open engineering decisions; RET-G01/03/06/09](https://confluence.sage.com/pages/viewpage.action?pageId=943980652).
- [SPEC-SEI-042 - Existing retrieval API reference; qualify public discovery and download operations](https://confluence.sage.com/pages/viewpage.action?pageId=943980662).
- [Spain OpenAPI - commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/spain-einvoicing.api.yaml).
RET-G01: source/business mapping. RET-G03: cadence, source continuation and API change-window handling. RET-G06: actual public query/download binding. RET-G09: saved progress, retries and support. Do not equate public acquisition completion with an empty saved-record list.
The referenced feature branch is contract evidence, not proof of a deployed Spain implementation. Resolve differences with older specs before implementation.
- [SPEC-SEI-026 - Section 3.2, receiving handoff; RCV-01-05](https://confluence.sage.com/pages/viewpage.action?pageId=943980648).
- [SPEC-SEI-027 - Section 4, open engineering decisions; RET-G01/04/06/07/09](https://confluence.sage.com/pages/viewpage.action?pageId=943980652).
RET-G01: recipient mapping. RET-G04: source-file binding. RET-G06: public input. RET-G07: actual validation profiles/rules. RET-G09: durable capture/recovery. The branch does not define a scan-result field or validate safe UBL merely by accepting application/xml. Phase 1 must not invoke Phase 3 receiving conversion.
- [SPEC-SEI-026 - Section 3.4, process review proposal; RCV-04/09 and RCV-A13](https://confluence.sage.com/pages/viewpage.action?pageId=943980648).
- [SPEC-SEI-027 - Section 4, open engineering decisions; RET-G04/06/07/09](https://confluence.sage.com/pages/viewpage.action?pageId=943980652).
RET-G04: source roles. RET-G06: public binding. RET-G07: comparison/rule evidence. RET-G09: repeated-observation handling. Qualify existing matching capability before claiming implementation reuse or inventing new attachment-role properties.
- [SPEC-SEI-026 - Original-file retrieval; RSD-01/03/04/07 and RCV-04/09](https://confluence.sage.com/pages/viewpage.action?pageId=943980648).
- [SPEC-SEI-027 - Section 4, open engineering decisions; RET-G01/04/06/09](https://confluence.sage.com/pages/viewpage.action?pageId=943980652).
RET-G01: authority. RET-G04: original/source binding. RET-G06: public retrieval method. RET-G09: actual matching and recovery support. No new GET parameter or connector command is inferred to fetch a missing original.

Source components: STORY-SEI-RCV-001, STORY-SEI-RCV-003, STORY-SEI-RCV-004, STORY-SEI-RCV-005. These are coverage inputs, not separate delivery stories.

## ERP use cases

SUPPLIER INVOICE RECEIPT: SIR.1.1, SIR.1.3, SIR.1.4. ONBOARDING: ON.8.1, ON.8.2. MODIFYING COMPANY SETTINGS: MCS.8.1, MCS.8.2. Scheduling settings are partial mappings; lifecycle status meanings and local settings persistence are not completed by this story.

SUPPLIER INVOICE RECEIPT: SIR.1.5. SUPPLIER INVOICE LIFECYCLE: SIL.1.1. These are intake prerequisites, not complete coverage of download, status interpretation or ERP accounting.

SUPPLIER INVOICE RECEIPT: SIR.1.5, supporting intake mapping only. The supplied ERP table has no explicit original/copy conflict or correction-intake case. Add joint acceptance coverage rather than treating this mapping as complete.

SUPPLIER INVOICE RECEIPT: SIR.1.3, an adjacent outage case only. No explicit missing-original ERP journey exists in the table; this draft does not establish complete recovery coverage for it.
