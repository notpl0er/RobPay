const SOUND_ENABLED_KEY = 'robpay_ticket_sound_enabled_v1';

let sharedAudioCtx: AudioContext | null = null;
let listenersBound = false;

function getAudioContextConstructor(): typeof AudioContext | null {
  if (typeof window === 'undefined') return null;
  const win = window as Window & {
    webkitAudioContext?: typeof AudioContext;
  };
  return window.AudioContext || win.webkitAudioContext || null;
}

function getOrCreateAudioContext(): AudioContext | null {
  const Ctor = getAudioContextConstructor();
  if (!Ctor) return null;
  if (!sharedAudioCtx || sharedAudioCtx.state === 'closed') {
    sharedAudioCtx = new Ctor();
  }
  return sharedAudioCtx;
}

export function bindSoundUnlock(): void {
  if (typeof window === 'undefined' || listenersBound) return;
  listenersBound = true;

  const unlock = () => {
    const ctx = getOrCreateAudioContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }
  };

  window.addEventListener('pointerdown', unlock, { passive: true });
  window.addEventListener('keydown', unlock, { passive: true });
  window.addEventListener('touchstart', unlock, { passive: true });
}

export function isTicketSoundEnabled(): boolean {
  try {
    const stored = window.localStorage.getItem(SOUND_ENABLED_KEY);
    return stored !== 'false';
  } catch {
    return true;
  }
}

export function setTicketSoundEnabled(enabled: boolean): void {
  try {
    window.localStorage.setItem(SOUND_ENABLED_KEY, enabled ? 'true' : 'false');
  } catch {
    // ignore storage quota errors
  }
}

function playToneSequence(
  notes: { freq: number; delaySec: number; durationSec: number; gain: number; type: OscillatorType }[]
): void {
  if (!isTicketSoundEnabled()) return;
  const ctx = getOrCreateAudioContext();
  if (!ctx) return;

  const trigger = () => {
    const baseTime = ctx.currentTime + 0.01;
    for (const note of notes) {
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();
      osc.type = note.type;
      osc.frequency.setValueAtTime(note.freq, baseTime + note.delaySec);

      const startAt = baseTime + note.delaySec;
      const endAt = startAt + note.durationSec;

      gainNode.gain.setValueAtTime(0.0001, startAt);
      gainNode.gain.exponentialRampToValueAtTime(note.gain, startAt + 0.015);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, endAt);

      osc.connect(gainNode);
      gainNode.connect(ctx.destination);
      osc.start(startAt);
      osc.stop(endAt + 0.02);
    }
  };

  if (ctx.state === 'suspended') {
    void ctx
      .resume()
      .then(trigger)
      .catch(() => {});
  } else {
    trigger();
  }
}

export function playTicketAppearSound(): void {
  playToneSequence([
    { freq: 587.33, delaySec: 0, durationSec: 0.14, gain: 0.14, type: 'triangle' },
    { freq: 880.0, delaySec: 0.11, durationSec: 0.22, gain: 0.16, type: 'sine' },
  ]);
}

export function playMessageAppearSound(): void {
  playToneSequence([
    { freq: 783.99, delaySec: 0, durationSec: 0.09, gain: 0.11, type: 'sine' },
    { freq: 1046.5, delaySec: 0.075, durationSec: 0.16, gain: 0.12, type: 'sine' },
  ]);
}

function runWithUnlockedAudio(fn: (ctx: AudioContext) => void): void {
  if (!isTicketSoundEnabled()) return;
  const ctx = getOrCreateAudioContext();
  if (!ctx) return;

  if (ctx.state === 'suspended') {
    void ctx
      .resume()
      .then(() => fn(ctx))
      .catch(() => {});
  } else {
    fn(ctx);
  }
}

export function playWheelStartSound(): void {
  runWithUnlockedAudio((ctx) => {
    const now = ctx.currentTime + 0.005;

    // 1. Crisp mechanical latch release + upward sweep
    const sweepOsc = ctx.createOscillator();
    const sweepGain = ctx.createGain();
    sweepOsc.type = 'sawtooth';
    sweepOsc.frequency.setValueAtTime(160, now);
    sweepOsc.frequency.exponentialRampToValueAtTime(520, now + 0.22);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(900, now);
    filter.frequency.exponentialRampToValueAtTime(2800, now + 0.22);

    sweepGain.gain.setValueAtTime(0.0001, now);
    sweepGain.gain.exponentialRampToValueAtTime(0.11, now + 0.03);
    sweepGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);

    sweepOsc.connect(filter);
    filter.connect(sweepGain);
    sweepGain.connect(ctx.destination);
    sweepOsc.start(now);
    sweepOsc.stop(now + 0.28);

    // 2. Festive sleigh-bell double chime
    const chimes = [
      { freq: 1046.5, delay: 0.02, dur: 0.22, gain: 0.1 },
      { freq: 1318.51, delay: 0.09, dur: 0.26, gain: 0.11 },
      { freq: 1567.98, delay: 0.16, dur: 0.32, gain: 0.09 },
    ];
    for (const c of chimes) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(c.freq, now + c.delay);
      g.gain.setValueAtTime(0.0001, now + c.delay);
      g.gain.exponentialRampToValueAtTime(c.gain, now + c.delay + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, now + c.delay + c.dur);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now + c.delay);
      osc.stop(now + c.delay + c.dur + 0.02);
    }
  });
}

export function playWheelTickSound(speedRatio = 0.6): void {
  runWithUnlockedAudio((ctx) => {
    const clamped = Math.max(0.12, Math.min(1, speedRatio));
    const now = ctx.currentTime;

    // Crisp peg click (higher pitch & slightly fuller when spinning fast, deeper clack near stop)
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = 'triangle';
    const startFreq = 480 + clamped * 440;
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.038);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1400 + clamped * 900, now);
    filter.Q.setValueAtTime(1.8, now);

    const peakGain = 0.08 + clamped * 0.07;
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(peakGain, now + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.042);

    osc.connect(filter);
    filter.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.048);
  });
}

export function playWheelWinSound(isGrand = false): void {
  const sequence = isGrand
    ? [
        { freq: 523.25, delaySec: 0, durationSec: 0.14, gain: 0.12, type: 'triangle' as OscillatorType },
        { freq: 659.25, delaySec: 0.08, durationSec: 0.14, gain: 0.12, type: 'triangle' as OscillatorType },
        { freq: 783.99, delaySec: 0.16, durationSec: 0.16, gain: 0.13, type: 'triangle' as OscillatorType },
        { freq: 1046.5, delaySec: 0.25, durationSec: 0.42, gain: 0.16, type: 'sine' as OscillatorType },
        { freq: 1318.51, delaySec: 0.29, durationSec: 0.44, gain: 0.12, type: 'sine' as OscillatorType },
        { freq: 1567.98, delaySec: 0.34, durationSec: 0.48, gain: 0.11, type: 'sine' as OscillatorType },
      ]
    : [
        { freq: 587.33, delaySec: 0, durationSec: 0.12, gain: 0.11, type: 'triangle' as OscillatorType },
        { freq: 783.99, delaySec: 0.09, durationSec: 0.14, gain: 0.12, type: 'triangle' as OscillatorType },
        { freq: 1046.5, delaySec: 0.18, durationSec: 0.32, gain: 0.14, type: 'sine' as OscillatorType },
        { freq: 1318.51, delaySec: 0.24, durationSec: 0.35, gain: 0.1, type: 'sine' as OscillatorType },
      ];
  playToneSequence(sequence);
}
