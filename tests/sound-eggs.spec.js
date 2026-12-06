const { test, expect } = require('@playwright/test');
const { DICTIONARY, LANGS, openWelcome, waitForSite, openSite, setLanguage, restartTabOrder } = require('./helpers');

test.use({ viewport: { width: 1280, height: 800 } });

const LIBRARIES = [
  'https://cdn.jsdelivr.net/npm/lenis@1.1.13/dist/lenis.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js',
];
const RIM = { 1: '43,108,176', 2: '107,70,193', 3: '197,48,48', 4: '221,107,32' };

// Counts every AudioContext the page creates, so a test can tell "no audio machinery at all" from "silent".
const spyOnAudio = (page) => page.addInitScript(() => {
  window.audioContexts = [];
  const Original = window.AudioContext;
  window.AudioContext = class extends Original {
    constructor(...args) {
      super(...args);
      window.audioContexts.push(this);
    }
  };
});

const contexts = (page) => page.evaluate(() => window.audioContexts.map((context) => context.state));

const frontRimColor = (page) => page.evaluate(() => {
  const front = [...document.querySelectorAll('.rim-set')].find((set) => Number(getComputedStyle(set).opacity) > 0.99);
  return front ? front.style.getPropertyValue('--rim-rgb') : null;
});

const headerMusic = (page) => page.locator('header [data-music]');
const welcomeMusic = (page) => page.locator('#welcome [data-music]');
const headerState = (page) => page.locator('header [data-music-state]');
const stealthSwitch = (page) => page.locator('.stealth-toggle');
const manhole = (page) => page.locator('.manhole');

test('AC-08.1, NFR-05: with reduced motion nothing creates an AudioContext or plays before a click, and the music switches stay enabled', async ({ page }) => {
  await spyOnAudio(page);
  await openSite(page);
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.keyboard.press('Space');
  expect(await contexts(page)).toEqual([]);
  await expect(page.locator('audio, video')).toHaveCount(0);
  await expect(headerMusic(page)).toHaveAttribute('aria-pressed', 'false');
  await expect(headerMusic(page)).toBeEnabled();
  await headerMusic(page).click();
  expect(await contexts(page)).toEqual(['running']);
});

test('FR-12, NFR-10: the music starts only after a click, runs without errors and stops', async ({ page }) => {
  const problems = [];
  page.on('console', (message) => {
    if (['error', 'warning'].includes(message.type())) problems.push(message.text());
  });
  page.on('pageerror', (error) => problems.push(error.message));
  await spyOnAudio(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openWelcome(page);
  expect(await contexts(page)).toEqual([]);
  await welcomeMusic(page).click();
  await page.waitForTimeout(2500);
  expect(await contexts(page)).toEqual(['running']);
  await welcomeMusic(page).click();
  await expect.poll(() => contexts(page)).toEqual(['suspended']);
  expect(problems).toEqual([]);
});

test('AC-08.2: the welcome switch and the header switch share one state and start and stop one AudioContext', async ({ page }) => {
  await spyOnAudio(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openWelcome(page);
  await expect(welcomeMusic(page)).toHaveAttribute('aria-pressed', 'false');
  expect(await contexts(page)).toEqual([]);

  await welcomeMusic(page).click();
  await expect(welcomeMusic(page)).toHaveAttribute('aria-pressed', 'true');
  await expect(headerMusic(page)).toHaveAttribute('aria-pressed', 'true');
  expect(await contexts(page)).toEqual(['running']);

  await page.locator('[data-pick="en"]').click();
  await waitForSite(page);
  await expect(headerState(page)).toHaveText(DICTIONARY.en.music_on);
  await headerMusic(page).click();
  await expect(headerMusic(page)).toHaveAttribute('aria-pressed', 'false');
  await expect(headerState(page)).toHaveText(DICTIONARY.en.music_off);
  await expect.poll(() => contexts(page)).toEqual(['suspended']);

  await headerMusic(page).click();
  await expect(headerMusic(page)).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(() => contexts(page)).toEqual(['running']);
});

for (const lang of LANGS) {
  test(`AC-08.2: the header music label follows the language [${lang}]`, async ({ page }) => {
    await openSite(page, lang);
    const text = DICTIONARY[lang];
    await expect(headerState(page)).toHaveText(text.music_off);
    await headerMusic(page).click();
    await expect(headerState(page)).toHaveText(text.music_on);
  });
}

test('AC-08.2: the music label is translated when the language changes while the music is on', async ({ page }) => {
  await openSite(page, 'en');
  await headerMusic(page).click();
  await setLanguage(page, 'kk');
  await expect(headerState(page)).toHaveText(DICTIONARY.kk.music_on);
});

test('AC-07.2: the music and Stealth switches work with Enter and Space', async ({ page }) => {
  await openSite(page);
  for (const key of ['Enter', 'Space']) {
    await headerMusic(page).focus();
    await page.keyboard.press(key);
    await expect(headerMusic(page)).toHaveAttribute('aria-pressed', 'true');
    await page.keyboard.press(key);
    await expect(headerMusic(page)).toHaveAttribute('aria-pressed', 'false');

    await stealthSwitch(page).focus();
    await page.keyboard.press(key);
    await expect(stealthSwitch(page)).toHaveAttribute('aria-pressed', 'true');
    await page.keyboard.press(key);
    await expect(stealthSwitch(page)).toHaveAttribute('aria-pressed', 'false');
  }
});

test('AC-07.2: the header music and Stealth buttons and the manhole are in the tab order and show focus', async ({ page }) => {
  await openSite(page);
  await restartTabOrder(page);
  const seen = new Set();
  for (let i = 0; i < 60 && seen.size < 3; i += 1) {
    await page.keyboard.press('Tab');
    const hit = await page.evaluate(() => {
      const element = document.activeElement;
      const outline = getComputedStyle(element).outlineStyle !== 'none' && parseFloat(getComputedStyle(element).outlineWidth) > 0;
      return { key: element.matches('header [data-music]') ? 'music' : element.matches('.manhole') ? 'manhole' : element.matches('[data-stealth]') ? 'stealth' : null, outline };
    });
    if (hit.key) {
      expect(hit.outline).toBe(true);
      seen.add(hit.key);
    }
  }
  expect([...seen].sort()).toEqual(['manhole', 'music', 'stealth']);
});

test('AC-09.1: keys 1 to 4 set the rim light to blue, purple, red and orange', async ({ page }) => {
  await openSite(page);
  for (const key of [4, 3, 2, 1]) {
    await page.keyboard.press(String(key));
    await expect.poll(() => frontRimColor(page)).toBe(RIM[key]);
  }
});

test('AC-09.1: the keys are ignored with modifier keys and inside text fields', async ({ page }) => {
  await openSite(page);
  await page.keyboard.press('3');
  await expect.poll(() => frontRimColor(page)).toBe(RIM[3]);
  await page.keyboard.press('Control+2');
  await page.keyboard.press('Alt+2');
  await page.keyboard.press('Shift+2');
  await page.evaluate(() => {
    const field = document.createElement('input');
    field.id = 'probe';
    field.style.cssText = 'position: fixed; top: 0; left: 0; z-index: 99';
    document.body.append(field);
    field.focus();
  });
  await page.keyboard.press('2');
  expect(await frontRimColor(page)).toBe(RIM[3]);
  await page.evaluate(() => document.getElementById('probe').remove());
});

test('AC-09.1: the keys work after clicking a link or a button and are ignored while Stealth mode is on', async ({ page }) => {
  await openSite(page);
  await page.locator('[data-lang="en"]').click();
  await page.keyboard.press('3');
  await expect.poll(() => frontRimColor(page)).toBe(RIM[3]);
  await page.locator('nav a[href="#projects"]').click();
  await page.keyboard.press('2');
  await expect.poll(() => frontRimColor(page)).toBe(RIM[2]);
  await stealthSwitch(page).click();
  await page.keyboard.press('4');
  expect(await frontRimColor(page)).toBe(RIM[2]);
  await stealthSwitch(page).click();
  await page.keyboard.press('4');
  await expect.poll(() => frontRimColor(page)).toBe(RIM[4]);
});

test('AC-09.3: Stealth mode during a colour fade leaves one rim set fully visible and the other hidden', async ({ page }) => {
  await openWelcome(page);
  await page.evaluate(() => window.app.test.finish());
  await waitForSite(page);
  await page.keyboard.press('3');
  await stealthSwitch(page).click();
  const opacities = await page.evaluate(() => [...document.querySelectorAll('.rim-set')].map((set) => Number(getComputedStyle(set).opacity)).sort());
  expect(opacities).toEqual([0, 1]);
});

test('AC-09.3, NFR-04: the Stealth state is shown by the icon as well as by colour, and the buttons have 3:1 borders', async ({ page }) => {
  await openSite(page);
  const slash = page.locator('.stealth-toggle path + path');
  await expect(slash).toBeHidden();
  const ratio = (selector) => page.locator(selector).evaluate((element) => {
    const channel = (value) => { const v = value / 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
    const luminance = (color) => { const [r, g, b] = color.match(/[0-9.]+/g).map(Number); return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b); };
    const [light, dark] = [luminance(getComputedStyle(element).borderTopColor), luminance(getComputedStyle(document.querySelector('header')).backgroundColor)].sort((x, y) => y - x);
    return (light + 0.05) / (dark + 0.05);
  });
  expect(await ratio('.music-toggle')).toBeGreaterThanOrEqual(3);
  expect(await ratio('.stealth-toggle')).toBeGreaterThanOrEqual(3);
  await stealthSwitch(page).click();
  await expect(slash).toBeVisible();
});

test('AC-09.1: the keys do nothing on the welcome screen', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openWelcome(page);
  await page.keyboard.press('3');
  await page.locator('[data-pick="en"]').click();
  await waitForSite(page);
  await expect.poll(() => frontRimColor(page)).toBe(RIM[1]);
});

test('AC-09.2: three clicks on the manhole button open it and show the message', async ({ page }) => {
  await openSite(page, 'en');
  await expect(manhole(page)).toHaveAccessibleName(DICTIONARY.en.manhole_label);
  expect(await manhole(page).evaluate((element) => element.tagName)).toBe('BUTTON');
  const note = page.locator('.manhole-note p');
  await expect(note).toBeHidden();
  await manhole(page).click();
  await manhole(page).click();
  await expect(note).toBeHidden();
  await expect(manhole(page)).not.toHaveClass(/is-open/);
  await manhole(page).click();
  await expect(manhole(page)).toHaveClass(/is-open/);
  await expect(note).toBeVisible();
  await expect(note).toHaveText(DICTIONARY.en.manhole_message);
});

for (const lang of LANGS) {
  test(`AC-09.2: the hidden message and the manhole label are shown in the current language [${lang}]`, async ({ page }) => {
    await openSite(page, lang);
    await expect(manhole(page)).toHaveAccessibleName(DICTIONARY[lang].manhole_label);
    for (let i = 0; i < 3; i += 1) await manhole(page).press('Enter');
    await expect(page.locator('.manhole-note p')).toHaveText(DICTIONARY[lang].manhole_message);
  });
}

test('AC-09.2: the opened message follows a language change', async ({ page }) => {
  await openSite(page, 'en');
  for (let i = 0; i < 3; i += 1) await manhole(page).click();
  await setLanguage(page, 'ru');
  await expect(page.locator('.manhole-note p')).toHaveText(DICTIONARY.ru.manhole_message);
});

test('AC-09.2: the lid opens with transform only', async ({ page }) => {
  await openWelcome(page);
  await page.evaluate(() => window.app.test.finish());
  await waitForSite(page);
  for (let i = 0; i < 3; i += 1) await manhole(page).click();
  const lid = page.locator('.manhole-lid');
  await expect.poll(() => lid.evaluate((element) => getComputedStyle(element).transform)).not.toBe('none');
  const properties = await page.evaluate(() => [...document.querySelectorAll('.manhole *')].flatMap((element) => getComputedStyle(element).transitionProperty.split(', ')));
  expect(new Set(properties.filter((name) => name !== 'all'))).toEqual(new Set(['transform', 'opacity']));
});

test('AC-09.3: Stealth mode stops animation, hides grain and orbs and keeps the content readable', async ({ page }) => {
  await openWelcome(page);
  await page.evaluate(() => window.app.test.finish());
  await waitForSite(page);
  await expect(page.locator('#grain')).toBeVisible();
  await expect(page.locator('#rim')).toBeVisible();
  await stealthSwitch(page).click();
  await expect(stealthSwitch(page)).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#grain')).toBeHidden();
  await expect(page.locator('#rim')).toBeHidden();
  const state = await page.evaluate(() => ({
    running: document.getAnimations().length,
    curtains: document.querySelectorAll('.curtain').length,
    faded: [...document.querySelectorAll('.card')].filter((card) => Number(getComputedStyle(card).opacity) < 1).length,
    wordsHidden: [...document.querySelectorAll('[data-words] .word-inner')].filter((word) => !['none', 'matrix(1, 0, 0, 1, 0, 0)'].includes(getComputedStyle(word).transform)).length,
  }));
  expect(state).toEqual({ running: 0, curtains: 0, faded: 0, wordsHidden: 0 });
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expect(page.locator('.privacy')).toBeVisible();
  await expect(page.locator('#education .card').first()).toHaveCSS('opacity', '1');

  await stealthSwitch(page).click();
  await expect(stealthSwitch(page)).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('#grain')).toBeVisible();
});

for (const lang of LANGS) {
  test(`AC-09.3, AC-07.2: on a phone the Stealth switch lives in the Sections menu [${lang}]`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await openSite(page, lang);
    await expect(stealthSwitch(page)).toBeHidden();
    await page.locator('.menu-toggle').click();
    const inMenu = page.locator('.stealth-in-menu');
    await expect(inMenu).toBeVisible();
    await expect(inMenu).toHaveAccessibleName(DICTIONARY[lang].stealth_label);
    await inMenu.focus();
    await page.keyboard.press('Enter');
    await expect(inMenu).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('html')).toHaveClass(/stealth/);
    await page.keyboard.press('Space');
    await expect(inMenu).toHaveAttribute('aria-pressed', 'false');
    await expect(page.locator('html')).not.toHaveClass(/stealth/);
  });
}

for (const width of [360, 768, 1280]) {
  test(`NFR-06: the header with the music and Stealth buttons does not overflow at ${width}px in Kazakh`, async ({ page }) => {
    await page.setViewportSize({ width, height: 740 });
    await openSite(page, 'kk');
    const fits = await page.evaluate(() => {
      const header = document.querySelector('header');
      const box = header.getBoundingClientRect();
      const inside = [...header.querySelectorAll('.brand, .langs, .music-toggle, .stealth-toggle, .menu-toggle')]
        .filter((element) => element.getClientRects().length)
        .every((element) => element.getBoundingClientRect().right <= box.right + 1);
      return { inside, page: document.documentElement.scrollWidth <= window.innerWidth };
    });
    expect(fits).toEqual({ inside: true, page: true });
  });
}

test('AC-09.3: switching Stealth mode off restores smooth scroll, keeps content visible and keeps it visible after a language change', async ({ page }) => {
  await openWelcome(page);
  await page.evaluate(() => window.app.test.finish());
  await waitForSite(page);
  await expect(page.locator('html')).toHaveClass(/lenis/);
  await stealthSwitch(page).click();
  await expect(page.locator('html')).not.toHaveClass(/lenis/);
  await stealthSwitch(page).click();
  await expect(page.locator('html')).toHaveClass(/lenis/);
  await setLanguage(page, 'ru');
  const hidden = await page.evaluate(() => [...document.querySelectorAll('.card, [data-words] .word-inner, .curtain')].filter((element) => element.matches('.curtain') || Number(getComputedStyle(element).opacity) < 1 || !['none', 'matrix(1, 0, 0, 1, 0, 0)'].includes(getComputedStyle(element).transform)).length);
  expect(hidden).toBe(0);
  await page.mouse.move(640, 400);
  await page.mouse.wheel(0, 600);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(100);
  await page.locator('nav a[href="#projects"]').click();
  await expect.poll(() => page.evaluate(() => document.getElementById('projects').getBoundingClientRect().top), { timeout: 6000 }).toBeLessThan(200);
});

test('AC-09.3: anchor links still work after Stealth mode', async ({ page }) => {
  await openWelcome(page);
  await page.evaluate(() => window.app.test.finish());
  await waitForSite(page);
  await stealthSwitch(page).click();
  await page.locator('nav a[href="#projects"]').click();
  await expect.poll(() => page.evaluate(() => document.getElementById('projects').getBoundingClientRect().top)).toBeLessThan(200);
});

for (const lang of LANGS) {
  test(`C-24: the privacy statement is in the footer [${lang}]`, async ({ page }) => {
    await openSite(page, lang);
    await expect(page.locator('footer .privacy')).toHaveText(DICTIONARY[lang].privacy);
    await expect(stealthSwitch(page)).toHaveAccessibleName(DICTIONARY[lang].stealth_label);
    await expect(stealthSwitch(page)).toHaveAttribute('title', DICTIONARY[lang].stealth_label);
  });
}

test('FR-12, FR-13, NFR-07: music, the manhole, Stealth mode and the keys cause no new network requests and no console problems', async ({ page }) => {
  const external = new Set();
  const media = [];
  const problems = [];
  const infos = [];
  page.on('request', (request) => {
    const { protocol, hostname } = new URL(request.url());
    if (protocol !== 'data:' && hostname !== 'localhost') external.add(request.url());
    if (['media', 'websocket', 'eventsource'].includes(request.resourceType())) media.push(request.url());
  });
  page.on('console', (message) => {
    if (['error', 'warning'].includes(message.type())) problems.push(message.text());
    if (message.type() === 'info') infos.push(message.text());
  });
  page.on('pageerror', (error) => problems.push(error.message));

  await openSite(page);
  await headerMusic(page).click();
  for (const key of ['1', '2', '3', '4']) await page.keyboard.press(key);
  for (let i = 0; i < 3; i += 1) await manhole(page).click();
  await stealthSwitch(page).click();
  await headerMusic(page).click();
  await page.waitForLoadState('networkidle');

  expect([...external].sort()).toEqual(LIBRARIES);
  expect(media).toEqual([]);
  expect(problems).toEqual([]);
  expect(infos.filter((text) => text.includes('github.com/ddanakr') && text.includes('1'))).toHaveLength(1);
});

test('FR-12, D-14: a click asks for the playback audio session; without that API a silent clip unlocks audio in the same click', async ({ page }) => {
  await page.addInitScript(() => {
    window.sessionTypes = [];
    window.silentPlays = 0;
    let type = 'auto';
    Object.defineProperty(navigator, 'audioSession', { configurable: true, get: () => ({ get type() { return type; }, set type(value) { type = value; window.sessionTypes.push(value); } }) });
    HTMLMediaElement.prototype.play = function play() { window.silentPlays += 1; return Promise.resolve(); };
  });
  await openWelcome(page);
  expect(await page.evaluate(() => window.sessionTypes)).toEqual([]);
  await welcomeMusic(page).click();
  expect(await page.evaluate(() => ({ types: window.sessionTypes, plays: window.silentPlays }))).toEqual({ types: ['playback'], plays: 0 });

  await page.addInitScript(() => Object.defineProperty(navigator, 'audioSession', { configurable: true, get: () => undefined }));
  await page.reload();
  await page.evaluate(() => { window.silentPlays = 0; HTMLMediaElement.prototype.play = function play() { window.silentPlays += 1; return Promise.resolve(); }; });
  await welcomeMusic(page).click();
  expect(await page.evaluate(() => window.silentPlays)).toBe(1);
});

test('FR-12, D-14: a restored page (pageshow) resumes a suspended context only while the music is on', async ({ page }) => {
  await spyOnAudio(page);
  await openWelcome(page);
  await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent('pageshow')));
  expect(await contexts(page)).toEqual([]);
  await welcomeMusic(page).click();
  await page.evaluate(() => window.audioContexts[0].suspend());
  await expect.poll(() => contexts(page)).toEqual(['suspended']);
  await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent('pageshow')));
  await expect.poll(() => contexts(page)).toEqual(['running']);
});
