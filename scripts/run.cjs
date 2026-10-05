const { spawnSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const rootDir = path.resolve(__dirname, '..');
const binDir = path.join(rootDir, 'node_modules', '.bin');

const [action, ...args] = process.argv.slice(2);

function runBin(binName, cmdArgs) {
  const isWin = process.platform === 'win32';
  const binFile = path.join(binDir, isWin ? `${binName}.cmd` : binName);
  const result = spawnSync(`"${binFile}"`, cmdArgs, {
    cwd: rootDir,
    stdio: 'inherit',
    shell: true,
  });
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

if (!action) {
  console.error('No command specified to run.cjs');
  process.exit(1);
}

switch (action) {
  case 'expo':
    runBin('expo', args);
    break;

  case 'typecheck':
    runBin('tsc', args);
    break;

  case 'test': {
    const testsDir = path.join(rootDir, 'tests');
    const testFiles = fs
      .readdirSync(testsDir)
      .filter((file) => file.endsWith('.test.cjs'))
      .map((file) => path.join('tests', file));

    const result = spawnSync(process.execPath, ['--test', ...testFiles, ...args], {
      cwd: rootDir,
      stdio: 'inherit',
    });
    if (result.status !== 0) {
      process.exit(result.status ?? 1);
    }
    break;
  }

  case 'format':
  case 'format:check':
    runBin('prettier', args);
    break;

  case 'lint':
    runBin('eslint', args);
    break;

  default:
    runBin(action, args);
    break;
}
