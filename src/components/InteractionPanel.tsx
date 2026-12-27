import { Clock, Hand, Mic, Sparkles, Trash2, Zap } from 'lucide-react';
import {
  getSpeciesReactions,
  INTERACTION_TYPES,
  type InteractionLogEntry,
  type InteractionType,
} from '../engine/interactionEngine';
import { GazeReactivePanel } from './GazeReactivePanel';
import type { GazeReactiveConfig, GazeSnapshot, SpeciesDefinition } from '../engine/types';

interface InteractionPanelProps {
  profileName: string;
  species: SpeciesDefinition;
  intensity: number;
  log: InteractionLogEntry[];
  lastReactionLabel: string;
  gazeConfig: GazeReactiveConfig;
  gazeSnapshot: GazeSnapshot;
  micActive: boolean;
  micError: string;
  onChangeGazeConfig: (next: GazeReactiveConfig) => void;
  onToggleMic: () => void;
  onTestAudioPulse: () => void;
  onTriggerSaccade: () => void;
  onIntensityChange: (value: number) => void;
  onTriggerInteraction: (type: InteractionType, note?: string) => void;
  onTriggerReaction: (reactionId: string) => void;
  onClearLog: () => void;
}

const TYPE_ICONS: Record<InteractionType, typeof Hand> = {
  tap: Hand,
  voiceCommand: Mic,
  emotionTrigger: Sparkles,
  idleBoredom: Clock,
  surprise: Zap,
};

export function InteractionPanel({
  profileName,
  species,
  intensity,
  log,
  lastReactionLabel,
  gazeConfig,
  gazeSnapshot,
  micActive,
  micError,
  onChangeGazeConfig,
  onToggleMic,
  onTestAudioPulse,
  onTriggerSaccade,
  onIntensityChange,
  onTriggerInteraction,
  onTriggerReaction,
  onClearLog,
}: InteractionPanelProps) {
  const dict = getSpeciesReactions(species);

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-base font-semibold tracking-tight text-[var(--text-primary)]">
            Gaze &amp; Interaction Layer
          </h2>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5 leading-relaxed">
            Combine continuous cursor saccades and reactive audio with discrete species-specific poke and event overrides.
          </p>
          <p className="text-[11px] font-mono text-[var(--text-muted)] mt-1">
            {profileName} · {species.name}
            {lastReactionLabel ? ` · Last: ${lastReactionLabel}` : ''}
          </p>
        </div>
      </div>

      {/* Continuous Gaze & Reactive Audio Controls */}
      <GazeReactivePanel
        species={species}
        config={gazeConfig}
        snapshot={gazeSnapshot}
        micActive={micActive}
        micError={micError}
        onChangeConfig={onChangeGazeConfig}
        onToggleMic={onToggleMic}
        onTestPulse={onTestAudioPulse}
        onTriggerSaccade={onTriggerSaccade}
      />

      {/* Interaction Intensity */}
      <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)]/65 p-3.5 flex flex-col gap-1.5">
        <div className="flex items-center justify-between text-xs">
          <label htmlFor="interaction-intensity-slider" className="font-medium text-[var(--text-primary)]">
            Reaction Intensity
          </label>
          <span className="font-mono tabular-nums text-[var(--text-secondary)]">{intensity}%</span>
        </div>
        <input
          id="interaction-intensity-slider"
          type="range"
          min={10}
          max={100}
          step={1}
          value={intensity}
          onChange={(e) => onIntensityChange(Number(e.target.value))}
          className="w-full accent-[var(--accent)] cursor-pointer"
        />
        <p className="text-[11px] text-[var(--text-muted)]">
          Scales amplitude for injected tap, voice, emotion, boredom, and startle reactions.
        </p>
      </section>

      {/* Primary Interaction Triggers */}
      <section className="flex flex-col gap-2.5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
          Trigger Input Event
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {INTERACTION_TYPES.map((item, idx) => {
            const Icon = TYPE_ICONS[item.id];
            const spanFull = idx === INTERACTION_TYPES.length - 1 && INTERACTION_TYPES.length % 2 === 1;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTriggerInteraction(item.id, item.label)}
                className={`flex items-start gap-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-elevated)]/65 hover:bg-[var(--surface-hover)] hover:border-[var(--accent)] px-3 py-2.5 text-left transition-colors cursor-pointer ${
                  spanFull ? 'sm:col-span-2' : ''
                }`}
              >
                <Icon className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
                <span className="min-w-0">
                  <span className="block text-xs font-semibold text-[var(--text-primary)]">
                    {item.label}
                  </span>
                  <span className="block text-[11px] text-[var(--text-muted)] leading-snug mt-0.5">
                    {item.description}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Active Species Reaction Dictionary */}
      <section className="flex flex-col gap-2.5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
          {species.name} Reaction Dictionary ({dict.length})
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {dict.map((rx) => (
            <button
              key={rx.id}
              type="button"
              onClick={() => onTriggerReaction(rx.id)}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-elevated)] px-3 py-2.5 text-left transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[var(--text-primary)]">{rx.label}</span>
                <span className="text-[10px] font-mono tabular-nums text-[var(--text-muted)]">
                  {(rx.durationMs / 1000).toFixed(2)}s
                </span>
              </div>
              <p className="text-[11px] text-[var(--text-muted)] mt-0.5 leading-snug">
                {rx.description}
              </p>
            </button>
          ))}
        </div>
      </section>

      {/* Reaction Log */}
      <section className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            Reaction Log ({log.length})
          </h3>
          {log.length > 0 && (
            <button
              type="button"
              onClick={onClearLog}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <Trash2 className="w-3 h-3" />
              Clear
            </button>
          )}
        </div>
        {log.length === 0 ? (
          <p className="text-xs text-[var(--text-muted)]">
            No reactions fired yet. Poke the avatar or choose an input trigger above.
          </p>
        ) : (
          <ul className="divide-y divide-[var(--border-subtle)] rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-elevated)]/35 overflow-hidden">
            {log.slice(0, 8).map((entry) => (
              <li
                key={entry.id}
                className="flex items-center justify-between gap-2 px-3 py-2 text-[11px]"
              >
                <div className="min-w-0">
                  <span className="font-semibold text-[var(--text-primary)]">
                    {entry.reactionLabel}
                  </span>
                  <span className="ml-2 font-mono text-[10px] text-[var(--text-muted)]">
                    {entry.note}
                  </span>
                </div>
                <span className="font-mono tabular-nums text-[10px] text-[var(--text-secondary)] shrink-0">
                  {entry.intensity}%
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
