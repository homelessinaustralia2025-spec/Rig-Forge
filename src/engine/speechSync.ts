import type {
  AvatarProfile,
  EmotionId,
  GestureId,
  ReactionRule,
  SentenceSegment,
  SpeechPlan,
  VisemeEvent,
  VisemeId,
} from './types';
import { VISEME_SHAPES } from './rigEngine';
import { analyzeChatSentiment, CORE_EMOTION_META } from './emotionStateMachine';

export function charToViseme(char: string): VisemeId {
  const c = char.toLowerCase();
  if ('aàáâä'.includes(c)) return 'A';
  if ('eèéêë'.includes(c)) return 'E';
  if ('iìíîïy'.includes(c)) return 'I';
  if ('oòóôö'.includes(c)) return 'O';
  if ('uùúûüw'.includes(c)) return 'U';
  if ('fv'.includes(c)) return 'FV';
  if ('mbp'.includes(c)) return 'MBP';
  if (' .,!?;:-'.includes(c)) return 'rest';
  return 'E';
}

export function analyzeSentenceEmotion(sentence: string): {
  emotion: EmotionId;
  gesture: GestureId;
} {
  const lower = sentence.toLowerCase();
  if (/(hello|hi\b|hey|welcome|good to see)/.test(lower)) {
    return { emotion: 'happy', gesture: 'wave' };
  }
  const sentiment = analyzeChatSentiment(sentence);
  if (sentiment.emotion !== 'neutral') {
    return {
      emotion: sentiment.emotion,
      gesture: CORE_EMOTION_META[sentiment.emotion].defaultGesture,
    };
  }
  if (sentence.trim().endsWith('?') || /(how|why|what|wonder|curious)/.test(lower)) {
    return { emotion: 'curious', gesture: 'tilt' };
  }
  if (/(focus|notice|important|step|build|key|automatically|rig)/.test(lower)) {
    return { emotion: 'focused', gesture: 'emphasize' };
  }
  return { emotion: 'neutral', gesture: 'nod' };
}

export function splitIntoSentences(text: string): string[] {
  const cleaned = text.trim();
  if (!cleaned) return [];
  const parts = cleaned
    .match(/[^.!?]+[.!?]*/g)
    ?.map((s) => s.trim())
    .filter(Boolean);
  return parts && parts.length > 0 ? parts : [cleaned];
}

export function buildSpeechPlan(text: string, rate = 1.0): SpeechPlan {
  const rawSentences = splitIntoSentences(text);
  const clampedRate = Math.max(0.5, Math.min(2.0, rate));
  const charDurationBase = 62 / clampedRate;

  const sentences: SentenceSegment[] = [];
  const visemes: VisemeEvent[] = [];
  let cursorMs = 0;

  rawSentences.forEach((sentenceText, sentenceIndex) => {
    const startMs = cursorMs;
    const { emotion, gesture } = analyzeSentenceEmotion(sentenceText);

    for (let i = 0; i < sentenceText.length; i++) {
      const ch = sentenceText[i];
      const viseme = charToViseme(ch);
      const isPause = '.,!?;:'.includes(ch);
      const isSpace = ch === ' ';
      const dur = isPause
        ? charDurationBase * 3.0
        : isSpace
          ? charDurationBase * 0.72
          : viseme === 'rest'
            ? charDurationBase * 0.65
            : charDurationBase * 1.15;

      const prev = visemes[visemes.length - 1];
      if (prev && prev.viseme === viseme && prev.sentenceIndex === sentenceIndex && !isPause) {
        prev.endMs += dur;
      } else {
        visemes.push({
          viseme,
          openness: VISEME_SHAPES[viseme].open,
          startMs: cursorMs,
          endMs: cursorMs + dur,
          sentenceIndex,
        });
      }
      cursorMs += dur;
    }

    // Small breathing gap between sentences
    if (sentenceIndex < rawSentences.length - 1) {
      visemes.push({
        viseme: 'rest',
        openness: 0,
        startMs: cursorMs,
        endMs: cursorMs + 220 / clampedRate,
        sentenceIndex,
      });
      cursorMs += 220 / clampedRate;
    }

    sentences.push({
      index: sentenceIndex,
      text: sentenceText,
      emotion,
      gesture,
      startMs,
      durationMs: Math.max(250, cursorMs - startMs),
    });
  });

  return {
    rawText: text.trim(),
    sentences,
    visemes,
    totalDurationMs: cursorMs,
  };
}

export function sampleSpeechPlanAt(
  plan: SpeechPlan,
  elapsedMs: number
): {
  active: boolean;
  viseme: VisemeId;
  openness: number;
  sentence: SentenceSegment | null;
} {
  if (!plan || plan.totalDurationMs <= 0 || elapsedMs > plan.totalDurationMs) {
    return { active: false, viseme: 'rest', openness: 0, sentence: null };
  }
  const t = Math.max(0, elapsedMs);
  const sentence =
    plan.sentences.find((s) => t >= s.startMs && t <= s.startMs + s.durationMs) ??
    plan.sentences[plan.sentences.length - 1] ??
    null;

  const event = plan.visemes.find((v) => t >= v.startMs && t <= v.endMs);
  return {
    active: true,
    viseme: event?.viseme ?? 'rest',
    openness: event?.openness ?? 0,
    sentence,
  };
}

/**
 * Pure audio spectrum analyzer: maps low/mid/high energy bins (0-255)
 * from a Web Audio AnalyserNode into a lip-sync viseme & openness value.
 */
export function analyzeAudioBands(frequencyBins: ArrayLike<number>): {
  amplitude: number;
  viseme: VisemeId;
  openness: number;
} {
  const len = frequencyBins.length;
  if (len === 0) {
    return { amplitude: 0, viseme: 'rest', openness: 0 };
  }
  const lowEnd = Math.max(1, Math.floor(len * 0.16));
  const midEnd = Math.max(lowEnd + 1, Math.floor(len * 0.52));

  let low = 0;
  let mid = 0;
  let high = 0;

  for (let i = 0; i < len; i++) {
    const val = frequencyBins[i] / 255;
    if (i < lowEnd) low += val;
    else if (i < midEnd) mid += val;
    else high += val;
  }

  low /= lowEnd;
  mid /= midEnd - lowEnd;
  high /= Math.max(1, len - midEnd);

  const amplitude = Math.min(1, low * 0.45 + mid * 0.4 + high * 0.15);
  if (amplitude < 0.05) {
    return { amplitude, viseme: 'rest', openness: 0 };
  }
  if (low > 0.5 && mid < 0.35) {
    return { amplitude, viseme: 'O', openness: Math.min(1, amplitude * 1.15) };
  }
  if (high > mid && high > 0.25) {
    return { amplitude, viseme: 'FV', openness: Math.min(0.45, amplitude * 0.65) };
  }
  if (mid > 0.42 && amplitude > 0.42) {
    return { amplitude, viseme: 'A', openness: Math.min(1, amplitude * 1.25) };
  }
  if (mid > low) {
    return { amplitude, viseme: 'E', openness: Math.min(0.8, amplitude * 0.95) };
  }
  return { amplitude, viseme: 'U', openness: Math.min(0.65, amplitude * 0.85) };
}

/**
 * Evaluates a user message/event against the profile's personality reaction matrix.
 */
export function evaluatePersonalityTrigger(
  profile: AvatarProfile,
  inputText: string
): ReactionRule | null {
  const clean = inputText.trim();
  if (!clean) return null;

  for (const rule of profile.personality.reactions) {
    if (!rule.pattern.trim()) continue;
    try {
      const regex = new RegExp(rule.pattern, 'i');
      if (regex.test(clean)) {
        return rule;
      }
    } catch {
      if (clean.toLowerCase().includes(rule.pattern.toLowerCase())) {
        return rule;
      }
    }
  }

  // Soft fallback for question marks if no explicit rule matched
  if (clean.includes('?')) {
    return (
      profile.personality.reactions.find((r) => r.triggerType === 'question') ?? null
    );
  }
  return null;
}

export function computeEffectiveVoiceParams(
  profile: AvatarProfile,
  emotion: EmotionId
): { pitch: number; rate: number; volume: number } {
  const shift = profile.voice.toneShifts[emotion] ?? {
    pitchDelta: 0,
    rateDelta: 0,
    volumeDelta: 0,
  };
  return {
    pitch: Math.max(0.5, Math.min(1.8, profile.voice.pitch + shift.pitchDelta)),
    rate: Math.max(0.6, Math.min(1.6, profile.voice.rate + shift.rateDelta)),
    volume: Math.max(0.1, Math.min(1.0, profile.voice.volume + shift.volumeDelta)),
  };
}
