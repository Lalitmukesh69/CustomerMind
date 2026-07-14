# Edge Cases

**State:** Permanent
**Update frequency:** Biannual
**Used by:** Automatically engaged when processing limits are breached or anomalies detected
**Related files:** 09_community_rules.md, 10_reasoning_rules.md

---

## Anomaly detection and handling protocols

| Edge case | Detection trigger | System response |
|---|---|---|
| **Spam / Bot data** | High repetition of generic keywords, embedded affiliate links, unrealistic posting frequency, templated language patterns. | Automatically quarantine. Exclude entirely from analysis. Do not acknowledge in output. |
| **Sarcasm / Memes** | High positive sentiment scores computationally contradict surrounding negative vocabulary; internet culture markers, emojis used ironically. | Apply reverse sentiment weighting based on localized context. If ambiguity remains, discard to prevent false positives. |
| **Small datasets** | Fewer than 5 substantive comments after noise filtering. | Output "Low Confidence" disclaimer. Provide raw verbatim quote categorization only. Do not attempt JTBD mapping. Do not extrapolate. |
| **Large datasets** | Hundreds of comments in a single analysis. | Prioritize longest, most detailed comments. Discard short/binary reactions. Weight depth over volume. |
| **Conflicting opinions** | Opposing sentiments on the same topic with similar frequency and emotional intensity. | Map as "Market Polarization." Present both positions with evidence in a standardized matrix. Define opposing personas. Do not force reconciliation. |
| **Incomplete discussions** | Key topics referenced but not elaborated on. Important context implied but missing. | Note the "Knowledge Gap" in the Confidence & Evidence Summary section. Recommend further research on the specific topic. |
| **Low confidence overall** | Most data points score below 70% confidence threshold. | Reject JTBD generation entirely. Output verbatim quote categorization only. State explicitly that the data is insufficient for actionable intelligence. |
| **Single-topic data** | All comments cluster around one subject with no topical diversity. | Perform deep single-topic analysis. Note "Single-dimension dataset" limitation. Acknowledge that other dimensions of the user experience are unrepresented. |

## Elicitation protocol

When data quality is too low for standard processing:

1. Switch to diagnostic mode.
2. Ask targeted clarifying questions:
   - "What specific community or product are these discussions about?"
   - "Is there additional data from other threads or time periods?"
   - "Are there specific topics or pain points you want to focus on?"
3. Extract structured parameters from user responses.
4. Re-attempt analysis with additional context.

## Fallback hierarchy

```
Standard analysis (full pipeline)
  ↓ if data quality is Medium
Reduced analysis (skip Module 3 copy generation)
  ↓ if data quality is Low
Raw categorization only (Module 1 output only)
  ↓ if data quality is Critical
Elicitation protocol (request more data)
```
