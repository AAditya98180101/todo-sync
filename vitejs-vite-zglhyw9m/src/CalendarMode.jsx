import React, { useState, useEffect, useMemo } from "react";
import {
  collection,
  doc,
  addDoc,
  deleteDoc,
  onSnapshot,
  query,
  where,
} from "firebase/firestore";
import { db } from "./firebase";
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Trash2,
  Clock,
  Sparkles,
  CheckCircle2,
  Flame,
  PartyPopper,
  Palette,
} from "lucide-react";

// ---------------- 5 GLOWING CALENDAR THEMES ----------------
const CAL_THEMES = {
  aurora: {
    label: "Aurora",
    grad: "from-violet-600 via-indigo-600 to-cyan-500",
    ring: "ring-violet-400 border-violet-400/60 bg-violet-500/20",
  },
  saffron: {
    label: "Festive",
    grad: "from-orange-500 via-amber-500 to-rose-500",
    ring: "ring-amber-400 border-amber-400/60 bg-amber-500/20",
  },
  emerald: {
    label: "Mint",
    grad: "from-emerald-500 via-teal-500 to-cyan-500",
    ring: "ring-emerald-400 border-emerald-400/60 bg-emerald-500/20",
  },
  ocean: {
    label: "Ocean",
    grad: "from-blue-600 via-sky-500 to-cyan-400",
    ring: "ring-sky-400 border-sky-400/60 bg-sky-500/20",
  },
  rose: {
    label: "Neon Rose",
    grad: "from-fuchsia-600 via-pink-600 to-rose-500",
    ring: "ring-pink-400 border-pink-400/60 bg-pink-500/20",
  },
};

const EVENT_COLORS = [
  { id: "violet", label: "Event", cls: "bg-violet-500/20 text-violet-300 border-violet-500/30" },
  { id: "rose", label: "Exam", cls: "bg-rose-500/20 text-rose-300 border-rose-500/30" },
  { id: "amber", label: "Birthday", cls: "bg-amber-500/20 text-amber-300 border-amber-500/30" },
  { id: "emerald", label: "Personal", cls: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30" },
  { id: "cyan", label: "Hangout", cls: "bg-cyan-500/20 text-cyan-300 border-cyan-500/30" },
];

// ---------------- BIKRAM SAMBAT (NEPALI CALENDAR) ENGINE ----------------
// BS month lengths (Baisakh..Chaitra) anchored at 1 Baisakh 2080 = 2023-04-14
// Covers 11 full Nepali years (2080–2090 BS / Apr 2023 – Apr 2034 AD)
const BS_MONTH_DAYS = {
  2080: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 30], // 365 days (Apr 14 2023 – Apr 12 2024)
  2081: [31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31], // 366 days (Apr 13 2024 – Apr 13 2025)
  2082: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30], // 365 days (Apr 14 2025 – Apr 13 2026)
  2083: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30], // 365 days (Apr 14 2026 – Apr 13 2027)
  2084: [31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 30, 30], // 366 days (Apr 14 2027 – Apr 12 2028)
  2085: [31, 31, 32, 31, 31, 30, 30, 29, 30, 29, 30, 31], // 365 days (Apr 13 2028 – Apr 12 2029)
  2086: [30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 30, 30], // 365 days (Apr 13 2029 – Apr 12 2030)
  2087: [31, 31, 32, 31, 31, 31, 30, 30, 29, 30, 30, 30], // 366 days (Apr 13 2030 – Apr 13 2031)
  2088: [30, 31, 32, 32, 30, 31, 30, 30, 29, 30, 30, 30], // 365 days (Apr 14 2031 – Apr 12 2032)
  2089: [30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 30, 30], // 365 days (Apr 13 2032 – Apr 12 2033)
  2090: [30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 30, 30], // 365 days (Apr 13 2033 – Apr 12 2034)
};

const BS_YEARS = Object.keys(BS_MONTH_DAYS).map(Number);
const AD_YEARS = Array.from({ length: 13 }, (_, i) => 2023 + i); // 2023–2035 AD

const BS_MONTHS_EN = [
  "Baisakh", "Jestha", "Ashadh", "Shrawan", "Bhadra", "Ashwin",
  "Kartik", "Mangsir", "Poush", "Magh", "Falgun", "Chaitra",
];
const BS_MONTHS_NP = [
  "बैशाख", "जेठ", "असार", "साउन", "भदौ", "असोज",
  "कार्तिक", "मंसिर", "पुष", "माघ", "फागुन", "चैत",
];
const WEEKDAYS_EN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const WEEKDAYS_NP = ["आइत", "सोम", "मंगल", "बुध", "बिहि", "शुक्र", "शनि"];
const MONTHS_EN = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const NP_DIGITS = ["०", "१", "२", "३", "४", "५", "६", "७", "८", "९"];
function toNpDigits(num) {
  return String(num).replace(/\d/g, (d) => NP_DIGITS[Number(d)]);
}

const BS_EPOCH_UTC = Date.UTC(2023, 3, 14); // 2023-04-14 = 2080-01-01 BS

function adKeyToUtc(key) {
  const [y, m, d] = key.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
}

function utcToAdKey(ms) {
  const d = new Date(ms);
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(
    d.getUTCDate()
  ).padStart(2, "0")}`;
}

function adKeyToBs(adKey) {
  let diff = Math.round((adKeyToUtc(adKey) - BS_EPOCH_UTC) / 86400000);
  if (diff < 0) return null;
  for (const yr of BS_YEARS) {
    const months = BS_MONTH_DAYS[yr];
    for (let m = 0; m < 12; m++) {
      if (diff < months[m]) {
        return {
          year: yr,
          month: m, // 0..11
          day: diff + 1,
          monthEn: BS_MONTHS_EN[m],
          monthNp: BS_MONTHS_NP[m],
        };
      }
      diff -= months[m];
    }
  }
  return null;
}

function bsToAdKey(bsYear, bsMonth, bsDay) {
  let days = 0;
  for (const yr of BS_YEARS) {
    const months = BS_MONTH_DAYS[yr];
    if (yr < bsYear) {
      days += months.reduce((a, b) => a + b, 0);
    } else if (yr === bsYear) {
      for (let m = 0; m < bsMonth; m++) days += months[m];
      days += bsDay - 1;
      break;
    }
  }
  return utcToAdKey(BS_EPOCH_UTC + days * 86400000);
}

// ---------------- INDIA & NEPAL FESTIVALS (2026–2034) ----------------
const CORE_FESTIVALS = [
  // 2026 (late)
  { date: "2026-12-25", name: "Christmas Day", country: "BOTH", emoji: "🎄" },
  { date: "2026-12-30", name: "Tamu Lhosar", country: "NP", emoji: "🏔️" },

  // 2027
  { date: "2027-01-01", name: "New Year's Day", country: "BOTH", emoji: "🎆" },
  { date: "2027-01-14", name: "Makar Sankranti / Lohri", country: "IN", emoji: "🪁" },
  { date: "2027-01-15", name: "Maghe Sankranti / Pongal", country: "BOTH", emoji: "☀️" },
  { date: "2027-01-26", name: "Republic Day (India)", country: "IN", emoji: "🇮🇳" },
  { date: "2027-01-30", name: "Martyrs' Day (Nepal)", country: "NP", emoji: "🇳🇵" },
  { date: "2027-02-07", name: "Sonam Lhosar", country: "NP", emoji: "🏔️" },
  { date: "2027-02-11", name: "Vasant Panchami / Saraswati Puja", country: "BOTH", emoji: "🌼" },
  { date: "2027-02-19", name: "National Democracy Day (Nepal)", country: "NP", emoji: "🇳🇵" },
  { date: "2027-03-06", name: "Maha Shivaratri", country: "BOTH", emoji: "🔱" },
  { date: "2027-03-09", name: "Gyalpo Lhosar", country: "NP", emoji: "🏔️" },
  { date: "2027-03-10", name: "Eid-ul-Fitr (Tentative)", country: "BOTH", emoji: "🌙" },
  { date: "2027-03-21", name: "Fagu Purnima (Nepal Hills) / Holika Dahan", country: "BOTH", emoji: "🔥" },
  { date: "2027-03-22", name: "Holi / Terai Fagu Purnima", country: "BOTH", emoji: "🎨" },
  { date: "2027-03-26", name: "Good Friday", country: "IN", emoji: "✝️" },
  { date: "2027-04-06", name: "Ghode Jatra", country: "NP", emoji: "🐎" },
  { date: "2027-04-07", name: "Chaitra Navratri / Gudi Padwa", country: "IN", emoji: "🪔" },
  { date: "2027-04-14", name: "Nepali New Year 2084 BS / Baisakhi", country: "BOTH", emoji: "🎉" },
  { date: "2027-04-15", name: "Ram Navami", country: "BOTH", emoji: "🏹" },
  { date: "2027-04-19", name: "Mahavir Jayanti", country: "IN", emoji: "🙏" },
  { date: "2027-04-20", name: "Hanuman Jayanti", country: "IN", emoji: "🚩" },
  { date: "2027-05-17", name: "Eid al-Adha / Bakrid (Tentative)", country: "BOTH", emoji: "🌙" },
  { date: "2027-05-20", name: "Buddha Jayanti / Buddha Purnima", country: "BOTH", emoji: "☸️" },
  { date: "2027-05-29", name: "Republic Day (Nepal)", country: "NP", emoji: "🇳🇵" },
  { date: "2027-07-05", name: "Jagannath Rath Yatra", country: "IN", emoji: "🛕" },
  { date: "2027-07-18", name: "Guru Purnima", country: "BOTH", emoji: "🙏" },
  { date: "2027-08-15", name: "Independence Day (India)", country: "IN", emoji: "🇮🇳" },
  { date: "2027-08-17", name: "Raksha Bandhan / Janai Purnima", country: "BOTH", emoji: "🧵" },
  { date: "2027-08-18", name: "Gai Jatra", country: "NP", emoji: "🎭" },
  { date: "2027-08-25", name: "Krishna Janmashtami", country: "BOTH", emoji: "🦚" },
  { date: "2027-09-03", name: "Hartalika Teej", country: "BOTH", emoji: "🌺" },
  { date: "2027-09-04", name: "Ganesh Chaturthi", country: "IN", emoji: "🐘" },
  { date: "2027-09-12", name: "Onam", country: "IN", emoji: "🌸" },
  { date: "2027-09-14", name: "Indra Jatra", country: "NP", emoji: "🎊" },
  { date: "2027-09-17", name: "Vishwakarma Puja", country: "IN", emoji: "⚙️" },
  { date: "2027-09-19", name: "Constitution Day (Nepal)", country: "NP", emoji: "🇳🇵" },
  { date: "2027-09-30", name: "Ghatasthapana / Sharad Navratri", country: "BOTH", emoji: "🪔" },
  { date: "2027-10-02", name: "Gandhi Jayanti", country: "IN", emoji: "🕊️" },
  { date: "2027-10-07", name: "Durga Ashtami / Maha Ashtami", country: "BOTH", emoji: "🌺" },
  { date: "2027-10-08", name: "Maha Navami", country: "BOTH", emoji: "🪔" },
  { date: "2027-10-09", name: "Vijaya Dashami / Dussehra / Dashain Tika", country: "BOTH", emoji: "🏹" },
  { date: "2027-10-18", name: "Karwa Chauth", country: "IN", emoji: "🌕" },
  { date: "2027-10-27", name: "Dhanteras / Kaag Tihar", country: "BOTH", emoji: "✨" },
  { date: "2027-10-28", name: "Chhoti Diwali / Kukur Tihar", country: "BOTH", emoji: "🐕" },
  { date: "2027-10-29", name: "Diwali / Laxmi Puja (Tihar)", country: "BOTH", emoji: "🪔" },
  { date: "2027-10-30", name: "Govardhan Puja / Mha Puja", country: "BOTH", emoji: "🏔️" },
  { date: "2027-10-31", name: "Bhai Dooj / Bhai Tika", country: "BOTH", emoji: "💛" },
  { date: "2027-11-04", name: "Chhath Puja (Evening Arghya)", country: "BOTH", emoji: "🌅" },
  { date: "2027-11-05", name: "Chhath Puja (Morning Arghya)", country: "BOTH", emoji: "☀️" },
  { date: "2027-11-14", name: "Guru Nanak Jayanti / Dev Diwali", country: "IN", emoji: "🙏" },
  { date: "2027-12-25", name: "Christmas Day", country: "BOTH", emoji: "🎄" },
  { date: "2027-12-30", name: "Tamu Lhosar", country: "NP", emoji: "🏔️" },

  // 2028
  { date: "2028-01-01", name: "New Year's Day", country: "BOTH", emoji: "🎆" },
  { date: "2028-01-14", name: "Lohri / Makar Sankranti Eve", country: "IN", emoji: "🪁" },
  { date: "2028-01-15", name: "Makar / Maghe Sankranti / Pongal", country: "BOTH", emoji: "☀️" },
  { date: "2028-01-26", name: "Republic Day (India)", country: "IN", emoji: "🇮🇳" },
  { date: "2028-01-30", name: "Martyrs' Day (Nepal)", country: "NP", emoji: "🇳🇵" },
  { date: "2028-01-31", name: "Vasant Panchami / Saraswati Puja", country: "BOTH", emoji: "🌼" },
  { date: "2028-02-19", name: "National Democracy Day (Nepal)", country: "NP", emoji: "🇳🇵" },
  { date: "2028-02-23", name: "Maha Shivaratri", country: "BOTH", emoji: "🔱" },
  { date: "2028-02-27", name: "Eid-ul-Fitr (Tentative)", country: "BOTH", emoji: "🌙" },
  { date: "2028-03-10", name: "Holika Dahan / Fagu Purnima (Hills)", country: "BOTH", emoji: "🔥" },
  { date: "2028-03-11", name: "Holi / Terai Fagu Purnima", country: "BOTH", emoji: "🎨" },
  { date: "2028-03-27", name: "Chaitra Navratri / Gudi Padwa", country: "IN", emoji: "🪔" },
  { date: "2028-04-03", name: "Ram Navami", country: "BOTH", emoji: "🏹" },
  { date: "2028-04-07", name: "Mahavir Jayanti", country: "IN", emoji: "🙏" },
  { date: "2028-04-13", name: "Nepali New Year 2085 BS", country: "BOTH", emoji: "🎉" },
  { date: "2028-04-14", name: "Good Friday / Baisakhi / Ambedkar Jayanti", country: "IN", emoji: "✨" },
  { date: "2028-05-06", name: "Eid al-Adha / Bakrid (Tentative)", country: "BOTH", emoji: "🌙" },
  { date: "2028-05-08", name: "Buddha Jayanti / Buddha Purnima", country: "BOTH", emoji: "☸️" },
  { date: "2028-05-29", name: "Republic Day (Nepal)", country: "NP", emoji: "🇳🇵" },
  { date: "2028-06-24", name: "Jagannath Rath Yatra", country: "IN", emoji: "🛕" },
  { date: "2028-07-06", name: "Guru Purnima", country: "BOTH", emoji: "🙏" },
  { date: "2028-08-05", name: "Raksha Bandhan / Janai Purnima", country: "BOTH", emoji: "🧵" },
  { date: "2028-08-13", name: "Krishna Janmashtami", country: "BOTH", emoji: "🦚" },
  { date: "2028-08-15", name: "Independence Day (India)", country: "IN", emoji: "🇮🇳" },
  { date: "2028-08-22", name: "Hartalika Teej", country: "BOTH", emoji: "🌺" },
  { date: "2028-08-23", name: "Ganesh Chaturthi", country: "IN", emoji: "🐘" },
  { date: "2028-09-01", name: "Onam", country: "IN", emoji: "🌸" },
  { date: "2028-09-17", name: "Vishwakarma Puja", country: "IN", emoji: "⚙️" },
  { date: "2028-09-19", name: "Ghatasthapana / Sharad Navratri & Constitution Day (NP)", country: "BOTH", emoji: "🪔" },
  { date: "2028-09-26", name: "Durga Ashtami / Maha Navami", country: "BOTH", emoji: "🌺" },
  { date: "2028-09-27", name: "Vijaya Dashami / Dussehra / Dashain Tika", country: "BOTH", emoji: "🏹" },
  { date: "2028-10-02", name: "Gandhi Jayanti", country: "IN", emoji: "🕊️" },
  { date: "2028-10-07", name: "Karwa Chauth", country: "IN", emoji: "🌕" },
  { date: "2028-10-15", name: "Dhanteras / Kaag Tihar", country: "BOTH", emoji: "✨" },
  { date: "2028-10-17", name: "Diwali / Laxmi Puja (Tihar)", country: "BOTH", emoji: "🪔" },
  { date: "2028-10-18", name: "Govardhan Puja / Mha Puja", country: "BOTH", emoji: "🏔️" },
  { date: "2028-10-19", name: "Bhai Dooj / Bhai Tika", country: "BOTH", emoji: "💛" },
  { date: "2028-10-23", name: "Chhath Puja", country: "BOTH", emoji: "🌅" },
  { date: "2028-11-02", name: "Dev Diwali / Kartik Purnima", country: "IN", emoji: "🙏" },
  { date: "2028-12-25", name: "Christmas Day", country: "BOTH", emoji: "🎄" },
  { date: "2028-12-30", name: "Tamu Lhosar", country: "NP", emoji: "🏔️" },
];

// Recurring fixed-date India & Nepal holidays for 2029–2034
function buildFestivals() {
  const list = [...CORE_FESTIVALS];
  for (let yr = 2029; yr <= 2034; yr++) {
    const bsNewYear = yr + 57;
    const bsNewYearDate = BS_MONTH_DAYS[bsNewYear] ? bsToAdKey(bsNewYear, 0, 1) : `${yr}-04-14`;
    list.push(
      { date: `${yr}-01-01`, name: "New Year's Day", country: "BOTH", emoji: "🎆" },
      { date: `${yr}-01-14`, name: "Makar / Maghe Sankranti", country: "BOTH", emoji: "🪁" },
      { date: `${yr}-01-26`, name: "Republic Day (India)", country: "IN", emoji: "🇮🇳" },
      { date: `${yr}-01-30`, name: "Martyrs' Day (Nepal)", country: "NP", emoji: "🇳🇵" },
      { date: `${yr}-02-19`, name: "National Democracy Day (Nepal)", country: "NP", emoji: "🇳🇵" },
      { date: bsNewYearDate, name: `Nepali New Year ${bsNewYear} BS / Baisakhi`, country: "BOTH", emoji: "🎉" },
      { date: `${yr}-05-29`, name: "Republic Day (Nepal)", country: "NP", emoji: "🇳🇵" },
      { date: `${yr}-08-15`, name: "Independence Day (India)", country: "IN", emoji: "🇮🇳" },
      { date: `${yr}-09-17`, name: "Vishwakarma Puja", country: "IN", emoji: "⚙️" },
      { date: `${yr}-09-19`, name: "Constitution Day (Nepal)", country: "NP", emoji: "🇳🇵" },
      { date: `${yr}-10-02`, name: "Gandhi Jayanti", country: "IN", emoji: "🕊️" },
      { date: `${yr}-12-25`, name: "Christmas Day", country: "BOTH", emoji: "🎄" },
      { date: `${yr}-12-30`, name: "Tamu Lhosar", country: "NP", emoji: "🏔️" }
    );
  }
  return list;
}

const FESTIVALS = buildFestivals();

function toDateKey(year, month, day) {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function getTodayKey() {
  const d = new Date();
  return toDateKey(d.getFullYear(), d.getMonth(), d.getDate());
}

function daysBetween(fromKey, toKey) {
  return Math.round((adKeyToUtc(toKey) - adKeyToUtc(fromKey)) / 86400000);
}

export default function CalendarMode({
  user,
  isGuest = false,
  isLight = false,
  tasks = [],
}) {
  const eventsLocalKey = `todo_sync_cal_events_v1_${user?.uid || "guest"}`;
  const themeLocalKey = `todo_sync_cal_theme_v1`;
  const fitnessKey = `todo_sync_fitness_v5_${user?.uid || "guest"}`;

  const today = new Date();
  const todayKey = getTodayKey();
  const todayBs = adKeyToBs(todayKey) || { year: 2083, month: 8, day: 11 };

  const [calSystem, setCalSystem] = useState("AD"); // "AD" | "BS"
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [bsYear, setBsYear] = useState(todayBs.year);
  const [bsMonth, setBsMonth] = useState(todayBs.month);

  const [selectedDate, setSelectedDate] = useState(todayKey);
  const [regionFilter, setRegionFilter] = useState("BOTH");
  const [calThemeKey, setCalThemeKey] = useState(() => {
    try {
      return localStorage.getItem(themeLocalKey) || "aurora";
    } catch {
      return "aurora";
    }
  });
  const [showThemePicker, setShowThemePicker] = useState(false);
  const [monthAnimKey, setMonthAnimKey] = useState(0);
  const [slideDir, setSlideDir] = useState("pop"); // "next" | "prev" | "pop"

  const [events, setEvents] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(eventsLocalKey) || "[]");
    } catch {
      return [];
    }
  });

  const [evTitle, setEvTitle] = useState("");
  const [evTime, setEvTime] = useState("");
  const [evColor, setEvColor] = useState("violet");
  const [evNote, setEvNote] = useState("");

  const [workoutDates, setWorkoutDates] = useState([]);
  useEffect(() => {
    try {
      const f = JSON.parse(localStorage.getItem(fitnessKey) || "null");
      if (f?.completedDates) setWorkoutDates(f.completedDates);
    } catch {}
  }, [fitnessKey]);

  useEffect(() => {
    try {
      localStorage.setItem(themeLocalKey, calThemeKey);
    } catch {}
  }, [calThemeKey, themeLocalKey]);

  useEffect(() => {
    if (!user || isGuest) {
      try {
        setEvents(JSON.parse(localStorage.getItem(eventsLocalKey) || "[]"));
      } catch {
        setEvents([]);
      }
      return;
    }
    const q = query(collection(db, "events"), where("userId", "==", user.uid));
    const unsub = onSnapshot(
      q,
      (snap) => {
        setEvents(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      },
      () => {
        try {
          setEvents(JSON.parse(localStorage.getItem(eventsLocalKey) || "[]"));
        } catch {}
      }
    );
    return () => unsub();
  }, [user, isGuest, eventsLocalKey]);

  const theme = CAL_THEMES[calThemeKey] || CAL_THEMES.aurora;

  const visibleFestivals = useMemo(
    () =>
      FESTIVALS.filter((f) => {
        if (regionFilter === "BOTH") return true;
        return f.country === "BOTH" || f.country === regionFilter;
      }),
    [regionFilter]
  );

  const handleAddEvent = async (e) => {
    e.preventDefault();
    if (!evTitle.trim()) return;
    const payload = {
      title: evTitle.trim(),
      date: selectedDate,
      time: evTime,
      color: evColor,
      note: evNote.trim(),
      userId: user?.uid || "guest",
      createdAt: Date.now(),
    };

    if (user && !isGuest) {
      try {
        await addDoc(collection(db, "events"), payload);
        setEvTitle("");
        setEvTime("");
        setEvNote("");
        return;
      } catch {}
    }

    const next = [...events, { ...payload, id: `loc-${Date.now()}` }];
    setEvents(next);
    try {
      localStorage.setItem(eventsLocalKey, JSON.stringify(next));
    } catch {}
    setEvTitle("");
    setEvTime("");
    setEvNote("");
  };

  const handleDeleteEvent = async (ev) => {
    if (user && !isGuest && !String(ev.id).startsWith("loc-")) {
      try {
        await deleteDoc(doc(db, "events", ev.id));
        return;
      } catch {}
    }
    const next = events.filter((item) => item.id !== ev.id);
    setEvents(next);
    try {
      localStorage.setItem(eventsLocalKey, JSON.stringify(next));
    } catch {}
  };

  const triggerAnim = (dir = "pop") => {
    setSlideDir(dir);
    setMonthAnimKey((k) => k + 1);
  };

  const changeMonth = (delta) => {
    if (calSystem === "BS") {
      let m = bsMonth + delta;
      let y = bsYear;
      if (m < 0) {
        m = 11;
        y -= 1;
      } else if (m > 11) {
        m = 0;
        y += 1;
      }
      if (BS_MONTH_DAYS[y]) {
        setBsYear(y);
        setBsMonth(m);
        triggerAnim(delta > 0 ? "next" : "prev");
      }
      return;
    }

    let m = viewMonth + delta;
    let y = viewYear;
    if (m < 0) {
      m = 11;
      y -= 1;
    } else if (m > 11) {
      m = 0;
      y += 1;
    }
    if (y >= AD_YEARS[0] && y <= AD_YEARS[AD_YEARS.length - 1]) {
      setViewMonth(m);
      setViewYear(y);
      triggerAnim(delta > 0 ? "next" : "prev");
    }
  };

  const jumpToToday = () => {
    const now = new Date();
    const tKey = getTodayKey();
    const tBs = adKeyToBs(tKey);
    setViewYear(now.getFullYear());
    setViewMonth(now.getMonth());
    if (tBs) {
      setBsYear(tBs.year);
      setBsMonth(tBs.month);
    }
    setSelectedDate(tKey);
    triggerAnim("pop");
  };

  const jumpToDateKey = (dateKey) => {
    const [y, m] = dateKey.split("-").map(Number);
    setViewYear(y);
    setViewMonth(m - 1);
    const b = adKeyToBs(dateKey);
    if (b) {
      setBsYear(b.year);
      setBsMonth(b.month);
    }
    setSelectedDate(dateKey);
    triggerAnim("pop");
  };

  // Build Calendar Grid Cells for AD or BS
  const cells = [];
  if (calSystem === "BS") {
    const daysInBsMonth = BS_MONTH_DAYS[bsYear]?.[bsMonth] || 30;
    const firstAdKey = bsToAdKey(bsYear, bsMonth, 1);
    const firstWeekday = new Date(adKeyToUtc(firstAdKey)).getUTCDay();
    for (let i = 0; i < firstWeekday; i++) cells.push(null);
    for (let d = 1; d <= daysInBsMonth; d++) {
      const adKey = bsToAdKey(bsYear, bsMonth, d);
      const adDayNum = Number(adKey.split("-")[2]);
      const weekday = new Date(adKeyToUtc(adKey)).getUTCDay();
      cells.push({
        adKey,
        primaryLabel: toNpDigits(d),
        secondaryLabel: String(adDayNum),
        isSaturday: weekday === 6,
      });
    }
  } else {
    const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    for (let i = 0; i < firstDayOfWeek; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
      const adKey = toDateKey(viewYear, viewMonth, d);
      const bs = adKeyToBs(adKey);
      const weekday = new Date(viewYear, viewMonth, d).getDay();
      cells.push({
        adKey,
        primaryLabel: String(d),
        secondaryLabel: bs ? toNpDigits(bs.day) : "",
        isSaturday: weekday === 6,
      });
    }
  }

  const getFestivalsFor = (key) => visibleFestivals.filter((f) => f.date === key);
  const getEventsFor = (key) => events.filter((e) => e.date === key);
  const getTasksFor = (key) =>
    (tasks || []).filter((t) => {
      const due = t.dueDate || t.due || "";
      return typeof due === "string" && due.slice(0, 10) === key;
    });

  const selectedFestivals = getFestivalsFor(selectedDate);
  const selectedEvents = getEventsFor(selectedDate);
  const selectedTasks = getTasksFor(selectedDate);
  const selectedHadWorkout = workoutDates.includes(selectedDate);
  const selectedBs = adKeyToBs(selectedDate);

  const upcomingItems = [
    ...visibleFestivals
      .filter((f) => f.date >= todayKey)
      .map((f) => ({
        id: `fest-${f.date}-${f.name}`,
        date: f.date,
        title: `${f.emoji} ${f.name}`,
        badge: f.country === "IN" ? "🇮🇳 India" : f.country === "NP" ? "🇳🇵 Nepal" : "🇮🇳🇳🇵 Both",
      })),
    ...events
      .filter((e) => e.date >= todayKey)
      .map((e) => ({
        id: `ev-${e.id}`,
        date: e.date,
        title: e.title,
        badge: EVENT_COLORS.find((c) => c.id === e.color)?.label || "Event",
      })),
  ]
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 6);

  const cardBg = isLight
    ? "bg-white/90 border-slate-200 text-slate-900 shadow-sm"
    : "bg-slate-900/70 border-white/10 text-white backdrop-blur-md";
  const subText = isLight ? "text-slate-600" : "text-slate-300";
  const inputCls = isLight
    ? "bg-slate-100 border-slate-300 text-slate-900 placeholder-slate-400"
    : "bg-white/10 border-white/15 text-white placeholder-slate-400";

  // Header Subtitle showing matching month in the other calendar
  const headerSubtitle =
    calSystem === "BS"
      ? `${BS_MONTHS_EN[bsMonth]} ${bsYear} BS • ${MONTHS_EN[Number(bsToAdKey(bsYear, bsMonth, 1).split("-")[1]) - 1]} / ${MONTHS_EN[Number(bsToAdKey(bsYear, bsMonth, BS_MONTH_DAYS[bsYear]?.[bsMonth] || 30).split("-")[1]) - 1]}`
      : (() => {
          const s = adKeyToBs(toDateKey(viewYear, viewMonth, 1));
          const e = adKeyToBs(toDateKey(viewYear, viewMonth, 28));
          if (!s || !e) return "Gregorian Calendar";
          return s.month === e.month
            ? `${s.monthNp} ${toNpDigits(s.year)} (${s.monthEn} ${s.year} BS)`
            : `${s.monthNp}/${e.monthNp} ${toNpDigits(e.year)} (${s.monthEn}/${e.monthEn} BS)`;
        })();

  const gridAnimClass =
    slideDir === "next"
      ? "cal-slide-next"
      : slideDir === "prev"
      ? "cal-slide-prev"
      : "cal-pop-in";

  return (
    <div className="flex-1 h-full overflow-y-auto overscroll-contain px-3 sm:px-6 py-3 sm:py-4 pb-24">
      <style>{`
        @keyframes calFadeIn {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes calSlideNext {
          from { opacity: 0; transform: translateX(22px) scale(0.985); }
          to { opacity: 1; transform: translateX(0) scale(1); }
        }
        @keyframes calSlidePrev {
          from { opacity: 0; transform: translateX(-22px) scale(0.985); }
          to { opacity: 1; transform: translateX(0) scale(1); }
        }
        @keyframes calPopIn {
          from { opacity: 0; transform: scale(0.96); }
          to { opacity: 1; transform: scale(1); }
        }
        @keyframes calCellPop {
          from { opacity: 0; transform: scale(0.88); }
          to { opacity: 1; transform: scale(1); }
        }
        @keyframes calHeroShimmer {
          0% { transform: translateX(-120%) skewX(-18deg); }
          100% { transform: translateX(220%) skewX(-18deg); }
        }
        @keyframes calTodayPulse {
          0%, 100% { box-shadow: 0 0 0 0 rgba(34, 211, 238, 0.45); }
          50% { box-shadow: 0 0 0 5px rgba(34, 211, 238, 0); }
        }
        @keyframes calFloat {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-2.5px); }
        }
        .cal-anim { animation: calFadeIn 0.25s ease-out; }
        .cal-slide-next { animation: calSlideNext 0.28s cubic-bezier(0.22, 1, 0.36, 1); }
        .cal-slide-prev { animation: calSlidePrev 0.28s cubic-bezier(0.22, 1, 0.36, 1); }
        .cal-pop-in { animation: calPopIn 0.24s cubic-bezier(0.22, 1, 0.36, 1); }
        .cal-cell-pop { animation: calCellPop 0.28s cubic-bezier(0.22, 1, 0.36, 1) both; }
        .cal-today-pulse { animation: calTodayPulse 2.4s ease-in-out infinite; }
        .cal-float { display: inline-block; animation: calFloat 2.8s ease-in-out infinite; }
        .cal-hero-shimmer {
          position: absolute;
          inset: 0;
          width: 45%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.16), transparent);
          animation: calHeroShimmer 6s ease-in-out infinite;
          pointer-events: none;
        }
      `}</style>

      <div className="max-w-6xl mx-auto space-y-3.5 sm:space-y-5">
        {/* Top Hero Bar */}
        <div className={`relative overflow-hidden rounded-2xl sm:rounded-3xl p-3.5 sm:p-6 bg-gradient-to-r ${theme.grad} text-white shadow-xl`}>
          <div className="cal-hero-shimmer" />
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 sm:gap-4">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[10px] sm:text-xs font-bold uppercase tracking-wider bg-black/20 px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full w-fit mb-1.5 sm:mb-2">
                <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5 cal-float" />
                {calSystem === "BS" ? "नेपाली पात्रो • 2080–2090 BS" : "Smart Calendar • 2023–2035"}
              </div>
              <h2 className="text-xl sm:text-3xl font-black leading-tight truncate">
                {calSystem === "BS"
                  ? `${BS_MONTHS_NP[bsMonth]} ${toNpDigits(bsYear)}`
                  : `${MONTHS_EN[viewMonth]} ${viewYear}`}
              </h2>
              <p className="text-[11px] sm:text-xs text-white/85 font-semibold mt-0.5 truncate">
                {headerSubtitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 w-full sm:w-auto">
              {/* AD / Nepali BS Switcher */}
              <div className="flex items-center bg-black/30 p-0.5 sm:p-1 rounded-xl text-[11px] sm:text-xs font-extrabold">
                <button
                  onClick={() => {
                    setCalSystem("AD");
                    triggerAnim("pop");
                  }}
                  className={`px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-lg transition active:scale-95 ${
                    calSystem === "AD" ? "bg-white text-slate-900 shadow" : "text-white/85 hover:text-white"
                  }`}
                >
                  AD
                </button>
                <button
                  onClick={() => {
                    setCalSystem("BS");
                    triggerAnim("pop");
                  }}
                  className={`px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-lg transition active:scale-95 ${
                    calSystem === "BS" ? "bg-white text-slate-900 shadow" : "text-white/85 hover:text-white"
                  }`}
                >
                  नेपाली (BS)
                </button>
              </div>

              {/* Quick Month & Year Jumpers */}
              <div className="flex items-center gap-1 bg-black/25 p-0.5 sm:p-1 rounded-xl text-[11px] sm:text-xs font-bold">
                <select
                  aria-label="Select month"
                  value={calSystem === "BS" ? bsMonth : viewMonth}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    if (calSystem === "BS") setBsMonth(val);
                    else setViewMonth(val);
                    triggerAnim("pop");
                  }}
                  className="bg-transparent text-white font-bold px-1.5 py-1 rounded-lg outline-none cursor-pointer"
                >
                  {(calSystem === "BS" ? BS_MONTHS_NP : MONTHS_EN).map((mName, idx) => (
                    <option key={mName} value={idx} className="text-slate-900">
                      {calSystem === "BS" ? mName : mName.slice(0, 3)}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="Select year"
                  value={calSystem === "BS" ? bsYear : viewYear}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    if (calSystem === "BS") setBsYear(val);
                    else setViewYear(val);
                    triggerAnim("pop");
                  }}
                  className="bg-transparent text-white font-extrabold px-1.5 py-1 rounded-lg outline-none cursor-pointer"
                >
                  {(calSystem === "BS" ? BS_YEARS : AD_YEARS).map((yr) => (
                    <option key={yr} value={yr} className="text-slate-900">
                      {calSystem === "BS" ? `${toNpDigits(yr)} (${yr})` : yr}
                    </option>
                  ))}
                </select>
              </div>

              {/* Region Filter */}
              <div className="flex items-center bg-black/25 p-0.5 sm:p-1 rounded-xl text-[11px] sm:text-xs font-bold">
                {[
                  { id: "BOTH", label: "🇮🇳🇳🇵" },
                  { id: "IN", label: "🇮🇳" },
                  { id: "NP", label: "🇳🇵" },
                ].map((r) => (
                  <button
                    key={r.id}
                    onClick={() => setRegionFilter(r.id)}
                    className={`px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-lg transition active:scale-95 ${
                      regionFilter === r.id ? "bg-white text-slate-900 shadow" : "text-white/85 hover:text-white"
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>

              <button
                onClick={() => setShowThemePicker((v) => !v)}
                className="px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl bg-black/25 hover:bg-black/35 text-[11px] sm:text-xs font-bold flex items-center gap-1 transition active:scale-95"
              >
                <Palette className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span className="hidden sm:inline">Theme</span>
              </button>

              <button
                onClick={jumpToToday}
                className="px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-white text-slate-900 text-[11px] sm:text-xs font-extrabold hover:opacity-90 transition active:scale-95"
              >
                {calSystem === "BS" ? "आज" : "Today"}
              </button>

              <div className="flex items-center gap-1 ml-auto sm:ml-0">
                <button
                  onClick={() => changeMonth(-1)}
                  className="p-1.5 sm:p-2 rounded-xl bg-black/25 hover:bg-black/40 transition active:scale-90"
                  aria-label="Previous month"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => changeMonth(1)}
                  className="p-1.5 sm:p-2 rounded-xl bg-black/25 hover:bg-black/40 transition active:scale-90"
                  aria-label="Next month"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {showThemePicker && (
            <div className="relative z-10 flex flex-wrap items-center gap-1.5 sm:gap-2 mt-3 sm:mt-4 pt-2.5 sm:pt-3 border-t border-white/20 cal-anim">
              <span className="text-[11px] sm:text-xs font-bold opacity-90">Theme:</span>
              {Object.entries(CAL_THEMES).map(([k, t]) => (
                <button
                  key={k}
                  onClick={() => setCalThemeKey(k)}
                  className={`px-2.5 sm:px-3 py-1 rounded-full text-[11px] sm:text-xs font-bold bg-gradient-to-r ${t.grad} border ${
                    calThemeKey === k ? "border-white scale-105 shadow" : "border-white/25 opacity-80"
                  } transition active:scale-95`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Main 2-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-5">
          {/* LEFT: Month Grid */}
          <div className={`lg:col-span-7 rounded-2xl sm:rounded-3xl border p-3 sm:p-5 ${cardBg}`}>
            <div className="grid grid-cols-7 text-center mb-1.5 sm:mb-2">
              {(calSystem === "BS" ? WEEKDAYS_NP : WEEKDAYS_EN).map((w, i) => (
                <div
                  key={w}
                  className={`text-[10px] sm:text-xs font-extrabold uppercase py-0.5 sm:py-1 ${
                    calSystem === "BS" && i === 6 ? "text-rose-400" : subText
                  }`}
                >
                  {w}
                </div>
              ))}
            </div>

            <div key={`${calSystem}-${monthAnimKey}`} className={`grid grid-cols-7 gap-1 sm:gap-2 ${gridAnimClass}`}>
              {cells.map((cell, idx) => {
                if (!cell) return <div key={`empty-${idx}`} className="h-11 sm:h-16" />;
                const key = cell.adKey;
                const isToday = key === todayKey;
                const isSelected = key === selectedDate;
                const dayFests = getFestivalsFor(key);
                const dayEvs = getEventsFor(key);
                const dayTasks = getTasksFor(key);
                const didWorkout = workoutDates.includes(key);

                return (
                  <button
                    key={key}
                    onClick={() => setSelectedDate(key)}
                    style={{ animationDelay: `${Math.min(idx * 9, 260)}ms` }}
                    className={`cal-cell-pop h-11 sm:h-16 rounded-xl sm:rounded-2xl border p-1 sm:p-1.5 flex flex-col justify-between transition duration-150 hover:scale-[1.03] active:scale-95 ${
                      isSelected
                        ? `ring-2 ${theme.ring}`
                        : isToday
                        ? "border-cyan-400/75 bg-cyan-500/15 cal-today-pulse"
                        : isLight
                        ? "border-slate-200 hover:bg-slate-100"
                        : "border-white/10 bg-white/5 hover:bg-white/10"
                    }`}
                  >
                    <div className="w-full flex items-start justify-between px-0.5">
                      <span
                        className={`text-[11px] sm:text-sm font-black leading-none ${
                          isToday
                            ? "text-cyan-400"
                            : calSystem === "BS" && cell.isSaturday
                            ? "text-rose-400"
                            : ""
                        }`}
                      >
                        {cell.primaryLabel}
                      </span>
                      {dayFests.length > 0 ? (
                        <span className="text-[10px] sm:text-[11px] leading-none" title={dayFests[0].name}>
                          {dayFests[0].emoji}
                        </span>
                      ) : (
                        <span className="text-[9px] sm:text-[10px] opacity-55 leading-none font-semibold">
                          {cell.secondaryLabel}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between w-full px-0.5">
                      <div className="flex items-center gap-0.5 sm:gap-1">
                        {dayFests.length > 0 && <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />}
                        {dayEvs.length > 0 && <span className="w-1.5 h-1.5 rounded-full bg-violet-400" />}
                        {dayTasks.length > 0 && <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />}
                        {didWorkout && <span className="w-1.5 h-1.5 rounded-full bg-orange-400" />}
                      </div>
                      {dayFests.length > 0 && (
                        <span className="text-[8px] sm:text-[9px] opacity-55 leading-none">
                          {cell.secondaryLabel}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className={`flex flex-wrap items-center gap-2.5 sm:gap-4 mt-2.5 sm:mt-4 pt-2.5 sm:pt-3 border-t border-white/10 text-[10px] sm:text-[11px] font-semibold ${subText}`}>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-400" /> Festival</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-violet-400" /> Event</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-400" /> Task</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-orange-400" /> Workout</span>
            </div>
          </div>

          {/* RIGHT: Selected Day Details + Add Event */}
          <div className={`lg:col-span-5 rounded-2xl sm:rounded-3xl border p-4 sm:p-5 flex flex-col gap-3.5 sm:gap-4 ${cardBg}`}>
            <div key={`sel-${selectedDate}`} className="flex items-start justify-between gap-2 cal-anim">
              <div>
                <div className={`text-[10px] sm:text-xs font-bold uppercase tracking-wider ${subText}`}>Selected Date</div>
                <h3 className="text-base sm:text-xl font-black">
                  {new Date(`${selectedDate}T00:00:00`).toLocaleDateString(undefined, {
                    weekday: "short",
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </h3>
                {selectedBs && (
                  <div className="text-[11px] sm:text-xs font-bold text-amber-400 mt-0.5">
                    🇳🇵 {toNpDigits(selectedBs.day)} {selectedBs.monthNp} {toNpDigits(selectedBs.year)} ({selectedBs.day} {selectedBs.monthEn} {selectedBs.year} BS)
                  </div>
                )}
              </div>
              {selectedHadWorkout && (
                <span className="px-2.5 py-1 rounded-full bg-orange-500/20 text-orange-300 text-[11px] sm:text-xs font-bold flex items-center gap-1 shrink-0">
                  <Flame className="w-3.5 h-3.5 cal-float" /> Done
                </span>
              )}
            </div>

            <div key={`list-${selectedDate}`} className="space-y-2 sm:space-y-2.5 max-h-56 sm:max-h-64 overflow-y-auto pr-1 cal-anim">
              {selectedFestivals.map((f, i) => (
                <div key={`f-${i}`} className="p-2.5 sm:p-3 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-between gap-2">
                  <div className="font-bold text-xs sm:text-sm text-amber-300">
                    <span className="cal-float mr-1">{f.emoji}</span>
                    {f.name}
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-black/25 text-amber-200 shrink-0">
                    {f.country === "IN" ? "🇮🇳 India" : f.country === "NP" ? "🇳🇵 Nepal" : "🇮🇳🇳🇵 Both"}
                  </span>
                </div>
              ))}

              {selectedEvents.map((ev) => {
                const c = EVENT_COLORS.find((x) => x.id === ev.color) || EVENT_COLORS[0];
                return (
                  <div key={ev.id} className={`p-2.5 sm:p-3 rounded-2xl border flex items-start justify-between gap-2 ${c.cls}`}>
                    <div className="min-w-0">
                      <div className="font-bold text-xs sm:text-sm truncate">{ev.title}</div>
                      <div className="text-[11px] opacity-80 flex items-center gap-2 mt-0.5">
                        <span>{c.label}</span>
                        {ev.time && (
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" /> {ev.time}
                          </span>
                        )}
                      </div>
                      {ev.note && <div className="text-[11px] opacity-75 mt-1">{ev.note}</div>}
                    </div>
                    <button onClick={() => handleDeleteEvent(ev)} className="p-1.5 rounded-lg hover:bg-black/25 transition shrink-0">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}

              {selectedTasks.map((t) => (
                <div key={t.id} className="p-2.5 sm:p-3 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center gap-2.5">
                  <CheckCircle2 className={`w-4 h-4 shrink-0 ${t.completed ? "text-emerald-400" : "opacity-60"}`} />
                  <span className={`text-xs sm:text-sm font-semibold truncate ${t.completed ? "line-through opacity-60" : ""}`}>
                    {t.title || t.text}
                  </span>
                </div>
              ))}

              {selectedFestivals.length === 0 && selectedEvents.length === 0 && selectedTasks.length === 0 && (
                <div className={`text-xs text-center py-4 sm:py-6 opacity-70 ${subText}`}>
                  Nothing scheduled on this day yet. Add an event below!
                </div>
              )}
            </div>

            <form onSubmit={handleAddEvent} className="pt-2.5 sm:pt-3 border-t border-white/10 space-y-2 sm:space-y-2.5">
              <div className="text-[11px] sm:text-xs font-extrabold uppercase tracking-wider opacity-80">
                + Add Event on {selectedDate}
              </div>
              <input
                value={evTitle}
                onChange={(e) => setEvTitle(e.target.value)}
                placeholder="Event name (e.g., Exam, Birthday, Dashain Trip)"
                className={`w-full px-3 sm:px-3.5 py-2 sm:py-2.5 rounded-xl border text-xs sm:text-sm outline-none ${inputCls}`}
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="time"
                  value={evTime}
                  onChange={(e) => setEvTime(e.target.value)}
                  className={`px-2.5 sm:px-3 py-2 rounded-xl border text-xs outline-none ${inputCls}`}
                />
                <select
                  value={evColor}
                  onChange={(e) => setEvColor(e.target.value)}
                  className={`px-2.5 sm:px-3 py-2 rounded-xl border text-xs outline-none ${inputCls}`}
                >
                  {EVENT_COLORS.map((c) => (
                    <option key={c.id} value={c.id} className="text-slate-900">
                      Tag: {c.label}
                    </option>
                  ))}
                </select>
              </div>
              <input
                value={evNote}
                onChange={(e) => setEvNote(e.target.value)}
                placeholder="Note (optional)"
                className={`w-full px-3 sm:px-3.5 py-2 sm:py-2.5 rounded-xl border text-xs outline-none ${inputCls}`}
              />
              <button
                type="submit"
                className={`w-full py-2.5 rounded-xl bg-gradient-to-r ${theme.grad} text-white text-xs font-extrabold flex items-center justify-center gap-1.5 shadow hover:opacity-95 active:scale-[0.98] transition`}
              >
                <Plus className="w-4 h-4" /> Save Event
              </button>
            </form>
          </div>
        </div>

        {/* Upcoming Countdown Strip */}
        <div className={`rounded-2xl sm:rounded-3xl border p-3.5 sm:p-5 ${cardBg}`}>
          <div className="flex items-center justify-between mb-2.5 sm:mb-3">
            <h3 className="text-xs sm:text-sm font-extrabold uppercase tracking-wider flex items-center gap-1.5 sm:gap-2">
              <PartyPopper className="w-4 h-4 text-amber-400 cal-float" /> Upcoming Festivals & Events
            </h3>
            <span className={`text-[10px] sm:text-xs ${subText}`}>Tap to jump</span>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-3">
            {upcomingItems.map((item) => {
              const diff = daysBetween(todayKey, item.date);
              const bs = adKeyToBs(item.date);
              const countdown = diff === 0 ? "Today!" : diff === 1 ? "Tomorrow" : `In ${diff}d`;
              return (
                <button
                  key={item.id}
                  onClick={() => jumpToDateKey(item.date)}
                  className={`text-left p-2.5 sm:p-3.5 rounded-xl sm:rounded-2xl border hover:scale-[1.015] active:scale-95 transition ${
                    isLight ? "bg-slate-50 border-slate-200" : "bg-white/5 border-white/10 hover:border-white/25"
                  }`}
                >
                  <div className="flex items-center justify-between gap-1.5 mb-1">
                    <span className="text-[9px] sm:text-[10px] font-bold px-1.5 sm:px-2 py-0.5 rounded-full bg-white/10 truncate">
                      {item.badge}
                    </span>
                    <span className="text-[10px] sm:text-[11px] font-extrabold text-emerald-400 shrink-0">
                      {countdown}
                    </span>
                  </div>
                  <div className="font-bold text-xs sm:text-sm truncate">{item.title}</div>
                  <div className={`text-[10px] sm:text-[11px] mt-0.5 truncate ${subText}`}>
                    {item.date} {bs ? `• ${bs.day} ${bs.monthEn} ${bs.year}` : ""}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
