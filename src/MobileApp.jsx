import React, { useState, useEffect, useRef, lazy, Suspense } from "react";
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
  Palette,
  LogOut,
  Users,
  Share2,
  Mic,
  MicOff,
  Volume2,
  Sparkles,
  X,
  List,
  Clock,
  LayoutDashboard,
  Target,
  Droplets,
  StickyNote,
  Shield,
  Trophy,
  EyeOff,
  Eye,
  Download,
  Upload,
  Wifi,
  WifiOff,
  Grid,
  AlertCircle,
  ArrowLeft,
  RefreshCw,
} from "lucide-react";
import UserAvatar from "./components/UserAvatar";
import ErrorBoundary from "./components/ErrorBoundary";
import GlassSelect from "./components/GlassSelect";
import { getTodayKey, getDateKeyOffset, normalizeRepeat, repeatLabel } from "./utils/date";
import { useHistoryOverlay } from "./utils/backNavigation";

import ViewSkeleton from "./components/ViewSkeleton";
const SoundSettingsPanel = lazy(() => import("./components/SoundSettingsPanel"));
const ExerciseMode = lazy(() => import("./ExerciseMode"));
const CalendarMode = lazy(() => import("./CalendarMode"));
const FocusMode = lazy(() => import("./ProductivityHub").then((m) => ({ default: m.FocusMode })));
const HabitsMode = lazy(() => import("./ProductivityHub").then((m) => ({ default: m.HabitsMode })));
const NotesMode = lazy(() => import("./ProductivityHub").then((m) => ({ default: m.NotesMode })));
const DashboardMode = lazy(() => import("./components/AnimatedHome"));

function GoogleIcon() {
  return (
    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
    </svg>
  );
}

const TASK_VIEWS = ["myDay", "important", "planned", "tasks"];

function ViewFallback({ isLight = false }) {
  return <ViewSkeleton isLight={isLight} />;
}

export default function MobileApp({
  user,
  isGuest,
  theme,
  themeCount = 36,
  setThemeId,
  isLight,
  glassCard,
  activeView,
  setActiveView,
  searchQuery,
  setSearchQuery,
  filterStatus,
  setFilterStatus,
  tasks,
  filteredTasks,
  activeTasks,
  completedCount,
  badgeCounts,
  customLists,
  currentCustomList,
  taskInput,
  setTaskInput,
  dueInput,
  setDueInput,
  alarmInput,
  setAlarmInput,
  repeatInput,
  setRepeatInput,
  isListening,
  toggleVoice,
  handleAddTask,
  onQuickAddTask,
  toggleTaskField,
  deleteTask,
  onEditTask,
  newListName,
  setNewListName,
  handleCreateList,
  joinListCode,
  setJoinListCode,
  handleJoinList,
  setSharingListId,
  notifPerm,
  requestAlerts,
  playAlarmChime,
  setRingingTask,
  notifyExternal,
  setShowThemeMenu,
  handleSignIn,
  handleSignOut,
  hideLeaderboard,
  privacyReady,
  savingPrivacy,
  toggleLeaderboardPrivacy,
  isOnline,
  isSyncing = false,
  canInstall = false,
  promptInstall,
  onStartPomodoro,
  focusAutoStart = 0,
  onFocusAutoStartHandled,
  handleExportBackup,
  handleExportTxt,
  handleExportCsv,
  handleImportBackupFile,
  onConvertNoteToTask,
  guestMigrationCount,
  onMigrateGuestData,
  onDismissGuestMigration,
}) {
  const [showSearch, setShowSearch] = useState(false);
  const [showAddSheet, setShowAddSheet] = useState(false);
  const [showListSheet, setShowListSheet] = useState(false);
  const [accountTab, setAccountTab] = useState("overview"); // "overview" | "sounds" | "backup"
  const fileInputRef = useRef(null);

  useHistoryOverlay(showAddSheet, () => setShowAddSheet(false), "mobile-add-sheet");
  useHistoryOverlay(showListSheet, () => setShowListSheet(false), "mobile-list-sheet");
  useHistoryOverlay(
    showSearch,
    () => {
      setShowSearch(false);
      setSearchQuery("");
    },
    "mobile-search"
  );

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") {
        setShowAddSheet(false);
        setShowListSheet(false);
        if (showSearch) {
          setShowSearch(false);
          setSearchQuery("");
        }
      }
    };
    const onOpenNewTask = () => setShowAddSheet(true);
    const onOpenSearch = () => setShowSearch(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener("todo-sync-open-new-task", onOpenNewTask);
    window.addEventListener("todo-sync-open-search", onOpenSearch);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("todo-sync-open-new-task", onOpenNewTask);
      window.removeEventListener("todo-sync-open-search", onOpenSearch);
    };
  }, [showSearch, setSearchQuery]);

  const isTaskSection =
    TASK_VIEWS.includes(activeView) || activeView.startsWith("list:") || Boolean(searchQuery);

  const viewTitles = {
    dashboard: "Home",
    myDay: "My Day",
    important: "Starred",
    planned: "Planned",
    tasks: "All Tasks",
    exercise: "Fitness",
    calendar: "Patro",
    focus: "Focus Timer",
    habits: "Habits & Water",
    notes: "Quick Notes",
    account: "Account",
    more: "More Tools",
  };
  const headerTitle = searchQuery ? "Search" : viewTitles[activeView] || currentCustomList?.name || "Tasks";

  const subtleBtn = isLight
    ? "bg-slate-200/80 border-slate-300 text-slate-800 hover:bg-slate-300"
    : "bg-white/10 border-white/15 text-white hover:bg-white/20";
  const dividerCls = isLight ? "border-slate-200" : "border-white/10";

  const onSubmitMobileTask = async (e) => {
    e.preventDefault();
    if (!taskInput.trim()) return;
    await handleAddTask(e);
    setShowAddSheet(false);
  };

  const onSubmitMobileList = async (e) => {
    e.preventDefault();
    if (!newListName.trim()) return;
    await handleCreateList(e);
    setShowListSheet(false);
  };

  const onSubmitMobileJoin = async (e) => {
    e.preventDefault();
    if (!joinListCode.trim()) return;
    await handleJoinList(e);
    setShowListSheet(false);
  };

  const activeBottomTab = isTaskSection
    ? "tasks"
    : ["focus", "habits", "notes", "account", "more"].includes(activeView)
    ? "more"
    : activeView;

  const todayKey = getTodayKey();
  const [nowMs] = useState(() => Date.now());
  const isOverdue = (task) => {
    if (task.completed) return false;
    if (task.alarmAt && new Date(task.alarmAt).getTime() < nowMs) return true;
    if (task.dueDate && task.dueDate < todayKey) return true;
    return false;
  };

  const syncPill =
    !isOnline || isGuest
      ? {
          cls: isLight ? "bg-amber-100 border-amber-300 text-amber-800" : "bg-amber-500/15 border-amber-500/30 text-amber-400",
          icon: WifiOff,
          spin: false,
          label: "Offline (saved locally)",
          shortLabel: "Offline (saved locally)",
        }
      : isSyncing
      ? {
          cls: isLight ? "bg-cyan-100 border-cyan-300 text-cyan-800" : "bg-cyan-500/15 border-cyan-500/30 text-cyan-300",
          icon: RefreshCw,
          spin: true,
          label: "Syncing...",
          shortLabel: "Syncing...",
        }
      : {
          cls: isLight ? "bg-emerald-100 border-emerald-300 text-emerald-800" : "bg-emerald-500/15 border-emerald-500/30 text-emerald-400",
          icon: Wifi,
          spin: false,
          label: "Synced",
          shortLabel: "Synced",
        };
  const SyncIcon = syncPill.icon;

  const isSubTool = ["focus", "habits", "notes", "account"].includes(activeView);

  return (
    <div className="flex-1 flex flex-col min-w-0 h-full overflow-clip relative z-10">
      {/* STICKY SAFE-AREA MOBILE TOP BAR — always stays pinned at top */}
      <header
        className={`z-30 safe-top px-3.5 pb-2 border-b backdrop-blur-2xl flex items-center justify-between gap-2 shrink-0 ${
          isLight ? "bg-white/85 border-slate-200/80" : "bg-slate-950/78 border-white/10"
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          {isSubTool && !searchQuery && (
            <button
              type="button"
              onClick={() => setActiveView("more")}
              className={`p-1.5 rounded-xl border shrink-0 ${subtleBtn}`}
              aria-label="Back to More"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
          <div className="min-w-0">
            <h1 className={`text-base font-black tracking-tight truncate leading-tight ${theme.accent}`}>
              {headerTitle}
            </h1>
            <div className="flex items-center gap-1 text-[10px] font-bold opacity-75 leading-none mt-0.5">
              <SyncIcon className={`w-2.5 h-2.5 shrink-0 ${syncPill.spin ? "animate-spin" : ""}`} />
              <span className="truncate">{isSubTool ? syncPill.shortLabel : syncPill.label}</span>
            </div>
          </div>
          {currentCustomList && !searchQuery && (
            <button
              onClick={() => setSharingListId(currentCustomList.id)}
              className={`px-2 py-1 rounded-full border text-[10px] font-bold flex items-center gap-1 shrink-0 ${subtleBtn}`}
            >
              <Share2 className="w-3 h-3 text-cyan-500" />
              <span>{currentCustomList.members?.length || 1}</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {canInstall && (
            <button
              type="button"
              onClick={promptInstall}
              className={`px-2 py-1.5 rounded-xl border text-[10px] font-extrabold flex items-center gap-1 shrink-0 ${subtleBtn}`}
              aria-label="Install App"
              title="Install App"
            >
              <Download className="w-3.5 h-3.5 text-emerald-500" />
              <span className="hidden xs:inline">Install</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setThemeId(isLight ? "midnight" : "cloud")}
            className={`p-2 rounded-xl border ${subtleBtn}`}
            aria-label="Toggle Light/Dark theme"
            title="Toggle Light/Dark theme"
          >
            {isLight ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4 text-amber-300" />}
          </button>

          <button
            onClick={() => {
              setShowSearch((v) => !v);
              if (showSearch) setSearchQuery("");
            }}
            className={`p-2 rounded-xl border transition ${
              showSearch || searchQuery
                ? `bg-gradient-to-r ${theme.btn} text-white border-transparent`
                : subtleBtn
            }`}
            aria-label="Search tasks"
            title="Search tasks"
          >
            {showSearch ? <X className="w-4 h-4" /> : <Search className="w-4 h-4" />}
          </button>

          <button
            onClick={() => setShowThemeMenu(true)}
            className={`p-2 rounded-xl border ${subtleBtn}`}
            aria-label="Theme Studio"
            title="Theme Studio"
          >
            <Palette className="w-4 h-4 text-cyan-500" />
          </button>

          <button
            onClick={() => {
              setSearchQuery("");
              setShowSearch(false);
              setActiveView("account");
            }}
            className={`w-8 h-8 rounded-full border-2 overflow-hidden shadow-md transition active:scale-95 ${
              activeView === "account"
                ? "border-emerald-400 ring-2 ring-emerald-400/40"
                : isLight
                ? "border-slate-300"
                : "border-white/25"
            }`}
            aria-label="Account & Settings"
            title="Account & Settings"
          >
            <UserAvatar user={user} gradientClass={theme.btn} className="w-full h-full" textClass="text-xs" />
          </button>
        </div>
      </header>

      {/* GUEST MIGRATION BANNER */}
      {guestMigrationCount > 0 && user && !isGuest && (
        <div
          className={`mx-3.5 mt-2 mb-1 px-3 py-2 rounded-2xl border flex items-center justify-between gap-2 text-xs shrink-0 ${
            isLight ? "bg-indigo-50 border-indigo-200 text-indigo-900" : "bg-indigo-500/20 border-indigo-400/35 text-indigo-100"
          }`}
        >
          <span className="font-bold truncate">Import {guestMigrationCount} local guest item(s)?</span>
          <div className="flex items-center gap-1.5 shrink-0">
            <button onClick={onMigrateGuestData} className="px-2.5 py-1 rounded-lg bg-indigo-600 text-white font-extrabold text-[11px]">
              Import
            </button>
            <button onClick={onDismissGuestMigration} className="p-1 opacity-70" aria-label="Dismiss import">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* COLLAPSIBLE SEARCH BAR */}
      {showSearch && (
        <div className="px-3.5 py-2 shrink-0 animate-page-in">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3.5 top-2.5 opacity-55" />
            <input
              autoFocus
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search any task..."
              className={`w-full pl-10 pr-4 py-2 rounded-2xl border text-sm outline-none ${
                isLight ? "bg-white border-slate-300 text-slate-900" : "bg-white/10 border-white/15 text-white"
              }`}
            />
          </div>
        </div>
      )}

      {/* MAIN CONTENT */}
      <div key={searchQuery ? "search" : activeView} className="flex-1 flex flex-col min-h-0 overflow-hidden pt-1.5 pb-16 animate-page-in">
        {activeView === "dashboard" && !searchQuery ? (
          <Suspense fallback={<ViewFallback isLight={isLight} />}>
            <DashboardMode
              user={user}
              isGuest={isGuest}
              isLight={isLight}
              isMobile={true}
              isOnline={isOnline}
              tasks={tasks}
              onNavigate={(v) => setActiveView(v)}
              onStartPomodoro={onStartPomodoro}
              privacyReady={privacyReady}
              hideLeaderboard={hideLeaderboard}
            />
          </Suspense>
        ) : activeView === "exercise" && !searchQuery ? (
          <Suspense fallback={<ViewFallback isLight={isLight} />}>
            <ExerciseMode
              user={user}
              isGuest={isGuest}
              isLight={isLight}
              isMobile={true}
              notifyExternal={notifyExternal}
              playAlarmSound={playAlarmChime}
              privacyReady={privacyReady}
              hideLeaderboard={hideLeaderboard}
            />
          </Suspense>
        ) : activeView === "calendar" && !searchQuery ? (
          <ErrorBoundary
            name="Patro"
            isLight={isLight}
            reloadLabel="Reload Patro"
            onGoHome={() => setActiveView("dashboard")}
          >
            <Suspense fallback={<ViewFallback isLight={isLight} />}>
              <CalendarMode user={user} isGuest={isGuest} isLight={isLight} isMobile={true} tasks={tasks} />
            </Suspense>
          </ErrorBoundary>
        ) : activeView === "focus" && !searchQuery ? (
          <Suspense fallback={<ViewFallback isLight={isLight} />}>
            <FocusMode
              user={user}
              isGuest={isGuest}
              isLight={isLight}
              isMobile={true}
              tasks={tasks}
              customLists={customLists}
              onQuickAddTask={onQuickAddTask}
              notifyExternal={notifyExternal}
              playAlarmSound={playAlarmChime}
              privacyReady={privacyReady}
              hideLeaderboard={hideLeaderboard}
              autoStartSignal={focusAutoStart}
              onAutoStartHandled={onFocusAutoStartHandled}
            />
          </Suspense>
        ) : activeView === "habits" && !searchQuery ? (
          <Suspense fallback={<ViewFallback isLight={isLight} />}>
            <HabitsMode user={user} isGuest={isGuest} isLight={isLight} isMobile={true} />
          </Suspense>
        ) : activeView === "notes" && !searchQuery ? (
          <Suspense fallback={<ViewFallback isLight={isLight} />}>
            <NotesMode user={user} isGuest={isGuest} isLight={isLight} isMobile={true} onConvertToTask={onConvertNoteToTask} />
          </Suspense>
        ) : activeView === "more" && !searchQuery ? (
          <div className="flex-1 overflow-y-auto px-3.5 pb-6 space-y-3">
            <button
              onClick={() => setActiveView("account")}
              className={`w-full rounded-2xl border p-3.5 flex items-center justify-between gap-3 text-left ${glassCard}`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <UserAvatar user={user} gradientClass={theme.btn} className="w-11 h-11 rounded-2xl border border-white/20" textClass="text-base" />
                <div className="min-w-0">
                  <div className="text-sm font-black truncate">{user?.displayName || "Guest User"}</div>
                  <div className="text-[11px] opacity-65 truncate">Alarm Sounds, Privacy &amp; Backup</div>
                </div>
              </div>
              <span className="text-xs font-extrabold opacity-60 shrink-0">Open →</span>
            </button>

            <div className="grid grid-cols-2 gap-2.5">
              {[
                { id: "focus", label: "Focus Timer", sub: "Pomodoro + Audio", icon: Target, color: "text-cyan-500", bg: "bg-cyan-500/15" },
                { id: "habits", label: "Habits & Water", sub: isGuest ? "Offline heatmap (local)" : "Cloud-synced heatmap", icon: Droplets, color: "text-blue-500", bg: "bg-blue-500/15" },
                { id: "notes", label: "Quick Notes", sub: "Editable sticky notes", icon: StickyNote, color: "text-amber-500", bg: "bg-amber-500/15" },
                { id: "account", label: "Sounds & Settings", sub: "8 tones, Sync & Backup", icon: Volume2, color: "text-pink-500", bg: "bg-pink-500/15" },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveView(item.id)}
                    className={`rounded-2xl border p-3.5 text-left transition active:scale-[0.98] ${glassCard}`}
                  >
                    <div className={`w-9 h-9 rounded-xl ${item.bg} flex items-center justify-center mb-2.5`}>
                      <Icon className={`w-4 h-4 ${item.color}`} />
                    </div>
                    <div className="text-sm font-extrabold">{item.label}</div>
                    <div className="text-[11px] opacity-60 mt-0.5 truncate">{item.sub}</div>
                  </button>
                );
              })}
            </div>

            <div className={`rounded-2xl border p-3.5 space-y-2.5 ${glassCard}`}>
              <div className="text-[11px] font-extrabold uppercase tracking-wider opacity-60">Quick Controls</div>

              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-bold">
                  {isLight ? <Moon className="w-4 h-4 text-indigo-500" /> : <Sun className="w-4 h-4 text-amber-300" />}
                  <span>Appearance</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setThemeId(isLight ? "midnight" : "cloud")}
                    className={`px-2.5 py-1.5 rounded-xl border text-xs font-bold ${subtleBtn}`}
                  >
                    {isLight ? "Dark" : "Light"}
                  </button>
                  <button
                    onClick={() => setShowThemeMenu(true)}
                    className={`px-2.5 py-1.5 rounded-xl bg-gradient-to-r ${theme.btn} text-white text-xs font-extrabold`}
                  >
                    {themeCount} Themes
                  </button>
                </div>
              </div>

              <div className={`flex items-center justify-between pt-2 border-t ${dividerCls}`}>
                <div className="flex items-center gap-2 text-xs font-bold">
                  <Bell className="w-4 h-4 text-emerald-500" />
                  <span>Task Alerts</span>
                </div>
                <button
                  onClick={requestAlerts}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
                    notifPerm === "granted"
                      ? isLight
                        ? "bg-emerald-100 border-emerald-300 text-emerald-800"
                        : "bg-emerald-500/20 border-emerald-500/30 text-emerald-400"
                      : subtleBtn
                  }`}
                >
                  {notifPerm === "granted" ? "Enabled ✓" : "Enable"}
                </button>
              </div>
            </div>
          </div>
        ) : activeView === "account" && !searchQuery ? (
          <div className="flex-1 flex flex-col min-h-0">
            {/* Compact Horizontal Account Tabs */}
            <div className="px-3.5 pb-2 shrink-0">
              <div
                className={`flex items-center p-1 rounded-xl border text-xs font-extrabold ${
                  isLight ? "bg-slate-200/80 border-slate-300" : "bg-black/25 border-white/10"
                }`}
              >
                {[
                  { id: "overview", label: "Overview" },
                  { id: "sounds", label: "Sounds" },
                  { id: "backup", label: "Privacy & Backup" },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setAccountTab(t.id)}
                    className={`flex-1 py-1.5 px-2 rounded-lg transition truncate ${
                      accountTab === t.id
                        ? isLight
                          ? "bg-white text-slate-900 shadow-sm"
                          : "bg-white/20 text-white shadow-sm"
                        : "opacity-65"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-3.5 pb-6 space-y-3">
              {accountTab === "overview" && (
                <>
                  <div className={`rounded-2xl border p-4 ${glassCard}`}>
                    <div className="flex items-center gap-3">
                      <UserAvatar user={user} gradientClass={theme.btn} className="w-12 h-12 rounded-2xl border-2 border-white/25 shadow" textClass="text-lg" />
                      <div className="min-w-0">
                        <div className="text-base font-black truncate">{user?.displayName || "Guest User"}</div>
                        <div className="text-xs opacity-65 truncate">{user?.email || "Local Guest Mode"}</div>
                        <div className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold mt-1 border ${syncPill.cls}`}>
                          <SyncIcon className="w-3 h-3" />
                          {syncPill.label}
                        </div>
                      </div>
                    </div>

                    <div className={`grid grid-cols-3 gap-2 mt-3.5 pt-3.5 border-t ${dividerCls} text-center`}>
                      <div className={`rounded-xl border py-2 ${isLight ? "bg-slate-50 border-slate-200" : "bg-white/5 border-white/10"}`}>
                        <div className="text-base font-black">{activeTasks.length}</div>
                        <div className="text-[10px] opacity-60 font-bold">ACTIVE</div>
                      </div>
                      <div className={`rounded-xl border py-2 ${isLight ? "bg-slate-50 border-slate-200" : "bg-white/5 border-white/10"}`}>
                        <div className="text-base font-black text-emerald-500">{completedCount}</div>
                        <div className="text-[10px] opacity-60 font-bold">DONE</div>
                      </div>
                      <div className={`rounded-xl border py-2 ${isLight ? "bg-slate-50 border-slate-200" : "bg-white/5 border-white/10"}`}>
                        <div className="text-base font-black text-cyan-500">{customLists.length}</div>
                        <div className="text-[10px] opacity-60 font-bold">LISTS</div>
                      </div>
                    </div>
                  </div>

                  <div className={`rounded-2xl border p-3.5 flex items-center justify-between gap-2 ${glassCard}`}>
                    <div className="min-w-0">
                      <div className="text-xs font-extrabold truncate">Theme: {theme.name}</div>
                      <div className="text-[11px] opacity-60">Customize colors &amp; glass FX</div>
                    </div>
                    <button
                      onClick={() => setShowThemeMenu(true)}
                      className={`px-3 py-1.5 rounded-xl bg-gradient-to-r ${theme.btn} text-white text-xs font-extrabold shrink-0`}
                    >
                      Studio
                    </button>
                  </div>

                  {isGuest ? (
                    <button
                      onClick={handleSignIn}
                      className="w-full py-3 rounded-2xl bg-white text-slate-900 font-extrabold text-sm flex items-center justify-center gap-2 shadow-xl border border-slate-200"
                    >
                      <GoogleIcon /> Sign in with Google
                    </button>
                  ) : (
                    <button
                      onClick={handleSignOut}
                      className={`w-full py-3 rounded-2xl border font-extrabold text-sm flex items-center justify-center gap-2 ${
                        isLight
                          ? "bg-rose-50 border-rose-300 text-rose-700"
                          : "bg-rose-500/15 border-rose-500/30 text-rose-400"
                      }`}
                    >
                      <LogOut className="w-4 h-4" /> Sign Out / Switch Account
                    </button>
                  )}
                </>
              )}

              {accountTab === "sounds" && (
                <div className={`rounded-2xl border p-4 space-y-3 ${glassCard}`}>
                  <Suspense fallback={<ViewFallback isLight={isLight} />}>
                    <SoundSettingsPanel
                      isLight={isLight}
                      notifPerm={notifPerm}
                      onRequestAlerts={requestAlerts}
                    />
                  </Suspense>
                  <div className={`flex items-center justify-between pt-3 border-t ${dividerCls}`}>
                    <div>
                      <div className="text-xs font-extrabold">Preview Ringing Alarm</div>
                      <div className="text-[11px] opacity-60">Test looping alarm &amp; snooze modal</div>
                    </div>
                    <button
                      onClick={() => {
                        setRingingTask({ id: "test", title: "Test Alarm Ringing!" });
                      }}
                      className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 ${
                        isLight
                          ? "bg-amber-100 border-amber-300 text-amber-800"
                          : "bg-amber-500/15 border-amber-400/30 text-amber-300"
                      }`}
                    >
                      <Volume2 className="w-3.5 h-3.5" /> Test Alarm
                    </button>
                  </div>
                </div>
              )}

              {accountTab === "backup" && (
                <>
                  <div className={`rounded-2xl border p-4 space-y-3 ${glassCard}`}>
                    <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider opacity-65">
                      <Shield className="w-3.5 h-3.5 text-emerald-500" /> Privacy &amp; Leaderboard
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-sm font-extrabold flex items-center gap-1.5">
                          <Trophy className="w-4 h-4 text-amber-500 shrink-0" />
                          <span>Friend XP Leaderboard</span>
                        </div>
                        <p className="text-[11px] opacity-65 mt-0.5">
                          {hideLeaderboard ? "Your name is hidden from friends" : "Your name & XP appear on leaderboard"}
                        </p>
                      </div>
                      <button
                        disabled={savingPrivacy}
                        onClick={toggleLeaderboardPrivacy}
                        className={`px-3 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 shrink-0 border ${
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

                  <div className={`rounded-2xl border p-4 space-y-2.5 ${glassCard}`}>
                    <div>
                      <div className="text-sm font-bold">Backup &amp; Restore</div>
                      <div className="text-[11px] opacity-60">Export (.json / .txt / .csv) or import a JSON backup</div>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <button onClick={handleExportBackup} className={`px-2.5 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1 ${subtleBtn}`}>
                        <Download className="w-3.5 h-3.5" /> .json
                      </button>
                      <button onClick={handleExportTxt} className={`px-2.5 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1 ${subtleBtn}`}>
                        <Download className="w-3.5 h-3.5" /> .txt
                      </button>
                      <button
                        onClick={handleExportCsv}
                        className={`px-2.5 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1 ${
                          isLight
                            ? "bg-emerald-100 border-emerald-300 text-emerald-800"
                            : "bg-emerald-500/15 border-emerald-400/30 text-emerald-400"
                        }`}
                      >
                        <Download className="w-3.5 h-3.5" /> .csv
                      </button>
                      <button
                        onClick={() => fileInputRef.current?.click()}
                        className={`px-2.5 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1 ${
                          isLight
                            ? "bg-indigo-100 border-indigo-300 text-indigo-800"
                            : "bg-indigo-500/20 border-indigo-400/30 text-indigo-300"
                        }`}
                      >
                        <Upload className="w-3.5 h-3.5" /> Import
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
                </>
              )}
            </div>
          </div>
        ) : (
          /* MOBILE TASKS & SHARED LISTS VIEW — COMPACT ABOVE THE FOLD */
          <>
            {!searchQuery && (
              <div className="px-3.5 pb-1.5 shrink-0 relative">
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 pr-6">
                  {[
                    { id: "myDay", label: "My Day", icon: Sun, count: badgeCounts.myDay },
                    { id: "important", label: "Starred", icon: Star, count: badgeCounts.important },
                    { id: "planned", label: "Planned", icon: Calendar, count: badgeCounts.planned },
                    { id: "tasks", label: "All", icon: Home, count: badgeCounts.tasks },
                  ].map((item) => {
                    const Icon = item.icon;
                    const active = activeView === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => setActiveView(item.id)}
                        className={`px-2.5 py-1.5 rounded-xl border flex items-center gap-1.5 text-xs font-extrabold whitespace-nowrap shrink-0 transition ${
                          active
                            ? `bg-gradient-to-r ${theme.btn} text-white border-transparent shadow-sm`
                            : isLight
                            ? "bg-white/90 border-slate-200 text-slate-700"
                            : "bg-white/5 border-white/10 text-white/80"
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5 shrink-0" />
                        <span>{item.label}</span>
                        {item.count > 0 && (
                          <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${active ? "bg-black/20 text-white" : "opacity-70"}`}>
                            {item.count}
                          </span>
                        )}
                      </button>
                    );
                  })}

                  {customLists.map((list) => {
                    const active = activeView === `list:${list.id}`;
                    return (
                      <button
                        key={list.id}
                        onClick={() => setActiveView(`list:${list.id}`)}
                        className={`px-2.5 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 border whitespace-nowrap shrink-0 transition ${
                          active
                            ? `bg-gradient-to-r ${theme.btn} text-white border-transparent shadow-sm`
                            : isLight
                            ? "bg-white/90 border-slate-200 text-slate-700"
                            : "bg-white/5 border-white/10 text-white/80"
                        }`}
                      >
                        <List className="w-3.5 h-3.5 shrink-0" />
                        <span>{list.name}</span>
                        {list.members?.length > 1 && <Users className="w-3 h-3 text-cyan-400 shrink-0" />}
                      </button>
                    );
                  })}

                  <button
                    onClick={() => setShowListSheet(true)}
                    className={`px-2.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 border border-dashed whitespace-nowrap shrink-0 ${
                      isLight
                        ? "border-slate-400 text-slate-700 bg-white/60"
                        : "border-white/25 text-white/80"
                    }`}
                  >
                    <Plus className="w-3.5 h-3.5" /> List
                  </button>
                </div>
                <div
                  className={`pointer-events-none absolute top-0 bottom-1.5 right-3.5 w-8 bg-gradient-to-l ${
                    isLight ? "from-slate-50 to-transparent" : "from-slate-950/90 to-transparent"
                  }`}
                />
              </div>
            )}

            {(filteredTasks.length > 0 || filterStatus !== "all") && (
              <div className="px-3.5 pb-2 shrink-0 flex items-center gap-2">
                <div
                  className={`flex-1 flex items-center p-0.5 rounded-xl border text-[11px] font-bold ${
                    isLight ? "bg-slate-200/80 border-slate-300" : "bg-black/20 border-white/10"
                  }`}
                >
                  {["all", "active", "completed"].map((s) => (
                    <button
                      key={s}
                      onClick={() => setFilterStatus(s)}
                      className={`flex-1 py-1 rounded-lg capitalize transition ${
                        filterStatus === s
                          ? isLight
                            ? "bg-white text-slate-900 shadow-sm"
                            : "bg-white/20 shadow-sm"
                          : "opacity-65"
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
                <span className="text-[11px] font-extrabold opacity-60 shrink-0 tabular-nums">
                  {filteredTasks.length} {filteredTasks.length === 1 ? "item" : "items"}
                </span>
              </div>
            )}

            <div className="flex-1 overflow-y-auto px-3.5 pb-20 space-y-2">
              {filteredTasks.length === 0 ? (
                <div className="flex flex-col items-center justify-center text-center opacity-75 py-12">
                  <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${theme.btn} flex items-center justify-center mb-3 shadow-xl`}>
                    <Sparkles className="w-6 h-6 text-white" />
                  </div>
                  <div className="font-extrabold text-sm">Nothing here yet</div>
                  <p className="text-xs opacity-70 mt-1">Tap the + button below to add a task.</p>
                </div>
              ) : (
                filteredTasks.map((task) => {
                  const overdue = isOverdue(task);
                  const repText = repeatLabel(task.repeat);
                  return (
                    <div
                      key={task.id}
                      className={`rounded-2xl border px-3 py-2.5 flex items-center gap-2.5 card-interactive animate-card-in ${glassCard}`}
                    >
                      <button
                        onClick={() => toggleTaskField(task, "completed")}
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-all duration-200 active:scale-90 ${
                          task.completed
                            ? "bg-emerald-500 border-emerald-500 text-white shadow-[0_0_10px_rgba(16,185,129,0.45)]"
                            : "border-slate-400"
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
                        onClick={() => onEditTask(task)}
                        className="flex-1 min-w-0 text-left"
                      >
                        <div className={`text-sm font-semibold truncate transition-opacity duration-200 ${task.completed ? "opacity-50" : ""}`}>
                          <span className={`strike-wipe ${task.completed ? "is-done" : ""}`}>{task.title}</span>
                        </div>
                        {(task.myDay || overdue || task.dueDate || task.alarmAt || repText) && (
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] opacity-80 mt-0.5">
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
                          </div>
                        )}
                      </button>
                      <button
                        onClick={() => toggleTaskField(task, "important")}
                        className="p-1.5 shrink-0 transition-transform active:scale-90"
                        aria-label="Toggle important"
                      >
                        <Star
                          key={task.important ? "imp-on" : "imp-off"}
                          className={`w-4 h-4 transition-colors ${task.important ? "fill-amber-400 text-amber-400 animate-star-pop" : "opacity-45"}`}
                        />
                      </button>
                      <button onClick={() => deleteTask(task)} className="p-1.5 text-rose-500 opacity-75 shrink-0 active:scale-90 transition-transform" aria-label="Delete task">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })
              )}
            </div>

            {!searchQuery && (
              <button
                onClick={() => setShowAddSheet(true)}
                className={`fixed bottom-20 right-4 z-30 w-13 h-13 rounded-2xl bg-gradient-to-br ${theme.btn} text-white shadow-2xl flex items-center justify-center active:scale-90 transition ring-2 ring-white/25`}
                aria-label="Add new task"
              >
                <Plus className="w-6 h-6 stroke-[2.5]" />
              </button>
            )}
          </>
        )}
      </div>

      {/* BOTTOM NAV */}
      <nav
        className={`fixed bottom-0 left-0 right-0 z-30 border-t px-2 pt-1.5 safe-bottom flex items-center justify-around backdrop-blur-xl ${
          isLight ? "bg-white/95 border-slate-200" : "bg-slate-950/92 border-white/10"
        }`}
      >
        {[
          { id: "dashboard", label: "Home", icon: LayoutDashboard },
          { id: "tasks", label: "Tasks", icon: Check, target: "myDay" },
          { id: "exercise", label: "Fit", icon: Dumbbell },
          { id: "calendar", label: "Patro", icon: CalendarDays },
          { id: "more", label: "More", icon: Grid },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeBottomTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => {
                setSearchQuery("");
                setShowSearch(false);
                setActiveView(tab.target || tab.id);
              }}
              className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-2xl text-[10px] font-extrabold transition-all duration-200 active:scale-90 ${
                active
                  ? `${theme.accent} ${isLight ? "bg-slate-900/10" : "bg-white/10"} scale-105`
                  : "opacity-60 hover:opacity-85"
              }`}
            >
              <Icon className={`w-4 h-4 transition-transform duration-200 ${active ? "animate-nav-bounce" : ""}`} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* ADD TASK SHEET */}
      {showAddSheet && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-end animate-modal-backdrop" onClick={() => setShowAddSheet(false)}>
          <form
            role="dialog"
            aria-modal="true"
            aria-label="New Task"
            onSubmit={onSubmitMobileTask}
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-h-[90dvh] overflow-y-auto safe-bottom rounded-t-3xl border-t p-4 pb-6 space-y-3.5 shadow-2xl animate-sheet-up ${
              isLight ? "bg-white border-slate-200 text-slate-900" : "bg-slate-950 border-white/15 text-white"
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="text-base font-black">New Task</div>
              <button type="button" onClick={() => setShowAddSheet(false)} className={`p-1.5 rounded-xl border ${subtleBtn}`} aria-label="Close new task sheet">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className={`flex items-center gap-2 rounded-2xl border px-3 py-2.5 ${isLight ? "bg-slate-100 border-slate-300" : "bg-white/5 border-white/15"}`}>
              <input
                autoFocus
                value={taskInput}
                onChange={(e) => setTaskInput(e.target.value)}
                placeholder='e.g. "Revision tomorrow 6 pm"'
                className="flex-1 min-w-0 bg-transparent text-sm outline-none font-medium"
              />
              <button
                type="button"
                onClick={toggleVoice}
                aria-label="Voice input"
                className={`p-2 rounded-xl border shrink-0 ${isListening ? "bg-rose-500 text-white border-rose-500 animate-pulse" : subtleBtn}`}
              >
                {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setDueInput(dueInput === getDateKeyOffset(0) ? "" : getDateKeyOffset(0))}
                className={`px-3 py-1.5 rounded-full text-xs font-bold border transition ${
                  dueInput === getDateKeyOffset(0)
                    ? `bg-gradient-to-r ${theme.btn} text-white border-transparent`
                    : subtleBtn
                }`}
              >
                Today
              </button>
              <button
                type="button"
                onClick={() => setDueInput(dueInput === getDateKeyOffset(1) ? "" : getDateKeyOffset(1))}
                className={`px-3 py-1.5 rounded-full text-xs font-bold border transition ${
                  dueInput === getDateKeyOffset(1)
                    ? `bg-gradient-to-r ${theme.btn} text-white border-transparent`
                    : subtleBtn
                }`}
              >
                Tomorrow
              </button>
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
                buttonClassName={`px-3 py-1.5 rounded-full text-xs font-bold border outline-none ${
                  normalizeRepeat(repeatInput)
                    ? "bg-violet-600 text-white border-violet-600"
                    : subtleBtn
                }`}
                menuClassName="min-w-[8.5rem]"
              />
            </div>

            <div className="space-y-2.5">
              <div className="min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[10px] font-bold uppercase opacity-60">Due Date</label>
                  {dueInput && (
                    <button type="button" onClick={() => setDueInput("")} className="text-[10px] font-bold text-rose-500">
                      Clear
                    </button>
                  )}
                </div>
                <input
                  type="date"
                  value={dueInput}
                  onChange={(e) => setDueInput(e.target.value)}
                  className={`w-full min-w-0 px-3 py-2 rounded-xl border text-xs outline-none ${isLight ? "bg-slate-100 border-slate-300" : "bg-white/5 border-white/15"}`}
                />
              </div>
              <div className="min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[10px] font-bold uppercase opacity-60">Alarm</label>
                  {alarmInput && (
                    <button type="button" onClick={() => setAlarmInput("")} className="text-[10px] font-bold text-rose-500">
                      Clear
                    </button>
                  )}
                </div>
                <input
                  type="datetime-local"
                  value={alarmInput}
                  onChange={(e) => setAlarmInput(e.target.value)}
                  className={`w-full min-w-0 px-3 py-2 rounded-xl border text-xs outline-none ${
                    isLight ? "bg-amber-50 border-amber-300 text-amber-900" : "bg-amber-500/10 border-amber-500/30 text-amber-300"
                  }`}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={!taskInput.trim()}
              className={`w-full py-3 rounded-2xl bg-gradient-to-r ${theme.btn} text-white font-extrabold text-sm shadow-xl disabled:opacity-45`}
            >
              Add Task
            </button>
          </form>
        </div>
      )}

      {/* LIST SHEET */}
      {showListSheet && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-end" onClick={() => setShowListSheet(false)}>
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Shared and Custom Lists"
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-h-[88dvh] overflow-y-auto safe-bottom rounded-t-3xl border-t p-5 pb-7 space-y-5 shadow-2xl animate-page-in ${
              isLight ? "bg-white border-slate-200 text-slate-900" : "bg-slate-950 border-white/15 text-white"
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="text-base font-black">Shared &amp; Custom Lists</div>
              <button onClick={() => setShowListSheet(false)} className={`p-1.5 rounded-xl border ${subtleBtn}`} aria-label="Close shared and custom lists sheet">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={onSubmitMobileList} className="space-y-2">
              <label className="text-xs font-bold opacity-70">Create a new list</label>
              <div className="flex gap-2">
                <input
                  value={newListName}
                  onChange={(e) => setNewListName(e.target.value)}
                  placeholder="List name (e.g. Study Group)..."
                  className={`flex-1 min-w-0 px-3 py-2.5 rounded-xl border text-sm outline-none ${isLight ? "bg-slate-100 border-slate-300" : "bg-white/5 border-white/15"}`}
                />
                <button type="submit" className="px-4 py-2.5 rounded-xl bg-emerald-500 text-slate-950 text-xs font-extrabold shrink-0">
                  Create
                </button>
              </div>
            </form>

            {!isGuest && (
              <form onSubmit={onSubmitMobileJoin} className={`space-y-2 pt-3 border-t ${dividerCls}`}>
                <label className="text-xs font-bold opacity-70">Join a friend's list with 6-character code</label>
                <div className="flex gap-2">
                  <input
                    value={joinListCode}
                    onChange={(e) => setJoinListCode(e.target.value)}
                    placeholder="Enter code..."
                    className={`flex-1 min-w-0 px-3 py-2.5 rounded-xl border text-sm uppercase outline-none ${isLight ? "bg-slate-100 border-slate-300" : "bg-white/5 border-white/15"}`}
                  />
                  <button type="submit" className={`px-4 py-2.5 rounded-xl bg-gradient-to-r ${theme.btn} text-white text-xs font-extrabold shrink-0`}>
                    Join
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
