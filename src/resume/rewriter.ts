/**
 * AI Bullet Point Rewriter
 *
 * Takes a weak resume bullet and returns 3 AI-improved alternatives.
 * Uses Gemini via the centralized client — respects the cache so the same
 * bullet is never sent twice in one session.
 */

import { callGemini, GeminiResult, isDemoMode } from "../ai/gemini";
import { getDemoRewrites } from "../ai/demo";

const SYSTEM = `You are a professional resume coach. You rewrite resume bullet points to be clearer, more impactful, and more specific, while staying 100% truthful to what the user provided.

Rules:
- Never invent achievements, numbers, or skills the user didn't mention.
- Use strong action verbs.
- Keep each bullet under 40 words.
- Return EXACTLY 3 alternatives, one per line, each starting with a dash (-).
- No extra commentary, no numbering, no headers — just 3 lines.`;

export type RewriteResult =
  | { ok: true; suggestions: [string, string, string] }
  | { ok: false; error: string };

/**
 * Rewrite a resume bullet point using Gemini.
 *
 * @param original  The existing bullet text from the user's resume.
 * @param context   Optional: current job title or role for better tailoring.
 */
export async function rewriteBullet(
  original: string,
  context?: string,
): Promise<RewriteResult> {
  if (!original || original.trim().length < 5) {
    return { ok: false, error: "Bullet is too short to rewrite." };
  }

  // Demo mode: return sample data when no API key is configured
  if (await isDemoMode()) {
    return getDemoRewrites(original);
  }

  const contextPart = context
    ? `The candidate is applying for a role as: ${context}.\n`
    : "";

  const message = `${contextPart}Rewrite this resume bullet:\n"${original.trim()}"`;

  const result: GeminiResult = await callGemini(SYSTEM, message);

  if (!result.ok) return { ok: false, error: result.error };

  const lines = result.text
    .split("\n")
    .map((l) => l.replace(/^[-•*]\s*/, "").trim())
    .filter((l) => l.length > 0)
    .slice(0, 3);

  if (lines.length < 3) {
    return { ok: false, error: "AI returned fewer than 3 suggestions. Try again." };
  }

  return {
    ok: true,
    suggestions: [lines[0], lines[1], lines[2]],
  };
}
