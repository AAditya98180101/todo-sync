// Update-safe progress migration, non-destructive cloud/local merging, and 1-time persistent offline auth cache

import { readJsonStorage, writeJsonStorage } from "./offlineSync";
import { getFitnessStorageKey } from "./xpSync";

export const SCHEMA_VERSION = 6;
const AUTH_CACHE_KEY = "todo_sync_auth_session_v1";
const USER_TASKS_PREFIX = "todo_sync_user_tasks_cache_v1_";
const USER_LISTS_PREFIX = "todo_sync_user_lists_cache_v1_";

export function saveCachedAuthUser(user) {
  if (!user?.uid) return;
  writeJsonStorage(AUTH_CACHE_KEY, {
    uid: user.uid,
    displayName: user.displayName || "User",
    email: user.email || "",
    photoURL: user.photoURL || "",
    savedAt: Date.now(),
  });
}

export function loadCachedAuthUser() {
  const cached = readJsonStorage(AUTH_CACHE_KEY, null);
  return cached && cached.uid ? cached : null;
}

export function clearCachedAuthUser() {
  try {
    localStorage.removeItem(AUTH_CACHE_KEY);
  } catch {}
}

export function cacheUserTasks(uid, tasks) {
  if (!uid || !Array.isArray(tasks)) return;
  writeJsonStorage(`${USER_TASKS_PREFIX}${uid}`, tasks);
}

export function loadCachedUserTasks(uid) {
  if (!uid) return [];
  return readJsonStorage(`${USER_TASKS_PREFIX}${uid}`, []);
}

export function cacheUserLists(uid, lists) {
  if (!uid || !Array.isArray(lists)) return;
  writeJsonStorage(`${USER_LISTS_PREFIX}${uid}`, lists);
}

export function loadCachedUserLists(uid) {
  if (!uid) return [];
  return readJsonStorage(`${USER_LISTS_PREFIX}${uid}`, []);
}

export function mergeFitnessStats(local = {}, remote = {}) {
  const localDates = Array.isArray(local.completedDates) ? local.completedDates : [];
  const remoteDates = Array.isArray(remote.completedDates) ? remote.completedDates : [];
  const mergedDates = Array.from(new Set([...remoteDates, ...localDates])).sort();

  const localSkills = Array.isArray(local.masteredSkills) ? local.masteredSkills : [];
  const remoteSkills = Array.isArray(remote.masteredSkills) ? remote.masteredSkills : [];
  const mergedSkills = Array.from(new Set([...remoteSkills, ...localSkills]));

  const weightMap = new Map();
  [...(remote.weightHistory || []), ...(local.weightHistory || [])].forEach((entry) => {
    if (!entry) return;
    const key = entry.date || entry.id;
    if (key) weightMap.set(key, entry);
  });
  const mergedWeightHistory = Array.from(weightMap.values())
    .sort((a, b) => String(a.date || "").localeCompare(String(b.date || "")))
    .slice(-60);

  const localUpdated = Number(local.updatedAt) || 0;
  const remoteUpdated = Number(remote.updatedAt) || 0;
  const newerIsLocal = localUpdated >= remoteUpdated;

  return {
    ...remote,
    ...local,
    schemaVersion: SCHEMA_VERSION,
    xp: Math.max(Number(local.xp) || 0, Number(remote.xp) || 0),
    totalWorkouts: Math.max(Number(local.totalWorkouts) || 0, Number(remote.totalWorkouts) || 0),
    weeklyGoal: (newerIsLocal ? local.weeklyGoal : remote.weeklyGoal) || remote.weeklyGoal || local.weeklyGoal || 4,
    difficulty: (newerIsLocal ? local.difficulty : remote.difficulty) || remote.difficulty || local.difficulty || "easy",
    completedDates: mergedDates,
    masteredSkills: mergedSkills,
    weightHistory: mergedWeightHistory,
    bmiProfile: {
      ...(remote.bmiProfile || {}),
      ...(local.bmiProfile || {}),
    },
    exerciseOverrides: {
      ...(remote.exerciseOverrides || {}),
      ...(local.exerciseOverrides || {}),
    },
    programOverrides: {
      ...(remote.programOverrides || {}),
      ...(local.programOverrides || {}),
    },
    skillOverrides: {
      ...(remote.skillOverrides || {}),
      ...(local.skillOverrides || {}),
    },
    devUnlockAll:
      typeof local.devUnlockAll === "boolean" || typeof remote.devUnlockAll === "boolean"
        ? Boolean(newerIsLocal ? local.devUnlockAll ?? remote.devUnlockAll : remote.devUnlockAll ?? local.devUnlockAll)
        : false,
    friendCode: remote.friendCode || local.friendCode || "",
    updatedAt: Math.max(localUpdated, remoteUpdated),
  };
}

export function migrateAllLegacyProgress(uid) {
  const id = uid || "guest";
  const currentFitKey = getFitnessStorageKey(uid);
  let fit = readJsonStorage(currentFitKey, null) || {};

  // Check legacy fitness storage keys (v1..v4) so weekly updates never lose user progress
  const legacyFitKeys = [
    `todo_sync_fitness_v4_${id}`,
    `todo_sync_fitness_v3_${id}`,
    `todo_sync_fitness_v2_${id}`,
    `todo_sync_fitness_v1_${id}`,
    `todo_sync_fitness_${id}`,
  ];
  let migrated = false;
  for (const oldKey of legacyFitKeys) {
    const oldData = readJsonStorage(oldKey, null);
    if (oldData && typeof oldData === "object") {
      fit = mergeFitnessStats(fit, oldData);
      migrated = true;
    }
  }
  if (migrated || !fit.schemaVersion) {
    fit.schemaVersion = SCHEMA_VERSION;
    writeJsonStorage(currentFitKey, fit);
  }
  return fit;
}
