import fs from 'fs';
import path from 'path';
import { logger } from '../../utils/logger/index.js';

interface LLMResponse {
  content: string;
  error?: string;
}

/**
 * Executes the CustomerMind analysis pipeline by sending the raw Reddit data to the LLM
 */
export async function analyzeWithLLM(rawData: string, systemPromptPath: string): Promise<LLMResponse> {
  const geminiKey = process.env.GEMINI_API_KEY;
  const claudeKey = process.env.ANTHROPIC_API_KEY;

  if (!geminiKey && !claudeKey) {
    return {
      content: '',
      error: 'Missing API Key. Please configure GEMINI_API_KEY or ANTHROPIC_API_KEY in your environment variables.'
    };
  }

  // Load the system prompt instruction
  let systemInstruction = '';
  try {
    systemInstruction = fs.readFileSync(systemPromptPath, 'utf-8');
  } catch (err) {
    return {
      content: '',
      error: `Failed to load CustomerMind system prompt from: ${systemPromptPath}. Details: ${(err as Error).message}`
    };
  }

  logger.info('Sending raw community data to LLM for analysis (this might take 20-40 seconds)...');

  if (geminiKey) {
    logger.verbose('Using Gemini API (gemini-2.5-flash)...');
    return await callGeminiAPI(rawData, systemInstruction, geminiKey);
  } else {
    logger.verbose('Using Anthropic Claude API (claude-3-5-sonnet-latest)...');
    return await callClaudeAPI(rawData, systemInstruction, claudeKey!);
  }
}

async function callGeminiAPI(input: string, systemInstruction: string, apiKey: string): Promise<LLMResponse> {
  // Use gemini-2.5-flash for speed and reliability, fallback to beta endpoint if needed
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
  
  const payload = {
    contents: [
      {
        parts: [
          { text: `Analyze the following raw community conversations using the CustomerMind three-stage pipeline rules:\n\n${input}` }
        ]
      }
    ],
    systemInstruction: {
      parts: [
        { text: systemInstruction }
      ]
    },
    generationConfig: {
      temperature: 0.2,
      maxOutputTokens: 8192
    }
  };

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    if (!res.ok) {
      const errText = await res.text();
      return {
        content: '',
        error: `Gemini API returned status ${res.status}: ${errText}`
      };
    }

    const data = await res.json() as any;
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) {
      return {
        content: '',
        error: 'Gemini API response did not contain text output.'
      };
    }

    return { content: text };
  } catch (err) {
    return {
      content: '',
      error: `Gemini API fetch error: ${(err as Error).message}`
    };
  }
}

async function callClaudeAPI(input: string, systemInstruction: string, apiKey: string): Promise<LLMResponse> {
  const url = 'https://api.anthropic.com/v1/messages';
  
  const payload = {
    model: 'claude-3-5-sonnet-256001022', // Standard Claude 3.5 Sonnet
    max_tokens: 8000,
    system: systemInstruction,
    messages: [
      {
        role: 'user',
        content: `Analyze the following raw community conversations using the CustomerMind three-stage pipeline rules:\n\n${input}`
      }
    ],
    temperature: 0.2
  };

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify(payload)
    });

    if (!res.ok) {
      const errText = await res.text();
      return {
        content: '',
        error: `Claude API returned status ${res.status}: ${errText}`
      };
    }

    const data = await res.json() as any;
    const text = data?.content?.[0]?.text;
    if (!text) {
      return {
        content: '',
        error: 'Claude API response did not contain text output.'
      };
    }

    return { content: text };
  } catch (err) {
    return {
      content: '',
      error: `Claude API fetch error: ${(err as Error).message}`
    };
  }
}
