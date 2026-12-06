# Test traceability matrix

Every automated test is named after the requirement IDs it proves (`ID, ID: what is checked`). Tests that run once per language, viewport or section are grouped into one row with their number of variants. Requirement IDs come from `SPECS.md`; an acceptance criterion also lists its user story and the requirements that story covers. Run all tests with `npm test`.

Status as of the last run: **112 pass, 0 fail, 0 known issues**. Not yet covered because the features are not built: welcome screen and intro (FR-01, FR-03, FR-04, US-02), music (FR-12, US-08), hidden interactions (FR-13, US-09), accent colour scrolling (FR-11), the soundtrack link (FR-15), performance numbers (NFR-01, NFR-02). The step counter has no requirement of its own and is filed under FR-06 (Education section). The requirement column is derived from the traceability in `SPECS.md` (an acceptance criterion also lists its user story and the requirements of that story), so it can list more IDs than the test name carries.

| Test name | File | Requirement IDs (FR / NFR / US / AC) | Status |
| --- | --- | --- | --- |
| US-07, AC-07.1, NFR-04: Tab reaches skip link, languages, navigation, repositories and contacts in order with a visible focus ring | tests/accessibility.spec.js | NFR-04, US-07, AC-07.1 | pass |
| NFR-04: the skip link is hidden until focused, then moves focus to the main content | tests/accessibility.spec.js | NFR-04 | pass |
| AC-07.2: Enter and Space switch the language | tests/accessibility.spec.js | NFR-04, US-07, AC-07.2 | pass |
| AC-07.2: Enter on a navigation link scrolls to its section | tests/accessibility.spec.js | NFR-04, US-07, AC-07.2 | pass |
| NFR-04: icon-only decorations are hidden from assistive technology and links have names | tests/accessibility.spec.js | NFR-04 | pass |
| NFR-03, AC-07.3: contrast of header navigation pill is at least 4.5:1 | tests/accessibility.spec.js | NFR-03, NFR-04, US-07, AC-07.3 | pass |
| NFR-03, AC-07.3: contrast of header inactive language is at least 4.5:1 | tests/accessibility.spec.js | NFR-03, NFR-04, US-07, AC-07.3 | pass |
| NFR-03, AC-07.3: contrast of eyebrow is at least 4.5:1 | tests/accessibility.spec.js | NFR-03, NFR-04, US-07, AC-07.3 | pass |
| NFR-03, AC-07.3: contrast of role (accent) is at least 4.5:1 | tests/accessibility.spec.js | NFR-03, NFR-04, US-07, AC-07.3 | pass |
| NFR-03, AC-07.3: contrast of tagline is at least 4.5:1 | tests/accessibility.spec.js | NFR-03, NFR-04, US-07, AC-07.3 | pass |
| NFR-03, AC-07.3: contrast of rail eyebrow is at least 4.5:1 | tests/accessibility.spec.js | NFR-03, NFR-04, US-07, AC-07.3 | pass |
| NFR-03, AC-07.3: contrast of step label (accent) is at least 4.5:1 (3 variants) | tests/accessibility.spec.js | NFR-03, NFR-04, US-07, AC-07.3 | pass |
| NFR-03, AC-07.3: contrast of step total is at least 4.5:1 | tests/accessibility.spec.js | NFR-03, NFR-04, US-07, AC-07.3 | pass |
| NFR-03, AC-07.3: contrast of university name is at least 4.5:1 | tests/accessibility.spec.js | NFR-03, NFR-04, US-07, AC-07.3 | pass |
| NFR-03, AC-07.3: contrast of chip is at least 4.5:1 | tests/accessibility.spec.js | NFR-03, NFR-04, US-07, AC-07.3 | pass |
| NFR-03, AC-07.3: contrast of group heading (accent) is at least 4.5:1 | tests/accessibility.spec.js | NFR-03, NFR-04, US-07, AC-07.3 | pass |
| NFR-03, AC-07.3: contrast of course title is at least 4.5:1 | tests/accessibility.spec.js | NFR-03, NFR-04, US-07, AC-07.3 | pass |
| NFR-03, AC-07.3: contrast of course code is at least 4.5:1 | tests/accessibility.spec.js | NFR-03, NFR-04, US-07, AC-07.3 | pass |
| NFR-03, AC-07.3: contrast of in-progress badge (accent) is at least 4.5:1 | tests/accessibility.spec.js | NFR-03, NFR-04, US-07, AC-07.3 | pass |
| NFR-03, AC-07.3: contrast of description is at least 4.5:1 (2 variants) | tests/accessibility.spec.js | NFR-03, NFR-04, US-07, AC-07.3 | pass |
| NFR-03, AC-07.3: contrast of role note is at least 4.5:1 | tests/accessibility.spec.js | NFR-03, NFR-04, US-07, AC-07.3 | pass |
| NFR-03, AC-07.3: contrast of technology tag is at least 4.5:1 | tests/accessibility.spec.js | NFR-03, NFR-04, US-07, AC-07.3 | pass |
| NFR-03, AC-07.3: contrast of repository button is at least 4.5:1 | tests/accessibility.spec.js | NFR-03, NFR-04, US-07, AC-07.3 | pass |
| NFR-03, AC-07.3: contrast of period (accent) is at least 4.5:1 | tests/accessibility.spec.js | NFR-03, NFR-04, US-07, AC-07.3 | pass |
| NFR-03, AC-07.3: contrast of organisation (accent) is at least 4.5:1 | tests/accessibility.spec.js | NFR-03, NFR-04, US-07, AC-07.3 | pass |
| NFR-03, AC-07.3: contrast of hobby chip is at least 4.5:1 | tests/accessibility.spec.js | NFR-03, NFR-04, US-07, AC-07.3 | pass |
| NFR-03, AC-07.3: contrast of plans is at least 4.5:1 | tests/accessibility.spec.js | NFR-03, NFR-04, US-07, AC-07.3 | pass |
| NFR-03, AC-07.3: contrast of email button is at least 4.5:1 | tests/accessibility.spec.js | NFR-03, NFR-04, US-07, AC-07.3 | pass |
| NFR-03, AC-07.3: contrast of heading is at least 4.5:1 | tests/accessibility.spec.js | NFR-03, NFR-04, US-07, AC-07.3 | pass |
| AC-03.2, AC-03.3: Education shows university, school and three groups under "Main courses" (3 variants) | tests/content.spec.js | FR-05, FR-06, US-03, AC-03.2, AC-03.3 | pass |
| AC-04.1: five projects, each with title, description and technologies (3 variants) | tests/content.spec.js | FR-07, US-04, AC-04.1 | pass |
| AC-05.1: three experience entries, each with title, period and role or result (3 variants) | tests/content.spec.js | FR-08, US-05, AC-05.1 | pass |
| AC-05.2, AC-06.3: items classified as omitted never appear (3 variants) | tests/content.spec.js | FR-08, FR-10, US-05, US-06, AC-05.2, AC-06.3 | pass |
| AC-05.2: source files contain no omitted items | tests/content.spec.js | FR-08, US-05, AC-05.2 | pass |
| AC-04.2, AC-04.3: exactly three repository links open in a new tab with noopener; Knee and Billboard have none | tests/content.spec.js | FR-07, US-04, AC-04.2, AC-04.3 | pass |
| AC-06.1, AC-06.2: footer has an email link and GitHub and LinkedIn links in a new tab | tests/content.spec.js | FR-10, US-06, AC-06.1, AC-06.2 | pass |
| AC-06.3: no form, input fields, photo or raster image anywhere | tests/content.spec.js | FR-10, US-06, AC-06.3 | pass |
| AC-01.2, NFR-08: choosing kk sets lang, title and every visible text | tests/i18n.spec.js | FR-01, FR-02, NFR-08, US-01, AC-01.2 | pass |
| AC-01.2, NFR-08: choosing ru sets lang, title and every visible text | tests/i18n.spec.js | FR-01, FR-02, NFR-08, US-01, AC-01.2 | pass |
| AC-01.2, NFR-08: choosing en sets lang, title and every visible text | tests/i18n.spec.js | FR-01, FR-02, NFR-08, US-01, AC-01.2 | pass |
| AC-01.2, NFR-08: switching back and forth leaves no text of the previous language | tests/i18n.spec.js | FR-01, FR-02, NFR-08, US-01, AC-01.2 | pass |
| NFR-08: every data-i key in index.html exists in kk, ru and en and is not empty | tests/i18n.spec.js | NFR-08 | pass |
| NFR-08: kk, ru and en define the same keys | tests/i18n.spec.js | NFR-08 | pass |
| NFR-08: index.html holds no visible text or label outside the dictionary | tests/i18n.spec.js | NFR-08 | pass |
| NFR-08: every text node on the page belongs to a dictionary element (3 variants) | tests/i18n.spec.js | NFR-08 | pass |
| NFR-08: course titles carry lang="en" (3 variants) | tests/i18n.spec.js | NFR-08 | pass |
| NFR-08: Kazakh letters are covered by the self-hosted fonts | tests/i18n.spec.js | NFR-08 | pass |
| AC-03.1, FR-05: name and role are visible without scrolling (12 variants) | tests/layout.spec.js | FR-05, FR-06, US-03, AC-03.1 | pass |
| NFR-06: no horizontal scroll (15 variants) | tests/layout.spec.js | NFR-06 | pass |
| AC-01.3: switching language keeps the current section in view (4 variants) | tests/navigation.spec.js | FR-01, FR-02, US-01, AC-01.3 | pass |
| FR-14: clicking the header link scrolls to the section and marks it current (4 variants) | tests/navigation.spec.js | FR-14 | pass |
| FR-14: no link is marked current on the hero | tests/navigation.spec.js | FR-14 | pass |
| FR-14: the link of the section at the end of the page stays current | tests/navigation.spec.js | FR-14 | pass |
| FR-06: Education step counter reaches the last step going down and returns to 01 going up | tests/navigation.spec.js | FR-06 | pass |
| FR-06: step counter and label follow the language (3 variants) | tests/navigation.spec.js | FR-06 | pass |
| FR-14, NFR-04: at 360 px the Sections button replaces the inline links | tests/navigation.spec.js | FR-14, NFR-04 | pass |
| NFR-04: Enter opens and closes the menu | tests/navigation.spec.js | NFR-04 | pass |
| NFR-04: Space opens the menu | tests/navigation.spec.js | NFR-04 | pass |
| NFR-04: Esc closes the menu and returns focus to the button | tests/navigation.spec.js | NFR-04 | pass |
| NFR-04: a click outside closes the menu and returns focus to the button | tests/navigation.spec.js | NFR-04 | pass |
| FR-14: choosing a link in the menu scrolls to the section and closes the menu | tests/navigation.spec.js | FR-14 | pass |
| NFR-04: the Sections button is named in every language | tests/navigation.spec.js | NFR-04 | pass |
| NFR-07: only the site and the allowed CDNs are requested; no cookies or storage | tests/privacy.spec.js | NFR-07 | pass |
| NFR-07: the page loads without console errors or warnings | tests/privacy.spec.js | NFR-07 | pass |
