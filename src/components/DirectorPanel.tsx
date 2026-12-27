import { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Clapperboard,
  Copy,
  Check,
  Play,
  Plus,
  Repeat,
  Square,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  BUILTIN_DIRECTOR_SCENES,
  cloneDirectorScene,
  computeTotalSceneDuration,
  createDefaultCue,
  DIRECTOR_EMOTION_COLORS,
  parseDirectorSceneJson,
} from '../engine/directorEngine';
import type {
  DirectorCue,
  DirectorScene,
  DirectorSnapshot,
  EmotionId,
  GestureId,
} from '../engine/types';

interface DirectorPanelProps {
  scene: DirectorScene;
  snapshot: DirectorSnapshot;
  onUpdateScene: (next: DirectorScene) => void;
  onPlayScene: (startIndex?: number) => void;
  onStopScene: () => void;
  onPreviewCue: (cue: DirectorCue, index: number) => void;
}

const EMOTION_OPTIONS: EmotionId[] = [
  'neutral',
  'happy',
  'sad',
  'angry',
  'surprised',
  'curious',
  'focused',
  'empathetic',
];

const GESTURE_OPTIONS: Array<{ id: GestureId; label: string }> = [
  { id: 'none', label: 'None' },
  { id: 'wave', label: 'Wave' },
  { id: 'nod', label: 'Nod' },
  { id: 'tilt', label: 'Tilt' },
  { id: 'shrug', label: 'Shrug' },
  { id: 'leanIn', label: 'Lean In' },
  { id: 'emphasize', label: 'Emphasize' },
  { id: 'lookAway', label: 'Look Away' },
  { id: 'bounce', label: 'Bounce' },
  { id: 'droop', label: 'Droop' },
  { id: 'bristle', label: 'Bristle' },
  { id: 'recoil', label: 'Recoil' },
];

export function DirectorPanel({
  scene,
  snapshot,
  onUpdateScene,
  onPlayScene,
  onStopScene,
  onPreviewCue,
}: DirectorPanelProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [showImport, setShowImport] = useState(false);
  const [importText, setImportText] = useState('');
  const [status, setStatus] = useState('');
  const [copied, setCopied] = useState(false);

  const safeSelected = Math.max(0, Math.min(scene.cues.length - 1, selectedIndex));
  const selectedCue = scene.cues[safeSelected];
  const totalMs = Math.max(1, computeTotalSceneDuration(scene));

  const updateCue = (index: number, patch: Partial<DirectorCue>) => {
    const cues = scene.cues.map((c, i) => (i === index ? { ...c, ...patch } : c));
    onUpdateScene({ ...scene, cues });
  };

  const handleAddCue = () => {
    if (scene.cues.length >= 12) {
      setStatus('Maximum of 12 cues per scene.');
      return;
    }
    const nextCue = createDefaultCue(scene.cues.length);
    const nextCues = [...scene.cues, nextCue];
    onUpdateScene({ ...scene, cues: nextCues });
    setSelectedIndex(nextCues.length - 1);
  };

  const handleDeleteCue = (index: number) => {
    if (scene.cues.length <= 1) return;
    const nextCues = scene.cues.filter((_, i) => i !== index);
    onUpdateScene({ ...scene, cues: nextCues });
    setSelectedIndex(Math.max(0, Math.min(nextCues.length - 1, safeSelected)));
  };

  const handleMoveCue = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= scene.cues.length) return;
    const nextCues = [...scene.cues];
    const [moved] = nextCues.splice(index, 1);
    nextCues.splice(target, 0, moved);
    onUpdateScene({ ...scene, cues: nextCues });
    setSelectedIndex(target);
  };

  const handleCopyScene = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(scene, null, 2));
      setCopied(true);
      setStatus('Copied scene JSON.');
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setImportText(JSON.stringify(scene, null, 2));
      setShowImport(true);
      setStatus('Clipboard unavailable — copy JSON from the box below.');
    }
  };

  const handleImportScene = () => {
    const res = parseDirectorSceneJson(importText);
    if (!res.ok) {
      setStatus(res.error);
      return;
    }
    onUpdateScene(res.scene);
    setSelectedIndex(0);
    setShowImport(false);
    setStatus(`Imported scene "${res.scene.name}".`);
  };

  return (
    <div
      data-testid="director-panel"
      className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)]/65 p-4 flex flex-col gap-3.5"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2.5">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <Clapperboard className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />
            <h2 className="text-xs font-semibold text-[var(--text-primary)]">
              Director & Scene Sequencer
            </h2>
          </div>
          <p className="mt-0.5 text-[11px] text-[var(--text-secondary)] leading-relaxed">
            {scene.name} ·{' '}
            <span className="font-mono tabular-nums text-[var(--text-muted)]">
              {(totalMs / 1000).toFixed(1)}s · {scene.cues.length} cues
            </span>
          </p>
        </div>

        <button
          type="button"
          onClick={() => (snapshot.playing ? onStopScene() : onPlayScene(0))}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-white shrink-0 transition-colors cursor-pointer ${
            snapshot.playing
              ? 'bg-[#c94a4a] hover:bg-[#b53e3e]'
              : 'bg-[var(--accent)] hover:bg-[var(--accent-hover)]'
          }`}
        >
          {snapshot.playing ? <Square className="w-3 h-3" /> : <Play className="w-3 h-3" />}
          {snapshot.playing ? 'Stop' : 'Play Scene'}
        </button>
      </div>

      {/* Preset Row + Loop */}
      <div className="flex flex-wrap items-center gap-1.5">
        {BUILTIN_DIRECTOR_SCENES.map((preset) => {
          const active = scene.id === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => {
                onStopScene();
                onUpdateScene(cloneDirectorScene(preset));
                setSelectedIndex(0);
              }}
              aria-pressed={active}
              className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                active
                  ? 'bg-[var(--accent-soft)] text-[#9ec2ff] border border-[var(--accent)]/50'
                  : 'bg-[var(--surface-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border-subtle)]'
              }`}
            >
              {preset.name}
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => onUpdateScene({ ...scene, loop: !scene.loop })}
          aria-pressed={scene.loop}
          aria-label="Toggle scene loop"
          className={`ml-auto inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium border transition-colors cursor-pointer ${
            scene.loop
              ? 'border-[var(--accent)]/50 bg-[var(--accent-soft)] text-[#9ec2ff]'
              : 'border-[var(--border-subtle)] bg-[var(--surface-canvas)] text-[var(--text-muted)]'
          }`}
        >
          <Repeat className="w-3 h-3" />
          Loop
        </button>
      </div>

      {/* Proportional Segmented Timeline Bar */}
      <div className="flex flex-col gap-1">
        <div
          role="group"
          aria-label="Scene cue timeline"
          className="relative flex h-9 w-full overflow-hidden rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-canvas)]"
        >
          {scene.cues.map((cue, idx) => {
            const widthPct = (cue.durationMs / totalMs) * 100;
            const color = DIRECTOR_EMOTION_COLORS[cue.emotion];
            const isPlayingCue = snapshot.playing && snapshot.activeCueIndex === idx;
            const isSelected = idx === safeSelected;
            return (
              <button
                key={cue.id}
                type="button"
                onClick={() => {
                  setSelectedIndex(idx);
                  onPreviewCue(cue, idx);
                }}
                style={{ width: `${widthPct}%` }}
                title={`${cue.label} (${cue.emotion}, ${(cue.durationMs / 1000).toFixed(1)}s)`}
                className={`relative h-full border-r last:border-r-0 border-black/30 px-1.5 flex items-center justify-center overflow-hidden text-[10px] font-medium transition-opacity cursor-pointer ${
                  isSelected ? 'ring-1 ring-inset ring-white/75 z-[2]' : 'hover:opacity-95'
                }`}
              >
                <span
                  aria-hidden="true"
                  className="absolute inset-0"
                  style={{ backgroundColor: color, opacity: isPlayingCue ? 0.42 : 0.2 }}
                />
                {isPlayingCue && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-y-0 left-0"
                    style={{
                      width: `${Math.round(snapshot.cueProgress * 100)}%`,
                      backgroundColor: color,
                      opacity: 0.45,
                    }}
                  />
                )}
                <span className="relative z-10 truncate text-[var(--text-primary)]">
                  {cue.label}
                </span>
              </button>
            );
          })}
        </div>
        <div className="flex items-center justify-between text-[10px] font-mono tabular-nums text-[var(--text-muted)]">
          <span>
            {snapshot.playing
              ? `Playing: ${snapshot.activeCueLabel} (${Math.round(snapshot.cueProgress * 100)}%)`
              : snapshot.finished
                ? 'Finished'
                : 'Click any beat to jump or preview'}
          </span>
          <span>
            {(snapshot.elapsedMs / 1000).toFixed(1)}s / {(totalMs / 1000).toFixed(1)}s
          </span>
        </div>
      </div>

      {/* Selected Cue Editor */}
      {selectedCue && (
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-canvas)]/75 p-3 flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold text-[var(--text-primary)] truncate">
              Beat {safeSelected + 1}: {selectedCue.label}
            </span>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                aria-label="Move cue earlier"
                disabled={safeSelected === 0}
                onClick={() => handleMoveCue(safeSelected, -1)}
                className="p-1 rounded text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-elevated)] disabled:opacity-30 cursor-pointer"
              >
                <ArrowUp className="w-3 h-3" />
              </button>
              <button
                type="button"
                aria-label="Move cue later"
                disabled={safeSelected === scene.cues.length - 1}
                onClick={() => handleMoveCue(safeSelected, 1)}
                className="p-1 rounded text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-elevated)] disabled:opacity-30 cursor-pointer"
              >
                <ArrowDown className="w-3 h-3" />
              </button>
              <button
                type="button"
                aria-label={`Delete cue ${selectedCue.label}`}
                disabled={scene.cues.length <= 1}
                onClick={() => handleDeleteCue(safeSelected)}
                className="p-1 rounded text-[var(--text-muted)] hover:text-[#ef8484] hover:bg-[var(--surface-elevated)] disabled:opacity-30 cursor-pointer"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <label className="text-[10px] text-[var(--text-muted)]">
              Label
              <input
                type="text"
                value={selectedCue.label}
                onChange={(e) => updateCue(safeSelected, { label: e.target.value })}
                className="mt-1 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-2 py-1 text-xs text-[var(--text-primary)]"
              />
            </label>
            <label className="text-[10px] text-[var(--text-muted)]">
              Duration (sec)
              <input
                type="number"
                min={0.4}
                max={15}
                step={0.2}
                value={Number((selectedCue.durationMs / 1000).toFixed(1))}
                onChange={(e) => {
                  const s = parseFloat(e.target.value);
                  if (Number.isFinite(s)) {
                    updateCue(safeSelected, {
                      durationMs: Math.max(400, Math.min(15000, Math.round(s * 1000))),
                    });
                  }
                }}
                className="mt-1 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-2 py-1 text-xs font-mono tabular-nums text-[var(--text-primary)]"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <label className="text-[10px] text-[var(--text-muted)]">
              Emotion
              <select
                value={selectedCue.emotion}
                onChange={(e) => updateCue(safeSelected, { emotion: e.target.value as EmotionId })}
                className="mt-1 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-2 py-1 text-xs text-[var(--text-primary)] capitalize"
              >
                {EMOTION_OPTIONS.map((em) => (
                  <option key={em} value={em}>
                    {em}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-[10px] text-[var(--text-muted)]">
              Gesture
              <select
                value={selectedCue.gesture}
                onChange={(e) => updateCue(safeSelected, { gesture: e.target.value as GestureId })}
                className="mt-1 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-2 py-1 text-xs text-[var(--text-primary)]"
              >
                {GESTURE_OPTIONS.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="text-[10px] text-[var(--text-muted)]">
            Spoken Line (optional)
            <input
              type="text"
              value={selectedCue.line}
              placeholder="Silent beat if empty"
              onChange={(e) => updateCue(safeSelected, { line: e.target.value })}
              className="mt-1 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-2 py-1 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
            />
          </label>

          <div className="flex flex-wrap items-center gap-3 text-[11px] text-[var(--text-secondary)]">
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(selectedCue.joltPhysics)}
                onChange={(e) => updateCue(safeSelected, { joltPhysics: e.target.checked })}
                className="accent-[var(--accent)]"
              />
              Spring Jolt
            </label>
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(selectedCue.audioBurst)}
                onChange={(e) => updateCue(safeSelected, { audioBurst: e.target.checked })}
                className="accent-[var(--accent)]"
              />
              Ambient Burst
            </label>
            <button
              type="button"
              onClick={() => onPreviewCue(selectedCue, safeSelected)}
              className="ml-auto rounded-md border border-[var(--border-strong)] bg-[var(--surface-elevated)] hover:bg-[var(--surface-hover)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-primary)] cursor-pointer"
            >
              Preview Beat
            </button>
          </div>
        </div>
      )}

      {/* Scene Utility Row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={handleAddCue}
          className="inline-flex items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--surface-canvas)] hover:bg-[var(--surface-elevated)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
        >
          <Plus className="w-3 h-3" />
          Add Beat
        </button>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleCopyScene}
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-canvas)] cursor-pointer"
          >
            {copied ? <Check className="w-3 h-3 text-[#4ecb8d]" /> : <Copy className="w-3 h-3" />}
            {copied ? 'Copied' : 'Copy JSON'}
          </button>
          <button
            type="button"
            onClick={() => setShowImport((v) => !v)}
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-canvas)] cursor-pointer"
          >
            <Upload className="w-3 h-3" />
            Import
          </button>
        </div>
      </div>

      {showImport && (
        <div className="flex flex-col gap-2">
          <textarea
            rows={4}
            value={importText}
            onChange={(e) => setImportText(e.target.value)}
            placeholder='{"name":"My Scene","loop":true,"cues":[...]}'
            spellCheck={false}
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-canvas)] p-2 font-mono text-[10px] text-[var(--text-secondary)]"
          />
          <button
            type="button"
            onClick={handleImportScene}
            className="self-end rounded-md bg-[var(--accent)] hover:bg-[var(--accent-hover)] px-3 py-1 text-xs font-medium text-white cursor-pointer"
          >
            Apply Scene JSON
          </button>
        </div>
      )}

      {status && (
        <p role="status" className="text-[11px] text-[var(--text-secondary)]">
          {status}
        </p>
      )}
    </div>
  );
}
