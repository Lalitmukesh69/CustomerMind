# CustomerMind — Developer Guide

## Architecture overview

CustomerMind is a three-module sequential pipeline. See `docs/architecture_diagram.md` for the visual flow.

## Key files

| File | Purpose |
|---|---|
| `skill/system_prompt.md` | The complete production prompt. Paste into Claude. |
| `skill/architecture.md` | System architecture documentation. |
| `skill/module_reference.md` | Detailed specs for all three modules. |
| `skill/reasoning_rules.md` | Evidence handling and confidence rules. |
| `skill/output_contract.md` | Mandatory output structure. |
| `skill/guardrails.md` | Prohibitions, forbidden language, edge cases. |
| `knowledge/*.md` | 15 knowledge files providing frameworks and reference data. |

## How to extend

### Adding a module

1. Define Purpose, Inputs, Process, Outputs, Failure Handling, Confidence Scoring.
2. New modules read Module 2 output as siblings to Module 3.
3. Add output sections to `skill/output_contract.md`.
4. Add validation checks to the self-review protocol in `skill/guardrails.md`.
5. Update the information flow matrix in `skill/architecture.md`.
6. Add a section to `knowledge/14_module_reference.md`.

### Adding knowledge

1. Classify: Permanent, Dynamic, or User-Customized.
2. Create a new file in `knowledge/` following the naming convention.
3. Include metadata: State, Update frequency, Used by, Related files.
4. Update knowledge loading rules in `skill/system_prompt.md` §7.
5. If new terminology, add to `knowledge/15_glossary.md`.

### Modifying reasoning rules

1. Edit `skill/reasoning_rules.md` and the corresponding §8 in `skill/system_prompt.md`.
2. Keep both in sync.
3. Run regression tests after any reasoning rule change.

### Updating the forbidden language database

1. Add new entries to `knowledge/04_ai_cliches.md`.
2. Update the matching tables in `skill/guardrails.md` and `skill/system_prompt.md` §10.
3. Test by running a benchmark case and verifying zero forbidden terms in output.

## Testing

### Running benchmarks

1. Place input data in `tests/benchmark_cases/`.
2. Run the skill against the input.
3. Score the output using `scripts/score_quality.py`.
4. Compare against expected output in `examples/expected_outputs/`.
5. Store results in `tests/evaluation_results/`.

### Edge case testing

1. Use the test cases defined in `tests/edge_cases/README.md`.
2. Verify each edge case triggers the correct protocol.
3. Document results.

## Versioning

Follow semantic versioning (see `CONTRIBUTING.md`). Update `CHANGELOG.md` with every change.

## Knowledge maintenance schedule

| Type | Frequency | Action |
|---|---|---|
| AI Cliche Database | Continuous | Monitor for new synthetic patterns. |
| Customer Language DB | Bi-weekly | Update vocabulary and slang. |
| Pain Intelligence DB | Monthly | Feed new analyses back. |
| Permanent Frameworks | Annually | Review for currency. |
| Edge Cases | Biannually | Review failure logs. |
