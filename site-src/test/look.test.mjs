import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { OUTPUTS, loadContent, render } from "../build.mjs";

const REPO = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const css = readFileSync(join(REPO, "assets/css/site.css"), "utf8");

// The custom properties of :root, by name.
function tokens() {
  const root = css.match(/:root\s*\{([^}]*)\}/)[1];
  return Object.fromEntries([...root.matchAll(/--([a-z-]+)\s*:\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));
}

const channel = (v) => {
  const c = v / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};
const luminance = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return 0.2126 * channel((n >> 16) & 255) + 0.7152 * channel((n >> 8) & 255) + 0.0722 * channel(n & 255);
};
const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

test("the palette is the agreed one: a warm dark page, white actions, surfaces that step up", () => {
  const t = tokens();
  assert.equal(t.canvas, "#0d0c0b");
  assert.equal(t.surface, "#161412");
  assert.equal(t["button-bg"], "#ffffff");
  assert.equal(t.ink, "#f6f3ee");
  assert.equal(t.body, "#d2cdc5");
  assert.equal(t.muted, "#a39d94");
  assert.equal(t.hairline, "#2a2623");
  assert.equal(t.dark, "#090908");
});

test("each app brings its own colour from content.json; the colour tints the ground and never colours text or buttons", () => {
  const content = loadContent();
  for (const [id, app] of Object.entries(content.apps)) {
    assert.match(app.accent, /^#[0-9a-f]{6}$/i, `${id} accent`);
    for (const { lang } of OUTPUTS) {
      assert.ok(render(content, lang).includes(`id="${id}" data-app="${id}" style="--accent:${app.accent}"`), `${lang} ${id} section`);
    }
  }
  assert.doesNotMatch(css, /(?<![-\w])color\s*:\s*var\(--accent/, "an accent colour is used as a text colour");
  const rule = (selector) => css.match(new RegExp(`${selector.replace(".", "\\.")}\\s*\\{([^}]*)\\}`))?.[1] ?? "";
  assert.doesNotMatch(rule(".button"), /accent/);
  assert.match(css, /@supports \(background: color-mix/, "the tint needs a plain fallback");
});

// A hex colour mixed with another, as CSS color-mix in sRGB does: share of the first, rest of the second.
const mix = (first, second, share) => {
  const n = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const [x, y] = [n(first), n(second)];
  return "#" + x.map((v, i) => Math.round(v * share + y[i] * (1 - share)).toString(16).padStart(2, "0")).join("");
};

test("every pair of text and background the page uses has a contrast of at least 4.5 : 1", () => {
  const t = tokens();
  const pairs = [
    ["ink", "canvas"],
    ["body", "canvas"],
    ["muted", "canvas"],
    ["ink", "surface"],
    ["body", "surface"],
    ["muted", "surface"],
    ["button-ink", "button-bg"],
    ["on-dark", "dark"],
    ["on-dark-link", "dark"],
  ];
  for (const [text, background] of pairs) {
    const ratio = contrast(t[text], t[background]);
    assert.ok(ratio >= 4.5, `${text} on ${background} is only ${ratio.toFixed(2)} : 1`);
  }
  // The text of an app section sits on the canvas tinted by that app (12 % at the bottom): check every app's colour.
  for (const [id, app] of Object.entries(loadContent().apps)) {
    const ground = mix(app.accent, t.canvas, 0.12);
    for (const text of ["ink", "body", "muted"]) {
      assert.ok(contrast(t[text], ground) >= 4.5, `${text} on the ${id} ground ${ground} is too faint`);
    }
  }
});

test("the shapes keep to the agreed radii and nothing is rounder than 16 px", () => {
  const t = tokens();
  assert.equal(t["radius-button"], "8px");
  assert.equal(t["radius-card"], "12px");
  assert.equal(t["radius-shot"], "16px");
  for (const m of css.matchAll(/border-radius\s*:\s*([^;]+);/g)) {
    for (const value of m[1].matchAll(/(\d+(?:\.\d+)?)px/g)) {
      assert.ok(Number(value[1]) <= 16, `border-radius ${m[1]} is rounder than 16 px`);
    }
  }
});

test("buttons and links meant to be tapped are at least 44 x 44 px", () => {
  assert.equal(tokens().tap, "44px");
  for (const selector of [".button", ".link", ".icon-link"]) {
    const rule = css.match(new RegExp(`${selector.replace(".", "\\.")}\\s*\\{([^}]*)\\}`))?.[1] ?? "";
    assert.match(rule, /min-height\s*:\s*var\(--tap\)/, `${selector} needs min-height: var(--tap)`);
    assert.match(rule, /min-width\s*:\s*var\(--tap\)/, `${selector} needs min-width: var(--tap)`);
  }
});

test("body text is at least 16 px and the sections breathe: 64 px on a phone, 96 px on a wide screen", () => {
  const t = tokens();
  assert.match(css, /body\s*\{[^}]*font\s*:\s*400 16px\//);
  assert.equal(t["space-section"], "64px");
  assert.match(css, /@media\s*\(min-width:\s*960px\)\s*\{\s*:root\s*\{\s*--space-section\s*:\s*96px/);
});

test("headings use weight 600 with tightened letters, never heavier", () => {
  assert.match(css, /h1,\s*h2,\s*h3\s*\{[^}]*font-weight\s*:\s*600/);
  assert.doesNotMatch(css, /font-weight\s*:\s*(700|800|900)/);
  assert.match(css, /h1\s*\{[^}]*letter-spacing\s*:\s*-/);
});

test("the font stack starts with the Inter that the site serves itself", () => {
  assert.match(tokens().font, /^"Inter",/);
});

test("the stylesheet loads nothing from another site", () => {
  assert.doesNotMatch(css, /@import/);
  for (const m of css.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/g)) {
    assert.ok(!/^(https?:)?\/\//.test(m[1]), `${m[1]} points to another site`);
  }
});

test("each page has no script, no cookie code and nothing that loads from another site", () => {
  const content = loadContent();
  for (const { lang } of OUTPUTS) {
    const html = render(content, lang);
    assert.doesNotMatch(html, /<script/i, `${lang} has a script`);
    assert.doesNotMatch(html, /document\.cookie/i);
    // Links to other places (<a>) are fine; anything the browser fetches by itself is not.
    // `canonical` and `alternate` links only say where a page lives; the browser does not fetch them.
    for (const m of html.matchAll(/<(?:link|img|source|iframe|video|audio|embed|object)\b[^>]*>/gi)) {
      if (/\brel="(?:canonical|alternate)"/.test(m[0])) continue;
      const url = m[0].match(/\b(?:href|src|srcset|data)\s*=\s*"([^"]+)"/)?.[1];
      assert.ok(!url || !/^(https?:)?\/\//.test(url), `${lang} loads ${url} from another site`);
    }
    assert.doesNotMatch(html, /url\(\s*["']?(https?:)?\/\//i, `${lang} has an inline url() to another site`);
  }
});

test("each page links the two stylesheets that exist, with a path that works from its own folder", () => {
  const content = loadContent();
  for (const { file, lang } of OUTPUTS) {
    const html = render(content, lang);
    const depth = file.split("/").length - 1;
    const prefix = "../".repeat(depth);
    for (const sheet of ["assets/css/fonts.css", "assets/css/site.css"]) {
      assert.ok(html.includes(`href="${prefix}${sheet}"`), `${file} should link ${prefix}${sheet}`);
      assert.ok(existsSync(join(REPO, sheet)), `${sheet} is missing`);
    }
  }
});
