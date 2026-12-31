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

export const DEFAULT_SOUND_SETTINGS = {
  alarmSoundId: "chime",
  workoutSoundId: "pulse",
  volume: 80,
  vibrate: true,
  alertsEnabled: true,
  snoozeMins: 10,
};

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

export function triggerAlertVibration(pattern = [180, 80, 180]) {
  try {
    const s = loadSoundSettings();
    if (s.vibrate && typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
      navigator.vibrate(pattern);
    }
  } catch {}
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
  playSoundById(s.alarmSoundId, s.volume);
  triggerAlertVibration([220, 100, 220]);
}

export function playWorkoutBeep() {
  const s = loadSoundSettings();
  if (!s.alertsEnabled) return;
  playSoundById(s.workoutSoundId, s.volume);
  triggerAlertVibration([120]);
}
