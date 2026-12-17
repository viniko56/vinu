export type HudSoundCue =
  | 'hover'
  | 'click'
  | 'chirp'
  | 'terminal-submit'
  | 'terminal-response'
  | 'suit-switch'
  | 'error';

export interface SoundToneStep {
  wave: OscillatorType;
  startHz: number;
  endHz: number;
  durationSec: number;
  delaySec: number;
  gain: number;
}

export interface HudSoundProfile {
  cooldownMs: number;
  steps: SoundToneStep[];
}

export const HUD_SOUND_PROFILES: Record<HudSoundCue, HudSoundProfile> = {
  hover: {
    cooldownMs: 90,
    steps: [
      {
        wave: 'triangle',
        startHz: 720,
        endHz: 980,
        durationSec: 0.055,
        delaySec: 0,
        gain: 0.028,
      },
      {
        wave: 'sine',
        startHz: 1180,
        endHz: 1480,
        durationSec: 0.045,
        delaySec: 0.035,
        gain: 0.018,
      },
    ],
  },
  click: {
    cooldownMs: 55,
    steps: [
      {
        wave: 'sine',
        startHz: 980,
        endHz: 1380,
        durationSec: 0.048,
        delaySec: 0,
        gain: 0.045,
      },
      {
        wave: 'triangle',
        startHz: 1560,
        endHz: 1120,
        durationSec: 0.062,
        delaySec: 0.032,
        gain: 0.025,
      },
    ],
  },
  chirp: {
    cooldownMs: 65,
    steps: [
      {
        wave: 'sine',
        startHz: 1320,
        endHz: 1760,
        durationSec: 0.036,
        delaySec: 0,
        gain: 0.036,
      },
    ],
  },
  'terminal-submit': {
    cooldownMs: 80,
    steps: [
      {
        wave: 'sine',
        startHz: 780,
        endHz: 1340,
        durationSec: 0.065,
        delaySec: 0,
        gain: 0.065,
      },
      {
        wave: 'triangle',
        startHz: 1560,
        endHz: 2240,
        durationSec: 0.055,
        delaySec: 0.045,
        gain: 0.045,
      },
    ],
  },
  'terminal-response': {
    cooldownMs: 110,
    steps: [
      {
        wave: 'sine',
        startHz: 1180,
        endHz: 1520,
        durationSec: 0.05,
        delaySec: 0,
        gain: 0.05,
      },
      {
        wave: 'sine',
        startHz: 1760,
        endHz: 2340,
        durationSec: 0.075,
        delaySec: 0.048,
        gain: 0.055,
      },
    ],
  },
  'suit-switch': {
    cooldownMs: 150,
    steps: [
      {
        wave: 'triangle',
        startHz: 320,
        endHz: 920,
        durationSec: 0.11,
        delaySec: 0,
        gain: 0.07,
      },
      {
        wave: 'sine',
        startHz: 1240,
        endHz: 2180,
        durationSec: 0.095,
        delaySec: 0.055,
        gain: 0.055,
      },
    ],
  },
  error: {
    cooldownMs: 120,
    steps: [
      {
        wave: 'triangle',
        startHz: 340,
        endHz: 210,
        durationSec: 0.08,
        delaySec: 0,
        gain: 0.065,
      },
      {
        wave: 'triangle',
        startHz: 260,
        endHz: 165,
        durationSec: 0.09,
        delaySec: 0.075,
        gain: 0.055,
      },
    ],
  },
};

export interface HudAudioState {
  muted: boolean;
  playedCount: number;
  lastCue: HudSoundCue | null;
}

export function shouldTriggerHudCue(
  cue: HudSoundCue,
  nowMs: number,
  lastPlayedMap: Partial<Record<HudSoundCue, number>>,
  muted: boolean
): boolean {
  if (muted) return false;
  const profile = HUD_SOUND_PROFILES[cue];
  if (!profile) return false;
  const prev = lastPlayedMap[cue] ?? -Infinity;
  return nowMs - prev >= profile.cooldownMs;
}

export function createHudAudioEngine() {
  let ctx: AudioContext | null = null;
  let muted = false;
  let playedCount = 0;
  let lastCue: HudSoundCue | null = null;
  const lastPlayedAt: Partial<Record<HudSoundCue, number>> = {};

  const syncDomAttributes = () => {
    if (typeof document === 'undefined') return;
    document.documentElement.setAttribute('data-hud-audio-muted', String(muted));
    document.documentElement.setAttribute('data-hud-audio-count', String(playedCount));
    if (lastCue) {
      document.documentElement.setAttribute('data-hud-audio-last', lastCue);
    }
  };

  const ensureContext = (): AudioContext | null => {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctx) {
      try {
        ctx = new AudioCtx();
      } catch {
        return null;
      }
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {
        // Autoplay blocked until first explicit user gesture — fail silently
      });
    }
    return ctx;
  };

  const play = (cue: HudSoundCue): boolean => {
    const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (!shouldTriggerHudCue(cue, nowMs, lastPlayedAt, muted)) {
      return false;
    }

    lastPlayedAt[cue] = nowMs;
    playedCount += 1;
    lastCue = cue;
    syncDomAttributes();

    const audioCtx = ensureContext();
    if (!audioCtx || audioCtx.state !== 'running') {
      return false;
    }

    const profile = HUD_SOUND_PROFILES[cue];
    const baseTime = audioCtx.currentTime;

    for (const step of profile.steps) {
      const start = baseTime + step.delaySec;
      const end = start + step.durationSec;

      const osc = audioCtx.createOscillator();
      const filter = audioCtx.createBiquadFilter();
      const gain = audioCtx.createGain();

      osc.type = step.wave;
      osc.frequency.setValueAtTime(step.startHz, start);
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, step.endHz), end);

      filter.type = 'bandpass';
      filter.frequency.setValueAtTime((step.startHz + step.endHz) * 0.5, start);
      filter.Q.setValueAtTime(1.4, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(step.gain, start + Math.min(0.008, step.durationSec * 0.25));
      gain.gain.exponentialRampToValueAtTime(0.0001, end);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(audioCtx.destination);

      osc.onended = () => {
        osc.disconnect();
        filter.disconnect();
        gain.disconnect();
      };

      osc.start(start);
      osc.stop(end + 0.01);
    }

    return true;
  };

  const unlock = () => {
    ensureContext();
  };

  const setMuted = (nextMuted: boolean) => {
    muted = nextMuted;
    syncDomAttributes();
  };

  const isMuted = () => muted;

  const getState = (): HudAudioState => ({
    muted,
    playedCount,
    lastCue,
  });

  syncDomAttributes();

  return {
    play,
    unlock,
    setMuted,
    isMuted,
    getState,
  };
}

export const hudAudio = createHudAudioEngine();
