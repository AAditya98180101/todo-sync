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

export function exportBackupJson({ user, tasks = [], lists = [], notes = [], events = [], habits = null, focus = null, fitness = null }) {
  const payload = {
    version: 2,
    exportedAt: new Date().toISOString(),
    account: user?.email || "guest",
    tasks,
    lists,
    notes,
    events,
    habits,
    focus,
    fitness,
  };
  triggerDownload(
    JSON.stringify(payload, null, 2),
    `todo-sync-backup-${getTodayKey()}.json`,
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

export function parseBackupJson(text) {
  const parsed = JSON.parse(text);
  if (!parsed || typeof parsed !== "object") {
    throw new Error("Invalid backup file format.");
  }
  return {
    tasks: Array.isArray(parsed.tasks) ? parsed.tasks : [],
    lists: Array.isArray(parsed.lists) ? parsed.lists : [],
    notes: Array.isArray(parsed.notes) ? parsed.notes : [],
    events: Array.isArray(parsed.events) ? parsed.events : [],
    habits: parsed.habits && typeof parsed.habits === "object" ? parsed.habits : null,
    focus: parsed.focus && typeof parsed.focus === "object" ? parsed.focus : null,
    fitness: parsed.fitness && typeof parsed.fitness === "object" ? parsed.fitness : null,
  };
}
