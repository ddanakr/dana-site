# AGENTS.md — rules for coding agents

This file is the first thing an agent reads. Follow it for every task. If a rule here conflicts with a prompt, ask before breaking the rule.

## 1. Project in one paragraph

A static trilingual (KK, RU, EN) personal website for Dana Kairat, deployed to InfinityFree. Plain HTML, CSS and vanilla JavaScript; GSAP + ScrollTrigger and Lenis from CDNs. No build step, no server code, no database, **no authentication**. Requirements and content live in `SPECS.md`; read it before coding.

## 2. Hard rules (never break)

1. **No invented facts.** Every personal fact comes from `SPECS.md` (content inventory). If a fact is missing, leave it out and report it; never guess.
2. **No private data.** Never add phone numbers, home address, date of birth, ID numbers, grades, a photo, certificate images, teammate names, RBK IT School, master's plans, or the hackathon case name and result. Public contacts are exactly: GitHub `github.com/ddanakr`, LinkedIn `linkedin.com/in/dana-kairat`, email `qairatdana@gmail.com`.
3. **No third-party franchise material.** No frames, characters, character masks or eyes, logos, or music from the franchise that inspired the mood. All visuals are original code-drawn SVG/canvas; music is synthesized. The only allowed reference is the single external soundtrack link on the welcome screen (FR-15, C-23): a plain link, no embed, no player, no tracking parameters.
4. **No authentication, no forms, no analytics, no cookies, no trackers.**
5. **No hard-coded visible text** outside `translations.js`. Every string has `kk`, `ru` and `en` values.
6. **No secrets** in the repository.
7. **Do not add dependencies** beyond GSAP, ScrollTrigger and Lenis without asking.

## 3. Conventions

- Names: the owner is "Dana Kairat" in EN and "Дана Кайрат" in RU and KK. The site title is the name only; no slogan.
- Section names (EN / RU / KK): Education / Образование / Білім; Projects & Tech / Проекты и технологии / Жобалар мен технологиялар; Hands-on Experience / Практический опыт / Практикалық тәжірибе; Beyond code & Next / Вне кода и планы / Кодтан тыс және жоспарлар. Reuse the exact strings from `prototype/index.html`. Course titles stay in English in all languages.
- Colours: blue `#2B6CB0` (Education), purple `#6B46C1` (Projects), red `#C53030` (Experience), orange `#DD6B20` (Beyond). Use lightened tints for text so contrast stays at 4.5:1 or better.
- Fonts: Fira Sans (body), Fira Sans Extra Condensed (headings), Fira Mono (tags). Do not replace them; they cover all Kazakh letters.
- JavaScript: ES2020, no frameworks, small single-purpose modules (see the structure in `README.md`), no globals except the translation dictionary and one app object. No `eval`, no `innerHTML` with untrusted strings.
- CSS: custom properties for colour and spacing; animate only `transform` and `opacity`. Only the intro reveal may animate a mask (under one second); everything else animates transform and opacity.
- Accessibility: semantic landmarks, one `h1`, visible focus ring, keyboard access for every control, `aria-label` on icon-only buttons, `lang` attribute updated on language change, `prefers-reduced-motion` turns off the intro, smooth scroll, parallax and sound.
- Console: no `console.log`. One approved exception: a single friendly English `console.info` message for reviewers in `eggs.js` (repository link and a hint about keys 1–4).
- Performance budget: first screen under 1.5 MB transferred, no video, no raster images in the intro.
- Music is **off by default** and starts only after a click.

## 4. Git workflow

- Never commit to `main`. One branch per backlog item: `feature/<short-name>`; fixes: `fix/<short-name>`; repository setup and deployment work that is not a backlog item: `chore/<short-name>`.
- Commits: Conventional Commits (`feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:`), subject under 72 characters, body names the requirement IDs (for example `Covers FR-02, NFR-08`).
- One pull request per branch. The PR description lists: what changed, requirement IDs covered, how to verify, screenshots for visual changes, and anything uncertain.
- Before opening a PR run `/review-pr` and fix every blocker and major finding, or explain why not in the PR.
- Squash-merge only after the review is clean.

### Review loop

Run /review-pr at most twice per PR. After the first review, fix every Blocker and Major, and any Minor that takes a few minutes; defer Nits, polish and suggestions to a later PR. Run the second review, fix only new Blockers or Majors, then stop and report even if Minor findings remain. Fix without asking unless the fix changes visible texts or content, requirements in SPECS.md, the visual design direction, dependencies or the PR scope. Log every finding in the PR description as accepted, corrected, deferred or rejected with a one-line reason. Check screenshots yourself before each review; the reviewer does not run a browser.

## 5. Definition of done (every PR)

- [ ] Works in KK, RU and EN with no layout break
- [ ] Keyboard-only walkthrough passes; focus is visible
- [ ] Contrast of at least 4.5:1 for body text
- [ ] No console errors or warnings
- [ ] No hard-coded text, no dead code, no commented-out blocks, no `console.log`
- [ ] No private data and no franchise material
- [ ] Requirement IDs covered are named in the PR
- [ ] Reviewed with `/review-pr`

## 6. How to work

1. Read `SPECS.md` and this file; state which requirement IDs the task covers.
2. Make a short plan, then implement the smallest change that satisfies the task.
3. Test in the browser at 360, 768, 1280 and 1920 px in all three languages.
4. Finish with a report: files changed, requirement IDs covered, how to verify, open questions. Do not claim something works unless you ran it.
5. If a task is ambiguous or conflicts with a rule here, stop and ask.
