# Trang giới thiệu cá nhân — log

<!-- One dated line per agreement, change or skipped step, in the person's words: what was agreed or changed, and
     why. -->

- 2026-12-07: started.
- 2026-12-07: brief agreed ("đúng"). Landing page for app users and exam learners, English by default with Vietnamese;
  two app cards (Nano Remote: "Xin tham gia thử" by email; Plopsy: coming soon), CCA-F as a link only, short privacy
  section, Hien's email shown. Decisions on the way: cards first, pages per app later; CCA-F attribution dropped in favour
  of a plain link; screenshots from the phone. Open: job title shown or not; permission to copy the CCA-F page.
- 2026-12-07: shape agreed ("ổn"). One content file plus a small script generating `/` (English, default) and `/vi/`;
  look taken from the Cal.com system in awesome-design-md (values only, Inter self-hosted); planning docs stay in the
  public repo ("A"); job title shown; email shown as plain text (already public). Reviewer found and we fixed: email
  obfuscation contradicted "no script", assets must not live in `nanoremote/` or `plopsy/` (overwritten on sync),
  contrast of secondary text, CRLF vs LF in the freshness test. Not yet built: no mock of the look has been seen by Hien.
- 2026-12-07: plan agreed ("tiến hành đi"): 11 tasks, about 6.6–11–19.5 days, least sure about Hien's review of the first
  build. Hien's change at agreement: the web trial of Plopsy (static web export under `/plopsy/play/`, source in the Plopsy
  repo's `site/`) is added as the last task, after the personal page is live. Single-threaded Godot web export needs no
  special headers on Pages; smoothness on iPhone and audio are unknown until tried.
- 2026-12-07: base done: script writes / (English) and /vi/ (Vietnamese) from site-src/content.json; 9 tests, one of them goes red when the content changes without a rebuild; other folders untouched.
- 2026-12-07: shots done: four screenshots (two per app) cropped without the status bar, 540 x 1140 WebP of 18–28 KB, under assets/img/, with descriptions in both languages in content.json; 4 more tests (13 in all). Nano Remote shots are in Vietnamese (the app's language on the phone); Plopsy shots are of the current build and should be retaken at launch.
- 2026-12-07: mail done (probe): the join link opens Gmail on Android with recipient, subject and body in correct Vietnamese; the draft was discarded, nothing sent. Desktop and iPhone not tried.
- 2026-12-07: font done (probe): Inter variable (latin, latin-ext, vietnamese; 143 KB, OFL licence kept) downloaded from the official npm package with Hien's permission, served from assets/fonts/inter/; a 360 px test page shows every Vietnamese stacked mark intact; 4 more tests (17 in all).
- 2026-12-07: shots updated: Nano Remote now has a picture per language (English app UI for the English page, Vietnamese for the Vietnamese page); Hien allowed switching the app language on the phone, it was set back to Tiếng Việt afterwards. Plopsy keeps one English picture for both pages. 19 tests.
- 2026-12-07: look done: assets/css/site.css with the agreed tokens (white page, black actions, grey cards, dark footer, radii 8/12/16, 44 px taps, 16 px body, 64/96 px sections); sample page with Hien's header and two text-only cards, English and Vietnamese; 11 tests check contrast of every text/background pair, radii, tap size, font, no script and nothing loaded from another site. Seen at 360 px and 1280 px: aligned, readable. Two bugs found by looking and fixed with a test: the language link named the wrong language; the section title was out of line with the header. 30 tests.
- 2026-12-07: cards done: two app cards with two pictures each (Nano Remote's follow the page language), four statuses switched in one place (coming-soon, request-join, join, get-it), a ready-made mail for request-join with the email also shown as text, privacy links to the registered pages (Plopsy's English policy is marked on the Vietnamese page); bad status or a missing store link stops the build. Nano Remote starts as request-join and Plopsy as coming-soon. 40 tests.
- 2026-12-07: privacy done: a Privacy section on both pages with three blocks (this page, Nano Remote, Plopsy), 3 to 5 plain lines each taken from the existing policies, the policy date shown, a link to the full policy (Plopsy's is English only and marked so on the Vietnamese page); tests check that each summary date equals the policy's effective date (red if a policy changes), that the key words appear in the policies, and that the promise about this page does not cover CCA-F. No new terms written. 47 tests.
- 2026-12-07: home done: both pages have title, description, canonical and hreflang links (English is x-default), shared-link tags with a 1200 x 630 picture (60 KB JPEG made from the two apps' screens), a tab icon (SVG, an H on black), and CCA-F as one plain link after the Privacy section with no card or description. The picture is a JPEG because the PNG was 231 KB, over the 150 KB rule. 55 tests.
