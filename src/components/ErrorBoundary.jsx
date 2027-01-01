import React from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";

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

    const { isLight = false, name = "This section" } = this.props;
    return (
      <div className="flex-1 flex items-center justify-center p-6">
        <div
          className={`max-w-sm w-full rounded-3xl border p-6 text-center space-y-3 shadow-xl ${
            isLight
              ? "bg-white border-slate-200 text-slate-900"
              : "bg-slate-900/90 border-white/15 text-white"
          }`}
        >
          <div className="w-12 h-12 rounded-2xl bg-rose-500/15 text-rose-500 flex items-center justify-center mx-auto">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <h3 className="text-base font-black">{name} couldn&apos;t load</h3>
          <p className="text-xs opacity-70 break-words">
            {this.state.errorMessage || "Something went wrong while rendering this view."}
          </p>
          <button
            type="button"
            onClick={this.handleRetry}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-extrabold transition"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Try Again
          </button>
        </div>
      </div>
    );
  }
}
