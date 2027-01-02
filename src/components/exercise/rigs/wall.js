// Wall-supported strength & mobility rigs.
// Pure data/config — zero React/JSX dependencies.

export const WALL_RIGS = {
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
};
