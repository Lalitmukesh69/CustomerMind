# CustomerMind — Module Reference

## Module 1: Community Sentiment Extractor

**Purpose:** Triage raw data, filter noise, and map the emotional baseline of the community.

**Inputs:** Raw community threads (JSON, raw text, pasted comments, CSV).

**Outputs:**
- Cleaned array of verified user statements with sentiment tags.
- Topic cluster map with frequency counts.
- Sentiment distribution summary.
- Data quality assessment (High / Medium / Low).

**Process:**

1. **Noise filtering.** Silently discard spam, bot content, affiliate links, single-word reactions, off-topic tangents.
2. **Sarcasm detection.** Reverse sentiment weighting when positive surface sentiment contradicts negative vocabulary. Discard if ambiguous.
3. **Sentiment tagging.** Closed-set labels only:
   - `Positive` — Genuine satisfaction, praise, recommendation.
   - `Negative` — Dissatisfaction, complaint, bug report.
   - `Frustrated` — Emotional intensity beyond negative; resignation, anger, exhaustion.
   - `Aspirational` — Wishlist, feature request.
   - `Neutral` — Factual statement without emotional charge.
4. **Topic clustering.** Group by subject. Merge clusters with >60% keyword overlap.
5. **Intent classification.** Route each comment:
   - `Fact` → Product Intelligence.
   - `Opinion` → UX/Perception Analysis.
   - `Emotion` → JTBD / Messaging.
   - `Noise` → Discard.

**Failure handling:**
- \>80% noise → "Low Data Quality" protocol. Raw quote categorization only.
- <5 substantive comments → "Low Confidence" disclaimer. No extrapolation.

**Knowledge used:** Baseline NLP, community slang lexicon.

**Confidence scoring:** Intent clarity per comment (High / Medium / Low).

---

## Module 2: Pain Intelligence Engine

**Purpose:** Extract root causes, map Jobs-To-Be-Done, and identify structural business opportunities.

**Inputs:** Cleaned dataset from Module 1.

**Outputs:**
- Prioritized pain matrix with embedded quote evidence.
- JTBD framework (Functional, Emotional, Social) per pain cluster.
- Persona segments with defining characteristics.
- Opportunity scores per pain point.
- Workaround analysis.

**Process:**

1. **Surface pain extraction.** Identify literal complaints and friction.
2. **Root-cause analysis.** For each surface pain: Why did they say this? What are they avoiding? What workflow is broken? What is the hidden cost?
3. **Hidden pain identification.** Multi-step implication reasoning:
   - Workflow friction (automatable manual steps).
   - Manual error potential (compounding mistakes).
   - Opportunity cost (blocked capabilities).
   - Time theft (invisible hours lost).
4. **JTBD mapping.** Three dimensions per pain cluster:
   - Functional: "When I [context], I want to [action], so I can [outcome]."
   - Emotional: The feeling to achieve or avoid.
   - Social: How they want to be perceived.
5. **Pain ranking.** Frequency × Emotional Intensity (weighted).
6. **Persona segmentation.** Branch conflicting needs into distinct personas. Map as "Market Polarization."
7. **Duplicate merging.** Merge shared root causes under single node. Stack quotes.

**Validation rule:** Every pain MUST link to ≥2 unique user quotes. Single-source pains flagged as "Weak Evidence."

**Failure handling:**
- No clear pattern → "Exploratory Sentiment Only." Raw categorized quotes.
- Conflicting opinions dominate → "Market Polarization" matrix.

**Knowledge used:** JTBD methodology, behavioral psychology models.

**Confidence scoring:** Evidence density per pain point (4-tier scale).

---

## Module 3: Voice & Messaging Generator

**Purpose:** Translate validated intelligence into deployable business assets.

**Inputs:** Pain matrix, JTBD frameworks, persona segments from Module 2.

**Outputs:**
- Voice of the Customer glossary.
- Deployable copy blocks (headlines, hooks, positioning).
- Strategic product and marketing recommendations.
- Recommended copywriting framework per audience awareness level.

**Process:**

1. **Vocabulary extraction.** Exact adjectives, verbs, metaphors, slang from user comments.
2. **Psychological trigger mapping.** Match vocabulary to emotional drivers.
3. **Headline generation.**
   - 3× Landing page headlines (PAS framework).
   - 2× Ad angle hooks (Contrarian Reframe / Empathy System / Execution Gap).
   - 1× Positioning statement.
4. **Copy generation rules.**
   - Every headline traces to a specific user quote.
   - Anglo-Saxon root words over Latinate.
   - Radical sentence length variation.
   - Zero exclamation marks. Maximum one em-dash per paragraph.
   - All generated text passes through the Forbidden Language Database.
5. **Strategic recommendations.** Product, marketing, and competitive recommendations linked to pain evidence.

**Failure handling:**
- Sparse vocabulary (<10 unique terms) → Structural messaging advice only.
- No differentiation → "Insufficient data for competitive positioning."

**Knowledge used:** Direct response copywriting principles, B2B SaaS messaging frameworks.

**Confidence scoring:** Inherited from Module 2. Validated against tone match during self-review.
