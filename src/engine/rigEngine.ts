import { extractSpeciesMorphs } from './emotionInterpolator';
import { getEffectiveSpecies } from './species';
import type {
  AvatarProfile,
  BehaviorAdditiveOffsets,
  BehaviorNodeId,
  EmotionId,
  EmotionPose,
  GestureDefinition,
  GestureId,
  GestureKeyframe,
  InterpolatedRigState,
  RigFrameState,
  SpeciesMorphState,
  TransitionCurve,
  VisemeId,
} from './types';
import { ZERO_BEHAVIOR_OFFSETS } from './behaviorEngine';

export const EMOTION_POSES: Record<EmotionId, EmotionPose> = {
  neutral: {
    browLRot: 0,
    browRRot: 0,
    browY: 0,
    eyeOpen: 1.0,
    pupilScale: 1.0,
    smile: 0.14,
    mouthOpenBase: 0,
    cheekTint: 0.12,
    headTilt: 0,
    headLift: 0,
    shoulderLift: 0,
  },
  happy: {
    browLRot: -4,
    browRRot: 4,
    browY: -2.8,
    eyeOpen: 0.88,
    pupilScale: 1.08,
    smile: 0.92,
    mouthOpenBase: 0.08,
    cheekTint: 0.55,
    headTilt: -2.5,
    headLift: -2,
    shoulderLift: -2,
  },
  sad: {
    browLRot: -14,
    browRRot: 14,
    browY: 2.2,
    eyeOpen: 0.72,
    pupilScale: 0.96,
    smile: -0.78,
    mouthOpenBase: 0,
    cheekTint: 0.08,
    headTilt: -5.5,
    headLift: 5.5,
    shoulderLift: 5.5,
  },
  angry: {
    browLRot: 18,
    browRRot: -18,
    browY: 5.2,
    eyeOpen: 0.76,
    pupilScale: 0.82,
    smile: -0.88,
    mouthOpenBase: 0.06,
    cheekTint: 0.62,
    headTilt: 1.5,
    headLift: 2.5,
    shoulderLift: -4.5,
  },
  curious: {
    browLRot: -9,
    browRRot: 5,
    browY: -4.2,
    eyeOpen: 1.12,
    pupilScale: 1.05,
    smile: 0.2,
    mouthOpenBase: 0.04,
    cheekTint: 0.16,
    headTilt: 6.5,
    headLift: -1,
    shoulderLift: 0,
  },
  focused: {
    browLRot: 7,
    browRRot: -7,
    browY: 2.6,
    eyeOpen: 0.82,
    pupilScale: 0.94,
    smile: -0.05,
    mouthOpenBase: 0,
    cheekTint: 0.06,
    headTilt: -1,
    headLift: 1.5,
    shoulderLift: 1,
  },
  surprised: {
    browLRot: -5,
    browRRot: 5,
    browY: -6.8,
    eyeOpen: 1.24,
    pupilScale: 0.86,
    smile: 0.0,
    mouthOpenBase: 0.36,
    cheekTint: 0.28,
    headTilt: 0,
    headLift: -4,
    shoulderLift: -5,
  },
  empathetic: {
    browLRot: -8,
    browRRot: 8,
    browY: -1.6,
    eyeOpen: 0.92,
    pupilScale: 1.12,
    smile: 0.38,
    mouthOpenBase: 0,
    cheekTint: 0.34,
    headTilt: 4.5,
    headLift: 2,
    shoulderLift: -1,
  },
};

export const VISEME_SHAPES: Record<
  VisemeId,
  { open: number; width: number; round: number; label: string; example: string }
> = {
  rest: { open: 0.0, width: 1.0, round: 0.0, label: 'Rest', example: 'silent' },
  A: { open: 0.88, width: 1.08, round: 0.2, label: 'A / Ah', example: 'father' },
  E: { open: 0.44, width: 1.22, round: 0.0, label: 'E / Eh', example: 'hello' },
  I: { open: 0.24, width: 1.26, round: 0.0, label: 'I / Ee', example: 'see' },
  O: { open: 0.72, width: 0.68, round: 0.92, label: 'O / Oh', example: 'local' },
  U: { open: 0.36, width: 0.56, round: 1.0, label: 'U / Oo', example: 'you' },
  FV: { open: 0.16, width: 0.96, round: 0.15, label: 'F / V', example: 'voice' },
  MBP: { open: 0.02, width: 0.94, round: 0.1, label: 'M / B / P', example: 'map' },
};

export function applyEasing(t: number, curve: TransitionCurve): number {
  const x = Math.max(0, Math.min(1, t));
  switch (curve) {
    case 'easeOutCubic':
      return 1 - Math.pow(1 - x, 3);
    case 'easeInOutSine':
      return -(Math.cos(Math.PI * x) - 1) / 2;
    case 'snappy':
      return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
    case 'spring': {
      const c4 = (2 * Math.PI) / 3.4;
      if (x === 0 || x === 1) return x;
      return Math.pow(2, -9 * x) * Math.sin((x * 9 - 0.75) * c4) + 1;
    }
    default:
      return x;
  }
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function interpolateEmotionPose(
  from: EmotionPose,
  to: EmotionPose,
  amount: number
): EmotionPose {
  const t = clamp(amount, 0, 1);
  return {
    browLRot: lerp(from.browLRot, to.browLRot, t),
    browRRot: lerp(from.browRRot, to.browRRot, t),
    browY: lerp(from.browY, to.browY, t),
    eyeOpen: lerp(from.eyeOpen, to.eyeOpen, t),
    pupilScale: lerp(from.pupilScale, to.pupilScale, t),
    smile: lerp(from.smile, to.smile, t),
    mouthOpenBase: lerp(from.mouthOpenBase, to.mouthOpenBase, t),
    cheekTint: lerp(from.cheekTint, to.cheekTint, t),
    headTilt: lerp(from.headTilt, to.headTilt, t),
    headLift: lerp(from.headLift, to.headLift, t),
    shoulderLift: lerp(from.shoulderLift, to.shoulderLift, t),
  };
}

export function sampleGestureKeyframes(
  gesture: GestureDefinition,
  progress: number,
  curve: TransitionCurve
): Required<Omit<GestureKeyframe, 't'>> {
  const p = clamp(progress, 0, 1);
  const frames = gesture.keyframes;
  let k0 = frames[0];
  let k1 = frames[frames.length - 1];

  for (let i = 0; i < frames.length - 1; i++) {
    if (p >= frames[i].t && p <= frames[i + 1].t) {
      k0 = frames[i];
      k1 = frames[i + 1];
      break;
    }
  }

  const span = Math.max(0.0001, k1.t - k0.t);
  const localT = applyEasing((p - k0.t) / span, curve === 'spring' ? 'easeInOutSine' : curve);

  const pick = (key: keyof Omit<GestureKeyframe, 't'>) =>
    lerp(k0[key] ?? 0, k1[key] ?? 0, localT);

  return {
    headRot: pick('headRot'),
    headX: pick('headX'),
    headY: pick('headY'),
    torsoY: pick('torsoY'),
    torsoRot: pick('torsoRot'),
    shoulderL: pick('shoulderL'),
    shoulderR: pick('shoulderR'),
    armLRot: pick('armLRot'),
    armRRot: pick('armRRot'),
    browOffset: pick('browOffset'),
    eyeOpenDelta: pick('eyeOpenDelta'),
    gazeX: pick('gazeX'),
    gazeY: pick('gazeY'),
  };
}

export interface RigSimulationInputs {
  timeMs: number;
  emotion: EmotionId;
  emotionBlend?: number; // 0-1
  previousPose?: EmotionPose;
  interpolatedPose?: InterpolatedRigState;
  transitionWeights?: Record<EmotionId, number>;
  gestureId: GestureId;
  gestureStartMs: number;
  pointerX: number; // -1 to 1
  pointerY: number; // -1 to 1
  isSpeaking: boolean;
  viseme: VisemeId;
  audioOpenness: number; // 0 - 1
  reducedMotion?: boolean;
  behavior?: BehaviorAdditiveOffsets;
  gazeOverride?: {
    x: number;
    y: number;
    headLeadX: number;
    headLeadY: number;
    pupilBonus: number;
    earAlert: number;
    breathLift: number;
    forceBlink: boolean;
  };
  moodBaseline?: {
    smileBias: number;
    browBiasY: number;
    cheekBonus: number;
    pupilBonus: number;
    headTiltBias: number;
  };
}

export interface RigSimulationMemory {
  currentPose: EmotionPose;
  lastEmotion: EmotionId;
  nextBlinkMs: number;
  blinkStartMs: number;
  lastTimeMs: number;
  emotionWeights: Record<EmotionId, number>;
}

export function createRigMemory(initialEmotion: EmotionId = 'neutral'): RigSimulationMemory {
  return {
    currentPose: { ...EMOTION_POSES[initialEmotion] },
    lastEmotion: initialEmotion,
    nextBlinkMs: 2600,
    blinkStartMs: -1000,
    lastTimeMs: 0,
    emotionWeights: {
      neutral: initialEmotion === 'neutral' ? 1 : 0,
      happy: initialEmotion === 'happy' ? 1 : 0,
      sad: initialEmotion === 'sad' ? 1 : 0,
      angry: initialEmotion === 'angry' ? 1 : 0,
      curious: initialEmotion === 'curious' ? 1 : 0,
      focused: initialEmotion === 'focused' ? 1 : 0,
      surprised: initialEmotion === 'surprised' ? 1 : 0,
      empathetic: initialEmotion === 'empathetic' ? 1 : 0,
    },
  };
}

export function computeBehaviorNode(params: {
  isSpeaking: boolean;
  gestureActive: boolean;
  blinkAmount: number;
  hasPointerGaze: boolean;
  breathDepth: number;
}): BehaviorNodeId {
  if (params.isSpeaking) return 'Speaking';
  if (params.gestureActive) return 'GestureOverride';
  if (params.blinkAmount > 0.15) return 'BlinkScheduler';
  if (params.hasPointerGaze) return 'GazeDrift';
  if (params.breathDepth > 0.15) return 'SubtleBreathSway';
  return 'Rest';
}

export function stepRigFrame(
  profile: AvatarProfile,
  inputs: RigSimulationInputs,
  memory: RigSimulationMemory
): RigFrameState {
  const dt = Math.min(80, Math.max(0, inputs.timeMs - memory.lastTimeMs));
  memory.lastTimeMs = inputs.timeMs;

  const { movement, visual } = profile;
  const speed = movement.idleSpeed;
  const motionScale = inputs.reducedMotion ? 0.15 : 1.0;

  // 1. Emotion-driven pose interpolation (uses EmotionInterpolator when provided)
  const interp = inputs.interpolatedPose;
  const targetPose = EMOTION_POSES[inputs.emotion];
  const blendFactor = inputs.reducedMotion
    ? 1
    : 1 - Math.exp(-dt * (movement.transitionCurve === 'snappy' ? 0.015 : 0.009));

  if (interp) {
    memory.currentPose = {
      browLRot: interp.browLRot,
      browRRot: interp.browRRot,
      browY: interp.browY,
      eyeOpen: interp.eyeOpen,
      pupilScale: interp.pupilScale,
      smile: interp.smile,
      mouthOpenBase: interp.mouthOpenBase,
      cheekTint: interp.cheekTint,
      headTilt: interp.headTilt,
      headLift: interp.headLift,
      shoulderLift: interp.shoulderLift,
    };
  } else {
    memory.currentPose = interpolateEmotionPose(memory.currentPose, targetPose, blendFactor);
  }

  // Track normalized emotion blend weights for UI diagnostics
  const emotionKeys: EmotionId[] = [
    'neutral',
    'happy',
    'sad',
    'angry',
    'curious',
    'focused',
    'surprised',
    'empathetic',
  ];
  if (inputs.transitionWeights) {
    for (const key of emotionKeys) {
      memory.emotionWeights[key] = inputs.transitionWeights[key] ?? 0;
    }
  } else {
    for (const key of emotionKeys) {
      const goal = key === inputs.emotion ? 1 : 0;
      memory.emotionWeights[key] = lerp(memory.emotionWeights[key] ?? 0, goal, blendFactor);
    }
  }

  // Additive Behavior Layer offsets (never override active emotion states)
  const beh = inputs.behavior ?? ZERO_BEHAVIOR_OFFSETS;

  // 2. Blink Scheduler node (combines scheduler with additive behavior blink)
  let blinkAmount = 0;
  if (!inputs.reducedMotion) {
    if (inputs.timeMs >= memory.nextBlinkMs) {
      memory.blinkStartMs = inputs.timeMs;
      // Deterministic gentle pseudo-variation so blinks feel organic without external RNG calls
      const jitter = Math.sin(inputs.timeMs * 0.0037) * 900;
      memory.nextBlinkMs = inputs.timeMs + Math.max(1500, movement.blinkIntervalMs + jitter);
    }
    const blinkElapsed = inputs.timeMs - memory.blinkStartMs;
    const blinkDuration = 165;
    if (blinkElapsed >= 0 && blinkElapsed <= blinkDuration) {
      const norm = blinkElapsed / blinkDuration;
      blinkAmount = norm < 0.45 ? norm / 0.45 : (1 - norm) / 0.55;
      blinkAmount = clamp(blinkAmount, 0, 1);
    }
    blinkAmount = clamp(Math.max(blinkAmount, beh.blinkAdd), 0, 1);
    if (inputs.gazeOverride?.forceBlink) {
      blinkAmount = clamp(Math.max(blinkAmount, 0.92), 0, 1);
    }
  }

  // 3. Idle breathing & sway node
  const phase = (inputs.timeMs / 1000) * speed;
  const breath = Math.sin(phase * 1.55) * 4.2 * movement.breathDepth * motionScale;
  const swayX = Math.sin(phase * 0.72) * 3.8 * movement.headSway * motionScale;
  const swayRot = Math.sin(phase * 0.55) * 2.1 * movement.headSway * motionScale;
  const driftGazeX = Math.sin(phase * 0.41) * 0.14 * movement.headSway * motionScale;
  const driftGazeY = Math.cos(phase * 0.33) * 0.08 * movement.headSway * motionScale;

  // 4. Gesture Override node
  let gestureActive = false;
  let gestureProgress = 0;
  let gDelta = {
    headRot: 0,
    headX: 0,
    headY: 0,
    torsoY: 0,
    torsoRot: 0,
    shoulderL: 0,
    shoulderR: 0,
    armLRot: 0,
    armRRot: 0,
    browOffset: 0,
    eyeOpenDelta: 0,
    gazeX: 0,
    gazeY: 0,
  };

  if (inputs.gestureId !== 'none') {
    const def = movement.gestures.find((g) => g.id === inputs.gestureId);
    if (def) {
      const elapsed = inputs.timeMs - inputs.gestureStartMs;
      if (elapsed >= 0 && elapsed <= def.durationMs) {
        gestureActive = true;
        gestureProgress = elapsed / def.durationMs;
        gDelta = sampleGestureKeyframes(def, gestureProgress, movement.transitionCurve);
      }
    }
  }

  // 5. Gaze target (GazeReactiveEngine saccades/tracking when provided, else direct pointer + drift)
  const gOv = inputs.gazeOverride;
  const hasPointerGaze =
    Math.abs(inputs.pointerX) > 0.04 ||
    Math.abs(inputs.pointerY) > 0.04 ||
    (gOv ? Math.hypot(gOv.x, gOv.y) > 0.14 : false);
  const gazeX = gOv
    ? clamp(gOv.x + gDelta.gazeX, -1, 1)
    : clamp(inputs.pointerX * 0.85 + driftGazeX + gDelta.gazeX, -1, 1);
  const gazeY = gOv
    ? clamp(gOv.y + gDelta.gazeY, -1, 1)
    : clamp(inputs.pointerY * 0.65 + driftGazeY + gDelta.gazeY, -1, 1);
  const headLeadX = gOv ? gOv.headLeadX : gazeX * 0.85;
  const headLeadY = gOv ? gOv.headLeadY : gazeY * 0.65;

  // 6. Lip-sync viseme & openness computation
  const vShape = VISEME_SHAPES[inputs.viseme];
  const mouthOpen = inputs.isSpeaking
    ? clamp(Math.max(vShape.open * 0.9, inputs.audioOpenness), 0, 1)
    : clamp(memory.currentPose.mouthOpenBase + inputs.audioOpenness, 0, 1);

  // 7. Hierarchical 2D bone transforms (local/relative to anchor 200, 260)
  const shoulderW = visual.proportions.shoulderWidth;
  const neckL = visual.proportions.neckLength;
  const headS = visual.proportions.headScale;
  const speakBounce = inputs.isSpeaking ? Math.sin(phase * 4.5) * 1.6 * motionScale : 0;

  const activeBehavior = computeBehaviorNode({
    isSpeaking: inputs.isSpeaking,
    gestureActive,
    blinkAmount,
    hasPointerGaze,
    breathDepth: movement.breathDepth,
  });

  const mb = inputs.moodBaseline;
  const headRot =
    memory.currentPose.headTilt +
    (mb?.headTiltBias ?? 0) +
    swayRot +
    gDelta.headRot +
    headLeadX * 5.2 * motionScale +
    beh.headRot * motionScale;

  const species = getEffectiveSpecies(profile);
  const isHumanoid = species.bodyPlan === 'humanoid';
  const sRig = species.rig;

  // Emotion-driven species morphs (smoothly interpolated when EmotionInterpolator supplies pose)
  const baseMorphs: SpeciesMorphState = interp
    ? extractSpeciesMorphs(interp)
    : {
        earPerk:
          inputs.emotion === 'surprised'
            ? -12
            : inputs.emotion === 'happy'
              ? -6
              : inputs.emotion === 'sad'
                ? 22
                : inputs.emotion === 'angry'
                  ? 28
                  : inputs.emotion === 'curious'
                    ? -8
                    : 0,
        tailFreq:
          inputs.emotion === 'happy'
            ? 2.7
            : inputs.emotion === 'angry'
              ? 3.6
              : inputs.emotion === 'sad'
                ? 0.55
                : 1.35,
        tailAmp:
          inputs.emotion === 'happy'
            ? 11.5
            : inputs.emotion === 'angry'
              ? 8.5
              : inputs.emotion === 'sad'
                ? 2.8
                : 5.5,
        tailDroop: inputs.emotion === 'sad' ? 18 : inputs.emotion === 'angry' ? -14 : 0,
        bodySquashBoost: 0,
        throatPulse: inputs.isSpeaking ? 0.6 : 0.15,
        antennaeGlow: 0.5,
        hoverBoost: 0,
      };

  const activeMorphs: SpeciesMorphState = {
    ...baseMorphs,
    throatPulse: clamp(baseMorphs.throatPulse + beh.throatSwell * 0.72 * motionScale, 0, 1),
    antennaeGlow: clamp(baseMorphs.antennaeGlow + beh.coreShimmer * 0.5 * motionScale, 0, 1),
  };

  const hoverOffset =
    (sRig.hoverAmp > 0
      ? Math.sin(phase * 1.4 * sRig.hoverSpeed) * sRig.hoverAmp * motionScale +
        activeMorphs.hoverBoost * motionScale
      : activeMorphs.hoverBoost * 0.25 * motionScale) +
    beh.hoverLift * motionScale;
  const squashBreath =
    Math.sin(phase * 1.55) * sRig.squashAmt * movement.breathDepth * motionScale +
    activeMorphs.bodySquashBoost * motionScale +
    beh.orbPulse * 0.55 * motionScale +
    beh.oozeWave * 0.035 * motionScale;

  const emotionEarPerk = activeMorphs.earPerk + (gOv?.earAlert ?? 0);
  const emotionTailFreq = activeMorphs.tailFreq;
  const emotionTailAmp = activeMorphs.tailAmp;
  const tailDroop = activeMorphs.tailDroop;
  const eyeOffsetY = (interp?.eyeOffsetY ?? 0) * motionScale;
  const mouthWidthScale = interp?.mouthWidthScale ?? 1;

  const rootY = isHumanoid ? 318 : sRig.rootY;
  const shoulderOffsetX = 64 * shoulderW;
  const shoulderBaseY = -36 + memory.currentPose.shoulderLift + breath * 0.3;
  const torsoY =
    breath * 0.55 +
    gDelta.torsoY +
    speakBounce * 0.4 +
    hoverOffset +
    beh.torsoY * motionScale +
    (gOv?.breathLift ?? 0);
  const neckY = isHumanoid ? -72 - (neckL - 1) * 14 : sRig.headY * 0.35;
  const headY = isHumanoid
    ? -62 - (neckL - 1) * 16 + memory.currentPose.headLift + gDelta.headY + speakBounce
    : sRig.headY + memory.currentPose.headLift * 0.7 + gDelta.headY + speakBounce * 0.85;
  const limbSpreadX = (isHumanoid ? shoulderOffsetX : 72 * sRig.torsoW * sRig.limbSpread);
  const orbOrbitX = Math.cos(phase * 1.15) * 8 * motionScale;
  const orbOrbitY = Math.sin(phase * 1.6) * 11 * motionScale;

  return {
    bones: {
      root: { x: 200, y: rootY, rot: 0, scaleX: 1, scaleY: 1 },
      torso: {
        x: swayX * 0.35,
        y: torsoY,
        rot: gDelta.torsoRot + swayRot * 0.25 + beh.torsoRot * motionScale + beh.prismRot * 0.35 * motionScale,
        scaleX: (isHumanoid ? 1 : 1 - squashBreath * 0.65) + beh.torsoScaleX * motionScale,
        scaleY: (isHumanoid ? 1 + (breath / 240) * 0.25 : 1 + squashBreath) + beh.torsoScaleY * motionScale,
      },
      neck: { x: 0, y: neckY, rot: -headRot * 0.12, scaleX: 1, scaleY: isHumanoid ? neckL : 1 },
      head: {
        x: swayX * 0.55 + gDelta.headX + headLeadX * 3.8 * motionScale + beh.headX * motionScale,
        y: headY + breath * 0.22 + headLeadY * 2.2 * motionScale + beh.headY * motionScale,
        rot: headRot,
        scaleX: headS * (isHumanoid ? 1 : 1 + squashBreath * 0.3),
        scaleY: headS * (isHumanoid ? 1 : 1 - squashBreath * 0.25),
      },
      eyeL: {
        x: -22 * visual.proportions.eyeSpacing * (isHumanoid ? 1 : sRig.eyeSpacing),
        y: (isHumanoid ? -8 : sRig.eyeY) + gazeY * 2.5 + eyeOffsetY,
        rot: 0,
        scaleX: visual.proportions.eyeSize,
        scaleY: Math.max(
          0.08,
          visual.proportions.eyeSize *
            clamp(memory.currentPose.eyeOpen + gDelta.eyeOpenDelta, 0.25, 1.35) *
            (1 - blinkAmount * 0.94)
        ),
      },
      eyeR: {
        x: 22 * visual.proportions.eyeSpacing * (isHumanoid ? 1 : sRig.eyeSpacing),
        y: (isHumanoid ? -8 : sRig.eyeY) + gazeY * 2.5 + eyeOffsetY,
        rot: 0,
        scaleX: visual.proportions.eyeSize,
        scaleY: Math.max(
          0.08,
          visual.proportions.eyeSize *
            clamp(memory.currentPose.eyeOpen + gDelta.eyeOpenDelta, 0.25, 1.35) *
            (1 - blinkAmount * 0.94)
        ),
      },
      browL: {
        x: -22 * visual.proportions.eyeSpacing,
        y: -26 + visual.proportions.browHeight + memory.currentPose.browY + gDelta.browOffset,
        rot: memory.currentPose.browLRot,
        scaleX: 1,
        scaleY: 1,
      },
      browR: {
        x: 22 * visual.proportions.eyeSpacing,
        y: -26 + visual.proportions.browHeight + memory.currentPose.browY + gDelta.browOffset,
        rot: memory.currentPose.browRRot,
        scaleX: 1,
        scaleY: 1,
      },
      mouth: {
        x: 0,
        y: isHumanoid ? 26 : sRig.mouthY,
        rot: 0,
        scaleX: visual.proportions.mouthWidth * mouthWidthScale * (inputs.isSpeaking ? vShape.width : 1),
        scaleY: 1,
      },
      shoulderL: {
        x: -shoulderOffsetX,
        y: shoulderBaseY + gDelta.shoulderL,
        rot: 0,
        scaleX: 1,
        scaleY: 1,
      },
      shoulderR: {
        x: shoulderOffsetX,
        y: shoulderBaseY + gDelta.shoulderR,
        rot: 0,
        scaleX: 1,
        scaleY: 1,
      },
      armL: {
        x: 0,
        y: 0,
        rot: gDelta.armLRot + Math.sin(phase * 1.1) * 1.5 * motionScale + beh.limbLRot * motionScale,
        scaleX: 1,
        scaleY: 1,
      },
      armR: {
        x: 0,
        y: 0,
        rot: gDelta.armRRot - Math.sin(phase * 1.1) * 1.5 * motionScale + beh.limbRRot * motionScale,
        scaleX: 1,
        scaleY: 1,
      },
      earL: {
        x: -36 * sRig.headW,
        y: -38 * sRig.headH,
        rot:
          -emotionEarPerk +
          Math.sin(phase * 2.1) * 2.8 * motionScale +
          (gestureActive ? gDelta.headRot * 0.35 : 0) +
          (beh.earLRot + beh.antennaBob * 0.5) * motionScale,
        scaleX: sRig.earScale,
        scaleY: sRig.earScale,
      },
      earR: {
        x: 36 * sRig.headW,
        y: -38 * sRig.headH,
        rot:
          emotionEarPerk -
          Math.sin(phase * 2.1 + 0.6) * 2.8 * motionScale +
          (gestureActive ? gDelta.headRot * 0.35 : 0) +
          (beh.earRRot - beh.antennaBob * 0.5) * motionScale,
        scaleX: sRig.earScale,
        scaleY: sRig.earScale,
      },
      tail: {
        x: 42 * sRig.torsoW,
        y: 26 * sRig.torsoH,
        rot:
          tailDroop +
          (Math.sin(phase * 0.52) * 3.8 + Math.sin(phase * 0.23 + 1.4) * 2.2) * motionScale +
          Math.sin(phase * emotionTailFreq) * emotionTailAmp * motionScale +
          beh.tailRot * motionScale,
        scaleX: sRig.tailScale,
        scaleY: sRig.tailScale,
      },
      limbL: {
        x: -limbSpreadX + (species.limbPlan === 'floatingOrbs' ? orbOrbitX : 0),
        y: (species.limbPlan === 'frogLegs' ? 22 : -4) + (species.limbPlan === 'floatingOrbs' ? orbOrbitY : 0) + gDelta.shoulderL * 0.6 + beh.limbLY * motionScale,
        rot: gDelta.armLRot * 0.8 + Math.sin(phase * 1.4) * 3.2 * motionScale + beh.limbLRot * motionScale,
        scaleX: sRig.limbScale,
        scaleY: sRig.limbScale,
      },
      limbR: {
        x: limbSpreadX - (species.limbPlan === 'floatingOrbs' ? orbOrbitX : 0),
        y: (species.limbPlan === 'frogLegs' ? 22 : -4) - (species.limbPlan === 'floatingOrbs' ? orbOrbitY : 0) + gDelta.shoulderR * 0.6 + beh.limbRY * motionScale,
        rot: gDelta.armRRot * 0.8 - Math.sin(phase * 1.4) * 3.2 * motionScale + beh.limbRRot * motionScale,
        scaleX: sRig.limbScale,
        scaleY: sRig.limbScale,
      },
      snout: {
        x: beh.snoutX * motionScale,
        y: (isHumanoid ? 8 : sRig.mouthY - 12) + (inputs.isSpeaking ? Math.abs(Math.sin(phase * 5)) * 2.2 : 0) + beh.snoutY * motionScale,
        rot: 0,
        scaleX: sRig.snoutLength,
        scaleY: sRig.snoutLength * (inputs.isSpeaking ? 1 + mouthOpen * 0.14 : 1),
      },
      appendage: {
        x: 0,
        y: hoverOffset * 0.4,
        rot: (inputs.timeMs / 1000) * 24 * sRig.hoverSpeed * motionScale + beh.prismRot * 2.2 * motionScale,
        scaleX: 1,
        scaleY: 1,
      },
    },
    pose: {
      ...memory.currentPose,
      browY: memory.currentPose.browY + gDelta.browOffset + (mb?.browBiasY ?? 0),
      eyeOpen: clamp(memory.currentPose.eyeOpen + gDelta.eyeOpenDelta, 0.3, 1.3),
      smile: clamp(memory.currentPose.smile + (mb?.smileBias ?? 0), -1, 1),
      cheekTint: clamp(memory.currentPose.cheekTint + (mb?.cheekBonus ?? 0), 0, 1),
      pupilScale: clamp(
        memory.currentPose.pupilScale + (gOv?.pupilBonus ?? 0) + (mb?.pupilBonus ?? 0),
        0.55,
        1.65
      ),
    },
    blinkAmount,
    gazeX,
    gazeY,
    viseme: inputs.viseme,
    mouthOpen,
    mouthWidthMod: (inputs.isSpeaking ? vShape.width : 1) * mouthWidthScale,
    activeBehavior,
    activeGesture: gestureActive ? inputs.gestureId : 'none',
    gestureProgress,
    emotionWeights: { ...memory.emotionWeights },
    morphs: activeMorphs,
    behaviorOffsets: beh,
  };
}
