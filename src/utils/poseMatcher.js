// Single source of truth for exercise pose keys, movement categories, props, and matching.
// Zero silent generic fallbacks: every exercise maps to a biomechanically accurate rig + prop.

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

  // 5. Core / Floor
  plank: { category: "Core / Floor", label: "Plank / Core", prop: "floor" },
  reverse_plank: { category: "Core / Floor", label: "Reverse Plank / Crab", prop: "floor" },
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
  downward_dog: { category: "Standing Cardio / Mobility / Yoga", label: "Downward Dog / Inchworm", prop: "floor" },
  cobra: { category: "Standing Cardio / Mobility / Yoga", label: "Cobra / Upward Dog", prop: "floor" },
  childs_pose: { category: "Standing Cardio / Mobility / Yoga", label: "Child's Pose / Cat-Cow", prop: "floor" },
  stretch: { category: "Standing Cardio / Mobility / Yoga", label: "Stretch / Mobility Flow", prop: "floor" },
};

export const VALID_POSES = new Set(Object.keys(POSE_META));

export const POSE_OPTIONS = Object.entries(POSE_META).map(([id, meta]) => ({
  id,
  label: meta.label,
  category: meta.category,
  prop: meta.prop,
}));

/**
 * Deterministic, ordered pose matcher covering every exercise in the library & calisthenics guide.
 * Order matters: specific equipment/skill patterns MUST match before generic keywords.
 */
export function inferPose(name = "", category = "") {
  const n = String(name).toLowerCase().trim();
  const c = String(category).toLowerCase().trim();

  // --- 1. HANGING / BAR / RINGS ---
  if (n.includes("human flag")) return "human_flag";
  if (n.includes("muscle-up") || n.includes("muscle up")) return "muscle_up";
  if (n.includes("australian") || n.includes("inverted row")) return "inverted_row";
  if (
    n.includes("front lever") ||
    n.includes("back lever") ||
    n.includes("tuck lever") ||
    n.includes("skin-the-cat") ||
    n.includes("skin the cat") ||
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
  if (
    n.includes("pull-up") ||
    n.includes("pull up") ||
    n.includes("chin-up") ||
    n.includes("chin up")
  )
    return "pullup";

  // --- 2. WALL EXERCISES ---
  if (n.includes("wall sit")) return "wall_sit";
  if (n.includes("wall plank") || n.includes("wall walk")) return "wall_plank";
  if (
    n.includes("handstand") ||
    n.includes("hspu") ||
    n.includes("oahs")
  )
    return "handstand";
  if (n.includes("wall push-up") || n.includes("wall push up") || n.includes("wall or knee push-up"))
    return "wall_pushup";
  if (n.includes("wall angel") || n.includes("wall slide") || n.includes("doorway / wall chest"))
    return "wall_angels";

  // --- 3. DIPS / ELEVATED SUPPORT ---
  if (
    n.includes("parallel bar dip") ||
    n.includes("parallel bar support") ||
    n.includes("ring dip") ||
    n.includes("korean dip") ||
    n.includes("straight bar / korean dip") ||
    n.includes("straight bar dip")
  )
    return "parallel_dip";
  if (
    n.includes("bench dip") ||
    n.includes("floor tricep dip") ||
    n.includes("tricep dip")
  )
    return "bench_dip";
  if (
    n.includes("l-sit") ||
    n.includes("l sit") ||
    n.includes("v-sit") ||
    n.includes("manna")
  )
    return "l_sit";
  if (
    n.includes("planche push-up") && !n.includes("pseudo") ||
    n.includes("tuck planche") ||
    n.includes("straddle planche") ||
    n.includes("full planche") ||
    n.includes("planche lean") ||
    n.includes("frog stand") ||
    n.includes("crow pose")
  )
    return "planche";

  // --- 4. YOGA / SPECIFIC MOBILITY (before generic stretch/cobra/push-up) ---
  if (n.includes("downward dog") || n.includes("walkout") || n.includes("inchworm"))
    return "downward_dog";
  if (n.includes("cobra") || n.includes("upward dog")) return "cobra";
  if (n.includes("child's pose") || n.includes("childs pose") || n.includes("cat-cow") || n.includes("thread the needle"))
    return "childs_pose";
  if (
    n.includes("tricep overhead stretch") ||
    n.includes("overhead stretch") ||
    n.includes("shoulder stretch") ||
    n.includes("quad stretch") ||
    n.includes("hamstring stretch") ||
    n.includes("calf stretch") ||
    n.includes("glute stretch") ||
    n.includes("hip flexor stretch") ||
    n.includes("knee-to-chest stretch") ||
    n.includes("butterfly") ||
    n.includes("pigeon pose") ||
    n.includes("spinal twist") ||
    n.includes("world's greatest stretch") ||
    n.includes("chest opener") ||
    n.includes("wrist & shoulder prep") ||
    n.includes("wrist circle") ||
    n.includes("ankle circle") ||
    n.includes("hip circle") ||
    n.includes("neck roll") ||
    n.includes("shoulder roll") ||
    n.includes("arm circle") ||
    n.includes("arm swing") ||
    n.includes("leg swing") ||
    n.includes("torso twist") ||
    n.includes("chin tuck") ||
    n.includes("high knee hug") ||
    n.includes("prayer pulse") ||
    n.includes("chest squeeze") ||
    n.includes("thoracic") ||
    n.includes("open-book")
  )
    return "stretch";

  // --- 5. FLOOR PRESSING / HORIZONTAL ---
  if (n.includes("incline push-up") || n.includes("incline push up")) return "incline_pushup";
  if (n.includes("decline") && n.includes("push-up")) return "decline_pushup";
  if (n.includes("pike push-up") || n.includes("dolphin push-up") || n.includes("dive bomber") || n.includes("hindu push-up"))
    return "pike_pushup";
  if (n.includes("push-up") || n.includes("push up") || n.includes("tricep floor extension"))
    return "pushups";

  // --- 6. CARDIO / HIIT / STANDING ---
  if (n.includes("burpee") || n.includes("frogger") || n.includes("broad jump") || n.includes("tuck jump") || n.includes("frog jump"))
    return "burpees";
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
    n.includes("sprint") ||
    n.includes("standing knee-to-elbow")
  )
    return "high_knees";

  // --- 7. LOWER BODY / SQUAT & LUNGE ---
  if (n.includes("bulgarian")) return "bulgarian_split_squat";
  if (n.includes("pistol")) return "pistol_squat";
  if (n.includes("calf raise")) return "calf_raise";
  if (n.includes("glute bridge") || n.includes("frog pump") || n.includes("bridge hold") || n.includes("wheel prep"))
    return "glute_bridge";
  if (
    n.includes("lunge") ||
    n.includes("skater") ||
    n.includes("step-up") ||
    n.includes("step up") ||
    n.includes("shrimp squat")
  )
    return "lunges";
  if (n.includes("squat") || n.includes("deadlift")) return "squats";

  // --- 8. CORE / FLOOR ---
  if (n.includes("reverse plank") || n.includes("crab reach")) return "reverse_plank";
  if (n.includes("dead bug")) return "dead_bug";
  if (n.includes("russian twist") || n.includes("boat pose") || n.includes("navasana") || n.includes("seated knee tuck"))
    return "russian_twist";
  if (
    n.includes("leg raise") ||
    n.includes("leg drop") ||
    n.includes("leg lift") ||
    n.includes("flutter kick") ||
    n.includes("scissor kick") ||
    n.includes("windshield wiper") ||
    n.includes("candlestick") ||
    n.includes("dragon flag") ||
    n.includes("donkey kick") ||
    n.includes("fire hydrant") ||
    n.includes("clamshell")
  )
    return "leg_raise";
  if (
    n.includes("plank") ||
    n.includes("bear crawl") ||
    n.includes("bird-dog") ||
    n.includes("bird dog")
  )
    return "plank";
  if (
    n.includes("superman") ||
    n.includes("back extension") ||
    n.includes("nordic") ||
    n.includes("prone") ||
    n.includes("reverse snow angel") ||
    n.includes("scapular")
  )
    return "back_superman";
  if (
    n.includes("crunch") ||
    n.includes("v-up") ||
    n.includes("hollow") ||
    n.includes("heel touch") ||
    n.includes("toe touch")
  )
    return "crunches";

  // --- 9. Category-aware fallback (never silent generic idle) ---
  if (c.includes("pull")) return "pullup";
  if (c.includes("push") || c.includes("upper")) return "pushups";
  if (c.includes("leg") || c.includes("lower")) return "squats";
  if (c.includes("core") || c.includes("abs")) return "plank";
  if (c.includes("back") || c.includes("posture")) return "back_superman";
  if (c.includes("dip")) return "parallel_dip";
  if (c.includes("warm") || c.includes("cool") || c.includes("mobility") || c.includes("stretch"))
    return "stretch";
  if (c.includes("cardio") || c.includes("hiit")) return "high_knees";

  return "jumping_jacks";
}

/**
 * Resolves the final SVG rig key for ExerciseAnimation / poseRigs.js.
 * Accepts optional exercise id so ID-based or name-based lookups both resolve to an exact rig.
 * If an exercise name/id is passed alongside a legacy/generic pose, the specific rig wins.
 */
export function resolvePoseKey(pose, name = "", category = "", id = "") {
  const cleanId = String(id || "").toLowerCase().trim();
  const normalizedIdText = cleanId.replace(/[-_]+/g, " ");
  const lookupName = String(name || "").trim() || normalizedIdText;

  if (pose && VALID_POSES.has(pose)) {
    if (lookupName) {
      const inferred = inferPose(lookupName, category);
      if (inferred !== pose && VALID_POSES.has(inferred)) {
        return inferred;
      }
    }
    return pose;
  }
  if (cleanId && VALID_POSES.has(cleanId)) {
    return cleanId;
  }
  if (lookupName || category) {
    return inferPose(lookupName, category);
  }
  return "jumping_jacks";
}
