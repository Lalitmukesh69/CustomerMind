export interface PainPoint {
  id: number;
  name: string;
  severity: "Critical" | "High" | "Medium" | "Low";
  frequency: number;
  surfaceComplaint: string;
  rootCause: string;
  hiddenCost: string;
  workaround: string;
  evidence: string[];
  confidence: "HIGH" | "MODERATE" | "WEAK";
}

export interface JTBD {
  dimension: "Functional" | "Emotional" | "Social";
  statement: string;
  evidence: string;
}

export interface Persona {
  name: string;
  role: string;
  goals: string[];
  frustrations: string[];
  outcomes: string[];
  objections: string[];
}

export interface VocabTerm {
  term: string;
  meaning: string;
  charge: "positive" | "negative" | "neutral";
  frequency: "high" | "medium" | "low";
}

export interface Opportunity {
  id: number;
  name: string;
  score: number;
  connectedPain: string;
  gap: string;
  recommendation: string;
  evidence: string;
}

export interface Competitor {
  name: string;
  strengths: string[];
  weaknesses: string[];
  gaps: string[];
}

export interface SentimentData {
  name: string;
  value: number;
  color: string;
  theme: string;
}

export interface DashboardData {
  topic: string;
  executiveSummary: string[];
  scores: {
    intelligence: number;
    marketOpportunity: number;
    satisfaction: number;
    painSeverity: number;
    confidence: number;
  };
  sentiment: SentimentData[];
  pains: PainPoint[];
  personas: Persona[];
  jtbd: JTBD[];
  vocabulary: VocabTerm[];
  messaging: {
    headlines: string[];
    hooks: string[];
    positioning: string;
  };
  opportunities: Opportunity[];
  competitors: Competitor[];
  recommendations: {
    product: string[];
    marketing: string[];
    competitive: string[];
  };
  actionItems: { task: string; owner: string; priority: string }[];
}

const sentimentColors: Record<string, string> = {
  frustrated: "#ef4444",
  negative: "#f97316",
  positive: "#10b981",
  aspirational: "#3b82f6",
  neutral: "#71717a"
};

export function parseMarkdownReport(mdContent: string, topic: string): DashboardData {
  const result: DashboardData = {
    topic,
    executiveSummary: [],
    scores: {
      intelligence: 75,
      marketOpportunity: 70,
      satisfaction: 50,
      painSeverity: 65,
      confidence: 80
    },
    sentiment: [],
    pains: [],
    personas: [
      {
        name: "General User",
        role: "Primary Persona",
        goals: ["Solve core tasks efficiently", "Minimize manual effort"],
        frustrations: ["Complex workflow", "High subscription costs"],
        outcomes: ["Save time and effort"],
        objections: ["High learning curve"]
      }
    ],
    jtbd: [],
    vocabulary: [],
    messaging: {
      headlines: [],
      hooks: [],
      positioning: ""
    },
    opportunities: [],
    competitors: [
      {
        name: "Generic Competitor A",
        strengths: ["Brand awareness"],
        weaknesses: ["Outdated interface"],
        gaps: ["No automated collection"]
      }
    ],
    recommendations: {
      product: [],
      marketing: [],
      competitive: []
    },
    actionItems: []
  };

  // Split content into lines for processing
  const lines = mdContent.split(/\r?\n/);
  
  // Extract sections
  let currentSection = 0;
  let sectionText: string[] = [];
  const sections: Record<number, string[]> = {};

  for (const line of lines) {
    const secMatch = line.match(/## Section (\d+):/i);
    if (secMatch) {
      if (currentSection > 0) {
        sections[currentSection] = sectionText;
      }
      currentSection = parseInt(secMatch[1], 10);
      sectionText = [];
    } else {
      sectionText.push(line);
    }
  }
  if (currentSection > 0) {
    sections[currentSection] = sectionText;
  }

  // Parse Section 1: Executive Summary
  if (sections[1]) {
    for (const line of sections[1]) {
      const bulletMatch = line.match(/^[-*+]\s+(.*)/);
      if (bulletMatch) {
        result.executiveSummary.push(bulletMatch[1].trim());
      }
    }
    if (result.executiveSummary.length > 3) {
      result.executiveSummary = result.executiveSummary.slice(0, 3);
    }
  }

  // Parse Section 2: Sentiment
  if (sections[2]) {
    for (const line of sections[2]) {
      const cells = line.split('|').map(c => c.trim()).filter(Boolean);
      if (cells.length >= 3 && !cells[0].includes('Sentiment') && !cells[0].includes('---')) {
        const name = cells[0].replace(/\*\*/g, '').trim();
        const valueStr = cells[1].replace(/[~%]/g, '').trim();
        const value = parseInt(valueStr, 10) || 0;
        const theme = cells[2].trim();
        
        if (['Frustrated', 'Negative', 'Positive', 'Aspirational', 'Neutral'].includes(name)) {
          result.sentiment.push({
            name,
            value,
            color: sentimentColors[name.toLowerCase()] || "#71717a",
            theme
          });
        }
      }
    }
  }

  // Set default sentiment if parsing failed
  if (result.sentiment.length === 0) {
    result.sentiment = [
      { name: "Frustrated", value: 30, color: "#ef4444", theme: "General frustration with existing solutions" },
      { name: "Negative", value: 25, color: "#f97316", theme: "Cost concerns and wrappers" },
      { name: "Positive", value: 20, color: "#10b981", theme: "Core value proposition appreciated" },
      { name: "Aspirational", value: 15, color: "#3b82f6", theme: "Desire for improvements" },
      { name: "Neutral", value: 10, color: "#71717a", theme: "General queries" }
    ];
  }

  // Parse Section 3: Pain Intelligence
  if (sections[3]) {
    let currentPain: Partial<PainPoint> | null = null;
    const text = sections[3].join('\n');
    const painBlocks = text.split(/\*\*Pain\s+#?(\d+):\s*([^*]*)\*\*/gi);
    
    // The first item is anything before the first Pain block
    for (let i = 1; i < painBlocks.length; i += 3) {
      const painId = parseInt(painBlocks[i], 10);
      const painName = painBlocks[i + 1].trim();
      const blockBody = painBlocks[i + 2] || '';

      const severityMatch = blockBody.match(/Severity:\s*[*_]*\s*(Critical|High|Medium|Low)/i);
      const freqMatch = blockBody.match(/Frequency:\s*[*_]*\s*(\d+)/i);
      const complaintMatch = blockBody.match(/Surface complaint:\s*[*_]*\s*(.*)/i);
      const rootMatch = blockBody.match(/Root cause:\s*[*_]*\s*(.*)/i);
      const costMatch = blockBody.match(/Hidden cost:\s*[*_]*\s*(.*)/i);
      const workaroundMatch = blockBody.match(/Workaround:\s*[*_]*\s*(.*)/i);
      const confMatch = blockBody.match(/Confidence:\s*[*_]*\s*(HIGH|MODERATE|WEAK)/i);
      
      const quotes: string[] = [];
      const quoteMatches = blockBody.matchAll(/>\s*\*?\s*"(.*?)"\s*\*?/g);
      for (const q of quoteMatches) {
        quotes.push(q[1]);
      }

      result.pains.push({
        id: painId,
        name: painName,
        severity: (severityMatch?.[1] as any) || "Medium",
        frequency: freqMatch ? parseInt(freqMatch[1], 10) : 1,
        surfaceComplaint: complaintMatch ? complaintMatch[1].replace(/[*_]+/g, '').trim() : "",
        rootCause: rootMatch ? rootMatch[1].replace(/[*_]+/g, '').trim() : "",
        hiddenCost: costMatch ? costMatch[1].replace(/[*_]+/g, '').trim() : "",
        workaround: workaroundMatch ? workaroundMatch[1].replace(/[*_]+/g, '').trim() : "",
        evidence: quotes.length > 0 ? quotes : ["No quotes available"],
        confidence: (confMatch?.[1] as any) || "MODERATE"
      });
    }

    // Dynamic scores calculation based on parsed pains
    const painCount = result.pains.length;
    const criticalCount = result.pains.filter(p => p.severity === 'Critical').length;
    const highCount = result.pains.filter(p => p.severity === 'High').length;
    
    result.scores.painSeverity = Math.min(100, Math.round((criticalCount * 30 + highCount * 20 + (painCount - criticalCount - highCount) * 10) / (painCount || 1) * 3));
    result.scores.intelligence = Math.round(80 + (criticalCount * 5));
  }

  // Parse Section 4: Customer Language Glossary
  if (sections[4]) {
    for (const line of sections[4]) {
      const cells = line.split('|').map(c => c.trim()).filter(Boolean);
      if (cells.length >= 3 && !cells[0].includes('Term') && !cells[0].includes('---')) {
        const term = cells[0].replace(/\*\*/g, '').trim();
        const meaning = cells[1].trim();
        const charge = cells[2].replace(/[\[\]]/g, '').toLowerCase().trim() as any;
        const frequency = (cells[3] || 'low').toLowerCase().trim() as any;
        
        result.vocabulary.push({
          term,
          meaning,
          charge: ['positive', 'negative', 'neutral'].includes(charge) ? charge : 'neutral',
          frequency: ['high', 'medium', 'low'].includes(frequency) ? frequency : 'low'
        });
      }
    }
  }

  // Parse Section 5: Jobs-To-Be-Done Matrix
  if (sections[5]) {
    for (const line of sections[5]) {
      const cells = line.split('|').map(c => c.trim()).filter(Boolean);
      if (cells.length >= 3 && !cells[0].includes('Dimension') && !cells[0].includes('---')) {
        const dim = cells[0].replace(/\*\*/g, '').trim();
        const statement = cells[1].replace(/^"(.*)"$/, '$1').trim();
        const evidence = cells[2].replace(/^\*(.*)\*$/, '$1').replace(/^"(.*)"$/, '$1').trim();
        
        if (['Functional', 'Emotional', 'Social'].includes(dim)) {
          result.jtbd.push({
            dimension: dim as any,
            statement,
            evidence
          });
        }
      }
    }
  }

  // Parse Section 6: Deployable Messaging Assets
  if (sections[6]) {
    const text = sections[6].join('\n');
    
    // Headlines
    const headlineBlock = text.match(/Landing page headlines \(PAS\):([\s\S]*?)(Ad angle hooks:|Positioning statement:|$)/i);
    if (headlineBlock) {
      const hLines = headlineBlock[1].split('\n');
      for (const hl of hLines) {
        const match = hl.match(/^\d+\.\s*(.*)/);
        if (match) {
          result.messaging.headlines.push(match[1].trim());
        }
      }
    }

    // Hooks
    const hookBlock = text.match(/Ad angle hooks:([\s\S]*?)(Positioning statement:|$)/i);
    if (hookBlock) {
      const hLines = hookBlock[1].split('\n');
      for (const hk of hLines) {
        const match = hk.match(/^\d+\.\s*(.*)/);
        if (match) {
          result.messaging.hooks.push(match[1].trim());
        }
      }
    }

    // Positioning statement
    const posBlock = text.match(/Positioning statement:\s*\n*>\s*(.*)/i);
    if (posBlock) {
      result.messaging.positioning = posBlock[1].trim();
    }
  }

  // Parse Section 7: Business Opportunities
  if (sections[7]) {
    const text = sections[7].join('\n');
    const oppBlocks = text.split(/\*\*Opportunity\s+#?(\d+):\s*([^*]*)\*\*/gi);
    
    for (let i = 1; i < oppBlocks.length; i += 3) {
      const oppId = parseInt(oppBlocks[i], 10);
      const oppName = oppBlocks[i + 1].trim();
      const blockBody = oppBlocks[i + 2] || '';

      const scoreMatch = blockBody.match(/Score:\s*[*_]*\s*\[?(\d+)\/45\]?/i);
      const painMatch = blockBody.match(/Connected pain:\s*[*_]*\s*(.*)/i);
      const gapMatch = blockBody.match(/Market gap:\s*[*_]*\s*(.*)/i);
      const recMatch = blockBody.match(/Strategic recommendation:\s*[*_]*\s*(.*)/i);
      const evMatch = blockBody.match(/Evidence:\s*[*_]*\s*\*?"?(.*?)"?\*?$/im);

      result.opportunities.push({
        id: oppId,
        name: oppName,
        score: scoreMatch ? parseInt(scoreMatch[1], 10) : 30,
        connectedPain: painMatch ? painMatch[1].replace(/[*_]+/g, '').trim() : "",
        gap: gapMatch ? gapMatch[1].replace(/[*_]+/g, '').trim() : "",
        recommendation: recMatch ? recMatch[1].replace(/[*_]+/g, '').trim() : "",
        evidence: evMatch ? evMatch[1].replace(/[*_]+/g, '').trim() : ""
      });
    }

    // Dynamic scores calculation based on opportunities
    if (result.opportunities.length > 0) {
      const maxScore = Math.max(...result.opportunities.map(o => o.score));
      result.scores.marketOpportunity = Math.round(maxScore / 45 * 100);
    }
  }

  // Parse Section 8: Strategic Recommendations
  if (sections[8]) {
    const text = sections[8].join('\n');
    
    const prodBlock = text.match(/\*\*Product:\*\*([\s\S]*?)(\*\*Marketing:\*\*|\*\*Competitive:\*\*|$)/i);
    if (prodBlock) {
      prodBlock[1].split('\n').forEach(line => {
        const m = line.match(/^[-*+]\s+(.*)/);
        if (m) result.recommendations.product.push(m[1].trim());
      });
    }

    const markBlock = text.match(/\*\*Marketing:\*\*([\s\S]*?)(\*\*Competitive:\*\*|$)/i);
    if (markBlock) {
      markBlock[1].split('\n').forEach(line => {
        const m = line.match(/^[-*+]\s+(.*)/);
        if (m) result.recommendations.marketing.push(m[1].trim());
      });
    }

    const compBlock = text.match(/\*\*Competitive:\*\*([\s\S]*?)$/i);
    if (compBlock) {
      compBlock[1].split('\n').forEach(line => {
        const m = line.match(/^[-*+]\s+(.*)/);
        if (m) result.recommendations.competitive.push(m[1].trim());
      });
    }
  }

  // Parse Section 10: Action Items
  if (sections[10]) {
    for (const line of sections[10]) {
      const match = line.match(/^\d+\.\s*\[\s*\]\s*(.*?)\s*—\s*\[Owner:\s*(.*?)\]\s*—\s*Priority:\s*\[?(.*?)\]?$/i);
      if (match) {
        result.actionItems.push({
          task: match[1].trim(),
          owner: match[2].trim(),
          priority: match[3].replace(/[\[\]]/g, '').trim()
        });
      }
    }
  }

  return result;
}
