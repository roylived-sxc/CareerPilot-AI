/**
 * AI Demo Mode — CareerPilot AI
 *
 * Realistic pre-written sample outputs shown when no Gemini API key is
 * configured. This lets teachers / reviewers experience all AI features
 * without needing to set up an account.
 *
 * All content is clearly labelled "DEMO" in the UI.
 */

import { RewriteResult } from "../resume/rewriter";
import { CoverLetterResult } from "../cover/generator";
import { InterviewResult } from "../interview/coach";
import { CareerAdviceResult } from "./careerAdvisor";

// ─── Bullet Rewriter Demos ────────────────────────────────────────────────────

/**
 * Returns 3 realistic improved bullet alternatives.
 * We rotate through a bank of examples so repeated taps feel fresh.
 */
const REWRITE_BANK: [string, string, string][] = [
  [
    "Designed and shipped a responsive dashboard used by 12,000+ monthly active users, reducing support tickets by 34%.",
    "Led end-to-end UX design of core analytics dashboard, improving task completion rate by 28% across 12K users.",
    "Crafted data-driven dashboard UI, collaborating with engineering to cut load time by 40% and boost user retention.",
  ],
  [
    "Built RESTful API endpoints using Node.js and Express, handling 50K daily requests with 99.9% uptime.",
    "Developed and maintained scalable backend services in Node.js, supporting 50K+ daily transactions across three products.",
    "Engineered high-availability REST APIs with Node.js, achieving sub-100ms response times at 50K requests per day.",
  ],
  [
    "Managed a cross-functional team of 6 engineers and 2 designers to deliver a product launch two weeks ahead of schedule.",
    "Led a 8-person cross-functional team through full product lifecycle, delivering MVP three sprints ahead of deadline.",
    "Coordinated engineering and design teams across two time zones to ship product launch on accelerated 6-week timeline.",
  ],
  [
    "Improved test coverage from 42% to 87% by introducing automated unit and integration testing across the codebase.",
    "Increased code coverage from 42% to 87% by authoring 340+ unit and integration tests using Jest and React Testing Library.",
    "Established automated testing culture, writing comprehensive test suite that caught 23 critical bugs before production.",
  ],
  [
    "Collaborated with stakeholders to gather requirements and translate them into actionable product features.",
    "Facilitated discovery workshops with 12 stakeholders, distilling insights into a prioritised roadmap of 18 features.",
    "Partnered with product and business teams to define requirements, reducing scope creep by 40% across two quarters.",
  ],
];

let rewriteIndex = 0;
export function getDemoRewrites(_detected: string): RewriteResult {
  const set = REWRITE_BANK[rewriteIndex % REWRITE_BANK.length];
  rewriteIndex++;
  return { ok: true, suggestions: set };
}

// ─── Cover Letter Demo ────────────────────────────────────────────────────────

export function getDemoCoverLetter(
  company: string,
  role: string,
): CoverLetterResult {
  const co = company || "your company";
  const r = role || "this role";
  const letter = `The opportunity to join ${co} as ${r} stood out immediately — not because of the job title, but because of the problem your team is solving. I've spent the past three years building products at the intersection of design and engineering, and the challenges described in your posting are exactly the kind I thrive on.

My background combines hands-on technical execution with strategic product thinking. I've led cross-functional teams to ship features used by tens of thousands of users, reduced onboarding drop-off by 31% through targeted UX improvements, and built internal tooling that saved the team an estimated four hours per engineer per week. I'm comfortable owning a project end-to-end — from scoping and stakeholder alignment through to launch and iteration.

I'd love to bring that same energy to ${co}. I'm particularly excited about the direction your team is heading and believe my experience would let me contribute meaningfully from day one. I'd welcome the chance to talk more — thank you for your time and consideration.`;

  return { ok: true, letter };
}

// ─── Interview Questions Demo ─────────────────────────────────────────────────

export function getDemoInterviewPack(): InterviewResult {
  return {
    ok: true,
    pack: {
      behavioral: [
        {
          q: "Tell me about a time you had to deliver a project under a tight deadline. How did you prioritise?",
          hint: "Use STAR: describe the constraint, your triage decision, and measurable outcome.",
        },
        {
          q: "Describe a situation where you disagreed with a stakeholder. How did you handle it?",
          hint: "Show you can advocate for your position while staying collaborative and data-driven.",
        },
        {
          q: "Give an example of a time you failed. What did you learn and how did you apply it?",
          hint: "Own the failure cleanly, focus heavily on the learning and subsequent success.",
        },
      ],
      technical: [
        {
          q: "Walk me through how you would approach optimising a slow-loading web application.",
          hint: "Cover profiling, network waterfall, bundle size, caching — show a systematic process.",
        },
        {
          q: "How do you ensure code quality and maintainability on a fast-moving team?",
          hint: "Mention code review practices, test coverage targets, linting, documentation standards.",
        },
        {
          q: "Explain the difference between synchronous and asynchronous operations and when you'd use each.",
          hint: "Concrete example beats theory — reference a project where the choice mattered.",
        },
      ],
      roleSpecific: [
        {
          q: "How do you balance user needs against business constraints when scoping a feature?",
          hint: "Show you understand both sides — ideally reference a real trade-off you navigated.",
        },
        {
          q: "Describe your process for going from a vague brief to a shipped product.",
          hint: "Walk through discovery → definition → design → build → measure — be specific.",
        },
        {
          q: "What metrics would you use to measure success for the first feature you ship here?",
          hint: "Pick 1–2 outcome metrics (not output), explain why they connect to the business goal.",
        },
      ],
    },
  };
}

// ─── Career Advisor Demo ──────────────────────────────────────────────────────

export function getDemoCareerAdvice(): CareerAdviceResult {
  return {
    ok: true,
    advice: {
      skillsToLearn: [
        "System design — understanding scalability trade-offs is increasingly expected at senior levels",
        "Data analysis with SQL or Python — product and engineering roles increasingly require metric fluency",
        "Technical writing — clear documentation and RFCs dramatically increase your influence on a team",
      ],
      roleAdvice:
        "Your application history shows a strong pattern of targeting product-adjacent roles at growth-stage companies. That's a competitive but rewarding path. The candidates who break through consistently demonstrate both execution (shipped features, measurable impact) and strategic thinking (why this feature, what did you learn). Tighten the story in your resume to show that progression explicitly.",
      applicationTips: [
        "Your match scores suggest strong keyword coverage but the recommendations show gaps in leadership and cross-functional experience — add a line to your summary that addresses this directly",
        "Apply within the first 48 hours of a posting going live — early applicants are statistically reviewed more thoroughly at most companies",
        "For roles where your score is below 70%, consider reaching out to a team member on LinkedIn before applying — a referral dramatically increases interview rates",
      ],
      marketInsight:
        "The roles you're targeting are high-demand and competitive — hiring has been selective but steady. Companies in this space heavily weight portfolio evidence and async communication skills, so make sure both are prominent in your application materials.",
    },
  };
}
