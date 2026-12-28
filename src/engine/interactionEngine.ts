import type {
  BehaviorActionDef,
  BehaviorAdditiveOffsets,
  EmotionId,
  GestureId,
  SpeciesDefinition,
} from './types';

export type InteractionType =
  | 'tap'
  | 'voiceCommand'
  | 'emotionTrigger'
  | 'idleBoredom'
  | 'surprise';

export interface InteractionTypeMeta {
  id: InteractionType;
  label: string;
  description: string;
}

export const INTERACTION_TYPES: InteractionTypeMeta[] = [
  { id: 'tap', label: 'Tap / Poke', description: 'Direct touch or poke on the avatar canvas.' },
  { id: 'voiceCommand', label: 'Voice Command', description: 'Short spoken command cue.' },
  { id: 'emotionTrigger', label: 'Emotion Trigger', description: 'External mood shift stimulus.' },
  { id: 'idleBoredom', label: 'Idle Boredom', description: 'Prolonged quiet period with no input.' },
  { id: 'surprise', label: 'Surprise / Startle', description: 'Sudden unexpected stimulus.' },
];

export interface SpeciesReactionSpec {
  id: string;
  label: string;
  description: string;
  durationMs: number;
  curve: BehaviorActionDef['curve'];
  suggestedEmotion?: EmotionId;
  suggestedGesture?: GestureId;
  /** Keyed species visual frame badge shown in SVG & inspector */
  visualCue:
    | 'throat'
    | 'tongue'
    | 'hop'
    | 'blinkRapid'
    | 'earRotate'
    | 'pawNose'
    | 'chitter'
    | 'tailPuff'
    | 'spinAntenna'
    | 'colorCycle'
    | 'tilt90'
    | 'harmonicPulse'
    | 'pulseBright'
    | 'shrink'
    | 'driftUp'
    | 'shimmer'
    | 'bubbleUp'
    | 'oozeSide'
    | 'sporeRelease'
    | 'flatten'
    | 'nod'
    | 'shrug'
    | 'blink'
    | 'leanForward';
  offsets: Partial<BehaviorAdditiveOffsets>;
}

export interface InteractionLogEntry {
  id: number;
  atMs: number;
  speciesId: string;
  interactionType: InteractionType;
  reactionId: string;
  reactionLabel: string;
  visualCue: SpeciesReactionSpec['visualCue'];
  intensity: number; // 0 - 100
  note: string;
}

export interface DispatchedInteraction {
  entry: InteractionLogEntry;
  sequence: SpeciesReactionSpec[];
  overrideActions: BehaviorActionDef[];
  suggestedEmotion?: EmotionId;
  suggestedGesture?: GestureId;
}

export const SPECIES_REACTION_DICTIONARY: Record<string, SpeciesReactionSpec[]> = {
  frog: [
    {
      id: 'frog-inflate-throat',
      label: 'Inflate Throat',
      description: 'Expands amphibian vocal sac with a resonant gulp.',
      durationMs: 920,
      curve: 'pulse',
      suggestedEmotion: 'surprised',
      visualCue: 'throat',
      offsets: { throatSwell: 1.0, torsoScaleX: 0.08, torsoScaleY: 0.06, headY: -4 },
    },
    {
      id: 'frog-dart-tongue',
      label: 'Dart Tongue',
      description: 'Snaps the tongue forward at lightning speed.',
      durationMs: 520,
      curve: 'flick',
      suggestedEmotion: 'happy',
      visualCue: 'tongue',
      offsets: { tongueFlick: 1.0, throatSwell: 0.45, headY: -3, headRot: -5 },
    },
    {
      id: 'frog-hop-back',
      label: 'Hop Back',
      description: 'Startled springy hop upward and slightly back.',
      durationMs: 760,
      curve: 'flick',
      suggestedEmotion: 'surprised',
      suggestedGesture: 'recoil',
      visualCue: 'hop',
      offsets: { hoverLift: -28, torsoScaleY: 0.14, torsoScaleX: -0.1, limbLRot: 18, limbRRot: -18 },
    },
    {
      id: 'frog-blink-rapid',
      label: 'Blink Rapid',
      description: 'Fast fluttering double blink across turret eyes.',
      durationMs: 480,
      curve: 'doublePulse',
      visualCue: 'blinkRapid',
      offsets: { blinkAdd: 1.0, headRot: 4 },
    },
  ],
  raccoon: [
    {
      id: 'rac-rotate-ears',
      label: 'Rotate Ears',
      description: 'Swivels both rounded ears toward the sound source.',
      durationMs: 780,
      curve: 'snap',
      suggestedEmotion: 'curious',
      visualCue: 'earRotate',
      offsets: { earLRot: -26, earRRot: 28, headRot: -6 },
    },
    {
      id: 'rac-paw-nose',
      label: 'Paw at Nose',
      description: 'Raises front paw quickly to brush the twitching muzzle.',
      durationMs: 880,
      curve: 'pulse',
      suggestedEmotion: 'curious',
      visualCue: 'pawNose',
      offsets: { limbLY: -36, limbLRot: 58, snoutY: -5, snoutX: 3, headRot: -8 },
    },
    {
      id: 'rac-chitter',
      label: 'Chitter',
      description: 'Quick streetwise chittering bounce across muzzle and shoulders.',
      durationMs: 680,
      curve: 'snap',
      suggestedEmotion: 'happy',
      visualCue: 'chitter',
      offsets: { snoutY: -6, snoutX: 4, torsoY: -5, headRot: 7, earLRot: -12, earRRot: 12 },
    },
    {
      id: 'rac-tail-puff',
      label: 'Tail Puff',
      description: 'Brushes up the ringed tail in startled fluff expansion.',
      durationMs: 1100,
      curve: 'flick',
      suggestedEmotion: 'surprised',
      suggestedGesture: 'bristle',
      visualCue: 'tailPuff',
      offsets: { tailPuff: 1.0, tailRot: -24, torsoScaleX: 0.06, hoverLift: -8 },
    },
  ],
  triangleAlien: [
    {
      id: 'alien-spin-antenna',
      label: 'Spin Antenna',
      description: 'High-speed orbital spin on both receiver bulbs.',
      durationMs: 960,
      curve: 'pulse',
      suggestedEmotion: 'curious',
      visualCue: 'spinAntenna',
      offsets: { antennaBallSpin: 720, antennaBob: 18, earLRot: -14, earRRot: 14, coreShimmer: 0.9 },
    },
    {
      id: 'alien-cycle-colors',
      label: 'Cycle Colors',
      description: 'Prismatic phase-shift sweep across the triangular hull.',
      durationMs: 1300,
      curve: 'pulse',
      suggestedEmotion: 'happy',
      visualCue: 'colorCycle',
      offsets: { colorCycle: 1.0, reactionGlow: 0.8, coreShimmer: 1.0 },
    },
    {
      id: 'alien-tilt-90',
      label: 'Tilt Head 90deg',
      description: 'Crisp full 90-degree geometric inspection tilt.',
      durationMs: 1050,
      curve: 'pulse',
      suggestedEmotion: 'curious',
      visualCue: 'tilt90',
      offsets: { headRot: 90, prismRot: 16, hoverLift: -6 },
    },
    {
      id: 'alien-harmonic-pulse',
      label: 'Harmonic Pulse',
      description: 'Emits a luminous ring pulse synchronized across all eyes.',
      durationMs: 950,
      curve: 'flick',
      suggestedEmotion: 'surprised',
      visualCue: 'harmonicPulse',
      offsets: { reactionGlow: 1.0, orbPulse: 0.2, coreShimmer: 1.0, hoverLift: -12 },
    },
  ],
  abstractOrb: [
    {
      id: 'orb-pulse-bright',
      label: 'Pulse Bright',
      description: 'Radiant bright flare expanding outward from the core.',
      durationMs: 900,
      curve: 'flick',
      suggestedEmotion: 'happy',
      visualCue: 'pulseBright',
      offsets: { reactionGlow: 1.0, orbPulse: 0.26, coreShimmer: 1.0, torsoScaleX: 0.08, torsoScaleY: 0.08 },
    },
    {
      id: 'orb-shrink',
      label: 'Shrink',
      description: 'Contracts inward into a tight protective sphere.',
      durationMs: 880,
      curve: 'pulse',
      suggestedEmotion: 'sad',
      visualCue: 'shrink',
      offsets: { torsoScaleX: -0.24, torsoScaleY: -0.24, orbPulse: -0.18, hoverLift: 8 },
    },
    {
      id: 'orb-drift-upward',
      label: 'Drift Upward',
      description: 'Buoys peacefully upward while satellites orbit faster.',
      durationMs: 1200,
      curve: 'pulse',
      suggestedEmotion: 'curious',
      visualCue: 'driftUp',
      offsets: { hoverLift: -32, prismRot: 28, limbLY: -16, limbRY: -16 },
    },
    {
      id: 'orb-shimmer',
      label: 'Shimmer',
      description: 'Delicate luminous shimmer rippling along the iris and halo.',
      durationMs: 1100,
      curve: 'doublePulse',
      visualCue: 'shimmer',
      offsets: { coreShimmer: 1.0, reactionGlow: 0.65, orbPulse: 0.08 },
    },
  ],
  blobSprite: [
    {
      id: 'slime-bubble-up',
      label: 'Bubble Up',
      description: 'Surges upward with rising translucent surface bubbles.',
      durationMs: 1000,
      curve: 'pulse',
      suggestedEmotion: 'happy',
      visualCue: 'bubbleUp',
      offsets: { bubblePop: 1.0, torsoScaleY: 0.14, torsoScaleX: -0.09, torsoY: -8 },
    },
    {
      id: 'slime-ooze-sideways',
      label: 'Ooze Sideways',
      description: 'Flows laterally across the floor with a wavy ridge.',
      durationMs: 1050,
      curve: 'sine',
      visualCue: 'oozeSide',
      offsets: { headX: 28, torsoRot: 12, oozeWave: 1.0, torsoScaleX: 0.12 },
    },
    {
      id: 'slime-spore-release',
      label: 'Spore Release',
      description: 'Puffs a bright cloud of drifting moss spores.',
      durationMs: 1200,
      curve: 'flick',
      suggestedEmotion: 'surprised',
      visualCue: 'sporeRelease',
      offsets: { sporeRelease: 1.0, reactionGlow: 0.55, torsoScaleY: 0.1, torsoY: -5 },
    },
    {
      id: 'slime-flatten',
      label: 'Flatten',
      description: 'Melts flat into a wide squishy puddle before rebounding.',
      durationMs: 960,
      curve: 'pulse',
      suggestedEmotion: 'sad',
      visualCue: 'flatten',
      offsets: { torsoScaleX: 0.34, torsoScaleY: -0.32, torsoY: 22, oozeWave: -0.8 },
    },
  ],
  humanoid: [
    {
      id: 'hum-nod',
      label: 'Nod',
      description: 'Warm, attentive double head nod.',
      durationMs: 780,
      curve: 'doublePulse',
      suggestedEmotion: 'happy',
      suggestedGesture: 'nod',
      visualCue: 'nod',
      offsets: { headY: 11, headRot: 3 },
    },
    {
      id: 'hum-shrug',
      label: 'Shrug',
      description: 'Relaxed shoulder raise and open arm tilt.',
      durationMs: 900,
      curve: 'pulse',
      suggestedEmotion: 'curious',
      suggestedGesture: 'shrug',
      visualCue: 'shrug',
      offsets: { torsoY: -8, limbLRot: 26, limbRRot: -26, headRot: 7 },
    },
    {
      id: 'hum-blink',
      label: 'Blink',
      description: 'Crisp attentive blink with subtle head settle.',
      durationMs: 420,
      curve: 'doublePulse',
      visualCue: 'blink',
      offsets: { blinkAdd: 1.0, headY: 2 },
    },
    {
      id: 'hum-lean-forward',
      label: 'Lean Forward',
      description: 'Engaged lean-in posture to listen closely.',
      durationMs: 980,
      curve: 'pulse',
      suggestedEmotion: 'focused',
      suggestedGesture: 'leanIn',
      visualCue: 'leanForward',
      offsets: { torsoScaleX: 0.05, torsoScaleY: 0.05, headY: 6, torsoY: -4 },
    },
  ],
  cat: [
    {
      id: 'cat-slow-blink',
      label: 'Slow Blink',
      description: 'Warm affectionate feline slow blink of trust.',
      durationMs: 880,
      curve: 'pulse',
      suggestedEmotion: 'happy',
      visualCue: 'blink',
      offsets: { blinkAdd: 0.95, headY: 3, headRot: 6, tailRot: 12 },
    },
    {
      id: 'cat-ear-flick',
      label: 'Ear Flick',
      description: 'Crisp swivel of pointed ears toward the sound.',
      durationMs: 560,
      curve: 'snap',
      suggestedEmotion: 'curious',
      visualCue: 'earRotate',
      offsets: { earLRot: -22, earRRot: 28, headRot: -7 },
    },
    {
      id: 'cat-purr-puff',
      label: 'Purr Puff',
      description: 'Cozy chest swell and gentle tail curl.',
      durationMs: 1100,
      curve: 'sine',
      suggestedEmotion: 'empathetic',
      visualCue: 'leanForward',
      offsets: { torsoScaleX: 0.06, torsoScaleY: 0.04, tailRot: 18, headY: -2 },
    },
    {
      id: 'cat-startle-arch',
      label: 'Tail Puff',
      description: 'Playful startled hop with arched tail fluff.',
      durationMs: 860,
      curve: 'flick',
      suggestedEmotion: 'surprised',
      suggestedGesture: 'recoil',
      visualCue: 'tailPuff',
      offsets: { tailPuff: 0.9, hoverLift: -16, earLRot: -18, earRRot: 18 },
    },
  ],
  platypus: [
    {
      id: 'plat-bill-dip',
      label: 'Bill Dip',
      description: 'Curious flat-bill dip checking the ripples.',
      durationMs: 820,
      curve: 'doublePulse',
      suggestedEmotion: 'curious',
      visualCue: 'nod',
      offsets: { snoutY: 6, snoutX: 3, headRot: 7, torsoY: 3 },
    },
    {
      id: 'plat-paddle-slap',
      label: 'Paddle Flap',
      description: 'Friendly thump of the flat beaver paddle tail.',
      durationMs: 860,
      curve: 'flick',
      suggestedEmotion: 'happy',
      visualCue: 'hop',
      offsets: { tailRot: -24, torsoScaleY: 0.08, hoverLift: -10 },
    },
    {
      id: 'plat-web-wiggle',
      label: 'Webbed Wiggle',
      description: 'Playful side-to-side webbed foot bounce.',
      durationMs: 920,
      curve: 'sine',
      suggestedEmotion: 'happy',
      visualCue: 'shrug',
      offsets: { limbLRot: 22, limbRRot: -22, torsoRot: 5 },
    },
    {
      id: 'plat-blink-bob',
      label: 'Buoyant Blink',
      description: 'Gentle billabong bob with wide blink.',
      durationMs: 560,
      curve: 'doublePulse',
      visualCue: 'blinkRapid',
      offsets: { blinkAdd: 1.0, hoverLift: -5, headRot: -5 },
    },
  ],
  bird: [
    {
      id: 'bird-big-tilt',
      label: 'Head Tilt',
      description: 'Signature inquisitive parrot head tilt inspecting you sideways.',
      durationMs: 1120,
      curve: 'pulse',
      suggestedEmotion: 'curious',
      suggestedGesture: 'tilt',
      visualCue: 'tilt90',
      offsets: { headRot: 32, headX: 6, earLRot: -16, snoutY: -2 },
    },
    {
      id: 'bird-wing-flap',
      label: 'Wing Fluff',
      description: 'Cheerful tropical wing ruffle and hop.',
      durationMs: 780,
      curve: 'flick',
      suggestedEmotion: 'happy',
      suggestedGesture: 'bounce',
      visualCue: 'hop',
      offsets: { limbLRot: 32, limbRRot: -32, hoverLift: -18, tailRot: 18 },
    },
    {
      id: 'bird-chirp-bob',
      label: 'Chirp Nod',
      description: 'Snappy rhythmic double nod and crest bob.',
      durationMs: 680,
      curve: 'doublePulse',
      suggestedEmotion: 'happy',
      visualCue: 'nod',
      offsets: { headY: -6, snoutY: -4, earLRot: -22, hoverLift: -8 },
    },
    {
      id: 'bird-crest-pop',
      label: 'Crest Startle',
      description: 'Crest feathers shoot straight up in surprise.',
      durationMs: 720,
      curve: 'snap',
      suggestedEmotion: 'surprised',
      visualCue: 'blinkRapid',
      offsets: { earLRot: -30, headRot: -24, hoverLift: -14, blinkAdd: 0.9 },
    },
  ],
  ibis: [
    {
      id: 'ibis-bin-dip',
      label: 'Bin Probe',
      description: 'Classic curved-beak dip searching for leftover hot chips.',
      durationMs: 920,
      curve: 'doublePulse',
      suggestedEmotion: 'curious',
      visualCue: 'nod',
      offsets: { headY: 16, headRot: 14, snoutY: 6, torsoRot: 5 },
    },
    {
      id: 'ibis-side-eye',
      label: 'Side-Eye Tilt',
      description: 'Intense suspicious bin-chicken head angle.',
      durationMs: 980,
      curve: 'snap',
      suggestedEmotion: 'focused',
      visualCue: 'tilt90',
      offsets: { headRot: -26, headX: -5, snoutX: -2 },
    },
    {
      id: 'ibis-bustle-shake',
      label: 'Bustle Shake',
      description: 'Jaunty feather shake across the dark-tipped tail bustle.',
      durationMs: 820,
      curve: 'flick',
      suggestedEmotion: 'happy',
      visualCue: 'tailPuff',
      offsets: { tailRot: -24, tailPuff: 0.45, torsoScaleX: 0.08, limbLRot: 18, limbRRot: -18 },
    },
    {
      id: 'ibis-honk-recoil',
      label: 'Honk Startle',
      description: 'Indignant hop back with ruffled wings.',
      durationMs: 760,
      curve: 'snap',
      suggestedEmotion: 'surprised',
      suggestedGesture: 'recoil',
      visualCue: 'hop',
      offsets: { hoverLift: -20, headRot: -16, limbLRot: 28, limbRRot: -28 },
    },
  ],
  jellyfish: [
    {
      id: 'jelly-bell-pulse',
      label: 'Bell Pulse',
      description: 'Expands translucent bell and glides effortlessly upward.',
      durationMs: 1180,
      curve: 'pulse',
      suggestedEmotion: 'happy',
      visualCue: 'driftUp',
      offsets: { torsoScaleX: 0.14, torsoScaleY: -0.1, hoverLift: -24, orbPulse: 0.18, reactionGlow: 0.72 },
    },
    {
      id: 'jelly-tentacle-swirl',
      label: 'Tentacle Cascade',
      description: 'Ripples trailing tentacles in a silky pelagic wave.',
      durationMs: 1240,
      curve: 'sine',
      suggestedEmotion: 'curious',
      visualCue: 'oozeSide',
      offsets: { limbLRot: 26, limbRRot: -26, tailRot: 22, oozeWave: 0.9, torsoRot: 5 },
    },
    {
      id: 'jelly-biolum-glow',
      label: 'Bio Glow',
      description: 'Pulses luminous cyan and pearl shimmer across the dome.',
      durationMs: 1050,
      curve: 'flick',
      suggestedEmotion: 'happy',
      visualCue: 'pulseBright',
      offsets: { reactionGlow: 1.0, coreShimmer: 1.0, bubblePop: 0.65 },
    },
    {
      id: 'jelly-tuck-drift',
      label: 'Gentle Tuck',
      description: 'Pulls bell softly inward when startled by currents.',
      durationMs: 880,
      curve: 'pulse',
      suggestedEmotion: 'surprised',
      visualCue: 'shrink',
      offsets: { torsoScaleX: -0.16, torsoScaleY: 0.14, hoverLift: -12, limbLRot: -14, limbRRot: 14 },
    },
  ],
  moth: [
    {
      id: 'moth-wing-flutter',
      label: 'Wing Flutter',
      description: 'Rapid luminous flutter of wide luna forewings.',
      durationMs: 820,
      curve: 'doublePulse',
      suggestedEmotion: 'happy',
      visualCue: 'hop',
      offsets: { limbLRot: 28, limbRRot: -28, hoverLift: -18, oozeWave: 1.0, coreShimmer: 0.7 },
    },
    {
      id: 'moth-light-seek',
      label: 'Seek Light',
      description: 'Perks antennae and leans eagerly toward bright glow.',
      durationMs: 1080,
      curve: 'pulse',
      suggestedEmotion: 'curious',
      visualCue: 'leanForward',
      offsets: { headY: -5, headRot: 10, earLRot: -18, earRRot: 18, reactionGlow: 0.8 },
    },
    {
      id: 'moth-dust-puff',
      label: 'Scale Dust',
      description: 'Shakes shimmering pale twilight motes off both wings.',
      durationMs: 960,
      curve: 'flick',
      suggestedEmotion: 'surprised',
      visualCue: 'sporeRelease',
      offsets: { sporeRelease: 1.0, limbLRot: 20, limbRRot: -20, torsoY: -8 },
    },
    {
      id: 'moth-antenna-sweep',
      label: 'Antenna Sweep',
      description: 'Sweeps fern-like antennae forward to read the breeze.',
      durationMs: 740,
      curve: 'snap',
      suggestedEmotion: 'curious',
      visualCue: 'earRotate',
      offsets: { earLRot: -26, earRRot: 26, headRot: -8 },
    },
  ],
  bat: [
    {
      id: 'bat-sonar-ping',
      label: 'Sonar Ping',
      description: 'Emits crisp echolocation pulse rings into the cavern.',
      durationMs: 920,
      curve: 'flick',
      suggestedEmotion: 'curious',
      visualCue: 'harmonicPulse',
      offsets: { reactionGlow: 1.0, earLRot: -22, earRRot: 22, headY: -3, snoutY: -2 },
    },
    {
      id: 'bat-wing-wrap',
      label: 'Wing Wrap',
      description: 'Folds leathery wings snugly inward like a cozy cape.',
      durationMs: 1200,
      curve: 'pulse',
      suggestedEmotion: 'empathetic',
      visualCue: 'shrink',
      offsets: { oozeWave: -1.0, limbLRot: -34, limbRRot: 34, headY: 3, blinkAdd: 0.65 },
    },
    {
      id: 'bat-ear-snap',
      label: 'Echo Listen',
      description: 'Swivels tall cave ears sharply toward a faint sound.',
      durationMs: 600,
      curve: 'snap',
      suggestedEmotion: 'focused',
      visualCue: 'earRotate',
      offsets: { earLRot: -28, earRRot: 24, headRot: 8 },
    },
    {
      id: 'bat-perch-flap',
      label: 'Perch Hop',
      description: 'Flutters briskly along the moonlit cave perch.',
      durationMs: 760,
      curve: 'doublePulse',
      suggestedEmotion: 'happy',
      visualCue: 'hop',
      offsets: { hoverLift: -16, limbLRot: 30, limbRRot: -30, blinkAdd: 0.8 },
    },
  ],
  centaur: [
    {
      id: 'centaur-canter',
      label: 'Canter Step',
      description: 'Sprightly woodland canter rocking equine body and rider.',
      durationMs: 1120,
      curve: 'doublePulse',
      suggestedEmotion: 'happy',
      visualCue: 'hop',
      offsets: { hoverLift: -14, torsoRot: -6, tailRot: 24, oozeWave: 1.0 },
    },
    {
      id: 'centaur-salute',
      label: 'Ranger Nod',
      description: 'Poised welcoming nod with gentle shoulder roll.',
      durationMs: 860,
      curve: 'pulse',
      suggestedEmotion: 'happy',
      suggestedGesture: 'nod',
      visualCue: 'nod',
      offsets: { headY: 8, headRot: 4, tailRot: 12 },
    },
    {
      id: 'centaur-tail-swish',
      label: 'Tail Swish',
      description: 'Sweeps long chestnut tail across the breeze.',
      durationMs: 980,
      curve: 'sine',
      suggestedEmotion: 'neutral',
      visualCue: 'tailPuff',
      offsets: { tailRot: 28, torsoRot: 2.5 },
    },
    {
      id: 'centaur-alert-rear',
      label: 'Alert Raise',
      description: 'Draws upright sharply to scan the meadow horizon.',
      durationMs: 900,
      curve: 'flick',
      suggestedEmotion: 'surprised',
      suggestedGesture: 'recoil',
      visualCue: 'leanForward',
      offsets: { torsoRot: -9, hoverLift: -16, headY: -5, tailRot: -18 },
    },
  ],
  unicorn: [
    {
      id: 'uni-spiral-glow',
      label: 'Spiral Glow',
      description: 'Ignites spiraling golden-opal light ribbons up the horn.',
      durationMs: 1260,
      curve: 'pulse',
      suggestedEmotion: 'happy',
      visualCue: 'harmonicPulse',
      offsets: { reactionGlow: 1.0, coreShimmer: 1.0, sporeRelease: 0.9, headY: -4 },
    },
    {
      id: 'uni-mane-toss',
      label: 'Mane Toss',
      description: 'Graceful upward head toss sending pastel shimmer outward.',
      durationMs: 940,
      curve: 'flick',
      suggestedEmotion: 'curious',
      visualCue: 'shimmer',
      offsets: { headRot: -16, headY: -6, tailRot: 24, coreShimmer: 0.85 },
    },
    {
      id: 'uni-star-prance',
      label: 'Star Prance',
      description: 'Dainty uplifting prance leaving twinkling sparkles.',
      durationMs: 1020,
      curve: 'doublePulse',
      suggestedEmotion: 'happy',
      visualCue: 'driftUp',
      offsets: { hoverLift: -20, limbLRot: 18, limbRRot: -18, sporeRelease: 0.7 },
    },
    {
      id: 'uni-soft-bow',
      label: 'Starlight Bow',
      description: 'Lowers golden horn warmly in a gentle blessing bow.',
      durationMs: 1080,
      curve: 'pulse',
      suggestedEmotion: 'empathetic',
      visualCue: 'nod',
      offsets: { headY: 12, headRot: 8, blinkAdd: 0.85, coreShimmer: 0.7 },
    },
  ],
  vampire: [
    {
      id: 'vamp-shadow-drift',
      label: 'Shadow Glide',
      description: 'Floats smoothly aside trailing deep velvet afterimages.',
      durationMs: 1220,
      curve: 'sine',
      suggestedEmotion: 'curious',
      visualCue: 'driftUp',
      offsets: { hoverLift: -22, headX: 8, torsoRot: 5, coreShimmer: 0.85 },
    },
    {
      id: 'vamp-fang-smirk',
      label: 'Fang Smirk',
      description: 'Tilts chin slightly with a poised ruby-eyed smirk.',
      durationMs: 920,
      curve: 'pulse',
      suggestedEmotion: 'happy',
      visualCue: 'leanForward',
      offsets: { headRot: 8, headY: -2, earLRot: -8, earRRot: 8 },
    },
    {
      id: 'vamp-cape-swell',
      label: 'Cape Flourish',
      description: 'Bills crimson-lined collar outward in dramatic silhouette.',
      durationMs: 980,
      curve: 'flick',
      suggestedEmotion: 'surprised',
      visualCue: 'pulseBright',
      offsets: { torsoScaleX: 0.12, hoverLift: -16, reactionGlow: 0.75 },
    },
    {
      id: 'vamp-velvet-blink',
      label: 'Nocturne Nod',
      description: 'Slow aristocratic nod framed by calm shadow stillness.',
      durationMs: 880,
      curve: 'pulse',
      suggestedEmotion: 'focused',
      visualCue: 'nod',
      offsets: { blinkAdd: 0.9, headY: 6, torsoY: 3 },
    },
  ],
  robot: [
    {
      id: 'bot-hydraulic-hiss',
      label: 'Hydraulic Hiss',
      description: 'Vents pressurized white vapor from twin shoulder valves.',
      durationMs: 960,
      curve: 'flick',
      suggestedEmotion: 'focused',
      visualCue: 'sporeRelease',
      offsets: { sporeRelease: 1.0, throatSwell: 0.9, torsoY: 4, torsoScaleX: 0.05 },
    },
    {
      id: 'bot-optic-scan',
      label: 'Optic Scan',
      description: 'Sweeps glowing cyan visor optics left and right.',
      durationMs: 840,
      curve: 'snap',
      suggestedEmotion: 'curious',
      visualCue: 'colorCycle',
      offsets: { coreShimmer: 1.0, reactionGlow: 0.7, headRot: -12, antennaBallSpin: 360 },
    },
    {
      id: 'bot-servo-nod',
      label: 'Servo Confirm',
      description: 'Crisp quantized double head-nod acknowledgment.',
      durationMs: 680,
      curve: 'doublePulse',
      suggestedEmotion: 'happy',
      visualCue: 'nod',
      offsets: { headY: 9, torsoY: -3, coreShimmer: 0.65 },
    },
    {
      id: 'bot-alert-ping',
      label: 'System Ping',
      description: 'Flashes chest core and perks twin sensor antennae.',
      durationMs: 740,
      curve: 'snap',
      suggestedEmotion: 'surprised',
      visualCue: 'harmonicPulse',
      offsets: { reactionGlow: 0.95, earLRot: -20, earRRot: 20, hoverLift: -8 },
    },
  ],
  dragon: [
    {
      id: 'drg-ember-puff',
      label: 'Ember Puff',
      description: 'Snorts warm sparks and smoke plumes from nostrils.',
      durationMs: 960,
      curve: 'flick',
      suggestedEmotion: 'happy',
      visualCue: 'sporeRelease',
      offsets: { sporeRelease: 1.0, reactionGlow: 0.85, snoutY: -3, torsoScaleX: 0.06, headY: -4 },
    },
    {
      id: 'drg-wing-flare',
      label: 'Wing Flare',
      description: 'Spreads wide dragon wings proudly with a low rumble.',
      durationMs: 1120,
      curve: 'pulse',
      suggestedEmotion: 'surprised',
      visualCue: 'pulseBright',
      offsets: { limbLRot: 28, limbRRot: -28, hoverLift: -16, tailRot: -20, coreShimmer: 0.8 },
    },
    {
      id: 'drg-tail-lash',
      label: 'Tail Lash',
      description: 'Sweeps the spade-tipped tail sharply across the ridge.',
      durationMs: 820,
      curve: 'snap',
      suggestedEmotion: 'focused',
      visualCue: 'tailPuff',
      offsets: { tailRot: 32, torsoRot: 3.5, headRot: -6 },
    },
    {
      id: 'drg-nod-roar',
      label: 'Proud Nod',
      description: 'Lowers horned brow in warm regal acknowledgment.',
      durationMs: 880,
      curve: 'pulse',
      suggestedEmotion: 'happy',
      visualCue: 'nod',
      offsets: { headY: 8, headRot: 4, blinkAdd: 0.7 },
    },
  ],
  kitsune: [
    {
      id: 'kts-tail-fan',
      label: 'Tail Fan',
      description: 'Spreads three crimson-tipped spirit tails in a silky fan.',
      durationMs: 1180,
      curve: 'pulse',
      suggestedEmotion: 'happy',
      visualCue: 'tailPuff',
      offsets: { tailPuff: 0.9, tailRot: 24, reactionGlow: 0.75, coreShimmer: 0.7 },
    },
    {
      id: 'kts-foxfire',
      label: 'Foxfire Spark',
      description: 'Flashes drifting kitsune-bi wisps bright around the ears.',
      durationMs: 1020,
      curve: 'flick',
      suggestedEmotion: 'curious',
      visualCue: 'sporeRelease',
      offsets: { sporeRelease: 1.0, reactionGlow: 0.95, coreShimmer: 0.9, hoverLift: -8 },
    },
    {
      id: 'kts-ear-flick',
      label: 'Shrine Ear Snap',
      description: 'Crisp swivel of tall black-tipped fox ears.',
      durationMs: 580,
      curve: 'snap',
      suggestedEmotion: 'curious',
      visualCue: 'earRotate',
      offsets: { earLRot: -24, earRRot: 24, headRot: 8 },
    },
    {
      id: 'kts-bow',
      label: 'Playful Bow',
      description: 'Mischievous shrine nod paired with a soft eye wink.',
      durationMs: 880,
      curve: 'pulse',
      suggestedEmotion: 'empathetic',
      visualCue: 'nod',
      offsets: { headY: 10, headRot: -6, blinkAdd: 0.85 },
    },
  ],
  phoenix: [
    {
      id: 'phx-solar-flare',
      label: 'Solar Flare',
      description: 'Ignites radiant golden wing halo and ascending embers.',
      durationMs: 1200,
      curve: 'flick',
      suggestedEmotion: 'happy',
      visualCue: 'pulseBright',
      offsets: { reactionGlow: 1.0, coreShimmer: 1.0, sporeRelease: 1.0, hoverLift: -22 },
    },
    {
      id: 'phx-wing-rise',
      label: 'Plume Lift',
      description: 'Sweeps blazing feathered wings upward in graceful takeoff.',
      durationMs: 1060,
      curve: 'pulse',
      suggestedEmotion: 'curious',
      visualCue: 'driftUp',
      offsets: { limbLRot: 32, limbRRot: -32, hoverLift: -20, tailRot: 22 },
    },
    {
      id: 'phx-crest-spark',
      label: 'Crest Perk',
      description: 'Perks glowing crown plumes bright with curiosity.',
      durationMs: 760,
      curve: 'snap',
      suggestedEmotion: 'surprised',
      visualCue: 'harmonicPulse',
      offsets: { earLRot: -26, earRRot: 26, headRot: -12, coreShimmer: 0.9 },
    },
    {
      id: 'phx-ash-bow',
      label: 'Dawn Bow',
      description: 'Graceful dipping bow scattering warm golden sparks.',
      durationMs: 1040,
      curve: 'pulse',
      suggestedEmotion: 'empathetic',
      visualCue: 'nod',
      offsets: { headY: 10, headRot: 6, tailRot: -14, blinkAdd: 0.8 },
    },
  ],
  owl: [
    {
      id: 'owl-head-swivel',
      label: 'Wise Head Tilt',
      description: 'Signature deep owl head tilt studying the room sideways.',
      durationMs: 1260,
      curve: 'pulse',
      suggestedEmotion: 'curious',
      suggestedGesture: 'tilt',
      visualCue: 'tilt90',
      offsets: { headRot: 36, headX: 4, earLRot: -12, earRRot: 12 },
    },
    {
      id: 'owl-tuft-perk',
      label: 'Tuft Perk',
      description: 'Raises feathered ear tufts alertly on soft night sounds.',
      durationMs: 680,
      curve: 'snap',
      suggestedEmotion: 'surprised',
      visualCue: 'earRotate',
      offsets: { earLRot: -24, earRRot: 24, headY: -4, blinkAdd: 0.5 },
    },
    {
      id: 'owl-feather-puff',
      label: 'Feather Fluff',
      description: 'Cozy round plumage shake settling feathers into place.',
      durationMs: 920,
      curve: 'doublePulse',
      suggestedEmotion: 'happy',
      visualCue: 'shrug',
      offsets: { torsoScaleX: 0.1, torsoScaleY: 0.05, limbLRot: 18, limbRRot: -18 },
    },
    {
      id: 'owl-slow-blink',
      label: 'Slow Hoot Blink',
      description: 'Calm wise double blink with gentle nod.',
      durationMs: 780,
      curve: 'doublePulse',
      suggestedEmotion: 'neutral',
      visualCue: 'blink',
      offsets: { blinkAdd: 1.0, headY: 4 },
    },
  ],
  octopus: [
    {
      id: 'oct-ink-puff',
      label: 'Ink Puff',
      description: 'Releases a playful dark violet cloud puff and scoots up.',
      durationMs: 1080,
      curve: 'flick',
      suggestedEmotion: 'surprised',
      visualCue: 'sporeRelease',
      offsets: { sporeRelease: 1.0, bubblePop: 0.9, hoverLift: -22, torsoScaleX: -0.08, torsoScaleY: 0.1 },
    },
    {
      id: 'oct-arm-wave',
      label: 'Tentacle Wave',
      description: 'Curls and waves six reef tentacles in happy rhythm.',
      durationMs: 1180,
      curve: 'sine',
      suggestedEmotion: 'happy',
      visualCue: 'oozeSide',
      offsets: { limbLRot: 30, limbRRot: -30, oozeWave: 1.0, torsoRot: 5 },
    },
    {
      id: 'oct-mantle-pop',
      label: 'Mantle Bounce',
      description: 'Squishy bulbous bounce lifting all curling arms.',
      durationMs: 880,
      curve: 'pulse',
      suggestedEmotion: 'happy',
      visualCue: 'bubbleUp',
      offsets: { bubblePop: 1.0, torsoScaleY: 0.12, torsoScaleX: -0.08, hoverLift: -16 },
    },
    {
      id: 'oct-shy-tuck',
      label: 'Reef Tuck',
      description: 'Tucks mantle compactly with a curious peek.',
      durationMs: 920,
      curve: 'pulse',
      suggestedEmotion: 'curious',
      visualCue: 'shrink',
      offsets: { torsoScaleX: 0.14, torsoScaleY: -0.14, torsoY: 12, headRot: -8 },
    },
  ],
};

/** Default mapping from each InteractionType to 1–2 primary reaction IDs per species */
export const INTERACTION_ROUTING: Record<string, Record<InteractionType, string[]>> = {
  frog: {
    tap: ['frog-inflate-throat', 'frog-blink-rapid'],
    voiceCommand: ['frog-dart-tongue'],
    emotionTrigger: ['frog-inflate-throat', 'frog-dart-tongue'],
    idleBoredom: ['frog-blink-rapid'],
    surprise: ['frog-hop-back', 'frog-inflate-throat'],
  },
  raccoon: {
    tap: ['rac-paw-nose', 'rac-rotate-ears'],
    voiceCommand: ['rac-chitter', 'rac-rotate-ears'],
    emotionTrigger: ['rac-chitter'],
    idleBoredom: ['rac-paw-nose'],
    surprise: ['rac-tail-puff', 'rac-rotate-ears'],
  },
  triangleAlien: {
    tap: ['alien-spin-antenna', 'alien-cycle-colors'],
    voiceCommand: ['alien-harmonic-pulse'],
    emotionTrigger: ['alien-cycle-colors'],
    idleBoredom: ['alien-tilt-90'],
    surprise: ['alien-tilt-90', 'alien-harmonic-pulse'],
  },
  abstractOrb: {
    tap: ['orb-pulse-bright'],
    voiceCommand: ['orb-shimmer', 'orb-drift-upward'],
    emotionTrigger: ['orb-pulse-bright'],
    idleBoredom: ['orb-drift-upward'],
    surprise: ['orb-shrink', 'orb-shimmer'],
  },
  blobSprite: {
    tap: ['slime-flatten', 'slime-bubble-up'],
    voiceCommand: ['slime-bubble-up'],
    emotionTrigger: ['slime-spore-release'],
    idleBoredom: ['slime-ooze-sideways'],
    surprise: ['slime-spore-release', 'slime-flatten'],
  },
  humanoid: {
    tap: ['hum-blink', 'hum-lean-forward'],
    voiceCommand: ['hum-nod'],
    emotionTrigger: ['hum-lean-forward'],
    idleBoredom: ['hum-shrug'],
    surprise: ['hum-blink', 'hum-shrug'],
  },
  cat: {
    tap: ['cat-ear-flick', 'cat-slow-blink'],
    voiceCommand: ['cat-purr-puff', 'cat-ear-flick'],
    emotionTrigger: ['cat-slow-blink'],
    idleBoredom: ['cat-purr-puff'],
    surprise: ['cat-startle-arch', 'cat-ear-flick'],
  },
  platypus: {
    tap: ['plat-bill-dip', 'plat-blink-bob'],
    voiceCommand: ['plat-paddle-slap'],
    emotionTrigger: ['plat-web-wiggle'],
    idleBoredom: ['plat-blink-bob'],
    surprise: ['plat-paddle-slap', 'plat-bill-dip'],
  },
  bird: {
    tap: ['bird-big-tilt', 'bird-chirp-bob'],
    voiceCommand: ['bird-chirp-bob', 'bird-big-tilt'],
    emotionTrigger: ['bird-wing-flap'],
    idleBoredom: ['bird-big-tilt'],
    surprise: ['bird-crest-pop', 'bird-wing-flap'],
  },
  ibis: {
    tap: ['ibis-side-eye', 'ibis-bin-dip'],
    voiceCommand: ['ibis-bustle-shake'],
    emotionTrigger: ['ibis-bin-dip'],
    idleBoredom: ['ibis-side-eye'],
    surprise: ['ibis-honk-recoil', 'ibis-bustle-shake'],
  },
  jellyfish: {
    tap: ['jelly-bell-pulse', 'jelly-biolum-glow'],
    voiceCommand: ['jelly-biolum-glow'],
    emotionTrigger: ['jelly-tentacle-swirl'],
    idleBoredom: ['jelly-tentacle-swirl'],
    surprise: ['jelly-tuck-drift', 'jelly-biolum-glow'],
  },
  moth: {
    tap: ['moth-wing-flutter', 'moth-antenna-sweep'],
    voiceCommand: ['moth-light-seek'],
    emotionTrigger: ['moth-wing-flutter'],
    idleBoredom: ['moth-antenna-sweep'],
    surprise: ['moth-dust-puff', 'moth-wing-flutter'],
  },
  bat: {
    tap: ['bat-ear-snap', 'bat-sonar-ping'],
    voiceCommand: ['bat-sonar-ping'],
    emotionTrigger: ['bat-wing-wrap'],
    idleBoredom: ['bat-wing-wrap'],
    surprise: ['bat-perch-flap', 'bat-sonar-ping'],
  },
  centaur: {
    tap: ['centaur-salute', 'centaur-tail-swish'],
    voiceCommand: ['centaur-salute'],
    emotionTrigger: ['centaur-canter'],
    idleBoredom: ['centaur-tail-swish'],
    surprise: ['centaur-alert-rear', 'centaur-canter'],
  },
  unicorn: {
    tap: ['uni-spiral-glow', 'uni-mane-toss'],
    voiceCommand: ['uni-spiral-glow'],
    emotionTrigger: ['uni-star-prance'],
    idleBoredom: ['uni-soft-bow'],
    surprise: ['uni-mane-toss', 'uni-spiral-glow'],
  },
  vampire: {
    tap: ['vamp-fang-smirk', 'vamp-velvet-blink'],
    voiceCommand: ['vamp-velvet-blink'],
    emotionTrigger: ['vamp-shadow-drift'],
    idleBoredom: ['vamp-shadow-drift'],
    surprise: ['vamp-cape-swell', 'vamp-shadow-drift'],
  },
  robot: {
    tap: ['bot-servo-nod', 'bot-hydraulic-hiss'],
    voiceCommand: ['bot-optic-scan'],
    emotionTrigger: ['bot-servo-nod'],
    idleBoredom: ['bot-hydraulic-hiss'],
    surprise: ['bot-alert-ping', 'bot-hydraulic-hiss'],
  },
  dragon: {
    tap: ['drg-ember-puff', 'drg-nod-roar'],
    voiceCommand: ['drg-wing-flare'],
    emotionTrigger: ['drg-ember-puff'],
    idleBoredom: ['drg-tail-lash'],
    surprise: ['drg-wing-flare', 'drg-ember-puff'],
  },
  kitsune: {
    tap: ['kts-ear-flick', 'kts-foxfire'],
    voiceCommand: ['kts-tail-fan'],
    emotionTrigger: ['kts-foxfire'],
    idleBoredom: ['kts-tail-fan'],
    surprise: ['kts-foxfire', 'kts-ear-flick'],
  },
  phoenix: {
    tap: ['phx-solar-flare', 'phx-crest-spark'],
    voiceCommand: ['phx-wing-rise'],
    emotionTrigger: ['phx-solar-flare'],
    idleBoredom: ['phx-ash-bow'],
    surprise: ['phx-solar-flare', 'phx-wing-rise'],
  },
  owl: {
    tap: ['owl-head-swivel', 'owl-slow-blink'],
    voiceCommand: ['owl-tuft-perk'],
    emotionTrigger: ['owl-feather-puff'],
    idleBoredom: ['owl-head-swivel'],
    surprise: ['owl-tuft-perk', 'owl-feather-puff'],
  },
  octopus: {
    tap: ['oct-mantle-pop', 'oct-arm-wave'],
    voiceCommand: ['oct-arm-wave'],
    emotionTrigger: ['oct-mantle-pop'],
    idleBoredom: ['oct-shy-tuck'],
    surprise: ['oct-ink-puff', 'oct-arm-wave'],
  },
};

export function getSpeciesReactions(species: SpeciesDefinition | string): SpeciesReactionSpec[] {
  const id = typeof species === 'string' ? species : species.id;
  return SPECIES_REACTION_DICTIONARY[id] ?? SPECIES_REACTION_DICTIONARY.humanoid;
}

export function reactionSpecToBehaviorAction(
  spec: SpeciesReactionSpec,
  intensityPercent: number
): BehaviorActionDef {
  const normIntensity = Math.max(0.1, Math.min(1.5, intensityPercent / 100));
  return {
    id: `ix-${spec.id}`,
    label: spec.label,
    channel: 'tick',
    description: spec.description,
    durationMs: spec.durationMs,
    minIntervalMs: 0,
    maxIntervalMs: 0,
    repeatRange: [1, 1],
    intensity: normIntensity,
    curve: spec.curve,
    isTick: true,
    offsets: spec.offsets,
  };
}

/**
 * Stateless + history-keeping reaction dispatcher mapping user inputs
 * (tap/poke, voice command, emotion trigger, idle boredom, surprise/startle)
 * to species-specific behavior override sequences.
 */
export class InteractionEngine {
  private log: InteractionLogEntry[] = [];
  private seq = 1;
  private intensity = 90; // 0 - 100

  constructor(initialIntensity = 90) {
    this.intensity = Math.max(0, Math.min(100, Math.round(initialIntensity)));
  }

  public getIntensity(): number {
    return this.intensity;
  }

  public setIntensity(percent: number): void {
    this.intensity = Math.max(0, Math.min(100, Math.round(percent)));
  }

  public getLog(): InteractionLogEntry[] {
    return this.log;
  }

  public clearLog(): void {
    this.log = [];
  }

  public dispatch(
    species: SpeciesDefinition | string,
    interactionType: InteractionType,
    nowMs: number,
    options?: { note?: string; specificReactionId?: string; intensityOverride?: number }
  ): DispatchedInteraction {
    const speciesId = typeof species === 'string' ? species : species.id;
    const dict = getSpeciesReactions(speciesId);
    const useIntensity = options?.intensityOverride ?? this.intensity;

    let selected: SpeciesReactionSpec[] = [];
    if (options?.specificReactionId) {
      const found = dict.find((r) => r.id === options.specificReactionId);
      if (found) selected = [found];
    }

    if (selected.length === 0) {
      const routedIds =
        (INTERACTION_ROUTING[speciesId] ?? INTERACTION_ROUTING.humanoid)[interactionType] ?? [];
      selected = routedIds
        .map((id) => dict.find((r) => r.id === id))
        .filter((item): item is SpeciesReactionSpec => Boolean(item));
      if (selected.length === 0 && dict.length > 0) {
        selected = [dict[0]];
      }
    }

    const primary = selected[0];
    const overrideActions = selected.map((spec) => reactionSpecToBehaviorAction(spec, useIntensity));

    const entry: InteractionLogEntry = {
      id: this.seq++,
      atMs: nowMs,
      speciesId,
      interactionType,
      reactionId: primary.id,
      reactionLabel: selected.map((s) => s.label).join(' → '),
      visualCue: primary.visualCue,
      intensity: Math.round(useIntensity),
      note: options?.note ?? INTERACTION_TYPES.find((t) => t.id === interactionType)?.label ?? interactionType,
    };

    this.log = [entry, ...this.log].slice(0, 20);

    return {
      entry,
      sequence: selected,
      overrideActions,
      suggestedEmotion: primary.suggestedEmotion,
      suggestedGesture: primary.suggestedGesture,
    };
  }
}
