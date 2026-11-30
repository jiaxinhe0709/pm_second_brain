# Onboarding story review

Phase 1 only. Review each draft before developer refinement. Jira structure, target versions and ownership remain unconfirmed. No publishing capability is installed.

The manifest holds provisional metadata and mappings; individual Markdown drafts hold reviewable story wording. Specifications remain authoritative for behaviour. Edit drafts directly; this helper never regenerates them.

Spec/ERP source check: **Matches initial snapshot**. Snapshot Git revision: `687a1a4b4d870a5d94500c5c0cd0d894a260d4d0`; file hashes also capture uncommitted inputs.

API contract evidence is pinned separately at `c2dfbd0cbe65d89fea138fef0cfb854851c49793` in [the API baseline](../api-contract-baseline.json). It is feature-branch evidence, not proof of deployment or an accepted replacement for every older spec decision.

| Capability / story | Spec reference | ERP cases | Applicable phase | Target version / suggestion | Jira | Review / open gates |
|---|---|---|---|---|---|---|
| [Onboarding - Review the selected business's current public setup](STORY-SEI-ONB-001-review-current-setup.md) | [ONB-01/10](https://confluence.sage.com/pages/viewpage.action?pageId=936509725) | ONBOARDING: ON.1.1; ONBOARDING: ON.2.1; ONBOARDING: ON.3.1 | 1 | Unassigned | Not mapped | pending; GAP-01, GAP-02, GAP-04 |
| [Onboarding - Check business identity and permission for public setup](STORY-SEI-ONB-002-check-identity-and-permission.md) | [ONB-02/03](https://confluence.sage.com/pages/viewpage.action?pageId=936509725) | ONBOARDING: ON.3.1 | 1 | Unassigned | Not mapped | pending; GAP-01, GAP-03, GAP-06 |
| [Onboarding - Obtain missing client approval for public setup](STORY-SEI-ONB-003-client-approval.md) | [ONB-12](https://confluence.sage.com/pages/viewpage.action?pageId=936509725) | No exact ERP case | 1 | Unassigned | Not mapped | pending; GAP-03, GAP-04, GAP-06 |
| [Onboarding - Use or replace a suitable public-platform certificate](STORY-SEI-ONB-004-public-certificate.md) | [ONB-03; ONB-A25](https://confluence.sage.com/pages/viewpage.action?pageId=936509725) | ONBOARDING: ON.3.2; MODIFYING COMPANY SETTINGS: MCS.1.1; MODIFYING COMPANY SETTINGS: MCS.1.2; SUPPLIER INVOICE RECEIPT: SIR.1.2 | 1 | Unassigned | Not mapped | pending; GAP-02, GAP-03, GAP-06 |
| [Onboarding - Keep public-platform test and production setup separate](STORY-SEI-ONB-005-environment-separation.md) | [ONB-R01/03/12/14/24](https://confluence.sage.com/pages/viewpage.action?pageId=936509725) | No exact ERP case | 1 | Unassigned | Not mapped | pending; GAP-02, GAP-06, GAP-08 |
| [Onboarding - Check public access for each requested function](STORY-SEI-ONB-006-public-access-checks.md) | [ONB-04](https://confluence.sage.com/pages/viewpage.action?pageId=936509725) | ONBOARDING: ON.3.3; ONBOARDING: ON.3.4 | 1 | Unassigned | Not mapped | pending; GAP-02, GAP-05, GAP-06 |
| [Onboarding - Return public setup results without starting platform use](STORY-SEI-ONB-007-return-setup-results.md) | [ONB-10/11; ONB-07 boundary](https://confluence.sage.com/pages/viewpage.action?pageId=936509725) | ONBOARDING: ON.3.5; ONBOARDING: ON.7.1; ONBOARDING: ON.9.1; ONBOARDING: ON.9.2 | 1 | Unassigned | Not mapped | pending; GAP-02, GAP-05, GAP-08 |
| [Onboarding - Resume incomplete public setup without creating it twice](STORY-SEI-ONB-008-setup-recovery.md) | [ONB-08/11](https://confluence.sage.com/pages/viewpage.action?pageId=936509725) | ONBOARDING: ON.3.4; MODIFYING COMPANY SETTINGS: MCS.1.2 | 1 | Unassigned | Not mapped | pending; GAP-04, GAP-05, GAP-07, GAP-08 |

## Coverage limits

- ONB01: Domain Service setup lookup only. Product SXS integration and screens remain product dependencies.
- ONB02: Supporting setup case only; no exact NIF, delegated-authority or country-isolation ERP cases.
- ONB03: No exact ERP approval case. One selected client only; no portfolio coordinator is assumed.
- ONB04: Certificate selection, reuse and readiness boundary only; reuse existing Tax/Connections work rather than creating duplicate certificate storage.
- ONB05: No exact environment-isolation ERP row. Required shared check for every Phase 1 journey, not a separate environment service.
- ONB06: ERP connection wording does not establish an AEAT registration operation or confirm the existing connection API works for SPFE.
- ONB07: Partial mapping: setup results do not implement ERP preferences, automatic sending or general route activation. Phase 1 usage contract remains open.
- ONB08: Recovery of setup effects only. Scheduler-setting errors and full offboarding keep their own boundaries.

## Outside this batch

- Private setup and switching: External-provider and Sage private-platform setup belong to Phases 2-3. Private A to Private B remains disabled.
- Automatic-collection settings: R01 owns collection. Schedule-setting contracts remain open; ERP configuration rows do not establish another onboarding API.
- Optional reminders and batch onboarding: Certificate reminders, optional progress events and multi-client batches are not prerequisites for Phase 1 setup.

Other journeys retain their owning stories. ERP accounting and product screens are outside the Domain Service scope unless stated. This index is not complete ERP acceptance coverage.

## Changes since initial snapshot

None.

Run `node tools/story-review.mjs --check onboarding` to validate and detect changes. Run `node tools/story-review.mjs --index onboarding` to refresh only this index. Source changes never overwrite drafts or reset the baseline.
