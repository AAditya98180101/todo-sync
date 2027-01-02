import React, { useState, useEffect, useRef, lazy, Suspense } from "react";
import { signInWithPopup, signOut, onAuthStateChanged } from "firebase/auth";
import {
  collection,
  doc,
  addDoc,
  setDoc,
  getDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  where,
  arrayUnion,
  arrayRemove,
  getDocs,
} from "firebase/firestore";
import { auth, db, googleProvider } from "./firebase";
import UserAvatar from "./components/UserAvatar";
import ErrorBoundary from "./components/ErrorBoundary";
import { playAlarmChime, loadSoundSettings, startAlarmLoop, stopAlarmLoop } from "./utils/audio";
import {
  getTodayKey,
  parseNaturalTask,
  normalizeRepeat,
  repeatLabel,
  getNextDueDate,
  getNextAlarmAt,
  formatLocalDateTimeInput,
} from "./utils/date";
import {
  exportBackupJson,
  exportTasksTxt,
  exportTasksCsv,
  parseBackupJson,
  summarizeBackupData,
} from "./utils/backup";
import {
  chunkArray,
  makeShareCode,
  readJsonStorage,
  writeJsonStorage,
} from "./utils/offlineSync";
import {
  buildLeaderboardPayload,
  getFitnessStorageKey,
  syncFitnessAndLeaderboard,
} from "./utils/xpSync";
import { UNLOCK_CODE } from "./utils/levelUnlock";
import {
  cacheUserLists,
  cacheUserTasks,
  clearCachedAuthUser,
  loadCachedAuthUser,
  loadCachedUserLists,
  loadCachedUserTasks,
  migrateAllLegacyProgress,
  saveCachedAuthUser,
} from "./utils/progressMigration";
import {
  Sun,
  Moon,
  Star,
  Calendar,
  CalendarDays,
  Home,
  Dumbbell,
  Plus,
  Trash2,
  Check,
  Search,
  Bell,
  BellRing,
  Palette,
  LogOut,
  Users,
  Share2,
  Copy,
  Mic,
  MicOff,
  Repeat,
  Volume2,
  Sparkles,
  X,
  List,
  Clock,
  LayoutDashboard,
  Target,
  Droplets,
  StickyNote,
  Command,
  Sliders,
  Shuffle,
  CheckCircle2,
  Grid,
  User,
  Shield,
  Trophy,
  EyeOff,
  Eye,
  Download,
  Upload,
  Wifi,
  WifiOff,
  Edit3,
  AlertCircle,
  RotateCcw,
  Laptop,
  ArrowRight,
  RefreshCw,
} from "lucide-react";
import { useInstallPrompt } from "./utils/useInstallPrompt";
import { useServiceWorkerUpdate } from "./utils/useServiceWorkerUpdate";
import ViewSkeleton from "./components/ViewSkeleton";
import {
  initHistoryNavigation,
  pushHistoryView,
  useHistoryOverlay,
} from "./utils/backNavigation";
import AuthExperience from "./components/AuthExperience";
import GlassSelect from "./components/GlassSelect";
import { THEMES, THEME_CATEGORIES, getPatternStyle } from "./data/themes";

const MobileApp = lazy(() => import("./MobileApp"));
const SoundSettingsPanel = lazy(() => import("./components/SoundSettingsPanel"));
const ExerciseMode = lazy(() => import("./ExerciseMode"));
const CalendarMode = lazy(() => import("./CalendarMode"));
const FocusMode = lazy(() => import("./ProductivityHub").then((m) => ({ default: m.FocusMode })));
const HabitsMode = lazy(() => import("./ProductivityHub").then((m) => ({ default: m.HabitsMode })));
const NotesMode = lazy(() => import("./ProductivityHub").then((m) => ({ default: m.NotesMode })));
const DashboardMode = lazy(() => import("./components/AnimatedHome"));

const DEFAULT_UI_PREFS = {
  aurora: true,
  pattern: "dots",
  glass: "frosted",
  density: "comfortable",
};

const FIRED_ALARMS_KEY = "todo_sync_fired_alarms_v1";

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== "undefined" && typeof window.matchMedia === "function"
      ? window.matchMedia("(max-width: 767px)").matches
      : false
  );
  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const mq = window.matchMedia("(max-width: 767px)");
    const onChange = (e) => setIsMobile(e.matches);
    mq?.addEventListener?.("change", onChange);
    return () => mq?.removeEventListener?.("change", onChange);
  }, []);
  return isMobile;
}

function GoogleIcon() {
  return (
    <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
    </svg>
  );
}

function ViewFallback({ isLight = false }) {
  return <ViewSkeleton isLight={isLight} />;
}

const CUSTOM_VIEWS = ["dashboard", "exercise", "calendar", "focus", "habits", "notes", "account", "more"];

export default function App() {
  const isMobile = useIsMobile();

  const [user, setUser] = useState(() => loadCachedAuthUser());
  const [firebaseReady, setFirebaseReady] = useState(false);
  const [isGuest, setIsGuest] = useState(false);

  const [themeId, setThemeId] = useState(() => {
    try {
      return localStorage.getItem("todo_sync_theme_v2") || "midnight";
    } catch {
      return "midnight";
    }
  });
  const [uiPrefs, setUiPrefs] = useState(() => ({
    ...DEFAULT_UI_PREFS,
    ...readJsonStorage("todo_sync_ui_prefs_v1", {}),
  }));
  const [showThemeMenu, setShowThemeMenu] = useState(false);
  const [themeFilter, setThemeFilter] = useState("all");
  const [showCmdPalette, setShowCmdPalette] = useState(false);
  const [cmdQuery, setCmdQuery] = useState("");
  const [toast, setToast] = useState(null); // { msg, undoFn? }
  const toastTimerRef = useRef(null);

  const [hideLeaderboard, setHideLeaderboard] = useState(() => {
    try {
      return localStorage.getItem("todo_sync_hide_leaderboard") === "true";
    } catch {
      return false;
    }
  });
  const [privacyReady, setPrivacyReady] = useState(false);
  const [savingPrivacy, setSavingPrivacy] = useState(false);
  const [isOnline, setIsOnline] = useState(typeof navigator !== "undefined" ? navigator.onLine : true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [focusAutoStart, setFocusAutoStart] = useState(0);
  const { canInstall, promptInstall } = useInstallPrompt();
  const { updateAvailable, applyUpdate, dismissUpdate } = useServiceWorkerUpdate();
  const searchInputRef = useRef(null);
  const taskInputRef = useRef(null);

  const [activeView, setActiveView] = useState("dashboard");
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("active");
  const mainScrollRef = useRef(null);

  useEffect(() => {
    if (mainScrollRef.current) {
      mainScrollRef.current.scrollTop = 0;
    }
    document.querySelectorAll(".overflow-y-auto").forEach((el) => {
      if (el.closest("main")) el.scrollTop = 0;
    });
  }, [activeView]);

  const [tasks, setTasks] = useState(() => {
    const cached = loadCachedAuthUser();
    return cached?.uid ? loadCachedUserTasks(cached.uid) : [];
  });
  const [customLists, setCustomLists] = useState(() => {
    const cached = loadCachedAuthUser();
    return cached?.uid ? loadCachedUserLists(cached.uid) : [];
  });
  const [newListName, setNewListName] = useState("");
  const [showNewListInput, setShowNewListInput] = useState(false);
  const [joinListCode, setJoinListCode] = useState("");

  const [taskInput, setTaskInput] = useState("");
  const [dueInput, setDueInput] = useState("");
  const [alarmInput, setAlarmInput] = useState("");
  const [repeatInput, setRepeatInput] = useState(""); // "" | "daily" | "weekdays" | "weekly" | "monthly"
  const [isListening, setIsListening] = useState(false);

  // Task Editing modal
  const [editingTask, setEditingTask] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDue, setEditDue] = useState("");
  const [editAlarm, setEditAlarm] = useState("");
  const [editRepeat, setEditRepeat] = useState("");
  const [editNote, setEditNote] = useState("");
  const [editImportant, setEditImportant] = useState(false);
  const [editMyDay, setEditMyDay] = useState(false);

  // List rename state inside sharing modal
  const [sharingListId, setSharingListId] = useState(null);
  const [renameListInput, setRenameListInput] = useState("");
  const [copiedShare, setCopiedShare] = useState(false);

  const [ringingTask, setRingingTask] = useState(null);
  const [notifPerm, setNotifPerm] = useState(
    typeof window !== "undefined" && "Notification" in window ? Notification.permission : "default"
  );

  // Guest -> Google migration banner
  const [guestMigrationCount, setGuestMigrationCount] = useState(0);
  const fileInputRef = useRef(null);
  const [pendingImport, setPendingImport] = useState(null); // { fileName, data, summary }
  const [importError, setImportError] = useState("");
  const [isImporting, setIsImporting] = useState(false);

  const theme = THEMES.find((t) => t.id === themeId) || THEMES[0];
  const isLight = theme.mode === "light";

  const showToast = (msg, options = {}) => {
    setToast({ msg, undoFn: options.undoFn || null });
    clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), options.duration || (options.undoFn ? 6000 : 2800));
  };

  // Sync views and modals with browser/PWA history so hardware Back works cleanly
  const isPoppingViewRef = useRef(false);
  const viewHistoryReadyRef = useRef(false);

  useEffect(() => {
    return initHistoryNavigation("dashboard", (targetView) => {
      isPoppingViewRef.current = true;
      setSearchQuery("");
      setActiveView(targetView);
    });
  }, []);

  useEffect(() => {
    if (!viewHistoryReadyRef.current) {
      viewHistoryReadyRef.current = true;
      return;
    }
    if (isPoppingViewRef.current) {
      isPoppingViewRef.current = false;
      return;
    }
    pushHistoryView(activeView);
  }, [activeView]);

  useHistoryOverlay(Boolean(editingTask), () => setEditingTask(null), "edit-task");
  useHistoryOverlay(showThemeMenu, () => setShowThemeMenu(false), "theme-menu");
  useHistoryOverlay(showCmdPalette, () => setShowCmdPalette(false), "cmd-palette");
  useHistoryOverlay(Boolean(sharingListId), () => setSharingListId(null), "sharing-list");
  useHistoryOverlay(Boolean(pendingImport), () => {
    if (!isImporting) setPendingImport(null);
  }, "pending-import");
  useHistoryOverlay(Boolean(ringingTask), () => {
    stopAlarmLoop();
    setRingingTask(null);
  }, "ringing-alarm");

  useEffect(() => {
    const onUp = () => setIsOnline(true);
    const onDown = () => setIsOnline(false);
    window.addEventListener("online", onUp);
    window.addEventListener("offline", onDown);
    return () => {
      window.removeEventListener("online", onUp);
      window.removeEventListener("offline", onDown);
    };
  }, []);

  useEffect(() => {
    localStorage.setItem("todo_sync_theme_v2", themeId);
  }, [themeId]);

  useEffect(() => {
    writeJsonStorage("todo_sync_ui_prefs_v1", uiPrefs);
  }, [uiPrefs]);

  // Check remote privacy preference BEFORE allowing leaderboard writes
  useEffect(() => {
    if (!user || isGuest || !firebaseReady) {
      setPrivacyReady(false);
      return;
    }
    let active = true;
    const timer = setTimeout(() => {
      if (active) setPrivacyReady(true);
    }, 1500);
    getDoc(doc(db, "fitnessProfiles", user.uid))
      .then((snap) => {
        if (!active) return;
        if (snap.exists() && typeof snap.data().hideFromLeaderboard === "boolean") {
          const hidden = snap.data().hideFromLeaderboard;
          setHideLeaderboard(hidden);
          try {
            localStorage.setItem("todo_sync_hide_leaderboard", String(hidden));
          } catch {}
        }
      })
      .catch(() => {})
      .finally(() => {
        clearTimeout(timer);
        if (active) setPrivacyReady(true);
      });
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [user, isGuest, firebaseReady]);

  // Check if there are local guest items available to migrate after signing in
  useEffect(() => {
    if (!user || isGuest) {
      setGuestMigrationCount(0);
      return;
    }
    const gTasks = readJsonStorage("todo_sync_guest_tasks", []);
    const gLists = readJsonStorage("todo_sync_guest_lists", []);
    const dismissed = localStorage.getItem("todo_sync_guest_migration_dismissed") === user.uid;
    setGuestMigrationCount(!dismissed ? gTasks.length + gLists.length : 0);
  }, [user, isGuest]);

  const handleMigrateGuestData = async () => {
    if (!user || isGuest) return;
    const gTasks = readJsonStorage("todo_sync_guest_tasks", []);
    const gLists = readJsonStorage("todo_sync_guest_lists", []);
    try {
      const listIdMap = {};
      for (const gl of gLists) {
        const ref = await addDoc(collection(db, "lists"), {
          name: gl.name || "Imported List",
          ownerId: user.uid,
          members: [user.uid],
          shareCode: gl.shareCode || makeShareCode(),
          createdAt: gl.createdAt || Date.now(),
        });
        listIdMap[gl.id] = ref.id;
      }
      for (const gt of gTasks) {
        await addDoc(collection(db, "tasks"), {
          title: gt.title || "Untitled",
          completed: Boolean(gt.completed),
          important: Boolean(gt.important),
          myDay: Boolean(gt.myDay),
          dueDate: gt.dueDate || "",
          alarmAt: gt.alarmAt || "",
          repeat: normalizeRepeat(gt.repeat),
          note: gt.note || "",
          listId: gt.listId ? listIdMap[gt.listId] || "" : "",
          userId: user.uid,
          createdAt: gt.createdAt || Date.now(),
        });
      }
      localStorage.removeItem("todo_sync_guest_tasks");
      localStorage.removeItem("todo_sync_guest_lists");
      setGuestMigrationCount(0);
      showToast(`Imported ${gTasks.length} task(s) & ${gLists.length} list(s)!`);
    } catch {
      showToast("Could not import guest items — try again when online.");
    }
  };

  const dismissGuestMigration = () => {
    if (user) localStorage.setItem("todo_sync_guest_migration_dismissed", user.uid);
    setGuestMigrationCount(0);
  };

  const toggleLeaderboardPrivacy = async () => {
    const nextHidden = !hideLeaderboard;
    setHideLeaderboard(nextHidden);
    localStorage.setItem("todo_sync_hide_leaderboard", String(nextHidden));

    if (!user || isGuest) {
      showToast(nextHidden ? "Hidden from Friend Leaderboard" : "Visible on Friend Leaderboard");
      return;
    }

    setSavingPrivacy(true);
    try {
      await setDoc(doc(db, "fitnessProfiles", user.uid), { hideFromLeaderboard: nextHidden }, { merge: true });
      if (nextHidden) {
        await deleteDoc(doc(db, "leaderboard", user.uid));
        showToast("Removed your name from Friend XP Leaderboard");
      } else {
        const fitLocal = readJsonStorage(getFitnessStorageKey(user.uid), {});
        let stats = fitLocal;
        try {
          const prof = await getDoc(doc(db, "fitnessProfiles", user.uid));
          if (prof.exists()) stats = { ...fitLocal, ...prof.data() };
        } catch {}
        await setDoc(doc(db, "leaderboard", user.uid), buildLeaderboardPayload(user, stats), { merge: true });
        showToast("Your name is now visible on Friend XP Leaderboard");
      }
    } catch {
      showToast("Saved locally — will sync when online");
    } finally {
      setSavingPrivacy(false);
    }
  };

  const handleExportBackup = () => {
    try {
      const uid = user?.uid || "guest";
      exportBackupJson({
        user,
        tasks,
        lists: customLists,
        notes: readJsonStorage(`todo_sync_notes_v1_${uid}`, []),
        events: readJsonStorage(`todo_sync_cal_events_v1_${uid}`, []),
        habits: readJsonStorage(`todo_sync_habits_v1_${uid}`, null),
        focus: readJsonStorage(`todo_sync_focus_v1_${uid}`, null),
        fitness: readJsonStorage(getFitnessStorageKey(user?.uid), null),
        themePreferences: { themeId, uiPrefs },
      });
      setImportError("");
      showToast("Backup downloaded!");
    } catch {
      showToast("Could not export backup");
    }
  };

  const handleExportTxt = () => {
    try {
      exportTasksTxt(tasks);
      showToast("Checklist (.txt) downloaded!");
    } catch {
      showToast("Could not export .txt");
    }
  };

  const handleExportCsv = () => {
    try {
      exportTasksCsv(tasks);
      showToast("Spreadsheet (.csv) downloaded!");
    } catch {
      showToast("Could not export .csv");
    }
  };

  const handleImportBackupFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setImportError("");

    if (!file.name.toLowerCase().endsWith(".json") && file.type && file.type !== "application/json") {
      const msg = "Invalid file type. Please select a .json backup file.";
      setImportError(msg);
      showToast(msg);
      return;
    }

    if (file.size > 20 * 1024 * 1024) {
      const msg = "Backup file is too large (max 20 MB).";
      setImportError(msg);
      showToast(msg);
      return;
    }

    try {
      const text = await file.text();
      const data = parseBackupJson(text);
      setPendingImport({
        fileName: file.name,
        data,
        summary: summarizeBackupData(data),
      });
    } catch (err) {
      const msg = err?.message || "Invalid backup JSON file.";
      setImportError(msg);
      showToast(msg);
    }
  };

  const cancelImportBackup = () => {
    if (isImporting) return;
    setPendingImport(null);
  };

  const confirmImportBackup = async () => {
    if (!pendingImport || isImporting) return;
    const { data, summary } = pendingImport;
    const uid = user?.uid || "guest";
    setIsImporting(true);
    setImportError("");

    try {
      // Apply theme preferences when present
      if (data.themePreferences) {
        if (data.themePreferences.themeId && THEMES.some((t) => t.id === data.themePreferences.themeId)) {
          setThemeId(data.themePreferences.themeId);
        }
        if (data.themePreferences.uiPrefs) {
          setUiPrefs({ ...DEFAULT_UI_PREFS, ...data.themePreferences.uiPrefs });
        }
      }

      // Apply calisthenics / fitness progress when present
      if (data.fitness) {
        const fitKey = getFitnessStorageKey(uid);
        writeJsonStorage(fitKey, data.fitness);
        try {
          window.dispatchEvent(new CustomEvent("todo-sync-fitness-updated", { detail: { uid } }));
        } catch {}
        if (user && !isGuest) {
          try {
            await setDoc(doc(db, "fitnessProfiles", user.uid), data.fitness);
          } catch {}
        }
      }

      // Apply local-backed sections when present
      if (data.hasNotes) writeJsonStorage(`todo_sync_notes_v1_${uid}`, data.notes);
      if (data.hasEvents) writeJsonStorage(`todo_sync_cal_events_v1_${uid}`, data.events);
      if (data.habits) writeJsonStorage(`todo_sync_habits_v1_${uid}`, data.habits);
      if (data.focus) writeJsonStorage(`todo_sync_focus_v1_${uid}`, data.focus);

      if (isGuest) {
        const listIdMap = new Map();
        if (data.hasLists) {
          const nextLists = data.lists.map((l, i) => {
            const nextId = `gl-imp-${Date.now()}-${i}`;
            if (l.id) listIdMap.set(l.id, nextId);
            return {
              ...l,
              id: nextId,
              name: l.name.trim() || "Untitled List",
              ownerId: "guest",
              members: ["guest"],
            };
          });
          setCustomLists(nextLists);
          writeJsonStorage("todo_sync_guest_lists", nextLists);
        }
        if (data.hasTasks) {
          const nextTasks = data.tasks
            .filter((t) => t.title.trim())
            .map((t, i) => ({
              ...t,
              id: `g-imp-${Date.now()}-${i}`,
              title: t.title.trim(),
              completed: Boolean(t.completed),
              important: Boolean(t.important),
              myDay: Boolean(t.myDay),
              dueDate: typeof t.dueDate === "string" ? t.dueDate : "",
              alarmAt: typeof t.alarmAt === "string" ? t.alarmAt : "",
              repeat: normalizeRepeat(t.repeat),
              note: typeof t.note === "string" ? t.note : "",
              listId: t.listId ? listIdMap.get(t.listId) || "" : "",
              userId: "guest",
              createdAt: typeof t.createdAt === "number" ? t.createdAt : Date.now(),
            }));
          saveGuestTasks(nextTasks);
        }
      } else if (user) {
        const listIdMap = new Map();
        if (data.hasLists) {
          const existingListsSnap = await getDocs(
            query(collection(db, "lists"), where("ownerId", "==", user.uid))
          );
          for (const d of existingListsSnap.docs) {
            await deleteDoc(d.ref);
          }
          for (const l of data.lists) {
            const ref = await addDoc(collection(db, "lists"), {
              name: l.name.trim() || "Untitled List",
              ownerId: user.uid,
              members: [user.uid],
              shareCode: typeof l.shareCode === "string" && l.shareCode ? l.shareCode : makeShareCode(),
              createdAt: typeof l.createdAt === "number" ? l.createdAt : Date.now(),
            });
            if (l.id) listIdMap.set(l.id, ref.id);
          }
        }
        if (data.hasTasks) {
          const existingTasksSnap = await getDocs(
            query(collection(db, "tasks"), where("userId", "==", user.uid))
          );
          for (const d of existingTasksSnap.docs) {
            await deleteDoc(d.ref);
          }
          for (const t of data.tasks) {
            const cleanTitle = t.title.trim();
            if (!cleanTitle) continue;
            await addDoc(collection(db, "tasks"), {
              title: cleanTitle,
              completed: Boolean(t.completed),
              important: Boolean(t.important),
              myDay: Boolean(t.myDay),
              dueDate: typeof t.dueDate === "string" ? t.dueDate : "",
              alarmAt: typeof t.alarmAt === "string" ? t.alarmAt : "",
              repeat: normalizeRepeat(t.repeat),
              note: typeof t.note === "string" ? t.note : "",
              listId: t.listId ? listIdMap.get(t.listId) || "" : "",
              userId: user.uid,
              createdAt: typeof t.createdAt === "number" ? t.createdAt : Date.now(),
            });
          }
        }
        if (data.hasNotes) {
          const existingNotesSnap = await getDocs(
            query(collection(db, "notes"), where("userId", "==", user.uid))
          );
          for (const d of existingNotesSnap.docs) {
            await deleteDoc(d.ref);
          }
          for (const n of data.notes) {
            if (!n?.title && !n?.body) continue;
            await addDoc(collection(db, "notes"), {
              title: typeof n.title === "string" ? n.title : "Note",
              body: typeof n.body === "string" ? n.body : "",
              color: typeof n.color === "string" ? n.color : "amber",
              pinned: Boolean(n.pinned),
              userId: user.uid,
              createdAt: typeof n.createdAt === "number" ? n.createdAt : Date.now(),
            });
          }
        }
        if (data.hasEvents) {
          const existingEventsSnap = await getDocs(
            query(collection(db, "events"), where("userId", "==", user.uid))
          );
          for (const d of existingEventsSnap.docs) {
            await deleteDoc(d.ref);
          }
          for (const ev of data.events) {
            if (!ev?.title || !ev?.date) continue;
            await addDoc(collection(db, "events"), {
              title: String(ev.title),
              date: String(ev.date),
              time: typeof ev.time === "string" ? ev.time : "",
              color: typeof ev.color === "string" ? ev.color : "violet",
              note: typeof ev.note === "string" ? ev.note : "",
              userId: user.uid,
              createdAt: typeof ev.createdAt === "number" ? ev.createdAt : Date.now(),
            });
          }
        }
      }

      setPendingImport(null);
      const parts = [];
      if (data.hasTasks) parts.push(`${summary.taskCount} task(s)`);
      if (data.hasLists) parts.push(`${summary.listCount} list(s)`);
      if (data.hasNotes) parts.push(`${summary.noteCount} note(s)`);
      if (data.hasEvents) parts.push(`${summary.eventCount} event(s)`);
      if (summary.hasHabits) parts.push("habits");
      if (summary.hasFitness) parts.push("workouts & progress");
      if (summary.hasFocus) parts.push("focus history");
      if (summary.hasTheme) parts.push("theme preferences");
      showToast(`Backup restored${parts.length ? `: ${parts.join(", ")}` : "!"}`);
    } catch (err) {
      const msg = err?.message || "Failed to restore backup. Existing data was not cleared.";
      setImportError(msg);
      setPendingImport(null);
      showToast(msg);
    } finally {
      setIsImporting(false);
    }
  };

  useEffect(() => {
    const isEditable = (el) => {
      if (!el) return false;
      const tag = el.tagName;
      return (
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        tag === "SELECT" ||
        el.isContentEditable ||
        Boolean(el.closest?.("[contenteditable='true']"))
      );
    };

    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setShowCmdPalette((v) => !v);
        setCmdQuery("");
        return;
      }

      if (e.key === "Escape") {
        setShowCmdPalette(false);
        setShowThemeMenu(false);
        setSharingListId(null);
        setEditingTask(null);
        setRingingTask(null);
        if (!isImporting) setPendingImport(null);
        return;
      }

      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (isEditable(e.target)) return;
      if (showCmdPalette || showThemeMenu || editingTask || sharingListId || pendingImport) return;

      if (e.key === "/") {
        e.preventDefault();
        if (isMobile) {
          window.dispatchEvent(new CustomEvent("todo-sync-open-search"));
        } else if (searchInputRef.current) {
          searchInputRef.current.focus();
          searchInputRef.current.select?.();
        } else {
          setShowCmdPalette(true);
          setCmdQuery("");
        }
      } else if (e.key.toLowerCase() === "n") {
        e.preventDefault();
        if (isMobile) {
          window.dispatchEvent(new CustomEvent("todo-sync-open-new-task"));
        } else {
          setSearchQuery("");
          if (CUSTOM_VIEWS.includes(activeView)) {
            setActiveView("myDay");
          }
          setTimeout(() => taskInputRef.current?.focus(), 60);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isImporting, isMobile, activeView, showCmdPalette, showThemeMenu, editingTask, sharingListId, pendingImport]);

  useEffect(() => {
    let settled = false;
    const markReady = () => {
      if (!settled) {
        settled = true;
        setFirebaseReady(true);
      }
    };
    const safetyTimer = setTimeout(() => {
      markReady();
    }, 1500);

    let unsub = () => {};
    try {
      unsub = onAuthStateChanged(
        auth,
        (u) => {
          clearTimeout(safetyTimer);
          if (u) {
            saveCachedAuthUser(u);
            migrateAllLegacyProgress(u.uid);
            setUser(u);
            setIsGuest(false);
          } else {
            const cached = !navigator.onLine ? loadCachedAuthUser() : null;
            if (cached) {
              migrateAllLegacyProgress(cached.uid);
              setUser(cached);
              setIsGuest(false);
            } else {
              clearCachedAuthUser();
              setUser(null);
            }
          }
          markReady();
        },
        () => {
          clearTimeout(safetyTimer);
          markReady();
        }
      );
    } catch {
      clearTimeout(safetyTimer);
      markReady();
    }

    return () => {
      clearTimeout(safetyTimer);
      unsub();
    };
  }, []);

  useEffect(() => {
    if (!user && !isGuest) return;
    if (isGuest) {
      setCustomLists(readJsonStorage("todo_sync_guest_lists", []));
      return;
    }
    const cachedLists = loadCachedUserLists(user.uid);
    if (cachedLists.length > 0) setCustomLists(cachedLists);
    if (!firebaseReady || !auth.currentUser) return;

    const q = query(collection(db, "lists"), where("members", "array-contains", user.uid));
    return onSnapshot(
      q,
      { includeMetadataChanges: true },
      (snap) => {
        const nextLists = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        cacheUserLists(user.uid, nextLists);
        setCustomLists(nextLists);
        setIsSyncing(Boolean(snap.metadata?.hasPendingWrites));
      },
      () => {
        setIsSyncing(false);
        if (navigator.onLine) showToast("Could not sync shared lists right now.");
      }
    );
  }, [user, isGuest, firebaseReady]);

  // Separate own-tasks listener from shared-lists listeners (no unnecessary teardown & supports >10 lists!)
  const ownTasksRef = useRef({});
  const sharedTasksByChunkRef = useRef({});

  const combineAndSetTasks = (uidForCache = user?.uid) => {
    const merged = {};
    Object.values(sharedTasksByChunkRef.current).forEach((chunkMap) => {
      Object.assign(merged, chunkMap);
    });
    Object.assign(merged, ownTasksRef.current);
    const sorted = Object.values(merged).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    if (uidForCache && !isGuest) cacheUserTasks(uidForCache, sorted);
    setTasks(sorted);
  };

  useEffect(() => {
    if (!user && !isGuest) return;
    if (isGuest) {
      setTasks(readJsonStorage("todo_sync_guest_tasks", []));
      return;
    }
    const cachedTasks = loadCachedUserTasks(user.uid);
    if (cachedTasks.length > 0) setTasks(cachedTasks);
    if (!firebaseReady || !auth.currentUser) return;

    const qOwn = query(collection(db, "tasks"), where("userId", "==", user.uid));
    const unsubOwn = onSnapshot(
      qOwn,
      { includeMetadataChanges: true },
      (snap) => {
        const nextOwn = {};
        snap.docs.forEach((d) => (nextOwn[d.id] = { id: d.id, ...d.data() }));
        ownTasksRef.current = nextOwn;
        combineAndSetTasks(user.uid);
        setIsSyncing(Boolean(snap.metadata?.hasPendingWrites));
      },
      () => {
        setIsSyncing(false);
        if (navigator.onLine) showToast("Could not sync tasks right now.");
      }
    );
    return () => {
      unsubOwn();
      ownTasksRef.current = {};
    };
  }, [user, isGuest, firebaseReady]);

  const listIdsKey = customLists.map((l) => l.id).sort().join(",");
  useEffect(() => {
    if (!user || isGuest || !firebaseReady || !auth.currentUser) return;
    sharedTasksByChunkRef.current = {};
    const ids = listIdsKey ? listIdsKey.split(",") : [];
    if (!ids.length) {
      combineAndSetTasks();
      return;
    }

    const chunks = chunkArray(ids, 10);
    const unsubs = chunks.map((chunkIds, cIdx) => {
      const qShared = query(collection(db, "tasks"), where("listId", "in", chunkIds));
      return onSnapshot(
        qShared,
        (snap) => {
          const map = {};
          snap.docs.forEach((d) => (map[d.id] = { id: d.id, ...d.data() }));
          sharedTasksByChunkRef.current[cIdx] = map;
          combineAndSetTasks();
        },
        () => {}
      );
    });

    return () => {
      unsubs.forEach((u) => u());
      sharedTasksByChunkRef.current = {};
    };
  }, [user, isGuest, firebaseReady, listIdsKey]);

  const saveGuestTasks = (next) => {
    setTasks(next);
    writeJsonStorage("todo_sync_guest_tasks", next);
  };

  const notifyExternal = (title, body) => {
    try {
      if ("Notification" in window && Notification.permission === "granted") {
        new Notification(title, { body });
      }
    } catch {}
  };

  const requestAlerts = async () => {
    if (typeof window === "undefined" || !("Notification" in window) || typeof Notification.requestPermission !== "function") {
      showToast("Push notifications are not supported in this browser.");
      return;
    }
    try {
      const res = await Notification.requestPermission();
      setNotifPerm(res);
      if (res === "granted") {
        notifyExternal("Alerts Enabled 🔔", "You'll get task, focus & workout alerts!");
        showToast("Alerts enabled!");
      } else if (res === "denied") {
        showToast("Notifications blocked — enable them in browser settings.");
      }
    } catch {
      showToast("Could not enable notifications on this device.");
    }
  };

  // Persisted fired alarms (doesn't re-ring on page refresh; supports multiple due alarms!)
  const firedRef = useRef(new Set(readJsonStorage(FIRED_ALARMS_KEY, [])));
  const persistFired = () => {
    writeJsonStorage(FIRED_ALARMS_KEY, Array.from(firedRef.current).slice(-200));
  };

  useEffect(() => {
    const timer = setInterval(() => {
      const nowMs = Date.now();
      const dueNow = [];
      for (const t of tasks) {
        if (!t.alarmAt || t.completed) continue;
        const firedKey = `${t.id}@${t.alarmAt}`;
        if (firedRef.current.has(firedKey)) continue;
        const targetMs = new Date(t.alarmAt).getTime();
        if (!isNaN(targetMs) && targetMs <= nowMs && nowMs - targetMs < 3600000) {
          firedRef.current.add(firedKey);
          dueNow.push(t);
        }
      }
      if (dueNow.length > 0) {
        persistFired();
        setRingingTask(dueNow[0]);
        dueNow.forEach((t) => notifyExternal("⏰ Task Alarm!", t.title));
      }
    }, 8000);
    return () => clearInterval(timer);
  }, [tasks]);

  useEffect(() => {
    if (ringingTask) {
      startAlarmLoop(undefined, undefined, {
        force: ringingTask.id === "test",
        source: "alarm",
      });
    } else {
      stopAlarmLoop({ onlySource: "alarm" });
    }
    return () => stopAlarmLoop({ onlySource: "alarm" });
  }, [ringingTask]);

  const handleDismissAlarm = () => {
    stopAlarmLoop();
    setRingingTask(null);
  };

  const handleSnoozeAlarm = async (task, minutes) => {
    stopAlarmLoop();
    if (!task || task.id === "test") {
      showToast(`Test alarm snoozed for ${minutes}m`);
      setRingingTask(null);
      return;
    }
    const nextDate = new Date(Date.now() + minutes * 60000);
    const nextAlarmAt = formatLocalDateTimeInput(nextDate);
    try {
      if (isGuest) {
        saveGuestTasks(tasks.map((t) => (t.id === task.id ? { ...t, alarmAt: nextAlarmAt } : t)));
      } else {
        await updateDoc(doc(db, "tasks", task.id), { alarmAt: nextAlarmAt });
      }
      showToast(`Snoozed for ${minutes}m`);
    } catch {
      showToast("Could not snooze alarm.");
    }
    setRingingTask(null);
  };

  const handleSignIn = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      showToast(err?.message || "Popup blocked — please try again.");
    }
  };

  const handleSignOut = async () => {
    try {
      if (user && !user._offlineCached) await signOut(auth);
    } catch {}
    clearCachedAuthUser();
    setUser(null);
    setIsGuest(false);
    setTasks([]);
    setCustomLists([]);
    setActiveView("dashboard");
    setSearchQuery("");
    setPrivacyReady(false);
    ownTasksRef.current = {};
    sharedTasksByChunkRef.current = {};
    setRingingTask(null);
    setEditingTask(null);
    setSharingListId(null);
  };

  const applyUnlockToggle = (unlock) => {
    const key = getFitnessStorageKey(user?.uid);
    const cur = migrateAllLegacyProgress(user?.uid);
    const next = unlock
      ? { ...cur, devUnlockAll: true, updatedAt: Date.now() }
      : { ...cur, devUnlockAll: false, difficulty: "easy", updatedAt: Date.now() };
    writeJsonStorage(key, next);
    try {
      window.dispatchEvent(new CustomEvent("todo-sync-fitness-updated", { detail: { uid: user?.uid || "guest" } }));
    } catch {}
    if (user && !isGuest) {
      syncFitnessAndLeaderboard(user, isGuest, next, {
        privacyReady,
        hideFromLeaderboard: hideLeaderboard,
      }).catch(() => {});
    }
    setSearchQuery("");
    setCmdQuery("");
    setShowCmdPalette(false);
    showToast(
      unlock
        ? "🔓 All levels & exercises unlocked"
        : "🔒 Level progression restored",
      { duration: 3000 }
    );
  };

  const handleSearchInput = (val) => {
    const normalized = String(val || "").trim().toLowerCase();
    if (normalized === UNLOCK_CODE) {
      applyUnlockToggle(true);
      return;
    }
    if (normalized === "locktest") {
      applyUnlockToggle(false);
      return;
    }
    setSearchQuery(val);
  };

  const handleCmdInput = (val) => {
    const normalized = String(val || "").trim().toLowerCase();
    if (normalized === UNLOCK_CODE) {
      applyUnlockToggle(true);
      return;
    }
    if (normalized === "locktest") {
      applyUnlockToggle(false);
      return;
    }
    setCmdQuery(val);
  };

  const handleAddTask = async (e) => {
    e.preventDefault();
    if (!taskInput.trim()) return;
    const parsed = parseNaturalTask(taskInput);
    const isCustomList = activeView.startsWith("list:");
    const listId = isCustomList ? activeView.replace("list:", "") : "";

    const payload = {
      title: parsed.title,
      completed: false,
      important: activeView === "important" || parsed.important,
      myDay: activeView === "myDay" || parsed.myDay,
      dueDate: dueInput || parsed.dueDate || (activeView === "planned" ? getTodayKey() : ""),
      alarmAt: alarmInput || parsed.alarmAt || "",
      repeat: normalizeRepeat(repeatInput) || normalizeRepeat(parsed.repeat),
      note: "",
      listId,
      userId: user?.uid || "guest",
      createdAt: Date.now(),
    };

    try {
      if (isGuest) saveGuestTasks([{ ...payload, id: `g-${Date.now()}` }, ...tasks]);
      else if (user) await addDoc(collection(db, "tasks"), payload);
      setTaskInput("");
      setDueInput("");
      setAlarmInput("");
      setRepeatInput("");
      showToast(`Added "${parsed.title}"`);
    } catch {
      showToast("Failed to save task — check connection.");
    }
  };

  const handleConvertNoteToTask = async (note) => {
    const title = note.title || note.body?.slice(0, 80) || "Note Task";
    const payload = {
      title,
      completed: false,
      important: false,
      myDay: true,
      dueDate: getTodayKey(),
      alarmAt: "",
      repeat: "",
      note: note.body || "",
      listId: "",
      userId: user?.uid || "guest",
      createdAt: Date.now(),
    };
    try {
      if (isGuest) saveGuestTasks([{ ...payload, id: `g-${Date.now()}` }, ...tasks]);
      else if (user) await addDoc(collection(db, "tasks"), payload);
      showToast(`Added "${title}" to My Day!`);
    } catch {
      showToast("Could not convert note to task.");
    }
  };

  const handleQuickAddTask = async (rawTitle) => {
    const title = String(rawTitle || "").trim();
    if (!title) return "";
    const payload = {
      title,
      completed: false,
      important: false,
      myDay: true,
      dueDate: "",
      alarmAt: "",
      repeat: "",
      note: "",
      listId: "",
      userId: user?.uid || "guest",
      createdAt: Date.now(),
    };
    if (isGuest) {
      const id = `g-${Date.now()}`;
      saveGuestTasks([{ ...payload, id }, ...tasks]);
      showToast(`Added & linked "${title}"`);
      return id;
    }
    if (user) {
      const ref = await addDoc(collection(db, "tasks"), payload);
      showToast(`Added & linked "${title}"`);
      return ref.id;
    }
    return "";
  };

  // Toggle task field WITH true recurrence support!
  const toggleTaskField = async (task, field) => {
    const nextVal = !task[field];
    const rep = normalizeRepeat(task.repeat);

    try {
      if (field === "completed" && nextVal && rep) {
        const nextDue = getNextDueDate(task.dueDate, rep);
        const nextAlarm = getNextAlarmAt(task.alarmAt, nextDue);
        const nextPayload = {
          title: task.title,
          completed: false,
          important: Boolean(task.important),
          myDay: rep === "daily" ? Boolean(task.myDay) : false,
          dueDate: nextDue,
          alarmAt: nextAlarm,
          repeat: rep,
          note: task.note || "",
          listId: task.listId || "",
          userId: task.userId || user?.uid || "guest",
          createdAt: Date.now(),
        };

        if (isGuest) {
          const updated = tasks.map((t) => (t.id === task.id ? { ...t, completed: true } : t));
          saveGuestTasks([{ ...nextPayload, id: `g-${Date.now()}` }, ...updated]);
        } else {
          await updateDoc(doc(db, "tasks", task.id), { completed: true });
          await addDoc(collection(db, "tasks"), nextPayload);
        }
        showToast(`Done! Next ${repeatLabel(rep).toLowerCase()} task set for ${nextDue}`);
        return;
      }

      if (isGuest) saveGuestTasks(tasks.map((t) => (t.id === task.id ? { ...t, [field]: nextVal } : t)));
      else await updateDoc(doc(db, "tasks", task.id), { [field]: nextVal });
      if (field === "completed" && nextVal) showToast("Task completed!");
    } catch {
      showToast("Could not update task.");
    }
  };

  const openEditTask = (task) => {
    setEditingTask(task);
    setEditTitle(task.title || "");
    setEditDue(task.dueDate || "");
    setEditAlarm(task.alarmAt || "");
    setEditRepeat(normalizeRepeat(task.repeat));
    setEditNote(task.note || "");
    setEditImportant(Boolean(task.important));
    setEditMyDay(Boolean(task.myDay));
  };

  const saveEditTask = async (e) => {
    e.preventDefault();
    if (!editingTask || !editTitle.trim()) return;
    const patch = {
      title: editTitle.trim(),
      dueDate: editDue,
      alarmAt: editAlarm,
      repeat: normalizeRepeat(editRepeat),
      note: editNote.trim(),
      important: editImportant,
      myDay: editMyDay,
    };
    try {
      if (isGuest) {
        saveGuestTasks(tasks.map((t) => (t.id === editingTask.id ? { ...t, ...patch } : t)));
      } else {
        await updateDoc(doc(db, "tasks", editingTask.id), patch);
      }
      setEditingTask(null);
      showToast("Task updated!");
    } catch {
      showToast("Could not save changes.");
    }
  };

  const deleteTask = async (task) => {
    const snapshot = { ...task };
    try {
      if (isGuest) saveGuestTasks(tasks.filter((t) => t.id !== task.id));
      else await deleteDoc(doc(db, "tasks", task.id));

      showToast(`Task deleted — "${task.title}"`, {
        duration: 5000,
        undoFn: async () => {
          const { id, ...rest } = snapshot;
          try {
            if (isGuest) {
              const cur = readJsonStorage("todo_sync_guest_tasks", []);
              saveGuestTasks([snapshot, ...cur]);
            } else if (user) {
              await setDoc(doc(db, "tasks", id), rest);
            }
            showToast(`Restored "${snapshot.title}"`);
          } catch {
            showToast("Could not undo delete.");
          }
        },
      });
    } catch {
      showToast("Could not delete task.");
    }
  };

  const handleCreateList = async (e) => {
    e.preventDefault();
    if (!newListName.trim()) return;
    const code = makeShareCode();
    const payload = {
      name: newListName.trim(),
      ownerId: user?.uid || "guest",
      members: [user?.uid || "guest"],
      shareCode: code,
      createdAt: Date.now(),
    };
    try {
      if (isGuest) {
        const newId = `gl-${Date.now()}`;
        const next = [...customLists, { ...payload, id: newId }];
        setCustomLists(next);
        writeJsonStorage("todo_sync_guest_lists", next);
        setActiveView(`list:${newId}`);
      } else if (user) {
        const ref = await addDoc(collection(db, "lists"), payload);
        setActiveView(`list:${ref.id}`);
      }
      showToast(`Created list "${newListName.trim()}"`);
      setNewListName("");
      setShowNewListInput(false);
    } catch {
      showToast("Could not create list.");
    }
  };

  const handleJoinList = async (e) => {
    e.preventDefault();
    const code = joinListCode.trim().toUpperCase();
    if (!code || isGuest || !user) return;
    try {
      const snap = await getDocs(query(collection(db, "lists"), where("shareCode", "==", code)));
      if (!snap.empty) {
        await updateDoc(doc(db, "lists", snap.docs[0].id), { members: arrayUnion(user.uid) });
        setActiveView(`list:${snap.docs[0].id}`);
        setJoinListCode("");
        showToast(`Joined "${snap.docs[0].data().name}"!`);
      } else {
        showToast("No list found with that code");
      }
    } catch {
      showToast("Could not join list right now.");
    }
  };

  const handleRenameList = async (list) => {
    const nextName = renameListInput.trim();
    if (!nextName) return;
    try {
      if (isGuest) {
        const next = customLists.map((l) => (l.id === list.id ? { ...l, name: nextName } : l));
        setCustomLists(next);
        writeJsonStorage("todo_sync_guest_lists", next);
      } else {
        await updateDoc(doc(db, "lists", list.id), { name: nextName });
      }
      showToast(`Renamed to "${nextName}"`);
      setRenameListInput("");
    } catch {
      showToast("Could not rename list.");
    }
  };

  const handleDeleteOrLeaveList = async (list) => {
    const isOwner = !list.ownerId || list.ownerId === (user?.uid || "guest");
    const confirmMsg = isOwner
      ? `Delete list "${list.name}"? Tasks inside will stay under All Tasks.`
      : `Leave shared list "${list.name}"?`;
    if (!window.confirm(confirmMsg)) return;
    try {
      if (isGuest) {
        const next = customLists.filter((l) => l.id !== list.id);
        setCustomLists(next);
        writeJsonStorage("todo_sync_guest_lists", next);
      } else if (isOwner) {
        await deleteDoc(doc(db, "lists", list.id));
      } else {
        await updateDoc(doc(db, "lists", list.id), { members: arrayRemove(user.uid) });
      }
      if (activeView === `list:${list.id}`) setActiveView("tasks");
      setSharingListId(null);
      showToast(isOwner ? `Deleted "${list.name}"` : `Left "${list.name}"`);
    } catch {
      showToast("Could not update list.");
    }
  };

  const toggleVoice = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return showToast("Voice input works best in Chrome / Edge.");
    if (isListening) return;
    const rec = new SR();
    rec.lang = "en-US";
    setIsListening(true);
    rec.onresult = (ev) => {
      const text = ev.results?.[0]?.[0]?.transcript || "";
      if (text) setTaskInput((prev) => (prev ? `${prev} ${text}` : text));
    };
    rec.onerror = (ev) => {
      setIsListening(false);
      showToast(ev?.error === "not-allowed" ? "Microphone permission denied." : "Voice input failed.");
    };
    rec.onend = () => setIsListening(false);
    try {
      rec.start();
    } catch {
      setIsListening(false);
      showToast("Could not start microphone.");
    }
  };

  const applyRandomTheme = () => {
    const others = THEMES.filter((t) => t.id !== themeId);
    const pick = others[Math.floor(Math.random() * others.length)];
    if (pick) {
      setThemeId(pick.id);
      showToast(`Theme: ${pick.name}`);
    }
  };

  if (!user && !isGuest) {
    return (
      <AuthExperience
        isMobile={isMobile}
        theme={theme}
        setThemeId={setThemeId}
        onGoogleSignIn={handleSignIn}
        onGuest={() => setIsGuest(true)}
      />
    );
  }

  const currentCustomList = activeView.startsWith("list:")
    ? customLists.find((l) => l.id === activeView.replace("list:", ""))
    : null;

  const activeTasks = tasks.filter((t) => !t.completed);
  const completedCount = tasks.length - activeTasks.length;
  const badgeCounts = {
    myDay: activeTasks.filter((t) => t.myDay).length,
    important: activeTasks.filter((t) => t.important).length,
    planned: activeTasks.filter((t) => t.dueDate || t.alarmAt).length,
    tasks: activeTasks.length,
  };

  const todayKey = getTodayKey();
  const isOverdue = (task) => {
    if (task.completed) return false;
    if (task.alarmAt && new Date(task.alarmAt).getTime() < Date.now()) return true;
    if (task.dueDate && task.dueDate < todayKey) return true;
    return false;
  };

  const viewTasks = tasks.filter((t) => {
    if (searchQuery.trim()) return (t.title || "").toLowerCase().includes(searchQuery.toLowerCase());
    if (activeView === "myDay" && !t.myDay) return false;
    if (activeView === "important" && !t.important) return false;
    if (activeView === "planned" && !t.dueDate && !t.alarmAt) return false;
    if (currentCustomList && t.listId !== currentCustomList.id) return false;
    return true;
  });

  const filteredTasks = viewTasks.filter((t) => {
    if (filterStatus === "active" && t.completed) return false;
    if (filterStatus === "completed" && !t.completed) return false;
    return true;
  });

  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard, color: "text-violet-500" },
    { id: "myDay", label: "My Day", icon: Sun, color: "text-sky-500", count: badgeCounts.myDay },
    { id: "important", label: "Important", icon: Star, color: "text-rose-500", count: badgeCounts.important },
    { id: "planned", label: "Planned", icon: Calendar, color: "text-teal-500", count: badgeCounts.planned },
    { id: "tasks", label: "Tasks", icon: Home, color: "text-indigo-500", count: badgeCounts.tasks },
    { id: "exercise", label: "Exercise", icon: Dumbbell, color: "text-emerald-500" },
    { id: "calendar", label: "Calendar & Patro", icon: CalendarDays, color: "text-amber-500" },
    { id: "focus", label: "Focus Timer", icon: Target, color: "text-cyan-500" },
    { id: "habits", label: "Habits & Water", icon: Droplets, color: "text-blue-500" },
    { id: "notes", label: "Quick Notes", icon: StickyNote, color: "text-amber-500" },
    { id: "account", label: "Account & Settings", icon: User, color: "text-pink-500" },
  ];

  const viewTitles = {
    dashboard: "Dashboard",
    myDay: "My Day",
    important: "Important",
    planned: "Planned",
    tasks: "Tasks",
    exercise: "Exercise",
    calendar: "Calendar & Patro",
    focus: "Focus Timer",
    habits: "Habits & Water",
    notes: "Quick Notes",
    account: "Account & Settings",
  };
  const viewTitle = viewTitles[activeView] || currentCustomList?.name || "Tasks";
  const isSpecialView = CUSTOM_VIEWS.includes(activeView) && !searchQuery;
  const sharingList = customLists.find((l) => l.id === sharingListId);

  const subtleBtn = isLight
    ? "bg-slate-200/80 border-slate-300 text-slate-800 hover:bg-slate-300"
    : "bg-white/10 border-white/15 text-white hover:bg-white/20";
  const dividerCls = isLight ? "border-slate-200" : "border-white/10";
  const hoverItem = isLight ? "hover:bg-slate-900/10" : "hover:bg-white/10";

  const glassSidebar =
    uiPrefs.glass === "crisp"
      ? isLight
        ? "bg-white/95 border-slate-200 text-slate-800"
        : "bg-slate-950/90 border-white/10 text-slate-100"
      : uiPrefs.glass === "ultra"
      ? isLight
        ? "bg-white/60 border-white/60 text-slate-900 glass-pro"
        : "bg-slate-950/45 border-white/15 text-slate-100 glass-pro"
      : isLight
      ? "bg-white/80 border-slate-200/80 text-slate-800 backdrop-blur-xl"
      : "bg-slate-950/70 border-white/10 text-slate-100 backdrop-blur-xl";

  const glassCard =
    uiPrefs.glass === "crisp"
      ? isLight
        ? "bg-white border-slate-200 shadow-sm"
        : "bg-slate-900/90 border-white/10"
      : uiPrefs.glass === "ultra"
      ? isLight
        ? "bg-white/65 border-white/60 glass-pro"
        : "bg-slate-900/45 border-white/15 glass-pro"
      : isLight
      ? "bg-white/90 border-slate-200 shadow-sm backdrop-blur-md"
      : "bg-slate-900/65 border-white/10 backdrop-blur-md";

  const isCompact = uiPrefs.density === "compact";

  const syncPill =
    !isOnline || isGuest
      ? {
          cls: isLight
            ? "bg-amber-100 border-amber-300 text-amber-800"
            : "bg-amber-500/15 border-amber-500/30 text-amber-400",
          icon: WifiOff,
          spin: false,
          label: "Offline — changes saved locally",
        }
      : isSyncing
      ? {
          cls: isLight
            ? "bg-cyan-100 border-cyan-300 text-cyan-800"
            : "bg-cyan-500/15 border-cyan-500/30 text-cyan-300",
          icon: RefreshCw,
          spin: true,
          label: "Syncing...",
        }
      : {
          cls: isLight
            ? "bg-emerald-100 border-emerald-300 text-emerald-800"
            : "bg-emerald-500/15 border-emerald-500/30 text-emerald-400",
          icon: Wifi,
          spin: false,
          label: "Synced",
        };
  const SyncIcon = syncPill.icon;

  const qLower = cmdQuery.trim().toLowerCase();
  const cmdViews = navItems.filter((n) => !qLower || n.label.toLowerCase().includes(qLower));
  const cmdThemes = qLower
    ? THEMES.filter((t) => t.name.toLowerCase().includes(qLower) || t.mode.includes(qLower)).slice(0, 6)
    : [];
  const cmdTasks = qLower
    ? tasks.filter((t) => (t.title || "").toLowerCase().includes(qLower)).slice(0, 5)
    : [];

  return (
    <div
      style={{ colorScheme: isLight ? "light" : "dark" }}
      className={`h-[100dvh] w-screen overflow-hidden max-md:overflow-clip flex bg-gradient-to-br ${theme.bg} ${isLight ? "text-slate-900" : "text-white"} relative`}
    >
      {uiPrefs.pattern !== "none" && (
        <div className="absolute inset-0 pointer-events-none z-0" style={getPatternStyle(uiPrefs.pattern, isLight)} />
      )}

      {uiPrefs.aurora && (
        <>
          <div className={`w-[28rem] h-[28rem] rounded-full blur-3xl absolute -top-28 right-8 pointer-events-none opacity-65 animate-aurora ${theme.orb1}`} />
          <div className={`w-[24rem] h-[24rem] rounded-full blur-3xl absolute -bottom-16 left-56 pointer-events-none opacity-55 animate-aurora ${theme.orb2}`} />
          <div className={`w-72 h-72 rounded-full blur-3xl absolute top-1/3 left-1/2 pointer-events-none opacity-45 animate-pulse ${theme.orb3}`} />
        </>
      )}

      {isMobile ? (
        <ErrorBoundary
          name="Mobile View"
          isLight={isLight}
          reloadLabel="Reload"
          onGoHome={() => window.location.reload()}
        >
          <Suspense fallback={<ViewFallback isLight={isLight} />}>
            <MobileApp
          user={user}
          isGuest={isGuest}
          theme={theme}
          themeCount={THEMES.length}
          setThemeId={setThemeId}
          isLight={isLight}
          glassCard={glassCard}
          activeView={activeView}
          setActiveView={setActiveView}
          searchQuery={searchQuery}
          setSearchQuery={handleSearchInput}
          filterStatus={filterStatus}
          setFilterStatus={setFilterStatus}
          tasks={tasks}
          filteredTasks={filteredTasks}
          activeTasks={activeTasks}
          completedCount={completedCount}
          badgeCounts={badgeCounts}
          customLists={customLists}
          currentCustomList={currentCustomList}
          taskInput={taskInput}
          setTaskInput={setTaskInput}
          dueInput={dueInput}
          setDueInput={setDueInput}
          alarmInput={alarmInput}
          setAlarmInput={setAlarmInput}
          repeatInput={repeatInput}
          setRepeatInput={setRepeatInput}
          isListening={isListening}
          toggleVoice={toggleVoice}
          handleAddTask={handleAddTask}
          toggleTaskField={toggleTaskField}
          deleteTask={deleteTask}
          onEditTask={openEditTask}
          newListName={newListName}
          setNewListName={setNewListName}
          handleCreateList={handleCreateList}
          joinListCode={joinListCode}
          setJoinListCode={setJoinListCode}
          handleJoinList={handleJoinList}
          setSharingListId={(id) => {
            const list = customLists.find((l) => l.id === id);
            setRenameListInput(list?.name || "");
            setSharingListId(id);
          }}
          notifPerm={notifPerm}
          requestAlerts={requestAlerts}
          playAlarmChime={playAlarmChime}
          setRingingTask={setRingingTask}
          notifyExternal={notifyExternal}
          setShowThemeMenu={setShowThemeMenu}
          handleSignIn={handleSignIn}
          handleSignOut={handleSignOut}
          hideLeaderboard={hideLeaderboard}
          privacyReady={privacyReady}
          savingPrivacy={savingPrivacy}
          toggleLeaderboardPrivacy={toggleLeaderboardPrivacy}
          isOnline={isOnline}
          isSyncing={isSyncing}
          canInstall={canInstall}
          promptInstall={promptInstall}
          onStartPomodoro={() => {
            setFocusAutoStart((n) => n + 1);
            setActiveView("focus");
          }}
          focusAutoStart={focusAutoStart}
          onFocusAutoStartHandled={() => setFocusAutoStart(0)}
          handleExportBackup={handleExportBackup}
          handleExportTxt={handleExportTxt}
          handleExportCsv={handleExportCsv}
          handleImportBackupFile={handleImportBackupFile}
          onConvertNoteToTask={handleConvertNoteToTask}
          onQuickAddTask={handleQuickAddTask}
          guestMigrationCount={guestMigrationCount}
          onMigrateGuestData={handleMigrateGuestData}
          onDismissGuestMigration={dismissGuestMigration}
          />
          </Suspense>
        </ErrorBoundary>
      ) : (
        <>
          {/* LEFT SIDEBAR */}
          <aside className={`flex w-64 shrink-0 border-r flex-col justify-between p-3.5 z-20 ${glassSidebar}`}>
            <div className="flex-1 min-h-0 space-y-3 overflow-y-auto pb-4 pr-0.5">
              {/* Brand Mark */}
              <div className="flex items-center gap-2.5 px-1.5 pt-0.5 pb-1">
                <div className={`w-8 h-8 rounded-xl bg-gradient-to-br ${theme.btn} flex items-center justify-center shadow-lg text-white shrink-0`}>
                  <Sparkles className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-black tracking-tight leading-none">TodoSync OS</div>
                  <div className="text-[10px] font-bold opacity-55 mt-0.5">Life • Focus • Fitness</div>
                </div>
              </div>

              {/* User Profile Card */}
              <div className={`rounded-2xl border p-2 flex items-center justify-between gap-2 ${isLight ? "bg-slate-100/80 border-slate-200" : "bg-white/[0.04] border-white/10"}`}>
                <button
                  onClick={() => {
                    setSearchQuery("");
                    setActiveView("account");
                  }}
                  className="flex-1 flex items-center gap-2.5 min-w-0 text-left hover:opacity-90 transition"
                  title={`Open Account & Settings (${user?.email || "Offline ready"})`}
                >
                  <div className="relative shrink-0">
                    <UserAvatar user={user} gradientClass={theme.btn} className="w-8 h-8 rounded-full border border-white/25 shadow-sm" />
                    <span className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-slate-950 ${isOnline ? "bg-emerald-400" : "bg-amber-400"}`} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-black truncate">{user?.displayName || "Guest User"}</div>
                    <div className="text-[10px] leading-tight opacity-60 truncate" title={user?.email || "Offline ready"}>
                      {user?.email || "Offline ready"}
                    </div>
                  </div>
                </button>
                <button
                  onClick={handleSignOut}
                  title="Sign out"
                  aria-label="Sign out"
                  className={`p-1.5 rounded-lg opacity-65 hover:opacity-100 transition shrink-0 ${hoverItem}`}
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 opacity-50" />
                <input
                  ref={searchInputRef}
                  value={searchQuery}
                  onChange={(e) => handleSearchInput(e.target.value)}
                  placeholder="Search tasks... (/)"
                  className={`w-full pl-8 pr-3 py-2 rounded-xl border text-xs outline-none transition ${
                    isLight ? "bg-slate-100/80 border-slate-300 focus:bg-white" : "bg-white/[0.05] border-white/10 focus:bg-white/10 focus:border-cyan-400/50"
                  }`}
                />
              </div>

              {/* Grouped Navigation */}
              <nav className="space-y-3">
                {[
                  { label: "Tasks", ids: ["dashboard", "myDay", "important", "planned", "tasks"] },
                  { label: "Wellness & Lab", ids: ["exercise", "focus", "habits", "calendar", "notes"] },
                  { label: "System", ids: ["account"] },
                ].map((group) => {
                  const groupItems = navItems.filter((n) => group.ids.includes(n.id));
                  if (!groupItems.length) return null;
                  return (
                    <div key={group.label} className="space-y-0.5">
                      <div className="px-3 pb-0.5 text-[10px] font-extrabold uppercase tracking-widest opacity-40">
                        {group.label}
                      </div>
                      {groupItems.map((item) => {
                        const Icon = item.icon;
                        const active = activeView === item.id && !searchQuery;
                        return (
                          <button
                            key={item.id}
                            onClick={() => {
                              setSearchQuery("");
                              setActiveView(item.id);
                            }}
                            className={`w-full flex items-center justify-between px-3 ${isCompact ? "py-1.5" : "py-2"} rounded-xl text-[13px] relative group transition-all duration-150 ${
                              active
                                ? isLight
                                  ? "bg-gradient-to-r from-slate-900/10 to-slate-900/5 font-extrabold shadow-sm"
                                  : "bg-gradient-to-r from-white/15 to-white/[0.05] font-extrabold shadow-md ring-1 ring-white/15"
                                : `opacity-80 hover:opacity-100 hover:translate-x-0.5 ${hoverItem}`
                            }`}
                          >
                            <span className="flex items-center gap-2.5 truncate">
                              <span
                                className={`w-1 rounded-full bg-gradient-to-b ${theme.btn} absolute left-1 shadow-[0_0_10px_rgba(34,211,238,0.85)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                                  active ? "h-5 opacity-100 scale-y-100" : "h-0 opacity-0 scale-y-50"
                                }`}
                              />
                              <span
                                className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 transition-transform duration-200 ${
                                  active
                                    ? isLight
                                      ? "bg-white shadow-sm scale-105"
                                      : "bg-white/10 scale-105"
                                    : "bg-transparent group-hover:bg-white/5 group-hover:scale-105"
                                }`}
                              >
                                <Icon className={`w-3.5 h-3.5 ${item.color} ${active ? "animate-nav-bounce" : ""}`} />
                              </span>
                              <span className="truncate">{item.label}</span>
                            </span>
                            {item.count > 0 && (
                              <span className={`text-[10px] font-black px-1.5 py-0.5 rounded-md ${isLight ? "bg-slate-200 text-slate-700" : "bg-cyan-500/20 text-cyan-300"}`}>
                                {item.count}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  );
                })}
              </nav>

              {customLists.length > 0 && (
                <div className={`pt-2 border-t ${dividerCls} space-y-1`}>
                  <div className="px-3 text-[10px] font-extrabold uppercase tracking-wider opacity-45">Custom Lists</div>
                  {customLists.map((list) => {
                    const active = activeView === `list:${list.id}`;
                    const listCount = activeTasks.filter((t) => t.listId === list.id).length;
                    return (
                      <button
                        key={list.id}
                        onClick={() => {
                          setSearchQuery("");
                          setActiveView(`list:${list.id}`);
                        }}
                        className={`w-full flex items-center justify-between px-3 ${isCompact ? "py-1.5" : "py-2"} rounded-xl text-sm transition ${
                          active
                            ? isLight
                              ? "bg-slate-900/10 font-extrabold"
                              : "bg-white/15 font-extrabold ring-1 ring-white/15"
                            : `opacity-80 hover:opacity-100 ${hoverItem}`
                        }`}
                      >
                        <span className="flex items-center gap-2.5 truncate">
                          <List className="w-4 h-4 text-violet-500 shrink-0" />
                          <span className="truncate">{list.name}</span>
                        </span>
                        <span className="flex items-center gap-1.5 shrink-0">
                          {list.members?.length > 1 && <Users className="w-3.5 h-3.5 text-cyan-500" />}
                          {listCount > 0 && <span className="text-[10px] font-bold opacity-65">{listCount}</span>}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className={`shrink-0 space-y-2 pt-2 border-t ${dividerCls}`}>
              {!isGuest && (
                <form onSubmit={handleJoinList} className="flex items-center gap-1.5">
                  <input
                    value={joinListCode}
                    onChange={(e) => setJoinListCode(e.target.value)}
                    placeholder="Join list code"
                    className={`flex-1 min-w-0 px-2.5 py-1.5 rounded-xl border text-xs outline-none ${
                      isLight ? "bg-slate-100 border-slate-300" : "bg-white/5 border-white/10"
                    }`}
                  />
                  {joinListCode.trim() && (
                    <button type="submit" className={`px-2.5 py-1.5 rounded-xl bg-gradient-to-r ${theme.btn} text-white text-xs font-bold`}>
                      Join
                    </button>
                  )}
                </form>
              )}
              {showNewListInput ? (
                <form onSubmit={handleCreateList} className="flex items-center gap-1">
                  <input
                    autoFocus
                    value={newListName}
                    onChange={(e) => setNewListName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Escape") {
                        setShowNewListInput(false);
                        setNewListName("");
                      }
                    }}
                    placeholder="List name..."
                    className={`flex-1 min-w-0 px-2.5 py-1.5 rounded-xl border text-xs outline-none ${
                      isLight ? "bg-slate-100 border-slate-300" : "bg-white/10 border-white/15"
                    }`}
                  />
                  <button type="submit" className="px-2 py-1.5 rounded-xl bg-emerald-500 text-slate-950 text-xs font-extrabold shrink-0">
                    Add
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowNewListInput(false);
                      setNewListName("");
                    }}
                    aria-label="Cancel new list"
                    title="Cancel"
                    className={`p-1.5 rounded-xl border shrink-0 ${subtleBtn}`}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </form>
              ) : (
                <button
                  onClick={() => setShowNewListInput(true)}
                  className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold opacity-80 hover:opacity-100 transition ${hoverItem}`}
                >
                  <Plus className="w-4 h-4" /> New list
                </button>
              )}
            </div>
          </aside>

          {/* DESKTOP LAPTOP COCKPIT */}
          <main className="flex-1 flex flex-col min-w-0 h-full overflow-hidden relative z-10">
            <header className={`px-7 py-3.5 border-b flex flex-wrap items-center justify-between gap-3 shrink-0 backdrop-blur-xl ${isLight ? "bg-white/55 border-slate-200/80" : "bg-slate-950/35 border-white/10"}`}>
              <div className="flex items-center gap-3">
                <div>
                  <div className="flex items-center gap-2.5">
                    <h1 className={`text-2xl font-black tracking-tight ${theme.accent}`}>
                      {searchQuery ? `Search: "${searchQuery}"` : viewTitle}
                    </h1>
                    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${syncPill.cls}`}>
                      <SyncIcon className={`w-3 h-3 ${syncPill.spin ? "animate-spin" : ""}`} />
                      {syncPill.label}
                    </span>
                  </div>
                </div>
                {currentCustomList && (
                  <button
                    onClick={() => {
                      setRenameListInput(currentCustomList.name || "");
                      setSharingListId(currentCustomList.id);
                    }}
                    className={`px-3 py-1 rounded-full border text-xs font-bold flex items-center gap-1.5 transition ${subtleBtn}`}
                  >
                    <Share2 className="w-3.5 h-3.5 text-cyan-500" />
                    Manage / Share ({currentCustomList.members?.length || 1})
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2">
                {canInstall && (
                  <button
                    type="button"
                    onClick={promptInstall}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition ${subtleBtn}`}
                    title="Install TodoSync OS as an app"
                  >
                    <Download className="w-3.5 h-3.5 text-emerald-500" />
                    <span>Install App</span>
                  </button>
                )}
                <button
                  onClick={() => {
                    setShowCmdPalette(true);
                    setCmdQuery("");
                  }}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-bold transition ${subtleBtn}`}
                  title="Quick Command Palette (Ctrl + K)"
                >
                  <Command className="w-3.5 h-3.5 opacity-75" />
                  <span>Quick Jump</span>
                  <kbd className={`px-1.5 py-0.5 rounded text-[10px] font-mono ${isLight ? "bg-slate-300 text-slate-800" : "bg-black/25"}`}>
                    Ctrl K
                  </kbd>
                </button>

                <button
                  onClick={requestAlerts}
                  className={`px-2.5 py-1.5 rounded-xl border text-[11px] font-bold flex items-center gap-1.5 transition ${
                    notifPerm === "granted"
                      ? isLight
                        ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                        : "bg-emerald-500/10 border-emerald-500/20 text-emerald-300/90"
                      : subtleBtn
                  }`}
                  title={notifPerm === "granted" ? "Browser notifications enabled" : "Enable browser notifications"}
                >
                  <Bell className="w-3.5 h-3.5" />
                  <span>{notifPerm === "granted" ? "Alerts On" : "Enable Alerts"}</span>
                </button>

                {!isSpecialView && viewTasks.length > 0 && (
                  <div
                    className={`flex items-center p-1 rounded-xl border text-xs font-bold ${
                      isLight ? "bg-slate-200/80 border-slate-300" : "bg-black/20 border-white/10"
                    }`}
                  >
                    {["all", "active", "completed"].map((s) => (
                      <button
                        key={s}
                        onClick={() => setFilterStatus(s)}
                        className={`px-2.5 py-1 rounded-lg capitalize transition ${
                          filterStatus === s
                            ? isLight
                              ? "bg-white text-slate-900 shadow-sm"
                              : "bg-white/20 shadow-sm"
                            : "opacity-65 hover:opacity-100"
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                )}

                <button
                  onClick={() => setThemeId(isLight ? "midnight" : "cloud")}
                  className={`p-2 rounded-xl border transition ${subtleBtn}`}
                  title="Switch Dark / Light"
                  aria-label="Switch Dark / Light"
                >
                  {isLight ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4 text-amber-300" />}
                </button>

                <button
                  onClick={() => setShowThemeMenu(true)}
                  className={`p-2 rounded-xl border transition ${subtleBtn}`}
                  title={`Open Theme Studio (${THEMES.length} Themes)`}
                  aria-label={`Open Theme Studio (${THEMES.length} Themes)`}
                >
                  <Palette className="w-4 h-4 text-cyan-400" />
                </button>
              </div>
            </header>

            {guestMigrationCount > 0 && user && !isGuest && (
              <div
                className={`mx-7 mt-2 mb-1 px-4 py-2.5 rounded-2xl border flex items-center justify-between gap-3 text-xs shrink-0 ${
                  isLight ? "bg-indigo-50 border-indigo-200 text-indigo-900" : "bg-indigo-500/20 border-indigo-400/35 text-indigo-100"
                }`}
              >
                <span className="font-bold">Found {guestMigrationCount} local guest task(s)/list(s) on this device. Import them to your Google account?</span>
                <div className="flex items-center gap-2">
                  <button onClick={handleMigrateGuestData} className="px-3 py-1 rounded-xl bg-indigo-600 text-white font-extrabold">
                    Import Now
                  </button>
                  <button onClick={dismissGuestMigration} className="px-2 py-1 opacity-70 hover:opacity-100 font-bold">
                    Dismiss
                  </button>
                </div>
              </div>
            )}

            <div key={searchQuery ? "search" : activeView} className="flex-1 flex flex-col min-h-0 overflow-hidden pt-4 animate-page-in">
              {activeView === "account" && !searchQuery ? (
                <div className="flex-1 overflow-y-auto px-7 pb-6 space-y-4 max-w-3xl w-full mx-auto">
                  <div className={`rounded-3xl border p-6 ${glassCard}`}>
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-4 min-w-0">
                        <UserAvatar user={user} gradientClass={theme.btn} className="w-16 h-16 rounded-2xl border-2 border-white/25 shadow-lg" textClass="text-2xl" />
                        <div className="min-w-0">
                          <h2 className="text-xl font-black truncate">{user?.displayName || "Guest User"}</h2>
                          <p className="text-xs opacity-65 truncate">{user?.email || "Local Guest Mode"}</p>
                          <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold mt-2 border ${syncPill.cls}`}>
                            <SyncIcon className="w-3 h-3" />
                            {syncPill.label}
                          </span>
                        </div>
                      </div>
                      {isGuest ? (
                        <button onClick={handleSignIn} className="px-4 py-2.5 rounded-2xl bg-white text-slate-900 font-extrabold text-xs flex items-center gap-2 shadow-lg border border-slate-200">
                          <GoogleIcon /> Sign in with Google
                        </button>
                      ) : (
                        <button
                          onClick={handleSignOut}
                          className={`px-4 py-2.5 rounded-2xl border font-extrabold text-xs flex items-center gap-2 ${
                            isLight ? "bg-rose-50 hover:bg-rose-100 border-rose-300 text-rose-700" : "bg-rose-500/15 hover:bg-rose-500/25 border-rose-500/30 text-rose-400"
                          }`}
                        >
                          <LogOut className="w-4 h-4" /> Sign Out
                        </button>
                      )}
                    </div>
                  </div>

                  <div className={`rounded-3xl border p-5 ${glassCard}`}>
                    <Suspense fallback={<ViewFallback isLight={isLight} />}>
                      <SoundSettingsPanel
                        isLight={isLight}
                        notifPerm={notifPerm}
                        onRequestAlerts={requestAlerts}
                      />
                    </Suspense>
                  </div>

                  <div className={`rounded-3xl border p-5 flex flex-wrap items-center justify-between gap-4 ${glassCard}`}>
                    <div>
                      <div className="text-xs font-extrabold uppercase tracking-wider opacity-70 flex items-center gap-2">
                        <Palette className="w-4 h-4 text-cyan-400" /> Appearance &amp; Themes
                      </div>
                      <p className="text-xs opacity-65 mt-1">
                        Browse {THEMES.length} handcrafted themes, dark/light modes, and glass FX. Current: <strong>{theme.name}</strong>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowThemeMenu(true)}
                      className={`px-4 py-2 rounded-xl bg-gradient-to-r ${theme.btn} text-white text-xs font-extrabold flex items-center gap-1.5 shadow hover:opacity-95 transition`}
                    >
                      <Palette className="w-3.5 h-3.5" /> Open {THEMES.length} Themes
                    </button>
                  </div>

                  <div className={`rounded-3xl border p-5 space-y-4 ${glassCard}`}>
                    <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider opacity-70">
                      <Shield className="w-4 h-4 text-emerald-500" /> Privacy & Leaderboard
                    </div>
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <div className="text-sm font-extrabold flex items-center gap-2">
                          <Trophy className="w-4 h-4 text-amber-500" /> Show my name on Friend XP Leaderboard
                        </div>
                        <p className="text-xs opacity-65 mt-0.5">Turn OFF to hide your name and XP from friends.</p>
                      </div>
                      <button
                        disabled={savingPrivacy}
                        onClick={toggleLeaderboardPrivacy}
                        className={`px-3.5 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 border ${
                          !hideLeaderboard
                            ? isLight
                              ? "bg-emerald-100 border-emerald-300 text-emerald-800"
                              : "bg-emerald-500/20 border-emerald-400/40 text-emerald-400"
                            : isLight
                            ? "bg-rose-100 border-rose-300 text-rose-800"
                            : "bg-rose-500/15 border-rose-400/35 text-rose-400"
                        }`}
                      >
                        {!hideLeaderboard ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                        {!hideLeaderboard ? "Visible" : "Hidden"}
                      </button>
                    </div>
                  </div>

                  <div className={`rounded-3xl border p-5 space-y-4 ${glassCard}`}>
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-xs font-extrabold uppercase tracking-wider opacity-70 flex items-center gap-2">
                          <Download className="w-4 h-4 text-cyan-400" /> Export / Import Data
                        </div>
                        <p className="text-xs opacity-65 mt-1">
                          Save all tasks, lists, habits, workouts, notes, and theme preferences as a validated .json file, or restore from a previous backup.
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={handleExportBackup}
                          className={`px-3.5 py-2 rounded-xl border text-xs font-extrabold flex items-center gap-1.5 transition ${
                            isLight
                              ? "bg-cyan-50 hover:bg-cyan-100 border-cyan-300 text-cyan-800"
                              : "bg-cyan-500/20 hover:bg-cyan-500/30 border-cyan-400/35 text-cyan-200"
                          }`}
                        >
                          <Download className="w-3.5 h-3.5" /> Export Backup
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setImportError("");
                            fileInputRef.current?.click();
                          }}
                          className={`px-3.5 py-2 rounded-xl border text-xs font-extrabold flex items-center gap-1.5 transition ${
                            isLight
                              ? "bg-indigo-100 hover:bg-indigo-200 border-indigo-300 text-indigo-800"
                              : "bg-indigo-500/20 hover:bg-indigo-500/30 border-indigo-400/35 text-indigo-200"
                          }`}
                        >
                          <Upload className="w-3.5 h-3.5" /> Import Backup
                        </button>
                        <button
                          type="button"
                          onClick={handleExportTxt}
                          className={`px-3 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 ${subtleBtn}`}
                          title="Export tasks checklist as .txt"
                        >
                          <Download className="w-3.5 h-3.5" /> TXT
                        </button>
                        <button
                          type="button"
                          onClick={handleExportCsv}
                          className={`px-3 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 ${subtleBtn}`}
                          title="Export tasks spreadsheet as .csv"
                        >
                          <Download className="w-3.5 h-3.5" /> CSV
                        </button>
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="application/json,.json"
                          onChange={handleImportBackupFile}
                          className="hidden"
                        />
                      </div>
                    </div>

                    {importError && (
                      <div
                        role="alert"
                        className={`rounded-2xl border px-3.5 py-2.5 flex items-start justify-between gap-3 text-xs ${
                          isLight
                            ? "bg-rose-50 border-rose-200 text-rose-800"
                            : "bg-rose-500/15 border-rose-400/35 text-rose-200"
                        }`}
                      >
                        <div className="flex items-start gap-2 min-w-0">
                          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-500" />
                          <span className="font-semibold leading-snug break-words">{importError}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setImportError("")}
                          className="opacity-70 hover:opacity-100 shrink-0"
                          aria-label="Dismiss import error"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ) : activeView === "dashboard" && !searchQuery ? (
                <Suspense fallback={<ViewFallback isLight={isLight} />}>
                  <DashboardMode
                    user={user}
                    isGuest={isGuest}
                    isLight={isLight}
                    isMobile={false}
                    isOnline={isOnline}
                    tasks={tasks}
                    onNavigate={(v) => setActiveView(v)}
                    onStartPomodoro={() => {
                      setFocusAutoStart((n) => n + 1);
                      setActiveView("focus");
                    }}
                    privacyReady={privacyReady}
                    hideLeaderboard={hideLeaderboard}
                  />
                </Suspense>
              ) : activeView === "calendar" && !searchQuery ? (
                <ErrorBoundary
                  name="Calendar & Patro"
                  isLight={isLight}
                  reloadLabel="Reload Patro"
                  onGoHome={() => setActiveView("dashboard")}
                >
                  <Suspense fallback={<ViewFallback isLight={isLight} />}>
                    <CalendarMode user={user} isGuest={isGuest} isLight={isLight} isMobile={false} tasks={tasks} />
                  </Suspense>
                </ErrorBoundary>
              ) : activeView === "exercise" && !searchQuery ? (
                <Suspense fallback={<ViewFallback isLight={isLight} />}>
                  <ExerciseMode
                    user={user}
                    isGuest={isGuest}
                    isLight={isLight}
                    isMobile={false}
                    notifyExternal={notifyExternal}
                    playAlarmSound={playAlarmChime}
                    privacyReady={privacyReady}
                    hideLeaderboard={hideLeaderboard}
                  />
                </Suspense>
              ) : activeView === "focus" && !searchQuery ? (
                <Suspense fallback={<ViewFallback isLight={isLight} />}>
                  <FocusMode
                    user={user}
                    isGuest={isGuest}
                    isLight={isLight}
                    isMobile={false}
                    tasks={tasks}
                    customLists={customLists}
                    onQuickAddTask={handleQuickAddTask}
                    notifyExternal={notifyExternal}
                    playAlarmSound={playAlarmChime}
                    privacyReady={privacyReady}
                    hideLeaderboard={hideLeaderboard}
                    autoStartSignal={focusAutoStart}
                    onAutoStartHandled={() => setFocusAutoStart(0)}
                  />
                </Suspense>
              ) : activeView === "habits" && !searchQuery ? (
                <Suspense fallback={<ViewFallback isLight={isLight} />}>
                  <HabitsMode user={user} isGuest={isGuest} isLight={isLight} isMobile={false} />
                </Suspense>
              ) : activeView === "notes" && !searchQuery ? (
                <Suspense fallback={<ViewFallback isLight={isLight} />}>
                  <NotesMode user={user} isGuest={isGuest} isLight={isLight} isMobile={false} onConvertToTask={handleConvertNoteToTask} />
                </Suspense>
              ) : (
                <div className="flex-1 flex min-h-0 overflow-hidden px-7 gap-6">
                  {/* LEFT COLUMN: HERO BANNER + TASK STREAM + QUICK ADD */}
                  <div className="flex-1 flex flex-col min-w-0 min-h-0">
                    {(() => {
                      const heroCfg = searchQuery
                        ? { grad: "from-slate-800 via-indigo-900 to-slate-900", tag: "Search Results", sub: `${filteredTasks.length} matching task(s)`, icon: Search }
                        : activeView === "myDay"
                        ? { grad: "from-amber-500 via-orange-500 to-rose-500", tag: "Today's Focus", sub: "Clear your top priorities for today", icon: Sun }
                        : activeView === "important"
                        ? { grad: "from-rose-500 via-pink-500 to-fuchsia-600", tag: "Starred Priorities", sub: "High-impact tasks that matter most", icon: Star }
                        : activeView === "planned"
                        ? { grad: "from-cyan-500 via-sky-500 to-blue-600", tag: "Scheduled Timeline", sub: "Upcoming deadlines and reminders", icon: Calendar }
                        : { grad: "from-indigo-600 via-violet-600 to-purple-600", tag: "Master Task Hub", sub: "All active and completed items in one view", icon: Home };
                      const HeroIcon = heroCfg.icon;
                      const doneHere = viewTasks.filter((t) => t.completed).length;
                      const pctHere = viewTasks.length ? Math.round((doneHere / viewTasks.length) * 100) : 0;
                      return (
                        <div className={`mb-4 rounded-3xl p-4 sm:p-5 bg-gradient-to-r ${heroCfg.grad} text-white shadow-xl relative overflow-hidden shrink-0`}>
                          <div className="pointer-events-none absolute -top-12 -right-12 w-44 h-44 rounded-full bg-white/15 blur-2xl" />
                          <div className="relative z-10 flex items-center justify-between gap-4">
                            <div className="flex items-center gap-3.5 min-w-0">
                              <div className="w-11 h-11 rounded-2xl bg-black/25 backdrop-blur flex items-center justify-center shrink-0">
                                <HeroIcon className="w-5 h-5" />
                              </div>
                              <div className="min-w-0">
                                <div className="text-[10px] font-black uppercase tracking-widest text-white/85">{heroCfg.tag}</div>
                                <h2 className="text-xl font-black leading-tight truncate">{searchQuery ? `"${searchQuery}"` : viewTitle}</h2>
                                <p className="text-xs text-white/90 truncate">{heroCfg.sub}</p>
                              </div>
                            </div>
                            <div className="text-right shrink-0">
                              <div className="text-2xl font-black leading-none">{pctHere}%</div>
                              <div className="text-[10px] font-bold uppercase tracking-wider text-white/80 mt-0.5">
                                {doneHere}/{viewTasks.length} Done
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })()}
                    <div className="flex-1 overflow-y-auto pb-4 space-y-2.5 pr-1">
                      {filteredTasks.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-center opacity-75 py-16">
                          <div className={`w-16 h-16 rounded-3xl bg-gradient-to-br ${theme.btn} opacity-90 flex items-center justify-center mb-4 shadow-xl`}>
                            <Sparkles className="w-8 h-8 text-white" />
                          </div>
                          <div className="font-extrabold text-lg">No tasks in {viewTitle} yet.</div>
                          <p className="text-xs mt-1 max-w-sm opacity-80">
                            Add one below — or press <kbd className={`px-1.5 py-0.5 rounded font-mono ${isLight ? "bg-slate-200" : "bg-white/15"}`}>Ctrl K</kbd> to jump anywhere!
                          </p>
                        </div>
                      ) : (
                        filteredTasks.map((task) => {
                          const overdue = isOverdue(task);
                          const repText = repeatLabel(task.repeat);
                          return (
                            <div
                              key={task.id}
                              className={`rounded-2xl border px-4 ${isCompact ? "py-2.5" : "py-3.5"} flex items-center gap-3.5 card-interactive animate-card-in ${glassCard}`}
                            >
                              <button
                                onClick={() => toggleTaskField(task, "completed")}
                                className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-all duration-200 active:scale-90 ${
                                  task.completed
                                    ? "bg-emerald-500 border-emerald-500 text-white shadow-[0_0_10px_rgba(16,185,129,0.45)]"
                                    : "border-slate-400 hover:border-emerald-400"
                                }`}
                                aria-label="Toggle completed"
                              >
                                {task.completed && (
                                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5">
                                    <path d="M5 12.5l4.5 4.5L19 7.5" className="animate-check-draw" />
                                  </svg>
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => openEditTask(task)}
                                className="flex-1 min-w-0 text-left"
                              >
                                <div className={`text-sm font-semibold truncate transition-opacity duration-200 ${task.completed ? "opacity-50" : ""}`}>
                                  <span className={`strike-wipe ${task.completed ? "is-done" : ""}`}>{task.title}</span>
                                </div>
                                <div className="flex flex-wrap items-center gap-2 text-[11px] opacity-80 mt-0.5">
                                  {task.myDay && <span className="text-sky-500 font-semibold">My Day</span>}
                                  {overdue && (
                                    <span className="text-rose-500 font-extrabold flex items-center gap-0.5">
                                      <AlertCircle className="w-3 h-3" /> Overdue
                                    </span>
                                  )}
                                  {task.dueDate && <span>Due: {task.dueDate}</span>}
                                  {task.alarmAt && (
                                    <span className={`flex items-center gap-1 font-semibold ${isLight ? "text-amber-700" : "text-amber-400"}`}>
                                      <Clock className="w-3 h-3" /> {task.alarmAt.replace("T", " ")}
                                    </span>
                                  )}
                                  {repText && <span className="text-violet-500 font-semibold">{repText}</span>}
                                  {task.note && <span className="opacity-65 truncate max-w-[200px]">• {task.note}</span>}
                                </div>
                              </button>
                              <button onClick={() => openEditTask(task)} className={`p-1.5 rounded-lg opacity-60 hover:opacity-100 ${hoverItem}`} title="Edit task" aria-label={`Edit task: ${task.title}`}>
                                <Edit3 className="w-4 h-4" />
                              </button>
                              <button onClick={() => toggleTaskField(task, "important")} className={`p-1.5 rounded-lg active:scale-90 transition-transform ${hoverItem}`} title="Toggle important" aria-label={task.important ? `Unmark important: ${task.title}` : `Mark important: ${task.title}`}>
                                <Star
                                  key={task.important ? "imp-on" : "imp-off"}
                                  className={`w-4 h-4 transition-colors ${task.important ? "fill-amber-400 text-amber-400 animate-star-pop" : "opacity-45 hover:opacity-100"}`}
                                />
                              </button>
                              <button onClick={() => deleteTask(task)} className="p-1.5 rounded-lg hover:bg-rose-500/20 text-rose-500 opacity-75 hover:opacity-100 active:scale-90 transition-transform" title="Delete task" aria-label={`Delete task: ${task.title}`}>
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          );
                        })
                      )}
                    </div>

                    {!searchQuery && (
                      <form onSubmit={handleAddTask} className="pb-5 pt-2 shrink-0">
                        <div className={`rounded-2xl border p-3 shadow-2xl ${glassCard}`}>
                          <div className="flex items-center gap-2.5">
                            <Plus className="w-5 h-5 opacity-60 shrink-0" />
                            <input
                              ref={taskInputRef}
                              value={taskInput}
                              onChange={(e) => setTaskInput(e.target.value)}
                              placeholder='Add a task — e.g. "Physics revision at 6 pm"'
                              className="flex-1 bg-transparent text-sm outline-none"
                            />
                            <button
                              type="button"
                              onClick={toggleVoice}
                              className={`p-2 rounded-xl transition ${isListening ? "bg-rose-500 text-white animate-pulse" : `${hoverItem} opacity-75`}`}
                              title="Voice input"
                              aria-label={isListening ? "Stop voice input" : "Start voice input"}
                            >
                              {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                            </button>
                            <button type="submit" className={`px-4 py-1.5 rounded-xl bg-gradient-to-r ${theme.btn} text-white text-xs font-extrabold shadow`}>
                              Add
                            </button>
                          </div>
                          <div className={`flex flex-wrap items-center gap-2.5 mt-2.5 pt-2.5 border-t ${dividerCls} text-xs`}>
                            <label className="flex items-center gap-1.5" title="Due Date">
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider opacity-65">
                                <Calendar className="w-3.5 h-3.5 text-cyan-400" /> Due
                              </span>
                              <input
                                type="date"
                                value={dueInput}
                                onChange={(e) => setDueInput(e.target.value)}
                                aria-label="Due Date"
                                className={`px-2.5 py-1 rounded-lg border text-xs outline-none ${isLight ? "bg-slate-100 border-slate-300" : "bg-white/5 border-white/15"}`}
                              />
                            </label>
                            <label className="flex items-center gap-1.5" title="Alarm / Reminder Date & Time">
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider opacity-65">
                                <Clock className={`w-3.5 h-3.5 ${alarmInput ? "text-amber-400" : "opacity-65"}`} /> Alarm
                              </span>
                              <input
                                type="datetime-local"
                                value={alarmInput}
                                onChange={(e) => setAlarmInput(e.target.value)}
                                aria-label="Alarm / Reminder"
                                className={`px-2.5 py-1 rounded-lg border text-xs outline-none ${
                                  alarmInput
                                    ? isLight
                                      ? "bg-amber-50 border-amber-300 text-amber-900"
                                      : "bg-amber-500/10 border-amber-500/30 text-amber-300"
                                    : isLight
                                    ? "bg-slate-100 border-slate-300"
                                    : "bg-white/5 border-white/15"
                                }`}
                              />
                            </label>
                            <div className="flex items-center gap-1">
                              <Repeat className="w-3.5 h-3.5 opacity-70" />
                              <GlassSelect
                                value={normalizeRepeat(repeatInput)}
                                onChange={(val) => setRepeatInput(String(val))}
                                ariaLabel="Repeat frequency"
                                isLight={isLight}
                                accent="violet"
                                align="right"
                                options={[
                                  { value: "", label: "No Repeat" },
                                  { value: "daily", label: "Daily" },
                                  { value: "weekdays", label: "Weekdays" },
                                  { value: "weekly", label: "Weekly" },
                                  { value: "monthly", label: "Monthly" },
                                ]}
                                buttonClassName={`px-2 py-1 rounded-lg border text-xs font-semibold outline-none ${
                                  normalizeRepeat(repeatInput)
                                    ? "bg-violet-600 text-white border-violet-600"
                                    : isLight
                                    ? "bg-slate-100 border-slate-300 text-slate-800"
                                    : "bg-white/5 border-white/15 text-white"
                                }`}
                                menuClassName="min-w-[8.5rem]"
                              />
                            </div>
                          </div>
                        </div>
                      </form>
                    )}
                  </div>

                  {/* RIGHT COLUMN (LAPTOP ONLY): DAY INSPECTOR & QUICK LAUNCHER */}
                  <aside className="hidden lg:flex w-80 shrink-0 flex-col gap-3.5 pb-5 overflow-y-auto">
                    <div className={`rounded-3xl border p-5 space-y-3 ${glassCard}`}>
                      {(() => {
                        const viewTotal = viewTasks.length;
                        const viewCompleted = viewTasks.filter((t) => t.completed).length;
                        const viewPct = viewTotal ? Math.round((viewCompleted / viewTotal) * 100) : 0;
                        return (
                          <>
                            <div className="flex items-center justify-between">
                              <span className="text-[11px] font-extrabold uppercase tracking-wider opacity-65 flex items-center gap-1.5">
                                <Laptop className="w-3.5 h-3.5 text-cyan-500" /> Laptop Overview
                              </span>
                              <span className={`text-xs font-black ${viewTotal ? "text-emerald-500" : "opacity-60"}`}>
                                {viewTotal ? `${viewPct}% done` : "No tasks"}
                              </span>
                            </div>

                            <div className={`w-full h-2 rounded-full overflow-hidden ${isLight ? "bg-slate-200" : "bg-white/10"}`}>
                              <div
                                className={`h-full rounded-full bg-gradient-to-r ${theme.btn} transition-all duration-500`}
                                style={{ width: `${viewPct}%` }}
                              />
                            </div>
                          </>
                        );
                      })()}

                      <div className="grid grid-cols-3 gap-2 text-center pt-1">
                        <div className={`rounded-2xl border py-2 ${isLight ? "bg-slate-50 border-slate-200" : "bg-white/5 border-white/10"}`}>
                          <div className="text-base font-black">{activeTasks.length}</div>
                          <div className="text-[10px] opacity-60 font-bold">Active</div>
                        </div>
                        <div className={`rounded-2xl border py-2 ${isLight ? "bg-slate-50 border-slate-200" : "bg-white/5 border-white/10"}`}>
                          <div className="text-base font-black text-rose-500">{activeTasks.filter(isOverdue).length}</div>
                          <div className="text-[10px] opacity-60 font-bold">Overdue</div>
                        </div>
                        <div className={`rounded-2xl border py-2 ${isLight ? "bg-slate-50 border-slate-200" : "bg-white/5 border-white/10"}`}>
                          <div className="text-base font-black text-amber-500">{badgeCounts.important}</div>
                          <div className="text-[10px] opacity-60 font-bold">Starred</div>
                        </div>
                      </div>
                    </div>

                    <div className={`rounded-3xl border p-5 space-y-2.5 ${glassCard}`}>
                      <div className="text-[11px] font-extrabold uppercase tracking-wider opacity-65">Next Up</div>
                      {activeTasks[0] ? (
                        <div className="space-y-2">
                          <div className="text-sm font-black leading-snug">{activeTasks[0].title}</div>
                          <div className="text-[11px] opacity-70">
                            {activeTasks[0].dueDate ? `Due ${activeTasks[0].dueDate}` : "No due date set"}
                            {activeTasks[0].alarmAt ? ` • Alarm ${activeTasks[0].alarmAt.replace("T", " ")}` : ""}
                          </div>
                          <button
                            type="button"
                            onClick={() => openEditTask(activeTasks[0])}
                            className={`w-full py-2 rounded-xl border text-xs font-extrabold flex items-center justify-center gap-1.5 ${subtleBtn}`}
                          >
                            <Edit3 className="w-3.5 h-3.5 text-cyan-500" /> Edit Top Task
                          </button>
                        </div>
                      ) : (
                        <p className="text-xs opacity-65">All tasks caught up! Jump into Calisthenics or Focus Timer.</p>
                      )}
                    </div>

                    <div className={`rounded-3xl border p-4 space-y-2 ${glassCard}`}>
                      <div className="text-[11px] font-extrabold uppercase tracking-wider opacity-65 mb-1">Quick Switch</div>
                      {[
                        { id: "exercise", label: "Calisthenics & Workouts", icon: Dumbbell, cls: "text-emerald-500" },
                        { id: "calendar", label: "Calendar & Nepali Patro", icon: CalendarDays, cls: "text-amber-500" },
                        { id: "focus", label: "Deep Focus Timer", icon: Target, cls: "text-cyan-500" },
                      ].map((q) => {
                        const QIcon = q.icon;
                        return (
                          <button
                            key={q.id}
                            type="button"
                            onClick={() => setActiveView(q.id)}
                            className={`w-full px-3 py-2 rounded-xl border text-xs font-extrabold flex items-center justify-between transition ${subtleBtn}`}
                          >
                            <span className="flex items-center gap-2 truncate">
                              <QIcon className={`w-4 h-4 ${q.cls}`} />
                              <span className="truncate">{q.label}</span>
                            </span>
                            <ArrowRight className="w-3.5 h-3.5 opacity-60 shrink-0" />
                          </button>
                        );
                      })}
                    </div>
                  </aside>
                </div>
              )}
            </div>
          </main>
        </>
      )}

      {/* TASK EDIT MODAL (DESKTOP & MOBILE) */}
      {editingTask && (
        <div
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setEditingTask(null)}
        >
          <form
            onSubmit={saveEditTask}
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-md max-h-[90dvh] overflow-y-auto rounded-3xl border p-5 md:p-6 space-y-4 shadow-2xl animate-page-in ${
              isLight ? "bg-white border-slate-200 text-slate-900" : "bg-slate-900 border-white/15 text-white"
            }`}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-black">Edit Task</h3>
              <button type="button" onClick={() => setEditingTask(null)} className={`p-1.5 rounded-xl border ${subtleBtn}`} aria-label="Close edit task modal">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-[11px] font-bold uppercase opacity-65 block mb-1">Title</label>
                <input
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm font-semibold outline-none ${
                    isLight ? "bg-slate-50 border-slate-300" : "bg-white/5 border-white/15"
                  }`}
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="min-w-0">
                  <label className="text-[11px] font-bold uppercase opacity-65 block mb-1">Due Date</label>
                  <input
                    type="date"
                    value={editDue}
                    onChange={(e) => setEditDue(e.target.value)}
                    className={`w-full min-w-0 px-2.5 py-2 rounded-xl border text-xs outline-none ${
                      isLight ? "bg-slate-50 border-slate-300" : "bg-white/5 border-white/15"
                    }`}
                  />
                </div>
                <div className="min-w-0">
                  <label className="text-[11px] font-bold uppercase opacity-65 block mb-1">Repeat</label>
                  <GlassSelect
                    value={editRepeat}
                    onChange={(val) => setEditRepeat(String(val))}
                    ariaLabel="Repeat frequency"
                    isLight={isLight}
                    accent="violet"
                    align="right"
                    fullWidth
                    options={[
                      { value: "", label: "None" },
                      { value: "daily", label: "Daily" },
                      { value: "weekdays", label: "Weekdays" },
                      { value: "weekly", label: "Weekly" },
                      { value: "monthly", label: "Monthly" },
                    ]}
                    buttonClassName={`w-full min-w-0 px-2.5 py-2 rounded-xl border text-xs font-semibold outline-none ${
                      isLight ? "bg-slate-50 border-slate-300 text-slate-900" : "bg-white/5 border-white/15 text-white"
                    }`}
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold uppercase opacity-65 block mb-1">Alarm</label>
                <input
                  type="datetime-local"
                  value={editAlarm}
                  onChange={(e) => setEditAlarm(e.target.value)}
                  className={`w-full px-3 py-2 rounded-xl border text-xs outline-none ${
                    isLight ? "bg-amber-50 border-amber-300 text-amber-900" : "bg-amber-500/10 border-amber-500/30 text-amber-300"
                  }`}
                />
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setEditMyDay((v) => !v)}
                  className={`flex-1 py-2 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 ${
                    editMyDay ? "bg-sky-600 text-white border-sky-600" : subtleBtn
                  }`}
                >
                  <Sun className="w-3.5 h-3.5" /> My Day
                </button>
                <button
                  type="button"
                  onClick={() => setEditImportant((v) => !v)}
                  className={`flex-1 py-2 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 ${
                    editImportant ? "bg-amber-500 text-slate-950 border-amber-500" : subtleBtn
                  }`}
                >
                  <Star className="w-3.5 h-3.5" /> Important
                </button>
              </div>

              <div>
                <label className="text-[11px] font-bold uppercase opacity-65 block mb-1">Notes</label>
                <textarea
                  rows={3}
                  value={editNote}
                  onChange={(e) => setEditNote(e.target.value)}
                  placeholder="Optional details..."
                  className={`w-full px-3 py-2 rounded-xl border text-xs outline-none resize-none ${
                    isLight ? "bg-slate-50 border-slate-300" : "bg-white/5 border-white/15"
                  }`}
                />
              </div>
            </div>

            <div className="flex gap-2 pt-1">
              <button type="button" onClick={() => setEditingTask(null)} className={`flex-1 py-2.5 rounded-xl border text-xs font-bold ${subtleBtn}`}>
                Cancel
              </button>
              <button type="submit" className={`flex-1 py-2.5 rounded-xl bg-gradient-to-r ${theme.btn} text-white text-xs font-extrabold shadow`}>
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}

      {/* THEME STUDIO DRAWER */}
      {showThemeMenu && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs animate-modal-backdrop" onClick={() => setShowThemeMenu(false)}>
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-md h-full border-l p-5 overflow-y-auto shadow-2xl flex flex-col gap-5 animate-drawer-right ${
              isLight ? "bg-white/95 border-slate-200 text-slate-900" : "bg-slate-950/95 border-white/15 text-white"
            } backdrop-blur-2xl`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${theme.btn} flex items-center justify-center text-white shadow`}>
                  <Palette className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base font-black">Theme Studio</h2>
                  <p className="text-[11px] opacity-65">{THEMES.length} handcrafted themes & live glass FX</p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button onClick={applyRandomTheme} className={`px-2.5 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1 ${subtleBtn}`}>
                  <Shuffle className="w-3.5 h-3.5" /> Surprise
                </button>
                <button onClick={() => setShowThemeMenu(false)} className={`p-1.5 rounded-xl ${hoverItem}`} aria-label="Close theme studio">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className={`rounded-2xl border p-4 space-y-3.5 ${isLight ? "bg-slate-100/80 border-slate-200" : "bg-white/5 border-white/10"}`}>
              <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider opacity-75">
                <Sliders className="w-3.5 h-3.5" /> Visual Engine
              </div>

              <div className="flex items-center justify-between text-xs font-bold">
                <span>Animated Aurora Glow</span>
                <button
                  onClick={() => setUiPrefs((p) => ({ ...p, aurora: !p.aurora }))}
                  className={`px-3 py-1 rounded-full text-[11px] font-extrabold transition ${
                    uiPrefs.aurora ? `bg-gradient-to-r ${theme.btn} text-white` : subtleBtn
                  }`}
                >
                  {uiPrefs.aurora ? "ON" : "OFF"}
                </button>
              </div>

              <div>
                <div className="text-[11px] font-bold opacity-70 mb-1.5 flex items-center gap-1">
                  <Grid className="w-3 h-3" /> Background Texture
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { id: "none", label: "Clean" },
                    { id: "dots", label: "Dot Matrix" },
                    { id: "grid", label: "Subtle Grid" },
                  ].map((pt) => (
                    <button
                      key={pt.id}
                      onClick={() => setUiPrefs((p) => ({ ...p, pattern: pt.id }))}
                      className={`py-1.5 rounded-xl text-[11px] font-bold border transition ${
                        uiPrefs.pattern === pt.id
                          ? `bg-gradient-to-r ${theme.btn} text-white border-transparent shadow`
                          : subtleBtn
                      }`}
                    >
                      {pt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-[11px] font-bold opacity-70 mb-1.5">Glass Depth</div>
                <div className="grid grid-cols-3 gap-1.5">
                  {["crisp", "frosted", "ultra"].map((g) => (
                    <button
                      key={g}
                      onClick={() => setUiPrefs((p) => ({ ...p, glass: g }))}
                      className={`py-1.5 rounded-xl text-[11px] font-bold capitalize border transition ${
                        uiPrefs.glass === g
                          ? `bg-gradient-to-r ${theme.btn} text-white border-transparent shadow`
                          : subtleBtn
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-[11px] font-bold opacity-70 mb-1.5">Layout Density</div>
                <div className="grid grid-cols-2 gap-1.5">
                  {["comfortable", "compact"].map((d) => (
                    <button
                      key={d}
                      onClick={() => setUiPrefs((p) => ({ ...p, density: d }))}
                      className={`py-1.5 rounded-xl text-[11px] font-bold capitalize border transition ${
                        uiPrefs.density === d
                          ? `bg-gradient-to-r ${theme.btn} text-white border-transparent shadow`
                          : subtleBtn
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {THEME_CATEGORIES.map((tab) => {
                const count =
                  tab.id === "all"
                    ? THEMES.length
                    : tab.id === "dark" || tab.id === "light"
                    ? THEMES.filter((t) => t.mode === tab.id).length
                    : THEMES.filter((t) => t.category === tab.id).length;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setThemeFilter(tab.id)}
                    className={`px-2.5 py-1.5 rounded-xl text-xs font-extrabold border transition ${
                      themeFilter === tab.id
                        ? `bg-gradient-to-r ${theme.btn} text-white border-transparent shadow-sm`
                        : subtleBtn
                    }`}
                  >
                    {tab.label} ({count})
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-2 gap-2.5 pb-6">
              {THEMES.filter((t) => {
                if (themeFilter === "all") return true;
                if (themeFilter === "dark" || themeFilter === "light") return t.mode === themeFilter;
                return t.category === themeFilter;
              }).map((t) => {
                const selected = themeId === t.id;
                return (
                  <button
                    key={t.id}
                    onClick={() => {
                      setThemeId(t.id);
                      showToast(`Theme: ${t.name}`);
                    }}
                    className={`p-2.5 rounded-2xl border text-left transition relative group ${
                      selected
                        ? "border-emerald-500 ring-2 ring-emerald-400/40 scale-[1.01]"
                        : isLight
                        ? "border-slate-200 hover:border-slate-400"
                        : "border-white/10 hover:border-white/30"
                    }`}
                  >
                    <div className={`h-11 rounded-xl bg-gradient-to-r ${t.swatch} mb-2 relative overflow-hidden border border-white/15`}>
                      {selected && (
                        <div className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow">
                          <Check className="w-3 h-3 stroke-[3]" />
                        </div>
                      )}
                    </div>
                    <div className="text-xs font-extrabold truncate">{t.name}</div>
                    <div className="text-[10px] opacity-55 capitalize">{t.mode} • {t.category}</div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* COMMAND PALETTE */}
      {showCmdPalette && (
        <div
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-start justify-center pt-20 px-4 animate-modal-backdrop"
          onClick={() => setShowCmdPalette(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-lg rounded-3xl border shadow-2xl overflow-hidden animate-modal-spring ${
              isLight ? "bg-white border-slate-200 text-slate-900" : "bg-slate-900/95 border-white/15 text-white"
            } backdrop-blur-2xl`}
          >
            <div className={`flex items-center gap-3 px-4 py-3.5 border-b ${dividerCls}`}>
              <Search className="w-4 h-4 opacity-60" />
              <input
                autoFocus
                value={cmdQuery}
                onChange={(e) => handleCmdInput(e.target.value)}
                placeholder="Jump to view, search tasks, or type a theme name..."
                className="flex-1 bg-transparent text-sm outline-none font-medium"
              />
              <kbd className={`px-2 py-0.5 rounded text-[10px] font-mono opacity-70 ${isLight ? "bg-slate-200" : "bg-white/10"}`}>
                ESC
              </kbd>
            </div>

            <div className="max-h-80 overflow-y-auto p-2 space-y-3">
              {cmdViews.length > 0 && (
                <div>
                  <div className="px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider opacity-50">Navigate</div>
                  {cmdViews.map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.id}
                        onClick={() => {
                          setActiveView(item.id);
                          setSearchQuery("");
                          setShowCmdPalette(false);
                        }}
                        className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-semibold text-left ${hoverItem}`}
                      >
                        <Icon className={`w-4 h-4 ${item.color}`} />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {cmdThemes.length > 0 && (
                <div>
                  <div className="px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider opacity-50">Switch Theme</div>
                  {cmdThemes.map((t) => (
                    <button
                      key={t.id}
                      onClick={() => {
                        setThemeId(t.id);
                        setShowCmdPalette(false);
                        showToast(`Theme: ${t.name}`);
                      }}
                      className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-semibold text-left ${hoverItem}`}
                    >
                      <span className={`w-4 h-4 rounded-full bg-gradient-to-r ${t.swatch} border border-white/25`} />
                      <span>{t.name}</span>
                    </button>
                  ))}
                </div>
              )}

              {cmdTasks.length > 0 && (
                <div>
                  <div className="px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider opacity-50">Matching Tasks</div>
                  {cmdTasks.map((t) => (
                    <button
                      key={t.id}
                      onClick={() => {
                        setSearchQuery(t.title);
                        setShowCmdPalette(false);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-sm text-left ${hoverItem}`}
                    >
                      <span className="truncate">{t.title}</span>
                      <span className="text-[10px] opacity-60">{t.completed ? "Done" : "Active"}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MANAGE & SHARE LIST MODAL */}
      {sharingList && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSharingListId(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-sm max-h-[90dvh] overflow-y-auto rounded-3xl border p-5 md:p-6 text-center space-y-4 glass-pro animate-page-in ${
              isLight ? "bg-white border-slate-200 text-slate-900" : "bg-slate-900 border-white/15 text-white"
            }`}
          >
            <div>
              <h3 className="text-xl font-black mb-1">Manage "{sharingList.name}"</h3>
              <p className="text-xs opacity-70">Share this code to sync live with friends:</p>
            </div>
            <div
              className={`text-3xl font-black tracking-widest py-3 rounded-2xl border ${
                isLight ? "bg-slate-100 border-slate-300 text-cyan-700" : "bg-white/10 border-white/15 text-cyan-400"
              }`}
            >
              {sharingList.shareCode}
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => {
                  navigator.clipboard?.writeText(sharingList.shareCode);
                  setCopiedShare(true);
                  showToast("Share code copied!");
                  setTimeout(() => setCopiedShare(false), 2000);
                }}
                className="flex-1 py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-extrabold text-xs flex items-center justify-center gap-1.5"
              >
                <Copy className="w-4 h-4" /> {copiedShare ? "Copied!" : "Copy Code"}
              </button>
              <button onClick={() => setSharingListId(null)} className={`flex-1 py-2.5 rounded-xl border font-bold text-xs ${subtleBtn}`}>
                Close
              </button>
            </div>

            <div className={`pt-3 border-t ${dividerCls} space-y-2.5 text-left`}>
              <div className="flex gap-1.5">
                <input
                  value={renameListInput}
                  onChange={(e) => setRenameListInput(e.target.value)}
                  placeholder="Rename list..."
                  className={`flex-1 min-w-0 px-3 py-2 rounded-xl border text-xs outline-none ${
                    isLight ? "bg-slate-50 border-slate-300" : "bg-white/5 border-white/15"
                  }`}
                />
                <button
                  onClick={() => handleRenameList(sharingList)}
                  className={`px-3 py-2 rounded-xl border text-xs font-bold shrink-0 ${subtleBtn}`}
                >
                  Rename
                </button>
              </div>
              <button
                onClick={() => handleDeleteOrLeaveList(sharingList)}
                className={`w-full py-2 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 ${
                  isLight
                    ? "bg-rose-50 hover:bg-rose-100 border-rose-300 text-rose-700"
                    : "bg-rose-500/15 hover:bg-rose-500/25 border-rose-500/30 text-rose-400"
                }`}
              >
                {!sharingList.ownerId || sharingList.ownerId === (user?.uid || "guest") ? (
                  <>
                    <Trash2 className="w-3.5 h-3.5" /> Delete List
                  </>
                ) : (
                  <>
                    <LogOut className="w-3.5 h-3.5" /> Leave Shared List
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* RINGING ALARM MODAL WITH SNOOZE */}
      {ringingTask && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
          role="alertdialog"
          aria-modal="true"
          aria-label="Alarm ringing"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm max-h-[90dvh] overflow-y-auto rounded-3xl border border-amber-400/50 bg-slate-900 text-white p-6 md:p-7 text-center shadow-2xl animate-page-in"
          >
            <div className="w-16 h-16 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center mx-auto mb-3 animate-bounce ring-4 ring-amber-400/20">
              <BellRing className="w-8 h-8" />
            </div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-400/30 text-[10px] font-black uppercase tracking-wider text-amber-300 mb-2">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping" />
              Alarm Ringing &bull; Repeating
            </div>
            <h3 className="text-2xl font-black mb-5">{ringingTask.title}</h3>
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => handleSnoozeAlarm(ringingTask, 5)}
                className="w-full py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-sm shadow-lg shadow-amber-500/20 transition"
              >
                Snooze 5m
              </button>
              {ringingTask.id !== "test" && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      toggleTaskField(ringingTask, "completed");
                      handleDismissAlarm();
                    }}
                    className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-sm transition"
                  >
                    Mark Done ✓
                  </button>
                  <div className="grid grid-cols-3 gap-1.5">
                    {Array.from(new Set([loadSoundSettings().snoozeMins || 10, 10, 15, 60]))
                      .filter((m) => m !== 5)
                      .slice(0, 3)
                      .map((mins) => (
                        <button
                          key={mins}
                          type="button"
                          onClick={() => handleSnoozeAlarm(ringingTask, mins)}
                          className="py-2 rounded-xl border text-xs font-bold bg-amber-500/15 hover:bg-amber-500/25 border-amber-400/30 text-amber-300 transition"
                        >
                          +{mins < 60 ? `${mins}m` : "1h"}
                        </button>
                      ))}
                  </div>
                </>
              )}
              <button
                type="button"
                onClick={handleDismissAlarm}
                className="w-full py-3 rounded-xl bg-white/10 hover:bg-white/20 font-bold text-sm transition"
              >
                Dismiss
              </button>
            </div>
          </div>
        </div>
      )}

      {/* IMPORT BACKUP CONFIRMATION MODAL */}
      {pendingImport && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4"
          onClick={cancelImportBackup}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="import-confirm-title"
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-md max-h-[90dvh] overflow-y-auto rounded-3xl border p-6 shadow-2xl animate-page-in ${
              isLight ? "bg-white border-slate-200 text-slate-900" : "bg-slate-900 border-white/15 text-white"
            }`}
          >
            <div className="flex items-start justify-between gap-3 mb-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-amber-500/20 text-amber-500 flex items-center justify-center shrink-0">
                  <AlertCircle className="w-6 h-6" />
                </div>
                <div>
                  <h3 id="import-confirm-title" className="text-lg font-black leading-tight">
                    Overwrite Existing Data?
                  </h3>
                  <p className="text-xs opacity-65 truncate max-w-[240px]" title={pendingImport.fileName}>
                    {pendingImport.fileName}
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={isImporting}
                onClick={cancelImportBackup}
                className="p-1.5 rounded-xl opacity-60 hover:opacity-100 disabled:opacity-30"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div
              className={`rounded-2xl border p-3.5 text-xs mb-4 ${
                isLight
                  ? "bg-amber-50 border-amber-200 text-amber-900"
                  : "bg-amber-500/10 border-amber-400/30 text-amber-200"
              }`}
            >
              Restoring this backup will overwrite your current data for every section included in the file. This action cannot be undone.
            </div>

            <div className="space-y-1.5 text-xs mb-5">
              <div className="text-[11px] font-extrabold uppercase tracking-wider opacity-60 mb-2">
                Backup Contents
              </div>
              {pendingImport.data.hasTasks && (
                <div className="flex items-center justify-between py-1 border-b border-current/10">
                  <span className="opacity-75">Tasks</span>
                  <span className="font-extrabold">{pendingImport.summary.taskCount}</span>
                </div>
              )}
              {pendingImport.data.hasLists && (
                <div className="flex items-center justify-between py-1 border-b border-current/10">
                  <span className="opacity-75">Custom Lists</span>
                  <span className="font-extrabold">{pendingImport.summary.listCount}</span>
                </div>
              )}
              {pendingImport.summary.hasFitness && (
                <div className="flex items-center justify-between py-1 border-b border-current/10">
                  <span className="opacity-75">Calisthenics Progress</span>
                  <span className="font-extrabold text-emerald-500">Included</span>
                </div>
              )}
              {pendingImport.summary.hasTheme && (
                <div className="flex items-center justify-between py-1 border-b border-current/10">
                  <span className="opacity-75">Theme Preferences</span>
                  <span className="font-extrabold text-emerald-500">Included</span>
                </div>
              )}
              {pendingImport.data.hasNotes && (
                <div className="flex items-center justify-between py-1 border-b border-current/10">
                  <span className="opacity-75">Notes</span>
                  <span className="font-extrabold">{pendingImport.summary.noteCount}</span>
                </div>
              )}
              {pendingImport.data.hasEvents && (
                <div className="flex items-center justify-between py-1 border-b border-current/10">
                  <span className="opacity-75">Calendar Events</span>
                  <span className="font-extrabold">{pendingImport.summary.eventCount}</span>
                </div>
              )}
              {pendingImport.summary.hasHabits && (
                <div className="flex items-center justify-between py-1 border-b border-current/10">
                  <span className="opacity-75">Habits</span>
                  <span className="font-extrabold text-emerald-500">Included</span>
                </div>
              )}
              {pendingImport.summary.hasFocus && (
                <div className="flex items-center justify-between py-1 border-b border-current/10">
                  <span className="opacity-75">Focus History</span>
                  <span className="font-extrabold text-emerald-500">Included</span>
                </div>
              )}
              {pendingImport.data.meta?.exportedAt && (
                <div className="flex items-center justify-between pt-1.5 opacity-60">
                  <span>Exported</span>
                  <span className="font-semibold">
                    {Number.isNaN(Date.parse(pendingImport.data.meta.exportedAt))
                      ? pendingImport.data.meta.exportedAt
                      : new Date(pendingImport.data.meta.exportedAt).toLocaleString()}
                  </span>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                disabled={isImporting}
                onClick={cancelImportBackup}
                className={`px-4 py-2.5 rounded-xl border text-xs font-extrabold disabled:opacity-40 ${subtleBtn}`}
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isImporting}
                onClick={confirmImportBackup}
                className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-extrabold flex items-center gap-1.5 shadow-lg disabled:opacity-50"
              >
                <Upload className="w-3.5 h-3.5" />
                {isImporting ? "Restoring..." : "Overwrite & Restore"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TOAST WITH UNDO */}
      {toast && (
        <div className="fixed bottom-24 sm:bottom-auto sm:top-5 left-1/2 -translate-x-1/2 z-[60] max-w-[92vw] sm:max-w-md px-4 py-2.5 rounded-2xl bg-slate-950/95 text-white border border-white/15 shadow-2xl flex items-center gap-2.5 text-xs font-bold backdrop-blur-xl animate-toast-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span className="leading-snug">{toast.msg}</span>
          {toast.undoFn && (
            <button
              type="button"
              onClick={() => {
                clearTimeout(toastTimerRef.current);
                const fn = toast.undoFn;
                setToast(null);
                fn();
              }}
              className="px-2 py-0.5 rounded-lg bg-amber-400 text-slate-950 font-black flex items-center gap-1 shrink-0 hover:bg-amber-300"
            >
              <RotateCcw className="w-3 h-3" /> Undo
            </button>
          )}
        </div>
      )}
    </div>
  );
}
