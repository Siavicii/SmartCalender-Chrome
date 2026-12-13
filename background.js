// Smart Cal Chrome Extension — Ultra-Lightweight Manifest V3 Service Worker (v75.9)
// Exact Birashk Jalali calendar math, dynamic OffscreenCanvas toolbar icon,
// zero-idle-RAM exact one-shot alarms, Side Panel, Context Menus & CORS-free proxy.

const STORAGE_KEY = "smartcal_ls_v1";
const ALARM_MIDNIGHT = "smartcal-midnight-icon";
const ALARM_NEXT_NOTE = "smartcal-next-note";

const FA_MONTHS = ["فروردین","اردیبهشت","خرداد","تیر","مرداد","شهریور","مهر","آبان","آذر","دی","بهمن","اسفند"];
const KU_MONTHS = ["خاکەلێوە","گوڵان","جۆزەردان","پووشپەڕ","گەلاوێژ","خەرمانان","ڕەزبەر","گەڵاڕێزان","سەرماوەز","بەفرانبار","ڕێبەندان","ڕەشەمە"];
const EN_MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const FA_WDS = ["یک‌شنبه","دوشنبه","سه‌شنبه","چهارشنبه","پنج‌شنبه","جمعه","شنبه"];
const KU_WDS = ["یەکشەممە","دووشەممە","سێشەممە","چوارشەممە","پێنجشەممە","هەینی","شەممە"];
const EN_WDS = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
const ACCENTS = ["#1B6EF3","#0D9488","#7C3AED","#E11D48","#D97706","#16A34A"];

function toFaDigits(v) { return String(v).replace(/\d/g, d => "۰۱۲۳۴۵۶۷۸۹"[d]); }

// Exact Birashk Jalali <-> Gregorian math (matches app.js & newtab.js 100%)
const div = (a, b) => ~~(a / b);
const mod = (a, b) => a - ~~(a / b) * b;
function jalCal(jy) {
  const br = [-61,9,38,199,426,686,756,818,1111,1181,1210,1635,2060,2097,2192,2262,2324,2394,2456,3178];
  let gy = jy + 621, leapJ = -14, jp = br[0], jm, jump, leap, n, i;
  for (i = 1; i < br.length; i++) {
    jm = br[i]; jump = jm - jp;
    if (jy < jm) break;
    leapJ += div(jump, 33) * 8 + div(mod(jump, 33), 4); jp = jm;
  }
  n = jy - jp;
  leapJ += div(n, 33) * 8 + div(mod(n, 33) + 3, 4);
  if (mod(jump, 33) === 4 && jump - n === 4) leapJ++;
  let leapG = div(gy, 4) - div((div(gy, 100) + 1) * 3, 4) - 150, march = 20 + leapJ - leapG;
  if (jump - n < 6) n = n - jump + div(jump + 4, 33) * 33;
  leap = mod(mod(n + 1, 33) - 1, 4);
  if (leap === -1) leap = 4;
  return { leap, gy, march };
}
const g2d = (gy, gm, gd) => {
  let d = div((gy + div(gm - 8, 6) + 100100) * 1461, 4) + div(153 * mod(gm + 9, 12) + 2, 5) + gd - 34840408;
  return d - div(div(gy + 100100 + div(gm - 8, 6), 100) * 3, 4) + 752;
};
function d2g(jdn) {
  let j = 4 * jdn + 139361631;
  j += div(div(4 * jdn + 183187720, 146097) * 3, 4) * 4 - 3908;
  let i = div(mod(j, 1461), 4) * 5 + 308, gd = div(mod(i, 153), 5) + 1, gm = mod(div(i, 153), 12) + 1, gy = div(j, 1461) - 100100 + div(8 - gm, 6);
  return { gy, gm, gd };
}
function g2j(gy, gm, gd) {
  const jdn = g2d(gy, gm, gd);
  let jy = d2g(jdn).gy - 621, r = jalCal(jy), k = jdn - g2d(gy, 3, r.march);
  if (k >= 0) { if (k <= 185) return { jy, jm: 1 + div(k, 31), jd: mod(k, 31) + 1 }; k -= 186; }
  else { jy--; k += 179; if (r.leap === 1) k++; }
  return { jy, jm: 7 + div(k, 30), jd: mod(k, 30) + 1 };
}

async function readStoreMap() {
  const res = await chrome.storage.local.get(STORAGE_KEY);
  return (res && res[STORAGE_KEY] && typeof res[STORAGE_KEY] === "object") ? res[STORAGE_KEY] : {};
}

function safeParse(raw, fb) { try { return raw ? JSON.parse(raw) : fb; } catch { return fb; } }

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function renderDateIconImageData(size, dayText, accentHex, isLight) {
  const canvas = new OffscreenCanvas(size, size);
  const ctx = canvas.getContext("2d");
  const pad = Math.round(size * 0.04);
  const w = size - pad * 2;
  const r = Math.round(size * 0.24);

  drawRoundedRect(ctx, pad, pad, w, w, r);
  ctx.fillStyle = isLight ? "#FFFFFF" : "#0F172A";
  ctx.fill();
  ctx.lineWidth = Math.max(1, size * 0.04);
  ctx.strokeStyle = isLight ? "#CBD5E1" : "rgba(148,163,184,0.32)";
  ctx.stroke();

  // Pure centered day number (minimalist, no top bar)
  ctx.fillStyle = isLight ? "#0F172A" : "#F8FAFC";
  const fontSize = Math.round(size * (dayText.length >= 2 ? 0.62 : 0.74));
  ctx.font = `800 ${fontSize}px "Segoe UI", Tahoma, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(dayText, size / 2, size * 0.54);
  return ctx.getImageData(0, 0, size, size);
}

async function updateDynamicActionIcon() {
  try {
    const store = await readStoreMap();
    const cfg = safeParse(store["cal_cfg_v4"], {});
    const notes = safeParse(store["cal_notes_v4"], {});
    const calType = cfg.calType || "jalali";
    const lang = cfg.lang || "fa";
    const uiKey = cfg.ui || "ios26";
    const accent = ACCENTS[Number(cfg.color) || 0] || ACCENTS[0];
    const isDarkOnlyUi = (uiKey === "cyber" || uiKey === "amoled" || uiKey === "yalda");
    const isLight = !isDarkOnlyUi && cfg.theme === "light";

    const now = new Date();
    const gy = now.getFullYear(), gm = now.getMonth() + 1, gd = now.getDate();
    const dow = now.getDay();
    const j = g2j(gy, gm, gd);
    const fmt = (n) => (lang === "en") ? String(n) : toFaDigits(n);

    let dayText, tooltip;
    if (calType === "gregorian") {
      dayText = String(gd);
      tooltip = `Smart Cal — ${EN_WDS[dow]}, ${gd} ${EN_MONTHS[gm - 1]} ${gy}\n${fmt(j.jd)} ${FA_MONTHS[j.jm - 1]} ${fmt(j.jy)}`;
    } else if (calType === "kurdish") {
      dayText = fmt(j.jd);
      tooltip = `Smart Cal — ${KU_WDS[dow]} ${fmt(j.jd)}ی ${KU_MONTHS[j.jm - 1]} ${fmt(j.jy + 1321)}\n${fmt(j.jd)} ${FA_MONTHS[j.jm - 1]} ${fmt(j.jy)} • ${gd} ${EN_MONTHS[gm - 1]} ${gy}`;
    } else {
      dayText = fmt(j.jd);
      tooltip = `Smart Cal — ${FA_WDS[dow]} ${fmt(j.jd)} ${FA_MONTHS[j.jm - 1]} ${fmt(j.jy)}\n${fmt(j.jd)} ${KU_MONTHS[j.jm - 1]} ${fmt(j.jy + 1321)} • ${gd} ${EN_MONTHS[gm - 1]} ${gy}`;
    }

    const img32 = renderDateIconImageData(32, dayText, accent, isLight);
    const img64 = renderDateIconImageData(64, dayText, accent, isLight);
    await chrome.action.setIcon({ imageData: { 32: img32, 64: img64 } });
    await chrome.action.setTitle({ title: tooltip });

    const todayKey = `${j.jy}-${j.jm}-${j.jd}`;
    const todayList = Array.isArray(notes[todayKey]) ? notes[todayKey] : [];
    const openCount = todayList.filter(item => {
      if (typeof item === "string") return item.trim().length > 0;
      return item && !item.done && String(item.t || item.text || "").trim().length > 0;
    }).length;

    await chrome.action.setBadgeText({ text: openCount > 0 ? String(openCount) : "" });
    if (openCount > 0) await chrome.action.setBadgeBackgroundColor({ color: accent });
  } catch (e) {}
}

function scheduleNextMidnightAlarm() {
  const now = new Date();
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 5, 0);
  chrome.alarms.create(ALARM_MIDNIGHT, { when: next.getTime() });
}

async function scheduleNextNoteAlarm() {
  try {
    await chrome.alarms.clear(ALARM_NEXT_NOTE);
    const store = await readStoreMap();
    const notes = safeParse(store["cal_notes_v4"], {});
    const now = new Date();
    const j = g2j(now.getFullYear(), now.getMonth() + 1, now.getDate());
    const todayKey = `${j.jy}-${j.jm}-${j.jd}`;
    const list = Array.isArray(notes[todayKey]) ? notes[todayKey] : [];

    let soonestMs = Infinity;
    for (const item of list) {
      if (!item || typeof item !== "object" || item.done || item.fired || !item.tm) continue;
      const m = String(item.tm).match(/^(\d{1,2}):(\d{2})$/);
      if (!m) continue;
      const target = new Date(now.getFullYear(), now.getMonth(), now.getDate(), Number(m[1]), Number(m[2]), 0, 0).getTime();
      if (target >= now.getTime() - 30000 && target < soonestMs) {
        soonestMs = Math.max(Date.now() + 1000, target);
      }
    }
    if (isFinite(soonestMs)) {
      chrome.alarms.create(ALARM_NEXT_NOTE, { when: soonestMs });
    }
  } catch (e) {}
}

async function fireDueNoteReminders() {
  try {
    const store = await readStoreMap();
    const notes = safeParse(store["cal_notes_v4"], {});
    const now = new Date();
    const j = g2j(now.getFullYear(), now.getMonth() + 1, now.getDate());
    const todayKey = `${j.jy}-${j.jm}-${j.jd}`;
    const nowMins = now.getHours() * 60 + now.getMinutes();

    let changed = false;
    const list = Array.isArray(notes[todayKey]) ? notes[todayKey] : [];
    for (let i = 0; i < list.length; i++) {
      const item = list[i];
      if (!item || typeof item !== "object" || item.done || item.fired || !item.tm) continue;
      const m = String(item.tm).match(/^(\d{1,2}):(\d{2})$/);
      if (!m) continue;
      const itemMins = Number(m[1]) * 60 + Number(m[2]);
      if (itemMins <= nowMins && (nowMins - itemMins) <= 5) {
        item.fired = true;
        changed = true;
        chrome.notifications.create(`sc-note-${todayKey}-${i}-${Date.now()}`, {
          type: "basic",
          iconUrl: "icons/icon-128.png",
          title: `یادآور Smart Cal (${toFaDigits(item.tm)})`,
          message: String(item.t || "یادداشت زمان‌بندی‌شده"),
          priority: 2
        }, () => { void chrome.runtime.lastError; });
      }
    }
    if (changed) {
      store["cal_notes_v4"] = JSON.stringify(notes);
      await chrome.storage.local.set({ [STORAGE_KEY]: store });
      await updateDynamicActionIcon();
    }
    await scheduleNextNoteAlarm();
  } catch (e) {}
}

function setupContextMenus() {
  try {
    chrome.contextMenus.removeAll(() => {
      void chrome.runtime.lastError;
      const ignoreErr = () => { void chrome.runtime.lastError; };
      chrome.contextMenus.create({ id: "sc-open-sidepanel", title: "📌 باز کردن در پنل کناری (Side Panel)", contexts: ["action"] }, ignoreErr);
      chrome.contextMenus.create({ id: "sc-open-fulltab", title: "⛶ باز کردن در تب تمام‌صفحه", contexts: ["action"] }, ignoreErr);
      chrome.contextMenus.create({ id: "sc-open-newtab", title: "🏠 باز کردن داشبورد تب جدید", contexts: ["action"] }, ignoreErr);
      chrome.contextMenus.create({ id: "sc-refresh-icon", title: "🔄 به‌روزرسانی آیکون تاریخ امروز", contexts: ["action"] }, ignoreErr);
    });
  } catch (e) {}
}

chrome.runtime.onInstalled.addListener(() => {
  chrome.alarms.clear("smartcal-reminders-tick").catch(() => {});
  setupContextMenus();
  scheduleNextMidnightAlarm();
  updateDynamicActionIcon();
  scheduleNextNoteAlarm();
});

chrome.runtime.onStartup.addListener(() => {
  scheduleNextMidnightAlarm();
  updateDynamicActionIcon();
  scheduleNextNoteAlarm();
});

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === ALARM_MIDNIGHT) {
    updateDynamicActionIcon();
    scheduleNextMidnightAlarm();
    scheduleNextNoteAlarm();
  } else if (alarm.name === ALARM_NEXT_NOTE) {
    fireDueNoteReminders();
  }
});

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId === "sc-open-sidepanel") {
    try { if (tab && tab.windowId != null) await chrome.sidePanel.open({ windowId: tab.windowId }); } catch (e) {}
  } else if (info.menuItemId === "sc-open-fulltab") {
    chrome.tabs.create({ url: chrome.runtime.getURL("host.html?mode=fulltab") });
  } else if (info.menuItemId === "sc-open-newtab") {
    chrome.tabs.create({ url: chrome.runtime.getURL("newtab.html") });
  } else if (info.menuItemId === "sc-refresh-icon") {
    updateDynamicActionIcon();
  }
});

chrome.commands.onCommand.addListener(async (command) => {
  if (command === "open-sidepanel") {
    try {
      const win = await chrome.windows.getLastFocused();
      if (win && win.id != null) await chrome.sidePanel.open({ windowId: win.id });
    } catch (e) {
      chrome.tabs.create({ url: chrome.runtime.getURL("host.html?mode=fulltab") });
    }
  }
});

chrome.notifications.onClicked.addListener(() => {
  chrome.tabs.create({ url: chrome.runtime.getURL("host.html?mode=fulltab") });
});

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (!msg || typeof msg !== "object") return;

  if (msg.type === "sc:refreshIcon") {
    Promise.all([updateDynamicActionIcon(), scheduleNextNoteAlarm()]).then(() => sendResponse({ ok: true }));
    return true;
  }

  if (msg.type === "sc:notify") {
    chrome.notifications.create(`sc-alert-${Date.now()}`, {
      type: "basic",
      iconUrl: "icons/icon-128.png",
      title: String(msg.title || "Smart Cal"),
      message: String(msg.body || ""),
      priority: 2
    }, () => { void chrome.runtime.lastError; sendResponse({ ok: true }); });
    return true;
  }

  if (msg.type === "sc:proxyFetch") {
    (async () => {
      const controller = new AbortController();
      const tid = setTimeout(() => controller.abort(), Math.min(Number(msg.timeoutMs) || 10000, 15000));
      try {
        const res = await fetch(msg.url, {
          method: msg.method || "GET",
          headers: msg.headers || undefined,
          body: msg.body || undefined,
          cache: "no-store",
          signal: controller.signal
        });
        clearTimeout(tid);
        const text = await res.text();
        const hdrs = {};
        res.headers.forEach((v, k) => { hdrs[k] = v; });
        sendResponse({ ok: res.ok, status: res.status, statusText: res.statusText, headers: hdrs, body: text });
      } catch (err) {
        clearTimeout(tid);
        sendResponse({ ok: false, status: 0, error: String(err) });
      }
    })();
    return true;
  }
});
