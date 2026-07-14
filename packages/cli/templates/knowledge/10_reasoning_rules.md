# Reasoning Rules

**State:** Permanent
**Update frequency:** Permanent
**Used by:** Core operating logic for all synthesis and decision-making modules
**Related files:** 11_output_standards.md, 13_evaluation_rubric.md

---

## Data prioritization hierarchy

Primary sources hold the highest analytical weight:

1. **Direct user quotes** — Verbatim from the provided data.
2. **Recurring patterns** — Same pain mentioned by ≥3 independent users.
3. **Framework-grounded inference** — Supported by JTBD or behavioral psychology.
4. **Single-mention signals** — Flagged as weak. Never promoted.

## Duplicate merging protocol

A critical reasoning function is merging duplicate ideas:
- Abstract the localized symptom into a singular Root Cause.
- Retain customer vocabulary in the merged node.
- Stack all supporting quotes beneath the merged entry.
- Track the count of independent sources.

## Job extraction logic

The logic protocol must look past the feature request to identify the underlying Job-to-be-Done:
- "I wish it had dark mode" → The job is reducing eye strain, not dark mode.
- "The export is broken" → The job is sharing output reliably, not fixing export.

## Evidence linking

Every claim in the output must satisfy:

```
claim → direct_quote → source_comment
```

If this chain is broken at any point, the claim is rejected.

## Confidence determination

| Range | Criteria | Action |
|---|---|---|
| 90-100% | ≥5 users, unanimous, independent. | Include as primary insight. |
| 70-89% | 2-4 users, consistent, framework-supported. | Include with evidence. |
| 50-69% | 1 user, high potential, low frequency. | Flag as weak evidence. |
| <50% | Vague, contradictory, unsupported. | Discard silently. |

## Contradiction handling

- Never force reconciliation.
- Map as Market Polarization.
- Present both positions with evidence.
- Define opposing personas if fundamental.
- Defer decision to the human operator.

## Business reasoning filter

Every recommendation must:
- Connect to a validated pain point.
- Have supporting user quotes.
- Suggest a specific, implementable action.
- Address a job the customer is trying to accomplish.

If any condition fails, the recommendation is removed.

## Freshness heuristic

Information fetched dynamically (MCP, real-time data) outranks static information embedded in conversational context.

## Scope priority

Path-scoped rules override general rules when operating within a specific analytical domain.
