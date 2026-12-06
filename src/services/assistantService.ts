import { findOfflineGuideAnswer, type TutorialVideoId } from '../data/tutorialVideos';
import type { ModuleId } from '../types';

export interface AssistantChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  source?: 'gemini' | 'guide';
  recommendedVideo?: TutorialVideoId;
  recommendedModule?: ModuleId;
}

export interface AssistantWorkspaceContext {
  activeModule: ModuleId;
  financialYear: string;
  grossSalary: number;
  oldTax: number;
  newTax: number;
  selectedRegime: 'old' | 'new';
  hasBasicPay: boolean;
}

export interface AssistantChatResponse {
  reply: string;
  source: 'gemini' | 'guide';
  recommendedVideo?: TutorialVideoId;
  recommendedModule?: ModuleId;
}

const clientAudioCache = new Map<string, string>();
let ttsServerCooldownUntil = 0;

/**
 * Queries the server-side Gemini AI Assistant (/api/assistant/chat).
 * - If hosted on a static platform without a Node backend (404 / HTML fallback), uses the built-in bilingual App Guide cleanly.
 * - If the backend returns an actual Gemini API error (400/403/429/500/503), throws a clear error message.
 */
export async function askAppAssistant(
  message: string,
  history: Array<{ role: 'user' | 'assistant'; text: string }>,
  language: 'kn' | 'en',
  appContext: AssistantWorkspaceContext,
): Promise<AssistantChatResponse> {
  try {
    const res = await fetch('/api/assistant/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, history, language, appContext }),
    });

    const contentType = res.headers.get('content-type') || '';

    // Static hosting (e.g., GitHub Pages) returns 404 or HTML instead of JSON for /api/*
    if (res.status === 404 || !contentType.includes('application/json')) {
      const guide = findOfflineGuideAnswer(message, language);
      return { ...guide, source: 'guide' };
    }

    const data = (await res.json()) as { reply?: string; error?: string };

    if (!res.ok) {
      throw new Error(data.error || `Assistant request failed (${res.status})`);
    }

    if (!data.reply) {
      throw new Error('Empty response from AI Assistant');
    }

    // Attach helpful quick-link metadata alongside the live Gemini answer
    const lower = `${message} ${data.reply}`.toLowerCase();
    let recommendedVideo: TutorialVideoId | undefined;
    let recommendedModule: ModuleId | undefined;

    if (lower.includes('form 16') || lower.includes('form no') || lower.includes('ಫಾರಂ 16') || lower.includes('ಒಂದೇ pdf') || lower.includes('single pdf')) {
      recommendedVideo = 'form16_guide';
      recommendedModule = lower.includes('single pdf') || lower.includes('ಒಂದೇ pdf') ? 'dashboard' : 'form_16';
    } else if (lower.includes('salary') || lower.includes('basic') || lower.includes('ವೇತನ') || lower.includes('apply') || lower.includes('increment')) {
      recommendedVideo = 'salary_guide';
      recommendedModule = 'annual_salary';
    }

    return {
      reply: data.reply,
      source: 'gemini',
      recommendedVideo,
      recommendedModule,
    };
  } catch (err: unknown) {
    // Only fall back to built-in guide if network fetch itself fails due to offline/static mode
    if (err instanceof TypeError) {
      const guide = findOfflineGuideAnswer(message, language);
      return { ...guide, source: 'guide' };
    }
    throw err;
  }
}

/**
 * Fetches high-clarity studio WAV audio from server-side Gemini TTS (/api/assistant/tts).
 * Returns null if running on static GitHub Pages or when server TTS quota is cooling down
 * (caller then seamlessly uses Indian Web Speech voice kn-IN / en-IN).
 */
export async function fetchSlideTtsAudioUrl(
  text: string,
  language: 'kn' | 'en',
  cacheKey?: string,
): Promise<string | null> {
  const key = `${language}:${cacheKey || text}`;
  const cached = clientAudioCache.get(key);
  if (cached) return cached;

  if (Date.now() < ttsServerCooldownUntil) {
    return null;
  }

  try {
    const res = await fetch('/api/assistant/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, language, cacheKey }),
    });

    const contentType = res.headers.get('content-type') || '';
    if (!res.ok || !contentType.includes('application/json')) {
      if (res.status === 429 || res.status === 503 || res.status === 404) {
        ttsServerCooldownUntil = Date.now() + 10 * 60 * 1000;
      }
      return null;
    }

    const data = (await res.json()) as {
      audioBase64?: string | null;
      mimeType?: string;
      fallbackToBrowserSpeech?: boolean;
    };

    if (data.fallbackToBrowserSpeech || !data.audioBase64) {
      ttsServerCooldownUntil = Date.now() + 10 * 60 * 1000;
      return null;
    }

    const binary = atob(data.audioBase64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    const blob = new Blob([bytes], { type: data.mimeType || 'audio/wav' });
    const url = URL.createObjectURL(blob);
    clientAudioCache.set(key, url);
    return url;
  } catch {
    ttsServerCooldownUntil = Date.now() + 5 * 60 * 1000;
    return null;
  }
}
