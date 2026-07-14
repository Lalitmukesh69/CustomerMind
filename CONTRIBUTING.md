# Contributing to CustomerMind

## How to contribute

### Extending the skill

1. **Adding a new module** — New modules slot in as siblings to Module 3. They read Module 2's structured output and produce specialized deliverables. See `skill/system_prompt.md` §14.1 for the full process.
2. **Adding knowledge** — Classify as Permanent, Dynamic, or User-Customized. Follow the naming convention in `knowledge/`. Update the knowledge loading rules in the system prompt.
3. **Adding examples** — Place input data in `examples/inputs/`, expected outputs in `examples/expected_outputs/`, and full sample reports in `examples/sample_reports/`.
4. **Adding tests** — Place benchmark test cases in `tests/benchmark_cases/`, edge case tests in `tests/edge_cases/`.

### Knowledge maintenance

| Knowledge type | Update frequency | Owner |
|---|---|---|
| Permanent frameworks | Annually | Architecture team |
| AI Cliche Database | Continuously | Quality team |
| Pain Intelligence DB | Monthly | Research team |
| Customer Language DB | Bi-weekly | Research team |
| Edge Case Protocols | Biannually | Engineering team |

### Versioning

Follow semantic versioning:

- **Major (X.0.0):** New modules, output contract changes, fundamental reasoning rule changes.
- **Minor (1.X.0):** Knowledge file updates, new edge cases, forbidden language list expansions.
- **Patch (1.0.X):** Typo fixes, clarity improvements, example additions.

### Quality standards

Before submitting changes:

1. Run all benchmark test cases against the modified skill.
2. Verify no regression in evaluation rubric scores (all criteria must score ≥4/5).
3. Check all generated text against the Forbidden Language Database.
4. Update CHANGELOG.md with your changes.

### Code of conduct

- Evidence first. Every claim must trace to data.
- No AI-isms in documentation or skill output.
- Maintain the existing formatting conventions.
- Test edge cases before submitting.
