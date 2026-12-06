const { test, expect } = require('@playwright/test');
const { DICTIONARY, LANGS, openWelcome, openSite, setLanguage } = require('../helpers');

// Deployed-site subset: the same checks as the local tests, run against BASE_URL (see playwright.live.config.js).
const ALLOWED_EXTERNAL = [
  'https://cdn.jsdelivr.net/npm/lenis@1.1.13/dist/lenis.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js',
];

// InfinityFree answers a first visit with a small JavaScript check that sets its own __test cookie and reloads the
// page. A real browser passes it; every test therefore starts by loading the home page once and waiting for the site.
const HOST_CHECK_COOKIE = '__test';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#welcome')).toBeAttached({ timeout: 20000 });
});

test('NFR-07: the site is served over https and http redirects to it', async ({ page, baseURL }) => {
  expect(new URL(baseURL).protocol).toBe('https:');
  const response = await page.goto('/');
  expect(response.status()).toBe(200);
  expect(page.url().startsWith('https://')).toBe(true);
  const plain = await page.context().request.get(baseURL.replace('https://', 'http://'), { maxRedirects: 0 });
  expect([301, 302, 307, 308]).toContain(plain.status());
  expect(plain.headers().location).toMatch(/^https:\/\//);
});

test('AC-01.1, FR-01: the welcome screen is shown with three language choices', async ({ page }) => {
  await openWelcome(page);
  await expect(page.locator('#welcome')).toBeVisible();
  await expect(page.locator('[data-pick]')).toHaveCount(3);
});

for (const lang of LANGS) {
  test(`AC-01.2, NFR-08: choosing ${lang} sets html lang and the title [${lang}]`, async ({ page }) => {
    await openSite(page, lang);
    await expect(page.locator('html')).toHaveAttribute('lang', lang);
    await expect(page).toHaveTitle(DICTIONARY[lang].meta_title);
    await expect(page.locator('h1')).toHaveText(DICTIONARY[lang].meta_title);
  });
}

test('NFR-08: Kazakh letters are covered by the served fonts', async ({ page }) => {
  await openSite(page, 'kk');
  const result = await page.evaluate(async () => {
    const letters = 'әғқңөұүһіӘҒҚҢӨҰҮҺІ';
    const body = await document.fonts.load('400 17px "Fira Sans"', letters);
    const heading = await document.fonts.load('800 40px "Fira Sans Extra Condensed"', letters);
    const mono = await document.fonts.load('400 13px "Fira Mono"', letters);
    return { body: body.length, heading: heading.length, mono: mono.length };
  });
  expect(result).toEqual({ body: 2, heading: 2, mono: 2 });
});

test('FR-10: the public contact links are exactly the approved ones', async ({ page }) => {
  await openSite(page, 'en');
  const hrefs = await page.locator('footer a[href]').evaluateAll((links) => links.map((link) => link.getAttribute('href')));
  expect(hrefs).toEqual(expect.arrayContaining([
    'https://github.com/ddanakr',
    'https://www.linkedin.com/in/dana-kairat/',
    'mailto:qairatdana@gmail.com',
  ]));
});

test('NFR-07: no console problems and no third-party requests except the pinned libraries', async ({ page, context, baseURL }) => {
  const problems = [];
  const external = new Set();
  const { origin } = new URL(baseURL);
  page.on('console', (message) => {
    if (['error', 'warning'].includes(message.type())) problems.push(message.text());
  });
  page.on('pageerror', (error) => problems.push(error.message));
  page.on('requestfailed', (request) => problems.push(`failed: ${request.url()}`));
  page.on('request', (request) => {
    const url = new URL(request.url());
    if (url.protocol !== 'data:' && url.origin !== origin) external.add(request.url());
  });

  await openSite(page);
  for (const lang of LANGS) await setLanguage(page, lang);
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForLoadState('networkidle');

  expect(problems).toEqual([]);
  expect([...external].sort()).toEqual(ALLOWED_EXTERNAL);
  expect((await context.cookies()).filter((cookie) => cookie.name !== HOST_CHECK_COOKIE)).toEqual([]);
});

test('NFR-07, C-24: the privacy statement is shown in every language', async ({ page }) => {
  await openSite(page, 'en');
  for (const lang of LANGS) {
    await setLanguage(page, lang);
    await expect(page.getByText(DICTIONARY[lang].privacy)).toBeVisible();
  }
});

test('C-25: an unknown path shows the three-language 404 page with a link home', async ({ page }) => {
  const response = await page.goto('/no/such/page/at/all');
  expect(response.status()).toBe(404);
  for (const lang of LANGS) {
    await expect(page.locator(`h1 [lang="${lang}"]`)).toHaveText(DICTIONARY[lang].notfound_title);
    await expect(page.locator(`a[lang="${lang}"]`)).toHaveText(DICTIONARY[lang].notfound_home);
  }
  await expect(page.locator('#welcome')).toHaveCount(0);
  await page.locator('a[lang="en"]').click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator('#welcome')).toBeVisible();
});
