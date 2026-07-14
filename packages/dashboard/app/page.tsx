"use client";

import React, { useState, useEffect } from "react";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, Legend, LineChart, Line, RadarChart, PolarGrid, 
  PolarAngleAxis, PolarRadiusAxis, Radar
} from "recharts";
import { 
  TrendingUp, AlertCircle, FileText, Download, Printer, Search, 
  ShieldAlert, Sparkles, Target, MessageSquare, Briefcase, Users, 
  Settings, Award, RefreshCw, Moon, Sun, ArrowRight, CheckCircle2, ChevronRight
} from "lucide-react";

// Types matching CustomerMind reports
interface PainPoint {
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

interface JTBD {
  dimension: "Functional" | "Emotional" | "Social";
  statement: string;
  evidence: string;
}

interface Persona {
  name: string;
  role: string;
  goals: string[];
  frustrations: string[];
  outcomes: string[];
  objections: string[];
}

interface VocabTerm {
  term: string;
  meaning: string;
  charge: "positive" | "negative" | "neutral";
  frequency: "high" | "medium" | "low";
}

interface Opportunity {
  id: number;
  name: string;
  score: number;
  connectedPain: string;
  gap: string;
  recommendation: string;
  evidence: string;
}

interface Competitor {
  name: string;
  strengths: string[];
  weaknesses: string[];
  gaps: string[];
}

interface SentimentData {
  name: string;
  value: number;
  color: string;
  theme: string;
}

interface DashboardData {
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

// Sample fallback dataset (Scenario 1 style)
const defaultData: DashboardData = {
  topic: "AI Writing Tools",
  executiveSummary: [
    "AI writing tools produce generic, low-quality text that fails SEO requirements and sounds overly corporate.",
    "Subscription wrapper tools are perceived as overpriced compared to base models like Claude or ChatGPT using custom prompts.",
    "Onboarding lacks interactive guidance, leading to user frustration and churn risk."
  ],
  scores: {
    intelligence: 82,
    marketOpportunity: 78,
    satisfaction: 45,
    painSeverity: 88,
    confidence: 90
  },
  sentiment: [
    { name: "Frustrated", value: 40, color: "#ef4444", theme: "Generic output quality and UI crashes" },
    { name: "Negative", value: 35, color: "#f97316", theme: "High pricing and poor integrations" },
    { name: "Positive", value: 15, color: "#10b981", theme: "CLI and webhook functionality" },
    { name: "Aspirational", value: 10, color: "#3b82f6", theme: "Support and setup wizard desires" }
  ],
  pains: [
    {
      id: 1,
      name: "Generic output quality (AI Slop)",
      severity: "Critical",
      frequency: 4,
      surfaceComplaint: "AI writing tools output generic fluff that sounds like AI slop.",
      rootCause: "Models rely on generic defaults and corporate vocabulary without customization.",
      hiddenCost: "Churned readers and decreased SEO search rankings due to search engine penalties.",
      workaround: "Writers spend extensive hours editing and correcting generated text manually.",
      evidence: [
        "The main issue with AI writing tools like Jasper is that the output sounds incredibly generic.",
        "It just generates generic fluff that destroys my search rankings because Google flags it as low quality."
      ],
      confidence: "HIGH"
    },
    {
      id: 2,
      name: "High subscription cost for thin wrapper apps",
      severity: "High",
      frequency: 2,
      surfaceComplaint: "Specialized AI writing apps are overpriced compared to base models.",
      rootCause: "Wrapper apps charge premium margins without providing differentiated value.",
      hiddenCost: "Overpaying by more than double for basic prompting capabilities.",
      workaround: "Using base models with custom prompts.",
      evidence: [
        "ChatGPT or Claude with a custom prompt does the exact same thing for free or $20, and I have more control over the voice.",
        "These wrapper tools are a bait and switch."
      ],
      confidence: "MODERATE"
    },
    {
      id: 3,
      name: "Onboarding friction and empty dashboard",
      severity: "Critical",
      frequency: 2,
      surfaceComplaint: "Users feel dropped into a complex editor with no guidance.",
      rootCause: "Absence of a guided setup wizard or interactive orientation.",
      hiddenCost: "High user churn within the first ten minutes of installation.",
      workaround: "Watching YouTube tutorials or relying on peer support.",
      evidence: [
        "I was dropped into a complex editor with zero guidance on how to set my brand voice or format. I almost churned in the first 10 minutes.",
        "Staring at an empty dashboard is brutal."
      ],
      confidence: "MODERATE"
    }
  ],
  personas: [
    {
      name: "Creative Writers & Bloggers",
      role: "Content Creator",
      goals: ["Overcome writer's block quickly", "Write authentic-sounding content", "Maintain high Google rankings"],
      frustrations: ["AI content sounds like corporate slop", "High manual editing overhead", "Risk of SEO penalties"],
      outcomes: ["Focus on refining outlines rather than generating slop", "Retain creative control"],
      objections: ["High subscription cost for basic wrappers", "Lack of voice customization"]
    },
    {
      name: "Startup Founders & Technical Marketers",
      role: "Growth Engineer",
      goals: ["Automate blog content generation", "Connect tools via webhooks", "Maintain direct developer control"],
      frustrations: ["Janky integrations with Zapier", "Outdated API docs", "High wrapper tool markups"],
      outcomes: ["Seamless webhook workflows to WordPress", "Fast deployment pipelines"],
      objections: ["No custom API hooks", "No command line tools"]
    }
  ],
  jtbd: [
    {
      dimension: "Functional",
      statement: "When I stare at a blank page, I want to get brainstorming suggestions, so I can start my draft quickly.",
      evidence: "I just want a tool that helps me overcome writer's block when I'm staring at a blank page..."
    },
    {
      dimension: "Emotional",
      statement: "I want to feel like a creative writer, not an editor of machine text.",
      evidence: "I want to feel like a writer, not an editor of AI slop."
    },
    {
      dimension: "Social",
      statement: "I want to publish content that builds my professional reputation.",
      evidence: "It just generates generic fluff that destroys my search rankings..."
    }
  ],
  vocabulary: [
    { term: "AI slop", meaning: "Low-quality, generic AI-generated content", charge: "negative", frequency: "high" },
    { term: "Wrapper tool", meaning: "A thin application layer built on top of third-party APIs", charge: "negative", frequency: "medium" },
    { term: "Bait and switch", meaning: "Charging premium price for a service that doesn't deliver unique value", charge: "negative", frequency: "medium" },
    { term: "Dropped into", meaning: "Being placed in a UI without guidance", charge: "negative", frequency: "high" },
    { term: "Brutal", meaning: "Painful, confusing onboarding experience", charge: "negative", frequency: "medium" },
    { term: "Janky", meaning: "Unreliable or poorly integrated software component", charge: "negative", frequency: "medium" }
  ],
  messaging: {
    headlines: [
      "Write blogs that sound like you, not AI slop.",
      "Skip the $49 wrapper tools. Get custom prompt control.",
      "From blank page to first draft in 10 minutes."
    ],
    hooks: [
      "Stop editing AI-generated fluff.",
      "Why premium writing apps charge a 100% markup on Claude."
    ],
    positioning: "For writers who want to overcome writer's block, CustomerMind is an AI writing partner that generates authentic drafting suggestions. Unlike Jasper, we don't write generic copy."
  },
  opportunities: [
    {
      id: 1,
      name: "Interactive brand voice orientation wizard",
      score: 36,
      connectedPain: "Pain #3",
      gap: "Existing tools drop users into blank dashboards without setting tone.",
      recommendation: "Build an onboarding flow that generates a custom voice profile.",
      evidence: "I was dropped into a complex editor with zero guidance on how to set my brand voice..."
    },
    {
      id: 2,
      name: "High-fidelity document import",
      score: 30,
      connectedPain: "Pain #3",
      gap: "Outdated documentation for importing existing files.",
      recommendation: "Support direct drag-and-drop of multiple document formats.",
      evidence: "I spent a whole day trying to figure out how to import my existing documents."
    }
  ],
  competitors: [
    {
      name: "Jasper AI",
      strengths: ["Strong marketing copy templates", "Broad audience adoption"],
      weaknesses: ["Expensive plans", "Generic outputs"],
      gaps: ["No custom local prompt support", "Complex interface"]
    },
    {
      name: "Sudowrite",
      strengths: ["Excellent fiction outline tools", "Good naming prompts"],
      weaknesses: ["Lacks long-term plot coherence", "High token costs"],
      gaps: ["No webhook automation options", "No Markdown export"]
    }
  ],
  recommendations: {
    product: [
      "Build an interactive guided setup wizard because users experience extreme friction when dropped directly into a dashboard."
    ],
    marketing: [
      "Focus messaging on solving writer's block rather than automating full content creation because users want to maintain creative control."
    ],
    competitive: [
      "Position the tool as a cost-effective alternative to expensive wrapper apps because users are highly price-sensitive."
    ]
  },
  actionItems: [
    { task: "Implement guided setup wizard", owner: "Product", priority: "High" },
    { task: "Update document import guides", owner: "Strategy", priority: "Medium" },
    { task: "Launch messaging campaign targeting wrapper tools", owner: "Marketing", priority: "High" }
  ]
};

export default function Dashboard() {
  const [data, setData] = useState<DashboardData>(defaultData);
  const [activeTab, setActiveTab] = useState<string>("summary");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [isDarkMode, setIsDarkMode] = useState<boolean>(true);
  const [mounted, setMounted] = useState<boolean>(false);

  useEffect(() => {
    setMounted(true);
    // 1. Try to load data from window global injection
    const injected = (window as any).CUSTOMERMIND_DATA;
    if (injected) {
      setData(injected);
    } else {
      // 2. Try to fetch local data.json file
      fetch("./data.json")
        .then((res) => {
          if (res.ok) return res.json();
          throw new Error("Local data file not found");
        })
        .then((jsonData) => {
          if (jsonData) setData(jsonData);
        })
        .catch(() => {
          // Keep fallback defaultData
        });
    }
  }, []);

  // Sync dark mode class
  useEffect(() => {
    const root = window.document.documentElement;
    if (isDarkMode) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [isDarkMode]);

  if (!mounted) return null;

  // Filter pain points based on query
  const filteredPains = data.pains.filter(
    (p) =>
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.surfaceComplaint.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.rootCause.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Filter opportunities
  const filteredOpp = data.opportunities.filter(
    (o) =>
      o.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.gap.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.recommendation.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Export handlers
  const exportJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(data, null, 2));
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `customermind_${data.topic.toLowerCase().replace(/\s+/g, "_")}_data.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const exportMarkdown = () => {
    let md = `# CustomerMind Intelligence Report: ${data.topic}\n\n`;
    md += `## Executive Summary\n${data.executiveSummary.map(s => `- ${s}`).join("\n")}\n\n`;
    md += `## Sentiment Distribution\n${data.sentiment.map(s => `- **${s.name}** (~${s.value}%): ${s.theme}`).join("\n")}\n\n`;
    md += `## Top Pain Points\n${data.pains.map(p => `### ${p.name}\n- **Severity:** ${p.severity}\n- **Root Cause:** ${p.rootCause}\n- **Workaround:** ${p.workaround}\n- **Evidence:** \n${p.evidence.map(e => `  > *"${e}"*`).join("\n")}`).join("\n\n")}\n`;
    
    const dataStr = "data:text/markdown;charset=utf-8," + encodeURIComponent(md);
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `customermind_${data.topic.toLowerCase().replace(/\s+/g, "_")}_report.md`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const printPage = () => {
    window.print();
  };

  return (
    <div className={`min-h-screen bg-[#09090b] text-[#fafafa] transition-colors duration-200 dark:bg-[#09090b] dark:text-[#fafafa] light:bg-[#f4f4f5] light:text-[#09090b] ${!isDarkMode ? 'bg-[#f4f4f5] text-[#09090b]' : ''}`}>
      {/* Top Navigation */}
      <header className={`sticky top-0 z-40 w-full border-b backdrop-blur duration-200 ${isDarkMode ? 'border-zinc-800 bg-zinc-950/80' : 'border-zinc-200 bg-white/80'}`}>
        <div className="flex h-14 items-center justify-between px-6">
          <div className="flex items-center space-x-2">
            <div className="rounded-lg bg-zinc-900 p-1.5 text-zinc-100 border border-zinc-800">
              <Sparkles className="h-5 w-5 text-emerald-400" />
            </div>
            <div>
              <span className="font-bold text-sm tracking-tight">CustomerMind</span>
              <span className="ml-2 text-xs text-zinc-500 font-medium px-2 py-0.5 rounded-full border border-zinc-800 bg-zinc-900">Dashboard v2.0</span>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            {/* Search Input */}
            <div className="relative w-64">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-zinc-500" />
              <input
                type="text"
                placeholder="Search pains, opportunities..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={`w-full rounded-md py-1.5 pl-8 pr-3 text-xs outline-none border transition-all ${
                  isDarkMode 
                    ? 'bg-zinc-900 border-zinc-800 text-zinc-200 placeholder-zinc-500 focus:border-zinc-700' 
                    : 'bg-zinc-100 border-zinc-200 text-zinc-950 placeholder-zinc-400 focus:border-zinc-300'
                }`}
              />
            </div>

            {/* Dark Mode Toggle */}
            <button
              onClick={() => setIsDarkMode(!isDarkMode)}
              className={`rounded-md p-1.5 border transition-all ${
                isDarkMode ? 'border-zinc-800 bg-zinc-900 hover:bg-zinc-800' : 'border-zinc-200 bg-white hover:bg-zinc-100'
              }`}
            >
              {isDarkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            {/* Action Buttons */}
            <div className="flex items-center space-x-2 border-l border-zinc-800 pl-4">
              <button 
                onClick={exportJSON}
                className="flex items-center space-x-1.5 rounded-md bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-300 transition-all"
              >
                <Download className="h-3.5 w-3.5" />
                <span>JSON</span>
              </button>
              <button 
                onClick={exportMarkdown}
                className="flex items-center space-x-1.5 rounded-md bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-300 transition-all"
              >
                <FileText className="h-3.5 w-3.5" />
                <span>Markdown</span>
              </button>
              <button 
                onClick={printPage}
                className="flex items-center space-x-1.5 rounded-md bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-300 transition-all"
              >
                <Printer className="h-3.5 w-3.5" />
                <span>Print PDF</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Header */}
      <section className={`px-8 py-8 border-b transition-colors duration-200 ${isDarkMode ? 'bg-gradient-to-b from-zinc-950 to-zinc-900/50 border-zinc-800' : 'bg-gradient-to-b from-white to-zinc-100/50 border-zinc-200'}`}>
        <div className="max-w-7xl mx-auto">
          <span className="text-xs font-semibold uppercase tracking-wider text-emerald-400">Analysis Topic</span>
          <h1 className="text-3xl font-extrabold tracking-tight mt-1">{data.topic}</h1>
        </div>
      </section>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          
          {/* Sidebar Menu */}
          <aside className="lg:col-span-1 flex flex-col space-y-1.5">
            {[
              { id: "summary", label: "Executive Summary", icon: FileText },
              { id: "customer", label: "Customer Profile", icon: Users },
              { id: "community", label: "Community Insights", icon: MessageSquare },
              { id: "pain", label: "Pain Points", icon: ShieldAlert },
              { id: "language", label: "Vocabulary", icon: Target },
              { id: "messaging", label: "Messaging Assets", icon: Sparkles },
              { id: "competitors", label: "Competitor Analysis", icon: Briefcase },
              { id: "opportunities", label: "Opportunities", icon: Award }
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
                    activeTab === tab.id
                      ? (isDarkMode ? 'bg-zinc-850 text-white border-l-2 border-emerald-400 bg-zinc-900/60' : 'bg-white text-zinc-950 border-l-2 border-emerald-500 shadow-sm')
                      : (isDarkMode ? 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900/30' : 'text-zinc-600 hover:text-zinc-900 hover:bg-zinc-150')
                  }`}
                >
                  <Icon className={`h-4.5 w-4.5 ${activeTab === tab.id ? 'text-emerald-400' : 'text-zinc-500'}`} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </aside>

          {/* Main Dashboard Panel */}
          <section className="lg:col-span-3">
            
            {/* 1. Executive Summary Panel */}
            {activeTab === "summary" && (
              <div className="space-y-8">
                {/* Metric Cards */}
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                  {[
                    { label: "Overall Score", val: data.scores.intelligence, color: "text-emerald-400" },
                    { label: "Market Opportunity", val: data.scores.marketOpportunity, color: "text-blue-400" },
                    { label: "Satisfaction", val: data.scores.satisfaction, color: "text-orange-400" },
                    { label: "Pain Severity", val: data.scores.painSeverity, color: "text-rose-400" },
                    { label: "Confidence", val: data.scores.confidence, color: "text-purple-400" }
                  ].map((score, i) => (
                    <div 
                      key={i} 
                      className={`p-4 rounded-xl border flex flex-col justify-between h-28 transition-all ${
                        isDarkMode ? 'bg-zinc-950 border-zinc-850 hover:border-zinc-800' : 'bg-white border-zinc-200 hover:border-zinc-300 shadow-sm'
                      }`}
                    >
                      <span className="text-xs text-zinc-500 font-semibold">{score.label}</span>
                      <span className={`text-3xl font-extrabold tracking-tight ${score.color}`}>{score.val}%</span>
                    </div>
                  ))}
                </div>

                {/* Summary Bullets Card */}
                <div className={`p-6 rounded-xl border ${isDarkMode ? 'bg-zinc-950 border-zinc-850' : 'bg-white border-zinc-200 shadow-sm'}`}>
                  <h2 className="text-lg font-bold tracking-tight mb-4 flex items-center space-x-2">
                    <FileText className="h-5 w-5 text-emerald-400" />
                    <span>Key Market Realities</span>
                  </h2>
                  <div className="space-y-4">
                    {data.executiveSummary.map((bullet, idx) => (
                      <div key={idx} className="flex items-start space-x-3">
                        <span className="rounded-full bg-emerald-500/10 p-1 text-emerald-400 mt-0.5">
                          <CheckCircle2 className="h-4 w-4" />
                        </span>
                        <p className={`text-sm ${isDarkMode ? 'text-zinc-300' : 'text-zinc-700'}`}>{bullet}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Quick Action items checklist */}
                <div className={`p-6 rounded-xl border ${isDarkMode ? 'bg-zinc-950 border-zinc-850' : 'bg-white border-zinc-200 shadow-sm'}`}>
                  <h2 className="text-lg font-bold tracking-tight mb-4 flex items-center space-x-2">
                    <TrendingUp className="h-5 w-5 text-emerald-400" />
                    <span>Priority Actions</span>
                  </h2>
                  <div className="space-y-3">
                    {data.actionItems.map((item, idx) => (
                      <div key={idx} className={`p-3 rounded-lg border flex items-center justify-between text-sm ${isDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-zinc-50 border-zinc-250 shadow-sm'}`}>
                        <div className="flex items-center space-x-3">
                          <input type="checkbox" className="rounded border-zinc-800 text-emerald-500 focus:ring-emerald-500" />
                          <span className={isDarkMode ? 'text-zinc-300' : 'text-zinc-700'}>{item.task}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className={`px-2 py-0.5 rounded text-xs font-semibold ${item.priority === 'High' ? 'bg-rose-500/10 text-rose-400' : 'bg-yellow-500/10 text-yellow-400'}`}>{item.priority}</span>
                          <span className="text-zinc-500 text-xs font-medium">Owner: {item.owner}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 2. Customer Profile Panel */}
            {activeTab === "customer" && (
              <div className="space-y-8">
                {/* Personas cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {data.personas.map((persona, idx) => (
                    <div key={idx} className={`p-6 rounded-xl border flex flex-col justify-between ${isDarkMode ? 'bg-zinc-950 border-zinc-850' : 'bg-white border-zinc-200 shadow-sm'}`}>
                      <div>
                        <div className="flex justify-between items-start">
                          <h3 className="font-bold text-base">{persona.name}</h3>
                          <span className="text-xs px-2 py-0.5 rounded-full border border-zinc-800 bg-zinc-900 text-zinc-400 font-medium">{persona.role}</span>
                        </div>
                        
                        <div className="mt-4 space-y-3">
                          <div>
                            <span className="text-xs text-zinc-500 font-semibold uppercase tracking-wide">Primary Goals</span>
                            <ul className="list-disc pl-5 text-sm mt-1 space-y-1 text-zinc-400">
                              {persona.goals.map((g, i) => <li key={i}>{g}</li>)}
                            </ul>
                          </div>

                          <div className="mt-3">
                            <span className="text-xs text-zinc-500 font-semibold uppercase tracking-wide">Key Frustrations</span>
                            <ul className="list-disc pl-5 text-sm mt-1 space-y-1 text-zinc-400">
                              {persona.frustrations.map((f, i) => <li key={i}>{f}</li>)}
                            </ul>
                          </div>
                        </div>
                      </div>

                      <div className="mt-4 pt-4 border-t border-zinc-800/50">
                        <span className="text-xs text-zinc-500 font-semibold uppercase tracking-wide">Dream Outcome</span>
                        <p className="text-sm text-zinc-300 mt-1">{persona.outcomes[0]}</p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Jobs To Be Done Matrix */}
                <div className={`p-6 rounded-xl border ${isDarkMode ? 'bg-zinc-950 border-zinc-850' : 'bg-white border-zinc-200 shadow-sm'}`}>
                  <h2 className="text-lg font-bold tracking-tight mb-4 flex items-center space-x-2">
                    <Target className="h-5 w-5 text-emerald-400" />
                    <span>Jobs-To-Be-Done Framework</span>
                  </h2>
                  <div className="space-y-4">
                    {data.jtbd.map((job, idx) => (
                      <div key={idx} className={`p-4 rounded-lg border ${isDarkMode ? 'bg-zinc-900/50 border-zinc-850' : 'bg-zinc-50 border-zinc-200 shadow-sm'}`}>
                        <div className="flex items-center space-x-2 mb-2">
                          <span className={`px-2.5 py-0.5 rounded text-xs font-semibold ${
                            job.dimension === 'Functional' ? 'bg-blue-500/10 text-blue-400' :
                            job.dimension === 'Emotional' ? 'bg-rose-500/10 text-rose-400' : 'bg-purple-500/10 text-purple-400'
                          }`}>{job.dimension} Job</span>
                        </div>
                        <p className="text-sm font-semibold tracking-tight mb-2">"{job.statement}"</p>
                        <p className="text-xs italic text-zinc-500">Evidence: "{job.evidence}"</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 3. Community Insights Panel */}
            {activeTab === "community" && (
              <div className="space-y-8">
                {/* Sentiment Breakdown */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Chart Card */}
                  <div className={`p-6 rounded-xl border md:col-span-2 flex flex-col justify-between ${isDarkMode ? 'bg-zinc-950 border-zinc-850' : 'bg-white border-zinc-200 shadow-sm'}`}>
                    <div>
                      <h3 className="font-bold text-sm tracking-tight mb-4">Sentiment Distribution</h3>
                    </div>
                    <div className="h-52 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={data.sentiment}
                            cx="50%"
                            cy="50%"
                            innerRadius={50}
                            outerRadius={80}
                            paddingAngle={3}
                            dataKey="value"
                          >
                            {data.sentiment.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                          </Pie>
                          <Tooltip formatter={(value) => `${value}%`} />
                          <Legend />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* Detail Panel */}
                  <div className={`p-6 rounded-xl border ${isDarkMode ? 'bg-zinc-950 border-zinc-850' : 'bg-white border-zinc-200 shadow-sm'}`}>
                    <h3 className="font-bold text-sm tracking-tight mb-4">Dominant Themes</h3>
                    <div className="space-y-4">
                      {data.sentiment.map((s, idx) => (
                        <div key={idx} className="flex justify-between items-start">
                          <div className="flex items-center space-x-2">
                            <span className="h-3 w-3 rounded-full" style={{ backgroundColor: s.color }}></span>
                            <span className="text-xs font-semibold">{s.name}</span>
                          </div>
                          <div className="text-right">
                            <span className="text-xs font-bold block">{s.value}%</span>
                            <span className="text-[10px] text-zinc-500 block truncate max-w-[130px]">{s.theme}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Common Topics Chart */}
                <div className={`p-6 rounded-xl border ${isDarkMode ? 'bg-zinc-950 border-zinc-850' : 'bg-white border-zinc-200 shadow-sm'}`}>
                  <h3 className="font-bold text-sm tracking-tight mb-4">Most Discussed Topics</h3>
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={[
                          { name: "Output Quality", count: 42 },
                          { name: "Subscription Costs", count: 28 },
                          { name: "Onboarding UX", count: 24 },
                          { name: "Integrations/API", count: 18 },
                          { name: "Autosave/Stability", count: 12 }
                        ]}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                        <XAxis dataKey="name" stroke="#52525b" fontSize={11} />
                        <YAxis stroke="#52525b" fontSize={11} />
                        <Tooltip />
                        <Bar dataKey="count" fill="#10b981" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            )}

            {/* 4. Pain Points Panel */}
            {activeTab === "pain" && (
              <div className="space-y-6">
                {filteredPains.map((pain) => (
                  <div key={pain.id} className={`p-6 rounded-xl border ${isDarkMode ? 'bg-zinc-950 border-zinc-850' : 'bg-white border-zinc-200 shadow-sm'}`}>
                    <div className="flex justify-between items-start border-b border-zinc-900/50 pb-4 mb-4">
                      <div>
                        <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wide">Pain #{pain.id}</span>
                        <h3 className="font-bold text-lg tracking-tight mt-0.5">{pain.name}</h3>
                      </div>
                      <div className="flex space-x-2">
                        <span className={`px-2 py-0.5 rounded text-xs font-semibold ${
                          pain.severity === 'Critical' ? 'bg-rose-500/10 text-rose-400' : 'bg-yellow-500/10 text-yellow-400'
                        }`}>{pain.severity} Severity</span>
                        <span className="px-2 py-0.5 rounded text-xs font-semibold bg-zinc-900 text-zinc-400 border border-zinc-800">Freq: {pain.frequency} mentions</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-3">
                        <div>
                          <span className="text-xs text-zinc-500 font-semibold uppercase tracking-wide">Surface Complaint</span>
                          <p className="text-sm mt-0.5 text-zinc-300">"{pain.surfaceComplaint}"</p>
                        </div>
                        <div>
                          <span className="text-xs text-zinc-500 font-semibold uppercase tracking-wide">Root Cause</span>
                          <p className="text-sm mt-0.5 text-zinc-300">{pain.rootCause}</p>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <div>
                          <span className="text-xs text-zinc-500 font-semibold uppercase tracking-wide">Hidden Cost</span>
                          <p className="text-sm mt-0.5 text-zinc-300">{pain.hiddenCost}</p>
                        </div>
                        <div>
                          <span className="text-xs text-zinc-500 font-semibold uppercase tracking-wide">Current Workaround</span>
                          <p className="text-sm mt-0.5 text-zinc-300">{pain.workaround}</p>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 pt-4 border-t border-zinc-900/50">
                      <span className="text-xs text-zinc-500 font-semibold uppercase tracking-wide">Verbatim Evidence</span>
                      <div className="space-y-2 mt-2">
                        {pain.evidence.map((quote, idx) => (
                          <blockquote key={idx} className="border-l-2 border-zinc-700 pl-4 py-0.5 text-xs italic text-zinc-400">
                            "{quote}"
                          </blockquote>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* 5. Vocabulary Panel */}
            {activeTab === "language" && (
              <div className="space-y-6">
                <div className={`p-6 rounded-xl border ${isDarkMode ? 'bg-zinc-950 border-zinc-850' : 'bg-white border-zinc-200 shadow-sm'}`}>
                  <h3 className="font-bold text-sm tracking-tight mb-4">Customer Language Glossary</h3>
                  
                  {/* Table */}
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-zinc-800 text-zinc-500 uppercase tracking-wide">
                          <th className="py-3 px-4">Term</th>
                          <th className="py-3 px-4">Meaning</th>
                          <th className="py-3 px-4">Emotional Charge</th>
                          <th className="py-3 px-4 text-right">Frequency</th>
                        </tr>
                      </thead>
                      <tbody>
                        {data.vocabulary.map((vocab, idx) => (
                          <tr key={idx} className="border-b border-zinc-900/50 hover:bg-zinc-900/10">
                            <td className="py-3 px-4 font-bold text-emerald-400">{vocab.term}</td>
                            <td className={`py-3 px-4 ${isDarkMode ? 'text-zinc-300' : 'text-zinc-700'}`}>{vocab.meaning}</td>
                            <td className="py-3 px-4">
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase ${
                                vocab.charge === 'negative' ? 'bg-rose-500/10 text-rose-400' : 'bg-emerald-500/10 text-emerald-400'
                              }`}>{vocab.charge}</span>
                            </td>
                            <td className="py-3 px-4 text-right text-zinc-500 font-semibold">{vocab.frequency}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Banned vs Preferred comparison */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className={`p-6 rounded-xl border ${isDarkMode ? 'bg-zinc-950 border-zinc-850' : 'bg-white border-zinc-200 shadow-sm'}`}>
                    <h3 className="font-bold text-sm tracking-tight mb-4 text-rose-400">Forbidden AI Vocabulary</h3>
                    <div className="flex flex-wrap gap-2">
                      {["delve", "tapestry", "leverage", "robust", "seamless", "elevate", "supercharge"].map((word, i) => (
                        <span key={i} className="px-2.5 py-1 rounded bg-rose-500/10 text-rose-400 text-xs border border-rose-500/20 font-mono">{word}</span>
                      ))}
                    </div>
                  </div>

                  <div className={`p-6 rounded-xl border ${isDarkMode ? 'bg-zinc-950 border-zinc-850' : 'bg-white border-zinc-200 shadow-sm'}`}>
                    <h3 className="font-bold text-sm tracking-tight mb-4 text-emerald-400">Preferred Customer Language</h3>
                    <div className="flex flex-wrap gap-2">
                      {["use", "stare at blank page", "janky integration", "bait and switch", "flat price"].map((word, i) => (
                        <span key={i} className="px-2.5 py-1 rounded bg-emerald-500/10 text-emerald-400 text-xs border border-emerald-500/20 font-mono">{word}</span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 6. Messaging Assets Panel */}
            {activeTab === "messaging" && (
              <div className="space-y-6">
                {/* Positioning Statement Card */}
                <div className={`p-6 rounded-xl border ${isDarkMode ? 'bg-zinc-950 border-zinc-850' : 'bg-white border-zinc-200 shadow-sm'}`}>
                  <h3 className="font-bold text-sm tracking-tight mb-2">Core Positioning Statement</h3>
                  <blockquote className="text-base font-semibold italic text-zinc-300 border-l-4 border-emerald-400 pl-6 py-2 my-4">
                    {data.messaging.positioning}
                  </blockquote>
                </div>

                {/* Landing page copy blocks */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Headlines */}
                  <div className={`p-6 rounded-xl border ${isDarkMode ? 'bg-zinc-950 border-zinc-850' : 'bg-white border-zinc-200 shadow-sm'}`}>
                    <h3 className="font-bold text-sm tracking-tight mb-4">Landing Page Headlines (PAS)</h3>
                    <div className="space-y-4">
                      {data.messaging.headlines.map((headline, idx) => (
                        <div key={idx} className="flex justify-between items-start text-xs border-b border-zinc-900 pb-3">
                          <span className="text-zinc-500 mr-2 font-mono">#{idx+1}</span>
                          <p className="flex-1 font-bold text-sm tracking-tight">"{headline}"</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Hooks */}
                  <div className={`p-6 rounded-xl border ${isDarkMode ? 'bg-zinc-950 border-zinc-850' : 'bg-white border-zinc-200 shadow-sm'}`}>
                    <h3 className="font-bold text-sm tracking-tight mb-4">High-Impact Ad Hooks</h3>
                    <div className="space-y-4">
                      {data.messaging.hooks.map((hook, idx) => (
                        <div key={idx} className="flex justify-between items-start text-xs border-b border-zinc-900 pb-3">
                          <span className="text-zinc-500 mr-2 font-mono">#{idx+1}</span>
                          <p className="flex-1 font-bold text-sm tracking-tight">"{hook}"</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 7. Competitor Analysis Panel */}
            {activeTab === "competitors" && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {data.competitors.map((comp, idx) => (
                    <div key={idx} className={`p-6 rounded-xl border ${isDarkMode ? 'bg-zinc-950 border-zinc-850' : 'bg-white border-zinc-200 shadow-sm'}`}>
                      <h3 className="font-extrabold text-base tracking-tight mb-4">{comp.name}</h3>
                      
                      <div className="space-y-3 text-xs">
                        <div>
                          <span className="font-bold text-emerald-400 uppercase tracking-wide">Key Strengths</span>
                          <ul className="list-disc pl-5 mt-1 text-zinc-400 space-y-1">
                            {comp.strengths.map((s, i) => <li key={i}>{s}</li>)}
                          </ul>
                        </div>

                        <div>
                          <span className="font-bold text-rose-400 uppercase tracking-wide">Primary Weaknesses</span>
                          <ul className="list-disc pl-5 mt-1 text-zinc-400 space-y-1">
                            {comp.weaknesses.map((w, i) => <li key={i}>{w}</li>)}
                          </ul>
                        </div>

                        <div>
                          <span className="font-bold text-zinc-400 uppercase tracking-wide">Core Vulnerabilities & Gaps</span>
                          <ul className="list-disc pl-5 mt-1 text-zinc-400 space-y-1">
                            {comp.gaps.map((g, i) => <li key={i}>{g}</li>)}
                          </ul>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 8. Opportunities & Recommendations Panel */}
            {activeTab === "opportunities" && (
              <div className="space-y-8">
                {/* Opportunities List */}
                <div className="space-y-6">
                  {filteredOpp.map((opp) => (
                    <div key={opp.id} className={`p-6 rounded-xl border ${isDarkMode ? 'bg-zinc-950 border-zinc-850' : 'bg-white border-zinc-200 shadow-sm'}`}>
                      <div className="flex justify-between items-start border-b border-zinc-900/50 pb-4 mb-4">
                        <div>
                          <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Opportunity #{opp.id}</span>
                          <h3 className="font-extrabold text-lg tracking-tight mt-0.5">{opp.name}</h3>
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className="px-2 py-0.5 rounded text-xs font-bold bg-zinc-900 border border-zinc-800 text-emerald-400 font-mono">Score: {opp.score}/45</span>
                          <span className="text-zinc-500 text-xs font-medium">Linked: {opp.connectedPain}</span>
                        </div>
                      </div>

                      <div className="space-y-3 text-sm">
                        <div>
                          <span className="text-xs text-zinc-500 font-bold uppercase tracking-wider block">Market Gap</span>
                          <p className="mt-0.5 text-zinc-350">{opp.gap}</p>
                        </div>
                        <div>
                          <span className="text-xs text-zinc-500 font-bold uppercase tracking-wider block">Strategic Recommendation</span>
                          <p className="mt-0.5 text-zinc-350">{opp.recommendation}</p>
                        </div>
                        <div className="pt-2 border-t border-zinc-900/30">
                          <span className="text-xs text-zinc-500 font-bold uppercase tracking-wider block">Evidence Quote</span>
                          <p className="mt-0.5 italic text-zinc-400">"{opp.evidence}"</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Overall Recommendations */}
                <div className={`p-6 rounded-xl border ${isDarkMode ? 'bg-zinc-950 border-zinc-850' : 'bg-white border-zinc-200 shadow-sm'}`}>
                  <h3 className="font-bold text-sm tracking-tight mb-4">Product & GTM Recommendations</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
                    {["Product", "Marketing", "Competitive"].map((recType, idx) => {
                      const list = recType === "Product" ? data.recommendations.product :
                                   recType === "Marketing" ? data.recommendations.marketing :
                                   data.recommendations.competitive;
                      return (
                        <div key={idx} className="space-y-2">
                          <span className="font-bold text-xs uppercase tracking-wider text-emerald-400">{recType}</span>
                          <ul className="list-disc pl-5 text-xs text-zinc-400 space-y-1">
                            {list.map((r, i) => <li key={i}>{r}</li>)}
                          </ul>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

          </section>
        </div>
      </main>

      {/* Footer */}
      <footer className={`border-t py-8 text-center text-xs text-zinc-500 mt-12 transition-colors duration-200 ${isDarkMode ? 'border-zinc-850 bg-zinc-950' : 'border-zinc-200 bg-white'}`}>
        <p>CustomerMind Dashboard — Generated on {new Date().toLocaleDateString()}</p>
        <p className="mt-1">Turn community conversations into customer intelligence.</p>
      </footer>
    </div>
  );
}
