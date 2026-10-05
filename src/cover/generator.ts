/**
 * AI Cover Letter Generator
 *
 * Generates a concise, honest cover letter from resume text + job description.
 * Uses Gemini via the centralized client.
 */

import { callGemini, GeminiResult, isDemoMode } from "../ai/gemini";
import { getDemoCoverLetter } from "../ai/demo";

const SYSTEM = `You are an expert career coach helping candidates write professional cover letters.

Rules:
- 3 short paragraphs maximum (opening, value proposition, closing).
- Be specific — reference the company name and role.
- Never invent skills or experience not mentioned in the resume.
- Professional, warm, and direct tone.
- No "Dear Hiring Manager" — use an engaging opening line instead.
- End with a clear call to action.
- Total length: 150-220 words.`;

export type CoverLetterResult =
  | { ok: true; letter: string }
  | { ok: false; error: string };

/**
 * Generate a cover letter.
 *
 * @param resumeText  Extracted plain text from the candidate's resume.
 * @param jd          Job description text.
 * @param company     Company name (e.g. "Linear").
 * @param role        Job title (e.g. "Product Designer").
 */
export async function generateCoverLetter(
  resumeText: string,
  jd: string,
  company: string,
  role: string,
): Promise<CoverLetterResult> {
  if (!resumeText || resumeText.trim().length < 50) {
    return { ok: false, error: "Resume text is too short to generate a cover letter." };
  }
  if (!jd || jd.trim().length < 40) {
    return { ok: false, error: "Job description is too short." };
  }

  // Demo mode: return sample letter when no API key is configured
  if (await isDemoMode()) {
    return getDemoCoverLetter(company, role);
  }

  const message = `Company: ${company}\nRole: ${role}\n\nRESUME:\n${resumeText.slice(0, 2000)}\n\nJOB DESCRIPTION:\n${jd.slice(0, 1500)}`;

  const result: GeminiResult = await callGemini(SYSTEM, message);

  if (!result.ok) return { ok: false, error: result.error };

  return { ok: true, letter: result.text.trim() };
}
