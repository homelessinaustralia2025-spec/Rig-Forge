import { useState } from 'react';
import { Download, Plus, Shuffle, Trash2, RotateCcw, Save } from 'lucide-react';
import {
  INTERPOLATION_EASING_OPTIONS,
  INTERPOLATION_MAX_MS,
  INTERPOLATION_MIN_MS,
} from '../engine/emotionInterpolator';
import {
  applySpeciesToProfile,
  BODY_PLAN_OPTIONS,
  BUILTIN_SPECIES,
  cloneSpecies,
  CREATURE_PALETTES,
  EAR_TYPE_OPTIONS,
  EYE_LAYOUT_OPTIONS,
  getEffectiveSpecies,
  getSpeciesInterpolation,
  LIMB_PLAN_OPTIONS,
  MOUTH_STYLE_OPTIONS,
  randomizeSpecies,
  SILHOUETTE_OPTIONS,
  SNOUT_TYPE_OPTIONS,
  TAIL_TYPE_OPTIONS,
} from '../engine/species';
import type {
  AvatarProfile,
  InterpolationEasing,
  RigFrameState,
  SpeciesDefinition,
  SpeciesRigOffsets,
} from '../engine/types';

interface SpeciesPanelProps {
  profile: AvatarProfile;
  frame: RigFrameState;
  customSpecies: SpeciesDefinition[];
  onUpdateProfile: (next: AvatarProfile) => void;
  onSpawnCreature: (species: SpeciesDefinition) => void;
  onSaveCustomSpecies: (species: SpeciesDefinition) => void;
  onDeleteCustomSpecies: (id: string) => void;
  onToggleRigOverlay: () => void;
  showRig: boolean;
}

const RIG_SLIDERS: Array<{
  key: keyof Pick<
    SpeciesRigOffsets,
    | 'headW'
    | 'headH'
    | 'headY'
    | 'torsoW'
    | 'torsoH'
    | 'eyeSpacing'
    | 'eyeY'
    | 'mouthY'
    | 'earScale'
    | 'tailScale'
    | 'snoutLength'
    | 'limbSpread'
    | 'limbScale'
    | 'hoverAmp'
    | 'squashAmt'
  >;
  label: string;
  min: number;
  max: number;
  step: number;
  unit?: string;
}> = [
  { key: 'headW', label: 'Head Width', min: 0.65, max: 1.55, step: 0.02 },
  { key: 'headH', label: 'Head Height', min: 0.65, max: 1.45, step: 0.02 },
  { key: 'headY', label: 'Head Offset Y', min: -120, max: 10, step: 2, unit: 'px' },
  { key: 'torsoW', label: 'Body Width', min: 0.6, max: 1.45, step: 0.02 },
  { key: 'torsoH', label: 'Body Height', min: 0.6, max: 1.4, step: 0.02 },
  { key: 'eyeSpacing', label: 'Eye Spacing', min: 0.5, max: 1.65, step: 0.02 },
  { key: 'eyeY', label: 'Eye Height Y', min: -46, max: 16, step: 1, unit: 'px' },
  { key: 'mouthY', label: 'Mouth Y', min: 0, max: 46, step: 1, unit: 'px' },
  { key: 'earScale', label: 'Ear / Crest Scale', min: 0.4, max: 1.7, step: 0.04 },
  { key: 'tailScale', label: 'Tail Scale', min: 0.4, max: 1.65, step: 0.04 },
  { key: 'snoutLength', label: 'Snout Scale', min: 0.4, max: 1.65, step: 0.04 },
  { key: 'limbSpread', label: 'Limb Spread', min: 0.6, max: 1.55, step: 0.02 },
  { key: 'limbScale', label: 'Limb Scale', min: 0.5, max: 1.5, step: 0.02 },
  { key: 'hoverAmp', label: 'Hover Bob', min: 0, max: 18, step: 1, unit: 'px' },
  { key: 'squashAmt', label: 'Squash & Stretch', min: 0, max: 0.14, step: 0.005 },
];

export function SpeciesPanel({
  profile,
  frame,
  customSpecies,
  onUpdateProfile,
  onSpawnCreature,
  onSaveCustomSpecies,
  onDeleteCustomSpecies,
  onToggleRigOverlay,
  showRig,
}: SpeciesPanelProps) {
  const species = getEffectiveSpecies(profile);
  const speciesInterp = getSpeciesInterpolation(species);
  const [saveMessage, setSaveMessage] = useState('');

  const updateSpecies = (patch: Partial<SpeciesDefinition>) => {
    const nextSpecies: SpeciesDefinition = {
      ...cloneSpecies(species),
      ...patch,
      rig: {
        ...species.rig,
        ...(patch.rig ?? {}),
      },
    };
    onUpdateProfile(applySpeciesToProfile(profile, nextSpecies, false));
  };

  const updateRig = <K extends keyof SpeciesRigOffsets>(key: K, value: SpeciesRigOffsets[K]) => {
    updateSpecies({
      rig: {
        ...species.rig,
        [key]: value,
      },
    });
  };

  const handleApplyBlueprint = (blueprint: SpeciesDefinition) => {
    onUpdateProfile(applySpeciesToProfile(profile, blueprint, true));
    setSaveMessage(`Applied ${blueprint.name}`);
    window.setTimeout(() => setSaveMessage(''), 2000);
  };

  const handleRandomize = () => {
    const generated = randomizeSpecies();
    onUpdateProfile(applySpeciesToProfile(profile, generated, true));
    setSaveMessage(`Sculpted ${generated.name}`);
    window.setTimeout(() => setSaveMessage(''), 2200);
  };

  const handleSave = () => {
    const trimmedName = species.name.trim() || 'Custom Creature';
    const customId = species.builtIn ? `custom-${Date.now()}` : species.id;
    const saved: SpeciesDefinition = {
      ...cloneSpecies(species),
      id: customId,
      name: trimmedName,
      builtIn: false,
      defaultPalette: { ...profile.visual.palette },
      defaultProportions: { ...profile.visual.proportions },
    };
    onSaveCustomSpecies(saved);
    onUpdateProfile(applySpeciesToProfile(profile, saved, false));
    setSaveMessage(`Saved "${saved.name}" to library`);
    window.setTimeout(() => setSaveMessage(''), 2200);
  };

  const handleExportSpeciesJson = () => {
    const blob = new Blob([JSON.stringify(species, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${species.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'species'}.species.json`;
    a.click();
    URL.revokeObjectURL(url);
    setSaveMessage('Downloaded species JSON');
    window.setTimeout(() => setSaveMessage(''), 2000);
  };

  const activeBones = [
    { name: 'root', x: Math.round(frame.bones.root.x), y: Math.round(frame.bones.root.y) },
    { name: 'torso', x: Math.round(frame.bones.torso.x), y: Math.round(frame.bones.torso.y) },
    { name: 'head', x: Math.round(frame.bones.head.x), y: Math.round(frame.bones.head.y) },
    ...(species.earType !== 'none'
      ? [{ name: 'earL/R', x: Math.round(frame.bones.earL.rot), y: Math.round(frame.bones.earR.rot), unit: '°' }]
      : []),
    ...(species.tailType !== 'none'
      ? [{ name: 'tail', x: Math.round(frame.bones.tail.rot), y: Math.round(species.rig.tailScale * 100), unit: '°/%' }]
      : []),
    ...(species.limbPlan !== 'none'
      ? [{ name: 'limbL/R', x: Math.round(frame.bones.limbL.x), y: Math.round(frame.bones.limbR.x) }]
      : []),
  ];

  return (
    <div className="space-y-6">
      {/* Header & Quick Actions */}
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              Species Builder
            </h2>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              Define non-humanoid body plans, appendages, and creature bone rigs.
            </p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleRandomize}
              className="inline-flex items-center gap-1 rounded-md border border-[var(--border-strong)] bg-[var(--surface-elevated)] hover:bg-[#252b36] px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Shuffle className="w-3.5 h-3.5" />
              Randomize
            </button>
            <button
              type="button"
              onClick={onToggleRigOverlay}
              className={`rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                showRig
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[#b8d2fd]'
                  : 'border-[var(--border-subtle)] bg-[var(--surface-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {showRig ? 'Hide Bones' : 'Show Bones'}
            </button>
          </div>
        </div>

        {saveMessage && (
          <div
            role="status"
            className="rounded-md border border-[var(--accent)]/40 bg-[var(--accent-soft)] px-2.5 py-1.5 text-xs text-[#b8d2fd]"
          >
            {saveMessage}
          </div>
        )}
      </div>

      {/* Built-in Archetypes */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Species Archetypes
          </h3>
          <span className="text-[11px] text-[var(--text-muted)]">
            Active: <span className="text-[var(--text-primary)]">{species.name}</span>
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {BUILTIN_SPECIES.map((sp) => {
            const active = species.id === sp.id;
            return (
              <div
                key={sp.id}
                className={`rounded-lg border p-2.5 transition-colors flex flex-col justify-between gap-2 ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                    : 'border-[var(--border-subtle)] bg-[var(--surface-elevated)] hover:border-[var(--border-strong)]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => handleApplyBlueprint(sp)}
                  className="text-left cursor-pointer"
                >
                  <div className="text-xs font-semibold text-[var(--text-primary)]">
                    {sp.name}
                  </div>
                  <div className="text-[10px] text-[var(--text-muted)] mt-0.5 capitalize">
                    {sp.bodyPlan} · {sp.eyeLayout}
                  </div>
                </button>
                <div className="flex items-center justify-between gap-1 pt-1 border-t border-[var(--border-subtle)]/70">
                  <button
                    type="button"
                    onClick={() => handleApplyBlueprint(sp)}
                    className="text-[10px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    Apply
                  </button>
                  <button
                    type="button"
                    onClick={() => onSpawnCreature(sp)}
                    className="inline-flex items-center gap-0.5 text-[10px] font-medium text-[var(--accent)] hover:underline cursor-pointer"
                  >
                    <Plus className="w-2.5 h-2.5" />
                    Spawn
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Saved Custom Species Library */}
      {customSpecies.length > 0 && (
        <section className="space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Custom Species Library ({customSpecies.length})
          </h3>
          <div className="space-y-1.5">
            {customSpecies.map((sp) => (
              <div
                key={sp.id}
                className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-3 py-2"
              >
                <button
                  type="button"
                  onClick={() => handleApplyBlueprint(sp)}
                  className="min-w-0 flex-1 text-left cursor-pointer"
                >
                  <div className="text-xs font-medium text-[var(--text-primary)] truncate">
                    {sp.name}
                  </div>
                  <div className="text-[10px] text-[var(--text-muted)] truncate">
                    {sp.bodyPlan} · {sp.silhouette} · {sp.earType} ears · {sp.tailType} tail
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => onSpawnCreature(sp)}
                  className="text-[10px] font-medium text-[var(--accent)] hover:underline px-1.5 py-1 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Spawn
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteCustomSpecies(sp.id)}
                  aria-label={`Delete ${sp.name}`}
                  className="text-[var(--text-muted)] hover:text-[#e06c75] p-1 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Identity & Body Plan */}
      <section className="space-y-3 border-t border-[var(--border-subtle)] pt-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Anatomy &amp; Silhouette
          </h3>
          <button
            type="button"
            onClick={() => handleApplyBlueprint(BUILTIN_SPECIES.find((b) => b.id === species.id) ?? BUILTIN_SPECIES[1])}
            className="inline-flex items-center gap-1 text-[11px] text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            Reset
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="block space-y-1">
            <span className="text-[11px] font-medium text-[var(--text-secondary)]">Species Name</span>
            <input
              type="text"
              value={species.name}
              onChange={(e) => updateSpecies({ name: e.target.value, builtIn: false })}
              className="w-full rounded-md border border-[var(--border-subtle)] bg-[var(--surface-canvas)] px-2.5 py-1.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-[11px] font-medium text-[var(--text-secondary)]">Body Plan</span>
            <select
              value={species.bodyPlan}
              onChange={(e) => {
                const bodyPlan = e.target.value as SpeciesDefinition['bodyPlan'];
                const isFloat = bodyPlan === 'floating' || bodyPlan === 'geometric';
                updateSpecies({
                  bodyPlan,
                  builtIn: false,
                  rig: {
                    ...species.rig,
                    hoverAmp: isFloat ? Math.max(8, species.rig.hoverAmp) : 0,
                    rootY: isFloat ? 250 : bodyPlan === 'humanoid' ? 318 : 300,
                  },
                });
              }}
              className="w-full rounded-md border border-[var(--border-subtle)] bg-[var(--surface-canvas)] px-2.5 py-1.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
            >
              {BODY_PLAN_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>
          <label className="block space-y-1">
            <span className="text-[11px] font-medium text-[var(--text-secondary)]">Silhouette</span>
            <select
              value={species.silhouette}
              onChange={(e) =>
                updateSpecies({
                  silhouette: e.target.value as SpeciesDefinition['silhouette'],
                  builtIn: false,
                })
              }
              className="w-full rounded-md border border-[var(--border-subtle)] bg-[var(--surface-canvas)] px-2.5 py-1.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
            >
              {SILHOUETTE_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>
          <label className="block space-y-1">
            <span className="text-[11px] font-medium text-[var(--text-secondary)]">Eye Layout</span>
            <select
              value={species.eyeLayout}
              onChange={(e) =>
                updateSpecies({
                  eyeLayout: e.target.value as SpeciesDefinition['eyeLayout'],
                  builtIn: false,
                })
              }
              className="w-full rounded-md border border-[var(--border-subtle)] bg-[var(--surface-canvas)] px-2.5 py-1.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
            >
              {EYE_LAYOUT_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>
          <label className="block space-y-1">
            <span className="text-[11px] font-medium text-[var(--text-secondary)]">Ears / Headgear</span>
            <select
              value={species.earType}
              onChange={(e) =>
                updateSpecies({
                  earType: e.target.value as SpeciesDefinition['earType'],
                  builtIn: false,
                })
              }
              className="w-full rounded-md border border-[var(--border-subtle)] bg-[var(--surface-canvas)] px-2.5 py-1.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
            >
              {EAR_TYPE_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>
          <label className="block space-y-1">
            <span className="text-[11px] font-medium text-[var(--text-secondary)]">Tail</span>
            <select
              value={species.tailType}
              onChange={(e) =>
                updateSpecies({
                  tailType: e.target.value as SpeciesDefinition['tailType'],
                  builtIn: false,
                })
              }
              className="w-full rounded-md border border-[var(--border-subtle)] bg-[var(--surface-canvas)] px-2.5 py-1.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
            >
              {TAIL_TYPE_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>
          <label className="block space-y-1">
            <span className="text-[11px] font-medium text-[var(--text-secondary)]">Limb Plan</span>
            <select
              value={species.limbPlan}
              onChange={(e) =>
                updateSpecies({
                  limbPlan: e.target.value as SpeciesDefinition['limbPlan'],
                  builtIn: false,
                })
              }
              className="w-full rounded-md border border-[var(--border-subtle)] bg-[var(--surface-canvas)] px-2.5 py-1.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
            >
              {LIMB_PLAN_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>
          <label className="block space-y-1">
            <span className="text-[11px] font-medium text-[var(--text-secondary)]">Snout / Muzzle</span>
            <select
              value={species.snoutType}
              onChange={(e) =>
                updateSpecies({
                  snoutType: e.target.value as SpeciesDefinition['snoutType'],
                  builtIn: false,
                })
              }
              className="w-full rounded-md border border-[var(--border-subtle)] bg-[var(--surface-canvas)] px-2.5 py-1.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
            >
              {SNOUT_TYPE_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>
          <label className="block space-y-1 sm:col-span-2">
            <span className="text-[11px] font-medium text-[var(--text-secondary)]">Mouth Style</span>
            <select
              value={species.mouthStyle}
              onChange={(e) =>
                updateSpecies({
                  mouthStyle: e.target.value as SpeciesDefinition['mouthStyle'],
                  builtIn: false,
                })
              }
              className="w-full rounded-md border border-[var(--border-subtle)] bg-[var(--surface-canvas)] px-2.5 py-1.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
            >
              {MOUTH_STYLE_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* Marking toggles */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
          {[
            { key: 'faceMask' as const, label: 'Eye Mask' },
            { key: 'bellyPatch' as const, label: 'Belly Patch' },
            { key: 'spots' as const, label: 'Spots' },
            { key: 'stripes' as const, label: 'Stripes' },
          ].map((item) => (
            <label
              key={item.key}
              className="flex items-center gap-2 rounded-md border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-2.5 py-2 text-xs text-[var(--text-secondary)] cursor-pointer"
            >
              <input
                type="checkbox"
                checked={species[item.key]}
                onChange={(e) => updateSpecies({ [item.key]: e.target.checked, builtIn: false })}
                className="accent-[var(--accent)]"
              />
              {item.label}
            </label>
          ))}
        </div>
      </section>

      {/* Creature Palette Quick-Swatches */}
      <section className="space-y-2 border-t border-[var(--border-subtle)] pt-4">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
          Creature Palettes
        </h3>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
          {CREATURE_PALETTES.map((preset) => (
            <button
              key={preset.name}
              type="button"
              onClick={() =>
                onUpdateProfile({
                  ...profile,
                  updatedAt: new Date().toISOString(),
                  visual: { ...profile.visual, palette: { ...preset.palette } },
                })
              }
              title={preset.name}
              className="group rounded-md border border-[var(--border-subtle)] bg-[var(--surface-elevated)] hover:border-[var(--border-strong)] p-1.5 flex flex-col gap-1 cursor-pointer"
            >
              <div className="flex gap-0.5 h-3 w-full rounded-sm overflow-hidden">
                <span className="flex-1" style={{ background: preset.palette.skin }} />
                <span className="flex-1" style={{ background: preset.palette.hair }} />
                <span className="flex-1" style={{ background: preset.palette.accent }} />
              </div>
              <span className="text-[10px] text-[var(--text-secondary)] truncate group-hover:text-[var(--text-primary)]">
                {preset.name.split(' ')[0]}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Bone & Proportion Rig Sliders */}
      <section className="space-y-3 border-t border-[var(--border-subtle)] pt-4">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
          Creature Bone Rig &amp; Proportions
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2.5">
          {RIG_SLIDERS.map((s) => {
            const val = species.rig[s.key];
            return (
              <label key={s.key} className="block space-y-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-[var(--text-secondary)]">{s.label}</span>
                  <span className="font-mono tabular-nums text-[var(--text-primary)]">
                    {s.step < 1 ? val.toFixed(2) : val}
                    {s.unit ?? ''}
                  </span>
                </div>
                <input
                  type="range"
                  min={s.min}
                  max={s.max}
                  step={s.step}
                  value={val}
                  onChange={(e) => updateRig(s.key, Number(e.target.value))}
                  className="w-full"
                />
              </label>
            );
          })}
        </div>
      </section>

      {/* Species-Specific Emotion Interpolation Override */}
      <section className="space-y-3 border-t border-[var(--border-subtle)] pt-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Emotion Interpolation Override
          </h3>
          <span className="font-mono tabular-nums text-[10px] text-[var(--text-muted)]">
            {speciesInterp.durationMs}ms · {speciesInterp.easing}
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
          <label className="block space-y-1">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-[var(--text-secondary)]">Default Duration</span>
              <span className="font-mono tabular-nums text-[var(--text-primary)]">
                {speciesInterp.durationMs}ms
              </span>
            </div>
            <input
              type="range"
              min={INTERPOLATION_MIN_MS}
              max={INTERPOLATION_MAX_MS}
              step={20}
              value={speciesInterp.durationMs}
              onChange={(e) =>
                updateSpecies({
                  builtIn: false,
                  emotionInterpolation: {
                    ...speciesInterp,
                    durationMs: Number(e.target.value),
                  },
                })
              }
              className="studio-slider"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-[11px] text-[var(--text-secondary)]">Default Easing</span>
            <select
              value={speciesInterp.easing}
              onChange={(e) =>
                updateSpecies({
                  builtIn: false,
                  emotionInterpolation: {
                    ...speciesInterp,
                    easing: e.target.value as InterpolationEasing,
                  },
                })
              }
              className="w-full rounded-md border border-[var(--border-subtle)] bg-[var(--surface-canvas)] px-2.5 py-1.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
            >
              {INTERPOLATION_EASING_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>
          <label className="block space-y-1 sm:col-span-2">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-[var(--text-secondary)]">Morph Target Expressiveness</span>
              <span className="font-mono tabular-nums text-[var(--text-primary)]">
                {speciesInterp.morphScale.toFixed(2)}×
              </span>
            </div>
            <input
              type="range"
              min={0.5}
              max={1.8}
              step={0.05}
              value={speciesInterp.morphScale}
              onChange={(e) =>
                updateSpecies({
                  builtIn: false,
                  emotionInterpolation: {
                    ...speciesInterp,
                    morphScale: Number(e.target.value),
                  },
                })
              }
              className="studio-slider"
            />
          </label>
        </div>
      </section>

      {/* Active Bone Readout */}
      <section className="space-y-2 border-t border-[var(--border-subtle)] pt-4">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
          Active Bone Hierarchy
        </h3>
        <div className="grid grid-cols-3 gap-1.5">
          {activeBones.map((b) => (
            <div
              key={b.name}
              className="rounded-md border border-[var(--border-subtle)] bg-[var(--surface-canvas)] px-2 py-1.5"
            >
              <div className="text-[10px] font-mono text-[var(--text-muted)]">{b.name}</div>
              <div className="text-[11px] font-mono tabular-nums text-[var(--text-primary)]">
                {b.x}, {b.y}
                {b.unit ?? ''}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Save / Export */}
      <div className="flex flex-wrap items-center gap-2 border-t border-[var(--border-subtle)] pt-4">
        <button
          type="button"
          onClick={handleSave}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] px-3 py-2 text-xs font-medium text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Save className="w-3.5 h-3.5" />
          Save to Library
        </button>
        <button
          type="button"
          onClick={() => onSpawnCreature({ ...cloneSpecies(species), builtIn: false })}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-elevated)] hover:bg-[#252b36] px-3 py-2 text-xs font-medium text-[var(--text-primary)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          Create Character
        </button>
        <button
          type="button"
          onClick={handleExportSpeciesJson}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-elevated)] hover:bg-[#252b36] px-3 py-2 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          Species JSON
        </button>
      </div>
    </div>
  );
}
