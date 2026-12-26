import React, { useState, useEffect, useRef } from "react";
import { signInWithPopup, signOut, onAuthStateChanged } from "firebase/auth";
import {
  collection,
  doc,
  addDoc,
  setDoc,
  getDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  where,
  arrayUnion,
  getDocs,
} from "firebase/firestore";
import { auth, db, googleProvider } from "./firebase";
import ExerciseMode from "./ExerciseMode";
import CalendarMode from "./CalendarMode";
import MobileApp from "./MobileApp";
import { FocusMode, HabitsMode, NotesMode, DashboardMode } from "./ProductivityHub";
import {
  Sun,
  Moon,
  Star,
  Calendar,
  CalendarDays,
  Home,
  Dumbbell,
  Plus,
  Trash2,
  Check,
  Search,
  Bell,
  BellRing,
  Palette,
  LogOut,
  Users,
  Share2,
  Copy,
  Mic,
  MicOff,
  Repeat,
  Volume2,
  Sparkles,
  X,
  List,
  Clock,
  LayoutDashboard,
  Target,
  Droplets,
  StickyNote,
  Command,
  Sliders,
  Shuffle,
  CheckCircle2,
  Grid,
  User,
  Shield,
  Trophy,
  EyeOff,
  Eye,
  Download,
  Wifi,
  WifiOff,
} from "lucide-react";

const THEMES = [
  // 16 Signature Dark Themes
  { id: "midnight", name: "Midnight Indigo", mode: "dark", bg: "from-[#070d1f] via-[#0f172a] to-[#172554]", orb1: "bg-blue-500/25", orb2: "bg-indigo-500/25", orb3: "bg-cyan-400/15", accent: "text-blue-400", btn: "from-blue-500 to-indigo-500", swatch: "from-slate-950 via-blue-800 to-indigo-500" },
  { id: "obsidian-gold", name: "Obsidian Gold", mode: "dark", bg: "from-[#09090b] via-[#12100c] to-[#1c160b]", orb1: "bg-amber-400/20", orb2: "bg-yellow-500/15", orb3: "bg-orange-500/10", accent: "text-amber-300", btn: "from-amber-400 to-yellow-500", swatch: "from-zinc-950 via-amber-700 to-yellow-400" },
  { id: "cyberpunk", name: "Cyberpunk Neon", mode: "dark", bg: "from-[#090418] via-[#16072b] to-[#081a2b]", orb1: "bg-fuchsia-500/25", orb2: "bg-cyan-400/25", orb3: "bg-pink-500/15", accent: "text-cyan-300", btn: "from-fuchsia-500 to-cyan-400", swatch: "from-fuchsia-900 via-purple-600 to-cyan-400" },
  { id: "himalayan-dusk", name: "Himalayan Dusk", mode: "dark", bg: "from-[#0b1021] via-[#171c36] to-[#271d3a]", orb1: "bg-rose-400/20", orb2: "bg-sky-400/20", orb3: "bg-indigo-400/20", accent: "text-sky-300", btn: "from-sky-400 to-rose-400", swatch: "from-slate-900 via-indigo-700 to-rose-400" },
  { id: "sapphire", name: "Royal Sapphire", mode: "dark", bg: "from-[#040b24] via-[#0a1c4d] to-[#0f2f73]", orb1: "bg-blue-400/25", orb2: "bg-sky-500/20", orb3: "bg-violet-500/15", accent: "text-sky-300", btn: "from-sky-400 to-blue-600", swatch: "from-blue-950 via-blue-700 to-sky-400" },
  { id: "aurora", name: "Aurora Violet", mode: "dark", bg: "from-[#120724] via-[#1e1038] to-[#2e1065]", orb1: "bg-fuchsia-500/25", orb2: "bg-violet-500/25", orb3: "bg-emerald-400/15", accent: "text-violet-300", btn: "from-violet-500 to-fuchsia-500", swatch: "from-violet-950 via-purple-700 to-fuchsia-400" },
  { id: "emerald", name: "Cyber Emerald", mode: "dark", bg: "from-[#031712] via-[#062c22] to-[#064e3b]", orb1: "bg-emerald-500/25", orb2: "bg-teal-400/20", orb3: "bg-lime-400/10", accent: "text-emerald-400", btn: "from-emerald-400 to-teal-500", swatch: "from-emerald-950 via-emerald-700 to-teal-400" },
  { id: "crimson", name: "Crimson Ember", mode: "dark", bg: "from-[#19070d] via-[#2c0d18] to-[#4c0519]", orb1: "bg-rose-500/25", orb2: "bg-orange-500/20", orb3: "bg-red-500/15", accent: "text-rose-400", btn: "from-rose-500 to-orange-500", swatch: "from-rose-950 via-rose-700 to-orange-400" },
  { id: "ocean", name: "Deep Ocean", mode: "dark", bg: "from-[#031222] via-[#082f49] to-[#0c4a6e]", orb1: "bg-cyan-400/25", orb2: "bg-sky-500/20", orb3: "bg-teal-400/15", accent: "text-cyan-400", btn: "from-cyan-400 to-sky-500", swatch: "from-sky-950 via-cyan-700 to-sky-400" },
  { id: "sunset", name: "Sunset Gold", mode: "dark", bg: "from-[#1a0f05] via-[#2d1a08] to-[#451a03]", orb1: "bg-amber-500/25", orb2: "bg-orange-500/20", orb3: "bg-rose-500/15", accent: "text-amber-400", btn: "from-amber-400 to-orange-500", swatch: "from-amber-950 via-orange-700 to-amber-400" },
  { id: "tokyo", name: "Tokyo Night", mode: "dark", bg: "from-[#0f1120] via-[#1a1b2e] to-[#24283b]", orb1: "bg-pink-500/25", orb2: "bg-cyan-500/20", orb3: "bg-indigo-500/15", accent: "text-pink-400", btn: "from-pink-500 to-cyan-500", swatch: "from-slate-900 via-pink-600 to-cyan-400" },
  { id: "northern", name: "Northern Lights", mode: "dark", bg: "from-[#06171f] via-[#0d2833] to-[#134e4a]", orb1: "bg-emerald-400/25", orb2: "bg-indigo-500/20", orb3: "bg-cyan-400/15", accent: "text-teal-300", btn: "from-teal-400 to-emerald-500", swatch: "from-teal-950 via-emerald-600 to-indigo-400" },
  { id: "plum", name: "Velvet Plum", mode: "dark", bg: "from-[#17091b] via-[#2e1036] to-[#4a044e]", orb1: "bg-purple-500/25", orb2: "bg-pink-500/20", orb3: "bg-fuchsia-400/15", accent: "text-fuchsia-400", btn: "from-fuchsia-500 to-purple-500", swatch: "from-fuchsia-950 via-purple-700 to-pink-400" },
  { id: "obsidian", name: "Obsidian Minimal", mode: "dark", bg: "from-[#070709] via-[#111114] to-[#18181b]", orb1: "bg-zinc-400/15", orb2: "bg-slate-400/15", orb3: "bg-white/5", accent: "text-zinc-200", btn: "from-zinc-200 to-slate-400", swatch: "from-zinc-950 via-zinc-800 to-zinc-500" },
  { id: "mocha", name: "Mocha Dusk", mode: "dark", bg: "from-[#16100d] via-[#261c17] to-[#3b2920]", orb1: "bg-orange-400/20", orb2: "bg-amber-600/20", orb3: "bg-stone-400/10", accent: "text-orange-300", btn: "from-amber-500 to-orange-500", swatch: "from-stone-950 via-amber-800 to-orange-400" },
  { id: "slate", name: "Arctic Slate", mode: "dark", bg: "from-[#0d1424] via-[#1e293b] to-[#334155]", orb1: "bg-sky-400/20", orb2: "bg-blue-400/20", orb3: "bg-slate-300/10", accent: "text-sky-300", btn: "from-sky-400 to-indigo-500", swatch: "from-slate-950 via-slate-700 to-sky-400" },

  // 8 Signature Light Themes
  { id: "cloud", name: "Cloud Minimal", mode: "light", bg: "from-slate-50 via-blue-50/70 to-indigo-50", orb1: "bg-blue-300/35", orb2: "bg-indigo-300/30", orb3: "bg-cyan-200/30", accent: "text-blue-600", btn: "from-blue-600 to-indigo-600", swatch: "from-white via-blue-100 to-indigo-300" },
  { id: "himalayan-snow", name: "Himalayan Snow", mode: "light", bg: "from-white via-sky-50/80 to-slate-100", orb1: "bg-sky-300/30", orb2: "bg-cyan-200/35", orb3: "bg-blue-200/25", accent: "text-sky-700", btn: "from-sky-600 to-cyan-600", swatch: "from-white via-sky-100 to-cyan-300" },
  { id: "matcha", name: "Matcha Zen", mode: "light", bg: "from-stone-50 via-lime-50/60 to-emerald-50", orb1: "bg-lime-300/30", orb2: "bg-emerald-300/25", orb3: "bg-amber-200/25", accent: "text-emerald-700", btn: "from-emerald-600 to-lime-600", swatch: "from-stone-100 via-lime-200 to-emerald-300" },
  { id: "sakura", name: "Sakura Bloom", mode: "light", bg: "from-rose-50 via-pink-50 to-fuchsia-50", orb1: "bg-pink-300/35", orb2: "bg-rose-300/30", orb3: "bg-fuchsia-200/25", accent: "text-pink-600", btn: "from-pink-500 to-rose-500", swatch: "from-rose-50 via-pink-200 to-fuchsia-300" },
  { id: "mint", name: "Mint Breeze", mode: "light", bg: "from-emerald-50 via-teal-50 to-cyan-50", orb1: "bg-emerald-300/35", orb2: "bg-teal-300/30", orb3: "bg-cyan-200/25", accent: "text-emerald-600", btn: "from-emerald-500 to-teal-500", swatch: "from-emerald-50 via-teal-200 to-cyan-300" },
  { id: "sand", name: "Warm Sand", mode: "light", bg: "from-amber-50 via-orange-50/70 to-yellow-50", orb1: "bg-amber-300/35", orb2: "bg-orange-300/30", orb3: "bg-yellow-200/30", accent: "text-amber-700", btn: "from-amber-600 to-orange-500", swatch: "from-amber-50 via-orange-200 to-amber-300" },
  { id: "sky", name: "Sky Glass", mode: "light", bg: "from-sky-50 via-cyan-50 to-blue-100/70", orb1: "bg-sky-300/35", orb2: "bg-cyan-300/30", orb3: "bg-indigo-200/25", accent: "text-sky-600", btn: "from-sky-500 to-blue-600", swatch: "from-sky-50 via-cyan-200 to-blue-300" },
  { id: "lavender", name: "Lavender Mist", mode: "light", bg: "from-violet-50 via-purple-50 to-indigo-100/70", orb1: "bg-violet-300/35", orb2: "bg-purple-300/30", orb3: "bg-pink-200/25", accent: "text-violet-600", btn: "from-violet-600 to-purple-600", swatch: "from-violet-50 via-purple-200 to-indigo-300" },
];

const DEFAULT_UI_PREFS = {
  aurora: true,
  pattern: "dots",
  glass: "frosted",
  density: "comfortable",
};

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== "undefined" ? window.matchMedia("(max-width: 767px)").matches : false
  );
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const onChange = (e) => setIsMobile(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return isMobile;
}

function getPatternStyle(pattern, isLight) {
  if (pattern === "dots") {
    return {
      backgroundImage: `radial-gradient(${isLight ? "rgba(15,23,42,0.08)" : "rgba(255,255,255,0.07)"} 1px, transparent 1px)`,
      backgroundSize: "24px 24px",
    };
  }
  if (pattern === "grid") {
    const c = isLight ? "rgba(15,23,42,0.05)" : "rgba(255,255,255,0.045)";
    return {
      backgroundImage: `linear-gradient(to right, ${c} 1px, transparent 1px), linear-gradient(to bottom, ${c} 1px, transparent 1px)`,
      backgroundSize: "36px 36px",
    };
  }
  return undefined;
}

function playAlarmChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.18, ctx.currentTime + i * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.14 + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.14);
      osc.stop(ctx.currentTime + i * 0.14 + 0.38);
    });
  } catch {}
}

function parseNaturalTask(rawText) {
  let title = rawText.trim();
  const important = /\b(important|urgent|star|priority)\b/i.test(title);
  const myDay = /\b(my day|today)\b/i.test(title);
  const repeat = /\b(daily|every day|repeat)\b/i.test(title) ? "daily" : "";
  let dueDate = "";
  let alarmAt = "";

  const now = new Date();
  const fmt = (d) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

  if (/\btomorrow\b/i.test(title)) {
    const t = new Date(now);
    t.setDate(now.getDate() + 1);
    dueDate = fmt(t);
  } else if (/\btoday\b/i.test(title)) {
    dueDate = fmt(now);
  }

  const timeMatch = title.match(/\bat\s+(\d{1,2})(?::(\d{2}))?\s*(am|pm)?\b/i);
  if (timeMatch) {
    let h = parseInt(timeMatch[1], 10);
    const m = parseInt(timeMatch[2] || "0", 10);
    const ap = (timeMatch[3] || "").toLowerCase();
    if (ap === "pm" && h < 12) h += 12;
    if (ap === "am" && h === 12) h = 0;
    const baseDate = dueDate || fmt(now);
    alarmAt = `${baseDate}T${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
    if (!dueDate) dueDate = baseDate;
  }

  title = title.replace(/,?\s*\b(important|urgent|priority)\b/gi, "").replace(/\s+/g, " ").trim();
  return { title: title || rawText.trim(), important, myDay, dueDate, alarmAt, repeat };
}

function GoogleIcon() {
  return (
    <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
    </svg>
  );
}

function LoginScreen({ isMobile, theme, setThemeId, onGoogleSignIn, onGuest }) {
  const isLight = theme.mode === "light";
  const featured = THEMES.filter((t) => t.mode === theme.mode).slice(0, 6);
  const [slide, setSlide] = useState(0);
  const [demoDone, setDemoDone] = useState(false);

  const slides = [
    {
      tag: "Live Cloud Sync",
      title: "Tasks & Shared Lists",
      desc: "Voice add, smart alarms & real-time friend checklists.",
      icon: CheckCircle2,
      accent: "from-sky-400 to-indigo-500",
      glow: "bg-sky-400/30",
      metric: "84%",
      metricLabel: "Today's flow",
      previewRows: [
        { text: "Physics Ch. 4 revision at 6 PM", done: true },
        { text: "Shared checklist with friend", done: false },
      ],
    },
    {
      tag: "Voice Coach + XP",
      title: "100+ Home Workouts",
      desc: "No-equipment routines, Smart BMI & daily XP streaks.",
      icon: Dumbbell,
      accent: "from-emerald-400 to-teal-500",
      glow: "bg-emerald-400/30",
      metric: "1,250 XP",
      metricLabel: "7-day streak",
      previewRows: [
        { text: "Full Body HIIT • 15 min", done: true },
        { text: "Smart BMI & Protein target", done: false },
      ],
    },
    {
      tag: "India & Nepal",
      title: "Dual AD & BS Patro",
      desc: "Switch English & नेपाली calendar with festivals up to 2034.",
      icon: CalendarDays,
      accent: "from-amber-400 to-rose-500",
      glow: "bg-amber-400/30",
      metric: "2080–2090",
      metricLabel: "Bikram Sambat",
      previewRows: [
        { text: "पुष २०८३ • Live dual dates", done: true },
        { text: "Dashain, Diwali & Chhath", done: false },
      ],
    },
    {
      tag: "Deep Work Studio",
      title: "Focus, Habits & Notes",
      desc: "Pomodoro timer, ambient audio & hydration heatmap.",
      icon: Target,
      accent: "from-fuchsia-400 to-violet-500",
      glow: "bg-fuchsia-400/30",
      metric: "25:00",
      metricLabel: "Focus session",
      previewRows: [
        { text: "Rain + Brown noise soundscape", done: true },
        { text: "8/8 Water glasses tracked", done: false },
      ],
    },
  ];

  useEffect(() => {
    const id = setInterval(() => setSlide((s) => (s + 1) % slides.length), 3800);
    return () => clearInterval(id);
  }, [slides.length]);

  useEffect(() => {
    const id = setInterval(() => setDemoDone((v) => !v), 2800);
    return () => clearInterval(id);
  }, []);

  const activeSlide = slides[slide];
  const SlideIcon = activeSlide.icon;

  const loginStyles = `
    @keyframes authOrbitA {
      0%, 100% { transform: translate(0px, 0px) scale(1); }
      50% { transform: translate(26px, 18px) scale(1.08); }
    }
    @keyframes authOrbitB {
      0%, 100% { transform: translate(0px, 0px) scale(1); }
      50% { transform: translate(-24px, -20px) scale(1.06); }
    }
    @keyframes authSheetUp {
      from { opacity: 0; transform: translateY(42px); }
      to { opacity: 1; transform: translateY(0); }
    }
    @keyframes authCardIn {
      from { opacity: 0; transform: translateY(12px) scale(0.96); filter: blur(6px); }
      to { opacity: 1; transform: translateY(0) scale(1); filter: blur(0); }
    }
    @keyframes authRowIn {
      from { opacity: 0; transform: translateX(-8px); }
      to { opacity: 1; transform: translateX(0); }
    }
    @keyframes authReveal {
      from { opacity: 0; transform: translateY(14px); }
      to { opacity: 1; transform: translateY(0); }
    }
    @keyframes authFloat {
      0%, 100% { transform: translateY(0px); }
      50% { transform: translateY(-6px); }
    }
    @keyframes authFloatSlow {
      0%, 100% { transform: translateY(0px); }
      50% { transform: translateY(-4px); }
    }
    @keyframes authProgress {
      from { width: 0%; }
      to { width: 100%; }
    }
    @keyframes authSheen {
      0% { transform: translateX(-140%) skewX(-20deg); }
      100% { transform: translateX(300%) skewX(-20deg); }
    }
    @keyframes authRingPulse {
      0%, 100% { transform: scale(1); opacity: 0.45; }
      50% { transform: scale(1.22); opacity: 0; }
    }
    .auth-orbit-a { animation: authOrbitA 11s ease-in-out infinite; }
    .auth-orbit-b { animation: authOrbitB 13s ease-in-out infinite; }
    .auth-sheet { animation: authSheetUp 0.58s cubic-bezier(0.22, 1, 0.36, 1) both; }
    .auth-card-in { animation: authCardIn 0.44s cubic-bezier(0.22, 1, 0.36, 1) both; }
    .auth-row-in { animation: authRowIn 0.4s cubic-bezier(0.22, 1, 0.36, 1) both; }
    .auth-reveal { animation: authReveal 0.52s cubic-bezier(0.22, 1, 0.36, 1) both; }
    .auth-float { animation: authFloat 4.2s ease-in-out infinite; }
    .auth-float-slow { animation: authFloatSlow 5.2s ease-in-out infinite; }
    .auth-progress { animation: authProgress 3.8s linear forwards; }
    .auth-ring-pulse { animation: authRingPulse 2.8s cubic-bezier(0.22, 1, 0.36, 1) infinite; }
    .auth-sheen {
      position: absolute;
      inset: 0;
      width: 38%;
      background: linear-gradient(90deg, transparent, rgba(255,255,255,0.42), transparent);
      animation: authSheen 3.4s ease-in-out infinite;
      pointer-events: none;
    }
    .auth-bar-sheen {
      position: absolute;
      inset: 0;
      width: 45%;
      background: linear-gradient(90deg, transparent, rgba(255,255,255,0.45), transparent);
      animation: authSheen 2.8s ease-in-out infinite;
    }
  `;

  // =========================================================================
  // 1) REFINED MOBILE LOGIN UI (< 768px) — STORIES SHOWCASE + BOTTOM SHEET
  // =========================================================================
  if (isMobile) {
    return (
      <div className={`h-[100dvh] w-full overflow-hidden flex flex-col justify-between bg-gradient-to-br ${theme.bg} ${isLight ? "text-slate-900" : "text-white"} relative`}>
        <style>{loginStyles}</style>

        {/* Orbiting Ambient Lights */}
        <div className="fixed inset-0 pointer-events-none overflow-hidden">
          <div className="absolute inset-0" style={getPatternStyle("dots", isLight)} />
          <div className={`w-80 h-80 rounded-full blur-3xl absolute -top-24 -right-20 opacity-85 auth-orbit-a ${theme.orb1}`} />
          <div className={`w-72 h-72 rounded-full blur-3xl absolute top-1/3 -left-24 opacity-75 auth-orbit-b ${theme.orb2}`} />
          <div className={`w-56 h-56 rounded-full blur-3xl absolute bottom-44 right-0 opacity-50 auth-orbit-a ${theme.orb3}`} />
        </div>

        {/* TOP BAR */}
        <div className="relative z-10 px-5 pt-5 flex items-center justify-between auth-reveal">
          <div className="flex items-center gap-2.5">
            <div className="relative">
              <div className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${theme.btn} blur-md opacity-60`} />
              <div className={`relative w-9 h-9 rounded-2xl bg-gradient-to-br ${theme.btn} flex items-center justify-center shadow-lg ring-1 ring-white/30`}>
                <Check className="w-5 h-5 text-white stroke-[3]" />
              </div>
            </div>
            <div>
              <div className="text-[15px] font-black tracking-[-0.02em] leading-none">To-Do Sync</div>
              <div className="text-[10px] font-semibold opacity-55 mt-0.5 tracking-wide">Synced • Offline • Free</div>
            </div>
          </div>

          <button
            onClick={() => setThemeId(isLight ? "midnight" : "cloud")}
            className={`px-3 py-1.5 rounded-full border text-[11px] font-bold flex items-center gap-1.5 backdrop-blur-xl active:scale-95 transition ${
              isLight
                ? "bg-white/85 border-slate-200/90 text-slate-800 shadow-xs"
                : "bg-white/10 border-white/15 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]"
            }`}
          >
            {isLight ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5 text-amber-300" />}
            {isLight ? "Dark" : "Light"}
          </button>
        </div>

        {/* MIDDLE INTERACTIVE SHOWCASE */}
        <div className="relative z-10 px-5 flex-1 flex flex-col justify-center items-center gap-3.5 min-h-0">
          {/* Stories-Style Auto-Filling Progress Bars */}
          <div className="w-full max-w-sm grid grid-cols-4 gap-1.5 px-1">
            {slides.map((s, i) => (
              <button
                key={s.title}
                onClick={() => setSlide(i)}
                aria-label={s.title}
                className={`h-1 rounded-full overflow-hidden ${isLight ? "bg-slate-900/15" : "bg-white/15"}`}
              >
                <div
                  key={`${i}-${slide}`}
                  className={`h-full rounded-full bg-gradient-to-r ${theme.btn} ${
                    i < slide ? "w-full" : i === slide ? "auth-progress" : "w-0"
                  }`}
                />
              </button>
            ))}
          </div>

          {/* Tappable Glass Showcase Card */}
          <button
            type="button"
            onClick={() => setSlide((s) => (s + 1) % slides.length)}
            key={slide}
            className={`w-full max-w-sm rounded-[28px] border p-4 text-left backdrop-blur-2xl shadow-2xl auth-card-in active:scale-[0.985] transition relative overflow-hidden ${
              isLight
                ? "bg-white/88 border-slate-200/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]"
                : "bg-white/[0.08] border-white/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]"
            }`}
          >
            {/* Subtle corner glow matching active slide */}
            <div className={`w-36 h-36 rounded-full blur-2xl absolute -top-12 -right-10 pointer-events-none ${activeSlide.glow}`} />

            <div className="relative z-10 flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${activeSlide.accent} blur-md opacity-55`} />
                  <div className={`relative w-11 h-11 rounded-2xl bg-gradient-to-br ${activeSlide.accent} flex items-center justify-center text-white shadow-lg ring-1 ring-white/30 auth-float`}>
                    <SlideIcon className="w-5 h-5" />
                  </div>
                </div>
                <div>
                  <div className="text-[10px] font-extrabold uppercase tracking-[0.12em] opacity-60">
                    {activeSlide.tag}
                  </div>
                  <div className="text-[15px] font-black tracking-[-0.02em] leading-tight mt-0.5">
                    {activeSlide.title}
                  </div>
                </div>
              </div>

              <div className="text-right shrink-0">
                <div className="text-xs font-black leading-none">{activeSlide.metric}</div>
                <div className="text-[9px] font-bold opacity-55 mt-0.5">{activeSlide.metricLabel}</div>
              </div>
            </div>

            <p className={`relative z-10 text-xs leading-relaxed mb-3 ${isLight ? "text-slate-600" : "text-slate-200/80"}`}>
              {activeSlide.desc}
            </p>

            <div className="relative z-10 space-y-1.5">
              {activeSlide.previewRows.map((row, rIdx) => (
                <div
                  key={row.text}
                  style={{ animationDelay: `${90 + rIdx * 80}ms` }}
                  className={`auth-row-in px-3 py-2 rounded-xl text-[11px] font-semibold flex items-center justify-between gap-2 ${
                    isLight ? "bg-slate-100/90 text-slate-800" : "bg-black/25 text-white/90 border border-white/[0.06]"
                  }`}
                >
                  <span className="flex items-center gap-2 truncate">
                    <span
                      className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 ${
                        row.done
                          ? `bg-gradient-to-br ${activeSlide.accent} text-white`
                          : isLight
                          ? "border-2 border-slate-300"
                          : "border-2 border-white/25"
                      }`}
                    >
                      {row.done && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                    </span>
                    <span className="truncate">{row.text}</span>
                  </span>
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400/80 shrink-0" />
                </div>
              ))}
            </div>
          </button>

          <p className="text-[11px] font-semibold opacity-50 tracking-wide">
            Tap card to preview features
          </p>
        </div>

        {/* DOCKED BOTTOM LOGIN SHEET */}
        <div
          className={`relative z-20 w-full rounded-t-[34px] border-t px-5 pt-3 pb-6 shadow-2xl backdrop-blur-2xl auth-sheet ${
            isLight
              ? "bg-white/95 border-slate-200/90 text-slate-900"
              : "bg-slate-950/88 border-white/15 text-white"
          }`}
        >
          {/* Glowing Top Edge Highlight */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/2 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent" />
          {/* Sheet Pill Handle */}
          <div className={`w-9 h-1 rounded-full mx-auto mb-4 ${isLight ? "bg-slate-300" : "bg-white/20"}`} />

          <div className="max-w-sm mx-auto">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h1 className="text-[20px] font-black tracking-[-0.03em] leading-none">Sign in to sync</h1>
                <p className={`text-[11px] mt-1 font-medium ${isLight ? "text-slate-500" : "text-slate-400"}`}>
                  Instant live sync across phone & laptop
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                {featured.slice(0, 4).map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setThemeId(t.id)}
                    title={t.name}
                    className={`w-5 h-5 rounded-full bg-gradient-to-br ${t.swatch} border-2 active:scale-90 transition ${
                      theme.id === t.id
                        ? "border-white scale-115 shadow ring-2 ring-white/40"
                        : "border-white/20 opacity-70"
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Primary Google Login CTA */}
            <button
              onClick={onGoogleSignIn}
              className="relative overflow-hidden w-full py-3.5 px-4 rounded-2xl bg-white text-slate-900 font-extrabold text-sm flex items-center justify-center gap-3 shadow-xl active:scale-[0.98] transition mb-2.5 border border-slate-200/90"
            >
              <div className="auth-sheen" />
              <GoogleIcon />
              <span className="relative z-10 tracking-[-0.01em]">Continue with Google</span>
            </button>

            {/* Secondary Guest CTA */}
            <button
              onClick={onGuest}
              className={`w-full py-3 px-4 rounded-2xl border font-bold text-xs active:scale-[0.98] transition ${
                isLight
                  ? "border-slate-200 bg-slate-100/70 text-slate-700 hover:bg-slate-100"
                  : "border-white/12 bg-white/[0.04] text-white/85 hover:bg-white/10"
              }`}
            >
              Continue as Guest (Offline Local)
            </button>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 2) REFINED LAPTOP / DESKTOP LOGIN UI (>= 768px) — SPLIT-SCREEN STUDIO
  // =========================================================================
  return (
    <div className={`h-screen w-screen overflow-hidden flex bg-gradient-to-br ${theme.bg} ${isLight ? "text-slate-900" : "text-white"} relative`}>
      <style>{loginStyles}</style>

      {/* Orbiting Ambient Background */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute inset-0" style={getPatternStyle("grid", isLight)} />
        <div className={`w-[38rem] h-[38rem] rounded-full blur-3xl absolute -top-44 -left-24 opacity-85 auth-orbit-a ${theme.orb1}`} />
        <div className={`w-[32rem] h-[32rem] rounded-full blur-3xl absolute -bottom-36 left-1/3 opacity-75 auth-orbit-b ${theme.orb2}`} />
        <div className={`w-80 h-80 rounded-full blur-3xl absolute top-1/2 left-1/4 opacity-50 auth-orbit-a ${theme.orb3}`} />
      </div>

      {/* LEFT PANEL (56%): LIVE INTERACTIVE STUDIO SHOWCASE */}
      <section className="relative z-10 w-[56%] h-full px-10 xl:px-14 py-9 flex flex-col justify-between overflow-hidden">
        {/* Brand Header */}
        <div className="flex items-center justify-between auth-reveal">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${theme.btn} blur-md opacity-55`} />
              <div className={`relative w-10 h-10 rounded-2xl bg-gradient-to-br ${theme.btn} flex items-center justify-center shadow-lg ring-1 ring-white/30`}>
                <Check className="w-6 h-6 text-white stroke-[3]" />
              </div>
            </div>
            <div>
              <div className="text-lg font-black tracking-[-0.02em] leading-none">To-Do Sync</div>
              <div className="text-[10px] font-bold uppercase tracking-[0.14em] opacity-55 mt-1">All-in-One Studio</div>
            </div>
          </div>

          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-[11px] font-extrabold border bg-emerald-500/15 border-emerald-400/30 text-emerald-400 backdrop-blur-md">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Live Sync • ₹0 Forever
          </div>
        </div>

        {/* Editorial Headline + Live Animated Bento Preview */}
        <div className="space-y-6 my-auto">
          <div className="space-y-3 max-w-xl auth-reveal" style={{ animationDelay: "80ms" }}>
            <h1 className="text-4xl xl:text-[52px] font-black tracking-[-0.035em] leading-[1.04]">
              Everything your day needs,{" "}
              <span className={`bg-gradient-to-r ${theme.btn} bg-clip-text text-transparent`}>
                synced in real time.
              </span>
            </h1>
            <p className={`text-sm xl:text-[15px] leading-relaxed ${isLight ? "text-slate-600" : "text-slate-300/85"}`}>
              Shared tasks, 100+ guided workouts, Dual English & Nepali Patro, Pomodoro focus, and habit tracking — built seamlessly for laptop and phone.
            </p>
          </div>

          {/* Interactive Live Preview Bento */}
          <div className="grid grid-cols-12 gap-3.5 max-w-xl auth-reveal" style={{ animationDelay: "160ms" }}>
            {/* Live Interactive Task Card */}
            <div
              className={`col-span-7 rounded-3xl border p-4 backdrop-blur-2xl shadow-xl auth-float transition duration-300 hover:border-white/25 ${
                isLight
                  ? "bg-white/88 border-slate-200/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]"
                  : "bg-white/[0.07] border-white/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]"
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-extrabold flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-sky-400" /> My Day
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-sky-500/15 text-sky-400 border border-sky-400/20">
                  Live Sync
                </span>
              </div>
              <div className="space-y-2 text-xs">
                <div className={`px-3 py-2 rounded-xl flex items-center gap-2 font-semibold ${isLight ? "bg-slate-100/90" : "bg-black/25 border border-white/[0.05]"}`}>
                  <span className="w-4 h-4 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0">
                    <Check className="w-2.5 h-2.5 stroke-[3]" />
                  </span>
                  <span className="line-through opacity-55 truncate">Morning workout + BMI sync</span>
                </div>
                <button
                  type="button"
                  onClick={() => setDemoDone((v) => !v)}
                  className={`w-full text-left px-3 py-2 rounded-xl flex items-center justify-between gap-2 font-semibold transition ${
                    isLight ? "bg-slate-100/90 hover:bg-slate-200/70" : "bg-black/25 hover:bg-black/35 border border-white/[0.05]"
                  }`}
                >
                  <span className="flex items-center gap-2 truncate">
                    <span
                      className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 transition-all duration-300 ${
                        demoDone ? "bg-emerald-500 text-white scale-110" : "border-2 border-sky-400"
                      }`}
                    >
                      {demoDone && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                    </span>
                    <span className={`truncate transition-all duration-300 ${demoDone ? "line-through opacity-55" : ""}`}>
                      Physics revision at 6 PM
                    </span>
                  </span>
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400 shrink-0" />
                </button>
              </div>
            </div>

            {/* Live Fitness & Patro Stack */}
            <div className="col-span-5 flex flex-col gap-3.5">
              <div
                className={`rounded-3xl border p-3.5 backdrop-blur-2xl shadow-lg auth-float-slow transition duration-300 hover:-translate-y-0.5 ${
                  isLight
                    ? "bg-white/88 border-slate-200/90"
                    : "bg-white/[0.07] border-white/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]"
                }`}
              >
                <div className="flex items-center justify-between text-[11px] font-extrabold mb-2">
                  <span className="flex items-center gap-1.5 text-emerald-400">
                    <Dumbbell className="w-3.5 h-3.5" /> Fit XP
                  </span>
                  <span>1,250 XP</span>
                </div>
                <div className="h-2 rounded-full bg-black/25 overflow-hidden relative">
                  <div className="h-full w-4/5 rounded-full bg-gradient-to-r from-emerald-400 to-teal-400 relative overflow-hidden">
                    <div className="auth-bar-sheen" />
                  </div>
                </div>
              </div>

              <div
                className={`rounded-3xl border p-3.5 backdrop-blur-2xl shadow-lg transition duration-300 hover:-translate-y-0.5 ${
                  isLight
                    ? "bg-white/88 border-slate-200/90"
                    : "bg-white/[0.07] border-white/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]"
                }`}
              >
                <div className="flex items-center justify-between text-[11px] font-extrabold">
                  <span className="flex items-center gap-1.5 text-amber-400">
                    <CalendarDays className="w-3.5 h-3.5" /> Patro
                  </span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-amber-400/15 text-amber-300">AD • BS</span>
                </div>
                <div className="text-xs font-black mt-1.5 tracking-[-0.01em]">नेपाली पात्रो • 2080–2090</div>
              </div>
            </div>
          </div>
        </div>

        {/* Live Theme Switcher Bar */}
        <div className="flex items-center justify-between gap-4 auth-reveal" style={{ animationDelay: "220ms" }}>
          <div className="flex items-center gap-3">
            <span className="text-[10px] font-extrabold uppercase tracking-[0.14em] opacity-55">Live Theme</span>
            <div className="flex items-center gap-2">
              {featured.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setThemeId(t.id)}
                  title={t.name}
                  className={`w-6 h-6 rounded-full bg-gradient-to-br ${t.swatch} border-2 transition duration-200 ${
                    theme.id === t.id
                      ? "border-white scale-115 shadow-lg ring-2 ring-white/40"
                      : "border-white/25 opacity-70 hover:opacity-100 hover:scale-110"
                  }`}
                />
              ))}
            </div>
          </div>
          <span className="text-xs font-bold opacity-60">{theme.name}</span>
        </div>
      </section>

      {/* RIGHT PANEL (44%): MINIMALIST FROSTED AUTH PANEL */}
      <aside
        className={`relative z-20 w-[44%] h-full border-l backdrop-blur-2xl px-10 xl:px-14 py-9 flex flex-col justify-between ${
          isLight ? "bg-white/88 border-slate-200/90" : "bg-slate-950/78 border-white/10"
        }`}
      >
        <div className="flex justify-end auth-reveal">
          <button
            onClick={() => setThemeId(isLight ? "midnight" : "cloud")}
            className={`px-3.5 py-1.5 rounded-full border text-xs font-bold flex items-center gap-1.5 transition hover:scale-105 active:scale-95 ${
              isLight
                ? "bg-slate-100 border-slate-200 text-slate-700"
                : "bg-white/[0.07] border-white/15 text-white hover:bg-white/15"
            }`}
          >
            {isLight ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5 text-amber-300" />}
            {isLight ? "Dark Mode" : "Light Mode"}
          </button>
        </div>

        <div className="w-full max-w-sm mx-auto">
          {/* Concentric Pulsing Brand Emblem */}
          <div className="relative w-14 h-14 mb-6 auth-reveal" style={{ animationDelay: "60ms" }}>
            <div className={`absolute inset-0 rounded-3xl bg-gradient-to-br ${theme.btn} auth-ring-pulse`} />
            <div className={`relative w-14 h-14 rounded-3xl bg-gradient-to-br ${theme.btn} flex items-center justify-center shadow-2xl ring-1 ring-white/30`}>
              <Sparkles className="w-7 h-7 text-white" />
            </div>
          </div>

          <h2 className="text-[32px] font-black tracking-[-0.035em] leading-tight auth-reveal" style={{ animationDelay: "110ms" }}>
            Welcome to To-Do Sync
          </h2>
          <p
            className={`text-sm mt-2 leading-relaxed mb-7 auth-reveal ${isLight ? "text-slate-600" : "text-slate-400"}`}
            style={{ animationDelay: "150ms" }}
          >
            Sign in with Google to keep your tasks, workouts, notes & calendar synced across your laptop and phone.
          </p>

          <div className="auth-reveal" style={{ animationDelay: "190ms" }}>
            <button
              onClick={onGoogleSignIn}
              className="relative overflow-hidden w-full py-4 px-5 rounded-2xl bg-white text-slate-900 font-extrabold text-sm flex items-center justify-center gap-3 shadow-xl hover:shadow-2xl hover:scale-[1.015] active:scale-[0.985] transition border border-slate-200"
            >
              <div className="auth-sheen" />
              <GoogleIcon />
              <span className="relative z-10 tracking-[-0.01em]">Continue with Google</span>
            </button>

            <div className="flex items-center gap-3 my-4">
              <div className={`h-px flex-1 ${isLight ? "bg-slate-200" : "bg-white/10"}`} />
              <span className="text-[10px] font-extrabold uppercase tracking-[0.14em] opacity-40">or</span>
              <div className={`h-px flex-1 ${isLight ? "bg-slate-200" : "bg-white/10"}`} />
            </div>

            <button
              onClick={onGuest}
              className={`w-full py-3.5 px-5 rounded-2xl border font-bold text-sm transition hover:scale-[1.01] active:scale-[0.985] ${
                isLight
                  ? "border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800"
                  : "border-white/12 bg-white/[0.04] hover:bg-white/10 text-white/90"
              }`}
            >
              Continue as Guest (Offline Local)
            </button>
          </div>

          <div
            className="grid grid-cols-3 gap-2 mt-8 pt-6 border-t border-white/10 text-center auth-reveal"
            style={{ animationDelay: "240ms" }}
          >
            <div>
              <div className="text-sm font-black tracking-tight">24</div>
              <div className="text-[10px] opacity-55 font-semibold mt-0.5">Themes</div>
            </div>
            <div>
              <div className="text-sm font-black tracking-tight">100+</div>
              <div className="text-[10px] opacity-55 font-semibold mt-0.5">Workouts</div>
            </div>
            <div>
              <div className="text-sm font-black tracking-tight">Offline</div>
              <div className="text-[10px] opacity-55 font-semibold mt-0.5">Auto-Sync</div>
            </div>
          </div>
        </div>

        <div className="text-center text-[11px] opacity-45 font-semibold tracking-wide">
          Zero ads • Private by default • Android & Desktop
        </div>
      </aside>
    </div>
  );
}

const CUSTOM_VIEWS = ["dashboard", "exercise", "calendar", "focus", "habits", "notes", "account", "more"];

export default function App() {
  const isMobile = useIsMobile();

  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [isGuest, setIsGuest] = useState(false);

  const [themeId, setThemeId] = useState(() => localStorage.getItem("todo_sync_theme_v2") || "midnight");
  const [uiPrefs, setUiPrefs] = useState(() => {
    try {
      return { ...DEFAULT_UI_PREFS, ...JSON.parse(localStorage.getItem("todo_sync_ui_prefs_v1") || "{}") };
    } catch {
      return DEFAULT_UI_PREFS;
    }
  });
  const [showThemeMenu, setShowThemeMenu] = useState(false);
  const [themeFilter, setThemeFilter] = useState("all");
  const [showCmdPalette, setShowCmdPalette] = useState(false);
  const [cmdQuery, setCmdQuery] = useState("");
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const [hideLeaderboard, setHideLeaderboard] = useState(
    () => localStorage.getItem("todo_sync_hide_leaderboard") === "true"
  );
  const [savingPrivacy, setSavingPrivacy] = useState(false);
  const [isOnline, setIsOnline] = useState(typeof navigator !== "undefined" ? navigator.onLine : true);

  const [activeView, setActiveView] = useState("dashboard");
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("active");

  const [tasks, setTasks] = useState([]);
  const [customLists, setCustomLists] = useState([]);
  const [newListName, setNewListName] = useState("");
  const [showNewListInput, setShowNewListInput] = useState(false);
  const [joinListCode, setJoinListCode] = useState("");

  const [taskInput, setTaskInput] = useState("");
  const [dueInput, setDueInput] = useState("");
  const [alarmInput, setAlarmInput] = useState("");
  const [repeatInput, setRepeatInput] = useState(false);
  const [isListening, setIsListening] = useState(false);

  const [sharingListId, setSharingListId] = useState(null);
  const [copiedShare, setCopiedShare] = useState(false);
  const [ringingTask, setRingingTask] = useState(null);
  const [notifPerm, setNotifPerm] = useState(
    typeof window !== "undefined" && "Notification" in window ? Notification.permission : "default"
  );

  const theme = THEMES.find((t) => t.id === themeId) || THEMES[0];
  const isLight = theme.mode === "light";

  const showToast = (msg) => {
    setToast(msg);
    clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 2600);
  };

  useEffect(() => {
    const onUp = () => setIsOnline(true);
    const onDown = () => setIsOnline(false);
    window.addEventListener("online", onUp);
    window.addEventListener("offline", onDown);
    return () => {
      window.removeEventListener("online", onUp);
      window.removeEventListener("offline", onDown);
    };
  }, []);

  useEffect(() => {
    localStorage.setItem("todo_sync_theme_v2", themeId);
  }, [themeId]);

  useEffect(() => {
    localStorage.setItem("todo_sync_ui_prefs_v1", JSON.stringify(uiPrefs));
  }, [uiPrefs]);

  useEffect(() => {
    if (!user || isGuest) return;
    getDoc(doc(db, "fitnessProfiles", user.uid))
      .then((snap) => {
        if (snap.exists() && typeof snap.data().hideFromLeaderboard === "boolean") {
          const hidden = snap.data().hideFromLeaderboard;
          setHideLeaderboard(hidden);
          localStorage.setItem("todo_sync_hide_leaderboard", String(hidden));
        }
      })
      .catch(() => {});
  }, [user, isGuest]);

  const toggleLeaderboardPrivacy = async () => {
    const nextHidden = !hideLeaderboard;
    setHideLeaderboard(nextHidden);
    localStorage.setItem("todo_sync_hide_leaderboard", String(nextHidden));

    if (!user || isGuest) {
      showToast(nextHidden ? "Hidden from Friend Leaderboard" : "Visible on Friend Leaderboard");
      return;
    }

    setSavingPrivacy(true);
    try {
      await setDoc(doc(db, "fitnessProfiles", user.uid), { hideFromLeaderboard: nextHidden }, { merge: true });
      if (nextHidden) {
        await deleteDoc(doc(db, "leaderboard", user.uid));
        showToast("Removed your name from Friend XP Leaderboard");
      } else {
        let stats = { xp: 0, level: 1, streak: 0, workoutsDone: 0 };
        try {
          const prof = await getDoc(doc(db, "fitnessProfiles", user.uid));
          if (prof.exists()) {
            const d = prof.data();
            stats = {
              xp: d.xp || d.totalXp || 0,
              level: d.level || 1,
              streak: d.streak || 0,
              workoutsDone: d.workoutsDone || d.totalWorkouts || 0,
            };
          }
        } catch {}
        await setDoc(
          doc(db, "leaderboard", user.uid),
          {
            uid: user.uid,
            name: user.displayName || "User",
            photoURL: user.photoURL || "",
            ...stats,
            updatedAt: Date.now(),
          },
          { merge: true }
        );
        showToast("Your name is now visible on Friend XP Leaderboard");
      }
    } catch {
      showToast("Saved locally — will sync when online");
    } finally {
      setSavingPrivacy(false);
    }
  };

  const handleExportBackup = () => {
    try {
      const payload = {
        exportedAt: new Date().toISOString(),
        account: user?.email || "guest",
        tasks,
        lists: customLists,
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `todo-sync-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast("Backup downloaded!");
    } catch {
      showToast("Could not export backup");
    }
  };

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setShowCmdPalette((v) => !v);
        setCmdQuery("");
      } else if (e.key === "Escape") {
        setShowCmdPalette(false);
        setShowThemeMenu(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      if (u) setIsGuest(false);
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!user && !isGuest) return;
    if (isGuest) {
      try {
        setCustomLists(JSON.parse(localStorage.getItem("todo_sync_guest_lists") || "[]"));
      } catch {
        setCustomLists([]);
      }
      return;
    }
    const q = query(collection(db, "lists"), where("members", "array-contains", user.uid));
    return onSnapshot(q, (snap) => setCustomLists(snap.docs.map((d) => ({ id: d.id, ...d.data() }))));
  }, [user, isGuest]);

  useEffect(() => {
    if (!user && !isGuest) return;
    if (isGuest) {
      try {
        setTasks(JSON.parse(localStorage.getItem("todo_sync_guest_tasks") || "[]"));
      } catch {
        setTasks([]);
      }
      return;
    }

    const qOwn = query(collection(db, "tasks"), where("userId", "==", user.uid));
    let ownMap = {};
    let sharedMap = {};
    const syncCombined = () => {
      const merged = { ...sharedMap, ...ownMap };
      setTasks(Object.values(merged).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)));
    };

    const unsubOwn = onSnapshot(qOwn, (snap) => {
      ownMap = {};
      snap.docs.forEach((d) => (ownMap[d.id] = { id: d.id, ...d.data() }));
      syncCombined();
    });

    const listIds = customLists.map((l) => l.id).slice(0, 10);
    let unsubShared = () => {};
    if (listIds.length > 0) {
      const qShared = query(collection(db, "tasks"), where("listId", "in", listIds));
      unsubShared = onSnapshot(
        qShared,
        (snap) => {
          sharedMap = {};
          snap.docs.forEach((d) => (sharedMap[d.id] = { id: d.id, ...d.data() }));
          syncCombined();
        },
        () => {}
      );
    }

    return () => {
      unsubOwn();
      unsubShared();
    };
  }, [user, isGuest, customLists]);

  const saveGuestTasks = (next) => {
    setTasks(next);
    localStorage.setItem("todo_sync_guest_tasks", JSON.stringify(next));
  };

  const notifyExternal = (title, body) => {
    try {
      if ("Notification" in window && Notification.permission === "granted") {
        new Notification(title, { body });
      }
    } catch {}
  };

  const requestAlerts = async () => {
    if (!("Notification" in window)) return;
    const res = await Notification.requestPermission();
    setNotifPerm(res);
    if (res === "granted") {
      notifyExternal("Alerts Enabled 🔔", "You'll get task, focus & workout alerts!");
      showToast("Alerts enabled!");
    }
  };

  const firedRef = useRef(new Set());
  useEffect(() => {
    const timer = setInterval(() => {
      const nowMs = Date.now();
      for (const t of tasks) {
        if (!t.alarmAt || t.completed || firedRef.current.has(t.id)) continue;
        const targetMs = new Date(t.alarmAt).getTime();
        if (!isNaN(targetMs) && targetMs <= nowMs && nowMs - targetMs < 120000) {
          firedRef.current.add(t.id);
          setRingingTask(t);
          playAlarmChime();
          notifyExternal("⏰ Task Alarm!", t.title);
          break;
        }
      }
    }, 10000);
    return () => clearInterval(timer);
  }, [tasks]);

  const handleSignIn = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      showToast(err?.message || "Popup blocked — please try again.");
    }
  };

  const handleSignOut = async () => {
    if (user) await signOut(auth);
    setIsGuest(false);
  };

  const handleAddTask = async (e) => {
    e.preventDefault();
    if (!taskInput.trim()) return;
    const parsed = parseNaturalTask(taskInput);
    const isCustomList = activeView.startsWith("list:");
    const listId = isCustomList ? activeView.replace("list:", "") : "";

    const payload = {
      title: parsed.title,
      completed: false,
      important: activeView === "important" || parsed.important,
      myDay: activeView === "myDay" || parsed.myDay,
      dueDate: dueInput || parsed.dueDate || (activeView === "planned" ? new Date().toISOString().slice(0, 10) : ""),
      alarmAt: alarmInput || parsed.alarmAt || "",
      repeat: repeatInput || Boolean(parsed.repeat),
      listId,
      userId: user?.uid || "guest",
      createdAt: Date.now(),
    };

    if (isGuest) saveGuestTasks([{ ...payload, id: `g-${Date.now()}` }, ...tasks]);
    else if (user) await addDoc(collection(db, "tasks"), payload);

    setTaskInput("");
    setDueInput("");
    setAlarmInput("");
    setRepeatInput(false);
    showToast(`Added "${parsed.title}"`);
  };

  const toggleTaskField = async (task, field) => {
    const nextVal = !task[field];
    if (isGuest) saveGuestTasks(tasks.map((t) => (t.id === task.id ? { ...t, [field]: nextVal } : t)));
    else await updateDoc(doc(db, "tasks", task.id), { [field]: nextVal });
    if (field === "completed" && nextVal) showToast("Task completed!");
  };

  const deleteTask = async (task) => {
    if (isGuest) saveGuestTasks(tasks.filter((t) => t.id !== task.id));
    else await deleteDoc(doc(db, "tasks", task.id));
    showToast("Task deleted");
  };

  const handleCreateList = async (e) => {
    e.preventDefault();
    if (!newListName.trim()) return;
    const code = Math.random().toString(36).substring(2, 8).toUpperCase();
    const payload = {
      name: newListName.trim(),
      ownerId: user?.uid || "guest",
      members: [user?.uid || "guest"],
      shareCode: code,
      createdAt: Date.now(),
    };
    if (isGuest) {
      const next = [...customLists, { ...payload, id: `gl-${Date.now()}` }];
      setCustomLists(next);
      localStorage.setItem("todo_sync_guest_lists", JSON.stringify(next));
    } else if (user) {
      const ref = await addDoc(collection(db, "lists"), payload);
      setActiveView(`list:${ref.id}`);
    }
    showToast(`Created list "${newListName.trim()}"`);
    setNewListName("");
    setShowNewListInput(false);
  };

  const handleJoinList = async (e) => {
    e.preventDefault();
    const code = joinListCode.trim().toUpperCase();
    if (!code || isGuest || !user) return;
    const snap = await getDocs(query(collection(db, "lists"), where("shareCode", "==", code)));
    if (!snap.empty) {
      await updateDoc(doc(db, "lists", snap.docs[0].id), { members: arrayUnion(user.uid) });
      setActiveView(`list:${snap.docs[0].id}`);
      setJoinListCode("");
      showToast(`Joined "${snap.docs[0].data().name}"!`);
    } else {
      showToast("No list found with that code");
    }
  };

  const toggleVoice = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return showToast("Voice input works best in Chrome / Edge.");
    if (isListening) return;
    const rec = new SR();
    rec.lang = "en-US";
    setIsListening(true);
    rec.onresult = (ev) => {
      const text = ev.results?.[0]?.[0]?.transcript || "";
      if (text) setTaskInput((prev) => (prev ? `${prev} ${text}` : text));
    };
    rec.onend = () => setIsListening(false);
    rec.start();
  };

  const applyRandomTheme = () => {
    const others = THEMES.filter((t) => t.id !== themeId);
    const pick = others[Math.floor(Math.random() * others.length)];
    if (pick) {
      setThemeId(pick.id);
      showToast(`Theme: ${pick.name}`);
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center font-bold gap-2">
        <Sparkles className="w-5 h-5 text-cyan-400 animate-spin" /> Loading To-Do Sync...
      </div>
    );
  }

  if (!user && !isGuest) {
    return (
      <LoginScreen
        isMobile={isMobile}
        theme={theme}
        setThemeId={setThemeId}
        onGoogleSignIn={handleSignIn}
        onGuest={() => setIsGuest(true)}
      />
    );
  }

  const currentCustomList = activeView.startsWith("list:")
    ? customLists.find((l) => l.id === activeView.replace("list:", ""))
    : null;

  const activeTasks = tasks.filter((t) => !t.completed);
  const completedCount = tasks.length - activeTasks.length;
  const badgeCounts = {
    myDay: activeTasks.filter((t) => t.myDay).length,
    important: activeTasks.filter((t) => t.important).length,
    planned: activeTasks.filter((t) => t.dueDate || t.alarmAt).length,
    tasks: activeTasks.length,
  };

  const filteredTasks = tasks.filter((t) => {
    if (searchQuery.trim()) return (t.title || "").toLowerCase().includes(searchQuery.toLowerCase());
    if (activeView === "myDay" && !t.myDay) return false;
    if (activeView === "important" && !t.important) return false;
    if (activeView === "planned" && !t.dueDate && !t.alarmAt) return false;
    if (currentCustomList && t.listId !== currentCustomList.id) return false;
    if (filterStatus === "active" && t.completed) return false;
    if (filterStatus === "completed" && !t.completed) return false;
    return true;
  });

  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard, color: "text-violet-400" },
    { id: "myDay", label: "My Day", icon: Sun, color: "text-sky-400", count: badgeCounts.myDay },
    { id: "important", label: "Important", icon: Star, color: "text-rose-400", count: badgeCounts.important },
    { id: "planned", label: "Planned", icon: Calendar, color: "text-teal-400", count: badgeCounts.planned },
    { id: "tasks", label: "Tasks", icon: Home, color: "text-indigo-400", count: badgeCounts.tasks },
    { id: "exercise", label: "Exercise", icon: Dumbbell, color: "text-emerald-400" },
    { id: "calendar", label: "Calendar & Patro", icon: CalendarDays, color: "text-amber-400" },
    { id: "focus", label: "Focus Timer", icon: Target, color: "text-cyan-400" },
    { id: "habits", label: "Habits & Water", icon: Droplets, color: "text-blue-400" },
    { id: "notes", label: "Quick Notes", icon: StickyNote, color: "text-yellow-400" },
    { id: "account", label: "Account & Settings", icon: User, color: "text-pink-400" },
  ];

  const viewTitles = {
    dashboard: "Dashboard",
    myDay: "My Day",
    important: "Important",
    planned: "Planned",
    tasks: "Tasks",
    exercise: "Exercise",
    calendar: "Calendar & Patro",
    focus: "Focus Timer",
    habits: "Habits & Water",
    notes: "Quick Notes",
    account: "Account & Settings",
  };
  const viewTitle = viewTitles[activeView] || currentCustomList?.name || "Tasks";
  const isSpecialView = CUSTOM_VIEWS.includes(activeView) && !searchQuery;
  const sharingList = customLists.find((l) => l.id === sharingListId);

  const glassSidebar =
    uiPrefs.glass === "crisp"
      ? isLight
        ? "bg-white/95 border-slate-200 text-slate-800"
        : "bg-slate-950/90 border-white/10 text-slate-100"
      : uiPrefs.glass === "ultra"
      ? isLight
        ? "bg-white/60 border-white/60 text-slate-900 glass-pro"
        : "bg-slate-950/45 border-white/15 text-slate-100 glass-pro"
      : isLight
      ? "bg-white/80 border-slate-200/80 text-slate-800 backdrop-blur-xl"
      : "bg-slate-950/70 border-white/10 text-slate-100 backdrop-blur-xl";

  const glassCard =
    uiPrefs.glass === "crisp"
      ? isLight
        ? "bg-white border-slate-200 shadow-sm"
        : "bg-slate-900/90 border-white/10"
      : uiPrefs.glass === "ultra"
      ? isLight
        ? "bg-white/65 border-white/60 glass-pro"
        : "bg-slate-900/45 border-white/15 glass-pro"
      : isLight
      ? "bg-white/85 border-slate-200 shadow-sm backdrop-blur-md"
      : "bg-slate-900/65 border-white/10 backdrop-blur-md";

  const isCompact = uiPrefs.density === "compact";

  const qLower = cmdQuery.trim().toLowerCase();
  const cmdViews = navItems.filter((n) => !qLower || n.label.toLowerCase().includes(qLower));
  const cmdThemes = qLower
    ? THEMES.filter((t) => t.name.toLowerCase().includes(qLower) || t.mode.includes(qLower)).slice(0, 6)
    : [];
  const cmdTasks = qLower
    ? tasks.filter((t) => (t.title || "").toLowerCase().includes(qLower)).slice(0, 5)
    : [];

  return (
    <div className={`h-screen w-screen overflow-hidden flex bg-gradient-to-br ${theme.bg} ${isLight ? "text-slate-900" : "text-white"} relative`}>
      {/* Background Pattern Overlay */}
      {uiPrefs.pattern !== "none" && (
        <div
          className="absolute inset-0 pointer-events-none z-0"
          style={getPatternStyle(uiPrefs.pattern, isLight)}
        />
      )}

      {/* Animated 3-Orb Aurora Background */}
      {uiPrefs.aurora && (
        <>
          <div className={`w-[28rem] h-[28rem] rounded-full blur-3xl absolute -top-28 right-8 pointer-events-none opacity-65 animate-aurora ${theme.orb1}`} />
          <div className={`w-[24rem] h-[24rem] rounded-full blur-3xl absolute -bottom-16 left-56 pointer-events-none opacity-55 animate-aurora ${theme.orb2}`} />
          <div className={`w-72 h-72 rounded-full blur-3xl absolute top-1/3 left-1/2 pointer-events-none opacity-45 animate-pulse ${theme.orb3}`} />
        </>
      )}

      {/* DEDICATED PHONE LAYOUT vs. UNCHANGED LAPTOP LAYOUT */}
      {isMobile ? (
        <MobileApp
          user={user}
          isGuest={isGuest}
          theme={theme}
          setThemeId={setThemeId}
          isLight={isLight}
          glassCard={glassCard}
          activeView={activeView}
          setActiveView={setActiveView}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          filterStatus={filterStatus}
          setFilterStatus={setFilterStatus}
          tasks={tasks}
          filteredTasks={filteredTasks}
          activeTasks={activeTasks}
          completedCount={completedCount}
          badgeCounts={badgeCounts}
          customLists={customLists}
          currentCustomList={currentCustomList}
          taskInput={taskInput}
          setTaskInput={setTaskInput}
          dueInput={dueInput}
          setDueInput={setDueInput}
          alarmInput={alarmInput}
          setAlarmInput={setAlarmInput}
          repeatInput={repeatInput}
          setRepeatInput={setRepeatInput}
          isListening={isListening}
          toggleVoice={toggleVoice}
          handleAddTask={handleAddTask}
          toggleTaskField={toggleTaskField}
          deleteTask={deleteTask}
          newListName={newListName}
          setNewListName={setNewListName}
          handleCreateList={handleCreateList}
          joinListCode={joinListCode}
          setJoinListCode={setJoinListCode}
          handleJoinList={handleJoinList}
          setSharingListId={setSharingListId}
          notifPerm={notifPerm}
          requestAlerts={requestAlerts}
          playAlarmChime={playAlarmChime}
          setRingingTask={setRingingTask}
          notifyExternal={notifyExternal}
          setShowThemeMenu={setShowThemeMenu}
          handleSignIn={handleSignIn}
          handleSignOut={handleSignOut}
          hideLeaderboard={hideLeaderboard}
          savingPrivacy={savingPrivacy}
          toggleLeaderboardPrivacy={toggleLeaderboardPrivacy}
          isOnline={isOnline}
          handleExportBackup={handleExportBackup}
        />
      ) : (
        <>
          {/* LEFT SIDEBAR (LAPTOP / DESKTOP — 100% UNCHANGED) */}
          <aside className={`flex w-64 shrink-0 border-r flex-col justify-between p-3.5 z-20 ${glassSidebar}`}>
            <div className="space-y-3 overflow-y-auto pr-0.5">
              <div className="flex items-center justify-between gap-2 px-1 py-1">
                <button
                  onClick={() => {
                    setSearchQuery("");
                    setActiveView("account");
                  }}
                  className="flex items-center gap-2.5 min-w-0 text-left hover:opacity-90 transition"
                  title="Open Account & Settings"
                >
                  {user?.photoURL ? (
                    <img src={user.photoURL} alt="User" className="w-9 h-9 rounded-full border-2 border-white/25 shadow-sm shrink-0" />
                  ) : (
                    <div className={`w-9 h-9 rounded-full bg-gradient-to-br ${theme.btn} text-white font-black flex items-center justify-center shadow shrink-0`}>
                      {(user?.displayName || "G")[0]}
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="text-sm font-extrabold truncate">{user?.displayName || "Guest User"}</div>
                    <div className="text-[11px] opacity-60 truncate">{user?.email || "Saved locally"}</div>
                  </div>
                </button>
                <button onClick={handleSignOut} title="Sign out" className="p-1.5 rounded-lg hover:bg-white/10 opacity-70 hover:opacity-100">
                  <LogOut className="w-4 h-4" />
                </button>
              </div>

              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 opacity-50" />
                <input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search tasks..."
                  className={`w-full pl-8 pr-3 py-2 rounded-xl border text-xs outline-none transition ${
                    isLight ? "bg-slate-100/80 border-slate-200 focus:bg-white" : "bg-white/5 border-white/10 focus:bg-white/10"
                  }`}
                />
              </div>

              <nav className="space-y-0.5">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = activeView === item.id && !searchQuery;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setSearchQuery("");
                        setActiveView(item.id);
                      }}
                      className={`w-full flex items-center justify-between px-3 ${isCompact ? "py-1.5" : "py-2"} rounded-xl text-sm relative group transition ${
                        active
                          ? isLight
                            ? "bg-slate-900/10 font-extrabold shadow-sm"
                            : "bg-white/15 font-extrabold shadow-sm ring-1 ring-white/15"
                          : "opacity-80 hover:opacity-100 hover:bg-white/10"
                      }`}
                    >
                      <span className="flex items-center gap-3 truncate">
                        {active && (
                          <span className={`w-1 h-5 rounded-full bg-gradient-to-b ${theme.btn} absolute left-1`} />
                        )}
                        <Icon className={`w-4 h-4 shrink-0 ${item.color}`} />
                        <span className="truncate">{item.label}</span>
                      </span>
                      {item.count > 0 && (
                        <span className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded-md ${isLight ? "bg-slate-200/80 text-slate-700" : "bg-white/10 text-white/80"}`}>
                          {item.count}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>

              {customLists.length > 0 && (
                <div className="pt-2 border-t border-white/10 space-y-1">
                  <div className="px-3 text-[10px] font-extrabold uppercase tracking-wider opacity-45">
                    Custom Lists
                  </div>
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
                            : "opacity-80 hover:opacity-100 hover:bg-white/10"
                        }`}
                      >
                        <span className="flex items-center gap-2.5 truncate">
                          <List className="w-4 h-4 text-violet-400 shrink-0" />
                          <span className="truncate">{list.name}</span>
                        </span>
                        <span className="flex items-center gap-1.5 shrink-0">
                          {list.members?.length > 1 && <Users className="w-3.5 h-3.5 text-cyan-400" />}
                          {listCount > 0 && (
                            <span className="text-[10px] font-bold opacity-65">{listCount}</span>
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="space-y-2 pt-2 border-t border-white/10">
              {!isGuest && (
                <form onSubmit={handleJoinList} className="flex items-center gap-1.5">
                  <input
                    value={joinListCode}
                    onChange={(e) => setJoinListCode(e.target.value)}
                    placeholder="Join list code"
                    className={`flex-1 min-w-0 px-2.5 py-1.5 rounded-xl border text-xs outline-none ${
                      isLight ? "bg-slate-100 border-slate-200" : "bg-white/5 border-white/10"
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
                <form onSubmit={handleCreateList} className="flex items-center gap-1.5">
                  <input
                    autoFocus
                    value={newListName}
                    onChange={(e) => setNewListName(e.target.value)}
                    placeholder="List name..."
                    className={`flex-1 min-w-0 px-2.5 py-1.5 rounded-xl border text-xs outline-none ${
                      isLight ? "bg-slate-100 border-slate-200" : "bg-white/10 border-white/15"
                    }`}
                  />
                  <button type="submit" className="px-2.5 py-1.5 rounded-xl bg-emerald-500 text-slate-950 text-xs font-extrabold">
                    Add
                  </button>
                </form>
              ) : (
                <button
                  onClick={() => setShowNewListInput(true)}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold opacity-80 hover:opacity-100 hover:bg-white/10 transition"
                >
                  <Plus className="w-4 h-4" /> New list
                </button>
              )}
            </div>
          </aside>

          {/* DESKTOP MAIN CONTENT */}
          <main className="flex-1 flex flex-col min-w-0 h-full overflow-hidden relative z-10">
            <header className="px-7 py-3.5 flex flex-wrap items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-3">
                <h1 className={`text-2xl font-black tracking-tight ${theme.accent}`}>
                  {searchQuery ? `Search: "${searchQuery}"` : viewTitle}
                </h1>
                {currentCustomList && (
                  <button
                    onClick={() => setSharingListId(currentCustomList.id)}
                    className="px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-bold flex items-center gap-1.5 transition"
                  >
                    <Share2 className="w-3.5 h-3.5 text-cyan-400" />
                    Shared ({currentCustomList.members?.length || 1})
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    setShowCmdPalette(true);
                    setCmdQuery("");
                  }}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-bold transition ${
                    isLight
                      ? "bg-white/80 border-slate-200 text-slate-600 hover:bg-white"
                      : "bg-white/10 border-white/15 text-slate-200 hover:bg-white/15"
                  }`}
                  title="Quick Command Palette (Ctrl + K)"
                >
                  <Command className="w-3.5 h-3.5 opacity-75" />
                  <span>Quick Jump</span>
                  <kbd className="px-1.5 py-0.5 rounded bg-black/20 text-[10px] font-mono">Ctrl K</kbd>
                </button>

                <button
                  onClick={requestAlerts}
                  className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition ${
                    notifPerm === "granted"
                      ? "bg-emerald-500/20 border-emerald-500/30 text-emerald-400"
                      : "bg-white/10 border-white/15 hover:bg-white/20"
                  }`}
                >
                  <Bell className="w-3.5 h-3.5" />
                  <span>{notifPerm === "granted" ? "Alerts On" : "Enable Alerts"}</span>
                </button>

                {!isSpecialView && (
                  <div className="flex items-center bg-black/20 p-1 rounded-xl border border-white/10 text-xs font-bold">
                    {["all", "active", "completed"].map((s) => (
                      <button
                        key={s}
                        onClick={() => setFilterStatus(s)}
                        className={`px-2.5 py-1 rounded-lg capitalize transition ${
                          filterStatus === s ? "bg-white/20 shadow-sm" : "opacity-65 hover:opacity-100"
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                )}

                <button
                  onClick={() => setThemeId(isLight ? "midnight" : "cloud")}
                  className="p-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 transition"
                  title="Switch Dark / Light"
                >
                  {isLight ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4 text-amber-300" />}
                </button>

                <button
                  onClick={() => setShowThemeMenu(true)}
                  className={`px-3 py-2 rounded-xl bg-gradient-to-r ${theme.btn} text-white text-xs font-extrabold flex items-center gap-1.5 shadow-lg hover:opacity-95 transition`}
                  title="Open Theme Studio (24 Themes)"
                >
                  <Palette className="w-4 h-4" />
                  <span>Studio</span>
                </button>
              </div>
            </header>

            <div key={searchQuery ? "search" : activeView} className="flex-1 flex flex-col min-h-0 overflow-hidden animate-page-in">
              {activeView === "account" && !searchQuery ? (
                <div className="flex-1 overflow-y-auto px-7 pb-6 space-y-4 max-w-3xl w-full mx-auto">
                  <div className={`rounded-3xl border p-6 ${glassCard}`}>
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-4 min-w-0">
                        {user?.photoURL ? (
                          <img src={user.photoURL} alt="User" className="w-16 h-16 rounded-2xl border-2 border-white/25 shadow-lg shrink-0" />
                        ) : (
                          <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${theme.btn} text-white text-2xl font-black flex items-center justify-center shadow-lg shrink-0`}>
                            {(user?.displayName || "G")[0]}
                          </div>
                        )}
                        <div className="min-w-0">
                          <h2 className="text-xl font-black truncate">{user?.displayName || "Guest User"}</h2>
                          <p className="text-xs opacity-65 truncate">{user?.email || "Local Guest Mode"}</p>
                          <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold mt-2 border ${
                            isOnline ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-400" : "bg-amber-500/15 border-amber-500/30 text-amber-400"
                          }`}>
                            {isOnline ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
                            {isOnline ? "Online • Cloud Sync Active" : "Offline • Auto-Sync Queued"}
                          </span>
                        </div>
                      </div>
                      {isGuest ? (
                        <button onClick={handleSignIn} className="px-4 py-2.5 rounded-2xl bg-white text-slate-900 font-extrabold text-xs flex items-center gap-2 shadow-lg">
                          <GoogleIcon /> Sign in with Google
                        </button>
                      ) : (
                        <button onClick={handleSignOut} className="px-4 py-2.5 rounded-2xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-400 font-extrabold text-xs flex items-center gap-2">
                          <LogOut className="w-4 h-4" /> Sign Out
                        </button>
                      )}
                    </div>
                  </div>

                  <div className={`rounded-3xl border p-5 space-y-4 ${glassCard}`}>
                    <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider opacity-70">
                      <Shield className="w-4 h-4 text-emerald-400" /> Privacy & Leaderboard
                    </div>
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <div className="text-sm font-extrabold flex items-center gap-2">
                          <Trophy className="w-4 h-4 text-amber-400" /> Show my name on Friend XP Leaderboard
                        </div>
                        <p className="text-xs opacity-65 mt-0.5">Turn OFF to hide your name and XP from friends.</p>
                      </div>
                      <button
                        disabled={savingPrivacy}
                        onClick={toggleLeaderboardPrivacy}
                        className={`px-3.5 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 border ${
                          !hideLeaderboard ? "bg-emerald-500/20 border-emerald-400/40 text-emerald-400" : "bg-rose-500/15 border-rose-400/35 text-rose-400"
                        }`}
                      >
                        {!hideLeaderboard ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                        {!hideLeaderboard ? "Visible" : "Hidden"}
                      </button>
                    </div>
                  </div>

                  <div className={`rounded-3xl border p-5 flex items-center justify-between ${glassCard}`}>
                    <div>
                      <div className="text-sm font-bold">Export Tasks & Lists Backup</div>
                      <div className="text-xs opacity-65">Download a local JSON copy anytime</div>
                    </div>
                    <button onClick={handleExportBackup} className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-bold flex items-center gap-1.5">
                      <Download className="w-3.5 h-3.5" /> Export
                    </button>
                  </div>
                </div>
              ) : activeView === "dashboard" && !searchQuery ? (
                <DashboardMode user={user} isGuest={isGuest} isLight={isLight} tasks={tasks} onNavigate={(v) => setActiveView(v)} />
              ) : activeView === "calendar" && !searchQuery ? (
                <CalendarMode user={user} isGuest={isGuest} isLight={isLight} tasks={tasks} />
              ) : activeView === "exercise" && !searchQuery ? (
                <ExerciseMode user={user} isGuest={isGuest} isLight={isLight} notifyExternal={notifyExternal} playAlarmSound={playAlarmChime} />
              ) : activeView === "focus" && !searchQuery ? (
                <FocusMode user={user} isLight={isLight} tasks={tasks} notifyExternal={notifyExternal} playAlarmSound={playAlarmChime} />
              ) : activeView === "habits" && !searchQuery ? (
                <HabitsMode user={user} isLight={isLight} />
              ) : activeView === "notes" && !searchQuery ? (
                <NotesMode user={user} isGuest={isGuest} isLight={isLight} />
              ) : (
                <>
                  <div className="flex-1 overflow-y-auto px-7 pb-4 space-y-2.5">
                    {filteredTasks.length === 0 ? (
                      <div className="h-full flex flex-col items-center justify-center text-center opacity-75 py-16">
                        <div className={`w-16 h-16 rounded-3xl bg-gradient-to-br ${theme.btn} opacity-90 flex items-center justify-center mb-4 shadow-xl`}>
                          <Sparkles className="w-8 h-8 text-white" />
                        </div>
                        <div className="font-extrabold text-lg">No tasks in {viewTitle} yet.</div>
                        <p className="text-xs mt-1 max-w-sm opacity-80">
                          Add one below — or press <kbd className="px-1.5 py-0.5 rounded bg-white/15 font-mono">Ctrl K</kbd> to jump anywhere!
                        </p>
                      </div>
                    ) : (
                      filteredTasks.map((task) => (
                        <div
                          key={task.id}
                          className={`rounded-2xl border px-4 ${isCompact ? "py-2.5" : "py-3.5"} flex items-center gap-3.5 transition hover:translate-x-0.5 ${glassCard}`}
                        >
                          <button
                            onClick={() => toggleTaskField(task, "completed")}
                            className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition ${
                              task.completed ? "bg-emerald-500 border-emerald-500 text-white" : "border-slate-400 hover:border-emerald-400"
                            }`}
                          >
                            {task.completed && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                          </button>
                          <div className="flex-1 min-w-0">
                            <div className={`text-sm font-semibold truncate ${task.completed ? "line-through opacity-50" : ""}`}>
                              {task.title}
                            </div>
                            <div className="flex flex-wrap items-center gap-2 text-[11px] opacity-75 mt-0.5">
                              {task.myDay && <span className="text-sky-400 font-semibold">My Day</span>}
                              {task.dueDate && <span>Due: {task.dueDate}</span>}
                              {task.alarmAt && (
                                <span className="text-amber-400 flex items-center gap-1 font-semibold">
                                  <Clock className="w-3 h-3" /> {task.alarmAt.replace("T", " ")}
                                </span>
                              )}
                              {task.repeat && <span className="text-violet-400">Repeats</span>}
                            </div>
                          </div>
                          <button onClick={() => toggleTaskField(task, "important")} className="p-1.5 rounded-lg hover:bg-white/10">
                            <Star className={`w-4 h-4 ${task.important ? "fill-amber-400 text-amber-400" : "opacity-45 hover:opacity-100"}`} />
                          </button>
                          <button onClick={() => deleteTask(task)} className="p-1.5 rounded-lg hover:bg-rose-500/20 text-rose-400 opacity-70 hover:opacity-100">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))
                    )}
                  </div>

                  {!searchQuery && (
                    <form onSubmit={handleAddTask} className="px-7 pb-5 pt-2 shrink-0">
                      <div className={`rounded-2xl border p-3 shadow-2xl ${glassCard}`}>
                        <div className="flex items-center gap-2.5">
                          <Plus className="w-5 h-5 opacity-60 shrink-0" />
                          <input
                            value={taskInput}
                            onChange={(e) => setTaskInput(e.target.value)}
                            placeholder='Add a task — try "Physics revision tomorrow at 6 pm, important"'
                            className="flex-1 bg-transparent text-sm outline-none"
                          />
                          <button
                            type="button"
                            onClick={toggleVoice}
                            className={`p-2 rounded-xl transition ${isListening ? "bg-rose-500 text-white animate-pulse" : "hover:bg-white/10 opacity-75"}`}
                          >
                            {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                          </button>
                          <button type="submit" className={`px-4 py-1.5 rounded-xl bg-gradient-to-r ${theme.btn} text-white text-xs font-extrabold shadow`}>
                            Add
                          </button>
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-2 mt-2.5 pt-2.5 border-t border-white/10 text-xs">
                          <div className="flex flex-wrap items-center gap-2">
                            <input
                              type="date"
                              value={dueInput}
                              onChange={(e) => setDueInput(e.target.value)}
                              className={`px-2.5 py-1 rounded-lg border text-xs outline-none ${isLight ? "bg-slate-100 border-slate-300" : "bg-white/5 border-white/15"}`}
                            />
                            <input
                              type="datetime-local"
                              value={alarmInput}
                              onChange={(e) => setAlarmInput(e.target.value)}
                              className={`px-2.5 py-1 rounded-lg border text-xs outline-none ${isLight ? "bg-amber-50 border-amber-300 text-amber-800" : "bg-amber-500/10 border-amber-500/30 text-amber-300"}`}
                            />
                            <button
                              type="button"
                              onClick={() => setRepeatInput((v) => !v)}
                              className={`px-2.5 py-1 rounded-lg border flex items-center gap-1 font-semibold ${repeatInput ? "bg-violet-500 text-white border-violet-400" : "border-white/15 opacity-75"}`}
                            >
                              <Repeat className="w-3.5 h-3.5" /> Repeat
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              playAlarmChime();
                              setRingingTask({ id: "test", title: "Test Alarm Ringing!" });
                            }}
                            className="flex items-center gap-1 opacity-70 hover:opacity-100 font-semibold"
                          >
                            <Volume2 className="w-3.5 h-3.5" /> Test alarm
                          </button>
                        </div>
                      </div>
                    </form>
                  )}
                </>
              )}
            </div>
          </main>
        </>
      )}

      {/* SHARED MODALS (WORK ON BOTH PHONE & LAPTOP) */}
      {showThemeMenu && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs" onClick={() => setShowThemeMenu(false)}>
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-md h-full border-l p-5 overflow-y-auto shadow-2xl flex flex-col gap-5 animate-page-in ${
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
                  <p className="text-[11px] opacity-65">24 handcrafted themes & live glass FX</p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button onClick={applyRandomTheme} className="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold flex items-center gap-1">
                  <Shuffle className="w-3.5 h-3.5" /> Surprise
                </button>
                <button onClick={() => setShowThemeMenu(false)} className="p-1.5 rounded-xl hover:bg-white/10">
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
                    uiPrefs.aurora ? `bg-gradient-to-r ${theme.btn} text-white` : "bg-white/10 opacity-70"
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
                          : "border-white/10 bg-white/5 opacity-75 hover:opacity-100"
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
                          : "border-white/10 bg-white/5 opacity-75 hover:opacity-100"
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
                          : "border-white/10 bg-white/5 opacity-75 hover:opacity-100"
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex gap-1.5 p-1 rounded-xl bg-black/20 border border-white/10">
              {[
                { id: "all", label: `All (${THEMES.length})` },
                { id: "dark", label: `Dark (${THEMES.filter((t) => t.mode === "dark").length})` },
                { id: "light", label: `Light (${THEMES.filter((t) => t.mode === "light").length})` },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setThemeFilter(tab.id)}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-extrabold transition ${
                    themeFilter === tab.id ? "bg-white/20 shadow-sm" : "opacity-65 hover:opacity-100"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2.5 pb-6">
              {THEMES.filter((t) => themeFilter === "all" || t.mode === themeFilter).map((t) => {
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
                        ? "border-emerald-400 ring-2 ring-emerald-400/40 scale-[1.01]"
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
                    <div className="text-[10px] opacity-55 capitalize">{t.mode} mode</div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {showCmdPalette && (
        <div
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-start justify-center pt-20 px-4"
          onClick={() => setShowCmdPalette(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-lg rounded-3xl border shadow-2xl overflow-hidden animate-page-in ${
              isLight ? "bg-white border-slate-200 text-slate-900" : "bg-slate-900/95 border-white/15 text-white"
            } backdrop-blur-2xl`}
          >
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-white/10">
              <Search className="w-4 h-4 opacity-60" />
              <input
                autoFocus
                value={cmdQuery}
                onChange={(e) => setCmdQuery(e.target.value)}
                placeholder="Jump to view, search tasks, or type a theme name..."
                className="flex-1 bg-transparent text-sm outline-none font-medium"
              />
              <kbd className="px-2 py-0.5 rounded bg-white/10 text-[10px] font-mono opacity-70">ESC</kbd>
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
                        className="w-full flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-white/10 text-sm font-semibold text-left"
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
                      className="w-full flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-white/10 text-sm font-semibold text-left"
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
                      className="w-full flex items-center justify-between px-3 py-2 rounded-xl hover:bg-white/10 text-sm text-left"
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

      {sharingList && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className={`w-full max-w-sm rounded-3xl border p-6 text-center glass-pro animate-page-in ${isLight ? "bg-white text-slate-900" : "bg-slate-900 border-white/15 text-white"}`}>
            <h3 className="text-xl font-black mb-1">Share "{sharingList.name}"</h3>
            <p className="text-xs opacity-70 mb-4">Send this code to your friend to sync tasks live:</p>
            <div className="text-3xl font-black tracking-widest py-3 rounded-2xl bg-white/10 border border-white/15 text-cyan-400 mb-4">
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
              <button onClick={() => setSharingListId(null)} className="flex-1 py-2.5 rounded-xl bg-white/10 font-bold text-xs">
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {ringingTask && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-3xl border border-amber-400/40 bg-slate-900 text-white p-7 text-center shadow-2xl animate-page-in">
            <div className="w-16 h-16 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center mx-auto mb-4 animate-bounce">
              <BellRing className="w-8 h-8" />
            </div>
            <div className="text-xs font-bold uppercase tracking-wider text-amber-400 mb-1">Reminder Alarm</div>
            <h3 className="text-2xl font-black mb-6">{ringingTask.title}</h3>
            <div className="flex flex-col gap-2">
              {ringingTask.id !== "test" && (
                <button
                  onClick={() => {
                    toggleTaskField(ringingTask, "completed");
                    setRingingTask(null);
                  }}
                  className="w-full py-3 rounded-xl bg-emerald-500 text-slate-950 font-extrabold text-sm"
                >
                  Mark Done ✓
                </button>
              )}
              <button onClick={() => setRingingTask(null)} className="w-full py-3 rounded-xl bg-white/10 hover:bg-white/20 font-bold text-sm">
                Dismiss
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-20 md:bottom-6 right-5 z-50 px-4 py-2.5 rounded-2xl bg-slate-950/90 text-white border border-white/15 shadow-2xl flex items-center gap-2 text-xs font-bold backdrop-blur-xl animate-page-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
