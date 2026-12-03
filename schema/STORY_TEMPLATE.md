# Delivery story template

Use one story for one outcome that the delivery team can demonstrate. Write the
context in plain English. Use technical language in acceptance criteria where it
defines a request, event, condition or observable result.

Aim for 5–10 scenarios. Above 10, review the boundary, repeated checks and test-data
variations. Split only where there are distinct useful outcomes or delivery
boundaries. Keep normal failures and recovery with their owning outcome. Do not
split a story into UI, API and storage tasks to reduce its scenario count.

Use a Scenario Outline or an examples table for variations of the same operation
and rule. Different missing fields are usually test cases. Different business
actions are usually separate scenarios. Do not combine unrelated behaviour into
one scenario to meet the target.

```markdown
---
id: STORY-SEI-<area>-<next available number>
title: <Journey> - <Action and observable outcome>
type: story-draft
status: draft
owner: <owner>
created: <YYYY-MM-DD>
updated: <YYYY-MM-DD>
related:
  - <existing source or dependent document ID>
confluence:
  publish: false
  page_id: ""
---

# <Journey> - <Action and observable outcome>

## Context

<Who needs to achieve what, and why? Explain the successful outcome in one or
two short paragraphs. State a necessary boundary without listing implementation
steps. Avoid field names, HTTP codes and unexplained technical terms here.>

## Acceptance Criteria

### Scenario 1 - [API contract or Business control] <Observable behaviour>

GIVEN <named caller/actor, relevant authority, current state and required inputs>
WHEN <the actor calls an established operation or performs the specified action>
THEN <the exact observable result at the required evidence level>
AND <the retained result or safe next action where relevant>.

<Add meaningful success, alternative, failure and recovery scenarios. For API
checks, name the caller, method/path, required fields/headers and documented
response. For business controls, specify the result without inventing an API
field, endpoint or error code. Use an examples table for comparable variations.>

## Dependencies and open decisions

<Link the owning prerequisite or shared rule. State what is missing, who must
resolve it, what evidence is needed and which behaviour is blocked. Contract
design questions belong here, rather than in WHEN-the-design-is-agreed scenarios.
Mark proposed roles as unconfirmed. Distinguish contract evidence from deployment.>

| Decision or dependency | Evidence needed / blocked behaviour | Role to confirm |
|---|---|---|
| <existing gate ID or linked decision> | <specific gap and consequence> | <role> |

## References and product coverage

| Source / product | Behaviour supported | Coverage limit |
|---|---|---|
| <canonical spec link, exact requirement/acceptance IDs> | <required outcome> | <proposed rule or unresolved binding> |
| <original contract link, version/commit and element> | <exact API behaviour> | <implementation limits> |
| Sage 50/200 — <epic and workbook case IDs> | <applicable slice> | <local ERP work or partial coverage> |
| Sage Active — <supplied plan item / verified ticket reference> | <applicable slice> | <reported release and unresolved contract> |
```

Use exact source IDs and current repository rules. Keep permanent story IDs and
existing publication metadata. New stories start as local drafts. Product V1/V2,
Domain Services phases and delivery dates are separate facts. A product-specific
policy must not silently become a shared-platform or other-country default.

Before handoff, check the main outcome, failures, recovery, duplicate prevention,
authority, source traceability and open decisions. Remove repeated context and
rules already owned elsewhere. Scenario count alone does not establish effort or
implementation readiness.
