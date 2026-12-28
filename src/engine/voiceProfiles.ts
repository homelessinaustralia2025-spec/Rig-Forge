export type VoiceTone = 'croaky' | 'raspy' | 'harmonic' | 'gurgling' | 'neutral';

export type VoiceCadence =
  | 'rapid'
  | 'clipped'
  | 'deliberate'
  | 'rhythmic'
  | 'elongated';

export interface VoiceProfile {
  id: string;
  name: string;
  speciesId: string;
  presetId?: string;
  pitch: number;       // 0.0 - 2.0 (Web Speech API compatible)
  speed: number;       // 0.5 - 2.0 (Web Speech API rate)
  tone: VoiceTone;
  cadence: VoiceCadence;
  breathiness: number; // 0.0 - 1.0
  description: string;
  sampleLine: string;
  /** Optional DSP / articulation hints used by speechEngine & mouth morphs */
  pauseScale?: number;     // 0.5 - 2.0 multiplier on pauses between phrases
  gulpIntervalMs?: number; // rhythmic amphibian gulp cycle while speaking
  pitchWobble?: number;    // 0.0 - 0.5 dynamic pitch shift per chunk
  reverbHint?: number;     // 0.0 - 1.0 visual/timing spatial tail hint
}

export interface MouthCadenceMorph {
  rxScale: number;         // horizontal width multiplier
  ryScale: number;         // vertical openness multiplier
  jawJitter: number;       // px vertical micro-oscillation
  cornerSharpness: number; // 0 = round, 1 = crisp rectangular/angular
  gulpSwell: number;       // 0 - 1 extra throat/mouth swell
  undulation: number;      // -1 - 1 wet wave modulation for gurgling tones
  overtoneGlow: number;    // 0 - 1 harmonic glow halo around mouth
  breathPuff: number;      // 0 - 1 soft breathy vapor arc opacity
  shapeKind: 'ellipse' | 'staccatoRect' | 'diamond' | 'gulpArc' | 'wetWave';
}

export const VOICE_TONE_OPTIONS: Array<{ id: VoiceTone; label: string; note: string }> = [
  { id: 'neutral', label: 'Neutral', note: 'Clear baseline reference' },
  { id: 'croaky', label: 'Croaky', note: 'Resonant amphibian throat grain' },
  { id: 'raspy', label: 'Raspy', note: 'Dry chittery low-mid grit' },
  { id: 'harmonic', label: 'Harmonic', note: 'Layered overtones & ring' },
  { id: 'gurgling', label: 'Gurgling', note: 'Wet bubbling low articulation' },
];

export const VOICE_CADENCE_OPTIONS: Array<{ id: VoiceCadence; label: string; note: string }> = [
  { id: 'rapid', label: 'Rapid', note: 'Fast-fire energetic bursts' },
  { id: 'clipped', label: 'Clipped', note: 'Short crisp mechanical syllables' },
  { id: 'deliberate', label: 'Deliberate', note: 'Spaced, intentional phrasing' },
  { id: 'rhythmic', label: 'Rhythmic', note: 'Pulsed beats and gulps' },
  { id: 'elongated', label: 'Elongated', note: 'Stretched vowels and slow drift' },
];

export const SPECIES_VOICE_PROFILES: Record<string, VoiceProfile> = {
  humanoid: {
    id: 'voice-humanoid',
    name: 'Baseline Reference',
    speciesId: 'humanoid',
    pitch: 1.0,
    speed: 1.0,
    tone: 'neutral',
    cadence: 'deliberate',
    breathiness: 0.14,
    description: 'Balanced mid-range baseline voice for clear, neutral conversational delivery.',
    sampleLine: 'Hello. All rigging and voice channels are calibrated at baseline reference.',
    pauseScale: 1.0,
    pitchWobble: 0.04,
    reverbHint: 0.0,
  },
  frog: {
    id: 'voice-frog',
    name: 'Pond Frog Croak',
    speciesId: 'frog',
    pitch: 1.08,
    speed: 1.32,
    tone: 'croaky',
    cadence: 'rhythmic',
    breathiness: 0.22,
    description: 'Mid-pitch, slightly croaky voice with rhythmic throat gulps and rapid quacking cadence.',
    sampleLine: 'Rib-bit! The pond looks bright today, gulp, ready to hop right into the plan!',
    pauseScale: 0.85,
    gulpIntervalMs: 640,
    pitchWobble: 0.14,
    reverbHint: 0.08,
  },
  raccoon: {
    id: 'voice-raccoon',
    name: 'Bandit Raccoon Chatter',
    speciesId: 'raccoon',
    pitch: 0.86,
    speed: 1.28,
    tone: 'raspy',
    cadence: 'clipped',
    breathiness: 0.62,
    description: 'Raspy low-mid voice with quick clipped syllables, chittery undertone, and breathy edge.',
    sampleLine: 'Quick! Check that latch. Shiny gear right here, chitter-chitter, grab it fast.',
    pauseScale: 0.72,
    pitchWobble: 0.16,
    reverbHint: 0.05,
  },
  triangleAlien: {
    id: 'voice-triangleAlien',
    name: 'Prism Alien Signal',
    speciesId: 'triangleAlien',
    pitch: 1.24,
    speed: 0.9,
    tone: 'harmonic',
    cadence: 'deliberate',
    breathiness: 0.24,
    description: 'Shifting pitch with harmonic overtones, deliberate spacing, and a subtle reverb tail.',
    sampleLine: 'Greetings, observer. Three angles align. Signal harmonic at steady phase.',
    pauseScale: 1.48,
    pitchWobble: 0.34,
    reverbHint: 0.45,
  },
  abstractOrb: {
    id: 'voice-abstractOrb',
    name: 'Aether Orb Hum',
    speciesId: 'abstractOrb',
    pitch: 1.15,
    speed: 0.72,
    tone: 'harmonic',
    cadence: 'elongated',
    breathiness: 0.82,
    description: 'Tonal humming base with elongated vowels, rising intonation, and whisper-soft delivery.',
    sampleLine: 'Hoooom... drifting softly into focus... can you feel the gentle echo rising?',
    pauseScale: 1.38,
    pitchWobble: 0.2,
    reverbHint: 0.62,
  },
  blobSprite: {
    id: 'voice-blobSprite',
    name: 'Moss Slime Gurgle',
    speciesId: 'blobSprite',
    pitch: 0.56,
    speed: 0.62,
    tone: 'gurgling',
    cadence: 'elongated',
    breathiness: 0.44,
    description: 'Low gurgling voice with slow wet articulation, mid-word pauses, and deep resonance.',
    sampleLine: 'Bloop... hel... looo friend... moss... is warm... and bubbling slow... ly.',
    pauseScale: 1.65,
    pitchWobble: 0.12,
    reverbHint: 0.28,
  },
  cat: {
    id: 'voice-cat',
    name: 'Feline Purr',
    speciesId: 'cat',
    pitch: 1.22,
    speed: 1.02,
    tone: 'neutral',
    cadence: 'rhythmic',
    breathiness: 0.34,
    description: 'Soft silky purr-tinged voice with poised pacing and gentle rising inflections.',
    sampleLine: 'Mrrp. Hello there, darling. That sunbeam looks very tempting right now.',
    pauseScale: 1.12,
    pitchWobble: 0.14,
    reverbHint: 0.12,
  },
  platypus: {
    id: 'voice-platypus',
    name: 'Billabong Murmur',
    speciesId: 'platypus',
    pitch: 0.88,
    speed: 0.94,
    tone: 'gurgling',
    cadence: 'deliberate',
    breathiness: 0.36,
    description: 'Warm mellow river murmur with soft bubbly undertone and relaxed cadence.',
    sampleLine: 'Splosh. Good evening from the billabong. Ready for a calm paddle?',
    pauseScale: 1.24,
    pitchWobble: 0.1,
    reverbHint: 0.18,
  },
  bird: {
    id: 'voice-bird',
    name: 'Parrot Chirp',
    speciesId: 'bird',
    pitch: 1.54,
    speed: 1.24,
    tone: 'harmonic',
    cadence: 'rapid',
    breathiness: 0.14,
    description: 'Bright lyrical parrot trill with quick curious repeats and crisp upward chirps.',
    sampleLine: 'Squawk! Pretty bird! Tilt the head and say that again, quick-quick!',
    pauseScale: 0.78,
    pitchWobble: 0.28,
    reverbHint: 0.1,
  },
  ibis: {
    id: 'voice-ibis',
    name: 'Bin Chicken Honk',
    speciesId: 'ibis',
    pitch: 0.94,
    speed: 1.18,
    tone: 'raspy',
    cadence: 'clipped',
    breathiness: 0.28,
    description: 'Cheeky raspy urban honk with dry clipped comedic timing.',
    sampleLine: 'Honk. Excuse me mate, are you finishing those hot chips?',
    pauseScale: 0.82,
    pitchWobble: 0.2,
    reverbHint: 0.08,
  },
  jellyfish: {
    id: 'voice-jellyfish',
    name: 'Pelagic Shimmer',
    speciesId: 'jellyfish',
    pitch: 1.32,
    speed: 0.7,
    tone: 'gurgling',
    cadence: 'elongated',
    breathiness: 0.76,
    description: 'Airy underwater chime-murmur with slow weightless vowels and soft tidal reverb.',
    sampleLine: 'Oooo... drifting through cool blue tides... follow the softest glow.',
    pauseScale: 1.56,
    pitchWobble: 0.18,
    reverbHint: 0.68,
  },
  moth: {
    id: 'voice-moth',
    name: 'Lunar Whisper',
    speciesId: 'moth',
    pitch: 1.28,
    speed: 1.06,
    tone: 'neutral',
    cadence: 'rhythmic',
    breathiness: 0.54,
    description: 'Gentle papery whisper fluttering softly toward warm lantern light.',
    sampleLine: 'Oh! That lamp looks so cozy... can I flutter a little closer?',
    pauseScale: 1.08,
    pitchWobble: 0.16,
    reverbHint: 0.22,
  },
  bat: {
    id: 'voice-bat',
    name: 'Sonar Squeak',
    speciesId: 'bat',
    pitch: 1.58,
    speed: 1.34,
    tone: 'raspy',
    cadence: 'rapid',
    breathiness: 0.3,
    description: 'Quick nocturnal chirps with snappy echolocation pings and bright inflection.',
    sampleLine: 'Ping! Heard you from the rafters! Cozy night for a wing wrap.',
    pauseScale: 0.72,
    pitchWobble: 0.26,
    reverbHint: 0.34,
  },
  centaur: {
    id: 'voice-centaur',
    name: 'Ranger Stride',
    speciesId: 'centaur',
    pitch: 0.9,
    speed: 0.96,
    tone: 'neutral',
    cadence: 'deliberate',
    breathiness: 0.16,
    description: 'Warm grounded tenor with steady equestrian rhythm and open-field clarity.',
    sampleLine: 'Steady now. The trail ahead is clear whenever you are ready to ride.',
    pauseScale: 1.12,
    pitchWobble: 0.08,
    reverbHint: 0.14,
  },
  unicorn: {
    id: 'voice-unicorn',
    name: 'Starlight Chime',
    speciesId: 'unicorn',
    pitch: 1.38,
    speed: 0.88,
    tone: 'harmonic',
    cadence: 'elongated',
    breathiness: 0.42,
    description: 'Luminous harmonic overtone voice with graceful soaring vowel tails.',
    sampleLine: 'Listen... starlight bends gently when we speak with kindness.',
    pauseScale: 1.32,
    pitchWobble: 0.22,
    reverbHint: 0.56,
  },
  vampire: {
    id: 'voice-vampire',
    name: 'Velvet Nocturne',
    speciesId: 'vampire',
    pitch: 0.72,
    speed: 0.84,
    tone: 'croaky',
    cadence: 'deliberate',
    breathiness: 0.48,
    description: 'Low velvety aristocratic cadence with dramatic pauses and shadowed warmth.',
    sampleLine: 'Good evening. The shadows are wonderfully calm tonight, are they not?',
    pauseScale: 1.44,
    pitchWobble: 0.1,
    reverbHint: 0.48,
  },
  robot: {
    id: 'voice-robot',
    name: 'Servo Telemetry',
    speciesId: 'robot',
    pitch: 1.04,
    speed: 1.08,
    tone: 'harmonic',
    cadence: 'clipped',
    breathiness: 0.04,
    description: 'Crisp quantized mechanical voice with clean clipped bursts and subtle synth ring.',
    sampleLine: 'Hiss. Actuators nominal. Optical sensors locked. Ready to assist.',
    pauseScale: 1.18,
    pitchWobble: 0.06,
    reverbHint: 0.18,
  },
  dragon: {
    id: 'voice-dragon',
    name: 'Ember Rumble',
    speciesId: 'dragon',
    pitch: 0.7,
    speed: 0.88,
    tone: 'croaky',
    cadence: 'deliberate',
    breathiness: 0.36,
    description: 'Deep warm chest resonance with crackling ember breath and commanding cadence.',
    sampleLine: 'Hmph. The hearth burns bright tonight. Tell me what treasure we are forging.',
    pauseScale: 1.38,
    pitchWobble: 0.12,
    reverbHint: 0.52,
  },
  kitsune: {
    id: 'voice-kitsune',
    name: 'Foxfire Chime',
    speciesId: 'kitsune',
    pitch: 1.24,
    speed: 1.06,
    tone: 'harmonic',
    cadence: 'rhythmic',
    breathiness: 0.38,
    description: 'Silky mischievous shrine-fox voice with playful rising melody and bright bell tails.',
    sampleLine: 'Kon-kon! Follow the lanterns closely, clever friend — three tails never lie.',
    pauseScale: 1.08,
    pitchWobble: 0.22,
    reverbHint: 0.32,
  },
  phoenix: {
    id: 'voice-phoenix',
    name: 'Solar Aria',
    speciesId: 'phoenix',
    pitch: 1.28,
    speed: 0.94,
    tone: 'harmonic',
    cadence: 'elongated',
    breathiness: 0.32,
    description: 'Soaring radiant overtone voice ringing clearly like dawn embers.',
    sampleLine: 'Rise softly into the warm light... every spark begins again brighter.',
    pauseScale: 1.34,
    pitchWobble: 0.24,
    reverbHint: 0.58,
  },
  owl: {
    id: 'voice-owl',
    name: 'Hollow Hoot',
    speciesId: 'owl',
    pitch: 0.82,
    speed: 0.84,
    tone: 'neutral',
    cadence: 'deliberate',
    breathiness: 0.44,
    description: 'Calm warm nocturnal baritone with thoughtful pauses and soft feathered edges.',
    sampleLine: 'Hoo-hoo... quite wise to double-check the branches before taking flight.',
    pauseScale: 1.48,
    pitchWobble: 0.1,
    reverbHint: 0.3,
  },
  octopus: {
    id: 'voice-octopus',
    name: 'Reef Bubble Pop',
    speciesId: 'octopus',
    pitch: 1.18,
    speed: 1.08,
    tone: 'gurgling',
    cadence: 'rhythmic',
    breathiness: 0.46,
    description: 'Cheerful bubbly tidepool voice with lively springy phrasing and soft suction pops.',
    sampleLine: 'Bloop-pop! Eight arms ready to juggle sketches, gears, and tidepool treasures!',
    pauseScale: 0.92,
    gulpIntervalMs: 580,
    pitchWobble: 0.2,
    reverbHint: 0.26,
  },
};

export const CHARACTER_VOICE_OVERRIDES: Record<string, VoiceProfile> = {
  'pip-frog': {
    id: 'voice-pip-frog',
    name: 'Pip Rapid Croak',
    speciesId: 'frog',
    presetId: 'pip-frog',
    pitch: 1.48,
    speed: 1.62,
    tone: 'croaky',
    cadence: 'rapid',
    breathiness: 0.18,
    description: 'Bright energetic frog croak with snappy, rapid-fire delivery.',
    sampleLine: 'Hey-hey-hey! Pip reporting in! Ribbit! Want to bounce around and test cool animations right now?',
    pauseScale: 0.6,
    gulpIntervalMs: 480,
    pitchWobble: 0.22,
    reverbHint: 0.06,
  },
  'vex-triangle': {
    id: 'voice-vex-triangle',
    name: 'Vex-3 Telemetry',
    speciesId: 'triangleAlien',
    presetId: 'vex-triangle',
    pitch: 1.34,
    speed: 1.08,
    tone: 'harmonic',
    cadence: 'clipped',
    breathiness: 0.08,
    description: 'Clipped precise alien tones punctuated by crisp mechanical pauses.',
    sampleLine: 'Unit Vex-Three online. Vector locked. Awaiting input. Confirm.',
    pauseScale: 1.4,
    pitchWobble: 0.26,
    reverbHint: 0.36,
  },
  'bandit-raccoon': {
    id: 'voice-bandit-raccoon',
    name: 'Bandit Street Chatter',
    speciesId: 'raccoon',
    presetId: 'bandit-raccoon',
    pitch: 0.8,
    speed: 1.4,
    tone: 'raspy',
    cadence: 'rapid',
    breathiness: 0.68,
    description: 'Raspy streetwise raccoon chatter with breathy, punchy delivery.',
    sampleLine: 'Psst! Look alive! Keep it snappy, keep it clever, and leave zero crumbs behind!',
    pauseScale: 0.66,
    pitchWobble: 0.18,
    reverbHint: 0.04,
  },
  'caeley-cat': {
    id: 'voice-caeley-cat',
    name: 'Caeley Soft Purr',
    speciesId: 'cat',
    presetId: 'caeley-cat',
    pitch: 1.26,
    speed: 1.0,
    tone: 'neutral',
    cadence: 'rhythmic',
    breathiness: 0.36,
    description: 'Warm affectionate Caeley voice with soft breathy phrasing and playful poise.',
    sampleLine: 'Purr... hey you. Ready to curl up and make something lovely today?',
    pauseScale: 1.15,
    pitchWobble: 0.15,
    reverbHint: 0.14,
  },
  'sora-moth': {
    id: 'voice-sora-moth',
    name: 'Sora Luna Flutter',
    speciesId: 'moth',
    presetId: 'sora-moth',
    pitch: 1.24,
    speed: 1.04,
    tone: 'harmonic',
    cadence: 'rhythmic',
    breathiness: 0.58,
    description: 'Airy twilight Sora moth voice tuned to gentle fluttering phrasing.',
    sampleLine: 'Flutter-flutter... I followed the soft glow right back to you!',
    pauseScale: 1.1,
    pitchWobble: 0.18,
    reverbHint: 0.28,
  },
};

export function clampVoiceProfile(profile: VoiceProfile): VoiceProfile {
  return {
    ...profile,
    pitch: Math.max(0, Math.min(2, Number(profile.pitch.toFixed(2)))),
    speed: Math.max(0.5, Math.min(2, Number(profile.speed.toFixed(2)))),
    breathiness: Math.max(0, Math.min(1, Number(profile.breathiness.toFixed(2)))),
  };
}

/**
 * Resolves the active VoiceProfile for a species + optional character preset ID,
 * merging any manual user overrides cleanly within valid bounds.
 */
export function resolveVoiceProfile(
  speciesId: string,
  presetId?: string,
  override?: Partial<VoiceProfile>
): VoiceProfile {
  const base =
    (presetId && CHARACTER_VOICE_OVERRIDES[presetId]) ||
    SPECIES_VOICE_PROFILES[speciesId] ||
    SPECIES_VOICE_PROFILES.humanoid;

  if (!override) return clampVoiceProfile(base);

  return clampVoiceProfile({
    ...base,
    ...override,
    pitch: typeof override.pitch === 'number' ? override.pitch : base.pitch,
    speed: typeof override.speed === 'number' ? override.speed : base.speed,
    breathiness:
      typeof override.breathiness === 'number' ? override.breathiness : base.breathiness,
    tone: override.tone ?? base.tone,
    cadence: override.cadence ?? base.cadence,
  });
}

export function listAllVoiceProfiles(): VoiceProfile[] {
  return [
    ...Object.values(SPECIES_VOICE_PROFILES),
    ...Object.values(CHARACTER_VOICE_OVERRIDES),
  ];
}

/**
 * Pure helper computing SVG mouth-shape morph targets keyed to voice cadence & tone.
 * Allows species creatures' mouths to visually match rapid, clipped, deliberate,
 * rhythmic, and elongated speech patterns in real time.
 */
export function getCadenceMouthMorph(
  voice: Pick<VoiceProfile, 'cadence' | 'tone' | 'breathiness' | 'gulpIntervalMs'>,
  mouthOpen: number,
  timeMs: number,
  isSpeaking: boolean
): MouthCadenceMorph {
  const t = timeMs / 1000;
  const active = isSpeaking || mouthOpen > 0.08;
  const openAmt = Math.max(0, Math.min(1, mouthOpen));

  let rxScale = 1.0;
  let ryScale = 1.0;
  let jawJitter = 0;
  let cornerSharpness = 0;
  let gulpSwell = 0;
  let undulation = 0;
  let overtoneGlow = voice.tone === 'harmonic' ? (active ? 0.85 : 0.35) : 0;
  let breathPuff = active ? voice.breathiness * (0.4 + openAmt * 0.6) : 0;
  let shapeKind: MouthCadenceMorph['shapeKind'] = 'ellipse';

  switch (voice.cadence) {
    case 'rapid':
      rxScale = 0.88 + (active ? Math.abs(Math.sin(t * 22)) * 0.24 : 0);
      ryScale = 0.78 + (active ? Math.abs(Math.cos(t * 26)) * 0.42 : 0);
      jawJitter = active ? Math.sin(t * 28) * 2.4 * openAmt : 0;
      shapeKind = 'ellipse';
      break;
    case 'clipped':
      rxScale = 0.82 + (active ? 0.12 : 0);
      ryScale = active ? (Math.sin(t * 18) > 0.05 ? 1.05 : 0.22) : 0.85;
      cornerSharpness = 0.92;
      shapeKind = 'staccatoRect';
      break;
    case 'deliberate':
      rxScale = 1.06;
      ryScale = 0.95 + (active ? Math.sin(t * 6.5) * 0.12 : 0);
      cornerSharpness = voice.tone === 'harmonic' ? 0.65 : 0.1;
      shapeKind = voice.tone === 'harmonic' ? 'diamond' : 'ellipse';
      break;
    case 'rhythmic': {
      const gulpHz = 1000 / Math.max(300, voice.gulpIntervalMs ?? 640);
      const gulpWave = Math.max(0, Math.sin(t * Math.PI * 2 * gulpHz));
      rxScale = 1.08 + (active ? gulpWave * 0.26 : 0);
      ryScale = 0.88 + (active ? gulpWave * 0.44 : 0);
      gulpSwell = active ? gulpWave * 0.95 : 0;
      shapeKind = 'gulpArc';
      break;
    }
    case 'elongated':
      rxScale = 0.84 + (active ? Math.sin(t * 3.8) * 0.08 : 0);
      ryScale = 1.24 + (active ? Math.sin(t * 4.2) * 0.22 : 0);
      undulation = voice.tone === 'gurgling' ? Math.sin(t * 9.5) : Math.sin(t * 3.2) * 0.2;
      shapeKind = voice.tone === 'gurgling' ? 'wetWave' : 'ellipse';
      break;
  }

  if (voice.tone === 'gurgling' && active) {
    undulation = Math.sin(t * 11.5);
    shapeKind = 'wetWave';
    ryScale = Math.max(ryScale, 1.08);
  }
  if (voice.tone === 'croaky' && active) {
    gulpSwell = Math.max(gulpSwell, Math.abs(Math.sin(t * 12)) * 0.72);
  }
  if (voice.tone === 'raspy' && active) {
    jawJitter += Math.sin(t * 36) * 1.4;
  }

  return {
    rxScale,
    ryScale,
    jawJitter,
    cornerSharpness,
    gulpSwell,
    undulation,
    overtoneGlow,
    breathPuff,
    shapeKind,
  };
}
