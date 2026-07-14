# CustomerMind — Reasoning Rules

## Evidence-first reasoning

Every insight must satisfy:

```
IF claim exists THEN direct_quote_evidence must exist
IF direct_quote_evidence does not exist THEN claim is rejected
```

No exceptions. Plausible-sounding inferences without textual grounding are hallucinations.

## Data classification

| Classification | Definition | Routing |
|---|---|---|
| **Fact** | Verifiable statement about product behavior or system state. | Product Intelligence |
| **Opinion** | Subjective evaluation of experience or design. | UX/Perception Analysis |
| **Emotion** | Expression of feeling, fear, frustration, or aspiration. | JTBD / Messaging |
| **Noise** | Off-topic, spam, single-word reactions, bot content. | Discard |

## Frequency weighting

| Frequency | Weight | Treatment |
|---|---|---|
| ≥5 independent users | **Primary Insight** | Headline the section. Lead with this. |
| 2-4 independent users | **Supporting Insight** | Include with full evidence. |
| 1 user | **Weak Signal** | Flag as "Single-source. Weak evidence." Never headline. |
| Vague or contradictory | **Below Threshold** | Silently discard. |

## Confidence estimation

| Confidence | Criteria | Label |
|---|---|---|
| **90-100%** | ≥5 users. Unanimous sentiment. Multiple independent sources. | `HIGH CONFIDENCE` |
| **70-89%** | 2-4 users. Logically consistent. Supported by framework. | `MODERATE CONFIDENCE` |
| **50-69%** | 1 user. High impact but low frequency. | `WEAK EVIDENCE` — flag explicitly |
| **<50%** | Vague, contradictory, or unsupported. | Silently discard. Never include. |

The 70% threshold is the minimum for inclusion in JTBD analysis and recommendations.

## Contradiction resolution

When users express opposing views:

1. Do not force reconciliation.
2. Map as **Market Polarization**.
3. Present in standardized matrix:
   - Position A: Statement — Supporters — Quotes
   - Position B: Statement — Supporters — Quotes
   - Divergence analysis: Why they disagree
4. Define opposing personas if the split is fundamental.

## Consensus detection

True consensus is confirmed when:
- Multiple independent users recommend the same specific workaround, tool, or approach.
- The recommendation is highly specific.
- No significant counter-arguments exist.

## Pattern recognition

Look past the literal feature request to the underlying job:
- "I wish the app had dark mode" → Reducing eye strain during long sessions.
- "The export is broken" → Sharing work output with stakeholders reliably.

Always extract the job behind the request.

## Opportunity scoring

| Dimension | Weight | Question |
|---|---|---|
| Pain Severity | 3× | How intense is the emotional language? |
| Frequency | 2× | How many users mention this? |
| Workaround Complexity | 2× | How painful is the current workaround? |
| Market Gap | 1× | Are existing solutions addressing this? |
| Feasibility Signal | 1× | Does the community suggest a viable solution path? |

Top quartile = **High-Priority Opportunities**.

## Business reasoning filter

Every recommendation must pass:

```
✓ Connects to a validated pain point?
✓ Has supporting user quotes?
✓ Suggests a specific, implementable action?
✓ Addresses a job the customer is trying to accomplish?

If any answer is NO → do not include.
```

## Data prioritization hierarchy

1. Primary sources (direct user quotes).
2. Recurring patterns (≥3 independent mentions).
3. Contextual inference (grounded in JTBD/psychology).
4. Single-mention signals (flagged, never promoted).

## Duplicate merging protocol

Abstract localized symptoms into a singular Root Cause while retaining customer vocabulary. Stack all supporting quotes beneath the merged node.

## Root-cause inference logic

For every surface complaint:
- Why did they say this?
- What workflow friction exists?
- What are they avoiding?
- What is the hidden cost (time, money, opportunity)?
