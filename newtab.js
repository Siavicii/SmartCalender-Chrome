// Smart Cal Chrome Extension — New Tab Dashboard & Pro Studio (v76.0)
// Ultra-lightweight, zero-blur, MV3 CSP compliant.
const STORAGE_KEY = "smartcal_ls_v1";
const LINKS_KEY = "smartcal_nt_links_v1";
const NT_PREFS_KEY = "smartcal_nt_prefs_v2";
const LIVE_TS_KEY = "smartcal_nt_live_ts_v1";
const MKT_PREFS_KEY = "smartcal_mkt_prefs_v72";
const NEWS_CACHE_KEY = "smartcal_nt_news_v2";
const REMOTE_IR_HOL_KEY = "smartcal_remote_ir_hol_v1";
const REMOTE_IR_HOL_TS_KEY = "smartcal_remote_ir_hol_v1_ts";
const CUSTOM_WP_KEY = "smartcal_nt_custom_wp_v1";
let customWpState = { activeId: "", dim: 28, items: [] };
let currentWeatherCodeNt = null;
let currentWeatherIsDayNt = true;
let currentAqiNumNt = null;

const WALLPAPERS = [
  { id: "auto",     name: "✨ هماهنگ با سبک طراحی انتخابی (پیش‌فرض)", prev: "linear-gradient(135deg,#475569,#1E293B)" },
  { id: "aurora",   name: "شفق (Aurora)",  prev: "linear-gradient(135deg,#2563EB,#7C3AED,#059669)" },
  { id: "ocean",    name: "اقیانوس",       prev: "linear-gradient(135deg,#0284C7,#1E40AF)" },
  { id: "sunset",   name: "غروب",          prev: "linear-gradient(135deg,#E11D48,#D97706)" },
  { id: "emerald",  name: "زمردی",         prev: "linear-gradient(135deg,#059669,#0891B2)" },
  { id: "persian",  name: "ایرانی گرم",    prev: "linear-gradient(135deg,#B45309,#1E3A5F)" },
  { id: "midnight", name: "تاریک خالص",    prev: "linear-gradient(135deg,#0F172A,#030712)" }
];

const COLORS = [
  { l: "#1B6EF3", d: "#6EA8FF" },
  { l: "#0D9488", d: "#2DD4BF" },
  { l: "#7C3AED", d: "#A78BFA" },
  { l: "#E11D48", d: "#FB7185" },
  { l: "#D97706", d: "#FBBF24" },
  { l: "#16A34A", d: "#4ADE80" }
];

const UI_STYLES = [
  { id: "ios26",     name: "iOS 26 Liquid Glass",   bg: "linear-gradient(135deg,#DBEAFE,#EDE9FE,#FCE7F3)" },
  { id: "android17", name: "Android 17 Expressive", bg: "linear-gradient(135deg,#E0E7FF,#C7D2FE)" },
  { id: "classic",   name: "کارت مدرن (Classic)",   bg: "linear-gradient(135deg,#EBF0F7,#DCE5F2)" },
  { id: "glass",     name: "شیشه‌ای شفق (Glass)",   bg: "linear-gradient(135deg,#818CF8,#C084FC,#38BDF8)" },
  { id: "minimal",   name: "مینیمال سوئیسی",        bg: "#E4E4E7" },
  { id: "bento",     name: "کپسولی و بنتو",         bg: "linear-gradient(135deg,#E2E8F0,#CBD5E1)" },
  { id: "neumorph",  name: "نئومورفیسم",            bg: "linear-gradient(145deg,#F0F3F9,#D5DAE3)" },
  { id: "cyber",     name: "نئون کهکشانی",          bg: "linear-gradient(135deg,#1E1B4B,#4C1D95,#0E7490)" },
  { id: "persian",   name: "کلاسیک ایرانی",         bg: "linear-gradient(135deg,#F5EFE6,#E2D4BE)" },
  { id: "nordic",    name: "نوردیک یخی",            bg: "linear-gradient(135deg,#E2E8F0,#94A3B8)" },
  { id: "amoled",    name: "مشکی مطلق AMOLED",      bg: "#000000" },
  { id: "matcha",    name: "آرامش طبیعت Matcha",    bg: "linear-gradient(135deg,#D9F99D,#BBF7D0)" },
  { id: "sunset",    name: "غروب آفتاب Sunset",     bg: "linear-gradient(135deg,#FDBA74,#F9A8D4,#C4B5FD)" },
  { id: "paper",     name: "کاغذی / کتابی Paper",   bg: "#F5F3EE" },
  { id: "nowruz",    name: "🌸 نوروز و سال نو",     bg: "linear-gradient(135deg,#6EE7B7,#F9A8D4,#FDE047)" },
  { id: "christmas", name: "🎄 کریسمس",             bg: "linear-gradient(135deg,#EF4444,#16A34A,#E0F2FE)" },
  { id: "yalda",     name: "🍉 شب یلدا (چله)",      bg: "linear-gradient(135deg,#9F1239,#14532D,#F59E0B)" },
  { id: "birthday",  name: "🎂 جشن تولد",           bg: "linear-gradient(135deg,#F59E0B,#EC4899,#8B5CF6)" }
];

const FONT_STACKS = {
  vazirmatn: "'Vazirmatn','Inter','Segoe UI',Tahoma,sans-serif",
  iransans:  "'IRANSans','Inter','Segoe UI',Tahoma,sans-serif",
  estedad:   "'IBM Plex Sans Arabic','Inter','Segoe UI',sans-serif",
  sahel:     "'Sahel','Inter','Segoe UI',sans-serif",
  notosans:  "'Noto Sans Arabic','Inter','Segoe UI',sans-serif",
  notonaskh: "'Noto Naskh Arabic','Inter',Georgia,serif",
  dastkhat:  "'Cairo','Inter','Segoe UI',sans-serif"
};

const SEARCH_ENGINES = [
  {
    id: "google", name: "Google", url: q => `https://www.google.com/search?q=${q}`,
    svg: `<svg viewBox="0 0 24 24" width="16" height="16"><path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.8z"/><path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-3l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.2 0-5.9-2.1-6.8-5H1.2v3.1C3.2 21.3 7.3 24 12 24z"/><path fill="#FBBC05" d="M5.2 14.2c-.2-.7-.4-1.5-.4-2.2s.1-1.5.4-2.2V6.7H1.2C.4 8.3 0 10.1 0 12s.4 3.7 1.2 5.3l4-3.1z"/><path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4C17.9 1.2 15.2 0 12 0 7.3 0 3.2 2.7 1.2 6.7l4 3.1c.9-2.9 3.6-5 6.8-5z"/></svg>`
  },
  {
    id: "youtube", name: "YouTube", url: q => `https://www.youtube.com/results?search_query=${q}`,
    svg: `<svg viewBox="0 0 24 24" width="16" height="16"><rect x="1" y="4" width="22" height="16" rx="4.5" fill="#FF0000"/><polygon points="10,8.5 16.5,12 10,15.5" fill="#FFFFFF"/></svg>`
  },
  {
    id: "github", name: "GitHub", url: q => `https://github.com/search?q=${q}`,
    svg: `<svg viewBox="0 0 24 24" width="16" height="16"><path fill="currentColor" d="M12 .5C5.6.5.5 5.7.5 12.2c0 5.2 3.4 9.6 8 11.1.6.1.8-.3.8-.6v-2.2c-3.3.7-4-1.4-4-1.4-.5-1.4-1.3-1.8-1.3-1.8-1.1-.7.1-.7.1-.7 1.2.1 1.8 1.3 1.8 1.3 1.1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.8-1.6-2.6-.3-5.4-1.3-5.4-5.9 0-1.3.5-2.4 1.2-3.2-.1-.3-.5-1.5.1-3.2 0 0 1-.3 3.3 1.2 1-.3 2-.4 3-.4s2 .1 3 .4c2.3-1.5 3.3-1.2 3.3-1.2.6 1.7.2 2.9.1 3.2.8.8 1.2 1.9 1.2 3.2 0 4.6-2.8 5.6-5.4 5.9.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6 4.7-1.5 8-5.9 8-11.1C23.5 5.7 18.4.5 12 .5z"/></svg>`
  },
  {
    id: "wiki", name: "Wikipedia", url: q => `https://fa.wikipedia.org/w/index.php?search=${q}`,
    svg: `<svg viewBox="0 0 24 24" width="16" height="16"><circle cx="12" cy="12" r="10.5" fill="#64748B"/><text x="12" y="16" font-size="12" font-weight="900" fill="#FFFFFF" text-anchor="middle" font-family="Georgia,serif">W</text></svg>`
  },
  {
    id: "ddg", name: "DuckDuckGo", url: q => `https://duckduckgo.com/?q=${q}`,
    svg: `<svg viewBox="0 0 24 24" width="16" height="16"><circle cx="12" cy="12" r="10.5" fill="#DE5833"/><circle cx="10.5" cy="10" r="4.2" fill="#FFFFFF"/><circle cx="10.8" cy="9.7" r="1.4" fill="#1E293B"/><path d="M13.2 11.5l4.2 1.1-3.8 2.1z" fill="#FACC15"/><path d="M8.5 16.2l3.5-1.8 3.5 1.8-3.5 1.8z" fill="#22C55E"/></svg>`
  }
];

const MKT_CATALOG = [
  { ico: "g18",       sec: "gold", mcat: "metals", enabled: true,  star: false, unit: "toman", fa: "طلای ۱۸ عیار (گرم)",     ku: "زێڕی عەیار ١٨ (گرام)",    en: "18K Gold (gram)" },
  { ico: "emami",     sec: "gold", mcat: "metals", enabled: true,  star: false, unit: "toman", fa: "سکه امامی (تمام)",        ku: "سکەی ئیمامی (تەواو)",     en: "Emami Full Coin" },
  { ico: "usd",       sec: "fx",   mcat: "fx",     enabled: true,  star: false, unit: "toman", fa: "دلار آمریکا (آزاد)",      ku: "دۆلاری ئەمریکی (USD)",    en: "US Dollar (USD)" },
  { ico: "eur",       sec: "fx",   mcat: "fx",     enabled: true,  star: false, unit: "toman", fa: "یورو اروپا (EUR)",        ku: "یۆرۆی ئەورووپا (EUR)",    en: "Euro (EUR)" },
  { ico: "g24",       sec: "gold", mcat: "metals", enabled: false, star: false, unit: "toman", fa: "طلای ۲۴ عیار (گرم)",     ku: "زێڕی عەیار ٢٤ (گرام)",    en: "24K Gold (gram)" },
  { ico: "nim",       sec: "gold", mcat: "metals", enabled: false, star: false, unit: "toman", fa: "نیم‌سکه بهار آزادی",      ku: "نیو سکەی بەهاری ئازادی",  en: "Half Gold Coin" },
  { ico: "rob",       sec: "gold", mcat: "metals", enabled: false, star: false, unit: "toman", fa: "ربع‌سکه بهار آزادی",      ku: "چارەکە سکەی بەهاری ئازادی",en: "Quarter Gold Coin" },
  { ico: "gerami",    sec: "gold", mcat: "metals", enabled: false, star: false, unit: "toman", fa: "سکه گرمی",               ku: "سکەی گرامی",              en: "1g Gold Coin" },
  { ico: "ounce",     sec: "gold", mcat: "metals", enabled: true,  star: false, unit: "usd",   fa: "انس جهانی طلا (XAU)",     ku: "ئۆنسی جیهانیی زێڕ",       en: "Gold Ounce (XAU)" },
  { ico: "silver_g",  sec: "gold", mcat: "metals", enabled: false, star: false, unit: "toman", fa: "نقره ۹۹۹ (گرم)",          ku: "زیوی ٩٩٩ (گرام)",         en: "Fine Silver 999 (g)" },
  { ico: "silver_oz", sec: "gold", mcat: "metals", enabled: false, star: false, unit: "usd",   fa: "انس جهانی نقره (XAG)",    ku: "ئۆنسی زیو (XAG)",         en: "Silver Ounce (XAG)" },
  { ico: "gbp",       sec: "fx",   mcat: "fx",     enabled: false, star: false, unit: "toman", fa: "پوند انگلیس (GBP)",       ku: "پاوەندی بەریتانی (GBP)",  en: "British Pound (GBP)" },
  { ico: "aed",       sec: "fx",   mcat: "fx",     enabled: false, star: false, unit: "toman", fa: "درهم امارات (AED)",       ku: "دیرهەمی ئیمارات (AED)",   en: "UAE Dirham (AED)" },
  { ico: "try",       sec: "fx",   mcat: "fx",     enabled: false, star: false, unit: "toman", fa: "لیر ترکیه (TRY)",         ku: "لیرەی تورکی (TRY)",       en: "Turkish Lira (TRY)" },
  { ico: "cad",       sec: "fx",   mcat: "fx",     enabled: false, star: false, unit: "toman", fa: "دلار کانادا (CAD)",       ku: "دۆلاری کەنەدی (CAD)",     en: "Canadian Dollar (CAD)" },
  { ico: "chf",       sec: "fx",   mcat: "fx",     enabled: false, star: false, unit: "toman", fa: "فرانک سوئیس (CHF)",       ku: "فرانکی سویسرا (CHF)",     en: "Swiss Franc (CHF)" },
  { ico: "aud",       sec: "fx",   mcat: "fx",     enabled: false, star: false, unit: "toman", fa: "دلار استرالیا (AUD)",     ku: "دۆلاری ئوسترالیا (AUD)",  en: "Australian Dollar (AUD)" },
  { ico: "cny",       sec: "fx",   mcat: "fx",     enabled: false, star: false, unit: "toman", fa: "یوان چین (CNY)",          ku: "یوانی چین (CNY)",         en: "Chinese Yuan (CNY)" },
  { ico: "iqd1k",     sec: "fx",   mcat: "fx",     enabled: false, star: false, unit: "toman", fa: "هزار دینار عراق (IQD)",   ku: "هەزار دیناری عێراق",      en: "1,000 Iraqi Dinar" }
];

const QUICK_CITIES = [
  { n: "تهران", lat: 35.6892, lon: 51.3890, p: "تهران" },
  { n: "سنندج (سنە)", lat: 35.3149, lon: 46.9988, p: "کردستان" },
  { n: "مشهد", lat: 36.2605, lon: 59.6168, p: "خراسان رضوی" },
  { n: "اصفهان", lat: 32.6546, lon: 51.6680, p: "اصفهان" },
  { n: "شیراز", lat: 29.5918, lon: 52.5837, p: "فارس" },
  { n: "تبریز", lat: 38.0962, lon: 46.2738, p: "آذربایجان شرقی" },
  { n: "کرج", lat: 35.8400, lon: 50.9391, p: "البرز" },
  { n: "اهواز", lat: 31.3183, lon: 48.6706, p: "خوزستان" },
  { n: "رشت", lat: 37.2808, lon: 49.5832, p: "گیلان" },
  { n: "ارومیه (ورمێ)", lat: 37.5527, lon: 45.0761, p: "آذربایجان غربی" },
  { n: "کرمانشاه (کرماشان)", lat: 34.3142, lon: 47.0650, p: "کرمانشاه" },
  { n: "مهاباد", lat: 36.7631, lon: 45.7222, p: "آذربایجان غربی" },
  { n: "اربیل (هەولێر)", lat: 36.1901, lon: 44.0091, p: "کردستان عراق" },
  { n: "سلیمانیه (سلێمانی)", lat: 35.5613, lon: 45.4304, p: "کردستان عراق" }
];

const CITY_TO_PROVINCE = {
  "تهران": "تهران", "ری": "تهران", "شمیرانات": "تهران", "کرج": "البرز",
  "سنندج": "کردستان", "سقز": "کردستان", "مریوان": "کردستان", "بانه": "کردستان", "قروه": "کردستان", "بیجار": "کردستان",
  "ارومیه": "آذربایجان غربی", "مهاباد": "آذربایجان غربی", "بوکان": "آذربایجان غربی", "خوی": "آذربایجان غربی",
  "تبریز": "آذربایجان شرقی", "مراغه": "آذربایجان شرقی",
  "مشهد": "خراسان رضوی", "نیشابور": "خراسان رضوی",
  "اصفهان": "اصفهان", "کاشان": "اصفهان",
  "شیراز": "فارس", "مرودشت": "فارس",
  "اهواز": "خوزستان", "آبادان": "خوزستان", "خرمشهر": "خوزستان",
  "رشت": "گیلان", "انزلی": "گیلان", "ساری": "مازندران", "بابل": "مازندران", "گرگان": "گلستان",
  "کرمانشاه": "کرمانشاه", "ایلام": "ایلام", "همدان": "همدان", "اراک": "مرکزی", "قم": "قم",
  "قزوین": "قزوین", "زنجان": "زنجان", "اردبیل": "اردبیل", "یزد": "یزد", "کرمان": "کرمان",
  "بندرعباس": "هرمزگان", "بوشهر": "بوشهر", "زاهدان": "سیستان و بلوچستان", "خرم‌آباد": "لرستان",
  "شهرکرد": "چهارمحال و بختیاری", "یاسوج": "کهگیلویه و بویراحمد", "سمنان": "سمنان", "بجنورد": "خراسان شمالی", "بیرجند": "خراسان جنوبی"
};

const CARD_META = {
  cal:     { fa: "📅 تقویم ماهانه و مناسبت‌ها", ku: "📅 ڕۆژژمێری مانگانە", en: "📅 Monthly Calendar" },
  notes:   { fa: "📝 یادداشت‌ها و کارها",       ku: "📝 تێبینییەکان و ئەرکەکان", en: "📝 Smart Notes Studio" },
  market:  { fa: "💰 نرخ لحظه‌ای طلا و ارز",    ku: "💰 نرخی زێڕ و دراو", en: "💰 Live Gold & FX" },
  news:    { fa: "📰 اخبار روز",                ku: "📰 هەواڵەکانی ڕۆژ",   en: "📰 Daily News" },
  fal:     { fa: "🔮 طالع‌بینی و فال روزانه",    ku: "🔮 بورج و فاڵی ڕۆژانە", en: "🔮 Daily Horoscope & Omen" }
};

const FA_MONTHS = ["فروردین","اردیبهشت","خرداد","تیر","مرداد","شهریور","مهر","آبان","آذر","دی","بهمن","اسفند"];
const KU_MONTHS = ["خاکەلێوە","گوڵان","جۆزەردان","پووشپەڕ","گەلاوێژ","خەرمانان","ڕەزبەر","گەڵاڕێزان","سەرماوەز","بەفرانبار","ڕێبەندان","ڕەشەمە"];
const EN_MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const WD_FA = ["شنبه","یک‌شنبه","دوشنبه","سه‌شنبه","چهارشنبه","پنج‌شنبه","جمعه"];
const WD_KU = ["شەممە","یەکشەممە","دووشەممە","سێشەممە","چوارشەممە","پێنجشەممە","هەینی"];
const WD_EN = ["Saturday","Sunday","Monday","Tuesday","Wednesday","Thursday","Friday"];
const WD_SHORT_FA = ["ش","ی","د","س","چ","پ","ج"];
const WD_SHORT_KU = ["ش","ی","د","س","چ","پ","هـ"];
const WD_SHORT_EN = ["Sa","Su","Mo","Tu","We","Th","Fr"];

const FIXED_IR_EV = {
  "1-1": [["جشن نوروز (تعطیل رسمی)", 1]], "1-2": [["عید نوروز (تعطیل رسمی)", 1]],
  "1-3": [["عید نوروز (تعطیل رسمی)", 1]], "1-4": [["عید نوروز (تعطیل رسمی)", 1]],
  "1-12": [["روز جمهوری اسلامی ایران (تعطیل رسمی)", 1]],
  "1-13": [["روز طبیعت / سیزده‌بدر (تعطیل رسمی)", 1]],
  "3-14": [["رحلت امام خمینی (ره) (تعطیل رسمی)", 1]],
  "3-15": [["قیام ۱۵ خرداد (تعطیل رسمی)", 1]],
  "9-30": [["شب یلدا (چله)", 0]],
  "11-22": [["پیروزی انقلاب اسلامی (تعطیل رسمی)", 1]],
  "12-29": [["روز ملی شدن صنعت نفت (تعطیل رسمی)", 1]]
};

const DEFAULT_LINKS = [
  { name: "Gmail", url: "https://mail.google.com", icon: "✉️" },
  { name: "GitHub", url: "https://github.com", icon: "🐙" },
  { name: "YouTube", url: "https://www.youtube.com", icon: "▶️" },
  { name: "Translate", url: "https://translate.google.com", icon: "🌐" },
  { name: "TGJU", url: "https://www.tgju.org", icon: "🪙" }
];

const DEFAULT_CFG = {
  theme: "auto", color: 0, ui: "ios26", font: "vazirmatn", fontScale: 100,
  calType: "jalali", lang: "fa", city: "35.6892,51.3890,تهران",
  firstDay: 0, weekends: [6], showG: true, showW: true,
  systemSync: false, autoAtm: false, autoFestive: true, autoSyncCalLang: true
};

const DEFAULT_NT_PREFS = {
  wp: "auto",
  pageLayout: "balanced",
  clockPos: "center",
  searchEngine: "google",
  showClockWeather: true,
  showSec: false,
  sections: { search: true, links: true },
  cardOrder: ["cal", "notes", "market", "news", "fal"],
  cardsEnabled: { cal: true, notes: true, market: true, news: true, fal: true }
};

// Accurate Birashk Jalali <-> Gregorian math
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
const isLeap = y => jalCal(y).leap === 0;
const mLen = (y, m) => m <= 6 ? 31 : (m <= 11 ? 30 : (isLeap(y) ? 30 : 29));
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
function j2d(jy, jm, jd) { const r = jalCal(jy); return g2d(r.gy, 3, r.march) + (jm - 1) * 31 - div(jm, 7) * (jm - 7) + jd - 1; }
function d2j(jdn) {
  let gy = d2g(jdn).gy, jy = gy - 621, r = jalCal(jy), k = jdn - g2d(gy, 3, r.march);
  if (k >= 0) { if (k <= 185) return { jy, jm: 1 + div(k, 31), jd: mod(k, 31) + 1 }; k -= 186; }
  else { jy--; k += 179; if (r.leap === 1) k++; }
  return { jy, jm: 7 + div(k, 30), jd: mod(k, 30) + 1 };
}
const toG = (y, m, d) => d2g(j2d(y, m, d));
const toJ = (y, m, d) => d2j(g2d(y, m, d));
const satWDay = (jy, jm, jd) => { const g = toG(jy, jm, jd); return (new Date(g.gy, g.gm - 1, g.gd).getDay() + 1) % 7; };

// State
let storeMap = {};
let cfg = { ...DEFAULT_CFG };
let ntPrefs = structuredClone(DEFAULT_NT_PREFS);
let notes = {};
let holidaysData = {};
let links = [...DEFAULT_LINKS];
let currentNoteFilter = "selday";
let currentMktCat = "all";
let currentNewsCat = "top";
let newsCacheMap = {};
let editingNoteRef = null;

let drawerBuilt = false;
let clockTimer = null;
let selfWriteDepth = 0;
let lastHeroDateSig = "";
let lastClockMinSig = "";

const nowInit = new Date();
let tod = toJ(nowInit.getFullYear(), nowInit.getMonth() + 1, nowInit.getDate());
let sel = { ...tod };
let vy = tod.jy;
let vm = tod.jm;

function safeJson(raw, fb) { try { return raw ? JSON.parse(raw) : fb; } catch { return fb; } }
function tr(faT, kuT, enT) { return cfg.lang === "en" ? enT : (cfg.lang === "ku" ? kuT : faT); }
function fa(v) { return cfg.lang === "en" ? String(v) : String(v).replace(/\d/g, d => "۰۱۲۳۴۵۶۷۸۹"[d]); }
function fmtToman(n) { return fa(Math.round(Number(n) || 0).toLocaleString("en-US")); }
function escText(s) {
  return String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c]));
}

function normalizeNtPrefs(raw) {
  const src = (raw && typeof raw === "object") ? raw : {};
  const validIds = ["cal", "notes", "market", "news", "fal"];
  const rawOrder = Array.isArray(src.cardOrder) ? src.cardOrder.filter(id => validIds.includes(id)) : [];
  validIds.forEach(id => { if (!rawOrder.includes(id)) rawOrder.push(id); });
  const validLayouts = ["balanced", "wide4", "sidebar", "compact"];
  const validClock = ["center", "top-right", "top-left", "inline-bar", "hidden"];
  let cPos = validClock.includes(src.clockPos) ? src.clockPos : "center";
  if (src.sections && src.sections.clock === false && !src.clockPos) cPos = "hidden";
  return {
    wp: (src.wp === "custom" || WALLPAPERS.some(w => w.id === src.wp)) ? src.wp : "auto",
    pageLayout: validLayouts.includes(src.pageLayout) ? src.pageLayout : "balanced",
    clockPos: cPos,
    searchEngine: SEARCH_ENGINES.some(e => e.id === src.searchEngine) ? src.searchEngine : "google",
    showClockWeather: src.showClockWeather !== false,
    showSec: src.showSec === true,
    sections: {
      search: src.sections?.search !== false,
      links: src.sections?.links !== false
    },
    cardOrder: rawOrder,
    cardsEnabled: {
      cal: src.cardsEnabled?.cal !== false,
      notes: src.cardsEnabled?.notes !== false,
      market: src.cardsEnabled?.market !== false,
      news: src.cardsEnabled?.news !== false,
      fal: src.cardsEnabled?.fal !== false
    }
  };
}

function getEffectiveDark() {
  const sysDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  const uiKey = cfg.ui || "ios26";
  if (uiKey === "cyber" || uiKey === "amoled" || uiKey === "yalda") return true;
  return (cfg.theme === "dark") || ((cfg.theme === "auto" || !cfg.theme) && sysDark);
}

function getAutoFestiveUi() {
  if (cfg.autoFestive === false) return null;
  // Birthday first, same priority as shared core festive-theme.js
  // (the newtab fork previously had no birthday detection at all).
  try {
    const birth = safeJson(storeMap["cal_birth_v1"], null);
    if (birth && Number(birth.m) === tod.jm && Number(birth.d) === tod.jd) return "birthday";
  } catch (e) {}
  if ((tod.jm === 12 && tod.jd >= 29) || (tod.jm === 1 && tod.jd <= 13)) return "nowruz";
  if (tod.jm === 9 && (tod.jd === 29 || tod.jd === 30)) return "yalda";
  const g = toG(tod.jy, tod.jm, tod.jd);
  if ((g.gm === 12 && g.gd >= 24) || (g.gm === 1 && g.gd <= 2)) return "christmas";
  return null;
}

function getNtSeasonMeta(jm) {
  if (jm <= 3) return { id: "spring", name: tr("بهار 🌸", "بەهار 🌸", "Spring 🌸"), colorIdx: 1 };
  if (jm <= 6) return { id: "summer", name: tr("تابستان ☀️", "هاوین ☀️", "Summer ☀️"), colorIdx: 4 };
  if (jm <= 9) return { id: "autumn", name: tr("پاییز 🍂", "پاییز 🍂", "Autumn 🍂"), colorIdx: 3 };
  return { id: "winter", name: tr("زمستان ❄️", "زستان ❄️", "Winter ❄️"), colorIdx: 0 };
}

function resolveNtAtmosphereState() {
  const season = getNtSeasonMeta(tod.jm);
  const heavyHaze = (currentAqiNumNt !== null && isFinite(currentAqiNumNt) && currentAqiNumNt >= 151);
  let atmClass = "atm-" + season.id;
  let sceneKey = season.id;
  let weatherLabel = "";
  let fxLabel = "";
  let colorIdx = season.colorIdx;

  if (currentWeatherCodeNt !== null && isFinite(Number(currentWeatherCodeNt))) {
    const wc = Number(currentWeatherCodeNt);
    if (wc >= 95) {
      atmClass = "atm-storm"; sceneKey = "storm"; colorIdx = 2;
      weatherLabel = tr(" • طوفان و رعدوبرق ⛈️", " • ڕەشەبا و هەورەتریشقە ⛈️", " • Thunderstorm ⛈️");
      fxLabel = tr(" • افکت باران و صاعقه", " • کاریگەری باران و بروسکە", " • Storm & lightning FX");
    } else if ((wc >= 51 && wc <= 67) || (wc >= 80 && wc <= 82)) {
      atmClass = "atm-rain"; sceneKey = "rain"; colorIdx = 0;
      weatherLabel = tr(" • هوای بارانی 🌧️", " • کەشی باراناوی 🌧️", " • Rainy 🌧️");
      fxLabel = tr(" • افکت بارش باران", " • کاریگەری باران", " • Live rain FX");
    } else if ((wc >= 71 && wc <= 77) || wc === 85 || wc === 86) {
      atmClass = "atm-snow"; sceneKey = "snow"; colorIdx = 2;
      weatherLabel = tr(" • هوای برفی ❄️", " • کەشی بەفراوی ❄️", " • Snowy ❄️");
      fxLabel = tr(" • افکت بارش برف", " • کاریگەری بەفر", " • Snowfall FX");
    } else if (wc === 45 || wc === 48 || heavyHaze) {
      atmClass = "atm-fog"; sceneKey = "fog"; colorIdx = 3;
      weatherLabel = heavyHaze && wc !== 45 && wc !== 48
        ? tr(" • غبار و آلودگی هوا 🌫️", " • تەم و پیسی هەوا 🌫️", " • Haze / High AQI 🌫️")
        : tr(" • هوای مه‌آلود 🌫️", " • تەماوی 🌫️", " • Foggy 🌫️");
      fxLabel = tr(" • افکت مه متحرک", " • کاریگەری تەم", " • Drifting mist FX");
    } else if (wc === 0) {
      if (currentWeatherIsDayNt) {
        atmClass = "atm-clear"; sceneKey = "clear"; colorIdx = 4;
        weatherLabel = tr(" • آفتابی صاف ☀️", " • هەتاوی ☀️", " • Sunny ☀️");
        fxLabel = tr(" • پرتو آفتاب", " • تیشکی خۆر", " • Sunbeam glow");
      } else {
        atmClass = "atm-night-clear"; sceneKey = "night-clear"; colorIdx = 2;
        weatherLabel = tr(" • شب صاف 🌙", " • شەوی ساف 🌙", " • Clear Night 🌙");
        fxLabel = tr(" • آسمان پرستاره", " • ئاسمانی پڕ ئەستێرە", " • Starry night FX");
      }
    } else {
      atmClass = "atm-cloudy"; sceneKey = "cloudy"; colorIdx = season.colorIdx;
      weatherLabel = currentWeatherIsDayNt
        ? tr(" • ابری / نیمه‌ابری ⛅", " • هەوری ⛅", " • Cloudy ⛅")
        : tr(" • نیمه‌ابری (شب) ☁️", " • هەوری (شەو) ☁️", " • Cloudy Night ☁️");
      fxLabel = tr(" • افکت ابرهای متحرک", " • کاریگەری هەوری جووڵاو", " • Drifting clouds FX");
    }
  } else {
    fxLabel = tr(" • افکت زنده فصل", " • کاریگەری وەرز", " • Seasonal ambient FX");
  }
  return { season, atmClass, sceneKey, weatherLabel, fxLabel, colorIdx };
}

function getEffectiveColorIndex() {
  if (cfg.autoAtm) {
    return resolveNtAtmosphereState().colorIdx;
  }
  return Number(cfg.color) || 0;
}

function buildNtWeatherAtmLayer(sceneKey, seasonId) {
  const layer = document.getElementById("ntWeatherAtmLayer");
  if (!layer) return;
  if (!sceneKey) {
    layer.classList.remove("show");
    layer.removeAttribute("data-scene");
    layer.innerHTML = "";
    return;
  }
  const fullSig = `${sceneKey}:${seasonId}`;
  if (layer.getAttribute("data-scene") === fullSig) {
    layer.classList.add("show");
    return;
  }
  layer.setAttribute("data-scene", fullSig);

  const seasonalGlyphs = {
    spring: ["🌸", "🌿", "✨"],
    summer: ["✨", "☀️"],
    autumn: ["🍂", "🍁"],
    winter: ["❄️", "✦"]
  };

  let html = "";
  if (sceneKey === "storm" || sceneKey === "rain") {
    const dropCount = sceneKey === "storm" ? 26 : 20;
    for (let i = 0; i < dropCount; i++) {
      const left = ((i * 19 + 4) % 98);
      const h = (sceneKey === "storm" ? 28 : 20) + (i % 4) * 6;
      const dur = (sceneKey === "storm" ? 0.72 : 1.05) + (i % 5) * 0.16;
      const delay = -(i * 0.21);
      html += `<span class="nt-atm-raindrop" style="left:${left}%;height:${h}px;animation-duration:${dur.toFixed(2)}s;animation-delay:${delay.toFixed(2)}s"></span>`;
    }
    if (sceneKey === "storm") html += `<span class="nt-atm-flash"></span>`;
  } else if (sceneKey === "snow") {
    for (let i = 0; i < 22; i++) {
      const left = ((i * 17 + 3) % 96);
      const sz = 4 + (i % 4) * 2.4;
      const dur = 6.8 + (i % 5) * 1.7;
      const delay = -(i * 0.85);
      html += `<span class="nt-atm-snowflake" style="left:${left}%;width:${sz}px;height:${sz}px;animation-duration:${dur.toFixed(1)}s;animation-delay:${delay.toFixed(1)}s"></span>`;
    }
  } else if (sceneKey === "fog") {
    for (let i = 0; i < 4; i++) {
      const top = 4 + i * 16;
      const h = 84 + (i % 2) * 44;
      const dur = 11 + i * 3.2;
      const delay = -(i * 2.4);
      html += `<span class="nt-atm-fog-band" style="top:${top}%;height:${h}px;animation-duration:${dur.toFixed(1)}s;animation-delay:${delay.toFixed(1)}s"></span>`;
    }
  } else if (sceneKey === "cloudy") {
    for (let i = 0; i < 6; i++) {
      const top = 2 + i * 8;
      const w = 180 + (i % 3) * 90;
      const h = 48 + (i % 2) * 26;
      const dur = 24 + (i % 4) * 8;
      const delay = -(i * 4.8);
      html += `<span class="nt-atm-cloud" style="top:${top}%;width:${w}px;height:${h}px;animation-duration:${dur}s;animation-delay:${delay.toFixed(1)}s"></span>`;
    }
    const sg = seasonalGlyphs[seasonId] || [];
    for (let i = 0; i < 5; i++) {
      const g = sg[i % sg.length];
      if (!g) continue;
      const left = 10 + i * 20;
      const dur = 13 + (i % 3) * 3;
      const delay = -(i * 2.6);
      html += `<span class="nt-atm-season-p" style="left:${left}%;font-size:14px;animation-duration:${dur}s;animation-delay:${delay.toFixed(1)}s">${g}</span>`;
    }
  } else if (sceneKey === "night-clear") {
    for (let i = 0; i < 24; i++) {
      const left = ((i * 23 + 5) % 95) + 2;
      const top = ((i * 13 + 3) % 38) + 2;
      const sz = 2.2 + (i % 3) * 1.4;
      const dur = 2.2 + (i % 4) * 0.8;
      const delay = -(i * 0.42);
      html += `<span class="nt-atm-star" style="left:${left}%;top:${top}%;width:${sz}px;height:${sz}px;animation-duration:${dur.toFixed(1)}s;animation-delay:${delay.toFixed(1)}s"></span>`;
    }
  } else if (sceneKey === "clear") {
    html += `<span class="nt-atm-sunbeam"></span>`;
    const sg = seasonalGlyphs[seasonId] || [];
    for (let i = 0; i < 6; i++) {
      const g = sg[i % sg.length];
      if (!g) continue;
      const left = 8 + i * 16;
      const dur = 11 + (i % 3) * 2.8;
      const delay = -(i * 2.0);
      html += `<span class="nt-atm-season-p" style="left:${left}%;font-size:14px;animation-duration:${dur}s;animation-delay:${delay.toFixed(1)}s">${g}</span>`;
    }
  } else {
    const sg = seasonalGlyphs[seasonId] || ["✨"];
    if (seasonId === "summer") html += `<span class="nt-atm-sunbeam"></span>`;
    for (let i = 0; i < 10; i++) {
      const g = sg[i % sg.length];
      const left = (i * 10 + 4) % 95;
      const dur = 10 + (i % 4) * 2.5;
      const delay = -(i * 1.5);
      const sz = 12 + (i % 3) * 3;
      html += `<span class="nt-atm-season-p" style="left:${left}%;font-size:${sz}px;animation-duration:${dur}s;animation-delay:${delay.toFixed(1)}s">${g}</span>`;
    }
  }

  layer.innerHTML = html;
  layer.classList.add("show");
}

function applyNtAtmosphereSync() {
  const body = document.body;
  body.classList.remove("atm-spring", "atm-summer", "atm-autumn", "atm-winter", "atm-rain", "atm-storm", "atm-snow", "atm-clear", "atm-night-clear", "atm-cloudy", "atm-fog");
  const stEl = document.getElementById("ntAtmStatusText");
  const titleEl = document.getElementById("ntAtmTitle");
  if (titleEl) {
    titleEl.textContent = tr("🌦️ تطبیق هوشمند با آب‌وهوا و فصل", "🌦️ گونجاندنی زیرەک لەگەڵ کەشوهەوا و وەرز", "🌦️ Live Weather & Season Sync");
  }
  if (!cfg.autoAtm) {
    buildNtWeatherAtmLayer("", "spring");
    if (stEl) {
      stEl.textContent = tr(
        "تنظیم خودکار رنگ، پس‌زمینه و افکت‌های زنده جوی (باران، برف، ابر، مه، شب پرستاره) مطابق هوای فعلی",
        "ڕێکخستنی خۆکاری ڕەنگ و کاریگەری کەشوهەوا و وەرز",
        "Auto-sync colors, backdrop & live weather effects (rain, snow, clouds, mist, starry night)"
      );
    }
    return;
  }

  const atm = resolveNtAtmosphereState();
  body.classList.add(atm.atmClass);
  buildNtWeatherAtmLayer(atm.sceneKey, atm.season.id);

  const isDark = getEffectiveDark();
  const colObj = COLORS[atm.colorIdx] || COLORS[0];
  const pri = isDark ? colObj.d : colObj.l;
  if (!getAutoFestiveUi()) {
    document.documentElement.style.setProperty("--pri", pri);
    document.documentElement.style.setProperty("--pri-soft", pri + "2e");
  }

  if (stEl) {
    stEl.textContent = `${tr("فعال: فصل", "چالاک: وەرزی", "Active:")} ${atm.season.name}${atm.weatherLabel}${atm.fxLabel}`;
  }
}

function normalizeCustomWpState(raw) {
  const src = (raw && typeof raw === "object") ? raw : {};
  const items = Array.isArray(src.items)
    ? src.items.filter(it => it && typeof it.id === "string" && typeof it.dataUrl === "string" && it.dataUrl.startsWith("data:image/")).slice(0, 6)
    : [];
  const activeId = items.some(it => it.id === src.activeId) ? src.activeId : (items[0] ? items[0].id : "");
  const dim = Math.max(0, Math.min(75, Number.isFinite(Number(src.dim)) ? Number(src.dim) : 28));
  return { activeId, dim, items };
}

async function persistCustomWpState() {
  selfWriteDepth++;
  try {
    await chrome.storage.local.set({ [CUSTOM_WP_KEY]: customWpState });
  } finally {
    setTimeout(() => { selfWriteDepth = Math.max(0, selfWriteDepth - 1); }, 80);
  }
}

function applyCustomWallpaperLayer() {
  const bgEl = document.getElementById("ntCustomWpBg");
  const activeItem = (ntPrefs.wp === "custom")
    ? (customWpState.items.find(it => it.id === customWpState.activeId) || customWpState.items[0] || null)
    : null;
  if (bgEl && activeItem) {
    const dimPct = Math.max(0, Math.min(75, Number(customWpState.dim ?? 28)));
    bgEl.style.backgroundImage = `url("${activeItem.dataUrl}")`;
    bgEl.style.setProperty("--nt-wp-dim", (dimPct / 100).toFixed(2));
    document.body.classList.add("has-custom-wp");
  } else {
    if (bgEl) bgEl.style.backgroundImage = "";
    document.body.classList.remove("has-custom-wp");
  }
}

function compressWallpaperFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("read_error"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("img_error"));
      img.onload = () => {
        const maxW = 1920, maxH = 1200;
        let w = img.naturalWidth || img.width || 1280;
        let h = img.naturalHeight || img.height || 720;
        const ratio = Math.min(1, maxW / w, maxH / h);
        w = Math.max(1, Math.round(w * ratio));
        h = Math.max(1, Math.round(h * ratio));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, w, h);
        let dataUrl = canvas.toDataURL("image/jpeg", 0.84);
        if (dataUrl.length > 900000) dataUrl = canvas.toDataURL("image/jpeg", 0.72);
        resolve(dataUrl);
      };
      img.src = String(reader.result || "");
    };
    reader.readAsDataURL(file);
  });
}

function renderCustomWallpaperGallery() {
  const grid = document.getElementById("ntCustomWpGrid");
  const clearBtn = document.getElementById("btnNtClearCustomWps");
  const dimRow = document.getElementById("ntWpDimRow");
  const dimRange = document.getElementById("ntWpDimRange");
  const dimVal = document.getElementById("ntWpDimVal");
  const uploadBtn = document.getElementById("btnNtUploadWp");
  const dimLbl = document.getElementById("ntWpDimLbl");
  if (uploadBtn) uploadBtn.textContent = tr("➕ انتخاب تصویر دلخواه از سیستم", "➕ هەڵبژاردنی وێنەی دڵخواز", "➕ Choose Custom Photo(s)");
  if (clearBtn) clearBtn.textContent = tr("🗑️ پاکسازی", "🗑️ سڕینەوە", "🗑️ Clear");
  if (dimLbl) dimLbl.textContent = tr("🌑 تیرگی روی تصویر (خوانایی بهتر متن)", "🌑 تاریکیی وێنە", "🌑 Overlay Dimming (Readability)");
  if (!grid) return;

  grid.innerHTML = "";
  const items = customWpState.items || [];
  if (clearBtn) clearBtn.style.display = items.length ? "inline-flex" : "none";

  items.forEach(item => {
    const thumb = document.createElement("div");
    thumb.className = "nt-cwp-thumb" + (ntPrefs.wp === "custom" && customWpState.activeId === item.id ? " act" : "");
    thumb.style.backgroundImage = `url("${item.dataUrl}")`;
    thumb.title = item.name || tr("تصویر شخصی", "وێنەی کەسی", "Custom photo");
    thumb.setAttribute("role", "button");
    thumb.tabIndex = 0;

    const selectPhoto = async () => {
      customWpState.activeId = item.id;
      ntPrefs.wp = "custom";
      await Promise.all([persistCustomWpState(), persistNtPrefs()]);
      applyThemeAndLang();
    };
    thumb.addEventListener("click", selectPhoto);
    thumb.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); selectPhoto(); }
    });

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "nt-cwp-del";
    delBtn.textContent = "✕";
    delBtn.title = tr("حذف تصویر", "سڕینەوە", "Remove photo");
    delBtn.addEventListener("click", async (ev) => {
      ev.stopPropagation();
      customWpState.items = customWpState.items.filter(x => x.id !== item.id);
      if (customWpState.activeId === item.id) {
        customWpState.activeId = customWpState.items[0] ? customWpState.items[0].id : "";
      }
      if (!customWpState.items.length && ntPrefs.wp === "custom") {
        ntPrefs.wp = "auto";
      }
      await Promise.all([persistCustomWpState(), persistNtPrefs()]);
      applyThemeAndLang();
    });
    thumb.appendChild(delBtn);
    grid.appendChild(thumb);
  });

  const isCustomActive = ntPrefs.wp === "custom" && items.length > 0;
  if (dimRow) dimRow.style.display = isCustomActive ? "flex" : "none";
  if (dimRange) dimRange.value = String(customWpState.dim ?? 28);
  if (dimVal) dimVal.textContent = cfg.lang === "en" ? `${customWpState.dim ?? 28}%` : `${fa(customWpState.dim ?? 28)}٪`;
}

async function persistStoreKey(k, valObj, refreshIcon = false) {
  selfWriteDepth++;
  storeMap[k] = JSON.stringify(valObj);
  try {
    await chrome.storage.local.set({ [STORAGE_KEY]: { ...storeMap } });
  } finally {
    setTimeout(() => { selfWriteDepth = Math.max(0, selfWriteDepth - 1); }, 80);
  }
  if (refreshIcon) chrome.runtime.sendMessage({ type: "sc:refreshIcon" }).catch(() => {});
}

async function persistNtPrefs() {
  selfWriteDepth++;
  try {
    await chrome.storage.local.set({ [NT_PREFS_KEY]: ntPrefs });
  } finally {
    setTimeout(() => { selfWriteDepth = Math.max(0, selfWriteDepth - 1); }, 80);
  }
}

// ============================================================
// SEARCH ENGINE ICON PICKER (Crisp inline SVG brand logos)
// ============================================================
function renderSearchEnginePicker() {
  const cur = SEARCH_ENGINES.find(e => e.id === ntPrefs.searchEngine) || SEARCH_ENGINES[0];
  document.getElementById("ntEngCurIco").innerHTML = cur.svg;
  document.getElementById("ntEngCurName").textContent = cur.name;

  const menu = document.getElementById("ntEngMenu");
  menu.innerHTML = "";
  SEARCH_ENGINES.forEach(eng => {
    const opt = document.createElement("button");
    opt.type = "button";
    opt.role = "option";
    opt.className = "nt-eng-opt" + (eng.id === cur.id ? " act" : "");
    opt.innerHTML = `<span class="nt-eng-ico">${eng.svg}</span><span>${escText(eng.name)}</span>`;
    opt.addEventListener("click", async () => {
      ntPrefs.searchEngine = eng.id;
      await persistNtPrefs();
      closeEngineMenu();
      renderSearchEnginePicker();
      document.getElementById("ntSearchInp").focus();
    });
    menu.appendChild(opt);
  });
}

function closeEngineMenu() {
  const menu = document.getElementById("ntEngMenu");
  const btn = document.getElementById("ntEngBtn");
  if (menu) { menu.classList.remove("open"); menu.inert = true; }
  if (btn) btn.setAttribute("aria-expanded", "false");
}

function toggleEngineMenu() {
  const menu = document.getElementById("ntEngMenu");
  const btn = document.getElementById("ntEngBtn");
  const willOpen = !menu.classList.contains("open");
  menu.inert = !willOpen;
  menu.classList.toggle("open", willOpen);
  btn.setAttribute("aria-expanded", String(willOpen));
}

// ============================================================
// LAYOUT, CLOCK PLACEMENT & CARD VISIBILITY
// ============================================================
function applyCardLayout() {
  document.body.setAttribute("data-layout", ntPrefs.pageLayout || "balanced");
  document.body.setAttribute("data-clock-pos", ntPrefs.clockPos || "center");

  const showClockInHero = (ntPrefs.clockPos !== "hidden" && ntPrefs.clockPos !== "inline-bar");
  const showClockBlock = showClockInHero || !!ntPrefs.showClockWeather;
  document.getElementById("ntSecClock").style.display = showClockBlock ? "flex" : "none";
  document.getElementById("ntSearchForm").style.display = ntPrefs.sections.search ? "flex" : "none";
  document.getElementById("ntLinksBar").style.display = ntPrefs.sections.links ? "flex" : "none";
  const showSearchCol = ntPrefs.sections.search || ntPrefs.sections.links;
  document.getElementById("ntHeroSearchCol").style.display = showSearchCol ? "flex" : "none";
  document.getElementById("ntHeroSec").style.display = (showClockBlock || showSearchCol) ? "flex" : "none";

  const grid = document.getElementById("ntBentoGrid");
  const visibleEls = [];
  ntPrefs.cardOrder.forEach(id => {
    const el = document.getElementById("ntCard-" + id);
    if (!el) return;
    const enabled = ntPrefs.cardsEnabled[id] !== false;
    el.classList.toggle("is-hidden", !enabled);
    el.classList.remove("nt-span-half", "nt-span-full");
    if (enabled) visibleEls.push(el);
    grid.appendChild(el);
  });
  grid.classList.remove("cols-1", "cols-2", "cols-3", "cols-4", "cols-5");
  const visibleCount = visibleEls.length;
  if (visibleCount > 0) {
    grid.style.display = "grid";
    grid.classList.add("cols-" + Math.min(5, visibleCount));
    if (visibleCount === 5) {
      // In balanced layout, bottom 2 cards each take half width; in wide4 layout, 5th card spans full width
      visibleEls[3].classList.add("nt-span-half");
      visibleEls[4].classList.add("nt-span-half", "nt-span-full");
    } else if (visibleCount === 4 && (ntPrefs.pageLayout || "balanced") === "balanced") {
      visibleEls[3].classList.add("nt-span-full");
    }
  } else {
    grid.style.display = "none";
  }

  document.getElementById("ntSec").style.display = ntPrefs.showSec ? "inline" : "none";
  const cwWrap = document.getElementById("ntCwWrap");
  if (cwWrap) {
    cwWrap.classList.toggle("is-hidden", !ntPrefs.showClockWeather);
    if (!ntPrefs.showClockWeather) closeClockWeatherPopover();
  }
}

function applyThemeAndLang() {
  const isDark = getEffectiveDark();
  const effectiveUi = getAutoFestiveUi() || cfg.ui || "ios26";
  document.documentElement.setAttribute("data-theme", isDark ? "dark" : "light");
  document.documentElement.setAttribute("data-ui", effectiveUi);
  document.documentElement.dir = cfg.lang === "en" ? "ltr" : "rtl";
  document.documentElement.lang = cfg.lang || "fa";

  const colObj = COLORS[getEffectiveColorIndex()] || COLORS[0];
  const pri = isDark ? colObj.d : colObj.l;
  if (getAutoFestiveUi()) {
    // Festive theme owns the accent (same rule as shared app.js applyCfg):
    // an inline --pri would mute the occasion colours in the new tab.
    document.documentElement.style.removeProperty("--pri");
    document.documentElement.style.removeProperty("--pri-soft");
  } else {
    document.documentElement.style.setProperty("--pri", pri);
    document.documentElement.style.setProperty("--pri-soft", pri + "2e");
  }

  const fontKey = (cfg.font && FONT_STACKS[cfg.font]) ? cfg.font : "vazirmatn";
  document.documentElement.style.setProperty("--nt-font", FONT_STACKS[fontKey]);

  const fScale = Math.max(90, Math.min(116, Number(cfg.fontScale) || 100));
  document.documentElement.style.setProperty("--nt-scale", String(+(fScale / 100).toFixed(3)));

  document.body.setAttribute("data-wp", ntPrefs.wp || "auto");
  applyCustomWallpaperLayer();
  applyNtAtmosphereSync();

  const setL = (id, f, k, e) => { const el = document.getElementById(id); if (el) el.textContent = tr(f, k, e); };
  setL("btnNtDesignStudio", "🎨 طراحی و چیدمان", "🎨 دیزاین و ڕێکخستن", "🎨 Design & Layout");
  setL("btnNtSidePanel", "📌 پنل کناری", "📌 پانێڵی لا", "📌 Side Panel");
  setL("btnNtFullApp", "📅 تقویم کامل", "📅 ڕۆژژمێری تەواو", "📅 Full Smart Cal");
  setL("btnNtThemeToggle", isDark ? "☀️ روز" : "🌙 شب", isDark ? "☀️ ڕۆژ" : "🌙 شەو", isDark ? "☀️ Light" : "🌙 Dark");
  document.getElementById("ntSearchInp").placeholder = tr("جستجو در وب یا وارد کردن آدرس سایت...", "گەڕان لە وێب یان ناونیشانی ماڵپەڕ...", "Search the web or type a URL...");
  setL("ntSearchBtnTxt", "جستجو", "گەڕان", "Search");
  setL("btnCalToday", "امروز", "ئەمڕۆ", "Today");
  setL("ntNotesHead", "📝 یادداشت‌ها و کارها", "📝 تێبینییەکان و ئەرکەکان", "📝 Notes & Tasks");
  setL("btnNtNoteAdvToggle", "⚙️ جزئیات", "⚙️ وردەکاری", "⚙️ Details");
  setL("ntNotesProgLbl", "پیشرفت کارها", "پێشکەوتنی ئەرکەکان", "Task Progress");
  document.getElementById("ntQuickNoteInp").placeholder = tr("ثبت هوشمند (مثلاً: فردا ساعت ۱۰ جلسه کاری #مهم)...", "تۆماری زیرەک (بۆ نموونە: سبەی کاتژمێر ١٠ کۆبوونەوە)...", "Smart note (e.g. tomorrow at 10 meeting #important)...");
  document.getElementById("ntNoteSearchInp").placeholder = tr("🔍 جستجو در یادداشت‌ها و #تگ‌ها...", "🔍 گەڕان لە تێبینییەکان...", "🔍 Search notes & #tags...");
  setL("btnNtCityPick", "📍 شهر", "📍 شار", "📍 City");
  setL("ntMarketTitle", "💰 نرخ لحظه‌ای طلا و ارز", "💰 نرخی زێڕ و دراو", "💰 Live Gold & FX Rates");
  setL("btnNtMktSelect", "⚙️ دارایی‌ها", "⚙️ داراییەکان", "⚙️ Assets");
  setL("ntNewsTitle", "📰 اخبار روز", "📰 هەواڵەکانی ڕۆژ", "📰 Daily News");
  renderFalCard();

  setL("ntDesTitle", "🎨 استودیو طراحی، چیدمان و شخصی‌سازی", "🎨 ستۆدیۆی دیزاین و ڕێکخستن", "🎨 Design & Layout Studio");
  setL("ntDesSub", "تغییرات آنی و کم‌مصرف • همگام با تمام تب‌های جدید", "گۆڕانکاریی خێرا و کەم‌سەرف", "Instant lightweight changes • Synced across tabs");
  setL("ntLblLayout", "📐 چیدمان صفحه و جایگاه ساعت", "📐 شێوازی لاپەڕە و شوێنی کاتژمێر", "📐 Page Layout & Clock Position");
  setL("ntLblCardMgr", "🧩 مدیریت، جابه‌جایی و فعال/غیرفعال کردن کارت‌ها", "🧩 بەڕێوەبردن و شوێنگۆڕینی کارتەکان", "🧩 Card Order & Visibility");
  setL("ntLblWp", "🖼️ پس‌زمینه داشبورد تب جدید", "🖼️ پاشبنەمای تابی نوێ", "🖼️ New Tab Wallpaper");
  setL("ntLblTheme", "🌓 حالت پوسته و تنظیمات هوشمند", "🌓 دۆخی ڕووناک/تاریک و زیرەک", "🌓 Theme Mode & Smart Options");
  setL("ntLblAccent", "✨ رنگ تاکیدی (Accent Color)", "✨ ڕەنگی سەرەکی", "✨ Accent Color");
  setL("ntLblFont", "🔤 فونت و اندازه نوشته‌ها", "🔤 فۆنت و قەبارەی نووسین", "🔤 Font & Text Scale");
  setL("ntLblUi", "🎭 سبک طراحی (۱۸ تم کامل Smart Cal)", "🎭 ستایلی دیزاین (١٨ تێم)", "🎭 UI Design Style (18 Themes)");
  setL("ntLblLang", "🌐 زبان، تقویم و روزهای تعطیل هفته", "🌐 زمان، ڕۆژژمێر و پشووەکان", "🌐 Language, Calendar & Weekends");
  setL("btnNtResetDesign", "♻️ بازنشانی طراحی و چیدمان به پیش‌فرض", "♻️ گەڕاندنەوە بۆ بنەڕەتی", "♻️ Reset Design & Layout");

  applyCardLayout();
  if (drawerBuilt) syncDesignDrawerActiveStates();
}


// ============================================================
// HOROSCOPE & BIRTHDAY CARD (طالع و فال) — ported from shared core
// horoscope.js so the newtab dashboard has the same birthday
// definition + daily fal as popup/Android/PWA. Storage key is the
// shared cal_birth_v1 inside smartcal_ls_v1, so a birthday saved
// here is read by popup/sidepanel/full-tab and vice versa.
// ============================================================
const NT_ZODIAC_MONTHS=[
  {m:"فروردین",sign:"حمل (قوچ)",en:"Aries golden ram nebula, spring cherry blossoms",sym:"♈",elem:"آتش 🔥",stone:"الماس و عقیق",pal:["#991B1B","#DC2626","#F59E0B"],wish:"سال جدید عمرت سرشار از شجاعت، آغازهای درخشان و پیروزی‌های بزرگ باد!"},
  {m:"اردیبهشت",sign:"ثور (گاو)",en:"Taurus emerald garden, lush paradise flowers and golden light",sym:"♉",elem:"خاک 🌱",stone:"زمرد و فیروزه",pal:["#065F46","#059669","#34D399"],wish:"بهار زندگی‌ات همیشه سبز، آرام، پربرکت و سرشار از عشق و زیبایی باد!"},
  {m:"خرداد",sign:"جوزا (دوپیکر)",en:"Gemini glowing twin stars, sky lanterns and turquoise clouds",sym:"♊",elem:"هوا 💨",stone:"مروارید و عقیق",pal:["#1E40AF","#3B82F6","#38BDF8"],wish:"ذهن خلاق و روح پرنشاطت در این سال جدید به زیباترین رویاهایت پرواز کند!"},
  {m:"تیر",sign:"سرطان (خرچنگ)",en:"Cancer luminous pearl moon over calm bioluminescent ocean waves",sym:"♋",elem:"آب 💧",stone:"یاقوت و مروارید",pal:["#0F766E","#0D9488","#2DD4BF"],wish:"قلبت همیشه گرم، خانه‌ات پر از مهر و لحظه‌هایت سرشار از آرامش باد!"},
  {m:"مرداد",sign:"اسد (شیر)",en:"Leo majestic golden lion crown, radiant solar flares and warm amber",sym:"♌",elem:"آتش 🔥",stone:"یاقوت زرد و کهربا",pal:["#B45309","#D97706","#FBBF24"],wish:"همچون خورشید بدرخشی و سال جدیدت پر از افتخار، شکوه و شادمانی باشد!"},
  {m:"شهریور",sign:"سنبله (خوشه)",en:"Virgo golden wheat fields under sapphire twilight stars",sym:"♍",elem:"خاک 🌱",stone:"یاقوت کبود و یشم",pal:["#3730A3","#4F46E5","#818CF8"],wish:"تمام برنامه‌ها و آرزوهای دقیق و زیبایت در این سال به شیرینی به ثمر بنشیند!"},
  {m:"مهر",sign:"میزان (ترازو)",en:"Libra golden scales balanced in autumn violet and rose sunset",sym:"♎",elem:"هوا 💨",stone:"اوپال و لاجورد",pal:["#6D28D9","#7C3AED","#C084FC"],wish:"زندگی‌ات همیشه سرشار از تعادل، مهر، هنر و لبخندهای ماندگار باد!"},
  {m:"آبان",sign:"عقرب (کژدم)",en:"Scorpio mystical crimson ruby nebula and glowing stardust",sym:"♏",elem:"آب 💧",stone:"توپاز و عقیق سرخ",pal:["#881337","#BE123C","#FB7185"],wish:"اراده پولادین و نگاه عمیقت در سال جدید برایت شگفت‌انگیزترین موفقیت‌ها را بسازد!"},
  {m:"آذر",sign:"قوس (کماندار)",en:"Sagittarius celestial golden arrow shooting across blue galaxy",sym:"♐",elem:"آتش 🔥",stone:"فیروزه و یاقوت",pal:["#1D4ED8","#2563EB","#60A5FA"],wish:"تیر آرزوهایت به هدف بنشیند و سال جدیدت پر از سفرهای خوش و ماجراجویی‌های شیرین باشد!"},
  {m:"دی",sign:"جدی (بز)",en:"Capricorn majestic crystal mountain peak under northern lights",sym:"♑",elem:"خاک 🌱",stone:"گارنت و عقیق سیاه",pal:["#1E293B","#334155","#38BDF8"],wish:"قله‌های موفقیت یکی پس از دیگری زیر قدم‌های استوارت فتح شود؛ تولدت مبارک!"},
  {m:"بهمن",sign:"دلو (آبریز)",en:"Aquarius glowing water bearer pouring liquid starlight in cyan sky",sym:"♒",elem:"هوا 💨",stone:"آمیتیست و فیروزه",pal:["#0369A1","#0284C7","#22D3EE"],wish:"ایده‌های نو و قلب مهربانت در این سال جدید دنیایی از اتفاقات خوب برایت بسازد!"},
  {m:"اسفند",sign:"حوت (ماهی)",en:"Pisces two luminous koi fish swimming in dreamy indigo cosmos",sym:"♓",elem:"آب 💧",stone:"آکوامارین و یشم",pal:["#4338CA","#6366F1","#A5B4FC"],wish:"دریای زندگی‌ات همیشه آرام، رویاهایت شیرین و بهار پیش رویت پر از شکوفه باشد!"}
];
const NT_CHINESE_ANIMALS=[
  {n:"موش",ico:"🐭"},{n:"گاو",ico:"🐮"},{n:"ببر",ico:"🐯"},{n:"خرگوش",ico:"🐰"},
  {n:"اژدها",ico:"🐲"},{n:"مار",ico:"🐍"},{n:"اسب",ico:"🐴"},{n:"بز",ico:"🐐"},
  {n:"میمون",ico:"🐵"},{n:"خروس",ico:"🐔"},{n:"سگ",ico:"🐶"},{n:"خوک",ico:"🐷"}
];
const NT_FAL_GENERAL=[
  "امروز ستاره‌ها در موقعیتی قرار دارند که گشایش تازه‌ای در کارهای عقب‌افتاده شما ایجاد می‌شود. با آرامش و تمرکز قدم بردارید.",
  "انرژی امروز به شما کمک می‌کند تصمیم مهمی را که مدت‌ها به تعویق انداخته بودید با اطمینان نهایی کنید.",
  "خبری خوش یا پیامی غیرمنتظره از فردی نزدیک، حال و هوای امروز شما را دگرگون و پرانرژی خواهد کرد.",
  "امروز زمان مناسبی برای برنامه‌ریزی بلندمدت و فاصله گرفتن از حاشیه‌هاست؛ شهود درونی شما مسیر درست را نشان می‌دهد.",
  "یک فرصت تازه در مسیر شما قرار می‌گیرد؛ با هوشیاری و مشورت درست می‌توانید بهترین بهره را از آن ببرید.",
  "صبر و حوصله‌ای که در روزهای گذشته به خرج دادید امروز به ثمر می‌نشیند و گره‌ای از کارتان باز می‌شود.",
  "امروز روز درخشش ایده‌های خلاقانه شماست؛ هر قدم کوچکی که بردارید بازتاب مثبتی در آینده نزدیک خواهد داشت.",
  "تغییری مثبت در روابط و محیط اطراف شما در حال شکل‌گیری است؛ با روی گشاده از اتفاقات جدید استقبال کنید."
];
const NT_FAL_WORK_MONEY=[
  "در مسائل مالی و کاری، یک پیشنهاد یا ایده تازه می‌تواند درآمد یا بهره‌وری شما را افزایش دهد؛ جزئیات را با دقت بررسی کنید.",
  "امروز از تصمیم‌های هیجانی در خرید یا سرمایه‌گذاری پرهیز کنید؛ حفظ تعادل مالی کلید موفقیت امروز شماست.",
  "تلاش‌های حرفه‌ای شما مورد توجه قرار می‌گیرد و مسیر برای یک پیشرفت یا همکاری سودمند هموار می‌شود.",
  "امروز برای پیگیری مطالبات مالی، قراردادها و سامان‌دهی امور کاری بسیار مساعد است.",
  "با مدیریت زمان و اولویت‌بندی کارها، نتیجه‌ای فراتر از انتظار در محیط کار به دست می‌آورید.",
  "گشایش مالی کوچکی در راه است که بخشی از دغدغه‌های اخیر شما را برطرف می‌کند."
];
const NT_FAL_EMOTION=[
  "در روابط عاطفی و خانوادگی، گفت‌وگویی صمیمانه سوءتفاهم‌های کوچک را برطرف کرده و پیوندتان را عمیق‌تر می‌کند.",
  "امروز مهربانی و توجه شما به اطرافیان، انرژی مثبت چندبرابری به زندگی خودتان بازمی‌گرداند.",
  "لحظات آرام و دلنشینی در کنار خانواده یا دوستان در انتظار شماست؛ قدر این همدلی را بدانید.",
  "اگر منتظر نشانه یا پیامی از فردی هستید، امروز زمان مناسبی برای برداشتن قدم اول با لحنی گرم و صادقانه است.",
  "آرامش درونی و رضایت خاطر امروز شما باعث می‌شود اطرافیان نیز از هم‌صحبتی با شما لذت ببرند."
];
const NT_HAFEZ_THEMES = [
  { key: "goshayesh", label: "گشایش و خبر خوش", intro: "در این فال، نشانه گشایش و خبر خوش دیده می‌شود؛", body: "اگر در کاری مکث یا نگرانی داشته‌اید، به‌زودی گره‌ای باز می‌شود و نتیجه زحمتتان روشن‌تر خواهد شد." },
  { key: "sabr_omid", label: "امید و صبوری", intro: "پیام این بیت، امیدواری و حفظ آرامش در مسیر پیشِ رو است؛", body: "شرایط فعلی ماندگار نیست و با حوصله و توکل، اتفاقات به نفع شما شکل می‌گیرند." },
  { key: "mohabbat", label: "مهر، صلح و همدلی", intro: "این بیت شما را به گفت‌وگوی صمیمانه و رفع دلخوری دعوت می‌کند؛", body: "در روابط عاطفی، خانوادگی یا کاری، نرمش و صداقت راه را برای تفاهم بیشتر باز می‌کند." },
  { key: "tasmim", label: "تصمیم سنجیده و شجاعت", intro: "این فال بر هوشیاری و اقدام به‌موقع تاکید دارد؛", body: "پیش از تصمیم نهایی مشورت کنید، اما وقتی مسیر روشن شد با اعتمادبه‌نفس قدم بردارید." },
  { key: "kar_mali", label: "برکت و برنامه‌ریزی", intro: "در مسائل کاری و مالی، نظم و دقت کلید پیشرفت شماست؛", body: "از تصمیم‌های عجولانه پرهیز کنید و روی کارهای عملی و قابل اتکا تمرکز نمایید." },
  { key: "daroun_ravan", label: "آرامش درون و خودشناسی", intro: "این بیت یادآور بازگشت به آرامش درونی و قدر دانستن لحظه‌هاست؛", body: "از حاشیه‌ها و مقایسه خود با دیگران فاصله بگیرید تا ذهن و دلتان سبک‌تر شود." }
];

const NT_HAFEZ_FALLBACK_VERSES = [
  { b: "مژده ای دل که مسیحا نفسی می‌آید / که ز انفاس خوشش بوی کسی می‌آید", th: "goshayesh" },
  { b: "یوسف گمگشته بازآید به کنعان غم مخور / کلبه احزان شود روزی گلستان غم مخور", th: "sabr_omid" },
  { b: "سحر با باد می‌گفتم حدیث آرزومندی / خطاب آمد که واثق شو به الطاف خداوندی", th: "sabr_omid" },
  { b: "درخت دوستی بنشان که کام دل به بار آرد / نهال دشمنی برکن که رنج بی‌شمار آرد", th: "mohabbat" },
  { b: "چو بشنوی سخن اهل دل مگو که خطاست / سخن‌شناس نه‌ای جان من خطا اینجاست", th: "tasmim" },
  { b: "هر که شد محرم دل در حرم یار بماند / وان که این کار ندانست در انکار بماند", th: "mohabbat" },
  { b: "بیا تا گل برافشانیم و می در ساغر اندازیم / فلک را سقف بشکافیم و طرحی نو دراندازیم", th: "tasmim" },
  { b: "الا یا ایها الساقی ادر کاسا و ناولها / که عشق آسان نمود اول ولی افتاد مشکل‌ها", th: "kar_mali" },
  { b: "دل می‌رود ز دستم صاحب دلان خدا را / دردا که راز پنهان خواهد شد آشکارا", th: "daroun_ravan" },
  { b: "صبا به لطف بگو آن غزال رعنا را / که سر به کوه و بیابان تو داده‌ای ما را", th: "sabr_omid" },
  { b: "روز وصل دوستداران یاد باد / یاد باد آن روزگاران یاد باد", th: "daroun_ravan" },
  { b: "دوش دیدم که ملایک در میخانه زدند / گل آدم بسرشتند و به پیمانه زدند", th: "goshayesh" },
  { b: "صلاح کار کجا و من خراب کجا / ببین تفاوت ره از کجاست تا به کجا", th: "tasmim" },
  { b: "رسید مژده که ایام غم نخواهد ماند / چنان نماند چنین نیز هم نخواهد ماند", th: "sabr_omid" },
  { b: "عشق و شباب و رندی مجموعه مراد است / چون جمع شد معانی گوی بیان توان زد", th: "daroun_ravan" },
  { b: "زلف آشفته و خوی کرده و خندان‌لب و مست / پیرهن چاک و غزل‌خوان و صراحی در دست", th: "goshayesh" },
  { b: "ساقیا آمدن عید مبارک بادت / وان مواعید که کردی مرواد از یادت", th: "goshayesh" },
  { b: "غلام همت آنم که زیر چرخ کبود / ز هر چه رنگ تعلق پذیرد آزاد است", th: "daroun_ravan" },
  { b: "دوش وقت سحر از غصه نجاتم دادند / وندر آن ظلمت شب آب حیاتم دادند", th: "goshayesh" },
  { b: "حافظا علم و ادب ورز که در مجلس شاه / هر که را نیست ادب لایق صحبت نشود", th: "kar_mali" }
];
const NT_TAROT_CARDS_I18N = {
  fa: [
    {name:"خورشید",sym:"☀️",msg:"امروز وضوح، اعتمادبه‌نفس و نتیجه‌ی روشن در کارها همراه شماست. هر قدمی که با انگیزه بردارید، بازتاب مثبتی دارد."},
    {name:"ستاره",sym:"⭐",msg:"پس از یک دوره‌ی شلوغ یا نامطمئن، آرامش و جهت درست به شما نشان داده می‌شود. به ایده‌های الهام‌بخش خود اعتماد کنید."},
    {name:"ارابه",sym:"🏛️",msg:"با تمرکز و کنترل هیجانات می‌توانید مانعی را پشت سر بگذارید و در کار یا برنامه‌های شخصی جلو بیفتید."},
    {name:"جهان",sym:"🌍",msg:"یک کار یا مسیر مهم به سرانجام خوشی می‌رسد. فرصتی مناسب برای جمع‌بندی و جشن گرفتن دستاوردهای کوچک است."},
    {name:"اعتدال",sym:"⚖️",msg:"امروز بهترین نتیجه از میانه‌روی و پرهیز از افراط به‌دست می‌آید؛ زمان‌بندی آرام و سنجیده انتخاب کنید."},
    {name:"قدرت",sym:"🦁",msg:"قدرت واقعی امروز در آرامش و بردباری شماست. با نرمی و درایت می‌توانید موقعیت‌های حساس را به خوبی مدیریت کنید."}
  ],
  ku: [
    {name:"خۆر",sym:"☀️",msg:"ئەمڕۆ ڕوونی، متمانەبەخۆبوون و ئەنجامی باش لە کارەکانتدا هاوڕێت دەبێت. هەر هەنگاوێک بە هاندانەوە بینێیت، دەنگدانەوەی ئەرێنی دەبێت."},
    {name:"ئەستێرە",sym:"⭐",msg:"دوای ماوەیەکی سەرقاڵ یان ناڕوون، ئارامی و ئاڕاستەی دروستت پیشان دەدرێت. متمانە بە بیرۆکە نوێیەکانت بکە."},
    {name:"گالیسکە",sym:"🏛️",msg:"بە تەرکیز و کۆنترۆڵکردنی هەستەکانت دەتوانیت بەربەستێک تێپەڕێنیت و لە کار و بەرنامە تایبەتەکانتدا پێش بکەویت."},
    {name:"جیهان",sym:"🌍",msg:"کارێک یان ڕێگایەکی گرنگ بە کۆتاییەکی خۆش دەگات. دەرفەتێکی گونجاوە بۆ کۆکردنەوە و ئاهەنگگێڕان بۆ دەستکەوتە بچووکەکان."},
    {name:"هاوسەنگی",sym:"⚖️",msg:"ئەمڕۆ باشترین ئەنجام لە مامناوەندی و دوورکەوتنەوە لە زیادەڕۆیی بەدەست دێت؛ کاتەکانت بە ئارامی ڕێک بخە."},
    {name:"هێز",sym:"🦁",msg:"هێزی ڕاستەقینە ئەمڕۆ لە ئارامی و خۆڕاگری تۆدایە. بە نەرمی و ژیری دەتوانیت دۆخە هەستیارەکان بە باشی بەڕێوە ببەیت."}
  ],
  en: [
    {name:"The Sun",sym:"☀️",msg:"Clarity, confidence, and bright outcomes accompany your efforts today. Every motivated step brings a positive reflection."},
    {name:"The Star",sym:"⭐",msg:"After a busy or uncertain stretch, calm and clear direction emerge. Trust the quiet inspiration guiding your ideas."},
    {name:"The Chariot",sym:"🏛️",msg:"With steady focus and emotional balance, you can move past an obstacle and make visible progress in your plans."},
    {name:"The World",sym:"🌍",msg:"An important task or chapter reaches a rewarding finish. Take a moment to wrap up loose ends and celebrate small wins."},
    {name:"Temperance",sym:"⚖️",msg:"Today's best results come from moderation and harmony. Choose a calm, measured pace rather than rushing."},
    {name:"Strength",sym:"🦁",msg:"True strength today lies in patience and gentle composure. Tact and warmth will help you navigate delicate moments smoothly."}
  ]
};
const NT_ASTRAL_READINGS_I18N = {
  fa: [
    {title:"هم‌نشینی ماه و عطارد",msg:"ذهن شما برای تصمیم‌گیری‌های دقیق، مذاکره و مرتب کردن برنامه‌ها آماده است؛ از وضوح فکری امروز استفاده کنید."},
    {title:"انرژی سیاره‌ی زهره",msg:"توجه به زیبایی، روابط صمیمی و ایجاد فضای دلنشین در محیط کار یا خانه، حال و هوای امروز را متعادل می‌کند."},
    {title:"پرتوی مشتری و گشایش",msg:"نگاه خوش‌بینانه و آینده‌نگر به شما کمک می‌کند فرصت‌های رشد و یادگیری را ساده‌تر تشخیص دهید."},
    {title:"نظم کیهانی زحل",msg:"ساختار منظم، پایبندی به قول‌ها و پایان‌دادن به کارهای نیمه‌تمام امروز بیشترین ارزش را دارد."}
  ],
  ku: [
    {title:"هاوتەریبی مانگ و عەتارد",msg:"مێشکت ئامادەیە بۆ بڕیاردانی ورد، گفتوگۆ و ڕێکخستنی بەرنامەکان؛ سوود لە ڕوونی بیرکردنەوەی ئەمڕۆ وەربگرە."},
    {title:"وزەی هەسارەی زوهرە",msg:"گرنگیدان بە جوانی، پەیوەندی گەرم و دروستکردنی کەشێکی خۆش لە کار یان ماڵدا، دۆخی ئەمڕۆت هاوسەنگ دەکات."},
    {title:"تیشکی موشتەری و کرانەوە",msg:"تێڕوانینی گەشبینانە و داهاتووبین یارمەتیت دەدات دەرفەتەکانی گەشە و فێربوون بە ئاسانی ببینیت."},
    {title:"ڕێکوپێکی گەردوونی زوحەل",msg:"پێکهاتەی ڕێکوپێک، پابەندبوون بە بەڵێنەکان و تەواوکردنی کارە نیوەچڵەکان ئەمڕۆ زۆرترین بەهایان هەیە."}
  ],
  en: [
    {title:"Moon & Mercury Alignment",msg:"Your mind is sharp for clear decisions, thoughtful conversations, and organizing plans—make the most of today's mental clarity."},
    {title:"Venusian Harmony",msg:"Focusing on beauty, warm connections, and a pleasant atmosphere at work or home brings welcome balance to your day."},
    {title:"Jupiter's Expansion",msg:"An optimistic, forward-looking mindset helps you spot fresh opportunities for growth and learning more easily."},
    {title:"Saturn's Cosmic Order",msg:"Steady structure, keeping commitments, and completing unfinished tasks carry the highest reward today."}
  ]
};
const NT_LUCKY_COLORS_I18N = {
  fa: ["آبی فیروزه‌ای", "سبز زمردی", "طلایی", "سفید صدفی", "بنفش یاسی", "سرمه‌ای", "نارنجی ملایم"],
  ku: ["شینی فیروزەیی", "سەوزی زمردی", "زێڕینی", "سپی مرواری", "مۆری ڕووناک", "شینی تۆخ", "پرتەقاڵی کاڵ"],
  en: ["Turquoise Blue", "Emerald Green", "Soft Gold", "Pearl White", "Lavender", "Midnight Navy", "Warm Coral"]
};
const NT_ZODIAC_EN_SIGN=["Aries","Taurus","Gemini","Cancer","Leo","Virgo","Libra","Scorpio","Sagittarius","Capricorn","Aquarius","Pisces"];
const NT_ZODIAC_KU_SIGN=["کاوڕ (حەمەڵ)","گا (سەور)","دووانە (جەوزا)","قرژاڵ (سەرەتان)","شێر (ئەسەد)","فریشتە (سونبولە)","تەرازوو (میزان)","دووپشک (عەقرەب)","کەوان (قەوس)","گیسک (جەدی)","سەتڵ (دەلوو)","نەهەنگ (حووت)"];
const NT_ZODIAC_EN_ELEM=["Fire 🔥","Earth 🌱","Air 💨","Water 💧","Fire 🔥","Earth 🌱","Air 💨","Water 💧","Fire 🔥","Earth 🌱","Air 💨","Water 💧"];
const NT_ZODIAC_KU_ELEM=["ئاگر 🔥","خاک 🌱","با 💨","ئاو 💧","ئاگر 🔥","خاک 🌱","با 💨","ئاو 💧","ئاگر 🔥","خاک 🌱","با 💨","ئاو 💧"];
const NT_ZODIAC_EN_STONE=["Diamond & Agate","Emerald & Turquoise","Pearl & Agate","Ruby & Pearl","Yellow Sapphire & Amber","Sapphire & Jade","Opal & Lapis","Topaz & Carnelian","Turquoise & Ruby","Garnet & Onyx","Amethyst & Turquoise","Aquamarine & Jade"];
const NT_ZODIAC_KU_STONE=["ئەڵماس و عەقیق","زومڕود و فیرووزە","مرواری و عەقیق","یاقووت و مرواری","یاقووتی زەرد و کهرەبا","یاقووتی شین و یەشم","ئۆپاڵ و لاجەوەرد","تۆپاز و عەقیقی سوور","فیرووزە و یاقووت","گارنێت و عەقیقی ڕەش","ئەمەتیست و فیرووزە","ئاکوامارین و یەشم"];
const NT_ANIMAL_EN=["Rat","Ox","Tiger","Rabbit","Dragon","Snake","Horse","Goat","Monkey","Rooster","Dog","Pig"];
const NT_ANIMAL_KU=["مشک","گا","پڵنگ","کەروێشک","نەهەنگ","مار","ئەسپ","مەڕ","مەیموون","کەڵەشێر","سەگ","بەراز"];
const NT_FAL_GEN_EN=[
    "Today the stars align to bring fresh breakthroughs in your pending plans. Move forward with calm confidence.",
    "Today's energy empowers you to finalize an important decision with clarity and poise.",
    "Uplifting news or an unexpected message from someone close will energize your day.",
    "A great day for long-term planning and tuning out distractions; trust your inner intuition.",
    "A new opportunity is opening up on your path—wise consultation will help you make the most of it."
  ];
const NT_FAL_GEN_KU=[
    "ئەمڕۆ ئەستێرەکان لە دۆخێکدان کە کرانەوەی نوێ لە کارەکانت دروست دەکەن؛ بە ئارامی و سەرنج هەنگاو بنێ.",
    "وزەی ئەمڕۆ یارمەتیت دەدات بڕیارێکی گرنگ بە دڵنیایی و ڕوونییەوە یەکلایی بکەیتەوە.",
    "هەواڵێکی خۆش یان پەیامێکی چاوەڕواننەکراو لە کەسێکی نزیکەوە وزەیەکی نوێ بە ڕۆژەکەت دەبەخشێت.",
    "ڕۆژێکی گونجاوە بۆ پلاندانانی درێژخایەن و دوورکەوتنەوە لە پەراوێز؛ پشت بە هەستی ناوەکی خۆت ببەستە.",
    "دەرفەتێکی نوێ لەسەر ڕێگاتە؛ بە ڕاوێژی دروست دەتوانیت باشترین سوودی لێ وەربگریت."
  ];
const NT_FAL_WORK_EN=[
    "In career and finances, a fresh proposal or idea can boost your productivity and income; review details carefully.",
    "Avoid impulsive spending or risky investments today; financial balance is your key to success.",
    "Your professional efforts are being noticed, paving the way for a rewarding collaboration."
  ];
const NT_FAL_WORK_KU=[
    "لە کار و داراییدا بیرۆکە یان پێشنیارێکی نوێ دەتوانێت داهات و بەرهەمداریت زیاد بکات؛ وردەکارییەکان بە دیقەت بپشکنە.",
    "لە بڕیاری خێرا و هەڵچووانە لە کڕین یان وەبەرهێنان خۆت بپارێزە؛ هاوسەنگی دارایی کلیلی سەرکەوتنە.",
    "هەوڵەکانی کارت جێگەی سەرنجن و ڕێگە بۆ هاوکارییەکی بەسوود خۆش دەکەن."
  ];
const NT_FAL_EMO_EN=[
    "In relationships and family life, a warm conversation clears up small misunderstandings and deepens your bond.",
    "Your kindness and attention to loved ones today will return multiplied positive energy to your life.",
    "Peaceful and joyful moments await you alongside family or friends; cherish the harmony."
  ];
const NT_FAL_EMO_KU=[
    "لە پەیوەندییە سۆزداری و خێزانییەکاندا گفتوگۆیەکی دڵسۆزانە هەڵەتێگەیشتنە بچووکەکان چارەسەر دەکات.",
    "میهرەبانی و گرنگیدانت بە دەوروبەر وزەی ئەرێنی چەندقات بۆ ژیانت دەگەڕێنێتەوە.",
    "ساتەکانی ئارامی و خۆشی لەگەڵ خێزان و هاوڕێیان چاوەڕوانت دەکەن؛ قەدری ئەم هاودڵییە بزانە."
  ];
const NT_HAFEZ_EN=[
    {b:"Glad tidings, O heart, a Messiah-breathed breeze arrives / Carrying the sweet fragrance of the beloved.",t:"A long-awaited breakthrough and joyful news are very close at hand."},
    {b:"Lost Joseph shall return to Canaan, grieve not / The hut of sorrows shall bloom into a rose garden, grieve not.",t:"Current worries are temporary; circumstances will soon arrange themselves for the best."},
    {b:"Plant the tree of friendship that fulfills the heart's desire / Uproot the sapling of enmity that brings endless sorrow.",t:"Empathy and harmony with those around you are the best keys to resolving today's matters."}
  ];
const NT_HAFEZ_KU=[
    {b:"مژدە بێت ئەی دڵ کە هەناسەی مەسیحایی دێت / لە هەناسە خۆشەکەی بۆنی کەسێک دێت",t:"نیشانەی کرانەوە و هەواڵێکی خۆش لە ڕێگایە؛ بە ئومێدەوە بەردەوام بە."},
    {b:"یووسفی ونبوو دەگەڕێتەوە بۆ کەنعان خەم مەخۆ / کۆشکی خەم ڕۆژێک دەبێتە گوڵستان خەم مەخۆ",t:"نیگەرانییەکانی ئێستا کاتین و دۆخەکە بەم زووانە بەرەو باشتر دەڕوات."},
    {b:"درەختی دۆستایەتی بڕوێنە کە ئاواتی دڵ بێنێتە بەرهەم / نەمامی دوژمنایەتی هەڵکەنە کە ڕەنجی بێشومار دەهێنێت",t:"نەرمی، ڕاستگۆیی و هاودڵی لەگەڵ دەوروبەر باشترین ڕێگای چارەسەری کارەکانی ئەمڕۆیە."}
  ];

let ntFalOffset = 0;
let ntFalInputSig = "";
function getNtBirthCfg() {
  const b = safeJson(storeMap["cal_birth_v1"], null);
  if (b && isFinite(Number(b.y)) && Number(b.m) >= 1 && Number(b.m) <= 12 && Number(b.d) >= 1 && Number(b.d) <= 31) {
    return { y: Number(b.y), m: Number(b.m), d: Number(b.d), name: String(b.name || "") };
  }
  return null;
}
function ntHafezTabir(beyt, themeKey) {
  const th = NT_HAFEZ_THEMES.find(x => x.key === themeKey) || NT_HAFEZ_THEMES[0];
  let hint = "";
  if (/غم|اندوه|گریه|اشک|خزان|شب|ظلمت|درد|رنج/.test(beyt)) hint = " این بیت نشان می‌دهد سختی و دل‌تنگیش گذراست و پس از آن آرامش از راه می‌رسد.";
  else if (/وصل|مژده|بهار|گل|دولت|اقبال|بشارت|سحر/.test(beyt)) hint = " حال‌وهوای این بیت نویدبخش گشایش، تازگی و دریافت خبر خوش است.";
  else if (/عقل|تدبیر|پند|پیمان|عهد|وفا|یار/.test(beyt)) hint = " پایبندی به قول، صداقت و مشورت خردمندانه در این روز برای شما راهگشاست.";
  return th.intro + " " + th.body + hint;
}
function initNtBirthInputs(force = false) {
  const dS = document.getElementById("ntBDay"), mS = document.getElementById("ntBMon"), yS = document.getElementById("ntBYear");
  if (!dS || !mS || !yS) return;
  const cType = cfg.calType || "jalali";
  const sig = cType + "|" + (cfg.lang || "fa") + "|" + JSON.stringify(getNtBirthCfg());
  if (!force && sig === ntFalInputSig && dS.options.length) return;
  ntFalInputSig = sig;
  const birth = getNtBirthCfg();
  const refB = birth || { y: Math.max(1320, tod.jy - 25), m: tod.jm, d: tod.jd };
  const GM_FA = ["ژانویه (۱)","فوریه (۲)","مارس (۳)","آوریل (۴)","می (۵)","ژوئن (۶)","ژوئیه (۷)","اوت (۸)","سپتامبر (۹)","اکتبر (۱۰)","نوامبر (۱۱)","دسامبر (۱۲)"];
  dS.innerHTML = ""; mS.innerHTML = ""; yS.innerHTML = "";
  for (let d = 1; d <= 31; d++) dS.innerHTML += `<option value="${d}">${fa(d)}</option>`;
  if (cType === "gregorian") {
    const mArr = cfg.lang === "en" ? EN_MONTHS : GM_FA;
    mArr.forEach((m, i) => mS.innerHTML += `<option value="${i + 1}">${m}</option>`);
    const maxY = new Date().getFullYear();
    for (let y = 1940; y <= maxY; y++) yS.innerHTML += `<option value="${y}">${fa(y)}</option>`;
    const gB = toG(refB.y, refB.m, refB.d);
    dS.value = gB.gd; mS.value = gB.gm; yS.value = Math.min(maxY, Math.max(1940, gB.gy));
  } else if (cType === "kurdish") {
    KU_MONTHS.forEach((m, i) => mS.innerHTML += `<option value="${i + 1}">${m}</option>`);
    for (let y = 1320 + 1321; y <= tod.jy + 1321; y++) yS.innerHTML += `<option value="${y}">${fa(y)}</option>`;
    dS.value = refB.d; mS.value = refB.m; yS.value = Math.min(tod.jy, Math.max(1320, refB.y)) + 1321;
  } else {
    FA_MONTHS.forEach((m, i) => mS.innerHTML += `<option value="${i + 1}">${m}</option>`);
    for (let y = 1320; y <= tod.jy; y++) yS.innerHTML += `<option value="${y}">${fa(y)}</option>`;
    dS.value = refB.d; mS.value = refB.m; yS.value = Math.min(tod.jy, Math.max(1320, refB.y));
  }
}
async function saveNtBirthAndCalcFal() {
  const d = Number(document.getElementById("ntBDay").value);
  const m = Number(document.getElementById("ntBMon").value);
  const y = Number(document.getElementById("ntBYear").value);
  const prev = getNtBirthCfg();
  const cType = cfg.calType || "jalali";
  let jy, jm, jd;
  if (cType === "gregorian") {
    const validGd = Math.min(d, new Date(y, m, 0).getDate());
    document.getElementById("ntBDay").value = validGd;
    const j = toJ(y, m, validGd); jy = j.jy; jm = j.jm; jd = j.jd;
  } else if (cType === "kurdish") {
    jy = y - 1321; jm = m; jd = Math.min(d, mLen(jy, jm));
    document.getElementById("ntBDay").value = jd;
  } else {
    jy = y; jm = m; jd = Math.min(d, mLen(jy, jm));
    document.getElementById("ntBDay").value = jd;
  }
  await persistStoreKey("cal_birth_v1", { y: jy, m: jm, d: jd, name: (prev && prev.name) || "" }, false);
  ntFalOffset = 0;
  ntFalInputSig = "";
  applyThemeAndLang(); // birthday festive theme applies immediately on the day
  renderCalendar();
  renderFalCard();
}
function renderFalCard() {
  const box = document.getElementById("ntFalContent");
  if (!box) return;
  initNtBirthInputs();
  const birth = getNtBirthCfg();
  const hasBirth = !!birth;
  const { y, m, d } = hasBirth ? birth : { y: tod.jy, m: tod.jm, d: tod.jd };
  const z = NT_ZODIAC_MONTHS[m - 1];
  const animalIdx = (((y - 1399) % 12) + 12) % 12;
  const animal = NT_CHINESE_ANIMALS[animalIdx];
  let ageY = tod.jy - y, ageM = tod.jm - m, ageD = tod.jd - d;
  if (ageD < 0) { ageM--; ageD += mLen(tod.jy, tod.jm === 1 ? 12 : tod.jm - 1); }
  if (ageM < 0) { ageY--; ageM += 12; }
  const seed = Math.abs((tod.jy * 366 + tod.jm * 31 + tod.jd) + (y * 13 + m * 7 + d * 3) + ntFalOffset * 19);
  const pick = (len, s) => Math.abs(s) % len;
  const isEn = cfg.lang === "en", isKu = cfg.lang === "ku";
  const lang = isEn ? "en" : (isKu ? "ku" : "fa");
  const gDisp = isEn ? NT_FAL_GEN_EN[pick(NT_FAL_GEN_EN.length, seed)] : (isKu ? NT_FAL_GEN_KU[pick(NT_FAL_GEN_KU.length, seed)] : NT_FAL_GENERAL[pick(NT_FAL_GENERAL.length, seed)]);
  const wDisp = isEn ? NT_FAL_WORK_EN[pick(NT_FAL_WORK_EN.length, seed * 3 + d)] : (isKu ? NT_FAL_WORK_KU[pick(NT_FAL_WORK_KU.length, seed * 3 + d)] : NT_FAL_WORK_MONEY[pick(NT_FAL_WORK_MONEY.length, seed * 3 + d)]);
  const eDisp = isEn ? NT_FAL_EMO_EN[pick(NT_FAL_EMO_EN.length, seed * 5 + m)] : (isKu ? NT_FAL_EMO_KU[pick(NT_FAL_EMO_KU.length, seed * 5 + m)] : NT_FAL_EMOTION[pick(NT_FAL_EMOTION.length, seed * 5 + m)]);
  const fb = NT_HAFEZ_FALLBACK_VERSES[pick(NT_HAFEZ_FALLBACK_VERSES.length, seed * 7 + y + d)];
  const hObj = isEn ? NT_HAFEZ_EN[pick(NT_HAFEZ_EN.length, seed * 7 + y + d)] : (isKu ? NT_HAFEZ_KU[pick(NT_HAFEZ_KU.length, seed * 7 + y + d)] : null);
  const beytDisp = hObj ? hObj.b : fb.b;
  const tabirDisp = hObj ? hObj.t : ntHafezTabir(fb.b, fb.th);
  const signDisp = isEn ? NT_ZODIAC_EN_SIGN[m - 1] : (isKu ? NT_ZODIAC_KU_SIGN[m - 1] : z.sign);
  const elemDisp = isEn ? NT_ZODIAC_EN_ELEM[m - 1] : (isKu ? NT_ZODIAC_KU_ELEM[m - 1] : z.elem);
  const stoneDisp = isEn ? NT_ZODIAC_EN_STONE[m - 1] : (isKu ? NT_ZODIAC_KU_STONE[m - 1] : z.stone);
  const animDisp = isEn ? NT_ANIMAL_EN[animalIdx] : (isKu ? NT_ANIMAL_KU[animalIdx] : animal.n);
  const luckyNum = (pick(9, seed + d) + 1);
  const luckyCol = NT_LUCKY_COLORS_I18N[lang][pick(NT_LUCKY_COLORS_I18N[lang].length, seed + m)];
  const energyPct = 72 + (pick(27, seed * 11 + m));
  const tCard = NT_TAROT_CARDS_I18N[lang][pick(NT_TAROT_CARDS_I18N[lang].length, seed * 4 + d)];
  const aRead = NT_ASTRAL_READINGS_I18N[lang][pick(NT_ASTRAL_READINGS_I18N[lang].length, seed * 2 + m)];

  const setT = (id, f, k, e) => { const el = document.getElementById(id); if (el) el.textContent = tr(f, k, e); };
  setT("ntFalTitle", "🔮 طالع‌بینی و فال روزانه", "🔮 بورج و فاڵی ڕۆژانە", "🔮 Daily Horoscope & Omen");
  setT("btnNtFalRefresh", "✨ طالع جدید", "✨ بەختی نوێ", "✨ New Reading");
  const cType = cfg.calType || "jalali";
  if (cType === "gregorian") setT("ntFalBirthTitle", "🎂 تاریخ تولد شما (میلادی):", "🎂 ڕێکەوتی لەدایکبوونت (زایینی):", "🎂 Your Birth Date (Gregorian):");
  else if (cType === "kurdish") setT("ntFalBirthTitle", "🎂 تاریخ تولد شما (کوردی):", "🎂 ڕێکەوتی لەدایکبوونت (کوردی):", "🎂 Your Birth Date (Kurdish):");
  else setT("ntFalBirthTitle", "🎂 تاریخ تولد شما (شمسی):", "🎂 ڕێکەوتی لەدایکبوونت (هەتاوی):", "🎂 Your Birth Date (Solar Hijri):");
  setT("ntFalSaveBirthBtn", "✨ ثبت تاریخ تولد و مشاهده طالع روزانه", "✨ تۆمارکردنی لەدایکبوون و بینینی بەختی ڕۆژانە", "✨ Save Birth Date & View Horoscope");
  const sub = document.getElementById("ntFalDateSub");
  if (sub) sub.textContent = hasBirth
    ? tr(`ویژه ${fa(tod.jd)} ${FA_MONTHS[tod.jm - 1]} ${fa(tod.jy)} • سن دقیق: ${fa(Math.max(0, ageY))} سال و ${fa(ageM)} ماه`,
         `تایبەت بە ${fa(tod.jd)}ی ${KU_MONTHS[tod.jm - 1]} ${fa(tod.jy + 1321)} • تەمەن: ${fa(Math.max(0, ageY))} ساڵ و ${fa(ageM)} مانگ`,
         `For ${tod.jd} ${FA_MONTHS[tod.jm - 1]} ${tod.jy} • Exact Age: ${Math.max(0, ageY)} yrs, ${ageM} mos`)
    : tr("بر اساس تاریخ تولد و انرژی امروز", "بەپێی ڕێکەوتی لەدایکبوون و وزەی ئەمڕۆ", "Based on your birth date and today's energy");

  const bdayBox = document.getElementById("ntFalBday");
  if (bdayBox) {
    if (!hasBirth) {
      bdayBox.innerHTML = `<div class="nt-fal-hint">🎂 ${escText(tr("برای نمایش روزشمار تولد، سن دقیق و طالع شخصی، تاریخ تولد خود را بالا انتخاب و ثبت کنید.", "بۆ پیشاندانی ڕۆژژمێری لەدایکبوون و بەختی تایبەت، ڕێکەوتی لەدایکبوونت لە سەرەوە تۆمار بکە.", "Select and save your birth date above to unlock your personalized horoscope and birthday countdown."))}</div>`;
    } else if (tod.jm === birth.m && tod.jd === birth.d) {
      const ageYears = Math.max(1, tod.jy - birth.y);
      bdayBox.innerHTML = `<div class="nt-fal-bday-banner"><b>🎉 ${escText(tr("تولدت مبارک! 🎂", "ڕۆژی لەدایکبوونت پیرۆز بێت! 🎂", "Happy Birthday! 🎂"))}</b><div>${escText(tr(`آغاز ${fa(ageYears)} سالگی زندگی‌ات سرشار از سلامتی، عشق و موفقیت‌های درخشان باد! طالع و پیام ویژه روز تولدت همین‌جا آماده است.`, `دەستپێکی ${fa(ageYears)} ساڵەی تەمەنت پڕ بێت لە تەندروستی، خۆشەویستی و سەرکەوتنی گەشاوە!`, `Wishing your ${ageYears}th year to be filled with health, love, and bright success! Your special birthday horoscope is ready.`))}</div></div>`;
    } else {
      let nextJdn = j2d(tod.jy, birth.m, Math.min(birth.d, mLen(tod.jy, birth.m)));
      const todayJdn = j2d(tod.jy, tod.jm, tod.jd);
      if (nextJdn < todayJdn) nextJdn = j2d(tod.jy + 1, birth.m, Math.min(birth.d, mLen(tod.jy + 1, birth.m)));
      const daysLeft = nextJdn - todayJdn;
      const mNameB = (cfg.lang === "ku" || cfg.calType === "kurdish") ? KU_MONTHS[birth.m - 1] : FA_MONTHS[birth.m - 1];
      bdayBox.innerHTML = `<div class="nt-fal-countdown"><span>🎈 ${escText(tr("روزشمار تا جشن تولد بعدی شما", "ڕۆژژمێر تا ڕۆژی لەدایکبوونی داهاتووت", "Countdown to your next Birthday"))} (${fa(birth.d)} ${escText(mNameB)}):</span><b>${fa(daysLeft)} ${escText(tr("روز مانده", "ڕۆژ ماوە", "days left"))}</b></div>`;
    }
  }

  const badges = document.getElementById("ntFalBadges");
  if (badges) badges.innerHTML = `
    <div class="nt-fal-badge"><div class="nt-fal-badge-lbl">${escText(tr("برج فلکی ماه تولد", "بورجی مانگی لەدایکبوون", "Birth Month Zodiac"))}</div><b>${z.sym} ${escText(signDisp)}</b><div class="nt-fal-badge-sub">${escText(tr("عنصر:", "توخم:", "Element:"))} ${escText(elemDisp)} • ${escText(tr("سنگ:", "بەرد:", "Gem:"))} ${escText(stoneDisp)}</div></div>
    <div class="nt-fal-badge"><div class="nt-fal-badge-lbl">${escText(tr("طالع سال تولد", "بورجی ساڵی لەدایکبوون", "Birth Year Sign"))} (${fa(y)})</div><b>${animal.ico} ${escText(tr("سال", "ساڵی", "Year of"))} ${escText(animDisp)}</b><div class="nt-fal-badge-sub">${escText(tr("انرژی:", "وزە:", "Energy:"))} ${fa(energyPct)}% • ${escText(tr("عدد:", "ژمارە:", "Lucky #:"))} ${fa(luckyNum)}</div></div>`;

  box.innerHTML = `
    <div class="nt-fal-block"><b class="nt-fal-block-t">🌟 ${escText(tr("طالع روزانه شما", "طالع و بەختی ئەمڕۆت", "Your Daily Horoscope"))}</b>
      <div><b>${escText(tr("• کلی:", "• گشتی:", "• Overview:"))}</b> ${escText(gDisp)}</div>
      <div><b>${escText(tr("• کار و مالی:", "• کار و دارایی:", "• Work & Money:"))}</b> ${escText(wDisp)}</div>
      <div><b>${escText(tr("• روابط و احساسات:", "• پەیوەندی و هەست:", "• Relationships:"))}</b> ${escText(eDisp)}</div></div>
    <div class="nt-fal-block"><b class="nt-fal-block-t">🌌 ${escText(tr("پیام صور فلکی و برج شما", "پەیامی ئەستێرە و بورجەکەت", "Celestial & Zodiac Reading"))}</b>
      <div class="nt-fal-badge-sub">${escText(aRead.title)} • ${escText(tr("رنگ مناسب:", "ڕەنگی گونجاو:", "Lucky Color:"))} <b>${escText(luckyCol)}</b></div>
      <span>${escText(aRead.msg)} (${escText(tr("عنصر برج شما:", "توخمی بورجەکەت:", "Zodiac element:"))} ${escText(elemDisp)})</span></div>
    <div class="nt-fal-block"><b class="nt-fal-block-t">🃏 ${escText(tr("فال کارت تاروت امروز", "فاڵی کارتی تارۆتی ئەمڕۆ", "Today's Tarot Card"))} • ${tCard.sym} ${escText(tCard.name)}</b>
      <span>${escText(tCard.msg)}</span></div>
    <div class="nt-fal-block nt-fal-hafez"><b class="nt-fal-block-t">📜 ${escText(tr("فال حافظ • دیوان حافظ (بیت برگزیده امروز)", "فاڵی حافز • دیوانی حافز", "Hafez Omen • Divan of Hafez (Today's Verse)"))}</b>
      <div class="nt-fal-beyt">«${escText(beytDisp)}»</div>
      <div><b>${escText(tr("تعبیر ساده و قابل فهم:", "تێگەیشتنی سادە:", "Plain Meaning:"))}</b> ${escText(tabirDisp)}</div></div>`;
}

// ============================================================
// DESIGN DRAWER BUILDER (Built ONCE for zero DOM churn)
// ============================================================
function buildDesignDrawerOnce() {
  if (drawerBuilt) return;
  drawerBuilt = true;

  // Wallpapers
  const wpBox = document.getElementById("ntWpGrid");
  wpBox.innerHTML = "";
  WALLPAPERS.forEach(wp => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "nt-wp-item" + (wp.id === "auto" ? " wp-auto" : "");
    b.dataset.wpId = wp.id;
    b.style.background = wp.prev;
    b.textContent = wp.name;
    b.addEventListener("click", async () => {
      ntPrefs.wp = wp.id;
      await persistNtPrefs();
      applyThemeAndLang();
    });
    wpBox.appendChild(b);
  });

  // Custom User Wallpaper Controls
  const upBtn = document.getElementById("btnNtUploadWp");
  const fileInp = document.getElementById("ntCustomWpFile");
  const clrBtn = document.getElementById("btnNtClearCustomWps");
  const dimRng = document.getElementById("ntWpDimRange");
  if (upBtn && fileInp) {
    upBtn.addEventListener("click", () => { fileInp.value = ""; fileInp.click(); });
    fileInp.addEventListener("change", async () => {
      const files = Array.from(fileInp.files || []).filter(f => f && f.type && f.type.startsWith("image/")).slice(0, 6);
      if (!files.length) return;
      upBtn.disabled = true;
      upBtn.textContent = tr("⏳ در حال پردازش تصویر...", "⏳ تکایە چاوەڕێ بە...", "⏳ Processing image...");
      try {
        let newestId = "";
        for (const f of files) {
          const dataUrl = await compressWallpaperFile(f);
          const id = "cwp_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6);
          customWpState.items.unshift({ id, name: f.name || "Wallpaper", dataUrl });
          if (!newestId) newestId = id;
        }
        customWpState.items = customWpState.items.slice(0, 6);
        if (newestId) {
          customWpState.activeId = newestId;
          ntPrefs.wp = "custom";
        }
        await Promise.all([persistCustomWpState(), persistNtPrefs()]);
        applyThemeAndLang();
      } catch (e) {}
      upBtn.disabled = false;
      renderCustomWallpaperGallery();
    });
  }
  if (clrBtn) {
    clrBtn.addEventListener("click", async () => {
      customWpState.items = [];
      customWpState.activeId = "";
      if (ntPrefs.wp === "custom") ntPrefs.wp = "auto";
      await Promise.all([persistCustomWpState(), persistNtPrefs()]);
      applyThemeAndLang();
    });
  }
  if (dimRng) {
    dimRng.addEventListener("input", () => {
      customWpState.dim = Math.max(0, Math.min(75, Number(dimRng.value) || 0));
      const vEl = document.getElementById("ntWpDimVal");
      if (vEl) vEl.textContent = cfg.lang === "en" ? `${customWpState.dim}%` : `${fa(customWpState.dim)}٪`;
      applyCustomWallpaperLayer();
    });
    dimRng.addEventListener("change", async () => {
      await persistCustomWpState();
    });
  }
  renderCustomWallpaperGallery();

  // Accent Swatches
  const swBox = document.getElementById("ntAccentSwatches");
  swBox.innerHTML = "";
  COLORS.forEach((c, idx) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "nt-swatch";
    b.dataset.colIdx = String(idx);
    b.style.background = c.l;
    b.addEventListener("click", async () => {
      cfg.color = idx;
      cfg.autoAtm = false;
      await persistStoreKey("cal_cfg_v4", cfg, true);
      applyThemeAndLang();
    });
    swBox.appendChild(b);
  });

  // 18 UI Styles
  const uiBox = document.getElementById("ntUiStyleGrid");
  uiBox.innerHTML = "";
  UI_STYLES.forEach(s => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "nt-ui-card";
    card.dataset.uiId = s.id;
    const prev = document.createElement("div");
    prev.className = "nt-ui-prev";
    prev.style.background = s.bg;
    ["#2563EB", "#EF4444", "#10B981"].forEach(dotCol => {
      const d = document.createElement("span");
      d.className = "nt-ui-dot";
      d.style.background = dotCol;
      prev.appendChild(d);
    });
    const nm = document.createElement("span");
    nm.className = "nt-ui-name";
    nm.textContent = s.name;
    card.appendChild(prev);
    card.appendChild(nm);
    card.addEventListener("click", async () => {
      cfg.ui = s.id;
      cfg.autoFestive = false; // manual choice wins, same as shared setUiStyle()
      ntPrefs.wp = "auto";
      await Promise.all([persistStoreKey("cal_cfg_v4", cfg, true), persistNtPrefs()]);
      applyThemeAndLang();
    });
    uiBox.appendChild(card);
  });

  renderCardManagerList();
  renderWeekendChips();
  syncDesignDrawerActiveStates();
}

function renderCardManagerList() {
  const listEl = document.getElementById("ntCardMgrList");
  if (!listEl) return;
  listEl.innerHTML = "";
  const lang = cfg.lang || "fa";

  ntPrefs.cardOrder.forEach((id, idx) => {
    const enabled = ntPrefs.cardsEnabled[id] !== false;
    const row = document.createElement("div");
    row.className = "nt-mgr-row" + (enabled ? "" : " disabled");

    const left = document.createElement("label");
    left.className = "nt-mgr-left";
    const chk = document.createElement("input");
    chk.type = "checkbox";
    chk.checked = enabled;
    chk.addEventListener("change", async () => {
      ntPrefs.cardsEnabled[id] = chk.checked;
      await persistNtPrefs();
      applyCardLayout();
      row.classList.toggle("disabled", !chk.checked);
    });
    const span = document.createElement("span");
    span.textContent = CARD_META[id]?.[lang] || CARD_META[id]?.fa || id;
    left.appendChild(chk);
    left.appendChild(span);

    const ctrls = document.createElement("div");
    ctrls.className = "nt-mgr-ctrls";

    const btnUp = document.createElement("button");
    btnUp.type = "button";
    btnUp.className = "nt-mgr-btn";
    btnUp.textContent = "⬆️";
    btnUp.disabled = idx === 0;
    btnUp.addEventListener("click", async () => {
      if (idx <= 0) return;
      const arr = ntPrefs.cardOrder;
      [arr[idx - 1], arr[idx]] = [arr[idx], arr[idx - 1]];
      await persistNtPrefs();
      applyCardLayout();
      renderCardManagerList();
    });

    const btnDn = document.createElement("button");
    btnDn.type = "button";
    btnDn.className = "nt-mgr-btn";
    btnDn.textContent = "⬇️";
    btnDn.disabled = idx === ntPrefs.cardOrder.length - 1;
    btnDn.addEventListener("click", async () => {
      if (idx >= ntPrefs.cardOrder.length - 1) return;
      const arr = ntPrefs.cardOrder;
      [arr[idx + 1], arr[idx]] = [arr[idx], arr[idx + 1]];
      await persistNtPrefs();
      applyCardLayout();
      renderCardManagerList();
    });

    ctrls.appendChild(btnUp);
    ctrls.appendChild(btnDn);
    row.appendChild(left);
    row.appendChild(ctrls);
    listEl.appendChild(row);
  });
}

function renderWeekendChips() {
  const wkBox = document.getElementById("ntWeekendChips");
  if (!wkBox) return;
  wkBox.innerHTML = "";
  const wkNames = cfg.lang === "en" ? WD_EN : (cfg.lang === "ku" ? WD_KU : WD_FA);
  const wkArr = Array.isArray(cfg.weekends) ? cfg.weekends : [6];
  for (let i = 0; i < 7; i++) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "nt-wk-chip" + (wkArr.includes(i) ? " act" : "");
    btn.dataset.wd = String(i);
    btn.textContent = wkNames[i];
    btn.addEventListener("click", async () => {
      const cur = Array.isArray(cfg.weekends) ? [...cfg.weekends] : [6];
      const p = cur.indexOf(i);
      if (p >= 0) { if (cur.length > 1) cur.splice(p, 1); }
      else cur.push(i);
      cfg.weekends = cur;
      await persistStoreKey("cal_cfg_v4", cfg, false);
      syncDesignDrawerActiveStates();
      renderCalendar();
    });
    wkBox.appendChild(btn);
  }
}

function syncDesignDrawerActiveStates() {
  document.querySelectorAll("#ntLayoutGrid .nt-lay-btn").forEach(b => {
    b.classList.toggle("act", b.getAttribute("data-layout-val") === (ntPrefs.pageLayout || "balanced"));
  });
  document.querySelectorAll("#ntClockPosGrid .nt-cpos-btn").forEach(b => {
    b.classList.toggle("act", b.getAttribute("data-cpos-val") === (ntPrefs.clockPos || "center"));
  });
  document.querySelectorAll("#ntWpGrid .nt-wp-item").forEach(b => {
    b.classList.toggle("act", b.dataset.wpId === (ntPrefs.wp || "auto"));
  });
  renderCustomWallpaperGallery();
  document.querySelectorAll("#ntThemeSeg .nt-seg-btn").forEach(b => {
    b.classList.toggle("act", b.getAttribute("data-theme-val") === (cfg.theme || "auto"));
  });
  document.querySelectorAll("#ntAccentSwatches .nt-swatch").forEach(b => {
    b.classList.toggle("act", Number(b.dataset.colIdx) === (Number(cfg.color) || 0));
  });
  document.querySelectorAll("#ntUiStyleGrid .nt-ui-card").forEach(b => {
    b.classList.toggle("act", b.dataset.uiId === (cfg.ui || "ios26"));
  });
  const wkArr = Array.isArray(cfg.weekends) ? cfg.weekends : [6];
  document.querySelectorAll("#ntWeekendChips .nt-wk-chip").forEach(b => {
    b.classList.toggle("act", wkArr.includes(Number(b.dataset.wd)));
  });

  document.getElementById("ntChkSecSearch").checked = ntPrefs.sections.search;
  document.getElementById("ntChkSecLinks").checked = ntPrefs.sections.links;
  document.getElementById("ntChkAutoAtm").checked = !!cfg.autoAtm;
  document.getElementById("ntChkAutoFest").checked = cfg.autoFestive !== false;
  document.getElementById("ntChkShowG").checked = cfg.showG !== false;
  document.getElementById("ntChkClockWeather").checked = ntPrefs.showClockWeather !== false;
  document.getElementById("ntChkShowSec").checked = ntPrefs.showSec;

  document.getElementById("ntFontSel").value = cfg.font || "vazirmatn";
  const sc = Math.max(90, Math.min(116, Number(cfg.fontScale) || 100));
  document.getElementById("ntScaleRange").value = String(sc);
  document.getElementById("ntScaleVal").textContent = cfg.lang === "en" ? `${sc}%` : `${fa(sc)}٪`;
  document.querySelectorAll("#ntScalePresets .nt-mini-pill").forEach(b => {
    b.classList.toggle("act", Math.abs(Number(b.getAttribute("data-fs")) - sc) <= 2);
  });

  document.getElementById("ntLangSel").value = cfg.lang || "fa";
  document.getElementById("ntCalTypeSel").value = cfg.calType || "jalali";
  document.getElementById("ntFirstDaySel").value = String(cfg.firstDay || 0);
}

// ============================================================
// LIGHTWEIGHT CLOCK & HERO (Supports all 5 clock positions + pauses when hidden)
// ============================================================
function updateClockTick(forceFull = false) {
  const d = new Date();
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  const ss = String(d.getSeconds()).padStart(2, "0");
  const minSig = `${hh}:${mm}|${cfg.lang}`;

  if (ntPrefs.showSec) {
    document.getElementById("ntSec").textContent = fa(ss);
    document.getElementById("ntInlineTime").textContent = fa(`${hh}:${mm}:${ss}`);
  } else {
    document.getElementById("ntInlineTime").textContent = fa(`${hh}:${mm}`);
  }

  if (forceFull || minSig !== lastClockMinSig) {
    lastClockMinSig = minSig;
    document.getElementById("ntClock").textContent = fa(`${hh}:${mm}`);
    const hr = d.getHours();
    document.getElementById("ntGreeting").textContent = hr < 12
      ? tr("صبح بخیر ☀️", "بەیانی باش ☀️", "Good Morning ☀️")
      : (hr < 17
        ? tr("ظهر بخیر 🌤️", "نیوەڕۆ باش 🌤️", "Good Afternoon 🌤️")
        : (hr < 20 ? tr("عصر بخیر 🌇", "ئێوارە باش 🌇", "Good Evening 🌇") : tr("شب بخیر 🌙", "شەو باش 🌙", "Good Night 🌙")));
  }

  const daySig = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}|${cfg.calType}|${cfg.lang}`;
  if (forceFull || daySig !== lastHeroDateSig) {
    lastHeroDateSig = daySig;
    const jNow = toJ(d.getFullYear(), d.getMonth() + 1, d.getDate());
    const dateChanged = (jNow.jy !== tod.jy || jNow.jm !== tod.jm || jNow.jd !== tod.jd);
    if (dateChanged) {
      tod = jNow;
      sel = { ...tod };
      syncViewToCalType();
      renderCalendar();
      renderNotes();
    }

    const wdIdx = (d.getDay() + 1) % 7;
    const gStr = `${d.getDate()} ${EN_MONTHS[d.getMonth()]} ${d.getFullYear()}`;
    const faPrimary = `${WD_FA[wdIdx]}، ${fa(tod.jd)} ${FA_MONTHS[tod.jm - 1]} ${fa(tod.jy)}`;
    const kuPrimary = `${WD_KU[wdIdx]}، ${fa(tod.jd)}ی ${KU_MONTHS[tod.jm - 1]} ${fa(tod.jy + 1321)}`;
    const faShort = `${fa(tod.jd)} ${FA_MONTHS[tod.jm - 1]} ${fa(tod.jy)}`;
    const kuShort = `${fa(tod.jd)} ${KU_MONTHS[tod.jm - 1]} ${fa(tod.jy + 1321)}`;

    const ct = cfg.calType || "jalali";
    const altEl = document.getElementById("ntAltDates");
    let primaryStr = faPrimary;
    if (ct === "gregorian" || cfg.lang === "en") {
      primaryStr = `${WD_EN[wdIdx]}, ${gStr}`;
      altEl.innerHTML = `<span>${escText(faShort)}</span><span class="nt-alt-sep">•</span><span>${escText(kuShort)}</span>`;
    } else if (ct === "kurdish" || cfg.lang === "ku") {
      primaryStr = kuPrimary;
      altEl.innerHTML = `<span>${escText(faShort)}</span><span class="nt-alt-sep">•</span><span dir="ltr">${escText(gStr)}</span>`;
    } else {
      primaryStr = faPrimary;
      altEl.innerHTML = `<span>${escText(kuShort)}</span><span class="nt-alt-sep">•</span><span dir="ltr">${escText(gStr)}</span>`;
    }
    document.getElementById("ntPrimaryDate").textContent = primaryStr;
    document.getElementById("ntInlineDate").textContent = primaryStr;
  }
}

function restartClockTimer() {
  clearInterval(clockTimer);
  clockTimer = null;
  if (document.hidden || ntPrefs.clockPos === "hidden") return;
  const intervalMs = ntPrefs.showSec ? 1000 : 15000;
  clockTimer = setInterval(() => updateClockTick(false), intervalMs);
}

document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    clearInterval(clockTimer);
    clockTimer = null;
  } else {
    updateClockTick(true);
    restartClockTimer();
  }
});

// ============================================================
// CALENDAR ENGINE
// ============================================================
function syncViewToCalType() {
  const ct = cfg.calType || "jalali";
  const g = toG(sel.jy, sel.jm, sel.jd);
  if (ct === "gregorian") { vy = g.gy; vm = g.gm; }
  else if (ct === "kurdish") { vy = sel.jy + 1321; vm = sel.jm; }
  else { vy = sel.jy; vm = sel.jm; }
}

function normFaCity(s) {
  return String(s || "")
    .replace(/\([^)]*\)/g, "")
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/^استان\s+/, "")
    .replace(/\s+/g, " ")
    .trim();
}

function getEffectiveRemoteHolidays() {
  const remote = safeJson(storeMap[REMOTE_IR_HOL_KEY], null);
  if (remote && typeof remote === "object") return remote;
  return (holidaysData && typeof holidaysData === "object") ? holidaysData : {};
}

function normJalaliDateKeyNt(raw) {
  const s = String(raw || "")
    .replace(/[۰-۹]/g, d => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .replace(/[٠-٩]/g, d => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
    .replace(/\//g, "-")
    .trim();
  const m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  return m ? `${parseInt(m[1], 10)}-${parseInt(m[2], 10)}-${parseInt(m[3], 10)}` : "";
}

function getEmergencyHolidaysForDay(jy, jm, jd) {
  const holObj = getEffectiveRemoteHolidays();
  const emgMap = (holObj && holObj.emergency && typeof holObj.emergency === "object") ? holObj.emergency : {};
  const targetKey = `${Number(jy)}-${Number(jm)}-${Number(jd)}`;
  const padKey = `${Number(jy)}-${String(Number(jm)).padStart(2, "0")}-${String(Number(jd)).padStart(2, "0")}`;
  let list = [];
  if (Array.isArray(emgMap[targetKey])) list = list.concat(emgMap[targetKey]);
  if (padKey !== targetKey && Array.isArray(emgMap[padKey])) list = list.concat(emgMap[padKey]);
  if (!list.length) {
    for (const rk of Object.keys(emgMap)) {
      if (normJalaliDateKeyNt(rk) === targetKey && Array.isArray(emgMap[rk])) {
        list = list.concat(emgMap[rk]);
      }
    }
  }
  if (!list.length) return [];

  const cityRaw = (cfg && cfg.city ? cfg.city.split(",")[2] : "") || "";
  const userCity = normFaCity(cityRaw);
  const inferredProv = CITY_TO_PROVINCE[userCity] || "";
  const userProv = normFaCity((cfg && cfg.province) || inferredProv);

  return list.filter(item => {
    if (!item || !item.title) return false;
    const cities = Array.isArray(item.cities) ? item.cities.map(normFaCity).filter(Boolean) : [];
    if (!cities.length || cities.some(c => c === "سراسری" || c === "کل کشور" || c === "ایران" || c.toLowerCase() === "all")) {
      return true;
    }
    if (!userCity && !userProv) return true;
    return cities.some(c =>
      (userCity && (c.includes(userCity) || userCity.includes(c))) ||
      (userProv && (c.includes(userProv) || userProv.includes(c)))
    );
  });
}

function buildEmergencyCardHtml(items) {
  return items.map(it => {
    const scopeLbl = it.scope === "schools"
      ? tr("مدارس / غیرحضوری", "قوتابخانەکان", "Schools Only")
      : (it.scope === "offices"
        ? tr("ادارات و دستگاه‌ها", "فەرمانگەکان", "Offices Closed")
        : tr("تعطیلی اضطراری رسمی", "پشووی نائاسایی", "Emergency Holiday"));
    const citiesStr = Array.isArray(it.cities) && it.cities.length ? it.cities.join("، ") : tr("سراسری", "سەرتاسەری", "Nationwide");
    const srcStr = it.source ? ` • ${escText(it.source)}` : "";
    return `
      <div class="nt-emg-head">
        <span class="nt-emg-title">🚨 ${escText(it.title)}</span>
        <span class="nt-emg-scope">${escText(scopeLbl)}</span>
      </div>
      ${it.reason ? `<div class="nt-emg-reason"><b>${tr("علت تعطیلی:", "هۆکار:", "Reason:")}</b> ${escText(it.reason)}</div>` : ""}
      <div class="nt-emg-meta">
        <span>📍 ${tr("محدوده:", "ناوچە:", "Area:")} ${escText(citiesStr)}</span>
        <span>🤖 ${tr("تشخیص هوشمند", "پشکنینی زیرەک", "AI Sync")}${srcStr}</span>
      </div>
    `;
  }).join('<div class="nt-emg-divider"></div>');
}

function renderEmergencyHolidayBox(jy, jm, jd) {
  const box = document.getElementById("ntEmergencyHolBox");
  if (!box) return;
  const items = getEmergencyHolidaysForDay(jy, jm, jd);
  if (!items.length) {
    box.className = "nt-emg-box";
    box.innerHTML = "";
    return;
  }
  const anyFullHoliday = items.some(it => it.isHoliday !== false && it.scope !== "schools");
  box.className = "nt-emg-box show" + (anyFullHoliday ? "" : " scope-schools");
  box.innerHTML = buildEmergencyCardHtml(items);
}

let dismissedTopEmgSig = "";
function renderTopEmergencyBanner() {
  const banner = document.getElementById("ntTopEmergencyBanner");
  if (!banner) return;
  const todayItems = getEmergencyHolidaysForDay(tod.jy, tod.jm, tod.jd);
  const tom = d2j(j2d(tod.jy, tod.jm, tod.jd) + 1);
  const tomItems = getEmergencyHolidaysForDay(tom.jy, tom.jm, tom.jd);

  const entries = [];
  if (todayItems.length) entries.push({ dayLbl: tr("امروز", "ئەمڕۆ", "Today"), j: { ...tod }, items: todayItems });
  if (tomItems.length) entries.push({ dayLbl: tr("فردا", "سبەی", "Tomorrow"), j: { ...tom }, items: tomItems });

  if (!entries.length) {
    banner.className = "nt-top-emg-banner";
    banner.innerHTML = "";
    return;
  }

  const sig = entries.map(e => `${e.j.jy}-${e.j.jm}-${e.j.jd}:${e.items.map(x => x.title).join("|")}`).join(";");
  if (sig === dismissedTopEmgSig) {
    banner.className = "nt-top-emg-banner";
    return;
  }

  const allItems = entries.flatMap(e => e.items);
  const anyFull = allItems.some(it => it.isHoliday !== false && it.scope !== "schools");
  banner.className = "nt-top-emg-banner show" + (anyFull ? "" : " scope-schools");
  banner.innerHTML = "";

  entries.forEach((entry, idx) => {
    const first = entry.items[0];
    const row = document.createElement("div");
    row.className = "nt-top-emg-row";

    const main = document.createElement("div");
    main.className = "nt-top-emg-main";
    const scopeLbl = first.scope === "schools"
      ? tr("مدارس / غیرحضوری", "قوتابخانەکان", "Schools Only")
      : (first.scope === "offices" ? tr("ادارات", "فەرمانگەکان", "Offices") : tr("تعطیلی اضطراری", "پشووی نائاسایی", "Emergency"));
    const citiesStr = Array.isArray(first.cities) && first.cities.length ? first.cities.join("، ") : tr("سراسری", "سەرتاسەری", "Nationwide");
    const subParts = [first.reason, `📍 ${citiesStr}`, first.source ? `🤖 ${first.source}` : ""].filter(Boolean);

    main.innerHTML = `
      <span style="font-size:20px;line-height:1">🚨</span>
      <div class="nt-top-emg-txt">
        <div class="nt-top-emg-title">${escText(entry.dayLbl)}: ${escText(first.title)}${entry.items.length > 1 ? ` (+${fa(entry.items.length - 1)})` : ""}</div>
        <div class="nt-top-emg-sub">${escText(subParts.join(" • "))}</div>
      </div>
    `;
    main.addEventListener("click", () => {
      sel = { ...entry.j };
      syncViewToCalType();
      renderCalendar();
      renderNotes();
      document.getElementById("ntCard-cal")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });

    const acts = document.createElement("div");
    acts.className = "nt-top-emg-acts";
    const badge = document.createElement("span");
    badge.className = "nt-emg-scope";
    badge.textContent = scopeLbl;
    acts.appendChild(badge);

    if (idx === 0) {
      const closeBtn = document.createElement("button");
      closeBtn.type = "button";
      closeBtn.className = "nt-mini-btn";
      closeBtn.textContent = "✕";
      closeBtn.title = tr("بستن موقت هشدار", "داخستنی کاتی", "Dismiss");
      closeBtn.addEventListener("click", () => {
        dismissedTopEmgSig = sig;
        banner.className = "nt-top-emg-banner";
      });
      acts.appendChild(closeBtn);
    }

    row.appendChild(main);
    row.appendChild(acts);
    banner.appendChild(row);
  });
}

async function syncRemoteIrHolidays(force = false) {
  const lastTs = Number(storeMap[REMOTE_IR_HOL_TS_KEY] || 0);
  const curObj = safeJson(storeMap[REMOTE_IR_HOL_KEY], null);
  const hasEmg = !!(curObj && curObj.emergency && Object.keys(curObj.emergency).length > 0);
  if (!force && hasEmg && (Date.now() - lastTs < 15 * 60 * 1000)) return false;
  if (!force && !hasEmg && (Date.now() - lastTs < 3 * 60 * 1000) && curObj) return false;
  const btn = document.getElementById("btnCalSyncHol");
  if (btn && force) { btn.disabled = true; btn.textContent = "⏳"; }
  let updated = false;
  try {
    const bust = Date.now();
    const urls = [
      `https://siavicii.github.io/SmartCalender-PWA/holidays.json?t=${bust}`,
      `https://siavicii.github.io/SmartCalender/holidays.json?t=${bust}`,
      `https://raw.githubusercontent.com/Siavicii/SmartCalender-Android/main/holidays.json?t=${bust}`,
      `https://raw.githubusercontent.com/Siavicii/SmartCal-Android/main/holidays.json?t=${bust}`,
      `https://raw.githubusercontent.com/Siavicii/SmartCalender-PWA/main/holidays.json?t=${bust}`,
      `https://raw.githubusercontent.com/Siavicii/SmartCalender/main/holidays.json?t=${bust}`,
      `https://cdn.jsdelivr.net/gh/Siavicii/SmartCalender-Android@main/holidays.json?t=${bust}`,
      `https://cdn.jsdelivr.net/gh/Siavicii/SmartCal-Android@main/holidays.json?t=${bust}`,
      `https://cdn.jsdelivr.net/gh/Siavicii/SmartCalender-PWA@main/holidays.json?t=${bust}`,
      `https://cdn.jsdelivr.net/gh/Siavicii/SmartCalender@main/holidays.json?t=${bust}`
    ];
    const raws = await Promise.all(urls.map(u => proxyFetchBg(u, null, 7000)));
    const docs = raws.map(r => safeJson(r, null)).filter(d => d && typeof d === "object" && !Array.isArray(d));
    if (docs.length) {
      const merged = {};
      const mergedEmg = {};
      const pushEmg = (emgObj) => {
        if (!emgObj || typeof emgObj !== "object") return;
        for (const rawDk of Object.keys(emgObj)) {
          const dk = normJalaliDateKeyNt(rawDk);
          if (!dk) continue;
          const arr = emgObj[rawDk];
          if (!Array.isArray(arr) || !arr.length) continue;
          if (!mergedEmg[dk]) mergedEmg[dk] = [];
          for (const it of arr) {
            if (!it || !it.title) continue;
            const sig = normFaCity(it.title) + "|" + (Array.isArray(it.cities) ? it.cities.map(normFaCity).sort().join(",") : "");
            if (!mergedEmg[dk].some(ex => (normFaCity(ex.title) + "|" + (Array.isArray(ex.cities) ? ex.cities.map(normFaCity).sort().join(",") : "")) === sig)) {
              mergedEmg[dk].push(it);
            }
          }
        }
      };
      for (const d of docs) {
        for (const k of Object.keys(d)) {
          if (/^\d{4}$/.test(k) && d[k] && typeof d[k] === "object" && !merged[k]) merged[k] = d[k];
        }
        if (d._meta && !merged._meta) merged._meta = d._meta;
        pushEmg(d.emergency);
      }
      if (Object.keys(mergedEmg).length === 0 && curObj && curObj.emergency) {
        pushEmg(curObj.emergency);
      }
      merged.emergency = mergedEmg;
      storeMap[REMOTE_IR_HOL_KEY] = JSON.stringify(merged);
      storeMap[REMOTE_IR_HOL_TS_KEY] = String(Date.now());
      selfWriteDepth++;
      try {
        await chrome.storage.local.set({ [STORAGE_KEY]: { ...storeMap } });
      } finally {
        setTimeout(() => { selfWriteDepth = Math.max(0, selfWriteDepth - 1); }, 80);
      }
      updated = true;
      renderCalendar();
      renderTopEmergencyBanner();
    }
  } catch (e) {}
  if (btn && force) {
    btn.disabled = false;
    btn.textContent = updated ? "✅" : "🔄";
    if (updated) setTimeout(() => { if (btn) btn.textContent = "🔄"; }, 1400);
  }
  return updated;
}

function getEventsForJalali(jy, jm, jd, includeEmergency = true) {
  const key = `${jm}-${jd}`;
  const fullKey = `${jy}-${jm}-${jd}`;
  const out = [];
  const pushUnique = (title, isHol) => {
    if (title && !out.some(x => x[0] === title)) out.push([title, isHol ? 1 : 0]);
  };
  if (FIXED_IR_EV[key]) FIXED_IR_EV[key].forEach(e => pushUnique(e[0], e[1]));

  const remoteHol = getEffectiveRemoteHolidays();
  const yrMap = (holidaysData && holidaysData[String(jy)]) || (remoteHol && remoteHol[String(jy)]);
  if (yrMap && Array.isArray(yrMap[key])) {
    yrMap[key].forEach(e => pushUnique(e[0], e[1]));
  }
  if (includeEmergency) {
    const emgItems = getEmergencyHolidaysForDay(jy, jm, jd);
    emgItems.forEach(it => {
      const isH = 1;
      const lbl = it.reason ? `🚨 ${it.title} (${it.reason})` : `🚨 ${it.title}`;
      pushUnique(lbl, isH);
    });
  }
  const userEv = safeJson(storeMap["cal_user_ev_v11"], null);
  if (userEv && Array.isArray(userEv[fullKey])) {
    userEv[fullKey].forEach(e => pushUnique(Array.isArray(e) ? e[0] : String(e), Array.isArray(e) ? e[1] : 0));
  }
  const birth = safeJson(storeMap["cal_birth_v1"], null);
  if (birth && Number(birth.m) === jm && Number(birth.d) === jd) {
    pushUnique(tr("🎂 سالروز تولد شما", "🎂 ڕۆژی لەدایکبوونت", "🎂 Your Birthday"), 0);
  }
  return out;
}

function renderCalendar() {
  const ct = cfg.calType || "jalali";
  const fDay = Number(cfg.firstDay || 0);
  const weekends = Array.isArray(cfg.weekends) ? cfg.weekends : [6];
  const wdShorts = cfg.lang === "en" ? WD_SHORT_EN : ((ct === "kurdish" || cfg.lang === "ku") ? WD_SHORT_KU : WD_SHORT_FA);

  const wdEl = document.getElementById("ntCalWeekdays");
  wdEl.innerHTML = "";
  for (let i = 0; i < 7; i++) {
    const wi = (fDay + i) % 7;
    const divEl = document.createElement("div");
    divEl.className = "nt-wd" + (weekends.includes(wi) ? " hol" : "");
    divEl.textContent = wdShorts[wi];
    wdEl.appendChild(divEl);
  }

  const gridEl = document.getElementById("ntCalGrid");
  gridEl.innerHTML = "";
  const frag = document.createDocumentFragment();

  const isGreg = (ct === "gregorian");
  const isKu = (ct === "kurdish");
  const jyActive = isKu ? (vy - 1321) : vy;
  const len = isGreg ? new Date(vy, vm, 0).getDate() : mLen(jyActive, vm);
  const rawFw = isGreg ? ((new Date(vy, vm - 1, 1).getDay() + 1) % 7) : satWDay(jyActive, vm, 1);
  const offset = (rawFw - fDay + 7) % 7;

  document.getElementById("ntCalTitle").textContent = isGreg
    ? `${EN_MONTHS[vm - 1]} ${vy}`
    : `${(isKu || cfg.lang === "ku") ? KU_MONTHS[vm - 1] : FA_MONTHS[vm - 1]} ${fa(vy)}`;

  for (let i = 0; i < offset; i++) frag.appendChild(document.createElement("div"));

  const gNow = new Date();
  const gSel = toG(sel.jy, sel.jm, sel.jd);

  for (let d = 1; d <= len; d++) {
    const wi = (rawFw + d - 1) % 7;
    const jObj = isGreg ? toJ(vy, vm, d) : { jy: jyActive, jm: vm, jd: d };
    const gObj = isGreg ? { gy: vy, gm: vm, gd: d } : toG(jyActive, vm, d);
    const evs = getEventsForJalali(jObj.jy, jObj.jm, jObj.jd);
    const isHol = weekends.includes(wi) || evs.some(e => e[1]);
    const isTod = isGreg
      ? (vy === gNow.getFullYear() && vm === (gNow.getMonth() + 1) && d === gNow.getDate())
      : (jObj.jy === tod.jy && jObj.jm === tod.jm && jObj.jd === tod.jd);
    const isSel = isGreg
      ? (vy === gSel.gy && vm === gSel.gm && d === gSel.gd)
      : (jObj.jy === sel.jy && jObj.jm === sel.jm && jObj.jd === sel.jd);

    const nKey = `${jObj.jy}-${jObj.jm}-${jObj.jd}`;
    const hasNotes = Array.isArray(notes[nKey]) && notes[nKey].length > 0;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "nt-day" + (isHol ? " hol" : "") + (isTod ? " tod" : "") + (isSel ? " sel" : "");

    const numSpan = document.createElement("span");
    numSpan.textContent = isGreg ? String(d) : fa(d);
    btn.appendChild(numSpan);

    if (cfg.showG !== false) {
      const subSpan = document.createElement("span");
      subSpan.className = "nt-d-sub";
      subSpan.textContent = isGreg ? fa(jObj.jd) : String(gObj.gd);
      btn.appendChild(subSpan);
    }

    if (evs.length || hasNotes) {
      const dots = document.createElement("span");
      dots.className = "nt-day-dots";
      if (evs.length) {
        const dt = document.createElement("span");
        dt.className = "nt-dot" + (evs.some(e => e[1]) ? " hol" : "");
        dots.appendChild(dt);
      }
      if (hasNotes) {
        const dt = document.createElement("span");
        dt.className = "nt-dot note";
        dots.appendChild(dt);
      }
      btn.appendChild(dots);
    }

    btn.addEventListener("click", () => {
      sel = { ...jObj };
      renderCalendar();
      renderNotes();
    });
    frag.appendChild(btn);
  }
  gridEl.appendChild(frag);

  renderEmergencyHolidayBox(sel.jy, sel.jm, sel.jd);
  const selEvs = getEventsForJalali(sel.jy, sel.jm, sel.jd, false);
  const hasSelEmg = getEmergencyHolidaysForDay(sel.jy, sel.jm, sel.jd).length > 0;
  const selLabel = `${fa(sel.jd)} ${(isKu || cfg.lang === "ku") ? KU_MONTHS[sel.jm - 1] : FA_MONTHS[sel.jm - 1]} ${fa(isKu ? sel.jy + 1321 : sel.jy)}`;
  document.getElementById("ntCalSelLbl").textContent = `${tr("مناسبت‌های", "بۆنەکانی", "Events for")} ${selLabel}:`;
  const evListEl = document.getElementById("ntCalEvList");
  if (selEvs.length) {
    evListEl.innerHTML = selEvs.map(e => `<div class="${e[1] ? "nt-ev-hol" : ""}">• ${escText(e[0])}</div>`).join("");
  } else if (!hasSelEmg) {
    evListEl.textContent = tr("مناسبت رسمی ثبت نشده است.", "هیچ بۆنەیەک تۆمار نەکراوە.", "No official events on this day.");
  } else {
    evListEl.innerHTML = "";
  }
}

// ============================================================
// FULL-FEATURED SMART NOTES & TASKS STUDIO
// ============================================================
function normNote(item) {
  if (typeof item === "string") return { t: item, tm: "", cat: "شخصی", prio: "normal", col: "", clDone: [], pin: false, done: false, fired: false };
  return { cat: "شخصی", prio: "normal", col: "", clDone: [], pin: false, done: false, fired: false, ...item };
}

function parseSmartNoteInput(rawText) {
  const text = String(rawText || "").trim();
  let targetDate = { ...sel };
  let timeStr = "";
  let cat = "";
  let prio = "";

  if (/چک|قسط|وام|پرداخت|بانک|فاکتور|بیمه/.test(text)) cat = "مالی";
  else if (/جلسه|قرار|پروژه|گزارش|اداره|meeting|work/i.test(text)) cat = "کاری";
  else if (/خرید|مارکت|فروشگاه|نان|میوه|buy|shop/i.test(text)) cat = "خرید";
  else if (/دکتر|فوری|ضروری|#مهم|urgent|important/i.test(text)) { cat = "مهم"; prio = "high"; }

  const norm = text
    .replace(/[۰-۹]/g, d => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .replace(/[٠-٩]/g, d => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
    .replace(/ي/g, "ی").replace(/ك/g, "ک").replace(/\s+/g, " ");
  const low = norm.toLowerCase();
  const todayJdn = j2d(tod.jy, tod.jm, tod.jd);

  if (norm.includes("پس فردا") || low.includes("day after tomorrow")) targetDate = d2j(todayJdn + 2);
  else if (norm.includes("فردا") || norm.includes("سبەی") || low.includes("tomorrow")) targetDate = d2j(todayJdn + 1);
  else if (norm.includes("امروز") || norm.includes("ئەمڕۆ") || /\btoday\b/.test(low)) targetDate = { ...tod };
  else if (/هفته\s*(دیگه|دیگر|بعد|آینده)|next week/i.test(norm)) targetDate = d2j(todayJdn + 7);

  const tmM = norm.match(/ساعت\s*(\d{1,2})(?::(\d{2}))?(?:\s*و\s*(نیم|ربع))?\s*(صبح|ظهر|عصر|شب)?/)
           || low.match(/\bat\s*(\d{1,2})(?::(\d{2}))?\s*(am|pm)?\b/);
  if (tmM) {
    let hh = parseInt(tmM[1], 10);
    let mm = tmM[2] ? parseInt(tmM[2], 10) : 0;
    if (tmM[3] === "نیم") mm = 30;
    else if (tmM[3] === "ربع") mm = 15;
    const period = tmM[4] || (tmM[3] === "am" || tmM[3] === "pm" ? tmM[3] : "");
    if ((period === "عصر" || period === "شب" || period === "pm") && hh < 12) hh += 12;
    if (period === "ظهر" && hh < 11) hh += 12;
    if (period === "am" && hh === 12) hh = 0;
    if (hh >= 0 && hh <= 23 && mm >= 0 && mm <= 59) {
      timeStr = String(hh).padStart(2, "0") + ":" + String(mm).padStart(2, "0");
    }
  }
  return { date: targetDate, time: timeStr, cat, prio };
}

function trCatName(c) {
  const map = {
    "شخصی": tr("شخصی","کەسی","Personal"),
    "کاری": tr("کاری","کار","Work"),
    "مالی": tr("مالی","دارایی","Finance"),
    "خرید": tr("خرید","کڕین","Shopping"),
    "مهم":  tr("مهم","گرنگ","Important")
  };
  return map[c] || c;
}

function openNoteEditModal(key, idx) {
  const raw = notes[key]?.[idx];
  if (!raw) return;
  const n = normNote(raw);
  editingNoteRef = { key, idx };
  document.getElementById("ntEditNoteTxt").value = n.t || "";
  document.getElementById("ntEditNoteCat").value = n.cat || "شخصی";
  document.getElementById("ntEditNotePrio").value = n.prio || "normal";
  document.getElementById("ntEditNoteTime").value = n.tm || "";
  document.getElementById("ntEditNotePin").checked = !!n.pin;
  const modal = document.getElementById("ntNoteEditModal");
  modal.inert = false;
  modal.classList.add("open");
  document.getElementById("ntEditNoteTxt").focus();
}

function closeNoteEditModal() {
  const modal = document.getElementById("ntNoteEditModal");
  if (document.activeElement && modal.contains(document.activeElement)) document.activeElement.blur();
  modal.inert = true;
  modal.classList.remove("open");
  editingNoteRef = null;
}

function renderNotes() {
  const q = (document.getElementById("ntNoteSearchInp")?.value || "").trim().toLowerCase();
  const selKey = `${sel.jy}-${sel.jm}-${sel.jd}`;
  const flat = [];

  Object.keys(notes).forEach(k => {
    const parts = k.split("-").map(Number);
    if (parts.length !== 3 || parts.some(isNaN)) return;
    const [y, m, d] = parts;
    const arr = Array.isArray(notes[k]) ? notes[k] : [];
    arr.forEach((raw, idx) => {
      flat.push({ k, idx, y, m, d, jdn: j2d(y, m, d), ...normNote(raw) });
    });
  });

  // Progress bar reflects current scope (selected day if on selday, else all notes)
  const scopeList = (currentNoteFilter === "selday") ? flat.filter(x => x.k === selKey) : flat;
  const totalInScope = scopeList.length;
  const doneInScope = scopeList.filter(x => x.done).length;
  const openInScope = totalInScope - doneInScope;
  const pct = totalInScope ? Math.round((doneInScope / totalInScope) * 100) : 0;

  document.getElementById("ntNotesBadge").textContent = fa(openInScope);
  document.getElementById("ntNotesProgPct").textContent = cfg.lang === "en" ? `${pct}%` : `${fa(pct)}٪`;
  document.getElementById("ntNotesProgBar").style.width = `${pct}%`;

  const filtered = flat.filter(it => {
    if (q && !String(it.t || "").toLowerCase().includes(q) && !String(it.cat || "").toLowerCase().includes(q)) return false;
    if (currentNoteFilter === "selday" && it.k !== selKey) return false;
    if (currentNoteFilter === "active" && it.done) return false;
    if (currentNoteFilter === "done" && !it.done) return false;
    if (currentNoteFilter === "pinned" && !it.pin) return false;
    if (currentNoteFilter === "high" && it.prio !== "high") return false;
    if (currentNoteFilter === "alarm" && !it.tm) return false;
    return true;
  });

  const prioW = p => p === "high" ? 3 : (p === "med" ? 2 : 1);
  filtered.sort((a, b) => (a.done ? 1 : 0) - (b.done ? 1 : 0) || (b.pin ? 1 : 0) - (a.pin ? 1 : 0) || prioW(b.prio) - prioW(a.prio) || b.jdn - a.jdn);

  const box = document.getElementById("ntNotesList");
  box.innerHTML = "";
  if (!filtered.length) {
    const empty = document.createElement("div");
    empty.className = "nt-empty";
    empty.textContent = q
      ? tr("یادداشتی با این عبارت پیدا نشد.", "هیچ تێبینییەک نەدۆزرایەوە.", "No matching notes found.")
      : (currentNoteFilter === "selday"
        ? tr("برای این روز یادداشتی ثبت نشده است. از کادر بالا ثبت کنید.", "هیچ تێبینییەک بۆ ئەم ڕۆژە نییە.", "No notes for this day yet.")
        : tr("موردی در این فیلتر وجود ندارد.", "هیچ شتێک لەم فلتەرەدا نییە.", "No notes in this filter."));
    box.appendChild(empty);
    return;
  }

  const isKu = (cfg.calType === "kurdish" || cfg.lang === "ku");
  const mArr = isKu ? KU_MONTHS : FA_MONTHS;
  const frag = document.createDocumentFragment();

  filtered.forEach(item => {
    const card = document.createElement("div");
    const prioCls = item.prio === "high" ? " prio-high" : (item.prio === "med" ? " prio-med" : "");
    card.className = "nt-note-card" + (item.done ? " done" : "") + prioCls;

    const top = document.createElement("div");
    top.className = "nt-nc-top";

    const left = document.createElement("div");
    left.className = "nt-nc-left";

    const chk = document.createElement("input");
    chk.type = "checkbox";
    chk.className = "nt-note-chk";
    chk.checked = !!item.done;
    chk.addEventListener("change", async () => {
      const target = normNote(notes[item.k][item.idx]);
      target.done = chk.checked;
      notes[item.k][item.idx] = target;
      await persistStoreKey("cal_notes_v4", notes, true);
      renderNotes();
    });

    const bodyDiv = document.createElement("div");
    bodyDiv.className = "nt-note-body";
    const lines = String(item.t || "").split("\n");
    const hasCl = lines.some(l => l.trim().startsWith("- ") || l.trim().startsWith("* "));
    if (hasCl) {
      const clDone = Array.isArray(item.clDone) ? item.clDone : [];
      lines.forEach((ln, lIdx) => {
        const trm = ln.trim();
        if (trm.startsWith("- ") || trm.startsWith("* ")) {
          const lbl = document.createElement("label");
          lbl.className = "nt-cl-row" + (clDone.includes(lIdx) ? " checked" : "");
          const cb = document.createElement("input");
          cb.type = "checkbox";
          cb.checked = clDone.includes(lIdx);
          cb.addEventListener("change", async () => {
            const target = normNote(notes[item.k][item.idx]);
            if (!Array.isArray(target.clDone)) target.clDone = [];
            const p = target.clDone.indexOf(lIdx);
            if (p >= 0) target.clDone.splice(p, 1);
            else target.clDone.push(lIdx);
            notes[item.k][item.idx] = target;
            await persistStoreKey("cal_notes_v4", notes, false);
            renderNotes();
          });
          const sp = document.createElement("span");
          sp.textContent = trm.slice(2);
          lbl.appendChild(cb);
          lbl.appendChild(sp);
          bodyDiv.appendChild(lbl);
        } else if (trm) {
          const hd = document.createElement("div");
          hd.style.fontWeight = "700";
          hd.textContent = trm;
          bodyDiv.appendChild(hd);
        }
      });
    } else {
      bodyDiv.innerHTML = escText(item.t || "").replace(/#([\w\u0600-\u06FF]+)/g, '<span class="nt-note-tag">#$1</span>');
    }

    left.appendChild(chk);
    left.appendChild(bodyDiv);

    const acts = document.createElement("div");
    acts.className = "nt-nc-acts";

    const btnPin = document.createElement("button");
    btnPin.type = "button";
    btnPin.className = "nt-nc-btn";
    btnPin.textContent = item.pin ? "📌" : "📍";
    btnPin.title = tr("سنجاق", "پینکردن", "Pin");
    btnPin.addEventListener("click", async () => {
      const target = normNote(notes[item.k][item.idx]);
      target.pin = !target.pin;
      notes[item.k][item.idx] = target;
      await persistStoreKey("cal_notes_v4", notes, false);
      renderNotes();
    });

    const btnEdit = document.createElement("button");
    btnEdit.type = "button";
    btnEdit.className = "nt-nc-btn";
    btnEdit.textContent = "✏️";
    btnEdit.title = tr("ویرایش", "دەستکاری", "Edit");
    btnEdit.addEventListener("click", () => openNoteEditModal(item.k, item.idx));

    const btnDel = document.createElement("button");
    btnDel.type = "button";
    btnDel.className = "nt-nc-btn del";
    btnDel.textContent = "🗑️";
    btnDel.title = tr("حذف", "سڕینەوە", "Delete");
    btnDel.addEventListener("click", async () => {
      notes[item.k].splice(item.idx, 1);
      if (!notes[item.k].length) delete notes[item.k];
      await persistStoreKey("cal_notes_v4", notes, true);
      renderCalendar();
      renderNotes();
    });

    acts.appendChild(btnPin);
    acts.appendChild(btnEdit);
    acts.appendChild(btnDel);

    top.appendChild(left);
    top.appendChild(acts);
    card.appendChild(top);

    const meta = document.createElement("div");
    meta.className = "nt-nc-meta";

    if (currentNoteFilter !== "selday") {
      const dBtn = document.createElement("button");
      dBtn.type = "button";
      dBtn.className = "nt-meta-pill date-link";
      const dispY = cfg.calType === "kurdish" ? (item.y + 1321) : item.y;
      dBtn.textContent = `📅 ${fa(item.d)} ${mArr[item.m - 1]} ${fa(dispY)}`;
      dBtn.addEventListener("click", () => {
        sel = { jy: item.y, jm: item.m, jd: item.d };
        syncViewToCalType();
        renderCalendar();
      });
      meta.appendChild(dBtn);
    }

    const catP = document.createElement("span");
    catP.className = "nt-meta-pill";
    catP.textContent = trCatName(item.cat || "شخصی");
    meta.appendChild(catP);

    if (item.prio === "high") {
      const pP = document.createElement("span");
      pP.className = "nt-meta-pill prio";
      pP.textContent = "🔥 " + tr("فوری", "خێرا", "Urgent");
      meta.appendChild(pP);
    }
    if (item.tm) {
      const tP = document.createElement("span");
      tP.className = "nt-meta-pill alarm";
      tP.textContent = "⏰ " + fa(item.tm);
      meta.appendChild(tP);
    }

    card.appendChild(meta);
    frag.appendChild(card);
  });
  box.appendChild(frag);
}

// ============================================================
// RICH WEATHER & 4-DAY FORECAST ENGINE
// ============================================================
function getWeatherSvg(code, isDay) {
  const wrap = (inner) => `<svg viewBox="0 0 48 48" width="38" height="38" style="display:block">${inner}</svg>`;
  if (code === 0) {
    return isDay
      ? wrap(`<circle cx="24" cy="24" r="10" fill="#F59E0B"/><g stroke="#FBBF24" stroke-width="2.6" stroke-linecap="round"><line x1="24" y1="4" x2="24" y2="9"/><line x1="24" y1="39" x2="24" y2="44"/><line x1="4" y1="24" x2="9" y2="24"/><line x1="39" y1="24" x2="44" y2="24"/><line x1="10" y1="10" x2="13.5" y2="13.5"/><line x1="34.5" y1="34.5" x2="38" y2="38"/><line x1="38" y1="10" x2="34.5" y2="13.5"/><line x1="13.5" y1="34.5" x2="10" y2="38"/></g>`)
      : wrap(`<path d="M29.5 10.5A13.5 13.5 0 1 0 38.5 29.5 10.5 10.5 0 0 1 29.5 10.5Z" fill="#FBBF24"/><circle cx="15" cy="14" r="1.5" fill="#FEF08A"/><circle cx="36" cy="14" r="1.2" fill="#FEF08A"/>`);
  }
  if (code <= 3) {
    return isDay
      ? wrap(`<circle cx="18" cy="17" r="7.5" fill="#F59E0B"/><path d="M16 35H34A7 7 0 0 0 34 21 9.5 9.5 0 0 0 16.5 19 6.5 6.5 0 0 0 16 35Z" fill="#CBD5E1"/>`)
      : wrap(`<path d="M22 9A9 9 0 1 0 30 22 7 7 0 0 1 22 9Z" fill="#FBBF24"/><path d="M15 36H34A7 7 0 0 0 34 22 9.5 9.5 0 0 0 16.5 20 6.5 6.5 0 0 0 15 36Z" fill="#64748B"/>`);
  }
  if (code <= 48) {
    return wrap(`<path d="M14 26H34A6.5 6.5 0 0 0 34 13 9 9 0 0 0 17 12 6 6 0 0 0 14 26Z" fill="#94A3B8"/><g stroke="#CBD5E1" stroke-width="2.4" stroke-linecap="round"><line x1="10" y1="31" x2="38" y2="31"/><line x1="14" y1="37" x2="34" y2="37"/></g>`);
  }
  if (code <= 67 || (code >= 80 && code <= 82)) {
    return wrap(`<path d="M14 27H34A6.5 6.5 0 0 0 34 14 9 9 0 0 0 17 13 6 6 0 0 0 14 27Z" fill="#64748B"/><g stroke="#38BDF8" stroke-width="2.5" stroke-linecap="round"><line x1="17" y1="31" x2="14" y2="40"/><line x1="24" y1="31" x2="21" y2="40"/><line x1="31" y1="31" x2="28" y2="40"/></g>`);
  }
  if (code <= 77) {
    return wrap(`<path d="M14 27H34A6.5 6.5 0 0 0 34 14 9 9 0 0 0 17 13 6 6 0 0 0 14 27Z" fill="#94A3B8"/><circle cx="17" cy="35" r="2.2" fill="#BAE6FD"/><circle cx="24" cy="38" r="2.2" fill="#BAE6FD"/><circle cx="31" cy="35" r="2.2" fill="#BAE6FD"/>`);
  }
  return wrap(`<path d="M14 26H34A6.5 6.5 0 0 0 34 13 9 9 0 0 0 17 12 6 6 0 0 0 14 26Z" fill="#475569"/><polygon points="25,26 19,35 24,35 22,43 31,33 26,33" fill="#FACC15"/>`);
}

function weatherCodeToMeta(code, isDay) {
  if (code === 0) return [isDay ? "☀️" : "🌙", tr(isDay ? "آفتابی و صاف" : "صاف و مهتابی", "ساماڵ", "Clear Sky")];
  if (code <= 3) return [isDay ? "⛅" : "☁️", tr("نیمه‌ابری", "نیمچە هەوری", "Partly Cloudy")];
  if (code <= 48) return ["🌫️", tr("مه‌آلود", "تەمومژاوی", "Foggy")];
  if (code <= 67 || (code >= 80 && code <= 82)) return ["🌧️", tr("بارانی", "باراناوی", "Rainy")];
  if (code <= 77) return ["❄️", tr("برفی", "بەفراوی", "Snowy")];
  return ["⛈️", tr("رگبار و رعدوبرق", "هەورەبرووسکە", "Thunderstorm")];
}

const AQI_CACHE_TTL_MS = 3 * 60 * 60 * 1000;

function calcLinearAqi(val, breakpoints) {
  if (!isFinite(val) || val < 0) return null;
  for (const [cLo, cHi, iLo, iHi] of breakpoints) {
    if (val <= cHi) {
      return Math.round(((iHi - iLo) / (cHi - cLo)) * (Math.max(val, cLo) - cLo) + iLo);
    }
  }
  return 500;
}
function pm25ToUsAqi(pm25) {
  const c = Math.floor(Number(pm25) * 10) / 10;
  return calcLinearAqi(c, [
    [0.0, 9.0, 0, 50], [9.1, 35.4, 51, 100], [35.5, 55.4, 101, 150],
    [55.5, 125.4, 151, 200], [125.5, 225.4, 201, 300], [225.5, 325.4, 301, 400], [325.5, 500.4, 401, 500]
  ]);
}
function pm10ToUsAqi(pm10) {
  const c = Math.floor(Number(pm10));
  return calcLinearAqi(c, [
    [0, 54, 0, 50], [55, 154, 51, 100], [155, 254, 101, 150],
    [255, 354, 151, 200], [355, 424, 201, 300], [425, 504, 301, 400], [505, 604, 401, 500]
  ]);
}
function calcEpaNowCast(hourlyArr, currentVal) {
  const vals = [];
  if (Array.isArray(hourlyArr)) {
    for (const v of hourlyArr) {
      const n = Number(v);
      if (v !== null && v !== undefined && isFinite(n) && n >= 0) vals.push(n);
    }
  }
  const cur = (currentVal !== null && currentVal !== undefined && isFinite(Number(currentVal)) && Number(currentVal) >= 0)
    ? Number(currentVal) : null;
  if (cur !== null) {
    if (!vals.length || Math.abs(vals[vals.length - 1] - cur) > 0.2) vals.push(cur);
    else vals[vals.length - 1] = cur;
  }
  if (!vals.length) return null;
  const recent = vals.slice(-12);
  if (recent.length === 1) return recent[0];
  const cMax = Math.max(...recent), cMin = Math.min(...recent);
  if (cMax <= 0) return 0;
  const w = Math.max(0.5, cMin / cMax);
  let num = 0, den = 0;
  for (let i = 0; i < recent.length; i++) {
    const wt = Math.pow(w, recent.length - 1 - i);
    num += recent[i] * wt;
    den += wt;
  }
  const nowCast = den > 0 ? (num / den) : recent[recent.length - 1];
  if (cur !== null && cur < nowCast * 0.85) return (0.72 * cur) + (0.28 * nowCast);
  return nowCast;
}
function haversineKm(lat1, lon1, lat2, lon2) {
  const R = 6371, toRad = d => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1), dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
function readFreshAqiCacheObj(cityName) {
  const raw = safeJson(storeMap["aqi_cache_" + cityName], null);
  if (!raw || typeof raw !== "object") return null;
  const aqi = Number(raw.aqi);
  const ts = Number(raw.updatedAt || 0);
  if (!isFinite(aqi) || aqi < 0 || aqi > 500) return null;
  if (!ts || (Date.now() - ts) > AQI_CACHE_TTL_MS) return null;
  return raw;
}
function parseWaqiTsNt(timeObj) {
  if (!timeObj) return Date.now();
  if (typeof timeObj === "string") { const t = Date.parse(timeObj); return isFinite(t) ? t : Date.now(); }
  if (timeObj.iso) { const t = Date.parse(timeObj.iso); if (isFinite(t)) return t; }
  if (timeObj.s) {
    const tz = (typeof timeObj.tz === "string" && /^[+-]\d{2}:\d{2}$/.test(timeObj.tz)) ? timeObj.tz : "+03:30";
    const t = Date.parse(String(timeObj.s).replace(" ", "T") + tz);
    if (isFinite(t)) return t;
  }
  return Date.now();
}
function usAqiToPm25Nt(aqi) {
  const v = Number(aqi);
  if (!isFinite(v) || v < 0) return null;
  const bps = [[0.0,9.0,0,50],[9.1,35.4,51,100],[35.5,55.4,101,150],[55.5,125.4,151,200],[125.5,225.4,201,300],[225.5,325.4,301,500]];
  for (const [cl, ch, il, ih] of bps) {
    if (v <= ih) return Math.round((((v - il) / (ih - il)) * (ch - cl) + cl) * 10) / 10;
  }
  return 350;
}
async function fetchRealtimeAqiNt(lat, lon) {
  const latN = Number(lat), lonN = Number(lon), bust = Date.now();
  const cityNameCur = (cfg && cfg.city) ? (cfg.city.split(",")[2] || "تهران") : "تهران";
  const cachedAqiNt = readFreshAqiCacheObj(cityNameCur);
  const hasIqairKey = !!(cfg && cfg.iqairKey && String(cfg.iqairKey).trim());
  if (hasIqairKey) {
    if (cachedAqiNt && cachedAqiNt.source === "iqair" && (Date.now() - Number(cachedAqiNt.updatedAt || 0) < 15 * 60 * 1000)) {
      return cachedAqiNt;
    }
    const iqRaw = await proxyFetchBg(`https://api.airvisual.com/v2/nearest_city?lat=${latN}&lon=${lonN}&key=${encodeURIComponent(String(cfg.iqairKey).trim())}`, null, 9000);
    const iqData = iqRaw ? safeJson(iqRaw, null) : null;
    if (iqData && iqData.status === "success" && iqData.data?.current?.pollution) {
      const d = iqData.data, pol = d.current.pollution, stAqi = Number(pol.aqius);
      if (isFinite(stAqi) && stAqi >= 0 && stAqi <= 500) {
        const mainCode = String(pol.mainus || "p2").toLowerCase();
        const pm25 = (pol.p2 && isFinite(Number(pol.p2.conc))) ? Number(pol.p2.conc) : (mainCode === "p2" ? usAqiToPm25Nt(stAqi) : null);
        return {
          aqi: Math.round(stAqi),
          pm25,
          pm10: (pol.p1 && isFinite(Number(pol.p1.conc))) ? Number(pol.p1.conc) : null,
          source: "iqair",
          station: [d.city, d.state].filter(Boolean).filter((v, i, a) => a.indexOf(v) === i).join("، ").slice(0, 60),
          updatedAt: Date.now()
        };
      }
    }
  }
  const isInTehran = (latN >= 35.45 && latN <= 35.95 && lonN >= 51.00 && lonN <= 51.75);
  const hasCustomTok = !!(cfg && cfg.waqiToken && String(cfg.waqiToken).trim());
  const waqiTok = hasCustomTok ? encodeURIComponent(String(cfg.waqiToken).trim()) : "demo";
  const citySlugMap = { "تهران": "tehran", "کرج": "karaj", "مشهد": "mashhad", "اصفهان": "isfahan", "شیراز": "shiraz", "تبریز": "tabriz", "اهواز": "ahvaz", "رشت": "rasht", "قم": "qom", "یزد": "yazd" };
  const cityEnSlug = citySlugMap[cityNameCur] || (isInTehran ? "tehran" : "");
  const boundsUrl = `https://api.waqi.info/v2/map/bounds/?latlng=${(latN - 0.5).toFixed(3)},${(lonN - 0.5).toFixed(3)},${(latN + 0.5).toFixed(3)},${(lonN + 0.5).toFixed(3)}&token=${waqiTok}`;
  const searchUrl = (hasCustomTok && cityEnSlug) ? `https://api.waqi.info/search/?token=${waqiTok}&keyword=${encodeURIComponent(cityEnSlug)}` : "";
  const [tehranRaw, waqiRaw, searchRaw, boundsRaw, scRaw, omRaw] = await Promise.all([
    isInTehran ? proxyFetchBg("https://airnow.tehran.ir/", null, 6500) : Promise.resolve(null),
    proxyFetchBg(`https://api.waqi.info/feed/geo:${latN};${lonN}/?token=${waqiTok}`, null, hasCustomTok ? 8500 : 4500),
    searchUrl ? proxyFetchBg(searchUrl, null, 8500) : Promise.resolve(null),
    hasCustomTok ? proxyFetchBg(boundsUrl, null, 8500) : Promise.resolve(null),
    proxyFetchBg(`https://data.sensor.community/airrohr/v1/filter/area=${latN.toFixed(4)},${lonN.toFixed(4)},15`, null, 5500),
    proxyFetchBg(`https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${latN}&longitude=${lonN}&current=pm2_5,pm10,us_aqi&hourly=pm2_5,pm10&past_hours=12&forecast_hours=1&timezone=auto&_=${bust}`, null, 7500)
  ]);

  const active = [];
  const pushSt = (aqiVal, slat, slon, timeObj, name) => {
    const a = Number(aqiVal);
    if (!isFinite(a) || a < 0 || a > 500) return;
    const dist = (isFinite(slat) && isFinite(slon)) ? haversineKm(latN, lonN, slat, slon) : 0;
    if (!isFinite(dist) || dist > 95) return;
    const tObj = (timeObj && timeObj.stime) ? { s: timeObj.stime, tz: timeObj.tz } : timeObj;
    const ageMs = Math.abs(Date.now() - parseWaqiTsNt(tObj));
    if (ageMs > 24 * 3600 * 1000) return;
    active.push({ aqi: Math.round(a), dist, ageMs, name: String(name || "").slice(0, 60) });
  };

  const waqiData = waqiRaw ? safeJson(waqiRaw, null) : null;
  if (waqiData && waqiData.status === "ok" && waqiData.data && Array.isArray(waqiData.data.city?.geo)) {
    pushSt(waqiData.data.aqi, Number(waqiData.data.city.geo[0]), Number(waqiData.data.city.geo[1]), waqiData.data.time, waqiData.data.city?.name);
  }
  const searchData = searchRaw ? safeJson(searchRaw, null) : null;
  if (searchData && searchData.status === "ok" && Array.isArray(searchData.data)) {
    searchData.data.forEach(st => {
      if (Array.isArray(st.station?.geo) && st.station.geo.length >= 2) {
        pushSt(st.aqi, Number(st.station.geo[0]), Number(st.station.geo[1]), st.time, st.station?.name);
      }
    });
  }
  const boundsData = boundsRaw ? safeJson(boundsRaw, null) : null;
  if (boundsData && boundsData.status === "ok" && Array.isArray(boundsData.data)) {
    boundsData.data.forEach(st => pushSt(st.aqi, Number(st.lat), Number(st.lon), st.station?.time, st.station?.name));
  }
  if (active.length) {
    const fresh12 = active.filter(x => x.ageMs <= 12 * 3600 * 1000);
    const pool = fresh12.length ? fresh12 : active;
    pool.sort((a, b) => a.dist - b.dist);
    const chosen = pool[0];
    return { aqi: chosen.aqi, pm25: usAqiToPm25Nt(chosen.aqi), pm10: null, source: "station", station: chosen.name, updatedAt: Date.now() };
  }
  if (tehranRaw && tehranRaw.length > 300) {
    const toEn = s => String(s || "").replace(/[۰-۹]/g, d => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d))).replace(/[٠-٩]/g, d => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));
    const mLive = tehranRaw.match(/id="[^"]*lblAqi3h[^"]*"[^>]*>\s*([0-9۰-۹٠-٩]{1,3})\s*</i) || tehranRaw.match(/id="[^"]*lblAqi24h[^"]*"[^>]*>\s*([0-9۰-۹٠-٩]{1,3})\s*</i);
    if (mLive) {
      const av = Number(toEn(mLive[1]));
      if (isFinite(av) && av >= 5 && av <= 500) {
        return { aqi: Math.round(av), pm25: usAqiToPm25Nt(av), pm10: null, source: "station", station: tr("کنترل کیفیت هوای تهران", "کۆنترۆڵی هەوای تاران", "Tehran AQCC"), updatedAt: Date.now() };
      }
    }
  }
  const scArr = scRaw ? safeJson(scRaw, null) : null;
  if (Array.isArray(scArr) && scArr.length) {
    const pms = scArr.map(r => Number((r.sensordatavalues || []).find(v => v && v.value_type === "P2")?.value)).filter(v => isFinite(v) && v >= 0.5 && v <= 450).sort((a, b) => a - b);
    if (pms.length) {
      const med = Math.round(pms[Math.floor(pms.length / 2)] * 10) / 10;
      return { aqi: Math.round(pm25ToUsAqi(med)), pm25: med, pm10: null, source: "station", station: tr("سنسور محلی", "سێنسەری ناوخۆیی", "Local Sensor"), updatedAt: Date.now() };
    }
  }
  const omData = omRaw ? safeJson(omRaw, null) : null;
  if (omData && omData.current) {
    const curPm25 = omData.current.pm2_5, curPm10 = omData.current.pm10;
    const ncPm25 = calcEpaNowCast(omData.hourly?.pm2_5, curPm25);
    const ncPm10 = calcEpaNowCast(omData.hourly?.pm10, curPm10);
    const aqi25 = ncPm25 !== null ? pm25ToUsAqi(ncPm25) : null;
    const aqi10 = ncPm10 !== null ? pm10ToUsAqi(ncPm10) : null;
    let finalAqi = null;
    if (aqi25 !== null || aqi10 !== null) finalAqi = Math.max(aqi25 ?? 0, aqi10 ?? 0);
    else if (omData.current.us_aqi !== undefined && omData.current.us_aqi !== null && isFinite(Number(omData.current.us_aqi))) {
      finalAqi = Math.round(Number(omData.current.us_aqi));
    }
    if (finalAqi !== null && isFinite(finalAqi)) {
      return {
        aqi: Math.max(0, Math.min(500, Math.round(finalAqi))),
        pm25: curPm25 !== undefined && curPm25 !== null && isFinite(Number(curPm25)) ? Math.round(Number(curPm25) * 10) / 10 : null,
        pm10: curPm10 !== undefined && curPm10 !== null && isFinite(Number(curPm10)) ? Math.round(Number(curPm10) * 10) / 10 : null,
        source: "nowcast",
        station: "",
        updatedAt: Date.now()
      };
    }
  }
  return null;
}

function aqiInfo(v) {
  if (v <= 50)  return [tr("پاک", "پاک", "Good"), "#10B981", "rgba(16,185,129,0.16)"];
  if (v <= 100) return [tr("قابل قبول", "گونجاو", "Moderate"), "#F59E0B", "rgba(245,158,11,0.16)"];
  if (v <= 150) return [tr("ناسالم حساس", "ناتەندروست", "Sensitive"), "#F97316", "rgba(249,115,22,0.18)"];
  if (v <= 200) return [tr("ناسالم", "ناتەندروست", "Unhealthy"), "#EF4444", "rgba(239,68,68,0.18)"];
  return [tr("خطرناک", "مەترسیدار", "Hazardous"), "#DC2626", "rgba(220,38,38,0.24)"];
}

function renderCityChips() {
  const box = document.getElementById("ntCityChips");
  if (!box) return;
  const custom = safeJson(storeMap["cal_cities_v9"], []);
  const all = [...QUICK_CITIES, ...(Array.isArray(custom) ? custom : [])];
  const curName = String(cfg.city || "35.6892,51.3890,تهران").split(",")[2] || "تهران";
  box.innerHTML = "";
  all.forEach(c => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "nt-city-chip" + (c.n === curName ? " act" : "");
    b.textContent = c.n;
    b.addEventListener("click", async () => {
      cfg.city = `${c.lat},${c.lon},${c.n}`;
      cfg.province = c.p || CITY_TO_PROVINCE[normFaCity(c.n)] || "";
      await persistStoreKey("cal_cfg_v4", cfg, false);
      document.getElementById("ntCityPanel").classList.remove("open");
      renderWeatherFromStore();
      renderCalendar();
      renderTopEmergencyBanner();
      refreshWeatherOnly();
    });
    box.appendChild(b);
  });
}

function fmtTempHtmlNt(val) {
  const n = Math.round(Number(val));
  if (!isFinite(n)) return "--°";
  return `<span dir="ltr" style="unicode-bidi:isolate;display:inline-block">${n < 0 ? "−" : ""}${fa(Math.abs(n))}°</span>`;
}
function renderWeatherFromStore() {
  const [, , cityName] = String(cfg.city || "35.6892,51.3890,تهران").split(",");
  const exactArea = (cfg && cfg.exactLoc && cfg.exactLoc.area) ? cfg.exactLoc.area : (cityName || "تهران");
  const exactSub = (cfg && cfg.exactLoc && cfg.exactLoc.city && cfg.exactLoc.city !== exactArea) ? ` (${cfg.exactLoc.city})` : "";
  document.getElementById("ntWeatherCity").textContent = `🌤️ ${exactArea}${exactSub}`;
  const wData = safeJson(storeMap["w_cache_" + cityName], null);
  const aqiObj = readFreshAqiCacheObj(cityName);
  const aqiVal = aqiObj ? aqiObj.aqi : null;

  if (wData && (wData.current || wData.current_weather)) {
    const cur = wData.current || {};
    const cw = wData.current_weather || {};
    const temp = cur.temperature_2m ?? cw.temperature;
    const code = cur.weather_code ?? cw.weathercode ?? 0;
    const isDay = (cur.is_day ?? cw.is_day) !== undefined ? Number(cur.is_day ?? cw.is_day) === 1 : (new Date().getHours() >= 6 && new Date().getHours() < 18);
    const wind = cur.wind_speed_10m ?? cw.windspeed;
    const hum = cur.relative_humidity_2m;
    const feels = cur.apparent_temperature ?? temp;

    currentWeatherCodeNt = code;
    currentWeatherIsDayNt = isDay;
    const [wEmoji, desc] = weatherCodeToMeta(code, isDay);
    document.getElementById("ntWeatherSvg").innerHTML = getWeatherSvg(code, isDay);
    document.getElementById("ntWeatherTemp").innerHTML = fmtTempHtmlNt(temp);
    document.getElementById("ntWeatherDesc").textContent = desc;
    document.getElementById("ntCwIco").textContent = wEmoji;
    document.getElementById("ntCwTemp").innerHTML = fmtTempHtmlNt(temp);
    document.getElementById("ntCwCity").textContent = `${exactArea} • ${desc}`;
    document.getElementById("ntWeatherFeels").innerHTML = `${tr("دمای حسی:", "هەستپێکراو:", "Feels like:")} ${fmtTempHtmlNt(feels)}`;
    document.getElementById("ntWWind").textContent = wind !== undefined ? `${fa(Math.round(wind))} km/h` : "--";
    document.getElementById("ntWHum").textContent = hum !== undefined ? `${fa(Math.round(hum))}٪` : "--";

    if (wData.daily) {
      const dMax = wData.daily.temperature_2m_max || [];
      const dMin = wData.daily.temperature_2m_min || [];
      const dCodes = wData.daily.weather_code || wData.daily.weathercode || [];
      const dTimes = wData.daily.time || [];
      const dRain = wData.daily.precipitation_probability_max || [];
      const dRise = wData.daily.sunrise || [];
      const dSet = wData.daily.sunset || [];

      if (dMax.length && dMin.length) {
        document.getElementById("ntWeatherHiLo").innerHTML = `${fmtTempHtmlNt(dMax[0])} / ${fmtTempHtmlNt(dMin[0])}`;
      }
      if (dMax.length > 1 && dMin.length > 1) {
        const dtTom = new Date((dTimes[1] || "") + "T12:00:00");
        const wdTom = (cfg.lang === "en" ? WD_EN : (cfg.lang === "ku" ? WD_KU : WD_FA))[(dtTom.getDay() + 1) % 7] || tr("فردا", "سبەی", "Tomorrow");
        document.getElementById("ntCwTomLbl").textContent = wdTom;
        document.getElementById("ntCwTomVal").innerHTML = `${fmtTempHtmlNt(dMin[1])} ${tr("تا", "تا", "–")} ${fmtTempHtmlNt(dMax[1])}`;
      }
      if (dRise[0] && String(dRise[0]).includes("T")) {
        document.getElementById("ntWRise").textContent = fa(String(dRise[0]).split("T")[1].slice(0, 5));
      }
      if (dSet[0] && String(dSet[0]).includes("T")) {
        document.getElementById("ntWSet").textContent = fa(String(dSet[0]).split("T")[1].slice(0, 5));
      }

      const fBox = document.getElementById("ntWForecast");
      fBox.innerHTML = "";
      const wdNames = cfg.lang === "en" ? WD_EN : (cfg.lang === "ku" ? WD_KU : WD_FA);
      const count = Math.min(4, dTimes.length);
      for (let i = 0; i < count; i++) {
        const dt = new Date(dTimes[i] + "T12:00:00");
        const satIdx = (dt.getDay() + 1) % 7;
        const dName = i === 0 ? tr("امروز", "ئەمڕۆ", "Today") : (i === 1 ? tr("فردا", "سبەی", "Tomorrow") : wdNames[satIdx]);
        const [ico] = weatherCodeToMeta(dCodes[i] ?? 0, true);
        const rainPct = Number(dRain[i] || 0);
        const cell = document.createElement("div");
        cell.className = "nt-wf-day";
        cell.innerHTML = `
          <span class="nt-wf-name">${escText(dName)}</span>
          <span class="nt-wf-ico">${ico}</span>
          <span class="nt-wf-temps">${fmtTempHtmlNt(dMax[i])} / ${fmtTempHtmlNt(dMin[i])}</span>
          ${rainPct >= 15 ? `<span class="nt-wf-rain">💧 ${fa(rainPct)}٪</span>` : ""}
        `;
        fBox.appendChild(cell);
      }
    }
  } else {
    document.getElementById("ntWeatherSvg").innerHTML = getWeatherSvg(1, true);
  }

  const aqiPill = document.getElementById("ntWeatherAqiPill");
  const aqiV = document.getElementById("ntWeatherAqiVal");
  const aqiT = document.getElementById("ntWeatherAqiTxt");
  if (aqiVal !== null && aqiVal !== undefined && !isNaN(Number(aqiVal))) {
    const v = Math.round(Number(aqiVal));
    const [lbl, col, bg] = aqiInfo(v);
    aqiV.textContent = fa(v);
    aqiV.style.color = col;
    aqiT.textContent = lbl;
    aqiT.style.color = col;
    aqiPill.style.background = bg;
    aqiPill.style.borderColor = col + "66";
    const srcShort = aqiObj
      ? (aqiObj.source === "iqair" ? "IQAir" : (aqiObj.source === "station" ? tr("ایستگاه زمینی", "وێستگەی زەمینی", "Ground Sensor") : tr("لحظه‌ای NowCast", "ڕاستەوخۆ", "Live NowCast")))
      : "";
    const aqiSubEl = document.getElementById("ntWeatherAqiSub");
    if (aqiSubEl) {
      const subParts = [];
      if (aqiObj && aqiObj.pm25 != null && isFinite(Number(aqiObj.pm25))) subParts.push(`${cfg.lang === "en" ? "PM2.5" : "PM" + fa("2.5")}: ${fa(Math.round(Number(aqiObj.pm25)))}`);
      if (srcShort) subParts.push(srcShort);
      aqiSubEl.textContent = subParts.join(" • ");
    }
    const srcTip = aqiObj
      ? [
          srcShort,
          aqiObj.station || "",
          aqiObj.pm25 != null ? `PM2.5: ${aqiObj.pm25} µg/m³` : "",
          aqiObj.pm10 != null ? `PM10: ${aqiObj.pm10} µg/m³` : ""
        ].filter(Boolean).join(" • ")
      : "";
    aqiPill.title = srcTip;
    document.getElementById("ntCwDot").style.background = col;
    document.getElementById("ntCwAqiTxt").textContent = `${tr("کیفیت هوا", "کوالێتی هەوا", "AQI")} ${fa(v)} • ${lbl}`;
  } else {
    aqiV.textContent = "--";
    aqiV.style.color = "";
    aqiT.textContent = tr("نامشخص", "نادیار", "N/A");
    aqiT.style.color = "";
    const aqiSubEl = document.getElementById("ntWeatherAqiSub");
    if (aqiSubEl) aqiSubEl.textContent = "";
    aqiPill.style.background = "";
    aqiPill.style.borderColor = "";
    aqiPill.title = "";
    document.getElementById("ntCwDot").style.background = "#94A3B8";
    document.getElementById("ntCwAqiTxt").textContent = `${tr("کیفیت هوا", "کوالێتی هەوا", "AQI")} --`;
  }
  currentAqiNumNt = (aqiVal !== null && aqiVal !== undefined && !isNaN(Number(aqiVal))) ? Math.round(Number(aqiVal)) : null;
  applyNtAtmosphereSync();
}

// ============================================================
// VERTICAL STACKED LIVE MARKET + FULL ASSET SELECTOR + FIXED % CHANGES
// ============================================================
function getAssetSvg(ico) {
  const flag = (inner) => `<svg viewBox="0 0 36 26" width="32" height="23" style="border-radius:5px;border:1px solid rgba(148,163,184,0.3);display:block">${inner}</svg>`;
  const coin = (txt, c1, c2, fg = "#78350F") => `<svg viewBox="0 0 32 32" width="28" height="28" style="display:block"><defs><linearGradient id="cg_${ico}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/></linearGradient></defs><rect x="1" y="1" width="30" height="30" rx="9" fill="url(#cg_${ico})"/><text x="16" y="19.5" font-size="9.5" font-weight="900" fill="${fg}" text-anchor="middle">${txt}</text></svg>`;

  if (ico === "g18") return coin("18K", "#FDE047", "#D97706");
  if (ico === "g24") return coin("24K", "#FBBF24", "#B45309");
  if (ico === "emami") return coin("سکه", "#FEF08A", "#CA8A04");
  if (ico === "nim") return coin("½", "#FDE047", "#B45309");
  if (ico === "rob") return coin("¼", "#FEF08A", "#D97706");
  if (ico === "gerami") return coin("1g", "#FBBF24", "#92400E", "#FFFBEB");
  if (ico === "ounce") return coin("XAU", "#D97706", "#78350F", "#FEF08A");
  if (ico === "silver_g" || ico === "silver_oz") return coin("Ag", "#E2E8F0", "#64748B", "#0F172A");

  if (ico === "usd") return flag(`<rect width="36" height="26" fill="#FFF"/><rect y="0" width="36" height="2.5" fill="#B22234"/><rect y="5" width="36" height="2.5" fill="#B22234"/><rect y="10" width="36" height="2.5" fill="#B22234"/><rect y="15" width="36" height="2.5" fill="#B22234"/><rect y="20" width="36" height="2.5" fill="#B22234"/><rect width="16" height="14" fill="#3C3B6E"/>`);
  if (ico === "eur") return flag(`<rect width="36" height="26" fill="#003399"/><circle cx="18" cy="13" r="6.5" fill="none" stroke="#FFCC00" stroke-width="2" stroke-dasharray="1.8 2.4"/>`);
  if (ico === "gbp") return flag(`<rect width="36" height="26" fill="#012169"/><path d="M0,0 L36,26 M36,0 L0,26" stroke="#FFF" stroke-width="5"/><path d="M0,0 L36,26 M36,0 L0,26" stroke="#C8102E" stroke-width="2.4"/><path d="M18,0 V26 M0,13 H36" stroke="#FFF" stroke-width="7"/><path d="M18,0 V26 M0,13 H36" stroke="#C8102E" stroke-width="4"/>`);
  if (ico === "aed") return flag(`<rect x="10" y="0" width="26" height="8.7" fill="#00732F"/><rect x="10" y="8.7" width="26" height="8.7" fill="#FFF"/><rect x="10" y="17.4" width="26" height="8.6" fill="#000"/><rect width="10" height="26" fill="#FF0000"/>`);
  if (ico === "try") return flag(`<rect width="36" height="26" fill="#E30A17"/><circle cx="15" cy="13" r="6" fill="#FFF"/><circle cx="16.8" cy="13" r="4.8" fill="#E30A17"/><circle cx="22.5" cy="13" r="1.8" fill="#FFF"/>`);
  if (ico === "cad") return flag(`<rect width="9" height="26" fill="#F00"/><rect x="9" width="18" height="26" fill="#FFF"/><rect x="27" width="9" height="26" fill="#F00"/><circle cx="18" cy="13" r="4" fill="#F00"/>`);
  if (ico === "chf") return flag(`<rect width="36" height="26" fill="#D52B1E"/><rect x="15" y="6" width="6" height="14" fill="#FFF"/><rect x="11" y="10" width="14" height="6" fill="#FFF"/>`);
  if (ico === "aud") return flag(`<rect width="36" height="26" fill="#012169"/><rect width="15" height="11" fill="#C8102E"/><circle cx="26" cy="17" r="2.2" fill="#FFF"/><circle cx="28" cy="9" r="1.5" fill="#FFF"/>`);
  if (ico === "cny") return flag(`<rect width="36" height="26" fill="#DE2910"/><circle cx="9" cy="8" r="3" fill="#FFDE00"/><circle cx="15" cy="6" r="1.1" fill="#FFDE00"/><circle cx="16" cy="10" r="1.1" fill="#FFDE00"/>`);
  if (ico === "iqd1k") return flag(`<rect y="0" width="36" height="8.7" fill="#CE1126"/><rect y="8.7" width="36" height="8.7" fill="#FFF"/><rect y="17.4" width="36" height="8.6" fill="#000"/><circle cx="18" cy="13" r="2.2" fill="#007A3D"/>`);
  return coin("FX", "#3B82F6", "#1D4ED8", "#FFFFFF");
}

function loadMktPrefs() {
  const saved = safeJson(storeMap[MKT_PREFS_KEY], null);
  const map = new Map();
  if (Array.isArray(saved)) {
    saved.forEach((it, idx) => {
      if (it && it.ico) map.set(it.ico, { enabled: !!it.enabled, star: !!it.star, order: typeof it.order === "number" ? it.order : idx });
    });
  }
  return MKT_CATALOG.map((def, idx) => {
    const ov = map.get(def.ico);
    return { ...def, enabled: ov ? ov.enabled : def.enabled, star: ov ? ov.star : def.star, order: ov ? ov.order : idx };
  }).sort((a, b) => (b.star ? 1 : 0) - (a.star ? 1 : 0) || a.order - b.order);
}

async function saveMktPrefs(list) {
  const compact = list.map((it, i) => ({ ico: it.ico, enabled: !!it.enabled, star: !!it.star, order: i }));
  await persistStoreKey(MKT_PREFS_KEY, compact, false);
}

function renderMktSelectorPanel() {
  const box = document.getElementById("ntMktSelList");
  if (!box) return;
  const lang = cfg.lang || "fa";
  const list = loadMktPrefs();
  box.innerHTML = "";

  list.forEach((it, idx) => {
    const row = document.createElement("div");
    row.className = "nt-ms-row";

    const left = document.createElement("label");
    left.className = "nt-ms-left";
    const chk = document.createElement("input");
    chk.type = "checkbox";
    chk.checked = it.enabled;
    chk.addEventListener("change", async () => {
      it.enabled = chk.checked;
      await saveMktPrefs(list);
      renderMarketFromStore();
    });
    const nm = document.createElement("span");
    nm.className = "nt-ms-name";
    nm.textContent = it[lang] || it.fa;
    left.appendChild(chk);
    left.appendChild(nm);

    const ctrls = document.createElement("div");
    ctrls.className = "nt-ms-ctrls";

    const bStar = document.createElement("button");
    bStar.type = "button";
    bStar.className = "nt-mgr-btn";
    bStar.textContent = it.star ? "⭐" : "☆";
    bStar.addEventListener("click", async () => {
      it.star = !it.star;
      await saveMktPrefs(list);
      renderMktSelectorPanel();
      renderMarketFromStore();
    });

    const bUp = document.createElement("button");
    bUp.type = "button";
    bUp.className = "nt-mgr-btn";
    bUp.textContent = "⬆️";
    bUp.disabled = idx === 0;
    bUp.addEventListener("click", async () => {
      if (idx <= 0) return;
      [list[idx - 1], list[idx]] = [list[idx], list[idx - 1]];
      await saveMktPrefs(list);
      renderMktSelectorPanel();
      renderMarketFromStore();
    });

    const bDn = document.createElement("button");
    bDn.type = "button";
    bDn.className = "nt-mgr-btn";
    bDn.textContent = "⬇️";
    bDn.disabled = idx === list.length - 1;
    bDn.addEventListener("click", async () => {
      if (idx >= list.length - 1) return;
      [list[idx + 1], list[idx]] = [list[idx], list[idx + 1]];
      await saveMktPrefs(list);
      renderMktSelectorPanel();
      renderMarketFromStore();
    });

    ctrls.appendChild(bStar);
    ctrls.appendChild(bUp);
    ctrls.appendChild(bDn);
    row.appendChild(left);
    row.appendChild(ctrls);
    box.appendChild(row);
  });
}

function cleanNumStr(v) {
  const s = String(v ?? "0")
    .replace(/[۰-۹]/g, d => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .replace(/[٠-٩]/g, d => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
    .replace(/[,\s%٪]/g, "");
  const n = Number(s);
  return isFinite(n) ? n : 0;
}

function parseTgjuNode(node, div10 = true) {
  if (!node || !node.p) return { p: 0, dp: 0, c: "0.00%" };
  const rawP = cleanNumStr(node.p);
  const p = div10 ? Math.round(rawP / 10) : Math.round(rawP);
  let rawDp = cleanNumStr(node.dp);
  const dt = String(node.dt || "").toLowerCase();
  const isLow = dt === "low" || String(node.dp || "").trim().startsWith("-");
  const isHigh = dt === "high";

  // Fallback: compute % change from absolute daily delta `d` if TGJU omitted `dp`
  if (rawDp === 0 && rawP > 0) {
    const rawD = Math.abs(cleanNumStr(node.d));
    if (rawD > 0) {
      const prevP = isLow ? (rawP + rawD) : (rawP - rawD);
      if (prevP > 0) rawDp = (rawD / prevP) * 100;
    }
  }

  let signed = 0;
  if (Math.abs(rawDp) >= 0.005) {
    signed = isLow ? -Math.abs(rawDp) : (isHigh ? Math.abs(rawDp) : rawDp);
  }
  const c = signed === 0 ? "0.00%" : ((signed > 0 ? "+" : "") + signed.toFixed(2) + "%");
  return { p, dp: Number(signed.toFixed(2)), c };
}

function renderMarketFromStore() {
  const mkt = safeJson(storeMap["mkt_cache_smartcal_v62"], null);
  const listEl = document.getElementById("ntRatesList");
  const tmEl = document.getElementById("ntMarketTime");
  listEl.innerHTML = "";

  if (!mkt || (!Array.isArray(mkt.gold) && !Array.isArray(mkt.fx))) {
    tmEl.textContent = tr("آفلاین", "ئۆفلاین", "Offline");
    listEl.innerHTML = `<div class="nt-empty">${tr("برای نمایش نرخ لحظه‌ای، دکمه 🔄 بروزرسانی را بزنید.", "بۆ بینینی نرخەکان 🔄 دابگرە.", "Tap 🔄 Refresh for live rates.")}</div>`;
    return;
  }

  tmEl.textContent = String(mkt.time || "").split(" (")[0];
  const byIco = new Map();
  [...(mkt.gold || []), ...(mkt.fx || [])].forEach(x => { if (x && x.ico) byIco.set(x.ico, x); });
  if (mkt.liveExtra && typeof mkt.liveExtra === "object") {
    Object.keys(mkt.liveExtra).forEach(k => {
      const nd = mkt.liveExtra[k];
      if (nd && nd.p > 0 && !byIco.has(k)) {
        const dpNum = Number(nd.dp || 0);
        const cStr = nd.c || (Math.abs(dpNum) >= 0.005 ? ((dpNum > 0 ? "+" : "") + dpNum.toFixed(2) + "%") : "0.00%");
        byIco.set(k, { ico: k, p: nd.p, c: cStr });
      }
    });
  }

  const lang = cfg.lang || "fa";
  const prefs = loadMktPrefs().filter(it => it.enabled && (currentMktCat === "all" || it.mcat === currentMktCat));
  if (!prefs.length) {
    listEl.innerHTML = `<div class="nt-empty">${tr("دارایی فعالی در این دسته انتخاب نشده است؛ از دکمه ⚙️ دارایی‌ها اضافه کنید.", "هیچ داراییەک هەڵنەبژێردراوە.", "No assets enabled in this category. Use ⚙️ Assets to select.")}</div>`;
    return;
  }

  const frag = document.createDocumentFragment();
  prefs.forEach(meta => {
    const live = byIco.get(meta.ico);
    const row = document.createElement("div");
    row.className = "nt-rate-row" + (meta.star ? " starred" : "");

    const priceVal = live?.p || 0;
    const rawC = String(live?.c || "0.00%").trim();
    const numC = cleanNumStr(rawC);
    const isNeg = rawC.startsWith("-") || numC < 0;
    const isPos = !isNeg && numC > 0;
    const chgCls = isPos ? "up" : (isNeg ? "dn" : "flat");
    const arrow = isPos ? "▲ " : (isNeg ? "▼ " : "• ");
    const chgDisp = numC === 0 ? "0.00%" : ((isPos && !rawC.startsWith("+") ? "+" : "") + rawC.replace(/^\+/, "") + (rawC.includes("%") ? "" : "%"));
    const unitLbl = meta.unit === "usd" ? tr("دلار", "دۆلار", "USD") : tr("تومان", "تمەن", "Toman");

    row.innerHTML = `
      <div class="nt-rate-l">
        <span class="nt-rate-ico">${getAssetSvg(meta.ico)}</span>
        <div class="nt-rate-info">
          <div class="nt-rate-n">${meta.star ? "⭐ " : ""}${escText(meta[lang] || meta.fa)}</div>
          <div class="nt-rate-sub">${meta.mcat === "metals" ? tr("طلا و فلزات", "زێڕ و کانزا", "Metals") : tr("ارز بازار آزاد", "دراو", "FX Market")}</div>
        </div>
      </div>
      <div class="nt-rate-r">
        ${priceVal > 0
          ? `<div class="nt-rate-price">${fmtToman(priceVal)} <span class="nt-rate-unit">${unitLbl}</span></div>
             <span class="nt-chg-pill ${chgCls}">${arrow}${fa(chgDisp)}</span>`
          : `<span class="nt-small-muted">${tr("در انتظار نرخ", "چاوەڕوان...", "N/A")}</span>`}
      </div>
    `;
    frag.appendChild(row);
  });
  listEl.appendChild(frag);
}

// ============================================================
// NETWORK LIVE FETCHERS (Weather + Full 19-Asset Market)
// ============================================================
function proxyFetchBg(url, headers = null, timeoutMs = 10000) {
  return new Promise((resolve) => {
    chrome.runtime.sendMessage({ type: "sc:proxyFetch", url, headers, timeoutMs }, (res) => {
      if (chrome.runtime.lastError || !res || !res.ok) resolve(null);
      else resolve(res.body);
    });
  });
}

// ============================================================
// DAILY NEWS ENGINE (Multi-Source RSS + XML/Regex Parser + 15-min Cache)
// ============================================================
const NEWS_FEEDS_FA = {
  top: [
    { src: "ایسنا", url: "https://www.isna.ir/rss" },
    { src: "مهر", url: "https://www.mehrnews.com/rss" },
    { src: "ایرنا", url: "https://www.irna.ir/rss" }
  ],
  eco: [
    { src: "ایسنا اقتصاد", url: "https://www.isna.ir/rss/tp/34" },
    { src: "مهر اقتصاد", url: "https://www.mehrnews.com/rss/tp/25" },
    { src: "اقتصادنیوز", url: "https://www.eghtesadnews.com/fa/feeds/" }
  ],
  tech: [
    { src: "زومیت", url: "https://www.zoomit.ir/feed/" },
    { src: "دیجیاتو", url: "https://digiato.com/feed" },
    { src: "ایسنا فناوری", url: "https://www.isna.ir/rss/tp/5" }
  ],
  sport: [
    { src: "ورزش۳", url: "https://www.varzesh3.com/rss/all" },
    { src: "ایسنا ورزش", url: "https://www.isna.ir/rss/tp/24" }
  ],
  world: [
    { src: "ایسنا جهان", url: "https://www.isna.ir/rss/tp/17" },
    { src: "مهر بین‌الملل", url: "https://www.mehrnews.com/rss/tp/8" },
    { src: "BBC World", url: "https://feeds.bbci.co.uk/news/world/rss.xml" }
  ]
};

const NEWS_FEEDS_EN = {
  top: [
    { src: "BBC News", url: "https://feeds.bbci.co.uk/news/rss.xml" },
    { src: "NPR News", url: "https://feeds.npr.org/1001/rss.xml" }
  ],
  eco: [
    { src: "BBC Business", url: "https://feeds.bbci.co.uk/news/business/rss.xml" },
    { src: "NPR Economy", url: "https://feeds.npr.org/1006/rss.xml" }
  ],
  tech: [
    { src: "BBC Tech", url: "https://feeds.bbci.co.uk/news/technology/rss.xml" },
    { src: "The Verge", url: "https://www.theverge.com/rss/index.xml" }
  ],
  sport: [
    { src: "BBC Sport", url: "https://feeds.bbci.co.uk/sport/rss.xml" }
  ],
  world: [
    { src: "BBC World", url: "https://feeds.bbci.co.uk/news/world/rss.xml" }
  ]
};

function decodeHtmlEntities(s) {
  return String(s || "")
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&nbsp;/g, " ")
    .replace(/&#(\d+);/g, (_m, c) => String.fromCharCode(Number(c)))
    .replace(/\s+/g, " ")
    .trim();
}

function getNewsTopicEmoji(title, cat) {
  const t = String(title || "").toLowerCase();
  if (/طلا|سکه|دلار|ارز|تورم|بورس|سهام|بانک|وام|تومان|نفت|اقتصاد|قیمت|بیت.?کوین|رمزارز|bitcoin|gold|dollar|stock|market|economy/.test(t)) return "💰";
  if (/هوش مصنوعی|ai|چت.?جی|جمنای|اپل|آیفون|سامسونگ|اندروید|ویندوز|لپ.?تاپ|موبایل|گوشی|اینترنت|فناوری|تکنولوژی|گوگل|مایکروسافت|tech|apple|google|software/.test(t)) return "🤖";
  if (/فوتبال|استقلال|پرسپولیس|تراکتور|سپاهان|تیم ملی|لیگ|گل|مربی|ورزش|المپیک|کشتی|والیبال|بسکتبال|football|soccer|match|sport|fifa/.test(t)) return "⚽";
  if (/هوا|باران|برف|آلودگی|زلزله|سیل|طوفان|دما|سرما|گرما|هواشناسی|weather|storm|rain|earthquake/.test(t)) return "🌦️";
  if (/خودرو|ماشین|ایران.?خودرو|سایپا|بنزین|موتور|ترافیک|قطار|پرواز|هواپیما|car|auto|flight|ev\b/.test(t)) return "🚗";
  if (/فیلم|سینما|سریال|موسیقی|کنسرت|تئاتر|کتاب|هنر|جشنواره|movie|cinema|music|film/.test(t)) return "🎬";
  if (/پزشک|دارو|بیمار|سلامت|درمان|واکسن|سرطان|تغذیه|بهداشت|health|medical|doctor/.test(t)) return "🩺";
  if (/دانشگاه|کنکور|مدرسه|دانشجو|آموزش|تحصیل|علمی|فضا|ناسا|nasa|space|science|study/.test(t)) return "🎓";
  if (/مجلس|دولت|رئیس.?جمهور|وزیر|قانون|یارانه|مالیات|دیپلماسی|مذاکره|سازمان ملل|parliament|minister|election|policy/.test(t)) return "🏛️";
  if (/جنگ|حمله|امنیت|نظامی|تنش|آتش.?بس|war|attack|military|ceasefire/.test(t)) return "🌐";
  const catFallback = { top: "🔥", eco: "📊", tech: "💻", sport: "⚽", world: "🌍" };
  return catFallback[cat] || "📰";
}

function normalizeImageUrl(rawUrl) {
  let u = String(rawUrl || "").replace(/&amp;/g, "&").trim();
  if (!u) return "";
  if (u.startsWith("//")) u = "https:" + u;
  if (!/^https?:\/\//i.test(u)) return "";
  if (/feedburner|pixel|1x1|spacer|gravatar|doubleclick|blank\.gif/i.test(u)) return "";
  return u;
}

function extractImageFromXmlNode(node) {
  // 1. <enclosure url="..." type="image/...">
  const enc = node.querySelector("enclosure");
  if (enc) {
    const type = (enc.getAttribute("type") || "").toLowerCase();
    const u = normalizeImageUrl(enc.getAttribute("url"));
    if (u && (!type || type.startsWith("image/") || /\.(jpe?g|png|webp|gif)(\?|$)/i.test(u))) return u;
  }
  // 2. <media:content>, <media:thumbnail>, <image>
  const allEls = node.getElementsByTagName("*");
  for (let i = 0; i < allEls.length; i++) {
    const el = allEls[i];
    const ln = (el.localName || el.nodeName || "").toLowerCase();
    if (ln === "thumbnail" || ln === "content" || ln === "image") {
      const u = normalizeImageUrl(el.getAttribute("url") || el.getAttribute("href") || el.getAttribute("src") || el.textContent);
      if (u && (ln === "thumbnail" || /\.(jpe?g|png|webp|gif)(\?|$)/i.test(u) || (el.getAttribute("medium") === "image") || String(el.getAttribute("type") || "").startsWith("image/"))) {
        return u;
      }
    }
  }
  // 3. <img src="..."> inside description or content:encoded
  const descRaw = (node.querySelector("description, summary")?.textContent || "");
  let encodedRaw = "";
  for (let i = 0; i < allEls.length; i++) {
    if ((allEls[i].localName || "").toLowerCase() === "encoded") {
      encodedRaw = allEls[i].textContent || "";
      break;
    }
  }
  const htmlChunk = descRaw + " " + encodedRaw;
  const imgM = htmlChunk.match(/<img[^>]+(?:src|data-src)=["']([^"']+)["']/i);
  if (imgM) {
    const u = normalizeImageUrl(imgM[1]);
    if (u) return u;
  }
  return "";
}

function extractImageFromRawBlock(blk) {
  const m1 = blk.match(/<enclosure[^>]+url=["']([^"']+)["']/i)
          || blk.match(/<media:(?:thumbnail|content)[^>]+url=["']([^"']+)["']/i)
          || blk.match(/<img[^>]+(?:src|data-src)=["']([^"']+)["']/i);
  return m1 ? normalizeImageUrl(m1[1]) : "";
}

function parseRssXml(xmlText, srcName, cat = "top") {
  const items = [];
  if (!xmlText || xmlText.length < 60) return items;
  try {
    const doc = new DOMParser().parseFromString(xmlText, "text/xml");
    const hasErr = !!doc.querySelector("parsererror");
    if (!hasErr) {
      const nodes = doc.querySelectorAll("item, entry");
      nodes.forEach((node) => {
        const title = decodeHtmlEntities(node.querySelector("title")?.textContent || "");
        let link = (node.querySelector("link")?.textContent || "").trim();
        if (!link) link = node.querySelector("link")?.getAttribute("href") || "";
        const pubRaw = (node.querySelector("pubDate, published, updated")?.textContent || "").trim();
        const ts = pubRaw ? (Date.parse(pubRaw) || 0) : 0;
        const img = extractImageFromXmlNode(node);
        const emoji = getNewsTopicEmoji(title, cat);
        if (title && title.length >= 6 && /^https?:\/\//i.test(link)) {
          items.push({ title, link, src: srcName, ts, img, emoji });
        }
      });
    }
  } catch (e) {}

  // Regex fallback if strict XML parser rejected malformed RSS entities
  if (!items.length) {
    const blocks = xmlText.match(/<(?:item|entry)\b[\s\S]*?<\/(?:item|entry)>/gi) || [];
    for (const blk of blocks.slice(0, 15)) {
      const tM = blk.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
      const lM = blk.match(/<link\b[^>]*>([\s\S]*?)<\/link>/i) || blk.match(/<link\b[^>]*href=["']([^"']+)["']/i);
      const dM = blk.match(/<(?:pubDate|published|updated)\b[^>]*>([\s\S]*?)<\/(?:pubDate|published|updated)>/i);
      const title = decodeHtmlEntities(tM ? tM[1] : "");
      const link = decodeHtmlEntities(lM ? lM[1] : "").trim();
      const ts = dM ? (Date.parse(decodeHtmlEntities(dM[1])) || 0) : 0;
      const img = extractImageFromRawBlock(blk);
      const emoji = getNewsTopicEmoji(title, cat);
      if (title && title.length >= 6 && /^https?:\/\//i.test(link)) {
        items.push({ title, link, src: srcName, ts, img, emoji });
      }
    }
  }
  return items.slice(0, 12);
}

function fmtRelativeNewsTime(ts) {
  if (!ts || !isFinite(ts)) return tr("امروز", "ئەمڕۆ", "Today");
  const diffMin = Math.max(0, Math.round((Date.now() - ts) / 60000));
  if (diffMin < 2) return tr("لحظاتی پیش", "ئێستا", "Just now");
  if (diffMin < 60) return `${fa(diffMin)} ${tr("دقیقه پیش", "خولەک پێش", "m ago")}`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${fa(diffHr)} ${tr("ساعت پیش", "کاتژمێر پێش", "h ago")}`;
  return `${fa(Math.floor(diffHr / 24))} ${tr("روز پیش", "ڕۆژ پێش", "d ago")}`;
}

function getNewsCacheKey(cat) {
  return `${cfg.lang === "en" ? "en" : "fa"}_${cat}`;
}

function renderNewsFromCache() {
  const box = document.getElementById("ntNewsList");
  const tmEl = document.getElementById("ntNewsTime");
  if (!box) return;
  const entry = newsCacheMap[getNewsCacheKey(currentNewsCat)];
  box.innerHTML = "";

  if (!entry || !Array.isArray(entry.items) || !entry.items.length) {
    if (tmEl) tmEl.textContent = "--";
    box.innerHTML = `<div class="nt-empty">${tr("در حال دریافت تازه‌ترین اخبار روز... (یا دکمه 🔄 را بزنید)", "وەرگرتنی هەواڵەکانی ئەمڕۆ...", "Loading latest headlines...")}</div>`;
    return;
  }

  if (tmEl) tmEl.textContent = entry.timeStr || "--";
  const frag = document.createDocumentFragment();
  entry.items.slice(0, 12).forEach(it => {
    const emoji = it.emoji || getNewsTopicEmoji(it.title, currentNewsCat);
    const a = document.createElement("a");
    a.className = "nt-news-item";
    a.href = it.link;
    a.target = "_blank";
    a.rel = "noopener noreferrer";

    const thumb = document.createElement("div");
    thumb.className = "nt-news-thumb";

    const buildFallback = () => {
      thumb.innerHTML = "";
      const em = document.createElement("span");
      em.className = "nt-news-emoji-fallback";
      em.textContent = emoji;
      thumb.appendChild(em);
    };

    if (it.img) {
      const imgEl = document.createElement("img");
      imgEl.className = "nt-news-img";
      imgEl.src = it.img;
      imgEl.alt = "";
      imgEl.loading = "lazy";
      imgEl.decoding = "async";
      imgEl.referrerPolicy = "no-referrer";
      imgEl.addEventListener("error", buildFallback, { once: true });
      thumb.appendChild(imgEl);

      const badge = document.createElement("span");
      badge.className = "nt-news-emoji-badge";
      badge.textContent = emoji;
      thumb.appendChild(badge);
    } else {
      buildFallback();
    }

    const body = document.createElement("div");
    body.className = "nt-news-body";
    body.innerHTML = `
      <div class="nt-news-t">${escText(emoji)} ${escText(it.title)}</div>
      <div class="nt-news-meta">
        <span class="nt-news-src">${escText(it.src)}</span>
        <span>🕒 ${escText(fmtRelativeNewsTime(it.ts))}</span>
      </div>
    `;

    a.appendChild(thumb);
    a.appendChild(body);
    frag.appendChild(a);
  });
  box.appendChild(frag);
}

async function refreshNewsCategory(cat = currentNewsCat, force = false) {
  const cKey = getNewsCacheKey(cat);
  const existing = newsCacheMap[cKey];
  if (!force && existing && Array.isArray(existing.items) && existing.items.length && (Date.now() - (existing.fetchedAt || 0) < 15 * 60 * 1000)) {
    renderNewsFromCache();
    return;
  }

  const btn = document.getElementById("btnNtRefreshNews");
  if (btn) { btn.disabled = true; btn.textContent = "⏳"; }

  try {
    const feedMap = (cfg.lang === "en") ? NEWS_FEEDS_EN : NEWS_FEEDS_FA;
    const feeds = feedMap[cat] || feedMap.top;
    const hdrs = { Accept: "application/rss+xml, application/xml, text/xml, */*" };

    const results = await Promise.all(
      feeds.slice(0, 2).map(async f => {
        const raw = await proxyFetchBg(f.url, hdrs, 8500);
        return parseRssXml(raw, f.src, cat);
      })
    );
    let combined = results.flat();

    // If first 2 feeds returned nothing, try 3rd fallback feed
    if (!combined.length && feeds[2]) {
      const raw3 = await proxyFetchBg(feeds[2].url, hdrs, 8500);
      combined = parseRssXml(raw3, feeds[2].src, cat);
    }

    if (combined.length) {
      const seen = new Set();
      const deduped = [];
      combined.sort((a, b) => (b.ts || 0) - (a.ts || 0));
      for (const it of combined) {
        const sig = it.title.slice(0, 40).toLowerCase();
        if (seen.has(sig)) continue;
        seen.add(sig);
        deduped.push(it);
        if (deduped.length >= 14) break;
      }
      const nowT = new Date();
      const timeStr = fa(String(nowT.getHours()).padStart(2, "0")) + ":" + fa(String(nowT.getMinutes()).padStart(2, "0"));
      newsCacheMap[cKey] = { items: deduped, fetchedAt: Date.now(), timeStr };
      await chrome.storage.local.set({ [NEWS_CACHE_KEY]: newsCacheMap }).catch(() => {});
    }
  } catch (e) {}

  renderNewsFromCache();
  if (btn) { btn.disabled = false; btn.textContent = "🔄"; }
}

async function refreshWeatherOnly() {
  const btn = document.getElementById("btnNtRefreshWeather");
  if (btn) { btn.disabled = true; btn.textContent = "⏳"; }
  try {
    const [lat, lon, cityName] = String(cfg.city || "35.6892,51.3890,تهران").split(",");
    const [wRaw, liveAqiObj] = await Promise.all([
      proxyFetchBg(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset&forecast_days=5&timezone=auto`),
      fetchRealtimeAqiNt(lat, lon).catch(() => null)
    ]);
    if (wRaw) {
      const wJson = safeJson(wRaw, null);
      if (wJson && wJson.current) {
        // Keep current_weather alias so Popup/SidePanel remain 100% compatible!
        wJson.current_weather = {
          temperature: wJson.current.temperature_2m,
          weathercode: wJson.current.weather_code,
          windspeed: wJson.current.wind_speed_10m,
          is_day: wJson.current.is_day
        };
        if (wJson.daily && wJson.daily.weather_code) wJson.daily.weathercode = wJson.daily.weather_code;
        storeMap["w_cache_" + cityName] = JSON.stringify(wJson);
      }
    }
    if (liveAqiObj && isFinite(Number(liveAqiObj.aqi))) {
      storeMap["aqi_cache_" + cityName] = JSON.stringify(liveAqiObj);
    } else if (!readFreshAqiCacheObj(cityName)) {
      delete storeMap["aqi_cache_" + cityName];
    }
    selfWriteDepth++;
    try {
      await chrome.storage.local.set({ [STORAGE_KEY]: { ...storeMap }, [LIVE_TS_KEY]: Date.now() });
    } finally {
      setTimeout(() => { selfWriteDepth = Math.max(0, selfWriteDepth - 1); }, 80);
    }
    renderWeatherFromStore();
  } catch (e) {}
  if (btn) { btn.disabled = false; btn.textContent = "🔄"; }
}

async function refreshMarketOnly() {
  const btn = document.getElementById("btnNtRefreshMkt");
  if (btn) { btn.disabled = true; btn.textContent = "⏳"; }
  try {
    const bust = Date.now();
    const fetchTgju = async () => {
      let raw = await proxyFetchBg(`https://call5.tgju.org/ajax.json?_=${bust}`);
      if (!raw) raw = await proxyFetchBg(`https://call4.tgju.org/ajax.json?_=${bust}`);
      return raw;
    };
    const [tgjuRaw, erRaw, xagRaw] = await Promise.all([
      fetchTgju(),
      proxyFetchBg("https://open.er-api.com/v6/latest/USD"),
      proxyFetchBg("https://api.gold-api.com/price/XAG")
    ]);

    const c = tgjuRaw ? safeJson(tgjuRaw, null)?.current : null;
    const erRates = erRaw ? safeJson(erRaw, null)?.rates : null;
    const xagPrice = xagRaw ? Number(safeJson(xagRaw, null)?.price || 0) : 0;

    if (c && c.price_dollar_rl && c.geram18) {
      const pickFirst = (keys, div10 = true) => {
        for (const k of keys) {
          if (c[k] && c[k].p) {
            const parsed = parseTgjuNode(c[k], div10);
            if (parsed.p > 0) return parsed;
          }
        }
        return { p: 0, dp: 0, c: "0.00%" };
      };

      const usd = parseTgjuNode(c.price_dollar_rl);
      const eur = parseTgjuNode(c.price_eur);
      const gbp = parseTgjuNode(c.price_gbp);
      const aed = parseTgjuNode(c.price_aed);
      const tryP = parseTgjuNode(c.price_try);
      const cad = parseTgjuNode(c.price_cad);
      const chf = pickFirst(["price_chf", "chf"]);
      const aud = pickFirst(["price_aud", "aud"]);
      const cny = pickFirst(["price_cny", "cny"]);
      const iqd = pickFirst(["price_iqd", "iqd"]);

      const g18 = parseTgjuNode(c.geram18);
      const g24 = parseTgjuNode(c.geram24);
      const emami = parseTgjuNode(c.sekee);
      const nim = parseTgjuNode(c.nim);
      const rob = parseTgjuNode(c.rob);
      const gerami = pickFirst(["gerami", "seke_gerami"]);
      const ounce = parseTgjuNode(c.ons, false);
      const silverG = pickFirst(["silver_999", "silver_999_gram", "silver", "noghreh", "geram_silver"]);
      const silverOz = pickFirst(["silver_ons", "ons_silver", "xag"], false);

      // Fill missing FX from open.er-api ratios if TGJU skipped a minor currency
      const fillFx = (node, code, mult = 1, step = 10) => {
        if (node.p > 0) return node;
        if (usd.p > 0 && erRates && erRates[code]) {
          return { p: Math.round(((usd.p * mult) / erRates[code]) / step) * step, dp: usd.dp, c: usd.c };
        }
        return node;
      };
      const finalChf = fillFx(chf, "CHF", 1, 50);
      const finalAud = fillFx(aud, "AUD", 1, 50);
      const finalCny = fillFx(cny, "CNY", 1, 10);
      const finalIqd = fillFx(iqd, "IQD", 1000, 5);
      const finalSilverOz = silverOz.p > 0 ? silverOz : (xagPrice > 5 ? { p: Math.round(xagPrice), dp: 0, c: "0.00%" } : silverOz);
      const finalSilverG = silverG.p > 0 ? silverG : ((finalSilverOz.p > 0 && usd.p > 0) ? { p: Math.round(((finalSilverOz.p / 31.1035) * usd.p) / 100) * 100, dp: usd.dp, c: usd.c } : silverG);

      const nowT = new Date();
      const tStr = fa(String(nowT.getHours()).padStart(2, "0")) + ":" + fa(String(nowT.getMinutes()).padStart(2, "0"));
      const prev = safeJson(storeMap["mkt_cache_smartcal_v62"], {}) || {};
      prev.time = `${tStr} (TGJU)`;
      prev.usd = usd.p;
      prev.gold = [
        { ico: "g18", n: "طلای ۱۸ عیار (هر گرم)", p: g18.p, c: g18.c },
        { ico: "g24", n: "طلای ۲۴ عیار (هر گرم)", p: g24.p || Math.round(g18.p * 24 / 18), c: g24.p ? g24.c : g18.c },
        { ico: "emami", n: "سکه امامی (تمام)", p: emami.p, c: emami.c },
        { ico: "nim", n: "نیم‌سکه بهار آزادی", p: nim.p, c: nim.c },
        { ico: "rob", n: "ربع‌سکه بهار آزادی", p: rob.p, c: rob.c },
        { ico: "gerami", n: "سکه گرمی", p: gerami.p, c: gerami.c },
        { ico: "ounce", n: "انس جهانی طلا", p: ounce.p, u: "دلار", c: ounce.c },
        { ico: "silver_g", n: "نقره ۹۹۹ (هر گرم)", p: finalSilverG.p, c: finalSilverG.c },
        { ico: "silver_oz", n: "انس جهانی نقره", p: finalSilverOz.p, u: "دلار", c: finalSilverOz.c }
      ].filter(x => x.p > 0);
      prev.fx = [
        { ico: "usd", n: "دلار آمریکا (بازار آزاد)", p: usd.p, c: usd.c },
        { ico: "eur", n: "یورو اروپا (EUR)", p: eur.p, c: eur.c },
        { ico: "gbp", n: "پوند انگلیس (GBP)", p: gbp.p, c: gbp.c },
        { ico: "aed", n: "درهم امارات (AED)", p: aed.p, c: aed.c },
        { ico: "try", n: "لیر ترکیه (TRY)", p: tryP.p, c: tryP.c },
        { ico: "cad", n: "دلار کانادا (CAD)", p: cad.p, c: cad.c },
        { ico: "chf", n: "فرانک سوئیس (CHF)", p: finalChf.p, c: finalChf.c },
        { ico: "aud", n: "دلار استرالیا (AUD)", p: finalAud.p, c: finalAud.c },
        { ico: "cny", n: "یوان چین (CNY)", p: finalCny.p, c: finalCny.c },
        { ico: "iqd1k", n: "هزار دینار عراق (IQD)", p: finalIqd.p, c: finalIqd.c }
      ].filter(x => x.p > 0);
      storeMap["mkt_cache_smartcal_v62"] = JSON.stringify(prev);

      selfWriteDepth++;
      try {
        await chrome.storage.local.set({ [STORAGE_KEY]: { ...storeMap }, [LIVE_TS_KEY]: Date.now() });
      } finally {
        setTimeout(() => { selfWriteDepth = Math.max(0, selfWriteDepth - 1); }, 80);
      }
      renderMarketFromStore();
    }
  } catch (e) {}
  if (btn) { btn.disabled = false; btn.textContent = "🔄"; }
}

// ============================================================
// SPEED DIAL LINKS
// ============================================================
function renderLinks() {
  const bar = document.getElementById("ntLinksBar");
  bar.innerHTML = "";
  const frag = document.createDocumentFragment();
  links.forEach((lk, idx) => {
    const a = document.createElement("a");
    a.className = "nt-link-chip";
    a.href = lk.url;
    a.textContent = `${lk.icon || "🌐"} ${lk.name}`;

    const del = document.createElement("button");
    del.type = "button";
    del.className = "nt-link-del";
    del.textContent = "✕";
    del.title = tr("حذف میانبر", "سڕینەوە", "Remove");
    del.addEventListener("click", async (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      links.splice(idx, 1);
      await chrome.storage.local.set({ [LINKS_KEY]: links });
      renderLinks();
    });
    a.appendChild(del);
    frag.appendChild(a);
  });

  const addBtn = document.createElement("button");
  addBtn.type = "button";
  addBtn.className = "nt-link-chip nt-link-add-btn";
  addBtn.textContent = tr("➕ میانبر جدید", "➕ زیادکردن", "➕ Add Shortcut");
  addBtn.addEventListener("click", () => {
    const modal = document.getElementById("ntLinkModal");
    modal.inert = false;
    modal.classList.add("open");
    document.getElementById("ntLinkNameInp").focus();
  });
  frag.appendChild(addBtn);
  bar.appendChild(frag);
}

// ============================================================
// EVENT WIRING
// ============================================================
const designBackdrop = document.getElementById("ntDesignBackdrop");
const openDesignDrawer = () => {
  buildDesignDrawerOnce();
  syncDesignDrawerActiveStates();
  designBackdrop.inert = false;
  designBackdrop.classList.add("open");
  document.getElementById("btnCloseDesignDrawer")?.focus();
};
const closeDesignDrawer = () => {
  if (document.activeElement && designBackdrop.contains(document.activeElement)) document.activeElement.blur();
  designBackdrop.inert = true;
  designBackdrop.classList.remove("open");
  document.getElementById("btnNtDesignStudio")?.focus();
};

document.getElementById("btnNtDesignStudio").addEventListener("click", openDesignDrawer);
document.getElementById("btnCloseDesignDrawer").addEventListener("click", closeDesignDrawer);
designBackdrop.addEventListener("click", (ev) => { if (ev.target === designBackdrop) closeDesignDrawer(); });

// Layout & Clock Placement buttons
document.querySelectorAll("#ntLayoutGrid .nt-lay-btn").forEach(btn => {
  btn.addEventListener("click", async () => {
    ntPrefs.pageLayout = btn.getAttribute("data-layout-val") || "balanced";
    await persistNtPrefs();
    applyThemeAndLang();
  });
});
document.querySelectorAll("#ntClockPosGrid .nt-cpos-btn").forEach(btn => {
  btn.addEventListener("click", async () => {
    ntPrefs.clockPos = btn.getAttribute("data-cpos-val") || "center";
    await persistNtPrefs();
    applyThemeAndLang();
    updateClockTick(true);
    restartClockTimer();
  });
});

// Hero toggles
document.getElementById("ntChkSecSearch").addEventListener("change", async (e) => {
  ntPrefs.sections.search = e.target.checked;
  await persistNtPrefs();
  applyCardLayout();
});
document.getElementById("ntChkSecLinks").addEventListener("change", async (e) => {
  ntPrefs.sections.links = e.target.checked;
  await persistNtPrefs();
  applyCardLayout();
});

// Theme segment & smart toggles
document.querySelectorAll("#ntThemeSeg .nt-seg-btn").forEach(btn => {
  btn.addEventListener("click", async () => {
    cfg.theme = btn.getAttribute("data-theme-val") || "auto";
    cfg.systemSync = (cfg.theme === "auto");
    if (cfg.theme === "light" && (cfg.ui === "amoled" || cfg.ui === "cyber" || cfg.ui === "yalda")) cfg.ui = "ios26";
    await persistStoreKey("cal_cfg_v4", cfg, true);
    applyThemeAndLang();
  });
});
document.getElementById("ntChkAutoAtm").addEventListener("change", async (e) => {
  cfg.autoAtm = e.target.checked;
  await persistStoreKey("cal_cfg_v4", cfg, true);
  applyThemeAndLang();
});
document.getElementById("ntChkAutoFest").addEventListener("change", async (e) => {
  cfg.autoFestive = e.target.checked;
  await persistStoreKey("cal_cfg_v4", cfg, true);
  applyThemeAndLang();
});
document.getElementById("ntChkShowG").addEventListener("change", async (e) => {
  cfg.showG = e.target.checked;
  await persistStoreKey("cal_cfg_v4", cfg, false);
  renderCalendar();
});
function openClockWeatherPopover() {
  const wrap = document.getElementById("ntCwWrap");
  const pop = document.getElementById("ntCwPopover");
  const btn = document.getElementById("ntClockWeather");
  if (!wrap || !pop) return;
  closeEngineMenu();
  pop.inert = false;
  wrap.classList.add("open");
  if (btn) btn.setAttribute("aria-expanded", "true");
}

function closeClockWeatherPopover() {
  const wrap = document.getElementById("ntCwWrap");
  const pop = document.getElementById("ntCwPopover");
  const btn = document.getElementById("ntClockWeather");
  if (!wrap || !pop || !wrap.classList.contains("open")) return;
  if (document.activeElement && pop.contains(document.activeElement)) {
    document.activeElement.blur();
  }
  pop.inert = true;
  wrap.classList.remove("open");
  if (btn) btn.setAttribute("aria-expanded", "false");
  document.getElementById("ntCityPanel")?.classList.remove("open");
}

document.getElementById("ntChkClockWeather").addEventListener("change", async (e) => {
  ntPrefs.showClockWeather = e.target.checked;
  await persistNtPrefs();
  applyCardLayout();
  if (ntPrefs.showClockWeather) refreshWeatherOnly();
});
document.getElementById("ntClockWeather").addEventListener("click", (ev) => {
  ev.stopPropagation();
  const wrap = document.getElementById("ntCwWrap");
  if (wrap && wrap.classList.contains("open")) closeClockWeatherPopover();
  else openClockWeatherPopover();
});
document.getElementById("btnCloseCwPopover").addEventListener("click", (ev) => {
  ev.stopPropagation();
  closeClockWeatherPopover();
});
document.getElementById("ntCwPopover").addEventListener("click", (ev) => {
  ev.stopPropagation();
});
document.addEventListener("click", (ev) => {
  const cwWrap = document.getElementById("ntCwWrap");
  if (cwWrap && cwWrap.classList.contains("open") && !cwWrap.contains(ev.target)) {
    closeClockWeatherPopover();
  }
});
document.getElementById("ntChkShowSec").addEventListener("change", async (e) => {
  ntPrefs.showSec = e.target.checked;
  await persistNtPrefs();
  applyCardLayout();
  restartClockTimer();
});

// Font & Scale
document.getElementById("ntFontSel").addEventListener("change", async (e) => {
  cfg.font = e.target.value || "vazirmatn";
  await persistStoreKey("cal_cfg_v4", cfg, false);
  applyThemeAndLang();
});
document.getElementById("ntScaleRange").addEventListener("input", (e) => {
  cfg.fontScale = Number(e.target.value) || 100;
  document.documentElement.style.setProperty("--nt-scale", String(+(cfg.fontScale / 100).toFixed(3)));
  document.getElementById("ntScaleVal").textContent = cfg.lang === "en" ? `${cfg.fontScale}%` : `${fa(cfg.fontScale)}٪`;
  clearTimeout(window.__ntScaleSaveTid);
  window.__ntScaleSaveTid = setTimeout(() => persistStoreKey("cal_cfg_v4", cfg, false), 140);
});
document.querySelectorAll("#ntScalePresets .nt-mini-pill").forEach(btn => {
  btn.addEventListener("click", async () => {
    cfg.fontScale = Number(btn.getAttribute("data-fs")) || 100;
    await persistStoreKey("cal_cfg_v4", cfg, false);
    applyThemeAndLang();
  });
});

// Language, Calendar Type, First Day, Reset
document.getElementById("ntLangSel").addEventListener("change", async (e) => {
  cfg.lang = e.target.value || "fa";
  if (cfg.autoSyncCalLang !== false) {
    cfg.calType = cfg.lang === "ku" ? "kurdish" : (cfg.lang === "en" ? "gregorian" : "jalali");
    syncViewToCalType();
  }
  await persistStoreKey("cal_cfg_v4", cfg, true);
  applyThemeAndLang();
  if (drawerBuilt) { renderCardManagerList(); renderWeekendChips(); }
  updateClockTick(true);
  renderCalendar();
  renderNotes();
  renderWeatherFromStore();
  renderMarketFromStore();
  renderNewsFromCache();
  renderFalCard();
  if (ntPrefs.cardsEnabled.news) refreshNewsCategory(currentNewsCat, false);
});
document.getElementById("ntCalTypeSel").addEventListener("change", async (e) => {
  cfg.calType = e.target.value || "jalali";
  syncViewToCalType();
  await persistStoreKey("cal_cfg_v4", cfg, true);
  applyThemeAndLang();
  updateClockTick(true);
  renderCalendar();
});
document.getElementById("ntFirstDaySel").addEventListener("change", async (e) => {
  cfg.firstDay = Number(e.target.value) || 0;
  await persistStoreKey("cal_cfg_v4", cfg, false);
  renderCalendar();
});
document.getElementById("btnNtResetDesign").addEventListener("click", async () => {
  cfg = { ...DEFAULT_CFG, city: cfg.city };
  ntPrefs = structuredClone(DEFAULT_NT_PREFS);
  await Promise.all([persistStoreKey("cal_cfg_v4", cfg, true), persistNtPrefs()]);
  syncViewToCalType();
  applyThemeAndLang();
  renderSearchEnginePicker();
  if (drawerBuilt) { renderCardManagerList(); renderWeekendChips(); syncDesignDrawerActiveStates(); }
  updateClockTick(true);
  renderCalendar();
  renderNotes();
  restartClockTimer();
});

// Search Engine Picker & Submit
document.getElementById("ntEngBtn").addEventListener("click", (ev) => {
  ev.stopPropagation();
  toggleEngineMenu();
});
document.addEventListener("click", (ev) => {
  const picker = document.getElementById("ntEngPicker");
  if (picker && !picker.contains(ev.target)) closeEngineMenu();
});
document.getElementById("ntSearchForm").addEventListener("submit", (ev) => {
  ev.preventDefault();
  const q = document.getElementById("ntSearchInp").value.trim();
  if (!q) return;
  if (/^https?:\/\//i.test(q)) { location.href = q; return; }
  if (/^[a-z0-9.-]+\.[a-z]{2,}(\/.*)?$/i.test(q) && !q.includes(" ")) { location.href = "https://" + q; return; }
  const eng = SEARCH_ENGINES.find(e => e.id === ntPrefs.searchEngine) || SEARCH_ENGINES[0];
  location.href = eng.url(encodeURIComponent(q));
});

// Notes Studio Controls
document.getElementById("btnNtNoteAdvToggle").addEventListener("click", () => {
  document.getElementById("ntNoteAdvRow").classList.toggle("open");
});
document.getElementById("ntNoteAddForm").addEventListener("submit", async (ev) => {
  ev.preventDefault();
  const inp = document.getElementById("ntQuickNoteInp");
  const txt = inp.value.trim();
  if (!txt) return;
  const parsed = parseSmartNoteInput(txt);
  const advOpen = document.getElementById("ntNoteAdvRow").classList.contains("open");
  const tm = document.getElementById("ntNoteTimeInp").value || parsed.time || "";
  const cat = advOpen ? document.getElementById("ntNoteCatSel").value : (parsed.cat || document.getElementById("ntNoteCatSel").value || "شخصی");
  const prio = advOpen ? document.getElementById("ntNotePrioSel").value : (parsed.prio || document.getElementById("ntNotePrioSel").value || "normal");
  const pin = document.getElementById("ntNotePinChk").checked || prio === "high";
  const target = parsed.date || sel;
  const key = `${target.jy}-${target.jm}-${target.jd}`;

  if (!Array.isArray(notes[key])) notes[key] = [];
  notes[key].push({ t: txt, tm, cat, prio, col: "", clDone: [], pin, done: false, fired: false });
  inp.value = "";
  document.getElementById("ntNoteTimeInp").value = "";
  document.getElementById("ntNotePinChk").checked = false;
  await persistStoreKey("cal_notes_v4", notes, true);
  renderCalendar();
  renderNotes();
});

document.getElementById("ntNoteSearchInp").addEventListener("input", () => renderNotes());
document.querySelectorAll("#ntNoteFilters .nt-fchip").forEach(btn => {
  btn.addEventListener("click", () => {
    currentNoteFilter = btn.getAttribute("data-nf") || "selday";
    document.querySelectorAll("#ntNoteFilters .nt-fchip").forEach(b => b.classList.toggle("act", b === btn));
    renderNotes();
  });
});

// Note Edit Modal
document.getElementById("btnCloseNoteEdit").addEventListener("click", closeNoteEditModal);
document.getElementById("btnCancelNoteEdit").addEventListener("click", closeNoteEditModal);
document.getElementById("ntNoteEditForm").addEventListener("submit", async (ev) => {
  ev.preventDefault();
  if (!editingNoteRef) return;
  const { key, idx } = editingNoteRef;
  if (!notes[key] || !notes[key][idx]) { closeNoteEditModal(); return; }
  const cur = normNote(notes[key][idx]);
  cur.t = document.getElementById("ntEditNoteTxt").value.trim();
  cur.cat = document.getElementById("ntEditNoteCat").value || "شخصی";
  cur.prio = document.getElementById("ntEditNotePrio").value || "normal";
  const newTm = document.getElementById("ntEditNoteTime").value || "";
  if (newTm !== cur.tm) cur.fired = false;
  cur.tm = newTm;
  cur.pin = document.getElementById("ntEditNotePin").checked;
  notes[key][idx] = cur;
  closeNoteEditModal();
  await persistStoreKey("cal_notes_v4", notes, true);
  renderNotes();
});

// Weather & Market Controls
document.getElementById("btnNtCityPick").addEventListener("click", () => {
  const panel = document.getElementById("ntCityPanel");
  const willOpen = !panel.classList.contains("open");
  if (willOpen) renderCityChips();
  panel.classList.toggle("open", willOpen);
});
document.getElementById("btnNtRefreshWeather").addEventListener("click", refreshWeatherOnly);
document.getElementById("btnNtRefreshMkt").addEventListener("click", refreshMarketOnly);
document.getElementById("btnNtRefreshNews").addEventListener("click", () => refreshNewsCategory(currentNewsCat, true));
document.getElementById("btnNtFalRefresh").addEventListener("click", () => { ntFalOffset = (ntFalOffset + 17) % 100003; renderFalCard(); });
document.getElementById("ntFalSaveBirthBtn").addEventListener("click", saveNtBirthAndCalcFal);
document.querySelectorAll("#ntNewsCatChips .nt-fchip").forEach(btn => {
  btn.addEventListener("click", () => {
    currentNewsCat = btn.getAttribute("data-ncat") || "top";
    document.querySelectorAll("#ntNewsCatChips .nt-fchip").forEach(b => b.classList.toggle("act", b === btn));
    renderNewsFromCache();
    refreshNewsCategory(currentNewsCat, false);
  });
});

document.getElementById("btnNtMktSelect").addEventListener("click", () => {
  const panel = document.getElementById("ntMktSelPanel");
  const willOpen = !panel.classList.contains("open");
  if (willOpen) renderMktSelectorPanel();
  panel.classList.toggle("open", willOpen);
});
document.getElementById("btnNtMktReset").addEventListener("click", async () => {
  delete storeMap[MKT_PREFS_KEY];
  selfWriteDepth++;
  try { await chrome.storage.local.set({ [STORAGE_KEY]: { ...storeMap } }); }
  finally { setTimeout(() => { selfWriteDepth = Math.max(0, selfWriteDepth - 1); }, 80); }
  renderMktSelectorPanel();
  renderMarketFromStore();
});
document.querySelectorAll("#ntMktCatChips .nt-fchip").forEach(btn => {
  btn.addEventListener("click", () => {
    currentMktCat = btn.getAttribute("data-mcat") || "all";
    document.querySelectorAll("#ntMktCatChips .nt-fchip").forEach(b => b.classList.toggle("act", b === btn));
    renderMarketFromStore();
  });
});

// Calendar & Topbar Navigation
document.getElementById("btnCalPrev").addEventListener("click", () => { vm--; if (vm < 1) { vm = 12; vy--; } renderCalendar(); });
document.getElementById("btnCalNext").addEventListener("click", () => { vm++; if (vm > 12) { vm = 1; vy++; } renderCalendar(); });
document.getElementById("btnCalToday").addEventListener("click", () => { sel = { ...tod }; syncViewToCalType(); renderCalendar(); renderNotes(); });
document.getElementById("btnCalSyncHol").addEventListener("click", () => syncRemoteIrHolidays(true));
document.getElementById("btnNtSidePanel").addEventListener("click", async () => {
  try { const win = await chrome.windows.getCurrent(); await chrome.sidePanel.open({ windowId: win.id }); }
  catch (e) { chrome.tabs.create({ url: chrome.runtime.getURL("host.html?mode=fulltab") }); }
});
document.getElementById("btnNtFullApp").addEventListener("click", () => { location.href = chrome.runtime.getURL("host.html?mode=fulltab"); });
document.getElementById("btnNtThemeToggle").addEventListener("click", async () => {
  const wantLight = getEffectiveDark();
  cfg.theme = wantLight ? "light" : "dark";
  cfg.systemSync = false;
  if (wantLight && (cfg.ui === "amoled" || cfg.ui === "cyber" || cfg.ui === "yalda")) cfg.ui = "ios26";
  await persistStoreKey("cal_cfg_v4", cfg, true);
  applyThemeAndLang();
});

// Link Modal & Escape handling
const closeModal = () => {
  const modal = document.getElementById("ntLinkModal");
  if (document.activeElement && modal.contains(document.activeElement)) document.activeElement.blur();
  modal.inert = true;
  modal.classList.remove("open");
};
document.getElementById("btnCloseLinkModal").addEventListener("click", closeModal);
document.getElementById("btnCancelLinkModal").addEventListener("click", closeModal);
document.getElementById("ntLinkForm").addEventListener("submit", async (ev) => {
  ev.preventDefault();
  const name = document.getElementById("ntLinkNameInp").value.trim();
  let url = document.getElementById("ntLinkUrlInp").value.trim();
  const icon = document.getElementById("ntLinkIconInp").value.trim() || "🌐";
  if (!name || !url) return;
  if (!/^https?:\/\//i.test(url)) url = "https://" + url;
  links.push({ name, url, icon });
  await chrome.storage.local.set({ [LINKS_KEY]: links });
  document.getElementById("ntLinkForm").reset();
  closeModal();
  renderLinks();
});

document.addEventListener("keydown", (ev) => {
  if (ev.key === "Escape") {
    closeEngineMenu();
    closeClockWeatherPopover();
    if (document.getElementById("ntNoteEditModal")?.classList.contains("open")) closeNoteEditModal();
    else if (document.getElementById("ntLinkModal")?.classList.contains("open")) closeModal();
    else if (designBackdrop.classList.contains("open")) closeDesignDrawer();
  }
});

// Live Cross-Tab Sync
chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== "local" || selfWriteDepth > 0) return;
  let needApply = false;
  if (changes[STORAGE_KEY]) {
    storeMap = changes[STORAGE_KEY].newValue || {};
    cfg = { ...DEFAULT_CFG, ...safeJson(storeMap["cal_cfg_v4"], {}) };
    notes = safeJson(storeMap["cal_notes_v4"], {});
    needApply = true;
    renderCalendar();
    renderTopEmergencyBanner();
    renderNotes();
    renderWeatherFromStore();
    renderMarketFromStore();
    renderFalCard();
  }
  if (changes[NT_PREFS_KEY]) {
    ntPrefs = normalizeNtPrefs(changes[NT_PREFS_KEY].newValue);
    needApply = true;
    renderSearchEnginePicker();
    if (drawerBuilt) renderCardManagerList();
  }
  if (changes[CUSTOM_WP_KEY]) {
    customWpState = normalizeCustomWpState(changes[CUSTOM_WP_KEY].newValue);
    needApply = true;
  }
  if (changes[LINKS_KEY] && Array.isArray(changes[LINKS_KEY].newValue)) {
    links = changes[LINKS_KEY].newValue;
    renderLinks();
  }
  if (needApply) {
    applyThemeAndLang();
    updateClockTick(true);
    restartClockTimer();
  }
});

// Bootstrap
async function boot() {
  try {
    const res = await chrome.storage.local.get([STORAGE_KEY, LINKS_KEY, NT_PREFS_KEY, CUSTOM_WP_KEY, LIVE_TS_KEY, NEWS_CACHE_KEY]);
    storeMap = (res && res[STORAGE_KEY] && typeof res[STORAGE_KEY] === "object") ? { ...res[STORAGE_KEY] } : {};
    cfg = { ...DEFAULT_CFG, ...safeJson(storeMap["cal_cfg_v4"], {}) };
    notes = safeJson(storeMap["cal_notes_v4"], {});
    ntPrefs = normalizeNtPrefs(res[NT_PREFS_KEY]);
    customWpState = normalizeCustomWpState(res[CUSTOM_WP_KEY]);
    if (Array.isArray(res[LINKS_KEY])) links = res[LINKS_KEY];
    if (res[NEWS_CACHE_KEY] && typeof res[NEWS_CACHE_KEY] === "object") newsCacheMap = res[NEWS_CACHE_KEY];

    const lastLiveTs = Number(res[LIVE_TS_KEY]) || 0;
    const stale = (Date.now() - lastLiveTs > 15 * 60 * 1000);
    const [, , cityName] = String(cfg.city || "35.6892,51.3890,تهران").split(",");
    const cachedW = safeJson(storeMap["w_cache_" + cityName], null);
    const cachedAqiFresh = readFreshAqiCacheObj(cityName);
    if (cachedW && (cachedW.current || cachedW.current_weather)) {
      const cw0 = cachedW.current || {};
      const cw1 = cachedW.current_weather || {};
      const cCode = cw0.weather_code ?? cw1.weathercode;
      if (cCode !== undefined && cCode !== null) currentWeatherCodeNt = Number(cCode);
      const cDay = cw0.is_day ?? cw1.is_day;
      currentWeatherIsDayNt = cDay !== undefined ? Number(cDay) === 1 : (new Date().getHours() >= 6 && new Date().getHours() < 18);
    }
    if (cachedAqiFresh && isFinite(Number(cachedAqiFresh.aqi))) {
      currentAqiNumNt = Math.round(Number(cachedAqiFresh.aqi));
    }
    const needsWeather = ntPrefs.showClockWeather && (!cachedW || !cachedW.current || cachedW.current.relative_humidity_2m == null || !cachedAqiFresh || stale);
    const needsMarket = ntPrefs.cardsEnabled.market && (!storeMap["mkt_cache_smartcal_v62"] || stale);
    if (needsWeather) setTimeout(refreshWeatherOnly, 250);
    if (needsMarket) setTimeout(refreshMarketOnly, 400);
    if (ntPrefs.cardsEnabled.news) setTimeout(() => refreshNewsCategory(currentNewsCat, false), 550);
  } catch (e) {}

  try {
    const r = await fetch(chrome.runtime.getURL("app/holidays.json"));
    if (r.ok) holidaysData = await r.json();
  } catch (e) {}

  syncViewToCalType();
  applyThemeAndLang();
  renderSearchEnginePicker();
  updateClockTick(true);
  renderLinks();
  renderCalendar();
  renderNotes();
  renderTopEmergencyBanner();
  renderWeatherFromStore();
  renderMarketFromStore();
  renderNewsFromCache();
  setTimeout(() => syncRemoteIrHolidays(false), 650);
  restartClockTimer();
}

boot();


async function detectExactLocationNt() {
  const btn = document.getElementById("btnNtAutoLoc");
  if (btn) { btn.disabled = true; btn.textContent = "⏳ GPS..."; }
  try {
    let lat = null, lon = null, acc = null, src = "gps";
    if ("geolocation" in navigator) {
      try {
        const pos = await new Promise((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject, { enableHighAccuracy: true, timeout: 9000, maximumAge: 60000 });
        });
        if (pos && pos.coords) { lat = pos.coords.latitude; lon = pos.coords.longitude; acc = Math.round(pos.coords.accuracy || 0); }
      } catch (e) {}
    }
    if (lat === null || lon === null) {
      src = "ip";
      const ipRaw = await proxyFetchBg("https://ipwho.is/", null, 6000);
      const ipData = ipRaw ? safeJson(ipRaw, null) : null;
      if (ipData && ipData.success && ipData.latitude && ipData.longitude) {
        lat = Number(ipData.latitude); lon = Number(ipData.longitude);
      }
    }
    if (lat !== null && lon !== null) {
      const cLat = Number(lat.toFixed(5)), cLon = Number(lon.toFixed(5));
      const langP = cfg.lang === "en" ? "en" : (cfg.lang === "ku" ? "ku,fa,en" : "fa,en");
      const nomRaw = await proxyFetchBg(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${cLat}&lon=${cLon}&zoom=16&addressdetails=1&accept-language=${encodeURIComponent(langP)}`, null, 7000);
      const nom = nomRaw ? safeJson(nomRaw, null) : null;
      const a = (nom && nom.address) || {};
      const clean = (s) => String(s || "").replace(/ي/g, "ی").replace(/ك/g, "ک").replace(/^استان\s+|^شهرستان\s+/, "").trim();
      const area = clean(a.neighbourhood || a.quarter || a.suburb || a.residential || a.village || a.town || a.city_district || a.city || "");
      const district = clean(a.city_district || a.borough || "");
      const city = clean(a.city || a.town || a.county || "") || area || "تهران";
      const province = clean(a.state || a.province || "");
      cfg.city = `${cLat},${cLon},${city}`;
      if (province) cfg.province = province;
      cfg.exactLoc = { lat: cLat, lon: cLon, area: area || city, district: (district !== area && district !== city) ? district : "", city, province, accuracyM: acc, source: src, updatedAt: Date.now() };
      storeMap["cal_cfg_v4"] = JSON.stringify(cfg);
      selfWriteDepth++;
      try { await chrome.storage.local.set({ [STORAGE_KEY]: { ...storeMap } }); } finally { setTimeout(() => { selfWriteDepth = Math.max(0, selfWriteDepth - 1); }, 80); }
      await refreshWeatherOnly();
    }
  } catch (e) {}
  if (btn) { btn.disabled = false; btn.textContent = tr("🎯 مکان من", "🎯 شوێنەکەم", "🎯 My Spot"); }
}
document.getElementById("btnNtAutoLoc")?.addEventListener("click", detectExactLocationNt);
