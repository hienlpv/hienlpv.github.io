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
  const other = OUTPUTS.find((o) => o.lang !== lang);
  const otherPage = content[other.lang];
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(page.title)}</title>
</head>
<body>
<main>
<h1>${escapeHtml(content.site.name)}</h1>
<p>${escapeHtml(page.tagline)}</p>
<p><a href="${other.lang === "en" ? "/" : "/vi/"}" hreflang="${other.lang}">${escapeHtml(otherPage.switch_label)}</a></p>
</main>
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
