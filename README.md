# Dana Kairat — Personal Website

A static, trilingual (Kazakh, Russian, English) personal website with a cinematic intro and four colour-coded sections: Education, Projects & Tech, Hands-on Experience, and Beyond code & Next.

Built for the Software Engineering course (TSIS 01, "Vibe-Coded Personal Website"). The code was written with Claude Code under the rules in `AGENTS.md`; every change goes through a pull request and a separate PR-reviewer agent.

**Live site:** https://danakairat.freedev.app

## Features

- Welcome screen with language choice (KK / RU / EN) and instant language switching without a reload
- Skippable intro of about 5 seconds (Skip button, `Esc`, disabled by `prefers-reduced-motion`)
- Scroll-driven sections with their own accent colour, smooth scrolling and text reveals
- Optional background music, off by default, started only by a click
- Hidden interactions: keys `1`–`4` switch the accent colour, three clicks on the footer manhole reveal a message, Stealth mode disables motion and grain
- Accessible by design: keyboard navigation, visible focus, contrast of at least 4.5:1, correct `lang` attribute

## Tech stack

- HTML, CSS and vanilla JavaScript — no build step, no server code, no database
- GSAP 3.12.5 with ScrollTrigger (cdnjs) and Lenis 1.1.13 (jsDelivr)
- Fira Sans, Fira Sans Extra Condensed, Fira Mono (self-hosted, SIL Open Font License)
- Canvas 2D and inline SVG for the intro; Web Audio API for the music

## Project structure

```
index.html          page markup (semantic sections, data-i translation keys)
style.css           tokens, layout, motion and reduced-motion rules
fonts/              self-hosted Fira fonts
main.js             boot and application state (welcome, intro, site)
i18n.js             setLang(), lang attribute, document title
translations.js     KK / RU / EN dictionary
intro.js            intro scene (canvas and SVG, one render(t) per frame), skip and Esc handling
scroll.js           current section, header height, step counter, position on language switch; later smooth scroll, reveals, section colours
menu.js             "Sections" dropdown on narrow screens
effects.js          section bands, city skyline generator (hero and intro), later grain, rim light, spotlight borders, magnetic buttons
audio.js            synthesized music loop
notfound.js         404 page texts
404.html            error page (Apache ErrorDocument)
.htaccess           Apache rules: error page, charset, https, compression, caching
eggs.js             hidden interactions
docs/               UML sources (Mermaid), design notes and the test traceability matrix
tests/              Playwright end-to-end tests, deployed-site checks (tests/live), the traceability and packaging scripts (never deployed)
package.json        test tooling only (@playwright/test)
playwright.config.js  test runner settings
playwright.live.config.js  deployed-site test settings (BASE_URL)
prototype/          approved visual prototype, reference only
SPECS.md            requirements, content, design decisions
AGENTS.md           rules for coding agents
.claude/            PR-reviewer subagent and /review-pr command
.github/            pull request template
.gitignore          files kept out of the repository
.gitattributes      line-ending and binary file rules
```

## Run locally

No installation is needed. Serve the folder with any static server:

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

## Testing

End-to-end tests use Playwright (Chromium, plus WebKit with an iPhone 13 profile for the phone header, skip link, welcome screen and music) and need Node.js 18 or newer. The runner starts its own static server on port 4173.

```bash
npm install
npx playwright install chromium webkit
npm test
```

`npm run test:headed` runs the same tests in a visible browser. Opening the page with `?test` exposes `app.test.render(t)` and `app.test.finish()`, which draw one intro frame and end the intro; without that flag the hook does not exist. `npm run package` builds the upload folder `deploy/`; `npm run test:live` checks the deployed site. `npm run trace` regenerates `docs/traceability.md` from the test names and the last results (run `npm test` first). Every test is named after the requirement IDs it proves; `docs/traceability.md` maps tests to requirements. The tests are not part of the deployment.

## Deploy to InfinityFree

1. Create a free hosting account and a free subdomain, and enable the free SSL certificate.
2. Upload only these files and folders to `htdocs`: `index.html`, `style.css`, `main.js`, `i18n.js`, `translations.js`, `intro.js`, `scroll.js`, `effects.js`, `menu.js`, `audio.js`, `eggs.js`, `notfound.js`, `404.html`, `.htaccess` and `fonts/`. Do not upload anything else, in particular `.git/`, `.env` files, editor folders, documentation or tooling. Use the online file manager or FTP. `npm run package` copies exactly these files into the git-ignored `deploy/` folder and lists them with sizes; upload the contents of `deploy/`. `.htaccess` is a hidden file (leading dot): enable "show hidden files" in the file manager or use an FTP client that shows dotfiles.
3. Open the HTTPS address and check all three languages, the intro skip and the footer links; open an unknown path to see the 404 page. `npm run test:live` runs the deployed-site checks against `BASE_URL` (default: the live address).

Notes: InfinityFree's free hosting sends first-time visitors a small browser-check page that sets its own `__test` cookie; the site itself sets no cookies, and the footer privacy text discloses the host's cookie (see NFR-07 and C-24 in `SPECS.md`). The 404 page uses root-absolute paths, so the site must be served from the domain root.

## Documentation

- `SPECS.md` — functional and non-functional requirements, user stories, content inventory, design decisions
- `docs/uml-sequence.mmd` and `docs/uml-state.mmd` — UML diagrams in Mermaid
- `docs/traceability.md` — which test proves which requirement
- `AGENTS.md` — conventions, definition of done and review rules

## Credits and licences

All visuals are original (code-drawn). Music is synthesized in the browser. Fonts: SIL OFL 1.1. GSAP: GreenSock Standard License. Lenis: MIT.

## AI usage

The site was built with AI assistance (Claude and Claude Code). Prompts, outputs and an evaluation of the AI's work are documented in the course submission.
