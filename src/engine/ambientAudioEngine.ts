import { decodeHabitatDna } from './environmentEngine';
import type { EnvironmentLayer } from './types';

export type SoundscapeNoiseKind = 'pink' | 'brown' | 'white' | 'none';
export type SoundscapeOscWave = 'sine' | 'triangle' | 'sawtooth';

export interface SoundscapeRecipe {
  dna: string;
  ambienceCode: string;
  temperatureCode: string;
  cycleCode: string;
  presenceCode: string;
  noiseKind: SoundscapeNoiseKind;
  noiseGain: number;       // 0..0.4
  filterType: 'lowpass' | 'bandpass' | 'highpass';
  filterFreqHz: number;    // 80..3200
  filterQ: number;         // 0.3..6
  lfoRateHz: number;       // 0.04..1.4
  lfoDepthHz: number;      // 0..600
  droneFreqHz: number;     // 40..360
  droneHarmonyRatio: number; // e.g. 1.5 (fifth), 2 (octave), 1.005 (detune)
  droneWave: SoundscapeOscWave;
  droneGain: number;       // 0..0.25
  intermittentKind: 'croak' | 'drip' | 'chime' | 'static' | 'rustle' | 'valve' | 'pulse';
  intermittentIntervalMs: [number, number];
  intermittentLabel: string;
  presenceLabel: string;
}

export interface AmbientAudioSnapshot {
  enabled: boolean;
  muted: boolean;
  volume: number; // 0..100
  presenceActive: boolean;
  lastBurstLabel: string;
  supported: boolean;
  recipe: SoundscapeRecipe | null;
}

const BASE_RECIPES: Record<string, Omit<SoundscapeRecipe, 'dna' | 'ambienceCode' | 'temperatureCode' | 'cycleCode' | 'presenceCode' | 'presenceLabel'>> = {
  SWB: {
    noiseKind: 'pink',
    noiseGain: 0.24,
    filterType: 'bandpass',
    filterFreqHz: 340,
    filterQ: 1.4,
    lfoRateHz: 0.14,
    lfoDepthHz: 210,
    droneFreqHz: 82,
    droneHarmonyRatio: 1.5,
    droneWave: 'sine',
    droneGain: 0.04,
    intermittentKind: 'rustle',
    intermittentIntervalMs: [3200, 6800],
    intermittentLabel: 'wind gust / leaf rustle',
  },
  DHM: {
    noiseKind: 'brown',
    noiseGain: 0.14,
    filterType: 'lowpass',
    filterFreqHz: 260,
    filterQ: 0.8,
    lfoRateHz: 0.22,
    lfoDepthHz: 60,
    droneFreqHz: 58,
    droneHarmonyRatio: 1.015,
    droneWave: 'sawtooth',
    droneGain: 0.09,
    intermittentKind: 'valve',
    intermittentIntervalMs: [4000, 8200],
    intermittentLabel: 'valve hiss / relay chime',
  },
  WTC: {
    noiseKind: 'pink',
    noiseGain: 0.18,
    filterType: 'lowpass',
    filterFreqHz: 560,
    filterQ: 0.9,
    lfoRateHz: 0.28,
    lfoDepthHz: 260,
    droneFreqHz: 96,
    droneHarmonyRatio: 1.5,
    droneWave: 'triangle',
    droneGain: 0.03,
    intermittentKind: 'croak',
    intermittentIntervalMs: [2800, 5600],
    intermittentLabel: 'marsh croak / bubble plop',
  },
  DRP: {
    noiseKind: 'brown',
    noiseGain: 0.1,
    filterType: 'lowpass',
    filterFreqHz: 310,
    filterQ: 1.1,
    lfoRateHz: 0.08,
    lfoDepthHz: 90,
    droneFreqHz: 73,
    droneHarmonyRatio: 2.0,
    droneWave: 'sine',
    droneGain: 0.04,
    intermittentKind: 'drip',
    intermittentIntervalMs: [2100, 4900],
    intermittentLabel: 'resonant cavern drip',
  },
  RST: {
    noiseKind: 'pink',
    noiseGain: 0.16,
    filterType: 'bandpass',
    filterFreqHz: 720,
    filterQ: 0.9,
    lfoRateHz: 0.18,
    lfoDepthHz: 180,
    droneFreqHz: 110,
    droneHarmonyRatio: 1.5,
    droneWave: 'sine',
    droneGain: 0.025,
    intermittentKind: 'rustle',
    intermittentIntervalMs: [3000, 6200],
    intermittentLabel: 'evening breeze / cricket',
  },
  STN: {
    noiseKind: 'white',
    noiseGain: 0.11,
    filterType: 'highpass',
    filterFreqHz: 1450,
    filterQ: 1.8,
    lfoRateHz: 0.85,
    lfoDepthHz: 520,
    droneFreqHz: 68,
    droneHarmonyRatio: 1.498,
    droneWave: 'sawtooth',
    droneGain: 0.06,
    intermittentKind: 'static',
    intermittentIntervalMs: [1800, 4600],
    intermittentLabel: 'arc snap / signal ping',
  },
  HRM: {
    noiseKind: 'pink',
    noiseGain: 0.05,
    filterType: 'lowpass',
    filterFreqHz: 480,
    filterQ: 0.7,
    lfoRateHz: 0.09,
    lfoDepthHz: 140,
    droneFreqHz: 138,
    droneHarmonyRatio: 1.5,
    droneWave: 'sine',
    droneGain: 0.11,
    intermittentKind: 'chime',
    intermittentIntervalMs: [3400, 7200],
    intermittentLabel: 'glassy harmonic swell',
  },
  VCS: {
    noiseKind: 'none',
    noiseGain: 0,
    filterType: 'lowpass',
    filterFreqHz: 180,
    filterQ: 0.6,
    lfoRateHz: 0.06,
    lfoDepthHz: 40,
    droneFreqHz: 48,
    droneHarmonyRatio: 2.0,
    droneWave: 'sine',
    droneGain: 0.06,
    intermittentKind: 'pulse',
    intermittentIntervalMs: [4500, 9000],
    intermittentLabel: 'sub-bass pulse echo',
  },
};

const PRESENCE_LABELS: Record<string, string> = {
  LPR: 'Soft breeze dips & springs back on movement',
  LQR: 'Pond chorus ripples brightly on tap',
  SWA: 'Warmth draws subtly closer on entry',
  SCA: 'Audio pulls back slightly on fast sweep',
  SIL: 'Silence falls & filter darkens on entry',
  AMP: 'Gain & shimmer lift enthusiastically on entry',
  STG: 'Signal static & pings spike on entry',
};

export function buildSoundscapeRecipe(env: EnvironmentLayer): SoundscapeRecipe {
  const { codes } = decodeHabitatDna(env.habitat_dna);
  const base = BASE_RECIPES[codes.ambience] ?? BASE_RECIPES.SWB;

  // Temperature subtly shifts pitch & brightness
  let tempPitch = 1;
  let tempCutoff = 1;
  if (codes.temperature === 'CZ') {
    tempPitch = 1.18;
    tempCutoff = 1.28;
  } else if (codes.temperature === 'CO') {
    tempPitch = 1.06;
    tempCutoff = 1.08;
  } else if (codes.temperature === 'HT' || codes.temperature === 'SC') {
    tempPitch = 0.88;
    tempCutoff = 0.82;
  } else if (codes.temperature === 'UN') {
    tempPitch = 0.94;
    tempCutoff = 1.15;
  }

  // Light cycle modulates breathing/flicker LFO speed
  let lfoRate = base.lfoRateHz;
  if (codes.cycle === 'FLK') lfoRate = Math.min(1.4, base.lfoRateHz * 2.1);
  else if (codes.cycle === 'PLP') lfoRate = Math.max(0.08, base.lfoRateHz * 1.35);
  else if (codes.cycle === 'FXD' || codes.cycle === 'ECL') lfoRate = Math.max(0.04, base.lfoRateHz * 0.6);

  return {
    ...base,
    dna: env.habitat_dna,
    ambienceCode: codes.ambience,
    temperatureCode: codes.temperature,
    cycleCode: codes.cycle,
    presenceCode: codes.presence,
    filterFreqHz: Math.max(90, Math.min(3200, Math.round(base.filterFreqHz * tempCutoff))),
    droneFreqHz: Math.max(40, Math.min(360, Math.round(base.droneFreqHz * tempPitch))),
    lfoRateHz: Number(lfoRate.toFixed(3)),
    presenceLabel: PRESENCE_LABELS[codes.presence] ?? 'Ambient audio responds subtly to presence',
  };
}

export function computePresenceModulation(
  recipe: SoundscapeRecipe,
  pointerActive: boolean
): { gainMultiplier: number; filterMultiplier: number; label: string } {
  if (!pointerActive) {
    return { gainMultiplier: 1.0, filterMultiplier: 1.0, label: 'Ambient Idle' };
  }
  switch (recipe.presenceCode) {
    case 'SIL':
      return { gainMultiplier: 0.28, filterMultiplier: 0.58, label: 'Hushed' };
    case 'AMP':
      return { gainMultiplier: 1.32, filterMultiplier: 1.38, label: 'Amplified' };
    case 'STG':
      return { gainMultiplier: 1.16, filterMultiplier: 1.55, label: 'Static Active' };
    case 'SCA':
      return { gainMultiplier: 0.72, filterMultiplier: 0.88, label: 'Withdrawn' };
    case 'SWA':
      return { gainMultiplier: 1.15, filterMultiplier: 1.18, label: 'Drawn Closer' };
    case 'LQR':
      return { gainMultiplier: 1.12, filterMultiplier: 1.14, label: 'Rippling' };
    default:
      return { gainMultiplier: 1.06, filterMultiplier: 1.08, label: 'Present' };
  }
}

function createNoiseBuffer(ctx: AudioContext, kind: SoundscapeNoiseKind): AudioBuffer | null {
  if (kind === 'none') return null;
  const sampleRate = ctx.sampleRate || 44100;
  const len = sampleRate * 2;
  const buffer = ctx.createBuffer(1, len, sampleRate);
  const data = buffer.getChannelData(0);

  if (kind === 'white') {
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.6;
    }
    return buffer;
  }

  if (kind === 'brown') {
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = Math.max(-1, Math.min(1, last * 3.1));
    }
    return buffer;
  }

  // Pink noise (Paul Kellet's economical filter)
  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    b0 = 0.99886 * b0 + white * 0.0555179;
    b1 = 0.99332 * b1 + white * 0.0750759;
    b2 = 0.96900 * b2 + white * 0.1538520;
    b3 = 0.86650 * b3 + white * 0.3104856;
    b4 = 0.55000 * b4 + white * 0.5329522;
    b5 = -0.7616 * b5 - white * 0.0168980;
    data[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11));
    b6 = white * 0.115926;
  }
  return buffer;
}

/**
 * Zero-dependency procedural Web Audio soundscape synthesizer driven by Habitat DNA.
 * Starts strictly on user gesture and gracefully no-ops in non-browser/test environments.
 */
export class AmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private baseFilter: BiquadFilterNode | null = null;
  private activeNodes: Array<{ stop?: () => void; disconnect: () => void }> = [];
  private burstTimer: number | null = null;
  private enabled = false;
  private muted = false;
  private volume = 55; // 0..100
  private presenceActive = false;
  private lastBurstLabel = '';
  private recipe: SoundscapeRecipe | null = null;

  public isSupported(): boolean {
    return (
      typeof window !== 'undefined' &&
      (typeof window.AudioContext !== 'undefined' ||
        typeof (window as unknown as { webkitAudioContext?: unknown }).webkitAudioContext !== 'undefined')
    );
  }

  public getSnapshot(): AmbientAudioSnapshot {
    return {
      enabled: this.enabled,
      muted: this.muted,
      volume: this.volume,
      presenceActive: this.presenceActive,
      lastBurstLabel: this.lastBurstLabel,
      supported: this.isSupported(),
      recipe: this.recipe,
    };
  }

  public start(env: EnvironmentLayer): boolean {
    this.recipe = buildSoundscapeRecipe(env);
    if (!this.isSupported()) {
      this.enabled = false;
      return false;
    }

    try {
      if (!this.ctx) {
        const Ctx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        this.ctx = new Ctx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      this.enabled = true;
      this.rebuildGraph();
      this.scheduleNextBurst();
      return true;
    } catch {
      this.enabled = false;
      return false;
    }
  }

  public stop(): void {
    this.enabled = false;
    this.clearBurstTimer();
    this.teardownNodes();
    this.lastBurstLabel = '';
  }

  public dispose(): void {
    this.stop();
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }

  public setEnvironment(env: EnvironmentLayer): void {
    const nextRecipe = buildSoundscapeRecipe(env);
    const sameDna = this.recipe?.dna === nextRecipe.dna;
    this.recipe = nextRecipe;
    if (this.enabled && !sameDna) {
      this.rebuildGraph();
      this.scheduleNextBurst();
    }
  }

  public setVolume(percent: number): void {
    this.volume = Math.max(0, Math.min(100, Math.round(percent)));
    this.applyGainAndFilter();
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    this.applyGainAndFilter();
  }

  public setPresenceActive(active: boolean): void {
    if (this.presenceActive === active) return;
    this.presenceActive = active;
    this.applyGainAndFilter();
  }

  public triggerBurst(customKind?: SoundscapeRecipe['intermittentKind']): string {
    if (!this.recipe) return '';
    const kind = customKind ?? this.recipe.intermittentKind;
    this.lastBurstLabel = this.recipe.intermittentLabel;

    if (!this.enabled || !this.ctx || !this.masterGain || this.muted) {
      return this.lastBurstLabel;
    }

    try {
      const ctx = this.ctx;
      const now = ctx.currentTime;
      const gain = ctx.createGain();
      gain.connect(this.masterGain);

      if (kind === 'drip') {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        const startF = 680 + Math.random() * 440;
        osc.frequency.setValueAtTime(startF, now);
        osc.frequency.exponentialRampToValueAtTime(startF * 1.65, now + 0.08);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(0.22, now + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);
        osc.connect(gain);
        osc.start(now);
        osc.stop(now + 0.36);
      } else if (kind === 'croak') {
        const osc = ctx.createOscillator();
        osc.type = 'triangle';
        const f = 128 + Math.random() * 42;
        osc.frequency.setValueAtTime(f, now);
        osc.frequency.exponentialRampToValueAtTime(f * 1.48, now + 0.09);
        osc.frequency.exponentialRampToValueAtTime(f * 0.92, now + 0.22);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(0.24, now + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);
        osc.connect(gain);
        osc.start(now);
        osc.stop(now + 0.28);
      } else if (kind === 'static') {
        const osc = ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(1200 + Math.random() * 1400, now);
        osc.frequency.exponentialRampToValueAtTime(340, now + 0.07);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(0.14, now + 0.008);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
        osc.connect(gain);
        osc.start(now);
        osc.stop(now + 0.11);
      } else if (kind === 'chime') {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        const notes = [330, 392, 440, 523.25, 659.25];
        const f = notes[Math.floor(Math.random() * notes.length)];
        osc.frequency.setValueAtTime(f, now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(0.16, now + 0.06);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.2);
        osc.connect(gain);
        osc.start(now);
        osc.stop(now + 1.25);
      } else {
        // Gentle rustle / valve / pulse swell
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(kind === 'pulse' ? 68 : 196, now);
        osc.frequency.exponentialRampToValueAtTime(kind === 'pulse' ? 46 : 260, now + 0.28);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(0.14, now + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
        osc.connect(gain);
        osc.start(now);
        osc.stop(now + 0.45);
      }
    } catch {
      // Silently ignore transient audio scheduling errors
    }

    return this.lastBurstLabel;
  }

  public triggerPresenceTap(): void {
    if (!this.recipe || !this.enabled || this.muted) return;
    if (this.recipe.presenceCode === 'LQR') this.triggerBurst('drip');
    else if (this.recipe.presenceCode === 'STG') this.triggerBurst('static');
    else if (this.recipe.presenceCode === 'AMP') this.triggerBurst('chime');
    else this.triggerBurst();
  }

  private clearBurstTimer(): void {
    if (this.burstTimer !== null && typeof window !== 'undefined') {
      window.clearTimeout(this.burstTimer);
      this.burstTimer = null;
    }
  }

  private scheduleNextBurst(): void {
    this.clearBurstTimer();
    if (!this.enabled || !this.recipe || typeof window === 'undefined') return;
    const [minMs, maxMs] = this.recipe.intermittentIntervalMs;
    const wait = minMs + Math.random() * Math.max(200, maxMs - minMs);
    this.burstTimer = window.setTimeout(() => {
      if (!this.enabled) return;
      this.triggerBurst();
      this.scheduleNextBurst();
    }, wait);
  }

  private teardownNodes(): void {
    for (const n of this.activeNodes) {
      try {
        n.stop?.();
      } catch {
        // Already stopped
      }
      try {
        n.disconnect();
      } catch {
        // Already disconnected
      }
    }
    this.activeNodes = [];
    this.masterGain = null;
    this.baseFilter = null;
  }

  private rebuildGraph(): void {
    if (!this.ctx || !this.recipe) return;
    this.teardownNodes();

    const ctx = this.ctx;
    const recipe = this.recipe;

    const master = ctx.createGain();
    master.gain.value = 0.0001;
    master.connect(ctx.destination);
    this.masterGain = master;
    this.activeNodes.push(master);

    const filter = ctx.createBiquadFilter();
    filter.type = recipe.filterType;
    filter.frequency.value = recipe.filterFreqHz;
    filter.Q.value = recipe.filterQ;
    filter.connect(master);
    this.baseFilter = filter;
    this.activeNodes.push(filter);

    // Subtle LFO modulating filter cutoff for organic drift
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.type = 'sine';
    lfo.frequency.value = recipe.lfoRateHz;
    lfoGain.gain.value = recipe.lfoDepthHz;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start();
    this.activeNodes.push(lfo, lfoGain);

    // Procedural noise base layer
    const noiseBuf = createNoiseBuffer(ctx, recipe.noiseKind);
    if (noiseBuf && recipe.noiseGain > 0) {
      const src = ctx.createBufferSource();
      src.buffer = noiseBuf;
      src.loop = true;
      const nGain = ctx.createGain();
      nGain.gain.value = recipe.noiseGain;
      src.connect(nGain);
      nGain.connect(filter);
      src.start();
      this.activeNodes.push(src, nGain);
    }

    // Harmonic drone bed
    if (recipe.droneGain > 0) {
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const dGain = ctx.createGain();
      osc1.type = recipe.droneWave;
      osc2.type = 'sine';
      osc1.frequency.value = recipe.droneFreqHz;
      osc2.frequency.value = recipe.droneFreqHz * recipe.droneHarmonyRatio;
      dGain.gain.value = recipe.droneGain;
      osc1.connect(dGain);
      osc2.connect(dGain);
      dGain.connect(filter);
      osc1.start();
      osc2.start();
      this.activeNodes.push(osc1, osc2, dGain);
    }

    this.applyGainAndFilter();
  }

  private applyGainAndFilter(): void {
    if (!this.ctx || !this.masterGain || !this.baseFilter || !this.recipe) return;
    const mod = computePresenceModulation(this.recipe, this.presenceActive);
    const targetGain = this.muted || !this.enabled
      ? 0.0001
      : Math.max(0.0001, Math.min(0.65, (this.volume / 100) * 0.48 * mod.gainMultiplier));
    const targetFreq = Math.max(80, Math.min(3600, this.recipe.filterFreqHz * mod.filterMultiplier));
    const now = this.ctx.currentTime;
    this.masterGain.gain.setTargetAtTime(targetGain, now, 0.16);
    this.baseFilter.frequency.setTargetAtTime(targetFreq, now, 0.18);
  }
}
