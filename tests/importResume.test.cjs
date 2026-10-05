const ts = require("typescript");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");
const test = require("node:test");
const assert = require("node:assert/strict");
const { zipSync, strToU8 } = require("fflate");
require.extensions[".ts"] = (module, filename) => {
  module._compile(
    ts.transpileModule(fs.readFileSync(filename, "utf8"), {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
      },
    }).outputText,
    filename,
  );
};
const { MAX_BYTES } = require("../src/resume/extract.ts");
const { analyzeResume } = require("../src/resume/analysis.ts");
const content = fs.readFileSync("assets/demo-resume.txt", "utf8");
function harness({
  os = "android",
  bytes = strToU8(content),
  copyFails = false,
  readFails = false,
  reportedSize = bytes.length,
  cleanupFails = false,
  pdfExtractor = async () => content,
} = {}) {
  const calls = [];
  class File {
    constructor(...parts) {
      this.uri = parts.join("");
      this.exists = false;
      this.size = reportedSize;
    }
    async bytes() {
      calls.push(["read", this.uri]);
      if (readFails) throw Error("READ denied");
      return bytes;
    }
    delete() {
      calls.push(["delete", this.uri]);
      if (cleanupFails) throw Error("cleanup failed");
    }
  }
  let destination;
  class TrackedFile extends File {
    constructor(...parts) {
      super(...parts);
      destination = this;
    }
  }
  const exports = {};
  vm.runInNewContext(
    ts.transpileModule(fs.readFileSync("src/resume/importResume.ts", "utf8"), {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
      },
    }).outputText,
    {
      exports,
      Uint8Array,
      Date,
      Math,
      Error,
      require(name) {
        if (name === "react-native") return { Platform: { OS: os } };
        if (name === "expo-file-system")
          return {
            File: TrackedFile,
            Paths: { cache: "file:///project/cache/" },
          };
        if (name === "expo-file-system/legacy")
          return {
            copyAsync: async (options) => {
              calls.push(["copy", options.from, options.to]);
              destination.exists = true;
              if (copyFails) throw Error("Provider unavailable");
            },
          };
        if (name === "./pdf") return { extractPdf: pdfExtractor };
        return require(path.resolve("src/resume", name));
      },
    },
  );
  return { importResume: exports.importResume, calls };
}
const asset = (name) => ({
  name,
  uri: "content://provider/document/selected",
  size: 100,
  lastModified: 0,
});
test("Android TXT copies picker URI to scoped cache, reads actual text, then removes only the copy", async () => {
  const h = harness();
  const result = await h.importResume(asset("actual.txt"));
  assert.equal(result.name, "actual.txt");
  assert.equal(result.source, "upload");
  assert.equal(result.text, content.trim().replace(/\r\n/g, "\n"));
  assert.equal(analyzeResume(result.text).score, 65);
  assert.equal(result.analysis, undefined);
  assert.equal(h.calls[0][0], "copy");
  assert.equal(h.calls[0][1], asset().uri);
  assert.ok(h.calls[0][2].startsWith("file:///project/cache/resume-import-"));
  assert.deepEqual(h.calls.slice(1), [
    ["read", h.calls[0][2]],
    ["delete", h.calls[0][2]],
  ]);
  await h.importResume(asset("actual.txt"));
  assert.notEqual(h.calls[0][2], h.calls[3][2]);
});
test("Android DOCX reaches existing ZIP extraction using copied bytes", async () => {
  const xml =
    '<w:document xmlns:w="urn:w"><w:body>' +
    content
      .split(/\r?\n/)
      .map(
        (line) =>
          "<w:p><w:r><w:t>" +
          line.replace(/&/g, "&amp;") +
          "</w:t></w:r></w:p>",
      )
      .join("") +
    "</w:body></w:document>";
  const h = harness({ bytes: zipSync({ "word/document.xml": strToU8(xml) }) });
  const r = await h.importResume(asset("actual.docx"));
  assert.match(r.text, /ALEX MORGAN/);
  assert.equal(r.format, "docx");
  assert.equal(analyzeResume(r.text).score, 65);
});
test("Android PDF passes the selected device URI and actual bytes to the native extractor", async () => {
  let source;
  const pdfBytes = strToU8("%PDF-1.7 test bytes");
  const h = harness({
    bytes: pdfBytes,
    pdfExtractor: async (value) => {
      source = value;
      return content;
    },
  });
  const result = await h.importResume(asset("actual.pdf"));
  assert.equal(result.format, "pdf");
  assert.equal(result.text, content.replace(/\r\n/g, "\n"));
  assert.equal(source.uri, asset().uri);
  assert.deepEqual(Array.from(source.bytes), Array.from(pdfBytes));
  assert.equal(analyzeResume(result.text).score, 65);
});
test("read/copy failures reject without demo substitution, and clean partial copies", async () => {
  for (const options of [{ copyFails: true }, { readFails: true }]) {
    const h = harness(options);
    await assert.rejects(
      h.importResume(asset("resume.txt")),
      /Could not read.*No resume was analyzed/,
    );
    assert.equal(h.calls.at(-1)[0], "delete");
    assert.ok(h.calls.every((c) => c[0] !== "delete" || c[1] !== asset().uri));
  }
});
test("10 MB limit enforced before copying and before reading unknown-size copied documents", async () => {
  const h = harness();
  await assert.rejects(
    h.importResume({ ...asset("large.txt"), size: MAX_BYTES + 1 }),
    /10 MB/,
  );
  assert.equal(h.calls.length, 0);
  const big = harness({ reportedSize: MAX_BYTES + 1 });
  await assert.rejects(
    big.importResume({ ...asset("large.docx"), size: undefined }),
    /10 MB/,
  );
  assert.deepEqual(
    big.calls.map((c) => c[0]),
    ["copy", "delete"],
  );
});
test("web File path and iOS direct read are unchanged; cleanup errors do not discard valid imports", async () => {
  const web = harness({ os: "web" });
  let read = false;
  const result = await web.importResume({
    ...asset("web.txt"),
    file: {
      arrayBuffer: async () => {
        read = true;
        return strToU8(content).buffer;
      },
    },
  });
  assert.equal(read, true);
  assert.match(result.text, /ALEX MORGAN/);
  assert.equal(web.calls.length, 0);
  const ios = harness({ os: "ios" });
  await ios.importResume({
    ...asset("ios.txt"),
    uri: "file:///picker/copy.txt",
  });
  assert.deepEqual(ios.calls, [["read", "file:///picker/copy.txt"]]);
  const cleanup = harness({ cleanupFails: true });
  assert.ok((await cleanup.importResume(asset("resume.txt"))).text);
});
