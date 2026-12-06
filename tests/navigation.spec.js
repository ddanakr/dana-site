const { test, expect } = require('@playwright/test');
const { LANGS, SECTIONS, openSite, setLanguage, scrollToSection, expectCurrentSection } = require('./helpers');

test.use({ viewport: { width: 1280, height: 800 } });

for (const id of SECTIONS) {
  test(`AC-01.3: switching language keeps the current section in view [${id}]`, async ({ page }) => {
    await openSite(page);
    await scrollToSection(page, id);
    await page.evaluate(() => window.scrollBy(0, 150));
    await expectCurrentSection(page, id);

    for (const lang of ['kk', 'ru', 'en']) {
      await setLanguage(page, lang);
      await expectCurrentSection(page, id);
      const crosses = await page.evaluate((target) => {
        const rect = document.getElementById(target).getBoundingClientRect();
        const line = window.innerHeight * 0.45;
        return rect.top <= line && rect.bottom >= line;
      }, id);
      expect(crosses, `${id} still under the reading line in ${lang}`).toBe(true);
    }
  });

  test(`FR-14: clicking the header link scrolls to the section and marks it current [${id}]`, async ({ page }) => {
    await openSite(page);
    await page.locator(`nav a[href="#${id}"]`).click();

    await expectCurrentSection(page, id);
    await expect.poll(() => page.evaluate((target) => Math.round(document.getElementById(target).getBoundingClientRect().top), id)).toBeLessThanOrEqual(120);
    await expect(page.locator('nav a[aria-current="location"]')).toHaveCount(1);
    await expect(page.locator(`nav a[href="#${id}"]`)).toHaveAttribute('aria-current', 'location');
  });
}

test('FR-14: no link is marked current on the hero', async ({ page }) => {
  await openSite(page);
  await expect(page.locator('nav a[aria-current]')).toHaveCount(0);
});

test('FR-14: the link of the section at the end of the page stays current', async ({ page }) => {
  await openSite(page);
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expectCurrentSection(page, 'beyond');
});

test('FR-06: Education step counter reaches the last step going down and returns to 01 going up', async ({ page }) => {
  await openSite(page);
  const now = page.locator('#education .count-now');
  const all = page.locator('#education .count-all');

  await scrollToSection(page, 'education');
  await expect(now).toHaveText('01');
  await expect(all).toHaveText('/03');
  await expect(page.locator('#education .step-label span:not([hidden])')).toHaveText('KBTU');

  await page.locator('#education .course-list').evaluate((element) => element.scrollIntoView({ block: 'start' }));
  await expect(now).toHaveText('03');
  await expect(page.locator('#education .step-label span:not([hidden])')).toHaveText('Main courses');
  await expect(page.locator('#education .rail-progress i')).toHaveCSS('transform', 'matrix(1, 0, 0, 1, 0, 0)');

  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(now).toHaveText('01');
  await expect(page.locator('#education .step-label span:not([hidden])')).toHaveText('KBTU');
});

for (const lang of LANGS) {
  test(`FR-06: step counter and label follow the language [${lang}]`, async ({ page }) => {
    await openSite(page, lang);
    await page.locator('#education .course-list').evaluate((element) => element.scrollIntoView({ block: 'start' }));
    await expect(page.locator('#education .count-now')).toHaveText('03');
    await expect(page.locator('#education .step-label span:not([hidden])')).toHaveText({ kk: 'Негізгі пәндер', ru: 'Основные предметы', en: 'Main courses' }[lang]);
  });
}

test.describe('mobile menu', () => {
  test.use({ viewport: { width: 360, height: 740 } });

  const setup = async (page) => {
    await openSite(page);
    const button = page.locator('.menu-toggle');
    const nav = page.locator('#site-nav');
    return { button, nav };
  };

  test('FR-14, NFR-04: at 360 px the Sections button replaces the inline links', async ({ page }) => {
    const { button, nav } = await setup(page);
    await expect(button).toBeVisible();
    await expect(button).toHaveText('Sections');
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await expect(nav).toBeHidden();
  });

  test('NFR-04: Enter opens and closes the menu', async ({ page }) => {
    const { button, nav } = await setup(page);
    await button.focus();
    await page.keyboard.press('Enter');
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    await expect(nav).toBeVisible();
    await page.keyboard.press('Enter');
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await expect(nav).toBeHidden();
  });

  test('NFR-04: Space opens the menu', async ({ page }) => {
    const { button, nav } = await setup(page);
    await button.focus();
    await page.keyboard.press('Space');
    await expect(nav).toBeVisible();
  });

  test('NFR-04: Esc closes the menu and returns focus to the button', async ({ page }) => {
    const { button, nav } = await setup(page);
    await button.focus();
    await page.keyboard.press('Enter');
    await page.keyboard.press('Tab');
    await expect(nav.locator('a').first()).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(nav).toBeHidden();
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await expect(button).toBeFocused();
  });

  test('NFR-04: a click outside closes the menu and returns focus to the button', async ({ page }) => {
    const { button, nav } = await setup(page);
    await button.click();
    await expect(nav).toBeVisible();
    await page.mouse.click(180, 700);
    await expect(nav).toBeHidden();
    await expect(button).toBeFocused();
  });

  test('FR-14: choosing a link in the menu scrolls to the section and closes the menu', async ({ page }) => {
    const { button, nav } = await setup(page);
    await button.click();
    await nav.locator('a[href="#experience"]').click();
    await expect(nav).toBeHidden();
    await expectCurrentSection(page, 'experience');
  });

  test('NFR-04: the Sections button is named in every language', async ({ page }) => {
    const { button } = await setup(page);
    for (const [lang, label] of [['kk', 'Бөлімдер'], ['ru', 'Разделы'], ['en', 'Sections']]) {
      await setLanguage(page, lang);
      await expect(button).toHaveText(label);
      await expect(page.locator('#site-nav')).toHaveAttribute('aria-label', label);
    }
  });
});
