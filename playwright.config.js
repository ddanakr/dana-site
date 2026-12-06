const { defineConfig, devices } = require('@playwright/test');

const PORT = Number(process.env.TEST_PORT) || 4173;

module.exports = defineConfig({
  testDir: './tests',
  testMatch: '**/*.spec.js',
  fullyParallel: true,
  workers: 4,
  reporter: [['list'], ['html', { open: 'never' }], ['json', { outputFile: 'test-results/results.json' }]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] }, testIgnore: ['**/live/**', '**/mobile.spec.js'] },
    // iOS Safari engine on an iPhone 13 profile: welcome, header, skip link and music only.
    { name: 'webkit-iphone', use: { ...devices['iPhone 13'] }, testMatch: '**/mobile.spec.js', dependencies: ['chromium'] },
  ],
  webServer: {
    command: `node tests/static-server.js ${PORT}`,
    url: `http://127.0.0.1:${PORT}`,
    reuseExistingServer: true,
  },
});
