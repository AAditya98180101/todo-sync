import React from "react";
import {
  ArrowLeft,
  Check,
  Clock,
  Copy,
  Edit3,
  Flame,
  Lock,
  LogOut,
  Play,
  RotateCcw,
  Share2,
  Trash2,
} from "lucide-react";
import ExerciseVisual from "../ExerciseVisual";
import {
  getDifficultyRequiredLevel,
  getProgramRequiredLevel,
  isDifficultyUnlocked,
  isProgramUnlocked,
} from "../../utils/levelUnlock";

export default function WorkoutDetailView({
  animKeyframes,
  bmiModal,
  editExerciseModal,
  activeWorkout,
  activeExercises,
  buildWorkoutQueue,
  totalRounds,
  effectiveDiffKey,
  DIFFICULTIES,
  getEffectiveWorkoutExercises,
  isPresetTiered,
  isMobilityOnly,
  isPresetCustomized,
  user,
  userLevel,
  allUnlocked,
  isLight,
  cardBg,
  subText,
  subtleBtn,
  diffLockMsg,
  setDiffLockMsg,
  setPage,
  openEditBuilder,
  resetPresetWorkout,
  copyShareCode,
  copiedCode,
  deleteCustomWorkout,
  updateStats,
  setEditExTarget,
  startWorkout,
}) {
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
