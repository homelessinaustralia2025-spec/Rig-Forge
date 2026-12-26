import { Activity, Pause, Play, Shuffle, Sparkles, Zap } from 'lucide-react';
import type { SpeciesSpringProfile } from '../engine/springPhysics';
import type {
  BehaviorChannel,
  BehaviorProfile,
  BehaviorSnapshot,
  SpeciesDefinition,
  SpringPhysicsConfig,
  SpringPhysicsSnapshot,
} from '../engine/types';

interface BehaviorPanelProps {
  species: SpeciesDefinition;
  profileName: string;
  behaviorProfile: BehaviorProfile;
  snapshot: BehaviorSnapshot;
  springProfile: SpeciesSpringProfile;
  springConfig: SpringPhysicsConfig;
  springSnapshot?: SpringPhysicsSnapshot;
  onIntensityChange: (value: number) => void;
  onTogglePaused: () => void;
  onRandomize: () => void;
  onResetDefault: () => void;
  onTriggerAction: (actionId: string) => void;
  onTriggerRandomTick: () => void;
  onUpdateSpringConfig: (patch: Partial<SpringPhysicsConfig>) => void;
  onResetSpringConfig: () => void;
  onJoltPhysics: () => void;
}

const CHANNEL_LABELS: Record<BehaviorChannel, string> = {
  breath: 'Breath',
  blink: 'Blink',
  posture: 'Posture',
  head: 'Head',
  ears: 'Ears',
  tail: 'Tail',
  limbs: 'Limbs',
  snout: 'Snout',
  throat: 'Throat',
  tongue: 'Tongue',
  antenna: 'Antenna',
  orbit: 'Orbit',
  surface: 'Surface',
  tick: 'Tick',
};

function formatMsRange(minMs: number, maxMs: number): string {
  const lo = (minMs / 1000).toFixed(1);
  const hi = (maxMs / 1000).toFixed(1);
  return `${lo}–${hi}s`;
}

export function BehaviorPanel({
  species,
  profileName,
  behaviorProfile,
  snapshot,
  springProfile,
  springConfig,
  springSnapshot,
  onIntensityChange,
  onTogglePaused,
  onRandomize,
  onResetDefault,
  onTriggerAction,
  onTriggerRandomTick,
  onUpdateSpringConfig,
  onResetSpringConfig,
  onJoltPhysics,
}: BehaviorPanelProps) {
  const activeMap = new Map(snapshot.activeActions.map((a) => [a.id, a]));
  const earsPct = Math.round((springSnapshot?.ears ?? 0) * 100);
  const tailPct = Math.round((springSnapshot?.tail ?? 0) * 100);
  const squashPct = Math.round((springSnapshot?.squash ?? 0) * 100);
  const limbsPct = Math.round((springSnapshot?.limbs ?? 0) * 100);

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-base font-semibold tracking-tight text-[var(--text-primary)]">
            Autonomous Behavior
          </h2>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5 leading-relaxed">
            {behaviorProfile.summary}
          </p>
          <p className="text-[11px] font-mono text-[var(--text-muted)] mt-1">
            {profileName} · {species.name} · {behaviorProfile.name}
          </p>
        </div>
        <button
          type="button"
          onClick={onTogglePaused}
          aria-pressed={snapshot.paused}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            snapshot.paused
              ? 'bg-[var(--surface-elevated)] border-[var(--border-strong)] text-[var(--text-primary)] hover:bg-[var(--surface-hover)]'
              : 'bg-[var(--accent)] border-[var(--accent)] text-white hover:bg-[var(--accent-hover)]'
          }`}
        >
          {snapshot.paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
          {snapshot.paused ? 'Play' : 'Pause'}
        </button>
      </div>

      {/* Intensity & Generator Controls */}
      <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)]/65 p-3.5 flex flex-col gap-3">
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="personality-intensity-slider" className="font-medium text-[var(--text-primary)]">
              Personality Intensity
            </label>
            <span className="font-mono tabular-nums text-[var(--text-secondary)]">
              {snapshot.intensity}%
            </span>
          </div>
          <input
            id="personality-intensity-slider"
            type="range"
            min={0}
            max={100}
            step={1}
            value={snapshot.intensity}
            onChange={(e) => onIntensityChange(Number(e.target.value))}
            className="w-full accent-[var(--accent)] cursor-pointer"
          />
          <p className="text-[11px] text-[var(--text-muted)]">
            Scales autonomous idle amplitude without overriding active emotion states.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-[var(--border-subtle)]">
          <button
            type="button"
            onClick={onRandomize}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--surface-panel)] border border-[var(--border-strong)] text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--surface-hover)] transition-colors cursor-pointer"
          >
            <Shuffle className="w-3.5 h-3.5 text-[var(--accent)]" />
            Randomize Behavior
          </button>
          <button
            type="button"
            onClick={onTriggerRandomTick}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--surface-panel)] border border-[var(--border-subtle)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer"
          >
            <Zap className="w-3.5 h-3.5 text-[#e6b35a]" />
            Fire Tick
          </button>
          <button
            type="button"
            onClick={onResetDefault}
            className="ml-auto text-[11px] font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
          >
            Species Default
          </button>
        </div>
      </section>

      {/* Secondary Motion & Spring Physics */}
      <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)]/65 p-3.5 flex flex-col gap-3">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Spring Physics &amp; Follow-Through
            </h3>
            <p className="text-[11px] font-mono text-[var(--text-muted)] mt-0.5">
              {springProfile.label}
            </p>
            <p className="text-[11px] text-[var(--text-secondary)] mt-0.5 leading-snug">
              {springProfile.summary}
            </p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onJoltPhysics}
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)] hover:bg-[var(--surface-hover)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)] cursor-pointer transition-colors"
            >
              <Activity className="w-3.5 h-3.5 text-[var(--accent)]" />
              <span>Jolt</span>
            </button>
            <button
              type="button"
              onClick={() => onUpdateSpringConfig({ enabled: !springConfig.enabled })}
              aria-pressed={springConfig.enabled}
              className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                springConfig.enabled
                  ? 'border-[var(--accent)] bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)]'
                  : 'border-[var(--border-subtle)] bg-[var(--surface-panel)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {springConfig.enabled ? 'On' : 'Off'}
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="spring-strength-slider" className="font-medium text-[var(--text-primary)]">
                Spring Strength
              </label>
              <span className="font-mono tabular-nums text-[var(--text-secondary)]">
                {springConfig.enabled ? `${springConfig.strength}%` : 'Off'}
              </span>
            </div>
            <input
              id="spring-strength-slider"
              type="range"
              min={0}
              max={150}
              step={5}
              disabled={!springConfig.enabled}
              value={springConfig.strength}
              onChange={(e) => onUpdateSpringConfig({ strength: Number(e.target.value) })}
              className="w-full accent-[var(--accent)] cursor-pointer disabled:opacity-40"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between text-[11px]">
                <label htmlFor="spring-stiffness-slider" className="text-[var(--text-secondary)]">
                  Snap (Stiffness)
                </label>
                <span className="font-mono tabular-nums text-[var(--text-primary)]">
                  {springConfig.stiffness.toFixed(2)}×
                </span>
              </div>
              <input
                id="spring-stiffness-slider"
                type="range"
                min={0.5}
                max={1.8}
                step={0.05}
                disabled={!springConfig.enabled}
                value={springConfig.stiffness}
                onChange={(e) => onUpdateSpringConfig({ stiffness: Number(e.target.value) })}
                className="w-full accent-[var(--accent)] cursor-pointer disabled:opacity-40"
              />
            </div>

            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between text-[11px]">
                <label htmlFor="spring-damping-slider" className="text-[var(--text-secondary)]">
                  Damping
                </label>
                <span className="font-mono tabular-nums text-[var(--text-primary)]">
                  {springConfig.damping.toFixed(2)}×
                </span>
              </div>
              <input
                id="spring-damping-slider"
                type="range"
                min={0.5}
                max={1.8}
                step={0.05}
                disabled={!springConfig.enabled}
                value={springConfig.damping}
                onChange={(e) => onUpdateSpringConfig({ damping: Number(e.target.value) })}
                className="w-full accent-[var(--accent)] cursor-pointer disabled:opacity-40"
              />
            </div>
          </div>
        </div>

        {/* Live damped spring channel meters */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2 border-t border-[var(--border-subtle)]">
          {[
            { label: 'Ears', pct: earsPct },
            { label: 'Tail', pct: tailPct },
            { label: 'Squash', pct: squashPct },
            { label: 'Limbs', pct: limbsPct },
          ].map((m) => (
            <div key={m.label} className="flex flex-col gap-1 min-w-0">
              <div className="flex items-center justify-between text-[10px] gap-1">
                <span className="text-[var(--text-muted)]">{m.label}</span>
                <span className="font-mono tabular-nums text-[var(--text-secondary)]">{m.pct}%</span>
              </div>
              <div className="h-1.5 rounded-full bg-[var(--border-subtle)]/80 overflow-hidden">
                <div
                  className="h-full bg-[var(--accent)] transition-[width] duration-75"
                  style={{ width: `${Math.min(100, m.pct)}%` }}
                />
              </div>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between text-[10px] text-[var(--text-muted)]">
          <span>Lower damping increases overshoot &amp; jelly wobble.</span>
          <button
            type="button"
            onClick={onResetSpringConfig}
            className="font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            Reset
          </button>
        </div>
      </section>

      {/* Idle Animation Sequence */}
      <section className="flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            Idle Animation Sequence ({behaviorProfile.sequence.length})
          </h3>
          <span className="text-[11px] font-mono tabular-nums text-[var(--text-muted)]">
            {snapshot.paused ? 'Paused' : `Next in ${(snapshot.nextSequenceInMs / 1000).toFixed(1)}s`}
          </span>
        </div>
        <div className="flex flex-col gap-2">
          {behaviorProfile.sequence.map((action, idx) => {
            const active = activeMap.get(action.id);
            const isNext = !snapshot.paused && snapshot.cycleIndex % behaviorProfile.sequence.length === idx;
            return (
              <div
                key={action.id}
                className={`rounded-lg border px-3 py-2.5 transition-colors ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                    : isNext
                      ? 'border-[var(--border-strong)] bg-[var(--surface-elevated)]/85'
                      : 'border-[var(--border-subtle)] bg-[var(--surface-elevated)]/45'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-semibold text-[var(--text-primary)]">
                        {action.label}
                      </span>
                      <span className="text-[10px] font-mono uppercase tracking-wide text-[var(--text-muted)]">
                        {CHANNEL_LABELS[action.channel]}
                      </span>
                      {active && (
                        <span className="text-[10px] font-mono text-[#90b8fb]">
                          {active.repeatIndex}/{active.repeatTotal}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-[var(--text-muted)] mt-0.5 leading-snug">
                      {action.description}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onTriggerAction(action.id)}
                    aria-label={`Play ${action.label}`}
                    className="px-2 py-1 rounded-md border border-[var(--border-subtle)] bg-[var(--surface-panel)] text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors shrink-0 cursor-pointer"
                  >
                    Play
                  </button>
                </div>

                <div className="mt-2 flex items-center justify-between gap-3 text-[11px] font-mono tabular-nums text-[var(--text-secondary)]">
                  <span>Dur {(action.durationMs / 1000).toFixed(2)}s</span>
                  <span>Wait {formatMsRange(action.minIntervalMs, action.maxIntervalMs)}</span>
                  <span>×{action.repeatRange[0]}–{action.repeatRange[1]}</span>
                  <span>Amp {Math.round(action.intensity * (snapshot.intensity / 100) * 100)}%</span>
                </div>

                {active && (
                  <div className="mt-2 h-1 rounded-full bg-black/30 overflow-hidden">
                    <div
                      className="h-full bg-[var(--accent)] transition-[width] duration-75"
                      style={{ width: `${Math.round(active.progress * 100)}%` }}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Personality Ticks */}
      <section className="flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            <Sparkles className="w-3.5 h-3.5 text-[#e6b35a]" />
            Personality Ticks ({behaviorProfile.ticks.length})
          </h3>
          <span className="text-[11px] font-mono tabular-nums text-[var(--text-muted)]">
            {snapshot.paused ? 'Paused' : `Tick in ${(snapshot.nextTickInMs / 1000).toFixed(1)}s`}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {behaviorProfile.ticks.map((tick) => {
            const active = activeMap.get(tick.id);
            return (
              <div
                key={tick.id}
                className={`rounded-lg border px-3 py-2.5 flex flex-col justify-between gap-2 transition-colors ${
                  active
                    ? 'border-[#e6b35a] bg-[#e6b35a]/10'
                    : 'border-[var(--border-subtle)] bg-[var(--surface-elevated)]/45'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[var(--text-primary)]">
                      {tick.label}
                    </span>
                    <span className="text-[10px] font-mono tabular-nums text-[var(--text-muted)]">
                      {formatMsRange(tick.minIntervalMs, tick.maxIntervalMs)}
                    </span>
                  </div>
                  <p className="text-[11px] text-[var(--text-muted)] mt-0.5 leading-snug">
                    {tick.description}
                  </p>
                </div>
                <div className="flex items-center justify-between text-[11px] font-mono tabular-nums">
                  <span className="text-[var(--text-secondary)]">
                    Amp {Math.round(tick.intensity * (snapshot.intensity / 100) * 100)}%
                  </span>
                  <button
                    type="button"
                    onClick={() => onTriggerAction(tick.id)}
                    aria-label={`Trigger ${tick.label}`}
                    className="px-2 py-0.5 rounded border border-[var(--border-subtle)] bg-[var(--surface-panel)] text-[11px] font-sans font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer"
                  >
                    Trigger
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Recent Autonomous Events */}
      <section className="flex flex-col gap-2">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
          Recent Activity
        </h3>
        {snapshot.recentEvents.length === 0 ? (
          <p className="text-xs text-[var(--text-muted)]">
            Waiting for autonomous loop events…
          </p>
        ) : (
          <ul className="divide-y divide-[var(--border-subtle)] rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-elevated)]/35 overflow-hidden">
            {snapshot.recentEvents.slice(0, 5).map((ev) => (
              <li
                key={ev.id}
                className="flex items-center justify-between gap-2 px-3 py-1.5 text-[11px] font-mono tabular-nums"
              >
                <span className="truncate text-[var(--text-primary)]">
                  {ev.isTick ? '★ ' : ''}
                  {ev.label}
                </span>
                <span className="text-[var(--text-muted)] shrink-0">
                  {CHANNEL_LABELS[ev.channel]} · ×{ev.repeats}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
