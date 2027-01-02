import React, { useState, useEffect, useRef, useMemo, lazy, Suspense } from "react";
import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  where,
  arrayUnion,
  arrayRemove,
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
import ExerciseVisual from "./components/ExerciseVisual";
import ExerciseAnimation from "./components/exercise/ExerciseAnimation";
import ViewSkeleton from "./components/ViewSkeleton";
import { AnimationErrorBoundary } from "./components/ErrorBoundary";
import BmiModal from "./components/BmiModal";
import GlassSelect from "./components/GlassSelect";
import { calculateBmiData } from "./utils/bmi";
import { playWorkoutBeep } from "./utils/audio";
import { getTodayKey, formatLocalDateKey } from "./utils/date";
import { compressImageFile } from "./utils/image";
import {
  makeShareCode,
  mergeCloudAndLocalPending,
  readJsonStorage,
  writeJsonStorage,
} from "./utils/offlineSync";
import {
  computeStreak,
  getFitnessStorageKey,
  getLevelInfo,
  syncFitnessAndLeaderboard,
} from "./utils/xpSync";
import {
  SCHEMA_VERSION,
  mergeFitnessStats,
  migrateAllLegacyProgress,
} from "./utils/progressMigration";
import {
  getDifficultyRequiredLevel,
  getEffectiveDifficultyForUser,
  getExerciseRequiredLevel,
  getProgramRequiredLevel,
  isAllUnlocked,
  isDifficultyUnlocked,
  isExerciseUnlocked,
  isProgramUnlocked,
} from "./utils/levelUnlock";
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
  Cloud,
  BookOpen,
  Lock,
  LogOut,
  RotateCcw,
  Unlock,
} from "lucide-react";
import EditExerciseModal from "./components/EditExerciseModal";
import FitnessHubView from "./components/FitnessHubView";
import BreathworkModal from "./components/BreathworkModal";

const CalisthenicsGuide = lazy(() => import("./components/CalisthenicsGuide"));

function getWeekDays() {
  const now = new Date();
  const day = now.getDay();
  const diffToMon = day === 0 ? -6 : 1 - day;
  const monday = new Date(now);
  monday.setDate(now.getDate() + diffToMon);
  const labels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const today = getTodayKey();
  return labels.map((label, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    const key = formatLocalDateKey(d);
    return { label, key, isToday: key === today };
  });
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
    if (
      typeof window !== "undefined" &&
      typeof Notification !== "undefined" &&
      "Notification" in window &&
      Notification.permission === "granted"
    ) {
      new Notification(title, { body });
    }
  } catch {}
}

const DEFAULT_BMI_PROFILE = {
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

function createDefaultStats() {
  return {
    xp: 0,
    weeklyGoal: 4,
    difficulty: "easy",
    completedDates: [],
    totalWorkouts: 0,
    bmiProfile: DEFAULT_BMI_PROFILE,
    weightHistory: [],
    masteredSkills: [],
    exerciseOverrides: {},
    programOverrides: {},
    skillOverrides: {},
    devUnlockAll: false,
    schemaVersion: SCHEMA_VERSION,
  };
}

export default function ExerciseMode({
  user,
  isGuest = false,
  isLight = false,
  isMobile = false,
  notifyExternal,
  playAlarmSound,
  privacyReady = false,
  hideLeaderboard = false,
}) {
  const storageKey = getFitnessStorageKey(user?.uid);
  const customLocalKey = `todo_sync_custom_workouts_v5_${user?.uid || "guest"}`;

  const [page, setPage] = useState("hub"); // "hub" | "detail" | "player" | "builder" | "calisthenics" | "library"
  const [selectedWorkoutId, setSelectedWorkoutId] = useState(null);
  const [editingWorkoutId, setEditingWorkoutId] = useState(null);
  const [editingPresetKey, setEditingPresetKey] = useState(null); // `${progId}:${difficulty}` when editing a built-in program directly
  const [editExTarget, setEditExTarget] = useState(null); // { scope: "library"|"detail"|"draft"|"calisthenics", exercise, index }
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [showBmiModal, setShowBmiModal] = useState(false);
  const [showBreathwork, setShowBreathwork] = useState(false);
  const [cloudSynced, setCloudSynced] = useState(false);
  const [hubFilled, setHubFilled] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [saveMsg, setSaveMsg] = useState("");
  const [diffLockMsg, setDiffLockMsg] = useState("");
  const [mobileBuilderPane, setMobileBuilderPane] = useState("moves"); // "setup" | "moves" | "circuit"

  useEffect(() => {
    const id = requestAnimationFrame(() => setTimeout(() => setHubFilled(true), 60));
    return () => cancelAnimationFrame(id);
  }, []);

  const [stats, setStats] = useState(() => migrateAllLegacyProgress(user?.uid));
  const statsRef = useRef(stats);
  statsRef.current = stats;

  const [editingGoal, setEditingGoal] = useState(false);

  const pushStatsToCloud = (nextStats) => {
    syncFitnessAndLeaderboard(user, isGuest, nextStats, {
      privacyReady,
      hideFromLeaderboard: hideLeaderboard,
    }).catch(() => {});
  };

  const updateStats = (updater) => {
    setStats((prev) => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      writeJsonStorage(storageKey, next);
      try {
        window.dispatchEvent(new CustomEvent("todo-sync-fitness-updated", { detail: { uid: user?.uid || "guest" } }));
      } catch {}
      pushStatsToCloud(next);
      return next;
    });
  };

  // Reload & sync fitness profile on user change + listen to global unlock/progress events
  useEffect(() => {
    const local = migrateAllLegacyProgress(user?.uid);
    setStats(local);

    const onFitnessExternalUpdate = () => {
      const latest = readJsonStorage(storageKey, null);
      if (latest) {
        setStats((prev) => ({
          ...createDefaultStats(),
          ...prev,
          ...latest,
          devUnlockAll: Boolean(latest.devUnlockAll),
        }));
      }
    };
    window.addEventListener("todo-sync-fitness-updated", onFitnessExternalUpdate);

    if (!user || isGuest) {
      setCloudSynced(false);
      return () => window.removeEventListener("todo-sync-fitness-updated", onFitnessExternalUpdate);
    }

    const profileRef = doc(db, "fitnessProfiles", user.uid);
    const unsub = onSnapshot(
      profileRef,
      (snap) => {
        if (snap.exists()) {
          const remote = snap.data();
          setStats((prev) => {
            const merged = mergeFitnessStats(prev, remote);
            writeJsonStorage(storageKey, merged);
            return merged;
          });
          setCloudSynced(true);
        } else {
          pushStatsToCloud(statsRef.current);
          setCloudSynced(true);
        }
      },
      () => setCloudSynced(false)
    );
    return () => {
      window.removeEventListener("todo-sync-fitness-updated", onFitnessExternalUpdate);
      unsub();
    };
  }, [user, isGuest, storageKey]);

  const bmiProfile = { ...DEFAULT_BMI_PROFILE, ...stats.bmiProfile };
  const bmiResult = calculateBmiData(bmiProfile);

  const handleUpdateBmiProfile = (nextProfile) => {
    updateStats((prev) => ({ ...prev, bmiProfile: nextProfile }));
  };

  const handleLogWeight = (entry) => {
    updateStats((prev) => ({
      ...prev,
      weightHistory: [...(prev.weightHistory || []).filter((e) => e.date !== entry.date), entry].slice(-60),
    }));
  };

  const handleDeleteWeightEntry = (id) => {
    updateStats((prev) => ({
      ...prev,
      weightHistory: (prev.weightHistory || []).filter((e) => e.id !== id),
    }));
  };

  const handleToggleMasteredSkill = (skill) => {
    updateStats((prev) => {
      const current = Array.isArray(prev.masteredSkills) ? prev.masteredSkills : [];
      const already = current.includes(skill.id);
      return {
        ...prev,
        masteredSkills: already ? current.filter((id) => id !== skill.id) : [...current, skill.id],
        xp: Math.max(0, (prev.xp || 0) + (already ? -skill.xp : skill.xp)),
      };
    });
  };

  const [customWorkouts, setCustomWorkouts] = useState(() => readJsonStorage(customLocalKey, []));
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

  // Player state (with flat round-aware queue for accurate per-exercise sets!)
  const [sessionQueue, setSessionQueue] = useState([]);
  const [stepIndex, setStepIndex] = useState(0);
  const [isRoundBreak, setIsRoundBreak] = useState(false);
  const [phase, setPhase] = useState("work"); // "work" | "rest" | "done"
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [phaseTotalSeconds, setPhaseTotalSeconds] = useState(30);
  const [isPaused, setIsPaused] = useState(false);
  const [animSpeed, setAnimSpeed] = useState(1);
  const [sessionXp, setSessionXp] = useState(0);
  const [leveledUpTo, setLeveledUpTo] = useState(null);
  const handledZeroRef = useRef(false);

  useEffect(() => {
    setCustomWorkouts(readJsonStorage(customLocalKey, []));
    if (!user || isGuest) return;
    const q = query(collection(db, "workouts"), where("members", "array-contains", user.uid));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const cloud = snap.docs
          .map((d) => ({ id: d.id, ...d.data(), isCustom: true }))
          .filter((w) => Array.isArray(w.exercises) && w.exercises.length > 0);
        const latestLocal = readJsonStorage(customLocalKey, []);
        const merged = mergeCloudAndLocalPending(cloud, latestLocal, "local-");
        setCustomWorkouts(merged);
        writeJsonStorage(customLocalKey, merged);
      },
      () => {}
    );
    return () => unsub();
  }, [user, isGuest, customLocalKey]);

  const effectiveLibrary = useMemo(
    () =>
      EXERCISE_LIBRARY.map((ex) =>
        stats.exerciseOverrides?.[ex.id]
          ? { ...ex, ...stats.exerciseOverrides[ex.id] }
          : ex
      ),
    [stats.exerciseOverrides]
  );

  const levelInfo = getLevelInfo(stats.xp);
  const userLevel = levelInfo.level;
  const allUnlocked = isAllUnlocked(stats);
  const effectiveDiffKey = getEffectiveDifficultyForUser(stats.difficulty, userLevel, allUnlocked);

  const getEffectiveWorkoutExercises = (workout, diff = effectiveDiffKey) => {
    if (!workout) return [];
    if (!workout.isCustom) {
      const ovKey = `${workout.id}:${diff}`;
      if (Array.isArray(stats.programOverrides?.[ovKey])) {
        return stats.programOverrides[ovKey];
      }
    }
    return getProgramExercises(workout, diff).map((ex) =>
      stats.exerciseOverrides?.[ex.id] ? { ...ex, ...stats.exerciseOverrides[ex.id] } : ex
    );
  };

  const allWorkouts = useMemo(() => [...PROGRAMS, ...customWorkouts], [customWorkouts]);
  const activeWorkout = allWorkouts.find((w) => w.id === selectedWorkoutId) || null;
  const activePresetOverrideKey =
    activeWorkout && !activeWorkout.isCustom ? `${activeWorkout.id}:${effectiveDiffKey}` : null;
  const isPresetCustomized = Boolean(
    activePresetOverrideKey && Array.isArray(stats.programOverrides?.[activePresetOverrideKey])
  );
  const activeExercises = useMemo(
    () => getEffectiveWorkoutExercises(activeWorkout, effectiveDiffKey),
    [activeWorkout, effectiveDiffKey, stats.programOverrides, stats.exerciseOverrides]
  );

  const isPresetTiered = Boolean(activeWorkout?.tieredExercises) && !isPresetCustomized;
  const isMobilityOnly = activeWorkout?.tag === "Warm-Up" || activeWorkout?.tag === "Cool-Down";

  const totalRounds = !activeWorkout
    ? 1
    : isMobilityOnly
    ? 1
    : isPresetTiered
    ? DIFFICULTIES[effectiveDiffKey]?.rounds || 3
    : Math.max(1, ...activeExercises.map((e) => Number(e.sets) || 1));

  // Build exact step queue honoring per-exercise set counts for custom workouts
  const buildWorkoutQueue = () => {
    const steps = [];
    for (let r = 1; r <= totalRounds; r++) {
      for (const ex of activeExercises) {
        const exSetCount = isPresetTiered || isMobilityOnly ? totalRounds : Math.max(1, Number(ex.sets) || 1);
        if (r <= exSetCount) {
          steps.push({ round: r, exSetTotal: exSetCount, ex });
        }
      }
    }
    return steps;
  };

  const streak = computeStreak(stats.completedDates);
  const weekDays = getWeekDays();
  const completedThisWeek = weekDays.filter((d) => (stats.completedDates || []).includes(d.key)).length;
  const weekPct = Math.min(100, Math.round((completedThisWeek / Math.max(1, stats.weeklyGoal || 4)) * 100));
  const streakPct = Math.min(100, Math.round((Math.min(streak, 14) / 14) * 100));

  const triggerChime = () => {
    if (typeof playAlarmSound === "function") playAlarmSound();
    else playWorkoutBeep();
  };

  const currentStep = sessionQueue[stepIndex] || null;
  const currentEx = currentStep?.ex || null;

  const finishWorkoutSession = (earnedXp) => {
    const cfg = DIFFICULTIES[statsRef.current.difficulty] || DIFFICULTIES.medium;
    const bonusXp = Math.round(60 * cfg.xpMult);
    const totalEarned = earnedXp + bonusXp;
    const oldLevel = getLevelInfo(statsRef.current.xp).level;
    const today = getTodayKey();

    setSessionXp(totalEarned);
    updateStats((prev) => {
      const nextXp = (prev.xp || 0) + totalEarned;
      const newLevel = getLevelInfo(nextXp).level;
      if (newLevel > oldLevel) setLeveledUpTo(newLevel);
      const dates = Array.isArray(prev.completedDates) ? prev.completedDates : [];
      return {
        ...prev,
        xp: nextXp,
        totalWorkouts: (prev.totalWorkouts || 0) + 1,
        completedDates: dates.includes(today) ? dates : [...dates, today],
      };
    });

    triggerChime();
    sendBrowserAlert("Workout Complete! 🏆", `You earned +${totalEarned} XP!`, notifyExternal);
    speakCoach(`Awesome job! Workout complete. You earned ${totalEarned} X P.`, voiceEnabled);
    setPhase("done");
  };

  const handleCompleteExercise = (fromTimer = false) => {
    const step = sessionQueue[stepIndex];
    if (!step) return;
    const cfg = DIFFICULTIES[statsRef.current.difficulty] || DIFFICULTIES.medium;
    const updatedSessionXp = sessionXp + Math.round(15 * cfg.xpMult);
    setSessionXp(updatedSessionXp);

    const nextStep = sessionQueue[stepIndex + 1];
    if (!nextStep) {
      finishWorkoutSession(updatedSessionXp);
      return;
    }

    const roundChanged = nextStep.round > step.round;
    const restSec = roundChanged ? 45 : Math.max(5, Number(step.ex.rest) || 20);

    if (fromTimer || roundChanged) {
      triggerChime();
      sendBrowserAlert(
        roundChanged ? `Round ${step.round} Complete! 🎉` : "Exercise Done!",
        roundChanged
          ? `45s break before Round ${nextStep.round}`
          : `Rest ${restSec}s • Next: ${nextStep.ex.name}`,
        notifyExternal
      );
    }

    setStepIndex(stepIndex + 1);
    setIsRoundBreak(roundChanged);
    setPhase("rest");
    setIsPaused(false);
    setSecondsLeft(restSec);
    setPhaseTotalSeconds(restSec);
    handledZeroRef.current = false;
    speakCoach(
      roundChanged
        ? `Round ${step.round} complete! Take a 45 second break before Round ${nextStep.round}.`
        : `Rest ${restSec} seconds. Next up: ${nextStep.ex.name}.`,
      voiceEnabled
    );
  };

  // Pure countdown tick (no side effects inside state updater)
  useEffect(() => {
    if (page !== "player" || phase === "done" || isPaused || !currentEx) return;
    const needsTimer = phase === "rest" || (phase === "work" && currentEx.mode === "seconds");
    if (!needsTimer) return;

    handledZeroRef.current = false;
    const id = setInterval(() => {
      setSecondsLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(id);
  }, [page, phase, isPaused, stepIndex, currentEx]);

  // Countdown voice cues
  useEffect(() => {
    if (page !== "player" || phase === "done" || isPaused) return;
    if (secondsLeft > 0 && secondsLeft <= 3) {
      speakCoach(String(secondsLeft), voiceEnabled);
    }
  }, [secondsLeft, page, phase, isPaused, voiceEnabled]);

  // Handle phase completion exactly once when secondsLeft hits 0
  useEffect(() => {
    if (page !== "player" || phase === "done" || isPaused || !currentEx) return;
    const needsTimer = phase === "rest" || (phase === "work" && currentEx.mode === "seconds");
    if (!needsTimer || secondsLeft > 0 || handledZeroRef.current) return;

    handledZeroRef.current = true;
    if (phase === "rest") {
      triggerChime();
      sendBrowserAlert("Rest Over! 💪", `Up next: ${currentEx.name}`, notifyExternal);
      speakCoach(`Go! ${currentEx.name}`, voiceEnabled);
      setIsRoundBreak(false);
      setPhase("work");
      const nextSec = currentEx.mode === "seconds" ? currentEx.value : 0;
      setSecondsLeft(nextSec);
      setPhaseTotalSeconds(Math.max(1, nextSec));
    } else {
      handleCompleteExercise(true);
    }
  }, [secondsLeft, page, phase, isPaused, currentEx, currentStep, voiceEnabled]);

  const startWorkout = () => {
    const queue = buildWorkoutQueue();
    if (!queue.length) return;
    setSessionQueue(queue);
    setStepIndex(0);
    setIsRoundBreak(false);
    setPhase("work");
    setIsPaused(false);
    setSessionXp(0);
    setLeveledUpTo(null);
    handledZeroRef.current = false;
    const first = queue[0].ex;
    const startSec = first.mode === "seconds" ? first.value : 0;
    setSecondsLeft(startSec);
    setPhaseTotalSeconds(Math.max(1, startSec));
    setPage("player");
    speakCoach(
      `Starting ${activeWorkout.name}. First up: ${first.name}, ${
        first.mode === "seconds" ? `${first.value} seconds` : `${first.value} reps`
      }. Let's go!`,
      voiceEnabled
    );
  };

  const skipRest = () => {
    if (!currentEx) return;
    setIsRoundBreak(false);
    setPhase("work");
    setIsPaused(false);
    handledZeroRef.current = false;
    const sec = currentEx.mode === "seconds" ? currentEx.value : 0;
    setSecondsLeft(sec);
    setPhaseTotalSeconds(Math.max(1, sec));
    speakCoach(`Go! ${currentEx.name}. Let's go!`, voiceEnabled);
  };

  const openNewBuilder = () => {
    setEditingWorkoutId(null);
    setEditingPresetKey(null);
    setBuilderName("");
    setBuilderTag("Full Body");
    setBuilderGradient(COVER_THEMES[0].cls);
    setDraftExercises([]);
    setBuilderTab("library");
    setUploadError("");
    setPage("builder");
  };

  const openEditBuilder = (workout, asCopy = false) => {
    const list = getEffectiveWorkoutExercises(workout, effectiveDiffKey);
    if (!workout.isCustom && !asCopy) {
      setEditingWorkoutId(null);
      setEditingPresetKey(`${workout.id}:${effectiveDiffKey}`);
      setBuilderName(workout.name);
    } else {
      setEditingPresetKey(null);
      setEditingWorkoutId(asCopy ? null : workout.id);
      setBuilderName(asCopy ? `${workout.name} (${DIFFICULTIES[effectiveDiffKey].label} Copy)` : workout.name);
    }
    setBuilderTag(workout.tag || "Full Body");
    setBuilderGradient(workout.gradient || COVER_THEMES[0].cls);
    setDraftExercises(list.map((ex, i) => ({ ...ex, id: ex.id || `ed-${Date.now()}-${i}` })));
    setBuilderTab("library");
    setUploadError("");
    setPage("builder");
  };

  const addFromLibrary = (libEx) => {
    setDraftExercises((prev) => [
      ...prev,
      { ...libEx, id: `lib-${Date.now()}-${Math.random().toString(36).slice(2, 6)}` },
    ]);
  };

  const handleAddSkillToStudio = (skill) => {
    setDraftExercises((prev) => [
      ...prev,
      {
        id: `cali-${skill.id}-${Date.now()}`,
        name: skill.name,
        category: "Full Body",
        muscle: skill.muscles,
        difficulty: skill.tier === "beginner" || skill.tier === "novice" ? "easy" : skill.tier === "intermediate" ? "medium" : "hard",
        mode: skill.mode,
        value: skill.value,
        sets: skill.sets,
        rest: skill.rest,
        lowImpact: true,
        pose: skill.pose,
        tip: skill.cues[0] || skill.tip,
      },
    ]);
    if (!builderName) setBuilderName("My Calisthenics Routine");
    setSaveMsg(`Added "${skill.name}" to Workout Studio!`);
    setTimeout(() => setSaveMsg(""), 2400);
    setPage("builder");
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError("");
    try {
      const compressed = await compressImageFile(file);
      setExImageUrl(compressed);
    } catch (err) {
      setUploadError(err?.message || "Could not process image.");
    }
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
    setUploadError("");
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

  const persistCustomWorkoutUpdate = async (workout, nextExercises) => {
    const updatedPayload = {
      ...workout,
      exercises: nextExercises,
      subtitle: `${nextExercises.length} exercises • Custom routine`,
      updatedAt: Date.now(),
    };
    if (user && !isGuest && !String(workout.id).startsWith("local-")) {
      try {
        await updateDoc(doc(db, "workouts", workout.id), {
          exercises: nextExercises,
          subtitle: updatedPayload.subtitle,
          updatedAt: Date.now(),
        });
        return;
      } catch {}
    }
    const next = customWorkouts.map((w) => (w.id === workout.id ? updatedPayload : w));
    setCustomWorkouts(next);
    writeJsonStorage(customLocalKey, next);
  };

  const handleSaveExerciseEdit = async (updatedEx) => {
    if (!editExTarget) return;
    const { scope, index } = editExTarget;

    if (scope === "library") {
      updateStats((prev) => ({
        ...prev,
        exerciseOverrides: {
          ...(prev.exerciseOverrides || {}),
          [updatedEx.id]: updatedEx,
        },
      }));
    } else if (scope === "draft") {
      setDraftExercises((prev) => prev.map((item, i) => (i === index ? updatedEx : item)));
    } else if (scope === "calisthenics") {
      updateStats((prev) => ({
        ...prev,
        skillOverrides: {
          ...(prev.skillOverrides || {}),
          [updatedEx.id]: {
            name: updatedEx.name,
            mode: updatedEx.mode,
            value: updatedEx.value,
            sets: updatedEx.sets,
            rest: updatedEx.rest,
            pose: updatedEx.pose,
            imageUrl: updatedEx.imageUrl || "",
            tip: updatedEx.tip,
          },
        },
      }));
    } else if (scope === "detail" && activeWorkout) {
      const nextList = activeExercises.map((item, i) => (i === index ? updatedEx : item));
      if (!activeWorkout.isCustom) {
        const key = `${activeWorkout.id}:${stats.difficulty}`;
        updateStats((prev) => ({
          ...prev,
          programOverrides: {
            ...(prev.programOverrides || {}),
            [key]: nextList,
          },
        }));
      } else {
        await persistCustomWorkoutUpdate(activeWorkout, nextList);
      }
    }
    setEditExTarget(null);
  };

  const handleResetExerciseOverride = (ex) => {
    if (!ex?.id) return;
    if (editExTarget?.scope === "calisthenics") {
      updateStats((prev) => {
        const next = { ...(prev.skillOverrides || {}) };
        delete next[ex.id];
        return { ...prev, skillOverrides: next };
      });
      return;
    }
    updateStats((prev) => {
      const next = { ...(prev.exerciseOverrides || {}) };
      delete next[ex.id];
      return { ...prev, exerciseOverrides: next };
    });
  };

  const resetPresetWorkout = (workout) => {
    const key = `${workout.id}:${stats.difficulty}`;
    updateStats((prev) => {
      const next = { ...(prev.programOverrides || {}) };
      delete next[key];
      return { ...prev, programOverrides: next };
    });
  };

  const saveBuilderWorkout = async () => {
    if (!builderName.trim() || draftExercises.length === 0) return;

    // Direct save for built-in preset routine edits
    if (editingPresetKey) {
      const progId = editingPresetKey.split(":")[0];
      updateStats((prev) => ({
        ...prev,
        programOverrides: {
          ...(prev.programOverrides || {}),
          [editingPresetKey]: draftExercises,
        },
      }));
      setEditingPresetKey(null);
      setSelectedWorkoutId(progId);
      setPage("detail");
      return;
    }

    const existing = customWorkouts.find((w) => w.id === editingWorkoutId);
    const code = existing?.shareCode || makeShareCode();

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
      } catch {
        setSaveMsg("Saved locally — will sync when online.");
        setTimeout(() => setSaveMsg(""), 2600);
      }
    }

    if (editingWorkoutId) {
      const next = customWorkouts.map((w) => (w.id === editingWorkoutId ? { ...payload, id: editingWorkoutId } : w));
      setCustomWorkouts(next);
      writeJsonStorage(customLocalKey, next);
      setSelectedWorkoutId(editingWorkoutId);
    } else {
      const localObj = { ...payload, id: `local-${Date.now()}` };
      const next = [...customWorkouts, localObj];
      setCustomWorkouts(next);
      writeJsonStorage(customLocalKey, next);
      setSelectedWorkoutId(localObj.id);
    }
    setPage("detail");
  };

  const deleteCustomWorkout = async (workout) => {
    const isOwner = !workout.ownerId || workout.ownerId === (user?.uid || "guest");
    const msg = isOwner
      ? `Delete "${workout.name}" permanently?`
      : `Leave shared workout "${workout.name}"?`;
    if (!window.confirm(msg)) return;

    if (user && !isGuest && !String(workout.id).startsWith("local-")) {
      try {
        if (isOwner) {
          await deleteDoc(doc(db, "workouts", workout.id));
        } else {
          await updateDoc(doc(db, "workouts", workout.id), { members: arrayRemove(user.uid) });
        }
      } catch {
        setJoinMsg("Could not update workout right now.");
        return;
      }
    } else {
      const next = customWorkouts.filter((w) => w.id !== workout.id);
      setCustomWorkouts(next);
      writeJsonStorage(customLocalKey, next);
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
    ? "bg-white/95 border-slate-200 text-slate-900 shadow-sm"
    : "bg-slate-900/70 border-white/10 text-white backdrop-blur-md";
  const subText = isLight ? "text-slate-600" : "text-slate-300";
  const subtleBtn = isLight
    ? "bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200"
    : "bg-white/10 hover:bg-white/20 text-white border border-transparent";
  const inputCls = isLight
    ? "bg-white border-slate-300 text-slate-900 placeholder-slate-400"
    : "bg-white/10 border-white/15 text-white placeholder-slate-400";

  const filteredLibrary = effectiveLibrary.filter((ex) => {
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

  const bmiModal = (
    <BmiModal
      open={showBmiModal}
      onClose={() => setShowBmiModal(false)}
      isLight={isLight}
      bmiProfile={bmiProfile}
      onUpdateProfile={handleUpdateBmiProfile}
      weightHistory={stats.weightHistory || []}
      onLogWeight={handleLogWeight}
      onDeleteWeightEntry={handleDeleteWeightEntry}
      onStartSuggestedPlan={(res) => {
        updateStats((s) => ({ ...s, difficulty: res.suggestedDiff }));
        setSelectedWorkoutId(res.suggestedProgramId);
        setShowBmiModal(false);
        setPage("detail");
      }}
    />
  );

  const isTargetOverridden = Boolean(
    editExTarget &&
      ((editExTarget.scope === "library" && stats.exerciseOverrides?.[editExTarget.exercise?.id]) ||
        (editExTarget.scope === "calisthenics" && stats.skillOverrides?.[editExTarget.exercise?.id]))
  );

  const editExerciseModal = (
    <EditExerciseModal
      open={Boolean(editExTarget)}
      exercise={editExTarget?.exercise}
      isOverridden={isTargetOverridden}
      isLight={isLight}
      onClose={() => setEditExTarget(null)}
      onSave={handleSaveExerciseEdit}
      onResetDefault={handleResetExerciseOverride}
    />
  );

  // ==========================================================
  // ALL EXERCISES LIBRARY MANAGER (EDIT ALL 100+ MOVES)
  // ==========================================================
  if (page === "library") {
    const customOverrideCount = Object.keys(stats.exerciseOverrides || {}).length;
    return (
      <div className="flex-1 h-full overflow-y-auto overscroll-contain px-3.5 md:px-6 py-3 md:py-4 pb-6 md:pb-28">
        {animKeyframes}
        {editExerciseModal}
        <div className="max-w-6xl mx-auto space-y-3 md:space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 md:gap-3">
            <button
              onClick={() => setPage("hub")}
              className={`flex items-center gap-1.5 px-3 py-1.5 md:px-3.5 md:py-2 rounded-xl text-xs font-extrabold transition ${subtleBtn}`}
            >
              <ArrowLeft className="w-4 h-4" /> Back to Hub
            </button>
            {customOverrideCount > 0 && (
              <button
                onClick={() => updateStats((prev) => ({ ...prev, exerciseOverrides: {} }))}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 ${subtleBtn}`}
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset All ({customOverrideCount})
              </button>
            )}
          </div>

          <div className={`rounded-3xl border p-3.5 md:p-5 space-y-3 md:space-y-4 ${cardBg}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <h2 className="text-lg md:text-2xl font-black">All Exercises ({effectiveLibrary.length})</h2>
                <p className={`text-xs mt-0.5 hidden md:block ${subText}`}>
                  Edit any exercise&apos;s name, reps/seconds, sets, rest, animation pose, photo, or coaching tip. Changes sync across your account.
                </p>
              </div>
              <button
                onClick={openNewBuilder}
                className="px-3 py-1.5 md:px-3.5 md:py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-xs font-extrabold flex items-center gap-1.5 shadow shrink-0"
              >
                <Plus className="w-4 h-4" /> New Routine
              </button>
            </div>

            <div className="relative">
              <Search className="w-4 h-4 absolute left-3.5 top-3 opacity-50" />
              <input
                value={libSearch}
                onChange={(e) => setLibSearch(e.target.value)}
                placeholder="Search any of the 100+ exercises..."
                className={`w-full pl-10 pr-4 py-2 md:py-2.5 rounded-xl border text-sm outline-none ${inputCls}`}
              />
            </div>

            <div className="flex flex-nowrap overflow-x-auto no-scrollbar pb-1 md:pb-0 md:flex-wrap gap-1.5">
              {STUDIO_CATEGORIES.map((c) => (
                <button
                  key={c}
                  onClick={() => setLibCategory(c)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition shrink-0 whitespace-nowrap ${
                    libCategory === c ? "bg-emerald-600 text-white" : subtleBtn
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filteredLibrary.map((ex) => {
                const edited = Boolean(stats.exerciseOverrides?.[ex.id]);
                const unlocked = isExerciseUnlocked(ex, userLevel, allUnlocked);
                const reqLv = getExerciseRequiredLevel(ex);
                return (
                  <div
                    key={ex.id}
                    className={`p-3.5 rounded-2xl border flex items-center gap-3 transition ${
                      !unlocked
                        ? isLight
                          ? "bg-slate-100/70 border-slate-200 opacity-75"
                          : "bg-white/[0.03] border-white/10 opacity-75"
                        : edited
                        ? isLight
                          ? "bg-amber-50/70 border-amber-300"
                          : "bg-amber-500/10 border-amber-400/35"
                        : isLight
                        ? "bg-slate-50 border-slate-200"
                        : "bg-white/5 border-white/10"
                    }`}
                  >
                    <ExerciseVisual pose={ex.pose} name={ex.name} category={ex.category || ex.muscle} imageUrl={ex.imageUrl} size="sm" isLight={isLight} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-bold text-sm truncate">{ex.name}</span>
                        {!unlocked && (
                          <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-500 flex items-center gap-0.5 shrink-0">
                            <Lock className="w-2.5 h-2.5" /> Lv. {reqLv}
                          </span>
                        )}
                        {edited && (
                          <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-500 shrink-0">
                            Edited
                          </span>
                        )}
                      </div>
                      <div className={`text-[11px] mt-0.5 ${subText}`}>
                        {ex.category} • {ex.value} {ex.mode === "seconds" ? "s" : "reps"} × {ex.sets} sets • {ex.rest}s rest
                      </div>
                    </div>
                    <button
                      onClick={() => setEditExTarget({ scope: "library", exercise: ex })}
                      className={`px-3 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1 shrink-0 ${subtleBtn}`}
                    >
                      <Edit3 className="w-3.5 h-3.5 text-cyan-500" /> Edit
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================================
  // CALISTHENICS MASTERY GUIDE (BEGINNER -> MASTER)
  // ==========================================================
  if (page === "calisthenics") {
    return (
      <>
        {animKeyframes}
        {editExerciseModal}
        <Suspense fallback={<ViewSkeleton isLight={isLight} />}>
          <CalisthenicsGuide
            isLight={isLight}
            isMobile={isMobile}
            masteredSkills={stats.masteredSkills || []}
            skillOverrides={stats.skillOverrides || {}}
            userLevel={userLevel}
            allUnlocked={allUnlocked}
            onToggleMastered={handleToggleMasteredSkill}
            onAddSkillToStudio={handleAddSkillToStudio}
            onEditSkill={(skill) => setEditExTarget({ scope: "calisthenics", exercise: skill })}
            onResetSkillOverride={(skillId) =>
              updateStats((prev) => {
                const next = { ...(prev.skillOverrides || {}) };
                delete next[skillId];
                return { ...prev, skillOverrides: next };
              })
            }
            onBack={() => setPage("hub")}
          />
        </Suspense>
      </>
    );
  }

  // ==========================================================
  // SCREEN 3: PER-EXERCISE SET-AWARE WORKOUT PLAYER
  // ==========================================================
  if (page === "player" && activeWorkout) {
    if (phase === "done") {
      return (
        <div className="flex-1 h-full overflow-y-auto overscroll-contain px-3.5 md:px-4 py-4 md:py-8 pb-6 md:pb-8">
          {animKeyframes}
          <div className={`max-w-xl mx-auto rounded-3xl border p-5 md:p-8 text-center ${cardBg}`}>
            <div className="w-20 h-20 md:w-24 md:h-24 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center mx-auto mb-4 md:mb-5 shadow-xl shadow-orange-500/30">
              <Trophy className="w-10 h-10 md:w-12 md:h-12 text-white" />
            </div>
            <h2 className="text-2xl md:text-3xl font-extrabold mb-1">Workout Crushed!</h2>
            <p className={`${subText} mb-5 md:mb-6 text-sm md:text-base`}>
              <strong>{activeWorkout.name}</strong> • {(DIFFICULTIES[effectiveDiffKey] || DIFFICULTIES[stats.difficulty] || DIFFICULTIES.easy).label} ({sessionQueue.length} sets)
            </p>

            {leveledUpTo && (
              <div
                className={`mb-5 md:mb-6 p-3.5 md:p-4 rounded-2xl border animate-bounce ${
                  isLight
                    ? "bg-fuchsia-100 border-fuchsia-300 text-fuchsia-900"
                    : "bg-gradient-to-r from-violet-600/30 to-fuchsia-600/30 border-fuchsia-400/40 text-fuchsia-300"
                }`}
              >
                <div className="flex items-center justify-center gap-2 font-bold text-base md:text-lg">
                  <Sparkles className="w-5 h-5" /> LEVEL UP! Level {leveledUpTo} Unlocked!
                </div>
              </div>
            )}

            <div className="grid grid-cols-3 gap-2.5 md:gap-3 mb-5 md:mb-7">
              <div className="p-3 md:p-3.5 rounded-2xl bg-emerald-500/15 border border-emerald-500/25">
                <div className="text-[11px] md:text-xs uppercase opacity-75">XP Earned</div>
                <div className="text-xl md:text-2xl font-black text-emerald-500">+{sessionXp}</div>
              </div>
              <div className="p-3 md:p-3.5 rounded-2xl bg-orange-500/15 border border-orange-500/25">
                <div className="text-[11px] md:text-xs uppercase opacity-75">Streak</div>
                <div className="text-xl md:text-2xl font-black text-orange-500">{streak} 🔥</div>
              </div>
              <div className="p-3 md:p-3.5 rounded-2xl bg-violet-500/15 border border-violet-500/25">
                <div className="text-[11px] md:text-xs uppercase opacity-75">Level</div>
                <div className="text-xl md:text-2xl font-black text-violet-500">Lv. {levelInfo.level}</div>
              </div>
            </div>

            <button
              onClick={() => setPage("hub")}
              className="w-full py-3.5 md:py-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-extrabold text-sm md:text-base hover:opacity-95 transition"
            >
              Back to Exercise Hub
            </button>
          </div>
        </div>
      );
    }

    if (!currentEx) return null;
    const progressPct = Math.round(((stepIndex + 1) / Math.max(1, sessionQueue.length)) * 100);
    const ringPct = Math.min(100, Math.max(0, (secondsLeft / Math.max(1, phaseTotalSeconds)) * 100));
    const dashOffset = 283 - (283 * ringPct) / 100;
    const nextUpEx = sessionQueue[stepIndex + 1]?.ex || null;

    return (
      <div className="flex-1 h-full overflow-y-auto overscroll-contain px-3.5 md:px-4 py-2.5 md:py-4 pb-6 md:pb-16">
        {animKeyframes}
        <div className="max-w-3xl mx-auto space-y-2.5 md:space-y-4">
          {/* Top Bar */}
          <div className="flex items-center justify-between gap-2">
            <button
              onClick={() => {
                window.speechSynthesis?.cancel();
                setPage("detail");
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 md:px-3.5 md:py-2 rounded-xl text-xs font-extrabold transition ${subtleBtn}`}
            >
              <ArrowLeft className="w-4 h-4" /> Exit
            </button>

            <div className="flex items-center gap-2 px-3 py-1 md:px-3.5 md:py-1.5 rounded-full bg-white/10 border border-white/15 text-xs font-black tracking-wide">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>
                Exercise {stepIndex + 1} / {sessionQueue.length}
              </span>
            </div>

            <button
              onClick={() => setVoiceEnabled((v) => !v)}
              className={`flex items-center gap-1.5 px-3 py-1.5 md:py-2 rounded-xl text-xs font-bold transition ${subtleBtn}`}
            >
              {voiceEnabled ? <Volume2 className="w-4 h-4 text-emerald-500" /> : <VolumeX className="w-4 h-4 opacity-60" />}
              <span className="hidden md:inline">Voice</span>
            </button>
          </div>

          {/* Glowing Progress Rail */}
          <div className={`w-full h-1.5 md:h-2 rounded-full overflow-hidden ${isLight ? "bg-slate-200" : "bg-white/10"}`}>
            <div
              className="h-full bg-gradient-to-r from-cyan-400 via-emerald-400 to-indigo-500 transition-all duration-500 shadow-[0_0_12px_rgba(34,211,238,0.6)]"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          {/* Athletic Stage Card */}
          <div className="relative overflow-hidden rounded-[24px] md:rounded-[32px] border border-white/15 bg-gradient-to-br from-slate-900 via-indigo-950/90 to-slate-900 text-white p-4 md:p-9 flex flex-col items-center text-center shadow-2xl">
            <div className="pointer-events-none absolute -top-24 -left-16 w-72 h-72 rounded-full bg-cyan-500/20 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -right-16 w-72 h-72 rounded-full bg-emerald-500/20 blur-3xl" />

            {phase === "rest" ? (
              <div className="relative z-10 w-full flex flex-col items-center">
                <span className="px-3.5 py-1 rounded-full text-[11px] font-black uppercase tracking-widest bg-cyan-500/20 border border-cyan-400/35 text-cyan-200 mb-3 md:mb-5">
                  Recovery &amp; Breathe
                </span>

                <div className="relative w-36 h-36 md:w-48 md:h-48 flex items-center justify-center my-1">
                  <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="45" stroke="rgba(255,255,255,0.12)" strokeWidth="6" fill="none" />
                    <circle
                      cx="50"
                      cy="50"
                      r="45"
                      stroke={isRoundBreak ? "#f59e0b" : "#22d3ee"}
                      strokeWidth="6"
                      strokeLinecap="round"
                      fill="none"
                      strokeDasharray="283"
                      strokeDashoffset={dashOffset}
                      className="transition-all duration-700"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className={`text-4xl md:text-5xl font-black tabular-nums ${isRoundBreak ? "text-amber-300" : "text-cyan-300"}`}>
                      {secondsLeft}s
                    </span>
                    <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-300 mt-1">
                      Rest Timer
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3 mt-3 md:mt-5 mb-4 md:mb-6 px-3.5 py-2 md:px-4 md:py-2.5 rounded-2xl bg-white/10 border border-white/10">
                  <ExerciseVisual pose={currentEx.pose} name={currentEx.name} category={currentEx.category || currentEx.muscle} imageUrl={currentEx.imageUrl} size="sm" floatIdle isLight={false} />
                  <div className="text-left">
                    <div className="text-[10px] font-extrabold uppercase tracking-wider text-cyan-300">Next Exercise</div>
                    <div className="text-sm font-black">{currentEx.name}</div>
                    <div className="text-[11px] text-slate-300">
                      {currentEx.mode === "seconds" ? `${currentEx.value} sec` : `${currentEx.value} reps`}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 md:gap-3 w-full max-w-sm">
                  <button
                    onClick={() => {
                      setSecondsLeft((s) => s + 15);
                      setPhaseTotalSeconds((t) => t + 15);
                    }}
                    className="flex-1 py-3 md:py-3.5 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/15 font-extrabold text-sm transition"
                  >
                    +15s Rest
                  </button>
                  <button
                    onClick={skipRest}
                    className="flex-1 py-3 md:py-3.5 rounded-2xl bg-gradient-to-r from-cyan-400 to-emerald-400 text-slate-950 font-black text-sm flex items-center justify-center gap-1.5 shadow-lg hover:scale-[1.02] transition"
                  >
                    Skip Rest <SkipForward className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="relative z-10 w-full flex flex-col items-center">
                <div className="flex flex-wrap items-center justify-center gap-2 mb-3 md:mb-5">
                  <span className="px-3.5 py-1 rounded-full text-[11px] font-black uppercase tracking-wider bg-emerald-500/20 border border-emerald-400/35 text-emerald-300">
                    {currentEx.mode === "seconds" ? `${currentEx.value}s Hold` : `${currentEx.value} Reps`}
                  </span>
                  {currentEx.lowImpact && (
                    <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-sky-500/20 border border-sky-400/30 text-sky-300">
                      Low Impact
                    </span>
                  )}
                </div>

                {/* Human Athlete Stage (frameless circular arena) */}
                <div className="relative w-44 h-44 md:w-72 md:h-72 flex items-center justify-center rounded-full bg-gradient-to-b from-white/[0.06] to-transparent shadow-[inset_0_0_40px_rgba(34,211,238,0.08)]">
                  {currentEx.mode === "seconds" && (
                    <svg className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none" viewBox="0 0 100 100">
                      <circle cx="50" cy="50" r="46" stroke="rgba(255,255,255,0.09)" strokeWidth="3.2" fill="none" />
                      <circle
                        cx="50"
                        cy="50"
                        r="46"
                        stroke="#22d3ee"
                        strokeWidth="3.2"
                        strokeLinecap="round"
                        fill="none"
                        strokeDasharray="289"
                        strokeDashoffset={289 - (289 * ringPct) / 100}
                        className="transition-all duration-700"
                      />
                    </svg>
                  )}
                  <AnimationErrorBoundary resetKey={`${currentEx.id || ""}:${currentEx.pose || ""}:${currentEx.name || ""}`} size="lg" frameless isLight={false}>
                    <ExerciseAnimation exercise={currentEx} isPlaying={!isPaused} playbackRate={animSpeed} size="lg" frameless isLight={false} />
                  </AnimationErrorBoundary>
                </div>

                {/* Form inspection playback controls (0.5x slow-mo / 1x + Pause/Play) */}
                <div className="mt-2.5 inline-flex items-center gap-1 rounded-full bg-white/8 border border-white/12 p-1 backdrop-blur-md">
                  <button
                    type="button"
                    onClick={() => setIsPaused((p) => !p)}
                    aria-label={isPaused ? "Play exercise animation" : "Pause exercise animation"}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold text-white/90 hover:bg-white/15 active:scale-[0.98] transition"
                  >
                    {isPaused ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
                    <span>{isPaused ? "Play" : "Pause"}</span>
                  </button>
                  <span className="h-3.5 w-px bg-white/15" aria-hidden="true" />
                  {[0.5, 1].map((rate) => (
                    <button
                      key={rate}
                      type="button"
                      onClick={() => setAnimSpeed(rate)}
                      aria-label={`Set animation speed to ${rate}x`}
                      aria-pressed={animSpeed === rate}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold tabular-nums active:scale-[0.98] transition ${
                        animSpeed === rate
                          ? "bg-cyan-400/25 text-cyan-200 ring-1 ring-cyan-400/40"
                          : "text-white/60 hover:text-white hover:bg-white/10"
                      }`}
                    >
                      {rate === 0.5 ? "0.5×" : "1×"}
                    </button>
                  ))}
                </div>

                <h2 className="text-xl md:text-4xl font-black tracking-tight mt-3 md:mt-5">{currentEx.name}</h2>
                <p className="text-xs md:text-sm text-slate-300 mt-1 md:mt-1.5 max-w-md">{currentEx.tip}</p>

                {currentEx.mode === "seconds" ? (
                  <div className="mt-3.5 md:mt-6 w-full max-w-sm flex flex-col items-center">
                    <div className="text-5xl md:text-6xl font-black text-cyan-300 tabular-nums drop-shadow-[0_0_20px_rgba(34,211,238,0.45)] mb-3 md:mb-5">
                      {secondsLeft}s
                    </div>
                    <div className="flex items-center gap-2.5 md:gap-3 w-full">
                      <button
                        onClick={() => setIsPaused((p) => !p)}
                        className="flex-1 py-3 md:py-3.5 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/15 font-extrabold flex items-center justify-center gap-2 transition"
                      >
                        {isPaused ? <Play className="w-5 h-5" /> : <Pause className="w-5 h-5" />}
                        {isPaused ? "Resume" : "Pause"}
                      </button>
                      <button
                        onClick={() => handleCompleteExercise(false)}
                        className="flex-1 py-3 md:py-3.5 rounded-2xl bg-gradient-to-r from-cyan-400 to-emerald-400 text-slate-950 font-black flex items-center justify-center gap-2 shadow-lg hover:scale-[1.02] transition"
                      >
                        <Check className="w-5 h-5 stroke-[3]" /> Next
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="mt-3.5 md:mt-6 w-full max-w-sm">
                    <div className="text-5xl md:text-6xl font-black text-emerald-300 drop-shadow-[0_0_20px_rgba(52,211,153,0.4)] mb-0.5 md:mb-1">
                      {currentEx.value}
                    </div>
                    <div className="text-[11px] font-extrabold uppercase tracking-widest text-slate-400 mb-3 md:mb-5">
                      Target Reps
                    </div>
                    <button
                      onClick={() => handleCompleteExercise(false)}
                      className="w-full py-3.5 md:py-4 rounded-2xl bg-gradient-to-r from-emerald-400 to-teal-400 text-slate-950 font-black text-sm md:text-base flex items-center justify-center gap-2 shadow-xl shadow-emerald-500/25 hover:scale-[1.01] transition"
                    >
                      <CheckCircle2 className="w-5 h-5" /> Done — Next Exercise
                    </button>
                  </div>
                )}

                {nextUpEx && (
                  <div className="mt-4 md:mt-6 text-[11px] font-semibold text-slate-400 flex items-center gap-1.5">
                    <span>Up next:</span>
                    <span className="text-white font-extrabold">{nextUpEx.name}</span>
                  </div>
                )}
              </div>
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
    const queue = buildWorkoutQueue();
    const estMins = Math.max(
      4,
      Math.round(
        (queue.reduce((sum, s) => sum + (s.ex.mode === "seconds" ? s.ex.value : s.ex.value * 2.5) + s.ex.rest, 0) +
          Math.max(0, totalRounds - 1) * 45) /
          60
      )
    );
    const estCals = Math.round(estMins * (effectiveDiffKey === "hard" ? 9 : effectiveDiffKey === "medium" ? 7 : 5));
    const isOwner = !activeWorkout.ownerId || activeWorkout.ownerId === (user?.uid || "guest");
    const programLocked = Boolean(!activeWorkout.isCustom && !isProgramUnlocked(activeWorkout, userLevel, allUnlocked));
    const reqProgramLv = getProgramRequiredLevel(activeWorkout.id);

    return (
      <div className="flex-1 h-full overflow-y-auto overscroll-contain px-3.5 md:px-6 py-3 md:py-4 pb-6 md:pb-28">
        {animKeyframes}
        {bmiModal}
        {editExerciseModal}
        <div className="max-w-5xl mx-auto">
          <button
            onClick={() => {
              setDiffLockMsg("");
              setPage("hub");
            }}
            className="flex items-center gap-2 text-sm font-semibold opacity-80 hover:opacity-100 mb-3 md:mb-4"
          >
            <ArrowLeft className="w-4 h-4" /> All Programs
          </button>

          {programLocked && (
            <div className={`mb-3.5 md:mb-4 p-3.5 md:p-4 rounded-2xl border flex items-center gap-3 text-xs md:text-sm ${isLight ? "bg-amber-50 border-amber-300 text-amber-900" : "bg-amber-500/15 border-amber-500/35 text-amber-200"}`}>
              <Lock className="w-5 h-5 text-amber-500 shrink-0" />
              <div>
                <div className="font-black">Program Locked until Level {reqProgramLv} (You are Level {userLevel})</div>
                <div className="opacity-85 text-xs mt-0.5">
                  Complete unlocked Beginner workouts or tasks to earn XP and level up to unlock this program.
                </div>
              </div>
            </div>
          )}

          <div className={`rounded-3xl p-4 md:p-8 bg-gradient-to-r ${activeWorkout.gradient} text-white shadow-xl mb-4 md:mb-6`}>
            <div className="flex flex-wrap items-start justify-between gap-3 md:gap-4">
              <div>
                <span className="text-[11px] md:text-xs font-bold uppercase tracking-wider bg-black/25 px-2.5 md:px-3 py-1 rounded-full">
                  {isPresetTiered || isMobilityOnly ? "Circuit" : "Per-Exercise Sets"} • {totalRounds} {totalRounds === 1 ? "Round" : "Rounds"}
                  {isPresetCustomized ? " • Customized" : ""}
                </span>
                <h2 className="text-2xl md:text-4xl font-black mt-1.5 md:mt-2">{activeWorkout.name}</h2>
                <p className="text-white/90 text-xs md:text-sm mt-1">
                  {queue.length} total sets across {activeExercises.length} exercises.
                </p>
                <div className="flex flex-wrap items-center gap-1.5 md:gap-2.5 mt-3 md:mt-4 text-[11px] md:text-xs font-bold">
                  <span className="bg-black/25 px-2.5 md:px-3 py-1 md:py-1.5 rounded-full">{activeExercises.length} Exercises</span>
                  <span className="bg-black/25 px-2.5 md:px-3 py-1 md:py-1.5 rounded-full">{queue.length} Total Sets</span>
                  <span className="bg-black/25 px-2.5 md:px-3 py-1 md:py-1.5 rounded-full flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" /> ~{estMins} min
                  </span>
                  <span className="bg-black/25 px-2.5 md:px-3 py-1 md:py-1.5 rounded-full flex items-center gap-1">
                    <Flame className="w-3.5 h-3.5" /> ~{estCals} kcal
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => openEditBuilder(activeWorkout, false)}
                  className="px-3 py-1.5 md:px-3.5 md:py-2 rounded-xl bg-black/25 hover:bg-black/40 text-xs font-bold flex items-center gap-1.5 transition"
                >
                  <Edit3 className="w-4 h-4" /> Edit Routine
                </button>
                {!activeWorkout.isCustom && (
                  <button
                    onClick={() => openEditBuilder(activeWorkout, true)}
                    className="px-3 py-1.5 md:px-3.5 md:py-2 rounded-xl bg-black/25 hover:bg-black/40 text-xs font-bold flex items-center gap-1.5 transition"
                  >
                    <Copy className="w-4 h-4" /> Copy
                  </button>
                )}
                {isPresetCustomized && (
                  <button
                    onClick={() => resetPresetWorkout(activeWorkout)}
                    className="px-3 py-1.5 md:px-3.5 md:py-2 rounded-xl bg-black/25 hover:bg-black/40 text-xs font-bold flex items-center gap-1.5 transition"
                  >
                    <RotateCcw className="w-4 h-4" /> Reset
                  </button>
                )}
                {activeWorkout.shareCode && (
                  <button
                    onClick={() => copyShareCode(activeWorkout.shareCode)}
                    className="px-3 py-1.5 md:px-3.5 md:py-2 rounded-xl bg-black/25 hover:bg-black/40 text-xs font-bold flex items-center gap-1.5 transition"
                  >
                    {copiedCode ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
                    {copiedCode ? "Copied!" : `Code: ${activeWorkout.shareCode}`}
                  </button>
                )}
                {activeWorkout.isCustom && (
                  <button
                    onClick={() => deleteCustomWorkout(activeWorkout)}
                    className="p-2 rounded-xl bg-black/25 hover:bg-rose-600 transition"
                    title={isOwner ? "Delete workout" : "Leave shared workout"}
                    aria-label={isOwner ? "Delete workout" : "Leave shared workout"}
                  >
                    {isOwner ? <Trash2 className="w-4 h-4" /> : <LogOut className="w-4 h-4" />}
                  </button>
                )}
              </div>
            </div>

            {activeWorkout.tieredExercises && (
              <>
                <div className="flex flex-wrap items-center gap-2 mt-3.5 md:mt-5">
                  {Object.entries(DIFFICULTIES).map(([key, cfg]) => {
                    const diffUnlocked = isDifficultyUnlocked(key, userLevel, allUnlocked);
                    const reqDiffLv = getDifficultyRequiredLevel(key);
                    return (
                      <button
                        key={key}
                        onClick={() => {
                          if (!diffUnlocked) {
                            setDiffLockMsg(`${cfg.label} unlocks at Level ${reqDiffLv} (You are Level ${userLevel}). Complete workouts or tasks to earn XP!`);
                            return;
                          }
                          setDiffLockMsg("");
                          updateStats((s) => ({ ...s, difficulty: key }));
                        }}
                        className={`px-3.5 md:px-4 py-1.5 rounded-full text-xs font-extrabold transition flex items-center gap-1.5 whitespace-nowrap ${
                          effectiveDiffKey === key
                            ? "bg-white text-slate-900 shadow"
                            : diffUnlocked
                            ? "bg-black/25 text-white/90 hover:bg-black/35"
                            : "bg-black/20 text-white/65 border border-white/15"
                        }`}
                      >
                        {!diffUnlocked && <Lock className="w-3 h-3 shrink-0" />}
                        {cfg.label} ({getEffectiveWorkoutExercises(activeWorkout, key).length})
                      </button>
                    );
                  })}
                </div>
                {diffLockMsg && (
                  <div className="mt-2.5 px-3 py-2 rounded-xl bg-black/35 border border-white/20 text-xs font-bold text-amber-200 flex items-center gap-2">
                    <Lock className="w-3.5 h-3.5 shrink-0 text-amber-300" />
                    <span>{diffLockMsg}</span>
                  </div>
                )}
              </>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 md:gap-3.5 mb-5 md:mb-8">
            {activeExercises.map((ex, idx) => (
              <div
                key={ex.id || idx}
                className={`rounded-2xl border p-3 md:p-4 flex items-center gap-3 md:gap-3.5 hover:border-emerald-400/50 transition ${cardBg}`}
              >
                <ExerciseVisual pose={ex.pose} name={ex.name} category={ex.category || ex.muscle} imageUrl={ex.imageUrl} size="sm" active isLight={isLight} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-sm md:text-base truncate">
                      {idx + 1}. {ex.name}
                    </span>
                    {ex.lowImpact && (
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                          isLight ? "bg-sky-100 text-sky-800" : "bg-sky-500/20 text-sky-300"
                        }`}
                      >
                        Low Impact
                      </span>
                    )}
                  </div>
                  <div className={`text-xs mt-1 ${subText}`}>
                    <strong className="text-emerald-500">
                      {ex.mode === "seconds" ? `${ex.value} sec` : `${ex.value} reps`}
                    </strong>{" "}
                    × {isPresetTiered || isMobilityOnly ? totalRounds : ex.sets || 1} sets • {ex.rest}s rest
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setEditExTarget({
                      scope: "detail",
                      index: idx,
                      exercise: {
                        ...ex,
                        sets: isPresetTiered || isMobilityOnly ? totalRounds : ex.sets || 1,
                      },
                    })
                  }
                  className={`p-2 rounded-xl shrink-0 transition ${subtleBtn}`}
                  title="Edit this exercise"
                  aria-label={`Edit ${ex.name}`}
                >
                  <Edit3 className="w-4 h-4 text-cyan-500" />
                </button>
              </div>
            ))}
          </div>

          <div className="pt-2">
            <button
              disabled={programLocked}
              onClick={() => !programLocked && startWorkout()}
              className={`w-full py-3.5 md:py-4 rounded-2xl font-black text-base md:text-lg flex items-center justify-center gap-2 shadow-2xl transition ${
                programLocked
                  ? "bg-slate-600/80 text-white/80 cursor-not-allowed"
                  : "bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 text-white shadow-emerald-500/30 hover:scale-[1.01]"
              }`}
            >
              {programLocked ? (
                <>
                  <Lock className="w-5 h-5" /> UNLOCKS AT LEVEL {reqProgramLv}
                </>
              ) : (
                <>
                  <Play className="w-5 h-5 fill-current" /> START WORKOUT ({activeExercises.length} {activeExercises.length === 1 ? "EXERCISE" : "EXERCISES"} · {queue.length} {queue.length === 1 ? "SET" : "SETS"})
                </>
              )}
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
      <div className="flex-1 h-full overflow-y-auto overscroll-contain px-3.5 md:px-6 py-3 md:py-4 pb-6 md:pb-24">
        {animKeyframes}
        {editExerciseModal}
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-3 md:mb-4">
            <button
              onClick={() => {
                setEditingPresetKey(null);
                setPage(selectedWorkoutId ? "detail" : "hub");
              }}
              className="flex items-center gap-2 text-sm font-semibold opacity-80 hover:opacity-100"
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
            <button
              onClick={saveBuilderWorkout}
              disabled={!builderName.trim() || draftExercises.length === 0}
              className="px-4 md:px-5 py-2 md:py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-xs md:text-sm font-extrabold disabled:opacity-40 shadow-lg transition"
            >
              {editingPresetKey ? "Save Preset" : editingWorkoutId ? "Save Changes" : "Save & Open"} ({draftExercises.length})
            </button>
          </div>

          {saveMsg && (
            <div className="mb-3 px-4 py-2 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-500 text-xs font-bold">
              {saveMsg}
            </div>
          )}

          <div className="md:hidden grid grid-cols-3 gap-1.5 p-1 rounded-2xl border bg-black/10 border-white/10 mb-3">
            {[
              ["setup", "Setup"],
              ["moves", "Moves"],
              ["circuit", `Circuit (${draftExercises.length})`],
            ].map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setMobileBuilderPane(id)}
                className={`py-2 rounded-xl text-xs font-extrabold transition ${
                  mobileBuilderPane === id ? "bg-emerald-600 text-white shadow" : "opacity-75"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className={`rounded-3xl border p-3.5 md:p-5 mb-4 md:mb-5 ${cardBg} ${mobileBuilderPane === "setup" ? "block" : "hidden md:block"}`}>
            <h2 className="text-xl md:text-2xl font-black mb-3 md:mb-4">
              {editingPresetKey ? `Edit Preset (${(DIFFICULTIES[effectiveDiffKey] || DIFFICULTIES[stats.difficulty] || DIFFICULTIES.easy)?.label})` : editingWorkoutId ? "Edit Routine" : "Workout Studio"}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 md:gap-3 mb-3.5 md:mb-4">
              <input
                value={builderName}
                onChange={(e) => setBuilderName(e.target.value)}
                disabled={Boolean(editingPresetKey)}
                placeholder="Workout name (e.g., Morning Full Body)"
                className={`md:col-span-2 px-3.5 md:px-4 py-2.5 rounded-xl border text-sm font-semibold outline-none disabled:opacity-70 min-w-0 ${inputCls}`}
              />
              <GlassSelect
                value={builderTag}
                onChange={(val) => setBuilderTag(String(val))}
                ariaLabel="Workout category"
                isLight={isLight}
                accent="emerald"
                fullWidth
                options={STUDIO_CATEGORIES.filter((c) => c !== "All").map((c) => ({
                  value: c,
                  label: c,
                }))}
                buttonClassName={`w-full px-3.5 md:px-4 py-2.5 rounded-xl border text-sm font-semibold outline-none ${inputCls}`}
              />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className={`text-xs font-bold mr-1 ${subText}`}>Cover Theme:</span>
              {COVER_THEMES.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setBuilderGradient(t.cls)}
                  className={`h-7 px-3 rounded-full bg-gradient-to-r ${t.cls} text-white text-[11px] font-bold transition ${
                    builderGradient === t.cls ? "ring-2 ring-emerald-400 scale-105" : "opacity-65 hover:opacity-100"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 md:gap-5">
            <div className={`lg:col-span-7 rounded-3xl border p-3.5 md:p-5 ${cardBg} ${mobileBuilderPane === "moves" ? "block" : "hidden md:block"}`}>
              <div className="flex items-center gap-2 mb-3 md:mb-4">
                <button
                  onClick={() => setBuilderTab("library")}
                  className={`flex-1 py-2 md:py-2.5 rounded-xl text-xs font-extrabold transition ${
                    builderTab === "library" ? "bg-emerald-600 text-white" : subtleBtn
                  }`}
                >
                  Exercise Library ({effectiveLibrary.length})
                </button>
                <button
                  onClick={() => setBuilderTab("custom")}
                  className={`flex-1 py-2 md:py-2.5 rounded-xl text-xs font-extrabold transition ${
                    builderTab === "custom" ? "bg-violet-600 text-white" : subtleBtn
                  }`}
                >
                  + Create Custom Move
                </button>
              </div>

              {builderTab === "library" ? (
                <>
                  <div className="relative mb-2.5 md:mb-3">
                    <Search className="w-4 h-4 absolute left-3.5 top-3 opacity-50" />
                    <input
                      value={libSearch}
                      onChange={(e) => setLibSearch(e.target.value)}
                      placeholder="Search 100+ exercises..."
                      className={`w-full pl-10 pr-4 py-2 md:py-2.5 rounded-xl border text-sm outline-none ${inputCls}`}
                    />
                  </div>

                  <div className="flex flex-nowrap overflow-x-auto no-scrollbar pb-1 md:pb-0 md:flex-wrap gap-1.5 mb-2.5">
                    {STUDIO_CATEGORIES.map((c) => (
                      <button
                        key={c}
                        onClick={() => setLibCategory(c)}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition shrink-0 whitespace-nowrap ${
                          libCategory === c ? "bg-emerald-600 text-white" : subtleBtn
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
                            libDiff === d ? "bg-violet-600 text-white" : subtleBtn
                          }`}
                        >
                          {d}
                        </button>
                      ))}
                    </div>
                    <button
                      onClick={() => setOnlyLowImpact((v) => !v)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${
                        onlyLowImpact ? "bg-sky-600 text-white" : subtleBtn
                      }`}
                    >
                      {onlyLowImpact ? "✓ Low-Impact Only" : "Low-Impact Only"}
                    </button>
                  </div>

                  <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
                    {filteredLibrary.map((item) => {
                      const unlocked = isExerciseUnlocked(item, userLevel, allUnlocked);
                      const reqLv = getExerciseRequiredLevel(item);
                      return (
                        <div
                          key={item.id}
                          className={`flex items-center gap-3 p-2.5 rounded-2xl border transition ${
                            !unlocked
                              ? isLight
                                ? "bg-slate-100/70 border-slate-200 opacity-70"
                                : "bg-white/[0.03] border-white/10 opacity-70"
                              : isLight
                              ? "bg-slate-50 border-slate-200 hover:border-emerald-400/50"
                              : "bg-white/5 border-white/10 hover:border-emerald-400/50"
                          }`}
                        >
                          <ExerciseVisual pose={item.pose} name={item.name} category={item.category || item.muscle} imageUrl={item.imageUrl} size="sm" isLight={isLight} />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="font-bold text-sm truncate">{item.name}</span>
                              {!unlocked && (
                                <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-500 flex items-center gap-0.5">
                                  <Lock className="w-2.5 h-2.5" /> Lv. {reqLv}
                                </span>
                              )}
                            </div>
                            <div className={`text-[11px] flex flex-wrap items-center gap-1.5 ${subText}`}>
                              <span>{item.category}</span>
                              <span>•</span>
                              <span className="capitalize">{item.difficulty}</span>
                              <span>•</span>
                              <span>
                                {item.value} {item.mode === "seconds" ? "s" : "reps"}
                              </span>
                              {item.lowImpact && <span className="text-sky-500 font-semibold">• Low Impact</span>}
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => setEditExTarget({ scope: "library", exercise: item })}
                              className={`p-1.5 rounded-xl transition ${subtleBtn}`}
                              title="Edit library exercise"
                              aria-label={`Edit ${item.name}`}
                            >
                              <Edit3 className="w-3.5 h-3.5 text-cyan-500" />
                            </button>
                            <button
                              type="button"
                              disabled={!unlocked}
                              onClick={() => unlocked && addFromLibrary(item)}
                              className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 transition ${
                                !unlocked
                                  ? "opacity-45 cursor-not-allowed " + subtleBtn
                                  : isLight
                                  ? "bg-emerald-100 hover:bg-emerald-600 text-emerald-800 hover:text-white"
                                  : "bg-emerald-500/20 hover:bg-emerald-500 text-emerald-300 hover:text-white"
                              }`}
                            >
                              {unlocked ? <Plus className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                              {unlocked ? "Add" : `Lv.${reqLv}`}
                            </button>
                          </div>
                        </div>
                      );
                    })}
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
                    <GlassSelect
                      value={exMuscle}
                      onChange={(val) => setExMuscle(String(val))}
                      ariaLabel="Exercise category"
                      isLight={isLight}
                      accent="emerald"
                      fullWidth
                      options={STUDIO_CATEGORIES.filter((c) => c !== "All").map((c) => ({
                        value: c,
                        label: `Category: ${c}`,
                      }))}
                      buttonClassName={`w-full px-3.5 py-2.5 rounded-xl border text-sm font-semibold outline-none ${inputCls}`}
                    />
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    <GlassSelect
                      value={exMode}
                      onChange={(val) => setExMode(String(val))}
                      ariaLabel="Exercise mode"
                      isLight={isLight}
                      accent="emerald"
                      fullWidth
                      options={[
                        { value: "reps", label: "Reps" },
                        { value: "seconds", label: "Seconds" },
                      ]}
                      buttonClassName={`w-full px-3 py-2 rounded-xl border text-sm font-semibold outline-none ${inputCls}`}
                    />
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
                      placeholder="Sets"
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
                    <GlassSelect
                      value={exPose}
                      onChange={(val) => setExPose(String(val))}
                      ariaLabel="Exercise animation pose"
                      isLight={isLight}
                      accent="emerald"
                      fullWidth
                      options={POSE_OPTIONS.map((p) => ({
                        value: p.id,
                        label: `Animation: ${p.label}`,
                      }))}
                      buttonClassName={`w-full px-3.5 py-2.5 rounded-xl border text-sm font-semibold outline-none ${inputCls}`}
                    />
                    <label
                      className={`flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl border border-dashed text-xs font-bold cursor-pointer transition ${
                        isLight
                          ? "border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-800"
                          : "border-white/25 bg-white/5 hover:bg-white/10"
                      }`}
                    >
                      <Upload className="w-4 h-4 text-cyan-500" />
                      {exImageUrl ? "Image Attached ✓" : "Upload Photo (auto-compressed)"}
                      <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                    </label>
                  </div>

                  {uploadError && <div className="text-xs text-rose-500 font-semibold">{uploadError}</div>}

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

            <div className={`lg:col-span-5 rounded-3xl border p-3.5 md:p-5 flex-col ${cardBg} ${mobileBuilderPane === "circuit" ? "flex" : "hidden md:flex"}`}>
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-extrabold text-base">Your Circuit ({draftExercises.length})</h3>
                {draftExercises.length > 0 && (
                  <button onClick={() => setDraftExercises([])} className="text-xs text-rose-500 hover:underline font-bold">
                    Clear all
                  </button>
                )}
              </div>

              {draftExercises.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center py-12 opacity-65">
                  <Dumbbell className="w-10 h-10 mb-2" />
                  <p className="text-sm font-medium">No exercises added yet</p>
                  <p className="text-xs mt-1">Pick moves from the 100+ library, Calisthenics guide, or create your own!</p>
                </div>
              ) : (
                <div className="space-y-2.5 max-h-[460px] overflow-y-auto pr-1">
                  {draftExercises.map((ex, idx) => (
                    <div
                      key={ex.id}
                      className={`p-3 rounded-2xl border space-y-2 ${
                        isLight ? "bg-slate-50 border-slate-200" : "bg-white/5 border-white/10"
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <ExerciseVisual pose={ex.pose} name={ex.name} category={ex.category || ex.muscle} imageUrl={ex.imageUrl} size="sm" isLight={isLight} />
                        <div className="flex-1 min-w-0">
                          <div className="font-bold text-sm truncate">
                            {idx + 1}. {ex.name}
                          </div>
                          <div className={`text-[11px] ${subText}`}>
                            {ex.value} {ex.mode} • {ex.sets} sets • {ex.rest}s rest
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setEditExTarget({ scope: "draft", index: idx, exercise: ex })}
                            className={`p-1 rounded-lg ${subtleBtn}`}
                            aria-label="Edit exercise"
                            title="Edit all details"
                          >
                            <Edit3 className="w-3.5 h-3.5 text-cyan-500" />
                          </button>
                          <button
                            disabled={idx === 0}
                            onClick={() => moveDraftExercise(idx, -1)}
                            className={`p-1 rounded-lg disabled:opacity-30 ${subtleBtn}`}
                            aria-label="Move up"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            disabled={idx === draftExercises.length - 1}
                            onClick={() => moveDraftExercise(idx, 1)}
                            className={`p-1 rounded-lg disabled:opacity-30 ${subtleBtn}`}
                            aria-label="Move down"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setDraftExercises((prev) => prev.filter((item) => item.id !== ex.id))}
                            className="p-1 rounded-lg bg-rose-500/15 hover:bg-rose-500/30 text-rose-500"
                            aria-label="Remove exercise"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 text-[11px]">
                        <div className={`flex items-center gap-1 px-2 py-1 rounded-lg ${isLight ? "bg-slate-200/80" : "bg-black/20"}`}>
                          <span>Sets:</span>
                          <button onClick={() => updateDraftField(ex.id, "sets", -1)} className="px-1 font-bold">-</button>
                          <strong className="text-emerald-500">{ex.sets}</strong>
                          <button onClick={() => updateDraftField(ex.id, "sets", 1)} className="px-1 font-bold">+</button>
                        </div>
                        <div className={`flex items-center gap-1 px-2 py-1 rounded-lg ${isLight ? "bg-slate-200/80" : "bg-black/20"}`}>
                          <span>{ex.mode === "seconds" ? "Sec:" : "Reps:"}</span>
                          <button onClick={() => updateDraftField(ex.id, "value", ex.mode === "seconds" ? -5 : -2)} className="px-1 font-bold">-</button>
                          <strong className="text-cyan-500">{ex.value}</strong>
                          <button onClick={() => updateDraftField(ex.id, "value", ex.mode === "seconds" ? 5 : 2)} className="px-1 font-bold">+</button>
                        </div>
                        <div className={`flex items-center gap-1 px-2 py-1 rounded-lg ${isLight ? "bg-slate-200/80" : "bg-black/20"}`}>
                          <span>Rest:</span>
                          <button onClick={() => updateDraftField(ex.id, "rest", -5)} className="px-1 font-bold">-</button>
                          <strong className="text-amber-500">{ex.rest}s</strong>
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
  // SCREEN 1: RECREATED FITNESS HUB
  // ==========================================================
  const activeDiffCfg = DIFFICULTIES[effectiveDiffKey] || DIFFICULTIES.easy;
  const masteredCount = (stats.masteredSkills || []).length;

  return (
    <div className="flex-1 h-full overflow-y-auto overscroll-contain px-3.5 md:px-6 py-2.5 md:py-5 pb-6 md:pb-24">
      {animKeyframes}
      {bmiModal}
      <BreathworkModal
        open={showBreathwork}
        onClose={() => setShowBreathwork(false)}
        isLight={isLight}
      />
      <FitnessHubView
        isLight={isLight}
        cardBg={cardBg}
        subText={subText}
        subtleBtn={subtleBtn}
        inputCls={inputCls}
        stats={stats}
        effectiveDiffKey={effectiveDiffKey}
        activeDiffCfg={activeDiffCfg}
        levelInfo={levelInfo}
        userLevel={userLevel}
        allUnlocked={allUnlocked}
        streak={streak}
        weekDays={weekDays}
        completedThisWeek={completedThisWeek}
        bmiResult={bmiResult}
        cloudSynced={cloudSynced}
        hubFilled={hubFilled}
        masteredCount={masteredCount}
        effectiveLibraryLength={effectiveLibrary.length}
        customWorkouts={customWorkouts}
        joinCode={joinCode}
        setJoinCode={setJoinCode}
        joinMsg={joinMsg}
        setJoinMsg={setJoinMsg}
        handleJoinCode={handleJoinCode}
        getEffectiveWorkoutExercises={getEffectiveWorkoutExercises}
        updateStats={updateStats}
        onOpenProgram={(id) => {
          setSelectedWorkoutId(id);
          setPage("detail");
        }}
        onOpenCalisthenics={() => setPage("calisthenics")}
        onOpenLibrary={() => setPage("library")}
        onOpenStudio={openNewBuilder}
        onOpenBmi={() => setShowBmiModal(true)}
        onOpenBreathwork={() => setShowBreathwork(true)}
      />
    </div>
  );
}
