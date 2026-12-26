import React, { useState, useEffect, useRef } from "react";
import {
  collection,
  doc,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  where,
  arrayUnion,
  getDocs,
} from "firebase/firestore";
import { db } from "./firebase";
import {
  DIFFICULTIES,
  COVER_THEMES,
  PROGRAMS,
  EXERCISE_LIBRARY,
  STUDIO_CATEGORIES,
  POSE_OPTIONS,
  getProgramExercises,
} from "./exerciseLibrary";
import {
  Dumbbell,
  Plus,
  Play,
  Pause,
  SkipForward,
  Check,
  Flame,
  Trophy,
  ArrowLeft,
  Share2,
  Trash2,
  Clock,
  ChevronRight,
  Award,
  Volume2,
  VolumeX,
  Sparkles,
  CheckCircle2,
  Edit3,
  Search,
  ArrowUp,
  ArrowDown,
  Upload,
  Copy,
  Activity,
  X,
  User,
  Droplets,
  Zap,
  Info,
  ShieldCheck,
  Cloud,
} from "lucide-react";

const RANKS = [
  { minLevel: 1, title: "Rookie" },
  { minLevel: 2, title: "Starter" },
  { minLevel: 4, title: "Mover" },
  { minLevel: 6, title: "Challenger" },
  { minLevel: 8, title: "Athlete" },
  { minLevel: 11, title: "Beast" },
  { minLevel: 15, title: "Legend" },
];

// CDC BMI-for-Age percentile cutoffs [5th, 85th, 95th] for ages 2–19
const YOUTH_BMI_CUTOFFS = {
  male: {
    2: [14.7, 18.2, 19.3], 3: [14.4, 17.4, 18.2], 4: [14.0, 16.9, 17.8],
    5: [13.8, 16.8, 17.9], 6: [13.7, 17.0, 18.4], 7: [13.7, 17.4, 19.2],
    8: [13.8, 18.0, 20.1], 9: [14.0, 18.6, 21.1], 10: [14.2, 19.4, 22.1],
    11: [14.5, 20.2, 23.2], 12: [15.0, 21.0, 24.2], 13: [15.5, 21.8, 25.1],
    14: [16.0, 22.6, 26.0], 15: [16.5, 23.4, 26.8], 16: [17.1, 24.2, 27.5],
    17: [17.7, 24.9, 28.2], 18: [18.2, 25.6, 29.0], 19: [18.7, 26.3, 29.7],
  },
  female: {
    2: [14.4, 18.0, 19.1], 3: [14.0, 17.2, 18.3], 4: [13.7, 16.8, 18.0],
    5: [13.5, 16.8, 18.3], 6: [13.4, 17.1, 18.8], 7: [13.4, 17.6, 19.6],
    8: [13.5, 18.3, 20.7], 9: [13.7, 19.1, 21.8], 10: [14.0, 20.0, 23.0],
    11: [14.4, 20.8, 24.1], 12: [14.8, 21.7, 25.2], 13: [15.3, 22.6, 26.2],
    14: [15.8, 23.3, 27.2], 15: [16.3, 24.0, 28.1], 16: [16.8, 24.7, 28.9],
    17: [17.2, 25.2, 29.6], 18: [17.6, 25.7, 30.3], 19: [17.8, 26.1, 31.0],
  },
};

const ACTIVITY_LEVELS = [
  { id: "sedentary", label: "Sedentary", desc: "Desk / little exercise", factor: 1.2 },
  { id: "light", label: "Light", desc: "1–3 days/wk", factor: 1.375 },
  { id: "moderate", label: "Moderate", desc: "3–5 days/wk", factor: 1.55 },
  { id: "active", label: "Active", desc: "6–7 days/wk", factor: 1.725 },
  { id: "athlete", label: "Athlete", desc: "2x daily / heavy", factor: 1.9 },
];

function getLevelInfo(xp = 0) {
  let level = 1;
  let remaining = xp;
  let needed = 150;
  while (remaining >= needed) {
    remaining -= needed;
    level += 1;
    needed = 150 + (level - 1) * 75;
  }
  const rank =
    [...RANKS].reverse().find((r) => level >= r.minLevel)?.title || "Rookie";
  return {
    level,
    rank,
    currentXp: Math.floor(remaining),
    nextLevelXp: needed,
    pct: Math.min(100, Math.round((remaining / needed) * 100)),
  };
}

function getTodayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;
}

function getWeekDays() {
  const now = new Date();
  const day = now.getDay();
  const diffToMon = day === 0 ? -6 : 1 - day;
  const monday = new Date(now);
  monday.setDate(now.getDate() + diffToMon);
  const labels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  return labels.map((label, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(
      2,
      "0"
    )}-${String(d.getDate()).padStart(2, "0")}`;
    return { label, key, isToday: key === getTodayKey() };
  });
}

function computeStreak(completedDates = []) {
  if (!completedDates.length) return 0;
  const set = new Set(completedDates);
  const d = new Date();
  if (!set.has(getTodayKey())) d.setDate(d.getDate() - 1);
  let streak = 0;
  while (true) {
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(
      2,
      "0"
    )}-${String(d.getDate()).padStart(2, "0")}`;
    if (set.has(key)) {
      streak += 1;
      d.setDate(d.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

function calculateBmiData({
  unit = "metric",
  heightCm,
  heightFt,
  heightIn,
  weight,
  age = "17",
  gender = "male",
  activity = "moderate",
  useAsianCutoffs = true,
}) {
  const w = Number(weight);
  const parsedAge = Math.min(100, Math.max(2, Number(age) || 0));
  let heightM = 0;
  let weightKg = 0;

  if (unit === "metric") {
    heightM = Number(heightCm) / 100;
    weightKg = w;
  } else {
    const inches = Number(heightFt) * 12 + Number(heightIn || 0);
    heightM = inches * 0.0254;
    weightKg = w * 0.45359237;
  }

  if (!heightM || heightM <= 0.5 || !weightKg || weightKg <= 10 || parsedAge < 2) {
    return null;
  }

  const cm = heightM * 100;
  const bmi = Number((weightKg / (heightM * heightM)).toFixed(1));
  const isYouth = parsedAge < 20;
  const safeGender = gender === "female" ? "female" : "male";

  let thresholds;
  if (isYouth) {
    const clampedAge = Math.min(19, Math.max(2, Math.round(parsedAge)));
    thresholds = YOUTH_BMI_CUTOFFS[safeGender][clampedAge];
  } else if (useAsianCutoffs) {
    thresholds = [18.5, 23.0, 25.0];
  } else {
    thresholds = [18.5, 25.0, 30.0];
  }

  const [tUnder, tNormal, tOver] = thresholds;
  const minKg = Number((tUnder * heightM * heightM).toFixed(1));
  const maxKg = Number(((tNormal - 0.1) * heightM * heightM).toFixed(1));
  const formatWeight = (kgVal) =>
    unit === "metric"
      ? `${kgVal.toFixed(1)} kg`
      : `${Math.round(kgVal * 2.20462)} lbs`;

  const markerPct = Math.min(98, Math.max(2, ((bmi - 12) / 28) * 100));

  const bmr = Math.round(
    10 * weightKg + 6.25 * cm - 5 * parsedAge + (safeGender === "male" ? 5 : -161)
  );
  const actObj =
    ACTIVITY_LEVELS.find((a) => a.id === activity) || ACTIVITY_LEVELS[2];
  const tdee = Math.round(bmr * actObj.factor);
  const minSafeCals = safeGender === "male" ? 1500 : 1200;
  const cutCals = Math.max(minSafeCals, tdee - 400);
  const bulkCals = tdee + 300;

  const sexVal = safeGender === "male" ? 1 : 0;
  const rawBf =
    parsedAge < 16
      ? 1.51 * bmi - 0.7 * parsedAge - 3.6 * sexVal + 1.4
      : 1.2 * bmi + 0.23 * parsedAge - 10.8 * sexVal - 5.4;
  const bodyFat = Math.min(60, Math.max(4, rawBf)).toFixed(1);

  const waterLiters = (weightKg * 0.035).toFixed(1);
  const proteinGrams = Math.round(weightKg * (actObj.factor >= 1.55 ? 1.4 : 1.0));

  let weightDeltaText = "You are right inside the healthy weight range.";
  if (weightKg < minKg) {
    weightDeltaText = `About ${formatWeight(minKg - weightKg)} below the healthy range.`;
  } else if (weightKg > maxKg) {
    weightDeltaText = `About ${formatWeight(weightKg - maxKg)} above the healthy range.`;
  }

  let category = "Healthy Weight";
  let percentileText = isYouth ? "5th – 85th percentile" : null;
  let color = "text-emerald-400";
  let badge = "bg-emerald-500/20 text-emerald-300 border-emerald-500/30";
  let advice = "Great balance! Mix Full Body & Abs routines to build strength and stamina.";
  let suggestedProgramId = "preset-full-body";
  let suggestedDiff = "medium";
  let suggestedLabel = "Full Body (Medium)";

  if (bmi < tUnder) {
    category = "Underweight";
    percentileText = isYouth ? "Below 5th percentile" : null;
    color = "text-sky-400";
    badge = "bg-sky-500/20 text-sky-300 border-sky-500/30";
    advice = "Focus on bodyweight strength & lean muscle building with steady nutrition.";
    suggestedProgramId = "preset-upper-body";
    suggestedDiff = "easy";
    suggestedLabel = "Upper Body Strength (Easy)";
  } else if (bmi >= tNormal && bmi < tOver) {
    category = "Overweight";
    percentileText = isYouth ? "85th – 95th percentile" : null;
    color = "text-amber-400";
    badge = "bg-amber-500/20 text-amber-300 border-amber-500/30";
    advice = "Combine fat-burning Cardio & Full Body sessions 4–5 days a week.";
    suggestedProgramId = "preset-cardio";
    suggestedDiff = "easy";
    suggestedLabel = "Cardio & HIIT (Easy Low-Impact)";
  } else if (bmi >= tOver) {
    category = "Obese";
    percentileText = isYouth ? "95th percentile or above" : null;
    color = "text-rose-400";
    badge = "bg-rose-500/20 text-rose-300 border-rose-500/30";
    advice = "Start with joint-friendly Easy Full Body or Warm-Up routines and build consistency.";
    suggestedProgramId = "preset-full-body";
    suggestedDiff = "easy";
    suggestedLabel = "Full Body (Easy Low-Impact)";
  }

  return {
    bmi,
    parsedAge,
    isYouth,
    thresholds,
    category,
    percentileText,
    color,
    badge,
    minHealthyText: formatWeight(minKg),
    maxHealthyText: formatWeight(maxKg),
    weightDeltaText,
    markerPct,
    bmr,
    tdee,
    cutCals,
    bulkCals,
    bodyFat,
    waterLiters,
    proteinGrams,
    advice,
    suggestedProgramId,
    suggestedDiff,
    suggestedLabel,
  };
}

// ---------------- ANIMATED EXERCISE VISUAL ----------------
function ExerciseVisual({ pose = "jumping_jacks", imageUrl = "", size = "md", active = false, floatIdle = false }) {
  const [imgErr, setImgErr] = useState(false);
  const dims =
    size === "lg"
      ? "w-52 h-52 sm:w-60 sm:h-60"
      : size === "xs"
      ? "w-11 h-11 sm:w-14 sm:h-14"
      : size === "sm"
      ? "w-14 h-14"
      : "w-20 h-20";

  if (imageUrl && !imgErr) {
    return (
      <div className={`${dims} rounded-2xl overflow-hidden border border-white/20 bg-black/30 shrink-0 shadow-lg`}>
        <img
          src={imageUrl}
          alt="Exercise"
          onError={() => setImgErr(true)}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  const animStyle = active
    ? pose === "pushups" || pose === "squats" || pose === "burpees" || pose === "jumping_jacks"
      ? { animation: "exBob 1.15s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite" }
      : { animation: "exTilt 1.5s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite" }
    : floatIdle
    ? { animation: "exFloat 3.2s ease-in-out infinite" }
    : undefined;

  const renderFigure = () => {
    switch (pose) {
      case "pushups":
        return (
          <g stroke="currentColor" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <line x1="12" y1="82" x2="108" y2="82" strokeOpacity="0.22" strokeWidth="3" />
            <circle cx="88" cy="46" r="7.5" fill="currentColor" stroke="none" />
            <line x1="80" y1="52" x2="30" y2="68" />
            <line x1="76" y1="55" x2="78" y2="80" />
            <line x1="30" y1="68" x2="20" y2="80" />
          </g>
        );
      case "squats":
        return (
          <g stroke="currentColor" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <line x1="18" y1="96" x2="102" y2="96" strokeOpacity="0.22" strokeWidth="3" />
            <circle cx="58" cy="24" r="7.5" fill="currentColor" stroke="none" />
            <line x1="56" y1="32" x2="48" y2="58" />
            <line x1="54" y1="40" x2="84" y2="42" />
            <polyline points="48,58 74,64 66,94" />
            <polyline points="48,58 40,76 44,94" />
          </g>
        );
      case "lunges":
        return (
          <g stroke="currentColor" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <line x1="14" y1="96" x2="106" y2="96" strokeOpacity="0.22" strokeWidth="3" />
            <circle cx="60" cy="22" r="7.5" fill="currentColor" stroke="none" />
            <line x1="60" y1="30" x2="60" y2="60" />
            <line x1="60" y1="42" x2="46" y2="54" />
            <line x1="60" y1="42" x2="74" y2="54" />
            <polyline points="60,60 84,66 86,94" />
            <polyline points="60,60 40,78 26,94" />
          </g>
        );
      case "plank":
        return (
          <g stroke="currentColor" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <line x1="12" y1="80" x2="108" y2="80" strokeOpacity="0.22" strokeWidth="3" />
            <circle cx="92" cy="54" r="7.5" fill="currentColor" stroke="none" />
            <line x1="84" y1="58" x2="24" y2="66" />
            <polyline points="80,60 80,77 95,77" />
            <line x1="24" y1="66" x2="20" y2="78" />
          </g>
        );
      case "crunches":
        return (
          <g stroke="currentColor" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <line x1="12" y1="86" x2="108" y2="86" strokeOpacity="0.22" strokeWidth="3" />
            <circle cx="34" cy="48" r="7.5" fill="currentColor" stroke="none" />
            <polyline points="40,56 58,80 78,56 92,84" />
            <line x1="44" y1="60" x2="64" y2="48" />
          </g>
        );
      case "back_superman":
        return (
          <g stroke="currentColor" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <line x1="12" y1="86" x2="108" y2="86" strokeOpacity="0.22" strokeWidth="3" />
            <circle cx="84" cy="52" r="7.5" fill="currentColor" stroke="none" />
            <path d="M 18 58 Q 56 86 82 60" />
            <line x1="82" y1="60" x2="104" y2="46" />
          </g>
        );
      case "mountain_climbers":
        return (
          <g stroke="currentColor" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <line x1="12" y1="84" x2="108" y2="84" strokeOpacity="0.22" strokeWidth="3" />
            <circle cx="88" cy="42" r="7.5" fill="currentColor" stroke="none" />
            <line x1="82" y1="48" x2="40" y2="64" />
            <line x1="78" y1="52" x2="82" y2="82" />
            <polyline points="40,64 62,62 56,82" />
            <line x1="40" y1="64" x2="20" y2="82" />
          </g>
        );
      case "burpees":
        return (
          <g stroke="currentColor" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <circle cx="60" cy="24" r="7.5" fill="currentColor" stroke="none" />
            <line x1="60" y1="32" x2="60" y2="64" />
            <line x1="60" y1="40" x2="34" y2="16" />
            <line x1="60" y1="40" x2="86" y2="16" />
            <line x1="60" y1="64" x2="46" y2="96" />
            <line x1="60" y1="64" x2="74" y2="96" />
          </g>
        );
      case "stretch":
        return (
          <g stroke="currentColor" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <line x1="12" y1="86" x2="108" y2="86" strokeOpacity="0.22" strokeWidth="3" />
            <circle cx="86" cy="40" r="7.5" fill="currentColor" stroke="none" />
            <path d="M 20 84 Q 64 86 82 50" />
            <line x1="80" y1="54" x2="82" y2="84" />
          </g>
        );
      default:
        return (
          <g stroke="currentColor" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <circle cx="60" cy="22" r="7.5" fill="currentColor" stroke="none" />
            <line x1="60" y1="30" x2="60" y2="64" />
            <polyline points="28,20 44,38 60,40 76,38 92,20" />
            <line x1="60" y1="64" x2="34" y2="96" />
            <line x1="60" y1="64" x2="86" y2="96" />
          </g>
        );
    }
  };

  return (
    <div
      className={`${dims} rounded-2xl bg-gradient-to-br from-white/15 via-emerald-400/15 to-cyan-400/20 border border-white/20 flex items-center justify-center text-emerald-200 shrink-0 relative overflow-hidden shadow-inner`}
    >
      {active && (
        <div
          className="absolute inset-0 rounded-2xl bg-emerald-400/20 pointer-events-none"
          style={{ animation: "exAuraPulse 2s ease-in-out infinite" }}
        />
      )}
      <svg
        viewBox="0 0 120 110"
        className="w-4/5 h-4/5 relative z-10 drop-shadow-[0_0_8px_rgba(52,211,153,0.45)]"
        style={animStyle}
      >
        {renderFigure()}
      </svg>
    </div>
  );
}

// ---------------- SOUND, VOICE COACH & NOTIFICATIONS ----------------
function playDefaultBeep() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    [587.33, 880, 1174.66].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.15, ctx.currentTime + i * 0.12);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.12 + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.12);
      osc.stop(ctx.currentTime + i * 0.12 + 0.28);
    });
  } catch {}
}

function speakCoach(text, enabled) {
  if (!enabled || typeof window === "undefined" || !("speechSynthesis" in window)) return;
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.rate = 1.05;
    window.speechSynthesis.speak(u);
  } catch {}
}

function sendBrowserAlert(title, body, notifyExternal) {
  if (typeof notifyExternal === "function") {
    notifyExternal(title, body);
    return;
  }
  try {
    if ("Notification" in window && Notification.permission === "granted") {
      new Notification(title, { body });
    }
  } catch {}
}

// ---------------- MAIN COMPONENT ----------------
export default function ExerciseMode({
  user,
  isGuest = false,
  isLight = false,
  notifyExternal,
  playAlarmSound,
}) {
  const storageKey = `todo_sync_fitness_v5_${user?.uid || "guest"}`;
  const customLocalKey = `todo_sync_custom_workouts_v5_${user?.uid || "guest"}`;

  const [page, setPage] = useState("hub");
  const [selectedWorkoutId, setSelectedWorkoutId] = useState(null);
  const [editingWorkoutId, setEditingWorkoutId] = useState(null);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [showBmiModal, setShowBmiModal] = useState(false);
  const [cloudSynced, setCloudSynced] = useState(false);
  const [hubFilled, setHubFilled] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => setTimeout(() => setHubFilled(true), 60));
    return () => cancelAnimationFrame(id);
  }, []);

  const defaultBmiProfile = {
    unit: "metric",
    heightCm: "170",
    heightFt: "5",
    heightIn: "7",
    weight: "65",
    age: "17",
    gender: "male",
    activity: "moderate",
    useAsianCutoffs: true,
  };

  const [stats, setStats] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || "null");
      if (saved) return saved;
    } catch {}
    return {
      xp: 0,
      weeklyGoal: 4,
      difficulty: "medium",
      completedDates: [],
      totalWorkouts: 0,
      bmiProfile: defaultBmiProfile,
    };
  });
  const statsRef = useRef(stats);
  statsRef.current = stats;

  const [editingGoal, setEditingGoal] = useState(false);

  const syncFitnessToCloud = (nextStats) => {
    if (!user || isGuest) return;
    const lvl = getLevelInfo(nextStats.xp);
    const curStreak = computeStreak(nextStats.completedDates);
    setDoc(
      doc(db, "fitnessProfiles", user.uid),
      { ...nextStats, updatedAt: Date.now() },
      { merge: true }
    ).catch(() => {});

    // Respect Account "Hide from Friend XP Leaderboard" privacy toggle
    const isHidden = localStorage.getItem("todo_sync_hide_leaderboard") === "true";
    if (!isHidden) {
      setDoc(
        doc(db, "leaderboard", user.uid),
        {
          uid: user.uid,
          name: user.displayName || "Athlete",
          photoURL: user.photoURL || "",
          xp: nextStats.xp || 0,
          level: lvl.level,
          rank: lvl.rank,
          streak: curStreak,
          totalWorkouts: nextStats.totalWorkouts || 0,
          updatedAt: Date.now(),
        },
        { merge: true }
      ).catch(() => {});
    }
  };

  const updateStats = (updater) => {
    setStats((prev) => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      syncFitnessToCloud(next);
      return next;
    });
  };

  useEffect(() => {
    if (!user || isGuest) {
      setCloudSynced(false);
      return;
    }
    const profileRef = doc(db, "fitnessProfiles", user.uid);
    const unsub = onSnapshot(
      profileRef,
      (snap) => {
        if (snap.exists()) {
          const remote = snap.data();
          setStats((prev) => ({
            ...prev,
            ...remote,
            bmiProfile: {
              ...defaultBmiProfile,
              ...(prev.bmiProfile || {}),
              ...(remote.bmiProfile || {}),
            },
          }));
          setCloudSynced(true);
        } else {
          syncFitnessToCloud(statsRef.current);
          setCloudSynced(true);
        }
      },
      () => setCloudSynced(false)
    );
    return () => unsub();
  }, [user, isGuest]);

  const bmiProfile = { ...defaultBmiProfile, ...(stats.bmiProfile || {}) };
  const bmiResult = calculateBmiData(bmiProfile);

  const updateBmiField = (field, val) => {
    updateStats((prev) => ({
      ...prev,
      bmiProfile: { ...defaultBmiProfile, ...(prev.bmiProfile || {}), [field]: val },
    }));
  };

  const [customWorkouts, setCustomWorkouts] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(customLocalKey) || "[]");
    } catch {
      return [];
    }
  });
  const [joinCode, setJoinCode] = useState("");
  const [joinMsg, setJoinMsg] = useState("");
  const [copiedCode, setCopiedCode] = useState(false);

  const [builderName, setBuilderName] = useState("");
  const [builderTag, setBuilderTag] = useState("Full Body");
  const [builderGradient, setBuilderGradient] = useState(COVER_THEMES[0].cls);
  const [draftExercises, setDraftExercises] = useState([]);
  const [builderTab, setBuilderTab] = useState("library");
  const [libSearch, setLibSearch] = useState("");
  const [libCategory, setLibCategory] = useState("All");
  const [libDiff, setLibDiff] = useState("all");
  const [onlyLowImpact, setOnlyLowImpact] = useState(false);

  const [exName, setExName] = useState("");
  const [exMuscle, setExMuscle] = useState("Full Body");
  const [exMode, setExMode] = useState("reps");
  const [exValue, setExValue] = useState(12);
  const [exSets, setExSets] = useState(3);
  const [exRest, setExRest] = useState(20);
  const [exPose, setExPose] = useState("jumping_jacks");
  const [exTip, setExTip] = useState("");
  const [exImageUrl, setExImageUrl] = useState("");

  const [roundIndex, setRoundIndex] = useState(1);
  const [exIndex, setExIndex] = useState(0);
  const [isRoundBreak, setIsRoundBreak] = useState(false);
  const [phase, setPhase] = useState("work");
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [phaseTotalSeconds, setPhaseTotalSeconds] = useState(30);
  const [isPaused, setIsPaused] = useState(false);
  const [sessionXp, setSessionXp] = useState(0);
  const [leveledUpTo, setLeveledUpTo] = useState(null);
  const timerRef = useRef(null);

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(stats));
    } catch {}
  }, [stats, storageKey]);

  useEffect(() => {
    if (!user || isGuest) {
      try {
        setCustomWorkouts(JSON.parse(localStorage.getItem(customLocalKey) || "[]"));
      } catch {
        setCustomWorkouts([]);
      }
      return;
    }
    const q = query(collection(db, "workouts"), where("members", "array-contains", user.uid));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list = snap.docs
          .map((d) => ({ id: d.id, ...d.data(), isCustom: true }))
          .filter((w) => Array.isArray(w.exercises) && w.exercises.length > 0);
        setCustomWorkouts(list);
      },
      () => {}
    );
    return () => unsub();
  }, [user, isGuest, customLocalKey]);

  const allWorkouts = [...PROGRAMS, ...customWorkouts];
  const activeWorkout = allWorkouts.find((w) => w.id === selectedWorkoutId) || null;
  const activeExercises = getProgramExercises(activeWorkout, stats.difficulty);

  const totalRounds = !activeWorkout
    ? 1
    : activeWorkout.tag === "Warm-Up" || activeWorkout.tag === "Cool-Down"
    ? 1
    : activeWorkout.tieredExercises
    ? DIFFICULTIES[stats.difficulty]?.rounds || 3
    : Math.max(1, ...activeExercises.map((e) => Number(e.sets) || 1));

  const levelInfo = getLevelInfo(stats.xp);
  const streak = computeStreak(stats.completedDates);
  const weekDays = getWeekDays();
  const completedThisWeek = weekDays.filter((d) => stats.completedDates.includes(d.key)).length;
  const weekPct = Math.min(100, Math.round((completedThisWeek / Math.max(1, stats.weeklyGoal || 4)) * 100));
  const streakPct = Math.min(100, Math.round((Math.min(streak, 14) / 14) * 100));

  const triggerChime = () => {
    if (typeof playAlarmSound === "function") playAlarmSound();
    else playDefaultBeep();
  };

  useEffect(() => {
    if (page !== "player" || phase === "done" || isPaused) return;
    const currentEx = activeExercises[exIndex];
    if (!currentEx) return;
    const needsTimer = phase === "rest" || (phase === "work" && currentEx.mode === "seconds");
    if (!needsTimer) return;

    timerRef.current = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 4 && prev > 1) speakCoach(String(prev - 1), voiceEnabled);
        if (prev <= 1) {
          clearInterval(timerRef.current);
          if (phase === "rest") {
            triggerChime();
            sendBrowserAlert("Rest Over! 💪", `Round ${roundIndex}: ${currentEx.name}`, notifyExternal);
            speakCoach(`Go! ${currentEx.name}`, voiceEnabled);
            setIsRoundBreak(false);
            setPhase("work");
            const nextSec = currentEx.mode === "seconds" ? currentEx.value : 0;
            setPhaseTotalSeconds(Math.max(1, nextSec));
            return nextSec;
          } else {
            handleCompleteExercise(true);
            return 0;
          }
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timerRef.current);
  }, [page, phase, isPaused, exIndex, roundIndex, voiceEnabled]);

  const startWorkout = () => {
    if (!activeExercises.length) return;
    setRoundIndex(1);
    setExIndex(0);
    setIsRoundBreak(false);
    setPhase("work");
    setIsPaused(false);
    setSessionXp(0);
    setLeveledUpTo(null);
    const first = activeExercises[0];
    const startSec = first.mode === "seconds" ? first.value : 0;
    setSecondsLeft(startSec);
    setPhaseTotalSeconds(Math.max(1, startSec));
    setPage("player");
    speakCoach(
      `Starting ${activeWorkout.name}, Round 1 of ${totalRounds}. First up: ${first.name}, ${
        first.mode === "seconds" ? `${first.value} seconds` : `${first.value} reps`
      }. Let's go!`,
      voiceEnabled
    );
  };

  const finishWorkoutSession = (earnedXp) => {
    const cfg = DIFFICULTIES[stats.difficulty] || DIFFICULTIES.medium;
    const bonusXp = Math.round(60 * cfg.xpMult);
    const totalEarned = earnedXp + bonusXp;
    const oldLevel = getLevelInfo(stats.xp).level;
    const newXp = stats.xp + totalEarned;
    const newLevel = getLevelInfo(newXp).level;
    const today = getTodayKey();

    setSessionXp(totalEarned);
    if (newLevel > oldLevel) setLeveledUpTo(newLevel);

    updateStats((prev) => ({
      ...prev,
      xp: newXp,
      totalWorkouts: (prev.totalWorkouts || 0) + 1,
      completedDates: prev.completedDates.includes(today)
        ? prev.completedDates
        : [...prev.completedDates, today],
    }));

    triggerChime();
    sendBrowserAlert("Workout Complete! 🏆", `You earned +${totalEarned} XP!`, notifyExternal);
    speakCoach(`Awesome job! All ${totalRounds} rounds complete. You earned ${totalEarned} X P.`, voiceEnabled);
    setPhase("done");
  };

  const handleCompleteExercise = (fromTimer = false) => {
    const currentEx = activeExercises[exIndex];
    if (!currentEx) return;
    const cfg = DIFFICULTIES[stats.difficulty] || DIFFICULTIES.medium;
    const updatedSessionXp = sessionXp + Math.round(15 * cfg.xpMult);
    setSessionXp(updatedSessionXp);

    const hasMoreExInRound = exIndex < activeExercises.length - 1;
    const hasMoreRounds = roundIndex < totalRounds;

    if (hasMoreExInRound) {
      const nextEx = activeExercises[exIndex + 1];
      if (fromTimer) {
        triggerChime();
        sendBrowserAlert("Exercise Done!", `Rest ${currentEx.rest}s • Next: ${nextEx.name}`, notifyExternal);
      }
      setExIndex((i) => i + 1);
      setIsRoundBreak(false);
      setPhase("rest");
      setIsPaused(false);
      setSecondsLeft(currentEx.rest);
      setPhaseTotalSeconds(Math.max(1, currentEx.rest));
      speakCoach(`Rest ${currentEx.rest} seconds. Next up: ${nextEx.name}.`, voiceEnabled);
      return;
    }

    if (hasMoreRounds) {
      const finishedRound = roundIndex;
      const nextRound = roundIndex + 1;
      const roundBreakSec = 45;
      triggerChime();
      sendBrowserAlert(
        `Round ${finishedRound} Complete! 🎉`,
        `45s break before Round ${nextRound}`,
        notifyExternal
      );
      setRoundIndex(nextRound);
      setExIndex(0);
      setIsRoundBreak(true);
      setPhase("rest");
      setIsPaused(false);
      setSecondsLeft(roundBreakSec);
      setPhaseTotalSeconds(roundBreakSec);
      speakCoach(
        `Round ${finishedRound} complete! Take a 45 second break before Round ${nextRound}.`,
        voiceEnabled
      );
      return;
    }

    finishWorkoutSession(updatedSessionXp);
  };

  const skipRest = () => {
    const currentEx = activeExercises[exIndex];
    setIsRoundBreak(false);
    setPhase("work");
    setIsPaused(false);
    const sec = currentEx?.mode === "seconds" ? currentEx.value : 0;
    setSecondsLeft(sec);
    setPhaseTotalSeconds(Math.max(1, sec));
    speakCoach(`Round ${roundIndex}! ${currentEx?.name}. Let's go!`, voiceEnabled);
  };

  const openNewBuilder = () => {
    setEditingWorkoutId(null);
    setBuilderName("");
    setBuilderTag("Full Body");
    setBuilderGradient(COVER_THEMES[0].cls);
    setDraftExercises([]);
    setBuilderTab("library");
    setPage("builder");
  };

  const openEditBuilder = (workout, asCopy = false) => {
    const list = getProgramExercises(workout, stats.difficulty);
    setEditingWorkoutId(asCopy ? null : workout.id);
    setBuilderName(asCopy ? `${workout.name} (${DIFFICULTIES[stats.difficulty].label} Copy)` : workout.name);
    setBuilderTag(workout.tag || "Full Body");
    setBuilderGradient(workout.gradient || COVER_THEMES[0].cls);
    setDraftExercises(list.map((ex, i) => ({ ...ex, id: ex.id || `ed-${Date.now()}-${i}` })));
    setBuilderTab("library");
    setPage("builder");
  };

  const addFromLibrary = (libEx) => {
    setDraftExercises((prev) => [
      ...prev,
      { ...libEx, id: `lib-${Date.now()}-${Math.random().toString(36).slice(2, 6)}` },
    ]);
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setExImageUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const addCustomExerciseToDraft = (e) => {
    e.preventDefault();
    if (!exName.trim()) return;
    setDraftExercises((prev) => [
      ...prev,
      {
        id: `cus-${Date.now()}`,
        name: exName.trim(),
        category: exMuscle,
        muscle: exMuscle,
        difficulty: stats.difficulty,
        mode: exMode,
        value: Math.max(1, Number(exValue) || 12),
        sets: Math.max(1, Number(exSets) || 3),
        rest: Math.max(5, Number(exRest) || 20),
        lowImpact: true,
        pose: exPose,
        imageUrl: exImageUrl.trim(),
        tip: exTip.trim() || "Focus on controlled form and steady breathing.",
      },
    ]);
    setExName("");
    setExTip("");
    setExImageUrl("");
  };

  const moveDraftExercise = (index, dir) => {
    setDraftExercises((prev) => {
      const next = [...prev];
      const target = index + dir;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const updateDraftField = (id, field, delta) => {
    setDraftExercises((prev) =>
      prev.map((ex) => {
        if (ex.id !== id) return ex;
        const min = field === "rest" ? 5 : 1;
        return { ...ex, [field]: Math.max(min, (Number(ex[field]) || 1) + delta) };
      })
    );
  };

  const saveBuilderWorkout = async () => {
    if (!builderName.trim() || draftExercises.length === 0) return;
    const existing = customWorkouts.find((w) => w.id === editingWorkoutId);
    const code = existing?.shareCode || Math.random().toString(36).substring(2, 8).toUpperCase();

    const payload = {
      name: builderName.trim(),
      subtitle: `${draftExercises.length} exercises • Custom routine`,
      tag: builderTag,
      gradient: builderGradient,
      pose: draftExercises[0]?.pose || "jumping_jacks",
      exercises: draftExercises,
      shareCode: code,
      isCustom: true,
      ownerId: existing?.ownerId || user?.uid || "guest",
      members: existing?.members || [user?.uid || "guest"],
      updatedAt: Date.now(),
    };

    if (user && !isGuest) {
      try {
        if (editingWorkoutId && !String(editingWorkoutId).startsWith("local-")) {
          await updateDoc(doc(db, "workouts", editingWorkoutId), payload);
          setSelectedWorkoutId(editingWorkoutId);
        } else {
          const ref = await addDoc(collection(db, "workouts"), { ...payload, createdAt: Date.now() });
          setSelectedWorkoutId(ref.id);
        }
        setPage("detail");
        return;
      } catch {}
    }

    if (editingWorkoutId) {
      const next = customWorkouts.map((w) => (w.id === editingWorkoutId ? { ...payload, id: editingWorkoutId } : w));
      setCustomWorkouts(next);
      localStorage.setItem(customLocalKey, JSON.stringify(next));
      setSelectedWorkoutId(editingWorkoutId);
    } else {
      const localObj = { ...payload, id: `local-${Date.now()}` };
      const next = [...customWorkouts, localObj];
      setCustomWorkouts(next);
      localStorage.setItem(customLocalKey, JSON.stringify(next));
      setSelectedWorkoutId(localObj.id);
    }
    setPage("detail");
  };

  const deleteCustomWorkout = async (workout) => {
    if (user && !isGuest && !String(workout.id).startsWith("local-")) {
      try {
        await deleteDoc(doc(db, "workouts", workout.id));
      } catch {}
    } else {
      const next = customWorkouts.filter((w) => w.id !== workout.id);
      setCustomWorkouts(next);
      localStorage.setItem(customLocalKey, JSON.stringify(next));
    }
    setPage("hub");
    setSelectedWorkoutId(null);
  };

  const handleJoinCode = async (e) => {
    e.preventDefault();
    const code = joinCode.trim().toUpperCase();
    if (!code) return;
    if (!user || isGuest) {
      setJoinMsg("Sign in with Google to join a friend's workout code.");
      return;
    }
    try {
      const q = query(collection(db, "workouts"), where("shareCode", "==", code));
      const snap = await getDocs(q);
      if (snap.empty) {
        setJoinMsg("No workout found with that code.");
        return;
      }
      await updateDoc(doc(db, "workouts", snap.docs[0].id), { members: arrayUnion(user.uid) });
      setJoinCode("");
      setJoinMsg("Joined friend's workout!");
      setTimeout(() => setJoinMsg(""), 2500);
    } catch {
      setJoinMsg("Could not join right now.");
    }
  };

  const copyShareCode = (code) => {
    navigator.clipboard?.writeText(code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const cardBg = isLight
    ? "bg-white/90 border-slate-200 text-slate-900 shadow-sm"
    : "bg-slate-900/70 border-white/10 text-white backdrop-blur-md";
  const subText = isLight ? "text-slate-600" : "text-slate-300";
  const inputCls = isLight
    ? "bg-slate-100 border-slate-300 text-slate-900 placeholder-slate-400"
    : "bg-white/10 border-white/15 text-white placeholder-slate-400";

  const filteredLibrary = EXERCISE_LIBRARY.filter((ex) => {
    const matchCat = libCategory === "All" || ex.category === libCategory;
    const matchDiff = libDiff === "all" || ex.difficulty === libDiff;
    const matchImpact = !onlyLowImpact || ex.lowImpact;
    const matchText =
      !libSearch.trim() ||
      ex.name.toLowerCase().includes(libSearch.toLowerCase()) ||
      ex.category.toLowerCase().includes(libSearch.toLowerCase());
    return matchCat && matchDiff && matchImpact && matchText;
  });

  const animKeyframes = (
    <style>{`
      @keyframes exBob {
        0%, 100% { transform: translateY(0px) scale(1); }
        50% { transform: translateY(-7px) scale(1.05); }
      }
      @keyframes exTilt {
        0%, 100% { transform: rotate(-4deg) scale(1); }
        50% { transform: rotate(4deg) scale(1.04); }
      }
      @keyframes exFloat {
        0%, 100% { transform: translateY(0px); }
        50% { transform: translateY(-3px); }
      }
      @keyframes exAuraPulse {
        0%, 100% { opacity: 0.25; transform: scale(0.95); }
        50% { opacity: 0.65; transform: scale(1.06); }
      }
      @keyframes exCardIn {
        0% { opacity: 0; transform: translateY(10px) scale(0.97); }
        100% { opacity: 1; transform: translateY(0) scale(1); }
      }
      @keyframes exShimmer {
        0% { transform: translateX(-120%); }
        100% { transform: translateX(220%); }
      }
      @keyframes exSheetUp {
        0% { opacity: 0; transform: translateY(24px); }
        100% { opacity: 1; transform: translateY(0); }
      }
      .ex-card-in { animation: exCardIn 0.42s cubic-bezier(0.22, 1, 0.36, 1) both; }
      .ex-sheet-up { animation: exSheetUp 0.28s cubic-bezier(0.22, 1, 0.36, 1) both; }
      .ex-shimmer::after {
        content: "";
        position: absolute;
        inset: 0;
        background: linear-gradient(90deg, transparent, rgba(255,255,255,0.45), transparent);
        animation: exShimmer 2.6s ease-in-out infinite;
      }
    `}</style>
  );

  // FIXED BMI MODAL: z-[120] above mobile bottom nav + sticky header + smooth internal scroll
  const bmiModal = showBmiModal && (
    <div
      onClick={() => setShowBmiModal(false)}
      className="fixed inset-0 z-[120] bg-black/80 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`ex-sheet-up w-full sm:max-w-2xl rounded-t-3xl sm:rounded-3xl border-t sm:border flex flex-col max-h-[88dvh] sm:max-h-[90vh] overflow-hidden shadow-2xl ${
          isLight
            ? "bg-white border-slate-200 text-slate-900"
            : "bg-slate-950/95 border-white/15 text-white"
        }`}
      >
        {/* Sticky Top Header (always reachable to close) */}
        <div
          className={`shrink-0 px-4 sm:px-6 pt-3 pb-3 border-b flex items-start justify-between gap-3 ${
            isLight ? "border-slate-200 bg-white/95" : "border-white/10 bg-slate-950/95"
          }`}
        >
          <div className="min-w-0">
            <div className="w-10 h-1 rounded-full bg-white/25 mx-auto mb-2.5 sm:hidden" />
            <div className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-cyan-400 shrink-0" />
              <h3 className="text-lg sm:text-2xl font-black truncate">Smart BMI & Calories</h3>
            </div>
            <p className={`text-[11px] sm:text-xs mt-0.5 ${subText}`}>
              Age & gender-aware BMI + daily BMR & TDEE targets.
            </p>
          </div>
          <button
            onClick={() => setShowBmiModal(false)}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 active:scale-95 transition shrink-0"
            aria-label="Close BMI Calculator"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Smooth Scrollable Body */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y px-4 sm:px-6 py-4 pb-10 space-y-4">
          <div className="flex gap-2">
            <button
              onClick={() => updateBmiField("unit", "metric")}
              className={`flex-1 py-2 rounded-xl text-xs font-extrabold transition ${
                bmiProfile.unit === "metric" ? "bg-cyan-500 text-white shadow" : "bg-white/10 hover:bg-white/20"
              }`}
            >
              Metric (cm / kg)
            </button>
            <button
              onClick={() => updateBmiField("unit", "imperial")}
              className={`flex-1 py-2 rounded-xl text-xs font-extrabold transition ${
                bmiProfile.unit === "imperial" ? "bg-cyan-500 text-white shadow" : "bg-white/10 hover:bg-white/20"
              }`}
            >
              Imperial (ft + in / lbs)
            </button>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className={`text-[11px] font-bold block mb-1 ${subText}`}>Gender</label>
              <div className="grid grid-cols-2 gap-1.5">
                {[
                  { id: "male", label: "Male" },
                  { id: "female", label: "Female" },
                ].map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => updateBmiField("gender", g.id)}
                    className={`py-2.5 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1 transition ${
                      bmiProfile.gender === g.id
                        ? "bg-cyan-500 text-white shadow"
                        : "bg-white/10 hover:bg-white/20"
                    }`}
                  >
                    <User className="w-3.5 h-3.5" /> {g.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className={`text-[11px] font-bold block mb-1 ${subText}`}>Age (years)</label>
              <input
                type="number"
                min="2"
                max="100"
                value={bmiProfile.age}
                onChange={(e) => updateBmiField("age", e.target.value)}
                placeholder="17"
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm font-bold outline-none ${inputCls}`}
              />
            </div>

            {bmiProfile.unit === "metric" ? (
              <div>
                <label className={`text-[11px] font-bold block mb-1 ${subText}`}>Height (cm)</label>
                <input
                  type="number"
                  value={bmiProfile.heightCm}
                  onChange={(e) => updateBmiField("heightCm", e.target.value)}
                  placeholder="170"
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm font-bold outline-none ${inputCls}`}
                />
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-1.5">
                <div>
                  <label className={`text-[11px] font-bold block mb-1 ${subText}`}>Feet</label>
                  <input
                    type="number"
                    value={bmiProfile.heightFt}
                    onChange={(e) => updateBmiField("heightFt", e.target.value)}
                    placeholder="5"
                    className={`w-full px-2.5 py-2.5 rounded-xl border text-sm font-bold outline-none ${inputCls}`}
                  />
                </div>
                <div>
                  <label className={`text-[11px] font-bold block mb-1 ${subText}`}>Inches</label>
                  <input
                    type="number"
                    value={bmiProfile.heightIn}
                    onChange={(e) => updateBmiField("heightIn", e.target.value)}
                    placeholder="7"
                    className={`w-full px-2.5 py-2.5 rounded-xl border text-sm font-bold outline-none ${inputCls}`}
                  />
                </div>
              </div>
            )}

            <div>
              <label className={`text-[11px] font-bold block mb-1 ${subText}`}>
                Weight ({bmiProfile.unit === "metric" ? "kg" : "lbs"})
              </label>
              <input
                type="number"
                value={bmiProfile.weight}
                onChange={(e) => updateBmiField("weight", e.target.value)}
                placeholder={bmiProfile.unit === "metric" ? "65" : "143"}
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm font-bold outline-none ${inputCls}`}
              />
            </div>
          </div>

          <div>
            <label className={`text-[11px] font-bold block mb-1.5 ${subText}`}>
              Daily Activity Level (for Calorie / TDEE)
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
              {ACTIVITY_LEVELS.map((act) => (
                <button
                  key={act.id}
                  type="button"
                  onClick={() => updateBmiField("activity", act.id)}
                  className={`p-2 rounded-xl border text-left transition ${
                    bmiProfile.activity === act.id
                      ? "bg-cyan-500/20 border-cyan-400 text-cyan-300"
                      : "bg-white/5 border-white/10 hover:bg-white/10"
                  }`}
                >
                  <div className="text-[11px] font-extrabold">{act.label}</div>
                  <div className={`text-[9px] mt-0.5 ${subText}`}>{act.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {bmiResult && !bmiResult.isYouth && (
            <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl bg-white/5 border border-white/10">
              <span className={`text-[11px] font-bold flex items-center gap-1.5 ${subText}`}>
                <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" /> Adult BMI Standard:
              </span>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => updateBmiField("useAsianCutoffs", true)}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition ${
                    bmiProfile.useAsianCutoffs ? "bg-cyan-500 text-white" : "bg-white/10 hover:bg-white/20"
                  }`}
                >
                  India / Asia (18.5–22.9)
                </button>
                <button
                  type="button"
                  onClick={() => updateBmiField("useAsianCutoffs", false)}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition ${
                    !bmiProfile.useAsianCutoffs ? "bg-cyan-500 text-white" : "bg-white/10 hover:bg-white/20"
                  }`}
                >
                  Global WHO (18.5–24.9)
                </button>
              </div>
            </div>
          )}

          {bmiResult ? (
            <div className="space-y-4">
              <div className="p-4 sm:p-5 rounded-2xl bg-white/5 border border-white/10 space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className={`text-xs uppercase font-bold ${subText}`}>Your BMI</span>
                      {bmiResult.isYouth && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-violet-500/20 text-violet-300 border border-violet-500/30">
                          Teen BMI-for-Age (Age {bmiResult.parsedAge})
                        </span>
                      )}
                    </div>
                    <div className="flex items-baseline gap-2.5 mt-0.5">
                      <span className={`text-4xl font-black ${bmiResult.color}`}>{bmiResult.bmi}</span>
                      {bmiResult.percentileText && (
                        <span className={`text-xs font-semibold ${subText}`}>
                          ({bmiResult.percentileText})
                        </span>
                      )}
                    </div>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-extrabold border ${bmiResult.badge}`}>
                    {bmiResult.category}
                  </span>
                </div>

                <div>
                  <div className="relative h-3 rounded-full overflow-hidden flex">
                    <div className="w-[23%] bg-sky-400" />
                    <div className="w-[23%] bg-emerald-400" />
                    <div className="w-[18%] bg-amber-400" />
                    <div className="w-[36%] bg-rose-500" />
                    <div
                      className="absolute top-0 bottom-0 w-1.5 bg-white shadow-[0_0_8px_#fff] rounded-full transition-all duration-300"
                      style={{ left: `calc(${bmiResult.markerPct}% - 3px)` }}
                    />
                  </div>
                  <div className="flex justify-between text-[10px] opacity-75 mt-1">
                    <span>Under (&lt;{bmiResult.thresholds[0]})</span>
                    <span>
                      Healthy ({bmiResult.thresholds[0]}–{(bmiResult.thresholds[1] - 0.1).toFixed(1)})
                    </span>
                    <span>
                      Over ({bmiResult.thresholds[1]}–{(bmiResult.thresholds[2] - 0.1).toFixed(1)})
                    </span>
                    <span>{bmiResult.thresholds[2]}+</span>
                  </div>
                </div>

                <div className={`text-xs ${subText}`}>
                  Healthy weight for your height{bmiResult.isYouth ? " & age" : ""}:{" "}
                  <strong className={isLight ? "text-slate-900" : "text-white"}>
                    {bmiResult.minHealthyText} – {bmiResult.maxHealthyText}
                  </strong>
                  <span className="block text-[11px] opacity-80 mt-0.5">{bmiResult.weightDeltaText}</span>
                </div>

                {bmiResult.isYouth && (
                  <div className="p-2.5 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-start gap-2 text-[11px]">
                    <Info className="w-4 h-4 text-violet-300 shrink-0 mt-0.5" />
                    <span className={subText}>
                      For ages under 20, BMI is interpreted using age- and sex-specific growth percentiles rather than adult cutoffs.
                    </span>
                  </div>
                )}
              </div>

              <div className="p-4 sm:p-5 rounded-2xl bg-white/5 border border-white/10 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 font-extrabold text-sm">
                    <Flame className="w-4 h-4 text-orange-400" /> Daily Calories (BMR & TDEE)
                  </div>
                  <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-lg bg-white/10 shrink-0">
                    BMR: {bmiResult.bmr} kcal
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div className="p-2.5 sm:p-3 rounded-xl bg-white/5 border border-white/10 text-center">
                    <div className="text-[10px] font-extrabold uppercase text-sky-400">
                      {bmiResult.isYouth ? "Gentle Cut" : "Fat Loss"}
                    </div>
                    <div className="text-base sm:text-xl font-black mt-0.5">
                      {bmiResult.cutCals.toLocaleString()}
                    </div>
                    <div className={`text-[10px] ${subText}`}>kcal/day</div>
                  </div>

                  <div className="p-2.5 sm:p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-center">
                    <div className="text-[10px] font-extrabold uppercase text-emerald-400">
                      Maintain
                    </div>
                    <div className="text-base sm:text-xl font-black text-emerald-300 mt-0.5">
                      {bmiResult.tdee.toLocaleString()}
                    </div>
                    <div className={`text-[10px] ${subText}`}>kcal/day</div>
                  </div>

                  <div className="p-2.5 sm:p-3 rounded-xl bg-white/5 border border-white/10 text-center">
                    <div className="text-[10px] font-extrabold uppercase text-violet-400">
                      Lean Gain
                    </div>
                    <div className="text-base sm:text-xl font-black mt-0.5">
                      {bmiResult.bulkCals.toLocaleString()}
                    </div>
                    <div className={`text-[10px] ${subText}`}>kcal/day</div>
                  </div>
                </div>

                {/* Clean stacked chips on phone, inline on desktop */}
                <div className="grid grid-cols-3 gap-2 pt-1">
                  <div className="px-2.5 py-2 rounded-xl bg-black/25 flex flex-col sm:flex-row items-center justify-center sm:justify-between gap-0.5 text-xs text-center">
                    <span className={`flex items-center gap-1 text-[11px] ${subText}`}>
                      <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Body Fat
                    </span>
                    <strong className="text-sm sm:text-xs">~{bmiResult.bodyFat}%</strong>
                  </div>
                  <div className="px-2.5 py-2 rounded-xl bg-black/25 flex flex-col sm:flex-row items-center justify-center sm:justify-between gap-0.5 text-xs text-center">
                    <span className={`flex items-center gap-1 text-[11px] ${subText}`}>
                      <Zap className="w-3.5 h-3.5 text-emerald-400" /> Protein
                    </span>
                    <strong className="text-sm sm:text-xs">~{bmiResult.proteinGrams}g</strong>
                  </div>
                  <div className="px-2.5 py-2 rounded-xl bg-black/25 flex flex-col sm:flex-row items-center justify-center sm:justify-between gap-0.5 text-xs text-center">
                    <span className={`flex items-center gap-1 text-[11px] ${subText}`}>
                      <Droplets className="w-3.5 h-3.5 text-sky-400" /> Water
                    </span>
                    <strong className="text-sm sm:text-xs">{bmiResult.waterLiters}L</strong>
                  </div>
                </div>
              </div>

              <p className={`text-xs ${subText}`}>{bmiResult.advice}</p>

              <button
                onClick={() => {
                  updateStats((s) => ({ ...s, difficulty: bmiResult.suggestedDiff }));
                  setSelectedWorkoutId(bmiResult.suggestedProgramId);
                  setShowBmiModal(false);
                  setPage("detail");
                }}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-lg active:scale-[0.98] transition"
              >
                Try Suggested Plan: {bmiResult.suggestedLabel} <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className={`text-xs text-center py-6 ${subText}`}>
              Enter valid age (2–100), height, and weight to calculate your BMI & daily calories.
            </div>
          )}
        </div>
      </div>
    </div>
  );

  // ==========================================================
  // SCREEN 3: CIRCUIT ROUND-BY-ROUND WORKOUT PLAYER
  // ==========================================================
  if (page === "player" && activeWorkout) {
    const currentEx = activeExercises[exIndex];

    if (phase === "done") {
      return (
        <div className="flex-1 h-full overflow-y-auto overscroll-contain px-4 py-8">
          {animKeyframes}
          <div className={`max-w-xl mx-auto rounded-3xl border p-8 text-center ${cardBg}`}>
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center mx-auto mb-5 shadow-xl shadow-orange-500/30">
              <Trophy className="w-12 h-12 text-white" />
            </div>
            <h2 className="text-3xl font-extrabold mb-1">All {totalRounds} Rounds Crushed!</h2>
            <p className={`${subText} mb-6`}>
              <strong>{activeWorkout.name}</strong> • {DIFFICULTIES[stats.difficulty].label} ({activeExercises.length} exercises)
            </p>

            {leveledUpTo && (
              <div className="mb-6 p-4 rounded-2xl bg-gradient-to-r from-violet-600/30 to-fuchsia-600/30 border border-fuchsia-400/40 animate-bounce">
                <div className="flex items-center justify-center gap-2 text-fuchsia-300 font-bold text-lg">
                  <Sparkles className="w-5 h-5" /> LEVEL UP! Level {leveledUpTo} Unlocked!
                </div>
              </div>
            )}

            <div className="grid grid-cols-3 gap-3 mb-7">
              <div className="p-3.5 rounded-2xl bg-emerald-500/15 border border-emerald-500/25">
                <div className="text-xs uppercase opacity-75">XP Earned</div>
                <div className="text-2xl font-black text-emerald-400">+{sessionXp}</div>
              </div>
              <div className="p-3.5 rounded-2xl bg-orange-500/15 border border-orange-500/25">
                <div className="text-xs uppercase opacity-75">Streak</div>
                <div className="text-2xl font-black text-orange-400">{streak} 🔥</div>
              </div>
              <div className="p-3.5 rounded-2xl bg-violet-500/15 border border-violet-500/25">
                <div className="text-xs uppercase opacity-75">Level</div>
                <div className="text-2xl font-black text-violet-400">Lv. {levelInfo.level}</div>
              </div>
            </div>

            <button
              onClick={() => setPage("hub")}
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-extrabold text-base hover:opacity-95 transition"
            >
              Back to Exercise Hub
            </button>
          </div>
        </div>
      );
    }

    const totalSteps = totalRounds * activeExercises.length;
    const doneSteps = (roundIndex - 1) * activeExercises.length + exIndex;
    const progressPct = Math.round((doneSteps / Math.max(1, totalSteps)) * 100);
    const ringPct = Math.min(100, Math.max(0, (secondsLeft / Math.max(1, phaseTotalSeconds)) * 100));
    const dashOffset = 283 - (283 * ringPct) / 100;

    return (
      <div className="flex-1 h-full overflow-y-auto overscroll-contain px-4 py-4 pb-16">
        {animKeyframes}
        <div className="max-w-3xl mx-auto">
          <div className="flex items-center justify-between gap-2 mb-4">
            <button
              onClick={() => {
                window.speechSynthesis?.cancel();
                setPage("detail");
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-sm font-semibold transition"
            >
              <ArrowLeft className="w-4 h-4" /> Exit
            </button>
            <div className="text-sm font-extrabold">
              Round {roundIndex}/{totalRounds} • Exercise {exIndex + 1}/{activeExercises.length}
            </div>
            <button
              onClick={() => setVoiceEnabled((v) => !v)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold transition"
            >
              {voiceEnabled ? <Volume2 className="w-4 h-4 text-emerald-400" /> : <VolumeX className="w-4 h-4 opacity-60" />}
              Voice
            </button>
          </div>

          <div className="w-full h-2.5 rounded-full bg-white/10 overflow-hidden mb-5">
            <div
              className="h-full bg-gradient-to-r from-emerald-400 via-cyan-400 to-violet-400 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          <div className={`rounded-3xl border p-6 sm:p-8 flex flex-col items-center text-center ${cardBg}`}>
            {phase === "rest" ? (
              <>
                <span
                  className={`px-3.5 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider mb-4 ${
                    isRoundBreak
                      ? "bg-amber-500/20 text-amber-300"
                      : "bg-cyan-500/20 text-cyan-300"
                  }`}
                >
                  {isRoundBreak
                    ? `Round ${roundIndex - 1} Complete! Starting Round ${roundIndex} Soon`
                    : "Rest & Recover"}
                </span>

                <div className="relative w-44 h-44 flex items-center justify-center my-2">
                  <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="45" stroke="currentColor" strokeOpacity="0.12" strokeWidth="7" fill="none" />
                    <circle
                      cx="50"
                      cy="50"
                      r="45"
                      stroke={isRoundBreak ? "#fbbf24" : "#22d3ee"}
                      strokeWidth="7"
                      strokeLinecap="round"
                      fill="none"
                      strokeDasharray="283"
                      strokeDashoffset={dashOffset}
                      className="transition-all duration-700"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span
                      className={`text-5xl font-black tabular-nums ${
                        isRoundBreak ? "text-amber-400" : "text-cyan-400"
                      }`}
                    >
                      {secondsLeft}s
                    </span>
                    <span className="text-[11px] uppercase opacity-70">
                      {isRoundBreak ? "Round Break" : "Rest"}
                    </span>
                  </div>
                </div>

                <p className={`text-sm mt-3 mb-4 ${subText}`}>
                  Next up (Round {roundIndex}):{" "}
                  <strong className={isLight ? "text-slate-900" : "text-white"}>{currentEx.name}</strong>
                </p>

                <ExerciseVisual pose={currentEx.pose} imageUrl={currentEx.imageUrl} size="md" floatIdle />

                <div className="flex items-center gap-3 mt-6 w-full max-w-sm">
                  <button
                    onClick={() => {
                      setSecondsLeft((s) => s + 15);
                      setPhaseTotalSeconds((t) => t + 15);
                    }}
                    className="flex-1 py-3.5 rounded-2xl bg-white/10 hover:bg-white/20 font-bold text-sm transition"
                  >
                    +15s Rest
                  </button>
                  <button
                    onClick={skipRest}
                    className="flex-1 py-3.5 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-extrabold text-sm flex items-center justify-center gap-1.5 hover:opacity-95 transition"
                  >
                    {isRoundBreak ? `Start Round ${roundIndex}` : "Skip Rest"}{" "}
                    <SkipForward className="w-4 h-4" />
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-center gap-2 mb-4">
                  <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-extrabold uppercase tracking-wider">
                    Round {roundIndex} of {totalRounds}
                  </span>
                  {currentEx.lowImpact && (
                    <span className="px-3 py-1 rounded-full bg-sky-500/20 text-sky-300 text-xs font-bold">
                      Low Impact
                    </span>
                  )}
                </div>

                <ExerciseVisual pose={currentEx.pose} imageUrl={currentEx.imageUrl} size="lg" active={!isPaused} />

                <h2 className="text-2xl sm:text-3xl font-extrabold mt-5">{currentEx.name}</h2>
                <p className={`text-sm mt-1.5 max-w-md ${subText}`}>{currentEx.tip}</p>

                {currentEx.mode === "seconds" ? (
                  <div className="mt-6 w-full max-w-sm flex flex-col items-center">
                    <div className="text-6xl font-black text-emerald-400 tabular-nums mb-5">{secondsLeft}s</div>
                    <div className="flex items-center gap-3 w-full">
                      <button
                        onClick={() => setIsPaused((p) => !p)}
                        className="flex-1 py-3.5 rounded-2xl bg-white/10 hover:bg-white/20 font-bold flex items-center justify-center gap-2 transition"
                      >
                        {isPaused ? <Play className="w-5 h-5" /> : <Pause className="w-5 h-5" />}
                        {isPaused ? "Resume" : "Pause"}
                      </button>
                      <button
                        onClick={() => handleCompleteExercise(false)}
                        className="flex-1 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-extrabold flex items-center justify-center gap-2 hover:opacity-95 transition"
                      >
                        <Check className="w-5 h-5" /> Next
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="mt-6 w-full max-w-sm">
                    <div className="text-6xl font-black text-emerald-400 mb-1">{currentEx.value}</div>
                    <div className={`text-xs uppercase tracking-widest mb-5 ${subText}`}>Target Reps</div>
                    <button
                      onClick={() => handleCompleteExercise(false)}
                      className="w-full py-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-extrabold text-lg flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/25 hover:opacity-95 transition"
                    >
                      <CheckCircle2 className="w-6 h-6" /> Done — Next Exercise
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ==========================================================
  // SCREEN 2: WORKOUT DETAIL / EXERCISE LIST PREVIEW
  // ==========================================================
  if (page === "detail" && activeWorkout) {
    const estMins = Math.max(
      5,
      Math.round(
        (totalRounds *
          activeExercises.reduce(
            (sum, ex) => sum + (ex.mode === "seconds" ? ex.value : ex.value * 2.5) + ex.rest,
            0
          ) +
          (totalRounds - 1) * 45) /
          60
      )
    );
    const estCals = Math.round(estMins * (stats.difficulty === "hard" ? 9 : stats.difficulty === "medium" ? 7 : 5));

    return (
      <div className="flex-1 h-full overflow-y-auto overscroll-contain px-4 sm:px-6 py-4 pb-28">
        {animKeyframes}
        {bmiModal}
        <div className="max-w-5xl mx-auto">
          <button
            onClick={() => setPage("hub")}
            className="flex items-center gap-2 text-sm font-semibold opacity-80 hover:opacity-100 mb-4"
          >
            <ArrowLeft className="w-4 h-4" /> All Programs
          </button>

          <div className={`rounded-3xl p-6 sm:p-8 bg-gradient-to-r ${activeWorkout.gradient} text-white shadow-xl mb-6`}>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider bg-black/25 px-3 py-1 rounded-full">
                  Circuit • {totalRounds} {totalRounds === 1 ? "Round" : "Rounds"}
                </span>
                <h2 className="text-3xl sm:text-4xl font-black mt-2">{activeWorkout.name}</h2>
                <p className="text-white/90 text-sm mt-1">
                  Complete all {activeExercises.length} exercises per round, then 45s break before the next round.
                </p>
                <div className="flex flex-wrap items-center gap-2.5 mt-4 text-xs font-bold">
                  <span className="bg-black/25 px-3 py-1.5 rounded-full">{activeExercises.length} Exercises</span>
                  <span className="bg-black/25 px-3 py-1.5 rounded-full">{totalRounds} Rounds</span>
                  <span className="bg-black/25 px-3 py-1.5 rounded-full flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" /> ~{estMins} min
                  </span>
                  <span className="bg-black/25 px-3 py-1.5 rounded-full flex items-center gap-1">
                    <Flame className="w-3.5 h-3.5" /> ~{estCals} kcal
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => openEditBuilder(activeWorkout, !activeWorkout.isCustom)}
                  className="px-3.5 py-2 rounded-xl bg-black/25 hover:bg-black/40 text-xs font-bold flex items-center gap-1.5 transition"
                >
                  {activeWorkout.isCustom ? <Edit3 className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  {activeWorkout.isCustom ? "Edit Routine" : "Customize Copy"}
                </button>
                {activeWorkout.shareCode && (
                  <button
                    onClick={() => copyShareCode(activeWorkout.shareCode)}
                    className="px-3.5 py-2 rounded-xl bg-black/25 hover:bg-black/40 text-xs font-bold flex items-center gap-1.5 transition"
                  >
                    {copiedCode ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
                    {copiedCode ? "Copied!" : `Code: ${activeWorkout.shareCode}`}
                  </button>
                )}
                {activeWorkout.isCustom && (
                  <button
                    onClick={() => deleteCustomWorkout(activeWorkout)}
                    className="p-2 rounded-xl bg-black/25 hover:bg-rose-600 transition"
                    title="Delete workout"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {activeWorkout.tieredExercises && (
              <div className="flex flex-wrap items-center gap-2 mt-5">
                {Object.entries(DIFFICULTIES).map(([key, cfg]) => (
                  <button
                    key={key}
                    onClick={() => updateStats((s) => ({ ...s, difficulty: key }))}
                    className={`px-4 py-1.5 rounded-full text-xs font-extrabold transition ${
                      stats.difficulty === key
                        ? "bg-white text-slate-900 shadow"
                        : "bg-black/25 text-white/90 hover:bg-black/35"
                    }`}
                  >
                    {cfg.label} ({activeWorkout.tieredExercises[key].length})
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 mb-8">
            {activeExercises.map((ex, idx) => (
              <div
                key={ex.id || idx}
                className={`rounded-2xl border p-4 flex items-center gap-4 hover:border-emerald-400/40 transition ${cardBg}`}
              >
                <ExerciseVisual pose={ex.pose} imageUrl={ex.imageUrl} size="sm" active />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-sm sm:text-base truncate">
                      {idx + 1}. {ex.name}
                    </span>
                    {ex.lowImpact && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-sky-500/20 text-sky-300 shrink-0">
                        Low Impact
                      </span>
                    )}
                  </div>
                  <div className={`text-xs mt-1 ${subText}`}>
                    <strong className="text-emerald-400">
                      {ex.mode === "seconds" ? `${ex.value} sec` : `${ex.value} reps`}
                    </strong>{" "}
                    per round • {ex.rest}s rest
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="sticky bottom-3 z-20">
            <button
              onClick={startWorkout}
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 text-white font-black text-lg flex items-center justify-center gap-2 shadow-2xl shadow-emerald-500/30 hover:scale-[1.01] transition"
            >
              <Play className="w-5 h-5 fill-current" /> START ROUND 1 OF {totalRounds}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================================
  // SCREEN 4: WORKOUT STUDIO
  // ==========================================================
  if (page === "builder") {
    return (
      <div className="flex-1 h-full overflow-y-auto overscroll-contain px-4 sm:px-6 py-4 pb-24">
        {animKeyframes}
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={() => setPage("hub")}
              className="flex items-center gap-2 text-sm font-semibold opacity-80 hover:opacity-100"
            >
              <ArrowLeft className="w-4 h-4" /> Back to Hub
            </button>
            <button
              onClick={saveBuilderWorkout}
              disabled={!builderName.trim() || draftExercises.length === 0}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-sm font-extrabold disabled:opacity-40 shadow-lg transition"
            >
              {editingWorkoutId ? "Save Changes" : "Save & Open"} ({draftExercises.length})
            </button>
          </div>

          <div className={`rounded-3xl border p-5 mb-5 ${cardBg}`}>
            <h2 className="text-2xl font-black mb-4">
              {editingWorkoutId ? "Edit Routine" : "Workout Studio"}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
              <input
                value={builderName}
                onChange={(e) => setBuilderName(e.target.value)}
                placeholder="Workout name (e.g., Morning Full Body + Stretch)"
                className={`md:col-span-2 px-4 py-2.5 rounded-xl border text-sm font-semibold outline-none ${inputCls}`}
              />
              <select
                value={builderTag}
                onChange={(e) => setBuilderTag(e.target.value)}
                className={`px-4 py-2.5 rounded-xl border text-sm outline-none ${inputCls}`}
              >
                {STUDIO_CATEGORIES.filter((c) => c !== "All").map((c) => (
                  <option key={c} value={c} className="text-slate-900">
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className={`text-xs font-bold mr-1 ${subText}`}>Cover Theme:</span>
              {COVER_THEMES.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setBuilderGradient(t.cls)}
                  className={`h-7 px-3 rounded-full bg-gradient-to-r ${t.cls} text-white text-[11px] font-bold transition ${
                    builderGradient === t.cls ? "ring-2 ring-white scale-105" : "opacity-65 hover:opacity-100"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className={`lg:col-span-7 rounded-3xl border p-5 ${cardBg}`}>
              <div className="flex items-center gap-2 mb-4">
                <button
                  onClick={() => setBuilderTab("library")}
                  className={`flex-1 py-2.5 rounded-xl text-xs font-extrabold transition ${
                    builderTab === "library" ? "bg-emerald-500 text-white" : "bg-white/10 hover:bg-white/20"
                  }`}
                >
                  Exercise Library ({EXERCISE_LIBRARY.length})
                </button>
                <button
                  onClick={() => setBuilderTab("custom")}
                  className={`flex-1 py-2.5 rounded-xl text-xs font-extrabold transition ${
                    builderTab === "custom" ? "bg-violet-500 text-white" : "bg-white/10 hover:bg-white/20"
                  }`}
                >
                  + Create Custom Move
                </button>
              </div>

              {builderTab === "library" ? (
                <>
                  <div className="relative mb-3">
                    <Search className="w-4 h-4 absolute left-3.5 top-3 opacity-50" />
                    <input
                      value={libSearch}
                      onChange={(e) => setLibSearch(e.target.value)}
                      placeholder="Search 100+ exercises (push-ups, dead bug, pigeon, burpees...)"
                      className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm outline-none ${inputCls}`}
                    />
                  </div>

                  <div className="flex flex-wrap gap-1.5 mb-2.5">
                    {STUDIO_CATEGORIES.map((c) => (
                      <button
                        key={c}
                        onClick={() => setLibCategory(c)}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition ${
                          libCategory === c ? "bg-emerald-500 text-white" : "bg-white/10 hover:bg-white/20 opacity-80"
                        }`}
                      >
                        {c}
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-1">
                      {["all", "easy", "medium", "hard"].map((d) => (
                        <button
                          key={d}
                          onClick={() => setLibDiff(d)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold capitalize transition ${
                            libDiff === d ? "bg-violet-500 text-white" : "bg-white/10 hover:bg-white/20"
                          }`}
                        >
                          {d}
                        </button>
                      ))}
                    </div>
                    <button
                      onClick={() => setOnlyLowImpact((v) => !v)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${
                        onlyLowImpact ? "bg-sky-500 text-white" : "bg-white/10 hover:bg-white/20"
                      }`}
                    >
                      {onlyLowImpact ? "✓ Low-Impact Only" : "Low-Impact Only"}
                    </button>
                  </div>

                  <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
                    {filteredLibrary.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center gap-3 p-2.5 rounded-2xl bg-white/5 border border-white/10 hover:border-emerald-400/40 transition"
                      >
                        <ExerciseVisual pose={item.pose} size="sm" />
                        <div className="flex-1 min-w-0">
                          <div className="font-bold text-sm truncate">{item.name}</div>
                          <div className={`text-[11px] flex flex-wrap items-center gap-1.5 ${subText}`}>
                            <span>{item.category}</span>
                            <span>•</span>
                            <span className="capitalize">{item.difficulty}</span>
                            <span>•</span>
                            <span>
                              {item.value} {item.mode === "seconds" ? "s" : "reps"}
                            </span>
                            {item.lowImpact && <span className="text-sky-400 font-semibold">• Low Impact</span>}
                          </div>
                        </div>
                        <button
                          onClick={() => addFromLibrary(item)}
                          className="px-3 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500 text-emerald-300 hover:text-white text-xs font-bold flex items-center gap-1 transition shrink-0"
                        >
                          <Plus className="w-3.5 h-3.5" /> Add
                        </button>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <form onSubmit={addCustomExerciseToDraft} className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <input
                      value={exName}
                      onChange={(e) => setExName(e.target.value)}
                      placeholder="Exercise name (e.g., Pull-ups)"
                      className={`px-3.5 py-2.5 rounded-xl border text-sm outline-none ${inputCls}`}
                    />
                    <select
                      value={exMuscle}
                      onChange={(e) => setExMuscle(e.target.value)}
                      className={`px-3.5 py-2.5 rounded-xl border text-sm outline-none ${inputCls}`}
                    >
                      {STUDIO_CATEGORIES.filter((c) => c !== "All").map((c) => (
                        <option key={c} value={c} className="text-slate-900">
                          Category: {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    <select
                      value={exMode}
                      onChange={(e) => setExMode(e.target.value)}
                      className={`px-3 py-2 rounded-xl border text-sm outline-none ${inputCls}`}
                    >
                      <option value="reps" className="text-slate-900">Reps</option>
                      <option value="seconds" className="text-slate-900">Seconds</option>
                    </select>
                    <input
                      type="number"
                      min="1"
                      value={exValue}
                      onChange={(e) => setExValue(e.target.value)}
                      placeholder={exMode === "seconds" ? "Sec" : "Reps"}
                      className={`px-3 py-2 rounded-xl border text-sm outline-none ${inputCls}`}
                    />
                    <input
                      type="number"
                      min="1"
                      value={exSets}
                      onChange={(e) => setExSets(e.target.value)}
                      placeholder="Rounds"
                      className={`px-3 py-2 rounded-xl border text-sm outline-none ${inputCls}`}
                    />
                    <input
                      type="number"
                      min="5"
                      value={exRest}
                      onChange={(e) => setExRest(e.target.value)}
                      placeholder="Rest (s)"
                      className={`px-3 py-2 rounded-xl border text-sm outline-none ${inputCls}`}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <select
                      value={exPose}
                      onChange={(e) => setExPose(e.target.value)}
                      className={`px-3.5 py-2.5 rounded-xl border text-sm outline-none ${inputCls}`}
                    >
                      {POSE_OPTIONS.map((p) => (
                        <option key={p.id} value={p.id} className="text-slate-900">
                          Animation: {p.label}
                        </option>
                      ))}
                    </select>
                    <label className="flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl border border-dashed border-white/25 bg-white/5 hover:bg-white/10 text-xs font-bold cursor-pointer transition">
                      <Upload className="w-4 h-4 text-cyan-400" />
                      {exImageUrl ? "Image Attached ✓" : "Upload Photo / GIF"}
                      <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                    </label>
                  </div>

                  <input
                    value={exImageUrl.startsWith("data:") ? "" : exImageUrl}
                    onChange={(e) => setExImageUrl(e.target.value)}
                    placeholder="Or paste an image / GIF URL (optional)"
                    className={`w-full px-3.5 py-2 rounded-xl border text-xs outline-none ${inputCls}`}
                  />

                  <input
                    value={exTip}
                    onChange={(e) => setExTip(e.target.value)}
                    placeholder="Form tip (optional)"
                    className={`w-full px-3.5 py-2 rounded-xl border text-xs outline-none ${inputCls}`}
                  />

                  <button
                    type="submit"
                    className="w-full py-3 rounded-xl bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white text-sm font-extrabold flex items-center justify-center gap-1.5 hover:opacity-95 transition"
                  >
                    <Plus className="w-4 h-4" /> Add Custom Exercise
                  </button>
                </form>
              )}
            </div>

            <div className={`lg:col-span-5 rounded-3xl border p-5 flex flex-col ${cardBg}`}>
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-extrabold text-base">Your Circuit ({draftExercises.length})</h3>
                {draftExercises.length > 0 && (
                  <button onClick={() => setDraftExercises([])} className="text-xs text-rose-400 hover:underline">
                    Clear all
                  </button>
                )}
              </div>

              {draftExercises.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center py-12 opacity-65">
                  <Dumbbell className="w-10 h-10 mb-2" />
                  <p className="text-sm font-medium">No exercises added yet</p>
                  <p className="text-xs mt-1">Pick moves from the 100+ library or create your own!</p>
                </div>
              ) : (
                <div className="space-y-2.5 max-h-[460px] overflow-y-auto pr-1">
                  {draftExercises.map((ex, idx) => (
                    <div key={ex.id} className="p-3 rounded-2xl bg-white/5 border border-white/10 space-y-2">
                      <div className="flex items-center gap-2.5">
                        <ExerciseVisual pose={ex.pose} imageUrl={ex.imageUrl} size="sm" />
                        <div className="flex-1 min-w-0">
                          <div className="font-bold text-sm truncate">
                            {idx + 1}. {ex.name}
                          </div>
                          <div className={`text-[11px] ${subText}`}>
                            {ex.value} {ex.mode} • {ex.rest}s rest • {ex.sets} rounds
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          <button onClick={() => moveDraftExercise(idx, -1)} className="p-1 rounded-lg bg-white/10 hover:bg-white/20">
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button onClick={() => moveDraftExercise(idx, 1)} className="p-1 rounded-lg bg-white/10 hover:bg-white/20">
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setDraftExercises((prev) => prev.filter((item) => item.id !== ex.id))}
                            className="p-1 rounded-lg bg-rose-500/15 hover:bg-rose-500/30 text-rose-400"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 text-[11px]">
                        <div className="flex items-center gap-1 bg-black/20 px-2 py-1 rounded-lg">
                          <span>Rounds:</span>
                          <button onClick={() => updateDraftField(ex.id, "sets", -1)} className="px-1 font-bold">-</button>
                          <strong className="text-emerald-400">{ex.sets}</strong>
                          <button onClick={() => updateDraftField(ex.id, "sets", 1)} className="px-1 font-bold">+</button>
                        </div>
                        <div className="flex items-center gap-1 bg-black/20 px-2 py-1 rounded-lg">
                          <span>{ex.mode === "seconds" ? "Sec:" : "Reps:"}</span>
                          <button onClick={() => updateDraftField(ex.id, "value", ex.mode === "seconds" ? -5 : -2)} className="px-1 font-bold">-</button>
                          <strong className="text-cyan-400">{ex.value}</strong>
                          <button onClick={() => updateDraftField(ex.id, "value", ex.mode === "seconds" ? 5 : 2)} className="px-1 font-bold">+</button>
                        </div>
                        <div className="flex items-center gap-1 bg-black/20 px-2 py-1 rounded-lg">
                          <span>Rest:</span>
                          <button onClick={() => updateDraftField(ex.id, "rest", -5)} className="px-1 font-bold">-</button>
                          <strong className="text-amber-400">{ex.rest}s</strong>
                          <button onClick={() => updateDraftField(ex.id, "rest", 5)} className="px-1 font-bold">+</button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================================
  // SCREEN 1: WORKOUT HUB (AESTHETIC ANIMATED 2x2 ON PHONE, 4-COL ON LAPTOP)
  // ==========================================================
  const activeDiffCfg = DIFFICULTIES[stats.difficulty] || DIFFICULTIES.medium;

  return (
    <div className="flex-1 h-full overflow-y-auto overscroll-contain px-4 sm:px-6 py-3 sm:py-4 pb-24">
      {animKeyframes}
      {bmiModal}
      <div className="max-w-6xl mx-auto space-y-5 sm:space-y-6">
        {/* Top 4-Card Animated Bento Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {/* Streak */}
          <div
            style={{ animationDelay: "0ms" }}
            className={`ex-card-in relative overflow-hidden rounded-2xl border p-3.5 sm:p-4 flex flex-col justify-between ${cardBg}`}
          >
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-orange-500/25 via-amber-400/10 to-transparent transition-all duration-1000 ease-out"
              style={{ height: hubFilled ? `${Math.max(14, streakPct)}%` : "0%" }}
            />
            <div className="relative z-10 flex items-center justify-between mb-1.5">
              <span className={`text-[10px] sm:text-xs font-extrabold uppercase tracking-wider ${subText}`}>Streak</span>
              <div className="w-7 h-7 sm:w-auto sm:h-auto rounded-lg sm:rounded-none bg-orange-500/20 sm:bg-transparent flex items-center justify-center">
                <Flame className="w-4 h-4 sm:w-5 sm:h-5 text-orange-400" />
              </div>
            </div>
            <div className="relative z-10">
              <div className="text-2xl sm:text-3xl font-black text-orange-400 leading-tight">
                {streak} {streak === 1 ? "Day" : "Days"}
              </div>
              <div className={`text-[11px] sm:text-xs mt-1 ${subText}`}>{stats.totalWorkouts || 0} sessions</div>
            </div>
          </div>

          {/* Weekly Goal */}
          <div
            style={{ animationDelay: "65ms" }}
            className={`ex-card-in relative overflow-hidden rounded-2xl border p-3.5 sm:p-4 flex flex-col justify-between ${cardBg}`}
          >
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-emerald-500/20 via-teal-400/10 to-transparent transition-all duration-1000 ease-out"
              style={{ height: hubFilled ? `${Math.max(12, weekPct)}%` : "0%" }}
            />
            <div className="relative z-10 flex items-center justify-between gap-1 mb-1.5">
              <span className={`text-[10px] sm:text-xs font-extrabold uppercase tracking-wider truncate ${subText}`}>
                Week {completedThisWeek}/{stats.weeklyGoal}
              </span>
              <button
                onClick={() => setEditingGoal((v) => !v)}
                className="text-[10px] sm:text-[11px] px-1.5 sm:px-2 py-0.5 rounded-lg bg-white/10 hover:bg-white/20 flex items-center gap-0.5 font-semibold shrink-0 transition"
              >
                <Edit3 className="w-2.5 h-2.5 sm:w-3 sm:h-3" /> {editingGoal ? "Ok" : "Edit"}
              </button>
            </div>
            {editingGoal ? (
              <div className="relative z-10 grid grid-cols-7 gap-0.5 mt-2">
                {[1, 2, 3, 4, 5, 6, 7].map((d) => (
                  <button
                    key={d}
                    onClick={() => {
                      updateStats((s) => ({ ...s, weeklyGoal: d }));
                      setEditingGoal(false);
                    }}
                    className={`py-1.5 rounded-lg text-[10px] sm:text-xs font-extrabold transition ${
                      stats.weeklyGoal === d ? "bg-emerald-500 text-white" : "bg-white/10 hover:bg-white/20"
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            ) : (
              <div className="relative z-10 grid grid-cols-7 gap-0.5 sm:gap-1 mt-2">
                {weekDays.map((d) => {
                  const done = stats.completedDates.includes(d.key);
                  return (
                    <div key={d.key} className="flex flex-col items-center gap-0.5">
                      <div
                        className={`w-4 h-4 sm:w-6 sm:h-6 rounded-full flex items-center justify-center text-[8px] sm:text-[10px] font-bold border transition ${
                          done
                            ? "bg-emerald-500 border-emerald-400 text-white shadow shadow-emerald-500/40"
                            : d.isToday
                            ? "border-cyan-400 text-cyan-300 bg-cyan-500/20"
                            : "border-white/15 opacity-55"
                        }`}
                      >
                        {done ? <Check className="w-2.5 h-2.5 sm:w-3 sm:h-3" /> : d.label[0]}
                      </div>
                      <span className="text-[8px] sm:text-[9px] opacity-65">{d.label[0]}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Level & XP */}
          <div
            style={{ animationDelay: "130ms" }}
            className={`ex-card-in relative overflow-hidden rounded-2xl border p-3.5 sm:p-4 flex flex-col justify-between ${cardBg}`}
          >
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-violet-500/25 via-fuchsia-400/10 to-transparent transition-all duration-1000 ease-out"
              style={{ height: hubFilled ? `${Math.max(14, levelInfo.pct)}%` : "0%" }}
            />
            <div className="relative z-10 flex items-center justify-between gap-1 mb-1">
              <span className={`text-[10px] sm:text-xs font-extrabold uppercase tracking-wider truncate ${subText}`}>
                Lv. {levelInfo.level} • {levelInfo.rank}
              </span>
              <div className="flex items-center gap-1 shrink-0">
                {cloudSynced && (
                  <span
                    title="XP, streak & BMI synced to cloud"
                    className="hidden sm:inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-emerald-500/15 text-emerald-400 text-[9px] font-bold"
                  >
                    <Cloud className="w-3 h-3" /> Synced
                  </span>
                )}
                <Award className="w-4 h-4 sm:w-5 sm:h-5 text-violet-400" />
              </div>
            </div>
            <div className="relative z-10">
              <div className="text-base sm:text-lg font-black text-violet-400">
                {levelInfo.currentXp} / {levelInfo.nextLevelXp} XP
              </div>
              <div className="relative w-full h-2 rounded-full bg-white/10 overflow-hidden mt-2">
                <div
                  className="ex-shimmer relative h-full bg-gradient-to-r from-violet-500 via-fuchsia-500 to-pink-500 transition-all duration-1000 ease-out"
                  style={{ width: hubFilled ? `${Math.max(6, levelInfo.pct)}%` : "0%" }}
                />
              </div>
              <div className={`text-[10px] mt-1.5 truncate ${subText}`}>{activeDiffCfg.desc}</div>
            </div>
          </div>

          {/* BMI + TDEE Quick Card */}
          <button
            onClick={() => setShowBmiModal(true)}
            style={{ animationDelay: "195ms" }}
            className={`ex-card-in relative overflow-hidden text-left rounded-2xl border p-3.5 sm:p-4 flex flex-col justify-between hover:border-cyan-400/50 active:scale-[0.97] transition ${cardBg}`}
          >
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-cyan-500/20 via-sky-400/10 to-transparent transition-all duration-1000 ease-out"
              style={{ height: hubFilled ? "28%" : "0%" }}
            />
            <div className="relative z-10 flex items-center justify-between mb-1">
              <span className={`text-[10px] sm:text-xs font-extrabold uppercase tracking-wider ${subText}`}>
                BMI {bmiResult?.isYouth ? "• Youth" : ""}
              </span>
              <div className="w-7 h-7 sm:w-auto sm:h-auto rounded-lg sm:rounded-none bg-cyan-500/20 sm:bg-transparent flex items-center justify-center">
                <Activity className="w-4 h-4 sm:w-5 sm:h-5 text-cyan-400" />
              </div>
            </div>
            {bmiResult ? (
              <div className="relative z-10">
                <div className="flex items-baseline gap-1.5 flex-wrap">
                  <span className={`text-2xl sm:text-3xl font-black leading-none ${bmiResult.color}`}>{bmiResult.bmi}</span>
                  <span className="text-[10px] sm:text-xs font-bold opacity-80 truncate">{bmiResult.category}</span>
                </div>
                <div className="text-[10px] sm:text-[11px] mt-1.5 text-cyan-400 font-semibold truncate">
                  ~{bmiResult.tdee.toLocaleString()} kcal • Edit →
                </div>
              </div>
            ) : (
              <div className="relative z-10">
                <div className="text-lg sm:text-xl font-black text-cyan-400">Calculate</div>
                <div className={`text-[11px] sm:text-xs mt-1 ${subText}`}>BMI & calories</div>
              </div>
            )}
          </button>
        </div>

        {/* Difficulty Bar + BMI + Join Code + Studio */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-3">
          <div className="flex items-center gap-1 bg-black/25 p-1.5 rounded-2xl border border-white/10 w-full sm:w-auto">
            {Object.entries(DIFFICULTIES).map(([key, cfg]) => (
              <button
                key={key}
                onClick={() => updateStats((s) => ({ ...s, difficulty: key }))}
                className={`flex-1 sm:flex-none px-3 sm:px-4 py-1.5 rounded-xl text-xs font-extrabold transition ${
                  stats.difficulty === key
                    ? `bg-gradient-to-r ${cfg.color} text-white shadow`
                    : "opacity-75 hover:opacity-100"
                }`}
              >
                {cfg.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <button
              onClick={() => setShowBmiModal(true)}
              className="px-3 py-2 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/30 text-cyan-300 text-xs font-extrabold flex items-center gap-1.5 active:scale-95 transition"
            >
              <Activity className="w-4 h-4" /> BMI
            </button>

            <form onSubmit={handleJoinCode} className="flex items-center gap-1.5 flex-1 sm:flex-none">
              <input
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value)}
                placeholder="Code"
                className={`w-20 sm:w-28 px-2.5 sm:px-3 py-2 rounded-xl border text-xs outline-none ${inputCls}`}
              />
              <button type="submit" className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold transition">
                Join
              </button>
            </form>

            <button
              onClick={openNewBuilder}
              className="px-3.5 sm:px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-xs font-extrabold flex items-center gap-1.5 shadow-lg shadow-emerald-500/20 hover:opacity-95 active:scale-95 transition"
            >
              <Plus className="w-4 h-4" /> Studio ({EXERCISE_LIBRARY.length}+)
            </button>
          </div>
        </div>

        {joinMsg && <div className="text-xs text-cyan-300 font-semibold">{joinMsg}</div>}

        {/* All 8 Programs — Aesthetic 2-Column Tiles on Phone, 4-Column on Laptop */}
        <div>
          <h3 className="text-xs sm:text-sm font-extrabold uppercase tracking-wider opacity-80 mb-3">
            No-Equipment Programs ({activeDiffCfg.label} Mode)
          </h3>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {PROGRAMS.map((prog, idx) => {
              const count = getProgramExercises(prog, stats.difficulty).length;
              return (
                <button
                  key={prog.id}
                  style={{ animationDelay: `${Math.min(idx * 45, 280)}ms` }}
                  onClick={() => {
                    setSelectedWorkoutId(prog.id);
                    setPage("detail");
                  }}
                  className={`ex-card-in group text-left rounded-3xl overflow-hidden border active:scale-[0.97] sm:hover:scale-[1.02] transition-all duration-200 flex flex-col shadow-md ${cardBg}`}
                >
                  <div className={`relative h-24 p-3 sm:p-4 bg-gradient-to-br ${prog.gradient} flex items-center justify-between gap-2 text-white overflow-hidden`}>
                    <div className="pointer-events-none absolute -top-8 -right-8 w-24 h-24 rounded-full bg-white/15 blur-xl" />
                    <div className="min-w-0 relative z-10">
                      <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider bg-black/25 px-2 py-0.5 rounded-full">
                        {prog.tieredExercises ? activeDiffCfg.label : "Mobility"}
                      </span>
                      <div className="text-sm sm:text-lg font-black leading-tight mt-1.5 line-clamp-2">{prog.name}</div>
                    </div>
                    <ExerciseVisual pose={prog.pose} size="xs" floatIdle />
                  </div>
                  <div className="p-3 sm:p-4 flex items-center justify-between gap-1.5 flex-1">
                    <div className="min-w-0">
                      <p className={`hidden sm:block text-xs truncate ${subText}`}>{prog.subtitle}</p>
                      <div className="text-xs font-extrabold text-emerald-400 sm:mt-1">
                        {count} exercises
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 opacity-50 group-hover:translate-x-1 transition shrink-0" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Custom & Shared Workouts */}
        <div>
          <h3 className="text-xs sm:text-sm font-extrabold uppercase tracking-wider opacity-80 mb-3">
            My Custom & Shared Workouts
          </h3>
          {customWorkouts.length === 0 ? (
            <div className={`rounded-3xl border p-6 sm:p-7 text-center ${cardBg}`}>
              <p className={`text-xs sm:text-sm ${subText} mb-3`}>
                Build complete circuit routines from {EXERCISE_LIBRARY.length}+ exercises and share them with friends!
              </p>
              <button
                onClick={openNewBuilder}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-xs font-extrabold inline-flex items-center gap-1.5 shadow"
              >
                <Plus className="w-4 h-4" /> Open Workout Studio
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
              {customWorkouts.map((w) => (
                <button
                  key={w.id}
                  onClick={() => {
                    setSelectedWorkoutId(w.id);
                    setPage("detail");
                  }}
                  className={`group text-left rounded-3xl overflow-hidden border active:scale-[0.97] sm:hover:scale-[1.02] transition flex flex-col ${cardBg}`}
                >
                  <div className={`h-20 p-3 sm:p-4 bg-gradient-to-r ${w.gradient || COVER_THEMES[0].cls} flex items-center justify-between gap-1.5 text-white`}>
                    <div className="min-w-0">
                      <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider bg-black/25 px-2 py-0.5 rounded-full">
                        {w.tag || "Custom"}
                      </span>
                      <div className="text-sm sm:text-lg font-black truncate mt-1">{w.name}</div>
                    </div>
                    <ExerciseVisual pose={w.pose || "jumping_jacks"} size="xs" floatIdle />
                  </div>
                  <div className="p-3 sm:p-4 flex items-center justify-between">
                    <div className="min-w-0">
                      <div className={`text-xs font-bold ${subText}`}>{w.exercises?.length || 0} moves</div>
                      {w.shareCode && (
                        <div className="text-[10px] sm:text-[11px] font-bold text-cyan-400 mt-0.5 truncate">Code: {w.shareCode}</div>
                      )}
                    </div>
                    <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 opacity-50 group-hover:translate-x-1 transition shrink-0" />
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
