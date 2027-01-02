// Barrel module combining all categorized biomechanical exercise rigs.
// Re-exports the exact same POSE_RIGS map, constants, and helpers as the original poseRigs.js.

import { STANDING_RIGS } from "./standing.js";
import { FLOOR_RIGS } from "./floor.js";
import { HANGING_RIGS } from "./hanging.js";
import { WALL_RIGS } from "./wall.js";
import { DIPS_RIGS } from "./dips.js";
import { MOBILITY_RIGS } from "./mobility.js";

export const VIEW_BOX = "0 0 120 110";

export const DEFAULT_TEMPO = "2.2s ease-in-out infinite";

export const POSE_RIGS = {
  ...FLOOR_RIGS,
  ...HANGING_RIGS,
  ...WALL_RIGS,
  ...STANDING_RIGS,
  ...DIPS_RIGS,
  ...MOBILITY_RIGS,
};

export const POSE_RIG_KEYS = Object.keys(POSE_RIGS);

/**
 * Returns the exact biomechanical rig config for a pose key.
 * Returns null if unknown so no exercise ever silently falls back to a wrong posture.
 */
export function getPoseRig(poseKey) {
  return POSE_RIGS[poseKey] || null;
}

export { STANDING_RIGS, FLOOR_RIGS, HANGING_RIGS, WALL_RIGS, DIPS_RIGS, MOBILITY_RIGS };
