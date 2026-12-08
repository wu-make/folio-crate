import { defineConfig } from '@playwright/test';
const external = process.env.FOLIO_BASE_URL;
const url = external || 'http://127.0.0.1:4179/folio-crate/';
export default defineConfig({
  testDir: 'tests/browser',
  fullyParallel: true,
  workers: process.env.CI ? 2 : 3,
  timeout: external ? 75000 : 30000,
  expect: { timeout: external ? 15000 : 6000 },
  reporter: 'list',
  use: {
    baseURL: url,
    browserName: process.env.FOLIO_BROWSER || 'chromium',
    channel: process.env.FOLIO_CHANNEL || undefined,
    viewport: { width: 1280, height: 850 },
    acceptDownloads: true,
    trace: 'retain-on-failure',
  },
  webServer: external
    ? undefined
    : {
        command: 'node scripts/serve.mjs',
        url,
        reuseExistingServer: !process.env.CI,
        env: { PORT: '4179', BASE_PATH: '/folio-crate/' },
      },
});
