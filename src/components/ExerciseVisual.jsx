import React from "react";
import ExerciseAnimation from "./exercise/ExerciseAnimation";
import { AnimationErrorBoundary } from "./ErrorBoundary";

/**
 * Backward-compatible wrapper around ExerciseAnimation, isolated in AnimationErrorBoundary
 * so a single broken animation can never crash the surrounding Exercise view.
 */
export default function ExerciseVisual({
  exercise,
  pose = "jumping_jacks",
  name = "",
  category = "",
  imageUrl = "",
  size = "md",
  active = false,
  isPlaying,
  floatIdle = false,
  frameless = false,
  isLight = false,
  playbackRate = 1,
}) {
  const resolvedExercise = exercise || {
    pose,
    name,
    category,
    imageUrl,
  };
  const playing = typeof isPlaying === "boolean" ? isPlaying : active;
  const resetKey = `${resolvedExercise.id || ""}:${resolvedExercise.pose || ""}:${resolvedExercise.name || ""}`;

  return (
    <AnimationErrorBoundary resetKey={resetKey} size={size} isLight={isLight} frameless={frameless}>
      <ExerciseAnimation
        exercise={resolvedExercise}
        isPlaying={playing}
        size={size}
        isLight={isLight}
        frameless={frameless}
        floatIdle={floatIdle}
        playbackRate={playbackRate}
      />
    </AnimationErrorBoundary>
  );
}
