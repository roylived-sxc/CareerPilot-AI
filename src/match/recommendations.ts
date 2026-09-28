import { MissingRequirement } from "./types";

/**
 * Generates ethical, actionable suggestions based on identified gaps.
 * Strictly adheres to truthfulness: never suggests fabricating skills or credentials.
 */
export function generateRecommendations(
  missing: MissingRequirement[],
  matchedCount: number,
  totalCount: number,
): string[] {
  if (missing.length === 0) {
    return [
      "Your resume strongly covers all key requirements identified in this job description.",
      "Review the specific phrasing and terminology of the role to ensure your genuine achievements stand out.",
      "Prepare concrete examples and case studies demonstrating your impact for upcoming interviews.",
    ];
  }

  // Prioritize high-weight gaps first
  const sorted = [...missing].sort((a, b) => b.weight - a.weight);
  const recommendations: string[] = [];

  for (const item of sorted) {
    if (recommendations.length >= 3) break;

    switch (item.category) {
      case "tools":
      case "skills":
        recommendations.push(
          `If you have experience with ${item.label}, consider making it more visible in your resume.`,
        );
        break;

      case "role":
      case "responsibilities":
        recommendations.push(
          `If your background includes ${item.label.toLowerCase()}, describe specific projects where you demonstrated this.`,
        );
        break;

      case "education":
        recommendations.push(
          `If you hold a degree related to ${item.label.toLowerCase()}, ensure your education section clearly specifies the degree and field.`,
        );
        break;

      case "certifications":
        recommendations.push(
          `If you hold ${item.label} or an equivalent credential, ensure it is listed prominently under certifications.`,
        );
        break;

      case "experience":
        recommendations.push(
          `If you have relevant background in ${item.label.toLowerCase()}, clarify your project timeline and role scope.`,
        );
        break;

      default:
        recommendations.push(
          `If you have verifiable experience related to ${item.label.toLowerCase()}, ensure it is clearly reflected in your recent roles.`,
        );
        break;
    }
  }

  // Add an ethical anchor recommendation
  recommendations.push(
    "For skills or qualifications you do not possess, focus on building verifiable experience. Never claim unearned skills.",
  );

  return recommendations;
}
