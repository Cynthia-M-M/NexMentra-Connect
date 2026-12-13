import fs from 'node:fs';
import { defineConfig, devices } from '@playwright/test';

const baseURL = process.env.E2E_BASE_URL || 'http://localhost:5173';
const hasSystemEdge =
  process.platform === 'win32' &&
  (fs.existsSync('C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe') ||
    fs.existsSync('C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe'));

export default defineConfig({
  testDir: './e2e/playwright',
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  timeout: 60_000,
  expect: {
    timeout: 15_000,
  },
  reporter: [['list']],
  use: {
    baseURL,
    trace: 'on-first-retry',
    viewport: { width: 1280, height: 800 },
  },
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        ...(hasSystemEdge && !process.env.PLAYWRIGHT_USE_BUNDLED_CHROMIUM
          ? { channel: 'msedge' }
          : {}),
      },
    },
  ],
});
