// Writes the two pages of the personal site from site-src/content.json: English at the root, Vietnamese under /vi/.
// Run from this folder:  npm run build   (the pages are committed, so GitHub Pages needs no build step)
// It writes only the files in OUTPUTS and never touches nanoremote/, plopsy/, cca-f/ or app-ads.txt.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
export const REPO_ROOT = join(HERE, "..");

export const ORIGIN = "https://hienlpv.github.io";
// The public address of an output file: index.html is "/", vi/index.html is "/vi/".
const addressOf = (file) => `${ORIGIN}/${file.replace(/index\.html$/, "")}`;
const LOCALES = { en: "en_US", vi: "vi_VN" };

export const OUTPUTS = [
  { file: "index.html", lang: "en" },
  { file: "vi/index.html", lang: "vi" },
];

export function loadContent() {
  return JSON.parse(readFileSync(join(HERE, "content.json"), "utf8"));
}

const escapeHtml = (text) =>
  String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// How an app is shown. Change `status` in content.json (one place) and both pages follow.
//   coming-soon  a label, no button          request-join  a mail link asking to be added to the test
//   join         the Google Play test link   get-it        the Google Play store page
export const STATUSES = ["coming-soon", "request-join", "join", "get-it"];

// The launcher in the hero is a grid of slots. Apps take slots from the middle outwards, so a new app in content.json
// lights the next slot by itself and the empty ones stay as they are.
export const SLOTS = 12;
export const SLOT_ORDER = [5, 6, 9, 10, 4, 7, 8, 11, 1, 2, 0, 3];

const HEX = /^#[0-9a-f]{6}$/i;
function checkApp(app) {
  if (!STATUSES.includes(app.status)) {
    throw new Error(`Unknown status "${app.status}" for ${app.name}: expected one of ${STATUSES.join(", ")}`);
  }
  if (!HEX.test(app.accent ?? "")) throw new Error(`${app.name} needs an accent colour such as #ffb020`);
}

// One app, one section: its icon and words on one side, its two screens, shown whole, on the other.
function renderApp(content, id, lang, up) {
  const app = content.apps[id];
  const page = content[lang];
  const e = escapeHtml;
  checkApp(app);
  const shots = content.shots[id]
    .map((shot) => {
      const file = typeof shot.file === "string" ? shot.file : shot.file[lang];
      return `<img class="shot" src="${up}${file}" width="${shot.width}" height="${shot.height}" alt="${e(shot.alt[lang])}" loading="lazy">`;
    })
    .join("\n");
  const email = content.site.email;
  let actions = "";
  if (app.status === "coming-soon") {
    actions = `<p class="status">${e(page.status_coming_soon)}</p>`;
  } else if (app.status === "request-join") {
    const mail = content.site.join_mail;
    const href = `mailto:${email}?subject=${encodeURIComponent(mail.subject[lang])}&body=${encodeURIComponent(mail.body[lang])}`;
    actions = `<a class="button" href="${e(href)}">${e(page.button_request_join)}</a>
<p class="muted">${e(page.request_hint)} <a class="inline" href="mailto:${e(email)}">${e(email)}</a> ${e(page.request_hint_after)}</p>`;
  } else if (app.status === "join") {
    if (!app.join_url) throw new Error(`${app.name} is set to "join" but has no join_url`);
    actions = `<a class="button" href="${e(app.join_url)}">${e(page.button_join)}</a>`;
  } else {
    if (!app.store_url) throw new Error(`${app.name} is set to "get-it" but has no store_url`);
    actions = `<a class="button" href="${e(app.store_url)}">${e(page.button_get)}</a>`;
  }
  // An app with a `play_url` also offers a trial in the browser, whatever its status; the path is relative like the others.
  if (app.play_url) {
    actions = `<a class="button" href="${up}${e(app.play_url)}">${e(page.button_play)}</a>
<p class="muted">${e(page.play_hint)}</p>
${actions}`;
  }
  const policy = app.privacy[lang];
  const note = policy.lang === lang ? "" : ` ${e(page.policy_note_other_language)}`;
  return `<section class="app" id="${id}" data-app="${id}" style="--accent:${app.accent}">
<div class="wrap app-grid">
<div class="app-copy">
<img class="app-icon" src="${up}${app.icon}" width="512" height="512" alt="" loading="lazy">
<h2>${e(app.name)}</h2>
<p>${e(app.description[lang])}</p>
<div class="actions">
${actions}
</div>
<p><a class="link privacy" href="${up}${policy.path}">${e(page.privacy_link)}${note}</a></p>
</div>
<div class="app-shots">
${shots}
</div>
</div>
</section>`;
}

// The hero's launcher: every app is a tile with its real icon, the rest are empty slots, like a phone's home screen.
function renderLauncher(content, lang, up) {
  const e = escapeHtml;
  const ids = Object.keys(content.apps);
  if (ids.length > SLOTS) throw new Error(`The launcher has ${SLOTS} slots and content.json has ${ids.length} apps`);
  const tiles = Array.from({ length: SLOTS }, (_, slot) => {
    const index = SLOT_ORDER.indexOf(slot);
    const id = ids[index];
    const style = `style="--i:${slot}"`;
    if (!id) return `<span class="tile empty" aria-hidden="true" ${style}></span>`;
    const app = content.apps[id];
    return `<a class="tile" href="#${id}" data-app="${id}" style="--i:${slot};--accent:${app.accent}"><img class="tile-icon" src="${up}${app.icon}" width="512" height="512" alt=""><span class="tile-name">${e(app.short)}</span></a>`;
  });
  return `<nav class="launcher" aria-label="${e(content[lang].apps_title)}">
${tiles.join("\n")}
</nav>`;
}

// Drawn on a 24-unit grid. The GitHub mark is the one from Simple Icons (CC0).
const ICONS = {
  mail: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m3.5 7.5 8.5 6 8.5-6"/></svg>`,
  github: `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true" focusable="false"><path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.921.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg>`,
};

export function render(content, lang) {
  const page = content[lang];
  if (!OUTPUTS.some((o) => o.lang === lang) || !page) {
    throw new Error(`Unknown language "${lang}": expected one of ${OUTPUTS.map((o) => o.lang).join(", ")}`);
  }
  const here = OUTPUTS.find((o) => o.lang === lang);
  const other = OUTPUTS.find((o) => o.lang !== lang);
  // Paths are relative so the pages also open from a folder on disk; a page one folder down climbs out first.
  const up = "../".repeat(here.file.split("/").length - 1);
  const e = escapeHtml;
  const apps = Object.keys(content.apps)
    .map((id) => renderApp(content, id, lang, up))
    .join("\n");
  // Email and GitHub are icons with a name for screen readers; the same row sits in the hero and in the footer.
  const contact = `<div class="contact">
<a class="icon-link" href="mailto:${e(content.site.email)}" aria-label="${e(page.email_label)}" title="${e(page.email_label)}">${ICONS.mail}</a>
<a class="icon-link" href="${e(content.site.github)}" aria-label="${e(page.github_label)}" title="${e(page.github_label)}">${ICONS.github}</a>
</div>`;
  // "small" is set small: the word is the joke and the page's whole subject.
  const { before, small, after } = page.headline;
  const headline = `${e(before)}<span class="small">${e(small)}</span>${e(after)}`;
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${e(page.title)}</title>
<meta name="description" content="${e(page.description)}">
<link rel="canonical" href="${addressOf(here.file)}">
${OUTPUTS.map((o) => `<link rel="alternate" hreflang="${o.lang}" href="${addressOf(o.file)}">`).join("\n")}
<link rel="alternate" hreflang="x-default" href="${addressOf(OUTPUTS[0].file)}">
<link rel="icon" href="${up}assets/img/favicon.svg" type="image/svg+xml">
<meta property="og:type" content="website">
<meta property="og:title" content="${e(page.title)}">
<meta property="og:description" content="${e(page.description)}">
<meta property="og:url" content="${addressOf(here.file)}">
<meta property="og:locale" content="${LOCALES[lang]}">
<meta property="og:locale:alternate" content="${LOCALES[other.lang]}">
<meta property="og:image" content="${ORIGIN}/assets/img/og.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${e(page.og_image_alt)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="stylesheet" href="${up}assets/css/fonts.css">
<link rel="stylesheet" href="${up}assets/css/site.css">
</head>
<body>
<header class="top-band">
<div class="wrap">
<div class="top"><a class="link" href="${other.lang === "en" ? up || "./" : `${up}vi/`}" hreflang="${other.lang}" lang="${other.lang}" title="${e(page.switch_title)}">${e(page.switch_label)}</a></div>
<div class="hero">
<div class="hero-text">
<div class="who">
<img class="avatar" src="${up}assets/img/avatar.jpg" width="240" height="240" alt="">
<div>
<p class="handle">${e(content.site.handle)}</p>
<p class="muted">${e(content.site.job)}</p>
</div>
</div>
<h1>${headline}</h1>
<p class="muted">${e(page.tagline)}</p>
${contact}
</div>
${renderLauncher(content, lang, up)}
</div>
</div>
</header>
<main>
${apps}
</main>
<footer class="footer">
<div class="wrap row">
<p>${e(page.footer)}</p>
${contact}
</div>
</footer>
</body>
</html>
`;
}

// Writes the pages under `root` and returns the paths written, relative to it.
export function buildAll(root = REPO_ROOT) {
  const content = loadContent();
  return OUTPUTS.map(({ file, lang }) => {
    const target = join(root, file);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, render(content, lang), "utf8");
    return file;
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  for (const file of buildAll()) console.log(`wrote ${file}`);
}
