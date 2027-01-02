// Dip, bench & parallette support rigs.
// Pure data/config — zero React/JSX dependencies.

export const DIPS_RIGS = {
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
};
