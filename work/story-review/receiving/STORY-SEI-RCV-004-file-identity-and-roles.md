---
id: STORY-SEI-RCV-004
title: Receiving - Keep invoice originals, copies and corrections distinct
type: story-draft
status: draft
owner: Jiaxin He
created: 2026-11-27
updated: 2026-11-30
confluence:
  publish: false
  page_id: ""
---

# Receiving - Keep invoice originals, copies and corrections distinct

## Context

The same business invoice may be observed again or have several saved representations. Keep the public original, faithful copy and derived files distinct, and preserve a separate identity for a correction invoice.

The API attachment filetype values include UBL, Human_Readable and Original_Document. These transport labels do not prove the legal original/copy relationship by themselves. Check source, invoice identity and business meaning before linking files; an invoice number alone is insufficient.

Do not overwrite a predecessor or create another ERP invoice from a repeated source observation. The branch does not define a matching endpoint or a complete original/copy conflict model.

## Acceptance Criteria

### Scenario 1 - Same public observation repeats (alternative)

GIVEN a source item was already captured with verified invoice identity  
WHEN the source returns it again  
THEN preserve the repeated observation under the existing identity  
AND do not create another ERP invoice from that repetition.

### Scenario 2 - Original and copy relationship is established (success)

GIVEN two files have sufficient source and business-identity evidence  
WHEN the approved relationship checks establish that they represent the same business invoice  
THEN retain both files and their distinct roles  
AND do not derive legal original status solely from an attachment filetype value.

### Scenario 3 - Content or role conflicts (failure)

GIVEN files disagree materially or their source role is uncertain  
WHEN relationship assessment runs  
THEN preserve both observations and hold affected linking or handoff for an owner  
AND do not resolve the conflict by overwriting a file.

### Scenario 4 - A correction invoice arrives (alternative)

GIVEN a separately identified correction references an earlier invoice  
WHEN it is captured  
THEN retain its own identity and original reference  
AND preserve the predecessor's content and history.

## Notes & References

- [SPEC-SEI-026 - Section 3.4, process review proposal; RCV-04/09 and RCV-A13](https://confluence.sage.com/pages/viewpage.action?pageId=943980648).
- [SPEC-SEI-027 - Section 4, open engineering decisions; RET-G04/06/07/09](https://confluence.sage.com/pages/viewpage.action?pageId=943980652).
- [Spain OpenAPI - commit c2dfbd0, 30 November 2026](https://github.com/Sage/ds-eInvoicing/blob/c2dfbd0cbe65d89fea138fef0cfb854851c49793/doc/spain-einvoicing.api.yaml).

RET-G04: source roles. RET-G06: public binding. RET-G07: comparison/rule evidence. RET-G09: repeated-observation handling. Qualify existing matching capability before claiming implementation reuse or inventing new attachment-role properties.

The referenced feature branch is contract evidence, not proof of a deployed Spain implementation. Resolve differences with older specs before implementation.

## ERP use cases

SUPPLIER INVOICE RECEIPT: SIR.1.5, supporting intake mapping only. The supplied ERP table has no explicit original/copy conflict or correction-intake case. Add joint acceptance coverage rather than treating this mapping as complete.
