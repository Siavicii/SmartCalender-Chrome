/* SmartCal Chrome Extension v81.9 — MV3 CSP-Compliant App Controller
 * Runs on newtab.html, popup.html, and sidepanel.html with zero inline scripts/handlers.
 */
(function () {
  "use strict";

  const FA_DIGITS = ["۰","۱","۲","۳","۴","۵","۶","۷","۸","۹"];
  const JM_FA = ["فروردین","اردیبهشت","خرداد","تیر","مرداد","شهریور","مهر","آبان","آذر","دی","بهمن","اسفند"];
  const JM_EN = ["Farvardin","Ordibehesht","Khordad","Tir","Mordad","Shahrivar","Mehr","Aban","Azar","Dey","Bahman","Esfand"];
  const KM_KU = ["خاکەلێوە","گوڵان","جۆزەردان","پووشپەڕ","گەلاوێژ","خەرمانان","ڕەزبەر","گەڵاڕێزان","سەرماوەز","بەفرانبار","ڕێبەندان","ڕەشەمە"];
  const KM_EN = ["Xakelêwe","Gulan","Cozerdan","Pûşper","Gelawêj","Xermanan","Rezber","Gelarêzan","Sermawez","Befranbar","Rêbendan","Reşeme"];
  const GM_EN = ["January","February","March","April","May","June","July","August","September","October","November","December"];
  const WD_FA = ["ش","ی","د","س","چ","پ","ج"];
  const WD_KU = ["ش","ی","د","س","چ","پ","ه"];
  const WD_EN = ["Sat","Sun","Mon","Tue","Wed","Thu","Fri"];

  const DEFAULT_CFG = {
    lang: "fa",
    calType: "jalali",
    theme: "dark",
    city: "35.6892,51.3890,تهران",
    newsCat: "iran"
  };

  const DEFAULT_BOOKMARKS = [
    { name: "Gmail", url: "https://mail.google.com", ico: "✉️" },
    { name: "YouTube", url: "https://www.youtube.com", ico: "▶️" },
    { name: "GitHub", url: "https://github.com", ico: "🐙" },
    { name: "ChatGPT", url: "https://chatgpt.com", ico: "🤖" },
    { name: "Translate", url: "https://translate.google.com", ico: "🌐" },
    { name: "Smart Cal PWA", url: "https://siavicii.github.io/SmartCalender-PWA/", ico: "📅" }
  ];

  let cfg = { ...DEFAULT_CFG };
  let holidaysData = { official: {}, emergency: {} };
  let notesMap = {};
  let bookmarks = [...DEFAULT_BOOKMARKS];
  let falData = null;

  // Calendar Math (Jalali <-> Gregorian)
  function div(a, b) { return ~~(a / b); }
  function toJ(gy, gm, gd) {
    const g_d_m = [0,31,59,90,120,151,181,212,243,273,304,334];
    let jy = (gy <= 1600) ? 0 : 979;
    gy -= (gy <= 1600) ? 621 : 1600;
    const gy2 = (gm > 2) ? (gy + 1) : gy;
    let days = (365 * gy) + div(gy2 + 3, 4) - div(gy2 + 99, 100) + div(gy2 + 399, 400) - 80 + gd + g_d_m[gm - 1];
    jy += 33 * div(days, 12053); days %= 12053;
    jy += 4 * div(days, 1461); days %= 1461;
    if (days > 365) { jy += div(days - 1, 365); days = (days - 1) % 365; }
    const jm = (days < 186) ? 1 + div(days, 31) : 7 + div(days - 186, 30);
    const jd = 1 + ((days < 186) ? (days % 31) : ((days - 186) % 30));
    return { jy, jm, jd };
  }
  function toG(jy, jm, jd) {
    let gy = (jy <= 979) ? 621 : 1600;
    jy -= (jy <= 979) ? 0 : 979;
    let days = (365 * jy) + (div(jy, 33) * 8) + div((jy % 33) + 3, 4) + 78 + jd + ((jm < 7) ? (jm - 1) * 31 : ((jm - 7) * 30) + 186);
    gy += 400 * div(days, 146097); days %= 146097;
    if (days > 36524) { gy += 100 * div(--days, 36524); days %= 36524; if (days >= 365) days++; }
    gy += 4 * div(days, 1461); days %= 1461;
    if (days > 365) { gy += div(days - 1, 365); days = (days - 1) % 365; }
    let gd = days + 1;
    const sal_a = [0, 31, ((gy % 4 === 0 && gy % 100 !== 0) || (gy % 400 === 0)) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    let gm = 0;
    for (gm = 1; gm <= 12 && gd > sal_a[gm]; gm++) gd -= sal_a[gm];
    return { gy, gm, gd };
  }
  function isJLeap(jy) { return (((((jy - 474) % 2820) + 474) + 38) * 682) % 2816 < 682; }
  function jMonthLen(jy, jm) { return jm <= 6 ? 31 : (jm <= 11 ? 30 : (isJLeap(jy) ? 30 : 29)); }
  function gMonthLen(gy, gm) { return new Date(gy, gm, 0).getDate(); }
  function jWeekDay(jy, jm, jd) { const g = toG(jy, jm, jd); return (new Date(g.gy, g.gm - 1, g.gd).getDay() + 1) % 7; }

  const now0 = new Date();
  const todG = { gy: now0.getFullYear(), gm: now0.getMonth() + 1, gd: now0.getDate() };
  const todJ = toJ(todG.gy, todG.gm, todG.gd);
  let selJ = { ...todJ };
  let viewY = todJ.jy;
  let viewM = todJ.jm;

  const tr = (faTxt, kuTxt, enTxt) => cfg.lang === "en" ? enTxt : (cfg.lang === "ku" ? kuTxt : faTxt);
  const fmtDig = n => cfg.lang === "en" ? String(n) : String(n).replace(/\d/g, d => FA_DIGITS[d]);
  const dayKey = (y, m, d) => `${y}-${m}-${d}`;
  const $ = id => document.getElementById(id);

  function storageGet(keys) {
    return new Promise(resolve => {
      if (typeof chrome !== "undefined" && chrome.storage && chrome.storage.local) {
        chrome.storage.local.get(keys, resolve);
      } else {
        const out = {};
        keys.forEach(k => { try { out[k] = JSON.parse(localStorage.getItem(k)); } catch { out[k] = null; } });
        resolve(out);
      }
    });
  }
  function storageSet(obj) {
    if (typeof chrome !== "undefined" && chrome.storage && chrome.storage.local) {
      chrome.storage.local.set(obj);
    } else {
      Object.entries(obj).forEach(([k, v]) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} });
    }
  }

  function applyThemeAndLang() {
    document.body.classList.toggle("light", cfg.theme === "light");
    document.documentElement.lang = cfg.lang;
    document.documentElement.dir = cfg.lang === "en" ? "ltr" : "rtl";
    if ($("langSel")) $("langSel").value = cfg.lang;
    if ($("calTypeSel")) $("calTypeSel").value = cfg.calType;
    if ($("themeBtn")) $("themeBtn").textContent = cfg.theme === "light" ? "🌙" : "☀️";
    if ($("citySel")) $("citySel").value = cfg.city;

    const setT = (id, fa, ku, en) => { const el = $(id); if (el) el.textContent = tr(fa, ku, en); };
    setT("openPwaBtn", "🌐 نسخه کامل PWA", "🌐 وەشانی تەواوی PWA", "🌐 Full PWA");
    setT("todayBtn", "امروز", "ئەمڕۆ", "Today");
    setT("dayEvTitle", "📌 مناسبت‌ها و تعطیلات اضطراری", "📌 بۆنە و پشووە نائاساییەکان", "📌 Events & Emergency Closures");
    setT("newsTitle", "📰 اخبار لحظه‌ای", "📰 هەواڵە خێراکان", "📰 Live News");
    setT("newsRefreshBtn", "🔄 بروزرسانی", "🔄 نوێکردنەوە", "🔄 Refresh");
    setT("ntab-iran", "ایران", "ئێران", "Iran");
    setT("ntab-tech", "فناوری", "تەکنەلۆژیا", "Tech");
    setT("ntab-economy", "اقتصاد", "ئابووری", "Economy");
    setT("ntab-sports", "ورزش", "وەرزش", "Sports");
    setT("ntab-world", "جهان", "جیهان", "World");
    setT("weatherTitle", "🌤️ آب‌وهوا", "🌤️ کەشوهەوا", "🌤️ Weather");
    setT("pomoTitle", "⏱️ تایمر تمرکز (پومودورو)", "⏱️ تایمەری تەرکیز (پۆمۆدۆرۆ)", "⏱️ Focus Timer (Pomodoro)");
    setT("pomoResetBtn", "↺ ریست", "↺ ڕێست", "↺ Reset");
    setT("notesTitle", "📝 یادداشت‌ها و کارهای روز", "📝 تێبینی و کارەکانی ڕۆژ", "📝 Day Notes & Tasks");
    setT("falTitle", "🔮 پیام و طالع امروز", "🔮 پەیام و بەختی ئەمڕۆ", "🔮 Today's Horoscope");
    setT("cnav-cal", "📅 تقویم", "📅 ڕۆژژمێر", "📅 Calendar");
    setT("cnav-news", "📰 اخبار", "📰 هەواڵ", "📰 News");
    setT("cnav-tools", "⏱️ ابزار", "⏱️ ئامراز", "⏱️ Tools");
    setT("cnav-notes", "📝 یادداشت", "📝 تێبینی", "📝 Notes");

    const calSel = $("calTypeSel");
    if (calSel && calSel.options.length >= 3) {
      calSel.options[0].textContent = tr("☀️ شمسی", "☀️ هەتاوی", "☀️ Jalali");
      calSel.options[1].textContent = tr("🏔️ کوردی", "🏔️ کوردی", "🏔️ Kurdish");
      calSel.options[2].textContent = tr("🌍 میلادی", "🌍 زایینی", "🌍 Gregorian");
    }
    if ($("searchInput")) $("searchInput").placeholder = tr("جستجو در وب...", "گەڕان لە وێب...", "Search the web...");
    if ($("noteInput")) $("noteInput").placeholder = tr("یادداشت جدید برای روز انتخابی...", "تێبینی نوێ بۆ ڕۆژی هەڵبژێردراو...", "Add a note for selected day...");

    updatePomoUI();
    renderHero();
    renderCalendar();
    renderNotes();
    renderFal();
  }

  function syncViewToCalType() {
    if (cfg.calType === "gregorian") {
      const g = toG(selJ.jy, selJ.jm, selJ.jd);
      viewY = g.gy; viewM = g.gm;
    } else if (cfg.calType === "kurdish") {
      viewY = selJ.jy + 1321; viewM = selJ.jm;
    } else {
      viewY = selJ.jy; viewM = selJ.jm;
    }
  }

  // ===== HERO CLOCK & DATES =====
  function renderHero() {
    const cl = $("heroClock");
    const hd = $("heroDates");
    if (!cl && !hd) return;
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");
    if (cl) cl.textContent = fmtDig(`${hh}:${mm}`);
    if (hd) {
      hd.textContent = "";
      const jStr = `${fmtDig(todJ.jd)} ${(cfg.lang === "en" ? JM_EN : JM_FA)[todJ.jm - 1]} ${fmtDig(todJ.jy)}`;
      const kStr = `${fmtDig(todJ.jd)} ${(cfg.lang === "en" ? KM_EN : KM_KU)[todJ.jm - 1]} ${fmtDig(todJ.jy + 1321)}`;
      const gStr = `${todG.gd} ${GM_EN[todG.gm - 1]} ${todG.gy}`;
      [jStr, kStr, gStr].forEach(txt => {
        const sp = document.createElement("span");
        sp.className = "pill";
        sp.textContent = txt;
        hd.appendChild(sp);
      });
      const emg = getEmergencyForJ(todJ.jy, todJ.jm, todJ.jd);
      if (emg.length) {
        const sp = document.createElement("span");
        sp.className = "pill " + (emg[0].isHol ? "hol" : "rem");
        sp.textContent = (emg[0].isHol ? "🚨 " : "💻 ") + emg[0].title;
        hd.appendChild(sp);
      }
    }
  }

  // ===== EMERGENCY & HOLIDAYS =====
  function getEmergencyForJ(jy, jm, jd) {
    const k = dayKey(jy, jm, jd);
    const arr = (holidaysData.emergency && holidaysData.emergency[k]) || [];
    return arr.map(it => {
      const t = String(it.title || "");
      const isHol = it.type === "holiday" || (/تعطیل/.test(t) && /ادارات|سراسری|کشور|بانک|قوه/.test(t));
      const reason = it.reason ? ` (${it.reason})` : "";
      return { title: t + reason, isHol, isRem: !isHol };
    });
  }

  function getEventsForJ(jy, jm, jd) {
    const out = [];
    const emg = getEmergencyForJ(jy, jm, jd);
    emg.forEach(e => out.push({ title: (e.isHol ? "🚨 " : "💻 ") + e.title, kind: e.isHol ? "hol" : "rem" }));
    const off = holidaysData.official && holidaysData.official[String(jy)] && holidaysData.official[String(jy)][`${jm}-${jd}`];
    if (Array.isArray(off)) {
      off.forEach(e => out.push({ title: "📌 " + e[0], kind: e[1] === 1 ? "hol" : "ev" }));
    }
    if (jm === 1 && jd === 1) out.push({ title: tr("🌸 جشن نوروز و آغاز سال نو", "🌸 جەژنی نەورۆز و سەری ساڵ", "🌸 Nowruz & New Year"), kind: "hol" });
    return out;
  }

  // ===== CALENDAR RENDER =====
  function renderCalendar() {
    const wdRow = $("calWdRow");
    const grid = $("calDaysGrid");
    if (!wdRow || !grid) return;

    const wds = cfg.lang === "en" ? WD_EN : (cfg.lang === "ku" ? WD_KU : WD_FA);
    wdRow.textContent = "";
    wds.forEach(w => {
      const d = document.createElement("div");
      d.className = "cal-wd";
      d.textContent = w;
      wdRow.appendChild(d);
    });

    grid.textContent = "";
    const cType = cfg.calType;

    if (cType === "gregorian") {
      const len = gMonthLen(viewY, viewM);
      const offset = (new Date(viewY, viewM - 1, 1).getDay() + 1) % 7;
      $("calMonthLbl").textContent = `${GM_EN[viewM - 1]} ${viewY}`;
      const j1 = toJ(viewY, viewM, 1), j2 = toJ(viewY, viewM, len);
      const mArr = cfg.lang === "ku" ? KM_KU : (cfg.lang === "en" ? JM_EN : JM_FA);
      $("calSubLbl").textContent = `${mArr[j1.jm - 1]} - ${mArr[j2.jm - 1]} ${fmtDig(j2.jy)}`;

      for (let i = 0; i < offset; i++) grid.appendChild(document.createElement("div"));
      for (let d = 1; d <= len; d++) {
        const jd = toJ(viewY, viewM, d);
        const w = (offset + d - 1) % 7;
        appendDayCell(grid, String(d), fmtDig(jd.jd), jd, w === 6, jd.jy === todJ.jy && jd.jm === todJ.jm && jd.jd === todJ.jd);
      }
    } else {
      const isKuCal = cType === "kurdish";
      const jyAct = isKuCal ? viewY - 1321 : viewY;
      const len = jMonthLen(jyAct, viewM);
      const offset = jWeekDay(jyAct, viewM, 1);
      const mArr = isKuCal ? (cfg.lang === "en" ? KM_EN : KM_KU) : (cfg.lang === "en" ? JM_EN : JM_FA);
      $("calMonthLbl").textContent = `${mArr[viewM - 1]} ${fmtDig(viewY)}`;
      const g1 = toG(jyAct, viewM, 1), g2 = toG(jyAct, viewM, len);
      $("calSubLbl").textContent = `${GM_EN[g1.gm - 1]} - ${GM_EN[g2.gm - 1]} ${g2.gy}`;

      for (let i = 0; i < offset; i++) grid.appendChild(document.createElement("div"));
      for (let d = 1; d <= len; d++) {
        const g = toG(jyAct, viewM, d);
        const w = (offset + d - 1) % 7;
        const jd = { jy: jyAct, jm: viewM, jd: d };
        appendDayCell(grid, fmtDig(d), String(g.gd), jd, w === 6, jyAct === todJ.jy && viewM === todJ.jm && d === todJ.jd);
      }
    }
    renderSelectedDayEvents();
  }

  function appendDayCell(grid, mainLbl, subLbl, jd, isFri, isTod) {
    const evs = getEventsForJ(jd.jy, jd.jm, jd.jd);
    const hasHol = evs.some(e => e.kind === "hol");
    const hasRem = evs.some(e => e.kind === "rem");
    const k = dayKey(jd.jy, jd.jm, jd.jd);
    const hasNote = Array.isArray(notesMap[k]) && notesMap[k].length > 0;
    const isSel = selJ.jy === jd.jy && selJ.jm === jd.jm && selJ.jd === jd.jd;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "cal-day" + (isFri || hasHol ? " hol" : (hasRem ? " rem" : "")) + (isTod ? " tod" : "") + (isSel ? " sel" : "");

    const sp1 = document.createElement("span");
    sp1.textContent = mainLbl;
    const sp2 = document.createElement("span");
    sp2.className = "sub-d";
    sp2.textContent = subLbl;
    btn.appendChild(sp1);
    btn.appendChild(sp2);

    if (hasHol || hasRem || hasNote) {
      const dots = document.createElement("div");
      dots.className = "cal-dots";
      if (hasHol) { const x = document.createElement("span"); x.className = "cal-dot h"; dots.appendChild(x); }
      if (hasRem) { const x = document.createElement("span"); x.className = "cal-dot r"; dots.appendChild(x); }
      if (hasNote) { const x = document.createElement("span"); x.className = "cal-dot n"; dots.appendChild(x); }
      btn.appendChild(dots);
    }

    btn.addEventListener("click", () => {
      selJ = { ...jd };
      renderCalendar();
      renderNotes();
    });
    grid.appendChild(btn);
  }

  function renderSelectedDayEvents() {
    const list = $("dayEvList");
    const badge = $("selDateBadge");
    if (!list) return;
    const mArr = cfg.calType === "kurdish" ? (cfg.lang === "en" ? KM_EN : KM_KU) : (cfg.lang === "en" ? JM_EN : JM_FA);
    if (badge) badge.textContent = `${fmtDig(selJ.jd)} ${mArr[selJ.jm - 1]} ${fmtDig(cfg.calType === "kurdish" ? selJ.jy + 1321 : selJ.jy)}`;

    const evs = getEventsForJ(selJ.jy, selJ.jm, selJ.jd);
    list.textContent = "";
    if (!evs.length) {
      const empty = document.createElement("div");
      empty.className = "muted";
      empty.textContent = tr("مناسبت یا تعطیلی اضطراری برای این روز ثبت نشده است.", "هیچ بۆنە یان پشوویەکی نائاسایی بۆ ئەم ڕۆژە تۆمار نەکراوە.", "No events or emergency closures for this day.");
      list.appendChild(empty);
      return;
    }
    evs.forEach(e => {
      const div = document.createElement("div");
      div.className = "ev-item " + (e.kind === "hol" ? "hol" : (e.kind === "rem" ? "rem" : ""));
      div.textContent = e.title;
      list.appendChild(div);
    });
  }

  // ===== LIVE NEWS FEED =====
  async function loadNews(cat, force = false) {
    const list = $("newsList");
    if (!list) return;
    cfg.newsCat = cat;
    storageSet({ sc_cfg: cfg });
    document.querySelectorAll("#newsTabs .tab").forEach(b => b.classList.toggle("act", b.dataset.cat === cat));
    list.textContent = "";
    const ld = document.createElement("div");
    ld.className = "muted";
    ld.textContent = tr("در حال دریافت آخرین اخبار...", "وەرگرتنی دوایین هەواڵەکان...", "Fetching latest news...");
    list.appendChild(ld);

    let items = [];
    if (typeof chrome !== "undefined" && chrome.runtime && chrome.runtime.sendMessage) {
      const resp = await new Promise(res => chrome.runtime.sendMessage({ type: "FETCH_NEWS", category: cat, force }, res));
      items = (resp && resp.data && resp.data.items) || [];
    }

    list.textContent = "";
    if (!items.length) {
      const em = document.createElement("div");
      em.className = "muted";
      em.textContent = tr("امکان دریافت اخبار وجود ندارد. اتصال اینترنت را بررسی کنید.", "هەواڵەکان وەرنەگیران. هێڵی ئینتەرنێت بپشکنە.", "Could not load news. Please check your connection.");
      list.appendChild(em);
      return;
    }
    items.forEach(it => {
      const a = document.createElement("a");
      a.className = "news-item";
      a.href = it.link;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      const t = document.createElement("div");
      t.className = "news-t";
      t.textContent = it.title;
      const meta = document.createElement("div");
      meta.className = "news-meta";
      const s = document.createElement("span");
      s.textContent = "📡 " + it.source;
      const tm = document.createElement("span");
      tm.textContent = it.ts ? new Date(it.ts).toLocaleTimeString(cfg.lang === "en" ? "en-US" : "fa-IR", { hour: "2-digit", minute: "2-digit" }) : "";
      meta.appendChild(s);
      meta.appendChild(tm);
      a.appendChild(t);
      a.appendChild(meta);
      list.appendChild(a);
    });
  }

  // ===== WEATHER (OPEN-METEO) =====
  async function loadWeather() {
    const tEl = $("wTemp"), dEl = $("wDesc"), iEl = $("wIcon");
    if (!tEl) return;
    const [lat, lon, name] = String(cfg.city || "35.6892,51.3890,تهران").split(",");
    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`;
      const res = await fetch(url);
      const data = await res.json();
      const cw = data && data.current_weather;
      if (!cw) return;
      const temp = Math.round(cw.temperature);
      const code = cw.weathercode;
      const ico = code === 0 ? "☀️" : code <= 3 ? "⛅" : code <= 48 ? "🌫️" : code <= 67 ? "🌧️" : code <= 77 ? "❄️" : "⛈️";
      tEl.textContent = `${fmtDig(temp)}°`;
      iEl.textContent = ico;
      dEl.textContent = `${name} • ${tr("باد", "با", "Wind")}: ${fmtDig(Math.round(cw.windspeed))} km/h`;
    } catch {
      dEl.textContent = tr("حالت آفلاین", "ئۆفلاین", "Offline");
    }
  }

  // ===== POMODORO TIMER =====
  let pomoSecs = 25 * 60;
  let pomoEndMs = 0;
  let pomoTimer = null;

  function updatePomoUI() {
    const disp = $("pomoDisplay"), btn = $("pomoStartBtn"), st = $("pomoStatus");
    if (!disp) return;
    const rem = pomoEndMs > Date.now() ? Math.ceil((pomoEndMs - Date.now()) / 1000) : pomoSecs;
    const m = String(Math.floor(rem / 60)).padStart(2, "0");
    const s = String(rem % 60).padStart(2, "0");
    disp.textContent = fmtDig(`${m}:${s}`);
    if (btn) btn.textContent = pomoEndMs > Date.now() ? tr("⏸ توقف", "⏸ وەستان", "⏸ Pause") : tr("▶ شروع", "▶ دەستپێک", "▶ Start");
    if (st) st.textContent = pomoEndMs > Date.now() ? tr("در حال تمرکز...", "لە تەرکیزدایە...", "Focusing...") : "";
  }

  function startPomoTick() {
    clearInterval(pomoTimer);
    pomoTimer = setInterval(() => {
      if (pomoEndMs && Date.now() >= pomoEndMs) {
        pomoEndMs = 0;
        pomoSecs = 25 * 60;
        clearInterval(pomoTimer);
        storageSet({ sc_pomo_end: 0 });
      }
      updatePomoUI();
    }, 500);
  }

  // ===== NOTES =====
  function renderNotes() {
    const list = $("notesList"), cnt = $("notesCount");
    if (!list) return;
    const k = dayKey(selJ.jy, selJ.jm, selJ.jd);
    const arr = notesMap[k] || [];
    if (cnt) cnt.textContent = fmtDig(arr.length);
    list.textContent = "";
    if (!arr.length) {
      const m = document.createElement("div");
      m.className = "muted";
      m.textContent = tr("یادداشتی برای این روز ثبت نشده.", "هیچ تێبینییەک بۆ ئەم ڕۆژە نییە.", "No notes for this day.");
      list.appendChild(m);
      return;
    }
    arr.forEach((n, idx) => {
      const row = document.createElement("div");
      row.className = "note-row" + (n.done ? " done" : "");
      const left = document.createElement("div");
      left.className = "note-left";
      const chk = document.createElement("span");
      chk.textContent = n.done ? "✅" : "⬜";
      const sp = document.createElement("span");
      sp.textContent = n.text;
      left.appendChild(chk);
      left.appendChild(sp);
      left.addEventListener("click", () => {
        arr[idx].done = !arr[idx].done;
        storageSet({ sc_notes: notesMap });
        renderNotes();
      });

      const del = document.createElement("button");
      del.type = "button";
      del.className = "bm-del";
      del.textContent = "✕";
      del.addEventListener("click", () => {
        arr.splice(idx, 1);
        if (!arr.length) delete notesMap[k];
        storageSet({ sc_notes: notesMap });
        renderNotes();
        renderCalendar();
      });

      row.appendChild(left);
      row.appendChild(del);
      list.appendChild(row);
    });
  }

  // ===== BOOKMARKS (NEWTAB) =====
  function renderBookmarks() {
    const bar = $("bookmarksBar");
    if (!bar) return;
    bar.textContent = "";
    bookmarks.forEach((bm, idx) => {
      const a = document.createElement("a");
      a.className = "bm-chip";
      a.href = bm.url;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      const sp = document.createElement("span");
      sp.textContent = `${bm.ico || "🔗"} ${bm.name}`;
      const del = document.createElement("button");
      del.type = "button";
      del.className = "bm-del";
      del.textContent = "×";
      del.addEventListener("click", ev => {
        ev.preventDefault();
        ev.stopPropagation();
        bookmarks.splice(idx, 1);
        storageSet({ sc_bookmarks: bookmarks });
        renderBookmarks();
      });
      a.appendChild(sp);
      a.appendChild(del);
      bar.appendChild(a);
    });
    const addBtn = document.createElement("button");
    addBtn.type = "button";
    addBtn.className = "btn sm";
    addBtn.textContent = tr("➕ افزودن میانبر", "➕ زیادکردنی کورتەڕێ", "➕ Add Shortcut");
    addBtn.addEventListener("click", () => {
      const name = prompt(tr("نام سایت:", "ناوی ماڵپەڕ:", "Site name:"));
      if (!name) return;
      let url = prompt(tr("آدرس سایت (مثلاً https://google.com):", "بەستەر:", "URL (e.g. https://google.com):"), "https://");
      if (!url) return;
      if (!/^https?:\/\//i.test(url)) url = "https://" + url;
      bookmarks.push({ name: name.trim(), url: url.trim(), ico: "🔗" });
      storageSet({ sc_bookmarks: bookmarks });
      renderBookmarks();
    });
    bar.appendChild(addBtn);
  }

  // ===== DAILY HOROSCOPE =====
  function renderFal() {
    const body = $("falBody"), lbl = $("falDateLbl");
    if (!body) return;
    if (!falData || !falData.langs) {
      body.textContent = tr("آرامش، تمرکز و گام‌های پیوسته کلید موفقیت امروز شماست.", "ئارامی و تەرکیز کلیلی سەرکەوتنی ئەمڕۆتە.", "Calm focus and steady steps are your keys to success today.");
      return;
    }
    if (lbl) lbl.textContent = falData.date || "";
    const langBlock = falData.langs[cfg.lang] || falData.langs.fa;
    const signArr = langBlock && (langBlock["0"] || Object.values(langBlock)[0]);
    const item = Array.isArray(signArr) && signArr[todJ.jd % signArr.length];
    body.textContent = item ? `${item.general} ${item.work || ""}` : "";
  }

  // ===== DATA LOADERS =====
  async function loadBundledData() {
    try {
      const r = await fetch("holidays.json");
      if (r.ok) {
        const d = await r.json();
        if (d && d.emergency) holidaysData.emergency = { ...holidaysData.emergency, ...d.emergency };
        if (d && d.official) holidaysData.official = { ...holidaysData.official, ...d.official };
      }
    } catch {}
    try {
      const r2 = await fetch("daily_fal.json");
      if (r2.ok) falData = await r2.json();
    } catch {}
    renderHero();
    renderCalendar();
    renderFal();
  }

  // ===== EVENT BINDINGS =====
  function bindEvents() {
    $("langSel")?.addEventListener("change", e => {
      cfg.lang = e.target.value;
      cfg.calType = cfg.lang === "ku" ? "kurdish" : (cfg.lang === "en" ? "gregorian" : "jalali");
      syncViewToCalType();
      storageSet({ sc_cfg: cfg });
      applyThemeAndLang();
      if (typeof chrome !== "undefined" && chrome.runtime) chrome.runtime.sendMessage({ type: "UPDATE_ICON" });
    });

    $("calTypeSel")?.addEventListener("change", e => {
      cfg.calType = e.target.value;
      syncViewToCalType();
      storageSet({ sc_cfg: cfg });
      applyThemeAndLang();
      if (typeof chrome !== "undefined" && chrome.runtime) chrome.runtime.sendMessage({ type: "UPDATE_ICON" });
    });

    $("themeBtn")?.addEventListener("click", () => {
      cfg.theme = cfg.theme === "dark" ? "light" : "dark";
      storageSet({ sc_cfg: cfg });
      applyThemeAndLang();
      if (typeof chrome !== "undefined" && chrome.runtime) chrome.runtime.sendMessage({ type: "UPDATE_ICON" });
    });

    $("prevMonBtn")?.addEventListener("click", () => {
      viewM--; if (viewM < 1) { viewM = 12; viewY--; }
      renderCalendar();
    });
    $("nextMonBtn")?.addEventListener("click", () => {
      viewM++; if (viewM > 12) { viewM = 1; viewY++; }
      renderCalendar();
    });
    $("todayBtn")?.addEventListener("click", () => {
      selJ = { ...todJ };
      syncViewToCalType();
      renderCalendar();
      renderNotes();
    });

    $("searchForm")?.addEventListener("submit", e => {
      e.preventDefault();
      const q = ($("searchInput")?.value || "").trim();
      if (!q) return;
      const eng = $("searchEngine")?.value || "google";
      const urls = {
        google: `https://www.google.com/search?q=${encodeURIComponent(q)}`,
        ddg: `https://duckduckgo.com/?q=${encodeURIComponent(q)}`,
        youtube: `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`,
        wiki: `https://${cfg.lang === "en" ? "en" : "fa"}.wikipedia.org/wiki/Special:Search?search=${encodeURIComponent(q)}`,
        github: `https://github.com/search?q=${encodeURIComponent(q)}`
      };
      window.open(urls[eng] || urls.google, "_blank", "noopener");
    });

    document.querySelectorAll("#newsTabs .tab").forEach(btn => {
      btn.addEventListener("click", () => loadNews(btn.dataset.cat, false));
    });
    $("newsRefreshBtn")?.addEventListener("click", () => loadNews(cfg.newsCat || "iran", true));

    $("citySel")?.addEventListener("change", e => {
      cfg.city = e.target.value;
      storageSet({ sc_cfg: cfg });
      loadWeather();
    });

    $("pomoStartBtn")?.addEventListener("click", () => {
      if (pomoEndMs > Date.now()) {
        pomoSecs = Math.max(1, Math.ceil((pomoEndMs - Date.now()) / 1000));
        pomoEndMs = 0;
        clearInterval(pomoTimer);
      } else {
        pomoEndMs = Date.now() + pomoSecs * 1000;
        startPomoTick();
      }
      storageSet({ sc_pomo_end: pomoEndMs });
      if (typeof chrome !== "undefined" && chrome.runtime) chrome.runtime.sendMessage({ type: "POMODORO_SET", endMs: pomoEndMs });
      updatePomoUI();
    });
    $("pomoResetBtn")?.addEventListener("click", () => {
      pomoEndMs = 0;
      pomoSecs = 25 * 60;
      clearInterval(pomoTimer);
      storageSet({ sc_pomo_end: 0 });
      if (typeof chrome !== "undefined" && chrome.runtime) chrome.runtime.sendMessage({ type: "POMODORO_SET", endMs: 0 });
      updatePomoUI();
    });
    document.querySelectorAll(".pomo-preset").forEach(btn => {
      btn.addEventListener("click", () => {
        pomoEndMs = 0;
        pomoSecs = Number(btn.dataset.min || 25) * 60;
        clearInterval(pomoTimer);
        storageSet({ sc_pomo_end: 0 });
        updatePomoUI();
      });
    });

    $("noteForm")?.addEventListener("submit", e => {
      e.preventDefault();
      const inp = $("noteInput");
      const text = (inp?.value || "").trim();
      if (!text) return;
      const k = dayKey(selJ.jy, selJ.jm, selJ.jd);
      if (!notesMap[k]) notesMap[k] = [];
      notesMap[k].push({ text, done: false });
      inp.value = "";
      storageSet({ sc_notes: notesMap });
      renderNotes();
      renderCalendar();
    });

    document.querySelectorAll("#compactNav .tab").forEach(btn => {
      btn.addEventListener("click", () => {
        const target = btn.dataset.pane;
        document.querySelectorAll("#compactNav .tab").forEach(b => b.classList.toggle("act", b === btn));
        document.querySelectorAll(".pane").forEach(p => p.classList.toggle("hidden", p.dataset.pane !== target));
      });
    });
  }

  // ===== INIT =====
  async function init() {
    const saved = await storageGet(["sc_cfg", "sc_notes", "sc_bookmarks", "sc_pomo_end"]);
    if (saved.sc_cfg) cfg = { ...DEFAULT_CFG, ...saved.sc_cfg };
    if (saved.sc_notes) notesMap = saved.sc_notes;
    if (Array.isArray(saved.sc_bookmarks) && saved.sc_bookmarks.length) bookmarks = saved.sc_bookmarks;
    if (saved.sc_pomo_end && saved.sc_pomo_end > Date.now()) {
      pomoEndMs = saved.sc_pomo_end;
      startPomoTick();
    }
    syncViewToCalType();
    bindEvents();
    applyThemeAndLang();
    renderBookmarks();
    loadBundledData();
    loadWeather();
    loadNews(cfg.newsCat || "iran", false);
    setInterval(renderHero, 30000);
  }

  init();
})();
