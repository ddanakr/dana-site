const { test, expect } = require('@playwright/test');
const { openSite, restartTabOrder, rgb, contrastRatio, worstBackground } = require('./helpers');

test.use({ viewport: { width: 1280, height: 800 } });

const describeFocus = (element) => {
  const style = getComputedStyle(element);
  const box = element.getBoundingClientRect();
  return {
    name: element.matches('[data-lang]') ? `lang:${element.dataset.lang}` : element.getAttribute('href') || element.tagName.toLowerCase(),
    outline: style.outlineStyle !== 'none' && parseFloat(style.outlineWidth) >= 2,
    onScreen: box.width > 0 && box.height > 0 && box.bottom > 0 && box.top < window.innerHeight,
  };
};

test('US-07, AC-07.1, NFR-04: Tab reaches skip link, languages, navigation, repositories and contacts in order with a visible focus ring', async ({ page }) => {
  await openSite(page);
  await restartTabOrder(page);
  const stops = [];
  for (let i = 0; i < 30; i += 1) {
    await page.keyboard.press('Tab');
    const stop = await page.evaluate(`(${describeFocus})(document.activeElement)`);
    if (stop.name === 'body') break;
    stops.push(stop);
  }

  expect(stops.map((stop) => stop.name)).toEqual([
    '#main',
    '#top',
    'lang:kk', 'lang:ru', 'lang:en',
    'button', 'button',
    '#education', '#projects', '#experience', '#beyond',
    '#education',
    'https://github.com/ddanakr/mma-analytics-platform',
    'https://github.com/ddanakr/football-ai-coach',
    'https://github.com/SSSSSansan/meeting-memory',
    'https://github.com/ddanakr',
    'https://www.linkedin.com/in/dana-kairat/',
    'mailto:qairatdana@gmail.com',
    'button',
  ]);
  expect(stops.filter((stop) => !stop.outline).map((stop) => stop.name), 'stops without a 2px outline').toEqual([]);
  expect(stops.filter((stop) => !stop.onScreen).map((stop) => stop.name), 'stops scrolled out of sight').toEqual([]);
});

test('NFR-04: the skip link is hidden until focused, then moves focus to the main content', async ({ page }) => {
  await openSite(page);
  await restartTabOrder(page);
  const skip = page.locator('.skip-link');
  await expect(skip).not.toBeFocused();
  const hidden = await skip.evaluate((element) => ({ box: element.getBoundingClientRect().width * element.getBoundingClientRect().height, clip: getComputedStyle(element).clipPath }));
  expect(hidden).toEqual({ box: 1, clip: 'inset(50%)' });

  await page.keyboard.press('Tab');
  await expect(skip).toBeFocused();
  expect((await skip.boundingBox()).width).toBeGreaterThan(40);
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();
});

test('AC-07.2: Enter and Space switch the language', async ({ page }) => {
  await openSite(page);
  await page.locator('[data-lang="kk"]').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('html')).toHaveAttribute('lang', 'kk');
  await expect(page.locator('[data-lang="kk"]')).toHaveAttribute('aria-pressed', 'true');

  await page.keyboard.press('Tab');
  await page.keyboard.press('Space');
  await expect(page.locator('html')).toHaveAttribute('lang', 'ru');
  await expect(page.locator('h1')).toHaveText('Дана Кайрат');

  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
});

test('AC-07.2: Enter on a navigation link scrolls to its section', async ({ page }) => {
  await openSite(page);
  await page.locator('nav a[href="#projects"]').focus();
  await page.keyboard.press('Enter');
  await expect.poll(() => page.evaluate(() => Math.round(document.getElementById('projects').getBoundingClientRect().top))).toBeLessThanOrEqual(120);
});

test('NFR-04: icon-only decorations are hidden from assistive technology and links have names', async ({ page }) => {
  await openSite(page);
  await expect(page.locator('svg:not([aria-hidden="true"], [aria-hidden="true"] svg)')).toHaveCount(0);
  const unnamed = await page.evaluate(() => [...document.querySelectorAll('a, button')]
    .filter((element) => !element.textContent.trim() && !element.getAttribute('aria-label') && !element.getAttribute('aria-labelledby'))
    .map((element) => element.outerHTML.slice(0, 80)));
  expect(unnamed).toEqual([]);
  await expect(page.locator('h1')).toHaveCount(1);
  for (const landmark of ['header', 'nav', 'main', 'footer']) await expect(page.locator(landmark)).toHaveCount(1);
});

// Each case: label, selector. Body text must reach 4.5:1 against the brightest pixel behind it.
const CASES = [
  ['header', 'header navigation pill', 'header .pill span[data-i="nav2"]'],
  ['header', 'header inactive language', '.langs button[aria-pressed="false"] span'],
  ['hero', 'eyebrow', '.hero .eyebrow'],
  ['hero', 'role (accent)', '.hero .role'],
  ['hero', 'tagline', '.hero .tagline'],
  ['education', 'rail eyebrow', '#education .rail-eyebrow'],
  ['education', 'step label (accent)', '#education .step-label span:not([hidden])'],
  ['education', 'step total', '#education .count small'],
  ['education', 'university name', '#education .schools h3'],
  ['education', 'chip', '#education .chips li'],
  ['education', 'group heading (accent)', '#education .groups h4'],
  ['education', 'course title', '#education .courses li span'],
  ['education', 'course code', '#education .courses code'],
  ['education', 'in-progress badge (accent)', '#education .badge'],
  ['projects', 'description', '#projects .tile--knee p'],
  ['projects', 'role note', '#projects .tile--memory .note'],
  ['projects', 'technology tag', '#projects .tile--knee .chips li'],
  ['projects', 'repository button', '#projects .tile--mma .button span'],
  ['experience', 'period (accent)', '#experience .period'],
  ['experience', 'organisation (accent)', '#experience .org'],
  ['experience', 'description', '#experience .entry:nth-child(2) .card > p:last-child'],
  ['experience', 'step label (accent)', '#experience .step-label span:not([hidden])'],
  ['beyond', 'hobby chip', '#beyond .chips li'],
  ['beyond', 'plans', '#beyond .card:nth-child(2) p'],
  ['beyond', 'step label (accent)', '#beyond .step-label span:not([hidden])'],
  ['footer', 'email button', 'footer .contacts li:nth-child(3) .button span:not(.visually-hidden)'],
  ['footer', 'heading', 'footer h2 span:not(.visually-hidden)'],
];

for (const [section, label, selector] of CASES) {
  test(`NFR-03, AC-07.3: contrast of ${label} is at least 4.5:1 [${section}]`, async ({ page }) => {
    await openSite(page);
    // The pointer rests where the language button was; it must not hover the element being measured.
    await page.mouse.move(1, 1);
    const element = page.locator(selector).first();
    const color = await element.evaluate((node) => getComputedStyle(node).color);
    const background = await worstBackground(page, element);
    const ratio = contrastRatio(rgb(color), background);
    expect(ratio, `${selector}: ${color} on rgb(${background})`).toBeGreaterThanOrEqual(4.5);
  });
}
