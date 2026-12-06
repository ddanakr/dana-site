const { test, expect } = require('@playwright/test');
const { LANGS, openSite, setLanguage } = require('./helpers');

const ALLOWED_HOSTS = ['localhost', 'cdnjs.cloudflare.com', 'cdn.jsdelivr.net'];

test('NFR-07: only the site and the allowed CDNs are requested; no cookies or storage', async ({ page, context }) => {
  const hosts = new Set();
  page.on('request', (request) => {
    if (!request.url().startsWith('data:')) hosts.add(new URL(request.url()).hostname);
  });

  await openSite(page);
  for (const lang of LANGS) await setLanguage(page, lang);
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForLoadState('networkidle');

  expect([...hosts].filter((host) => !ALLOWED_HOSTS.includes(host))).toEqual([]);
  expect(await context.cookies()).toEqual([]);
  const stored = await page.evaluate(async () => ({
    cookie: document.cookie,
    local: localStorage.length,
    session: sessionStorage.length,
    databases: indexedDB.databases ? (await indexedDB.databases()).length : 0,
    workers: (await navigator.serviceWorker.getRegistrations()).length,
  }));
  expect(stored).toEqual({ cookie: '', local: 0, session: 0, databases: 0, workers: 0 });
});

test('NFR-07: the page loads without console errors or warnings', async ({ page }) => {
  const problems = [];
  page.on('console', (message) => {
    if (['error', 'warning'].includes(message.type())) problems.push(message.text());
  });
  page.on('pageerror', (error) => problems.push(error.message));
  page.on('requestfailed', (request) => problems.push(`failed: ${request.url()}`));

  await openSite(page);
  for (const lang of LANGS) await setLanguage(page, lang);
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  expect(problems).toEqual([]);
});
