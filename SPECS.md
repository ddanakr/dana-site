# SPECS.md — requirements, content and design

Single source of truth for the personal website. IDs are stable and must never be renumbered. Priority: M = must, S = should, C = could.

## 1. Scope

A single-author portfolio in three languages (KK, RU, EN) with a cinematic intro and scroll-driven sections. Hosting: InfinityFree free subdomain over HTTPS, static files only. Authentication is excluded. Contact is by links only. Deadline: 2026-12-06 23:59:59.

## 2. Functional requirements

| ID | Requirement | Priority |
| --- | --- | --- |
| FR-01 | A welcome screen asks the visitor to choose Kazakh, Russian or English before anything else is shown. | M |
| FR-02 | The chosen language sets all visible text, the page `lang` attribute and the document title; the visitor can switch language at any time from the header. | M |
| FR-03 | After language choice a skippable intro of about 5 seconds plays (space, hyperjump, planet, night city, manhole) and ends on the first screen. | M |
| FR-04 | The intro has a visible Skip button and responds to `Esc`; with `prefers-reduced-motion` the intro is skipped automatically. | M |
| FR-05 | The hero shows the author's name, a role line and a short tagline; the four content sections are reachable from the header navigation (FR-14). | M |
| FR-06 | An Education section lists the university, the school and the main courses grouped into three groups. | M |
| FR-07 | A Projects & Tech section lists projects with title, short description, technologies and a repository link where one exists. | M |
| FR-08 | A Hands-on Experience section lists the internship, the hackathon and the external course, each with period and role. | M |
| FR-09 | A "Beyond code & Next" section lists hobbies and career plans. | S |
| FR-10 | A footer shows GitHub, LinkedIn and email as links; the email link opens the visitor's mail client. | M |
| FR-11 | Each of the four sections has its own accent colour and the light colour of the page changes smoothly while scrolling between them. | S |
| FR-12 | Background music is available through a switch, is off by default and never starts without a click. | S |
| FR-13 | Hidden interactions: keys 1–4 switch the accent light colour, three clicks on the footer manhole reveal a hidden message, a Stealth mode switch disables animation and grain. | C |
| FR-14 | Navigation links scroll to sections and the current section is highlighted in the header. | S |
| FR-15 | The welcome screen shows a short hint with an external link to a third-party soundtrack video; the link opens in a new tab and the site embeds no player. | C |

## 3. Non-functional requirements

| ID | Category | Requirement | Check |
| --- | --- | --- | --- |
| NFR-01 | Performance | First screen under 1.5 MB transferred (no music); the intro uses no video or raster images. | Network panel, cold load |
| NFR-02 | Performance | LCP under 2.5 s and layout shift under 0.1 on throttled Fast 4G. | Lighthouse mobile |
| NFR-03 | Accessibility | Body text contrast at least 4.5:1, large text at least 3:1 on every section background. | Contrast audit per accent |
| NFR-04 | Accessibility | Every interactive element is keyboard-reachable with a visible focus ring; meaningful images and icons have text alternatives. | Keyboard pass, Lighthouse accessibility ≥ 90 |
| NFR-05 | Accessibility | With `prefers-reduced-motion` the intro, smooth scroll and parallax are off; sound never starts without an explicit click. | OS setting test |
| NFR-06 | Compatibility | Current Chrome, Firefox, Safari and Edge; 360–1920 px width without horizontal scrolling. | Manual pass at 360, 768, 1280, 1920 px |
| NFR-07 | Security and privacy | HTTPS, no analytics or trackers, no visitor data stored, only items classified Public are published. The site's own code sets no cookies; InfinityFree's free hosting answers a first visit with a browser-check page that sets one technical `__test` cookie, which the privacy statement (C-24) discloses. | Network review, content inventory |
| NFR-08 | Internationalisation | KK, RU and EN render with full glyph coverage (ә ғ қ ң ө ұ ү һ і); no text outside the dictionary. | Visual check in three languages, code search |
| NFR-09 | Maintainability | Plain HTML/CSS/JS, no build step; the site files are uploaded to InfinityFree as they are. | Deployment dry run |
| NFR-10 | Legal | No copied frames, characters, logos or music from third-party franchises; every asset is original or has a recorded licence. | Asset table below |

## 4. User stories and acceptance criteria

**US-01 Choose a language** (FR-01, FR-02, NFR-08)
- AC-01.1 Given the site opens for the first time, when the page loads, then only the welcome screen with three language buttons is visible.
- AC-01.2 Given the welcome screen, when I choose Kazakh, then every visible text is Kazakh and `lang` is `kk`.
- AC-01.3 Given any section, when I use the header language switch, then text changes without reload and I stay on the same section.

**US-02 Skip the intro** (FR-03, FR-04, NFR-05)
- AC-02.1 Given the intro is playing, when I click Skip or press `Esc`, then the intro stops and the hero is shown within 1 second.
- AC-02.2 Given `prefers-reduced-motion` is enabled, when I choose a language, then the intro does not play and the hero appears immediately.
- AC-02.3 Given the intro plays to the end (about 5 s), then the hero is shown and scrolling is enabled.

**US-03 Understand who the author is** (FR-05, FR-06)
- AC-03.1 Given the hero is visible, then I see the name and a one-line role description without scrolling.
- AC-03.2 Given Education is in view, then I see the university with years, the school and the courses in three groups.
- AC-03.3 Given a course list, then it is labelled as the main courses, not a complete list.

**US-04 Review projects** (FR-07)
- AC-04.1 Given the Projects section, then each project shows title, short description and technologies.
- AC-04.2 Given a project with a public repository, when I click its link, then the repository opens in a new tab with `rel="noopener"`.
- AC-04.3 Given a project without a public repository, then no broken or empty link is shown.

**US-05 See practical experience** (FR-08)
- AC-05.1 Given Hands-on Experience, then each entry shows title, period and role or result.
- AC-05.2 Given an item classified as omitted, then it is not shown at all.

**US-06 Contact the author** (FR-10, NFR-07)
- AC-06.1 Given the footer, when I click the email link, then my mail client opens with the author's address.
- AC-06.2 Given the footer, when I click GitHub or LinkedIn, then the profile opens in a new tab.
- AC-06.3 Given the whole site, then there is no contact form, phone number or photo.

**US-07 Use keyboard and assistive tools** (NFR-03, NFR-04)
- AC-07.1 Given any state, when I press Tab repeatedly, then focus moves in logical order with a visible outline.
- AC-07.2 Given language buttons, Skip, music switch and navigation links, when I press Enter or Space, then each works.
- AC-07.3 Given any section, then text contrast is at least 4.5:1.

**US-08 Control sound** (FR-12)
- AC-08.1 Given the site has just loaded, then no audio is playing.
- AC-08.2 Given the music switch, when I click it, then music starts and the switch shows the on state; clicking again stops it.
- AC-08.3 Given the welcome screen, when I click the soundtrack link, then the video opens in a new tab with `rel="noopener"` and nothing from that site is embedded or loaded on the page.

**US-09 Discover hidden details** (FR-13)
- AC-09.1 Given any section, when I press 1, 2, 3 or 4, then the accent light changes to blue, purple, red or orange.
- AC-09.2 Given the footer, when I click the manhole three times, then a hidden message appears in the current language.
- AC-09.3 Given Stealth mode is on, then animation and grain are off and content stays readable.

## 5. Backlog

| Order | Iteration | Item | Covers | Priority |
| --- | --- | --- | --- | --- |
| 1 | 1 | Page skeleton, header, footer, anchors, semantic HTML | FR-05, FR-10, FR-14, NFR-06 | M |
| 2 | 1 | Translation dictionary and language switch | FR-01, FR-02, US-01, NFR-08 | M |
| 3 | 1 | Education section | FR-06, US-03 | M |
| 4 | 1 | Projects section | FR-07, US-04 | M |
| 5 | 1 | Hands-on Experience section | FR-08, US-05 | M |
| 6 | 1 | Contact links in the footer | FR-10, US-06 | M |
| 7 | 1 | Keyboard focus, contrast, `lang` pass | NFR-03, NFR-04, US-07 | M |
| 8 | 1 | Welcome screen and skippable intro with reduced-motion fallback | FR-03, FR-04, US-02, NFR-05 | M |
| 9 | 2 | Scroll-driven accent colours, rim light, grain, smooth scroll | FR-11, NFR-01, NFR-02 | S |
| 10 | 2 | Beyond code & Next section | FR-09 | S |
| 11 | 2 | Music switch with synthesized loop | FR-12, US-08, NFR-10 | S |
| 12 | 2 | Hidden interactions | FR-13, US-09 | C |
| 13 | 2 | Deployment to InfinityFree and HTTPS check | NFR-07, NFR-09 | M |
| 14 | 2 | Welcome-screen soundtrack hint with external link | FR-15, NFR-07 | C |

Out of scope: accounts and authentication, contact form, database or server code, analytics, visitor photo, third-party franchise content.

## 6. Content (public only)

Course titles are shown in English in all languages.

| ID | EN | RU | KK |
| --- | --- | --- | --- |
| C-01 | Dana Kairat | Дана Кайрат | Дана Кайрат |
| C-02 (hero eyebrow) | Information Systems — KBTU · 2024–2028 | Информационные системы — КБТУ · 2024–2028 | Ақпараттық жүйелер — ҚБТУ · 2024–2028 |
| C-02 (hero role) | Aspiring Data Scientist | Будущий дата-сайентист | Болашақ дата-сайентист |
| C-02 (hero tagline) | Information Systems student at KBTU, growing into data science and machine learning. | Студентка КБТУ по направлению «Информационные системы», расту в data science и машинном обучении. | ҚБТУ-дың «Ақпараттық жүйелер» бағытының студенті, data science пен машиналық оқыту саласында дамып келемін. |
| C-02 (scroll cue) | Scroll | Листайте | Төмен |
| C-03 | Kazakh-British Technical University (KBTU), Information Systems, 2024–2028, 3rd year | Казахстанско-Британский технический университет (КБТУ), Информационные системы, 2024–2028, 3 курс | Қазақстан-Британ техникалық университеті (ҚБТУ), Ақпараттық жүйелер, 2024–2028, 3-курс |
| C-04 | Lyceum No. 107, Almaty | Лицей №107, Алматы | №107 лицей, Алматы |
| C-05 | Software Engineering & Core CS | Инженерия ПО и базовая информатика | Бағдарламалық инженерия және негізгі информатика |
| C-06 | Data Science, AI & Math | Данные, ИИ и математика | Деректер, ЖИ және математика |
| C-07 | Systems & Infrastructure | Системы и инфраструктура | Жүйелер және инфрақұрылым |
| C-11 | Main courses | Основные предметы | Негізгі пәндер |

C-03 is shown as four separate texts, plus the university short name used as a step label:

| ID | Key | EN | RU | KK |
| --- | --- | --- | --- | --- |
| C-03 | `edu_uni_short` | KBTU | КБТУ | ҚБТУ |
| C-03 | `edu_uni_name` | Kazakh-British Technical University (KBTU) | Казахстанско-Британский технический университет (КБТУ) | Қазақстан-Британ техникалық университеті (ҚБТУ) |
| C-03 | `edu_uni_programme` | Information Systems | Информационные системы | Ақпараттық жүйелер |
| C-03 | `edu_uni_years` | 2024–2028 | 2024–2028 | 2024–2028 |
| C-03 | `edu_uni_year` | 3rd year | 3 курс | 3-курс |

The in-progress mark on STAT3131 (`edu_in_progress`): EN "in progress", RU "изучаю сейчас", KK "қазір оқып жүрмін".

Courses, group 1: Principles of Programming I (CSCI1103) and II (CSCI1204), Algorithms and Data Structures (CSCI2105), Object-Oriented Programming and Design (CSCI2106), Web Development (INFT2205).
Courses, group 2: Introduction to Machine Learning (CSCI3237), Databases (CSCI2104), Statistics (STAT2201), Advanced Statistics (STAT3131, in progress), Linear Algebra for Engineers (MATH1203), Discrete Structures (CSCI1102).
Courses, group 3: Computer Systems Architecture (CSCI3115), IT Infrastructure and Computer Networks (INFT2102).

Projects. Each shows a title, one short sentence, technology tags and a repository link where one exists.

- C-12 mma-analytics-platform. Tags: Python, FastAPI, PostgreSQL, LightGBM, YOLOv8, Streamlit, Docker. Link `https://github.com/ddanakr/mma-analytics-platform`
- C-13 football-ai-coach. Tags: Python, PyTorch, T-DEED, Tesseract, FFmpeg, SQLite, Streamlit. Link `https://github.com/ddanakr/football-ai-coach`
- C-14 meeting-memory, team project for Scribal; role: data and evaluation; teammates not named. Tags: Python, Streamlit, NetworkX, OpenAI API. Link `https://github.com/SSSSSansan/meeting-memory`
- C-15 Knee 3D MRI Segmentation. Tags: Python, PyTorch, MONAI. No link.
- C-16 Survival Analysis — Billboard Hot 100. Tags: Python, XGBoost, scikit-survival. No link.

| ID | Key | EN | RU | KK |
| --- | --- | --- | --- | --- |
| C-12 | `proj_mma_title` | mma-analytics-platform | mma-analytics-platform | mma-analytics-platform |
| C-12 | `proj_mma_desc` | Fighter and opponent profiling from UFC data, with weak-area analysis and an experimental outcome forecast. | Профили бойцов и соперников по данным UFC с анализом слабых зон и экспериментальным прогнозом исхода. | UFC деректері бойынша файтерлер мен қарсыластардың профильдері, әлсіз тұстарды талдау және нәтижеге эксперименттік болжам. |
| C-13 | `proj_football_title` | football-ai-coach | football-ai-coach | football-ai-coach |
| C-13 | `proj_football_desc` | Timestamped match-event catalogue from Kazakhstan Premier League recordings, with a Q&A agent in Russian and Kazakh. | Каталог событий матчей с таймкодами по записям Премьер-лиги Казахстана и Q&A-агент на русском и казахском. | Қазақстан Премьер-лигасының жазбаларынан уақыт белгілері бар матч оқиғаларының каталогы және орыс пен қазақ тілдеріндегі сұрақ-жауап агенті. |
| C-14 | `proj_memory_title` | meeting-memory | meeting-memory | meeting-memory |
| C-14 | `proj_memory_desc` | Extracts decisions, tasks and open questions from meeting transcripts; compares RAG, GraphRAG and hybrid retrieval. | Извлекает решения, задачи и открытые вопросы из транскриптов встреч; сравнивает RAG, GraphRAG и гибридный поиск. | Кездесу транскрипттерінен шешімдерді, тапсырмаларды және ашық сұрақтарды бөліп алады; RAG, GraphRAG және гибридті іздеуді салыстырады. |
| C-14 | `proj_memory_role` | Team project · my role: data and evaluation | Командный проект · моя роль: данные и оценка | Командалық жоба · менің рөлім: деректер және бағалау |
| C-15 | `proj_knee_title` | Knee 3D MRI Segmentation | Сегментация 3D-МРТ коленного сустава | Тізе буынының 3D МРТ сегментациясы |
| C-15 | `proj_knee_desc` | 3D U-Net segmentation of knee MRI trained on 400+ volumes; mean Dice 0.89 on the test set. | Сегментация МРТ колена с 3D U-Net, обученной на 400+ объёмах; средний Dice 0,89 на тестовой выборке. | 400+ көлемде оқытылған 3D U-Net арқылы тізе МРТ-сын сегментациялау; тест жиынында орташа Dice 0,89. |
| C-16 | `proj_billboard_title` | Survival Analysis — Billboard Hot 100 | Анализ выживаемости — Billboard Hot 100 | Өміршеңдік талдауы (survival analysis) — Billboard Hot 100 |
| C-16 | `proj_billboard_desc` | Predicts when a track leaves the chart; best C-index 0.70 across three survival models. | Прогнозирует, когда трек покинет чарт; лучший C-index среди трёх моделей выживаемости — 0,70. | Тректің чарттан қашан шығатынын болжайды; үш өміршеңдік моделі арасындағы ең жақсы C-index — 0,70. |

Hands-on Experience. C-18 shows no result; C-19 shows no certificate image.

| ID | Key | EN | RU | KK |
| --- | --- | --- | --- | --- |
| C-17 | `exp_intern_title` | ML Engineer intern | ML-инженер (стажировка) | ML-инженер (тағылымдама) |
| C-17 | `exp_intern_org` | Alfacenter (R&D Solutions) | Alfacenter (R&D Solutions) | Alfacenter (R&D Solutions) |
| C-17 | `exp_intern_period` | Jul–Oct 2026 | Июль–октябрь 2026 | 2026 ж. шілде–қазан |
| C-17 | `exp_intern_desc` | Apnea detection from ECG; RL agents for climate control (best agent, SAC: comfort violations 30% → 10%, 7.6% energy saved). | Детекция апноэ по ЭКГ; RL-агенты для управления климатом (лучший агент, SAC: нарушения комфорта 30% → 10%, экономия энергии 7,6%). | ЭКГ арқылы апноэні анықтау; климатты басқаруға арналған RL-агенттер (ең үздік агент, SAC: жайлылықтың бұзылуы 30% → 10%, 7,6% энергия үнемделді). |
| C-18 | `exp_hack_title` | Decentrathon 6.0 | Decentrathon 6.0 | Decentrathon 6.0 |
| C-18 | `exp_hack_role` | Hackathon participant | Участница хакатона | Хакатон қатысушысы |
| C-18 | `exp_hack_period` | 30–31 Oct 2026 | 30–31 октября 2026 | 2026 ж. 30–31 қазан |
| C-19 | `exp_course_title` | Deep Learning School | Deep Learning School | Deep Learning School |
| C-19 | `exp_course_role` | Course, completed | Курс пройден | Курс аяқталды |
| C-19 | `exp_course_period` | Feb–Jun 2026 | Февраль–июнь 2026 | 2026 ж. ақпан–маусым |

Beyond code & Next:

| ID | Key | EN | RU | KK |
| --- | --- | --- | --- | --- |
| C-20 | `beyond_hobbies_label` | Hobbies | Увлечения | Хобби |
| C-20 | `beyond_hobby_lit` | classic literature | классическая литература | классикалық әдебиет |
| C-20 | `beyond_hobby_films` | films | фильмы | фильмдер |
| C-20 | `beyond_hobby_sew` | learning to sew | учусь шить | тігін тігуді үйрену |
| C-20 | `beyond_hobby_swim` | swimming | плавание | жүзу |
| C-21 | `beyond_plans_label` | Plans | Планы | Жоспарлар |
| C-21 | `beyond_plans` | Become a data scientist; looking for internships and jobs. | Стать дата-сайентистом; ищу стажировки и работу. | Дата-сайентист болу; тағылымдама мен жұмыс іздеп жүрмін. |

Other content:

- C-23 Welcome-screen hint (link `https://youtu.be/LNXDORibqkE`, no tracking parameters): EN "Best with headphones. Want the 2012 series intro theme in the background? Open it in a new tab and mute the site music." Link label "Open on YouTube". RU "Лучше в наушниках. Хотите на фоне заставку сериала 2012 года? Откройте её в новой вкладке и отключите музыку сайта." Label "Открыть на YouTube". KK "Құлаққаппен жақсы. Фонда 2012 жылғы сериалдың басты әуені болсын ба? Оны жаңа қойындыда ашып, сайт музыкасын өшіріңіз." Label "YouTube-та ашу".
- C-24 Privacy statement (footer, near the contacts, key `privacy`): EN "Privacy: the site itself uses no analytics and stores no data about visitors. The free hosting sets one technical cookie to protect against bots. External links open services with their own privacy policies." RU "Приватность: сам сайт не использует аналитику и не хранит данные посетителей. Бесплатный хостинг ставит одну техническую cookie для защиты от ботов. Внешние ссылки ведут на сервисы со своими правилами конфиденциальности." KK "Құпиялық: сайттың өзі аналитиканы пайдаланбайды және келушілер туралы деректерді сақтамайды. Тегін хостинг боттардан қорғау үшін бір техникалық cookie орнатады. Сыртқы сілтемелер жеке құпиялық саясаты бар сервистерге бағыттайды."
- FR-13 texts (keys `music_on`, `music_off`, `manhole_label`, `manhole_message`, `stealth_label`): music state EN on/off, RU вкл/выкл, KK қосулы/өшірулі; manhole label EN "Manhole cover", RU "Люк", KK "Люк"; message EN "You found the hidden way down. Thanks for looking this closely.", RU "Вы нашли тайный ход. Спасибо, что смотрите так внимательно.", KK "Сіз жасырын жолды таптыңыз. Осылай мұқият қарағаныңызға рахмет."; Stealth mode switch EN "Stealth mode", RU "Режим невидимки", KK "Жасырын режим".
- C-25 404 page (keys `notfound_title`, `notfound_home`; all three languages shown at once, link to `/`): EN "Page not found" / "Back to the home page"; RU "Страница не найдена" / "Вернуться на главную"; KK "Бет табылмады" / "Басты бетке оралу".
- C-22 footer heading: EN "Say hello", RU "Давайте на связь", KK "Хабарласайық". Assistive technology also hears "Contact" / "Контакты" / "Байланыс".
- C-22 Contacts: GitHub `https://github.com/ddanakr`, LinkedIn `https://www.linkedin.com/in/dana-kairat/`, email `qairatdana@gmail.com`.

Translate every text of C-05…C-21 and C-23…C-25 into the three languages in `translations.js`, keeping the wording of the entries above.

Deliberately omitted: owner photo, phone, address, date of birth, ID numbers, grades, master's plans, RBK IT School, certificate images, teammate names, hackathon case name and result.

## 7. Architecture

One static page. Files: `index.html`, `style.css`, `fonts/`, `main.js` (state: welcome → intro → site), `i18n.js`, `translations.js`, `intro.js`, `scroll.js`, `effects.js`, `menu.js`, `audio.js`, `eggs.js`, `notfound.js`, `404.html` (error page, Apache `ErrorDocument`) and `.htaccess` (error page, UTF-8, https redirect, compression, caching; every module block wrapped in `<IfModule>`). Libraries from CDN: GSAP + ScrollTrigger 3.12.5 (cdnjs), Lenis 1.1.13 (jsDelivr), exact URLs with integrity hashes, placed after the site's own scripts; motion is prepared on `DOMContentLoaded` and only if they loaded. UML sources: `docs/uml-sequence.mmd`, `docs/uml-state.mmd`.

## 8. Design decisions

| ID | Decision | Rejected alternatives | Requirements |
| --- | --- | --- | --- |
| DD-01 | One static page; texts in a JS dictionary with `setLang()` | Page per language; server-side framework | FR-01, FR-02, NFR-08 |
| DD-02 | Plain HTML/CSS/JS plus GSAP and Lenis | React/Vue with bundler; Tailwind build | NFR-01, NFR-09 |
| DD-03 | Intro drawn in Canvas 2D and inline SVG | Video; Lottie; WebGL | FR-03, FR-04, NFR-01, NFR-05, NFR-10 |
| DD-04 | Music synthesized with Web Audio, off until clicked | Audio file; autoplay | FR-12, NFR-10 |
| DD-05 | Contact by links only | Contact form; form service | FR-10, NFR-07, NFR-09 |
| DD-06 | Fira family, self-hosted | Syne, Space Grotesk, JetBrains Mono | NFR-08, NFR-03 |
| DD-07 | Section colours via one CSS custom property and a scroll trigger | Separate stylesheets per colour | FR-11, FR-13, NFR-03 |
| DD-08 | Card reveals use an opaque curtain panel that shrinks by `transform`; the rim-light colour changes by crossfading two orb sets with `opacity` | `clip-path` curtains; animating the colour of one gradient | FR-11, NFR-05 |

Defects found in device testing on iOS Safari (fixed in the deployment PR; they refine NFR-04, NFR-06 and FR-12): D-12 the skip link was visible without focus; D-13 the phone header was two rows and not pinned to the top edge; D-14 the music was silent on iOS.

## 9. Assets and licences

| ID | Asset | Origin | Licence |
| --- | --- | --- | --- |
| A-01 | Intro scenes | Original, drawn in code | Author's work |
| A-02 | Headband motif and section bands | Original SVG generated by script; no character masks | Author's work |
| A-03 | Palette | Colours only | Free to use |
| A-04 | Grain, rim light, spotlight | Original CSS and SVG filters | Author's work |
| A-05 | Music | Original loop synthesized in the browser with the Web Audio API, no samples: boom-bap hip-hop with rap-rock elements, 94 BPM, D minor, swung drums, glide sub bass, scratch fills, brass hits, guitar stabs; off until a click | Author's work |
| A-06 | Fira fonts | Mozilla / Carrois | SIL OFL 1.1 |
| A-07 | GSAP + ScrollTrigger 3.12.5 (`cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js` and `ScrollTrigger.min.js`) | GreenSock, cdnjs; loaded with `defer` and Subresource Integrity (sha384) | GSAP Standard License |
| A-08 | Lenis 1.1.13 (`cdn.jsdelivr.net/npm/lenis@1.1.13/dist/lenis.min.js`) | jsDelivr; loaded with `defer` and Subresource Integrity (sha384) | MIT |
| A-11 | Soundtrack hint link | External link to a video uploaded by Nickelodeon Deutschland on YouTube; not hosted, embedded or downloaded | Third-party content, linked only |
