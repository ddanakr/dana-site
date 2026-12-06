const { test, expect } = require('@playwright/test');
const { DICTIONARY, LANGS } = require('./helpers');

test('C-25, NFR-07: the 404 page shows all three languages, a link home and nothing else, at any path depth', async ({ page, context }) => {
  const problems = [];
  const requested = new Set();
  page.on('console', (message) => {
    // The browser reports the 404 status of the page itself; every other message is a problem.
    if (['error', 'warning'].includes(message.type()) && message.location().url !== page.url()) problems.push(message.text());
  });
  page.on('pageerror', (error) => problems.push(error.message));
  page.on('request', (request) => requested.add(new URL(request.url()).origin));

  const response = await page.goto('/no/such/deep/path/page');
  expect(response.status()).toBe(404);
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  for (const lang of LANGS) {
    await expect(page.locator(`h1 [lang="${lang}"]`)).toHaveText(DICTIONARY[lang].notfound_title);
    await expect(page.locator(`a[lang="${lang}"]`)).toHaveText(DICTIONARY[lang].notfound_home);
    await expect(page.locator(`a[lang="${lang}"]`)).toHaveAttribute('href', '/');
  }
  await expect(page.locator('#welcome')).toHaveCount(0);
  expect(await page.evaluate(() => document.fonts.check('800 40px "Fira Sans Extra Condensed"', 'Бет табылмады'))).toBe(true);
  expect(problems).toEqual([]);
  expect([...requested]).toEqual([new URL(page.url()).origin]);
  expect(await context.cookies()).toEqual([]);

  await page.locator('a[lang="en"]').click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator('#welcome')).toBeVisible();
});
