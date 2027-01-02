import React, { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  CalendarDays,
  Check,
  CheckCircle2,
  Dumbbell,
  Flame,
  Laptop,
  Moon,
  Palette,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Sun,
  Target,
  Trophy,
  Wifi,
  Zap,
} from "lucide-react";
import { THEMES, THEME_CATEGORIES, getPatternStyle } from "../data/themes";
import { useDialogA11y } from "../utils/useDialogA11y";

function GoogleIcon({ size = "w-5 h-5" }) {
  return (
    <svg className={`${size} shrink-0`} viewBox="0 0 24 24">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
    </svg>
  );
}

const SHOWCASE_MODULES = [
  {
    id: "tasks",
    tab: "Tasks & Sync",
    icon: CheckCircle2,
    tag: "Real-Time Shared Lists",
    title: "Plan your day, share lists, never miss a deadline.",
    desc: "Natural-language task entry, recurring daily/weekly schedules, snoozeable reminder alarms, voice capture, and live friend checklists.",
    color: "from-sky-500 to-indigo-500",
    rows: [
      { label: "Morning mobility + hydration", meta: "Daily • 07:00", done: true },
      { label: "Physics Ch. 5 problem set", meta: "My Day • Alarm", done: false },
      { label: "Shared grocery checklist", meta: "2 members", done: false },
    ],
  },
  {
    id: "calisthenics",
    tab: "Calisthenics",
    icon: Dumbbell,
    tag: "Beginner → Master Curriculum",
    title: "60 step-by-step skills + 100+ editable workouts.",
    desc: "Follow guided progressions from Wall Push-Up to Planche, Front Lever, Muscle-Up & Pistol Squat — and customize every single exercise.",
    color: "from-emerald-500 to-teal-500",
    rows: [
      { label: "Step 1–10: Push → Planche Push-Up", meta: "Master Track", done: true },
      { label: "Step 1–10: Pull → One-Arm Pull-Up", meta: "Skill Tree", done: false },
      { label: "Edit sets, reps, rest & form cues", meta: "100+ Moves", done: false },
    ],
  },
  {
    id: "patro",
    tab: "AD / BS Patro",
    icon: CalendarDays,
    tag: "Nepal & India Calendar",
    title: "Seamless English & नेपाली पात्रो up to 2034.",
    desc: "Instant Bikram Sambat & Gregorian switching, verified Dashain, Tihar, Chhath & Holi dates, plus workout streaks on the calendar grid.",
    color: "from-amber-500 to-orange-500",
    rows: [
      { label: "पुष २०८३ ↔ Dec 2026 / Jan 2027", meta: "Dual Grid", done: true },
      { label: "Maghe Sankranti • Jan 14", meta: "Nepal & India", done: false },
      { label: "Add personal events & reminders", meta: "Cloud Synced", done: false },
    ],
  },
  {
    id: "focus",
    tab: "Focus & Habits",
    icon: Target,
    tag: "Deep Work & Wellness",
    title: "Pomodoro audio studio, water tracker & BMI trends.",
    desc: "Ambient rain/brown noise soundscapes, 100-day habit heatmaps, weight & BMI chart history, and unified JSON/CSV/TXT backups.",
    color: "from-cyan-500 to-blue-600",
    rows: [
      { label: "25:00 Deep Focus Pomodoro", meta: "+45 XP / session", done: true },
      { label: "Daily Water • 8 / 8 Glasses", meta: "Cloud Synced", done: true },
      { label: "Weight & BMI Trend Graph", meta: "Interactive SVG", done: false },
    ],
  },
];

export default function AuthExperience({
  isMobile,
  theme,
  setThemeId,
  onGoogleSignIn,
  onGuest,
}) {
  const [stage, setStage] = useState("landing"); // "landing" | "login"
  const [activeModId, setActiveModId] = useState("tasks");
  const [themeCat, setThemeCat] = useState("all");
  const [showThemeDrawer, setShowThemeDrawer] = useState(false);

  const isLight = theme.mode === "light";
  const activeMod = SHOWCASE_MODULES.find((m) => m.id === activeModId) || SHOWCASE_MODULES[0];
  const ActiveIcon = activeMod.icon;

  const filteredThemes = THEMES.filter((t) => {
    if (themeCat === "all") return true;
    if (themeCat === "dark" || themeCat === "light") return t.mode === themeCat;
    return t.category === themeCat;
  });

  const surfaceCls = isLight
    ? "bg-white/90 border-slate-200/90 text-slate-900 shadow-lg"
    : "bg-slate-900/75 border-white/15 text-white shadow-2xl backdrop-blur-2xl";
  const mutedCls = isLight ? "text-slate-600" : "text-slate-300";
  const subtleBtn = isLight
    ? "bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-800"
    : "bg-white/10 hover:bg-white/15 border-white/15 text-white";

  const themeDrawerRef = useDialogA11y(showThemeDrawer, () => setShowThemeDrawer(false));

  const themeDrawer = showThemeDrawer && (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={() => setShowThemeDrawer(false)}
    >
      <div
        ref={themeDrawerRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label="Choose theme"
        onClick={(e) => e.stopPropagation()}
        className={`w-full sm:max-w-xl max-h-[82dvh] rounded-t-3xl sm:rounded-3xl border p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:pb-5 overflow-y-auto shadow-2xl animate-page-in outline-none ${
          isLight ? "bg-white border-slate-200 text-slate-900" : "bg-slate-950 border-white/15 text-white"
        }`}
      >
        <div className="flex items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="text-base font-black flex items-center gap-2">
              <Palette className="w-4 h-4 text-cyan-500" />
              Choose From {THEMES.length} Live Themes
            </h3>
            <p className={`text-xs ${mutedCls}`}>Pick a theme now — it stays active across the entire app.</p>
          </div>
          <button
            type="button"
            onClick={() => setShowThemeDrawer(false)}
            className={`px-3 py-1.5 rounded-xl border text-xs font-extrabold ${subtleBtn}`}
          >
            Done
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5 mb-4">
          {THEME_CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setThemeCat(c.id)}
              className={`px-3 py-1 rounded-full text-xs font-extrabold border transition ${
                themeCat === c.id
                  ? `bg-gradient-to-r ${theme.btn} text-white border-transparent shadow`
                  : subtleBtn
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {filteredThemes.map((t) => {
            const active = t.id === theme.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setThemeId(t.id)}
                className={`p-2.5 rounded-2xl border text-left transition ${
                  active
                    ? "border-emerald-500 ring-2 ring-emerald-400/40"
                    : isLight
                    ? "border-slate-200 hover:border-slate-400"
                    : "border-white/10 hover:border-white/30"
                }`}
              >
                <div className={`h-10 rounded-xl bg-gradient-to-r ${t.swatch} mb-2 relative border border-white/15`}>
                  {active && (
                    <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </span>
                  )}
                </div>
                <div className="text-xs font-extrabold truncate">{t.name}</div>
                <div className="text-[10px] opacity-60 capitalize">{t.mode}</div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );

  // =========================================================================
  // STAGE 1: PRE-LOGIN WELCOME / LANDING PAGE (SEPARATE UI FOR MOBILE & LAPTOP)
  // =========================================================================
  if (stage === "landing") {
    if (isMobile) {
      return (
        <div
          style={{ colorScheme: isLight ? "light" : "dark" }}
          className={`h-[100dvh] w-full overflow-y-auto overscroll-contain flex flex-col bg-gradient-to-br ${theme.bg} ${isLight ? "text-slate-900" : "text-white"} relative`}
        >
          {themeDrawer}
          <div className="fixed inset-0 pointer-events-none">
            <div className="absolute inset-0" style={getPatternStyle("dots", isLight)} />
            <div className={`w-72 h-72 rounded-full blur-3xl absolute -top-20 -right-16 opacity-80 ${theme.orb1}`} />
            <div className={`w-64 h-64 rounded-full blur-3xl absolute bottom-10 -left-20 opacity-70 ${theme.orb2}`} />
          </div>

          {/* STICKY SAFE-AREA MOBILE TOP BAR — always visible at the top */}
          <header
            className={`sticky top-0 z-30 safe-top px-3.5 pb-2.5 border-b backdrop-blur-2xl flex items-center justify-between gap-2 ${
              isLight ? "bg-white/85 border-slate-200/80" : "bg-slate-950/75 border-white/10"
            }`}
          >
            <div className="flex items-center gap-2 min-w-0">
              <div className={`w-8 h-8 rounded-xl bg-gradient-to-br ${theme.btn} flex items-center justify-center shadow-md shrink-0`}>
                <Check className="w-4 h-4 text-white stroke-[3]" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-black tracking-tight leading-none truncate">To-Do Sync</div>
                <div className="text-[10px] font-semibold opacity-65 mt-0.5">Mobile Experience</div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setThemeId(isLight ? "midnight" : "cloud")}
                className={`p-2 rounded-xl border ${subtleBtn}`}
                aria-label="Toggle Light/Dark theme"
              >
                {isLight ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5 text-amber-300" />}
              </button>
              <button
                type="button"
                onClick={() => setShowThemeDrawer(true)}
                className={`px-2.5 py-1.5 rounded-xl border text-[11px] font-extrabold flex items-center gap-1 ${subtleBtn}`}
              >
                <Palette className="w-3.5 h-3.5 text-cyan-500" />
                {THEMES.length}
              </button>
              <button
                type="button"
                onClick={() => setStage("login")}
                className={`px-3 py-1.5 rounded-xl bg-gradient-to-r ${theme.btn} text-white text-xs font-extrabold shadow`}
              >
                Sign In
              </button>
            </div>
          </header>

          {/* MOBILE WELCOME CONTENT */}
          <main className="relative z-10 flex-1 px-3.5 py-3 space-y-3 pb-24">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-emerald-500/15 text-emerald-500 border border-emerald-500/25">
                <Smartphone className="w-3 h-3" /> Crafted for Mobile &amp; Laptop
              </div>
              <h1 className="text-2xl font-black tracking-tight leading-[1.12]">
                Organize tasks, train calisthenics &amp; track your Nepali Patro.
              </h1>
              <p className={`text-xs leading-snug ${mutedCls}`}>
                Offline mode, live Google cloud sync, 60-step calisthenics mastery, Pomodoro audio, and {THEMES.length} live themes.
              </p>
            </div>

            {/* Mobile Module Switcher Pills */}
            <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
              {SHOWCASE_MODULES.map((m) => {
                const Icon = m.icon;
                const active = m.id === activeModId;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setActiveModId(m.id)}
                    className={`px-2.5 py-1.5 rounded-xl border text-xs font-extrabold flex items-center gap-1.5 shrink-0 transition ${
                      active
                        ? `bg-gradient-to-r ${m.color} text-white border-transparent shadow-md`
                        : surfaceCls
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {m.tab}
                  </button>
                );
              })}
            </div>

            {/* Mobile Interactive Preview Card */}
            <div className={`rounded-2xl border p-3.5 space-y-2.5 ${surfaceCls}`}>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${activeMod.color} text-white flex items-center justify-center shadow`}>
                    <ActiveIcon className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-[10px] font-extrabold uppercase tracking-wider opacity-60">{activeMod.tag}</div>
                    <div className="text-sm font-black leading-tight">{activeMod.tab}</div>
                  </div>
                </div>
              </div>
              <p className={`text-xs leading-snug ${mutedCls}`}>{activeMod.desc}</p>
              <div className="space-y-1.5">
                {activeMod.rows.map((r) => (
                  <div
                    key={r.label}
                    className={`px-3 py-2 rounded-xl border flex items-center justify-between gap-2 text-xs font-semibold ${
                      isLight ? "bg-slate-50 border-slate-200" : "bg-black/25 border-white/10"
                    }`}
                  >
                    <span className="flex items-center gap-2 truncate">
                      <span
                        className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 ${
                          r.done ? "bg-emerald-500 text-white" : isLight ? "border-2 border-slate-300" : "border-2 border-white/25"
                        }`}
                      >
                        {r.done && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                      </span>
                      <span className="truncate">{r.label}</span>
                    </span>
                    <span className="text-[10px] font-bold opacity-60 shrink-0">{r.meta}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Theme Strip on Mobile Welcome */}
            <div className={`rounded-2xl border p-3 space-y-2 ${surfaceCls}`}>
              <div className="flex items-center justify-between">
                <span className="text-xs font-black">Live Theme: {theme.name}</span>
                <button
                  type="button"
                  onClick={() => setShowThemeDrawer(true)}
                  className="text-[11px] font-extrabold text-cyan-500"
                >
                  Browse all {THEMES.length} →
                </button>
              </div>
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
                {THEMES.slice(0, 12).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setThemeId(t.id)}
                    title={t.name}
                    className={`w-7 h-7 rounded-full bg-gradient-to-br ${t.swatch} shrink-0 border-2 transition ${
                      t.id === theme.id ? "border-emerald-400 scale-110 ring-2 ring-emerald-400/35" : "border-white/25 opacity-80"
                    }`}
                  />
                ))}
              </div>
            </div>
          </main>

          {/* PINNED BOTTOM MOBILE ACTION BAR */}
          <footer
            className={`fixed bottom-0 left-0 right-0 z-30 safe-bottom px-3.5 pt-2.5 border-t backdrop-blur-2xl flex items-center gap-2 ${
              isLight ? "bg-white/95 border-slate-200" : "bg-slate-950/90 border-white/10"
            }`}
          >
            <button
              type="button"
              onClick={onGuest}
              className={`px-4 py-2.5 rounded-2xl border text-xs font-extrabold shrink-0 ${subtleBtn}`}
            >
              Guest Mode
            </button>
            <button
              type="button"
              onClick={() => setStage("login")}
              className={`flex-1 py-2.5 px-4 rounded-2xl bg-gradient-to-r ${theme.btn} text-white text-sm font-black flex items-center justify-center gap-2 shadow-lg`}
            >
              Get Started <ArrowRight className="w-4 h-4" />
            </button>
          </footer>
        </div>
      );
    }

    // LAPTOP PRE-LOGIN WELCOME / LANDING PAGE
    return (
      <div className={`h-[100dvh] w-screen overflow-y-auto flex flex-col bg-gradient-to-br ${theme.bg} ${isLight ? "text-slate-900" : "text-white"} relative`}>
        {themeDrawer}
        <div className="fixed inset-0 pointer-events-none overflow-hidden">
          <div className="absolute inset-0" style={getPatternStyle("dots", isLight)} />
          <div className={`w-[36rem] h-[36rem] rounded-full blur-3xl absolute -top-40 -left-24 opacity-80 ${theme.orb1}`} />
          <div className={`w-[32rem] h-[32rem] rounded-full blur-3xl absolute -bottom-36 right-0 opacity-75 ${theme.orb2}`} />
        </div>

        {/* TOP NAVIGATION BAR */}
        <header
          className={`sticky top-0 z-30 px-8 xl:px-14 py-4 border-b backdrop-blur-xl flex items-center justify-between gap-4 ${
            isLight ? "bg-white/75 border-slate-200/80" : "bg-slate-950/55 border-white/10"
          }`}
        >
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-2xl bg-gradient-to-br ${theme.btn} flex items-center justify-center shadow-lg`}>
              <Check className="w-5 h-5 text-white stroke-[3]" />
            </div>
            <div>
              <div className="text-lg font-black tracking-tight leading-none">To-Do Sync Studio</div>
              <div className="text-[11px] font-semibold opacity-60 mt-0.5">Tasks • Calisthenics Master • AD/BS Patro • Focus</div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setThemeId(isLight ? "midnight" : "cloud")}
              className={`px-3 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition ${subtleBtn}`}
            >
              {isLight ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5 text-amber-300" />}
              {isLight ? "Dark" : "Light"}
            </button>
            <button
              type="button"
              onClick={() => setShowThemeDrawer(true)}
              className={`px-3.5 py-2 rounded-xl border text-xs font-extrabold flex items-center gap-1.5 transition ${subtleBtn}`}
            >
              <Palette className="w-3.5 h-3.5 text-cyan-500" />
              {THEMES.length} Themes
            </button>
            <button
              type="button"
              onClick={onGuest}
              className={`px-4 py-2 rounded-xl border text-xs font-extrabold transition ${subtleBtn}`}
            >
              Try Offline Guest
            </button>
            <button
              type="button"
              onClick={() => setStage("login")}
              className={`px-5 py-2 rounded-xl bg-gradient-to-r ${theme.btn} text-white text-xs font-black flex items-center gap-1.5 shadow-lg hover:opacity-95 transition`}
            >
              Sign In <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </header>

        {/* HERO + INTERACTIVE LAPTOP WORKBENCH PREVIEW */}
        <main className="relative z-10 flex-1 max-w-7xl w-full mx-auto px-8 xl:px-14 py-8 flex flex-col justify-between gap-8">
          <div className="grid grid-cols-12 gap-8 items-center my-auto">
            <div className="col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-extrabold border bg-emerald-500/15 border-emerald-400/30 text-emerald-500">
                <Laptop className="w-3.5 h-3.5" /> Dedicated Laptop Cockpit + Mobile App Experience
              </div>

              <h1 className="text-5xl xl:text-[54px] font-black tracking-[-0.03em] leading-[1.05]">
                Your daily command center, rebuilt for speed and focus.
              </h1>

              <p className={`text-base leading-relaxed max-w-xl ${mutedCls}`}>
                Manage synced tasks & snoozeable alarms, master calisthenics step by step from beginner to elite skills, switch English & Nepali Patro seamlessly, and customize from {THEMES.length} signature themes.
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setStage("login")}
                  className={`px-6 py-3.5 rounded-2xl bg-gradient-to-r ${theme.btn} text-white font-black text-sm flex items-center gap-2 shadow-xl hover:scale-[1.02] transition`}
                >
                  Open Login & Sync <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={onGuest}
                  className={`px-5 py-3.5 rounded-2xl border font-extrabold text-sm transition ${subtleBtn}`}
                >
                  Continue Offline as Guest
                </button>
              </div>

              <div className="grid grid-cols-4 gap-3 pt-2 max-w-xl">
                {[
                  { val: `${THEMES.length}`, lbl: "Live Themes" },
                  { val: "60", lbl: "Cali Skills" },
                  { val: "100+", lbl: "Editable Moves" },
                  { val: "AD•BS", lbl: "Patro 2034" },
                ].map((stat) => (
                  <div key={stat.lbl} className={`rounded-2xl border px-3 py-2.5 ${surfaceCls}`}>
                    <div className="text-lg font-black leading-none">{stat.val}</div>
                    <div className={`text-[11px] font-semibold mt-1 ${mutedCls}`}>{stat.lbl}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* RIGHT: INTERACTIVE MODULE SHOWCASE */}
            <div className="col-span-6 space-y-4">
              <div className="grid grid-cols-4 gap-2">
                {SHOWCASE_MODULES.map((m) => {
                  const Icon = m.icon;
                  const active = m.id === activeModId;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setActiveModId(m.id)}
                      className={`p-2.5 rounded-2xl border text-left transition ${
                        active
                          ? `bg-gradient-to-br ${m.color} text-white border-transparent shadow-lg`
                          : surfaceCls
                      }`}
                    >
                      <Icon className="w-4 h-4 mb-1.5" />
                      <div className="text-xs font-extrabold truncate">{m.tab}</div>
                    </button>
                  );
                })}
              </div>

              <div className={`rounded-3xl border p-6 space-y-4 ${surfaceCls}`}>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${activeMod.color} text-white flex items-center justify-center shadow-lg shrink-0`}>
                      <ActiveIcon className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="text-[11px] font-extrabold uppercase tracking-wider opacity-60">{activeMod.tag}</div>
                      <h2 className="text-xl font-black leading-tight mt-0.5">{activeMod.title}</h2>
                    </div>
                  </div>
                </div>

                <p className={`text-sm leading-relaxed ${mutedCls}`}>{activeMod.desc}</p>

                <div className="space-y-2.5 pt-1">
                  {activeMod.rows.map((row) => (
                    <div
                      key={row.label}
                      className={`px-4 py-3 rounded-2xl border flex items-center justify-between gap-3 text-sm font-semibold ${
                        isLight ? "bg-slate-50 border-slate-200" : "bg-black/25 border-white/10"
                      }`}
                    >
                      <span className="flex items-center gap-2.5 truncate">
                        <span
                          className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                            row.done ? "bg-emerald-500 text-white" : isLight ? "border-2 border-slate-300" : "border-2 border-white/25"
                          }`}
                        >
                          {row.done && <Check className="w-3 h-3 stroke-[3]" />}
                        </span>
                        <span className="truncate">{row.label}</span>
                      </span>
                      <span className={`text-xs font-bold shrink-0 ${mutedCls}`}>{row.meta}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* BOTTOM THEME GALLERY STRIP */}
          <div className={`rounded-3xl border px-5 py-3.5 flex items-center justify-between gap-4 ${surfaceCls}`}>
            <div className="flex items-center gap-2.5 shrink-0">
              <Palette className="w-4 h-4 text-cyan-500" />
              <span className="text-xs font-extrabold">Instant Theme Preview:</span>
              <span className="text-xs font-bold opacity-70">{theme.name}</span>
            </div>
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
              {THEMES.slice(0, 14).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setThemeId(t.id)}
                  title={t.name}
                  className={`w-7 h-7 rounded-full bg-gradient-to-br ${t.swatch} border-2 shrink-0 transition ${
                    t.id === theme.id
                      ? "border-emerald-400 scale-115 ring-2 ring-emerald-400/40"
                      : "border-white/25 opacity-75 hover:opacity-100 hover:scale-105"
                  }`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => setShowThemeDrawer(true)}
              className={`px-3 py-1.5 rounded-xl border text-xs font-extrabold shrink-0 ${subtleBtn}`}
            >
              All {THEMES.length} →
            </button>
          </div>
        </main>
      </div>
    );
  }

  // =========================================================================
  // STAGE 2: REDESIGNED LOGIN PAGE (SEPARATE UI FOR MOBILE & LAPTOP)
  // =========================================================================
  if (isMobile) {
    return (
      <div className={`h-[100dvh] w-full overflow-y-auto overscroll-contain flex flex-col justify-between bg-gradient-to-br ${theme.bg} ${isLight ? "text-slate-900" : "text-white"} relative`}>
        {themeDrawer}
        <div className="fixed inset-0 pointer-events-none">
          <div className="absolute inset-0" style={getPatternStyle("dots", isLight)} />
          <div className={`w-72 h-72 rounded-full blur-3xl absolute -top-20 -right-16 opacity-80 ${theme.orb1}`} />
        </div>

        {/* STICKY TOP BAR ON MOBILE LOGIN */}
        <header
          className={`sticky top-0 z-30 safe-top px-4 pb-3 border-b backdrop-blur-2xl flex items-center justify-between gap-2 ${
            isLight ? "bg-white/85 border-slate-200/80" : "bg-slate-950/75 border-white/10"
          }`}
        >
          <button
            type="button"
            onClick={() => setStage("landing")}
            className={`px-3 py-1.5 rounded-xl border text-xs font-extrabold flex items-center gap-1.5 ${subtleBtn}`}
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Welcome
          </button>
          <div className="text-xs font-black tracking-wide uppercase opacity-75">Account Access</div>
          <button
            type="button"
            onClick={() => setShowThemeDrawer(true)}
            className={`p-2 rounded-xl border ${subtleBtn}`}
            aria-label="Choose theme"
          >
            <Palette className="w-4 h-4 text-cyan-500" />
          </button>
        </header>

        <main className="relative z-10 flex-1 flex flex-col justify-center px-4 py-6 max-w-md w-full mx-auto space-y-5">
          <div className="text-center space-y-2">
            <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${theme.btn} flex items-center justify-center mx-auto shadow-xl`}>
              <Sparkles className="w-7 h-7 text-white" />
            </div>
            <h1 className="text-2xl font-black tracking-tight">Sign in to To-Do Sync</h1>
            <p className={`text-xs leading-relaxed ${mutedCls}`}>
              Sync tasks, calisthenics mastery, habits, notes & Patro events between your phone and laptop.
            </p>
          </div>

          <div className={`rounded-3xl border p-5 space-y-4 ${surfaceCls}`}>
            <button
              type="button"
              onClick={onGoogleSignIn}
              className="w-full py-3.5 px-4 rounded-2xl bg-white text-slate-900 font-extrabold text-sm flex items-center justify-center gap-3 shadow-xl border border-slate-200 active:scale-[0.98] transition"
            >
              <GoogleIcon />
              <span>Continue with Google</span>
            </button>

            <div className="flex items-center gap-3">
              <div className={`h-px flex-1 ${isLight ? "bg-slate-200" : "bg-white/10"}`} />
              <span className="text-[10px] font-extrabold uppercase tracking-wider opacity-45">or use locally</span>
              <div className={`h-px flex-1 ${isLight ? "bg-slate-200" : "bg-white/10"}`} />
            </div>

            <button
              type="button"
              onClick={onGuest}
              className={`w-full py-3 px-4 rounded-2xl border font-extrabold text-xs active:scale-[0.98] transition ${subtleBtn}`}
            >
              Continue as Offline Guest
            </button>

            <div className={`pt-3 border-t space-y-2 ${isLight ? "border-slate-200" : "border-white/10"}`}>
              <div className="flex items-center justify-between text-[11px] font-bold">
                <span className="opacity-70">Theme: {theme.name}</span>
                <button type="button" onClick={() => setShowThemeDrawer(true)} className="text-cyan-500 font-extrabold">
                  {THEMES.length} Themes →
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2 pt-1 text-center">
                {[
                  { icon: Wifi, label: "Cloud Sync" },
                  { icon: ShieldCheck, label: "Private XP" },
                  { icon: Zap, label: "Offline Ready" },
                ].map((b) => {
                  const BIcon = b.icon;
                  return (
                    <div
                      key={b.label}
                      className={`rounded-xl border py-2 px-1 text-[10px] font-bold flex flex-col items-center gap-1 ${
                        isLight ? "bg-slate-50 border-slate-200" : "bg-white/5 border-white/10"
                      }`}
                    >
                      <BIcon className="w-3.5 h-3.5 text-emerald-500" />
                      <span>{b.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // LAPTOP REDESIGNED LOGIN PAGE
  return (
    <div className={`h-[100dvh] w-screen overflow-y-auto flex flex-col bg-gradient-to-br ${theme.bg} ${isLight ? "text-slate-900" : "text-white"} relative`}>
      {themeDrawer}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute inset-0" style={getPatternStyle("grid", isLight)} />
        <div className={`w-[34rem] h-[34rem] rounded-full blur-3xl absolute -top-36 -left-24 opacity-80 ${theme.orb1}`} />
        <div className={`w-[30rem] h-[30rem] rounded-full blur-3xl absolute -bottom-28 right-10 opacity-75 ${theme.orb2}`} />
      </div>

      <header className="relative z-20 px-8 xl:px-14 py-5 flex items-center justify-between">
        <button
          type="button"
          onClick={() => setStage("landing")}
          className={`px-4 py-2 rounded-xl border text-xs font-extrabold flex items-center gap-2 transition ${subtleBtn}`}
        >
          <ArrowLeft className="w-4 h-4" /> Back to Welcome Page
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setThemeId(isLight ? "midnight" : "cloud")}
            className={`px-3.5 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 ${subtleBtn}`}
          >
            {isLight ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5 text-amber-300" />}
            {isLight ? "Dark Mode" : "Light Mode"}
          </button>
          <button
            type="button"
            onClick={() => setShowThemeDrawer(true)}
            className={`px-3.5 py-2 rounded-xl border text-xs font-extrabold flex items-center gap-1.5 ${subtleBtn}`}
          >
            <Palette className="w-3.5 h-3.5 text-cyan-500" />
            {THEMES.length} Themes
          </button>
        </div>
      </header>

      <main className="relative z-10 flex-1 max-w-5xl w-full mx-auto px-8 py-6 flex items-center justify-center">
        <div className={`w-full grid grid-cols-12 rounded-[32px] border overflow-hidden ${surfaceCls}`}>
          {/* Left studio summary */}
          <div className={`col-span-6 p-9 flex flex-col justify-between border-r ${isLight ? "bg-slate-50/80 border-slate-200" : "bg-black/25 border-white/10"}`}>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${theme.btn} flex items-center justify-center shadow-lg`}>
                  <Check className="w-6 h-6 text-white stroke-[3]" />
                </div>
                <div>
                  <div className="text-base font-black leading-none">To-Do Sync</div>
                  <div className="text-[11px] opacity-60 mt-1">Cross-Device Studio</div>
                </div>
              </div>

              <h1 className="text-3xl font-black tracking-tight leading-tight pt-2">
                Sign in once. Everything stays aligned everywhere.
              </h1>
              <p className={`text-sm leading-relaxed ${mutedCls}`}>
                Your tasks, shared lists, edited workouts, calisthenics progress, habits, water, notes & calendar events sync automatically.
              </p>
            </div>

            <div className="space-y-2.5 my-6">
              {[
                { icon: Wifi, title: "Instant Multi-Device Sync", sub: "Laptop cockpit + Android/mobile PWA stay live together." },
                { icon: Trophy, title: "Calisthenics XP & Privacy Control", sub: "Hide or show your profile on Friend XP Leaderboard anytime." },
                { icon: Bell, title: "Smart Alarms & Guest Migration", sub: "Import local guest tasks seamlessly when you sign in." },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className={`p-3 rounded-2xl border flex items-start gap-3 ${
                      isLight ? "bg-white border-slate-200" : "bg-white/5 border-white/10"
                    }`}
                  >
                    <div className={`w-8 h-8 rounded-xl bg-gradient-to-br ${theme.btn} text-white flex items-center justify-center shrink-0`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-extrabold">{item.title}</div>
                      <div className={`text-[11px] mt-0.5 ${mutedCls}`}>{item.sub}</div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-between text-xs font-bold opacity-70">
              <span>Active theme: {theme.name}</span>
              <span className="flex items-center gap-1 text-emerald-500">
                <Flame className="w-3.5 h-3.5" /> Zero ads
              </span>
            </div>
          </div>

          {/* Right sign-in panel */}
          <div className="col-span-6 p-9 flex flex-col justify-center">
            <div className="max-w-sm w-full mx-auto space-y-5">
              <div>
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-cyan-500">Welcome Back</div>
                <h2 className="text-2xl font-black tracking-tight mt-1">Choose how to continue</h2>
                <p className={`text-xs mt-1 ${mutedCls}`}>
                  Use Google for automatic cloud sync, or start offline right on this device.
                </p>
              </div>

              <button
                type="button"
                onClick={onGoogleSignIn}
                className="w-full py-4 px-5 rounded-2xl bg-white text-slate-900 font-extrabold text-sm flex items-center justify-center gap-3 shadow-xl hover:scale-[1.015] active:scale-[0.985] transition border border-slate-200"
              >
                <GoogleIcon />
                <span>Continue with Google</span>
              </button>

              <div className="flex items-center gap-3">
                <div className={`h-px flex-1 ${isLight ? "bg-slate-200" : "bg-white/10"}`} />
                <span className="text-[10px] font-extrabold uppercase tracking-widest opacity-45">or</span>
                <div className={`h-px flex-1 ${isLight ? "bg-slate-200" : "bg-white/10"}`} />
              </div>

              <button
                type="button"
                onClick={onGuest}
                className={`w-full py-3.5 px-5 rounded-2xl border font-extrabold text-sm transition hover:scale-[1.01] ${subtleBtn}`}
              >
                Continue as Guest (Offline Local)
              </button>

              <div className={`pt-4 border-t ${isLight ? "border-slate-200" : "border-white/10"}`}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider opacity-65">Quick Themes</span>
                  <button type="button" onClick={() => setShowThemeDrawer(true)} className="text-[11px] font-extrabold text-cyan-500 hover:underline">
                    View all {THEMES.length}
                  </button>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  {THEMES.slice(0, 8).map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setThemeId(t.id)}
                      title={t.name}
                      className={`w-6 h-6 rounded-full bg-gradient-to-br ${t.swatch} border-2 transition ${
                        t.id === theme.id ? "border-emerald-400 scale-115 ring-2 ring-emerald-400/35" : "border-white/25 opacity-75 hover:opacity-100"
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
