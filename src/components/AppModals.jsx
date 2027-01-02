import React from "react";
import {
  AlertCircle,
  BellRing,
  Check,
  Copy,
  Grid,
  LogOut,
  Palette,
  Search,
  Shuffle,
  Sliders,
  Star,
  Sun,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { THEMES, THEME_CATEGORIES } from "../data/themes";
import { loadSoundSettings } from "../utils/audio";
import { useDialogA11y } from "../utils/useDialogA11y";
import GlassSelect from "./GlassSelect";

export default function AppModals({
  user,
  isLight,
  theme,
  themeId,
  setThemeId,
  uiPrefs,
  setUiPrefs,
  subtleBtn,
  hoverItem,
  dividerCls,
  showToast,
  // Edit Task modal
  editingTask,
  setEditingTask,
  editTitle,
  setEditTitle,
  editDue,
  setEditDue,
  editRepeat,
  setEditRepeat,
  editAlarm,
  setEditAlarm,
  editMyDay,
  setEditMyDay,
  editImportant,
  setEditImportant,
  editNote,
  setEditNote,
  saveEditTask,
  // Theme Studio drawer
  showThemeMenu,
  setShowThemeMenu,
  themeFilter,
  setThemeFilter,
  applyRandomTheme,
  // Command Palette
  showCmdPalette,
  setShowCmdPalette,
  cmdQuery,
  handleCmdInput,
  cmdViews,
  cmdThemes,
  cmdTasks,
  setActiveView,
  setSearchQuery,
  // Share List modal
  sharingList,
  setSharingListId,
  copiedShare,
  setCopiedShare,
  renameListInput,
  setRenameListInput,
  handleRenameList,
  handleDeleteOrLeaveList,
  // Ringing Alarm modal
  ringingTask,
  handleSnoozeAlarm,
  handleDismissAlarm,
  toggleTaskField,
  // Import Backup modal
  pendingImport,
  isImporting,
  cancelImportBackup,
  confirmImportBackup,
}) {
  const editDialogRef = useDialogA11y(Boolean(editingTask), () => setEditingTask(null));
  const themeDrawerRef = useDialogA11y(showThemeMenu, () => setShowThemeMenu(false));
  const cmdDialogRef = useDialogA11y(showCmdPalette, () => setShowCmdPalette(false));
  const shareDialogRef = useDialogA11y(Boolean(sharingList), () => setSharingListId(null));
  const importDialogRef = useDialogA11y(Boolean(pendingImport), () => {
    if (!isImporting) cancelImportBackup();
  });

  return (
    <>
      {/* TASK EDIT MODAL (DESKTOP & MOBILE) */}
      {editingTask && (
        <div
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setEditingTask(null)}
        >
          <form
            ref={editDialogRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label="Edit Task"
            onSubmit={saveEditTask}
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-md max-h-[90dvh] overflow-y-auto rounded-3xl border p-5 md:p-6 space-y-4 shadow-2xl animate-page-in outline-none ${
              isLight ? "bg-white border-slate-200 text-slate-900" : "bg-slate-900 border-white/15 text-white"
            }`}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-black">Edit Task</h3>
              <button type="button" onClick={() => setEditingTask(null)} className={`p-1.5 rounded-xl border ${subtleBtn}`} aria-label="Close edit task modal">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-[11px] font-bold uppercase opacity-65 block mb-1">Title</label>
                <input
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm font-semibold outline-none ${
                    isLight ? "bg-slate-50 border-slate-300" : "bg-white/5 border-white/15"
                  }`}
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="min-w-0">
                  <label className="text-[11px] font-bold uppercase opacity-65 block mb-1">Due Date</label>
                  <input
                    type="date"
                    value={editDue}
                    onChange={(e) => setEditDue(e.target.value)}
                    className={`w-full min-w-0 px-2.5 py-2 rounded-xl border text-xs outline-none ${
                      isLight ? "bg-slate-50 border-slate-300" : "bg-white/5 border-white/15"
                    }`}
                  />
                </div>
                <div className="min-w-0">
                  <label className="text-[11px] font-bold uppercase opacity-65 block mb-1">Repeat</label>
                  <GlassSelect
                    value={editRepeat}
                    onChange={(val) => setEditRepeat(String(val))}
                    ariaLabel="Repeat frequency"
                    isLight={isLight}
                    accent="violet"
                    align="right"
                    fullWidth
                    options={[
                      { value: "", label: "None" },
                      { value: "daily", label: "Daily" },
                      { value: "weekdays", label: "Weekdays" },
                      { value: "weekly", label: "Weekly" },
                      { value: "monthly", label: "Monthly" },
                    ]}
                    buttonClassName={`w-full min-w-0 px-2.5 py-2 rounded-xl border text-xs font-semibold outline-none ${
                      isLight ? "bg-slate-50 border-slate-300 text-slate-900" : "bg-white/5 border-white/15 text-white"
                    }`}
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold uppercase opacity-65 block mb-1">Alarm</label>
                <input
                  type="datetime-local"
                  value={editAlarm}
                  onChange={(e) => setEditAlarm(e.target.value)}
                  className={`w-full px-3 py-2 rounded-xl border text-xs outline-none ${
                    isLight ? "bg-amber-50 border-amber-300 text-amber-900" : "bg-amber-500/10 border-amber-500/30 text-amber-300"
                  }`}
                />
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setEditMyDay((v) => !v)}
                  className={`flex-1 py-2 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 ${
                    editMyDay ? "bg-sky-600 text-white border-sky-600" : subtleBtn
                  }`}
                >
                  <Sun className="w-3.5 h-3.5" /> My Day
                </button>
                <button
                  type="button"
                  onClick={() => setEditImportant((v) => !v)}
                  className={`flex-1 py-2 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 ${
                    editImportant ? "bg-amber-500 text-slate-950 border-amber-500" : subtleBtn
                  }`}
                >
                  <Star className="w-3.5 h-3.5" /> Important
                </button>
              </div>

              <div>
                <label className="text-[11px] font-bold uppercase opacity-65 block mb-1">Notes</label>
                <textarea
                  rows={3}
                  value={editNote}
                  onChange={(e) => setEditNote(e.target.value)}
                  placeholder="Optional details..."
                  className={`w-full px-3 py-2 rounded-xl border text-xs outline-none resize-none ${
                    isLight ? "bg-slate-50 border-slate-300" : "bg-white/5 border-white/15"
                  }`}
                />
              </div>
            </div>

            <div className="flex gap-2 pt-1">
              <button type="button" onClick={() => setEditingTask(null)} className={`flex-1 py-2.5 rounded-xl border text-xs font-bold ${subtleBtn}`}>
                Cancel
              </button>
              <button type="submit" className={`flex-1 py-2.5 rounded-xl bg-gradient-to-r ${theme.btn} text-white text-xs font-extrabold shadow`}>
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}

      {/* THEME STUDIO DRAWER */}
      {showThemeMenu && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs animate-modal-backdrop" onClick={() => setShowThemeMenu(false)}>
          <div
            ref={themeDrawerRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label="Theme Studio"
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-md h-full border-l p-5 overflow-y-auto shadow-2xl flex flex-col gap-5 animate-drawer-right outline-none ${
              isLight ? "bg-white/95 border-slate-200 text-slate-900" : "bg-slate-950/95 border-white/15 text-white"
            } backdrop-blur-2xl`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${theme.btn} flex items-center justify-center text-white shadow`}>
                  <Palette className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base font-black">Theme Studio</h2>
                  <p className="text-[11px] opacity-65">{THEMES.length} handcrafted themes & live glass FX</p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button onClick={applyRandomTheme} className={`px-2.5 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1 ${subtleBtn}`}>
                  <Shuffle className="w-3.5 h-3.5" /> Surprise
                </button>
                <button onClick={() => setShowThemeMenu(false)} className={`p-1.5 rounded-xl ${hoverItem}`} aria-label="Close theme studio">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className={`rounded-2xl border p-4 space-y-3.5 ${isLight ? "bg-slate-100/80 border-slate-200" : "bg-white/5 border-white/10"}`}>
              <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider opacity-75">
                <Sliders className="w-3.5 h-3.5" /> Visual Engine
              </div>

              <div className="flex items-center justify-between text-xs font-bold">
                <span>Animated Aurora Glow</span>
                <button
                  onClick={() => setUiPrefs((p) => ({ ...p, aurora: !p.aurora }))}
                  className={`px-3 py-1 rounded-full text-[11px] font-extrabold transition ${
                    uiPrefs.aurora ? `bg-gradient-to-r ${theme.btn} text-white` : subtleBtn
                  }`}
                >
                  {uiPrefs.aurora ? "ON" : "OFF"}
                </button>
              </div>

              <div>
                <div className="text-[11px] font-bold opacity-70 mb-1.5 flex items-center gap-1">
                  <Grid className="w-3 h-3" /> Background Texture
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { id: "none", label: "Clean" },
                    { id: "dots", label: "Dot Matrix" },
                    { id: "grid", label: "Subtle Grid" },
                  ].map((pt) => (
                    <button
                      key={pt.id}
                      onClick={() => setUiPrefs((p) => ({ ...p, pattern: pt.id }))}
                      className={`py-1.5 rounded-xl text-[11px] font-bold border transition ${
                        uiPrefs.pattern === pt.id
                          ? `bg-gradient-to-r ${theme.btn} text-white border-transparent shadow`
                          : subtleBtn
                      }`}
                    >
                      {pt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-[11px] font-bold opacity-70 mb-1.5">Glass Depth</div>
                <div className="grid grid-cols-3 gap-1.5">
                  {["crisp", "frosted", "ultra"].map((g) => (
                    <button
                      key={g}
                      onClick={() => setUiPrefs((p) => ({ ...p, glass: g }))}
                      className={`py-1.5 rounded-xl text-[11px] font-bold capitalize border transition ${
                        uiPrefs.glass === g
                          ? `bg-gradient-to-r ${theme.btn} text-white border-transparent shadow`
                          : subtleBtn
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-[11px] font-bold opacity-70 mb-1.5">Layout Density</div>
                <div className="grid grid-cols-2 gap-1.5">
                  {["comfortable", "compact"].map((d) => (
                    <button
                      key={d}
                      onClick={() => setUiPrefs((p) => ({ ...p, density: d }))}
                      className={`py-1.5 rounded-xl text-[11px] font-bold capitalize border transition ${
                        uiPrefs.density === d
                          ? `bg-gradient-to-r ${theme.btn} text-white border-transparent shadow`
                          : subtleBtn
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {THEME_CATEGORIES.map((tab) => {
                const count =
                  tab.id === "all"
                    ? THEMES.length
                    : tab.id === "dark" || tab.id === "light"
                    ? THEMES.filter((t) => t.mode === tab.id).length
                    : THEMES.filter((t) => t.category === tab.id).length;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setThemeFilter(tab.id)}
                    className={`px-2.5 py-1.5 rounded-xl text-xs font-extrabold border transition ${
                      themeFilter === tab.id
                        ? `bg-gradient-to-r ${theme.btn} text-white border-transparent shadow-sm`
                        : subtleBtn
                    }`}
                  >
                    {tab.label} ({count})
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-2 gap-2.5 pb-6">
              {THEMES.filter((t) => {
                if (themeFilter === "all") return true;
                if (themeFilter === "dark" || themeFilter === "light") return t.mode === themeFilter;
                return t.category === themeFilter;
              }).map((t) => {
                const selected = themeId === t.id;
                return (
                  <button
                    key={t.id}
                    onClick={() => {
                      setThemeId(t.id);
                      showToast(`Theme: ${t.name}`);
                    }}
                    className={`p-2.5 rounded-2xl border text-left transition relative group ${
                      selected
                        ? "border-emerald-500 ring-2 ring-emerald-400/40 scale-[1.01]"
                        : isLight
                        ? "border-slate-200 hover:border-slate-400"
                        : "border-white/10 hover:border-white/30"
                    }`}
                  >
                    <div className={`h-11 rounded-xl bg-gradient-to-r ${t.swatch} mb-2 relative overflow-hidden border border-white/15`}>
                      {selected && (
                        <div className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow">
                          <Check className="w-3 h-3 stroke-[3]" />
                        </div>
                      )}
                    </div>
                    <div className="text-xs font-extrabold truncate">{t.name}</div>
                    <div className="text-[10px] opacity-55 capitalize">{t.mode} • {t.category}</div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* COMMAND PALETTE */}
      {showCmdPalette && (
        <div
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-start justify-center pt-20 px-4 animate-modal-backdrop"
          onClick={() => setShowCmdPalette(false)}
        >
          <div
            ref={cmdDialogRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label="Command Palette"
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-lg rounded-3xl border shadow-2xl overflow-hidden animate-modal-spring outline-none ${
              isLight ? "bg-white border-slate-200 text-slate-900" : "bg-slate-900/95 border-white/15 text-white"
            } backdrop-blur-2xl`}
          >
            <div className={`flex items-center gap-3 px-4 py-3.5 border-b ${dividerCls}`}>
              <Search className="w-4 h-4 opacity-60" />
              <input
                autoFocus
                value={cmdQuery}
                onChange={(e) => handleCmdInput(e.target.value)}
                placeholder="Jump to view, search tasks, or type a theme name..."
                className="flex-1 bg-transparent text-sm outline-none font-medium"
              />
              <kbd className={`px-2 py-0.5 rounded text-[10px] font-mono opacity-70 ${isLight ? "bg-slate-200" : "bg-white/10"}`}>
                ESC
              </kbd>
            </div>

            <div className="max-h-80 overflow-y-auto p-2 space-y-3">
              {cmdViews.length > 0 && (
                <div>
                  <div className="px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider opacity-50">Navigate</div>
                  {cmdViews.map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.id}
                        onClick={() => {
                          setActiveView(item.id);
                          setSearchQuery("");
                          setShowCmdPalette(false);
                        }}
                        className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-semibold text-left ${hoverItem}`}
                      >
                        <Icon className={`w-4 h-4 ${item.color}`} />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {cmdThemes.length > 0 && (
                <div>
                  <div className="px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider opacity-50">Switch Theme</div>
                  {cmdThemes.map((t) => (
                    <button
                      key={t.id}
                      onClick={() => {
                        setThemeId(t.id);
                        setShowCmdPalette(false);
                        showToast(`Theme: ${t.name}`);
                      }}
                      className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-semibold text-left ${hoverItem}`}
                    >
                      <span className={`w-4 h-4 rounded-full bg-gradient-to-r ${t.swatch} border border-white/25`} />
                      <span>{t.name}</span>
                    </button>
                  ))}
                </div>
              )}

              {cmdTasks.length > 0 && (
                <div>
                  <div className="px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider opacity-50">Matching Tasks</div>
                  {cmdTasks.map((t) => (
                    <button
                      key={t.id}
                      onClick={() => {
                        setSearchQuery(t.title);
                        setShowCmdPalette(false);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-sm text-left ${hoverItem}`}
                    >
                      <span className="truncate">{t.title}</span>
                      <span className="text-[10px] opacity-60">{t.completed ? "Done" : "Active"}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MANAGE & SHARE LIST MODAL */}
      {sharingList && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSharingListId(null)}
        >
          <div
            ref={shareDialogRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label={`Manage ${sharingList.name}`}
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-sm max-h-[90dvh] overflow-y-auto rounded-3xl border p-5 md:p-6 text-center space-y-4 glass-pro animate-page-in outline-none ${
              isLight ? "bg-white border-slate-200 text-slate-900" : "bg-slate-900 border-white/15 text-white"
            }`}
          >
            <div>
              <h3 className="text-xl font-black mb-1">Manage &quot;{sharingList.name}&quot;</h3>
              <p className="text-xs opacity-70">Share this code to sync live with friends:</p>
            </div>
            <div
              className={`text-3xl font-black tracking-widest py-3 rounded-2xl border ${
                isLight ? "bg-slate-100 border-slate-300 text-cyan-700" : "bg-white/10 border-white/15 text-cyan-400"
              }`}
            >
              {sharingList.shareCode}
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => {
                  navigator.clipboard?.writeText(sharingList.shareCode);
                  setCopiedShare(true);
                  showToast("Share code copied!");
                  setTimeout(() => setCopiedShare(false), 2000);
                }}
                className="flex-1 py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-extrabold text-xs flex items-center justify-center gap-1.5"
              >
                <Copy className="w-4 h-4" /> {copiedShare ? "Copied!" : "Copy Code"}
              </button>
              <button onClick={() => setSharingListId(null)} className={`flex-1 py-2.5 rounded-xl border font-bold text-xs ${subtleBtn}`}>
                Close
              </button>
            </div>

            <div className={`pt-3 border-t ${dividerCls} space-y-2.5 text-left`}>
              <div className="flex gap-1.5">
                <input
                  value={renameListInput}
                  onChange={(e) => setRenameListInput(e.target.value)}
                  placeholder="Rename list..."
                  className={`flex-1 min-w-0 px-3 py-2 rounded-xl border text-xs outline-none ${
                    isLight ? "bg-slate-50 border-slate-300" : "bg-white/5 border-white/15"
                  }`}
                />
                <button
                  onClick={() => handleRenameList(sharingList)}
                  className={`px-3 py-2 rounded-xl border text-xs font-bold shrink-0 ${subtleBtn}`}
                >
                  Rename
                </button>
              </div>
              <button
                onClick={() => handleDeleteOrLeaveList(sharingList)}
                className={`w-full py-2 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 ${
                  isLight
                    ? "bg-rose-50 hover:bg-rose-100 border-rose-300 text-rose-700"
                    : "bg-rose-500/15 hover:bg-rose-500/25 border-rose-500/30 text-rose-400"
                }`}
              >
                {!sharingList.ownerId || sharingList.ownerId === (user?.uid || "guest") ? (
                  <>
                    <Trash2 className="w-3.5 h-3.5" /> Delete List
                  </>
                ) : (
                  <>
                    <LogOut className="w-3.5 h-3.5" /> Leave Shared List
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* RINGING ALARM MODAL WITH SNOOZE */}
      {ringingTask && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
          role="alertdialog"
          aria-modal="true"
          aria-label="Alarm ringing"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm max-h-[90dvh] overflow-y-auto rounded-3xl border border-amber-400/50 bg-slate-900 text-white p-6 md:p-7 text-center shadow-2xl animate-page-in"
          >
            <div className="w-16 h-16 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center mx-auto mb-3 animate-bounce ring-4 ring-amber-400/20">
              <BellRing className="w-8 h-8" />
            </div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-400/30 text-[10px] font-black uppercase tracking-wider text-amber-300 mb-2">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping" />
              Alarm Ringing &bull; Repeating
            </div>
            <h3 className="text-2xl font-black mb-5">{ringingTask.title}</h3>
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => handleSnoozeAlarm(ringingTask, 5)}
                className="w-full py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-sm shadow-lg shadow-amber-500/20 transition"
              >
                Snooze 5m
              </button>
              {ringingTask.id !== "test" && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      toggleTaskField(ringingTask, "completed");
                      handleDismissAlarm();
                    }}
                    className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-sm transition"
                  >
                    Mark Done ✓
                  </button>
                  <div className="grid grid-cols-3 gap-1.5">
                    {Array.from(new Set([loadSoundSettings().snoozeMins || 10, 10, 15, 60]))
                      .filter((m) => m !== 5)
                      .slice(0, 3)
                      .map((mins) => (
                        <button
                          key={mins}
                          type="button"
                          onClick={() => handleSnoozeAlarm(ringingTask, mins)}
                          className="py-2 rounded-xl border text-xs font-bold bg-amber-500/15 hover:bg-amber-500/25 border-amber-400/30 text-amber-300 transition"
                        >
                          +{mins < 60 ? `${mins}m` : "1h"}
                        </button>
                      ))}
                  </div>
                </>
              )}
              <button
                type="button"
                onClick={handleDismissAlarm}
                className="w-full py-3 rounded-xl bg-white/10 hover:bg-white/20 font-bold text-sm transition"
              >
                Dismiss
              </button>
            </div>
          </div>
        </div>
      )}

      {/* IMPORT BACKUP CONFIRMATION MODAL */}
      {pendingImport && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4"
          onClick={cancelImportBackup}
        >
          <div
            ref={importDialogRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby="import-confirm-title"
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-md max-h-[90dvh] overflow-y-auto rounded-3xl border p-6 shadow-2xl animate-page-in outline-none ${
              isLight ? "bg-white border-slate-200 text-slate-900" : "bg-slate-900 border-white/15 text-white"
            }`}
          >
            <div className="flex items-start justify-between gap-3 mb-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-amber-500/20 text-amber-500 flex items-center justify-center shrink-0">
                  <AlertCircle className="w-6 h-6" />
                </div>
                <div>
                  <h3 id="import-confirm-title" className="text-lg font-black leading-tight">
                    Overwrite Existing Data?
                  </h3>
                  <p className="text-xs opacity-65 truncate max-w-[240px]" title={pendingImport.fileName}>
                    {pendingImport.fileName}
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={isImporting}
                onClick={cancelImportBackup}
                className="p-1.5 rounded-xl opacity-60 hover:opacity-100 disabled:opacity-30"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div
              className={`rounded-2xl border p-3.5 text-xs mb-4 ${
                isLight
                  ? "bg-amber-50 border-amber-200 text-amber-900"
                  : "bg-amber-500/10 border-amber-400/30 text-amber-200"
              }`}
            >
              Restoring this backup will overwrite your current data for every section included in the file. This action cannot be undone.
            </div>

            <div className="space-y-1.5 text-xs mb-5">
              <div className="text-[11px] font-extrabold uppercase tracking-wider opacity-60 mb-2">
                Backup Contents
              </div>
              {pendingImport.data.hasTasks && (
                <div className="flex items-center justify-between py-1 border-b border-current/10">
                  <span className="opacity-75">Tasks</span>
                  <span className="font-extrabold">{pendingImport.summary.taskCount}</span>
                </div>
              )}
              {pendingImport.data.hasLists && (
                <div className="flex items-center justify-between py-1 border-b border-current/10">
                  <span className="opacity-75">Custom Lists</span>
                  <span className="font-extrabold">{pendingImport.summary.listCount}</span>
                </div>
              )}
              {pendingImport.summary.hasFitness && (
                <div className="flex items-center justify-between py-1 border-b border-current/10">
                  <span className="opacity-75">Calisthenics Progress</span>
                  <span className="font-extrabold text-emerald-500">Included</span>
                </div>
              )}
              {pendingImport.summary.hasTheme && (
                <div className="flex items-center justify-between py-1 border-b border-current/10">
                  <span className="opacity-75">Theme Preferences</span>
                  <span className="font-extrabold text-emerald-500">Included</span>
                </div>
              )}
              {pendingImport.data.hasNotes && (
                <div className="flex items-center justify-between py-1 border-b border-current/10">
                  <span className="opacity-75">Notes</span>
                  <span className="font-extrabold">{pendingImport.summary.noteCount}</span>
                </div>
              )}
              {pendingImport.data.hasEvents && (
                <div className="flex items-center justify-between py-1 border-b border-current/10">
                  <span className="opacity-75">Calendar Events</span>
                  <span className="font-extrabold">{pendingImport.summary.eventCount}</span>
                </div>
              )}
              {pendingImport.summary.hasHabits && (
                <div className="flex items-center justify-between py-1 border-b border-current/10">
                  <span className="opacity-75">Habits</span>
                  <span className="font-extrabold text-emerald-500">Included</span>
                </div>
              )}
              {pendingImport.summary.hasFocus && (
                <div className="flex items-center justify-between py-1 border-b border-current/10">
                  <span className="opacity-75">Focus History</span>
                  <span className="font-extrabold text-emerald-500">Included</span>
                </div>
              )}
              {pendingImport.data.meta?.exportedAt && (
                <div className="flex items-center justify-between pt-1.5 opacity-60">
                  <span>Exported</span>
                  <span className="font-semibold">
                    {Number.isNaN(Date.parse(pendingImport.data.meta.exportedAt))
                      ? pendingImport.data.meta.exportedAt
                      : new Date(pendingImport.data.meta.exportedAt).toLocaleString()}
                  </span>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                disabled={isImporting}
                onClick={cancelImportBackup}
                className={`px-4 py-2.5 rounded-xl border text-xs font-extrabold disabled:opacity-40 ${subtleBtn}`}
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isImporting}
                onClick={confirmImportBackup}
                className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-extrabold flex items-center gap-1.5 shadow-lg disabled:opacity-50"
              >
                <Upload className="w-3.5 h-3.5" />
                {isImporting ? "Restoring..." : "Overwrite & Restore"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
