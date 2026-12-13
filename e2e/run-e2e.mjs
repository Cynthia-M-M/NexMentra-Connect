import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const runner = process.argv[2]; // 'playwright' | 'cypress' | 'render'
const extraArgs = process.argv.slice(3);

if (runner !== 'playwright' && runner !== 'cypress' && runner !== 'render') {
  console.error('Usage: node e2e/run-e2e.mjs <playwright|cypress|render> [extra args...]');
  process.exit(1);
}

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return {};
  const result = {};
  for (const rawLine of fs.readFileSync(filePath, 'utf8').split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIndex = line.indexOf('=');
    if (eqIndex === -1) continue;
    const key = line.slice(0, eqIndex).trim();
    let value = line.slice(eqIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    result[key] = value;
  }
  return result;
}

async function waitForUrl(url, timeoutMs = 60_000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const response = await fetch(url);
      if (response.ok) return;
    } catch {
      // Server still starting.
    }
    await new Promise((resolve) => setTimeout(resolve, 400));
  }
  throw new Error(`Timed out waiting for ${url}`);
}

function spawnShell(command, cwd, env) {
  return spawn(command, {
    cwd,
    env,
    shell: true,
    stdio: 'inherit',
  });
}

async function stopChild(child) {
  if (!child || child.exitCode !== null) return;
  if (process.platform === 'win32') {
    await new Promise((resolve) => {
      const killer = spawn(`taskkill /pid ${child.pid} /T /F`, { shell: true, stdio: 'ignore' });
      killer.on('exit', resolve);
      killer.on('error', resolve);
    });
  } else {
    child.kill('SIGTERM');
  }
}

async function main() {
  const isRenderMode = runner === 'render';
  const targetBaseUrl = isRenderMode
    ? process.env.E2E_BASE_URL || process.env.CYPRESS_BASE_URL || 'https://nexmentra-connect-web.onrender.com'
    : process.env.E2E_BASE_URL || process.env.CYPRESS_BASE_URL || 'http://localhost:5173';
  const isLocal = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/i.test(targetBaseUrl);

  const apiEnv = isLocal ? loadEnvFile(path.join(rootDir, 'apps', 'api', '.env')) : {};
  const webEnv = isLocal ? loadEnvFile(path.join(rootDir, 'apps', 'web', '.env')) : {};

  const childEnv = {
    ...apiEnv,
    ...webEnv,
    ...process.env,
  };
  // Prevent Electron-based Cypress from running in Node-only mode inside IDE terminals.
  delete childEnv.ELECTRON_RUN_AS_NODE;

  if (isRenderMode) {
    childEnv.E2E_BASE_URL ??= targetBaseUrl;
    childEnv.CYPRESS_BASE_URL ??= targetBaseUrl;
    childEnv.E2E_API_URL ??= 'https://nexmentra-connect-api.onrender.com';
    childEnv.E2E_SKIP_REGISTRATION_TESTS ??= 'true';
    childEnv.RUN_LIVE_RENDER = 'true';
  }

  const baseUrl = childEnv.E2E_BASE_URL || childEnv.CYPRESS_BASE_URL || targetBaseUrl;

  if (isLocal) {
    childEnv.DEMO_LEARNER_PASSWORD ??= 'LocalDemoLearnerPass123!';
    childEnv.DEMO_MENTOR_PASSWORD ??= 'LocalDemoMentorPass123!';
  } else {
    childEnv.DEMO_LEARNER_PASSWORD = process.env.DEMO_LEARNER_PASSWORD || '';
    childEnv.DEMO_MENTOR_PASSWORD = process.env.DEMO_MENTOR_PASSWORD || '';
  }
  childEnv.E2E_BASE_URL = baseUrl;
  childEnv.CYPRESS_BASE_URL = baseUrl;
  childEnv.CYPRESS_DEMO_LEARNER_PASSWORD ??= childEnv.DEMO_LEARNER_PASSWORD ?? '';
  childEnv.CYPRESS_DEMO_MENTOR_PASSWORD ??= childEnv.DEMO_MENTOR_PASSWORD ?? '';
  childEnv.CYPRESS_E2E_SKIP_REGISTRATION_TESTS ??= childEnv.E2E_SKIP_REGISTRATION_TESTS ?? '';
  childEnv.CYPRESS_RUN_LIVE_RENDER ??= childEnv.RUN_LIVE_RENDER ?? '';

  let apiProc;
  let webProc;

  try {
    if (isLocal) {
      const apiDist = path.join(rootDir, 'apps', 'api', 'dist', 'src', 'main.js');
      const apiDistAlt = path.join(rootDir, 'apps', 'api', 'dist', 'main.js');
      const webDist = path.join(rootDir, 'apps', 'web', 'dist', 'index.html');
      if ((!fs.existsSync(apiDist) && !fs.existsSync(apiDistAlt)) || !fs.existsSync(webDist)) {
        throw new Error('Build artifacts missing. Run "npm run build" first.');
      }

      const apiUrl = childEnv.VITE_API_URL || 'http://localhost:3000';
      const entryFile = fs.existsSync(apiDist) ? 'dist/src/main.js' : 'dist/main.js';
      apiProc = spawnShell(`node ${entryFile}`, path.join(rootDir, 'apps', 'api'), childEnv);
      await waitForUrl(`${apiUrl.replace(/\/$/, '')}/health`);

      webProc = spawnShell(
        'node ./node_modules/vite/bin/vite.js preview --port 5173 --strictPort',
        path.join(rootDir, 'apps', 'web'),
        childEnv,
      );
      await waitForUrl(baseUrl);
    } else if (isRenderMode) {
      const apiUrl = childEnv.E2E_API_URL || 'https://nexmentra-connect-api.onrender.com';
      console.log(`Waking live Render API at ${apiUrl}/health ...`);
      await waitForUrl(`${apiUrl.replace(/\/$/, '')}/health`, 90_000);
      await waitForUrl(baseUrl, 60_000);
    }

    const commands =
      runner === 'render'
        ? [
            `npx playwright test ${extraArgs.join(' ')}`.trim(),
            `npx cypress run ${extraArgs.join(' ')}`.trim(),
          ]
        : [
            (runner === 'playwright'
              ? `npx playwright test ${extraArgs.join(' ')}`
              : `npx cypress run ${extraArgs.join(' ')}`).trim(),
          ];

    for (const command of commands) {
      const exitCode = await new Promise((resolve) => {
        const testProc = spawnShell(command, rootDir, childEnv);
        testProc.on('exit', (code) => resolve(code ?? 1));
      });
      if (exitCode !== 0) {
        process.exitCode = exitCode;
        return;
      }
    }
    process.exitCode = 0;
  } finally {
    await stopChild(webProc);
    await stopChild(apiProc);
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
