// Hanging, bar, ring & pole rigs.
// Pure data/config — zero React/JSX dependencies.

export const HANGING_RIGS = {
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
};
