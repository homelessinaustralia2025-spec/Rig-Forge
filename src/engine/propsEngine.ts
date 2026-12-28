import { clamp } from './rigEngine';
import type {
  AvatarProfile,
  AvatarProportions,
  EquippedPropsState,
  PropSlotId,
  SpeciesDefinition,
} from './types';

export type PropCompatibilityKind = 'native' | 'adapted' | 'floating';

export interface PropItemSpec {
  id: string;
  slot: PropSlotId;
  label: string;
  tagline: string;
  recommendedSpecies?: string[];
  accentTint?: string;
}

export interface PropSlotMeta {
  id: PropSlotId;
  label: string;
  shortLabel: string;
  description: string;
}

export interface PropSlotAnchor {
  slot: PropSlotId;
  x: number;
  y: number;
  scale: number;
  rotation: number;
  compatibility: PropCompatibilityKind;
  note: string;
}

export const PROP_SLOTS: PropSlotMeta[] = [
  { id: 'head', label: 'Headwear', shortLabel: 'Head', description: 'Hats, crowns, sprouts, and halos mounted to the head bone.' },
  { id: 'face', label: 'Eyewear & Face', shortLabel: 'Face', description: 'Specs, visors, monocles, and patches fitted to eye sockets.' },
  { id: 'neck', label: 'Neck & Collar', shortLabel: 'Neck', description: 'Bandanas, bowties, bell collars, and glowing pendants.' },
  { id: 'back', label: 'Back & Cape', shortLabel: 'Back', description: 'Capes, moss cloaks, jetpacks, and wings layered behind the torso.' },
  { id: 'hand', label: 'Held / Orbit Prop', shortLabel: 'Hand', description: 'Lanterns, mugs, wands, and crystals attached to limb or orbit anchor.' },
  { id: 'aura', label: 'Aura Ring', shortLabel: 'Aura', description: 'Orbiting fireflies, arcane rings, and drifting musical notes.' },
];

export const PROP_CATALOG: PropItemSpec[] = [
  // HEAD
  { id: 'sprout', slot: 'head', label: 'Leaf Sprout', tagline: 'Tiny botanical twin-leaf shoot with gentle wobble.', recommendedSpecies: ['frog', 'blobSprite', 'platypus', 'bird'] },
  { id: 'crown', slot: 'head', label: 'Star Crown', tagline: 'Compact gilded crown perched between ears or apex.', recommendedSpecies: ['humanoid', 'frog', 'raccoon', 'cat'] },
  { id: 'beanie', slot: 'head', label: 'Knit Beanie', tagline: 'Warm folded knit cap with a soft pom top.', recommendedSpecies: ['humanoid', 'raccoon', 'cat'] },
  { id: 'wizardHat', slot: 'head', label: 'Arcane Hat', tagline: 'Pointed star-trimmed scholar hat with curved brim.', recommendedSpecies: ['humanoid', 'frog', 'raccoon', 'cat', 'platypus'] },
  { id: 'halo', slot: 'head', label: 'Aether Halo', tagline: 'Levitating luminous ring hovering above the crown.', recommendedSpecies: ['triangleAlien', 'abstractOrb', 'ibis'] },

  // FACE
  { id: 'roundSpecs', slot: 'face', label: 'Round Specs', tagline: 'Classic wire-rimmed frames adapted to eye spacing.', recommendedSpecies: ['humanoid', 'frog', 'raccoon', 'blobSprite', 'cat', 'platypus', 'bird'] },
  { id: 'cyberVisor', slot: 'face', label: 'Cyber Visor', tagline: 'Translucent wrap-around HUD visor band.', recommendedSpecies: ['triangleAlien', 'humanoid', 'raccoon', 'ibis'] },
  { id: 'monocle', slot: 'face', label: 'Brass Monocle', tagline: 'Single lens with fine hanging chain.', recommendedSpecies: ['humanoid', 'frog', 'raccoon', 'ibis', 'platypus'] },
  { id: 'bandaid', slot: 'face', label: 'Cheek Patch', tagline: 'Playful cross-taped plaster on the cheek.', recommendedSpecies: ['humanoid', 'raccoon', 'frog', 'blobSprite', 'cat'] },

  // NECK
  { id: 'bandana', slot: 'neck', label: 'Trail Bandana', tagline: 'Knotted triangular scarf ideal for explorers.', recommendedSpecies: ['raccoon', 'frog', 'humanoid', 'platypus', 'cat'] },
  { id: 'bowtie', slot: 'neck', label: 'Crisp Bowtie', tagline: 'Structured bow with center knot accent.', recommendedSpecies: ['humanoid', 'frog', 'raccoon', 'platypus', 'bird', 'ibis'] },
  { id: 'bellCollar', slot: 'neck', label: 'Bell Collar', tagline: 'Fitted band carrying a round brass charm bell.', recommendedSpecies: ['raccoon', 'frog', 'blobSprite', 'cat'] },
  { id: 'pendant', slot: 'neck', label: 'Glow Pendant', tagline: 'Fine cord with a glowing geometric shard.', recommendedSpecies: ['triangleAlien', 'abstractOrb', 'humanoid', 'cat'] },

  // BACK
  { id: 'cape', slot: 'back', label: 'Hero Cape', tagline: 'Sweeping cloth mantle that billows behind the torso.', recommendedSpecies: ['humanoid', 'raccoon', 'cat', 'ibis'] },
  { id: 'leafCloak', slot: 'back', label: 'Moss Cloak', tagline: 'Organic scalloped leaf mantle for forest kin.', recommendedSpecies: ['frog', 'blobSprite', 'platypus'] },
  { id: 'jetpack', slot: 'back', label: 'Mini Jetpack', tagline: 'Twin-thruster pack with warm exhaust glow.', recommendedSpecies: ['raccoon', 'humanoid', 'triangleAlien', 'platypus'] },
  { id: 'wings', slot: 'back', label: 'Sprite Wings', tagline: 'Translucent twin wings with subtle vein sheen.', recommendedSpecies: ['abstractOrb', 'triangleAlien', 'frog', 'cat'] },

  // HAND
  { id: 'lantern', slot: 'hand', label: 'Paper Lantern', tagline: 'Warm swinging lantern with golden glow.', recommendedSpecies: ['frog', 'raccoon', 'humanoid', 'cat'] },
  { id: 'mug', slot: 'hand', label: 'Cocoa Mug', tagline: 'Steaming ceramic mug with cute handle.', recommendedSpecies: ['raccoon', 'humanoid', 'cat', 'platypus'] },
  { id: 'wand', slot: 'hand', label: 'Star Wand', tagline: 'Slender baton topped with a radiant four-point star.', recommendedSpecies: ['humanoid', 'blobSprite', 'frog', 'bird'] },
  { id: 'crystal', slot: 'hand', label: 'Prism Crystal', tagline: 'Faceted levitating crystal attuned to palette accent.', recommendedSpecies: ['triangleAlien', 'abstractOrb', 'ibis'] },

  // AURA
  { id: 'fireflies', slot: 'aura', label: 'Orbit Fireflies', tagline: 'Cluster of warm glowing motes circling softly.', recommendedSpecies: ['frog', 'blobSprite', 'raccoon', 'platypus'] },
  { id: 'runeRing', slot: 'aura', label: 'Arcane Ring', tagline: 'Tilted dashed orbital band with glyph ticks.', recommendedSpecies: ['triangleAlien', 'abstractOrb', 'cat'] },
  { id: 'notes', slot: 'aura', label: 'Drift Notes', tagline: 'Floating music notes bobbing gently around the head.', recommendedSpecies: ['humanoid', 'raccoon', 'frog', 'bird', 'cat'] },
];

export const PROP_TINT_SWATCHES: Array<{ id: string; label: string; color: string }> = [
  { id: 'accent', label: 'Match Palette', color: '' },
  { id: 'amber', label: 'Warm Gold', color: '#E8B85C' },
  { id: 'coral', label: 'Coral Clay', color: '#E07A5F' },
  { id: 'mint', label: 'Sage Mint', color: '#6EC4A7' },
  { id: 'cobalt', label: 'Signal Blue', color: '#5A8FF0' },
  { id: 'plum', label: 'Dusk Plum', color: '#9F7AEA' },
];

export const DEFAULT_EQUIPPED_PROPS: EquippedPropsState = {
  slots: {},
  tintColor: '',
  scale: 1.0,
  springLag: true,
};

export function resolveEquippedProps(profile?: AvatarProfile): EquippedPropsState {
  const raw = profile?.props;
  if (!raw) {
    return {
      slots: {},
      tintColor: '',
      scale: 1.0,
      springLag: true,
    };
  }
  const cleanSlots: Partial<Record<PropSlotId, string>> = {};
  for (const s of PROP_SLOTS) {
    const val = raw.slots?.[s.id];
    if (typeof val === 'string' && PROP_CATALOG.some((item) => item.id === val && item.slot === s.id)) {
      cleanSlots[s.id] = val;
    }
  }
  return {
    slots: cleanSlots,
    tintColor: typeof raw.tintColor === 'string' ? raw.tintColor.trim() : '',
    scale: clamp(Number.isFinite(raw.scale) ? Number(raw.scale.toFixed(2)) : 1.0, 0.7, 1.35),
    springLag: raw.springLag !== false,
  };
}

export function getPropById(id?: string): PropItemSpec | undefined {
  if (!id) return undefined;
  return PROP_CATALOG.find((item) => item.id === id);
}

export function getPropsForSlot(slot: PropSlotId): PropItemSpec[] {
  return PROP_CATALOG.filter((item) => item.slot === slot);
}

export function countEquippedProps(state?: EquippedPropsState): number {
  if (!state?.slots) return 0;
  return Object.values(state.slots).filter((v): v is string => typeof v === 'string' && v.length > 0).length;
}

export function getPropColor(state: EquippedPropsState, fallbackAccent: string): string {
  return state.tintColor && state.tintColor.length > 0 ? state.tintColor : fallbackAccent;
}

export function getSlotAnchor(
  species: SpeciesDefinition,
  slot: PropSlotId,
  proportions?: Partial<AvatarProportions>
): PropSlotAnchor {
  const rig = species.rig;
  const eyeSpacing = proportions?.eyeSpacing ?? 1.0;
  const jawWidth = proportions?.jawWidth ?? 1.0;
  const shoulderW = proportions?.shoulderWidth ?? 1.0;

  if (species.bodyPlan === 'humanoid') {
    switch (slot) {
      case 'head':
        return { slot, x: 0, y: -66, scale: 1.0, rotation: 0, compatibility: 'native', note: 'Fitted to humanoid crown.' };
      case 'face':
        return { slot, x: 0, y: -8, scale: Math.max(0.85, Math.min(1.25, eyeSpacing)), rotation: 0, compatibility: 'native', note: 'Aligned to eye bridge.' };
      case 'neck':
        return { slot, x: 0, y: -46, scale: 1.0, rotation: 0, compatibility: 'native', note: 'Rests along collarbone.' };
      case 'back':
        return { slot, x: 0, y: -12, scale: Math.max(0.9, Math.min(1.2, shoulderW)), rotation: 0, compatibility: 'native', note: 'Layered behind shoulders.' };
      case 'hand':
        return { slot, x: 88 * shoulderW, y: 30, scale: 0.96, rotation: 0, compatibility: 'native', note: 'Held at right arm anchor.' };
      case 'aura':
        return { slot, x: 0, y: -76, scale: 1.08, rotation: 0, compatibility: 'native', note: 'Orbits head and shoulders.' };
    }
  }

  if (species.id === 'frog' || species.silhouette === 'frog') {
    switch (slot) {
      case 'head':
        return { slot, x: 0, y: -66 * rig.headH, scale: 0.98, rotation: 0, compatibility: 'adapted', note: 'Perched between turret eyes.' };
      case 'face':
        return { slot, x: 0, y: rig.eyeY - 11, scale: 1.28 * Math.max(0.92, eyeSpacing), rotation: 0, compatibility: 'adapted', note: 'Widened for bulging frog eyes.' };
      case 'neck':
        return { slot, x: 0, y: -32 * rig.torsoH, scale: 1.08, rotation: 0, compatibility: 'adapted', note: 'Wraps above wide vocal sac.' };
      case 'back':
        return { slot, x: 0, y: -4 * rig.torsoH, scale: 1.12, rotation: 0, compatibility: 'native', note: 'Draped behind compact back.' };
      case 'hand':
        return { slot, x: 92 * rig.torsoW, y: -4 * rig.torsoH, scale: 0.94, rotation: -6, compatibility: 'adapted', note: 'Held near right webbed foot.' };
      case 'aura':
        return { slot, x: 0, y: -34 * rig.torsoH, scale: 1.05, rotation: 0, compatibility: 'native', note: 'Orbits amphibian silhouette.' };
    }
  }

  if (species.id === 'raccoon' || species.silhouette === 'raccoon') {
    switch (slot) {
      case 'head':
        return { slot, x: 0, y: -58 * rig.headH, scale: 0.9, rotation: -4, compatibility: 'adapted', note: 'Tucked neatly between round ears.' };
      case 'face':
        return { slot, x: 0, y: rig.eyeY, scale: 1.08 * Math.max(0.9, eyeSpacing), rotation: 0, compatibility: 'native', note: 'Frames bandit mask and eyes.' };
      case 'neck':
        return { slot, x: 0, y: -36 * rig.torsoH, scale: 1.0, rotation: 0, compatibility: 'native', note: 'Snug collar beneath muzzle.' };
      case 'back':
        return { slot, x: 0, y: -8 * rig.torsoH, scale: 1.14, rotation: 0, compatibility: 'native', note: 'Clears the striped ringed tail.' };
      case 'hand':
        return { slot, x: 66 * rig.torsoW, y: 16 * rig.torsoH, scale: 0.92, rotation: 4, compatibility: 'native', note: 'Gripped beside right paw.' };
      case 'aura':
        return { slot, x: 0, y: -48 * rig.torsoH, scale: 1.06, rotation: 0, compatibility: 'native', note: 'Circles ears and torso.' };
    }
  }

  if (species.id === 'triangleAlien' || species.silhouette === 'triangle') {
    switch (slot) {
      case 'head':
        return { slot, x: 0, y: -84 * rig.headH, scale: 0.86, rotation: 0, compatibility: 'floating', note: 'Hovers cleanly above prism apex.' };
      case 'face':
        return { slot, x: 0, y: rig.eyeY + 6, scale: 0.98 * Math.max(0.9, jawWidth), rotation: 0, compatibility: 'adapted', note: 'Fitted across lower triad eyes.' };
      case 'neck':
        return { slot, x: 0, y: -22 * rig.torsoH, scale: 0.92, rotation: 0, compatibility: 'floating', note: 'Suspended below triangle base.' };
      case 'back':
        return { slot, x: 0, y: -12 * rig.torsoH, scale: 1.02, rotation: 0, compatibility: 'native', note: 'Fans radially behind prism.' };
      case 'hand':
        return { slot, x: 96 * rig.torsoW, y: -10 * rig.torsoH, scale: 0.88, rotation: 0, compatibility: 'floating', note: 'Orbits beside floating hand orb.' };
      case 'aura':
        return { slot, x: 0, y: -42 * rig.torsoH, scale: 1.12, rotation: 0, compatibility: 'native', note: 'Resonates around triangle chassis.' };
    }
  }

  if (species.id === 'abstractOrb' || species.silhouette === 'orb') {
    switch (slot) {
      case 'head':
        return { slot, x: 0, y: -64 * rig.headH, scale: 0.88, rotation: 0, compatibility: 'floating', note: 'Floats in zero-G above sphere.' };
      case 'face':
        return { slot, x: 0, y: rig.eyeY, scale: 1.0, rotation: 0, compatibility: 'adapted', note: 'Conforms to cyclops/orb face.' };
      case 'neck':
        return { slot, x: 0, y: 20 * rig.torsoH, scale: 0.96, rotation: 0, compatibility: 'floating', note: 'Orbits lower hemisphere.' };
      case 'back':
        return { slot, x: 0, y: -8 * rig.torsoH, scale: 1.06, rotation: 0, compatibility: 'floating', note: 'Radiates behind floating core.' };
      case 'hand':
        return { slot, x: 88 * rig.torsoW, y: -14 * rig.torsoH, scale: 0.86, rotation: 0, compatibility: 'floating', note: 'Bound to outer orbital track.' };
      case 'aura':
        return { slot, x: 0, y: -26 * rig.torsoH, scale: 1.15, rotation: 0, compatibility: 'native', note: 'Syncs with Aether Orb drift.' };
    }
  }

  if (species.id === 'cat' || species.silhouette === 'cat') {
    switch (slot) {
      case 'head':
        return { slot, x: 0, y: -58 * rig.headH, scale: 0.88, rotation: -3, compatibility: 'adapted', note: 'Perched neatly between pointed cat ears.' };
      case 'face':
        return { slot, x: 0, y: rig.eyeY, scale: 1.04 * Math.max(0.9, eyeSpacing), rotation: 0, compatibility: 'native', note: 'Frames feline eyes cleanly above whiskers.' };
      case 'neck':
        return { slot, x: 0, y: -38 * rig.torsoH, scale: 0.94, rotation: 0, compatibility: 'native', note: 'Snug collar for bells or bandanas.' };
      case 'back':
        return { slot, x: 0, y: -8 * rig.torsoH, scale: 1.02, rotation: 0, compatibility: 'native', note: 'Draped cleanly behind curled tail.' };
      case 'hand':
        return { slot, x: 64 * rig.torsoW, y: 18 * rig.torsoH, scale: 0.88, rotation: 3, compatibility: 'native', note: 'Held beside front cat paw.' };
      case 'aura':
        return { slot, x: 0, y: -46 * rig.torsoH, scale: 1.04, rotation: 0, compatibility: 'native', note: 'Circles pointed ears and curled tail.' };
    }
  }

  if (species.id === 'platypus' || species.silhouette === 'platypus') {
    switch (slot) {
      case 'head':
        return { slot, x: 0, y: -52 * rig.headH, scale: 0.98, rotation: 0, compatibility: 'native', note: 'Cleanly seated on smooth rounded crown.' };
      case 'face':
        return { slot, x: 0, y: rig.eyeY, scale: 1.16 * Math.max(0.92, eyeSpacing), rotation: 0, compatibility: 'adapted', note: 'Widened above broad duck bill.' };
      case 'neck':
        return { slot, x: 0, y: -30 * rig.torsoH, scale: 1.1, rotation: 0, compatibility: 'adapted', note: 'Fitted around plump billabong torso.' };
      case 'back':
        return { slot, x: 0, y: -4 * rig.torsoH, scale: 1.12, rotation: 0, compatibility: 'native', note: 'Clears wide cross-hatched paddle tail.' };
      case 'hand':
        return { slot, x: 78 * rig.torsoW, y: 12 * rig.torsoH, scale: 0.92, rotation: -4, compatibility: 'adapted', note: 'Resting beside webbed paw.' };
      case 'aura':
        return { slot, x: 0, y: -38 * rig.torsoH, scale: 1.08, rotation: 0, compatibility: 'native', note: 'Orbits semi-aquatic silhouette.' };
    }
  }

  if (species.id === 'bird' || species.silhouette === 'bird') {
    switch (slot) {
      case 'head':
        return { slot, x: 0, y: -62 * rig.headH, scale: 0.84, rotation: 4, compatibility: 'adapted', note: 'Jauntily tilted alongside parrot crest.' };
      case 'face':
        return { slot, x: 0, y: rig.eyeY, scale: 0.98 * Math.max(0.9, eyeSpacing), rotation: 0, compatibility: 'adapted', note: 'Aligned above hooked parrot beak.' };
      case 'neck':
        return { slot, x: 0, y: -34 * rig.torsoH, scale: 0.92, rotation: 0, compatibility: 'native', note: 'Rests smoothly over parrot chest.' };
      case 'back':
        return { slot, x: 0, y: -6 * rig.torsoH, scale: 0.98, rotation: 0, compatibility: 'adapted', note: 'Layered cleanly over fan tail feathers.' };
      case 'hand':
        return { slot, x: 72 * rig.torsoW, y: 10 * rig.torsoH, scale: 0.86, rotation: 6, compatibility: 'adapted', note: 'Held at wingtip perch anchor.' };
      case 'aura':
        return { slot, x: 0, y: -46 * rig.torsoH, scale: 1.04, rotation: 0, compatibility: 'native', note: 'Circles parrot crest and wings.' };
    }
  }

  if (species.id === 'ibis' || species.silhouette === 'ibis') {
    switch (slot) {
      case 'head':
        return { slot, x: 0, y: -56 * rig.headH, scale: 0.82, rotation: -5, compatibility: 'adapted', note: 'Perched on sleek bald ibis crown.' };
      case 'face':
        return { slot, x: 0, y: rig.eyeY, scale: 0.88 * Math.max(0.9, eyeSpacing), rotation: 0, compatibility: 'adapted', note: 'Clears long downward-curved bin-chicken beak.' };
      case 'neck':
        return { slot, x: 0, y: -36 * rig.torsoH, scale: 0.96, rotation: 0, compatibility: 'native', note: 'Contrasts cleanly against white plumage.' };
      case 'back':
        return { slot, x: 0, y: -6 * rig.torsoH, scale: 1.06, rotation: 0, compatibility: 'native', note: 'Rides above black-tipped bustle tail.' };
      case 'hand':
        return { slot, x: 78 * rig.torsoW, y: 14 * rig.torsoH, scale: 0.9, rotation: -3, compatibility: 'adapted', note: 'Carried beside right ibis wing.' };
      case 'aura':
        return { slot, x: 0, y: -42 * rig.torsoH, scale: 1.06, rotation: 0, compatibility: 'native', note: 'Halos Australia’s finest bin chicken.' };
    }
  }

  if (species.id === 'jellyfish' || species.silhouette === 'jellyfish') {
    switch (slot) {
      case 'head':
        return { slot, x: 0, y: -60 * rig.headH, scale: 0.96, rotation: 0, compatibility: 'floating', note: 'Floats softly atop translucent bell dome.' };
      case 'face':
        return { slot, x: 0, y: rig.eyeY, scale: 1.04 * Math.max(0.9, eyeSpacing), rotation: 0, compatibility: 'adapted', note: 'Suspended smoothly inside glassy bell face.' };
      case 'neck':
        return { slot, x: 0, y: 16 * rig.torsoH, scale: 1.02, rotation: 0, compatibility: 'floating', note: 'Orbits along scalloped bell mantle.' };
      case 'back':
        return { slot, x: 0, y: -18 * rig.torsoH, scale: 1.08, rotation: 0, compatibility: 'floating', note: 'Drifts behind translucent jellyfish dome.' };
      case 'hand':
        return { slot, x: 88 * rig.torsoW, y: 10 * rig.torsoH, scale: 0.88, rotation: 6, compatibility: 'floating', note: 'Tangled playfully near outer tentacle.' };
      case 'aura':
        return { slot, x: 0, y: -28 * rig.torsoH, scale: 1.18, rotation: 0, compatibility: 'native', note: 'Pulses with bioluminescent currents.' };
    }
  }

  if (species.id === 'moth' || species.silhouette === 'moth') {
    switch (slot) {
      case 'head':
        return { slot, x: 0, y: -58 * rig.headH, scale: 0.86, rotation: 0, compatibility: 'adapted', note: 'Tucked between feathery moth antennae.' };
      case 'face':
        return { slot, x: 0, y: rig.eyeY, scale: 1.02 * Math.max(0.9, eyeSpacing), rotation: 0, compatibility: 'native', note: 'Fitted cleanly over bright nocturnal eyes.' };
      case 'neck':
        return { slot, x: 0, y: -32 * rig.torsoH, scale: 1.02, rotation: 0, compatibility: 'native', note: 'Rests atop fluffy cream thorax ruff.' };
      case 'back':
        return { slot, x: 0, y: -8 * rig.torsoH, scale: 1.04, rotation: 0, compatibility: 'adapted', note: 'Layered cleanly behind luna moth wings.' };
      case 'hand':
        return { slot, x: 76 * rig.torsoW, y: 8 * rig.torsoH, scale: 0.86, rotation: -4, compatibility: 'floating', note: 'Orbits gently beside fluttering forewing.' };
      case 'aura':
        return { slot, x: 0, y: -42 * rig.torsoH, scale: 1.12, rotation: 0, compatibility: 'native', note: 'Draws soft moth glow motes.' };
    }
  }

  if (species.id === 'bat' || species.silhouette === 'bat') {
    switch (slot) {
      case 'head':
        return { slot, x: 0, y: -56 * rig.headH, scale: 0.82, rotation: -3, compatibility: 'adapted', note: 'Seated neatly between tall nocturnal ears.' };
      case 'face':
        return { slot, x: 0, y: rig.eyeY, scale: 1.04 * Math.max(0.9, eyeSpacing), rotation: 0, compatibility: 'native', note: 'Aligned above muzzle and tiny fangs.' };
      case 'neck':
        return { slot, x: 0, y: -32 * rig.torsoH, scale: 0.96, rotation: 0, compatibility: 'native', note: 'Snug beneath folded wing collar.' };
      case 'back':
        return { slot, x: 0, y: -10 * rig.torsoH, scale: 1.02, rotation: 0, compatibility: 'adapted', note: 'Tucked cleanly behind scalloped bat wings.' };
      case 'hand':
        return { slot, x: 74 * rig.torsoW, y: 12 * rig.torsoH, scale: 0.86, rotation: 4, compatibility: 'adapted', note: 'Hooked near right wing thumb claw.' };
      case 'aura':
        return { slot, x: 0, y: -40 * rig.torsoH, scale: 1.08, rotation: 0, compatibility: 'native', note: 'Syncs with sonar-ping rings.' };
    }
  }

  if (species.id === 'centaur' || species.silhouette === 'centaur') {
    switch (slot) {
      case 'head':
        return { slot, x: -24, y: -54 * rig.headH, scale: 0.82, rotation: 0, compatibility: 'native', note: 'Fitted cleanly on upright human rider crown.' };
      case 'face':
        return { slot, x: -24, y: rig.eyeY, scale: 0.86 * Math.max(0.9, eyeSpacing), rotation: 0, compatibility: 'native', note: 'Aligned over woodland ranger eyes.' };
      case 'neck':
        return { slot, x: -24, y: -58 * rig.torsoH, scale: 0.86, rotation: 0, compatibility: 'native', note: 'Drapes along tunic collar.' };
      case 'back':
        return { slot, x: -10, y: -38 * rig.torsoH, scale: 0.98, rotation: -6, compatibility: 'adapted', note: 'Clearance over chestnut equine barrel.' };
      case 'hand':
        return { slot, x: 34, y: -28 * rig.torsoH, scale: 0.82, rotation: -4, compatibility: 'native', note: 'Held in upright human hand.' };
      case 'aura':
        return { slot, x: -4, y: -48 * rig.torsoH, scale: 1.24, rotation: 0, compatibility: 'native', note: 'Frames full centaur horse-and-rider rig.' };
    }
  }

  if (species.id === 'unicorn' || species.silhouette === 'unicorn') {
    switch (slot) {
      case 'head':
        return { slot, x: 0, y: -62 * rig.headH, scale: 0.86, rotation: 4, compatibility: 'adapted', note: 'Offset gently around spiraled horn.' };
      case 'face':
        return { slot, x: 0, y: rig.eyeY, scale: 1.04 * Math.max(0.9, eyeSpacing), rotation: 0, compatibility: 'native', note: 'Positioned smoothly below forehead horn.' };
      case 'neck':
        return { slot, x: 0, y: -32 * rig.torsoH, scale: 0.98, rotation: 0, compatibility: 'native', note: 'Rests beneath flowing pastel mane.' };
      case 'back':
        return { slot, x: 0, y: -8 * rig.torsoH, scale: 1.04, rotation: 0, compatibility: 'native', note: 'Draped behind starlight silhouette.' };
      case 'hand':
        return { slot, x: 76 * rig.torsoW, y: 8 * rig.torsoH, scale: 0.88, rotation: -4, compatibility: 'floating', note: 'Orbits magically beside golden hooves.' };
      case 'aura':
        return { slot, x: 0, y: -44 * rig.torsoH, scale: 1.14, rotation: 0, compatibility: 'native', note: 'Harmonizes with horn spiral glow.' };
    }
  }

  if (species.id === 'vampire' || species.silhouette === 'vampire') {
    switch (slot) {
      case 'head':
        return { slot, x: 0, y: -62 * rig.headH, scale: 0.94, rotation: 0, compatibility: 'native', note: 'Seated on slicked widow’s-peak crown.' };
      case 'face':
        return { slot, x: 0, y: rig.eyeY, scale: 0.98 * Math.max(0.9, eyeSpacing), rotation: 0, compatibility: 'native', note: 'Frames glowing ruby eyes.' };
      case 'neck':
        return { slot, x: 0, y: -42 * rig.torsoH, scale: 0.98, rotation: 0, compatibility: 'native', note: 'Nestles inside upturned velvet cloak collar.' };
      case 'back':
        return { slot, x: 0, y: -12 * rig.torsoH, scale: 1.08, rotation: 0, compatibility: 'adapted', note: 'Blends behind dramatic crimson mantle.' };
      case 'hand':
        return { slot, x: 78 * rig.torsoW, y: 12 * rig.torsoH, scale: 0.92, rotation: 0, compatibility: 'native', note: 'Carried beside pale aristocrat hand.' };
      case 'aura':
        return { slot, x: 0, y: -48 * rig.torsoH, scale: 1.12, rotation: 0, compatibility: 'native', note: 'Drifts with vampire shadow trail.' };
    }
  }

  if (species.id === 'robot' || species.silhouette === 'robot') {
    switch (slot) {
      case 'head':
        return { slot, x: 0, y: -56 * rig.headH, scale: 0.92, rotation: 0, compatibility: 'adapted', note: 'Bolted smoothly atop boxy chassis visor.' };
      case 'face':
        return { slot, x: 0, y: rig.eyeY, scale: 1.08 * Math.max(0.9, eyeSpacing), rotation: 0, compatibility: 'native', note: 'Aligns cleanly with CRT optical strip.' };
      case 'neck':
        return { slot, x: 0, y: -38 * rig.torsoH, scale: 0.98, rotation: 0, compatibility: 'native', note: 'Clamps over articulated neck piston.' };
      case 'back':
        return { slot, x: 0, y: -8 * rig.torsoH, scale: 1.06, rotation: 0, compatibility: 'native', note: 'Mounts flush against steel rear plate.' };
      case 'hand':
        return { slot, x: 84 * rig.torsoW, y: 12 * rig.torsoH, scale: 0.92, rotation: 0, compatibility: 'native', note: 'Gripped securely by mechanical claw.' };
      case 'aura':
        return { slot, x: 0, y: -44 * rig.torsoH, scale: 1.1, rotation: 0, compatibility: 'native', note: 'Orbits twin sensor antennae.' };
    }
  }

  if (species.id === 'dragon' || species.silhouette === 'dragon') {
    switch (slot) {
      case 'head':
        return { slot, x: 0, y: -58 * rig.headH, scale: 0.9, rotation: -3, compatibility: 'adapted', note: 'Perched proudly between swept ivory dragon horns.' };
      case 'face':
        return { slot, x: 0, y: rig.eyeY, scale: 1.06 * Math.max(0.9, eyeSpacing), rotation: 0, compatibility: 'native', note: 'Framed cleanly above warm scaled snout.' };
      case 'neck':
        return { slot, x: 0, y: -34 * rig.torsoH, scale: 1.02, rotation: 0, compatibility: 'native', note: 'Wraps across golden underbelly ridge.' };
      case 'back':
        return { slot, x: 0, y: -12 * rig.torsoH, scale: 1.08, rotation: 0, compatibility: 'adapted', note: 'Clears wide bat-membrane dragon wings.' };
      case 'hand':
        return { slot, x: 76 * rig.torsoW, y: 14 * rig.torsoH, scale: 0.9, rotation: 4, compatibility: 'native', note: 'Clutched beside scaled front claw.' };
      case 'aura':
        return { slot, x: 0, y: -48 * rig.torsoH, scale: 1.16, rotation: 0, compatibility: 'native', note: 'Circles horns, wings, and rising embers.' };
    }
  }

  if (species.id === 'kitsune' || species.silhouette === 'kitsune') {
    switch (slot) {
      case 'head':
        return { slot, x: 0, y: -58 * rig.headH, scale: 0.88, rotation: 2, compatibility: 'adapted', note: 'Nestled neatly between tall shrine-fox ears.' };
      case 'face':
        return { slot, x: 0, y: rig.eyeY, scale: 1.02 * Math.max(0.9, eyeSpacing), rotation: 0, compatibility: 'native', note: 'Aligned below crimson mystic forehead mark.' };
      case 'neck':
        return { slot, x: 0, y: -36 * rig.torsoH, scale: 1.02, rotation: 0, compatibility: 'native', note: 'Rests atop fluffy cream neck ruff.' };
      case 'back':
        return { slot, x: 0, y: -8 * rig.torsoH, scale: 1.06, rotation: 0, compatibility: 'adapted', note: 'Clearance over fanning multi-tail spirit plume.' };
      case 'hand':
        return { slot, x: 68 * rig.torsoW, y: 16 * rig.torsoH, scale: 0.88, rotation: -4, compatibility: 'native', note: 'Held gracefully beside fox paw and foxfire.' };
      case 'aura':
        return { slot, x: 0, y: -46 * rig.torsoH, scale: 1.14, rotation: 0, compatibility: 'native', note: 'Orbits floating kitsune-bi wisps.' };
    }
  }

  if (species.id === 'phoenix' || species.silhouette === 'phoenix') {
    switch (slot) {
      case 'head':
        return { slot, x: 0, y: -62 * rig.headH, scale: 0.86, rotation: 3, compatibility: 'adapted', note: 'Crowned lightly amidst blazing solar plumes.' };
      case 'face':
        return { slot, x: 0, y: rig.eyeY, scale: 1.0 * Math.max(0.9, eyeSpacing), rotation: 0, compatibility: 'adapted', note: 'Fitted cleanly above golden firebird beak.' };
      case 'neck':
        return { slot, x: 0, y: -34 * rig.torsoH, scale: 0.96, rotation: 0, compatibility: 'native', note: 'Contrasts smoothly with ember chest plumage.' };
      case 'back':
        return { slot, x: 0, y: -12 * rig.torsoH, scale: 1.1, rotation: 0, compatibility: 'adapted', note: 'Layered behind sweeping solar fire wings.' };
      case 'hand':
        return { slot, x: 80 * rig.torsoW, y: 10 * rig.torsoH, scale: 0.88, rotation: -6, compatibility: 'floating', note: 'Hovers beside flaming pinion tip.' };
      case 'aura':
        return { slot, x: 0, y: -46 * rig.torsoH, scale: 1.18, rotation: 0, compatibility: 'native', note: 'Blends into radiant solar halo ring.' };
    }
  }

  if (species.id === 'owl' || species.silhouette === 'owl') {
    switch (slot) {
      case 'head':
        return { slot, x: 0, y: -56 * rig.headH, scale: 0.9, rotation: -2, compatibility: 'adapted', note: 'Perches snugly between feathered ear tufts.' };
      case 'face':
        return { slot, x: 0, y: rig.eyeY, scale: 1.12 * Math.max(0.92, eyeSpacing), rotation: 0, compatibility: 'native', note: 'Ideal fit across heart-shaped facial disc.' };
      case 'neck':
        return { slot, x: 0, y: -32 * rig.torsoH, scale: 1.06, rotation: 0, compatibility: 'native', note: 'Drapes over scalloped owl chest.' };
      case 'back':
        return { slot, x: 0, y: -6 * rig.torsoH, scale: 1.08, rotation: 0, compatibility: 'native', note: 'Tucked cleanly behind cozy folded wings.' };
      case 'hand':
        return { slot, x: 74 * rig.torsoW, y: 12 * rig.torsoH, scale: 0.88, rotation: 4, compatibility: 'adapted', note: 'Carried neatly beside perched wing.' };
      case 'aura':
        return { slot, x: 0, y: -42 * rig.torsoH, scale: 1.08, rotation: 0, compatibility: 'native', note: 'Orbits nocturnal owl silhouette.' };
    }
  }

  if (species.id === 'octopus' || species.silhouette === 'octopus') {
    switch (slot) {
      case 'head':
        return { slot, x: 0, y: -60 * rig.headH, scale: 0.98, rotation: -3, compatibility: 'adapted', note: 'Rests playfully atop rounded bulbous mantle.' };
      case 'face':
        return { slot, x: 0, y: rig.eyeY, scale: 1.06 * Math.max(0.92, eyeSpacing), rotation: 0, compatibility: 'native', note: 'Fitted cleanly over wide glossy reef eyes.' };
      case 'neck':
        return { slot, x: 0, y: 12 * rig.torsoH, scale: 1.04, rotation: 0, compatibility: 'adapted', note: 'Banded cleanly above curling tentacle crown.' };
      case 'back':
        return { slot, x: 0, y: -14 * rig.torsoH, scale: 1.06, rotation: 0, compatibility: 'adapted', note: 'Layered behind glowing mantle dome.' };
      case 'hand':
        return { slot, x: 88 * rig.torsoW, y: 16 * rig.torsoH, scale: 0.9, rotation: 8, compatibility: 'adapted', note: 'Curled playfully in outer suction-cup arm.' };
      case 'aura':
        return { slot, x: 0, y: -32 * rig.torsoH, scale: 1.14, rotation: 0, compatibility: 'native', note: 'Floats around bobbing tidepool arms.' };
    }
  }

  if (species.id === 'blobSprite' || species.silhouette === 'blob') {
    switch (slot) {
      case 'head':
        return { slot, x: 0, y: -56 * rig.headH, scale: 0.92, rotation: -3, compatibility: 'adapted', note: 'Nestles into soft jelly dome.' };
      case 'face':
        return { slot, x: 0, y: rig.eyeY, scale: 0.94, rotation: 0, compatibility: 'adapted', note: 'Rests gently on glossy slime.' };
      case 'neck':
        return { slot, x: 0, y: 22 * rig.torsoH, scale: 0.98, rotation: 0, compatibility: 'adapted', note: 'Banded around slime base.' };
      case 'back':
        return { slot, x: 0, y: -4 * rig.torsoH, scale: 0.94, rotation: 0, compatibility: 'adapted', note: 'Anchored behind jelly center.' };
      case 'hand':
        return { slot, x: 76 * rig.torsoW, y: -4 * rig.torsoH, scale: 0.86, rotation: 6, compatibility: 'floating', note: 'Bobbing companion charm (limbless).' };
      case 'aura':
        return { slot, x: 0, y: -24 * rig.torsoH, scale: 1.02, rotation: 0, compatibility: 'native', note: 'Drifts with surface wobble.' };
    }
  }

  // Adaptive fallback for custom sculpted species
  const isFloating = species.bodyPlan === 'floating' || species.bodyPlan === 'geometric';
  const noLimbs = species.limbPlan === 'none';
  switch (slot) {
    case 'head':
      return { slot, x: 0, y: -60 * rig.headH, scale: 0.94, rotation: 0, compatibility: isFloating ? 'floating' : 'adapted', note: `Auto-fitted to ${species.name}'s head height.` };
    case 'face':
      return { slot, x: 0, y: rig.eyeY, scale: clamp(rig.eyeSpacing * 0.96, 0.82, 1.24), rotation: 0, compatibility: 'adapted', note: `Scaled to ${species.name}'s eye spacing.` };
    case 'neck':
      return { slot, x: 0, y: -28 * rig.torsoH, scale: clamp(rig.torsoW * 0.96, 0.8, 1.22), rotation: 0, compatibility: isFloating ? 'floating' : 'adapted', note: `Sized for ${species.name}'s torso width.` };
    case 'back':
      return { slot, x: 0, y: -8 * rig.torsoH, scale: clamp(rig.torsoW, 0.8, 1.25), rotation: 0, compatibility: 'adapted', note: `Layered behind ${species.name}'s silhouette.` };
    case 'hand':
      return { slot, x: 76 * rig.torsoW, y: isFloating ? -8 * rig.torsoH : 12 * rig.torsoH, scale: 0.9, rotation: 0, compatibility: isFloating || noLimbs ? 'floating' : 'adapted', note: isFloating || noLimbs ? 'Orbits beside creature.' : 'Attached near right limb.' };
    case 'aura':
      return { slot, x: 0, y: -36 * rig.torsoH, scale: 1.08, rotation: 0, compatibility: 'native', note: `Circles ${species.name}'s body plan.` };
  }
}

export function getAllSlotAnchors(
  species: SpeciesDefinition,
  proportions?: Partial<AvatarProportions>
): Record<PropSlotId, PropSlotAnchor> {
  return {
    head: getSlotAnchor(species, 'head', proportions),
    face: getSlotAnchor(species, 'face', proportions),
    neck: getSlotAnchor(species, 'neck', proportions),
    back: getSlotAnchor(species, 'back', proportions),
    hand: getSlotAnchor(species, 'hand', proportions),
    aura: getSlotAnchor(species, 'aura', proportions),
  };
}

function seededRand(seed: number): () => number {
  let s = (Math.abs(Math.floor(seed)) || 1337) % 2147483647;
  return () => {
    s = (s * 48271) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function randomizeEquippedProps(species: SpeciesDefinition, seed = Date.now()): EquippedPropsState {
  const rand = seededRand(seed);
  const slots: Partial<Record<PropSlotId, string>> = {};
  const slotProb: Record<PropSlotId, number> = {
    head: 0.85,
    face: 0.55,
    neck: 0.65,
    back: 0.5,
    hand: 0.72,
    aura: 0.45,
  };

  for (const meta of PROP_SLOTS) {
    if (rand() <= slotProb[meta.id]) {
      const options = getPropsForSlot(meta.id);
      const preferred = options.filter((o) => o.recommendedSpecies?.includes(species.id));
      const pool = preferred.length > 0 && rand() < 0.72 ? preferred : options;
      const pick = pool[Math.floor(rand() * pool.length)];
      if (pick) slots[meta.id] = pick.id;
    }
  }

  // Ensure at least 2 props equipped for satisfying randomize clicks
  if (countEquippedProps({ slots, tintColor: '', scale: 1, springLag: true }) < 2) {
    const headPool = getPropsForSlot('head');
    slots.head = headPool[Math.floor(rand() * headPool.length)].id;
    const handPool = getPropsForSlot('hand');
    slots.hand = handPool[Math.floor(rand() * handPool.length)].id;
  }

  const tintChoices = PROP_TINT_SWATCHES.filter((t) => t.color);
  const tintColor = rand() < 0.5 ? '' : tintChoices[Math.floor(rand() * tintChoices.length)].color;
  const scale = Number((0.92 + rand() * 0.22).toFixed(2));

  return {
    slots,
    tintColor,
    scale,
    springLag: true,
  };
}
