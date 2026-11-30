# Lifecycle story review

Phase 1 only. Review each draft before developer refinement. Jira structure, target versions and ownership remain unconfirmed. No publishing capability is installed.

The manifest holds provisional metadata and mappings; individual Markdown drafts hold reviewable story wording. Specifications remain authoritative for behaviour. Edit drafts directly; this helper never regenerates them.

Spec/ERP source check: **Matches initial snapshot**. Snapshot Git revision: `687a1a4b4d870a5d94500c5c0cd0d894a260d4d0`; file hashes also capture uncommitted inputs.

API contract evidence is pinned separately at `c2dfbd0cbe65d89fea138fef0cfb854851c49793` in [the API baseline](../api-contract-baseline.json). It is feature-branch evidence, not proof of deployment or an accepted replacement for every older spec decision.

| Capability / story | Spec reference | ERP cases | Applicable phase | Target version / suggestion | Jira | Review / open gates |
|---|---|---|---|---|---|---|
| [Lifecycle - Collect and refresh public invoice status evidence](STORY-SEI-LIF-001-public-status-evidence.md) | [LCS-01-03/06; LCS-R08/11](https://confluence.sage.com/pages/viewpage.action?pageId=937965384) | CUSTOMER INVOICE LIFECYCLE: CIL.1.1; CUSTOMER INVOICE LIFECYCLE: CIL.1.2; CUSTOMER INVOICE LIFECYCLE: CIL.4.1; CUSTOMER INVOICE LIFECYCLE: CIL.4.2; SUPPLIER INVOICE RECEIPT: SIR.1.1; ONBOARDING: ON.8.1; ONBOARDING: ON.8.2; MODIFYING COMPANY SETTINGS: MCS.8.1; MODIFYING COMPANY SETTINGS: MCS.8.2 | 1 | Unassigned | Not mapped | pending; LIF-G01, LIF-G02, LIF-G05 |
| [Lifecycle - Show distinct invoice outcomes and their history](STORY-SEI-LIF-002-outcomes-and-history.md) | [LCS-R01-03/07/08/14](https://confluence.sage.com/pages/viewpage.action?pageId=937965384) | CUSTOMER INVOICE LIFECYCLE: CIL.1.5; CUSTOMER INVOICE LIFECYCLE: CIL.1.6; CUSTOMER INVOICE LIFECYCLE: CIL.1.7; CUSTOMER INVOICE LIFECYCLE: CIL.1.8; CUSTOMER INVOICE LIFECYCLE: CIL.4.5; CUSTOMER INVOICE LIFECYCLE: CIL.4.6; CUSTOMER INVOICE LIFECYCLE: CIL.4.7; CUSTOMER INVOICE LIFECYCLE: CIL.4.8; SUPPLIER INVOICE RECEIPT: SIR.1.5; SUPPLIER INVOICE RECEIPT: SIR.1.8; SUPPLIER INVOICE RECEIPT: SIR.1.9; SUPPLIER INVOICE RECEIPT: SIR.1.10; SUPPLIER INVOICE RECEIPT: SIR.1.11 | 1 | Unassigned | Not mapped | pending; LIF-G02, LIF-G03, LIF-G05 |
| [Lifecycle - Report an authorised buyer rejection to the public platform](STORY-SEI-LIF-003-buyer-rejection.md) | [REJECTION; LCS-R04-06/12/13; LCS-SPFE-R05/06](https://confluence.sage.com/pages/viewpage.action?pageId=937965384) | SUPPLIER INVOICE LIFECYCLE: SIL.2.1; SUPPLIER INVOICE LIFECYCLE: SIL.2.2; SUPPLIER INVOICE LIFECYCLE: SIL.2.3; SUPPLIER INVOICE LIFECYCLE: SIL.2.4; SUPPLIER INVOICE LIFECYCLE: SIL.9.1; SUPPLIER INVOICE LIFECYCLE: SIL.9.2; SUPPLIER INVOICE LIFECYCLE: SIL.9.3; SUPPLIER INVOICE LIFECYCLE: SIL.9.4 | 1 | Unassigned | Not mapped | pending; LIF-G03, LIF-G04, LIF-G07, LIF-G08 |
| [Lifecycle - Report full effective buyer payment](STORY-SEI-LIF-004-buyer-payment.md) | [PAYMENT; LCS-SPFE-R05/06; Section 5.1 exceptions](https://confluence.sage.com/pages/viewpage.action?pageId=937965384) | SUPPLIER INVOICE LIFECYCLE: SIL.4.1; SUPPLIER INVOICE LIFECYCLE: SIL.4.2; SUPPLIER INVOICE LIFECYCLE: SIL.4.3; SUPPLIER INVOICE LIFECYCLE: SIL.4.4; SUPPLIER INVOICE LIFECYCLE: SIL.11.1; SUPPLIER INVOICE LIFECYCLE: SIL.11.2; SUPPLIER INVOICE LIFECYCLE: SIL.11.3; SUPPLIER INVOICE LIFECYCLE: SIL.11.4 | 1 | Unassigned | Not mapped | pending; LIF-G03, LIF-G04, LIF-G07, LIF-G08 |
| [Lifecycle - Cancel and replace an earlier buyer report safely](STORY-SEI-LIF-005-correct-buyer-report.md) | [CANCELPAYMENT/CANCELREJECTION; LCS-SPFE-R07](https://confluence.sage.com/pages/viewpage.action?pageId=937965384) | SUPPLIER INVOICE LIFECYCLE: SIL.3.1; SUPPLIER INVOICE LIFECYCLE: SIL.3.2; SUPPLIER INVOICE LIFECYCLE: SIL.3.3; SUPPLIER INVOICE LIFECYCLE: SIL.3.4; SUPPLIER INVOICE LIFECYCLE: SIL.5.1; SUPPLIER INVOICE LIFECYCLE: SIL.5.2; SUPPLIER INVOICE LIFECYCLE: SIL.5.3; SUPPLIER INVOICE LIFECYCLE: SIL.5.4; SUPPLIER INVOICE LIFECYCLE: SIL.10.1; SUPPLIER INVOICE LIFECYCLE: SIL.10.2; SUPPLIER INVOICE LIFECYCLE: SIL.10.3; SUPPLIER INVOICE LIFECYCLE: SIL.10.4; SUPPLIER INVOICE LIFECYCLE: SIL.12.1; SUPPLIER INVOICE LIFECYCLE: SIL.12.2; SUPPLIER INVOICE LIFECYCLE: SIL.12.3; SUPPLIER INVOICE LIFECYCLE: SIL.12.4 | 1 | Unassigned | Not mapped | pending; LIF-G04, LIF-G06, LIF-G07 |
| [Lifecycle - Recover a failed transition or uncertain report](STORY-SEI-LIF-006-report-recovery.md) | [LCS-R06/07/14; LCS-A26/27](https://confluence.sage.com/pages/viewpage.action?pageId=937965384) | CUSTOMER INVOICE LIFECYCLE: CIL.1.2; CUSTOMER INVOICE LIFECYCLE: CIL.4.2 | 1 | Unassigned | Not mapped | pending; LIF-G02, LIF-G05, LIF-G06 |
| [Lifecycle - Qualify optional seller reports and their corrections](STORY-SEI-LIF-007-optional-seller-reports.md) | [SETTLEMENT/DEFAULT/CANCELSETTLEMENT/CANCELDEFAULT; LCS-R12/13](https://confluence.sage.com/pages/viewpage.action?pageId=937965384) | No exact ERP case | 1 | Unassigned | Not mapped | pending; LIF-G04, LIF-G07, LIF-G08 |
| [Lifecycle - Keep derived acceptance and confirmed invoice cancellation distinct](STORY-SEI-LIF-008-derived-and-cancelled-states.md) | [SD-CANCEL01; proposed state and four-day verification gates](https://confluence.sage.com/pages/viewpage.action?pageId=937965384) | CUSTOMER INVOICE LIFECYCLE: CIL.1.3; CUSTOMER INVOICE LIFECYCLE: CIL.1.4; CUSTOMER INVOICE LIFECYCLE: CIL.4.3; CUSTOMER INVOICE LIFECYCLE: CIL.4.4; SUPPLIER INVOICE RECEIPT: SIR.1.6; SUPPLIER INVOICE RECEIPT: SIR.1.7 | 1 | Unassigned | Not mapped | pending; LIF-G03, LIF-G04, LIF-G07, LIF-G08 |

## Coverage limits

- LIF01: Status evidence only. Reuse Receiving R01 collection where suitable; scheduling settings and source-to-product status mapping remain open.
- LIF02: Qualified evidence/read meaning only. Repeated rejection wording in the source needs ERP review; views do not enable optional commands.
- LIF03: Same report behaviour before or after ERP import. Certificate repair and unknown-result recovery are linked dependencies, not duplicate implementations.
- LIF04: Payment evidence is not bank processing or ERP posting. Applicability, prepaid exceptions, dates and amount predicates remain qualified decisions.
- LIF05: Report correction only. It does not withdraw an invoice, undo actual payment or manufacture buyer acceptance.
- LIF06: Shared attempt/report recovery; report-specific ERP errors map to LIF03-05. No whole-invoice resend or automatic route fallback.
- LIF07: Optional candidate, disabled until Product approves scope and Engineering proves support. Receiving SIR.1.8-11 are incoming evidence, not proof of writable seller commands.
- LIF08: Conditional design/verification candidate. Four-day wording is not an approved legal timer; Sending SND10 owns invoice cancellation.

## Outside this batch

- Invoice cancellation: Sending SND10 owns the request and its recovery. Lifecycle records only the evidenced resulting state.
- Private-provider commands: Phases 2-3. Shared history patterns can be reused only after provider and country qualification.
- Automatic four-day acceptance: Workshop input remains unverified. LIF08 is a conditional review candidate, not timer activation.

Other journeys retain their owning stories. ERP accounting and product screens are outside the Domain Service scope unless stated. This index is not complete ERP acceptance coverage.

## Changes since initial snapshot

None.

Run `node tools/story-review.mjs --check lifecycle` to validate and detect changes. Run `node tools/story-review.mjs --index lifecycle` to refresh only this index. Source changes never overwrite drafts or reset the baseline.
