export type ArtStyle = 'realistic' | 'anime' | 'abstract' | 'pixel';

export type BodyType = 'slim' | 'balanced' | 'broad' | 'compact';

export type FaceStructure = 'oval' | 'heart' | 'square' | 'round' | 'angular';

export type HairStyle = 'layered' | 'bob' | 'short' | 'swept' | 'curly' | 'buns';

export type ClothingStyle = 'sweater' | 'jacket' | 'tunic' | 'collar' | 'turtleneck';

export type AccessoryType = 'none' | 'glasses' | 'headphones' | 'collarPin' | 'scarf';

export type CoreEmotionState =
  | 'neutral'
  | 'happy'
  | 'sad'
  | 'angry'
  | 'surprised';

export type EmotionId =
  | CoreEmotionState
  | 'curious'
  | 'focused'
  | 'empathetic';

export type GestureId =
  | 'none'
  | 'wave'
  | 'nod'
  | 'tilt'
  | 'shrug'
  | 'leanIn'
  | 'emphasize'
  | 'lookAway'
  | 'bounce'
  | 'droop'
  | 'bristle'
  | 'recoil';

export type TransitionCurve = 'easeOutCubic' | 'spring' | 'easeInOutSine' | 'snappy';

export type VisemeId = 'rest' | 'A' | 'E' | 'I' | 'O' | 'U' | 'FV' | 'MBP';

export type LayerId = 'body' | 'face' | 'eyes' | 'mouth' | 'clothing';

export interface LayerState {
  visible: boolean;
  opacity: number;
}

export interface AvatarProportions {
  headScale: number;     // 0.84 - 1.18
  neckLength: number;    // 0.72 - 1.32
  shoulderWidth: number; // 0.82 - 1.24
  eyeSize: number;       // 0.76 - 1.28
  eyeSpacing: number;    // 0.80 - 1.24
  jawWidth: number;      // 0.80 - 1.20
  browHeight: number;    // -8 - 8
  mouthWidth: number;    // 0.76 - 1.28
  noseLength: number;    // 0.70 - 1.35
}

export interface AvatarPalette {
  skin: string;
  skinShadow: string;
  hair: string;
  hairHighlight: string;
  eyes: string;
  primaryCloth: string;
  secondaryCloth: string;
  accent: string;
  background: string;
}

export type SpeciesBodyPlan =
  | 'humanoid'
  | 'amphibian'
  | 'quadruped'
  | 'avian'
  | 'geometric'
  | 'floating'
  | 'amorphous';

export type SpeciesSilhouette =
  | 'humanoid'
  | 'frog'
  | 'raccoon'
  | 'cat'
  | 'platypus'
  | 'bird'
  | 'ibis'
  | 'jellyfish'
  | 'moth'
  | 'bat'
  | 'centaur'
  | 'unicorn'
  | 'vampire'
  | 'robot'
  | 'dragon'
  | 'kitsune'
  | 'phoenix'
  | 'owl'
  | 'octopus'
  | 'triangle'
  | 'diamond'
  | 'orb'
  | 'blob'
  | 'crystal';

export type SpeciesEyeLayout = 'pair' | 'turret' | 'cyclops' | 'triad' | 'wide';

export type SpeciesEarType =
  | 'none'
  | 'pointed'
  | 'round'
  | 'tall'
  | 'antennae'
  | 'fins'
  | 'horns'
  | 'crest';

export type SpeciesTailType =
  | 'none'
  | 'ringed'
  | 'bushy'
  | 'curled'
  | 'paddle'
  | 'fan'
  | 'bustle'
  | 'whip'
  | 'stub'
  | 'ribbon';

export type SpeciesSnoutType =
  | 'none'
  | 'human'
  | 'muzzle'
  | 'catMuzzle'
  | 'bill'
  | 'beak'
  | 'parrotBeak'
  | 'ibisBeak'
  | 'wideFrog'
  | 'mask';

export type SpeciesLimbPlan =
  | 'arms'
  | 'frogLegs'
  | 'paws'
  | 'wings'
  | 'floatingOrbs'
  | 'tentacles'
  | 'none';

export type SpeciesMouthStyle =
  | 'human'
  | 'wideAmphibian'
  | 'snout'
  | 'geometric'
  | 'glowSlit';

export interface SpeciesRigOffsets {
  rootY: number;        // anchor Y inside 400x400 viewBox (typically 250-325)
  torsoW: number;       // 0.45 - 1.5
  torsoH: number;       // 0.45 - 1.5
  headY: number;        // relative Y from torso top (-135 to 15)
  headW: number;        // 0.55 - 1.65
  headH: number;        // 0.55 - 1.55
  neckVisible: boolean;
  eyeY: number;         // relative Y on head (-48 to 15)
  eyeSpacing: number;   // 0.4 - 1.8
  mouthY: number;       // relative Y on head (-5 to 48)
  earScale: number;     // 0.3 - 1.8
  tailScale: number;    // 0.3 - 1.8
  snoutLength: number;  // 0.3 - 1.8
  hoverAmp: number;     // 0 - 18 px
  hoverSpeed: number;   // 0.4 - 2.2
  limbSpread: number;   // 0.5 - 1.6
  limbScale: number;    // 0.4 - 1.6
  squashAmt: number;    // 0 - 0.14
}

export interface SpeciesDefinition {
  id: string;
  name: string;
  tagline: string;
  bodyPlan: SpeciesBodyPlan;
  silhouette: SpeciesSilhouette;
  eyeLayout: SpeciesEyeLayout;
  earType: SpeciesEarType;
  tailType: SpeciesTailType;
  snoutType: SpeciesSnoutType;
  limbPlan: SpeciesLimbPlan;
  mouthStyle: SpeciesMouthStyle;
  faceMask: boolean;
  bellyPatch: boolean;
  spots: boolean;
  stripes: boolean;
  rig: SpeciesRigOffsets;
  emotionInterpolation?: SpeciesInterpolationOverride;
  defaultPalette?: AvatarPalette;
  defaultProportions?: Partial<AvatarProportions>;
  builtIn?: boolean;
}

export interface VisualIdentitySpec {
  style: ArtStyle;
  bodyType: BodyType;
  faceStructure: FaceStructure;
  hairStyle: HairStyle;
  clothing: ClothingStyle;
  accessory: AccessoryType;
  proportions: AvatarProportions;
  palette: AvatarPalette;
  layers: Record<LayerId, LayerState>;
  description: string;
  species?: SpeciesDefinition;
}

export interface PersonalityTraits {
  warmth: number;     // 0 - 100
  curiosity: number;  // 0 - 100
  composure: number;  // 0 - 100
  energy: number;     // 0 - 100
  empathy: number;    // 0 - 100
}

export type TriggerType = 'keyword' | 'sentiment' | 'silence' | 'greeting' | 'question' | 'praise';

export interface ReactionRule {
  id: string;
  label: string;
  triggerType: TriggerType;
  pattern: string;
  emotion: EmotionId;
  intensity: number; // 0.2 - 1.0
  delayMs: number;   // 0 - 1500
  gesture: GestureId;
  responseLine: string;
  toneNote: string;
}

export interface PersonalityMatrix {
  traits: PersonalityTraits;
  defaultEmotion: EmotionId;
  reactivity: number; // 0.2 - 1.0 multiplier
  reactions: ReactionRule[];
}

export interface GestureKeyframe {
  t: number; // 0 - 1 normalized time
  headRot?: number;
  headX?: number;
  headY?: number;
  torsoY?: number;
  torsoRot?: number;
  shoulderL?: number;
  shoulderR?: number;
  armLRot?: number;
  armRRot?: number;
  browOffset?: number;
  eyeOpenDelta?: number;
  gazeX?: number;
  gazeY?: number;
}

export interface GestureDefinition {
  id: Exclude<GestureId, 'none'>;
  name: string;
  durationMs: number;
  description: string;
  keyframes: GestureKeyframe[];
}

export interface MovementSignature {
  idleSpeed: number;        // 0.4 - 2.0
  breathDepth: number;      // 0.2 - 1.6
  blinkIntervalMs: number;  // 1800 - 6500
  headSway: number;         // 0.0 - 1.6
  transitionCurve: TransitionCurve;
  gestures: GestureDefinition[];
}

export interface ToneShift {
  pitchDelta: number; // -0.5 - 0.5
  rateDelta: number;  // -0.4 - 0.4
  volumeDelta: number;
}

export interface VoiceProfileHooks {
  voiceName: string;
  accent: string;
  pitch: number;   // 0.5 - 1.8
  rate: number;    // 0.6 - 1.6
  cadence: 'measured' | 'conversational' | 'brisk' | 'lyrical';
  volume: number;  // 0.1 - 1.0
  toneShifts: Record<EmotionId, ToneShift>;
}

export interface AvatarProfile {
  id: string;
  name: string;
  role: string;
  schemaVersion: string;
  updatedAt: string;
  visual: VisualIdentitySpec;
  personality: PersonalityMatrix;
  movement: MovementSignature;
  voice: VoiceProfileHooks;
  environment?: EnvironmentLayer;
  springPhysics?: SpringPhysicsConfig;
  props?: EquippedPropsState;
  gaze?: GazeReactiveConfig;
  affinity?: AffinityState;
}

export interface EmotionPose {
  browLRot: number;
  browRRot: number;
  browY: number;
  eyeOpen: number;
  pupilScale: number;
  smile: number;       // -1 (frown) to 1 (smile)
  mouthOpenBase: number;
  cheekTint: number;   // 0 - 1
  headTilt: number;    // degrees
  headLift: number;    // px
  shoulderLift: number;// px
}

export type BehaviorNodeId =
  | 'Speaking'
  | 'GestureOverride'
  | 'BlinkScheduler'
  | 'GazeDrift'
  | 'SubtleBreathSway'
  | 'Rest';

export interface BoneTransform {
  x: number;
  y: number;
  rot: number;
  scaleX: number;
  scaleY: number;
}

export interface RigFrameState {
  bones: {
    root: BoneTransform;
    torso: BoneTransform;
    neck: BoneTransform;
    head: BoneTransform;
    eyeL: BoneTransform;
    eyeR: BoneTransform;
    browL: BoneTransform;
    browR: BoneTransform;
    mouth: BoneTransform;
    shoulderL: BoneTransform;
    shoulderR: BoneTransform;
    armL: BoneTransform;
    armR: BoneTransform;
    earL: BoneTransform;
    earR: BoneTransform;
    tail: BoneTransform;
    limbL: BoneTransform;
    limbR: BoneTransform;
    snout: BoneTransform;
    appendage: BoneTransform;
  };
  pose: EmotionPose;
  blinkAmount: number; // 0 = open, 1 = closed
  gazeX: number;       // -1 to 1
  gazeY: number;       // -1 to 1
  viseme: VisemeId;
  mouthOpen: number;   // 0 - 1
  mouthWidthMod: number;
  activeBehavior: BehaviorNodeId;
  activeGesture: GestureId;
  gestureProgress: number;
  emotionWeights: Record<EmotionId, number>;
  morphs?: SpeciesMorphState;
  behaviorOffsets?: BehaviorAdditiveOffsets;
  physics?: SpringPhysicsSnapshot;
}

export interface SpringPhysicsConfig {
  enabled: boolean;
  strength: number;  // 0 - 150 (%)
  stiffness: number; // 0.5 - 1.8 multiplier
  damping: number;   // 0.5 - 1.8 multiplier (lower = bouncier)
}

export interface SpringPhysicsSnapshot {
  profileId: string;
  profileLabel: string;
  enabled: boolean;
  strength: number;
  ears: number;    // 0 - 1 normalized displacement
  tail: number;    // 0 - 1
  squash: number;  // 0 - 1
  limbs: number;   // 0 - 1
  energy: number;  // 0 - 1 overall secondary motion activity
  tailAngleDelta: number;
  earLAngleDelta: number;
  squashDelta: number;
}

export interface SentenceSegment {
  index: number;
  text: string;
  emotion: EmotionId;
  gesture: GestureId;
  startMs: number;
  durationMs: number;
}

export interface VisemeEvent {
  viseme: VisemeId;
  openness: number;
  startMs: number;
  endMs: number;
  sentenceIndex: number;
}

export interface SpeechPlan {
  rawText: string;
  sentences: SentenceSegment[];
  visemes: VisemeEvent[];
  totalDurationMs: number;
}

export interface PalettePreset {
  id: string;
  name: string;
  palette: AvatarPalette;
}

export interface MapPromptResult {
  profile: AvatarProfile;
  changes: string[];
}

export interface SentimentAnalysis {
  emotion: CoreEmotionState;
  intensity: number; // 0.25 - 1.0
  valence: number;   // -1.0 to 1.0
  arousal: number;   // 0.0 to 1.0
  scores: Record<CoreEmotionState, number>;
  matchedKeywords: string[];
  negated: boolean;
  summary: string;
}

export interface EmotionTransitionRule {
  from: CoreEmotionState;
  to: CoreEmotionState;
  transitionMs: number;
  curve: TransitionCurve;
  entryGesture: GestureId;
  reason: string;
}

export interface EmotionTransitionLog {
  id: string;
  atMs: number;
  from: CoreEmotionState;
  to: CoreEmotionState;
  source: 'chat' | 'manual' | 'decay' | 'rule';
  inputPreview: string;
  gesture: GestureId;
  intensity: number;
  valence: number;
  arousal: number;
  transitionMs: number;
  reason: string;
}

export interface EmotionMachineState {
  current: CoreEmotionState;
  previous: CoreEmotionState;
  intensity: number;
  enteredAtMs: number;
  transitionMs: number;
  decayAfterMs: number | null;
  autoDecay: boolean;
  valence: number;
  arousal: number;
  activeCurve: TransitionCurve;
  lastGesture: GestureId;
  lastAnalysis: SentimentAnalysis | null;
  history: EmotionTransitionLog[];
}

export interface EmotionRigAdjustment {
  browAngleDeg: number;
  browOffsetPx: number;
  eyeOpenScale: number;
  pupilScale: number;
  mouthCurve: number;
  mouthOpenBase: number;
  headTiltDeg: number;
  shoulderOffsetPx: number;
  cheekFlush: number;
}

export type InterpolationEasing =
  | 'linear'
  | 'easeInOutCubic'
  | 'bounce'
  | 'elastic';

export interface SpeciesInterpolationOverride {
  durationMs: number;          // 200 - 1200
  easing: InterpolationEasing;
  morphScale?: number;         // 0.5 - 1.8 multiplier for species morph targets
}

export interface SpeciesMorphState {
  earPerk: number;        // degrees (-14 perked to +28 drooped/pinned)
  tailFreq: number;       // oscillation Hz multiplier
  tailAmp: number;        // wag amplitude degrees
  tailDroop: number;      // baseline tail angle degrees
  bodySquashBoost: number;// extra elastic squash/stretch factor (-0.12 to +0.16)
  throatPulse: number;    // 0 - 1 amphibian vocal sac swell
  antennaeGlow: number;   // 0 - 1 alien/orb tip & slit glow intensity
  hoverBoost: number;     // px extra levitation offset
}

export interface InterpolatedRigState extends EmotionPose, SpeciesMorphState {
  eyeOffsetY: number;       // px vertical shift of eyes on head
  mouthWidthScale: number;  // multiplier on mouth width
}

export interface EmotionInterpolationConfig {
  durationMs: number;          // 200 - 1200 (default 400)
  easing: InterpolationEasing; // default 'easeInOutCubic'
  morphScale: number;          // default 1.0
}

export interface EmotionInterpolationSnapshot {
  fromEmotion: EmotionId;
  targetEmotion: EmotionId;
  current: InterpolatedRigState;
  rawProgress: number;     // 0 - 1 linear time progress
  easedProgress: number;   // eased curve value (may overshoot on bounce/elastic)
  durationMs: number;
  easing: InterpolationEasing;
  morphScale: number;
  isTransitioning: boolean;
  transitionCount: number;
  interruptedCount: number;
  startedAtMs: number;
  updatedAtMs: number;
}

export type BehaviorChannel =
  | 'breath'
  | 'blink'
  | 'posture'
  | 'head'
  | 'ears'
  | 'tail'
  | 'limbs'
  | 'snout'
  | 'throat'
  | 'tongue'
  | 'antenna'
  | 'orbit'
  | 'surface'
  | 'tick';

export type BehaviorCurve = 'sine' | 'pulse' | 'doublePulse' | 'flick' | 'snap';

export interface BehaviorAdditiveOffsets {
  torsoY: number;          // px vertical shift
  torsoRot: number;        // deg tilt/sway
  torsoScaleX: number;     // additive scale factor
  torsoScaleY: number;     // additive scale factor
  headRot: number;         // deg head tilt/wobble
  headY: number;           // px vertical shift
  headX: number;           // px horizontal shift
  earLRot: number;         // deg left ear/antenna rotation
  earRRot: number;         // deg right ear/antenna rotation
  tailRot: number;         // deg tail wag/flick
  limbLRot: number;        // deg left limb adjustment
  limbRRot: number;        // deg right limb adjustment
  limbLY: number;          // px left limb vertical shift
  limbRY: number;          // px right limb vertical shift
  snoutX: number;          // px nose/snout twitch X
  snoutY: number;          // px nose/snout twitch Y
  blinkAdd: number;        // 0 - 1 additive blink amount
  throatSwell: number;     // 0 - 1 frog throat vocal sac swell
  tongueFlick: number;     // 0 - 1 frog darting tongue extension
  antennaBob: number;      // deg/px antenna oscillation
  antennaBallSpin: number; // deg continuous orbital spin on antenna balls
  prismRot: number;        // deg subtle facet shimmer/rotation
  orbPulse: number;        // -0.2 - +0.25 orb expansion/contraction
  coreShimmer: number;     // 0 - 1 core/iris shimmer intensity
  sporeRelease: number;    // 0 - 1 drifting moss spores progress
  bubblePop: number;       // 0 - 1 slime bubble grow/pop progress
  oozeWave: number;        // -1 - +1 slime surface undulation
  sneezeJolt: number;      // 0 - 1 sudden sneeze bounce impulse
  hoverLift: number;       // px bouncy hover offset
  colorCycle: number;      // 0 - 1 hue/color cycle intensity (Prism Alien)
  tailPuff: number;        // 0 - 1 fluffy tail puff expansion (Bandit Raccoon)
  reactionGlow: number;    // 0 - 1 bright aura burst (Aether Orb / harmonic pulse)
}

export interface BehaviorActionDef {
  id: string;
  label: string;
  channel: BehaviorChannel;
  description: string;
  durationMs: number;
  minIntervalMs: number;
  maxIntervalMs: number;
  repeatRange: [number, number];
  intensity: number; // 0.1 - 1.0 default action amplitude
  curve: BehaviorCurve;
  isTick?: boolean;
  offsets: Partial<BehaviorAdditiveOffsets>;
}

export interface BehaviorProfile {
  id: string;
  name: string;
  speciesId: string;
  presetId?: string;
  summary: string;
  seed: number;
  sequence: BehaviorActionDef[];
  ticks: BehaviorActionDef[];
  tickWindowMs: [number, number];
}

export interface BehaviorActiveAction {
  id: string;
  label: string;
  channel: BehaviorChannel;
  isTick: boolean;
  progress: number;   // 0 - 1
  value: number;      // eased curve sample
  repeatIndex: number;
  repeatTotal: number;
}

export interface BehaviorLogEntry {
  id: number;
  atMs: number;
  actionId: string;
  label: string;
  channel: BehaviorChannel;
  isTick: boolean;
  repeats: number;
}

export interface BehaviorSnapshot {
  profileId: string;
  profileName: string;
  speciesId: string;
  offsets: BehaviorAdditiveOffsets;
  activeActions: BehaviorActiveAction[];
  recentEvents: BehaviorLogEntry[];
  intensity: number; // 0 - 100
  paused: boolean;
  cycleIndex: number;
  nextSequenceInMs: number;
  nextTickInMs: number;
}

export type ParticleDensityLevel = 'low' | 'medium' | 'high' | 'extreme';

export interface EnvironmentDnaCodes {
  biome: string;       // 2 letters (e.g., DF, FW, CV, SV)
  temperature: string; // 2 letters (e.g., CO, MI, UN, CZ)
  lighting: string;    // 3 letters (e.g., BFL, HNR, OVC, STG)
  ambience: string;    // 3 letters (e.g., SWB, DHM, WTC, DRP)
  cycle: string;       // 3 chars   (e.g., FXD, S60, D24, FLK)
  particle: string;    // 3 letters (e.g., SFL, DST, EMB, ARC)
  density: string;     // 1 letter  (L, M, D, X)
  terrain: string;     // 4 letters (e.g., GMSO, DMUD, LCHR)
  verticality: string; // 1 letter  (F, S, C, T, V)
  presence: string;    // 3 letters (e.g., LPR, LQR, SWA, STG)
}

export interface HabitatLightingConfig {
  enabled: boolean;
  intensity: number; // 0 - 100
  rimLight: boolean;
  groundBounce: boolean;
  postFx: boolean;
}

export interface EnvironmentLayer {
  habitat: {
    type: string;
    description: string;
    temperature: string;
    lighting: {
      primary: string;
      secondary: string;
      time_of_day_fixed: boolean;
    };
    terrain: string;
    verticality: string;
  };
  ambience: {
    base_layer: string;
    intermittent: string[];
    user_presence_effect: string;
  };
  particles: {
    type: string;
    density: ParticleDensityLevel;
    behavior: string;
  };
  interaction: {
    user_impact: string;
    reactive_elements: string[];
  };
  habitat_dna: string;
  lighting_fx?: HabitatLightingConfig;
}

export type PropSlotId = 'head' | 'face' | 'neck' | 'back' | 'hand' | 'aura';

export interface EquippedPropsState {
  slots: Partial<Record<PropSlotId, string>>;
  tintColor: string;
  scale: number;
  springLag: boolean;
}

export interface GazeReactiveConfig {
  enabled: boolean;
  cursorTracking: boolean;
  trackingStrength: number; // 0 - 100
  saccadesEnabled: boolean;
  saccadeRate: number;      // 0 - 100
  headFollow: number;       // 0 - 100
  blinkOnSaccade: boolean;
  micReactivity: boolean;
  micSensitivity: number;   // 10 - 100
  clapStartle: boolean;
}

export interface GazeSnapshot {
  gazeX: number;
  gazeY: number;
  headLeadX: number;
  headLeadY: number;
  mode: 'cursor' | 'saccade' | 'idle' | 'off';
  pupilDilation: number;
  audioLevel: number;
  audioPeak: boolean;
  saccadeCount: number;
  blinkTriggered: boolean;
}

export type AffinityTier = 'guarded' | 'shy' | 'neutral' | 'warm' | 'bonded';

export interface AffinityState {
  enabled: boolean;
  score: number;            // 0 - 100
  moodValence: number;      // -1 to +1
  moodArousal: number;      // 0 to 1
  interactionCount: number;
  lastUpdatedAt: string;
  autoBaselineDecay: boolean;
}

export interface MoodBaselineOffsets {
  smileBias: number;
  browBiasY: number;
  cheekBonus: number;
  pupilBonus: number;
  headTiltBias: number;
  baselineEmotion: CoreEmotionState;
  tier: AffinityTier;
  tierLabel: string;
  tierColor: string;
  description: string;
}

export interface DirectorCue {
  id: string;
  label: string;
  durationMs: number; // 400 - 15000
  emotion: EmotionId;
  gesture: GestureId;
  line: string;
  joltPhysics?: boolean;
  audioBurst?: boolean;
}

export interface DirectorScene {
  id: string;
  name: string;
  description: string;
  loop: boolean;
  cues: DirectorCue[];
}

export interface DirectorSnapshot {
  playing: boolean;
  sceneId: string;
  sceneName: string;
  loop: boolean;
  activeCueIndex: number;
  activeCueId: string;
  activeCueLabel: string;
  cueProgress: number; // 0 - 1
  elapsedMs: number;
  totalDurationMs: number;
  loopCount: number;
  finished: boolean;
}

