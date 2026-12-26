import { RotateCcw, Shuffle, Square } from 'lucide-react';
import {
  INTERPOLATION_EASING_OPTIONS,
  INTERPOLATION_MAX_MS,
  INTERPOLATION_MIN_MS,
  sampleEasingCurve,
} from '../engine/emotionInterpolator';
import type {
  EmotionInterpolationSnapshot,
  InterpolationEasing,
} from '../engine/types';

interface EmotionInterpolationBarProps {
  speciesName: string;
  speciesDefaultDurationMs: number;
  speciesDefaultEasing: InterpolationEasing;
  durationMs: number;
  easing: InterpolationEasing;
  snapshot: EmotionInterpolationSnapshot;
  isTestingSequence: boolean;
  onDurationChange: (ms: number) => void;
  onEasingChange: (easing: InterpolationEasing) => void;
  onResetToSpeciesDefault: () => void;
  onToggleTestSequence: () => void;
}

export function EmotionInterpolationBar({
  speciesName,
  speciesDefaultDurationMs,
  speciesDefaultEasing,
  durationMs,
  easing,
  snapshot,
  isTestingSequence,
  onDurationChange,
  onEasingChange,
  onResetToSpeciesDefault,
  onToggleTestSequence,
}: EmotionInterpolationBarProps) {
  const curveSamples = sampleEasingCurve(easing, 24);
  const w = 68;
  const h = 32;
  const padX = 5;
  const padY = 8;
  const plotW = w - padX * 2;
  const plotH = h - padY * 2;

  const toSvg = (pt: { x: number; y: number }) => {
    const clampedY = Math.max(-0.18, Math.min(1.38, pt.y));
    return {
      x: padX + pt.x * plotW,
      y: h - padY - clampedY * plotH,
    };
  };

  const polylinePoints = curveSamples
    .map((pt) => {
      const p = toSvg(pt);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    })
    .join(' ');

  const dot = toSvg({
    x: Math.max(0, Math.min(1, snapshot.rawProgress)),
    y: snapshot.easedProgress,
  });

  const matchesSpeciesDefault =
    durationMs === speciesDefaultDurationMs && easing === speciesDefaultEasing;

  const progressPct = Math.round(Math.max(0, Math.min(1, snapshot.rawProgress)) * 100);
  const easingMeta = INTERPOLATION_EASING_OPTIONS.find((o) => o.id === easing);

  return (
    <div
      className="border-t border-[var(--border-subtle)] pt-3 mt-1 flex flex-col gap-2.5"
      aria-label="Emotion interpolation rig controls"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-[11px] font-semibold text-[var(--text-primary)] whitespace-nowrap">
            Emotion Interpolation
          </span>
          <span className="text-[10px] font-mono tabular-nums text-[var(--text-muted)] truncate">
            {snapshot.fromEmotion} → {snapshot.targetEmotion}
            {snapshot.isTransitioning ? ` · ${progressPct}%` : ''}
            {snapshot.interruptedCount > 0 ? ` · ${snapshot.interruptedCount} interrupted` : ''}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {!matchesSpeciesDefault && (
            <button
              type="button"
              onClick={onResetToSpeciesDefault}
              title={`Reset to ${speciesName} default (${speciesDefaultDurationMs}ms, ${speciesDefaultEasing})`}
              className="inline-flex items-center gap-1 text-[10px] font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              {speciesName} default
            </button>
          )}
          <button
            type="button"
            onClick={onToggleTestSequence}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isTestingSequence
                ? 'bg-[#c94a4a] border-[#c94a4a] text-white'
                : 'bg-[var(--accent-soft)] border-[var(--accent)]/50 text-[#b8d2fd] hover:bg-[var(--accent)] hover:text-white'
            }`}
          >
            {isTestingSequence ? (
              <>
                <Square className="w-3 h-3" />
                Stop Test
              </>
            ) : (
              <>
                <Shuffle className="w-3 h-3" />
                Test Transition
              </>
            )}
          </button>
        </div>
      </div>

      {/* Controls Grid: Transition Speed Slider + Easing Dropdown + Curve Preview */}
      <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_auto] gap-3 items-center">
        <div className="min-w-0">
          <div className="flex items-center justify-between text-[11px] mb-1">
            <label htmlFor="interp-speed" className="text-[var(--text-secondary)]">
              Transition Speed
            </label>
            <span className="font-mono tabular-nums text-[var(--text-primary)]">
              {durationMs}ms
            </span>
          </div>
          <input
            id="interp-speed"
            type="range"
            min={INTERPOLATION_MIN_MS}
            max={INTERPOLATION_MAX_MS}
            step={20}
            value={durationMs}
            onChange={(e) => onDurationChange(Number(e.target.value))}
            className="studio-slider"
          />
        </div>

        <div className="min-w-0">
          <label
            htmlFor="interp-easing"
            className="block text-[11px] text-[var(--text-secondary)] mb-1"
          >
            Easing Type
          </label>
          <select
            id="interp-easing"
            value={easing}
            onChange={(e) => onEasingChange(e.target.value as InterpolationEasing)}
            className="w-full sm:w-[168px] rounded-md border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-2.5 py-1 text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
          >
            {INTERPOLATION_EASING_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div
          className="hidden sm:flex flex-col items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--surface-canvas)] px-2 py-1"
          title={easingMeta?.description}
        >
          <svg
            width={w}
            height={h}
            viewBox={`0 0 ${w} ${h}`}
            aria-hidden="true"
            className="overflow-visible"
          >
            <line
              x1={padX}
              y1={h - padY}
              x2={w - padX}
              y2={padY}
              stroke="#2c3342"
              strokeWidth="1"
              strokeDasharray="2 2"
            />
            <polyline
              points={polylinePoints}
              fill="none"
              stroke="var(--accent)"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx={dot.x} cy={dot.y} r="3" fill="#ffffff" stroke="var(--accent)" strokeWidth="1.5" />
          </svg>
        </div>
      </div>

      {/* Live Progress Track & Compact Rig Deltas */}
      <div className="flex items-center gap-3">
        <div className="flex-1 h-1.5 rounded-full bg-[var(--surface-canvas)] overflow-hidden">
          <div
            className="h-full bg-[var(--accent)]"
            style={{ width: `${progressPct}%` }}
          />
        </div>
        <div className="flex items-center gap-2 font-mono tabular-nums text-[10px] text-[var(--text-muted)] shrink-0">
          <span>eye {Math.round(snapshot.current.eyeOpen * 100)}%</span>
          <span>pupil {snapshot.current.pupilScale.toFixed(2)}×</span>
          <span>brow {snapshot.current.browLRot >= 0 ? '+' : ''}{snapshot.current.browLRot.toFixed(0)}°</span>
          <span className="hidden sm:inline">
            mouth {snapshot.current.smile >= 0 ? '+' : ''}{snapshot.current.smile.toFixed(2)}
          </span>
        </div>
      </div>
    </div>
  );
}
