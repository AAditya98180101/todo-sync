// Single source of truth for exercise pose keys, movement categories, props, and matching.
// Every built-in exercise/skill maps explicitly 1-to-1 to a biomechanically accurate rig + prop.

export const POSE_META = {
  // 1. Floor pressing / horizontal
  pushups: { category: "Floor Pressing", label: "Push-up / Chest", prop: "floor" },
  incline_pushup: { category: "Floor Pressing", label: "Incline Push-up (Box)", prop: "box" },
  decline_pushup: { category: "Floor Pressing", label: "Decline Push-up (Box)", prop: "box" },
  pike_pushup: { category: "Floor Pressing", label: "Pike / Dolphin Push-up", prop: "floor" },

  // 2. Hanging / Bar / Rings
  pullup: { category: "Hanging / Bar / Rings", label: "Pull-up / Chin-up (Bar)", prop: "bar" },
  dead_hang: { category: "Hanging / Bar / Rings", label: "Dead Hang (Bar)", prop: "bar" },
  hanging_leg_raise: { category: "Hanging / Bar / Rings", label: "Hanging Leg Raise (Bar)", prop: "bar" },
  front_lever: { category: "Hanging / Bar / Rings", label: "Front / Back Lever (Bar)", prop: "bar" },
  muscle_up: { category: "Hanging / Bar / Rings", label: "Muscle-Up (Bar)", prop: "bar" },
  inverted_row: { category: "Hanging / Bar / Rings", label: "Australian / Inverted Row (Bar)", prop: "low_bar" },
  human_flag: { category: "Hanging / Bar / Rings", label: "Human Flag (Pole)", prop: "pole" },

  // 3. Wall exercises
  wall_pushup: { category: "Wall Exercises", label: "Wall Push-up (Wall)", prop: "wall" },
  wall_sit: { category: "Wall Exercises", label: "Wall Sit (Wall)", prop: "wall" },
  wall_plank: { category: "Wall Exercises", label: "Wall Plank / Walk-Up (Wall)", prop: "wall" },
  handstand: { category: "Wall Exercises", label: "Handstand / Wall HSPU (Wall)", prop: "wall" },
  wall_angels: { category: "Wall Exercises", label: "Wall Angels / Slide (Wall)", prop: "wall" },

  // 4. Lower body / Squat & Lunge
  squats: { category: "Lower Body / Squat & Lunge", label: "Squat / Legs", prop: "floor" },
  pistol_squat: { category: "Lower Body / Squat & Lunge", label: "Pistol Squat (Single-Leg)", prop: "floor" },
  lunges: { category: "Lower Body / Squat & Lunge", label: "Lunge / Split Squat", prop: "floor" },
  bulgarian_split_squat: { category: "Lower Body / Squat & Lunge", label: "Bulgarian Split Squat (Box)", prop: "box" },
  calf_raise: { category: "Lower Body / Squat & Lunge", label: "Calf Raise", prop: "floor" },
  glute_bridge: { category: "Lower Body / Squat & Lunge", label: "Glute Bridge / Wheel", prop: "floor" },

  // 5. Core / Floor / Quadruped / Lateral
  plank: { category: "Core / Floor", label: "Plank / Core", prop: "floor" },
  side_plank: { category: "Core / Floor", label: "Side Plank / Obliques", prop: "floor" },
  reverse_plank: { category: "Core / Floor", label: "Reverse Plank / Crab", prop: "floor" },
  quadruped: { category: "Core / Floor", label: "Quadruped / All-Fours", prop: "floor" },
  side_lying: { category: "Core / Floor", label: "Side-Lying / Hip Abduction", prop: "floor" },
  crunches: { category: "Core / Floor", label: "Crunches / Hollow / V-Up", prop: "floor" },
  dead_bug: { category: "Core / Floor", label: "Dead Bug", prop: "floor" },
  leg_raise: { category: "Core / Floor", label: "Floor Leg Raises / Kicks", prop: "floor" },
  russian_twist: { category: "Core / Floor", label: "Russian Twist / Boat", prop: "floor" },
  mountain_climbers: { category: "Core / Floor", label: "Mountain Climbers", prop: "floor" },
  back_superman: { category: "Core / Floor", label: "Superman / Back Extension", prop: "floor" },

  // 6. Dips / Elevated Support
  parallel_dip: { category: "Dips / Elevated Support", label: "Parallel Bar / Ring Dip", prop: "pbars" },
  bench_dip: { category: "Dips / Elevated Support", label: "Bench / Floor Dip (Bench)", prop: "bench" },
  l_sit: { category: "Dips / Elevated Support", label: "L-Sit / V-Sit (Parallettes)", prop: "parallettes" },
  planche: { category: "Dips / Elevated Support", label: "Planche / Crow Pose", prop: "parallettes" },

  // 7. Standing Cardio / Mobility / Yoga
  jumping_jacks: { category: "Standing Cardio / Mobility / Yoga", label: "Jumping Jacks / Star Jumps", prop: "floor" },
  high_knees: { category: "Standing Cardio / Mobility / Yoga", label: "High Knees / March / Cardio", prop: "floor" },
  burpees: { category: "Standing Cardio / Mobility / Yoga", label: "Burpees / Jumps / HIIT", prop: "floor" },
  standing_stretch: { category: "Standing Cardio / Mobility / Yoga", label: "Standing Mobility / Warm-Up", prop: "floor" },
  downward_dog: { category: "Standing Cardio / Mobility / Yoga", label: "Downward Dog / Inchworm", prop: "floor" },
  cobra: { category: "Standing Cardio / Mobility / Yoga", label: "Cobra / Upward Dog", prop: "floor" },
  childs_pose: { category: "Standing Cardio / Mobility / Yoga", label: "Child's Pose", prop: "floor" },
  stretch: { category: "Standing Cardio / Mobility / Yoga", label: "Seated / Floor Stretch", prop: "floor" },
};

export const VALID_POSES = new Set(Object.keys(POSE_META));

export const POSE_OPTIONS = Object.entries(POSE_META).map(([id, meta]) => ({
  id,
  label: meta.label,
  category: meta.category,
  prop: meta.prop,
}));

/**
 * Explicit 1-to-1 mapping for EVERY unique exercise/skill name across
 * EXERCISE_LIBRARY (175 entries), all 8 PROGRAMS (Easy/Medium/Hard),
 * and CALI_SKILLS (60 entries) — 233 unique names total.
 * Zero silent generic fallbacks.
 */
export const EXPLICIT_EXERCISE_POSE_MAP = {
  // --- Squats / Lower Body Standing ---
  "180-degree jump squats": "squats",
  "assisted bodyweight squat": "squats",
  "bodyweight single-leg romanian deadlift": "squats",
  "bodyweight squats": "squats",
  "cossack squat": "squats",
  "cossack squats": "squats",
  "deep bodyweight squat": "squats",
  "jump squats": "squats",
  "squat pulses": "squats",
  "squat to knee drive": "squats",
  "sumo squats": "squats",
  "squat to calf raise": "calf_raise",
  "standing calf raises": "calf_raise",
  "single-leg calf raises": "calf_raise",
  "assisted pistol squat": "pistol_squat",
  "dragon pistol / plyo pistol": "pistol_squat",
  "full unassisted pistol squat": "pistol_squat",
  "pistol squats (single-leg)": "pistol_squat",
  "bulgarian split squat": "bulgarian_split_squat",
  "bulgarian split squats (back foot elevated)": "bulgarian_split_squat",
  "curtsy lunges": "lunges",
  "explosive speed skaters": "lunges",
  "forward lunges": "lunges",
  "jumping lunges": "lunges",
  "reverse lunges": "lunges",
  "shrimp squat": "lunges",
  "side (lateral) lunges": "lunges",
  "skater hops": "lunges",
  "split squat / reverse lunge": "lunges",
  "sprinter lunges (lunge to jump knee drive)": "lunges",

  // --- Standing Cardio / Plyo / Burpees ---
  "broad jumps": "burpees",
  "burpee broad jumps": "burpees",
  "burpee tuck jumps": "burpees",
  "frog jumps": "burpees",
  "froggers (squat thrusts)": "burpees",
  "full burpees": "burpees",
  "full burpees (with push-up)": "burpees",
  "half burpees (no push-up)": "burpees",
  "step-back burpees (no jump)": "burpees",
  "tuck jumps": "burpees",
  "jumping jacks": "jumping_jacks",
  "side steps with arm reach": "jumping_jacks",
  "star jumps": "jumping_jacks",
  "step jacks": "jumping_jacks",
  "butt kicks (slow jog)": "high_knees",
  "fast butt kicks": "high_knees",
  "fast feet (low impact)": "high_knees",
  "fast shadow boxing (jab-cross)": "high_knees",
  "high knees": "high_knees",
  "invisible jump rope": "high_knees",
  "lateral shuffle (side-to-side)": "high_knees",
  "light shadow boxing": "high_knees",
  "low-impact butt kicks": "high_knees",
  "marching in place": "high_knees",
  "sprint in place": "high_knees",
  "standing knee-to-elbow": "high_knees",

  // --- Standing Mobility / Warm-Up / Cool-Down ---
  "ankle circles": "standing_stretch",
  "arm circles (forward & back)": "standing_stretch",
  "arm swings (cross-body)": "standing_stretch",
  "chin tucks": "standing_stretch",
  "cross-body shoulder stretch": "standing_stretch",
  "high knee hugs": "standing_stretch",
  "hip circles": "standing_stretch",
  "neck rolls": "standing_stretch",
  "shoulder rolls": "standing_stretch",
  "standing calf stretch": "standing_stretch",
  "standing chest opener": "standing_stretch",
  "standing chest squeeze (prayer pulse)": "standing_stretch",
  "standing leg swings — front & back": "standing_stretch",
  "standing leg swings — side to side": "standing_stretch",
  "standing quad stretch": "standing_stretch",
  "torso twists": "standing_stretch",
  "tricep overhead stretch": "standing_stretch",
  "wrist & shoulder prep flow": "standing_stretch",
  "wrist circles": "standing_stretch",

  // --- Seated / Floor Mobility & Yoga ---
  "butterfly inner-thigh stretch": "stretch",
  "figure-4 glute stretch": "stretch",
  "kneeling hip flexor stretch": "stretch",
  "lying knee-to-chest stretch": "stretch",
  "open-book thoracic twist": "stretch",
  "pigeon pose": "stretch",
  "seated hamstring stretch": "stretch",
  "seated spinal twist": "stretch",
  "world's greatest stretch": "lunges",
  "child's pose": "childs_pose",
  "child's pose with reach": "childs_pose",
  "cobra abdominal stretch": "cobra",
  "prone cobra (hands on floor)": "cobra",
  "inchworm to push-up": "downward_dog",
  "walkouts (inchworms)": "downward_dog",

  // --- Quadruped / All-Fours ---
  "bear crawl": "quadruped",
  "bear crawl shoulder taps": "quadruped",
  "bird-dog": "quadruped",
  "bird-dog crunches": "quadruped",
  "cat-cow stretch": "quadruped",
  "donkey kicks": "quadruped",
  "fire hydrants": "quadruped",
  "quadruped thoracic rotation": "quadruped",
  "thread the needle": "quadruped",

  // --- Push-ups / Floor Pressing ---
  "archer push-up": "pushups",
  "archer push-ups": "pushups",
  "bodyweight tricep floor extensions": "pushups",
  "diamond push-up": "pushups",
  "diamond push-ups": "pushups",
  "explosive / clap push-ups": "pushups",
  "full floor push-up": "pushups",
  "knee push-ups": "pushups",
  "one-arm push-up": "pushups",
  "plyo / clap push-ups": "pushups",
  "pseudo planche push-up": "pushups",
  "pseudo planche push-ups": "pushups",
  "push-up to side plank": "pushups",
  "spider-man push-ups": "pushups",
  "staggered push-ups": "pushups",
  "standard push-ups": "pushups",
  "typewriter push-ups": "pushups",
  "wide-grip push-ups": "pushups",
  "incline push-up": "incline_pushup",
  "incline push-ups (hands on sturdy chair/bed)": "incline_pushup",
  "decline & pike push-up": "decline_pushup",
  "decline pike push-ups": "decline_pushup",
  "decline push-ups": "decline_pushup",
  "dive bomber push-ups": "pike_pushup",
  "dolphin push-ups": "pike_pushup",
  "hindu push-ups": "pike_pushup",
  "pike push-ups": "pike_pushup",

  // --- Planks & Mountain Climbers ---
  "forearm plank": "plank",
  "high plank shoulder taps": "plank",
  "knee plank": "plank",
  "knee plank shoulder taps": "plank",
  "plank jacks": "plank",
  "plank saw": "plank",
  "plank up-downs (commandos)": "plank",
  "plank with alternating arm raise": "plank",
  "rkc forearm plank": "plank",
  "spider-man plank": "plank",
  "side plank hold": "side_plank",
  "side plank with hip dips": "side_plank",
  "star plank": "side_plank",
  "crab reach": "reverse_plank",
  "full reverse plank": "reverse_plank",
  "reverse plank (bent knees)": "reverse_plank",
  "cross-body mountain climbers": "mountain_climbers",
  "mountain climber twists": "mountain_climbers",
  "mountain climbers": "mountain_climbers",

  // --- Supine Floor (Core & Glute Bridges) ---
  "bridge hold (wheel prep)": "glute_bridge",
  "frog pumps": "glute_bridge",
  "glute bridge hold": "glute_bridge",
  "glute bridge march": "glute_bridge",
  "glute bridge with overhead reach": "glute_bridge",
  "glute bridges": "glute_bridge",
  "single-leg glute bridges": "glute_bridge",
  "dead bug": "dead_bug",
  "basic crunches": "crunches",
  "bicycle crunches": "crunches",
  "heel touches (penguin crunches)": "crunches",
  "hollow body hold": "crunches",
  "hollow body rocks": "crunches",
  "reverse crunches": "crunches",
  "toe touches": "crunches",
  "v-ups": "crunches",
  "boat pose (navasana)": "russian_twist",
  "russian twists": "russian_twist",
  "seated knee tucks": "russian_twist",
  "candlestick raises": "leg_raise",
  "dragon flag": "leg_raise",
  "flutter kicks": "leg_raise",
  "lying bent-knee leg drops": "leg_raise",
  "lying leg raises": "leg_raise",
  "scissor kicks": "leg_raise",
  "windshield wipers (floor)": "leg_raise",

  // --- Side-Lying Floor ---
  "clamshells": "side_lying",
  "side-lying leg lifts": "side_lying",

  // --- Prone Face-Down (Back / Superman) ---
  "back extension pulses": "back_superman",
  "floor back extensions": "back_superman",
  "hollow-to-superman rolls": "back_superman",
  "nordic hamstring curl": "back_superman",
  "prone snow angels (slow)": "back_superman",
  "prone w-to-y press": "back_superman",
  "prone y-t-w raises": "back_superman",
  "reverse snow angels": "back_superman",
  "scapular (shoulder blade) squeezes": "back_superman",
  "superman hold": "back_superman",
  "superman lat pull-downs": "back_superman",
  "superman swimmers": "back_superman",

  // --- Hanging / Bar / Pole ---
  "active dead hang": "dead_hang",
  "archer pull-up": "pullup",
  "chest-to-bar / explosive pull-up": "pullup",
  "eccentric (negative) pull-up": "pullup",
  "one-arm pull-up": "pullup",
  "scapular pull-up": "pullup",
  "strict pull-up": "pullup",
  "hanging knee raise": "hanging_leg_raise",
  "l-sit pull-up": "hanging_leg_raise",
  "toes-to-bar (strict)": "hanging_leg_raise",
  "australian (inverted) row": "inverted_row",
  "full front lever": "front_lever",
  "hefesto / supinated bar curl": "front_lever",
  "straddle front lever": "front_lever",
  "tuck front lever hold": "front_lever",
  "strict bar muscle-up": "muscle_up",
  "human flag": "human_flag",

  // --- Wall Exercises ---
  "wall or knee push-ups": "wall_pushup",
  "wall push-up": "wall_pushup",
  "wall push-ups": "wall_pushup",
  "wall sit": "wall_sit",
  "wall sit with heel raises": "wall_sit",
  "wall plank & walk-up": "wall_plank",
  "90° handstand push-up (planche press)": "handstand",
  "chest-to-wall handstand": "handstand",
  "elevated handstand push-up": "handstand",
  "freestanding handstand": "handstand",
  "one-arm handstand (oahs)": "handstand",
  "doorway / wall chest stretch": "wall_angels",
  "wall angels": "wall_angels",
  "wall slide hold": "wall_angels",

  // --- Dips / Bench / Parallettes ---
  "parallel bar dip": "parallel_dip",
  "parallel bar support hold": "parallel_dip",
  "ring dip (turnout top)": "parallel_dip",
  "straight bar / korean dip": "parallel_dip",
  "bench dip (controlled)": "bench_dip",
  "floor tricep dips (bent knees)": "bench_dip",
  "floor tricep dips (straight legs)": "bench_dip",
  "floor l-sit hold": "l_sit",
  "full floor l-sit": "l_sit",
  "manna progression": "l_sit",
  "tuck l-sit hold": "l_sit",
  "v-sit hold": "l_sit",
  "advanced tuck / straddle planche": "planche",
  "frog stand / crow pose": "planche",
  "full planche": "planche",
  "straddle / full planche push-up": "planche",
  "tuck planche hold": "planche",
};

/**
 * Deterministic pose resolver.
 * 1. Explicit 1-to-1 name map (covers 100% of built-in library + programs + calisthenics skills).
 * 2. Ordered posture/equipment keyword rules (for custom user-created exercises only).
 */
export function inferPose(name = "", category = "") {
  const n = String(name).toLowerCase().trim();
  const c = String(category).toLowerCase().trim();

  // 1. Exact 1-to-1 match (zero guessing)
  if (EXPLICIT_EXERCISE_POSE_MAP[n]) {
    return EXPLICIT_EXERCISE_POSE_MAP[n];
  }

  // 2. Custom exercise ordered posture + equipment matcher
  // --- Hanging / Bar / Pole ---
  if (n.includes("human flag")) return "human_flag";
  if (n.includes("muscle-up") || n.includes("muscle up")) return "muscle_up";
  if (n.includes("australian") || n.includes("inverted row")) return "inverted_row";
  if (
    n.includes("front lever") ||
    n.includes("back lever") ||
    n.includes("tuck lever") ||
    n.includes("skin-the-cat") ||
    n.includes("german hang") ||
    n.includes("hefesto")
  )
    return "front_lever";
  if (
    n.includes("hanging leg raise") ||
    n.includes("hanging knee raise") ||
    n.includes("toes-to-bar") ||
    n.includes("toes to bar") ||
    n.includes("l-sit pull-up") ||
    n.includes("l-sit hang")
  )
    return "hanging_leg_raise";
  if (n.includes("dead hang")) return "dead_hang";
  if (n.includes("pull-up") || n.includes("pull up") || n.includes("chin-up") || n.includes("chin up"))
    return "pullup";

  // --- Wall ---
  if (n.includes("wall sit")) return "wall_sit";
  if (n.includes("wall plank") || n.includes("wall walk")) return "wall_plank";
  if (n.includes("handstand") || n.includes("hspu") || n.includes("oahs")) return "handstand";
  if (n.includes("wall push-up") || n.includes("wall push up")) return "wall_pushup";
  if (n.includes("wall angel") || n.includes("wall slide") || n.includes("doorway / wall chest"))
    return "wall_angels";

  // --- Dips / Elevated Support ---
  if (
    n.includes("parallel bar dip") ||
    n.includes("parallel bar support") ||
    n.includes("ring dip") ||
    n.includes("korean dip") ||
    n.includes("straight bar dip")
  )
    return "parallel_dip";
  if (n.includes("bench dip") || n.includes("floor tricep dip") || n.includes("tricep dip"))
    return "bench_dip";
  if (n.includes("l-sit") || n.includes("l sit") || n.includes("v-sit") || n.includes("manna"))
    return "l_sit";
  if (n.includes("planche") && !n.includes("pseudo")) return "planche";
  if (n.includes("frog stand") || n.includes("crow pose")) return "planche";

  // --- Dynamic Burpees (BEFORE push-up so "burpees with push-up" stays burpees) ---
  if (n.includes("burpee") || n.includes("frogger") || n.includes("broad jump") || n.includes("tuck jump") || n.includes("frog jump"))
    return "burpees";

  // --- Supine Glute Bridge (BEFORE march/high-knees so "glute bridge march" stays supine) ---
  if (n.includes("glute bridge") || n.includes("frog pump") || n.includes("bridge hold") || n.includes("wheel prep"))
    return "glute_bridge";

  // --- Lunges (BEFORE high-knees so "sprinter lunges" stays lunge) ---
  if (n.includes("bulgarian")) return "bulgarian_split_squat";
  if (n.includes("lunge") || n.includes("skater") || n.includes("shrimp squat") || n.includes("step-up"))
    return "lunges";

  // --- Quadruped / All-Fours ---
  if (
    n.includes("bird-dog") ||
    n.includes("bird dog") ||
    n.includes("bear crawl") ||
    n.includes("donkey kick") ||
    n.includes("fire hydrant") ||
    n.includes("cat-cow") ||
    n.includes("thread the needle") ||
    n.includes("quadruped")
  )
    return "quadruped";

  // --- Side-Lying & Side Plank ---
  if (n.includes("side plank") || n.includes("star plank")) return "side_plank";
  if (n.includes("side-lying") || n.includes("side lying") || n.includes("clamshell")) return "side_lying";

  // --- Standing Mobility / Warm-up / Stretch (BEFORE seated floor stretch) ---
  if (
    n.includes("standing") && (n.includes("stretch") || n.includes("opener") || n.includes("squeeze") || n.includes("leg swing")) ||
    n.includes("arm circle") ||
    n.includes("arm swing") ||
    n.includes("shoulder roll") ||
    n.includes("neck roll") ||
    n.includes("wrist circle") ||
    n.includes("ankle circle") ||
    n.includes("hip circle") ||
    n.includes("torso twist") ||
    n.includes("chin tuck") ||
    n.includes("high knee hug") ||
    n.includes("overhead stretch") ||
    n.includes("cross-body shoulder")
  )
    return "standing_stretch";

  // --- Yoga / Floor Mobility ---
  if (n.includes("downward dog") || n.includes("walkout") || n.includes("inchworm")) return "downward_dog";
  if (n.includes("cobra") || n.includes("upward dog")) return "cobra";
  if (n.includes("child's pose") || n.includes("childs pose")) return "childs_pose";
  if (n.includes("stretch") || n.includes("butterfly") || n.includes("pigeon") || n.includes("open-book") || n.includes("spinal twist"))
    return "stretch";

  // --- Floor Pressing ---
  if (n.includes("incline push-up") || n.includes("incline push up")) return "incline_pushup";
  if (n.includes("decline") && n.includes("push-up")) return "decline_pushup";
  if (n.includes("pike push-up") || n.includes("dolphin push-up") || n.includes("dive bomber") || n.includes("hindu push-up"))
    return "pike_pushup";
  if (n.includes("push-up") || n.includes("push up") || n.includes("tricep floor extension"))
    return "pushups";

  // --- Cardio ---
  if (n.includes("climber")) return "mountain_climbers";
  if (n.includes("jumping jack") || n.includes("step jack") || n.includes("star jump") || n.includes("side step"))
    return "jumping_jacks";
  if (
    n.includes("high knee") ||
    n.includes("march") ||
    n.includes("butt kick") ||
    n.includes("shadow boxing") ||
    n.includes("fast feet") ||
    n.includes("jump rope") ||
    n.includes("lateral shuffle") ||
    n.includes("sprint")
  )
    return "high_knees";

  // --- Lower Body ---
  if (n.includes("pistol")) return "pistol_squat";
  if (n.includes("calf raise")) return "calf_raise";
  if (n.includes("squat") || n.includes("deadlift")) return "squats";

  // --- Core / Floor ---
  if (n.includes("reverse plank") || n.includes("crab reach")) return "reverse_plank";
  if (n.includes("dead bug")) return "dead_bug";
  if (n.includes("russian twist") || n.includes("boat pose") || n.includes("navasana") || n.includes("seated knee tuck"))
    return "russian_twist";
  if (
    n.includes("leg raise") ||
    n.includes("leg drop") ||
    n.includes("flutter kick") ||
    n.includes("scissor kick") ||
    n.includes("windshield wiper") ||
    n.includes("candlestick") ||
    n.includes("dragon flag")
  )
    return "leg_raise";
  if (n.includes("plank")) return "plank";
  if (
    n.includes("superman") ||
    n.includes("back extension") ||
    n.includes("nordic") ||
    n.includes("prone") ||
    n.includes("reverse snow angel") ||
    n.includes("scapular")
  )
    return "back_superman";
  if (n.includes("crunch") || n.includes("v-up") || n.includes("hollow") || n.includes("heel touch") || n.includes("toe touch"))
    return "crunches";

  // --- Category-aware fallback ---
  if (c.includes("pull")) return "pullup";
  if (c.includes("push") || c.includes("upper")) return "pushups";
  if (c.includes("leg") || c.includes("lower")) return "squats";
  if (c.includes("core") || c.includes("abs")) return "plank";
  if (c.includes("back") || c.includes("posture")) return "back_superman";
  if (c.includes("dip")) return "parallel_dip";
  if (c.includes("warm") || c.includes("cool") || c.includes("mobility") || c.includes("stretch"))
    return "standing_stretch";
  if (c.includes("cardio") || c.includes("hiit")) return "high_knees";

  return "jumping_jacks";
}

/**
 * Resolves the final SVG rig key for ExerciseAnimation / poseRigs.js.
 * Explicit 1-to-1 name matches ALWAYS win over legacy/generic pose strings.
 */
export function resolvePoseKey(pose, name = "", category = "", id = "") {
  const cleanName = String(name || "").toLowerCase().trim();
  if (cleanName && EXPLICIT_EXERCISE_POSE_MAP[cleanName]) {
    return EXPLICIT_EXERCISE_POSE_MAP[cleanName];
  }

  const cleanId = String(id || "").toLowerCase().trim();
  const normalizedIdText = cleanId.replace(/[-_]+/g, " ");
  if (cleanId && EXPLICIT_EXERCISE_POSE_MAP[cleanId]) {
    return EXPLICIT_EXERCISE_POSE_MAP[cleanId];
  }
  if (cleanId && VALID_POSES.has(cleanId)) {
    return cleanId;
  }

  const lookupName = cleanName || normalizedIdText;
  if (pose && VALID_POSES.has(pose)) {
    if (lookupName) {
      const inferred = inferPose(lookupName, category);
      if (inferred !== pose && VALID_POSES.has(inferred)) {
        return inferred;
      }
    }
    return pose;
  }
  if (lookupName || category) {
    return inferPose(lookupName, category);
  }
  return "jumping_jacks";
}
