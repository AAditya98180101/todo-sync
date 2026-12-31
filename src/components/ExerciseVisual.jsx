import React, { useId, useState } from "react";

// Smooth tapered anatomical limb (no sharp box corners)
function Limb({ x1, y1, x2, y2, w1 = 10, w2 = 7, color = "#f3c69f" }) {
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
  const p1x = ax + nx * r1;
  const p1y = ay + ny * r1;
  const p2x = bx + nx * r2;
  const p2y = by + ny * r2;
  const p3x = bx - nx * r2;
  const p3y = by - ny * r2;
  const p4x = ax - nx * r1;
  const p4y = ay - ny * r1;
  return (
    <g>
      <polygon
        points={`${p1x.toFixed(1)},${p1y.toFixed(1)} ${p2x.toFixed(1)},${p2y.toFixed(1)} ${p3x.toFixed(1)},${p3y.toFixed(1)} ${p4x.toFixed(1)},${p4y.toFixed(1)}`}
        fill={color}
      />
      <circle cx={ax} cy={ay} r={r1} fill={color} />
      <circle cx={bx} cy={by} r={r2} fill={color} />
    </g>
  );
}

// Athletic sneaker with white sole and cyan accent
function Shoe({ x, y, flip = false }) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${flip ? -1 : 1}, 1)`}>
      <path
        d="M -4.5 1.5 Q -4.5 -3 1 -2.8 L 6 -0.8 Q 7.8 -0.2 7.5 1.8 Z"
        fill="#06b6d4"
      />
      <rect x="-4.8" y="1" width="12.5" height="2.2" rx="1.1" fill="#f8fafc" />
    </g>
  );
}

export default function ExerciseVisual({
  pose = "jumping_jacks",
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
          alt="Exercise"
          onError={() => setImgErr(true)}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  const skin = `url(#${skinGrad})`;
  const skinFar = isLight ? "#cfa070" : "#d49a6a";
  const shirt = `url(#${shirtGrad})`;
  const shorts = "#1e293b";
  const shortsFar = "#0f172a";
  const hair = "#0f172a";

  const jStyle = (origin, anim) =>
    active
      ? {
          transformOrigin: origin,
          transformBox: "view-box",
          animation: anim,
        }
      : undefined;

  const renderHead = (cx, cy, r = 9.2) => (
    <g>
      <circle cx={cx} cy={cy} r={r} fill={skin} />
      {/* Sculpted hair */}
      <path
        d={`M ${cx - r + 0.6} ${cy - 0.8} A ${r} ${r} 0 0 1 ${cx + r - 0.6} ${cy - 0.8} C ${cx + r * 0.45} ${cy - r * 0.42}, ${cx - r * 0.25} ${cy - r * 0.55}, ${cx - r + 0.6} ${cy - 0.8} Z`}
        fill={hair}
      />
      {/* Athletic headband */}
      <path
        d={`M ${cx - r + 0.7} ${cy - 2.3} Q ${cx} ${cy - 4.4} ${cx + r - 0.7} ${cy - 2.3}`}
        stroke="#22d3ee"
        strokeWidth="2.1"
        strokeLinecap="round"
        fill="none"
      />
    </g>
  );

  const renderFigure = () => {
    switch (pose) {
      case "pushups":
        return (
          <g>
            <ellipse cx="62" cy="91" rx="50" ry="6.5" fill={`url(#${matGrad})`} />
            {/* Far arm */}
            <g style={jStyle("81px 55px", "humanPushArm 1.3s ease-in-out infinite")}>
              <Limb x1={81} y1={55} x2={88} y2={84} w1={7.2} w2={5.4} color={skinFar} />
            </g>
            {/* Body pivots from planted toes */}
            <g style={jStyle("18px 85px", "humanPushBody 1.3s ease-in-out infinite")}>
              {/* Far leg */}
              <Limb x1={38} y1={67} x2={20} y2={84} w1={9.8} w2={6.2} color={shortsFar} />
              {/* Organic torso */}
              <path
                d="M 85 48 C 88 53, 86 60, 79 62 L 42 70 C 35 71, 32 65, 34 59 L 76 47 C 80 46, 83 46, 85 48 Z"
                fill={shirt}
              />
              {/* Shorts */}
              <path
                d="M 46 57 L 31 61 C 28 63, 28 69, 32 71 L 47 69 Z"
                fill={shorts}
              />
              {/* Near leg */}
              <Limb x1={36} y1={68} x2={18} y2={85} w1={10.2} w2={6.8} color={skin} />
              <Shoe x={17} y={86} flip />
              {/* Near neck + head */}
              <Limb x1={82} y1={50} x2={91} y2={42} w1={6.8} w2={6.2} color={skin} />
              {renderHead(94, 40, 8.8)}
            </g>
            {/* Near supporting arm */}
            <g style={jStyle("79px 57px", "humanPushArm 1.3s ease-in-out infinite")}>
              <Limb x1={79} y1={57} x2={79} y2={86} w1={8.4} w2={5.8} color={skin} />
              <ellipse cx="81" cy="87.5" rx="4.2" ry="2.4" fill={skin} />
            </g>
          </g>
        );

      case "squats":
        return (
          <g>
            <ellipse cx="60" cy="98" rx="34" ry="5.5" fill={`url(#${matGrad})`} />
            {/* Far leg */}
            <Limb x1={54} y1={62} x2={70} y2={74} w1={10.5} w2={8} color={shortsFar} />
            <Limb x1={70} y1={74} x2={64} y2={94} w1={8} w2={5.8} color={skinFar} />
            <Shoe x={66} y={94.5} />
            {/* Upper body dips smoothly */}
            <g style={jStyle("56px 92px", "humanSquatHip 1.4s cubic-bezier(0.45,0.05,0.55,0.95) infinite")}>
              <g style={jStyle("58px 39px", "humanSquatArms 1.4s cubic-bezier(0.45,0.05,0.55,0.95) infinite")}>
                <Limb x1={58} y1={39} x2={84} y2={42} w1={7.2} w2={5.2} color={skinFar} />
              </g>
              {/* Organic curved torso */}
              <path
                d="M 52 30 C 60 28, 66 32, 65 40 L 60 63 C 58 67, 46 66, 44 61 L 47 36 C 48 32, 49 31, 52 30 Z"
                fill={shirt}
              />
              {/* Athletic shorts */}
              <path
                d="M 44 58 C 46 56, 59 58, 61 62 L 60 72 C 57 74, 45 73, 42 68 Z"
                fill={shorts}
              />
              {/* Near arm */}
              <g style={jStyle("56px 40px", "humanSquatArms 1.4s cubic-bezier(0.45,0.05,0.55,0.95) infinite")}>
                <Limb x1={56} y1={40} x2={87} y2={45} w1={8} w2={5.6} color={skin} />
              </g>
              {renderHead(59, 20, 9.2)}
            </g>
            {/* Near leg */}
            <Limb x1={50} y1={65} x2={72} y2={76} w1={11.5} w2={8.5} color={shorts} />
            <Limb x1={72} y1={76} x2={66} y2={95} w1={8.5} w2={6.2} color={skin} />
            <Shoe x={69} y={95.5} />
          </g>
        );

      case "lunges":
        return (
          <g>
            <ellipse cx="60" cy="98" rx="40" ry="5.5" fill={`url(#${matGrad})`} />
            <g style={jStyle("60px 92px", "humanLungeDip 1.35s cubic-bezier(0.45,0.05,0.55,0.95) infinite")}>
              {/* Back leg */}
              <Limb x1={54} y1={60} x2={36} y2={78} w1={10.5} w2={7.8} color={shortsFar} />
              <Limb x1={36} y1={78} x2={22} y2={92} w1={7.8} w2={5.4} color={skinFar} />
              <Shoe x={20} y={93.5} flip />
              {/* Organic torso */}
              <path
                d="M 52 31 C 60 29, 67 32, 68 38 L 66 61 C 64 65, 53 65, 51 60 L 49 38 C 49 34, 50 32, 52 31 Z"
                fill={shirt}
              />
              <path
                d="M 50 56 L 67 56 C 69 59, 68 68, 65 70 L 50 69 C 48 67, 48 59, 50 56 Z"
                fill={shorts}
              />
              {/* Front leg */}
              <Limb x1={61} y1={63} x2={84} y2={73} w1={11.5} w2={8.5} color={shorts} />
              <Limb x1={84} y1={73} x2={84} y2={94} w1={8.5} w2={6.2} color={skin} />
              <Shoe x={87} y={95} />
              {/* Arms */}
              <Limb x1={52} y1={39} x2={39} y2={54} w1={7.4} w2={5.2} color={skinFar} />
              <Limb x1={65} y1={39} x2={79} y2={52} w1={7.8} w2={5.6} color={skin} />
              {renderHead(58, 20, 9.2)}
            </g>
          </g>
        );

      case "plank":
        return (
          <g>
            <ellipse cx="62" cy="91" rx="50" ry="6" fill={`url(#${matGrad})`} />
            <g style={jStyle("60px 70px", "humanPlankBreath 2.2s ease-in-out infinite")}>
              <Limb x1={32} y1={68} x2={16} y2={84} w1={9.8} w2={6.4} color={shortsFar} />
              <path
                d="M 85 52 C 88 57, 86 64, 79 65 L 34 71 C 28 71, 27 65, 30 59 L 76 50 C 80 49, 83 50, 85 52 Z"
                fill={shirt}
              />
              <path d="M 45 57 L 30 60 C 28 63, 28 69, 32 71 L 46 69 Z" fill={shorts} />
              <Limb x1={32} y1={68} x2={15} y2={86} w1={10.2} w2={6.6} color={skin} />
              <Shoe x={15} y={87} flip />
              <Limb x1={80} y1={58} x2={79} y2={82} w1={8.4} w2={6.4} color={skin} />
              <Limb x1={79} y1={82} x2={97} y2={84} w1={6.4} w2={5.4} color={skin} />
              {renderHead(93, 47, 8.8)}
            </g>
          </g>
        );

      case "crunches":
        return (
          <g>
            <ellipse cx="62" cy="92" rx="48" ry="6" fill={`url(#${matGrad})`} />
            {/* Bent knees planted */}
            <Limb x1={59} y1={78} x2={79} y2={54} w1={11.2} w2={8.4} color={shorts} />
            <Limb x1={79} y1={54} x2={95} y2={84} w1={8.4} w2={6} color={skin} />
            <Shoe x={98} y={85} />
            {/* Torso curls smoothly */}
            <g style={jStyle("58px 78px", "humanCrunchTorso 1.5s ease-in-out infinite")}>
              <path
                d="M 35 49 C 40 42, 48 41, 52 47 L 64 73 C 65 78, 56 84, 50 80 L 36 56 C 34 53, 34 51, 35 49 Z"
                fill={shirt}
              />
              <path d="M 49 71 L 64 72 L 66 84 L 47 84 Z" fill={shorts} />
              <Limb x1={43} y1={52} x2={61} y2={44} w1={7.4} w2={5.4} color={skin} />
              {renderHead(33, 39, 9)}
            </g>
          </g>
        );

      case "back_superman":
        return (
          <g>
            <ellipse cx="62" cy="92" rx="48" ry="6" fill={`url(#${matGrad})`} />
            <g style={jStyle("60px 76px", "humanSupermanArc 1.6s ease-in-out infinite")}>
              <Limb x1={44} y1={74} x2={18} y2={58} w1={10.2} w2={6.6} color={skin} />
              <Shoe x={16} y={56.5} flip />
              <path d="M 38 66 Q 58 84 82 62 L 78 52 Q 58 70 42 58 Z" fill={shirt} />
              <Limb x1={80} y1={58} x2={104} y2={44} w1={7.8} w2={5.4} color={skin} />
              {renderHead(86, 45, 8.8)}
            </g>
          </g>
        );

      case "mountain_climbers":
        return (
          <g>
            <ellipse cx="62" cy="94" rx="50" ry="6" fill={`url(#${matGrad})`} />
            {/* Far leg drives alternately */}
            <g style={jStyle("44px 64px", "humanClimbKneeR 0.85s ease-in-out infinite")}>
              <Limb x1={42} y1={64} x2={20} y2={85} w1={10.2} w2={6.8} color={shortsFar} />
              <Shoe x={18} y={86.5} flip />
            </g>
            {/* Torso */}
            <path
              d="M 85 46 C 88 51, 86 58, 79 60 L 38 68 C 33 69, 32 62, 35 56 L 77 45 C 81 44, 83 45, 85 46 Z"
              fill={shirt}
            />
            {/* Near leg drives alternately */}
            <g style={jStyle("44px 64px", "humanClimbKneeL 0.85s ease-in-out infinite")}>
              <Limb x1={44} y1={64} x2={64} y2={67} w1={10.8} w2={8} color={shorts} />
              <Limb x1={64} y1={67} x2={58} y2={85} w1={8} w2={5.8} color={skin} />
              <Shoe x={61} y={86.5} />
            </g>
            {/* Supporting arm */}
            <Limb x1={80} y1={52} x2={84} y2={86} w1={8.4} w2={5.8} color={skin} />
            <ellipse cx="86" cy="87.5" rx="4.2" ry="2.4" fill={skin} />
            {renderHead(91, 38, 8.8)}
          </g>
        );

      case "stretch":
        return (
          <g>
            <ellipse cx="62" cy="94" rx="46" ry="5.5" fill={`url(#${matGrad})`} />
            <Limb x1={46} y1={80} x2={20} y2={82} w1={11} w2={6.8} color={shorts} />
            <g style={jStyle("44px 78px", "humanStretchReach 2.4s ease-in-out infinite")}>
              <path d="M 42 78 Q 62 76 76 46 L 66 42 Q 54 66 38 68 Z" fill={shirt} />
              <Limb x1={72} y1={48} x2={84} y2={84} w1={7.8} w2={5.6} color={skin} />
              {renderHead(82, 34, 9)}
            </g>
          </g>
        );

      case "burpees":
      case "jumping_jacks":
      default:
        return (
          <g>
            {/* Soft grounded floor shadow */}
            <ellipse cx="60" cy="100" rx="32" ry="4.8" fill={`url(#${matGrad})`} />
            {/* Whole figure springs gently */}
            <g style={jStyle("60px 96px", "humanJackBody 0.9s cubic-bezier(0.45,0.05,0.55,0.95) infinite")}>
              {/* Left Leg pivots from hip */}
              <g style={jStyle("53px 63px", "humanJackLegL 0.9s cubic-bezier(0.45,0.05,0.55,0.95) infinite")}>
                <Limb x1={53} y1={63} x2={49} y2={81} w1={11.5} w2={8.5} color={shorts} />
                <Limb x1={49} y1={81} x2={47} y2={95} w1={8.4} w2={6} color={skin} />
                <Shoe x={45} y={96} flip />
              </g>
              {/* Right Leg pivots from hip */}
              <g style={jStyle("67px 63px", "humanJackLegR 0.9s cubic-bezier(0.45,0.05,0.55,0.95) infinite")}>
                <Limb x1={67} y1={63} x2={71} y2={81} w1={11.5} w2={8.5} color={shorts} />
                <Limb x1={71} y1={81} x2={73} y2={95} w1={8.4} w2={6} color={skin} />
                <Shoe x={75} y={96} />
              </g>
              {/* Left Arm swings from shoulder */}
              <g style={jStyle("46px 35px", "humanJackArmL 0.9s cubic-bezier(0.45,0.05,0.55,0.95) infinite")}>
                <Limb x1={46} y1={35} x2={34} y2={51} w1={8.2} w2={6.2} color={skin} />
                <Limb x1={34} y1={51} x2={28} y2={66} w1={6.2} w2={4.8} color={skin} />
              </g>
              {/* Right Arm swings from shoulder */}
              <g style={jStyle("74px 35px", "humanJackArmR 0.9s cubic-bezier(0.45,0.05,0.55,0.95) infinite")}>
                <Limb x1={74} y1={35} x2={86} y2={51} w1={8.2} w2={6.2} color={skin} />
                <Limb x1={86} y1={51} x2={92} y2={66} w1={6.2} w2={4.8} color={skin} />
              </g>
              {/* Organic athletic torso (V-taper with curved shoulders & waist) */}
              <path
                d="M 46 31 C 50 28, 70 28, 74 31 C 78 34, 77 41, 74 46 L 70 61 C 69 65, 51 65, 50 61 L 46 46 C 43 41, 42 34, 46 31 Z"
                fill={shirt}
              />
              {/* Subtle athletic jersey collar + center stripe */}
              <path d="M 55 30 Q 60 35 65 30" stroke="rgba(255,255,255,0.45)" strokeWidth="1.5" fill="none" />
              {/* Rounded athletic shorts */}
              <path
                d="M 49 58 L 71 58 C 72 62, 72 67, 68 69 L 61 69 L 60 66 L 59 69 L 52 69 C 48 67, 48 62, 49 58 Z"
                fill={shorts}
              />
              {/* Neck + Head */}
              <rect x="56.5" y="24" width="7" height="7" rx="3.5" fill={skin} />
              {renderHead(60, 18.5, 9.2)}
            </g>
          </g>
        );
    }
  };

  const idleAnim =
    !active && floatIdle
      ? { animation: "humanFloat 3.4s ease-in-out infinite" }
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
          } bg-radial from-cyan-400/25 via-indigo-500/10 to-transparent pointer-events-none`}
          style={{ animation: "exAuraPulse 2s ease-in-out infinite" }}
        />
      )}
      <svg
        viewBox="0 0 120 110"
        className={`${
          frameless ? "w-[86%] h-[86%]" : "w-[88%] h-[88%]"
        } relative z-10 drop-shadow-[0_10px_22px_rgba(6,182,212,0.35)]`}
        style={idleAnim}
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
            <stop offset="0%" stopColor="rgba(34,211,238,0.42)" />
            <stop offset="100%" stopColor="rgba(34,211,238,0)" />
          </radialGradient>
        </defs>
        {renderFigure()}
      </svg>
    </div>
  );
}
