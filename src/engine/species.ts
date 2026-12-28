import type {
  ArtStyle,
  AvatarPalette,
  AvatarProfile,
  SpeciesBodyPlan,
  SpeciesDefinition,
  SpeciesEarType,
  SpeciesEyeLayout,
  SpeciesInterpolationOverride,
  SpeciesLimbPlan,
  SpeciesMouthStyle,
  SpeciesSilhouette,
  SpeciesSnoutType,
  SpeciesTailType,
} from './types';

export const BODY_PLAN_OPTIONS: Array<{ id: SpeciesBodyPlan; label: string; hint: string }> = [
  { id: 'humanoid', label: 'Humanoid', hint: 'Classic upright torso & head rig' },
  { id: 'amphibian', label: 'Amphibian', hint: 'Squat elastic body & throat pulse' },
  { id: 'quadruped', label: 'Critter', hint: 'Eared head, muzzle & wagging tail' },
  { id: 'avian', label: 'Avian', hint: 'Winged bird rig with beak & head tilts' },
  { id: 'geometric', label: 'Geometric', hint: 'Sharp polygons & hovering balance' },
  { id: 'floating', label: 'Floating', hint: 'Levitating core with orbiting limbs' },
  { id: 'amorphous', label: 'Amorphous', hint: 'Soft squash-and-stretch silhouette' },
];

export const SILHOUETTE_OPTIONS: Array<{ id: SpeciesSilhouette; label: string }> = [
  { id: 'humanoid', label: 'Humanoid' },
  { id: 'frog', label: 'Frog' },
  { id: 'raccoon', label: 'Raccoon' },
  { id: 'cat', label: 'Cat' },
  { id: 'platypus', label: 'Platypus' },
  { id: 'bird', label: 'Bird (Parrot)' },
  { id: 'ibis', label: 'Ibis' },
  { id: 'jellyfish', label: 'Jellyfish' },
  { id: 'moth', label: 'Moth' },
  { id: 'bat', label: 'Bat' },
  { id: 'centaur', label: 'Centaur' },
  { id: 'unicorn', label: 'Unicorn' },
  { id: 'vampire', label: 'Vampire' },
  { id: 'robot', label: 'Robot' },
  { id: 'dragon', label: 'Dragon' },
  { id: 'kitsune', label: 'Kitsune (Fox)' },
  { id: 'phoenix', label: 'Phoenix' },
  { id: 'owl', label: 'Owl' },
  { id: 'octopus', label: 'Octopus' },
  { id: 'triangle', label: 'Triangle' },
  { id: 'diamond', label: 'Diamond' },
  { id: 'orb', label: 'Orb' },
  { id: 'blob', label: 'Blob' },
  { id: 'crystal', label: 'Crystal' },
];

export const EYE_LAYOUT_OPTIONS: Array<{ id: SpeciesEyeLayout; label: string }> = [
  { id: 'pair', label: 'Pair' },
  { id: 'turret', label: 'Turret (Top)' },
  { id: 'wide', label: 'Wide Set' },
  { id: 'cyclops', label: 'Cyclops' },
  { id: 'triad', label: 'Triad (3)' },
];

export const EAR_TYPE_OPTIONS: Array<{ id: SpeciesEarType; label: string }> = [
  { id: 'none', label: 'None' },
  { id: 'round', label: 'Round' },
  { id: 'pointed', label: 'Pointed' },
  { id: 'tall', label: 'Tall' },
  { id: 'antennae', label: 'Antennae' },
  { id: 'fins', label: 'Fins' },
  { id: 'horns', label: 'Horns' },
  { id: 'crest', label: 'Crest' },
];

export const TAIL_TYPE_OPTIONS: Array<{ id: SpeciesTailType; label: string }> = [
  { id: 'none', label: 'None' },
  { id: 'ringed', label: 'Ringed' },
  { id: 'bushy', label: 'Bushy' },
  { id: 'curled', label: 'Curled' },
  { id: 'paddle', label: 'Paddle' },
  { id: 'fan', label: 'Fan Feathers' },
  { id: 'bustle', label: 'Bustle' },
  { id: 'whip', label: 'Whip' },
  { id: 'stub', label: 'Stub' },
  { id: 'ribbon', label: 'Ribbon' },
];

export const SNOUT_TYPE_OPTIONS: Array<{ id: SpeciesSnoutType; label: string }> = [
  { id: 'none', label: 'None' },
  { id: 'human', label: 'Human' },
  { id: 'muzzle', label: 'Muzzle' },
  { id: 'catMuzzle', label: 'Cat Whiskers' },
  { id: 'bill', label: 'Duck Bill' },
  { id: 'wideFrog', label: 'Wide Frog' },
  { id: 'beak', label: 'Beak' },
  { id: 'parrotBeak', label: 'Hooked Beak' },
  { id: 'ibisBeak', label: 'Curved Beak' },
  { id: 'mask', label: 'Mask Pad' },
];

export const LIMB_PLAN_OPTIONS: Array<{ id: SpeciesLimbPlan; label: string }> = [
  { id: 'arms', label: 'Arms' },
  { id: 'frogLegs', label: 'Frog Legs' },
  { id: 'paws', label: 'Paws' },
  { id: 'wings', label: 'Wings' },
  { id: 'floatingOrbs', label: 'Orbit Orbs' },
  { id: 'tentacles', label: 'Tentacles' },
  { id: 'none', label: 'Limbless' },
];

export const MOUTH_STYLE_OPTIONS: Array<{ id: SpeciesMouthStyle; label: string }> = [
  { id: 'human', label: 'Human' },
  { id: 'wideAmphibian', label: 'Wide Grin' },
  { id: 'snout', label: 'Snout' },
  { id: 'geometric', label: 'Geometric' },
  { id: 'glowSlit', label: 'Glow Slit' },
];

export const BUILTIN_SPECIES: SpeciesDefinition[] = [
  {
    id: 'humanoid',
    name: 'Humanoid',
    tagline: 'Standard upright character rig with hair, clothing, and full arm sleeves.',
    bodyPlan: 'humanoid',
    silhouette: 'humanoid',
    eyeLayout: 'pair',
    earType: 'none',
    tailType: 'none',
    snoutType: 'human',
    limbPlan: 'arms',
    mouthStyle: 'human',
    faceMask: false,
    bellyPatch: false,
    spots: false,
    stripes: false,
    builtIn: true,
    rig: {
      rootY: 318,
      torsoW: 1.0,
      torsoH: 1.0,
      headY: -62,
      headW: 1.0,
      headH: 1.0,
      neckVisible: true,
      eyeY: -8,
      eyeSpacing: 1.0,
      mouthY: 26,
      earScale: 1.0,
      tailScale: 1.0,
      snoutLength: 1.0,
      hoverAmp: 0,
      hoverSpeed: 1.0,
      limbSpread: 1.0,
      limbScale: 1.0,
      squashAmt: 0.01,
    },
    emotionInterpolation: {
      durationMs: 400,
      easing: 'easeInOutCubic',
      morphScale: 1.0,
    },
  },
  {
    id: 'frog',
    name: 'Pond Frog',
    tagline: 'Squat amphibian with bulging turret eyes, wide expressive grin, and springy legs.',
    bodyPlan: 'amphibian',
    silhouette: 'frog',
    eyeLayout: 'turret',
    earType: 'none',
    tailType: 'none',
    snoutType: 'wideFrog',
    limbPlan: 'frogLegs',
    mouthStyle: 'wideAmphibian',
    faceMask: false,
    bellyPatch: true,
    spots: true,
    stripes: false,
    builtIn: true,
    rig: {
      rootY: 298,
      torsoW: 1.12,
      torsoH: 0.9,
      headY: -54,
      headW: 1.24,
      headH: 0.88,
      neckVisible: false,
      eyeY: -36,
      eyeSpacing: 1.22,
      mouthY: 16,
      earScale: 0.9,
      tailScale: 0.8,
      snoutLength: 0.85,
      hoverAmp: 0,
      hoverSpeed: 1.0,
      limbSpread: 1.18,
      limbScale: 1.05,
      squashAmt: 0.06,
    },
    emotionInterpolation: {
      durationMs: 260,
      easing: 'bounce',
      morphScale: 1.25,
    },
    defaultPalette: {
      skin: '#66B56A',
      skinShadow: '#3D8247',
      hair: '#2B5B35',
      hairHighlight: '#9BE091',
      eyes: '#F2B84B',
      primaryCloth: '#4F9956',
      secondaryCloth: '#2E6338',
      accent: '#E8E3A9',
      background: '#16241E',
    },
    defaultProportions: {
      eyeSize: 1.16,
      eyeSpacing: 1.18,
      mouthWidth: 1.22,
      headScale: 1.05,
    },
  },
  {
    id: 'raccoon',
    name: 'Bandit Raccoon',
    tagline: 'Mischievous critter with round ears, dark bandit mask, muzzle, and ringed tail.',
    bodyPlan: 'quadruped',
    silhouette: 'raccoon',
    eyeLayout: 'pair',
    earType: 'round',
    tailType: 'ringed',
    snoutType: 'muzzle',
    limbPlan: 'paws',
    mouthStyle: 'snout',
    faceMask: true,
    bellyPatch: true,
    spots: false,
    stripes: true,
    builtIn: true,
    rig: {
      rootY: 306,
      torsoW: 1.02,
      torsoH: 1.02,
      headY: -76,
      headW: 1.14,
      headH: 0.96,
      neckVisible: false,
      eyeY: -8,
      eyeSpacing: 1.08,
      mouthY: 22,
      earScale: 1.08,
      tailScale: 1.15,
      snoutLength: 1.08,
      hoverAmp: 0,
      hoverSpeed: 1.0,
      limbSpread: 1.0,
      limbScale: 0.96,
      squashAmt: 0.025,
    },
    emotionInterpolation: {
      durationMs: 320,
      easing: 'elastic',
      morphScale: 1.15,
    },
    defaultPalette: {
      skin: '#8F96A3',
      skinShadow: '#58606E',
      hair: '#2A2F3A',
      hairHighlight: '#E3E6EC',
      eyes: '#D9923B',
      primaryCloth: '#6B7382',
      secondaryCloth: '#3F4654',
      accent: '#E07A5F',
      background: '#1B1D24',
    },
    defaultProportions: {
      eyeSize: 1.02,
      eyeSpacing: 1.06,
      mouthWidth: 0.92,
      headScale: 1.04,
    },
  },
  {
    id: 'triangleAlien',
    name: 'Prism Alien',
    tagline: 'Levitating geometric visitor with triad eyes, antennae, and orbiting hand orbs.',
    bodyPlan: 'geometric',
    silhouette: 'triangle',
    eyeLayout: 'triad',
    earType: 'antennae',
    tailType: 'none',
    snoutType: 'none',
    limbPlan: 'floatingOrbs',
    mouthStyle: 'glowSlit',
    faceMask: false,
    bellyPatch: false,
    spots: false,
    stripes: true,
    builtIn: true,
    rig: {
      rootY: 256,
      torsoW: 1.08,
      torsoH: 1.08,
      headY: -22,
      headW: 1.06,
      headH: 1.08,
      neckVisible: false,
      eyeY: -4,
      eyeSpacing: 0.95,
      mouthY: 32,
      earScale: 1.12,
      tailScale: 0.8,
      snoutLength: 0.7,
      hoverAmp: 10,
      hoverSpeed: 1.25,
      limbSpread: 1.18,
      limbScale: 1.0,
      squashAmt: 0.015,
    },
    emotionInterpolation: {
      durationMs: 600,
      easing: 'easeInOutCubic',
      morphScale: 1.1,
    },
    defaultPalette: {
      skin: '#4AD6B8',
      skinShadow: '#1E7F78',
      hair: '#173A4A',
      hairHighlight: '#9CFCE4',
      eyes: '#FFE066',
      primaryCloth: '#2B5B78',
      secondaryCloth: '#1A344D',
      accent: '#FF70A6',
      background: '#121B28',
    },
    defaultProportions: {
      eyeSize: 1.05,
      eyeSpacing: 0.95,
      mouthWidth: 0.95,
      headScale: 1.0,
    },
  },
  {
    id: 'abstractOrb',
    name: 'Aether Orb',
    tagline: 'Minimal floating sphere with cyclops core eye, sleek fins, and trailing ribbon.',
    bodyPlan: 'floating',
    silhouette: 'orb',
    eyeLayout: 'cyclops',
    earType: 'fins',
    tailType: 'ribbon',
    snoutType: 'none',
    limbPlan: 'floatingOrbs',
    mouthStyle: 'geometric',
    faceMask: false,
    bellyPatch: false,
    spots: false,
    stripes: true,
    builtIn: true,
    rig: {
      rootY: 238,
      torsoW: 0.96,
      torsoH: 0.96,
      headY: -10,
      headW: 1.16,
      headH: 1.16,
      neckVisible: false,
      eyeY: -8,
      eyeSpacing: 1.0,
      mouthY: 34,
      earScale: 1.1,
      tailScale: 1.15,
      snoutLength: 0.6,
      hoverAmp: 13,
      hoverSpeed: 1.1,
      limbSpread: 1.25,
      limbScale: 0.92,
      squashAmt: 0.02,
    },
    emotionInterpolation: {
      durationMs: 520,
      easing: 'easeInOutCubic',
      morphScale: 1.0,
    },
    defaultPalette: {
      skin: '#7C9CFF',
      skinShadow: '#3D56B2',
      hair: '#1E2544',
      hairHighlight: '#CED9FF',
      eyes: '#FFBE55',
      primaryCloth: '#4F65C7',
      secondaryCloth: '#29356E',
      accent: '#63E6BE',
      background: '#141726',
    },
    defaultProportions: {
      eyeSize: 1.22,
      eyeSpacing: 1.0,
      mouthWidth: 0.9,
      headScale: 1.0,
    },
  },
  {
    id: 'blobSprite',
    name: 'Moss Slime',
    tagline: 'Bouncy amorphous creature with wide playful eyes, spots, and wiggly tendrils.',
    bodyPlan: 'amorphous',
    silhouette: 'blob',
    eyeLayout: 'wide',
    earType: 'crest',
    tailType: 'stub',
    snoutType: 'none',
    limbPlan: 'tentacles',
    mouthStyle: 'wideAmphibian',
    faceMask: false,
    bellyPatch: true,
    spots: true,
    stripes: false,
    builtIn: true,
    rig: {
      rootY: 298,
      torsoW: 1.18,
      torsoH: 0.94,
      headY: -44,
      headW: 1.18,
      headH: 0.96,
      neckVisible: false,
      eyeY: -8,
      eyeSpacing: 1.15,
      mouthY: 22,
      earScale: 0.95,
      tailScale: 0.9,
      snoutLength: 0.6,
      hoverAmp: 0,
      hoverSpeed: 0.9,
      limbSpread: 1.12,
      limbScale: 1.0,
      squashAmt: 0.085,
    },
    emotionInterpolation: {
      durationMs: 340,
      easing: 'elastic',
      morphScale: 1.35,
    },
    defaultPalette: {
      skin: '#8CE0C3',
      skinShadow: '#3E9B84',
      hair: '#22594E',
      hairHighlight: '#DCFFF2',
      eyes: '#1F2430',
      primaryCloth: '#57C4A1',
      secondaryCloth: '#2F7D6A',
      accent: '#FFE184',
      background: '#142222',
    },
    defaultProportions: {
      eyeSize: 1.08,
      eyeSpacing: 1.12,
      mouthWidth: 1.05,
      headScale: 1.0,
    },
  },
  {
    id: 'cat',
    name: 'Cat (Caeley)',
    tagline: 'Cozy feline companion with pointed ears, whiskers, emerald eyes, and a gracefully curled tail.',
    bodyPlan: 'quadruped',
    silhouette: 'cat',
    eyeLayout: 'pair',
    earType: 'pointed',
    tailType: 'curled',
    snoutType: 'catMuzzle',
    limbPlan: 'paws',
    mouthStyle: 'snout',
    faceMask: false,
    bellyPatch: true,
    spots: false,
    stripes: true,
    builtIn: true,
    rig: {
      rootY: 306,
      torsoW: 0.94,
      torsoH: 1.02,
      headY: -78,
      headW: 1.1,
      headH: 0.96,
      neckVisible: false,
      eyeY: -8,
      eyeSpacing: 1.06,
      mouthY: 22,
      earScale: 1.14,
      tailScale: 1.12,
      snoutLength: 1.0,
      hoverAmp: 0,
      hoverSpeed: 0.9,
      limbSpread: 0.96,
      limbScale: 0.94,
      squashAmt: 0.022,
    },
    emotionInterpolation: {
      durationMs: 360,
      easing: 'easeInOutCubic',
      morphScale: 1.08,
    },
    defaultPalette: {
      skin: '#F2E4D5',
      skinShadow: '#C7A086',
      hair: '#4D3934',
      hairHighlight: '#FFF8F0',
      eyes: '#48B88E',
      primaryCloth: '#6B5A70',
      secondaryCloth: '#4A3D52',
      accent: '#E5857B',
      background: '#1C1821',
    },
    defaultProportions: {
      eyeSize: 1.1,
      eyeSpacing: 1.04,
      mouthWidth: 0.88,
      headScale: 1.04,
    },
  },
  {
    id: 'platypus',
    name: 'Platypus',
    tagline: 'Plump semi-aquatic icon with a smooth duck bill, cross-hatched paddle tail, and webbed feet.',
    bodyPlan: 'amphibian',
    silhouette: 'platypus',
    eyeLayout: 'wide',
    earType: 'none',
    tailType: 'paddle',
    snoutType: 'bill',
    limbPlan: 'paws',
    mouthStyle: 'snout',
    faceMask: false,
    bellyPatch: true,
    spots: false,
    stripes: false,
    builtIn: true,
    rig: {
      rootY: 304,
      torsoW: 1.14,
      torsoH: 0.94,
      headY: -62,
      headW: 1.12,
      headH: 0.88,
      neckVisible: false,
      eyeY: -16,
      eyeSpacing: 1.18,
      mouthY: 20,
      earScale: 0.8,
      tailScale: 1.08,
      snoutLength: 1.14,
      hoverAmp: 0,
      hoverSpeed: 0.95,
      limbSpread: 1.14,
      limbScale: 1.02,
      squashAmt: 0.04,
    },
    emotionInterpolation: {
      durationMs: 380,
      easing: 'bounce',
      morphScale: 1.12,
    },
    defaultPalette: {
      skin: '#7A5A46',
      skinShadow: '#4F382B',
      hair: '#3A434E',
      hairHighlight: '#C9A88F',
      eyes: '#E0A83A',
      primaryCloth: '#5D4538',
      secondaryCloth: '#3B2B22',
      accent: '#6EC2C9',
      background: '#111E22',
    },
    defaultProportions: {
      eyeSize: 0.96,
      eyeSpacing: 1.14,
      mouthWidth: 1.0,
      headScale: 1.02,
    },
  },
  {
    id: 'bird',
    name: 'Parrot',
    tagline: 'Bright tropical parrot with bouncy crest feathers, hooked beak, fan tail, and head-tilt curiosity.',
    bodyPlan: 'avian',
    silhouette: 'bird',
    eyeLayout: 'pair',
    earType: 'crest',
    tailType: 'fan',
    snoutType: 'parrotBeak',
    limbPlan: 'wings',
    mouthStyle: 'snout',
    faceMask: false,
    bellyPatch: true,
    spots: false,
    stripes: false,
    builtIn: true,
    rig: {
      rootY: 300,
      torsoW: 0.96,
      torsoH: 1.02,
      headY: -74,
      headW: 1.04,
      headH: 0.98,
      neckVisible: false,
      eyeY: -10,
      eyeSpacing: 1.08,
      mouthY: 20,
      earScale: 1.18,
      tailScale: 1.1,
      snoutLength: 1.08,
      hoverAmp: 0,
      hoverSpeed: 1.15,
      limbSpread: 1.02,
      limbScale: 1.0,
      squashAmt: 0.032,
    },
    emotionInterpolation: {
      durationMs: 250,
      easing: 'bounce',
      morphScale: 1.18,
    },
    defaultPalette: {
      skin: '#54B86E',
      skinShadow: '#2E7D4A',
      hair: '#223029',
      hairHighlight: '#F2D04E',
      eyes: '#F2B84B',
      primaryCloth: '#3F9C59',
      secondaryCloth: '#26683B',
      accent: '#F07B56',
      background: '#12201A',
    },
    defaultProportions: {
      eyeSize: 1.04,
      eyeSpacing: 1.06,
      mouthWidth: 0.82,
      headScale: 1.04,
    },
  },
  {
    id: 'ibis',
    name: 'Ibis (Bin Chicken)',
    tagline: 'Australia’s finest urban legend with charcoal head, long curved beak, and ruffled bustle feathers.',
    bodyPlan: 'avian',
    silhouette: 'ibis',
    eyeLayout: 'pair',
    earType: 'none',
    tailType: 'bustle',
    snoutType: 'ibisBeak',
    limbPlan: 'wings',
    mouthStyle: 'snout',
    faceMask: false,
    bellyPatch: false,
    spots: false,
    stripes: false,
    builtIn: true,
    rig: {
      rootY: 294,
      torsoW: 1.04,
      torsoH: 0.96,
      headY: -78,
      headW: 0.88,
      headH: 0.88,
      neckVisible: false,
      eyeY: -10,
      eyeSpacing: 1.06,
      mouthY: 22,
      earScale: 0.9,
      tailScale: 1.05,
      snoutLength: 1.16,
      hoverAmp: 0,
      hoverSpeed: 1.0,
      limbSpread: 1.06,
      limbScale: 0.98,
      squashAmt: 0.025,
    },
    emotionInterpolation: {
      durationMs: 280,
      easing: 'elastic',
      morphScale: 1.12,
    },
    defaultPalette: {
      skin: '#24272F',
      skinShadow: '#15181E',
      hair: '#1D2027',
      hairHighlight: '#FFFFFF',
      eyes: '#C98A42',
      primaryCloth: '#ECEAE4',
      secondaryCloth: '#B9B5AC',
      accent: '#D88A8E',
      background: '#161B20',
    },
    defaultProportions: {
      eyeSize: 0.96,
      eyeSpacing: 1.04,
      mouthWidth: 0.82,
      headScale: 1.0,
    },
  },
  {
    id: 'jellyfish',
    name: 'Jellyfish',
    tagline: 'Translucent pelagic drifter with glowing inner mantle, tentacle spring physics, and buoyant floating idle.',
    bodyPlan: 'floating',
    silhouette: 'jellyfish',
    eyeLayout: 'pair',
    earType: 'none',
    tailType: 'ribbon',
    snoutType: 'none',
    limbPlan: 'tentacles',
    mouthStyle: 'glowSlit',
    faceMask: false,
    bellyPatch: false,
    spots: true,
    stripes: false,
    builtIn: true,
    rig: {
      rootY: 214,
      torsoW: 1.08,
      torsoH: 0.92,
      headY: -26,
      headW: 1.26,
      headH: 0.96,
      neckVisible: false,
      eyeY: -6,
      eyeSpacing: 1.08,
      mouthY: 20,
      earScale: 0.9,
      tailScale: 1.2,
      snoutLength: 0.6,
      hoverAmp: 14,
      hoverSpeed: 0.72,
      limbSpread: 1.12,
      limbScale: 1.06,
      squashAmt: 0.08,
    },
    emotionInterpolation: {
      durationMs: 620,
      easing: 'easeInOutCubic',
      morphScale: 1.12,
    },
    defaultPalette: {
      skin: '#7EE8FA',
      skinShadow: '#2B9EB3',
      hair: '#134E6F',
      hairHighlight: '#D8F8FF',
      eyes: '#173A5E',
      primaryCloth: '#48BFE3',
      secondaryCloth: '#1B6B8C',
      accent: '#F6B8FF',
      background: '#0C1B2A',
    },
    defaultProportions: {
      eyeSize: 1.04,
      eyeSpacing: 1.06,
      mouthWidth: 0.86,
      headScale: 1.04,
    },
  },
  {
    id: 'moth',
    name: 'Moth',
    tagline: 'Nocturnal luna moth with wide fluttering wings, feathery antennae, fluffy collar ruff, and light-tracking gaze.',
    bodyPlan: 'avian',
    silhouette: 'moth',
    eyeLayout: 'pair',
    earType: 'antennae',
    tailType: 'none',
    snoutType: 'none',
    limbPlan: 'wings',
    mouthStyle: 'human',
    faceMask: false,
    bellyPatch: true,
    spots: true,
    stripes: false,
    builtIn: true,
    rig: {
      rootY: 252,
      torsoW: 0.96,
      torsoH: 0.98,
      headY: -68,
      headW: 1.04,
      headH: 0.96,
      neckVisible: false,
      eyeY: -8,
      eyeSpacing: 1.08,
      mouthY: 22,
      earScale: 1.18,
      tailScale: 0.9,
      snoutLength: 0.7,
      hoverAmp: 7,
      hoverSpeed: 1.1,
      limbSpread: 1.12,
      limbScale: 1.04,
      squashAmt: 0.032,
    },
    emotionInterpolation: {
      durationMs: 320,
      easing: 'elastic',
      morphScale: 1.18,
    },
    defaultPalette: {
      skin: '#F4EEE1',
      skinShadow: '#CFC7B8',
      hair: '#2B3540',
      hairHighlight: '#FFFDF5',
      eyes: '#1E2430',
      primaryCloth: '#C7D8C5',
      secondaryCloth: '#8EA88E',
      accent: '#E8D49E',
      background: '#141B22',
    },
    defaultProportions: {
      eyeSize: 1.18,
      eyeSpacing: 1.06,
      mouthWidth: 0.86,
      headScale: 1.02,
    },
  },
  {
    id: 'bat',
    name: 'Bat',
    tagline: 'Midnight wing-wrapped critter with tall radar ears, perch hanging idle, tiny fangs, and sonar-ping echolocation.',
    bodyPlan: 'avian',
    silhouette: 'bat',
    eyeLayout: 'pair',
    earType: 'tall',
    tailType: 'none',
    snoutType: 'catMuzzle',
    limbPlan: 'wings',
    mouthStyle: 'snout',
    faceMask: false,
    bellyPatch: true,
    spots: false,
    stripes: false,
    builtIn: true,
    rig: {
      rootY: 274,
      torsoW: 0.92,
      torsoH: 0.98,
      headY: -66,
      headW: 1.06,
      headH: 0.96,
      neckVisible: false,
      eyeY: -8,
      eyeSpacing: 1.08,
      mouthY: 20,
      earScale: 1.14,
      tailScale: 0.8,
      snoutLength: 0.92,
      hoverAmp: 5,
      hoverSpeed: 0.9,
      limbSpread: 1.1,
      limbScale: 1.02,
      squashAmt: 0.03,
    },
    emotionInterpolation: {
      durationMs: 280,
      easing: 'bounce',
      morphScale: 1.14,
    },
    defaultPalette: {
      skin: '#5B4D6E',
      skinShadow: '#352B42',
      hair: '#221B2B',
      hairHighlight: '#C9B7DF',
      eyes: '#F2A65A',
      primaryCloth: '#413452',
      secondaryCloth: '#261E32',
      accent: '#E2B7E8',
      background: '#120E19',
    },
    defaultProportions: {
      eyeSize: 1.06,
      eyeSpacing: 1.06,
      mouthWidth: 0.92,
      headScale: 1.02,
    },
  },
  {
    id: 'centaur',
    name: 'Centaur',
    tagline: 'Mythic hybrid uniting a proud chestnut horse lower rig with an upright woodland human torso and cantering idle.',
    bodyPlan: 'quadruped',
    silhouette: 'centaur',
    eyeLayout: 'pair',
    earType: 'none',
    tailType: 'bushy',
    snoutType: 'human',
    limbPlan: 'paws',
    mouthStyle: 'human',
    faceMask: false,
    bellyPatch: false,
    spots: false,
    stripes: false,
    builtIn: true,
    rig: {
      rootY: 300,
      torsoW: 1.18,
      torsoH: 1.02,
      headY: -116,
      headW: 0.88,
      headH: 0.88,
      neckVisible: true,
      eyeY: -6,
      eyeSpacing: 0.96,
      mouthY: 22,
      earScale: 0.85,
      tailScale: 1.12,
      snoutLength: 0.9,
      hoverAmp: 0,
      hoverSpeed: 1.0,
      limbSpread: 1.12,
      limbScale: 1.02,
      squashAmt: 0.026,
    },
    emotionInterpolation: {
      durationMs: 360,
      easing: 'easeInOutCubic',
      morphScale: 1.05,
    },
    defaultPalette: {
      skin: '#D9B294',
      skinShadow: '#A66844',
      hair: '#4D3220',
      hairHighlight: '#F0D5BC',
      eyes: '#5C8A58',
      primaryCloth: '#3F6B4F',
      secondaryCloth: '#264432',
      accent: '#E2B05E',
      background: '#141F1A',
    },
    defaultProportions: {
      eyeSize: 0.96,
      eyeSpacing: 0.96,
      mouthWidth: 0.92,
      headScale: 0.96,
    },
  },
  {
    id: 'unicorn',
    name: 'Unicorn',
    tagline: 'Radiant horned horse with flowing pastel mane, ribbon tail, and a spiraling starlight horn aura.',
    bodyPlan: 'quadruped',
    silhouette: 'unicorn',
    eyeLayout: 'pair',
    earType: 'horns',
    tailType: 'ribbon',
    snoutType: 'muzzle',
    limbPlan: 'paws',
    mouthStyle: 'snout',
    faceMask: false,
    bellyPatch: true,
    spots: false,
    stripes: false,
    builtIn: true,
    rig: {
      rootY: 300,
      torsoW: 1.02,
      torsoH: 1.0,
      headY: -78,
      headW: 1.04,
      headH: 1.02,
      neckVisible: false,
      eyeY: -8,
      eyeSpacing: 1.04,
      mouthY: 22,
      earScale: 1.12,
      tailScale: 1.15,
      snoutLength: 1.04,
      hoverAmp: 0,
      hoverSpeed: 0.95,
      limbSpread: 1.0,
      limbScale: 0.98,
      squashAmt: 0.024,
    },
    emotionInterpolation: {
      durationMs: 420,
      easing: 'easeInOutCubic',
      morphScale: 1.1,
    },
    defaultPalette: {
      skin: '#F7F3FA',
      skinShadow: '#CFC2E0',
      hair: '#7A63A8',
      hairHighlight: '#FFFFFF',
      eyes: '#5B8EF4',
      primaryCloth: '#E6DCF2',
      secondaryCloth: '#BFA7DC',
      accent: '#F4C95D',
      background: '#191428',
    },
    defaultProportions: {
      eyeSize: 1.08,
      eyeSpacing: 1.04,
      mouthWidth: 0.9,
      headScale: 1.02,
    },
  },
  {
    id: 'vampire',
    name: 'Vampire',
    tagline: 'Nocturnal aristocrat with alabaster features, crisp fangs, crimson-lined cape, levitation idle, and shadow trail.',
    bodyPlan: 'floating',
    silhouette: 'vampire',
    eyeLayout: 'pair',
    earType: 'pointed',
    tailType: 'none',
    snoutType: 'none',
    limbPlan: 'arms',
    mouthStyle: 'human',
    faceMask: false,
    bellyPatch: false,
    spots: false,
    stripes: false,
    builtIn: true,
    rig: {
      rootY: 266,
      torsoW: 0.98,
      torsoH: 1.08,
      headY: -84,
      headW: 0.94,
      headH: 1.0,
      neckVisible: true,
      eyeY: -10,
      eyeSpacing: 0.98,
      mouthY: 24,
      earScale: 0.92,
      tailScale: 1.0,
      snoutLength: 0.85,
      hoverAmp: 12,
      hoverSpeed: 0.78,
      limbSpread: 1.02,
      limbScale: 1.0,
      squashAmt: 0.015,
    },
    emotionInterpolation: {
      durationMs: 460,
      easing: 'easeInOutCubic',
      morphScale: 1.04,
    },
    defaultPalette: {
      skin: '#EDE8EE',
      skinShadow: '#C6BBD0',
      hair: '#191821',
      hairHighlight: '#5A5068',
      eyes: '#C82A44',
      primaryCloth: '#1F1B26',
      secondaryCloth: '#4A1525',
      accent: '#A62639',
      background: '#110C15',
    },
    defaultProportions: {
      eyeSize: 0.98,
      eyeSpacing: 0.98,
      mouthWidth: 0.96,
      headScale: 1.0,
    },
  },
  {
    id: 'robot',
    name: 'Robot',
    tagline: 'Blocky mechanical chassis with CRT visor head, emissive eye glow, power core bars, and hydraulic-hiss vapor idle.',
    bodyPlan: 'geometric',
    silhouette: 'robot',
    eyeLayout: 'pair',
    earType: 'antennae',
    tailType: 'none',
    snoutType: 'none',
    limbPlan: 'arms',
    mouthStyle: 'glowSlit',
    faceMask: false,
    bellyPatch: false,
    spots: false,
    stripes: true,
    builtIn: true,
    rig: {
      rootY: 298,
      torsoW: 1.08,
      torsoH: 1.02,
      headY: -72,
      headW: 1.04,
      headH: 0.94,
      neckVisible: true,
      eyeY: -6,
      eyeSpacing: 1.04,
      mouthY: 20,
      earScale: 0.96,
      tailScale: 0.8,
      snoutLength: 0.7,
      hoverAmp: 0,
      hoverSpeed: 1.0,
      limbSpread: 1.08,
      limbScale: 1.0,
      squashAmt: 0.012,
    },
    emotionInterpolation: {
      durationMs: 220,
      easing: 'easeInOutCubic',
      morphScale: 1.0,
    },
    defaultPalette: {
      skin: '#9FB0C4',
      skinShadow: '#66788E',
      hair: '#27313F',
      hairHighlight: '#E2EEFA',
      eyes: '#36E5FF',
      primaryCloth: '#4F6175',
      secondaryCloth: '#2D3A49',
      accent: '#36E5FF',
      background: '#0F1620',
    },
    defaultProportions: {
      eyeSize: 1.04,
      eyeSpacing: 1.04,
      mouthWidth: 1.02,
      headScale: 1.0,
    },
  },
  {
    id: 'dragon',
    name: 'Dragon',
    tagline: 'Ruby-scaled guardian with ivory horns, bat-membrane wings, golden belly ridge, spade tail, and ember steam puffs.',
    bodyPlan: 'quadruped',
    silhouette: 'dragon',
    eyeLayout: 'pair',
    earType: 'horns',
    tailType: 'whip',
    snoutType: 'muzzle',
    limbPlan: 'wings',
    mouthStyle: 'snout',
    faceMask: false,
    bellyPatch: true,
    spots: false,
    stripes: false,
    builtIn: true,
    rig: {
      rootY: 288,
      torsoW: 1.06,
      torsoH: 1.02,
      headY: -72,
      headW: 0.96,
      headH: 0.92,
      neckVisible: true,
      eyeY: -6,
      eyeSpacing: 1.02,
      mouthY: 20,
      earScale: 1.18,
      tailScale: 1.24,
      snoutLength: 1.12,
      hoverAmp: 0,
      hoverSpeed: 0.9,
      limbSpread: 1.18,
      limbScale: 1.18,
      squashAmt: 0.025,
    },
    emotionInterpolation: {
      durationMs: 260,
      easing: 'easeInOutCubic',
      morphScale: 1.04,
    },
    defaultPalette: {
      skin: '#B83B3E',
      skinShadow: '#7A2228',
      hair: '#3A1920',
      hairHighlight: '#F4E3C1',
      eyes: '#F6B73C',
      primaryCloth: '#8C272C',
      secondaryCloth: '#4F141A',
      accent: '#E8A848',
      background: '#1D1214',
    },
    defaultProportions: {
      eyeSize: 1.02,
      eyeSpacing: 1.02,
      mouthWidth: 1.06,
      headScale: 0.98,
    },
  },
  {
    id: 'kitsune',
    name: 'Kitsune',
    tagline: 'Cream-and-vermilion shrine fox with three flame-tipped spirit tails, tall tipped ears, neck ruff, and floating foxfire wisps.',
    bodyPlan: 'quadruped',
    silhouette: 'kitsune',
    eyeLayout: 'pair',
    earType: 'pointed',
    tailType: 'bushy',
    snoutType: 'catMuzzle',
    limbPlan: 'paws',
    mouthStyle: 'snout',
    faceMask: false,
    bellyPatch: true,
    spots: false,
    stripes: false,
    builtIn: true,
    rig: {
      rootY: 298,
      torsoW: 0.94,
      torsoH: 0.98,
      headY: -70,
      headW: 0.96,
      headH: 0.92,
      neckVisible: true,
      eyeY: -6,
      eyeSpacing: 1.0,
      mouthY: 18,
      earScale: 1.28,
      tailScale: 1.2,
      snoutLength: 0.96,
      hoverAmp: 0,
      hoverSpeed: 1.0,
      limbSpread: 1.0,
      limbScale: 1.0,
      squashAmt: 0.032,
    },
    emotionInterpolation: {
      durationMs: 250,
      easing: 'easeInOutCubic',
      morphScale: 1.05,
    },
    defaultPalette: {
      skin: '#F8EFE6',
      skinShadow: '#DEC5B0',
      hair: '#C94432',
      hairHighlight: '#FFF9F2',
      eyes: '#E0922C',
      primaryCloth: '#C94432',
      secondaryCloth: '#80231B',
      accent: '#FF9E44',
      background: '#1C1414',
    },
    defaultProportions: {
      eyeSize: 1.04,
      eyeSpacing: 1.02,
      mouthWidth: 0.94,
      headScale: 1.0,
    },
  },
  {
    id: 'phoenix',
    name: 'Phoenix',
    tagline: 'Blazing solar bird with layered golden crest plumes, ember chest feathers, flowing ribbon tail, and rising flame sparks.',
    bodyPlan: 'avian',
    silhouette: 'phoenix',
    eyeLayout: 'pair',
    earType: 'crest',
    tailType: 'ribbon',
    snoutType: 'parrotBeak',
    limbPlan: 'wings',
    mouthStyle: 'snout',
    faceMask: false,
    bellyPatch: true,
    spots: false,
    stripes: false,
    builtIn: true,
    rig: {
      rootY: 242,
      torsoW: 0.92,
      torsoH: 0.98,
      headY: -74,
      headW: 0.92,
      headH: 0.92,
      neckVisible: true,
      eyeY: -6,
      eyeSpacing: 1.02,
      mouthY: 16,
      earScale: 1.24,
      tailScale: 1.28,
      snoutLength: 1.02,
      hoverAmp: 10,
      hoverSpeed: 1.05,
      limbSpread: 1.22,
      limbScale: 1.2,
      squashAmt: 0.036,
    },
    emotionInterpolation: {
      durationMs: 260,
      easing: 'easeInOutCubic',
      morphScale: 1.06,
    },
    defaultPalette: {
      skin: '#E05A2B',
      skinShadow: '#9B2C1F',
      hair: '#7A1C16',
      hairHighlight: '#FFE88A',
      eyes: '#FFF0A5',
      primaryCloth: '#F29F3D',
      secondaryCloth: '#B53820',
      accent: '#FFD95A',
      background: '#221310',
    },
    defaultProportions: {
      eyeSize: 1.04,
      eyeSpacing: 1.02,
      mouthWidth: 0.96,
      headScale: 0.98,
    },
  },
  {
    id: 'owl',
    name: 'Owl',
    tagline: 'Cozy woodland owl with heart-shaped facial disc, tall ear tufts, wide amber eyes, speckled plumage, and slow head-swivel idle.',
    bodyPlan: 'avian',
    silhouette: 'owl',
    eyeLayout: 'wide',
    earType: 'pointed',
    tailType: 'fan',
    snoutType: 'beak',
    limbPlan: 'wings',
    mouthStyle: 'snout',
    faceMask: false,
    bellyPatch: true,
    spots: true,
    stripes: false,
    builtIn: true,
    rig: {
      rootY: 274,
      torsoW: 1.04,
      torsoH: 0.96,
      headY: -64,
      headW: 1.08,
      headH: 0.98,
      neckVisible: false,
      eyeY: -4,
      eyeSpacing: 1.08,
      mouthY: 16,
      earScale: 1.12,
      tailScale: 0.92,
      snoutLength: 0.94,
      hoverAmp: 0,
      hoverSpeed: 0.85,
      limbSpread: 0.96,
      limbScale: 0.96,
      squashAmt: 0.032,
    },
    emotionInterpolation: {
      durationMs: 280,
      easing: 'easeInOutCubic',
      morphScale: 1.0,
    },
    defaultPalette: {
      skin: '#8C684C',
      skinShadow: '#593F2C',
      hair: '#432E20',
      hairHighlight: '#F4EBDC',
      eyes: '#EBA634',
      primaryCloth: '#6B4D36',
      secondaryCloth: '#402B1D',
      accent: '#D8B37C',
      background: '#14171E',
    },
    defaultProportions: {
      eyeSize: 1.16,
      eyeSpacing: 1.08,
      mouthWidth: 0.9,
      headScale: 1.06,
    },
  },
  {
    id: 'octopus',
    name: 'Octopus',
    tagline: 'Playful coral-indigo reef octopus with bioluminescent mantle spots, glossy eyes, six springy curling tentacles, and ink-puff idle.',
    bodyPlan: 'floating',
    silhouette: 'octopus',
    eyeLayout: 'pair',
    earType: 'none',
    tailType: 'none',
    snoutType: 'none',
    limbPlan: 'tentacles',
    mouthStyle: 'human',
    faceMask: false,
    bellyPatch: false,
    spots: true,
    stripes: false,
    builtIn: true,
    rig: {
      rootY: 214,
      torsoW: 0.86,
      torsoH: 0.72,
      headY: -22,
      headW: 1.08,
      headH: 1.04,
      neckVisible: false,
      eyeY: 4,
      eyeSpacing: 1.08,
      mouthY: 26,
      earScale: 0.8,
      tailScale: 1.18,
      snoutLength: 0.6,
      hoverAmp: 11,
      hoverSpeed: 0.85,
      limbSpread: 1.1,
      limbScale: 1.16,
      squashAmt: 0.075,
    },
    emotionInterpolation: {
      durationMs: 300,
      easing: 'easeInOutCubic',
      morphScale: 1.1,
    },
    defaultPalette: {
      skin: '#E06C75',
      skinShadow: '#A23E54',
      hair: '#5A2942',
      hairHighlight: '#FFC4C8',
      eyes: '#231D2E',
      primaryCloth: '#C45364',
      secondaryCloth: '#7D2E42',
      accent: '#F7D08A',
      background: '#101B29',
    },
    defaultProportions: {
      eyeSize: 1.14,
      eyeSpacing: 1.08,
      mouthWidth: 0.96,
      headScale: 1.06,
    },
  },
];

export const CREATURE_PALETTES: Array<{ name: string; palette: AvatarPalette }> = [
  {
    name: 'Pond Mint',
    palette: {
      skin: '#66B56A',
      skinShadow: '#3D8247',
      hair: '#2B5B35',
      hairHighlight: '#9BE091',
      eyes: '#F2B84B',
      primaryCloth: '#4F9956',
      secondaryCloth: '#2E6338',
      accent: '#E8E3A9',
      background: '#16241E',
    },
  },
  {
    name: 'Bandit Slate',
    palette: {
      skin: '#8F96A3',
      skinShadow: '#58606E',
      hair: '#2A2F3A',
      hairHighlight: '#E3E6EC',
      eyes: '#D9923B',
      primaryCloth: '#6B7382',
      secondaryCloth: '#3F4654',
      accent: '#E07A5F',
      background: '#1B1D24',
    },
  },
  {
    name: 'Nebula Teal',
    palette: {
      skin: '#4AD6B8',
      skinShadow: '#1E7F78',
      hair: '#173A4A',
      hairHighlight: '#9CFCE4',
      eyes: '#FFE066',
      primaryCloth: '#2B5B78',
      secondaryCloth: '#1A344D',
      accent: '#FF70A6',
      background: '#121B28',
    },
  },
  {
    name: 'Sunset Coral',
    palette: {
      skin: '#F08C6E',
      skinShadow: '#BA563E',
      hair: '#4A2426',
      hairHighlight: '#FFD0B8',
      eyes: '#2B3A67',
      primaryCloth: '#D96B52',
      secondaryCloth: '#963D2B',
      accent: '#FFE07A',
      background: '#22171A',
    },
  },
  {
    name: 'Violet Crystal',
    palette: {
      skin: '#A98CFF',
      skinShadow: '#5E42B8',
      hair: '#271D4E',
      hairHighlight: '#E0D6FF',
      eyes: '#5CF2D6',
      primaryCloth: '#6F54C9',
      secondaryCloth: '#3E2B80',
      accent: '#FF8AC2',
      background: '#161326',
    },
  },
  {
    name: 'Amber Ochre',
    palette: {
      skin: '#E6A84E',
      skinShadow: '#A66C24',
      hair: '#3D2B1A',
      hairHighlight: '#FFE4A3',
      eyes: '#33B5A5',
      primaryCloth: '#C7832E',
      secondaryCloth: '#82511B',
      accent: '#F5E6C4',
      background: '#211B14',
    },
  },
];

export function cloneSpecies(species: SpeciesDefinition): SpeciesDefinition {
  return {
    ...species,
    rig: { ...species.rig },
    emotionInterpolation: species.emotionInterpolation
      ? { ...species.emotionInterpolation }
      : undefined,
    defaultPalette: species.defaultPalette ? { ...species.defaultPalette } : undefined,
    defaultProportions: species.defaultProportions
      ? { ...species.defaultProportions }
      : undefined,
  };
}

export function getSpeciesInterpolation(
  species?: SpeciesDefinition
): Required<SpeciesInterpolationOverride> {
  const ov = species?.emotionInterpolation;
  return {
    durationMs: ov?.durationMs ?? 400,
    easing: ov?.easing ?? 'easeInOutCubic',
    morphScale: ov?.morphScale ?? 1.0,
  };
}

export function getEffectiveSpecies(profile: AvatarProfile): SpeciesDefinition {
  return profile.visual.species ?? BUILTIN_SPECIES[0];
}

export function applySpeciesToProfile(
  profile: AvatarProfile,
  species: SpeciesDefinition,
  applyDefaults = true
): AvatarProfile {
  const clonedSpecies = cloneSpecies(species);
  return {
    ...profile,
    updatedAt: new Date().toISOString(),
    visual: {
      ...profile.visual,
      species: clonedSpecies,
      palette:
        applyDefaults && clonedSpecies.defaultPalette
          ? { ...clonedSpecies.defaultPalette }
          : profile.visual.palette,
      proportions:
        applyDefaults && clonedSpecies.defaultProportions
          ? { ...profile.visual.proportions, ...clonedSpecies.defaultProportions }
          : profile.visual.proportions,
    },
  };
}

export function createProfileFromSpecies(
  baseProfile: AvatarProfile,
  species: SpeciesDefinition,
  options?: { name?: string; role?: string; style?: ArtStyle }
): AvatarProfile {
  const applied = applySpeciesToProfile(
    {
      ...baseProfile,
      id: `creature-${species.id}-${Date.now()}`,
      name: options?.name ?? species.name,
      role: options?.role ?? `${species.bodyPlan.charAt(0).toUpperCase()}${species.bodyPlan.slice(1)} creature`,
      visual: {
        ...baseProfile.visual,
        style: options?.style ?? (species.bodyPlan === 'geometric' ? 'abstract' : 'anime'),
        accessory: 'none',
        description: species.tagline,
      },
    },
    species,
    true
  );
  return applied;
}

export function findSpeciesById(id: string, customSpecies: SpeciesDefinition[] = []): SpeciesDefinition | undefined {
  return (
    customSpecies.find((s) => s.id === id) ??
    BUILTIN_SPECIES.find((s) => s.id === id)
  );
}

/**
 * Generates a deterministic-feeling custom creature blueprint using a seed index or Math.random().
 */
export function randomizeSpecies(seed?: number): SpeciesDefinition {
  const rand = seed !== undefined
    ? (() => {
        let s = Math.abs(Math.floor(seed)) || 1337;
        return () => {
          s = (s * 16807) % 2147483647;
          return (s - 1) / 2147483646;
        };
      })()
    : Math.random;

  const pick = <T,>(arr: T[]): T => arr[Math.floor(rand() * arr.length)];

  const nonHumanSilhouettes: SpeciesSilhouette[] = [
    'frog',
    'raccoon',
    'cat',
    'platypus',
    'bird',
    'ibis',
    'jellyfish',
    'moth',
    'bat',
    'centaur',
    'unicorn',
    'vampire',
    'robot',
    'dragon',
    'kitsune',
    'phoenix',
    'owl',
    'octopus',
    'triangle',
    'diamond',
    'orb',
    'blob',
    'crystal',
  ];
  const silhouette = pick(nonHumanSilhouettes);
  const bodyPlanMap: Record<SpeciesSilhouette, SpeciesBodyPlan> = {
    humanoid: 'humanoid',
    frog: 'amphibian',
    raccoon: 'quadruped',
    cat: 'quadruped',
    platypus: 'amphibian',
    bird: 'avian',
    ibis: 'avian',
    jellyfish: 'floating',
    moth: 'avian',
    bat: 'avian',
    centaur: 'quadruped',
    unicorn: 'quadruped',
    vampire: 'floating',
    robot: 'geometric',
    dragon: 'quadruped',
    kitsune: 'quadruped',
    phoenix: 'avian',
    owl: 'avian',
    octopus: 'floating',
    triangle: 'geometric',
    diamond: 'geometric',
    orb: 'floating',
    blob: 'amorphous',
    crystal: 'floating',
  };
  const bodyPlan = bodyPlanMap[silhouette];
  const isFloat = bodyPlan === 'floating' || bodyPlan === 'geometric';
  const palette = pick(CREATURE_PALETTES).palette;
  const eyeLayout = pick(EYE_LAYOUT_OPTIONS).id;
  const earType = pick(EAR_TYPE_OPTIONS).id;
  const tailType = pick(TAIL_TYPE_OPTIONS).id;
  const limbPlan = isFloat
    ? silhouette === 'jellyfish' || silhouette === 'octopus'
      ? 'tentacles'
      : silhouette === 'vampire' || silhouette === 'robot'
        ? 'arms'
        : pick<SpeciesLimbPlan>(['floatingOrbs', 'tentacles', 'none'])
    : bodyPlan === 'avian' || silhouette === 'dragon'
      ? 'wings'
      : pick<SpeciesLimbPlan>(['frogLegs', 'paws', 'arms', 'tentacles']);
  const snoutType: SpeciesSnoutType =
    silhouette === 'frog'
      ? 'wideFrog'
      : silhouette === 'cat' || silhouette === 'bat' || silhouette === 'kitsune'
        ? 'catMuzzle'
        : silhouette === 'platypus'
          ? 'bill'
          : silhouette === 'bird' || silhouette === 'phoenix'
            ? 'parrotBeak'
            : silhouette === 'owl'
              ? 'beak'
              : silhouette === 'ibis'
                ? 'ibisBeak'
                : silhouette === 'jellyfish' ||
                    silhouette === 'octopus' ||
                    silhouette === 'moth' ||
                    silhouette === 'vampire' ||
                    silhouette === 'robot'
                  ? 'none'
                  : silhouette === 'centaur'
                    ? 'human'
                    : silhouette === 'unicorn' || silhouette === 'dragon'
                      ? 'muzzle'
                      : silhouette === 'raccoon'
                        ? pick(['muzzle', 'mask'])
                        : pick(['none', 'beak', 'muzzle']);
  const mouthStyle: SpeciesMouthStyle = isFloat
    ? pick(['glowSlit', 'geometric', 'wideAmphibian'])
    : pick(['wideAmphibian', 'snout', 'human']);

  const prefixes = ['Moss', 'Prism', 'Bramble', 'Astro', 'Cinder', 'Zephyr', 'Drift', 'Pip', 'Echo', 'Nova'];
  const nouns = ['Hopper', 'Wisp', 'Scout', 'Nibbler', 'Sprite', 'Facet', 'Glimmer', 'Borb', 'Strider', 'Critter'];

  return {
    id: `custom-sp-${Math.floor(rand() * 1e6)}`,
    name: `${pick(prefixes)} ${pick(nouns)}`,
    tagline: `Custom ${bodyPlan} ${silhouette} with ${eyeLayout} eyes and ${earType === 'none' ? 'sleek' : earType} crest.`,
    bodyPlan,
    silhouette,
    eyeLayout,
    earType,
    tailType,
    snoutType,
    limbPlan,
    mouthStyle,
    faceMask: rand() > 0.65 || silhouette === 'raccoon',
    bellyPatch: rand() > 0.45 && !isFloat,
    spots: rand() > 0.52,
    stripes: rand() > 0.58,
    builtIn: false,
    rig: {
      rootY: isFloat ? 248 : 300,
      torsoW: Number((0.86 + rand() * 0.4).toFixed(2)),
      torsoH: Number((0.84 + rand() * 0.34).toFixed(2)),
      headY: isFloat ? Math.round(-26 + rand() * 18) : Math.round(-74 + rand() * 26),
      headW: Number((0.92 + rand() * 0.38).toFixed(2)),
      headH: Number((0.84 + rand() * 0.36).toFixed(2)),
      neckVisible: false,
      eyeY: eyeLayout === 'turret' ? -36 : Math.round(-16 + rand() * 14),
      eyeSpacing: Number((0.85 + rand() * 0.48).toFixed(2)),
      mouthY: Math.round(14 + rand() * 20),
      earScale: Number((0.75 + rand() * 0.65).toFixed(2)),
      tailScale: Number((0.75 + rand() * 0.6).toFixed(2)),
      snoutLength: Number((0.75 + rand() * 0.55).toFixed(2)),
      hoverAmp: isFloat ? Math.round(7 + rand() * 9) : 0,
      hoverSpeed: Number((0.8 + rand() * 0.8).toFixed(2)),
      limbSpread: Number((0.85 + rand() * 0.48).toFixed(2)),
      limbScale: Number((0.82 + rand() * 0.4).toFixed(2)),
      squashAmt: bodyPlan === 'amorphous' ? 0.08 : bodyPlan === 'amphibian' ? 0.055 : 0.02,
    },
    emotionInterpolation: {
      durationMs: isFloat ? Math.round(480 + rand() * 320) : Math.round(240 + rand() * 240),
      easing:
        bodyPlan === 'amorphous'
          ? 'elastic'
          : bodyPlan === 'amphibian'
            ? 'bounce'
            : isFloat
              ? 'easeInOutCubic'
              : pick(['easeInOutCubic', 'bounce', 'elastic'] as const),
      morphScale: Number((0.95 + rand() * 0.45).toFixed(2)),
    },
    defaultPalette: { ...palette },
    defaultProportions: {
      eyeSize: Number((0.9 + rand() * 0.32).toFixed(2)),
      eyeSpacing: Number((0.9 + rand() * 0.3).toFixed(2)),
      mouthWidth: Number((0.85 + rand() * 0.42).toFixed(2)),
    },
  };
}

export interface EyeSocket {
  id: string;
  x: number;
  y: number;
  r: number;
  side: -1 | 0 | 1;
}

/**
 * Pure eye socket generator for any species layout.
 */
export function computeSpeciesEyePositions(
  species: SpeciesDefinition,
  eyeSpacingMod = 1.0,
  eyeSizeMod = 1.0
): EyeSocket[] {
  const { eyeLayout, rig } = species;
  const sp = 24 * rig.eyeSpacing * eyeSpacingMod;
  const ey = rig.eyeY;
  const baseR = 13 * eyeSizeMod;

  switch (eyeLayout) {
    case 'cyclops':
      return [{ id: 'eyeC', x: 0, y: ey, r: baseR * 1.65, side: 0 }];
    case 'triad':
      return [
        { id: 'eyeL', x: -sp * 0.92, y: ey + 8, r: baseR * 0.84, side: -1 },
        { id: 'eyeR', x: sp * 0.92, y: ey + 8, r: baseR * 0.84, side: 1 },
        { id: 'eyeC', x: 0, y: ey - 20, r: baseR * 0.96, side: 0 },
      ];
    case 'turret':
      return [
        { id: 'eyeL', x: -sp * 1.15, y: ey - 10, r: baseR * 1.15, side: -1 },
        { id: 'eyeR', x: sp * 1.15, y: ey - 10, r: baseR * 1.15, side: 1 },
      ];
    case 'wide':
      return [
        { id: 'eyeL', x: -sp * 1.32, y: ey, r: baseR * 0.92, side: -1 },
        { id: 'eyeR', x: sp * 1.32, y: ey, r: baseR * 0.92, side: 1 },
      ];
    case 'pair':
    default:
      return [
        { id: 'eyeL', x: -sp, y: ey, r: baseR, side: -1 },
        { id: 'eyeR', x: sp, y: ey, r: baseR, side: 1 },
      ];
  }
}

/**
 * Pure torso silhouette SVG path centered at (0, 0) where y=0 is mid-lower torso.
 */
export function getSpeciesTorsoPath(species: SpeciesDefinition): string {
  const w = 68 * species.rig.torsoW;
  const h = 74 * species.rig.torsoH;
  switch (species.silhouette) {
    case 'frog':
      return `M ${-w} ${h * 0.65} C ${-w * 1.14} ${h * 0.08} ${-w * 0.9} ${-h * 0.72} 0 ${-h * 0.76} C ${w * 0.9} ${-h * 0.72} ${w * 1.14} ${h * 0.08} ${w} ${h * 0.65} Q 0 ${h * 0.9} ${-w} ${h * 0.65} Z`;
    case 'raccoon':
      return `M ${-w * 0.9} ${h * 0.85} C ${-w * 1.05} ${h * 0.1} ${-w * 0.82} ${-h * 0.72} 0 ${-h * 0.76} C ${w * 0.82} ${-h * 0.72} ${w * 1.05} ${h * 0.1} ${w * 0.9} ${h * 0.85} Q 0 ${h * 1.05} ${-w * 0.9} ${h * 0.85} Z`;
    case 'cat':
      return `M ${-w * 0.82} ${h * 0.86} C ${-w * 0.92} ${h * 0.16} ${-w * 0.72} ${-h * 0.72} 0 ${-h * 0.78} C ${w * 0.72} ${-h * 0.72} ${w * 0.92} ${h * 0.16} ${w * 0.82} ${h * 0.86} Q 0 ${h * 1.04} ${-w * 0.82} ${h * 0.86} Z`;
    case 'platypus':
      return `M ${-w * 1.02} ${h * 0.66} C ${-w * 1.18} ${h * 0.05} ${-w * 0.88} ${-h * 0.72} 0 ${-h * 0.72} C ${w * 0.88} ${-h * 0.72} ${w * 1.18} ${h * 0.05} ${w * 1.02} ${h * 0.66} Q 0 ${h * 0.92} ${-w * 1.02} ${h * 0.66} Z`;
    case 'bird':
      return `M ${-w * 0.74} ${h * 0.72} C ${-w * 0.96} ${h * 0.06} ${-w * 0.78} ${-h * 0.78} 0 ${-h * 0.82} C ${w * 0.78} ${-h * 0.78} ${w * 0.96} ${h * 0.06} ${w * 0.74} ${h * 0.72} Q 0 ${h * 1.02} ${-w * 0.74} ${h * 0.72} Z`;
    case 'ibis':
      return `M ${-w * 0.82} ${h * 0.66} C ${-w * 1.12} ${h * 0.08} ${-w * 0.86} ${-h * 0.68} 0 ${-h * 0.82} C ${w * 0.86} ${-h * 0.68} ${w * 1.12} ${h * 0.08} ${w * 0.82} ${h * 0.66} Q 0 ${h * 0.92} ${-w * 0.82} ${h * 0.66} Z`;
    case 'jellyfish':
      return `M ${-w * 0.86} ${h * 0.1} C ${-w * 0.82} ${-h * 0.42} ${w * 0.82} ${-h * 0.42} ${w * 0.86} ${h * 0.1} Q ${w * 0.45} ${h * 0.34} 0 ${h * 0.24} Q ${-w * 0.45} ${h * 0.34} ${-w * 0.86} ${h * 0.1} Z`;
    case 'moth':
      return `M ${-w * 0.72} ${h * 0.74} C ${-w * 0.92} ${h * 0.08} ${-w * 0.84} ${-h * 0.76} 0 ${-h * 0.8} C ${w * 0.84} ${-h * 0.76} ${w * 0.92} ${h * 0.08} ${w * 0.72} ${h * 0.74} Q 0 ${h * 1.0} ${-w * 0.72} ${h * 0.74} Z`;
    case 'bat':
      return `M ${-w * 0.76} ${h * 0.72} C ${-w * 0.94} ${h * 0.04} ${-w * 0.78} ${-h * 0.74} 0 ${-h * 0.78} C ${w * 0.78} ${-h * 0.74} ${w * 0.94} ${h * 0.04} ${w * 0.76} ${h * 0.72} Q 0 ${h * 0.96} ${-w * 0.76} ${h * 0.72} Z`;
    case 'centaur':
      return `M ${-w * 0.88} ${h * 0.24} C ${-w * 1.02} ${-h * 0.18} ${-w * 0.56} ${-h * 0.44} ${w * 0.1} ${-h * 0.4} L ${w * 0.68} ${-h * 0.36} C ${w * 1.04} ${-h * 0.32} ${w * 1.12} ${h * 0.18} ${w * 0.86} ${h * 0.36} L ${-w * 0.62} ${h * 0.42} Z`;
    case 'unicorn':
      return `M ${-w * 0.78} ${h * 0.82} C ${-w * 0.9} ${h * 0.12} ${-w * 0.7} ${-h * 0.76} 0 ${-h * 0.8} C ${w * 0.7} ${-h * 0.76} ${w * 0.9} ${h * 0.12} ${w * 0.78} ${h * 0.82} Q 0 ${h * 1.02} ${-w * 0.78} ${h * 0.82} Z`;
    case 'vampire':
      return `M ${-w * 0.86} ${h * 0.92} L ${-w * 0.68} ${-h * 0.62} Q 0 ${-h * 0.86} ${w * 0.68} ${-h * 0.62} L ${w * 0.86} ${h * 0.92} Q ${w * 0.42} ${h * 0.74} 0 ${h * 0.94} Q ${-w * 0.42} ${h * 0.74} ${-w * 0.86} ${h * 0.92} Z`;
    case 'robot':
      return `M ${-w * 0.72} ${-h * 0.72} L ${w * 0.72} ${-h * 0.72} L ${w * 0.86} ${-h * 0.56} L ${w * 0.86} ${h * 0.58} L ${w * 0.72} ${h * 0.74} L ${-w * 0.72} ${h * 0.74} L ${-w * 0.86} ${h * 0.58} L ${-w * 0.86} ${-h * 0.56} Z`;
    case 'dragon':
      return `M ${-w * 0.86} ${h * 0.82} C ${-w * 1.06} ${h * 0.14} ${-w * 0.76} ${-h * 0.76} 0 ${-h * 0.82} C ${w * 0.76} ${-h * 0.76} ${w * 1.06} ${h * 0.14} ${w * 0.86} ${h * 0.82} Q 0 ${h * 1.08} ${-w * 0.86} ${h * 0.82} Z`;
    case 'kitsune':
      return `M ${-w * 0.8} ${h * 0.86} C ${-w * 0.94} ${h * 0.16} ${-w * 0.76} ${-h * 0.74} 0 ${-h * 0.8} C ${w * 0.76} ${-h * 0.74} ${w * 0.94} ${h * 0.16} ${w * 0.8} ${h * 0.86} Q 0 ${h * 1.04} ${-w * 0.8} ${h * 0.86} Z`;
    case 'phoenix':
      return `M ${-w * 0.7} ${h * 0.74} C ${-w * 0.96} ${h * 0.04} ${-w * 0.78} ${-h * 0.8} 0 ${-h * 0.86} C ${w * 0.78} ${-h * 0.8} ${w * 0.96} ${h * 0.04} ${w * 0.7} ${h * 0.74} Q 0 ${h * 1.04} ${-w * 0.7} ${h * 0.74} Z`;
    case 'owl':
      return `M ${-w * 0.84} ${h * 0.76} C ${-w * 1.12} ${h * 0.12} ${-w * 0.92} ${-h * 0.76} 0 ${-h * 0.8} C ${w * 0.92} ${-h * 0.76} ${w * 1.12} ${h * 0.12} ${w * 0.84} ${h * 0.76} Q 0 ${h * 1.02} ${-w * 0.84} ${h * 0.76} Z`;
    case 'octopus':
      return `M ${-w * 0.72} ${h * 0.08} C ${-w * 0.76} ${-h * 0.42} ${w * 0.76} ${-h * 0.42} ${w * 0.72} ${h * 0.08} Q ${w * 0.36} ${h * 0.32} 0 ${h * 0.24} Q ${-w * 0.36} ${h * 0.32} ${-w * 0.72} ${h * 0.08} Z`;
    case 'triangle':
      return `M 0 ${-h * 1.02} L ${w * 1.12} ${h * 0.62} L ${-w * 1.12} ${h * 0.62} Z`;
    case 'diamond':
      return `M 0 ${-h * 1.05} L ${w * 0.96} 0 L 0 ${h * 0.95} L ${-w * 0.96} 0 Z`;
    case 'crystal':
      return `M 0 ${-h * 1.15} L ${w * 0.68} ${-h * 0.25} L ${w * 0.56} ${h * 0.45} L 0 ${h * 1.02} L ${-w * 0.56} ${h * 0.45} L ${-w * 0.68} ${-h * 0.25} Z`;
    case 'orb':
      return `M ${-w * 0.95} 0 A ${w * 0.95} ${h * 0.88} 0 1 0 ${w * 0.95} 0 A ${w * 0.95} ${h * 0.88} 0 1 0 ${-w * 0.95} 0 Z`;
    case 'blob':
      return `M ${-w * 1.1} ${h * 0.56} C ${-w * 1.24} ${-h * 0.05} ${-w * 0.88} ${-h * 0.92} 0 ${-h * 0.9} C ${w * 0.88} ${-h * 0.92} ${w * 1.24} ${-h * 0.05} ${w * 1.1} ${h * 0.56} Q ${w * 0.45} ${h * 0.78} 0 ${h * 0.74} Q ${-w * 0.45} ${h * 0.78} ${-w * 1.1} ${h * 0.56} Z`;
    case 'humanoid':
    default:
      return `M ${-w - 18} 2 C ${-w - 12} -58 -24 -64 0 -64 C 24 -64 ${w + 12} -58 ${w + 18} 2 L ${w + 24} 135 L ${-w - 24} 135 Z`;
  }
}

/**
 * Pure head silhouette SVG path centered at (0, 0).
 */
export function getSpeciesHeadPath(species: SpeciesDefinition, jawMod = 1.0): string {
  const hw = 58 * species.rig.headW * (0.9 + jawMod * 0.1);
  const hh = 52 * species.rig.headH;
  switch (species.silhouette) {
    case 'frog':
      return `M ${-hw} 4 C ${-hw * 1.06} ${-hh * 0.82} ${-hw * 0.52} ${-hh * 1.02} 0 ${-hh * 0.9} C ${hw * 0.52} ${-hh * 1.02} ${hw * 1.06} ${-hh * 0.82} ${hw} 4 C ${hw * 1.05} ${hh * 0.78} ${hw * 0.48} ${hh * 0.98} 0 ${hh * 0.98} C ${-hw * 0.48} ${hh * 0.98} ${-hw * 1.05} ${hh * 0.78} ${-hw} 4 Z`;
    case 'raccoon':
      return `M ${-hw * 0.96} -12 C ${-hw * 0.92} ${-hh * 1.05} ${hw * 0.92} ${-hh * 1.05} ${hw * 0.96} -12 C ${hw * 1.16} ${hh * 0.25} ${hw * 0.72} ${hh * 0.84} 0 ${hh * 0.96} C ${-hw * 0.72} ${hh * 0.84} ${-hw * 1.16} ${hh * 0.25} ${-hw * 0.96} -12 Z`;
    case 'cat':
      return `M ${-hw * 0.92} -14 C ${-hw * 0.88} ${-hh * 1.04} ${hw * 0.88} ${-hh * 1.04} ${hw * 0.92} -14 C ${hw * 1.12} ${hh * 0.28} ${hw * 0.7} ${hh * 0.88} 0 ${hh * 0.96} C ${-hw * 0.7} ${hh * 0.88} ${-hw * 1.12} ${hh * 0.28} ${-hw * 0.92} -14 Z`;
    case 'platypus':
      return `M ${-hw * 0.96} 4 C ${-hw * 0.96} ${-hh * 0.96} ${hw * 0.96} ${-hh * 0.96} ${hw * 0.96} 4 C ${hw * 1.06} ${hh * 0.72} ${hw * 0.62} ${hh * 0.96} 0 ${hh * 0.96} C ${-hw * 0.62} ${hh * 0.96} ${-hw * 1.06} ${hh * 0.72} ${-hw * 0.96} 4 Z`;
    case 'bird':
      return `M ${-hw * 0.92} 0 C ${-hw * 0.92} ${-hh * 1.06} ${hw * 0.92} ${-hh * 1.06} ${hw * 0.92} 0 C ${hw * 0.96} ${hh * 0.76} ${hw * 0.56} ${hh * 0.98} 0 ${hh * 0.98} C ${-hw * 0.56} ${hh * 0.98} ${-hw * 0.96} ${hh * 0.76} ${-hw * 0.92} 0 Z`;
    case 'ibis':
      return `M ${-hw * 0.82} 2 C ${-hw * 0.84} ${-hh * 0.98} ${hw * 0.84} ${-hh * 0.98} ${hw * 0.82} 2 C ${hw * 0.86} ${hh * 0.76} ${hw * 0.52} ${hh * 1.02} 0 ${hh * 1.02} C ${-hw * 0.52} ${hh * 1.02} ${-hw * 0.86} ${hh * 0.76} ${-hw * 0.82} 2 Z`;
    case 'jellyfish':
      return `M ${-hw * 1.08} ${hh * 0.42} C ${-hw * 1.12} ${-hh * 0.68} ${-hw * 0.54} ${-hh * 1.28} 0 ${-hh * 1.28} C ${hw * 0.54} ${-hh * 1.28} ${hw * 1.12} ${-hh * 0.68} ${hw * 1.08} ${hh * 0.42} Q ${hw * 0.66} ${hh * 0.68} ${hw * 0.34} ${hh * 0.48} Q 0 ${hh * 0.72} ${-hw * 0.34} ${hh * 0.48} Q ${-hw * 0.66} ${hh * 0.68} ${-hw * 1.08} ${hh * 0.42} Z`;
    case 'moth':
      return `M ${-hw * 0.92} -6 C ${-hw * 0.9} ${-hh * 1.02} ${hw * 0.9} ${-hh * 1.02} ${hw * 0.92} -6 C ${hw * 1.04} ${hh * 0.44} ${hw * 0.62} ${hh * 0.94} 0 ${hh * 0.94} C ${-hw * 0.62} ${hh * 0.94} ${-hw * 1.04} ${hh * 0.44} ${-hw * 0.92} -6 Z`;
    case 'bat':
      return `M ${-hw * 0.94} -8 C ${-hw * 0.92} ${-hh * 1.04} ${hw * 0.92} ${-hh * 1.04} ${hw * 0.94} -8 C ${hw * 1.06} ${hh * 0.38} ${hw * 0.64} ${hh * 0.92} 0 ${hh * 0.94} C ${-hw * 0.64} ${hh * 0.92} ${-hw * 1.06} ${hh * 0.38} ${-hw * 0.94} -8 Z`;
    case 'centaur':
      return `M ${-hw * 0.76} -16 C ${-hw * 0.76} ${-hh * 1.02} ${hw * 0.76} ${-hh * 1.02} ${hw * 0.76} -16 C ${hw * 0.78} ${hh * 0.56} ${hw * 0.42} ${hh * 0.98} 0 ${hh * 1.0} C ${-hw * 0.42} ${hh * 0.98} ${-hw * 0.78} ${hh * 0.56} ${-hw * 0.76} -16 Z`;
    case 'unicorn':
      return `M ${-hw * 0.88} -12 C ${-hw * 0.84} ${-hh * 1.06} ${hw * 0.84} ${-hh * 1.06} ${hw * 0.88} -12 C ${hw * 1.0} ${hh * 0.46} ${hw * 0.58} ${hh * 1.0} 0 ${hh * 1.02} C ${-hw * 0.58} ${hh * 1.0} ${-hw * 1.0} ${hh * 0.46} ${-hw * 0.88} -12 Z`;
    case 'vampire':
      return `M ${-hw * 0.84} -20 C ${-hw * 0.84} ${-hh * 1.08} ${hw * 0.84} ${-hh * 1.08} ${hw * 0.84} -20 C ${hw * 0.82} ${hh * 0.48} ${hw * 0.44} ${hh * 1.04} 0 ${hh * 1.08} C ${-hw * 0.44} ${hh * 1.04} ${-hw * 0.82} ${hh * 0.48} ${-hw * 0.84} -20 Z`;
    case 'robot':
      return `M ${-hw * 0.84} ${-hh * 0.84} L ${hw * 0.84} ${-hh * 0.84} L ${hw * 0.98} ${-hh * 0.62} L ${hw * 0.98} ${hh * 0.66} L ${hw * 0.82} ${hh * 0.86} L ${-hw * 0.82} ${hh * 0.86} L ${-hw * 0.98} ${hh * 0.66} L ${-hw * 0.98} ${-hh * 0.62} Z`;
    case 'dragon':
      return `M ${-hw * 0.94} -10 C ${-hw * 0.88} ${-hh * 1.06} ${hw * 0.88} ${-hh * 1.06} ${hw * 0.94} -10 C ${hw * 1.08} ${hh * 0.38} ${hw * 0.66} ${hh * 0.94} 0 ${hh * 1.0} C ${-hw * 0.66} ${hh * 0.94} ${-hw * 1.08} ${hh * 0.38} ${-hw * 0.94} -10 Z`;
    case 'kitsune':
      return `M ${-hw * 0.92} -14 C ${-hw * 0.86} ${-hh * 1.04} ${hw * 0.86} ${-hh * 1.04} ${hw * 0.92} -14 C ${hw * 1.16} ${hh * 0.24} ${hw * 0.64} ${hh * 0.92} 0 ${hh * 1.0} C ${-hw * 0.64} ${hh * 0.92} ${-hw * 1.16} ${hh * 0.24} ${-hw * 0.92} -14 Z`;
    case 'phoenix':
      return `M ${-hw * 0.88} -4 C ${-hw * 0.88} ${-hh * 1.08} ${hw * 0.88} ${-hh * 1.08} ${hw * 0.88} -4 C ${hw * 0.92} ${hh * 0.72} ${hw * 0.54} ${hh * 0.98} 0 ${hh * 0.98} C ${-hw * 0.54} ${hh * 0.98} ${-hw * 0.92} ${hh * 0.72} ${-hw * 0.88} -4 Z`;
    case 'owl':
      return `M ${-hw * 1.02} 0 C ${-hw * 1.02} ${-hh * 0.98} ${hw * 1.02} ${-hh * 0.98} ${hw * 1.02} 0 C ${hw * 1.08} ${hh * 0.68} ${hw * 0.62} ${hh * 0.96} 0 ${hh * 0.96} C ${-hw * 0.62} ${hh * 0.96} ${-hw * 1.08} ${hh * 0.68} ${-hw * 1.02} 0 Z`;
    case 'octopus':
      return `M ${-hw * 0.92} ${hh * 0.42} C ${-hw * 1.18} ${-hh * 0.24} ${-hw * 0.96} ${-hh * 1.32} 0 ${-hh * 1.36} C ${hw * 0.96} ${-hh * 1.32} ${hw * 1.18} ${-hh * 0.24} ${hw * 0.92} ${hh * 0.42} Q ${hw * 0.5} ${hh * 0.88} 0 ${hh * 0.86} Q ${-hw * 0.5} ${hh * 0.88} ${-hw * 0.92} ${hh * 0.42} Z`;
    case 'triangle':
      return `M 0 ${-hh * 1.38} L ${hw * 1.14} ${hh * 0.96} L ${-hw * 1.14} ${hh * 0.96} Z`;
    case 'diamond':
      return `M 0 ${-hh * 1.24} L ${hw * 1.08} 0 L 0 ${hh * 1.14} L ${-hw * 1.08} 0 Z`;
    case 'crystal':
      return `M 0 ${-hh * 1.32} L ${hw * 0.86} ${-hh * 0.34} L ${hw * 0.72} ${hh * 0.62} L 0 ${hh * 1.12} L ${-hw * 0.72} ${hh * 0.62} L ${-hw * 0.86} ${-hh * 0.34} Z`;
    case 'orb':
      return `M ${-hw} 0 A ${hw} ${hh * 1.08} 0 1 0 ${hw} 0 A ${hw} ${hh * 1.08} 0 1 0 ${-hw} 0 Z`;
    case 'blob':
      return `M ${-hw * 1.05} ${hh * 0.56} C ${-hw * 1.16} ${-hh * 0.35} ${-hw * 0.68} ${-hh * 1.18} 0 ${-hh * 1.16} C ${hw * 0.68} ${-hh * 1.18} ${hw * 1.16} ${-hh * 0.35} ${hw * 1.05} ${hh * 0.56} Q 0 ${hh * 0.94} ${-hw * 1.05} ${hh * 0.56} Z`;
    case 'humanoid':
    default:
      return `M ${-hw * 0.86} -24 C ${-hw * 0.86} -64 ${hw * 0.86} -64 ${hw * 0.86} -24 C ${hw * 0.86} 22 28 56 0 58 C -28 56 ${-hw * 0.86} 22 ${-hw * 0.86} -24 Z`;
  }
}

export function getSpeciesTailPath(species: SpeciesDefinition): string {
  const s = species.rig.tailScale;
  switch (species.tailType) {
    case 'ringed':
    case 'bushy':
      return `M 0 0 C ${38 * s} ${-10 * s} ${78 * s} ${-36 * s} ${96 * s} ${-86 * s} C ${110 * s} ${-62 * s} ${102 * s} ${-10 * s} ${66 * s} ${18 * s} C ${40 * s} ${32 * s} ${16 * s} ${28 * s} 0 16 Z`;
    case 'curled':
      return `M 0 4 C ${36 * s} ${-6 * s} ${74 * s} ${-36 * s} ${66 * s} ${-76 * s} C ${62 * s} ${-96 * s} ${84 * s} ${-102 * s} ${90 * s} ${-82 * s}`;
    case 'paddle':
      return `M 0 -4 C ${38 * s} ${-16 * s} ${88 * s} ${-12 * s} ${96 * s} ${8 * s} C ${100 * s} ${28 * s} ${52 * s} ${34 * s} 0 18 Z`;
    case 'fan':
      return `M 0 0 L ${68 * s} ${-34 * s} Q ${80 * s} ${-22 * s} ${72 * s} ${-8 * s} L ${84 * s} ${6 * s} Q ${78 * s} ${22 * s} ${62 * s} ${20 * s} L ${54 * s} ${36 * s} Q ${36 * s} ${34 * s} 0 14 Z`;
    case 'bustle':
      return `M 0 -6 C ${28 * s} ${-22 * s} ${52 * s} ${-14 * s} ${58 * s} ${4 * s} Q ${48 * s} ${12 * s} ${54 * s} ${20 * s} Q ${32 * s} ${30 * s} 0 18 Z`;
    case 'whip':
      return `M 0 0 Q ${54 * s} ${-10 * s} ${72 * s} ${-62 * s} Q ${86 * s} ${-92 * s} ${104 * s} ${-74 * s}`;
    case 'ribbon':
      return `M 0 0 C ${32 * s} ${18 * s} ${52 * s} ${54 * s} ${20 * s} ${88 * s} C ${-6 * s} ${116 * s} ${-18 * s} ${128 * s} ${-4 * s} ${152 * s}`;
    case 'stub':
      return `M 0 0 C ${24 * s} ${-14 * s} ${36 * s} ${6 * s} ${18 * s} ${22 * s} C ${8 * s} ${26 * s} 0 14 0 0 Z`;
    case 'none':
    default:
      return '';
  }
}

export function getSpeciesEarAnchor(species: SpeciesDefinition, side: -1 | 1): { x: number; y: number } {
  const hw = 58 * species.rig.headW;
  const hh = 52 * species.rig.headH;
  if (species.silhouette === 'cat' || species.silhouette === 'bat') {
    return { x: side * hw * 0.56, y: -hh * 0.68 };
  }
  if (species.silhouette === 'moth') {
    return { x: side * hw * 0.44, y: -hh * 0.72 };
  }
  if (species.silhouette === 'unicorn') {
    return { x: side * hw * 0.54, y: -hh * 0.66 };
  }
  if (species.silhouette === 'vampire') {
    return { x: side * hw * 0.86, y: -hh * 0.08 };
  }
  if (species.silhouette === 'robot') {
    return { x: side * hw * 0.56, y: -hh * 0.82 };
  }
  if (species.silhouette === 'dragon') {
    return { x: side * hw * 0.54, y: -hh * 0.72 };
  }
  if (species.silhouette === 'kitsune') {
    return { x: side * hw * 0.56, y: -hh * 0.68 };
  }
  if (species.silhouette === 'phoenix') {
    return { x: side * hw * 0.26, y: -hh * 0.94 };
  }
  if (species.silhouette === 'owl') {
    return { x: side * hw * 0.56, y: -hh * 0.52 };
  }
  if (species.silhouette === 'triangle') {
    return { x: side * hw * 0.42, y: -hh * 0.78 };
  }
  if (species.silhouette === 'diamond' || species.silhouette === 'crystal') {
    return { x: side * hw * 0.56, y: -hh * 0.58 };
  }
  if (species.silhouette === 'orb') {
    return { x: side * hw * 0.88, y: -hh * 0.25 };
  }
  return { x: side * hw * 0.66, y: -hh * 0.68 };
}
