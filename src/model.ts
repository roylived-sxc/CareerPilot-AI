export const statuses = [
  "Saved",
  "Applied",
  "Assessment",
  "Interview",
  "Offer",
  "Rejected",
  "Withdrawn",
] as const;
export type Status = (typeof statuses)[number];
export type Application = {
  id: string;
  company: string;
  title: string;
  date: string;
  link: string;
  notes: string;
  score: number | null;
  status: Status;
  location: string;
};
export type Resume = { name: string; size: number; selectedAt: string; text?: string; format?: "txt" | "docx" | "pdf"; source?: "demo" | "upload"; analysis?: import("./resume/analysis").ResumeAnalysis };
export const sampleApplications: Application[] = [
  {
    id: "1",
    company: "Linear",
    title: "Product Designer",
    date: "2026-09-24",
    link: "https://linear.app/careers",
    notes:
      "Portfolio review with the design team. Prepare two end-to-end case studies.",
    score: 92,
    status: "Interview",
    location: "Remote",
  },
  {
    id: "2",
    company: "Notion",
    title: "Senior UX Designer",
    date: "2026-09-23",
    link: "https://www.notion.so/careers",
    notes: "Applied with the product design resume.",
    score: 86,
    status: "Applied",
    location: "San Francisco, CA",
  },
  {
    id: "3",
    company: "Spotify",
    title: "Product Designer, Growth",
    date: "2026-09-22",
    link: "https://www.lifeatspotify.com/jobs",
    notes: "Complete the take-home exercise this week.",
    score: 78,
    status: "Assessment",
    location: "New York, NY",
  },
  {
    id: "4",
    company: "Figma",
    title: "UX / UI Designer",
    date: "2026-09-21",
    link: "https://www.figma.com/careers/",
    notes: "Interesting opportunity on the editor team.",
    score: 89,
    status: "Saved",
    location: "Remote",
  },
  {
    id: "5",
    company: "Airbnb",
    title: "Experience Designer",
    date: "2026-09-19",
    link: "https://careers.airbnb.com/",
    notes: "Review the offer details and prepare questions.",
    score: 94,
    status: "Offer",
    location: "Remote",
  },
  {
    id: "6",
    company: "Stripe",
    title: "Product Designer",
    date: "2026-09-17",
    link: "https://stripe.com/jobs",
    notes: "Keep in touch for future opportunities.",
    score: 71,
    status: "Rejected",
    location: "Bengaluru, India",
  },
];
export const sampleJD =
  "We’re looking for a Product Designer to shape thoughtful digital experiences. You will lead user research, create wireframes and prototypes in Figma, and collaborate with engineering and product teams. Experience with design systems, accessibility, and data-informed design is essential. Strong communication and a portfolio of shipped products are required.";
export function validateApplication(
  app: Omit<Application, "id">,
): string | null {
  if (!app.company.trim() || !app.title.trim())
    return "Add a company name and job title.";
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(app.date) ||
    !Number.isFinite(Date.parse(app.date)) ||
    new Date(app.date).toISOString().slice(0, 10) !== app.date
  )
    return "Enter a valid date in YYYY-MM-DD format.";
  if (app.link && !/^https?:\/\/[^\s.]+(?:\.[^\s]+)+$/i.test(app.link))
    return "Use a complete job link starting with https:// or http://.";
  if (
    app.score !== null &&
    (!Number.isFinite(app.score) || app.score < 0 || app.score > 100)
  )
    return "Match score must be between 0 and 100.";
  return null;
}
export function statistics(apps: Application[]) {
  return {
    total: apps.length,
    active: apps.filter((a) =>
      ["Applied", "Assessment", "Interview"].includes(a.status),
    ).length,
    interviews: apps.filter((a) => a.status === "Interview").length,
    offers: apps.filter((a) => a.status === "Offer").length,
  };
}
export function isApplication(value: unknown): value is Application {
  if (!value || typeof value !== "object") return false;
  const a = value as Application;
  return (
    ["id", "company", "title", "date", "link", "notes", "location"].every(
      (k) => typeof (a as any)[k] === "string",
    ) &&
    statuses.includes(a.status) &&
    (a.score === null ||
      (typeof a.score === "number" &&
        Number.isFinite(a.score) &&
        a.score >= 0 &&
        a.score <= 100))
  );
}
