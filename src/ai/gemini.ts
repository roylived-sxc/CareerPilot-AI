/**
 * Gemini AI client — CareerPilot AI
 *
 * Single integration point for all Gemini API calls.
 *
 * Key resolution priority (highest → lowest):
 *   1. Key saved at runtime via AI Settings screen (AsyncStorage)
 *   2. EXPO_PUBLIC_GEMINI_API_KEY environment variable (.env file)
 *   3. geminiApiKey in app.json extra (EAS builds)
 *
 * All calls gracefully return { ok: false } when no key is present,
 * so the app never crashes if AI is not configured.
 * An in-memory cache avoids duplicate API calls within a session.
 * Token usage is logged to console in __DEV__ mode only.
 */

import Constants from "expo-constants";
import AsyncStorage from "@react-native-async-storage/async-storage";

// ─── Config ──────────────────────────────────────────────────────────────────

const AI_KEY_STORAGE = "careerpilot:gemini_key";
const missingKeyListeners = new Set<() => void>();

export function subscribeMissingApiKeyPrompt(listener: () => void): () => void {
  missingKeyListeners.add(listener);
  return () => missingKeyListeners.delete(listener);
}

function promptForMissingApiKey(): void {
  missingKeyListeners.forEach((listener) => listener());
}

/**
 * Interactions API is Google's unified interface for Gemini models and agents.
 * Gemini 3.8 Flash is Google's workhorse model for high-speed, cost-effective generation.
 */
const PRIMARY_MODEL = "gemini-3.8-flash";
const INTERACTIONS_URL =
  "https://generativelanguage.googleapis.com/v1beta/interactions";
const FALLBACK_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent";

/** Conservative token limit — keeps costs low on the free tier */
const MAX_TOKENS = 1024;

// ─── Types ────────────────────────────────────────────────────────────────────

export type GeminiResult =
  | { ok: true; text: string }
  | { ok: false; error: string };

// ─── Key resolution ───────────────────────────────────────────────────────────

/**
 * Resolves the Gemini API key at call time.
 * Priority: AsyncStorage runtime key → env var → app.json extra.
 */
async function resolveApiKey(): Promise<string> {
  // 1. Runtime key set via AI Settings screen
  try {
    const stored = await AsyncStorage.getItem(AI_KEY_STORAGE);
    if (stored && stored.trim()) return stored.trim();
  } catch {
    // AsyncStorage not available — ignore
  }
  // 2. Expo .env file (EXPO_PUBLIC_ prefix makes it available at runtime)
  const envKey =
    typeof process !== "undefined"
      ? ((process.env as Record<string, string | undefined>)
          .EXPO_PUBLIC_GEMINI_API_KEY ?? "")
      : "";
  if (envKey) return envKey;
  // 3. app.json extra (useful for EAS builds with secrets)
  return (Constants.expoConfig?.extra?.geminiApiKey as string | undefined) ?? "";
}

// ─── Simple in-memory cache ───────────────────────────────────────────────────

const cache = new Map<string, string>();

function cacheKey(sys: string, msg: string): string {
  const combined = `${sys}||${msg}`;
  let hash = 0;
  for (let i = 0; i < combined.length; i++) {
    hash = (hash * 31 + combined.charCodeAt(i)) >>> 0;
  }
  return String(hash);
}

// ─── Response Parser ─────────────────────────────────────────────────────────

function extractGeneratedText(data: any): string {
  if (!data) return "";

  // 1. Interactions API steps array (timeline/agentic output)
  if (Array.isArray(data.steps) && data.steps.length > 0) {
    for (let i = data.steps.length - 1; i >= 0; i--) {
      const step = data.steps[i];
      if (step.type === "model_output" && Array.isArray(step.content)) {
        for (const item of step.content) {
          if (item?.type === "text" && item.text) {
            return String(item.text).trim();
          }
          if (typeof item === "string" && item.trim()) {
            return item.trim();
          }
        }
      }
      if (typeof step.text === "string" && step.text.trim()) {
        return step.text.trim();
      }
    }
  }

  // 2. Interactions API direct text fields
  if (typeof data.outputText === "string" && data.outputText.trim()) {
    return data.outputText.trim();
  }
  if (typeof data.output_text === "string" && data.output_text.trim()) {
    return data.output_text.trim();
  }

  // 3. Interactions API outputs collection
  if (Array.isArray(data.outputs) && data.outputs.length > 0) {
    const last = data.outputs[data.outputs.length - 1];
    if (typeof last === "string" && last.trim()) return last.trim();
    if (last?.text && typeof last.text === "string") return last.text.trim();
    if (last?.content?.parts?.[0]?.text) {
      return String(last.content.parts[0].text).trim();
    }
  }

  // 4. generateContent candidates format (legacy/fallback compatibility)
  if (Array.isArray(data.candidates) && data.candidates.length > 0) {
    const part = data.candidates[0]?.content?.parts?.[0];
    if (part?.text) return String(part.text).trim();
  }

  return "";
}

// ─── Core call ────────────────────────────────────────────────────────────────

/**
 * Make an AI generation call using Google's Interactions API with Gemini 3.8 Flash.
 *
 * @param systemInstruction  System prompt to guide the model's role and tone.
 * @param userMessage        The actual user message / task content.
 * @param useCache           Reuse cached response for identical inputs (default true).
 */
export async function callGemini(
  systemInstruction: string,
  userMessage: string,
  useCache = true,
): Promise<GeminiResult> {
  const apiKey = await resolveApiKey();

  if (!apiKey) {
    promptForMissingApiKey();
    return {
      ok: false,
      error:
        "No Gemini API key found. Go to Home → AI Settings to add your free key from aistudio.google.com.",
    };
  }

  const key = cacheKey(systemInstruction, userMessage);
  if (useCache && cache.has(key)) {
    return { ok: true, text: cache.get(key)! };
  }

  try {
    // 1. Primary attempt: Google Interactions API (Gemini 3.8 Flash) with transient retry
    let lastErrorMsg = "";
    const maxAttempts = 3;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      const response = await fetch(
        `${INTERACTIONS_URL}?key=${encodeURIComponent(apiKey)}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": apiKey,
          },
          body: JSON.stringify({
            model: PRIMARY_MODEL,
            input: userMessage,
            system_instruction: systemInstruction,
            generation_config: {
              max_output_tokens: MAX_TOKENS,
              temperature: 0.4,
              thinking_level: "low",
            },
            store: false,
          }),
        },
      );

      if (response.ok) {
        const data = await response.json();
        const text = extractGeneratedText(data);
        if (text) {
          if (__DEV__) {
            console.log(`[Gemini Interactions API] Model: ${PRIMARY_MODEL} success.`);
          }
          if (useCache) cache.set(key, text);
          return { ok: true, text };
        }
      }

      // If unauthorized or bad credentials, fail immediately without retry
      if (response.status === 401 || response.status === 403) {
        const err = await response.json().catch(() => ({}));
        const msg = (err as any)?.error?.message ?? `HTTP ${response.status}`;
        return { ok: false, error: `Gemini API authentication error: ${msg}` };
      }

      // If high demand (503) or rate limit (429), retry with backoff
      if (response.status === 503 || response.status === 429) {
        const err = await response.json().catch(() => ({}));
        lastErrorMsg = (err as any)?.error?.message ?? `HTTP ${response.status}`;
        if (attempt < maxAttempts) {
          await new Promise((resolve) => setTimeout(resolve, attempt * 1200));
          continue;
        }
      } else {
        const err = await response.json().catch(() => ({}));
        lastErrorMsg = (err as any)?.error?.message ?? `HTTP ${response.status}`;
        break;
      }
    }

    // 2. Fallback attempt via generateContent endpoint if Interactions API failed
    if (__DEV__) {
      console.warn(
        `[Gemini] Interactions API failed (${lastErrorMsg}). Trying fallback endpoint...`,
      );
    }

    const fallbackResponse = await fetch(
      `${FALLBACK_URL}?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemInstruction }] },
          contents: [{ role: "user", parts: [{ text: userMessage }] }],
          generationConfig: {
            maxOutputTokens: MAX_TOKENS,
            temperature: 0.4,
            candidateCount: 1,
          },
        }),
      },
    );

    if (fallbackResponse.ok) {
      const fallbackData = await fallbackResponse.json();
      const fallbackText = extractGeneratedText(fallbackData);
      if (fallbackText) {
        if (useCache) cache.set(key, fallbackText);
        return { ok: true, text: fallbackText };
      }
    }

    return {
      ok: false,
      error: `Gemini API error: ${lastErrorMsg || `HTTP ${fallbackResponse.status}`}`,
    };
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : "Network error";
    return { ok: false, error: `Connection error: ${message}` };
  }
}

/** Returns true if a Gemini API key is available (async check). */
export async function isAIConfigured(): Promise<boolean> {
  const key = await resolveApiKey();
  return !!key;
}

/**
 * Returns true when NO key is configured — signals feature modules to
 * return realistic demo data instead of showing an error.
 */
export async function isDemoMode(): Promise<boolean> {
  const key = await resolveApiKey();
  if (!key) promptForMissingApiKey();
  return !key;
}

/** Clear the in-memory prompt cache (e.g. after key change). */
export function clearAICache(): void {
  cache.clear();
}
