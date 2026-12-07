import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { OUTPUTS, loadContent, render, buildAll } from "../build.mjs";

const REPO = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const lf = (text) => text.replace(/\r\n/g, "\n");

function tempRoot() {
  return mkdtempSync(join(tmpdir(), "profile-site-"));
}

test("the script writes exactly two pages: English at the root and Vietnamese under /vi/", () => {
  assert.deepEqual(
    OUTPUTS.map((o) => o.file),
    ["index.html", "vi/index.html"],
  );
  assert.deepEqual(
    OUTPUTS.map((o) => o.lang),
    ["en", "vi"],
  );
});

test("each page says its own language and has a title", () => {
  const content = loadContent();
  for (const { lang } of OUTPUTS) {
    const html = render(content, lang);
    assert.match(html, new RegExp(`<html lang="${lang}">`));
    assert.match(html, /<title>[^<]+<\/title>/);
    assert.ok(html.startsWith("<!doctype html>"));
  }
});

test("each page offers the other language, named in that language, and links to its page", () => {
  const content = loadContent();
  const english = render(content, "en");
  const vietnamese = render(content, "vi");
  assert.match(english, /<a class="link" href="vi\/" hreflang="vi" lang="vi"[^>]*>Tiếng Việt<\/a>/);
  assert.match(vietnamese, /<a class="link" href="\.\.\/" hreflang="en" lang="en"[^>]*>English<\/a>/);
});

test("rendering twice gives the same page", () => {
  const content = loadContent();
  assert.equal(render(content, "en"), render(content, "en"));
  assert.equal(render(content, "vi"), render(content, "vi"));
});

test("an unknown language is refused instead of writing an empty page", () => {
  assert.throws(() => render(loadContent(), "fr"), /language/i);
});

test("building into a folder writes the two pages and nothing else", () => {
  const root = tempRoot();
  const written = buildAll(root);
  assert.deepEqual(written.sort(), ["index.html", "vi/index.html"]);
  assert.deepEqual(readdirSync(root).sort(), ["index.html", "vi"]);
  assert.deepEqual(readdirSync(join(root, "vi")), ["index.html"]);
});

test("building leaves the other folders and files of the site alone", () => {
  const root = tempRoot();
  const keep = {
    "nanoremote/privacy/index.html": "nano",
    "nanoremote/privacy/vi/index.html": "nano vi",
    "nanoremote/index.html": "nano home",
    "plopsy/privacy/index.html": "plopsy",
    "cca-f/index.html": "cca",
    ".nojekyll": "",
    "app-ads.txt": "ads",
  };
  for (const [path, text] of Object.entries(keep)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  buildAll(root);
  for (const [path, text] of Object.entries(keep)) {
    assert.equal(readFileSync(join(root, path), "utf8"), text, `${path} was changed`);
  }
});

test("the saved pages match what the script writes (run `npm run build` after editing the content)", () => {
  const content = loadContent();
  for (const { file, lang } of OUTPUTS) {
    const saved = join(REPO, file);
    assert.ok(existsSync(saved), `${file} is missing: run npm run build`);
    assert.equal(lf(readFileSync(saved, "utf8")), lf(render(content, lang)), `${file} is out of date: run npm run build`);
  }
});

test("the folders and files that belong to other work are still in the repo", () => {
  for (const path of ["nanoremote/privacy/index.html", "nanoremote/privacy/vi/index.html", "nanoremote/index.html", "plopsy/privacy/index.html", "cca-f/index.html", ".nojekyll"]) {
    assert.ok(existsSync(join(REPO, path)), `${path} is missing`);
  }
});

test("line endings of the generated pages are pinned to LF so Windows does not make the saved pages differ", () => {
  const attributes = lf(readFileSync(join(REPO, ".gitattributes"), "utf8"));
  for (const { file } of OUTPUTS) {
    assert.match(attributes, new RegExp(`^/${file.replace(/[./]/g, "\\$&")}\\s+text\\s+eol=lf$`, "m"), `${file} is not pinned`);
  }
  assert.match(attributes, /^\/site-src\/\*\*\s+text\s+eol=lf$/m);
});
