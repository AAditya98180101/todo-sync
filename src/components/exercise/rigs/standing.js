// Standing lower-body & cardio rigs.
// Pure data/config — zero React/JSX dependencies.

export const STANDING_RIGS = {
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
};
