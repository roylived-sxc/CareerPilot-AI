/**
 * AI Interview Coach
 *
 * Generates likely interview questions + STAR-format answer starters
 * based on the user's resume and the target job description.
 */

import { callGemini, GeminiResult, isDemoMode } from "../ai/gemini";
import { getDemoInterviewPack } from "../ai/demo";

const SYSTEM = `You are an expert interview coach. Generate a realistic set of interview questions tailored to the candidate's background and the job description.

Return EXACTLY this JSON structure (no markdown fences, no extra text):
{
  "behavioral": [
    { "q": "question text", "hint": "1-line STAR starter tip" }
  ],
  "technical": [
    { "q": "question text", "hint": "1-line answer focus hint" }
  ],
  "roleSpecific": [
    { "q": "question text", "hint": "1-line hint" }
  ]
}

Rules:
- 3 questions per category (9 total)
- Questions must be realistic and based on the actual JD
- Hints must be concise (max 15 words)
- Pure JSON only — no preamble, no code blocks`;

export type InterviewQuestion = { q: string; hint: string };
export type InterviewPack = {
  behavioral: InterviewQuestion[];
  technical: InterviewQuestion[];
  roleSpecific: InterviewQuestion[];
};
export type InterviewResult =
  | { ok: true; pack: InterviewPack }
  | { ok: false; error: string };

/**
 * Generate interview questions for a role.
 *
 * @param resumeText  Plain text extracted from the candidate's resume.
 * @param jd          Job description text.
 */
export async function generateInterviewQuestions(
  resumeText: string,
  jd: string,
): Promise<InterviewResult> {
  if (!resumeText || resumeText.trim().length < 50) {
    return { ok: false, error: "Resume text too short for interview prep." };
  }
  if (!jd || jd.trim().length < 40) {
    return { ok: false, error: "Job description too short." };
  }

  // Demo mode: return sample questions when no API key is configured
  if (await isDemoMode()) {
    return getDemoInterviewPack();
  }

  const message = `RESUME (excerpt):\n${resumeText.slice(0, 1500)}\n\nJOB DESCRIPTION:\n${jd.slice(0, 1500)}`;

  const result: GeminiResult = await callGemini(SYSTEM, message, true);

  if (!result.ok) return { ok: false, error: result.error };

  try {
    // Strip any accidental markdown code fences
    const cleaned = result.text
      .replace(/^```json\n?/i, "")
      .replace(/^```\n?/i, "")
      .replace(/```$/i, "")
      .trim();
    const pack = JSON.parse(cleaned) as InterviewPack;
    if (
      !Array.isArray(pack.behavioral) ||
      !Array.isArray(pack.technical) ||
      !Array.isArray(pack.roleSpecific)
    ) {
      throw new Error("Unexpected structure");
    }
    return { ok: true, pack };
  } catch {
    return {
      ok: false,
      error: "AI returned an unexpected format. Please try again.",
    };
  }
}
