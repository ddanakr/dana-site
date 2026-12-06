const { test, expect } = require('@playwright/test');
const { LANGS, openSite, setLanguage } = require('./helpers');

// The only requests that may leave the site: the three pinned library files (SPECS.md, assets A-07 and A-08).
const ALLOWED_EXTERNAL = [
  'https://cdn.jsdelivr.net/npm/lenis@1.1.13/dist/lenis.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js',
];

test('NFR-07: only the site and the three pinned library files are requested; no cookies or storage', async ({ page, context }) => {
  const external = new Set();
  page.on('request', (request) => {
    const { protocol, hostname } = new URL(request.url());
    if (protocol !== 'data:' && hostname !== 'localhost') external.add(request.url());
  });

  await openSite(page);
  for (const lang of LANGS) await setLanguage(page, lang);
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForLoadState('networkidle');

  expect([...external].sort()).toEqual(ALLOWED_EXTERNAL);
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
