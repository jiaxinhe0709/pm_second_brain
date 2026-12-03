# Phase 1 outcome stories

**Local review in progress.** Context and API-scenario revisions in this folder are not approved for Jira publication. Jira remains unchanged during this review; issue links identify the existing stories, not confirmation that their descriptions match these drafts.

**Current delivery review: 19 outcome stories under EIM-6909.** Review these stories instead of implementing the 44 historical component drafts separately.

**Product input scope:** the existing ERP case references come from the Sage 50/200 workbook. The [Sage Active input comparison](../product-input-comparison.html) records the separate plan supplied on 3 December 2026, including batch sending, Notification Service integration, UBL 2.5 generation/import and archiving expectations. These are shared-platform story candidates, not a verified Sage Active backlog. Keep product references separate and reconcile conflicting rules in their owning spec.

**Revised Sending drafts:** [read the core and batch stories together](../sending-story-set.html). STORY-SEI-SND-013 now has ten scenarios and retains the complete submission/result/recovery outcome. [STORY-SEI-SND-017 — Sage Active batch sending](../candidates/STORY-SEI-SND-017-send-a-sage-active-invoice-batch.md) has six scenarios and remains an additional local candidate. [The template](../../../schema/STORY_TEMPLATE.md) separates context, technical acceptance, dependencies and product coverage. The new candidate does not change the 19-issue Jira mapping.

All retained issues were verified as New. All 19 Jira summaries now match the outcome titles after the separately approved Summary-only alignment. This is draft-for-review scope, not implementation approval. Descriptions, statuses, releases, Components, owners and other checked fields were unchanged by the naming update.

Permanent IDs, component acceptance coverage and open gates are retained. The revised core Sending story consolidates 26 earlier review items into ten scenarios and three explicit dependencies; its source ownership ledger is in the local review configuration. Other scenario numbering is unchanged. These are local drafts, not an approved Jira change or proof of implementation. Original component drafts remain unchanged for comparison.

The earlier Context-only update was published before this local review. The current drafts go further: Onboarding states the NIF, authority and valid-certificate prerequisites, and scenarios now distinguish documented API behaviour from business controls and missing contracts. These new revisions have not been pushed to Jira.

## Review Guide

- **API contract:** Check the named caller, operation, required input and observable response against the pinned API. This is contract evidence, not proof of deployment.
- **Business control:** Check the rule and safe next action. Do not read it as an existing endpoint or a new HTTP response.
- **Contract gap:** The request, response, event mapping or supporting capability still needs agreement. The story is not ready for API implementation on that point.

The new template records contract design questions under **Dependencies and open decisions**. Older drafts still use Contract gap scenario labels until they are refined. A count above ten prompts a review of the outcome boundary, repetition and test-data variations; it does not automatically require another story.

Start with [Onboarding - Establish public-platform setup](STORY-SEI-ONB-009-establish-public-platform-setup.md), then review the other stories in journey order below. Use the local story links; Jira still contains the last approved wording. Titles, permanent IDs, story counts, statuses and Confluence publication settings are unchanged.

API request examples assume the required authentication, path identifiers and headers. Documented JSON request bodies use application/vnd.api+json, and Idempotency-Key is required where the selected operation states it. Endpoint-specific limits and open decisions are listed in each story's Notes & References.

## Onboarding

| Outcome | Jira | Coverage inputs |
|---|---|---|
| [Onboarding - Establish public-platform setup](STORY-SEI-ONB-009-establish-public-platform-setup.md) | [EIM-6744](https://jira.sage.com/browse/EIM-6744) | [STORY-SEI-ONB-001](../onboarding/STORY-SEI-ONB-001-review-current-setup.md), [STORY-SEI-ONB-002](../onboarding/STORY-SEI-ONB-002-check-identity-and-permission.md), [STORY-SEI-ONB-005](../onboarding/STORY-SEI-ONB-005-environment-separation.md), [STORY-SEI-ONB-006](../onboarding/STORY-SEI-ONB-006-public-access-checks.md), [STORY-SEI-ONB-007](../onboarding/STORY-SEI-ONB-007-return-setup-results.md), [STORY-SEI-ONB-008](../onboarding/STORY-SEI-ONB-008-setup-recovery.md) |
| [Onboarding - Obtain required client approval](STORY-SEI-ONB-010-obtain-required-client-approval.md) | [EIM-7018](https://jira.sage.com/browse/EIM-7018) | [STORY-SEI-ONB-003](../onboarding/STORY-SEI-ONB-003-client-approval.md) |
| [Onboarding - Use or replace a suitable public-platform certificate](STORY-SEI-ONB-011-use-or-replace-a-suitable-public-platform-certificate.md) | [EIM-6746](https://jira.sage.com/browse/EIM-6746) | [STORY-SEI-ONB-004](../onboarding/STORY-SEI-ONB-004-public-certificate.md) |

## Sending

| Outcome | Jira | Coverage inputs |
|---|---|---|
| [Sending - Prepare an invoice for public submission](STORY-SEI-SND-012-prepare-an-invoice-for-public-submission.md) | [EIM-7002](https://jira.sage.com/browse/EIM-7002) | [STORY-SEI-SND-001](../sending/STORY-SEI-SND-001-select-sender.md), [STORY-SEI-SND-002](../sending/STORY-SEI-SND-002-recipient-destination.md), [STORY-SEI-SND-003](../sending/STORY-SEI-SND-003-prepare-and-approve.md), [STORY-SEI-SND-004](../sending/STORY-SEI-SND-004-final-ubl.md) |
| [Sending - Submit an invoice and return a reliable result](STORY-SEI-SND-013-submit-an-invoice-and-return-a-reliable-result.md) | [EIM-6745](https://jira.sage.com/browse/EIM-6745) | [STORY-SEI-SND-005](../sending/STORY-SEI-SND-005-upload-files.md), [STORY-SEI-SND-006](../sending/STORY-SEI-SND-006-submit-public-invoice.md), [STORY-SEI-SND-007](../sending/STORY-SEI-SND-007-sending-results.md), [STORY-SEI-SND-008](../sending/STORY-SEI-SND-008-send-recovery.md) |
| [Sending - Correct an issued invoice](STORY-SEI-SND-014-correct-an-issued-invoice.md) | [EIM-7007](https://jira.sage.com/browse/EIM-7007) | [STORY-SEI-SND-009](../sending/STORY-SEI-SND-009-rejection-and-correction.md) |
| [Sending - Cancel an eligible public submission](STORY-SEI-SND-015-cancel-an-eligible-public-submission.md) | [EIM-6998](https://jira.sage.com/browse/EIM-6998) | [STORY-SEI-SND-010](../sending/STORY-SEI-SND-010-cancel-public-submission.md) |
| [Sending - Handle a required PDF companion](STORY-SEI-SND-016-handle-a-required-pdf-companion.md) | [EIM-6999](https://jira.sage.com/browse/EIM-6999) | [STORY-SEI-SND-011](../sending/STORY-SEI-SND-011-pdf-companion.md) |

## Receiving

| Outcome | Jira | Coverage inputs |
|---|---|---|
| [Receiving - Collect and capture valid public invoices](STORY-SEI-RCV-013-collect-and-capture-valid-public-invoices.md) | [EIM-6747](https://jira.sage.com/browse/EIM-6747) | [STORY-SEI-RCV-001](../receiving/STORY-SEI-RCV-001-public-collection.md), [STORY-SEI-RCV-003](../receiving/STORY-SEI-RCV-003-capture-and-checks.md), [STORY-SEI-RCV-004](../receiving/STORY-SEI-RCV-004-file-identity-and-roles.md), [STORY-SEI-RCV-005](../receiving/STORY-SEI-RCV-005-original-recovery.md) |
| [Receiving - Find, inspect and download received invoices](STORY-SEI-RCV-014-find-inspect-and-download-received-invoices.md) | [EIM-6748](https://jira.sage.com/browse/EIM-6748) | [STORY-SEI-RCV-006](../receiving/STORY-SEI-RCV-006-invoice-list.md), [STORY-SEI-RCV-007](../receiving/STORY-SEI-RCV-007-invoice-detail.md), [STORY-SEI-RCV-008](../receiving/STORY-SEI-RCV-008-saved-file-download.md) |
| [Receiving - Deliver an invoice to ERP reliably](STORY-SEI-RCV-015-deliver-an-invoice-to-erp-reliably.md) | [EIM-7013](https://jira.sage.com/browse/EIM-7013) | [STORY-SEI-RCV-009](../receiving/STORY-SEI-RCV-009-erp-handoff.md), [STORY-SEI-RCV-010](../receiving/STORY-SEI-RCV-010-source-confirmation.md) |
| [Receiving - Preserve permitted historical invoice access](STORY-SEI-RCV-016-preserve-permitted-historical-invoice-access.md) | [EIM-7015](https://jira.sage.com/browse/EIM-7015) | [STORY-SEI-RCV-012](../receiving/STORY-SEI-RCV-012-historical-access.md) |

## Lifecycle

| Outcome | Jira | Coverage inputs |
|---|---|---|
| [Lifecycle - Retrieve invoice status and history](STORY-SEI-LIF-009-retrieve-invoice-status-and-history.md) | [EIM-6758](https://jira.sage.com/browse/EIM-6758) | [STORY-SEI-LIF-001](../lifecycle/STORY-SEI-LIF-001-public-status-evidence.md), [STORY-SEI-LIF-002](../lifecycle/STORY-SEI-LIF-002-outcomes-and-history.md), [STORY-SEI-LIF-008](../lifecycle/STORY-SEI-LIF-008-derived-and-cancelled-states.md) |
| [Lifecycle - Report an authorised buyer rejection](STORY-SEI-LIF-010-report-an-authorised-buyer-rejection.md) | [EIM-6749](https://jira.sage.com/browse/EIM-6749) | [STORY-SEI-LIF-003](../lifecycle/STORY-SEI-LIF-003-buyer-rejection.md), [STORY-SEI-LIF-006](../lifecycle/STORY-SEI-LIF-006-report-recovery.md) |
| [Lifecycle - Report full effective buyer payment](STORY-SEI-LIF-011-report-full-effective-buyer-payment.md) | [EIM-7029](https://jira.sage.com/browse/EIM-7029) | [STORY-SEI-LIF-004](../lifecycle/STORY-SEI-LIF-004-buyer-payment.md) |
| [Lifecycle - Cancel or replace an earlier buyer report](STORY-SEI-LIF-012-cancel-or-replace-an-earlier-buyer-report.md) | [EIM-7030](https://jira.sage.com/browse/EIM-7030) | [STORY-SEI-LIF-005](../lifecycle/STORY-SEI-LIF-005-correct-buyer-report.md) |

## Offboarding

| Outcome | Jira | Coverage inputs |
|---|---|---|
| [Offboarding - Agree exit scope and earlier invoice duties](STORY-SEI-OFF-008-agree-exit-scope-and-earlier-invoice-duties.md) | [EIM-7022](https://jira.sage.com/browse/EIM-7022) | [STORY-SEI-OFF-001](../offboarding/STORY-SEI-OFF-001-exit-scope.md), [STORY-SEI-OFF-002](../offboarding/STORY-SEI-OFF-002-earlier-work.md) |
| [Offboarding - End selected public access safely](STORY-SEI-OFF-009-end-selected-public-access-safely.md) | [EIM-7025](https://jira.sage.com/browse/EIM-7025) | [STORY-SEI-OFF-003](../offboarding/STORY-SEI-OFF-003-stop-new-work.md), [STORY-SEI-OFF-004](../offboarding/STORY-SEI-OFF-004-release-public-access.md), [STORY-SEI-OFF-007](../offboarding/STORY-SEI-OFF-007-exit-recovery.md) |
| [Offboarding - Hand over evidence and agree post-exit access](STORY-SEI-OFF-010-hand-over-evidence-and-agree-post-exit-access.md) | [EIM-7026](https://jira.sage.com/browse/EIM-7026) | [STORY-SEI-OFF-005](../offboarding/STORY-SEI-OFF-005-evidence-handover.md), [STORY-SEI-OFF-006](../offboarding/STORY-SEI-OFF-006-post-exit-access.md) |

## Deferred Candidate

[Optional seller reporting](../lifecycle/STORY-SEI-LIF-007-optional-seller-reports.md) remains a local qualification candidate. It is not a fifth committed Lifecycle delivery story.

## Consolidation Record

[Verified Jira mapping and duplicate dispositions](../../../.jira-story-review.local/reuse-preview/README.md). The original journey indexes and earlier receipts are historical. The source grouping is in [the consolidation manifest](../../../config/jira-outcome-consolidation.json).
