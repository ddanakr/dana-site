const { test, expect } = require('@playwright/test');
const { SECTIONS, openWelcome, waitForSite, openSite, setLanguage, scrollToSection, expectCurrentSection } = require('./helpers');

test.use({ viewport: { width: 1280, height: 800 } });

// The accent of each section as the rgb triple that the rim light uses (blue, purple, red, orange of AGENTS.md).
const RIM = { education: '43,108,176', projects: '107,70,193', experience: '197,48,48', beyond: '221,107,32' };
// GSAP also writes transform-origin next to a transform, and the hidden orb set receives its colour variable.
const TRANSFORM_ONLY = new Set(['transform', 'transform-origin', 'opacity', 'translate', 'scale', 'rotate', 'will-change', '--rim-rgb']);

// Opens the site with motion allowed: the intro is ended at once through the test hook.
const openAnimated = async (page) => {
  await openWelcome(page);
  await page.evaluate(() => window.app.test.finish());
  await waitForSite(page);
};

const frontRim = (page) => page.evaluate(() => {
  const front = [...document.querySelectorAll('.rim-set')].find((set) => Number(getComputedStyle(set).opacity) > 0.99);
  return front ? { color: front.style.getPropertyValue('--rim-rgb'), orb: getComputedStyle(front.querySelector('.o1')).backgroundImage } : null;
});

const expectRim = (page, color) => expect.poll(async () => (await frontRim(page))?.color, { timeout: 5000 }).toBe(color);

const scrollToEnd = (page) => page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));

const hiddenLeft = (page) => page.evaluate(() => {
  const transformed = (element) => {
    const { transform, opacity } = getComputedStyle(element);
    return (transform !== 'none' && transform !== 'matrix(1, 0, 0, 1, 0, 0)') || Number(opacity) < 1;
  };
  return [...document.querySelectorAll('[data-words] .word-inner, .card')].filter(transformed).length + document.querySelectorAll('.curtain').length;
});

test('FR-11: the rim light changes colour with each section, blue to purple to red to orange', async ({ page }) => {
  await openAnimated(page);
  await expectRim(page, RIM.education);
  for (const id of SECTIONS) {
    await scrollToSection(page, id);
    await page.evaluate(() => window.scrollBy(0, 150));
    await expectCurrentSection(page, id);
    await expectRim(page, RIM[id]);
    const [r, g, b] = RIM[id].split(',');
    expect((await frontRim(page)).orb).toContain(`rgba(${r}, ${g}, ${b}`);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await expectRim(page, RIM.education);
});

test('FR-11, NFR-05: with reduced motion the rim light still follows the section, without a fade', async ({ page }) => {
  await openSite(page);
  await scrollToSection(page, 'projects');
  await page.evaluate(() => window.scrollBy(0, 150));
  await expectRim(page, RIM.projects);
  expect(await page.evaluate(() => [...document.querySelectorAll('.rim-set')].map((set) => getComputedStyle(set).opacity))).toEqual(['1', '0']);
});

test('FR-11: the two orb sets crossfade by opacity, so a section change is never an abrupt jump', async ({ page }) => {
  await openAnimated(page);
  await scrollToSection(page, 'projects');
  await page.evaluate(() => window.scrollBy(0, 150));
  await expect.poll(() => page.evaluate(() => {
    const opacities = [...document.querySelectorAll('.rim-set')].map((set) => Number(getComputedStyle(set).opacity));
    return opacities.every((value) => value > 0.05 && value < 0.95);
  }), { timeout: 3000 }).toBe(true);
});

test('NFR-02, NFR-05: film grain sits at about 3% opacity and moves only when motion is allowed', async ({ page }) => {
  await openAnimated(page);
  const grain = () => page.evaluate(() => {
    const style = getComputedStyle(document.getElementById('grain'));
    return { opacity: Number(style.opacity), animation: style.animationName };
  });
  expect(await grain()).toEqual({ opacity: 0.03, animation: 'grain' });

  const still = await page.context().newPage();
  await still.emulateMedia({ reducedMotion: 'reduce' });
  await still.goto('/?test');
  expect(await still.evaluate(() => getComputedStyle(document.getElementById('grain')).animationName)).toBe('none');
});

test('FR-11, NFR-01: the libraries come from the pinned URLs with a hash, deferred, and Lenis waits for the intro', async ({ page }) => {
  await openWelcome(page);
  const scripts = await page.evaluate(() => [...document.querySelectorAll('script[src^="https://"]')].map((script) => ({
    src: script.src, integrity: script.integrity, crossOrigin: script.crossOrigin, defer: script.defer,
  })));
  expect(scripts.map((script) => script.src)).toEqual([
    'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js',
    'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js',
    'https://cdn.jsdelivr.net/npm/lenis@1.1.13/dist/lenis.min.js',
  ]);
  scripts.forEach((script) => {
    expect(script.integrity).toMatch(/^sha384-[A-Za-z0-9+/]{64}$/);
    expect(script.crossOrigin).toBe('anonymous');
    expect(script.defer).toBe(true);
  });
  expect(await page.evaluate(() => window.gsap.version)).toBe('3.12.5');

  await page.locator('[data-pick="en"]').click();
  await expect(page.locator('#intro')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.classList.contains('lenis-stopped'))).toBe(true);
  await page.keyboard.press('Escape');
  await expect(page.locator('#intro')).toHaveCount(0, { timeout: 3000 });
  await expect.poll(() => page.evaluate(() => document.documentElement.classList.contains('lenis-stopped'))).toBe(false);
  expect(await page.evaluate(() => document.documentElement.classList.contains('lenis'))).toBe(true);
});

test('NFR-07: a library file that does not match its hash is refused, and the page still shows everything', async ({ page }) => {
  await page.route('**/gsap.min.js', (route) => route.fulfill({ contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body: 'window.gsap = { tampered: true };' }));
  await openAnimated(page);
  expect(await page.evaluate(() => window.gsap)).toBeUndefined();
  await scrollToEnd(page);
  expect(await hiddenLeft(page)).toBe(0);
});

test('FR-11, NFR-05: with the CDN scripts blocked all content stays visible and the page still works', async ({ page }) => {
  await page.route(/cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net/, (route) => route.abort());
  await openAnimated(page);
  expect(await page.evaluate(() => [typeof window.gsap, typeof window.ScrollTrigger, typeof window.Lenis])).toEqual(['undefined', 'undefined', 'undefined']);
  expect(await page.evaluate(() => document.querySelectorAll('.word, .curtain, :not(.rail-progress > i)[style*="transform"], [style*="opacity"]').length)).toBe(0);

  const headings = await page.locator('main h2, footer h2').all();
  for (const heading of headings) await expect(heading).toBeVisible();
  for (const card of await page.locator('.card').all()) expect(await card.evaluate((element) => element.checkVisibility({ checkOpacity: true }))).toBe(true);

  await setLanguage(page, 'kk');
  await page.locator('nav a[href="#projects"]').click();
  await expectCurrentSection(page, 'projects');
  await expectRim(page, RIM.projects);
});

test('FR-11, NFR-05: with reduced motion nothing is transformed, split or hidden and all content is visible', async ({ page }) => {
  await openSite(page);
  await scrollToEnd(page);
  const state = await page.evaluate(() => ({
    split: document.querySelectorAll('.word, .curtain').length,
    inline: [...document.querySelectorAll('main *:not(.rail-progress > i), footer *')].filter((element) => element.style.transform || element.style.opacity).length,
    tails: [...document.querySelectorAll('.tails')].filter((tails) => tails.hasAttribute('transform')).length,
    orbs: [...document.querySelectorAll('.orb')].filter((orb) => orb.style.transform).length,
    lenis: document.documentElement.classList.contains('lenis'),
    triggers: window.ScrollTrigger ? window.ScrollTrigger.getAll().length : 0,
    hidden: [...document.querySelectorAll('main h2, main h3, main h4, footer h2, .card, .chips li, .courses li')].filter((element) => !element.checkVisibility({ checkOpacity: true })).length,
  }));
  expect(state).toEqual({ split: 0, inline: 0, tails: 0, orbs: 0, lenis: false, triggers: 0, hidden: 0 });

  await page.mouse.move(640, 400);
  await page.locator('footer .button').first().hover();
  await page.waitForTimeout(300);
  expect(await page.evaluate(() => [...document.querySelectorAll('.button, .pill, .card')].filter((element) => element.style.transform || element.style.getPropertyValue('--mx')).length)).toBe(0);
});

test('FR-11: headings and cards start hidden, are revealed by scrolling, and only transform and opacity are animated', async ({ page }) => {
  await openAnimated(page);
  const before = await page.evaluate(() => ({
    words: document.querySelectorAll('#h-projects .word-inner').length,
    curtains: document.querySelectorAll('.curtain').length,
    cards: document.querySelectorAll('.card').length,
    hiddenWord: getComputedStyle(document.querySelector('#h-projects .word-inner')).transform,
    hiddenCard: Number(getComputedStyle(document.querySelector('#projects .card')).opacity),
  }));
  expect(before.words).toBeGreaterThan(0);
  expect(before.curtains).toBe(before.cards);
  expect(before.hiddenWord).not.toBe('none');
  expect(before.hiddenCard).toBe(0);

  const properties = await page.evaluate(() => [...document.querySelectorAll('.card, .word-inner, .curtain, .rim-set, .orb, .tails')]
    .flatMap((element) => [...element.style]));
  expect(properties.filter((name) => !TRANSFORM_ONLY.has(name))).toEqual([]);

  await scrollToSection(page, 'projects');
  await page.evaluate(() => window.scrollBy(0, 100));
  await expect.poll(() => page.evaluate(() => {
    const word = getComputedStyle(document.querySelector('#h-projects .word-inner')).transform;
    return [word === 'none' || word === 'matrix(1, 0, 0, 1, 0, 0)', Number(getComputedStyle(document.querySelector('#projects .card')).opacity)];
  }), { timeout: 4000 }).toEqual([true, 1]);
});

test('FR-11, NFR-05: jumping straight to the end of the page leaves no heading or card hidden', async ({ page }) => {
  await openAnimated(page);
  expect(await hiddenLeft(page)).toBeGreaterThan(10);
  await scrollToEnd(page);
  await expect.poll(() => hiddenLeft(page), { timeout: 6000 }).toBe(0);
});

test('FR-11: a language switch keeps headings visible once revealed and hides the unrevealed ones again', async ({ page }) => {
  await openAnimated(page);
  await scrollToSection(page, 'projects');
  await expect.poll(() => page.evaluate(() => Number(getComputedStyle(document.querySelector('#projects .card')).opacity))).toBe(1);
  await setLanguage(page, 'ru');
  expect(await page.locator('#h-projects').innerText()).toBe('ПРОЕКТЫ И ТЕХНОЛОГИИ');
  expect(await page.evaluate(() => getComputedStyle(document.querySelector('#h-projects')).visibility)).toBe('visible');
  expect(await page.evaluate(() => document.querySelectorAll('#h-experience .word-inner').length)).toBeGreaterThan(0);
  await scrollToEnd(page);
  await expect.poll(() => hiddenLeft(page), { timeout: 6000 }).toBe(0);
});

test('FR-14, FR-06: with smooth scroll, the header links, the wheel and the step counter keep working', async ({ page }) => {
  await openAnimated(page);
  await page.mouse.move(640, 400);
  await page.mouse.wheel(0, 500);
  await expect.poll(() => page.evaluate(() => window.scrollY), { timeout: 3000 }).toBeGreaterThan(100);

  for (const id of ['projects', 'education', 'beyond']) {
    await page.locator(`nav a[href="#${id}"]`).click();
    await expectCurrentSection(page, id);
    await expect.poll(() => page.evaluate((target) => Math.round(document.getElementById(target).getBoundingClientRect().top), id), { timeout: 4000 }).toBeLessThanOrEqual(120);
  }
  await page.locator('nav a[href="#top"], a.brand').first().click();
  await expect.poll(() => page.evaluate(() => window.scrollY), { timeout: 4000 }).toBe(0);

  await scrollToSection(page, 'education');
  await page.locator('#education .course-list').evaluate((element) => element.scrollIntoView({ block: 'start' }));
  await expect(page.locator('#education .count-now')).toHaveText('03');
});

test('FR-11: the band tails sway while their band is on screen', async ({ page }) => {
  await openAnimated(page);
  await scrollToSection(page, 'projects');
  const angle = () => page.evaluate(() => document.querySelector('#projects .tails').getAttribute('transform'));
  const first = await angle();
  await page.waitForTimeout(700);
  expect(await angle()).not.toBe(first);
});

test('FR-11: spotlight borders and magnetic buttons follow a fine pointer', async ({ page }) => {
  await openAnimated(page);
  await scrollToSection(page, 'projects');
  await page.evaluate(() => window.scrollBy(0, 100));
  const card = page.locator('#projects .card').first();
  await expect.poll(() => card.evaluate((element) => Number(getComputedStyle(element).opacity))).toBe(1);
  const box = await card.boundingBox();
  await page.mouse.move(box.x + 120, box.y + 60);
  await expect.poll(() => card.evaluate((element) => ['--mx', '--my'].map((name) => Math.round(parseFloat(element.style.getPropertyValue(name)))))).toEqual([120, 60]);

  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  const button = await page.locator('footer .button').first().boundingBox();
  await page.mouse.move(button.x + button.width * 0.9, button.y + button.height / 2);
  await expect.poll(() => page.locator('footer .button').first().evaluate((element) => element.style.transform)).not.toBe('');
});

test.describe('touch screens', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 800 } });

  test('FR-11: a coarse pointer gets neither the spotlight nor magnetic buttons, but still the reveals', async ({ page }) => {
    await openAnimated(page);
    expect(await page.evaluate(() => matchMedia('(hover: hover) and (pointer: fine)').matches)).toBe(false);
    await scrollToSection(page, 'projects');
    await page.mouse.move(100, 300);
    await page.waitForTimeout(300);
    expect(await page.evaluate(() => [...document.querySelectorAll('.card, .button, .pill')].filter((element) => element.style.getPropertyValue('--mx') || element.style.transform.includes('translate') && !element.classList.contains('card')).length)).toBe(0);
    await scrollToEnd(page);
    await expect.poll(() => hiddenLeft(page), { timeout: 6000 }).toBe(0);
  });
});

test('NFR-02: layout shift stays under 0.1 from load through the intro to the end of the page', async ({ page }) => {
  await page.addInitScript(() => {
    window.shift = 0;
    new PerformanceObserver((list) => {
      list.getEntries().forEach((entry) => {
        if (!entry.hadRecentInput) window.shift += entry.value;
      });
    }).observe({ type: 'layout-shift', buffered: true });
  });
  await openWelcome(page);
  await page.locator('[data-pick="en"]').click();
  await expect(page.locator('#intro')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#intro')).toHaveCount(0, { timeout: 3000 });
  await waitForSite(page);
  await scrollToEnd(page);
  await page.waitForTimeout(1800);
  expect(await page.evaluate(() => window.shift)).toBeLessThan(0.1);
});

test('NFR-02: the scrollbar gutter stays reserved, so unlocking scroll after the intro does not move the page', async ({ page }) => {
  await openWelcome(page);
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollbarGutter)).toBe('stable');
  await page.evaluate(() => window.app.test.finish());
  await waitForSite(page);
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollbarGutter)).toBe('stable');
});
