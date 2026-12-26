import { Play, RotateCcw, Square, Volume2 } from 'lucide-react';
import {
  CHARACTER_VOICE_OVERRIDES,
  getCadenceMouthMorph,
  SPECIES_VOICE_PROFILES,
  VOICE_CADENCE_OPTIONS,
  VOICE_TONE_OPTIONS,
  type VoiceCadence,
  type VoiceProfile,
  type VoiceTone,
} from '../engine/voiceProfiles';
import type { SpeciesDefinition } from '../engine/types';

interface VoicePanelProps {
  profileName: string;
  species: SpeciesDefinition;
  voiceProfile: VoiceProfile;
  hasManualOverride: boolean;
  isSpeaking: boolean;
  activeChunkText: string;
  onUpdateOverride: (patch: Partial<VoiceProfile>) => void;
  onResetOverride: () => void;
  onSpeakSample: (text: string, profile: VoiceProfile) => void;
  onStopSpeech: () => void;
}

export function VoicePanel({
  profileName,
  species,
  voiceProfile,
  hasManualOverride,
  isSpeaking,
  activeChunkText,
  onUpdateOverride,
  onResetOverride,
  onSpeakSample,
  onStopSpeech,
}: VoicePanelProps) {
  const speciesList = Object.values(SPECIES_VOICE_PROFILES);
  const presetList = Object.values(CHARACTER_VOICE_OVERRIDES);
  const previewMorph = getCadenceMouthMorph(voiceProfile, 0.72, 280, true);

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-base font-semibold tracking-tight text-[var(--text-primary)]">
            Voice Layer
          </h2>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5 leading-relaxed">
            {voiceProfile.description}
          </p>
          <p className="text-[11px] font-mono text-[var(--text-muted)] mt-1">
            {profileName} · {species.name} · {voiceProfile.name}
            {hasManualOverride ? ' (Override)' : ''}
          </p>
        </div>
        <button
          type="button"
          onClick={() => (isSpeaking ? onStopSpeech() : onSpeakSample(voiceProfile.sampleLine, voiceProfile))}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            isSpeaking
              ? 'bg-[#c94a4a] border-[#c94a4a] text-white'
              : 'bg-[var(--accent)] border-[var(--accent)] text-white hover:bg-[var(--accent-hover)]'
          }`}
        >
          {isSpeaking ? <Square className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          {isSpeaking ? 'Stop' : 'Speak Sample'}
        </button>
      </div>

      {/* Active Profile Summary & Live Cadence Mouth Preview */}
      <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)]/65 p-3.5 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5 flex-1">
            <div>
              <span className="block text-[10px] uppercase tracking-wider text-[var(--text-muted)]">Pitch</span>
              <span className="font-mono tabular-nums text-sm font-semibold text-[var(--text-primary)]">
                {voiceProfile.pitch.toFixed(2)}
              </span>
            </div>
            <div>
              <span className="block text-[10px] uppercase tracking-wider text-[var(--text-muted)]">Speed</span>
              <span className="font-mono tabular-nums text-sm font-semibold text-[var(--text-primary)]">
                {voiceProfile.speed.toFixed(2)}×
              </span>
            </div>
            <div>
              <span className="block text-[10px] uppercase tracking-wider text-[var(--text-muted)]">Tone</span>
              <span className="text-xs font-semibold capitalize text-[var(--text-primary)]">
                {voiceProfile.tone}
              </span>
            </div>
            <div>
              <span className="block text-[10px] uppercase tracking-wider text-[var(--text-muted)]">Cadence</span>
              <span className="text-xs font-semibold capitalize text-[var(--text-primary)]">
                {voiceProfile.cadence}
              </span>
            </div>
            <div>
              <span className="block text-[10px] uppercase tracking-wider text-[var(--text-muted)]">Breath</span>
              <span className="font-mono tabular-nums text-sm font-semibold text-[var(--text-primary)]">
                {Math.round(voiceProfile.breathiness * 100)}%
              </span>
            </div>
          </div>

          <div
            className="shrink-0 w-[76px] h-12 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)] flex flex-col items-center justify-center px-1"
            title={`Mouth morph: ${previewMorph.shapeKind}`}
          >
            <svg viewBox="0 0 60 36" className="w-12 h-7" aria-hidden="true">
              {previewMorph.shapeKind === 'staccatoRect' ? (
                <rect x="14" y="10" width="32" height="16" rx="3" fill="#4f1f28" stroke="#6aa0fb" strokeWidth="1.8" />
              ) : previewMorph.shapeKind === 'diamond' ? (
                <polygon points="30,6 48,18 30,30 12,18" fill="#2d3c52" stroke="#6aa0fb" strokeWidth="1.8" />
              ) : previewMorph.shapeKind === 'wetWave' ? (
                <path d="M 12 18 Q 21 6 30 13 Q 39 20 48 18 Q 39 30 30 23 Q 21 16 12 18 Z" fill="#3d232a" stroke="#7dd19d" strokeWidth="1.8" />
              ) : previewMorph.shapeKind === 'gulpArc' ? (
                <ellipse cx="30" cy="19" rx="19" ry="11" fill="#4f1f28" stroke="#85d87e" strokeWidth="1.8" />
              ) : (
                <ellipse cx="30" cy="18" rx={14 * previewMorph.rxScale} ry={Math.min(13, 9 * previewMorph.ryScale)} fill="#4f1f28" stroke="#d48891" strokeWidth="1.8" />
              )}
            </svg>
            <span className="text-[9px] font-mono text-[var(--text-muted)] leading-none whitespace-nowrap">
              {previewMorph.shapeKind === 'staccatoRect'
                ? 'Staccato'
                : previewMorph.shapeKind === 'wetWave'
                  ? 'Wet Wave'
                  : previewMorph.shapeKind === 'gulpArc'
                    ? 'Gulp Arc'
                    : previewMorph.shapeKind === 'diamond'
                      ? 'Diamond'
                      : 'Ellipse'}
            </span>
          </div>
        </div>

        <p className="text-xs italic text-[var(--text-secondary)] border-t border-[var(--border-subtle)] pt-2">
          “{activeChunkText || voiceProfile.sampleLine}”
        </p>
      </section>

      {/* Manual Override Controls */}
      <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-panel)] p-3.5 flex flex-col gap-3.5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            Manual Override Controls
          </h3>
          {hasManualOverride && (
            <button
              type="button"
              onClick={onResetOverride}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--accent)] hover:underline cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              Reset to Default
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <div className="flex items-center justify-between text-[11px] mb-1">
              <label htmlFor="voice-override-pitch" className="text-[var(--text-secondary)] font-medium">
                Pitch (0–2)
              </label>
              <span className="font-mono tabular-nums text-[var(--text-muted)]">
                {voiceProfile.pitch.toFixed(2)}
              </span>
            </div>
            <input
              id="voice-override-pitch"
              type="range"
              min={0}
              max={2}
              step={0.02}
              value={voiceProfile.pitch}
              onChange={(e) => onUpdateOverride({ pitch: parseFloat(e.target.value) })}
              className="w-full accent-[var(--accent)] cursor-pointer"
            />
          </div>

          <div>
            <div className="flex items-center justify-between text-[11px] mb-1">
              <label htmlFor="voice-override-speed" className="text-[var(--text-secondary)] font-medium">
                Speed (0.5–2)
              </label>
              <span className="font-mono tabular-nums text-[var(--text-muted)]">
                {voiceProfile.speed.toFixed(2)}×
              </span>
            </div>
            <input
              id="voice-override-speed"
              type="range"
              min={0.5}
              max={2}
              step={0.02}
              value={voiceProfile.speed}
              onChange={(e) => onUpdateOverride({ speed: parseFloat(e.target.value) })}
              className="w-full accent-[var(--accent)] cursor-pointer"
            />
          </div>

          <div>
            <div className="flex items-center justify-between text-[11px] mb-1">
              <label htmlFor="voice-override-breath" className="text-[var(--text-secondary)] font-medium">
                Breathiness (0–1)
              </label>
              <span className="font-mono tabular-nums text-[var(--text-muted)]">
                {voiceProfile.breathiness.toFixed(2)}
              </span>
            </div>
            <input
              id="voice-override-breath"
              type="range"
              min={0}
              max={1}
              step={0.02}
              value={voiceProfile.breathiness}
              onChange={(e) => onUpdateOverride({ breathiness: parseFloat(e.target.value) })}
              className="w-full accent-[var(--accent)] cursor-pointer"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="voice-override-tone" className="block text-[11px] text-[var(--text-secondary)] font-medium mb-1">
              Tone
            </label>
            <select
              id="voice-override-tone"
              value={voiceProfile.tone}
              onChange={(e) => onUpdateOverride({ tone: e.target.value as VoiceTone })}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
            >
              {VOICE_TONE_OPTIONS.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="voice-override-cadence" className="block text-[11px] text-[var(--text-secondary)] font-medium mb-1">
              Cadence
            </label>
            <select
              id="voice-override-cadence"
              value={voiceProfile.cadence}
              onChange={(e) => onUpdateOverride({ cadence: e.target.value as VoiceCadence })}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
            >
              {VOICE_CADENCE_OPTIONS.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Species Voice Map */}
      <section className="flex flex-col gap-2.5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
          Species Voice Map ({speciesList.length})
        </h3>
        <div className="grid grid-cols-1 gap-2">
          {speciesList.map((vp) => {
            const active = vp.speciesId === species.id && !voiceProfile.presetId;
            return (
              <div
                key={vp.id}
                className={`rounded-lg border px-3 py-2 flex items-center justify-between gap-2 transition-colors ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                    : 'border-[var(--border-subtle)] bg-[var(--surface-elevated)]/45'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-semibold text-[var(--text-primary)]">
                      {vp.name}
                    </span>
                    <span className="text-[10px] font-mono text-[var(--text-muted)]">
                      p:{vp.pitch.toFixed(2)} · s:{vp.speed.toFixed(2)} · {vp.tone} · {vp.cadence}
                    </span>
                  </div>
                  <p className="text-[11px] text-[var(--text-muted)] truncate mt-0.5">
                    {vp.description}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onSpeakSample(vp.sampleLine, vp)}
                  aria-label={`Preview ${vp.name}`}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-[var(--border-subtle)] bg-[var(--surface-panel)] text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] shrink-0 cursor-pointer"
                >
                  <Volume2 className="w-3 h-3" />
                  Test
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Character Preset Voice Overrides */}
      <section className="flex flex-col gap-2.5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
          Character Overrides ({presetList.length})
        </h3>
        <div className="grid grid-cols-1 gap-2">
          {presetList.map((vp) => {
            const active = vp.presetId === voiceProfile.presetId;
            return (
              <div
                key={vp.id}
                className={`rounded-lg border px-3 py-2 flex items-center justify-between gap-2 transition-colors ${
                  active
                    ? 'border-[#e6b35a] bg-[#e6b35a]/10'
                    : 'border-[var(--border-subtle)] bg-[var(--surface-elevated)]/45'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-semibold text-[var(--text-primary)]">
                      {vp.name}
                    </span>
                    <span className="text-[10px] font-mono text-[var(--text-muted)]">
                      p:{vp.pitch.toFixed(2)} · s:{vp.speed.toFixed(2)} · {vp.tone} · {vp.cadence}
                    </span>
                  </div>
                  <p className="text-[11px] text-[var(--text-muted)] truncate mt-0.5">
                    {vp.description}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onSpeakSample(vp.sampleLine, vp)}
                  aria-label={`Preview ${vp.name}`}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-[var(--border-subtle)] bg-[var(--surface-panel)] text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] shrink-0 cursor-pointer"
                >
                  <Volume2 className="w-3 h-3" />
                  Test
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
