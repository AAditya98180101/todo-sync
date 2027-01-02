import React, { useState, useEffect, useRef } from "react";
import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  setDoc,
  onSnapshot,
  query,
  where,
} from "firebase/firestore";
import { db } from "./firebase";
import {
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  Droplets,
  Plus,
  Trash2,
  Pin,
  Search,
  Trophy,
  StickyNote,
  Target,
  Award,
  Dumbbell,
  Sun,
  Clock,
  Edit3,
  CheckSquare,
  X,
} from "lucide-react";
import { getTodayKey, getLastNDays } from "./utils/date";
import GlassSelect from "./components/GlassSelect";
import TaskLinkDropdown from "./components/TaskLinkDropdown";
import {
  getLeaderboardWorkouts,
  mergeCloudAndLocalPending,
  readJsonStorage,
  writeJsonStorage,
} from "./utils/offlineSync";
import {
  awardXp,
  getFitnessStorageKey,
  getLevelInfo,
  syncFitnessAndLeaderboard,
} from "./utils/xpSync";

// =========================================================================
// 1. FOCUS POMODORO TIMER + OFFLINE AMBIENT SOUNDS + CLOUD SYNC
// =========================================================================
const FOCUS_PRESETS = [
  { id: "pomo", label: "Pomodoro", work: 25, brk: 5 },
  { id: "deep", label: "Deep Study", work: 50, brk: 10 },
  { id: "sprint", label: "Quick Sprint", work: 15, brk: 3 },
];

export function FocusMode({
  user,
  isGuest = false,
  isLight = false,
  tasks = [],
  customLists = [],
  onQuickAddTask,
  notifyExternal,
  playAlarmSound,
  privacyReady = false,
  hideLeaderboard = false,
  autoStartSignal = 0,
  onAutoStartHandled,
}) {
  const focusKey = `todo_sync_focus_v1_${user?.uid || "guest"}`;

  const [preset, setPreset] = useState(FOCUS_PRESETS[0]);
  const [customMin, setCustomMin] = useState(30);
  const [mode, setMode] = useState("work"); // "work" | "break"
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [totalSeconds, setTotalSeconds] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [linkedTaskId, setLinkedTaskId] = useState("");
  const [showSoundMobile, setShowSoundMobile] = useState(false);
  const handledZeroRef = useRef(false);
  const lastAutoStartRef = useRef(0);

  // Offline Web Audio Ambient Sound Engine
  const [soundType, setSoundType] = useState("off"); // off | rain | brown | drone
  const [volume, setVolume] = useState(0.25);
  const audioCtxRef = useRef(null);
  const gainNodeRef = useRef(null);

  const [focusLog, setFocusLog] = useState(() =>
    readJsonStorage(focusKey, { todayDate: getTodayKey(), todayMins: 0, sessions: 0, updatedAt: 0 })
  );

  // Reset & sync focus log on user change / cloud snapshot
  useEffect(() => {
    let active = true;
    const today = getTodayKey();
    const local = readJsonStorage(focusKey, { todayDate: today, todayMins: 0, sessions: 0, updatedAt: 0 });
    const normalized =
      local.todayDate !== today ? { ...local, todayDate: today, todayMins: 0 } : local;
    queueMicrotask(() => {
      if (active) setFocusLog(normalized);
    });
    writeJsonStorage(focusKey, normalized);

    if (!user || isGuest) {
      return () => {
        active = false;
      };
    }
    const unsub = onSnapshot(
      doc(db, "focusLogs", user.uid),
      (snap) => {
        if (!snap.exists()) return;
        const remote = snap.data();
        const curToday = getTodayKey();
        const curLocal = readJsonStorage(focusKey, normalized);
        const winner = (remote.updatedAt || 0) >= (curLocal.updatedAt || 0) ? remote : curLocal;
        const merged = {
          todayDate: curToday,
          todayMins: winner.todayDate === curToday ? winner.todayMins || 0 : 0,
          sessions: Math.max(remote.sessions || 0, curLocal.sessions || 0),
          updatedAt: Math.max(remote.updatedAt || 0, curLocal.updatedAt || 0),
        };
        setFocusLog(merged);
        writeJsonStorage(focusKey, merged);
      },
      () => {}
    );
    return () => {
      active = false;
      unsub();
    };
  }, [user, isGuest, focusKey]);

  const volumeRef = useRef(volume);
  useEffect(() => {
    volumeRef.current = volume;
  }, [volume]);

  // Ambient Sound Controller
  useEffect(() => {
    const stopSound = () => {
      try {
        audioCtxRef.current?.close();
      } catch {}
      audioCtxRef.current = null;
      gainNodeRef.current = null;
    };

    if (soundType === "off") {
      stopSound();
      return;
    }

    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioCtx();
      const gain = ctx.createGain();
      gain.gain.value = volumeRef.current * 0.4;
      gain.connect(ctx.destination);

      if (soundType === "drone") {
        [110, 164.81, 220].forEach((freq) => {
          const osc = ctx.createOscillator();
          osc.type = "sine";
          osc.frequency.value = freq;
          osc.connect(gain);
          osc.start();
        });
      } else {
        const bufferSize = ctx.sampleRate * 2;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        let lastOut = 0;
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1;
          if (soundType === "brown") {
            data[i] = (lastOut + 0.02 * white) / 1.02;
            lastOut = data[i];
            data[i] *= 3.5;
          } else {
            data[i] = (lastOut + 0.08 * white) / 1.08;
            lastOut = data[i];
            data[i] *= 1.8;
          }
        }
        const noise = ctx.createBufferSource();
        noise.buffer = buffer;
        noise.loop = true;

        const filter = ctx.createBiquadFilter();
        filter.type = soundType === "rain" ? "bandpass" : "lowpass";
        filter.frequency.value = soundType === "rain" ? 900 : 320;

        noise.connect(filter);
        filter.connect(gain);
        noise.start();
      }

      audioCtxRef.current = ctx;
      gainNodeRef.current = gain;
    } catch {}

    return stopSound;
  }, [soundType]);

  useEffect(() => {
    if (gainNodeRef.current) {
      gainNodeRef.current.gain.value = volume * 0.4;
    }
  }, [volume]);

  // Pure countdown interval (no side effects inside state updater)
  useEffect(() => {
    if (!running) return;
    handledZeroRef.current = false;
    const t = setInterval(() => {
      setSecondsLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(t);
  }, [running]);

  // One-tap Pomodoro auto-start when launched from the Today summary card
  useEffect(() => {
    if (!autoStartSignal || autoStartSignal === lastAutoStartRef.current) return;
    lastAutoStartRef.current = autoStartSignal;
    setPreset(FOCUS_PRESETS[0]);
    setMode("work");
    setSecondsLeft(FOCUS_PRESETS[0].work * 60);
    setTotalSeconds(FOCUS_PRESETS[0].work * 60);
    setRunning(true);
    if (typeof onAutoStartHandled === "function") onAutoStartHandled();
  }, [autoStartSignal, onAutoStartHandled]);

  // Global Space shortcut to start/pause Pomodoro while on Focus tab
  useEffect(() => {
    const onSpace = (e) => {
      if (e.code !== "Space" && e.key !== " ") return;
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      const el = e.target;
      if (
        el &&
        (el.tagName === "INPUT" ||
          el.tagName === "TEXTAREA" ||
          el.tagName === "SELECT" ||
          el.tagName === "BUTTON" ||
          el.isContentEditable ||
          el.closest?.("[contenteditable='true']"))
      ) {
        return;
      }
      e.preventDefault();
      setRunning((r) => !r);
    };
    window.addEventListener("keydown", onSpace);
    return () => window.removeEventListener("keydown", onSpace);
  }, []);

  // Completion effect runs strictly once per session
  useEffect(() => {
    if (!running || secondsLeft > 0 || handledZeroRef.current) return;
    handledZeroRef.current = true;

    if (typeof playAlarmSound === "function") playAlarmSound();

    if (mode === "work") {
      const mins = Math.max(1, Math.round(totalSeconds / 60));
      const today = getTodayKey();
      const baseMins = focusLog.todayDate === today ? focusLog.todayMins || 0 : 0;
      const nextLog = {
        todayDate: today,
        todayMins: baseMins + mins,
        sessions: (focusLog.sessions || 0) + 1,
        updatedAt: Date.now(),
      };
      writeJsonStorage(focusKey, nextLog);
      if (user && !isGuest) {
        setDoc(doc(db, "focusLogs", user.uid), nextLog, { merge: true }).catch(() => {});
      }

      awardXp(user, isGuest, 25, { privacyReady, hideFromLeaderboard }).catch(() => {});

      if (typeof notifyExternal === "function") {
        notifyExternal("Focus Session Done! 🎯", `Great job! +25 XP earned. Take a ${preset.brk}m break.`);
      }
      queueMicrotask(() => {
        setRunning(false);
        setFocusLog(nextLog);
        setMode("break");
        setSecondsLeft(preset.brk * 60);
        setTotalSeconds(preset.brk * 60);
      });
    } else {
      if (typeof notifyExternal === "function") {
        notifyExternal("Break Over! ⚡", "Ready for your next study session?");
      }
      queueMicrotask(() => {
        setRunning(false);
        setMode("work");
        setSecondsLeft(preset.work * 60);
        setTotalSeconds(preset.work * 60);
      });
    }
  }, [running, secondsLeft, mode, totalSeconds, focusLog, preset, focusKey, user, isGuest, playAlarmSound, notifyExternal, privacyReady, hideLeaderboard]);

  const selectPreset = (p) => {
    setRunning(false);
    setPreset(p);
    setMode("work");
    setSecondsLeft(p.work * 60);
    setTotalSeconds(p.work * 60);
  };

  const applyCustom = () => {
    const m = Math.max(1, Math.min(180, Number(customMin) || 25));
    setRunning(false);
    setMode("work");
    setSecondsLeft(m * 60);
    setTotalSeconds(m * 60);
  };

  const minsStr = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const secsStr = String(secondsLeft % 60).padStart(2, "0");
  const pct = Math.min(100, Math.max(0, (secondsLeft / Math.max(1, totalSeconds)) * 100));
  const dashOffset = 283 - (283 * pct) / 100;

  const todayDisplayMins = focusLog.todayDate === getTodayKey() ? focusLog.todayMins || 0 : 0;

  const cardBg = isLight
    ? "bg-white/95 border-slate-200 text-slate-900 shadow-sm"
    : "bg-slate-900/70 border-white/10 text-white backdrop-blur-md";
  const subText = isLight ? "text-slate-600" : "text-slate-300";
  const subtleBtn = isLight
    ? "bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200"
    : "bg-white/10 hover:bg-white/20 text-white border border-transparent";

  return (
    <div className="flex-1 h-full overflow-y-auto overscroll-contain px-3.5 md:px-6 py-2.5 md:py-3.5 pb-6 md:pb-12">
      <div className="max-w-4xl mx-auto space-y-2.5 md:space-y-3.5">
        <div className="rounded-2xl md:rounded-3xl p-3.5 md:p-4 bg-gradient-to-r from-indigo-600 via-cyan-600 to-teal-500 text-white shadow-xl flex flex-wrap items-center justify-between gap-2.5 md:gap-3 relative overflow-hidden">
          <div className="pointer-events-none absolute -top-12 -right-12 w-44 h-44 rounded-full bg-white/15 blur-2xl" />
          <div className="relative z-10">
            <div className="text-[10px] font-black uppercase tracking-widest text-white/85">Deep Work Cockpit</div>
            <h2 className="text-lg md:text-2xl font-black leading-tight mt-0.5">Focus Timer</h2>
            <p className="hidden md:block text-xs text-white/90">Stay locked in, earn +25 XP per session, and sync with your alerts.</p>
          </div>
          <div className="relative z-10 flex items-center gap-2 text-center">
            <div className="px-3 py-1.5 md:px-3.5 md:py-2 rounded-xl md:rounded-2xl bg-black/25 backdrop-blur">
              <div className="text-base md:text-lg font-black leading-none">{todayDisplayMins}m</div>
              <div className="text-[9px] font-bold uppercase text-white/80 mt-0.5">Today</div>
            </div>
            <div className="px-3 py-1.5 md:px-3.5 md:py-2 rounded-xl md:rounded-2xl bg-black/25 backdrop-blur">
              <div className="text-base md:text-lg font-black leading-none">{focusLog.sessions || 0}</div>
              <div className="text-[9px] font-bold uppercase text-white/80 mt-0.5">{(focusLog.sessions || 0) === 1 ? "Session" : "Sessions"}</div>
            </div>
          </div>
        </div>
        <div className="hidden md:grid grid-cols-3 gap-2.5 sm:gap-3">
          <div className={`rounded-2xl border p-2.5 sm:p-3 ${cardBg}`}>
            <div className={`text-[10px] sm:text-xs font-bold uppercase ${subText}`}>Focused</div>
            <div className={`text-xl sm:text-2xl font-black mt-0.5 ${isLight ? "text-cyan-700" : "text-cyan-400"}`}>
              {todayDisplayMins}m
            </div>
          </div>
          <div className={`rounded-2xl border p-2.5 sm:p-3 ${cardBg}`}>
            <div className={`text-[10px] sm:text-xs font-bold uppercase ${subText}`}>{(focusLog.sessions || 0) === 1 ? "Session" : "Sessions"}</div>
            <div className={`text-xl sm:text-2xl font-black mt-0.5 ${isLight ? "text-emerald-700" : "text-emerald-400"}`}>
              {focusLog.sessions || 0}
            </div>
          </div>
          <div className={`rounded-2xl border p-2.5 sm:p-3 ${cardBg}`}>
            <div className={`text-[10px] sm:text-xs font-bold uppercase ${subText}`}>Reward</div>
            <div className={`text-xl sm:text-2xl font-black mt-0.5 ${isLight ? "text-violet-700" : "text-violet-400"}`}>
              +25 XP
            </div>
          </div>
        </div>

        <div className={`rounded-2xl md:rounded-3xl border p-4 md:p-5 flex flex-col items-center text-center ${cardBg}`}>
          <div className="flex flex-wrap items-center justify-center gap-1.5 md:gap-2 mb-2.5 md:mb-3.5">
            {FOCUS_PRESETS.map((p) => (
              <button
                key={p.id}
                onClick={() => selectPreset(p)}
                className={`px-3 md:px-4 py-1 md:py-1.5 rounded-full text-[11px] md:text-xs font-extrabold transition ${
                  preset.id === p.id && totalSeconds === p.work * 60
                    ? "bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow"
                    : subtleBtn
                }`}
              >
                {p.label} ({p.work}/{p.brk})
              </button>
            ))}
            <div className={`flex items-center gap-1 px-2 py-1 rounded-full ${subtleBtn}`}>
              <input
                type="number"
                min="1"
                max="180"
                value={customMin}
                onChange={(e) => setCustomMin(e.target.value)}
                className="w-10 md:w-12 bg-transparent text-[11px] md:text-xs font-bold text-center outline-none"
              />
              <button
                onClick={applyCustom}
                className={`text-[11px] font-extrabold pr-1.5 ${isLight ? "text-cyan-700" : "text-cyan-400"}`}
              >
                Set min
              </button>
            </div>
          </div>

          <span
            className={`px-3 py-0.5 rounded-full text-[11px] md:text-xs font-extrabold uppercase tracking-wider mb-1.5 md:mb-2.5 ${
              mode === "work"
                ? isLight
                  ? "bg-emerald-100 text-emerald-800"
                  : "bg-emerald-500/20 text-emerald-300"
                : isLight
                ? "bg-amber-100 text-amber-800"
                : "bg-amber-500/20 text-amber-300"
            }`}
          >
            {mode === "work" ? "Deep Focus Mode" : "Recharge Break"}
          </span>

          <div className="relative w-40 h-40 md:w-44 md:h-44 flex items-center justify-center my-0.5 md:my-1">
            {running && (
              <div
                className={`absolute inset-1 rounded-full blur-xl pointer-events-none animate-focus-pulse ${
                  mode === "work" ? "bg-cyan-500/25" : "bg-amber-500/25"
                }`}
              />
            )}
            <svg className="w-full h-full -rotate-90 relative z-10" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="45" stroke="currentColor" strokeOpacity="0.12" strokeWidth="6" fill="none" />
              <circle
                cx="50"
                cy="50"
                r="45"
                stroke={mode === "work" ? "#0891b2" : "#f59e0b"}
                strokeWidth="6"
                strokeLinecap="round"
                fill="none"
                strokeDasharray="283"
                strokeDashoffset={dashOffset}
                className="transition-[stroke-dashoffset] duration-700 ease-out"
                style={{
                  filter: running
                    ? mode === "work"
                      ? "drop-shadow(0 0 6px rgba(34,211,238,0.65))"
                      : "drop-shadow(0 0 6px rgba(245,158,11,0.65))"
                    : undefined,
                }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center z-10">
              <div className="text-4xl md:text-[42px] font-black tabular-nums tracking-tight transition-transform duration-300">
                {minsStr}:{secsStr}
              </div>
              <div className={`text-[11px] md:text-xs mt-1 font-semibold ${subText}`}>
                {running ? "Stay focused..." : "Paused"}
              </div>
            </div>
          </div>

          <TaskLinkDropdown
            tasks={tasks}
            customLists={customLists}
            value={linkedTaskId}
            onChange={(val) => setLinkedTaskId(String(val))}
            onQuickAddTask={onQuickAddTask}
            isLight={isLight}
            className="mt-2.5 md:mt-3 max-w-sm"
          />

          <div className="flex items-center gap-2.5 md:gap-3 mt-3 md:mt-3.5 w-full max-w-sm">
            <button
              onClick={() => setRunning((r) => !r)}
              className="flex-1 py-2.5 md:py-3 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg hover:opacity-95 transition"
            >
              {running ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 fill-current" />}
              {running ? "Pause" : "Start Focus"}
            </button>
            <button
              onClick={() => {
                setRunning(false);
                setSecondsLeft(totalSeconds);
              }}
              className={`p-3 md:p-3.5 rounded-2xl transition ${subtleBtn}`}
              title="Reset"
            >
              <RotateCcw className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className={`rounded-2xl md:rounded-3xl border p-3.5 md:p-5 ${cardBg}`}>
          <div className="flex flex-wrap items-center justify-between gap-2 md:gap-3">
            <button
              type="button"
              onClick={() => setShowSoundMobile((v) => !v)}
              className="flex items-center gap-2 font-extrabold text-xs md:text-sm md:pointer-events-none"
            >
              {soundType === "off" ? <VolumeX className="w-4 h-4 opacity-60" /> : <Volume2 className="w-4 h-4 text-emerald-500" />}
              <span>Offline Ambient Focus Sounds</span>
              <span className="md:hidden text-[10px] font-bold px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-500">
                {soundType === "off" ? "Off" : soundType}
              </span>
            </button>
            <input
              type="range"
              min="0.05"
              max="1"
              step="0.05"
              value={volume}
              onChange={(e) => setVolume(Number(e.target.value))}
              className={`w-24 md:w-28 accent-cyan-500 ${showSoundMobile ? "block" : "hidden md:block"}`}
            />
          </div>
          <div className={`${showSoundMobile ? "grid" : "hidden md:grid"} grid-cols-2 sm:grid-cols-4 gap-2 md:gap-2.5 mt-3`}>
            {[
              { id: "off", label: "🔇 Mute" },
              { id: "rain", label: "🌧️ Soft Rain" },
              { id: "brown", label: "🌊 Brown Noise" },
              { id: "drone", label: "🎧 Deep Hum" },
            ].map((s) => (
              <button
                key={s.id}
                onClick={() => setSoundType(s.id)}
                className={`py-2 md:py-2.5 rounded-xl text-xs font-extrabold border transition ${
                  soundType === s.id
                    ? isLight
                      ? "bg-emerald-100 border-emerald-500 text-emerald-900"
                      : "bg-emerald-500/20 border-emerald-400 text-emerald-300"
                    : isLight
                    ? "bg-slate-50 border-slate-200 hover:bg-slate-100 text-slate-800"
                    : "bg-white/5 border-white/10 hover:bg-white/10"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// =========================================================================
// 2. DAILY HABIT & WATER TRACKER + 28-DAY HEATMAP + CLOUD SYNC
// =========================================================================
const DEFAULT_HABITS = [
  { id: "h1", name: "Read 20 minutes", emoji: "📖", dates: [] },
  { id: "h2", name: "No Junk Food", emoji: "🥗", dates: [] },
  { id: "h3", name: "Sleep 8 Hours", emoji: "😴", dates: [] },
  { id: "h4", name: "Revise Class Notes", emoji: "📝", dates: [] },
];

export function HabitsMode({ user, isGuest = false, isLight = false }) {
  const habitsKey = `todo_sync_habits_v1_${user?.uid || "guest"}`;
  const todayKey = getTodayKey();

  const [data, setData] = useState(() =>
    readJsonStorage(habitsKey, {
      waterGoal: 8,
      waterLog: {},
      habits: DEFAULT_HABITS,
      updatedAt: 0,
    })
  );

  const [newHabit, setNewHabit] = useState("");
  const [newEmoji, setNewEmoji] = useState("⭐");
  const [showHeatmapMobile, setShowHeatmapMobile] = useState(false);

  // Reload & sync from Firestore when user changes
  useEffect(() => {
    const local = readJsonStorage(habitsKey, {
      waterGoal: 8,
      waterLog: {},
      habits: DEFAULT_HABITS,
      updatedAt: 0,
    });
    let active = true;
    queueMicrotask(() => {
      if (active) setData(local);
    });

    if (!user || isGuest) {
      return () => {
        active = false;
      };
    }
    const unsub = onSnapshot(
      doc(db, "habitsProfiles", user.uid),
      (snap) => {
        if (!snap.exists()) return;
        const remote = snap.data();
        const curLocal = readJsonStorage(habitsKey, local);
        if ((remote.updatedAt || 0) >= (curLocal.updatedAt || 0)) {
          setData(remote);
          writeJsonStorage(habitsKey, remote);
        }
      },
      () => {}
    );
    return () => unsub();
  }, [user, isGuest, habitsKey]);

  const persistHabits = (next) => {
    const stamped = { ...next, updatedAt: Date.now() };
    setData(stamped);
    writeJsonStorage(habitsKey, stamped);
    if (user && !isGuest) {
      setDoc(doc(db, "habitsProfiles", user.uid), stamped, { merge: true }).catch(() => {});
    }
  };

  const waterToday = data.waterLog?.[todayKey] || 0;
  const waterPct = Math.min(100, Math.round((waterToday / Math.max(1, data.waterGoal)) * 100));

  const adjustWater = (delta) => {
    persistHabits({
      ...data,
      waterLog: {
        ...data.waterLog,
        [todayKey]: Math.max(0, (data.waterLog?.[todayKey] || 0) + delta),
      },
    });
  };

  const toggleHabitToday = (id) => {
    persistHabits({
      ...data,
      habits: data.habits.map((h) => {
        if (h.id !== id) return h;
        const done = h.dates.includes(todayKey);
        return {
          ...h,
          dates: done ? h.dates.filter((d) => d !== todayKey) : [...h.dates, todayKey],
        };
      }),
    });
  };

  const addHabit = (e) => {
    e.preventDefault();
    if (!newHabit.trim()) return;
    persistHabits({
      ...data,
      habits: [
        ...data.habits,
        { id: `h-${Date.now()}`, name: newHabit.trim(), emoji: newEmoji, dates: [] },
      ],
    });
    setNewHabit("");
  };

  const deleteHabit = (id) => {
    persistHabits({ ...data, habits: data.habits.filter((h) => h.id !== id) });
  };

  const last28 = getLastNDays(28);
  const cardBg = isLight
    ? "bg-white/95 border-slate-200 text-slate-900 shadow-sm"
    : "bg-slate-900/70 border-white/10 text-white backdrop-blur-md";
  const subText = isLight ? "text-slate-600" : "text-slate-300";

  return (
    <div className="flex-1 h-full overflow-y-auto overscroll-contain px-3.5 md:px-6 py-2.5 md:py-4 pb-6 md:pb-24">
      <div className="max-w-5xl mx-auto space-y-3.5 md:space-y-5">
        <div className="rounded-2xl md:rounded-3xl p-4 md:p-6 bg-gradient-to-r from-sky-600 via-cyan-600 to-teal-500 text-white shadow-xl">
          <div className="flex flex-wrap items-center justify-between gap-3 md:gap-4">
            <div>
              <div className="flex items-center gap-1.5 text-[10px] md:text-xs font-bold uppercase tracking-wider bg-black/20 px-2.5 md:px-3 py-0.5 md:py-1 rounded-full w-fit mb-1.5 md:mb-2">
                <Droplets className="w-3.5 h-3.5" /> Daily Hydration
              </div>
              <h2 className="text-2xl md:text-3xl font-black">
                {waterToday} / {data.waterGoal} Glasses
              </h2>
              <p className="text-[11px] md:text-xs text-white/85 mt-0.5">
                {waterToday >= data.waterGoal ? "Hydration goal crushed today! 💧" : "Stay hydrated while studying & working out"}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => adjustWater(-1)}
                className="px-3.5 md:px-4 py-2 md:py-2.5 rounded-xl bg-black/25 hover:bg-black/40 font-black text-base md:text-lg"
                aria-label="Remove 1 glass"
              >
                −
              </button>
              <button
                onClick={() => adjustWater(1)}
                className="px-4 md:px-5 py-2 md:py-2.5 rounded-xl bg-white text-slate-900 font-extrabold text-xs md:text-sm shadow hover:opacity-95 transition"
              >
                +1 Glass 💧
              </button>
            </div>
          </div>
          <div className="relative w-full h-3 md:h-3.5 rounded-full bg-black/25 overflow-hidden mt-3 md:mt-4">
            <div
              className="relative h-full bg-gradient-to-r from-cyan-100 via-white to-sky-100 rounded-full transition-[width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] overflow-hidden shadow-[0_0_12px_rgba(255,255,255,0.55)]"
              style={{ width: `${waterPct}%` }}
            >
              <div
                className="absolute inset-0 w-[200%] opacity-40 animate-water-wave pointer-events-none"
                style={{
                  backgroundImage:
                    "repeating-linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(14,165,233,0.45) 25%, rgba(255,255,255,0) 50%)",
                }}
              />
            </div>
          </div>
        </div>

        <div className={`rounded-2xl md:rounded-3xl border p-3.5 md:p-5 ${cardBg}`}>
          <h3 className="text-sm md:text-base font-extrabold mb-2.5 md:mb-3">Today's Daily Habits</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 md:gap-3 mb-3.5 md:mb-4">
            {data.habits.map((h) => {
              const done = h.dates.includes(todayKey);
              return (
                <div
                  key={h.id}
                  className={`p-3 md:p-4 rounded-2xl border flex items-center justify-between gap-3 card-interactive animate-card-in ${
                    done
                      ? isLight
                        ? "bg-emerald-50 border-emerald-400"
                        : "bg-emerald-500/20 border-emerald-400/50"
                      : isLight
                      ? "bg-slate-50 border-slate-200"
                      : "bg-white/5 border-white/10"
                  }`}
                >
                  <button onClick={() => toggleHabitToday(h.id)} className="flex items-center gap-3 flex-1 min-w-0 text-left">
                    <div
                      key={done ? "done" : "todo"}
                      className={`w-6 h-6 md:w-7 md:h-7 rounded-xl border-2 flex items-center justify-center shrink-0 transition-all duration-200 ${
                        done
                          ? "bg-emerald-500 border-emerald-500 text-white animate-habit-pop shadow-[0_0_10px_rgba(16,185,129,0.4)]"
                          : isLight
                          ? "border-slate-300"
                          : "border-white/30"
                      }`}
                    >
                      {done && (
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5 md:w-4 md:h-4">
                          <path d="M5 12.5l4.5 4.5L19 7.5" className="animate-check-draw" />
                        </svg>
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold text-sm truncate">
                        {h.emoji} {h.name}
                      </div>
                      <div className={`text-[11px] ${subText}`}>{h.dates.length} total {h.dates.length === 1 ? "day" : "days"}</div>
                    </div>
                  </button>
                  <button
                    onClick={() => deleteHabit(h.id)}
                    className="p-1.5 rounded-lg hover:bg-rose-500/20 text-rose-500 opacity-75 shrink-0"
                    aria-label={`Delete ${h.name}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>

          <form onSubmit={addHabit} className="flex flex-wrap gap-2">
            <GlassSelect
              value={newEmoji}
              onChange={(val) => setNewEmoji(String(val))}
              ariaLabel="Habit icon"
              isLight={isLight}
              accent="emerald"
              placement="top"
              showCheck={false}
              options={["⭐", "📖", "💧", "🧘", "💻", "🏃", "🥗", "😴", "🎯"].map((em) => ({
                value: em,
                label: em,
              }))}
              buttonClassName={`px-2.5 md:px-3 py-2 rounded-xl border text-sm outline-none shrink-0 ${
                isLight ? "bg-slate-100 border-slate-300 text-slate-900" : "bg-white/10 border-white/15 text-white"
              }`}
              menuClassName="min-w-[4.5rem]"
              optionClassName="justify-center text-base py-1.5"
            />
            <input
              value={newHabit}
              onChange={(e) => setNewHabit(e.target.value)}
              placeholder="Add daily habit..."
              className={`flex-1 min-w-0 md:min-w-[180px] px-3 md:px-4 py-2 rounded-xl border text-sm outline-none ${
                isLight ? "bg-slate-100 border-slate-300" : "bg-white/10 border-white/15"
              }`}
            />
            <button type="submit" className="px-3.5 md:px-4 py-2 rounded-xl bg-emerald-500 text-slate-950 font-extrabold text-xs flex items-center gap-1 shrink-0">
              <Plus className="w-4 h-4" /> Add
            </button>
          </form>
        </div>

        <div className={`rounded-2xl md:rounded-3xl border p-3.5 md:p-5 ${cardBg}`}>
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setShowHeatmapMobile((v) => !v)}
              className="flex items-center gap-2 text-left md:pointer-events-none"
            >
              <h3 className="text-xs md:text-sm font-extrabold uppercase tracking-wider">28-Day Consistency Heatmap</h3>
              <span className="md:hidden text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-500">
                {showHeatmapMobile ? "Hide" : "Show"}
              </span>
            </button>
            <span className={`hidden md:inline text-xs ${subText}`}>Darker green = more habits done</span>
          </div>
          <div className={`${showHeatmapMobile ? "grid" : "hidden md:grid"} grid-cols-7 sm:grid-cols-14 gap-1.5 md:gap-2 mt-3`}>
            {last28.map((dKey) => {
              const count = data.habits.filter((h) => h.dates.includes(dKey)).length;
              const ratio = data.habits.length ? count / data.habits.length : 0;
              const shade =
                count === 0
                  ? isLight
                    ? "bg-slate-200 text-slate-700"
                    : "bg-white/10"
                  : ratio < 0.4
                  ? "bg-emerald-500/35"
                  : ratio < 0.8
                  ? "bg-emerald-500/65 text-white"
                  : "bg-emerald-500 text-white shadow shadow-emerald-500/40";
              return (
                <div
                  key={dKey}
                  title={`${dKey}: ${count}/${data.habits.length} habits`}
                  className={`h-7 md:h-8 rounded-lg ${shade} flex items-center justify-center text-[10px] font-bold`}
                >
                  {dKey.slice(8)}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

// =========================================================================
// 3. QUICK STICKY NOTES — EDITABLE, CONVERT TO TASK & OFFLINE-SAFE
// =========================================================================
const NOTE_COLORS = [
  { id: "violet", clsDark: "bg-violet-500/15 border-violet-400/30", clsLight: "bg-violet-50 border-violet-300 text-slate-900" },
  { id: "amber", clsDark: "bg-amber-500/15 border-amber-400/30", clsLight: "bg-amber-50 border-amber-300 text-slate-900" },
  { id: "emerald", clsDark: "bg-emerald-500/15 border-emerald-400/30", clsLight: "bg-emerald-50 border-emerald-300 text-slate-900" },
  { id: "rose", clsDark: "bg-rose-500/15 border-rose-400/30", clsLight: "bg-rose-50 border-rose-300 text-slate-900" },
  { id: "cyan", clsDark: "bg-cyan-500/15 border-cyan-400/30", clsLight: "bg-cyan-50 border-cyan-300 text-slate-900" },
];

export function NotesMode({ user, isGuest = false, isLight = false, onConvertToTask }) {
  const notesKey = `todo_sync_notes_v1_${user?.uid || "guest"}`;
  const [notes, setNotes] = useState(() => readJsonStorage(notesKey, []));
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [color, setColor] = useState("amber");
  const [search, setSearch] = useState("");
  const [showComposerMobile, setShowComposerMobile] = useState(false);

  // Inline note editing state
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editBody, setEditBody] = useState("");
  const [editColor, setEditColor] = useState("amber");

  useEffect(() => {
    let active = true;
    const localNotes = readJsonStorage(notesKey, []);
    queueMicrotask(() => {
      if (active) setNotes(localNotes);
    });
    if (!user || isGuest) {
      return () => {
        active = false;
      };
    }
    const q = query(collection(db, "notes"), where("userId", "==", user.uid));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const cloud = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        const latestLocal = readJsonStorage(notesKey, []);
        const merged = mergeCloudAndLocalPending(cloud, latestLocal, "n-");
        setNotes(merged);
        writeJsonStorage(notesKey, merged);
      },
      () => {}
    );
    return () => unsub();
  }, [user, isGuest, notesKey]);

  const saveLocal = (next) => {
    setNotes(next);
    writeJsonStorage(notesKey, next);
  };

  const addNote = async (e) => {
    e.preventDefault();
    if (!title.trim() && !body.trim()) return;
    const payload = {
      title: title.trim() || "Quick Note",
      body: body.trim(),
      color,
      pinned: false,
      userId: user?.uid || "guest",
      createdAt: Date.now(),
    };
    if (user && !isGuest) {
      try {
        await addDoc(collection(db, "notes"), payload);
        setTitle("");
        setBody("");
        setShowComposerMobile(false);
        return;
      } catch {}
    }
    saveLocal([{ ...payload, id: `n-${Date.now()}` }, ...notes]);
    setTitle("");
    setBody("");
    setShowComposerMobile(false);
  };

  const startEdit = (note) => {
    setEditingId(note.id);
    setEditTitle(note.title || "");
    setEditBody(note.body || "");
    setEditColor(note.color || "amber");
  };

  const saveEdit = async (note) => {
    const patch = {
      title: editTitle.trim() || "Quick Note",
      body: editBody.trim(),
      color: editColor,
      updatedAt: Date.now(),
    };
    if (user && !isGuest && !String(note.id).startsWith("n-")) {
      try {
        await updateDoc(doc(db, "notes", note.id), patch);
        setEditingId(null);
        return;
      } catch {}
    }
    saveLocal(notes.map((n) => (n.id === note.id ? { ...n, ...patch } : n)));
    setEditingId(null);
  };

  const togglePin = async (note) => {
    if (user && !isGuest && !String(note.id).startsWith("n-")) {
      try {
        await updateDoc(doc(db, "notes", note.id), { pinned: !note.pinned });
        return;
      } catch {}
    }
    saveLocal(notes.map((n) => (n.id === note.id ? { ...n, pinned: !n.pinned } : n)));
  };

  const removeNote = async (note) => {
    if (user && !isGuest && !String(note.id).startsWith("n-")) {
      try {
        await deleteDoc(doc(db, "notes", note.id));
        return;
      } catch {}
    }
    saveLocal(notes.filter((n) => n.id !== note.id));
  };

  const visible = notes
    .filter(
      (n) =>
        !search.trim() ||
        (n.title || "").toLowerCase().includes(search.toLowerCase()) ||
        (n.body || "").toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) => Number(b.pinned) - Number(a.pinned) || (b.createdAt || 0) - (a.createdAt || 0));

  const cardBg = isLight
    ? "bg-white/95 border-slate-200 text-slate-900 shadow-sm"
    : "bg-slate-900/70 border-white/10 text-white backdrop-blur-md";

  return (
    <div className="flex-1 h-full overflow-y-auto overscroll-contain px-3.5 md:px-6 py-2.5 md:py-4 pb-6 md:pb-24">
      <div className="max-w-5xl mx-auto space-y-3 md:space-y-5">
        <div className="rounded-2xl md:rounded-3xl p-3.5 md:p-5 bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 text-white shadow-xl flex flex-wrap items-center justify-between gap-2.5 md:gap-3 relative overflow-hidden">
          <div className="pointer-events-none absolute -top-12 -right-12 w-44 h-44 rounded-full bg-white/15 blur-2xl" />
          <div className="relative z-10">
            <div className="text-[10px] font-black uppercase tracking-widest text-white/85">Capture &amp; Organize</div>
            <h2 className="text-lg md:text-2xl font-black leading-tight mt-0.5">Quick Notes</h2>
            <p className="hidden md:block text-xs text-white/90">Pin color-coded ideas, formulas &amp; turn any note into a task in one click.</p>
          </div>
          <div className="relative z-10 px-3 md:px-4 py-1.5 md:py-2 rounded-xl md:rounded-2xl bg-black/25 backdrop-blur text-center">
            <div className="text-lg md:text-xl font-black leading-none">{notes.length}</div>
            <div className="text-[9px] font-bold uppercase text-white/80 mt-0.5">Saved</div>
          </div>
        </div>

        {notes.length > 0 && !showComposerMobile && (
          <button
            type="button"
            onClick={() => setShowComposerMobile(true)}
            className="md:hidden w-full py-2.5 px-4 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 font-extrabold text-xs flex items-center justify-center gap-1.5 shadow"
          >
            <Plus className="w-4 h-4" /> New Quick Note
          </button>
        )}

        <form
          onSubmit={addNote}
          className={`${notes.length === 0 || showComposerMobile ? "block" : "hidden md:block"} rounded-2xl md:rounded-3xl border p-4 md:p-5 space-y-2.5 md:space-y-3 ${cardBg}`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Note title..."
              className="flex-1 min-w-0 bg-transparent font-extrabold text-sm md:text-base outline-none"
            />
            <div className="flex items-center gap-1.5 shrink-0">
              {NOTE_COLORS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setColor(c.id)}
                  aria-label={`Color ${c.id}`}
                  className={`w-5 h-5 rounded-full border-2 ${isLight ? c.clsLight : c.clsDark} ${
                    color === c.id ? (isLight ? "scale-125 border-slate-900" : "scale-125 border-white") : "opacity-65"
                  }`}
                />
              ))}
            </div>
          </div>
          <textarea
            rows={2}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Write anything — formulas, checklists, quick reminders..."
            className="w-full bg-transparent text-sm outline-none resize-none opacity-90"
          />
          <div className="flex justify-end gap-2">
            {notes.length > 0 && showComposerMobile && (
              <button
                type="button"
                onClick={() => setShowComposerMobile(false)}
                className={`md:hidden px-3 py-2 rounded-xl border text-xs font-bold ${
                  isLight ? "bg-slate-100 border-slate-300 text-slate-700" : "bg-white/10 border-white/15 text-white"
                }`}
              >
                Cancel
              </button>
            )}
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 text-xs font-extrabold flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" /> Save Note
            </button>
          </div>
        </form>

        <div className="relative">
          <Search className="w-4 h-4 absolute left-3.5 top-2.5 md:top-3 opacity-50" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search your notes..."
            className={`w-full pl-10 pr-4 py-2 md:py-2.5 rounded-2xl border text-sm outline-none ${
              isLight ? "bg-white border-slate-200 text-slate-900" : "bg-white/5 border-white/10 text-white"
            }`}
          />
        </div>

        {visible.length === 0 ? (
          <div className={`rounded-2xl md:rounded-3xl border p-8 md:p-10 text-center opacity-70 ${cardBg}`}>
            <StickyNote className="w-9 h-9 md:w-10 md:h-10 mx-auto mb-2 opacity-60" />
            <p className="text-sm font-semibold">No notes yet. Jot down your first note above!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
            {visible.map((note) => {
              const colorObj = NOTE_COLORS.find((c) => c.id === note.color) || NOTE_COLORS[0];
              const style = isLight ? colorObj.clsLight : colorObj.clsDark;
              const isEditing = editingId === note.id;

              return (
                <div key={note.id} className={`rounded-3xl border p-5 flex flex-col justify-between gap-3 ${style}`}>
                  {isEditing ? (
                    <div className="space-y-2.5">
                      <input
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        className="w-full bg-transparent font-extrabold text-base outline-none border-b border-current/20 pb-1"
                        placeholder="Title"
                      />
                      <textarea
                        rows={4}
                        value={editBody}
                        onChange={(e) => setEditBody(e.target.value)}
                        className="w-full bg-transparent text-sm outline-none resize-none"
                        placeholder="Write note..."
                      />
                      <div className="flex items-center justify-between gap-2 pt-1">
                        <div className="flex items-center gap-1">
                          {NOTE_COLORS.map((c) => (
                            <button
                              key={c.id}
                              type="button"
                              onClick={() => setEditColor(c.id)}
                              className={`w-4 h-4 rounded-full border ${isLight ? c.clsLight : c.clsDark} ${
                                editColor === c.id ? (isLight ? "scale-125 border-slate-900" : "scale-125 border-white") : "opacity-60"
                              }`}
                            />
                          ))}
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className={`p-1.5 rounded-lg ${isLight ? "bg-black/10" : "bg-white/10"}`}
                            aria-label="Cancel edit"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => saveEdit(note)}
                            className="px-3 py-1 rounded-lg bg-emerald-600 text-white text-xs font-extrabold"
                          >
                            Save
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex-1">
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <h4 className="font-extrabold text-base">{note.title}</h4>
                          <div className="flex items-center gap-0.5 shrink-0">
                            <button
                              onClick={() => startEdit(note)}
                              className={`p-1.5 rounded-lg ${isLight ? "hover:bg-black/10" : "hover:bg-black/20"} opacity-75 hover:opacity-100`}
                              title="Edit note"
                              aria-label="Edit note"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => togglePin(note)}
                              className={`p-1.5 rounded-lg ${isLight ? "hover:bg-black/10" : "hover:bg-black/20"} ${
                                note.pinned ? (isLight ? "text-amber-700" : "text-amber-300") : "opacity-55"
                              }`}
                              title="Pin note"
                            >
                              <Pin className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => removeNote(note)}
                              className={`p-1.5 rounded-lg ${isLight ? "hover:bg-black/10" : "hover:bg-black/20"} text-rose-500 opacity-75`}
                              title="Delete note"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                        <p className="text-sm whitespace-pre-wrap opacity-90">{note.body}</p>
                      </div>
                      {onConvertToTask && (
                        <button
                          type="button"
                          onClick={() => onConvertToTask(note)}
                          className={`self-start text-[11px] font-bold px-2.5 py-1 rounded-lg flex items-center gap-1 transition ${
                            isLight ? "bg-black/10 hover:bg-black/15 text-slate-800" : "bg-white/10 hover:bg-white/20 text-white"
                          }`}
                        >
                          <CheckSquare className="w-3 h-3" /> Send to Tasks
                        </button>
                      )}
                    </>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

// =========================================================================
// 4. DAILY DASHBOARD & PRIVACY-SAFE FRIEND XP LEADERBOARD
// =========================================================================
export function DashboardMode({
  user,
  isGuest = false,
  isLight = false,
  tasks = [],
  onNavigate,
  privacyReady = false,
  hideLeaderboard = false,
}) {
  const uid = user?.uid || "guest";
  const habitsKey = `todo_sync_habits_v1_${uid}`;
  const fitnessKey = getFitnessStorageKey(user?.uid);
  const focusKey = `todo_sync_focus_v1_${uid}`;
  const todayKey = getTodayKey();

  const [fit, setFit] = useState(() => readJsonStorage(fitnessKey, {}));
  const [focus, setFocus] = useState(() => readJsonStorage(focusKey, {}));
  const [habitsState, setHabitsState] = useState(() => readJsonStorage(habitsKey, {}));

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      setFit(readJsonStorage(fitnessKey, {}));
      setFocus(readJsonStorage(focusKey, {}));
      setHabitsState(readJsonStorage(habitsKey, {}));
    });
    return () => {
      active = false;
    };
  }, [fitnessKey, focusKey, habitsKey]);

  const [filled, setFilled] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setTimeout(() => setFilled(true), 60));
    return () => cancelAnimationFrame(id);
  }, []);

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

  const activeTasksCount = tasks.filter((t) => !t.completed).length;
  const completedTasksCount = tasks.filter((t) => t.completed).length;
  const totalTasksCount = activeTasksCount + completedTasksCount;
  const tasksPct = totalTasksCount > 0 ? Math.round((completedTasksCount / totalTasksCount) * 100) : 0;

  const lvl = getLevelInfo(fit.xp || 0);
  const xpPct = Math.min(100, Math.round((lvl.currentXp / Math.max(1, lvl.nextLevelXp)) * 100));

  const focusToday = focus.todayDate === todayKey ? focus.todayMins || 0 : 0;
  const focusGoal = 60;
  const focusPct = Math.min(100, Math.round((focusToday / focusGoal) * 100));

  const waterGoal = habitsState.waterGoal || 8;
  const waterToday = habitsState.waterLog?.[todayKey] || 0;
  const waterPct = Math.min(100, Math.round((waterToday / Math.max(1, waterGoal)) * 100));

  const [leaders, setLeaders] = useState([]);
  useEffect(() => {
    let active = true;
    if (!user || isGuest) {
      queueMicrotask(() => {
        if (!active) return;
        setLeaders([
          {
            id: "guest",
            name: "You (Guest)",
            xp: fit.xp || 0,
            level: lvl.level,
            workouts: getLeaderboardWorkouts(fit),
          },
        ]);
      });
      return () => {
        active = false;
      };
    }

    // Privacy guard: NEVER write to public leaderboard before remote hideFromLeaderboard is loaded
    if (privacyReady && !hideLeaderboard) {
      syncFitnessAndLeaderboard(user, false, fit, {
        privacyReady: true,
        hideFromLeaderboard: false,
      }).catch(() => {});
    }

    const unsub = onSnapshot(
      collection(db, "leaderboard"),
      (snap) => {
        const list = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => (b.xp || 0) - (a.xp || 0))
          .slice(0, 10);
        setLeaders(list);
      },
      () => {
        setLeaders([
          {
            id: user.uid,
            name: user.displayName || "You",
            xp: fit.xp || 0,
            level: lvl.level,
            workouts: getLeaderboardWorkouts(fit),
          },
        ]);
      }
    );
    return () => unsub();
  }, [user, isGuest, fit, lvl.level, privacyReady, hideLeaderboard]);

  const [hour] = useState(() => new Date().getHours());
  const greeting = hour < 12 ? "Good Morning" : hour < 17 ? "Good Afternoon" : "Good Evening";

  const cardBg = isLight
    ? "bg-white/95 border-slate-200 text-slate-900 shadow-sm"
    : "bg-slate-900/70 border-white/10 text-white backdrop-blur-md";
  const subText = isLight ? "text-slate-600" : "text-slate-300";

  return (
    <div className="flex-1 h-full overflow-y-auto overscroll-contain px-4 sm:px-6 py-3 sm:py-4 pb-24">
      <style>{`
        @keyframes tsWaveDrift {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        @keyframes tsCardPop {
          0% { opacity: 0; transform: translateY(10px) scale(0.97); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes tsShimmer {
          0% { transform: translateX(-120%); }
          100% { transform: translateX(220%); }
        }
        .ts-wave { animation: tsWaveDrift 5.5s linear infinite; }
        .ts-card-in { animation: tsCardPop 0.42s cubic-bezier(0.22, 1, 0.36, 1) both; }
        .ts-shimmer::after {
          content: "";
          position: absolute;
          inset: 0;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.45), transparent);
          animation: tsShimmer 2.6s ease-in-out infinite;
        }
      `}</style>

      <div className="max-w-6xl mx-auto space-y-4 sm:space-y-6">
        <div className="rounded-3xl p-4 sm:p-7 bg-gradient-to-r from-violet-600 via-indigo-600 to-cyan-500 text-white shadow-xl flex flex-wrap items-center justify-between gap-3 sm:gap-4">
          <div>
            <div className="text-[10px] sm:text-xs font-bold uppercase tracking-wider bg-black/20 px-3 py-1 rounded-full w-fit mb-1.5 sm:mb-2">
              All-In-One Command Center
            </div>
            <h2 className="text-xl sm:text-3xl font-black">
              {greeting}, {user?.displayName?.split(" ")[0] || "Champ"}!
            </h2>
            <p className="text-xs sm:text-sm text-white/85 mt-0.5 sm:mt-1">
              Level {lvl.level} • {fit.xp || 0} Total XP • {activeTasksCount} {activeTasksCount === 1 ? "task" : "tasks"} waiting
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => onNavigate("exercise")}
              className="px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl bg-white text-slate-900 text-xs font-extrabold flex items-center gap-1.5 shadow active:scale-95 transition"
            >
              <Dumbbell className="w-4 h-4" /> Start Workout
            </button>
            <button
              onClick={() => onNavigate("focus")}
              className="px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl bg-black/25 hover:bg-black/35 text-white text-xs font-extrabold flex items-center gap-1.5 active:scale-95 transition"
            >
              <Target className="w-4 h-4" /> Start Focus
            </button>
          </div>
        </div>

        {/* 4 Compact Animated Bento Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div
            role="button"
            tabIndex={0}
            onClick={() => onNavigate("myDay")}
            onKeyDown={(e) => e.key === "Enter" && onNavigate("myDay")}
            style={{ animationDelay: "0ms" }}
            className={`ts-card-in relative overflow-hidden cursor-pointer text-left rounded-2xl border p-3.5 sm:p-5 min-h-[126px] sm:min-h-[140px] flex flex-col justify-between active:scale-[0.96] sm:hover:scale-[1.02] transition-transform duration-200 ${cardBg}`}
          >
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-sky-500/25 via-sky-400/10 to-transparent transition-all duration-1000 ease-out"
              style={{ height: filled ? `${Math.max(12, tasksPct)}%` : "0%" }}
            />
            <div className="relative z-10 flex items-center justify-between gap-2">
              <span className={`text-[11px] sm:text-xs font-extrabold uppercase tracking-wider ${subText}`}>Tasks</span>
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-sky-500/20 flex items-center justify-center">
                <Sun className="w-4 h-4 text-sky-500" />
              </div>
            </div>
            <div className="relative z-10 mt-2">
              <div className="flex items-baseline justify-between gap-1">
                <div className={`text-2xl sm:text-3xl font-black leading-none ${isLight ? "text-sky-700" : "text-sky-400"}`}>
                  {activeTasksCount}
                </div>
                <span className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded-full ${isLight ? "bg-sky-100 text-sky-800" : "bg-sky-500/20 text-sky-300"}`}>
                  {tasksPct}%
                </span>
              </div>
              <div className={`text-[11px] sm:text-xs mt-1 ${subText}`}>{completedTasksCount} completed</div>
              <div className={`relative w-full h-1.5 rounded-full overflow-hidden mt-2 ${isLight ? "bg-slate-200" : "bg-white/10"}`}>
                <div
                  className="ts-shimmer relative h-full rounded-full bg-gradient-to-r from-sky-500 to-cyan-400 transition-all duration-1000 ease-out"
                  style={{ width: filled ? `${Math.max(6, tasksPct)}%` : "0%" }}
                />
              </div>
            </div>
          </div>

          <div
            role="button"
            tabIndex={0}
            onClick={() => onNavigate("exercise")}
            onKeyDown={(e) => e.key === "Enter" && onNavigate("exercise")}
            style={{ animationDelay: "70ms" }}
            className={`ts-card-in relative overflow-hidden cursor-pointer text-left rounded-2xl border p-3.5 sm:p-5 min-h-[126px] sm:min-h-[140px] flex flex-col justify-between active:scale-[0.96] sm:hover:scale-[1.02] transition-transform duration-200 ${cardBg}`}
          >
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-emerald-500/25 via-emerald-400/10 to-transparent transition-all duration-1000 ease-out"
              style={{ height: filled ? `${Math.max(12, xpPct)}%` : "0%" }}
            />
            <div className="relative z-10 flex items-center justify-between gap-2">
              <span className={`text-[11px] sm:text-xs font-extrabold uppercase tracking-wider ${subText}`}>Fitness</span>
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-emerald-500/20 flex items-center justify-center">
                <Award className="w-4 h-4 text-emerald-500" />
              </div>
            </div>
            <div className="relative z-10 mt-2">
              <div className="flex items-baseline justify-between gap-1">
                <div className={`text-2xl sm:text-3xl font-black leading-none ${isLight ? "text-emerald-700" : "text-emerald-400"}`}>
                  Lv. {lvl.level}
                </div>
                <span className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded-full ${isLight ? "bg-emerald-100 text-emerald-800" : "bg-emerald-500/20 text-emerald-300"}`}>
                  {xpPct}% XP
                </span>
              </div>
              <div className={`text-[11px] sm:text-xs mt-1 ${subText}`}>
                {getLeaderboardWorkouts(fit)} {getLeaderboardWorkouts(fit) === 1 ? "workout" : "workouts"} • {lvl.currentXp}/{lvl.nextLevelXp}
              </div>
              <div className={`relative w-full h-1.5 rounded-full overflow-hidden mt-2 ${isLight ? "bg-slate-200" : "bg-white/10"}`}>
                <div
                  className="ts-shimmer relative h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-1000 ease-out"
                  style={{ width: filled ? `${Math.max(6, xpPct)}%` : "0%" }}
                />
              </div>
            </div>
          </div>

          <div
            role="button"
            tabIndex={0}
            onClick={() => onNavigate("focus")}
            onKeyDown={(e) => e.key === "Enter" && onNavigate("focus")}
            style={{ animationDelay: "140ms" }}
            className={`ts-card-in relative overflow-hidden cursor-pointer text-left rounded-2xl border p-3.5 sm:p-5 min-h-[126px] sm:min-h-[140px] flex flex-col justify-between active:scale-[0.96] sm:hover:scale-[1.02] transition-transform duration-200 ${cardBg}`}
          >
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-cyan-500/25 via-cyan-400/10 to-transparent transition-all duration-1000 ease-out"
              style={{ height: filled ? `${Math.max(12, focusPct)}%` : "0%" }}
            />
            <div className="relative z-10 flex items-center justify-between gap-2">
              <span className={`text-[11px] sm:text-xs font-extrabold uppercase tracking-wider ${subText}`}>Focus</span>
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-cyan-500/20 flex items-center justify-center">
                <Clock className="w-4 h-4 text-cyan-500" />
              </div>
            </div>
            <div className="relative z-10 mt-2">
              <div className="flex items-baseline justify-between gap-1">
                <div className={`text-2xl sm:text-3xl font-black leading-none ${isLight ? "text-cyan-700" : "text-cyan-400"}`}>
                  {focusToday}m
                </div>
                <span className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded-full ${isLight ? "bg-cyan-100 text-cyan-800" : "bg-cyan-500/20 text-cyan-300"}`}>
                  {focusPct}%
                </span>
              </div>
              <div className={`text-[11px] sm:text-xs mt-1 ${subText}`}>Goal {focusGoal}m • Pomodoro</div>
              <div className={`relative w-full h-1.5 rounded-full overflow-hidden mt-2 ${isLight ? "bg-slate-200" : "bg-white/10"}`}>
                <div
                  className="ts-shimmer relative h-full rounded-full bg-gradient-to-r from-cyan-500 to-blue-400 transition-all duration-1000 ease-out"
                  style={{ width: filled ? `${Math.max(6, focusPct)}%` : "0%" }}
                />
              </div>
            </div>
          </div>

          {/* Water Card — no nested <button> inside <button> */}
          <div
            onClick={() => onNavigate("habits")}
            style={{ animationDelay: "210ms" }}
            className={`ts-card-in relative overflow-hidden cursor-pointer text-left rounded-2xl border p-3.5 sm:p-5 min-h-[126px] sm:min-h-[140px] flex flex-col justify-between active:scale-[0.96] sm:hover:scale-[1.02] transition-transform duration-200 ${cardBg}`}
          >
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 transition-all duration-1000 ease-out"
              style={{ height: filled ? `${Math.max(16, waterPct)}%` : "0%" }}
            >
              <svg
                viewBox="0 0 240 24"
                preserveAspectRatio="none"
                className="ts-wave w-[200%] h-3 -mt-2.5 text-blue-500/35 fill-current"
              >
                <path d="M0,12 C30,24 60,0 90,12 C120,24 150,0 180,12 C210,24 240,0 240,12 L240,24 L0,24 Z" />
              </svg>
              <div className="w-full h-full bg-gradient-to-t from-blue-600/35 via-blue-500/25 to-blue-400/20" />
            </div>

            <div className="relative z-10 flex items-center justify-between gap-2">
              <span className={`text-[11px] sm:text-xs font-extrabold uppercase tracking-wider ${subText}`}>Water</span>
              <button
                type="button"
                onClick={quickAddWater}
                title="Add 1 glass"
                className={`px-2 py-1 rounded-xl active:scale-90 text-[10px] font-black flex items-center gap-0.5 transition border ${
                  isLight
                    ? "bg-blue-600 hover:bg-blue-700 text-white border-blue-600 shadow-sm"
                    : "bg-blue-500/30 hover:bg-blue-500/45 text-blue-200 border-blue-400/30"
                }`}
              >
                <Droplets className="w-3 h-3" /> +1
              </button>
            </div>
            <div className="relative z-10 mt-2">
              <div className="flex items-baseline justify-between gap-1">
                <div className={`text-2xl sm:text-3xl font-black leading-none ${isLight ? "text-blue-700" : "text-blue-400"}`}>
                  {waterToday}/{waterGoal}
                </div>
                <span className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded-full ${isLight ? "bg-blue-100 text-blue-800" : "bg-blue-500/20 text-blue-300"}`}>
                  {waterPct}%
                </span>
              </div>
              <div className={`text-[11px] sm:text-xs mt-1 ${subText}`}>
                {waterToday >= waterGoal ? "Goal hit! 💧" : "Tap +1 to log"}
              </div>
              <div className={`relative w-full h-1.5 rounded-full overflow-hidden mt-2 ${isLight ? "bg-slate-200" : "bg-white/10"}`}>
                <div
                  className="ts-shimmer relative h-full rounded-full bg-gradient-to-r from-blue-500 to-sky-400 transition-all duration-700 ease-out"
                  style={{ width: filled ? `${Math.max(6, waterPct)}%` : "0%" }}
                />
              </div>
            </div>
          </div>
        </div>

        <div className={`rounded-3xl border p-5 ${cardBg}`}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-extrabold flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-500" /> Friend XP Leaderboard
            </h3>
            <span className={`text-xs hidden sm:inline ${subText}`}>Earn XP from Workouts, Focus & Calisthenics</span>
          </div>
          <div className="space-y-2.5">
            {leaders.map((p, i) => (
              <div
                key={p.id}
                className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 ${
                  p.id === user?.uid
                    ? isLight
                      ? "bg-violet-50 border-violet-300"
                      : "bg-violet-500/20 border-violet-400/50"
                    : isLight
                    ? "bg-slate-50 border-slate-200"
                    : "bg-white/5 border-white/10"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-8 h-8 rounded-full font-black flex items-center justify-center text-sm ${
                      isLight ? "bg-amber-100 text-amber-800" : "bg-amber-500/20 text-amber-300"
                    }`}
                  >
                    #{i + 1}
                  </div>
                  <div>
                    <div className="font-bold text-sm">{p.name}</div>
                    <div className={`text-[11px] ${subText}`}>
                      Level {p.level || 1} • {getLeaderboardWorkouts(p)} {getLeaderboardWorkouts(p) === 1 ? "workout" : "workouts"}
                    </div>
                  </div>
                </div>
                <div className={`font-black text-base ${isLight ? "text-emerald-700" : "text-emerald-400"}`}>
                  {p.xp || 0} XP
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
