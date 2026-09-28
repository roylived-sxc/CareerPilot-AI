import { CATALOG } from "./catalog";
import { matchPhrase } from "./matcherUtils";
import { RawRequirement } from "./types";

export function extractRequirements(jobDescription: string): RawRequirement[] {
  if (!jobDescription || typeof jobDescription !== "string") {
    throw new Error("Job description is required.");
  }

  const trimmed = jobDescription.trim();
  if (trimmed.length < 40) {
    throw new Error("Add a job description with at least 40 characters.");
  }

  const requirements: RawRequirement[] = [];
  const addedIds = new Set<string>();

  // 1. Catalog-based extraction
  for (const item of CATALOG) {
    const matchedPattern = item.patterns.some((pattern) =>
      matchPhrase(trimmed, pattern),
    );

    if (matchedPattern && !addedIds.has(item.id)) {
      requirements.push(item);
      addedIds.add(item.id);
    }
  }

  // 2. Experience years detection (e.g., "5+ years of experience")
  const expMatch = trimmed.match(
    /\b(\d+\+?\s*years?(?:\s+of)?\s+experience(?:\s+in\s+([a-zA-Z\s&/]+?))?)\b/i,
  );
  if (expMatch && !addedIds.has("exp-years")) {
    const fullText = expMatch[1].trim();
    const num = expMatch[1].match(/\d+/)?.[0];
    const patterns = [fullText, `${num} years`, "years of experience"];
    requirements.push({
      id: "exp-years",
      label: fullText.charAt(0).toUpperCase() + fullText.slice(1),
      category: "experience",
      weight: 2,
      patterns,
    });
    addedIds.add("exp-years");
  }

  // 3. Explicit Degree Detection (if not covered by catalog)
  const degreeMatch = trimmed.match(
    /\b(bachelor'?s?|master'?s?|ph\.?d\.?|doctorate)\s+(?:degree\s+)?(?:in\s+([a-zA-Z\s&]+?))(?=[.,;\n]|\s+required|\s+or|\s+preferred)/i,
  );
  if (degreeMatch && !addedIds.has("dynamic-degree")) {
    const degreeTitle = degreeMatch[0].trim();
    requirements.push({
      id: "dynamic-degree",
      label: degreeTitle.charAt(0).toUpperCase() + degreeTitle.slice(1),
      category: "education",
      weight: 2,
      patterns: [degreeTitle, degreeMatch[1], "degree"],
    });
    addedIds.add("dynamic-degree");
  }

  // 4. Bullet points / Sentences fallback if very few requirements detected
  if (requirements.length < 3) {
    const lines = trimmed.split(/[\r\n•\-*–]+/).map((l) => l.trim());
    for (const line of lines) {
      if (line.length >= 20 && line.length <= 90) {
        // Look for requirement triggers
        if (
          /^(?:experience with|proficiency in|knowledge of|ability to|understanding of|responsible for|lead|build|design|develop|manage)\b/i.test(
            line,
          )
        ) {
          const id = `dyn-${line.slice(0, 15).toLowerCase().replace(/\W+/g, "-")}`;
          if (!addedIds.has(id)) {
            requirements.push({
              id,
              label: line.charAt(0).toUpperCase() + line.slice(1),
              category: "responsibilities",
              weight: 2,
              patterns: [line],
            });
            addedIds.add(id);
          }
        }
      }
      if (requirements.length >= 8) break;
    }
  }

  // 5. General fallback: if still zero requirements found, extract prominent words
  if (requirements.length === 0) {
    const words = trimmed
      .split(/\s+/)
      .map((w) => w.replace(/[^\w-]/g, "").toLowerCase())
      .filter(
        (w) =>
          w.length > 4 &&
          ![
            "about",
            "their",
            "there",
            "which",
            "would",
            "should",
            "could",
            "where",
            "other",
            "these",
            "looking",
            "working",
            "experience",
            "required",
            "responsible",
          ].includes(w),
      );
    const uniqueWords = Array.from(new Set(words)).slice(0, 5);
    uniqueWords.forEach((word) => {
      requirements.push({
        id: `kw-${word}`,
        label: word.charAt(0).toUpperCase() + word.slice(1),
        category: "skills",
        weight: 1,
        patterns: [word],
      });
    });
  }

  return requirements;
}
