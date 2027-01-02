import React, { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";

const ACCENT_STYLES = {
  amber: {
    activeDark: "bg-amber-500/20 text-amber-300 border border-amber-400/35",
    activeLight: "bg-amber-100 text-amber-900 border border-amber-300",
    checkDark: "text-amber-400",
    checkLight: "text-amber-600",
    ringDark: "ring-amber-400/40 border-amber-400/50",
    ringLight: "ring-amber-500/30 border-amber-400",
  },
  cyan: {
    activeDark: "bg-cyan-500/20 text-cyan-300 border border-cyan-400/35",
    activeLight: "bg-cyan-100 text-cyan-900 border border-cyan-300",
    checkDark: "text-cyan-400",
    checkLight: "text-cyan-600",
    ringDark: "ring-cyan-400/40 border-cyan-400/50",
    ringLight: "ring-cyan-500/30 border-cyan-400",
  },
  violet: {
    activeDark: "bg-violet-500/20 text-violet-300 border border-violet-400/35",
    activeLight: "bg-violet-100 text-violet-900 border border-violet-300",
    checkDark: "text-violet-400",
    checkLight: "text-violet-600",
    ringDark: "ring-violet-400/40 border-violet-400/50",
    ringLight: "ring-violet-500/30 border-violet-400",
  },
  emerald: {
    activeDark: "bg-emerald-500/20 text-emerald-300 border border-emerald-400/35",
    activeLight: "bg-emerald-100 text-emerald-900 border border-emerald-300",
    checkDark: "text-emerald-400",
    checkLight: "text-emerald-600",
    ringDark: "ring-emerald-400/40 border-emerald-400/50",
    ringLight: "ring-emerald-500/30 border-emerald-400",
  },
};

/**
 * Custom dark-glass dropdown component replacing native <select> elements.
 * Supports smooth open/close transitions, outside-click & Escape closing,
 * scrollable option lists, light/dark themes, and accent highlights.
 */
export default function GlassSelect({
  value,
  onChange,
  options = [],
  placeholder = "Select...",
  isLight = false,
  accent = "cyan",
  align = "left",
  placement = "bottom",
  fullWidth = false,
  disabled = false,
  id,
  ariaLabel,
  className = "",
  buttonClassName = "",
  menuClassName = "",
  optionClassName = "",
  chevronClassName = "",
  selectedLabel,
  showCheck = true,
  keepDarkSurface = false,
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const activeOptRef = useRef(null);

  const normalized = useMemo(
    () =>
      options.map((opt) =>
        opt && typeof opt === "object" && "value" in opt
          ? opt
          : { value: opt, label: String(opt) }
      ),
    [options]
  );

  const activeOption = useMemo(
    () => normalized.find((o) => String(o.value) === String(value)),
    [normalized, value]
  );

  const effectiveLight = isLight && !keepDarkSurface;
  const accentSet = ACCENT_STYLES[accent] || ACCENT_STYLES.cyan;

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleKey = (e) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("touchstart", handleOutside);
    document.addEventListener("keydown", handleKey, true);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("touchstart", handleOutside);
      document.removeEventListener("keydown", handleKey, true);
    };
  }, [open]);

  useEffect(() => {
    if (open && activeOptRef.current?.scrollIntoView) {
      activeOptRef.current.scrollIntoView({ block: "nearest" });
    }
  }, [open]);

  const handleSelect = (optValue) => {
    onChange?.(optValue);
    setOpen(false);
  };

  const defaultButtonCls = effectiveLight
    ? "bg-slate-100 border-slate-300 text-slate-900 hover:bg-slate-200/70"
    : "bg-white/10 border-white/15 text-white hover:bg-white/15";

  const openRingCls = open
    ? `ring-2 ${effectiveLight ? accentSet.ringLight : accentSet.ringDark}`
    : "";

  const menuSurfaceCls = effectiveLight
    ? "bg-white/95 border-slate-200 text-slate-900 shadow-2xl"
    : "bg-[#0b1120]/95 border-white/15 text-white shadow-2xl shadow-black/60";

  const idleOptionCls = effectiveLight
    ? "text-slate-700 hover:bg-slate-100 border border-transparent"
    : "text-slate-200 hover:bg-white/10 border border-transparent";

  const displayContent =
    selectedLabel !== undefined
      ? selectedLabel
      : activeOption
      ? activeOption.displayLabel ?? activeOption.label
      : placeholder;

  return (
    <div
      ref={rootRef}
      className={`relative ${open ? "z-30" : "z-10"} ${
        fullWidth ? "w-full" : "inline-block"
      } ${className}`}
    >
      <button
        id={id}
        type="button"
        disabled={disabled}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => !disabled && setOpen((v) => !v)}
        className={`flex items-center justify-between gap-2 transition duration-150 outline-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
          fullWidth ? "w-full" : ""
        } ${buttonClassName || `px-3 py-2 rounded-xl border text-xs font-semibold ${defaultButtonCls}`} ${openRingCls}`}
      >
        <span className="truncate text-left">{displayContent}</span>
        <ChevronDown
          className={`w-3.5 h-3.5 shrink-0 opacity-75 transition-transform duration-200 ${
            open ? "rotate-180 opacity-100" : ""
          } ${chevronClassName}`}
        />
      </button>

      <div
        role="listbox"
        aria-label={ariaLabel}
        aria-hidden={!open}
        className={`absolute ${
          align === "right" ? "right-0" : "left-0"
        } ${
          placement === "top" ? "bottom-full mb-1.5 origin-bottom" : "top-full mt-1.5 origin-top"
        } z-50 min-w-full w-max max-w-[min(18rem,calc(100vw-2rem))] max-h-60 overflow-y-auto overscroll-contain rounded-2xl border p-1.5 backdrop-blur-xl transition-all duration-150 ease-out ${menuSurfaceCls} ${
          open
            ? "opacity-100 scale-100 translate-y-0 pointer-events-auto"
            : placement === "top"
            ? "opacity-0 scale-95 translate-y-1 pointer-events-none"
            : "opacity-0 scale-95 -translate-y-1 pointer-events-none"
        } ${menuClassName}`}
      >
        {normalized.map((opt) => {
          const isActive = String(opt.value) === String(value);
          return (
            <button
              key={String(opt.value)}
              ref={isActive ? activeOptRef : null}
              type="button"
              role="option"
              tabIndex={open ? 0 : -1}
              aria-selected={isActive}
              onClick={() => handleSelect(opt.value)}
              className={`w-full flex items-center justify-between gap-2.5 px-2.5 py-2 rounded-xl text-xs font-semibold text-left transition duration-100 cursor-pointer ${
                isActive
                  ? effectiveLight
                    ? accentSet.activeLight
                    : accentSet.activeDark
                  : idleOptionCls
              } ${optionClassName}`}
            >
              <span className="truncate">{opt.label}</span>
              {showCheck && isActive && (
                <Check
                  className={`w-3.5 h-3.5 shrink-0 ${
                    effectiveLight ? accentSet.checkLight : accentSet.checkDark
                  }`}
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
