import type {
  BehaviorActionDef,
  BehaviorActiveAction,
  BehaviorAdditiveOffsets,
  BehaviorCurve,
  BehaviorLogEntry,
  BehaviorProfile,
  BehaviorSnapshot,
  SpeciesDefinition,
} from './types';

export const ZERO_BEHAVIOR_OFFSETS: BehaviorAdditiveOffsets = {
  torsoY: 0,
  torsoRot: 0,
  torsoScaleX: 0,
  torsoScaleY: 0,
  headRot: 0,
  headY: 0,
  headX: 0,
  earLRot: 0,
  earRRot: 0,
  tailRot: 0,
  limbLRot: 0,
  limbRRot: 0,
  limbLY: 0,
  limbRY: 0,
  snoutX: 0,
  snoutY: 0,
  blinkAdd: 0,
  throatSwell: 0,
  tongueFlick: 0,
  antennaBob: 0,
  antennaBallSpin: 0,
  prismRot: 0,
  orbPulse: 0,
  coreShimmer: 0,
  sporeRelease: 0,
  bubblePop: 0,
  oozeWave: 0,
  sneezeJolt: 0,
  hoverLift: 0,
  colorCycle: 0,
  tailPuff: 0,
  reactionGlow: 0,
};

const OFFSET_KEYS = Object.keys(ZERO_BEHAVIOR_OFFSETS) as Array<keyof BehaviorAdditiveOffsets>;

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function createSeededRng(seed: number): () => number {
  let s = (Math.floor(seed) >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function rangeWithRng(rng: () => number, min: number, max: number): number {
  return min + (max - min) * rng();
}

export function evaluateBehaviorCurve(progress: number, curve: BehaviorCurve): number {
  const p = clamp(progress, 0, 1);
  switch (curve) {
    case 'sine':
      return Math.sin(p * Math.PI * 2);
    case 'pulse':
      return Math.sin(p * Math.PI);
    case 'doublePulse': {
      const a = p < 0.45 ? Math.sin((p / 0.45) * Math.PI) : 0;
      const b = p > 0.55 ? Math.sin(((p - 0.55) / 0.45) * Math.PI) : 0;
      return Math.max(a, b);
    }
    case 'flick':
      // Fast snap out, slightly slower ease back
      if (p < 0.25) return p / 0.25;
      return Math.pow(1 - (p - 0.25) / 0.75, 1.8);
    case 'snap':
      // Damped micro-oscillation for twitches / sneezes
      return Math.sin(p * Math.PI * 4) * Math.pow(1 - p, 1.5);
    default:
      return Math.sin(p * Math.PI);
  }
}

function buildHumanoidProfile(seed: number): BehaviorProfile {
  return {
    id: 'beh-humanoid',
    name: 'Composed Humanoid Idle',
    speciesId: 'humanoid',
    summary: 'Subtle breathing, occasional blinking, slight posture shifts, and calm head tilts.',
    seed,
    tickWindowMs: [4500, 9500],
    sequence: [
      {
        id: 'hum-breath',
        label: 'Subtle Breathing',
        channel: 'breath',
        description: 'Gentle chest rise and shoulder settle.',
        durationMs: 2600,
        minIntervalMs: 1200,
        maxIntervalMs: 2600,
        repeatRange: [1, 2],
        intensity: 0.65,
        curve: 'pulse',
        offsets: { torsoY: -3.2, torsoScaleY: 0.018, headY: -1.4 },
      },
      {
        id: 'hum-blink',
        label: 'Occasional Blink',
        channel: 'blink',
        description: 'Natural eyelid closure with occasional double blink.',
        durationMs: 240,
        minIntervalMs: 1800,
        maxIntervalMs: 4200,
        repeatRange: [1, 2],
        intensity: 1.0,
        curve: 'pulse',
        offsets: { blinkAdd: 1.0 },
      },
      {
        id: 'hum-posture',
        label: 'Posture Shift',
        channel: 'posture',
        description: 'Weight settles subtly left-to-right across the torso.',
        durationMs: 2200,
        minIntervalMs: 2400,
        maxIntervalMs: 4800,
        repeatRange: [1, 1],
        intensity: 0.6,
        curve: 'sine',
        offsets: { torsoRot: 2.8, torsoY: 2.0, limbLRot: -3.2, limbRRot: 3.2 },
      },
      {
        id: 'hum-tilt',
        label: 'Head Tilt',
        channel: 'head',
        description: 'Reflective slight head angle while listening.',
        durationMs: 1700,
        minIntervalMs: 2200,
        maxIntervalMs: 4500,
        repeatRange: [1, 1],
        intensity: 0.72,
        curve: 'pulse',
        offsets: { headRot: 5.5, headY: 1.6 },
      },
    ],
    ticks: [
      {
        id: 'hum-tick-tilt',
        label: 'Quick Head Tilt',
        channel: 'tick',
        description: 'Sudden curious micro-tilt.',
        durationMs: 650,
        minIntervalMs: 4500,
        maxIntervalMs: 9000,
        repeatRange: [1, 1],
        intensity: 0.85,
        curve: 'flick',
        isTick: true,
        offsets: { headRot: -7.5, headY: -2.0 },
      },
      {
        id: 'hum-tick-doubleblink',
        label: 'Double Blink',
        channel: 'blink',
        description: 'Quick attentive double blink.',
        durationMs: 420,
        minIntervalMs: 5000,
        maxIntervalMs: 9800,
        repeatRange: [1, 1],
        intensity: 1.0,
        curve: 'doublePulse',
        isTick: true,
        offsets: { blinkAdd: 1.0 },
      },
      {
        id: 'hum-tick-sneeze',
        label: 'Small Sneeze',
        channel: 'tick',
        description: 'Quick inhale and forward jolt.',
        durationMs: 580,
        minIntervalMs: 7500,
        maxIntervalMs: 14000,
        repeatRange: [1, 1],
        intensity: 0.82,
        curve: 'flick',
        isTick: true,
        offsets: { headY: 6.5, torsoY: 4.5, blinkAdd: 0.95, sneezeJolt: 1.0, headRot: 5 },
      },
    ],
  };
}

function buildPondFrogProfile(seed: number): BehaviorProfile {
  return {
    id: 'beh-frog',
    name: 'Pond Frog Idle',
    speciesId: 'frog',
    summary: 'Vocal sac throat swelling, relaxed blinks, quick tongue flicks, and webbed leg shifts.',
    seed,
    tickWindowMs: [3800, 8200],
    sequence: [
      {
        id: 'frog-throat',
        label: 'Throat Swelling',
        channel: 'throat',
        description: 'Rhythmic amphibian vocal sac expansion.',
        durationMs: 1400,
        minIntervalMs: 900,
        maxIntervalMs: 2200,
        repeatRange: [1, 3],
        intensity: 0.85,
        curve: 'pulse',
        offsets: { throatSwell: 0.95, headY: -1.8, torsoScaleY: 0.03 },
      },
      {
        id: 'frog-blink',
        label: 'Slow Pond Blink',
        channel: 'blink',
        description: 'Independent eyelid blink on turret eyes.',
        durationMs: 260,
        minIntervalMs: 1400,
        maxIntervalMs: 3200,
        repeatRange: [1, 2],
        intensity: 1.0,
        curve: 'pulse',
        offsets: { blinkAdd: 1.0, headY: 1.2 },
      },
      {
        id: 'frog-tongue',
        label: 'Tongue Flick',
        channel: 'tongue',
        description: 'Fast darting tongue flick to sample the air.',
        durationMs: 420,
        minIntervalMs: 2200,
        maxIntervalMs: 4800,
        repeatRange: [1, 1],
        intensity: 0.92,
        curve: 'flick',
        offsets: { tongueFlick: 1.0, headY: -2.0, throatSwell: 0.3 },
      },
      {
        id: 'frog-leg',
        label: 'Leg Shift',
        channel: 'limbs',
        description: 'Subtle crouch and webbed foot adjustment.',
        durationMs: 1100,
        minIntervalMs: 1800,
        maxIntervalMs: 3800,
        repeatRange: [1, 2],
        intensity: 0.78,
        curve: 'sine',
        offsets: { limbLRot: 8.5, limbRRot: -8.5, torsoY: 2.5, torsoScaleX: 0.025 },
      },
    ],
    ticks: [
      {
        id: 'frog-tick-tongue',
        label: 'Bug-Catch Flick',
        channel: 'tongue',
        description: 'Sudden rapid tongue snap.',
        durationMs: 380,
        minIntervalMs: 3500,
        maxIntervalMs: 7500,
        repeatRange: [1, 1],
        intensity: 1.0,
        curve: 'flick',
        isTick: true,
        offsets: { tongueFlick: 1.0, torsoY: -3.2, headRot: -4.5 },
      },
      {
        id: 'frog-tick-croak',
        label: 'Double Croak Swell',
        channel: 'throat',
        description: 'Two buoyant vocal sac puffs.',
        durationMs: 920,
        minIntervalMs: 4500,
        maxIntervalMs: 9000,
        repeatRange: [1, 1],
        intensity: 0.95,
        curve: 'doublePulse',
        isTick: true,
        offsets: { throatSwell: 1.0, torsoScaleX: 0.04, torsoScaleY: 0.04, headY: -3.0 },
      },
      {
        id: 'frog-tick-sneeze',
        label: 'Mist Sneeze',
        channel: 'tick',
        description: 'Bouncy micro-hop sneeze.',
        durationMs: 520,
        minIntervalMs: 6500,
        maxIntervalMs: 12000,
        repeatRange: [1, 1],
        intensity: 0.9,
        curve: 'flick',
        isTick: true,
        offsets: { sneezeJolt: 1.0, hoverLift: -8, blinkAdd: 0.9, headRot: 6 },
      },
    ],
  };
}

function buildPipPresetProfile(seed: number): BehaviorProfile {
  return {
    id: 'beh-pip-frog',
    name: 'Pip Energetic Frog',
    speciesId: 'frog',
    presetId: 'pip-frog',
    summary: 'Bouncy hover, rapid blinking, cheerful head wobble, agile tail flicks, and playful tongue darts.',
    seed,
    tickWindowMs: [2800, 6200],
    sequence: [
      {
        id: 'pip-bounce',
        label: 'Bouncy Hover',
        channel: 'posture',
        description: 'Springy buoyant micro-hops keeping Pip light on their feet.',
        durationMs: 1150,
        minIntervalMs: 400,
        maxIntervalMs: 1100,
        repeatRange: [2, 3],
        intensity: 0.88,
        curve: 'pulse',
        offsets: { hoverLift: -7.5, torsoScaleY: 0.045, torsoScaleX: -0.028, headY: -2.6 },
      },
      {
        id: 'pip-blink',
        label: 'Rapid Blinking',
        channel: 'blink',
        description: 'Quick double blinks full of curiosity.',
        durationMs: 360,
        minIntervalMs: 1100,
        maxIntervalMs: 2500,
        repeatRange: [1, 2],
        intensity: 1.0,
        curve: 'doublePulse',
        offsets: { blinkAdd: 1.0 },
      },
      {
        id: 'pip-wobble',
        label: 'Head Wobble',
        channel: 'head',
        description: 'Lively side-to-side head tilt oscillation.',
        durationMs: 1050,
        minIntervalMs: 900,
        maxIntervalMs: 2200,
        repeatRange: [1, 2],
        intensity: 0.84,
        curve: 'sine',
        offsets: { headRot: 8.5, headX: 3.2, throatSwell: 0.35 },
      },
      {
        id: 'pip-tail',
        label: 'Tail Flick',
        channel: 'tail',
        description: 'Brisk little tadpole-tail flick behind the body.',
        durationMs: 560,
        minIntervalMs: 800,
        maxIntervalMs: 1900,
        repeatRange: [2, 3],
        intensity: 0.9,
        curve: 'flick',
        offsets: { tailRot: 22, torsoRot: 2.2 },
      },
      {
        id: 'pip-throat',
        label: 'Throat Swell',
        channel: 'throat',
        description: 'Soft glowing vocal sac pulse between hops.',
        durationMs: 1000,
        minIntervalMs: 1200,
        maxIntervalMs: 2600,
        repeatRange: [1, 2],
        intensity: 0.78,
        curve: 'pulse',
        offsets: { throatSwell: 0.88, torsoScaleX: 0.025 },
      },
    ],
    ticks: [
      {
        id: 'pip-tick-tongue',
        label: 'Tongue Flick',
        channel: 'tongue',
        description: 'Playful darting tongue snap.',
        durationMs: 420,
        minIntervalMs: 3200,
        maxIntervalMs: 6500,
        repeatRange: [1, 1],
        intensity: 1.0,
        curve: 'flick',
        isTick: true,
        offsets: { tongueFlick: 1.0, headY: -2.8, throatSwell: 0.45 },
      },
      {
        id: 'pip-tick-wobble',
        label: 'Excited Head Tilt',
        channel: 'tick',
        description: 'Sudden curious head snap.',
        durationMs: 500,
        minIntervalMs: 3000,
        maxIntervalMs: 6200,
        repeatRange: [1, 1],
        intensity: 0.92,
        curve: 'snap',
        isTick: true,
        offsets: { headRot: -12, hoverLift: -4.5, earLRot: -8, earRRot: 8 },
      },
      {
        id: 'pip-tick-sneeze',
        label: 'Tiny Sneeze',
        channel: 'tick',
        description: 'Sudden bouncy micro-sneeze.',
        durationMs: 480,
        minIntervalMs: 5500,
        maxIntervalMs: 10500,
        repeatRange: [1, 1],
        intensity: 0.88,
        curve: 'flick',
        isTick: true,
        offsets: { sneezeJolt: 1.0, blinkAdd: 1.0, hoverLift: -9.5, headY: 4.5, tailRot: -16 },
      },
    ],
  };
}

function buildRaccoonProfile(seed: number, presetId?: string): BehaviorProfile {
  const isBandit = presetId === 'bandit-raccoon';
  return {
    id: isBandit ? 'beh-bandit-raccoon' : 'beh-raccoon',
    name: isBandit ? 'Bandit Mischief Idle' : 'Bandit Raccoon Idle',
    speciesId: 'raccoon',
    presetId,
    summary: isBandit
      ? 'Bushy tail wag, inquisitive ear rotation, rapid nose twitch, and paw adjustments.'
      : 'Tail sway, alert ear rotation, nose twitch, and nimble paw adjustment.',
    seed,
    tickWindowMs: [3200, 7400],
    sequence: [
      {
        id: 'rac-tail',
        label: isBandit ? 'Bushy Tail Wag' : 'Tail Sway',
        channel: 'tail',
        description: 'Gentle ringed-tail breeze sweep behind the torso.',
        durationMs: 2400,
        minIntervalMs: 1000,
        maxIntervalMs: 3000,
        repeatRange: [1, 2],
        intensity: isBandit ? 0.72 : 0.65,
        curve: 'sine',
        offsets: { tailRot: isBandit ? 15 : 11, torsoRot: 1.2 },
      },
      {
        id: 'rac-ears',
        label: 'Ear Rotation',
        channel: 'ears',
        description: 'Alert swiveling of rounded bandit ears.',
        durationMs: 900,
        minIntervalMs: 1200,
        maxIntervalMs: 2800,
        repeatRange: [1, 2],
        intensity: 0.85,
        curve: 'flick',
        offsets: { earLRot: -13, earRRot: 11, headRot: -2.2 },
      },
      {
        id: 'rac-nose',
        label: 'Nose Twitch',
        channel: 'snout',
        description: 'Quick sniffing twitch along the muzzle.',
        durationMs: 480,
        minIntervalMs: 1400,
        maxIntervalMs: 3200,
        repeatRange: [1, 3],
        intensity: 0.95,
        curve: 'doublePulse',
        offsets: { snoutY: -3.2, snoutX: 1.6, headY: -0.9 },
      },
      {
        id: 'rac-paws',
        label: 'Paw Adjustment',
        channel: 'limbs',
        description: 'Nimble shifting of front paws.',
        durationMs: 1100,
        minIntervalMs: 1600,
        maxIntervalMs: 3600,
        repeatRange: [1, 2],
        intensity: 0.74,
        curve: 'sine',
        offsets: { limbLRot: 10, limbRRot: -10, limbLY: -3.5, limbRY: 3.5 },
      },
    ],
    ticks: [
      {
        id: 'rac-tick-ear',
        label: 'Sudden Ear Twitch',
        channel: 'ears',
        description: 'Sharp independent ear flick toward a sound.',
        durationMs: 360,
        minIntervalMs: 3000,
        maxIntervalMs: 6500,
        repeatRange: [1, 1],
        intensity: 1.0,
        curve: 'snap',
        isTick: true,
        offsets: { earRRot: 22, headRot: 3.5 },
      },
      {
        id: 'rac-tick-tilt',
        label: 'Curious Head Tilt',
        channel: 'head',
        description: 'Quick inquisitive side tilt with wide eyes.',
        durationMs: 700,
        minIntervalMs: 4000,
        maxIntervalMs: 8000,
        repeatRange: [1, 1],
        intensity: 0.88,
        curve: 'flick',
        isTick: true,
        offsets: { headRot: 11, snoutY: -2.0, earLRot: -8 },
      },
      {
        id: 'rac-tick-sneeze',
        label: 'Dusty Sneeze',
        channel: 'tick',
        description: 'Quick snout wiggle and sneeze bounce.',
        durationMs: 520,
        minIntervalMs: 5800,
        maxIntervalMs: 11500,
        repeatRange: [1, 1],
        intensity: 0.9,
        curve: 'flick',
        isTick: true,
        offsets: { sneezeJolt: 1.0, snoutY: -4.0, blinkAdd: 0.95, headY: 5.5, earLRot: 16, earRRot: -16 },
      },
    ],
  };
}

function buildPrismAlienProfile(seed: number, presetId?: string): BehaviorProfile {
  const isVex = presetId === 'vex-triangle';
  return {
    id: isVex ? 'beh-vex-triangle' : 'beh-triangleAlien',
    name: isVex ? 'Vex-3 Telemetry Idle' : 'Prism Alien Idle',
    speciesId: 'triangleAlien',
    presetId,
    summary: isVex
      ? 'Antenna bob, weightless body sway, spinning antenna-ball rings, and triad eye blinks.'
      : 'Hover drift, antenna oscillation, subtle prism rotation, and synchronized eye blinks.',
    seed,
    tickWindowMs: [3600, 8200],
    sequence: [
      {
        id: 'vex-antenna-bob',
        label: isVex ? 'Antenna Bob' : 'Antenna Oscillation',
        channel: 'antenna',
        description: 'Resonant sway of the glowing receiver antennae.',
        durationMs: 1600,
        minIntervalMs: 600,
        maxIntervalMs: 1600,
        repeatRange: [1, 3],
        intensity: 0.88,
        curve: 'sine',
        offsets: { antennaBob: 11, earLRot: 9.5, earRRot: -9.5 },
      },
      {
        id: 'vex-sway',
        label: isVex ? 'Body Sway' : 'Hover Drift',
        channel: 'posture',
        description: 'Zero-gravity triangular hover drift.',
        durationMs: 2800,
        minIntervalMs: 800,
        maxIntervalMs: 2000,
        repeatRange: [1, 2],
        intensity: 0.78,
        curve: 'sine',
        offsets: { hoverLift: -9.0, torsoRot: 3.8, headX: 3.0 },
      },
      {
        id: 'vex-ball-spin',
        label: isVex ? 'Antenna-Ball Spin' : 'Prism Rotation',
        channel: 'orbit',
        description: isVex
          ? 'Rotating energy rings around each antenna bulb.'
          : 'Subtle crystalline facet rotation and shimmer.',
        durationMs: 2100,
        minIntervalMs: 1000,
        maxIntervalMs: 2400,
        repeatRange: [1, 2],
        intensity: 0.9,
        curve: 'pulse',
        offsets: { antennaBallSpin: 360, prismRot: 6.5, coreShimmer: 0.8 },
      },
      {
        id: 'vex-blink',
        label: 'Eye Blink',
        channel: 'blink',
        description: 'Clean triad shutter blink.',
        durationMs: 220,
        minIntervalMs: 1700,
        maxIntervalMs: 3900,
        repeatRange: [1, 2],
        intensity: 1.0,
        curve: 'pulse',
        offsets: { blinkAdd: 1.0 },
      },
    ],
    ticks: [
      {
        id: 'vex-tick-ping',
        label: 'Signal Ping',
        channel: 'antenna',
        description: 'Quick burst spin and luminous antenna flash.',
        durationMs: 560,
        minIntervalMs: 3400,
        maxIntervalMs: 7400,
        repeatRange: [1, 1],
        intensity: 1.0,
        curve: 'flick',
        isTick: true,
        offsets: { antennaBallSpin: 540, coreShimmer: 1.0, earLRot: -14, earRRot: 14, hoverLift: -5 },
      },
      {
        id: 'vex-tick-prism',
        label: 'Facet Realign',
        channel: 'head',
        description: 'Sharp geometric tilt to recalibrate sensors.',
        durationMs: 620,
        minIntervalMs: 4200,
        maxIntervalMs: 8800,
        repeatRange: [1, 1],
        intensity: 0.86,
        curve: 'snap',
        isTick: true,
        offsets: { prismRot: -12, headRot: -8.5 },
      },
    ],
  };
}

function buildAetherOrbProfile(seed: number): BehaviorProfile {
  return {
    id: 'beh-abstractOrb',
    name: 'Aether Orb Resonance',
    speciesId: 'abstractOrb',
    summary: 'Pulse expansion and contraction, orbital rotation, core shimmer, and size shift.',
    seed,
    tickWindowMs: [3500, 7800],
    sequence: [
      {
        id: 'orb-pulse',
        label: 'Pulse Expand/Contract',
        channel: 'breath',
        description: 'Harmonic breathing pulse across the sphere.',
        durationMs: 2200,
        minIntervalMs: 600,
        maxIntervalMs: 1600,
        repeatRange: [1, 3],
        intensity: 0.85,
        curve: 'sine',
        offsets: { orbPulse: 0.14, torsoScaleX: 0.055, torsoScaleY: 0.055 },
      },
      {
        id: 'orb-orbit',
        label: 'Orbital Rotation',
        channel: 'orbit',
        description: 'Accelerated sweep of the surrounding satellite orbs and ring.',
        durationMs: 2400,
        minIntervalMs: 800,
        maxIntervalMs: 2000,
        repeatRange: [1, 2],
        intensity: 0.9,
        curve: 'pulse',
        offsets: { prismRot: 18, limbLY: -10, limbRY: 10, hoverLift: -7 },
      },
      {
        id: 'orb-shimmer',
        label: 'Core Shimmer',
        channel: 'surface',
        description: 'Luminous glint ripples across the central cyclops iris.',
        durationMs: 1400,
        minIntervalMs: 1100,
        maxIntervalMs: 2600,
        repeatRange: [1, 2],
        intensity: 0.92,
        curve: 'pulse',
        offsets: { coreShimmer: 1.0, headY: -1.5 },
      },
      {
        id: 'orb-shift',
        label: 'Size Shift',
        channel: 'posture',
        description: 'Subtle buoyant scale swell while idling.',
        durationMs: 2000,
        minIntervalMs: 1800,
        maxIntervalMs: 3800,
        repeatRange: [1, 1],
        intensity: 0.72,
        curve: 'pulse',
        offsets: { torsoScaleX: 0.08, torsoScaleY: 0.08, hoverLift: -5 },
      },
    ],
    ticks: [
      {
        id: 'orb-tick-flare',
        label: 'Harmonic Flare',
        channel: 'surface',
        description: 'Sudden radiant pulse ring expansion.',
        durationMs: 680,
        minIntervalMs: 3500,
        maxIntervalMs: 7500,
        repeatRange: [1, 1],
        intensity: 1.0,
        curve: 'flick',
        isTick: true,
        offsets: { orbPulse: 0.24, coreShimmer: 1.0, hoverLift: -10 },
      },
      {
        id: 'orb-tick-blink',
        label: 'Aperture Blink',
        channel: 'blink',
        description: 'Crisp cyclops lens contraction.',
        durationMs: 300,
        minIntervalMs: 4200,
        maxIntervalMs: 9000,
        repeatRange: [1, 1],
        intensity: 0.95,
        curve: 'pulse',
        isTick: true,
        offsets: { blinkAdd: 0.9 },
      },
    ],
  };
}

function buildMossSlimeProfile(seed: number): BehaviorProfile {
  return {
    id: 'beh-blobSprite',
    name: 'Moss Slime Idle',
    speciesId: 'blobSprite',
    summary: 'Ooze sway, bubble pops, surface undulation, and drifting spore release.',
    seed,
    tickWindowMs: [3400, 7600],
    sequence: [
      {
        id: 'slime-sway',
        label: 'Ooze Sway',
        channel: 'posture',
        description: 'Gelatinous side-to-side jiggle across the base.',
        durationMs: 2100,
        minIntervalMs: 600,
        maxIntervalMs: 1700,
        repeatRange: [1, 3],
        intensity: 0.82,
        curve: 'sine',
        offsets: { torsoRot: 4.2, headX: 4.5, torsoScaleX: 0.04, torsoScaleY: -0.03 },
      },
      {
        id: 'slime-bubble',
        label: 'Bubble Pop',
        channel: 'surface',
        description: 'Translucent surface bubble rises and pops.',
        durationMs: 1200,
        minIntervalMs: 1200,
        maxIntervalMs: 2800,
        repeatRange: [1, 2],
        intensity: 0.92,
        curve: 'flick',
        offsets: { bubblePop: 1.0, torsoScaleY: 0.025 },
      },
      {
        id: 'slime-undulate',
        label: 'Surface Undulation',
        channel: 'surface',
        description: 'Soft ripple rolling across the moss body.',
        durationMs: 1900,
        minIntervalMs: 900,
        maxIntervalMs: 2200,
        repeatRange: [1, 2],
        intensity: 0.8,
        curve: 'sine',
        offsets: { oozeWave: 1.0, torsoScaleX: -0.045, torsoScaleY: 0.045 },
      },
      {
        id: 'slime-spore',
        label: 'Spore Release',
        channel: 'surface',
        description: 'Tiny luminous spores drift upward off the dome.',
        durationMs: 1800,
        minIntervalMs: 1800,
        maxIntervalMs: 3600,
        repeatRange: [1, 1],
        intensity: 0.9,
        curve: 'pulse',
        offsets: { sporeRelease: 1.0, torsoY: -2.0 },
      },
    ],
    ticks: [
      {
        id: 'slime-tick-pop',
        label: 'Double Bubble Pop',
        channel: 'surface',
        description: 'Rapid pair of rising slime bubbles.',
        durationMs: 900,
        minIntervalMs: 3200,
        maxIntervalMs: 6800,
        repeatRange: [1, 1],
        intensity: 1.0,
        curve: 'doublePulse',
        isTick: true,
        offsets: { bubblePop: 1.0, oozeWave: 0.85, torsoY: -3.5 },
      },
      {
        id: 'slime-tick-spores',
        label: 'Spore Puff',
        channel: 'surface',
        description: 'Sudden jiggle releasing a puff of spores.',
        durationMs: 1400,
        minIntervalMs: 4600,
        maxIntervalMs: 9400,
        repeatRange: [1, 1],
        intensity: 1.0,
        curve: 'flick',
        isTick: true,
        offsets: { sporeRelease: 1.0, sneezeJolt: 0.7, torsoScaleY: 0.07, torsoScaleX: -0.05 },
      },
    ],
  };
}

function buildCustomSpeciesProfile(species: SpeciesDefinition, seed: number): BehaviorProfile {
  const rng = createSeededRng(seed);
  const seq: BehaviorActionDef[] = [];
  const ticks: BehaviorActionDef[] = [];

  const isHover = species.rig.hoverAmp > 2 || species.bodyPlan === 'floating' || species.bodyPlan === 'geometric';
  seq.push({
    id: `${species.id}-idle-base`,
    label: isHover ? 'Buoyant Hover' : 'Gentle Breathing',
    channel: isHover ? 'posture' : 'breath',
    description: isHover
      ? 'Autonomous levitation drift scaled to species hover amplitude.'
      : 'Rhythmic core expansion derived from species squash factor.',
    durationMs: Math.round(rangeWithRng(rng, 1600, 2600)),
    minIntervalMs: 700,
    maxIntervalMs: 1800,
    repeatRange: [1, 3],
    intensity: clamp(0.6 + species.rig.squashAmt * 3, 0.55, 0.95),
    curve: isHover ? 'sine' : 'pulse',
    offsets: isHover
      ? { hoverLift: -clamp(species.rig.hoverAmp * 0.8, 5, 11), torsoRot: 2.8 }
      : { torsoY: -3.0, torsoScaleY: clamp(species.rig.squashAmt, 0.02, 0.06), torsoScaleX: -0.018 },
  });

  seq.push({
    id: `${species.id}-blink`,
    label: 'Natural Blink',
    channel: 'blink',
    description: `Periodic blink adapted for ${species.eyeLayout} eyes.`,
    durationMs: Math.round(rangeWithRng(rng, 210, 340)),
    minIntervalMs: 1400,
    maxIntervalMs: 3600,
    repeatRange: [1, 2],
    intensity: 1.0,
    curve: rng() > 0.5 ? 'doublePulse' : 'pulse',
    offsets: { blinkAdd: 1.0 },
  });

  if (species.earType !== 'none') {
    const isAnt = species.earType === 'antennae';
    seq.push({
      id: `${species.id}-ear`,
      label: isAnt ? 'Antenna Bob' : 'Ear Rotation',
      channel: isAnt ? 'antenna' : 'ears',
      description: `Autonomous micro-motion for ${species.earType} appendages.`,
      durationMs: Math.round(rangeWithRng(rng, 700, 1500)),
      minIntervalMs: 1100,
      maxIntervalMs: 2800,
      repeatRange: [1, 2],
      intensity: 0.85,
      curve: isAnt ? 'sine' : 'flick',
      offsets: isAnt
        ? { antennaBob: 10, antennaBallSpin: 180, earLRot: 8.5, earRRot: -8.5 }
        : { earLRot: -12, earRRot: 12 },
    });
    ticks.push({
      id: `${species.id}-tick-ear`,
      label: isAnt ? 'Signal Pulse' : 'Ear Twitch',
      channel: isAnt ? 'antenna' : 'ears',
      description: 'Sudden appendage flick.',
      durationMs: 420,
      minIntervalMs: 3200,
      maxIntervalMs: 7000,
      repeatRange: [1, 1],
      intensity: 0.96,
      curve: 'snap',
      isTick: true,
      offsets: isAnt
        ? { antennaBallSpin: 360, coreShimmer: 0.85, earLRot: -13, earRRot: 13 }
        : { earRRot: 20, headRot: 3 },
    });
  }

  if (species.tailType !== 'none') {
    seq.push({
      id: `${species.id}-tail`,
      label: 'Tail Sway',
      channel: 'tail',
      description: `Expressive sweep for ${species.tailType} tail.`,
      durationMs: Math.round(rangeWithRng(rng, 1100, 2000)),
      minIntervalMs: 800,
      maxIntervalMs: 2200,
      repeatRange: [2, 3],
      intensity: 0.86,
      curve: 'sine',
      offsets: { tailRot: 18 },
    });
  }

  if (species.snoutType === 'wideFrog') {
    seq.push({
      id: `${species.id}-throat`,
      label: 'Throat Swell',
      channel: 'throat',
      description: 'Vocal sac swell and darting tongue micro-movement.',
      durationMs: 1250,
      minIntervalMs: 1100,
      maxIntervalMs: 2600,
      repeatRange: [1, 2],
      intensity: 0.84,
      curve: 'pulse',
      offsets: { throatSwell: 0.88 },
    });
    ticks.push({
      id: `${species.id}-tick-tongue`,
      label: 'Tongue Flick',
      channel: 'tongue',
      description: 'Fast amphibian tongue snap.',
      durationMs: 400,
      minIntervalMs: 3800,
      maxIntervalMs: 8000,
      repeatRange: [1, 1],
      intensity: 0.95,
      curve: 'flick',
      isTick: true,
      offsets: { tongueFlick: 1.0 },
    });
  } else if (species.snoutType === 'muzzle') {
    seq.push({
      id: `${species.id}-snout`,
      label: 'Nose Twitch',
      channel: 'snout',
      description: 'Sniffing micro-twitch along the snout.',
      durationMs: 520,
      minIntervalMs: 1500,
      maxIntervalMs: 3400,
      repeatRange: [1, 2],
      intensity: 0.9,
      curve: 'doublePulse',
      offsets: { snoutY: -3.0, snoutX: 1.5 },
    });
  } else if (species.silhouette === 'blob') {
    seq.push({
      id: `${species.id}-surface`,
      label: 'Bubble & Spore',
      channel: 'surface',
      description: 'Gelatinous surface ripple with bubble pop.',
      durationMs: 1500,
      minIntervalMs: 1400,
      maxIntervalMs: 3200,
      repeatRange: [1, 1],
      intensity: 0.88,
      curve: 'flick',
      offsets: { bubblePop: 0.9, sporeRelease: 0.65, oozeWave: 0.8 },
    });
  } else if (species.silhouette === 'orb') {
    seq.push({
      id: `${species.id}-orb`,
      label: 'Core Shimmer',
      channel: 'surface',
      description: 'Orbital pulse and luminous shimmer.',
      durationMs: 1600,
      minIntervalMs: 1200,
      maxIntervalMs: 2800,
      repeatRange: [1, 1],
      intensity: 0.85,
      curve: 'pulse',
      offsets: { orbPulse: 0.14, coreShimmer: 0.9 },
    });
  }

  if (species.limbPlan !== 'none') {
    seq.push({
      id: `${species.id}-limbs`,
      label: 'Limb Shift',
      channel: 'limbs',
      description: `Subtle balance shift for ${species.limbPlan}.`,
      durationMs: 1300,
      minIntervalMs: 1500,
      maxIntervalMs: 3400,
      repeatRange: [1, 2],
      intensity: 0.72,
      curve: 'sine',
      offsets: { limbLRot: 8, limbRRot: -8 },
    });
  }

  ticks.push({
    id: `${species.id}-tick-tilt`,
    label: 'Quick Head Tilt',
    channel: 'tick',
    description: 'Unpredictable inquisitive tilt.',
    durationMs: 580,
    minIntervalMs: 3800,
    maxIntervalMs: 8200,
    repeatRange: [1, 1],
    intensity: 0.86,
    curve: 'flick',
    isTick: true,
    offsets: { headRot: rng() > 0.5 ? 9.5 : -9.5, headY: -2.0 },
  });

  ticks.push({
    id: `${species.id}-tick-sneeze`,
    label: 'Quick Sneeze',
    channel: 'tick',
    description: 'Playful micro-jolt sneeze.',
    durationMs: 520,
    minIntervalMs: 6200,
    maxIntervalMs: 12500,
    repeatRange: [1, 1],
    intensity: 0.84,
    curve: 'flick',
    isTick: true,
    offsets: { sneezeJolt: 0.95, blinkAdd: 0.9, torsoY: 3.5, headY: 4.5 },
  });

  return {
    id: `beh-custom-${species.id}-${seed}`,
    name: `${species.name} Custom Idle`,
    speciesId: species.id,
    summary: `Generated from ${species.bodyPlan} traits (${species.earType} ears, ${species.tailType} tail, ${species.limbPlan}).`,
    seed,
    tickWindowMs: [3400, 8200],
    sequence: seq,
    ticks,
  };
}

/**
 * Generates a species-specific autonomous idle behavior profile.
 * Supports built-in species IDs, character presets (pip-frog, vex-triangle, bandit-raccoon),
 * and any user-created custom SpeciesDefinition.
 */
export function generateBehaviorProfile(
  species: SpeciesDefinition,
  options?: { presetId?: string; seed?: number }
): BehaviorProfile {
  const seed = options?.seed ?? 101;
  const presetId = options?.presetId;

  if (presetId === 'pip-frog') return buildPipPresetProfile(seed);
  if (presetId === 'vex-triangle') return buildPrismAlienProfile(seed, 'vex-triangle');
  if (presetId === 'bandit-raccoon') return buildRaccoonProfile(seed, 'bandit-raccoon');
  if (presetId === 'caeley-cat') return buildCatProfile(seed, 'caeley-cat');
  if (presetId === 'billie-platypus') return buildPlatypusProfile(seed, 'billie-platypus');
  if (presetId === 'kiwi-bird') return buildBirdProfile(seed, 'kiwi-bird');
  if (presetId === 'binford-ibis') return buildIbisProfile(seed, 'binford-ibis');
  if (presetId === 'annie-jellyfish') return buildJellyfishProfile(seed, 'annie-jellyfish');
  if (presetId === 'sora-moth') return buildMothProfile(seed, 'sora-moth');
  if (presetId === 'vesper-bat') return buildBatProfile(seed, 'vesper-bat');
  if (presetId === 'chiron-centaur') return buildCentaurProfile(seed, 'chiron-centaur');
  if (presetId === 'lyra-unicorn') return buildUnicornProfile(seed, 'lyra-unicorn');
  if (presetId === 'vlad-vampire') return buildVampireProfile(seed, 'vlad-vampire');
  if (presetId === 'unit-r0b') return buildRobotProfile(seed, 'unit-r0b');
  if (presetId === 'ember-dragon') return buildDragonProfile(seed, 'ember-dragon');
  if (presetId === 'kumi-kitsune') return buildKitsuneProfile(seed, 'kumi-kitsune');
  if (presetId === 'solaris-phoenix') return buildPhoenixProfile(seed, 'solaris-phoenix');
  if (presetId === 'barnabas-owl') return buildOwlProfile(seed, 'barnabas-owl');
  if (presetId === 'inky-octopus') return buildOctopusProfile(seed, 'inky-octopus');

  switch (species.id) {
    case 'humanoid':
      return buildHumanoidProfile(seed);
    case 'frog':
      return buildPondFrogProfile(seed);
    case 'raccoon':
      return buildRaccoonProfile(seed);
    case 'cat':
      return buildCatProfile(seed);
    case 'platypus':
      return buildPlatypusProfile(seed);
    case 'bird':
      return buildBirdProfile(seed);
    case 'ibis':
      return buildIbisProfile(seed);
    case 'jellyfish':
      return buildJellyfishProfile(seed);
    case 'moth':
      return buildMothProfile(seed);
    case 'bat':
      return buildBatProfile(seed);
    case 'centaur':
      return buildCentaurProfile(seed);
    case 'unicorn':
      return buildUnicornProfile(seed);
    case 'vampire':
      return buildVampireProfile(seed);
    case 'robot':
      return buildRobotProfile(seed);
    case 'dragon':
      return buildDragonProfile(seed);
    case 'kitsune':
      return buildKitsuneProfile(seed);
    case 'phoenix':
      return buildPhoenixProfile(seed);
    case 'owl':
      return buildOwlProfile(seed);
    case 'octopus':
      return buildOctopusProfile(seed);
    case 'triangleAlien':
      return buildPrismAlienProfile(seed);
    case 'abstractOrb':
      return buildAetherOrbProfile(seed);
    case 'blobSprite':
      return buildMossSlimeProfile(seed);
    default:
      return buildCustomSpeciesProfile(species, seed);
  }
}

function buildCatProfile(seed: number, presetId?: string): BehaviorProfile {
  const isCaeley = presetId === 'caeley-cat';
  return {
    id: isCaeley ? 'beh-caeley-cat' : 'beh-cat',
    name: isCaeley ? 'Caeley Cozy Idle' : 'Feline Idle',
    speciesId: 'cat',
    presetId,
    summary: 'Slow curled tail sweep, affectionate slow blinks, ear flicks, and purr breathing.',
    seed,
    tickWindowMs: [3800, 8600],
    sequence: [
      {
        id: 'cat-tail',
        label: 'Curled Tail Drift',
        channel: 'tail',
        description: 'Unbothered slow S-curve tail sweep.',
        durationMs: 2800,
        minIntervalMs: 1200,
        maxIntervalMs: 3200,
        repeatRange: [1, 2],
        intensity: 0.78,
        curve: 'sine',
        offsets: { tailRot: 14, torsoRot: 0.8 },
      },
      {
        id: 'cat-slow-blink',
        label: 'Affectionate Slow Blink',
        channel: 'blink',
        description: 'Calm trusting feline slow blink.',
        durationMs: 680,
        minIntervalMs: 2600,
        maxIntervalMs: 5600,
        repeatRange: [1, 1],
        intensity: 0.92,
        curve: 'pulse',
        offsets: { blinkAdd: 0.92, headY: 1.5 },
      },
      {
        id: 'cat-ears',
        label: 'Ear Radar Flick',
        channel: 'ears',
        description: 'Sharp independent swivel of pointed cat ears.',
        durationMs: 640,
        minIntervalMs: 1600,
        maxIntervalMs: 3800,
        repeatRange: [1, 2],
        intensity: 0.86,
        curve: 'flick',
        offsets: { earLRot: -12, earRRot: 16, headRot: 2 },
      },
      {
        id: 'cat-purr',
        label: 'Purr Breath',
        channel: 'breath',
        description: 'Soft rhythmic chest rise and relaxed shoulder settle.',
        durationMs: 1900,
        minIntervalMs: 1400,
        maxIntervalMs: 3200,
        repeatRange: [1, 2],
        intensity: 0.72,
        curve: 'sine',
        offsets: { torsoScaleX: 0.025, torsoScaleY: 0.018, torsoY: -1.5 },
      },
    ],
    ticks: [
      {
        id: 'cat-tick-ear',
        label: 'Single Ear Twitch',
        channel: 'ears',
        description: 'Quick twitch of the right ear.',
        durationMs: 340,
        minIntervalMs: 3800,
        maxIntervalMs: 8200,
        repeatRange: [1, 1],
        intensity: 0.96,
        curve: 'snap',
        isTick: true,
        offsets: { earRRot: 24, snoutY: -1.8 },
      },
      {
        id: 'cat-tick-tilt',
        label: 'Head Tilt & Blink',
        channel: 'tick',
        description: 'Gentle curious feline head lean.',
        durationMs: 920,
        minIntervalMs: 4600,
        maxIntervalMs: 9600,
        repeatRange: [1, 1],
        intensity: 0.88,
        curve: 'pulse',
        isTick: true,
        offsets: { headRot: isCaeley ? 11 : -10, headY: -2, snoutX: 1.4 },
      },
    ],
  };
}

function buildPlatypusProfile(seed: number, presetId?: string): BehaviorProfile {
  return {
    id: presetId ? `beh-${presetId}` : 'beh-platypus',
    name: 'Billabong Drift Idle',
    speciesId: 'platypus',
    presetId,
    summary: 'Calm paddle tail drift, gentle duck-bill bob, and webbed foot wiggles.',
    seed,
    tickWindowMs: [3600, 8200],
    sequence: [
      {
        id: 'plat-tail',
        label: 'Paddle Tail Drift',
        channel: 'tail',
        description: 'Steady flat paddle tail balance sway.',
        durationMs: 2600,
        minIntervalMs: 1100,
        maxIntervalMs: 2900,
        repeatRange: [1, 2],
        intensity: 0.74,
        curve: 'sine',
        offsets: { tailRot: 11, torsoRot: 1.2 },
      },
      {
        id: 'plat-bill',
        label: 'Bill Dip & Sniff',
        channel: 'snout',
        description: 'Curious dip and sweep of the flat duck bill.',
        durationMs: 1100,
        minIntervalMs: 1500,
        maxIntervalMs: 3600,
        repeatRange: [1, 2],
        intensity: 0.85,
        curve: 'doublePulse',
        offsets: { snoutY: 3.5, snoutX: 2.2, headRot: 3.5 },
      },
      {
        id: 'plat-feet',
        label: 'Webbed Foot Wiggle',
        channel: 'limbs',
        description: 'Playful alternating balance shift.',
        durationMs: 1200,
        minIntervalMs: 1800,
        maxIntervalMs: 4000,
        repeatRange: [1, 2],
        intensity: 0.76,
        curve: 'sine',
        offsets: { limbLRot: 10, limbRRot: -10, torsoY: -2 },
      },
    ],
    ticks: [
      {
        id: 'plat-tick-bob',
        label: 'Buoyant Hop Bob',
        channel: 'tick',
        description: 'Quick playful semi-aquatic shake.',
        durationMs: 620,
        minIntervalMs: 4200,
        maxIntervalMs: 9000,
        repeatRange: [1, 1],
        intensity: 0.9,
        curve: 'flick',
        isTick: true,
        offsets: { headRot: -9, torsoScaleX: 0.04, torsoScaleY: -0.04, tailRot: 14 },
      },
      {
        id: 'plat-tick-shake',
        label: 'Bill Shake',
        channel: 'tick',
        description: 'Brisk dry-off flick across bill and tail.',
        durationMs: 480,
        minIntervalMs: 5200,
        maxIntervalMs: 10200,
        repeatRange: [1, 1],
        intensity: 0.86,
        curve: 'snap',
        isTick: true,
        offsets: { snoutX: 4, headRot: 8, tailRot: -12 },
      },
    ],
  };
}

function buildBirdProfile(seed: number, presetId?: string): BehaviorProfile {
  return {
    id: presetId ? `beh-${presetId}` : 'beh-bird',
    name: 'Parrot Perch Idle',
    speciesId: 'bird',
    presetId,
    summary: 'Signature parrot head tilts, crest bobs, wing ruffles, and fan-tail balance.',
    seed,
    tickWindowMs: [2800, 6800],
    sequence: [
      {
        id: 'bird-head-tilt',
        label: 'Parrot Head Tilt',
        channel: 'head',
        description: 'Classic inquisitive bird head-tilt held briefly to inspect the room.',
        durationMs: 1650,
        minIntervalMs: 1100,
        maxIntervalMs: 2600,
        repeatRange: [1, 2],
        intensity: 0.95,
        curve: 'pulse',
        offsets: { headRot: 22, headX: 4, headY: -2, earLRot: -10, earRRot: 10 },
      },
      {
        id: 'bird-tail',
        label: 'Fan Tail Balance',
        channel: 'tail',
        description: 'Smooth perch balance sway of layered tail feathers.',
        durationMs: 2100,
        minIntervalMs: 1000,
        maxIntervalMs: 2600,
        repeatRange: [1, 2],
        intensity: 0.72,
        curve: 'sine',
        offsets: { tailRot: 12, torsoRot: 1.5 },
      },
      {
        id: 'bird-wings',
        label: 'Wing Ruffle',
        channel: 'limbs',
        description: 'Crisp fluff and tuck of parrot wings.',
        durationMs: 740,
        minIntervalMs: 1800,
        maxIntervalMs: 4200,
        repeatRange: [1, 2],
        intensity: 0.88,
        curve: 'doublePulse',
        offsets: { limbLRot: 18, limbRRot: -18, torsoScaleX: 0.04, torsoY: -3 },
      },
    ],
    ticks: [
      {
        id: 'bird-tick-tilt-flip',
        label: 'Opposite Head Tilt',
        channel: 'tick',
        description: 'Snappy parrot head tilt to the opposite angle.',
        durationMs: 880,
        minIntervalMs: 2900,
        maxIntervalMs: 6200,
        repeatRange: [1, 1],
        intensity: 1.0,
        curve: 'snap',
        isTick: true,
        offsets: { headRot: -26, headX: -5, headY: -3, earLRot: -14 },
      },
      {
        id: 'bird-tick-chirp',
        label: 'Chirp Bob',
        channel: 'tick',
        description: 'Playful vertical bob and crest perk.',
        durationMs: 500,
        minIntervalMs: 4200,
        maxIntervalMs: 8600,
        repeatRange: [1, 1],
        intensity: 0.9,
        curve: 'flick',
        isTick: true,
        offsets: { hoverLift: -7, headY: -4, snoutY: -2, earLRot: -18 },
      },
    ],
  };
}

function buildIbisProfile(seed: number, presetId?: string): BehaviorProfile {
  return {
    id: presetId ? `beh-${presetId}` : 'beh-ibis',
    name: 'Bin Chicken Idle',
    speciesId: 'ibis',
    presetId,
    summary: 'Jaunty bin-inspect head dips, cheeky side-eye tilts, beak probes, and bustle shakes.',
    seed,
    tickWindowMs: [3000, 7200],
    sequence: [
      {
        id: 'ibis-probe',
        label: 'Beak Probe Dip',
        channel: 'snout',
        description: 'Signature downward-curved beak dip hunting for hot chips.',
        durationMs: 1200,
        minIntervalMs: 1400,
        maxIntervalMs: 3200,
        repeatRange: [1, 2],
        intensity: 0.9,
        curve: 'doublePulse',
        offsets: { headY: 9, headRot: 8, snoutY: 4, torsoRot: 2.2 },
      },
      {
        id: 'ibis-bustle',
        label: 'Bustle Feather Shake',
        channel: 'tail',
        description: 'Fluffy dark-tipped tail bustle shake.',
        durationMs: 1700,
        minIntervalMs: 1200,
        maxIntervalMs: 3000,
        repeatRange: [1, 2],
        intensity: 0.78,
        curve: 'sine',
        offsets: { tailRot: 14, torsoScaleX: 0.025 },
      },
      {
        id: 'ibis-wings',
        label: 'Wing Shift',
        channel: 'limbs',
        description: 'Alert tuck and puff along white-and-black wings.',
        durationMs: 920,
        minIntervalMs: 1800,
        maxIntervalMs: 4200,
        repeatRange: [1, 2],
        intensity: 0.78,
        curve: 'flick',
        offsets: { limbLRot: 14, limbRRot: -14, torsoY: -2 },
      },
    ],
    ticks: [
      {
        id: 'ibis-tick-sideeye',
        label: 'Cheeky Side-Eye Tilt',
        channel: 'tick',
        description: 'Suspicious sharp head angle scanning for dropped snacks.',
        durationMs: 820,
        minIntervalMs: 3200,
        maxIntervalMs: 6800,
        repeatRange: [1, 1],
        intensity: 0.95,
        curve: 'snap',
        isTick: true,
        offsets: { headRot: -19, headX: -4, headY: -2.5 },
      },
      {
        id: 'ibis-tick-strut',
        label: 'Bin Strut Bob',
        channel: 'tick',
        description: 'Confident little stride bounce.',
        durationMs: 560,
        minIntervalMs: 4800,
        maxIntervalMs: 9400,
        repeatRange: [1, 1],
        intensity: 0.88,
        curve: 'flick',
        isTick: true,
        offsets: { hoverLift: -6, torsoRot: -3.2, tailRot: -14 },
      },
    ],
  };
}

function buildJellyfishProfile(seed: number, presetId?: string): BehaviorProfile {
  return {
    id: presetId ? `beh-${presetId}` : 'beh-jellyfish',
    name: 'Pelagic Drift Idle',
    speciesId: 'jellyfish',
    presetId,
    summary: 'Buoyant bell propulsion pulse, trailing spring tentacles, and bioluminescent mantle shimmer.',
    seed,
    tickWindowMs: [3800, 8800],
    sequence: [
      {
        id: 'jly-bell-pulse',
        label: 'Bell Propulsion Pulse',
        channel: 'breath',
        description: 'Translucent bell expands softly and glides upward.',
        durationMs: 2800,
        minIntervalMs: 1100,
        maxIntervalMs: 2400,
        repeatRange: [1, 2],
        intensity: 0.88,
        curve: 'pulse',
        offsets: { torsoScaleX: 0.06, torsoScaleY: -0.05, hoverLift: -11, oozeWave: 0.9 },
      },
      {
        id: 'jly-tentacles',
        label: 'Tentacle Current Sway',
        channel: 'limbs',
        description: 'Long ribbons drift smoothly with ocean currents.',
        durationMs: 3200,
        minIntervalMs: 1200,
        maxIntervalMs: 2800,
        repeatRange: [1, 2],
        intensity: 0.84,
        curve: 'sine',
        offsets: { limbLRot: 18, limbRRot: -18, tailRot: 16 },
      },
      {
        id: 'jly-shimmer',
        label: 'Bioluminescent Mantle',
        channel: 'surface',
        description: 'Soft harmonic pulse across the inner bell.',
        durationMs: 2200,
        minIntervalMs: 1800,
        maxIntervalMs: 4200,
        repeatRange: [1, 2],
        intensity: 0.82,
        curve: 'sine',
        offsets: { coreShimmer: 0.85, orbPulse: 0.14 },
      },
    ],
    ticks: [
      {
        id: 'jly-tick-bubble',
        label: 'Current Swirl Bubble',
        channel: 'tick',
        description: 'Playful rising micro-bubble drift.',
        durationMs: 1100,
        minIntervalMs: 4200,
        maxIntervalMs: 9200,
        repeatRange: [1, 1],
        intensity: 0.85,
        curve: 'pulse',
        isTick: true,
        offsets: { bubblePop: 0.95, hoverLift: -6, torsoRot: 3 },
      },
      {
        id: 'jly-tick-glow',
        label: 'Abyssal Pulse Flare',
        channel: 'tick',
        description: 'Momentary glowing ring across translucent dome.',
        durationMs: 950,
        minIntervalMs: 5200,
        maxIntervalMs: 11000,
        repeatRange: [1, 1],
        intensity: 0.88,
        curve: 'flick',
        isTick: true,
        offsets: { reactionGlow: 0.45, coreShimmer: 1.0 },
      },
    ],
  };
}

function buildMothProfile(seed: number, presetId?: string): BehaviorProfile {
  const isSoraMoth = presetId === 'sora-moth';
  return {
    id: isSoraMoth ? 'beh-sora-moth' : 'beh-moth',
    name: isSoraMoth ? 'Sora Flutter Idle' : 'Luna Moth Idle',
    speciesId: 'moth',
    presetId,
    summary: 'Rapid scalloped wing flutter, feathery antennae sweeps, and curious light-tracking head turns.',
    seed,
    tickWindowMs: [2800, 6800],
    sequence: [
      {
        id: 'mth-flutter',
        label: 'Wing Flutter',
        channel: 'limbs',
        description: 'Light layered luna moth wing beats keeping Sora gently airborne.',
        durationMs: 920,
        minIntervalMs: 700,
        maxIntervalMs: 1800,
        repeatRange: [2, 3],
        intensity: 0.92,
        curve: 'doublePulse',
        offsets: { limbLRot: 28, limbRRot: -28, hoverLift: -6, oozeWave: 1.0 },
      },
      {
        id: 'mth-antennae',
        label: 'Feathery Antenna Sweep',
        channel: 'antenna',
        description: 'Sensitive fern-like antennae sample nearby warmth and light.',
        durationMs: 1650,
        minIntervalMs: 1200,
        maxIntervalMs: 3000,
        repeatRange: [1, 2],
        intensity: 0.85,
        curve: 'sine',
        offsets: { earLRot: -16, earRRot: 16, coreShimmer: 0.48 },
      },
      {
        id: 'mth-light-track',
        label: 'Light-Tracking Tilt',
        channel: 'head',
        description: 'Turns curiously toward bright lantern light with soft wide eyes.',
        durationMs: 1900,
        minIntervalMs: 1400,
        maxIntervalMs: 3400,
        repeatRange: [1, 2],
        intensity: 0.86,
        curve: 'pulse',
        offsets: { headRot: 12, headX: 4, headY: -2 },
      },
    ],
    ticks: [
      {
        id: 'mth-tick-burst',
        label: 'Dusty Wing Shimmer',
        channel: 'tick',
        description: 'Quick rapid flutter releasing moonlit golden dust motes.',
        durationMs: 620,
        minIntervalMs: 3400,
        maxIntervalMs: 7200,
        repeatRange: [1, 1],
        intensity: 0.94,
        curve: 'snap',
        isTick: true,
        offsets: { limbLRot: 36, limbRRot: -36, sporeRelease: 0.92, hoverLift: -9 },
      },
      {
        id: 'mth-tick-lamp',
        label: 'Bright Source Lock',
        channel: 'tick',
        description: 'Sudden eager perk toward a glowing speck.',
        durationMs: 740,
        minIntervalMs: 4200,
        maxIntervalMs: 8800,
        repeatRange: [1, 1],
        intensity: 0.88,
        curve: 'flick',
        isTick: true,
        offsets: { headRot: -15, earLRot: -14, earRRot: 14, torsoY: -3 },
      },
    ],
  };
}

function buildBatProfile(seed: number, presetId?: string): BehaviorProfile {
  return {
    id: presetId ? `beh-${presetId}` : 'beh-bat',
    name: 'Nocturnal Perch Idle',
    speciesId: 'bat',
    presetId,
    summary: 'Gentle hanging perch sway, cozy wing-wrap tuck, radar ear swivels, and sonar-ping echolocation rings.',
    seed,
    tickWindowMs: [2900, 6800],
    sequence: [
      {
        id: 'bat-wing-wrap',
        label: 'Wing-Wrap Idle',
        channel: 'limbs',
        description: 'Tucks scalloped wings snugly around torso like a velvet cloak.',
        durationMs: 2200,
        minIntervalMs: 1400,
        maxIntervalMs: 3200,
        repeatRange: [1, 2],
        intensity: 0.88,
        curve: 'pulse',
        offsets: { limbLRot: -28, limbRRot: 28, oozeWave: -0.95, torsoScaleX: -0.02 },
      },
      {
        id: 'bat-sonar-ping',
        label: 'Sonar Ping Pulse',
        channel: 'surface',
        description: 'Emits concentric echolocation sonar rings while listening intently.',
        durationMs: 1200,
        minIntervalMs: 1600,
        maxIntervalMs: 3600,
        repeatRange: [1, 2],
        intensity: 0.92,
        curve: 'flick',
        offsets: { reactionGlow: 0.58, coreShimmer: 0.9, earLRot: -10, earRRot: 10 },
      },
      {
        id: 'bat-hang-sway',
        label: 'Perch Hang Sway',
        channel: 'posture',
        description: 'Soft pendulum rock suspended from moonlit perch.',
        durationMs: 2600,
        minIntervalMs: 1100,
        maxIntervalMs: 2600,
        repeatRange: [1, 2],
        intensity: 0.78,
        curve: 'sine',
        offsets: { torsoRot: 3.4, headRot: -3, hoverLift: 3 },
      },
    ],
    ticks: [
      {
        id: 'bat-tick-radar',
        label: 'Sonar Ear Snap',
        channel: 'ears',
        description: 'Independent high-frequency swivel of tall bat ears.',
        durationMs: 420,
        minIntervalMs: 3200,
        maxIntervalMs: 7000,
        repeatRange: [1, 1],
        intensity: 0.94,
        curve: 'snap',
        isTick: true,
        offsets: { earLRot: -24, earRRot: 22, headRot: 5 },
      },
      {
        id: 'bat-tick-chirp',
        label: 'Echolocation Chirp',
        channel: 'tick',
        description: 'Quick bright sonar pulse ping.',
        durationMs: 680,
        minIntervalMs: 4600,
        maxIntervalMs: 9200,
        repeatRange: [1, 1],
        intensity: 0.9,
        curve: 'flick',
        isTick: true,
        offsets: { reactionGlow: 0.72, coreShimmer: 1.0, snoutY: -2 },
      },
    ],
  };
}

function buildCentaurProfile(seed: number, presetId?: string): BehaviorProfile {
  return {
    id: presetId ? `beh-${presetId}` : 'beh-centaur',
    name: 'Cantering Meadow Idle',
    speciesId: 'centaur',
    presetId,
    summary: 'Rhythmic equine cantering idle, alternating hoof lifts, bushy tail sweep, and poised ranger posture.',
    seed,
    tickWindowMs: [3400, 7800],
    sequence: [
      {
        id: 'ctr-canter',
        label: 'Cantering Idle Gait',
        channel: 'posture',
        description: 'Rolling three-beat horse body rock with alternating hoof lift.',
        durationMs: 1450,
        minIntervalMs: 900,
        maxIntervalMs: 2200,
        repeatRange: [2, 3],
        intensity: 0.88,
        curve: 'sine',
        offsets: { torsoY: -5.5, torsoRot: 2.2, oozeWave: 1.0, limbLRot: 14, limbRRot: -14 },
      },
      {
        id: 'ctr-tail',
        label: 'Equine Tail Swish',
        channel: 'tail',
        description: 'Confident rhythmic swish of chestnut tail.',
        durationMs: 2200,
        minIntervalMs: 1200,
        maxIntervalMs: 2800,
        repeatRange: [1, 2],
        intensity: 0.8,
        curve: 'sine',
        offsets: { tailRot: 16 },
      },
      {
        id: 'ctr-breath',
        label: 'Ranger Poise Breath',
        channel: 'breath',
        description: 'Steady upright torso inhale and watchful head sweep.',
        durationMs: 2100,
        minIntervalMs: 1500,
        maxIntervalMs: 3600,
        repeatRange: [1, 2],
        intensity: 0.72,
        curve: 'pulse',
        offsets: { torsoScaleY: 0.02, headRot: 5, headY: -2 },
      },
    ],
    ticks: [
      {
        id: 'ctr-tick-prance',
        label: 'Forehoof Prance',
        channel: 'tick',
        description: 'Proud eager lift and settle of the front legs.',
        durationMs: 680,
        minIntervalMs: 4200,
        maxIntervalMs: 9000,
        repeatRange: [1, 1],
        intensity: 0.9,
        curve: 'pulse',
        isTick: true,
        offsets: { torsoRot: -4.2, torsoY: -7, limbLRot: 24, tailRot: 18 },
      },
      {
        id: 'ctr-tick-horizon',
        label: 'Horizon Scan',
        channel: 'tick',
        description: 'Brief watchful gaze shift across the clearing.',
        durationMs: 920,
        minIntervalMs: 5000,
        maxIntervalMs: 10200,
        repeatRange: [1, 1],
        intensity: 0.82,
        curve: 'sine',
        isTick: true,
        offsets: { headRot: -11, headX: -3 },
      },
    ],
  };
}

function buildUnicornProfile(seed: number, presetId?: string): BehaviorProfile {
  return {
    id: presetId ? `beh-${presetId}` : 'beh-unicorn',
    name: 'Starlight Spiral Idle',
    speciesId: 'unicorn',
    presetId,
    summary: 'Radiant spiraling horn glow, silken ribbon tail sway, proud mane toss, and graceful hoof cadence.',
    seed,
    tickWindowMs: [3400, 8000],
    sequence: [
      {
        id: 'uni-spiral-glow',
        label: 'Spiraling Horn Glow',
        channel: 'surface',
        description: 'Animated luminous bands spiral up the golden horn.',
        durationMs: 2400,
        minIntervalMs: 1000,
        maxIntervalMs: 2400,
        repeatRange: [1, 2],
        intensity: 0.92,
        curve: 'pulse',
        offsets: { coreShimmer: 0.95, orbPulse: 0.22, reactionGlow: 0.36 },
      },
      {
        id: 'uni-tail',
        label: 'Silk Ribbon Tail Drift',
        channel: 'tail',
        description: 'Floating pastel tail curls lazily through starlight.',
        durationMs: 2600,
        minIntervalMs: 1200,
        maxIntervalMs: 2800,
        repeatRange: [1, 2],
        intensity: 0.78,
        curve: 'sine',
        offsets: { tailRot: 15, torsoRot: 1.2 },
      },
      {
        id: 'uni-prance',
        label: 'Graceful Mane Toss',
        channel: 'head',
        description: 'Poised gentle dip and upward toss of horned head.',
        durationMs: 1650,
        minIntervalMs: 1500,
        maxIntervalMs: 3600,
        repeatRange: [1, 2],
        intensity: 0.84,
        curve: 'pulse',
        offsets: { headRot: -11, headY: -4, torsoY: -3 },
      },
    ],
    ticks: [
      {
        id: 'uni-tick-sparkle',
        label: 'Horn Sparkle Burst',
        channel: 'tick',
        description: 'Radiant flash of orbiting star motes around the horn.',
        durationMs: 820,
        minIntervalMs: 3800,
        maxIntervalMs: 8200,
        repeatRange: [1, 1],
        intensity: 0.95,
        curve: 'flick',
        isTick: true,
        offsets: { sporeRelease: 0.92, coreShimmer: 1.0, reactionGlow: 0.56 },
      },
      {
        id: 'uni-tick-bow',
        label: 'Starlight Nod',
        channel: 'tick',
        description: 'Gentle regal bow dipping the spiraling horn.',
        durationMs: 900,
        minIntervalMs: 4800,
        maxIntervalMs: 9800,
        repeatRange: [1, 1],
        intensity: 0.86,
        curve: 'pulse',
        isTick: true,
        offsets: { headY: 6, headRot: 7, earLRot: -8, earRRot: 8 },
      },
    ],
  };
}

function buildVampireProfile(seed: number, presetId?: string): BehaviorProfile {
  return {
    id: presetId ? `beh-${presetId}` : 'beh-vampire',
    name: 'Nocturne Levitation Idle',
    speciesId: 'vampire',
    presetId,
    summary: 'Weightless levitation drift, trailing shadow afterimages, dramatic cape billow, and poised crimson gaze.',
    seed,
    tickWindowMs: [3800, 8800],
    sequence: [
      {
        id: 'vmp-levitate',
        label: 'Levitation Glide',
        channel: 'posture',
        description: 'Smooth supernatural hover lifting the crimson-lined cloak.',
        durationMs: 2800,
        minIntervalMs: 1100,
        maxIntervalMs: 2600,
        repeatRange: [1, 2],
        intensity: 0.86,
        curve: 'sine',
        offsets: { hoverLift: -13, torsoRot: 1.8, oozeWave: 0.85 },
      },
      {
        id: 'vmp-shadow-trail',
        label: 'Shadow Trail Drift',
        channel: 'surface',
        description: 'Dark translucent afterimages fan out smoothly behind the cape.',
        durationMs: 2200,
        minIntervalMs: 1500,
        maxIntervalMs: 3600,
        repeatRange: [1, 2],
        intensity: 0.88,
        curve: 'pulse',
        offsets: { coreShimmer: 0.82, headX: 4.5, tailPuff: 0.65 },
      },
      {
        id: 'vmp-cape-billow',
        label: 'Mantle Billow',
        channel: 'limbs',
        description: 'Subtle aristocratic sweep across collar and arms.',
        durationMs: 1900,
        minIntervalMs: 1700,
        maxIntervalMs: 3800,
        repeatRange: [1, 2],
        intensity: 0.78,
        curve: 'sine',
        offsets: { limbLRot: 12, limbRRot: -12, torsoScaleX: 0.03 },
      },
    ],
    ticks: [
      {
        id: 'vmp-tick-glint',
        label: 'Ruby Gaze Glint',
        channel: 'tick',
        description: 'Cool measured head tilt catching moonlight along fangs.',
        durationMs: 840,
        minIntervalMs: 4200,
        maxIntervalMs: 9000,
        repeatRange: [1, 1],
        intensity: 0.86,
        curve: 'pulse',
        isTick: true,
        offsets: { headRot: 8, headY: -2, coreShimmer: 0.72 },
      },
      {
        id: 'vmp-tick-phase',
        label: 'Shadow Phase Shift',
        channel: 'tick',
        description: 'Brief lateral glide amplifying trailing silhouettes.',
        durationMs: 680,
        minIntervalMs: 5200,
        maxIntervalMs: 10800,
        repeatRange: [1, 1],
        intensity: 0.9,
        curve: 'flick',
        isTick: true,
        offsets: { headX: -9, torsoRot: -2.4, coreShimmer: 0.95, hoverLift: -6 },
      },
    ],
  };
}

function buildRobotProfile(seed: number, presetId?: string): BehaviorProfile {
  return {
    id: presetId ? `beh-${presetId}` : 'beh-robot',
    name: 'Hydraulic Standby Idle',
    speciesId: 'robot',
    presetId,
    summary: 'Crisp mechanical breathing, emissive optical eye glow, hydraulic-hiss steam puffs, and servo head clicks.',
    seed,
    tickWindowMs: [3200, 7400],
    sequence: [
      {
        id: 'rbt-hydraulic-hiss',
        label: 'Hydraulic-Hiss Vent',
        channel: 'breath',
        description: 'Pumps shoulder pistons and vents twin white steam puffs.',
        durationMs: 1450,
        minIntervalMs: 1300,
        maxIntervalMs: 3000,
        repeatRange: [1, 2],
        intensity: 0.92,
        curve: 'pulse',
        offsets: { sporeRelease: 0.95, throatSwell: 0.78, torsoY: 3.5, torsoScaleY: -0.02 },
      },
      {
        id: 'rbt-eye-glow',
        label: 'Emissive Core Cycle',
        channel: 'surface',
        description: 'Cycles CRT eye glow bloom and chest diagnostic bars.',
        durationMs: 1850,
        minIntervalMs: 1200,
        maxIntervalMs: 2900,
        repeatRange: [1, 2],
        intensity: 0.88,
        curve: 'sine',
        offsets: { coreShimmer: 0.95, orbPulse: 0.16 },
      },
      {
        id: 'rbt-servo-scan',
        label: 'Optical Servo Scan',
        channel: 'head',
        description: 'Stepped calibrated visor pan checking environment.',
        durationMs: 1200,
        minIntervalMs: 1600,
        maxIntervalMs: 3600,
        repeatRange: [1, 2],
        intensity: 0.84,
        curve: 'snap',
        offsets: { headRot: 7, headX: 3.5, earLRot: -8, earRRot: 8 },
      },
    ],
    ticks: [
      {
        id: 'rbt-tick-vent',
        label: 'Valve Pressure Puff',
        channel: 'tick',
        description: 'Crisp high-pressure steam burst from shoulder valves.',
        durationMs: 620,
        minIntervalMs: 3600,
        maxIntervalMs: 7800,
        repeatRange: [1, 1],
        intensity: 0.95,
        curve: 'snap',
        isTick: true,
        offsets: { sporeRelease: 1.0, torsoY: 4, headY: -2, limbLRot: 8, limbRRot: -8 },
      },
      {
        id: 'rbt-tick-click',
        label: 'Servo Recalibrate',
        channel: 'tick',
        description: 'Tiny crisp mechanical reset nod.',
        durationMs: 420,
        minIntervalMs: 4800,
        maxIntervalMs: 9600,
        repeatRange: [1, 1],
        intensity: 0.86,
        curve: 'snap',
        isTick: true,
        offsets: { headRot: -6, headY: 2.5, blinkAdd: 0.72 },
      },
    ],
  };
}

function buildDragonProfile(seed: number, presetId?: string): BehaviorProfile {
  return {
    id: presetId ? `beh-${presetId}` : 'beh-dragon',
    name: 'Ember Guardian Idle',
    speciesId: 'dragon',
    presetId,
    summary: 'Heavy winged breaths, warm golden ember puffs, slow proud head turns, and sweeping spade-tail balance.',
    seed,
    tickWindowMs: [3400, 7600],
    sequence: [
      {
        id: 'drg-ember-puff',
        label: 'Ember Breath Puff',
        channel: 'breath',
        description: 'Deep chest inhale followed by rising warm ember sparks from nostrils.',
        durationMs: 1850,
        minIntervalMs: 1800,
        maxIntervalMs: 3800,
        repeatRange: [1, 2],
        intensity: 0.92,
        curve: 'pulse',
        offsets: { sporeRelease: 0.96, throatSwell: 0.85, torsoY: -3.5, torsoScaleY: 0.03, coreShimmer: 0.45 },
      },
      {
        id: 'drg-wing-stretch',
        label: 'Mantle Wing Stretch',
        channel: 'limbs',
        description: 'Lifts bat-membrane wings slightly and rolls broad shoulders.',
        durationMs: 2100,
        minIntervalMs: 2200,
        maxIntervalMs: 4200,
        repeatRange: [1, 2],
        intensity: 0.86,
        curve: 'sine',
        offsets: { limbLRot: -12, limbRRot: 12, torsoY: -2.5, headRot: 3 },
      },
      {
        id: 'drg-tail-lash',
        label: 'Spade Tail Sweep',
        channel: 'tail',
        description: 'Slow regal lash of the spade-tipped tail behind the flanks.',
        durationMs: 2200,
        minIntervalMs: 1900,
        maxIntervalMs: 3900,
        repeatRange: [1, 2],
        intensity: 0.82,
        curve: 'sine',
        offsets: { tailRot: 16, torsoRot: 2.2 },
      },
    ],
    ticks: [
      {
        id: 'drg-tick-snort',
        label: 'Ember Snort',
        channel: 'tick',
        description: 'Quick defiant snort sending up twin spark curls.',
        durationMs: 650,
        minIntervalMs: 3800,
        maxIntervalMs: 7800,
        repeatRange: [1, 1],
        intensity: 0.94,
        curve: 'snap',
        isTick: true,
        offsets: { sporeRelease: 1.0, headY: -4, headRot: -5, throatSwell: 0.9 },
      },
      {
        id: 'drg-tick-glare',
        label: 'Treasure Check',
        channel: 'tick',
        description: 'Regal side-glance surveying the hoard.',
        durationMs: 780,
        minIntervalMs: 4600,
        maxIntervalMs: 9200,
        repeatRange: [1, 1],
        intensity: 0.82,
        curve: 'pulse',
        isTick: true,
        offsets: { headRot: 8, headX: 4, blinkAdd: 0.25 },
      },
    ],
  };
}

function buildKitsuneProfile(seed: number, presetId?: string): BehaviorProfile {
  return {
    id: presetId ? `beh-${presetId}` : 'beh-kitsune',
    name: 'Shrine Spirit Idle',
    speciesId: 'kitsune',
    presetId,
    summary: 'Silky three-tail fan waves, drifting foxfire wisps, perked ear radar, and coy tilted gaze.',
    seed,
    tickWindowMs: [2800, 6800],
    sequence: [
      {
        id: 'kts-tail-fan',
        label: 'Three-Tail Fan Sway',
        channel: 'tail',
        description: 'Sweeps all three flame-tipped spirit tails in a silky harmonic wave.',
        durationMs: 2400,
        minIntervalMs: 1400,
        maxIntervalMs: 3100,
        repeatRange: [1, 3],
        intensity: 0.9,
        curve: 'sine',
        offsets: { tailRot: 20, tailPuff: 0.28, torsoRot: 2.5 },
      },
      {
        id: 'kts-foxfire',
        label: 'Foxfire Wisp Drift',
        channel: 'surface',
        description: 'Kindles glowing kitsune-bi wisps floating around the ruff.',
        durationMs: 1950,
        minIntervalMs: 1600,
        maxIntervalMs: 3600,
        repeatRange: [1, 2],
        intensity: 0.88,
        curve: 'pulse',
        offsets: { coreShimmer: 0.92, sporeRelease: 0.78, orbPulse: 0.14 },
      },
      {
        id: 'kts-head-tilt',
        label: 'Sly Shrine Tilt',
        channel: 'head',
        description: 'Tilts muzzle playfully while swiveling tall tipped ears.',
        durationMs: 1600,
        minIntervalMs: 1500,
        maxIntervalMs: 3400,
        repeatRange: [1, 2],
        intensity: 0.84,
        curve: 'sine',
        offsets: { headRot: -11, earLRot: -10, earRRot: 8, coreShimmer: 0.35 },
      },
    ],
    ticks: [
      {
        id: 'kts-tick-ear',
        label: 'Fox Ear Flick',
        channel: 'tick',
        description: 'Crisp alert twitch of the tall vermilion-tipped ears.',
        durationMs: 420,
        minIntervalMs: 3000,
        maxIntervalMs: 6500,
        repeatRange: [1, 1],
        intensity: 0.9,
        curve: 'snap',
        isTick: true,
        offsets: { earLRot: -18, earRRot: 12, headRot: 3 },
      },
      {
        id: 'kts-tick-wink',
        label: 'Spirit Spark Blink',
        channel: 'tick',
        description: 'Soft mischievous blink accompanied by rising foxfire embers.',
        durationMs: 520,
        minIntervalMs: 4400,
        maxIntervalMs: 8800,
        repeatRange: [1, 1],
        intensity: 0.86,
        curve: 'pulse',
        isTick: true,
        offsets: { blinkAdd: 0.8, sporeRelease: 0.85, coreShimmer: 0.45 },
      },
    ],
  };
}

function buildPhoenixProfile(seed: number, presetId?: string): BehaviorProfile {
  return {
    id: presetId ? `beh-${presetId}` : 'beh-phoenix',
    name: 'Solar Ascent Idle',
    speciesId: 'phoenix',
    presetId,
    summary: 'Buoyant radiant wingbeats, rising solar flare sparks, flowing ribbon plumes, and regal crest lifts.',
    seed,
    tickWindowMs: [3000, 7200],
    sequence: [
      {
        id: 'phx-solar-flare',
        label: 'Solar Flare Rise',
        channel: 'surface',
        description: 'Brightens the solar halo and sheds drifting golden flame sparks.',
        durationMs: 2100,
        minIntervalMs: 1400,
        maxIntervalMs: 3200,
        repeatRange: [1, 2],
        intensity: 0.94,
        curve: 'pulse',
        offsets: { coreShimmer: 1.0, sporeRelease: 0.94, orbPulse: 0.18, hoverLift: -6 },
      },
      {
        id: 'phx-wing-glide',
        label: 'Blazing Wing Lift',
        channel: 'limbs',
        description: 'Smooth upward sweep of fiery layered wing feathers.',
        durationMs: 1750,
        minIntervalMs: 1200,
        maxIntervalMs: 2800,
        repeatRange: [1, 3],
        intensity: 0.88,
        curve: 'sine',
        offsets: { limbLRot: -16, limbRRot: 16, hoverLift: -9, torsoY: -3 },
      },
      {
        id: 'phx-plume-wave',
        label: 'Ribbon Plume Trail',
        channel: 'tail',
        description: 'Let flowing golden tail ribbons shimmer in rising thermals.',
        durationMs: 2300,
        minIntervalMs: 1700,
        maxIntervalMs: 3600,
        repeatRange: [1, 2],
        intensity: 0.85,
        curve: 'sine',
        offsets: { tailRot: 18, coreShimmer: 0.35, headRot: 4 },
      },
    ],
    ticks: [
      {
        id: 'phx-tick-crest',
        label: 'Solar Crest Flash',
        channel: 'tick',
        description: 'Bright burst through the layered crown plumes.',
        durationMs: 560,
        minIntervalMs: 3400,
        maxIntervalMs: 7400,
        repeatRange: [1, 1],
        intensity: 0.95,
        curve: 'snap',
        isTick: true,
        offsets: { coreShimmer: 1.0, sporeRelease: 0.9, headY: -4, limbLRot: -14, limbRRot: 14 },
      },
      {
        id: 'phx-tick-call',
        label: 'Chime Trill',
        channel: 'tick',
        description: 'Melodic upward beak lift with warm radiant pulse.',
        durationMs: 600,
        minIntervalMs: 4600,
        maxIntervalMs: 9000,
        repeatRange: [1, 1],
        intensity: 0.86,
        curve: 'pulse',
        isTick: true,
        offsets: { headRot: -8, throatSwell: 0.65, reactionGlow: 0.45 },
      },
    ],
  };
}

function buildOwlProfile(seed: number, presetId?: string): BehaviorProfile {
  return {
    id: presetId ? `beh-${presetId}` : 'beh-owl',
    name: 'Perch Watch Idle',
    speciesId: 'owl',
    presetId,
    summary: 'Calm nocturnal breathing, wide slow head swivels and tilts, plush feather puffs, and soft ear-tuft focus.',
    seed,
    tickWindowMs: [3600, 8200],
    sequence: [
      {
        id: 'owl-head-swivel',
        label: 'Curiosity Head Swivel',
        channel: 'head',
        description: 'Slowly tilts and pans the heart-shaped facial disc to inspect sounds.',
        durationMs: 2200,
        minIntervalMs: 1800,
        maxIntervalMs: 3800,
        repeatRange: [1, 2],
        intensity: 0.92,
        curve: 'sine',
        offsets: { headRot: 18, headX: 4, earLRot: -8, earRRot: 8 },
      },
      {
        id: 'owl-plume-puff',
        label: 'Plush Plumage Puff',
        channel: 'breath',
        description: 'Gentle cozy puff of speckled chest feathers while perched.',
        durationMs: 1900,
        minIntervalMs: 2000,
        maxIntervalMs: 4200,
        repeatRange: [1, 2],
        intensity: 0.84,
        curve: 'sine',
        offsets: { torsoScaleY: 0.04, throatSwell: 0.62, torsoY: -2, limbLRot: 4, limbRRot: -4 },
      },
      {
        id: 'owl-tilt-counter',
        label: 'Nocturnal Tilt',
        channel: 'head',
        description: 'Rotates head smoothly opposite way with focused amber eyes.',
        durationMs: 1800,
        minIntervalMs: 2200,
        maxIntervalMs: 4400,
        repeatRange: [1, 2],
        intensity: 0.88,
        curve: 'sine',
        offsets: { headRot: -15, headX: -3, earLRot: 6, earRRot: -6 },
      },
    ],
    ticks: [
      {
        id: 'owl-tick-hoot',
        label: 'Soft Hoot Swell',
        channel: 'tick',
        description: 'Cozy double chest puff accompanying a quiet woodland hoot.',
        durationMs: 680,
        minIntervalMs: 4200,
        maxIntervalMs: 8600,
        repeatRange: [1, 2],
        intensity: 0.88,
        curve: 'pulse',
        isTick: true,
        offsets: { throatSwell: 0.95, headY: -2, torsoScaleY: 0.03 },
      },
      {
        id: 'owl-tick-tuft',
        label: 'Ear Tuft Perk',
        channel: 'tick',
        description: 'Snaps feathery ear tufts upright at a faint rustle.',
        durationMs: 460,
        minIntervalMs: 3600,
        maxIntervalMs: 7800,
        repeatRange: [1, 1],
        intensity: 0.84,
        curve: 'snap',
        isTick: true,
        offsets: { earLRot: -14, earRRot: 14, headY: -3, blinkAdd: 0.2 },
      },
    ],
  };
}

function buildOctopusProfile(seed: number, presetId?: string): BehaviorProfile {
  return {
    id: presetId ? `beh-${presetId}` : 'beh-octopus',
    name: 'Buoyant Reef Drift',
    speciesId: 'octopus',
    presetId,
    summary: 'Weightless mantle pulsing, six spring-curling tentacles drifting beneath, glossy reef curiosity, and playful ink puffs.',
    seed,
    tickWindowMs: [3200, 7400],
    sequence: [
      {
        id: 'oct-mantle-pulse',
        label: 'Mantle Buoyancy Pulse',
        channel: 'posture',
        description: 'Gently expands and compresses the reef mantle to hover smoothly.',
        durationMs: 2400,
        minIntervalMs: 1300,
        maxIntervalMs: 2900,
        repeatRange: [1, 3],
        intensity: 0.9,
        curve: 'sine',
        offsets: { hoverLift: -11, torsoScaleY: 0.06, headY: -3, oozeWave: 0.45 },
      },
      {
        id: 'oct-tentacle-curl',
        label: 'Tentacle Curl Wave',
        channel: 'tail',
        description: 'Cascades a rippling wave through all six curling suction-cup arms.',
        durationMs: 2300,
        minIntervalMs: 1200,
        maxIntervalMs: 2800,
        repeatRange: [1, 3],
        intensity: 0.92,
        curve: 'sine',
        offsets: { tailRot: 18, oozeWave: 0.65, limbLRot: 10, limbRRot: -10 },
      },
      {
        id: 'oct-bio-shimmer',
        label: 'Reef Spot Shimmer',
        channel: 'surface',
        description: 'Pulses shimmering bioluminescent mantle freckles.',
        durationMs: 1900,
        minIntervalMs: 1800,
        maxIntervalMs: 3800,
        repeatRange: [1, 2],
        intensity: 0.84,
        curve: 'pulse',
        offsets: { coreShimmer: 0.92, orbPulse: 0.14 },
      },
    ],
    ticks: [
      {
        id: 'oct-tick-ink',
        label: 'Ink Puff Cloud',
        channel: 'tick',
        description: 'Playful startled puff releasing a violet underwater ink ring.',
        durationMs: 740,
        minIntervalMs: 4200,
        maxIntervalMs: 8800,
        repeatRange: [1, 1],
        intensity: 0.94,
        curve: 'pulse',
        isTick: true,
        offsets: { sporeRelease: 1.0, hoverLift: -12, torsoScaleY: -0.05, blinkAdd: 0.35 },
      },
      {
        id: 'oct-tick-peek',
        label: 'Curiosity Bob',
        channel: 'tick',
        description: 'Tilts the mantle curiously while curling arms inward.',
        durationMs: 620,
        minIntervalMs: 3400,
        maxIntervalMs: 7400,
        repeatRange: [1, 1],
        intensity: 0.82,
        curve: 'sine',
        isTick: true,
        offsets: { headRot: 10, headX: 3, limbLRot: -8, limbRRot: 8 },
      },
    ],
  };
}

/**
 * Produces a fresh randomized variation of a species' idle behavior profile
 * with shifted timings, repeat ranges, intensity weights, and shuffled sequence order.
 */
export function randomizeBehaviorProfile(
  species: SpeciesDefinition,
  options?: { presetId?: string; seed?: number }
): BehaviorProfile {
  const seed = options?.seed ?? Math.floor(Math.random() * 90000) + 1000;
  const base = generateBehaviorProfile(species, { presetId: options?.presetId, seed });
  const rng = createSeededRng(seed);

  const shuffle = <T,>(items: T[]): T[] => {
    const out = [...items];
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  };

  const tweakAction = (action: BehaviorActionDef): BehaviorActionDef => {
    const speedFactor = rangeWithRng(rng, 0.72, 1.28);
    const intervalFactor = rangeWithRng(rng, 0.75, 1.32);
    const minI = Math.max(300, Math.round(action.minIntervalMs * intervalFactor));
    const maxI = Math.max(minI + 250, Math.round(action.maxIntervalMs * intervalFactor));
    const minRep = action.isTick ? 1 : Math.max(1, action.repeatRange[0]);
    const maxRep = action.isTick ? 1 : clamp(minRep + Math.floor(rng() * 3), minRep, 4);
    const intensity = clamp(Number((action.intensity * rangeWithRng(rng, 0.78, 1.16)).toFixed(2)), 0.35, 1.0);
    return {
      ...action,
      durationMs: Math.max(180, Math.round(action.durationMs * speedFactor)),
      minIntervalMs: minI,
      maxIntervalMs: maxI,
      repeatRange: [minRep, maxRep],
      intensity,
    };
  };

  return {
    ...base,
    id: `${base.id}-r${seed}`,
    name: `${base.name} (Mix #${String(seed).slice(-3)})`,
    seed,
    sequence: shuffle(base.sequence).map(tweakAction),
    ticks: base.ticks.map(tweakAction),
    tickWindowMs: [
      Math.round(rangeWithRng(rng, 2600, 4200)),
      Math.round(rangeWithRng(rng, 5800, 9600)),
    ],
  };
}

interface RunningInstance {
  action: BehaviorActionDef;
  startedAtMs: number;
  repeatIndex: number;
  repeatTotal: number;
  isTick: boolean;
}

/**
 * Autonomous additive idle animation engine with randomized loop scheduling
 * and unpredictable personality ticks. Layers cleanly on top of RigForge's
 * emotion interpolation without overriding active emotion states.
 */
export class BehaviorEngine {
  private profile: BehaviorProfile;
  private intensity: number; // 0 - 100
  private paused: boolean;
  private rng: () => number;
  private running: RunningInstance[] = [];
  private recentEvents: BehaviorLogEntry[] = [];
  private eventSeq = 1;
  private cycleIndex = 0;
  private nextSequenceAtMs: number;
  private nextTickAtMs: number;
  private lastSnapshot: BehaviorSnapshot;

  constructor(
    profile: BehaviorProfile,
    options?: {
      intensity?: number;
      paused?: boolean;
      nowMs?: number;
      rng?: () => number;
    }
  ) {
    this.profile = profile;
    this.intensity = clamp(options?.intensity ?? 80, 0, 100);
    this.paused = options?.paused ?? false;
    this.rng = options?.rng ?? Math.random;
    const now = options?.nowMs ?? 0;
    this.nextSequenceAtMs = now + 220;
    this.nextTickAtMs = now + this.pickTickDelay();
    this.lastSnapshot = this.buildSnapshot(now, { ...ZERO_BEHAVIOR_OFFSETS }, []);
  }

  private pickTickDelay(): number {
    const [minMs, maxMs] = this.profile.tickWindowMs;
    return Math.round(minMs + (maxMs - minMs) * this.rng());
  }

  private pickRepeatCount(action: BehaviorActionDef): number {
    const [minR, maxR] = action.repeatRange;
    if (maxR <= minR) return Math.max(1, minR);
    return minR + Math.floor(this.rng() * (maxR - minR + 1));
  }

  private pickIntervalMs(action: BehaviorActionDef): number {
    return Math.round(action.minIntervalMs + (action.maxIntervalMs - action.minIntervalMs) * this.rng());
  }

  private recordEvent(action: BehaviorActionDef, repeats: number, atMs: number): void {
    const entry: BehaviorLogEntry = {
      id: this.eventSeq++,
      atMs,
      actionId: action.id,
      label: action.label,
      channel: action.channel,
      isTick: Boolean(action.isTick),
      repeats,
    };
    this.recentEvents = [entry, ...this.recentEvents].slice(0, 10);
  }

  private startInstance(action: BehaviorActionDef, nowMs: number, forceSingle = false): void {
    const repeats = forceSingle ? 1 : this.pickRepeatCount(action);
    this.running = this.running.filter((r) => r.action.id !== action.id);
    this.running.push({
      action,
      startedAtMs: nowMs,
      repeatIndex: 0,
      repeatTotal: repeats,
      isTick: Boolean(action.isTick),
    });
    this.recordEvent(action, repeats, nowMs);
  }

  public getProfile(): BehaviorProfile {
    return this.profile;
  }

  public setProfile(profile: BehaviorProfile, nowMs: number = 0): void {
    this.profile = profile;
    this.running = [];
    this.recentEvents = [];
    this.cycleIndex = 0;
    this.nextSequenceAtMs = nowMs + 180;
    this.nextTickAtMs = nowMs + this.pickTickDelay();
    this.lastSnapshot = this.buildSnapshot(nowMs, { ...ZERO_BEHAVIOR_OFFSETS }, []);
  }

  public getIntensity(): number {
    return this.intensity;
  }

  public setIntensity(percent: number): void {
    this.intensity = clamp(Math.round(percent), 0, 100);
  }

  public isPaused(): boolean {
    return this.paused;
  }

  public setPaused(paused: boolean): void {
    this.paused = paused;
  }

  public togglePaused(): boolean {
    this.paused = !this.paused;
    return this.paused;
  }

  public triggerAction(actionId: string, nowMs: number): boolean {
    const found =
      this.profile.sequence.find((a) => a.id === actionId) ??
      this.profile.ticks.find((a) => a.id === actionId);
    if (!found) return false;
    this.startInstance(found, nowMs, true);
    return true;
  }

  public triggerRandomTick(nowMs: number): BehaviorActionDef | null {
    if (this.profile.ticks.length === 0) return null;
    const idx = Math.floor(this.rng() * this.profile.ticks.length);
    const chosen = this.profile.ticks[idx];
    this.startInstance(chosen, nowMs, true);
    this.nextTickAtMs = nowMs + this.pickTickDelay();
    return chosen;
  }

  /**
   * Injects one or more species-specific interaction reaction actions directly into
   * the idle loop, overriding conflicting channels temporarily and deferring the next
   * autonomous tick so reactions read cleanly.
   */
  public injectInteractionOverride(
    actions: BehaviorActionDef[],
    nowMs: number,
    options?: { pauseIdleMs?: number }
  ): void {
    if (actions.length === 0) return;
    const wasPaused = this.paused;
    if (wasPaused) this.paused = false;

    // Stagger sequences cleanly so multi-step reactions play in crisp order
    let offsetMs = 0;
    for (const action of actions) {
      this.running = this.running.filter((r) => r.action.id !== action.id);
      this.running.push({
        action,
        startedAtMs: nowMs + offsetMs,
        repeatIndex: 0,
        repeatTotal: 1,
        isTick: true,
      });
      this.recordEvent(action, 1, nowMs + offsetMs);
      offsetMs += Math.round(action.durationMs * 0.42);
    }

    const deferMs = options?.pauseIdleMs ?? 1200;
    this.nextSequenceAtMs = Math.max(this.nextSequenceAtMs, nowMs + deferMs);
    this.nextTickAtMs = Math.max(this.nextTickAtMs, nowMs + deferMs + 600);
  }

  public getSnapshot(): BehaviorSnapshot {
    return this.lastSnapshot;
  }

  public update(nowMs: number): BehaviorSnapshot {
    if (this.paused) {
      this.lastSnapshot = this.buildSnapshot(nowMs, { ...ZERO_BEHAVIOR_OFFSETS }, []);
      return this.lastSnapshot;
    }

    // 1. Advance idle sequence scheduler (randomized timing + repetition)
    if (this.profile.sequence.length > 0 && nowMs >= this.nextSequenceAtMs) {
      const action = this.profile.sequence[this.cycleIndex % this.profile.sequence.length];
      this.cycleIndex = (this.cycleIndex + 1) % this.profile.sequence.length;
      const alreadyRunning = this.running.some((r) => r.action.id === action.id);
      if (!alreadyRunning) {
        this.startInstance(action, nowMs, false);
      }
      const wait = Math.max(450, Math.round(this.pickIntervalMs(action) * 0.72));
      this.nextSequenceAtMs = nowMs + wait;
    }

    // 2. Advance unpredictable personality tick scheduler
    if (this.profile.ticks.length > 0 && nowMs >= this.nextTickAtMs) {
      this.triggerRandomTick(nowMs);
    }

    // 3. Evaluate all active additive micro-movements
    const offsets: BehaviorAdditiveOffsets = { ...ZERO_BEHAVIOR_OFFSETS };
    const activeActions: BehaviorActiveAction[] = [];
    const scaleGlobal = this.intensity / 100;
    const stillRunning: RunningInstance[] = [];

    for (const inst of this.running) {
      const elapsed = nowMs - inst.startedAtMs;
      if (elapsed < 0) {
        stillRunning.push(inst);
        continue;
      }

      const dur = Math.max(120, inst.action.durationMs);
      const totalRepeatIdx = Math.floor(elapsed / dur);
      if (totalRepeatIdx >= inst.repeatTotal) {
        continue; // Finished all repetitions
      }

      inst.repeatIndex = totalRepeatIdx;
      const localProgress = (elapsed % dur) / dur;
      const curveVal = evaluateBehaviorCurve(localProgress, inst.action.curve);
      const weight = curveVal * inst.action.intensity * scaleGlobal;

      for (const key of OFFSET_KEYS) {
        const delta = inst.action.offsets[key];
        if (typeof delta === 'number') {
          if (key === 'blinkAdd') {
            offsets.blinkAdd = Math.max(offsets.blinkAdd, clamp(delta * Math.abs(weight), 0, 1));
          } else if (
            key === 'throatSwell' ||
            key === 'tongueFlick' ||
            key === 'bubblePop' ||
            key === 'sporeRelease' ||
            key === 'coreShimmer' ||
            key === 'sneezeJolt' ||
            key === 'colorCycle' ||
            key === 'tailPuff' ||
            key === 'reactionGlow'
          ) {
            offsets[key] = clamp(offsets[key] + Math.max(0, delta * weight), 0, 1);
          } else if (key === 'antennaBallSpin') {
            // Smooth monotonic 0..delta progression during the action
            offsets.antennaBallSpin += delta * localProgress * inst.action.intensity * scaleGlobal;
          } else {
            offsets[key] += delta * weight;
          }
        }
      }

      activeActions.push({
        id: inst.action.id,
        label: inst.action.label,
        channel: inst.action.channel,
        isTick: inst.isTick,
        progress: localProgress,
        value: curveVal,
        repeatIndex: inst.repeatIndex + 1,
        repeatTotal: inst.repeatTotal,
      });
      stillRunning.push(inst);
    }

    this.running = stillRunning;
    this.lastSnapshot = this.buildSnapshot(nowMs, offsets, activeActions);
    return this.lastSnapshot;
  }

  private buildSnapshot(
    nowMs: number,
    offsets: BehaviorAdditiveOffsets,
    activeActions: BehaviorActiveAction[]
  ): BehaviorSnapshot {
    return {
      profileId: this.profile.id,
      profileName: this.profile.name,
      speciesId: this.profile.speciesId,
      offsets,
      activeActions,
      recentEvents: this.recentEvents,
      intensity: this.intensity,
      paused: this.paused,
      cycleIndex: this.cycleIndex,
      nextSequenceInMs: Math.max(0, Math.round(this.nextSequenceAtMs - nowMs)),
      nextTickInMs: Math.max(0, Math.round(this.nextTickAtMs - nowMs)),
    };
  }
}
