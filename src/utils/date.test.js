import { describe, it, expect } from "vitest";
import {
  BS_MONTH_DAYS,
  BS_YEARS,
  adKeyToBs,
  adKeyToUtc,
  bsToAdKey,
  formatBsDateEn,
  getNextAlarmAt,
  getNextDueDate,
  normalizeRepeat,
  parseNaturalTask,
  toNpDigits,
} from "./date.js";

describe("date utils — AD/BS Nepali Patro conversion", () => {
  it("converts the epoch boundary 2023-04-14 <-> 2080-01-01 BS", () => {
    const bs = adKeyToBs("2023-04-14");
    expect(bs).toEqual({
      year: 2080,
      month: 0,
      day: 1,
      monthEn: "Baisakh",
      monthNp: "बैशाख",
    });
    expect(bsToAdKey(2080, 0, 1)).toBe("2023-04-14");
  });

  it("handles year rollover between Chaitra 2080 and Baisakh 2081 (2024-04-12 -> 2024-04-13)", () => {
    expect(adKeyToBs("2024-04-12")).toMatchObject({ year: 2080, month: 11, day: 30 });
    expect(adKeyToBs("2024-04-13")).toMatchObject({ year: 2081, month: 0, day: 1 });
    expect(bsToAdKey(2081, 0, 1)).toBe("2024-04-13");
  });

  it("round-trips every year start in BS_YEARS cleanly", () => {
    for (const yr of BS_YEARS) {
      const ad = bsToAdKey(yr, 0, 1);
      expect(ad).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(adKeyToBs(ad)).toMatchObject({ year: yr, month: 0, day: 1 });
      expect(BS_MONTH_DAYS[yr]).toHaveLength(12);
    }
  });

  it("returns null for out-of-range and invalid AD/BS inputs", () => {
    expect(adKeyToBs("2023-04-13")).toBeNull(); // before epoch
    expect(adKeyToBs("2040-01-01")).toBeNull(); // after 2090 BS
    expect(adKeyToBs("bad-date")).toBeNull();
    expect(adKeyToBs(null)).toBeNull();
    expect(Number.isNaN(adKeyToUtc("2025-13-01"))).toBe(true);
    expect(bsToAdKey(2079, 0, 1)).toBeNull();
    expect(bsToAdKey(2081, 12, 1)).toBeNull();
    expect(bsToAdKey(2081, 0, 0)).toBeNull();
  });

  it("formats Nepali digits and English BS labels", () => {
    expect(toNpDigits(2083)).toBe("२०८३");
    expect(formatBsDateEn("2023-04-14")).toBe("1 Baisakh 2080 BS");
    expect(formatBsDateEn("2000-01-01")).toBe("");
  });
});

describe("date utils — repeats and natural task parsing", () => {
  it("normalizes repeat values and advances alarms", () => {
    expect(normalizeRepeat(true)).toBe("daily");
    expect(normalizeRepeat("WEEKDAYS")).toBe("weekdays");
    expect(normalizeRepeat("yearly")).toBe("");
    expect(getNextAlarmAt("2027-01-01T07:30", "2027-01-02")).toBe("2027-01-02T07:30");
    expect(getNextAlarmAt("", "2027-01-02")).toBe("");
    expect(getNextDueDate("2027-01-01", "")).toBe("");
  });

  it("parses flags, repeat, and time from natural language text", () => {
    const parsed = parseNaturalTask("Important study sprint tomorrow at 6:30 pm daily");
    expect(parsed.important).toBe(true);
    expect(parsed.repeat).toBe("daily");
    expect(parsed.alarmAt).toMatch(/T18:30$/);
    expect(parsed.title.toLowerCase()).toContain("study sprint");
  });
});
