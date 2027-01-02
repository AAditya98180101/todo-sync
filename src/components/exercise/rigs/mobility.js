// Mobility, yoga & stretching rigs.
// Pure data/config — zero React/JSX dependencies.

export const MOBILITY_RIGS = {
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
};
