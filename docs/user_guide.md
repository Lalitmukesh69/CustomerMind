# CustomerMind — User Guide

## What is CustomerMind?

CustomerMind is a Claude Skill that analyzes raw community conversations and produces structured customer intelligence reports. Paste in Reddit threads, forum posts, reviews, or support tickets — get back actionable insights, pain analysis, JTBD frameworks, and ready-to-use marketing copy.

## Getting started

### Step 1: Set up the skill

Copy the contents of `skill/system_prompt.md` and paste it as a **Project system prompt** in Claude (or paste it at the beginning of your conversation).

### Step 2: Provide data

Paste raw community data into the conversation. Accepted formats:
- Reddit threads (copy-paste or JSON export)
- Forum posts
- Product reviews
- Support tickets
- Any unstructured text containing user feedback

### Step 3: Read the report

CustomerMind produces a structured Markdown report with 10 sections. See `skill/output_contract.md` for the full specification.

## Optional customization

You can provide additional context to improve results:

| Input | Purpose | How to provide |
|---|---|---|
| **Brand voice guidelines** | Customize generated copy to match your brand. | Include at the start of your prompt: "Our brand voice is..." |
| **Competitor matrix** | Focus competitive analysis on specific competitors. | Include: "Our competitors are [X, Y, Z]." |
| **Focus areas** | Narrow the analysis to specific topics. | Include: "Focus on [pricing/onboarding/performance]." |
| **Industry context** | Add domain-specific terminology. | Include: "This is a [B2B SaaS / fintech / healthcare] product." |

## Understanding the output

### Confidence levels

| Label | Meaning |
|---|---|
| HIGH CONFIDENCE | ≥5 users agree. Strong evidence. Act on this. |
| MODERATE CONFIDENCE | 2-4 users agree. Good evidence. Worth investigating. |
| WEAK EVIDENCE | 1 user mentioned. Flag for further research. |

### Pain severity

| Level | Meaning |
|---|---|
| Critical | Causes churn, data loss, or workflow abandonment. Fix immediately. |
| High | Significant frustration. Users build workarounds. Fix soon. |
| Medium | Noticeable friction but manageable. Plan to address. |
| Low | Minor annoyance. Low priority. |

## Tips for best results

1. **More data = better results.** 15-20+ substantive comments is the sweet spot.
2. **Include negative feedback.** Complaints contain the most actionable intelligence.
3. **Preserve original language.** Don't clean up or edit user quotes before pasting.
4. **Specify your context.** Tell CustomerMind what product/industry this is about.
5. **Ask follow-up questions.** After the initial report, ask for deeper analysis on specific pain points.

## Limitations

- CustomerMind does not scrape data. You provide it.
- It does not produce statistically precise percentages.
- It does not interact directly with users.
- Small datasets (<5 comments) produce limited results.
