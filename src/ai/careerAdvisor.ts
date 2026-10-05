/**
 * AI Career Path Advisor
 *
 * Analyses the user's application history + resume to suggest:
 * - Skills to learn next
 * - Role progression advice
 * - Application strategy tips
 */

import { callGemini, GeminiResult, isDemoMode } from "./gemini";
import { getDemoCareerAdvice } from "./demo";
import { Application } from "../model";

const SYSTEM = `You are an expert career advisor. Analyse the user's job application history and resume to provide specific, actionable career advice.

Return EXACTLY this JSON (no markdown, no extra text):
{
  "skillsToLearn": ["skill1", "skill2", "skill3"],
  "roleAdvice": "2-3 sentence career trajectory advice",
  "applicationTips": ["tip1", "tip2", "tip3"],
  "marketInsight": "1-2 sentence observation about the roles they are targeting"
}

Rules:
- skillsToLearn: exactly 3 skills, specific and actionable
- applicationTips: exactly 3 tips based on their actual history
- Be honest and constructive
- Pure JSON only`;

export type CareerAdvice = {
  skillsToLearn: string[];
  roleAdvice: string;
  applicationTips: string[];
  marketInsight: string;
};

export type CareerAdviceResult =
  | { ok: true; advice: CareerAdvice }
  | { ok: false; error: string };

/**
 * Generate career advice from the user's application history and resume.
 *
 * @param applications  All saved job applications.
 * @param resumeText    Plain text of the user's resume (optional but improves results).
 */
export async function getCareerAdvice(
  applications: Application[],
  resumeText?: string,
): Promise<CareerAdviceResult> {
  if (applications.length === 0) {
    return {
      ok: false,
      error: "Add at least one application to get career advice.",
    };
  }

  // Demo mode: return sample advice when no API key is configured
  if (await isDemoMode()) {
    return getDemoCareerAdvice();
  }

  const appSummary = applications
    .slice(0, 20) // Cap to avoid token overuse
    .map(
      (a) =>
        `- ${a.title} at ${a.company} (${a.status}, match: ${
          a.score !== null ? `${a.score}%` : "not scored"
        })`,
    )
    .join("\n");

  const resumePart = resumeText
    ? `\n\nRESUME EXCERPT:\n${resumeText.slice(0, 1000)}`
    : "";

  const message = `Applications (most recent 20):\n${appSummary}${resumePart}`;

  const result: GeminiResult = await callGemini(SYSTEM, message);

  if (!result.ok) return { ok: false, error: result.error };

  try {
    const cleaned = result.text
      .replace(/^```json\n?/i, "")
      .replace(/^```\n?/i, "")
      .replace(/```$/i, "")
      .trim();
    const advice = JSON.parse(cleaned) as CareerAdvice;
    if (
      !Array.isArray(advice.skillsToLearn) ||
      typeof advice.roleAdvice !== "string" ||
      !Array.isArray(advice.applicationTips) ||
      typeof advice.marketInsight !== "string"
    ) {
      throw new Error("Bad shape");
    }
    return { ok: true, advice };
  } catch {
    return {
      ok: false,
      error: "AI returned an unexpected format. Please try again.",
    };
  }
}
