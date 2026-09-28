export type RequirementCategory =
  | "skills"
  | "tools"
  | "role"
  | "education"
  | "experience"
  | "certifications"
  | "responsibilities";

export type RawRequirement = {
  id: string;
  label: string;
  category: RequirementCategory;
  weight: number; // 1 (secondary / soft skill) to 3 (core technical / role / tool)
  patterns: string[]; // Aliases or regex patterns used for matching
};

export type MatchedRequirement = {
  id: string;
  label: string;
  category: RequirementCategory;
  weight: number;
  evidence?: string;
};

export type MissingRequirement = {
  id: string;
  label: string;
  category: RequirementCategory;
  weight: number;
};

export type MatchResult = {
  score: number; // Integer between 0 and 100
  headline: string; // e.g. "Strong alignment", "Promising alignment"
  summary: string; // Explainable sentence
  matchedRequirements: MatchedRequirement[];
  missingRequirements: MissingRequirement[];
  recommendations: string[];
  totalRequirements: number;
  matchedCount: number;
  totalWeight: number;
  earnedWeight: number;
};
