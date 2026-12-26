import { useState } from 'react';
import { Send } from 'lucide-react';
import {
  CORE_EMOTION_META,
  CORE_EMOTIONS,
  getEmotionRigAdjustment,
} from '../engine/emotionStateMachine';
import type {
  CoreEmotionState,
  EmotionInterpolationSnapshot,
  EmotionMachineState,
} from '../engine/types';

interface EmotionStateMachineViewProps {
  machine: EmotionMachineState;
  interpolationSnapshot?: EmotionInterpolationSnapshot;
  onChatSubmit: (message: string) => void;
  onSelectState: (state: CoreEmotionState) => void;
  onToggleAutoDecay: (enabled: boolean) => void;
}

const SAMPLE_MESSAGES: Array<{ label: string; text: string }> = [
  { label: 'Happy', text: 'I am so happy and excited, this turned out awesome!' },
  { label: 'Sad', text: 'I feel really sad and disappointed that it failed today.' },
  { label: 'Angry', text: 'This is completely unacceptable and infuriating!' },
  { label: 'Surprised', text: 'Whoa, wait what?! That was totally unexpected!' },
  { label: 'Neutral', text: 'Okay, let us continue reviewing the parameters.' },
];

const NODE_POSITIONS: Record<CoreEmotionState, { x: number; y: number }> = {
  neutral: { x: 200, y: 100 },
  happy: { x: 76, y: 42 },
  surprised: { x: 324, y: 42 },
  sad: { x: 76, y: 158 },
  angry: { x: 324, y: 158 },
};

const EDGE_PAIRS: Array<[CoreEmotionState, CoreEmotionState]> = [
  ['neutral', 'happy'],
  ['neutral', 'sad'],
  ['neutral', 'angry'],
  ['neutral', 'surprised'],
  ['happy', 'surprised'],
  ['sad', 'angry'],
  ['happy', 'sad'],
  ['surprised', 'angry'],
];

export function EmotionStateMachineView({
  machine,
  interpolationSnapshot,
  onChatSubmit,
  onSelectState,
  onToggleAutoDecay,
}: EmotionStateMachineViewProps) {
  const [chatText, setChatText] = useState('');
  const meta = CORE_EMOTION_META[machine.current];
  const rigAdj = getEmotionRigAdjustment(machine.current, machine.intensity);
  const livePose = interpolationSnapshot?.current;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatText.trim()) return;
    onChatSubmit(chatText.trim());
    setChatText('');
  };

  return (
    <div className="border-b border-[var(--border-subtle)] pb-5 flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-xs font-semibold text-[var(--text-primary)]">
            Emotion State Machine
          </h2>
          <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
            Active: <span className="text-[var(--text-primary)] font-medium">{meta.label}</span>
            <span aria-hidden="true"> · </span>
            <span className="font-mono tabular-nums">
              valence {machine.valence >= 0 ? '+' : ''}
              {machine.valence.toFixed(2)}
            </span>
            <span aria-hidden="true"> · </span>
            <span className="font-mono tabular-nums">
              arousal {machine.arousal.toFixed(2)}
            </span>
          </p>
        </div>

        <label className="inline-flex items-center gap-1.5 text-[11px] text-[var(--text-secondary)] cursor-pointer whitespace-nowrap shrink-0">
          <input
            type="checkbox"
            checked={machine.autoDecay}
            onChange={(e) => onToggleAutoDecay(e.target.checked)}
            className="accent-[var(--accent)]"
          />
          Auto-decay
        </label>
      </div>

      {/* Incoming Chat Sentiment Input */}
      <form onSubmit={handleSubmit} className="flex flex-col gap-2">
        <div className="flex gap-2">
          <input
            type="text"
            aria-label="Incoming chat message for sentiment analysis"
            value={chatText}
            onChange={(e) => setChatText(e.target.value)}
            placeholder="Send incoming chat text to drive emotion & gesture..."
            className="flex-1 min-w-0 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-3 py-1.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)]"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] px-3 py-1.5 text-xs font-medium text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            Analyze
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Sample sentiment messages">
          <span className="text-[11px] text-[var(--text-muted)] mr-1">Try:</span>
          {SAMPLE_MESSAGES.map((sample) => (
            <button
              key={sample.label}
              type="button"
              onClick={() => onChatSubmit(sample.text)}
              className="px-2 py-1 rounded-md border border-[var(--border-subtle)] bg-[var(--surface-elevated)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] text-[11px] font-medium text-[var(--text-secondary)] transition-colors cursor-pointer"
            >
              {sample.label}
            </button>
          ))}
        </div>
      </form>

      {machine.lastAnalysis && (
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-3 py-2 text-[11px]">
          <p className="text-[var(--text-primary)]">{machine.lastAnalysis.summary}</p>
          <div className="grid grid-cols-5 gap-2 mt-2 font-mono tabular-nums text-[10px]">
            {CORE_EMOTIONS.map((em) => {
              const score = machine.lastAnalysis?.scores[em] ?? 0;
              const isWinner = machine.lastAnalysis?.emotion === em;
              return (
                <div key={em} className="flex flex-col gap-0.5">
                  <span
                    className={`capitalize font-sans ${
                      isWinner ? 'text-[var(--text-primary)] font-semibold' : 'text-[var(--text-muted)]'
                    }`}
                  >
                    {em}
                  </span>
                  <div className="h-1 rounded-full bg-[var(--surface-canvas)] overflow-hidden">
                    <div
                      className="h-full"
                      style={{
                        width: `${Math.min(100, Math.round((score / 3.5) * 100))}%`,
                        backgroundColor: CORE_EMOTION_META[em].color,
                      }}
                    />
                  </div>
                  <span className="text-[var(--text-muted)]">{score.toFixed(1)}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Visual 5-State FSM Graph */}
      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-canvas)] p-2">
        <svg
          viewBox="0 0 400 200"
          className="w-full h-[180px] select-none"
          role="img"
          aria-label={`Emotion state machine diagram currently in ${machine.current} state`}
        >
          {/* Transition Edges */}
          {EDGE_PAIRS.map(([a, b]) => {
            const p1 = NODE_POSITIONS[a];
            const p2 = NODE_POSITIONS[b];
            const isRecentEdge =
              (machine.previous === a && machine.current === b) ||
              (machine.previous === b && machine.current === a);
            return (
              <line
                key={`${a}-${b}`}
                x1={p1.x}
                y1={p1.y}
                x2={p2.x}
                y2={p2.y}
                stroke={isRecentEdge ? CORE_EMOTION_META[machine.current].color : '#2c3342'}
                strokeWidth={isRecentEdge ? 2.4 : 1.2}
                strokeDasharray={isRecentEdge ? undefined : '3 3'}
                opacity={isRecentEdge ? 0.95 : 0.7}
              />
            );
          })}

          {/* Dynamic edge if last transition wasn't in EDGE_PAIRS */}
          {machine.previous !== machine.current &&
            !EDGE_PAIRS.some(
              ([a, b]) =>
                (a === machine.previous && b === machine.current) ||
                (b === machine.previous && a === machine.current)
            ) && (
              <line
                x1={NODE_POSITIONS[machine.previous].x}
                y1={NODE_POSITIONS[machine.previous].y}
                x2={NODE_POSITIONS[machine.current].x}
                y2={NODE_POSITIONS[machine.current].y}
                stroke={CORE_EMOTION_META[machine.current].color}
                strokeWidth="2.4"
                opacity="0.95"
              />
            )}

          {/* State Nodes */}
          {CORE_EMOTIONS.map((em) => {
            const pos = NODE_POSITIONS[em];
            const emMeta = CORE_EMOTION_META[em];
            const active = machine.current === em;
            return (
              <g
                key={em}
                transform={`translate(${pos.x}, ${pos.y})`}
                className="cursor-pointer"
                onClick={() => onSelectState(em)}
                role="button"
                tabIndex={0}
                aria-label={`Transition emotion state to ${emMeta.label}`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectState(em);
                  }
                }}
              >
                <rect
                  x="-46"
                  y="-20"
                  width="92"
                  height="40"
                  rx="10"
                  fill={active ? emMeta.color : '#171b22'}
                  fillOpacity={active ? 0.22 : 1}
                  stroke={active ? emMeta.color : '#323a49'}
                  strokeWidth={active ? 2.2 : 1.2}
                />
                <text
                  x="0"
                  y="-1"
                  textAnchor="middle"
                  fill={active ? '#f5f7fb' : '#c0c8d6'}
                  fontSize="12"
                  fontWeight={active ? 700 : 500}
                >
                  {emMeta.label}
                </text>
                <text
                  x="0"
                  y="12"
                  textAnchor="middle"
                  fill="#8c96a9"
                  fontSize="9.5"
                  fontFamily="ui-monospace, Menlo, monospace"
                >
                  {emMeta.defaultGesture}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Live Facial Rig Adjustments (reflects active EmotionInterpolator frame) */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 text-[11px] font-mono tabular-nums">
        {[
          {
            label: 'Brow Tilt',
            val: `${(livePose ? livePose.browLRot : rigAdj.browAngleDeg) >= 0 ? '+' : ''}${(livePose ? livePose.browLRot : rigAdj.browAngleDeg).toFixed(1)}°`,
          },
          {
            label: 'Pupil',
            val: `${(livePose ? livePose.pupilScale : rigAdj.pupilScale).toFixed(2)}×`,
          },
          {
            label: 'Eye Open',
            val: `${Math.round((livePose ? livePose.eyeOpen : rigAdj.eyeOpenScale) * 100)}%`,
          },
          {
            label: 'Mouth',
            val: `${(livePose ? livePose.smile : rigAdj.mouthCurve) >= 0 ? '+' : ''}${(livePose ? livePose.smile : rigAdj.mouthCurve).toFixed(2)}`,
          },
          {
            label: 'Head Tilt',
            val: `${(livePose ? livePose.headTilt : rigAdj.headTiltDeg) >= 0 ? '+' : ''}${(livePose ? livePose.headTilt : rigAdj.headTiltDeg).toFixed(1)}°`,
          },
          {
            label: 'Throat',
            val: `${Math.round((livePose ? livePose.throatPulse : 0.15) * 100)}%`,
          },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-md border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-2 py-1.5"
          >
            <div className="font-sans text-[10px] text-[var(--text-muted)]">{item.label}</div>
            <div className="text-[var(--text-primary)] font-medium mt-0.5">{item.val}</div>
          </div>
        ))}
      </div>

      {/* Transition Log */}
      {machine.history.length > 0 && (
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-elevated)] overflow-hidden">
          <div className="flex items-center justify-between px-3 py-1.5 text-[10px] font-medium text-[var(--text-muted)] border-b border-[var(--border-subtle)]">
            <span>Recent State Transitions</span>
            <span>{machine.activeCurve}</span>
          </div>
          <div className="divide-y divide-[var(--border-subtle)] max-h-[140px] overflow-y-auto studio-scroll">
            {machine.history.slice(0, 6).map((entry) => (
              <div
                key={entry.id}
                className="flex items-center justify-between gap-2 px-3 py-1.5 text-[11px]"
              >
                <div className="min-w-0 truncate">
                  <span className="font-mono text-[var(--text-primary)]">
                    {entry.from} → {entry.to}
                  </span>
                  <span aria-hidden="true" className="text-[var(--text-muted)]"> · </span>
                  <span className="text-[var(--text-secondary)]">{entry.inputPreview}</span>
                </div>
                <div className="font-mono tabular-nums text-[10px] text-[var(--text-muted)] whitespace-nowrap shrink-0">
                  {entry.gesture !== 'none' ? entry.gesture : entry.source}
                  <span aria-hidden="true"> · </span>
                  {entry.transitionMs}ms
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
