const { test, expect } = require('@playwright/test');
const { DICTIONARY, LANGS, openWelcome, waitForSite, openSite, rgb, contrastRatio, worstBackground } = require('./helpers');

test.use({ viewport: { width: 1280, height: 800 } });

const LINK = 'https://youtu.be/LNXDORibqkE';

// The approved texts of C-23 in SPECS.md, copied here so that a wrong dictionary entry cannot pass.
const HINTS = {
  en: { text: 'Best with headphones. Want the 2012 series intro theme in the background? Open it in a new tab and mute the site music.', link: 'Open on YouTube' },
  ru: { text: 'Лучше в наушниках. Хотите на фоне заставку сериала 2012 года? Откройте её в новой вкладке и отключите музыку сайта.', link: 'Открыть на YouTube' },
  kk: { text: 'Құлаққаппен жақсы. Фонда 2012 жылғы сериалдың басты әуені болсын ба? Оны жаңа қойындыда ашып, сайт музыкасын өшіріңіз.', link: 'YouTube-та ашу' },
};

const BEYOND = {
  en: { hobbies: 'Hobbies', chips: ['classic literature', 'films', 'learning to sew', 'swimming'], plans: 'Plans', text: 'Become a data scientist; looking for internships and jobs.' },
  ru: { hobbies: 'Увлечения', chips: ['классическая литература', 'фильмы', 'учусь шить', 'плавание'], plans: 'Планы', text: 'Стать дата-сайентистом; ищу стажировки и работу.' },
  kk: { hobbies: 'Хобби', chips: ['классикалық әдебиет', 'фильмдер', 'тігін тігуді үйрену', 'жүзу'], plans: 'Жоспарлар', text: 'Дата-сайентист болу; тағылымдама мен жұмыс іздеп жүрмін.' },
};

const startIntro = async (page, lang = 'en') => {
  await openWelcome(page);
  await page.locator(`[data-pick="${lang}"]`).click();
  await expect(page.locator('#intro')).toBeVisible();
};

const expectHeroShown = async (page) => {
  await waitForSite(page);
  await expect(page.locator('h1')).toBeInViewport();
  await expect(page.locator('h1')).toBeFocused();
  expect(await page.evaluate(() => document.body.classList.contains('lock'))).toBe(false);
};

test('AC-01.1, FR-01: on load only the welcome screen is visible and interactive', async ({ page }) => {
  await openWelcome(page);
  await expect(page.locator('#welcome')).toBeVisible();
  await expect(page.locator('#welcome .big')).toHaveText(['Қазақша', 'Русский', 'English']);
  await expect(page.locator('#welcome [data-pick]').first()).toBeFocused();
  await expect(page.locator('#intro')).toBeHidden();
  expect(await page.evaluate(() => document.getElementById('site').inert)).toBe(true);

  // A click on the header's language buttons or on the first heading hits the welcome screen instead.
  const covered = await page.evaluate(() => ['header [data-lang="ru"]', 'h1'].map((selector) => {
    const box = document.querySelector(selector).getBoundingClientRect();
    return Boolean(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2)?.closest('#welcome'));
  }));
  expect(covered).toEqual([true, true]);

  // Tab never reaches the page behind the welcome screen.
  for (let i = 0; i < 12; i += 1) {
    await page.keyboard.press('Tab');
    expect(await page.evaluate(() => Boolean(document.activeElement.closest('#site')))).toBe(false);
  }

  // Scrolling is locked.
  await page.mouse.wheel(0, 900);
  await page.keyboard.press('PageDown');
  await page.keyboard.press('End');
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  expect(await page.evaluate(() => getComputedStyle(document.body).overflow)).toBe('hidden');
});

test('AC-01.1, NFR-07: the welcome screen stores nothing and is shown again on every load', async ({ page, context }) => {
  await openWelcome(page);
  await page.locator('[data-pick="ru"]').click();
  await page.reload();
  await expect(page.locator('#welcome')).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  expect(await context.cookies()).toEqual([]);
  expect(await page.evaluate(() => [localStorage.length, sessionStorage.length])).toEqual([0, 0]);
});

for (const lang of LANGS) {
  test(`AC-01.2, FR-01: choosing ${lang} on the welcome screen sets lang, text and the intro skip label [${lang}]`, async ({ page }) => {
    await startIntro(page, lang);
    await expect(page.locator('#welcome')).toBeHidden();
    await expect(page.locator('html')).toHaveAttribute('lang', lang);
    await expect(page.locator('#intro-skip')).toHaveText(DICTIONARY[lang].intro_skip);
    await expect(page.locator('#intro-skip')).toBeFocused();
    await expect(page).toHaveTitle(DICTIONARY[lang].meta_title);
    await expect(page.locator('h1')).toHaveText(DICTIONARY[lang].hero_name);
    await expect(page.locator('nav a .dot + span')).toHaveText([DICTIONARY[lang].nav1, DICTIONARY[lang].nav2, DICTIONARY[lang].nav3, DICTIONARY[lang].nav4]);
  });
}

test('AC-01.2, AC-07.2: Enter and Space choose a language on the welcome screen', async ({ page }) => {
  await openWelcome(page);
  await page.keyboard.press('Enter');
  await expect(page.locator('html')).toHaveAttribute('lang', 'kk');
  await expect(page.locator('#intro')).toBeVisible();

  await page.reload();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await expect(page.locator('[data-pick="en"]')).toBeFocused();
  await page.keyboard.press('Space');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('#intro')).toBeVisible();
});

test('AC-02.1, FR-04: the Skip button ends the intro and shows the hero within 1 second', async ({ page }) => {
  await startIntro(page);
  await page.locator('#intro-skip').click();
  const started = Date.now();
  await expect(page.locator('#intro')).toHaveCount(0, { timeout: 1000 });
  expect(Date.now() - started).toBeLessThan(1000);
  await expectHeroShown(page);
});

test('AC-02.1, FR-04: Esc ends the intro and shows the hero within 1 second', async ({ page }) => {
  await startIntro(page, 'ru');
  await page.keyboard.press('Escape');
  const started = Date.now();
  await expect(page.locator('#intro')).toHaveCount(0, { timeout: 1000 });
  expect(Date.now() - started).toBeLessThan(1000);
  await expectHeroShown(page);
});

test('AC-02.1: the intro is page-locked while it plays', async ({ page }) => {
  await startIntro(page);
  expect(await page.evaluate(() => document.getElementById('site').inert)).toBe(true);
  await page.mouse.wheel(0, 900);
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  await expect(page.locator('#intro-skip')).toBeFocused();
});

test('AC-02.2, NFR-05, FR-04: with reduced motion no intro plays and the hero appears at once', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openWelcome(page);
  expect(await page.evaluate(() => getComputedStyle(document.querySelector('#welcome .big')).transitionDuration)).toBe('0s');

  await page.locator('[data-pick="kk"]').click();
  await expectHeroShown(page);
  await expect(page.locator('#intro')).toHaveCount(0);
  await expect(page.locator('#ring')).toHaveCount(0);
  await expect(page.locator('canvas')).toHaveCount(0);
  await expect(page.locator('html')).toHaveAttribute('lang', 'kk');
});

test('AC-02.3, FR-03: the intro ends on its own after about 5 seconds, shows the hero and enables scrolling', async ({ page }) => {
  await startIntro(page, 'en');
  const started = Date.now();
  await expect(page.locator('#intro')).toHaveCount(0, { timeout: 8000 });
  const seconds = (Date.now() - started) / 1000;
  expect(seconds).toBeGreaterThan(4);
  expect(seconds).toBeLessThan(7);

  await expectHeroShown(page);
  await expect(page.locator('#ring')).toHaveCount(0);
  await page.mouse.wheel(0, 700);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
});

test('FR-03, NFR-10: the test hook draws frames from code only and is absent without ?test', async ({ page }) => {
  await page.goto('/');
  expect(await page.evaluate(() => 'test' in window.app)).toBe(false);

  await openWelcome(page);
  const painted = (t) => page.evaluate((time) => {
    window.app.test.render(time);
    const canvas = document.getElementById('space');
    const { data } = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height);
    let lit = 0;
    for (let i = 0; i < data.length; i += 4 * 97) if (data[i] + data[i + 1] + data[i + 2] > 60) lit += 1;
    return { lit, street: getComputedStyle(document.getElementById('intro-street')).visibility, horizon: getComputedStyle(document.getElementById('intro-horizon')).visibility };
  }, t);

  expect((await painted(0.5)).lit).toBeGreaterThan(50);
  expect((await painted(1.5)).lit).toBeGreaterThan(50);
  expect((await painted(3.5)).horizon).toBe('visible');
  expect((await painted(4.2)).street).toBe('visible');
  await expect(page.locator('#intro')).toBeVisible();
  expect(await page.evaluate(() => document.querySelectorAll('#intro image, #intro img, #intro video').length)).toBe(0);

  await page.evaluate(() => window.app.test.finish());
  await expectHeroShown(page);
});

test('NFR-01, NFR-10: the welcome screen and intro load under 1.5 MB with no raster image or media', async ({ page }) => {
  const sizes = [];
  const kinds = [];
  page.on('response', (response) => {
    kinds.push(response.request().resourceType());
    sizes.push(response.body().then((body) => body.length));
  });
  await startIntro(page);
  await page.waitForTimeout(1500);
  await page.keyboard.press('Escape');
  await expect(page.locator('#intro')).toHaveCount(0, { timeout: 2000 });
  await page.waitForLoadState('networkidle');

  const total = (await Promise.all(sizes)).reduce((sum, size) => sum + size, 0);
  expect(total).toBeLessThan(1.5 * 1024 * 1024);
  expect(kinds.filter((kind) => ['image', 'media'].includes(kind))).toEqual([]);
});

test('FR-03, NFR-07: welcome, intro and skip log no console errors or warnings', async ({ page }) => {
  const problems = [];
  page.on('console', (message) => {
    if (['error', 'warning'].includes(message.type())) problems.push(message.text());
  });
  page.on('pageerror', (error) => problems.push(error.message));
  page.on('requestfailed', (request) => problems.push(`failed: ${request.url()}`));
  await startIntro(page, 'kk');
  await page.waitForTimeout(2200);
  await page.keyboard.press('Escape');
  await expect(page.locator('#intro')).toHaveCount(0, { timeout: 2000 });
  expect(problems).toEqual([]);
});

test('AC-08.3, FR-15: the welcome screen shows the approved hint texts, each with one plain link', async ({ page }) => {
  await openWelcome(page);
  for (const lang of LANGS) {
    const hint = page.locator(`.welcome-hints p[lang="${lang}"]`);
    await expect(hint.locator('span[data-i="hint_text"]')).toHaveText(HINTS[lang].text);
    await expect(hint.locator('a span[data-i="hint_link"]')).toHaveText(HINTS[lang].link);
    const link = hint.locator('a');
    await expect(link).toHaveCount(1);
    await expect(link).toHaveAttribute('href', LINK);
    await expect(link).toHaveAttribute('target', '_blank');
    await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  }
  await expect(page.locator('#welcome a')).toHaveCount(3);
  await expect(page.locator('#welcome a[href*="?"], #welcome a[href*="si="]')).toHaveCount(0);
});

test('AC-08.3, FR-15: nothing from YouTube is embedded or requested before the click; the click opens a new tab', async ({ page, context }) => {
  const requested = [];
  context.on('request', (request) => requested.push(request.url()));
  await context.route(/youtu(\.be|be\.com)/, (route) => route.fulfill({ status: 200, contentType: 'text/html', body: '<title>video</title>' }));

  await openWelcome(page);
  await page.waitForLoadState('networkidle');
  await expect(page.locator('iframe, embed, object, video, audio, link[rel="preconnect"], link[rel="dns-prefetch"], link[rel="prefetch"]')).toHaveCount(0);
  expect(requested.filter((url) => /youtu/.test(url))).toEqual([]);

  const [popup] = await Promise.all([context.waitForEvent('page'), page.locator('.welcome-hints p[lang="en"] a').click()]);
  await popup.waitForLoadState();
  expect(popup.url()).toBe(LINK);
  expect(requested.filter((url) => /youtu/.test(url))).toEqual([LINK]);
  await expect(page.locator('#welcome')).toBeVisible();
});

test('AC-08.3, FR-15: the music switch on the welcome screen is visual only and stays off', async ({ page }) => {
  await openWelcome(page);
  const toggle = page.locator('#welcome [role="switch"]');
  await expect(toggle).toHaveAccessibleName(DICTIONARY.en.welcome_music);
  await expect(toggle).toHaveAttribute('aria-checked', 'false');
  await toggle.click({ force: true });
  await page.keyboard.press('Space');
  await expect(toggle).toHaveAttribute('aria-checked', 'false');
  await expect(page.locator('#welcome')).toBeVisible();
  await expect(page.locator('audio')).toHaveCount(0);
});

for (const lang of LANGS) {
  test(`FR-09: Beyond code & Next shows the hobbies and the plans [${lang}]`, async ({ page }) => {
    await openSite(page, lang);
    const cards = page.locator('#beyond .stack .card');
    await expect(cards).toHaveCount(2);
    await expect(cards.nth(0).locator('h3')).toHaveText(BEYOND[lang].hobbies);
    await expect(cards.nth(0).locator('.chips li')).toHaveText(BEYOND[lang].chips);
    await expect(cards.nth(1).locator('h3')).toHaveText(BEYOND[lang].plans);
    await expect(cards.nth(1).locator('p')).toHaveText(BEYOND[lang].text);
  });
}

test('FR-05, NFR-10: the hero skyline is inline, decorative, drawn in code and holds no image', async ({ page }) => {
  await openSite(page);
  const sky = page.locator('.hero svg.sky');
  await expect(sky).toHaveCount(1);
  await expect(sky).toHaveAttribute('aria-hidden', 'true');
  expect(await sky.locator('rect').count()).toBeGreaterThan(200);
  await expect(page.locator('.hero img, .hero image, .hero canvas, .hero video')).toHaveCount(0);
  expect(await sky.evaluate((element) => getComputedStyle(element).pointerEvents)).toBe('none');
});

const HERO_SCREENS = [[1280, 800], [768, 1024], [360, 740], [1920, 1080]];
// Small text must reach 4.5:1 against the brightest pixel behind it; the name is large text (3:1).
const HERO_TEXT = [['eyebrow', '.hero .eyebrow', 4.5], ['role', '.hero .role', 4.5], ['tagline', '.hero .tagline', 4.5], ['name', '.hero h1', 3]];

for (const [width, height] of HERO_SCREENS) {
  for (const lang of LANGS) {
    test(`NFR-03, AC-07.3: hero text keeps its contrast over the city skyline at ${width}x${height} [${lang}]`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await openSite(page, lang);
      await page.evaluate(() => window.scrollTo(0, 0));
      for (const [label, selector, minimum] of HERO_TEXT) {
        const element = page.locator(selector);
        const color = await element.evaluate((node) => getComputedStyle(node).color);
        await page.evaluate(() => window.scrollTo(0, 0));
        const background = await worstBackground(page, element);
        expect(contrastRatio(rgb(color), background), `${label}: ${color} on rgb(${background})`).toBeGreaterThanOrEqual(minimum);
      }
    });
  }
}

test('AC-01.1, NFR-03: welcome screen text keeps 4.5:1', async ({ page }) => {
  await openWelcome(page);
  for (const selector of ['.welcome-title', '.welcome-langs .big', '.welcome-langs .code', '.welcome-label', '.welcome-hints p:first-child span', '.welcome-hints a']) {
    const element = page.locator(selector).first();
    const color = await element.evaluate((node) => getComputedStyle(node).color);
    const background = await worstBackground(page, element);
    expect(contrastRatio(rgb(color), background), `${selector}: ${color} on rgb(${background})`).toBeGreaterThanOrEqual(4.5);
  }
});

test('AC-02.1, AC-02.3: when the intro ends, by itself, by Skip or by Esc, nothing of it is left over the site', async ({ page }) => {
  const leftovers = () => page.evaluate(() => ({
    elements: document.querySelectorAll('#intro, #ring, .intro-name, .intro-steps, .intro-skip, canvas').length,
    logoOnTop: Boolean(document.elementFromPoint(60, 36)?.closest('header')),
  }));
  await startIntro(page);
  await page.locator('#intro-skip').click();
  await expect(page.locator('#intro')).toHaveCount(0, { timeout: 1500 });
  expect(await leftovers()).toEqual({ elements: 0, logoOnTop: true });

  await startIntro(page, 'ru');
  await page.keyboard.press('Escape');
  await expect(page.locator('#intro')).toHaveCount(0, { timeout: 1500 });
  expect(await leftovers()).toEqual({ elements: 0, logoOnTop: true });

  await startIntro(page, 'kk');
  await expect(page.locator('#intro')).toHaveCount(0, { timeout: 8000 });
  expect(await leftovers()).toEqual({ elements: 0, logoOnTop: true });
});

test('AC-02.3, FR-03: the label, progress bars and Skip button fade out before the light flood reaches the header', async ({ page }) => {
  await openWelcome(page);
  const opacities = (t) => page.evaluate((time) => {
    window.app.test.render(time);
    return ['.intro-name', '.intro-foot'].map((selector) => Number(getComputedStyle(document.querySelector(selector)).opacity));
  }, t);
  expect(await opacities(1)).toEqual([1, 1]);
  expect(await opacities(4.5)).toEqual([0, 0]);
  expect(await opacities(5)).toEqual([0, 0]);
});

test('AC-01.1: language rows share one left edge and show no selection box', async ({ page }) => {
  await openWelcome(page);
  const left = (selector) => page.locator(selector).evaluateAll((nodes) => nodes.map((node) => Math.round(node.getBoundingClientRect().left)));
  const labels = await left('#welcome .big');
  expect(new Set(labels).size).toBe(1);
  expect(await left('#welcome .dot').then((dots) => new Set(dots).size)).toBe(1);

  for (const lang of LANGS) {
    await page.locator(`[data-pick="${lang}"]`).focus();
    expect(await page.locator(`[data-pick="${lang}"]`).evaluate((node) => getComputedStyle(node).outlineStyle)).toBe('none');
    expect(await page.locator(`[data-pick="${lang}"] .big`).evaluate((node) => getComputedStyle(node).outlineWidth)).toBe('2px');
  }
  expect(await left('#welcome .big')).toEqual(labels);
});
