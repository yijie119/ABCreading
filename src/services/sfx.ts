/**
 * Lightweight zero-asset Web Audio synthesizer for joyful, gentle kid-friendly sound effects.
 * Never uses harsh buzzers; all sounds are soft marimba/bell tones tailored for young learners on iPad.
 */

let sharedAudioCtx: AudioContext | null = null;
const MUTE_KEY = 'abcreading_sfx_muted_v1';

export function isSfxMuted(): boolean {
  try {
    return localStorage.getItem(MUTE_KEY) === '1';
  } catch {
    return false;
  }
}

export function setSfxMuted(muted: boolean): void {
  try {
    localStorage.setItem(MUTE_KEY, muted ? '1' : '0');
  } catch {
    // ignore
  }
}

function getCtx(): AudioContext | null {
  if (isSfxMuted() || typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

// Unlock Web Audio on the child's first tap so later async sounds (e.g. after AI replies) play on iOS Safari
if (typeof window !== 'undefined') {
  const unlockOnce = () => {
    try {
      const ctx = getCtx();
      if (ctx && ctx.state === 'suspended') {
        void ctx.resume().catch(() => {});
      }
    } catch {
      // ignore
    }
    window.removeEventListener('pointerdown', unlockOnce);
    window.removeEventListener('touchstart', unlockOnce);
  };
  window.addEventListener('pointerdown', unlockOnce, { passive: true, once: true });
  window.addEventListener('touchstart', unlockOnce, { passive: true, once: true });
}

function playTone(
  freq: number,
  startOffsetSec: number,
  durationSec: number,
  volume = 0.14,
  type: OscillatorType = 'sine'
): void {
  const ctx = getCtx();
  if (!ctx) return;
  try {
    const now = ctx.currentTime + startOffsetSec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  } catch {
    // ignore audio context errors
  }
}

/** Crisp bubble pop / tile tap */
export function playPop(): void {
  const ctx = getCtx();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(760, now + 0.07);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.14, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.1);
  } catch {
    // ignore
  }
}

/** Bright two-note marimba chime for correct answer */
export function playCorrect(): void {
  playTone(587.33, 0, 0.16, 0.13, 'triangle'); // D5
  playTone(880.0, 0.09, 0.28, 0.15, 'triangle'); // A5
}

/** Soft warm wood-tap for gentle retry (never scary!) */
export function playGentleRetry(): void {
  playTone(330, 0, 0.13, 0.1, 'sine');
  playTone(293.66, 0.09, 0.16, 0.09, 'sine');
}

/** Light sparkle for AI reply / word save */
export function playSparkle(): void {
  playTone(659.25, 0, 0.12, 0.1, 'sine'); // E5
  playTone(987.77, 0.07, 0.18, 0.11, 'sine'); // B5
}

/** Uplifting 4-note major arpeggio fanfare for step completion & high score */
export function playFanfare(): void {
  playTone(523.25, 0, 0.16, 0.13, 'triangle'); // C5
  playTone(659.25, 0.09, 0.16, 0.13, 'triangle'); // E5
  playTone(783.99, 0.18, 0.18, 0.14, 'triangle'); // G5
  playTone(1046.5, 0.28, 0.42, 0.16, 'triangle'); // C6
}
