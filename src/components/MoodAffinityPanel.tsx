import { Heart, RotateCcw, Sparkles, ThumbsDown, ThumbsUp } from 'lucide-react';
import {
  AFFINITY_TIERS,
  computeMoodBaseline,
  getSpeciesAffinityDefaults,
  type AffinityEventType,
} from '../engine/affinityEngine';
import type { AffinityState, SpeciesDefinition } from '../engine/types';

interface MoodAffinityPanelProps {
  profileName: string;
  species: SpeciesDefinition;
  affinity: AffinityState;
  onChangeAffinity: (next: AffinityState) => void;
  onApplyAffinityEvent: (event: AffinityEventType, note?: string) => void;
  onResetAffinity: () => void;
}

export function MoodAffinityPanel({
  profileName,
  species,
  affinity,
  onChangeAffinity,
  onApplyAffinityEvent,
  onResetAffinity,
}: MoodAffinityPanelProps) {
  const baseline = computeMoodBaseline(affinity);
  const speciesDef = getSpeciesAffinityDefaults(species);
  const padX = 50 + affinity.moodValence * 38;
  const padY = 50 + (0.5 - affinity.moodArousal) * 68;

  const update = <K extends keyof AffinityState>(key: K, value: AffinityState[K]) => {
    onChangeAffinity({
      ...affinity,
      [key]: value,
      lastUpdatedAt: new Date().toISOString(),
    });
  };

  return (
    <section
      aria-label="Mood baseline and affinity controls"
      className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)]/65 p-3.5 flex flex-col gap-3.5"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2.5">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <Heart
              className="w-4 h-4 shrink-0"
              style={{ color: affinity.enabled ? baseline.tierColor : 'var(--text-muted)' }}
            />
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]">
              Mood Baseline &amp; Affinity
            </h2>
            <span
              className="font-mono text-[10px] font-semibold uppercase tracking-wide"
              style={{ color: baseline.tierColor }}
            >
              {baseline.tierLabel}
            </span>
          </div>
          <p className="text-[11px] text-[var(--text-muted)] mt-0.5 leading-snug">
            {profileName} ({species.name}) · {baseline.description}{' '}
            <span className="font-mono text-[var(--text-secondary)]">
              {affinity.interactionCount} interactions
            </span>
          </p>
        </div>

        <button
          type="button"
          onClick={() => update('enabled', !affinity.enabled)}
          aria-pressed={affinity.enabled}
          className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
            affinity.enabled
              ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
              : 'border-[var(--border-subtle)] bg-[var(--surface-panel)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          {affinity.enabled ? 'Active' : 'Paused'}
        </button>
      </div>

      {/* Segmented Affinity Bar */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between text-[11px]">
          <span className="text-[var(--text-secondary)] font-medium">Rapport Score</span>
          <span className="font-mono tabular-nums text-[var(--text-primary)]">
            {affinity.score}/100 · Settles to{' '}
            <span className="capitalize" style={{ color: baseline.tierColor }}>
              {baseline.baselineEmotion}
            </span>
          </span>
        </div>
        <div className="relative h-3 rounded-full bg-[#0e1117] border border-[var(--border-subtle)] overflow-hidden">
          <div className="absolute inset-0 flex opacity-25">
            {AFFINITY_TIERS.map((tier) => (
              <div
                key={tier.id}
                style={{
                  width: `${tier.max - tier.min + 1}%`,
                  backgroundColor: tier.color,
                }}
              />
            ))}
          </div>
          <div
            className="absolute inset-y-0 left-0 transition-[width] duration-200"
            style={{
              width: `${affinity.score}%`,
              backgroundColor: baseline.tierColor,
            }}
          />
          <div
            title={`Species starting rapport (${speciesDef.score})`}
            className="absolute top-0 bottom-0 w-0.5 bg-white/75"
            style={{ left: `${speciesDef.score}%` }}
          />
        </div>
        <div className="flex justify-between text-[9px] font-mono uppercase tracking-wide text-[var(--text-muted)]">
          {AFFINITY_TIERS.map((t) => (
            <span
              key={t.id}
              className={baseline.tier === t.id ? 'text-[var(--text-primary)] font-semibold' : ''}
            >
              {t.label}
            </span>
          ))}
        </div>
      </div>

      {/* Valence x Arousal Pad + Readouts */}
      <div className="grid grid-cols-1 sm:grid-cols-[118px_1fr] gap-3 items-center">
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[#0e1117] p-1.5 flex items-center justify-center">
          <svg
            viewBox="0 0 100 100"
            className="w-24 h-20"
            role="img"
            aria-label={`Mood baseline pad: valence ${affinity.moodValence.toFixed(2)}, energy ${affinity.moodArousal.toFixed(2)}`}
          >
            <rect x="6" y="10" width="88" height="80" rx="10" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
            <line x1="50" y1="14" x2="50" y2="86" stroke="rgba(255,255,255,0.08)" strokeWidth="1" strokeDasharray="3 3" />
            <line x1="10" y1="50" x2="90" y2="50" stroke="rgba(255,255,255,0.08)" strokeWidth="1" strokeDasharray="3 3" />
            <text x="50" y="18" textAnchor="middle" fill="rgba(148,163,184,0.6)" fontSize="6">HIGH</text>
            <text x="50" y="86" textAnchor="middle" fill="rgba(148,163,184,0.6)" fontSize="6">CALM</text>
            <text x="12" y="52" textAnchor="start" fill="rgba(148,163,184,0.6)" fontSize="6">-</text>
            <text x="88" y="52" textAnchor="end" fill="rgba(148,163,184,0.6)" fontSize="6">+</text>
            <circle
              cx={padX}
              cy={padY}
              r="9"
              fill={baseline.tierColor}
              fillOpacity="0.22"
            />
            <circle
              cx={padX}
              cy={padY}
              r="3.8"
              fill={baseline.tierColor}
              stroke="#fff"
              strokeWidth="1"
            />
          </svg>
        </div>

        <div className="flex flex-col gap-2 min-w-0">
          <div className="grid grid-cols-3 gap-1.5 text-[10px] font-mono tabular-nums text-[var(--text-muted)]">
            <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--surface-panel)] px-2 py-1.5">
              <div className="text-[9px] uppercase tracking-wider opacity-75">Smile Bias</div>
              <div className="text-[var(--text-primary)] mt-0.5">
                {baseline.smileBias >= 0 ? '+' : ''}
                {baseline.smileBias.toFixed(2)}
              </div>
            </div>
            <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--surface-panel)] px-2 py-1.5">
              <div className="text-[9px] uppercase tracking-wider opacity-75">Cheek Warm</div>
              <div className="text-[var(--text-primary)] mt-0.5">
                +{Math.round(baseline.cheekBonus * 100)}%
              </div>
            </div>
            <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--surface-panel)] px-2 py-1.5">
              <div className="text-[9px] uppercase tracking-wider opacity-75">Head Tilt</div>
              <div className="text-[var(--text-primary)] mt-0.5">
                {baseline.headTiltBias >= 0 ? '+' : ''}
                {baseline.headTiltBias.toFixed(1)}°
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              disabled={!affinity.enabled}
              onClick={() => onApplyAffinityEvent('chatPositive', 'Praise')}
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)] hover:bg-[var(--surface-hover)] hover:border-emerald-500/50 disabled:opacity-40 px-2.5 py-1.5 text-[11px] font-medium text-[var(--text-primary)] transition-colors cursor-pointer"
            >
              <ThumbsUp className="w-3 h-3 text-emerald-400" />
              <span>Praise</span>
            </button>
            <button
              type="button"
              disabled={!affinity.enabled}
              onClick={() => onApplyAffinityEvent('pet', 'Gentle Pet')}
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)] hover:bg-[var(--surface-hover)] hover:border-[var(--accent)] disabled:opacity-40 px-2.5 py-1.5 text-[11px] font-medium text-[var(--text-primary)] transition-colors cursor-pointer"
            >
              <Sparkles className="w-3 h-3 text-[var(--accent)]" />
              <span>Pet</span>
            </button>
            <button
              type="button"
              disabled={!affinity.enabled}
              onClick={() => onApplyAffinityEvent('chatNegative', 'Tease')}
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)] hover:bg-[var(--surface-hover)] hover:border-rose-500/50 disabled:opacity-40 px-2.5 py-1.5 text-[11px] font-medium text-[var(--text-primary)] transition-colors cursor-pointer"
            >
              <ThumbsDown className="w-3 h-3 text-rose-400" />
              <span>Tease</span>
            </button>
            <button
              type="button"
              onClick={onResetAffinity}
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)] hover:bg-[var(--surface-hover)] px-2 py-1.5 text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          </div>
        </div>
      </div>

      {/* Sliders & FSM Baseline Toggle */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <label className="flex flex-col gap-1 text-[11px]">
          <span className="flex items-center justify-between text-[var(--text-secondary)]">
            <span>Affinity Score</span>
            <span className="font-mono tabular-nums">{affinity.score}%</span>
          </span>
          <input
            type="range"
            min={0}
            max={100}
            value={affinity.score}
            disabled={!affinity.enabled}
            onChange={(e) => update('score', Number(e.target.value))}
            className="w-full accent-[var(--accent)] cursor-pointer disabled:opacity-40"
          />
        </label>
        <label className="flex flex-col gap-1 text-[11px]">
          <span className="flex items-center justify-between text-[var(--text-secondary)]">
            <span>Resting Mood Valence</span>
            <span className="font-mono tabular-nums">
              {affinity.moodValence >= 0 ? '+' : ''}
              {Math.round(affinity.moodValence * 100)}%
            </span>
          </span>
          <input
            type="range"
            min={-100}
            max={100}
            value={Math.round(affinity.moodValence * 100)}
            disabled={!affinity.enabled}
            onChange={(e) => update('moodValence', Number(e.target.value) / 100)}
            className="w-full accent-[var(--accent)] cursor-pointer disabled:opacity-40"
          />
        </label>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[var(--border-subtle)]">
        <button
          type="button"
          onClick={() => update('autoBaselineDecay', !affinity.autoBaselineDecay)}
          aria-pressed={affinity.autoBaselineDecay}
          disabled={!affinity.enabled}
          className={`rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer disabled:opacity-40 ${
            affinity.autoBaselineDecay
              ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]'
              : 'border-[var(--border-subtle)] bg-[var(--surface-panel)] text-[var(--text-secondary)]'
          }`}
        >
          Settle FSM to Baseline
        </button>
        <span className="text-[10px] text-[var(--text-muted)] font-mono">
          Saved locally per character
        </span>
      </div>
    </section>
  );
}
