// Smart Cal Chrome Extension Host Controller (MV3, v75.9)
// Immediate storage persistence (zero data loss on fast popup close),
// single clean storage listener (zero leaks), live cross-tab sync into iframe.

const STORAGE_KEY = "smartcal_ls_v1";
const params = new URLSearchParams(location.search);
const mode = params.get("mode") || "popup";

document.body.classList.add("mode-" + mode);

const btnDesign = document.getElementById("btnExtDesign");
const btnSidePanel = document.getElementById("btnExtSidePanel");
const btnFullTab = document.getElementById("btnExtFullTab");
const btnRefresh = document.getElementById("btnExtRefresh");
const frame = document.getElementById("scFrame");

if (mode === "sidepanel" && btnSidePanel) btnSidePanel.style.display = "none";
if (mode === "fulltab" && btnFullTab) btnFullTab.style.display = "none";

let storeCache = {};
let iconDebounceTimer = null;
let selfWriteCount = 0;

function applyHostThemeAndLang(store) {
  try {
    const cfg = store["cal_cfg_v4"] ? JSON.parse(store["cal_cfg_v4"]) : {};
    const sysDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    const uiKey = cfg.ui || "ios26";
    const isDarkOnly = (uiKey === "cyber" || uiKey === "amoled" || uiKey === "yalda");
    const isDark = isDarkOnly || (cfg.systemSync ? sysDark : (cfg.theme === "dark" || ((cfg.theme === "auto" || !cfg.theme) && sysDark)));
    document.body.classList.toggle("dark", !!isDark);

    const lang = cfg.lang || "fa";
    document.documentElement.dir = (lang === "en") ? "ltr" : "rtl";
    document.documentElement.lang = lang;

    if (btnDesign) btnDesign.textContent = lang === "en" ? "🎨 Design" : (lang === "ku" ? "🎨 دیزاین" : "🎨 طراحی");
    if (btnSidePanel) btnSidePanel.textContent = lang === "en" ? "📌 Side Panel" : (lang === "ku" ? "📌 پانێڵی لا" : "📌 پنل کناری");
    if (btnFullTab) btnFullTab.textContent = lang === "en" ? "⛶ Full Tab" : (lang === "ku" ? "⛶ تەواوی شاشە" : "⛶ تمام‌صفحه");
  } catch (e) {}
}

function persistStoreImmediately(refreshIcon = false) {
  selfWriteCount++;
  const snapshot = { ...storeCache };
  chrome.storage.local.set({ [STORAGE_KEY]: snapshot }).finally(() => {
    setTimeout(() => { selfWriteCount = Math.max(0, selfWriteCount - 1); }, 80);
  });
  if (refreshIcon) {
    clearTimeout(iconDebounceTimer);
    iconDebounceTimer = setTimeout(() => {
      chrome.runtime.sendMessage({ type: "sc:refreshIcon" }).catch(() => {});
    }, 120);
  }
}

async function resolveFetchRequest(url, options = {}) {
  const rawUrl = String(url || "");
  if (rawUrl.startsWith("./") || rawUrl.startsWith("../") || (!/^https?:\/\//i.test(rawUrl) && !rawUrl.startsWith("data:") && !rawUrl.startsWith("blob:"))) {
    const cleanRel = rawUrl.split("?")[0].replace(/^(?:\.\.\/|\.\/)+/, "");
    const extUrl = chrome.runtime.getURL("app/" + cleanRel);
    try {
      const r = await fetch(extUrl, { cache: "no-store" });
      const text = await r.text();
      const hdrs = {};
      r.headers.forEach((v, k) => { hdrs[k] = v; });
      return { ok: r.ok, status: r.status, statusText: r.statusText, headers: hdrs, body: text };
    } catch (err) {
      return { ok: false, status: 404, error: String(err) };
    }
  }
  // The user's own Cloudflare Worker is an optional host permission:
  // request it on first use instead of holding *.workers.dev permanently.
  try {
    const host = new URL(rawUrl).hostname;
    if (host.endsWith(".workers.dev") && chrome.permissions) {
      const origins = ["https://*.workers.dev/*"];
      const granted = await chrome.permissions.contains({ origins }).catch(() => false);
      if (!granted) await chrome.permissions.request({ origins }).catch(() => false);
    }
  } catch (e) {}
  return new Promise((resolve) => {
    chrome.runtime.sendMessage(
      {
        type: "sc:proxyFetch",
        url: rawUrl,
        method: options.method || "GET",
        headers: options.headers || null,
        body: options.body || null,
        timeoutMs: options.timeoutMs || 12000
      },
      (res) => {
        if (chrome.runtime.lastError || !res) {
          resolve({ ok: false, status: 0, error: chrome.runtime.lastError?.message || "proxy_error" });
        } else {
          resolve(res);
        }
      }
    );
  });
}

window.addEventListener("message", async (ev) => {
  if (!frame || ev.source !== frame.contentWindow) return;
  const msg = ev.data;
  if (!msg || typeof msg !== "object") return;

  if (msg.type === "sc:ls:set") {
    const k = String(msg.key), v = String(msg.value);
    if (k === "smartcal_remote_ir_hol_v1" || k === "smartcal_emg_archive_v1") return;
    if (storeCache[k] === v) return;
    storeCache[k] = v;
    const affectsIcon = (k === "cal_cfg_v4" || k === "cal_notes_v4");
    if (k === "cal_cfg_v4") applyHostThemeAndLang(storeCache);
    persistStoreImmediately(affectsIcon);
  } else if (msg.type === "sc:ls:remove") {
    const k = String(msg.key);
    if (!(k in storeCache)) return;
    delete storeCache[k];
    persistStoreImmediately(k === "cal_cfg_v4" || k === "cal_notes_v4");
  } else if (msg.type === "sc:ls:clear") {
    storeCache = {};
    persistStoreImmediately(true);
  } else if (msg.type === "sc:fetch") {
    const result = await resolveFetchRequest(msg.url, msg.options || {});
    try {
      frame.contentWindow.postMessage({ type: "sc:fetch:res", reqId: msg.reqId, result }, "*");
    } catch (e) {}
  } else if (msg.type === "sc:notify") {
    chrome.runtime.sendMessage({ type: "sc:notify", title: msg.title, body: msg.body }).catch(() => {});
  } else if (msg.type === "sc:openTab" && msg.url) {
    chrome.tabs.create({ url: String(msg.url) });
  } else if (msg.type === "sc:download" && msg.filename && typeof msg.content === "string") {
    const blob = new Blob([msg.content], { type: msg.mime || "application/json" });
    const blobUrl = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = blobUrl;
    a.download = msg.filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { a.remove(); URL.revokeObjectURL(blobUrl); }, 500);
  } else if (msg.type === "sc:copy" && typeof msg.text === "string") {
    try { navigator.clipboard.writeText(msg.text).catch(() => {}); } catch (e) {}
  } else if (msg.type === "sc:reload") {
    await chrome.storage.local.set({ [STORAGE_KEY]: { ...storeCache } }).catch(() => {});
    bootAppFrame();
  } else if (msg.type === "sc:theme") {
    document.body.classList.toggle("dark", !!msg.isDark);
  }
});

if (btnDesign) {
  btnDesign.addEventListener("click", () => {
    try { frame.contentWindow.postMessage({ type: "sc:openDesign" }, "*"); } catch (e) {}
  });
}

if (btnSidePanel) {
  btnSidePanel.addEventListener("click", async () => {
    try {
      const win = await chrome.windows.getCurrent();
      await chrome.sidePanel.open({ windowId: win.id });
      if (mode === "popup") window.close();
    } catch (e) {
      chrome.tabs.create({ url: chrome.runtime.getURL("host.html?mode=fulltab") });
    }
  });
}

if (btnFullTab) {
  btnFullTab.addEventListener("click", () => {
    chrome.tabs.create({ url: chrome.runtime.getURL("host.html?mode=fulltab") });
    if (mode === "popup") window.close();
  });
}

if (btnRefresh) {
  btnRefresh.addEventListener("click", () => {
    chrome.runtime.sendMessage({ type: "sc:refreshIcon" }).catch(() => {});
    bootAppFrame();
  });
}

async function bootAppFrame() {
  const res = await chrome.storage.local.get(STORAGE_KEY);
  storeCache = (res && res[STORAGE_KEY] && typeof res[STORAGE_KEY] === "object") ? { ...res[STORAGE_KEY] } : {};
  applyHostThemeAndLang(storeCache);
  const leanBoot = {};
  for (const [bk, bv] of Object.entries(storeCache)) {
    if (bk === "smartcal_remote_ir_hol_v1" || bk === "smartcal_emg_archive_v1") continue;
    leanBoot[bk] = bv;
  }
  frame.name = JSON.stringify({ __smartcalBootStorage: leanBoot, __smartcalChromeMode: mode });
  frame.src = chrome.runtime.getURL("app/index.html");
}

if (frame) {
  frame.addEventListener("load", () => { try { frame.focus(); } catch (e) {} });
}

// Single registered storage listener: live-sync changes made in New Tab into open Side Panel / Full Tab!
chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== "local" || !changes[STORAGE_KEY] || !changes[STORAGE_KEY].newValue) return;
  if (selfWriteCount > 0) return;
  storeCache = { ...changes[STORAGE_KEY].newValue };
  applyHostThemeAndLang(storeCache);
  try {
    if (frame && frame.contentWindow) {
      frame.contentWindow.postMessage({ type: "sc:storageSync", store: storeCache }, "*");
    }
  } catch (e) {}
});

bootAppFrame();
