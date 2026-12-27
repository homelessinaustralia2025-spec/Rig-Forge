import { useState } from 'react';
import { Play, Plus, Trash2 } from 'lucide-react';
import { evaluatePersonalityTrigger } from '../engine/speechSync';
import { EmotionStateMachineView } from './EmotionStateMachineView';
import { MoodAffinityPanel } from './MoodAffinityPanel';
import type { AffinityEventType } from '../engine/affinityEngine';
import type {
  AffinityState,
  AvatarProfile,
  CoreEmotionState,
  EmotionId,
  EmotionInterpolationSnapshot,
  EmotionMachineState,
  GestureId,
  PersonalityTraits,
  ReactionRule,
  SpeciesDefinition,
  TransitionCurve,
  TriggerType,
} from '../engine/types';

interface PersonalityPanelProps {
  profile: AvatarProfile;
  species: SpeciesDefinition;
  affinity: AffinityState;
  emotionMachine: EmotionMachineState;
  interpolationSnapshot?: EmotionInterpolationSnapshot;
  onChangeAffinity: (next: AffinityState) => void;
  onApplyAffinityEvent: (event: AffinityEventType, note?: string) => void;
  onResetAffinity: () => void;
  onChatSentiment: (message: string) => void;
  onSelectFsmState: (state: CoreEmotionState) => void;
  onToggleAutoDecay: (enabled: boolean) => void;
  onUpdateProfile: (next: AvatarProfile) => void;
  onTriggerReaction: (rule: ReactionRule) => void;
  onTriggerGesture: (gesture: GestureId) => void;
}

const TRAIT_FIELDS: Array<{ key: keyof PersonalityTraits; label: string; hint: string }> = [
  { key: 'warmth', label: 'Warmth', hint: 'Friendly tone & smile bias' },
  { key: 'curiosity', label: 'Curiosity', hint: 'Inquisitive tilt & brow lift' },
  { key: 'composure', label: 'Composure', hint: 'Steadier posture & slower cadence' },
  { key: 'energy', label: 'Energy', hint: 'Idle bounce & expressive amplitude' },
  { key: 'empathy', label: 'Empathy', hint: 'Gentle lean-in on concern cues' },
];

export function PersonalityPanel({
  profile,
  species,
  affinity,
  emotionMachine,
  interpolationSnapshot,
  onChangeAffinity,
  onApplyAffinityEvent,
  onResetAffinity,
  onChatSentiment,
  onSelectFsmState,
  onToggleAutoDecay,
  onUpdateProfile,
  onTriggerReaction,
  onTriggerGesture,
}: PersonalityPanelProps) {
  const [simInput, setSimInput] = useState('Hey! How are you feeling about this rig?');
  const [lastMatch, setLastMatch] = useState<string>('');

  const handleSimulate = (e: React.FormEvent) => {
    e.preventDefault();
    const matched = evaluatePersonalityTrigger(profile, simInput);
    if (matched) {
      setLastMatch(`Matched "${matched.label}" -> ${matched.emotion} + ${matched.gesture} (${matched.delayMs}ms delay)`);
      setTimeout(() => {
        onTriggerReaction(matched);
      }, Math.min(matched.delayMs, 600));
    } else {
      setLastMatch('No reaction rule matched. Default emotion retained.');
    }
  };

  const addRule = () => {
    const rule: ReactionRule = {
      id: `r-${Date.now()}`,
      label: 'Custom trigger',
      triggerType: 'keyword',
      pattern: 'excited|ready|build',
      emotion: 'happy',
      intensity: 0.85,
      delayMs: 100,
      gesture: 'emphasize',
      responseLine: 'Let us get straight into it.',
      toneNote: 'Confident conversational pace',
    };
    onUpdateProfile({
      ...profile,
      personality: {
        ...profile.personality,
        reactions: [...profile.personality.reactions, rule],
      },
    });
  };

  const updateRule = (id: string, patch: Partial<ReactionRule>) => {
    onUpdateProfile({
      ...profile,
      personality: {
        ...profile.personality,
        reactions: profile.personality.reactions.map((r) => (r.id === id ? { ...r, ...patch } : r)),
      },
    });
  };

  const deleteRule = (id: string) => {
    onUpdateProfile({
      ...profile,
      personality: {
        ...profile.personality,
        reactions: profile.personality.reactions.filter((r) => r.id !== id),
      },
    });
  };

  return (
    <div className="flex flex-col gap-5 animate-panel-in">
      <MoodAffinityPanel
        profileName={profile.name}
        species={species}
        affinity={affinity}
        onChangeAffinity={onChangeAffinity}
        onApplyAffinityEvent={onApplyAffinityEvent}
        onResetAffinity={onResetAffinity}
      />

      <EmotionStateMachineView
        machine={emotionMachine}
        interpolationSnapshot={interpolationSnapshot}
        onChatSubmit={onChatSentiment}
        onSelectState={onSelectFsmState}
        onToggleAutoDecay={onToggleAutoDecay}
      />

      {/* Live Event Simulator */}
      <form onSubmit={handleSimulate} className="border-b border-[var(--border-subtle)] pb-5">
        <h2 className="text-xs font-semibold text-[var(--text-primary)] mb-2">
          Personality Trigger Simulator
        </h2>
        <div className="flex gap-2">
          <input
            type="text"
            aria-label="Test user message"
            value={simInput}
            onChange={(e) => setSimInput(e.target.value)}
            placeholder="Type a message or event to test reaction rules..."
            className="flex-1 min-w-0 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-3 py-1.5 text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] px-3 py-1.5 text-xs font-medium text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" />
            Evaluate
          </button>
        </div>
        {lastMatch && (
          <p className="mt-2 text-[11px] font-mono text-[var(--text-secondary)]">
            {lastMatch}
          </p>
        )}
      </form>

      {/* Personality Trait Matrix */}
      <div className="border-b border-[var(--border-subtle)] pb-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xs font-semibold text-[var(--text-primary)]">
            Trait Weights & Baseline
          </h2>
          <select
            aria-label="Default baseline emotion"
            value={profile.personality.defaultEmotion}
            onChange={(e) =>
              onUpdateProfile({
                ...profile,
                personality: {
                  ...profile.personality,
                  defaultEmotion: e.target.value as EmotionId,
                },
              })
            }
            className="rounded-md border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-2 py-1 text-[11px] text-[var(--text-primary)]"
          >
            <option value="neutral">Baseline: Neutral</option>
            <option value="happy">Baseline: Happy</option>
            <option value="sad">Baseline: Sad</option>
            <option value="angry">Baseline: Angry</option>
            <option value="surprised">Baseline: Surprised</option>
            <option value="curious">Baseline: Curious</option>
            <option value="focused">Baseline: Focused</option>
            <option value="empathetic">Baseline: Empathetic</option>
          </select>
        </div>

        <div className="flex flex-col gap-3">
          {TRAIT_FIELDS.map((t) => (
            <div key={t.key}>
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="text-[var(--text-primary)] font-medium">
                  {t.label}{' '}
                  <span className="text-[11px] font-normal text-[var(--text-muted)]">· {t.hint}</span>
                </span>
                <span className="font-mono tabular-nums text-[11px] text-[var(--text-secondary)]">
                  {profile.personality.traits[t.key]}
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                step="1"
                aria-label={`${t.label} trait weight`}
                value={profile.personality.traits[t.key]}
                onChange={(e) =>
                  onUpdateProfile({
                    ...profile,
                    personality: {
                      ...profile.personality,
                      traits: {
                        ...profile.personality.traits,
                        [t.key]: parseInt(e.target.value, 10),
                      },
                    },
                  })
                }
                className="studio-slider"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Reaction Matrix Rules */}
      <div className="border-b border-[var(--border-subtle)] pb-5">
        <div className="flex items-center justify-between gap-2 mb-3">
          <h2 className="text-xs font-semibold text-[var(--text-primary)]">
            Reaction Matrix ({profile.personality.reactions.length})
          </h2>
          <button
            type="button"
            onClick={addRule}
            className="inline-flex items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--surface-elevated)] hover:bg-[var(--surface-hover)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)] cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Rule
          </button>
        </div>

        <div className="flex flex-col gap-2.5">
          {profile.personality.reactions.map((rule) => (
            <div
              key={rule.id}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-elevated)] p-3 flex flex-col gap-2"
            >
              <div className="flex items-center justify-between gap-2">
                <input
                  type="text"
                  value={rule.label}
                  aria-label="Rule label"
                  onChange={(e) => updateRule(rule.id, { label: e.target.value })}
                  className="flex-1 min-w-0 bg-transparent text-xs font-semibold text-[var(--text-primary)] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => onTriggerReaction(rule)}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[var(--accent-soft)] text-[#90b8fb] hover:bg-[var(--accent)] hover:text-white text-[11px] font-medium transition-colors cursor-pointer"
                >
                  <Play className="w-3 h-3" />
                  Test
                </button>
                <button
                  type="button"
                  aria-label={`Remove rule ${rule.label}`}
                  onClick={() => deleteRule(rule.id)}
                  className="p-1 text-[var(--text-muted)] hover:text-[#ef7373] transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <select
                  aria-label="Trigger type"
                  value={rule.triggerType}
                  onChange={(e) => updateRule(rule.id, { triggerType: e.target.value as TriggerType })}
                  className="rounded border border-[var(--border-subtle)] bg-[var(--surface-canvas)] px-2 py-1 text-[11px] text-[var(--text-primary)]"
                >
                  <option value="greeting">Greeting</option>
                  <option value="question">Question</option>
                  <option value="praise">Praise</option>
                  <option value="keyword">Keyword</option>
                  <option value="sentiment">Sentiment</option>
                  <option value="silence">Silence</option>
                </select>
                <input
                  type="text"
                  value={rule.pattern}
                  aria-label="Trigger pattern"
                  onChange={(e) => updateRule(rule.id, { pattern: e.target.value })}
                  placeholder="regex or word"
                  className="rounded border border-[var(--border-subtle)] bg-[var(--surface-canvas)] px-2 py-1 text-[11px] font-mono text-[var(--text-secondary)]"
                />
                <select
                  aria-label="Target emotion"
                  value={rule.emotion}
                  onChange={(e) => updateRule(rule.id, { emotion: e.target.value as EmotionId })}
                  className="rounded border border-[var(--border-subtle)] bg-[var(--surface-canvas)] px-2 py-1 text-[11px] text-[var(--text-primary)]"
                >
                  <option value="neutral">Neutral</option>
                  <option value="happy">Happy</option>
                  <option value="sad">Sad</option>
                  <option value="angry">Angry</option>
                  <option value="surprised">Surprised</option>
                  <option value="curious">Curious</option>
                  <option value="focused">Focused</option>
                  <option value="empathetic">Empathetic</option>
                </select>
                <select
                  aria-label="Target gesture"
                  value={rule.gesture}
                  onChange={(e) => updateRule(rule.id, { gesture: e.target.value as GestureId })}
                  className="rounded border border-[var(--border-subtle)] bg-[var(--surface-canvas)] px-2 py-1 text-[11px] text-[var(--text-primary)]"
                >
                  <option value="none">No Gesture</option>
                  <option value="wave">Wave</option>
                  <option value="bounce">Bounce</option>
                  <option value="droop">Sad Sigh</option>
                  <option value="bristle">Tense Shake</option>
                  <option value="recoil">Startled Recoil</option>
                  <option value="nod">Nod</option>
                  <option value="tilt">Tilt</option>
                  <option value="shrug">Shrug</option>
                  <option value="leanIn">Lean In</option>
                  <option value="emphasize">Emphasize</option>
                  <option value="lookAway">Glance</option>
                </select>
              </div>
              <input
                type="text"
                value={rule.responseLine}
                aria-label="Sample response line"
                onChange={(e) => updateRule(rule.id, { responseLine: e.target.value })}
                className="w-full rounded border border-[var(--border-subtle)] bg-[var(--surface-canvas)] px-2 py-1 text-[11px] text-[var(--text-secondary)]"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Movement Signature */}
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <h2 className="text-xs font-semibold text-[var(--text-primary)]">
            Movement Signature & Rigging
          </h2>
          <select
            aria-label="Transition easing curve"
            value={profile.movement.transitionCurve}
            onChange={(e) =>
              onUpdateProfile({
                ...profile,
                movement: {
                  ...profile.movement,
                  transitionCurve: e.target.value as TransitionCurve,
                },
              })
            }
            className="rounded-md border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-2 py-1 text-[11px] text-[var(--text-primary)]"
          >
            <option value="spring">Curve: Spring</option>
            <option value="easeOutCubic">Curve: Ease Out Cubic</option>
            <option value="easeInOutSine">Curve: Ease In-Out Sine</option>
            <option value="snappy">Curve: Snappy</option>
          </select>
        </div>

        <div className="grid grid-cols-2 gap-x-5 gap-y-3 mb-4">
          {[
            { key: 'idleSpeed' as const, label: 'Idle Speed', min: 0.4, max: 2, step: 0.05 },
            { key: 'breathDepth' as const, label: 'Breath Depth', min: 0.2, max: 1.6, step: 0.05 },
            { key: 'headSway' as const, label: 'Head Sway', min: 0, max: 1.6, step: 0.05 },
            { key: 'blinkIntervalMs' as const, label: 'Blink Interval (ms)', min: 1800, max: 6500, step: 100 },
          ].map((sl) => (
            <div key={sl.key}>
              <div className="flex items-center justify-between text-[11px] mb-1">
                <span className="text-[var(--text-secondary)]">{sl.label}</span>
                <span className="font-mono tabular-nums text-[var(--text-muted)]">
                  {sl.key === 'blinkIntervalMs'
                    ? profile.movement[sl.key]
                    : profile.movement[sl.key].toFixed(2)}
                </span>
              </div>
              <input
                type="range"
                min={sl.min}
                max={sl.max}
                step={sl.step}
                value={profile.movement[sl.key]}
                onChange={(e) =>
                  onUpdateProfile({
                    ...profile,
                    movement: {
                      ...profile.movement,
                      [sl.key]: parseFloat(e.target.value),
                    },
                  })
                }
                className="studio-slider"
              />
            </div>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-2">
          {profile.movement.gestures.map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => onTriggerGesture(g.id)}
              className="text-left rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-elevated)] hover:border-[var(--accent)] px-3 py-2 transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2 text-xs font-medium text-[var(--text-primary)]">
                <span>{g.name}</span>
                <span className="font-mono tabular-nums text-[10px] text-[var(--text-muted)]">
                  {g.durationMs}ms
                </span>
              </div>
              <p className="text-[11px] text-[var(--text-muted)] mt-0.5 line-clamp-1">
                {g.description}
              </p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
