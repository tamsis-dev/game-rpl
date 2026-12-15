"use client";

/**
 * Pure Web Audio API 8-bit chiptune sound synthesizer.
 * Zero external audio files — works instantly on mobile & desktop after first interaction.
 */

let audioCtx: AudioContext | null = null;
let muted = false;

function getCtx(): AudioContext | null {
  if (muted || typeof window === "undefined") return null;
  if (!audioCtx) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;
    audioCtx = new AudioCtx();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function setSoundMuted(nextMuted: boolean) {
  muted = nextMuted;
}

export function isSoundMuted(): boolean {
  return muted;
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = "square",
  volume = 0.08,
  delay = 0
) {
  const ctx = getCtx();
  if (!ctx) return;

  const start = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);

  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.linearRampToValueAtTime(volume, start + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(start);
  osc.stop(start + duration + 0.02);
}

/** Crisp retro coin / crystal pickup sound */
export function playCoinSound() {
  playTone(987.77, 0.08, "square", 0.06, 0); // B5
  playTone(1318.51, 0.16, "square", 0.07, 0.07); // E6
}

/** Dash / sprint whoosh */
export function playDashSound() {
  const ctx = getCtx();
  if (!ctx) return;
  const start = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(320, start);
  osc.frequency.exponentialRampToValueAtTime(760, start + 0.14);
  gain.gain.setValueAtTime(0.08, start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + 0.16);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + 0.17);
}

/** Playful emote pop */
export function playEmoteSound() {
  playTone(587.33, 0.07, "triangle", 0.08, 0); // D5
  playTone(880, 0.1, "triangle", 0.07, 0.05); // A5
}

/** Mentor dialogue open */
export function playInteractSound() {
  playTone(523.25, 0.07, "triangle", 0.07, 0); // C5
  playTone(659.25, 0.09, "triangle", 0.07, 0.06); // E5
}

/** Quiz correct answer chime */
export function playSuccessSound() {
  playTone(523.25, 0.09, "square", 0.06, 0); // C5
  playTone(659.25, 0.09, "square", 0.06, 0.08); // E5
  playTone(783.99, 0.1, "square", 0.06, 0.16); // G5
  playTone(1046.5, 0.22, "square", 0.07, 0.24); // C6
}

/** Gentle wrong answer boop */
export function playWrongSound() {
  playTone(260, 0.11, "sawtooth", 0.05, 0);
  playTone(210, 0.16, "sawtooth", 0.05, 0.1);
}

/** VIP Explorer unlocked victory fanfare */
export function playVipFanfare() {
  const notes = [
    { f: 523.25, d: 0.1, t: 0 },
    { f: 659.25, d: 0.1, t: 0.09 },
    { f: 783.99, d: 0.1, t: 0.18 },
    { f: 1046.5, d: 0.15, t: 0.27 },
    { f: 783.99, d: 0.1, t: 0.42 },
    { f: 1046.5, d: 0.35, t: 0.52 },
  ];
  for (const n of notes) {
    playTone(n.f, n.d, "square", 0.07, n.t);
  }
}

/** Upbeat high-five / social interaction chime */
export function playHighFiveSound() {
  playTone(659.25, 0.07, "triangle", 0.09, 0); // E5
  playTone(987.77, 0.09, "triangle", 0.09, 0.06); // B5
  playTone(1318.51, 0.14, "sine", 0.08, 0.12); // E6
}

/** Magical Easter Egg discovery arpeggio */
export function playSecretSound() {
  const notes = [
    { f: 587.33, d: 0.09, t: 0 }, // D5
    { f: 739.99, d: 0.09, t: 0.08 }, // F#5
    { f: 880.0, d: 0.09, t: 0.16 }, // A5
    { f: 1174.66, d: 0.12, t: 0.24 }, // D6
    { f: 1479.98, d: 0.28, t: 0.34 }, // F#6
  ];
  for (const n of notes) {
    playTone(n.f, n.d, "triangle", 0.08, n.t);
  }
}

/** Retro sci-fi UFO tractor beam warble */
export function playUfoSound() {
  const ctx = getCtx();
  if (!ctx) return;

  const start = ctx.currentTime;
  const osc = ctx.createOscillator();
  const lfo = ctx.createOscillator();
  const lfoGain = ctx.createGain();
  const gain = ctx.createGain();

  osc.type = "sine";
  osc.frequency.setValueAtTime(520, start);
  osc.frequency.linearRampToValueAtTime(840, start + 0.45);
  osc.frequency.linearRampToValueAtTime(460, start + 0.9);

  lfo.type = "sine";
  lfo.frequency.setValueAtTime(11, start);
  lfoGain.gain.setValueAtTime(45, start);

  lfo.connect(lfoGain);
  lfoGain.connect(osc.frequency);

  gain.gain.setValueAtTime(0.001, start);
  gain.gain.linearRampToValueAtTime(0.075, start + 0.12);
  gain.gain.exponentialRampToValueAtTime(0.001, start + 0.95);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(start);
  lfo.start(start);
  osc.stop(start + 0.98);
  lfo.stop(start + 0.98);
}
