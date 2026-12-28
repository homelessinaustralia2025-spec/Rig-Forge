import type {
  DirectorCue,
  DirectorScene,
  DirectorSnapshot,
  EmotionId,
  GestureId,
} from './types';

export const DIRECTOR_EMOTION_COLORS: Record<EmotionId, string> = {
  neutral: '#64748b',
  happy: '#34d399',
  sad: '#60a5fa',
  angry: '#f87171',
  surprised: '#fbbf24',
  curious: '#a78bfa',
  focused: '#38bdf8',
  empathetic: '#f472b6',
};

const VALID_EMOTIONS = new Set<EmotionId>([
  'neutral',
  'happy',
  'sad',
  'angry',
  'surprised',
  'curious',
  'focused',
  'empathetic',
]);

const VALID_GESTURES = new Set<GestureId>([
  'none',
  'wave',
  'nod',
  'tilt',
  'shrug',
  'leanIn',
  'emphasize',
  'lookAway',
  'bounce',
  'droop',
  'bristle',
  'recoil',
]);

export const BUILTIN_DIRECTOR_SCENES: DirectorScene[] = [
  {
    id: 'scene-welcome',
    name: 'Welcome Greeting',
    description: 'Warm intro sequence with wave, friendly line, and settling nod.',
    loop: true,
    cues: [
      {
        id: 'cue-w1',
        label: 'Notice',
        durationMs: 1600,
        emotion: 'curious',
        gesture: 'leanIn',
        line: '',
        joltPhysics: false,
        audioBurst: false,
      },
      {
        id: 'cue-w2',
        label: 'Wave Hello',
        durationMs: 2800,
        emotion: 'happy',
        gesture: 'wave',
        line: 'Hey there! Good to see you.',
        joltPhysics: true,
        audioBurst: false,
      },
      {
        id: 'cue-w3',
        label: 'Ask Prompt',
        durationMs: 2400,
        emotion: 'curious',
        gesture: 'tilt',
        line: 'What should we create today?',
        joltPhysics: false,
        audioBurst: false,
      },
      {
        id: 'cue-w4',
        label: 'Settle',
        durationMs: 1800,
        emotion: 'empathetic',
        gesture: 'nod',
        line: '',
        joltPhysics: false,
        audioBurst: false,
      },
    ],
  },
  {
    id: 'scene-reveal',
    name: 'Dramatic Reveal',
    description: 'Suspenseful stare snapping into a big surprised burst and cheer.',
    loop: true,
    cues: [
      {
        id: 'cue-r1',
        label: 'Suspense',
        durationMs: 2000,
        emotion: 'focused',
        gesture: 'leanIn',
        line: 'Wait a second...',
        joltPhysics: false,
        audioBurst: false,
      },
      {
        id: 'cue-r2',
        label: 'Big Startle',
        durationMs: 1800,
        emotion: 'surprised',
        gesture: 'recoil',
        line: 'Whoa!',
        joltPhysics: true,
        audioBurst: true,
      },
      {
        id: 'cue-r3',
        label: 'Cheer',
        durationMs: 2400,
        emotion: 'happy',
        gesture: 'bounce',
        line: 'That actually worked!',
        joltPhysics: true,
        audioBurst: false,
      },
      {
        id: 'cue-r4',
        label: 'Proud Pause',
        durationMs: 1800,
        emotion: 'neutral',
        gesture: 'nod',
        line: '',
        joltPhysics: false,
        audioBurst: false,
      },
    ],
  },
  {
    id: 'scene-shy-bond',
    name: 'Shy to Bonded',
    description: 'Gentle emotional arc climbing from quiet reserve to joyful trust.',
    loop: false,
    cues: [
      {
        id: 'cue-s1',
        label: 'Shy Peek',
        durationMs: 2200,
        emotion: 'sad',
        gesture: 'lookAway',
        line: '',
        joltPhysics: false,
        audioBurst: false,
      },
      {
        id: 'cue-s2',
        label: 'Curious Turn',
        durationMs: 2200,
        emotion: 'curious',
        gesture: 'tilt',
        line: 'Oh... you stayed?',
        joltPhysics: false,
        audioBurst: false,
      },
      {
        id: 'cue-s3',
        label: 'Spark',
        durationMs: 1600,
        emotion: 'surprised',
        gesture: 'bounce',
        line: '',
        joltPhysics: true,
        audioBurst: true,
      },
      {
        id: 'cue-s4',
        label: 'Warm Smile',
        durationMs: 2600,
        emotion: 'happy',
        gesture: 'nod',
        line: 'Okay, I like hanging out with you.',
        joltPhysics: false,
        audioBurst: false,
      },
    ],
  },
];

export function cloneDirectorScene(scene: DirectorScene): DirectorScene {
  return {
    ...scene,
    cues: scene.cues.map((c) => ({ ...c })),
  };
}

export function createDefaultCue(index: number): DirectorCue {
  return {
    id: `cue-${Date.now().toString(36)}-${index}`,
    label: `Beat ${index + 1}`,
    durationMs: 2000,
    emotion: index % 2 === 0 ? 'happy' : 'curious',
    gesture: index % 2 === 0 ? 'nod' : 'tilt',
    line: '',
    joltPhysics: false,
    audioBurst: false,
  };
}

export function resolveDirectorCue(cue: Partial<DirectorCue>, index: number): DirectorCue {
  const safeDuration =
    typeof cue.durationMs === 'number' && Number.isFinite(cue.durationMs)
      ? Math.max(400, Math.min(15000, Math.round(cue.durationMs)))
      : 2000;
  const emotion: EmotionId =
    cue.emotion && VALID_EMOTIONS.has(cue.emotion) ? cue.emotion : 'neutral';
  const gesture: GestureId =
    cue.gesture && VALID_GESTURES.has(cue.gesture) ? cue.gesture : 'none';
  return {
    id: typeof cue.id === 'string' && cue.id.trim() ? cue.id.trim() : `cue-${index + 1}`,
    label:
      typeof cue.label === 'string' && cue.label.trim()
        ? cue.label.trim().slice(0, 32)
        : `Beat ${index + 1}`,
    durationMs: safeDuration,
    emotion,
    gesture,
    line: typeof cue.line === 'string' ? cue.line.slice(0, 220) : '',
    joltPhysics: Boolean(cue.joltPhysics),
    audioBurst: Boolean(cue.audioBurst),
  };
}

export function resolveDirectorScene(raw: Partial<DirectorScene> | null | undefined): DirectorScene {
  if (!raw || !Array.isArray(raw.cues) || raw.cues.length === 0) {
    return cloneDirectorScene(BUILTIN_DIRECTOR_SCENES[0]);
  }
  const safeCues = raw.cues.slice(0, 12).map((c, idx) => resolveDirectorCue(c, idx));
  return {
    id: typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : 'scene-custom',
    name:
      typeof raw.name === 'string' && raw.name.trim()
        ? raw.name.trim().slice(0, 48)
        : 'Custom Scene',
    description:
      typeof raw.description === 'string'
        ? raw.description.slice(0, 140)
        : 'Custom sequenced performance.',
    loop: raw.loop !== false,
    cues: safeCues,
  };
}

export function computeTotalSceneDuration(scene: DirectorScene): number {
  return scene.cues.reduce((sum, cue) => sum + cue.durationMs, 0);
}

export function getSceneDefaultForSpecies(speciesId: string): DirectorScene {
  if (
    speciesId === 'triangleAlien' ||
    speciesId === 'abstractOrb' ||
    speciesId === 'robot' ||
    speciesId === 'jellyfish' ||
    speciesId === 'unicorn' ||
    speciesId === 'dragon' ||
    speciesId === 'phoenix'
  ) {
    return cloneDirectorScene(BUILTIN_DIRECTOR_SCENES[1]);
  }
  if (
    speciesId === 'raccoon' ||
    speciesId === 'cat' ||
    speciesId === 'ibis' ||
    speciesId === 'bat' ||
    speciesId === 'vampire' ||
    speciesId === 'kitsune'
  ) {
    return cloneDirectorScene(BUILTIN_DIRECTOR_SCENES[2]);
  }
  return cloneDirectorScene(BUILTIN_DIRECTOR_SCENES[0]);
}

export function parseDirectorSceneJson(
  raw: string
): { ok: true; scene: DirectorScene } | { ok: false; error: string } {
  try {
    const parsed = JSON.parse(raw) as Partial<DirectorScene>;
    if (!parsed || !Array.isArray(parsed.cues) || parsed.cues.length === 0) {
      return { ok: false, error: 'Scene JSON must include a non-empty "cues" array.' };
    }
    return { ok: true, scene: resolveDirectorScene(parsed) };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? `Invalid JSON: ${err.message}` : 'Invalid JSON.',
    };
  }
}

export interface DirectorUpdateResult {
  snapshot: DirectorSnapshot;
  enteredCue: DirectorCue | null;
}

/**
 * Pure deterministic, Node-safe timeline playback engine for orchestrated scenes.
 * Fires `enteredCue` exactly once per cue transition and cleanly handles seeking,
 * looping, and non-looping completion.
 */
export class DirectorEngine {
  private scene: DirectorScene;
  private playing = false;
  private finished = false;
  private loopCount = 0;
  private activeCueIndex = 0;
  private cueStartMs = 0;
  private elapsedBeforeCueMs = 0;
  private lastNowMs = 0;
  private pendingEnterCue = false;

  constructor(initialScene?: DirectorScene) {
    this.scene = resolveDirectorScene(initialScene ?? BUILTIN_DIRECTOR_SCENES[0]);
  }

  getScene(): DirectorScene {
    return this.scene;
  }

  setScene(next: DirectorScene): void {
    this.scene = resolveDirectorScene(next);
    if (this.activeCueIndex >= this.scene.cues.length) {
      this.activeCueIndex = 0;
      this.elapsedBeforeCueMs = 0;
    }
  }

  start(nowMs: number, startIndex = 0): DirectorCue | null {
    const clampedIdx = Math.max(0, Math.min(this.scene.cues.length - 1, startIndex));
    this.playing = true;
    this.finished = false;
    this.loopCount = 0;
    this.activeCueIndex = clampedIdx;
    this.cueStartMs = nowMs;
    this.lastNowMs = nowMs;
    this.elapsedBeforeCueMs = this.sumDurationsBefore(clampedIdx);
    this.pendingEnterCue = false;
    return this.scene.cues[clampedIdx] ?? null;
  }

  stop(): void {
    this.playing = false;
    this.pendingEnterCue = false;
  }

  seekCue(index: number, nowMs: number): DirectorCue | null {
    if (this.scene.cues.length === 0) return null;
    const clampedIdx = Math.max(0, Math.min(this.scene.cues.length - 1, index));
    this.activeCueIndex = clampedIdx;
    this.cueStartMs = nowMs;
    this.lastNowMs = nowMs;
    this.elapsedBeforeCueMs = this.sumDurationsBefore(clampedIdx);
    this.finished = false;
    return this.scene.cues[clampedIdx] ?? null;
  }

  update(nowMs: number): DirectorUpdateResult {
    this.lastNowMs = nowMs;
    const total = Math.max(1, computeTotalSceneDuration(this.scene));
    const cues = this.scene.cues;
    if (cues.length === 0) {
      return { snapshot: this.getSnapshot(), enteredCue: null };
    }

    if (!this.playing) {
      return { snapshot: this.getSnapshot(), enteredCue: null };
    }

    let enteredCue: DirectorCue | null = null;
    if (this.pendingEnterCue) {
      this.pendingEnterCue = false;
      enteredCue = cues[this.activeCueIndex] ?? null;
    }

    let safety = 0;
    while (this.playing && safety < 24) {
      safety += 1;
      const cue = cues[this.activeCueIndex];
      const cueElapsed = Math.max(0, nowMs - this.cueStartMs);
      if (cueElapsed < cue.durationMs) break;

      const overflow = cueElapsed - cue.durationMs;
      if (this.activeCueIndex + 1 < cues.length) {
        this.activeCueIndex += 1;
        this.cueStartMs = nowMs - overflow;
        this.elapsedBeforeCueMs = this.sumDurationsBefore(this.activeCueIndex);
        enteredCue = cues[this.activeCueIndex];
      } else if (this.scene.loop) {
        this.loopCount += 1;
        this.activeCueIndex = 0;
        this.cueStartMs = nowMs - overflow;
        this.elapsedBeforeCueMs = 0;
        enteredCue = cues[0];
      } else {
        this.playing = false;
        this.finished = true;
        this.cueStartMs = nowMs - cue.durationMs;
        this.elapsedBeforeCueMs = total - cue.durationMs;
        break;
      }
    }

    return { snapshot: this.getSnapshot(), enteredCue };
  }

  getSnapshot(): DirectorSnapshot {
    const cues = this.scene.cues;
    const cue = cues[this.activeCueIndex] ?? cues[0];
    const total = Math.max(1, computeTotalSceneDuration(this.scene));
    const cueElapsed = this.playing
      ? Math.max(0, Math.min(cue.durationMs, this.lastNowMs - this.cueStartMs))
      : this.finished
        ? cue.durationMs
        : 0;
    const cueProgress = cue ? Math.max(0, Math.min(1, cueElapsed / Math.max(1, cue.durationMs))) : 0;
    const elapsedMs = Math.min(total, this.elapsedBeforeCueMs + cueElapsed);

    return {
      playing: this.playing,
      sceneId: this.scene.id,
      sceneName: this.scene.name,
      loop: this.scene.loop,
      activeCueIndex: this.activeCueIndex,
      activeCueId: cue?.id ?? '',
      activeCueLabel: cue?.label ?? '',
      cueProgress,
      elapsedMs,
      totalDurationMs: total,
      loopCount: this.loopCount,
      finished: this.finished,
    };
  }

  private sumDurationsBefore(index: number): number {
    let sum = 0;
    for (let i = 0; i < index && i < this.scene.cues.length; i += 1) {
      sum += this.scene.cues[i].durationMs;
    }
    return sum;
  }
}
