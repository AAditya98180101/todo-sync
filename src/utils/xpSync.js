import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "../firebase";
import { getTodayKey } from "./date";
import { getLeaderboardWorkouts, readJsonStorage, writeJsonStorage } from "./offlineSync";

import { SCHEMA_VERSION, mergeFitnessStats } from "./progressMigration";

export const RANKS = [
  { minLevel: 1, title: "Rookie" },
  { minLevel: 2, title: "Starter" },
  { minLevel: 4, title: "Mover" },
  { minLevel: 6, title: "Challenger" },
  { minLevel: 8, title: "Athlete" },
  { minLevel: 11, title: "Beast" },
  { minLevel: 15, title: "Legend" },
];

export function getLevelInfo(xp = 0) {
  let level = 1;
  let remaining = Math.max(0, Number(xp) || 0);
  let needed = 150;
  while (remaining >= needed) {
    remaining -= needed;
    level += 1;
    needed = 150 + (level - 1) * 75;
  }
  const rank = [...RANKS].reverse().find((r) => level >= r.minLevel)?.title || "Rookie";
  return {
    level,
    rank,
    currentXp: Math.floor(remaining),
    nextLevelXp: needed,
    pct: Math.min(100, Math.round((remaining / needed) * 100)),
  };
}

export function computeStreak(completedDates = []) {
  if (!Array.isArray(completedDates) || !completedDates.length) return 0;
  const set = new Set(completedDates);
  const d = new Date();
  if (!set.has(getTodayKey())) d.setDate(d.getDate() - 1);
  let streak = 0;
  while (true) {
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
      d.getDate()
    ).padStart(2, "0")}`;
    if (set.has(key)) {
      streak += 1;
      d.setDate(d.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

export function getFitnessStorageKey(uid) {
  return `todo_sync_fitness_v5_${uid || "guest"}`;
}

export function buildLeaderboardPayload(user, stats) {
  const xp = Math.max(0, Number(stats?.xp) || 0);
  const lvl = getLevelInfo(xp);
  const workouts = getLeaderboardWorkouts(stats);
  const streak = computeStreak(stats?.completedDates || []);
  return {
    uid: user.uid,
    name: user.displayName || "Athlete",
    photoURL: user.photoURL || "",
    xp,
    level: lvl.level,
    rank: lvl.rank,
    streak,
    workouts,
    updatedAt: Date.now(),
  };
}

export async function syncFitnessAndLeaderboard(
  user,
  isGuest,
  nextStats,
  { privacyReady = false, hideFromLeaderboard = false, forceOverwrite = false } = {}
) {
  const safeLocal = {
    ...nextStats,
    schemaVersion: SCHEMA_VERSION,
    updatedAt: nextStats?.updatedAt || Date.now(),
  };
  const key = getFitnessStorageKey(user?.uid);
  writeJsonStorage(key, safeLocal);
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("todo-sync-fitness-updated", { detail: safeLocal }));
  }
  if (!user || isGuest) return;

  let mergedToWrite = safeLocal;
  let shouldHide = hideFromLeaderboard;

  try {
    const snap = await getDoc(doc(db, "fitnessProfiles", user.uid));
    if (snap.exists()) {
      const remote = snap.data();
      if (!forceOverwrite) {
        mergedToWrite = mergeFitnessStats(safeLocal, remote);
        writeJsonStorage(key, mergedToWrite);
      }
      if (!privacyReady && typeof remote.hideFromLeaderboard === "boolean") {
        shouldHide = remote.hideFromLeaderboard;
        localStorage.setItem("todo_sync_hide_leaderboard", String(shouldHide));
      }
    } else if (!privacyReady) {
      shouldHide = localStorage.getItem("todo_sync_hide_leaderboard") === "true";
    }
  } catch {
    // Still attempt queued offline write via Firestore persistent cache
  }

  try {
    await setDoc(
      doc(db, "fitnessProfiles", user.uid),
      { ...mergedToWrite, schemaVersion: SCHEMA_VERSION, updatedAt: Date.now() },
      { merge: true }
    );
  } catch {}

  if (!privacyReady && localStorage.getItem("todo_sync_hide_leaderboard") === null) {
    return;
  }
  if (shouldHide) return;

  try {
    await setDoc(doc(db, "leaderboard", user.uid), buildLeaderboardPayload(user, mergedToWrite), {
      merge: true,
    });
  } catch {}
}

export async function awardXp(user, isGuest, deltaXp, { privacyReady = false, hideFromLeaderboard = false } = {}) {
  const amount = Math.max(0, Math.round(Number(deltaXp) || 0));
  if (!amount) return null;
  const key = getFitnessStorageKey(user?.uid);
  const current = readJsonStorage(key, {
    xp: 0,
    weeklyGoal: 4,
    difficulty: "medium",
    completedDates: [],
    totalWorkouts: 0,
    weightHistory: [],
    masteredSkills: [],
  });
  let baseXp = Number(current.xp) || 0;

  if (user && !isGuest) {
    try {
      const snap = await getDoc(doc(db, "fitnessProfiles", user.uid));
      if (snap.exists()) {
        const remote = snap.data();
        const merged = mergeFitnessStats(current, remote);
        Object.assign(current, merged);
        baseXp = Math.max(baseXp, Number(remote.xp) || 0);
      }
    } catch {}
  }

  const next = {
    ...current,
    schemaVersion: SCHEMA_VERSION,
    xp: baseXp + amount,
    updatedAt: Date.now(),
  };
  await syncFitnessAndLeaderboard(user, isGuest, next, { privacyReady, hideFromLeaderboard });
  return next;
}
