import React, { useState } from "react";
import {
  Activity,
  X,
  User,
  ShieldCheck,
  Info,
  Flame,
  Sparkles,
  Zap,
  Droplets,
  ChevronRight,
  TrendingUp,
  Plus,
  Trash2,
} from "lucide-react";
import {
  ACTIVITY_LEVELS,
  calculateBmiData,
  convertBmiProfileUnit,
} from "../utils/bmi";
import { getTodayKey } from "../utils/date";
import { useDialogA11y } from "../utils/useDialogA11y";

function WeightHistoryChart({ entries = [], unit = "metric", isLight = false, onDelete }) {
  const [metric, setMetric] = useState("weight"); // "weight" | "bmi"
  if (!entries.length) {
    return (
      <div
        className={`text-xs text-center py-5 rounded-xl border border-dashed ${
          isLight ? "border-slate-300 text-slate-500" : "border-white/15 text-slate-400"
        }`}
      >
        Log your current reading to start tracking your Weight & BMI trend chart!
      </div>
    );
  }

  const sorted = [...entries].sort((a, b) => (a.date || "").localeCompare(b.date || "") || (a.ts || 0) - (b.ts || 0));
  const pointsData = sorted.map((e) => ({
    ...e,
    val:
      metric === "bmi"
        ? Number(e.bmi)
        : unit === "imperial"
        ? Number((e.weightKg * 2.2046226).toFixed(1))
        : Number(e.weightKg),
  }));

  const vals = pointsData.map((p) => p.val);
  const minVal = Math.min(...vals);
  const maxVal = Math.max(...vals);
  const pad = Math.max(0.5, (maxVal - minVal) * 0.25);
  const lo = minVal - pad;
  const hi = maxVal + pad;
  const W = 420;
  const H = 135;
  const PX = 34;
  const PY = 18;

  const coords = pointsData.map((p, i) => {
    const x =
      pointsData.length === 1
        ? W / 2
        : PX + (i / (pointsData.length - 1)) * (W - PX * 2);
    const y = H - PY - ((p.val - lo) / Math.max(0.01, hi - lo)) * (H - PY * 2);
    return { ...p, x, y };
  });

  const linePath = coords.map((c, i) => `${i === 0 ? "M" : "L"}${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(" ");
  const areaPath =
    coords.length > 1
      ? `${linePath} L${coords[coords.length - 1].x.toFixed(1)},${(H - PY).toFixed(1)} L${coords[0].x.toFixed(1)},${(H - PY).toFixed(1)} Z`
      : "";

  const latest = pointsData[pointsData.length - 1];
  const first = pointsData[0];
  const diff = Number((latest.val - first.val).toFixed(1));
  const suffix = metric === "bmi" ? "" : unit === "imperial" ? " lbs" : " kg";

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          {["weight", "bmi"].map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMetric(m)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold uppercase transition ${
                metric === m
                  ? "bg-cyan-600 text-white"
                  : isLight
                  ? "bg-slate-200 text-slate-700 hover:bg-slate-300"
                  : "bg-white/10 text-slate-300 hover:bg-white/20"
              }`}
            >
              {m === "weight" ? "Weight" : "BMI"}
            </button>
          ))}
        </div>
        <div className={`text-[11px] font-bold ${isLight ? "text-slate-600" : "text-slate-300"}`}>
          {pointsData.length > 1 ? (
            <span className={diff === 0 ? "" : diff < 0 ? "text-emerald-500" : "text-amber-500"}>
              Change: {diff > 0 ? `+${diff}` : diff}
              {suffix}
            </span>
          ) : (
            <span>1 entry logged</span>
          )}
        </div>
      </div>

      <div
        className={`rounded-xl border p-2 overflow-hidden ${
          isLight ? "bg-slate-50 border-slate-200" : "bg-black/25 border-white/10"
        }`}
      >
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-32">
          <defs>
            <linearGradient id="bmiAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.02" />
            </linearGradient>
          </defs>
          <line x1={PX} y1={PY} x2={W - PX} y2={PY} stroke="currentColor" strokeOpacity="0.1" strokeDasharray="3 3" />
          <line x1={PX} y1={H - PY} x2={W - PX} y2={H - PY} stroke="currentColor" strokeOpacity="0.1" />
          <text x="4" y={PY + 4} fontSize="9" fill="currentColor" opacity="0.55">
            {hi.toFixed(1)}
          </text>
          <text x="4" y={H - PY + 3} fontSize="9" fill="currentColor" opacity="0.55">
            {lo.toFixed(1)}
          </text>
          {areaPath && <path d={areaPath} fill="url(#bmiAreaGrad)" />}
          {coords.length > 1 && (
            <path d={linePath} fill="none" stroke="#06b6d4" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          )}
          {coords.map((c) => (
            <g key={c.id}>
              <circle cx={c.x} cy={c.y} r="4.2" fill="#06b6d4" stroke={isLight ? "#fff" : "#0f172a"} strokeWidth="1.8" />
              <text x={c.x} y={c.y - 8} fontSize="8.5" textAnchor="middle" fill="currentColor" fontWeight="700">
                {c.val}
              </text>
            </g>
          ))}
        </svg>
      </div>

      <div className="space-y-1.5 max-h-28 overflow-y-auto pr-1">
        {[...pointsData].reverse().map((p) => (
          <div
            key={p.id}
            className={`px-3 py-1.5 rounded-lg border flex items-center justify-between text-[11px] ${
              isLight ? "bg-white border-slate-200 text-slate-800" : "bg-white/5 border-white/10 text-slate-200"
            }`}
          >
            <span className="font-semibold opacity-75">{p.date}</span>
            <span className="font-bold">
              {unit === "imperial" ? `${(p.weightKg * 2.2046226).toFixed(1)} lbs` : `${p.weightKg} kg`} • BMI {p.bmi}
            </span>
            <button
              type="button"
              onClick={() => onDelete(p.id)}
              className="p-1 rounded hover:bg-rose-500/20 text-rose-500"
              aria-label="Delete log entry"
            >
              <Trash2 className="w-3 h-3" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function BmiModal({
  open,
  onClose,
  isLight = false,
  bmiProfile,
  onUpdateProfile,
  weightHistory = [],
  onLogWeight,
  onDeleteWeightEntry,
  onStartSuggestedPlan,
}) {
  const [logSaved, setLogSaved] = useState(false);

  const dialogRef = useDialogA11y(open, onClose);

  if (!open) return null;

  const bmiResult = calculateBmiData(bmiProfile);
  const subText = isLight ? "text-slate-600" : "text-slate-300";
  const panelBg = isLight
    ? "bg-slate-50 border-slate-200"
    : "bg-white/5 border-white/10";
  const subtleBtn = isLight
    ? "bg-slate-200/80 hover:bg-slate-300 text-slate-800"
    : "bg-white/10 hover:bg-white/20 text-white";
  const inputCls = isLight
    ? "bg-white border-slate-300 text-slate-900 placeholder-slate-400"
    : "bg-white/10 border-white/15 text-white placeholder-slate-400";

  const handleUnitChange = (nextUnit) => {
    onUpdateProfile(convertBmiProfileUnit(bmiProfile, nextUnit));
  };

  const handleField = (field, value) => {
    onUpdateProfile({ ...bmiProfile, [field]: value });
  };

  const handleLog = () => {
    if (!bmiResult) return;
    onLogWeight({
      id: `wh-${Date.now()}`,
      date: getTodayKey(),
      weightKg: bmiResult.weightKg,
      bmi: bmiResult.bmi,
      ts: Date.now(),
    });
    setLogSaved(true);
    setTimeout(() => setLogSaved(false), 1800);
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[120] bg-black/75 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4 animate-modal-backdrop"
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label="Smart BMI, Calories and Trend"
        onClick={(e) => e.stopPropagation()}
        className={`ex-sheet-up animate-modal-spring w-full sm:max-w-2xl rounded-t-3xl sm:rounded-3xl border-t sm:border flex flex-col max-h-[88dvh] sm:max-h-[90vh] overflow-hidden pb-[env(safe-area-inset-bottom)] sm:pb-0 shadow-2xl outline-none ${
          isLight
            ? "bg-white border-slate-200 text-slate-900"
            : "bg-slate-950/95 border-white/15 text-white"
        }`}
      >
        {/* Header */}
        <div
          className={`shrink-0 px-4 sm:px-6 pt-3 pb-3 border-b flex items-start justify-between gap-3 ${
            isLight ? "border-slate-200 bg-white/95" : "border-white/10 bg-slate-950/95"
          }`}
        >
          <div className="min-w-0">
            <div className={`w-10 h-1 rounded-full mx-auto mb-2.5 sm:hidden ${isLight ? "bg-slate-300" : "bg-white/25"}`} />
            <div className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-cyan-500 shrink-0" />
              <h3 className="text-lg sm:text-2xl font-black truncate">Smart BMI, Calories & Trend</h3>
            </div>
            <p className={`text-[11px] sm:text-xs mt-0.5 ${subText}`}>
              Age & gender-aware BMI, accurate unit conversion, BMR/TDEE & weight history.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className={`p-2 rounded-xl transition shrink-0 ${subtleBtn}`}
            aria-label="Close BMI Calculator"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y px-4 sm:px-6 py-4 pb-10 space-y-4">
          {/* Unit Switch */}
          <div className="flex gap-2">
            {[
              { id: "metric", label: "Metric (cm / kg)" },
              { id: "imperial", label: "Imperial (ft + in / lbs)" },
            ].map((u) => (
              <button
                key={u.id}
                type="button"
                onClick={() => handleUnitChange(u.id)}
                className={`flex-1 py-2 rounded-xl text-xs font-extrabold transition ${
                  bmiProfile.unit === u.id ? "bg-cyan-600 text-white shadow" : subtleBtn
                }`}
              >
                {u.label}
              </button>
            ))}
          </div>

          {/* Inputs */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className={`text-[11px] font-bold block mb-1 ${subText}`}>Gender</label>
              <div className="grid grid-cols-2 gap-1.5">
                {[
                  { id: "male", label: "Male" },
                  { id: "female", label: "Female" },
                ].map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => handleField("gender", g.id)}
                    className={`py-2.5 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1 transition ${
                      bmiProfile.gender === g.id ? "bg-cyan-600 text-white shadow" : subtleBtn
                    }`}
                  >
                    <User className="w-3.5 h-3.5" /> {g.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className={`text-[11px] font-bold block mb-1 ${subText}`}>Age (2–100)</label>
              <input
                type="number"
                min="2"
                max="100"
                value={bmiProfile.age}
                onChange={(e) => handleField("age", e.target.value)}
                placeholder="17"
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm font-bold outline-none ${inputCls}`}
              />
            </div>

            {bmiProfile.unit === "metric" ? (
              <div>
                <label className={`text-[11px] font-bold block mb-1 ${subText}`}>Height (cm)</label>
                <input
                  type="number"
                  min="50"
                  max="260"
                  value={bmiProfile.heightCm}
                  onChange={(e) => handleField("heightCm", e.target.value)}
                  placeholder="170"
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm font-bold outline-none ${inputCls}`}
                />
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-1.5">
                <div>
                  <label className={`text-[11px] font-bold block mb-1 ${subText}`}>Feet</label>
                  <input
                    type="number"
                    min="1"
                    max="8"
                    value={bmiProfile.heightFt}
                    onChange={(e) => handleField("heightFt", e.target.value)}
                    placeholder="5"
                    className={`w-full px-2.5 py-2.5 rounded-xl border text-sm font-bold outline-none ${inputCls}`}
                  />
                </div>
                <div>
                  <label className={`text-[11px] font-bold block mb-1 ${subText}`}>Inches</label>
                  <input
                    type="number"
                    min="0"
                    max="11"
                    value={bmiProfile.heightIn}
                    onChange={(e) => handleField("heightIn", e.target.value)}
                    placeholder="7"
                    className={`w-full px-2.5 py-2.5 rounded-xl border text-sm font-bold outline-none ${inputCls}`}
                  />
                </div>
              </div>
            )}

            <div>
              <label className={`text-[11px] font-bold block mb-1 ${subText}`}>
                Weight ({bmiProfile.unit === "metric" ? "kg" : "lbs"})
              </label>
              <input
                type="number"
                min="10"
                step="0.1"
                value={bmiProfile.weight}
                onChange={(e) => handleField("weight", e.target.value)}
                placeholder={bmiProfile.unit === "metric" ? "65" : "143"}
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm font-bold outline-none ${inputCls}`}
              />
            </div>
          </div>

          {/* Activity Level */}
          <div>
            <label className={`text-[11px] font-bold block mb-1.5 ${subText}`}>
              Daily Activity Level (for Calorie / TDEE)
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
              {ACTIVITY_LEVELS.map((act) => (
                <button
                  key={act.id}
                  type="button"
                  onClick={() => handleField("activity", act.id)}
                  className={`p-2 rounded-xl border text-left transition ${
                    bmiProfile.activity === act.id
                      ? isLight
                        ? "bg-cyan-50 border-cyan-500 text-cyan-900"
                        : "bg-cyan-500/20 border-cyan-400 text-cyan-200"
                      : `${panelBg} hover:border-cyan-400/50`
                  }`}
                >
                  <div className="text-[11px] font-extrabold">{act.label}</div>
                  <div className={`text-[9px] mt-0.5 ${subText}`}>{act.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Adult Cutoff Switch */}
          {bmiResult && !bmiResult.isYouth && (
            <div className={`flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl border ${panelBg}`}>
              <span className={`text-[11px] font-bold flex items-center gap-1.5 ${subText}`}>
                <ShieldCheck className="w-3.5 h-3.5 text-cyan-500" /> Adult BMI Standard:
              </span>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => handleField("useAsianCutoffs", true)}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition ${
                    bmiProfile.useAsianCutoffs ? "bg-cyan-600 text-white" : subtleBtn
                  }`}
                >
                  India / Asia (18.5–22.9)
                </button>
                <button
                  type="button"
                  onClick={() => handleField("useAsianCutoffs", false)}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition ${
                    !bmiProfile.useAsianCutoffs ? "bg-cyan-600 text-white" : subtleBtn
                  }`}
                >
                  Global WHO (18.5–24.9)
                </button>
              </div>
            </div>
          )}

          {/* Results */}
          {bmiResult ? (
            <div className="space-y-4">
              <div className={`p-4 sm:p-5 rounded-2xl border space-y-3.5 ${panelBg}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`text-xs uppercase font-bold ${subText}`}>Your BMI</span>
                      {bmiResult.isYouth && (
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${
                            isLight
                              ? "bg-violet-100 text-violet-800 border-violet-300"
                              : "bg-violet-500/20 text-violet-300 border-violet-500/30"
                          }`}
                        >
                          Teen BMI-for-Age (Age {bmiResult.parsedAge})
                        </span>
                      )}
                    </div>
                    <div className="flex items-baseline gap-2.5 mt-0.5">
                      <span className={`text-4xl font-black ${bmiResult.color}`}>{bmiResult.bmi}</span>
                      {bmiResult.percentileText && (
                        <span className={`text-xs font-semibold ${subText}`}>({bmiResult.percentileText})</span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-extrabold border ${
                        isLight ? bmiResult.badgeLight : bmiResult.badgeDark
                      }`}
                    >
                      {bmiResult.category}
                    </span>
                    <button
                      type="button"
                      onClick={handleLog}
                      className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-extrabold flex items-center gap-1 shadow transition"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      {logSaved ? "Logged!" : "Log"}
                    </button>
                  </div>
                </div>

                {/* Proportional Gauge Bar matching exact active cutoffs */}
                <div>
                  <div className="relative h-3.5 rounded-full overflow-hidden flex shadow-inner">
                    <div className="bg-sky-400" style={{ width: `${bmiResult.gaugeSegments.under}%` }} />
                    <div className="bg-emerald-400" style={{ width: `${bmiResult.gaugeSegments.healthy}%` }} />
                    <div className="bg-amber-400" style={{ width: `${bmiResult.gaugeSegments.over}%` }} />
                    <div className="bg-rose-500" style={{ width: `${bmiResult.gaugeSegments.obese}%` }} />
                    <div
                      className={`absolute top-0 bottom-0 w-1.5 rounded-full shadow-md transition-all duration-300 ${
                        isLight ? "bg-slate-900 ring-1 ring-white" : "bg-white shadow-[0_0_8px_#fff]"
                      }`}
                      style={{ left: `calc(${bmiResult.markerPct}% - 3px)` }}
                    />
                  </div>
                  <div className={`flex justify-between text-[10px] font-medium mt-1.5 ${subText}`}>
                    <span>Under (&lt;{bmiResult.thresholds[0]})</span>
                    <span>
                      Healthy ({bmiResult.thresholds[0]}–{bmiResult.thresholds[1]})
                    </span>
                    <span>
                      Over ({bmiResult.thresholds[1]}–{bmiResult.thresholds[2]})
                    </span>
                    <span>{bmiResult.thresholds[2]}+</span>
                  </div>
                </div>

                <div className={`text-xs ${subText}`}>
                  Healthy weight for your height{bmiResult.isYouth ? " & age" : ""}:{" "}
                  <strong className={isLight ? "text-slate-900" : "text-white"}>
                    {bmiResult.minHealthyText} – {bmiResult.maxHealthyText}
                  </strong>
                  <span className="block text-[11px] opacity-85 mt-0.5">{bmiResult.weightDeltaText}</span>
                </div>

                {bmiResult.isYouth && (
                  <div
                    className={`p-2.5 rounded-xl border flex items-start gap-2 text-[11px] ${
                      isLight
                        ? "bg-violet-50 border-violet-200 text-violet-900"
                        : "bg-violet-500/10 border-violet-500/20 text-slate-200"
                    }`}
                  >
                    <Info className="w-4 h-4 text-violet-500 shrink-0 mt-0.5" />
                    <span>
                      For ages under 20, BMI uses age- and sex-specific CDC growth percentiles.{" "}
                      {bmiResult.isChildCautioned
                        ? "Calorie and body-fat formulas are rough estimates under age 16 — consult a doctor/parent before dieting."
                        : ""}
                    </span>
                  </div>
                )}
              </div>

              {/* Calories */}
              <div className={`p-4 sm:p-5 rounded-2xl border space-y-3 ${panelBg}`}>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 font-extrabold text-sm">
                    <Flame className="w-4 h-4 text-orange-500" /> Daily Calories (BMR & TDEE)
                  </div>
                  <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-lg shrink-0 ${subtleBtn}`}>
                    BMR: {bmiResult.bmr} kcal
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div className={`p-2.5 sm:p-3 rounded-xl border text-center ${panelBg}`}>
                    <div className="text-[10px] font-extrabold uppercase text-sky-500">
                      {bmiResult.isYouth ? "Gentle Cut" : "Fat Loss"}
                    </div>
                    <div className="text-base sm:text-xl font-black mt-0.5">
                      {bmiResult.cutCals.toLocaleString()}
                    </div>
                    <div className={`text-[10px] ${subText}`}>kcal/day</div>
                  </div>

                  <div
                    className={`p-2.5 sm:p-3 rounded-xl border text-center ${
                      isLight
                        ? "bg-emerald-50 border-emerald-300"
                        : "bg-emerald-500/15 border-emerald-500/35"
                    }`}
                  >
                    <div className={`text-[10px] font-extrabold uppercase ${isLight ? "text-emerald-700" : "text-emerald-400"}`}>
                      Maintain
                    </div>
                    <div className={`text-base sm:text-xl font-black mt-0.5 ${isLight ? "text-emerald-800" : "text-emerald-300"}`}>
                      {bmiResult.tdee.toLocaleString()}
                    </div>
                    <div className={`text-[10px] ${subText}`}>kcal/day</div>
                  </div>

                  <div className={`p-2.5 sm:p-3 rounded-xl border text-center ${panelBg}`}>
                    <div className="text-[10px] font-extrabold uppercase text-violet-500">Lean Gain</div>
                    <div className="text-base sm:text-xl font-black mt-0.5">
                      {bmiResult.bulkCals.toLocaleString()}
                    </div>
                    <div className={`text-[10px] ${subText}`}>kcal/day</div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-1">
                  {[
                    { icon: Sparkles, ic: "text-amber-500", label: "Body Fat", val: `~${bmiResult.bodyFat}%` },
                    { icon: Zap, ic: "text-emerald-500", label: "Protein", val: `~${bmiResult.proteinGrams}g` },
                    { icon: Droplets, ic: "text-sky-500", label: "Water", val: `${bmiResult.waterLiters}L` },
                  ].map((m) => {
                    const Icon = m.icon;
                    return (
                      <div
                        key={m.label}
                        className={`px-2.5 py-2 rounded-xl border flex flex-col sm:flex-row items-center justify-center sm:justify-between gap-0.5 text-xs text-center ${
                          isLight ? "bg-white border-slate-200" : "bg-black/25 border-white/10"
                        }`}
                      >
                        <span className={`flex items-center gap-1 text-[11px] ${subText}`}>
                          <Icon className={`w-3.5 h-3.5 ${m.ic}`} /> {m.label}
                        </span>
                        <strong className="text-sm sm:text-xs">{m.val}</strong>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Weight / BMI Trend History Chart */}
              <div className={`p-4 sm:p-5 rounded-2xl border space-y-3 ${panelBg}`}>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 font-extrabold text-sm">
                    <TrendingUp className="w-4 h-4 text-cyan-500" /> Weight & BMI History
                  </div>
                  <button
                    type="button"
                    onClick={handleLog}
                    className="px-2.5 py-1 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-[11px] font-bold flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" /> Log Today
                  </button>
                </div>
                <WeightHistoryChart
                  entries={weightHistory}
                  unit={bmiProfile.unit}
                  isLight={isLight}
                  onDelete={onDeleteWeightEntry}
                />
              </div>

              <p className={`text-xs ${subText}`}>{bmiResult.advice}</p>

              <button
                type="button"
                onClick={() => onStartSuggestedPlan(bmiResult)}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-lg active:scale-[0.98] transition"
              >
                Try Suggested Plan: {bmiResult.suggestedLabel} <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className={`p-6 rounded-2xl border text-xs text-center ${panelBg} ${subText}`}>
              Enter a valid age (<strong>2–100</strong>), height, and weight to calculate your BMI, daily calories, and log your history.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
