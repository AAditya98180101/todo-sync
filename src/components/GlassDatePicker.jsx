import React, { useEffect, useMemo, useRef, useState } from "react";
import { Calendar, ChevronLeft, ChevronRight, Clock, X } from "lucide-react";
import {
  formatLocalDateKey,
  getDateKeyOffset,
  getTodayKey,
  parseLocalDateKey,
} from "../utils/date";

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

const QUICK_TIMES = [
  { label: "9:00 AM", h: 9, m: 0 },
  { label: "12:00 PM", h: 12, m: 0 },
  { label: "6:00 PM", h: 18, m: 0 },
  { label: "9:00 PM", h: 21, m: 0 },
];

const ACCENT_STYLES = {
  cyan: {
    activeBtnDark: "bg-cyan-500/15 border-cyan-400/40 text-cyan-200 hover:bg-cyan-500/20",
    activeBtnLight: "bg-cyan-50 border-cyan-300 text-cyan-900 hover:bg-cyan-100",
    ringDark: "ring-2 ring-cyan-400/40 border-cyan-400/60",
    ringLight: "ring-2 ring-cyan-500/30 border-cyan-400",
    selectedDayDark: "bg-cyan-500/25 text-cyan-200 border border-cyan-400/60 shadow-sm shadow-cyan-500/20",
    selectedDayLight: "bg-cyan-500 text-white border border-cyan-600 shadow-sm",
    todayDotDark: "ring-1 ring-cyan-400/50 text-cyan-300",
    todayDotLight: "ring-1 ring-cyan-500/50 text-cyan-700",
    chipActiveDark: "bg-cyan-500/20 text-cyan-200 border border-cyan-400/40",
    chipActiveLight: "bg-cyan-100 text-cyan-900 border border-cyan-300",
    iconActive: "text-cyan-400",
    ctaDark: "bg-cyan-500 hover:bg-cyan-400 text-slate-950",
    ctaLight: "bg-cyan-600 hover:bg-cyan-700 text-white",
  },
  amber: {
    activeBtnDark: "bg-amber-500/15 border-amber-400/40 text-amber-200 hover:bg-amber-500/20",
    activeBtnLight: "bg-amber-50 border-amber-300 text-amber-900 hover:bg-amber-100",
    ringDark: "ring-2 ring-amber-400/40 border-amber-400/60",
    ringLight: "ring-2 ring-amber-500/30 border-amber-400",
    selectedDayDark: "bg-amber-500/25 text-amber-200 border border-amber-400/60 shadow-sm shadow-amber-500/20",
    selectedDayLight: "bg-amber-500 text-white border border-amber-600 shadow-sm",
    todayDotDark: "ring-1 ring-amber-400/50 text-amber-300",
    todayDotLight: "ring-1 ring-amber-500/50 text-amber-700",
    chipActiveDark: "bg-amber-500/20 text-amber-200 border border-amber-400/40",
    chipActiveLight: "bg-amber-100 text-amber-900 border border-amber-300",
    iconActive: "text-amber-400",
    ctaDark: "bg-amber-400 hover:bg-amber-300 text-slate-950",
    ctaLight: "bg-amber-500 hover:bg-amber-600 text-white",
  },
};

function parseTimePart(value) {
  if (typeof value === "string" && value.includes("T")) {
    const timeStr = value.split("T")[1] || "";
    const [hRaw, mRaw] = timeStr.slice(0, 5).split(":").map(Number);
    if (Number.isFinite(hRaw) && Number.isFinite(mRaw)) {
      return {
        hour: Math.max(0, Math.min(23, hRaw)),
        minute: Math.max(0, Math.min(59, mRaw)),
      };
    }
  }
  const now = new Date();
  return { hour: (now.getHours() + 1) % 24, minute: 0 };
}

function buildDateTimeValue(dateKey, hour24, minute) {
  const h = String(Math.max(0, Math.min(23, hour24))).padStart(2, "0");
  const m = String(Math.max(0, Math.min(59, minute))).padStart(2, "0");
  return `${dateKey}T${h}:${m}`;
}

function to12Hour(hour24) {
  const period = hour24 >= 12 ? "PM" : "AM";
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return { hour12, period };
}

function to24Hour(hour12, period) {
  if (period === "AM") return hour12 === 12 ? 0 : hour12;
  return hour12 === 12 ? 12 : hour12 + 12;
}

function formatTriggerLabel(value, mode, placeholder) {
  if (!value) return placeholder;
  const dateKey = value.slice(0, 10);
  const todayKey = getTodayKey();
  const tomorrowKey = getDateKeyOffset(1);
  const parsedDate = parseLocalDateKey(dateKey);

  let datePart = "";
  if (dateKey === todayKey) {
    datePart = "Today";
  } else if (dateKey === tomorrowKey) {
    datePart = "Tomorrow";
  } else {
    const sameYear = parsedDate.getFullYear() === new Date().getFullYear();
    datePart = parsedDate.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      ...(sameYear ? {} : { year: "numeric" }),
    });
  }

  if (mode === "datetime") {
    const { hour, minute } = parseTimePart(value);
    const { hour12, period } = to12Hour(hour);
    return `${datePart} · ${hour12}:${String(minute).padStart(2, "0")} ${period}`;
  }
  return datePart;
}

/**
 * Custom dark-glass date & datetime popover picker replacing native
 * <input type="date"> and <input type="datetime-local"> OS popups.
 */
export default function GlassDatePicker({
  mode = "date",
  value = "",
  onChange,
  isLight = false,
  accent,
  placeholder,
  ariaLabel,
  title,
  label,
  align = "left",
  placement = "top",
  disabled = false,
  className = "",
  buttonClassName = "",
  menuClassName = "",
}) {
  const isDateTime = mode === "datetime";
  const resolvedAccent = accent || (isDateTime ? "amber" : "cyan");
  const accentSet = ACCENT_STYLES[resolvedAccent] || ACCENT_STYLES.cyan;
  const resolvedPlaceholder = placeholder || (isDateTime ? "Set alarm" : "Set date");

  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);

  const todayKey = getTodayKey();
  const tomorrowKey = getDateKeyOffset(1);
  const selectedDateKey = value ? value.slice(0, 10) : "";

  const [viewMonth, setViewMonth] = useState(() => {
    const base = selectedDateKey ? parseLocalDateKey(selectedDateKey) : new Date();
    return { year: base.getFullYear(), month: base.getMonth() };
  });

  const [draftTime, setDraftTime] = useState(() => parseTimePart(value));

  const handleToggle = () => {
    if (disabled) return;
    setOpen((prev) => {
      const next = !prev;
      if (next) {
        const base = value ? parseLocalDateKey(value.slice(0, 10)) : new Date();
        setViewMonth({ year: base.getFullYear(), month: base.getMonth() });
        if (isDateTime) {
          setDraftTime(parseTimePart(value));
        }
      }
      return next;
    });
  };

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

  const calendarCells = useMemo(() => {
    const firstOfMonth = new Date(viewMonth.year, viewMonth.month, 1);
    const startWeekday = firstOfMonth.getDay();
    const daysInMonth = new Date(viewMonth.year, viewMonth.month + 1, 0).getDate();
    const cells = [];

    for (let i = 0; i < startWeekday; i += 1) {
      cells.push(null);
    }
    for (let d = 1; d <= daysInMonth; d += 1) {
      const dateObj = new Date(viewMonth.year, viewMonth.month, d);
      cells.push({
        day: d,
        key: formatLocalDateKey(dateObj),
      });
    }
    return cells;
  }, [viewMonth.year, viewMonth.month]);

  const monthHeading = useMemo(() => {
    const d = new Date(viewMonth.year, viewMonth.month, 1);
    return d.toLocaleDateString("en-US", { month: "long", year: "numeric" });
  }, [viewMonth.year, viewMonth.month]);

  const stepMonth = (delta) => {
    setViewMonth((prev) => {
      const next = new Date(prev.year, prev.month + delta, 1);
      return { year: next.getFullYear(), month: next.getMonth() };
    });
  };

  const commitDate = (dateKey, closeAfter = true) => {
    if (!isDateTime) {
      onChange?.(dateKey);
      if (closeAfter) setOpen(false);
      return;
    }
    onChange?.(buildDateTimeValue(dateKey, draftTime.hour, draftTime.minute));
    if (closeAfter) setOpen(false);
  };

  const commitTime = (hour24, minute, closeAfter = false) => {
    setDraftTime({ hour: hour24, minute });
    const baseKey = selectedDateKey || todayKey;
    onChange?.(buildDateTimeValue(baseKey, hour24, minute));
    if (closeAfter) setOpen(false);
  };

  const handleClear = () => {
    onChange?.("");
    setOpen(false);
  };

  const { hour12, period } = to12Hour(draftTime.hour);

  const surfaceCls = isLight
    ? "bg-white/95 border-slate-200 text-slate-900 shadow-2xl"
    : "bg-[#0b1120]/95 border-white/15 text-white shadow-2xl shadow-black/60";

  const dividerCls = isLight ? "border-slate-200" : "border-white/10";
  const subtleBtnCls = isLight
    ? "bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200"
    : "bg-white/5 hover:bg-white/10 text-slate-200 border border-white/10";

  const idleTriggerCls = isLight
    ? "bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200/70"
    : "bg-white/5 border-white/15 text-slate-200 hover:bg-white/10";

  const triggerText = formatTriggerLabel(value, mode, resolvedPlaceholder);
  const TriggerIcon = isDateTime ? Clock : Calendar;

  return (
    <div
      ref={rootRef}
      className={`relative inline-flex items-center gap-1.5 ${open ? "z-40" : "z-10"} ${className}`}
      title={title}
    >
      {label && (
        <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider opacity-65">
          <TriggerIcon
            className={`w-3.5 h-3.5 ${
              value || !isDateTime ? accentSet.iconActive : "opacity-65"
            }`}
          />
          {label}
        </span>
      )}

      <button
        type="button"
        disabled={disabled}
        aria-label={ariaLabel || title || label}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={handleToggle}
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-semibold transition duration-150 outline-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
          value
            ? isLight
              ? accentSet.activeBtnLight
              : accentSet.activeBtnDark
            : idleTriggerCls
        } ${
          open ? (isLight ? accentSet.ringLight : accentSet.ringDark) : ""
        } ${buttonClassName}`}
      >
        {!label && (
          <TriggerIcon
            className={`w-3.5 h-3.5 shrink-0 ${value ? accentSet.iconActive : "opacity-65"}`}
          />
        )}
        <span className={value ? "" : "opacity-65"}>{triggerText}</span>
        {value && (
          <span
            role="button"
            tabIndex={0}
            aria-label={`Clear ${label || (isDateTime ? "alarm" : "due date")}`}
            onClick={(e) => {
              e.stopPropagation();
              handleClear();
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                e.stopPropagation();
                handleClear();
              }
            }}
            className="ml-0.5 p-0.5 rounded hover:bg-white/15 opacity-70 hover:opacity-100 transition"
          >
            <X className="w-3 h-3" />
          </span>
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label={ariaLabel || (isDateTime ? "Choose alarm date and time" : "Choose due date")}
          className={`absolute ${
            align === "right" ? "right-0" : "left-0"
          } ${
            placement === "top" ? "bottom-full mb-2 origin-bottom" : "top-full mt-2 origin-top"
          } z-40 w-[17.25rem] max-w-[calc(100vw-2rem)] rounded-2xl border p-3 backdrop-blur-xl ${surfaceCls} ${menuClassName}`}
        >
          {/* Quick Actions */}
          <div className={`flex items-center gap-1.5 pb-2.5 mb-2.5 border-b ${dividerCls}`}>
            <button
              type="button"
              onClick={() => commitDate(todayKey, true)}
              className={`flex-1 px-2 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                selectedDateKey === todayKey
                  ? isLight
                    ? accentSet.chipActiveLight
                    : accentSet.chipActiveDark
                  : subtleBtnCls
              }`}
            >
              Today
            </button>
            <button
              type="button"
              onClick={() => commitDate(tomorrowKey, true)}
              className={`flex-1 px-2 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                selectedDateKey === tomorrowKey
                  ? isLight
                    ? accentSet.chipActiveLight
                    : accentSet.chipActiveDark
                  : subtleBtnCls
              }`}
            >
              Tomorrow
            </button>
            {!isDateTime && (
              <button
                type="button"
                onClick={() => commitDate(getDateKeyOffset(7), true)}
                className={`px-2 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${subtleBtnCls}`}
              >
                +7d
              </button>
            )}
            <button
              type="button"
              onClick={handleClear}
              className={`px-2 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                isLight
                  ? "text-rose-600 hover:bg-rose-50 border border-transparent"
                  : "text-rose-300 hover:bg-rose-500/15 border border-transparent"
              }`}
            >
              Clear
            </button>
          </div>

          {/* Month Header */}
          <div className="flex items-center justify-between mb-2">
            <button
              type="button"
              onClick={() => stepMonth(-1)}
              aria-label="Previous month"
              className={`p-1 rounded-lg transition cursor-pointer ${
                isLight ? "hover:bg-slate-100 text-slate-700" : "hover:bg-white/10 text-slate-300"
              }`}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-xs font-extrabold tracking-wide">{monthHeading}</span>
            <button
              type="button"
              onClick={() => stepMonth(1)}
              aria-label="Next month"
              className={`p-1 rounded-lg transition cursor-pointer ${
                isLight ? "hover:bg-slate-100 text-slate-700" : "hover:bg-white/10 text-slate-300"
              }`}
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Weekday labels */}
          <div className="grid grid-cols-7 gap-1 mb-1">
            {WEEKDAYS.map((wd) => (
              <div
                key={wd}
                className="text-center text-[10px] font-bold uppercase tracking-wider opacity-45"
              >
                {wd}
              </div>
            ))}
          </div>

          {/* Day Grid */}
          <div className="grid grid-cols-7 gap-1">
            {calendarCells.map((cell, idx) => {
              if (!cell) {
                return <div key={`empty-${idx}`} className="h-7" />;
              }
              const isSelected = selectedDateKey === cell.key;
              const isToday = todayKey === cell.key;
              return (
                <button
                  key={cell.key}
                  type="button"
                  onClick={() => commitDate(cell.key, !isDateTime)}
                  aria-label={cell.key}
                  aria-pressed={isSelected}
                  className={`h-7 w-full rounded-lg text-[11px] font-bold flex items-center justify-center transition cursor-pointer ${
                    isSelected
                      ? isLight
                        ? accentSet.selectedDayLight
                        : accentSet.selectedDayDark
                      : isToday
                      ? isLight
                        ? `${accentSet.todayDotLight} hover:bg-slate-100`
                        : `${accentSet.todayDotDark} hover:bg-white/10`
                      : isLight
                      ? "text-slate-700 hover:bg-slate-100"
                      : "text-slate-200 hover:bg-white/10"
                  }`}
                >
                  {cell.day}
                </button>
              );
            })}
          </div>

          {/* Time Picker (ALARM / datetime mode) */}
          {isDateTime && (
            <div className={`mt-2.5 pt-2.5 border-t ${dividerCls} space-y-2`}>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <div
                    className={`inline-flex items-center rounded-lg border overflow-hidden ${
                      isLight ? "bg-slate-100 border-slate-300" : "bg-[#11192d] border-white/15"
                    }`}
                  >
                    <button
                      type="button"
                      aria-label="Decrease hour"
                      onClick={() => {
                        const prevH12 = hour12 === 1 ? 12 : hour12 - 1;
                        commitTime(to24Hour(prevH12, period), draftTime.minute);
                      }}
                      className={`px-1.5 py-1 text-xs font-bold transition cursor-pointer ${
                        isLight ? "hover:bg-slate-200 text-slate-700" : "hover:bg-white/10 text-slate-300"
                      }`}
                    >
                      -
                    </button>
                    <span className="px-1.5 text-xs font-extrabold tabular-nums min-w-[1.6rem] text-center">
                      {String(hour12).padStart(2, "0")}
                    </span>
                    <button
                      type="button"
                      aria-label="Increase hour"
                      onClick={() => {
                        const nextH12 = hour12 === 12 ? 1 : hour12 + 1;
                        commitTime(to24Hour(nextH12, period), draftTime.minute);
                      }}
                      className={`px-1.5 py-1 text-xs font-bold transition cursor-pointer ${
                        isLight ? "hover:bg-slate-200 text-slate-700" : "hover:bg-white/10 text-slate-300"
                      }`}
                    >
                      +
                    </button>
                  </div>
                  <span className="text-xs font-black opacity-60">:</span>
                  <div
                    className={`inline-flex items-center rounded-lg border overflow-hidden ${
                      isLight ? "bg-slate-100 border-slate-300" : "bg-[#11192d] border-white/15"
                    }`}
                  >
                    <button
                      type="button"
                      aria-label="Decrease minute"
                      onClick={() => {
                        const prevMin = (draftTime.minute + 55) % 60;
                        commitTime(draftTime.hour, prevMin);
                      }}
                      className={`px-1.5 py-1 text-xs font-bold transition cursor-pointer ${
                        isLight ? "hover:bg-slate-200 text-slate-700" : "hover:bg-white/10 text-slate-300"
                      }`}
                    >
                      -
                    </button>
                    <span className="px-1.5 text-xs font-extrabold tabular-nums min-w-[1.6rem] text-center">
                      {String(draftTime.minute).padStart(2, "0")}
                    </span>
                    <button
                      type="button"
                      aria-label="Increase minute"
                      onClick={() => {
                        const nextMin = (draftTime.minute + 5) % 60;
                        commitTime(draftTime.hour, nextMin);
                      }}
                      className={`px-1.5 py-1 text-xs font-bold transition cursor-pointer ${
                        isLight ? "hover:bg-slate-200 text-slate-700" : "hover:bg-white/10 text-slate-300"
                      }`}
                    >
                      +
                    </button>
                  </div>
                </div>

                <div
                  className={`inline-flex rounded-lg border overflow-hidden ${
                    isLight ? "border-slate-300" : "border-white/15"
                  }`}
                >
                  {["AM", "PM"].map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => commitTime(to24Hour(hour12, p), draftTime.minute)}
                      className={`px-2 py-1 text-[11px] font-extrabold transition cursor-pointer ${
                        period === p
                          ? isLight
                            ? accentSet.chipActiveLight
                            : accentSet.chipActiveDark
                          : isLight
                          ? "bg-slate-100 text-slate-600 hover:bg-slate-200"
                          : "bg-white/5 text-slate-300 hover:bg-white/10"
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-4 gap-1">
                {QUICK_TIMES.map((qt) => {
                  const isActiveTime = draftTime.hour === qt.h && draftTime.minute === qt.m;
                  return (
                    <button
                      key={qt.label}
                      type="button"
                      onClick={() => commitTime(qt.h, qt.m, true)}
                      className={`px-1 py-1 rounded-lg text-[10px] font-bold transition cursor-pointer ${
                        isActiveTime
                          ? isLight
                            ? accentSet.chipActiveLight
                            : accentSet.chipActiveDark
                          : subtleBtnCls
                      }`}
                    >
                      {qt.label.replace(":00 ", " ")}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => {
                  const baseKey = selectedDateKey || todayKey;
                  onChange?.(buildDateTimeValue(baseKey, draftTime.hour, draftTime.minute));
                  setOpen(false);
                }}
                className={`w-full py-1.5 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                  isLight ? accentSet.ctaLight : accentSet.ctaDark
                }`}
              >
                Set Alarm
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
