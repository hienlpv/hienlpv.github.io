import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { loadContent } from "../build.mjs";

const REPO = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const MAX_BYTES = 150 * 1024;

// A shot has one `file` (the app looks the same in both languages) or a `file` per language ({ en, vi }).
const filesOf = (shot) => (typeof shot.file === "string" ? [shot.file] : Object.values(shot.file));
const allShots = () =>
  Object.entries(loadContent().shots).flatMap(([app, shots]) => shots.flatMap((shot) => filesOf(shot).map((file) => ({ app, ...shot, file }))));

test("each app has at least two screenshots", () => {
  const shots = loadContent().shots;
  for (const app of ["nanoremote", "plopsy"]) {
    assert.ok((shots[app] ?? []).length >= 2, `${app} needs two screenshots`);
  }
});

test("screenshots live under assets/img and nowhere that the app repos overwrite", () => {
  for (const { file } of allShots()) {
    assert.match(file, /^assets\/img\/[a-z0-9-]+\.webp$/, file);
    assert.ok(!file.startsWith("nanoremote/") && !file.startsWith("plopsy/"), file);
  }
});

test("each screenshot is a small WebP of the size written in the content", () => {
  for (const { file, width, height } of allShots()) {
    const path = join(REPO, file);
    assert.ok(existsSync(path), `${file} is missing`);
    assert.ok(statSync(path).size <= MAX_BYTES, `${file} is over ${MAX_BYTES} bytes`);
    const bytes = readFileSync(path);
    assert.equal(bytes.toString("ascii", 0, 4), "RIFF", `${file} is not a RIFF file`);
    assert.equal(bytes.toString("ascii", 8, 12), "WEBP", `${file} is not a WebP`);
    // The size is stored after the first chunk tag: a plain lossy file ("VP8 ") keeps 14 bits each, an extended one
    // ("VP8X", what browsers write) keeps the canvas size minus one in 24 bits each.
    const chunk = bytes.toString("ascii", 12, 16);
    assert.ok(chunk === "VP8 " || chunk === "VP8X", `${file} is not a lossy WebP`);
    const size =
      chunk === "VP8X"
        ? [bytes.readUIntLE(24, 3) + 1, bytes.readUIntLE(27, 3) + 1]
        : [bytes.readUInt16LE(26) & 0x3fff, bytes.readUInt16LE(28) & 0x3fff];
    assert.deepEqual(size, [width, height], `${file} size`);
  }
});

test("a shot with one file per language names both languages and no other", () => {
  for (const shots of Object.values(loadContent().shots)) {
    for (const shot of shots) {
      if (typeof shot.file === "string") continue;
      assert.deepEqual(Object.keys(shot.file).sort(), ["en", "vi"], JSON.stringify(shot.file));
      assert.notEqual(shot.file.en, shot.file.vi, "the two languages should not share a file");
    }
  }
});

test("each app screenshot has a picture for the English page and one for the Vietnamese page", () => {
  const nano = loadContent().shots.nanoremote;
  assert.ok(nano.length >= 2);
  for (const shot of nano) {
    assert.ok(typeof shot.file === "object", "Nano Remote's own words change with the language, so each page gets its own picture");
  }
});

test("each screenshot has a description in both languages", () => {
  for (const { file, alt } of allShots()) {
    for (const lang of ["en", "vi"]) {
      assert.ok(typeof alt?.[lang] === "string" && alt[lang].trim().length >= 20, `${file} has no ${lang} description`);
    }
  }
});
