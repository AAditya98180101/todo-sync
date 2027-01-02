import React from "react";
import { AlertTriangle, RotateCcw, Home } from "lucide-react";

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: "" };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || "An unexpected error occurred.",
    };
  }

  componentDidCatch(error, info) {
    console.error(`[ErrorBoundary:${this.props.name || "View"}]`, error, info);
  }

  handleRetry = () => {
    this.setState({ hasError: false, errorMessage: "" });
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const { isLight = false, name = "This section", reloadLabel = "Try Again", onGoHome } = this.props;
    return (
      <div className="flex-1 flex items-center justify-center p-6">
        <div
          className={`max-w-sm w-full rounded-3xl border p-6 text-center space-y-4 shadow-2xl backdrop-blur-xl ${
            isLight
              ? "bg-white/95 border-slate-200 text-slate-900"
              : "bg-slate-900/90 border-white/15 text-white"
          }`}
        >
          <div className="w-12 h-12 rounded-2xl bg-rose-500/15 text-rose-500 flex items-center justify-center mx-auto">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-black">{name} couldn&apos;t load</h3>
            <p className="text-xs opacity-70 break-words">
              {this.state.errorMessage || "Something went wrong while rendering this view."}
            </p>
          </div>
          <div className="flex items-center justify-center gap-2 pt-1">
            <button
              type="button"
              onClick={this.handleRetry}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-extrabold transition"
            >
              <RotateCcw className="w-3.5 h-3.5" /> {reloadLabel}
            </button>
            {typeof onGoHome === "function" && (
              <button
                type="button"
                onClick={() => {
                  this.setState({ hasError: false, errorMessage: "" });
                  onGoHome();
                }}
                className={`inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl border text-xs font-extrabold transition ${
                  isLight
                    ? "bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-800"
                    : "bg-white/10 hover:bg-white/20 border-white/15 text-white"
                }`}
              >
                <Home className="w-3.5 h-3.5" /> Go Home
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }
}

export class AnimationErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, prevResetKey: props.resetKey };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  static getDerivedStateFromProps(props, state) {
    if (state.prevResetKey !== props.resetKey) {
      return {
        prevResetKey: props.resetKey,
        hasError: false,
      };
    }
    return null;
  }

  componentDidCatch(error, info) {
    console.error("[AnimationErrorBoundary]", error, info);
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const { size = "md", isLight = false, frameless = false } = this.props;
    const dims =
      size === "lg"
        ? "w-56 h-56 sm:w-64 sm:h-64"
        : size === "xs"
        ? "w-11 h-11 sm:w-14 sm:h-14"
        : size === "sm"
        ? "w-14 h-14"
        : "w-20 h-20";

    return (
      <div
        className={`${dims} ${
          frameless
            ? "rounded-full bg-slate-500/10"
            : `rounded-2xl border ${
                isLight ? "border-slate-300 bg-slate-100 text-slate-500" : "border-white/15 bg-white/5 text-slate-400"
              }`
        } flex items-center justify-center shrink-0`}
        title="Animation unavailable"
        role="img"
        aria-label="Animation unavailable"
      >
        <AlertTriangle className={size === "lg" ? "w-8 h-8 opacity-60" : "w-5 h-5 opacity-60"} />
      </div>
    );
  }
}

