import type { SpeechPlan } from './types';
import { buildSpeechPlan } from './speechSync';
import { clampVoiceProfile, type VoiceProfile } from './voiceProfiles';

export interface SpeechChunk {
  text: string;
  pitch: number;
  rate: number;
  volume: number;
  pauseAfterMs: number;
}

export interface SpeechEngineCallbacks {
  onStart?: (chunks: SpeechChunk[]) => void;
  onChunkStart?: (index: number, chunk: SpeechChunk) => void;
  onEnd?: () => void;
  onError?: (reason: string) => void;
}

/**
 * Formats input text to express species-specific cadence and articulation cues
 * (e.g., clipped mechanical pauses for Vex-3, rhythmic gulps for frogs, mid-word pauses for Moss Slime).
 */
export function formatTextForVoiceProfile(text: string, profile: VoiceProfile): string {
  const cleaned = text.trim();
  if (!cleaned) return '';

  if (profile.tone === 'gurgling' && profile.cadence === 'elongated') {
    // Slow wet articulation with mid-word ellipsis pauses on longer words
    return cleaned
      .split(/\s+/)
      .map((word) => {
        if (word.length >= 6 && !word.includes('...')) {
          const mid = Math.floor(word.length / 2);
          return `${word.slice(0, mid)}... ${word.slice(mid)}`;
        }
        return word;
      })
      .join(' ... ');
  }

  if (profile.cadence === 'clipped') {
    // Enforce crisp breaks after punctuation & short mechanical pauses
    return cleaned.replace(/([,;:])\s+/g, '. ').replace(/\s+-\s+/g, '. ');
  }

  if (profile.cadence === 'elongated') {
    return cleaned.replace(/,\s+/g, '... ').replace(/\.\s+/g, '... ');
  }

  return cleaned;
}

/**
 * Splits text into cadence-paced SpeechChunks carrying per-chunk pitch shifts,
 * breathiness-attenuated volume, and deliberate pause timings for local TTS.
 */
export function buildVoiceChunks(
  text: string,
  profileInput: VoiceProfile,
  baseVolume = 0.92
): SpeechChunk[] {
  const profile = clampVoiceProfile(profileInput);
  const formatted = formatTextForVoiceProfile(text, profile);
  if (!formatted) return [];

  const splitPattern =
    profile.cadence === 'clipped' || profile.cadence === 'deliberate'
      ? /[^.!?;]+[.!?;]*/g
      : profile.cadence === 'rhythmic'
        ? /[^.!?,]+[.!?,]*/g
        : /[^.!?]+[.!?]*/g;

  const rawParts = (formatted.match(splitPattern) ?? [formatted])
    .map((p) => p.trim())
    .filter(Boolean);

  const pauseScale = profile.pauseScale ?? 1.0;
  const wobble = profile.pitchWobble ?? 0.05;
  // Higher breathiness softens peak TTS volume slightly to read whisper-soft
  const volume = Math.max(0.2, Math.min(1.0, baseVolume * (1 - profile.breathiness * 0.32)));

  return rawParts.map((part, idx) => {
    // Prism Alien / harmonic shifting pitch across chunks; Aether Orb gentle rising intonation
    let pitchOffset = Math.sin(idx * 1.7 + 0.4) * wobble;
    if (profile.cadence === 'elongated' && profile.tone === 'harmonic' && part.endsWith('?')) {
      pitchOffset += 0.18;
    }
    const chunkPitch = Math.max(0, Math.min(2, Number((profile.pitch + pitchOffset).toFixed(2))));

    let pauseAfterMs = 180 * pauseScale;
    if (profile.cadence === 'rapid') pauseAfterMs = 75 * pauseScale;
    else if (profile.cadence === 'clipped') pauseAfterMs = 260 * pauseScale;
    else if (profile.cadence === 'deliberate') pauseAfterMs = 380 * pauseScale;
    else if (profile.cadence === 'rhythmic') pauseAfterMs = 160 * pauseScale;
    else if (profile.cadence === 'elongated') pauseAfterMs = 420 * pauseScale;

    return {
      text: part,
      pitch: chunkPitch,
      rate: profile.speed,
      volume: Number(volume.toFixed(2)),
      pauseAfterMs: Math.round(pauseAfterMs),
    };
  });
}

/**
 * Builds a lip-sync SpeechPlan synchronized to the VoiceProfile's speed and cadence pauses.
 */
export function buildCadenceSpeechPlan(text: string, profileInput: VoiceProfile): SpeechPlan {
  const profile = clampVoiceProfile(profileInput);
  const formatted = formatTextForVoiceProfile(text, profile);
  const basePlan = buildSpeechPlan(formatted, profile.speed);
  const pauseFactor = profile.pauseScale ?? 1.0;

  if (Math.abs(pauseFactor - 1.0) < 0.05) return basePlan;

  // Stretch rest gaps gently to match deliberate/elongated/gurgling/clipped cadence
  let shift = 0;
  const adjustedVisemes = basePlan.visemes.map((v) => {
    const dur = v.endMs - v.startMs;
    const scale = v.viseme === 'rest' ? pauseFactor : profile.cadence === 'elongated' ? 1.18 : 1.0;
    const nextStart = v.startMs + shift;
    const nextDur = dur * scale;
    shift += nextDur - dur;
    return {
      ...v,
      startMs: nextStart,
      endMs: nextStart + nextDur,
    };
  });

  const totalDurationMs = Math.max(
    basePlan.totalDurationMs,
    adjustedVisemes[adjustedVisemes.length - 1]?.endMs ?? basePlan.totalDurationMs
  );

  return {
    ...basePlan,
    visemes: adjustedVisemes,
    totalDurationMs,
  };
}

/**
 * Picks a local SpeechSynthesisVoice heuristic match for the species profile if available.
 */
export function pickSystemVoice(
  voices: SpeechSynthesisVoice[],
  profile: VoiceProfile
): SpeechSynthesisVoice | null {
  if (!voices || voices.length === 0) return null;
  const en = voices.filter((v) => /^en/i.test(v.lang));
  const pool = en.length > 0 ? en : voices;

  if (profile.pitch >= 1.3) {
    return (
      pool.find((v) => /(samantha|victoria|karen|zira|aria|jenny|female)/i.test(v.name)) ??
      pool[0]
    );
  }
  if (profile.pitch <= 0.85) {
    return (
      pool.find((v) => /(daniel|alex|fred|david|guy|male|deep|bass)/i.test(v.name)) ??
      pool[0]
    );
  }
  return pool.find((v) => v.default) ?? pool[0];
}

/**
 * Local offline Web Speech API engine applying RigForge VoiceProfiles
 * (pitch, speed, tone articulation, cadence chunking, and breathiness).
 */
export class SpeechEngine {
  private active = false;
  private timerId: number | null = null;
  private runToken = 0;

  public isSpeaking(): boolean {
    return this.active;
  }

  public stop(): void {
    this.runToken += 1;
    this.active = false;
    if (this.timerId !== null && typeof window !== 'undefined') {
      window.clearTimeout(this.timerId);
      this.timerId = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore restricted environment synthesis cancellation errors
      }
    }
  }

  public speak(
    text: string,
    profile: VoiceProfile,
    callbacks: SpeechEngineCallbacks = {}
  ): SpeechChunk[] {
    this.stop();
    const chunks = buildVoiceChunks(text, profile);
    if (chunks.length === 0) return [];

    const token = ++this.runToken;
    this.active = true;
    callbacks.onStart?.(chunks);

    const hasSynth = typeof window !== 'undefined' && 'speechSynthesis' in window;
    if (!hasSynth) {
      // Visual-only fallback in headless / offline contexts without TTS voices
      const fallbackPlan = buildCadenceSpeechPlan(text, profile);
      callbacks.onChunkStart?.(0, chunks[0]);
      if (typeof window !== 'undefined') {
        this.timerId = window.setTimeout(() => {
          if (this.runToken !== token) return;
          this.active = false;
          callbacks.onEnd?.();
        }, Math.max(400, Math.round(fallbackPlan.totalDurationMs)));
      } else {
        this.active = false;
      }
      return chunks;
    }

    const voices = window.speechSynthesis.getVoices?.() ?? [];
    const selectedVoice = pickSystemVoice(voices, profile);

    const speakChunk = (index: number) => {
      if (this.runToken !== token) return;
      if (index >= chunks.length) {
        this.active = false;
        callbacks.onEnd?.();
        return;
      }

      const chunk = chunks[index];
      callbacks.onChunkStart?.(index, chunk);

      try {
        const utt = new SpeechSynthesisUtterance(chunk.text);
        utt.pitch = chunk.pitch;
        utt.rate = chunk.rate;
        utt.volume = chunk.volume;
        if (selectedVoice) utt.voice = selectedVoice;

        const scheduleNext = () => {
          if (this.runToken !== token) return;
          if (index + 1 >= chunks.length) {
            this.active = false;
            callbacks.onEnd?.();
            return;
          }
          this.timerId = window.setTimeout(() => speakChunk(index + 1), chunk.pauseAfterMs);
        };

        utt.onend = scheduleNext;
        utt.onerror = () => {
          if (this.runToken !== token) return;
          callbacks.onError?.('Local TTS unavailable; continuing visual lip-sync.');
          scheduleNext();
        };

        window.speechSynthesis.speak(utt);
      } catch {
        this.active = false;
        callbacks.onError?.('Local SpeechSynthesis blocked in this browser context.');
        callbacks.onEnd?.();
      }
    };

    speakChunk(0);
    return chunks;
  }
}
