import React, { useId, useState } from "react";
import { resolvePoseKey } from "../utils/poseMatcher";

/**
 * Biomechanically articulated tapered limb segment with smooth rounded joints.
 * Optional `muscleColor` adds a subtle glowing highlight strip along the belly of the muscle.
 */
function Limb({
  x1,
  y1,
  x2,
  y2,
  w1 = 10,
  w2 = 7,
  color = "#f3c69f",
  jointColor,
  muscleGlow = false,
  muscleAnim = "",
  active = false,
  muscleColor = "#22d3ee",
}) {
  const ax = Number(x1);
  const ay = Number(y1);
  const bx = Number(x2);
  const by = Number(y2);
  const r1 = Number(w1) / 2;
  const r2 = Number(w2) / 2;
  const dx = bx - ax;
  const dy = by - ay;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const mx = (ax + bx) / 2;
  const my = (ay + by) / 2;
  const cpx1 = mx + nx * (r1 * 0.62 + r2 * 0.45);
  const cpy1 = my + ny * (r1 * 0.62 + r2 * 0.45);
  const cpx2 = mx - nx * (r1 * 0.56 + r2 * 0.42);
  const cpy2 = my - ny * (r1 * 0.56 + r2 * 0.42);

  const d = [
    `M ${(ax + nx * r1).toFixed(1)} ${(ay + ny * r1).toFixed(1)}`,
    `Q ${cpx1.toFixed(1)} ${cpy1.toFixed(1)} ${(bx + nx * r2).toFixed(1)} ${(by + ny * r2).toFixed(1)}`,
    `L ${(bx - nx * r2).toFixed(1)} ${(by - ny * r2).toFixed(1)}`,
    `Q ${cpx2.toFixed(1)} ${cpy2.toFixed(1)} ${(ax - nx * r1).toFixed(1)} ${(ay - ny * r1).toFixed(1)}`,
    "Z",
  ].join(" ");

  return (
    <g>
      <path d={d} fill={color} />
      <circle cx={ax} cy={ay} r={r1} fill={jointColor || color} />
      <circle cx={bx} cy={by} r={r2} fill={jointColor || color} />
      {muscleGlow && (
        <ellipse
          cx={mx}
          cy={my}
          rx={Math.max(2.6, len * 0.32)}
          ry={Math.max(2.2, (r1 + r2) * 0.42)}
          transform={`rotate(${(Math.atan2(dy, dx) * 180) / Math.PI} ${mx} ${my})`}
          fill={muscleColor}
          opacity={active ? undefined : 0.38}
          style={
            active
              ? {
                  animation: muscleAnim || "exMuscleGlow 2.2s ease-in-out infinite",
                  mixBlendMode: "screen",
                }
              : { mixBlendMode: "screen" }
          }
        />
      )}
    </g>
  );
}

// Low-profile athletic sneaker anchored cleanly at its sole
function Shoe({ x, y, flip = false, angle = 0 }) {
  return (
    <g transform={`translate(${x}, ${y}) rotate(${angle}) scale(${flip ? -1 : 1}, 1)`}>
      <path d="M -4.6 0.6 Q -4.8 -3.4 0.8 -3.2 L 6.2 -1.2 Q 8.2 -0.4 7.8 1.5 Z" fill="#06b6d4" />
      <path
        d="M -2.2 -1.6 Q 1.6 -2.6 4.6 -0.8"
        stroke="rgba(255,255,255,0.55)"
        strokeWidth="0.9"
        strokeLinecap="round"
        fill="none"
      />
      <rect x="-5" y="0.9" width="13.2" height="2.2" rx="1.1" fill="#f8fafc" />
    </g>
  );
}

// Visible horizon/floor reference line + soft dynamic ground shadow
function FloorStage({ cx = 60, y = 98, rx = 34, lineHalfW = 46, matGrad, shadowAnim, active, isLight }) {
  return (
    <g>
      <line
        x1={cx - lineHalfW}
        y1={y}
        x2={cx + lineHalfW}
        y2={y}
        stroke={isLight ? "rgba(15,23,42,0.22)" : "rgba(148,163,184,0.28)"}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <ellipse
        cx={cx}
        cy={y + 0.5}
        rx={rx}
        ry="4.8"
        fill={`url(#${matGrad})`}
        style={
          active && shadowAnim
            ? {
                transformOrigin: `${cx}px ${y + 0.5}px`,
                transformBox: "view-box",
                animation: shadowAnim,
              }
            : undefined
        }
      />
    </g>
  );
}

// Overhead horizontal pull-up bar with vertical uprights
function PullUpBar({ barY = 14, leftX = 20, rightX = 100, floorY = 98, isLight }) {
  const frameStroke = isLight ? "#475569" : "#94a3b8";
  const barStroke = isLight ? "#0f172a" : "#e2e8f0";
  return (
    <g>
      {/* Vertical uprights (subtle depth behind athlete) */}
      <line x1={leftX} y1={barY} x2={leftX} y2={floorY} stroke={frameStroke} strokeWidth="2.4" opacity="0.45" />
      <line x1={rightX} y1={barY} x2={rightX} y2={floorY} stroke={frameStroke} strokeWidth="2.4" opacity="0.45" />
      {/* Base feet */}
      <line x1={leftX - 5} y1={floorY} x2={leftX + 5} y2={floorY} stroke={frameStroke} strokeWidth="2.6" strokeLinecap="round" opacity="0.6" />
      <line x1={rightX - 5} y1={floorY} x2={rightX + 5} y2={floorY} stroke={frameStroke} strokeWidth="2.6" strokeLinecap="round" opacity="0.6" />
      {/* Overhead steel pull-up bar */}
      <line x1={leftX - 6} y1={barY} x2={rightX + 6} y2={barY} stroke={barStroke} strokeWidth="4.2" strokeLinecap="round" />
      <line x1={leftX - 4} y1={barY - 0.8} x2={rightX + 4} y2={barY - 0.8} stroke="rgba(34,211,238,0.65)" strokeWidth="1.2" strokeLinecap="round" />
    </g>
  );
}

// Low horizontal bar for Australian / Inverted rows
function LowBar({ barX = 46, barY = 48, floorY = 94, isLight }) {
  const frameStroke = isLight ? "#475569" : "#94a3b8";
  const barStroke = isLight ? "#0f172a" : "#e2e8f0";
  return (
    <g>
      <line x1={barX} y1={barY} x2={barX} y2={floorY} stroke={frameStroke} strokeWidth="2.8" opacity="0.55" />
      <line x1={barX - 9} y1={floorY} x2={barX + 9} y2={floorY} stroke={frameStroke} strokeWidth="3" strokeLinecap="round" opacity="0.7" />
      <circle cx={barX} cy={barY} r="4" fill={barStroke} stroke="rgba(34,211,238,0.8)" strokeWidth="1.4" />
    </g>
  );
}

// Vertical pole for Human Flag
function VerticalPole({ x = 22, topY = 8, bottomY = 98, isLight }) {
  const poleColor = isLight ? "#334155" : "#cbd5e1";
  return (
    <g>
      <line x1={x} y1={topY} x2={x} y2={bottomY} stroke={poleColor} strokeWidth="4.4" strokeLinecap="round" />
      <line x1={x - 1} y1={topY + 2} x2={x - 1} y2={bottomY - 2} stroke="rgba(34,211,238,0.55)" strokeWidth="1.1" />
      <rect x={x - 10} y={bottomY - 2} width="20" height="4" rx="2" fill={poleColor} opacity="0.75" />
    </g>
  );
}

// Vertical architectural wall on left or right side
function WallProp({ side = "left", floorY = 96, isLight }) {
  const x = side === "left" ? 6 : 100;
  const w = 14;
  const edgeX = side === "left" ? x + w : x;
  const fill = isLight ? "rgba(100,116,139,0.22)" : "rgba(148,163,184,0.16)";
  const edge = isLight ? "#334155" : "#cbd5e1";
  const hatch = isLight ? "rgba(51,65,85,0.24)" : "rgba(226,232,240,0.18)";
  return (
    <g>
      <rect x={x} y="6" width={w} height={floorY - 6} rx="2" fill={fill} />
      {[18, 30, 42, 54, 66, 78, 90].map((y) => (
        <line key={y} x1={x + 2} y1={y} x2={x + w - 2} y2={y - 7} stroke={hatch} strokeWidth="1.2" strokeLinecap="round" />
      ))}
      <line x1={edgeX} y1="6" x2={edgeX} y2={floorY} stroke={edge} strokeWidth="2.8" strokeLinecap="round" />
    </g>
  );
}

// Sturdy elevated box / bench prop
function BoxBench({ x = 14, y = 68, w = 26, h = 24, isLight }) {
  const fill = isLight ? "#475569" : "#334155";
  const top = isLight ? "#0f172a" : "#64748b";
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="3" fill={fill} stroke={isLight ? "#1e293b" : "#94a3b8"} strokeWidth="1.2" />
      <rect x={x - 1.5} y={y} width={w + 3} height="4.5" rx="2" fill={top} />
      <line x1={x + 3} y1={y + 1.5} x2={x + w - 3} y2={y + 1.5} stroke="rgba(34,211,238,0.55)" strokeWidth="1" strokeLinecap="round" />
    </g>
  );
}

// Dual parallel dip station bars
function ParallelBars({ y = 44, leftX = 34, rightX = 86, floorY = 98, isLight }) {
  const frameStroke = isLight ? "#475569" : "#94a3b8";
  const barStroke = isLight ? "#0f172a" : "#e2e8f0";
  return (
    <g>
      <line x1={leftX} y1={y} x2={leftX} y2={floorY} stroke={frameStroke} strokeWidth="2.8" opacity="0.65" />
      <line x1={rightX} y1={y} x2={rightX} y2={floorY} stroke={frameStroke} strokeWidth="2.8" opacity="0.65" />
      <line x1={leftX - 8} y1={floorY} x2={leftX + 8} y2={floorY} stroke={frameStroke} strokeWidth="3" strokeLinecap="round" opacity="0.7" />
      <line x1={rightX - 8} y1={floorY} x2={rightX + 8} y2={floorY} stroke={frameStroke} strokeWidth="3" strokeLinecap="round" opacity="0.7" />
      <line x1={leftX - 8} y1={y} x2={rightX + 8} y2={y} stroke={barStroke} strokeWidth="3.8" strokeLinecap="round" opacity="0.9" />
      <line x1={leftX - 4} y1={y - 0.8} x2={rightX + 4} y2={y - 0.8} stroke="rgba(34,211,238,0.55)" strokeWidth="1.2" strokeLinecap="round" />
    </g>
  );
}

// Low floor parallettes for L-Sit / V-Sit / Planche
function Parallettes({ y = 78, floorY = 92, x1 = 44, x2 = 76, isLight }) {
  const stroke = isLight ? "#334155" : "#cbd5e1";
  return (
    <g>
      <line x1={x1} y1={y} x2={x1} y2={floorY} stroke={stroke} strokeWidth="2.6" />
      <line x1={x2} y1={y} x2={x2} y2={floorY} stroke={stroke} strokeWidth="2.6" />
      <line x1={x1 - 5} y1={floorY} x2={x1 + 5} y2={floorY} stroke={stroke} strokeWidth="2.6" strokeLinecap="round" />
      <line x1={x2 - 5} y1={floorY} x2={x2 + 5} y2={floorY} stroke={stroke} strokeWidth="2.6" strokeLinecap="round" />
      <line x1={x1 - 6} y1={y} x2={x2 + 6} y2={y} stroke={isLight ? "#0f172a" : "#f1f5f9"} strokeWidth="3.4" strokeLinecap="round" />
      <line x1={x1 - 4} y1={y - 0.7} x2={x2 + 4} y2={y - 0.7} stroke="rgba(34,211,238,0.65)" strokeWidth="1" strokeLinecap="round" />
    </g>
  );
}

export default function ExerciseVisual({
  pose = "jumping_jacks",
  name = "",
  category = "",
  imageUrl = "",
  size = "md",
  active = false,
  floatIdle = false,
  frameless = false,
  isLight = false,
}) {
  const [imgErr, setImgErr] = useState(false);
  const rawId = useId().replace(/[:]/g, "");
  const shirtGrad = `shirt_${rawId}`;
  const skinGrad = `skin_${rawId}`;
  const matGrad = `mat_${rawId}`;
  const glowGrad = `glow_${rawId}`;

  const resolvedPose = resolvePoseKey(pose, name, category);

  const dims =
    size === "lg"
      ? "w-56 h-56 sm:w-64 sm:h-64"
      : size === "xs"
      ? "w-11 h-11 sm:w-14 sm:h-14"
      : size === "sm"
      ? "w-14 h-14"
      : "w-20 h-20";

  if (imageUrl && !imgErr) {
    return (
      <div
        className={`${dims} ${
          frameless ? "rounded-full" : "rounded-2xl"
        } overflow-hidden border ${
          isLight ? "border-slate-300 bg-slate-100" : "border-white/20 bg-black/30"
        } shrink-0 shadow-xl`}
      >
        <img
          src={imageUrl}
          alt={name || "Exercise"}
          onError={() => setImgErr(true)}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  const skin = `url(#${skinGrad})`;
  const skinFar = isLight ? "#c69260" : "#cf9462";
  const shirt = `url(#${shirtGrad})`;
  const shorts = "#1e293b";
  const shortsFar = "#0f172a";
  const hair = "#0f172a";
  const muscle = `url(#${glowGrad})`;

  const jStyle = (origin, anim) =>
    active
      ? {
          transformOrigin: origin,
          transformBox: "view-box",
          animation: anim,
        }
      : {
          transformOrigin: origin,
          transformBox: "view-box",
        };

  const muscleBadgeStyle = (anim) =>
    active
      ? {
          animation: anim,
          mixBlendMode: "screen",
        }
      : { opacity: 0.35, mixBlendMode: "screen" };

  // Side / 3-4 profile head with sculpted hair, ear, and cyan athletic headband
  const renderHead = (cx, cy, r = 8.4, profile = "front") => (
    <g>
      <circle cx={cx} cy={cy} r={r} fill={skin} />
      {profile === "side" && (
        <path
          d={`M ${cx + r * 0.72} ${cy - 1.2} Q ${cx + r * 1.15} ${cy + 1.2} ${cx + r * 0.68} ${cy + 3.2}`}
          fill={skin}
        />
      )}
      <path
        d={`M ${cx - r + 0.5} ${cy - 0.6} A ${r} ${r} 0 0 1 ${cx + r - 0.5} ${cy - 0.6} C ${cx + r * 0.45} ${cy - r * 0.44}, ${cx - r * 0.25} ${cy - r * 0.55}, ${cx - r + 0.5} ${cy - 0.6} Z`}
        fill={hair}
      />
      <path
        d={`M ${cx - r + 0.7} ${cy - 2.1} Q ${cx} ${cy - 4.2} ${cx + r - 0.7} ${cy - 2.1}`}
        stroke="#22d3ee"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />
      {profile === "side" && (
        <circle cx={cx - r * 0.1} cy={cy + 0.9} r="1.4" fill={skinFar} />
      )}
    </g>
  );

  const renderFigure = () => {
    switch (resolvedPose) {
      // ================================================================
      // 1. FLOOR PRESSING / HORIZONTAL
      // ================================================================
      case "pushups":
        return (
          <g>
            <FloorStage cx={62} y={90} rx={46} lineHalfW={52} matGrad={matGrad} shadowAnim="rigPushShadow 2.2s ease-in-out infinite" active={active} isLight={isLight} />
            <g style={jStyle("18px 86px", "rigPushBody 2.2s infinite")}>
              <Limb x1={42} y1={68} x2={20} y2={85} w1={9.6} w2={6} color={shortsFar} />
              <g style={jStyle("80px 52px", "rigPushUpperArm 2.2s infinite")}>
                <Limb x1={80} y1={52} x2={82} y2={69} w1={7.4} w2={5.8} color={skinFar} />
                <g style={jStyle("82px 69px", "rigPushForearm 2.2s infinite")}>
                  <Limb x1={82} y1={69} x2={84} y2={86} w1={5.8} w2={4.8} color={skinFar} />
                </g>
              </g>
              <path d="M 86 46 C 89 51, 86 58, 79 60 L 42 69 C 35 70, 32 64, 34 58 L 76 45 C 80 44, 83 44, 86 46 Z" fill={shirt} />
              <ellipse cx="74" cy="54" rx="7.5" ry="4.2" transform="rotate(-14 74 54)" fill={muscle} style={muscleBadgeStyle("exMuscleGlow 2.2s ease-in-out infinite")} />
              <path d="M 46 57 L 31 61 C 28 63, 28 69, 32 71 L 47 69 Z" fill={shorts} />
              <Limb x1={38} y1={67} x2={28} y2={76} w1={10.2} w2={8} color={shorts} />
              <Limb x1={28} y1={76} x2={18} y2={86} w1={7.8} w2={5.6} color={skin} />
              <Shoe x={17} y={86.5} flip angle={-10} />
              <Limb x1={82} y1={48} x2={91} y2={41} w1={6.6} w2={5.8} color={skin} />
              {renderHead(94, 39, 8.2, "side")}
              <g style={jStyle("78px 54px", "rigPushUpperArm 2.2s infinite")}>
                <Limb x1={78} y1={54} x2={76} y2={70} w1={8.6} w2={6.4} color={skin} muscleGlow muscleColor="#38bdf8" active={active} />
                <g style={jStyle("76px 70px", "rigPushForearm 2.2s infinite")}>
                  <Limb x1={76} y1={70} x2={79} y2={86.5} w1={6.4} w2={5} color={skin} />
                  <ellipse cx="81" cy="88" rx="4.6" ry="2.2" fill={skin} />
                </g>
              </g>
            </g>
          </g>
        );

      case "incline_pushup":
        return (
          <g>
            <FloorStage cx={56} y={94} rx={44} lineHalfW={50} matGrad={matGrad} shadowAnim="rigPushShadow 2.2s ease-in-out infinite" active={active} isLight={isLight} />
            <BoxBench x={76} y={62} w={28} h={32} isLight={isLight} />
            <g style={jStyle("18px 90px", "rigWallPushBody 2.2s ease-in-out infinite")}>
              <Limb x1={44} y1={66} x2={18} y2={90} w1={9.8} w2={5.8} color={shorts} />
              <Shoe x={17} y={90.5} flip angle={-20} />
              <path d="M 78 36 C 82 41, 79 48, 72 52 L 42 68 C 36 70, 32 64, 34 58 L 69 36 C 72 34, 75 34, 78 36 Z" fill={shirt} />
              <ellipse cx="64" cy="48" rx="7" ry="3.8" transform="rotate(-30 64 48)" fill={muscle} style={muscleBadgeStyle("exMuscleGlow 2.2s ease-in-out infinite")} />
              <path d="M 46 58 L 32 63 L 34 72 L 48 68 Z" fill={shorts} />
              <Limb x1={74} y1={43} x2={84} y2={62} w1={8.2} w2={5.4} color={skin} muscleGlow muscleColor="#38bdf8" active={active} />
              <ellipse cx="85" cy="62" rx="4.2" ry="2.2" fill={skin} />
              {renderHead(84, 30, 8, "side")}
            </g>
          </g>
        );

      case "decline_pushup":
        return (
          <g>
            <FloorStage cx={62} y={94} rx={44} lineHalfW={50} matGrad={matGrad} shadowAnim="rigPushShadow 2.2s ease-in-out infinite" active={active} isLight={isLight} />
            <BoxBench x={10} y={66} w={26} h={28} isLight={isLight} />
            <g style={jStyle("26px 64px", "rigPushBody 2.2s ease-in-out infinite")}>
              <Limb x1={50} y1={62} x2={24} y2={63} w1={9.8} w2={5.8} color={shorts} />
              <Shoe x={22} y={63} flip angle={4} />
              <path d="M 88 58 C 90 63, 86 69, 80 70 L 46 66 C 40 65, 39 59, 43 54 L 81 55 C 85 55, 87 56, 88 58 Z" fill={shirt} />
              <ellipse cx="74" cy="62" rx="7" ry="3.8" fill={muscle} style={muscleBadgeStyle("exMuscleGlow 2.2s ease-in-out infinite")} />
              <Limb x1={82} y1={64} x2={82} y2={78} w1={8.2} w2={6} color={skin} muscleGlow muscleColor="#38bdf8" active={active} />
              <Limb x1={82} y1={78} x2={84} y2={91} w1={6} w2={4.8} color={skin} />
              <ellipse cx="86" cy="92" rx="4.6" ry="2.2" fill={skin} />
              {renderHead(96, 54, 8, "side")}
            </g>
          </g>
        );

      case "pike_pushup":
        return (
          <g>
            <FloorStage cx={60} y={94} rx={44} lineHalfW={50} matGrad={matGrad} active={active} isLight={isLight} />
            {/* Legs forming back half of inverted V */}
            <Limb x1={48} y1={34} x2={22} y2={90} w1={10.8} w2={6} color={shorts} />
            <Shoe x={20} y={90.5} flip angle={-14} />
            <g style={jStyle("84px 90px", "rigPikePress 2.2s ease-in-out infinite")}>
              <path d="M 52 32 C 56 30, 62 34, 62 39 L 80 62 C 80 67, 72 71, 67 66 L 46 42 C 44 38, 47 34, 52 32 Z" fill={shirt} />
              <ellipse cx="64" cy="52" rx="7" ry="4" transform="rotate(52 64 52)" fill={muscle} style={muscleBadgeStyle("exMuscleGlow 2.2s ease-in-out infinite")} />
              <Limb x1={76} y1={63} x2={84} y2={90} w1={8} w2={5.2} color={skin} muscleGlow muscleColor="#38bdf8" active={active} />
              <ellipse cx="86" cy="91.5" rx="4.6" ry="2.2" fill={skin} />
              {renderHead(84, 70, 7.6, "side")}
            </g>
          </g>
        );

      // ================================================================
      // 2. HANGING / BAR / RINGS
      // ================================================================
      case "pullup":
        return (
          <g>
            <FloorStage cx={60} y={98} rx={36} lineHalfW={48} matGrad={matGrad} active={active} isLight={isLight} />
            <PullUpBar barY={14} leftX={20} rightX={100} floorY={98} isLight={isLight} />
            <g style={jStyle("60px 14px", "rigPullBody 2.2s ease-in-out infinite")}>
              {/* Arms gripping bar overhead */}
              <Limb x1={43} y1={14} x2={47} y2={38} w1={6.8} w2={8} color={skin} muscleGlow muscleColor="#22d3ee" active={active} />
              <Limb x1={77} y1={14} x2={73} y2={38} w1={6.8} w2={8} color={skin} muscleGlow muscleColor="#22d3ee" active={active} />
              {/* Hands wrapped over bar */}
              <circle cx="43" cy="14" r="3.4" fill={skin} />
              <circle cx="77" cy="14" r="3.4" fill={skin} />
              {/* Torso */}
              <path d="M 46 36 C 50 32, 70 32, 74 36 C 77 40, 75 48, 72 56 L 69 66 C 67 69, 53 69, 51 66 L 48 56 C 45 48, 43 40, 46 36 Z" fill={shirt} />
              <ellipse cx="60" cy="48" rx="9" ry="6" fill={muscle} style={muscleBadgeStyle("exMuscleGlow 2.2s ease-in-out infinite")} />
              <path d="M 49 62 L 71 62 L 69 74 L 51 74 Z" fill={shorts} />
              <Limb x1={54} y1={72} x2={52} y2={90} w1={9.4} w2={6.2} color={skin} />
              <Limb x1={66} y1={72} x2={68} y2={90} w1={9.4} w2={6.2} color={skin} />
              <Shoe x={50} y={91} flip />
              <Shoe x={70} y={91} />
              {renderHead(60, 26, 7.8, "front")}
            </g>
          </g>
        );

      case "dead_hang":
        return (
          <g>
            <FloorStage cx={60} y={98} rx={34} lineHalfW={48} matGrad={matGrad} active={active} isLight={isLight} />
            <PullUpBar barY={12} leftX={20} rightX={100} floorY={98} isLight={isLight} />
            <g style={jStyle("60px 12px", "rigHangBreath 2.8s ease-in-out infinite")}>
              <Limb x1={46} y1={12} x2={49} y2={38} w1={6.4} w2={7.8} color={skin} muscleGlow muscleColor="#38bdf8" active={active} />
              <Limb x1={74} y1={12} x2={71} y2={38} w1={6.4} w2={7.8} color={skin} muscleGlow muscleColor="#38bdf8" active={active} />
              <circle cx="46" cy="12" r="3.4" fill={skin} />
              <circle cx="74" cy="12" r="3.4" fill={skin} />
              <path d="M 47 36 C 51 32, 69 32, 73 36 L 70 64 L 50 64 Z" fill={shirt} />
              <path d="M 50 61 L 70 61 L 68 72 L 52 72 Z" fill={shorts} />
              <Limb x1={55} y1={70} x2={54} y2={92} w1={9} w2={6} color={skin} />
              <Limb x1={65} y1={70} x2={66} y2={92} w1={9} w2={6} color={skin} />
              <Shoe x={52} y={93} flip />
              <Shoe x={68} y={93} />
              {renderHead(60, 29, 7.8, "front")}
            </g>
          </g>
        );

      case "hanging_leg_raise":
        return (
          <g>
            <FloorStage cx={60} y={98} rx={36} lineHalfW={48} matGrad={matGrad} active={active} isLight={isLight} />
            <PullUpBar barY={12} leftX={20} rightX={100} floorY={98} isLight={isLight} />
            <Limb x1={54} y1={12} x2={52} y2={36} w1={6.6} w2={7.8} color={skin} />
            <circle cx="54" cy="12" r="3.4" fill={skin} />
            <path d="M 45 34 L 58 34 L 56 62 L 43 60 Z" fill={shirt} />
            <ellipse cx="50" cy="52" rx="4.5" ry="7" fill={muscle} style={muscleBadgeStyle("exMuscleGlow 2.1s ease-in-out infinite")} />
            <path d="M 43 58 L 57 59 L 56 69 L 42 68 Z" fill={shorts} />
            {renderHead(57, 27, 7.5, "side")}
            <g style={jStyle("50px 64px", "rigHangLegRaise 2.1s ease-in-out infinite")}>
              <Limb x1={50} y1={64} x2={52} y2={90} w1={9.8} w2={6} color={skin} muscleGlow muscleColor="#22d3ee" active={active} />
              <Shoe x={55} y={91} />
            </g>
          </g>
        );

      case "front_lever":
        return (
          <g>
            <FloorStage cx={60} y={96} rx={42} lineHalfW={50} matGrad={matGrad} active={active} isLight={isLight} />
            <PullUpBar barY={16} leftX={18} rightX={102} floorY={96} isLight={isLight} />
            {/* Straight arms locked onto bar */}
            <Limb x1={48} y1={16} x2={44} y2={52} w1={6.4} w2={7.8} color={skin} muscleGlow muscleColor="#38bdf8" active={active} />
            <circle cx="48" cy="16" r="3.4" fill={skin} />
            <g style={jStyle("44px 52px", "rigLeverHold 2.6s ease-in-out infinite")}>
              {/* Horizontal body suspended parallel to floor */}
              <path d="M 38 48 L 68 48 C 72 50, 72 57, 68 59 L 38 58 Z" fill={shirt} />
              <ellipse cx="54" cy="53" rx="10" ry="3.8" fill={muscle} style={muscleBadgeStyle("exMuscleGlow 2.6s ease-in-out infinite")} />
              <path d="M 65 48 L 78 48 L 78 59 L 65 59 Z" fill={shorts} />
              <Limb x1={76} y1={53} x2={104} y2={53} w1={9.4} w2={5.6} color={skin} />
              <Shoe x={106} y={53} angle={-10} />
              {renderHead(30, 52, 7.6, "side")}
            </g>
          </g>
        );

      case "muscle_up":
        return (
          <g>
            <FloorStage cx={60} y={98} rx={36} lineHalfW={48} matGrad={matGrad} active={active} isLight={isLight} />
            <PullUpBar barY={44} leftX={20} rightX={100} floorY={98} isLight={isLight} />
            <g style={jStyle("60px 44px", "rigMuscleUpBody 2.2s ease-in-out infinite")}>
              <Limb x1={44} y1={44} x2={46} y2={56} w1={6.6} w2={7.8} color={skin} muscleGlow muscleColor="#22d3ee" active={active} />
              <Limb x1={76} y1={44} x2={74} y2={56} w1={6.6} w2={7.8} color={skin} muscleGlow muscleColor="#22d3ee" active={active} />
              <circle cx="44" cy="44" r="3.4" fill={skin} />
              <circle cx="76" cy="44" r="3.4" fill={skin} />
              <path d="M 47 34 C 52 30, 68 30, 73 34 L 70 62 L 50 62 Z" fill={shirt} />
              <ellipse cx="60" cy="46" rx="8.5" ry="6" fill={muscle} style={muscleBadgeStyle("exMuscleGlow 2.2s ease-in-out infinite")} />
              <path d="M 50 58 L 70 58 L 68 69 L 52 69 Z" fill={shorts} />
              <Limb x1={55} y1={67} x2={54} y2={88} w1={9} w2={5.8} color={skin} />
              <Limb x1={65} y1={67} x2={66} y2={88} w1={9} w2={5.8} color={skin} />
              <Shoe x={52} y={89} flip />
              <Shoe x={68} y={89} />
              {renderHead(60, 23, 7.8, "front")}
            </g>
          </g>
        );

      case "inverted_row":
        return (
          <g>
            <FloorStage cx={60} y={94} rx={44} lineHalfW={50} matGrad={matGrad} active={active} isLight={isLight} />
            <LowBar barX={44} barY={46} floorY={94} isLight={isLight} />
            <g style={jStyle("98px 90px", "rigRowBody 2.2s ease-in-out infinite")}>
              <Limb x1={44} y1={46} x2={44} y2={62} w1={6.4} w2={7.6} color={skin} muscleGlow muscleColor="#38bdf8" active={active} />
              <circle cx="44" cy="46" r="3.4" fill={skin} />
              <path d="M 38 60 L 66 72 C 69 75, 67 82, 62 82 L 34 71 C 31 68, 33 61, 38 60 Z" fill={shirt} />
              <ellipse cx="50" cy="70" rx="8" ry="3.8" transform="rotate(22 50 70)" fill={muscle} style={muscleBadgeStyle("exMuscleGlow 2.2s ease-in-out infinite")} />
              <path d="M 60 71 L 72 76 L 70 85 L 58 81 Z" fill={shorts} />
              <Limb x1={69} y1={80} x2={98} y2={90} w1={9.4} w2={5.6} color={skin} />
              <Shoe x={100} y={90} angle={18} />
              {renderHead(28, 60, 7.6, "side")}
            </g>
          </g>
        );

      case "human_flag":
        return (
          <g>
            <FloorStage cx={60} y={98} rx={40} lineHalfW={50} matGrad={matGrad} active={active} isLight={isLight} />
            <VerticalPole x={22} topY={8} bottomY={98} isLight={isLight} />
            <g style={jStyle("22px 46px", "rigFlagHold 2.8s ease-in-out infinite")}>
              {/* Top pulling arm + bottom pushing arm */}
              <Limb x1={22} y1={28} x2={46} y2={42} w1={6.2} w2={7.6} color={skin} muscleGlow muscleColor="#22d3ee" active={active} />
              <Limb x1={22} y1={62} x2={46} y2={52} w1={6.2} w2={7.6} color={skin} muscleGlow muscleColor="#38bdf8" active={active} />
              <circle cx="22" cy="28" r="3.2" fill={skin} />
              <circle cx="22" cy="62" r="3.2" fill={skin} />
              {/* Horizontal body sideways */}
              <path d="M 45 40 L 73 41 L 73 53 L 45 53 Z" fill={shirt} />
              <ellipse cx="59" cy="47" rx="9" ry="4" fill={muscle} style={muscleBadgeStyle("exMuscleGlow 2.8s ease-in-out infinite")} />
              <path d="M 70 41 L 82 41 L 82 53 L 70 53 Z" fill={shorts} />
              <Limb x1={80} y1={47} x2={106} y2={46} w1={9.4} w2={5.8} color={skin} />
              <Shoe x={108} y={46} />
              {renderHead(39, 34, 7.2, "front")}
            </g>
          </g>
        );

      // ================================================================
      // 3. WALL EXERCISES
      // ================================================================
      case "wall_pushup":
        return (
          <g>
            <FloorStage cx={56} y={96} rx={38} lineHalfW={48} matGrad={matGrad} active={active} isLight={isLight} />
            <WallProp side="right" floorY={96} isLight={isLight} />
            <g style={jStyle("44px 92px", "rigWallPushBody 2.2s ease-in-out infinite")}>
              <Limb x1={58} y1={58} x2={44} y2={92} w1={9.8} w2={5.8} color={shorts} />
              <Shoe x={45} y={93} />
              <path d="M 60 28 L 72 31 L 64 60 L 52 58 Z" fill={shirt} />
              <Limb x1={68} y1={35} x2={98} y2={38} w1={7.8} w2={5.4} color={skin} muscleGlow muscleColor="#38bdf8" active={active} />
              <circle cx="99" cy="38" r="2.8" fill={skin} />
              {renderHead(66, 20, 7.8, "side")}
            </g>
          </g>
        );

      case "wall_sit":
        return (
          <g>
            <FloorStage cx={58} y={96} rx={38} lineHalfW={48} matGrad={matGrad} active={active} isLight={isLight} />
            <WallProp side="left" floorY={96} isLight={isLight} />
            <g style={jStyle("28px 66px", "rigWallSitBreath 2.4s ease-in-out infinite")}>
              <path d="M 22 36 C 24 31, 34 31, 36 36 L 36 62 L 22 62 Z" fill={shirt} />
              <path d="M 22 58 L 38 58 L 38 69 L 22 69 Z" fill={shorts} />
              {/* Horizontal thighs at 90° */}
              <Limb x1={32} y1={63} x2={64} y2={63} w1={11.4} w2={8.6} color={shorts} muscleGlow muscleColor="#22d3ee" active={active} />
              {/* Vertical shins planted on floor */}
              <Limb x1={64} y1={63} x2={64} y2={92} w1={8.4} w2={5.8} color={skin} />
              <Shoe x={68} y={93} />
              <Limb x1={34} y1={41} x2={52} y2={58} w1={7.2} w2={5.2} color={skin} />
              {renderHead(30, 26, 8, "side")}
            </g>
          </g>
        );

      case "wall_plank":
        return (
          <g>
            <FloorStage cx={60} y={94} rx={42} lineHalfW={50} matGrad={matGrad} active={active} isLight={isLight} />
            <WallProp side="left" floorY={94} isLight={isLight} />
            <g style={jStyle("86px 90px", "rigPlankBreath 2.6s ease-in-out infinite")}>
              <Limb x1={48} y1={52} x2={22} y2={38} w1={9.8} w2={5.8} color={shorts} />
              <Shoe x={20} y={37} flip angle={45} />
              <path d="M 48 46 L 76 62 C 79 66, 74 74, 69 72 L 42 56 Z" fill={shirt} />
              <ellipse cx="59" cy="60" rx="10" ry="3.8" transform="rotate(30 59 60)" fill={muscle} style={muscleBadgeStyle("exMuscleGlow 2.6s ease-in-out infinite")} />
              <Limb x1={74} y1={68} x2={86} y2={90} w1={8} w2={5.4} color={skin} muscleGlow muscleColor="#38bdf8" active={active} />
              <ellipse cx="87" cy="91.5" rx="4.4" ry="2.2" fill={skin} />
              {renderHead(79, 55, 7.6, "side")}
            </g>
          </g>
        );

      case "handstand":
        return (
          <g>
            <FloorStage cx={62} y={96} rx={36} lineHalfW={48} matGrad={matGrad} active={active} isLight={isLight} />
            <WallProp side="right" floorY={96} isLight={isLight} />
            <g style={jStyle("76px 92px", "rigHandstandPress 2.4s ease-in-out infinite")}>
              {/* Hands planted near wall */}
              <Limb x1={72} y1={66} x2={72} y2={92} w1={7.8} w2={5.6} color={skin} muscleGlow muscleColor="#38bdf8" active={active} />
              <ellipse cx="74" cy="93.5" rx="4.8" ry="2.2" fill={skin} />
              {/* Inverted torso */}
              <path d="M 64 42 L 80 42 L 78 68 L 66 68 Z" fill={shirt} />
              <ellipse cx="72" cy="56" rx="6" ry="8" fill={muscle} style={muscleBadgeStyle("exMuscleGlow 2.4s ease-in-out infinite")} />
              <path d="M 64 34 L 80 34 L 80 45 L 64 45 Z" fill={shorts} />
              {/* Legs stacked vertically pointing up */}
              <Limb x1={72} y1={36} x2={72} y2={12} w1={10.2} w2={6} color={skin} />
              <Shoe x={72} y={10} angle={-90} />
              {renderHead(66, 76, 7.4, "side")}
            </g>
          </g>
        );

      case "wall_angels":
        return (
          <g>
            <FloorStage cx={60} y={98} rx={30} lineHalfW={44} matGrad={matGrad} active={active} isLight={isLight} />
            <WallProp side="left" floorY={98} isLight={isLight} />
            <Limb x1={53} y1={64} x2={51} y2={94} w1={10.6} w2={6} color={shorts} />
            <Limb x1={67} y1={64} x2={69} y2={94} w1={10.6} w2={6} color={shorts} />
            <Shoe x={49} y={95} flip />
            <Shoe x={71} y={95} />
            <g style={jStyle("47px 36px", "rigWallAngelArmL 2.8s ease-in-out infinite")}>
              <Limb x1={47} y1={36} x2={34} y2={52} w1={7.8} w2={5.6} color={skin} />
              <Limb x1={34} y1={52} x2={29} y2={38} w1={5.6} w2={4.6} color={skin} />
            </g>
            <g style={jStyle("73px 36px", "rigWallAngelArmR 2.8s ease-in-out infinite")}>
              <Limb x1={73} y1={36} x2={86} y2={52} w1={7.8} w2={5.6} color={skin} />
              <Limb x1={86} y1={52} x2={91} y2={38} w1={5.6} w2={4.6} color={skin} />
            </g>
            <path d="M 47 32 C 51 28, 69 28, 73 32 L 70 62 L 50 62 Z" fill={shirt} />
            <path d="M 50 58 L 70 58 L 69 69 L 51 69 Z" fill={shorts} />
            {renderHead(60, 20, 8.6, "front")}
          </g>
        );

      // ================================================================
      // 4. LOWER BODY / SQUAT & LUNGE
      // ================================================================
      case "squats":
        return (
          <g>
            <FloorStage cx={60} y={96} rx={32} lineHalfW={46} matGrad={matGrad} shadowAnim="rigSquatShadow 2.4s ease-in-out infinite" active={active} isLight={isLight} />
            <g>
              <g style={jStyle("56px 62px", "rigSquatHip 2.4s infinite")}>
                <g style={jStyle("54px 61px", "rigSquatThigh 2.4s infinite")}>
                  <Limb x1={54} y1={61} x2={56} y2={78} w1={10.8} w2={8.2} color={shortsFar} />
                  <g style={jStyle("56px 78px", "rigSquatShin 2.4s infinite")}>
                    <Limb x1={56} y1={78} x2={58} y2={93} w1={7.8} w2={5.6} color={skinFar} />
                  </g>
                </g>
                <g style={jStyle("52px 60px", "rigSquatTorso 2.4s infinite")}>
                  <g style={jStyle("56px 38px", "rigSquatArm 2.4s infinite")}>
                    <Limb x1={56} y1={38} x2={56} y2={52} w1={7.2} w2={5.6} color={skinFar} />
                    <g style={jStyle("56px 52px", "rigSquatForearm 2.4s infinite")}>
                      <Limb x1={56} y1={52} x2={56} y2={64} w1={5.4} w2={4.4} color={skinFar} />
                    </g>
                  </g>
                  <path d="M 48 29 C 56 27, 63 31, 62 39 L 58 61 C 56 65, 44 64, 43 59 L 45 35 C 46 31, 47 30, 48 29 Z" fill={shirt} />
                  <path d="M 43 56 C 45 54, 57 56, 59 60 L 58 69 C 54 71, 43 70, 41 65 Z" fill={shorts} />
                  <g style={jStyle("53px 38px", "rigSquatArm 2.4s infinite")}>
                    <Limb x1={53} y1={38} x2={53} y2={52} w1={8} w2={6} color={skin} />
                    <g style={jStyle("53px 52px", "rigSquatForearm 2.4s infinite")}>
                      <Limb x1={53} y1={52} x2={53} y2={65} w1={5.8} w2={4.6} color={skin} />
                    </g>
                  </g>
                  <rect x="50" y="22.5" width="6.2" height="6.8" rx="3" fill={skin} />
                  {renderHead(55, 19, 8.6, "side")}
                </g>
                <g style={jStyle("51px 62px", "rigSquatThigh 2.4s infinite")}>
                  <Limb x1={51} y1={62} x2={53} y2={79} w1={11.8} w2={8.8} color={shorts} muscleGlow muscleColor="#22d3ee" active={active} />
                  <g style={jStyle("53px 79px", "rigSquatShin 2.4s infinite")}>
                    <Limb x1={53} y1={79} x2={56} y2={93} w1={8.4} w2={6} color={skin} />
                  </g>
                </g>
              </g>
              <Shoe x={61} y={93.5} />
              <Shoe x={58} y={93.8} />
            </g>
          </g>
        );

      case "pistol_squat":
        return (
          <g>
            <FloorStage cx={58} y={96} rx={34} lineHalfW={48} matGrad={matGrad} shadowAnim="rigSquatShadow 2.4s ease-in-out infinite" active={active} isLight={isLight} />
            <g style={jStyle("50px 64px", "rigSquatHip 2.4s infinite")}>
              {/* Extended free leg pointing straight forward */}
              <Limb x1={50} y1={64} x2={88} y2={66} w1={10.2} w2={6} color={skin} muscleGlow muscleColor="#34d399" active={active} />
              <Shoe x={91} y={66} angle={-12} />
              {/* Torso + arms forward for counterbalance */}
              <path d="M 42 32 C 50 30, 56 34, 56 42 L 54 64 L 40 62 Z" fill={shirt} />
              <path d="M 40 58 L 55 58 L 54 69 L 39 68 Z" fill={shorts} />
              <Limb x1={52} y1={40} x2={78} y2={42} w1={7.4} w2={5.2} color={skin} />
              {renderHead(49, 22, 8.2, "side")}
              {/* Supporting bent leg */}
              <Limb x1={47} y1={64} x2={56} y2={79} w1={11.4} w2={8.2} color={shorts} muscleGlow muscleColor="#22d3ee" active={active} />
              <Limb x1={56} y1={79} x2={49} y2={93} w1={8} w2={5.8} color={skin} />
            </g>
            <Shoe x={51} y={93.5} />
          </g>
        );

      case "lunges":
        return (
          <g>
            <FloorStage cx={60} y={96} rx={38} lineHalfW={48} matGrad={matGrad} shadowAnim="rigLungeShadow 2.3s ease-in-out infinite" active={active} isLight={isLight} />
            <g style={jStyle("60px 62px", "rigLungeHip 2.3s infinite")}>
              <g style={jStyle("53px 61px", "rigLungeBackThigh 2.3s infinite")}>
                <Limb x1={53} y1={61} x2={38} y2={78} w1={10.5} w2={7.8} color={shortsFar} />
                <g style={jStyle("38px 78px", "rigLungeBackShin 2.3s infinite")}>
                  <Limb x1={38} y1={78} x2={26} y2={92} w1={7.8} w2={5.4} color={skinFar} />
                  <Shoe x={24} y={93} flip angle={-14} />
                </g>
              </g>
              <path d="M 50 30 C 58 28, 65 31, 66 37 L 64 60 C 62 64, 51 64, 49 59 L 47 37 C 47 33, 48 31, 50 30 Z" fill={shirt} />
              <path d="M 48 56 L 65 56 C 67 59, 66 67, 63 69 L 48 68 C 46 66, 46 59, 48 56 Z" fill={shorts} />
              <g style={jStyle("60px 62px", "rigLungeFrontThigh 2.3s infinite")}>
                <Limb x1={60} y1={62} x2={79} y2={74} w1={11.8} w2={8.6} color={shorts} muscleGlow muscleColor="#22d3ee" active={active} />
                <g style={jStyle("79px 74px", "rigLungeFrontShin 2.3s infinite")}>
                  <Limb x1={79} y1={74} x2={82} y2={92} w1={8.4} w2={6} color={skin} />
                  <Shoe x={85} y={93} />
                </g>
              </g>
              <Limb x1={50} y1={38} x2={38} y2={53} w1={7.2} w2={5.2} color={skinFar} />
              <Limb x1={63} y1={38} x2={76} y2={51} w1={7.8} w2={5.6} color={skin} />
              <rect x="54" y="23" width="6.2" height="6.8" rx="3" fill={skin} />
              {renderHead(57, 19, 8.4, "side")}
            </g>
          </g>
        );

      case "bulgarian_split_squat":
        return (
          <g>
            <FloorStage cx={60} y={96} rx={42} lineHalfW={50} matGrad={matGrad} shadowAnim="rigLungeShadow 2.3s ease-in-out infinite" active={active} isLight={isLight} />
            <BoxBench x={10} y={66} w={26} h={30} isLight={isLight} />
            <g style={jStyle("60px 60px", "rigLungeHip 2.3s infinite")}>
              {/* Back leg resting on elevated box */}
              <Limb x1={56} y1={60} x2={36} y2={74} w1={10.2} w2={7.4} color={shortsFar} />
              <Limb x1={36} y1={74} x2={24} y2={65} w1={7.4} w2={5.4} color={skinFar} />
              <Shoe x={22} y={64} flip angle={16} />
              {/* Upright torso */}
              <path d="M 52 28 L 66 28 L 65 60 L 51 60 Z" fill={shirt} />
              <path d="M 51 56 L 66 56 L 65 67 L 50 67 Z" fill={shorts} />
              {/* Front working leg */}
              <Limb x1={60} y1={62} x2={78} y2={75} w1={11.8} w2={8.4} color={shorts} muscleGlow muscleColor="#22d3ee" active={active} />
              <Limb x1={78} y1={75} x2={80} y2={92} w1={8.2} w2={5.8} color={skin} />
              <Shoe x={83} y={93} />
              <Limb x1={60} y1={37} x2={68} y2={54} w1={7.4} w2={5.2} color={skin} />
              {renderHead(59, 19, 8.2, "side")}
            </g>
          </g>
        );

      case "calf_raise":
        return (
          <g>
            <FloorStage cx={60} y={98} rx={26} lineHalfW={42} matGrad={matGrad} active={active} isLight={isLight} />
            <g style={jStyle("60px 94px", "rigCalfRaise 1.6s ease-in-out infinite")}>
              <Limb x1={54} y1={62} x2={54} y2={94} w1={10.8} w2={6.2} color={shorts} muscleGlow muscleColor="#34d399" active={active} />
              <Limb x1={66} y1={62} x2={66} y2={94} w1={10.8} w2={6.2} color={shorts} muscleGlow muscleColor="#34d399" active={active} />
              <Shoe x={52} y={95} flip />
              <Shoe x={68} y={95} />
              <path d="M 47 31 L 73 31 L 70 62 L 50 62 Z" fill={shirt} />
              <path d="M 50 58 L 70 58 L 69 69 L 51 69 Z" fill={shorts} />
              <Limb x1={48} y1={36} x2={44} y2={62} w1={7.6} w2={5.2} color={skin} />
              <Limb x1={72} y1={36} x2={76} y2={62} w1={7.6} w2={5.2} color={skin} />
              {renderHead(60, 20, 8.6, "front")}
            </g>
          </g>
        );

      case "glute_bridge":
        return (
          <g>
            <FloorStage cx={60} y={92} rx={46} lineHalfW={52} matGrad={matGrad} active={active} isLight={isLight} />
            {/* Planted bent knees + feet */}
            <Limb x1={64} y1={64} x2={82} y2={58} w1={11} w2={8} color={shorts} />
            <Limb x1={82} y1={58} x2={92} y2={88} w1={8} w2={5.8} color={skin} />
            <Shoe x={95} y={89} />
            {/* Upper shoulders grounded while hips lift */}
            <g style={jStyle("28px 84px", "rigBridgeLift 2.2s ease-in-out infinite")}>
              <path d="M 28 78 L 62 66 C 67 66, 68 74, 62 76 L 30 88 Z" fill={shirt} />
              <ellipse cx="52" cy="74" rx="8" ry="4" transform="rotate(-18 52 74)" fill="#34d399" style={muscleBadgeStyle("exMuscleGlow 2.2s ease-in-out infinite")} />
              <Limb x1={32} y1={84} x2={58} y2={88} w1={7} w2={5} color={skin} />
            </g>
            {renderHead(22, 82, 7.6, "side")}
          </g>
        );

      // ================================================================
      // 5. CORE / FLOOR
      // ================================================================
      case "plank":
        return (
          <g>
            <FloorStage cx={62} y={90} rx={46} lineHalfW={52} matGrad={matGrad} shadowAnim="rigPlankShadow 2.8s ease-in-out infinite" active={active} isLight={isLight} />
            <g style={jStyle("60px 70px", "rigPlankBreath 2.8s ease-in-out infinite")}>
              <Limb x1={32} y1={68} x2={16} y2={84} w1={9.8} w2={6.2} color={shortsFar} />
              <path d="M 85 51 C 88 56, 86 63, 79 64 L 34 70 C 28 70, 27 64, 30 58 L 76 49 C 80 48, 83 49, 85 51 Z" fill={shirt} />
              <ellipse cx="56" cy="62" rx="14" ry="3.8" transform="rotate(-9 56 62)" fill={muscle} style={muscleBadgeStyle("exMuscleGlow 2.8s ease-in-out infinite")} />
              <path d="M 45 57 L 30 60 C 28 63, 28 69, 32 71 L 46 69 Z" fill={shorts} />
              <Limb x1={32} y1={68} x2={15} y2={86} w1={10.2} w2={6.6} color={skin} />
              <Shoe x={15} y={86.8} flip angle={-10} />
              <Limb x1={80} y1={56} x2={78} y2={83} w1={8.4} w2={6.2} color={skin} />
              <Limb x1={78} y1={83} x2={97} y2={85} w1={6.2} w2={5.2} color={skin} />
              {renderHead(93, 46, 8.2, "side")}
            </g>
          </g>
        );

      case "reverse_plank":
        return (
          <g>
            <FloorStage cx={60} y={90} rx={46} lineHalfW={52} matGrad={matGrad} active={active} isLight={isLight} />
            <g style={jStyle("60px 70px", "rigPlankBreath 2.6s ease-in-out infinite")}>
              {/* Hands behind hips on floor */}
              <Limb x1={34} y1={56} x2={26} y2={86} w1={7.8} w2={5.4} color={skin} muscleGlow muscleColor="#38bdf8" active={active} />
              <ellipse cx="26" cy="87.5" rx="4.2" ry="2" fill={skin} />
              {/* Facing UP straight body line */}
              <path d="M 32 52 L 66 64 C 70 67, 67 74, 62 74 L 28 62 Z" fill={shirt} />
              <ellipse cx="48" cy="64" rx="10" ry="3.8" transform="rotate(20 48 64)" fill={muscle} style={muscleBadgeStyle("exMuscleGlow 2.6s ease-in-out infinite")} />
              <path d="M 62 63 L 76 68 L 74 78 L 60 74 Z" fill={shorts} />
              <Limb x1={72} y1={73} x2={100} y2={86} w1={10} w2={5.8} color={skin} />
              <Shoe x={102} y={86.5} angle={18} />
              {renderHead(24, 46, 7.6, "side")}
            </g>
          </g>
        );

      case "crunches":
        return (
          <g>
            <FloorStage cx={62} y={90} rx={46} lineHalfW={52} matGrad={matGrad} active={active} isLight={isLight} />
            <Limb x1={59} y1={78} x2={79} y2={54} w1={11.4} w2={8.4} color={shorts} />
            <Limb x1={79} y1={54} x2={94} y2={85} w1={8.4} w2={5.8} color={skin} />
            <Shoe x={97} y={86.2} />
            <g style={jStyle("57px 79px", "rigCrunchTorso 2.2s infinite")}>
              <path d="M 34 50 C 39 43, 47 42, 51 48 L 63 73 C 64 78, 55 84, 49 80 L 35 57 C 33 54, 33 52, 34 50 Z" fill={shirt} />
              <ellipse cx="50" cy="65" rx="6.2" ry="8.5" transform="rotate(-24 50 65)" fill={muscle} style={muscleBadgeStyle("exMuscleGlow 2.2s ease-in-out infinite")} />
              <path d="M 48 72 L 63 72 L 65 84 L 46 84 Z" fill={shorts} />
              <g style={jStyle("42px 52px", "rigCrunchArm 2.2s infinite")}>
                <Limb x1={42} y1={52} x2={58} y2={44} w1={7.4} w2={5.4} color={skin} />
              </g>
              {renderHead(32, 40, 8.2, "side")}
            </g>
          </g>
        );

      case "dead_bug":
        return (
          <g>
            <FloorStage cx={60} y={92} rx={48} lineHalfW={52} matGrad={matGrad} active={active} isLight={isLight} />
            {/* Supine torso flat on floor */}
            <path d="M 28 76 L 64 76 L 64 88 L 28 88 Z" fill={shirt} />
            <ellipse cx="46" cy="81" rx="10" ry="3.8" fill={muscle} style={muscleBadgeStyle("exMuscleGlow 2.4s ease-in-out infinite")} />
            <path d="M 60 76 L 74 76 L 74 88 L 60 88 Z" fill={shorts} />
            {renderHead(20, 78, 7.6, "side")}
            {/* Arm reaching up & extending */}
            <g style={jStyle("36px 76px", "rigDeadBugArm 2.2s ease-in-out infinite")}>
              <Limb x1={36} y1={76} x2={36} y2={44} w1={7.6} w2={5.2} color={skin} />
            </g>
            {/* Leg at tabletop extending */}
            <g style={jStyle("70px 78px", "rigDeadBugLeg 2.2s ease-in-out infinite")}>
              <Limb x1={70} y1={78} x2={72} y2={54} w1={10} w2={7.4} color={shorts} />
              <Limb x1={72} y1={54} x2={92} y2={54} w1={7.2} w2={5.4} color={skin} />
              <Shoe x={94} y={54} />
            </g>
          </g>
        );

      case "leg_raise":
        return (
          <g>
            <FloorStage cx={60} y={92} rx={48} lineHalfW={52} matGrad={matGrad} active={active} isLight={isLight} />
            <path d="M 26 76 L 60 76 L 60 88 L 26 88 Z" fill={shirt} />
            <ellipse cx="44" cy="81" rx="10" ry="3.8" fill={muscle} style={muscleBadgeStyle("exMuscleGlow 2.2s ease-in-out infinite")} />
            <path d="M 56 76 L 70 76 L 70 88 L 56 88 Z" fill={shorts} />
            {renderHead(18, 78, 7.6, "side")}
            <g style={jStyle("68px 80px", "rigLegRaise 2.2s ease-in-out infinite")}>
              <Limb x1={68} y1={80} x2={102} y2={80} w1={10.2} w2={5.8} color={skin} muscleGlow muscleColor="#22d3ee" active={active} />
              <Shoe x={104} y={80} />
            </g>
          </g>
        );

      case "russian_twist":
        return (
          <g>
            <FloorStage cx={60} y={92} rx={42} lineHalfW={50} matGrad={matGrad} active={active} isLight={isLight} />
            {/* Bent hovering legs */}
            <Limb x1={58} y1={78} x2={78} y2={62} w1={10.8} w2={7.8} color={shorts} />
            <Limb x1={78} y1={62} x2={94} y2={76} w1={7.6} w2={5.4} color={skin} />
            <Shoe x={96} y={76} />
            {/* Reclined torso twisting side-to-side */}
            <g style={jStyle("56px 80px", "rigTwistTorso 1.8s ease-in-out infinite")}>
              <path d="M 38 46 L 52 46 L 60 80 L 48 80 Z" fill={shirt} />
              <ellipse cx="50" cy="64" rx="5.5" ry="7.5" fill={muscle} style={muscleBadgeStyle("exMuscleGlow 1.8s ease-in-out infinite")} />
              <Limb x1={48} y1={52} x2={68} y2={58} w1={7.4} w2={5.4} color={skin} />
              {renderHead(42, 36, 8, "side")}
            </g>
          </g>
        );

      case "mountain_climbers":
        return (
          <g>
            <FloorStage cx={62} y={91} rx={48} lineHalfW={52} matGrad={matGrad} active={active} isLight={isLight} />
            <g style={jStyle("44px 64px", "rigClimbHipR 0.9s ease-in-out infinite")}>
              <Limb x1={44} y1={64} x2={30} y2={76} w1={10} w2={7.6} color={shortsFar} />
              <g style={jStyle("30px 76px", "rigClimbKneeR 0.9s ease-in-out infinite")}>
                <Limb x1={30} y1={76} x2={18} y2={88} w1={7.4} w2={5.6} color={skinFar} />
                <Shoe x={17} y={88.5} flip />
              </g>
            </g>
            <path d="M 85 45 C 88 50, 86 57, 79 59 L 38 67 C 33 68, 32 61, 35 55 L 77 44 C 81 43, 83 44, 85 45 Z" fill={shirt} />
            <ellipse cx="57" cy="59" rx="11" ry="3.4" transform="rotate(-11 57 59)" fill={muscle} style={muscleBadgeStyle("exMuscleGlow 0.9s ease-in-out infinite")} />
            <g style={jStyle("44px 64px", "rigClimbHipL 0.9s ease-in-out infinite")}>
              <Limb x1={44} y1={64} x2={30} y2={76} w1={10.8} w2={8} color={shorts} />
              <g style={jStyle("30px 76px", "rigClimbKneeL 0.9s ease-in-out infinite")}>
                <Limb x1={30} y1={76} x2={18} y2={88} w1={7.8} w2={5.8} color={skin} />
                <Shoe x={18} y={88.5} flip />
              </g>
            </g>
            <Limb x1={80} y1={52} x2={84} y2={87} w1={8.4} w2={5.6} color={skin} />
            <ellipse cx="86" cy="88.5" rx="4.4" ry="2.2" fill={skin} />
            {renderHead(91, 37, 8.2, "side")}
          </g>
        );

      case "back_superman":
        return (
          <g>
            <FloorStage cx={62} y={90} rx={46} lineHalfW={52} matGrad={matGrad} active={active} isLight={isLight} />
            <g style={jStyle("52px 74px", "rigSupermanLegs 2.4s infinite")}>
              <Limb x1={50} y1={74} x2={18} y2={62} w1={10.2} w2={6.4} color={skin} muscleGlow muscleColor="#34d399" active={active} />
              <Shoe x={16} y={61} flip angle={20} />
            </g>
            <g style={jStyle("56px 72px", "rigSupermanTorso 2.4s infinite")}>
              <path d="M 44 66 Q 60 80 84 60 L 80 50 Q 60 66 46 58 Z" fill={shirt} />
              <ellipse cx="64" cy="62" rx="9" ry="3.6" transform="rotate(-14 64 62)" fill="#34d399" style={muscleBadgeStyle("exMuscleGlow 2.4s ease-in-out infinite")} />
              <Limb x1={81} y1={56} x2={104} y2={44} w1={7.8} w2={5.4} color={skin} />
              {renderHead(87, 45, 8.2, "side")}
            </g>
          </g>
        );

      // ================================================================
      // 6. DIPS / ELEVATED SUPPORT
      // ================================================================
      case "parallel_dip":
        return (
          <g>
            <FloorStage cx={60} y={98} rx={36} lineHalfW={48} matGrad={matGrad} active={active} isLight={isLight} />
            <ParallelBars y={46} leftX={32} rightX={88} floorY={98} isLight={isLight} />
            <g style={jStyle("60px 46px", "rigDipBody 2.2s ease-in-out infinite")}>
              <Limb x1={46} y1={32} x2={42} y2={46} w1={7.8} w2={5.8} color={skin} muscleGlow muscleColor="#38bdf8" active={active} />
              <Limb x1={74} y1={32} x2={78} y2={46} w1={7.8} w2={5.8} color={skin} muscleGlow muscleColor="#38bdf8" active={active} />
              <circle cx="42" cy="46" r="3.2" fill={skin} />
              <circle cx="78" cy="46" r="3.2" fill={skin} />
              <path d="M 46 28 C 50 24, 70 24, 74 28 L 70 58 L 50 58 Z" fill={shirt} />
              <ellipse cx="60" cy="42" rx="8.5" ry="5.5" fill={muscle} style={muscleBadgeStyle("exMuscleGlow 2.2s ease-in-out infinite")} />
              <path d="M 50 54 L 70 54 L 68 65 L 52 65 Z" fill={shorts} />
              <Limb x1={55} y1={63} x2={54} y2={84} w1={9} w2={5.8} color={skin} />
              <Limb x1={65} y1={63} x2={66} y2={84} w1={9} w2={5.8} color={skin} />
              <Shoe x={52} y={85} flip />
              <Shoe x={68} y={85} />
              {renderHead(60, 17, 7.8, "front")}
            </g>
          </g>
        );

      case "bench_dip":
        return (
          <g>
            <FloorStage cx={60} y={94} rx={44} lineHalfW={50} matGrad={matGrad} active={active} isLight={isLight} />
            <BoxBench x={12} y={62} w={28} h={32} isLight={isLight} />
            <g style={jStyle("48px 66px", "rigBenchDipBody 2.2s ease-in-out infinite")}>
              {/* Arms reaching back to grip bench */}
              <Limb x1={48} y1={48} x2={34} y2={62} w1={8} w2={5.6} color={skin} muscleGlow muscleColor="#38bdf8" active={active} />
              <circle cx="34" cy="62" r="3" fill={skin} />
              <path d="M 42 42 L 54 42 L 56 72 L 42 72 Z" fill={shirt} />
              <path d="M 42 68 L 58 68 L 58 78 L 42 78 Z" fill={shorts} />
              {/* Legs extended forward onto floor */}
              <Limb x1={54} y1={74} x2={92} y2={88} w1={10} w2={5.8} color={skin} />
              <Shoe x={95} y={89} />
              {renderHead(48, 32, 7.8, "side")}
            </g>
          </g>
        );

      case "l_sit":
        return (
          <g>
            <FloorStage cx={60} y={94} rx={42} lineHalfW={50} matGrad={matGrad} active={active} isLight={isLight} />
            <Parallettes y={78} floorY={92} x1={40} x2={72} isLight={isLight} />
            <g style={jStyle("56px 76px", "rigLSitHold 2.6s ease-in-out infinite")}>
              {/* Straight locked arms pressing on parallettes */}
              <Limb x1={50} y1={44} x2={48} y2={78} w1={8} w2={5.6} color={skin} muscleGlow muscleColor="#38bdf8" active={active} />
              <circle cx="48" cy="78" r="3" fill={skin} />
              <path d="M 40 36 L 56 36 L 55 68 L 41 68 Z" fill={shirt} />
              <ellipse cx="48" cy="56" rx="5.5" ry="7.5" fill={muscle} style={muscleBadgeStyle("exMuscleGlow 2.6s ease-in-out infinite")} />
              <path d="M 40 64 L 57 64 L 57 74 L 40 74 Z" fill={shorts} />
              {/* Straight legs held horizontally at 90° */}
              <Limb x1={54} y1={68} x2={94} y2={67} w1={10} w2={5.8} color={skin} muscleGlow muscleColor="#22d3ee" active={active} />
              <Shoe x={96} y={67} />
              {renderHead(48, 25, 7.8, "side")}
            </g>
          </g>
        );

      case "planche":
        return (
          <g>
            <FloorStage cx={60} y={94} rx={44} lineHalfW={50} matGrad={matGrad} active={active} isLight={isLight} />
            <Parallettes y={78} floorY={92} x1={58} x2={82} isLight={isLight} />
            <g style={jStyle("68px 78px", "rigPlancheLean 2.6s ease-in-out infinite")}>
              {/* Straight angled arms leaning forward */}
              <Limb x1={76} y1={48} x2={68} y2={78} w1={8.2} w2={5.8} color={skin} muscleGlow muscleColor="#22d3ee" active={active} />
              <circle cx="68" cy="78" r="3" fill={skin} />
              {/* Body hovering horizontally */}
              <path d="M 54 42 L 82 42 C 86 44, 86 52, 82 54 L 54 54 Z" fill={shirt} />
              <ellipse cx="68" cy="48" rx="9" ry="4" fill={muscle} style={muscleBadgeStyle("exMuscleGlow 2.6s ease-in-out infinite")} />
              <path d="M 44 43 L 57 43 L 57 54 L 44 54 Z" fill={shorts} />
              <Limb x1={46} y1={48} x2={16} y2={50} w1={9.6} w2={5.6} color={skin} />
              <Shoe x={14} y={50} flip />
              {renderHead(90, 44, 7.8, "side")}
            </g>
          </g>
        );

      // ================================================================
      // 7. STANDING CARDIO / MOBILITY / YOGA
      // ================================================================
      case "high_knees":
        return (
          <g>
            <FloorStage cx={60} y={98} rx={30} lineHalfW={44} matGrad={matGrad} shadowAnim="rigJackShadow 0.72s ease-in-out infinite" active={active} isLight={isLight} />
            <g style={jStyle("56px 62px", "rigHighKneeR 0.72s ease-in-out infinite")}>
              <Limb x1={56} y1={62} x2={58} y2={80} w1={10.8} w2={8} color={shortsFar} />
              <Limb x1={58} y1={80} x2={56} y2={95} w1={7.8} w2={5.6} color={skinFar} />
              <Shoe x={58} y={95.5} />
            </g>
            <g style={jStyle("60px 62px", "rigHighKneeL 0.72s ease-in-out infinite")}>
              <Limb x1={60} y1={62} x2={68} y2={78} w1={11.4} w2={8.4} color={shorts} muscleGlow muscleColor="#22d3ee" active={active} />
              <Limb x1={68} y1={78} x2={66} y2={94} w1={8.2} w2={5.8} color={skin} />
              <Shoe x={69} y={95} />
            </g>
            <g style={jStyle("58px 36px", "rigHighKneeArmL 0.72s ease-in-out infinite")}>
              <Limb x1={58} y1={36} x2={46} y2={52} w1={7.6} w2={5.4} color={skinFar} />
            </g>
            <path d="M 52 30 L 66 30 L 64 62 L 50 62 Z" fill={shirt} />
            <path d="M 50 58 L 65 58 L 64 69 L 50 69 Z" fill={shorts} />
            <g style={jStyle("58px 36px", "rigHighKneeArmR 0.72s ease-in-out infinite")}>
              <Limb x1={58} y1={36} x2={72} y2={50} w1={8} w2={5.6} color={skin} />
            </g>
            {renderHead(59, 19, 8.6, "side")}
          </g>
        );

      case "downward_dog":
        return (
          <g>
            <FloorStage cx={60} y={94} rx={46} lineHalfW={52} matGrad={matGrad} active={active} isLight={isLight} />
            <g style={jStyle("60px 92px", "rigDownDogBreath 3s ease-in-out infinite")}>
              <Limb x1={54} y1={32} x2={22} y2={90} w1={10.8} w2={6} color={shorts} muscleGlow muscleColor="#34d399" active={active} />
              <Shoe x={20} y={91} flip />
              <path d="M 52 30 L 60 32 L 80 62 L 68 66 Z" fill={shirt} />
              <Limb x1={74} y1={63} x2={96} y2={90} w1={7.8} w2={5.2} color={skin} />
              <ellipse cx="98" cy="91.5" rx="4.4" ry="2" fill={skin} />
              {renderHead(74, 58, 7.2, "side")}
            </g>
          </g>
        );

      case "cobra":
        return (
          <g>
            <FloorStage cx={60} y={92} rx={46} lineHalfW={52} matGrad={matGrad} active={active} isLight={isLight} />
            <Limb x1={52} y1={84} x2={16} y2={86} w1={10.4} w2={6} color={shorts} />
            <Shoe x={14} y={86.5} flip />
            <g style={jStyle("52px 84px", "rigCobraLift 3s ease-in-out infinite")}>
              <path d="M 52 80 Q 72 78 82 48 L 72 44 Q 64 68 48 72 Z" fill={shirt} />
              <ellipse cx="68" cy="66" rx="6" ry="7" transform="rotate(24 68 66)" fill="#34d399" style={muscleBadgeStyle("exMuscleGlow 3s ease-in-out infinite")} />
              <Limb x1={78} y1={52} x2={86} y2={88} w1={7.8} w2={5.2} color={skin} />
              <ellipse cx="88" cy="89.5" rx="4.2" ry="2" fill={skin} />
              {renderHead(84, 36, 7.8, "side")}
            </g>
          </g>
        );

      case "childs_pose":
        return (
          <g>
            <FloorStage cx={60} y={92} rx={46} lineHalfW={52} matGrad={matGrad} active={active} isLight={isLight} />
            <g style={jStyle("44px 86px", "rigDownDogBreath 3.2s ease-in-out infinite")}>
              {/* Kneeling tucked hips */}
              <Limb x1={42} y1={72} x2={24} y2={86} w1={11} w2={6.8} color={shorts} />
              <path d="M 38 66 Q 58 64 76 76 L 72 86 Q 54 78 36 82 Z" fill={shirt} />
              <Limb x1={74} y1={78} x2={102} y2={86} w1={7.4} w2={5} color={skin} />
              {renderHead(76, 70, 7.2, "side")}
            </g>
          </g>
        );

      case "stretch":
        return (
          <g>
            <FloorStage cx={62} y={92} rx={44} lineHalfW={50} matGrad={matGrad} active={active} isLight={isLight} />
            <Limb x1={46} y1={80} x2={20} y2={84} w1={11.2} w2={6.8} color={shorts} muscleGlow muscleColor="#34d399" active={active} />
            <Shoe x={18} y={84.5} flip angle={-8} />
            <g style={jStyle("45px 78px", "rigStretchTorso 3.2s ease-in-out infinite")}>
              <path d="M 42 78 Q 62 76 76 46 L 66 42 Q 54 66 38 68 Z" fill={shirt} />
              <g style={jStyle("72px 48px", "rigStretchArm 3.2s ease-in-out infinite")}>
                <Limb x1={72} y1={48} x2={84} y2={84} w1={7.8} w2={5.6} color={skin} />
              </g>
              {renderHead(82, 34, 8.2, "side")}
            </g>
          </g>
        );

      case "burpees":
        return (
          <g>
            <FloorStage cx={60} y={98} rx={32} lineHalfW={46} matGrad={matGrad} shadowAnim="rigBurpeeShadow 1.9s ease-in-out infinite" active={active} isLight={isLight} />
            <g style={jStyle("60px 84px", "rigBurpeeBody 1.9s cubic-bezier(0.32,0,0.24,1) infinite")}>
              <Limb x1={53} y1={63} x2={49} y2={81} w1={11.2} w2={8.4} color={shorts} />
              <Limb x1={49} y1={81} x2={47} y2={94} w1={8.2} w2={5.8} color={skin} />
              <Shoe x={45} y={95} flip />
              <Limb x1={67} y1={63} x2={71} y2={81} w1={11.2} w2={8.4} color={shorts} />
              <Limb x1={71} y1={81} x2={73} y2={94} w1={8.2} w2={5.8} color={skin} />
              <Shoe x={75} y={95} />
              <g style={jStyle("46px 35px", "rigBurpeeArms 1.9s cubic-bezier(0.32,0,0.24,1) infinite")}>
                <Limb x1={46} y1={35} x2={34} y2={51} w1={8} w2={6} color={skin} />
                <Limb x1={34} y1={51} x2={29} y2={66} w1={6} w2={4.6} color={skin} />
              </g>
              <g style={jStyle("74px 35px", "rigBurpeeArms 1.9s cubic-bezier(0.32,0,0.24,1) infinite")}>
                <Limb x1={74} y1={35} x2={86} y2={51} w1={8} w2={6} color={skin} />
                <Limb x1={86} y1={51} x2={91} y2={66} w1={6} w2={4.6} color={skin} />
              </g>
              <path d="M 46 31 C 50 28, 70 28, 74 31 C 78 34, 77 41, 74 46 L 70 61 C 69 65, 51 65, 50 61 L 46 46 C 43 41, 42 34, 46 31 Z" fill={shirt} />
              <ellipse cx="60" cy="45" rx="9" ry="8" fill={muscle} style={muscleBadgeStyle("exMuscleGlow 1.9s ease-in-out infinite")} />
              <path d="M 49 58 L 71 58 C 72 62, 72 67, 68 69 L 61 69 L 60 66 L 59 69 L 52 69 C 48 67, 48 62, 49 58 Z" fill={shorts} />
              <rect x="56.5" y="24" width="7" height="7" rx="3.5" fill={skin} />
              {renderHead(60, 18.5, 8.6, "front")}
            </g>
          </g>
        );

      case "jumping_jacks":
      default:
        return (
          <g>
            <FloorStage cx={60} y={98} rx={30} lineHalfW={44} matGrad={matGrad} shadowAnim="rigJackShadow 0.92s ease-in-out infinite" active={active} isLight={isLight} />
            <g style={jStyle("60px 96px", "rigJackBody 0.92s cubic-bezier(0.45,0.05,0.55,0.95) infinite")}>
              <g style={jStyle("53px 63px", "rigJackLegL 0.92s cubic-bezier(0.45,0.05,0.55,0.95) infinite")}>
                <Limb x1={53} y1={63} x2={49} y2={81} w1={11.5} w2={8.5} color={shorts} />
                <Limb x1={49} y1={81} x2={47} y2={95} w1={8.4} w2={6} color={skin} />
                <Shoe x={45} y={96} flip />
              </g>
              <g style={jStyle("67px 63px", "rigJackLegR 0.92s cubic-bezier(0.45,0.05,0.55,0.95) infinite")}>
                <Limb x1={67} y1={63} x2={71} y2={81} w1={11.5} w2={8.5} color={shorts} />
                <Limb x1={71} y1={81} x2={73} y2={95} w1={8.4} w2={6} color={skin} />
                <Shoe x={75} y={96} />
              </g>
              <g style={jStyle("46px 35px", "rigJackArmL 0.92s cubic-bezier(0.45,0.05,0.55,0.95) infinite")}>
                <Limb x1={46} y1={35} x2={34} y2={51} w1={8.2} w2={6.2} color={skin} />
                <Limb x1={34} y1={51} x2={28} y2={66} w1={6.2} w2={4.8} color={skin} />
              </g>
              <g style={jStyle("74px 35px", "rigJackArmR 0.92s cubic-bezier(0.45,0.05,0.55,0.95) infinite")}>
                <Limb x1={74} y1={35} x2={86} y2={51} w1={8.2} w2={6.2} color={skin} />
                <Limb x1={86} y1={51} x2={92} y2={66} w1={6.2} w2={4.8} color={skin} />
              </g>
              <path d="M 46 31 C 50 28, 70 28, 74 31 C 78 34, 77 41, 74 46 L 70 61 C 69 65, 51 65, 50 61 L 46 46 C 43 41, 42 34, 46 31 Z" fill={shirt} />
              <ellipse cx="60" cy="42" rx="9.5" ry="5" fill={muscle} style={muscleBadgeStyle("exMuscleGlow 0.92s ease-in-out infinite")} />
              <path d="M 55 30 Q 60 35 65 30" stroke="rgba(255,255,255,0.45)" strokeWidth="1.5" fill="none" />
              <path d="M 49 58 L 71 58 C 72 62, 72 67, 68 69 L 61 69 L 60 66 L 59 69 L 52 69 C 48 67, 48 62, 49 58 Z" fill={shorts} />
              <rect x="56.5" y="24" width="7" height="7" rx="3.5" fill={skin} />
              {renderHead(60, 18.5, 8.6, "front")}
            </g>
          </g>
        );
    }
  };

  const idleAnim =
    !active && floatIdle
      ? { animation: "humanFloat 3.6s ease-in-out infinite" }
      : undefined;

  return (
    <div
      className={`${dims} ${
        frameless
          ? "bg-transparent border-0 shadow-none"
          : `rounded-2xl bg-gradient-to-br from-cyan-500/15 via-indigo-500/15 to-emerald-500/15 border ${
              isLight ? "border-cyan-500/25 shadow-sm" : "border-white/15 shadow-inner"
            }`
      } flex items-center justify-center shrink-0 relative overflow-visible`}
    >
      {active && (
        <div
          className={`absolute ${
            frameless ? "inset-3 rounded-full" : "inset-0 rounded-2xl"
          } bg-radial from-cyan-400/28 via-indigo-500/12 to-transparent pointer-events-none`}
          style={{ animation: "exAuraPulse 2.4s ease-in-out infinite" }}
        />
      )}
      <svg
        viewBox="0 0 120 110"
        className={`${
          frameless ? "w-[88%] h-[88%]" : "w-[90%] h-[90%]"
        } relative z-10 drop-shadow-[0_10px_22px_rgba(6,182,212,0.34)]`}
        style={idleAnim}
        role="img"
        aria-label={`${resolvedPose.replace(/_/g, " ")} exercise animation`}
      >
        <defs>
          <linearGradient id={shirtGrad} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#22d3ee" />
            <stop offset="52%" stopColor="#6366f1" />
            <stop offset="100%" stopColor="#10b981" />
          </linearGradient>
          <linearGradient id={skinGrad} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={isLight ? "#f4c892" : "#fbd8a8"} />
            <stop offset="100%" stopColor={isLight ? "#d9a064" : "#e3a86b"} />
          </linearGradient>
          <radialGradient id={matGrad} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(34,211,238,0.46)" />
            <stop offset="65%" stopColor="rgba(99,102,241,0.18)" />
            <stop offset="100%" stopColor="rgba(34,211,238,0)" />
          </radialGradient>
          <radialGradient id={glowGrad} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(103,232,249,0.95)" />
            <stop offset="100%" stopColor="rgba(34,211,238,0)" />
          </radialGradient>
        </defs>
        {renderFigure()}
      </svg>
    </div>
  );
}
