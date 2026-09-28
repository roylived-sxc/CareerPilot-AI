const { defineConfig } = require("eslint/config");
const expoConfig = require("eslint-config-expo/flat");
module.exports = defineConfig([
  expoConfig,
  { ignores: ["dist/*", "scripts/*", "tests/*", "public/pdf.worker.min.mjs"] },
]);
