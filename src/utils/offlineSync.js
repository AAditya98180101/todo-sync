export function isLocalOnlyId(id, prefix) {
  return String(id || "").startsWith(prefix);
}

export function mergeCloudAndLocalPending(cloudItems = [], localItems = [], localPrefix) {
  const pending = (localItems || []).filter((item) => isLocalOnlyId(item?.id, localPrefix));
  if (!pending.length) return cloudItems;
  const cloudIds = new Set(cloudItems.map((c) => c.id));
  return [...pending.filter((p) => !cloudIds.has(p.id)), ...cloudItems];
}

export function chunkArray(arr = [], size = 10) {
  const chunks = [];
  for (let i = 0; i < arr.length; i += size) {
    chunks.push(arr.slice(i, i + size));
  }
  return chunks;
}

export function readJsonStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function writeJsonStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

export function makeShareCode() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    const bytes = new Uint8Array(6);
    crypto.getRandomValues(bytes);
    return Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("");
  }
  let code = "";
  for (let i = 0; i < 6; i++) code += alphabet[Math.floor(Math.random() * alphabet.length)];
  return code;
}

export function getLeaderboardWorkouts(entry) {
  return entry?.workouts ?? entry?.totalWorkouts ?? entry?.workoutsDone ?? 0;
}
