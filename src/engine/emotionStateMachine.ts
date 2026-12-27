import { EMOTION_POSES } from './rigEngine';
import type {
  CoreEmotionState,
  EmotionId,
  EmotionMachineState,
  EmotionRigAdjustment,
  EmotionTransitionLog,
  EmotionTransitionRule,
  GestureId,
  SentimentAnalysis,
} from './types';

export const CORE_EMOTIONS: CoreEmotionState[] = [
  'neutral',
  'happy',
  'sad',
  'angry',
  'surprised',
];

export const CORE_EMOTION_META: Record<
  CoreEmotionState,
  {
    label: string;
    valence: number;
    arousal: number;
    defaultGesture: GestureId;
    decayAfterMs: number | null;
    color: string;
    description: string;
  }
> = {
  neutral: {
    label: 'Neutral',
    valence: 0,
    arousal: 0.2,
    defaultGesture: 'nod',
    decayAfterMs: null,
    color: '#8f9ab0',
    description: 'Relaxed baseline posture and balanced gaze.',
  },
  happy: {
    label: 'Happy',
    valence: 0.85,
    arousal: 0.72,
    defaultGesture: 'bounce',
    decayAfterMs: 7500,
    color: '#3fae7a',
    description: 'Lifted brows, warm smile, brighter cheeks, energetic bounce.',
  },
  sad: {
    label: 'Sad',
    valence: -0.78,
    arousal: 0.22,
    defaultGesture: 'droop',
    decayAfterMs: 8500,
    color: '#5b82c7',
    description: 'Drooping outer brows, soft lowered gaze, downcast mouth, sighing slump.',
  },
  angry: {
    label: 'Angry',
    valence: -0.84,
    arousal: 0.88,
    defaultGesture: 'bristle',
    decayAfterMs: 6500,
    color: '#d45c5c',
    description: 'Furrowed V-brows, narrowed eyes, firm frown, tense shoulder shake.',
  },
  surprised: {
    label: 'Surprised',
    valence: 0.15,
    arousal: 0.94,
    defaultGesture: 'recoil',
    decayAfterMs: 4200,
    color: '#d49a45',
    description: 'High raised brows, wide eyes, open mouth, quick startled recoil.',
  },
};

export const EMOTION_TRANSITION_MATRIX: Record<
  CoreEmotionState,
  Partial<Record<CoreEmotionState, Omit<EmotionTransitionRule, 'from' | 'to'>>>
> = {
  neutral: {
    happy: { transitionMs: 280, curve: 'spring', entryGesture: 'bounce', reason: 'Positive sentiment lift' },
    sad: { transitionMs: 520, curve: 'easeInOutSine', entryGesture: 'droop', reason: 'Low-valence sadness cue' },
    angry: { transitionMs: 210, curve: 'snappy', entryGesture: 'bristle', reason: 'Hostile or frustrated cue' },
    surprised: { transitionMs: 140, curve: 'snappy', entryGesture: 'recoil', reason: 'Unexpected stimulus' },
  },
  happy: {
    neutral: { transitionMs: 620, curve: 'easeInOutSine', entryGesture: 'none', reason: 'Settled back to baseline' },
    sad: { transitionMs: 640, curve: 'easeInOutSine', entryGesture: 'droop', reason: 'Sharp mood drop' },
    angry: { transitionMs: 280, curve: 'snappy', entryGesture: 'bristle', reason: 'Interrupted by frustration' },
    surprised: { transitionMs: 150, curve: 'spring', entryGesture: 'recoil', reason: 'Excited surprise spike' },
  },
  sad: {
    neutral: { transitionMs: 680, curve: 'easeOutCubic', entryGesture: 'nod', reason: 'Gradual recovery to calm' },
    happy: { transitionMs: 460, curve: 'easeOutCubic', entryGesture: 'wave', reason: 'Cheered up by positive cue' },
    angry: { transitionMs: 300, curve: 'snappy', entryGesture: 'bristle', reason: 'Disappointment turned to anger' },
    surprised: { transitionMs: 180, curve: 'snappy', entryGesture: 'recoil', reason: 'Startled out of low mood' },
  },
  angry: {
    neutral: { transitionMs: 620, curve: 'easeOutCubic', entryGesture: 'none', reason: 'Tension cooled down' },
    happy: { transitionMs: 520, curve: 'easeOutCubic', entryGesture: 'nod', reason: 'Defused by positive turn' },
    sad: { transitionMs: 540, curve: 'easeInOutSine', entryGesture: 'droop', reason: 'Anger softened into sadness' },
    surprised: { transitionMs: 160, curve: 'snappy', entryGesture: 'recoil', reason: 'Caught off guard' },
  },
  surprised: {
    neutral: { transitionMs: 500, curve: 'easeOutCubic', entryGesture: 'none', reason: 'Initial shock subsided' },
    happy: { transitionMs: 260, curve: 'spring', entryGesture: 'bounce', reason: 'Pleasant surprise resolved happily' },
    sad: { transitionMs: 460, curve: 'easeInOutSine', entryGesture: 'droop', reason: 'Bad news absorbed' },
    angry: { transitionMs: 210, curve: 'snappy', entryGesture: 'bristle', reason: 'Shock turned defensive' },
  },
};

export function toCoreEmotion(emotion: EmotionId): CoreEmotionState {
  if (CORE_EMOTIONS.includes(emotion as CoreEmotionState)) {
    return emotion as CoreEmotionState;
  }
  switch (emotion) {
    case 'curious':
      return 'surprised';
    case 'empathetic':
      return 'sad';
    case 'focused':
    default:
      return 'neutral';
  }
}

export function getTransitionRule(
  from: CoreEmotionState,
  to: CoreEmotionState
): EmotionTransitionRule {
  const configured = EMOTION_TRANSITION_MATRIX[from]?.[to];
  if (configured) {
    return { from, to, ...configured };
  }
  const meta = CORE_EMOTION_META[to];
  return {
    from,
    to,
    transitionMs: 320,
    curve: 'easeOutCubic',
    entryGesture: from === to ? 'none' : meta.defaultGesture,
    reason: from === to ? 'Reinforced active state' : `Direct transition to ${meta.label.toLowerCase()}`,
  };
}

export function createEmotionMachine(
  initial: CoreEmotionState = 'neutral',
  nowMs = 0,
  autoDecay = true
): EmotionMachineState {
  const meta = CORE_EMOTION_META[initial];
  return {
    current: initial,
    previous: initial,
    intensity: initial === 'neutral' ? 0.5 : 0.8,
    enteredAtMs: nowMs,
    transitionMs: 300,
    decayAfterMs: meta.decayAfterMs,
    autoDecay,
    valence: meta.valence,
    arousal: meta.arousal,
    activeCurve: 'easeOutCubic',
    lastGesture: 'none',
    lastAnalysis: null,
    history: [],
  };
}

const LEXICON: Record<Exclude<CoreEmotionState, 'neutral'>, Record<string, number>> = {
  happy: {
    happy: 2.2,
    joy: 2.2,
    joyful: 2.2,
    great: 1.6,
    awesome: 2.0,
    amazing: 1.9,
    love: 2.0,
    loved: 1.9,
    wonderful: 2.0,
    fantastic: 2.0,
    excellent: 1.9,
    glad: 1.7,
    excited: 2.0,
    yay: 2.2,
    thanks: 1.5,
    thank: 1.2,
    cheerful: 1.9,
    smile: 1.7,
    smiling: 1.7,
    good: 1.1,
    nice: 1.2,
    fun: 1.5,
    celebrate: 2.0,
    proud: 1.8,
    delighted: 2.1,
    bright: 1.2,
    brilliant: 1.8,
    perfect: 1.7,
    cool: 1.1,
  },
  sad: {
    sad: 2.3,
    sorry: 1.6,
    miss: 1.4,
    missed: 1.5,
    lonely: 2.2,
    alone: 1.5,
    cry: 2.1,
    crying: 2.2,
    tears: 2.1,
    upset: 1.8,
    hurt: 1.9,
    hurts: 1.9,
    heartbroken: 2.5,
    down: 1.2,
    depressed: 2.4,
    unhappy: 2.1,
    grief: 2.4,
    lost: 1.4,
    disappointed: 2.0,
    disappointing: 1.9,
    regret: 1.8,
    tired: 1.2,
    hopeless: 2.3,
    miserable: 2.3,
    unfortunate: 1.6,
    fail: 1.3,
    failed: 1.5,
    goodbye: 1.4,
  },
  angry: {
    angry: 2.4,
    mad: 2.1,
    furious: 2.6,
    rage: 2.5,
    hate: 2.3,
    annoyed: 1.9,
    annoying: 1.9,
    frustrated: 2.1,
    frustrating: 2.0,
    terrible: 1.8,
    awful: 1.8,
    ridiculous: 1.9,
    unacceptable: 2.2,
    stupid: 2.0,
    broken: 1.6,
    worst: 2.1,
    unfair: 1.9,
    livid: 2.5,
    outraged: 2.5,
    stop: 1.4,
    never: 0.7,
    ugh: 1.8,
    irritated: 2.0,
    infuriating: 2.4,
    bullshit: 2.4,
    dammit: 2.1,
  },
  surprised: {
    whoa: 2.3,
    wow: 2.2,
    omg: 2.3,
    surprised: 2.4,
    surprise: 2.2,
    shocking: 2.3,
    shocked: 2.3,
    unexpected: 2.2,
    unbelievable: 2.3,
    suddenly: 1.7,
    wait: 1.5,
    really: 1.2,
    seriously: 1.3,
    what: 1.0,
    incredible: 1.8,
    astonishing: 2.2,
    gasped: 2.0,
    no: 0.4,
    impossible: 1.9,
    insane: 1.8,
    crazy: 1.4,
    plot: 0.9,
    twist: 1.4,
  },
};

const NEGATION_WORDS = new Set([
  'not',
  'no',
  'never',
  'hardly',
  'barely',
  "don't",
  "didn't",
  "can't",
  "won't",
  "isn't",
  "aren't",
  "wasn't",
  "weren't",
  'without',
]);

const INTENSIFIERS = new Set([
  'very',
  'really',
  'so',
  'extremely',
  'super',
  'totally',
  'completely',
  'absolutely',
  'incredibly',
  'deeply',
  'utterly',
]);

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

/**
 * Pure, offline chat sentiment classifier mapping text to the 5 FSM emotion states
 * with negation, intensifier, punctuation, and capitalization handling.
 */
export function analyzeChatSentiment(text: string): SentimentAnalysis {
  const cleaned = text.trim();
  const scores: Record<CoreEmotionState, number> = {
    neutral: 0.35,
    happy: 0,
    sad: 0,
    angry: 0,
    surprised: 0,
  };

  if (!cleaned) {
    return {
      emotion: 'neutral',
      intensity: 0.4,
      valence: 0,
      arousal: 0.18,
      scores,
      matchedKeywords: [],
      negated: false,
      summary: 'Empty message defaults to neutral.',
    };
  }

  const tokens = cleaned
    .toLowerCase()
    .replace(/[^a-z0-9'\s!?]/g, ' ')
    .replace(/([!?]+)/g, ' $1 ')
    .split(/\s+/)
    .filter(Boolean);

  const matchedKeywords: string[] = [];
  let negatedAny = false;

  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    if (token === '!' || token === '!!' || token === '!!!') continue;

    // Look back up to 2 tokens for negation / intensifier
    const windowBack = tokens.slice(Math.max(0, i - 2), i);
    const hasNegation = windowBack.some((w) => NEGATION_WORDS.has(w));
    const hasIntensifier = windowBack.some((w) => INTENSIFIERS.has(w));
    const multiplier = hasIntensifier ? 1.45 : 1.0;

    (['happy', 'sad', 'angry', 'surprised'] as const).forEach((em) => {
      const weight = LEXICON[em][token];
      if (!weight) return;
      matchedKeywords.push(hasNegation ? `not ${token}` : token);

      if (hasNegation) {
        negatedAny = true;
        if (em === 'happy') {
          scores.sad += weight * 0.85 * multiplier;
          scores.neutral += 0.3;
        } else if (em === 'sad') {
          scores.neutral += weight * 0.65;
          scores.happy += weight * 0.3;
        } else if (em === 'angry') {
          scores.neutral += weight * 0.7;
        } else {
          scores.neutral += weight * 0.5;
        }
      } else {
        scores[em] += weight * multiplier;
      }
    });
  }

  // Punctuation and emphasis heuristics
  const bangs = (cleaned.match(/!/g) ?? []).length;
  const qMarks = (cleaned.match(/\?/g) ?? []).length;
  const alphaChars = cleaned.replace(/[^a-zA-Z]/g, '');
  const upperChars = alphaChars.replace(/[^A-Z]/g, '');
  const shouting = alphaChars.length >= 4 && upperChars.length / alphaChars.length > 0.65;

  if (qMarks > 0 && bangs > 0) {
    scores.surprised += 1.9;
  } else if (bangs >= 2) {
    if (scores.angry > scores.happy) scores.angry += 0.9;
    else if (scores.happy > scores.surprised) scores.happy += 0.7;
    else scores.surprised += 1.2;
  }
  if (shouting) {
    if (scores.angry > 0.5) scores.angry += 1.2;
    else if (scores.happy > 0.5) scores.happy += 0.9;
    else scores.surprised += 1.1;
  }
  if (/\bno way\b|\bwait what\b|\bwhat\?!|\bare you kidding\b/i.test(cleaned)) {
    scores.surprised += 2.2;
  }
  if (/\bso happy\b|\bi feel great\b|\bbest day\b/i.test(cleaned)) {
    scores.happy += 1.6;
  }
  if (/\bfeel (?:so )?down\b|\bmakes me sad\b|\bvery sorry\b/i.test(cleaned)) {
    scores.sad += 1.6;
  }
  if (/\bso mad\b|\bpissed off\b|\bdrives me crazy\b/i.test(cleaned)) {
    scores.angry += 1.8;
  }

  // Select winning state (strictly above neutral threshold)
  let winner: CoreEmotionState = 'neutral';
  let topScore = 0.75;
  for (const em of ['happy', 'sad', 'angry', 'surprised'] as const) {
    if (scores[em] > topScore) {
      topScore = scores[em];
      winner = em;
    }
  }

  const totalSignal = scores.happy + scores.sad + scores.angry + scores.surprised;
  const rawIntensity =
    winner === 'neutral'
      ? 0.4
      : clamp(0.45 + scores[winner] / Math.max(3.6, totalSignal + 1.2), 0.45, 1.0);
  const meta = CORE_EMOTION_META[winner];
  const valence = Number(
    clamp(
      (scores.happy - scores.sad * 0.95 - scores.angry * 1.0 + scores.surprised * 0.15) /
        Math.max(1.8, totalSignal),
      -1,
      1
    ).toFixed(2)
  );
  const arousal = Number(clamp(meta.arousal * (0.65 + rawIntensity * 0.45), 0.1, 1).toFixed(2));
  const uniqueCues = Array.from(new Set(matchedKeywords)).slice(0, 5);

  return {
    emotion: winner,
    intensity: Number(rawIntensity.toFixed(2)),
    valence,
    arousal,
    scores: {
      neutral: Number(scores.neutral.toFixed(2)),
      happy: Number(scores.happy.toFixed(2)),
      sad: Number(scores.sad.toFixed(2)),
      angry: Number(scores.angry.toFixed(2)),
      surprised: Number(scores.surprised.toFixed(2)),
    },
    matchedKeywords: uniqueCues,
    negated: negatedAny,
    summary:
      winner === 'neutral'
        ? 'Balanced/neutral sentiment detected; holding baseline state.'
        : `Detected ${winner} (${Math.round(rawIntensity * 100)}%)${
            uniqueCues.length ? ` via ${uniqueCues.join(', ')}` : ''
          }.`,
  };
}

export interface TransitionResult {
  state: EmotionMachineState;
  transitioned: boolean;
  triggeredGesture: GestureId;
  logEntry: EmotionTransitionLog | null;
}

function appendHistory(
  existing: EmotionTransitionLog[],
  entry: EmotionTransitionLog
): EmotionTransitionLog[] {
  return [entry, ...existing].slice(0, 12);
}

export function transitionEmotionDirect(
  machine: EmotionMachineState,
  target: CoreEmotionState,
  nowMs: number,
  options?: {
    source?: EmotionTransitionLog['source'];
    inputPreview?: string;
    intensity?: number;
    gestureOverride?: GestureId;
    reason?: string;
    analysis?: SentimentAnalysis | null;
  }
): TransitionResult {
  const from = machine.current;
  const rule = getTransitionRule(from, target);
  const meta = CORE_EMOTION_META[target];
  const gesture = options?.gestureOverride ?? rule.entryGesture;
  const intensity = options?.intensity ?? (target === 'neutral' ? 0.5 : 0.85);
  const source = options?.source ?? 'manual';
  const changed = from !== target;

  const logEntry: EmotionTransitionLog = {
    id: `em-${Math.round(nowMs)}-${target}-${machine.history.length}`,
    atMs: nowMs,
    from,
    to: target,
    source,
    inputPreview: (options?.inputPreview ?? target).slice(0, 72),
    gesture,
    intensity,
    valence: options?.analysis?.valence ?? meta.valence,
    arousal: options?.analysis?.arousal ?? meta.arousal,
    transitionMs: rule.transitionMs,
    reason: options?.reason ?? rule.reason,
  };

  const nextState: EmotionMachineState = {
    ...machine,
    current: target,
    previous: changed ? from : machine.previous,
    intensity,
    enteredAtMs: nowMs,
    transitionMs: rule.transitionMs,
    decayAfterMs: meta.decayAfterMs,
    valence: logEntry.valence,
    arousal: logEntry.arousal,
    activeCurve: rule.curve,
    lastGesture: gesture,
    lastAnalysis: options?.analysis !== undefined ? options.analysis : machine.lastAnalysis,
    history: appendHistory(machine.history, logEntry),
  };

  return {
    state: nextState,
    transitioned: changed,
    triggeredGesture: gesture,
    logEntry,
  };
}

export function transitionEmotionByChat(
  machine: EmotionMachineState,
  message: string,
  nowMs: number
): TransitionResult & { analysis: SentimentAnalysis } {
  const analysis = analyzeChatSentiment(message);
  const result = transitionEmotionDirect(machine, analysis.emotion, nowMs, {
    source: 'chat',
    inputPreview: message.trim(),
    intensity: analysis.intensity,
    analysis,
    reason: analysis.summary,
    gestureOverride:
      analysis.emotion === 'neutral'
        ? 'nod'
        : CORE_EMOTION_META[analysis.emotion].defaultGesture,
  });

  return { ...result, analysis };
}

/**
 * Advances the state machine clock and decays non-neutral states back to neutral
 * once their decay timer elapses (when autoDecay is enabled).
 */
export function tickEmotionMachine(
  machine: EmotionMachineState,
  nowMs: number,
  baselineEmotion: CoreEmotionState = 'neutral'
): TransitionResult {
  if (
    !machine.autoDecay ||
    machine.current === baselineEmotion ||
    machine.decayAfterMs === null
  ) {
    return {
      state: machine,
      transitioned: false,
      triggeredGesture: 'none',
      logEntry: null,
    };
  }

  const elapsed = nowMs - machine.enteredAtMs;
  if (elapsed < machine.decayAfterMs) {
    return {
      state: machine,
      transitioned: false,
      triggeredGesture: 'none',
      logEntry: null,
    };
  }

  return transitionEmotionDirect(machine, baselineEmotion, nowMs, {
    source: 'decay',
    inputPreview: `Settled to ${baselineEmotion} baseline after ${(machine.decayAfterMs / 1000).toFixed(1)}s`,
    intensity: baselineEmotion === 'neutral' ? 0.5 : 0.62,
    gestureOverride: 'none',
  });
}

export function getEmotionRigAdjustment(
  emotion: EmotionId,
  intensity = 1.0
): EmotionRigAdjustment {
  const pose = EMOTION_POSES[emotion] ?? EMOTION_POSES.neutral;
  const k = clamp(intensity, 0.2, 1.0);
  return {
    browAngleDeg: Number((pose.browLRot * k).toFixed(1)),
    browOffsetPx: Number((pose.browY * k).toFixed(1)),
    eyeOpenScale: Number((1 + (pose.eyeOpen - 1) * k).toFixed(2)),
    pupilScale: Number((1 + (pose.pupilScale - 1) * k).toFixed(2)),
    mouthCurve: Number((pose.smile * k).toFixed(2)),
    mouthOpenBase: Number((pose.mouthOpenBase * k).toFixed(2)),
    headTiltDeg: Number((pose.headTilt * k).toFixed(1)),
    shoulderOffsetPx: Number((pose.shoulderLift * k).toFixed(1)),
    cheekFlush: Number((pose.cheekTint * k).toFixed(2)),
  };
}
