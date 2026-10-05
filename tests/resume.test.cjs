const ts = require("typescript");
const fs = require("node:fs");
require.extensions[".ts"] = (module, filename) => {
  const { outputText } = ts.transpileModule(fs.readFileSync(filename, "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } });
  module._compile(outputText, filename);
};
const test = require("node:test");
const assert = require("node:assert/strict");
const { zipSync, strToU8 } = require("fflate");
const { analyzeResume, detectSections } = require("../src/resume/analysis.ts");
const { extractTextFile, extractDocx, readableText, MAX_BYTES } = require("../src/resume/extract.ts");
const { demoText, demoResume } = require("../src/resume/demo.ts");
const { restoreResume } = require("../src/resume/restore.ts");
const demo = analyzeResume(demoText);
test("demo is the actual fixture and score is reproducible from its deficits", () => {
  assert.equal(demoText.replace(/\r\n/g, "\n"), fs.readFileSync("assets/demo-resume.txt", "utf8").replace(/\r\n/g, "\n"));
  assert.deepEqual(analyzeResume(demoText), demo);
  assert.equal(demo.score, 65);
  assert.deepEqual(demo.breakdown.map(x => x.earned), [0,25,10,15,10,0,5]);
  assert.deepEqual(demo.suggestions.map(x => x.title), ["Contact details", "Measurable evidence", "Content length"]);
});
test("real contact and measurable evidence change score, dates do not", () => {
  const improved = demoText + "\nContact: alex@example.com | +91 98765 43210\nProjects\n- Improved onboarding completion by 20% through iterative testing with real customers.\n- Supported 50 users during migration by documenting workflows and resolving questions.\n";
  const result = analyzeResume(improved);
  assert.equal(result.breakdown[0].earned,20);
  assert.equal(result.breakdown[5].earned,10);
  assert.ok(result.score > demo.score);
  assert.equal(analyzeResume(demoText.replace("2023", "2025")).breakdown[5].earned,0);
});
test("detects all common sections and inline aliases, empty sections do not earn points", () => {
  const text = "Contact: alex@example.com\nProfessional Summary: A designer focused on useful products\nEducation: Bachelor of Design\nSkills: Research, Figma\nWork Experience: Designed useful products\nProjects: Created a portfolio\nCertifications: Example certificate\nAchievements: Example award";
  assert.ok(Object.values(detectSections(text)).every(Boolean));
  assert.equal(detectSections("Skills\nEducation\n").skills, "");
  assert.equal(analyzeResume("one two three four five six seven eight nine ten").score, 0);
});
test("UTF-8 TXT keeps actual Unicode content; rejects unreadable, oversized and binary content", () => {
  assert.equal(extractTextFile(strToU8(demoText)), demoText.trim().replace(/\r\n/g,"\n"));
  assert.throws(() => extractTextFile(new Uint8Array(MAX_BYTES + 1)), /10 MB/);
  assert.throws(() => readableText("empty"), /readable/);
  assert.throws(() => extractTextFile(strToU8("\x00" + demoText)), /reliably/);
  assert.throws(() => extractTextFile(new Uint8Array([255,254,65,0])), /UTF-8/);
  assert.throws(() => readableText("a ".repeat(80000)), /too long/);
});
const makeDocx = xml => zipSync({ "word/document.xml": strToU8(xml), "word/header1.xml": strToU8('<w:hdr xmlns:w="urn:w"><w:p><w:r><w:t>alex@example.com</w:t></w:r></w:p></w:hdr>') });
test("DOCX extracts paragraphs, split runs, tables, contact headers and entities", () => {
  const xml = '<w:document xmlns:w="urn:w"><w:body><w:p><w:r><w:t>SK</w:t></w:r><w:r><w:t>ILLS</w:t></w:r></w:p><w:tbl><w:tr><w:tc><w:p><w:r><w:t>Research &amp; design, writing, testing and collaboration with product teams and engineers</w:t></w:r></w:p></w:tc></w:tr></w:tbl></w:body></w:document>';
  const text = extractDocx(makeDocx(xml));
  assert.match(text,/SKILLS\n/); assert.match(text,/Research & design/); assert.match(text,/alex@example.com/);
  assert.ok(detectSections(text).skills);
});
test("DOCX rejects corrupt archives, malformed XML, entities, scans and expansion bombs", () => {
  assert.throws(() => extractDocx(strToU8("not a zip")), /DOCX could not/);
  assert.throws(() => extractDocx(makeDocx("<a>")), /Invalid document XML/);
  assert.throws(() => extractDocx(makeDocx('<!DOCTYPE a><a>test</a>')), /Invalid document XML/);
  assert.throws(() => extractDocx(makeDocx('<w:document xmlns:w="urn:w"/>')), /readable/);
  assert.throws(() => extractDocx(makeDocx("a".repeat(4*1024*1024+1))), /too large/);
});
test("storage upgrades keep metadata and recompute persisted scores from actual content", () => {
  const old = { name:"old.pdf", size:200, selectedAt:"2026-09-28" };
  assert.deepEqual(restoreResume(old),old);
  const saved = {...demoResume(), analysis:{score:100}};
  assert.equal(restoreResume(saved).analysis.score,65);
  assert.equal(restoreResume({...saved,text:"bad"}).text,undefined);
  assert.equal(restoreResume(null),null);
});
test("native PDF adapter reports when its native module is unavailable", async () => {
  const nativePath = require.resolve("expo-pdf-text-extract");
  const pdfPath = require.resolve("../src/resume/pdf.ts");
  const previousNative = require.cache[nativePath];
  require.cache[nativePath] = {
    id: nativePath,
    filename: nativePath,
    loaded: true,
    exports: { isAvailable: () => false, extractText: async () => "" },
  };
  delete require.cache[pdfPath];
  try {
    const { extractPdf } = require(pdfPath);
    await assert.rejects(
      extractPdf({ uri: "content://resume.pdf", bytes: strToU8("%PDF") }),
      /mobile build/,
    );
  } finally {
    delete require.cache[pdfPath];
    if (previousNative) require.cache[nativePath] = previousNative;
    else delete require.cache[nativePath];
  }
});
