import { defineConfig } from '@playwright/test';
const production = Boolean(process.env.PLAYWRIGHT_PRODUCTION);
const port = production ? 3100 : 3000;
const url = 'http://localhost:' + port;

export default defineConfig({
  testDir: './tests',
  timeout: 60_000,
  use: { baseURL: url, channel: process.env.PLAYWRIGHT_CHANNEL },
  webServer: {
    command: 'npm run ' + (production ? 'start' : 'dev') + ' -- --hostname localhost --port ' + port,
    url,
    timeout: 90_000,
    reuseExistingServer: !production,
  },
});
