import React, { useId, useState } from "react";
import { resolvePoseKey } from "../../utils/poseMatcher";
import { POSE_RIGS, VIEW_BOX, DEFAULT_TEMPO } from "./rigs/index.js";

function scaleAnimationTempo(animation, playbackRate = 1) {
  if (!animation || typeof animation !== "string") return animation;
  const rate = Number(playbackRate) > 0 ? Number(playbackRate) : 1;
  if (rate === 1) return animation;
  return animation.replace(/(\d+(?:\.\d+)?)s\b/g, (_, num) => {
    const scaled = Number(num) / rate;
    return `${Number(scaled.toFixed(2))}s`;
  });
}

/**
 * Biomechanically articulated tapered limb segment with smooth rounded joints.
 * Optional `muscleGlow` adds a subtle glowing highlight strip along the belly of the muscle.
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
  isPlaying = false,
  muscleColor = "#22d3ee",
  playbackRate = 1,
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
          opacity={isPlaying ? undefined : 0.38}
          style={
            isPlaying
              ? {
                  animation: scaleAnimationTempo(muscleAnim || `exMuscleGlow ${DEFAULT_TEMPO}`, playbackRate),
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

// Side / front profile head with sculpted hair, ear, and cyan athletic headband
function Head({ cx, cy, r = 8.4, profile = "front", skin, skinFar, hair }) {
  return (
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
}

// Visible horizon/floor reference line + soft dynamic ground shadow
function FloorStage({ cx = 60, y = 98, rx = 34, lineHalfW = 46, matGrad, shadowAnim, isPlaying, isLight, playbackRate = 1 }) {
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
          isPlaying && shadowAnim
            ? {
                transformOrigin: `${cx}px ${y + 0.5}px`,
                transformBox: "view-box",
                animation: scaleAnimationTempo(shadowAnim, playbackRate),
              }
            : undefined
        }
      />
    </g>
  );
}

function renderProp(prop, idx, isLight) {
  const key = `${prop.type}-${idx}`;
  const frameStroke = isLight ? "#475569" : "#94a3b8";
  const barStroke = isLight ? "#0f172a" : "#e2e8f0";

  switch (prop.type) {
    case "pullup_bar": {
      const { barY = 14, leftX = 20, rightX = 100, floorY = 98 } = prop;
      return (
        <g key={key}>
          <line x1={leftX} y1={barY} x2={leftX} y2={floorY} stroke={frameStroke} strokeWidth="2.4" opacity="0.45" />
          <line x1={rightX} y1={barY} x2={rightX} y2={floorY} stroke={frameStroke} strokeWidth="2.4" opacity="0.45" />
          <line x1={leftX - 5} y1={floorY} x2={leftX + 5} y2={floorY} stroke={frameStroke} strokeWidth="2.6" strokeLinecap="round" opacity="0.6" />
          <line x1={rightX - 5} y1={floorY} x2={rightX + 5} y2={floorY} stroke={frameStroke} strokeWidth="2.6" strokeLinecap="round" opacity="0.6" />
          <line x1={leftX - 6} y1={barY} x2={rightX + 6} y2={barY} stroke={barStroke} strokeWidth="4.2" strokeLinecap="round" />
          <line x1={leftX - 4} y1={barY - 0.8} x2={rightX + 4} y2={barY - 0.8} stroke="rgba(34,211,238,0.65)" strokeWidth="1.2" strokeLinecap="round" />
        </g>
      );
    }
    case "low_bar": {
      const { barX = 46, barY = 48, floorY = 94 } = prop;
      return (
        <g key={key}>
          <line x1={barX} y1={barY} x2={barX} y2={floorY} stroke={frameStroke} strokeWidth="2.8" opacity="0.55" />
          <line x1={barX - 9} y1={floorY} x2={barX + 9} y2={floorY} stroke={frameStroke} strokeWidth="3" strokeLinecap="round" opacity="0.7" />
          <circle cx={barX} cy={barY} r="4" fill={barStroke} stroke="rgba(34,211,238,0.8)" strokeWidth="1.4" />
        </g>
      );
    }
    case "vertical_pole": {
      const { x = 22, topY = 8, bottomY = 98 } = prop;
      const poleColor = isLight ? "#334155" : "#cbd5e1";
      return (
        <g key={key}>
          <line x1={x} y1={topY} x2={x} y2={bottomY} stroke={poleColor} strokeWidth="4.4" strokeLinecap="round" />
          <line x1={x - 1} y1={topY + 2} x2={x - 1} y2={bottomY - 2} stroke="rgba(34,211,238,0.55)" strokeWidth="1.1" />
          <rect x={x - 10} y={bottomY - 2} width="20" height="4" rx="2" fill={poleColor} opacity="0.75" />
        </g>
      );
    }
    case "wall": {
      const { side = "left", floorY = 96 } = prop;
      const fill = isLight ? "rgba(100,116,139,0.22)" : "rgba(148,163,184,0.16)";
      const edge = isLight ? "#334155" : "#cbd5e1";
      const hatch = isLight ? "rgba(51,65,85,0.24)" : "rgba(226,232,240,0.18)";
      if (side === "back") {
        return (
          <g key={key}>
            <rect x="20" y="6" width="80" height={floorY - 6} rx="4" fill={fill} stroke={edge} strokeWidth="1.4" strokeOpacity="0.45" />
            {[22, 38, 54, 70, 86].map((y) => (
              <line key={y} x1="24" y1={y} x2="96" y2={y - 8} stroke={hatch} strokeWidth="1.1" strokeLinecap="round" />
            ))}
          </g>
        );
      }
      const x = side === "left" ? 6 : 100;
      const w = 14;
      const edgeX = side === "left" ? x + w : x;
      return (
        <g key={key}>
          <rect x={x} y="6" width={w} height={floorY - 6} rx="2" fill={fill} />
          {[18, 30, 42, 54, 66, 78, 90].map((y) => (
            <line key={y} x1={x + 2} y1={y} x2={x + w - 2} y2={y - 7} stroke={hatch} strokeWidth="1.2" strokeLinecap="round" />
          ))}
          <line x1={edgeX} y1="6" x2={edgeX} y2={floorY} stroke={edge} strokeWidth="2.8" strokeLinecap="round" />
        </g>
      );
    }
    case "box_bench": {
      const { x = 14, y = 68, w = 26, h = 24 } = prop;
      const fill = isLight ? "#475569" : "#334155";
      const top = isLight ? "#0f172a" : "#64748b";
      return (
        <g key={key}>
          <rect x={x} y={y} width={w} height={h} rx="3" fill={fill} stroke={isLight ? "#1e293b" : "#94a3b8"} strokeWidth="1.2" />
          <rect x={x - 1.5} y={y} width={w + 3} height="4.5" rx="2" fill={top} />
          <line x1={x + 3} y1={y + 1.5} x2={x + w - 3} y2={y + 1.5} stroke="rgba(34,211,238,0.55)" strokeWidth="1" strokeLinecap="round" />
        </g>
      );
    }
    case "parallel_bars": {
      const { y = 44, leftX = 34, rightX = 86, floorY = 98 } = prop;
      return (
        <g key={key}>
          <line x1={leftX} y1={y} x2={leftX} y2={floorY} stroke={frameStroke} strokeWidth="2.8" opacity="0.65" />
          <line x1={rightX} y1={y} x2={rightX} y2={floorY} stroke={frameStroke} strokeWidth="2.8" opacity="0.65" />
          <line x1={leftX - 8} y1={floorY} x2={leftX + 8} y2={floorY} stroke={frameStroke} strokeWidth="3" strokeLinecap="round" opacity="0.7" />
          <line x1={rightX - 8} y1={floorY} x2={rightX + 8} y2={floorY} stroke={frameStroke} strokeWidth="3" strokeLinecap="round" opacity="0.7" />
          <line x1={leftX - 8} y1={y} x2={rightX + 8} y2={y} stroke={barStroke} strokeWidth="3.8" strokeLinecap="round" opacity="0.9" />
          <line x1={leftX - 4} y1={y - 0.8} x2={rightX + 4} y2={y - 0.8} stroke="rgba(34,211,238,0.55)" strokeWidth="1.2" strokeLinecap="round" />
        </g>
      );
    }
    case "parallettes": {
      const { y = 78, floorY = 92, x1 = 44, x2 = 76 } = prop;
      const stroke = isLight ? "#334155" : "#cbd5e1";
      return (
        <g key={key}>
          <line x1={x1} y1={y} x2={x1} y2={floorY} stroke={stroke} strokeWidth="2.6" />
          <line x1={x2} y1={y} x2={x2} y2={floorY} stroke={stroke} strokeWidth="2.6" />
          <line x1={x1 - 5} y1={floorY} x2={x1 + 5} y2={floorY} stroke={stroke} strokeWidth="2.6" strokeLinecap="round" />
          <line x1={x2 - 5} y1={floorY} x2={x2 + 5} y2={floorY} stroke={stroke} strokeWidth="2.6" strokeLinecap="round" />
          <line x1={x1 - 6} y1={y} x2={x2 + 6} y2={y} stroke={isLight ? "#0f172a" : "#f1f5f9"} strokeWidth="3.4" strokeLinecap="round" />
          <line x1={x1 - 4} y1={y - 0.7} x2={x2 + 4} y2={y - 0.7} stroke="rgba(34,211,238,0.65)" strokeWidth="1" strokeLinecap="round" />
        </g>
      );
    }
    default:
      return null;
  }
}

function renderPart(node, idx, palette, isPlaying, playbackRate = 1) {
  const key = `${node.type}-${idx}`;
  const resolveColor = (k) => (k ? palette[k] ?? k : undefined);

  switch (node.type) {
    case "group": {
      const style = isPlaying
        ? {
            transformOrigin: node.pivot,
            transformBox: "view-box",
            animation: scaleAnimationTempo(node.anim, playbackRate),
          }
        : {
            transformOrigin: node.pivot,
            transformBox: "view-box",
          };
      return (
        <g key={key} style={style}>
          {(node.children || []).map((child, ci) => renderPart(child, ci, palette, isPlaying, playbackRate))}
        </g>
      );
    }
    case "limb":
      return (
        <Limb
          key={key}
          x1={node.x1}
          y1={node.y1}
          x2={node.x2}
          y2={node.y2}
          w1={node.w1}
          w2={node.w2}
          color={resolveColor(node.colorKey)}
          muscleGlow={node.muscleGlow}
          muscleColor={node.muscleColor}
          muscleAnim={node.muscleAnim}
          isPlaying={isPlaying}
          playbackRate={playbackRate}
        />
      );
    case "path":
      return (
        <path
          key={key}
          d={node.d}
          fill={resolveColor(node.fillKey)}
          stroke={node.stroke}
          strokeWidth={node.strokeWidth}
        />
      );
    case "ellipse": {
      const badgeStyle = node.muscleBadge
        ? isPlaying
          ? { animation: scaleAnimationTempo(node.muscleAnim, playbackRate), mixBlendMode: "screen" }
          : { opacity: 0.35, mixBlendMode: "screen" }
        : undefined;
      return (
        <ellipse
          key={key}
          cx={node.cx}
          cy={node.cy}
          rx={node.rx}
          ry={node.ry}
          transform={node.transform}
          fill={resolveColor(node.fillKey)}
          style={badgeStyle}
        />
      );
    }
    case "circle":
      return <circle key={key} cx={node.cx} cy={node.cy} r={node.r} fill={resolveColor(node.fillKey)} />;
    case "rect":
      return (
        <rect
          key={key}
          x={node.x}
          y={node.y}
          width={node.width}
          height={node.height}
          rx={node.rx}
          fill={resolveColor(node.fillKey)}
        />
      );
    case "shoe":
      return <Shoe key={key} x={node.x} y={node.y} flip={node.flip} angle={node.angle} />;
    case "head":
      return (
        <Head
          key={key}
          cx={node.cx}
          cy={node.cy}
          r={node.r}
          profile={node.profile}
          skin={palette.skin}
          skinFar={palette.skinFar}
          hair={palette.hair}
        />
      );
    default:
      return null;
  }
}

export default function ExerciseAnimation({
  exercise,
  isPlaying = false,
  size = "md",
  isLight = false,
  frameless = false,
  floatIdle = false,
  playbackRate = 1,
}) {
  const [imgErr, setImgErr] = useState(false);
  const rawId = useId().replace(/[:]/g, "");
  const shirtGrad = `shirt_${rawId}`;
  const skinGrad = `skin_${rawId}`;
  const matGrad = `mat_${rawId}`;
  const glowGrad = `glow_${rawId}`;

  const safeEx = exercise && typeof exercise === "object" ? exercise : {};
  const pose = safeEx.pose || "";
  const name = safeEx.name || "";
  const category = safeEx.category || safeEx.muscle || "";
  const imageUrl = safeEx.imageUrl || "";

  const resolvedPose = resolvePoseKey(pose, name, category, safeEx.id || "");
  const rig = POSE_RIGS[resolvedPose];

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

  const palette = {
    skin: `url(#${skinGrad})`,
    skinFar: isLight ? "#c69260" : "#cf9462",
    shirt: `url(#${shirtGrad})`,
    shorts: "#1e293b",
    shortsFar: "#0f172a",
    hair: "#0f172a",
    muscle: `url(#${glowGrad})`,
    emerald: "#34d399",
    none: "none",
  };

  const idleAnim =
    !isPlaying && floatIdle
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
      {isPlaying && (
        <div
          className={`absolute ${
            frameless ? "inset-3 rounded-full" : "inset-0 rounded-2xl"
          } bg-radial from-cyan-400/28 via-indigo-500/12 to-transparent pointer-events-none`}
          style={{ animation: "exAuraPulse 2.4s ease-in-out infinite" }}
        />
      )}
      <svg
        key={resolvedPose}
        viewBox={VIEW_BOX}
        className={`${
          frameless ? "w-[88%] h-[88%]" : "w-[90%] h-[90%]"
        } relative z-10 drop-shadow-[0_10px_22px_rgba(6,182,212,0.34)] animate-exercise-swap`}
        style={idleAnim}
        role="img"
        aria-label={`${resolvedPose.replace(/_/g, " ")} exercise animation`}
        data-pose={resolvedPose}
        data-playback-rate={playbackRate}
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
        {rig ? (
          <g>
            {rig.floor && (
              <FloorStage
                cx={rig.floor.cx}
                y={rig.floor.y}
                rx={rig.floor.rx}
                lineHalfW={rig.floor.lineHalfW}
                matGrad={matGrad}
                shadowAnim={rig.floor.shadowAnim}
                isPlaying={isPlaying}
                isLight={isLight}
                playbackRate={playbackRate}
              />
            )}
            {(rig.props || []).map((prop, i) => renderProp(prop, i, isLight))}
            {(rig.parts || []).map((part, i) => renderPart(part, i, palette, isPlaying, playbackRate))}
          </g>
        ) : null}
      </svg>
    </div>
  );
}
