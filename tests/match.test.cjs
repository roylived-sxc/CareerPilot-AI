const ts = require("typescript");
const fs = require("node:fs");
require.extensions[".ts"] = (module, filename) => {
  const { outputText } = ts.transpileModule(fs.readFileSync(filename, "utf8"), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
  });
  module._compile(outputText, filename);
};
const test = require("node:test");
const assert = require("node:assert/strict");

const { matchResumeToJob } = require("../src/match/matcher.ts");
const { matchPhrase } = require("../src/match/matcherUtils.ts");
const { demoText } = require("../src/resume/demo.ts");
const { sampleJD } = require("../src/model.ts");

test("1. Strongly matching resume + JD produces high score and evidence", () => {
  const strongResume = `
ALEX MORGAN
Product Designer | Portfolio: https://alexmorgan.design

SUMMARY
Senior Product Designer with 6 years of experience in product design, lead user research, and design systems.

EXPERIENCE
Lead Product Designer, Acme Corp | 2021–Present
- Created wireframes and interactive prototypes in Figma for responsive digital experiences.
- Led user research and usability testing sessions with over 50 customers.
- Spearheaded company-wide accessibility (WCAG 2.1 AA) compliance across web apps.
- Built reusable component library and design systems used by 40+ engineers.
- Fostered cross-functional collaboration with engineering and product teams to ship 5 products.
- Data-informed design: analyzed metrics and customer conversion to optimize user flows.
- Maintained an active portfolio of shipped products.
- Strong communication and presentation skills in stakeholder reviews.

EDUCATION
Bachelor of Design | 2018
`;

  const result = matchResumeToJob(strongResume, sampleJD);
  assert.ok(result.score >= 85, `Expected score >= 85, got ${result.score}`);
  assert.equal(result.headline, "Strong alignment");
  assert.ok(result.matchedRequirements.length >= 8);
  assert.ok(result.matchedRequirements.some((r) => r.label.includes("Figma")));
  assert.ok(
    result.matchedRequirements.some(
      (r) => r.evidence && r.evidence.includes("Figma"),
    ),
  );
});

test("2. Weakly matching resume + JD produces low/moderate score", () => {
  const weakResume = `
TAYLOR REED
Data Analyst | Bengaluru

SUMMARY
Entry level data analyst. Strong communication skills with peers.

EXPERIENCE
Junior Analyst | 2023-2024
- Assisted in reporting spreadsheets.
`;

  const result = matchResumeToJob(weakResume, sampleJD);
  assert.ok(
    result.score < 30,
    `Expected weak score (< 30), got ${result.score}`,
  );
  assert.ok(
    result.missingRequirements.length > result.matchedRequirements.length,
  );
  assert.ok(
    ["Limited alignment", "No alignment detected"].includes(result.headline),
  );
});

test("3. Completely unrelated resume + JD produces 0% score", () => {
  const nurseResume = `
SARAH CONNOR
Registered Nurse | Acute Care Specialist

EXPERIENCE
Staff Nurse, City General Hospital | 2020-Present
- Monitored patient vitals in intensive care unit (ICU).
- Administered medication, managed IV drips, and performed phlebotomy.
- Handled triage, clinical patient documentation, and BLS emergencies.

EDUCATION
Bachelor of Science in Nursing | 2019
`;

  const result = matchResumeToJob(nurseResume, sampleJD);
  assert.equal(result.score, 0);
  assert.equal(result.headline, "No alignment detected");
  assert.equal(result.matchedCount, 0);
  assert.equal(result.missingRequirements.length, result.totalRequirements);
});

test("4. Case differences do not change the match score", () => {
  const jdUpper = sampleJD.toUpperCase();
  const jdLower = sampleJD.toLowerCase();

  const res1 = matchResumeToJob(demoText, jdUpper);
  const res2 = matchResumeToJob(demoText, jdLower);
  const res3 = matchResumeToJob(demoText, sampleJD);

  assert.equal(res1.score, res2.score);
  assert.equal(res2.score, res3.score);
  assert.equal(res1.matchedCount, res3.matchedCount);
});

test("5. Empty or invalid input throws meaningful errors", () => {
  assert.throws(
    () => matchResumeToJob("", sampleJD),
    /resume contains no readable text/i,
  );
  assert.throws(
    () => matchResumeToJob("Short", sampleJD),
    /resume contains no readable text/i,
  );
  assert.throws(
    () => matchResumeToJob(demoText, ""),
    /at least 40 characters/i,
  );
  assert.throws(
    () => matchResumeToJob(demoText, "Too short JD"),
    /at least 40 characters/i,
  );
});

test("6. Requirement in JD but absent from resume appears in missingRequirements with ethical recommendation", () => {
  const jdWithCloud = `
We are seeking a Backend Engineer with strong expertise in AWS and Terraform.
You will be responsible for deploying scalable microservices, containerization, and monitoring.
Experience with Python, REST APIs, and database migrations is required.
`;

  const pythonOnlyResume = `
DEVELOPER JANE
Backend Developer with Python and REST APIs experience.
Built backend services with Python, Flask, and PostgreSQL. Created REST APIs.
`;

  const result = matchResumeToJob(pythonOnlyResume, jdWithCloud);
  const missingLabels = result.missingRequirements.map((r) => r.label);

  assert.ok(
    missingLabels.some((l) => l.includes("AWS")),
    "AWS should be missing",
  );

  // Recommendations should never advise fabrication
  for (const rec of result.recommendations) {
    assert.ok(
      !rec.toLowerCase().includes("fabricate"),
      "Must not suggest fabrication",
    );
    assert.ok(
      !rec.toLowerCase().includes("fake"),
      "Must not suggest fabrication",
    );
  }

  const awsRec = result.recommendations.find((r) => r.includes("AWS"));
  assert.ok(awsRec, "Should generate recommendation for missing AWS");
  assert.ok(
    awsRec.includes("If you have experience with AWS"),
    `Expected ethical phrasing, got: ${awsRec}`,
  );
});

test("7. Determinism: Same resume + same JD always produces the exact same score and result", () => {
  const first = matchResumeToJob(demoText, sampleJD);
  for (let i = 0; i < 5; i++) {
    const next = matchResumeToJob(demoText, sampleJD);
    assert.equal(first.score, next.score);
    assert.deepEqual(first.matchedRequirements, next.matchedRequirements);
    assert.deepEqual(first.missingRequirements, next.missingRequirements);
    assert.deepEqual(first.recommendations, next.recommendations);
  }
});

test("8. Demo resume + sample JD produces a realistic, explainable match", () => {
  const result = matchResumeToJob(demoText, sampleJD);

  // Demo candidate is a Product Designer with Figma & wireframes, but missing accessibility & portfolio
  assert.ok(
    result.score >= 50 && result.score <= 75,
    `Expected score between 50 and 75, got ${result.score}`,
  );
  assert.ok(result.matchedRequirements.some((r) => r.label.includes("Figma")));
  assert.ok(
    result.matchedRequirements.some((r) =>
      r.label.includes("Product Designer"),
    ),
  );
  assert.ok(
    result.missingRequirements.some((r) => r.label.includes("Accessibility")),
  );
});

test("9. Avoids naive substring matching false positives", () => {
  // Java vs JavaScript
  assert.equal(
    matchPhrase("Experienced in JavaScript and Node", "Java"),
    false,
  );
  assert.equal(matchPhrase("Experienced in Java and Spring", "Java"), true);

  // React vs Reactive
  assert.equal(
    matchPhrase("Builds reactive microservices with Akka", "React"),
    false,
  );
  assert.equal(
    matchPhrase("Builds web apps with React and Redux", "React"),
    true,
  );

  // AI vs Email / Detail
  assert.equal(
    matchPhrase("Send an email with more details to apply", "AI"),
    false,
  );
  assert.equal(
    matchPhrase("Applied AI and machine learning techniques", "AI"),
    true,
  );

  // C++ vs C# vs C
  assert.equal(matchPhrase("Embedded systems in C++20", "C++"), true);
  assert.equal(
    matchPhrase("Enterprise development in C# and .NET", "C++"),
    false,
  );
});
