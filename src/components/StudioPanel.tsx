import { useState } from 'react';
import { Eye, EyeOff, RotateCcw, Wand2 } from 'lucide-react';
import { PALETTE_PRESETS } from '../engine/presets';
import { mapDescriptionToAvatar } from '../engine/promptMapper';
import type {
  AccessoryType,
  ArtStyle,
  AvatarPalette,
  AvatarProfile,
  AvatarProportions,
  BodyType,
  ClothingStyle,
  FaceStructure,
  HairStyle,
  LayerId,
} from '../engine/types';

interface StudioPanelProps {
  profile: AvatarProfile;
  onUpdateProfile: (next: AvatarProfile) => void;
  onResetProfile: () => void;
}

const ART_STYLES: Array<{ id: ArtStyle; label: string }> = [
  { id: 'realistic', label: 'Realistic' },
  { id: 'anime', label: 'Anime' },
  { id: 'abstract', label: 'Abstract' },
  { id: 'pixel', label: 'Pixel' },
];

const PROPORTION_SLIDERS: Array<{
  key: keyof AvatarProportions;
  label: string;
  min: number;
  max: number;
  step: number;
}> = [
  { key: 'headScale', label: 'Head Scale', min: 0.84, max: 1.18, step: 0.01 },
  { key: 'neckLength', label: 'Neck Length', min: 0.72, max: 1.32, step: 0.01 },
  { key: 'shoulderWidth', label: 'Shoulder Width', min: 0.82, max: 1.24, step: 0.01 },
  { key: 'eyeSize', label: 'Eye Size', min: 0.76, max: 1.28, step: 0.01 },
  { key: 'eyeSpacing', label: 'Eye Spacing', min: 0.8, max: 1.24, step: 0.01 },
  { key: 'jawWidth', label: 'Jaw Width', min: 0.8, max: 1.2, step: 0.01 },
  { key: 'browHeight', label: 'Brow Height', min: -8, max: 8, step: 0.5 },
  { key: 'mouthWidth', label: 'Mouth Width', min: 0.76, max: 1.28, step: 0.01 },
  { key: 'noseLength', label: 'Nose Length', min: 0.7, max: 1.35, step: 0.01 },
];

const PALETTE_FIELDS: Array<{ key: keyof AvatarPalette; label: string }> = [
  { key: 'skin', label: 'Skin' },
  { key: 'skinShadow', label: 'Skin Shade' },
  { key: 'hair', label: 'Hair' },
  { key: 'hairHighlight', label: 'Hair Shine' },
  { key: 'eyes', label: 'Eyes' },
  { key: 'primaryCloth', label: 'Outfit Main' },
  { key: 'secondaryCloth', label: 'Outfit Trim' },
  { key: 'accent', label: 'Accent' },
  { key: 'background', label: 'Backdrop' },
];

const LAYER_ORDER: Array<{ id: LayerId; label: string }> = [
  { id: 'body', label: 'Body' },
  { id: 'face', label: 'Face' },
  { id: 'eyes', label: 'Eyes' },
  { id: 'mouth', label: 'Mouth' },
  { id: 'clothing', label: 'Clothing' },
];

export function StudioPanel({ profile, onUpdateProfile, onResetProfile }: StudioPanelProps) {
  const [promptInput, setPromptInput] = useState(profile.visual.description);
  const [mappedLog, setMappedLog] = useState<string[]>([]);

  const patchVisual = <K extends keyof AvatarProfile['visual']>(
    key: K,
    value: AvatarProfile['visual'][K]
  ) => {
    onUpdateProfile({
      ...profile,
      updatedAt: new Date().toISOString(),
      visual: {
        ...profile.visual,
        [key]: value,
      },
    });
  };

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    const { profile: mapped, changes } = mapDescriptionToAvatar(promptInput, profile);
    onUpdateProfile(mapped);
    setMappedLog(changes);
  };

  return (
    <div className="flex flex-col gap-5 animate-panel-in">
      {/* Identity & Prompt-to-Visual Mapper */}
      <div className="border-b border-[var(--border-subtle)] pb-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
          <div>
            <label htmlFor="char-name" className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
              Character Name
            </label>
            <input
              id="char-name"
              type="text"
              value={profile.name}
              onChange={(e) => onUpdateProfile({ ...profile, name: e.target.value })}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-3 py-1.5 text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
            />
          </div>
          <div>
            <label htmlFor="char-role" className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
              Role
            </label>
            <input
              id="char-role"
              type="text"
              value={profile.role}
              onChange={(e) => onUpdateProfile({ ...profile, role: e.target.value })}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-3 py-1.5 text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
            />
          </div>
        </div>

        <form onSubmit={handleGenerate} className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="prompt-mapper" className="text-xs font-semibold text-[var(--text-primary)]">
              Text-to-Avatar Mapper
            </label>
            <button
              type="button"
              onClick={onResetProfile}
              className="inline-flex items-center gap-1 text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              Reset
            </button>
          </div>
          <textarea
            id="prompt-mapper"
            rows={2}
            value={promptInput}
            onChange={(e) => setPromptInput(e.target.value)}
            placeholder="Example: Abstract broad character with silver bob hair, teal eyes, glasses, and a crimson turtleneck"
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-3 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)] resize-none"
          />
          <div className="flex items-center justify-between gap-3">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] px-3.5 py-1.5 text-xs font-medium text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Wand2 className="w-3.5 h-3.5" />
              Generate
            </button>
            <span className="text-[11px] text-[var(--text-muted)] truncate">
              Local keyword mapper · zero cloud calls
            </span>
          </div>
          {mappedLog.length > 0 && (
            <p className="text-[11px] text-[var(--text-secondary)] pt-1 leading-relaxed">
              {mappedLog.join(' · ')}
            </p>
          )}
        </form>
      </div>

      {/* Style Factory */}
      <div className="border-b border-[var(--border-subtle)] pb-5">
        <h2 className="text-xs font-semibold text-[var(--text-primary)] mb-2.5">
          Style Factory
        </h2>
        <div
          className="grid grid-cols-4 gap-1 p-1 rounded-lg bg-[var(--surface-canvas)] border border-[var(--border-subtle)]"
          role="group"
          aria-label="Art style factory"
        >
          {ART_STYLES.map((st) => {
            const active = profile.visual.style === st.id;
            return (
              <button
                key={st.id}
                type="button"
                aria-pressed={active}
                onClick={() => patchVisual('style', st.id)}
                className={`py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-[var(--accent)] text-white'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {st.label}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 mt-3.5">
          <div>
            <label htmlFor="body-type" className="block text-[11px] text-[var(--text-muted)] mb-1">
              Body Type
            </label>
            <select
              id="body-type"
              value={profile.visual.bodyType}
              onChange={(e) => {
                const bt = e.target.value as BodyType;
                const sh = bt === 'broad' ? 1.16 : bt === 'slim' ? 0.89 : bt === 'compact' ? 0.92 : 1.0;
                onUpdateProfile({
                  ...profile,
                  visual: {
                    ...profile.visual,
                    bodyType: bt,
                    proportions: { ...profile.visual.proportions, shoulderWidth: sh },
                  },
                });
              }}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
            >
              <option value="slim">Slim</option>
              <option value="balanced">Balanced</option>
              <option value="broad">Broad</option>
              <option value="compact">Compact</option>
            </select>
          </div>
          <div>
            <label htmlFor="face-struct" className="block text-[11px] text-[var(--text-muted)] mb-1">
              Face Structure
            </label>
            <select
              id="face-struct"
              value={profile.visual.faceStructure}
              onChange={(e) => patchVisual('faceStructure', e.target.value as FaceStructure)}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
            >
              <option value="oval">Oval</option>
              <option value="heart">Heart</option>
              <option value="square">Square</option>
              <option value="round">Round</option>
              <option value="angular">Angular</option>
            </select>
          </div>
          <div>
            <label htmlFor="hair-style" className="block text-[11px] text-[var(--text-muted)] mb-1">
              Hair Style
            </label>
            <select
              id="hair-style"
              value={profile.visual.hairStyle}
              onChange={(e) => patchVisual('hairStyle', e.target.value as HairStyle)}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
            >
              <option value="layered">Layered</option>
              <option value="bob">Bob</option>
              <option value="short">Short</option>
              <option value="swept">Swept</option>
              <option value="curly">Curly</option>
              <option value="buns">Buns</option>
            </select>
          </div>
          <div>
            <label htmlFor="clothing-style" className="block text-[11px] text-[var(--text-muted)] mb-1">
              Clothing
            </label>
            <select
              id="clothing-style"
              value={profile.visual.clothing}
              onChange={(e) => patchVisual('clothing', e.target.value as ClothingStyle)}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
            >
              <option value="sweater">Sweater</option>
              <option value="jacket">Jacket</option>
              <option value="tunic">Tunic</option>
              <option value="collar">Collar Shirt</option>
              <option value="turtleneck">Turtleneck</option>
            </select>
          </div>
          <div>
            <label htmlFor="accessory-type" className="block text-[11px] text-[var(--text-muted)] mb-1">
              Accessory
            </label>
            <select
              id="accessory-type"
              value={profile.visual.accessory}
              onChange={(e) => patchVisual('accessory', e.target.value as AccessoryType)}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
            >
              <option value="none">None</option>
              <option value="glasses">Glasses</option>
              <option value="headphones">Headphones</option>
              <option value="scarf">Scarf</option>
              <option value="collarPin">Collar Pin</option>
            </select>
          </div>
        </div>
      </div>

      {/* Proportions */}
      <div className="border-b border-[var(--border-subtle)] pb-5">
        <h2 className="text-xs font-semibold text-[var(--text-primary)] mb-3">
          Proportions & Facial Structure
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-3">
          {PROPORTION_SLIDERS.map((sl) => (
            <div key={sl.key}>
              <div className="flex items-center justify-between text-[11px] mb-1">
                <label htmlFor={`prop-${sl.key}`} className="text-[var(--text-secondary)]">
                  {sl.label}
                </label>
                <span className="font-mono tabular-nums text-[var(--text-muted)]">
                  {profile.visual.proportions[sl.key].toFixed(sl.step >= 0.5 ? 1 : 2)}
                </span>
              </div>
              <input
                id={`prop-${sl.key}`}
                type="range"
                min={sl.min}
                max={sl.max}
                step={sl.step}
                value={profile.visual.proportions[sl.key]}
                onChange={(e) => {
                  const val = parseFloat(e.target.value);
                  patchVisual('proportions', {
                    ...profile.visual.proportions,
                    [sl.key]: val,
                  });
                }}
                className="studio-slider"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Palette */}
      <div className="border-b border-[var(--border-subtle)] pb-5">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <h2 className="text-xs font-semibold text-[var(--text-primary)]">Color Palette</h2>
          <div className="flex items-center gap-1.5">
            {PALETTE_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                title={preset.name}
                aria-label={`Apply palette ${preset.name}`}
                onClick={() => patchVisual('palette', { ...preset.palette })}
                className="w-5 h-5 rounded-full border border-white/20 transition-transform hover:scale-110 cursor-pointer"
                style={{
                  background: `linear-gradient(135deg, ${preset.palette.primaryCloth} 50%, ${preset.palette.accent} 50%)`,
                }}
              />
            ))}
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2.5">
          {PALETTE_FIELDS.map((field) => (
            <label
              key={field.key}
              className="flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-2 py-1.5 cursor-pointer"
            >
              <input
                type="color"
                value={profile.visual.palette[field.key]}
                onChange={(e) =>
                  patchVisual('palette', {
                    ...profile.visual.palette,
                    [field.key]: e.target.value.toUpperCase(),
                  })
                }
                className="w-5 h-5 rounded border-0 bg-transparent p-0 cursor-pointer shrink-0"
              />
              <span className="min-w-0">
                <span className="block text-[11px] text-[var(--text-secondary)] truncate">
                  {field.label}
                </span>
                <span className="block text-[10px] font-mono text-[var(--text-muted)]">
                  {profile.visual.palette[field.key]}
                </span>
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Layered Rendering Pipeline Stack */}
      <div>
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <h2 className="text-xs font-semibold text-[var(--text-primary)]">
            Render Layers (body → face → eyes → mouth → clothing)
          </h2>
        </div>
        <div className="flex flex-col divide-y divide-[var(--border-subtle)] rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-elevated)]">
          {LAYER_ORDER.map((layer, idx) => {
            const state = profile.visual.layers[layer.id];
            return (
              <div key={layer.id} className="flex items-center gap-3 px-3 py-2">
                <button
                  type="button"
                  aria-label={`Toggle ${layer.label} layer visibility`}
                  aria-pressed={state.visible}
                  onClick={() =>
                    patchVisual('layers', {
                      ...profile.visual.layers,
                      [layer.id]: { ...state, visible: !state.visible },
                    })
                  }
                  className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer shrink-0"
                >
                  {state.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5 text-[var(--text-muted)]" />}
                </button>
                <span className="text-xs font-medium text-[var(--text-primary)] w-24 shrink-0">
                  {idx + 1}. {layer.label}
                </span>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  aria-label={`${layer.label} layer opacity`}
                  value={state.opacity}
                  onChange={(e) =>
                    patchVisual('layers', {
                      ...profile.visual.layers,
                      [layer.id]: { ...state, opacity: parseFloat(e.target.value) },
                    })
                  }
                  className="studio-slider flex-1"
                />
                <span className="w-9 text-right font-mono tabular-nums text-[11px] text-[var(--text-muted)]">
                  {Math.round(state.opacity * 100)}%
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
