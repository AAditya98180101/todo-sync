import React, { useState } from "react";
import { Bell, BellOff, Play, Smartphone, Volume2, VolumeX } from "lucide-react";
import {
  ALERT_SOUNDS,
  loadSoundSettings,
  playSoundById,
  saveSoundSettings,
  triggerAlertVibration,
} from "../utils/audio";

export default function SoundSettingsPanel({
  isLight = false,
  notifPerm = "default",
  onRequestAlerts,
  className = "",
}) {
  const [settings, setSettings] = useState(() => loadSoundSettings());
  const [testingId, setTestingId] = useState("");

  const update = (patch) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      saveSoundSettings(next);
      return next;
    });
  };

  const previewSound = (id) => {
    setTestingId(id);
    playSoundById(id, Math.max(25, settings.volume));
    triggerAlertVibration([80]);
    setTimeout(() => setTestingId((cur) => (cur === id ? "" : cur)), 650);
  };

  const cardSurface = isLight
    ? "bg-slate-50 border-slate-200 text-slate-800"
    : "bg-white/[0.04] border-white/10 text-white";
  const subText = isLight ? "text-slate-500" : "text-slate-400";

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Header + Master Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-xs font-extrabold uppercase tracking-wider opacity-70 flex items-center gap-2">
            <Volume2 className="w-4 h-4 text-cyan-500" /> Alarm Sound &amp; Alert Options
          </div>
          <p className={`text-[11px] mt-0.5 ${subText}`}>
            Choose your ringtone, workout timer beep, volume, vibration, and snooze timer.
          </p>
        </div>

        <button
          type="button"
          onClick={() => update({ alertsEnabled: !settings.alertsEnabled })}
          className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border flex items-center gap-1.5 transition ${
            settings.alertsEnabled
              ? isLight
                ? "bg-emerald-100 border-emerald-300 text-emerald-800"
                : "bg-emerald-500/20 border-emerald-500/35 text-emerald-300"
              : isLight
              ? "bg-slate-200 border-slate-300 text-slate-700"
              : "bg-white/10 border-white/15 text-slate-300"
          }`}
        >
          {settings.alertsEnabled ? <Bell className="w-3.5 h-3.5" /> : <BellOff className="w-3.5 h-3.5" />}
          {settings.alertsEnabled ? "Sounds On" : "Muted"}
        </button>
      </div>

      {/* Volume Slider */}
      <div className={`rounded-2xl border p-3.5 space-y-2 ${cardSurface}`}>
        <div className="flex items-center justify-between text-xs font-bold">
          <span className="flex items-center gap-2">
            {settings.volume === 0 ? (
              <VolumeX className="w-4 h-4 text-rose-500" />
            ) : (
              <Volume2 className="w-4 h-4 text-cyan-500" />
            )}
            Master Alert Volume
          </span>
          <span className="font-black text-cyan-500 tabular-nums">{settings.volume}%</span>
        </div>
        <input
          type="range"
          min="0"
          max="100"
          step="5"
          value={settings.volume}
          onChange={(e) => update({ volume: Number(e.target.value) })}
          className="w-full accent-cyan-500 cursor-pointer"
        />
      </div>

      {/* Task & Reminder Alarm Sound Grid */}
      <div className="space-y-2">
        <div className="text-[11px] font-extrabold uppercase tracking-wider opacity-70">
          Task Alarm &amp; Reminder Tone
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {ALERT_SOUNDS.map((sound) => {
            const active = settings.alarmSoundId === sound.id;
            return (
              <div
                key={sound.id}
                onClick={() => {
                  update({ alarmSoundId: sound.id });
                  previewSound(sound.id);
                }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    update({ alarmSoundId: sound.id });
                    previewSound(sound.id);
                  }
                }}
                className={`p-2.5 rounded-2xl border cursor-pointer transition flex flex-col justify-between gap-1.5 ${
                  active
                    ? "bg-gradient-to-br from-cyan-500/20 to-indigo-500/20 border-cyan-400 shadow-sm"
                    : cardSurface + " hover:border-cyan-400/50"
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-black truncate">{sound.name}</span>
                  <Play
                    className={`w-3 h-3 shrink-0 transition ${
                      testingId === sound.id ? "text-emerald-400 scale-125" : active ? "text-cyan-400" : "opacity-50"
                    }`}
                  />
                </div>
                <span className={`text-[10px] truncate ${subText}`}>{sound.desc}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Workout & Focus Timer Tone */}
      <div className="space-y-2">
        <div className="text-[11px] font-extrabold uppercase tracking-wider opacity-70">
          Workout &amp; Focus Timer Beep
        </div>
        <div className="flex flex-wrap gap-1.5">
          {ALERT_SOUNDS.map((sound) => {
            const active = settings.workoutSoundId === sound.id;
            return (
              <button
                key={sound.id}
                type="button"
                onClick={() => {
                  update({ workoutSoundId: sound.id });
                  previewSound(sound.id);
                }}
                className={`px-3 py-1.5 rounded-xl text-[11px] font-bold border transition ${
                  active
                    ? "bg-gradient-to-r from-emerald-500 to-teal-500 text-white border-transparent shadow"
                    : cardSurface + " hover:border-emerald-400/50"
                }`}
              >
                {sound.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Extra Alert Options */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        <button
          type="button"
          onClick={() => update({ vibrate: !settings.vibrate })}
          className={`p-3 rounded-2xl border flex items-center justify-between text-xs font-bold transition ${
            settings.vibrate
              ? isLight
                ? "bg-violet-100 border-violet-300 text-violet-900"
                : "bg-violet-500/20 border-violet-400/35 text-violet-200"
              : cardSurface
          }`}
        >
          <span className="flex items-center gap-1.5">
            <Smartphone className="w-3.5 h-3.5" /> Vibration
          </span>
          <span className="text-[10px] font-black">{settings.vibrate ? "ON" : "OFF"}</span>
        </button>

        <div className={`p-3 rounded-2xl border flex items-center justify-between gap-2 text-xs font-bold ${cardSurface}`}>
          <span>Snooze</span>
          <div className="flex gap-1">
            {[5, 10, 15].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => update({ snoozeMins: m })}
                className={`px-2 py-0.5 rounded-lg text-[10px] font-black transition ${
                  settings.snoozeMins === m
                    ? "bg-cyan-500 text-slate-950"
                    : isLight
                    ? "bg-slate-200 text-slate-700"
                    : "bg-white/10 text-slate-300"
                }`}
              >
                {m}m
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={onRequestAlerts}
          className={`p-3 rounded-2xl border flex items-center justify-between text-xs font-bold transition ${
            notifPerm === "granted"
              ? isLight
                ? "bg-emerald-100 border-emerald-300 text-emerald-900"
                : "bg-emerald-500/20 border-emerald-400/35 text-emerald-300"
              : cardSurface + " hover:border-amber-400/50"
          }`}
        >
          <span className="flex items-center gap-1.5">
            <Bell className="w-3.5 h-3.5" /> Push Alerts
          </span>
          <span className="text-[10px] font-black">{notifPerm === "granted" ? "Allowed" : "Enable"}</span>
        </button>
      </div>
    </div>
  );
}
