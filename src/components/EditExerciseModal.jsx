import React, { useState, useEffect } from "react";
import { Check, Pause, Play, RotateCcw, Upload, X } from "lucide-react";
import ExerciseVisual from "./ExerciseVisual";
import GlassSelect from "./GlassSelect";
import { POSE_OPTIONS, STUDIO_CATEGORIES } from "../exerciseLibrary";
import { compressImageFile } from "../utils/image";
import { useDialogA11y } from "../utils/useDialogA11y";

export default function EditExerciseModal({
  open,
  exercise,
  isOverridden = false,
  isLight = false,
  onClose,
  onSave,
  onResetDefault,
}) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Full Body");
  const [difficulty, setDifficulty] = useState("medium");
  const [mode, setMode] = useState("reps");
  const [value, setValue] = useState(12);
  const [sets, setSets] = useState(3);
  const [rest, setRest] = useState(20);
  const [lowImpact, setLowImpact] = useState(true);
  const [pose, setPose] = useState("jumping_jacks");
  const [tip, setTip] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [uploadError, setUploadError] = useState("");
  const [previewPlaying, setPreviewPlaying] = useState(true);
  const [previewRate, setPreviewRate] = useState(1);

  useEffect(() => {
    if (!open || !exercise) return;
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      setName(exercise.name || "");
      setCategory(exercise.category || exercise.muscle || "Full Body");
      setDifficulty(exercise.difficulty || "medium");
      setMode(exercise.mode === "seconds" ? "seconds" : "reps");
      setValue(Math.max(1, Number(exercise.value) || 12));
      setSets(Math.max(1, Number(exercise.sets) || 3));
      setRest(Math.max(5, Number(exercise.rest) || 20));
      setLowImpact(Boolean(exercise.lowImpact));
      setPose(exercise.pose || "jumping_jacks");
      setTip(exercise.tip || "");
      setImageUrl(exercise.imageUrl || "");
      setUploadError("");
      setPreviewPlaying(true);
      setPreviewRate(1);
    });
    return () => {
      active = false;
    };
  }, [open, exercise]);

  const dialogRef = useDialogA11y(open, onClose);

  if (!open || !exercise) return null;

  const inputCls = isLight
    ? "bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400"
    : "bg-white/10 border-white/15 text-white placeholder-slate-400";
  const subtleBtn = isLight
    ? "bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-800"
    : "bg-white/10 hover:bg-white/20 border-white/10 text-white";

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError("");
    try {
      const compressed = await compressImageFile(file);
      setImageUrl(compressed);
    } catch (err) {
      setUploadError(err?.message || "Could not process image.");
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSave({
      ...exercise,
      name: name.trim(),
      category,
      muscle: category,
      difficulty,
      mode,
      value: Math.max(1, Number(value) || 10),
      sets: Math.max(1, Number(sets) || 1),
      rest: Math.max(5, Number(rest) || 10),
      lowImpact,
      pose,
      tip: tip.trim() || "Keep steady breathing and controlled form.",
      imageUrl: imageUrl.trim(),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 animate-modal-backdrop"
      onClick={onClose}
    >
      <form
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label="Edit Exercise"
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className={`w-full sm:max-w-lg max-h-[90dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl border p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:p-6 space-y-4 shadow-2xl animate-modal-spring outline-none ${
          isLight ? "bg-white border-slate-200 text-slate-900" : "bg-slate-950 border-white/15 text-white"
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <ExerciseVisual
              pose={pose}
              name={name}
              category={category}
              imageUrl={imageUrl}
              size="sm"
              isPlaying={previewPlaying}
              playbackRate={previewRate}
              isLight={isLight}
            />
            <div className="min-w-0">
              <div className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-500">
                Edit Exercise
              </div>
              <h3 className="text-base font-black truncate">{exercise.name}</h3>
              <div className="flex items-center gap-1.5 mt-1">
                <button
                  type="button"
                  onClick={() => setPreviewPlaying((p) => !p)}
                  aria-label={previewPlaying ? "Pause animation preview" : "Play animation preview"}
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg border text-[10px] font-extrabold active:scale-[0.98] ${subtleBtn}`}
                >
                  {previewPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                  {previewPlaying ? "Pause" : "Play"}
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewRate((r) => (r === 1 ? 0.5 : 1))}
                  aria-label={`Set playback speed to ${previewRate === 1 ? "0.5x" : "1x"}`}
                  className={`inline-flex items-center px-2 py-0.5 rounded-lg border text-[10px] font-extrabold tabular-nums active:scale-[0.98] ${
                    previewRate === 0.5
                      ? "bg-cyan-500/20 border-cyan-400/40 text-cyan-300"
                      : subtleBtn
                  }`}
                >
                  {previewRate === 0.5 ? "0.5×" : "1×"}
                </button>
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close edit exercise modal"
            className={`p-1.5 rounded-xl border active:scale-[0.98] ${subtleBtn}`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-3">
          <div>
            <label className="text-[11px] font-bold opacity-70 block mb-1">Exercise Name</label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={`w-full px-3.5 py-2.5 rounded-xl border text-sm font-semibold outline-none ${inputCls}`}
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="min-w-0">
              <label className="text-[11px] font-bold opacity-70 block mb-1">Category</label>
              <GlassSelect
                value={category}
                onChange={(val) => setCategory(String(val))}
                ariaLabel="Exercise category"
                isLight={isLight}
                accent="emerald"
                fullWidth
                options={STUDIO_CATEGORIES.filter((c) => c !== "All").map((c) => ({
                  value: c,
                  label: c,
                }))}
                buttonClassName={`w-full px-3 py-2 rounded-xl border text-xs font-bold outline-none ${inputCls}`}
              />
            </div>
            <div className="min-w-0">
              <label className="text-[11px] font-bold opacity-70 block mb-1">Difficulty</label>
              <GlassSelect
                value={difficulty}
                onChange={(val) => setDifficulty(String(val))}
                ariaLabel="Exercise difficulty"
                isLight={isLight}
                accent="emerald"
                align="right"
                fullWidth
                options={["easy", "medium", "hard"].map((d) => ({
                  value: d,
                  label: d.charAt(0).toUpperCase() + d.slice(1),
                }))}
                buttonClassName={`w-full px-3 py-2 rounded-xl border text-xs font-bold outline-none ${inputCls}`}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="min-w-0">
              <label className="text-[11px] font-bold opacity-70 block mb-1">Mode</label>
              <GlassSelect
                value={mode}
                onChange={(val) => setMode(String(val))}
                ariaLabel="Exercise mode"
                isLight={isLight}
                accent="emerald"
                fullWidth
                options={[
                  { value: "reps", label: "Reps" },
                  { value: "seconds", label: "Seconds" },
                ]}
                buttonClassName={`w-full px-3 py-2 rounded-xl border text-xs font-bold outline-none ${inputCls}`}
              />
            </div>
            <div>
              <label className="text-[11px] font-bold opacity-70 block mb-1">
                {mode === "seconds" ? "Seconds" : "Reps"}
              </label>
              <input
                type="number"
                min="1"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                className={`w-full px-3 py-2 rounded-xl border text-xs font-bold outline-none ${inputCls}`}
              />
            </div>
            <div>
              <label className="text-[11px] font-bold opacity-70 block mb-1">Sets</label>
              <input
                type="number"
                min="1"
                value={sets}
                onChange={(e) => setSets(e.target.value)}
                className={`w-full px-3 py-2 rounded-xl border text-xs font-bold outline-none ${inputCls}`}
              />
            </div>
            <div>
              <label className="text-[11px] font-bold opacity-70 block mb-1">Rest (sec)</label>
              <input
                type="number"
                min="5"
                value={rest}
                onChange={(e) => setRest(e.target.value)}
                className={`w-full px-3 py-2 rounded-xl border text-xs font-bold outline-none ${inputCls}`}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div className="min-w-0">
              <label className="text-[11px] font-bold opacity-70 block mb-1">Animation Pose</label>
              <GlassSelect
                value={pose}
                onChange={(val) => setPose(String(val))}
                ariaLabel="Animation pose"
                isLight={isLight}
                accent="emerald"
                placement="top"
                fullWidth
                options={POSE_OPTIONS.map((p) => ({ value: p.id, label: p.label }))}
                buttonClassName={`w-full px-3 py-2 rounded-xl border text-xs font-bold outline-none ${inputCls}`}
              />
            </div>
            <div className="flex flex-col justify-end">
              <label className="flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-bold cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={lowImpact}
                  onChange={(e) => setLowImpact(e.target.checked)}
                  className="accent-emerald-500"
                />
                <span>Low-Impact Friendly</span>
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <label
              className={`flex items-center justify-center gap-2 px-3 py-2 rounded-xl border border-dashed text-xs font-bold cursor-pointer ${subtleBtn}`}
            >
              <Upload className="w-3.5 h-3.5 text-cyan-500" />
              {imageUrl ? "Replace Photo ✓" : "Upload Photo"}
              <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
            </label>
            <input
              value={imageUrl.startsWith("data:") ? "" : imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="Or image / GIF URL"
              className={`px-3 py-2 rounded-xl border text-xs outline-none ${inputCls}`}
            />
          </div>
          {imageUrl && (
            <button
              type="button"
              onClick={() => setImageUrl("")}
              className="text-[11px] font-bold text-rose-500 hover:underline"
            >
              Remove custom image
            </button>
          )}
          {uploadError && <div className="text-xs text-rose-500 font-semibold">{uploadError}</div>}

          <div>
            <label className="text-[11px] font-bold opacity-70 block mb-1">Form Tip / Coaching Cue</label>
            <textarea
              rows={2}
              value={tip}
              onChange={(e) => setTip(e.target.value)}
              placeholder="Add breathing, tempo, or alignment cues..."
              className={`w-full px-3.5 py-2 rounded-xl border text-xs outline-none resize-none ${inputCls}`}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-2">
          {isOverridden && onResetDefault && (
            <button
              type="button"
              onClick={() => {
                onResetDefault(exercise);
                onClose?.();
              }}
              className={`px-3.5 py-2.5 rounded-xl border text-xs font-extrabold flex items-center gap-1.5 ${subtleBtn}`}
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset Default
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className={`px-4 py-2.5 rounded-xl border text-xs font-extrabold ${subtleBtn}`}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-lg"
          >
            <Check className="w-4 h-4" /> Save Exercise Changes
          </button>
        </div>
      </form>
    </div>
  );
}
