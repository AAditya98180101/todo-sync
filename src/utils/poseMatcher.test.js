import { describe, it, expect } from "vitest";
import { PROGRAMS, EXERCISE_LIBRARY } from "../exerciseLibrary.js";
import { CALI_SKILLS } from "../data/calisthenicsGuide.js";
import { POSE_RIGS } from "../components/exercise/poseRigs.js";
import {
  POSE_META,
  EXPLICIT_EXERCISE_POSE_MAP,
  resolvePoseKey,
} from "./poseMatcher.js";

const RIG_KEYS = new Set(Object.keys(POSE_RIGS));

function collectAllExercises() {
  const items = [];

  for (const prog of PROGRAMS) {
    const progExercises = prog.tieredExercises
      ? [
          ...(prog.tieredExercises.easy || []),
          ...(prog.tieredExercises.medium || []),
          ...(prog.tieredExercises.hard || []),
        ]
      : prog.exercises || [];

    for (const ex of progExercises) {
      items.push({
        source: `PROGRAMS:${prog.id}`,
        id: ex.id,
        name: ex.name,
        category: ex.category || prog.tag || "",
        pose: ex.pose,
      });
    }
  }

  for (const ex of EXERCISE_LIBRARY) {
    items.push({
      source: "EXERCISE_LIBRARY",
      id: ex.id,
      name: ex.name,
      category: ex.category || "",
      pose: ex.pose,
    });
  }

  for (const skill of CALI_SKILLS) {
    items.push({
      source: `CALI_SKILLS:${skill.track}`,
      id: skill.id,
      name: skill.name,
      category: skill.track || "",
      pose: skill.pose,
    });
  }

  return items;
}

describe("poseMatcher & poseRigs integrity", () => {
  it("keeps every POSE_META key backed by an actual rig in poseRigs.js", () => {
    const missing = Object.keys(POSE_META).filter((key) => !RIG_KEYS.has(key));
    expect(missing).toEqual([]);
  });

  it("keeps every EXPLICIT_EXERCISE_POSE_MAP value backed by an actual rig", () => {
    const invalid = Object.entries(EXPLICIT_EXERCISE_POSE_MAP)
      .filter(([, rigKey]) => !RIG_KEYS.has(rigKey))
      .map(([name, rigKey]) => `${name} -> ${rigKey}`);
    expect(invalid).toEqual([]);
  });

  it("resolves every workout & calisthenics exercise to a valid rig key", () => {
    const all = collectAllExercises();
    expect(all.length).toBeGreaterThan(100);

    const failures = [];
    for (const ex of all) {
      const resolved = resolvePoseKey(ex.pose, ex.name, ex.category, ex.id);
      if (!resolved || !RIG_KEYS.has(resolved)) {
        failures.push(`${ex.source} "${ex.name}" -> ${String(resolved)}`);
      }
    }

    expect(failures).toEqual([]);
  });

  it("maps key posture exercises to biomechanically accurate rigs", () => {
    const chestSqueeze = resolvePoseKey(
      undefined,
      "Standing Chest Squeeze (Prayer Pulse)",
      "Upper Body"
    );
    expect(chestSqueeze).not.toBe("pushups");
    expect(chestSqueeze).not.toBe("plank");
    expect(RIG_KEYS.has(chestSqueeze)).toBe(true);

    const armCircles = resolvePoseKey(
      undefined,
      "Arm Circles (Forward & Back)",
      "Warm-Up"
    );
    expect(armCircles).not.toBe("pushups");
    expect(armCircles).not.toBe("plank");
    expect(RIG_KEYS.has(armCircles)).toBe(true);

    const tuckFrontLever = resolvePoseKey(
      undefined,
      "Tuck Front Lever Hold",
      "skills",
      "skill-4"
    );
    expect(tuckFrontLever).toBe("front_lever");
    expect(POSE_META[tuckFrontLever].prop).toBe("bar");

    const wallPlank = resolvePoseKey(
      undefined,
      "Wall Plank & Walk-Up",
      "skills",
      "skill-2"
    );
    expect(wallPlank).toBe("wall_plank");
    expect(POSE_META[wallPlank].prop).toBe("wall");

    const proneCobra = resolvePoseKey(
      undefined,
      "Prone Cobra (Hands on Floor)",
      "Back & Posture"
    );
    expect(proneCobra).toBe("cobra");
    expect(RIG_KEYS.has(proneCobra)).toBe(true);
  });
});
