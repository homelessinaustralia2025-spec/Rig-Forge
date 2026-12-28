import type {
  EnvironmentDnaCodes,
  EnvironmentLayer,
  ParticleDensityLevel,
} from './types';

export interface DnaSegmentMeta<TExtra = Record<string, never>> {
  code: string;
  label: string;
  value: string;
  description: string;
  extra?: TExtra;
}

export const BIOME_CODES: Array<
  DnaSegmentMeta<{ bgTop: string; bgMid: string; bgBottom: string; horizon: string; accent: string }>
> = [
  { code: 'DF', label: 'Deep Forest', value: 'deep_forest', description: 'Dense ancient timber shrouded in damp moss and fern silhouettes.', extra: { bgTop: '#0d1915', bgMid: '#162922', bgBottom: '#0b1411', horizon: '#1f3b2e', accent: '#62d1a0' } },
  { code: 'CV', label: 'Cybernetic Void', value: 'cybernetic_void', description: 'Endless dark grid space laced with crisp signal horizons.', extra: { bgTop: '#090b12', bgMid: '#121322', bgBottom: '#07080e', horizon: '#1e1b2f', accent: '#ff4f6d' } },
  { code: 'MC', label: 'Mechanized Cathedral', value: 'mechanized_cathedral', description: 'Soaring iron arches and rhythmic clockwork vaults.', extra: { bgTop: '#121216', bgMid: '#1f1c20', bgBottom: '#0e0d11', horizon: '#2c272c', accent: '#d89b52' } },
  { code: 'OW', label: 'Open Wasteland', value: 'open_wasteland', description: 'Wind-scoured expanse under a wide pale haze.', extra: { bgTop: '#1f1b18', bgMid: '#2d2621', bgBottom: '#171310', horizon: '#3f342b', accent: '#c98856' } },
  { code: 'UF', label: 'Underwater Facility', value: 'underwater_facility', description: 'Pressurized abyssal corridor ringed by sea-blue glass.', extra: { bgTop: '#071622', bgMid: '#0e283b', bgBottom: '#051018', horizon: '#163f57', accent: '#4dd2f0' } },
  { code: 'SV', label: 'Star Void', value: 'star_void', description: 'Weightless indigo cosmos dusted with distant constellations.', extra: { bgTop: '#080b18', bgMid: '#131730', bgBottom: '#050712', horizon: '#1d2247', accent: '#9bb4ff' } },
  { code: 'AP', label: 'Abandoned Carnival', value: 'abandoned_carnival', description: 'Faded striped tents and silent fairground bulbs.', extra: { bgTop: '#18111c', bgMid: '#281a2b', bgBottom: '#120d15', horizon: '#382339', accent: '#e8788a' } },
  { code: 'CW', label: 'Crystal Wasteland', value: 'crystal_wasteland', description: 'Angular mineral spires refracting pale cold light.', extra: { bgTop: '#101824', bgMid: '#1b283b', bgBottom: '#0b121c', horizon: '#283d57', accent: '#7cd4f5' } },
  { code: 'TH', label: 'Thorn Hovel', value: 'thorn_hovel', description: 'Tangled bramble thicket arched tightly overhead.', extra: { bgTop: '#141210', bgMid: '#221b18', bgBottom: '#0e0c0a', horizon: '#30251f', accent: '#a86b52' } },
  { code: 'UM', label: 'Underground Mine', value: 'underground_mine', description: 'Hewn rock tunnels braced with weathered timber.', extra: { bgTop: '#111012', bgMid: '#1d1b1e', bgBottom: '#0c0b0d', horizon: '#2b2626', accent: '#e0a54e' } },
  { code: 'FV', label: 'Frozen Valley', value: 'frozen_valley', description: 'Blue-white glacial ridges wrapped in quiet frost.', extra: { bgTop: '#0d1924', bgMid: '#192d3d', bgBottom: '#0a141d', horizon: '#264459', accent: '#9ce0ff' } },
  { code: 'IR', label: 'Iron Ridge', value: 'iron_ridge', description: 'Rust-dark escarpments overlooking smoking valleys.', extra: { bgTop: '#191212', bgMid: '#281b1a', bgBottom: '#120c0c', horizon: '#3c2623', accent: '#de6b48' } },
  { code: 'BK', label: 'Bone Keep', value: 'bone_keep', description: 'Chalk-pale vaults echoing softly with ancient drafts.', extra: { bgTop: '#161619', bgMid: '#242326', bgBottom: '#101012', horizon: '#363438', accent: '#d8d2c5' } },
  { code: 'DS', label: 'Desert Sands', value: 'desert_sands', description: 'Warm sweeping dunes under shimmering dry air.', extra: { bgTop: '#1f160f', bgMid: '#332215', bgBottom: '#17100b', horizon: '#4c321e', accent: '#f0b65e' } },
  { code: 'FW', label: 'Fungal Wetland', value: 'fungal_wetland', description: 'Warm emerald marsh glowing softly with mossy caps and reeds.', extra: { bgTop: '#0d1d1b', bgMid: '#152f29', bgBottom: '#0a1614', horizon: '#1e4238', accent: '#83e8b5' } },
];

export const TEMPERATURE_CODES: Array<DnaSegmentMeta> = [
  { code: 'CZ', label: 'Cryogenic Zero', value: 'below -40°C (cryogenic)', description: 'Sub-zero stillness where vapor crystallizes on contact.' },
  { code: 'CO', label: 'Cold', value: '4°C to 12°C', description: 'Brisk, damp chill that keeps mist low to the floor.' },
  { code: 'MI', label: 'Mild', value: '15°C to 22°C', description: 'Balanced, comfortable ambient air with gentle drift.' },
  { code: 'WA', label: 'Warm', value: '24°C to 30°C', description: 'Soft humid warmth ideal for glowing flora and fireflies.' },
  { code: 'HT', label: 'Hot', value: '33°C to 41°C', description: 'Dry radiating heat that lifts rising motes upward.' },
  { code: 'SC', label: 'Scorching', value: 'scorching (45°C+)', description: 'Intense thermal shimmer and ember-heavy currents.' },
  { code: 'UN', label: 'Unstable', value: 'unstable', description: 'Fluctuates unpredictably between cold surges and static warmth.' },
  { code: 'VA', label: 'Variable', value: 'variable (10°C to 28°C)', description: 'Shifts gradually across light and shadow cycles.' },
];

export const LIGHTING_CODES: Array<
  DnaSegmentMeta<{ primary: string; secondary: string; glow: string; shaftColor: string; shaftOpacity: number }>
> = [
  { code: 'BFL', label: 'Bioluminescent Fungi', value: 'bioluminescent fungi, dim blue-green', description: 'Soft pulsing pools of turquoise and mossy glow.', extra: { primary: 'bioluminescent fungi, dim blue-green', secondary: 'velvety emerald shadows with faint rim bloom', glow: '#4ce6b5', shaftColor: '#66f0c6', shaftOpacity: 0.14 } },
  { code: 'HNR', label: 'Harsh Neon Red', value: 'harsh neon, flickering red', description: 'High-contrast crimson signal wash over dark edges.', extra: { primary: 'harsh neon, flickering red', secondary: 'electric cyan bounce on reflective surfaces', glow: '#ff4967', shaftColor: '#ff526f', shaftOpacity: 0.15 } },
  { code: 'DLC', label: 'Daylight Canopy', value: 'dappled daylight filtering through canopy', description: 'Natural golden-green shafts broken by overhead leaves.', extra: { primary: 'dappled daylight filtering through canopy', secondary: 'cool mossy shade pooling beneath stones', glow: '#c8f29e', shaftColor: '#e2ffbf', shaftOpacity: 0.13 } },
  { code: 'OVC', label: 'Overcast Diffuse', value: 'soft overcast twilight, pale grey-blue', description: 'Even, calm ambient wash with gentle low-contrast shadows.', extra: { primary: 'soft overcast twilight, pale grey-blue', secondary: 'subtle horizon bounce along foreground contours', glow: '#8fb3e8', shaftColor: '#b7d0f5', shaftOpacity: 0.09 } },
  { code: 'AMB', label: 'Amber Ember Glow', value: 'warm amber glow from low embers', description: 'Low golden uplight casting soft rising warmth.', extra: { primary: 'warm amber glow from low embers', secondary: 'deep umber shadows rising toward the ceiling', glow: '#f2a24c', shaftColor: '#ffc278', shaftOpacity: 0.16 } },
  { code: 'STG', label: 'Starlight Glow', value: 'cool prism starlight, ethereal twilight', description: 'Delicate violet-indigo radiance from overhead stars.', extra: { primary: 'cool prism starlight, ethereal twilight', secondary: 'silvery halo reflections floating mid-air', glow: '#99b8ff', shaftColor: '#b8ccff', shaftOpacity: 0.14 } },
  { code: 'CLD', label: 'Cold Pale Twilight', value: 'cold pale twilight, silver-blue', description: 'Crisp wintry directional light with sharp cool shadows.', extra: { primary: 'cold pale twilight, silver-blue', secondary: 'icy cerulean fill from reflective frost', glow: '#8ed8f8', shaftColor: '#c2edff', shaftOpacity: 0.12 } },
  { code: 'VGD', label: 'Void Gradient', value: 'minimal rim-lit darkness, deep gradient', description: 'Hushed atmospheric darkness framed by a faint silhouette rim.', extra: { primary: 'minimal rim-lit darkness, deep gradient', secondary: 'soft bottom bounce isolating the creature', glow: '#7b8cde', shaftColor: '#90a0f0', shaftOpacity: 0.08 } },
];

export const AMBIENCE_BASE_CODES: Array<
  DnaSegmentMeta<{ baseLayer: string; intermittent: string[] }>
> = [
  { code: 'SWB', label: 'Soft Wind / Bones', value: 'low wind through hollow branches and stone', description: 'Breath-like drifting draft through sheltered cover.', extra: { baseLayer: 'low wind through hollow branches and stone', intermittent: ['soft leaf rustle', 'distant wood creak', 'single dew drop'] } },
  { code: 'DHM', label: 'Distant Hum', value: 'distant hum of idle machinery', description: 'Steady low mechanical resonance vibrating far beneath.', extra: { baseLayer: 'distant hum of idle machinery', intermittent: ['pressure valve hiss', 'relay click', 'low metallic chime'] } },
  { code: 'WTC', label: 'Water & Pond Chorus', value: 'gentle marsh water lapping and distant frogs', description: 'Warm wet atmosphere alive with soft pond ripples.', extra: { baseLayer: 'gentle marsh water lapping and distant frogs', intermittent: ['bullfrog croak', 'reed whisper', 'bubble plop'] } },
  { code: 'DRP', label: 'Drips & Echoes', value: 'slow cavern drips echoing softly across moss', description: 'Hollow resonant quiet punctuated by clear droplets.', extra: { baseLayer: 'slow cavern drips echoing softly across moss', intermittent: ['wet spore puff', 'pebble shift', 'hollow water ring'] } },
  { code: 'RST', label: 'Rustle & Insects', value: 'evening breeze with quiet field insects', description: 'Calm twilight ambient bed with faint organic rhythm.', extra: { baseLayer: 'evening breeze with quiet field insects', intermittent: ['distant owl call', 'grass sway', 'twig snap'] } },
  { code: 'STN', label: 'Static Crackles', value: 'low radio static and subtle signal carrier', description: 'Crisp synthetic air alive with micro-discharges.', extra: { baseLayer: 'low radio static and subtle signal carrier', intermittent: ['short frequency chirp', 'arc snap', 'data packet ping'] } },
  { code: 'HRM', label: 'Harmonic Drone', value: 'soft resonant chord drifting slowly in space', description: 'Pure tonal bed glowing softly without sharp edges.', extra: { baseLayer: 'soft resonant chord drifting slowly in space', intermittent: ['glassy overtone swell', 'distant bell harmonic', 'phase shimmer'] } },
  { code: 'VCS', label: 'Near-Silence', value: 'deep muffled silence with sub-bass stillness', description: 'Hushed acoustic vacuum emphasizing tiny movements.', extra: { baseLayer: 'deep muffled silence with sub-bass stillness', intermittent: ['faint pulse thump', 'breath echo'] } },
];

export const LIGHT_CYCLE_CODES: Array<DnaSegmentMeta<{ fixed: boolean }>> = [
  { code: 'FXD', label: 'Fixed Time', value: 'fixed lighting', description: 'Environment stays locked at a single timeless moment.', extra: { fixed: true } },
  { code: 'S60', label: 'Slow 60m Cycle', value: 'slow 60-minute drift', description: 'Lighting drifts smoothly over a gentle hour-long wave.', extra: { fixed: false } },
  { code: 'D24', label: 'Day / Night Cycle', value: 'day/night transition', description: 'Gradual diurnal sweep from cool dawn to twilight.', extra: { fixed: false } },
  { code: 'FLK', label: 'Flickering Unstable', value: 'flickering unstable', description: 'Occasional nervous voltage dips and brief bright flares.', extra: { fixed: false } },
  { code: 'PLP', label: 'Pulsing Tidal', value: 'pulsing tidal wave', description: 'Rhythmic breathing pulse synced to ambient glow.', extra: { fixed: false } },
  { code: 'ECL', label: 'Perpetual Eclipse', value: 'perpetual eclipse', description: 'Locked dusky twilight rimmed by faint corona glow.', extra: { fixed: true } },
];

export const PARTICLE_TYPE_CODES: Array<DnaSegmentMeta<{ behavior: string }>> = [
  { code: 'SFL', label: 'Floating Spores', value: 'bioluminescent drifting spores', description: 'Soft buoyant specks bobbing lazily upward and sideways.', extra: { behavior: 'drift slowly in curving currents' } },
  { code: 'DST', label: 'Dust Motes', value: 'dust motes in light shafts', description: 'Tiny pale flecks catching directional light beams.', extra: { behavior: 'hang gently and eddy near motion' } },
  { code: 'EMB', label: 'Ember Sparks', value: 'floating ember sparks', description: 'Warm glowing flecks rising steadily from below.', extra: { behavior: 'rise briskly and taper into cool air' } },
  { code: 'ARC', label: 'Static Arcs', value: 'static discharge arcs', description: 'Crisp momentary micro-bolts flickering near the grid.', extra: { behavior: 'snap sharply between floating nodes' } },
  { code: 'RND', label: 'Rain / Mist Drops', value: 'fine diagonal mist and rain', description: 'Quiet shimmering streaks drifting past the foreground.', extra: { behavior: 'fall steadily with soft surface splashes' } },
  { code: 'ASH', label: 'Ash / Frost', value: 'drifting ash and frost flakes', description: 'Weightless flakes tumbling down on cold air.', extra: { behavior: 'drift slowly downward and sway' } },
  { code: 'GLW', label: 'Firefly Orbs', value: 'floating firefly orbs', description: 'Warm blinking lights wandering lazily around the creature.', extra: { behavior: 'orbit loosely with soft pulse fades' } },
  { code: 'NON', label: 'None', value: 'none', description: 'Clear still air with zero airborne particles.', extra: { behavior: 'still clear atmosphere' } },
];

export const PARTICLE_DENSITY_CODES: Array<DnaSegmentMeta<{ level: ParticleDensityLevel; count: number }>> = [
  { code: 'L', label: 'Low', value: 'low', description: 'Sparse ambient flecks keeping maximum visual calm.', extra: { level: 'low', count: 8 } },
  { code: 'M', label: 'Medium', value: 'medium', description: 'Balanced layered depth without crowding the avatar.', extra: { level: 'medium', count: 16 } },
  { code: 'D', label: 'Dense (High)', value: 'high', description: 'Rich atmospheric field teeming with moving flecks.', extra: { level: 'high', count: 26 } },
  { code: 'X', label: 'Extreme', value: 'extreme', description: 'Heavy enveloping particle storm across every depth.', extra: { level: 'extreme', count: 36 } },
];

export const TERRAIN_CODES: Array<DnaSegmentMeta<{ shape: 'moss' | 'marsh' | 'chrome' | 'crystal' | 'grating' | 'dunes' | 'frost' | 'void' }>> = [
  { code: 'GMSO', label: 'Moss over Stone', value: 'soft moss over ancient stone', description: 'Rounded mossy boulders and velvet undergrowth.', extra: { shape: 'moss' } },
  { code: 'DMUD', label: 'Damp Mud & Reeds', value: 'damp mud, reeds, and lily pads', description: 'Shallow reflective pond edge framed by tall reeds.', extra: { shape: 'marsh' } },
  { code: 'LCHR', label: 'Liquid Chrome', value: 'liquid chrome floor, no edges', description: 'Seamless mirrored horizon ruled by crisp perspective lines.', extra: { shape: 'chrome' } },
  { code: 'GCRY', label: 'Crystal Facets', value: 'faceted crystal shelves', description: 'Sharp geometric mineral shards rising from dark slate.', extra: { shape: 'crystal' } },
  { code: 'MGRT', label: 'Metal Grating', value: 'weathered metal grating and pipes', description: 'Layered industrial walkway with soft under-glow.', extra: { shape: 'grating' } },
  { code: 'CSIL', label: 'Cracked Silt / Sand', value: 'wind-carved sand dunes and cracked silt', description: 'Sweeping warm curves drifting into hazy horizon.', extra: { shape: 'dunes' } },
  { code: 'FSLV', label: 'Frost & Slate', value: 'frosted slate ledges and ice drifts', description: 'Crisp pale shelves catching cold twilight.', extra: { shape: 'frost' } },
  { code: 'VOID', label: 'Suspended Void', value: 'edgeless suspended space, no fixed floor', description: 'Open depth anchored only by faint concentric gravity rings.', extra: { shape: 'void' } },
];

export const VERTICALITY_CODES: Array<DnaSegmentMeta<{ labelText: string }>> = [
  { code: 'F', label: 'Flat / Open', value: 'wide flat horizon, open sky', description: 'Unobstructed horizontal space stretching far back.', extra: { labelText: 'Open Horizon' } },
  { code: 'S', label: 'Sheltered Canopy', value: 'sheltered layered canopy framing edges', description: 'Soft overhanging arches cradling the foreground.', extra: { labelText: 'Sheltered Canopy' } },
  { code: 'C', label: 'Cavern / Enclosed', value: 'enclosed subterranean cavern ceiling', description: 'Protective rocky vault arching steeply above.', extra: { labelText: 'Enclosed Cavern' } },
  { code: 'T', label: 'Towering Vertical', value: 'towering vertical pillars reaching out of frame', description: 'Tall soaring columns drawing the eye upward.', extra: { labelText: 'Towering Pillars' } },
  { code: 'V', label: 'Zero-G Void', value: 'weightless void, no up or down', description: 'Floating geometric rings framing infinite depth.', extra: { labelText: 'Zero-G Void' } },
];

export const INTERACTION_PRESENCE_CODES: Array<
  DnaSegmentMeta<{ presenceEffect: string; userImpact: string; reactive: string[] }>
> = [
  { code: 'LPR', label: 'Living Plant Rebound', value: 'moss & grass flatten and spring back', description: 'Soft foliage dips gently beneath movement and rebounds.', extra: { presenceEffect: 'forest hushes briefly, then hums softly closer', userImpact: 'moss and soft fronds flatten and spring back', reactive: ['moss tufts', 'fern silhouettes', 'drifting spores'] } },
  { code: 'LQR', label: 'Liquid Ripples', value: 'concentric liquid ripples radiate from cursor', description: 'Every tap or sweep sends glossy rings outward.', extra: { presenceEffect: 'pond chorus pauses a beat before brightening', userImpact: 'shallow surface sends glowing ripples outward', reactive: ['pond surface', 'lily pads', 'water droplets'] } },
  { code: 'SWA', label: 'Swarm Toward User', value: 'particles drift gently toward cursor and avatar', description: 'Ambient motes curl curiously around your pointer.', extra: { presenceEffect: 'ambient warmth softens and draws nearer', userImpact: 'dust and glowing motes swirl gently toward presence', reactive: ['floating motes', 'rim light bloom', 'air currents'] } },
  { code: 'SCA', label: 'Scatter on Move', value: 'particles scatter swiftly away from sudden movement', description: 'Startled motes disperse cleanly as you sweep across.', extra: { presenceEffect: 'background audio ducks quietly and pulls back', userImpact: 'airborne flecks scatter wide before drifting back', reactive: ['spores', 'embers', 'shadows'] } },
  { code: 'SIL', label: 'Silence Falls', value: 'ambient field stills and softens on entry', description: 'The entire habitat drops into watchful calm.', extra: { presenceEffect: 'silence falls as ambient motion slows', userImpact: 'floating particles pause briefly before resuming', reactive: ['airborne specks', 'lighting pulse', 'echo tail'] } },
  { code: 'AMP', label: 'Sounds & Glow Amplify', value: 'lighting and particles brighten on presence', description: 'Energy blooms gently whenever you interact.', extra: { presenceEffect: 'harmonics and glow brighten enthusiastically', userImpact: 'lighting intensifies and halo rings bloom wider', reactive: ['halo rings', 'glow orbs', 'horizon rim'] } },
  { code: 'STG', label: 'Static / Glitch React', value: 'subtle scanline shimmer and arc jitter', description: 'Synthetic horizon flickers playfully at cursor touch.', extra: { presenceEffect: 'signal static spikes briefly into crisp pings', userImpact: 'grid shimmer and micro-arcs jump toward pointer', reactive: ['perspective grid', 'static arcs', 'neon rim'] } },
];

function findOrFallback<T extends { code: string }>(list: T[], code: string): T {
  return list.find((item) => item.code === code) ?? list[0];
}

export function encodeHabitatDna(codes: EnvironmentDnaCodes): string {
  return [
    codes.biome,
    codes.temperature,
    codes.lighting,
    codes.ambience,
    codes.cycle,
    codes.particle,
    codes.density,
    codes.terrain,
    codes.verticality,
    codes.presence,
  ]
    .map((s) => s.trim().toUpperCase())
    .join('_');
}

export function decodeHabitatDna(dna: string): {
  valid: boolean;
  codes: EnvironmentDnaCodes;
  errors: string[];
} {
  const clean = dna.trim().toUpperCase();
  const parts = clean.split('_').filter(Boolean);
  const errors: string[] = [];

  if (parts.length !== 10) {
    errors.push(`Expected 10 underscore-separated segments, found ${parts.length}.`);
  }

  const pick = (
    idx: number,
    label: string,
    list: Array<{ code: string }>
  ): string => {
    const raw = parts[idx] ?? '';
    const match = list.find((x) => x.code === raw);
    if (!match) {
      errors.push(`Invalid ${label} code "${raw || '(missing)'}".`);
      return list[0].code;
    }
    return match.code;
  };

  const codes: EnvironmentDnaCodes = {
    biome: pick(0, 'Biome', BIOME_CODES),
    temperature: pick(1, 'Temperature', TEMPERATURE_CODES),
    lighting: pick(2, 'Lighting', LIGHTING_CODES),
    ambience: pick(3, 'Ambience', AMBIENCE_BASE_CODES),
    cycle: pick(4, 'Cycle', LIGHT_CYCLE_CODES),
    particle: pick(5, 'Particle', PARTICLE_TYPE_CODES),
    density: pick(6, 'Density', PARTICLE_DENSITY_CODES),
    terrain: pick(7, 'Terrain', TERRAIN_CODES),
    verticality: pick(8, 'Verticality', VERTICALITY_CODES),
    presence: pick(9, 'Presence', INTERACTION_PRESENCE_CODES),
  };

  return { valid: errors.length === 0, codes, errors };
}

export function buildEnvironmentFromCodes(
  codes: EnvironmentDnaCodes,
  customDescription?: string
): EnvironmentLayer {
  const biome = findOrFallback(BIOME_CODES, codes.biome);
  const temp = findOrFallback(TEMPERATURE_CODES, codes.temperature);
  const light = findOrFallback(LIGHTING_CODES, codes.lighting);
  const amb = findOrFallback(AMBIENCE_BASE_CODES, codes.ambience);
  const cycle = findOrFallback(LIGHT_CYCLE_CODES, codes.cycle);
  const part = findOrFallback(PARTICLE_TYPE_CODES, codes.particle);
  const dens = findOrFallback(PARTICLE_DENSITY_CODES, codes.density);
  const terr = findOrFallback(TERRAIN_CODES, codes.terrain);
  const vert = findOrFallback(VERTICALITY_CODES, codes.verticality);
  const pres = findOrFallback(INTERACTION_PRESENCE_CODES, codes.presence);

  const description =
    customDescription ??
    `${biome.description} Framed by ${vert.value}, the floor settles into ${terr.value} lit by ${light.extra?.primary ?? light.value}.`;

  return {
    habitat: {
      type: biome.value,
      description,
      temperature: temp.value,
      lighting: {
        primary: light.extra?.primary ?? light.value,
        secondary: light.extra?.secondary ?? 'soft directional shadows',
        time_of_day_fixed: Boolean(cycle.extra?.fixed),
      },
      terrain: terr.value,
      verticality: vert.value,
    },
    ambience: {
      base_layer: amb.extra?.baseLayer ?? amb.value,
      intermittent: amb.extra?.intermittent ? [...amb.extra.intermittent] : [],
      user_presence_effect: pres.extra?.presenceEffect ?? 'ambient field responds subtly',
    },
    particles: {
      type: part.value,
      density: dens.extra?.level ?? 'medium',
      behavior: part.extra?.behavior ?? 'drift slowly in ambient air',
    },
    interaction: {
      user_impact: pres.extra?.userImpact ?? 'subtle motion ripples outward',
      reactive_elements: pres.extra?.reactive ? [...pres.extra.reactive] : [],
    },
    habitat_dna: encodeHabitatDna(codes),
  };
}

export const SPECIES_DEFAULT_DNA: Record<string, string> = {
  frog: 'FW_WA_BFL_WTC_PLP_GLW_M_DMUD_S_LQR',
  raccoon: 'DF_CO_BFL_SWB_S60_SFL_D_GMSO_S_LPR',
  cat: 'DF_WA_AMB_RST_D24_DST_L_GMSO_S_SWA',
  platypus: 'FW_MI_DLC_WTC_PLP_GLW_M_DMUD_S_LQR',
  bird: 'DF_WA_DLC_RST_D24_GLW_M_GMSO_S_SWA',
  ibis: 'OW_MI_OVC_RST_D24_DST_L_MGRT_F_SCA',
  jellyfish: 'UF_CO_BFL_WTC_PLP_SFL_D_VOID_V_LQR',
  moth: 'DF_MI_AMB_RST_D24_GLW_D_GMSO_S_SWA',
  bat: 'UM_CO_VGD_DRP_ECL_DST_M_GCRY_C_SIL',
  centaur: 'DF_MI_DLC_SWB_D24_DST_M_GMSO_F_LPR',
  unicorn: 'FV_CO_STG_HRM_S60_GLW_D_FSLV_F_AMP',
  vampire: 'BK_CO_AMB_VCS_ECL_ASH_M_GCRY_T_SIL',
  robot: 'MC_MI_HNR_DHM_FLK_ARC_M_MGRT_T_STG',
  dragon: 'IR_SC_AMB_SWB_FLK_EMB_D_CSIL_T_AMP',
  kitsune: 'DF_MI_AMB_RST_D24_GLW_M_GMSO_S_SWA',
  phoenix: 'DS_SC_AMB_HRM_S60_EMB_D_CSIL_T_AMP',
  owl: 'DF_CO_OVC_RST_D24_DST_L_GMSO_S_SIL',
  octopus: 'UF_CO_BFL_WTC_PLP_SFL_M_DMUD_S_LQR',
  triangleAlien: 'CV_UN_HNR_STN_FLK_ARC_M_LCHR_V_STG',
  abstractOrb: 'SV_CZ_STG_HRM_S60_GLW_L_VOID_V_AMP',
  blobSprite: 'FW_CO_BFL_DRP_S60_SFL_D_GMSO_C_LPR',
  humanoid: 'DF_MI_OVC_RST_D24_DST_L_GMSO_F_SWA',
};

const PRESET_DESCRIPTIONS: Record<string, string> = {
  'pip-frog':
    'Warm bioluminescent lily-pad marsh framed by drooping cattails and glowing reed silhouettes. Fireflies bob over glossy shallow ripples whenever Pip splashes or spots movement.',
  'bandit-raccoon':
    'Cool mossy deep-forest hollow tucked beneath ancient arching branches and carved stones. Drifting pale spores weave through turquoise fungi light while soft undergrowth springs back underfoot.',
  'caeley-cat':
    'Warm amber-lit window perch overlooking quiet evening woods. Soft dust motes float gently through golden beams while Caeley curls comfortably on mossy stone.',
  'billie-platypus':
    'Calm dappled billabong edged with smooth river reeds and glowing ripples. Gentle water laps across shallow mud shelves while fireflies drift overhead.',
  'kiwi-bird':
    'Sun-dappled emerald canopy alive with drifting golden light shafts and quiet evening insects. A cozy high perch built for head tilts and cheerful chirps.',
  'binford-ibis':
    'Breezy urban park edge at overcast twilight with weathered metal park fixtures and distant city hum. Dust motes scatter quickly whenever Binford spots a dropped chip.',
  'annie-jellyfish':
    'Weightless abyssal pelagic sanctuary bathed in soft bioluminescent cyan currents. Translucent bubbles and glowing spores ripple outward with every pulse of Aurelia’s bell.',
  'sora-moth':
    'Enchanted twilight forest clearing illuminated by a cluster of warm hovering lanterns and fireflies. Every gentle light draws Sora closer with fluttering wings.',
  'vesper-bat':
    'Quiet moonlit limestone cavern vault laced with soft crystalline echoes. Sound waves ripple through hushed air whenever Vesper emits a sonar ping.',
  'chiron-centaur':
    'Sun-filtered woodland meadow edge flanked by tall ancient oaks and springy moss. Dust motes hang lazily along the open trail built for steady cantering.',
  'lyra-unicorn':
    'Ethereal starlit valley dusted with shimmering silver frost and soaring harmonic luminescence. Glowing firefly motes brighten whenever Lyra channels her spiral horn.',
  'vlad-vampire':
    'Candle-warmed gothic stone sanctum rising into shadowed arches beneath perpetual eclipse twilight. Pale ash drifts lazily around Noctis’s levitating cloak.',
  'unit-r0b':
    'Pressurized clockwork bay framed by iron catwalks, rhythmic vent pipes, and flickering crimson telemetry lights. Micro-static arcs snap between relays during each hydraulic hiss.',
  'ember-dragon':
    'High volcanic ridge glowing with warm amber updrafts and drifting hearth embers. Cinder’s crimson wings shimmer against layered dusk basalt.',
  'kumi-kitsune':
    'Quiet shrine clearing bathed in warm paper-lantern amber and drifting firefly wisps. Soft moss springs gently beneath Inari’s dancing spirit tails.',
  'solaris-phoenix':
    'Sun-drenched golden dunes humming with warm rising thermals and shimmering flame sparks. Radiant embers spiral upward whenever Ignis flares her wings.',
  'barnabas-owl':
    'Hushed moonlit pine canopy framed by cool overcast twilight and soft falling dust motes. Deep quiet falls whenever Hoots swivels to listen.',
  'inky-octopus':
    'Luminous reef observation pool rippling softly with bioluminescent cyan currents and floating spores. Every tap sends glossy tidepool rings radiating outward.',
  'vex-triangle':
    'Edge-less cybernetic void stretching across mirrored liquid chrome and crisp perspective gridlines. Flickering red neon rims snap with micro-static arcs whenever Vex-3 detects a new signal.',
};

export function getDefaultEnvironmentForSpecies(
  speciesId: string,
  presetId?: string
): EnvironmentLayer {
  const dna = SPECIES_DEFAULT_DNA[speciesId] ?? SPECIES_DEFAULT_DNA.humanoid;
  const decoded = decodeHabitatDna(dna);
  const customDesc = presetId ? PRESET_DESCRIPTIONS[presetId] : undefined;
  return buildEnvironmentFromCodes(decoded.codes, customDesc);
}

export function randomizeEnvironment(seed = Date.now()): EnvironmentLayer {
  let state = Math.abs(Math.floor(seed)) % 2147483647 || 1337;
  const nextRand = () => {
    state = (state * 48271) % 2147483647;
    return state / 2147483647;
  };
  const pick = <T extends { code: string }>(arr: T[]): string =>
    arr[Math.floor(nextRand() * arr.length)].code;

  return buildEnvironmentFromCodes({
    biome: pick(BIOME_CODES),
    temperature: pick(TEMPERATURE_CODES),
    lighting: pick(LIGHTING_CODES),
    ambience: pick(AMBIENCE_BASE_CODES),
    cycle: pick(LIGHT_CYCLE_CODES),
    particle: pick(PARTICLE_TYPE_CODES.filter((p) => p.code !== 'NON')),
    density: pick(PARTICLE_DENSITY_CODES),
    terrain: pick(TERRAIN_CODES),
    verticality: pick(VERTICALITY_CODES),
    presence: pick(INTERACTION_PRESENCE_CODES),
  });
}

export interface HabitatVisualPalette {
  codes: EnvironmentDnaCodes;
  bgTop: string;
  bgMid: string;
  bgBottom: string;
  horizonColor: string;
  accentColor: string;
  glowColor: string;
  shaftColor: string;
  shaftOpacity: number;
  terrainShape: 'moss' | 'marsh' | 'chrome' | 'crystal' | 'grating' | 'dunes' | 'frost' | 'void';
  verticality: string;
  particleType: string;
  particleCount: number;
  presenceCode: string;
  cycleCode: string;
  isFixedTime: boolean;
}

export function getHabitatVisualPalette(env: EnvironmentLayer): HabitatVisualPalette {
  const { codes } = decodeHabitatDna(env.habitat_dna);
  const biome = findOrFallback(BIOME_CODES, codes.biome);
  const light = findOrFallback(LIGHTING_CODES, codes.lighting);
  const terr = findOrFallback(TERRAIN_CODES, codes.terrain);
  const dens = findOrFallback(PARTICLE_DENSITY_CODES, codes.density);
  const cycle = findOrFallback(LIGHT_CYCLE_CODES, codes.cycle);

  return {
    codes,
    bgTop: biome.extra?.bgTop ?? '#0f141d',
    bgMid: biome.extra?.bgMid ?? '#18202c',
    bgBottom: biome.extra?.bgBottom ?? '#0b0e14',
    horizonColor: biome.extra?.horizon ?? '#263242',
    accentColor: biome.extra?.accent ?? '#5fa8ff',
    glowColor: light.extra?.glow ?? '#5fa8ff',
    shaftColor: light.extra?.shaftColor ?? '#a6cbff',
    shaftOpacity: light.extra?.shaftOpacity ?? 0.11,
    terrainShape: terr.extra?.shape ?? 'moss',
    verticality: codes.verticality,
    particleType: codes.particle,
    particleCount: codes.particle === 'NON' ? 0 : dens.extra?.count ?? 14,
    presenceCode: codes.presence,
    cycleCode: codes.cycle,
    isFixedTime: Boolean(env.habitat.lighting.time_of_day_fixed ?? cycle.extra?.fixed),
  };
}

export interface EnvironmentParticleSpec {
  id: number;
  baseX: number; // 0..400
  baseY: number; // 0..400
  radius: number;
  speed: number;
  phase: number;
  driftX: number;
  driftY: number;
  alpha: number;
}

export function generateEnvironmentParticles(
  env: EnvironmentLayer
): EnvironmentParticleSpec[] {
  const palette = getHabitatVisualPalette(env);
  if (palette.particleCount <= 0) return [];

  // Deterministic seed derived from DNA string so layout is stable across renders
  let seed = 2166136261;
  for (let i = 0; i < env.habitat_dna.length; i++) {
    seed ^= env.habitat_dna.charCodeAt(i);
    seed = Math.imul(seed, 16777619) >>> 0;
  }
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  const out: EnvironmentParticleSpec[] = [];
  for (let i = 0; i < palette.particleCount; i++) {
    out.push({
      id: i,
      baseX: 16 + rand() * 368,
      baseY: 18 + rand() * 340,
      radius: 1.4 + rand() * (palette.particleType === 'GLW' ? 3.2 : 2.1),
      speed: 0.45 + rand() * 1.1,
      phase: rand() * Math.PI * 2,
      driftX: 10 + rand() * 20,
      driftY: 12 + rand() * 28,
      alpha: 0.35 + rand() * 0.55,
    });
  }
  return out;
}
