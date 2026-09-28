export const ANALYSIS_VERSION = 1;
export const sectionLabels = {
  contact: "Contact information", summary: "Summary / objective", education: "Education",
  skills: "Skills", experience: "Work experience", projects: "Projects",
  certifications: "Certifications", achievements: "Achievements",
};
export type SectionKey = keyof typeof sectionLabels;
export type Suggestion = { title: string; detected: string; why: string; improvement: string };
export type ResumeAnalysis = {
  version: number; score: number; wordCount: number;
  sections: Record<SectionKey, string>;
  breakdown: { name: string; earned: number; possible: number; evidence: string }[];
  suggestions: Suggestion[];
};
const aliases: Record<string, SectionKey> = {
  contact: "contact", "contact information": "contact", "contact details": "contact",
  summary: "summary", "professional summary": "summary", profile: "summary", objective: "summary", "career objective": "summary", "professional profile": "summary",
  education: "education", "academic background": "education", qualifications: "education",
  skills: "skills", "technical skills": "skills", "core competencies": "skills", "key skills": "skills",
  experience: "experience", "work experience": "experience", "professional experience": "experience", "employment history": "experience",
  projects: "projects", "personal projects": "projects", "academic projects": "projects", "selected projects": "projects",
  certifications: "certifications", certificates: "certifications", "licenses and certifications": "certifications",
  achievements: "achievements", awards: "achievements", "honors and awards": "achievements", accomplishments: "achievements",
};
const words = (text: string) => text.trim().split(/\s+/u).filter(Boolean).length;
export function detectSections(text: string): Record<SectionKey, string> {
  const sections = Object.fromEntries(Object.keys(sectionLabels).map(k => [k, ""])) as Record<SectionKey, string>;
  let current: SectionKey | null = null;
  for (const line of text.split(/\r?\n/)) {
    const cleaned = line.trim().replace(/^[#•\-\s]+/, "");
    const [heading, ...rest] = cleaned.split(":");
    const key = aliases[heading.trim().toLowerCase()];
    if (key) { current = key; sections[key] += rest.join(":") + "\n"; }
    else if (current) sections[current] += line + "\n";
  }
  const contact = text.split(/\r?\n/).filter(line => /[\w.+-]+@[\w.-]+\.[a-z]{2,}|(?:\+?\d[\d ().-]{6,}\d)|linkedin\.com|https?:\/\//i.test(line));
  sections.contact += contact.join("\n");
  for (const k of Object.keys(sections) as SectionKey[]) sections[k] = sections[k].trim();
  return sections;
}
/** Local English-language structure heuristics. Does not assess truth, employability or ATS compatibility. */
export function analyzeResume(text: string): ResumeAnalysis {
  const wordCount = words(text);
  if (wordCount < 10) throw new Error("Not enough readable text to analyze. Choose a text-based resume.");
  const sections = detectSections(text);
  const breakdown: ResumeAnalysis["breakdown"] = [];
  const suggestions: Suggestion[] = [];
  const add = (name: string, earned: number, possible: number, evidence: string, improvement: string, why: string) => {
    breakdown.push({ name, earned, possible, evidence });
    if (earned < possible) suggestions.push({ title: name, detected: evidence, why, improvement });
  };
  const email = /[\w.+-]+@[\w.-]+\.[a-z]{2,}/i.test(text);
  const phone = (text.match(/\+?\d[\d ().-]{6,}\d/g) || []).some(value => {
    const n = value.replace(/\D/g, "").length;
    return n >= 10 && n <= 15 && !/^\d{4}\s*[-–]\s*\d{4}$/.test(value);
  });
  add("Contact details", (email ? 10 : 0) + (phone ? 10 : 0), 20,
    `Email ${email ? "detected" : "not detected"}; phone ${phone ? "detected" : "not detected"}.`,
    "Include a current email and a contact phone number if appropriate. Check the extracted text if they are already present.", "Recruiters need a reliable way to reach you.");
  const structure = (sections.summary ? 5 : 0) + (sections.education ? 5 : 0) + (sections.skills ? 5 : 0) + (sections.experience || sections.projects ? 10 : 0);
  const missing = [!sections.summary && "summary", !sections.education && "education", !sections.skills && "skills", !(sections.experience || sections.projects) && "experience or projects"].filter(Boolean);
  add("Core sections", structure, 25, missing.length ? `Content not detected under: ${missing.join(", ")}.` : "Summary, education, skills and experience/projects detected.",
    "Use recognizable headings and relevant content. Include projects if you do not have employment experience; omit anything that does not apply.", "Clear sections make your background easier to scan.");
  const skillItems = sections.skills.split(/[,;|\n•]+/).map(s => s.trim()).filter(s => /\p{L}/u.test(s));
  add("Skills detail", Math.min(10, skillItems.length * 2), 10, `${skillItems.length} separated skill entries detected.`,
    "List relevant skills you actually possess, separated by commas, bullets or line breaks. Five entries earn full credit under this heuristic.", "Explicit skills make genuine capabilities easier to find.");
  const content = [sections.experience, sections.projects].filter(Boolean).join("\n");
  const descriptions = content.split("\n").map(l => l.trim().replace(/^[-•*–]\s*/, "")).filter(l => words(l) >= 8 && !/\b(?:19|20)\d{2}\s*[-–]/.test(l));
  const concise = descriptions.filter(l => words(l) <= 40);
  add("Description detail", Math.min(15, concise.length * 5), 15, `${concise.length} experience/project descriptions contain 8–40 words.`,
    "Write at least three concise descriptions of your own work: your contribution, context and outcome. Keep each around 8–40 words.", "Specific descriptions show what you contributed.");
  const action = /^(?:led|created|built|designed|developed|implemented|improved|reduced|increased|delivered|managed|launched|organized|analysed|analyzed|collaborated|contributed|synthesized|supported|researched|automated|coordinated|resolved|trained|achieved|maintained|wrote|tested|optimized)\b/i;
  const active = descriptions.filter(l => action.test(l)).length;
  add("Action-oriented language", Math.min(10, active * 5), 10, `${active} descriptions start with a recognized action verb.`,
    "Start descriptions with accurate verbs such as designed, supported, built or analyzed. Describe your actual level of ownership.", "Direct language clarifies your role.");
  const quantified = descriptions.filter(l => /\b(?:increased|reduced|improved|saved|delivered|supported|served|trained|managed|grew|achieved|launched|built|processed)\b/i.test(l) && /\d+(?:\.\d+)?\s*(?:%|percent\b|hours?\b|days?\b|users?\b|customers?\b|people\b|projects?\b|clients?\b|students?\b|members?\b)|[$€£₹]\s*\d+/i.test(l)).length;
  add("Measurable evidence", Math.min(10, quantified * 5), 10, `${quantified} descriptions include recognized outcomes or scope with numbers. Dates do not earn points.`,
    "Where appropriate, add verifiable outcomes or scope (for example users served or time saved). Never invent metrics. Qualitative results remain useful when numbers are unavailable.", "Evidence helps readers understand the scale of a contribution; numeric evidence is not relevant to every role.");
  const lengthScore = wordCount >= 200 && wordCount <= 800 ? 10 : wordCount >= 100 && wordCount <= 1200 ? 5 : 0;
  add("Content length", lengthScore, 10, `${wordCount} words extracted; the guideline is 200–800 words.`,
    wordCount < 200 ? "Add useful detail about your real background, without padding. Early-career resumes may reasonably be shorter." : "Prioritize relevant work and remove repetition. Academic and specialist CVs may reasonably be longer.", "Focused content balances context and readability.");
  return { version: ANALYSIS_VERSION, score: breakdown.reduce((n, r) => n + r.earned, 0), wordCount, sections, breakdown, suggestions };
}
