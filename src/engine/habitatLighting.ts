import { decodeHabitatDna, getHabitatVisualPalette } from './environmentEngine';
import type { EnvironmentLayer, HabitatLightingConfig } from './types';

export type HabitatLightingMode = 'natural' | 'neon' | 'ethereal' | 'frost' | 'void';

export interface HabitatLightingProfile {
  lightingCode: string;
  biomeCode: string;
  cycleCode: string;
  presenceCode: string;
  verticality: string;
  mode: HabitatLightingMode;
  label: string;
  rimColor: string;
  bounceColor: string;
  shadowColor: string;
  ambientTintColor: string;
  rimAngleDeg: number;
  baseOffsetX: number;
  baseOffsetY: number;
  rimStrength: number;       // 0..1 base intensity multiplier
  bounceStrength: number;    // 0..1
  tintStrength: number;      // 0..0.18
  haloStrength: number;      // 0..0.42
  bloomBlur: number;         // px Gaussian blur for soft rim edge
  vignetteStrength: number;  // 0..0.6
  scanlineStrength: number;  // 0..0.18
  isFixedTime: boolean;
}

export interface HabitatLightingFrame {
  enabled: boolean;
  intensity: number; // 0..100
  rimOffsetX: number;
  rimOffsetY: number;
  rimAlpha: number;
  bounceAlpha: number;
  tintAlpha: number;
  haloAlpha: number;
  vignetteAlpha: number;
  scanlineAlpha: number;
  flickerFactor: number;
  pulseFactor: number;
}

export const DEFAULT_HABITAT_LIGHTING_CONFIG: HabitatLightingConfig = {
  enabled: true,
  intensity: 75,
  rimLight: true,
  groundBounce: true,
  postFx: true,
};

export function resolveLightingConfig(env?: EnvironmentLayer): HabitatLightingConfig {
  const raw = env?.lighting_fx;
  if (!raw) return { ...DEFAULT_HABITAT_LIGHTING_CONFIG };
  return {
    enabled: Boolean(raw.enabled),
    intensity: Math.max(0, Math.min(100, Number.isFinite(raw.intensity) ? Math.round(raw.intensity) : 75)),
    rimLight: raw.rimLight !== false,
    groundBounce: raw.groundBounce !== false,
    postFx: raw.postFx !== false,
  };
}

const LIGHTING_PRESET_TUNING: Record<
  string,
  {
    mode: HabitatLightingMode;
    label: string;
    rimStrength: number;
    bounceStrength: number;
    tintStrength: number;
    haloStrength: number;
    bloomBlur: number;
    vignetteStrength: number;
    scanlineStrength: number;
    angleOffsetDeg: number;
  }
> = {
  BFL: {
    mode: 'ethereal',
    label: 'Biolume Rim',
    rimStrength: 0.72,
    bounceStrength: 0.42,
    tintStrength: 0.08,
    haloStrength: 0.24,
    bloomBlur: 1.6,
    vignetteStrength: 0.36,
    scanlineStrength: 0,
    angleOffsetDeg: -22,
  },
  HNR: {
    mode: 'neon',
    label: 'Neon Crimson Rim',
    rimStrength: 0.9,
    bounceStrength: 0.48,
    tintStrength: 0.11,
    haloStrength: 0.3,
    bloomBlur: 1.3,
    vignetteStrength: 0.46,
    scanlineStrength: 0.09,
    angleOffsetDeg: 38,
  },
  DLC: {
    mode: 'natural',
    label: 'Canopy Sunlight',
    rimStrength: 0.56,
    bounceStrength: 0.26,
    tintStrength: 0.05,
    haloStrength: 0.14,
    bloomBlur: 2.0,
    vignetteStrength: 0.22,
    scanlineStrength: 0,
    angleOffsetDeg: -52,
  },
  OVC: {
    mode: 'natural',
    label: 'Overcast Soft Rim',
    rimStrength: 0.42,
    bounceStrength: 0.2,
    tintStrength: 0.05,
    haloStrength: 0.1,
    bloomBlur: 2.2,
    vignetteStrength: 0.24,
    scanlineStrength: 0,
    angleOffsetDeg: -90,
  },
  AMB: {
    mode: 'natural',
    label: 'Amber Ember Uplight',
    rimStrength: 0.78,
    bounceStrength: 0.52,
    tintStrength: 0.1,
    haloStrength: 0.25,
    bloomBlur: 1.8,
    vignetteStrength: 0.4,
    scanlineStrength: 0,
    angleOffsetDeg: 112,
  },
  STG: {
    mode: 'ethereal',
    label: 'Starlight Halo',
    rimStrength: 0.74,
    bounceStrength: 0.32,
    tintStrength: 0.08,
    haloStrength: 0.32,
    bloomBlur: 2.1,
    vignetteStrength: 0.42,
    scanlineStrength: 0,
    angleOffsetDeg: -68,
  },
  CLD: {
    mode: 'frost',
    label: 'Frost Silver Rim',
    rimStrength: 0.64,
    bounceStrength: 0.34,
    tintStrength: 0.07,
    haloStrength: 0.18,
    bloomBlur: 1.5,
    vignetteStrength: 0.32,
    scanlineStrength: 0,
    angleOffsetDeg: -36,
  },
  VGD: {
    mode: 'void',
    label: 'Void Silhouette Rim',
    rimStrength: 0.84,
    bounceStrength: 0.3,
    tintStrength: 0.06,
    haloStrength: 0.22,
    bloomBlur: 1.4,
    vignetteStrength: 0.52,
    scanlineStrength: 0.03,
    angleOffsetDeg: 148,
  },
};

const VERTICALITY_ANGLE_BIAS: Record<string, number> = {
  F: 0,
  S: -14,
  C: 18,
  T: 26,
  V: 8,
};

const TERRAIN_BOUNCE_BOOST: Record<string, number> = {
  chrome: 0.14,
  marsh: 0.1,
  crystal: 0.12,
  frost: 0.08,
  moss: 0.03,
  grating: 0.06,
  dunes: 0.05,
  void: 0.02,
};

export function buildHabitatLightingProfile(env: EnvironmentLayer): HabitatLightingProfile {
  const { codes } = decodeHabitatDna(env.habitat_dna);
  const palette = getHabitatVisualPalette(env);
  const tuning = LIGHTING_PRESET_TUNING[codes.lighting] ?? LIGHTING_PRESET_TUNING.BFL;
  const angleBias = VERTICALITY_ANGLE_BIAS[codes.verticality] ?? 0;
  const rimAngleDeg = tuning.angleOffsetDeg + angleBias;
  const rad = (rimAngleDeg * Math.PI) / 180;
  const offsetMag = 3.2;

  const bounceBoost = TERRAIN_BOUNCE_BOOST[palette.terrainShape] ?? 0;
  const scanlineExtra = codes.presence === 'STG' ? 0.04 : 0;

  return {
    lightingCode: codes.lighting,
    biomeCode: codes.biome,
    cycleCode: codes.cycle,
    presenceCode: codes.presence,
    verticality: codes.verticality,
    mode: tuning.mode,
    label: tuning.label,
    rimColor: palette.glowColor,
    bounceColor:
      palette.terrainShape === 'chrome' || palette.terrainShape === 'marsh'
        ? palette.accentColor
        : palette.glowColor,
    shadowColor: palette.bgBottom,
    ambientTintColor: palette.shaftColor,
    rimAngleDeg,
    baseOffsetX: Number((Math.cos(rad) * offsetMag).toFixed(2)),
    baseOffsetY: Number((Math.sin(rad) * offsetMag).toFixed(2)),
    rimStrength: tuning.rimStrength,
    bounceStrength: Math.min(0.85, tuning.bounceStrength + bounceBoost),
    tintStrength: tuning.tintStrength,
    haloStrength: tuning.haloStrength,
    bloomBlur: tuning.bloomBlur,
    vignetteStrength: tuning.vignetteStrength,
    scanlineStrength: Math.min(0.18, tuning.scanlineStrength + scanlineExtra),
    isFixedTime: palette.isFixedTime,
  };
}

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

export function sampleHabitatLightingFrame(
  profile: HabitatLightingProfile,
  opts: {
    config?: Partial<HabitatLightingConfig>;
    timeMs: number;
    pointerX?: number;
    pointerY?: number;
    pointerActive?: boolean;
  }
): HabitatLightingFrame {
  const cfg = {
    ...DEFAULT_HABITAT_LIGHTING_CONFIG,
    ...opts.config,
  };
  const intensity = Math.max(0, Math.min(100, cfg.intensity));
  const scale = cfg.enabled ? intensity / 100 : 0;

  if (!cfg.enabled || scale <= 0.001) {
    return {
      enabled: false,
      intensity,
      rimOffsetX: profile.baseOffsetX,
      rimOffsetY: profile.baseOffsetY,
      rimAlpha: 0,
      bounceAlpha: 0,
      tintAlpha: 0,
      haloAlpha: 0,
      vignetteAlpha: 0,
      scanlineAlpha: 0,
      flickerFactor: 1,
      pulseFactor: 1,
    };
  }

  const t = opts.timeMs;
  const flickerFactor = profile.isFixedTime
    ? 1
    : profile.cycleCode === 'FLK'
      ? Math.max(0.58, 1 + Math.sin(t * 0.019) * 0.14 + (Math.sin(t * 0.053) > 0.86 ? -0.3 : 0))
      : 1;

  const pulseFactor = profile.isFixedTime
    ? 1
    : profile.cycleCode === 'PLP'
      ? 0.88 + Math.sin(t * 0.0018) * 0.18
      : profile.cycleCode === 'S60' || profile.cycleCode === 'D24'
        ? 0.94 + Math.sin(t * 0.0006) * 0.08
        : 1;

  const active = Boolean(opts.pointerActive);
  const presenceMult = active
    ? profile.presenceCode === 'AMP'
      ? 1.28
      : profile.presenceCode === 'SIL'
        ? 0.72
        : profile.presenceCode === 'STG'
          ? 1.12
          : 1.04
    : 1;

  const px = Number.isFinite(opts.pointerX) ? (opts.pointerX ?? 0) : 0;
  const py = Number.isFinite(opts.pointerY) ? (opts.pointerY ?? 0) : 0;

  const mod = scale * flickerFactor * pulseFactor * presenceMult;

  return {
    enabled: true,
    intensity,
    rimOffsetX: Number((profile.baseOffsetX + px * 1.4).toFixed(2)),
    rimOffsetY: Number((profile.baseOffsetY + py * 1.1).toFixed(2)),
    rimAlpha: cfg.rimLight ? clamp01(profile.rimStrength * mod) : 0,
    bounceAlpha: cfg.groundBounce ? clamp01(profile.bounceStrength * mod) : 0,
    tintAlpha: cfg.postFx ? Math.min(0.22, profile.tintStrength * mod) : 0,
    haloAlpha: cfg.rimLight ? Math.min(0.5, profile.haloStrength * mod) : 0,
    vignetteAlpha: cfg.postFx ? Math.min(0.62, profile.vignetteStrength * scale) : 0,
    scanlineAlpha:
      cfg.postFx && profile.scanlineStrength > 0
        ? Math.min(0.22, profile.scanlineStrength * scale * (active && profile.presenceCode === 'STG' ? 1.55 : 1))
        : 0,
    flickerFactor: Number(flickerFactor.toFixed(3)),
    pulseFactor: Number(pulseFactor.toFixed(3)),
  };
}
