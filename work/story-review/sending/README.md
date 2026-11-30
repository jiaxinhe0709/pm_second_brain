# Sending story review

Phase 1 only. Review each draft before developer refinement. Jira structure, target versions and ownership remain unconfirmed. No publishing capability is installed.

The manifest holds provisional metadata and mappings; individual Markdown drafts hold reviewable story wording. Specifications remain authoritative for behaviour. Edit drafts directly; this helper never regenerates them.

Spec/ERP source check: **Matches initial snapshot**. Snapshot Git revision: `687a1a4b4d870a5d94500c5c0cd0d894a260d4d0`; file hashes also capture uncommitted inputs.

API contract evidence is pinned separately at `c2dfbd0cbe65d89fea138fef0cfb854851c49793` in [the API baseline](../api-contract-baseline.json). It is feature-branch evidence, not proof of deployment or an accepted replacement for every older spec decision.

| Capability / story | Spec reference | ERP cases | Applicable phase | Target version / suggestion | Jira | Review / open gates |
|---|---|---|---|---|---|---|
| [Sending - Choose a permitted public sender connection](STORY-SEI-SND-001-select-sender.md) | [OUT-00/08/10; OUT-A23/25](https://confluence.sage.com/pages/viewpage.action?pageId=937951484) | CUSTOMER INVOICE ISSUANCE: CII.1.1 | 1 | Unassigned | Not mapped | pending; SND-G02, SND-G09 |
| [Sending - Confirm the intended public-invoice recipient destination](STORY-SEI-SND-002-recipient-destination.md) | [OUT-09/10; OUT-A03-05/23](https://confluence.sage.com/pages/viewpage.action?pageId=937951484) | CUSTOMER INVOICE ISSUANCE: CII.1.1 | 1 | Unassigned | Not mapped | pending; SND-G02, SND-G09 |
| [Sending - Check invoice data and required approval before sending](STORY-SEI-SND-003-prepare-and-approve.md) | [OUT-01-08; OUT-Q01/03](https://confluence.sage.com/pages/viewpage.action?pageId=937951484) | CUSTOMER INVOICE ISSUANCE: CII.1.1; CUSTOMER INVOICE ISSUANCE: CII.7.1 | 1 | Unassigned | Not mapped | pending; SND-G01, SND-G06 |
| [Sending - Prepare and validate the final public UBL file](STORY-SEI-SND-004-final-ubl.md) | [OUT-08/11; OUT-A06](https://confluence.sage.com/pages/viewpage.action?pageId=937951484) | CUSTOMER INVOICE ISSUANCE: CII.1.2; CUSTOMER INVOICE ISSUANCE: CII.4.2 | 1 | Unassigned | Not mapped | pending; SND-G01, SND-G03, SND-G07 |
| [Sending - Upload final invoice files and recover failed transfers](STORY-SEI-SND-005-upload-files.md) | [OUT-11; OUT-A06/20](https://confluence.sage.com/pages/viewpage.action?pageId=937951484) | CUSTOMER INVOICE ISSUANCE: CII.1.3 | 1 | Unassigned | Not mapped | pending; SND-G03, SND-G04 |
| [Sending - Submit one prepared invoice through the public platform](STORY-SEI-SND-006-submit-public-invoice.md) | [OUT-06/10-13; OUT-Q03](https://confluence.sage.com/pages/viewpage.action?pageId=937951484) | CUSTOMER INVOICE ISSUANCE: CII.1.3; CUSTOMER INVOICE ISSUANCE: CII.4.1; CUSTOMER INVOICE ISSUANCE: CII.4.3; CUSTOMER INVOICE ISSUANCE: CII.7.1 | 1 | Unassigned | Not mapped | pending; SND-G02, SND-G04, SND-G06 |
| [Sending - Return the sending result and safe next action](STORY-SEI-SND-007-sending-results.md) | [OUT-13-15; OUT-A22/24](https://confluence.sage.com/pages/viewpage.action?pageId=937951484) | CUSTOMER INVOICE ISSUANCE: CII.1.3; CUSTOMER INVOICE ISSUANCE: CII.4.3 | 1 | Unassigned | Not mapped | pending; SND-G04, SND-G05, SND-G07 |
| [Sending - Recover repeated or uncertain sending without duplicate effects](STORY-SEI-SND-008-send-recovery.md) | [OUT-13/15; OUT-A08/16/18/20/24](https://confluence.sage.com/pages/viewpage.action?pageId=937951484) | CUSTOMER INVOICE ISSUANCE: CII.1.4; CUSTOMER INVOICE ISSUANCE: CII.1.5; CUSTOMER INVOICE ISSUANCE: CII.1.7; CUSTOMER INVOICE ISSUANCE: CII.1.8; CUSTOMER INVOICE ISSUANCE: CII.4.4; CUSTOMER INVOICE ISSUANCE: CII.4.5; CUSTOMER INVOICE ISSUANCE: CII.4.7; CUSTOMER INVOICE ISSUANCE: CII.4.8; CUSTOMER INVOICE ISSUANCE: CII.7.2; CUSTOMER INVOICE ISSUANCE: CII.7.3; CUSTOMER INVOICE ISSUANCE: CII.7.5; CUSTOMER INVOICE ISSUANCE: CII.7.6 | 1 | Unassigned | Not mapped | pending; SND-G04, SND-G05, SND-G07 |
| [Sending - Correct an issued invoice and send its rectifying invoice](STORY-SEI-SND-009-rejection-and-correction.md) | [OUT-A09/10; OUT-SPFE-R03; SD-CANCEL01](https://confluence.sage.com/pages/viewpage.action?pageId=937951484) | CUSTOMER INVOICE ISSUANCE: CII.1.6; CUSTOMER INVOICE ISSUANCE: CII.4.6; CUSTOMER INVOICE ISSUANCE: CII.7.4 | 1 | Unassigned | Not mapped | pending; SND-G03, SND-G04, SND-G07 |
| [Sending - Cancel an eligible earlier public submission](STORY-SEI-SND-010-cancel-public-submission.md) | [OUT-SPFE-R02; SD-CANCEL01](https://confluence.sage.com/pages/viewpage.action?pageId=937951484) | CUSTOMER INVOICE LIFECYCLE: CIL.7.1; CUSTOMER INVOICE LIFECYCLE: CIL.7.2 | 1 | Unassigned | Not mapped | pending; SND-G04, SND-G05, SND-G07 |
| [Sending - Handle a required PDF companion separately from public submission](STORY-SEI-SND-011-pdf-companion.md) | [OUT-PDF-R01/02; OUT-PDF-A01-03](https://confluence.sage.com/pages/viewpage.action?pageId=937951484) | No exact ERP case | 1 | Unassigned | Not mapped | pending; SND-G03, SND-G05, SND-G08 |

## Coverage limits

- SND01: Sender discovery/selection only; existing connection reads still need Spain qualification.
- SND02: Public-scope destination checks only. No central recipient-directory API or automatic public fallback is established.
- SND03: Preparation/approval boundary only. ERP issuance and automatic scheduling are not transferred to DTS or the API.
- SND04: Assess existing DTS and validation first. Mapping inventories and schemas do not prove executable Spain coverage.
- SND05: Supporting submission mapping; no exact partial-upload ERP case or approved upload-renewal endpoint.
- SND06: One invoice/action at a time. Bulk UI, automatic trigger and coordinated ERP issuance need their own qualified handoffs.
- SND07: Technical sending evidence only. Lifecycle owns commercial/payment meanings; no AEAT webhook is assumed.
- SND08: Effect-safe invoice recovery only. ERP platform-login wording is not evidence that SPFE uses stored username/password login.
- SND09: Correction classification and sending handoff only. ERP owns legal invoice correction; proposal/source conflicts remain open.
- SND10: Conditional design candidate, not an approved cancellation endpoint. Separate TBAI/VERI*FACTU voiding and report cancellation are excluded.
- SND11: Conditional applicability and channel qualification. No exact ERP PDF case; local product generates the PDF, not DTS or the E-Invoice API.

## Outside this batch

- Private routes and public copies: External private-provider sending is Phase 2; Sage private sending is Phase 3. CII.2.1 mentions a private route despite source PHASE 1 and needs ERP review.
- Private cancellation and fiscal voids: CIL.8.1/8.2 and CIL.10.1/10.2 mention private routes despite PHASE 1. CIL.9.1/9.2 and CIL.10.1/10.2 also concern separate TBAI/VERI*FACTU fiscal work, not generic SPFE cancellation.
- Bulk APIs and accounting: ERP multi-invoice and automatic-send rows map to per-invoice outcomes; they do not prove a bulk API, portfolio coordinator or bookkeeping implementation.

Other journeys retain their owning stories. ERP accounting and product screens are outside the Domain Service scope unless stated. This index is not complete ERP acceptance coverage.

## Changes since initial snapshot

None.

Run `node tools/story-review.mjs --check sending` to validate and detect changes. Run `node tools/story-review.mjs --index sending` to refresh only this index. Source changes never overwrite drafts or reset the baseline.
