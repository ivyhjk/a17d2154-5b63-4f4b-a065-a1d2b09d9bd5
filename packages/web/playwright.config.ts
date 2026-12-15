import { existsSync } from 'node:fs';
import process from 'node:process';
import { fileURLToPath, URL } from 'node:url';

import { defineConfig, devices } from '@playwright/test';

const envFile = fileURLToPath(new URL('../../.env', import.meta.url));

if (existsSync(envFile)) {
  process.loadEnvFile(envFile);
}

const WEB_URL = 'http://localhost:5173';
const CI_RETRIES = 2;
const isCi = process.env['CI'] !== undefined;

function getRetries(): number {
  if (isCi) {
    return CI_RETRIES;
  }
  return 0;
}

export default defineConfig({
  forbidOnly: isCi,
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  reporter: 'list',
  retries: getRetries(),
  testDir: './__tests__/e2e',
  testMatch: '**/*.spec.ts',
  use: {
    baseURL: WEB_URL,
    trace: 'on-first-retry',
  },
  webServer: [
    {
      command: 'pnpm --filter @app/api dev',
      port: Number(process.env['BACKEND_PORT']),
      reuseExistingServer: !isCi,
    },
    {
      command: 'pnpm --filter @app/web dev',
      reuseExistingServer: !isCi,
      url: WEB_URL,
    },
  ],
});
