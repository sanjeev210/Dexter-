/**
 * Cloudflare Worker: optional AI word explanations for Dexter.
 *
 * Deploy:
 *   wrangler deploy
 *   wrangler secret put OPENAI_API_KEY
 *
 * The browser never sees the API key. Requests are validated and lightly
 * rate-limited per client IP.
 */

export interface Env {
  OPENAI_API_KEY?: string;
  OPENAI_BASE_URL?: string;
  OPENAI_MODEL?: string;
  ALLOWED_ORIGIN?: string;
}

interface ExplainRequest {
  word: string;
  level: string;
  pos: string;
  meaning: string;
  example?: string;
  language?: 'en' | 'hi';
}

interface ChatMessage {
  role: 'system' | 'user';
  content: string;
}

interface ChatCompletionResponse {
  choices?: {
    message?: {
      content?: string;
    };
  }[];
}

interface ExplanationPayload {
  explanation_en: string;
  explanation_hi: string;
  examples: string[];
  tip_en: string;
  tip_hi: string;
}

const RATE_LIMIT = 12;
const RATE_WINDOW_MS = 60_000;
const hits = new Map<string, { count: number; resetAt: number }>();

function corsHeaders(request: Request, env: Env): Record<string, string> {
  const origin = env.ALLOWED_ORIGIN ?? request.headers.get('Origin') ?? '*';
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
}

function jsonResponse(
  body: unknown,
  status: number,
  request: Request,
  env: Env
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...corsHeaders(request, env),
    },
  });
}

function isExplainRequest(value: unknown): value is ExplainRequest {
  if (!value || typeof value !== 'object') return false;
  const body = value as Record<string, unknown>;
  return (
    typeof body.word === 'string' &&
    body.word.length > 0 &&
    body.word.length <= 120 &&
    typeof body.level === 'string' &&
    typeof body.pos === 'string' &&
    typeof body.meaning === 'string' &&
    body.meaning.length <= 500 &&
    (body.example === undefined || typeof body.example === 'string') &&
    (body.language === undefined || body.language === 'en' || body.language === 'hi')
  );
}

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = hits.get(ip);
  if (!entry || entry.resetAt <= now) {
    hits.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > RATE_LIMIT;
}

function buildPrompt(body: ExplainRequest): ChatMessage[] {
  const languageHint = body.language === 'hi' ? 'Hindi' : 'English';
  return [
    {
      role: 'system',
      content:
        'You are a concise German tutor for Hindi and English speaking beginners. ' +
        'Return only valid JSON with keys explanation_en, explanation_hi, examples, tip_en, tip_hi. ' +
        'explanation_hi must be in Devanagari Hindi. examples must be 1-2 short German sentences with translations ' +
        'inside the string, e.g. "Ich lerne Deutsch. — I learn German."',
    },
    {
      role: 'user',
      content: [
        `Word: ${body.word}`,
        `CEFR level: ${body.level}`,
        `Part of speech: ${body.pos}`,
        `English meaning: ${body.meaning}`,
        body.example ? `Example: ${body.example}` : '',
        `Primary language: ${languageHint}`,
      ]
        .filter(Boolean)
        .join('\n'),
    },
  ];
}

function parseExplanation(content: string): ExplanationPayload {
  try {
    const parsed = JSON.parse(content) as Partial<ExplanationPayload>;
    return {
      explanation_en: typeof parsed.explanation_en === 'string' ? parsed.explanation_en : '',
      explanation_hi: typeof parsed.explanation_hi === 'string' ? parsed.explanation_hi : '',
      examples: Array.isArray(parsed.examples)
        ? parsed.examples.filter((item): item is string => typeof item === 'string')
        : [],
      tip_en: typeof parsed.tip_en === 'string' ? parsed.tip_en : '',
      tip_hi: typeof parsed.tip_hi === 'string' ? parsed.tip_hi : '',
    };
  } catch {
    return {
      explanation_en: content,
      explanation_hi: content,
      examples: [],
      tip_en: '',
      tip_hi: '',
    };
  }
}

async function explain(body: ExplainRequest, env: Env): Promise<ExplanationPayload> {
  if (!env.OPENAI_API_KEY) {
    throw new Error('AI service is not configured');
  }
  const baseUrl = (env.OPENAI_BASE_URL ?? 'https://api.openai.com/v1').replace(/\/$/, '');
  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.OPENAI_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: env.OPENAI_MODEL ?? 'gpt-4o-mini',
      temperature: 0.4,
      response_format: { type: 'json_object' },
      messages: buildPrompt(body),
    }),
  });

  if (!response.ok) {
    throw new Error(`Provider returned ${response.status}`);
  }

  const data = (await response.json()) as ChatCompletionResponse;
  const content = data.choices?.[0]?.message?.content;
  if (!content) throw new Error('Empty response from provider');
  return parseExplanation(content);
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const headers = corsHeaders(request, env);

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers });
    }
    if (request.method !== 'POST') {
      return jsonResponse({ error: 'Method not allowed' }, 405, request, env);
    }

    const url = new URL(request.url);
    if (url.pathname !== '/explain') {
      return jsonResponse({ error: 'Not found' }, 404, request, env);
    }

    const ip = request.headers.get('CF-Connecting-IP') ?? 'unknown';
    if (rateLimited(ip)) {
      return jsonResponse({ error: 'Too many requests. Try again in a minute.' }, 429, request, env);
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return jsonResponse({ error: 'Invalid JSON body' }, 400, request, env);
    }
    if (!isExplainRequest(body)) {
      return jsonResponse({ error: 'Invalid request fields' }, 400, request, env);
    }

    try {
      const explanation = await explain(body, env);
      return jsonResponse(explanation, 200, request, env);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'AI request failed';
      const status = message.includes('not configured') ? 503 : 502;
      return jsonResponse({ error: message }, status, request, env);
    }
  },
};
