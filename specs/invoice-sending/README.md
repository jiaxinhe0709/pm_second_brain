# Invoice sending

[Exchange e-invoice parent card — NOTE-SEI-006](../NOTE-SEI-006-exchange-e-invoice-review.md) · [Sending child card — NOTE-SEI-002](NOTE-SEI-002-sending-questions-and-decisions.md#sending-deep-dive-agenda).

[SPEC048 — shared operational rules](../error-handling/SPEC-SEI-048-shared-error-handling-and-operational-support.md#2-common-operational-requirements) owns common classifications and diagnostics. [SPEC050 — sending-stage recovery](../error-handling/SPEC-SEI-050-invoice-sending-error-handling.md) owns investigation, recovery, SPFE interpretation and recovery acceptance. [SPEC054 — sending scenarios and ERP feedback](SPEC-SEI-054-invoice-sending-error-handling-and-troubleshooting.md) applies those rules to concrete cases and additional Ops Tooling evidence. These error-handling views are unpublished drafts. [All stage error-handling documents](../error-handling/README.md).

Review sending through three specification views and a separate API reference, following [customer onboarding and connectivity](../onboarding-and-connectivity/README.md). All four draft views are authorised for Confluence publication and are based on SPEC-SEI-007 and the supplied FR sending evidence.

| Read | Purpose | Confluence |
|---|---|---|
| [Solution Summary — SPEC-SEI-022](SPEC-SEI-022-invoice-sending-solution-summary.md) | Business outcome, scope, actors, workflow and material decisions. Start here. | [Open view](https://confluence.sage.com/pages/viewpage.action?pageId=923861395) |
| [Logical Feature Specification — SPEC-SEI-023](SPEC-SEI-023-invoice-sending-logical-feature-specification.md) | Scenarios, OUT activities, rules, failures, recovery and functional acceptance. | [Open view](https://confluence.sage.com/pages/viewpage.action?pageId=937951484) |
| [Sequence and Reuse Assessment — SPEC-SEI-024](SPEC-SEI-024-invoice-sending-sequence-and-reuse-assessment.md) | FR submission/upload/event/detail sequences, Spain public/private differences and engineering evidence gaps. | [Open view](https://confluence.sage.com/pages/viewpage.action?pageId=937951488) |
| [API Reference — SPEC-SEI-043](api-reference/SPEC-SEI-043-invoice-sending-api-reference.md) | Detailed API fields, request/response examples, field-level reuse and confirmed contract defects. | [Open view](https://confluence.sage.com/pages/viewpage.action?pageId=937965432) |
| [Questions and Decisions — NOTE-SEI-002](NOTE-SEI-002-sending-questions-and-decisions.md) | [Sending deep-dive question table](NOTE-SEI-002-sending-questions-and-decisions.md#sending-deep-dive-agenda): nine cases for the product-generated UBL delivery channel, with Excel references and open handoff, route, batch and recovery questions. [Generated question view](../../work/spain-solution-review-questions.html#sending-topic-log). | Local only; not selected for publication. |

[Local review preview](../../work/invoice-sending-review/index.html) · [FR guide evidence extract](<../../context/FR API/Sending/send-e-invoice-guide-extract.md>).

The combined predecessor is retained in [the archive](../archive/README.md). Its
linked detail remains part of this review set; its lifecycle and publication
settings are unchanged.

## Current sources

| Source | Scope |
|---|---|
| [SPEC-SEI-007 Invoice sending solution](../archive/SPEC-SEI-007-invoice-sending-solution.md) | Retained archived baseline. Contains detailed interaction/data inventories, field traceability and original acceptance links. |
| [PRD-SEI-246 Spain invoice preparation and outbound flow](../../prds/PRD-SEI-246-spain-invoice-preparation-and-outbound-flow.md) | Proposed end-to-end business flow. |
| [PRD-SEI-223 Interoperability, routing and transformation](../../prds/PRD-SEI-223-interoperability-routing-transformation.md) | Shared exchange requirements. |
| [PRD-SEI-212 Public platform invoice submission](../../prds/PRD-SEI-212-public-platform-invoice-submission-structured-review.md) | Public submission requirements. |

The folder name uses the business action. It covers the sending journey across public and private routes. Shared diagrams stay in [assets/diagrams](../../assets/diagrams/); terminology and source evidence stay in [context](../../context/).

SPEC-SEI-007 remains unchanged in Git. [The publication configuration](../../config/confluence.yml) selects SPEC-SEI-022 for stable Confluence page `923861395`, preserving its URL and history. The companions retain existing OUT meanings and add separate engineering gap/check IDs. Their Revision overviews explain the split and open decisions.

The three views are sibling pages under [UBL 2.5 Invoice Submission (Send)](https://confluence.sage.com/pages/viewpage.action?pageId=837610656). The existing sending page becomes the summary; the logical specification and sequence/reuse assessment are distinct companion views. This README remains local navigation. Lifecycle statuses and the archived predecessor are unchanged.
