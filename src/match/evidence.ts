import { matchPhrase } from "./matcherUtils";

/**
 * Searches the resume text for the most informative, relevant sentence or bullet point
 * that evidences the matched requirement.
 */
export function findEvidence(
  resumeText: string,
  patterns: string[],
): string | undefined {
  if (!resumeText || !patterns.length) return undefined;

  const lines = resumeText
    .split(/\r?\n/)
    .map((l) => l.trim().replace(/^[-•*–\d.)\s]+/, ""))
    .filter((l) => l.length > 5);

  // Check lines first (preserves resume bullet point context)
  for (const line of lines) {
    for (const pattern of patterns) {
      if (matchPhrase(line, pattern)) {
        return cleanSnippet(line);
      }
    }
  }

  // Fallback: sentence-level split
  const sentences = resumeText
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim().replace(/^[-•*–\d.)\s]+/, ""))
    .filter((s) => s.length > 5);

  for (const sentence of sentences) {
    for (const pattern of patterns) {
      if (matchPhrase(sentence, pattern)) {
        return cleanSnippet(sentence);
      }
    }
  }

  return undefined;
}

function cleanSnippet(raw: string): string {
  const normalized = raw.replace(/\s+/g, " ").trim();
  if (normalized.length <= 110) {
    return normalized;
  }
  return normalized.slice(0, 107).trim() + "…";
}
