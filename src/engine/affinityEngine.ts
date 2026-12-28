import type {
  AffinityState,
  AffinityTier,
  AvatarProfile,
  CoreEmotionState,
  MoodBaselineOffsets,
  SpeciesDefinition,
} from './types';

export type AffinityEventType =
  | 'tap'
  | 'pet'
  | 'voiceCommand'
  | 'chatPositive'
  | 'chatNegative'
  | 'chatNeutral'
  | 'emotionHappy'
  | 'emotionSad'
  | 'emotionAngry'
  | 'surprise'
  | 'idleDrift';

export interface AffinityTierMeta {
  id: AffinityTier;
  label: string;
  min: number;
  max: number;
  color: string;
  description: string;
}

export const AFFINITY_TIERS: AffinityTierMeta[] = [
  {
    id: 'guarded',
    label: 'Guarded',
    min: 0,
    max: 24,
    color: '#d45c5c',
    description: 'Wary resting posture with lowered brows and reserved expression.',
  },
  {
    id: 'shy',
    label: 'Shy',
    min: 25,
    max: 44,
    color: '#d49a45',
    description: 'Cautious warmth with a softer gaze and gentle hesitation.',
  },
  {
    id: 'neutral',
    label: 'Neutral',
    min: 45,
    max: 64,
    color: '#8f9ab0',
    description: 'Balanced rapport and steady, composed baseline mood.',
  },
  {
    id: 'warm',
    label: 'Warm',
    min: 65,
    max: 84,
    color: '#4ea885',
    description: 'Easy smile, soft rosy cheeks, and relaxed attentive head tilt.',
  },
  {
    id: 'bonded',
    label: 'Bonded',
    min: 85,
    max: 100,
    color: '#5b8ef7',
    description: 'Deep trust with bright resting cheer and affectionate presence.',
  },
];

interface SpeciesAffinityDefaults {
  score: number;
  moodValence: number;
  moodArousal: number;
  gainScale: number;
}

export const SPECIES_AFFINITY_DEFAULTS: Record<string, SpeciesAffinityDefaults> = {
  humanoid: { score: 58, moodValence: 0.18, moodArousal: 0.45, gainScale: 1.0 },
  frog: { score: 62, moodValence: 0.28, moodArousal: 0.56, gainScale: 1.15 },
  raccoon: { score: 44, moodValence: 0.05, moodArousal: 0.62, gainScale: 1.2 },
  cat: { score: 54, moodValence: 0.22, moodArousal: 0.42, gainScale: 1.05 },
  platypus: { score: 60, moodValence: 0.26, moodArousal: 0.44, gainScale: 1.15 },
  bird: { score: 68, moodValence: 0.36, moodArousal: 0.72, gainScale: 1.2 },
  ibis: { score: 42, moodValence: 0.04, moodArousal: 0.68, gainScale: 1.28 },
  jellyfish: { score: 64, moodValence: 0.28, moodArousal: 0.32, gainScale: 1.1 },
  moth: { score: 60, moodValence: 0.24, moodArousal: 0.54, gainScale: 1.15 },
  bat: { score: 52, moodValence: 0.14, moodArousal: 0.62, gainScale: 1.12 },
  centaur: { score: 62, moodValence: 0.24, moodArousal: 0.52, gainScale: 1.05 },
  unicorn: { score: 70, moodValence: 0.38, moodArousal: 0.44, gainScale: 1.2 },
  vampire: { score: 46, moodValence: 0.08, moodArousal: 0.46, gainScale: 0.92 },
  robot: { score: 56, moodValence: 0.14, moodArousal: 0.4, gainScale: 0.95 },
  dragon: { score: 50, moodValence: 0.16, moodArousal: 0.58, gainScale: 0.96 },
  kitsune: { score: 58, moodValence: 0.24, moodArousal: 0.62, gainScale: 1.14 },
  phoenix: { score: 66, moodValence: 0.34, moodArousal: 0.64, gainScale: 1.18 },
  owl: { score: 62, moodValence: 0.2, moodArousal: 0.36, gainScale: 1.02 },
  octopus: { score: 64, moodValence: 0.3, moodArousal: 0.56, gainScale: 1.2 },
  avian: { score: 60, moodValence: 0.24, moodArousal: 0.66, gainScale: 1.18 },
  triangleAlien: { score: 50, moodValence: 0.1, moodArousal: 0.34, gainScale: 0.85 },
  abstractOrb: { score: 52, moodValence: 0.12, moodArousal: 0.38, gainScale: 0.9 },
  blobSprite: { score: 66, moodValence: 0.32, moodArousal: 0.58, gainScale: 1.25 },
};

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export function getSpeciesAffinityDefaults(species: SpeciesDefinition): SpeciesAffinityDefaults {
  return (
    SPECIES_AFFINITY_DEFAULTS[species.id] ??
    SPECIES_AFFINITY_DEFAULTS[species.bodyPlan] ??
    SPECIES_AFFINITY_DEFAULTS.humanoid
  );
}

export function createDefaultAffinityState(species: SpeciesDefinition): AffinityState {
  const def = getSpeciesAffinityDefaults(species);
  return {
    enabled: true,
    score: def.score,
    moodValence: def.moodValence,
    moodArousal: def.moodArousal,
    interactionCount: 0,
    lastUpdatedAt: new Date(0).toISOString(),
    autoBaselineDecay: true,
  };
}

export function resolveAffinityState(profile: AvatarProfile, species: SpeciesDefinition): AffinityState {
  const def = createDefaultAffinityState(species);
  const raw = profile.affinity;
  if (!raw) return def;
  return {
    enabled: raw.enabled ?? def.enabled,
    score: clamp(Math.round(Number.isFinite(raw.score) ? raw.score : def.score), 0, 100),
    moodValence: Number(clamp(Number.isFinite(raw.moodValence) ? raw.moodValence : def.moodValence, -1, 1).toFixed(3)),
    moodArousal: Number(clamp(Number.isFinite(raw.moodArousal) ? raw.moodArousal : def.moodArousal, 0, 1).toFixed(3)),
    interactionCount: Math.max(0, Math.round(raw.interactionCount ?? 0)),
    lastUpdatedAt: typeof raw.lastUpdatedAt === 'string' ? raw.lastUpdatedAt : def.lastUpdatedAt,
    autoBaselineDecay: raw.autoBaselineDecay ?? def.autoBaselineDecay,
  };
}

export function getAffinityTierMeta(score: number): AffinityTierMeta {
  const s = clamp(Math.round(score), 0, 100);
  return AFFINITY_TIERS.find((t) => s >= t.min && s <= t.max) ?? AFFINITY_TIERS[2];
}

export function applyAffinityEvent(
  state: AffinityState,
  event: AffinityEventType,
  species: SpeciesDefinition,
  nowIso = new Date().toISOString()
): AffinityState {
  if (!state.enabled) return state;
  const def = getSpeciesAffinityDefaults(species);
  let dScore = 0;
  let dValence = 0;
  let dArousal = 0;
  let bumpCount = true;

  switch (event) {
    case 'tap':
      dScore = 2 * def.gainScale;
      dValence = 0.06;
      dArousal = 0.08;
      break;
    case 'pet':
      dScore = 3 * def.gainScale;
      dValence = 0.12;
      dArousal = -0.02;
      break;
    case 'voiceCommand':
      dScore = 3 * def.gainScale;
      dValence = 0.07;
      dArousal = 0.06;
      break;
    case 'chatPositive':
      dScore = 5 * def.gainScale;
      dValence = 0.18;
      dArousal = 0.08;
      break;
    case 'chatNegative':
      dScore = -5;
      dValence = -0.22;
      dArousal = 0.08;
      break;
    case 'chatNeutral':
      dScore = 1;
      dValence = 0.02;
      dArousal = 0;
      break;
    case 'emotionHappy':
      dScore = 2;
      dValence = 0.08;
      dArousal = 0.05;
      break;
    case 'emotionSad':
      dScore = 0;
      dValence = -0.1;
      dArousal = -0.08;
      break;
    case 'emotionAngry':
      dScore = -3;
      dValence = -0.16;
      dArousal = 0.14;
      break;
    case 'surprise':
      dScore = 0;
      dValence = 0;
      dArousal = 0.16;
      break;
    case 'idleDrift':
      bumpCount = false;
      dValence = (def.moodValence - state.moodValence) * 0.12;
      dArousal = (def.moodArousal - state.moodArousal) * 0.12;
      break;
  }

  return {
    ...state,
    score: clamp(Math.round(state.score + dScore), 0, 100),
    moodValence: Number(clamp(state.moodValence + dValence, -1, 1).toFixed(3)),
    moodArousal: Number(clamp(state.moodArousal + dArousal, 0, 1).toFixed(3)),
    interactionCount: state.interactionCount + (bumpCount ? 1 : 0),
    lastUpdatedAt: nowIso,
  };
}

export function computeMoodBaseline(state: AffinityState): MoodBaselineOffsets {
  const tier = getAffinityTierMeta(state.score);
  if (!state.enabled) {
    return {
      smileBias: 0,
      browBiasY: 0,
      cheekBonus: 0,
      pupilBonus: 0,
      headTiltBias: 0,
      baselineEmotion: 'neutral',
      tier: tier.id,
      tierLabel: tier.label,
      tierColor: tier.color,
      description: 'Mood baseline modulation paused.',
    };
  }

  const affinityNorm = (clamp(state.score, 0, 100) - 50) / 50; // -1 to +1
  const v = clamp(state.moodValence, -1, 1);

  const smileBias = Number(clamp(v * 0.34 + affinityNorm * 0.14, -0.38, 0.48).toFixed(3));
  const browBiasY = Number(clamp(-v * 1.4 - affinityNorm * 0.9, -2.5, 2.5).toFixed(2));
  const cheekBonus = Number(clamp(Math.max(0, affinityNorm) * 0.24 + Math.max(0, v) * 0.14, 0, 0.38).toFixed(3));
  const pupilBonus = Number(clamp(affinityNorm * 0.08 + v * 0.06, -0.08, 0.14).toFixed(3));
  const headTiltBias = Number(clamp(affinityNorm * 2.8 + v * 1.2, -4, 4).toFixed(2));

  let baselineEmotion: CoreEmotionState = 'neutral';
  if (state.autoBaselineDecay) {
    if (tier.id === 'bonded' || (tier.id === 'warm' && v >= 0.25)) {
      baselineEmotion = 'happy';
    } else if (tier.id === 'guarded' && v <= -0.35) {
      baselineEmotion = 'sad';
    } else if (v <= -0.65) {
      baselineEmotion = 'angry';
    }
  }

  return {
    smileBias,
    browBiasY,
    cheekBonus,
    pupilBonus,
    headTiltBias,
    baselineEmotion,
    tier: tier.id,
    tierLabel: tier.label,
    tierColor: tier.color,
    description: tier.description,
  };
}
