const ts = require("typescript"),
  fs = require("node:fs"),
  vm = require("node:vm");
const test = require("node:test"),
  assert = require("node:assert/strict");
require.extensions[".ts"] = (m, f) =>
  m._compile(
    ts.transpileModule(fs.readFileSync(f, "utf8"), {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
      },
    }).outputText,
    f,
  );
const { createSaveQueue } = require("../src/saveQueue.ts");
const tick = () => new Promise((resolve) => setImmediate(resolve));
test("pending saves coalesce and cannot overwrite the newest snapshot", async () => {
  const calls = [],
    states = [],
    gates = [];
  const save = createSaveQueue(
    (data) => {
      calls.push(data);
      return new Promise((resolve) => gates.push(resolve));
    },
    (state) => states.push(state),
  );
  save(1);
  save(2);
  save(3);
  assert.deepEqual(calls, [1]);
  gates.shift()();
  await tick();
  assert.deepEqual(calls, [1, 3]);
  assert.equal(states.at(-1), "saving");
  gates.shift()();
  await tick();
  assert.equal(states.at(-1), "saved");
});
test("failed writes remain retryable and do not poison later saves", async () => {
  let fail = true;
  const states = [];
  const save = createSaveQueue(
    async () => {
      if (fail) throw Error("full");
    },
    (s) => states.push(s),
  );
  save(1);
  await tick();
  assert.equal(states.at(-1), "error");
  fail = false;
  save(1);
  await tick();
  assert.equal(states.at(-1), "saved");
});
const { demoResume } = require("../src/resume/demo.ts");
const { analyzeResume } = require("../src/resume/analysis.ts");
const { sampleApplications, sampleJD } = require("../src/model.ts");
const { matchResumeToJob } = require("../src/match/index.ts");
function storage(initial) {
  let raw = initial;
  const exports = {};
  const fake = {
    getItem: async () => raw,
    setItem: async (k, v) => {
      raw = v;
    },
  };
  vm.runInNewContext(
    ts.transpileModule(fs.readFileSync("src/storage.ts", "utf8"), {
      compilerOptions: { module: ts.ModuleKind.CommonJS },
    }).outputText,
    {
      exports,
      require: (n) =>
        n === "@react-native-async-storage/async-storage"
          ? fake
          : require("../src/" + n.slice(2)),
      JSON,
      Error,
    },
  );
  return exports;
}
test("resume analysis, real match score, edited status and JD survive storage reload", async () => {
  const s = storage(null),
    resume = demoResume();
  resume.analysis = analyzeResume(resume.text);
  const match = matchResumeToJob(resume.text, sampleJD);
  const app = { ...sampleApplications[0], status: "Offer", score: match.score };
  await s.writeData({ applications: [app], resume, draftJD: sampleJD });
  const loaded = await s.readData();
  assert.equal(loaded.resume.text, resume.text.trim());
  assert.equal(loaded.resume.analysis.score, resume.analysis.score);
  assert.equal(loaded.applications[0].status, "Offer");
  assert.equal(loaded.applications[0].score, match.score);
  assert.equal(loaded.draftJD, sampleJD);
});
test("older storage loads with empty JD; corrupt data is rejected without overwriting", async () => {
  const old = storage(
    JSON.stringify({ applications: sampleApplications, resume: null }),
  );
  assert.equal((await old.readData()).draftJD, "");
  for (const raw of [
    "null",
    "invalid",
    JSON.stringify({ applications: [], resume: null, draftJD: 123 }),
  ])
    await assert.rejects(storage(raw).readData());
});
