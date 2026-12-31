let sharedCtx = null;

const SOUND_SETTINGS_KEY = "todo_sync_sound_settings_v1";

export const ALERT_SOUNDS = [
  {
    id: "chime",
    name: "Classic Chime",
    desc: "Bright rising triad",
    notes: [523.25, 659.25, 783.99, 1046.5],
    type: "triangle",
    step: 0.13,
    dur: 0.34,
  },
  {
    id: "bell",
    name: "Zen Bell",
    desc: "Deep resonant gong",
    notes: [392.0, 783.99, 587.33],
    type: "sine",
    step: 0.22,
    dur: 0.65,
  },
  {
    id: "sunrise",
    name: "Morning Sunrise",
    desc: "Warm uplifting melody",
    notes: [440, 554.37, 659.25, 880, 1108.73],
    type: "sine",
    step: 0.14,
    dur: 0.38,
  },
  {
    id: "radar",
    name: "Digital Radar",
    desc: "Crisp double-pulse alert",
    notes: [987.77, 1318.5, 987.77, 1318.5],
    type: "square",
    step: 0.11,
    dur: 0.14,
  },
  {
    id: "pulse",
    name: "Energy Pulse",
    desc: "Fast athletic interval",
    notes: [440, 659.25, 880, 659.25, 1046.5],
    type: "sawtooth",
    step: 0.09,
    dur: 0.18,
  },
  {
    id: "crystal",
    name: "Crystal Ping",
    desc: "High sparkling chime",
    notes: [1046.5, 1318.5, 1567.98],
    type: "sine",
    step: 0.11,
    dur: 0.42,
  },
  {
    id: "victory",
    name: "Victory Fanfare",
    desc: "Reward chord burst",
    notes: [523.25, 659.25, 783.99, 1046.5, 1318.5],
    type: "triangle",
    step: 0.1,
    dur: 0.42,
  },
  {
    id: "gentle",
    name: "Soft Breeze",
    desc: "Calm minimal ping",
    notes: [587.33, 440],
    type: "sine",
    step: 0.24,
    dur: 0.55,
  },
];

export const ALARM_TONES = [
  {
    id: "classic-beep",
    name: "Classic Beep",
    desc: "3-beep alarm clock (880/1046Hz)",
    notes: [880, 1046.5, 880],
    type: "square",
    attack: 0.008,
    dur: 0.13,
    step: 0.19,
    pauseMs: 560,
    filterFreq: 2600,
    basePeak: 0.16,
    vibratePattern: [160, 60, 160, 60, 160],
  },
  {
    id: "urgent-pulse",
    name: "Urgent Pulse",
    desc: "Fast alternating high-intensity pulse",
    notes: [1046.5, 1396.91, 1046.5, 1396.91],
    type: "square",
    attack: 0.006,
    dur: 0.095,
    step: 0.135,
    pauseMs: 300,
    filterFreq: 3200,
    basePeak: 0.19,
    vibratePattern: [110, 45, 110, 45, 110, 45, 110],
  },
  {
    id: "soft-wake",
    name: "Soft Wake",
    desc: "Warm rising 3-tone wake loop",
    notes: [587.33, 739.99, 880],
    type: "triangle",
    attack: 0.04,
    dur: 0.25,
    step: 0.3,
    pauseMs: 780,
    filterFreq: 0,
    basePeak: 0.26,
    vibratePattern: [220, 100, 220],
  },
];

export const DEFAULT_SOUND_SETTINGS = {
  alarmSoundId: "classic-beep",
  workoutSoundId: "pulse",
  volume: 80,
  vibrate: true,
  alertsEnabled: true,
  snoozeMins: 5,
};

let activeAlarmTimer = null;
let activeAlarmNodes = new Set();
let isAlarmLooping = false;
let activeAlarmSource = null; // "alarm" | "preview" | null

export function resolveAlarmTone(soundId) {
  return ALARM_TONES.find((t) => t.id === soundId) || ALARM_TONES[0];
}

export function loadSoundSettings() {
  if (typeof window === "undefined") return { ...DEFAULT_SOUND_SETTINGS };
  try {
    const raw = localStorage.getItem(SOUND_SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SOUND_SETTINGS };
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_SOUND_SETTINGS, ...(parsed && typeof parsed === "object" ? parsed : {}) };
  } catch {
    return { ...DEFAULT_SOUND_SETTINGS };
  }
}

export function saveSoundSettings(next) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(SOUND_SETTINGS_KEY, JSON.stringify({ ...DEFAULT_SOUND_SETTINGS, ...next }));
    window.dispatchEvent(new CustomEvent("todo-sync-sound-updated"));
  } catch {}
}

function getAudioContext() {
  if (typeof window === "undefined") return null;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedCtx || sharedCtx.state === "closed") {
    sharedCtx = new AudioCtx();
  }
  if (sharedCtx.state === "suspended") {
    sharedCtx.resume().catch(() => {});
  }
  return sharedCtx;
}

function playNotes(freqs, type = "triangle", gainPeak = 0.16, step = 0.14, dur = 0.32) {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const clampedPeak = Math.max(0.005, Math.min(0.32, gainPeak));
    freqs.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.001, now + i * step);
      gain.gain.linearRampToValueAtTime(clampedPeak, now + i * step + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * step + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * step);
      osc.stop(now + i * step + dur + 0.04);
    });
  } catch {}
}

function scheduleAlarmCycle(cfg, normalizedVol, trackNodes = false) {
  const sequenceEndMs =
    cfg.notes.length > 0
      ? ((cfg.notes.length - 1) * cfg.step + cfg.dur) * 1000
      : 400;

  if (normalizedVol <= 0.01) {
    return sequenceEndMs;
  }

  try {
    const ctx = getAudioContext();
    if (!ctx) return sequenceEndMs;
    const now = ctx.currentTime + 0.01;
    const peak = Math.max(0.01, Math.min(0.38, cfg.basePeak * normalizedVol));

    let destination = ctx.destination;
    if (cfg.filterFreq > 0 && typeof ctx.createBiquadFilter === "function") {
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = cfg.filterFreq;
      filter.Q.value = 0.9;
      filter.connect(ctx.destination);
      destination = filter;
    }

    cfg.notes.forEach((freq, i) => {
      const start = now + i * cfg.step;
      const stop = start + cfg.dur;
      const attack = Math.min(cfg.attack || 0.01, cfg.dur * 0.35);
      const release = Math.min(0.028, cfg.dur * 0.35);
      const sustainEnd = Math.max(start + attack, stop - release);

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = cfg.type || "square";
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(peak, start + attack);
      gain.gain.setValueAtTime(peak, sustainEnd);
      gain.gain.exponentialRampToValueAtTime(0.0001, stop);

      osc.connect(gain);
      gain.connect(destination);

      if (trackNodes) {
        const entry = { osc, gain };
        activeAlarmNodes.add(entry);
        osc.onended = () => {
          activeAlarmNodes.delete(entry);
          try {
            osc.disconnect();
            gain.disconnect();
          } catch {}
        };
      }

      osc.start(start);
      osc.stop(stop + 0.02);
    });
  } catch {}

  return sequenceEndMs;
}

export function triggerAlertVibration(pattern = [180, 80, 180]) {
  try {
    const s = loadSoundSettings();
    if (s.vibrate && typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
      navigator.vibrate(pattern);
    }
  } catch {}
}

export function stopAlarmLoop(options = {}) {
  const { onlySource = null } = options;
  if (onlySource && activeAlarmSource !== onlySource) return;

  isAlarmLooping = false;
  activeAlarmSource = null;

  if (activeAlarmTimer !== null) {
    clearTimeout(activeAlarmTimer);
    activeAlarmTimer = null;
  }

  activeAlarmNodes.forEach(({ osc, gain }) => {
    try {
      osc.onended = null;
      osc.stop();
    } catch {}
    try {
      osc.disconnect();
      gain.disconnect();
    } catch {}
  });
  activeAlarmNodes.clear();

  try {
    if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
      navigator.vibrate(0);
    }
  } catch {}
}

export function isAlarmPlaying() {
  return isAlarmLooping;
}

export function getActiveAlarmSource() {
  return activeAlarmSource;
}

export function startAlarmLoop(soundIdOverride, volumeOverride, options = {}) {
  const { force = false, source = "alarm" } = options;
  const initial = loadSoundSettings();
  if (!force && !initial.alertsEnabled) {
    stopAlarmLoop();
    return () => {};
  }

  stopAlarmLoop();
  isAlarmLooping = true;
  activeAlarmSource = source;

  const runCycle = () => {
    if (!isAlarmLooping) return;
    const latest = loadSoundSettings();
    if (!force && !latest.alertsEnabled) {
      stopAlarmLoop();
      return;
    }

    const cfg = resolveAlarmTone(soundIdOverride || latest.alarmSoundId);
    const vol = typeof volumeOverride === "number" ? volumeOverride : latest.volume;
    const normalizedVol = Math.max(0, Math.min(100, vol)) / 100;

    const seqMs = scheduleAlarmCycle(cfg, normalizedVol, true);
    if (latest.vibrate) {
      triggerAlertVibration(cfg.vibratePattern || [180, 80, 180]);
    }

    const waitMs = Math.max(200, Math.round(seqMs + (cfg.pauseMs || 500)));
    activeAlarmTimer = setTimeout(runCycle, waitMs);
  };

  runCycle();
  return () => stopAlarmLoop({ onlySource: source });
}

export function playSoundById(soundId, volumeOverride) {
  const s = loadSoundSettings();
  const cfg = ALERT_SOUNDS.find((x) => x.id === soundId) || ALERT_SOUNDS[0];
  const vol = typeof volumeOverride === "number" ? volumeOverride : s.volume;
  const normalizedVol = Math.max(0, Math.min(100, vol)) / 100;
  if (normalizedVol <= 0.01) return;
  const basePeak = cfg.type === "square" || cfg.type === "sawtooth" ? 0.09 : 0.22;
  playNotes(cfg.notes, cfg.type, basePeak * normalizedVol, cfg.step, cfg.dur);
}

export function playAlarmChime() {
  const s = loadSoundSettings();
  if (!s.alertsEnabled) return;
  const cfg = resolveAlarmTone(s.alarmSoundId);
  const normalizedVol = Math.max(0, Math.min(100, s.volume)) / 100;
  scheduleAlarmCycle(cfg, normalizedVol, false);
  triggerAlertVibration(cfg.vibratePattern || [220, 100, 220]);
}

export function playWorkoutBeep() {
  const s = loadSoundSettings();
  if (!s.alertsEnabled) return;
  playSoundById(s.workoutSoundId, s.volume);
  triggerAlertVibration([120]);
}
