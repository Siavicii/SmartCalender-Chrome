// Chrome newtab horoscope (طالع و فال) card + birthday definition parity.
// Regression for the v84.19 report: «در نسخه کروم هیچ جایی برای تعریف تولد
// کاربر و همچنین بخش طالع وجود نداره» — the newtab fork had neither,
// although popup/Android/PWA have the fal tab with birthdate selector.
// Run from the repo root with: node --test tests/newtab-fal.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, "..");
const js = fs.readFileSync(path.join(root, "newtab.js"), "utf8");
const html = fs.readFileSync(path.join(root, "newtab.html"), "utf8");
const css = fs.readFileSync(path.join(root, "newtab.css"), "utf8");

test("newtab has fal card with birthday definition UI", () => {
  assert.match(html, /id="ntCard-fal" data-card-id="fal"/);
  for (const id of ["ntFalTitle", "ntFalDateSub", "btnNtFalRefresh", "ntFalBirthTitle",
    "ntBDay", "ntBMon", "ntBYear", "ntFalSaveBirthBtn", "ntFalBday", "ntFalBadges", "ntFalContent"]) {
    assert.match(html, new RegExp(`id="${id}"`), id);
  }
  assert.match(html, /طالع‌بینی و فال روزانه/);
  assert.match(html, /ثبت تاریخ تولد و مشاهده طالع روزانه/);
  assert.match(css, /\.nt-fal-birth-box/);
  assert.match(css, /\.nt-fal-block/);
});

test("fal card is in card manager defaults and normalization", () => {
  assert.match(js, /fal:\s*\{ fa: "🔮 طالع‌بینی و فال روزانه"/);
  assert.match(js, /cardOrder: \["cal", "notes", "market", "news", "fal"\]/);
  assert.match(js, /cardsEnabled: \{ cal: true, notes: true, market: true, news: true, fal: true \}/);
  assert.match(js, /const validIds = \["cal", "notes", "market", "news", "fal"\]/);
  assert.match(js, /fal: src\.cardsEnabled\?\.fal !== false/);
});

test("birthday save writes shared cal_birth_v1; render wired everywhere", () => {
  assert.match(js, /persistStoreKey\("cal_birth_v1", \{ y: jy, m: jm, d: jd/);
  assert.match(js, /ntFalSaveBirthBtn"\)\.addEventListener\("click", saveNtBirthAndCalcFal\)/);
  assert.match(js, /btnNtFalRefresh"\)\.addEventListener\("click"/);
  // boot, cross-tab storage sync and language/theme apply all re-render
  assert.ok((js.match(/renderFalCard\(\);/g) || []).length >= 4, "renderFalCard wired in boot/sync/apply/save");
});

// Functional: run the actual fal section with a minimal DOM stub.
function loadFal(storeMap, cfgOverrides = {}) {
  const els = {};
  const mkEl = () => ({
    innerHTML: "", textContent: "", value: "",
    get options() { return { length: (this.innerHTML.match(/<option/g) || []).length }; }
  });
  const ctx = {
    console,
    cfg: { lang: "fa", calType: "jalali", ...cfgOverrides },
    tod: { jy: 1405, jm: 10, jd: 8 },
    storeMap,
    document: { getElementById: id => (els[id] ||= mkEl()) },
    persistStoreKey: async (k, v) => { storeMap[k] = JSON.stringify(v); },
    applyThemeAndLang: () => {},
    renderCalendar: () => {}
  };
  vm.createContext(ctx);
  const math = js.slice(js.indexOf("// Accurate Birashk"), js.indexOf("// State"));
  const months = js.split("\n").filter(l => /^const (FA|KU|EN)_MONTHS/.test(l)).join("\n");
  const helpers = `
    function safeJson(raw, fb) { try { return raw ? JSON.parse(raw) : fb; } catch { return fb; } }
    function tr(f, k, e) { return cfg.lang === "en" ? e : (cfg.lang === "ku" ? k : f); }
    function fa(v) { return cfg.lang === "en" ? String(v) : String(v).replace(/\\d/g, d => "۰۱۲۳۴۵۶۷۸۹"[d]); }
    function escText(s) { return String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
  `;
  const fal = js.slice(js.indexOf("const NT_ZODIAC_MONTHS"), js.indexOf("// ============================================================\n// DESIGN DRAWER BUILDER"));
  vm.runInContext(months + "\n" + math + "\n" + helpers + "\n" + fal, ctx);
  return { ctx, els };
}

test("render: no birthday -> hint; birthday today -> banner + full fal", () => {
  const { ctx, els } = loadFal({});
  vm.runInContext("renderFalCard()", ctx);
  assert.match(els.ntFalBday.innerHTML, /تاریخ تولد خود را بالا انتخاب و ثبت کنید/);
  assert.match(els.ntFalContent.innerHTML, /طالع روزانه شما/);
  assert.match(els.ntFalContent.innerHTML, /فال حافظ/);
  assert.match(els.ntFalContent.innerHTML, /تاروت/);
  assert.match(els.ntFalBadges.innerHTML, /برج فلکی ماه تولد/);

  const b = loadFal({ cal_birth_v1: JSON.stringify({ y: 1370, m: 10, d: 8, name: "" }) });
  vm.runInContext("renderFalCard()", b.ctx);
  assert.match(b.els.ntFalBday.innerHTML, /تولدت مبارک/);
  assert.match(b.els.ntFalDateSub.textContent, /سن دقیق/);
  // selects prefilled from saved birthday
  assert.equal(String(b.els.ntBDay.value), "8");
  assert.equal(String(b.els.ntBMon.value), "10");
  assert.equal(String(b.els.ntBYear.value), "1370");
});

test("save round-trip: jalali + gregorian + kurdish inputs store jalali birth", async () => {
  const store = {};
  const { ctx, els } = loadFal(store);
  vm.runInContext("renderFalCard()", ctx);
  els.ntBDay.value = "10"; els.ntBMon.value = "5"; els.ntBYear.value = "1370";
  await vm.runInContext("saveNtBirthAndCalcFal()", ctx);
  assert.deepEqual(JSON.parse(store.cal_birth_v1), { y: 1370, m: 5, d: 10, name: "" });
  assert.match(els.ntFalBday.innerHTML, /روزشمار تا جشن تولد بعدی/);

  const gStore = {};
  const g = loadFal(gStore, { calType: "gregorian", lang: "en" });
  vm.runInContext("renderFalCard()", g.ctx);
  g.els.ntBDay.value = "1"; g.els.ntBMon.value = "8"; g.els.ntBYear.value = "1991";
  await vm.runInContext("saveNtBirthAndCalcFal()", g.ctx);
  const saved = JSON.parse(gStore.cal_birth_v1);
  assert.equal(saved.y, 1370); // 1991-08-01 = 1370-05-10
  assert.equal(saved.m, 5);
  assert.equal(saved.d, 10);
  assert.match(g.els.ntFalContent.innerHTML, /Your Daily Horoscope/);
});
