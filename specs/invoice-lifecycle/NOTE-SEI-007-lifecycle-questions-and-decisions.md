---
id: NOTE-SEI-007
title: Lifecycle questions and decisions
type: note
status: draft
owner: Jiaxin He
created: 2026-12-04
updated: 2026-12-04
related:
  - NOTE-SEI-006
  - NOTE-SEI-002
  - NOTE-SEI-003
  - SPEC-SEI-029
  - SPEC-SEI-030
  - SPEC-SEI-041
confluence:
  publish: false
  page_id: ""
---

# Lifecycle questions and decisions

**Parent:** [Exchange e-invoice — NOTE-SEI-006](../NOTE-SEI-006-exchange-e-invoice-review.md). **Other child cards:** [Sending — NOTE-SEI-002](../invoice-sending/NOTE-SEI-002-sending-questions-and-decisions.md#sending-deep-dive-agenda) · [Receiving — NOTE-SEI-003](../invoice-receiving/NOTE-SEI-003-receiving-questions-and-decisions.md#receiving-deep-dive-agenda).

<a id="lifecycle-deep-dive-agenda"></a>

## Lifecycle deep dive — scenarios and questions

**Objective:** Agree the invoice decisions and payment facts in scope, the required communications, and how the customer sees current evidence and recovers failed or uncertain reporting. Apply these cases to the four routes in the parent card.

These questions do not approve actions or state mappings. [SPEC029 scenarios](SPEC-SEI-029-invoice-lifecycle-logical-feature-specification.md#2-scenarios-and-safe-next-actions) own the behaviour baseline; [SPEC030 qualification gates](SPEC-SEI-030-invoice-lifecycle-sequence-and-reuse-assessment.md#4-source-conflicts-and-qualification-gates) identify the engineering evidence needed.

| Discussion case | Business situation and question to resolve |
|---|---|
| <a id="lifecycle-card-l01"></a>L01 — Decide what the buyer can do | The buyer opens an invoice. Which acceptance, rejection and payment-related actions are in release scope? Who has authority, and what evidence is needed for each action, including a copy-only invoice? [Q14.4](../invoice-receiving/NOTE-SEI-003-receiving-questions-and-decisions.md#q14-4) owns that receiving dependency. |
| <a id="lifecycle-card-l02"></a>L02 — Record payment or collection | Buyer payment and seller collection evidence arrive at different times. Which facts and dates are recorded, who supplies them, and which communications follow? Keep payment execution and accounting with the ERP rules. |
| <a id="lifecycle-card-l03"></a>L03 — A business decision succeeds but reporting fails | One destination confirms a report; another fails or gives no result. How does the customer see the business fact and each communication result? Who recovers only the unresolved communication? |
| <a id="lifecycle-card-l04"></a>L04 — Correct an earlier report | A buyer or seller corrects a previous rejection or payment report. Which cancellation/replacement steps are supported, and how is history preserved? Keep report correction separate from invoice withdrawal and corrective-invoice sending. |
| <a id="lifecycle-card-l05"></a>L05 — Refresh late or conflicting status evidence | The ERP misses an event or platforms disagree. Which evidence can update the invoice, how is chronology preserved, and what requires investigation? Continue from [NOTE-SEI-003 R09](../invoice-receiving/NOTE-SEI-003-receiving-questions-and-decisions.md#receiving-card-r09). |
| <a id="lifecycle-card-l06"></a>L06 — Interpret acknowledgements and presumed acceptance | An exchange acknowledgement arrives, or no explicit buyer decision is recorded. Which evidence establishes technical receipt, buyer acceptance or presumed acceptance? What supports any proposed timer and its effect on cancellation? Keep payment-reporting periods separate. This carries [Samu Q6 from Jiaxin's review](../invoice-sending/NOTE-SEI-002-sending-questions-and-decisions.md#samu-q06); the review is a discussion source, not legal proof. Validate the open timer and mapping against [SPEC029's status comparison](SPEC-SEI-029-invoice-lifecycle-logical-feature-specification.md#general-status-comparison) before enabling a transition. |

Use [SPEC029 reporting restrictions](SPEC-SEI-029-invoice-lifecycle-logical-feature-specification.md#spfe-reporting-action-restrictions) to distinguish cancelling an earlier report from cancelling an invoice/submission. [NOTE-SEI-006's cancellation agenda](../NOTE-SEI-006-exchange-e-invoice-review.md#walkthrough-agenda) links to the sending-owned cancellation assessment.

**Record each answer:** Decision or remaining evidence; accountable owner; target date; affected specification or existing question ID. Owners and dates are not assigned by this draft. Keep shared receiving questions Q14.4 and Q14.6 in NOTE-SEI-003 and link to them when recording a lifecycle answer.

[The parent question index](../NOTE-SEI-006-exchange-e-invoice-review.md#question-lists) shows the three topic lists together. L01–L06 are draft discussion questions; none is recorded here as a meeting agreement.
