// Floor pressing, core, quadruped & lateral rigs.
// Pure data/config — zero React/JSX dependencies.

export const FLOOR_RIGS = {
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
