// Complete 100+ No-Equipment Exercise Library & Tiered Programs (8 / 10 / 12)

export const DIFFICULTIES = {
  easy: {
    label: "Easy",
    desc: "8 exercises • 30s / 20s rest • 2 rounds",
    workSec: 30,
    reps: 10,
    restSec: 20,
    rounds: 2,
    xpMult: 1,
    color: "from-emerald-500 to-teal-500",
    badge: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
  },
  medium: {
    label: "Medium",
    desc: "10 exercises • 40s / 15s rest • 3 rounds",
    workSec: 40,
    reps: 14,
    restSec: 15,
    rounds: 3,
    xpMult: 1.5,
    color: "from-amber-500 to-orange-500",
    badge: "bg-amber-500/20 text-amber-300 border-amber-500/30",
  },
  hard: {
    label: "Hard",
    desc: "12 exercises • 45s / 12s rest • 3 rounds",
    workSec: 45,
    reps: 16,
    restSec: 12,
    rounds: 3,
    xpMult: 2,
    color: "from-rose-500 to-pink-600",
    badge: "bg-rose-500/20 text-rose-300 border-rose-500/30",
  },
};

export const COVER_THEMES = [
  { id: "violet", label: "Neon Violet", cls: "from-violet-600 via-indigo-600 to-blue-600" },
  { id: "emerald", label: "Cyber Mint", cls: "from-emerald-500 via-teal-600 to-cyan-600" },
  { id: "fire", label: "Blaze Orange", cls: "from-orange-500 via-rose-500 to-pink-600" },
  { id: "fuchsia", label: "Hyper Pink", cls: "from-fuchsia-600 via-purple-600 to-indigo-600" },
  { id: "ocean", label: "Deep Ocean", cls: "from-blue-600 via-cyan-600 to-teal-500" },
  { id: "gold", label: "Solar Gold", cls: "from-amber-500 via-orange-500 to-red-500" },
  { id: "sky", label: "Cool Sky", cls: "from-sky-500 via-blue-600 to-indigo-600" },
  { id: "teal", label: "Zen Teal", cls: "from-teal-500 via-emerald-600 to-green-600" },
];

export const POSE_OPTIONS = [
  { id: "jumping_jacks", label: "Jumping / Cardio" },
  { id: "pushups", label: "Push-up / Chest" },
  { id: "squats", label: "Squat / Legs" },
  { id: "lunges", label: "Lunge / Lower" },
  { id: "plank", label: "Plank / Core" },
  { id: "crunches", label: "Crunches / Abs" },
  { id: "back_superman", label: "Superman / Back" },
  { id: "mountain_climbers", label: "Mountain Climbers" },
  { id: "burpees", label: "Burpees / HIIT" },
  { id: "stretch", label: "Stretch / Mobility" },
];

export const STUDIO_CATEGORIES = [
  "All",
  "Full Body",
  "Upper Body",
  "Lower Body",
  "Abs & Core",
  "Back & Posture",
  "Cardio & HIIT",
  "Warm-Up",
  "Cool-Down",
];

function inferPose(name) {
  const n = name.toLowerCase();
  if (n.includes("burpee") || n.includes("frogger")) return "burpees";
  if (n.includes("climber")) return "mountain_climbers";
  if (n.includes("step jack") || n.includes("side step")) return "jumping_jacks";
  if (n.includes("push-up") || n.includes("dip") || n.includes("tricep")) return "pushups";
  if (n.includes("squat") || n.includes("wall sit") || n.includes("deadlift")) return "squats";
  if (n.includes("lunge") || n.includes("skater") || n.includes("step-up") || n.includes("step up")) return "lunges";
  if (n.includes("plank") || n.includes("bear crawl") || n.includes("bird-dog") || n.includes("crab")) return "plank";
  if (
    n.includes("stretch") ||
    n.includes("pose") ||
    n.includes("roll") ||
    n.includes("circle") ||
    n.includes("swing") ||
    n.includes("opener") ||
    n.includes("thread") ||
    n.includes("cat-cow") ||
    n.includes("chin tuck") ||
    n.includes("hug") ||
    n.includes("angel") ||
    n.includes("twist") && n.includes("spinal")
  )
    return "stretch";
  if (
    n.includes("superman") ||
    n.includes("back extension") ||
    n.includes("prone") ||
    n.includes("cobra") ||
    n.includes("scapular") ||
    n.includes("thoracic")
  )
    return "back_superman";
  if (
    n.includes("crunch") ||
    n.includes("bug") ||
    n.includes("v-up") ||
    n.includes("hollow") ||
    n.includes("boat") ||
    n.includes("wiper") ||
    n.includes("kick") ||
    n.includes("bridge") ||
    n.includes("leg raise") ||
    n.includes("leg drop") ||
    n.includes("toe touch") ||
    n.includes("clamshell") ||
    n.includes("hydrant") ||
    n.includes("pump") ||
    n.includes("l-sit") ||
    n.includes("candlestick") ||
    n.includes("heel touch") ||
    n.includes("knee tuck")
  )
    return "crunches";
  return "jumping_jacks";
}

function inferIsTimed(name, category) {
  if (category === "Warm-Up" || category === "Cool-Down") return true;
  const n = name.toLowerCase();
  const timedKeywords = [
    "hold",
    "plank",
    "wall sit",
    "march",
    "jacks",
    "climber",
    "high knees",
    "butt kick",
    "shadow boxing",
    "fast feet",
    "jump rope",
    "shuffle",
    "sprint",
    "crawl",
    "flutter",
    "scissor",
    "boat pose",
    "swimmer",
    "stretch",
    "pose",
    "circle",
    "roll",
    "swing",
    "side steps",
    "jog",
    "saw",
  ];
  return timedKeywords.some((kw) => n.includes(kw));
}

function inferLowImpact(name) {
  const n = name.toLowerCase();
  const highImpact = [
    "jump",
    "hop",
    "burpee",
    "sprint",
    "plyo",
    "clap",
    "explosive",
    "tuck",
    "broad",
    "frogger",
    "high knees",
    "climber",
    "skater",
    "jacks",
  ];
  if (n.includes("step-back") || n.includes("step jacks") || n.includes("low-impact") || n.includes("low impact") || n.includes("chin tuck") || n.includes("knee tuck")) {
    return true;
  }
  return !highImpact.some((kw) => n.includes(kw));
}

function makeExercise(name, category, difficulty = "medium", idx = 0) {
  const cfg = DIFFICULTIES[difficulty] || DIFFICULTIES.medium;
  const isTimed = inferIsTimed(name, category);
  const lowImpact = inferLowImpact(name);
  const pose = inferPose(name);
  const isMobility = category === "Warm-Up" || category === "Cool-Down";

  return {
    id: `${category.toLowerCase().replace(/[^a-z]/g, "")}-${difficulty}-${idx}-${name
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "")
      .slice(0, 12)}`,
    name,
    category,
    muscle: category,
    difficulty,
    mode: isTimed ? "seconds" : "reps",
    value: isMobility ? 30 : isTimed ? cfg.workSec : cfg.reps,
    sets: isMobility ? 1 : cfg.rounds,
    rest: isMobility ? 10 : cfg.restSec,
    lowImpact,
    pose,
    tip: isMobility
      ? "Move smoothly, breathe deeply, and never force a painful range."
      : isTimed
      ? "Keep steady breathing and solid form for the full timer."
      : "Control every rep with a strong core and full range of motion.",
  };
}

const RAW_PROGRAMS = [
  {
    id: "preset-full-body",
    name: "Full Body",
    subtitle: "8 Easy • 10 Medium • 12 Hard full-body moves",
    tag: "Full Body",
    gradient: COVER_THEMES[0].cls,
    pose: "jumping_jacks",
    tiers: {
      easy: [
        "Marching in Place",
        "Step Jacks",
        "Bodyweight Squats",
        "Wall or Knee Push-ups",
        "Glute Bridges",
        "Bird-Dog",
        "Standing Knee-to-Elbow",
        "Dead Bug",
      ],
      medium: [
        "Jumping Jacks",
        "Bodyweight Squats",
        "Standard Push-ups",
        "Reverse Lunges",
        "Mountain Climbers",
        "Glute Bridge March",
        "Walkouts (Inchworms)",
        "Forearm Plank",
        "Squat to Calf Raise",
        "Superman Hold",
      ],
      hard: [
        "Full Burpees (with Push-up)",
        "Jump Squats",
        "Plyo / Clap Push-ups",
        "Jumping Lunges",
        "Spider-Man Push-ups",
        "Inchworm to Push-up",
        "Burpee Tuck Jumps",
        "Bear Crawl",
        "High Knees",
        "Hollow Body Hold",
        "Broad Jumps",
        "Push-up to Side Plank",
      ],
    },
  },
  {
    id: "preset-upper-body",
    name: "Upper Body",
    subtitle: "Chest, shoulders & arms — zero equipment",
    tag: "Upper Body",
    gradient: COVER_THEMES[4].cls,
    pose: "pushups",
    tiers: {
      easy: [
        "Arm Circles (Forward & Back)",
        "Wall Push-ups",
        "Incline Push-ups (hands on sturdy chair/bed)",
        "Knee Push-ups",
        "Floor Tricep Dips (Bent Knees)",
        "Wall Angels",
        "Knee Plank Shoulder Taps",
        "Standing Chest Squeeze (Prayer Pulse)",
      ],
      medium: [
        "Standard Push-ups",
        "Wide-Grip Push-ups",
        "Pike Push-ups",
        "Floor Tricep Dips (Straight Legs)",
        "High Plank Shoulder Taps",
        "Plank Up-Downs (Commandos)",
        "Staggered Push-ups",
        "Bodyweight Tricep Floor Extensions",
        "Bear Crawl Shoulder Taps",
        "Reverse Plank (Bent Knees)",
      ],
      hard: [
        "Diamond Push-ups",
        "Archer Push-ups",
        "Decline Push-ups",
        "Decline Pike Push-ups",
        "Dive Bomber Push-ups",
        "Hindu Push-ups",
        "Explosive / Clap Push-ups",
        "Pseudo Planche Push-ups",
        "Push-up to Side Plank",
        "Dolphin Push-ups",
        "Spider-Man Push-ups",
        "Typewriter Push-ups",
      ],
    },
  },
  {
    id: "preset-lower-body",
    name: "Lower Body",
    subtitle: "Legs & glutes strength and explosive power",
    tag: "Lower Body",
    gradient: COVER_THEMES[1].cls,
    pose: "squats",
    tiers: {
      easy: [
        "Bodyweight Squats",
        "Glute Bridges",
        "Wall Sit",
        "Standing Calf Raises",
        "Side-Lying Leg Lifts",
        "Donkey Kicks",
        "Fire Hydrants",
        "Clamshells",
      ],
      medium: [
        "Sumo Squats",
        "Reverse Lunges",
        "Forward Lunges",
        "Curtsy Lunges",
        "Side (Lateral) Lunges",
        "Single-Leg Glute Bridges",
        "Squat Pulses",
        "Bodyweight Single-Leg Romanian Deadlift",
        "Frog Pumps",
        "Squat to Calf Raise",
      ],
      hard: [
        "Jump Squats",
        "Jumping Lunges",
        "Pistol Squats (Single-Leg)",
        "Bulgarian Split Squats (back foot elevated)",
        "Cossack Squats",
        "Single-Leg Calf Raises",
        "Frog Jumps",
        "Tuck Jumps",
        "Wall Sit with Heel Raises",
        "Broad Jumps",
        "Skater Hops",
        "Sprinter Lunges (Lunge to Jump Knee Drive)",
      ],
    },
  },
  {
    id: "preset-abs",
    name: "Abs & Core",
    subtitle: "Core stability, sculpting & endurance",
    tag: "Abs & Core",
    gradient: COVER_THEMES[2].cls,
    pose: "crunches",
    tiers: {
      easy: [
        "Dead Bug",
        "Knee Plank",
        "Basic Crunches",
        "Heel Touches (Penguin Crunches)",
        "Glute Bridge Hold",
        "Seated Knee Tucks",
        "Bird-Dog",
        "Lying Bent-Knee Leg Drops",
      ],
      medium: [
        "Forearm Plank",
        "Bicycle Crunches",
        "Russian Twists",
        "Lying Leg Raises",
        "Flutter Kicks",
        "Scissor Kicks",
        "Reverse Crunches",
        "Toe Touches",
        "Side Plank Hold",
        "Boat Pose (Navasana)",
      ],
      hard: [
        "V-Ups",
        "Hollow Body Hold",
        "Hollow Body Rocks",
        "Windshield Wipers (Floor)",
        "Plank Jacks",
        "Side Plank with Hip Dips",
        "Spider-Man Plank",
        "Star Plank",
        "Candlestick Raises",
        "Mountain Climber Twists",
        "Plank Saw",
        "Floor L-Sit Hold",
      ],
    },
  },
  {
    id: "preset-back",
    name: "Back & Posture",
    subtitle: "Spine strength & desk-posture fix",
    tag: "Back & Posture",
    gradient: COVER_THEMES[3].cls,
    pose: "back_superman",
    tiers: {
      easy: [
        "Cat-Cow Stretch",
        "Wall Angels",
        "Chin Tucks",
        "Standing Chest Opener",
        "Scapular (Shoulder Blade) Squeezes",
        "Child's Pose with Reach",
        "Thread the Needle",
        "Prone Cobra (Hands on Floor)",
      ],
      medium: [
        "Superman Hold",
        "Prone Y-T-W Raises",
        "Bird-Dog",
        "Floor Back Extensions",
        "Open-Book Thoracic Twist",
        "Reverse Plank (Bent Knees)",
        "Prone Snow Angels (Slow)",
        "Quadruped Thoracic Rotation",
        "Glute Bridge with Overhead Reach",
        "Wall Slide Hold",
      ],
      hard: [
        "Superman Swimmers",
        "Reverse Snow Angels",
        "Bird-Dog Crunches",
        "Back Extension Pulses",
        "Full Reverse Plank",
        "Dolphin Push-ups",
        "Prone W-to-Y Press",
        "Superman Lat Pull-Downs",
        "Plank with Alternating Arm Raise",
        "Crab Reach",
        "Hollow-to-Superman Rolls",
        "Bridge Hold (Wheel Prep)",
      ],
    },
  },
  {
    id: "preset-cardio",
    name: "Cardio & HIIT",
    subtitle: "Fat burn, stamina & explosive conditioning",
    tag: "Cardio & HIIT",
    gradient: COVER_THEMES[5].cls,
    pose: "burpees",
    tiers: {
      easy: [
        "Marching in Place",
        "Step Jacks",
        "Low-Impact Butt Kicks",
        "Side Steps with Arm Reach",
        "Light Shadow Boxing",
        "Standing Knee-to-Elbow",
        "Step-Back Burpees (No Jump)",
        "Fast Feet (Low Impact)",
      ],
      medium: [
        "Jumping Jacks",
        "High Knees",
        "Fast Butt Kicks",
        "Skater Hops",
        "Mountain Climbers",
        "Squat to Knee Drive",
        "Half Burpees (No Push-up)",
        "Invisible Jump Rope",
        "Fast Shadow Boxing (Jab-Cross)",
        "Lateral Shuffle (Side-to-Side)",
      ],
      hard: [
        "Full Burpees",
        "Sprint in Place",
        "Star Jumps",
        "Tuck Jumps",
        "Broad Jumps",
        "Cross-Body Mountain Climbers",
        "Jump Squats",
        "Jumping Lunges",
        "Froggers (Squat Thrusts)",
        "Explosive Speed Skaters",
        "180-Degree Jump Squats",
        "Burpee Broad Jumps",
      ],
    },
  },
];

const WARMUP_LIST = [
  ["Neck Rolls", "easy"],
  ["Shoulder Rolls", "easy"],
  ["Arm Swings (Cross-Body)", "easy"],
  ["Wrist Circles", "easy"],
  ["Torso Twists", "easy"],
  ["Hip Circles", "easy"],
  ["Standing Leg Swings — Front & Back", "easy"],
  ["Standing Leg Swings — Side to Side", "easy"],
  ["Ankle Circles", "easy"],
  ["Butt Kicks (Slow Jog)", "easy"],
  ["High Knee Hugs", "easy"],
  ["World's Greatest Stretch", "medium"],
];

const COOLDOWN_LIST = [
  ["Standing Quad Stretch", "easy"],
  ["Seated Hamstring Stretch", "easy"],
  ["Butterfly Inner-Thigh Stretch", "easy"],
  ["Figure-4 Glute Stretch", "easy"],
  ["Pigeon Pose", "medium"],
  ["Kneeling Hip Flexor Stretch", "easy"],
  ["Cobra Abdominal Stretch", "easy"],
  ["Child's Pose", "easy"],
  ["Seated Spinal Twist", "easy"],
  ["Lying Knee-to-Chest Stretch", "easy"],
  ["Tricep Overhead Stretch", "easy"],
  ["Cross-Body Shoulder Stretch", "easy"],
  ["Doorway / Wall Chest Stretch", "easy"],
  ["Standing Calf Stretch", "easy"],
];

export const PROGRAMS = [
  ...RAW_PROGRAMS.map((p) => ({
    ...p,
    tieredExercises: {
      easy: p.tiers.easy.map((n, i) => makeExercise(n, p.tag, "easy", i)),
      medium: p.tiers.medium.map((n, i) => makeExercise(n, p.tag, "medium", i)),
      hard: p.tiers.hard.map((n, i) => makeExercise(n, p.tag, "hard", i)),
    },
  })),
  {
    id: "preset-warmup",
    name: "Warm-Up & Mobility",
    subtitle: "12 dynamic moves to prime joints & muscles",
    tag: "Warm-Up",
    gradient: COVER_THEMES[6].cls,
    pose: "stretch",
    exercises: WARMUP_LIST.map(([n, d], i) => makeExercise(n, "Warm-Up", d, i)),
  },
  {
    id: "preset-cooldown",
    name: "Cool-Down & Stretch",
    subtitle: "14 static stretches for recovery & flexibility",
    tag: "Cool-Down",
    gradient: COVER_THEMES[7].cls,
    pose: "stretch",
    exercises: COOLDOWN_LIST.map(([n, d], i) => makeExercise(n, "Cool-Down", d, i)),
  },
];

// Build deduplicated 100+ Exercise Library for Workout Studio
const seen = new Set();
export const EXERCISE_LIBRARY = [];

for (const prog of PROGRAMS) {
  const allFromProg = prog.tieredExercises
    ? [
        ...prog.tieredExercises.easy,
        ...prog.tieredExercises.medium,
        ...prog.tieredExercises.hard,
      ]
    : prog.exercises || [];

  for (const ex of allFromProg) {
    const key = ex.name.toLowerCase().trim();
    if (!seen.has(key)) {
      seen.add(key);
      EXERCISE_LIBRARY.push(ex);
    }
  }
}

export function getProgramExercises(workout, difficultyKey = "medium") {
  if (!workout) return [];
  if (workout.tieredExercises) {
    return workout.tieredExercises[difficultyKey] || workout.tieredExercises.medium;
  }
  const base = workout.exercises || [];
  if (workout.tag === "Warm-Up" || workout.tag === "Cool-Down") {
    return base;
  }
  const cfg = DIFFICULTIES[difficultyKey] || DIFFICULTIES.medium;
  return base.map((ex) => ({
    ...ex,
    sets: Math.max(1, ex.sets || cfg.rounds),
    value: ex.value || (ex.mode === "seconds" ? cfg.workSec : cfg.reps),
    rest: ex.rest || cfg.restSec,
  }));
}