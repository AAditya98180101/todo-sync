import React from "react";
import { ArrowLeft, Edit3, Lock, Plus, RotateCcw, Search } from "lucide-react";
import ExerciseVisual from "../ExerciseVisual";
import {
  getExerciseRequiredLevel,
  isExerciseUnlocked,
} from "../../utils/levelUnlock";

export default function ExerciseLibraryView({
  animKeyframes,
  editExerciseModal,
  setPage,
  stats,
  updateStats,
  effectiveLibrary,
  openNewBuilder,
  libSearch,
  setLibSearch,
  STUDIO_CATEGORIES,
  libCategory,
  setLibCategory,
  filteredLibrary,
  userLevel,
  allUnlocked,
  isLight,
  cardBg,
  subText,
  subtleBtn,
  inputCls,
  setEditExTarget,
}) {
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
