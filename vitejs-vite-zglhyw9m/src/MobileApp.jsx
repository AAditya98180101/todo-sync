import React, { useState } from "react";
import ExerciseMode from "./ExerciseMode";
import CalendarMode from "./CalendarMode";
import { FocusMode, HabitsMode, NotesMode, DashboardMode } from "./ProductivityHub";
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
  Sliders,
  User,
  Shield,
  Trophy,
  EyeOff,
  Eye,
  Download,
  Wifi,
  WifiOff,
  Grid,
} from "lucide-react";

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

export default function MobileApp({
  user,
  isGuest,
  theme,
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
  toggleTaskField,
  deleteTask,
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
  savingPrivacy,
  toggleLeaderboardPrivacy,
  isOnline,
}) {
  const [showSearch, setShowSearch] = useState(false);
  const [showAddSheet, setShowAddSheet] = useState(false);
  const [showListSheet, setShowListSheet] = useState(false);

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

  const getDateStr = (offsetDays = 0) => {
    const d = new Date();
    d.setDate(d.getDate() + offsetDays);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };

  const downloadFile = (content, filename, mime) => {
    try {
      const blob = new Blob([content], { type: mime });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(url);
    } catch {}
  };

  const exportAsTxt = () => {
    const lines = [
      `TO-DO SYNC CHECKLIST (${new Date().toLocaleDateString()})`,
      "========================================",
      "",
      "ACTIVE TASKS:",
      ...(activeTasks.length
        ? activeTasks.map((t) => `[ ] ${t.title}${t.dueDate ? ` (Due: ${t.dueDate})` : ""}${t.important ? " ★" : ""}`)
        : ["(None)"]),
      "",
      "COMPLETED TASKS:",
      ...(tasks.filter((t) => t.completed).length
        ? tasks.filter((t) => t.completed).map((t) => `[x] ${t.title}`)
        : ["(None)"]),
    ];
    downloadFile(lines.join("\n"), `ToDo-Sync-Tasks-${getDateStr(0)}.txt`, "text/plain");
  };

  const exportAsCsv = () => {
    const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const rows = [
      ["Title", "Status", "Important", "My Day", "Due Date", "Alarm"].join(","),
      ...tasks.map((t) =>
        [esc(t.title), t.completed ? "Completed" : "Active", t.important ? "Yes" : "No", t.myDay ? "Yes" : "No", esc(t.dueDate || ""), esc(t.alarmAt || "")].join(",")
      ),
    ];
    downloadFile(rows.join("\n"), `ToDo-Sync-Tasks-${getDateStr(0)}.csv`, "text/csv");
  };

  const onSubmitMobileTask = async (e) => {
    await handleAddTask(e);
    setShowAddSheet(false);
  };

  const onSubmitMobileList = async (e) => {
    await handleCreateList(e);
    setShowListSheet(false);
  };

  const onSubmitMobileJoin = async (e) => {
    await handleJoinList(e);
    setShowListSheet(false);
  };

  const activeBottomTab = isTaskSection
    ? "tasks"
    : ["focus", "habits", "notes", "account", "more"].includes(activeView)
    ? "more"
    : activeView;

  return (
    <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden relative z-10">
      {/* CLEAN MOBILE TOP APP BAR */}
      <header className="px-4 pt-3.5 pb-2.5 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <h1 className={`text-xl font-black tracking-tight truncate ${theme.accent}`}>
            {headerTitle}
          </h1>
          {currentCustomList && !searchQuery && (
            <button
              onClick={() => setSharingListId(currentCustomList.id)}
              className="px-2.5 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-bold flex items-center gap-1 shrink-0"
            >
              <Share2 className="w-3 h-3 text-cyan-400" />
              <span>Share ({currentCustomList.members?.length || 1})</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={() => {
              setShowSearch((v) => !v);
              if (showSearch) setSearchQuery("");
            }}
            className={`p-2 rounded-xl border transition ${
              showSearch || searchQuery
                ? `bg-gradient-to-r ${theme.btn} text-white border-transparent`
                : "bg-white/10 border-white/15"
            }`}
            aria-label="Search tasks"
          >
            {showSearch ? <X className="w-4 h-4" /> : <Search className="w-4 h-4" />}
          </button>

          <button
            onClick={() => setShowThemeMenu(true)}
            className="p-2 rounded-xl bg-white/10 border border-white/15"
            aria-label="Theme Studio"
          >
            <Palette className="w-4 h-4" />
          </button>

          <button
            onClick={() => {
              setSearchQuery("");
              setShowSearch(false);
              setActiveView("account");
            }}
            className={`w-8 h-8 rounded-full border-2 overflow-hidden shadow-md transition active:scale-95 ${
              activeView === "account" ? "border-emerald-400 ring-2 ring-emerald-400/40" : "border-white/25"
            }`}
            aria-label="Account"
          >
            {user?.photoURL ? (
              <img src={user.photoURL} alt="Account" className="w-full h-full object-cover" />
            ) : (
              <div className={`w-full h-full bg-gradient-to-br ${theme.btn} text-white text-xs font-black flex items-center justify-center`}>
                {(user?.displayName || "G")[0]}
              </div>
            )}
          </button>
        </div>
      </header>

      {/* COLLAPSIBLE SEARCH BAR */}
      {showSearch && (
        <div className="px-4 pb-2.5 shrink-0 animate-page-in">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3.5 top-2.5 opacity-55" />
            <input
              autoFocus
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search any task..."
              className={`w-full pl-10 pr-4 py-2 rounded-2xl border text-sm outline-none ${
                isLight ? "bg-white border-slate-200" : "bg-white/10 border-white/15"
              }`}
            />
          </div>
        </div>
      )}

      {/* MAIN SCROLLABLE CONTENT AREA */}
      <div key={searchQuery ? "search" : activeView} className="flex-1 flex flex-col min-h-0 overflow-hidden pb-16 animate-page-in">
        {activeView === "dashboard" && !searchQuery ? (
          <DashboardMode
            user={user}
            isGuest={isGuest}
            isLight={isLight}
            tasks={tasks}
            onNavigate={(v) => setActiveView(v)}
          />
        ) : activeView === "exercise" && !searchQuery ? (
          <ExerciseMode
            user={user}
            isGuest={isGuest}
            isLight={isLight}
            notifyExternal={notifyExternal}
            playAlarmSound={playAlarmChime}
          />
        ) : activeView === "calendar" && !searchQuery ? (
          <CalendarMode user={user} isGuest={isGuest} isLight={isLight} tasks={tasks} />
        ) : activeView === "focus" && !searchQuery ? (
          <FocusMode
            user={user}
            isLight={isLight}
            tasks={tasks}
            notifyExternal={notifyExternal}
            playAlarmSound={playAlarmChime}
          />
        ) : activeView === "habits" && !searchQuery ? (
          <HabitsMode user={user} isLight={isLight} />
        ) : activeView === "notes" && !searchQuery ? (
          <NotesMode user={user} isGuest={isGuest} isLight={isLight} />
        ) : activeView === "more" && !searchQuery ? (
          /* ================= MOBILE "MORE TOOLS" HUB ================= */
          <div className="flex-1 overflow-y-auto px-4 pb-6 space-y-4">
            <button
              onClick={() => setActiveView("account")}
              className={`w-full rounded-3xl border p-4 flex items-center justify-between gap-3 text-left ${glassCard}`}
            >
              <div className="flex items-center gap-3 min-w-0">
                {user?.photoURL ? (
                  <img src={user.photoURL} alt="User" className="w-12 h-12 rounded-2xl border border-white/20 shrink-0" />
                ) : (
                  <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${theme.btn} text-white text-lg font-black flex items-center justify-center shrink-0`}>
                    {(user?.displayName || "G")[0]}
                  </div>
                )}
                <div className="min-w-0">
                  <div className="text-sm font-black truncate">{user?.displayName || "Guest User"}</div>
                  <div className="text-xs opacity-65 truncate">Account, Privacy & Settings</div>
                </div>
              </div>
              <span className="text-xs font-extrabold opacity-60">Open →</span>
            </button>

            <div className="grid grid-cols-2 gap-3">
              {[
                { id: "focus", label: "Focus Timer", sub: "Pomodoro + Audio", icon: Target, color: "text-cyan-400", bg: "bg-cyan-500/15" },
                { id: "habits", label: "Habits & Water", sub: "28-day heatmap", icon: Droplets, color: "text-blue-400", bg: "bg-blue-500/15" },
                { id: "notes", label: "Quick Notes", sub: "Sticky notes", icon: StickyNote, color: "text-amber-400", bg: "bg-amber-500/15" },
                { id: "account", label: "Account", sub: "Leaderboard & Sync", icon: User, color: "text-pink-400", bg: "bg-pink-500/15" },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveView(item.id)}
                    className={`rounded-3xl border p-4 text-left transition active:scale-[0.98] ${glassCard}`}
                  >
                    <div className={`w-10 h-10 rounded-2xl ${item.bg} flex items-center justify-center mb-3`}>
                      <Icon className={`w-5 h-5 ${item.color}`} />
                    </div>
                    <div className="text-sm font-extrabold">{item.label}</div>
                    <div className="text-[11px] opacity-60 mt-0.5">{item.sub}</div>
                  </button>
                );
              })}
            </div>

            <div className={`rounded-3xl border p-4 space-y-3 ${glassCard}`}>
              <div className="text-[11px] font-extrabold uppercase tracking-wider opacity-60">Quick Controls</div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5 text-sm font-bold">
                  {isLight ? <Moon className="w-4 h-4 text-indigo-500" /> : <Sun className="w-4 h-4 text-amber-300" />}
                  <span>Appearance</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setThemeId(isLight ? "midnight" : "cloud")}
                    className="px-3 py-1.5 rounded-xl bg-white/10 border border-white/15 text-xs font-bold"
                  >
                    {isLight ? "Dark" : "Light"}
                  </button>
                  <button
                    onClick={() => setShowThemeMenu(true)}
                    className={`px-3 py-1.5 rounded-xl bg-gradient-to-r ${theme.btn} text-white text-xs font-extrabold`}
                  >
                    24 Themes
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-white/10">
                <div className="flex items-center gap-2.5 text-sm font-bold">
                  <Bell className="w-4 h-4 text-emerald-400" />
                  <span>Task Alerts</span>
                </div>
                <button
                  onClick={requestAlerts}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
                    notifPerm === "granted"
                      ? "bg-emerald-500/20 border-emerald-500/30 text-emerald-400"
                      : "bg-white/10 border-white/15"
                  }`}
                >
                  {notifPerm === "granted" ? "Enabled ✓" : "Enable"}
                </button>
              </div>
            </div>
          </div>
        ) : activeView === "account" && !searchQuery ? (
          /* ================= MOBILE ACCOUNT & SETTINGS PAGE ================= */
          <div className="flex-1 overflow-y-auto px-4 pb-6 space-y-3.5">
            <div className={`rounded-3xl border p-5 ${glassCard}`}>
              <div className="flex items-center gap-3.5">
                {user?.photoURL ? (
                  <img src={user.photoURL} alt="User" className="w-14 h-14 rounded-2xl border-2 border-white/25 shadow shrink-0" />
                ) : (
                  <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${theme.btn} text-white text-xl font-black flex items-center justify-center shadow shrink-0`}>
                    {(user?.displayName || "G")[0]}
                  </div>
                )}
                <div className="min-w-0">
                  <div className="text-lg font-black truncate">{user?.displayName || "Guest User"}</div>
                  <div className="text-xs opacity-65 truncate">{user?.email || "Local Guest Mode"}</div>
                  <div className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold mt-1.5 border ${
                    isOnline ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-400" : "bg-amber-500/15 border-amber-500/30 text-amber-400"
                  }`}>
                    {isOnline ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
                    {isOnline ? "Cloud Sync Active" : "Offline • Auto-Sync Ready"}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-white/10 text-center">
                <div className="rounded-2xl bg-white/5 border border-white/10 py-2.5">
                  <div className="text-lg font-black">{activeTasks.length}</div>
                  <div className="text-[10px] opacity-60 font-bold">ACTIVE</div>
                </div>
                <div className="rounded-2xl bg-white/5 border border-white/10 py-2.5">
                  <div className="text-lg font-black text-emerald-400">{completedCount}</div>
                  <div className="text-[10px] opacity-60 font-bold">DONE</div>
                </div>
                <div className="rounded-2xl bg-white/5 border border-white/10 py-2.5">
                  <div className="text-lg font-black text-cyan-400">{customLists.length}</div>
                  <div className="text-[10px] opacity-60 font-bold">LISTS</div>
                </div>
              </div>
            </div>

            <div className={`rounded-3xl border p-4 space-y-3 ${glassCard}`}>
              <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider opacity-65">
                <Shield className="w-3.5 h-3.5 text-emerald-400" /> Privacy & Leaderboard
              </div>
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-sm font-extrabold flex items-center gap-1.5">
                    <Trophy className="w-4 h-4 text-amber-400 shrink-0" />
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
                      ? "bg-emerald-500/20 border-emerald-400/40 text-emerald-400"
                      : "bg-rose-500/15 border-rose-400/35 text-rose-400"
                  }`}
                >
                  {!hideLeaderboard ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  {!hideLeaderboard ? "Visible" : "Hidden"}
                </button>
              </div>
            </div>

            <div className={`rounded-3xl border p-4 space-y-3 ${glassCard}`}>
              <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider opacity-65">
                <Sliders className="w-3.5 h-3.5 text-sky-400" /> Essential Options
              </div>

              <div className="flex items-center justify-between">
                <div className="text-sm font-bold">Theme ({theme.name})</div>
                <button
                  onClick={() => setShowThemeMenu(true)}
                  className={`px-3 py-1.5 rounded-xl bg-gradient-to-r ${theme.btn} text-white text-xs font-extrabold`}
                >
                  Studio
                </button>
              </div>

              <div className="flex items-center justify-between pt-2.5 border-t border-white/10">
                <div className="text-sm font-bold">Alarms & Alerts</div>
                <div className="flex gap-1.5">
                  <button onClick={requestAlerts} className="px-3 py-1.5 rounded-xl bg-white/10 border border-white/15 text-xs font-bold">
                    {notifPerm === "granted" ? "On ✓" : "Enable"}
                  </button>
                  <button
                    onClick={() => {
                      playAlarmChime();
                      setRingingTask({ id: "test", title: "Test Alarm Ringing!" });
                    }}
                    className="px-2.5 py-1.5 rounded-xl bg-amber-500/15 border border-amber-400/30 text-amber-300 text-xs font-bold flex items-center gap-1"
                  >
                    <Volume2 className="w-3.5 h-3.5" /> Test
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-white/10">
                <div>
                  <div className="text-sm font-bold">Save Tasks Copy</div>
                  <div className="text-[11px] opacity-60">Checklist (.txt) or Excel (.csv)</div>
                </div>
                <div className="flex gap-1.5 shrink-0">
                  <button
                    onClick={exportAsTxt}
                    className="px-2.5 py-1.5 rounded-xl bg-white/10 border border-white/15 text-xs font-bold flex items-center gap-1"
                  >
                    <Download className="w-3.5 h-3.5" /> .txt
                  </button>
                  <button
                    onClick={exportAsCsv}
                    className="px-2.5 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-400 text-xs font-bold flex items-center gap-1"
                  >
                    <Download className="w-3.5 h-3.5" /> Excel
                  </button>
                </div>
              </div>
            </div>

            {isGuest ? (
              <button
                onClick={handleSignIn}
                className="w-full py-3.5 rounded-2xl bg-white text-slate-900 font-extrabold text-sm flex items-center justify-center gap-2 shadow-xl"
              >
                <GoogleIcon /> Sign in with Google
              </button>
            ) : (
              <button
                onClick={handleSignOut}
                className="w-full py-3.5 rounded-2xl bg-rose-500/15 border border-rose-500/30 text-rose-400 font-extrabold text-sm flex items-center justify-center gap-2"
              >
                <LogOut className="w-4 h-4" /> Sign Out / Switch Account
              </button>
            )}
          </div>
        ) : (
          /* ================= MOBILE TASKS & SHARED LISTS VIEW ================= */
          <>
            {/* CLEAN 4-COLUMN SMART LIST SEGMENTED BAR (FITS 100% ON SCREEN) */}
            {!searchQuery && (
              <div className="px-4 pb-2 space-y-2 shrink-0">
                <div className="grid grid-cols-4 gap-1.5">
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
                        className={`py-2 px-1 rounded-2xl border flex flex-col items-center justify-center gap-0.5 text-[11px] font-extrabold transition ${
                          active
                            ? `bg-gradient-to-br ${theme.btn} text-white border-transparent shadow-md`
                            : isLight
                            ? "bg-white/80 border-slate-200 text-slate-700"
                            : "bg-white/5 border-white/10 text-white/75"
                        }`}
                      >
                        <div className="flex items-center gap-1">
                          <Icon className="w-3.5 h-3.5" />
                          {item.count > 0 && <span className="text-[10px] opacity-90">{item.count}</span>}
                        </div>
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Compact Shared Lists + New/Join Row */}
                <div className="flex items-center gap-1.5 flex-wrap">
                  {customLists.map((list) => {
                    const active = activeView === `list:${list.id}`;
                    return (
                      <button
                        key={list.id}
                        onClick={() => setActiveView(`list:${list.id}`)}
                        className={`px-3 py-1 rounded-xl text-xs font-extrabold flex items-center gap-1.5 border transition ${
                          active
                            ? `bg-gradient-to-r ${theme.btn} text-white border-transparent shadow`
                            : isLight
                            ? "bg-white/80 border-slate-200 text-slate-700"
                            : "bg-white/5 border-white/10 text-white/80"
                        }`}
                      >
                        <List className="w-3 h-3" />
                        <span>{list.name}</span>
                        {list.members?.length > 1 && <Users className="w-3 h-3 text-cyan-300" />}
                      </button>
                    );
                  })}

                  <button
                    onClick={() => setShowListSheet(true)}
                    className="px-3 py-1 rounded-xl text-xs font-bold flex items-center gap-1 border border-dashed border-white/25 opacity-80"
                  >
                    <Plus className="w-3 h-3" /> New / Join List
                  </button>
                </div>
              </div>
            )}

            {/* Compact Status Filter */}
            <div className="px-4 pb-2.5 shrink-0">
              <div className="flex items-center bg-black/20 p-1 rounded-xl border border-white/10 text-xs font-bold">
                {["all", "active", "completed"].map((s) => (
                  <button
                    key={s}
                    onClick={() => setFilterStatus(s)}
                    className={`flex-1 py-1 rounded-lg capitalize transition ${
                      filterStatus === s ? "bg-white/20 shadow-sm" : "opacity-60"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Tasks Scroll List */}
            <div className="flex-1 overflow-y-auto px-4 pb-20 space-y-2.5">
              {filteredTasks.length === 0 ? (
                <div className="flex flex-col items-center justify-center text-center opacity-75 py-16">
                  <div className={`w-14 h-14 rounded-3xl bg-gradient-to-br ${theme.btn} flex items-center justify-center mb-3 shadow-xl`}>
                    <Sparkles className="w-7 h-7 text-white" />
                  </div>
                  <div className="font-extrabold text-base">Nothing here yet</div>
                  <p className="text-xs opacity-70 mt-1">Tap the + button below to add a task.</p>
                </div>
              ) : (
                filteredTasks.map((task) => (
                  <div
                    key={task.id}
                    className={`rounded-2xl border px-3.5 py-3 flex items-center gap-3 ${glassCard}`}
                  >
                    <button
                      onClick={() => toggleTaskField(task, "completed")}
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition ${
                        task.completed ? "bg-emerald-500 border-emerald-500 text-white" : "border-slate-400"
                      }`}
                    >
                      {task.completed && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    </button>
                    <div className="flex-1 min-w-0">
                      <div className={`text-sm font-semibold truncate ${task.completed ? "line-through opacity-50" : ""}`}>
                        {task.title}
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-[11px] opacity-75 mt-0.5">
                        {task.myDay && <span className="text-sky-400 font-semibold">My Day</span>}
                        {task.dueDate && <span>Due: {task.dueDate}</span>}
                        {task.alarmAt && (
                          <span className="text-amber-400 flex items-center gap-1 font-semibold">
                            <Clock className="w-3 h-3" /> {task.alarmAt.replace("T", " ")}
                          </span>
                        )}
                        {task.repeat && <span className="text-violet-400">Repeats</span>}
                      </div>
                    </div>
                    <button onClick={() => toggleTaskField(task, "important")} className="p-1.5">
                      <Star className={`w-4 h-4 ${task.important ? "fill-amber-400 text-amber-400" : "opacity-45"}`} />
                    </button>
                    <button onClick={() => deleteTask(task)} className="p-1.5 text-rose-400 opacity-75">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>

            {/* FLOATING "+" ACTION BUTTON (FAB) */}
            {!searchQuery && (
              <button
                onClick={() => setShowAddSheet(true)}
                className={`fixed bottom-20 right-5 z-30 w-14 h-14 rounded-2xl bg-gradient-to-br ${theme.btn} text-white shadow-2xl flex items-center justify-center active:scale-90 transition ring-2 ring-white/25`}
                aria-label="Add new task"
              >
                <Plus className="w-7 h-7 stroke-[2.5]" />
              </button>
            )}
          </>
        )}
      </div>

      {/* CLEAN 5-TAB NATIVE BOTTOM NAV BAR */}
      <nav className={`fixed bottom-0 left-0 right-0 z-30 border-t px-2 py-1.5 flex items-center justify-around backdrop-blur-xl ${isLight ? "bg-white/95 border-slate-200" : "bg-slate-950/92 border-white/10"}`}>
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
              className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-2xl text-[10px] font-extrabold transition ${
                active ? `${theme.accent} bg-white/10 scale-105` : "opacity-60"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* BOTTOM SHEET: ADD NEW TASK */}
      {showAddSheet && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-end" onClick={() => setShowAddSheet(false)}>
          <form
            onSubmit={onSubmitMobileTask}
            onClick={(e) => e.stopPropagation()}
            className={`w-full rounded-t-3xl border-t p-5 pb-7 space-y-4 shadow-2xl animate-page-in ${
              isLight ? "bg-white border-slate-200 text-slate-900" : "bg-slate-950 border-white/15 text-white"
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="text-base font-black">New Task</div>
              <button type="button" onClick={() => setShowAddSheet(false)} className="p-1.5 rounded-xl bg-white/10">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className={`flex items-center gap-2 rounded-2xl border px-3.5 py-3 ${isLight ? "bg-slate-100 border-slate-200" : "bg-white/5 border-white/15"}`}>
              <input
                autoFocus
                value={taskInput}
                onChange={(e) => setTaskInput(e.target.value)}
                placeholder='e.g. "Physics revision tomorrow at 6 pm"'
                className="flex-1 bg-transparent text-sm outline-none font-medium"
              />
              <button
                type="button"
                onClick={toggleVoice}
                className={`p-2 rounded-xl ${isListening ? "bg-rose-500 text-white animate-pulse" : "bg-white/10"}`}
              >
                {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setDueInput(getDateStr(0))}
                className={`px-3 py-1.5 rounded-full text-xs font-bold border ${
                  dueInput === getDateStr(0) ? `bg-gradient-to-r ${theme.btn} text-white border-transparent` : "border-white/15 bg-white/5"
                }`}
              >
                Today
              </button>
              <button
                type="button"
                onClick={() => setDueInput(getDateStr(1))}
                className={`px-3 py-1.5 rounded-full text-xs font-bold border ${
                  dueInput === getDateStr(1) ? `bg-gradient-to-r ${theme.btn} text-white border-transparent` : "border-white/15 bg-white/5"
                }`}
              >
                Tomorrow
              </button>
              <button
                type="button"
                onClick={() => setRepeatInput((v) => !v)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold border flex items-center gap-1 ${
                  repeatInput ? "bg-violet-500 text-white border-violet-400" : "border-white/15 bg-white/5"
                }`}
              >
                <Repeat className="w-3.5 h-3.5" /> Repeat
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="text-[10px] font-bold uppercase opacity-60 block mb-1">Due Date</label>
                <input
                  type="date"
                  value={dueInput}
                  onChange={(e) => setDueInput(e.target.value)}
                  className={`w-full px-2.5 py-2 rounded-xl border text-xs outline-none ${isLight ? "bg-slate-100 border-slate-300" : "bg-white/5 border-white/15"}`}
                />
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase opacity-60 block mb-1">Alarm</label>
                <input
                  type="datetime-local"
                  value={alarmInput}
                  onChange={(e) => setAlarmInput(e.target.value)}
                  className={`w-full px-2.5 py-2 rounded-xl border text-xs outline-none ${isLight ? "bg-amber-50 border-amber-300 text-amber-900" : "bg-amber-500/10 border-amber-500/30 text-amber-300"}`}
                />
              </div>
            </div>

            <button
              type="submit"
              className={`w-full py-3.5 rounded-2xl bg-gradient-to-r ${theme.btn} text-white font-extrabold text-sm shadow-xl`}
            >
              Add Task
            </button>
          </form>
        </div>
      )}

      {/* BOTTOM SHEET: CREATE OR JOIN SHARED LIST */}
      {showListSheet && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-end" onClick={() => setShowListSheet(false)}>
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full rounded-t-3xl border-t p-5 pb-7 space-y-5 shadow-2xl animate-page-in ${
              isLight ? "bg-white border-slate-200 text-slate-900" : "bg-slate-950 border-white/15 text-white"
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="text-base font-black">Shared & Custom Lists</div>
              <button onClick={() => setShowListSheet(false)} className="p-1.5 rounded-xl bg-white/10">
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
                  className={`flex-1 px-3 py-2.5 rounded-xl border text-sm outline-none ${isLight ? "bg-slate-100 border-slate-200" : "bg-white/5 border-white/15"}`}
                />
                <button type="submit" className="px-4 py-2.5 rounded-xl bg-emerald-500 text-slate-950 text-xs font-extrabold">
                  Create
                </button>
              </div>
            </form>

            {!isGuest && (
              <form onSubmit={onSubmitMobileJoin} className="space-y-2 pt-3 border-t border-white/10">
                <label className="text-xs font-bold opacity-70">Join a friend's list with 6-letter code</label>
                <div className="flex gap-2">
                  <input
                    value={joinListCode}
                    onChange={(e) => setJoinListCode(e.target.value)}
                    placeholder="Enter code..."
                    className={`flex-1 px-3 py-2.5 rounded-xl border text-sm uppercase outline-none ${isLight ? "bg-slate-100 border-slate-200" : "bg-white/5 border-white/15"}`}
                  />
                  <button type="submit" className={`px-4 py-2.5 rounded-xl bg-gradient-to-r ${theme.btn} text-white text-xs font-extrabold`}>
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
