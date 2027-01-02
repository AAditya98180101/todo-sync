import React from "react";

/**
 * Subtle dark-glass skeleton placeholder for React.lazy route switches.
 * Matches the `#0b1120` midnight theme (with light-mode fallback) so route
 * transitions never flash blank or jarring spinners.
 */
export default function ViewSkeleton({ isLight = false, variant = "default" }) {
  const surface = isLight
    ? "bg-white/60 border-slate-200/80"
    : "bg-[#0b1120]/70 border-white/10";
  const block = isLight ? "bg-slate-200/80 animate-pulse" : "skeleton-glass";

  if (variant === "compact") {
    return (
      <div
        role="status"
        aria-label="Loading view"
        className={`flex-1 rounded-2xl border p-4 space-y-3 backdrop-blur-xl ${surface}`}
      >
        <div className={`h-4 w-1/3 rounded-lg ${block}`} />
        <div className={`h-10 w-full rounded-xl ${block}`} />
        <div className={`h-10 w-5/6 rounded-xl ${block}`} />
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-label="Loading view"
      className="flex-1 flex flex-col gap-4 p-4 sm:p-6 min-h-0 overflow-hidden animate-page-in"
    >
      {/* Hero / header skeleton */}
      <div className={`rounded-3xl border p-5 sm:p-6 space-y-3 backdrop-blur-xl ${surface}`}>
        <div className="flex items-center justify-between gap-4">
          <div className="space-y-2.5 flex-1">
            <div className={`h-3 w-24 rounded-full ${block}`} />
            <div className={`h-7 w-48 sm:w-64 rounded-xl ${block}`} />
          </div>
          <div className={`h-10 w-10 rounded-2xl shrink-0 ${block}`} />
        </div>
        <div className={`h-3.5 w-2/3 rounded-lg ${block}`} />
      </div>

      {/* Card grid skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {[0, 1, 2].map((i) => (
          <div key={i} className={`rounded-2xl border p-4 space-y-3 backdrop-blur-xl ${surface}`}>
            <div className="flex items-center gap-3">
              <div className={`h-9 w-9 rounded-xl shrink-0 ${block}`} />
              <div className="space-y-2 flex-1">
                <div className={`h-3.5 w-2/3 rounded-lg ${block}`} />
                <div className={`h-2.5 w-1/2 rounded-lg ${block}`} />
              </div>
            </div>
            <div className={`h-2 w-full rounded-full ${block}`} />
          </div>
        ))}
      </div>

      {/* List row skeleton */}
      <div className={`flex-1 rounded-3xl border p-4 sm:p-5 space-y-3 backdrop-blur-xl ${surface}`}>
        {[0, 1, 2].map((i) => (
          <div key={i} className={`h-12 w-full rounded-2xl ${block}`} />
        ))}
      </div>
    </div>
  );
}
