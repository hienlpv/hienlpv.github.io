import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { OUTPUTS, loadContent, render } from "../build.mjs";

const REPO = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const withStatus = (content, app, status) => {
  const copy = structuredClone(content);
  copy.apps[app].status = status;
  return copy;
};
const esc = (text) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
// The section of one app, cut out of a page (the page writes "&" as "&amp;").
const card = (html, name) => html.split('<section class="app"').slice(1).find((part) => part.includes(esc(name))) ?? "";
const decodeMail = (card) => {
  const href = card.match(/href="mailto:([^"]+)"/)?.[1].replace(/&amp;/g, "&") ?? "";
  const url = new URL(`mailto:${href}`);
  return { to: decodeURIComponent(url.pathname), subject: url.searchParams.get("subject"), body: url.searchParams.get("body") };
};

test("each app card shows the name, the description, two pictures and the privacy link", () => {
  const content = loadContent();
  for (const { lang } of OUTPUTS) {
    const html = render(content, lang);
    for (const app of Object.values(content.apps)) {
      const c = card(html, app.name);
      assert.ok(c.includes(esc(app.description[lang])), `${lang} ${app.name} description`);
      assert.equal((c.match(/<img class="shot"/g) ?? []).length, 2, `${lang} ${app.name} has two screens`);
      assert.ok(c.includes(app.icon), `${lang} ${app.name} shows its icon`);
      assert.match(c, /class="[^"]*\bprivacy\b[^"]*"/, `${lang} ${app.name} has a privacy link`);
    }
  }
});

test("pictures say their size; screens are described in the page's language and load lazily, icons are named by the text beside them", () => {
  const content = loadContent();
  for (const { lang } of OUTPUTS) {
    for (const m of render(content, lang).matchAll(/<img [^>]*>/g)) {
      const tag = m[0];
      const cls = tag.match(/class="([^"]+)"/)?.[1];
      if (cls === "avatar") {
        assert.match(tag, /width="240"/);
        assert.match(tag, /alt=""/);
      } else if (cls === "tile-icon" || cls === "app-icon") {
        // The label or the heading beside an icon names it, so the picture says nothing twice.
        assert.match(tag, /width="512"/);
        assert.match(tag, /height="512"/);
        assert.match(tag, /alt=""/);
      } else {
        assert.equal(cls, "shot", `unknown picture ${tag}`);
        assert.match(tag, /width="540"/);
        assert.match(tag, /height="1140"/);
        assert.match(tag, /loading="lazy"/);
        assert.match(tag, /alt="[^"]{20,}"/);
      }
    }
  }
  // The Vietnamese page describes the pictures in Vietnamese, the English page in English.
  assert.match(render(content, "vi"), /alt="Nano Remote trên điện thoại/);
  assert.match(render(content, "en"), /alt="Nano Remote on a phone/);
});

test("Nano Remote's pictures follow the page language; Plopsy's are shared", () => {
  const content = loadContent();
  const en = card(render(content, "en"), content.apps.nanoremote.name);
  const vi = card(render(content, "vi"), content.apps.nanoremote.name);
  assert.match(en, /src="assets\/img\/nanoremote-remote-en\.webp"/);
  assert.match(vi, /src="\.\.\/assets\/img\/nanoremote-remote-vi\.webp"/);
  assert.match(card(render(content, "vi"), content.apps.plopsy.name), /src="\.\.\/assets\/img\/plopsy-menu\.webp"/);
});

test("coming-soon shows a label and no button of its own", () => {
  const content = withStatus(loadContent(), "plopsy", "coming-soon");
  assert.equal(loadContent().apps.plopsy.status, "coming-soon", "Plopsy starts as coming soon");
  content.apps.plopsy.play_url = null;
  const en = card(render(content, "en"), content.apps.plopsy.name);
  const vi = card(render(content, "vi"), content.apps.plopsy.name);
  assert.match(en, /class="status">Coming soon</);
  assert.match(vi, /class="status">Sắp ra mắt</);
  assert.doesNotMatch(en, /class="button"/);
  assert.doesNotMatch(vi, /class="button"/);
});

test("an app with a play link gets one button to its browser trial, from either language, and the trial is really there", () => {
  const content = loadContent();
  const { play_url } = content.apps.plopsy;
  assert.equal(play_url, "plopsy/play/");
  assert.ok(existsSync(join(REPO, play_url, "index.html")), "the trial has no index.html");
  assert.ok(existsSync(join(REPO, play_url, "index.wasm")) && existsSync(join(REPO, play_url, "index.pck")));
  const en = card(render(content, "en"), content.apps.plopsy.name);
  const vi = card(render(content, "vi"), content.apps.plopsy.name);
  assert.match(en, /<a class="button" href="plopsy\/play\/">Try it in your browser<\/a>/);
  assert.match(vi, /<a class="button" href="\.\.\/plopsy\/play\/">Chơi thử trên trình duyệt<\/a>/);
  assert.equal((en.match(/class="button"/g) ?? []).length, 1);
  // The other app has no trial and gets none.
  assert.doesNotMatch(card(render(content, "en"), content.apps.nanoremote.name), /plopsy\/play/);
});

test("request-join is a mail link to Hien with a ready subject and a body that asks for the Google account email", () => {
  const content = withStatus(loadContent(), "nanoremote", "request-join");
  assert.equal(loadContent().apps.nanoremote.status, "request-join", "Nano Remote starts as request-join");
  const en = decodeMail(card(render(content, "en"), content.apps.nanoremote.name));
  const vi = decodeMail(card(render(content, "vi"), content.apps.nanoremote.name));
  assert.equal(en.to, content.site.email);
  assert.equal(vi.to, content.site.email);
  assert.match(en.subject, /Nano Remote/);
  assert.match(vi.subject, /Nano Remote/);
  assert.match(vi.subject, /Xin tham gia thử/, "Vietnamese keeps its accents");
  assert.match(en.body, /Google account/i);
  assert.match(vi.body, /tài khoản Google/);
});

test("request-join also writes the email as text beside the button, for phones with no mail app", () => {
  const content = loadContent();
  for (const { lang } of OUTPUTS) {
    const c = card(render(content, lang), content.apps.nanoremote.name);
    assert.ok(c.includes(`>${content.site.email}<`), `${lang} shows the email as text`);
  }
});

test("join opens the Google Play test page and get-it opens the store page, in both languages", () => {
  const content = loadContent();
  const join = withStatus(content, "nanoremote", "join");
  const get = withStatus(content, "nanoremote", "get-it");
  get.apps.nanoremote.store_url = "https://play.google.com/store/apps/details?id=com.hienlpv.nanoremote";
  for (const { lang } of OUTPUTS) {
    const j = card(render(join, lang), content.apps.nanoremote.name);
    assert.ok(j.includes(`href="${content.apps.nanoremote.join_url}"`), `${lang} join link`);
    assert.match(j, /class="button"/);
    const g = card(render(get, lang), content.apps.nanoremote.name);
    assert.ok(g.includes(`href="${get.apps.nanoremote.store_url}"`), `${lang} store link`);
    assert.doesNotMatch(g, /mailto:/, `${lang} get-it has no mail link`);
  }
  assert.match(card(render(join, "vi"), content.apps.nanoremote.name), />Tham gia thử</);
  assert.match(card(render(get, "en"), content.apps.nanoremote.name), />Get it on Google Play</);
});

test("an unknown status or a store link missing for get-it is refused instead of drawing a broken card", () => {
  const content = loadContent();
  assert.throws(() => render(withStatus(content, "plopsy", "launched"), "en"), /status/i);
  const broken = withStatus(content, "plopsy", "get-it");
  broken.apps.plopsy.store_url = null;
  assert.throws(() => render(broken, "en"), /store_url/);
});

test("the privacy links go to the pages that were registered, and those pages exist", () => {
  const content = loadContent();
  const en = render(content, "en");
  const vi = render(content, "vi");
  assert.match(card(en, content.apps.nanoremote.name), /href="nanoremote\/privacy\/"/);
  assert.match(card(vi, content.apps.nanoremote.name), /href="\.\.\/nanoremote\/privacy\/vi\/"/);
  assert.match(card(en, content.apps.plopsy.name), /href="plopsy\/privacy\/"/);
  assert.match(card(vi, content.apps.plopsy.name), /href="\.\.\/plopsy\/privacy\/"/);
  for (const path of ["nanoremote/privacy/index.html", "nanoremote/privacy/vi/index.html", "plopsy/privacy/index.html"]) {
    assert.ok(existsSync(join(REPO, path)), `${path} is missing`);
  }
});

test("a policy that only exists in English is marked as English on the Vietnamese page", () => {
  const content = loadContent();
  assert.match(card(render(content, "vi"), content.apps.plopsy.name), /Chính sách quyền riêng tư \(tiếng Anh\)/);
  assert.doesNotMatch(card(render(content, "vi"), content.apps.nanoremote.name), /\(tiếng Anh\)/);
  assert.doesNotMatch(card(render(content, "en"), content.apps.plopsy.name), /\(English\)/);
});
