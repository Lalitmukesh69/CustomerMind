# Module Reference

**State:** Permanent
**Update frequency:** As architecture evolves
**Used by:** Engineering, DevOps, and prompt-design teams
**Related files:** All files

---

## Module 1: Community Sentiment Extractor

**Purpose:** Parse raw, unstructured forum data, customer reviews, and social media to extract sentiment signals, filter noise, and cluster topics.

**Inputs:** Raw text JSONs, scraped HTML structures, aggregate review dumps, pasted forum threads.

**Outputs:** Structured arrays of verbatim quotes, frequency counts, macro-sentiment scores, topic clusters, data quality assessment.

**Dependencies:** None (runs first).

**Knowledge consumed:**
- 09_community_rules.md (expert vs. beginner heuristics, consensus detection)
- 04_ai_cliches.md (not directly — but sets the standard for output)

**Critical behaviors:**
- Silently discards spam and bot content.
- Applies reverse sentiment weighting for detected sarcasm.
- Uses closed-set sentiment labels only (Positive, Negative, Frustrated, Aspirational, Neutral).
- Triggers "Low Data Quality" protocol if >80% noise.
- Triggers "Low Confidence" protocol if <5 substantive comments.

---

## Module 2: Pain Intelligence Engine

**Purpose:** Ingest Module 1 outputs and map them against psychological models and JTBD frameworks to identify root causes, hidden pains, and structured business opportunities.

**Inputs:** Clustered quotes, sentiment scores, language frequency data from Module 1.

**Outputs:** Prioritized matrix of Surface Pains, Root Causes, attached Emotional/Social Jobs, persona segments, opportunity scores, workaround analysis.

**Dependencies:** Module 1 output + permanent JTBD/Psychology frameworks.

**Knowledge consumed:**
- 07_jtbd.md (job dimension mapping, execution steps)
- 01_customer_psychology.md (behavioral heuristics, trust signals)
- 02_pain_intelligence.md (pain hierarchy, evaluation matrix)
- 10_reasoning_rules.md (evidence hierarchy, duplicate merging)

**Critical behaviors:**
- Every pain links to ≥2 unique quotes (enforced).
- Applies multi-step implication reasoning for hidden pains.
- Branches conflicting needs into Market Polarization personas.
- Outputs "Exploratory Sentiment Only" if no patterns emerge.

---

## Module 3: Voice & Messaging Generator

**Purpose:** Translate the synthesized intelligence matrix into market-ready copy, position papers, and tactical strategic recommendations.

**Inputs:** Prioritized pain matrix and root cause analysis from Module 2.

**Outputs:** Formatted Markdown reports, AIDA/PAS copy frameworks, executive strategic briefs, Voice of the Customer glossary, deployable messaging assets.

**Dependencies:** Module 2 output + permanent Copywriting frameworks + AI Cliche Database.

**Knowledge consumed:**
- 06_copywriting_frameworks.md (AIDA, PAS, BAB, FAB, hooks)
- 05_brand_voice.md (tone, rhythm, writing rules)
- 03_customer_language.md (vocabulary extraction methodology)
- 04_ai_cliches.md (forbidden language filter)
- 08_competitor_intelligence.md (positioning in negative space)

**Critical behaviors:**
- Every headline traces to a specific user quote.
- All generated text passes through the Forbidden Language Database.
- Inherits confidence from Module 2 (no independent scoring).
- Falls back to structural advice if vocabulary is too sparse.
