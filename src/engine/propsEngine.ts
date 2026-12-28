import { clamp } from './rigEngine';
import type {
  AvatarProfile,
  AvatarProportions,
  EquippedPropsState,
  PropSlotId,
  SpeciesDefinition,
} from './types';

export type PropCompatibilityKind = 'native' | 'adapted' | 'floating';

export type PropTheme = 'cyberpunk' | 'fantasy' | 'horror' | 'scifi' | 'organic';

export type PropFitType =
  | 'fitted'
  | 'mounted'
  | 'draped'
  | 'collar'
  | 'held'
  | 'cradled'
  | 'orbiting'
  | 'floating'
  | 'embedded'
  | 'parasitic';

export interface PropItemSpec {
  id: string;
  slot: PropSlotId;
  label: string;
  tagline: string;
  theme: PropTheme;
  fitType: PropFitType;
  visualPrompt: string;
  recommendedSpecies?: string[];
  accentTint?: string;
  isLegacy?: boolean;
}

export interface PropThemeMeta {
  id: PropTheme;
  label: string;
  shortLabel: string;
  badgeClass: string;
  swatch: string;
}

export interface PropFitTypeMeta {
  id: PropFitType;
  label: string;
  description: string;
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

export const PROP_THEMES: PropThemeMeta[] = [
  { id: 'cyberpunk', label: 'Cyberpunk', shortLabel: 'Cyber', badgeClass: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30', swatch: '#22D3EE' },
  { id: 'fantasy', label: 'Fantasy', shortLabel: 'Fantasy', badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-500/30', swatch: '#F59E0B' },
  { id: 'horror', label: 'Horror', shortLabel: 'Horror', badgeClass: 'bg-rose-500/15 text-rose-300 border-rose-500/30', swatch: '#F43F5E' },
  { id: 'scifi', label: 'Sci-Fi', shortLabel: 'Sci-Fi', badgeClass: 'bg-violet-500/15 text-violet-300 border-violet-500/30', swatch: '#A78BFA' },
  { id: 'organic', label: 'Organic', shortLabel: 'Organic', badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30', swatch: '#34D399' },
];

export const PROP_FIT_TYPES: PropFitTypeMeta[] = [
  { id: 'fitted', label: 'Fitted', description: 'Conforms directly over the head, brow, or facial curve.' },
  { id: 'mounted', label: 'Mounted', description: 'Clamped or bolted to a rigid anchor on the body rig.' },
  { id: 'draped', label: 'Draped', description: 'Hangs loosely with gravity-driven soft fold overhang.' },
  { id: 'collar', label: 'Collar', description: 'Wraps tightly around the throat or neck pivot ring.' },
  { id: 'held', label: 'Held', description: 'Gripped directly by hand, claw, wingtip, or arm socket.' },
  { id: 'cradled', label: 'Cradled', description: 'Cupped or carried delicately beside the limb anchor.' },
  { id: 'orbiting', label: 'Orbiting', description: 'Circles the character continuously along a tilted path.' },
  { id: 'floating', label: 'Floating', description: 'Levitates silently in zero-G with gentle bobbing drift.' },
  { id: 'embedded', label: 'Embedded', description: 'Seated partially flush into brow, cheek, or shell contour.' },
  { id: 'parasitic', label: 'Parasitic', description: 'Sprouts organically outward from the rig like living growth.' },
];

export const PROP_SLOTS: PropSlotMeta[] = [
  { id: 'head', label: 'Headwear', shortLabel: 'Head', description: 'Hats, crowns, sprouts, and halos mounted to the head bone.' },
  { id: 'face', label: 'Eyewear & Face', shortLabel: 'Face', description: 'Specs, visors, monocles, and patches fitted to eye sockets.' },
  { id: 'neck', label: 'Neck & Collar', shortLabel: 'Neck', description: 'Bandanas, bowties, bell collars, and glowing pendants.' },
  { id: 'back', label: 'Back & Cape', shortLabel: 'Back', description: 'Capes, moss cloaks, jetpacks, and wings layered behind the torso.' },
  { id: 'hand', label: 'Held / Orbit Prop', shortLabel: 'Hand', description: 'Lanterns, mugs, wands, and crystals attached to limb or orbit anchor.' },
  { id: 'aura', label: 'Aura Ring', shortLabel: 'Aura', description: 'Orbiting fireflies, arcane rings, and drifting musical notes.' },
];

export const PROP_CATALOG: PropItemSpec[] = [
  // ────────── HEAD (5 legacy + 10 new = 15) ──────────
  {
    id: 'sprout',
    slot: 'head',
    label: 'Leaf Sprout',
    tagline: 'Tiny botanical twin-leaf shoot with gentle wobble.',
    theme: 'organic',
    fitType: 'parasitic',
    visualPrompt: 'Two bright cel-shaded lime sprout leaves curving out from a slender green stem on top of the crown, soft dew highlight bead, clean vector silhouette.',
    recommendedSpecies: ['frog', 'blobSprite', 'platypus', 'bird'],
    isLegacy: true,
  },
  {
    id: 'crown',
    slot: 'head',
    label: 'Star Crown',
    tagline: 'Compact gilded crown perched between ears or apex.',
    theme: 'fantasy',
    fitType: 'mounted',
    visualPrompt: 'Mini ornate five-point golden royal crown inlaid with twin accent gemstones and pearl crest tip, chunky storybook bevels, crisp dark ink outline.',
    recommendedSpecies: ['humanoid', 'frog', 'raccoon', 'cat'],
    isLegacy: true,
  },
  {
    id: 'beanie',
    slot: 'head',
    label: 'Knit Beanie',
    tagline: 'Warm folded knit cap with a soft pom top.',
    theme: 'organic',
    fitType: 'fitted',
    visualPrompt: 'Cozy cuffed ribbed knit winter beanie in accent dye with vertical stitched brim grooves and a fluffy cream pom-pom sphere on top.',
    recommendedSpecies: ['humanoid', 'raccoon', 'cat'],
    isLegacy: true,
  },
  {
    id: 'wizardHat',
    slot: 'head',
    label: 'Arcane Hat',
    tagline: 'Pointed star-trimmed scholar hat with curved brim.',
    theme: 'fantasy',
    fitType: 'fitted',
    visualPrompt: 'Crooked midnight-indigo pointed wizard hat with broad oval brim, accent silk ribbon band, and a stitched gold five-point star emblem.',
    recommendedSpecies: ['humanoid', 'frog', 'raccoon', 'cat', 'platypus'],
    isLegacy: true,
  },
  {
    id: 'halo',
    slot: 'head',
    label: 'Aether Halo',
    tagline: 'Levitating luminous ring hovering above the crown.',
    theme: 'fantasy',
    fitType: 'floating',
    visualPrompt: 'Warm ivory glowing elliptical angel halo floating cleanly above the scalp with a soft wide colored bloom outer ring.',
    recommendedSpecies: ['triangleAlien', 'abstractOrb', 'ibis'],
    isLegacy: true,
  },
  {
    id: 'neuralJackCrown',
    slot: 'head',
    label: 'Neural Jack Crown',
    tagline: 'Chrome circlet bristling with blinking coaxial ports and frayed leads.',
    theme: 'cyberpunk',
    fitType: 'mounted',
    visualPrompt: 'Industrial matte-gunmetal cybernetic headband studded with five upright gold-rimmed audio/data jacks, tiny pulsing amber status LEDs, and two short curled black patch cables.',
    recommendedSpecies: ['robot', 'humanoid', 'vampire', 'triangleAlien'],
  },
  {
    id: 'glitchHaloRig',
    slot: 'head',
    label: 'Glitch Halo-Rig',
    tagline: 'Stuttering holographic ring throwing fractured scan-bars mid-air.',
    theme: 'cyberpunk',
    fitType: 'floating',
    visualPrompt: 'Broken neon cyan-and-magenta wireframe elliptical halo offset with jittering horizontal glitch slices, floating pixel artifacts, and CRT scanline gaps.',
    recommendedSpecies: ['triangleAlien', 'robot', 'abstractOrb', 'vampire'],
  },
  {
    id: 'ruinObelisk',
    slot: 'head',
    label: 'Ruin Obelisk',
    tagline: 'Thumb-sized carved monolith floating silently above the crown.',
    theme: 'fantasy',
    fitType: 'floating',
    visualPrompt: 'Weathered miniature sandstone pyramid-topped obelisk drifting vertically above the head, engraved with glowing amber rune seams and trailing a clump of hanging moss.',
    recommendedSpecies: ['owl', 'kitsune', 'dragon', 'abstractOrb'],
  },
  {
    id: 'antlerTerrarium',
    slot: 'head',
    label: 'Antler Terrarium',
    tagline: 'Twisted branch antlers suspending glass bulbs of glowing moss.',
    theme: 'fantasy',
    fitType: 'mounted',
    visualPrompt: 'Pair of knotted pale-wood stag antlers cradling two tiny corked teardrop glass terrariums hanging from twine, each holding glowing miniature ferns and warm dew specks.',
    recommendedSpecies: ['centaur', 'unicorn', 'kitsune', 'owl', 'cat'],
  },
  {
    id: 'weepingCandleCage',
    slot: 'head',
    label: 'Weeping Candle Cage',
    tagline: 'Rusted iron birdcage crown melting pale wax down its bars.',
    theme: 'horror',
    fitType: 'mounted',
    visualPrompt: 'Small gothic wrought-iron dome birdcage balanced on the crown with three crooked stubby ivory candles fused to the rim, flickering sickly yellow flames and dripping tallow trails.',
    recommendedSpecies: ['vampire', 'bat', 'owl', 'ibis'],
  },
  {
    id: 'eyeballFascinator',
    slot: 'head',
    label: 'Eyeball Fascinator',
    tagline: 'Velvet saucer hat pinning three restless mismatched ocular orbs.',
    theme: 'horror',
    fitType: 'mounted',
    visualPrompt: 'Tilted plum-black Victorian saucer fascinator hat sprouting twisted wire stalks tipped with three glossy veiny eyeballs of different sizes looking in eerie separate directions.',
    recommendedSpecies: ['octopus', 'ibis', 'vampire', 'bat'],
  },
  {
    id: 'cryoFishbowl',
    slot: 'head',
    label: 'Cryo-Dome Fishbowl',
    tagline: 'Sealed glass diving dome filled with teal brine and a micro koi-bot.',
    theme: 'scifi',
    fitType: 'fitted',
    visualPrompt: 'Rounded transparent pressurized glass astrodome seated on a brushed steel neck flange, half-filled with sloshing luminous aqua coolant, rising bubbles, and a tiny mechanical orange fish circling inside.',
    recommendedSpecies: ['octopus', 'jellyfish', 'platypus', 'robot', 'cat'],
  },
  {
    id: 'dishTiara',
    slot: 'head',
    label: 'Satellite Dish Tiara',
    tagline: 'Brushed-alloy tiara sporting twin rotating deep-space dishes.',
    theme: 'scifi',
    fitType: 'mounted',
    visualPrompt: 'Sleek retro-futuristic silver metal crown band flanked by two tiny parabolic radar dishes angled upward with delicate dipole spikes and faint concentric radio wave arcs.',
    recommendedSpecies: ['robot', 'triangleAlien', 'bird', 'humanoid'],
  },
  {
    id: 'cordycepsCrown',
    slot: 'head',
    label: 'Cordyceps Crown',
    tagline: 'Fruiting fungal antlers dusted with softly pulsing amber spores.',
    theme: 'organic',
    fitType: 'parasitic',
    visualPrompt: 'Cluster of sinuous coral-orange parasitic cordyceps mushroom stalks curling asymmetrically upward from the scalp, bulbous velvety tips releasing tiny drifting golden spore specks.',
    recommendedSpecies: ['frog', 'blobSprite', 'moth', 'raccoon'],
  },
  {
    id: 'biolumeCoralCrest',
    slot: 'head',
    label: 'Biolume Coral Crest',
    tagline: 'Branching reef coral mohawk pulsing faintly like deep-sea flora.',
    theme: 'organic',
    fitType: 'parasitic',
    visualPrompt: 'Fanning staghorn sea-coral crown in deep teal and bioluminescent magenta tips studded with tiny glowing polyp rings and glossy water highlights.',
    recommendedSpecies: ['jellyfish', 'octopus', 'platypus', 'dragon'],
  },

  // ────────── FACE (4 legacy + 10 new = 14) ──────────
  {
    id: 'roundSpecs',
    slot: 'face',
    label: 'Round Specs',
    tagline: 'Classic wire-rimmed frames adapted to eye spacing.',
    theme: 'fantasy',
    fitType: 'fitted',
    visualPrompt: 'Delicate thin circular eyeglasses with curved nose bridge, faint sky-blue glass sheen, and crisp diagonal lens specular streaks.',
    recommendedSpecies: ['humanoid', 'frog', 'raccoon', 'blobSprite', 'cat', 'platypus', 'bird'],
    isLegacy: true,
  },
  {
    id: 'cyberVisor',
    slot: 'face',
    label: 'Cyber Visor',
    tagline: 'Translucent wrap-around HUD visor band.',
    theme: 'cyberpunk',
    fitType: 'fitted',
    visualPrompt: 'Curved wrap-around translucent neon visor shield spanning both eyes with glowing rim bezel, angled glass gleam, and a crisp white HUD glint dot.',
    recommendedSpecies: ['triangleAlien', 'humanoid', 'raccoon', 'ibis'],
    isLegacy: true,
  },
  {
    id: 'monocle',
    slot: 'face',
    label: 'Brass Monocle',
    tagline: 'Single lens with fine hanging chain.',
    theme: 'fantasy',
    fitType: 'fitted',
    visualPrompt: 'Polished antique brass circular monocle framing the right eye with translucent pale glass reflection and a delicately curving beaded drop chain.',
    recommendedSpecies: ['humanoid', 'frog', 'raccoon', 'ibis', 'platypus'],
    isLegacy: true,
  },
  {
    id: 'bandaid',
    slot: 'face',
    label: 'Cheek Patch',
    tagline: 'Playful cross-taped plaster on the cheek.',
    theme: 'organic',
    fitType: 'embedded',
    visualPrompt: 'Small tilted peach-tan adhesive bandage strip across the right cheek with rounded corners, center gauze pad, and tiny perforated air dots.',
    recommendedSpecies: ['humanoid', 'raccoon', 'frog', 'blobSprite', 'cat'],
    isLegacy: true,
  },
  {
    id: 'barcodeOptic',
    slot: 'face',
    label: 'Barcode Optic Strip',
    tagline: 'Glossy visor bar scrolling vertical laser-red inventory stripes.',
    theme: 'cyberpunk',
    fitType: 'fitted',
    visualPrompt: 'Sleek charcoal rectangular AR eye-band filled with glowing vertical barcode stripes of varying widths, bisected by a thin bright sweeping red scanner line.',
    recommendedSpecies: ['robot', 'humanoid', 'triangleAlien', 'ibis'],
  },
  {
    id: 'neonOniMask',
    slot: 'face',
    label: 'Neon Oni Half-Mask',
    tagline: 'Split-jaw cyber mask edged with glowing holographic fangs.',
    theme: 'cyberpunk',
    fitType: 'mounted',
    visualPrompt: 'Angular matte-obsidian lower-face cybernetic oni mask carved with glowing neon seam lines, dramatic upturned white-hot tusks, and tiny side cheek vents.',
    recommendedSpecies: ['kitsune', 'vampire', 'cat', 'dragon', 'humanoid'],
  },
  {
    id: 'runeBlindfold',
    slot: 'face',
    label: 'Blindfold of Runes',
    tagline: 'Draped silk eye-band stitched with faint floating golden sigils.',
    theme: 'fantasy',
    fitType: 'draped',
    visualPrompt: 'Tattered deep-indigo velvet blindfold wrapped tightly over the eyes with trailing ribbon tails and three luminous gilded arcane glyphs hovering along the center strip.',
    recommendedSpecies: ['vampire', 'owl', 'kitsune', 'humanoid'],
  },
  {
    id: 'mothMasquerade',
    slot: 'face',
    label: 'Moth Masquerade',
    tagline: 'Powdered luna-wing eye mask tipped with curved feathered corners.',
    theme: 'fantasy',
    fitType: 'fitted',
    visualPrompt: 'Delicate butterfly-and-moth masquerade domino mask with scalloped seafoam-cream wings, tiny eye-spot rings, and curled gold antennae accents at the temples.',
    recommendedSpecies: ['moth', 'bat', 'cat', 'unicorn', 'humanoid'],
  },
  {
    id: 'porcelainCrackMask',
    slot: 'face',
    label: 'Porcelain Crack Mask',
    tagline: 'Glossy doll shell splintered with dark weeping hairline fissures.',
    theme: 'horror',
    fitType: 'fitted',
    visualPrompt: 'Chalk-white antique porcelain half-mask featuring hollow oval eye apertures, faint rosy doll blush smudges, and jagged black hairline cracks radiating from the brow.',
    recommendedSpecies: ['vampire', 'humanoid', 'kitsune', 'owl'],
  },
  {
    id: 'zipperMouthGuard',
    slot: 'face',
    label: 'Zipper Mouth-Guard',
    tagline: 'Stitched leather jaw patch sealed shut by chunky brass teeth.',
    theme: 'horror',
    fitType: 'mounted',
    visualPrompt: 'Dark stitched charcoal muzzle guard clamped over the lower face with oversized interlocking tarnished brass zipper teeth, pull-tab charm, and thick crimson cross-stitches.',
    recommendedSpecies: ['raccoon', 'bat', 'vampire', 'robot'],
  },
  {
    id: 'triLensGoggles',
    slot: 'face',
    label: 'Tri-Lens Radar Goggles',
    tagline: 'Asymmetric triple-ocular rig clicking between glowing green zooms.',
    theme: 'scifi',
    fitType: 'fitted',
    visualPrompt: 'Heavy industrial brass-and-titanium tactical goggles with two primary circular lenses plus an offset third telescopic optic lens glowing with emerald night-vision reticles.',
    recommendedSpecies: ['robot', 'frog', 'raccoon', 'owl', 'platypus'],
  },
  {
    id: 'oxygenBreather',
    slot: 'face',
    label: 'Zero-G Breather',
    tagline: 'Ribbed titanium mouth-pod piping chilled vapor through twin hoses.',
    theme: 'scifi',
    fitType: 'mounted',
    visualPrompt: 'Compact hexagonal silver respirator valve fitting snugly over mouth and nose with glowing blue pressure ring and twin corrugated flexible hoses curving away toward the cheeks.',
    recommendedSpecies: ['humanoid', 'dragon', 'cat', 'ibis', 'robot'],
  },
  {
    id: 'lichenBeardVeil',
    slot: 'face',
    label: 'Lichen Beard-Veil',
    tagline: 'Hanging curtain of pale sage forest moss beaded with dew drops.',
    theme: 'organic',
    fitType: 'draped',
    visualPrompt: 'Shaggy cascading veil of pale grey-green woodland beard lichen draped softly across the lower jaw and chin, speckled with tiny mint spore puffs and translucent dew spheres.',
    recommendedSpecies: ['frog', 'blobSprite', 'owl', 'centaur', 'ibis'],
  },
  {
    id: 'compoundEyes',
    slot: 'face',
    label: 'Amber Compound Eyes',
    tagline: 'Honeycomb-faceted insect lenses rimmed in glossy chitin.',
    theme: 'organic',
    fitType: 'embedded',
    visualPrompt: 'Pair of oversized domed golden-amber insectoid compound eye plates etched with fine hexagonal honeycomb facets, shiny curved reflections, and dark brown chitinous rims.',
    recommendedSpecies: ['moth', 'frog', 'octopus', 'triangleAlien'],
  },

  // ────────── NECK (4 legacy + 10 new = 14) ──────────
  {
    id: 'bandana',
    slot: 'neck',
    label: 'Trail Bandana',
    tagline: 'Knotted triangular scarf ideal for explorers.',
    theme: 'organic',
    fitType: 'draped',
    visualPrompt: 'Classic triangular folded explorer kerchief in accent cloth draping over the chest with crisp stitched border trim and a tiny circular clasp motif.',
    recommendedSpecies: ['raccoon', 'frog', 'humanoid', 'platypus', 'cat'],
    isLegacy: true,
  },
  {
    id: 'bowtie',
    slot: 'neck',
    label: 'Crisp Bowtie',
    tagline: 'Structured bow with center knot accent.',
    theme: 'fantasy',
    fitType: 'collar',
    visualPrompt: 'Neat symmetrical triangular fabric bowtie in accent tint with rounded contrasting center knot band.',
    recommendedSpecies: ['humanoid', 'frog', 'raccoon', 'platypus', 'bird', 'ibis'],
    isLegacy: true,
  },
  {
    id: 'bellCollar',
    slot: 'neck',
    label: 'Bell Collar',
    tagline: 'Fitted band carrying a round brass charm bell.',
    theme: 'organic',
    fitType: 'collar',
    visualPrompt: 'Snug curved rounded pet collar in accent leather holding a plump golden sleigh-style bell with front sound slit.',
    recommendedSpecies: ['raccoon', 'frog', 'blobSprite', 'cat'],
    isLegacy: true,
  },
  {
    id: 'pendant',
    slot: 'neck',
    label: 'Glow Pendant',
    tagline: 'Fine cord with a glowing geometric shard.',
    theme: 'fantasy',
    fitType: 'draped',
    visualPrompt: 'Slender silver loop necklace carrying a faceted diamond crystal amulet glowing at the core with a tiny specular glint.',
    recommendedSpecies: ['triangleAlien', 'abstractOrb', 'humanoid', 'cat'],
    isLegacy: true,
  },
  {
    id: 'fiberOpticChoker',
    slot: 'neck',
    label: 'Fiber-Optic Choker',
    tagline: 'Braided dark throat strap threaded with pulsing neon light cords.',
    theme: 'cyberpunk',
    fitType: 'collar',
    visualPrompt: 'Tightly fitted matte-black tactical choker woven with dual glowing fiber-optic strands pulsing cyan and magenta toward a hexagonal chrome front coupler.',
    recommendedSpecies: ['cat', 'humanoid', 'vampire', 'robot', 'kitsune'],
  },
  {
    id: 'dataCableScarf',
    slot: 'neck',
    label: 'Data-Cable Scarf',
    tagline: 'Looped industrial Ethernet scarf dangling twin glowing plug ends.',
    theme: 'cyberpunk',
    fitType: 'draped',
    visualPrompt: 'Chunky woven accent-color flat patch cable wrapped casually as a scarf around the neck, both hanging ends tipped with translucent crimped RJ-45 connector plugs and tiny blinking link LEDs.',
    recommendedSpecies: ['robot', 'raccoon', 'ibis', 'humanoid'],
  },
  {
    id: 'grimoireClasp',
    slot: 'neck',
    label: 'Grimoire Clasp',
    tagline: 'Miniature chained spellbook hovering open beneath the collarbone.',
    theme: 'fantasy',
    fitType: 'floating',
    visualPrompt: 'Tiny gilded leather spellbook suspended by fine gold collar chains, hovering gently open with glowing fluttering parchment pages and a central accent bookmark ribbon.',
    recommendedSpecies: ['owl', 'vampire', 'humanoid', 'kitsune'],
  },
  {
    id: 'stormAmulet',
    slot: 'neck',
    label: 'Bottled Storm Amulet',
    tagline: 'Corked glass vial trapping a furious miniature thunderhead.',
    theme: 'fantasy',
    fitType: 'draped',
    visualPrompt: 'Hanging teardrop glass potion vial corked with brass wire, holding a churning dark slate storm cloud inside that flashes intermittently with a bright zigzag lightning bolt.',
    recommendedSpecies: ['dragon', 'phoenix', 'frog', 'jellyfish'],
  },
  {
    id: 'vertebraeTorc',
    slot: 'neck',
    label: 'Vertebrae Torc',
    tagline: 'Curved necklace of bleached articulated bones wired in brass.',
    theme: 'horror',
    fitType: 'collar',
    visualPrompt: 'Crescent-shaped gothic torc collar sculpted from seven interlocking ivory fossilized vertebrae segments joined by tarnished copper rings with subtle aged shadow recesses.',
    recommendedSpecies: ['vampire', 'dragon', 'bat', 'ibis'],
  },
  {
    id: 'nooseKeyBell',
    slot: 'neck',
    label: 'Keychain Bell-Noose',
    tagline: 'Frayed rope loop clinking with skeleton keys and a cracked bell.',
    theme: 'horror',
    fitType: 'collar',
    visualPrompt: 'Thick twisted hemp rope cord knotted loosely at the throat, dangling two tarnished iron antique skeleton keys beside a dented antique brass bell with a hairline crack.',
    recommendedSpecies: ['raccoon', 'ibis', 'vampire', 'owl'],
  },
  {
    id: 'coolantCoilCollar',
    slot: 'neck',
    label: 'Coolant Coil Collar',
    tagline: 'Frosted copper radiator neck-ring venting tiny puffs of cryo mist.',
    theme: 'scifi',
    fitType: 'mounted',
    visualPrompt: 'Heavy tubular brushed-copper cryo heat-sink collar looped with frosted silver cooling fins and releasing gentle animated wisps of pale icy steam from twin side nozzles.',
    recommendedSpecies: ['robot', 'dragon', 'triangleAlien', 'humanoid'],
  },
  {
    id: 'gravGorget',
    slot: 'neck',
    label: 'Grav-Stabilizer Gorget',
    tagline: 'Segmented alloy armor plates orbiting freely around the throat.',
    theme: 'scifi',
    fitType: 'floating',
    visualPrompt: 'Three curved sleek titanium neck-guard plates separated by glowing blue magnetic field arcs, levitating harmoniously around the collarbone in zero gravity.',
    recommendedSpecies: ['triangleAlien', 'abstractOrb', 'robot', 'phoenix'],
  },
  {
    id: 'venusTrapRuff',
    slot: 'neck',
    label: 'Venus-Trap Ruff',
    tagline: 'Collar of crimson-lined hinged flytrap jaws fringing the chin.',
    theme: 'organic',
    fitType: 'parasitic',
    visualPrompt: 'Botanical Elizabethan neck ruff built from five overlapping lime-green Venus flytrap leaves open outward to reveal fleshy magenta interiors and bristling interlocking tooth cilia.',
    recommendedSpecies: ['frog', 'blobSprite', 'platypus', 'octopus'],
  },
  {
    id: 'symbioteCollar',
    slot: 'neck',
    label: 'Symbiote Tendril Collar',
    tagline: 'Coiled glossy velvet tendrils blinking with tiny sensory bead eyes.',
    theme: 'organic',
    fitType: 'parasitic',
    visualPrompt: 'Sinuous midnight-plum living symbiote collar wrapped snugly in curling fluid tendrils that sprout three tiny glowing amber pinhole eyes blinking gently.',
    recommendedSpecies: ['octopus', 'jellyfish', 'vampire', 'cat'],
  },

  // ────────── BACK (4 legacy + 10 new = 14) ──────────
  {
    id: 'cape',
    slot: 'back',
    label: 'Hero Cape',
    tagline: 'Sweeping cloth mantle that billows behind the torso.',
    theme: 'fantasy',
    fitType: 'draped',
    visualPrompt: 'Classic wide flaring woven cape in accent dye curving cleanly behind the torso with soft vertical drapery shadow folds.',
    recommendedSpecies: ['humanoid', 'raccoon', 'cat', 'ibis'],
    isLegacy: true,
  },
  {
    id: 'leafCloak',
    slot: 'back',
    label: 'Moss Cloak',
    tagline: 'Organic scalloped leaf mantle for forest kin.',
    theme: 'organic',
    fitType: 'draped',
    visualPrompt: 'Rich emerald forest-leaf cloak cut into curved scalloped petal hems with pale central leaf-vein highlights.',
    recommendedSpecies: ['frog', 'blobSprite', 'platypus'],
    isLegacy: true,
  },
  {
    id: 'jetpack',
    slot: 'back',
    label: 'Mini Jetpack',
    tagline: 'Twin-thruster pack with warm exhaust glow.',
    theme: 'scifi',
    fitType: 'mounted',
    visualPrompt: 'Compact twin matte-slate cylindrical thruster canisters mounted behind the shoulders with accent indicator stripes and pulsing amber exhaust flames.',
    recommendedSpecies: ['raccoon', 'humanoid', 'triangleAlien', 'platypus'],
    isLegacy: true,
  },
  {
    id: 'wings',
    slot: 'back',
    label: 'Sprite Wings',
    tagline: 'Translucent twin wings with subtle vein sheen.',
    theme: 'fantasy',
    fitType: 'mounted',
    visualPrompt: 'Pair of airy translucent fairy sprite wings tinted with accent color, crisply outlined in bright white luminous vein edges.',
    recommendedSpecies: ['abstractOrb', 'triangleAlien', 'frog', 'cat'],
    isLegacy: true,
  },
  {
    id: 'foldingDronePack',
    slot: 'back',
    label: 'Folding Drone-Pack',
    tagline: 'Angular carbon rig deploying twin hovering quad-rotor arms.',
    theme: 'cyberpunk',
    fitType: 'mounted',
    visualPrompt: 'Matte-carbon hexagonal courier backpack extending two articulated stabilizer arms tipped with spinning translucent rotor rings and tiny glowing telemetry dots.',
    recommendedSpecies: ['robot', 'humanoid', 'raccoon', 'ibis'],
  },
  {
    id: 'neonBillboardRig',
    slot: 'back',
    label: 'Neon Billboard Rig',
    tagline: 'Steel frame hoist glowing with buzzing holographic chevron signage.',
    theme: 'cyberpunk',
    fitType: 'mounted',
    visualPrompt: 'Mini rooftop steel truss scaffold bolted behind the back hoisting an angled vertical glowing neon glass signboard displaying stacked glowing arrows and cyber-glyph bars.',
    recommendedSpecies: ['robot', 'ibis', 'vampire', 'triangleAlien'],
  },
  {
    id: 'astrolabeWings',
    slot: 'back',
    label: 'Astrolabe Wings',
    tagline: 'Interlocking brass celestial rings rotating like clockwork pinions.',
    theme: 'fantasy',
    fitType: 'mounted',
    visualPrompt: 'Pair of ornate antique brass armillary sphere wing fans built from concentric graduated orbital rings, tiny moon beads, and crisp clockwork pointer spokes.',
    recommendedSpecies: ['owl', 'phoenix', 'unicorn', 'moth', 'humanoid'],
  },
  {
    id: 'scrollWheel',
    slot: 'back',
    label: 'Floating Scroll Wheel',
    tagline: 'Halo of six hanging parchment talismans slowly orbiting the spine.',
    theme: 'fantasy',
    fitType: 'floating',
    visualPrompt: 'Ring of six miniature ivory-paper shrine ofuda scrolls bound by red ribbon ties levitating in a wide serene wheel formation behind the character shoulders.',
    recommendedSpecies: ['kitsune', 'dragon', 'owl', 'abstractOrb'],
  },
  {
    id: 'ribcageCradle',
    slot: 'back',
    label: 'Ribcage Jet-Cradle',
    tagline: 'Pale skeletal bone harness cradling a pulsing spectral furnace.',
    theme: 'horror',
    fitType: 'mounted',
    visualPrompt: 'Curved pale ivory fossil ribcage exoskeleton arching outward from behind the shoulders, embracing a softly glowing translucent ghostly turquoise core ember suspended between the ribs.',
    recommendedSpecies: ['vampire', 'bat', 'dragon', 'ibis'],
  },
  {
    id: 'shadowArms',
    slot: 'back',
    label: 'Whispering Shadow Arms',
    tagline: 'Four elongated smoky silhouette hands reaching softly outward.',
    theme: 'horror',
    fitType: 'parasitic',
    visualPrompt: 'Two pairs of wispy ink-black spectral phantom arms with elongated spindly splayed fingers undulating out from behind the torso like living curling shadow mist.',
    recommendedSpecies: ['vampire', 'octopus', 'bat', 'cat', 'kitsune'],
  },
  {
    id: 'solarSailArray',
    slot: 'back',
    label: 'Solar Sail Array',
    tagline: 'Geometric gold-foil wing fins catching razor-thin grid gleams.',
    theme: 'scifi',
    fitType: 'mounted',
    visualPrompt: 'Crisp polygonal satellite solar-sail wing fans framed in sleek titanium struts, covered in shimmering copper-gold Kapton foil divided by fine dark photovoltaic grid lines.',
    recommendedSpecies: ['phoenix', 'triangleAlien', 'robot', 'moth'],
  },
  {
    id: 'cryoReactorTank',
    slot: 'back',
    label: 'Cryo-Reactor Tank',
    tagline: 'Pressurized spine cylinder bubbling with glowing aqua stabilizer.',
    theme: 'scifi',
    fitType: 'mounted',
    visualPrompt: 'Heavy industrial backpack housing a tall clear glass cylinder filled with glowing cyan coolant, rising animated air bubbles, steel end-caps, and warning chevron stripes.',
    recommendedSpecies: ['robot', 'jellyfish', 'octopus', 'frog'],
  },
  {
    id: 'snailShellPack',
    slot: 'back',
    label: 'Giant Snail Pack',
    tagline: 'Oversized terracotta spiral shell tufted with soft forest moss.',
    theme: 'organic',
    fitType: 'mounted',
    visualPrompt: 'Chunky storybook spiral snail shell backpack painted in warm cinnamon terracotta with swirled cream ridge lines, moss patch cap, and subtle weathered speckles.',
    recommendedSpecies: ['frog', 'blobSprite', 'platypus', 'octopus'],
  },
  {
    id: 'sporeFungalCape',
    slot: 'back',
    label: 'Sporesac Fungal Cape',
    tagline: 'Layered shelf-mushroom mantle puffing gentle glowing spores.',
    theme: 'organic',
    fitType: 'draped',
    visualPrompt: 'Asymmetric tiered cape crafted from overlapping velvety ochre-and-violet bracket shelf mushrooms with ribbed undersides drifting tiny cream glowing spore dots downward.',
    recommendedSpecies: ['frog', 'blobSprite', 'moth', 'raccoon'],
  },

  // ────────── HAND (4 legacy + 10 new = 14) ──────────
  {
    id: 'lantern',
    slot: 'hand',
    label: 'Paper Lantern',
    tagline: 'Warm swinging lantern with golden glow.',
    theme: 'fantasy',
    fitType: 'held',
    visualPrompt: 'Delicate rounded glowing amber paper festival lantern capped in dark slate wood rims radiating a soft warm halo circle.',
    recommendedSpecies: ['frog', 'raccoon', 'humanoid', 'cat'],
    isLegacy: true,
  },
  {
    id: 'mug',
    slot: 'hand',
    label: 'Cocoa Mug',
    tagline: 'Steaming ceramic mug with cute handle.',
    theme: 'organic',
    fitType: 'held',
    visualPrompt: 'Chunky rounded ceramic mug painted in accent glaze, filled with dark chocolate cocoa and twin soft curling white steam wisps.',
    recommendedSpecies: ['raccoon', 'humanoid', 'cat', 'platypus'],
    isLegacy: true,
  },
  {
    id: 'wand',
    slot: 'hand',
    label: 'Star Wand',
    tagline: 'Slender baton topped with a radiant four-point star.',
    theme: 'fantasy',
    fitType: 'held',
    visualPrompt: 'Tilted warm walnut baton topped by a shimmering four-point star gem outlined in pure white with radiant central sparkle dot.',
    recommendedSpecies: ['humanoid', 'blobSprite', 'frog', 'bird'],
    isLegacy: true,
  },
  {
    id: 'crystal',
    slot: 'hand',
    label: 'Prism Crystal',
    tagline: 'Faceted levitating crystal attuned to palette accent.',
    theme: 'scifi',
    fitType: 'orbiting',
    visualPrompt: 'Hovering double-terminated diamond prism shard painted in translucent accent hues with bright faceted specular highlight plane and soft outer aura.',
    recommendedSpecies: ['triangleAlien', 'abstractOrb', 'ibis'],
    isLegacy: true,
  },
  {
    id: 'glitchKatanaHilt',
    slot: 'hand',
    label: 'Glitch Katana Hilt',
    tagline: 'Stubby chrome grip projecting a jittering broken holographic blade.',
    theme: 'cyberpunk',
    fitType: 'held',
    visualPrompt: 'Wrapped matte-black cyber katana handle with neon rectangular guard emitting a flickering fragmented cyan laser blade broken into hovering offset diagonal segments.',
    recommendedSpecies: ['kitsune', 'vampire', 'robot', 'humanoid', 'cat'],
  },
  {
    id: 'holoBonsaiCube',
    slot: 'hand',
    label: 'Holo-Bonsai Cube',
    tagline: 'Transparent wireframe prism cradling a shimmering digital pine.',
    theme: 'cyberpunk',
    fitType: 'cradled',
    visualPrompt: 'Clear isometric neon-rimmed projection cube hovering gently near the hand, containing a miniature glowing turquoise digital bonsai tree floating inside subtle scanlines.',
    recommendedSpecies: ['robot', 'triangleAlien', 'abstractOrb', 'frog'],
  },
  {
    id: 'mimicTeacup',
    slot: 'hand',
    label: 'Mimic Teacup',
    tagline: 'Chipped floral teacup grinning with sharp teeth and a peeking eye.',
    theme: 'fantasy',
    fitType: 'held',
    visualPrompt: 'Dainty ivory porcelain teacup with gilded handle and tiny hairline chip, cracked horizontally open into a cheeky row of pearly fangs and one wide blinking amber eye inside the tea.',
    recommendedSpecies: ['cat', 'raccoon', 'owl', 'vampire'],
  },
  {
    id: 'bottledAurora',
    slot: 'hand',
    label: 'Bottled Aurora Jar',
    tagline: 'Mason glass jar swirling with emerald and violet polar ribbons.',
    theme: 'fantasy',
    fitType: 'cradled',
    visualPrompt: 'Cork-stoppered round apothecary glass jar filled with luminous undulating northern-lights ribbons in seafoam emerald, soft indigo, and stardust white flecks.',
    recommendedSpecies: ['moth', 'unicorn', 'jellyfish', 'owl', 'kitsune'],
  },
  {
    id: 'skullLantern',
    slot: 'hand',
    label: 'Talking Skull Lantern',
    tagline: 'Chattering bleached skull cage lit inside by sickly green fire.',
    theme: 'horror',
    fitType: 'held',
    visualPrompt: 'Miniature hanging brass-chained skeleton skull lantern with hinged jaw clacking slightly, hollow eye sockets glowing eerie phosphor green from a trembling candle wick within.',
    recommendedSpecies: ['vampire', 'bat', 'ibis', 'dragon'],
  },
  {
    id: 'eyeJar',
    slot: 'hand',
    label: 'Jar of Blinking Eyes',
    tagline: 'Cloudy specimen jar sloshing with three peering floating eyeballs.',
    theme: 'horror',
    fitType: 'cradled',
    visualPrompt: 'Tall cylindrical Victorian glass specimen jar sealed with a rusty tin lid, brimming with pale greenish brine containing three wide glassy eyeballs drifting slowly and peering outward.',
    recommendedSpecies: ['octopus', 'vampire', 'ibis', 'bat'],
  },
  {
    id: 'blackHoleOrb',
    slot: 'hand',
    label: 'Pocket Black-Hole',
    tagline: 'Tiny void sphere bending a blazing golden accretion ring in mid-air.',
    theme: 'scifi',
    fitType: 'orbiting',
    visualPrompt: 'Miniature jet-black event horizon sphere hovering above the palm surrounded by a tilted swirling incandescent orange-gold photon accretion disk and tiny pulled starlight sparks.',
    recommendedSpecies: ['abstractOrb', 'triangleAlien', 'dragon', 'phoenix'],
  },
  {
    id: 'plasmaTuningFork',
    slot: 'hand',
    label: 'Plasma Tuning Fork',
    tagline: 'Alloy twin-prong resonator crackling with jagged violet arcs.',
    theme: 'scifi',
    fitType: 'held',
    visualPrompt: 'Sleek brushed-titanium two-pronged scientific tuning fork with heavy dark insulated grip crackling intensely between both tips with bright branching electric-violet plasma arcs.',
    recommendedSpecies: ['robot', 'triangleAlien', 'ibis', 'platypus'],
  },
  {
    id: 'conchBlade',
    slot: 'hand',
    label: 'Singing Conch Blade',
    tagline: 'Spiraled pearlescent sea shell honed into a glowing reef dagger.',
    theme: 'organic',
    fitType: 'held',
    visualPrompt: 'Ornate curved spiral conch shell hilt transitioning into a shimmering opalescent coral-ivory blade lined with delicate glowing aqua wave grooves.',
    recommendedSpecies: ['octopus', 'jellyfish', 'platypus', 'centaur'],
  },
  {
    id: 'pitcherBulb',
    slot: 'hand',
    label: 'Glowing Pitcher Bulb',
    tagline: 'Hanging spotted carnivorous flower oozing luminescent nectar.',
    theme: 'organic',
    fitType: 'cradled',
    visualPrompt: 'Teardrop hanging tropical pitcher plant pod suspended on a curled dark vine, speckled magenta-emerald skin with a ruffled glowing lip dripping radiant golden honey beads.',
    recommendedSpecies: ['frog', 'moth', 'blobSprite', 'bird'],
  },

  // ────────── AURA (3 legacy + 10 new = 13) ──────────
  {
    id: 'fireflies',
    slot: 'aura',
    label: 'Orbit Fireflies',
    tagline: 'Cluster of warm glowing motes circling softly.',
    theme: 'organic',
    fitType: 'orbiting',
    visualPrompt: 'Four warm lemon-cream luminous firefly motes orbiting in a tilted elliptical plane with wide soft translucent halo blooms.',
    recommendedSpecies: ['frog', 'blobSprite', 'raccoon', 'platypus'],
    isLegacy: true,
  },
  {
    id: 'runeRing',
    slot: 'aura',
    label: 'Arcane Ring',
    tagline: 'Tilted dashed orbital band with glyph ticks.',
    theme: 'fantasy',
    fitType: 'orbiting',
    visualPrompt: 'Wide horizontal tilted dashed magic ring slowly spinning around the silhouette punctuated by bright opposing anchor nodes.',
    recommendedSpecies: ['triangleAlien', 'abstractOrb', 'cat'],
    isLegacy: true,
  },
  {
    id: 'notes',
    slot: 'aura',
    label: 'Drift Notes',
    tagline: 'Floating music notes bobbing gently around the head.',
    theme: 'fantasy',
    fitType: 'floating',
    visualPrompt: 'Pair of playful tilted eighth and beamed sixteenth music notes bobbing asynchronously around both shoulders in crisp accent hue.',
    recommendedSpecies: ['humanoid', 'raccoon', 'frog', 'bird', 'cat'],
    isLegacy: true,
  },
  {
    id: 'pixelGlitches',
    slot: 'aura',
    label: 'Orbiting Pixel Glitches',
    tagline: 'Chromatic rectangular artifacts popping and tearing around the rig.',
    theme: 'cyberpunk',
    fitType: 'orbiting',
    visualPrompt: 'Cluster of crisp flat floating cyan, magenta, and white digital pixel squares and thin horizontal tear rectangles flickering around the silhouette like corrupted display memory.',
    recommendedSpecies: ['robot', 'triangleAlien', 'abstractOrb', 'vampire'],
  },
  {
    id: 'scanlineRadar',
    slot: 'aura',
    label: 'Scanline Radar Halo',
    tagline: 'Rotating wireframe sweep ring pinging tiny blinking target blips.',
    theme: 'cyberpunk',
    fitType: 'orbiting',
    visualPrompt: 'Thin concentric tilted cyan radar HUD ring complete with rotating pie-slice sweep beam, crisp degree ticks, and three bright blinking triangular lock-on blips.',
    recommendedSpecies: ['robot', 'owl', 'bat', 'ibis'],
  },
  {
    id: 'tarotRing',
    slot: 'aura',
    label: 'Floating Tarot Ring',
    tagline: 'Five miniature gilded arcana cards circling silently around the body.',
    theme: 'fantasy',
    fitType: 'orbiting',
    visualPrompt: 'Circle of five tiny cream-and-gold rectangular tarot cards drifting in tilted slow orbit, each stamped with tiny minimal sun, moon, and diamond back emblems.',
    recommendedSpecies: ['kitsune', 'vampire', 'owl', 'humanoid', 'unicorn'],
  },
  {
    id: 'weatherCloud',
    slot: 'aura',
    label: 'Tiny Weather Cloud',
    tagline: 'Grumpy personal puff cloud spitting rain ticks and tiny lightning.',
    theme: 'fantasy',
    fitType: 'floating',
    visualPrompt: 'Plump moody slate-grey cartoon rain cloud hovering above the upper left shoulder, dropping slanted translucent raindrop dashes and an occasional bright yellow mini lightning spark.',
    recommendedSpecies: ['frog', 'blobSprite', 'platypus', 'cat', 'ibis'],
  },
  {
    id: 'boneMoths',
    slot: 'aura',
    label: 'Swarm of Bone Moths',
    tagline: 'Pale skeletal moths fluttering erratically in a dusky spiral.',
    theme: 'horror',
    fitType: 'orbiting',
    visualPrompt: 'Trio of small bone-ivory gothic moths with dark notched wing silhouettes and tiny glowing skull thoraxes flapping erratically in tilted orbital arcs.',
    recommendedSpecies: ['moth', 'vampire', 'bat', 'owl'],
  },
  {
    id: 'cursedSigilRing',
    slot: 'aura',
    label: 'Cursed Sigil Ring',
    tagline: 'Crimson double-etched geometric circle pulsing with dread spikes.',
    theme: 'horror',
    fitType: 'orbiting',
    visualPrompt: 'Tilted deep-crimson occult seal ring built from double concentric circles, sharp outward dagger ticks, and inverted geometric triangle intersections glowing faintly red.',
    recommendedSpecies: ['vampire', 'dragon', 'bat', 'kitsune'],
  },
  {
    id: 'microSatellites',
    slot: 'aura',
    label: 'Micro-Satellites',
    tagline: 'Trio of foil probes sweeping faint golden antenna arcs in orbit.',
    theme: 'scifi',
    fitType: 'orbiting',
    visualPrompt: 'Three tiny shiny gold-cube orbital probes with tiny splayed blue solar panels circling steadily around the silhouette along crisp thin dotted trajectory lines.',
    recommendedSpecies: ['robot', 'triangleAlien', 'abstractOrb', 'centaur'],
  },
  {
    id: 'quantumDebris',
    slot: 'aura',
    label: 'Quantum Debris Field',
    tagline: 'Floating stone shards flickering between twin translucent phase ghosts.',
    theme: 'scifi',
    fitType: 'orbiting',
    visualPrompt: 'Five faceted polygonal obsidian-and-accent floating crystal monolith shards orbiting softly, each trailing an offset translucent wireframe echo duplicate hinting at quantum superposition.',
    recommendedSpecies: ['triangleAlien', 'abstractOrb', 'dragon', 'octopus'],
  },
  {
    id: 'sporeRing',
    slot: 'aura',
    label: 'Floating Spore Ring',
    tagline: 'Soft concentric halo of translucent glowing pollen and puffballs.',
    theme: 'organic',
    fitType: 'orbiting',
    visualPrompt: 'Gentle orbiting constellation of soft translucent cream, mint, and amber dandelion puffs and glowing forest fungal spores bobbing smoothly around the silhouette.',
    recommendedSpecies: ['frog', 'blobSprite', 'moth', 'centaur', 'unicorn'],
  },
  {
    id: 'koiSpirits',
    slot: 'aura',
    label: 'Orbiting Koi Spirits',
    tagline: 'Pair of ghostly luminous koi ribbons chasing each other endlessly.',
    theme: 'organic',
    fitType: 'orbiting',
    visualPrompt: 'Twin sinuous translucent watercolor spirit koi fish — one warm coral-gold, one pale pearl-cyan — swimming gracefully with flowing ribbon tails in an infinity loop around the figure.',
    recommendedSpecies: ['jellyfish', 'octopus', 'kitsune', 'dragon', 'platypus'],
  },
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

export function filterPropsForSlot(
  slot: PropSlotId,
  options?: { theme?: PropTheme | 'all'; query?: string }
): PropItemSpec[] {
  const theme = options?.theme ?? 'all';
  const q = (options?.query ?? '').trim().toLowerCase();
  return PROP_CATALOG.filter((item) => {
    if (item.slot !== slot) return false;
    if (theme !== 'all' && item.theme !== theme) return false;
    if (!q) return true;
    return (
      item.label.toLowerCase().includes(q) ||
      item.tagline.toLowerCase().includes(q) ||
      item.fitType.toLowerCase().includes(q) ||
      item.theme.toLowerCase().includes(q) ||
      item.visualPrompt.toLowerCase().includes(q)
    );
  });
}

export function getThemeMeta(theme: PropTheme): PropThemeMeta {
  return PROP_THEMES.find((t) => t.id === theme) ?? PROP_THEMES[0];
}

export function getFitTypeMeta(fitType: PropFitType): PropFitTypeMeta {
  return PROP_FIT_TYPES.find((f) => f.id === fitType) ?? PROP_FIT_TYPES[0];
}

export function formatPropPromptsForSlot(slot: PropSlotId): string {
  const slotMeta = PROP_SLOTS.find((s) => s.id === slot);
  const items = getPropsForSlot(slot);
  const lines = [
    `# ${slotMeta ? slotMeta.label.toUpperCase() : slot.toUpperCase()} (${items.length} items)`,
    '',
  ];
  for (const item of items) {
    lines.push(
      `## ${item.label} [${item.theme.toUpperCase()} · ${item.fitType.toUpperCase()}]`,
      `Zone: ${slot.toUpperCase()}`,
      `Description: ${item.tagline}`,
      `Visual Prompt: ${item.visualPrompt}`,
      ''
    );
  }
  return lines.join('\n').trim();
}

export function buildPropsLibraryJson(): string {
  return JSON.stringify(
    {
      version: 2,
      totalProps: PROP_CATALOG.length,
      zones: PROP_SLOTS.map((s) => s.id.toUpperCase()),
      themes: PROP_THEMES.map((t) => t.id),
      items: PROP_CATALOG.map((item) => ({
        id: item.id,
        name: item.label,
        zone: item.slot.toUpperCase(),
        theme: item.theme,
        fitType: item.fitType,
        description: item.tagline,
        visualPrompt: item.visualPrompt,
        recommendedSpecies: item.recommendedSpecies ?? [],
      })),
    },
    null,
    2
  );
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
        return { slot, x: 0, y: -82 * rig.headH, scale: 0.96, rotation: 0, compatibility: 'adapted', note: 'Perched cleanly above turret eyes.' };
      case 'face':
        return { slot, x: 0, y: rig.eyeY - 11, scale: 1.24 * Math.max(0.92, eyeSpacing), rotation: 0, compatibility: 'adapted', note: 'Widened for bulging frog eyes.' };
      case 'neck':
        return { slot, x: 0, y: -18 * rig.torsoH, scale: 1.08, rotation: 0, compatibility: 'adapted', note: 'Wraps cleanly below wide smile.' };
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
