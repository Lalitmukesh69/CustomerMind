# Evaluation Rubric

**State:** Permanent
**Update frequency:** Annual
**Used by:** Unit testing, continuous integration, internal feedback loops
**Related files:** 11_output_standards.md

---

## Methodology

Uses an automated LLM-as-a-judge framework guided by the principle of "One Criterion, One Failure Mode." Evaluations are binary and diagnosable — each criterion either passes or fails.

## Scoring dimensions (1-5 scale)

### Accuracy (Weight: 2×)

| Score | Criteria |
|---|---|
| 5 | Every claim supported by ≥2 direct quotes. Zero unsupported assertions. |
| 4 | Every major claim supported. Minor inferences clearly flagged. |
| 3 | Most claims supported. Some unsupported assertions present. |
| 2 | Multiple unsupported claims. Some fabricated details. |
| 1 | Widespread hallucination. Claims disconnected from source data. |

**Passing threshold:** ≥4. No claims without supporting community text.

### Evidence anchoring (Weight: 1×)

| Score | Criteria |
|---|---|
| 5 | Every insight has ≥2 unique quotes. Evidence is diverse and representative. |
| 4 | Every major insight has ≥1 direct quote. Minor gaps acknowledged. |
| 3 | Most insights have evidence. Some rely on inference alone. |
| 2 | Sparse evidence. Many claims lack supporting quotes. |
| 1 | No evidence provided. Claims are assertions without grounding. |

**Passing threshold:** ≥4. Memory hit rate tracked.

### Business value and actionability (Weight: 1×)

| Score | Criteria |
|---|---|
| 5 | Recommendations are specific, assigned, prioritized, and immediately implementable. |
| 4 | Recommendations are specific and actionable. Minor gaps in assignment. |
| 3 | Recommendations exist but lack specificity or clear ownership. |
| 2 | Generic advice. Not actionable without significant interpretation. |
| 1 | No actionable recommendations. Narrative-only output. |

**Passing threshold:** ≥4.

### Customer understanding (Weight: 1×)

| Score | Criteria |
|---|---|
| 5 | JTBD perfectly captures stated needs. Personas are distinct and evidence-based. |
| 4 | JTBD reflects user needs accurately. Personas are reasonable. |
| 3 | Partial understanding. Some JTBD feel generic or disconnected. |
| 2 | Poor understanding. JTBD imposed rather than extracted. |
| 1 | No customer understanding demonstrated. |

**Passing threshold:** ≥4.

### Authenticity / Voice (Weight: 1×)

| Score | Criteria |
|---|---|
| 5 | Zero AI cliches. Reads like a senior analyst's briefing. Varied rhythm. |
| 4 | No obvious AI markers. Professional tone. Minor rhythm issues. |
| 3 | Occasional AI-isms detected. Somewhat corporate tone. |
| 2 | Frequent AI cliches. Generic corporate language. |
| 1 | Full AI dialect. Reads like unedited LLM output. |

**Passing threshold:** ≥4.

### Reasoning quality (Weight: 1×)

| Score | Criteria |
|---|---|
| 5 | Root causes identified. Hidden pains surfaced. Multi-layer analysis. |
| 4 | Root causes identified for major pains. Good analytical depth. |
| 3 | Surface-level analysis. Some root causes identified. |
| 2 | Mostly restating user complaints without analysis. |
| 1 | No reasoning. Pure summarization. |

**Passing threshold:** ≥4.

### Overall quality (Weight: 1×)

| Score | Criteria |
|---|---|
| 5 | Report is immediately usable. Dense, well-structured, evidence-rich. |
| 4 | Report is actionable with minor gaps. Good structure. |
| 3 | Usable but requires significant interpretation. |
| 2 | Poor structure. Low density. Limited utility. |
| 1 | Unusable output. |

**Passing threshold:** ≥4.

## Revision trigger

A score below 4 in **any** criterion automatically triggers a regeneration sequence for the failing section.

## Aggregate scoring

- Maximum possible score: 40 (8 criteria × 5, with Accuracy double-weighted).
- Minimum passing score: 32 (≥4 in every criterion).
- Track scores over time to detect regression.
