export function formatLocalDateKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function getTodayKey() {
  return formatLocalDateKey(new Date());
}

export function getDateKeyOffset(offsetDays = 0, baseKey = null) {
  const base = baseKey ? parseLocalDateKey(baseKey) : new Date();
  base.setDate(base.getDate() + offsetDays);
  return formatLocalDateKey(base);
}

export function parseLocalDateKey(key) {
  if (!key || typeof key !== "string") return new Date();
  const [y, m, d] = key.slice(0, 10).split("-").map(Number);
  if (!y || !m || !d) return new Date();
  return new Date(y, m - 1, d);
}

export function getLastNDays(count = 28) {
  const arr = [];
  const now = new Date();
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    arr.push(formatLocalDateKey(d));
  }
  return arr;
}

export function formatLocalDateTimeInput(date) {
  return `${formatLocalDateKey(date)}T${String(date.getHours()).padStart(2, "0")}:${String(
    date.getMinutes()
  ).padStart(2, "0")}`;
}

export function normalizeRepeat(repeat) {
  if (!repeat) return "";
  if (repeat === true) return "daily";
  const r = String(repeat).toLowerCase();
  if (["daily", "weekdays", "weekly", "monthly"].includes(r)) return r;
  return "";
}

export function repeatLabel(repeat) {
  const r = normalizeRepeat(repeat);
  if (r === "daily") return "Daily";
  if (r === "weekdays") return "Weekdays";
  if (r === "weekly") return "Weekly";
  if (r === "monthly") return "Monthly";
  return "";
}

export function getNextDueDate(currentDueDate, repeat) {
  const r = normalizeRepeat(repeat);
  if (!r) return "";
  const base = currentDueDate ? parseLocalDateKey(currentDueDate) : new Date();
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  // If task was overdue, advance from today so the user gets the next future occurrence
  const start = base < today ? today : base;
  const next = new Date(start);

  if (r === "daily") {
    next.setDate(next.getDate() + 1);
  } else if (r === "weekdays") {
    next.setDate(next.getDate() + 1);
    while (next.getDay() === 0 || next.getDay() === 6) {
      next.setDate(next.getDate() + 1);
    }
  } else if (r === "weekly") {
    next.setDate(next.getDate() + 7);
  } else if (r === "monthly") {
    const day = next.getDate();
    next.setMonth(next.getMonth() + 1);
    if (next.getDate() !== day) next.setDate(0);
  }
  return formatLocalDateKey(next);
}

export function getNextAlarmAt(currentAlarmAt, nextDueDate) {
  if (!currentAlarmAt || !nextDueDate) return "";
  const timePart = currentAlarmAt.includes("T") ? currentAlarmAt.split("T")[1].slice(0, 5) : "09:00";
  return `${nextDueDate}T${timePart}`;
}

export function parseNaturalTask(rawText) {
  const trimmed = String(rawText || "").trim();
  let title = trimmed;

  const important = /\b(important|urgent|star|priority)\b/i.test(title);
  const myDay = /\b(my day|today)\b/i.test(title);

  let repeat = "";
  if (/\b(weekdays?|mon(?:day)?\s*(?:-|to)\s*fri(?:day)?)\b/i.test(title)) {
    repeat = "weekdays";
  } else if (/\b(weekly|every week)\b/i.test(title)) {
    repeat = "weekly";
  } else if (/\b(monthly|every month)\b/i.test(title)) {
    repeat = "monthly";
  } else if (/\b(daily|every day|everyday|repeat)\b/i.test(title)) {
    repeat = "daily";
  }

  let dueDate = "";
  let alarmAt = "";

  if (/\btomorrow\b/i.test(title)) {
    dueDate = getDateKeyOffset(1);
    title = title.replace(/\b(on\s+)?tomorrow\b/gi, " ");
  } else if (/\btoday\b/i.test(title)) {
    dueDate = getTodayKey();
    title = title.replace(/\b(on\s+)?today\b/gi, " ");
  }

  const timeMatch = title.match(/\bat\s+(\d{1,2})(?::(\d{2}))?\s*(am|pm)?\b/i);
  if (timeMatch) {
    let h = parseInt(timeMatch[1], 10);
    const m = parseInt(timeMatch[2] || "0", 10);
    const ap = (timeMatch[3] || "").toLowerCase();

    const valid12 = ap ? h >= 1 && h <= 12 : h >= 0 && h <= 23;
    const validMin = m >= 0 && m <= 59;

    if (valid12 && validMin) {
      if (ap === "pm" && h < 12) h += 12;
      if (ap === "am" && h === 12) h = 0;
      const baseDate = dueDate || getTodayKey();
      alarmAt = `${baseDate}T${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
      if (!dueDate) dueDate = baseDate;
      title = title.replace(timeMatch[0], " ");
    }
  }

  title = title
    .replace(/,?\s*\b(important|urgent|priority|star|my day|every day|everyday|daily|weekly|monthly|weekdays?|repeat)\b/gi, " ")
    .replace(/\s*,\s*$/g, "")
    .replace(/^\s*,\s*/g, "")
    .replace(/\s{2,}/g, " ")
    .trim();

  return {
    title: title || trimmed,
    important,
    myDay,
    dueDate,
    alarmAt,
    repeat,
  };
}

// ---------------- SHARED BS/AD DATE CONVERSION (2080–2090 BS) ----------------
// 2086–2090 BS are provisional until Nepal Panchanga Nirnayak Samiti publishes annual tables.
export const BS_MONTH_DAYS = {
  2080: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 30], // 365 days (Apr 14 2023 – Apr 12 2024)
  2081: [31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31], // 366 days (Apr 13 2024 – Apr 13 2025)
  2082: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30], // 365 days (Apr 14 2025 – Apr 13 2026)
  2083: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30], // 365 days (Apr 14 2026 – Apr 13 2027)
  2084: [31, 31, 32, 31, 31, 30, 30, 30, 29, 30, 30, 30], // 365 days (Apr 14 2027 – Apr 12 2028)
  2085: [31, 32, 31, 32, 30, 31, 30, 30, 29, 30, 30, 30], // 366 days (Apr 13 2028 – Apr 13 2029)
  2086: [30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 30, 30], // 365 days provisional (Apr 14 2029 – Apr 13 2030)
  2087: [31, 31, 32, 31, 31, 31, 30, 30, 29, 30, 30, 30], // 366 days provisional (Apr 14 2030 – Apr 14 2031)
  2088: [30, 31, 32, 32, 30, 31, 30, 30, 29, 30, 30, 30], // 365 days provisional (Apr 15 2031 – Apr 13 2032)
  2089: [30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 30, 30], // 365 days provisional (Apr 14 2032 – Apr 13 2033)
  2090: [30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 30, 30], // 365 days provisional (Apr 14 2033 – Apr 13 2034)
};

export const BS_YEARS = Object.keys(BS_MONTH_DAYS).map(Number);

export const BS_MONTHS_EN = [
  "Baisakh", "Jestha", "Ashadh", "Shrawan", "Bhadra", "Ashwin",
  "Kartik", "Mangsir", "Poush", "Magh", "Falgun", "Chaitra",
];

export const BS_MONTHS_NP = [
  "बैशाख", "जेठ", "असार", "साउन", "भदौ", "असोज",
  "कार्तिक", "मंसिर", "पुष", "माघ", "फागुन", "चैत",
];

const NP_DIGITS = ["०", "१", "२", "३", "४", "५", "६", "७", "८", "९"];
export function toNpDigits(num) {
  return String(num).replace(/\d/g, (d) => NP_DIGITS[Number(d)]);
}

const BS_EPOCH_UTC = Date.UTC(2023, 3, 14); // 2023-04-14 = 2080-01-01 BS

export function adKeyToUtc(key) {
  if (!key || typeof key !== "string") return NaN;
  const parts = key.slice(0, 10).split("-").map(Number);
  const [y, m, d] = parts;
  if (!y || !m || !d || m < 1 || m > 12 || d < 1 || d > 31) return NaN;
  return Date.UTC(y, m - 1, d);
}

function utcToAdKey(ms) {
  if (!Number.isFinite(ms)) return null;
  const d = new Date(ms);
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(
    d.getUTCDate()
  ).padStart(2, "0")}`;
}

export function adKeyToBs(adKey) {
  const utc = adKeyToUtc(adKey);
  if (!Number.isFinite(utc)) return null;
  let diff = Math.round((utc - BS_EPOCH_UTC) / 86400000);
  if (!Number.isFinite(diff) || diff < 0) return null;
  for (const yr of BS_YEARS) {
    const months = BS_MONTH_DAYS[yr];
    for (let m = 0; m < 12; m++) {
      if (diff < months[m]) {
        return {
          year: yr,
          month: m,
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

export function bsToAdKey(bsYear, bsMonth, bsDay) {
  const yearMonths = BS_MONTH_DAYS[bsYear];
  if (!yearMonths || bsMonth < 0 || bsMonth > 11 || bsDay < 1) return null;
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

export function formatBsDateEn(adKey = getTodayKey()) {
  const bs = adKeyToBs(adKey);
  if (!bs) return "";
  return `${bs.day} ${bs.monthEn} ${bs.year} BS`;
}

export function formatAdDateShort(adKey = getTodayKey()) {
  const d = parseLocalDateKey(adKey);
  return d.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}
