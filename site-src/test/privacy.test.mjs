import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { OUTPUTS, loadContent, render } from "../build.mjs";

const REPO = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const MONTHS = { January: "01", February: "02", March: "03", April: "04", May: "05", June: "06", July: "07", August: "08", September: "09", October: "10", November: "11", December: "12" };

// "Effective date: 17 October 2026" in a policy page, as 2026-10-17.
function effectiveDate(file) {
  const text = readFileSync(join(REPO, file), "utf8");
  const m = text.match(/Effective date:\s*(\d{1,2}) (\w+) (\d{4})/);
  assert.ok(m, `${file} has no "Effective date: D Month YYYY" line`);
  return `${m[3]}-${MONTHS[m[2]]}-${m[1].padStart(2, "0")}`;
}

const section = (html) => html.match(/<section class="band wrap" id="privacy">[\s\S]*?<\/section>/)?.[0] ?? "";
const escape = (text) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

test("each page has a Privacy section with a block for the site and one for each app", () => {
  const content = loadContent();
  for (const { lang } of OUTPUTS) {
    const s = section(render(content, lang));
    assert.ok(s, `${lang} has no privacy section`);
    assert.ok(s.includes(`<h2 class="band-title">${escape(content[lang].privacy_title)}</h2>`), `${lang} title`);
    assert.equal((s.match(/<article class="card">/g) ?? []).length, 3, `${lang}: this site, Nano Remote, Plopsy`);
    for (const name of [content.privacy.site.title[lang], content.apps.nanoremote.name, content.apps.plopsy.name]) {
      assert.ok(s.includes(escape(name)), `${lang} names ${name}`);
    }
  }
});

test("the block about this site promises only what the page does", () => {
  const content = loadContent();
  const en = content.privacy.site.bullets.en.join(" ");
  const vi = content.privacy.site.bullets.vi.join(" ");
  assert.match(en, /no cookies/i);
  assert.match(en, /no analytics/i);
  assert.match(vi, /không dùng cookie/i);
  assert.match(vi, /không (dùng )?công cụ (phân tích|theo dõi)/i);
  // CCA-F is a different page and keeps its study progress in the browser; the promise must not cover it.
  assert.match(en, /CCA-F/);
  assert.match(vi, /CCA-F/);
});

test("each app block carries a short summary and a link to the full policy that was registered", () => {
  const content = loadContent();
  for (const { lang } of OUTPUTS) {
    const s = section(render(content, lang));
    for (const id of ["nanoremote", "plopsy"]) {
      const bullets = content.privacy.apps[id].bullets[lang];
      assert.ok(bullets.length >= 4 && bullets.length <= 7, `${id} ${lang} keeps the summary short`);
      for (const bullet of bullets) assert.ok(s.includes(escape(bullet)), `${lang} ${id}: ${bullet.slice(0, 30)}`);
      const policy = content.apps[id].privacy[lang].path;
      const prefix = lang === "en" ? "" : "../";
      assert.ok(s.includes(`href="${prefix}${policy}"`), `${lang} ${id} links ${policy}`);
    }
  }
});

test("the summaries say what each policy says about ads, accounts, the microphone and Google Play Games", () => {
  const apps = loadContent().privacy.apps;
  const nano = apps.nanoremote.bullets.en.join(" ");
  assert.match(nano, /no account/i);
  assert.match(nano, /AdMob/);
  assert.match(nano, /microphone/i);
  assert.match(nano, /Sentry/);
  assert.match(nano, /Pro/);
  const plopsy = apps.plopsy.bullets.en.join(" ");
  assert.match(plopsy, /Play Games/);
  assert.match(plopsy, /AdMob/);
  assert.match(plopsy, /no account/i);
  assert.match(plopsy, /Remove Ads/);
});

test("each summary shows the date of the policy it summarises, and that date matches the policy page", () => {
  const content = loadContent();
  for (const [id, entry] of Object.entries(content.privacy.apps)) {
    const policyFile = `${content.apps[id].privacy.en.path}index.html`;
    assert.equal(entry.updated, effectiveDate(policyFile), `${id}: the policy changed, so its summary must be read again and its date updated`);
  }
  const english = section(render(content, "en"));
  const vietnamese = section(render(content, "vi"));
  assert.ok(english.includes("17 Oct 2026") && english.includes("31 Oct 2026"));
  assert.ok(vietnamese.includes("17 thg 10, 2026") && vietnamese.includes("31 thg 10, 2026"));
});

test("a summary adds no promise of its own: every claim about data uses words that the policy uses", () => {
  const content = loadContent();
  const policyText = (id) => readFileSync(join(REPO, content.apps[id].privacy.en.path, "index.html"), "utf8").toLowerCase();
  const checks = {
    nanoremote: ["admob", "sentry", "microphone", "google play billing", "user messaging platform"],
    plopsy: ["play games", "admob", "remove ads", "google play billing", "user messaging platform"],
  };
  for (const [id, words] of Object.entries(checks)) {
    for (const word of words) assert.ok(policyText(id).includes(word), `${id}'s policy does not mention "${word}"`);
  }
});

test("every policy page and the Vietnamese Nano Remote one still exist where the summaries link", () => {
  const content = loadContent();
  for (const id of ["nanoremote", "plopsy"]) {
    for (const lang of ["en", "vi"]) {
      const path = join(REPO, content.apps[id].privacy[lang].path, "index.html");
      assert.ok(readFileSync(path, "utf8").length > 500, `${path} is missing or empty`);
    }
  }
});
