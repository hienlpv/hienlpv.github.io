// Writes the two pages of the personal site from site-src/content.json: English at the root, Vietnamese under /vi/.
// Run from this folder:  npm run build   (the pages are committed, so GitHub Pages needs no build step)
// It writes only the files in OUTPUTS and never touches nanoremote/, plopsy/, cca-f/ or app-ads.txt.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
export const REPO_ROOT = join(HERE, "..");

export const OUTPUTS = [
  { file: "index.html", lang: "en" },
  { file: "vi/index.html", lang: "vi" },
];

export function loadContent() {
  return JSON.parse(readFileSync(join(HERE, "content.json"), "utf8"));
}

const escapeHtml = (text) =>
  String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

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
  const apps = Object.entries(content.apps)
    .map(
      ([, app]) => `<article class="card">
<h3>${e(app.name)}</h3>
<p>${e(app.description[lang])}</p>
</article>`,
    )
    .join("\n");
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${e(page.title)}</title>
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
</div>
</header>
<main>
<section class="band wrap">
<h2 class="band-title">${e(page.apps_title)}</h2>
<div class="cards">
${apps}
</div>
</section>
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
