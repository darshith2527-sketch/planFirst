// E2E tests run against the built dist/ (Development key) using the system Chrome, so no browser download.
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'e2e',
  timeout: 30_000,
  use: { baseURL: 'http://localhost:8082', channel: 'chrome' },
  webServer: {
    command: 'npx --yes http-server dist -p 8082 -c-1 -s',
    url: 'http://localhost:8082/demo.html',
    reuseExistingServer: true,
  },
});
