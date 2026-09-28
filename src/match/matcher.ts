import { extractRequirements } from "./extractor";
import { findEvidence } from "./evidence";
import { matchPhrase } from "./matcherUtils";
import { generateRecommendations } from "./recommendations";
import { MatchedRequirement, MatchResult, MissingRequirement } from "./types";

/**
 * Deterministically compares extracted resume text against a job description.
 * Calculates an explainable score (0-100), extracts matched evidence,
 * flags missing requirements, and generates honest recommendations.
 */
export function matchResumeToJob(
  resumeText: string,
  jobDescription: string,
): MatchResult {
  if (
    !resumeText ||
    typeof resumeText !== "string" ||
    resumeText.trim().length < 10
  ) {
    throw new Error(
      "The selected resume contains no readable text. Please select or import a text-based resume.",
    );
  }

  if (
    !jobDescription ||
    typeof jobDescription !== "string" ||
    jobDescription.trim().length < 40
  ) {
    throw new Error("Add a job description with at least 40 characters.");
  }

  const requirements = extractRequirements(jobDescription);

  if (requirements.length === 0) {
    return {
      score: 0,
      headline: "No requirements detected",
      summary:
        "Could not identify clear requirements in the provided job description.",
      matchedRequirements: [],
      missingRequirements: [],
      recommendations: [
        "Ensure the job description contains specific responsibilities, skills, or qualifications.",
      ],
      totalRequirements: 0,
      matchedCount: 0,
      totalWeight: 0,
      earnedWeight: 0,
    };
  }

  const matchedRequirements: MatchedRequirement[] = [];
  const missingRequirements: MissingRequirement[] = [];

  let totalWeight = 0;
  let earnedWeight = 0;

  for (const req of requirements) {
    totalWeight += req.weight;

    const isMatch = req.patterns.some((pattern) =>
      matchPhrase(resumeText, pattern),
    );

    if (isMatch) {
      earnedWeight += req.weight;
      const evidence = findEvidence(resumeText, req.patterns);
      matchedRequirements.push({
        id: req.id,
        label: req.label,
        category: req.category,
        weight: req.weight,
        evidence,
      });
    } else {
      missingRequirements.push({
        id: req.id,
        label: req.label,
        category: req.category,
        weight: req.weight,
      });
    }
  }

  const rawScore = totalWeight > 0 ? (earnedWeight / totalWeight) * 100 : 0;
  const score = Math.max(0, Math.min(100, Math.round(rawScore)));

  let headline: string;
  if (score >= 80) {
    headline = "Strong alignment";
  } else if (score >= 60) {
    headline = "Promising alignment";
  } else if (score >= 40) {
    headline = "Moderate alignment";
  } else if (score > 0) {
    headline = "Limited alignment";
  } else {
    headline = "No alignment detected";
  }

  const summary = `${matchedRequirements.length} of ${requirements.length} identified requirements matched with evidence in your resume.`;
  const recommendations = generateRecommendations(
    missingRequirements,
    matchedRequirements.length,
    requirements.length,
  );

  return {
    score,
    headline,
    summary,
    matchedRequirements,
    missingRequirements,
    recommendations,
    totalRequirements: requirements.length,
    matchedCount: matchedRequirements.length,
    totalWeight,
    earnedWeight,
  };
}
