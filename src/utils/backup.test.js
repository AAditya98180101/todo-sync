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

  it("rejects non-object JSON arrays, invalid lists, and invalid themePreferences.uiPrefs", () => {
    expect(() => parseBackupJson("[]")).toThrow(/expected a JSON object/i);
    expect(() =>
      parseBackupJson(JSON.stringify({ lists: [{ id: "1" }] }))
    ).toThrow(/missing a valid "name"/i);
    expect(() =>
      parseBackupJson(JSON.stringify({ themePreferences: { uiPrefs: "bad" } }))
    ).toThrow(/uiPrefs/i);
    expect(() =>
      parseBackupJson(JSON.stringify({ tasks: "not-an-array" }))
    ).toThrow(/must be an array/i);
  });

  it("accepts partial backups containing only theme preferences", () => {
    const parsed = parseBackupJson(
      JSON.stringify({ themePreferences: { themeId: "ocean" } })
    );
    expect(parsed.hasTasks).toBe(false);
    expect(summarizeBackupData(parsed)).toMatchObject({
      taskCount: 0,
      hasTheme: true,
      hasFitness: false,
    });
  });
});
