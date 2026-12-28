import { clamp } from './rigEngine';
import type {
  AvatarProfile,
  RigFrameState,
  SpeciesDefinition,
  SpringPhysicsConfig,
  SpringPhysicsSnapshot,
} from './types';

export type SpringChannelId =
  | 'earL'
  | 'earR'
  | 'tail'
  | 'squash'
  | 'limbL'
  | 'limbR'
  | 'headLag'
  | 'jiggle';

export interface SpringChannelParams {
  stiffness: number; // Hooke's k (higher = snappier)
  damping: number;   // damping c (lower = bouncier overshoot)
  maxValue: number;  // clamp limit (deg for rotation, scale delta, or px)
  inertia: number;   // velocity-to-impulse coupling multiplier
}

export interface SpeciesSpringProfile {
  speciesId: string;
  label: string;
  summary: string;
  channels: Record<SpringChannelId, SpringChannelParams>;
}

interface SpringChannelState {
  value: number;
  velocity: number;
}

export const DEFAULT_SPRING_PHYSICS_CONFIG: SpringPhysicsConfig = {
  enabled: true,
  strength: 100,   // 0 - 150 (%)
  stiffness: 1.0,  // 0.5 - 1.8
  damping: 1.0,    // 0.5 - 1.8 (lower = bouncier)
};

export function resolveSpringPhysicsConfig(profile?: AvatarProfile): SpringPhysicsConfig {
  const raw = profile?.springPhysics;
  if (!raw) return { ...DEFAULT_SPRING_PHYSICS_CONFIG };
  return {
    enabled: raw.enabled !== false,
    strength: clamp(Number.isFinite(raw.strength) ? Math.round(raw.strength) : 100, 0, 150),
    stiffness: clamp(Number.isFinite(raw.stiffness) ? Number(raw.stiffness.toFixed(2)) : 1.0, 0.5, 1.8),
    damping: clamp(Number.isFinite(raw.damping) ? Number(raw.damping.toFixed(2)) : 1.0, 0.5, 1.8),
  };
}

const ALL_CHANNELS: SpringChannelId[] = [
  'earL',
  'earR',
  'tail',
  'squash',
  'limbL',
  'limbR',
  'headLag',
  'jiggle',
];

function baseChannels(): Record<SpringChannelId, SpringChannelParams> {
  return {
    earL: { stiffness: 170, damping: 11.5, maxValue: 26, inertia: 0.42 },
    earR: { stiffness: 170, damping: 11.5, maxValue: 26, inertia: 0.42 },
    tail: { stiffness: 90, damping: 7.2, maxValue: 34, inertia: 0.65 },
    squash: { stiffness: 155, damping: 9.8, maxValue: 0.16, inertia: 0.0022 },
    limbL: { stiffness: 110, damping: 9.2, maxValue: 22, inertia: 0.28 },
    limbR: { stiffness: 110, damping: 9.2, maxValue: 22, inertia: 0.28 },
    headLag: { stiffness: 145, damping: 12.5, maxValue: 10, inertia: 0.14 },
    jiggle: { stiffness: 185, damping: 8.4, maxValue: 0.14, inertia: 0.0018 },
  };
}

export function getSpeciesSpringProfile(species: SpeciesDefinition): SpeciesSpringProfile {
  const ch = baseChannels();

  if (species.id === 'frog') {
    ch.squash = { stiffness: 165, damping: 8.0, maxValue: 0.2, inertia: 0.0032 };
    ch.jiggle = { stiffness: 145, damping: 6.2, maxValue: 0.18, inertia: 0.0026 };
    ch.tail = { stiffness: 150, damping: 7.8, maxValue: 28, inertia: 0.62 };
    ch.limbL = { stiffness: 155, damping: 9.2, maxValue: 20, inertia: 0.3 };
    ch.limbR = { stiffness: 155, damping: 9.2, maxValue: 20, inertia: 0.3 };
    return {
      speciesId: species.id,
      label: 'Springy Amphibian',
      summary: 'Elastic hop squash, throat/belly jiggle, and brisk leg rebound.',
      channels: ch,
    };
  }

  if (species.id === 'raccoon') {
    ch.earL = { stiffness: 215, damping: 10.2, maxValue: 28, inertia: 0.56 };
    ch.earR = { stiffness: 215, damping: 10.2, maxValue: 28, inertia: 0.56 };
    ch.tail = { stiffness: 74, damping: 5.8, maxValue: 38, inertia: 0.92 };
    ch.squash = { stiffness: 170, damping: 11.4, maxValue: 0.12, inertia: 0.0018 };
    ch.limbL = { stiffness: 128, damping: 9.8, maxValue: 20, inertia: 0.28 };
    ch.limbR = { stiffness: 128, damping: 9.8, maxValue: 20, inertia: 0.28 };
    return {
      speciesId: species.id,
      label: 'Plush Tail & Alert Ears',
      summary: 'Soft lagging striped tail with snappy ear follow-through on turns.',
      channels: ch,
    };
  }

  if (species.id === 'triangleAlien') {
    ch.earL = { stiffness: 260, damping: 7.4, maxValue: 34, inertia: 0.72 };
    ch.earR = { stiffness: 255, damping: 7.6, maxValue: 34, inertia: 0.72 };
    ch.limbL = { stiffness: 58, damping: 6.8, maxValue: 26, inertia: 0.45 };
    ch.limbR = { stiffness: 62, damping: 6.6, maxValue: 26, inertia: 0.45 };
    ch.headLag = { stiffness: 185, damping: 11.2, maxValue: 12, inertia: 0.2 };
    ch.squash = { stiffness: 210, damping: 12.2, maxValue: 0.1, inertia: 0.0014 };
    return {
      speciesId: species.id,
      label: 'Antenna Whip & Orb Lag',
      summary: 'High-snap antennae paired with silky floating-orb inertia.',
      channels: ch,
    };
  }

  if (species.id === 'abstractOrb') {
    ch.headLag = { stiffness: 54, damping: 5.6, maxValue: 14, inertia: 0.26 };
    ch.squash = { stiffness: 68, damping: 5.4, maxValue: 0.16, inertia: 0.0024 };
    ch.limbL = { stiffness: 46, damping: 5.2, maxValue: 28, inertia: 0.48 };
    ch.limbR = { stiffness: 48, damping: 5.4, maxValue: 28, inertia: 0.48 };
    ch.jiggle = { stiffness: 86, damping: 5.8, maxValue: 0.14, inertia: 0.0022 };
    return {
      speciesId: species.id,
      label: 'Zero-G Silk Drift',
      summary: 'Buoyant, low-damping orbital drag and luminous pulse overshoot.',
      channels: ch,
    };
  }

  if (species.id === 'blobSprite') {
    ch.squash = { stiffness: 92, damping: 4.5, maxValue: 0.24, inertia: 0.004 };
    ch.jiggle = { stiffness: 84, damping: 4.1, maxValue: 0.22, inertia: 0.0036 };
    ch.headLag = { stiffness: 82, damping: 6.2, maxValue: 12, inertia: 0.22 };
    ch.earL = { stiffness: 120, damping: 5.8, maxValue: 30, inertia: 0.55 };
    ch.earR = { stiffness: 120, damping: 5.8, maxValue: 30, inertia: 0.55 };
    return {
      speciesId: species.id,
      label: 'Gelatinous Wobble',
      summary: 'Underdamped jelly squash-and-stretch with lively surface jiggle.',
      channels: ch,
    };
  }

  if (species.id === 'cat') {
    ch.earL = { stiffness: 225, damping: 10.6, maxValue: 28, inertia: 0.54 };
    ch.earR = { stiffness: 225, damping: 10.6, maxValue: 28, inertia: 0.54 };
    ch.tail = { stiffness: 62, damping: 5.2, maxValue: 36, inertia: 0.88 };
    ch.headLag = { stiffness: 155, damping: 12.2, maxValue: 10, inertia: 0.14 };
    ch.squash = { stiffness: 175, damping: 11.8, maxValue: 0.1, inertia: 0.0015 };
    return {
      speciesId: species.id,
      label: 'Silky Feline Flow',
      summary: 'Graceful curling tail lag with alert pointed-ear follow-through.',
      channels: ch,
    };
  }

  if (species.id === 'platypus') {
    ch.tail = { stiffness: 96, damping: 8.6, maxValue: 24, inertia: 0.52 };
    ch.squash = { stiffness: 140, damping: 8.2, maxValue: 0.16, inertia: 0.0024 };
    ch.jiggle = { stiffness: 135, damping: 7.4, maxValue: 0.14, inertia: 0.002 };
    ch.limbL = { stiffness: 120, damping: 9.2, maxValue: 20, inertia: 0.3 };
    ch.limbR = { stiffness: 120, damping: 9.2, maxValue: 20, inertia: 0.3 };
    return {
      speciesId: species.id,
      label: 'Buoyant Paddle',
      summary: 'Firm weighted paddle tail drift and soft plump belly bounce.',
      channels: ch,
    };
  }

  if (species.id === 'bird') {
    ch.earL = { stiffness: 230, damping: 7.6, maxValue: 30, inertia: 0.64 };
    ch.tail = { stiffness: 115, damping: 7.4, maxValue: 28, inertia: 0.68 };
    ch.headLag = { stiffness: 210, damping: 9.8, maxValue: 14, inertia: 0.22 };
    ch.limbL = { stiffness: 170, damping: 8.8, maxValue: 26, inertia: 0.42 };
    ch.limbR = { stiffness: 170, damping: 8.8, maxValue: 26, inertia: 0.42 };
    return {
      speciesId: species.id,
      label: 'Feather Snap & Tilt',
      summary: 'Snappy parrot crest bob, brisk wing fluff, and crisp head-tilt rebound.',
      channels: ch,
    };
  }

  if (species.id === 'ibis') {
    ch.tail = { stiffness: 88, damping: 6.2, maxValue: 32, inertia: 0.78 };
    ch.headLag = { stiffness: 190, damping: 9.2, maxValue: 14, inertia: 0.24 };
    ch.limbL = { stiffness: 150, damping: 9.4, maxValue: 22, inertia: 0.36 };
    ch.limbR = { stiffness: 150, damping: 9.4, maxValue: 22, inertia: 0.36 };
    return {
      speciesId: species.id,
      label: 'Bin Chicken Spring',
      summary: 'Jaunty bustling tail wobble with brisk side-eye head snap.',
      channels: ch,
    };
  }

  if (species.id === 'jellyfish') {
    ch.squash = { stiffness: 52, damping: 3.8, maxValue: 0.22, inertia: 0.0038 };
    ch.jiggle = { stiffness: 46, damping: 3.4, maxValue: 0.2, inertia: 0.0034 };
    ch.limbL = { stiffness: 38, damping: 3.8, maxValue: 32, inertia: 0.85 };
    ch.limbR = { stiffness: 40, damping: 3.9, maxValue: 32, inertia: 0.85 };
    ch.tail = { stiffness: 36, damping: 3.6, maxValue: 36, inertia: 0.96 };
    ch.headLag = { stiffness: 54, damping: 4.8, maxValue: 14, inertia: 0.28 };
    return {
      speciesId: species.id,
      label: 'Pelagic Tentacle Drift',
      summary: 'Ultra-buoyant low-damping bell pulse and trailing silk tentacle physics.',
      channels: ch,
    };
  }

  if (species.id === 'moth') {
    ch.earL = { stiffness: 215, damping: 7.2, maxValue: 30, inertia: 0.62 };
    ch.earR = { stiffness: 215, damping: 7.2, maxValue: 30, inertia: 0.62 };
    ch.limbL = { stiffness: 240, damping: 6.4, maxValue: 32, inertia: 0.56 };
    ch.limbR = { stiffness: 240, damping: 6.4, maxValue: 32, inertia: 0.56 };
    ch.headLag = { stiffness: 175, damping: 9.8, maxValue: 12, inertia: 0.2 };
    return {
      speciesId: species.id,
      label: 'Fluttering Luna Wing',
      summary: 'Light airy wing flutter rebound paired with feathery antenna sway.',
      channels: ch,
    };
  }

  if (species.id === 'bat') {
    ch.earL = { stiffness: 245, damping: 9.4, maxValue: 30, inertia: 0.58 };
    ch.earR = { stiffness: 245, damping: 9.4, maxValue: 30, inertia: 0.58 };
    ch.limbL = { stiffness: 135, damping: 7.8, maxValue: 34, inertia: 0.6 };
    ch.limbR = { stiffness: 135, damping: 7.8, maxValue: 34, inertia: 0.6 };
    ch.headLag = { stiffness: 165, damping: 10.6, maxValue: 12, inertia: 0.2 };
    return {
      speciesId: species.id,
      label: 'Nocturnal Wing Wrap',
      summary: 'Snappy sonar-tracking ears with leathery membrane wing settle.',
      channels: ch,
    };
  }

  if (species.id === 'centaur') {
    ch.tail = { stiffness: 68, damping: 5.6, maxValue: 36, inertia: 0.86 };
    ch.limbL = { stiffness: 130, damping: 9.8, maxValue: 24, inertia: 0.38 };
    ch.limbR = { stiffness: 130, damping: 9.8, maxValue: 24, inertia: 0.38 };
    ch.headLag = { stiffness: 150, damping: 12.6, maxValue: 9, inertia: 0.14 };
    ch.squash = { stiffness: 155, damping: 10.2, maxValue: 0.12, inertia: 0.002 };
    return {
      speciesId: species.id,
      label: 'Cantering Stride',
      summary: 'Balanced equine gait suspension with flowing horse-tail lag.',
      channels: ch,
    };
  }

  if (species.id === 'unicorn') {
    ch.tail = { stiffness: 60, damping: 5.0, maxValue: 38, inertia: 0.92 };
    ch.earL = { stiffness: 195, damping: 9.6, maxValue: 22, inertia: 0.42 };
    ch.earR = { stiffness: 195, damping: 9.6, maxValue: 22, inertia: 0.42 };
    ch.headLag = { stiffness: 135, damping: 11.2, maxValue: 10, inertia: 0.16 };
    ch.squash = { stiffness: 140, damping: 9.8, maxValue: 0.11, inertia: 0.0018 };
    return {
      speciesId: species.id,
      label: 'Starlight Mane Flow',
      summary: 'Silky luminous mane and ribbon-tail follow-through with poised head turns.',
      channels: ch,
    };
  }

  if (species.id === 'vampire') {
    ch.headLag = { stiffness: 120, damping: 12.8, maxValue: 8, inertia: 0.12 };
    ch.limbL = { stiffness: 76, damping: 8.6, maxValue: 18, inertia: 0.24 };
    ch.limbR = { stiffness: 76, damping: 8.6, maxValue: 18, inertia: 0.24 };
    ch.squash = { stiffness: 130, damping: 13.5, maxValue: 0.05, inertia: 0.0008 };
    ch.jiggle = { stiffness: 120, damping: 12.4, maxValue: 0.05, inertia: 0.0008 };
    return {
      speciesId: species.id,
      label: 'Velvet Levitation',
      summary: 'Aristocratic damped float with trailing cape inertia and calm poise.',
      channels: ch,
    };
  }

  if (species.id === 'robot') {
    ch.earL = { stiffness: 320, damping: 16.0, maxValue: 18, inertia: 0.34 };
    ch.earR = { stiffness: 320, damping: 16.0, maxValue: 18, inertia: 0.34 };
    ch.headLag = { stiffness: 280, damping: 18.0, maxValue: 6, inertia: 0.09 };
    ch.limbL = { stiffness: 260, damping: 16.5, maxValue: 16, inertia: 0.22 };
    ch.limbR = { stiffness: 260, damping: 16.5, maxValue: 16, inertia: 0.22 };
    ch.squash = { stiffness: 290, damping: 19.0, maxValue: 0.04, inertia: 0.0006 };
    ch.jiggle = { stiffness: 290, damping: 19.0, maxValue: 0.04, inertia: 0.0006 };
    return {
      speciesId: species.id,
      label: 'Hydraulic Servo Lock',
      summary: 'High-stiffness damped mechanical actuators with crisp pneumatic rebound.',
      channels: ch,
    };
  }

  if (species.id === 'dragon') {
    ch.tail = { stiffness: 76, damping: 6.4, maxValue: 34, inertia: 0.88 };
    ch.limbL = { stiffness: 120, damping: 8.6, maxValue: 30, inertia: 0.56 };
    ch.limbR = { stiffness: 120, damping: 8.6, maxValue: 30, inertia: 0.56 };
    ch.earL = { stiffness: 260, damping: 13.5, maxValue: 14, inertia: 0.24 };
    ch.earR = { stiffness: 260, damping: 13.5, maxValue: 14, inertia: 0.24 };
    ch.headLag = { stiffness: 145, damping: 11.8, maxValue: 9, inertia: 0.14 };
    ch.squash = { stiffness: 165, damping: 11.2, maxValue: 0.1, inertia: 0.0016 };
    return {
      speciesId: species.id,
      label: 'Heavy Wing & Tail Lash',
      summary: 'Firm scaled wings and weighty spade-tail follow-through with solid horn poise.',
      channels: ch,
    };
  }

  if (species.id === 'kitsune') {
    ch.earL = { stiffness: 235, damping: 9.8, maxValue: 30, inertia: 0.6 };
    ch.earR = { stiffness: 235, damping: 9.8, maxValue: 30, inertia: 0.6 };
    ch.tail = { stiffness: 58, damping: 4.8, maxValue: 40, inertia: 0.94 };
    ch.headLag = { stiffness: 155, damping: 11.4, maxValue: 10, inertia: 0.16 };
    ch.squash = { stiffness: 165, damping: 10.6, maxValue: 0.11, inertia: 0.0018 };
    return {
      speciesId: species.id,
      label: 'Multi-Tail Silk',
      summary: 'Silky underdamped fan tails paired with lively alert fox ears.',
      channels: ch,
    };
  }

  if (species.id === 'phoenix') {
    ch.earL = { stiffness: 195, damping: 7.4, maxValue: 28, inertia: 0.58 };
    ch.earR = { stiffness: 195, damping: 7.4, maxValue: 28, inertia: 0.58 };
    ch.tail = { stiffness: 54, damping: 4.8, maxValue: 38, inertia: 0.95 };
    ch.limbL = { stiffness: 140, damping: 7.2, maxValue: 32, inertia: 0.62 };
    ch.limbR = { stiffness: 140, damping: 7.2, maxValue: 32, inertia: 0.62 };
    ch.headLag = { stiffness: 150, damping: 10.8, maxValue: 11, inertia: 0.18 };
    return {
      speciesId: species.id,
      label: 'Rising Plume Lift',
      summary: 'Buoyant flame-wing loft with trailing golden ribbon-plume inertia.',
      channels: ch,
    };
  }

  if (species.id === 'owl') {
    ch.earL = { stiffness: 215, damping: 9.2, maxValue: 26, inertia: 0.5 };
    ch.earR = { stiffness: 215, damping: 9.2, maxValue: 26, inertia: 0.5 };
    ch.squash = { stiffness: 132, damping: 7.8, maxValue: 0.16, inertia: 0.0024 };
    ch.jiggle = { stiffness: 120, damping: 7.0, maxValue: 0.14, inertia: 0.002 };
    ch.headLag = { stiffness: 185, damping: 10.4, maxValue: 14, inertia: 0.22 };
    return {
      speciesId: species.id,
      label: 'Plush Plumage Bob',
      summary: 'Soft feathered puff settle paired with snappy ear-tuft and head-swivel rebound.',
      channels: ch,
    };
  }

  if (species.id === 'octopus') {
    ch.squash = { stiffness: 74, damping: 4.0, maxValue: 0.22, inertia: 0.0038 };
    ch.jiggle = { stiffness: 66, damping: 3.7, maxValue: 0.2, inertia: 0.0035 };
    ch.limbL = { stiffness: 44, damping: 4.0, maxValue: 34, inertia: 0.88 };
    ch.limbR = { stiffness: 46, damping: 4.1, maxValue: 34, inertia: 0.88 };
    ch.tail = { stiffness: 42, damping: 3.8, maxValue: 36, inertia: 0.92 };
    ch.headLag = { stiffness: 76, damping: 5.4, maxValue: 12, inertia: 0.24 };
    return {
      speciesId: species.id,
      label: 'Curled Tentacle Wave',
      summary: 'Fluid low-damping curling tentacles with squishy buoyant mantle rebound.',
      channels: ch,
    };
  }

  if (species.id === 'humanoid') {
    ch.headLag = { stiffness: 165, damping: 14.5, maxValue: 8, inertia: 0.11 };
    ch.limbL = { stiffness: 140, damping: 13.0, maxValue: 14, inertia: 0.18 };
    ch.limbR = { stiffness: 140, damping: 13.0, maxValue: 14, inertia: 0.18 };
    ch.squash = { stiffness: 190, damping: 15.0, maxValue: 0.06, inertia: 0.0009 };
    ch.jiggle = { stiffness: 175, damping: 13.8, maxValue: 0.05, inertia: 0.0007 };
    return {
      speciesId: species.id,
      label: 'Subtle Follow-Through',
      summary: 'Restrained natural head lag and gentle arm settling.',
      channels: ch,
    };
  }

  // Custom / procedurally sculpted creatures derive tuning from morphology
  if (species.earType === 'antennae' || species.earType === 'tall' || species.earType === 'fins') {
    ch.earL.stiffness = 210;
    ch.earL.damping = 7.8;
    ch.earR.stiffness = 210;
    ch.earR.damping = 7.8;
  }
  if (species.tailType === 'bushy' || species.tailType === 'ringed' || species.tailType === 'ribbon') {
    ch.tail.stiffness = 78;
    ch.tail.damping = 6.0;
    ch.tail.inertia = 0.85;
  }
  if (species.silhouette === 'blob' || species.rig.squashAmt >= 0.07) {
    ch.squash.stiffness = 100;
    ch.squash.damping = 5.0;
    ch.jiggle.damping = 4.6;
  }
  if (species.bodyPlan === 'floating' || species.bodyPlan === 'geometric') {
    ch.limbL.stiffness = 62;
    ch.limbL.damping = 6.6;
    ch.limbR.stiffness = 62;
    ch.limbR.damping = 6.6;
  }

  return {
    speciesId: species.id,
    label: 'Adaptive Creature Springs',
    summary: `Custom secondary motion derived from ${species.name}'s ears, tail, and silhouette.`,
    channels: ch,
  };
}

export class SpringPhysicsEngine {
  private profile: SpeciesSpringProfile;
  private state: Record<SpringChannelId, SpringChannelState>;
  private lastTimeMs: number | null = null;
  private lastHeadX = 0;
  private lastHeadY = 0;
  private lastHeadRot = 0;
  private lastTorsoY = 0;
  private lastTorsoRot = 0;
  private lastSnapshot: SpringPhysicsSnapshot;

  constructor(species: SpeciesDefinition) {
    this.profile = getSpeciesSpringProfile(species);
    this.state = this.createZeroState();
    this.lastSnapshot = this.buildSnapshot(DEFAULT_SPRING_PHYSICS_CONFIG);
  }

  private createZeroState(): Record<SpringChannelId, SpringChannelState> {
    return {
      earL: { value: 0, velocity: 0 },
      earR: { value: 0, velocity: 0 },
      tail: { value: 0, velocity: 0 },
      squash: { value: 0, velocity: 0 },
      limbL: { value: 0, velocity: 0 },
      limbR: { value: 0, velocity: 0 },
      headLag: { value: 0, velocity: 0 },
      jiggle: { value: 0, velocity: 0 },
    };
  }

  getProfile(): SpeciesSpringProfile {
    return this.profile;
  }

  getSnapshot(): SpringPhysicsSnapshot {
    return this.lastSnapshot;
  }

  setSpecies(species: SpeciesDefinition): void {
    const next = getSpeciesSpringProfile(species);
    if (next.speciesId === this.profile.speciesId) return;
    this.profile = next;
    this.reset();
  }

  reset(): void {
    this.state = this.createZeroState();
    this.lastTimeMs = null;
    this.lastSnapshot = this.buildSnapshot(DEFAULT_SPRING_PHYSICS_CONFIG);
  }

  impulse(channel: SpringChannelId, velocityDelta: number): void {
    if (!Number.isFinite(velocityDelta)) return;
    const ch = this.state[channel];
    ch.velocity = clamp(ch.velocity + velocityDelta, -650, 650);
  }

  triggerJolt(magnitude = 1.0, dirX = 1): void {
    const m = clamp(magnitude, 0.2, 2.2);
    const s = dirX >= 0 ? 1 : -1;
    this.impulse('earL', 220 * m * s);
    this.impulse('earR', -185 * m * s);
    this.impulse('tail', -260 * m * s);
    this.impulse('squash', 1.45 * m);
    this.impulse('jiggle', -1.2 * m);
    this.impulse('limbL', 145 * m * s);
    this.impulse('limbR', -135 * m * s);
    this.impulse('headLag', 68 * m * s);
  }

  triggerInteractionImpulse(
    type:
      | 'tap'
      | 'voiceCommand'
      | 'emotionTrigger'
      | 'idleBoredom'
      | 'surprise'
      | 'voice'
      | 'emotion'
      | 'bored'
      | 'startle'
  ): void {
    switch (type) {
      case 'surprise':
      case 'startle':
        this.triggerJolt(1.45, -1);
        break;
      case 'tap':
        this.triggerJolt(1.1, 1);
        break;
      case 'emotionTrigger':
      case 'emotion':
        this.triggerJolt(0.7, 1);
        break;
      case 'voiceCommand':
      case 'voice':
        this.impulse('squash', 0.65);
        this.impulse('jiggle', 0.52);
        this.impulse('earL', 90);
        this.impulse('earR', -78);
        break;
      case 'idleBoredom':
      case 'bored':
        this.impulse('tail', -95);
        this.impulse('headLag', -24);
        break;
    }
  }

  private buildSnapshot(config: SpringPhysicsConfig): SpringPhysicsSnapshot {
    const earsNorm = clamp(
      (Math.abs(this.state.earL.value) + Math.abs(this.state.earR.value)) /
        (this.profile.channels.earL.maxValue + this.profile.channels.earR.maxValue),
      0,
      1
    );
    const tailNorm = clamp(
      Math.abs(this.state.tail.value) / Math.max(1, this.profile.channels.tail.maxValue),
      0,
      1
    );
    const squashNorm = clamp(
      (Math.abs(this.state.squash.value) + Math.abs(this.state.jiggle.value)) /
        (this.profile.channels.squash.maxValue + this.profile.channels.jiggle.maxValue),
      0,
      1
    );
    const limbsNorm = clamp(
      (Math.abs(this.state.limbL.value) + Math.abs(this.state.limbR.value)) /
        (this.profile.channels.limbL.maxValue + this.profile.channels.limbR.maxValue),
      0,
      1
    );
    const energy = clamp((earsNorm + tailNorm + squashNorm + limbsNorm) / 4, 0, 1);

    return {
      profileId: this.profile.speciesId,
      profileLabel: this.profile.label,
      enabled: config.enabled,
      strength: config.strength,
      ears: Number(earsNorm.toFixed(3)),
      tail: Number(tailNorm.toFixed(3)),
      squash: Number(squashNorm.toFixed(3)),
      limbs: Number(limbsNorm.toFixed(3)),
      energy: Number(energy.toFixed(3)),
      tailAngleDelta: Number(this.state.tail.value.toFixed(2)),
      earLAngleDelta: Number(this.state.earL.value.toFixed(2)),
      squashDelta: Number(this.state.squash.value.toFixed(3)),
    };
  }

  step(
    frame: RigFrameState,
    nowMs: number,
    config: SpringPhysicsConfig = DEFAULT_SPRING_PHYSICS_CONFIG
  ): RigFrameState {
    if (!config.enabled || config.strength <= 0) {
      this.lastTimeMs = nowMs;
      this.lastHeadX = frame.bones.head.x;
      this.lastHeadY = frame.bones.head.y;
      this.lastHeadRot = frame.bones.head.rot;
      this.lastTorsoY = frame.bones.torso.y;
      this.lastTorsoRot = frame.bones.torso.rot;
      this.lastSnapshot = {
        ...this.buildSnapshot({ ...config, enabled: false }),
        ears: 0,
        tail: 0,
        squash: 0,
        limbs: 0,
        energy: 0,
        tailAngleDelta: 0,
        earLAngleDelta: 0,
        squashDelta: 0,
      };
      return {
        ...frame,
        physics: this.lastSnapshot,
      };
    }

    if (this.lastTimeMs === null) {
      this.lastTimeMs = nowMs;
      this.lastHeadX = frame.bones.head.x;
      this.lastHeadY = frame.bones.head.y;
      this.lastHeadRot = frame.bones.head.rot;
      this.lastTorsoY = frame.bones.torso.y;
      this.lastTorsoRot = frame.bones.torso.rot;
      this.lastSnapshot = this.buildSnapshot(config);
      return {
        ...frame,
        physics: this.lastSnapshot,
      };
    }

    // Clamp dt so tab-switching never destabilizes spring integration
    const rawDt = (nowMs - this.lastTimeMs) / 1000;
    const dt = clamp(Number.isFinite(rawDt) ? rawDt : 0.016, 0.001, 0.05);
    this.lastTimeMs = nowMs;

    // Derive instantaneous velocity impulses from bone motion
    const dHeadX = frame.bones.head.x - this.lastHeadX;
    const dHeadY = frame.bones.head.y - this.lastHeadY;
    const dHeadRot = frame.bones.head.rot - this.lastHeadRot;
    const dTorsoY = frame.bones.torso.y - this.lastTorsoY;
    const dTorsoRot = frame.bones.torso.rot - this.lastTorsoRot;

    this.lastHeadX = frame.bones.head.x;
    this.lastHeadY = frame.bones.head.y;
    this.lastHeadRot = frame.bones.head.rot;
    this.lastTorsoY = frame.bones.torso.y;
    this.lastTorsoRot = frame.bones.torso.rot;

    const vHeadX = dHeadX / dt;
    const vHeadY = dHeadY / dt;
    const vHeadRot = dHeadRot / dt;
    const vTorsoY = dTorsoY / dt;
    const vTorsoRot = dTorsoRot / dt;

    const impulses: Record<SpringChannelId, number> = {
      earL: -(vHeadRot * 0.6 + vHeadX * 0.35 + vTorsoY * 0.25) * this.profile.channels.earL.inertia,
      earR: -(vHeadRot * 0.6 + vHeadX * 0.35 - vTorsoY * 0.25) * this.profile.channels.earR.inertia,
      tail: -(vTorsoRot * 1.1 + vHeadX * 0.9 + vHeadRot * 0.4) * this.profile.channels.tail.inertia,
      squash: (vTorsoY * 0.45 + Math.abs(vHeadY) * 0.22) * this.profile.channels.squash.inertia,
      limbL: -(vTorsoY * 0.65 + vHeadX * 0.45) * this.profile.channels.limbL.inertia,
      limbR: -(vTorsoY * 0.65 - vHeadX * 0.45) * this.profile.channels.limbR.inertia,
      headLag: -(vHeadRot * 0.42 + vHeadX * 0.25) * this.profile.channels.headLag.inertia,
      jiggle: (-vTorsoY * 0.38 + vHeadY * 0.32) * this.profile.channels.jiggle.inertia,
    };

    const kScale = clamp(config.stiffness, 0.5, 1.8);
    const cScale = clamp(config.damping, 0.5, 1.8);

    // Semi-implicit Euler integration (2 substeps for crisp high-stiffness stability)
    const subSteps = 2;
    const subDt = dt / subSteps;

    for (const id of ALL_CHANNELS) {
      const p = this.profile.channels[id];
      const st = this.state[id];
      const k = p.stiffness * kScale;
      const c = p.damping * cScale;

      st.velocity = clamp(st.velocity + impulses[id], -650, 650);
      for (let i = 0; i < subSteps; i++) {
        const accel = -k * st.value - c * st.velocity;
        st.velocity += accel * subDt;
        st.value += st.velocity * subDt;
      }
      st.value = clamp(st.value, -p.maxValue, p.maxValue);

      if (Math.abs(st.value) < 0.0005 && Math.abs(st.velocity) < 0.001) {
        st.value = 0;
        st.velocity = 0;
      }
    }

    const strength = clamp(config.strength / 100, 0, 1.5);
    const sq = this.state.squash.value * strength;
    const jg = this.state.jiggle.value * strength;

    this.lastSnapshot = this.buildSnapshot(config);

    return {
      ...frame,
      bones: {
        ...frame.bones,
        torso: {
          ...frame.bones.torso,
          scaleX: clamp(frame.bones.torso.scaleX - sq * 0.68 + jg * 0.35, 0.72, 1.32),
          scaleY: clamp(frame.bones.torso.scaleY + sq * 0.85 - jg * 0.42, 0.72, 1.32),
        },
        head: {
          ...frame.bones.head,
          rot: frame.bones.head.rot + this.state.headLag.value * strength,
          scaleX: clamp(frame.bones.head.scaleX + jg * 0.25, 0.7, 1.4),
          scaleY: clamp(frame.bones.head.scaleY - jg * 0.2, 0.7, 1.4),
        },
        earL: {
          ...frame.bones.earL,
          rot: frame.bones.earL.rot + this.state.earL.value * strength,
        },
        earR: {
          ...frame.bones.earR,
          rot: frame.bones.earR.rot + this.state.earR.value * strength,
        },
        tail: {
          ...frame.bones.tail,
          rot: frame.bones.tail.rot + this.state.tail.value * strength,
        },
        limbL: {
          ...frame.bones.limbL,
          rot: frame.bones.limbL.rot + this.state.limbL.value * strength,
          y: frame.bones.limbL.y + this.state.limbL.value * 0.28 * strength,
        },
        limbR: {
          ...frame.bones.limbR,
          rot: frame.bones.limbR.rot + this.state.limbR.value * strength,
          y: frame.bones.limbR.y + this.state.limbR.value * 0.28 * strength,
        },
        armL: {
          ...frame.bones.armL,
          rot: frame.bones.armL.rot + this.state.limbL.value * 0.6 * strength,
        },
        armR: {
          ...frame.bones.armR,
          rot: frame.bones.armR.rot + this.state.limbR.value * 0.6 * strength,
        },
        appendage: {
          ...frame.bones.appendage,
          rot: frame.bones.appendage.rot + this.state.earL.value * 0.45 * strength,
        },
      },
      physics: this.lastSnapshot,
    };
  }
}
