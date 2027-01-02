import { describe, it, expect } from "vitest";
import { parseBackupJson, summarizeBackupData } from "./backup.js";

describe("backup JSON validation", () => {
  it("rejects empty files", () => {
    expect(() => parseBackupJson("")).toThrow(/empty/i);
    expect(() => parseBackupJson("   ")).toThrow(/empty/i);
  });

  it("rejects malformed JSON", () => {
    expect(() => parseBackupJson("{not-json")).toThrow(/parse JSON/i);
  });

  it("rejects unrecognized objects", () => {
    expect(() => parseBackupJson(JSON.stringify({ hello: "world" }))).toThrow(
      /Unrecognized backup/i
    );
  });

  it("rejects invalid task entries missing title", () => {
    expect(() =>
      parseBackupJson(JSON.stringify({ version: 3, tasks: [{ completed: false }] }))
    ).toThrow(/missing a valid "title"/i);
  });

  it("parses and summarizes a full v3 backup containing tasks, habits, workouts, and notes", () => {
    const payload = {
      version: 3,
      exportedAt: "2027-01-01T12:00:00.000Z",
      account: "user@example.com",
      tasks: [{ title: "Morning run", completed: false }],
      lists: [{ name: "Health" }],
      notes: [{ title: "Mobility cue", body: "Hold 30s" }],
      events: [{ title: "Leg day", date: "2027-01-02" }],
      habits: { streak: 5, items: [] },
      focus: { sessions: 4 },
      fitness: { xp: 120, workouts: 3 },
      themePreferences: { themeId: "midnight", uiPrefs: { density: "comfortable" } },
    };

    const parsed = parseBackupJson(JSON.stringify(payload));
    const summary = summarizeBackupData(parsed);

    expect(parsed.hasTasks).toBe(true);
    expect(parsed.hasNotes).toBe(true);
    expect(summary).toEqual({
      taskCount: 1,
      listCount: 1,
      noteCount: 1,
      eventCount: 1,
      hasHabits: true,
      hasFocus: true,
      hasFitness: true,
      hasTheme: true,
    });
  });
});
