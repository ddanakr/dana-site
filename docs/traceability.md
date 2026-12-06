# Test traceability matrix

Every automated test is named after the requirement IDs it proves (`ID, ID: what is checked`). Tests that run once per language, viewport or section are grouped into one row with their number of variants. Requirement IDs come from `SPECS.md`; an acceptance criterion also lists its user story and the requirements that story covers, so the requirement column can list more IDs than the test name carries; such a requirement is only covered as far as that criterion goes. Run all tests with `npm test`; this file is regenerated from the test names and the last results with `npm run trace`.

Status as of the last run: **213 pass, 0 fail, 1 skipped**. No test name mentions these requirements or acceptance criteria (the feature is not built, it is covered only through the acceptance criteria of its story, or it can only be checked by hand): FR-02, FR-07, FR-08, FR-10, NFR-09. The step counter has no requirement of its own and is filed under FR-06 (Education section).

| Test name | File | Requirement IDs (FR / NFR / US / AC) | Status |
| --- | --- | --- | --- |
| US-07, AC-07.1, NFR-04: Tab reaches skip link, languages, navigation, repositories and contacts in order with a visible focus ring | tests/accessibility.spec.js | NFR-03, NFR-04, US-07, AC-07.1 | pass |
| NFR-04: the skip link is hidden until focused, then moves focus to the main content | tests/accessibility.spec.js | NFR-04 | pass |
| AC-07.2: Enter and Space switch the language | tests/accessibility.spec.js | NFR-03, NFR-04, US-07, AC-07.2 | pass |
| AC-07.2: Enter on a navigation link scrolls to its section | tests/accessibility.spec.js | NFR-03, NFR-04, US-07, AC-07.2 | pass |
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
| AC-05.2, AC-06.3: items classified as omitted never appear (3 variants) | tests/content.spec.js | FR-08, FR-10, NFR-07, US-05, US-06, AC-05.2, AC-06.3 | pass |
| AC-05.2: source files contain no omitted items | tests/content.spec.js | FR-08, US-05, AC-05.2 | pass |
| AC-04.2, AC-04.3: exactly three repository links open in a new tab with noopener; Knee and Billboard have none | tests/content.spec.js | FR-07, US-04, AC-04.2, AC-04.3 | pass |
| AC-06.1, AC-06.2: footer has an email link and GitHub and LinkedIn links in a new tab | tests/content.spec.js | FR-10, NFR-07, US-06, AC-06.1, AC-06.2 | pass |
| AC-06.3: no form, input fields, photo or raster image anywhere | tests/content.spec.js | FR-10, NFR-07, US-06, AC-06.3 | pass |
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
| FR-11: the rim light changes colour with each section, blue to purple to red to orange | tests/motion.spec.js | FR-11 | pass |
| FR-11, NFR-05: with reduced motion the rim light still follows the section, without a fade | tests/motion.spec.js | FR-11, NFR-05 | pass |
| FR-11: the two orb sets crossfade by opacity, so a section change is never an abrupt jump | tests/motion.spec.js | FR-11 | pass |
| NFR-02, NFR-05: film grain sits at about 3% opacity and moves only when motion is allowed | tests/motion.spec.js | NFR-02, NFR-05 | pass |
| FR-11, NFR-01: the libraries come from the pinned URLs with a hash, deferred, and Lenis waits for the intro | tests/motion.spec.js | FR-11, NFR-01 | pass |
| NFR-07: a library file that does not match its hash is refused, and the page still shows everything | tests/motion.spec.js | NFR-07 | pass |
| FR-11, NFR-05: with the CDN scripts blocked all content stays visible and the page still works | tests/motion.spec.js | FR-11, NFR-05 | pass |
| FR-11, NFR-05: with reduced motion nothing is transformed, split or hidden and all content is visible | tests/motion.spec.js | FR-11, NFR-05 | pass |
| FR-11: headings and cards start hidden, are revealed by scrolling, and only transform and opacity are animated | tests/motion.spec.js | FR-11 | pass |
| FR-11, NFR-05: jumping straight to the end of the page leaves no heading or card hidden | tests/motion.spec.js | FR-11, NFR-05 | pass |
| FR-11: a language switch keeps headings visible once revealed and hides the unrevealed ones again | tests/motion.spec.js | FR-11 | pass |
| FR-14, FR-06: with smooth scroll, the header links, the wheel and the step counter keep working | tests/motion.spec.js | FR-06, FR-14 | pass |
| FR-11: the band tails sway while their band is on screen | tests/motion.spec.js | FR-11 | pass |
| FR-11: spotlight borders and magnetic buttons follow a fine pointer | tests/motion.spec.js | FR-11 | pass |
| NFR-02: layout shift stays under 0.1 from load through the intro to the end of the page | tests/motion.spec.js | NFR-02 | pass |
| NFR-02: the scrollbar gutter stays reserved, so unlocking scroll after the intro does not move the page | tests/motion.spec.js | NFR-02 | pass |
| FR-11: a coarse pointer gets neither the spotlight nor magnetic buttons, but still the reveals | tests/motion.spec.js | FR-11 | pass |
| AC-01.3: switching language keeps the current section in view (4 variants) | tests/navigation.spec.js | FR-01, FR-02, NFR-08, US-01, AC-01.3 | pass |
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
| C-25, NFR-07: the 404 page shows all three languages, a link home and nothing else, at any path depth | tests/notfound.spec.js | NFR-07 | pass |
| NFR-07: only the site and the three pinned library files are requested; no cookies or storage | tests/privacy.spec.js | NFR-07 | pass |
| NFR-07: the page loads without console errors or warnings | tests/privacy.spec.js | NFR-07 | pass |
| NFR-07: the footer privacy statement discloses the host cookie and matches C-24 (3 variants) | tests/privacy.spec.js | NFR-07 | pass |
| AC-08.1, NFR-05: with reduced motion nothing creates an AudioContext or plays before a click, and the music switches stay enabled | tests/sound-eggs.spec.js | FR-12, NFR-05, US-08, AC-08.1 | pass |
| FR-12, NFR-10: the music starts only after a click, runs without errors and stops | tests/sound-eggs.spec.js | FR-12, NFR-10 | pass |
| AC-08.2: the welcome switch and the header switch share one state and start and stop one AudioContext | tests/sound-eggs.spec.js | FR-12, US-08, AC-08.2 | pass |
| AC-08.2: the header music label follows the language (3 variants) | tests/sound-eggs.spec.js | FR-12, US-08, AC-08.2 | pass |
| AC-08.2: the music label is translated when the language changes while the music is on | tests/sound-eggs.spec.js | FR-12, US-08, AC-08.2 | pass |
| AC-07.2: the music and Stealth switches work with Enter and Space | tests/sound-eggs.spec.js | NFR-03, NFR-04, US-07, AC-07.2 | pass |
| AC-07.2: the header music and Stealth buttons and the manhole are in the tab order and show focus | tests/sound-eggs.spec.js | NFR-03, NFR-04, US-07, AC-07.2 | pass |
| AC-09.1: keys 1 to 4 set the rim light to blue, purple, red and orange | tests/sound-eggs.spec.js | FR-13, US-09, AC-09.1 | pass |
| AC-09.1: the keys are ignored with modifier keys and inside text fields | tests/sound-eggs.spec.js | FR-13, US-09, AC-09.1 | pass |
| AC-09.1: the keys work after clicking a link or a button and are ignored while Stealth mode is on | tests/sound-eggs.spec.js | FR-13, US-09, AC-09.1 | pass |
| AC-09.3: Stealth mode during a colour fade leaves one rim set fully visible and the other hidden | tests/sound-eggs.spec.js | FR-13, US-09, AC-09.3 | pass |
| AC-09.3, NFR-04: the Stealth state is shown by the icon as well as by colour, and the buttons have 3:1 borders | tests/sound-eggs.spec.js | FR-13, NFR-04, US-09, AC-09.3 | pass |
| AC-09.1: the keys do nothing on the welcome screen | tests/sound-eggs.spec.js | FR-13, US-09, AC-09.1 | pass |
| AC-09.2: three clicks on the manhole button open it and show the message | tests/sound-eggs.spec.js | FR-13, US-09, AC-09.2 | pass |
| AC-09.2: the hidden message and the manhole label are shown in the current language (3 variants) | tests/sound-eggs.spec.js | FR-13, US-09, AC-09.2 | pass |
| AC-09.2: the opened message follows a language change | tests/sound-eggs.spec.js | FR-13, US-09, AC-09.2 | pass |
| AC-09.2: the lid opens with transform only | tests/sound-eggs.spec.js | FR-13, US-09, AC-09.2 | pass |
| AC-09.3: Stealth mode stops animation, hides grain and orbs and keeps the content readable | tests/sound-eggs.spec.js | FR-13, US-09, AC-09.3 | pass |
| AC-09.3, AC-07.2: on a phone the Stealth switch lives in the Sections menu (3 variants) | tests/sound-eggs.spec.js | FR-13, NFR-03, NFR-04, US-07, US-09, AC-07.2, AC-09.3 | pass |
| NFR-06: the header with the music and Stealth buttons does not overflow at 360px in Kazakh | tests/sound-eggs.spec.js | NFR-06 | pass |
| NFR-06: the header with the music and Stealth buttons does not overflow at 768px in Kazakh | tests/sound-eggs.spec.js | NFR-06 | pass |
| NFR-06: the header with the music and Stealth buttons does not overflow at 1280px in Kazakh | tests/sound-eggs.spec.js | NFR-06 | pass |
| AC-09.3: switching Stealth mode off restores smooth scroll, keeps content visible and keeps it visible after a language change | tests/sound-eggs.spec.js | FR-13, US-09, AC-09.3 | pass |
| AC-09.3: anchor links still work after Stealth mode | tests/sound-eggs.spec.js | FR-13, US-09, AC-09.3 | pass |
| C-24: the privacy statement is in the footer (3 variants) | tests/sound-eggs.spec.js |  | pass |
| FR-12, FR-13, NFR-07: music, the manhole, Stealth mode and the keys cause no new network requests and no console problems | tests/sound-eggs.spec.js | FR-12, FR-13, NFR-07 | pass |
| FR-12, D-14: a click asks for the playback audio session; without that API a silent clip unlocks audio in the same click | tests/sound-eggs.spec.js | FR-12 | pass |
| FR-12, D-14: a restored page (pageshow) resumes a suspended context only while the music is on | tests/sound-eggs.spec.js | FR-12 | pass |
| AC-01.1, FR-01: on load only the welcome screen is visible and interactive | tests/welcome-intro.spec.js | FR-01, FR-02, NFR-08, US-01, AC-01.1 | pass |
| AC-01.1, NFR-07: the welcome screen stores nothing and is shown again on every load | tests/welcome-intro.spec.js | FR-01, FR-02, NFR-07, NFR-08, US-01, AC-01.1 | pass |
| AC-01.2, FR-01: choosing kk on the welcome screen sets lang, text and the intro skip label | tests/welcome-intro.spec.js | FR-01, FR-02, NFR-08, US-01, AC-01.2 | pass |
| AC-01.2, FR-01: choosing ru on the welcome screen sets lang, text and the intro skip label | tests/welcome-intro.spec.js | FR-01, FR-02, NFR-08, US-01, AC-01.2 | pass |
| AC-01.2, FR-01: choosing en on the welcome screen sets lang, text and the intro skip label | tests/welcome-intro.spec.js | FR-01, FR-02, NFR-08, US-01, AC-01.2 | pass |
| AC-01.2, AC-07.2: Enter and Space choose a language on the welcome screen | tests/welcome-intro.spec.js | FR-01, FR-02, NFR-03, NFR-04, NFR-08, US-01, US-07, AC-01.2, AC-07.2 | pass |
| AC-02.1, FR-04: the Skip button ends the intro and shows the hero within 1 second | tests/welcome-intro.spec.js | FR-03, FR-04, NFR-05, US-02, AC-02.1 | pass |
| AC-02.1, FR-04: Esc ends the intro and shows the hero within 1 second | tests/welcome-intro.spec.js | FR-03, FR-04, NFR-05, US-02, AC-02.1 | pass |
| AC-02.1: the intro is page-locked while it plays | tests/welcome-intro.spec.js | FR-03, FR-04, NFR-05, US-02, AC-02.1 | pass |
| AC-02.2, NFR-05, FR-04: with reduced motion no intro plays and the hero appears at once | tests/welcome-intro.spec.js | FR-03, FR-04, NFR-05, US-02, AC-02.2 | pass |
| AC-02.3, FR-03: the intro ends on its own after about 5 seconds, shows the hero and enables scrolling | tests/welcome-intro.spec.js | FR-03, FR-04, NFR-05, US-02, AC-02.3 | pass |
| FR-03, NFR-10: the test hook draws frames from code only and is absent without ?test | tests/welcome-intro.spec.js | FR-03, NFR-10 | pass |
| NFR-01, NFR-10: the welcome screen and intro load under 1.5 MB with no raster image or media | tests/welcome-intro.spec.js | NFR-01, NFR-10 | pass |
| FR-03, NFR-07: welcome, intro and skip log no console errors or warnings | tests/welcome-intro.spec.js | FR-03, NFR-07 | pass |
| AC-08.3, FR-15: the welcome screen shows the approved hint texts, each with one plain link | tests/welcome-intro.spec.js | FR-12, FR-15, US-08, AC-08.3 | pass |
| AC-08.3, FR-15: nothing from YouTube is embedded or requested before the click; the click opens a new tab | tests/welcome-intro.spec.js | FR-12, FR-15, US-08, AC-08.3 | pass |
| AC-08.3, FR-15: the welcome screen has a labelled music switch that is off by default and embeds no player | tests/welcome-intro.spec.js | FR-12, FR-15, US-08, AC-08.3 | pass |
| FR-09: Beyond code & Next shows the hobbies and the plans (3 variants) | tests/welcome-intro.spec.js | FR-09 | pass |
| FR-05, NFR-10: the hero skyline is inline, decorative, drawn in code and holds no image | tests/welcome-intro.spec.js | FR-05, NFR-10 | pass |
| NFR-03, AC-07.3: hero text keeps its contrast over the city skyline (12 variants) | tests/welcome-intro.spec.js | NFR-03, NFR-04, US-07, AC-07.3 | pass |
| AC-01.1, NFR-03: welcome screen text keeps 4.5:1 | tests/welcome-intro.spec.js | FR-01, FR-02, NFR-03, NFR-08, US-01, AC-01.1 | pass |
| AC-02.1, AC-02.3: when the intro ends, by itself, by Skip or by Esc, nothing of it is left over the site | tests/welcome-intro.spec.js | FR-03, FR-04, NFR-05, US-02, AC-02.1, AC-02.3 | pass |
| AC-02.3, FR-03: the label, progress bars and Skip button fade out before the light flood reaches the header | tests/welcome-intro.spec.js | FR-03, FR-04, NFR-05, US-02, AC-02.3 | pass |
| AC-01.1: language rows share one left edge and show no selection box | tests/welcome-intro.spec.js | FR-01, FR-02, NFR-08, US-01, AC-01.1 | pass |
| AC-01.1, FR-01: the welcome screen fits an iPhone and offers three languages | tests/mobile.spec.js | FR-01, FR-02, NFR-08, US-01, AC-01.1 | pass |
| NFR-04, D-12: the skip link is clipped away on load and after the intro, and appears only on keyboard focus | tests/mobile.spec.js | NFR-04 | pass |
| NFR-06, D-13: the phone header is one compact row pinned to the top and nothing overflows at 320px in Kazakh | tests/mobile.spec.js | NFR-06 | pass |
| NFR-06, D-13: the phone header is one compact row pinned to the top and nothing overflows at 360px in Kazakh | tests/mobile.spec.js | NFR-06 | pass |
| NFR-06, D-13: the phone header is one compact row pinned to the top and nothing overflows at 390px in Kazakh | tests/mobile.spec.js | NFR-06 | pass |
| NFR-06, D-13: the phone header is one compact row pinned to the top and nothing overflows at 430px in Kazakh | tests/mobile.spec.js | NFR-06 | pass |
| NFR-04, D-13: on a phone the music control is an icon button with a translated name and a pressed state | tests/mobile.spec.js | NFR-04 | pass |
| FR-12, D-14: after a tap the audio context is running and the session is set to playback | tests/mobile.spec.js | FR-12 | skipped |
