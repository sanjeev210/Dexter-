/** Client for the optional Dexter AI explanation worker. */

import { API_URL } from '@/config';

export interface AiExplanationRequest {
  word: string;
  level: string;
  pos: string;
  meaning: string;
  example?: string;
  language?: 'en' | 'hi';
}

export interface AiExplanation {
  explanation_en: string;
  explanation_hi: string;
  examples: string[];
  tip_en: string;
  tip_hi: string;
}

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export function isAiConfigured(): boolean {
  return API_URL.length > 0;
}

export async function explainWord(
  request: AiExplanationRequest,
  signal?: AbortSignal
): Promise<AiExplanation> {
  if (!API_URL) {
    throw new ApiError('AI explanations are not configured', 0);
  }

  let response: Response;
  try {
    response = await fetch(`${API_URL}/explain`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request),
      signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error;
    throw new ApiError('Could not reach the AI service', 0);
  }

  if (!response.ok) {
    let message = `AI service returned ${response.status}`;
    try {
      const body = (await response.json()) as { error?: string };
      if (body.error) message = body.error;
    } catch {
      // Keep the HTTP status message.
    }
    throw new ApiError(message, response.status);
  }

  const data = (await response.json()) as Partial<AiExplanation>;
  return {
    explanation_en: data.explanation_en ?? '',
    explanation_hi: data.explanation_hi ?? '',
    examples: Array.isArray(data.examples) ? data.examples.filter(item => typeof item === 'string') : [],
    tip_en: data.tip_en ?? '',
    tip_hi: data.tip_hi ?? '',
  };
}
