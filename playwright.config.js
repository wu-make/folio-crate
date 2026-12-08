import { defineConfig } from '@playwright/test';
const external = process.env.FOLIO_BASE_URL;
const url = external || 'http://127.0.0.1:4179/folio-crate/';
const browserName = process.env.FOLIO_BROWSER || 'chromium';
export default defineConfig({
  testDir: 'tests/browser',
  fullyParallel: true,
  // On Windows the WebKit port can close a page when several test browsers
  // allocate large image buffers together. Exercise these journeys serially.
  workers: process.platform === 'win32' && browserName === 'webkit' ? 1 : 2,
  timeout: external ? 75000 : 30000,
  expect: { timeout: external ? 15000 : 6000 },
  reporter: 'list',
  use: {
    baseURL: url,
    browserName,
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
