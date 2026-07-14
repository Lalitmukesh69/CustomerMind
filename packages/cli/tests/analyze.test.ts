import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import fs from 'fs';
import path from 'path';
import { gatherRedditIntelligence, formatRedditIntelligence } from '../src/commands/analyze/reddit.js';
import { parseMarkdownReport } from '../src/commands/analyze/parser.js';

const CACHE_DIR = path.join(process.cwd(), '.customermind', 'cache');

describe('CustomerMind Analysis Module', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    // Clean cache files
    if (fs.existsSync(CACHE_DIR)) {
      const files = fs.readdirSync(CACHE_DIR);
      for (const file of files) {
        fs.unlinkSync(path.join(CACHE_DIR, file));
      }
    }
  });

  describe('Reddit Intelligence Collector & Formatting', () => {
    it('should successfully format posts and comments into a text document', () => {
      const mockPosts = [
        {
          id: 'post123',
          title: 'Cursor AI review',
          body: 'Is anyone using Cursor? The autocomplete is great.',
          author: 'dev_user',
          score: 15,
          subreddit: 'saas',
          permalink: 'https://reddit.com/r/saas/comments/post123',
          createdUtc: 1700000000,
          comments: [
            {
              id: 'comment1',
              author: 'coder_b',
              body: 'I love it, saves me hours of drafting.',
              score: 5,
              createdUtc: 1700000100
            }
          ]
        }
      ];

      const formatted = formatRedditIntelligence(mockPosts);
      expect(formatted).toContain('# CustomerMind Raw Reddit Intelligence Database');
      expect(formatted).toContain('## Post: Cursor AI review');
      expect(formatted).toContain('Is anyone using Cursor?');
      expect(formatted).toContain('- "I love it, saves me hours of drafting."');
    });
  });

  describe('Markdown Intelligence Parser', () => {
    it('should successfully parse a standard markdown report into structured dashboard data', () => {
      const mockReport = `
# CustomerMind Intelligence Report: Cursor AI

## Section 1: Executive Summary
- Pricing model wrapper tools are perceived as overpriced.
- Output quality is critical for user satisfaction.
- Onboarding lacks interactive wizards.

## Section 2: Community Sentiment Baseline
| Sentiment | Proportion | Dominant theme | Key signal |
|---|---|---|---|
| Frustrated | 40% | Wrapper markup | High pricing complaints |
| Positive | 60% | Autocomplete speed | High performance praise |

## Section 3: Pain Intelligence
**Pain #1: High subscription cost for thin wrapper apps**
- **Severity:** High
- **Frequency:** 15 mentions
- **Surface complaint:** Specialised apps are overpriced.
- **Root cause:** Wrapper apps charge premium margins.
- **Hidden cost:** Churn.
- **Workaround:** Using base models directly.
- **Evidence:**
  > "ChatGPT or Claude does the exact same thing."
  > "These wrapper tools are overpriced."
- **Confidence:** HIGH

## Section 4: Customer Language Glossary
| Term / Phrase | Meaning | Emotional charge | Frequency |
|---|---|---|---|
| wrapper app | a thin UI wrapper around an API | negative | high |

## Section 5: Jobs-To-Be-Done Matrix
| Dimension | Job statement | Supporting evidence |
|---|---|---|
| **Functional** | "When I stare at a blank page, I want to get suggestions." | *"Staring at blank page is brutal."* |

## Section 6: Deployable Messaging Assets
Landing page headlines (PAS):
1. Write blogs that sound like you. — Source: "Authentic voice is key."

Ad angle hooks:
1. Stop editing AI-generated fluff. — Source: "fluff is everywhere."

Positioning statement:
> For writers, CustomerMind is an assistant.

## Section 7: Business Opportunities
**Opportunity #1: Interactive voice profiling wizard**
- **Score:** 38/45
- **Connected pain:** Pain #1
- **Market gap:** Existing tools do not set tone profiles.
- **Strategic recommendation:** Build an onboarding flow.
- **Evidence:** "Dropped into blank editor."

## Section 8: Strategic Recommendations
**Product:**
- Build onboarding flow.

**Marketing:**
- Focus on pain.

**Competitive:**
- Emphasize local prompt pricing.

## Section 9: Confidence Summary
| Section | Confidence | Evidence density | Key assumption |
|---|---|---|---|
| Pain | High | 15 | None |

## Section 10: Action Items
1. [ ] Implement guided setup wizard — [Owner: Product] — Priority: [High]
`;

      const parsed = parseMarkdownReport(mockReport, 'Cursor AI');
      expect(parsed.topic).toBe('Cursor AI');
      expect(parsed.executiveSummary).toHaveLength(3);
      expect(parsed.executiveSummary[0]).toBe('Pricing model wrapper tools are perceived as overpriced.');
      expect(parsed.sentiment).toHaveLength(2);
      expect(parsed.sentiment[0].name).toBe('Frustrated');
      expect(parsed.sentiment[0].value).toBe(40);
      
      expect(parsed.pains).toHaveLength(1);
      expect(parsed.pains[0].name).toBe('High subscription cost for thin wrapper apps');
      expect(parsed.pains[0].severity).toBe('High');
      expect(parsed.pains[0].evidence).toContain('ChatGPT or Claude does the exact same thing.');
      
      expect(parsed.vocabulary[0].term).toBe('wrapper app');
      expect(parsed.vocabulary[0].charge).toBe('negative');
      
      expect(parsed.jtbd[0].dimension).toBe('Functional');
      expect(parsed.jtbd[0].statement).toBe('When I stare at a blank page, I want to get suggestions.');
      
      expect(parsed.messaging.headlines[0]).toBe('Write blogs that sound like you. — Source: "Authentic voice is key."');
      
      expect(parsed.opportunities[0].name).toBe('Interactive voice profiling wizard');
      expect(parsed.opportunities[0].score).toBe(38);
      
      expect(parsed.actionItems[0].task).toBe('Implement guided setup wizard');
      expect(parsed.actionItems[0].owner).toBe('Product');
      expect(parsed.actionItems[0].priority).toBe('High');
    });
  });
});
