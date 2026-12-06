const { test, expect } = require('@playwright/test');
const { DICTIONARY, LANGS, readSource, openSite, setLanguage } = require('./helpers');

const EXPECTED = {
  kk: { title: 'Дана Кайрат', h1: 'Дана Кайрат', role: 'Болашақ дата-сайентист', nav: ['Білім', 'Жобалар мен технологиялар', 'Практикалық тәжірибе', 'Кодтан тыс және жоспарлар'] },
  ru: { title: 'Дана Кайрат', h1: 'Дана Кайрат', role: 'Будущий дата-сайентист', nav: ['Образование', 'Проекты и технологии', 'Практический опыт', 'Вне кода и планы'] },
  en: { title: 'Dana Kairat', h1: 'Dana Kairat', role: 'Aspiring Data Scientist', nav: ['Education', 'Projects & Tech', 'Hands-on Experience', 'Beyond code & Next'] },
};

const html = readSource('index.html');
const keysOf = (attribute) => [...html.matchAll(new RegExp(`${attribute}="([^"]+)"`, 'g'))].map((match) => match[1]);
const USED_KEYS = [...new Set([...keysOf('data-i'), ...keysOf('data-i-label')])];

for (const lang of LANGS) {
  test(`AC-01.2, NFR-08: choosing ${lang} sets lang, title and every visible text [${lang}]`, async ({ page }) => {
    await openSite(page);
    await setLanguage(page, lang);

    await expect(page.locator('html')).toHaveAttribute('lang', lang);
    await expect(page).toHaveTitle(EXPECTED[lang].title);
    await expect(page.locator('h1')).toHaveText(EXPECTED[lang].h1);
    await expect(page.locator('.role')).toHaveText(EXPECTED[lang].role);
    await expect(page.locator('nav a .dot + span')).toHaveText(EXPECTED[lang].nav);
    await expect(page.locator(`[data-lang="${lang}"]`)).toHaveAttribute('aria-pressed', 'true');

    // Elements with data-i-in are pinned to one language (the welcome screen hints).
    const mismatches = await page.evaluate(({ dictionary, current }) => [...document.querySelectorAll('[data-i]')]
      .filter((element) => element.textContent !== (dictionary[element.dataset.iIn] || dictionary[current])[element.dataset.i])
      .map((element) => element.dataset.i), { dictionary: DICTIONARY, current: lang });
    expect(mismatches).toEqual([]);

    const labels = await page.evaluate((text) => [...document.querySelectorAll('[data-i-label]')]
      .filter((element) => element.getAttribute('aria-label') !== text[element.dataset.iLabel])
      .map((element) => element.dataset.iLabel), DICTIONARY[lang]);
    expect(labels).toEqual([]);
  });
}

test('AC-01.2, NFR-08: switching back and forth leaves no text of the previous language', async ({ page }) => {
  await openSite(page);
  await setLanguage(page, 'kk');
  await setLanguage(page, 'ru');
  await setLanguage(page, 'en');
  await expect(page.locator('h1')).toHaveText('Dana Kairat');
  await expect(page.locator('main')).not.toContainText(/[а-яәғқңөұүһі]/i);
});

test('NFR-08: every data-i key in index.html exists in kk, ru and en and is not empty', () => {
  expect(USED_KEYS.length).toBeGreaterThan(50);
  for (const lang of LANGS) {
    const broken = USED_KEYS.filter((key) => typeof DICTIONARY[lang][key] !== 'string' || DICTIONARY[lang][key].trim() === '');
    expect(broken, `missing or empty in ${lang}`).toEqual([]);
  }
});

test('NFR-08: kk, ru and en define the same keys', () => {
  const keys = (lang) => Object.keys(DICTIONARY[lang]).sort();
  expect(keys('kk')).toEqual(keys('en'));
  expect(keys('ru')).toEqual(keys('en'));
});

test('NFR-08: index.html holds no visible text or label outside the dictionary', () => {
  const body = html.slice(html.indexOf('<body'));
  const withoutMarkup = body
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<script[\s\S]*?<\/script>/g, '')
    .replace(/<[^>]*>/g, '');
  expect(withoutMarkup.trim()).toBe('');
  expect(body).not.toMatch(/\s(aria-label|alt|title|placeholder|aria-description)=/);
  // The only literal text is the <title> fallback, replaced by setLang() at boot.
  expect(html.match(/<title>([^<]*)<\/title>/)[1]).toBe('Dana Kairat');
});

for (const lang of LANGS) {
  test(`NFR-08: every text node on the page belongs to a dictionary element [${lang}]`, async ({ page }) => {
    await openSite(page, lang);
    const strays = await page.evaluate(() => {
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      const found = [];
      while (walker.nextNode()) {
        const node = walker.currentNode;
        const text = node.textContent.trim();
        // The step counter prints language-neutral digits such as "01" and "/03".
        const counter = node.parentElement.closest('.count') && /^\/?\d+$/.test(text);
        if (text && !counter && !node.parentElement.closest('[data-i], script, style')) found.push(text);
      }
      return found;
    });
    expect(strays).toEqual([]);
  });

  test(`NFR-08: course titles carry lang="en" [${lang}]`, async ({ page }) => {
    await openSite(page, lang);
    const titles = page.locator('.courses li > span[data-i^="course_"]');
    await expect(titles).toHaveCount(13);
    const notEnglish = await titles.evaluateAll((spans) => spans.filter((span) => span.getAttribute('lang') !== 'en').map((span) => span.dataset.i));
    expect(notEnglish).toEqual([]);
    await expect(page.locator('html')).toHaveAttribute('lang', lang);
  });
}

test('NFR-08: Kazakh letters are covered by the self-hosted fonts', async ({ page }) => {
  await openSite(page, 'kk');
  const result = await page.evaluate(async () => {
    const letters = 'әғқңөұүһіӘҒҚҢӨҰҮҺІ';
    const faces = await document.fonts.load('400 17px "Fira Sans"', letters);
    const heading = await document.fonts.load('800 40px "Fira Sans Extra Condensed"', letters);
    const mono = await document.fonts.load('400 13px "Fira Mono"', letters);
    return { body: faces.length, heading: heading.length, mono: mono.length };
  });
  // Each family needs both Cyrillic subsets: the base one (і) and the extended one (ә ғ қ ң ө ұ ү һ).
  expect(result).toEqual({ body: 2, heading: 2, mono: 2 });
});
