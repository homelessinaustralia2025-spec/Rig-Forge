import { computeMoodBaseline, resolveAffinityState } from './affinityEngine';
import { getDefaultEnvironmentForSpecies } from './environmentEngine';
import { resolveGazeConfig } from './gazeEngine';
import { resolveLightingConfig } from './habitatLighting';
import { countEquippedProps, resolveEquippedProps } from './propsEngine';
import { getEffectiveSpecies } from './species';
import { resolveSpringPhysicsConfig } from './springPhysics';
import type {
  AvatarProfile,
  EmotionId,
  EnvironmentLayer,
  EquippedPropsState,
  GazeReactiveConfig,
  SpringPhysicsConfig,
} from './types';
import type { VoiceProfile } from './voiceProfiles';

export const CREATURE_DNA_VERSION = 'RF1';

export interface CreatureDnaLayerSummary {
  label: string;
  value: string;
}

export interface CreatureDnaPayload {
  v: typeof CREATURE_DNA_VERSION;
  profile: AvatarProfile;
  voiceOverride?: Partial<VoiceProfile>;
}

export interface EncodedCreatureDna {
  shortCode: string;
  token: string;
  checksum: string;
  payloadBytes: number;
  summary: CreatureDnaLayerSummary[];
}

export type DecodedCreatureDnaResult =
  | {
      ok: true;
      profile: AvatarProfile;
      voiceOverride?: Partial<VoiceProfile>;
      shortCode: string;
      checksum: string;
    }
  | {
      ok: false;
      error: string;
    };

export interface OverlayExportOptions {
  transparent?: boolean;
  includeHabitatBackdrop?: boolean;
  mirrorHorizontal?: boolean;
  scale?: number; // 0.6 - 1.4
  showNameBadge?: boolean;
}

export interface SpriteSheetCell {
  index: number;
  col: number;
  row: number;
  x: number;
  y: number;
  size: number;
  emotion: EmotionId;
  label: string;
}

export interface SpriteSheetLayout {
  frameCount: number;
  frameSize: number;
  columns: number;
  rows: number;
  width: number;
  height: number;
  cells: SpriteSheetCell[];
}

const DEFAULT_SPRITE_POSES: Array<{ emotion: EmotionId; label: string }> = [
  { emotion: 'neutral', label: 'Neutral' },
  { emotion: 'happy', label: 'Happy' },
  { emotion: 'surprised', label: 'Surprised' },
  { emotion: 'curious', label: 'Curious' },
  { emotion: 'sad', label: 'Sad' },
  { emotion: 'angry', label: 'Angry' },
  { emotion: 'focused', label: 'Focused' },
  { emotion: 'empathetic', label: 'Empathetic' },
];

/** Deterministic 32-bit FNV-1a checksum rendered as 6 uppercase hex chars. */
export function computeDnaChecksum(input: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).toUpperCase().padStart(8, '0').slice(0, 6);
}

/** Portable UTF-8 safe base64url encoder (works in both Browser and Node). */
export function utf8ToBase64Url(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  const b64 =
    typeof btoa === 'function'
      ? btoa(binary)
      : Buffer.from(bytes).toString('base64');
  return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

/** Portable UTF-8 safe base64url decoder (works in both Browser and Node). */
export function base64UrlToUtf8(token: string): string {
  const padded = token.replace(/-/g, '+').replace(/_/g, '/');
  const mod = padded.length % 4;
  const full = mod === 0 ? padded : padded + '='.repeat(4 - mod);
  if (typeof atob === 'function') {
    const binary = atob(full);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new TextDecoder().decode(bytes);
  }
  return new TextDecoder().decode(Buffer.from(full, 'base64'));
}

function buildCompactSpeciesCode(speciesId: string): string {
  const map: Record<string, string> = {
    humanoid: 'HUM',
    frog: 'FRG',
    raccoon: 'RAC',
    cat: 'CAT',
    platypus: 'PLT',
    bird: 'BRD',
    ibis: 'IBS',
    jellyfish: 'JLY',
    moth: 'MTH',
    bat: 'BAT',
    centaur: 'CTR',
    unicorn: 'UNI',
    vampire: 'VMP',
    robot: 'RBT',
    dragon: 'DRG',
    kitsune: 'KTS',
    phoenix: 'PHX',
    owl: 'OWL',
    octopus: 'OCT',
    triangleAlien: 'TRI',
    abstractOrb: 'ORB',
    blobSprite: 'BLB',
  };
  if (map[speciesId]) return map[speciesId];
  return speciesId.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 4) || 'CUS';
}

function buildCompactStyleCode(style: string): string {
  const map: Record<string, string> = {
    realistic: 'RL',
    anime: 'AN',
    abstract: 'AB',
    pixel: 'PX',
  };
  return map[style] ?? style.slice(0, 2).toUpperCase();
}

function normalizeProfileSnapshot(profile: AvatarProfile): {
  baked: AvatarProfile;
  env: EnvironmentLayer;
  props: EquippedPropsState;
  spring: SpringPhysicsConfig;
  gaze: GazeReactiveConfig;
} {
  const species = getEffectiveSpecies(profile);
  const env =
    profile.environment ?? getDefaultEnvironmentForSpecies(species.id, profile.id);
  const lightingFx = resolveLightingConfig(env);
  const bakedEnv: EnvironmentLayer = { ...env, lighting_fx: lightingFx };
  const props = resolveEquippedProps(profile);
  const spring = resolveSpringPhysicsConfig(profile);
  const gaze = resolveGazeConfig(profile);
  const affinity = resolveAffinityState(profile, species);

  const baked: AvatarProfile = {
    ...profile,
    visual: {
      ...profile.visual,
      species,
    },
    environment: bakedEnv,
    props,
    springPhysics: spring,
    gaze,
    affinity,
  };
  return { baked, env: bakedEnv, props, spring, gaze };
}

/**
 * Encodes an entire RigForge character (species, style, proportions, props,
 * habitat DNA, lighting FX, springs, gaze, affinity, and optional voice override)
 * into a deterministic short code and portable offline base64url DNA token.
 */
export function encodeCreatureDna(
  profile: AvatarProfile,
  voiceOverride?: Partial<VoiceProfile>
): EncodedCreatureDna {
  const { baked, env, props, spring, gaze } = normalizeProfileSnapshot(profile);
  const species = getEffectiveSpecies(baked);
  const affinity = resolveAffinityState(baked, species);
  const baseline = computeMoodBaseline(affinity);

  const cleanVoice =
    voiceOverride && Object.keys(voiceOverride).length > 0 ? voiceOverride : undefined;

  const canonicalProfile: AvatarProfile = {
    ...baked,
    id: 'dna',
    updatedAt: '',
    affinity: baked.affinity
      ? { ...baked.affinity, lastUpdatedAt: '' }
      : undefined,
  };

  const payload: CreatureDnaPayload = {
    v: CREATURE_DNA_VERSION,
    profile: canonicalProfile,
    ...(cleanVoice ? { voiceOverride: cleanVoice } : {}),
  };

  const json = JSON.stringify(payload);
  const encodedBody = utf8ToBase64Url(json);
  const checksum = computeDnaChecksum(encodedBody);
  const propCount = countEquippedProps(props);
  const habitatTag = env.habitat_dna.split('_').slice(0, 3).join('');
  const affTag = `A${Math.round(affinity.score)}`;
  const shortCode = `${CREATURE_DNA_VERSION}-${buildCompactSpeciesCode(species.id)}-${buildCompactStyleCode(baked.visual.style)}-P${propCount}-${habitatTag}-${affTag}-${checksum}`;
  const token = `${CREATURE_DNA_VERSION.toLowerCase()}:${checksum}:${encodedBody}`;

  const summary: CreatureDnaLayerSummary[] = [
    { label: 'Species', value: species.name },
    { label: 'Art Style', value: baked.visual.style },
    { label: 'Props', value: propCount === 0 ? 'None' : `${propCount} equipped` },
    { label: 'Habitat', value: env.habitat_dna.split('_').slice(0, 4).join('_') },
    {
      label: 'Lighting FX',
      value: env.lighting_fx?.enabled === false ? 'Off' : `${env.lighting_fx?.intensity ?? 75}%`,
    },
    {
      label: 'Springs',
      value: spring.enabled ? `${spring.strength}%` : 'Off',
    },
    {
      label: 'Gaze',
      value: gaze.enabled ? `${gaze.trackingStrength}% track` : 'Off',
    },
    {
      label: 'Bond',
      value: `${baseline.tierLabel} (${Math.round(affinity.score)})`,
    },
  ];

  return {
    shortCode,
    token,
    checksum,
    payloadBytes: new TextEncoder().encode(json).length,
    summary,
  };
}

/**
 * Validates checksum and decodes a portable RigForge DNA token (`rf1:<checksum>:<b64url>`)
 * or raw profile JSON back into a complete normalized `AvatarProfile`.
 */
export function decodeCreatureDna(
  rawInput: string,
  fallbackId?: string
): DecodedCreatureDnaResult {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { ok: false, error: 'Paste a RigForge DNA token (rf1:...) or character JSON.' };
  }

  let parsedPayload: Partial<CreatureDnaPayload> | null = null;
  let verifiedChecksum = '';

  if (trimmed.toLowerCase().startsWith('rf1:')) {
    const parts = trimmed.split(':');
    if (parts.length !== 3 || !parts[1] || !parts[2]) {
      return {
        ok: false,
        error: 'Malformed DNA token. Expected format rf1:<checksum>:<data>.',
      };
    }
    const providedChecksum = parts[1].toUpperCase();
    const encodedBody = parts[2];
    const expectedChecksum = computeDnaChecksum(encodedBody);
    if (providedChecksum !== expectedChecksum) {
      return {
        ok: false,
        error: `Checksum mismatch (expected ${expectedChecksum}, got ${providedChecksum}). Token may be incomplete or altered.`,
      };
    }
    verifiedChecksum = expectedChecksum;
    try {
      const jsonStr = base64UrlToUtf8(encodedBody);
      parsedPayload = JSON.parse(jsonStr) as Partial<CreatureDnaPayload>;
    } catch {
      return { ok: false, error: 'Could not decode DNA payload bytes.' };
    }
  } else if (trimmed.startsWith('{')) {
    try {
      const obj = JSON.parse(trimmed) as Record<string, unknown>;
      if (obj.profile && typeof obj.profile === 'object') {
        parsedPayload = obj as Partial<CreatureDnaPayload>;
      } else {
        parsedPayload = {
          v: CREATURE_DNA_VERSION,
          profile: obj as unknown as AvatarProfile,
        };
      }
      verifiedChecksum = computeDnaChecksum(JSON.stringify(parsedPayload));
    } catch (err) {
      return {
        ok: false,
        error: err instanceof Error ? `Invalid JSON: ${err.message}` : 'Invalid JSON.',
      };
    }
  } else {
    return {
      ok: false,
      error: 'Unrecognized format. Paste an rf1:... DNA token (not the short display code).',
    };
  }

  const candidate = parsedPayload?.profile;
  if (
    !candidate ||
    typeof candidate !== 'object' ||
    !candidate.visual ||
    !candidate.personality ||
    !candidate.movement ||
    !candidate.voice
  ) {
    return {
      ok: false,
      error: 'DNA payload is missing required avatar sections (visual, personality, movement, voice).',
    };
  }

  const nowIso = new Date().toISOString();
  const normalized: AvatarProfile = {
    ...candidate,
    id: fallbackId ?? (candidate.id && candidate.id !== 'dna' ? candidate.id : `dna-${Date.now()}`),
    updatedAt: nowIso,
    affinity: candidate.affinity
      ? { ...candidate.affinity, lastUpdatedAt: candidate.affinity.lastUpdatedAt || nowIso }
      : undefined,
  };

  const reencoded = encodeCreatureDna(normalized, parsedPayload?.voiceOverride);
  return {
    ok: true,
    profile: normalizeProfileSnapshot(normalized).baked,
    voiceOverride: parsedPayload?.voiceOverride,
    shortCode: reencoded.shortCode,
    checksum: verifiedChecksum,
  };
}

/** Pure grid layout math for exporting multi-pose sprite sheets. */
export function computeSpriteSheetLayout(
  frameCount: number,
  frameSize: number,
  preferredColumns?: number
): SpriteSheetLayout {
  const safeCount = Math.max(1, Math.min(8, Math.round(frameCount)));
  const safeSize = Math.max(64, Math.min(1024, Math.round(frameSize)));
  const columns =
    preferredColumns && preferredColumns >= 1
      ? Math.min(safeCount, Math.round(preferredColumns))
      : safeCount <= 4
        ? safeCount
        : Math.ceil(safeCount / 2);
  const rows = Math.ceil(safeCount / columns);
  const cells: SpriteSheetCell[] = [];

  for (let i = 0; i < safeCount; i += 1) {
    const col = i % columns;
    const row = Math.floor(i / columns);
    const pose = DEFAULT_SPRITE_POSES[i % DEFAULT_SPRITE_POSES.length];
    cells.push({
      index: i,
      col,
      row,
      x: col * safeSize,
      y: row * safeSize,
      size: safeSize,
      emotion: pose.emotion,
      label: pose.label,
    });
  }

  return {
    frameCount: safeCount,
    frameSize: safeSize,
    columns,
    rows,
    width: columns * safeSize,
    height: rows * safeSize,
    cells,
  };
}

/**
 * Generates a self-contained transparent OBS/stream browser-source overlay HTML
 * built directly from the live character SVG snapshot + lightweight idle motion,
 * zero external URLs, zero editor chrome, and embedded Creature DNA.
 */
export function buildTransparentOverlayBundle(
  profile: AvatarProfile,
  svgMarkup: string,
  options: OverlayExportOptions = {}
): string {
  const transparent = options.transparent !== false;
  const includeHabitatGlow = options.includeHabitatBackdrop === true;
  const mirror = options.mirrorHorizontal === true;
  const scale = Math.max(0.6, Math.min(1.4, options.scale ?? 1));
  const showNameBadge = options.showNameBadge === true;
  const dna = encodeCreatureDna(profile);
  const species = getEffectiveSpecies(profile);
  const affinity = resolveAffinityState(profile, species);
  const baseline = computeMoodBaseline(affinity);
  const bgStyle = transparent ? 'transparent' : profile.visual.palette.background;
  const safeTitle = `${profile.name} — OBS Overlay`.replace(/[<>&"]/g, '');
  const safeName = profile.name.replace(/[<>&"]/g, '');
  const safeCode = dna.shortCode.replace(/[<>&"]/g, '');
  const safeSvg = svgMarkup.replace(/<script[\s\S]*?<\/script>/gi, '');

  const glowBlock = includeHabitatGlow
    ? `<div class="glow" aria-hidden="true"></div>`
    : '';

  const badgeBlock = showNameBadge
    ? `<div class="badge">${safeName} · ${baseline.tierLabel}</div>`
    : '';

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<meta name="rigforge-dna" content="${safeCode}" />
<title>${safeTitle}</title>
<style>
  html, body {
    margin: 0;
    padding: 0;
    width: 100%;
    height: 100%;
    overflow: hidden;
    background: ${bgStyle} !important;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
  }
  .stage {
    position: relative;
    width: 100vw;
    height: 100vh;
    display: flex;
    align-items: flex-end;
    justify-content: center;
    background: ${bgStyle};
  }
  .glow {
    position: absolute;
    inset: 0;
    pointer-events: none;
    background: radial-gradient(40% 42% at 50% 62%, ${profile.visual.palette.accent}55, transparent 72%);
  }
  .avatar-wrap {
    position: relative;
    width: min(92vw, 92vh);
    height: min(92vw, 92vh);
    display: flex;
    align-items: flex-end;
    justify-content: center;
    transform-origin: center bottom;
    cursor: pointer;
    animation: rf-breathe 3.6s ease-in-out infinite;
    ${mirror ? '--rf-flip: -1;' : '--rf-flip: 1;'}
    --rf-scale: ${scale.toFixed(2)};
  }
  .avatar-wrap svg {
    width: 100%;
    height: 100%;
    display: block;
    overflow: visible;
  }
  .avatar-wrap.poke {
    animation: rf-poke 0.42s cubic-bezier(0.22, 1.35, 0.36, 1) 1, rf-breathe 3.6s ease-in-out infinite 0.42s;
  }
  .badge {
    position: absolute;
    bottom: 14px;
    left: 50%;
    transform: translateX(-50%);
    padding: 5px 12px;
    border-radius: 999px;
    background: rgba(16, 18, 22, 0.72);
    color: #eceff4;
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.02em;
    pointer-events: none;
    white-space: nowrap;
  }
  @keyframes rf-breathe {
    0%, 100% { transform: scaleX(var(--rf-flip)) scale(var(--rf-scale)) translateY(0px); }
    50% { transform: scaleX(var(--rf-flip)) scale(calc(var(--rf-scale) * 1.012), calc(var(--rf-scale) * 1.022)) translateY(-5px); }
  }
  @keyframes rf-poke {
    0% { transform: scaleX(var(--rf-flip)) scale(calc(var(--rf-scale) * 1.06), calc(var(--rf-scale) * 0.92)) translateY(4px); }
    45% { transform: scaleX(var(--rf-flip)) scale(calc(var(--rf-scale) * 0.95), calc(var(--rf-scale) * 1.08)) translateY(-16px); }
    100% { transform: scaleX(var(--rf-flip)) scale(var(--rf-scale)) translateY(0px); }
  }
  @media (prefers-reduced-motion: reduce) {
    .avatar-wrap { animation: none; transform: scaleX(var(--rf-flip)) scale(var(--rf-scale)); }
  }
</style>
</head>
<body>
  <div class="stage" data-dna="${safeCode}">
    ${glowBlock}
    <div class="avatar-wrap" id="avatarWrap" title="Click to bounce">
      ${safeSvg}
    </div>
    ${badgeBlock}
  </div>
  <script>
    (function () {
      var CREATURE_DNA_CODE = ${JSON.stringify(dna.shortCode)};
      var BASELINE_EMOTION = ${JSON.stringify(baseline.baselineEmotion)};
      var wrap = document.getElementById('avatarWrap');
      if (wrap) {
        wrap.setAttribute('data-dna', CREATURE_DNA_CODE);
        wrap.setAttribute('data-baseline-emotion', BASELINE_EMOTION);
        wrap.addEventListener('click', function () {
          wrap.classList.remove('poke');
          void wrap.offsetWidth;
          wrap.classList.add('poke');
        });
      }
    })();
  </script>
</body>
</html>`;
}
