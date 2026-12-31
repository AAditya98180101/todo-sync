// CDC BMI-for-Age percentile cutoffs [5th, 85th, 95th] for ages 2–19
export const YOUTH_BMI_CUTOFFS = {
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

export const ACTIVITY_LEVELS = [
  { id: "sedentary", label: "Sedentary", desc: "Desk / little exercise", factor: 1.2 },
  { id: "light", label: "Light", desc: "1–3 days/wk", factor: 1.375 },
  { id: "moderate", label: "Moderate", desc: "3–5 days/wk", factor: 1.55 },
  { id: "active", label: "Active", desc: "6–7 days/wk", factor: 1.725 },
  { id: "athlete", label: "Athlete", desc: "2x daily / heavy", factor: 1.9 },
];

export const BMI_SCALE_MIN = 12;
export const BMI_SCALE_MAX = 40;

export function convertBmiProfileUnit(profile, nextUnit) {
  if (!profile || profile.unit === nextUnit) return profile;
  if (nextUnit === "imperial") {
    const cm = Number(profile.heightCm);
    const kg = Number(profile.weight);
    const totalInches = Number.isFinite(cm) && cm > 0 ? Math.round(cm / 2.54) : 67;
    const ft = Math.floor(totalInches / 12);
    const inches = totalInches % 12;
    const lbs = Number.isFinite(kg) && kg > 0 ? String(Math.round(kg * 2.2046226)) : "";
    return {
      ...profile,
      unit: "imperial",
      heightFt: String(ft),
      heightIn: String(inches),
      weight: lbs,
    };
  }
  const ft = Number(profile.heightFt);
  const inches = Number(profile.heightIn || 0);
  const lbs = Number(profile.weight);
  const totalInches = (Number.isFinite(ft) ? ft : 5) * 12 + (Number.isFinite(inches) ? inches : 7);
  const cm = totalInches > 0 ? String(Math.round(totalInches * 2.54)) : "";
  const kg = Number.isFinite(lbs) && lbs > 0 ? (lbs * 0.45359237).toFixed(1).replace(/\.0$/, "") : "";
  return {
    ...profile,
    unit: "metric",
    heightCm: cm,
    weight: kg,
  };
}

export function getBmiGaugeSegments(thresholds) {
  const [tUnder, tNormal, tOver] = thresholds;
  const span = BMI_SCALE_MAX - BMI_SCALE_MIN;
  const clampPct = (v) => Math.max(0, Math.min(100, ((v - BMI_SCALE_MIN) / span) * 100));
  const p1 = clampPct(tUnder);
  const p2 = clampPct(tNormal);
  const p3 = clampPct(tOver);
  return {
    under: p1,
    healthy: Math.max(0, p2 - p1),
    over: Math.max(0, p3 - p2),
    obese: Math.max(0, 100 - p3),
  };
}

export function calculateBmiData({
  unit = "metric",
  heightCm,
  heightFt,
  heightIn,
  weight,
  age,
  gender = "male",
  activity = "moderate",
  useAsianCutoffs = true,
}) {
  if (age === "" || age === null || age === undefined) return null;
  const parsedAge = Number(age);
  if (!Number.isFinite(parsedAge) || parsedAge < 2 || parsedAge > 100) return null;

  const w = Number(weight);
  if (!Number.isFinite(w) || w <= 0) return null;

  let heightM = 0;
  let weightKg = 0;

  if (unit === "metric") {
    const cmVal = Number(heightCm);
    if (!Number.isFinite(cmVal) || cmVal < 50 || cmVal > 260) return null;
    heightM = cmVal / 100;
    weightKg = w;
  } else {
    const ftVal = Number(heightFt);
    const inVal = Number(heightIn === "" || heightIn === undefined ? 0 : heightIn);
    if (!Number.isFinite(ftVal) || ftVal < 1 || ftVal > 8) return null;
    if (!Number.isFinite(inVal) || inVal < 0 || inVal > 11) return null;
    const inches = ftVal * 12 + inVal;
    heightM = inches * 0.0254;
    weightKg = w * 0.45359237;
  }

  if (heightM <= 0.5 || heightM > 2.6 || weightKg < 10 || weightKg > 350) {
    return null;
  }

  const cm = heightM * 100;
  const rawBmi = weightKg / (heightM * heightM);
  const bmi = Number(rawBmi.toFixed(1));
  const isYouth = parsedAge < 20;
  const safeGender = gender === "female" ? "female" : "male";

  let thresholds;
  if (isYouth) {
    const clampedAge = Math.min(19, Math.max(2, Math.round(parsedAge)));
    thresholds = YOUTH_BMI_CUTOFFS[safeGender][clampedAge];
  } else if (useAsianCutoffs) {
    thresholds = [18.5, 23.0, 25.0];
  } else {
    thresholds = [18.5, 25.0, 30.0];
  }

  const [tUnder, tNormal, tOver] = thresholds;
  const minKg = tUnder * heightM * heightM;
  const maxKg = tNormal * heightM * heightM;

  const formatWeight = (kgVal) =>
    unit === "metric"
      ? `${kgVal.toFixed(1)} kg`
      : `${Math.round(kgVal * 2.2046226)} lbs`;

  const markerPct = Math.min(
    99,
    Math.max(1, ((rawBmi - BMI_SCALE_MIN) / (BMI_SCALE_MAX - BMI_SCALE_MIN)) * 100)
  );
  const gaugeSegments = getBmiGaugeSegments(thresholds);

  const bmr = Math.round(
    10 * weightKg + 6.25 * cm - 5 * parsedAge + (safeGender === "male" ? 5 : -161)
  );
  const actObj = ACTIVITY_LEVELS.find((a) => a.id === activity) || ACTIVITY_LEVELS[2];
  const tdee = Math.round(bmr * actObj.factor);
  const minSafeCals = safeGender === "male" ? 1500 : 1200;
  const cutCals = Math.max(minSafeCals, tdee - 400);
  const bulkCals = tdee + 300;

  const sexVal = safeGender === "male" ? 1 : 0;
  const rawBf =
    parsedAge < 16
      ? 1.51 * rawBmi - 0.7 * parsedAge - 3.6 * sexVal + 1.4
      : 1.2 * rawBmi + 0.23 * parsedAge - 10.8 * sexVal - 5.4;
  const bodyFat = Math.min(60, Math.max(4, rawBf)).toFixed(1);

  const waterLiters = (weightKg * 0.035).toFixed(1);
  const proteinGrams = Math.round(weightKg * (actObj.factor >= 1.55 ? 1.4 : 1.0));

  let weightDeltaText = "You are right inside the healthy weight range.";
  if (rawBmi < tUnder) {
    weightDeltaText = `About ${formatWeight(minKg - weightKg)} below the healthy range.`;
  } else if (rawBmi >= tNormal) {
    weightDeltaText = `About ${formatWeight(weightKg - maxKg)} above the healthy range.`;
  }

  let category = "Healthy Weight";
  let percentileText = isYouth ? "5th – 85th percentile" : null;
  let color = "text-emerald-500";
  let badge = "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border-emerald-500/30";
  let badgeLight = "bg-emerald-500/15 text-emerald-700 border-emerald-500/35";
  let badgeDark = "bg-emerald-500/20 text-emerald-300 border-emerald-500/30";
  let advice = "Great balance! Mix Full Body & Calisthenics skill progressions 3–5x/week.";
  let suggestedProgramId = "preset-full-body";
  let suggestedDiff = "medium";
  let suggestedLabel = "Full Body (Medium)";

  if (rawBmi < tUnder) {
    category = "Underweight";
    percentileText = isYouth ? "Below 5th percentile" : null;
    color = "text-sky-500";
    badgeLight = "bg-sky-500/15 text-sky-700 border-sky-500/35";
    badgeDark = "bg-sky-500/20 text-sky-300 border-sky-500/30";
    badge = badgeDark;
    advice = "Focus on bodyweight strength & lean muscle building with steady nutrition.";
    suggestedProgramId = "preset-upper-body";
    suggestedDiff = "easy";
    suggestedLabel = "Upper Body Strength (Easy)";
  } else if (rawBmi >= tNormal && rawBmi < tOver) {
    category = "Overweight";
    percentileText = isYouth ? "85th – 95th percentile" : null;
    color = "text-amber-500";
    badgeLight = "bg-amber-500/15 text-amber-800 border-amber-500/35";
    badgeDark = "bg-amber-500/20 text-amber-300 border-amber-500/30";
    badge = badgeDark;
    advice = "Combine fat-burning Cardio & Full Body sessions 4–5 days a week.";
    suggestedProgramId = "preset-cardio";
    suggestedDiff = "easy";
    suggestedLabel = "Cardio & HIIT (Easy Low-Impact)";
  } else if (rawBmi >= tOver) {
    category = "Obese";
    percentileText = isYouth ? "95th percentile or above" : null;
    color = "text-rose-500";
    badgeLight = "bg-rose-500/15 text-rose-700 border-rose-500/35";
    badgeDark = "bg-rose-500/20 text-rose-300 border-rose-500/30";
    badge = badgeDark;
    advice = "Start with joint-friendly Easy Full Body or Warm-Up routines and build consistency.";
    suggestedProgramId = "preset-full-body";
    suggestedDiff = "easy";
    suggestedLabel = "Full Body (Easy Low-Impact)";
  }

  return {
    bmi,
    rawBmi,
    weightKg: Number(weightKg.toFixed(1)),
    parsedAge: Math.floor(parsedAge),
    isYouth,
    isChildCautioned: parsedAge < 16,
    thresholds,
    category,
    percentileText,
    color,
    badge,
    badgeLight,
    badgeDark,
    minHealthyText: formatWeight(minKg),
    maxHealthyText: formatWeight(maxKg),
    weightDeltaText,
    markerPct,
    gaugeSegments,
    bmr,
    tdee,
    cutCals,
    bulkCals,
    bodyFat,
    waterLiters,
    proteinGrams,
    advice,
    suggestedProgramId,
    suggestedDiff,
    suggestedLabel,
  };
}
