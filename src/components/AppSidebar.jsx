import React from "react";
import { List, LogOut, Plus, Search, Sparkles, Users, X } from "lucide-react";
import UserAvatar from "./UserAvatar";

const NAV_GROUPS = [
  { label: "Tasks", ids: ["dashboard", "myDay", "important", "planned", "tasks"] },
  { label: "Wellness & Lab", ids: ["exercise", "focus", "habits", "calendar", "notes"] },
  { label: "System", ids: ["account"] },
];

export default function AppSidebar({
  user,
  isGuest,
  isLight,
  isCompact,
  isOnline,
  theme,
  glassSidebar,
  dividerCls,
  hoverItem,
  subtleBtn,
  navItems,
  activeView,
  setActiveView,
  searchQuery,
  setSearchQuery,
  searchInputRef,
  handleSearchInput,
  handleSignOut,
  customLists,
  activeTasks,
  joinListCode,
  setJoinListCode,
  handleJoinList,
  showNewListInput,
  setShowNewListInput,
  newListName,
  setNewListName,
  handleCreateList,
}) {
  return (
    <aside className={`flex w-64 shrink-0 border-r flex-col justify-between p-3.5 z-20 ${glassSidebar}`}>
      <div className="flex-1 min-h-0 space-y-3 overflow-y-auto pb-4 pr-0.5">
        {/* Brand Mark */}
        <div className="flex items-center gap-2.5 px-1.5 pt-0.5 pb-1">
          <div className={`w-8 h-8 rounded-xl bg-gradient-to-br ${theme.btn} flex items-center justify-center shadow-lg text-white shrink-0`}>
            <Sparkles className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-black tracking-tight leading-none">TodoSync OS</div>
            <div className="text-[10px] font-bold opacity-55 mt-0.5">Life • Focus • Fitness</div>
          </div>
        </div>

        {/* User Profile Card */}
        <div className={`rounded-2xl border p-2 flex items-center justify-between gap-2 ${isLight ? "bg-slate-100/80 border-slate-200" : "bg-white/[0.04] border-white/10"}`}>
          <button
            onClick={() => {
              setSearchQuery("");
              setActiveView("account");
            }}
            className="flex-1 flex items-center gap-2.5 min-w-0 text-left hover:opacity-90 transition"
            title={`Open Account & Settings (${user?.email || "Offline ready"})`}
          >
            <div className="relative shrink-0">
              <UserAvatar user={user} gradientClass={theme.btn} className="w-8 h-8 rounded-full border border-white/25 shadow-sm" />
              <span className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-slate-950 ${isOnline ? "bg-emerald-400" : "bg-amber-400"}`} />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-xs font-black truncate">{user?.displayName || "Guest User"}</div>
              <div className="text-[10px] leading-tight opacity-60 truncate" title={user?.email || "Offline ready"}>
                {user?.email || "Offline ready"}
              </div>
            </div>
          </button>
          <button
            onClick={handleSignOut}
            title="Sign out"
            aria-label="Sign out"
            className={`p-1.5 rounded-lg opacity-65 hover:opacity-100 transition shrink-0 ${hoverItem}`}
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 opacity-50" />
          <input
            ref={searchInputRef}
            value={searchQuery}
            onChange={(e) => handleSearchInput(e.target.value)}
            placeholder="Search tasks... (/)"
            className={`w-full pl-8 pr-3 py-2 rounded-xl border text-xs outline-none transition ${
              isLight ? "bg-slate-100/80 border-slate-300 focus:bg-white" : "bg-white/[0.05] border-white/10 focus:bg-white/10 focus:border-cyan-400/50"
            }`}
          />
        </div>

        {/* Grouped Navigation */}
        <nav className="space-y-3">
          {NAV_GROUPS.map((group) => {
            const groupItems = navItems.filter((n) => group.ids.includes(n.id));
            if (!groupItems.length) return null;
            return (
              <div key={group.label} className="space-y-0.5">
                <div className="px-3 pb-0.5 text-[10px] font-extrabold uppercase tracking-widest opacity-40">
                  {group.label}
                </div>
                {groupItems.map((item) => {
                  const Icon = item.icon;
                  const active = activeView === item.id && !searchQuery;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setSearchQuery("");
                        setActiveView(item.id);
                      }}
                      className={`w-full flex items-center justify-between px-3 ${isCompact ? "py-1.5" : "py-2"} rounded-xl text-[13px] relative group transition-all duration-150 ${
                        active
                          ? isLight
                            ? "bg-gradient-to-r from-slate-900/10 to-slate-900/5 font-extrabold shadow-sm"
                            : "bg-gradient-to-r from-white/15 to-white/[0.05] font-extrabold shadow-md ring-1 ring-white/15"
                          : `opacity-80 hover:opacity-100 hover:translate-x-0.5 ${hoverItem}`
                      }`}
                    >
                      <span className="flex items-center gap-2.5 truncate">
                        <span
                          className={`w-1 rounded-full bg-gradient-to-b ${theme.btn} absolute left-1 shadow-[0_0_10px_rgba(34,211,238,0.85)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                            active ? "h-5 opacity-100 scale-y-100" : "h-0 opacity-0 scale-y-50"
                          }`}
                        />
                        <span
                          className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 transition-transform duration-200 ${
                            active
                              ? isLight
                                ? "bg-white shadow-sm scale-105"
                                : "bg-white/10 scale-105"
                              : "bg-transparent group-hover:bg-white/5 group-hover:scale-105"
                          }`}
                        >
                          <Icon className={`w-3.5 h-3.5 ${item.color} ${active ? "animate-nav-bounce" : ""}`} />
                        </span>
                        <span className="truncate">{item.label}</span>
                      </span>
                      {item.count > 0 && (
                        <span className={`text-[10px] font-black px-1.5 py-0.5 rounded-md ${isLight ? "bg-slate-200 text-slate-700" : "bg-cyan-500/20 text-cyan-300"}`}>
                          {item.count}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            );
          })}
        </nav>

        {customLists.length > 0 && (
          <div className={`pt-2 border-t ${dividerCls} space-y-1`}>
            <div className="px-3 text-[10px] font-extrabold uppercase tracking-wider opacity-45">Custom Lists</div>
            {customLists.map((list) => {
              const active = activeView === `list:${list.id}`;
              const listCount = activeTasks.filter((t) => t.listId === list.id).length;
              return (
                <button
                  key={list.id}
                  onClick={() => {
                    setSearchQuery("");
                    setActiveView(`list:${list.id}`);
                  }}
                  className={`w-full flex items-center justify-between px-3 ${isCompact ? "py-1.5" : "py-2"} rounded-xl text-sm transition ${
                    active
                      ? isLight
                        ? "bg-slate-900/10 font-extrabold"
                        : "bg-white/15 font-extrabold ring-1 ring-white/15"
                      : `opacity-80 hover:opacity-100 ${hoverItem}`
                  }`}
                >
                  <span className="flex items-center gap-2.5 truncate">
                    <List className="w-4 h-4 text-violet-500 shrink-0" />
                    <span className="truncate">{list.name}</span>
                  </span>
                  <span className="flex items-center gap-1.5 shrink-0">
                    {list.members?.length > 1 && <Users className="w-3.5 h-3.5 text-cyan-500" />}
                    {listCount > 0 && <span className="text-[10px] font-bold opacity-65">{listCount}</span>}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className={`shrink-0 space-y-2 pt-2 border-t ${dividerCls}`}>
        {!isGuest && (
          <form onSubmit={handleJoinList} className="flex items-center gap-1.5">
            <input
              value={joinListCode}
              onChange={(e) => setJoinListCode(e.target.value)}
              placeholder="Join list code"
              className={`flex-1 min-w-0 px-2.5 py-1.5 rounded-xl border text-xs outline-none ${
                isLight ? "bg-slate-100 border-slate-300" : "bg-white/5 border-white/10"
              }`}
            />
            {joinListCode.trim() && (
              <button type="submit" className={`px-2.5 py-1.5 rounded-xl bg-gradient-to-r ${theme.btn} text-white text-xs font-bold`}>
                Join
              </button>
            )}
          </form>
        )}
        {showNewListInput ? (
          <form onSubmit={handleCreateList} className="flex items-center gap-1">
            <input
              autoFocus
              value={newListName}
              onChange={(e) => setNewListName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  setShowNewListInput(false);
                  setNewListName("");
                }
              }}
              placeholder="List name..."
              className={`flex-1 min-w-0 px-2.5 py-1.5 rounded-xl border text-xs outline-none ${
                isLight ? "bg-slate-100 border-slate-300" : "bg-white/10 border-white/15"
              }`}
            />
            <button type="submit" className="px-2 py-1.5 rounded-xl bg-emerald-500 text-slate-950 text-xs font-extrabold shrink-0">
              Add
            </button>
            <button
              type="button"
              onClick={() => {
                setShowNewListInput(false);
                setNewListName("");
              }}
              aria-label="Cancel new list"
              title="Cancel"
              className={`p-1.5 rounded-xl border shrink-0 ${subtleBtn}`}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </form>
        ) : (
          <button
            onClick={() => setShowNewListInput(true)}
            className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold opacity-80 hover:opacity-100 transition ${hoverItem}`}
          >
            <Plus className="w-4 h-4" /> New list
          </button>
        )}
      </div>
    </aside>
  );
}
