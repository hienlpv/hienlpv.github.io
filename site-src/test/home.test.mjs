import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { OUTPUTS, loadContent, render } from "../build.mjs";

const REPO = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const ORIGIN = "https://hienlpv.github.io";
const ADDRESS = { en: `${ORIGIN}/`, vi: `${ORIGIN}/vi/` };
const meta = (html, attribute, name) => html.match(new RegExp(`<meta ${attribute}="${name}" content="([^"]*)">`))?.[1];
const unescape = (text) => text.replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");

test("each page has a title and a description of a sensible length, written in its own language", () => {
  const content = loadContent();
  for (const { lang } of OUTPUTS) {
    const html = render(content, lang);
    const description = unescape(meta(html, "name", "description") ?? "");
    assert.equal(description, content[lang].description);
    assert.ok(description.length >= 50 && description.length <= 170, `${lang} description is ${description.length} characters`);
  }
  assert.match(content.vi.description, /ứng dụng|trò/i);
});

test("each page names its own address and points to the other language, so search shows the right one", () => {
  const content = loadContent();
  for (const { lang } of OUTPUTS) {
    const html = render(content, lang);
    assert.ok(html.includes(`<link rel="canonical" href="${ADDRESS[lang]}">`), `${lang} canonical`);
    assert.ok(html.includes(`<link rel="alternate" hreflang="en" href="${ADDRESS.en}">`), `${lang} lists en`);
    assert.ok(html.includes(`<link rel="alternate" hreflang="vi" href="${ADDRESS.vi}">`), `${lang} lists vi`);
    assert.ok(html.includes(`<link rel="alternate" hreflang="x-default" href="${ADDRESS.en}">`), `${lang} x-default is English`);
  }
});

test("shared links show a title, a description and a picture", () => {
  const content = loadContent();
  for (const { lang } of OUTPUTS) {
    const html = render(content, lang);
    assert.equal(meta(html, "property", "og:type"), "website");
    assert.equal(unescape(meta(html, "property", "og:title")), content[lang].title);
    assert.equal(unescape(meta(html, "property", "og:description")), content[lang].description);
    assert.equal(meta(html, "property", "og:url"), ADDRESS[lang]);
    assert.equal(meta(html, "property", "og:locale"), lang === "en" ? "en_US" : "vi_VN");
    assert.equal(meta(html, "property", "og:locale:alternate"), lang === "en" ? "vi_VN" : "en_US");
    assert.equal(meta(html, "property", "og:image"), `${ORIGIN}/assets/img/og.jpg`);
    assert.equal(meta(html, "property", "og:image:width"), "1200");
    assert.equal(meta(html, "property", "og:image:height"), "630");
    assert.ok((meta(html, "property", "og:image:alt") ?? "").length >= 20, `${lang} describes the picture`);
    assert.equal(meta(html, "name", "twitter:card"), "summary_large_image");
  }
});

// Width and height of a JPEG, read from its first "start of frame" marker.
function jpegSize(bytes) {
  let i = 2;
  while (i < bytes.length) {
    assert.equal(bytes[i], 0xff, "broken JPEG");
    const marker = bytes[i + 1];
    if ((marker >= 0xc0 && marker <= 0xc3) || (marker >= 0xc5 && marker <= 0xc7)) {
      return { height: bytes.readUInt16BE(i + 5), width: bytes.readUInt16BE(i + 7) };
    }
    i += 2 + bytes.readUInt16BE(i + 2);
  }
  throw new Error("no size found in the JPEG");
}

test("the shared-link picture exists, is a 1200 x 630 JPEG and stays light", () => {
  const path = join(REPO, "assets/img/og.jpg");
  assert.ok(existsSync(path), "assets/img/og.jpg is missing");
  const bytes = readFileSync(path);
  assert.deepEqual([...bytes.subarray(0, 3)], [0xff, 0xd8, 0xff], "not a JPEG");
  assert.deepEqual(jpegSize(bytes), { width: 1200, height: 630 });
  assert.ok(statSync(path).size <= 150 * 1024, `the picture weighs ${statSync(path).size} bytes`);
});

test("the tab icon is an SVG that the site serves itself, linked from each page", () => {
  const content = loadContent();
  assert.ok(existsSync(join(REPO, "assets/img/favicon.svg")));
  assert.match(readFileSync(join(REPO, "assets/img/favicon.svg"), "utf8"), /^<svg[^>]+xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
  for (const { file, lang } of OUTPUTS) {
    const up = "../".repeat(file.split("/").length - 1);
    assert.ok(render(content, lang).includes(`<link rel="icon" href="${up}assets/img/favicon.svg" type="image/svg+xml">`), `${lang} favicon`);
  }
});

test("the home page no longer links or describes CCA-F, and the CCA-F page stays where it is", () => {
  const content = loadContent();
  for (const { lang } of OUTPUTS) {
    const html = render(content, lang);
    assert.doesNotMatch(html, /cca-f/i, `${lang} still mentions CCA-F`);
  }
  assert.ok(existsSync(join(REPO, "cca-f/index.html")), "the CCA-F page must stay where it is");
});

test("the page order is the agreed one: header, one section per app, footer; there is no privacy section", () => {
  const html = render(loadContent(), "en");
  const order = ["<header", '<section class="app"', "<footer"].map((marker) => html.indexOf(marker));
  assert.ok(order.every((i) => i >= 0), `a part is missing: ${order}`);
  assert.deepEqual([...order].sort((a, b) => a - b), order, "the parts are out of order");
});

test("the job title is on the page, the name is not, and the handle is the small name", () => {
  const content = loadContent();
  for (const { lang } of OUTPUTS) {
    const html = render(content, lang);
    assert.ok(html.includes(`>${content.site.job}<`));
    assert.ok(html.includes(`<p class="handle">${content.site.handle}</p>`), `${lang} handle`);
    assert.doesNotMatch(html, /Hiển Lê/, `${lang} shows the real name`);
    assert.doesNotMatch(html, /id="privacy"/, `${lang} still has the privacy section`);
  }
});

test("email and GitHub are icon links with a name for screen readers, in the hero and the footer", () => {
  const content = loadContent();
  for (const { lang } of OUTPUTS) {
    const html = render(content, lang);
    const mail = `<a class="icon-link" href="mailto:${content.site.email}" aria-label="${content[lang].email_label}`;
    const git = `<a class="icon-link" href="${content.site.github}" aria-label="${content[lang].github_label}`;
    assert.equal(html.split(mail).length - 1, 2, `${lang} mail icon in hero and footer`);
    assert.equal(html.split(git).length - 1, 2, `${lang} GitHub icon in hero and footer`);
  }
});

test("the avatar is the GitHub picture, served from this site", () => {
  const path = join(REPO, "assets/img/avatar.jpg");
  assert.ok(existsSync(path), "assets/img/avatar.jpg is missing");
  assert.deepEqual([...readFileSync(path).subarray(0, 3)], [0xff, 0xd8, 0xff], "not a JPEG");
  assert.ok(statSync(path).size <= 150 * 1024);
  for (const { file, lang } of OUTPUTS) {
    const up = "../".repeat(file.split("/").length - 1);
    assert.ok(render(loadContent(), lang).includes(`<img class="avatar" src="${up}assets/img/avatar.jpg"`), `${lang} avatar`);
  }
});
