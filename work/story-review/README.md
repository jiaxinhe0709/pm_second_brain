# Phase 1 story review

**Local API-scenario review pending.** Start with [the local review guide](outcomes/README.md#review-guide). The revised Contexts and scenarios have not been approved or pushed to Jira; existing issue links identify the last published stories.

This is the master review entry point for **19 business-outcome stories** across the five Phase 1 journeys. Start with [the current outcome index](outcomes/README.md). The 44 original component drafts remain coverage inputs, not separate delivery stories.

**Product inputs — clarified 3 December 2026.** The ERP workbook and its case IDs are Sage 50/200 input. The separately supplied Sage Active plan adds its own integration and release needs; see [the product-input comparison](product-input-comparison.html) and [source record](product-inputs.json). Keep both product inputs when refining shared Domain Services stories. Earlier workbook coverage counts do not establish Sage Active coverage. Product V1/V2 and Domain Services Phases 1–3 are separate planning dimensions.

**Sending refinement — 3 December 2026.** Use [the Sending story set](sending-story-set.html) and [the delivery story template](../../schema/STORY_TEMPLATE.md). The core Sending outcome has ten scenarios, including confirmed results and recovery. [STORY-SEI-SND-017 — Sage Active batch sending](candidates/STORY-SEI-SND-017-send-a-sage-active-invoice-batch.md) is a separate six-scenario local candidate with no Jira key or release allocation. The existing Jira consolidation remains 19 retained outcomes. Other journeys have not been rewritten to the new template.

**Capability -> spec reference -> ERP cases -> applicable phase -> target version -> Jira ticket -> review status and open gates.**

| Journey | Outcome | Current stories and coverage |
|---|---|---|
| Onboarding | A business can establish the required connection and authority. | [3 outcomes](outcomes/README.md#onboarding) |
| Sending | A business can submit invoices and understand the result. | [5 outcomes](outcomes/README.md#sending) |
| Receiving | A business can access received invoices and recover gaps. | [4 outcomes](outcomes/README.md#receiving) |
| Lifecycle | A business can report and inspect applicable invoice outcomes. | [4 core outcomes](outcomes/README.md#lifecycle) |
| Offboarding | A business can stop future activity without losing required history. | [3 outcomes](outcomes/README.md#offboarding) |

## Current scope

Each outcome is a draft for delivery review, not approved implementation scope or proof of production readiness. Technical steps, normal failures and recovery are acceptance scenarios or engineering subtasks within the owning outcome. Cancellation, the PDF companion and derived-state rules retain their qualification gates. Optional seller reporting remains a separate gated local candidate, not committed core Lifecycle scope.

The outcome drafts retain acceptance coverage, ERP references and open gates from the original 44 components, with optional seller reporting explicitly deferred. Shared environment and report-recovery checks remain in dependent outcomes. [The API evidence baseline](api-contract-baseline.json) pins the three contracts at commit c2dfbd0, 30 November 2026. A feature-branch schema is not deployment evidence and does not close business, public-platform or country-rule decisions absent from that contract.

The earlier seven-target descriptions and individual-story receipts are historical. The current [outcome mapping](outcomes/README.md) is authoritative for delivery review. Source IDs remain internal traceability. All 19 Jira summaries now match their outcome titles using Journey - Action and outcome, with no draft or source-ID prefixes. The explicit Correct action remains EIM-7007: prepare a separately numbered rectifying invoice and use normal sending without overwriting the original. The API does not define a separate correctInvoice operation.

All drafts cover Spain public-platform work within programme Phase 1. External private-provider integration is Phase 2; the Sage private platform is Phase 3. B2C, international B2B and B2G remain future scope candidates, not commitments in these stories. Existing B2G configuration must not be changed by domestic B2B setup.

The approved consolidation is complete under EIM-6909: **3 Onboarding**, **5 Sending**, **4 Receiving**, **4 Lifecycle** and **3 Offboarding** outcomes. It retained 17 existing issues and created EIM-7029 for buyer payment and EIM-7030 for buyer-report correction. All 19 outcomes were read back as New with unique source ownership. After their coverage was verified, 21 absorbed issues were resolved as Duplicate, then permanently deleted with separate explicit approval and verified absent. The deletion batch verified all 19 retained outcomes unchanged. See [the verified Jira mapping and deleted-key table](../../.jira-story-review.local/reuse-preview/README.md).

The source specs, ERP CSV, original component drafts, source manifests and Confluence publication are unchanged. New outcome drafts have new permanent IDs and remain draft with publication disabled. The separately approved naming update changed only Summary on 17 retained issues; two already matched. Descriptions, statuses, releases, Components and assignees were unchanged by that update. Only the previously approved duplicate issues changed status and resolution during consolidation. No implementation approval or Confluence publication was applied.

The general review tools remain read-only. [The outcome consolidation tool](../../tools/jira-consolidate-outcomes.mjs) defaults to preview, uses the [explicit source grouping](../../config/jira-outcome-consolidation.json), and journals every approved write. It verifies all outcomes before duplicate resolution and stops after an uncertain result. Its offline --reports mode refreshes the current indexes from the completed journal. Earlier publishers and the seven-target plan must not be used to restore obsolete groupings.

## Jira dry run

```sh
node tools/jira-story-review.mjs --offline
node tools/jira-story-review.mjs --dry-run
node tools/jira-consolidate-outcomes.mjs
node --test tests/jira-consolidate-outcomes.test.mjs
```

The original review tool still inspects the 44 component inputs; its output is not the current delivery grouping. The outcome tool previews or verifies the 19 retained outcomes. Authenticated previews read all visible EIM issues, not just the selected epic, and make no Jira writes. Configuration is in [config/jira-story-review.json](../../config/jira-story-review.json); keep JIRA_PAT only in the local environment or ignored .env file, never in chat or tracked configuration.

Reports are generated under the Git-ignored `.jira-story-review.local/dry-run/` directory. README.md summarises matches; report.json holds proposed payloads and reasons. A separate local scope-review.md records the human review. Reports contain no PAT or raw existing-issue descriptions. They are local review artifacts, not canonical requirements or approval to publish.

The initial scan reviewed 5,963 visible issues. The consolidation preflight reviewed 6,010 before any consolidation writes and checked current descriptions, protected fields and duplicate transitions. Offboarding shares ERP case references with EIM-7015, but ending services is separate from historical invoice access. Jira Fix Versions remain unchanged. EIM-6876 still needs reconciliation with the spec set's API compatibility/status decisions.

The preview adds no short ID to Summary. Permanent source IDs support duplicate checks. The approved batches use description markers and local journals, not new Labels values or a new custom field. Future changes require their own explicit approval and must account for the consolidated outcomes and Duplicate dispositions. Title similarity alone does not establish duplicate scope.

## Proposed Jira and release view

The release groups and component IDs below preserve the earlier planning context. They are not additional active stories. Use the outcome index above for current story counts and roll up component coverage before agreeing release allocations.

The 30 November screenshots clarify that **EIM-6909, Spain Connector: E-Invoicing**, is the current public-platform (SPFE) delivery epic. Keep it unchanged while the team confirms scope. Journey folders here are review groupings, not a request to create five new Jira epics.

Use the existing epic as the proposed parent for approved SPFE delivery stories, the existing Component for the technical area, and Fix Version for an agreed connector release. Do not add a Journey or Phase field for this review. The five folders group local review work; clear story titles identify their function. Explain programme phases in epic descriptions and the roadmap. All three releases below can deliver Phase 1 work. Versions are fields on stories, not parent issues beneath the epic.

The additional screenshot shows **EIM-6753, Packaging Spain Connector v0.1 - Sample App**, with issue type **Release**, Epic Link **Spain Connector: Sample app**, Component **Spain Connector**, and Fix Version **Spain Connector 0.1**. It is not another epic. The Release issue tracks packaging work; Fix Version groups the issues delivered in that version. A functional story does not become a child of the Release issue merely because it shares the Fix Version.

Keep the existing Component convention rather than replacing it with journey names. Approved SPFE stories can have Epic Link EIM-6909, Component Spain Connector and an agreed Fix Version; no additional classification field is required. Packaging can remain a Release issue under its existing epic, with dependencies on required delivery work where appropriate. One Fix Version can group work across both epics within the same Jira project. Actual version names and scope must be confirmed before assigning drafts.

| Supplied plan | Named scope | Treatment in this review |
|---|---|---|
| v0 | Development PoCs | Existing enabling work; not another production story for each PoC. |
| v0.1 | Sample app, target 30/11; contract preparation | Keep EIM-6741, Spain Connector: Sample app, as a separate enabling epic. API changes ship with matching functionality; sample-app completion is not production readiness. |
| v1.0 | Receiving consultation, recipient information, public UBL download and Spain API changes; manually onboarded test NIFs | R01/R03/R06/R07/R08 have prior release suggestions, not assignments. Full automatic onboarding, ERP handoff and every retention case are not implicitly included. |
| v1.1 | Sending and receipt of mandatory lifecycle statuses | Compare SND01-09 and LIF01/02 with the exact release scope and existing issues before allocation. |
| v1.2 | Sending mandatory lifecycle statuses, public onboarding and certificate management | Compare ONB01-08 and the required reporting slices of LIF03-06 before allocation. |
| Additional scope, no release given | Hardening, optional lifecycle, multiple attachments/PDFs, offboarding and Sync | Keep affected stories unallocated. SND10 cancellation and LIF08 proposed states also need an explicit production release decision. A development PoC does not allocate them. |

Source: user-supplied delivery-plan and Jira screenshots, reviewed 30 November 2026. Images are not preserved as local originals. March 2027 product readiness and May 2027 pilot are programme milestones, not dates assigned to every story. This table records the supplied plan and review questions, not a release commitment.

The broader proposed objective is **Enable reliable Spain e-invoicing, starting with domestic B2B**. A Spain E-Invoicing Enablement initiative can coordinate SPFE, the sample app and later work if Jira supports a level above Epic. Do not convert EIM-6909 into a master parent or nest journey epics beneath it without a separate approved change.

Before creating tickets, compare existing EIM-6930, EIM-6611, EIM-6956, EIM-6876, EIM-6921 and EIM-6933 with the relevant sending, lifecycle, API and access work. Screenshot titles alone are not duplicate detection. Preserve existing issue keys, completed work and team-owned release decisions.

## Detailed structure and current-draft mapping

This is a planning view, not a Jira export. Every ID below identifies a local draft, not a Jira issue key. All 44 remain pending review with `target_version: null` and `jira_key: null`. The parent and release suggestions below do not change those values or authorise ticket creation. Confirm overlap, story size, dependencies and release scope first.

```text
Spain E-Invoicing Enablement
Programme grouping; use an Initiative only if the existing Jira hierarchy supports it.
|
+-- EXISTING Epic EIM-6909: Spain Connector: E-Invoicing
|   Scope: SPFE public platform, programme Phase 1.
|   Outcome: Businesses can exchange public-platform invoices safely.
|   Proposed Component: Spain Connector.
|   |
|   +-- v1.0 review candidates: public receiving and file access
|   |   +-- R01: Collect public invoices and recover gaps
|   |   +-- R03: Capture files and check recipient, safety and format
|   |   +-- R06: List permitted invoices one page at a time
|   |   +-- R07: Return invoice details and available file choices
|   |   +-- R08: Download an authorised saved public UBL file
|   |
|   +-- v1.1 review candidates: sending and mandatory lifecycle receipt
|   |   +-- SND01: Choose a permitted public sender connection
|   |   +-- SND02: Confirm the intended recipient destination
|   |   +-- SND03: Check invoice data and required approval
|   |   +-- SND04: Prepare and validate the final public UBL file
|   |   +-- SND05: Upload files and recover failed transfers
|   |   +-- SND06: Submit one prepared public invoice
|   |   +-- SND07: Return the sending result and next action
|   |   +-- SND08: Recover repeated or uncertain sending
|   |   +-- SND09: Correct an issued invoice and send its rectifying invoice
|   |   +-- LIF01: Collect and refresh public status evidence
|   |   +-- LIF02: Show distinct invoice outcomes and history
|   |
|   +-- v1.2 review candidates: onboarding and required reporting
|   |   +-- ONB01: Review the business's current public setup
|   |   +-- ONB02: Check business identity and action permission
|   |   +-- ONB03: Obtain missing client approval
|   |   +-- ONB04: Use or replace a suitable certificate
|   |   +-- ONB05: Keep test and production setup separate
|   |   +-- ONB06: Check public access for each requested function
|   |   +-- ONB07: Return setup results without starting platform use
|   |   +-- ONB08: Resume incomplete public setup safely
|   |   +-- LIF03: Report an authorised buyer rejection
|   |   +-- LIF04: Report full effective buyer payment
|   |   +-- LIF05: Cancel and replace an earlier buyer report
|   |   +-- LIF06: Recover a failed transition or uncertain report
|   |
|   +-- Release unassigned: review scope, necessity and dependencies
|       +-- R04: Keep invoice originals, copies and corrections distinct
|       +-- R05: Recover a missing original
|       +-- R09: Deliver to ERP and recover a lost confirmation
|       +-- R10: Confirm source receipt only if required
|       +-- R12: Keep permitted historical access and evidence
|       +-- SND10: Cancel an eligible earlier submission; conditional proposal
|       +-- SND11: Handle a required PDF separately; channel/applicability open
|       +-- LIF07: Qualify optional seller reports; disabled until approved
|       +-- LIF08: Derived acceptance/cancellation states; verification pending
|       +-- OFF01: Agree which access and services will end
|       +-- OFF02: Keep earlier duties assigned and accessible
|       +-- OFF03: Stop new public work at a confirmed boundary
|       +-- OFF04: Remove only selected Sage public access
|       +-- OFF05: Provide the agreed evidence handover
|       +-- OFF06: Agree post-exit access and record terms
|       +-- OFF07: Recover uncertain exit or contain unsafe access
|
+-- EXISTING Epic EIM-6741: Spain Connector: Sample app
|   Outcome: Product teams can exercise and test the agreed flows.
|   +-- EIM-6144: Spain e-invoicing PoC
|   +-- EIM-6191: Certificate Management PoC
|   +-- EIM-6192: Certificate Management design
|   +-- EIM-6753: Package Sample App v0.1 [Release issue; Fix Version 0.1]
|
+-- FUTURE Epic: Selected external private-provider integration
|   Scope: Programme Phase 2; bound the epic to an agreed provider/scope.
|   Outcome: Businesses can use that provider through Sage.
|   +-- Candidate: Connect the customer's selected provider account
|   +-- Candidate: Extend existing sending for that provider
|   +-- Candidate: Extend existing receiving and saved-file access
|   +-- Candidate: Bind lifecycle outcomes, reporting ownership and recovery
|   +-- Candidate: Support the agreed provider exit where enabled
|
+-- FUTURE Epic(s): Sage private-platform delivery, agreed scope
	Scope: Programme Phase 3; split large scope into bounded epics when planned.
	Outcome: Businesses can use the agreed Sage private-platform capabilities.
	+-- Candidate: Extend qualified shared onboarding, sending and receiving
	+-- Candidate: Add missing private exchange/interconnection behaviour
	+-- Candidate: Prove Sage operator, copy/reporting and operations readiness
	+-- Candidate: Convert eligible non-UBL 2.5 received input through DTS
```

The version headings are filtered review groups, not issue types or parents. Actual Jira hierarchy remains Epic -> Story/Task/Release issue -> applicable Subtasks. The Release issue tracks packaging work; it does not parent functional stories. The sample-app issue names above are shortened from the supplied screenshots, not live issue reads.

### Release checks before assignment

- The grouping contains 5 v1.0 candidates, 11 v1.1 candidates, 12 v1.2 candidates and 16 unassigned candidates: all 44 once. Only the five receiving stories have existing v1.0 suggestions in their manifest; the other groups are planning proposals here, not stored release allocations.
- Required permission, credentials, environment separation, file-role checks and safe recovery cannot wait merely because a complete onboarding or history story appears in a later/unassigned group. Agree a minimal shared dependency or split with the team. Manually onboarded test NIFs do not waive these checks.
- R04's basic original/copy labels may be needed for v1.0 even though its full matching/correction scope is unassigned. The same applies to the necessary access/retention safeguards in R12 and shared recovery parts of LIF06. Do not defer a required safeguard with a larger story.
- The plan names recipient information in v1.0, but the current set has no separately mapped v1.0 recipient-information story. Compare the relevant slice of SND02 and existing API work with the intended outcome. No central recipient-directory API is established by the reviewed SPFE contracts.
- SND10 cancellation is not allocated to production by a v0 cancellation PoC. LIF08 cannot activate the unverified four-day rule. Optional reports, PDF channels and Offboarding need explicit scope/release decisions.
- Existing EIM-6930 is mock sending and was previously shown with Fix Version 1.0. Compare its actual scope with SND06-08 before treating it as production sending or moving its version.

### Existing Jira work to compare

| Existing issue, from supplied screenshots | Drafts or dependencies to compare | Review action |
|---|---|---|
| EIM-6930, mock sending | SND05-08 | Establish what the mock implements and what production work remains. |
| EIM-6611 and EIM-6956, lifecycle API update/test | LIF02-06 as applicable | Check actual action, attempt, result and test coverage; titles do not prove complete reporting support. |
| EIM-6876, Spain API support | All affected API-facing drafts | Reuse completed fields/contracts and identify missing scope; do not create an equivalent umbrella story. |
| EIM-6921, OpenAPI design | Relevant contracts across all five groups | Reference accepted design and retain unresolved Spain contract decisions. |
| EIM-6933, Connections upper-environment access | ONB04/05 and dependent integration tests | Treat infrastructure access as an enabling dependency, not proof of certificate or business authority. |
| EIM-6144/6191/6192/6753, sample app and certificate work | Relevant test/setup dependencies | Preserve their current epic and history; PoCs and designs are not production-completion evidence. |

### How later PPFE stories reuse current work

No current draft moves into a future PPFE epic just because its design can be reused. Complete the approved SPFE delivery increment, then create linked stories for the new provider/operator behaviour. First prove what the implemented build supports; do not claim that a design pattern alone reduces the remaining estimate.

| Existing draft group | Reuse candidate | Later increment to qualify |
|---|---|---|
| ONB01-08 | Business setup, identity/permission, approval, protected credentials, environment separation and recovery patterns | Provider account setup, per-function readiness, actual resource mappings and supported changes. Public checks do not prove private readiness. |
| SND01-09 | Request/revision handling, file processing, results/history and safe recovery | Provider-specific sender/destination rules, formats, transport, result meanings and interconnection. A private platform's public-copy capability and result/retry ownership need evidence. |
| R01/R03-10/R12 | Capture checks, file roles, permitted list/detail/download, ERP handoff and history | Provider-specific intake and originals, identity relationships, file availability and source acknowledgement. Reuse shared reads rather than rebuilding the product list. |
| LIF01-06 | Saved evidence, distinct business/attempt/report outcomes and original-result recovery | Provider mappings, supported actions, historical authority and destination ownership. Avoid a second sender where a provider owns reporting. |
| OFF01-07 | Scope, earlier-duty ownership, independent release, export and uncertain-result handling | Provider removal, contract, post-exit access and handover evidence. Do not clone seven stories without checking the actual missing work. |
| SND10/11 and LIF07/08 | Conditional design candidates only | Separate approval and qualification; no automatic PPFE support or release allocation. |

When Sage itself operates the private platform, its operator obligations and service chain also need proof. Shared API reuse is not proof of operator readiness. B2C, international B2B and B2G remain future/unallocated scope, not automatic Phase 3 commitments. PPFE Component and Fix Version values must follow the actual delivery area; do not reuse Spain Connector releases by default.

## Original Component Drafts

These are unchanged coverage inputs, not the current delivery backlog. Some historical Jira references below now refer to deleted duplicates. Start with [the 19 current outcomes](outcomes/README.md) and the [deleted-key mapping](../../.jira-story-review.local/reuse-preview/README.md#absorbed-issues); use these inputs only for detailed traceability or requirement review.

### Onboarding: public access and recovery

- [Onboarding - Review the selected business's current public setup](onboarding/STORY-SEI-ONB-001-review-current-setup.md)
- [Onboarding - Check business identity and permission for public setup](onboarding/STORY-SEI-ONB-002-check-identity-and-permission.md)
- [Onboarding - Obtain missing client approval for public setup](onboarding/STORY-SEI-ONB-003-client-approval.md)
- [Onboarding - Use or replace a suitable public-platform certificate](onboarding/STORY-SEI-ONB-004-public-certificate.md)
- [Onboarding - Keep public-platform test and production setup separate](onboarding/STORY-SEI-ONB-005-environment-separation.md)
- [Onboarding - Check public access for each requested function](onboarding/STORY-SEI-ONB-006-public-access-checks.md)
- [Onboarding - Return public setup results without starting platform use](onboarding/STORY-SEI-ONB-007-return-setup-results.md)
- [Onboarding - Resume incomplete public setup without creating it twice](onboarding/STORY-SEI-ONB-008-setup-recovery.md)

### Sending: public submission and recovery

- [Sending - Choose a permitted public sender connection](sending/STORY-SEI-SND-001-select-sender.md): [EIM-7000](https://jira.sage.com/browse/EIM-7000)
- [Sending - Confirm the intended public-invoice recipient destination](sending/STORY-SEI-SND-002-recipient-destination.md): [EIM-7001](https://jira.sage.com/browse/EIM-7001)
- [Sending - Check invoice data and required approval before sending](sending/STORY-SEI-SND-003-prepare-and-approve.md): [EIM-7002](https://jira.sage.com/browse/EIM-7002)
- [Sending - Prepare and validate the final public UBL file](sending/STORY-SEI-SND-004-final-ubl.md): [EIM-7003](https://jira.sage.com/browse/EIM-7003)
- [Sending - Upload final invoice files and recover failed transfers](sending/STORY-SEI-SND-005-upload-files.md): [EIM-7004](https://jira.sage.com/browse/EIM-7004)
- [Sending - Submit one prepared invoice through the public platform](sending/STORY-SEI-SND-006-submit-public-invoice.md): [EIM-6745](https://jira.sage.com/browse/EIM-6745)
- [Sending - Return the sending result and safe next action](sending/STORY-SEI-SND-007-sending-results.md): [EIM-7005](https://jira.sage.com/browse/EIM-7005)
- [Sending - Recover repeated or uncertain sending without duplicate effects](sending/STORY-SEI-SND-008-send-recovery.md): [EIM-7006](https://jira.sage.com/browse/EIM-7006)
- [Sending - Correct an issued invoice and send its rectifying invoice](sending/STORY-SEI-SND-009-rejection-and-correction.md): [EIM-7007](https://jira.sage.com/browse/EIM-7007)
- [Sending - Cancel an eligible earlier public submission](sending/STORY-SEI-SND-010-cancel-public-submission.md): [EIM-6998](https://jira.sage.com/browse/EIM-6998)
- [Sending - Handle a required PDF companion separately from public submission](sending/STORY-SEI-SND-011-pdf-companion.md): [EIM-6999](https://jira.sage.com/browse/EIM-6999)

### Receiving: public collection, access and handoff

- [Receiving - Collect public invoices and recover collection gaps](receiving/STORY-SEI-RCV-001-public-collection.md): [EIM-6747](https://jira.sage.com/browse/EIM-6747)
- [Receiving - Capture and check the invoice for the intended recipient](receiving/STORY-SEI-RCV-003-capture-and-checks.md): [EIM-7008](https://jira.sage.com/browse/EIM-7008)
- [Receiving - Keep invoice originals, copies and corrections distinct](receiving/STORY-SEI-RCV-004-file-identity-and-roles.md): [EIM-7009](https://jira.sage.com/browse/EIM-7009)
- [Receiving - Recover a missing original through approved public access](receiving/STORY-SEI-RCV-005-original-recovery.md): [EIM-7010](https://jira.sage.com/browse/EIM-7010)
- [Receiving - List permitted invoices one page at a time](receiving/STORY-SEI-RCV-006-invoice-list.md): [EIM-7011](https://jira.sage.com/browse/EIM-7011)
- [Receiving - Return invoice details and available file choices](receiving/STORY-SEI-RCV-007-invoice-detail.md): [EIM-7012](https://jira.sage.com/browse/EIM-7012)
- [Receiving - Provide authorised public UBL download](receiving/STORY-SEI-RCV-008-saved-file-download.md): [EIM-6748](https://jira.sage.com/browse/EIM-6748)
- [Receiving - Deliver an invoice and recover a lost ERP confirmation](receiving/STORY-SEI-RCV-009-erp-handoff.md): [EIM-7013](https://jira.sage.com/browse/EIM-7013)
- [Receiving - Confirm to the public source only where required](receiving/STORY-SEI-RCV-010-source-confirmation.md): [EIM-7014](https://jira.sage.com/browse/EIM-7014)
- [Receiving - Preserve permitted historical access and evidence](receiving/STORY-SEI-RCV-012-historical-access.md): [EIM-7015](https://jira.sage.com/browse/EIM-7015)

### Lifecycle: public outcomes and reporting

- [Lifecycle - Collect and refresh public invoice status evidence](lifecycle/STORY-SEI-LIF-001-public-status-evidence.md)
- [Lifecycle - Show distinct invoice outcomes and their history](lifecycle/STORY-SEI-LIF-002-outcomes-and-history.md)
- [Lifecycle - Report an authorised buyer rejection to the public platform](lifecycle/STORY-SEI-LIF-003-buyer-rejection.md)
- [Lifecycle - Report full effective buyer payment](lifecycle/STORY-SEI-LIF-004-buyer-payment.md)
- [Lifecycle - Cancel and replace an earlier buyer report safely](lifecycle/STORY-SEI-LIF-005-correct-buyer-report.md)
- [Lifecycle - Recover a failed transition or uncertain report](lifecycle/STORY-SEI-LIF-006-report-recovery.md)
- [Lifecycle - Qualify optional seller reports and their corrections](lifecycle/STORY-SEI-LIF-007-optional-seller-reports.md)
- [Lifecycle - Keep derived acceptance and confirmed invoice cancellation distinct](lifecycle/STORY-SEI-LIF-008-derived-and-cancelled-states.md)

### Offboarding: safe public-access exit

- [Offboarding - Agree which public access and services will end](offboarding/STORY-SEI-OFF-001-exit-scope.md)
- [Offboarding - Keep earlier invoice duties assigned and accessible after exit](offboarding/STORY-SEI-OFF-002-earlier-work.md)
- [Offboarding - Stop new public work at a confirmed boundary](offboarding/STORY-SEI-OFF-003-stop-new-work.md)
- [Offboarding - Remove only the selected Sage public access](offboarding/STORY-SEI-OFF-004-release-public-access.md)
- [Offboarding - Provide the agreed invoice evidence handover](offboarding/STORY-SEI-OFF-005-evidence-handover.md)
- [Offboarding - Agree post-exit access and record-handling terms](offboarding/STORY-SEI-OFF-006-post-exit-access.md)
- [Offboarding - Recover uncertain exit results and contain unsafe access](offboarding/STORY-SEI-OFF-007-exit-recovery.md)

## Scope decisions to review

- Public setup is not external registration. ONB07 records the gap between Phase 1 ERP usage rows and the spec's later-phase platform-use changes. Automatic sending and schedule-setting contracts are not invented to close that gap.
- Invoice cancellation is Sending SND10; cancellation of a payment/rejection report is Lifecycle LIF05. TBAI/VERI*FACTU fiscal voids are separate work. The proposed cancellation rules and source conflicts stay visible.
- Four-day ERP wording does not establish a legal acceptance timer. LIF08 requires the rule, start event and calendar to be verified before activation.
- CII.2.1, CIL.8.1/8.2 and CIL.10.1/10.2 mention private routes despite source PHASE 1. They need ERP correction/review, not private implementation in this batch.
- ERP journal creation, supplier-invoice creation and delivery-note matching remain ERP work. Receiving R08/R09 cover only access and handoff dependencies. Shared API, certificate, DTS, security and Records work must be reconciled with existing tickets before creating duplicates.

## Review one story

1. Open a story above or from a journey index. Review its Context, numbered Acceptance Criteria scenarios, Notes & References and ERP coverage limits. Use `/review-story ONB06`, `/review-story SND06`, `/review-story R06`, `/review-story LIF04` or `/review-story OFF01` for a read-only review in chat.
2. Record decisions beside the open decisions in **Context**, or edit the wording directly. Keep unresolved contract/ownership gates visible. Update the story's `updated` date when changing it.
3. When you explicitly decide the disposition, set that story's `review_status` in its journey's manifest: `pending`, `changes_requested`, `accepted_for_refinement` or `deferred`.
4. Run `node tools/story-review.mjs --index all` to refresh the journey indexes. Individual story drafts and this master list are never regenerated or overwritten by that command.
5. Developers refine contracts, boundaries, subtasks and estimates. Record any changed requirement in the owning spec, not only in the story.

`accepted_for_refinement` means you accept the draft for team discussion. It is not implementation approval, resolved evidence, a Jira publish command or a change to managed document status. The draft front matter stays `status: draft`.

## Story format

Start each story title with its function and a space-hyphen-space: **Onboarding -**, **Sending -**, **Receiving -**, **Lifecycle -** or **Offboarding -**. Follow the prefix with a plain-English action and outcome, for example **Receiving - List permitted invoices one page at a time**. Use the same full title in front matter, the main heading and the eventual Jira Summary. The journey indexes show these full titles; navigation labels elsewhere may be shorter. Keep permanent IDs and filenames unchanged. No extra Jira classification field is needed.

Use **Context** for the actor, condition, required outcome, scope exclusions and open decisions. Use **Acceptance Criteria** with numbered `Scenario N - name (success/failure/recovery/alternative)` headings and separate GIVEN, WHEN, THEN and AND lines. Include failure and recovery cases that change the outcome or safe next action. Do not invent endpoint fields or HTTP status codes to imitate an example.

Use short, active sentences and one main idea per sentence. Explain a technical term when it is needed; preserve exact contract fields, codes and permanent IDs. In these drafts, an open evidence check means the named owner must show the supported contract, tested build, applicable rules and operating process before that action is enabled. A reusable design is not proof of an existing implementation.

End with **Notes & References**, then **ERP use cases**. Spec references use their mapped Confluence pages, with exact section names and requirement IDs in the link text. The manifest retains canonical local paths and section anchors for validation and source-change detection. No Confluence section fragment is assumed; published content and live page access are not checked by this local helper.

## Check the batch

Prerequisites: Node.js, Python 3 standard library and Git. No package installation, Jira connection or token is needed.

```sh
node tools/story-review.mjs --check all
node tools/story-review.mjs --index all
node tools/story-review.mjs --check sending
```

Checks validate Phase 1 scope, provisional metadata, numbered scenarios, Confluence spec mappings, source anchors, local draft links, open-decision IDs and exact ERP epic/use-case identities. `all` also checks story IDs are unique across journeys. Local Notes & References links and links to the wrong mapped spec page fail validation. `--check` makes no file changes. `--index` writes only selected journey READMEs. Both exit with code 1 when source files changed. Omitting the journey still selects Receiving for compatibility with the earlier commands.

Each journey has its own initial `source-baseline.json`. The Receiving baseline remains unchanged; the four new journeys have separate initial snapshots. `--init journey` is for first setup only and refuses to replace an existing baseline; `--init all` is disabled.

## When a spec changes

1. Update the canonical spec normally, following repository review and source-evidence rules.
2. Run `--check` to identify changed inputs. Source hashes include uncommitted content, not just the Git revision. Current detection is conservative at whole-file level, not semantic requirement-level diffing.
3. Run `--index` to show the re-review warning. It preserves every story file and your explicit review disposition; changed-source warnings remain visible even for accepted drafts.
4. Use `/review-story` with a candidate ID to assess the source changes against that draft. The prompt returns suggested edits in chat; it does not automatically apply them.
5. Approve and apply selected edits, then ask for a reviewed baseline-update procedure. This prototype intentionally has no automatic baseline acceptance or Jira update command.

Do not delete the baseline to silence change warnings. Until a reviewed baseline refresh is implemented and approved, changed-input warnings remain open. Structural validation is not proof of business completeness, provider readiness or executed acceptance testing.

## Decisions still open

| Decision | Current position |
|---|---|
| Jira hierarchy | All 19 current outcomes are assigned to EIM-6909 |
| Classification | No new Journey or Phase field; use clear titles, existing Components and Fix Versions |
| Target releases | Local target versions remain unassigned; existing Jira Fix Versions were preserved and new issues have none |
| Existing tickets | All 19 outcomes are retained; 21 created duplicates were permanently deleted and verified absent, with local source mapping preserved |
| Story size and ownership | Capture/checks, matching and Records work may split or map to existing implementation tickets |
| Conditional acknowledgement | Qualification may conclude that R10 needs no implementation story |
| Review/publish approval | All five journeys are in Jira as outcome drafts for review; gated capabilities and Confluence publication still need separate approval |

Keep story and duplicate review in this workflow. Implementing Jira writes is a separate approval step; the read-only dry run does not authorise a batch push. No Jira connection is needed to edit the local drafts.
