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
  Flame,
  Droplets,
  Plus,
  Trash2,
  Pin,
  Search,
  Trophy,
  Check,
  Sparkles,
  Clock,
  LayoutDashboard,
  StickyNote,
  Target,
  ChevronRight,
  Award,
  CalendarDays,
  Dumbbell,
  Sun,
} from "lucide-react";

function getTodayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;
}

function getLast28Days() {
  const arr = [];
  const now = new Date();
  for (let i = 27; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    arr.push(
      `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
        d.getDate()
      ).padStart(2, "0")}`
    );
  }
  return arr;
}

function getLevelFromXp(xp = 0) {
  let level = 1;
  let rem = xp;
  let need = 150;
  while (rem >= need) {
    rem -= need;
    level += 1;
    need = 150 + (level - 1) * 75;
  }
  return { level, currentXp: Math.floor(rem), nextXp: need };
}

// =========================================================================
// 1. FOCUS POMODORO TIMER + OFFLINE AMBIENT SOUNDS (RAIN / BROWN / LO-FI)
// =========================================================================
const FOCUS_PRESETS = [
  { id: "pomo", label: "Pomodoro", work: 25, brk: 5 },
  { id: "deep", label: "Deep Study", work: 50, brk: 10 },
  { id: "sprint", label: "Quick Sprint", work: 15, brk: 3 },
];

export function FocusMode({ user, isLight = false, tasks = [], notifyExternal, playAlarmSound }) {
  const focusKey = `todo_sync_focus_v1_${user?.uid || "guest"}`;
  const fitnessKey = `todo_sync_fitness_v5_${user?.uid || "guest"}`;

  const [preset, setPreset] = useState(FOCUS_PRESETS[0]);
  const [customMin, setCustomMin] = useState(30);
  const [mode, setMode] = useState("work"); // "work" | "break"
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [totalSeconds, setTotalSeconds] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [linkedTaskId, setLinkedTaskId] = useState("");

  // Offline Web Audio Ambient Sound Engine
  const [soundType, setSoundType] = useState("off"); // off | rain | brown | drone
  const [volume, setVolume] = useState(0.25);
  const audioCtxRef = useRef(null);
  const gainNodeRef = useRef(null);

  const [focusLog, setFocusLog] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(focusKey) || '{"todayDate":"","todayMins":0,"sessions":0}');
    } catch {
      return { todayDate: getTodayKey(), todayMins: 0, sessions: 0 };
    }
  });

  useEffect(() => {
    const today = getTodayKey();
    if (focusLog.todayDate !== today) {
      const reset = { todayDate: today, todayMins: 0, sessions: focusLog.sessions || 0 };
      setFocusLog(reset);
      localStorage.setItem(focusKey, JSON.stringify(reset));
    }
  }, []);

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
      gain.gain.value = volume * 0.4;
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

  // Timer Loop
  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(t);
          setRunning(false);
          if (typeof playAlarmSound === "function") playAlarmSound();
          if (mode === "work") {
            const mins = Math.round(totalSeconds / 60);
            const nextLog = {
              todayDate: getTodayKey(),
              todayMins: (focusLog.todayMins || 0) + mins,
              sessions: (focusLog.sessions || 0) + 1,
            };
            setFocusLog(nextLog);
            localStorage.setItem(focusKey, JSON.stringify(nextLog));

            try {
              const fit = JSON.parse(localStorage.getItem(fitnessKey) || "{}");
              fit.xp = (fit.xp || 0) + 25;
              localStorage.setItem(fitnessKey, JSON.stringify(fit));
            } catch {}

            if (typeof notifyExternal === "function") {
              notifyExternal("Focus Session Done! 🎯", `Great job! +25 XP earned. Take a ${preset.brk}m break.`);
            }
            setMode("break");
            setSecondsLeft(preset.brk * 60);
            setTotalSeconds(preset.brk * 60);
          } else {
            if (typeof notifyExternal === "function") {
              notifyExternal("Break Over! ⚡", "Ready for your next study session?");
            }
            setMode("work");
            setSecondsLeft(preset.work * 60);
            setTotalSeconds(preset.work * 60);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [running, mode, totalSeconds, focusLog, preset]);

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

  const cardBg = isLight
    ? "bg-white/90 border-slate-200 text-slate-900 shadow-sm"
    : "bg-slate-900/70 border-white/10 text-white backdrop-blur-md";
  const subText = isLight ? "text-slate-600" : "text-slate-300";

  return (
    <div className="flex-1 h-full overflow-y-auto overscroll-contain px-4 sm:px-6 py-3 sm:py-4 pb-24">
      <div className="max-w-4xl mx-auto space-y-4 sm:space-y-5">
        {/* Top Stats — 3 compact boxes on mobile, full cards on laptop */}
        <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
          <div className={`rounded-2xl border p-3 sm:p-4 ${cardBg}`}>
            <div className={`text-[10px] sm:text-xs font-bold uppercase ${subText}`}>Focused</div>
            <div className="text-xl sm:text-3xl font-black text-cyan-400 mt-1">{focusLog.todayMins || 0}m</div>
          </div>
          <div className={`rounded-2xl border p-3 sm:p-4 ${cardBg}`}>
            <div className={`text-[10px] sm:text-xs font-bold uppercase ${subText}`}>Sessions</div>
            <div className="text-xl sm:text-3xl font-black text-emerald-400 mt-1">{focusLog.sessions || 0}</div>
          </div>
          <div className={`rounded-2xl border p-3 sm:p-4 ${cardBg}`}>
            <div className={`text-[10px] sm:text-xs font-bold uppercase ${subText}`}>Reward</div>
            <div className="text-xl sm:text-3xl font-black text-violet-400 mt-1">+25 XP</div>
          </div>
        </div>

        {/* Main Timer Card */}
        <div className={`rounded-3xl border p-6 sm:p-8 flex flex-col items-center text-center ${cardBg}`}>
          <div className="flex flex-wrap items-center justify-center gap-2 mb-6">
            {FOCUS_PRESETS.map((p) => (
              <button
                key={p.id}
                onClick={() => selectPreset(p)}
                className={`px-4 py-1.5 rounded-full text-xs font-extrabold transition ${
                  preset.id === p.id && totalSeconds === p.work * 60
                    ? "bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow"
                    : "bg-white/10 hover:bg-white/20"
                }`}
              >
                {p.label} ({p.work}/{p.brk})
              </button>
            ))}
            <div className="flex items-center gap-1 bg-white/10 px-2 py-1 rounded-full">
              <input
                type="number"
                min="1"
                max="180"
                value={customMin}
                onChange={(e) => setCustomMin(e.target.value)}
                className="w-12 bg-transparent text-xs font-bold text-center outline-none"
              />
              <button onClick={applyCustom} className="text-[11px] font-extrabold text-cyan-400 pr-1.5">
                Set min
              </button>
            </div>
          </div>

          <span
            className={`px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider mb-4 ${
              mode === "work" ? "bg-emerald-500/20 text-emerald-300" : "bg-amber-500/20 text-amber-300"
            }`}
          >
            {mode === "work" ? "Deep Focus Mode" : "Recharge Break"}
          </span>

          <div className="relative w-56 h-56 flex items-center justify-center my-2">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="45" stroke="currentColor" strokeOpacity="0.12" strokeWidth="6" fill="none" />
              <circle
                cx="50"
                cy="50"
                r="45"
                stroke={mode === "work" ? "#22d3ee" : "#fbbf24"}
                strokeWidth="6"
                strokeLinecap="round"
                fill="none"
                strokeDasharray="283"
                strokeDashoffset={dashOffset}
                className="transition-all duration-700"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <div className="text-5xl font-black tabular-nums tracking-tight">
                {minsStr}:{secsStr}
              </div>
              <div className={`text-xs mt-1 ${subText}`}>{running ? "Stay focused..." : "Paused"}</div>
            </div>
          </div>

          <select
            value={linkedTaskId}
            onChange={(e) => setLinkedTaskId(e.target.value)}
            className={`mt-4 w-full max-w-sm px-4 py-2.5 rounded-xl border text-xs font-semibold outline-none ${
              isLight ? "bg-slate-100 border-slate-300" : "bg-white/10 border-white/15"
            }`}
          >
            <option value="" className="text-slate-900">Link a task (optional)...</option>
            {tasks
              .filter((t) => !t.completed)
              .map((t) => (
                <option key={t.id} value={t.id} className="text-slate-900">
                  🎯 {t.title}
                </option>
              ))}
          </select>

          <div className="flex items-center gap-3 mt-6 w-full max-w-sm">
            <button
              onClick={() => setRunning((r) => !r)}
              className="flex-1 py-3.5 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-extrabold flex items-center justify-center gap-2 shadow-lg hover:opacity-95 transition"
            >
              {running ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 fill-current" />}
              {running ? "Pause" : "Start Focus"}
            </button>
            <button
              onClick={() => {
                setRunning(false);
                setSecondsLeft(totalSeconds);
              }}
              className="p-3.5 rounded-2xl bg-white/10 hover:bg-white/20 transition"
              title="Reset"
            >
              <RotateCcw className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Offline Ambient Sound Mixer */}
        <div className={`rounded-3xl border p-5 ${cardBg}`}>
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
            <div className="flex items-center gap-2 font-extrabold text-sm">
              {soundType === "off" ? <VolumeX className="w-4 h-4 opacity-60" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
              Offline Ambient Focus Sounds
            </div>
            <input
              type="range"
              min="0.05"
              max="1"
              step="0.05"
              value={volume}
              onChange={(e) => setVolume(Number(e.target.value))}
              className="w-28 accent-cyan-400"
            />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {[
              { id: "off", label: "🔇 Mute" },
              { id: "rain", label: "🌧️ Soft Rain" },
              { id: "brown", label: "🌊 Brown Noise" },
              { id: "drone", label: "🎧 Deep Hum" },
            ].map((s) => (
              <button
                key={s.id}
                onClick={() => setSoundType(s.id)}
                className={`py-2.5 rounded-xl text-xs font-extrabold border transition ${
                  soundType === s.id
                    ? "bg-emerald-500/20 border-emerald-400 text-emerald-300"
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
// 2. DAILY HABIT & WATER TRACKER + 28-DAY HEATMAP
// =========================================================================
const DEFAULT_HABITS = [
  { id: "h1", name: "Read 20 minutes", emoji: "📖", dates: [] },
  { id: "h2", name: "No Junk Food", emoji: "🥗", dates: [] },
  { id: "h3", name: "Sleep 8 Hours", emoji: "😴", dates: [] },
  { id: "h4", name: "Revise Class Notes", emoji: "📝", dates: [] },
];

export function HabitsMode({ user, isLight = false }) {
  const habitsKey = `todo_sync_habits_v1_${user?.uid || "guest"}`;
  const todayKey = getTodayKey();

  const [data, setData] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(habitsKey) || "null");
      if (saved) return saved;
    } catch {}
    return {
      waterGoal: 8,
      waterLog: {},
      habits: DEFAULT_HABITS,
    };
  });

  const [newHabit, setNewHabit] = useState("");
  const [newEmoji, setNewEmoji] = useState("⭐");

  useEffect(() => {
    try {
      localStorage.setItem(habitsKey, JSON.stringify(data));
    } catch {}
  }, [data, habitsKey]);

  const waterToday = data.waterLog?.[todayKey] || 0;
  const waterPct = Math.min(100, Math.round((waterToday / Math.max(1, data.waterGoal)) * 100));

  const adjustWater = (delta) => {
    setData((prev) => ({
      ...prev,
      waterLog: {
        ...(prev.waterLog || {}),
        [todayKey]: Math.max(0, (prev.waterLog?.[todayKey] || 0) + delta),
      },
    }));
  };

  const toggleHabitToday = (id) => {
    setData((prev) => ({
      ...prev,
      habits: prev.habits.map((h) => {
        if (h.id !== id) return h;
        const done = h.dates.includes(todayKey);
        return {
          ...h,
          dates: done ? h.dates.filter((d) => d !== todayKey) : [...h.dates, todayKey],
        };
      }),
    }));
  };

  const addHabit = (e) => {
    e.preventDefault();
    if (!newHabit.trim()) return;
    setData((prev) => ({
      ...prev,
      habits: [
        ...prev.habits,
        { id: `h-${Date.now()}`, name: newHabit.trim(), emoji: newEmoji, dates: [] },
      ],
    }));
    setNewHabit("");
  };

  const deleteHabit = (id) => {
    setData((prev) => ({ ...prev, habits: prev.habits.filter((h) => h.id !== id) }));
  };

  const last28 = getLast28Days();
  const cardBg = isLight
    ? "bg-white/90 border-slate-200 text-slate-900 shadow-sm"
    : "bg-slate-900/70 border-white/10 text-white backdrop-blur-md";
  const subText = isLight ? "text-slate-600" : "text-slate-300";

  return (
    <div className="flex-1 h-full overflow-y-auto overscroll-contain px-4 sm:px-6 py-4 pb-24">
      <div className="max-w-5xl mx-auto space-y-5">
        <div className="rounded-3xl p-6 bg-gradient-to-r from-sky-600 via-cyan-600 to-teal-500 text-white shadow-xl">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider bg-black/20 px-3 py-1 rounded-full w-fit mb-2">
                <Droplets className="w-3.5 h-3.5" /> Daily Hydration
              </div>
              <h2 className="text-3xl font-black">
                {waterToday} / {data.waterGoal} Glasses
              </h2>
              <p className="text-xs text-white/85 mt-0.5">
                {waterToday >= data.waterGoal ? "Hydration goal crushed today! 💧" : "Stay hydrated while studying & working out"}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => adjustWater(-1)}
                className="px-4 py-2.5 rounded-xl bg-black/25 hover:bg-black/40 font-black text-lg"
              >
                −
              </button>
              <button
                onClick={() => adjustWater(1)}
                className="px-5 py-2.5 rounded-xl bg-white text-slate-900 font-extrabold text-sm shadow hover:opacity-95 transition"
              >
                +1 Glass 💧
              </button>
            </div>
          </div>
          <div className="w-full h-3 rounded-full bg-black/25 overflow-hidden mt-4">
            <div className="h-full bg-white transition-all duration-300" style={{ width: `${waterPct}%` }} />
          </div>
        </div>

        <div className={`rounded-3xl border p-5 ${cardBg}`}>
          <h3 className="text-base font-extrabold mb-3">Today's Daily Habits</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
            {data.habits.map((h) => {
              const done = h.dates.includes(todayKey);
              return (
                <div
                  key={h.id}
                  className={`p-4 rounded-2xl border flex items-center justify-between gap-3 transition ${
                    done
                      ? "bg-emerald-500/20 border-emerald-400/50"
                      : isLight
                      ? "bg-slate-50 border-slate-200"
                      : "bg-white/5 border-white/10"
                  }`}
                >
                  <button onClick={() => toggleHabitToday(h.id)} className="flex items-center gap-3 flex-1 text-left">
                    <div
                      className={`w-7 h-7 rounded-xl border-2 flex items-center justify-center shrink-0 transition ${
                        done ? "bg-emerald-500 border-emerald-400 text-white" : "border-white/30"
                      }`}
                    >
                      {done && <Check className="w-4 h-4 stroke-[3]" />}
                    </div>
                    <div>
                      <div className="font-bold text-sm">
                        {h.emoji} {h.name}
                      </div>
                      <div className={`text-[11px] ${subText}`}>{h.dates.length} total days</div>
                    </div>
                  </button>
                  <button onClick={() => deleteHabit(h.id)} className="p-1.5 rounded-lg hover:bg-rose-500/20 text-rose-400 opacity-70">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>

          <form onSubmit={addHabit} className="flex flex-wrap gap-2">
            <select
              value={newEmoji}
              onChange={(e) => setNewEmoji(e.target.value)}
              className={`px-3 py-2 rounded-xl border text-sm outline-none ${
                isLight ? "bg-slate-100 border-slate-300" : "bg-white/10 border-white/15"
              }`}
            >
              {["⭐", "📖", "💧", "🧘", "💻", "🏃", "🥗", "😴", "🎯"].map((em) => (
                <option key={em} value={em} className="text-slate-900">
                  {em}
                </option>
              ))}
            </select>
            <input
              value={newHabit}
              onChange={(e) => setNewHabit(e.target.value)}
              placeholder="Add new daily habit (e.g., Practice 10 Math problems)"
              className={`flex-1 min-w-[180px] px-4 py-2 rounded-xl border text-sm outline-none ${
                isLight ? "bg-slate-100 border-slate-300" : "bg-white/10 border-white/15"
              }`}
            />
            <button type="submit" className="px-4 py-2 rounded-xl bg-emerald-500 text-slate-950 font-extrabold text-xs flex items-center gap-1">
              <Plus className="w-4 h-4" /> Add Habit
            </button>
          </form>
        </div>

        <div className={`rounded-3xl border p-5 ${cardBg}`}>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-extrabold uppercase tracking-wider">28-Day Consistency Heatmap</h3>
            <span className={`text-xs ${subText}`}>Darker green = more habits done</span>
          </div>
          <div className="grid grid-cols-7 sm:grid-cols-14 gap-2">
            {last28.map((dKey) => {
              const count = data.habits.filter((h) => h.dates.includes(dKey)).length;
              const ratio = data.habits.length ? count / data.habits.length : 0;
              const shade =
                count === 0
                  ? isLight
                    ? "bg-slate-200"
                    : "bg-white/10"
                  : ratio < 0.4
                  ? "bg-emerald-500/35"
                  : ratio < 0.8
                  ? "bg-emerald-500/65"
                  : "bg-emerald-400 shadow shadow-emerald-400/40";
              return (
                <div
                  key={dKey}
                  title={`${dKey}: ${count}/${data.habits.length} habits`}
                  className={`h-8 rounded-lg ${shade} flex items-center justify-center text-[10px] font-bold`}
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
// 3. QUICK STICKY NOTES (BUILT-IN KEEP)
// =========================================================================
const NOTE_COLORS = [
  { id: "violet", cls: "bg-violet-500/15 border-violet-400/30" },
  { id: "amber", cls: "bg-amber-500/15 border-amber-400/30" },
  { id: "emerald", cls: "bg-emerald-500/15 border-emerald-400/30" },
  { id: "rose", cls: "bg-rose-500/15 border-rose-400/30" },
  { id: "cyan", cls: "bg-cyan-500/15 border-cyan-400/30" },
];

export function NotesMode({ user, isGuest = false, isLight = false }) {
  const notesKey = `todo_sync_notes_v1_${user?.uid || "guest"}`;
  const [notes, setNotes] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(notesKey) || "[]");
    } catch {
      return [];
    }
  });
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [color, setColor] = useState("amber");
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (!user || isGuest) return;
    const q = query(collection(db, "notes"), where("userId", "==", user.uid));
    const unsub = onSnapshot(
      q,
      (snap) => {
        setNotes(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      },
      () => {}
    );
    return () => unsub();
  }, [user, isGuest]);

  const saveLocal = (next) => {
    setNotes(next);
    try {
      localStorage.setItem(notesKey, JSON.stringify(next));
    } catch {}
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
        return;
      } catch {}
    }
    saveLocal([{ ...payload, id: `n-${Date.now()}` }, ...notes]);
    setTitle("");
    setBody("");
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
    ? "bg-white/90 border-slate-200 text-slate-900 shadow-sm"
    : "bg-slate-900/70 border-white/10 text-white backdrop-blur-md";

  return (
    <div className="flex-1 h-full overflow-y-auto overscroll-contain px-4 sm:px-6 py-4 pb-24">
      <div className="max-w-5xl mx-auto space-y-5">
        <form onSubmit={addNote} className={`rounded-3xl border p-5 space-y-3 ${cardBg}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Note title (e.g., Physics Formulas, Ideas...)"
              className="flex-1 bg-transparent font-extrabold text-base outline-none"
            />
            <div className="flex items-center gap-1.5">
              {NOTE_COLORS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setColor(c.id)}
                  className={`w-5 h-5 rounded-full border-2 ${c.cls} ${
                    color === c.id ? "scale-125 border-white" : "opacity-65"
                  }`}
                />
              ))}
            </div>
          </div>
          <textarea
            rows={3}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Write anything — formulas, checklists, quick reminders..."
            className="w-full bg-transparent text-sm outline-none resize-none opacity-90"
          />
          <div className="flex justify-end">
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 text-xs font-extrabold flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" /> Save Note
            </button>
          </div>
        </form>

        <div className="relative">
          <Search className="w-4 h-4 absolute left-3.5 top-3 opacity-50" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search your notes..."
            className={`w-full pl-10 pr-4 py-2.5 rounded-2xl border text-sm outline-none ${
              isLight ? "bg-white border-slate-200" : "bg-white/5 border-white/10"
            }`}
          />
        </div>

        {visible.length === 0 ? (
          <div className={`rounded-3xl border p-10 text-center opacity-70 ${cardBg}`}>
            <StickyNote className="w-10 h-10 mx-auto mb-2 opacity-60" />
            <p className="text-sm font-semibold">No notes yet. Jot down your first note above!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {visible.map((note) => {
              const style = NOTE_COLORS.find((c) => c.id === note.color)?.cls || NOTE_COLORS[0].cls;
              return (
                <div key={note.id} className={`rounded-3xl border p-5 flex flex-col justify-between gap-3 ${style}`}>
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <h4 className="font-extrabold text-base">{note.title}</h4>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={() => togglePin(note)}
                          className={`p-1.5 rounded-lg hover:bg-black/20 ${note.pinned ? "text-amber-300" : "opacity-55"}`}
                          title="Pin note"
                        >
                          <Pin className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => removeNote(note)}
                          className="p-1.5 rounded-lg hover:bg-black/20 text-rose-400 opacity-75"
                          title="Delete note"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <p className="text-sm whitespace-pre-wrap opacity-90">{note.body}</p>
                  </div>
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
// 4. DAILY DASHBOARD & FRIEND XP LEADERBOARD
// =========================================================================
export function DashboardMode({ user, isGuest = false, isLight = false, tasks = [], onNavigate }) {
  const uid = user?.uid || "guest";
  const habitsKey = `todo_sync_habits_v1_${uid}`;
  const todayKey = getTodayKey();

  const fit = (() => {
    try {
      return JSON.parse(localStorage.getItem(`todo_sync_fitness_v5_${uid}`) || "{}");
    } catch {
      return {};
    }
  })();
  const focus = (() => {
    try {
      return JSON.parse(localStorage.getItem(`todo_sync_focus_v1_${uid}`) || "{}");
    } catch {
      return {};
    }
  })();

  const [habitsState, setHabitsState] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(habitsKey) || "{}") || {};
    } catch {
      return {};
    }
  });

  // Trigger smooth fill-up animations right after mount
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
          ...(prev.waterLog || {}),
          [todayKey]: (prev.waterLog?.[todayKey] || 0) + 1,
        },
      };
      try {
        localStorage.setItem(habitsKey, JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const activeTasksCount = tasks.filter((t) => !t.completed).length;
  const completedTasksCount = tasks.filter((t) => t.completed).length;
  const totalTasksCount = activeTasksCount + completedTasksCount;
  const tasksPct = totalTasksCount > 0 ? Math.round((completedTasksCount / totalTasksCount) * 100) : 0;

  const lvl = getLevelFromXp(fit.xp || 0);
  const xpPct = Math.min(100, Math.round((lvl.currentXp / Math.max(1, lvl.nextXp)) * 100));

  const focusToday = focus.todayDate === todayKey ? focus.todayMins || 0 : 0;
  const focusGoal = 60;
  const focusPct = Math.min(100, Math.round((focusToday / focusGoal) * 100));

  const waterGoal = habitsState.waterGoal || 8;
  const waterToday = habitsState.waterLog?.[todayKey] || 0;
  const waterPct = Math.min(100, Math.round((waterToday / Math.max(1, waterGoal)) * 100));

  // Live Friend Leaderboard (respects Account "Hide from Leaderboard" privacy toggle)
  const [leaders, setLeaders] = useState([]);
  useEffect(() => {
    if (!user || isGuest) {
      setLeaders([
        {
          id: "guest",
          name: "You (Guest)",
          xp: fit.xp || 0,
          level: lvl.level,
          workouts: fit.totalWorkouts || 0,
        },
      ]);
      return;
    }

    const isHidden = localStorage.getItem("todo_sync_hide_leaderboard") === "true";
    if (!isHidden) {
      setDoc(
        doc(db, "leaderboard", user.uid),
        {
          name: user.displayName || "Player",
          photoURL: user.photoURL || "",
          xp: fit.xp || 0,
          level: lvl.level,
          workouts: fit.totalWorkouts || 0,
          updatedAt: Date.now(),
        },
        { merge: true }
      ).catch(() => {});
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
            workouts: fit.totalWorkouts || 0,
          },
        ]);
      }
    );
    return () => unsub();
  }, [user, isGuest, fit.xp, fit.totalWorkouts]);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good Morning" : hour < 17 ? "Good Afternoon" : "Good Evening";

  const cardBg = isLight
    ? "bg-white/90 border-slate-200 text-slate-900 shadow-sm"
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
        {/* Greeting Hero */}
        <div className="rounded-3xl p-4 sm:p-7 bg-gradient-to-r from-violet-600 via-indigo-600 to-cyan-500 text-white shadow-xl flex flex-wrap items-center justify-between gap-3 sm:gap-4">
          <div>
            <div className="text-[10px] sm:text-xs font-bold uppercase tracking-wider bg-black/20 px-3 py-1 rounded-full w-fit mb-1.5 sm:mb-2">
              All-In-One Command Center
            </div>
            <h2 className="text-xl sm:text-3xl font-black">
              {greeting}, {user?.displayName?.split(" ")[0] || "Champ"}!
            </h2>
            <p className="text-xs sm:text-sm text-white/85 mt-0.5 sm:mt-1">
              Level {lvl.level} • {fit.xp || 0} Total XP • {activeTasksCount} tasks waiting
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

        {/* 4 Compact Animated Bento Cards — 2x2 Compact on Phone, 4-col on Laptop */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {/* 1. TASKS */}
          <div
            role="button"
            tabIndex={0}
            onClick={() => onNavigate("myDay")}
            style={{ animationDelay: "0ms" }}
            className={`ts-card-in relative overflow-hidden cursor-pointer text-left rounded-2xl border p-3.5 sm:p-5 min-h-[126px] sm:min-h-[140px] flex flex-col justify-between active:scale-[0.96] sm:hover:scale-[1.02] transition-transform duration-200 ${cardBg}`}
          >
            {/* Animated Rising Fill */}
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-sky-500/25 via-sky-400/10 to-transparent transition-all duration-1000 ease-out"
              style={{ height: filled ? `${Math.max(12, tasksPct)}%` : "0%" }}
            />
            <div className="relative z-10 flex items-center justify-between gap-2">
              <span className={`text-[11px] sm:text-xs font-extrabold uppercase tracking-wider ${subText}`}>Tasks</span>
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-sky-500/20 flex items-center justify-center">
                <Sun className="w-4 h-4 text-sky-400" />
              </div>
            </div>
            <div className="relative z-10 mt-2">
              <div className="flex items-baseline justify-between gap-1">
                <div className="text-2xl sm:text-3xl font-black text-sky-400 leading-none">{activeTasksCount}</div>
                <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded-full bg-sky-500/20 text-sky-300">
                  {tasksPct}%
                </span>
              </div>
              <div className={`text-[11px] sm:text-xs mt-1 ${subText}`}>{completedTasksCount} completed</div>
              <div className="relative w-full h-1.5 rounded-full bg-white/10 overflow-hidden mt-2">
                <div
                  className="ts-shimmer relative h-full rounded-full bg-gradient-to-r from-sky-500 to-cyan-300 transition-all duration-1000 ease-out"
                  style={{ width: filled ? `${Math.max(6, tasksPct)}%` : "0%" }}
                />
              </div>
            </div>
          </div>

          {/* 2. FITNESS */}
          <div
            role="button"
            tabIndex={0}
            onClick={() => onNavigate("exercise")}
            style={{ animationDelay: "70ms" }}
            className={`ts-card-in relative overflow-hidden cursor-pointer text-left rounded-2xl border p-3.5 sm:p-5 min-h-[126px] sm:min-h-[140px] flex flex-col justify-between active:scale-[0.96] sm:hover:scale-[1.02] transition-transform duration-200 ${cardBg}`}
          >
            {/* Animated Rising XP Fill */}
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-emerald-500/25 via-emerald-400/10 to-transparent transition-all duration-1000 ease-out"
              style={{ height: filled ? `${Math.max(12, xpPct)}%` : "0%" }}
            />
            <div className="relative z-10 flex items-center justify-between gap-2">
              <span className={`text-[11px] sm:text-xs font-extrabold uppercase tracking-wider ${subText}`}>Fitness</span>
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-emerald-500/20 flex items-center justify-center">
                <Award className="w-4 h-4 text-emerald-400" />
              </div>
            </div>
            <div className="relative z-10 mt-2">
              <div className="flex items-baseline justify-between gap-1">
                <div className="text-2xl sm:text-3xl font-black text-emerald-400 leading-none">Lv. {lvl.level}</div>
                <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300">
                  {xpPct}% XP
                </span>
              </div>
              <div className={`text-[11px] sm:text-xs mt-1 ${subText}`}>
                {fit.totalWorkouts || 0} workouts • {lvl.currentXp}/{lvl.nextXp}
              </div>
              <div className="relative w-full h-1.5 rounded-full bg-white/10 overflow-hidden mt-2">
                <div
                  className="ts-shimmer relative h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-300 transition-all duration-1000 ease-out"
                  style={{ width: filled ? `${Math.max(6, xpPct)}%` : "0%" }}
                />
              </div>
            </div>
          </div>

          {/* 3. FOCUS */}
          <div
            role="button"
            tabIndex={0}
            onClick={() => onNavigate("focus")}
            style={{ animationDelay: "140ms" }}
            className={`ts-card-in relative overflow-hidden cursor-pointer text-left rounded-2xl border p-3.5 sm:p-5 min-h-[126px] sm:min-h-[140px] flex flex-col justify-between active:scale-[0.96] sm:hover:scale-[1.02] transition-transform duration-200 ${cardBg}`}
          >
            {/* Animated Rising Focus Fill */}
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-cyan-500/25 via-cyan-400/10 to-transparent transition-all duration-1000 ease-out"
              style={{ height: filled ? `${Math.max(12, focusPct)}%` : "0%" }}
            />
            <div className="relative z-10 flex items-center justify-between gap-2">
              <span className={`text-[11px] sm:text-xs font-extrabold uppercase tracking-wider ${subText}`}>Focus</span>
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-cyan-500/20 flex items-center justify-center">
                <Clock className="w-4 h-4 text-cyan-400" />
              </div>
            </div>
            <div className="relative z-10 mt-2">
              <div className="flex items-baseline justify-between gap-1">
                <div className="text-2xl sm:text-3xl font-black text-cyan-400 leading-none">{focusToday}m</div>
                <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300">
                  {focusPct}%
                </span>
              </div>
              <div className={`text-[11px] sm:text-xs mt-1 ${subText}`}>Goal {focusGoal}m • Pomodoro</div>
              <div className="relative w-full h-1.5 rounded-full bg-white/10 overflow-hidden mt-2">
                <div
                  className="ts-shimmer relative h-full rounded-full bg-gradient-to-r from-cyan-500 to-blue-400 transition-all duration-1000 ease-out"
                  style={{ width: filled ? `${Math.max(6, focusPct)}%` : "0%" }}
                />
              </div>
            </div>
          </div>

          {/* 4. WATER (Animated Moving Wave + Quick +1 Tap) */}
          <div
            role="button"
            tabIndex={0}
            onClick={() => onNavigate("habits")}
            style={{ animationDelay: "210ms" }}
            className={`ts-card-in relative overflow-hidden cursor-pointer text-left rounded-2xl border p-3.5 sm:p-5 min-h-[126px] sm:min-h-[140px] flex flex-col justify-between active:scale-[0.96] sm:hover:scale-[1.02] transition-transform duration-200 ${cardBg}`}
          >
            {/* Animated Rising Liquid Water Wave */}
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
                className="px-2 py-1 rounded-xl bg-blue-500/25 hover:bg-blue-500/40 active:scale-90 text-blue-300 text-[10px] font-black flex items-center gap-0.5 transition"
              >
                <Droplets className="w-3 h-3" /> +1
              </button>
            </div>
            <div className="relative z-10 mt-2">
              <div className="flex items-baseline justify-between gap-1">
                <div className="text-2xl sm:text-3xl font-black text-blue-400 leading-none">
                  {waterToday}/{waterGoal}
                </div>
                <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded-full bg-blue-500/20 text-blue-300">
                  {waterPct}%
                </span>
              </div>
              <div className={`text-[11px] sm:text-xs mt-1 ${subText}`}>
                {waterToday >= waterGoal ? "Goal hit! 💧" : "Tap +1 to log"}
              </div>
              <div className="relative w-full h-1.5 rounded-full bg-white/10 overflow-hidden mt-2">
                <div
                  className="ts-shimmer relative h-full rounded-full bg-gradient-to-r from-blue-500 to-sky-300 transition-all duration-700 ease-out"
                  style={{ width: filled ? `${Math.max(6, waterPct)}%` : "0%" }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Friend XP Leaderboard */}
        <div className={`rounded-3xl border p-5 ${cardBg}`}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-extrabold flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-400" /> Friend XP Leaderboard
            </h3>
            <span className={`text-xs hidden sm:inline ${subText}`}>Earn XP from Workouts & Focus sessions</span>
          </div>
          <div className="space-y-2.5">
            {leaders.map((p, i) => (
              <div
                key={p.id}
                className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 ${
                  p.id === user?.uid
                    ? "bg-violet-500/20 border-violet-400/50"
                    : isLight
                    ? "bg-slate-50 border-slate-200"
                    : "bg-white/5 border-white/10"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-amber-500/20 text-amber-300 font-black flex items-center justify-center text-sm">
                    #{i + 1}
                  </div>
                  <div>
                    <div className="font-bold text-sm">{p.name}</div>
                    <div className={`text-[11px] ${subText}`}>
                      Level {p.level || 1} • {p.workouts || 0} workouts
                    </div>
                  </div>
                </div>
                <div className="font-black text-emerald-400 text-base">{p.xp || 0} XP</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
