const { test } = require("node:test");
const assert = require("node:assert/strict");
const ts = require("typescript");
const fs = require("node:fs");
const vm = require("node:vm");
const source = fs.readFileSync(
  require("node:path").join(__dirname, "../src/model.ts"),
  "utf8",
);
const exportsObject = {};
vm.runInNewContext(ts.transpile(source, { module: ts.ModuleKind.CommonJS }), {
  exports: exportsObject,
  Date,
});
const { sampleApplications, statistics, validateApplication, isApplication } =
  exportsObject;
test("pipeline counts exclude saved and closed applications from active work", () => {
  const result = statistics(sampleApplications);
  assert.equal(result.total, 6);
  assert.equal(result.active, 3);
  assert.equal(result.interviews, 1);
  assert.equal(result.offers, 1);
  assert.equal(statistics([]).total, 0);
});
test("application form rejects missing fields, impossible dates, unsafe links and invalid scores", () => {
  const app = { ...sampleApplications[0] };
  assert.equal(validateApplication(app), null);
  for (const change of [
    { company: " " },
    { title: "" },
    { date: "2026-02-30" },
    { date: "bad date" },
    { link: "javascript:alert(1)" },
    { score: 101 },
    { score: -1 },
    { score: NaN },
  ])
    assert.ok(validateApplication({ ...app, ...change }));
  assert.equal(validateApplication({ ...app, score: null, link: "" }), null);
  assert.equal(
    validateApplication({ ...app, date: "2024-02-29", score: 0 }),
    null,
  );
});
test("saved-data validation rejects corruption instead of silently replacing records", () => {
  assert.ok(sampleApplications.every(isApplication));
  for (const value of [
    null,
    {},
    { ...sampleApplications[0], status: "Unknown" },
    { ...sampleApplications[0], score: "84" },
    { ...sampleApplications[0], notes: null },
  ])
    assert.equal(isApplication(value), false);
});
