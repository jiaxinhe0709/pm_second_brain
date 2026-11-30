# Receiving story review

Phase 1 only. Review each draft before developer refinement. Jira structure, target versions and ownership remain unconfirmed. No publishing capability is installed.

The manifest holds provisional metadata and mappings; individual Markdown drafts hold reviewable story wording. Specifications remain authoritative for behaviour. Edit drafts directly; this helper never regenerates them.

Spec/ERP source check: **Matches initial snapshot**. Snapshot Git revision: `687a1a4b4d870a5d94500c5c0cd0d894a260d4d0`; file hashes also capture uncommitted inputs.

API contract evidence is pinned separately at `c2dfbd0cbe65d89fea138fef0cfb854851c49793` in [the API baseline](../api-contract-baseline.json). It is feature-branch evidence, not proof of deployment or an accepted replacement for every older spec decision.

| Capability / story | Spec reference | ERP cases | Applicable phase | Target version / suggestion | Jira | Review / open gates |
|---|---|---|---|---|---|---|
| [Receiving - Collect public invoices and recover collection gaps](STORY-SEI-RCV-001-public-collection.md) | [RSD-01-06/08](https://confluence.sage.com/pages/viewpage.action?pageId=943980648) | SUPPLIER INVOICE RECEIPT: SIR.1.1; SUPPLIER INVOICE RECEIPT: SIR.1.3; SUPPLIER INVOICE RECEIPT: SIR.1.4; ONBOARDING: ON.8.1; ONBOARDING: ON.8.2; MODIFYING COMPANY SETTINGS: MCS.8.1; MODIFYING COMPANY SETTINGS: MCS.8.2 | 1 | Unassigned; suggested Spain Connector 1.0 | Not mapped | pending; RET-G01, RET-G03, RET-G06, RET-G09 |
| [Receiving - Capture and check the invoice for the intended recipient](STORY-SEI-RCV-003-capture-and-checks.md) | [RCV-01-05](https://confluence.sage.com/pages/viewpage.action?pageId=943980648) | SUPPLIER INVOICE RECEIPT: SIR.1.5; SUPPLIER INVOICE LIFECYCLE: SIL.1.1 | 1 | Unassigned; suggested Spain Connector 1.0 | Not mapped | pending; RET-G01, RET-G04, RET-G06, RET-G07, RET-G09 |
| [Receiving - Keep invoice originals, copies and corrections distinct](STORY-SEI-RCV-004-file-identity-and-roles.md) | [RCV-04/09; RCV-A13](https://confluence.sage.com/pages/viewpage.action?pageId=943980648) | SUPPLIER INVOICE RECEIPT: SIR.1.5 | 1 | Unassigned | Not mapped | pending; RET-G04, RET-G06, RET-G07, RET-G09 |
| [Receiving - Recover a missing original through approved public access](STORY-SEI-RCV-005-original-recovery.md) | [RSD-01/03/04/07; RCV-04/09](https://confluence.sage.com/pages/viewpage.action?pageId=943980648) | SUPPLIER INVOICE RECEIPT: SIR.1.3 | 1 | Unassigned | Not mapped | pending; RET-G01, RET-G04, RET-G06, RET-G09 |
| [Receiving - List permitted invoices one page at a time](STORY-SEI-RCV-006-invoice-list.md) | [RSD-01/03/07; RET-API-01](https://confluence.sage.com/pages/viewpage.action?pageId=943980648) | SUPPLIER INVOICE RECEIPT: SIR.1.1 | 1 | Unassigned; suggested Spain Connector 1.0 | Not mapped | pending; RET-G01, RET-G03, RET-G06 |
| [Receiving - Return invoice details and available file choices](STORY-SEI-RCV-007-invoice-detail.md) | [RSD-07; RET-API-02](https://confluence.sage.com/pages/viewpage.action?pageId=943980648) | SUPPLIER INVOICE RECEIPT: SIR.1.5 | 1 | Unassigned; suggested Spain Connector 1.0 | Not mapped | pending; RET-G01, RET-G04, RET-G08 |
| [Receiving - Provide authorised public UBL download](STORY-SEI-RCV-008-saved-file-download.md) | [RSD-07; RET-API-03](https://confluence.sage.com/pages/viewpage.action?pageId=943980648) | SUPPLIER INVOICE LIFECYCLE: SIL.1.1; SUPPLIER INVOICE LIFECYCLE: SIL.1.2; SUPPLIER INVOICE LIFECYCLE: SIL.1.3; SUPPLIER INVOICE LIFECYCLE: SIL.1.4; SUPPLIER INVOICE LIFECYCLE: SIL.6.2; SUPPLIER INVOICE LIFECYCLE: SIL.7.2; SUPPLIER INVOICE LIFECYCLE: SIL.8.2 | 1 | Unassigned; suggested Spain Connector 1.0 | Not mapped | pending; RET-G01, RET-G04, RET-G05, RET-G06 |
| [Receiving - Deliver an invoice and recover a lost ERP confirmation](STORY-SEI-RCV-009-erp-handoff.md) | [RCV-07/09](https://confluence.sage.com/pages/viewpage.action?pageId=943980648) | SUPPLIER INVOICE LIFECYCLE: SIL.6.7; SUPPLIER INVOICE LIFECYCLE: SIL.7.7; SUPPLIER INVOICE LIFECYCLE: SIL.8.7 | 1 | Unassigned | Not mapped | pending; RET-G01, RET-G05, RET-G09 |
| [Receiving - Confirm to the public source only where required](STORY-SEI-RCV-010-source-confirmation.md) | [RCV-08](https://confluence.sage.com/pages/viewpage.action?pageId=943980648) | No exact ERP case | 1 | Unassigned | Not mapped | pending; RET-G02, RET-G06, RET-G09 |
| [Receiving - Preserve permitted historical access and evidence](STORY-SEI-RCV-012-historical-access.md) | [RSD-09](https://confluence.sage.com/pages/viewpage.action?pageId=943980648) | MODIFYING COMPANY SETTINGS: MCS.2.1; MODIFYING COMPANY SETTINGS: MCS.2.2; MODIFYING COMPANY SETTINGS: MCS.9.1 | 1 | Unassigned | Not mapped | pending; RET-G01, RET-G05, RET-G09 |

## Coverage limits

- R01: Scheduling controls and source-to-product status interpretation are not fully covered.
- R03: Intake prerequisites only; download and lifecycle updates retain separate owners.
- R04: No explicit original/copy conflict or correction-intake ERP case. Private-source matching is excluded from this slice.
- R05: Adjacent outage case only; no explicit missing-original ERP case. Automatic private-to-public fallback is excluded.
- R06: Supporting mapping only; no explicit ERP list/pagination case.
- R07: Supporting information only; no explicit invoice-open ERP case. Lifecycle owns meanings and commands.
- R08: Public download slice only; ERP posting, private downloads and extra attachment/PDF scope are excluded.
- R09: Platform handoff only, not full ERP import/accounting recovery. Release scope is unassigned.
- R10: No explicit ERP case. Qualification may conclude that no separate public acknowledgement implementation is required.
- R12: Cross-epic preservation dependency only. Exact post-exit periods remain open; source-phase-2 MSS.7.1 is outside this batch.

## Outside this batch

- R02: Private-provider intake: Phases 2-3, outside this batch.
- R11: DTS receiving conversion: Phase 3 only, outside this batch.

Other journeys retain their owning stories. ERP accounting and product screens are outside the Domain Service scope unless stated. This index is not complete ERP acceptance coverage.

## Changes since initial snapshot

None.

Run `node tools/story-review.mjs --check receiving` to validate and detect changes. Run `node tools/story-review.mjs --index receiving` to refresh only this index. Source changes never overwrite drafts or reset the baseline.
