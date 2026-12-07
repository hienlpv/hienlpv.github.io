import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const REPO = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const FONTS = ["inter-latin-wght-normal.woff2", "inter-latin-ext-wght-normal.woff2", "inter-vietnamese-wght-normal.woff2"];
const css = () => readFileSync(join(REPO, "assets/css/fonts.css"), "utf8");

test("the three Inter subsets are in the repo, are real woff2 files and stay small", () => {
  let total = 0;
  for (const name of FONTS) {
    const path = join(REPO, "assets/fonts/inter", name);
    assert.ok(existsSync(path), `${name} is missing`);
    const bytes = readFileSync(path);
    assert.equal(bytes.toString("ascii", 0, 4), "wOF2", `${name} is not woff2`);
    total += statSync(path).size;
  }
  assert.ok(total < 200 * 1024, `the fonts weigh ${total} bytes`);
});

test("the Inter licence travels with the font files", () => {
  const licence = readFileSync(join(REPO, "assets/fonts/inter/OFL.txt"), "utf8");
  assert.match(licence, /SIL Open Font License, Version 1\.1/);
});

test("fonts.css declares each subset once and the Vietnamese one covers the Vietnamese letters", () => {
  const text = css();
  for (const name of FONTS) {
    assert.equal(text.split(name).length - 1, 1, `${name} should appear once`);
  }
  const vietnamese = text.slice(text.indexOf("vietnamese-wght"), text.indexOf("unicode-range", text.indexOf("vietnamese-wght")) + 400);
  assert.match(vietnamese, /U\+1EA0-1EF9/, "the Vietnamese range with the stacked-mark letters");
});

test("fonts.css asks no other server for anything", () => {
  const urls = [...css().matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/g)].map((m) => m[1]);
  assert.equal(urls.length, 3);
  for (const url of urls) {
    assert.ok(!/^(https?:)?\/\//.test(url), `${url} points to another site`);
    assert.ok(existsSync(join(REPO, "assets/css", url)), `${url} does not exist`);
  }
});
