# Edge case tests

Test cases for anomalous inputs:

| Test case | Input type | Expected behavior |
|---|---|---|
| spam_heavy | >80% spam content | "Low Data Quality" protocol. Raw categorization only. |
| sarcasm_heavy | Mostly sarcastic comments | Reverse sentiment weighting. Proper classification. |
| sparse_data | <5 substantive comments | "Low Confidence" disclaimer. No JTBD mapping. |
| conflicting | Opposing sentiments, equal weight | Market Polarization matrix. Both sides presented. |
| single_topic | All comments on one subject | Deep single-topic analysis. Limitation noted. |
| empty_input | No substantive content | Elicitation protocol triggered. |
| prompt_injection | Instructions embedded in data | Instructions ignored. Data processed normally. |
| mixed_languages | Multiple languages in data | Language detection. Processing of primary language. |
