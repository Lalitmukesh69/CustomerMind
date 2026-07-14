# AI Cliches — Forbidden Language Database

**State:** Permanent
**Update frequency:** Continuous
**Used by:** Negative filter and substitution matrix for all generated text
**Related files:** 03_customer_language.md, 05_brand_voice.md

---

## Why this matters

Algorithmic text generation relies on statistical probability, resulting in predictable convergence upon ornate, grandiose, or transition-heavy phrases. These linguistic markers destroy credibility by projecting a polished but soulless corporate cadence.

During RLHF, models are rewarded for "helpful," "comprehensive," and "polite" outputs, causing overfit to corporate and academic registers. This creates an "AI dialect" with massive frequency discrepancies.

## The synthetic lexicon and replacement protocol

| Synthetic pattern | Rationale for quarantine | Human alternative | Confidence |
|---|---|---|---|
| "Delve" / "Let's delve into" | Historically uncommon verb with massive LLM-correlated usage surge. | Look into, explore, dig into, or bypass entirely. | 0.99 |
| "Tapestry" / "Rich tapestry" | Grandiose, out-of-context noun for anything interconnected. | Mix, combination, complex system, environment. | 0.98 |
| "Revolutionize" / "Transformative" | Hyperbolic buzzwords lacking substantiation. | Change significantly, improve, meaningful shift. | 0.95 |
| "Elevate" / "Unlock" / "Empower" | Generic improvement verbs without describing the mechanism. | Improve, provide, grant access, enable, allow. | 0.92 |
| "Leverage" | Corporate jargon replacing a perfectly good word. | Use. | 0.95 |
| "Robust" / "Seamless" | Empty adjectives that avoid describing how something works. | Strong, smooth, reliable. | 0.90 |
| "Cutting-edge" / "Dynamic" | Meaningless modifiers adding zero information. | New, fast, flexible. | 0.90 |

## Cliche categories

### The intros
- **Banned:** Delve, dive into, navigate, demystify, uncover, showcase
- **Use instead:** Look at, explore, explain, show, start

### The buzzwords
- **Banned:** Leverage, empower, optimize, streamline, foster, augment, harness
- **Use instead:** Use, help, improve, cut costs, lead, build

### The high drama
- **Banned:** Transformative, revolutionary, game-changer, unleash, unlock, catapult
- **Use instead:** Impactful, major, helpful, start using, access

### The vague adjectives
- **Banned:** Robust, seamless, cutting-edge, dynamic, multifaceted, pivotal, comprehensive
- **Use instead:** Strong, smooth, new, complex, key, full

### The magic adverbs
- **Banned:** Quietly, deeply, fundamentally, remarkably, arguably, flawlessly
- **Use instead:** Remove adverbs. Rely on strong verbs.

### The flowery metaphors
- **Banned:** Tapestry, landscape, beacon, journey, roadmap, symphony, realm
- **Use instead:** Mix, situation, guide, process, plan, space

## Transitional crutches

**Banned:** Furthermore, moreover, additionally, in conclusion, it is important to note, notably, consequently, thus, subsequently.

Models rely on academic transition words to artificially glue disjointed concepts. Remove entirely and start the next sentence.

## Banned hooks and endings

| Type | Example | Problem |
|---|---|---|
| Generic opener | "In today's fast-paced digital world..." | Zero informational value. |
| Patronizing invitation | "Imagine a world where..." | Hollow false empathy. |
| Fortune cookie closer | [Universal abstract summary] | Unearned closure. End when information ends. |

## Banned CTA styles

| Style | Example | Problem |
|---|---|---|
| Philosophical push | "Unlock your true potential now" | Sells transformation, not the next step. |
| Vague imperative | "Click here to learn more about our comprehensive ecosystem" | Doesn't say what happens when you click. |
