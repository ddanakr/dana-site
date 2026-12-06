const { test, expect } = require('@playwright/test');
const { LANGS, openSite } = require('./helpers');

const FIRST_SCREENS = [[1280, 800], [360, 740], [667, 375], [844, 390]];
const WIDTHS = [320, 360, 768, 1280, 1920];

for (const [width, height] of FIRST_SCREENS) {
  for (const lang of LANGS) {
    test(`AC-03.1, FR-05: name and role are visible without scrolling at ${width}x${height} [${lang}]`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await openSite(page, lang);
      await page.evaluate(() => window.scrollTo(0, 0));

      const header = await page.locator('header').boundingBox();
      for (const selector of ['h1', '.role']) {
        const box = await page.locator(selector).boundingBox();
        expect(box.x, `${selector} left edge`).toBeGreaterThanOrEqual(0);
        expect(box.x + box.width, `${selector} right edge`).toBeLessThanOrEqual(width);
        expect(box.y + box.height, `${selector} bottom edge`).toBeLessThanOrEqual(height);
        expect(box.y, `${selector} below the header`).toBeGreaterThanOrEqual(header.y + header.height);
      }
    });
  }
}

for (const width of WIDTHS) {
  for (const lang of LANGS) {
    test(`NFR-06: no horizontal scroll at ${width}px [${lang}]`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await openSite(page, lang);
      const overflow = () => page.evaluate(() => ({
        page: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        body: document.body.scrollWidth - document.documentElement.clientWidth,
      }));
      // A reserved scrollbar gutter (scrollbar-gutter) can make the difference negative; only a positive one is overflow.
      const fits = async () => Object.values(await overflow()).every((excess) => excess <= 0);
      expect(await fits()).toBe(true);

      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      expect(await fits()).toBe(true);
      expect(await page.evaluate(() => window.scrollX)).toBe(0);
    });
  }
}
