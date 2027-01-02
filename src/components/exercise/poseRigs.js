// Pure data/config for all biomechanical exercise rigs.
// Zero React/JSX dependencies so rig edits can never break Exercise state.
// Every key in POSE_META (src/utils/poseMatcher.js) must have an exact entry in POSE_RIGS.

export const VIEW_BOX = "0 0 120 110";

export const DEFAULT_TEMPO = "2.2s ease-in-out infinite";

/**
 * Equipment prop type catalog:
 * - pullup_bar: { barY, leftX, rightX, floorY }
 * - low_bar: { barX, barY, floorY }
 * - vertical_pole: { x, topY, bottomY }
 * - wall: { side: "left" | "right", floorY }
 * - box_bench: { x, y, w, h }
 * - parallel_bars: { y, leftX, rightX, floorY }
 * - parallettes: { y, floorY, x1, x2 }
 */
export const POSE_RIGS = {
  // ================================================================
  // 1. FLOOR PRESSING / HORIZONTAL
  // ================================================================
  pushups: {
    tempo: "2.2s ease-in-out infinite",
    floor: { cx: 62, y: 90, rx: 46, lineHalfW: 52, shadowAnim: "rigPushShadow 2.2s ease-in-out infinite" },
    props: [],
    parts: [
      {
        type: "group",
        pivot: "18px 86px",
        anim: "rigPushBody 2.2s infinite",
        children: [
          { type: "limb", x1: 42, y1: 68, x2: 20, y2: 85, w1: 9.6, w2: 6, colorKey: "shortsFar" },
          {
            type: "group",
            pivot: "80px 52px",
            anim: "rigPushUpperArm 2.2s infinite",
            children: [
              { type: "limb", x1: 80, y1: 52, x2: 82, y2: 69, w1: 7.4, w2: 5.8, colorKey: "skinFar" },
              {
                type: "group",
                pivot: "82px 69px",
                anim: "rigPushForearm 2.2s infinite",
                children: [
                  { type: "limb", x1: 82, y1: 69, x2: 84, y2: 86, w1: 5.8, w2: 4.8, colorKey: "skinFar" },
                ],
              },
            ],
          },
          { type: "path", d: "M 86 46 C 89 51, 86 58, 79 60 L 42 69 C 35 70, 32 64, 34 58 L 76 45 C 80 44, 83 44, 86 46 Z", fillKey: "shirt" },
          { type: "ellipse", cx: 74, cy: 54, rx: 7.5, ry: 4.2, transform: "rotate(-14 74 54)", fillKey: "muscle", muscleBadge: true, muscleAnim: "exMuscleGlow 2.2s ease-in-out infinite" },
          { type: "path", d: "M 46 57 L 31 61 C 28 63, 28 69, 32 71 L 47 69 Z", fillKey: "shorts" },
          { type: "limb", x1: 38, y1: 67, x2: 28, y2: 76, w1: 10.2, w2: 8, colorKey: "shorts" },
          { type: "limb", x1: 28, y1: 76, x2: 18, y2: 86, w1: 7.8, w2: 5.6, colorKey: "skin" },
          { type: "shoe", x: 17, y: 86.5, flip: true, angle: -10 },
          { type: "limb", x1: 82, y1: 48, x2: 91, y2: 41, w1: 6.6, w2: 5.8, colorKey: "skin" },
          { type: "head", cx: 94, cy: 39, r: 8.2, profile: "side" },
          {
            type: "group",
            pivot: "78px 54px",
            anim: "rigPushUpperArm 2.2s infinite",
            children: [
              { type: "limb", x1: 78, y1: 54, x2: 76, y2: 70, w1: 8.6, w2: 6.4, colorKey: "skin", muscleGlow: true, muscleColor: "#38bdf8" },
              {
                type: "group",
                pivot: "76px 70px",
                anim: "rigPushForearm 2.2s infinite",
                children: [
                  { type: "limb", x1: 76, y1: 70, x2: 79, y2: 86.5, w1: 6.4, w2: 5, colorKey: "skin" },
                  { type: "ellipse", cx: 81, cy: 88, rx: 4.6, ry: 2.2, fillKey: "skin" },
                ],
              },
            ],
          },
        ],
      },
    ],
  },

  incline_pushup: {
    tempo: "2.2s ease-in-out infinite",
    floor: { cx: 56, y: 94, rx: 44, lineHalfW: 50, shadowAnim: "rigPushShadow 2.2s ease-in-out infinite" },
    props: [{ type: "box_bench", x: 76, y: 62, w: 28, h: 32 }],
    parts: [
      {
        type: "group",
        pivot: "18px 90px",
        anim: "rigWallPushBody 2.2s ease-in-out infinite",
        children: [
          { type: "limb", x1: 44, y1: 66, x2: 18, y2: 90, w1: 9.8, w2: 5.8, colorKey: "shorts" },
          { type: "shoe", x: 17, y: 90.5, flip: true, angle: -20 },
          { type: "path", d: "M 78 36 C 82 41, 79 48, 72 52 L 42 68 C 36 70, 32 64, 34 58 L 69 36 C 72 34, 75 34, 78 36 Z", fillKey: "shirt" },
          { type: "ellipse", cx: 64, cy: 48, rx: 7, ry: 3.8, transform: "rotate(-30 64 48)", fillKey: "muscle", muscleBadge: true, muscleAnim: "exMuscleGlow 2.2s ease-in-out infinite" },
          { type: "path", d: "M 46 58 L 32 63 L 34 72 L 48 68 Z", fillKey: "shorts" },
          { type: "limb", x1: 74, y1: 43, x2: 84, y2: 62, w1: 8.2, w2: 5.4, colorKey: "skin", muscleGlow: true, muscleColor: "#38bdf8" },
          { type: "ellipse", cx: 85, cy: 62, rx: 4.2, ry: 2.2, fillKey: "skin" },
          { type: "head", cx: 84, cy: 30, r: 8, profile: "side" },
        ],
      },
    ],
  },

  decline_pushup: {
    tempo: "2.2s ease-in-out infinite",
    floor: { cx: 62, y: 94, rx: 44, lineHalfW: 50, shadowAnim: "rigPushShadow 2.2s ease-in-out infinite" },
    props: [{ type: "box_bench", x: 10, y: 66, w: 26, h: 28 }],
    parts: [
      {
        type: "group",
        pivot: "26px 64px",
        anim: "rigPushBody 2.2s ease-in-out infinite",
        children: [
          { type: "limb", x1: 50, y1: 62, x2: 24, y2: 63, w1: 9.8, w2: 5.8, colorKey: "shorts" },
          { type: "shoe", x: 22, y: 63, flip: true, angle: 4 },
          { type: "path", d: "M 88 58 C 90 63, 86 69, 80 70 L 46 66 C 40 65, 39 59, 43 54 L 81 55 C 85 55, 87 56, 88 58 Z", fillKey: "shirt" },
          { type: "ellipse", cx: 74, cy: 62, rx: 7, ry: 3.8, fillKey: "muscle", muscleBadge: true, muscleAnim: "exMuscleGlow 2.2s ease-in-out infinite" },
          { type: "limb", x1: 82, y1: 64, x2: 82, y2: 78, w1: 8.2, w2: 6, colorKey: "skin", muscleGlow: true, muscleColor: "#38bdf8" },
          { type: "limb", x1: 82, y1: 78, x2: 84, y2: 91, w1: 6, w2: 4.8, colorKey: "skin" },
          { type: "ellipse", cx: 86, cy: 92, rx: 4.6, ry: 2.2, fillKey: "skin" },
          { type: "head", cx: 96, cy: 54, r: 8, profile: "side" },
        ],
      },
    ],
  },

  pike_pushup: {
    tempo: "2.2s ease-in-out infinite",
    floor: { cx: 60, y: 94, rx: 44, lineHalfW: 50 },
    props: [],
    parts: [
      { type: "limb", x1: 48, y1: 34, x2: 22, y2: 90, w1: 10.8, w2: 6, colorKey: "shorts" },
      { type: "shoe", x: 20, y: 90.5, flip: true, angle: -14 },
      {
        type: "group",
        pivot: "84px 90px",
        anim: "rigPikePress 2.2s ease-in-out infinite",
        children: [
          { type: "path", d: "M 52 32 C 56 30, 62 34, 62 39 L 80 62 C 80 67, 72 71, 67 66 L 46 42 C 44 38, 47 34, 52 32 Z", fillKey: "shirt" },
          { type: "ellipse", cx: 64, cy: 52, rx: 7, ry: 4, transform: "rotate(52 64 52)", fillKey: "muscle", muscleBadge: true, muscleAnim: "exMuscleGlow 2.2s ease-in-out infinite" },
          { type: "limb", x1: 76, y1: 63, x2: 84, y2: 90, w1: 8, w2: 5.2, colorKey: "skin", muscleGlow: true, muscleColor: "#38bdf8" },
          { type: "ellipse", cx: 86, cy: 91.5, rx: 4.6, ry: 2.2, fillKey: "skin" },
          { type: "head", cx: 84, cy: 70, r: 7.6, profile: "side" },
        ],
      },
    ],
  },

  // ================================================================
  // 2. HANGING / BAR / RINGS
  // ================================================================
  pullup: {
    tempo: "2.2s ease-in-out infinite",
    floor: { cx: 60, y: 98, rx: 36, lineHalfW: 48 },
    props: [{ type: "pullup_bar", barY: 14, leftX: 20, rightX: 100, floorY: 98 }],
    parts: [
      { type: "circle", cx: 43, cy: 14, r: 3.4, fillKey: "skin" },
      { type: "circle", cx: 77, cy: 14, r: 3.4, fillKey: "skin" },
      { type: "limb", x1: 43, y1: 14, x2: 46, y2: 34, w1: 6.8, w2: 7.4, colorKey: "skin", muscleGlow: true, muscleColor: "#22d3ee" },
      { type: "limb", x1: 77, y1: 14, x2: 74, y2: 34, w1: 6.8, w2: 7.4, colorKey: "skin", muscleGlow: true, muscleColor: "#22d3ee" },
      {
        type: "group",
        pivot: "60px 44px",
        anim: "rigPullTorso 2.2s ease-in-out infinite",
        children: [
          { type: "limb", x1: 46, y1: 30, x2: 48, y2: 40, w1: 7.8, w2: 8.2, colorKey: "skin", muscleGlow: true, muscleColor: "#22d3ee" },
          { type: "limb", x1: 74, y1: 30, x2: 72, y2: 40, w1: 7.8, w2: 8.2, colorKey: "skin", muscleGlow: true, muscleColor: "#22d3ee" },
          { type: "path", d: "M 46 36 C 50 32, 70 32, 74 36 C 77 40, 75 48, 72 56 L 69 66 C 67 69, 53 69, 51 66 L 48 56 C 45 48, 43 40, 46 36 Z", fillKey: "shirt" },
          { type: "ellipse", cx: 60, cy: 48, rx: 9, ry: 6, fillKey: "muscle", muscleBadge: true, muscleAnim: "exMuscleGlow 2.2s ease-in-out infinite" },
          { type: "path", d: "M 49 62 L 71 62 L 69 74 L 51 74 Z", fillKey: "shorts" },
          { type: "limb", x1: 54, y1: 72, x2: 52, y2: 90, w1: 9.4, w2: 6.2, colorKey: "skin" },
          { type: "limb", x1: 66, y1: 72, x2: 68, y2: 90, w1: 9.4, w2: 6.2, colorKey: "skin" },
          { type: "shoe", x: 50, y: 91, flip: true },
          { type: "shoe", x: 70, y: 91 },
          { type: "head", cx: 60, cy: 26, r: 7.8, profile: "front" },
        ],
      },
    ],
  },

  dead_hang: {
    tempo: "2.8s ease-in-out infinite",
    floor: { cx: 60, y: 98, rx: 34, lineHalfW: 48 },
    props: [{ type: "pullup_bar", barY: 12, leftX: 20, rightX: 100, floorY: 98 }],
    parts: [
      { type: "circle", cx: 46, cy: 12, r: 3.4, fillKey: "skin" },
      { type: "circle", cx: 74, cy: 12, r: 3.4, fillKey: "skin" },
      { type: "limb", x1: 46, y1: 12, x2: 49, y2: 38, w1: 6.4, w2: 7.8, colorKey: "skin", muscleGlow: true, muscleColor: "#38bdf8" },
      { type: "limb", x1: 74, y1: 12, x2: 71, y2: 38, w1: 6.4, w2: 7.8, colorKey: "skin", muscleGlow: true, muscleColor: "#38bdf8" },
      {
        type: "group",
        pivot: "60px 38px",
        anim: "rigHangBreath 2.8s ease-in-out infinite",
        children: [
          { type: "path", d: "M 47 36 C 51 32, 69 32, 73 36 L 70 64 L 50 64 Z", fillKey: "shirt" },
          { type: "path", d: "M 50 61 L 70 61 L 68 72 L 52 72 Z", fillKey: "shorts" },
          { type: "limb", x1: 55, y1: 70, x2: 54, y2: 92, w1: 9, w2: 6, colorKey: "skin" },
          { type: "limb", x1: 65, y1: 70, x2: 66, y2: 92, w1: 9, w2: 6, colorKey: "skin" },
          { type: "shoe", x: 52, y: 93, flip: true },
          { type: "shoe", x: 68, y: 93 },
          { type: "head", cx: 60, cy: 29, r: 7.8, profile: "front" },
        ],
      },
    ],
  },

  hanging_leg_raise: {
    tempo: "2.1s ease-in-out infinite",
    floor: { cx: 60, y: 98, rx: 36, lineHalfW: 48 },
    props: [{ type: "pullup_bar", barY: 12, leftX: 20, rightX: 100, floorY: 98 }],
    parts: [
      { type: "limb", x1: 54, y1: 12, x2: 52, y2: 36, w1: 6.6, w2: 7.8, colorKey: "skin" },
      { type: "circle", cx: 54, cy: 12, r: 3.4, fillKey: "skin" },
      { type: "path", d: "M 45 34 L 58 34 L 56 62 L 43 60 Z", fillKey: "shirt" },
      { type: "ellipse", cx: 50, cy: 52, rx: 4.5, ry: 7, fillKey: "muscle", muscleBadge: true, muscleAnim: "exMuscleGlow 2.1s ease-in-out infinite" },
      { type: "path", d: "M 43 58 L 57 59 L 56 69 L 42 68 Z", fillKey: "shorts" },
      { type: "head", cx: 57, cy: 27, r: 7.5, profile: "side" },
      {
        type: "group",
        pivot: "50px 64px",
        anim: "rigHangLegRaise 2.1s ease-in-out infinite",
        children: [
          { type: "limb", x1: 50, y1: 64, x2: 52, y2: 90, w1: 9.8, w2: 6, colorKey: "skin", muscleGlow: true, muscleColor: "#22d3ee" },
          { type: "shoe", x: 55, y: 91 },
        ],
      },
    ],
  },

  front_lever: {
    tempo: "2.6s ease-in-out infinite",
    floor: { cx: 60, y: 96, rx: 42, lineHalfW: 50 },
    props: [{ type: "pullup_bar", barY: 16, leftX: 18, rightX: 102, floorY: 96 }],
    parts: [
      { type: "limb", x1: 48, y1: 16, x2: 44, y2: 52, w1: 6.4, w2: 7.8, colorKey: "skin", muscleGlow: true, muscleColor: "#38bdf8" },
      { type: "circle", cx: 48, cy: 16, r: 3.4, fillKey: "skin" },
      {
        type: "group",
        pivot: "44px 52px",
        anim: "rigLeverHold 2.6s ease-in-out infinite",
        children: [
          { type: "path", d: "M 38 48 L 68 48 C 72 50, 72 57, 68 59 L 38 58 Z", fillKey: "shirt" },
          { type: "ellipse", cx: 54, cy: 53, rx: 10, ry: 3.8, fillKey: "muscle", muscleBadge: true, muscleAnim: "exMuscleGlow 2.6s ease-in-out infinite" },
          { type: "path", d: "M 65 48 L 78 48 L 78 59 L 65 59 Z", fillKey: "shorts" },
          { type: "limb", x1: 76, y1: 53, x2: 104, y2: 53, w1: 9.4, w2: 5.6, colorKey: "skin" },
          { type: "shoe", x: 106, y: 53, angle: -10 },
          { type: "head", cx: 30, cy: 52, r: 7.6, profile: "side" },
        ],
      },
    ],
  },

  muscle_up: {
    tempo: "2.2s ease-in-out infinite",
    floor: { cx: 60, y: 98, rx: 36, lineHalfW: 48 },
    props: [{ type: "pullup_bar", barY: 54, leftX: 20, rightX: 100, floorY: 98 }],
    parts: [
      { type: "circle", cx: 43, cy: 54, r: 3.4, fillKey: "skin" },
      { type: "circle", cx: 77, cy: 54, r: 3.4, fillKey: "skin" },
      {
        type: "group",
        pivot: "60px 54px",
        anim: "rigPullTorso 2.2s ease-in-out infinite",
        children: [
          { type: "limb", x1: 43, y1: 54, x2: 47, y2: 36, w1: 6.4, w2: 7.6, colorKey: "skin", muscleGlow: true, muscleColor: "#22d3ee" },
          { type: "limb", x1: 77, y1: 54, x2: 73, y2: 36, w1: 6.4, w2: 7.6, colorKey: "skin", muscleGlow: true, muscleColor: "#22d3ee" },
          { type: "path", d: "M 47 30 C 52 26, 68 26, 73 30 L 70 58 L 50 58 Z", fillKey: "shirt" },
          { type: "ellipse", cx: 60, cy: 42, rx: 8.5, ry: 5.5, fillKey: "muscle", muscleBadge: true, muscleAnim: "exMuscleGlow 2.2s ease-in-out infinite" },
          { type: "path", d: "M 50 54 L 70 54 L 68 65 L 52 65 Z", fillKey: "shorts" },
          { type: "limb", x1: 55, y1: 63, x2: 54, y2: 86, w1: 9, w2: 5.8, colorKey: "skin" },
          { type: "limb", x1: 65, y1: 63, x2: 66, y2: 86, w1: 9, w2: 5.8, colorKey: "skin" },
          { type: "shoe", x: 52, y: 87, flip: true },
          { type: "shoe", x: 68, y: 87 },
          { type: "head", cx: 60, cy: 19, r: 7.8, profile: "front" },
        ],
      },
    ],
  },

  inverted_row: {
    tempo: "2.2s ease-in-out infinite",
    floor: { cx: 60, y: 94, rx: 44, lineHalfW: 50 },
    props: [{ type: "low_bar", barX: 44, barY: 46, floorY: 94 }],
    parts: [
      { type: "circle", cx: 44, cy: 46, r: 3.4, fillKey: "skin" },
      { type: "limb", x1: 44, y1: 46, x2: 44, y2: 64, w1: 6.4, w2: 7.4, colorKey: "skin", muscleGlow: true, muscleColor: "#38bdf8" },
      {
        type: "group",
        pivot: "98px 90px",
        anim: "rigRowBody 2.2s ease-in-out infinite",
        children: [
          { type: "limb", x1: 44, y1: 58, x2: 44, y2: 66, w1: 7.4, w2: 7.8, colorKey: "skin", muscleGlow: true, muscleColor: "#38bdf8" },
          { type: "path", d: "M 38 60 L 66 72 C 69 75, 67 82, 62 82 L 34 71 C 31 68, 33 61, 38 60 Z", fillKey: "shirt" },
          { type: "ellipse", cx: 50, cy: 70, rx: 8, ry: 3.8, transform: "rotate(22 50 70)", fillKey: "muscle", muscleBadge: true, muscleAnim: "exMuscleGlow 2.2s ease-in-out infinite" },
          { type: "path", d: "M 60 71 L 72 76 L 70 85 L 58 81 Z", fillKey: "shorts" },
          { type: "limb", x1: 69, y1: 80, x2: 98, y2: 90, w1: 9.4, w2: 5.6, colorKey: "skin" },
          { type: "shoe", x: 100, y: 90, angle: 18 },
          { type: "head", cx: 28, cy: 60, r: 7.6, profile: "side" },
        ],
      },
    ],
  },

  human_flag: {
    tempo: "2.8s ease-in-out infinite",
    floor: { cx: 60, y: 98, rx: 40, lineHalfW: 50 },
    props: [{ type: "vertical_pole", x: 22, topY: 8, bottomY: 98 }],
    parts: [
      {
        type: "group",
        pivot: "22px 46px",
        anim: "rigFlagHold 2.8s ease-in-out infinite",
        children: [
          { type: "limb", x1: 22, y1: 28, x2: 46, y2: 42, w1: 6.2, w2: 7.6, colorKey: "skin", muscleGlow: true, muscleColor: "#22d3ee" },
          { type: "limb", x1: 22, y1: 62, x2: 46, y2: 52, w1: 6.2, w2: 7.6, colorKey: "skin", muscleGlow: true, muscleColor: "#38bdf8" },
          { type: "circle", cx: 22, cy: 28, r: 3.2, fillKey: "skin" },
          { type: "circle", cx: 22, cy: 62, r: 3.2, fillKey: "skin" },
          { type: "path", d: "M 45 40 L 73 41 L 73 53 L 45 53 Z", fillKey: "shirt" },
          { type: "ellipse", cx: 59, cy: 47, rx: 9, ry: 4, fillKey: "muscle", muscleBadge: true, muscleAnim: "exMuscleGlow 2.8s ease-in-out infinite" },
          { type: "path", d: "M 70 41 L 82 41 L 82 53 L 70 53 Z", fillKey: "shorts" },
          { type: "limb", x1: 80, y1: 47, x2: 106, y2: 46, w1: 9.4, w2: 5.8, colorKey: "skin" },
          { type: "shoe", x: 108, y: 46 },
          { type: "head", cx: 39, cy: 34, r: 7.2, profile: "front" },
        ],
      },
    ],
  },

  // ================================================================
  // 3. WALL EXERCISES
  // ================================================================
  wall_pushup: {
    tempo: "2.2s ease-in-out infinite",
    floor: { cx: 56, y: 96, rx: 38, lineHalfW: 48 },
    props: [{ type: "wall", side: "right", floorY: 96 }],
    parts: [
      {
        type: "group",
        pivot: "44px 92px",
        anim: "rigWallPushBody 2.2s ease-in-out infinite",
        children: [
          { type: "limb", x1: 58, y1: 58, x2: 44, y2: 92, w1: 9.8, w2: 5.8, colorKey: "shorts" },
          { type: "shoe", x: 45, y: 93 },
          { type: "path", d: "M 60 28 L 72 31 L 64 60 L 52 58 Z", fillKey: "shirt" },
          { type: "limb", x1: 68, y1: 35, x2: 98, y2: 38, w1: 7.8, w2: 5.4, colorKey: "skin", muscleGlow: true, muscleColor: "#38bdf8" },
          { type: "circle", cx: 99, cy: 38, r: 2.8, fillKey: "skin" },
          { type: "head", cx: 66, cy: 20, r: 7.8, profile: "side" },
        ],
      },
    ],
  },

  wall_sit: {
    tempo: "2.4s ease-in-out infinite",
    floor: { cx: 58, y: 96, rx: 38, lineHalfW: 48 },
    props: [{ type: "wall", side: "left", floorY: 96 }],
    parts: [
      {
        type: "group",
        pivot: "28px 66px",
        anim: "rigWallSitBreath 2.4s ease-in-out infinite",
        children: [
          { type: "path", d: "M 22 36 C 24 31, 34 31, 36 36 L 36 62 L 22 62 Z", fillKey: "shirt" },
          { type: "path", d: "M 22 58 L 38 58 L 38 69 L 22 69 Z", fillKey: "shorts" },
          { type: "limb", x1: 32, y1: 63, x2: 64, y2: 63, w1: 11.4, w2: 8.6, colorKey: "shorts", muscleGlow: true, muscleColor: "#22d3ee" },
          { type: "limb", x1: 64, y1: 63, x2: 64, y2: 92, w1: 8.4, w2: 5.8, colorKey: "skin" },
          { type: "shoe", x: 68, y: 93 },
          { type: "limb", x1: 34, y1: 41, x2: 52, y2: 58, w1: 7.2, w2: 5.2, colorKey: "skin" },
          { type: "head", cx: 30, cy: 26, r: 8, profile: "side" },
        ],
      },
    ],
  },

  wall_plank: {
    tempo: "2.6s ease-in-out infinite",
    floor: { cx: 60, y: 94, rx: 42, lineHalfW: 50 },
    props: [{ type: "wall", side: "left", floorY: 94 }],
    parts: [
      {
        type: "group",
        pivot: "86px 90px",
        anim: "rigPlankBreath 2.6s ease-in-out infinite",
        children: [
          { type: "limb", x1: 48, y1: 52, x2: 22, y2: 38, w1: 9.8, w2: 5.8, colorKey: "shorts" },
          { type: "shoe", x: 20, y: 37, flip: true, angle: 45 },
          { type: "path", d: "M 48 46 L 76 62 C 79 66, 74 74, 69 72 L 42 56 Z", fillKey: "shirt" },
          { type: "ellipse", cx: 59, cy: 60, rx: 10, ry: 3.8, transform: "rotate(30 59 60)", fillKey: "muscle", muscleBadge: true, muscleAnim: "exMuscleGlow 2.6s ease-in-out infinite" },
          { type: "limb", x1: 74, y1: 68, x2: 86, y2: 90, w1: 8, w2: 5.4, colorKey: "skin", muscleGlow: true, muscleColor: "#38bdf8" },
          { type: "ellipse", cx: 87, cy: 91.5, rx: 4.4, ry: 2.2, fillKey: "skin" },
          { type: "head", cx: 79, cy: 55, r: 7.6, profile: "side" },
        ],
      },
    ],
  },

  handstand: {
    tempo: "2.4s ease-in-out infinite",
    floor: { cx: 62, y: 96, rx: 36, lineHalfW: 48 },
    props: [{ type: "wall", side: "right", floorY: 96 }],
    parts: [
      {
        type: "group",
        pivot: "76px 92px",
        anim: "rigHandstandPress 2.4s ease-in-out infinite",
        children: [
          { type: "limb", x1: 72, y1: 66, x2: 72, y2: 92, w1: 7.8, w2: 5.6, colorKey: "skin", muscleGlow: true, muscleColor: "#38bdf8" },
          { type: "ellipse", cx: 74, cy: 93.5, rx: 4.8, ry: 2.2, fillKey: "skin" },
          { type: "path", d: "M 64 42 L 80 42 L 78 68 L 66 68 Z", fillKey: "shirt" },
          { type: "ellipse", cx: 72, cy: 56, rx: 6, ry: 8, fillKey: "muscle", muscleBadge: true, muscleAnim: "exMuscleGlow 2.4s ease-in-out infinite" },
          { type: "path", d: "M 64 34 L 80 34 L 80 45 L 64 45 Z", fillKey: "shorts" },
          { type: "limb", x1: 72, y1: 36, x2: 72, y2: 12, w1: 10.2, w2: 6, colorKey: "skin" },
          { type: "shoe", x: 72, y: 10, angle: -90 },
          { type: "head", cx: 66, cy: 76, r: 7.4, profile: "side" },
        ],
      },
    ],
  },

  wall_angels: {
    tempo: "2.8s ease-in-out infinite",
    floor: { cx: 60, y: 98, rx: 30, lineHalfW: 44 },
    props: [{ type: "wall", side: "back", floorY: 98 }],
    parts: [
      { type: "limb", x1: 53, y1: 64, x2: 51, y2: 94, w1: 10.6, w2: 6, colorKey: "shorts" },
      { type: "limb", x1: 67, y1: 64, x2: 69, y2: 94, w1: 10.6, w2: 6, colorKey: "shorts" },
      { type: "shoe", x: 49, y: 95, flip: true },
      { type: "shoe", x: 71, y: 95 },
      {
        type: "group",
        pivot: "47px 36px",
        anim: "rigWallAngelArmL 2.8s ease-in-out infinite",
        children: [
          { type: "limb", x1: 47, y1: 36, x2: 34, y2: 52, w1: 7.8, w2: 5.6, colorKey: "skin" },
          { type: "limb", x1: 34, y1: 52, x2: 29, y2: 38, w1: 5.6, w2: 4.6, colorKey: "skin" },
        ],
      },
      {
        type: "group",
        pivot: "73px 36px",
        anim: "rigWallAngelArmR 2.8s ease-in-out infinite",
        children: [
          { type: "limb", x1: 73, y1: 36, x2: 86, y2: 52, w1: 7.8, w2: 5.6, colorKey: "skin" },
          { type: "limb", x1: 86, y1: 52, x2: 91, y2: 38, w1: 5.6, w2: 4.6, colorKey: "skin" },
        ],
      },
      { type: "path", d: "M 47 32 C 51 28, 69 28, 73 32 L 70 62 L 50 62 Z", fillKey: "shirt" },
      { type: "path", d: "M 50 58 L 70 58 L 69 69 L 51 69 Z", fillKey: "shorts" },
      { type: "head", cx: 60, cy: 20, r: 8.6, profile: "front" },
    ],
  },

  // ================================================================
  // 4. LOWER BODY / SQUAT & LUNGE
  // ================================================================
  squats: {
    tempo: "2.4s ease-in-out infinite",
    floor: { cx: 60, y: 96, rx: 32, lineHalfW: 46, shadowAnim: "rigSquatShadow 2.4s ease-in-out infinite" },
    props: [],
    parts: [
      {
        type: "group",
        pivot: "56px 62px",
        anim: "rigSquatHip 2.4s infinite",
        children: [
          {
            type: "group",
            pivot: "54px 61px",
            anim: "rigSquatThigh 2.4s infinite",
            children: [
              { type: "limb", x1: 54, y1: 61, x2: 56, y2: 78, w1: 10.8, w2: 8.2, colorKey: "shortsFar" },
              {
                type: "group",
                pivot: "56px 78px",
                anim: "rigSquatShin 2.4s infinite",
                children: [
                  { type: "limb", x1: 56, y1: 78, x2: 58, y2: 93, w1: 7.8, w2: 5.6, colorKey: "skinFar" },
                ],
              },
            ],
          },
          {
            type: "group",
            pivot: "52px 60px",
            anim: "rigSquatTorso 2.4s infinite",
            children: [
              {
                type: "group",
                pivot: "56px 38px",
                anim: "rigSquatArm 2.4s infinite",
                children: [
                  { type: "limb", x1: 56, y1: 38, x2: 56, y2: 52, w1: 7.2, w2: 5.6, colorKey: "skinFar" },
                  {
                    type: "group",
                    pivot: "56px 52px",
                    anim: "rigSquatForearm 2.4s infinite",
                    children: [
                      { type: "limb", x1: 56, y1: 52, x2: 56, y2: 64, w1: 5.4, w2: 4.4, colorKey: "skinFar" },
                    ],
                  },
                ],
              },
              { type: "path", d: "M 48 29 C 56 27, 63 31, 62 39 L 58 61 C 56 65, 44 64, 43 59 L 45 35 C 46 31, 47 30, 48 29 Z", fillKey: "shirt" },
              { type: "path", d: "M 43 56 C 45 54, 57 56, 59 60 L 58 69 C 54 71, 43 70, 41 65 Z", fillKey: "shorts" },
              {
                type: "group",
                pivot: "53px 38px",
                anim: "rigSquatArm 2.4s infinite",
                children: [
                  { type: "limb", x1: 53, y1: 38, x2: 53, y2: 52, w1: 8, w2: 6, colorKey: "skin" },
                  {
                    type: "group",
                    pivot: "53px 52px",
                    anim: "rigSquatForearm 2.4s infinite",
                    children: [
                      { type: "limb", x1: 53, y1: 52, x2: 53, y2: 65, w1: 5.8, w2: 4.6, colorKey: "skin" },
                    ],
                  },
                ],
              },
              { type: "rect", x: 50, y: 22.5, width: 6.2, height: 6.8, rx: 3, fillKey: "skin" },
              { type: "head", cx: 55, cy: 19, r: 8.6, profile: "side" },
            ],
          },
          {
            type: "group",
            pivot: "51px 62px",
            anim: "rigSquatThigh 2.4s infinite",
            children: [
              { type: "limb", x1: 51, y1: 62, x2: 53, y2: 79, w1: 11.8, w2: 8.8, colorKey: "shorts", muscleGlow: true, muscleColor: "#22d3ee" },
              {
                type: "group",
                pivot: "53px 79px",
                anim: "rigSquatShin 2.4s infinite",
                children: [
                  { type: "limb", x1: 53, y1: 79, x2: 56, y2: 93, w1: 8.4, w2: 6, colorKey: "skin" },
                ],
              },
            ],
          },
        ],
      },
      { type: "shoe", x: 61, y: 93.5 },
      { type: "shoe", x: 58, y: 93.8 },
    ],
  },

  pistol_squat: {
    tempo: "2.4s ease-in-out infinite",
    floor: { cx: 58, y: 96, rx: 34, lineHalfW: 48, shadowAnim: "rigSquatShadow 2.4s ease-in-out infinite" },
    props: [],
    parts: [
      {
        type: "group",
        pivot: "50px 64px",
        anim: "rigSquatHip 2.4s infinite",
        children: [
          { type: "limb", x1: 50, y1: 64, x2: 88, y2: 66, w1: 10.2, w2: 6, colorKey: "skin", muscleGlow: true, muscleColor: "#34d399" },
          { type: "shoe", x: 91, y: 66, angle: -12 },
          { type: "path", d: "M 42 32 C 50 30, 56 34, 56 42 L 54 64 L 40 62 Z", fillKey: "shirt" },
          { type: "path", d: "M 40 58 L 55 58 L 54 69 L 39 68 Z", fillKey: "shorts" },
          { type: "limb", x1: 52, y1: 40, x2: 78, y2: 42, w1: 7.4, w2: 5.2, colorKey: "skin" },
          { type: "head", cx: 49, cy: 22, r: 8.2, profile: "side" },
          { type: "limb", x1: 47, y1: 64, x2: 56, y2: 79, w1: 11.4, w2: 8.2, colorKey: "shorts", muscleGlow: true, muscleColor: "#22d3ee" },
          { type: "limb", x1: 56, y1: 79, x2: 49, y2: 93, w1: 8, w2: 5.8, colorKey: "skin" },
        ],
      },
      { type: "shoe", x: 51, y: 93.5 },
    ],
  },

  lunges: {
    tempo: "2.3s ease-in-out infinite",
    floor: { cx: 60, y: 96, rx: 38, lineHalfW: 48, shadowAnim: "rigLungeShadow 2.3s ease-in-out infinite" },
    props: [],
    parts: [
      {
        type: "group",
        pivot: "60px 62px",
        anim: "rigLungeHip 2.3s infinite",
        children: [
          {
            type: "group",
            pivot: "53px 61px",
            anim: "rigLungeBackThigh 2.3s infinite",
            children: [
              { type: "limb", x1: 53, y1: 61, x2: 38, y2: 78, w1: 10.5, w2: 7.8, colorKey: "shortsFar" },
              {
                type: "group",
                pivot: "38px 78px",
                anim: "rigLungeBackShin 2.3s infinite",
                children: [
                  { type: "limb", x1: 38, y1: 78, x2: 26, y2: 92, w1: 7.8, w2: 5.4, colorKey: "skinFar" },
                  { type: "shoe", x: 24, y: 93, flip: true, angle: -14 },
                ],
              },
            ],
          },
          { type: "path", d: "M 50 30 C 58 28, 65 31, 66 37 L 64 60 C 62 64, 51 64, 49 59 L 47 37 C 47 33, 48 31, 50 30 Z", fillKey: "shirt" },
          { type: "path", d: "M 48 56 L 65 56 C 67 59, 66 67, 63 69 L 48 68 C 46 66, 46 59, 48 56 Z", fillKey: "shorts" },
          {
            type: "group",
            pivot: "60px 62px",
            anim: "rigLungeFrontThigh 2.3s infinite",
            children: [
              { type: "limb", x1: 60, y1: 62, x2: 79, y2: 74, w1: 11.8, w2: 8.6, colorKey: "shorts", muscleGlow: true, muscleColor: "#22d3ee" },
              {
                type: "group",
                pivot: "79px 74px",
                anim: "rigLungeFrontShin 2.3s infinite",
                children: [
                  { type: "limb", x1: 79, y1: 74, x2: 82, y2: 92, w1: 8.4, w2: 6, colorKey: "skin" },
                  { type: "shoe", x: 85, y: 93 },
                ],
              },
            ],
          },
          { type: "limb", x1: 50, y1: 38, x2: 38, y2: 53, w1: 7.2, w2: 5.2, colorKey: "skinFar" },
          { type: "limb", x1: 63, y1: 38, x2: 76, y2: 51, w1: 7.8, w2: 5.6, colorKey: "skin" },
          { type: "rect", x: 54, y: 23, width: 6.2, height: 6.8, rx: 3, fillKey: "skin" },
          { type: "head", cx: 57, cy: 19, r: 8.4, profile: "side" },
        ],
      },
    ],
  },

  bulgarian_split_squat: {
    tempo: "2.3s ease-in-out infinite",
    floor: { cx: 60, y: 96, rx: 42, lineHalfW: 50, shadowAnim: "rigLungeShadow 2.3s ease-in-out infinite" },
    props: [{ type: "box_bench", x: 10, y: 68, w: 26, h: 28 }],
    parts: [
      { type: "shoe", x: 24, y: 66, flip: true, angle: 6 },
      { type: "shoe", x: 83, y: 93 },
      {
        type: "group",
        pivot: "60px 60px",
        anim: "rigBulgarianDip 2.3s infinite",
        children: [
          { type: "limb", x1: 56, y1: 60, x2: 38, y2: 72, w1: 10.2, w2: 7.4, colorKey: "shortsFar" },
          { type: "limb", x1: 38, y1: 72, x2: 26, y2: 65, w1: 7.4, w2: 5.4, colorKey: "skinFar" },
          { type: "path", d: "M 52 28 L 66 28 L 65 60 L 51 60 Z", fillKey: "shirt" },
          { type: "path", d: "M 51 56 L 66 56 L 65 67 L 50 67 Z", fillKey: "shorts" },
          { type: "limb", x1: 60, y1: 62, x2: 78, y2: 74, w1: 11.8, w2: 8.4, colorKey: "shorts", muscleGlow: true, muscleColor: "#22d3ee" },
          { type: "limb", x1: 78, y1: 74, x2: 80, y2: 91, w1: 8.2, w2: 5.8, colorKey: "skin" },
          { type: "limb", x1: 60, y1: 37, x2: 68, y2: 54, w1: 7.4, w2: 5.2, colorKey: "skin" },
          { type: "head", cx: 59, cy: 19, r: 8.2, profile: "side" },
        ],
      },
    ],
  },

  calf_raise: {
    tempo: "1.6s ease-in-out infinite",
    floor: { cx: 60, y: 98, rx: 26, lineHalfW: 42 },
    props: [],
    parts: [
      {
        type: "group",
        pivot: "60px 94px",
        anim: "rigCalfRaise 1.6s ease-in-out infinite",
        children: [
          { type: "limb", x1: 54, y1: 62, x2: 54, y2: 94, w1: 10.8, w2: 6.2, colorKey: "shorts", muscleGlow: true, muscleColor: "#34d399" },
          { type: "limb", x1: 66, y1: 62, x2: 66, y2: 94, w1: 10.8, w2: 6.2, colorKey: "shorts", muscleGlow: true, muscleColor: "#34d399" },
          { type: "shoe", x: 52, y: 95, flip: true },
          { type: "shoe", x: 68, y: 95 },
          { type: "path", d: "M 47 31 L 73 31 L 70 62 L 50 62 Z", fillKey: "shirt" },
          { type: "path", d: "M 50 58 L 70 58 L 69 69 L 51 69 Z", fillKey: "shorts" },
          { type: "limb", x1: 48, y1: 36, x2: 44, y2: 62, w1: 7.6, w2: 5.2, colorKey: "skin" },
          { type: "limb", x1: 72, y1: 36, x2: 76, y2: 62, w1: 7.6, w2: 5.2, colorKey: "skin" },
          { type: "head", cx: 60, cy: 20, r: 8.6, profile: "front" },
        ],
      },
    ],
  },

  glute_bridge: {
    tempo: "2.2s ease-in-out infinite",
    floor: { cx: 60, y: 92, rx: 46, lineHalfW: 52 },
    props: [],
    parts: [
      { type: "limb", x1: 64, y1: 64, x2: 82, y2: 58, w1: 11, w2: 8, colorKey: "shorts" },
      { type: "limb", x1: 82, y1: 58, x2: 92, y2: 88, w1: 8, w2: 5.8, colorKey: "skin" },
      { type: "shoe", x: 95, y: 89 },
      {
        type: "group",
        pivot: "28px 84px",
        anim: "rigBridgeLift 2.2s ease-in-out infinite",
        children: [
          { type: "path", d: "M 28 78 L 62 66 C 67 66, 68 74, 62 76 L 30 88 Z", fillKey: "shirt" },
          { type: "ellipse", cx: 52, cy: 74, rx: 8, ry: 4, transform: "rotate(-18 52 74)", fillKey: "emerald", muscleBadge: true, muscleAnim: "exMuscleGlow 2.2s ease-in-out infinite" },
          { type: "limb", x1: 32, y1: 84, x2: 58, y2: 88, w1: 7, w2: 5, colorKey: "skin" },
        ],
      },
      { type: "head", cx: 22, cy: 82, r: 7.6, profile: "side" },
    ],
  },

  // ================================================================
  // 5. CORE / FLOOR
  // ================================================================
  plank: {
    tempo: "2.8s ease-in-out infinite",
    floor: { cx: 62, y: 90, rx: 46, lineHalfW: 52, shadowAnim: "rigPlankShadow 2.8s ease-in-out infinite" },
    props: [],
    parts: [
      {
        type: "group",
        pivot: "60px 70px",
        anim: "rigPlankBreath 2.8s ease-in-out infinite",
        children: [
          { type: "limb", x1: 32, y1: 68, x2: 16, y2: 84, w1: 9.8, w2: 6.2, colorKey: "shortsFar" },
          { type: "path", d: "M 85 51 C 88 56, 86 63, 79 64 L 34 70 C 28 70, 27 64, 30 58 L 76 49 C 80 48, 83 49, 85 51 Z", fillKey: "shirt" },
          { type: "ellipse", cx: 56, cy: 62, rx: 14, ry: 3.8, transform: "rotate(-9 56 62)", fillKey: "muscle", muscleBadge: true, muscleAnim: "exMuscleGlow 2.8s ease-in-out infinite" },
          { type: "path", d: "M 45 57 L 30 60 C 28 63, 28 69, 32 71 L 46 69 Z", fillKey: "shorts" },
          { type: "limb", x1: 32, y1: 68, x2: 15, y2: 86, w1: 10.2, w2: 6.6, colorKey: "skin" },
          { type: "shoe", x: 15, y: 86.8, flip: true, angle: -10 },
          { type: "limb", x1: 80, y1: 56, x2: 78, y2: 83, w1: 8.4, w2: 6.2, colorKey: "skin" },
          { type: "limb", x1: 78, y1: 83, x2: 97, y2: 85, w1: 6.2, w2: 5.2, colorKey: "skin" },
          { type: "head", cx: 93, cy: 46, r: 8.2, profile: "side" },
        ],
      },
    ],
  },

  reverse_plank: {
    tempo: "2.6s ease-in-out infinite",
    floor: { cx: 60, y: 90, rx: 46, lineHalfW: 52 },
    props: [],
    parts: [
      {
        type: "group",
        pivot: "60px 70px",
        anim: "rigPlankBreath 2.6s ease-in-out infinite",
        children: [
          { type: "limb", x1: 34, y1: 56, x2: 26, y2: 86, w1: 7.8, w2: 5.4, colorKey: "skin", muscleGlow: true, muscleColor: "#38bdf8" },
          { type: "ellipse", cx: 26, cy: 87.5, rx: 4.2, ry: 2, fillKey: "skin" },
          { type: "path", d: "M 32 52 L 66 64 C 70 67, 67 74, 62 74 L 28 62 Z", fillKey: "shirt" },
          { type: "ellipse", cx: 48, cy: 64, rx: 10, ry: 3.8, transform: "rotate(20 48 64)", fillKey: "muscle", muscleBadge: true, muscleAnim: "exMuscleGlow 2.6s ease-in-out infinite" },
          { type: "path", d: "M 62 63 L 76 68 L 74 78 L 60 74 Z", fillKey: "shorts" },
          { type: "limb", x1: 72, y1: 73, x2: 100, y2: 86, w1: 10, w2: 5.8, colorKey: "skin" },
          { type: "shoe", x: 102, y: 86.5, angle: 18 },
          { type: "head", cx: 24, cy: 46, r: 7.6, profile: "side" },
        ],
      },
    ],
  },

  crunches: {
    tempo: "2.2s ease-in-out infinite",
    floor: { cx: 62, y: 90, rx: 46, lineHalfW: 52 },
    props: [],
    parts: [
      { type: "limb", x1: 59, y1: 78, x2: 79, y2: 54, w1: 11.4, w2: 8.4, colorKey: "shorts" },
      { type: "limb", x1: 79, y1: 54, x2: 94, y2: 85, w1: 8.4, w2: 5.8, colorKey: "skin" },
      { type: "shoe", x: 97, y: 86.2 },
      {
        type: "group",
        pivot: "57px 79px",
        anim: "rigCrunchTorso 2.2s infinite",
        children: [
          { type: "path", d: "M 34 50 C 39 43, 47 42, 51 48 L 63 73 C 64 78, 55 84, 49 80 L 35 57 C 33 54, 33 52, 34 50 Z", fillKey: "shirt" },
          { type: "ellipse", cx: 50, cy: 65, rx: 6.2, ry: 8.5, transform: "rotate(-24 50 65)", fillKey: "muscle", muscleBadge: true, muscleAnim: "exMuscleGlow 2.2s ease-in-out infinite" },
          { type: "path", d: "M 48 72 L 63 72 L 65 84 L 46 84 Z", fillKey: "shorts" },
          {
            type: "group",
            pivot: "42px 52px",
            anim: "rigCrunchArm 2.2s infinite",
            children: [
              { type: "limb", x1: 42, y1: 52, x2: 58, y2: 44, w1: 7.4, w2: 5.4, colorKey: "skin" },
            ],
          },
          { type: "head", cx: 32, cy: 40, r: 8.2, profile: "side" },
        ],
      },
    ],
  },

  dead_bug: {
    tempo: "2.2s ease-in-out infinite",
    floor: { cx: 60, y: 92, rx: 48, lineHalfW: 52 },
    props: [],
    parts: [
      { type: "path", d: "M 28 76 L 64 76 L 64 88 L 28 88 Z", fillKey: "shirt" },
      { type: "ellipse", cx: 46, cy: 81, rx: 10, ry: 3.8, fillKey: "muscle", muscleBadge: true, muscleAnim: "exMuscleGlow 2.4s ease-in-out infinite" },
      { type: "path", d: "M 60 76 L 74 76 L 74 88 L 60 88 Z", fillKey: "shorts" },
      { type: "head", cx: 20, cy: 78, r: 7.6, profile: "side" },
      {
        type: "group",
        pivot: "36px 76px",
        anim: "rigDeadBugArm 2.2s ease-in-out infinite",
        children: [
          { type: "limb", x1: 36, y1: 76, x2: 36, y2: 44, w1: 7.6, w2: 5.2, colorKey: "skin" },
        ],
      },
      {
        type: "group",
        pivot: "70px 78px",
        anim: "rigDeadBugLeg 2.2s ease-in-out infinite",
        children: [
          { type: "limb", x1: 70, y1: 78, x2: 72, y2: 54, w1: 10, w2: 7.4, colorKey: "shorts" },
          { type: "limb", x1: 72, y1: 54, x2: 92, y2: 54, w1: 7.2, w2: 5.4, colorKey: "skin" },
          { type: "shoe", x: 94, y: 54 },
        ],
      },
    ],
  },

  leg_raise: {
    tempo: "2.2s ease-in-out infinite",
    floor: { cx: 60, y: 92, rx: 48, lineHalfW: 52 },
    props: [],
    parts: [
      { type: "path", d: "M 26 76 L 60 76 L 60 88 L 26 88 Z", fillKey: "shirt" },
      { type: "ellipse", cx: 44, cy: 81, rx: 10, ry: 3.8, fillKey: "muscle", muscleBadge: true, muscleAnim: "exMuscleGlow 2.2s ease-in-out infinite" },
      { type: "path", d: "M 56 76 L 70 76 L 70 88 L 56 88 Z", fillKey: "shorts" },
      { type: "head", cx: 18, cy: 78, r: 7.6, profile: "side" },
      {
        type: "group",
        pivot: "68px 80px",
        anim: "rigLegRaise 2.2s ease-in-out infinite",
        children: [
          { type: "limb", x1: 68, y1: 80, x2: 102, y2: 80, w1: 10.2, w2: 5.8, colorKey: "skin", muscleGlow: true, muscleColor: "#22d3ee" },
          { type: "shoe", x: 104, y: 80 },
        ],
      },
    ],
  },

  russian_twist: {
    tempo: "1.8s ease-in-out infinite",
    floor: { cx: 60, y: 92, rx: 42, lineHalfW: 50 },
    props: [],
    parts: [
      { type: "limb", x1: 58, y1: 78, x2: 78, y2: 62, w1: 10.8, w2: 7.8, colorKey: "shorts" },
      { type: "limb", x1: 78, y1: 62, x2: 94, y2: 76, w1: 7.6, w2: 5.4, colorKey: "skin" },
      { type: "shoe", x: 96, y: 76 },
      {
        type: "group",
        pivot: "56px 80px",
        anim: "rigTwistTorso 1.8s ease-in-out infinite",
        children: [
          { type: "path", d: "M 38 46 L 52 46 L 60 80 L 48 80 Z", fillKey: "shirt" },
          { type: "ellipse", cx: 50, cy: 64, rx: 5.5, ry: 7.5, fillKey: "muscle", muscleBadge: true, muscleAnim: "exMuscleGlow 1.8s ease-in-out infinite" },
          { type: "limb", x1: 48, y1: 52, x2: 68, y2: 58, w1: 7.4, w2: 5.4, colorKey: "skin" },
          { type: "head", cx: 42, cy: 36, r: 8, profile: "side" },
        ],
      },
    ],
  },

  mountain_climbers: {
    tempo: "0.9s ease-in-out infinite",
    floor: { cx: 62, y: 91, rx: 48, lineHalfW: 52 },
    props: [],
    parts: [
      {
        type: "group",
        pivot: "44px 64px",
        anim: "rigClimbHipR 0.9s ease-in-out infinite",
        children: [
          { type: "limb", x1: 44, y1: 64, x2: 30, y2: 76, w1: 10, w2: 7.6, colorKey: "shortsFar" },
          {
            type: "group",
            pivot: "30px 76px",
            anim: "rigClimbKneeR 0.9s ease-in-out infinite",
            children: [
              { type: "limb", x1: 30, y1: 76, x2: 18, y2: 88, w1: 7.4, w2: 5.6, colorKey: "skinFar" },
              { type: "shoe", x: 17, y: 88.5, flip: true },
            ],
          },
        ],
      },
      { type: "path", d: "M 85 45 C 88 50, 86 57, 79 59 L 38 67 C 33 68, 32 61, 35 55 L 77 44 C 81 43, 83 44, 85 45 Z", fillKey: "shirt" },
      { type: "ellipse", cx: 57, cy: 59, rx: 11, ry: 3.4, transform: "rotate(-11 57 59)", fillKey: "muscle", muscleBadge: true, muscleAnim: "exMuscleGlow 0.9s ease-in-out infinite" },
      {
        type: "group",
        pivot: "44px 64px",
        anim: "rigClimbHipL 0.9s ease-in-out infinite",
        children: [
          { type: "limb", x1: 44, y1: 64, x2: 30, y2: 76, w1: 10.8, w2: 8, colorKey: "shorts" },
          {
            type: "group",
            pivot: "30px 76px",
            anim: "rigClimbKneeL 0.9s ease-in-out infinite",
            children: [
              { type: "limb", x1: 30, y1: 76, x2: 18, y2: 88, w1: 7.8, w2: 5.8, colorKey: "skin" },
              { type: "shoe", x: 18, y: 88.5, flip: true },
            ],
          },
        ],
      },
      { type: "limb", x1: 80, y1: 52, x2: 84, y2: 87, w1: 8.4, w2: 5.6, colorKey: "skin" },
      { type: "ellipse", cx: 86, cy: 88.5, rx: 4.4, ry: 2.2, fillKey: "skin" },
      { type: "head", cx: 91, cy: 37, r: 8.2, profile: "side" },
    ],
  },

  back_superman: {
    tempo: "2.4s ease-in-out infinite",
    floor: { cx: 62, y: 90, rx: 46, lineHalfW: 52 },
    props: [],
    parts: [
      {
        type: "group",
        pivot: "52px 74px",
        anim: "rigSupermanLegs 2.4s infinite",
        children: [
          { type: "limb", x1: 50, y1: 74, x2: 18, y2: 62, w1: 10.2, w2: 6.4, colorKey: "skin", muscleGlow: true, muscleColor: "#34d399" },
          { type: "shoe", x: 16, y: 61, flip: true, angle: 20 },
        ],
      },
      {
        type: "group",
        pivot: "56px 72px",
        anim: "rigSupermanTorso 2.4s infinite",
        children: [
          { type: "path", d: "M 44 66 Q 60 80 84 60 L 80 50 Q 60 66 46 58 Z", fillKey: "shirt" },
          { type: "ellipse", cx: 64, cy: 62, rx: 9, ry: 3.6, transform: "rotate(-14 64 62)", fillKey: "emerald", muscleBadge: true, muscleAnim: "exMuscleGlow 2.4s ease-in-out infinite" },
          { type: "limb", x1: 81, y1: 56, x2: 104, y2: 44, w1: 7.8, w2: 5.4, colorKey: "skin" },
          { type: "head", cx: 87, cy: 45, r: 8.2, profile: "side" },
        ],
      },
    ],
  },

  // ================================================================
  // 6. DIPS / ELEVATED SUPPORT
  // ================================================================
  parallel_dip: {
    tempo: "2.2s ease-in-out infinite",
    floor: { cx: 60, y: 98, rx: 36, lineHalfW: 48 },
    props: [{ type: "parallel_bars", y: 46, leftX: 32, rightX: 88, floorY: 98 }],
    parts: [
      { type: "circle", cx: 42, cy: 46, r: 3.2, fillKey: "skin" },
      { type: "circle", cx: 78, cy: 46, r: 3.2, fillKey: "skin" },
      {
        type: "group",
        pivot: "60px 46px",
        anim: "rigDipTorso 2.2s ease-in-out infinite",
        children: [
          { type: "limb", x1: 46, y1: 30, x2: 42, y2: 44, w1: 7.8, w2: 5.8, colorKey: "skin", muscleGlow: true, muscleColor: "#38bdf8" },
          { type: "limb", x1: 74, y1: 30, x2: 78, y2: 44, w1: 7.8, w2: 5.8, colorKey: "skin", muscleGlow: true, muscleColor: "#38bdf8" },
          { type: "path", d: "M 46 28 C 50 24, 70 24, 74 28 L 70 58 L 50 58 Z", fillKey: "shirt" },
          { type: "ellipse", cx: 60, cy: 42, rx: 8.5, ry: 5.5, fillKey: "muscle", muscleBadge: true, muscleAnim: "exMuscleGlow 2.2s ease-in-out infinite" },
          { type: "path", d: "M 50 54 L 70 54 L 68 65 L 52 65 Z", fillKey: "shorts" },
          { type: "limb", x1: 55, y1: 63, x2: 54, y2: 84, w1: 9, w2: 5.8, colorKey: "skin" },
          { type: "limb", x1: 65, y1: 63, x2: 66, y2: 84, w1: 9, w2: 5.8, colorKey: "skin" },
          { type: "shoe", x: 52, y: 85, flip: true },
          { type: "shoe", x: 68, y: 85 },
          { type: "head", cx: 60, cy: 17, r: 7.8, profile: "front" },
        ],
      },
    ],
  },

  bench_dip: {
    tempo: "2.2s ease-in-out infinite",
    floor: { cx: 60, y: 94, rx: 44, lineHalfW: 50 },
    props: [{ type: "box_bench", x: 12, y: 62, w: 28, h: 32 }],
    parts: [
      { type: "circle", cx: 34, cy: 62, r: 3.2, fillKey: "skin" },
      { type: "limb", x1: 54, y1: 76, x2: 92, y2: 88, w1: 10, w2: 5.8, colorKey: "skin" },
      { type: "shoe", x: 95, y: 89 },
      {
        type: "group",
        pivot: "48px 66px",
        anim: "rigBenchDipBody 2.2s ease-in-out infinite",
        children: [
          { type: "limb", x1: 48, y1: 48, x2: 34, y2: 62, w1: 8, w2: 5.6, colorKey: "skin", muscleGlow: true, muscleColor: "#38bdf8" },
          { type: "path", d: "M 42 42 L 54 42 L 56 72 L 42 72 Z", fillKey: "shirt" },
          { type: "path", d: "M 42 68 L 58 68 L 58 78 L 42 78 Z", fillKey: "shorts" },
          { type: "head", cx: 48, cy: 32, r: 7.8, profile: "side" },
        ],
      },
    ],
  },

  l_sit: {
    tempo: "2.6s ease-in-out infinite",
    floor: { cx: 60, y: 94, rx: 42, lineHalfW: 50 },
    props: [{ type: "parallettes", y: 78, floorY: 92, x1: 40, x2: 72 }],
    parts: [
      {
        type: "group",
        pivot: "56px 76px",
        anim: "rigLSitHold 2.6s ease-in-out infinite",
        children: [
          { type: "limb", x1: 50, y1: 44, x2: 48, y2: 78, w1: 8, w2: 5.6, colorKey: "skin", muscleGlow: true, muscleColor: "#38bdf8" },
          { type: "circle", cx: 48, cy: 78, r: 3, fillKey: "skin" },
          { type: "path", d: "M 40 36 L 56 36 L 55 68 L 41 68 Z", fillKey: "shirt" },
          { type: "ellipse", cx: 48, cy: 56, rx: 5.5, ry: 7.5, fillKey: "muscle", muscleBadge: true, muscleAnim: "exMuscleGlow 2.6s ease-in-out infinite" },
          { type: "path", d: "M 40 64 L 57 64 L 57 74 L 40 74 Z", fillKey: "shorts" },
          { type: "limb", x1: 54, y1: 68, x2: 94, y2: 67, w1: 10, w2: 5.8, colorKey: "skin", muscleGlow: true, muscleColor: "#22d3ee" },
          { type: "shoe", x: 96, y: 67 },
          { type: "head", cx: 48, cy: 25, r: 7.8, profile: "side" },
        ],
      },
    ],
  },

  planche: {
    tempo: "2.6s ease-in-out infinite",
    floor: { cx: 60, y: 94, rx: 44, lineHalfW: 50 },
    props: [{ type: "parallettes", y: 78, floorY: 92, x1: 58, x2: 82 }],
    parts: [
      {
        type: "group",
        pivot: "68px 78px",
        anim: "rigPlancheLean 2.6s ease-in-out infinite",
        children: [
          { type: "limb", x1: 76, y1: 48, x2: 68, y2: 78, w1: 8.2, w2: 5.8, colorKey: "skin", muscleGlow: true, muscleColor: "#22d3ee" },
          { type: "circle", cx: 68, cy: 78, r: 3, fillKey: "skin" },
          { type: "path", d: "M 54 42 L 82 42 C 86 44, 86 52, 82 54 L 54 54 Z", fillKey: "shirt" },
          { type: "ellipse", cx: 68, cy: 48, rx: 9, ry: 4, fillKey: "muscle", muscleBadge: true, muscleAnim: "exMuscleGlow 2.6s ease-in-out infinite" },
          { type: "path", d: "M 44 43 L 57 43 L 57 54 L 44 54 Z", fillKey: "shorts" },
          { type: "limb", x1: 46, y1: 48, x2: 16, y2: 50, w1: 9.6, w2: 5.6, colorKey: "skin" },
          { type: "shoe", x: 14, y: 50, flip: true },
          { type: "head", cx: 90, cy: 44, r: 7.8, profile: "side" },
        ],
      },
    ],
  },

  // ================================================================
  // 7. STANDING CARDIO / MOBILITY / YOGA
  // ================================================================
  high_knees: {
    tempo: "0.72s ease-in-out infinite",
    floor: { cx: 60, y: 98, rx: 30, lineHalfW: 44, shadowAnim: "rigJackShadow 0.72s ease-in-out infinite" },
    props: [],
    parts: [
      {
        type: "group",
        pivot: "56px 62px",
        anim: "rigHighKneeR 0.72s ease-in-out infinite",
        children: [
          { type: "limb", x1: 56, y1: 62, x2: 58, y2: 80, w1: 10.8, w2: 8, colorKey: "shortsFar" },
          { type: "limb", x1: 58, y1: 80, x2: 56, y2: 95, w1: 7.8, w2: 5.6, colorKey: "skinFar" },
          { type: "shoe", x: 58, y: 95.5 },
        ],
      },
      {
        type: "group",
        pivot: "60px 62px",
        anim: "rigHighKneeL 0.72s ease-in-out infinite",
        children: [
          { type: "limb", x1: 60, y1: 62, x2: 68, y2: 78, w1: 11.4, w2: 8.4, colorKey: "shorts", muscleGlow: true, muscleColor: "#22d3ee" },
          { type: "limb", x1: 68, y1: 78, x2: 66, y2: 94, w1: 8.2, w2: 5.8, colorKey: "skin" },
          { type: "shoe", x: 69, y: 95 },
        ],
      },
      {
        type: "group",
        pivot: "58px 36px",
        anim: "rigHighKneeArmL 0.72s ease-in-out infinite",
        children: [
          { type: "limb", x1: 58, y1: 36, x2: 46, y2: 52, w1: 7.6, w2: 5.4, colorKey: "skinFar" },
        ],
      },
      { type: "path", d: "M 52 30 L 66 30 L 64 62 L 50 62 Z", fillKey: "shirt" },
      { type: "path", d: "M 50 58 L 65 58 L 64 69 L 50 69 Z", fillKey: "shorts" },
      {
        type: "group",
        pivot: "58px 36px",
        anim: "rigHighKneeArmR 0.72s ease-in-out infinite",
        children: [
          { type: "limb", x1: 58, y1: 36, x2: 72, y2: 50, w1: 8, w2: 5.6, colorKey: "skin" },
        ],
      },
      { type: "head", cx: 59, cy: 19, r: 8.6, profile: "side" },
    ],
  },

  downward_dog: {
    tempo: "3s ease-in-out infinite",
    floor: { cx: 60, y: 94, rx: 46, lineHalfW: 52 },
    props: [],
    parts: [
      {
        type: "group",
        pivot: "60px 92px",
        anim: "rigDownDogBreath 3s ease-in-out infinite",
        children: [
          { type: "limb", x1: 54, y1: 32, x2: 24, y2: 90, w1: 10.2, w2: 6, colorKey: "shorts" },
          { type: "shoe", x: 22, y: 91, flip: true },
          { type: "path", d: "M 50 30 L 60 32 L 78 62 L 66 66 Z", fillKey: "shirt" },
          { type: "ellipse", cx: 64, cy: 48, rx: 6.5, ry: 3.5, transform: "rotate(56 64 48)", fillKey: "emerald", muscleBadge: true, muscleAnim: "exMuscleGlow 3s ease-in-out infinite" },
          { type: "limb", x1: 74, y1: 63, x2: 96, y2: 90, w1: 7.4, w2: 5.2, colorKey: "skin" },
          { type: "ellipse", cx: 98, cy: 91.5, rx: 4.4, ry: 2, fillKey: "skin" },
          { type: "head", cx: 70, cy: 70, r: 7.4, profile: "side" },
        ],
      },
    ],
  },

  cobra: {
    tempo: "3s ease-in-out infinite",
    floor: { cx: 60, y: 92, rx: 46, lineHalfW: 52 },
    props: [],
    parts: [
      { type: "limb", x1: 52, y1: 84, x2: 16, y2: 86, w1: 10.4, w2: 6, colorKey: "shorts" },
      { type: "shoe", x: 14, y: 86.5, flip: true },
      {
        type: "group",
        pivot: "52px 84px",
        anim: "rigCobraLift 3s ease-in-out infinite",
        children: [
          { type: "path", d: "M 52 80 Q 72 78 82 48 L 72 44 Q 64 68 48 72 Z", fillKey: "shirt" },
          { type: "ellipse", cx: 68, cy: 66, rx: 6, ry: 7, transform: "rotate(24 68 66)", fillKey: "emerald", muscleBadge: true, muscleAnim: "exMuscleGlow 3s ease-in-out infinite" },
          { type: "limb", x1: 78, y1: 52, x2: 86, y2: 88, w1: 7.8, w2: 5.2, colorKey: "skin" },
          { type: "ellipse", cx: 88, cy: 89.5, rx: 4.2, ry: 2, fillKey: "skin" },
          { type: "head", cx: 84, cy: 36, r: 7.8, profile: "side" },
        ],
      },
    ],
  },

  childs_pose: {
    tempo: "3.2s ease-in-out infinite",
    floor: { cx: 60, y: 92, rx: 46, lineHalfW: 52 },
    props: [],
    parts: [
      {
        type: "group",
        pivot: "44px 86px",
        anim: "rigDownDogBreath 3.2s ease-in-out infinite",
        children: [
          { type: "limb", x1: 42, y1: 72, x2: 24, y2: 86, w1: 11, w2: 6.8, colorKey: "shorts" },
          { type: "path", d: "M 38 66 Q 58 64 76 76 L 72 86 Q 54 78 36 82 Z", fillKey: "shirt" },
          { type: "limb", x1: 74, y1: 78, x2: 102, y2: 86, w1: 7.4, w2: 5, colorKey: "skin" },
          { type: "head", cx: 76, cy: 70, r: 7.2, profile: "side" },
        ],
      },
    ],
  },

  stretch: {
    tempo: "3.2s ease-in-out infinite",
    floor: { cx: 60, y: 92, rx: 46, lineHalfW: 52 },
    props: [],
    parts: [
      { type: "limb", x1: 44, y1: 84, x2: 96, y2: 86, w1: 11, w2: 6, colorKey: "shorts", muscleGlow: true, muscleColor: "#34d399" },
      { type: "shoe", x: 99, y: 85, angle: -82 },
      { type: "path", d: "M 34 74 L 52 74 L 52 88 L 32 88 Z", fillKey: "shorts" },
      {
        type: "group",
        pivot: "42px 82px",
        anim: "rigStretchFold 3.2s ease-in-out infinite",
        children: [
          { type: "path", d: "M 36 46 L 52 46 L 49 80 L 34 80 Z", fillKey: "shirt" },
          { type: "ellipse", cx: 43, cy: 64, rx: 5, ry: 7.5, fillKey: "emerald", muscleBadge: true, muscleAnim: "exMuscleGlow 3.2s ease-in-out infinite" },
          { type: "limb", x1: 48, y1: 52, x2: 82, y2: 72, w1: 7.6, w2: 5.2, colorKey: "skin" },
          { type: "head", cx: 45, cy: 36, r: 8, profile: "side" },
        ],
      },
    ],
  },

  burpees: {
    tempo: "1.9s cubic-bezier(0.32,0,0.24,1) infinite",
    floor: { cx: 60, y: 98, rx: 32, lineHalfW: 46, shadowAnim: "rigBurpeeShadow 1.9s ease-in-out infinite" },
    props: [],
    parts: [
      {
        type: "group",
        pivot: "60px 84px",
        anim: "rigBurpeeBody 1.9s cubic-bezier(0.32,0,0.24,1) infinite",
        children: [
          { type: "limb", x1: 53, y1: 63, x2: 49, y2: 81, w1: 11.2, w2: 8.4, colorKey: "shorts" },
          { type: "limb", x1: 49, y1: 81, x2: 47, y2: 94, w1: 8.2, w2: 5.8, colorKey: "skin" },
          { type: "shoe", x: 45, y: 95, flip: true },
          { type: "limb", x1: 67, y1: 63, x2: 71, y2: 81, w1: 11.2, w2: 8.4, colorKey: "shorts" },
          { type: "limb", x1: 71, y1: 81, x2: 73, y2: 94, w1: 8.2, w2: 5.8, colorKey: "skin" },
          { type: "shoe", x: 75, y: 95 },
          {
            type: "group",
            pivot: "46px 35px",
            anim: "rigBurpeeArmL 1.9s cubic-bezier(0.32,0,0.24,1) infinite",
            children: [
              { type: "limb", x1: 46, y1: 35, x2: 34, y2: 51, w1: 8, w2: 6, colorKey: "skin" },
              { type: "limb", x1: 34, y1: 51, x2: 29, y2: 66, w1: 6, w2: 4.6, colorKey: "skin" },
            ],
          },
          {
            type: "group",
            pivot: "74px 35px",
            anim: "rigBurpeeArmR 1.9s cubic-bezier(0.32,0,0.24,1) infinite",
            children: [
              { type: "limb", x1: 74, y1: 35, x2: 86, y2: 51, w1: 8, w2: 6, colorKey: "skin" },
              { type: "limb", x1: 86, y1: 51, x2: 91, y2: 66, w1: 6, w2: 4.6, colorKey: "skin" },
            ],
          },
          { type: "path", d: "M 46 31 C 50 28, 70 28, 74 31 C 78 34, 77 41, 74 46 L 70 61 C 69 65, 51 65, 50 61 L 46 46 C 43 41, 42 34, 46 31 Z", fillKey: "shirt" },
          { type: "ellipse", cx: 60, cy: 45, rx: 9, ry: 8, fillKey: "muscle", muscleBadge: true, muscleAnim: "exMuscleGlow 1.9s ease-in-out infinite" },
          { type: "path", d: "M 49 58 L 71 58 C 72 62, 72 67, 68 69 L 61 69 L 60 66 L 59 69 L 52 69 C 48 67, 48 62, 49 58 Z", fillKey: "shorts" },
          { type: "rect", x: 56.5, y: 24, width: 7, height: 7, rx: 3.5, fillKey: "skin" },
          { type: "head", cx: 60, cy: 18.5, r: 8.6, profile: "front" },
        ],
      },
    ],
  },

  jumping_jacks: {
    tempo: "0.92s cubic-bezier(0.45,0.05,0.55,0.95) infinite",
    floor: { cx: 60, y: 98, rx: 30, lineHalfW: 44, shadowAnim: "rigJackShadow 0.92s ease-in-out infinite" },
    props: [],
    parts: [
      {
        type: "group",
        pivot: "60px 96px",
        anim: "rigJackBody 0.92s cubic-bezier(0.45,0.05,0.55,0.95) infinite",
        children: [
          {
            type: "group",
            pivot: "53px 63px",
            anim: "rigJackLegL 0.92s cubic-bezier(0.45,0.05,0.55,0.95) infinite",
            children: [
              { type: "limb", x1: 53, y1: 63, x2: 49, y2: 81, w1: 11.5, w2: 8.5, colorKey: "shorts" },
              { type: "limb", x1: 49, y1: 81, x2: 47, y2: 95, w1: 8.4, w2: 6, colorKey: "skin" },
              { type: "shoe", x: 45, y: 96, flip: true },
            ],
          },
          {
            type: "group",
            pivot: "67px 63px",
            anim: "rigJackLegR 0.92s cubic-bezier(0.45,0.05,0.55,0.95) infinite",
            children: [
              { type: "limb", x1: 67, y1: 63, x2: 71, y2: 81, w1: 11.5, w2: 8.5, colorKey: "shorts" },
              { type: "limb", x1: 71, y1: 81, x2: 73, y2: 95, w1: 8.4, w2: 6, colorKey: "skin" },
              { type: "shoe", x: 75, y: 96 },
            ],
          },
          {
            type: "group",
            pivot: "46px 35px",
            anim: "rigJackArmL 0.92s cubic-bezier(0.45,0.05,0.55,0.95) infinite",
            children: [
              { type: "limb", x1: 46, y1: 35, x2: 34, y2: 51, w1: 8.2, w2: 6.2, colorKey: "skin" },
              { type: "limb", x1: 34, y1: 51, x2: 28, y2: 66, w1: 6.2, w2: 4.8, colorKey: "skin" },
            ],
          },
          {
            type: "group",
            pivot: "74px 35px",
            anim: "rigJackArmR 0.92s cubic-bezier(0.45,0.05,0.55,0.95) infinite",
            children: [
              { type: "limb", x1: 74, y1: 35, x2: 86, y2: 51, w1: 8.2, w2: 6.2, colorKey: "skin" },
              { type: "limb", x1: 86, y1: 51, x2: 92, y2: 66, w1: 6.2, w2: 4.8, colorKey: "skin" },
            ],
          },
          { type: "path", d: "M 46 31 C 50 28, 70 28, 74 31 C 78 34, 77 41, 74 46 L 70 61 C 69 65, 51 65, 50 61 L 46 46 C 43 41, 42 34, 46 31 Z", fillKey: "shirt" },
          { type: "ellipse", cx: 60, cy: 42, rx: 9.5, ry: 5, fillKey: "muscle", muscleBadge: true, muscleAnim: "exMuscleGlow 0.92s ease-in-out infinite" },
          { type: "path", d: "M 55 30 Q 60 35 65 30", stroke: "rgba(255,255,255,0.45)", strokeWidth: 1.5, fillKey: "none" },
          { type: "path", d: "M 49 58 L 71 58 C 72 62, 72 67, 68 69 L 61 69 L 60 66 L 59 69 L 52 69 C 48 67, 48 62, 49 58 Z", fillKey: "shorts" },
          { type: "rect", x: 56.5, y: 24, width: 7, height: 7, rx: 3.5, fillKey: "skin" },
          { type: "head", cx: 60, cy: 18.5, r: 8.6, profile: "front" },
        ],
      },
    ],
  },

  // ================================================================
  // 8. POSTURE-SPECIFIC RIGS (Standing Mobility, Quadruped, Lateral)
  // ================================================================
  standing_stretch: {
    tempo: "2.8s ease-in-out infinite",
    floor: { cx: 60, y: 98, rx: 28, lineHalfW: 44 },
    props: [],
    parts: [
      { type: "limb", x1: 54, y1: 63, x2: 52, y2: 95, w1: 11.2, w2: 6, colorKey: "shorts" },
      { type: "limb", x1: 66, y1: 63, x2: 68, y2: 95, w1: 11.2, w2: 6, colorKey: "shorts" },
      { type: "shoe", x: 50, y: 96, flip: true },
      { type: "shoe", x: 70, y: 96 },
      {
        type: "group",
        pivot: "47px 35px",
        anim: "rigStandArmL 2.8s ease-in-out infinite",
        children: [
          { type: "limb", x1: 47, y1: 35, x2: 33, y2: 49, w1: 8, w2: 5.8, colorKey: "skin", muscleGlow: true, muscleColor: "#34d399" },
          { type: "limb", x1: 33, y1: 49, x2: 26, y2: 37, w1: 5.8, w2: 4.6, colorKey: "skin" },
        ],
      },
      {
        type: "group",
        pivot: "73px 35px",
        anim: "rigStandArmR 2.8s ease-in-out infinite",
        children: [
          { type: "limb", x1: 73, y1: 35, x2: 87, y2: 49, w1: 8, w2: 5.8, colorKey: "skin", muscleGlow: true, muscleColor: "#34d399" },
          { type: "limb", x1: 87, y1: 49, x2: 94, y2: 37, w1: 5.8, w2: 4.6, colorKey: "skin" },
        ],
      },
      { type: "path", d: "M 47 31 C 51 28, 69 28, 73 31 L 70 62 L 50 62 Z", fillKey: "shirt" },
      { type: "ellipse", cx: 60, cy: 42, rx: 9, ry: 4.5, fillKey: "emerald", muscleBadge: true, muscleAnim: "exMuscleGlow 2.8s ease-in-out infinite" },
      { type: "path", d: "M 50 58 L 70 58 L 69 69 L 51 69 Z", fillKey: "shorts" },
      { type: "rect", x: 56.5, y: 24, width: 7, height: 7, rx: 3.5, fillKey: "skin" },
      { type: "head", cx: 60, cy: 18.5, r: 8.6, profile: "front" },
    ],
  },

  quadruped: {
    tempo: "2.4s ease-in-out infinite",
    floor: { cx: 60, y: 92, rx: 46, lineHalfW: 52 },
    props: [],
    parts: [
      { type: "limb", x1: 42, y1: 60, x2: 36, y2: 88, w1: 10.6, w2: 7.4, colorKey: "shortsFar" },
      { type: "limb", x1: 36, y1: 88, x2: 18, y2: 88, w1: 7.2, w2: 5.4, colorKey: "skinFar" },
      { type: "limb", x1: 76, y1: 56, x2: 78, y2: 88, w1: 7.8, w2: 5.2, colorKey: "skinFar" },
      {
        type: "group",
        pivot: "42px 60px",
        anim: "rigQuadrupedLeg 2.4s ease-in-out infinite",
        children: [
          { type: "limb", x1: 42, y1: 60, x2: 14, y2: 60, w1: 10.6, w2: 6, colorKey: "shorts", muscleGlow: true, muscleColor: "#34d399" },
          { type: "shoe", x: 12, y: 60, flip: true },
        ],
      },
      { type: "path", d: "M 38 52 L 80 50 C 84 52, 83 62, 78 63 L 38 64 C 34 63, 34 54, 38 52 Z", fillKey: "shirt" },
      { type: "ellipse", cx: 59, cy: 57, rx: 12, ry: 3.8, fillKey: "muscle", muscleBadge: true, muscleAnim: "exMuscleGlow 2.4s ease-in-out infinite" },
      {
        type: "group",
        pivot: "78px 54px",
        anim: "rigQuadrupedArm 2.4s ease-in-out infinite",
        children: [
          { type: "limb", x1: 78, y1: 54, x2: 102, y2: 52, w1: 7.8, w2: 5.2, colorKey: "skin", muscleGlow: true, muscleColor: "#22d3ee" },
        ],
      },
      { type: "ellipse", cx: 79, cy: 89.5, rx: 4.4, ry: 2, fillKey: "skin" },
      { type: "head", cx: 88, cy: 46, r: 7.8, profile: "side" },
    ],
  },

  side_plank: {
    tempo: "2.6s ease-in-out infinite",
    floor: { cx: 60, y: 92, rx: 46, lineHalfW: 52 },
    props: [],
    parts: [
      { type: "limb", x1: 80, y1: 60, x2: 80, y2: 86, w1: 8.2, w2: 5.6, colorKey: "skin", muscleGlow: true, muscleColor: "#38bdf8" },
      { type: "limb", x1: 80, y1: 86, x2: 96, y2: 88, w1: 5.6, w2: 4.8, colorKey: "skin" },
      {
        type: "group",
        pivot: "16px 88px",
        anim: "rigSidePlankBreath 2.6s ease-in-out infinite",
        children: [
          { type: "limb", x1: 44, y1: 70, x2: 16, y2: 87, w1: 10.4, w2: 6, colorKey: "shorts" },
          { type: "shoe", x: 15, y: 88, flip: true, angle: -18 },
          { type: "path", d: "M 42 64 L 82 52 C 86 55, 85 64, 79 65 L 44 76 C 38 75, 38 66, 42 64 Z", fillKey: "shirt" },
          { type: "ellipse", cx: 62, cy: 64, rx: 12, ry: 3.8, transform: "rotate(-16 62 64)", fillKey: "muscle", muscleBadge: true, muscleAnim: "exMuscleGlow 2.6s ease-in-out infinite" },
          { type: "limb", x1: 78, y1: 56, x2: 78, y2: 28, w1: 7.4, w2: 5.2, colorKey: "skin", muscleGlow: true, muscleColor: "#22d3ee" },
          { type: "head", cx: 90, cy: 48, r: 7.8, profile: "front" },
        ],
      },
    ],
  },

  side_lying: {
    tempo: "2.2s ease-in-out infinite",
    floor: { cx: 60, y: 92, rx: 48, lineHalfW: 52 },
    props: [],
    parts: [
      { type: "limb", x1: 60, y1: 82, x2: 98, y2: 86, w1: 10.2, w2: 6, colorKey: "shortsFar" },
      { type: "shoe", x: 100, y: 86 },
      { type: "path", d: "M 28 74 L 62 76 L 62 88 L 28 88 Z", fillKey: "shirt" },
      { type: "path", d: "M 58 76 L 72 76 L 72 88 L 58 88 Z", fillKey: "shorts" },
      { type: "ellipse", cx: 66, cy: 76, rx: 6, ry: 4, fillKey: "emerald", muscleBadge: true, muscleAnim: "exMuscleGlow 2.2s ease-in-out infinite" },
      { type: "limb", x1: 30, y1: 84, x2: 18, y2: 88, w1: 7.2, w2: 5, colorKey: "skin" },
      { type: "head", cx: 20, cy: 76, r: 7.6, profile: "side" },
      {
        type: "group",
        pivot: "66px 79px",
        anim: "rigSideLyingLeg 2.2s ease-in-out infinite",
        children: [
          { type: "limb", x1: 66, y1: 79, x2: 102, y2: 78, w1: 10.4, w2: 5.8, colorKey: "skin", muscleGlow: true, muscleColor: "#34d399" },
          { type: "shoe", x: 104, y: 78 },
        ],
      },
    ],
  },
};

export const POSE_RIG_KEYS = Object.keys(POSE_RIGS);

/**
 * Returns the exact biomechanical rig config for a pose key.
 * Returns null if unknown so no exercise ever silently falls back to a wrong posture.
 */
export function getPoseRig(poseKey) {
  return POSE_RIGS[poseKey] || null;
}
