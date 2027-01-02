import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

vi.mock("firebase/firestore", () => ({
  doc: vi.fn(),
  getDoc: vi.fn(),
  setDoc: vi.fn(),
}));

vi.mock("../firebase", () => ({
  db: {},
}));

import {
  buildLeaderboardPayload,
  computeStreak,
  getFitnessStorageKey,
  getLevelInfo,
} from "./xpSync.js";

describe("xpSync utils", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2027, 0, 10, 12, 0, 0));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("computes level, rank, and XP progress accurately", () => {
    expect(getLevelInfo(0)).toEqual({
      level: 1,
      rank: "Rookie",
      currentXp: 0,
      nextLevelXp: 150,
      pct: 0,
    });
    expect(getLevelInfo(150)).toMatchObject({ level: 2, rank: "Starter", currentXp: 0, nextLevelXp: 225 });
    expect(getLevelInfo(-50)).toMatchObject({ level: 1, currentXp: 0 });
  });

  it("computes consecutive streaks including when today is not yet logged", () => {
    expect(computeStreak([])).toBe(0);
    expect(computeStreak(["2027-01-10", "2027-01-09", "2027-01-08"])).toBe(3);
    // Yesterday + day before still counts as active streak
    expect(computeStreak(["2027-01-09", "2027-01-08"])).toBe(2);
    // Gap breaks streak
    expect(computeStreak(["2027-01-07", "2027-01-06"])).toBe(0);
  });

  it("builds a clean leaderboard payload and storage key", () => {
    expect(getFitnessStorageKey("u123")).toBe("todo_sync_fitness_v5_u123");
    expect(getFitnessStorageKey(null)).toBe("todo_sync_fitness_v5_guest");

    const payload = buildLeaderboardPayload(
      { uid: "u123", displayName: "Aaditya", photoURL: "" },
      { xp: 375, totalWorkouts: 5, completedDates: ["2027-01-10", "2027-01-09"] }
    );
    expect(payload).toMatchObject({
      uid: "u123",
      name: "Aaditya",
      xp: 375,
      level: 3,
      rank: "Starter",
      streak: 2,
      workouts: 5,
    });
    expect(typeof payload.updatedAt).toBe("number");
  });
});
