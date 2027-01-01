import React, { useId, useState } from "react";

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
  // Slightly bowed outer curve for organic muscle silhouette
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
      <path
        d="M -4.6 0.6 Q -4.8 -3.4 0.8 -3.2 L 6.2 -1.2 Q 8.2 -0.4 7.8 1.5 Z"
        fill="#06b6d4"
      />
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
        stroke={isLight ? "rgba(15,23,42,0.16)" : "rgba(148,163,184,0.22)"}
        strokeWidth="1.2"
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
  const glowGrad = `glow_${rawId}`;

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
  const renderHead = (cx, cy, r = 8.8, profile = "front") => (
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
    switch (pose) {
      case "pushups":
        return (
          <g>
            <FloorStage
              cx={62}
              y={90}
              rx={46}
              lineHalfW={52}
              matGrad={matGrad}
              shadowAnim="rigPushShadow 2.2s ease-in-out infinite"
              active={active}
              isLight={isLight}
            />
            {/* Body pivots as a rigid plank from the planted toes (18, 86) */}
            <g style={jStyle("18px 86px", "rigPushBody 2.2s infinite")}>
              {/* Far leg */}
              <Limb x1={42} y1={68} x2={20} y2={85} w1={9.6} w2={6} color={shortsFar} />
              {/* Far supporting arm (nested shoulder -> elbow -> wrist stays locked) */}
              <g style={jStyle("80px 52px", "rigPushUpperArm 2.2s infinite")}>
                <Limb x1={80} y1={52} x2={82} y2={69} w1={7.4} w2={5.8} color={skinFar} />
                <g style={jStyle("82px 69px", "rigPushForearm 2.2s infinite")}>
                  <Limb x1={82} y1={69} x2={84} y2={86} w1={5.8} w2={4.8} color={skinFar} />
                </g>
              </g>
              {/* Sculpted torso */}
              <path
                d="M 86 46 C 89 51, 86 58, 79 60 L 42 69 C 35 70, 32 64, 34 58 L 76 45 C 80 44, 83 44, 86 46 Z"
                fill={shirt}
              />
              {/* Pectoral / anterior delt highlight */}
              <ellipse
                cx="74"
                cy="54"
                rx="7.5"
                ry="4.2"
                transform="rotate(-14 74 54)"
                fill={muscle}
                style={muscleBadgeStyle("exMuscleGlow 2.2s ease-in-out infinite")}
              />
              {/* Core bracing strip */}
              <ellipse
                cx="56"
                cy="60"
                rx="8"
                ry="3"
                transform="rotate(-14 56 60)"
                fill={muscle}
                style={muscleBadgeStyle("exMuscleGlow 2.2s ease-in-out infinite")}
              />
              {/* Shorts */}
              <path d="M 46 57 L 31 61 C 28 63, 28 69, 32 71 L 47 69 Z" fill={shorts} />
              {/* Near leg */}
              <Limb x1={38} y1={67} x2={28} y2={76} w1={10.2} w2={8} color={shorts} />
              <Limb x1={28} y1={76} x2={18} y2={86} w1={7.8} w2={5.6} color={skin} />
              <Shoe x={17} y={86.5} flip angle={-10} />
              {/* Neck + head */}
              <Limb x1={82} y1={48} x2={91} y2={41} w1={6.6} w2={5.8} color={skin} />
              {renderHead(94, 39, 8.4, "side")}
              {/* Near arm (shoulder -> elbow -> wrist hierarchy with triceps glow) */}
              <g style={jStyle("78px 54px", "rigPushUpperArm 2.2s infinite")}>
                <Limb
                  x1={78}
                  y1={54}
                  x2={76}
                  y2={70}
                  w1={8.6}
                  w2={6.4}
                  color={skin}
                  muscleGlow
                  muscleColor="#38bdf8"
                  active={active}
                  muscleAnim="exMuscleGlow 2.2s ease-in-out infinite"
                />
                <g style={jStyle("76px 70px", "rigPushForearm 2.2s infinite")}>
                  <Limb x1={76} y1={70} x2={79} y2={86.5} w1={6.4} w2={5} color={skin} />
                  <ellipse cx="81" cy="88" rx="4.6" ry="2.2" fill={skin} />
                </g>
              </g>
            </g>
          </g>
        );

      case "squats":
        return (
          <g>
            <FloorStage
              cx={60}
              y={96}
              rx={32}
              lineHalfW={46}
              matGrad={matGrad}
              shadowAnim="rigSquatShadow 2.4s ease-in-out infinite"
              active={active}
              isLight={isLight}
            />
            {/* Planted far foot stays anchored at (62, 93) */}
            <g>
              {/* Hip assembly lowers along realistic squat path */}
              <g style={jStyle("56px 62px", "rigSquatHip 2.4s infinite")}>
                {/* Far leg: thigh rotates, shin counter-rotates so ankle tracks planted floor */}
                <g style={jStyle("54px 61px", "rigSquatThigh 2.4s infinite")}>
                  <Limb x1={54} y1={61} x2={56} y2={78} w1={10.8} w2={8.2} color={shortsFar} />
                  <g style={jStyle("56px 78px", "rigSquatShin 2.4s infinite")}>
                    <Limb x1={56} y1={78} x2={58} y2={93} w1={7.8} w2={5.6} color={skinFar} />
                  </g>
                </g>
                {/* Torso pivots forward at hip to balance center of mass over midfoot */}
                <g style={jStyle("52px 60px", "rigSquatTorso 2.4s infinite")}>
                  {/* Far arm */}
                  <g style={jStyle("56px 38px", "rigSquatArm 2.4s infinite")}>
                    <Limb x1={56} y1={38} x2={56} y2={52} w1={7.2} w2={5.6} color={skinFar} />
                    <g style={jStyle("56px 52px", "rigSquatForearm 2.4s infinite")}>
                      <Limb x1={56} y1={52} x2={56} y2={64} w1={5.4} w2={4.4} color={skinFar} />
                    </g>
                  </g>
                  {/* Sculpted athletic torso */}
                  <path
                    d="M 48 29 C 56 27, 63 31, 62 39 L 58 61 C 56 65, 44 64, 43 59 L 45 35 C 46 31, 47 30, 48 29 Z"
                    fill={shirt}
                  />
                  {/* Core engagement highlight */}
                  <ellipse
                    cx="53"
                    cy="50"
                    rx="4.2"
                    ry="7.5"
                    fill={muscle}
                    style={muscleBadgeStyle("exMuscleGlow 2.4s ease-in-out infinite")}
                  />
                  {/* Shorts + glutes highlight */}
                  <path
                    d="M 43 56 C 45 54, 57 56, 59 60 L 58 69 C 54 71, 43 70, 41 65 Z"
                    fill={shorts}
                  />
                  <ellipse
                    cx="44.5"
                    cy="61"
                    rx="4.8"
                    ry="4.2"
                    fill="#34d399"
                    style={muscleBadgeStyle("exMuscleGlow 2.4s ease-in-out infinite")}
                  />
                  {/* Near arm */}
                  <g style={jStyle("53px 38px", "rigSquatArm 2.4s infinite")}>
                    <Limb x1={53} y1={38} x2={53} y2={52} w1={8} w2={6} color={skin} />
                    <g style={jStyle("53px 52px", "rigSquatForearm 2.4s infinite")}>
                      <Limb x1={53} y1={52} x2={53} y2={65} w1={5.8} w2={4.6} color={skin} />
                    </g>
                  </g>
                  {/* Neck + head */}
                  <rect x="50" y="22.5" width="6.2" height="6.8" rx="3" fill={skin} />
                  {renderHead(55, 19, 8.8, "side")}
                </g>
                {/* Near leg with glowing quads */}
                <g style={jStyle("51px 62px", "rigSquatThigh 2.4s infinite")}>
                  <Limb
                    x1={51}
                    y1={62}
                    x2={53}
                    y2={79}
                    w1={11.8}
                    w2={8.8}
                    color={shorts}
                    muscleGlow
                    muscleColor="#22d3ee"
                    active={active}
                    muscleAnim="exMuscleGlow 2.4s ease-in-out infinite"
                  />
                  <g style={jStyle("53px 79px", "rigSquatShin 2.4s infinite")}>
                    <Limb x1={53} y1={79} x2={56} y2={93} w1={8.4} w2={6} color={skin} />
                  </g>
                </g>
              </g>
              {/* Grounded shoes on visible floor line */}
              <Shoe x={61} y={93.5} />
              <Shoe x={58} y={93.8} />
            </g>
          </g>
        );

      case "lunges":
        return (
          <g>
            <FloorStage
              cx={60}
              y={96}
              rx={38}
              lineHalfW={48}
              matGrad={matGrad}
              shadowAnim="rigLungeShadow 2.3s ease-in-out infinite"
              active={active}
              isLight={isLight}
            />
            <g style={jStyle("60px 62px", "rigLungeHip 2.3s infinite")}>
              {/* Back leg */}
              <g style={jStyle("53px 61px", "rigLungeBackThigh 2.3s infinite")}>
                <Limb x1={53} y1={61} x2={38} y2={78} w1={10.5} w2={7.8} color={shortsFar} />
                <g style={jStyle("38px 78px", "rigLungeBackShin 2.3s infinite")}>
                  <Limb x1={38} y1={78} x2={26} y2={92} w1={7.8} w2={5.4} color={skinFar} />
                  <Shoe x={24} y={93} flip angle={-14} />
                </g>
              </g>
              {/* Torso */}
              <path
                d="M 50 30 C 58 28, 65 31, 66 37 L 64 60 C 62 64, 51 64, 49 59 L 47 37 C 47 33, 48 31, 50 30 Z"
                fill={shirt}
              />
              <path
                d="M 48 56 L 65 56 C 67 59, 66 67, 63 69 L 48 68 C 46 66, 46 59, 48 56 Z"
                fill={shorts}
              />
              <ellipse
                cx="50"
                cy="61"
                rx="4.5"
                ry="4"
                fill="#34d399"
                style={muscleBadgeStyle("exMuscleGlow 2.3s ease-in-out infinite")}
              />
              {/* Front leg with glowing quad */}
              <g style={jStyle("60px 62px", "rigLungeFrontThigh 2.3s infinite")}>
                <Limb
                  x1={60}
                  y1={62}
                  x2={79}
                  y2={74}
                  w1={11.8}
                  w2={8.6}
                  color={shorts}
                  muscleGlow
                  muscleColor="#22d3ee"
                  active={active}
                  muscleAnim="exMuscleGlow 2.3s ease-in-out infinite"
                />
                <g style={jStyle("79px 74px", "rigLungeFrontShin 2.3s infinite")}>
                  <Limb x1={79} y1={74} x2={82} y2={92} w1={8.4} w2={6} color={skin} />
                  <Shoe x={85} y={93} />
                </g>
              </g>
              {/* Balanced arms */}
              <Limb x1={50} y1={38} x2={38} y2={53} w1={7.2} w2={5.2} color={skinFar} />
              <Limb x1={63} y1={38} x2={76} y2={51} w1={7.8} w2={5.6} color={skin} />
              <rect x="54" y="23" width="6.2" height="6.8" rx="3" fill={skin} />
              {renderHead(57, 19, 8.8, "side")}
            </g>
          </g>
        );

      case "plank":
        return (
          <g>
            <FloorStage
              cx={62}
              y={90}
              rx={46}
              lineHalfW={52}
              matGrad={matGrad}
              shadowAnim="rigPlankShadow 2.8s ease-in-out infinite"
              active={active}
              isLight={isLight}
            />
            <g style={jStyle("60px 70px", "rigPlankBreath 2.8s ease-in-out infinite")}>
              <Limb x1={32} y1={68} x2={16} y2={84} w1={9.8} w2={6.2} color={shortsFar} />
              <path
                d="M 85 51 C 88 56, 86 63, 79 64 L 34 70 C 28 70, 27 64, 30 58 L 76 49 C 80 48, 83 49, 85 51 Z"
                fill={shirt}
              />
              {/* Glowing core tension strip */}
              <ellipse
                cx="56"
                cy="62"
                rx="14"
                ry="3.8"
                transform="rotate(-9 56 62)"
                fill={muscle}
                style={muscleBadgeStyle("exMuscleGlow 2.8s ease-in-out infinite")}
              />
              <path d="M 45 57 L 30 60 C 28 63, 28 69, 32 71 L 46 69 Z" fill={shorts} />
              <Limb x1={32} y1={68} x2={15} y2={86} w1={10.2} w2={6.6} color={skin} />
              <Shoe x={15} y={86.8} flip angle={-10} />
              {/* Forearm anchored to floor */}
              <Limb x1={80} y1={56} x2={78} y2={83} w1={8.4} w2={6.2} color={skin} />
              <Limb x1={78} y1={83} x2={97} y2={85} w1={6.2} w2={5.2} color={skin} />
              {renderHead(93, 46, 8.4, "side")}
            </g>
          </g>
        );

      case "crunches":
        return (
          <g>
            <FloorStage
              cx={62}
              y={90}
              rx={46}
              lineHalfW={52}
              matGrad={matGrad}
              active={active}
              isLight={isLight}
            />
            {/* Planted bent legs */}
            <Limb x1={59} y1={78} x2={79} y2={54} w1={11.4} w2={8.4} color={shorts} />
            <Limb x1={79} y1={54} x2={94} y2={85} w1={8.4} w2={5.8} color={skin} />
            <Shoe x={97} y={86.2} />
            {/* Torso curls smoothly with abs highlight */}
            <g style={jStyle("57px 79px", "rigCrunchTorso 2.2s infinite")}>
              <path
                d="M 34 50 C 39 43, 47 42, 51 48 L 63 73 C 64 78, 55 84, 49 80 L 35 57 C 33 54, 33 52, 34 50 Z"
                fill={shirt}
              />
              <ellipse
                cx="50"
                cy="65"
                rx="6.2"
                ry="8.5"
                transform="rotate(-24 50 65)"
                fill={muscle}
                style={muscleBadgeStyle("exMuscleGlow 2.2s ease-in-out infinite")}
              />
              <path d="M 48 72 L 63 72 L 65 84 L 46 84 Z" fill={shorts} />
              <g style={jStyle("42px 52px", "rigCrunchArm 2.2s infinite")}>
                <Limb x1={42} y1={52} x2={58} y2={44} w1={7.4} w2={5.4} color={skin} />
              </g>
              {renderHead(32, 40, 8.6, "side")}
            </g>
          </g>
        );

      case "back_superman":
        return (
          <g>
            <FloorStage
              cx={62}
              y={90}
              rx={46}
              lineHalfW={52}
              matGrad={matGrad}
              active={active}
              isLight={isLight}
            />
            {/* Hip anchor stays grounded while legs and torso arch in sync */}
            <g style={jStyle("52px 74px", "rigSupermanLegs 2.4s infinite")}>
              <Limb
                x1={50}
                y1={74}
                x2={18}
                y2={62}
                w1={10.2}
                w2={6.4}
                color={skin}
                muscleGlow
                muscleColor="#34d399"
                active={active}
                muscleAnim="exMuscleGlow 2.4s ease-in-out infinite"
              />
              <Shoe x={16} y={61} flip angle={20} />
            </g>
            <g style={jStyle("56px 72px", "rigSupermanTorso 2.4s infinite")}>
              <path d="M 44 66 Q 60 80 84 60 L 80 50 Q 60 66 46 58 Z" fill={shirt} />
              <ellipse
                cx="64"
                cy="62"
                rx="9"
                ry="3.6"
                transform="rotate(-14 64 62)"
                fill="#34d399"
                style={muscleBadgeStyle("exMuscleGlow 2.4s ease-in-out infinite")}
              />
              <Limb x1={81} y1={56} x2={104} y2={44} w1={7.8} w2={5.4} color={skin} />
              {renderHead(87, 45, 8.4, "side")}
            </g>
          </g>
        );

      case "mountain_climbers":
        return (
          <g>
            <FloorStage
              cx={62}
              y={91}
              rx={48}
              lineHalfW={52}
              matGrad={matGrad}
              active={active}
              isLight={isLight}
            />
            {/* Far leg drives alternately via hip -> knee hierarchy */}
            <g style={jStyle("44px 64px", "rigClimbHipR 0.9s ease-in-out infinite")}>
              <Limb x1={44} y1={64} x2={30} y2={76} w1={10} w2={7.6} color={shortsFar} />
              <g style={jStyle("30px 76px", "rigClimbKneeR 0.9s ease-in-out infinite")}>
                <Limb x1={30} y1={76} x2={18} y2={88} w1={7.4} w2={5.6} color={skinFar} />
                <Shoe x={17} y={88.5} flip />
              </g>
            </g>
            {/* Torso with core highlight */}
            <path
              d="M 85 45 C 88 50, 86 57, 79 59 L 38 67 C 33 68, 32 61, 35 55 L 77 44 C 81 43, 83 44, 85 45 Z"
              fill={shirt}
            />
            <ellipse
              cx="57"
              cy="59"
              rx="11"
              ry="3.4"
              transform="rotate(-11 57 59)"
              fill={muscle}
              style={muscleBadgeStyle("exMuscleGlow 0.9s ease-in-out infinite")}
            />
            {/* Near leg drives alternately */}
            <g style={jStyle("44px 64px", "rigClimbHipL 0.9s ease-in-out infinite")}>
              <Limb x1={44} y1={64} x2={30} y2={76} w1={10.8} w2={8} color={shorts} />
              <g style={jStyle("30px 76px", "rigClimbKneeL 0.9s ease-in-out infinite")}>
                <Limb x1={30} y1={76} x2={18} y2={88} w1={7.8} w2={5.8} color={skin} />
                <Shoe x={18} y={88.5} flip />
              </g>
            </g>
            {/* Locked supporting arm */}
            <Limb x1={80} y1={52} x2={84} y2={87} w1={8.4} w2={5.6} color={skin} />
            <ellipse cx="86" cy="88.5" rx="4.4" ry="2.2" fill={skin} />
            {renderHead(91, 37, 8.4, "side")}
          </g>
        );

      case "stretch":
        return (
          <g>
            <FloorStage
              cx={62}
              y={92}
              rx={44}
              lineHalfW={50}
              matGrad={matGrad}
              active={active}
              isLight={isLight}
            />
            <Limb
              x1={46}
              y1={80}
              x2={20}
              y2={84}
              w1={11.2}
              w2={6.8}
              color={shorts}
              muscleGlow
              muscleColor="#34d399"
              active={active}
              muscleAnim="exMuscleGlow 3.2s ease-in-out infinite"
            />
            <Shoe x={18} y={84.5} flip angle={-8} />
            <g style={jStyle("45px 78px", "rigStretchTorso 3.2s ease-in-out infinite")}>
              <path d="M 42 78 Q 62 76 76 46 L 66 42 Q 54 66 38 68 Z" fill={shirt} />
              <g style={jStyle("72px 48px", "rigStretchArm 3.2s ease-in-out infinite")}>
                <Limb x1={72} y1={48} x2={84} y2={84} w1={7.8} w2={5.6} color={skin} />
              </g>
              {renderHead(82, 34, 8.6, "side")}
            </g>
          </g>
        );

      case "burpees":
        return (
          <g>
            <FloorStage
              cx={60}
              y={98}
              rx={32}
              lineHalfW={46}
              matGrad={matGrad}
              shadowAnim="rigBurpeeShadow 1.9s ease-in-out infinite"
              active={active}
              isLight={isLight}
            />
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
              <path
                d="M 46 31 C 50 28, 70 28, 74 31 C 78 34, 77 41, 74 46 L 70 61 C 69 65, 51 65, 50 61 L 46 46 C 43 41, 42 34, 46 31 Z"
                fill={shirt}
              />
              <ellipse
                cx="60"
                cy="45"
                rx="9"
                ry="8"
                fill={muscle}
                style={muscleBadgeStyle("exMuscleGlow 1.9s ease-in-out infinite")}
              />
              <path
                d="M 49 58 L 71 58 C 72 62, 72 67, 68 69 L 61 69 L 60 66 L 59 69 L 52 69 C 48 67, 48 62, 49 58 Z"
                fill={shorts}
              />
              <rect x="56.5" y="24" width="7" height="7" rx="3.5" fill={skin} />
              {renderHead(60, 18.5, 9, "front")}
            </g>
          </g>
        );

      case "jumping_jacks":
      default:
        return (
          <g>
            <FloorStage
              cx={60}
              y={98}
              rx={30}
              lineHalfW={44}
              matGrad={matGrad}
              shadowAnim="rigJackShadow 0.92s ease-in-out infinite"
              active={active}
              isLight={isLight}
            />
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
              <path
                d="M 46 31 C 50 28, 70 28, 74 31 C 78 34, 77 41, 74 46 L 70 61 C 69 65, 51 65, 50 61 L 46 46 C 43 41, 42 34, 46 31 Z"
                fill={shirt}
              />
              <ellipse
                cx="60"
                cy="42"
                rx="9.5"
                ry="5"
                fill={muscle}
                style={muscleBadgeStyle("exMuscleGlow 0.92s ease-in-out infinite")}
              />
              <path d="M 55 30 Q 60 35 65 30" stroke="rgba(255,255,255,0.45)" strokeWidth="1.5" fill="none" />
              <path
                d="M 49 58 L 71 58 C 72 62, 72 67, 68 69 L 61 69 L 60 66 L 59 69 L 52 69 C 48 67, 48 62, 49 58 Z"
                fill={shorts}
              />
              <rect x="56.5" y="24" width="7" height="7" rx="3.5" fill={skin} />
              {renderHead(60, 18.5, 9, "front")}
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
        aria-label={`${pose.replace(/_/g, " ")} exercise animation`}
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
