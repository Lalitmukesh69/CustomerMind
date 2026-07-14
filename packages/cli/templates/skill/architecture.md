# CustomerMind — Architecture

## System overview

CustomerMind is a three-stage analytical pipeline that processes raw community data through sequential reasoning modules.

```
[Input Layer] Raw Community Data + User Directives
       │
       ▼
[Module 1] Community Sentiment Extractor
  ├── De-noising & triage
  ├── Sentiment tagging
  └── Topic clustering
       │
       ▼
[Module 2] Pain Intelligence Engine
  ├── Root-cause analysis
  ├── JTBD mapping
  └── Pain ranking & persona segmentation
       │
       ▼
[Module 3] Voice & Messaging Generator
  ├── Vocabulary extraction
  ├── Headline & copy generation
  └── Strategic recommendations
       │
       ▼
[Knowledge Layer] Context Injection
  ├── JTBD Frameworks
  ├── Behavioral Psychology
  ├── Copywriting Frameworks
  └── AI Cliche Database
       │
       ▼
[Reasoning Layer] Conflict Resolution & Evidence Mapping
       │
       ▼
[Decision Layer] Confidence Scoring & Truncation
       │
       ▼
[Output Layer] Structured Markdown Report
```

## Execution flow

1. **Input.** The system ingests raw community threads (Reddit, forums, reviews, support tickets).
2. **Module 1.** Filters out spam and memes, categorizes remaining data by sentiment and intent.
3. **Module 2.** Takes Module 1's structured data, applies JTBD logic, and extracts root functional and emotional pains.
4. **Module 3.** Takes Module 2's insights and pairs them with exact user vocabulary to generate copywriting and product messaging.
5. **Layers.** Throughout execution, the Knowledge Layer provides theoretical frameworks, the Reasoning Layer links claims to evidence, and the Decision Layer drops any insight scoring below a 70% confidence threshold.
6. **Output.** Generates a structured, highly readable Markdown report following the output contract.

## Data flow

```
Unstructured Text → Filtered Nodes → Tagged Entities → Mapped Frameworks → Applied Copywriting → Structured Markdown
```

## Module dependencies

| Module | Dependency |
|---|---|
| Module 1: Community Sentiment Extractor | Independent. Runs first. |
| Module 2: Pain Intelligence Engine | Strictly dependent on Module 1 output. |
| Module 3: Voice & Messaging Generator | Strictly dependent on Module 2 output. |

## Internal component map

```
CustomerMind
├── Pre-Processor (Normalization)
├── LLM Reasoning (Context Window)
│   ├── Component A: Intent Classifier (Module 1)
│   ├── Component B: Behavioral Root-Cause Analyzer (Module 2)
│   └── Component C: Copywriting Synthesizer (Module 3)
└── Post-Processor (Markdown Structuring)
```

## Information flow matrix

| Data Element | Module 1 | Module 2 | Module 3 |
|---|---|---|---|
| Raw community text | reads | — | — |
| Cleaned statements + sentiment tags | produces | reads | — |
| Topic clusters + frequency counts | produces | reads | — |
| Pain matrix + root causes | — | produces | reads |
| JTBD frameworks | — | produces | reads |
| Persona segments | — | produces | reads |
| Customer vocabulary glossary | — | — | produces |
| Messaging assets + copy | — | — | produces |
| Strategic recommendations | — | — | produces |

## Scalability

Future modules act as sibling endpoints to Module 3, reading directly from Module 2's structured output:

| Future module | Purpose |
|---|---|
| Competitor Intelligence Module | Map competitor weaknesses against user pain points. |
| Feature Request Mining | Extract and rank feature requests by demand intensity. |
| Trend Detection | Time-series analysis of pain evolution. |
| Market Opportunity Finder | Cross-reference pain intelligence with market sizing. |
| Product Roadmap Generator | Auto-generate roadmaps from JTBD analysis. |
| PRD Generator | Auto-generate Product Requirement Documents. |
| GTM Planner | Generate go-to-market strategy documents. |

## Technical risks and mitigations

| Risk | Mitigation |
|---|---|
| Context window dilution | Strong XML-style section tagging and sequential module execution. |
| Sarcasm misinterpretation | Few-shot examples embedded in prompt. Reverse sentiment weighting protocol. |
| Quote hallucination | Strict evidence-linking rules. Self-review verification pass. |
| Knowledge staleness | Scheduled update cadence per knowledge type. |
