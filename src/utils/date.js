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
