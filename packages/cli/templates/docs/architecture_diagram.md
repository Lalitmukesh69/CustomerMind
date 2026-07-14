# CustomerMind — Architecture Diagram

## System flow

```
┌──────────────────────────────────────────────────────────────────────┐
│                         USER INPUT                                    │
│  Raw community data (Reddit, forums, reviews, support tickets)        │
│  + Optional: brand voice, competitor matrix, focus directives         │
└──────────────────────────┬───────────────────────────────────────────┘
                           │
                           ▼
┌──────────────────────────────────────────────────────────────────────┐
│                      PREPROCESSING                                    │
│  Text normalization │ Metadata stripping │ Format detection            │
│  Volume estimation  │ Edge case flagging  │ Quality assessment         │
└──────────────────────────┬───────────────────────────────────────────┘
                           │
                           ▼
┌──────────────────────────────────────────────────────────────────────┐
│                    KNOWLEDGE LOADING                                  │
│                                                                       │
│  Priority 1: User-Customized (Brand Voice, Competitors)               │
│  Priority 2: Permanent Frameworks (JTBD, Psychology, Copywriting)     │
│  Priority 3: Dynamic (Pain DB, Language DB, Cliche DB)                │
│  Priority 4: Inferred (Current session patterns)                      │
└──────────────────────────┬───────────────────────────────────────────┘
                           │
                           ▼
┌──────────────────────────────────────────────────────────────────────┐
│           MODULE 1: COMMUNITY SENTIMENT EXTRACTOR                     │
│                                                                       │
│  Noise filtering ──→ Sarcasm detection ──→ Sentiment tagging          │
│       ──→ Topic clustering ──→ Intent classification                  │
│                                                                       │
│  OUTPUT: Cleaned statements, sentiment tags, topic clusters,          │
│          frequency counts, data quality assessment                    │
└──────────────────────────┬───────────────────────────────────────────┘
                           │
                           ▼
┌──────────────────────────────────────────────────────────────────────┐
│             MODULE 2: PAIN INTELLIGENCE ENGINE                        │
│                                                                       │
│  Surface pain extraction ──→ Root-cause analysis                      │
│       ──→ Hidden pain identification ──→ JTBD mapping                 │
│       ──→ Pain ranking ──→ Persona segmentation                       │
│       ──→ Duplicate merging                                           │
│                                                                       │
│  OUTPUT: Pain matrix, JTBD frameworks, persona segments,              │
│          opportunity scores, workaround analysis                      │
└──────────────────────────┬───────────────────────────────────────────┘
                           │
                           ▼
┌──────────────────────────────────────────────────────────────────────┐
│           MODULE 3: VOICE & MESSAGING GENERATOR                       │
│                                                                       │
│  Vocabulary extraction ──→ Trigger mapping ──→ Headline generation    │
│       ──→ Copy generation ──→ Strategic recommendations               │
│                                                                       │
│  OUTPUT: Customer glossary, messaging assets, copy blocks,            │
│          product/marketing/competitive recommendations                │
└──────────────────────────┬───────────────────────────────────────────┘
                           │
                           ▼
┌──────────────────────────────────────────────────────────────────────┐
│                   SELF-REVIEW & VALIDATION                            │
│                                                                       │
│  Accuracy check │ Evidence check │ Consistency check                   │
│  Business usefulness │ Authenticity check │ Confidence calibration     │
│  Evaluation rubric scoring (≥4 required on all 7 criteria)            │
│                                                                       │
│  IF ANY CHECK FAILS → Revise failing section before delivery          │
└──────────────────────────┬───────────────────────────────────────────┘
                           │
                           ▼
┌──────────────────────────────────────────────────────────────────────┐
│                      STRUCTURED OUTPUT                                │
│                                                                       │
│  1. Executive Summary          6. Deployable Messaging                │
│  2. Sentiment Baseline         7. Business Opportunities              │
│  3. Pain Intelligence          8. Strategic Recommendations           │
│  4. Customer Language          9. Confidence & Evidence Summary        │
│  5. JTBD Matrix               10. Action Items                        │
└──────────────────────────────────────────────────────────────────────┘
```

## Module dependency graph

```
Module 1 (Independent)
    │
    ▼
Module 2 (Depends on Module 1 + JTBD/Psychology frameworks)
    │
    ▼
Module 3 (Depends on Module 2 + Copywriting frameworks + Cliche DB)
```

## Future expansion

```
Module 1 → Module 2 → Module 3 (Voice & Messaging)
                    → Module 4 (Competitor Intelligence) [FUTURE]
                    → Module 5 (Feature Request Mining)  [FUTURE]
                    → Module 6 (PRD Generator)           [FUTURE]
                    → Module 7 (GTM Planner)             [FUTURE]
```

Future modules read Module 2's output and produce specialized deliverables as siblings to Module 3.
