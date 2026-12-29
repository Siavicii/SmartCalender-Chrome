// Chrome newtab fork parity for the festive occasion theme (تم مناسبتی).
// The fork is manually maintained, so pin the wiring that previously
// diverged from shared core: birthday detection, festive accent ownership,
// manual UI pick disabling autoFestive, and the toggle handler.
// Run from the repo root with: node --test tests/newtab-festive.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, "..");
const js = fs.readFileSync(path.join(root, "newtab.js"), "utf8");
const css = fs.readFileSync(path.join(root, "newtab.css"), "utf8");
const html = fs.readFileSync(path.join(root, "newtab.html"), "utf8");

test("newtab detects birthday first, like shared core", () => {
  const fn = js.slice(js.indexOf("function getAutoFestiveUi"), js.indexOf("function getNtSeasonMeta"));
  assert.match(fn, /cal_birth_v1/);
  assert.match(fn, /return "birthday"/);
  assert.ok(fn.indexOf('"birthday"') < fn.indexOf('"nowruz"'), "birthday has priority");
  assert.match(fn, /tod\.jm === 9/);            // yalda
  assert.match(fn, /g\.gm === 12 && g\.gd >= 24/); // christmas window
});

test("festive theme owns the accent in newtab", () => {
  assert.match(js, /removeProperty\("--pri"\)/);
  for (const ui of ["nowruz", "christmas", "yalda", "birthday"]) {
    const block = css.slice(css.indexOf(`html[data-ui="${ui}"]`));
    assert.match(block.slice(0, 400), /--pri:/, `${ui} defines --pri`);
  }
});

test("manual UI pick in newtab disables autoFestive; toggle is wired", () => {
  assert.match(js, /cfg\.ui = s\.id;\s*\n\s*cfg\.autoFestive = false;/);
  assert.match(html, /id="ntChkAutoFest"/);
  assert.match(js, /ntChkAutoFest"\)\.addEventListener\("change"/);
  assert.match(js, /getAutoFestiveUi\(\) \|\| cfg\.ui/);
});
