import type { AvatarProfile, GazeReactiveConfig, GazeSnapshot, SpeciesDefinition } from './types';

export interface SpeciesGazePreset {
  label: string;
  note: string;
  eyeSpeed: number;      // exp smoothing rate (1/s)
  headSpeed: number;     // exp smoothing rate (1/s)
  saccadeMinMs: number;
  saccadeMaxMs: number;
  saccadeSpanX: number;
  saccadeSpanY: number;
  blinkJumpThreshold: number;
  dilationGain: number;
}

export const SPECIES_GAZE_PRESETS: Record<string, SpeciesGazePreset> = {
  humanoid: {
    label: 'Natural Fixation',
    note: 'Eyes snap briskly to targets while the head trails smoothly.',
    eyeSpeed: 18,
    headSpeed: 5.5,
    saccadeMinMs: 1400,
    saccadeMaxMs: 3200,
    saccadeSpanX: 0.65,
    saccadeSpanY: 0.36,
    blinkJumpThreshold: 0.56,
    dilationGain: 0.18,
  },
  frog: {
    label: 'Wide Pond Watch',
    note: 'Snappy turret-eye glances with deliberate, bouncy head tracking.',
    eyeSpeed: 22,
    headSpeed: 4.2,
    saccadeMinMs: 1100,
    saccadeMaxMs: 2600,
    saccadeSpanX: 0.88,
    saccadeSpanY: 0.44,
    blinkJumpThreshold: 0.62,
    dilationGain: 0.24,
  },
  raccoon: {
    label: 'Alert Scavenger',
    note: 'Quick darting saccades paired with responsive ear-forward snaps.',
    eyeSpeed: 25,
    headSpeed: 7.4,
    saccadeMinMs: 850,
    saccadeMaxMs: 2100,
    saccadeSpanX: 0.82,
    saccadeSpanY: 0.46,
    blinkJumpThreshold: 0.52,
    dilationGain: 0.22,
  },
  triangleAlien: {
    label: 'Hypnotic Focus',
    note: 'Measured floating stare with slow, deliberate geometric tracking.',
    eyeSpeed: 11,
    headSpeed: 3.1,
    saccadeMinMs: 2200,
    saccadeMaxMs: 4200,
    saccadeSpanX: 0.52,
    saccadeSpanY: 0.34,
    blinkJumpThreshold: 0.72,
    dilationGain: 0.3,
  },
  abstractOrb: {
    label: 'Orbital Drift',
    note: 'Smooth omnidirectional glide with strong audio-reactive dilation.',
    eyeSpeed: 12,
    headSpeed: 3.6,
    saccadeMinMs: 1800,
    saccadeMaxMs: 3600,
    saccadeSpanX: 0.74,
    saccadeSpanY: 0.55,
    blinkJumpThreshold: 0.78,
    dilationGain: 0.36,
  },
  blobSprite: {
    label: 'Playful Peek',
    note: 'Wide soft curiosity leaps with bouncy pupil swell on sounds.',
    eyeSpeed: 19,
    headSpeed: 4.8,
    saccadeMinMs: 1000,
    saccadeMaxMs: 2500,
    saccadeSpanX: 0.8,
    saccadeSpanY: 0.48,
    blinkJumpThreshold: 0.58,
    dilationGain: 0.28,
  },
  cat: {
    label: 'Feline Focus',
    note: 'Silky locking gaze with slow blinks and expressive pupil dilation.',
    eyeSpeed: 21,
    headSpeed: 5.8,
    saccadeMinMs: 1500,
    saccadeMaxMs: 3600,
    saccadeSpanX: 0.78,
    saccadeSpanY: 0.42,
    blinkJumpThreshold: 0.6,
    dilationGain: 0.34,
  },
  platypus: {
    label: 'Billabong Watch',
    note: 'Calm wide-set side scans with smooth buoyant head follow.',
    eyeSpeed: 15,
    headSpeed: 4.1,
    saccadeMinMs: 1400,
    saccadeMaxMs: 3100,
    saccadeSpanX: 0.86,
    saccadeSpanY: 0.38,
    blinkJumpThreshold: 0.66,
    dilationGain: 0.2,
  },
  bird: {
    label: 'Perch Tilt Scan',
    note: 'Crisp parrot darting saccades paired with lively head-tilt tracking.',
    eyeSpeed: 28,
    headSpeed: 8.6,
    saccadeMinMs: 750,
    saccadeMaxMs: 1900,
    saccadeSpanX: 0.9,
    saccadeSpanY: 0.54,
    blinkJumpThreshold: 0.48,
    dilationGain: 0.26,
  },
  ibis: {
    label: 'Chip Radar',
    note: 'Sharp side-eye glances sweeping relentlessly for dropped snacks.',
    eyeSpeed: 26,
    headSpeed: 7.8,
    saccadeMinMs: 800,
    saccadeMaxMs: 2000,
    saccadeSpanX: 0.92,
    saccadeSpanY: 0.46,
    blinkJumpThreshold: 0.5,
    dilationGain: 0.22,
  },
  jellyfish: {
    label: 'Pelagic Drift',
    note: 'Slow weightless drift gazing softly toward floating currents.',
    eyeSpeed: 9,
    headSpeed: 2.6,
    saccadeMinMs: 2400,
    saccadeMaxMs: 4800,
    saccadeSpanX: 0.62,
    saccadeSpanY: 0.48,
    blinkJumpThreshold: 0.8,
    dilationGain: 0.32,
  },
  moth: {
    label: 'Light-Tracking Gaze',
    note: 'Magnetic nocturnal fixation that locks briskly onto bright cursor motion.',
    eyeSpeed: 27,
    headSpeed: 8.8,
    saccadeMinMs: 900,
    saccadeMaxMs: 2200,
    saccadeSpanX: 0.86,
    saccadeSpanY: 0.58,
    blinkJumpThreshold: 0.54,
    dilationGain: 0.38,
  },
  bat: {
    label: 'Sonar Scan',
    note: 'Alert dusk saccades synced with ear swivels and echolocation pings.',
    eyeSpeed: 24,
    headSpeed: 7.6,
    saccadeMinMs: 880,
    saccadeMaxMs: 2150,
    saccadeSpanX: 0.84,
    saccadeSpanY: 0.52,
    blinkJumpThreshold: 0.5,
    dilationGain: 0.3,
  },
  centaur: {
    label: 'Horizon Watch',
    note: 'Steady ranger sweep across open meadow distance with poised head lag.',
    eyeSpeed: 16,
    headSpeed: 5.2,
    saccadeMinMs: 1600,
    saccadeMaxMs: 3600,
    saccadeSpanX: 0.72,
    saccadeSpanY: 0.34,
    blinkJumpThreshold: 0.6,
    dilationGain: 0.16,
  },
  unicorn: {
    label: 'Starlight Poise',
    note: 'Serene luminous gaze with soft upward drift toward twilight skies.',
    eyeSpeed: 14,
    headSpeed: 4.4,
    saccadeMinMs: 1900,
    saccadeMaxMs: 4000,
    saccadeSpanX: 0.66,
    saccadeSpanY: 0.44,
    blinkJumpThreshold: 0.68,
    dilationGain: 0.34,
  },
  vampire: {
    label: 'Velvet Stare',
    note: 'Composed aristocratic gaze with minimal blinking and slow deliberate turns.',
    eyeSpeed: 13,
    headSpeed: 3.4,
    saccadeMinMs: 2100,
    saccadeMaxMs: 4600,
    saccadeSpanX: 0.68,
    saccadeSpanY: 0.3,
    blinkJumpThreshold: 0.76,
    dilationGain: 0.28,
  },
  robot: {
    label: 'Optical Lock',
    note: 'Crisp servo-stepped eye tracking with fast precision target acquisition.',
    eyeSpeed: 32,
    headSpeed: 9.2,
    saccadeMinMs: 1000,
    saccadeMaxMs: 2400,
    saccadeSpanX: 0.76,
    saccadeSpanY: 0.42,
    blinkJumpThreshold: 0.46,
    dilationGain: 0.14,
  },
  dragon: {
    label: 'Treasure Watch',
    note: 'Commanding reptilian gaze that sweeps steadily and locks onto bright movement.',
    eyeSpeed: 17,
    headSpeed: 4.8,
    saccadeMinMs: 1700,
    saccadeMaxMs: 3800,
    saccadeSpanX: 0.76,
    saccadeSpanY: 0.38,
    blinkJumpThreshold: 0.68,
    dilationGain: 0.32,
  },
  kitsune: {
    label: 'Spirit Gleam',
    note: 'Clever mischievous glances paired with silky ear-tracked head follow.',
    eyeSpeed: 24,
    headSpeed: 6.8,
    saccadeMinMs: 1050,
    saccadeMaxMs: 2550,
    saccadeSpanX: 0.84,
    saccadeSpanY: 0.46,
    blinkJumpThreshold: 0.56,
    dilationGain: 0.3,
  },
  phoenix: {
    label: 'Solar Horizon',
    note: 'Radiant sweeping gaze with calm buoyant poise and glowing pupil swell.',
    eyeSpeed: 16,
    headSpeed: 5.0,
    saccadeMinMs: 1600,
    saccadeMaxMs: 3400,
    saccadeSpanX: 0.8,
    saccadeSpanY: 0.48,
    blinkJumpThreshold: 0.64,
    dilationGain: 0.36,
  },
  owl: {
    label: 'Nocturnal Lock',
    note: 'Steady wise fixation where the entire head swivels smoothly to follow targets.',
    eyeSpeed: 10,
    headSpeed: 7.4,
    saccadeMinMs: 2200,
    saccadeMaxMs: 4800,
    saccadeSpanX: 0.62,
    saccadeSpanY: 0.4,
    blinkJumpThreshold: 0.74,
    dilationGain: 0.38,
  },
  octopus: {
    label: 'Reef Curiosity',
    note: 'Playful observant reef scans with strong reactive pupil dilation.',
    eyeSpeed: 20,
    headSpeed: 4.5,
    saccadeMinMs: 1150,
    saccadeMaxMs: 2700,
    saccadeSpanX: 0.88,
    saccadeSpanY: 0.52,
    blinkJumpThreshold: 0.58,
    dilationGain: 0.34,
  },
  avian: {
    label: 'Avian Perch',
    note: 'Fast bird-like fixation jumps with responsive head follow.',
    eyeSpeed: 26,
    headSpeed: 8.0,
    saccadeMinMs: 800,
    saccadeMaxMs: 2100,
    saccadeSpanX: 0.88,
    saccadeSpanY: 0.5,
    blinkJumpThreshold: 0.5,
    dilationGain: 0.24,
  },
};

export const DEFAULT_GAZE_CONFIG: GazeReactiveConfig = {
  enabled: true,
  cursorTracking: true,
  trackingStrength: 85,
  saccadesEnabled: true,
  saccadeRate: 58,
  headFollow: 68,
  blinkOnSaccade: true,
  micReactivity: true,
  micSensitivity: 62,
  clapStartle: true,
};

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export function getSpeciesGazePreset(species: SpeciesDefinition): SpeciesGazePreset {
  return SPECIES_GAZE_PRESETS[species.id] ?? SPECIES_GAZE_PRESETS[species.bodyPlan] ?? SPECIES_GAZE_PRESETS.humanoid;
}

export function clampGazeConfig(raw?: Partial<GazeReactiveConfig>): GazeReactiveConfig {
  return {
    enabled: raw?.enabled ?? DEFAULT_GAZE_CONFIG.enabled,
    cursorTracking: raw?.cursorTracking ?? DEFAULT_GAZE_CONFIG.cursorTracking,
    trackingStrength: clamp(Math.round(raw?.trackingStrength ?? DEFAULT_GAZE_CONFIG.trackingStrength), 0, 100),
    saccadesEnabled: raw?.saccadesEnabled ?? DEFAULT_GAZE_CONFIG.saccadesEnabled,
    saccadeRate: clamp(Math.round(raw?.saccadeRate ?? DEFAULT_GAZE_CONFIG.saccadeRate), 0, 100),
    headFollow: clamp(Math.round(raw?.headFollow ?? DEFAULT_GAZE_CONFIG.headFollow), 0, 100),
    blinkOnSaccade: raw?.blinkOnSaccade ?? DEFAULT_GAZE_CONFIG.blinkOnSaccade,
    micReactivity: raw?.micReactivity ?? DEFAULT_GAZE_CONFIG.micReactivity,
    micSensitivity: clamp(Math.round(raw?.micSensitivity ?? DEFAULT_GAZE_CONFIG.micSensitivity), 10, 100),
    clapStartle: raw?.clapStartle ?? DEFAULT_GAZE_CONFIG.clapStartle,
  };
}

export function resolveGazeConfig(profile: AvatarProfile): GazeReactiveConfig {
  return clampGazeConfig(profile.gaze);
}

export interface GazeStepInputs {
  timeMs: number;
  pointerX: number;       // -1 to 1
  pointerY: number;       // -1 to 1
  pointerActive: boolean; // true while inside stage
  audioAmplitude: number; // 0 to 1 from analyser
  reducedMotion?: boolean;
  config: GazeReactiveConfig;
}

export interface GazeStepResult {
  gazeX: number;
  gazeY: number;
  headLeadX: number;
  headLeadY: number;
  pupilBonus: number;
  earAlert: number;
  breathLift: number;
  forceBlink: boolean;
  audioPeakTriggered: boolean;
  snapshot: GazeSnapshot;
}

/** Deterministic PRNG (Mulberry32) so tests stay repeatable */
function nextRand(seedRef: { s: number }): number {
  let t = (seedRef.s += 0x6d2b79f5);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export class GazeReactiveEngine {
  private preset: SpeciesGazePreset;
  private rng = { s: 42197 };
  private initialized = false;
  private lastTimeMs = 0;
  private lastPointerX = 0;
  private lastPointerY = 0;
  private lastPointerMoveMs = -10_000;

  private targetX = 0;
  private targetY = 0;
  private gazeX = 0;
  private gazeY = 0;
  private headX = 0;
  private headY = 0;

  private nextSaccadeMs = 1200;
  private saccadeCount = 0;
  private blinkUntilMs = 0;

  private smoothAudio = 0;
  private prevAudio = 0;
  private lastPeakMs = -5000;
  private pulseUntilMs = 0;
  private pulseStrength = 0;

  constructor(species: SpeciesDefinition, seed = 42197) {
    this.preset = getSpeciesGazePreset(species);
    this.rng.s = seed >>> 0;
  }

  setSpecies(species: SpeciesDefinition): void {
    this.preset = getSpeciesGazePreset(species);
  }

  reset(nowMs = 0): void {
    this.initialized = true;
    this.lastTimeMs = nowMs;
    this.lastPointerMoveMs = nowMs - 10_000;
    this.targetX = 0;
    this.targetY = 0;
    this.gazeX = 0;
    this.gazeY = 0;
    this.headX = 0;
    this.headY = 0;
    this.nextSaccadeMs = nowMs + 900;
    this.blinkUntilMs = 0;
    this.smoothAudio = 0;
    this.prevAudio = 0;
    this.pulseUntilMs = 0;
    this.pulseStrength = 0;
  }

  triggerSaccade(nowMs: number, spanScale = 1): void {
    const nx = (nextRand(this.rng) * 2 - 1) * this.preset.saccadeSpanX * spanScale;
    const ny = (nextRand(this.rng) * 2 - 1) * this.preset.saccadeSpanY * spanScale;
    const dist = Math.hypot(nx - this.gazeX, ny - this.gazeY);
    this.targetX = clamp(nx, -1, 1);
    this.targetY = clamp(ny, -1, 1);
    this.saccadeCount += 1;
    if (dist > this.preset.blinkJumpThreshold) {
      this.blinkUntilMs = nowMs + 135;
    }
  }

  /** Simulates a short voice/clap audio pulse so users can test mic reactivity without hardware. */
  injectTestPulse(strength = 0.92, nowMs = 0): void {
    this.pulseStrength = clamp(strength, 0.2, 1);
    this.pulseUntilMs = nowMs + 480;
    this.prevAudio = 0.02;
  }

  step(inputs: GazeStepInputs): GazeStepResult {
    const { config, timeMs } = inputs;
    if (!this.initialized) {
      this.initialized = true;
      this.lastTimeMs = timeMs;
      this.nextSaccadeMs = timeMs + 900;
    }
    const dtSec = clamp((timeMs - this.lastTimeMs) / 1000, 0, 0.08);
    this.lastTimeMs = timeMs;

    const motionScale = inputs.reducedMotion ? 0.25 : 1;

    // Detect pointer motion to know when user is actively steering gaze
    const pointerDelta = Math.hypot(inputs.pointerX - this.lastPointerX, inputs.pointerY - this.lastPointerY);
    if (inputs.pointerActive && pointerDelta > 0.015) {
      this.lastPointerMoveMs = timeMs;
    }
    this.lastPointerX = inputs.pointerX;
    this.lastPointerY = inputs.pointerY;

    const cursorRecent = inputs.pointerActive && timeMs - this.lastPointerMoveMs < 2400;

    // Determine gaze mode & target
    let mode: GazeSnapshot['mode'] = 'idle';
    if (!config.enabled) {
      mode = 'off';
      this.targetX = 0;
      this.targetY = 0;
    } else if (config.cursorTracking && cursorRecent) {
      mode = 'cursor';
      const strength = (config.trackingStrength / 100) * motionScale;
      this.targetX = clamp(inputs.pointerX * 0.95 * strength, -1, 1);
      this.targetY = clamp(inputs.pointerY * 0.72 * strength, -1, 1);

      // Tiny micro-saccades even while fixating on cursor for lifelike eye shimmer
      if (config.saccadesEnabled && timeMs >= this.nextSaccadeMs) {
        const rateNorm = clamp(config.saccadeRate / 100, 0.05, 1);
        const microX = (nextRand(this.rng) * 2 - 1) * 0.07 * motionScale;
        const microY = (nextRand(this.rng) * 2 - 1) * 0.05 * motionScale;
        this.targetX = clamp(this.targetX + microX, -1, 1);
        this.targetY = clamp(this.targetY + microY, -1, 1);
        this.nextSaccadeMs = timeMs + (900 + nextRand(this.rng) * 1400) / (0.6 + rateNorm);
      }
    } else if (config.saccadesEnabled && !inputs.reducedMotion) {
      mode = 'saccade';
      if (timeMs >= this.nextSaccadeMs) {
        const prevX = this.targetX;
        const prevY = this.targetY;
        const span = 0.55 + (config.trackingStrength / 100) * 0.45;
        this.targetX = clamp((nextRand(this.rng) * 2 - 1) * this.preset.saccadeSpanX * span, -1, 1);
        this.targetY = clamp((nextRand(this.rng) * 2 - 1) * this.preset.saccadeSpanY * span, -1, 1);
        const dist = Math.hypot(this.targetX - prevX, this.targetY - prevY);
        this.saccadeCount += 1;

        if (config.blinkOnSaccade && dist > this.preset.blinkJumpThreshold) {
          this.blinkUntilMs = timeMs + 130;
        }

        const rateFactor = 1.65 - clamp(config.saccadeRate / 100, 0, 1) * 1.1; // higher rate => shorter wait
        const waitMs =
          (this.preset.saccadeMinMs +
            nextRand(this.rng) * (this.preset.saccadeMaxMs - this.preset.saccadeMinMs)) *
          rateFactor;
        this.nextSaccadeMs = timeMs + Math.max(420, waitMs);
      }
    } else {
      mode = 'idle';
      this.targetX = 0;
      this.targetY = 0;
    }

    // Exponential smoothing: eyes snap quickly, head follows with organic lag
    const eyeRate = config.enabled ? this.preset.eyeSpeed : 10;
    const headRate = this.preset.headSpeed * (0.45 + (config.headFollow / 100) * 0.9);
    const eyeAlpha = 1 - Math.exp(-dtSec * eyeRate);
    const headAlpha = 1 - Math.exp(-dtSec * headRate);

    this.gazeX += (this.targetX - this.gazeX) * eyeAlpha;
    this.gazeY += (this.targetY - this.gazeY) * eyeAlpha;

    const headGain = config.enabled ? (config.headFollow / 100) * motionScale : 0;
    this.headX += (this.gazeX * headGain - this.headX) * headAlpha;
    this.headY += (this.gazeY * headGain - this.headY) * headAlpha;

    // Audio / Microphone reactivity + simulated pulse decay
    let effectiveAudio = clamp(inputs.audioAmplitude, 0, 1);
    if (timeMs < this.pulseUntilMs) {
      const rem = (this.pulseUntilMs - timeMs) / 480;
      const pulseVal = this.pulseStrength * Math.pow(rem, 1.35);
      effectiveAudio = Math.max(effectiveAudio, pulseVal);
    }

    const sensGain = 0.45 + (config.micSensitivity / 100) * 1.45;
    const scaledAudio = config.enabled && config.micReactivity ? clamp(effectiveAudio * sensGain, 0, 1) : 0;
    if (!config.enabled || !config.micReactivity) {
      this.smoothAudio = 0;
      this.prevAudio = 0;
    } else {
      const audioRise = scaledAudio > this.smoothAudio ? 22 : 6.5;
      this.smoothAudio += (scaledAudio - this.smoothAudio) * (1 - Math.exp(-dtSec * audioRise));
    }

    // Clap / loud transient peak detection (with 1.4s cooldown)
    let audioPeakTriggered = false;
    const jump = scaledAudio - this.prevAudio;
    if (
      config.enabled &&
      config.micReactivity &&
      config.clapStartle &&
      scaledAudio > 0.68 &&
      jump > 0.24 &&
      timeMs - this.lastPeakMs > 1400
    ) {
      audioPeakTriggered = true;
      this.lastPeakMs = timeMs;
      this.blinkUntilMs = Math.max(this.blinkUntilMs, timeMs + 110);
    }
    this.prevAudio = scaledAudio;

    const pupilBonus = clamp(this.smoothAudio * this.preset.dilationGain, 0, 0.42);
    const earAlert = -this.smoothAudio * 14; // negative rotates ears alertly upward
    const breathLift = -this.smoothAudio * 3.8 * motionScale;
    const forceBlink = config.enabled && config.blinkOnSaccade && timeMs < this.blinkUntilMs;

    const snapshot: GazeSnapshot = {
      gazeX: Number(this.gazeX.toFixed(3)),
      gazeY: Number(this.gazeY.toFixed(3)),
      headLeadX: Number(this.headX.toFixed(3)),
      headLeadY: Number(this.headY.toFixed(3)),
      mode,
      pupilDilation: Number(pupilBonus.toFixed(3)),
      audioLevel: Number(this.smoothAudio.toFixed(3)),
      audioPeak: timeMs - this.lastPeakMs < 650,
      saccadeCount: this.saccadeCount,
      blinkTriggered: forceBlink,
    };

    return {
      gazeX: this.gazeX,
      gazeY: this.gazeY,
      headLeadX: this.headX,
      headLeadY: this.headY,
      pupilBonus,
      earAlert,
      breathLift,
      forceBlink,
      audioPeakTriggered,
      snapshot,
    };
  }
}
