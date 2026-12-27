import { Mic, MicOff, Play, Square } from 'lucide-react';
import { DirectorPanel } from './DirectorPanel';
import { VISEME_SHAPES } from '../engine/rigEngine';
import { buildSpeechPlan } from '../engine/speechSync';
import type {
  AvatarProfile,
  DirectorCue,
  DirectorScene,
  DirectorSnapshot,
  EmotionId,
  RigFrameState,
  VisemeId,
} from '../engine/types';

interface SpeechPanelProps {
  profile: AvatarProfile;
  script: string;
  isSpeaking: boolean;
  activeSentenceIndex: number | null;
  micActive: boolean;
  micError: string;
  audioAmplitude: number;
  frame: RigFrameState;
  previewViseme: VisemeId | null;
  onChangeScript: (val: string) => void;
  onPlaySpeech: () => void;
  onStopSpeech: () => void;
  onToggleMic: () => void;
  onPreviewViseme: (viseme: VisemeId | null) => void;
  onUpdateProfile: (next: AvatarProfile) => void;
  directorScene: DirectorScene;
  directorSnapshot: DirectorSnapshot;
  onUpdateDirectorScene: (next: DirectorScene) => void;
  onPlayDirectorScene: (startIndex?: number) => void;
  onStopDirectorScene: () => void;
  onPreviewDirectorCue: (cue: DirectorCue, index: number) => void;
}

const VISEME_LIST: VisemeId[] = ['rest', 'A', 'E', 'I', 'O', 'U', 'FV', 'MBP'];
const EMOTION_KEYS: EmotionId[] = [
  'neutral',
  'happy',
  'sad',
  'angry',
  'surprised',
  'curious',
  'focused',
  'empathetic',
];

export function SpeechPanel({
  profile,
  script,
  isSpeaking,
  activeSentenceIndex,
  micActive,
  micError,
  audioAmplitude,
  frame,
  previewViseme,
  onChangeScript,
  onPlaySpeech,
  onStopSpeech,
  onToggleMic,
  onPreviewViseme,
  onUpdateProfile,
  directorScene,
  directorSnapshot,
  onUpdateDirectorScene,
  onPlayDirectorScene,
  onStopDirectorScene,
  onPreviewDirectorCue,
}: SpeechPanelProps) {
  const plan = buildSpeechPlan(script, profile.voice.rate);

  return (
    <div className="flex flex-col gap-5 animate-panel-in">
      <DirectorPanel
        scene={directorScene}
        snapshot={directorSnapshot}
        onUpdateScene={onUpdateDirectorScene}
        onPlayScene={onPlayDirectorScene}
        onStopScene={onStopDirectorScene}
        onPreviewCue={onPreviewDirectorCue}
      />

      {/* Script Playback */}
      <div className="border-b border-[var(--border-subtle)] pb-5">
        <div className="flex items-center justify-between gap-2 mb-2">
          <h2 className="text-xs font-semibold text-[var(--text-primary)]">
            Speech-Driven Visual Sync
          </h2>
          <span className="font-mono tabular-nums text-[11px] text-[var(--text-muted)]">
            {(plan.totalDurationMs / 1000).toFixed(1)}s est.
          </span>
        </div>

        <textarea
          rows={4}
          aria-label="Speech script"
          value={script}
          onChange={(e) => onChangeScript(e.target.value)}
          className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-3 py-2 text-xs leading-relaxed text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)] resize-y"
        />

        <div className="flex flex-wrap items-center gap-2 mt-2.5">
          <button
            type="button"
            onClick={isSpeaking ? onStopSpeech : onPlaySpeech}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium text-white transition-colors cursor-pointer ${
              isSpeaking
                ? 'bg-[#c94a4a] hover:bg-[#b53e3e]'
                : 'bg-[var(--accent)] hover:bg-[var(--accent-hover)]'
            }`}
          >
            {isSpeaking ? <Square className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {isSpeaking ? 'Stop Speech' : 'Play Speech'}
          </button>

          <button
            type="button"
            onClick={onToggleMic}
            aria-pressed={micActive}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              micActive
                ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[#90b8fb]'
                : 'border-[var(--border-subtle)] bg-[var(--surface-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {micActive ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
            {micActive ? 'Stop Mic' : 'Live Mic Input'}
          </button>

          <div className="ml-auto flex items-center gap-2 min-w-[110px]">
            <span className="text-[11px] text-[var(--text-muted)]">Level</span>
            <div className="h-2 flex-1 rounded-full bg-[var(--surface-canvas)] overflow-hidden border border-[var(--border-subtle)]">
              <div
                className="h-full bg-[var(--accent)] transition-all duration-75"
                style={{ width: `${Math.round((isSpeaking ? frame.mouthOpen : audioAmplitude) * 100)}%` }}
              />
            </div>
          </div>
        </div>

        {micError && (
          <p className="mt-2 text-[11px] text-[#ef8a8a]" role="alert">
            {micError}
          </p>
        )}

        {/* Sentence-level gesture & emotion timeline */}
        <div className="flex flex-col gap-1.5 mt-3.5">
          {plan.sentences.map((seg) => {
            const active = isSpeaking && activeSentenceIndex === seg.index;
            return (
              <div
                key={seg.index}
                className={`rounded-lg border px-3 py-2 text-xs transition-colors ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]'
                    : 'border-[var(--border-subtle)] bg-[var(--surface-elevated)] text-[var(--text-secondary)]'
                }`}
              >
                <p className="leading-snug">{seg.text}</p>
                <div className="flex items-center gap-2 mt-1 text-[11px] font-mono text-[var(--text-muted)]">
                  <span>{seg.emotion}</span>
                  <span aria-hidden="true">·</span>
                  <span>{seg.gesture}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{(seg.durationMs / 1000).toFixed(1)}s</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Viseme Mouth-Shape Reference */}
      <div className="border-b border-[var(--border-subtle)] pb-5">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <h2 className="text-xs font-semibold text-[var(--text-primary)]">
            Lip-Sync Viseme Map
          </h2>
          {previewViseme && (
            <button
              type="button"
              onClick={() => onPreviewViseme(null)}
              className="text-[11px] text-[var(--accent)] hover:underline cursor-pointer"
            >
              Release
            </button>
          )}
        </div>
        <div className="grid grid-cols-4 gap-2">
          {VISEME_LIST.map((v) => {
            const shape = VISEME_SHAPES[v];
            const active = frame.viseme === v || previewViseme === v;
            const rx = Math.max(4, 12 * shape.width);
            const ry = Math.max(1.5, 9 * shape.open);
            return (
              <button
                key={v}
                type="button"
                onClick={() => onPreviewViseme(previewViseme === v ? null : v)}
                aria-pressed={active}
                className={`flex flex-col items-center gap-1 rounded-lg border py-2 px-1 transition-colors cursor-pointer ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                    : 'border-[var(--border-subtle)] bg-[var(--surface-elevated)] hover:border-[var(--border-strong)]'
                }`}
              >
                <svg viewBox="0 0 40 24" className="w-10 h-6" aria-hidden="true">
                  {shape.open > 0.08 ? (
                    <ellipse cx="20" cy="12" rx={rx} ry={ry} fill="#5e242c" stroke="#d48891" strokeWidth="1.2" />
                  ) : (
                    <line x1={20 - rx} y1="12" x2={20 + rx} y2="12" stroke="#d48891" strokeWidth="2.2" strokeLinecap="round" />
                  )}
                </svg>
                <span className="text-[11px] font-semibold text-[var(--text-primary)]">
                  {shape.label}
                </span>
                <span className="text-[10px] text-[var(--text-muted)]">{shape.example}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Voice Profile Hooks */}
      <div className="border-b border-[var(--border-subtle)] pb-5">
        <h2 className="text-xs font-semibold text-[var(--text-primary)] mb-3">
          Voice Profile Hooks (Local TTS)
        </h2>
        <div className="grid grid-cols-2 gap-3 mb-3">
          <div>
            <label htmlFor="voice-accent" className="block text-[11px] text-[var(--text-muted)] mb-1">
              Accent Metadata
            </label>
            <input
              id="voice-accent"
              type="text"
              value={profile.voice.accent}
              onChange={(e) =>
                onUpdateProfile({
                  ...profile,
                  voice: { ...profile.voice, accent: e.target.value },
                })
              }
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
            />
          </div>
          <div>
            <label htmlFor="voice-cadence" className="block text-[11px] text-[var(--text-muted)] mb-1">
              Cadence
            </label>
            <select
              id="voice-cadence"
              value={profile.voice.cadence}
              onChange={(e) =>
                onUpdateProfile({
                  ...profile,
                  voice: {
                    ...profile.voice,
                    cadence: e.target.value as AvatarProfile['voice']['cadence'],
                  },
                })
              }
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
            >
              <option value="measured">Measured</option>
              <option value="conversational">Conversational</option>
              <option value="brisk">Brisk</option>
              <option value="lyrical">Lyrical</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 mb-4">
          {[
            { key: 'pitch' as const, label: 'Pitch', min: 0.5, max: 1.8, step: 0.02 },
            { key: 'rate' as const, label: 'Rate', min: 0.6, max: 1.6, step: 0.02 },
            { key: 'volume' as const, label: 'Volume', min: 0.1, max: 1.0, step: 0.02 },
          ].map((sl) => (
            <div key={sl.key}>
              <div className="flex items-center justify-between text-[11px] mb-1">
                <span className="text-[var(--text-secondary)]">{sl.label}</span>
                <span className="font-mono tabular-nums text-[var(--text-muted)]">
                  {profile.voice[sl.key].toFixed(2)}
                </span>
              </div>
              <input
                type="range"
                min={sl.min}
                max={sl.max}
                step={sl.step}
                value={profile.voice[sl.key]}
                onChange={(e) =>
                  onUpdateProfile({
                    ...profile,
                    voice: { ...profile.voice, [sl.key]: parseFloat(e.target.value) },
                  })
                }
                className="studio-slider"
              />
            </div>
          ))}
        </div>

        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-elevated)] overflow-hidden">
          <div className="grid grid-cols-3 px-3 py-1.5 text-[10px] font-medium text-[var(--text-muted)] border-b border-[var(--border-subtle)]">
            <span>Emotion</span>
            <span className="text-right">Pitch Shift</span>
            <span className="text-right">Rate Shift</span>
          </div>
          {EMOTION_KEYS.map((em) => {
            const shift = profile.voice.toneShifts[em] ?? {
              pitchDelta: 0,
              rateDelta: 0,
              volumeDelta: 0,
            };
            return (
              <div
                key={em}
                className="grid grid-cols-3 px-3 py-1.5 text-[11px] border-b last:border-b-0 border-[var(--border-subtle)] font-mono tabular-nums"
              >
                <span className="capitalize font-sans text-[var(--text-primary)]">{em}</span>
                <span className="text-right text-[var(--text-secondary)]">
                  {shift.pitchDelta >= 0 ? '+' : ''}
                  {shift.pitchDelta.toFixed(2)}
                </span>
                <span className="text-right text-[var(--text-secondary)]">
                  {shift.rateDelta >= 0 ? '+' : ''}
                  {shift.rateDelta.toFixed(2)}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Live Behavior Tree Blend */}
      <div>
        <div className="flex items-center justify-between text-xs mb-2">
          <h2 className="font-semibold text-[var(--text-primary)]">Emotion Blend Weights</h2>
          <span className="font-mono text-[11px] text-[var(--text-muted)]">
            {frame.activeBehavior}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-2">
          {EMOTION_KEYS.map((em) => (
            <div key={em} className="flex items-center gap-2 text-[11px]">
              <span className="w-20 capitalize text-[var(--text-secondary)]">{em}</span>
              <div className="flex-1 h-1.5 rounded-full bg-[var(--surface-elevated)] overflow-hidden">
                <div
                  className="h-full bg-[var(--accent)]"
                  style={{ width: `${Math.round((frame.emotionWeights[em] ?? 0) * 100)}%` }}
                />
              </div>
              <span className="w-8 text-right font-mono tabular-nums text-[var(--text-muted)]">
                {Math.round((frame.emotionWeights[em] ?? 0) * 100)}%
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
