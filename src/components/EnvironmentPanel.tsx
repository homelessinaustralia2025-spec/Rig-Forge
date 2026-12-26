import { useEffect, useState } from 'react';
import { Check, Copy, Eye, EyeOff, RotateCcw, Shuffle, Sparkles, SunMedium, Volume2, VolumeX } from 'lucide-react';
import {
  buildSoundscapeRecipe,
  computePresenceModulation,
} from '../engine/ambientAudioEngine';
import {
  AMBIENCE_BASE_CODES,
  BIOME_CODES,
  buildEnvironmentFromCodes,
  decodeHabitatDna,
  INTERACTION_PRESENCE_CODES,
  LIGHT_CYCLE_CODES,
  LIGHTING_CODES,
  PARTICLE_DENSITY_CODES,
  PARTICLE_TYPE_CODES,
  TEMPERATURE_CODES,
  TERRAIN_CODES,
  VERTICALITY_CODES,
} from '../engine/environmentEngine';
import {
  buildHabitatLightingProfile,
  resolveLightingConfig,
} from '../engine/habitatLighting';
import type { EnvironmentDnaCodes, EnvironmentLayer, HabitatLightingConfig } from '../engine/types';

interface EnvironmentPanelProps {
  profileName: string;
  speciesName: string;
  environment: EnvironmentLayer;
  showBackdrop: boolean;
  audioEnabled: boolean;
  audioMuted: boolean;
  audioVolume: number;
  audioPresenceActive: boolean;
  onToggleBackdrop: () => void;
  onToggleAudio: () => void;
  onToggleMute: () => void;
  onAudioVolumeChange: (value: number) => void;
  onTestAudioBurst: () => void;
  onUpdateEnvironment: (next: EnvironmentLayer) => void;
  onResetDefault: () => void;
  onRandomize: () => void;
}

export function EnvironmentPanel({
  profileName,
  speciesName,
  environment,
  showBackdrop,
  audioEnabled,
  audioMuted,
  audioVolume,
  audioPresenceActive,
  onToggleBackdrop,
  onToggleAudio,
  onToggleMute,
  onAudioVolumeChange,
  onTestAudioBurst,
  onUpdateEnvironment,
  onResetDefault,
  onRandomize,
}: EnvironmentPanelProps) {
  const decoded = decodeHabitatDna(environment.habitat_dna);
  const recipe = buildSoundscapeRecipe(environment);
  const presenceMod = computePresenceModulation(recipe, audioPresenceActive);
  const lightingConfig = resolveLightingConfig(environment);
  const lightingProfile = buildHabitatLightingProfile(environment);
  const [dnaInput, setDnaInput] = useState(environment.habitat_dna);
  const [dnaError, setDnaError] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setDnaInput(environment.habitat_dna);
    setDnaError('');
  }, [environment.habitat_dna]);

  const updateLightingFx = (patch: Partial<HabitatLightingConfig>) => {
    onUpdateEnvironment({
      ...environment,
      lighting_fx: {
        ...lightingConfig,
        ...patch,
      },
    });
  };

  const handleSegmentChange = (key: keyof EnvironmentDnaCodes, code: string) => {
    const nextCodes: EnvironmentDnaCodes = {
      ...decoded.codes,
      [key]: code,
    };
    const nextEnv = buildEnvironmentFromCodes(nextCodes);
    onUpdateEnvironment({
      ...nextEnv,
      lighting_fx: lightingConfig,
    });
  };

  const handleApplyDna = () => {
    const res = decodeHabitatDna(dnaInput);
    if (!res.valid) {
      setDnaError(res.errors[0] ?? 'Invalid Habitat DNA string.');
      return;
    }
    setDnaError('');
    const nextEnv = buildEnvironmentFromCodes(res.codes);
    onUpdateEnvironment({
      ...nextEnv,
      lighting_fx: lightingConfig,
    });
  };

  const handleCopyDna = () => {
    navigator.clipboard?.writeText(environment.habitat_dna).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  const selectFields: Array<{
    key: keyof EnvironmentDnaCodes;
    label: string;
    options: Array<{ code: string; label: string }>;
  }> = [
    { key: 'biome', label: 'Biome', options: BIOME_CODES },
    { key: 'temperature', label: 'Temperature', options: TEMPERATURE_CODES },
    { key: 'lighting', label: 'Lighting', options: LIGHTING_CODES },
    { key: 'cycle', label: 'Light Cycle', options: LIGHT_CYCLE_CODES },
    { key: 'particle', label: 'Particles', options: PARTICLE_TYPE_CODES },
    { key: 'density', label: 'Density', options: PARTICLE_DENSITY_CODES },
    { key: 'terrain', label: 'Terrain', options: TERRAIN_CODES },
    { key: 'verticality', label: 'Verticality', options: VERTICALITY_CODES },
    { key: 'ambience', label: 'Ambience Base', options: AMBIENCE_BASE_CODES },
    { key: 'presence', label: 'Presence Effect', options: INTERACTION_PRESENCE_CODES },
  ];

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-base font-semibold tracking-tight text-[var(--text-primary)]">
            Environment Layer
          </h2>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5 leading-relaxed">
            Ambient Habitat DNA and live procedural Web Audio baked into {profileName}&apos;s profile and offline bundle.
          </p>
          <p className="text-[11px] font-mono text-[var(--text-muted)] mt-1">
            {profileName} · {speciesName} · {environment.habitat.type.replace(/_/g, ' ')}
          </p>
        </div>
        <button
          type="button"
          onClick={onToggleBackdrop}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium shrink-0 cursor-pointer transition-colors ${
            showBackdrop
              ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[#c8dcff]'
              : 'border-[var(--border-subtle)] bg-[var(--surface-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          {showBackdrop ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
          <span>{showBackdrop ? 'Habitat On' : 'Grid Only'}</span>
        </button>
      </div>

      {/* Habitat DNA Input / Copy / Actions */}
      <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)]/65 p-3.5 flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2">
          <label htmlFor="habitat-dna-input" className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            Habitat DNA
          </label>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleCopyDna}
              className="inline-flex items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--surface-panel)] hover:bg-[var(--surface-hover)] px-2 py-1 text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
            <button
              type="button"
              onClick={onRandomize}
              className="inline-flex items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--surface-panel)] hover:bg-[var(--surface-hover)] px-2 py-1 text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <Shuffle className="w-3 h-3" />
              <span>Random</span>
            </button>
            <button
              type="button"
              onClick={onResetDefault}
              className="inline-flex items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--surface-panel)] hover:bg-[var(--surface-hover)] px-2 py-1 text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Default</span>
            </button>
          </div>
        </div>

        <div className="flex gap-2">
          <input
            id="habitat-dna-input"
            type="text"
            value={dnaInput}
            onChange={(e) => setDnaInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleApplyDna();
            }}
            className="flex-1 min-w-0 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)] px-2.5 py-1.5 font-mono text-[11px] tracking-wide text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
            aria-label="Habitat DNA string"
          />
          <button
            type="button"
            onClick={handleApplyDna}
            className="rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] px-3 py-1.5 text-xs font-medium text-white shrink-0 cursor-pointer transition-colors"
          >
            Apply
          </button>
        </div>

        {dnaError && (
          <p className="text-[11px] text-rose-400" role="alert">
            {dnaError}
          </p>
        )}

        <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
          {environment.habitat.description}
        </p>
      </section>

      {/* 10-Segment DNA Sculptor */}
      <section className="flex flex-col gap-2.5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
          DNA Segment Builder
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {selectFields.map((field) => (
            <label key={field.key} className="flex flex-col gap-1 min-w-0">
              <span className="text-[11px] font-medium text-[var(--text-secondary)]">
                {field.label}
              </span>
              <select
                value={decoded.codes[field.key]}
                onChange={(e) => handleSegmentChange(field.key, e.target.value)}
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-2.5 py-1.5 text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)] cursor-pointer"
              >
                {field.options.map((opt) => (
                  <option key={opt.code} value={opt.code}>
                    {opt.label} ({opt.code})
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>
      </section>

      {/* Habitat Lighting & Atmospheric Post-FX */}
      <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)]/55 p-3.5 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Habitat Lighting &amp; Post-FX
            </h3>
            <p className="text-[11px] font-mono text-[var(--text-muted)] mt-0.5">
              {lightingProfile.label} · {lightingProfile.mode} · {lightingProfile.rimAngleDeg}°
            </p>
          </div>
          <button
            type="button"
            onClick={() => updateLightingFx({ enabled: !lightingConfig.enabled })}
            aria-pressed={lightingConfig.enabled}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
              lightingConfig.enabled
                ? 'border-[var(--accent)] bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)]'
                : 'border-[var(--border-subtle)] bg-[var(--surface-panel)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <SunMedium className="w-3.5 h-3.5" />
            <span>{lightingConfig.enabled ? 'FX On' : 'FX Off'}</span>
          </button>
        </div>

        <div className="flex flex-col gap-1">
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="lighting-fx-intensity" className="font-medium text-[var(--text-primary)]">
              Lighting Intensity
            </label>
            <span className="font-mono tabular-nums text-[var(--text-secondary)]">
              {lightingConfig.enabled ? `${lightingConfig.intensity}%` : 'Off'}
            </span>
          </div>
          <input
            id="lighting-fx-intensity"
            type="range"
            min={0}
            max={100}
            step={1}
            disabled={!lightingConfig.enabled}
            value={lightingConfig.intensity}
            onChange={(e) => updateLightingFx({ intensity: Number(e.target.value) })}
            className="w-full accent-[var(--accent)] cursor-pointer disabled:opacity-40"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { key: 'rimLight' as const, label: 'Rim Light' },
            { key: 'groundBounce' as const, label: 'Ground Bounce' },
            { key: 'postFx' as const, label: 'Post-FX Veil' },
          ].map((item) => {
            const active = lightingConfig.enabled && lightingConfig[item.key];
            return (
              <button
                key={item.key}
                type="button"
                disabled={!lightingConfig.enabled}
                aria-pressed={lightingConfig[item.key]}
                onClick={() => updateLightingFx({ [item.key]: !lightingConfig[item.key] })}
                className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium cursor-pointer transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${
                  active
                    ? 'border-[var(--accent)]/60 bg-[var(--accent-soft)] text-[#b8d2fd]'
                    : 'border-[var(--border-subtle)] bg-[var(--surface-panel)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[var(--border-subtle)]">
          {[
            { label: 'Key Rim', hex: lightingProfile.rimColor },
            { label: 'Bounce', hex: lightingProfile.bounceColor },
            { label: 'Shadow', hex: lightingProfile.shadowColor },
          ].map((swatch) => (
            <div
              key={swatch.label}
              className="flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)] px-2 py-1.5 min-w-0"
            >
              <span
                aria-hidden="true"
                className="w-3.5 h-3.5 rounded-sm border border-white/15 shrink-0"
                style={{ backgroundColor: swatch.hex }}
              />
              <div className="min-w-0">
                <div className="text-[10px] text-[var(--text-muted)] leading-none">{swatch.label}</div>
                <div className="text-[10px] font-mono text-[var(--text-primary)] uppercase mt-0.5 truncate">
                  {swatch.hex}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Live Procedural Ambient Soundscape */}
      <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)]/55 p-3.5 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Ambient Soundscape
            </h3>
            <p className="text-[11px] font-mono text-[var(--text-muted)] mt-0.5">
              {recipe.noiseKind !== 'none' ? `${recipe.noiseKind} noise` : 'still bed'} · {recipe.droneWave} {recipe.droneFreqHz}Hz · {presenceMod.label}
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onToggleAudio}
              aria-pressed={audioEnabled}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                audioEnabled
                  ? 'border-[var(--accent)] bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)]'
                  : 'border-[var(--border-subtle)] bg-[var(--surface-panel)] text-[var(--text-primary)] hover:bg-[var(--surface-hover)]'
              }`}
            >
              {audioEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              <span>{audioEnabled ? 'Stop Audio' : 'Enable Audio'}</span>
            </button>
            <button
              type="button"
              onClick={onToggleMute}
              disabled={!audioEnabled}
              aria-label={audioMuted ? 'Unmute ambient audio' : 'Mute ambient audio'}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)] hover:bg-[var(--surface-hover)] px-2 py-1.5 text-xs text-[var(--text-secondary)] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              {audioMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            </button>
            <button
              type="button"
              onClick={onTestAudioBurst}
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)] hover:bg-[var(--surface-hover)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-[var(--accent)]" />
              <span>Test</span>
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="ambient-volume-slider" className="font-medium text-[var(--text-primary)]">
              Master Volume
            </label>
            <span className="font-mono tabular-nums text-[var(--text-secondary)]">{audioMuted ? 'Muted' : `${audioVolume}%`}</span>
          </div>
          <input
            id="ambient-volume-slider"
            type="range"
            min={0}
            max={100}
            step={1}
            value={audioVolume}
            onChange={(e) => onAudioVolumeChange(Number(e.target.value))}
            className="w-full accent-[var(--accent)] cursor-pointer"
          />
        </div>

        <dl className="grid grid-cols-1 gap-2 text-xs pt-1 border-t border-[var(--border-subtle)]">
          <div>
            <dt className="text-[11px] text-[var(--text-muted)]">Temperature · Time</dt>
            <dd className="text-[var(--text-primary)] font-medium mt-0.5">
              {environment.habitat.temperature} · {environment.habitat.lighting.time_of_day_fixed ? 'Fixed' : 'Cycling'}
            </dd>
          </div>
          <div>
            <dt className="text-[11px] text-[var(--text-muted)]">Base Ambience</dt>
            <dd className="text-[var(--text-primary)] mt-0.5">{environment.ambience.base_layer}</dd>
          </div>
          <div>
            <dt className="text-[11px] text-[var(--text-muted)]">Intermittent Sounds</dt>
            <dd className="text-[var(--text-secondary)] mt-0.5">
              {environment.ambience.intermittent.join(' · ') || 'None'}
            </dd>
          </div>
          <div>
            <dt className="text-[11px] text-[var(--text-muted)]">User Presence Shift</dt>
            <dd className="text-[var(--text-primary)] mt-0.5">
              {recipe.presenceLabel}
            </dd>
          </div>
          <div>
            <dt className="text-[11px] text-[var(--text-muted)]">Reactive Elements</dt>
            <dd className="text-[var(--text-secondary)] mt-0.5">
              {environment.interaction.reactive_elements.join(' · ')}
            </dd>
          </div>
        </dl>
      </section>

      {/* Baked JSON Preview */}
      <details className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-panel)] overflow-hidden">
        <summary className="px-3.5 py-2.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer select-none">
          View Baked Environment JSON
        </summary>
        <pre className="px-3.5 pb-3.5 pt-1 text-[10px] leading-relaxed font-mono text-[var(--text-secondary)] overflow-x-auto max-h-60">
          {JSON.stringify({ environment }, null, 2)}
        </pre>
      </details>
    </div>
  );
}
