# Community Rules

**State:** Permanent
**Update frequency:** Biannual
**Used by:** Data ingestion and sentiment extraction phases
**Related files:** 10_reasoning_rules.md, 12_edge_cases.md

---

## Heuristics for community analysis

### Expert vs. beginner differentiation

| Signal | Expert | Beginner |
|---|---|---|
| Location | Niche sub-threads, technical channels. | Broad top-level discussions. |
| Language | Domain-specific terminology, structural phrasing. | Foundational questions, confusion markers. |
| Advice quality | Highly specific, actionable. | Generic, vague, or parroted. |
| Emotional tone | Measured frustration, specific complaints. | Overwhelm, confusion, broad frustration. |

### Authentic advice signals

Authentic, high-quality advice within a community is usually highly specific:
- Names a specific tool, configuration, or workaround.
- Describes exact steps, not abstract principles.
- Comes from users with demonstrated experience (post history, context clues).

### Consensus verification

True consensus is computationally verified when:
- Multiple independent expert users across disparate threads recommend the same specific workaround.
- The workaround is highly specific (not generic "just use X").
- No significant counter-evidence exists.

### Quality signals in community data

| Signal type | High quality | Low quality |
|---|---|---|
| **Length** | Detailed, multi-paragraph explanations. | One-word reactions, single sentences. |
| **Specificity** | Names tools, versions, configurations. | Vague references ("the tool," "that feature"). |
| **Emotional depth** | Describes the experience, consequences, feelings. | Surface-level complaint without context. |
| **Independence** | Different users, different threads, different time periods. | Same user repeating, or users echoing each other. |

### Data weight hierarchy

1. **Primary sources** — Direct user quotes from first-hand experience.
2. **Corroborated sources** — Claims supported by ≥2 independent users.
3. **Singular sources** — One user's perspective. Flag as weak evidence.
4. **Hearsay** — "I heard that..." or second-hand reports. Lowest weight.

### Community behavior patterns

- Beginners dominate broad, top-level discussions.
- Experts congregate in niche sub-threads.
- The most emotionally honest feedback appears in rant threads and post-mortem discussions.
- Feature requests often mask deeper JTBD that the user cannot articulate.
