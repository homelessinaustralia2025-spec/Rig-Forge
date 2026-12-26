import { cloneProfile } from './presets';
import { BUILTIN_SPECIES, cloneSpecies } from './species';
import type {
  AccessoryType,
  ArtStyle,
  AvatarProfile,
  BodyType,
  ClothingStyle,
  FaceStructure,
  HairStyle,
  MapPromptResult,
} from './types';

function adjustHex(hex: string, amount: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return hex;
  const num = parseInt(clean, 16);
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  const r = clamp(((num >> 16) & 255) + amount);
  const g = clamp(((num >> 8) & 255) + amount);
  const b = clamp((num & 255) + amount);
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1).toUpperCase()}`;
}

const COLOR_MAP: Record<string, string> = {
  black: '#1D2026',
  obsidian: '#191B20',
  charcoal: '#2C323B',
  slate: '#3F4B5E',
  silver: '#A4AEBD',
  grey: '#7C8594',
  gray: '#7C8594',
  white: '#E9EDF2',
  ivory: '#EDE6D6',
  blonde: '#C9A46B',
  gold: '#C99B42',
  golden: '#C99B42',
  amber: '#CC8435',
  brown: '#5E3B28',
  espresso: '#34231B',
  chestnut: '#6E3F2B',
  auburn: '#8C3F2B',
  red: '#A63A38',
  crimson: '#8E2B32',
  rust: '#9A4A32',
  copper: '#B36339',
  orange: '#CC7336',
  coral: '#C96857',
  rose: '#A85769',
  pink: '#C47791',
  purple: '#6B4E8A',
  violet: '#7456A3',
  lavender: '#9B8AB8',
  navy: '#22314F',
  blue: '#2F63A6',
  cobalt: '#2B5EA8',
  teal: '#2D7D7E',
  cyan: '#3A8CA3',
  emerald: '#2E7D5E',
  green: '#346E52',
  olive: '#5A6641',
  moss: '#3A5E4B',
  sage: '#6E8574',
  hazel: '#877048',
  maroon: '#682B36',
  burgundy: '#5C2634',
  cream: '#E8DFCF',
  beige: '#C9B89D',
  tan: '#B5936F',
};

const SKIN_TONES: Array<{ words: string[]; skin: string; shadow: string; label: string }> = [
  { words: ['pale skin', 'fair skin', 'porcelain', 'light skin'], skin: '#F4DED1', shadow: '#D8B49F', label: 'fair' },
  { words: ['warm skin', 'peach skin', 'soft skin'], skin: '#ECC4AA', shadow: '#CC9B7E', label: 'warm peach' },
  { words: ['olive skin', 'golden skin', 'sun-kissed', 'tan skin'], skin: '#D39F7B', shadow: '#B07A57', label: 'olive/tan' },
  { words: ['brown skin', 'bronze', 'caramel', 'deep tan'], skin: '#A67255', shadow: '#805239', label: 'bronze' },
  { words: ['dark skin', 'ebony', 'deep skin', 'espresso skin'], skin: '#6C4735', shadow: '#4E3123', label: 'deep' },
];

const STYLE_RULES: Array<{ value: ArtStyle; words: string[] }> = [
  { value: 'pixel', words: ['pixel', '8-bit', '16-bit', 'retro', 'sprite', 'voxel', 'blocky'] },
  { value: 'abstract', words: ['abstract', 'geometric', 'bauhaus', 'minimalist', 'cubist', 'constructivist'] },
  { value: 'anime', words: ['anime', 'manga', 'cel', 'cel-shaded', 'stylized', 'illustrated'] },
  { value: 'realistic', words: ['realistic', 'natural', 'lifelike', 'portrait', 'painterly', 'editorial'] },
];

const HAIR_STYLE_RULES: Array<{ value: HairStyle; words: string[] }> = [
  { value: 'buns', words: ['bun', 'buns', 'updo', 'twin buns', 'topknot'] },
  { value: 'curly', words: ['curly', 'curls', 'wavy', 'afro', 'textured'] },
  { value: 'bob', words: ['bob', 'shoulder-length', 'chin-length'] },
  { value: 'swept', words: ['swept', 'slick', 'parted', 'side part', 'pompadour'] },
  { value: 'short', words: ['short', 'cropped', 'buzz', 'pixie', 'neat'] },
  { value: 'layered', words: ['layered', 'long', 'flowing', 'bangs', 'shaggy'] },
];

const CLOTHING_RULES: Array<{ value: ClothingStyle; words: string[] }> = [
  { value: 'turtleneck', words: ['turtleneck', 'rollneck', 'high neck'] },
  { value: 'jacket', words: ['jacket', 'coat', 'blazer', 'suit', 'trench'] },
  { value: 'tunic', words: ['tunic', 'hoodie', 'poncho', 'robe', 'cloak'] },
  { value: 'collar', words: ['collar', 'shirt', 'blouse', 'button-up', 'uniform'] },
  { value: 'sweater', words: ['sweater', 'knit', 'jumper', 'cardigan', 'pullover'] },
];

const ACCESSORY_RULES: Array<{ value: AccessoryType; words: string[] }> = [
  { value: 'headphones', words: ['headphones', 'headset', 'earphones'] },
  { value: 'glasses', words: ['glasses', 'spectacles', 'frames', 'eyewear'] },
  { value: 'scarf', words: ['scarf', 'muffler', 'neckwrap'] },
  { value: 'collarPin', words: ['pin', 'brooch', 'badge', 'emblem', 'lapel'] },
  { value: 'none', words: ['no glasses', 'no accessory', 'bare'] },
];

const BODY_RULES: Array<{ value: BodyType; words: string[]; shoulder: number; neck: number }> = [
  { value: 'broad', words: ['broad', 'muscular', 'athletic', 'sturdy', 'wide shoulders'], shoulder: 1.16, neck: 0.96 },
  { value: 'slim', words: ['slim', 'slender', 'lean', 'lithe', 'narrow'], shoulder: 0.89, neck: 1.1 },
  { value: 'compact', words: ['compact', 'petite', 'chibi', 'small', 'cute'], shoulder: 0.92, neck: 0.84 },
  { value: 'balanced', words: ['balanced', 'medium', 'average'], shoulder: 1.0, neck: 1.0 },
];

const FACE_RULES: Array<{ value: FaceStructure; words: string[]; jaw: number }> = [
  { value: 'square', words: ['square jaw', 'square face', 'chiseled', 'strong jaw'], jaw: 1.12 },
  { value: 'angular', words: ['angular', 'sharp face', 'sculpted', 'diamond'], jaw: 0.94 },
  { value: 'round', words: ['round face', 'soft face', 'cheeks'], jaw: 1.06 },
  { value: 'heart', words: ['heart face', 'pointed chin', 'delicate chin'], jaw: 0.88 },
  { value: 'oval', words: ['oval face', 'oval'], jaw: 0.98 },
];

const SPECIES_RULES: Array<{ id: string; words: string[] }> = [
  { id: 'frog', words: ['frog', 'toad', 'amphibian', 'tadpole', 'bullfrog'] },
  { id: 'raccoon', words: ['raccoon', 'trash panda', 'bandit', 'tanuki'] },
  { id: 'triangleAlien', words: ['triangle alien', 'triangle', 'prism alien', 'pyramid', 'alien'] },
  { id: 'abstractOrb', words: ['orb', 'sphere', 'aether', 'floating eye', 'cyclops'] },
  { id: 'blobSprite', words: ['slime', 'blob', 'goo', 'gel', 'amorphous', 'jelly'] },
  { id: 'humanoid', words: ['human', 'humanoid', 'person'] },
];

function extractColorBeforeKeyword(text: string, targets: string[]): string | null {
  const colorKeys = Object.keys(COLOR_MAP).sort((a, b) => b.length - a.length);
  for (const target of targets) {
    const escapedTarget = target.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(?:^|\\b)(${colorKeys.join('|')})(?:[-\\s]+[a-z]+){0,2}\\s+${escapedTarget}\\b`, 'i');
    const match = text.match(regex);
    if (match) {
      return COLOR_MAP[match[1].toLowerCase()] ?? null;
    }
    const postRegex = new RegExp(`\\b${escapedTarget}\\s+(?:is|in|of)?\\s*(${colorKeys.join('|')})\\b`, 'i');
    const postMatch = text.match(postRegex);
    if (postMatch) {
      return COLOR_MAP[postMatch[1].toLowerCase()] ?? null;
    }
  }
  return null;
}

function hasAnyWord(text: string, words: string[]): boolean {
  return words.some((w) => text.includes(w));
}

export function mapDescriptionToAvatar(
  description: string,
  baseProfile: AvatarProfile
): MapPromptResult {
  const trimmed = description.trim();
  const next = cloneProfile(baseProfile);
  if (!trimmed) {
    return { profile: next, changes: [] };
  }

  const lower = trimmed.toLowerCase();
  const changes: string[] = [];
  next.visual.description = trimmed;
  next.updatedAt = new Date().toISOString();

  // Species detection (applied before color/style overrides so user tints win)
  for (const rule of SPECIES_RULES) {
    if (hasAnyWord(lower, rule.words)) {
      const sp = BUILTIN_SPECIES.find((b) => b.id === rule.id);
      if (sp) {
        next.visual.species = cloneSpecies(sp);
        if (sp.defaultPalette) {
          next.visual.palette = { ...sp.defaultPalette };
        }
        changes.push(`Species -> ${sp.name}`);
      }
      break;
    }
  }

  // Optional body/creature color override (e.g. "purple frog", "orange alien")
  const creatureHex = extractColorBeforeKeyword(lower, [
    'frog',
    'toad',
    'raccoon',
    'alien',
    'triangle',
    'orb',
    'slime',
    'blob',
    'creature',
  ]);
  if (creatureHex) {
    next.visual.palette.skin = creatureHex;
    next.visual.palette.skinShadow = adjustHex(creatureHex, -34);
    next.visual.palette.primaryCloth = adjustHex(creatureHex, -18);
    next.visual.palette.secondaryCloth = adjustHex(creatureHex, -46);
    changes.push(`Creature color -> ${creatureHex}`);
  }

  // Art style
  for (const rule of STYLE_RULES) {
    if (hasAnyWord(lower, rule.words)) {
      if (next.visual.style !== rule.value) {
        next.visual.style = rule.value;
        changes.push(`Style -> ${rule.value}`);
      }
      break;
    }
  }

  // Hair style
  for (const rule of HAIR_STYLE_RULES) {
    if (hasAnyWord(lower, rule.words)) {
      next.visual.hairStyle = rule.value;
      changes.push(`Hair -> ${rule.value}`);
      break;
    }
  }

  // Clothing
  for (const rule of CLOTHING_RULES) {
    if (hasAnyWord(lower, rule.words)) {
      next.visual.clothing = rule.value;
      changes.push(`Outfit -> ${rule.value}`);
      break;
    }
  }

  // Accessory
  for (const rule of ACCESSORY_RULES) {
    if (hasAnyWord(lower, rule.words)) {
      next.visual.accessory = rule.value;
      changes.push(`Accessory -> ${rule.value}`);
      break;
    }
  }

  // Body type
  for (const rule of BODY_RULES) {
    if (hasAnyWord(lower, rule.words)) {
      next.visual.bodyType = rule.value;
      next.visual.proportions.shoulderWidth = rule.shoulder;
      next.visual.proportions.neckLength = rule.neck;
      changes.push(`Body -> ${rule.value}`);
      break;
    }
  }

  // Face structure
  for (const rule of FACE_RULES) {
    if (hasAnyWord(lower, rule.words)) {
      next.visual.faceStructure = rule.value;
      next.visual.proportions.jawWidth = rule.jaw;
      changes.push(`Face -> ${rule.value}`);
      break;
    }
  }

  // Skin tone
  for (const tone of SKIN_TONES) {
    if (hasAnyWord(lower, tone.words)) {
      next.visual.palette.skin = tone.skin;
      next.visual.palette.skinShadow = tone.shadow;
      changes.push(`Skin -> ${tone.label}`);
      break;
    }
  }

  // Hair color
  const hairHex = extractColorBeforeKeyword(lower, ['hair', 'curls', 'bob', 'locks', 'bangs', 'bun', 'buns']);
  if (hairHex) {
    next.visual.palette.hair = hairHex;
    next.visual.palette.hairHighlight = adjustHex(hairHex, 42);
    changes.push(`Hair color -> ${hairHex}`);
  }

  // Eye color
  const eyeHex = extractColorBeforeKeyword(lower, ['eyes', 'iris', 'gaze']);
  if (eyeHex) {
    next.visual.palette.eyes = eyeHex;
    changes.push(`Eye color -> ${eyeHex}`);
  }

  // Outfit color
  const clothHex = extractColorBeforeKeyword(lower, [
    'jacket',
    'coat',
    'sweater',
    'knit',
    'turtleneck',
    'shirt',
    'collar',
    'tunic',
    'hoodie',
    'robe',
    'cloak',
    'blazer',
    'suit',
    'outfit',
  ]);
  if (clothHex) {
    next.visual.palette.primaryCloth = clothHex;
    next.visual.palette.secondaryCloth = adjustHex(clothHex, -26);
    next.visual.palette.accent = adjustHex(clothHex, 64);
    changes.push(`Outfit color -> ${clothHex}`);
  }

  // Personality & Voice hints
  if (hasAnyWord(lower, ['calm', 'composed', 'stoic', 'quiet', 'serious', 'wise'])) {
    next.personality.traits.composure = 92;
    next.personality.traits.energy = 42;
    next.voice.rate = 0.92;
    next.voice.cadence = 'measured';
    next.movement.idleSpeed = 0.78;
    changes.push('Personality -> composed / measured voice');
  } else if (hasAnyWord(lower, ['cheerful', 'energetic', 'bright', 'playful', 'lively', 'friendly'])) {
    next.personality.traits.energy = 88;
    next.personality.traits.warmth = 90;
    next.voice.rate = 1.08;
    next.voice.pitch = Math.min(1.5, next.voice.pitch + 0.08);
    next.voice.cadence = 'brisk';
    next.movement.idleSpeed = 1.2;
    changes.push('Personality -> energetic / warm voice');
  } else if (hasAnyWord(lower, ['curious', 'inquisitive', 'analytical', 'clever'])) {
    next.personality.traits.curiosity = 94;
    next.personality.defaultEmotion = 'curious';
    changes.push('Personality -> curious');
  }

  if (changes.length === 0) {
    // Deterministic lightweight accent nudge so prompt still records meaningful feedback
    next.visual.description = trimmed;
    changes.push('Saved description metadata (no new trait keywords matched)');
  }

  return { profile: next, changes };
}
