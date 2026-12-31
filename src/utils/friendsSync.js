// Private mutual friend progress sharing (add by Friend Code, Accept/Decline, Mutual Progress Snapshot, Offline Cache)

import {
  addDoc,
  arrayRemove,
  arrayUnion,
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";
import { db } from "../firebase";
import { getTodayKey } from "./date";
import { getLeaderboardWorkouts, makeShareCode, readJsonStorage, writeJsonStorage } from "./offlineSync";
import { computeStreak, getFitnessStorageKey, getLevelInfo } from "./xpSync";

const FRIENDS_CACHE_PREFIX = "todo_sync_friends_cache_v1_";
const FRIEND_CODE_PREFIX = "todo_sync_friend_code_v1_";

export function getOrCreateFriendCode(uid) {
  const id = uid || "guest";
  const key = `${FRIEND_CODE_PREFIX}${id}`;
  try {
    const existing = localStorage.getItem(key);
    if (existing) return existing;
    const generated = `FR-${makeShareCode()}`;
    localStorage.setItem(key, generated);
    return generated;
  } catch {
    return "FR-LOCAL1";
  }
}

export function saveFriendCodeLocal(uid, code) {
  if (!uid || !code) return;
  try {
    localStorage.setItem(`${FRIEND_CODE_PREFIX}${uid}`, code);
  } catch {}
}

export function loadFriendsCache(uid) {
  return readJsonStorage(`${FRIENDS_CACHE_PREFIX}${uid || "guest"}`, {
    myProfile: null,
    friends: [],
    incomingRequests: [],
    outgoingRequests: [],
  });
}

export function saveFriendsCache(uid, data) {
  writeJsonStorage(`${FRIENDS_CACHE_PREFIX}${uid || "guest"}`, data);
}

export function buildMyProgressSummary({ uid, tasks = [], fitStats = null }) {
  const id = uid || "guest";
  const fit = fitStats || readJsonStorage(getFitnessStorageKey(uid), {});
  const focus = readJsonStorage(`todo_sync_focus_v1_${id}`, {});
  const habits = readJsonStorage(`todo_sync_habits_v1_${id}`, {});
  const todayKey = getTodayKey();

  const xp = Math.max(0, Number(fit.xp) || 0);
  const lvl = getLevelInfo(xp);
  const streak = computeStreak(fit.completedDates || []);
  const workouts = getLeaderboardWorkouts(fit);
  const masteredCount = Array.isArray(fit.masteredSkills) ? fit.masteredSkills.length : 0;

  const tasksActive = tasks.filter((t) => !t.completed).length;
  const tasksDone = tasks.filter((t) => t.completed).length;
  const focusMinsToday = focus.todayDate === todayKey ? Number(focus.todayMins) || 0 : 0;
  const waterToday = Number(habits.waterLog?.[todayKey]) || 0;
  const waterGoal = Number(habits.waterGoal) || 8;
  const habitList = Array.isArray(habits.habits) ? habits.habits : [];
  const habitsDoneToday = habitList.filter((h) =>
    Array.isArray(h?.dates) ? h.dates.includes(todayKey) : Boolean(h?.logs?.[todayKey])
  ).length;

  return {
    xp,
    level: lvl.level,
    rank: lvl.rank,
    pct: lvl.pct,
    streak,
    workouts,
    masteredCount,
    tasksActive,
    tasksDone,
    focusMinsToday,
    waterToday,
    waterGoal,
    habitsDoneToday,
    habitsTotal: habitList.length,
    updatedAt: Date.now(),
  };
}

export async function syncMyFriendProfile(user, isGuest, { tasks = [], shareEnabled = true, fitStats = null } = {}) {
  if (!user || isGuest) return null;
  const summary = buildMyProgressSummary({ uid: user.uid, tasks, fitStats });
  const localCode = getOrCreateFriendCode(user.uid);
  const ref = doc(db, "friendProfiles", user.uid);

  let friendCode = localCode;
  try {
    const snap = await getDoc(ref);
    if (snap.exists() && snap.data().friendCode) {
      friendCode = snap.data().friendCode;
      saveFriendCodeLocal(user.uid, friendCode);
    }
    const existingSummary = snap.exists() ? snap.data().summary : null;
    // Never regress XP/workouts if remote snapshot hasn't hydrated locally yet
    const safeSummary = existingSummary
      ? {
          ...summary,
          xp: Math.max(summary.xp, Number(existingSummary.xp) || 0),
          workouts: Math.max(summary.workouts, Number(existingSummary.workouts) || 0),
          masteredCount: Math.max(summary.masteredCount, Number(existingSummary.masteredCount) || 0),
        }
      : summary;

    const payload = {
      uid: user.uid,
      displayName: user.displayName || "Friend",
      photoURL: user.photoURL || "",
      friendCode,
      shareEnabled,
      summary: safeSummary,
      updatedAt: Date.now(),
    };
    await setDoc(ref, payload, { merge: true });
    return payload;
  } catch {
    return null;
  }
}

export async function sendFriendRequestByCode(user, rawCode) {
  const code = String(rawCode || "").trim().toUpperCase();
  if (!code) throw new Error("Enter a Friend Code first.");
  if (!user) throw new Error("Sign in with Google to add friends.");

  const myCode = getOrCreateFriendCode(user.uid);
  if (code === myCode) {
    throw new Error("That is your own Friend Code!");
  }

  const q = query(collection(db, "friendProfiles"), where("friendCode", "==", code));
  const snap = await getDocs(q);
  if (snap.empty) {
    throw new Error("No friend found with that Friend Code.");
  }

  const target = { id: snap.docs[0].id, ...snap.docs[0].data() };
  if (target.uid === user.uid) {
    throw new Error("You cannot add yourself as a friend.");
  }

  if (Array.isArray(target.friendUids) && target.friendUids.includes(user.uid)) {
    throw new Error(`You and ${target.displayName || "this user"} are already friends!`);
  }

  // Check if they already sent us a pending request — if so, auto-connect mutually!
  const reverseQ = query(
    collection(db, "friendRequests"),
    where("fromUid", "==", target.uid),
    where("toUid", "==", user.uid),
    where("status", "==", "pending")
  );
  const reverseSnap = await getDocs(reverseQ);
  if (!reverseSnap.empty) {
    const revDoc = { id: reverseSnap.docs[0].id, ...reverseSnap.docs[0].data() };
    await acceptFriendRequest(revDoc);
    return { autoAccepted: true, targetName: target.displayName || "Friend" };
  }

  // Check duplicate outgoing pending request
  const dupQ = query(
    collection(db, "friendRequests"),
    where("fromUid", "==", user.uid),
    where("toUid", "==", target.uid),
    where("status", "==", "pending")
  );
  const dupSnap = await getDocs(dupQ);
  if (!dupSnap.empty) {
    throw new Error(`Friend request already sent to ${target.displayName || code}.`);
  }

  await addDoc(collection(db, "friendRequests"), {
    fromUid: user.uid,
    fromName: user.displayName || "User",
    fromPhoto: user.photoURL || "",
    fromCode: myCode,
    toUid: target.uid,
    toName: target.displayName || "Friend",
    toPhoto: target.photoURL || "",
    toCode: target.friendCode || code,
    status: "pending",
    createdAt: Date.now(),
  });

  return { autoAccepted: false, targetName: target.displayName || "Friend" };
}

export async function acceptFriendRequest(req) {
  if (!req?.id || !req.fromUid || !req.toUid) return;
  await updateDoc(doc(db, "friendRequests", req.id), {
    status: "accepted",
    acceptedAt: Date.now(),
  });
  await setDoc(
    doc(db, "friendProfiles", req.toUid),
    { friendUids: arrayUnion(req.fromUid) },
    { merge: true }
  );
  await setDoc(
    doc(db, "friendProfiles", req.fromUid),
    { friendUids: arrayUnion(req.toUid) },
    { merge: true }
  );
}

export async function declineFriendRequest(reqId) {
  if (!reqId) return;
  await updateDoc(doc(db, "friendRequests", reqId), { status: "declined" });
}

export async function removeFriendMutual(myUid, friendUid) {
  if (!myUid || !friendUid) return;
  await setDoc(
    doc(db, "friendProfiles", myUid),
    { friendUids: arrayRemove(friendUid) },
    { merge: true }
  );
  await setDoc(
    doc(db, "friendProfiles", friendUid),
    { friendUids: arrayRemove(myUid) },
    { merge: true }
  );
}

export function subscribeFriendsState(user, onUpdate) {
  if (!user?.uid) return () => {};
  const uid = user.uid;
  const cached = loadFriendsCache(uid);
  let state = { ...cached };
  onUpdate(state);

  let friendUnsubs = [];

  const emit = (patch) => {
    state = { ...state, ...patch };
    saveFriendsCache(uid, state);
    onUpdate(state);
  };

  const unsubMe = onSnapshot(
    doc(db, "friendProfiles", uid),
    (snap) => {
      const me = snap.exists() ? { id: snap.id, ...snap.data() } : null;
      if (me?.friendCode) saveFriendCodeLocal(uid, me.friendCode);
      const friendUids = Array.isArray(me?.friendUids) ? me.friendUids : [];

      friendUnsubs.forEach((u) => u());
      friendUnsubs = [];

      if (friendUids.length === 0) {
        emit({ myProfile: me, friends: [] });
        return;
      }

      const friendMap = {};
      friendUids.forEach((fUid) => {
        const u = onSnapshot(
          doc(db, "friendProfiles", fUid),
          (fSnap) => {
            if (fSnap.exists()) {
              friendMap[fUid] = { id: fSnap.id, ...fSnap.data() };
            } else {
              delete friendMap[fUid];
            }
            emit({
              myProfile: me,
              friends: Object.values(friendMap).sort(
                (a, b) => (b.summary?.xp || 0) - (a.summary?.xp || 0)
              ),
            });
          },
          () => {}
        );
        friendUnsubs.push(u);
      });
    },
    () => {}
  );

  const unsubIn = onSnapshot(
    query(collection(db, "friendRequests"), where("toUid", "==", uid), where("status", "==", "pending")),
    (snap) => {
      emit({ incomingRequests: snap.docs.map((d) => ({ id: d.id, ...d.data() })) });
    },
    () => {}
  );

  const unsubOut = onSnapshot(
    query(collection(db, "friendRequests"), where("fromUid", "==", uid), where("status", "==", "pending")),
    (snap) => {
      emit({ outgoingRequests: snap.docs.map((d) => ({ id: d.id, ...d.data() })) });
    },
    () => {}
  );

  return () => {
    unsubMe();
    unsubIn();
    unsubOut();
    friendUnsubs.forEach((u) => u());
  };
}
