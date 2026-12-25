import React, { useState, useMemo } from 'react';
import {
  Scale,
  Flame,
  Activity,
  User,
  Sparkles,
  Info,
  Droplets,
  Zap,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';

// CDC BMI-for-Age percentile cutoffs [5th, 85th, 95th] for ages 2–19
const YOUTH_BMI_CUTOFFS = {
  male: {
    2: [14.7, 18.2, 19.3], 3: [14.4, 17.4, 18.2], 4: [14.0, 16.9, 17.8],
    5: [13.8, 16.8, 17.9], 6: [13.7, 17.0, 18.4], 7: [13.7, 17.4, 19.2],
    8: [13.8, 18.0, 20.1], 9: [14.0, 18.6, 21.1], 10: [14.2, 19.4, 22.1],
    11: [14.5, 20.2, 23.2], 12: [15.0, 21.0, 24.2], 13: [15.5, 21.8, 25.1],
    14: [16.0, 22.6, 26.0], 15: [16.5, 23.4, 26.8], 16: [17.1, 24.2, 27.5],
    17: [17.7, 24.9, 28.2], 18: [18.2, 25.6, 29.0], 19: [18.7, 26.3, 29.7],
  },
  female: {
    2: [14.4, 18.0, 19.1], 3: [14.0, 17.2, 18.3], 4: [13.7, 16.8, 18.0],
    5: [13.5, 16.8, 18.3], 6: [13.4, 17.1, 18.8], 7: [13.4, 17.6, 19.6],
    8: [13.5, 18.3, 20.7], 9: [13.7, 19.1, 21.8], 10: [14.0, 20.0, 23.0],
    11: [14.4, 20.8, 24.1], 12: [14.8, 21.7, 25.2], 13: [15.3, 22.6, 26.2],
    14: [15.8, 23.3, 27.2], 15: [16.3, 24.0, 28.1], 16: [16.8, 24.7, 28.9],
    17: [17.2, 25.2, 29.6], 18: [17.6, 25.7, 30.3], 19: [17.8, 26.1, 31.0],
  },
};

const ACTIVITY_LEVELS = [
  { id: 'sedentary', label: 'Sedentary', desc: 'Desk / minimal exercise', factor: 1.2 },
  { id: 'light', label: 'Light', desc: '1–3 workouts/wk', factor: 1.375 },
  { id: 'moderate', label: 'Moderate', desc: '3–5 workouts/wk', factor: 1.55 },
  { id: 'active', label: 'Active', desc: '6–7 workouts/wk', factor: 1.725 },
  { id: 'athlete', label: 'Very Active', desc: 'Physical job / 2x daily', factor: 1.9 },
];

export default function BmiCalculator({ isLight = false, onSelectPlan }) {
  const [unit, setUnit] = useState('metric'); // 'metric' | 'imperial'
  const [gender, setGender] = useState('male'); // 'male' | 'female'
  const [age, setAge] = useState('17');
  const [heightCm, setHeightCm] = useState('170');
  const [heightFt, setHeightFt] = useState('5');
  const [heightIn, setHeightIn] = useState('7');
  const [weightKg, setWeightKg] = useState('62');
  const [weightLbs, setWeightLbs] = useState('137');
  const [activityId, setActivityId] = useState('moderate');
  const [useAsianCutoffs, setUseAsianCutoffs] = useState(true); // ICMR / WHO Asia-Pacific for adults

  const results = useMemo(() => {
    const parsedAge = Math.min(100, Math.max(2, Number(age) || 0));
    const cm =
      unit === 'metric'
        ? Number(heightCm) || 0
        : ((Number(heightFt) || 0) * 12 + (Number(heightIn) || 0)) * 2.54;
    const kg =
      unit === 'metric'
        ? Number(weightKg) || 0
        : (Number(weightLbs) || 0) * 0.45359237;

    if (cm < 50 || kg < 10 || parsedAge < 2) return null;

    const meters = cm / 100;
    const bmi = kg / (meters * meters);
    const isYouth = parsedAge < 20;

    // Determine thresholds [underMax, normalMax, overMax]
    let thresholds;
    if (isYouth) {
      const clampedAge = Math.min(19, Math.max(2, Math.round(parsedAge)));
      thresholds = YOUTH_BMI_CUTOFFS[gender][clampedAge];
    } else if (useAsianCutoffs) {
      thresholds = [18.5, 23.0, 25.0];
    } else {
      thresholds = [18.5, 25.0, 30.0];
    }

    const [tUnder, tNormal, tOver] = thresholds;

    let category = 'Healthy Weight';
    let percentileText = isYouth ? '5th – 85th percentile' : null;
    let colorClass = 'text-emerald-400';
    let badgeBg = 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400';
    let plan = {
      title: 'Full Body • Medium',
      programId: 'full-body',
      difficulty: 'medium',
      tip: 'Great balance! Build strength and stamina with 10-exercise Medium circuits 3–4x/week.',
    };

    if (bmi < tUnder) {
      category = 'Underweight';
      percentileText = isYouth ? 'Below 5th percentile' : null;
      colorClass = 'text-sky-400';
      badgeBg = 'bg-sky-500/15 border-sky-500/30 text-sky-400';
      plan = {
        title: 'Upper Body • Easy',
        programId: 'upper-body',
        difficulty: 'easy',
        tip: 'Focus on progressive bodyweight strength (push-ups, squats) and a nutrient-rich calorie surplus.',
      };
    } else if (bmi >= tNormal && bmi < tOver) {
      category = 'Overweight';
      percentileText = isYouth ? '85th – 95th percentile' : null;
      colorClass = 'text-amber-400';
      badgeBg = 'bg-amber-500/15 border-amber-500/30 text-amber-400';
      plan = {
        title: 'Cardio & HIIT • Easy',
        programId: 'cardio-hiit',
        difficulty: 'easy',
        tip: 'Combine steady low-impact cardio with Full Body workouts and consistent daily steps.',
      };
    } else if (bmi >= tOver) {
      category = 'Obese';
      percentileText = isYouth ? '95th percentile or above' : null;
      colorClass = 'text-rose-400';
      badgeBg = 'bg-rose-500/15 border-rose-500/30 text-rose-400';
      plan = {
        title: 'Full Body • Easy (Low Impact)',
        programId: 'full-body',
        difficulty: 'easy',
        tip: 'Start with joint-friendly Easy routines and gradual daily walking to build momentum safely.',
      };
    }

    // Healthy weight range for height & age/sex thresholds
    const minHealthyKg = tUnder * meters * meters;
    const maxHealthyKg = (tNormal - 0.1) * meters * meters;

    // Mifflin-St Jeor BMR
    const bmr = Math.round(
      10 * kg + 6.25 * cm - 5 * parsedAge + (gender === 'male' ? 5 : -161)
    );
    const activity =
      ACTIVITY_LEVELS.find((a) => a.id === activityId) || ACTIVITY_LEVELS[2];
    const tdee = Math.round(bmr * activity.factor);

    // Safe calorie targets
    const minSafeCals = gender === 'male' ? 1500 : 1200;
    const cutCals = Math.max(minSafeCals, tdee - 400);
    const bulkCals = tdee + 300;

    // Estimated Body Fat % (Deurenberg formula)
    const sexVal = gender === 'male' ? 1 : 0;
    const rawBodyFat =
      parsedAge < 16
        ? 1.51 * bmi - 0.7 * parsedAge - 3.6 * sexVal + 1.4
        : 1.2 * bmi + 0.23 * parsedAge - 10.8 * sexVal - 5.4;
    const bodyFat = Math.min(60, Math.max(4, rawBodyFat));

    // Water & Protein estimates
    const waterLiters = (kg * 0.035).toFixed(1);
    const proteinGrams = Math.round(kg * (activity.factor >= 1.55 ? 1.4 : 1.0));

    // Gauge marker (mapped across 12–40 BMI scale)
    const gaugePercent = Math.min(98, Math.max(2, ((bmi - 12) / (40 - 12)) * 100));

    const formatWeight = (valKg) =>
      unit === 'metric'
        ? `${valKg.toFixed(1)} kg`
        : `${(valKg * 2.20462).toFixed(0)} lbs`;

    let weightDeltaText = 'You are right inside the healthy weight range.';
    if (kg < minHealthyKg) {
      weightDeltaText = `About ${formatWeight(minHealthyKg - kg)} below the healthy range.`;
    } else if (kg > maxHealthyKg) {
      weightDeltaText = `About ${formatWeight(kg - maxHealthyKg)} above the healthy range.`;
    }

    return {
      bmi: bmi.toFixed(1),
      parsedAge,
      isYouth,
      thresholds,
      category,
      percentileText,
      colorClass,
      badgeBg,
      plan,
      minHealthyText: formatWeight(minHealthyKg),
      maxHealthyText: formatWeight(maxHealthyKg),
      weightDeltaText,
      bmr,
      tdee,
      cutCals,
      bulkCals,
      bodyFat: bodyFat.toFixed(1),
      waterLiters,
      proteinGrams,
      gaugePercent,
    };
  }, [unit, gender, age, heightCm, heightFt, heightIn, weightKg, weightLbs, activityId, useAsianCutoffs]);

  const cardBg = isLight
    ? 'bg-white/90 border-slate-200 text-slate-900'
    : 'bg-slate-900/70 border-white/10 text-white';
  const subCardBg = isLight
    ? 'bg-slate-100/80 border-slate-200'
    : 'bg-white/5 border-white/10';
  const inputBg = isLight
    ? 'bg-white border-slate-300 text-slate-900 focus:border-indigo-500'
    : 'bg-slate-950/60 border-white/15 text-white focus:border-indigo-400';
  const mutedText = isLight ? 'text-slate-500' : 'text-slate-400';

  return (
    <div className="w-full max-w-4xl mx-auto space-y-5 pb-10">
      {/* Header */}
      <div className={`rounded-2xl border p-5 backdrop-blur-md ${cardBg}`}>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-emerald-500 flex items-center justify-center text-white shadow-lg">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold leading-tight">
                Smart BMI & Calorie Calculator
              </h2>
              <p className={`text-xs ${mutedText}`}>
                Age & gender-aware BMI, BMR & daily TDEE targets
              </p>
            </div>
          </div>

          {/* Unit Switch */}
          <div className={`inline-flex rounded-xl p-1 border ${subCardBg}`}>
            {['metric', 'imperial'].map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => setUnit(u)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  unit === u
                    ? 'bg-indigo-600 text-white shadow'
                    : `${mutedText} hover:text-indigo-400`
                }`}
              >
                {u === 'metric' ? 'Metric (cm / kg)' : 'Imperial (ft / lbs)'}
              </button>
            ))}
          </div>
        </div>

        {/* Inputs Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {/* Gender */}
          <div>
            <label className={`block text-xs font-medium mb-1.5 ${mutedText}`}>
              Gender
            </label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: 'male', label: 'Male' },
                { id: 'female', label: 'Female' },
              ].map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setGender(g.id)}
                  className={`py-2.5 px-3 rounded-xl text-xs font-semibold border transition-all flex items-center justify-center gap-1.5 ${
                    gender === g.id
                      ? 'bg-indigo-600 border-indigo-500 text-white shadow'
                      : `${subCardBg} ${mutedText} hover:border-indigo-400/50`
                  }`}
                >
                  <User className="w-3.5 h-3.5" />
                  {g.label}
                </button>
              ))}
            </div>
          </div>

          {/* Age */}
          <div>
            <label className={`block text-xs font-medium mb-1.5 ${mutedText}`}>
              Age (years)
            </label>
            <input
              type="number"
              min="2"
              max="100"
              value={age}
              onChange={(e) => setAge(e.target.value)}
              placeholder="e.g. 18"
              className={`w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none transition ${inputBg}`}
            />
          </div>

          {/* Height */}
          <div>
            <label className={`block text-xs font-medium mb-1.5 ${mutedText}`}>
              {unit === 'metric' ? 'Height (cm)' : 'Height (ft / in)'}
            </label>
            {unit === 'metric' ? (
              <input
                type="number"
                min="50"
                max="250"
                value={heightCm}
                onChange={(e) => setHeightCm(e.target.value)}
                placeholder="170"
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none transition ${inputBg}`}
              />
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  min="2"
                  max="8"
                  value={heightFt}
                  onChange={(e) => setHeightFt(e.target.value)}
                  placeholder="ft"
                  className={`w-full px-3 py-2.5 rounded-xl border text-sm outline-none transition ${inputBg}`}
                />
                <input
                  type="number"
                  min="0"
                  max="11"
                  value={heightIn}
                  onChange={(e) => setHeightIn(e.target.value)}
                  placeholder="in"
                  className={`w-full px-3 py-2.5 rounded-xl border text-sm outline-none transition ${inputBg}`}
                />
              </div>
            )}
          </div>

          {/* Weight */}
          <div>
            <label className={`block text-xs font-medium mb-1.5 ${mutedText}`}>
              {unit === 'metric' ? 'Weight (kg)' : 'Weight (lbs)'}
            </label>
            {unit === 'metric' ? (
              <input
                type="number"
                min="10"
                max="300"
                step="0.5"
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                placeholder="62"
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none transition ${inputBg}`}
              />
            ) : (
              <input
                type="number"
                min="20"
                max="660"
                value={weightLbs}
                onChange={(e) => setWeightLbs(e.target.value)}
                placeholder="137"
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none transition ${inputBg}`}
              />
            )}
          </div>
        </div>

        {/* Activity Level Selector */}
        <div className="mt-4">
          <label className={`block text-xs font-medium mb-2 ${mutedText}`}>
            Daily Activity Level (for Calorie / TDEE Calculation)
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {ACTIVITY_LEVELS.map((act) => (
              <button
                key={act.id}
                type="button"
                onClick={() => setActivityId(act.id)}
                className={`p-2.5 rounded-xl border text-left transition-all ${
                  activityId === act.id
                    ? 'bg-indigo-600/20 border-indigo-500 text-indigo-300 ring-1 ring-indigo-500/40'
                    : `${subCardBg} hover:border-indigo-400/40`
                }`}
              >
                <div className="text-xs font-semibold">{act.label}</div>
                <div className={`text-[10px] mt-0.5 ${mutedText}`}>{act.desc}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Adult Cutoff Toggle (hidden for under-20 since BMI-for-age applies automatically) */}
        {results && !results.isYouth && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-white/10">
            <span className={`text-xs flex items-center gap-1.5 ${mutedText}`}>
              <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
              Adult BMI Standard:
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setUseAsianCutoffs(true)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition ${
                  useAsianCutoffs
                    ? 'bg-indigo-600 border-indigo-500 text-white'
                    : `${subCardBg} ${mutedText}`
                }`}
              >
                India / South Asia (18.5–22.9)
              </button>
              <button
                type="button"
                onClick={() => setUseAsianCutoffs(false)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition ${
                  !useAsianCutoffs
                    ? 'bg-indigo-600 border-indigo-500 text-white'
                    : `${subCardBg} ${mutedText}`
                }`}
              >
                Global WHO (18.5–24.9)
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Results Section */}
      {results ? (
        <>
          {/* BMI Score + Gauge Card */}
          <div className={`rounded-2xl border p-5 backdrop-blur-md ${cardBg}`}>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className={`text-xs uppercase tracking-wider font-semibold ${mutedText}`}>
                    Your BMI Score
                  </span>
                  {results.isYouth && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                      Teen / Youth BMI-for-Age (Age {results.parsedAge})
                    </span>
                  )}
                </div>
                <div className="flex items-baseline gap-3 mt-1">
                  <span className={`text-5xl font-black tracking-tight ${results.colorClass}`}>
                    {results.bmi}
                  </span>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold border ${results.badgeBg}`}>
                    {results.category}
                  </span>
                </div>
                {results.percentileText && (
                  <p className={`text-xs mt-1.5 ${mutedText}`}>
                    Age & sex percentile band: <strong className={results.colorClass}>{results.percentileText}</strong>
                  </p>
                )}
              </div>

              <div className={`rounded-xl border p-3.5 min-w-[200px] ${subCardBg}`}>
                <div className={`text-[11px] font-medium ${mutedText}`}>
                  Healthy Weight Range
                </div>
                <div className="text-base font-bold mt-0.5 text-emerald-400">
                  {results.minHealthyText} – {results.maxHealthyText}
                </div>
                <div className={`text-[11px] mt-1 ${mutedText}`}>
                  {results.weightDeltaText}
                </div>
              </div>
            </div>

            {/* Visual BMI Gauge */}
            <div className="mt-6">
              <div className="relative h-3.5 rounded-full overflow-hidden flex shadow-inner">
                <div className="h-full bg-sky-500" style={{ width: '23%' }} />
                <div className="h-full bg-emerald-500" style={{ width: '23%' }} />
                <div className="h-full bg-amber-500" style={{ width: '18%' }} />
                <div className="h-full bg-rose-500" style={{ width: '36%' }} />
              </div>
              <div className="relative h-4 mt-1">
                <div
                  className="absolute -top-5 -translate-x-1/2 transition-all duration-500 flex flex-col items-center"
                  style={{ left: `${results.gaugePercent}%` }}
                >
                  <div className="w-3.5 h-3.5 rounded-full bg-white border-2 border-indigo-600 shadow-lg" />
                </div>
                <div className={`flex justify-between text-[10px] font-medium ${mutedText} pt-1`}>
                  <span>Underweight (&lt;{results.thresholds[0]})</span>
                  <span>Healthy ({results.thresholds[0]}–{(results.thresholds[1] - 0.1).toFixed(1)})</span>
                  <span>Overweight ({results.thresholds[1]}–{(results.thresholds[2] - 0.1).toFixed(1)})</span>
                  <span>Obese ({results.thresholds[2]}+)</span>
                </div>
              </div>
            </div>

            {results.isYouth && (
              <div className={`mt-4 p-3 rounded-xl border flex items-start gap-2.5 text-xs ${subCardBg}`}>
                <Info className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                <p className={mutedText}>
                  Because you entered age <strong>{results.parsedAge}</strong>, your BMI is evaluated against{' '}
                  <strong>age- and sex-specific growth percentiles</strong> (5th, 85th, and 95th) rather than fixed adult cutoffs.
                </p>
              </div>
            )}
          </div>

          {/* Daily Calories (BMR & TDEE) + Body Metrics */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* BMR & TDEE */}
            <div className={`lg:col-span-2 rounded-2xl border p-5 backdrop-blur-md ${cardBg}`}>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Flame className="w-5 h-5 text-orange-400" />
                  <h3 className="font-bold text-base">Daily Calorie Targets (BMR & TDEE)</h3>
                </div>
                <span className={`text-xs px-2.5 py-1 rounded-lg border ${subCardBg}`}>
                  BMR: <strong>{results.bmr} kcal</strong>/day
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className={`rounded-xl border p-3.5 ${subCardBg}`}>
                  <div className="text-[11px] font-semibold text-sky-400 uppercase">
                    {results.isYouth ? 'Gentle Deficit' : 'Fat Loss'}
                  </div>
                  <div className="text-2xl font-black mt-1">
                    {results.cutCals.toLocaleString()}
                    <span className={`text-xs font-normal ml-1 ${mutedText}`}>kcal</span>
                  </div>
                  <p className={`text-[11px] mt-1 ${mutedText}`}>
                    {results.isYouth
                      ? 'Avoid strict dieting while growing'
                      : '~400 kcal/day below maintenance'}
                  </p>
                </div>

                <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3.5">
                  <div className="text-[11px] font-semibold text-emerald-400 uppercase">
                    Maintain (TDEE)
                  </div>
                  <div className="text-2xl font-black mt-1 text-emerald-300">
                    {results.tdee.toLocaleString()}
                    <span className={`text-xs font-normal ml-1 ${mutedText}`}>kcal</span>
                  </div>
                  <p className={`text-[11px] mt-1 ${mutedText}`}>
                    Daily energy burned with activity
                  </p>
                </div>

                <div className={`rounded-xl border p-3.5 ${subCardBg}`}>
                  <div className="text-[11px] font-semibold text-violet-400 uppercase">
                    Lean Muscle Gain
                  </div>
                  <div className="text-2xl font-black mt-1">
                    {results.bulkCals.toLocaleString()}
                    <span className={`text-xs font-normal ml-1 ${mutedText}`}>kcal</span>
                  </div>
                  <p className={`text-[11px] mt-1 ${mutedText}`}>
                    +300 kcal/day clean surplus
                  </p>
                </div>
              </div>
            </div>

            {/* Extra Estimates */}
            <div className={`rounded-2xl border p-5 backdrop-blur-md flex flex-col justify-between gap-3 ${cardBg}`}>
              <div className="flex items-center gap-2">
                <Activity className="w-5 h-5 text-indigo-400" />
                <h3 className="font-bold text-base">Daily Estimates</h3>
              </div>

              <div className="space-y-2.5">
                <div className={`flex items-center justify-between p-2.5 rounded-xl border ${subCardBg}`}>
                  <span className={`text-xs flex items-center gap-2 ${mutedText}`}>
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Est. Body Fat
                  </span>
                  <span className="text-sm font-bold">{results.bodyFat}%</span>
                </div>
                <div className={`flex items-center justify-between p-2.5 rounded-xl border ${subCardBg}`}>
                  <span className={`text-xs flex items-center gap-2 ${mutedText}`}>
                    <Zap className="w-3.5 h-3.5 text-emerald-400" /> Daily Protein
                  </span>
                  <span className="text-sm font-bold">~{results.proteinGrams} g</span>
                </div>
                <div className={`flex items-center justify-between p-2.5 rounded-xl border ${subCardBg}`}>
                  <span className={`text-xs flex items-center gap-2 ${mutedText}`}>
                    <Droplets className="w-3.5 h-3.5 text-sky-400" /> Daily Water
                  </span>
                  <span className="text-sm font-bold">{results.waterLiters} L</span>
                </div>
              </div>
            </div>
          </div>

          {/* Suggested Workout Plan */}
          <div className={`rounded-2xl border p-5 backdrop-blur-md flex flex-wrap items-center justify-between gap-4 ${cardBg}`}>
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-indigo-400">
                Suggested Workout Plan
              </div>
              <div className="text-base font-bold mt-0.5">{results.plan.title}</div>
              <p className={`text-xs mt-1 max-w-xl ${mutedText}`}>{results.plan.tip}</p>
            </div>
            {onSelectPlan && (
              <button
                type="button"
                onClick={() => onSelectPlan(results.plan.programId, results.plan.difficulty)}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-xs font-bold flex items-center gap-2 shadow-lg transition"
              >
                Start Suggested Plan
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </>
      ) : (
        <div className={`rounded-2xl border p-6 text-center text-sm ${cardBg} ${mutedText}`}>
          Enter a valid age (2–100), height, and weight above to calculate your BMI and daily calories.
        </div>
      )}
    </div>
  );
}