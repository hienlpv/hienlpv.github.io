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

function renderCard(content, id, lang, up) {
  const app = content.apps[id];
  const page = content[lang];
  const e = escapeHtml;
  if (!STATUSES.includes(app.status)) {
    throw new Error(`Unknown status "${app.status}" for ${app.name}: expected one of ${STATUSES.join(", ")}`);
  }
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
  const policy = app.privacy[lang];
  const note = policy.lang === lang ? "" : ` ${e(page.policy_note_other_language)}`;
  return `<article class="card" id="${id}" data-app="${id}">
<h3>${e(app.name)}</h3>
<p>${e(app.description[lang])}</p>
<div class="shots">
${shots}
</div>
<div class="actions">
${actions}
</div>
<p><a class="link privacy" href="${up}${policy.path}">${e(page.privacy_link)}${note}</a></p>
</article>`;
}

// 2026-10-17 as "17 Oct 2026" (English) or "17 thg 10, 2026" (Vietnamese).
function formatDate(iso, lang, months) {
  const [year, month, day] = iso.split("-");
  const name = months[Number(month) - 1];
  return lang === "vi" ? `${Number(day)} ${name}, ${year}` : `${Number(day)} ${name} ${year}`;
}

// The short summary of what this page and each app do with information; the full policies stay the source.
function renderPrivacy(content, lang, up) {
  const page = content[lang];
  const e = escapeHtml;
  const list = (bullets) => `<ul class="facts">\n${bullets.map((b) => `<li>${e(b)}</li>`).join("\n")}\n</ul>`;
  const blocks = [
    `<article class="card">
<h3>${e(content.privacy.site.title[lang])}</h3>
${list(content.privacy.site.bullets[lang])}
</article>`,
  ];
  for (const [id, entry] of Object.entries(content.privacy.apps)) {
    const app = content.apps[id];
    const policy = app.privacy[lang];
    const note = policy.lang === lang ? "" : ` ${e(page.policy_note_other_language)}`;
    blocks.push(`<article class="card" data-app="${id}">
<h3>${e(app.name)}</h3>
${list(entry.bullets[lang])}
<p class="muted">${e(page.privacy_dated)} ${e(formatDate(entry.updated, lang, page.months))}</p>
<p><a class="link" href="${up}${policy.path}">${e(page.privacy_full)}${note}</a></p>
</article>`);
  }
  return `<section class="band wrap" id="privacy">
<h2 class="band-title">${e(page.privacy_title)}</h2>
<p class="muted lead">${e(page.privacy_intro)}</p>
<div class="cards cards-3">
${blocks.join("\n")}
</div>
</section>`;
}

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
    .map((id) => renderCard(content, id, lang, up))
    .join("\n");
  // The first screen shows the real thing: one screen of each app, the same two that the cards show again below.
  // They repeat pictures that have their own alt text below, so here they are decorative.
  const heroShot = (id, index) => {
    const shot = content.shots[id][index];
    const file = typeof shot.file === "string" ? shot.file : shot.file[lang];
    return `<img class="hero-shot" src="${up}${file}" width="${shot.width}" height="${shot.height}" alt="">`;
  };
  const heroShots = [heroShot("nanoremote", 0), heroShot("plopsy", 1)].join("\n");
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
<header class="wrap">
<div class="top"><a class="link" href="${other.lang === "en" ? up || "./" : `${up}vi/`}" hreflang="${other.lang}" lang="${other.lang}" title="${e(page.switch_title)}">${e(page.switch_label)}</a></div>
<div class="hero">
<p class="eyebrow">${e(content.site.job)}</p>
<h1>${e(content.site.name)}</h1>
<p class="muted">${e(page.tagline)}</p>
<div class="actions">
<a class="button" href="mailto:${e(content.site.email)}">${e(page.email_label)}</a>
<a class="link" href="${e(content.site.github)}">${e(page.github_label)}</a>
</div>
<nav class="jump" aria-label="${e(page.apps_title)}">
${Object.keys(content.apps)
  .map((id) => `<a class="jump-link" href="#${id}" data-app="${id}">${e(content.apps[id].name)}</a>`)
  .join("\n")}
</nav>
<div class="hero-shots" aria-hidden="true">
${heroShots}
</div>
</div>
</header>
<main>
<section class="band wrap">
<h2 class="band-title">${e(page.apps_title)}</h2>
<div class="cards">
${apps}
</div>
</section>
${renderPrivacy(content, lang, up)}
<p class="wrap more"><a class="link" href="${up}cca-f/">${e(page.more_cca)}</a></p>
</main>
<footer class="footer">
<div class="wrap row">
<p>${e(page.footer)}</p>
<a class="link" href="mailto:${e(content.site.email)}">${e(content.site.email)}</a>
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
