/**
 * AI-Powered Job Description Requirement Extractor
 *
 * Replaces / augments the regex catalog approach with a real LLM extraction.
 * Falls back to the original regex extractor if AI is unavailable.
 */

import { callGemini, GeminiResult } from "../ai/gemini";
import { RawRequirement } from "./types";
import { extractRequirements } from "./extractor";

const SYSTEM = `You are an expert at parsing job descriptions. Extract all requirements as structured JSON.

Return a JSON array with NO extra text or markdown fences:
[
  { "id": "unique-kebab-id", "label": "Human readable label", "category": "skills|tools|role|responsibilities|education|certifications|experience", "weight": 1|2|3, "patterns": ["pattern1", "pattern2"] }
]

Rules:
- weight 3 = critical requirement, 2 = important, 1 = nice-to-have
- patterns = 2-4 short strings a resume might use to express this (lowercase)
- Extract 5-15 requirements
- Pure JSON array only`;

export type ExtractResult =
  | { ok: true; requirements: RawRequirement[]; source: "ai" | "regex" }
  | { ok: false; error: string };

/**
 * Extract requirements using Gemini, falling back to regex if AI fails.
 */
export async function extractRequirementsAI(
  jd: string,
): Promise<ExtractResult> {
  if (!jd || jd.trim().length < 40) {
    return { ok: false, error: "Job description too short." };
  }

  const result: GeminiResult = await callGemini(
    SYSTEM,
    `Extract requirements from this job description:\n\n${jd.slice(0, 3000)}`,
  );

  if (!result.ok) {
    // Graceful fallback to regex-based extractor
    const fallback = extractRequirements(jd);
    return { ok: true, requirements: fallback, source: "regex" };
  }

  try {
    const cleaned = result.text
      .replace(/^```json\n?/i, "")
      .replace(/^```\n?/i, "")
      .replace(/```$/i, "")
      .trim();
    const parsed = JSON.parse(cleaned) as RawRequirement[];
    if (!Array.isArray(parsed) || parsed.length === 0) throw new Error();
    // Sanitize: ensure all fields exist
    const sanitized: RawRequirement[] = parsed
      .filter(
        (r) =>
          r &&
          typeof r.id === "string" &&
          typeof r.label === "string" &&
          Array.isArray(r.patterns) &&
          r.patterns.length > 0,
      )
      .map((r) => ({
        id: r.id,
        label: r.label,
        category: r.category ?? "skills",
        weight: typeof r.weight === "number" ? Math.min(3, Math.max(1, r.weight)) : 2,
        patterns: r.patterns.map((p: string) => p.toLowerCase()),
      }));

    if (sanitized.length === 0) throw new Error("No valid requirements");
    return { ok: true, requirements: sanitized, source: "ai" };
  } catch {
    // Graceful fallback
    const fallback = extractRequirements(jd);
    return { ok: true, requirements: fallback, source: "regex" };
  }
}
