// Prefer the installed Node runtime. Codex desktop's bundled runtime is a fallback
// for workspaces whose system Node is older than Expo's minimum version.
const { existsSync, readdirSync } = require("node:fs");
const { join } = require("node:path");
const { homedir } = require("node:os");
const { spawnSync } = require("node:child_process");
const [major, minor] = process.versions.node.split(".").map(Number);
const supported = major >= 24 || (major === 22 && minor >= 13);
let runtime = process.execPath;
if (!supported) {
  const bundled = join(
    process.env.USERPROFILE || homedir(),
    ".cache",
    "codex-runtimes",
    "codex-primary-runtime",
    "dependencies",
    "node",
    "bin",
    process.platform === "win32" ? "node.exe" : "node",
  );
  runtime = process.env.CAREERPILOT_NODE || bundled;
  if (!existsSync(runtime)) {
    console.error(
      "CareerPilot AI needs Node 22.13+ or Node 24 LTS. Upgrade Node, or set CAREERPILOT_NODE to a compatible node executable.",
    );
    process.exit(1);
  }
}
const commands = {
  expo: "expo/bin/cli",
  typecheck: "typescript/bin/tsc",
  format: "prettier/bin/prettier.cjs",
  lint: "eslint/bin/eslint.js",
};
const [command, ...args] = process.argv.slice(2);
if (command === "expo") require("./prepare-pdf.cjs");
const script = commands[command];
const childArgs =
  command === "test"
    ? ["--test", ...readdirSync(join(__dirname, "..", "tests")).filter(name => name.endsWith(".test.cjs")).map(name => join(__dirname, "..", "tests", name))]
    : [join(__dirname, "..", "node_modules", script || ""), ...args];
if (!script && command !== "test") {
  console.error("Unknown command");
  process.exit(1);
}
const result = spawnSync(runtime, childArgs, {
  stdio: "inherit",
  env: process.env,
});
if (result.error) console.error(result.error.message);
process.exit(result.status ?? 1);
