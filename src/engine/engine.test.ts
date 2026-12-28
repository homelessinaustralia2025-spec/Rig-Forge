import test from 'node:test';
import assert from 'node:assert/strict';
import { BUILTIN_PROFILES } from './presets';
import { mapDescriptionToAvatar } from './promptMapper';
import {
  applyEasing,
  createRigMemory,
  EMOTION_POSES,
  interpolateEmotionPose,
  stepRigFrame,
} from './rigEngine';
import {
  analyzeAudioBands,
  buildSpeechPlan,
  evaluatePersonalityTrigger,
  sampleSpeechPlanAt,
} from './speechSync';
import { buildStandaloneHtmlBundle } from './exporter';
import {
  buildHabitatLightingProfile,
  resolveLightingConfig,
  sampleHabitatLightingFrame,
} from './habitatLighting';
import {
  DEFAULT_SPRING_PHYSICS_CONFIG,
  getSpeciesSpringProfile,
  resolveSpringPhysicsConfig,
  SpringPhysicsEngine,
} from './springPhysics';
import {
  buildPropsLibraryJson,
  countEquippedProps,
  filterPropsForSlot,
  formatPropPromptsForSlot,
  getAllSlotAnchors,
  getPropById,
  getPropsForSlot,
  PROP_CATALOG,
  PROP_SLOTS,
  PROP_THEMES,
  randomizeEquippedProps,
  resolveEquippedProps,
} from './propsEngine';
import {
  clampGazeConfig,
  DEFAULT_GAZE_CONFIG,
  GazeReactiveEngine,
  getSpeciesGazePreset,
} from './gazeEngine';
import {
  applyAffinityEvent,
  computeMoodBaseline,
  createDefaultAffinityState,
  getAffinityTierMeta,
  resolveAffinityState,
} from './affinityEngine';
import {
  buildTransparentOverlayBundle,
  computeSpriteSheetLayout,
  decodeCreatureDna,
  encodeCreatureDna,
} from './creatureDna';
import {
  BUILTIN_DIRECTOR_SCENES,
  computeTotalSceneDuration,
  DirectorEngine,
  parseDirectorSceneJson,
  resolveDirectorScene,
} from './directorEngine';
import {
  analyzeChatSentiment,
  createEmotionMachine,
  getEmotionRigAdjustment,
  tickEmotionMachine,
  transitionEmotionByChat,
} from './emotionStateMachine';
import {
  applySpeciesToProfile,
  BUILTIN_SPECIES,
  computeSpeciesEyePositions,
  createProfileFromSpecies,
  getEffectiveSpecies,
  getSpeciesHeadPath,
  getSpeciesInterpolation,
  getSpeciesTorsoPath,
  randomizeSpecies,
} from './species';
import {
  easeOutBounce,
  easeOutElastic,
  EMOTION_INTERPOLATION_TARGETS,
  EmotionInterpolator,
  evaluateInterpolationEasing,
  pickRandomEmotionPair,
  sampleEasingCurve,
  solveCubicBezier,
} from './emotionInterpolator';
import {
  BehaviorEngine,
  generateBehaviorProfile,
  randomizeBehaviorProfile,
} from './behaviorEngine';
import {
  CHARACTER_VOICE_OVERRIDES,
  getCadenceMouthMorph,
  resolveVoiceProfile,
  SPECIES_VOICE_PROFILES,
} from './voiceProfiles';
import {
  buildCadenceSpeechPlan,
  buildVoiceChunks,
  formatTextForVoiceProfile,
} from './speechEngine';
import {
  INTERACTION_ROUTING,
  INTERACTION_TYPES,
  InteractionEngine,
  SPECIES_REACTION_DICTIONARY,
} from './interactionEngine';
import {
  buildEnvironmentFromCodes,
  decodeHabitatDna,
  encodeHabitatDna,
  generateEnvironmentParticles,
  getDefaultEnvironmentForSpecies,
  randomizeEnvironment,
  SPECIES_DEFAULT_DNA,
} from './environmentEngine';
import {
  AmbientAudioEngine,
  buildSoundscapeRecipe,
  computePresenceModulation,
} from './ambientAudioEngine';

test('promptMapper updates style, hair, colors, clothing, accessory, and body type', () => {
  const base = BUILTIN_PROFILES[0];
  const { profile, changes } = mapDescriptionToAvatar(
    'Abstract broad character with silver bob hair, teal eyes, glasses, and a crimson turtleneck',
    base
  );

  assert.equal(profile.visual.style, 'abstract');
  assert.equal(profile.visual.bodyType, 'broad');
  assert.equal(profile.visual.hairStyle, 'bob');
  assert.equal(profile.visual.clothing, 'turtleneck');
  assert.equal(profile.visual.accessory, 'glasses');
  assert.equal(profile.visual.palette.hair, '#A4AEBD');
  assert.equal(profile.visual.palette.eyes, '#2D7D7E');
  assert.equal(profile.visual.palette.primaryCloth, '#8E2B32');
  assert.ok(changes.length >= 6);
});

test('interpolateEmotionPose blends smoothly without NaN', () => {
  const mid = interpolateEmotionPose(EMOTION_POSES.neutral, EMOTION_POSES.happy, 0.5);
  assert.ok(Number.isFinite(mid.smile));
  assert.ok(mid.smile > EMOTION_POSES.neutral.smile);
  assert.ok(mid.smile < EMOTION_POSES.happy.smile);
  assert.equal(applyEasing(0, 'easeOutCubic'), 0);
  assert.equal(applyEasing(1, 'easeOutCubic'), 1);
});

test('stepRigFrame computes valid bone hierarchy and behavior tree states', () => {
  const profile = BUILTIN_PROFILES[0];
  const memory = createRigMemory('neutral');

  const idleFrame = stepRigFrame(
    profile,
    {
      timeMs: 400,
      emotion: 'neutral',
      gestureId: 'none',
      gestureStartMs: 0,
      pointerX: 0,
      pointerY: 0,
      isSpeaking: false,
      viseme: 'rest',
      audioOpenness: 0,
    },
    memory
  );
  assert.equal(idleFrame.activeBehavior, 'SubtleBreathSway');
  assert.ok(Number.isFinite(idleFrame.bones.head.rot));

  const speakFrame = stepRigFrame(
    profile,
    {
      timeMs: 650,
      emotion: 'happy',
      gestureId: 'wave',
      gestureStartMs: 500,
      pointerX: 0.4,
      pointerY: -0.2,
      isSpeaking: true,
      viseme: 'A',
      audioOpenness: 0.7,
    },
    memory
  );
  assert.equal(speakFrame.activeBehavior, 'Speaking');
  assert.equal(speakFrame.activeGesture, 'wave');
  assert.ok(speakFrame.mouthOpen > 0.6);
  assert.notEqual(speakFrame.bones.armR.rot, 0);
});

test('speechSync builds sentence emotions, gestures, and samples visemes', () => {
  const plan = buildSpeechPlan('Hello! How are you feeling today?', 1.0);
  assert.equal(plan.sentences.length, 2);
  assert.equal(plan.sentences[0].emotion, 'happy');
  assert.equal(plan.sentences[0].gesture, 'wave');
  assert.equal(plan.sentences[1].emotion, 'curious');
  assert.equal(plan.sentences[1].gesture, 'tilt');
  assert.ok(plan.totalDurationMs > 500);

  const sample = sampleSpeechPlanAt(plan, 80);
  assert.equal(sample.active, true);
  assert.ok(sample.sentence !== null);
  assert.equal(sampleSpeechPlanAt(plan, plan.totalDurationMs + 500).active, false);
});

test('analyzeAudioBands maps silent and active frequency bins correctly', () => {
  const silence = analyzeAudioBands(new Uint8Array(32).fill(0));
  assert.equal(silence.viseme, 'rest');
  assert.equal(silence.openness, 0);

  const vowelA = new Uint8Array(32).fill(180);
  const resA = analyzeAudioBands(vowelA);
  assert.ok(resA.amplitude > 0.5);
  assert.equal(resA.viseme, 'A');

  const vowelO = new Uint8Array(32).fill(10);
  for (let i = 0; i < 5; i++) vowelO[i] = 220;
  const resO = analyzeAudioBands(vowelO);
  assert.equal(resO.viseme, 'O');
});

test('evaluatePersonalityTrigger matches reaction matrix rules', () => {
  const sora = BUILTIN_PROFILES[0];
  const greet = evaluatePersonalityTrigger(sora, 'Hey there!');
  assert.ok(greet);
  assert.equal(greet.emotion, 'happy');
  assert.equal(greet.gesture, 'wave');

  const tired = evaluatePersonalityTrigger(sora, 'I am feeling stuck today');
  assert.ok(tired);
  assert.equal(tired.emotion, 'empathetic');
  assert.equal(tired.gesture, 'leanIn');
});

test('buildStandaloneHtmlBundle outputs self-contained HTML with zero external URLs', () => {
  const html = buildStandaloneHtmlBundle(BUILTIN_PROFILES[0], { includeEditor: true });
  assert.ok(html.startsWith('<!doctype html>'));
  assert.ok(html.includes('<svg id="avatarSvg"'));
  assert.ok(html.includes('requestAnimationFrame'));
  assert.ok(!/https?:\/\//i.test(html), 'Exported bundle must contain zero external URLs');
});

test('analyzeChatSentiment classifies core emotions, negations, and intensifiers', () => {
  assert.equal(analyzeChatSentiment('I am so happy and excited today!').emotion, 'happy');
  assert.equal(analyzeChatSentiment('I feel really sad and lonely right now.').emotion, 'sad');
  assert.equal(analyzeChatSentiment('This is completely unacceptable and infuriating!').emotion, 'angry');
  assert.equal(analyzeChatSentiment('Whoa, wait what?! No way!').emotion, 'surprised');
  assert.equal(analyzeChatSentiment('Let us review the schedule for tomorrow.').emotion, 'neutral');

  const negated = analyzeChatSentiment('I am not happy at all');
  assert.equal(negated.negated, true);
  assert.notEqual(negated.emotion, 'happy');

  const mild = analyzeChatSentiment('I am angry');
  const intense = analyzeChatSentiment('I am really furious!');
  assert.ok(intense.scores.angry > mild.scores.angry);
  assert.ok(intense.intensity >= mild.intensity);
});

test('emotionStateMachine transitions, triggers gestures, records history, and auto-decays', () => {
  let machine = createEmotionMachine('neutral', 1000, true);

  const happyRes = transitionEmotionByChat(machine, 'Yay, this is amazing!', 1500);
  assert.equal(happyRes.transitioned, true);
  assert.equal(happyRes.state.current, 'happy');
  assert.equal(happyRes.triggeredGesture, 'bounce');
  assert.equal(happyRes.state.history.length, 1);
  machine = happyRes.state;

  const sadRes = transitionEmotionByChat(machine, 'I am heartbroken and crying.', 2200);
  assert.equal(sadRes.state.previous, 'happy');
  assert.equal(sadRes.state.current, 'sad');
  assert.equal(sadRes.triggeredGesture, 'droop');
  machine = sadRes.state;

  const angryRes = transitionEmotionByChat(machine, 'I hate this, so frustrated and mad!', 3000);
  assert.equal(angryRes.state.current, 'angry');
  assert.equal(angryRes.triggeredGesture, 'bristle');
  machine = angryRes.state;

  const surprisedRes = transitionEmotionByChat(machine, 'OMG wait what?!', 3600);
  assert.equal(surprisedRes.state.current, 'surprised');
  assert.equal(surprisedRes.triggeredGesture, 'recoil');
  assert.equal(surprisedRes.state.history.length, 4);
  machine = surprisedRes.state;

  // Before decay timer elapses
  const beforeDecay = tickEmotionMachine(machine, 5000);
  assert.equal(beforeDecay.transitioned, false);

  // Disabled auto-decay stays in active state
  const paused = tickEmotionMachine({ ...machine, autoDecay: false }, 20000);
  assert.equal(paused.transitioned, false);

  // After decay timer elapses returns to neutral
  const afterDecay = tickEmotionMachine(machine, 3600 + (machine.decayAfterMs ?? 5000) + 100);
  assert.equal(afterDecay.transitioned, true);
  assert.equal(afterDecay.state.current, 'neutral');
  assert.equal(afterDecay.logEntry?.source, 'decay');
});

test('getEmotionRigAdjustment produces distinct facial offsets across all 5 states', () => {
  const neutral = getEmotionRigAdjustment('neutral');
  const happy = getEmotionRigAdjustment('happy');
  const sad = getEmotionRigAdjustment('sad');
  const angry = getEmotionRigAdjustment('angry');
  const surprised = getEmotionRigAdjustment('surprised');

  assert.ok(happy.mouthCurve > neutral.mouthCurve);
  assert.ok(sad.mouthCurve < neutral.mouthCurve);
  assert.ok(angry.browAngleDeg > 0);
  assert.ok(sad.browAngleDeg < 0);
  assert.ok(angry.eyeOpenScale < neutral.eyeOpenScale);
  assert.ok(surprised.eyeOpenScale > neutral.eyeOpenScale);
  assert.ok(surprised.browOffsetPx < neutral.browOffsetPx);
});

test('species library provides valid geometry and eye layouts across non-humanoid body plans', () => {
  for (const sp of BUILTIN_SPECIES) {
    const torso = getSpeciesTorsoPath(sp);
    const head = getSpeciesHeadPath(sp);
    const eyes = computeSpeciesEyePositions(sp);
    assert.ok(torso.startsWith('M '), `${sp.id} torso path missing`);
    assert.ok(head.startsWith('M '), `${sp.id} head path missing`);
    assert.ok(eyes.length >= 1, `${sp.id} should have at least one eye socket`);
  }

  const orb = BUILTIN_SPECIES.find((s) => s.id === 'abstractOrb')!;
  const alien = BUILTIN_SPECIES.find((s) => s.id === 'triangleAlien')!;
  assert.equal(computeSpeciesEyePositions(orb).length, 1);
  assert.equal(computeSpeciesEyePositions(alien).length, 3);
});

test('stepRigFrame animates non-humanoid bones (ears, tail, limbs, hover)', () => {
  const raccoon = BUILTIN_SPECIES.find((s) => s.id === 'raccoon')!;
  const alien = BUILTIN_SPECIES.find((s) => s.id === 'triangleAlien')!;
  const base = createProfileFromSpecies(BUILTIN_PROFILES[0], raccoon);
  const mem = createRigMemory('happy');
  const frameHappy = stepRigFrame(
    base,
    {
      timeMs: 700,
      emotion: 'happy',
      gestureId: 'bounce',
      gestureStartMs: 500,
      pointerX: 0.2,
      pointerY: 0,
      isSpeaking: false,
      viseme: 'rest',
      audioOpenness: 0,
    },
    mem
  );
  const frameSad = stepRigFrame(
    base,
    {
      timeMs: 900,
      emotion: 'sad',
      gestureId: 'none',
      gestureStartMs: 0,
      pointerX: 0,
      pointerY: 0,
      isSpeaking: false,
      viseme: 'rest',
      audioOpenness: 0,
    },
    mem
  );
  assert.ok(Number.isFinite(frameHappy.bones.earL.rot));
  assert.ok(Number.isFinite(frameHappy.bones.tail.rot));
  assert.notEqual(frameHappy.bones.tail.rot, frameSad.bones.tail.rot);

  const alienProfile = applySpeciesToProfile(BUILTIN_PROFILES[0], alien, true);
  assert.equal(getEffectiveSpecies(alienProfile).id, 'triangleAlien');
  const alienFrame = stepRigFrame(
    alienProfile,
    {
      timeMs: 1200,
      emotion: 'neutral',
      gestureId: 'none',
      gestureStartMs: 0,
      pointerX: 0,
      pointerY: 0,
      isSpeaking: false,
      viseme: 'rest',
      audioOpenness: 0,
    },
    createRigMemory('neutral')
  );
  assert.ok(Number.isFinite(alienFrame.bones.appendage.rot));
  assert.ok(alienFrame.bones.root.y < 300);
});

test('promptMapper detects creature species and applies color overrides', () => {
  const { profile: frogProf } = mapDescriptionToAvatar('purple frog with gold eyes', BUILTIN_PROFILES[0]);
  assert.equal(frogProf.visual.species?.id, 'frog');
  assert.equal(frogProf.visual.palette.skin, '#6B4E8A');
  assert.equal(frogProf.visual.palette.eyes, '#C99B42');

  const { profile: alienProf } = mapDescriptionToAvatar('orange triangle alien', BUILTIN_PROFILES[0]);
  assert.equal(alienProf.visual.species?.id, 'triangleAlien');
  assert.equal(alienProf.visual.palette.skin, '#CC7336');
});

test('randomizeSpecies produces unique valid non-humanoid blueprints and exports offline', () => {
  const custom = randomizeSpecies(42);
  assert.notEqual(custom.bodyPlan, 'humanoid');
  assert.ok(getSpeciesHeadPath(custom).startsWith('M '));
  const creatureProfile = createProfileFromSpecies(BUILTIN_PROFILES[0], custom);
  const html = buildStandaloneHtmlBundle(creatureProfile, { includeEditor: true });
  assert.ok(html.includes(custom.silhouette));
  assert.ok(!/https?:\/\//i.test(html), 'Creature bundle must contain zero external URLs');
});

test('EmotionInterpolator evaluates cubic bezier, linear, bounce, and elastic easings cleanly', () => {
  assert.equal(solveCubicBezier(0, 0.65, 0, 0.35, 1), 0);
  assert.equal(solveCubicBezier(1, 0.65, 0, 0.35, 1), 1);
  assert.ok(Math.abs(solveCubicBezier(0.5, 0.65, 0, 0.35, 1) - 0.5) < 0.02);

  assert.equal(evaluateInterpolationEasing(0.5, 'linear'), 0.5);
  assert.equal(easeOutBounce(0), 0);
  assert.equal(easeOutBounce(1), 1);
  assert.ok(easeOutElastic(0.15) > 1.0, 'Elastic easing should overshoot above 1.0 at its peak');
  assert.ok(easeOutElastic(0.35) < 1.0, 'Elastic easing should rebound below 1.0 before settling');
  assert.equal(easeOutElastic(1), 1);

  const curve = sampleEasingCurve('easeInOutCubic', 12);
  assert.equal(curve.length, 13);
  assert.equal(curve[0].x, 0);
  assert.equal(curve[curve.length - 1].y, 1);
});

test('EmotionInterpolator smoothly interpolates all properties and interrupts mid-flight without snapping to neutral', () => {
  const interp = new EmotionInterpolator('neutral', { durationMs: 400, easing: 'easeInOutCubic' }, 0);
  interp.setTarget('happy', 100);

  // At 50% through transition (t = 300ms)
  const mid = interp.update(300);
  assert.ok(mid.smile > EMOTION_INTERPOLATION_TARGETS.neutral.smile);
  assert.ok(mid.smile < EMOTION_INTERPOLATION_TARGETS.happy.smile);
  assert.ok(mid.pupilScale > EMOTION_INTERPOLATION_TARGETS.neutral.pupilScale);
  assert.ok(mid.throatPulse > EMOTION_INTERPOLATION_TARGETS.neutral.throatPulse);
  assert.ok(interp.getSnapshot().isTransitioning);

  // Interrupt mid-transition toward 'angry' — must start from mid.smile, NOT neutral.smile!
  interp.setTarget('angry', 300);
  const rightAfterInterrupt = interp.update(300);
  assert.ok(Math.abs(rightAfterInterrupt.smile - mid.smile) < 1e-6);
  assert.equal(interp.getSnapshot().interruptedCount, 1);
  assert.equal(interp.getSnapshot().targetEmotion, 'angry');

  // Complete transition at t = 700ms
  const settled = interp.update(700);
  assert.equal(interp.getSnapshot().isTransitioning, false);
  assert.ok(Math.abs(settled.browLRot - EMOTION_INTERPOLATION_TARGETS.angry.browLRot) < 1e-6);
  assert.ok(Math.abs(settled.pupilScale - EMOTION_INTERPOLATION_TARGETS.angry.pupilScale) < 1e-6);

  // Random emotion pair helper never picks the same emotion twice in a row
  const pair = pickRandomEmotionPair('angry', () => 0.25);
  assert.notEqual(pair.from, pair.to);
});

test('species interpolation overrides differentiate Pip (bounce 260ms) and Vex-3 (cubic 600ms) and drive stepRigFrame', () => {
  const frog = BUILTIN_SPECIES.find((s) => s.id === 'frog')!;
  const alien = BUILTIN_SPECIES.find((s) => s.id === 'triangleAlien')!;
  const frogInterp = getSpeciesInterpolation(frog);
  const alienInterp = getSpeciesInterpolation(alien);

  assert.equal(frogInterp.durationMs, 260);
  assert.equal(frogInterp.easing, 'bounce');
  assert.equal(alienInterp.durationMs, 600);
  assert.equal(alienInterp.easing, 'easeInOutCubic');

  const pipProfile = createProfileFromSpecies(BUILTIN_PROFILES[0], frog);
  const interp = new EmotionInterpolator('neutral', frogInterp, 0);
  interp.setTarget('surprised', 0);
  const midPose = interp.update(130);
  const frame = stepRigFrame(
    pipProfile,
    {
      timeMs: 130,
      emotion: 'surprised',
      interpolatedPose: midPose,
      gestureId: 'none',
      gestureStartMs: 0,
      pointerX: 0,
      pointerY: 0,
      isSpeaking: false,
      viseme: 'rest',
      audioOpenness: 0,
    },
    createRigMemory('neutral')
  );
  assert.ok(frame.morphs !== undefined);
  assert.ok(frame.morphs!.throatPulse > 0.2);
  assert.ok(frame.pose.eyeOpen > 1.0);
});

test('generateBehaviorProfile creates distinct profiles for all 6 built-in species, presets, and custom creatures', () => {
  const ids = new Set<string>();
  for (const sp of BUILTIN_SPECIES) {
    const bp = generateBehaviorProfile(sp);
    assert.ok(bp.sequence.length >= 3, `${sp.id} should define at least 3 idle sequence items`);
    assert.ok(bp.ticks.length >= 2, `${sp.id} should define at least 2 personality ticks`);
    ids.add(bp.id);
  }
  assert.equal(ids.size, BUILTIN_SPECIES.length);

  const frog = BUILTIN_SPECIES.find((s) => s.id === 'frog')!;
  const alien = BUILTIN_SPECIES.find((s) => s.id === 'triangleAlien')!;
  const pip = generateBehaviorProfile(frog, { presetId: 'pip-frog' });
  const vex = generateBehaviorProfile(alien, { presetId: 'vex-triangle' });
  const bandit = generateBehaviorProfile(BUILTIN_SPECIES.find((s) => s.id === 'raccoon')!, { presetId: 'bandit-raccoon' });

  assert.ok(pip.sequence.some((a) => /bouncy hover/i.test(a.label)));
  assert.ok(pip.sequence.some((a) => /tail flick/i.test(a.label)));
  assert.ok(vex.sequence.some((a) => /antenna-ball spin/i.test(a.label)));
  assert.ok(bandit.sequence.some((a) => /bushy tail wag/i.test(a.label)));

  const custom = randomizeSpecies(77);
  const customBp = generateBehaviorProfile(custom);
  assert.ok(customBp.sequence.length >= 2);
  assert.ok(customBp.ticks.length >= 2);

  const shuffled = randomizeBehaviorProfile(frog, { presetId: 'pip-frog', seed: 999 });
  assert.notEqual(shuffled.id, pip.id);
});

test('BehaviorEngine schedules loops, fires ticks, scales intensity, and freezes cleanly when paused', () => {
  const frog = BUILTIN_SPECIES.find((s) => s.id === 'frog')!;
  const bp = generateBehaviorProfile(frog, { presetId: 'pip-frog' });
  let seed = 0.25;
  const rng = () => {
    seed = (seed + 0.37) % 1;
    return seed;
  };
  const engine = new BehaviorEngine(bp, { intensity: 100, nowMs: 0, rng });

  // Advance past initial sequence start (220ms)
  const snap1 = engine.update(400);
  assert.ok(snap1.activeActions.length >= 1);
  assert.ok(snap1.recentEvents.length >= 1);

  // Trigger tongue flick directly and verify intensity scaling
  assert.equal(engine.triggerAction('pip-tick-tongue', 1000), true);
  const full = engine.update(1105);
  assert.ok(full.offsets.tongueFlick > 0.4);

  engine.setIntensity(50);
  const half = engine.update(1105);
  assert.ok(half.offsets.tongueFlick > 0 && half.offsets.tongueFlick < full.offsets.tongueFlick);

  // Pause must zero all additive offsets immediately
  engine.setPaused(true);
  const paused = engine.update(1105);
  assert.equal(paused.paused, true);
  assert.equal(paused.offsets.tongueFlick, 0);
  assert.equal(paused.offsets.hoverLift, 0);
  assert.equal(paused.activeActions.length, 0);
});

test('stepRigFrame layers BehaviorEngine offsets additively without overriding active emotion states', () => {
  const raccoon = BUILTIN_SPECIES.find((s) => s.id === 'raccoon')!;
  const banditProfile = createProfileFromSpecies(BUILTIN_PROFILES[0], raccoon);
  const bp = generateBehaviorProfile(raccoon, { presetId: 'bandit-raccoon' });
  const engine = new BehaviorEngine(bp, { intensity: 100, nowMs: 0 });
  engine.triggerAction('rac-tail', 0);
  const snap = engine.update(450);

  const memBase = createRigMemory('happy');
  const frameWithoutBeh = stepRigFrame(
    banditProfile,
    {
      timeMs: 450,
      emotion: 'happy',
      gestureId: 'none',
      gestureStartMs: 0,
      pointerX: 0,
      pointerY: 0,
      isSpeaking: false,
      viseme: 'rest',
      audioOpenness: 0,
    },
    memBase
  );

  const memWithBeh = createRigMemory('happy');
  const frameWithBeh = stepRigFrame(
    banditProfile,
    {
      timeMs: 450,
      emotion: 'happy',
      gestureId: 'none',
      gestureStartMs: 0,
      pointerX: 0,
      pointerY: 0,
      isSpeaking: false,
      viseme: 'rest',
      audioOpenness: 0,
      behavior: snap.offsets,
    },
    memWithBeh
  );

  // Emotion pose smile stays intact while tail bone adds idle sway
  assert.equal(frameWithBeh.pose.smile, frameWithoutBeh.pose.smile);
  assert.notEqual(frameWithBeh.bones.tail.rot, frameWithoutBeh.bones.tail.rot);
  assert.ok(frameWithBeh.behaviorOffsets !== undefined);
});

test('voiceProfiles defines all 6 species and 3 character overrides within valid bounds', () => {
  const expectedSpecies = ['humanoid', 'frog', 'raccoon', 'triangleAlien', 'abstractOrb', 'blobSprite'];
  for (const id of expectedSpecies) {
    const vp = SPECIES_VOICE_PROFILES[id];
    assert.ok(vp, `Missing voice profile for ${id}`);
    assert.ok(vp.pitch >= 0 && vp.pitch <= 2);
    assert.ok(vp.speed >= 0.5 && vp.speed <= 2);
    assert.ok(vp.breathiness >= 0 && vp.breathiness <= 1);
  }

  const pip = resolveVoiceProfile('frog', 'pip-frog');
  const vex = resolveVoiceProfile('triangleAlien', 'vex-triangle');
  const bandit = resolveVoiceProfile('raccoon', 'bandit-raccoon');
  assert.equal(pip.cadence, 'rapid');
  assert.equal(pip.tone, 'croaky');
  assert.equal(vex.cadence, 'clipped');
  assert.equal(vex.tone, 'harmonic');
  assert.equal(bandit.tone, 'raspy');
  assert.ok(Object.keys(CHARACTER_VOICE_OVERRIDES).length >= 4);
  assert.ok(CHARACTER_VOICE_OVERRIDES['caeley-cat']);

  // Manual override merges & clamps safely
  const clamped = resolveVoiceProfile('frog', 'pip-frog', { pitch: 5, speed: 0.1, breathiness: 2 });
  assert.equal(clamped.pitch, 2);
  assert.equal(clamped.speed, 0.5);
  assert.equal(clamped.breathiness, 1);
});

test('speechEngine formats text by cadence, builds paced chunks, and adjusts plan timing', () => {
  const slime = SPECIES_VOICE_PROFILES.blobSprite;
  const pip = CHARACTER_VOICE_OVERRIDES['pip-frog'];
  const alien = SPECIES_VOICE_PROFILES.triangleAlien;

  const slimeText = formatTextForVoiceProfile('Wonderful bubbling creature', slime);
  assert.ok(slimeText.includes('...'), 'Gurgling elongated Moss Slime should insert mid-word/phrase pauses');

  const alienChunks = buildVoiceChunks('First line. Second line. Third line.', alien);
  assert.equal(alienChunks.length, 3);
  assert.ok(alienChunks[0].pauseAfterMs > 300);

  const pipPlan = buildCadenceSpeechPlan('Hello friend! Ready to hop?', pip);
  const slimePlan = buildCadenceSpeechPlan('Hello friend! Ready to hop?', slime);
  assert.ok(pipPlan.totalDurationMs < slimePlan.totalDurationMs, 'Pip rapid cadence should finish faster than Moss Slime');
});

test('getCadenceMouthMorph returns distinct mouth shapes and exporter embeds voice profiles offline', () => {
  const frogMorph = getCadenceMouthMorph(SPECIES_VOICE_PROFILES.frog, 0.7, 160, true);
  const vexMorph = getCadenceMouthMorph(CHARACTER_VOICE_OVERRIDES['vex-triangle'], 0.7, 160, true);
  const alienMorph = getCadenceMouthMorph(SPECIES_VOICE_PROFILES.triangleAlien, 0.7, 160, true);
  const slimeMorph = getCadenceMouthMorph(SPECIES_VOICE_PROFILES.blobSprite, 0.7, 160, true);

  assert.equal(frogMorph.shapeKind, 'gulpArc');
  assert.equal(vexMorph.shapeKind, 'staccatoRect');
  assert.equal(alienMorph.shapeKind, 'diamond');
  assert.equal(slimeMorph.shapeKind, 'wetWave');

  const frogProfile = createProfileFromSpecies(BUILTIN_PROFILES[0], BUILTIN_SPECIES.find((s) => s.id === 'frog')!);
  const html = buildStandaloneHtmlBundle(frogProfile, {
    includeEditor: true,
    voiceProfile: CHARACTER_VOICE_OVERRIDES['pip-frog'],
  });
  assert.ok(html.includes('SPECIES_VOICES'));
  assert.ok(html.includes('CHARACTER_VOICES'));
  assert.ok(html.includes('Pip Rapid Croak'));
  assert.ok(!/https?:\/\//i.test(html), 'Exported voice-enabled HTML bundle must contain zero external URLs');
});

test('interactionEngine defines all 6 species × 4 reactions and valid routing for every InteractionType', () => {
  const expectedSpecies = ['frog', 'raccoon', 'triangleAlien', 'abstractOrb', 'blobSprite', 'humanoid'];
  for (const spId of expectedSpecies) {
    const dict = SPECIES_REACTION_DICTIONARY[spId];
    assert.ok(dict, `Missing reaction dictionary for ${spId}`);
    assert.equal(dict.length, 4, `${spId} must define exactly 4 reactions`);
    const ids = new Set(dict.map((r) => r.id));

    const routing = INTERACTION_ROUTING[spId];
    assert.ok(routing, `Missing routing for ${spId}`);
    for (const meta of INTERACTION_TYPES) {
      const targetIds = routing[meta.id];
      assert.ok(targetIds && targetIds.length >= 1, `Missing route for ${spId}.${meta.id}`);
      for (const rxId of targetIds) {
        assert.ok(ids.has(rxId), `Broken route ${spId}.${meta.id} -> '${rxId}' not found in dictionary`);
      }
    }
  }

  assert.ok(INTERACTION_ROUTING.triangleAlien.tap.includes('alien-cycle-colors'));

  const engine = new InteractionEngine(80);
  const res = engine.dispatch('frog', 'surprise', 1000, { note: 'Loud clap' });
  assert.equal(res.entry.speciesId, 'frog');
  assert.equal(res.entry.intensity, 80);
  assert.equal(res.overrideActions.length, 2);
  assert.ok(res.entry.reactionLabel.includes('Hop Back'));
  assert.equal(engine.getLog().length, 1);

  engine.clearLog();
  assert.equal(engine.getLog().length, 0);
});

test('BehaviorEngine.injectInteractionOverride staggers actions, scales intensity, and defers idle loop', () => {
  const alien = BUILTIN_SPECIES.find((s) => s.id === 'triangleAlien')!;
  const bp = generateBehaviorProfile(alien, { presetId: 'vex-triangle' });
  const beh = new BehaviorEngine(bp, { intensity: 100, paused: true, nowMs: 0 });
  const ix = new InteractionEngine(100);

  const dispatched = ix.dispatch(alien, 'tap', 500);
  beh.injectInteractionOverride(dispatched.overrideActions, 500, { pauseIdleMs: 1400 });

  // Unpauses automatically and defers autonomous idle sequence
  const early = beh.update(760);
  assert.equal(early.paused, false);
  assert.ok(early.offsets.antennaBallSpin > 0, 'First reaction (Spin Antenna) should be active');
  assert.ok(early.nextSequenceInMs >= 1000, 'Idle loop should be deferred while reaction plays');

  // Second staggered reaction (Cycle Colors) activates later in the sequence
  const mid = beh.update(1300);
  assert.ok(mid.offsets.colorCycle > 0, 'Staggered second reaction (Cycle Colors) should activate');

  // Intensity scaling halves output cleanly
  beh.setIntensity(50);
  const half = beh.update(1300);
  assert.ok(half.offsets.colorCycle > 0 && half.offsets.colorCycle < mid.offsets.colorCycle);
});

test('buildStandaloneHtmlBundle embeds interaction layer and zero external URLs', () => {
  const alienProfile = createProfileFromSpecies(
    BUILTIN_PROFILES[0],
    BUILTIN_SPECIES.find((s) => s.id === 'triangleAlien')!
  );
  const html = buildStandaloneHtmlBundle(alienProfile, { includeEditor: true });
  assert.ok(html.includes('SPECIES_REACTIONS'));
  assert.ok(html.includes('INTERACTION_ROUTING'));
  assert.ok(html.includes('dispatchInteraction'));
  assert.ok(html.includes('alien-cycle-colors'));
  assert.ok(html.includes('hue-rotate('));
  assert.ok(!/https?:\/\//i.test(html), 'Exported interaction-enabled HTML bundle must contain zero external URLs');
});

test('environmentEngine round-trips sample Habitat DNA and rejects malformed DNA cleanly', () => {
  const sample = 'DF_CO_BFL_SWB_S60_SFL_D_GMSO_S_LPR';
  const decoded = decodeHabitatDna(sample);
  assert.equal(decoded.valid, true, `Sample DNA failed validation: ${decoded.errors.join(', ')}`);
  assert.equal(decoded.codes.biome, 'DF');
  assert.equal(decoded.codes.temperature, 'CO');
  assert.equal(decoded.codes.lighting, 'BFL');
  assert.equal(decoded.codes.terrain, 'GMSO');
  assert.equal(encodeHabitatDna(decoded.codes), sample);

  const built = buildEnvironmentFromCodes(decoded.codes);
  assert.equal(built.habitat.type, 'deep_forest');
  assert.equal(built.particles.density, 'high');
  assert.equal(built.habitat_dna, sample);
  assert.ok(built.ambience.intermittent.length >= 1);
  assert.ok(built.interaction.reactive_elements.length >= 1);

  const bad = decodeHabitatDna('ZZ_XX_BAD');
  assert.equal(bad.valid, false);
  assert.ok(bad.errors.length >= 2);
});

test('environmentEngine defines valid default habitats for all 6 species and caps particles cleanly', () => {
  const species = ['frog', 'raccoon', 'triangleAlien', 'abstractOrb', 'blobSprite', 'humanoid'];
  for (const id of species) {
    assert.ok(SPECIES_DEFAULT_DNA[id], `Missing default DNA for ${id}`);
    const env = getDefaultEnvironmentForSpecies(id);
    assert.equal(decodeHabitatDna(env.habitat_dna).valid, true, `Invalid default DNA for ${id}`);
    assert.ok(env.habitat.description.length > 20);
    const particles = generateEnvironmentParticles(env);
    assert.ok(particles.length <= 36, `Particle count exceeded safe cap for ${id}`);
  }

  const rand = randomizeEnvironment(123456);
  assert.equal(decodeHabitatDna(rand.habitat_dna).valid, true);
  assert.ok(generateEnvironmentParticles(rand).length > 0);
});

test('buildStandaloneHtmlBundle embeds Habitat DNA and animated envSvg with zero external URLs', () => {
  const frog = createProfileFromSpecies(
    BUILTIN_PROFILES[0],
    BUILTIN_SPECIES.find((s) => s.id === 'frog')!
  );
  frog.environment = getDefaultEnvironmentForSpecies('frog', 'pip-frog');
  const html = buildStandaloneHtmlBundle(frog, { includeEditor: true });
  assert.ok(html.includes(frog.environment.habitat_dna));
  assert.ok(html.includes('id="envSvg"'));
  assert.ok(html.includes('ENV_PARTICLES'));
  assert.ok(!/https?:\/\//i.test(html), 'Exported habitat HTML bundle must contain zero external URLs');
});

test('ambientAudioEngine builds valid soundscape recipes for all ambience codes and modulates presence cleanly', () => {
  const ambienceCodes = ['SWB', 'DHM', 'WTC', 'DRP', 'RST', 'STN', 'HRM', 'VCS'];
  for (const code of ambienceCodes) {
    const env = buildEnvironmentFromCodes({
      biome: 'DF',
      temperature: 'CO',
      lighting: 'BFL',
      ambience: code,
      cycle: 'S60',
      particle: 'SFL',
      density: 'M',
      terrain: 'GMSO',
      verticality: 'S',
      presence: 'LPR',
    });
    const recipe = buildSoundscapeRecipe(env);
    assert.ok(recipe.filterFreqHz >= 90 && recipe.filterFreqHz <= 3200);
    assert.ok(recipe.droneFreqHz >= 40 && recipe.droneFreqHz <= 360);
    assert.ok(recipe.intermittentIntervalMs[0] < recipe.intermittentIntervalMs[1]);
  }

  const silEnv = buildEnvironmentFromCodes(decodeHabitatDna('DF_CO_BFL_SWB_S60_SFL_D_GMSO_S_SIL').codes);
  const ampEnv = buildEnvironmentFromCodes(decodeHabitatDna('SV_CZ_STG_HRM_S60_GLW_L_VOID_V_AMP').codes);
  const silMod = computePresenceModulation(buildSoundscapeRecipe(silEnv), true);
  const ampMod = computePresenceModulation(buildSoundscapeRecipe(ampEnv), true);
  assert.ok(silMod.gainMultiplier < 0.5, 'SIL presence should hush gain on entry');
  assert.ok(ampMod.gainMultiplier > 1.2, 'AMP presence should lift gain on entry');

  const engine = new AmbientAudioEngine();
  engine.setVolume(70);
  engine.setMuted(true);
  engine.setEnvironment(silEnv);
  assert.equal(engine.getSnapshot().volume, 70);
  assert.equal(engine.getSnapshot().muted, true);
  // Node environment gracefully returns false without crashing
  assert.equal(engine.start(silEnv), false);
});

test('buildStandaloneHtmlBundle embeds procedural ambient audio recipe and zero external URLs', () => {
  const bandit = createProfileFromSpecies(
    BUILTIN_PROFILES[0],
    BUILTIN_SPECIES.find((s) => s.id === 'raccoon')!
  );
  bandit.environment = getDefaultEnvironmentForSpecies('raccoon', 'bandit-raccoon');
  const html = buildStandaloneHtmlBundle(bandit, { includeEditor: true });
  assert.ok(html.includes('ENV_AUDIO_RECIPE'));
  assert.ok(html.includes('toggleAmbientAudio'));
  assert.ok(html.includes('audioBtn'));
  assert.ok(!/https?:\/\//i.test(html), 'Exported ambient audio HTML bundle must contain zero external URLs');
});

test('habitatLighting builds valid lighting profiles across all 8 lighting codes and modulates frames cleanly', () => {
  const lightingCodes = ['BFL', 'HNR', 'DLC', 'OVC', 'AMB', 'STG', 'CLD', 'VGD'];
  for (const code of lightingCodes) {
    const env = buildEnvironmentFromCodes({
      biome: 'DF',
      temperature: 'CO',
      lighting: code,
      ambience: 'SWB',
      cycle: 'S60',
      particle: 'SFL',
      density: 'M',
      terrain: 'GMSO',
      verticality: 'S',
      presence: 'LPR',
    });
    const lp = buildHabitatLightingProfile(env);
    assert.ok(/^#[0-9a-f]{6}$/i.test(lp.rimColor));
    assert.ok(/^#[0-9a-f]{6}$/i.test(lp.bounceColor));
    assert.ok(lp.rimStrength > 0.3 && lp.rimStrength <= 1);
    assert.ok(lp.bloomBlur >= 1 && lp.bloomBlur <= 3);
  }

  // Disabled / zero intensity zeroes every output cleanly
  const vexEnv = getDefaultEnvironmentForSpecies('triangleAlien', 'vex-triangle');
  const vexProfile = buildHabitatLightingProfile(vexEnv);
  assert.equal(vexProfile.mode, 'neon');
  assert.ok(vexProfile.scanlineStrength > 0);
  const offFrame = sampleHabitatLightingFrame(vexProfile, {
    config: { enabled: false, intensity: 75, rimLight: true, groundBounce: true, postFx: true },
    timeMs: 1200,
  });
  assert.equal(offFrame.enabled, false);
  assert.equal(offFrame.rimAlpha, 0);
  assert.equal(offFrame.bounceAlpha, 0);

  // Presence AMP boosts over SIL, and cursor shifts rim offset
  const ampEnv = buildEnvironmentFromCodes(decodeHabitatDna('SV_CZ_STG_HRM_FXD_GLW_L_VOID_V_AMP').codes);
  const silEnv = buildEnvironmentFromCodes(decodeHabitatDna('SV_CZ_STG_HRM_FXD_GLW_L_VOID_V_SIL').codes);
  const ampFrame = sampleHabitatLightingFrame(buildHabitatLightingProfile(ampEnv), {
    timeMs: 5000,
    pointerX: 0.8,
    pointerY: -0.5,
    pointerActive: true,
  });
  const silFrame = sampleHabitatLightingFrame(buildHabitatLightingProfile(silEnv), {
    timeMs: 5000,
    pointerX: 0,
    pointerY: 0,
    pointerActive: true,
  });
  assert.ok(ampFrame.rimAlpha > silFrame.rimAlpha, 'AMP presence should brighten rim over SIL');
  assert.equal(ampFrame.flickerFactor, 1, 'Fixed time lighting must not flicker');
  assert.notEqual(ampFrame.rimOffsetX, silFrame.rimOffsetX, 'Pointer X should shift directional rim offset');

  // resolveLightingConfig safely clamps out-of-range values
  const clamped = resolveLightingConfig({ ...vexEnv, lighting_fx: { enabled: true, intensity: 190, rimLight: true, groundBounce: false, postFx: true } });
  assert.equal(clamped.intensity, 100);
  assert.equal(clamped.groundBounce, false);
});

test('buildStandaloneHtmlBundle embeds habitat lighting FX filter and zero external URLs', () => {
  const vex = createProfileFromSpecies(
    BUILTIN_PROFILES[0],
    BUILTIN_SPECIES.find((s) => s.id === 'triangleAlien')!
  );
  vex.environment = getDefaultEnvironmentForSpecies('triangleAlien', 'vex-triangle');
  const html = buildStandaloneHtmlBundle(vex, { includeEditor: true });
  assert.ok(html.includes('ENV_LIGHTING'));
  assert.ok(html.includes('ENV_LIGHTING_FX'));
  assert.ok(html.includes('habitat-avatar-fx'));
  assert.ok(html.includes('id="envBounce"'));
  assert.ok(html.includes('id="envPostFx"'));
  assert.ok(!/https?:\/\//i.test(html), 'Exported habitat lighting HTML bundle must contain zero external URLs');
});

test('springPhysics differentiates all 6 species, responds to impulses stably, and settles without NaN', () => {
  const labels = new Set<string>();
  for (const sp of BUILTIN_SPECIES) {
    const prof = getSpeciesSpringProfile(sp);
    labels.add(prof.label);
    assert.ok(prof.channels.tail.stiffness > 0);
    assert.ok(prof.channels.squash.damping > 0);
  }
  assert.equal(labels.size, BUILTIN_SPECIES.length);

  const raccoon = BUILTIN_SPECIES.find((s) => s.id === 'raccoon')!;
  const bandit = createProfileFromSpecies(BUILTIN_PROFILES[0], raccoon);
  const engine = new SpringPhysicsEngine(raccoon);
  const baseFrame = stepRigFrame(
    bandit,
    {
      timeMs: 0,
      emotion: 'neutral',
      gestureId: 'none',
      gestureStartMs: 0,
      pointerX: 0,
      pointerY: 0,
      isSpeaking: false,
      viseme: 'rest',
      audioOpenness: 0,
    },
    createRigMemory('neutral')
  );

  // Initialize clock then trigger tap impulse
  engine.step(baseFrame, 0, DEFAULT_SPRING_PHYSICS_CONFIG);
  engine.triggerInteractionImpulse('tap');
  const peak = engine.step(baseFrame, 45, DEFAULT_SPRING_PHYSICS_CONFIG);
  assert.ok(peak.physics && peak.physics.energy > 0.05, 'Tap impulse should excite spring energy');
  assert.notEqual(peak.bones.tail.rot, baseFrame.bones.tail.rot, 'Tail spring should deflect on tap');
  assert.notEqual(peak.bones.earL.rot, baseFrame.bones.earL.rot, 'Ear spring should deflect on tap');

  // Huge frame gap (tab switch) must remain finite and settle cleanly
  let settled = peak;
  for (let t = 90; t <= 4500; t += 45) {
    settled = engine.step(baseFrame, t, DEFAULT_SPRING_PHYSICS_CONFIG);
    assert.ok(Number.isFinite(settled.bones.tail.rot));
    assert.ok(Number.isFinite(settled.bones.torso.scaleY));
  }
  assert.ok((settled.physics?.energy ?? 1) < (peak.physics?.energy ?? 0), 'Damped springs must settle over time');

  // Disabled physics zeroes offsets cleanly
  const off = engine.step(baseFrame, 4550, { ...DEFAULT_SPRING_PHYSICS_CONFIG, enabled: false });
  assert.equal(off.physics?.energy, 0);
  assert.equal(off.bones.tail.rot, baseFrame.bones.tail.rot);

  // Config clamping safety
  const clamped = resolveSpringPhysicsConfig({
    ...bandit,
    springPhysics: { enabled: true, strength: 300, stiffness: 9, damping: 0.01 },
  });
  assert.equal(clamped.strength, 150);
  assert.equal(clamped.stiffness, 1.8);
  assert.equal(clamped.damping, 0.5);
});

test('buildStandaloneHtmlBundle embeds spring physics profile and zero external URLs', () => {
  const bandit = createProfileFromSpecies(
    BUILTIN_PROFILES[0],
    BUILTIN_SPECIES.find((s) => s.id === 'raccoon')!
  );
  const html = buildStandaloneHtmlBundle(bandit, { includeEditor: true });
  assert.ok(html.includes('SPRING_PROFILE'));
  assert.ok(html.includes('SPRING_CFG'));
  assert.ok(html.includes('joltSprings'));
  assert.ok(!/https?:\/\//i.test(html), 'Exported spring physics HTML bundle must contain zero external URLs');
});

test('propsEngine computes valid species-aware anchors, compatibility, randomization, and clamping', () => {
  for (const sp of BUILTIN_SPECIES) {
    const anchors = getAllSlotAnchors(sp);
    for (const slotMeta of PROP_SLOTS) {
      const a = anchors[slotMeta.id];
      assert.ok(Number.isFinite(a.x), `${sp.id}.${slotMeta.id} x must be finite`);
      assert.ok(Number.isFinite(a.y), `${sp.id}.${slotMeta.id} y must be finite`);
      assert.ok(a.scale > 0.5 && a.scale < 2, `${sp.id}.${slotMeta.id} scale must be bounded`);
      assert.ok(['native', 'adapted', 'floating'].includes(a.compatibility));
      assert.ok(a.note.length > 0);
    }
    const rnd = randomizeEquippedProps(sp, 4242);
    assert.ok(countEquippedProps(rnd) >= 2, `${sp.id} randomize should equip at least 2 props`);
    for (const [slot, itemId] of Object.entries(rnd.slots)) {
      const spec = getPropById(itemId);
      assert.ok(spec, `Unknown prop ${itemId}`);
      assert.equal(spec?.slot, slot, `Prop ${itemId} must match slot ${slot}`);
    }
  }

  // Distinct compatibility profiles across humanoid, frog, triangleAlien, blobSprite
  const human = BUILTIN_SPECIES.find((s) => s.id === 'humanoid')!;
  const frog = BUILTIN_SPECIES.find((s) => s.id === 'frog')!;
  const prism = BUILTIN_SPECIES.find((s) => s.id === 'triangleAlien')!;
  const slime = BUILTIN_SPECIES.find((s) => s.id === 'blobSprite')!;
  assert.equal(getAllSlotAnchors(human).head.compatibility, 'native');
  assert.equal(getAllSlotAnchors(frog).face.compatibility, 'adapted');
  assert.equal(getAllSlotAnchors(prism).head.compatibility, 'floating');
  assert.equal(getAllSlotAnchors(slime).hand.compatibility, 'floating');

  // resolveEquippedProps strips invalid items and clamps scale
  const cleaned = resolveEquippedProps({
    ...BUILTIN_PROFILES[0],
    props: {
      slots: { head: 'sprout', face: 'not_a_real_item', hand: 'crown' },
      tintColor: '#6EC4A7',
      scale: 9.9,
      springLag: false,
    },
  });
  assert.equal(cleaned.slots.head, 'sprout');
  assert.equal(cleaned.slots.face, undefined);
  assert.equal(cleaned.slots.hand, undefined); // wrong slot rejected
  assert.equal(cleaned.scale, 1.35);
  assert.equal(cleaned.springLag, false);
});

test('buildStandaloneHtmlBundle embeds equipped props and anchors with zero external URLs', () => {
  const frog = createProfileFromSpecies(
    BUILTIN_PROFILES[0],
    BUILTIN_SPECIES.find((s) => s.id === 'frog')!
  );
  frog.props = {
    slots: { head: 'sprout', face: 'roundSpecs', hand: 'lantern', aura: 'fireflies' },
    tintColor: '#6EC4A7',
    scale: 1.05,
    springLag: true,
  };
  const html = buildStandaloneHtmlBundle(frog, { includeEditor: true });
  assert.ok(html.includes('EQUIPPED_PROPS'));
  assert.ok(html.includes('PROP_ANCHORS'));
  assert.ok(html.includes('renderPropSvg'));
  assert.ok(html.includes('"sprout"'));
  assert.ok(html.includes('"lantern"'));
  assert.ok(!/https?:\/\//i.test(html), 'Exported props HTML bundle must contain zero external URLs');
});

test('expanded props library ships 84 unique items (10+ new per zone) with themes, fit types, and visual prompts', () => {
  const legacyIds = [
    'sprout', 'crown', 'beanie', 'wizardHat', 'halo',
    'roundSpecs', 'cyberVisor', 'monocle', 'bandaid',
    'bandana', 'bowtie', 'bellCollar', 'pendant',
    'cape', 'leafCloak', 'jetpack', 'wings',
    'lantern', 'mug', 'wand', 'crystal',
    'fireflies', 'runeRing', 'notes',
  ];

  // Zero breaking changes to legacy prop IDs
  for (const id of legacyIds) {
    assert.ok(getPropById(id), `Legacy prop "${id}" must remain in PROP_CATALOG`);
  }

  // Total 84 items, unique IDs
  assert.equal(PROP_CATALOG.length, 84, 'PROP_CATALOG should contain 24 legacy + 60 new = 84 props');
  const seen = new Set<string>();
  for (const item of PROP_CATALOG) {
    assert.ok(!seen.has(item.id), `Duplicate prop id "${item.id}"`);
    seen.add(item.id);
    assert.ok(item.label.trim().length > 0, `${item.id} must have a name`);
    assert.ok(item.tagline.trim().length > 0, `${item.id} must have a description`);
    assert.ok(item.visualPrompt.trim().length > 20, `${item.id} must have a vivid visualPrompt`);
    assert.ok(item.fitType.trim().length > 0, `${item.id} must have a fitType`);
    assert.ok(PROP_THEMES.some((t) => t.id === item.theme), `${item.id} has invalid theme "${item.theme}"`);
  }

  // Every zone has at least 10 new props and at least 2 of every theme
  for (const slotMeta of PROP_SLOTS) {
    const items = getPropsForSlot(slotMeta.id);
    const newItems = items.filter((i) => !i.isLegacy);
    assert.equal(newItems.length, 10, `${slotMeta.id} zone must add exactly 10 new props`);
    for (const theme of PROP_THEMES) {
      const themed = filterPropsForSlot(slotMeta.id, { theme: theme.id });
      const themedNew = themed.filter((i) => !i.isLegacy);
      assert.equal(themedNew.length, 2, `${slotMeta.id} zone must add 2 new ${theme.id} props`);
    }
    const promptMd = formatPropPromptsForSlot(slotMeta.id);
    assert.ok(promptMd.includes('Visual Prompt:'), `${slotMeta.id} prompt export must include visual prompts`);
  }

  // Search filtering and JSON library export
  const searchHits = filterPropsForSlot('head', { query: 'koi' });
  assert.ok(searchHits.some((i) => i.id === 'cryoFishbowl'));
  const json = JSON.parse(buildPropsLibraryJson());
  assert.equal(json.totalProps, 84);
  assert.equal(json.items.length, 84);

  // Offline HTML export with weird expanded props has zero external URLs
  const weirdDragon = createProfileFromSpecies(
    BUILTIN_PROFILES[0],
    BUILTIN_SPECIES.find((s) => s.id === 'dragon')!
  );
  weirdDragon.props = {
    slots: {
      head: 'neuralJackCrown',
      face: 'porcelainCrackMask',
      neck: 'venusTrapRuff',
      back: 'solarSailArray',
      hand: 'mimicTeacup',
      aura: 'koiSpirits',
    },
    tintColor: '#22D3EE',
    scale: 1.0,
    springLag: true,
  };
  const weirdHtml = buildStandaloneHtmlBundle(weirdDragon, { includeEditor: true });
  assert.ok(weirdHtml.includes('"neuralJackCrown"'));
  assert.ok(weirdHtml.includes('"koiSpirits"'));
  assert.ok(!/https?:\/\//i.test(weirdHtml), 'Expanded props HTML bundle must contain zero external URLs');
});

test('gazeEngine differentiates species presets, tracks cursor with eye-leads-head lag, fires saccades, detects audio peaks, and stays finite', () => {
  const labels = new Set<string>();
  for (const sp of BUILTIN_SPECIES) {
    const preset = getSpeciesGazePreset(sp);
    labels.add(preset.label);
    assert.ok(preset.eyeSpeed > preset.headSpeed, `${sp.id} eyes should lead head`);
  }
  assert.equal(labels.size, BUILTIN_SPECIES.length);

  const frog = BUILTIN_SPECIES.find((s) => s.id === 'frog')!;
  const eng = new GazeReactiveEngine(frog, 1337);
  eng.step({
    timeMs: 0,
    pointerX: 0,
    pointerY: 0,
    pointerActive: false,
    audioAmplitude: 0,
    config: DEFAULT_GAZE_CONFIG,
  });

  // Cursor lock: after one quick step, eye leads ahead of head
  const track1 = eng.step({
    timeMs: 45,
    pointerX: 0.9,
    pointerY: -0.4,
    pointerActive: true,
    audioAmplitude: 0,
    config: DEFAULT_GAZE_CONFIG,
  });
  assert.equal(track1.snapshot.mode, 'cursor');
  assert.ok(Math.abs(track1.gazeX) > Math.abs(track1.headLeadX), 'Eyes must snap ahead of head follow lag');

  // Auto saccade mode fires when pointer is inactive
  let saccadeSeen = false;
  for (let t = 90; t <= 4200; t += 60) {
    const step = eng.step({
      timeMs: t,
      pointerX: 0,
      pointerY: 0,
      pointerActive: false,
      audioAmplitude: 0,
      config: DEFAULT_GAZE_CONFIG,
    });
    assert.ok(Number.isFinite(step.gazeX) && Number.isFinite(step.headLeadY));
    if (step.snapshot.saccadeCount > 0) saccadeSeen = true;
  }
  assert.ok(saccadeSeen, 'Idle gaze engine should schedule autonomous saccades');

  // Audio pulse triggers dilation, ear alert, and debounced peak startle
  eng.injectTestPulse(0.95, 5000);
  const pulse = eng.step({
    timeMs: 5030,
    pointerX: 0,
    pointerY: 0,
    pointerActive: false,
    audioAmplitude: 0,
    config: DEFAULT_GAZE_CONFIG,
  });
  assert.ok(pulse.pupilBonus > 0.05, 'Loud audio pulse should dilate pupils');
  assert.ok(pulse.earAlert < -1, 'Loud audio pulse should perk ears');
  assert.equal(pulse.audioPeakTriggered, true, 'Sharp audio transient should trigger clap startle');

  // Immediate repeat within cooldown must not re-fire startle
  const pulseCooldown = eng.step({
    timeMs: 5100,
    pointerX: 0,
    pointerY: 0,
    pointerActive: false,
    audioAmplitude: 0.95,
    config: DEFAULT_GAZE_CONFIG,
  });
  assert.equal(pulseCooldown.audioPeakTriggered, false);

  // Disabled config returns to neutral center cleanly
  const clamped = clampGazeConfig({ trackingStrength: 200, micSensitivity: 2 });
  assert.equal(clamped.trackingStrength, 100);
  assert.equal(clamped.micSensitivity, 10);
  const off = eng.step({
    timeMs: 5200,
    pointerX: 1,
    pointerY: 1,
    pointerActive: true,
    audioAmplitude: 1,
    config: { ...DEFAULT_GAZE_CONFIG, enabled: false },
  });
  assert.equal(off.snapshot.mode, 'off');
  assert.equal(off.pupilBonus, 0);
});

test('buildStandaloneHtmlBundle embeds GAZE_CONFIG and saccade smoothing with zero external URLs', () => {
  const frog = createProfileFromSpecies(
    BUILTIN_PROFILES[0],
    BUILTIN_SPECIES.find((s) => s.id === 'frog')!
  );
  frog.gaze = { ...DEFAULT_GAZE_CONFIG, saccadeRate: 78, headFollow: 55 };
  const html = buildStandaloneHtmlBundle(frog, { includeEditor: true });
  assert.ok(html.includes('GAZE_CONFIG'));
  assert.ok(html.includes('GAZE_PRESET'));
  assert.ok(html.includes('gazeState'));
  assert.ok(html.includes('"saccadeRate":78'));
  assert.ok(!/https?:\/\//i.test(html), 'Exported gaze HTML bundle must contain zero external URLs');
});

test('affinityEngine differentiates species defaults, maps all 5 tiers, applies events, clamps cleanly, and guides FSM decay baseline', () => {
  const frog = BUILTIN_SPECIES.find((s) => s.id === 'frog')!;
  const raccoon = BUILTIN_SPECIES.find((s) => s.id === 'raccoon')!;
  const fDef = createDefaultAffinityState(frog);
  const rDef = createDefaultAffinityState(raccoon);
  assert.notEqual(fDef.score, rDef.score, 'Species should have distinct starting affinity scores');

  // Verify all 5 tiers map accurately
  assert.equal(getAffinityTierMeta(10).id, 'guarded');
  assert.equal(getAffinityTierMeta(35).id, 'shy');
  assert.equal(getAffinityTierMeta(55).id, 'neutral');
  assert.equal(getAffinityTierMeta(75).id, 'warm');
  assert.equal(getAffinityTierMeta(92).id, 'bonded');

  // Events update score, moodValence, and interactionCount
  let state = fDef;
  state = applyAffinityEvent(state, 'chatPositive', frog);
  state = applyAffinityEvent(state, 'pet', frog);
  assert.ok(state.score > fDef.score);
  assert.ok(state.moodValence > fDef.moodValence);
  assert.equal(state.interactionCount, 2);

  // Bonded state yields happy baselineEmotion and warm rig bias
  const bonded = resolveAffinityState(
    { ...BUILTIN_PROFILES[0], affinity: { ...state, score: 92, moodValence: 0.7 } },
    frog
  );
  const bondedBias = computeMoodBaseline(bonded);
  assert.equal(bondedBias.tier, 'bonded');
  assert.equal(bondedBias.baselineEmotion, 'happy');
  assert.ok(bondedBias.smileBias > 0.2);
  assert.ok(bondedBias.cheekBonus > 0.2);

  // FSM auto-decay respects affinity baselineEmotion
  const machine = createEmotionMachine('surprised', 0, true);
  const decayed = tickEmotionMachine(machine, 10_000, bondedBias.baselineEmotion);
  assert.equal(decayed.transitioned, true);
  assert.equal(decayed.state.current, 'happy');

  // Paused affinity zeroes all biases and settles to neutral
  const pausedBias = computeMoodBaseline({ ...bonded, enabled: false });
  assert.equal(pausedBias.smileBias, 0);
  assert.equal(pausedBias.cheekBonus, 0);
  assert.equal(pausedBias.baselineEmotion, 'neutral');

  // Clamping safety
  const clamped = resolveAffinityState(
    { ...BUILTIN_PROFILES[0], affinity: { ...fDef, score: 250, moodValence: -5, interactionCount: -3 } },
    frog
  );
  assert.equal(clamped.score, 100);
  assert.equal(clamped.moodValence, -1);
  assert.equal(clamped.interactionCount, 0);
});

test('buildStandaloneHtmlBundle embeds AFFINITY_STATE and MOOD_BASELINE with zero external URLs', () => {
  const frog = createProfileFromSpecies(
    BUILTIN_PROFILES[0],
    BUILTIN_SPECIES.find((s) => s.id === 'frog')!
  );
  frog.affinity = {
    enabled: true,
    score: 88,
    moodValence: 0.65,
    moodArousal: 0.55,
    interactionCount: 12,
    lastUpdatedAt: new Date(0).toISOString(),
    autoBaselineDecay: true,
  };
  const html = buildStandaloneHtmlBundle(frog, { includeEditor: true });
  assert.ok(html.includes('AFFINITY_STATE'));
  assert.ok(html.includes('MOOD_BASELINE'));
  assert.ok(html.includes('"score":88'));
  assert.ok(html.includes('"baselineEmotion":"happy"'));
  assert.ok(!/https?:\/\//i.test(html), 'Exported affinity HTML bundle must contain zero external URLs');
});

test('creatureDna round-trips full character state, rejects corrupted checksums, and computes sprite sheet layouts', () => {
  const frog = createProfileFromSpecies(
    BUILTIN_PROFILES[0],
    BUILTIN_SPECIES.find((s) => s.id === 'frog')!
  );
  frog.name = 'Moss Pip';
  frog.visual.style = 'anime';
  frog.props = {
    slots: { head: 'sprout', face: 'roundSpecs', hand: 'lantern' },
    tintColor: '#6EC4A7',
    scale: 1.08,
    springLag: true,
  };
  frog.environment = getDefaultEnvironmentForSpecies('frog', 'pip-frog');
  frog.gaze = { ...DEFAULT_GAZE_CONFIG, trackingStrength: 82, saccadeRate: 64 };
  frog.affinity = {
    enabled: true,
    score: 84,
    moodValence: 0.55,
    moodArousal: 0.48,
    interactionCount: 9,
    lastUpdatedAt: new Date(0).toISOString(),
    autoBaselineDecay: true,
  };

  const encoded = encodeCreatureDna(frog, { pitch: 1.24, cadence: 'rhythmic' });
  assert.ok(encoded.shortCode.startsWith('RF1-FRG-AN-P3-'), `Unexpected short code: ${encoded.shortCode}`);
  assert.ok(encoded.token.startsWith(`rf1:${encoded.checksum}:`));
  assert.equal(encoded.summary.length, 8);

  const decoded = decodeCreatureDna(encoded.token);
  assert.equal(decoded.ok, true);
  if (decoded.ok) {
    assert.equal(decoded.profile.name, 'Moss Pip');
    assert.equal(decoded.profile.visual.species?.id, 'frog');
    assert.equal(decoded.profile.props?.slots.head, 'sprout');
    assert.equal(decoded.profile.props?.slots.hand, 'lantern');
    assert.equal(decoded.profile.gaze?.trackingStrength, 82);
    assert.equal(decoded.profile.affinity?.score, 84);
    assert.equal(decoded.voiceOverride?.pitch, 1.24);
    assert.equal(decoded.shortCode, encoded.shortCode);
  }

  // Tampered token must fail checksum verification cleanly
  const tampered = encoded.token.slice(0, -1) + (encoded.token.endsWith('A') ? 'B' : 'A');
  const bad = decodeCreatureDna(tampered);
  assert.equal(bad.ok, false);
  if (!bad.ok) {
    assert.ok(/Checksum mismatch/i.test(bad.error));
  }

  // Short code alone gives clear helpful error
  const shortErr = decodeCreatureDna(encoded.shortCode);
  assert.equal(shortErr.ok, false);

  // Sprite sheet layout math across 4, 6, 8 frames
  const l4 = computeSpriteSheetLayout(4, 256);
  assert.equal(l4.columns, 4);
  assert.equal(l4.rows, 1);
  assert.equal(l4.width, 1024);
  assert.equal(l4.height, 256);

  const l6 = computeSpriteSheetLayout(6, 256);
  assert.equal(l6.columns, 3);
  assert.equal(l6.rows, 2);
  assert.equal(l6.width, 768);
  assert.equal(l6.height, 512);
  assert.equal(l6.cells[5].x, 512);
  assert.equal(l6.cells[5].y, 256);

  const l8 = computeSpriteSheetLayout(8, 384);
  assert.equal(l8.columns, 4);
  assert.equal(l8.rows, 2);
  assert.equal(l8.width, 1536);
  assert.equal(l8.height, 768);
});

test('buildTransparentOverlayBundle and buildStandaloneHtmlBundle embed CREATURE_DNA_CODE with zero external URLs', () => {
  const raccoon = createProfileFromSpecies(
    BUILTIN_PROFILES[0],
    BUILTIN_SPECIES.find((s) => s.id === 'raccoon')!
  );
  raccoon.name = 'Bandit';
  const mockSvg = '<svg viewBox="0 0 400 400"><circle cx="200" cy="200" r="80" fill="#6E737D"/></svg>';
  const overlay = buildTransparentOverlayBundle(raccoon, mockSvg, {
    transparent: true,
    includeHabitatBackdrop: true,
    mirrorHorizontal: true,
    showNameBadge: true,
    scale: 1.1,
  });
  assert.ok(overlay.includes('background: transparent !important'));
  assert.ok(overlay.includes('CREATURE_DNA_CODE'));
  assert.ok(overlay.includes('rigforge-dna'));
  assert.ok(overlay.includes('--rf-flip: -1;'));
  assert.ok(overlay.includes('Bandit'));
  assert.ok(!/https?:\/\//i.test(overlay), 'Overlay HTML must contain zero external URLs');

  const bundle = buildStandaloneHtmlBundle(raccoon, { includeEditor: true });
  assert.ok(bundle.includes('CREATURE_DNA_CODE'));
  assert.ok(bundle.includes('meta name="rigforge-dna"'));
  assert.ok(!/https?:\/\//i.test(bundle), 'Standalone bundle must contain zero external URLs');
});

test('directorEngine sequences cues, fires enteredCue once per transition, loops, finishes cleanly, seeks, clamps, and validates JSON', () => {
  const custom = resolveDirectorScene({
    id: 'test-scene',
    name: 'Test Arc',
    description: 'Unit test sequence',
    loop: true,
    cues: [
      { id: 'c1', label: 'Start', durationMs: 1000, emotion: 'neutral', gesture: 'nod', line: '' },
      { id: 'c2', label: 'Pop', durationMs: 1500, emotion: 'surprised', gesture: 'recoil', line: 'Hey!', joltPhysics: true },
      { id: 'c3', label: 'ClampTest', durationMs: 999999, emotion: 'happy', gesture: 'bounce', line: '' },
    ],
  });
  assert.equal(custom.cues[2].durationMs, 15000, 'Duration must clamp to 15000ms max');
  assert.equal(computeTotalSceneDuration(custom), 17500);

  const engine = new DirectorEngine(custom);
  const first = engine.start(0);
  assert.equal(first?.id, 'c1');

  // Mid-cue update should NOT re-fire enteredCue
  const mid = engine.update(500);
  assert.equal(mid.enteredCue, null);
  assert.equal(mid.snapshot.activeCueIndex, 0);
  assert.ok(Math.abs(mid.snapshot.cueProgress - 0.5) < 0.01);

  // Crossing boundary enters c2 exactly once
  const next = engine.update(1050);
  assert.equal(next.enteredCue?.id, 'c2');
  assert.equal(next.snapshot.activeCueIndex, 1);

  // Seeking jumps cleanly
  const sought = engine.seekCue(2, 2000);
  assert.equal(sought?.id, 'c3');
  assert.equal(engine.getSnapshot().activeCueIndex, 2);

  // Wrapping around loop increments loopCount and enters c1
  const wrapped = engine.update(17100);
  assert.equal(wrapped.enteredCue?.id, 'c1');
  assert.equal(wrapped.snapshot.loopCount, 1);

  // Non-looping scene stops cleanly at end
  const once = new DirectorEngine({ ...custom, loop: false, cues: custom.cues.slice(0, 2) });
  once.start(0);
  once.update(1100);
  const done = once.update(3000);
  assert.equal(done.snapshot.playing, false);
  assert.equal(done.snapshot.finished, true);

  // JSON parse validation
  const okJson = parseDirectorSceneJson(JSON.stringify(BUILTIN_DIRECTOR_SCENES[0]));
  assert.equal(okJson.ok, true);
  const badJson = parseDirectorSceneJson('{"cues":[]}');
  assert.equal(badJson.ok, false);
});

test('buildStandaloneHtmlBundle embeds DIRECTOR_SCENE with zero external URLs', () => {
  const frog = createProfileFromSpecies(
    BUILTIN_PROFILES[0],
    BUILTIN_SPECIES.find((s) => s.id === 'frog')!
  );
  const html = buildStandaloneHtmlBundle(frog, {
    includeEditor: true,
    directorScene: BUILTIN_DIRECTOR_SCENES[1],
  });
  assert.ok(html.includes('DIRECTOR_SCENE'));
  assert.ok(html.includes('Dramatic Reveal'));
  assert.ok(!/https?:\/\//i.test(html), 'Exported director HTML bundle must contain zero external URLs');
});

test('all 22 built-in species (Batch 1 + Batch 2 + Batch 3) integrate across Passes 1-7', () => {
  assert.equal(BUILTIN_SPECIES.length, 22);
  const batchIds = [
    'cat',
    'platypus',
    'bird',
    'ibis',
    'jellyfish',
    'moth',
    'bat',
    'centaur',
    'unicorn',
    'vampire',
    'robot',
    'dragon',
    'kitsune',
    'phoenix',
    'owl',
    'octopus',
  ];
  for (const id of batchIds) {
    assert.ok(
      BUILTIN_SPECIES.some((s) => s.id === id),
      `Missing species definition for ${id}`
    );
  }

  for (const species of BUILTIN_SPECIES) {
    assert.ok(getSpeciesTorsoPath(species).startsWith('M '), `${species.id} torso path`);
    assert.ok(getSpeciesHeadPath(species).startsWith('M '), `${species.id} head path`);

    const anchors = getAllSlotAnchors(species);
    assert.equal(Object.keys(anchors).length, 6, `${species.id} must have all 6 prop slot anchors`);
    for (const slot of PROP_SLOTS) {
      assert.ok(Number.isFinite(anchors[slot.id].x), `${species.id}.${slot.id}.x finite`);
      assert.ok(Number.isFinite(anchors[slot.id].y), `${species.id}.${slot.id}.y finite`);
      assert.ok(anchors[slot.id].scale > 0.5, `${species.id}.${slot.id}.scale positive`);
    }

    const beh = generateBehaviorProfile(species, { seed: 42 });
    assert.ok(beh.sequence.length >= 2, `${species.id} behavior sequence`);

    const gaze = getSpeciesGazePreset(species);
    assert.ok(gaze.label.length > 0, `${species.id} gaze preset`);

    const spring = getSpeciesSpringProfile(species);
    assert.ok(spring.channels.tail.stiffness > 0, `${species.id} spring profile`);

    const voice = resolveVoiceProfile(species.id);
    assert.ok(voice.pitch >= 0 && voice.pitch <= 2, `${species.id} voice pitch`);
    assert.ok(voice.speed >= 0.5 && voice.speed <= 2, `${species.id} voice speed`);

    const affinity = createDefaultAffinityState(species);
    assert.ok(affinity.score >= 0 && affinity.score <= 100, `${species.id} affinity baseline`);

    assert.ok(
      SPECIES_REACTION_DICTIONARY[species.id]?.length >= 4,
      `${species.id} interaction reactions`
    );
    assert.ok(SPECIES_DEFAULT_DNA[species.id], `${species.id} default habitat DNA`);
  }

  // Parrot head-tilt sequence verification
  const birdBeh = generateBehaviorProfile(BUILTIN_SPECIES.find((s) => s.id === 'bird')!, { seed: 7 });
  assert.ok(
    birdBeh.sequence.some((a) => /head tilt/i.test(a.label)),
    'Bird (Parrot) must include head-tilt animation sequence'
  );

  // Batch 2 signature checks: Moth light-tracking + wing flutter, Bat sonar-ping, Jellyfish soft tentacles, Robot hydraulic-hiss
  const moth = BUILTIN_SPECIES.find((s) => s.id === 'moth')!;
  assert.match(getSpeciesGazePreset(moth).label, /light-tracking/i);
  assert.ok(
    generateBehaviorProfile(moth, { seed: 7 }).sequence.some((a) => /flutter/i.test(a.label)),
    'Moth must include fluttering wing animation'
  );

  const bat = BUILTIN_SPECIES.find((s) => s.id === 'bat')!;
  assert.ok(
    generateBehaviorProfile(bat, { seed: 7 }).sequence.some((a) => /sonar/i.test(a.label)),
    'Bat must include sonar-ping behavior'
  );
  assert.ok(
    generateBehaviorProfile(bat, { seed: 7 }).sequence.some((a) => /wing-wrap/i.test(a.label)),
    'Bat must include wing-wrap idle'
  );

  const jellyfish = BUILTIN_SPECIES.find((s) => s.id === 'jellyfish')!;
  assert.ok(
    getSpeciesSpringProfile(jellyfish).channels.tail.damping < 5,
    'Jellyfish tentacles must use low-damping buoyant spring physics'
  );

  const robot = BUILTIN_SPECIES.find((s) => s.id === 'robot')!;
  assert.ok(
    generateBehaviorProfile(robot, { seed: 7 }).sequence.some((a) => /hydraulic/i.test(a.label)),
    'Robot must include hydraulic-hiss idle'
  );

  // Batch 3 signature checks: Dragon ember puff & Treasure Watch, Kitsune foxfire & Multi-Tail Silk,
  // Phoenix solar flare & Solar Horizon, Owl head swivel & Nocturnal Lock, Octopus buoyant tentacles
  const dragon = BUILTIN_SPECIES.find((s) => s.id === 'dragon')!;
  assert.match(getSpeciesGazePreset(dragon).label, /treasure watch/i);
  assert.ok(
    generateBehaviorProfile(dragon, { seed: 7 }).sequence.some((a) => /ember/i.test(a.label)),
    'Dragon must include ember puff animation'
  );

  const kitsune = BUILTIN_SPECIES.find((s) => s.id === 'kitsune')!;
  assert.match(getSpeciesSpringProfile(kitsune).label, /multi-tail silk/i);
  assert.ok(
    generateBehaviorProfile(kitsune, { seed: 7 }).sequence.some((a) => /foxfire/i.test(a.label)),
    'Kitsune must include foxfire wisp animation'
  );

  const phoenix = BUILTIN_SPECIES.find((s) => s.id === 'phoenix')!;
  assert.match(getSpeciesGazePreset(phoenix).label, /solar horizon/i);
  assert.ok(
    generateBehaviorProfile(phoenix, { seed: 7 }).sequence.some((a) => /solar flare/i.test(a.label)),
    'Phoenix must include solar flare animation'
  );

  const owl = BUILTIN_SPECIES.find((s) => s.id === 'owl')!;
  assert.match(getSpeciesGazePreset(owl).label, /nocturnal lock/i);
  assert.ok(
    generateBehaviorProfile(owl, { seed: 7 }).sequence.some((a) => /head swivel/i.test(a.label)),
    'Owl must include head swivel behavior'
  );

  const octopus = BUILTIN_SPECIES.find((s) => s.id === 'octopus')!;
  assert.ok(
    getSpeciesSpringProfile(octopus).channels.tail.damping < 5,
    'Octopus tentacles must use low-damping spring physics'
  );

  // Voice overrides & standalone offline HTML export for all Batch 1-3 presets (preserving sora-anime & sora-moth)
  assert.ok(BUILTIN_PROFILES.some((p) => p.id === 'sora-anime'), 'Original sora-anime preset must remain intact');
  assert.ok(BUILTIN_PROFILES.some((p) => p.id === 'sora-moth'), 'sora-moth preset must remain intact');
  assert.equal(resolveVoiceProfile('cat', 'caeley-cat').id, 'voice-caeley-cat');
  assert.equal(resolveVoiceProfile('moth', 'sora-moth').id, 'voice-sora-moth');

  for (const presetId of [
    'caeley-cat',
    'billie-platypus',
    'kiwi-bird',
    'binford-ibis',
    'annie-jellyfish',
    'sora-moth',
    'vesper-bat',
    'chiron-centaur',
    'lyra-unicorn',
    'vlad-vampire',
    'unit-r0b',
    'ember-dragon',
    'kumi-kitsune',
    'solaris-phoenix',
    'barnabas-owl',
    'inky-octopus',
  ]) {
    const preset = BUILTIN_PROFILES.find((p) => p.id === presetId);
    assert.ok(preset, `Missing built-in preset ${presetId}`);
    const html = buildStandaloneHtmlBundle(preset!, { includeEditor: false });
    assert.ok(!/https?:\/\//i.test(html), `${presetId} HTML export must have zero external URLs`);
  }
});

test('raccoon tail chitter frequency is reduced by 40% and all tails have subtle wind sway', () => {
  const raccoon = BUILTIN_SPECIES.find((s) => s.id === 'raccoon')!;
  const banditBeh = generateBehaviorProfile(raccoon, { presetId: 'bandit-raccoon', seed: 101 });
  const tailAction = banditBeh.sequence.find((a) => a.id === 'rac-tail');
  assert.ok(tailAction, 'Expected rac-tail behavior action');
  assert.equal(tailAction!.minIntervalMs, 1000, 'Expected +67% interval (40% lower freq)');
  assert.equal(tailAction!.maxIntervalMs, 3000, 'Expected +67% interval (40% lower freq)');
  assert.deepEqual(tailAction!.repeatRange, [1, 2]);

  // Verify wind sway drives tail rotation smoothly even with zero behavior offsets
  const catPreset = BUILTIN_PROFILES.find((p) => p.id === 'caeley-cat')!;
  const mem = createRigMemory('neutral');
  const samples = [0, 1200, 2600, 4200].map((t) =>
    stepRigFrame(
      catPreset,
      {
        timeMs: t,
        emotion: 'neutral',
        gestureId: 'none',
        gestureStartMs: 0,
        pointerX: 0,
        pointerY: 0,
        isSpeaking: false,
        viseme: 'rest',
        audioOpenness: 0,
      },
      mem
    ).bones.tail.rot
  );
  const spread = Math.max(...samples) - Math.min(...samples);
  assert.ok(spread > 3 && spread < 28, `Expected gentle natural tail wind sway, got spread=${spread.toFixed(2)}`);
});
