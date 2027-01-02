import { describe, it, expect } from "vitest";
import {
  calculateBmiData,
  convertBmiProfileUnit,
  getBmiGaugeSegments,
} from "./bmi.js";

describe("bmi utils", () => {
  it("returns null for missing or out-of-range inputs", () => {
    expect(calculateBmiData({ heightCm: 170, weight: 65, age: "" })).toBeNull();
    expect(calculateBmiData({ heightCm: 170, weight: 65, age: 1 })).toBeNull();
    expect(calculateBmiData({ heightCm: 30, weight: 65, age: 25 })).toBeNull();
    expect(calculateBmiData({ heightCm: 170, weight: 0, age: 25 })).toBeNull();
    expect(calculateBmiData({ unit: "imperial", heightFt: 0, heightIn: 5, weight: 150, age: 25 })).toBeNull();
  });

  it("applies Asian vs standard adult cutoffs correctly", () => {
    const asian = calculateBmiData({
      unit: "metric",
      heightCm: 170,
      weight: 69, // BMI ~23.9
      age: 26,
      gender: "male",
      activity: "moderate",
      useAsianCutoffs: true,
    });
    const standard = calculateBmiData({
      unit: "metric",
      heightCm: 170,
      weight: 69,
      age: 26,
      gender: "male",
      activity: "moderate",
      useAsianCutoffs: false,
    });

    expect(asian.bmi).toBeCloseTo(23.9, 1);
    expect(asian.category).toBe("Overweight");
    expect(standard.category).toBe("Healthy Weight");
    expect(asian.cutCals).toBeLessThan(asian.tdee);
    expect(asian.bulkCals).toBeGreaterThan(asian.tdee);
  });

  it("uses CDC youth percentile cutoffs for ages under 20", () => {
    const youth = calculateBmiData({
      unit: "metric",
      heightCm: 160,
      weight: 50,
      age: 14,
      gender: "female",
    });
    expect(youth.isYouth).toBe(true);
    expect(youth.isChildCautioned).toBe(true);
    expect(youth.percentileText).toBe("5th – 85th percentile");
    expect(youth.category).toBe("Healthy Weight");
  });

  it("converts between metric and imperial profiles and computes gauge segments summing to 100%", () => {
    const metric = { unit: "metric", heightCm: "180", weight: "80" };
    const imp = convertBmiProfileUnit(metric, "imperial");
    expect(imp.unit).toBe("imperial");
    expect(Number(imp.heightFt)).toBe(5);
    expect(Number(imp.weight)).toBeCloseTo(176, -1);

    const back = convertBmiProfileUnit(imp, "metric");
    expect(back.unit).toBe("metric");
    expect(Number(back.heightCm)).toBeGreaterThanOrEqual(179);

    const seg = getBmiGaugeSegments([18.5, 23, 25]);
    expect(seg.under + seg.healthy + seg.over + seg.obese).toBeCloseTo(100, 5);
  });
});
