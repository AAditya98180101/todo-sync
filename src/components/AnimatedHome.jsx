import React, { useState, useEffect } from "react";
import { doc, setDoc } from "firebase/firestore";
import { db } from "../firebase";
import UserAvatar from "./UserAvatar";
import { formatAdDateShort, formatBsDateEn, getTodayKey } from "../utils/date";
import { readJsonStorage, writeJsonStorage } from "../utils/offlineSync";
import { computeStreak, getFitnessStorageKey, getLevelInfo } from "../utils/xpSync";
import {
  getNextUnlockMilestone,
  isAllUnlocked,
} from "../utils/levelUnlock";
import {
  acceptFriendRequest,
  buildMyProgressSummary,
  declineFriendRequest,
  getOrCreateFriendCode,
  removeFriendMutual,
  sendFriendRequestByCode,
  subscribeFriendsState,
  syncMyFriendProfile,
} from "../utils/friendsSync";
import {
  Award,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Copy,
  Droplets,
  Dumbbell,
  Eye,
  EyeOff,
  Flame,
  Lock,
  Play,
  Shield,
  Sparkles,
  Star,
  Sun,
  Target,
  Trash2,
  Unlock,
  UserCheck,
  UserPlus,
  Users,
  X,
} from "lucide-react";

const DEFAULT_HABITS = [
  { id: "h1", name: "Read 20 minutes", emoji: "📖", dates: [] },
  { id: "h2", name: "No Junk Food", emoji: "🥗", dates: [] },
  { id: "h3", name: "Sleep 8 Hours", emoji: "😴", dates: [] },
  { id: "h4", name: "Revise Class Notes", emoji: "📝", dates: [] },
];

export default function AnimatedHome({
  user,
  isGuest = false,
  isLight = false,
  isMobile = false,
  tasks = [],
  onNavigate,
  onStartPomodoro,
  isOnline = true,
}) {
  const uid = user?.uid || "guest";
  const habitsKey = `todo_sync_habits_v1_${uid}`;
  const fitnessKey = getFitnessStorageKey(user?.uid);
  const focusKey = `todo_sync_focus_v1_${uid}`;
  const todayKey = getTodayKey();
  const todayBs = formatBsDateEn(todayKey);
  const todayAd = formatAdDateShort(todayKey);

  const todayTopTasks = (tasks || [])
    .filter((t) => !t.completed)
    .sort((a, b) => {
      const score = (t) => {
        let s = 0;
        if (t.dueDate && t.dueDate < todayKey) s += 8;
        if (t.myDay) s += 4;
        if (t.dueDate === todayKey) s += 4;
        if (t.important) s += 2;
        return s;
      };
      return score(b) - score(a) || (b.createdAt || 0) - (a.createdAt || 0);
    })
    .slice(0, 3);

  const [fit, setFit] = useState(() => readJsonStorage(fitnessKey, {}));
  const [focus, setFocus] = useState(() => readJsonStorage(focusKey, {}));
  const [habitsState, setHabitsState] = useState(() => readJsonStorage(habitsKey, {}));
  const [filled, setFilled] = useState(false);
  const [showUnlocksMobile, setShowUnlocksMobile] = useState(false);
  const [showFriendsMobile, setShowFriendsMobile] = useState(false);

  // Private Mutual Friends state
  const [shareWithFriends, setShareWithFriends] = useState(
    () => localStorage.getItem(`todo_sync_share_friends_${uid}`) !== "false"
  );
  const [friendsState, setFriendsState] = useState({
    myProfile: null,
    friends: [],
    incomingRequests: [],
    outgoingRequests: [],
  });
  const [friendCodeInput, setFriendCodeInput] = useState("");
  const [friendMsg, setFriendMsg] = useState("");
  const [friendBusy, setFriendBusy] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [compareFriendId, setCompareFriendId] = useState(null);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      setFit(readJsonStorage(fitnessKey, {}));
      setFocus(readJsonStorage(focusKey, {}));
      setHabitsState(readJsonStorage(habitsKey, {}));
    });
    const onFitUpdated = () => setFit(readJsonStorage(fitnessKey, {}));
    window.addEventListener("todo-sync-fitness-updated", onFitUpdated);
    return () => {
      active = false;
      window.removeEventListener("todo-sync-fitness-updated", onFitUpdated);
    };
  }, [fitnessKey, focusKey, habitsKey]);

  useEffect(() => {
    const id = requestAnimationFrame(() => setTimeout(() => setFilled(true), 50));
    return () => cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    let active = true;
    if (!user || isGuest) {
      queueMicrotask(() => {
        if (!active) return;
        setFriendsState({
          myProfile: null,
          friends: [],
          incomingRequests: [],
          outgoingRequests: [],
        });
      });
      return () => {
        active = false;
      };
    }
    const unsub = subscribeFriendsState(user, setFriendsState);
    return () => {
      active = false;
      unsub();
    };
  }, [user, isGuest]);

  useEffect(() => {
    if (!user || isGuest) return;
    syncMyFriendProfile(user, isGuest, {
      tasks,
      shareEnabled: shareWithFriends,
      fitStats: fit,
    }).catch(() => {});
  }, [user, isGuest, tasks, fit, shareWithFriends]);

  const quickAddWater = (e) => {
    e.stopPropagation();
    setHabitsState((prev) => {
      const next = {
        waterGoal: prev.waterGoal || 8,
        habits: prev.habits || DEFAULT_HABITS,
        ...prev,
        waterLog: {
          ...prev.waterLog,
          [todayKey]: (prev.waterLog?.[todayKey] || 0) + 1,
        },
        updatedAt: Date.now(),
      };
      writeJsonStorage(habitsKey, next);
      if (user && !isGuest) {
        setDoc(doc(db, "habitsProfiles", user.uid), next, { merge: true }).catch(() => {});
      }
      return next;
    });
  };

  const myCode = friendsState.myProfile?.friendCode || getOrCreateFriendCode(user?.uid);
  const mySummary = buildMyProgressSummary({ uid: user?.uid, tasks, fitStats: fit });
  const lvl = getLevelInfo(mySummary.xp);
  const xpPct = Math.min(100, Math.round((lvl.currentXp / Math.max(1, lvl.nextLevelXp)) * 100));
  const unlockedAll = isAllUnlocked(fit);
  const nextMilestone = getNextUnlockMilestone(lvl.level, unlockedAll);

  const activeTasksCount = tasks.filter((t) => !t.completed).length;
  const completedTasksCount = tasks.filter((t) => t.completed).length;
  const totalTasksCount = activeTasksCount + completedTasksCount;
  const tasksPct = totalTasksCount > 0 ? Math.round((completedTasksCount / totalTasksCount) * 100) : 0;

  const focusToday = focus.todayDate === todayKey ? focus.todayMins || 0 : 0;
  const focusGoal = 60;
  const focusPct = Math.min(100, Math.round((focusToday / focusGoal) * 100));

  const waterGoal = habitsState.waterGoal || 8;
  const waterToday = habitsState.waterLog?.[todayKey] || 0;
  const waterPct = Math.min(100, Math.round((waterToday / Math.max(1, waterGoal)) * 100));

  const streak = computeStreak(fit.completedDates || []);
  const masteredCount = Array.isArray(fit.masteredSkills) ? fit.masteredSkills.length : 0;

  const handleCopyCode = () => {
    navigator.clipboard?.writeText(myCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleAddFriend = async (e) => {
    e.preventDefault();
    if (!friendCodeInput.trim()) return;
    setFriendBusy(true);
    setFriendMsg("");
    try {
      const res = await sendFriendRequestByCode(user, friendCodeInput);
      setFriendCodeInput("");
      setFriendMsg(
        res.autoAccepted
          ? `Connected privately with ${res.targetName}! You can now see each other's progress.`
          : `Private friend invite sent to ${res.targetName}!`
      );
    } catch (err) {
      setFriendMsg(err?.message || "Could not add friend right now.");
    } finally {
      setFriendBusy(false);
    }
  };

  const handleToggleShare = async () => {
    const next = !shareWithFriends;
    setShareWithFriends(next);
    try {
      localStorage.setItem(`todo_sync_share_friends_${uid}`, String(next));
    } catch {}
    if (user && !isGuest) {
      await syncMyFriendProfile(user, false, { tasks, shareEnabled: next, fitStats: fit });
    }
  };

  const [hour] = useState(() => new Date().getHours());
  const greeting = hour < 12 ? "Good Morning" : hour < 17 ? "Good Afternoon" : "Good Evening";

  const cardBg = isLight
    ? "bg-white/95 border-slate-200 text-slate-900 shadow-sm"
    : "bg-slate-900/72 border-white/10 text-white backdrop-blur-xl";
  const subText = isLight ? "text-slate-600" : "text-slate-300";
  const subtleBtn = isLight
    ? "bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-800"
    : "bg-white/10 hover:bg-white/20 border border-white/10 text-white";
  const inputCls = isLight
    ? "bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400"
    : "bg-white/10 border-white/15 text-white placeholder-slate-400";

  const ringRadius = 40;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference - (ringCircumference * (filled ? Math.max(4, xpPct) : 0)) / 100;

  const friendsPanel = (
    <div className={`rounded-3xl border p-5 space-y-4 ${cardBg}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-black flex items-center gap-2">
            <Shield className="w-4 h-4 text-emerald-500" />
            Private Friends Progress
          </h3>
          <p className={`text-[11px] mt-0.5 ${subText}`}>
            Only friends you connect with can see your stats & vice versa.
          </p>
        </div>

        {!isGuest && (
          <button
            type="button"
            onClick={handleToggleShare}
            className={`px-2.5 py-1.5 rounded-xl text-[11px] font-extrabold border flex items-center gap-1 transition ${
              shareWithFriends
                ? isLight
                  ? "bg-emerald-100 border-emerald-300 text-emerald-800"
                  : "bg-emerald-500/20 border-emerald-400/35 text-emerald-300"
                : isLight
                ? "bg-rose-100 border-rose-300 text-rose-800"
                : "bg-rose-500/20 border-rose-400/35 text-rose-300"
            }`}
          >
            {shareWithFriends ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
            {shareWithFriends ? "Sharing" : "Paused"}
          </button>
        )}
      </div>

      {/* Your Friend Code */}
      <div
        className={`rounded-2xl border p-3 flex items-center justify-between gap-2 ${
          isLight ? "bg-slate-50 border-slate-200" : "bg-black/25 border-white/10"
        }`}
      >
        <div className="min-w-0">
          <div className="text-[10px] font-extrabold uppercase tracking-wider opacity-60">Your Private Friend Code</div>
          <div className="text-sm font-black tracking-wider text-cyan-500 truncate">{myCode}</div>
        </div>
        <button
          type="button"
          onClick={handleCopyCode}
          className={`px-3 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1 shrink-0 transition ${subtleBtn}`}
        >
          {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
          {copiedCode ? "Copied" : "Copy"}
        </button>
      </div>

      {isGuest ? (
        <div className={`rounded-2xl border p-4 text-xs space-y-2 ${isLight ? "bg-indigo-50 border-indigo-200 text-indigo-900" : "bg-indigo-500/15 border-indigo-400/30 text-indigo-100"}`}>
          <div className="font-extrabold flex items-center gap-1.5">
            <Users className="w-4 h-4" /> Sign in with Google to add private friends
          </div>
          <p className="opacity-80">
            Your offline progress stays saved safely on this device and merges when you sign in.
          </p>
        </div>
      ) : (
        <>
          {/* Add Friend Form */}
          <form onSubmit={handleAddFriend} className="flex items-center gap-2">
            <input
              value={friendCodeInput}
              onChange={(e) => setFriendCodeInput(e.target.value)}
              placeholder="Enter friend code (e.g. FR-...)"
              className={`flex-1 min-w-0 px-3 py-2 rounded-xl border text-xs font-semibold outline-none ${inputCls}`}
            />
            <button
              type="submit"
              disabled={friendBusy || !isOnline}
              className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-xs font-extrabold flex items-center gap-1 disabled:opacity-50 shrink-0 shadow"
            >
              <UserPlus className="w-3.5 h-3.5" /> Add
            </button>
          </form>

          {friendMsg && (
            <div className={`text-xs font-bold ${isLight ? "text-cyan-700" : "text-cyan-300"}`}>
              {friendMsg}
            </div>
          )}

          {/* Incoming Friend Requests */}
          {friendsState.incomingRequests?.length > 0 && (
            <div className="space-y-2">
              <div className="text-[10px] font-extrabold uppercase tracking-wider text-amber-500">
                Pending Requests ({friendsState.incomingRequests.length})
              </div>
              {friendsState.incomingRequests.map((req) => (
                <div
                  key={req.id}
                  className={`p-3 rounded-2xl border flex items-center justify-between gap-2 ${
                    isLight ? "bg-amber-50 border-amber-200" : "bg-amber-500/15 border-amber-400/30"
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-xs font-black truncate">{req.fromName}</div>
                    <div className="text-[10px] opacity-70 truncate">Code: {req.fromCode}</div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => acceptFriendRequest(req)}
                      className="px-2.5 py-1 rounded-lg bg-emerald-500 text-white text-[11px] font-extrabold flex items-center gap-1"
                    >
                      <UserCheck className="w-3 h-3" /> Accept
                    </button>
                    <button
                      type="button"
                      onClick={() => declineFriendRequest(req.id)}
                      className={`p-1 rounded-lg ${subtleBtn}`}
                      aria-label="Decline request"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Outgoing Requests */}
          {friendsState.outgoingRequests?.length > 0 && (
            <div className={`text-[11px] font-semibold ${subText}`}>
              Waiting for approval: {friendsState.outgoingRequests.map((r) => r.toName || r.toCode).join(", ")}
            </div>
          )}

          {/* Connected Friends List */}
          {friendsState.friends?.length === 0 ? (
            <div className={`rounded-2xl border border-dashed p-4 text-center text-xs ${subText}`}>
              No friends connected yet. Share your code <strong>{myCode}</strong> or add a friend&apos;s code above to compare workouts, streaks, skills & tasks privately.
            </div>
          ) : (
            <div className="space-y-2.5">
              {friendsState.friends.map((fr) => {
                const s = fr.summary || {};
                const shared = fr.shareEnabled !== false;
                const expanded = compareFriendId === fr.uid;
                return (
                  <div
                    key={fr.uid}
                    className={`rounded-2xl border p-3.5 space-y-2.5 transition ${
                      isLight ? "bg-slate-50 border-slate-200" : "bg-white/5 border-white/10"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setCompareFriendId(expanded ? null : fr.uid)}
                        className="flex items-center gap-2.5 min-w-0 text-left flex-1"
                      >
                        <UserAvatar
                          user={{ displayName: fr.displayName, photoURL: fr.photoURL }}
                          gradientClass="from-cyan-500 to-indigo-500"
                          className="w-9 h-9 rounded-full border border-white/20"
                          textClass="text-xs"
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-black truncate">{fr.displayName || "Friend"}</div>
                          <div className={`text-[10px] truncate ${subText}`}>
                            {shared
                              ? `Lv. ${s.level || 1} • ${s.xp || 0} XP • ${s.streak || 0}🔥`
                              : "Progress sharing paused"}
                          </div>
                        </div>
                      </button>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => setCompareFriendId(expanded ? null : fr.uid)}
                          className={`px-2 py-1 rounded-lg text-[10px] font-extrabold ${subtleBtn}`}
                        >
                          {expanded ? "Hide" : "Compare"}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (window.confirm(`Remove ${fr.displayName || "this friend"}?`)) {
                              removeFriendMutual(user.uid, fr.uid);
                            }
                          }}
                          className="p-1 rounded-lg text-rose-500 hover:bg-rose-500/15"
                          title="Remove friend"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {shared && (
                      <div className="grid grid-cols-4 gap-1.5 text-center text-[10px]">
                        <div className={`rounded-xl py-1.5 px-1 ${isLight ? "bg-white" : "bg-black/25"}`}>
                          <div className="font-black text-emerald-500">{s.workouts || 0}</div>
                          <div className="opacity-65">Workouts</div>
                        </div>
                        <div className={`rounded-xl py-1.5 px-1 ${isLight ? "bg-white" : "bg-black/25"}`}>
                          <div className="font-black text-orange-500">{s.masteredCount || 0}</div>
                          <div className="opacity-65">Skills</div>
                        </div>
                        <div className={`rounded-xl py-1.5 px-1 ${isLight ? "bg-white" : "bg-black/25"}`}>
                          <div className="font-black text-sky-500">{s.tasksDone || 0}</div>
                          <div className="opacity-65">Tasks</div>
                        </div>
                        <div className={`rounded-xl py-1.5 px-1 ${isLight ? "bg-white" : "bg-black/25"}`}>
                          <div className="font-black text-cyan-500">{s.focusMinsToday || 0}m</div>
                          <div className="opacity-65">Focus</div>
                        </div>
                      </div>
                    )}

                    {expanded && shared && (
                      <div className={`pt-2 border-t space-y-2 text-[11px] ${isLight ? "border-slate-200" : "border-white/10"}`}>
                        {[
                          { label: "Total XP", me: mySummary.xp, them: s.xp || 0 },
                          { label: "Workouts", me: mySummary.workouts, them: s.workouts || 0 },
                          { label: "Cali Skills", me: mySummary.masteredCount, them: s.masteredCount || 0 },
                          { label: "Tasks Done", me: mySummary.tasksDone, them: s.tasksDone || 0 },
                        ].map((row) => {
                          const max = Math.max(1, row.me, row.them);
                          return (
                            <div key={row.label} className="space-y-1">
                              <div className="flex justify-between font-bold">
                                <span>{row.label}</span>
                                <span>
                                  You: {row.me} • {fr.displayName?.split(" ")[0] || "Friend"}: {row.them}
                                </span>
                              </div>
                              <div className="grid grid-cols-2 gap-1.5">
                                <div className={`h-1.5 rounded-full overflow-hidden ${isLight ? "bg-slate-200" : "bg-white/10"}`}>
                                  <div className="h-full bg-emerald-500 transition-all duration-700" style={{ width: `${Math.round((row.me / max) * 100)}%` }} />
                                </div>
                                <div className={`h-1.5 rounded-full overflow-hidden ${isLight ? "bg-slate-200" : "bg-white/10"}`}>
                                  <div className="h-full bg-cyan-500 transition-all duration-700" style={{ width: `${Math.round((row.them / max) * 100)}%` }} />
                                </div>
                              </div>
                            </div>
                          );
                        })}
                        <div className={`text-[10px] font-semibold ${subText}`}>
                          Water today: {s.waterToday || 0}/{s.waterGoal || 8} • Habits: {s.habitsDoneToday || 0}/{s.habitsTotal || 4}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );

  const unlockMilestones = [
    { lv: 1, name: "Full Body & Mobility" },
    { lv: 2, name: "Upper & Lower Body" },
    { lv: 3, name: "Core, Back & Medium" },
    { lv: 4, name: "Cardio & HIIT" },
    { lv: 5, name: "Hard & Advanced" },
    { lv: 7, name: "Calisthenics Master" },
  ];
  const unlockedMilestoneCount = unlockMilestones.filter((m) => unlockedAll || lvl.level >= m.lv).length;

  const todaySummaryCard = (
    <div
      className={`home-card-in rounded-2xl md:rounded-3xl border p-3.5 md:p-4 space-y-2.5 ${cardBg}`}
      style={{ animationDelay: "40ms" }}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <CalendarDays className="w-3.5 h-3.5 text-amber-500 shrink-0" />
            <span className="text-[11px] font-black uppercase tracking-wider opacity-75">Today</span>
          </div>
          {todayBs && (
            <div className="text-sm font-black leading-tight truncate mt-0.5">{todayBs}</div>
          )}
          <div className={`text-[11px] font-semibold truncate ${subText}`}>{todayAd}</div>
        </div>
        <button
          type="button"
          onClick={() => (onStartPomodoro ? onStartPomodoro() : onNavigate("focus"))}
          className="px-2.5 py-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 text-white text-[11px] font-extrabold flex items-center gap-1 shadow-md active:scale-95 transition shrink-0 whitespace-nowrap"
          title="Start 25m Pomodoro"
        >
          <Play className="w-3 h-3 fill-current" />
          Pomodoro
        </button>
      </div>

      {todayTopTasks.length > 0 ? (
        <ul className="space-y-1.5">
          {todayTopTasks.map((t) => {
            const overdue = t.dueDate && t.dueDate < todayKey;
            return (
              <li key={t.id}>
                <button
                  type="button"
                  onClick={() => onNavigate("myDay")}
                  className={`w-full text-left px-2.5 py-1.5 rounded-xl border text-xs flex items-center justify-between gap-2 transition ${
                    isLight
                      ? "bg-slate-50/90 border-slate-200 hover:bg-slate-100"
                      : "bg-white/[0.04] border-white/10 hover:bg-white/[0.08]"
                  }`}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <span
                      className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                        overdue ? "bg-rose-500" : t.important ? "bg-amber-400" : "bg-sky-400"
                      }`}
                    />
                    <span className="font-semibold truncate">{t.title}</span>
                  </span>
                  <span className="flex items-center gap-1 shrink-0">
                    {t.important && <Star className="w-3 h-3 text-amber-400 fill-amber-400" />}
                    {overdue && (
                      <span className="text-[9px] font-extrabold uppercase text-rose-500">Overdue</span>
                    )}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <div
          className={`rounded-xl border px-3 py-2 text-[11px] font-semibold flex items-center gap-1.5 ${
            isLight
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-emerald-500/10 border-emerald-500/20 text-emerald-300"
          }`}
        >
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
          <span>All caught up for today!</span>
        </div>
      )}
    </div>
  );

  return (
    <div className="flex-1 h-full overflow-y-auto overscroll-contain px-3.5 md:px-7 py-2.5 md:py-4 pb-6 md:pb-24">
      <style>{`
        @keyframes homeWave {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        @keyframes homeCardIn {
          0% { opacity: 0; transform: translateY(14px) scale(0.96); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes homeGlow {
          0%, 100% { opacity: 0.4; transform: scale(1); }
          50% { opacity: 0.78; transform: scale(1.06); }
        }
        @keyframes homeShimmer {
          0% { transform: translateX(-120%); }
          100% { transform: translateX(220%); }
        }
        .home-wave { animation: homeWave 5s linear infinite; }
        .home-card-in { animation: homeCardIn 0.48s cubic-bezier(0.22, 1, 0.36, 1) both; }
        .home-glow { animation: homeGlow 4.5s ease-in-out infinite; }
        .home-shimmer::after {
          content: "";
          position: absolute;
          inset: 0;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.42), transparent);
          animation: homeShimmer 2.8s ease-in-out infinite;
        }
      `}</style>

      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-3.5 md:gap-5 items-start">
        {/* LEFT / MAIN WORKSPACE COLUMN */}
        <div className="lg:col-span-8 space-y-3 md:space-y-5">
          {/* ANIMATED HERO COMMAND COCKPIT */}
          <div className="home-card-in relative overflow-hidden rounded-2xl md:rounded-[28px] p-3.5 md:p-7 bg-gradient-to-br from-indigo-600 via-sky-600 to-teal-500 text-white shadow-2xl">
            <div className="pointer-events-none absolute -top-20 -right-16 w-64 h-64 rounded-full bg-white/15 blur-3xl home-glow" />
            <div className="pointer-events-none absolute -bottom-24 -left-12 w-56 h-56 rounded-full bg-emerald-300/20 blur-3xl home-glow" />

            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-3 md:gap-5">
              <div className="flex items-center gap-3 md:gap-4 min-w-0">
                {/* Animated SVG Orbital Level Ring */}
                <div className="relative w-16 h-16 md:w-24 md:h-24 shrink-0 flex items-center justify-center">
                  <svg className="w-16 h-16 md:w-24 md:h-24 -rotate-90" viewBox="0 0 96 96">
                    <circle cx="48" cy="48" r={ringRadius} stroke="rgba(255,255,255,0.22)" strokeWidth="7" fill="none" />
                    <circle
                      cx="48"
                      cy="48"
                      r={ringRadius}
                      stroke="#ffffff"
                      strokeWidth="7"
                      strokeLinecap="round"
                      fill="none"
                      strokeDasharray={ringCircumference}
                      strokeDashoffset={ringOffset}
                      className="transition-all duration-1000 ease-out"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="text-[8px] md:text-[10px] font-extrabold uppercase opacity-80">Level</span>
                    <span className="text-lg md:text-2xl font-black leading-none">{lvl.level}</span>
                  </div>
                </div>

                <div className="min-w-0 space-y-0.5 md:space-y-1">
                  <div className="inline-flex items-center gap-1.5 px-2 md:px-2.5 py-0.5 rounded-full bg-black/20 text-[9px] md:text-[10px] font-extrabold uppercase tracking-wider">
                    <Sparkles className="w-2.5 h-2.5 md:w-3 md:h-3 text-amber-300" />
                    {lvl.rank} • {streak}🔥 Streak
                  </div>
                  <h2 className="text-lg md:text-2xl xl:text-3xl font-black tracking-tight leading-tight">
                    {greeting}, {user?.displayName?.split(" ")[0] || "Champ"}!
                  </h2>
                  <p className="text-[11px] md:text-sm text-white/90">
                    {lvl.currentXp}/{lvl.nextLevelXp} XP ({xpPct}%) • {activeTasksCount} {activeTasksCount === 1 ? "task" : "tasks"} waiting
                  </p>
                  <div className="text-[10px] md:text-[11px] font-bold text-white/90 flex items-center gap-1 pt-0.5">
                    {unlockedAll ? (
                      <>
                        <Unlock className="w-3 h-3 md:w-3.5 md:h-3.5 text-emerald-200 shrink-0" />
                        <span className="truncate">All Exercises &amp; Calisthenics Levels Unlocked!</span>
                      </>
                    ) : nextMilestone ? (
                      <>
                        <Lock className="w-3 h-3 md:w-3.5 md:h-3.5 text-amber-200 shrink-0" />
                        <span className="truncate">Next Unlock Lv.{nextMilestone.level}: {nextMilestone.title}</span>
                      </>
                    ) : (
                      <>
                        <Unlock className="w-3 h-3 md:w-3.5 md:h-3.5 text-emerald-200 shrink-0" />
                        <span className="truncate">All Master Levels Unlocked!</span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div className={`grid grid-cols-2 md:flex md:flex-col gap-2 shrink-0 w-full md:w-auto`}>
                <button
                  onClick={() => onNavigate("exercise")}
                  className="px-2.5 py-2 md:px-4 md:py-2.5 rounded-xl md:rounded-2xl bg-white text-slate-900 text-[11px] md:text-xs font-black flex items-center justify-center gap-1.5 shadow-lg active:scale-95 transition whitespace-nowrap"
                >
                  <Dumbbell className="w-3.5 h-3.5 md:w-4 md:h-4 shrink-0" /> Skills ({masteredCount}/60)
                </button>
                <button
                  onClick={() => onNavigate("focus")}
                  className="px-2.5 py-2 md:px-4 md:py-2.5 rounded-xl md:rounded-2xl bg-black/25 hover:bg-black/35 text-white text-[11px] md:text-xs font-extrabold flex items-center justify-center gap-1.5 active:scale-95 transition whitespace-nowrap"
                >
                  <Target className="w-3.5 h-3.5 md:w-4 md:h-4 shrink-0" /> Focus Timer
                </button>
              </div>
            </div>
          </div>

          {isMobile && todaySummaryCard}

          {/* 4 ANIMATED TELEMETRY BENTO CARDS */}
          <div className="grid grid-cols-2 gap-2.5 md:gap-4">
            <div
              role="button"
              tabIndex={0}
              onClick={() => onNavigate("myDay")}
              onKeyDown={(e) => e.key === "Enter" && onNavigate("myDay")}
              style={{ animationDelay: "70ms" }}
              className={`home-card-in relative overflow-hidden cursor-pointer text-left rounded-2xl md:rounded-3xl border p-3 md:p-5 min-h-[106px] md:min-h-[138px] flex flex-col justify-between active:scale-[0.97] md:hover:scale-[1.015] transition-transform ${cardBg}`}
            >
              <div
                className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-sky-500/25 via-sky-400/10 to-transparent transition-all duration-1000 ease-out"
                style={{ height: filled ? `${Math.max(12, tasksPct)}%` : "0%" }}
              />
              <div className="relative z-10 flex items-center justify-between gap-2">
                <span className={`text-[10px] md:text-[11px] font-extrabold uppercase tracking-wider ${subText}`}>Tasks</span>
                <div className="w-7 h-7 md:w-8 md:h-8 rounded-xl bg-sky-500/20 flex items-center justify-center">
                  <Sun className="w-3.5 h-3.5 md:w-4 md:h-4 text-sky-500" />
                </div>
              </div>
              <div className="relative z-10 mt-1.5 md:mt-2">
                <div className="flex items-baseline justify-between gap-1">
                  <div className={`text-2xl md:text-3xl font-black leading-none ${isLight ? "text-sky-700" : "text-sky-400"}`}>
                    {activeTasksCount}
                  </div>
                  <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${isLight ? "bg-sky-100 text-sky-800" : "bg-sky-500/20 text-sky-300"}`}>
                    {tasksPct}%
                  </span>
                </div>
                <div className={`text-[11px] md:text-xs mt-1 ${subText}`}>
                  {activeTasksCount} left · {completedTasksCount} done
                </div>
                <div className={`home-shimmer relative w-full h-1.5 rounded-full overflow-hidden mt-2 md:mt-2.5 ${isLight ? "bg-slate-200" : "bg-white/10"}`}>
                  <div className="h-full rounded-full bg-gradient-to-r from-sky-500 to-cyan-400 transition-all duration-1000" style={{ width: filled && tasksPct > 0 ? `${Math.max(6, tasksPct)}%` : "0%" }} />
                </div>
              </div>
            </div>

            <div
              role="button"
              tabIndex={0}
              onClick={() => onNavigate("exercise")}
              onKeyDown={(e) => e.key === "Enter" && onNavigate("exercise")}
              style={{ animationDelay: "140ms" }}
              className={`home-card-in relative overflow-hidden cursor-pointer text-left rounded-2xl md:rounded-3xl border p-3 md:p-5 min-h-[106px] md:min-h-[138px] flex flex-col justify-between active:scale-[0.97] md:hover:scale-[1.015] transition-transform ${cardBg}`}
            >
              <div
                className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-emerald-500/25 via-emerald-400/10 to-transparent transition-all duration-1000 ease-out"
                style={{ height: filled ? `${Math.max(12, xpPct)}%` : "0%" }}
              />
              <div className="relative z-10 flex items-center justify-between gap-2">
                <span className={`text-[10px] md:text-[11px] font-extrabold uppercase tracking-wider truncate ${subText}`}>Fitness</span>
                <div className="w-7 h-7 md:w-8 md:h-8 rounded-xl bg-emerald-500/20 flex items-center justify-center shrink-0">
                  <Award className="w-3.5 h-3.5 md:w-4 md:h-4 text-emerald-500" />
                </div>
              </div>
              <div className="relative z-10 mt-1.5 md:mt-2">
                <div className="flex items-baseline justify-between gap-1">
                  <div className={`text-2xl md:text-3xl font-black leading-none ${isLight ? "text-emerald-700" : "text-emerald-400"}`}>
                    Lv. {lvl.level}
                  </div>
                  <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${isLight ? "bg-emerald-100 text-emerald-800" : "bg-emerald-500/20 text-emerald-300"}`}>
                    {xpPct}% XP
                  </span>
                </div>
                <div className={`text-[11px] md:text-xs mt-1 truncate ${subText}`}>
                  {mySummary.workouts} {mySummary.workouts === 1 ? "workout" : "workouts"} • {lvl.currentXp}/{lvl.nextLevelXp} XP
                </div>
                <div className={`home-shimmer relative w-full h-1.5 rounded-full overflow-hidden mt-2 md:mt-2.5 ${isLight ? "bg-slate-200" : "bg-white/10"}`}>
                  <div className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-1000" style={{ width: filled && xpPct > 0 ? `${Math.max(6, xpPct)}%` : "0%" }} />
                </div>
              </div>
            </div>

            <div
              role="button"
              tabIndex={0}
              onClick={() => onNavigate("focus")}
              onKeyDown={(e) => e.key === "Enter" && onNavigate("focus")}
              style={{ animationDelay: "210ms" }}
              className={`home-card-in relative overflow-hidden cursor-pointer text-left rounded-2xl md:rounded-3xl border p-3 md:p-5 min-h-[106px] md:min-h-[138px] flex flex-col justify-between active:scale-[0.97] md:hover:scale-[1.015] transition-transform ${cardBg}`}
            >
              <div
                className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-cyan-500/25 via-cyan-400/10 to-transparent transition-all duration-1000 ease-out"
                style={{ height: filled ? `${Math.max(12, focusPct)}%` : "0%" }}
              />
              <div className="relative z-10 flex items-center justify-between gap-2">
                <span className={`text-[10px] md:text-[11px] font-extrabold uppercase tracking-wider ${subText}`}>Focus</span>
                <div className="w-7 h-7 md:w-8 md:h-8 rounded-xl bg-cyan-500/20 flex items-center justify-center">
                  <Clock className="w-3.5 h-3.5 md:w-4 md:h-4 text-cyan-500" />
                </div>
              </div>
              <div className="relative z-10 mt-1.5 md:mt-2">
                <div className="flex items-baseline justify-between gap-1">
                  <div className={`text-2xl md:text-3xl font-black leading-none ${isLight ? "text-cyan-700" : "text-cyan-400"}`}>
                    {focusToday}m
                  </div>
                  <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${isLight ? "bg-cyan-100 text-cyan-800" : "bg-cyan-500/20 text-cyan-300"}`}>
                    {focusPct}%
                  </span>
                </div>
                <div className={`text-[11px] md:text-xs mt-1 truncate ${subText}`}>Goal {focusGoal}m • Pomodoro</div>
                <div className={`home-shimmer relative w-full h-1.5 rounded-full overflow-hidden mt-2 md:mt-2.5 ${isLight ? "bg-slate-200" : "bg-white/10"}`}>
                  <div className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-blue-400 transition-all duration-1000" style={{ width: filled && focusPct > 0 ? `${Math.max(6, focusPct)}%` : "0%" }} />
                </div>
              </div>
            </div>

            <div
              onClick={() => onNavigate("habits")}
              style={{ animationDelay: "280ms" }}
              className={`home-card-in relative overflow-hidden cursor-pointer text-left rounded-2xl md:rounded-3xl border p-3 md:p-5 min-h-[106px] md:min-h-[138px] flex flex-col justify-between active:scale-[0.97] md:hover:scale-[1.015] transition-transform ${cardBg}`}
            >
              <div
                className="pointer-events-none absolute inset-x-0 bottom-0 transition-all duration-1000 ease-out"
                style={{ height: filled ? `${Math.max(waterToday > 0 ? 16 : 6, waterPct)}%` : "0%" }}
              >
                <svg viewBox="0 0 240 24" preserveAspectRatio="none" className="home-wave w-[200%] h-3 -mt-2.5 text-blue-500/30 fill-current">
                  <path d="M0,12 C30,24 60,0 90,12 C120,24 150,0 180,12 C210,24 240,0 240,12 L240,24 L0,24 Z" />
                </svg>
                <div className="w-full h-full bg-gradient-to-t from-blue-600/30 via-blue-500/20 to-blue-400/15" />
              </div>
              <div className="relative z-10 flex items-center justify-between gap-2">
                <span className={`text-[10px] md:text-[11px] font-extrabold uppercase tracking-wider truncate ${subText}`}>Water &amp; Habits</span>
                <button
                  type="button"
                  onClick={quickAddWater}
                  className={`px-2 py-1 rounded-xl text-[10px] font-black flex items-center gap-0.5 border shrink-0 ${
                    isLight ? "bg-blue-600 text-white border-blue-600" : "bg-blue-500/30 text-blue-200 border-blue-400/30"
                  }`}
                >
                  <Droplets className="w-3 h-3" /> +1
                </button>
              </div>
              <div className="relative z-10 mt-1.5 md:mt-2">
                <div className="flex items-baseline justify-between gap-1">
                  <div className={`text-2xl md:text-3xl font-black leading-none ${isLight ? "text-blue-700" : "text-blue-400"}`}>
                    {waterToday}/{waterGoal}
                  </div>
                  <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${isLight ? "bg-blue-100 text-blue-800" : "bg-blue-500/20 text-blue-300"}`}>
                    {waterPct}%
                  </span>
                </div>
                <div className={`text-[11px] md:text-xs mt-1 truncate ${subText}`}>
                  {mySummary.habitsDoneToday}/{mySummary.habitsTotal || 4} habits done
                </div>
                <div className={`home-shimmer relative w-full h-1.5 rounded-full overflow-hidden mt-2 md:mt-2.5 ${isLight ? "bg-slate-200" : "bg-white/10"}`}>
                  <div className="h-full rounded-full bg-gradient-to-r from-blue-500 to-sky-400 transition-all duration-1000" style={{ width: filled && waterPct > 0 ? `${Math.max(6, waterPct)}%` : "0%" }} />
                </div>
              </div>
            </div>
          </div>

          {/* LEVEL UNLOCK ROADMAP STRIP (collapsible on mobile, always expanded on md:) */}
          <div className={`home-card-in rounded-2xl md:rounded-3xl border p-3.5 md:p-5 space-y-2.5 md:space-y-3 ${cardBg}`} style={{ animationDelay: "340ms" }}>
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setShowUnlocksMobile((v) => !v)}
                className="flex items-center gap-2 min-w-0 text-left md:pointer-events-none"
              >
                <Flame className="w-4 h-4 text-orange-500 shrink-0" />
                <span className="text-xs md:text-sm font-black truncate">
                  {unlockedAll ? "All Levels Unlocked" : "Exercise Level Unlocks"}
                </span>
                <span className="md:hidden text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-500 shrink-0">
                  {unlockedMilestoneCount}/6
                </span>
                <span className="md:hidden opacity-60 shrink-0">
                  {showUnlocksMobile ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate("exercise")}
                className="text-[11px] md:text-xs font-extrabold text-emerald-500 hover:underline whitespace-nowrap shrink-0"
              >
                Open Hub →
              </button>
            </div>
            <div className={`${showUnlocksMobile ? "grid" : "hidden md:grid"} grid-cols-2 sm:grid-cols-3 gap-2 text-xs`}>
              {unlockMilestones.map((m) => {
                const open = unlockedAll || lvl.level >= m.lv;
                return (
                  <div
                    key={m.lv}
                    className={`p-2 md:p-2.5 rounded-xl md:rounded-2xl border flex items-center gap-2 ${
                      open
                        ? isLight
                          ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                          : "bg-emerald-500/15 border-emerald-500/30 text-emerald-200"
                        : isLight
                        ? "bg-slate-50 border-slate-200 opacity-75"
                        : "bg-white/5 border-white/10 opacity-70"
                    }`}
                  >
                    {open ? (
                      <CheckCircle2 className="w-3.5 h-3.5 md:w-4 md:h-4 text-emerald-500 shrink-0" />
                    ) : (
                      <Lock className="w-3.5 h-3.5 md:w-4 md:h-4 text-amber-500 shrink-0" />
                    )}
                    <div className="min-w-0">
                      <div className="font-extrabold text-[11px] truncate">{m.name}</div>
                      <div className="text-[10px] opacity-70">{open ? "Unlocked" : `Unlocks Lv. ${m.lv}`}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Mobile places Friends panel as collapsible accordion */}
          {isMobile && (
            <div className={`rounded-2xl border p-3.5 ${cardBg}`}>
              <button
                type="button"
                onClick={() => setShowFriendsMobile((v) => !v)}
                className="w-full flex items-center justify-between gap-2 text-left"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <Shield className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span className="text-xs font-black truncate">Private Friends Progress</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-500 shrink-0">
                    {friendsState.friends?.length || 0} • {myCode}
                  </span>
                </div>
                {showFriendsMobile ? <ChevronUp className="w-4 h-4 opacity-60 shrink-0" /> : <ChevronDown className="w-4 h-4 opacity-60 shrink-0" />}
              </button>
              {showFriendsMobile && <div className="mt-3">{friendsPanel}</div>}
            </div>
          )}
        </div>

        {/* RIGHT STICKY COLUMN ON LAPTOP: TODAY SUMMARY & PRIVATE FRIENDS PROGRESS */}
        {!isMobile && (
          <div className="lg:col-span-4 space-y-4 lg:sticky lg:top-0">
            {todaySummaryCard}
            {friendsPanel}
          </div>
        )}
      </div>
    </div>
  );
}
