import { useMemo, useRef, useState } from 'react';
import { Eye, Hand, Layers, Mic, Move, Play, Square, Plus, Trash2, Volume2, VolumeX } from 'lucide-react';
import { AvatarSvg } from './AvatarSvg';
import { EmotionInterpolationBar } from './EmotionInterpolationBar';
import { EnvironmentBackdrop } from './EnvironmentBackdrop';
import {
  buildHabitatLightingProfile,
  resolveLightingConfig,
  sampleHabitatLightingFrame,
} from '../engine/habitatLighting';
import { PALETTE_PRESETS } from '../engine/presets';
import { clamp } from '../engine/rigEngine';
import { getEffectiveSpecies, getSpeciesInterpolation } from '../engine/species';
import { countEquippedProps, resolveEquippedProps } from '../engine/propsEngine';
import type {
  AccessoryType,
  ArtStyle,
  AvatarProfile,
  ClothingStyle,
  EmotionId,
  EmotionInterpolationSnapshot,
  GestureId,
  InterpolationEasing,
  RigFrameState,
  BehaviorSnapshot,
  EnvironmentLayer,
  GazeSnapshot,
  MoodBaselineOffsets,
  DirectorSnapshot,
} from '../engine/types';
import type { VoiceProfile } from '../engine/voiceProfiles';

interface AvatarStageProps {
  profile: AvatarProfile;
  profiles: AvatarProfile[];
  frame: RigFrameState;
  emotion: EmotionId;
  isSpeaking: boolean;
  micActive: boolean;
  showRig: boolean;
  showHandles: boolean;
  svgRef: React.RefObject<SVGSVGElement | null>;
  interpolationDurationMs: number;
  interpolationEasing: InterpolationEasing;
  interpolationSnapshot: EmotionInterpolationSnapshot;
  behaviorSnapshot?: BehaviorSnapshot;
  voiceProfile?: VoiceProfile;
  environment?: EnvironmentLayer;
  showHabitatBackdrop?: boolean;
  environmentTimeMs?: number;
  ambientAudioEnabled?: boolean;
  lastInteractionLabel?: string;
  gazeSnapshot?: GazeSnapshot;
  moodBaseline?: MoodBaselineOffsets;
  affinityScore?: number;
  directorSnapshot?: DirectorSnapshot;
  isTestingTransition: boolean;
  onTapAvatar?: () => void;
  onToggleHabitatBackdrop?: () => void;
  onToggleAmbientAudio?: () => void;
  onInterpolationDurationChange: (ms: number) => void;
  onInterpolationEasingChange: (easing: InterpolationEasing) => void;
  onResetInterpolationToSpecies: () => void;
  onToggleTestTransition: () => void;
  onSelectProfile: (id: string) => void;
  onCloneProfile: () => void;
  onDeleteProfile: (id: string) => void;
  onEmotionChange: (emotion: EmotionId) => void;
  onTriggerGesture: (gesture: GestureId) => void;
  onToggleSpeak: () => void;
  onToggleRig: () => void;
  onToggleHandles: () => void;
  onPointerMoveStage: (nx: number, ny: number) => void;
  onPointerLeaveStage: () => void;
  onDropToken: (token: string) => void;
  onUpdateProportion: (
    key: keyof AvatarProfile['visual']['proportions'],
    value: number
  ) => void;
}

const EMOTIONS: Array<{ id: EmotionId; label: string }> = [
  { id: 'neutral', label: 'Neutral' },
  { id: 'happy', label: 'Happy' },
  { id: 'sad', label: 'Sad' },
  { id: 'angry', label: 'Angry' },
  { id: 'surprised', label: 'Surprised' },
  { id: 'curious', label: 'Curious' },
  { id: 'focused', label: 'Focused' },
  { id: 'empathetic', label: 'Empathetic' },
];

const QUICK_GESTURES: Array<{ id: GestureId; label: string }> = [
  { id: 'wave', label: 'Wave' },
  { id: 'bounce', label: 'Bounce' },
  { id: 'droop', label: 'Sad Sigh' },
  { id: 'bristle', label: 'Tense Shake' },
  { id: 'recoil', label: 'Recoil' },
  { id: 'tilt', label: 'Tilt' },
  { id: 'nod', label: 'Nod' },
  { id: 'shrug', label: 'Shrug' },
];

const DRAG_TOKENS: Array<{ token: string; label: string; kind: string }> = [
  ...(['realistic', 'anime', 'abstract', 'pixel'] as ArtStyle[]).map((s) => ({
    token: `style:${s}`,
    label: s.charAt(0).toUpperCase() + s.slice(1),
    kind: 'Style',
  })),
  ...(['sweater', 'jacket', 'tunic', 'collar', 'turtleneck'] as ClothingStyle[]).map((c) => ({
    token: `cloth:${c}`,
    label: c.charAt(0).toUpperCase() + c.slice(1),
    kind: 'Outfit',
  })),
  ...(['glasses', 'headphones', 'scarf', 'collarPin'] as AccessoryType[]).map((a) => ({
    token: `acc:${a}`,
    label: a === 'collarPin' ? 'Pin' : a.charAt(0).toUpperCase() + a.slice(1),
    kind: 'Accessory',
  })),
  ...PALETTE_PRESETS.slice(0, 4).map((p) => ({
    token: `palette:${p.id}`,
    label: p.name,
    kind: 'Palette',
  })),
];

export function AvatarStage({
  profile,
  profiles,
  frame,
  emotion,
  isSpeaking,
  micActive,
  showRig,
  showHandles,
  svgRef,
  interpolationDurationMs,
  interpolationEasing,
  interpolationSnapshot,
  behaviorSnapshot,
  voiceProfile,
  environment,
  showHabitatBackdrop = true,
  environmentTimeMs = 0,
  ambientAudioEnabled = false,
  lastInteractionLabel,
  gazeSnapshot,
  moodBaseline,
  affinityScore,
  directorSnapshot,
  isTestingTransition,
  onTapAvatar,
  onToggleHabitatBackdrop,
  onToggleAmbientAudio,
  onInterpolationDurationChange,
  onInterpolationEasingChange,
  onResetInterpolationToSpecies,
  onToggleTestTransition,
  onSelectProfile,
  onCloneProfile,
  onDeleteProfile,
  onEmotionChange,
  onTriggerGesture,
  onToggleSpeak,
  onToggleRig,
  onToggleHandles,
  onPointerMoveStage,
  onPointerLeaveStage,
  onDropToken,
  onUpdateProportion,
}: AvatarStageProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [activeHandle, setActiveHandle] = useState<string | null>(null);
  const [envPointer, setEnvPointer] = useState<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });
  const [rippleOrigin, setRippleOrigin] = useState<{ x: number; y: number; startedAtMs: number } | null>(
    null
  );
  const activeSpecies = getEffectiveSpecies(profile);
  const speciesDefaultInterp = getSpeciesInterpolation(activeSpecies);
  const lightingConfig = useMemo(() => resolveLightingConfig(environment), [environment]);
  const lightingProfile = useMemo(
    () => (environment ? buildHabitatLightingProfile(environment) : null),
    [environment]
  );
  const lightingFrame =
    showHabitatBackdrop && environment && lightingProfile
      ? sampleHabitatLightingFrame(lightingProfile, {
          config: lightingConfig,
          timeMs: environmentTimeMs,
          pointerX: envPointer.x,
          pointerY: envPointer.y,
          pointerActive: envPointer.active,
        })
      : null;
  const applyAvatarLightingFilter = Boolean(
    lightingProfile && lightingFrame?.enabled && (lightingFrame.rimAlpha > 0.01 || lightingFrame.haloAlpha > 0.01)
  );

  const handleStartDrag = (handleId: string, e: React.PointerEvent<SVGCircleElement>) => {
    const startX = e.clientX;
    const startY = e.clientY;
    const startProps = { ...profile.visual.proportions };
    setActiveHandle(handleId);

    const onMove = (moveEvent: PointerEvent) => {
      const dx = moveEvent.clientX - startX;
      const dy = moveEvent.clientY - startY;
      if (handleId === 'headScale') {
        onUpdateProportion('headScale', clamp(Number((startProps.headScale - dy * 0.004).toFixed(2)), 0.84, 1.18));
      } else if (handleId === 'shoulderWidth') {
        onUpdateProportion('shoulderWidth', clamp(Number((startProps.shoulderWidth + dx * 0.005).toFixed(2)), 0.82, 1.24));
      } else if (handleId === 'eyeSpacing') {
        onUpdateProportion('eyeSpacing', clamp(Number((startProps.eyeSpacing + dx * 0.005).toFixed(2)), 0.8, 1.24));
      } else if (handleId === 'jawWidth') {
        onUpdateProportion('jawWidth', clamp(Number((startProps.jawWidth + dx * 0.005).toFixed(2)), 0.8, 1.2));
      }
    };

    const onUp = () => {
      setActiveHandle(null);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  return (
    <section
      className="flex flex-col gap-3 min-w-0"
      aria-label="Live avatar preview stage"
    >
      {/* Main Avatar Stage Viewport */}
      <div
        ref={stageRef}
        data-testid="avatar-stage"
        data-style={profile.visual.style}
        data-emotion={emotion}
        data-behavior={frame.activeBehavior}
        data-viseme={frame.viseme}
        data-interp-easing={interpolationEasing}
        data-interp-duration={interpolationDurationMs}
        data-interp-target={interpolationSnapshot.targetEmotion}
        data-interp-progress={Math.round(interpolationSnapshot.rawProgress * 100)}
        data-behavior-paused={behaviorSnapshot?.paused ? 'true' : 'false'}
        data-behavior-intensity={behaviorSnapshot?.intensity ?? 80}
        data-behavior-active={behaviorSnapshot?.activeActions.map((a) => a.id).join(',') ?? ''}
        data-voice-cadence={voiceProfile?.cadence ?? 'deliberate'}
        data-voice-tone={voiceProfile?.tone ?? 'neutral'}
        data-last-interaction={lastInteractionLabel ?? ''}
        data-props-count={countEquippedProps(resolveEquippedProps(profile))}
        data-props-equipped={Object.values(resolveEquippedProps(profile).slots).filter(Boolean).join(',')}
        data-habitat-enabled={showHabitatBackdrop && environment ? 'true' : 'false'}
        data-habitat-dna={environment?.habitat_dna ?? ''}
        data-ambient-audio={ambientAudioEnabled ? 'on' : 'off'}
        data-lighting-fx={lightingFrame?.enabled ? 'on' : 'off'}
        data-lighting-intensity={lightingConfig.intensity}
        data-lighting-rim={lightingProfile?.rimColor ?? ''}
        data-lighting-mode={lightingProfile?.mode ?? ''}
        data-physics-enabled={frame.physics?.enabled === false ? 'off' : 'on'}
        data-physics-strength={frame.physics?.strength ?? 100}
        data-physics-energy={Math.round((frame.physics?.energy ?? 0) * 100)}
        data-gaze-mode={gazeSnapshot?.mode ?? 'idle'}
        data-gaze-x={gazeSnapshot ? gazeSnapshot.gazeX.toFixed(2) : frame.gazeX.toFixed(2)}
        data-gaze-y={gazeSnapshot ? gazeSnapshot.gazeY.toFixed(2) : frame.gazeY.toFixed(2)}
        data-gaze-saccades={gazeSnapshot?.saccadeCount ?? 0}
        data-audio-level={gazeSnapshot ? Math.round(gazeSnapshot.audioLevel * 100) : 0}
        data-mic-reactive={micActive ? 'on' : 'off'}
        data-affinity-tier={moodBaseline?.tier ?? 'neutral'}
        data-affinity-score={affinityScore ?? 50}
        data-baseline-emotion={moodBaseline?.baselineEmotion ?? 'neutral'}
        data-director-playing={directorSnapshot?.playing ? 'true' : 'false'}
        data-director-cue={directorSnapshot?.activeCueLabel ?? ''}
        data-director-scene={directorSnapshot?.sceneName ?? ''}
        onPointerMove={(e) => {
          if (activeHandle) return;
          const rect = stageRef.current?.getBoundingClientRect();
          if (!rect) return;
          const nx = clamp(((e.clientX - rect.left) / rect.width) * 2 - 1, -1, 1);
          const ny = clamp(((e.clientY - rect.top) / rect.height) * 2 - 1, -1, 1);
          setEnvPointer({ x: nx, y: ny, active: true });
          onPointerMoveStage(nx, ny);
        }}
        onPointerLeave={() => {
          setEnvPointer({ x: 0, y: 0, active: false });
          onPointerLeaveStage();
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          const token = e.dataTransfer.getData('text/plain');
          if (token) onDropToken(token);
        }}
        style={{ backgroundColor: profile.visual.palette.background }}
        className={`relative flex items-end justify-center rounded-xl border transition-colors ${
          showHabitatBackdrop && environment ? '' : 'stage-grid'
        } overflow-hidden min-h-[420px] lg:min-h-[468px] ${
          dragOver
            ? 'border-dashed border-[var(--accent)] ring-2 ring-[var(--accent)]/30'
            : 'border-[var(--border-subtle)]'
        }`}
      >
        {showHabitatBackdrop && environment && (
          <EnvironmentBackdrop
            environment={environment}
            timeMs={environmentTimeMs}
            pointerX={envPointer.x}
            pointerY={envPointer.y}
            pointerActive={envPointer.active}
            rippleOrigin={rippleOrigin}
          />
        )}

        {/* Clean unboxed top metadata row */}
        <div className="pointer-events-none absolute top-3.5 left-4 right-4 z-10 flex items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 min-w-0 text-[var(--text-secondary)]">
            <span className="font-semibold text-[var(--text-primary)] whitespace-nowrap shrink-0">
              {profile.name}
            </span>
            <span aria-hidden="true">·</span>
            <span className="capitalize whitespace-nowrap">{profile.visual.style}</span>
            <span className="hidden sm:inline" aria-hidden="true">·</span>
            <span className="hidden sm:inline truncate">{profile.role}</span>
          </div>
          <div className="flex items-center gap-2 font-mono tabular-nums text-[11px] text-[var(--text-muted)] shrink-0">
            <span>
              {behaviorSnapshot?.paused
                ? 'Idle Paused'
                : behaviorSnapshot?.activeActions[0]?.label ?? frame.activeBehavior}
            </span>
            {micActive && (
              <>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 text-[var(--accent)]">
                  <Mic className="w-3 h-3" /> Mic
                </span>
              </>
            )}
          </div>
        </div>

        {/* Inline SVG filter definitions for crisp silhouette-accurate directional rim light */}
        {lightingProfile && lightingFrame?.enabled && (
          <svg
            width="0"
            height="0"
            aria-hidden="true"
            className="absolute pointer-events-none"
          >
            <defs>
              <filter
                id="habitat-avatar-fx"
                x="-6%"
                y="-6%"
                width="112%"
                height="112%"
                colorInterpolationFilters="sRGB"
              >
                <feOffset
                  in="SourceAlpha"
                  dx={(Math.round(lightingFrame.rimOffsetX * 4) / 4).toFixed(2)}
                  dy={(Math.round(lightingFrame.rimOffsetY * 4) / 4).toFixed(2)}
                  result="shiftedAlpha"
                />
                <feComposite in="SourceAlpha" in2="shiftedAlpha" operator="out" result="rimBand" />
                <feGaussianBlur in="rimBand" stdDeviation="0.9" result="rimSoft" />
                <feFlood
                  floodColor={lightingProfile.rimColor}
                  floodOpacity={(Math.round(lightingFrame.rimAlpha * 20) / 20).toFixed(2)}
                  result="rimFlood"
                />
                <feComposite in="rimFlood" in2="rimSoft" operator="in" result="rimTinted" />
                <feComposite in="rimTinted" in2="SourceAlpha" operator="in" result="rimInside" />
                <feMerge>
                  <feMergeNode in="SourceGraphic" />
                  <feMergeNode in="rimInside" />
                </feMerge>
              </filter>
            </defs>
          </svg>
        )}

        {/* Lightweight GPU-composited atmospheric halo behind creature */}
        {lightingProfile && lightingFrame?.enabled && lightingFrame.haloAlpha > 0.01 && (
          <div
            aria-hidden="true"
            data-testid="habitat-back-halo"
            className="pointer-events-none absolute inset-0 z-[4]"
            style={{
              background: `radial-gradient(38% 42% at 50% 56%, ${lightingProfile.rimColor}, transparent 72%)`,
              opacity: Number((lightingFrame.haloAlpha * 0.72).toFixed(3)),
            }}
          />
        )}

        {/* Ground bounce glow rising behind creature base */}
        {lightingProfile && lightingFrame?.enabled && lightingFrame.bounceAlpha > 0.01 && (
          <div
            aria-hidden="true"
            data-testid="habitat-ground-bounce"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[44%] z-[5]"
            style={{
              background: `radial-gradient(64% 62% at 50% 96%, ${lightingProfile.bounceColor}, transparent 76%)`,
              opacity: Number((lightingFrame.bounceAlpha * 0.52).toFixed(3)),
            }}
          />
        )}

        {/* SVG Avatar Canvas (click to tap/poke!) */}
        <div
          onClick={(e) => {
            if (!activeHandle) {
              const rect = stageRef.current?.getBoundingClientRect();
              if (rect) {
                const rx = clamp(((e.clientX - rect.left) / rect.width) * 2 - 1, -1, 1);
                const ry = clamp(((e.clientY - rect.top) / rect.height) * 2 - 1, -1, 1);
                setRippleOrigin({ x: rx, y: ry, startedAtMs: environmentTimeMs || performance.now() });
              }
              if (onTapAvatar) onTapAvatar();
            }
          }}
          title="Click to tap / poke avatar"
          style={
            applyAvatarLightingFilter && lightingFrame && lightingFrame.rimAlpha > 0.01
              ? { filter: 'url(#habitat-avatar-fx)' }
              : undefined
          }
          className="relative z-10 w-full max-w-[440px] h-[440px] sm:h-[460px] flex items-end justify-center mt-auto cursor-pointer"
        >
          <AvatarSvg
            profile={profile}
            frame={frame}
            voiceProfile={voiceProfile}
            showRig={showRig}
            showHandles={showHandles}
            onHandleDragStart={handleStartDrag}
            svgRef={svgRef}
          />
        </div>

        {/* Atmospheric foreground post-FX veil: bottom bounce wrap, vignette & optional scanlines */}
        {lightingProfile && lightingFrame?.enabled && (lightingFrame.tintAlpha > 0.005 || lightingFrame.vignetteAlpha > 0.01 || lightingFrame.scanlineAlpha > 0.005) && (
          <div
            aria-hidden="true"
            data-testid="habitat-post-fx"
            className="pointer-events-none absolute inset-0 z-[12] overflow-hidden"
          >
            {lightingFrame.tintAlpha > 0.005 && (
              <div
                className="absolute inset-0"
                style={{
                  background: `linear-gradient(180deg, ${lightingProfile.ambientTintColor} 0%, transparent 48%, ${lightingProfile.bounceColor} 100%)`,
                  opacity: Number((lightingFrame.tintAlpha * 0.9).toFixed(3)),
                  mixBlendMode: 'screen',
                }}
              />
            )}
            {lightingFrame.vignetteAlpha > 0.01 && (
              <div
                className="absolute inset-0"
                style={{
                  background: `radial-gradient(circle at 50% 44%, transparent 50%, ${lightingProfile.shadowColor} 108%)`,
                  opacity: Number(lightingFrame.vignetteAlpha.toFixed(3)),
                }}
              />
            )}
            {lightingFrame.scanlineAlpha > 0.005 && (
              <div
                className="absolute inset-0"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(to bottom, transparent 0px, transparent 3px, rgba(255,255,255,0.22) 3px, rgba(255,255,255,0.22) 4px)',
                  opacity: Number(lightingFrame.scanlineAlpha.toFixed(3)),
                }}
              />
            )}
          </div>
        )}

        {dragOver && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/45 text-sm font-medium text-white">
            Drop to apply onto {profile.name}
          </div>
        )}

        {/* Stage Overlay Utility Actions */}
        <div className="absolute bottom-3.5 left-2.5 right-2.5 sm:left-4 sm:right-4 z-10 flex items-center justify-between gap-1.5 sm:gap-2">
          <div className="flex items-center gap-1 sm:gap-1.5 min-w-0">
            <button
              type="button"
              onClick={onToggleRig}
              aria-pressed={showRig}
              className={`inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1.5 rounded-lg text-[11px] sm:text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                showRig
                  ? 'bg-[var(--accent)] border-[var(--accent)] text-white'
                  : 'bg-[#12151b]/85 border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              Rig
            </button>
            <button
              type="button"
              onClick={onToggleHandles}
              aria-pressed={showHandles}
              className={`inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1.5 rounded-lg text-[11px] sm:text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                showHandles
                  ? 'bg-[var(--accent)] border-[var(--accent)] text-white'
                  : 'bg-[#12151b]/85 border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Move className="w-3.5 h-3.5" />
              Sculpt
            </button>
            {onToggleHabitatBackdrop && (
              <button
                type="button"
                onClick={onToggleHabitatBackdrop}
                aria-pressed={showHabitatBackdrop}
                className={`inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1.5 rounded-lg text-[11px] sm:text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  showHabitatBackdrop
                    ? 'bg-[var(--accent)] border-[var(--accent)] text-white'
                    : 'bg-[#12151b]/85 border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                Habitat
              </button>
            )}
            {onToggleAmbientAudio && (
              <button
                type="button"
                onClick={onToggleAmbientAudio}
                aria-pressed={ambientAudioEnabled}
                aria-label={ambientAudioEnabled ? 'Disable ambient audio' : 'Enable ambient audio'}
                className={`inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1.5 rounded-lg text-[11px] sm:text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  ambientAudioEnabled
                    ? 'bg-[var(--accent)] border-[var(--accent)] text-white'
                    : 'bg-[#12151b]/85 border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {ambientAudioEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                <span className="hidden sm:inline">Audio</span>
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={onToggleSpeak}
            className={`inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isSpeaking
                ? 'bg-[#c94a4a] border-[#c94a4a] text-white'
                : 'bg-[var(--accent)] border-[var(--accent)] text-white hover:bg-[var(--accent-hover)]'
            }`}
          >
            {isSpeaking ? <Square className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {isSpeaking ? 'Stop' : 'Speak'}
          </button>
        </div>
      </div>

      {/* Emotion & Gesture Controls */}
      <div className="grid grid-cols-1 gap-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-panel)] p-3.5">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Emotion state">
          <span className="text-[11px] font-medium text-[var(--text-muted)] mr-1.5 whitespace-nowrap">
            Emotion
          </span>
          {EMOTIONS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onEmotionChange(item.id)}
              aria-pressed={emotion === item.id}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                emotion === item.id
                  ? 'bg-[var(--accent)] text-white'
                  : 'bg-[var(--surface-elevated)] text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Trigger gesture">
          <span className="text-[11px] font-medium text-[var(--text-muted)] mr-1.5 whitespace-nowrap">
            Gesture
          </span>
          {QUICK_GESTURES.map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => onTriggerGesture(g.id)}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                frame.activeGesture === g.id
                  ? 'bg-[var(--accent-soft)] text-[#90b8fb] border border-[var(--accent)]/50'
                  : 'bg-[var(--surface-elevated)] text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)] border border-transparent'
              }`}
            >
              {g.label}
            </button>
          ))}
        </div>

        <EmotionInterpolationBar
          speciesName={activeSpecies.name}
          speciesDefaultDurationMs={speciesDefaultInterp.durationMs}
          speciesDefaultEasing={speciesDefaultInterp.easing}
          durationMs={interpolationDurationMs}
          easing={interpolationEasing}
          snapshot={interpolationSnapshot}
          isTestingSequence={isTestingTransition}
          onDurationChange={onInterpolationDurationChange}
          onEasingChange={onInterpolationEasingChange}
          onResetToSpeciesDefault={onResetInterpolationToSpecies}
          onToggleTestSequence={onToggleTestTransition}
        />
      </div>

      {/* Drag-and-Drop Parameter Tokens */}
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-panel)] p-3.5">
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)]">
            <Hand className="w-3.5 h-3.5 text-[var(--text-muted)]" />
            Drag onto canvas or click to apply
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {DRAG_TOKENS.map((t) => (
            <button
              key={t.token}
              type="button"
              draggable
              onDragStart={(e) => {
                e.dataTransfer.setData('text/plain', t.token);
              }}
              onClick={() => onDropToken(t.token)}
              title={`Apply ${t.kind}: ${t.label}`}
              className="px-2.5 py-1 rounded-md border border-[var(--border-subtle)] bg-[var(--surface-elevated)] text-[11px] font-medium text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] active:cursor-grabbing cursor-grab transition-colors whitespace-nowrap shrink-0"
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Saved Archetype Strip */}
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-panel)] p-3.5">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <span className="text-xs font-medium text-[var(--text-secondary)]">
            Characters ({profiles.length})
          </span>
          <button
            type="button"
            onClick={onCloneProfile}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-elevated)] transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Duplicate
          </button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {profiles.map((item) => {
            const active = item.id === profile.id;
            const canDelete = profiles.length > 1 && !['sora-anime', 'julian-realistic', 'miro-abstract', 'kip-pixel'].includes(item.id);
            return (
              <div
                key={item.id}
                className={`group flex items-center justify-between gap-1 rounded-lg border px-2.5 py-2 transition-colors ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                    : 'border-[var(--border-subtle)] bg-[var(--surface-elevated)] hover:border-[var(--border-strong)]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelectProfile(item.id)}
                  className="flex items-center gap-2 min-w-0 text-left flex-1 cursor-pointer"
                >
                  <span
                    className="w-3 h-3 rounded-full shrink-0 border border-white/15"
                    style={{ backgroundColor: item.visual.palette.primaryCloth }}
                    aria-hidden="true"
                  />
                  <span className="min-w-0">
                    <span className="block text-xs font-semibold text-[var(--text-primary)] truncate">
                      {item.name}
                    </span>
                    <span className="block text-[11px] text-[var(--text-muted)] capitalize truncate">
                      {item.visual.style}
                    </span>
                  </span>
                </button>
                {canDelete && (
                  <button
                    type="button"
                    aria-label={`Delete ${item.name}`}
                    onClick={() => onDeleteProfile(item.id)}
                    className="p-1 rounded text-[var(--text-muted)] hover:text-[#ef7373] transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
