// 36 Curated Dark & Light Themes + Background Texture Helpers

export const THEME_CATEGORIES = [
  { id: "all", label: "All" },
  { id: "dark", label: "Dark" },
  { id: "light", label: "Light" },
  { id: "studio", label: "Minimal" },
  { id: "nature", label: "Nature" },
  { id: "neon", label: "Vibrant" },
];

export const THEMES = [
  // 22 Signature Dark Themes
  { id: "midnight", name: "Midnight Indigo", mode: "dark", category: "studio", bg: "from-[#070d1f] via-[#0f172a] to-[#172554]", orb1: "bg-blue-500/25", orb2: "bg-indigo-500/25", orb3: "bg-cyan-400/15", accent: "text-blue-400", btn: "from-blue-500 to-indigo-500", swatch: "from-slate-950 via-blue-800 to-indigo-500" },
  { id: "obsidian-gold", name: "Obsidian Gold", mode: "dark", category: "studio", bg: "from-[#09090b] via-[#12100c] to-[#1c160b]", orb1: "bg-amber-400/20", orb2: "bg-yellow-500/15", orb3: "bg-orange-500/10", accent: "text-amber-300", btn: "from-amber-400 to-yellow-500", swatch: "from-zinc-950 via-amber-700 to-yellow-400" },
  { id: "monolith", name: "Monolith Noir", mode: "dark", category: "studio", bg: "from-[#050507] via-[#0c0d10] to-[#14171c]", orb1: "bg-slate-300/12", orb2: "bg-cyan-400/12", orb3: "bg-zinc-400/10", accent: "text-slate-200", btn: "from-slate-200 to-cyan-400", swatch: "from-black via-zinc-800 to-slate-400" },
  { id: "cobalt-studio", name: "Cobalt Studio", mode: "dark", category: "studio", bg: "from-[#030917] via-[#081533] to-[#0f2354]", orb1: "bg-blue-500/25", orb2: "bg-sky-400/20", orb3: "bg-indigo-400/15", accent: "text-sky-300", btn: "from-sky-400 to-blue-600", swatch: "from-slate-950 via-blue-900 to-sky-400" },
  { id: "everest-night", name: "Everest Night", mode: "dark", category: "nature", bg: "from-[#06111c] via-[#0d2236] to-[#15354f]", orb1: "bg-teal-400/22", orb2: "bg-sky-400/20", orb3: "bg-emerald-300/12", accent: "text-teal-300", btn: "from-teal-400 to-sky-500", swatch: "from-slate-950 via-sky-900 to-teal-400" },
  { id: "himalayan-dusk", name: "Himalayan Dusk", mode: "dark", category: "nature", bg: "from-[#0b1021] via-[#171c36] to-[#271d3a]", orb1: "bg-rose-400/20", orb2: "bg-sky-400/20", orb3: "bg-indigo-400/20", accent: "text-sky-300", btn: "from-sky-400 to-rose-400", swatch: "from-slate-900 via-indigo-700 to-rose-400" },
  { id: "nordic-forest", name: "Nordic Pine", mode: "dark", category: "nature", bg: "from-[#04120e] via-[#09241c] to-[#113b2d]", orb1: "bg-emerald-400/22", orb2: "bg-lime-400/15", orb3: "bg-teal-400/15", accent: "text-emerald-300", btn: "from-emerald-400 to-lime-500", swatch: "from-emerald-950 via-teal-900 to-lime-400" },
  { id: "emerald", name: "Cyber Emerald", mode: "dark", category: "nature", bg: "from-[#031712] via-[#062c22] to-[#064e3b]", orb1: "bg-emerald-500/25", orb2: "bg-teal-400/20", orb3: "bg-lime-400/10", accent: "text-emerald-400", btn: "from-emerald-400 to-teal-500", swatch: "from-emerald-950 via-emerald-700 to-teal-400" },
  { id: "northern", name: "Northern Lights", mode: "dark", category: "nature", bg: "from-[#06171f] via-[#0d2833] to-[#134e4a]", orb1: "bg-emerald-400/25", orb2: "bg-indigo-500/20", orb3: "bg-cyan-400/15", accent: "text-teal-300", btn: "from-teal-400 to-emerald-500", swatch: "from-teal-950 via-emerald-600 to-indigo-400" },
  { id: "ocean", name: "Deep Ocean", mode: "dark", category: "nature", bg: "from-[#031222] via-[#082f49] to-[#0c4a6e]", orb1: "bg-cyan-400/25", orb2: "bg-sky-500/20", orb3: "bg-teal-400/15", accent: "text-cyan-400", btn: "from-cyan-400 to-sky-500", swatch: "from-sky-950 via-cyan-700 to-sky-400" },
  { id: "cyberpunk", name: "Cyberpunk Neon", mode: "dark", category: "neon", bg: "from-[#090418] via-[#16072b] to-[#081a2b]", orb1: "bg-fuchsia-500/25", orb2: "bg-cyan-400/25", orb3: "bg-pink-500/15", accent: "text-cyan-300", btn: "from-fuchsia-500 to-cyan-400", swatch: "from-fuchsia-900 via-purple-600 to-cyan-400" },
  { id: "tokyo", name: "Tokyo Night", mode: "dark", category: "neon", bg: "from-[#0f1120] via-[#1a1b2e] to-[#24283b]", orb1: "bg-pink-500/25", orb2: "bg-cyan-500/20", orb3: "bg-indigo-500/15", accent: "text-pink-400", btn: "from-pink-500 to-cyan-500", swatch: "from-slate-900 via-pink-600 to-cyan-400" },
  { id: "aurora", name: "Aurora Violet", mode: "dark", category: "neon", bg: "from-[#120724] via-[#1e1038] to-[#2e1065]", orb1: "bg-fuchsia-500/25", orb2: "bg-violet-500/25", orb3: "bg-emerald-400/15", accent: "text-violet-300", btn: "from-violet-500 to-fuchsia-500", swatch: "from-violet-950 via-purple-700 to-fuchsia-400" },
  { id: "crimson", name: "Crimson Ember", mode: "dark", category: "neon", bg: "from-[#19070d] via-[#2c0d18] to-[#4c0519]", orb1: "bg-rose-500/25", orb2: "bg-orange-500/20", orb3: "bg-red-500/15", accent: "text-rose-400", btn: "from-rose-500 to-orange-500", swatch: "from-rose-950 via-rose-700 to-orange-400" },
  { id: "volcanic-amber", name: "Volcanic Copper", mode: "dark", category: "neon", bg: "from-[#120c09] via-[#22140d] to-[#361e12]", orb1: "bg-orange-500/25", orb2: "bg-amber-500/20", orb3: "bg-red-500/12", accent: "text-orange-300", btn: "from-orange-400 to-amber-500", swatch: "from-stone-950 via-orange-800 to-amber-400" },
  { id: "sunset", name: "Sunset Gold", mode: "dark", category: "neon", bg: "from-[#1a0f05] via-[#2d1a08] to-[#451a03]", orb1: "bg-amber-500/25", orb2: "bg-orange-500/20", orb3: "bg-rose-500/15", accent: "text-amber-400", btn: "from-amber-400 to-orange-500", swatch: "from-amber-950 via-orange-700 to-amber-400" },
  { id: "sapphire", name: "Royal Sapphire", mode: "dark", category: "neon", bg: "from-[#040b24] via-[#0a1c4d] to-[#0f2f73]", orb1: "bg-blue-400/25", orb2: "bg-sky-500/20", orb3: "bg-violet-500/15", accent: "text-sky-300", btn: "from-sky-400 to-blue-600", swatch: "from-blue-950 via-blue-700 to-sky-400" },
  { id: "plum", name: "Velvet Plum", mode: "dark", category: "neon", bg: "from-[#17091b] via-[#2e1036] to-[#4a044e]", orb1: "bg-purple-500/25", orb2: "bg-pink-500/20", orb3: "bg-fuchsia-400/15", accent: "text-fuchsia-400", btn: "from-fuchsia-500 to-purple-500", swatch: "from-fuchsia-950 via-purple-700 to-pink-400" },
  { id: "rosewood", name: "Rosewood Dusk", mode: "dark", category: "studio", bg: "from-[#180c12] via-[#28131d] to-[#3a1a28]", orb1: "bg-rose-400/22", orb2: "bg-pink-400/15", orb3: "bg-amber-400/10", accent: "text-rose-300", btn: "from-rose-400 to-pink-500", swatch: "from-stone-950 via-rose-900 to-pink-400" },
  { id: "obsidian", name: "Obsidian Minimal", mode: "dark", category: "studio", bg: "from-[#070709] via-[#111114] to-[#18181b]", orb1: "bg-zinc-400/15", orb2: "bg-slate-400/15", orb3: "bg-white/5", accent: "text-zinc-200", btn: "from-zinc-200 to-slate-400", swatch: "from-zinc-950 via-zinc-800 to-zinc-500" },
  { id: "mocha", name: "Mocha Dusk", mode: "dark", category: "studio", bg: "from-[#16100d] via-[#261c17] to-[#3b2920]", orb1: "bg-orange-400/20", orb2: "bg-amber-600/20", orb3: "bg-stone-400/10", accent: "text-orange-300", btn: "from-amber-500 to-orange-500", swatch: "from-stone-950 via-amber-800 to-orange-400" },
  { id: "slate", name: "Arctic Slate", mode: "dark", category: "studio", bg: "from-[#0d1424] via-[#1e293b] to-[#334155]", orb1: "bg-sky-400/20", orb2: "bg-blue-400/20", orb3: "bg-slate-300/10", accent: "text-sky-300", btn: "from-sky-400 to-indigo-500", swatch: "from-slate-950 via-slate-700 to-sky-400" },

  // 14 Signature Light Themes
  { id: "cloud", name: "Cloud Minimal", mode: "light", category: "studio", bg: "from-slate-50 via-blue-50/70 to-indigo-50", orb1: "bg-blue-300/35", orb2: "bg-indigo-300/30", orb3: "bg-cyan-200/30", accent: "text-blue-600", btn: "from-blue-600 to-indigo-600", swatch: "from-white via-blue-100 to-indigo-300" },
  { id: "porcelain", name: "Porcelain Studio", mode: "light", category: "studio", bg: "from-[#fafaf8] via-[#f3f5f6] to-[#e9eef0]", orb1: "bg-teal-300/25", orb2: "bg-slate-300/30", orb3: "bg-emerald-200/20", accent: "text-teal-700", btn: "from-teal-600 to-emerald-600", swatch: "from-stone-50 via-slate-100 to-teal-300" },
  { id: "linen", name: "Warm Linen", mode: "light", category: "studio", bg: "from-[#fbf8f3] via-[#f6efe5] to-[#efe5d7]", orb1: "bg-amber-300/25", orb2: "bg-emerald-300/20", orb3: "bg-stone-300/25", accent: "text-emerald-800", btn: "from-emerald-700 to-teal-600", swatch: "from-amber-50 via-stone-200 to-emerald-300" },
  { id: "himalayan-snow", name: "Himalayan Snow", mode: "light", category: "nature", bg: "from-white via-sky-50/80 to-slate-100", orb1: "bg-sky-300/30", orb2: "bg-cyan-200/35", orb3: "bg-blue-200/25", accent: "text-sky-700", btn: "from-sky-600 to-cyan-600", swatch: "from-white via-sky-100 to-cyan-300" },
  { id: "glacier-ice", name: "Glacier Ice", mode: "light", category: "nature", bg: "from-sky-50 via-white to-indigo-100/70", orb1: "bg-cyan-300/35", orb2: "bg-blue-300/25", orb3: "bg-sky-200/30", accent: "text-blue-700", btn: "from-cyan-600 to-blue-600", swatch: "from-sky-50 via-cyan-100 to-blue-400" },
  { id: "sage-stone", name: "Sage Stone", mode: "light", category: "nature", bg: "from-[#f3f7f4] via-[#e8f0ea] to-[#dce7df]", orb1: "bg-emerald-300/30", orb2: "bg-teal-300/25", orb3: "bg-lime-200/25", accent: "text-emerald-800", btn: "from-emerald-600 to-teal-600", swatch: "from-stone-50 via-emerald-100 to-teal-300" },
  { id: "matcha", name: "Matcha Zen", mode: "light", category: "nature", bg: "from-stone-50 via-lime-50/60 to-emerald-50", orb1: "bg-lime-300/30", orb2: "bg-emerald-300/25", orb3: "bg-amber-200/25", accent: "text-emerald-700", btn: "from-emerald-600 to-lime-600", swatch: "from-stone-100 via-lime-200 to-emerald-300" },
  { id: "mint", name: "Mint Breeze", mode: "light", category: "nature", bg: "from-emerald-50 via-teal-50 to-cyan-50", orb1: "bg-emerald-300/35", orb2: "bg-teal-300/30", orb3: "bg-cyan-200/25", accent: "text-emerald-600", btn: "from-emerald-500 to-teal-500", swatch: "from-emerald-50 via-teal-200 to-cyan-300" },
  { id: "sunlit-peach", name: "Sunlit Peach", mode: "light", category: "neon", bg: "from-[#fff8f4] via-[#ffefe6] to-[#ffe4d6]", orb1: "bg-orange-300/30", orb2: "bg-rose-300/25", orb3: "bg-amber-200/30", accent: "text-orange-700", btn: "from-orange-500 to-rose-500", swatch: "from-orange-50 via-rose-200 to-amber-300" },
  { id: "butter-cream", name: "Butter Cream", mode: "light", category: "studio", bg: "from-[#fffdf7] via-[#fef7e6] to-[#fceecc]", orb1: "bg-amber-300/30", orb2: "bg-yellow-300/25", orb3: "bg-orange-200/25", accent: "text-amber-800", btn: "from-amber-600 to-orange-500", swatch: "from-yellow-50 via-amber-100 to-orange-300" },
  { id: "sakura", name: "Sakura Bloom", mode: "light", category: "neon", bg: "from-rose-50 via-pink-50 to-fuchsia-50", orb1: "bg-pink-300/35", orb2: "bg-rose-300/30", orb3: "bg-fuchsia-200/25", accent: "text-pink-600", btn: "from-pink-500 to-rose-500", swatch: "from-rose-50 via-pink-200 to-fuchsia-300" },
  { id: "sand", name: "Warm Sand", mode: "light", category: "nature", bg: "from-amber-50 via-orange-50/70 to-yellow-50", orb1: "bg-amber-300/35", orb2: "bg-orange-300/30", orb3: "bg-yellow-200/30", accent: "text-amber-700", btn: "from-amber-600 to-orange-500", swatch: "from-amber-50 via-orange-200 to-amber-300" },
  { id: "sky", name: "Sky Glass", mode: "light", category: "neon", bg: "from-sky-50 via-cyan-50 to-blue-100/70", orb1: "bg-sky-300/35", orb2: "bg-cyan-300/30", orb3: "bg-indigo-200/25", accent: "text-sky-600", btn: "from-sky-500 to-blue-600", swatch: "from-sky-50 via-cyan-200 to-blue-300" },
  { id: "lavender", name: "Lavender Mist", mode: "light", category: "neon", bg: "from-violet-50 via-purple-50 to-indigo-100/70", orb1: "bg-violet-300/35", orb2: "bg-purple-300/30", orb3: "bg-pink-200/25", accent: "text-violet-600", btn: "from-violet-600 to-purple-600", swatch: "from-violet-50 via-purple-200 to-indigo-300" },
];

export function getPatternStyle(pattern, isLight) {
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
