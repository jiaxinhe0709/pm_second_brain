---
name: review-story
description: "Review one local Phase 1 story across onboarding, sending, receiving, lifecycle or offboarding; propose plain-English changes without editing files or publishing to Jira."
argument-hint: "ONB06, SND06, R06, LIF04, OFF01 or full story ID, plus feedback"
agent: ask
---

Review one selected story from [the Phase 1 master list and local workflow](../../work/story-review/README.md). Follow [document rules](../../schema/DOCUMENT_RULES.md).

Select the owning manifest by candidate prefix or full story ID: [ONB, Onboarding](../../work/story-review/onboarding/manifest.json); [SND, Sending](../../work/story-review/sending/manifest.json); [R or RCV, Receiving](../../work/story-review/receiving/manifest.json); [LIF, Lifecycle](../../work/story-review/lifecycle/manifest.json); [OFF, Offboarding](../../work/story-review/offboarding/manifest.json). Read only that manifest and the selected draft before following its references. Do not load all journeys for one story review.

If the user did not identify a story, ask which candidate they want to review. Do not review or regenerate the entire batch by default.

Read the pinned [API contract baseline](../../work/story-review/api-contract-baseline.json) for the applicable contract links and limits. Frame the story around its caller, operation or actual trigger, required input, observable result and separate failure/recovery cases. Include exact endpoints, fields and HTTP codes only where the selected contract establishes them. Keep missing Spain action bindings and unsupported operations explicit; do not copy France SIREN rules, error codes, status UUIDs or retry windows as Spain defaults.

For a reused Jira target, consult [the authored-description mapping](../../work/story-review/jira-descriptions/manifest.json) and review that target's coherent description. Do not concatenate the source stories' Context and acceptance sections or insert release-planning boilerplate into Context. Keep Correct invoice distinct from technical resend: an issued fiscal correction starts a separately numbered rectifying invoice through normal sending, not an invented correctInvoice endpoint.

Read the selected story, its referenced spec sections, relevant qualification gates and mapped rows in the ERP CSV selected by `erp_source` in the manifest. The current [ERP input](../../outputs/erp-domain-services-b814540b/erp-use-cases-concise-domain-service-mapping.csv) is an output CSV preserved from the prior mapping work. Resolve MCS IDs using the epic as well as the use-case ID. Use current files, not chat memory. Read only nearby source content needed for the selected behaviour. Apply the repository's Spain evidence procedure before making external public-contract claims.

Return in chat:

1. Blocking contradictions, missing evidence and ownership/release questions.
2. Proposed plain-English changes in the selected story's format: Context and numbered Acceptance Criteria scenarios with separate GIVEN, WHEN, THEN and AND lines. Keep the title prefix Onboarding -, Sending -, Receiving -, Lifecycle - or Offboarding -, matching the selected group. Front-matter title and main heading must match. Use short active sentences, explain necessary terms and preserve exact fields/codes/IDs. Keep scope boundaries and open decisions in Context.
3. Notes & References with the associated spec's mapped Confluence page links, exact section names and requirement IDs, followed by ERP use cases including missing/partial coverage. Resolve spec content through the canonical local paths in the manifest; do not replace the story's published links with local file links or invent Confluence section fragments.
4. A recommendation: keep pending, request changes, accept for refinement or defer.

Keep Phase 1 applicability separate from suggested connector release and actual target version. Do not assign a version, Jira epic, endpoint, HTTP code, developer estimate or implementation boundary without supporting evidence. Existing implementation or contract qualification may replace an implementation story with a dependency or spike.

The current proposal keeps EIM-6909 as the SPFE delivery epic, retains Component Spain Connector and uses Fix Version for agreed connector releases. Do not propose extra Journey or Phase fields; the five folders are local review groups. The sample app remains separate. These are review proposals, not permission to move issues or create journey epics. Read the master list's detailed mapping, dependency limits and existing-ticket comparisons before suggesting Jira work. Later private-platform stories extend qualified shared behaviour; they do not duplicate or reparent completed SPFE stories.

Specs own required behaviour; the draft is a delivery proposal. Distinguish ERP accounting/UI work from Domain Service outcomes and keep Lifecycle, Onboarding and Offboarding dependencies with their owners. Preserve original/copy, technical receipt, ERP receipt and buyer acceptance distinctions.

Do not edit files, change review/document status, refresh source baselines, create tickets, use a PAT or call Jira/Confluence. The user is reviewing the structure and will explicitly select any changes to apply.