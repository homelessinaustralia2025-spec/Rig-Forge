import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Download } from 'lucide-react';
import { AvatarStage } from './components/AvatarStage';
import { BehaviorPanel } from './components/BehaviorPanel';
import { EnvironmentPanel } from './components/EnvironmentPanel';
import { ExportPanel } from './components/ExportPanel';
import { InteractionPanel } from './components/InteractionPanel';
import { PersonalityPanel } from './components/PersonalityPanel';
import { PropsPanel } from './components/PropsPanel';
import { SpeciesPanel } from './components/SpeciesPanel';
import { SpeechPanel } from './components/SpeechPanel';
import { StudioPanel } from './components/StudioPanel';
import { VoiceLayer } from './components/VoiceLayer';
import { VoicePanel } from './components/VoicePanel';
import {
  BehaviorEngine,
  generateBehaviorProfile,
  randomizeBehaviorProfile,
} from './engine/behaviorEngine';
import { AmbientAudioEngine } from './engine/ambientAudioEngine';
import {
  getDefaultEnvironmentForSpecies,
  randomizeEnvironment,
} from './engine/environmentEngine';
import {
  DEFAULT_SPRING_PHYSICS_CONFIG,
  getSpeciesSpringProfile,
  resolveSpringPhysicsConfig,
  SpringPhysicsEngine,
} from './engine/springPhysics';
import {
  DEFAULT_EQUIPPED_PROPS,
  resolveEquippedProps,
} from './engine/propsEngine';
import {
  GazeReactiveEngine,
  resolveGazeConfig,
} from './engine/gazeEngine';
import {
  applyAffinityEvent,
  computeMoodBaseline,
  createDefaultAffinityState,
  resolveAffinityState,
  type AffinityEventType,
} from './engine/affinityEngine';
import {
  DirectorEngine,
  getSceneDefaultForSpecies,
  resolveDirectorScene,
} from './engine/directorEngine';
import {
  InteractionEngine,
  type InteractionLogEntry,
  type InteractionType,
} from './engine/interactionEngine';
import { buildCadenceSpeechPlan, SpeechEngine } from './engine/speechEngine';
import { resolveVoiceProfile, type VoiceProfile } from './engine/voiceProfiles';
import {
  computeTransitionEmotionWeights,
  EmotionInterpolator,
  pickRandomEmotionPair,
} from './engine/emotionInterpolator';
import {
  createEmotionMachine,
  tickEmotionMachine,
  toCoreEmotion,
  transitionEmotionByChat,
  transitionEmotionDirect,
} from './engine/emotionStateMachine';
import { buildStandaloneHtmlBundle } from './engine/exporter';
import {
  BUILTIN_PROFILES,
  cloneProfile,
  DEFAULT_DEMO_SCRIPT,
  DEFAULT_GESTURES,
  DEFAULT_TONE_SHIFTS,
  PALETTE_PRESETS,
} from './engine/presets';
import { createRigMemory, stepRigFrame } from './engine/rigEngine';
import {
  createProfileFromSpecies,
  getEffectiveSpecies,
  getSpeciesInterpolation,
} from './engine/species';
import {
  analyzeAudioBands,
  buildSpeechPlan,
  computeEffectiveVoiceParams,
  sampleSpeechPlanAt,
} from './engine/speechSync';
import type {
  AccessoryType,
  AffinityState,
  ArtStyle,
  AvatarProfile,
  BehaviorProfile,
  BehaviorSnapshot,
  ClothingStyle,
  CoreEmotionState,
  DirectorCue,
  DirectorScene,
  DirectorSnapshot,
  EmotionId,
  EmotionInterpolationSnapshot,
  EmotionMachineState,
  GazeReactiveConfig,
  GazeSnapshot,
  GestureId,
  InterpolationEasing,
  ReactionRule,
  RigFrameState,
  SpeciesDefinition,
  SpeechPlan,
  SpringPhysicsConfig,
  VisemeId,
} from './engine/types';

type WorkbenchTab =
  | 'studio'
  | 'species'
  | 'props'
  | 'behavior'
  | 'voice'
  | 'interact'
  | 'habitat'
  | 'personality'
  | 'speech'
  | 'export';

const STORAGE_KEY = 'rigforge_profiles_v1';
const SPECIES_STORAGE_KEY = 'rigforge_custom_species_v1';
const VOICE_OVERRIDES_STORAGE_KEY = 'rigforge_voice_overrides_v1';
const DIRECTOR_SCENES_STORAGE_KEY = 'rigforge_director_scenes_v1';

function loadDirectorScenes(): Record<string, DirectorScene> {
  try {
    const raw = localStorage.getItem(DIRECTOR_SCENES_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, DirectorScene>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function loadVoiceOverrides(): Record<string, Partial<VoiceProfile>> {
  try {
    const raw = localStorage.getItem(VOICE_OVERRIDES_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, Partial<VoiceProfile>>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function migrateProfile(profile: AvatarProfile): AvatarProfile {
  const existingGestureIds = new Set(profile.movement.gestures.map((g) => g.id));
  const missingGestures = DEFAULT_GESTURES.filter((g) => !existingGestureIds.has(g.id)).map((g) => ({
    ...g,
    keyframes: g.keyframes.map((k) => ({ ...k })),
  }));
  return {
    ...profile,
    movement: {
      ...profile.movement,
      gestures: [...profile.movement.gestures, ...missingGestures],
    },
    voice: {
      ...profile.voice,
      toneShifts: {
        ...DEFAULT_TONE_SHIFTS,
        ...profile.voice.toneShifts,
      },
    },
  };
}

function loadCustomSpecies(): SpeciesDefinition[] {
  try {
    const raw = localStorage.getItem(SPECIES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SpeciesDefinition[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadInitialProfiles(): AvatarProfile[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return BUILTIN_PROFILES.map(cloneProfile);
    const parsed = JSON.parse(raw) as AvatarProfile[];
    if (Array.isArray(parsed) && parsed.length > 0 && parsed[0].visual) {
      const migrated = parsed.map(migrateProfile);
      const existingIds = new Set(migrated.map((p) => p.id));
      const newBuiltins = BUILTIN_PROFILES.filter(
        (b) => b.visual.species && b.visual.species.bodyPlan !== 'humanoid' && !existingIds.has(b.id)
      ).map(cloneProfile);
      return [...migrated, ...newBuiltins];
    }
  } catch {
    // Fallback to built-in profiles if storage is unavailable
  }
  return BUILTIN_PROFILES.map(cloneProfile);
}

const NAV_TABS: Array<{ id: WorkbenchTab; label: string }> = [
  { id: 'studio', label: 'Studio' },
  { id: 'species', label: 'Species' },
  { id: 'props', label: 'Props' },
  { id: 'behavior', label: 'Behavior' },
  { id: 'voice', label: 'Voice' },
  { id: 'interact', label: 'Interact' },
  { id: 'habitat', label: 'Habitat' },
  { id: 'personality', label: 'Personality' },
  { id: 'speech', label: 'Speech' },
  { id: 'export', label: 'Export' },
];

export default function App() {
  const [profiles, setProfiles] = useState<AvatarProfile[]>(() => loadInitialProfiles());
  const [customSpecies, setCustomSpecies] = useState<SpeciesDefinition[]>(() => loadCustomSpecies());
  const [activeId, setActiveId] = useState<string>(() => {
    const list = loadInitialProfiles();
    return list.find((p) => p.id === 'pip-frog')?.id ?? list[0].id;
  });
  const [activeTab, setActiveTab] = useState<WorkbenchTab>('studio');
  const [showRig, setShowRig] = useState(false);
  const [showHandles, setShowHandles] = useState(false);
  const [emotion, setEmotion] = useState<EmotionId>(() => {
    const list = loadInitialProfiles();
    const initial = list.find((p) => p.id === 'pip-frog') ?? list[0];
    return initial.personality.defaultEmotion;
  });
  const [emotionMachine, setEmotionMachine] = useState<EmotionMachineState>(() => {
    const list = loadInitialProfiles();
    const initial = list.find((p) => p.id === 'pip-frog') ?? list[0];
    return createEmotionMachine(
      toCoreEmotion(initial.personality.defaultEmotion),
      typeof performance !== 'undefined' ? performance.now() : 0,
      true
    );
  });
  const [script, setScript] = useState(DEFAULT_DEMO_SCRIPT);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [activeSentenceIndex, setActiveSentenceIndex] = useState<number | null>(null);
  const [previewViseme, setPreviewViseme] = useState<VisemeId | null>(null);
  const [micActive, setMicActive] = useState(false);
  const [micError, setMicError] = useState('');
  const [audioAmplitude, setAudioAmplitude] = useState(0);
  const [notice, setNotice] = useState('');
  const [isTestingTransition, setIsTestingTransition] = useState(false);
  const [voiceOverrides, setVoiceOverrides] = useState<Record<string, Partial<VoiceProfile>>>(() =>
    loadVoiceOverrides()
  );
  const [activeChunkText, setActiveChunkText] = useState('');
  const [interactionIntensity, setInteractionIntensity] = useState(90);
  const [interactionLog, setInteractionLog] = useState<InteractionLogEntry[]>([]);
  const [lastInteractionLabel, setLastInteractionLabel] = useState('');
  const [showHabitatBackdrop, setShowHabitatBackdrop] = useState(true);
  const [environmentTimeMs, setEnvironmentTimeMs] = useState(0);
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [audioMuted, setAudioMuted] = useState(false);
  const [audioVolume, setAudioVolume] = useState(55);
  const [audioPresenceActive, setAudioPresenceActive] = useState(false);
  const speechEngineRef = useRef<SpeechEngine>(new SpeechEngine());
  const interactionEngineRef = useRef<InteractionEngine>(new InteractionEngine(90));
  const ambientAudioRef = useRef<AmbientAudioEngine>(new AmbientAudioEngine());
  const springPhysicsRef = useRef<SpringPhysicsEngine>(
    new SpringPhysicsEngine(getEffectiveSpecies(loadInitialProfiles().find((p) => p.id === 'pip-frog') ?? loadInitialProfiles()[0]))
  );
  const gazeEngineRef = useRef<GazeReactiveEngine>(
    new GazeReactiveEngine(getEffectiveSpecies(loadInitialProfiles().find((p) => p.id === 'pip-frog') ?? loadInitialProfiles()[0]))
  );
  const [gazeSnapshot, setGazeSnapshot] = useState<GazeSnapshot>({
    gazeX: 0,
    gazeY: 0,
    headLeadX: 0,
    headLeadY: 0,
    mode: 'idle',
    pupilDilation: 0,
    audioLevel: 0,
    audioPeak: false,
    saccadeCount: 0,
    blinkTriggered: false,
  });
  const [directorScenes, setDirectorScenes] = useState<Record<string, DirectorScene>>(() =>
    loadDirectorScenes()
  );
  const directorEngineRef = useRef<DirectorEngine>(new DirectorEngine());
  const [directorSnapshot, setDirectorSnapshot] = useState<DirectorSnapshot>(() =>
    directorEngineRef.current.getSnapshot()
  );
  const executeDirectorCueRef = useRef<((cue: DirectorCue) => void) | null>(null);

  const activeProfile = useMemo(
    () => profiles.find((p) => p.id === activeId) ?? profiles[0],
    [profiles, activeId]
  );

  const activeEnvironment = useMemo(
    () =>
      activeProfile.environment ??
      getDefaultEnvironmentForSpecies(getEffectiveSpecies(activeProfile).id, activeProfile.id),
    [activeProfile]
  );

  const activeSpeciesObj = useMemo(() => getEffectiveSpecies(activeProfile), [activeProfile]);
  const activeAffinity = useMemo(
    () => resolveAffinityState(activeProfile, activeSpeciesObj),
    [activeProfile, activeSpeciesObj]
  );
  const activeMoodBaseline = useMemo(
    () => computeMoodBaseline(activeAffinity),
    [activeAffinity]
  );
  const activeDirectorScene = useMemo(
    () =>
      resolveDirectorScene(
        directorScenes[activeProfile.id] ?? getSceneDefaultForSpecies(activeSpeciesObj.id)
      ),
    [directorScenes, activeProfile.id, activeSpeciesObj.id]
  );

  const initialSpeciesInterp = getSpeciesInterpolation(getEffectiveSpecies(activeProfile));
  const [interpDurationMs, setInterpDurationMs] = useState<number>(initialSpeciesInterp.durationMs);
  const [interpEasing, setInterpEasing] = useState<InterpolationEasing>(initialSpeciesInterp.easing);

  // Refs for low-overhead animation loop without tearing down RAF on state changes
  const svgRef = useRef<SVGSVGElement | null>(null);
  const profileRef = useRef<AvatarProfile>(activeProfile);
  const emotionRef = useRef<EmotionId>(emotion);
  const emotionMachineRef = useRef<EmotionMachineState>(emotionMachine);
  const gestureRef = useRef<{ id: GestureId; startMs: number }>({ id: 'none', startMs: 0 });
  const pointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const pointerActiveRef = useRef<boolean>(false);
  const dispatchInteractionRef = useRef<
    ((type: InteractionType, options?: { note?: string; specificReactionId?: string; triggerGestureToo?: boolean; showToast?: boolean }) => void) | null
  >(null);
  const speechRef = useRef<{
    plan: SpeechPlan | null;
    startMs: number;
    lastSentenceIndex: number;
  }>({ plan: null, startMs: 0, lastSentenceIndex: -1 });
  const previewVisemeRef = useRef<VisemeId | null>(null);
  const rigMemoryRef = useRef(createRigMemory(activeProfile.personality.defaultEmotion));
  const interpolatorRef = useRef<EmotionInterpolator>(
    new EmotionInterpolator(
      activeProfile.personality.defaultEmotion,
      initialSpeciesInterp,
      typeof performance !== 'undefined' ? performance.now() : 0
    )
  );
  const testTimerRef = useRef<number | null>(null);
  const lastSpeciesKeyRef = useRef<string>(
    `${getEffectiveSpecies(activeProfile).id}:${initialSpeciesInterp.durationMs}:${initialSpeciesInterp.easing}:${initialSpeciesInterp.morphScale}`
  );
  const [interpSnapshot, setInterpSnapshot] = useState<EmotionInterpolationSnapshot>(() =>
    interpolatorRef.current.getSnapshot()
  );
  const initialBehaviorProfile = useMemo(
    () => generateBehaviorProfile(getEffectiveSpecies(activeProfile), { presetId: activeProfile.id }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );
  const behaviorEngineRef = useRef<BehaviorEngine>(
    new BehaviorEngine(initialBehaviorProfile, {
      intensity: 85,
      paused: false,
      nowMs: typeof performance !== 'undefined' ? performance.now() : 0,
    })
  );
  const [behaviorProfile, setBehaviorProfile] = useState<BehaviorProfile>(initialBehaviorProfile);
  const [behaviorSnapshot, setBehaviorSnapshot] = useState<BehaviorSnapshot>(() =>
    behaviorEngineRef.current.getSnapshot()
  );
  const lastBehaviorKeyRef = useRef<string>(`${activeProfile.id}:${getEffectiveSpecies(activeProfile).id}`);
  const micRef = useRef<{
    stream: MediaStream | null;
    ctx: AudioContext | null;
    analyser: AnalyserNode | null;
    bins: Uint8Array<ArrayBuffer> | null;
  }>({ stream: null, ctx: null, analyser: null, bins: null });

  const [frame, setFrame] = useState<RigFrameState>(() =>
    stepRigFrame(
      activeProfile,
      {
        timeMs: 0,
        emotion: activeProfile.personality.defaultEmotion,
        interpolatedPose: interpolatorRef.current.getState(),
        gestureId: 'none',
        gestureStartMs: 0,
        pointerX: 0,
        pointerY: 0,
        isSpeaking: false,
        viseme: 'rest',
        audioOpenness: 0,
      },
      createRigMemory(activeProfile.personality.defaultEmotion)
    )
  );

  useEffect(() => {
    profileRef.current = activeProfile;
  }, [activeProfile]);

  useEffect(() => {
    emotionRef.current = emotion;
  }, [emotion]);

  useEffect(() => {
    emotionMachineRef.current = emotionMachine;
  }, [emotionMachine]);

  useEffect(() => {
    previewVisemeRef.current = previewViseme;
  }, [previewViseme]);

  // Auto-apply species-specific interpolation overrides when switching species or editing overrides
  useEffect(() => {
    const sp = getEffectiveSpecies(activeProfile);
    const spInterp = getSpeciesInterpolation(sp);
    const nextKey = `${sp.id}:${spInterp.durationMs}:${spInterp.easing}:${spInterp.morphScale}`;
    if (nextKey !== lastSpeciesKeyRef.current) {
      lastSpeciesKeyRef.current = nextKey;
      interpolatorRef.current.applySpeciesOverride(spInterp);
      setInterpDurationMs(spInterp.durationMs);
      setInterpEasing(spInterp.easing);
      setInterpSnapshot(interpolatorRef.current.getSnapshot());
    }

    const behKey = `${activeProfile.id}:${sp.id}`;
    if (behKey !== lastBehaviorKeyRef.current) {
      lastBehaviorKeyRef.current = behKey;
      const nextBeh = generateBehaviorProfile(sp, { presetId: activeProfile.id });
      const now = typeof performance !== 'undefined' ? performance.now() : 0;
      behaviorEngineRef.current.setProfile(nextBeh, now);
      setBehaviorProfile(nextBeh);
      setBehaviorSnapshot(behaviorEngineRef.current.getSnapshot());
    }
    springPhysicsRef.current.setSpecies(sp);
    gazeEngineRef.current.setSpecies(sp);
    directorEngineRef.current.setScene(
      resolveDirectorScene(
        directorScenes[activeProfile.id] ?? getSceneDefaultForSpecies(sp.id)
      )
    );
    setDirectorSnapshot(directorEngineRef.current.getSnapshot());
  }, [activeProfile, directorScenes]);

  // Persist profiles & custom species locally
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profiles));
    } catch {
      // Ignore quota errors in restricted browsing contexts
    }
  }, [profiles]);

  useEffect(() => {
    try {
      localStorage.setItem(SPECIES_STORAGE_KEY, JSON.stringify(customSpecies));
    } catch {
      // Ignore quota errors in restricted browsing contexts
    }
  }, [customSpecies]);

  useEffect(() => {
    try {
      localStorage.setItem(VOICE_OVERRIDES_STORAGE_KEY, JSON.stringify(voiceOverrides));
    } catch {
      // Ignore quota errors in restricted browsing contexts
    }
  }, [voiceOverrides]);

  useEffect(() => {
    try {
      localStorage.setItem(DIRECTOR_SCENES_STORAGE_KEY, JSON.stringify(directorScenes));
    } catch {
      // Ignore quota errors in restricted browsing contexts
    }
  }, [directorScenes]);

  const showNotice = useCallback((msg: string) => {
    setNotice(msg);
    window.setTimeout(() => {
      setNotice((curr) => (curr === msg ? '' : curr));
    }, 2600);
  }, []);

  const triggerGesture = useCallback((gestureId: GestureId) => {
    gestureRef.current = { id: gestureId, startMs: performance.now() };
    if (gestureId !== 'none') {
      springPhysicsRef.current.triggerJolt(gestureId === 'bounce' || gestureId === 'recoil' ? 1.15 : 0.72, gestureId === 'tilt' ? -1 : 1);
    }
  }, []);

  const stopSpeech = useCallback(() => {
    speechRef.current = { plan: null, startMs: 0, lastSentenceIndex: -1 };
    speechEngineRef.current.stop();
    setIsSpeaking(false);
    setActiveSentenceIndex(null);
    setActiveChunkText('');
  }, []);

  const dispatchInteraction = useCallback(
    (
      type: InteractionType,
      options?: { note?: string; specificReactionId?: string; triggerGestureToo?: boolean; showToast?: boolean }
    ) => {
      const now = performance.now();
      const sp = getEffectiveSpecies(profileRef.current);
      const res = interactionEngineRef.current.dispatch(sp, type, now, {
        note: options?.note,
        specificReactionId: options?.specificReactionId,
      });
      behaviorEngineRef.current.injectInteractionOverride(res.overrideActions, now);
      setBehaviorSnapshot(behaviorEngineRef.current.update(now));
      springPhysicsRef.current.triggerInteractionImpulse(type);
      const currProf = profileRef.current;
      const curAff = resolveAffinityState(currProf, sp);
      const affEvent: AffinityEventType =
        type === 'tap' ? 'tap' : type === 'voiceCommand' ? 'voiceCommand' : type === 'surprise' ? 'surprise' : 'chatNeutral';
      if (curAff.enabled && type !== 'idleBoredom') {
        const nextAff = applyAffinityEvent(curAff, affEvent, sp);
        setProfiles((prev) =>
          prev.map((p) => (p.id === currProf.id ? { ...p, affinity: nextAff, updatedAt: nextAff.lastUpdatedAt } : p))
        );
      }
      setInteractionLog([...interactionEngineRef.current.getLog()]);
      setLastInteractionLabel(res.entry.reactionLabel);
      if (options?.triggerGestureToo && res.suggestedGesture && res.suggestedGesture !== 'none') {
        triggerGesture(res.suggestedGesture);
      }
      if (options?.showToast) {
        showNotice(`${sp.name}: ${res.entry.reactionLabel}`);
      }
      return res;
    },
    [showNotice, triggerGesture]
  );

  useEffect(() => {
    dispatchInteractionRef.current = dispatchInteraction;
  }, [dispatchInteraction]);

  const handleInteractionIntensityChange = useCallback((value: number) => {
    interactionEngineRef.current.setIntensity(value);
    setInteractionIntensity(interactionEngineRef.current.getIntensity());
  }, []);

  const handleClearInteractionLog = useCallback(() => {
    interactionEngineRef.current.clearLog();
    setInteractionLog([]);
    setLastInteractionLabel('');
  }, []);

  const playSpeechText = useCallback(
    (textToSpeak: string, forcedEmotion?: EmotionId, customVoice?: VoiceProfile) => {
      const cleaned = textToSpeak.trim();
      if (!cleaned) return;
      stopSpeech();

      const currProfile = profileRef.current;
      const sp = getEffectiveSpecies(currProfile);
      const activeVoice =
        customVoice ?? resolveVoiceProfile(sp.id, currProfile.id, voiceOverrides[currProfile.id]);
      const plan = buildCadenceSpeechPlan(cleaned, activeVoice);
      speechRef.current = {
        plan,
        startMs: performance.now(),
        lastSentenceIndex: -1,
      };
      setIsSpeaking(true);
      dispatchInteraction('voiceCommand', { note: cleaned.slice(0, 28) });

      if (forcedEmotion) {
        setEmotion(forcedEmotion);
        emotionRef.current = forcedEmotion;
        interpolatorRef.current.setTarget(forcedEmotion, performance.now());
        setInterpSnapshot(interpolatorRef.current.getSnapshot());
        const res = transitionEmotionDirect(
          emotionMachineRef.current,
          toCoreEmotion(forcedEmotion),
          performance.now(),
          { source: 'chat', inputPreview: cleaned }
        );
        emotionMachineRef.current = res.state;
        setEmotionMachine(res.state);
      }

      speechEngineRef.current.speak(cleaned, activeVoice, {
        onChunkStart: (_idx, chunk) => {
          setActiveChunkText(chunk.text);
        },
        onEnd: () => {
          setActiveChunkText('');
        },
      });
    },
    [dispatchInteraction, stopSpeech, voiceOverrides]
  );

  const executeDirectorCue = useCallback(
    (cue: DirectorCue) => {
      const now = performance.now();
      setEmotion(cue.emotion);
      emotionRef.current = cue.emotion;
      interpolatorRef.current.setTarget(cue.emotion, now);
      setInterpSnapshot(interpolatorRef.current.getSnapshot());
      const fsmRes = transitionEmotionDirect(
        emotionMachineRef.current,
        toCoreEmotion(cue.emotion),
        now,
        {
          source: 'rule',
          inputPreview: `Director: ${cue.label}`,
          gestureOverride: cue.gesture,
        }
      );
      emotionMachineRef.current = fsmRes.state;
      setEmotionMachine(fsmRes.state);
      if (cue.gesture !== 'none') {
        triggerGesture(cue.gesture);
      }
      if (cue.joltPhysics) {
        springPhysicsRef.current.triggerJolt(1.15, 1);
      }
      if (cue.audioBurst) {
        ambientAudioRef.current.triggerBurst();
      }
      if (cue.line.trim()) {
        playSpeechText(cue.line, cue.emotion);
      }
    },
    [playSpeechText, triggerGesture]
  );

  useEffect(() => {
    executeDirectorCueRef.current = executeDirectorCue;
  }, [executeDirectorCue]);

  // Sync active habitat environment into live procedural audio engine
  useEffect(() => {
    ambientAudioRef.current.setEnvironment(activeEnvironment);
  }, [activeEnvironment]);

  const handleToggleAmbientAudio = useCallback(() => {
    if (audioEnabled) {
      ambientAudioRef.current.stop();
      setAudioEnabled(false);
      showNotice('Stopped ambient habitat audio');
      return;
    }
    ambientAudioRef.current.setVolume(audioVolume);
    ambientAudioRef.current.setMuted(audioMuted);
    const ok = ambientAudioRef.current.start(activeEnvironment);
    setAudioEnabled(ok);
    if (ok) {
      showNotice(`Ambient audio on (${activeEnvironment.habitat_dna})`);
    } else {
      showNotice('Web Audio is unavailable in this browser');
    }
  }, [activeEnvironment, audioEnabled, audioMuted, audioVolume, showNotice]);

  const handleToggleAudioMute = useCallback(() => {
    setAudioMuted((prev) => {
      const next = !prev;
      ambientAudioRef.current.setMuted(next);
      return next;
    });
  }, []);

  const handleAudioVolumeChange = useCallback((value: number) => {
    setAudioVolume(value);
    ambientAudioRef.current.setVolume(value);
  }, []);

  const handleTestAudioBurst = useCallback(() => {
    if (!audioEnabled) {
      ambientAudioRef.current.setVolume(audioVolume);
      ambientAudioRef.current.setMuted(false);
      setAudioMuted(false);
      const ok = ambientAudioRef.current.start(activeEnvironment);
      setAudioEnabled(ok);
      if (!ok) return;
    }
    const label = ambientAudioRef.current.triggerBurst();
    if (label) showNotice(`Audio burst: ${label}`);
  }, [activeEnvironment, audioEnabled, audioVolume, showNotice]);

  // Stop speech, ambient audio, test sequence & mic cleanly on unmount
  useEffect(() => {
    return () => {
      stopSpeech();
      ambientAudioRef.current.dispose();
      if (testTimerRef.current !== null) {
        window.clearTimeout(testTimerRef.current);
      }
      if (micRef.current.stream) {
        micRef.current.stream.getTracks().forEach((t) => t.stop());
      }
      if (micRef.current.ctx) {
        micRef.current.ctx.close().catch(() => {});
      }
    };
  }, [stopSpeech]);

  // Core lightweight 2D rigging & behavior tree loop (~30 FPS cap for low-end hardware)
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let lastPushMs = 0;

    const tick = (nowMs: number) => {
      rafId = requestAnimationFrame(tick);
      const minInterval = speechRef.current.plan || micRef.current.analyser ? 33 : 50;
      if (nowMs - lastPushMs < minInterval) return;
      lastPushMs = nowMs;

      // Speech plan clock
      let speakingNow = false;
      let activeViseme: VisemeId = previewVisemeRef.current ?? 'rest';
      let audioOpen = previewVisemeRef.current ? 0.55 : 0;

      const sRef = speechRef.current;
      if (sRef.plan) {
        const elapsed = nowMs - sRef.startMs;
        const sample = sampleSpeechPlanAt(sRef.plan, elapsed);
        if (sample.active) {
          speakingNow = true;
          activeViseme = sample.viseme;
          audioOpen = sample.openness;

          if (sample.sentence && sample.sentence.index !== sRef.lastSentenceIndex) {
            sRef.lastSentenceIndex = sample.sentence.index;
            setActiveSentenceIndex(sample.sentence.index);
            setEmotion(sample.sentence.emotion);
            emotionRef.current = sample.sentence.emotion;
            interpolatorRef.current.setTarget(sample.sentence.emotion, nowMs);
            const fsmRes = transitionEmotionDirect(
              emotionMachineRef.current,
              toCoreEmotion(sample.sentence.emotion),
              nowMs,
              {
                source: 'chat',
                inputPreview: sample.sentence.text,
                gestureOverride: sample.sentence.gesture,
              }
            );
            emotionMachineRef.current = fsmRes.state;
            setEmotionMachine(fsmRes.state);
            if (sample.sentence.gesture !== 'none') {
              gestureRef.current = { id: sample.sentence.gesture, startMs: nowMs };
            }
          }
        } else {
          speechRef.current = { plan: null, startMs: 0, lastSentenceIndex: -1 };
          setIsSpeaking(false);
          setActiveSentenceIndex(null);
        }
      }

      // Live local microphone analysis hook
      let liveAudioAmp = 0;
      if (micRef.current.analyser && micRef.current.bins) {
        micRef.current.analyser.getByteFrequencyData(micRef.current.bins);
        const analysis = analyzeAudioBands(micRef.current.bins);
        liveAudioAmp = analysis.amplitude;
        setAudioAmplitude(analysis.amplitude);
        if (!speakingNow && analysis.amplitude >= 0.05) {
          speakingNow = true;
          activeViseme = analysis.viseme;
          audioOpen = analysis.openness;
        }
      }

      // Emotion state machine auto-decay check (settles to affinity baseline when enabled)
      const currSp = getEffectiveSpecies(profileRef.current);
      const currAff = resolveAffinityState(profileRef.current, currSp);
      const currBaseline = computeMoodBaseline(currAff);
      if (!speakingNow) {
        const decayRes = tickEmotionMachine(
          emotionMachineRef.current,
          nowMs,
          currBaseline.baselineEmotion
        );
        if (decayRes.transitioned) {
          emotionMachineRef.current = decayRes.state;
          emotionRef.current = decayRes.state.current;
          interpolatorRef.current.setTarget(decayRes.state.current, nowMs);
          setEmotionMachine(decayRes.state);
          setEmotion(decayRes.state.current);
        }
      }

      // Advance smooth EmotionInterpolator (supports seamless mid-transition interruption)
      if (prefersReduced) {
        interpolatorRef.current.snapTo(emotionRef.current, nowMs);
      }
      const interpolatedPose = interpolatorRef.current.update(nowMs);
      const snap = interpolatorRef.current.getSnapshot();
      const transitionWeights = computeTransitionEmotionWeights(
        snap.fromEmotion,
        snap.targetEmotion,
        snap.rawProgress
      );
      setInterpSnapshot(snap);

      // Advance autonomous additive BehaviorEngine (runs concurrently with active emotions)
      const behSnap = behaviorEngineRef.current.update(nowMs);
      setBehaviorSnapshot(behSnap);

      // Advance Director Scene Sequencer timeline
      const dirRes = directorEngineRef.current.update(nowMs);
      setDirectorSnapshot(dirRes.snapshot);
      if (dirRes.enteredCue) {
        executeDirectorCueRef.current?.(dirRes.enteredCue);
      }

      // Advance Gaze & Reactive Input engine (saccades, head lag, mic dilation, clap startle)
      const gazeCfg = resolveGazeConfig(profileRef.current);
      const gazeRes = gazeEngineRef.current.step({
        timeMs: nowMs,
        pointerX: pointerRef.current.x,
        pointerY: pointerRef.current.y,
        pointerActive: pointerActiveRef.current,
        audioAmplitude: liveAudioAmp,
        reducedMotion: prefersReduced,
        config: gazeCfg,
      });
      setGazeSnapshot(gazeRes.snapshot);
      if (gazeRes.audioPeakTriggered) {
        dispatchInteractionRef.current?.('surprise', {
          note: 'Audio peak startle',
          triggerGestureToo: true,
        });
      }

      const rawFrame = stepRigFrame(
        profileRef.current,
        {
          timeMs: nowMs,
          emotion: emotionRef.current,
          interpolatedPose,
          transitionWeights,
          gestureId: gestureRef.current.id,
          gestureStartMs: gestureRef.current.startMs,
          pointerX: pointerRef.current.x,
          pointerY: pointerRef.current.y,
          isSpeaking: speakingNow || Boolean(previewVisemeRef.current),
          viseme: activeViseme,
          audioOpenness: audioOpen,
          reducedMotion: prefersReduced,
          behavior: behSnap.offsets,
          gazeOverride: {
            x: gazeRes.gazeX,
            y: gazeRes.gazeY,
            headLeadX: gazeRes.headLeadX,
            headLeadY: gazeRes.headLeadY,
            pupilBonus: gazeRes.pupilBonus,
            earAlert: gazeRes.earAlert,
            breathLift: gazeRes.breathLift,
            forceBlink: gazeRes.forceBlink,
          },
          moodBaseline: {
            smileBias: currBaseline.smileBias,
            browBiasY: currBaseline.browBiasY,
            cheekBonus: currBaseline.cheekBonus,
            pupilBonus: currBaseline.pupilBonus,
            headTiltBias: currBaseline.headTiltBias,
          },
        },
        rigMemoryRef.current
      );

      const springCfg = prefersReduced
        ? { ...resolveSpringPhysicsConfig(profileRef.current), enabled: false }
        : resolveSpringPhysicsConfig(profileRef.current);
      const nextFrame = springPhysicsRef.current.step(rawFrame, nowMs, springCfg);

      setEnvironmentTimeMs(nowMs);
      setFrame(nextFrame);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const updateActiveProfile = useCallback((next: AvatarProfile) => {
    setProfiles((prev) => prev.map((p) => (p.id === next.id ? next : p)));
  }, []);

  const stopTestSequence = useCallback(() => {
    if (testTimerRef.current !== null) {
      window.clearTimeout(testTimerRef.current);
      testTimerRef.current = null;
    }
    setIsTestingTransition(false);
  }, []);

  const handleSelectProfile = (id: string) => {
    const found = profiles.find((p) => p.id === id);
    if (!found) return;
    stopSpeech();
    stopTestSequence();
    setActiveId(found.id);
    const spInterp = getSpeciesInterpolation(getEffectiveSpecies(found));
    const baseEm = found.personality.defaultEmotion;
    const now = performance.now();
    interpolatorRef.current.applySpeciesOverride(spInterp);
    interpolatorRef.current.setTarget(baseEm, now);
    setInterpDurationMs(spInterp.durationMs);
    setInterpEasing(spInterp.easing);
    setInterpSnapshot(interpolatorRef.current.getSnapshot());
    setEmotion(baseEm);
    emotionRef.current = baseEm;
    const resetMachine = createEmotionMachine(
      toCoreEmotion(baseEm),
      now,
      emotionMachineRef.current.autoDecay
    );
    emotionMachineRef.current = resetMachine;
    setEmotionMachine(resetMachine);
    triggerGesture('nod');
    showNotice(`Loaded ${found.name} (${spInterp.durationMs}ms · ${spInterp.easing})`);
  };

  const handleCloneProfile = () => {
    const copy = cloneProfile(activeProfile);
    copy.id = `custom-${Date.now()}`;
    copy.name = `${activeProfile.name} Copy`;
    copy.updatedAt = new Date().toISOString();
    setProfiles((prev) => [...prev, copy]);
    setActiveId(copy.id);
    showNotice(`Created ${copy.name}`);
  };

  const handleSpawnCreature = (species: SpeciesDefinition) => {
    const created = createProfileFromSpecies(activeProfile, species);
    created.environment = getDefaultEnvironmentForSpecies(species.id, created.id);
    setProfiles((prev) => [...prev, created]);
    setActiveId(created.id);
    triggerGesture('bounce');
    showNotice(`Spawned ${created.name} (${species.bodyPlan})`);
  };

  const handleSaveCustomSpecies = (species: SpeciesDefinition) => {
    setCustomSpecies((prev) => {
      const idx = prev.findIndex((s) => s.id === species.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = species;
        return next;
      }
      return [species, ...prev];
    });
  };

  const handleDeleteCustomSpecies = (id: string) => {
    setCustomSpecies((prev) => prev.filter((s) => s.id !== id));
    showNotice('Removed custom species');
  };

  const handleDeleteProfile = (id: string) => {
    const remaining = profiles.filter((p) => p.id !== id);
    if (remaining.length === 0) return;
    setProfiles(remaining);
    if (activeId === id) {
      setActiveId(remaining[0].id);
    }
  };

  const handleResetProfile = () => {
    const builtin = BUILTIN_PROFILES.find((b) => b.id === activeProfile.id);
    if (builtin) {
      updateActiveProfile(cloneProfile(builtin));
      showNotice(`Reset ${builtin.name} to defaults`);
    } else {
      updateActiveProfile({ ...cloneProfile(BUILTIN_PROFILES[0]), id: activeProfile.id, name: activeProfile.name });
      showNotice('Reset visual parameters');
    }
  };

  const handleDropToken = (token: string) => {
    const [kind, val] = token.split(':');
    if (!kind || !val) return;
    const next = cloneProfile(activeProfile);

    if (kind === 'style') {
      next.visual.style = val as ArtStyle;
      showNotice(`Switched style to ${val}`);
    } else if (kind === 'cloth') {
      next.visual.clothing = val as ClothingStyle;
      showNotice(`Equipped ${val}`);
    } else if (kind === 'acc') {
      next.visual.accessory = val as AccessoryType;
      showNotice(`Applied ${val === 'none' ? 'no accessory' : val}`);
    } else if (kind === 'palette') {
      const preset = PALETTE_PRESETS.find((p) => p.id === val);
      if (preset) {
        next.visual.palette = { ...preset.palette };
        showNotice(`Applied ${preset.name} palette`);
      }
    }
    updateActiveProfile(next);
    triggerGesture('bounce');
  };

  const handleTriggerReaction = (rule: ReactionRule) => {
    stopTestSequence();
    const now = performance.now();
    setEmotion(rule.emotion);
    emotionRef.current = rule.emotion;
    interpolatorRef.current.setTarget(rule.emotion, now);
    setInterpSnapshot(interpolatorRef.current.getSnapshot());
    const res = transitionEmotionDirect(
      emotionMachineRef.current,
      toCoreEmotion(rule.emotion),
      now,
      {
        source: 'rule',
        inputPreview: rule.pattern || rule.label,
        gestureOverride: rule.gesture,
      }
    );
    emotionMachineRef.current = res.state;
    setEmotionMachine(res.state);
    if (rule.gesture !== 'none') {
      triggerGesture(rule.gesture);
    }
    if (rule.responseLine.trim()) {
      playSpeechText(rule.responseLine, rule.emotion);
    }
  };

  const handleSelectFsmState = useCallback(
    (target: CoreEmotionState) => {
      stopTestSequence();
      const now = performance.now();
      interpolatorRef.current.setTarget(target, now);
      setInterpSnapshot(interpolatorRef.current.getSnapshot());
      const res = transitionEmotionDirect(
        emotionMachineRef.current,
        target,
        now,
        { source: 'manual', inputPreview: `Selected ${target}` }
      );
      emotionMachineRef.current = res.state;
      emotionRef.current = target;
      setEmotionMachine(res.state);
      setEmotion(target);
      if (res.triggeredGesture !== 'none') {
        triggerGesture(res.triggeredGesture);
      }
    },
    [stopTestSequence, triggerGesture]
  );

  const handleStageEmotionChange = useCallback(
    (em: EmotionId) => {
      stopTestSequence();
      const now = performance.now();
      interpolatorRef.current.setTarget(em, now);
      setInterpSnapshot(interpolatorRef.current.getSnapshot());
      const res = transitionEmotionDirect(
        emotionMachineRef.current,
        toCoreEmotion(em),
        now,
        { source: 'manual', inputPreview: `Stage set to ${em}` }
      );
      emotionMachineRef.current = res.state;
      emotionRef.current = em;
      setEmotionMachine(res.state);
      setEmotion(em);
      if (res.triggeredGesture !== 'none') {
        triggerGesture(res.triggeredGesture);
      }
      dispatchInteraction('emotionTrigger', { note: `Mood → ${em}` });
    },
    [dispatchInteraction, stopTestSequence, triggerGesture]
  );

  const handleChatSentiment = useCallback(
    (message: string) => {
      const cleaned = message.trim();
      if (!cleaned) return;
      stopTestSequence();
      const now = performance.now();
      const res = transitionEmotionByChat(
        emotionMachineRef.current,
        cleaned,
        now
      );
      interpolatorRef.current.setTarget(res.state.current, now);
      setInterpSnapshot(interpolatorRef.current.getSnapshot());
      emotionMachineRef.current = res.state;
      emotionRef.current = res.state.current;
      setEmotionMachine(res.state);
      setEmotion(res.state.current);
      const currProf = profileRef.current;
      const sp = getEffectiveSpecies(currProf);
      const curAff = resolveAffinityState(currProf, sp);
      if (curAff.enabled) {
        const affEv: AffinityEventType =
          res.analysis.emotion === 'happy'
            ? 'chatPositive'
            : res.analysis.emotion === 'angry' || res.analysis.emotion === 'sad'
              ? 'chatNegative'
              : 'chatNeutral';
        const nextAff = applyAffinityEvent(curAff, affEv, sp);
        setProfiles((prev) =>
          prev.map((p) => (p.id === currProf.id ? { ...p, affinity: nextAff, updatedAt: nextAff.lastUpdatedAt } : p))
        );
      }
      if (res.triggeredGesture !== 'none') {
        triggerGesture(res.triggeredGesture);
      }
      showNotice(
        res.transitioned
          ? `Mood shifted ${res.logEntry?.from ?? 'neutral'} → ${res.state.current} (${interpolatorRef.current.getConfig().durationMs}ms ${interpolatorRef.current.getConfig().easing})`
          : `Reinforced ${res.state.current} state`
      );
    },
    [showNotice, stopTestSequence, triggerGesture]
  );

  const handleInterpolationDurationChange = useCallback((ms: number) => {
    interpolatorRef.current.setConfig({ durationMs: ms });
    setInterpDurationMs(ms);
    setInterpSnapshot(interpolatorRef.current.getSnapshot());
  }, []);

  const handleInterpolationEasingChange = useCallback((easing: InterpolationEasing) => {
    interpolatorRef.current.setConfig({ easing });
    setInterpEasing(easing);
    setInterpSnapshot(interpolatorRef.current.getSnapshot());
  }, []);

  const handleResetInterpolationToSpecies = useCallback(() => {
    const sp = getEffectiveSpecies(profileRef.current);
    const spInterp = getSpeciesInterpolation(sp);
    interpolatorRef.current.applySpeciesOverride(spInterp);
    setInterpDurationMs(spInterp.durationMs);
    setInterpEasing(spInterp.easing);
    setInterpSnapshot(interpolatorRef.current.getSnapshot());
    showNotice(`Reset to ${sp.name} default (${spInterp.durationMs}ms · ${spInterp.easing})`);
  }, [showNotice]);

  const handleToggleTestTransition = useCallback(() => {
    if (testTimerRef.current !== null) {
      stopTestSequence();
      return;
    }

    setIsTestingTransition(true);
    let stepCount = 0;
    const maxSteps = 5;

    const runStep = () => {
      if (stepCount >= maxSteps) {
        stopTestSequence();
        return;
      }
      stepCount += 1;
      const curr = emotionRef.current;
      const pair = pickRandomEmotionPair(curr);
      const now = performance.now();
      interpolatorRef.current.setTarget(pair.to, now);
      setInterpSnapshot(interpolatorRef.current.getSnapshot());
      const res = transitionEmotionDirect(emotionMachineRef.current, pair.to, now, {
        source: 'manual',
        inputPreview: `Test pair: ${pair.from} → ${pair.to}`,
      });
      emotionMachineRef.current = res.state;
      emotionRef.current = pair.to;
      setEmotionMachine(res.state);
      setEmotion(pair.to);
      if (res.triggeredGesture !== 'none') {
        triggerGesture(res.triggeredGesture);
      }

      const waitMs = Math.max(650, interpolatorRef.current.getConfig().durationMs + 420);
      testTimerRef.current = window.setTimeout(runStep, waitMs);
    };

    runStep();
  }, [stopTestSequence, triggerGesture]);

  const handleToggleAutoDecay = useCallback((enabled: boolean) => {
    const next: EmotionMachineState = {
      ...emotionMachineRef.current,
      autoDecay: enabled,
      enteredAtMs: enabled ? performance.now() : emotionMachineRef.current.enteredAtMs,
    };
    emotionMachineRef.current = next;
    setEmotionMachine(next);
  }, []);

  const handleBehaviorIntensityChange = useCallback((value: number) => {
    behaviorEngineRef.current.setIntensity(value);
    setBehaviorSnapshot(behaviorEngineRef.current.update(performance.now()));
  }, []);

  const handleToggleBehaviorPaused = useCallback(() => {
    const paused = behaviorEngineRef.current.togglePaused();
    setBehaviorSnapshot(behaviorEngineRef.current.update(performance.now()));
    showNotice(paused ? 'Paused autonomous idle behaviors' : 'Resumed autonomous idle behaviors');
  }, [showNotice]);

  const handleRandomizeBehavior = useCallback(() => {
    const curr = profileRef.current;
    const sp = getEffectiveSpecies(curr);
    const nextBeh = randomizeBehaviorProfile(sp, { presetId: curr.id });
    behaviorEngineRef.current.setProfile(nextBeh, performance.now());
    setBehaviorProfile(nextBeh);
    setBehaviorSnapshot(behaviorEngineRef.current.update(performance.now()));
    showNotice(`Generated ${nextBeh.name}`);
  }, [showNotice]);

  const handleResetBehaviorDefault = useCallback(() => {
    const curr = profileRef.current;
    const sp = getEffectiveSpecies(curr);
    const nextBeh = generateBehaviorProfile(sp, { presetId: curr.id });
    behaviorEngineRef.current.setProfile(nextBeh, performance.now());
    setBehaviorProfile(nextBeh);
    setBehaviorSnapshot(behaviorEngineRef.current.update(performance.now()));
    showNotice(`Restored ${nextBeh.name}`);
  }, [showNotice]);

  const handleTriggerBehaviorAction = useCallback((actionId: string) => {
    if (behaviorEngineRef.current.isPaused()) {
      behaviorEngineRef.current.setPaused(false);
    }
    behaviorEngineRef.current.triggerAction(actionId, performance.now());
    setBehaviorSnapshot(behaviorEngineRef.current.update(performance.now()));
  }, []);

  const handleTriggerRandomTick = useCallback(() => {
    if (behaviorEngineRef.current.isPaused()) {
      behaviorEngineRef.current.setPaused(false);
    }
    const chosen = behaviorEngineRef.current.triggerRandomTick(performance.now());
    setBehaviorSnapshot(behaviorEngineRef.current.update(performance.now()));
    if (chosen) showNotice(`Tick: ${chosen.label}`);
  }, [showNotice]);

  const handleToggleMic = async () => {
    setMicError('');
    if (micActive) {
      if (micRef.current.stream) {
        micRef.current.stream.getTracks().forEach((t) => t.stop());
      }
      if (micRef.current.ctx) {
        await micRef.current.ctx.close().catch(() => {});
      }
      micRef.current = { stream: null, ctx: null, analyser: null, bins: null };
      setMicActive(false);
      setAudioAmplitude(0);
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      setMicError('Microphone API is not available in this browser context.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const ctx = new AudioContext();
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 128;
      analyser.smoothingTimeConstant = 0.65;
      source.connect(analyser);
      micRef.current = {
        stream,
        ctx,
        analyser,
        bins: new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount)),
      };
      setMicActive(true);
    } catch {
      setMicError('Microphone access was declined or unavailable.');
    }
  };

  const handleDownloadHtml = (includeEditor = true) => {
    const sp = getEffectiveSpecies(activeProfile);
    const activeVoice = resolveVoiceProfile(sp.id, activeProfile.id, voiceOverrides[activeProfile.id]);
    const html = buildStandaloneHtmlBundle(
      { ...activeProfile, environment: activeEnvironment },
      {
        includeEditor,
        voiceProfile: activeVoice,
        directorScene: activeDirectorScene,
      }
    );
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeProfile.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'avatar'}-bundle.html`;
    a.click();
    URL.revokeObjectURL(url);
    showNotice('Exported single-file HTML bundle');
  };

  const handleDownloadSvg = () => {
    if (!svgRef.current) return;
    const serializer = new XMLSerializer();
    const raw = serializer.serializeToString(svgRef.current);
    const blob = new Blob([raw], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeProfile.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'avatar'}.svg`;
    a.click();
    URL.revokeObjectURL(url);
    showNotice('Saved SVG snapshot');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--surface-canvas)] text-[var(--text-primary)]">
      {/* Strict 3-zone Top Bar */}
      <header className="sticky top-0 z-20 flex items-center justify-between gap-2.5 sm:gap-8 px-3 sm:px-6 h-14 border-b border-[var(--border-subtle)] bg-[var(--surface-canvas)]/95 backdrop-blur">
        <a
          href="#top"
          className="text-sm sm:text-base font-bold tracking-tight text-[var(--text-primary)] whitespace-nowrap shrink-0"
        >
          RigForge
        </a>

        <nav className="flex items-center gap-2 sm:gap-5 overflow-x-auto min-w-0" aria-label="Workspace sections">
          {NAV_TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                aria-current={active ? 'page' : undefined}
                className={`relative py-4 text-[11px] sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'text-[var(--text-primary)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {tab.label}
                {active && (
                  <span className="absolute left-0 right-0 bottom-0 h-[2px] bg-[var(--accent)]" />
                )}
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={() => handleDownloadHtml(true)}
          aria-label="Download single-file HTML bundle"
          className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] px-2.5 sm:px-3.5 py-2 text-xs font-medium text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Download HTML</span>
        </button>
      </header>

      {/* Main Split Workbench wrapped in VoiceLayer */}
      <VoiceLayer profile={activeProfile} manualOverride={voiceOverrides[activeProfile.id]}>
        {(activeVoiceProfile) => (
          <main
            id="top"
            data-fsm-state={emotionMachine.current}
            className="flex-1 mx-auto w-full max-w-[1440px] px-4 sm:px-6 py-5 grid grid-cols-1 lg:grid-cols-[minmax(0,1.12fr)_minmax(0,1fr)] gap-5 items-start"
          >
            <AvatarStage
              profile={activeProfile}
              profiles={profiles}
              frame={frame}
              emotion={emotion}
              isSpeaking={isSpeaking}
              micActive={micActive}
              showRig={showRig}
              showHandles={showHandles}
              svgRef={svgRef}
              interpolationDurationMs={interpDurationMs}
              interpolationEasing={interpEasing}
              interpolationSnapshot={interpSnapshot}
              behaviorSnapshot={behaviorSnapshot}
              voiceProfile={activeVoiceProfile}
              environment={activeEnvironment}
              showHabitatBackdrop={showHabitatBackdrop}
              environmentTimeMs={environmentTimeMs}
              ambientAudioEnabled={audioEnabled}
              lastInteractionLabel={lastInteractionLabel}
              gazeSnapshot={gazeSnapshot}
              moodBaseline={activeMoodBaseline}
              affinityScore={activeAffinity.score}
              directorSnapshot={directorSnapshot}
              isTestingTransition={isTestingTransition}
              onTapAvatar={() => {
                dispatchInteraction('tap', { note: 'Canvas poke', triggerGestureToo: true });
                ambientAudioRef.current.triggerPresenceTap();
              }}
              onToggleHabitatBackdrop={() => setShowHabitatBackdrop((v) => !v)}
              onToggleAmbientAudio={handleToggleAmbientAudio}
              onInterpolationDurationChange={handleInterpolationDurationChange}
              onInterpolationEasingChange={handleInterpolationEasingChange}
              onResetInterpolationToSpecies={handleResetInterpolationToSpecies}
              onToggleTestTransition={handleToggleTestTransition}
              onSelectProfile={handleSelectProfile}
              onCloneProfile={handleCloneProfile}
              onDeleteProfile={handleDeleteProfile}
              onEmotionChange={handleStageEmotionChange}
              onTriggerGesture={(g) => triggerGesture(g)}
              onToggleSpeak={() =>
                isSpeaking ? stopSpeech() : playSpeechText(activeVoiceProfile.sampleLine, undefined, activeVoiceProfile)
              }
              onToggleRig={() => setShowRig((v) => !v)}
              onToggleHandles={() => setShowHandles((v) => !v)}
              onPointerMoveStage={(nx, ny) => {
                pointerRef.current = { x: nx, y: ny };
                pointerActiveRef.current = true;
                setAudioPresenceActive(true);
                ambientAudioRef.current.setPresenceActive(true);
              }}
              onPointerLeaveStage={() => {
                pointerRef.current = { x: 0, y: 0 };
                pointerActiveRef.current = false;
                setAudioPresenceActive(false);
                ambientAudioRef.current.setPresenceActive(false);
              }}
              onDropToken={handleDropToken}
              onUpdateProportion={(key, value) => {
                updateActiveProfile({
                  ...activeProfile,
                  updatedAt: new Date().toISOString(),
                  visual: {
                    ...activeProfile.visual,
                    proportions: {
                      ...activeProfile.visual.proportions,
                      [key]: value,
                    },
                  },
                });
              }}
            />

            <aside
              aria-label={`${activeTab} inspector panel`}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-panel)] p-5 lg:max-h-[calc(100vh-5.5rem)] lg:overflow-y-auto studio-scroll min-w-0"
            >
              {notice && (
                <div
                  role="status"
                  className="mb-4 rounded-lg border border-[var(--accent)]/40 bg-[var(--accent-soft)] px-3 py-2 text-xs text-[#b8d2fd]"
                >
                  {notice}
                </div>
              )}

              {activeTab === 'studio' && (
                <StudioPanel
                  key={activeProfile.id}
                  profile={activeProfile}
                  onUpdateProfile={updateActiveProfile}
                  onResetProfile={handleResetProfile}
                />
              )}

              {activeTab === 'species' && (
                <SpeciesPanel
                  profile={activeProfile}
                  frame={frame}
                  customSpecies={customSpecies}
                  onUpdateProfile={updateActiveProfile}
                  onSpawnCreature={handleSpawnCreature}
                  onSaveCustomSpecies={handleSaveCustomSpecies}
                  onDeleteCustomSpecies={handleDeleteCustomSpecies}
                  onToggleRigOverlay={() => setShowRig((v) => !v)}
                  showRig={showRig}
                />
              )}

              {activeTab === 'props' && (
                <PropsPanel
                  profile={activeProfile}
                  species={getEffectiveSpecies(activeProfile)}
                  propsState={resolveEquippedProps(activeProfile)}
                  onUpdateProps={(nextProps) => {
                    updateActiveProfile({
                      ...activeProfile,
                      updatedAt: new Date().toISOString(),
                      props: nextProps,
                    });
                  }}
                  onClearAll={() => {
                    updateActiveProfile({
                      ...activeProfile,
                      updatedAt: new Date().toISOString(),
                      props: { ...DEFAULT_EQUIPPED_PROPS, slots: {} },
                    });
                    showNotice(`Cleared all props on ${activeProfile.name}`);
                  }}
                />
              )}

              {activeTab === 'behavior' && (
                <BehaviorPanel
                  species={getEffectiveSpecies(activeProfile)}
                  profileName={activeProfile.name}
                  behaviorProfile={behaviorProfile}
                  snapshot={behaviorSnapshot}
                  springProfile={getSpeciesSpringProfile(getEffectiveSpecies(activeProfile))}
                  springConfig={resolveSpringPhysicsConfig(activeProfile)}
                  springSnapshot={frame.physics}
                  onIntensityChange={handleBehaviorIntensityChange}
                  onTogglePaused={handleToggleBehaviorPaused}
                  onRandomize={handleRandomizeBehavior}
                  onResetDefault={handleResetBehaviorDefault}
                  onTriggerAction={handleTriggerBehaviorAction}
                  onTriggerRandomTick={handleTriggerRandomTick}
                  onUpdateSpringConfig={(patch: Partial<SpringPhysicsConfig>) => {
                    const currentCfg = resolveSpringPhysicsConfig(activeProfile);
                    updateActiveProfile({
                      ...activeProfile,
                      updatedAt: new Date().toISOString(),
                      springPhysics: {
                        ...currentCfg,
                        ...patch,
                      },
                    });
                  }}
                  onResetSpringConfig={() => {
                    updateActiveProfile({
                      ...activeProfile,
                      updatedAt: new Date().toISOString(),
                      springPhysics: { ...DEFAULT_SPRING_PHYSICS_CONFIG },
                    });
                    springPhysicsRef.current.reset();
                    showNotice(`Reset ${activeProfile.name} springs to species default`);
                  }}
                  onJoltPhysics={() => {
                    springPhysicsRef.current.triggerJolt(1.35, 1);
                  }}
                />
              )}

              {activeTab === 'voice' && (
                <VoicePanel
                  profileName={activeProfile.name}
                  species={getEffectiveSpecies(activeProfile)}
                  voiceProfile={activeVoiceProfile}
                  hasManualOverride={Boolean(voiceOverrides[activeProfile.id])}
                  isSpeaking={isSpeaking}
                  activeChunkText={activeChunkText}
                  onUpdateOverride={(patch) => {
                    setVoiceOverrides((prev) => ({
                      ...prev,
                      [activeProfile.id]: {
                        ...prev[activeProfile.id],
                        ...patch,
                      },
                    }));
                  }}
                  onResetOverride={() => {
                    setVoiceOverrides((prev) => {
                      const next = { ...prev };
                      delete next[activeProfile.id];
                      return next;
                    });
                    showNotice(`Reset ${activeProfile.name} voice to species default`);
                  }}
                  onSpeakSample={(text, vp) => playSpeechText(text, undefined, vp)}
                  onStopSpeech={stopSpeech}
                />
              )}

              {activeTab === 'interact' && (
                <InteractionPanel
                  profileName={activeProfile.name}
                  species={getEffectiveSpecies(activeProfile)}
                  intensity={interactionIntensity}
                  log={interactionLog}
                  lastReactionLabel={lastInteractionLabel}
                  gazeConfig={resolveGazeConfig(activeProfile)}
                  gazeSnapshot={gazeSnapshot}
                  micActive={micActive}
                  micError={micError}
                  onChangeGazeConfig={(next: GazeReactiveConfig) => {
                    updateActiveProfile({
                      ...activeProfile,
                      updatedAt: new Date().toISOString(),
                      gaze: next,
                    });
                  }}
                  onToggleMic={handleToggleMic}
                  onTestAudioPulse={() => {
                    gazeEngineRef.current.injectTestPulse(0.95, performance.now());
                    showNotice('Audio pulse fired');
                  }}
                  onTriggerSaccade={() => {
                    gazeEngineRef.current.triggerSaccade(performance.now(), 1.0);
                  }}
                  onIntensityChange={handleInteractionIntensityChange}
                  onTriggerInteraction={(type, note) =>
                    dispatchInteraction(type, { note, triggerGestureToo: true, showToast: true })
                  }
                  onTriggerReaction={(reactionId) =>
                    dispatchInteraction('tap', {
                      note: 'Dictionary preview',
                      specificReactionId: reactionId,
                      triggerGestureToo: true,
                      showToast: true,
                    })
                  }
                  onClearLog={handleClearInteractionLog}
                />
              )}

              {activeTab === 'habitat' && (
                <EnvironmentPanel
                  profileName={activeProfile.name}
                  speciesName={getEffectiveSpecies(activeProfile).name}
                  environment={activeEnvironment}
                  showBackdrop={showHabitatBackdrop}
                  audioEnabled={audioEnabled}
                  audioMuted={audioMuted}
                  audioVolume={audioVolume}
                  audioPresenceActive={audioPresenceActive}
                  onToggleBackdrop={() => setShowHabitatBackdrop((v) => !v)}
                  onToggleAudio={handleToggleAmbientAudio}
                  onToggleMute={handleToggleAudioMute}
                  onAudioVolumeChange={handleAudioVolumeChange}
                  onTestAudioBurst={handleTestAudioBurst}
                  onUpdateEnvironment={(nextEnv) => {
                    updateActiveProfile({
                      ...activeProfile,
                      updatedAt: new Date().toISOString(),
                      environment: nextEnv,
                    });
                  }}
                  onResetDefault={() => {
                    const def = getDefaultEnvironmentForSpecies(
                      getEffectiveSpecies(activeProfile).id,
                      activeProfile.id
                    );
                    updateActiveProfile({
                      ...activeProfile,
                      updatedAt: new Date().toISOString(),
                      environment: def,
                    });
                    showNotice(`Restored ${activeProfile.name} habitat (${def.habitat_dna})`);
                  }}
                  onRandomize={() => {
                    const next = randomizeEnvironment(Date.now());
                    updateActiveProfile({
                      ...activeProfile,
                      updatedAt: new Date().toISOString(),
                      environment: next,
                    });
                    showNotice(`Generated habitat ${next.habitat_dna}`);
                  }}
                />
              )}

              {activeTab === 'personality' && (
                <PersonalityPanel
                  profile={activeProfile}
                  species={activeSpeciesObj}
                  affinity={activeAffinity}
                  emotionMachine={emotionMachine}
                  interpolationSnapshot={interpSnapshot}
                  onChangeAffinity={(next: AffinityState) => {
                    updateActiveProfile({
                      ...activeProfile,
                      updatedAt: new Date().toISOString(),
                      affinity: next,
                    });
                  }}
                  onApplyAffinityEvent={(event: AffinityEventType, note?: string) => {
                    const next = applyAffinityEvent(activeAffinity, event, activeSpeciesObj);
                    updateActiveProfile({
                      ...activeProfile,
                      updatedAt: next.lastUpdatedAt,
                      affinity: next,
                    });
                    if (event === 'chatPositive' || event === 'pet') {
                      triggerGesture(event === 'pet' ? 'nod' : 'bounce');
                      springPhysicsRef.current.triggerJolt(0.75, 1);
                    } else if (event === 'chatNegative') {
                      triggerGesture('droop');
                    }
                    const diff = next.score - activeAffinity.score;
                    showNotice(
                      `${note ?? 'Bond'}: ${next.score}/100 (${diff >= 0 ? '+' : ''}${diff})`
                    );
                  }}
                  onResetAffinity={() => {
                    const resetAff = createDefaultAffinityState(activeSpeciesObj);
                    updateActiveProfile({
                      ...activeProfile,
                      updatedAt: new Date().toISOString(),
                      affinity: resetAff,
                    });
                    showNotice(`Bond reset to ${activeSpeciesObj.name} default (${resetAff.score})`);
                  }}
                  onChatSentiment={handleChatSentiment}
                  onSelectFsmState={handleSelectFsmState}
                  onToggleAutoDecay={handleToggleAutoDecay}
                  onUpdateProfile={updateActiveProfile}
                  onTriggerReaction={handleTriggerReaction}
                  onTriggerGesture={triggerGesture}
                />
              )}

              {activeTab === 'speech' && (
                <SpeechPanel
                  profile={activeProfile}
                  script={script}
                  isSpeaking={isSpeaking}
                  activeSentenceIndex={activeSentenceIndex}
                  micActive={micActive}
                  micError={micError}
                  audioAmplitude={audioAmplitude}
                  frame={frame}
                  previewViseme={previewViseme}
                  onChangeScript={setScript}
                  onPlaySpeech={() => playSpeechText(script)}
                  onStopSpeech={stopSpeech}
                  onToggleMic={handleToggleMic}
                  onPreviewViseme={setPreviewViseme}
                  onUpdateProfile={updateActiveProfile}
                  directorScene={activeDirectorScene}
                  directorSnapshot={directorSnapshot}
                  onUpdateDirectorScene={(nextScene) => {
                    setDirectorScenes((prev) => ({ ...prev, [activeProfile.id]: nextScene }));
                    directorEngineRef.current.setScene(nextScene);
                    setDirectorSnapshot(directorEngineRef.current.getSnapshot());
                  }}
                  onPlayDirectorScene={(startIndex = 0) => {
                    directorEngineRef.current.setScene(activeDirectorScene);
                    const first = directorEngineRef.current.start(performance.now(), startIndex);
                    setDirectorSnapshot(directorEngineRef.current.getSnapshot());
                    if (first) executeDirectorCue(first);
                    showNotice(`Playing scene: ${activeDirectorScene.name}`);
                  }}
                  onStopDirectorScene={() => {
                    directorEngineRef.current.stop();
                    stopSpeech();
                    setDirectorSnapshot(directorEngineRef.current.getSnapshot());
                  }}
                  onPreviewDirectorCue={(cue, index) => {
                    directorEngineRef.current.setScene(activeDirectorScene);
                    directorEngineRef.current.seekCue(index, performance.now());
                    setDirectorSnapshot(directorEngineRef.current.getSnapshot());
                    executeDirectorCue(cue);
                  }}
                />
              )}

              {activeTab === 'export' && (
                <ExportPanel
                  key={activeProfile.id}
                  profile={activeProfile}
                  voiceOverride={voiceOverrides[activeProfile.id]}
                  svgRef={svgRef}
                  currentEmotion={emotion}
                  onSetPoseForCapture={(targetEmotion: EmotionId) => {
                    const now = performance.now();
                    interpolatorRef.current.snapTo(targetEmotion, now);
                    setInterpSnapshot(interpolatorRef.current.getSnapshot());
                    emotionRef.current = targetEmotion;
                    setEmotion(targetEmotion);
                  }}
                  onUpdateProfile={updateActiveProfile}
                  onApplyDecodedDna={(decodedProfile, decodedVoiceOverride, shortCode) => {
                    updateActiveProfile(decodedProfile);
                    if (decodedVoiceOverride) {
                      setVoiceOverrides((prev) => ({
                        ...prev,
                        [decodedProfile.id]: decodedVoiceOverride,
                      }));
                    }
                    const nextEm = decodedProfile.personality.defaultEmotion;
                    const now = performance.now();
                    interpolatorRef.current.snapTo(nextEm, now);
                    setInterpSnapshot(interpolatorRef.current.getSnapshot());
                    emotionRef.current = nextEm;
                    setEmotion(nextEm);
                    triggerGesture('bounce');
                    showNotice(
                      shortCode ? `Decoded DNA ${shortCode}` : `Restored ${decodedProfile.name}`
                    );
                  }}
                  onDownloadHtml={handleDownloadHtml}
                  onDownloadSvg={handleDownloadSvg}
                />
              )}
            </aside>
          </main>
        )}
      </VoiceLayer>
    </div>
  );
}
