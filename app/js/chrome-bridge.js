// Smart Cal Chrome Extension Sandbox Bridge (v75.9)
// Provides sandbox-safe shims for localStorage, sessionStorage, caches, serviceWorker,
// Notification, clipboard, window.open, live cross-tab storage sync & CORS-free fetch proxy.
(function() {
  window.__SMARTCAL_PLATFORM__ = "chrome";

  // 1. Synchronous localStorage shim hydrated from window.name
  let initialStore = {};
  let extMode = "popup";
  try {
    if (window.name && window.name.startsWith("{")) {
      const parsed = JSON.parse(window.name);
      if (parsed && parsed.__smartcalBootStorage && typeof parsed.__smartcalBootStorage === "object") {
        initialStore = parsed.__smartcalBootStorage;
        extMode = parsed.__smartcalChromeMode || "popup";
      }
    }
  } catch (e) {}

  document.documentElement.setAttribute("data-ext-mode", extMode);

  const mem = Object.create(null);
  Object.keys(initialStore).forEach(k => { mem[k] = String(initialStore[k]); });

  const storageShim = {
    get length() { return Object.keys(mem).length; },
    key(i) { const ks = Object.keys(mem); return (i >= 0 && i < ks.length) ? ks[i] : null; },
    getItem(k) { const key = String(k); return Object.prototype.hasOwnProperty.call(mem, key) ? mem[key] : null; },
    setItem(k, v) {
      const key = String(k), val = String(v);
      if (mem[key] === val) return;
      mem[key] = val;
      try { window.parent.postMessage({ type: "sc:ls:set", key, value: val }, "*"); } catch (e) {}
    },
    removeItem(k) {
      const key = String(k);
      if (!Object.prototype.hasOwnProperty.call(mem, key)) return;
      delete mem[key];
      try { window.parent.postMessage({ type: "sc:ls:remove", key }, "*"); } catch (e) {}
    },
    clear() {
      Object.keys(mem).forEach(k => delete mem[k]);
      try { window.parent.postMessage({ type: "sc:ls:clear" }, "*"); } catch (e) {}
    }
  };

  try {
    Object.defineProperty(window, "localStorage", {
      configurable: true,
      enumerable: true,
      get() { return storageShim; }
    });
  } catch (e) {}

  // 2. Sandbox-safe in-memory sessionStorage shim
  const sessMem = Object.create(null);
  const sessionShim = {
    get length() { return Object.keys(sessMem).length; },
    key(i) { const ks = Object.keys(sessMem); return (i >= 0 && i < ks.length) ? ks[i] : null; },
    getItem(k) { const key = String(k); return Object.prototype.hasOwnProperty.call(sessMem, key) ? sessMem[key] : null; },
    setItem(k, v) { sessMem[String(k)] = String(v); },
    removeItem(k) { delete sessMem[String(k)]; },
    clear() { Object.keys(sessMem).forEach(k => delete sessMem[k]); }
  };
  try {
    Object.defineProperty(window, "sessionStorage", {
      configurable: true,
      enumerable: true,
      get() { return sessionShim; }
    });
  } catch (e) {}

  // 3. Sandbox-safe CacheStorage shim
  const noopCache = {
    match: () => Promise.resolve(undefined),
    matchAll: () => Promise.resolve([]),
    put: () => Promise.resolve(),
    add: () => Promise.resolve(),
    addAll: () => Promise.resolve(),
    delete: () => Promise.resolve(false),
    keys: () => Promise.resolve([])
  };
  const cachesShim = {
    keys: () => Promise.resolve([]),
    has: () => Promise.resolve(false),
    delete: () => Promise.resolve(false),
    match: () => Promise.resolve(undefined),
    open: () => Promise.resolve(noopCache)
  };
  try {
    Object.defineProperty(window, "caches", {
      configurable: true,
      enumerable: true,
      get() { return cachesShim; }
    });
  } catch (e) {}

  // 4. Sandbox-safe ServiceWorkerContainer no-op shim
  const noopReg = {
    waiting: null,
    installing: null,
    active: null,
    update: () => Promise.resolve(),
    unregister: () => Promise.resolve(false),
    addEventListener: () => {},
    removeEventListener: () => {},
    showNotification: () => Promise.resolve(),
    getNotifications: () => Promise.resolve([])
  };
  const swShim = {
    controller: null,
    ready: Promise.resolve(noopReg),
    register: () => Promise.resolve(noopReg),
    getRegistration: () => Promise.resolve(null),
    getRegistrations: () => Promise.resolve([]),
    addEventListener: () => {},
    removeEventListener: () => {}
  };
  try {
    Object.defineProperty(navigator, "serviceWorker", {
      configurable: true,
      enumerable: true,
      get() { return swShim; }
    });
  } catch (e) {}

  // 5. Sandbox-safe Notification shim backed by chrome.notifications (extension has "notifications" permission)
  class ChromeNotificationShim {
    constructor(title, opts = {}) {
      try {
        window.parent.postMessage({
          type: "sc:notify",
          title: String(title || "Smart Cal"),
          body: String((opts && opts.body) || "")
        }, "*");
      } catch (e) {}
    }
    close() {}
    static get permission() { return "granted"; }
    static requestPermission() { return Promise.resolve("granted"); }
  }
  try {
    Object.defineProperty(window, "Notification", {
      configurable: true,
      enumerable: true,
      get() { return ChromeNotificationShim; }
    });
  } catch (e) {}

  // Always dismiss PWA install banner in Chrome Extension
  if (mem["pwa_install_dismissed"] !== "1") storageShim.setItem("pwa_install_dismissed", "1");

  // 6. Proxy fetch via host.js + handle sc:openDesign & sc:storageSync
  let fetchSeq = 0;
  const pendingFetches = new Map();

  window.addEventListener("message", (ev) => {
    const msg = ev.data;
    if (!msg || typeof msg !== "object") return;

    if (msg.type === "sc:openDesign") {
      if (typeof window.openStyleStudioModal === "function") window.openStyleStudioModal();
      return;
    }

    if (msg.type === "sc:storageSync" && msg.store && typeof msg.store === "object") {
      Object.keys(mem).forEach(k => { if (!(k in msg.store)) delete mem[k]; });
      Object.keys(msg.store).forEach(k => { mem[k] = String(msg.store[k]); });
      if (typeof window.__onExternalStorageSync === "function") {
        try { window.__onExternalStorageSync(); } catch (e) {}
      }
      return;
    }

    if (msg.type === "sc:fetch:res" && pendingFetches.has(msg.reqId)) {
      const cb = pendingFetches.get(msg.reqId);
      pendingFetches.delete(msg.reqId);
      cb(msg.result);
    }
  });

  function proxyFetchRaw(url, options = {}) {
    return new Promise((resolve) => {
      const reqId = "cf_" + (++fetchSeq) + "_" + Date.now();
      const timeoutMs = Number(options.timeoutMs) || 12000;
      const tid = setTimeout(() => {
        if (pendingFetches.has(reqId)) {
          pendingFetches.delete(reqId);
          resolve({ ok: false, status: 0, error: "timeout" });
        }
      }, timeoutMs + 1000);
      pendingFetches.set(reqId, (res) => {
        clearTimeout(tid);
        resolve(res || { ok: false, status: 0, error: "empty" });
      });
      window.parent.postMessage({
        type: "sc:fetch",
        reqId,
        url: String(url),
        options: {
          method: options.method || "GET",
          headers: (options.headers && !(options.headers instanceof Headers)) ? options.headers : null,
          body: (typeof options.body === "string") ? options.body : null,
          timeoutMs
        }
      }, "*");
    });
  }

  const origFetch = window.fetch ? window.fetch.bind(window) : null;
  window.fetch = async function(input, init) {
    const url = (typeof input === "string") ? input : (input && input.url ? input.url : String(input));
    if (url.startsWith("data:") || url.startsWith("blob:")) {
      return origFetch ? origFetch(input, init) : new Response("", { status: 400 });
    }
    const res = await proxyFetchRaw(url, init || {});
    if (!res || res.status === 0) {
      throw new TypeError("SmartCal Chrome proxy fetch failed: " + (res && res.error ? res.error : url));
    }
    return new Response(res.body || "", {
      status: res.status || 200,
      statusText: res.statusText || "",
      headers: res.headers || {}
    });
  };

  // 7. Proxy clipboard.writeText through host.js
  try {
    const origClip = navigator.clipboard;
    const clipShim = {
      writeText(text) {
        try { window.parent.postMessage({ type: "sc:copy", text: String(text ?? "") }, "*"); } catch (e) {}
        if (origClip && typeof origClip.writeText === "function") {
          return origClip.writeText(String(text ?? "")).catch(() => {});
        }
        return Promise.resolve();
      },
      readText() {
        if (origClip && typeof origClip.readText === "function") {
          return origClip.readText().catch(() => "");
        }
        return Promise.resolve("");
      }
    };
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      enumerable: true,
      get() { return clipShim; }
    });
  } catch (e) {}

  // 8. Route window.open external URLs cleanly through host.js
  window.open = function(url) {
    if (url && /^https?:\/\//i.test(String(url))) {
      try { window.parent.postMessage({ type: "sc:openTab", url: String(url) }, "*"); } catch (e) {}
    }
    return null;
  };

  // 9. Expose NativePlatformBridge for app.js & prosuite.js
  window.NativePlatformBridge = {
    platform: "chrome",
    async fetchUrlAsync(url, timeoutMs = 8000) {
      const res = await proxyFetchRaw(url, { timeoutMs });
      return (res && res.ok && typeof res.body === "string" && res.body.trim().length > 0) ? res.body : null;
    },
    showNotification(title, body) {
      try { window.parent.postMessage({ type: "sc:notify", title, body }, "*"); } catch (e) {}
    },
    openExternalUrl(url) {
      try { window.parent.postMessage({ type: "sc:openTab", url }, "*"); } catch (e) {}
    },
    saveTextFile(filename, mime, content) {
      try { window.parent.postMessage({ type: "sc:download", filename, mime, content }, "*"); return true; } catch (e) { return false; }
    },
    reloadHostFrame() {
      try { window.parent.postMessage({ type: "sc:reload" }, "*"); } catch (e) {}
    }
  };

  document.addEventListener("click", (e) => {
    const a = e.target && e.target.closest ? e.target.closest("a[href]") : null;
    if (a && /^https?:\/\//i.test(a.getAttribute("href") || "")) {
      e.preventDefault();
      window.NativePlatformBridge.openExternalUrl(a.href);
    }
  });
})();
