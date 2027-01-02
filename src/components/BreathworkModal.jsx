import React, { useState, useEffect, useRef } from "react";
import { X, Play, Pause, RotateCcw, Wind } from "lucide-react";
import { BREATH_PHASES } from "../data/fitnessDisciplines";
import { useDialogA11y } from "../utils/useDialogA11y";

export default function BreathworkModal({ open, onClose, isLight = false }) {
  const [running, setRunning] = useState(false);
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [secLeft, setSecLeft] = useState(BREATH_PHASES[0].seconds);
  const [cycles, setCycles] = useState(0);

  const phaseRef = useRef(phaseIdx);
  const secRef = useRef(secLeft);
  useEffect(() => {
    phaseRef.current = phaseIdx;
    secRef.current = secLeft;
  }, [phaseIdx, secLeft]);

  useEffect(() => {
    if (!open || !running) return;
    const id = setInterval(() => {
      if (secRef.current <= 1) {
        const nextIdx = (phaseRef.current + 1) % BREATH_PHASES.length;
        phaseRef.current = nextIdx;
        secRef.current = BREATH_PHASES[nextIdx].seconds;
        setPhaseIdx(nextIdx);
        setSecLeft(BREATH_PHASES[nextIdx].seconds);
        if (nextIdx === 0) {
          setCycles((c) => c + 1);
        }
      } else {
        const nextSec = secRef.current - 1;
        secRef.current = nextSec;
        setSecLeft(nextSec);
      }
    }, 1000);
    return () => clearInterval(id);
  }, [open, running]);

  const dialogRef = useDialogA11y(open, onClose);

  if (!open) return null;

  const phase = BREATH_PHASES[phaseIdx];
  const safeScale = phase.scale > 1 ? 1.14 : 0.86;

  const handleReset = () => {
    setRunning(false);
    phaseRef.current = 0;
    secRef.current = BREATH_PHASES[0].seconds;
    setPhaseIdx(0);
    setSecLeft(BREATH_PHASES[0].seconds);
    setCycles(0);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4 animate-modal-backdrop"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label="Box Breathing"
        onClick={(e) => e.stopPropagation()}
        className={`w-full max-w-md max-h-[90dvh] overflow-y-auto rounded-3xl border p-5 sm:p-6 shadow-2xl space-y-5 animate-modal-spring outline-none ${
          isLight
            ? "bg-white border-slate-200 text-slate-900"
            : "bg-slate-950/95 border-white/15 text-white"
        }`}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 text-white flex items-center justify-center shadow">
              <Wind className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-black leading-tight">Box Breathing</h3>
              <p className={`text-[11px] font-semibold ${isLight ? "text-slate-500" : "text-slate-400"}`}>
                4-4-4-4 Pacer • {cycles} {cycles === 1 ? "cycle" : "cycles"} completed
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className={`p-2 rounded-xl transition ${isLight ? "hover:bg-slate-100" : "hover:bg-white/10"}`}
            aria-label="Close breathwork pacer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Animated Breathing Orb with Organic Halo, Orbiting Ring & Particles */}
        <div className="flex flex-col items-center justify-center py-4 overflow-hidden">
          <div className="relative w-52 h-52 sm:w-56 sm:h-56 flex items-center justify-center">
            {/* Outer ambient drifting halo */}
            <div
              className={`absolute inset-0 rounded-full bg-gradient-to-br ${phase.color} opacity-15 blur-2xl transition-transform duration-1000 ease-in-out`}
              style={{ transform: `scale(${running ? safeScale * 1.08 : 0.88})` }}
            />
            {/* Secondary pulsing ring */}
            <div
              className={`absolute inset-3 rounded-full border border-cyan-400/25 transition-transform duration-1000 ease-in-out`}
              style={{
                transform: `scale(${running ? safeScale * 1.04 : 0.9})`,
                animation: running ? "breathRingOrbit 12s linear infinite" : undefined,
              }}
            >
              <span className="absolute -top-1 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-cyan-300 shadow-[0_0_10px_rgba(34,211,238,0.9)]" />
            </div>
            {/* Drifting ambient particles */}
            {[
              "top-4 left-8",
              "top-10 right-6",
              "bottom-8 left-6",
              "bottom-4 right-10",
            ].map((pos, idx) => (
              <span
                key={pos}
                className={`absolute ${pos} w-1.5 h-1.5 rounded-full bg-cyan-300/70 pointer-events-none`}
                style={
                  running
                    ? {
                        animation: `breathParticleFloat ${3.2 + idx * 0.5}s ease-in-out ${idx * 0.4}s infinite`,
                      }
                    : { opacity: 0.25 }
                }
              />
            ))}
            {/* Inner glow aura */}
            <div
              className={`absolute inset-6 rounded-full bg-gradient-to-br ${phase.color} opacity-25 blur-xl transition-transform duration-1000 ease-in-out`}
              style={{ transform: `scale(${running ? safeScale : 0.92})` }}
            />
            {/* Main breathing core orb */}
            <div
              className={`w-32 h-32 sm:w-36 sm:h-36 rounded-full bg-gradient-to-br ${phase.color} shadow-2xl ring-4 ring-white/15 flex flex-col items-center justify-center text-white transition-transform duration-1000 ease-in-out relative z-10`}
              style={{ transform: `scale(${running ? safeScale : 0.92})` }}
            >
              <span
                key={phase.label}
                className="text-xs font-extrabold uppercase tracking-widest opacity-95 animate-badge-pop"
              >
                {phase.label}
              </span>
              <span className="text-4xl font-black tabular-nums leading-none mt-1">{secLeft}s</span>
            </div>
          </div>
          <p className={`text-xs font-semibold text-center mt-4 transition-opacity duration-300 ${isLight ? "text-slate-600" : "text-slate-300"}`}>
            {running ? phase.hint : "Press Start to begin a calm 4-second breathing cycle"}
          </p>
        </div>

        {/* Phase Strip */}
        <div className="grid grid-cols-4 gap-1.5">
          {BREATH_PHASES.map((p, i) => (
            <div
              key={`${p.label}-${i}`}
              className={`py-1.5 rounded-xl text-center text-[10px] font-extrabold border transition ${
                i === phaseIdx
                  ? `bg-gradient-to-r ${p.color} text-white border-transparent shadow`
                  : isLight
                  ? "bg-slate-50 border-slate-200 text-slate-500"
                  : "bg-white/5 border-white/10 text-slate-400"
              }`}
            >
              {p.label}
            </div>
          ))}
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setRunning((v) => !v)}
            className="flex-1 py-3 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg hover:opacity-95 transition"
          >
            {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
            {running ? "Pause" : "Start Session"}
          </button>
          <button
            type="button"
            onClick={handleReset}
            className={`px-4 py-3 rounded-2xl border font-bold text-sm flex items-center justify-center transition ${
              isLight ? "bg-slate-100 border-slate-200 hover:bg-slate-200" : "bg-white/10 border-white/10 hover:bg-white/15"
            }`}
            title="Reset"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
