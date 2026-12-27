import { Eye, Mic, MicOff, Radar, Radio, Zap } from 'lucide-react';
import { getSpeciesGazePreset } from '../engine/gazeEngine';
import type { GazeReactiveConfig, GazeSnapshot, SpeciesDefinition } from '../engine/types';

interface GazeReactivePanelProps {
  species: SpeciesDefinition;
  config: GazeReactiveConfig;
  snapshot: GazeSnapshot;
  micActive: boolean;
  micError: string;
  onChangeConfig: (next: GazeReactiveConfig) => void;
  onToggleMic: () => void;
  onTestPulse: () => void;
  onTriggerSaccade: () => void;
}

const MODE_LABELS: Record<GazeSnapshot['mode'], string> = {
  cursor: 'Cursor Lock',
  saccade: 'Auto Saccade',
  idle: 'Resting Center',
  off: 'Disabled',
};

export function GazeReactivePanel({
  species,
  config,
  snapshot,
  micActive,
  micError,
  onChangeConfig,
  onToggleMic,
  onTestPulse,
  onTriggerSaccade,
}: GazeReactivePanelProps) {
  const preset = getSpeciesGazePreset(species);
  const eyeCx = 50 + snapshot.gazeX * 36;
  const eyeCy = 50 + snapshot.gazeY * 26;
  const headCx = 50 + snapshot.headLeadX * 36;
  const headCy = 50 + snapshot.headLeadY * 26;
  const audioPct = Math.round(snapshot.audioLevel * 100);

  const update = <K extends keyof GazeReactiveConfig>(key: K, value: GazeReactiveConfig[K]) => {
    onChangeConfig({ ...config, [key]: value });
  };

  return (
    <section
      aria-label="Gaze and reactive input controls"
      className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)]/65 p-3.5 flex flex-col gap-3.5"
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Radar className="w-4 h-4 text-[var(--accent)] shrink-0" />
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]">
              Gaze &amp; Reactive Input
            </h3>
            <span className="font-mono text-[10px] text-[var(--text-muted)]">
              {MODE_LABELS[snapshot.mode]}
            </span>
          </div>
          <p className="text-[11px] text-[var(--text-muted)] mt-0.5 leading-snug">
            <span className="text-[var(--text-secondary)] font-medium">{preset.label}</span> — {preset.note}
          </p>
        </div>

        <button
          type="button"
          onClick={() => update('enabled', !config.enabled)}
          aria-pressed={config.enabled}
          className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
            config.enabled
              ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
              : 'border-[var(--border-subtle)] bg-[var(--surface-panel)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          {config.enabled ? 'Active' : 'Off'}
        </button>
      </div>

      {/* Live Reticle + Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-[124px_1fr] gap-3 items-center">
        <div className="relative rounded-lg border border-[var(--border-subtle)] bg-[#0e1117] p-1.5 flex items-center justify-center">
          <svg
            viewBox="0 0 100 100"
            className="w-24 h-20"
            role="img"
            aria-label={`Gaze reticle: ${MODE_LABELS[snapshot.mode]}`}
          >
            <rect x="6" y="12" width="88" height="76" rx="10" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
            <line x1="50" y1="16" x2="50" y2="84" stroke="rgba(255,255,255,0.08)" strokeWidth="1" strokeDasharray="3 3" />
            <line x1="10" y1="50" x2="90" y2="50" stroke="rgba(255,255,255,0.08)" strokeWidth="1" strokeDasharray="3 3" />
            {/* Audio energy ring */}
            <circle
              cx="50"
              cy="50"
              r={10 + snapshot.audioLevel * 28}
              fill="none"
              stroke={snapshot.audioPeak ? '#f59e0b' : 'var(--accent)'}
              strokeOpacity={0.18 + snapshot.audioLevel * 0.55}
              strokeWidth="1.5"
            />
            {/* Lagging head vector */}
            <line
              x1="50"
              y1="50"
              x2={headCx}
              y2={headCy}
              stroke="rgba(148,163,184,0.4)"
              strokeWidth="1.2"
            />
            <circle cx={headCx} cy={headCy} r="4.5" fill="rgba(148,163,184,0.35)" stroke="rgba(226,232,240,0.65)" strokeWidth="1" />
            {/* Crisp leading eye target */}
            <circle cx={eyeCx} cy={eyeCy} r="3.4" fill="var(--accent)" />
            <circle cx={eyeCx} cy={eyeCy} r="7.5" fill="none" stroke="var(--accent)" strokeOpacity="0.6" strokeWidth="1" />
          </svg>
        </div>

        <div className="flex flex-col gap-2 min-w-0">
          <div className="grid grid-cols-3 gap-1.5 text-[10px] font-mono tabular-nums text-[var(--text-muted)]">
            <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--surface-panel)] px-2 py-1.5">
              <div className="text-[9px] uppercase tracking-wider opacity-75">Eye</div>
              <div className="text-[var(--text-primary)] mt-0.5">
                {snapshot.gazeX.toFixed(2)}, {snapshot.gazeY.toFixed(2)}
              </div>
            </div>
            <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--surface-panel)] px-2 py-1.5">
              <div className="text-[9px] uppercase tracking-wider opacity-75">Head Lag</div>
              <div className="text-[var(--text-primary)] mt-0.5">
                {snapshot.headLeadX.toFixed(2)}, {snapshot.headLeadY.toFixed(2)}
              </div>
            </div>
            <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--surface-panel)] px-2 py-1.5">
              <div className="text-[9px] uppercase tracking-wider opacity-75">Saccades</div>
              <div className="text-[var(--text-primary)] mt-0.5">{snapshot.saccadeCount}</div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={onTriggerSaccade}
              disabled={!config.enabled}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)] hover:bg-[var(--surface-hover)] hover:border-[var(--border-strong)] disabled:opacity-40 px-2.5 py-1.5 text-[11px] font-medium text-[var(--text-primary)] transition-colors cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5 text-[var(--accent)]" />
              <span>Dart Gaze</span>
            </button>
            <button
              type="button"
              onClick={onTestPulse}
              disabled={!config.enabled || !config.micReactivity}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)] hover:bg-[var(--surface-hover)] hover:border-[var(--border-strong)] disabled:opacity-40 px-2.5 py-1.5 text-[11px] font-medium text-[var(--text-primary)] transition-colors cursor-pointer"
            >
              <Zap className="w-3.5 h-3.5 text-amber-400" />
              <span>Test Audio Pulse</span>
            </button>
          </div>
        </div>
      </div>

      {/* Gaze Toggle Chips */}
      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => update('cursorTracking', !config.cursorTracking)}
          aria-pressed={config.cursorTracking}
          disabled={!config.enabled}
          className={`rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer disabled:opacity-40 ${
            config.cursorTracking
              ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]'
              : 'border-[var(--border-subtle)] bg-[var(--surface-panel)] text-[var(--text-secondary)]'
          }`}
        >
          Cursor Track
        </button>
        <button
          type="button"
          onClick={() => update('saccadesEnabled', !config.saccadesEnabled)}
          aria-pressed={config.saccadesEnabled}
          disabled={!config.enabled}
          className={`rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer disabled:opacity-40 ${
            config.saccadesEnabled
              ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]'
              : 'border-[var(--border-subtle)] bg-[var(--surface-panel)] text-[var(--text-secondary)]'
          }`}
        >
          Auto Saccades
        </button>
        <button
          type="button"
          onClick={() => update('blinkOnSaccade', !config.blinkOnSaccade)}
          aria-pressed={config.blinkOnSaccade}
          disabled={!config.enabled}
          className={`rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer disabled:opacity-40 ${
            config.blinkOnSaccade
              ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]'
              : 'border-[var(--border-subtle)] bg-[var(--surface-panel)] text-[var(--text-secondary)]'
          }`}
        >
          Blink on Jump
        </button>
      </div>

      {/* Gaze Sliders */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <label className="flex flex-col gap-1 text-[11px]">
          <span className="flex items-center justify-between text-[var(--text-secondary)]">
            <span>Track Range</span>
            <span className="font-mono tabular-nums">{config.trackingStrength}%</span>
          </span>
          <input
            type="range"
            min={0}
            max={100}
            value={config.trackingStrength}
            onChange={(e) => update('trackingStrength', Number(e.target.value))}
            disabled={!config.enabled}
            className="w-full accent-[var(--accent)] cursor-pointer disabled:opacity-40"
          />
        </label>
        <label className="flex flex-col gap-1 text-[11px]">
          <span className="flex items-center justify-between text-[var(--text-secondary)]">
            <span>Saccade Rate</span>
            <span className="font-mono tabular-nums">{config.saccadeRate}%</span>
          </span>
          <input
            type="range"
            min={0}
            max={100}
            value={config.saccadeRate}
            onChange={(e) => update('saccadeRate', Number(e.target.value))}
            disabled={!config.enabled || !config.saccadesEnabled}
            className="w-full accent-[var(--accent)] cursor-pointer disabled:opacity-40"
          />
        </label>
        <label className="flex flex-col gap-1 text-[11px]">
          <span className="flex items-center justify-between text-[var(--text-secondary)]">
            <span>Head Follow</span>
            <span className="font-mono tabular-nums">{config.headFollow}%</span>
          </span>
          <input
            type="range"
            min={0}
            max={100}
            value={config.headFollow}
            onChange={(e) => update('headFollow', Number(e.target.value))}
            disabled={!config.enabled}
            className="w-full accent-[var(--accent)] cursor-pointer disabled:opacity-40"
          />
        </label>
      </div>

      {/* Reactive Mic & Sound Startle */}
      <div className="border-t border-[var(--border-subtle)] pt-3 flex flex-col gap-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <Radio className={`w-3.5 h-3.5 ${micActive ? 'text-emerald-400' : 'text-[var(--text-muted)]'}`} />
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Audio / Mic Reactivity
            </span>
          </div>
          <button
            type="button"
            onClick={onToggleMic}
            aria-pressed={micActive}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
              micActive
                ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-300'
                : 'border-[var(--border-subtle)] bg-[var(--surface-panel)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {micActive ? <Mic className="w-3.5 h-3.5" /> : <MicOff className="w-3.5 h-3.5" />}
            <span>{micActive ? 'Stop Mic' : 'Enable Mic'}</span>
          </button>
        </div>

        {/* Audio Meter */}
        <div className="flex items-center gap-2">
          <div className="h-2 flex-1 rounded-full bg-[var(--surface-panel)] overflow-hidden border border-[var(--border-subtle)]">
            <div
              className="h-full transition-[width] duration-75"
              style={{
                width: `${audioPct}%`,
                backgroundColor: snapshot.audioPeak ? '#f59e0b' : 'var(--accent)',
              }}
            />
          </div>
          <span className="w-9 text-right font-mono text-[10px] tabular-nums text-[var(--text-muted)]">
            {audioPct}%
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => update('micReactivity', !config.micReactivity)}
              aria-pressed={config.micReactivity}
              disabled={!config.enabled}
              className={`rounded-md border px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer disabled:opacity-40 ${
                config.micReactivity
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]'
                  : 'border-[var(--border-subtle)] bg-[var(--surface-panel)] text-[var(--text-secondary)]'
              }`}
            >
              Pupil &amp; Ear React
            </button>
            <button
              type="button"
              onClick={() => update('clapStartle', !config.clapStartle)}
              aria-pressed={config.clapStartle}
              disabled={!config.enabled || !config.micReactivity}
              className={`rounded-md border px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer disabled:opacity-40 ${
                config.clapStartle
                  ? 'border-amber-500/50 bg-amber-500/15 text-amber-300'
                  : 'border-[var(--border-subtle)] bg-[var(--surface-panel)] text-[var(--text-secondary)]'
              }`}
            >
              Peak Startle
            </button>
          </div>
          <label className="flex items-center gap-2 text-[11px] text-[var(--text-secondary)]">
            <span>Gain</span>
            <input
              type="range"
              min={10}
              max={100}
              value={config.micSensitivity}
              onChange={(e) => update('micSensitivity', Number(e.target.value))}
              disabled={!config.enabled || !config.micReactivity}
              className="w-20 accent-[var(--accent)] cursor-pointer disabled:opacity-40"
            />
            <span className="font-mono text-[10px] tabular-nums w-7 text-right">{config.micSensitivity}%</span>
          </label>
        </div>

        {micError && (
          <p className="text-[11px] text-amber-300/90 leading-snug">{micError}</p>
        )}
      </div>
    </section>
  );
}
