// Level-based exercise & calisthenics skill progression lock rules

export const UNLOCK_CODE = "aditya24680";

export const LEVEL_MILESTONES = [
  { level: 1, title: "Basics & Foundations", desc: "Full Body (Easy), Warm-Up, Cool-Down & Beginner Calisthenics" },
  { level: 2, title: "Upper & Lower Splits", desc: "Unlocks Upper Body, Lower Body & Novice Calisthenics" },
  { level: 3, title: "Core, Back & Medium Mode", desc: "Unlocks Abs, Back & Posture, Medium Tier & Intermediate Skills" },
  { level: 4, title: "Cardio & HIIT Burn", desc: "Unlocks Cardio & HIIT routines and high-tempo moves" },
  { level: 5, title: "Hard Mode & Advanced Skills", desc: "Unlocks Hard Tier, Advanced Exercises & Advanced Calisthenics" },
  { level: 7, title: "Master Calisthenics Capstone", desc: "Unlocks All Master Skills: Planche, Front Lever, OAP & 90° HSPU" },
];

export function isAllUnlocked(stats) {
  return Boolean(stats?.devUnlockAll);
}

export function getProgramRequiredLevel(programId) {
  switch (programId) {
    case "preset-full-body":
    case "preset-warmup":
    case "preset-cooldown":
      return 1;
    case "preset-upper-body":
    case "preset-lower-body":
    case "preset-upper":
    case "preset-lower":
      return 2;
    case "preset-abs":
    case "preset-core":
    case "preset-back":
      return 3;
    case "preset-cardio":
      return 4;
    default:
      return 1;
  }
}

export function getDifficultyRequiredLevel(diffKey) {
  if (diffKey === "hard") return 5;
  if (diffKey === "medium") return 3;
  return 1;
}

export function getExerciseRequiredLevel(ex) {
  if (!ex) return 1;
  if (ex.category === "Warm-Up" || ex.category === "Cool-Down") return 1;
  if (ex.difficulty === "hard") return 5;
  if (ex.difficulty === "medium") return 3;
  return 1;
}

export function getSkillRequiredLevel(skill) {
  switch (skill?.tier) {
    case "beginner":
      return 1;
    case "novice":
      return 2;
    case "intermediate":
      return 3;
    case "advanced":
      return 5;
    case "master":
      return 7;
    default:
      return 1;
  }
}

export function isProgramUnlocked(program, userLevel, allUnlocked = false) {
  if (allUnlocked || program?.isCustom) return true;
  return userLevel >= getProgramRequiredLevel(program?.id);
}

export function isDifficultyUnlocked(diffKey, userLevel, allUnlocked = false) {
  if (allUnlocked) return true;
  return userLevel >= getDifficultyRequiredLevel(diffKey);
}

export function isExerciseUnlocked(ex, userLevel, allUnlocked = false) {
  if (allUnlocked) return true;
  return userLevel >= getExerciseRequiredLevel(ex);
}

export function isSkillUnlocked(skill, userLevel, masteredSet, allUnlocked = false) {
  if (allUnlocked) return true;
  const reqLv = getSkillRequiredLevel(skill);
  if (userLevel < reqLv) return false;
  if (skill?.prereq && masteredSet && !masteredSet.has(skill.prereq)) {
    return false;
  }
  return true;
}

export function getNextUnlockMilestone(userLevel, allUnlocked = false) {
  if (allUnlocked) return null;
  return LEVEL_MILESTONES.find((m) => m.level > userLevel) || null;
}

export function getEffectiveDifficultyForUser(preferredDiff, userLevel, allUnlocked = false) {
  if (isDifficultyUnlocked(preferredDiff, userLevel, allUnlocked)) return preferredDiff;
  if (isDifficultyUnlocked("medium", userLevel, allUnlocked)) return "medium";
  return "easy";
}
