import React, { useState } from "react";
import {
  Activity,
  Award,
  BookOpen,
  Check,
  ChevronRight,
  Cloud,
  Compass,
  Dumbbell,
  Edit3,
  Flame,
  HeartPulse,
  Lock,
  Play,
  Plus,
  Shield,
  Sparkles,
  Wind,
  Zap,
} from "lucide-react";
import ExerciseVisual from "./ExerciseVisual";
import {
  DISCIPLINE_CATEGORIES,
  FITNESS_DISCIPLINES,
} from "../data/fitnessDisciplines";
import {
  COVER_THEMES,
  DIFFICULTIES,
  EXERCISE_LIBRARY,
  PROGRAMS,
} from "../exerciseLibrary";
import {
  getDifficultyRequiredLevel,
  getProgramRequiredLevel,
  isDifficultyUnlocked,
  isProgramUnlocked,
} from "../utils/levelUnlock";

function DisciplineIcon({ name, className = "w-5 h-5" }) {
  switch (name) {
    case "flame":
      return <Flame className={className} />;
    case "dumbbell":
      return <Dumbbell className={className} />;
    case "zap":
      return <Zap className={className} />;
    case "shield":
      return <Shield className={className} />;
    case "heart":
      return <HeartPulse className={className} />;
    case "activity":
      return <Activity className={className} />;
    case "wind":
      return <Wind className={className} />;
    case "compass":
      return <Compass className={className} />;
    case "sparkles":
      return <Sparkles className={className} />;
    case "plus":
      return <Plus className={className} />;
    case "edit":
      return <Edit3 className={className} />;
    default:
      return <Dumbbell className={className} />;
  }
}

export default function FitnessHubView({
  isLight = false,
  cardBg = "",
  subText = "",
  subtleBtn = "",
  inputCls = "",
  stats,
  effectiveDiffKey,
  activeDiffCfg,
  levelInfo,
  userLevel,
  allUnlocked,
  streak,
  weekDays,
  completedThisWeek,
  bmiResult,
  cloudSynced,
  hubFilled,
  masteredCount,
  effectiveLibraryLength,
  customWorkouts,
  joinCode,
  setJoinCode,
  joinMsg,
  setJoinMsg,
  handleJoinCode,
  getEffectiveWorkoutExercises,
  updateStats,
  onOpenProgram,
  onOpenCalisthenics,
  onOpenLibrary,
  onOpenStudio,
  onOpenBmi,
  onOpenBreathwork,
}) {
  const [activeCat, setActiveCat] = useState("all");
  const [editingGoal, setEditingGoal] = useState(false);
  const [mobileSection, setMobileSection] = useState("disciplines"); // "disciplines" | "programs" | "custom"

  const ringRadius = 38;
  const ringCirc = 2 * Math.PI * ringRadius;
  const xpPct = Math.max(0, Math.min(100, Math.round(levelInfo.pct || 0)));
  const ringOffset = hubFilled ? ringCirc - (xpPct / 100) * ringCirc : ringCirc;

  const filteredDisciplines = FITNESS_DISCIPLINES.filter(
    (d) => activeCat === "all" || d.category === activeCat
  );

  const handleLaunchDiscipline = (d) => {
    if (d.action === "calisthenics") return onOpenCalisthenics();
    if (d.action === "library") return onOpenLibrary();
    if (d.action === "studio") return onOpenStudio();
    if (d.action === "breathwork") return onOpenBreathwork();
    if (d.action === "program" && d.programId) {
      return onOpenProgram(d.programId);
    }
  };

  const featuredCali = FITNESS_DISCIPLINES[0];

  return (
    <div className="max-w-7xl mx-auto space-y-3.5 md:space-y-6">
      {/* ================================================================
          1. RECREATED ATHLETIC COMMAND HERO (no secret-code banners!)
         ================================================================ */}
      <section className="ex-card-in relative overflow-hidden rounded-2xl md:rounded-[28px] p-3.5 md:p-7 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white border border-white/10 shadow-2xl">
        {/* Ambient neon glows */}
        <div className="pointer-events-none absolute -top-24 -right-16 w-72 h-72 rounded-full bg-cyan-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-12 w-72 h-72 rounded-full bg-fuchsia-500/20 blur-3xl" />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-3.5 md:gap-6 items-center">
          {/* Left: Orbital Level Gauge + Identity */}
          <div className="lg:col-span-7 flex flex-row items-center gap-3.5 md:gap-5">
            <div className="relative w-16 h-16 md:w-28 md:h-28 shrink-0 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 96 96">
                <circle cx="48" cy="48" r={ringRadius} stroke="rgba(255,255,255,0.14)" strokeWidth="7" fill="none" />
                <defs>
                  <linearGradient id="fitLevelGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#22d3ee" />
                    <stop offset="50%" stopColor="#818cf8" />
                    <stop offset="100%" stopColor="#f472b6" />
                  </linearGradient>
                </defs>
                <circle
                  cx="48"
                  cy="48"
                  r={ringRadius}
                  stroke="url(#fitLevelGrad)"
                  strokeWidth="7"
                  strokeLinecap="round"
                  fill="none"
                  strokeDasharray={ringCirc}
                  strokeDashoffset={ringOffset}
                  className="transition-all duration-1000 ease-out"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-[8px] md:text-[10px] font-extrabold uppercase tracking-wider text-cyan-300">Level</span>
                <span className="text-xl md:text-3xl font-black leading-none">{userLevel}</span>
              </div>
            </div>

            <div className="min-w-0 flex-1 space-y-1 md:space-y-2">
              <div className="flex flex-wrap items-center gap-1.5 md:gap-2">
                <span className="inline-flex items-center gap-1 px-2 md:px-2.5 py-0.5 rounded-full bg-white/10 border border-white/15 text-[9px] md:text-[10px] font-extrabold uppercase tracking-wider text-cyan-200">
                  <Award className="w-2.5 h-2.5 md:w-3 md:h-3 text-amber-300" /> {levelInfo.rank}
                </span>
                <span className="inline-flex items-center gap-1 px-2 md:px-2.5 py-0.5 rounded-full bg-orange-500/20 border border-orange-400/30 text-[9px] md:text-[10px] font-extrabold text-orange-300">
                  <Flame className="w-2.5 h-2.5 md:w-3 md:h-3" /> {streak}d Streak
                </span>
                {cloudSynced && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-[9px] md:text-[10px] font-bold text-emerald-300">
                    <Cloud className="w-2.5 h-2.5 md:w-3 md:h-3" /> Synced
                  </span>
                )}
              </div>

              <h2 className="text-lg md:text-3xl font-black tracking-tight leading-tight">
                Training Command
              </h2>

              <p className="text-[11px] md:text-sm text-slate-300 max-w-xl leading-snug">
                {levelInfo.currentXp}/{levelInfo.nextLevelXp} XP ({xpPct}%) • {stats.totalWorkouts || 0} {(stats.totalWorkouts || 0) === 1 ? "session" : "sessions"} • {masteredCount}/60 skills
              </p>

              <div className="flex flex-wrap items-center gap-1.5 md:gap-2 pt-0.5 md:pt-1">
                <button
                  type="button"
                  onClick={() => onOpenProgram("preset-full-body")}
                  className="px-3 py-1.5 md:px-4 md:py-2 rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 text-slate-950 font-black text-[11px] md:text-xs flex items-center gap-1.5 shadow-lg shadow-cyan-500/25 hover:scale-[1.02] active:scale-[0.98] transition whitespace-nowrap"
                >
                  <Play className="w-3 h-3 md:w-3.5 md:h-3.5 fill-current" /> Quick Start
                </button>
                <button
                  type="button"
                  onClick={onOpenCalisthenics}
                  className="px-2.5 py-1.5 md:px-4 md:py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white font-extrabold text-[11px] md:text-xs flex items-center gap-1.5 transition whitespace-nowrap"
                >
                  <BookOpen className="w-3 h-3 md:w-3.5 md:h-3.5 text-amber-300" /> Calisthenics
                </button>
                <button
                  type="button"
                  onClick={onOpenBreathwork}
                  className="px-2.5 py-1.5 md:px-3.5 md:py-2 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 text-cyan-200 font-bold text-[11px] md:text-xs flex items-center gap-1 transition whitespace-nowrap"
                >
                  <Wind className="w-3 h-3 md:w-3.5 md:h-3.5" /> Breathe
                </button>
              </div>
            </div>
          </div>

          {/* Right: Compact Weekly Strip + BMI Tile */}
          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5 md:gap-3">
            {/* Weekly Goal Strip */}
            <div className="rounded-xl md:rounded-2xl bg-white/[0.06] border border-white/10 p-2.5 md:p-3.5 backdrop-blur-md">
              <div className="flex items-center justify-between gap-2 mb-2 md:mb-2.5">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-300">
                  Weekly Rhythm • {completedThisWeek}/{stats.weeklyGoal || 4} Days
                </span>
                <button
                  type="button"
                  onClick={() => setEditingGoal((v) => !v)}
                  className="text-[10px] font-bold px-2 py-0.5 rounded-lg bg-white/10 hover:bg-white/20 transition"
                >
                  {editingGoal ? "Done" : "Goal"}
                </button>
              </div>
              {editingGoal ? (
                <div className="grid grid-cols-7 gap-1">
                  {[1, 2, 3, 4, 5, 6, 7].map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => {
                        updateStats((s) => ({ ...s, weeklyGoal: d }));
                        setEditingGoal(false);
                      }}
                      className={`py-1.5 rounded-lg text-xs font-black transition ${
                        stats.weeklyGoal === d ? "bg-emerald-500 text-slate-950" : "bg-white/10 hover:bg-white/20"
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-7 gap-1">
                  {weekDays.map((d) => {
                    const done = (stats.completedDates || []).includes(d.key);
                    return (
                      <div key={d.key} className="flex flex-col items-center gap-1">
                        <div
                          className={`w-7 h-7 rounded-xl flex items-center justify-center text-[10px] font-black border transition ${
                            done
                              ? "bg-emerald-400 border-emerald-300 text-slate-950 shadow shadow-emerald-400/30"
                              : d.isToday
                              ? "bg-cyan-400/25 border-cyan-300 text-cyan-200"
                              : "bg-white/5 border-white/10 text-slate-400"
                          }`}
                        >
                          {done ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : d.label[0]}
                        </div>
                        <span className="hidden md:block text-[9px] text-slate-400 font-bold">{d.label[0]}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* BMI + Quick Intensity Pill */}
            <div className="flex items-center gap-2 md:gap-2.5">
              <button
                type="button"
                onClick={onOpenBmi}
                className="flex-1 rounded-xl md:rounded-2xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 px-3 py-2 md:px-3.5 md:py-2.5 text-left flex items-center justify-between transition"
              >
                <div className="min-w-0">
                  <div className="text-[10px] font-extrabold uppercase tracking-wider text-cyan-300">
                    BMI {bmiResult?.isYouth ? "• Youth" : ""}
                  </div>
                  <div className="flex items-baseline gap-1.5 mt-0.5">
                    <span className="text-lg md:text-xl font-black text-white">{bmiResult ? bmiResult.bmi : "—"}</span>
                    <span className="text-[10px] text-slate-300 font-semibold truncate">
                      {bmiResult ? bmiResult.category : "Calculate"}
                    </span>
                  </div>
                </div>
                <Activity className="w-4 h-4 md:w-5 md:h-5 text-cyan-400 shrink-0" />
              </button>

              <button
                type="button"
                onClick={onOpenLibrary}
                className="rounded-xl md:rounded-2xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 px-3 py-2 md:px-3.5 md:py-2.5 text-left transition shrink-0"
              >
                <div className="text-[10px] font-extrabold uppercase tracking-wider text-amber-300">Library</div>
                <div className="text-lg md:text-xl font-black text-white mt-0.5">{effectiveLibraryLength}</div>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================
          2. DIFFICULTY & STUDIO CONTROLS
         ================================================================ */}
      <div className="flex flex-wrap items-center justify-between gap-2 md:gap-3">
        {/* Intensity Switcher */}
        <div
          className={`flex items-center gap-1 p-1 md:p-1.5 rounded-xl md:rounded-2xl border flex-1 md:flex-none md:w-auto ${
            isLight ? "bg-slate-200/80 border-slate-300" : "bg-black/30 border-white/10"
          }`}
        >
          {Object.entries(DIFFICULTIES).map(([key, cfg]) => {
            const unlocked = isDifficultyUnlocked(key, userLevel, allUnlocked);
            const reqLv = getDifficultyRequiredLevel(key);
            const isSelected = effectiveDiffKey === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => {
                  if (!unlocked) {
                    setJoinMsg(`Reach Level ${reqLv} to unlock ${cfg.label} mode.`);
                    setTimeout(() => setJoinMsg(""), 3000);
                    return;
                  }
                  updateStats((s) => ({ ...s, difficulty: key }));
                }}
                className={`flex-1 md:flex-none px-2.5 md:px-4 py-1.5 rounded-lg md:rounded-xl text-[11px] md:text-xs font-extrabold transition flex items-center justify-center gap-1 ${
                  isSelected
                    ? `bg-gradient-to-r ${cfg.color} text-white shadow`
                    : !unlocked
                    ? "opacity-50 cursor-not-allowed " + (isLight ? "text-slate-600" : "text-slate-400")
                    : isLight
                    ? "text-slate-700 hover:bg-white/70"
                    : "opacity-75 hover:opacity-100"
                }`}
              >
                {!unlocked && <Lock className="w-3 h-3 text-amber-500" />}
                {cfg.label}
                {!unlocked && <span className="text-[10px] opacity-80">Lv.{reqLv}</span>}
              </button>
            );
          })}
        </div>

        {/* Studio & Join Controls */}
        <div className="flex items-center gap-2 shrink-0 md:w-auto">
          <form onSubmit={handleJoinCode} className="hidden md:flex items-center gap-1.5">
            <input
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value)}
              placeholder="Routine code"
              className={`w-32 px-3 py-2 rounded-xl border text-xs outline-none ${inputCls}`}
            />
            <button type="submit" className={`px-3 py-2 rounded-xl text-xs font-bold transition ${subtleBtn}`}>
              Join
            </button>
          </form>
          <button
            type="button"
            onClick={onOpenStudio}
            className="px-3 md:px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-[11px] md:text-xs font-extrabold flex items-center gap-1 shadow-lg shadow-emerald-500/20 hover:opacity-95 active:scale-95 transition whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5 md:w-4 md:h-4" /> New Routine
          </button>
        </div>
      </div>

      {joinMsg && <div className={`text-xs font-bold ${isLight ? "text-cyan-700" : "text-cyan-300"}`}>{joinMsg}</div>}

      {/* MOBILE-ONLY SECTION TABS (reduces 4200px vertical stack into 3 focused tabs) */}
      <div
        className={`md:hidden flex items-center p-1 rounded-xl border text-xs font-extrabold ${
          isLight ? "bg-slate-200/80 border-slate-300" : "bg-black/25 border-white/10"
        }`}
      >
        {[
          { id: "disciplines", label: "Disciplines" },
          { id: "programs", label: `Programs (${PROGRAMS.length})` },
          { id: "custom", label: `Custom (${customWorkouts.length})` },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setMobileSection(tab.id)}
            className={`flex-1 py-1.5 px-2 rounded-lg transition truncate ${
              mobileSection === tab.id
                ? "bg-gradient-to-r from-cyan-500 to-indigo-500 text-white shadow-sm"
                : isLight
                ? "text-slate-700"
                : "text-slate-300"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ================================================================
          3. ALL TRAINING DISCIPLINES (CALISTHENICS, YOGA, HIIT, BREATHWORK...)
         ================================================================ */}
      <section className={`space-y-3 md:space-y-4 ${mobileSection === "disciplines" ? "block" : "hidden md:block"}`}>
        <div className="flex flex-wrap items-center justify-between gap-2 md:gap-3">
          <div>
            <h3 className="text-base md:text-xl font-black tracking-tight flex items-center gap-2">
              <Sparkles className="w-4 h-4 md:w-5 md:h-5 text-cyan-500" /> Training Disciplines
            </h3>
            <p className={`hidden md:block text-xs ${subText}`}>
              Calisthenics, Yoga &amp; Mobility, HIIT, Strength, Core, Breathwork &amp; Creator Tools
            </p>
          </div>

          <div className="relative max-w-full">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 pr-6 max-w-full">
              {DISCIPLINE_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCat(cat.id)}
                  className={`px-2.5 md:px-3 py-1 md:py-1.5 rounded-full text-[11px] md:text-xs font-extrabold whitespace-nowrap shrink-0 border transition ${
                    activeCat === cat.id
                      ? "bg-gradient-to-r from-cyan-500 to-indigo-500 text-white border-transparent shadow"
                      : subtleBtn
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
            <div
              className={`pointer-events-none absolute inset-y-0 right-0 w-8 md:hidden bg-gradient-to-l ${
                isLight ? "from-slate-50 to-transparent" : "from-slate-950/90 to-transparent"
              }`}
            />
          </div>
        </div>

        {/* Featured Spotlight: Calisthenics Master Track */}
        {activeCat === "all" && (
          <button
            type="button"
            onClick={() => handleLaunchDiscipline(featuredCali)}
            className="group w-full text-left relative overflow-hidden rounded-2xl md:rounded-3xl p-3.5 md:p-6 bg-gradient-to-r from-orange-500 via-rose-500 to-fuchsia-600 text-white shadow-xl hover:shadow-2xl hover:scale-[1.005] active:scale-[0.99] transition"
          >
            <div className="pointer-events-none absolute -top-12 -right-12 w-52 h-52 rounded-full bg-white/15 blur-2xl group-hover:scale-110 transition duration-500" />
            <div className="relative z-10 flex items-center justify-between gap-3 md:gap-4">
              <div className="flex items-center gap-3 md:gap-4 min-w-0">
                <div className="w-11 h-11 md:w-14 md:h-14 rounded-xl md:rounded-2xl bg-black/25 backdrop-blur flex items-center justify-center shrink-0">
                  <Flame className="w-5 h-5 md:w-7 md:h-7 text-amber-200" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-[9px] md:text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-black/25">
                      Featured Track
                    </span>
                    <span className="text-[10px] font-bold text-white/90">{masteredCount}/60 mastered</span>
                  </div>
                  <div className="text-base md:text-2xl font-black leading-tight truncate">
                    Calisthenics: Beginner → Master
                  </div>
                  <div className="hidden md:block text-xs text-white/90 mt-0.5">
                    Step-by-step roadmap: Push-ups, Pull-ups, Pistol Squats, Front Lever, 90° HSPU, Manna &amp; Planche
                  </div>
                </div>
              </div>
              <span className="px-2.5 py-2 md:px-4 md:py-2.5 rounded-xl bg-white text-slate-900 text-[11px] md:text-xs font-black flex items-center gap-1 shadow-lg group-hover:translate-x-0.5 transition shrink-0">
                <span className="hidden md:inline">Open Roadmap</span>
                <span className="md:hidden">Open</span>
                <ChevronRight className="w-3.5 h-3.5 md:w-4 md:h-4" />
              </span>
            </div>
          </button>
        )}

        {/* Discipline Bento Grid (2-col compact on mobile, unchanged on md:) */}
        <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2.5 md:gap-3.5">
          {filteredDisciplines
            .filter((d) => !(activeCat === "all" && d.featured))
            .map((disc, idx) => {
              const reqLv = disc.programId ? getProgramRequiredLevel(disc.programId) : 1;
              const unlocked = disc.programId
                ? isProgramUnlocked({ id: disc.programId }, userLevel, allUnlocked)
                : true;

              return (
                <button
                  key={disc.id}
                  type="button"
                  style={{ animationDelay: `${Math.min(idx * 35, 240)}ms` }}
                  onClick={() => handleLaunchDiscipline(disc)}
                  className={`ex-card-in group text-left rounded-2xl md:rounded-3xl border p-3 md:p-4 flex flex-col justify-between gap-2 md:gap-3 transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98] shadow-md ${cardBg} ${
                    !unlocked ? "opacity-80" : ""
                  }`}
                >
                  <div className="flex items-start justify-between gap-1.5 md:gap-2">
                    <div
                      className={`w-9 h-9 md:w-11 md:h-11 rounded-xl md:rounded-2xl bg-gradient-to-br ${disc.accent} text-white flex items-center justify-center shadow-lg ${disc.glow} shrink-0 group-hover:scale-105 transition`}
                    >
                      <DisciplineIcon name={disc.icon} className="w-4 h-4 md:w-5 md:h-5" />
                    </div>
                    <div className="flex items-center gap-1 min-w-0">
                      {!unlocked && (
                        <span className="text-[9px] md:text-[10px] font-black px-1.5 md:px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-500 flex items-center gap-0.5 shrink-0">
                          <Lock className="w-2.5 h-2.5" /> Lv.{reqLv}
                        </span>
                      )}
                      <span
                        className={`hidden md:inline-block text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                          isLight ? "bg-slate-100 border-slate-200 text-slate-600" : "bg-white/5 border-white/10 text-slate-300"
                        }`}
                      >
                        {disc.badge}
                      </span>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-black text-xs md:text-base leading-snug line-clamp-1">{disc.title}</h4>
                    <p className={`text-[11px] md:text-xs mt-0.5 md:mt-1 line-clamp-1 md:line-clamp-2 leading-relaxed ${subText}`}>{disc.subtitle}</p>
                  </div>

                  <div className="flex items-center justify-between pt-1.5 md:pt-2 border-t border-white/10 text-[10px] md:text-[11px] font-bold">
                    <span className={`truncate ${unlocked ? "text-emerald-500" : "text-amber-500"}`}>
                      {unlocked ? `${disc.meta} • ${disc.duration}` : `Unlocks Lv.${reqLv}`}
                    </span>
                    {unlocked ? (
                      <ChevronRight className="w-3.5 h-3.5 md:w-4 md:h-4 opacity-50 group-hover:translate-x-1 transition shrink-0" />
                    ) : (
                      <Lock className="w-3 h-3 md:w-3.5 md:h-3.5 text-amber-500 shrink-0" />
                    )}
                  </div>
                </button>
              );
            })}
        </div>
      </section>

      {/* ================================================================
          4. QUICK-START PROGRAMS ({activeDiffCfg.label})
         ================================================================ */}
      <section className={`space-y-3 ${mobileSection === "programs" ? "block" : "hidden md:block"}`}>
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs md:text-sm font-black uppercase tracking-wider opacity-80">
            All Programs ({activeDiffCfg.label} Mode)
          </h3>
          <span className={`text-[11px] md:text-xs font-semibold ${subText}`}>{activeDiffCfg.desc}</span>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 md:gap-3">
          {PROGRAMS.map((prog) => {
            const count = getEffectiveWorkoutExercises(prog, effectiveDiffKey).length;
            const customized = Array.isArray(stats.programOverrides?.[`${prog.id}:${effectiveDiffKey}`]);
            const unlocked = isProgramUnlocked(prog, userLevel, allUnlocked);
            const reqLv = getProgramRequiredLevel(prog.id);
            return (
              <button
                key={prog.id}
                type="button"
                onClick={() => onOpenProgram(prog.id)}
                className={`group text-left rounded-2xl overflow-hidden border active:scale-[0.97] hover:scale-[1.01] transition flex flex-col shadow-sm ${cardBg} ${
                  !unlocked ? "opacity-80" : ""
                }`}
              >
                <div className={`relative h-20 p-3 bg-gradient-to-br ${prog.gradient} flex items-center justify-between gap-2 text-white overflow-hidden`}>
                  <div className="min-w-0 relative z-10">
                    <div className="flex items-center gap-1 flex-wrap">
                      <span className="text-[9px] font-bold uppercase tracking-wider bg-black/25 px-2 py-0.5 rounded-full">
                        {prog.tieredExercises ? activeDiffCfg.label : "Mobility"}{customized ? " • Edited" : ""}
                      </span>
                      {!unlocked && (
                        <span className="text-[9px] font-black uppercase bg-black/55 text-amber-300 px-1.5 py-0.5 rounded-full flex items-center gap-0.5">
                          <Lock className="w-2.5 h-2.5" /> Lv.{reqLv}
                        </span>
                      )}
                    </div>
                    <div className="text-sm md:text-base font-black leading-tight mt-1 line-clamp-1">{prog.name}</div>
                  </div>
                  <ExerciseVisual pose={prog.pose} size="xs" floatIdle />
                </div>
                <div className="px-3 py-2.5 flex items-center justify-between text-xs font-extrabold">
                  <span className={unlocked ? "text-emerald-500" : "text-amber-500"}>
                    {unlocked ? `${count} moves` : `Locked • Lv.${reqLv}`}
                  </span>
                  {unlocked ? (
                    <ChevronRight className="w-4 h-4 opacity-50 group-hover:translate-x-0.5 transition" />
                  ) : (
                    <Lock className="w-3.5 h-3.5 text-amber-500" />
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* ================================================================
          5. CUSTOM & SHARED WORKOUTS
         ================================================================ */}
      <section className={`space-y-3 ${mobileSection === "custom" ? "block" : "hidden md:block"}`}>
        <form onSubmit={handleJoinCode} className="md:hidden flex items-center gap-2">
          <input
            value={joinCode}
            onChange={(e) => setJoinCode(e.target.value)}
            placeholder="Join routine code (6 chars)..."
            className={`flex-1 min-w-0 px-3 py-2 rounded-xl border text-xs outline-none ${inputCls}`}
          />
          <button type="submit" className={`px-3.5 py-2 rounded-xl text-xs font-bold shrink-0 transition ${subtleBtn}`}>
            Join
          </button>
        </form>

        <h3 className="text-xs md:text-sm font-black uppercase tracking-wider opacity-80">
          My Custom &amp; Shared Workouts
        </h3>
        {customWorkouts.length === 0 ? (
          <div className={`rounded-2xl md:rounded-3xl border p-5 md:p-6 text-center ${cardBg}`}>
            <p className={`text-xs md:text-sm ${subText} mb-3`}>
              Mix moves from {EXERCISE_LIBRARY.length}+ exercises, Calisthenics, Yoga &amp; HIIT into custom shareable routines.
            </p>
            <button
              type="button"
              onClick={onOpenStudio}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-xs font-extrabold inline-flex items-center gap-1.5 shadow"
            >
              <Plus className="w-4 h-4" /> Open Workout Studio
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 md:gap-3">
            {customWorkouts.map((w) => (
              <button
                key={w.id}
                type="button"
                onClick={() => onOpenProgram(w.id)}
                className={`group text-left rounded-2xl overflow-hidden border active:scale-[0.97] hover:scale-[1.01] transition flex flex-col ${cardBg}`}
              >
                <div className={`h-20 p-3 bg-gradient-to-r ${w.gradient || COVER_THEMES[0].cls} flex items-center justify-between gap-1.5 text-white`}>
                  <div className="min-w-0">
                    <span className="text-[9px] font-bold uppercase tracking-wider bg-black/25 px-2 py-0.5 rounded-full">
                      {w.tag || "Custom"}
                    </span>
                    <div className="text-sm md:text-base font-black truncate mt-1">{w.name}</div>
                  </div>
                  <ExerciseVisual pose={w.pose || "jumping_jacks"} size="xs" floatIdle />
                </div>
                <div className="px-3 py-2.5 flex items-center justify-between text-xs font-bold">
                  <span className={subText}>{w.exercises?.length || 0} moves</span>
                  {w.shareCode && (
                    <span className={`text-[10px] font-bold truncate ${isLight ? "text-cyan-700" : "text-cyan-400"}`}>
                      {w.shareCode}
                    </span>
                  )}
                </div>
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
