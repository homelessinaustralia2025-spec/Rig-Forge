import type {
  CoreEmotionState,
  EmotionId,
  EmotionInterpolationConfig,
  EmotionInterpolationSnapshot,
  InterpolatedRigState,
  InterpolationEasing,
  SpeciesInterpolationOverride,
  SpeciesMorphState,
} from './types';

export const INTERPOLATION_MIN_MS = 200;
export const INTERPOLATION_MAX_MS = 1200;
export const DEFAULT_INTERPOLATION_DURATION_MS = 400;
export const DEFAULT_INTERPOLATION_EASING: InterpolationEasing = 'easeInOutCubic';

export const INTERPOLATION_EASING_OPTIONS: Array<{
  id: InterpolationEasing;
  label: string;
  shortLabel: string;
  description: string;
}> = [
  {
    id: 'linear',
    label: 'Linear',
    shortLabel: 'Linear',
    description: 'Constant-speed transition without acceleration.',
  },
  {
    id: 'easeInOutCubic',
    label: 'Ease-In-Out (Cubic)',
    shortLabel: 'Ease-In-Out',
    description: 'Smooth cubic bezier (0.65, 0, 0.35, 1) natural motion.',
  },
  {
    id: 'bounce',
    label: 'Bounce',
    shortLabel: 'Bounce',
    description: 'Playful landing rebound ideal for bouncy creatures.',
  },
  {
    id: 'elastic',
    label: 'Elastic',
    shortLabel: 'Elastic',
    description: 'Springy overshoot and settle for expressive rigs.',
  },
];

const EMOTION_LIST: EmotionId[] = [
  'neutral',
  'happy',
  'sad',
  'angry',
  'surprised',
  'curious',
  'focused',
  'empathetic',
];

const CORE_PAIR_EMOTIONS: CoreEmotionState[] = [
  'neutral',
  'happy',
  'sad',
  'angry',
  'surprised',
];

export const EMOTION_INTERPOLATION_TARGETS: Record<EmotionId, InterpolatedRigState> = {
  neutral: {
    browLRot: 0,
    browRRot: 0,
    browY: 0,
    eyeOpen: 1.0,
    eyeOffsetY: 0,
    pupilScale: 1.0,
    smile: 0.14,
    mouthOpenBase: 0,
    mouthWidthScale: 1.0,
    cheekTint: 0.12,
    headTilt: 0,
    headLift: 0,
    shoulderLift: 0,
    earPerk: 0,
    tailFreq: 1.8,
    tailAmp: 7,
    tailDroop: 0,
    bodySquashBoost: 0,
    throatPulse: 0.15,
    antennaeGlow: 0.45,
    hoverBoost: 0,
  },
  happy: {
    browLRot: -4,
    browRRot: 4,
    browY: -2.8,
    eyeOpen: 0.88,
    eyeOffsetY: -1.8,
    pupilScale: 1.12,
    smile: 0.92,
    mouthOpenBase: 0.08,
    mouthWidthScale: 1.14,
    cheekTint: 0.55,
    headTilt: -2.5,
    headLift: -2,
    shoulderLift: -2,
    earPerk: -7,
    tailFreq: 4.6,
    tailAmp: 15,
    tailDroop: -4,
    bodySquashBoost: 0.055,
    throatPulse: 0.72,
    antennaeGlow: 0.9,
    hoverBoost: -6,
  },
  sad: {
    browLRot: -14,
    browRRot: 14,
    browY: 2.2,
    eyeOpen: 0.72,
    eyeOffsetY: 3.2,
    pupilScale: 0.92,
    smile: -0.78,
    mouthOpenBase: 0,
    mouthWidthScale: 0.84,
    cheekTint: 0.08,
    headTilt: -5.5,
    headLift: 5.5,
    shoulderLift: 5.5,
    earPerk: 22,
    tailFreq: 0.65,
    tailAmp: 3,
    tailDroop: 18,
    bodySquashBoost: -0.05,
    throatPulse: 0.05,
    antennaeGlow: 0.18,
    hoverBoost: 7,
  },
  angry: {
    browLRot: 18,
    browRRot: -18,
    browY: 5.2,
    eyeOpen: 0.76,
    eyeOffsetY: 1.4,
    pupilScale: 0.78,
    smile: -0.88,
    mouthOpenBase: 0.06,
    mouthWidthScale: 0.92,
    cheekTint: 0.62,
    headTilt: 1.5,
    headLift: 2.5,
    shoulderLift: -4.5,
    earPerk: 28,
    tailFreq: 6.2,
    tailAmp: 11,
    tailDroop: -14,
    bodySquashBoost: -0.035,
    throatPulse: 0.95,
    antennaeGlow: 1.0,
    hoverBoost: -3,
  },
  surprised: {
    browLRot: -5,
    browRRot: 5,
    browY: -6.8,
    eyeOpen: 1.24,
    eyeOffsetY: -3.6,
    pupilScale: 0.74,
    smile: 0.0,
    mouthOpenBase: 0.36,
    mouthWidthScale: 0.86,
    cheekTint: 0.28,
    headTilt: 0,
    headLift: -4,
    shoulderLift: -5,
    earPerk: -14,
    tailFreq: 3.4,
    tailAmp: 9,
    tailDroop: -8,
    bodySquashBoost: 0.085,
    throatPulse: 0.88,
    antennaeGlow: 1.0,
    hoverBoost: -11,
  },
  curious: {
    browLRot: -9,
    browRRot: 5,
    browY: -4.2,
    eyeOpen: 1.12,
    eyeOffsetY: -1.5,
    pupilScale: 1.08,
    smile: 0.2,
    mouthOpenBase: 0.04,
    mouthWidthScale: 0.94,
    cheekTint: 0.16,
    headTilt: 6.5,
    headLift: -1,
    shoulderLift: 0,
    earPerk: -9,
    tailFreq: 2.6,
    tailAmp: 10,
    tailDroop: -2,
    bodySquashBoost: 0.025,
    throatPulse: 0.36,
    antennaeGlow: 0.74,
    hoverBoost: -4,
  },
  focused: {
    browLRot: 7,
    browRRot: -7,
    browY: 2.6,
    eyeOpen: 0.82,
    eyeOffsetY: 0.8,
    pupilScale: 0.92,
    smile: -0.05,
    mouthOpenBase: 0,
    mouthWidthScale: 0.9,
    cheekTint: 0.06,
    headTilt: -1,
    headLift: 1.5,
    shoulderLift: 1,
    earPerk: -2,
    tailFreq: 1.1,
    tailAmp: 3.5,
    tailDroop: 2,
    bodySquashBoost: -0.01,
    throatPulse: 0.18,
    antennaeGlow: 0.62,
    hoverBoost: -1,
  },
  empathetic: {
    browLRot: -8,
    browRRot: 8,
    browY: -1.6,
    eyeOpen: 0.92,
    eyeOffsetY: 1.2,
    pupilScale: 1.14,
    smile: 0.38,
    mouthOpenBase: 0,
    mouthWidthScale: 1.04,
    cheekTint: 0.34,
    headTilt: 4.5,
    headLift: 2,
    shoulderLift: -1,
    earPerk: 8,
    tailFreq: 1.4,
    tailAmp: 5,
    tailDroop: 6,
    bodySquashBoost: 0.01,
    throatPulse: 0.25,
    antennaeGlow: 0.52,
    hoverBoost: 2,
  },
};

const RIG_KEYS: Array<keyof InterpolatedRigState> = [
  'browLRot',
  'browRRot',
  'browY',
  'eyeOpen',
  'eyeOffsetY',
  'pupilScale',
  'smile',
  'mouthOpenBase',
  'mouthWidthScale',
  'cheekTint',
  'headTilt',
  'headLift',
  'shoulderLift',
  'earPerk',
  'tailFreq',
  'tailAmp',
  'tailDroop',
  'bodySquashBoost',
  'throatPulse',
  'antennaeGlow',
  'hoverBoost',
];

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * Evaluates a standard 2D CSS-compatible cubic bezier curve y(x) for x in [0, 1].
 * Uses Newton-Raphson iteration with bisection fallback for guaranteed convergence.
 */
export function solveCubicBezier(
  x: number,
  p1x: number,
  p1y: number,
  p2x: number,
  p2y: number
): number {
  const targetX = clamp(x, 0, 1);
  if (targetX <= 0) return 0;
  if (targetX >= 1) return 1;

  const cx = 3 * p1x;
  const bx = 3 * (p2x - p1x) - cx;
  const ax = 1 - cx - bx;

  const cy = 3 * p1y;
  const by = 3 * (p2y - p1y) - cy;
  const ay = 1 - cy - by;

  const sampleX = (u: number) => ((ax * u + bx) * u + cx) * u;
  const sampleDerivX = (u: number) => (3 * ax * u + 2 * bx) * u + cx;
  const sampleY = (u: number) => ((ay * u + by) * u + cy) * u;

  let u = targetX;
  for (let i = 0; i < 6; i++) {
    const err = sampleX(u) - targetX;
    if (Math.abs(err) < 1e-6) return sampleY(u);
    const dx = sampleDerivX(u);
    if (Math.abs(dx) < 1e-6) break;
    u -= err / dx;
  }

  let lo = 0;
  let hi = 1;
  u = targetX;
  for (let i = 0; i < 10; i++) {
    const curr = sampleX(u);
    if (Math.abs(curr - targetX) < 1e-6) break;
    if (curr < targetX) lo = u;
    else hi = u;
    u = (lo + hi) * 0.5;
  }
  return sampleY(u);
}

/**
 * Classic bounce-out easing for lively amphibian / cartoon settle.
 */
export function easeOutBounce(t: number): number {
  const x = clamp(t, 0, 1);
  const n1 = 7.5625;
  const d1 = 2.75;
  if (x < 1 / d1) {
    return n1 * x * x;
  }
  if (x < 2 / d1) {
    const k = x - 1.5 / d1;
    return n1 * k * k + 0.75;
  }
  if (x < 2.5 / d1) {
    const k = x - 2.25 / d1;
    return n1 * k * k + 0.9375;
  }
  const k = x - 2.625 / d1;
  return n1 * k * k + 0.984375;
}

/**
 * Damped elastic-out easing allowing controlled organic overshoot.
 */
export function easeOutElastic(t: number): number {
  const x = clamp(t, 0, 1);
  if (x === 0) return 0;
  if (x === 1) return 1;
  const c4 = (2 * Math.PI) / 3;
  return Math.pow(2, -10 * x) * Math.sin((x * 10 - 0.75) * c4) + 1;
}

export function evaluateInterpolationEasing(
  t: number,
  easing: InterpolationEasing
): number {
  const x = clamp(t, 0, 1);
  switch (easing) {
    case 'linear':
      return x;
    case 'bounce':
      return easeOutBounce(x);
    case 'elastic':
      return easeOutElastic(x);
    case 'easeInOutCubic':
    default:
      // Smooth ease-in-out cubic bezier curve
      return solveCubicBezier(x, 0.65, 0.0, 0.35, 1.0);
  }
}

export function cloneInterpolatedRigState(
  state: InterpolatedRigState
): InterpolatedRigState {
  return { ...state };
}

function getScaledTargetState(
  emotion: EmotionId,
  morphScale = 1.0
): InterpolatedRigState {
  const base = EMOTION_INTERPOLATION_TARGETS[emotion] ?? EMOTION_INTERPOLATION_TARGETS.neutral;
  const k = clamp(morphScale, 0.5, 1.8);
  return {
    ...base,
    earPerk: base.earPerk * k,
    tailAmp: base.tailAmp * k,
    tailDroop: base.tailDroop * k,
    bodySquashBoost: clamp(base.bodySquashBoost * k, -0.1, 0.14),
    throatPulse: clamp(base.throatPulse * (0.7 + k * 0.3), 0, 1),
    antennaeGlow: clamp(base.antennaeGlow, 0, 1),
    hoverBoost: base.hoverBoost * k,
  };
}

function sanitizeRigState(state: InterpolatedRigState): InterpolatedRigState {
  return {
    ...state,
    eyeOpen: clamp(state.eyeOpen, 0.16, 1.45),
    pupilScale: clamp(state.pupilScale, 0.45, 1.45),
    mouthOpenBase: clamp(state.mouthOpenBase, 0, 0.75),
    mouthWidthScale: clamp(state.mouthWidthScale, 0.6, 1.45),
    cheekTint: clamp(state.cheekTint, 0, 1),
    tailFreq: Math.max(0.35, state.tailFreq),
    tailAmp: Math.max(0, state.tailAmp),
    bodySquashBoost: clamp(state.bodySquashBoost, -0.14, 0.18),
    throatPulse: clamp(state.throatPulse, 0, 1),
    antennaeGlow: clamp(state.antennaeGlow, 0, 1),
  };
}

/**
 * Pure sampling helper for drawing the easing curve preview in the UI.
 */
export function sampleEasingCurve(
  easing: InterpolationEasing,
  steps = 28
): Array<{ x: number; y: number }> {
  const count = Math.max(4, Math.floor(steps));
  const pts: Array<{ x: number; y: number }> = [];
  for (let i = 0; i <= count; i++) {
    const x = i / count;
    pts.push({ x, y: evaluateInterpolationEasing(x, easing) });
  }
  return pts;
}

/**
 * Picks a new emotion guaranteed to differ from the current emotion
 * (ideal for the "Test Transition" cycling preview button).
 */
export function pickRandomEmotionPair(
  currentEmotion: EmotionId,
  rng: () => number = Math.random
): { from: EmotionId; to: CoreEmotionState } {
  const candidates = CORE_PAIR_EMOTIONS.filter((e) => e !== currentEmotion);
  const idx = Math.floor(rng() * candidates.length);
  return {
    from: currentEmotion,
    to: candidates[Math.max(0, Math.min(candidates.length - 1, idx))],
  };
}

/**
 * Computes emotion weights from the active transition so diagnostics stay smooth.
 */
export function computeTransitionEmotionWeights(
  from: EmotionId,
  to: EmotionId,
  progress: number
): Record<EmotionId, number> {
  const p = clamp(progress, 0, 1);
  const out = {} as Record<EmotionId, number>;
  for (const em of EMOTION_LIST) {
    if (from === to) {
      out[em] = em === to ? 1 : 0;
    } else if (em === from) {
      out[em] = Number((1 - p).toFixed(3));
    } else if (em === to) {
      out[em] = Number(p.toFixed(3));
    } else {
      out[em] = 0;
    }
  }
  return out;
}

/**
 * Extract just the species morph subset from a full InterpolatedRigState.
 */
export function extractSpeciesMorphs(state: InterpolatedRigState): SpeciesMorphState {
  return {
    earPerk: state.earPerk,
    tailFreq: state.tailFreq,
    tailAmp: state.tailAmp,
    tailDroop: state.tailDroop,
    bodySquashBoost: state.bodySquashBoost,
    throatPulse: state.throatPulse,
    antennaeGlow: state.antennaeGlow,
    hoverBoost: state.hoverBoost,
  };
}

/**
 * Modular, zero-dependency emotion transition interpolator for RigForge.
 * Maintains current interpolated state and target state, supporting seamless
 * mid-transition interruption without ever snapping back to neutral.
 */
export class EmotionInterpolator {
  private config: EmotionInterpolationConfig;
  private activeDurationMs: number;
  private activeEasing: InterpolationEasing;
  private fromEmotion: EmotionId;
  private targetEmotion: EmotionId;
  private startState: InterpolatedRigState;
  private currentState: InterpolatedRigState;
  private targetState: InterpolatedRigState;
  private startedAtMs: number;
  private updatedAtMs: number;
  private rawProgress: number;
  private easedProgress: number;
  private isTransitioning: boolean;
  private transitionCount: number;
  private interruptedCount: number;

  constructor(
    initialEmotion: EmotionId = 'neutral',
    config?: Partial<EmotionInterpolationConfig>,
    nowMs = 0
  ) {
    this.config = {
      durationMs: clamp(
        config?.durationMs ?? DEFAULT_INTERPOLATION_DURATION_MS,
        INTERPOLATION_MIN_MS,
        INTERPOLATION_MAX_MS
      ),
      easing: config?.easing ?? DEFAULT_INTERPOLATION_EASING,
      morphScale: clamp(config?.morphScale ?? 1.0, 0.5, 1.8),
    };
    this.activeDurationMs = this.config.durationMs;
    this.activeEasing = this.config.easing;
    this.fromEmotion = initialEmotion;
    this.targetEmotion = initialEmotion;
    const seed = getScaledTargetState(initialEmotion, this.config.morphScale);
    this.startState = cloneInterpolatedRigState(seed);
    this.currentState = cloneInterpolatedRigState(seed);
    this.targetState = cloneInterpolatedRigState(seed);
    this.startedAtMs = nowMs;
    this.updatedAtMs = nowMs;
    this.rawProgress = 1;
    this.easedProgress = 1;
    this.isTransitioning = false;
    this.transitionCount = 0;
    this.interruptedCount = 0;
  }

  public getConfig(): EmotionInterpolationConfig {
    return { ...this.config };
  }

  public setConfig(patch: Partial<EmotionInterpolationConfig>): void {
    if (patch.durationMs !== undefined) {
      this.config.durationMs = clamp(
        Math.round(patch.durationMs),
        INTERPOLATION_MIN_MS,
        INTERPOLATION_MAX_MS
      );
      this.activeDurationMs = this.config.durationMs;
    }
    if (patch.easing !== undefined) {
      this.config.easing = patch.easing;
      this.activeEasing = patch.easing;
    }
    if (patch.morphScale !== undefined) {
      this.config.morphScale = clamp(patch.morphScale, 0.5, 1.8);
      this.targetState = getScaledTargetState(this.targetEmotion, this.config.morphScale);
      if (!this.isTransitioning) {
        this.currentState = cloneInterpolatedRigState(this.targetState);
        this.startState = cloneInterpolatedRigState(this.targetState);
      }
    }
  }

  /**
   * Applies a species' default interpolation override, or reverts to RigForge defaults (400ms cubic).
   */
  public applySpeciesOverride(override?: Partial<SpeciesInterpolationOverride>): void {
    this.setConfig({
      durationMs: override?.durationMs ?? DEFAULT_INTERPOLATION_DURATION_MS,
      easing: override?.easing ?? DEFAULT_INTERPOLATION_EASING,
      morphScale: override?.morphScale ?? 1.0,
    });
  }

  /**
   * Begins interpolating from the CURRENT interpolated values toward the new target emotion.
   * If called mid-transition, seamlessly interrupts without snapping back to neutral.
   */
  public setTarget(
    emotion: EmotionId,
    nowMs: number,
    overrideConfig?: Partial<Pick<EmotionInterpolationConfig, 'durationMs' | 'easing'>>
  ): void {
    // Advance clock to capture exact current mid-flight pose before interrupting
    this.update(nowMs);

    const wasMidFlight = this.isTransitioning && this.rawProgress < 0.999;
    const nextTarget = getScaledTargetState(emotion, this.config.morphScale);

    // If already settled on the exact same emotion, no new transition needed
    if (!wasMidFlight && this.targetEmotion === emotion) {
      return;
    }

    if (wasMidFlight) {
      this.interruptedCount += 1;
    }

    this.fromEmotion = wasMidFlight ? this.targetEmotion : this.targetEmotion;
    this.targetEmotion = emotion;
    this.startState = cloneInterpolatedRigState(this.currentState);
    this.targetState = nextTarget;
    this.activeDurationMs = clamp(
      Math.round(overrideConfig?.durationMs ?? this.config.durationMs),
      INTERPOLATION_MIN_MS,
      INTERPOLATION_MAX_MS
    );
    this.activeEasing = overrideConfig?.easing ?? this.config.easing;
    this.startedAtMs = nowMs;
    this.updatedAtMs = nowMs;
    this.rawProgress = 0;
    this.easedProgress = 0;
    this.isTransitioning = true;
    this.transitionCount += 1;
  }

  /**
   * Hard-snaps to an emotion immediately (e.g., on character load or reduced-motion mode).
   */
  public snapTo(emotion: EmotionId, nowMs = this.updatedAtMs): void {
    const settled = getScaledTargetState(emotion, this.config.morphScale);
    this.fromEmotion = emotion;
    this.targetEmotion = emotion;
    this.startState = cloneInterpolatedRigState(settled);
    this.currentState = cloneInterpolatedRigState(settled);
    this.targetState = cloneInterpolatedRigState(settled);
    this.startedAtMs = nowMs;
    this.updatedAtMs = nowMs;
    this.rawProgress = 1;
    this.easedProgress = 1;
    this.isTransitioning = false;
  }

  /**
   * Advances interpolation to `nowMs` and returns the current interpolated rig state.
   */
  public update(nowMs: number): InterpolatedRigState {
    this.updatedAtMs = nowMs;
    if (!this.isTransitioning) {
      return this.getState();
    }

    const elapsed = Math.max(0, nowMs - this.startedAtMs);
    const raw = clamp(elapsed / Math.max(1, this.activeDurationMs), 0, 1);
    const eased = evaluateInterpolationEasing(raw, this.activeEasing);

    this.rawProgress = raw;
    this.easedProgress = eased;

    if (raw >= 1) {
      this.currentState = cloneInterpolatedRigState(this.targetState);
      this.isTransitioning = false;
      this.easedProgress = 1;
      return this.getState();
    }

    const next = {} as InterpolatedRigState;
    for (const key of RIG_KEYS) {
      next[key] = lerp(this.startState[key], this.targetState[key], eased);
    }
    this.currentState = sanitizeRigState(next);
    return this.getState();
  }

  public getState(): InterpolatedRigState {
    return cloneInterpolatedRigState(this.currentState);
  }

  public getTargetEmotion(): EmotionId {
    return this.targetEmotion;
  }

  public getSnapshot(): EmotionInterpolationSnapshot {
    return {
      fromEmotion: this.fromEmotion,
      targetEmotion: this.targetEmotion,
      current: this.getState(),
      rawProgress: this.rawProgress,
      easedProgress: this.easedProgress,
      durationMs: this.activeDurationMs,
      easing: this.activeEasing,
      morphScale: this.config.morphScale,
      isTransitioning: this.isTransitioning,
      transitionCount: this.transitionCount,
      interruptedCount: this.interruptedCount,
      startedAtMs: this.startedAtMs,
      updatedAtMs: this.updatedAtMs,
    };
  }

  public reset(initialEmotion: EmotionId = 'neutral', nowMs = 0): void {
    this.snapTo(initialEmotion, nowMs);
    this.transitionCount = 0;
    this.interruptedCount = 0;
  }
}
