const { defineConfig, devices } = require('@playwright/test');

// Deployed-site checks. BASE_URL overrides the default address. Local tests use playwright.config.js.
const BASE_URL = process.env.BASE_URL || 'https://danakairat.freedev.app';

module.exports = defineConfig({
  testDir: './tests/live',
  testMatch: '**/*.spec.js',
  fullyParallel: true,
  workers: 2,
  retries: 1,
  reporter: [['list']],
  use: { baseURL: BASE_URL },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
