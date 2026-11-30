# Offboarding story review

Phase 1 only. Review each draft before developer refinement. Jira structure, target versions and ownership remain unconfirmed. No publishing capability is installed.

The manifest holds provisional metadata and mappings; individual Markdown drafts hold reviewable story wording. Specifications remain authoritative for behaviour. Edit drafts directly; this helper never regenerates them.

Spec/ERP source check: **Matches initial snapshot**. Snapshot Git revision: `687a1a4b4d870a5d94500c5c0cd0d894a260d4d0`; file hashes also capture uncommitted inputs.

API contract evidence is pinned separately at `c2dfbd0cbe65d89fea138fef0cfb854851c49793` in [the API baseline](../api-contract-baseline.json). It is feature-branch evidence, not proof of deployment or an accepted replacement for every older spec decision.

| Capability / story | Spec reference | ERP cases | Applicable phase | Target version / suggestion | Jira | Review / open gates |
|---|---|---|---|---|---|---|
| [Offboarding - Agree which public access and services will end](STORY-SEI-OFF-001-exit-scope.md) | [OFF-01/02; OFF-S01/06-10; OFF-R17](https://confluence.sage.com/pages/viewpage.action?pageId=958536719) | MODIFYING COMPANY SETTINGS: MCS.2.1; MODIFYING COMPANY SETTINGS: MCS.9.1 | 1 | Unassigned | Not mapped | pending; GAP-03, GAP-05, GAP-06 |
| [Offboarding - Keep earlier invoice duties assigned and accessible after exit](STORY-SEI-OFF-002-earlier-work.md) | [OFF-03/05; OFF-S01/09; OFF-A25/26/28](https://confluence.sage.com/pages/viewpage.action?pageId=958536719) | MODIFYING COMPANY SETTINGS: MCS.2.1; MODIFYING COMPANY SETTINGS: MCS.9.1 | 1 | Unassigned | Not mapped | pending; GAP-03, GAP-05, GAP-06 |
| [Offboarding - Stop new public work at a confirmed boundary](STORY-SEI-OFF-003-stop-new-work.md) | [OFF-04; OFF-R11; OFF-A14/15](https://confluence.sage.com/pages/viewpage.action?pageId=958536719) | MODIFYING COMPANY SETTINGS: MCS.2.1; MODIFYING COMPANY SETTINGS: MCS.9.1 | 1 | Unassigned | Not mapped | pending; GAP-01, GAP-02, GAP-06 |
| [Offboarding - Remove only the selected Sage public access](STORY-SEI-OFF-004-release-public-access.md) | [OFF-06; OFF-S01/07; OFF-A20/23/26](https://confluence.sage.com/pages/viewpage.action?pageId=958536719) | MODIFYING COMPANY SETTINGS: MCS.2.1; MODIFYING COMPANY SETTINGS: MCS.2.2 | 1 | Unassigned | Not mapped | pending; GAP-01, GAP-02, GAP-03, GAP-06 |
| [Offboarding - Provide the agreed invoice evidence handover](STORY-SEI-OFF-005-evidence-handover.md) | [OFF-07; OFF-R13/14; OFF-A18/19/21/25](https://confluence.sage.com/pages/viewpage.action?pageId=958536719) | MODIFYING COMPANY SETTINGS: MCS.2.1 | 1 | Unassigned | Not mapped | pending; GAP-03, GAP-04, GAP-05 |
| [Offboarding - Agree post-exit access and record-handling terms](STORY-SEI-OFF-006-post-exit-access.md) | [OFF-R12/14/15; OFF-Q01/03/06](https://confluence.sage.com/pages/viewpage.action?pageId=958536719) | MODIFYING COMPANY SETTINGS: MCS.9.1 | 1 | Unassigned | Not mapped | pending; GAP-03, GAP-04, GAP-05 |
| [Offboarding - Recover uncertain exit results and contain unsafe access](STORY-SEI-OFF-007-exit-recovery.md) | [OFF-08; OFF-S10; OFF-A22/23](https://confluence.sage.com/pages/viewpage.action?pageId=958536719) | MODIFYING COMPANY SETTINGS: MCS.2.2 | 1 | Unassigned | Not mapped | pending; GAP-02, GAP-03, GAP-05 |

## Coverage limits

- OFF01: Request, authority, inventory and customer statement only; disabling a preference is not completed exit.
- OFF02: Handover only. Receiving R12 owns saved historical reads; Lifecycle owns actual reporting and recovery.
- OFF03: No switch to another platform. In-flight work keeps its original evidenced plan unless a separately authorised safe change is proved.
- OFF04: No proven SPFE offboarding endpoint or automatic mandate/contract termination. Manual steps require authority, owner and evidence.
- OFF05: Adjacent exit row only; no exact export/accepted-custody ERP case. Qualify existing Records work before creating implementation.
- OFF06: Approved exit terms only. R12 and shared Records implement reads/holds; proposed numeric periods are not commitments.
- OFF07: Original exit-effect recovery. Incident authority does not approve switching or prove historical continuity.

## Outside this batch

- Private-platform switching: Phases 2-3. These drafts end selected Sage public access; they do not enable public-to-private or private-to-private switching.
- SPFE deregistration API: The reviewed contracts define no public customer-offboarding operation. Ending Sage access is not SPFE deregistration.
- Fixed exit periods: The proposed 30/90-day periods are unapproved. No support, retention, archive or deletion duration is assigned.

Other journeys retain their owning stories. ERP accounting and product screens are outside the Domain Service scope unless stated. This index is not complete ERP acceptance coverage.

## Changes since initial snapshot

None.

Run `node tools/story-review.mjs --check offboarding` to validate and detect changes. Run `node tools/story-review.mjs --index offboarding` to refresh only this index. Source changes never overwrite drafts or reset the baseline.
