import React, { useState, useEffect, useMemo } from "react";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Edit3,
  Flame,
  Lock,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Trophy,
  AlertTriangle,
  CalendarDays,
  BookOpen,
  ShieldCheck,
  Target,
  Clock,
} from "lucide-react";
import ExerciseVisual from "./ExerciseVisual";
import {
  CALI_PRINCIPLES,
  CALI_PROGRAMS,
  CALI_SKILLS,
  CALI_TIERS,
  CALI_TRACKS,
} from "../data/calisthenicsGuide";
import { getSkillRequiredLevel, isSkillUnlocked } from "../utils/levelUnlock";

export default function CalisthenicsGuide({
  isLight = false,
  isMobile = false,
  masteredSkills = [],
  skillOverrides = {},
  userLevel = 1,
  allUnlocked = false,
  onToggleMastered,
  onAddSkillToStudio,
  onEditSkill,
  onResetSkillOverride,
  onBack,
}) {
  const [tab, setTab] = useState("roadmap"); // "roadmap" | "programs" | "principles"
  const [trackId, setTrackId] = useState("push");
  const [tierId, setTierId] = useState("all");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState("push-1");

  // Guided practice timer (Prep / Work / Rest)
  const [timerSkill, setTimerSkill] = useState(null);
  const [timerMode, setTimerMode] = useState("work"); // "prep" | "work" | "rest"
  const [timerSecs, setTimerSecs] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);

  useEffect(() => {
    if (!timerRunning || !timerSkill) return;
    const id = setInterval(() => {
      setTimerSecs((s) => {
        if (s <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [timerRunning, timerSkill]);

  const effectiveSkills = useMemo(
    () =>
      CALI_SKILLS.map((s) => {
        const ov = skillOverrides?.[s.id];
        if (!ov) return s;
        return {
          ...s,
          ...ov,
          goal: `${ov.sets || s.sets} × ${ov.value || s.value}${
            (ov.mode || s.mode) === "seconds" ? "s" : " reps"
          } (Custom Target)`,
        };
      }),
    [skillOverrides]
  );

  const masteredSet = useMemo(() => new Set(masteredSkills), [masteredSkills]);
  const totalMastered = effectiveSkills.filter((s) => masteredSet.has(s.id)).length;
  const overallPct = Math.round((totalMastered / effectiveSkills.length) * 100);

  const recommendedSkill = useMemo(
    () =>
      effectiveSkills.find(
        (s) => !masteredSet.has(s.id) && isSkillUnlocked(s, userLevel, masteredSet, allUnlocked)
      ) || effectiveSkills[0],
    [effectiveSkills, masteredSet, userLevel, allUnlocked]
  );

  const filteredSkills = useMemo(() => {
    const q = search.trim().toLowerCase();
    return effectiveSkills
      .filter((s) => {
        if (trackId !== "all" && s.track !== trackId) return false;
        if (tierId !== "all" && s.tier !== tierId) return false;
        if (!q) return true;
        return (
          s.name.toLowerCase().includes(q) ||
          s.muscles.toLowerCase().includes(q) ||
          s.goal.toLowerCase().includes(q) ||
          s.track.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => a.order - b.order);
  }, [effectiveSkills, trackId, tierId, search]);

  const selectedSkill =
    filteredSkills.find((s) => s.id === selectedId) ||
    effectiveSkills.find((s) => s.id === selectedId) ||
    filteredSkills[0] ||
    effectiveSkills[0];

  const cardBg = isLight
    ? "bg-white/95 border-slate-200 text-slate-900 shadow-sm"
    : "bg-slate-900/75 border-white/10 text-white backdrop-blur-md";
  const subText = isLight ? "text-slate-600" : "text-slate-300";
  const subtleBtn = isLight
    ? "bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-800"
    : "bg-white/10 hover:bg-white/20 border border-white/10 text-white";
  const inputCls = isLight
    ? "bg-white border-slate-300 text-slate-900 placeholder-slate-400"
    : "bg-white/10 border-white/15 text-white placeholder-slate-400";

  const startPractice = (skill, mode = "work") => {
    const secs = mode === "prep" ? 30 : mode === "rest" ? skill.rest : skill.mode === "seconds" ? skill.value : 30;
    setTimerSkill(skill);
    setTimerMode(mode);
    setTimerSecs(secs);
    setTimerRunning(true);
  };

  const renderSkillDetailBody = (skill) => {
    if (!skill) return null;
    const tier = CALI_TIERS.find((t) => t.id === skill.tier) || CALI_TIERS[0];
    const track = CALI_TRACKS.find((t) => t.id === skill.track) || CALI_TRACKS[0];
    const mastered = masteredSet.has(skill.id);
    const prereqObj = skill.prereq ? effectiveSkills.find((s) => s.id === skill.prereq) : null;
    const nextStepObj = effectiveSkills.find((s) => s.prereq === skill.id);
    const isOverridden = Boolean(skillOverrides?.[skill.id]);
    const reqLv = getSkillRequiredLevel(skill);
    const levelLocked = !allUnlocked && userLevel < reqLv;
    const prereqLocked = Boolean(!allUnlocked && prereqObj && !masteredSet.has(prereqObj.id));
    const isLocked = !mastered && (levelLocked || prereqLocked);

    return (
      <div className="space-y-4">
        {/* Header Summary */}
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            <ExerciseVisual pose={skill.pose} name={skill.name} category={skill.track} imageUrl={skill.imageUrl} size="md" active isLight={isLight} />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5 mb-1">
                <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${isLight ? tier.pillLight : tier.pillDark}`}>
                  {tier.label} • {tier.badge}
                </span>
                <span className="text-[10px] font-extrabold uppercase tracking-wider opacity-70">
                  {track.label} Step #{skill.order}
                </span>
                {isLocked && (
                  <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-500 flex items-center gap-1">
                    <Lock className="w-2.5 h-2.5" /> {levelLocked ? `Level ${reqLv}` : "Prereq"} Locked
                  </span>
                )}
                {isOverridden && (
                  <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-500">
                    Customized
                  </span>
                )}
              </div>
              <h3 className="text-lg sm:text-xl font-black leading-tight">{skill.name}</h3>
              <p className={`text-xs mt-0.5 font-semibold ${subText}`}>
                Target: <strong className="text-emerald-500">{skill.goal}</strong> • Rest {skill.rest}s • +{skill.xp} XP
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {onEditSkill && (
              <button
                type="button"
                onClick={() => onEditSkill(skill)}
                className={`px-3 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition ${subtleBtn}`}
              >
                <Edit3 className="w-3.5 h-3.5 text-cyan-500" /> Edit
              </button>
            )}
            {isOverridden && onResetSkillOverride && (
              <button
                type="button"
                onClick={() => onResetSkillOverride(skill.id)}
                className={`p-1.5 rounded-xl transition ${subtleBtn}`}
                title="Reset to default targets"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {isLocked && (
          <div className={`p-3 rounded-2xl border flex items-start gap-2.5 text-xs ${isLight ? "bg-amber-50 border-amber-300 text-amber-900" : "bg-amber-500/10 border-amber-500/30 text-amber-200"}`}>
            <Lock className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
            <div>
              <div className="font-black">
                {levelLocked
                  ? `Locked until Level ${reqLv} (You are Level ${userLevel})`
                  : `Prerequisite Required: Master "${prereqObj?.name}" first`}
              </div>
              <div className="opacity-80 mt-0.5">
                {levelLocked && prereqLocked
                  ? `Reach Level ${reqLv} and master ${prereqObj?.name} to unlock this skill.`
                  : "Complete earlier steps and earn XP to unlock this progression skill."}
              </div>
            </div>
          </div>
        )}

        {/* Prep + Tempo Chips */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
          <div className={`p-3 rounded-2xl border ${isLight ? "bg-amber-50/70 border-amber-200" : "bg-amber-500/10 border-amber-500/25"}`}>
            <div className="text-[10px] font-extrabold uppercase tracking-wider text-amber-500 mb-1 flex items-center gap-1">
              <Flame className="w-3 h-3" /> 60s Joint Prep
            </div>
            <p className={subText}>{skill.warmup}</p>
          </div>
          <div className={`p-3 rounded-2xl border ${isLight ? "bg-sky-50/70 border-sky-200" : "bg-sky-500/10 border-sky-500/25"}`}>
            <div className="text-[10px] font-extrabold uppercase tracking-wider text-sky-500 mb-1 flex items-center gap-1">
              <Clock className="w-3 h-3" /> Tempo & Muscles
            </div>
            <p className={subText}>
              <strong>{skill.tempo}</strong> • {skill.muscles}
            </p>
          </div>
        </div>

        {/* Numbered Step-by-Step Guide */}
        <div className={`p-3.5 rounded-2xl border space-y-2.5 ${isLight ? "bg-slate-50 border-slate-200" : "bg-white/5 border-white/10"}`}>
          <div className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-500">
            Step-by-Step Execution Guide
          </div>
          <div className="space-y-2">
            {(skill.steps || []).map((stepText, idx) => (
              <div key={stepText} className="flex items-start gap-2.5 text-xs">
                <span className="w-5 h-5 rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 text-white text-[10px] font-black flex items-center justify-center shrink-0 mt-0.5">
                  {idx + 1}
                </span>
                <span className={`leading-relaxed ${subText}`}>{stepText}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Common Mistakes & Unlock Standard */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
          <div className={`p-3 rounded-2xl border ${isLight ? "bg-rose-50/70 border-rose-200" : "bg-rose-500/10 border-rose-500/20"}`}>
            <div className="font-extrabold uppercase tracking-wider text-[10px] text-rose-500 mb-1.5 flex items-center gap-1">
              <AlertTriangle className="w-3 h-3" /> Avoid These Mistakes
            </div>
            <ul className={`space-y-1 ${subText}`}>
              {skill.mistakes.map((m) => (
                <li key={m}>• {m}</li>
              ))}
            </ul>
          </div>

          <div className={`p-3 rounded-2xl border ${isLight ? "bg-emerald-50/70 border-emerald-200" : "bg-emerald-500/10 border-emerald-500/25"}`}>
            <div className="font-extrabold uppercase tracking-wider text-[10px] text-emerald-500 mb-1.5 flex items-center gap-1">
              <Target className="w-3 h-3" /> Unlock Standard
            </div>
            <p className={subText}>{skill.unlockCriteria}</p>
            <p className="text-[11px] font-semibold mt-1.5 opacity-80">Coach Tip: {skill.tip}</p>
          </div>
        </div>

        {/* Prereq / Next Step Navigation */}
        {(prereqObj || nextStepObj) && (
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-1">
            {prereqObj ? (
              <button
                type="button"
                onClick={() => {
                  setTrackId(prereqObj.track);
                  setSelectedId(prereqObj.id);
                }}
                className={`px-3 py-1.5 rounded-xl font-bold flex items-center gap-1 ${subtleBtn}`}
              >
                ← Prev Step: {prereqObj.name}
              </button>
            ) : (
              <span />
            )}
            {nextStepObj && (
              <button
                type="button"
                onClick={() => {
                  setTrackId(nextStepObj.track);
                  setSelectedId(nextStepObj.id);
                }}
                className={`px-3 py-1.5 rounded-xl font-bold flex items-center gap-1 ${subtleBtn}`}
              >
                Next Step: {nextStepObj.name} <ChevronRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <button
            type="button"
            disabled={isLocked}
            onClick={() => !isLocked && onToggleMastered(skill)}
            className={`px-4 py-2.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 shadow transition ${
              isLocked
                ? "opacity-50 cursor-not-allowed " + subtleBtn
                : mastered
                ? subtleBtn
                : "bg-gradient-to-r from-emerald-500 to-teal-500 text-white hover:opacity-95"
            }`}
          >
            {isLocked ? <Lock className="w-4 h-4 text-amber-500" /> : <CheckCircle2 className="w-4 h-4" />}
            {isLocked
              ? levelLocked
                ? `Locked (Lv. ${reqLv})`
                : `Unlock via ${prereqObj?.name}`
              : mastered
              ? "Unmark Mastered"
              : `Mark Step Mastered (+${skill.xp} XP)`}
          </button>
          <button
            type="button"
            disabled={isLocked}
            onClick={() => !isLocked && startPractice(skill, "work")}
            className={`px-3.5 py-2.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition ${subtleBtn} ${
              isLocked ? "opacity-45 cursor-not-allowed" : ""
            }`}
          >
            <Play className="w-3.5 h-3.5 text-cyan-500" />
            {skill.mode === "seconds" ? `Practice ${skill.value}s Hold` : "Practice Timer (30s)"}
          </button>
          <button
            type="button"
            onClick={() => startPractice(skill, "rest")}
            className={`px-3.5 py-2.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition ${subtleBtn}`}
          >
            <Clock className="w-3.5 h-3.5 text-amber-500" />
            {skill.rest}s Rest
          </button>
          <button
            type="button"
            disabled={isLocked}
            onClick={() => !isLocked && onAddSkillToStudio(skill)}
            className={`px-3.5 py-2.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition ${subtleBtn} ${
              isLocked ? "opacity-45 cursor-not-allowed" : ""
            }`}
          >
            <Plus className="w-3.5 h-3.5 text-violet-500" /> Add to Studio
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="flex-1 h-full overflow-y-auto overscroll-contain px-3.5 md:px-6 py-2.5 md:py-4 pb-6 md:pb-28">
      <div className="max-w-7xl mx-auto space-y-3.5 md:space-y-5">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 md:gap-3">
          <button
            type="button"
            onClick={onBack}
            className={`flex items-center gap-1.5 px-3 py-1.5 md:px-3.5 md:py-2 rounded-xl text-xs font-extrabold transition ${subtleBtn}`}
          >
            <ArrowLeft className="w-4 h-4" /> <span className="hidden md:inline">Back to Exercise Hub</span><span className="md:hidden">Back</span>
          </button>

          <div className="flex items-center gap-1 md:gap-1.5 p-1 rounded-xl border bg-black/10 border-white/10">
            {[
              { id: "roadmap", label: "Step-by-Step Guide", shortLabel: "Guide", icon: Target },
              { id: "programs", label: "Weekly Splits", shortLabel: "Splits", icon: CalendarDays },
              { id: "principles", label: "Master Rules", shortLabel: "Rules", icon: BookOpen },
            ].map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`px-2.5 md:px-3 py-1.5 rounded-lg text-xs font-extrabold flex items-center gap-1.5 transition ${
                    tab === t.id
                      ? "bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow"
                      : isLight
                      ? "text-slate-700 hover:bg-white/70"
                      : "text-slate-200 hover:bg-white/10"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span className="hidden md:inline">{t.label}</span>
                  <span className="md:hidden">{t.shortLabel}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Hero Banner */}
        <div className="rounded-2xl md:rounded-3xl p-3.5 md:p-7 bg-gradient-to-r from-orange-500 via-rose-500 to-fuchsia-600 text-white shadow-xl">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 md:gap-4">
            <div className="max-w-2xl min-w-0">
              <div className="inline-flex items-center gap-1.5 px-2.5 md:px-3 py-0.5 md:py-1 rounded-full bg-black/25 text-[10px] md:text-[11px] font-extrabold uppercase tracking-wider mb-1.5 md:mb-2 whitespace-nowrap">
                <Trophy className="w-3 h-3 md:w-3.5 md:h-3.5 text-amber-300 shrink-0" /> Calisthenics • Beginner → Master
              </div>
              <h2 className="text-xl md:text-4xl font-black leading-tight">
                Step-by-Step Calisthenics Mastery
              </h2>
              <p className="hidden md:block text-xs sm:text-sm text-white/90 mt-1">
                {effectiveSkills.length} progressive skills across 6 tracks — from Wall Push-Ups &amp; Dead Hangs up to 90° HSPU, Hefesto, One-Arm Pull-Up, Manna, Front Lever &amp; Full Planche. Edit any skill target anytime.
              </p>
            </div>
            <div className="rounded-xl md:rounded-2xl bg-black/25 backdrop-blur-sm px-3.5 py-2.5 md:p-4 w-full md:w-auto md:min-w-[175px] flex md:block items-center justify-between gap-3 text-center">
              <div className="text-xl md:text-3xl font-black shrink-0">
                {totalMastered} / {effectiveSkills.length}
              </div>
              <div className="flex-1 md:flex-none min-w-0 text-right md:text-center">
                <div className="text-[11px] font-bold opacity-85">Skills Mastered ({overallPct}%)</div>
                <div className="w-full h-1.5 md:h-2 rounded-full bg-white/20 overflow-hidden mt-1 md:mt-2">
                  <div className="h-full bg-white transition-all duration-500" style={{ width: `${overallPct}%` }} />
                </div>
              </div>
            </div>
          </div>

          {recommendedSkill && !masteredSet.has(recommendedSkill.id) && (
            <div className="mt-2.5 pt-2.5 md:mt-4 md:pt-4 border-t border-white/20 flex items-center justify-between gap-2 md:gap-3">
              <div className="text-xs min-w-0 truncate">
                <span className="uppercase tracking-wider font-extrabold opacity-80">Next: </span>
                <strong className="text-xs md:text-sm">{recommendedSkill.name}</strong>
                <span className="hidden md:inline opacity-85"> • {recommendedSkill.goal}</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setTab("roadmap");
                  setTrackId(recommendedSkill.track);
                  setTierId("all");
                  setSelectedId(recommendedSkill.id);
                }}
                className="px-3 py-1.5 rounded-xl bg-white text-slate-900 text-xs font-extrabold flex items-center gap-1 shadow active:scale-95 transition shrink-0 whitespace-nowrap"
              >
                <Sparkles className="w-3.5 h-3.5" /> Step #{recommendedSkill.order}
              </button>
            </div>
          )}
        </div>

        {/* Active Practice Timer Strip */}
        {timerSkill && (
          <div className={`rounded-2xl border p-4 flex flex-wrap items-center justify-between gap-3 ${cardBg}`}>
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-11 h-11 rounded-xl bg-emerald-500/20 text-emerald-500 flex items-center justify-center font-black tabular-nums">
                {timerSecs}s
              </div>
              <div className="min-w-0">
                <div className="text-xs font-extrabold truncate">
                  {timerMode === "rest" ? "Rest Timer:" : timerSkill.mode === "seconds" ? "Hold Practice:" : "Set Timer:"}{" "}
                  {timerSkill.name}
                </div>
                <div className={`text-[11px] ${subText}`}>
                  {timerSecs === 0 ? "Time! Check your form & log your set." : timerSkill.goal}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setTimerRunning((r) => !r)}
                className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-extrabold flex items-center gap-1"
              >
                {timerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {timerRunning ? "Pause" : "Resume"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setTimerSecs(timerMode === "rest" ? timerSkill.rest : timerSkill.mode === "seconds" ? timerSkill.value : 30);
                  setTimerRunning(false);
                }}
                className={`p-1.5 rounded-xl ${subtleBtn}`}
                aria-label="Reset practice timer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setTimerRunning(false);
                  setTimerSkill(null);
                }}
                className={`px-2.5 py-1.5 rounded-xl text-xs font-bold ${subtleBtn}`}
              >
                Close
              </button>
            </div>
          </div>
        )}

        {tab === "programs" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {CALI_PROGRAMS.map((prog) => (
              <div key={prog.id} className={`rounded-3xl border p-4 md:p-5 flex flex-col gap-3 ${cardBg}`}>
                <div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border ${
                      isLight
                        ? "bg-emerald-100 text-emerald-800 border-emerald-300"
                        : "bg-emerald-500/20 text-emerald-300 border-emerald-500/30"
                    }`}
                  >
                    {prog.level}
                  </span>
                  <h3 className="text-base md:text-lg font-black mt-2">{prog.title}</h3>
                  <p className={`text-xs mt-1 ${subText}`}>
                    <strong>{prog.days}</strong> — {prog.goal}
                  </p>
                </div>

                <div className="space-y-2.5 md:space-y-3 flex-1">
                  {prog.schedule.map((blk) => (
                    <div
                      key={blk.day}
                      className={`p-3 rounded-2xl border ${
                        isLight ? "bg-slate-50 border-slate-200" : "bg-white/5 border-white/10"
                      }`}
                    >
                      <div className="text-xs font-extrabold mb-1.5">{blk.day}</div>
                      <ul className={`space-y-1 text-xs ${subText}`}>
                        {blk.items.map((item) => (
                          <li key={item} className="flex items-start gap-1.5">
                            <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>

                <p className={`text-[11px] italic pt-2 border-t ${isLight ? "border-slate-200 text-slate-600" : "border-white/10 text-slate-400"}`}>
                  Tip: {prog.note}
                </p>
              </div>
            ))}
          </div>
        )}

        {tab === "principles" && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
              {CALI_PRINCIPLES.map((p) => (
                <div key={p.title} className={`rounded-2xl md:rounded-3xl border p-4 md:p-5 space-y-1.5 md:space-y-2 ${cardBg}`}>
                  <div className="flex items-center gap-2 font-black text-sm md:text-base">
                    <ShieldCheck className="w-4 h-4 md:w-5 md:h-5 text-emerald-500 shrink-0" />
                    {p.title}
                  </div>
                  <p className={`text-xs md:text-sm leading-relaxed ${subText}`}>{p.body}</p>
                </div>
              ))}
            </div>

            <div className={`rounded-2xl md:rounded-3xl border p-4 md:p-5 space-y-3 ${cardBg}`}>
              <h3 className="text-sm md:text-base font-black flex items-center gap-2">
                <Flame className="w-4 h-4 md:w-5 md:h-5 text-orange-500" /> Golden Rules for Reaching Master Level
              </h3>
              <ul className={`grid grid-cols-1 sm:grid-cols-2 gap-2 md:gap-2.5 text-xs sm:text-sm ${subText}`}>
                {[
                  "Always start workouts with 5–8 min of wrist, shoulder, scapular & hip warm-ups.",
                  "Train explosive/skill holds (Handstand, Planche, Front Lever) first while fresh.",
                  "Use tempo control (e.g., 3s lower, 1s pause) before jumping to the next harder skill.",
                  "Train Push + Pull equally to keep shoulders healthy and balanced.",
                  "Record a 10-second side-angle video once a month to check straight body lines.",
                  "Take 1 deload week every 4–6 weeks (cut sets in half) so tendons catch up.",
                ].map((rule) => (
                  <li
                    key={rule}
                    className={`p-3 rounded-2xl border flex items-start gap-2 ${
                      isLight ? "bg-slate-50 border-slate-200" : "bg-white/5 border-white/10"
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span>{rule}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {tab === "roadmap" && (
          <>
            {/* Track Selector: horizontal scroll strip on mobile, 6-col grid on md+ */}
            <div className="flex overflow-x-auto no-scrollbar gap-2 pb-0.5 md:grid md:grid-cols-3 lg:grid-cols-6 md:gap-2.5 md:overflow-visible">
              {CALI_TRACKS.map((tr) => {
                const trSkills = effectiveSkills.filter((s) => s.track === tr.id);
                const done = trSkills.filter((s) => masteredSet.has(s.id)).length;
                const pct = Math.round((done / Math.max(1, trSkills.length)) * 100);
                const active = trackId === tr.id;
                return (
                  <button
                    key={tr.id}
                    type="button"
                    onClick={() => {
                      const nextTrack = active ? "all" : tr.id;
                      setTrackId(nextTrack);
                      const firstInTrack = effectiveSkills.find((s) => nextTrack === "all" || s.track === nextTrack);
                      if (firstInTrack) setSelectedId(firstInTrack.id);
                    }}
                    className={`min-w-[118px] shrink-0 md:min-w-0 p-2.5 md:p-3 rounded-2xl border text-left transition active:scale-95 ${
                      active
                        ? `bg-gradient-to-br ${tr.gradient} text-white border-transparent shadow-lg`
                        : cardBg
                    }`}
                  >
                    <div className="text-xs font-black truncate">{tr.label}</div>
                    <div className={`text-[10px] font-bold mt-0.5 ${active ? "text-white/90" : subText}`}>
                      {done}/{trSkills.length} • {pct}%
                    </div>
                    <div className={`w-full h-1.5 rounded-full overflow-hidden mt-1.5 md:mt-2 ${active ? "bg-black/25" : isLight ? "bg-slate-200" : "bg-white/10"}`}>
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${active ? "bg-white" : `bg-gradient-to-r ${tr.gradient}`}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Search & Tier Filters */}
            <div className="flex flex-col md:flex-row md:flex-wrap md:items-center justify-between gap-2 md:gap-2.5">
              <div className="relative flex-1 min-w-0 md:min-w-[200px]">
                <Search className="w-4 h-4 absolute left-3.5 top-2.5 opacity-50" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search calisthenics skills..."
                  className={`w-full pl-10 pr-4 py-2 rounded-xl border text-xs md:text-sm outline-none ${inputCls}`}
                />
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 md:flex-wrap md:overflow-visible">
                <button
                  type="button"
                  onClick={() => {
                    setTrackId("all");
                    setTierId("all");
                  }}
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-extrabold whitespace-nowrap shrink-0 transition ${
                    trackId === "all" && tierId === "all" ? "bg-emerald-600 text-white" : subtleBtn
                  }`}
                >
                  All ({effectiveSkills.length})
                </button>
                {CALI_TIERS.map((tier) => (
                  <button
                    key={tier.id}
                    type="button"
                    onClick={() => setTierId(tierId === tier.id ? "all" : tier.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-extrabold whitespace-nowrap shrink-0 transition ${
                      tierId === tier.id
                        ? `bg-gradient-to-r ${tier.color} text-white shadow`
                        : subtleBtn
                    }`}
                  >
                    {tier.label}
                  </button>
                ))}
              </div>
            </div>

            {/* SEPARATE DESKTOP SPLIT STEPPER vs MOBILE ACCORDION */}
            {isMobile ? (
              <div className="space-y-3">
                {filteredSkills.map((skill) => {
                  const tier = CALI_TIERS.find((t) => t.id === skill.tier) || CALI_TIERS[0];
                  const mastered = masteredSet.has(skill.id);
                  const prereqObj = skill.prereq ? effectiveSkills.find((s) => s.id === skill.prereq) : null;
                  const reqLv = getSkillRequiredLevel(skill);
                  const levelLocked = !allUnlocked && userLevel < reqLv;
                  const prereqLocked = Boolean(!allUnlocked && prereqObj && !masteredSet.has(prereqObj.id));
                  const locked = !mastered && (levelLocked || prereqLocked);
                  const expanded = selectedId === skill.id;

                  return (
                    <div
                      key={skill.id}
                      className={`rounded-3xl border overflow-hidden transition ${
                        mastered
                          ? isLight
                            ? "bg-emerald-50/80 border-emerald-300 text-slate-900"
                            : "bg-emerald-500/10 border-emerald-500/35 text-white"
                          : locked
                          ? `${cardBg} opacity-80`
                          : cardBg
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedId(expanded ? null : skill.id)}
                        className="w-full p-4 flex items-center gap-3 text-left"
                      >
                        <div
                          className={`w-8 h-8 rounded-full font-black text-xs flex items-center justify-center shrink-0 ${
                            mastered
                              ? "bg-emerald-500 text-white"
                              : locked
                              ? "bg-slate-600/80 text-white"
                              : `bg-gradient-to-br ${tier.color} text-white`
                          }`}
                        >
                          {mastered ? <Check className="w-4 h-4 stroke-[3]" /> : locked ? <Lock className="w-3.5 h-3.5" /> : skill.order}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5 mb-0.5">
                            <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${isLight ? tier.pillLight : tier.pillDark}`}>
                              {tier.label}
                            </span>
                            {locked && (
                              <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-500 flex items-center gap-0.5">
                                <Lock className="w-2.5 h-2.5" /> {levelLocked ? `Lv. ${reqLv}` : prereqObj?.name}
                              </span>
                            )}
                          </div>
                          <div className="font-black text-sm truncate">{skill.name}</div>
                          <div className={`text-[11px] truncate ${subText}`}>{skill.goal}</div>
                        </div>
                        {expanded ? <ChevronUp className="w-4 h-4 opacity-60 shrink-0" /> : <ChevronDown className="w-4 h-4 opacity-60 shrink-0" />}
                      </button>

                      {expanded && (
                        <div className={`px-4 pb-4 pt-3 border-t ${isLight ? "border-slate-200 bg-white/60" : "border-white/10 bg-black/20"}`}>
                          {renderSkillDetailBody(skill)}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="grid grid-cols-12 gap-5 items-start">
                {/* Left Column: Numbered Step-by-Step Progression Ladder */}
                <div className="col-span-5 space-y-2.5 max-h-[680px] overflow-y-auto pr-1">
                  {filteredSkills.map((skill) => {
                    const tier = CALI_TIERS.find((t) => t.id === skill.tier) || CALI_TIERS[0];
                    const track = CALI_TRACKS.find((t) => t.id === skill.track) || CALI_TRACKS[0];
                    const mastered = masteredSet.has(skill.id);
                    const prereqObj = skill.prereq ? effectiveSkills.find((s) => s.id === skill.prereq) : null;
                    const reqLv = getSkillRequiredLevel(skill);
                    const levelLocked = !allUnlocked && userLevel < reqLv;
                    const prereqLocked = Boolean(!allUnlocked && prereqObj && !masteredSet.has(prereqObj.id));
                    const locked = !mastered && (levelLocked || prereqLocked);
                    const active = selectedSkill?.id === skill.id;

                    return (
                      <button
                        key={skill.id}
                        type="button"
                        onClick={() => setSelectedId(skill.id)}
                        className={`w-full p-3.5 rounded-2xl border flex items-center gap-3 text-left transition ${
                          active
                            ? "border-emerald-500 ring-2 ring-emerald-400/35 shadow-lg " +
                              (isLight ? "bg-emerald-50/70" : "bg-emerald-500/15")
                            : mastered
                            ? isLight
                              ? "bg-emerald-50/50 border-emerald-200"
                              : "bg-emerald-500/10 border-emerald-500/25"
                            : locked
                            ? `${cardBg} opacity-80`
                            : cardBg
                        }`}
                      >
                        <div
                          className={`w-9 h-9 rounded-xl font-black text-xs flex items-center justify-center shrink-0 ${
                            mastered
                              ? "bg-emerald-500 text-white"
                              : locked
                              ? "bg-slate-600/80 text-white"
                              : `bg-gradient-to-br ${tier.color} text-white`
                          }`}
                        >
                          {mastered ? <Check className="w-4 h-4 stroke-[3]" /> : locked ? <Lock className="w-3.5 h-3.5" /> : `#${skill.order}`}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5 mb-0.5 flex-wrap">
                            <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${isLight ? tier.pillLight : tier.pillDark}`}>
                              {tier.label}
                            </span>
                            <span className="text-[10px] font-bold opacity-65">{track.label}</span>
                            {locked && (
                              <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-500 flex items-center gap-0.5">
                                <Lock className="w-2.5 h-2.5" /> {levelLocked ? `Lv. ${reqLv}` : "Prereq"}
                              </span>
                            )}
                          </div>
                          <div className="font-black text-sm truncate">{skill.name}</div>
                          <div className={`text-[11px] truncate ${subText}`}>{skill.goal} • +{skill.xp} XP</div>
                        </div>
                        <ChevronRight className={`w-4 h-4 shrink-0 ${active ? "text-emerald-500" : "opacity-40"}`} />
                      </button>
                    );
                  })}

                  {filteredSkills.length === 0 && (
                    <div className={`rounded-3xl border p-8 text-center text-sm ${cardBg} ${subText}`}>
                      No skills match your filter.
                    </div>
                  )}
                </div>

                {/* Right Column: Sticky Step-by-Step Coach Inspector */}
                <div className={`col-span-7 rounded-3xl border p-6 sticky top-4 ${cardBg}`}>
                  {selectedSkill ? (
                    renderSkillDetailBody(selectedSkill)
                  ) : (
                    <div className="py-12 text-center text-sm opacity-60">Select a step on the left to inspect.</div>
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
