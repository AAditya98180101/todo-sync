import { getTodayKey } from "./date.js";

function triggerDownload(content, filename, mime) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function isPlainObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

export function getTimestampSlug(date = new Date()) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}-${pad(
    date.getHours()
  )}-${pad(date.getMinutes())}-${pad(date.getSeconds())}`;
}

export function exportBackupJson({
  user,
  tasks = [],
  lists = [],
  notes = [],
  events = [],
  habits = null,
  focus = null,
  fitness = null,
  themePreferences = null,
}) {
  const payload = {
    version: 3,
    exportedAt: new Date().toISOString(),
    account: user?.email || "guest",
    tasks,
    lists,
    notes,
    events,
    habits,
    focus,
    fitness,
    themePreferences,
  };
  triggerDownload(
    JSON.stringify(payload, null, 2),
    `todo-sync-backup-${getTimestampSlug()}.json`,
    "application/json"
  );
}

export function exportTasksTxt(tasks = []) {
  const activeTasks = tasks.filter((t) => !t.completed);
  const doneTasks = tasks.filter((t) => t.completed);
  const lines = [
    `TO-DO SYNC CHECKLIST (${new Date().toLocaleDateString()})`,
    "========================================",
    "",
    "ACTIVE TASKS:",
    ...(activeTasks.length
      ? activeTasks.map(
          (t) =>
            `[ ] ${t.title}${t.dueDate ? ` (Due: ${t.dueDate})` : ""}${t.important ? " ★" : ""}${
              t.repeat ? ` [${t.repeat === true ? "daily" : t.repeat}]` : ""
            }`
        )
      : ["(None)"]),
    "",
    "COMPLETED TASKS:",
    ...(doneTasks.length ? doneTasks.map((t) => `[x] ${t.title}`) : ["(None)"]),
  ];
  triggerDownload(lines.join("\n"), `todo-sync-tasks-${getTodayKey()}.txt`, "text/plain;charset=utf-8");
}

export function exportTasksCsv(tasks = []) {
  const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const rows = [
    ["Title", "Status", "Important", "My Day", "Due Date", "Alarm", "Repeat", "Note"].join(","),
    ...tasks.map((t) =>
      [
        esc(t.title),
        t.completed ? "Completed" : "Active",
        t.important ? "Yes" : "No",
        t.myDay ? "Yes" : "No",
        esc(t.dueDate || ""),
        esc(t.alarmAt || ""),
        esc(t.repeat === true ? "daily" : t.repeat || ""),
        esc(t.note || ""),
      ].join(",")
    ),
  ];
  triggerDownload(rows.join("\n"), `todo-sync-tasks-${getTodayKey()}.csv`, "text/csv;charset=utf-8");
}

const KNOWN_BACKUP_KEYS = [
  "tasks",
  "lists",
  "notes",
  "events",
  "habits",
  "focus",
  "fitness",
  "themePreferences",
];

function validateObjectArray(parsed, key, requiredStringField) {
  if (!(key in parsed) || parsed[key] === undefined) return { present: false, items: [] };
  if (!Array.isArray(parsed[key])) {
    throw new Error(`Invalid backup structure: "${key}" must be an array.`);
  }
  const items = parsed[key];
  for (let i = 0; i < items.length; i += 1) {
    const item = items[i];
    if (!isPlainObject(item)) {
      throw new Error(`Invalid backup structure: item #${i + 1} in "${key}" must be an object.`);
    }
    if (requiredStringField && typeof item[requiredStringField] !== "string") {
      throw new Error(
        `Invalid backup structure: item #${i + 1} in "${key}" is missing a valid "${requiredStringField}".`
      );
    }
  }
  return { present: true, items };
}

function validateOptionalObject(parsed, key) {
  if (!(key in parsed) || parsed[key] === undefined || parsed[key] === null) {
    return null;
  }
  if (!isPlainObject(parsed[key])) {
    throw new Error(`Invalid backup structure: "${key}" must be an object or null.`);
  }
  return parsed[key];
}

export function parseBackupJson(text) {
  if (typeof text !== "string" || !text.trim()) {
    throw new Error("The selected file is empty. Please choose a valid .json backup file.");
  }

  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error("Could not parse JSON. Please make sure the file is a valid .json backup.");
  }

  if (!isPlainObject(parsed)) {
    throw new Error("Invalid backup file format: expected a JSON object.");
  }

  const hasKnownKey = KNOWN_BACKUP_KEYS.some((key) => key in parsed);
  if (!hasKnownKey) {
    throw new Error(
      "Unrecognized backup file. Expected tasks, lists, calisthenics progress, or theme preferences."
    );
  }

  const tasksRes = validateObjectArray(parsed, "tasks", "title");
  const listsRes = validateObjectArray(parsed, "lists", "name");
  const notesRes = validateObjectArray(parsed, "notes", null);
  const eventsRes = validateObjectArray(parsed, "events", null);

  const habits = validateOptionalObject(parsed, "habits");
  const focus = validateOptionalObject(parsed, "focus");
  const fitness = validateOptionalObject(parsed, "fitness");
  const rawThemePrefs = validateOptionalObject(parsed, "themePreferences");

  let themePreferences = null;
  if (rawThemePrefs) {
    const themeId = typeof rawThemePrefs.themeId === "string" ? rawThemePrefs.themeId : null;
    const uiPrefs =
      rawThemePrefs.uiPrefs === undefined || rawThemePrefs.uiPrefs === null
        ? null
        : isPlainObject(rawThemePrefs.uiPrefs)
        ? rawThemePrefs.uiPrefs
        : (() => {
            throw new Error('Invalid backup structure: "themePreferences.uiPrefs" must be an object.');
          })();
    themePreferences = { themeId, uiPrefs };
  }

  return {
    meta: {
      version: typeof parsed.version === "number" ? parsed.version : 1,
      exportedAt: typeof parsed.exportedAt === "string" ? parsed.exportedAt : null,
      account: typeof parsed.account === "string" ? parsed.account : null,
    },
    hasTasks: tasksRes.present,
    hasLists: listsRes.present,
    hasNotes: notesRes.present,
    hasEvents: eventsRes.present,
    tasks: tasksRes.items,
    lists: listsRes.items,
    notes: notesRes.items,
    events: eventsRes.items,
    habits,
    focus,
    fitness,
    themePreferences,
  };
}

export function summarizeBackupData(data) {
  return {
    taskCount: data.tasks.length,
    listCount: data.lists.length,
    noteCount: data.notes.length,
    eventCount: data.events.length,
    hasHabits: Boolean(data.habits),
    hasFocus: Boolean(data.focus),
    hasFitness: Boolean(data.fitness),
    hasTheme: Boolean(data.themePreferences?.themeId || data.themePreferences?.uiPrefs),
  };
}
