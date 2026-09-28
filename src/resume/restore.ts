import type { Resume } from "../model";
import { analyzeResume } from "./analysis";
import { readableText } from "./extract";
/** Upgrade metadata-only v1 resumes without discarding saved applications. Never trust a persisted score. */
export function restoreResume(value: Resume | null): Resume | null {
  if (!value) return null;
  const base: Resume = { name: value.name, size: value.size, selectedAt: value.selectedAt };
  if (typeof value.text !== "string" || !["txt", "docx", "pdf"].includes(value.format || "")) return base;
  try {
    const text = readableText(value.text);
    return { ...base, text, format: value.format, source: value.source === "demo" ? "demo" : "upload", ...(value.analysis ? { analysis: analyzeResume(text) } : {}) };
  } catch { return base; }
}
