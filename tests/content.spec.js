const { test, expect } = require('@playwright/test');
const { LANGS, readSource, openSite } = require('./helpers');

const TEXT = {
  en: {
    uni: 'Kazakh-British Technical University (KBTU)', programme: 'Information Systems', years: '2024–2028', year: '3rd year',
    school: 'Lyceum No. 107, Almaty', courses: 'Main courses',
    groups: ['Software Engineering & Core CS', 'Data Science, AI & Math', 'Systems & Infrastructure'],
    projectTitles: ['mma-analytics-platform', 'football-ai-coach', 'meeting-memory', 'Knee 3D MRI Segmentation', 'Survival Analysis — Billboard Hot 100'],
    periods: ['30–31 Oct 2026', 'Jul–Oct 2026', 'Feb–Jun 2026'], experienceTitles: ['Decentrathon 6.0', 'ML Engineer intern', 'Deep Learning School'],
    memoryRole: 'Team project · my role: data and evaluation',
  },
  ru: {
    uni: 'Казахстанско-Британский технический университет (КБТУ)', programme: 'Информационные системы', years: '2024–2028', year: '3 курс',
    school: 'Лицей №107, Алматы', courses: 'Основные предметы',
    groups: ['Инженерия ПО и базовая информатика', 'Данные, ИИ и математика', 'Системы и инфраструктура'],
    projectTitles: ['mma-analytics-platform', 'football-ai-coach', 'meeting-memory', 'Сегментация 3D-МРТ коленного сустава', 'Анализ выживаемости — Billboard Hot 100'],
    periods: ['30–31 октября 2026', 'Июль–октябрь 2026', 'Февраль–июнь 2026'], experienceTitles: ['Decentrathon 6.0', 'ML-инженер (стажировка)', 'Deep Learning School'],
    memoryRole: 'Командный проект · моя роль: данные и оценка',
  },
  kk: {
    uni: 'Қазақстан-Британ техникалық университеті (ҚБТУ)', programme: 'Ақпараттық жүйелер', years: '2024–2028', year: '3-курс',
    school: '№107 лицей, Алматы', courses: 'Негізгі пәндер',
    groups: ['Бағдарламалық инженерия және негізгі информатика', 'Деректер, ЖИ және математика', 'Жүйелер және инфрақұрылым'],
    projectTitles: ['mma-analytics-platform', 'football-ai-coach', 'meeting-memory', 'Тізе буынының 3D МРТ сегментациясы', 'Өміршеңдік талдауы (survival analysis) — Billboard Hot 100'],
    periods: ['2026 ж. 30–31 қазан', '2026 ж. шілде–қазан', '2026 ж. ақпан–маусым'], experienceTitles: ['Decentrathon 6.0', 'ML-инженер (тағылымдама)', 'Deep Learning School'],
    memoryRole: 'Командалық жоба · менің рөлім: деректер және бағалау',
  },
};

const TAGS = [
  ['Python', 'FastAPI', 'PostgreSQL', 'LightGBM', 'YOLOv8', 'Streamlit', 'Docker'],
  ['Python', 'PyTorch', 'T-DEED', 'Tesseract', 'FFmpeg', 'SQLite', 'Streamlit'],
  ['Python', 'Streamlit', 'NetworkX', 'OpenAI API'],
  ['Python', 'PyTorch', 'MONAI'],
  ['Python', 'XGBoost', 'scikit-survival'],
];

const REPOSITORIES = [
  'https://github.com/ddanakr/mma-analytics-platform',
  'https://github.com/ddanakr/football-ai-coach',
  'https://github.com/SSSSSansan/meeting-memory',
];

for (const lang of LANGS) {
  test(`AC-03.2, AC-03.3: Education shows university, school and three groups under "Main courses" [${lang}]`, async ({ page }) => {
    const t = TEXT[lang];
    await openSite(page, lang);
    const education = page.locator('#education');

    await expect(education.locator('h2')).toBeVisible();
    await expect(education.locator('.schools h3')).toHaveText([t.uni, t.school]);
    await expect(education.locator('.schools .chips li')).toHaveText([t.programme, t.years, t.year]);
    await expect(education.locator('.course-list > h3')).toHaveText(t.courses);
    await expect(education.locator('.groups h4')).toHaveText(t.groups);
    await expect(education.locator('.groups .courses')).toHaveCount(3);
    expect(await education.locator('.groups .courses').evaluateAll((lists) => lists.map((list) => list.children.length))).toEqual([5, 6, 2]);
    await expect(education.locator('.badge')).toHaveCount(1);
  });

  test(`AC-04.1: five projects, each with title, description and technologies [${lang}]`, async ({ page }) => {
    await openSite(page, lang);
    const tiles = page.locator('#projects .tile');
    await expect(tiles).toHaveCount(5);
    await expect(tiles.locator('h3')).toHaveText(TEXT[lang].projectTitles);
    for (let i = 0; i < 5; i += 1) {
      await expect(tiles.nth(i).locator(':scope > p').first()).not.toBeEmpty();
      await expect(tiles.nth(i).locator('.chips li')).toHaveText(TAGS[i]);
    }
    await expect(tiles.nth(2).locator('.note')).toHaveText(TEXT[lang].memoryRole);
  });

  test(`AC-05.1: three experience entries, each with title, period and role or result [${lang}]`, async ({ page }) => {
    await openSite(page, lang);
    const entries = page.locator('#experience .entry');
    await expect(entries).toHaveCount(3);
    await expect(entries.locator('.period')).toHaveText(TEXT[lang].periods);
    await expect(entries.locator('h3')).toHaveText(TEXT[lang].experienceTitles);
    for (let i = 0; i < 3; i += 1) await expect(entries.nth(i).locator('.org')).not.toBeEmpty();
  });

  test(`AC-05.2, AC-06.3: items classified as omitted never appear [${lang}]`, async ({ page }) => {
    await openSite(page, lang);
    const rendered = await page.evaluate(() => document.documentElement.outerHTML);
    const visible = await page.evaluate(() => document.body.textContent);
    const FORBIDDEN = [
      /RBK/i, /certificat/i, /сертификат/i, /sertifikat/i,
      /\bphone\b/i, /телефон/i, /\btel:/i, /whatsapp/i,
      /master'?s/i, /магистр/i, /date of birth/i, /дата рождения/i, /туған күн/i,
    ];
    for (const pattern of FORBIDDEN) expect(rendered, String(pattern)).not.toMatch(pattern);
    expect(visible, 'phone number').not.toMatch(/\+?\d{1,3}[\s().-]?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{2}[\s.-]?\d{2}/);

    // Teammates are not named: the team project shows exactly its title, description, role and tags.
    const memory = page.locator('#projects .tile--memory [data-i]');
    expect(await memory.count()).toBe(2 + 1 + TAGS[2].length + 2);
    // The hackathon shows no case name or result: only title, role and period.
    await expect(page.locator('#experience .entry').first().locator('[data-i]')).toHaveCount(3);
    await expect(page.locator('#experience .entry').nth(2).locator('[data-i]')).toHaveCount(3);
  });
}

test('AC-05.2: source files contain no omitted items', () => {
  for (const file of ['index.html', 'translations.js']) {
    const source = readSource(file);
    expect(source, file).not.toMatch(/RBK|certificat|сертификат|\btel:|магистр|master's/i);
  }
});

test('AC-04.2, AC-04.3: exactly three repository links open in a new tab with noopener; Knee and Billboard have none', async ({ page }) => {
  await openSite(page);
  const links = page.locator('#projects a');
  await expect(links).toHaveCount(3);
  for (let i = 0; i < 3; i += 1) {
    await expect(links.nth(i)).toHaveAttribute('href', REPOSITORIES[i]);
    await expect(links.nth(i)).toHaveAttribute('target', '_blank');
    expect(await links.nth(i).getAttribute('rel')).toContain('noopener');
  }
  for (const name of ['knee', 'billboard']) {
    await expect(page.locator(`#projects .tile--${name} a`)).toHaveCount(0);
  }
  await expect(page.locator('#projects a[href=""], #projects a[href="#"]')).toHaveCount(0);
});

test('AC-06.1, AC-06.2: footer has an email link and GitHub and LinkedIn links in a new tab', async ({ page }) => {
  await openSite(page);
  const footer = page.locator('footer.end');
  await expect(footer.locator('a[href="mailto:qairatdana@gmail.com"]')).toHaveCount(1);
  await expect(footer.locator('a[href="mailto:qairatdana@gmail.com"]')).toContainText('qairatdana@gmail.com');
  for (const href of ['https://github.com/ddanakr', 'https://www.linkedin.com/in/dana-kairat/']) {
    const link = footer.locator(`a[href="${href}"]`);
    await expect(link).toHaveCount(1);
    await expect(link).toHaveAttribute('target', '_blank');
    expect(await link.getAttribute('rel')).toContain('noopener');
  }
  await expect(footer.locator('a')).toHaveCount(3);
});

test('AC-06.3: no form, input fields, photo or raster image anywhere', async ({ page }) => {
  const images = [];
  page.on('request', (request) => {
    if (['image', 'media'].includes(request.resourceType()) && !request.url().startsWith('data:')) images.push(request.url());
  });
  await openSite(page);
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  for (const selector of ['form', 'input', 'textarea', 'select', 'img', 'picture', 'video', 'audio', 'canvas', 'iframe', 'a[href^="tel:"]']) {
    await expect(page.locator(selector), selector).toHaveCount(0);
  }
  expect(images).toEqual([]);
});
