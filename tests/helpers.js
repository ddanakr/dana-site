const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { expect } = require('@playwright/test');

const ROOT = path.resolve(__dirname, '..');
const LANGS = ['kk', 'ru', 'en'];
const SECTIONS = ['education', 'projects', 'experience', 'beyond'];

const readSource = (file) => fs.readFileSync(path.join(ROOT, file), 'utf8');

// translations.js is evaluated outside the browser, so tests compare the page against the file.
const loadDictionary = () => {
  const sandbox = { window: {} };
  vm.runInNewContext(readSource('translations.js'), sandbox);
  return sandbox.window.TRANSLATIONS;
};

const DICTIONARY = loadDictionary();

const settle = (page) => page.evaluate(() => document.fonts.ready.then(() => undefined));

// Opens the page and stops at the welcome screen. `?test` also exposes app.test, the intro frame hook.
const openWelcome = async (page) => {
  await page.goto('/?test');
  await settle(page);
};

const waitForSite = (page) => expect.poll(() => page.evaluate(() => document.getElementById('site').inert)).toBe(false);

// Opens the site past the welcome screen. Reduced motion skips the intro, so content tests start at once.
const openSite = async (page, lang = 'en') => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openWelcome(page);
  await page.locator(`[data-pick="${lang}"]`).click();
  await waitForSite(page);
  await expect(page.locator('html')).toHaveAttribute('lang', lang);
  await settle(page);
};

const setLanguage = async (page, lang) => {
  await page.locator(`[data-lang="${lang}"]`).click();
  await expect(page.locator('html')).toHaveAttribute('lang', lang);
  await settle(page);
};

// After the intro, focus sits on the main heading. A keyboard pass of the whole page starts at the top again.
const restartTabOrder = (page) => page.evaluate(() => {
  const start = document.createElement('div');
  start.tabIndex = -1;
  document.body.prepend(start);
  start.focus();
  start.remove();
});

const scrollToSection = (page, id) => page.evaluate((target) => document.getElementById(target).scrollIntoView({ block: 'start' }), id);

const currentSection = (page) => page.evaluate(() => {
  const link = document.querySelector('nav a[aria-current]');
  return link ? link.hash.slice(1) : null;
});

const expectCurrentSection = (page, id) => expect.poll(() => currentSection(page)).toBe(id);

const rgb = (color) => color.match(/[\d.]+/g).slice(0, 3).map(Number);

const luminance = ([r, g, b]) => {
  const [lr, lg, lb] = [r, g, b].map((channel) => {
    const value = channel / 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * lr + 0.7152 * lg + 0.0722 * lb;
};

const contrastRatio = (first, second) => {
  const [light, dark] = [luminance(first), luminance(second)].sort((a, b) => b - a);
  return (light + 0.05) / (dark + 0.05);
};

// Measures the brightest background pixel behind an element: its text is made transparent, the
// element is photographed and the pixel with the highest luminance is the worst case for light text.
const worstBackground = async (page, locator) => {
  await locator.evaluate((element) => element.scrollIntoView({ block: 'center' }));
  const box = await locator.boundingBox();
  const inset = Math.min(3, box.width / 4, box.height / 4);
  const clip = { x: box.x + inset, y: box.y + inset, width: box.width - 2 * inset, height: box.height - 2 * inset };
  await page.evaluate(() => {
    const probe = document.createElement('style');
    probe.dataset.probe = '';
    probe.textContent = '*, *::before, *::after { color: transparent !important; text-shadow: none !important; -webkit-text-stroke: 0 !important; } *::before, *::after { background: none !important; }';
    document.head.append(probe);
  });
  const shot = await page.screenshot({ clip });
  await page.evaluate(() => document.querySelector('style[data-probe]').remove());
  return page.evaluate(async (base64) => {
    const image = new Image();
    image.src = `data:image/png;base64,${base64}`;
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = image.width;
    canvas.height = image.height;
    const context = canvas.getContext('2d');
    context.drawImage(image, 0, 0);
    const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
    const channel = (value) => {
      const v = value / 255;
      return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    };
    let best = [0, 0, 0];
    let bestLuminance = -1;
    for (let i = 0; i < data.length; i += 4) {
      const l = 0.2126 * channel(data[i]) + 0.7152 * channel(data[i + 1]) + 0.0722 * channel(data[i + 2]);
      if (l > bestLuminance) {
        bestLuminance = l;
        best = [data[i], data[i + 1], data[i + 2]];
      }
    }
    return best;
  }, shot.toString('base64'));
};

module.exports = {
  DICTIONARY, LANGS, SECTIONS, readSource, openWelcome, waitForSite, openSite, restartTabOrder, setLanguage, scrollToSection, currentSection, expectCurrentSection, rgb, contrastRatio, worstBackground,
};
