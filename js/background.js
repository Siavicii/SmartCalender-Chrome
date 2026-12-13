/* SmartCal Chrome Extension v81.9 — MV3 Background Service Worker
 * - Pure-number dynamic toolbar icon (OffscreenCanvas)
 * - Midnight auto-update alarm
 * - CORS-free RSS/Atom News Fetcher & Cache
 * - Background Pomodoro Timer Notification
 */

const FA_DIGITS = ["۰","۱","۲","۳","۴","۵","۶","۷","۸","۹"];
const toFa = n => String(n).replace(/\d/g, d => FA_DIGITS[d]);

const JM_FA = ["فروردین","اردیبهشت","خرداد","تیر","مرداد","شهریور","مهر","آبان","آذر","دی","بهمن","اسفند"];
const KM_KU = ["خاکەلێوە","گوڵان","جۆزەردان","پووشپەڕ","گەلاوێژ","خەرمانان","ڕەزبەر","گەڵاڕێزان","سەرماوەز","بەفرانبار","ڕێبەندان","ڕەشەمە"];
const GM_EN = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const WD_FA = ["یکشنبه","دوشنبه","سه‌شنبه","چهارشنبه","پنج‌شنبه","جمعه","شنبه"];
const WD_KU = ["یەکشەممە","دووشەممە","سێشەممە","چوارشەممە","پێنجشەممە","هەینی","شەممە"];
const WD_EN = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];

function toJalali(gy, gm, gd) {
  const g_d_m = [0,31,59,90,120,151,181,212,243,273,304,334];
  let jy = (gy <= 1600) ? 0 : 979;
  gy -= (gy <= 1600) ? 621 : 1600;
  const gy2 = (gm > 2) ? (gy + 1) : gy;
  let days = (365 * gy) + Math.floor((gy2 + 3) / 4) - Math.floor((gy2 + 99) / 100) + Math.floor((gy2 + 399) / 400) - 80 + gd + g_d_m[gm - 1];
  jy += 33 * Math.floor(days / 12053);
  days %= 12053;
  jy += 4 * Math.floor(days / 1461);
  days %= 1461;
  if (days > 365) { jy += Math.floor((days - 1) / 365); days = (days - 1) % 365; }
  const jm = (days < 186) ? 1 + Math.floor(days / 31) : 7 + Math.floor((days - 186) / 30);
  const jd = 1 + ((days < 186) ? (days % 31) : ((days - 186) % 30));
  return { jy, jm, jd };
}

function drawPureNumberIcon(dayText, darkTheme) {
  const sizes = [16, 32, 48, 128];
  const imageData = {};
  for (const size of sizes) {
    const canvas = new OffscreenCanvas(size, size);
    const ctx = canvas.getContext("2d");
    const r = size * 0.22;
    ctx.clearRect(0, 0, size, size);

    // Clean rounded background (white in light mode, #0F172A in dark mode)
    ctx.beginPath();
    ctx.moveTo(r, 0);
    ctx.arcTo(size, 0, size, size, r);
    ctx.arcTo(size, size, 0, size, r);
    ctx.arcTo(0, size, 0, 0, r);
    ctx.arcTo(0, 0, size, 0, r);
    ctx.closePath();
    ctx.fillStyle = darkTheme ? "#0F172A" : "#FFFFFF";
    ctx.fill();

    // Pure centered day number only
    ctx.fillStyle = darkTheme ? "#F8FAFC" : "#0F172A";
    const fontSize = dayText.length === 1 ? Math.round(size * 0.76) : Math.round(size * 0.62);
    ctx.font = `800 ${fontSize}px system-ui, -apple-system, "Segoe UI", Tahoma, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(dayText, size / 2, size / 2 + size * 0.04);

    imageData[size] = ctx.getImageData(0, 0, size, size);
  }
  return imageData;
}

async function updateToolbarIcon() {
  try {
    const stored = await chrome.storage.local.get(["sc_cfg"]);
    const cfg = stored.sc_cfg || { lang: "fa", calType: "jalali", theme: "dark" };
    const now = new Date();
    const gy = now.getFullYear(), gm = now.getMonth() + 1, gd = now.getDate();
    const j = toJalali(gy, gm, gd);
    const dow = now.getDay();

    const calType = cfg.calType || "jalali";
    const lang = cfg.lang || "fa";
    const isDark = cfg.theme === "dark";

    const dayNum = calType === "gregorian"
      ? String(gd)
      : (lang === "en" ? String(j.jd) : toFa(j.jd));

    const imageData = drawPureNumberIcon(dayNum, isDark);
    await chrome.action.setIcon({ imageData });

    const title = calType === "gregorian"
      ? `${WD_EN[dow]}, ${GM_EN[gm - 1]} ${gd}, ${gy} • Smart Cal`
      : calType === "kurdish"
        ? `${WD_KU[dow]} ${toFa(j.jd)}ی ${KM_KU[j.jm - 1]} ${toFa(j.jy + 1321)} • Smart Cal`
        : `${WD_FA[dow]} ${toFa(j.jd)} ${JM_FA[j.jm - 1]} ${toFa(j.jy)} • Smart Cal`;
    await chrome.action.setTitle({ title });
  } catch (e) {
    // Fallback silently
  }
}

function scheduleMidnightAlarm() {
  const now = new Date();
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 5);
  chrome.alarms.create("midnight_icon_update", { when: next.getTime(), periodInMinutes: 1440 });
}

// ===== RSS / ATOM NEWS FEEDS =====
const NEWS_SOURCES = {
  iran: [
    { name: "ایسنا", url: "https://www.isna.ir/rss" },
    { name: "خبرآنلاین", url: "https://www.khabaronline.ir/rss" },
    { name: "مهر", url: "https://www.mehrnews.com/rss" }
  ],
  tech: [
    { name: "زومیت", url: "https://www.zoomit.ir/feed/" },
    { name: "دیجیاتو", url: "https://digiato.com/feed" },
    { name: "The Verge", url: "https://www.theverge.com/rss/index.xml" }
  ],
  economy: [
    { name: "اقتصادآنلاین", url: "https://www.eghtesadonline.com/fa/rss/allnews" },
    { name: "دنیای اقتصاد", url: "https://donya-e-eqtesad.com/feeds/" }
  ],
  sports: [
    { name: "ورزش۳", url: "https://www.varzesh3.com/rss/all" },
    { name: "BBC Sport", url: "https://feeds.bbci.co.uk/sport/rss.xml" }
  ],
  world: [
    { name: "BBC World", url: "https://feeds.bbci.co.uk/news/world/rss.xml" },
    { name: "Al Jazeera", url: "https://www.aljazeera.com/xml/rss/all.xml" },
    { name: "Hacker News", url: "https://hnrss.org/frontpage" }
  ]
};

function decodeXmlEntities(str) {
  return String(str || "")
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/\s+/g, " ")
    .trim();
}

function parseRssXml(xml, sourceName) {
  const items = [];
  const itemRe = /<(?:item|entry)\b[^>]*>([\s\S]*?)<\/(?:item|entry)>/gi;
  let m;
  while ((m = itemRe.exec(xml)) && items.length < 10) {
    const block = m[1];
    const titleM = block.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
    const linkM = block.match(/<link\b[^>]*href=["']([^"']+)["']/i) || block.match(/<link\b[^>]*>([\s\S]*?)<\/link>/i);
    const dateM = block.match(/<(?:pubDate|published|updated)\b[^>]*>([\s\S]*?)<\/(?:pubDate|published|updated)>/i);
    const title = decodeXmlEntities(titleM ? titleM[1] : "");
    const link = decodeXmlEntities(linkM ? linkM[1] : "");
    const pubDate = dateM ? decodeXmlEntities(dateM[1]) : "";
    if (title && link && /^https?:\/\//i.test(link)) {
      const ts = pubDate ? Date.parse(pubDate) || 0 : 0;
      items.push({ title, link, source: sourceName, pubDate, ts });
    }
  }
  return items;
}

async function fetchNewsCategory(cat, force = false) {
  const cacheKey = `sc_news_${cat}`;
  if (!force) {
    const cached = await chrome.storage.local.get([cacheKey]);
    const entry = cached[cacheKey];
    if (entry && Array.isArray(entry.items) && entry.items.length && (Date.now() - entry.ts) < 10 * 60 * 1000) {
      return entry;
    }
  }
  const sources = NEWS_SOURCES[cat] || NEWS_SOURCES.iran;
  const results = await Promise.allSettled(sources.map(async src => {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 7000);
    try {
      const res = await fetch(src.url, { signal: ctrl.signal });
      if (!res.ok) return [];
      const text = await res.text();
      return parseRssXml(text, src.name);
    } catch {
      return [];
    } finally {
      clearTimeout(timer);
    }
  }));

  const merged = [];
  const seen = new Set();
  for (const r of results) {
    if (r.status === "fulfilled" && Array.isArray(r.value)) {
      for (const it of r.value) {
        const key = it.title.slice(0, 48).toLowerCase();
        if (!seen.has(key)) {
          seen.add(key);
          merged.push(it);
        }
      }
    }
  }
  merged.sort((a, b) => (b.ts || 0) - (a.ts || 0));
  const payload = { items: merged.slice(0, 24), ts: Date.now() };
  if (payload.items.length) {
    await chrome.storage.local.set({ [cacheKey]: payload });
  }
  return payload;
}

chrome.runtime.onInstalled.addListener(() => {
  updateToolbarIcon();
  scheduleMidnightAlarm();
});

chrome.runtime.onStartup.addListener(() => {
  updateToolbarIcon();
  scheduleMidnightAlarm();
});

chrome.alarms.onAlarm.addListener(alarm => {
  if (alarm.name === "midnight_icon_update") {
    updateToolbarIcon();
  } else if (alarm.name === "pomodoro_done") {
    chrome.storage.local.get(["sc_cfg"], ({ sc_cfg }) => {
      const l = (sc_cfg && sc_cfg.lang) || "fa";
      const title = l === "en" ? "⏱️ Pomodoro Complete!" : (l === "ku" ? "⏱️ کاتی پۆمۆدۆرۆ تەواو بوو!" : "⏱️ زمان تمرکز پومودورو تمام شد!");
      const msg = l === "en" ? "Great focus session! Time for a short break." : (l === "ku" ? "کاتی تەرکیزت تەواو بوو! کەمێک پشوو بدە." : "عالی بود! وقت یک استراحت کوتاه است.");
      chrome.notifications.create("pomo_done_" + Date.now(), {
        type: "basic",
        iconUrl: "icons/icon-128.png",
        title,
        message: msg,
        priority: 2
      });
    });
  }
});

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (!msg || !msg.type) return;
  if (msg.type === "UPDATE_ICON") {
    updateToolbarIcon().then(() => sendResponse({ ok: true }));
    return true;
  }
  if (msg.type === "FETCH_NEWS") {
    fetchNewsCategory(msg.category || "iran", !!msg.force)
      .then(data => sendResponse({ ok: true, data }))
      .catch(() => sendResponse({ ok: false, data: { items: [], ts: Date.now() } }));
    return true;
  }
  if (msg.type === "POMODORO_SET") {
    if (msg.endMs && msg.endMs > Date.now()) {
      chrome.alarms.create("pomodoro_done", { when: msg.endMs });
    } else {
      chrome.alarms.clear("pomodoro_done");
    }
    sendResponse({ ok: true });
    return false;
  }
});
