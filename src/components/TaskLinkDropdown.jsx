import React, { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Plus, Search, Target, X } from "lucide-react";

const MAX_LIST_GROUPS_ORDER = ["My Day", "Important", "Planned", "Tasks"];

function resolveTaskListBadge(task, customListMap) {
  if (task.listId && customListMap.has(task.listId)) {
    const list = customListMap.get(task.listId);
    const name = list?.name || "Custom";
    return {
      label: name,
      kind: "custom",
      sortGroup: `custom:${name.toLowerCase()}`,
    };
  }
  if (task.myDay) {
    return { label: "My Day", kind: "system", sortGroup: "My Day" };
  }
  if (task.important) {
    return { label: "Important", kind: "system", sortGroup: "Important" };
  }
  if (task.dueDate) {
    return { label: "Planned", kind: "system", sortGroup: "Planned" };
  }
  return { label: "Tasks", kind: "system", sortGroup: "Tasks" };
}

/**
 * Custom dark-glass task-linking dropdown for the Focus Timer.
 * - Shows ALL incomplete tasks from every list with a muted list badge.
 * - Includes built-in search/filter when there are more than 3 tasks.
 * - Includes an inline "+ Add new task" row that creates and immediately links a task.
 * - Opens upward (`bottom-full`) so it never overlaps the Start Focus / Reset buttons.
 */
export default function TaskLinkDropdown({
  tasks = [],
  customLists = [],
  value = "",
  onChange,
  onQuickAddTask,
  isLight = false,
  className = "",
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [adding, setAdding] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [addError, setAddError] = useState("");

  const rootRef = useRef(null);
  const searchInputRef = useRef(null);
  const addInputRef = useRef(null);

  const customListMap = useMemo(() => {
    const map = new Map();
    for (const l of customLists || []) {
      if (l?.id) map.set(l.id, l);
    }
    return map;
  }, [customLists]);

  const incompleteTasks = useMemo(() => {
    return (tasks || [])
      .filter((t) => t && !t.completed)
      .map((t) => ({
        ...t,
        _badge: resolveTaskListBadge(t, customListMap),
      }))
      .sort((a, b) => {
        const ai = MAX_LIST_GROUPS_ORDER.indexOf(a._badge.sortGroup);
        const bi = MAX_LIST_GROUPS_ORDER.indexOf(b._badge.sortGroup);
        if (ai !== -1 && bi !== -1) return ai - bi;
        if (ai !== -1) return -1;
        if (bi !== -1) return 1;
        if (a._badge.sortGroup !== b._badge.sortGroup) {
          return a._badge.sortGroup.localeCompare(b._badge.sortGroup);
        }
        return (b.createdAt || 0) - (a.createdAt || 0);
      });
  }, [tasks, customListMap]);

  const showSearch = incompleteTasks.length > 3;

  const filteredTasks = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return incompleteTasks;
    return incompleteTasks.filter((t) => {
      const titleMatch = String(t.title || "").toLowerCase().includes(q);
      const badgeMatch = String(t._badge.label || "").toLowerCase().includes(q);
      return titleMatch || badgeMatch;
    });
  }, [incompleteTasks, query]);

  const activeTask = useMemo(
    () => incompleteTasks.find((t) => String(t.id) === String(value)) || null,
    [incompleteTasks, value]
  );

  const closeMenu = () => {
    setOpen(false);
    setQuery("");
    setAdding(false);
    setNewTitle("");
    setAddError("");
  };

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) {
        closeMenu();
      }
    };
    const handleKey = (e) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        if (adding) {
          setAdding(false);
          setNewTitle("");
          setAddError("");
        } else {
          closeMenu();
        }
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
  }, [open, adding]);

  useEffect(() => {
    if (open && adding && addInputRef.current) {
      addInputRef.current.focus();
    } else if (open && showSearch && !adding && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [open, adding, showSearch]);

  const handleSelect = (taskId) => {
    onChange?.(taskId);
    closeMenu();
  };

  const handleCreateTask = async (titleOverride) => {
    const clean = String(titleOverride ?? newTitle).trim();
    if (!clean || submitting || !onQuickAddTask) return;
    setSubmitting(true);
    setAddError("");
    try {
      const createdId = await onQuickAddTask(clean);
      if (createdId) {
        onChange?.(String(createdId));
      }
      setNewTitle("");
      setQuery("");
      setAdding(false);
      setOpen(false);
    } catch {
      setAddError("Could not create task. Try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const menuSurfaceCls = isLight
    ? "bg-white/95 border-slate-200 text-slate-900 shadow-2xl"
    : "bg-[#0b1120]/95 border-white/15 text-white shadow-2xl shadow-black/70";

  const dividerCls = isLight ? "border-slate-200" : "border-white/10";
  const mutedBadgeCls = isLight
    ? "bg-slate-200/80 text-slate-600 border-slate-300/70"
    : "bg-white/[0.07] text-slate-300/85 border-white/10";
  const idleRowCls = isLight
    ? "text-slate-700 hover:bg-slate-100 border border-transparent"
    : "text-slate-200 hover:bg-white/10 border border-transparent";
  const activeRowCls = isLight
    ? "bg-cyan-100 text-cyan-900 border border-cyan-300"
    : "bg-cyan-500/20 text-cyan-200 border border-cyan-400/35";
  const inputSurfaceCls = isLight
    ? "bg-slate-100 border-slate-300 text-slate-900 placeholder-slate-400"
    : "bg-white/[0.06] border-white/15 text-white placeholder-slate-400";

  return (
    <div
      ref={rootRef}
      className={`relative w-full ${open ? "z-30" : "z-10"} ${className}`}
    >
      <button
        type="button"
        aria-label="Link a task"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => (open ? closeMenu() : setOpen(true))}
        className={`w-full px-3.5 md:px-4 py-2 rounded-xl border text-xs font-semibold flex items-center justify-between gap-2 transition duration-150 outline-none cursor-pointer ${
          isLight
            ? "bg-slate-100 border-slate-300 text-slate-900 hover:bg-slate-200/70"
            : "bg-white/10 border-white/15 text-white hover:bg-white/15"
        } ${
          open
            ? isLight
              ? "ring-2 ring-cyan-500/30 border-cyan-400"
              : "ring-2 ring-cyan-400/40 border-cyan-400/50"
            : ""
        }`}
      >
        <span className="flex items-center gap-2 min-w-0 flex-1 text-left">
          {activeTask ? (
            <>
              <Target className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
              <span className="truncate">{activeTask.title}</span>
              <span
                className={`hidden sm:inline-flex text-[10px] font-bold px-1.5 py-0.5 rounded-md border shrink-0 max-w-[6.5rem] truncate ${mutedBadgeCls}`}
              >
                {activeTask._badge.label}
              </span>
            </>
          ) : (
            <span className={isLight ? "text-slate-600 truncate" : "text-slate-300 truncate"}>
              Link a task (optional)...
            </span>
          )}
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 shrink-0 opacity-75 transition-transform duration-200 ${
            open ? "rotate-180 opacity-100" : ""
          }`}
        />
      </button>

      {/* Opens upward so it NEVER overlaps the Start Focus / Reset buttons below */}
      <div
        role="listbox"
        aria-label="Link a task"
        aria-hidden={!open}
        className={`absolute left-0 right-0 bottom-full mb-2 origin-bottom z-50 flex flex-col max-h-[min(19rem,55vh)] rounded-2xl border backdrop-blur-xl overflow-hidden transition-all duration-150 ease-out ${menuSurfaceCls} ${
          open
            ? "opacity-100 scale-100 translate-y-0 pointer-events-auto"
            : "opacity-0 scale-95 translate-y-1 pointer-events-none"
        }`}
      >
        {/* Optional Search / Filter Bar */}
        {showSearch && (
          <div className={`p-2 border-b shrink-0 ${dividerCls}`}>
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 opacity-50 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                value={query}
                tabIndex={open ? 0 : -1}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search tasks or list..."
                className={`w-full pl-8 pr-7 py-1.5 rounded-xl border text-xs outline-none focus:border-cyan-400/60 ${inputSurfaceCls}`}
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 opacity-60 hover:opacity-100 p-0.5 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* Pinned None / Unlink + Scrollable Task List */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-1.5 space-y-0.5">
          <button
            type="button"
            role="option"
            tabIndex={open ? 0 : -1}
            aria-selected={!value}
            onClick={() => handleSelect("")}
            className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl text-xs font-semibold text-left transition cursor-pointer ${
              !value ? activeRowCls : idleRowCls
            }`}
          >
            <span className="truncate opacity-85">None / Unlink</span>
            {!value && (
              <Check className={`w-3.5 h-3.5 shrink-0 ${isLight ? "text-cyan-600" : "text-cyan-400"}`} />
            )}
          </button>

          {filteredTasks.length > 0 && (
            <div className={`my-1 border-t ${dividerCls}`} />
          )}

          {filteredTasks.map((t) => {
            const isActive = String(t.id) === String(value);
            return (
              <button
                key={t.id}
                type="button"
                role="option"
                tabIndex={open ? 0 : -1}
                aria-selected={isActive}
                onClick={() => handleSelect(String(t.id))}
                className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl text-xs font-semibold text-left transition cursor-pointer ${
                  isActive ? activeRowCls : idleRowCls
                }`}
              >
                <span className="flex items-center gap-1.5 min-w-0 flex-1">
                  <Target
                    className={`w-3 h-3 shrink-0 ${
                      isActive ? "text-cyan-400" : "opacity-55"
                    }`}
                  />
                  <span className="truncate">{t.title}</span>
                </span>
                <span className="flex items-center gap-1.5 shrink-0">
                  <span
                    className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md border max-w-[6rem] truncate ${mutedBadgeCls}`}
                  >
                    {t._badge.label}
                  </span>
                  {isActive && (
                    <Check className={`w-3.5 h-3.5 shrink-0 ${isLight ? "text-cyan-600" : "text-cyan-400"}`} />
                  )}
                </span>
              </button>
            );
          })}

          {filteredTasks.length === 0 && (
            <div className="px-2.5 py-3 text-center space-y-2">
              <div className={`text-[11px] ${isLight ? "text-slate-500" : "text-slate-400"}`}>
                {query.trim()
                  ? `No tasks match "${query.trim()}"`
                  : "No incomplete tasks yet."}
              </div>
              {query.trim() && onQuickAddTask && (
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleCreateTask(query)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/35 text-cyan-300 text-[11px] font-bold transition cursor-pointer disabled:opacity-50"
                >
                  <Plus className="w-3 h-3" />
                  Add &amp; link &ldquo;{query.trim()}&rdquo;
                </button>
              )}
            </div>
          )}
        </div>

        {/* Quick "+ Add new task" footer */}
        {onQuickAddTask && (
          <div className={`p-1.5 border-t shrink-0 ${dividerCls}`}>
            {adding ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleCreateTask();
                }}
                className="space-y-1.5"
              >
                <div className="flex items-center gap-1.5">
                  <input
                    ref={addInputRef}
                    type="text"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="New task title..."
                    disabled={submitting}
                    className={`flex-1 min-w-0 px-2.5 py-1.5 rounded-xl border text-xs outline-none focus:border-cyan-400/60 ${inputSurfaceCls}`}
                  />
                  <button
                    type="submit"
                    disabled={!newTitle.trim() || submitting}
                    className="px-2.5 py-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-xs font-extrabold shrink-0 hover:opacity-95 disabled:opacity-45 cursor-pointer"
                  >
                    {submitting ? "..." : "Add"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAdding(false);
                      setNewTitle("");
                      setAddError("");
                    }}
                    aria-label="Cancel adding task"
                    className={`p-1.5 rounded-xl shrink-0 cursor-pointer ${
                      isLight ? "hover:bg-slate-200 text-slate-600" : "hover:bg-white/10 text-slate-300"
                    }`}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
                {addError && (
                  <div className="text-[10px] text-rose-400 font-semibold px-1 text-left">
                    {addError}
                  </div>
                )}
              </form>
            ) : (
              <button
                type="button"
                tabIndex={open ? 0 : -1}
                onClick={() => {
                  setAdding(true);
                  if (query.trim()) setNewTitle(query.trim());
                }}
                className={`w-full flex items-center gap-2 px-2.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                  isLight
                    ? "text-cyan-700 hover:bg-cyan-50"
                    : "text-cyan-300 hover:bg-cyan-500/15"
                }`}
              >
                <Plus className="w-3.5 h-3.5 shrink-0" />
                <span>Add new task</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
