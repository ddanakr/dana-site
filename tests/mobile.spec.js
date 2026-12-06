const { test, expect } = require('@playwright/test');
const { DICTIONARY, openWelcome, openSite, waitForSite, restartTabOrder } = require('./helpers');

// Runs in the webkit-iphone project only (iPhone 13 profile, WebKit): D-12 skip link, D-13 phone header, D-14 music.

const hasNoSideScroll = (page) => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);

test('AC-01.1, FR-01: the welcome screen fits an iPhone and offers three languages', async ({ page }) => {
  await openWelcome(page);
  await expect(page.locator('#welcome')).toBeVisible();
  await expect(page.locator('[data-pick]')).toHaveCount(3);
  expect(await hasNoSideScroll(page)).toBe(true);
});

test('NFR-04, D-12: the skip link is clipped away on load and after the intro, and appears only on keyboard focus', async ({ page }) => {
  await openWelcome(page);
  const skip = page.locator('.skip-link');
  const clipped = () => skip.evaluate((element) => {
    const box = element.getBoundingClientRect();
    return { area: box.width * box.height, clip: getComputedStyle(element).clipPath, focused: document.activeElement === element };
  });
  expect(await clipped()).toEqual({ area: 1, clip: 'inset(50%)', focused: false });
  await page.evaluate(() => window.app.test.finish());
  await waitForSite(page);
  expect(await clipped()).toEqual({ area: 1, clip: 'inset(50%)', focused: false });
  await restartTabOrder(page);
  // WebKit does not Tab to links by default; a key press followed by focus() gives the same keyboard focus ring.
  await page.keyboard.press('Shift');
  await skip.focus();
  await expect(skip).toBeFocused();
  await expect(skip).toHaveCSS('clip-path', 'none');
  expect((await skip.boundingBox()).width).toBeGreaterThan(40);
});

for (const width of [320, 360, 390, 430]) {
  test(`NFR-06, D-13: the phone header is one compact row pinned to the top and nothing overflows at ${width}px in Kazakh`, async ({ page }) => {
    await page.setViewportSize({ width, height: 740 });
    await openSite(page, 'kk');
    const measure = () => page.evaluate(() => {
      const header = document.querySelector('header');
      const box = header.getBoundingClientRect();
      const parts = ['.brand', '.langs', '.music-toggle', '.menu-toggle'].map((selector) => document.querySelector(selector).getBoundingClientRect());
      return {
        top: box.top,
        height: Math.round(box.height),
        oneRow: new Set(parts.map((part) => Math.round(part.top + part.height / 2))).size === 1,
        inside: parts.every((part) => part.left >= 0 && part.right <= box.right + 1),
        noSideScroll: document.documentElement.scrollWidth <= window.innerWidth,
      };
    });
    const atTop = await measure();
    expect(atTop).toMatchObject({ top: 0, oneRow: true, inside: true, noSideScroll: true });
    expect(atTop.height).toBeLessThanOrEqual(64);
    await page.evaluate(() => document.getElementById('experience').scrollIntoView({ block: 'start' }));
    await expect.poll(() => page.evaluate(() => Math.round(document.getElementById('experience').getBoundingClientRect().top)), { timeout: 6000 }).toBeLessThanOrEqual(120);
    expect(await measure()).toMatchObject({ top: 0, oneRow: true, inside: true, noSideScroll: true });
  });
}

test('NFR-04, D-13: on a phone the music control is an icon button with a translated name and a pressed state', async ({ page }) => {
  await openSite(page, 'kk');
  const music = page.locator('header [data-music]');
  const box = await music.boundingBox();
  expect(box.width).toBeLessThanOrEqual(40);
  await expect(music).toHaveAccessibleName(new RegExp(`^${DICTIONARY.kk.welcome_music}`));
  await expect(music).toHaveAttribute('title', DICTIONARY.kk.welcome_music);
  await expect(music).toHaveAttribute('aria-pressed', 'false');
});

test('FR-12, D-14: after a tap the audio context is running and the session is set to playback', async ({ page }) => {
  await page.goto('/');
  // The WebKit build Playwright ships for Windows has no Web Audio; the check runs wherever the engine has it.
  test.skip(await page.evaluate(() => typeof (window.AudioContext || window.webkitAudioContext) === 'undefined'), 'this WebKit build has no Web Audio');
  await page.addInitScript(() => {
    window.audioContexts = [];
    const Original = window.AudioContext || window.webkitAudioContext;
    const Spy = class extends Original {
      constructor(...args) {
        super(...args);
        window.audioContexts.push(this);
      }
    };
    window.AudioContext = Spy;
    window.webkitAudioContext = Spy;
  });
  await openWelcome(page);
  expect(await page.evaluate(() => window.audioContexts.length)).toBe(0);
  await page.locator('#welcome [data-music]').tap();
  await expect.poll(() => page.evaluate(() => window.audioContexts.map((context) => context.state))).toEqual(['running']);
  await expect(page.locator('#welcome [data-music]')).toHaveAttribute('aria-pressed', 'true');
  const session = await page.evaluate(() => (navigator.audioSession ? navigator.audioSession.type : 'unsupported'));
  expect(['playback', 'unsupported']).toContain(session);
});
