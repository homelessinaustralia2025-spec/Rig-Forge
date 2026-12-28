import type { AvatarProfile } from './types';
import { EMOTION_POSES, VISEME_SHAPES } from './rigEngine';
import {
  CHARACTER_VOICE_OVERRIDES,
  resolveVoiceProfile,
  SPECIES_VOICE_PROFILES,
  type VoiceProfile,
} from './voiceProfiles';
import {
  INTERACTION_ROUTING,
  SPECIES_REACTION_DICTIONARY,
} from './interactionEngine';
import {
  generateEnvironmentParticles,
  getDefaultEnvironmentForSpecies,
  getHabitatVisualPalette,
} from './environmentEngine';
import { buildSoundscapeRecipe } from './ambientAudioEngine';
import { buildHabitatLightingProfile, resolveLightingConfig } from './habitatLighting';
import { getSpeciesSpringProfile, resolveSpringPhysicsConfig } from './springPhysics';
import { getAllSlotAnchors, resolveEquippedProps } from './propsEngine';
import { getSpeciesGazePreset, resolveGazeConfig } from './gazeEngine';
import { computeMoodBaseline, resolveAffinityState } from './affinityEngine';
import { encodeCreatureDna } from './creatureDna';
import { getSceneDefaultForSpecies, resolveDirectorScene } from './directorEngine';
import { getEffectiveSpecies } from './species';
import type { DirectorScene } from './types';

export interface ExportBundleOptions {
  includeEditor: boolean;
  autoStartSpeech?: boolean;
  voiceProfile?: VoiceProfile;
  directorScene?: DirectorScene;
}

/**
 * Generates a completely self-contained, zero-dependency, offline-ready
 * single-file HTML/CSS/JS avatar deployment bundle.
 * Contains zero external URLs, scripts, fonts, or stylesheets.
 */
export function buildStandaloneHtmlBundle(
  profile: AvatarProfile,
  options: ExportBundleOptions = { includeEditor: true }
): string {
  const activeVoiceProfile =
    options.voiceProfile ??
    resolveVoiceProfile(profile.visual.species?.id ?? 'humanoid', profile.id);
  const activeEnvironment =
    profile.environment ??
    getDefaultEnvironmentForSpecies(profile.visual.species?.id ?? 'humanoid', profile.id);
  const envPalette = getHabitatVisualPalette(activeEnvironment);
  const envParticles = generateEnvironmentParticles(activeEnvironment);
  const envAudioRecipe = buildSoundscapeRecipe(activeEnvironment);
  const envLighting = buildHabitatLightingProfile(activeEnvironment);
  const envLightingFx = resolveLightingConfig(activeEnvironment);
  const effSpecies = getEffectiveSpecies(profile);
  const springProfile = getSpeciesSpringProfile(effSpecies);
  const springCfg = resolveSpringPhysicsConfig(profile);
  const equippedProps = resolveEquippedProps(profile);
  const propAnchors = getAllSlotAnchors(effSpecies, profile.visual.proportions);
  const gazeCfg = resolveGazeConfig(profile);
  const gazePreset = getSpeciesGazePreset(effSpecies);
  const affinityState = resolveAffinityState(profile, effSpecies);
  const moodBaseline = computeMoodBaseline(affinityState);
  const bakedProfile = {
    ...profile,
    environment: activeEnvironment,
    springPhysics: springCfg,
    props: equippedProps,
    gaze: gazeCfg,
    affinity: affinityState,
  };
  const safeProfileJson = JSON.stringify(bakedProfile).replace(/</g, '\\u003c');
  const safeEmotionsJson = JSON.stringify(EMOTION_POSES).replace(/</g, '\\u003c');
  const safeVisemesJson = JSON.stringify(VISEME_SHAPES).replace(/</g, '\\u003c');
  const safeVoiceProfilesJson = JSON.stringify(SPECIES_VOICE_PROFILES).replace(/</g, '\\u003c');
  const safeCharVoicesJson = JSON.stringify(CHARACTER_VOICE_OVERRIDES).replace(/</g, '\\u003c');
  const safeActiveVoiceJson = JSON.stringify(activeVoiceProfile).replace(/</g, '\\u003c');
  const safeReactionsJson = JSON.stringify(SPECIES_REACTION_DICTIONARY).replace(/</g, '\\u003c');
  const safeRoutingJson = JSON.stringify(INTERACTION_ROUTING).replace(/</g, '\\u003c');
  const safeEnvJson = JSON.stringify(activeEnvironment).replace(/</g, '\\u003c');
  const safeEnvPaletteJson = JSON.stringify(envPalette).replace(/</g, '\\u003c');
  const safeGazeCfgJson = JSON.stringify(gazeCfg).replace(/</g, '\\u003c');
  const safeGazePresetJson = JSON.stringify(gazePreset).replace(/</g, '\\u003c');
  const safeAffinityJson = JSON.stringify(affinityState).replace(/</g, '\\u003c');
  const safeMoodBaselineJson = JSON.stringify(moodBaseline).replace(/</g, '\\u003c');
  const safeEnvParticlesJson = JSON.stringify(envParticles).replace(/</g, '\\u003c');
  const safeEnvAudioJson = JSON.stringify(envAudioRecipe).replace(/</g, '\\u003c');
  const safeEnvLightingJson = JSON.stringify(envLighting).replace(/</g, '\\u003c');
  const safeEnvLightingFxJson = JSON.stringify(envLightingFx).replace(/</g, '\\u003c');
  const safeSpringProfileJson = JSON.stringify(springProfile).replace(/</g, '\\u003c');
  const safeSpringCfgJson = JSON.stringify(springCfg).replace(/</g, '\\u003c');
  const safePropsJson = JSON.stringify(equippedProps).replace(/</g, '\\u003c');
  const safePropAnchorsJson = JSON.stringify(propAnchors).replace(/</g, '\\u003c');
  const activeDirectorScene = resolveDirectorScene(
    options.directorScene ?? getSceneDefaultForSpecies(effSpecies.id)
  );
  const safeDirectorSceneJson = JSON.stringify(activeDirectorScene).replace(/</g, '\\u003c');
  const creatureDna = encodeCreatureDna(bakedProfile);
  const safeDnaCodeJson = JSON.stringify(creatureDna.shortCode).replace(/</g, '\\u003c');
  const safeDnaCodeAttr = creatureDna.shortCode.replace(/[<>&"]/g, '');
  const titleText = `${profile.name} — Local Avatar Bundle`.replace(/[<>&"]/g, '');

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<meta name="rigforge-dna" content="${safeDnaCodeAttr}" />
<title>${titleText}</title>
<style>
  :root {
    --bg: #101216;
    --panel: #16191f;
    --elevated: #1c2028;
    --border: #272d38;
    --text: #eceff4;
    --muted: #8f99ab;
    --accent: #4c8bf5;
  }
  * { box-sizing: border-box; }
  html, body {
    margin: 0;
    height: 100%;
    background: var(--bg);
    color: var(--text);
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
  }
  .shell {
    display: grid;
    grid-template-columns: ${options.includeEditor ? 'minmax(320px, 1.35fr) minmax(300px, 1fr)' : '1fr'};
    min-height: 100vh;
  }
  @media (max-width: 860px) {
    .shell { grid-template-columns: 1fr; }
  }
  .stage-wrap {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding: 20px;
    gap: 16px;
  }
  .stage-head {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 12px;
  }
  .stage-head h1 { margin: 0; font-size: 18px; font-weight: 600; letter-spacing: -0.01em; }
  .stage-head span { font-size: 12px; color: var(--muted); }
  .viewport {
    position: relative;
    flex: 1;
    min-height: 400px;
    border-radius: 14px;
    border: 1px solid var(--border);
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
    background: linear-gradient(180deg, ${envPalette.bgTop}, ${envPalette.bgMid} 56%, ${envPalette.bgBottom});
  }
  .viewport #envSvg { position: absolute; inset: 0; width: 100%; height: 100%; max-width: none; max-height: none; pointer-events: none; z-index: 0; }
  .viewport #envBounce { position: absolute; left: 0; right: 0; bottom: 0; height: 44%; pointer-events: none; z-index: 1; background: radial-gradient(64% 62% at 50% 96%, ${envLighting.bounceColor}, transparent 76%); opacity: ${envLightingFx.enabled && envLightingFx.groundBounce ? Number((envLighting.bounceStrength * (envLightingFx.intensity / 100) * 0.52).toFixed(3)) : 0}; }
  .viewport #avatarSvg { position: relative; z-index: 2; width: 100%; height: 100%; max-width: 440px; max-height: 440px; ${envLightingFx.enabled && (envLightingFx.rimLight) ? 'filter: url(#habitat-avatar-fx);' : ''} }
  .viewport #envPostFx { position: absolute; inset: 0; pointer-events: none; z-index: 3; background: radial-gradient(circle at 50% 44%, transparent 50%, ${envLighting.shadowColor} 108%); opacity: ${envLightingFx.enabled && envLightingFx.postFx ? Number((envLighting.vignetteStrength * (envLightingFx.intensity / 100)).toFixed(3)) : 0}; }
  .viewport.drag-over { outline: 2px dashed var(--accent); outline-offset: -8px; }
  .controls {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: center;
  }
  button, select, input, textarea {
    font: inherit;
    color: var(--text);
  }
  .btn {
    padding: 7px 12px;
    border-radius: 8px;
    border: 1px solid var(--border);
    background: var(--elevated);
    font-size: 12px;
    font-weight: 500;
    cursor: pointer;
    transition: background 140ms ease, border-color 140ms ease;
  }
  .btn:hover { background: #252b36; }
  .btn.active, .btn.primary {
    background: var(--accent);
    border-color: var(--accent);
    color: #fff;
  }
  .editor {
    border-left: 1px solid var(--border);
    background: var(--panel);
    padding: 20px;
    display: flex;
    flex-direction: column;
    gap: 16px;
    overflow-y: auto;
    max-height: 100vh;
  }
  @media (max-width: 860px) {
    .editor { border-left: none; border-top: 1px solid var(--border); max-height: none; }
  }
  .group { display: flex; flex-direction: column; gap: 8px; padding-bottom: 14px; border-bottom: 1px solid var(--border); }
  .group label { font-size: 12px; color: var(--muted); display: flex; justify-content: space-between; }
  .row { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
  .row-4 { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px; }
  input[type="text"], textarea, select {
    width: 100%;
    padding: 8px 10px;
    border-radius: 8px;
    border: 1px solid var(--border);
    background: var(--elevated);
    font-size: 12px;
  }
  textarea { font-family: ui-monospace, Menlo, monospace; font-size: 11px; resize: vertical; }
  input[type="color"] {
    width: 100%;
    height: 30px;
    padding: 2px;
    border-radius: 6px;
    border: 1px solid var(--border);
    background: var(--elevated);
    cursor: pointer;
  }
  input[type="range"] { width: 100%; accent-color: var(--accent); }
  .swatch-row { display: flex; flex-wrap: wrap; gap: 6px; }
  .token {
    padding: 5px 10px;
    font-size: 11px;
    border-radius: 6px;
    border: 1px solid var(--border);
    background: var(--elevated);
    cursor: grab;
    user-select: none;
  }
  .meta { font-size: 11px; color: var(--muted); font-variant-numeric: tabular-nums; }
</style>
</head>
<body>
<div class="shell">
  <section class="stage-wrap">
    <div class="stage-head">
      <h1 id="avatarName"></h1>
      <span id="stageMeta" class="meta">Offline SVG Bundle</span>
    </div>
    <div id="dropStage" class="viewport" aria-label="Interactive avatar preview" data-habitat-dna="${activeEnvironment.habitat_dna}" data-lighting-mode="${envLighting.mode}">
      <svg id="envSvg" viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true"></svg>
      <div id="envBounce" aria-hidden="true"></div>
      <svg id="avatarSvg" viewBox="0 0 400 400" role="img" aria-label="Animated avatar"></svg>
      <div id="envPostFx" aria-hidden="true"></div>
    </div>
    <div class="controls" id="emotionBar"></div>
    <div class="controls">
      <button class="btn primary" id="speakBtn" type="button">Speak Demo</button>
      <button class="btn" id="pokeBtn" type="button">Poke</button>
      <button class="btn" id="startleBtn" type="button">Startle</button>
      <button class="btn" id="boredBtn" type="button">Bored</button>
      <button class="btn" id="waveBtn" type="button">Wave</button>
      <button class="btn" id="nodBtn" type="button">Nod</button>
      <button class="btn" id="tiltBtn" type="button">Tilt</button>
      <button class="btn" id="shrugBtn" type="button">Shrug</button>
      <button class="btn" id="rigBtn" type="button">Show Rig</button>
      <button class="btn" id="audioBtn" type="button">Ambient Audio</button>
      <span id="behaviorReadout" class="meta" style="margin-left:auto">Idle</span>
    </div>
  </section>
  ${options.includeEditor ? `
  <aside class="editor">
    <div class="group">
      <label><span>Art Style (drag onto stage or click)</span></label>
      <div class="row-4" id="styleBar"></div>
    </div>
    <div class="group">
      <label><span>Quick Style Tokens</span></label>
      <div class="swatch-row">
        <span class="token" draggable="true" data-token="cloth:#2A5CAA">Cobalt Outfit</span>
        <span class="token" draggable="true" data-token="cloth:#2E594A">Moss Outfit</span>
        <span class="token" draggable="true" data-token="cloth:#6B4249">Clay Outfit</span>
        <span class="token" draggable="true" data-token="acc:glasses">Glasses</span>
        <span class="token" draggable="true" data-token="acc:headphones">Headphones</span>
        <span class="token" draggable="true" data-token="acc:scarf">Scarf</span>
        <span class="token" draggable="true" data-token="acc:none">No Accessory</span>
      </div>
    </div>
    <div class="group">
      <label><span>Proportions</span></label>
      <label><span>Head Scale</span><span id="vHead"></span></label>
      <input id="pHead" type="range" min="0.84" max="1.18" step="0.01" />
      <label><span>Shoulder Width</span><span id="vShoulder"></span></label>
      <input id="pShoulder" type="range" min="0.82" max="1.24" step="0.01" />
      <label><span>Eye Size</span><span id="vEye"></span></label>
      <input id="pEye" type="range" min="0.76" max="1.28" step="0.01" />
      <label><span>Eye Spacing</span><span id="vSpace"></span></label>
      <input id="pSpace" type="range" min="0.80" max="1.24" step="0.01" />
    </div>
    <div class="group">
      <label><span>Palette</span></label>
      <div class="row">
        <div><label>Skin</label><input id="cSkin" type="color" /></div>
        <div><label>Hair</label><input id="cHair" type="color" /></div>
        <div><label>Eyes</label><input id="cEyes" type="color" /></div>
        <div><label>Outfit</label><input id="cCloth" type="color" /></div>
      </div>
    </div>
    <div class="group">
      <label><span>Speak Script (Local TTS + Lip-Sync)</span></label>
      <textarea id="speechInput" rows="3">Hello! I am running completely offline from a single HTML file. How does my animation feel?</textarea>
      <button class="btn primary" id="playCustomSpeech" type="button">Speak Script</button>
    </div>
    <div class="group" style="border-bottom:none">
      <label><span>Character JSON</span></label>
      <textarea id="jsonBox" rows="8"></textarea>
      <div class="controls" style="margin-top:6px">
        <button class="btn" id="applyJson" type="button">Apply JSON</button>
        <button class="btn" id="downloadJson" type="button">Save JSON</button>
      </div>
      <span id="jsonStatus" class="meta"></span>
    </div>
  </aside>` : ''}
</div>
<script>
(function () {
  var profile = ${safeProfileJson};
  var EMOTIONS = ${safeEmotionsJson};
  var VISEMES = ${safeVisemesJson};
  var SPECIES_VOICES = ${safeVoiceProfilesJson};
  var CHARACTER_VOICES = ${safeCharVoicesJson};
  var activeVoice = ${safeActiveVoiceJson};
  var SPECIES_REACTIONS = ${safeReactionsJson};
  var INTERACTION_ROUTING = ${safeRoutingJson};
  var ENVIRONMENT = ${safeEnvJson};
  var ENV_PALETTE = ${safeEnvPaletteJson};
  var ENV_PARTICLES = ${safeEnvParticlesJson};
  var ENV_AUDIO_RECIPE = ${safeEnvAudioJson};
  var ENV_LIGHTING = ${safeEnvLightingJson};
  var ENV_LIGHTING_FX = ${safeEnvLightingFxJson};
  var SPRING_PROFILE = ${safeSpringProfileJson};
  var SPRING_CFG = ${safeSpringCfgJson};
  var EQUIPPED_PROPS = ${safePropsJson};
  var PROP_ANCHORS = ${safePropAnchorsJson};
  var GAZE_CONFIG = ${safeGazeCfgJson};
  var GAZE_PRESET = ${safeGazePresetJson};
  var AFFINITY_STATE = ${safeAffinityJson};
  var MOOD_BASELINE = ${safeMoodBaselineJson};
  var CREATURE_DNA_CODE = ${safeDnaCodeJson};
  var DIRECTOR_SCENE = ${safeDirectorSceneJson};
  var gazeState = { x: 0, y: 0, tx: 0, ty: 0, hx: 0, hy: 0, nextMs: 1200, lastMoveMs: -9999, lastPx: 0, lastPy: 0, blinkUntil: 0, lastMs: 0 };
  var spState = { tail: 0, tailV: 0, ear: 0, earV: 0, sq: 0, sqV: 0, lastRot: 0, lastMs: 0 };
  function joltSprings(mag) {
    var m = mag || 1;
    spState.tailV += -240 * m;
    spState.earV += 210 * m;
    spState.sqV += 1.35 * m;
  }
  function renderPropSvg(slot, nowMs, p, lagRot, lagY) {
    var pr = (profile && profile.props) || EQUIPPED_PROPS;
    if (!pr || !pr.slots || !pr.slots[slot]) return '';
    var id = pr.slots[slot];
    var a = PROP_ANCHORS[slot] || { x: 0, y: 0, scale: 1, rotation: 0 };
    var col = (pr.tintColor && pr.tintColor.length > 0) ? pr.tintColor : p.accent;
    var sc = (a.scale || 1) * (pr.scale || 1);
    var t = nowMs / 1000;
    var rot = (a.rotation || 0) + ((pr.springLag !== false) ? (lagRot || 0) : 0);
    var py = a.y + ((pr.springLag !== false) ? (lagY || 0) : 0);
    var body = '';
    if (slot === 'head') {
      if (id === 'sprout') body = '<path d="M 0 6 Q -2 -12 0 -22" fill="none" stroke="#4d8f52" stroke-width="3.6" stroke-linecap="round"/><path d="M 0 -18 C -16 -24 -22 -12 -14 -4 C -8 0 -2 -6 0 -14 Z" fill="#6ec46a"/><path d="M 0 -16 C 14 -28 24 -16 16 -6 C 10 -1 3 -6 0 -14 Z" fill="#8cd97a"/>';
      else if (id === 'crown') body = '<path d="M -26 6 L -22 -18 L -9 -4 L 0 -24 L 9 -4 L 22 -18 L 26 6 Z" fill="#efc14e" stroke="#1a1d26" stroke-width="2"/><rect x="-25" y="1" width="50" height="7" rx="2.5" fill="#d49a2a"/><circle cx="0" cy="4" r="2.5" fill="#fff"/>';
      else if (id === 'beanie') body = '<path d="M -40 8 C -42 -28 42 -28 40 8 Z" fill="' + col + '" stroke="#1a1d26" stroke-width="2"/><rect x="-43" y="2" width="86" height="14" rx="7" fill="' + col + '" stroke="#1a1d26" stroke-width="2"/><circle cx="0" cy="-24" r="8.5" fill="#f2f4f8"/>';
      else if (id === 'wizardHat') body = '<ellipse cx="0" cy="4" rx="48" ry="10.5" fill="#2a2f4a"/><path d="M -28 4 Q -14 -26 6 -56 Q 16 -46 28 4 Z" fill="#343b5c"/><path d="M -24 -2 Q 0 6 24 -2" fill="none" stroke="' + col + '" stroke-width="5.5"/>';
      else if (id === 'halo') body = '<g transform="translate(0,' + (-16 + Math.sin(t * 2.2) * 3).toFixed(1) + ')"><ellipse rx="32" ry="8.5" fill="none" stroke="' + col + '" stroke-width="6" opacity="0.3"/><ellipse rx="32" ry="8.5" fill="none" stroke="#fff4ce" stroke-width="3"/></g>';
    } else if (slot === 'face') {
      if (id === 'roundSpecs') body = '<g fill="rgba(215,238,255,0.14)" stroke="' + col + '" stroke-width="2.8"><circle cx="-22" cy="0" r="14.5"/><circle cx="22" cy="0" r="14.5"/><path d="M -7.5 -1 Q 0 -6 7.5 -1" fill="none"/></g>';
      else if (id === 'cyberVisor') body = '<path d="M -46 -11 Q 0 -18 46 -11 L 42 8 Q 0 18 -42 8 Z" fill="' + col + '" fill-opacity="0.34" stroke="' + col + '" stroke-width="2.6"/>';
      else if (id === 'monocle') body = '<circle cx="22" cy="0" r="15" fill="rgba(240,248,255,0.14)" stroke="#e3b34c" stroke-width="3"/><path d="M 37 2 Q 44 18 39 36" fill="none" stroke="#e3b34c" stroke-width="1.6" stroke-dasharray="3 2"/>';
      else if (id === 'bandaid') body = '<g transform="translate(30,14) rotate(-18)"><rect x="-11" y="-5" width="22" height="10" rx="3.5" fill="#f2dec1" stroke="#b7926a" stroke-width="1.4"/></g>';
    } else if (slot === 'neck') {
      if (id === 'bandana') body = '<path d="M -38 -4 Q 0 12 38 -4 L 0 32 Z" fill="' + col + '" stroke="#1a1d26" stroke-width="1.8"/>';
      else if (id === 'bowtie') body = '<polygon points="-24,-6 -2,4 -24,14" fill="' + col + '"/><polygon points="24,-6 2,4 24,14" fill="' + col + '"/><rect x="-6" y="-2" width="12" height="12" rx="3.5" fill="' + p.hair + '"/>';
      else if (id === 'bellCollar') body = '<path d="M -36 -4 Q 0 14 36 -4" fill="none" stroke="' + col + '" stroke-width="9" stroke-linecap="round"/><circle cx="0" cy="10" r="8.5" fill="#f0c14b"/>';
      else if (id === 'pendant') body = '<path d="M -28 -8 Q 0 22 28 -8" fill="none" stroke="#d8dce6" stroke-width="2"/><polygon points="0,4 8,16 0,28 -8,16" fill="' + col + '"/>';
    } else if (slot === 'back') {
      if (id === 'cape') body = '<path d="M -46 -42 C -68 -8 -78 48 -68 96 Q 0 108 68 96 C 78 48 68 -8 46 -42 Z" fill="' + col + '" stroke="#1a1d26" stroke-width="1.8"/>';
      else if (id === 'leafCloak') body = '<path d="M -44 -34 C -74 -4 -84 44 -58 76 C -34 62 -16 86 0 92 C 16 86 34 62 58 76 C 84 44 74 -4 44 -34 Z" fill="#4b8f52" stroke="#1a1d26" stroke-width="1.8"/>';
      else if (id === 'jetpack') body = '<rect x="-74" y="-34" width="24" height="58" rx="9" fill="#5d677a"/><rect x="50" y="-34" width="24" height="58" rx="9" fill="#5d677a"/><ellipse cx="-62" cy="30" rx="8" ry="10" fill="#ffae4d" opacity="0.82"/><ellipse cx="62" cy="30" rx="8" ry="10" fill="#ffae4d" opacity="0.82"/>';
      else if (id === 'wings') body = '<path d="M -20 -12 C -96 -64 -116 -2 -62 18 C -98 28 -86 68 -36 38 Z" fill="' + col + '" fill-opacity="0.48" stroke="#fff" stroke-width="2"/><path d="M 20 -12 C 96 -64 116 -2 62 18 C 98 28 86 68 36 38 Z" fill="' + col + '" fill-opacity="0.48" stroke="#fff" stroke-width="2"/>';
    } else if (slot === 'hand') {
      if (id === 'lantern') body = '<line x1="0" y1="-22" x2="0" y2="-8" stroke="#2d2f3a" stroke-width="2.4"/><circle cx="0" cy="8" r="26" fill="#ffd17a" opacity="0.2"/><rect x="-13" y="-8" width="26" height="32" rx="10" fill="#ffe3a3" stroke="#c97e2a" stroke-width="2.2"/><ellipse cx="0" cy="8" rx="6" ry="9" fill="#fff7d6"/>';
      else if (id === 'mug') body = '<path d="M 10 -4 C 22 -4 22 14 10 14" fill="none" stroke="' + col + '" stroke-width="4" stroke-linecap="round"/><rect x="-12" y="-10" width="24" height="30" rx="5" fill="' + col + '" stroke="#1a1d26" stroke-width="1.8"/>';
      else if (id === 'wand') body = '<g transform="rotate(14)"><line x1="-2" y1="30" x2="0" y2="-18" stroke="#6e4e37" stroke-width="4.6" stroke-linecap="round"/><polygon points="0,-34 4,-24 14,-21 4,-17 0,-7 -4,-17 -14,-21 -4,-24" fill="' + col + '"/></g>';
      else if (id === 'crystal') body = '<g transform="translate(0,' + (Math.sin(t * 2.5) * 4).toFixed(1) + ')"><circle cx="0" cy="0" r="22" fill="' + col + '" opacity="0.22"/><polygon points="0,-24 14,-4 0,24 -14,-4" fill="' + col + '"/></g>';
    } else if (slot === 'aura') {
      if (id === 'fireflies') {
        for (var fi = 0; fi < 4; fi++) {
          var ang = fi * 1.57 + t * 0.72;
          body += '<circle cx="' + (Math.cos(ang) * 92).toFixed(1) + '" cy="' + (Math.sin(ang) * 32 - 8).toFixed(1) + '" r="3.4" fill="#fff7c7"/>';
        }
      } else if (id === 'runeRing') body = '<g transform="rotate(' + ((t * 16) % 360).toFixed(1) + ')" opacity="0.72"><ellipse rx="108" ry="26" fill="none" stroke="' + col + '" stroke-width="2.2" stroke-dasharray="10 6"/></g>';
      else if (id === 'notes') body = '<g fill="' + col + '"><circle cx="-84" cy="' + (-14 + Math.sin(t * 2.1) * 8).toFixed(1) + '" r="4.5"/><circle cx="76" cy="' + (-28 + Math.cos(t * 1.9) * 8).toFixed(1) + '" r="4.5"/></g>';
    }
    if (!body && id) {
      if (slot === 'head') body = '<g transform="translate(0,' + (-16 + Math.sin(t * 2.2) * 2.5).toFixed(1) + ')"><ellipse rx="28" ry="8" fill="' + col + '" fill-opacity="0.32" stroke="' + col + '" stroke-width="2.4"/><polygon points="0,-24 8,-8 0,2 -8,-8" fill="' + col + '" stroke="#1a1d26" stroke-width="1.6"/></g>';
      else if (slot === 'face') body = '<rect x="-38" y="-10" width="76" height="20" rx="6" fill="' + col + '" fill-opacity="0.28" stroke="' + col + '" stroke-width="2.4"/>';
      else if (slot === 'neck') body = '<path d="M -32 -4 Q 0 14 32 -4" fill="none" stroke="' + col + '" stroke-width="7" stroke-linecap="round"/><circle cx="0" cy="10" r="6" fill="' + col + '" stroke="#1a1d26" stroke-width="1.4"/>';
      else if (slot === 'back') body = '<path d="M -52 -24 C -92 -48 -102 22 -52 38 Z" fill="' + col + '" fill-opacity="0.4" stroke="' + col + '" stroke-width="2"/><path d="M 52 -24 C 92 -48 102 22 52 38 Z" fill="' + col + '" fill-opacity="0.4" stroke="' + col + '" stroke-width="2"/>';
      else if (slot === 'hand') body = '<g transform="translate(0,' + (Math.sin(t * 2.3) * 3).toFixed(1) + ')"><circle r="16" fill="' + col + '" fill-opacity="0.28" stroke="' + col + '" stroke-width="2.2"/><polygon points="0,-16 10,0 0,16 -10,0" fill="' + col + '"/></g>';
      else if (slot === 'aura') body = '<g transform="rotate(' + ((t * 16) % 360).toFixed(1) + ')" opacity="0.78"><ellipse rx="104" ry="26" fill="none" stroke="' + col + '" stroke-width="2" stroke-dasharray="8 6"/><circle cx="104" cy="0" r="4" fill="' + col + '"/><circle cx="-104" cy="0" r="4" fill="#fff"/></g>';
    }
    return body ? '<g data-prop-slot="' + slot + '" data-prop-id="' + id + '" transform="translate(' + a.x + ',' + py.toFixed(1) + ') rotate(' + rot.toFixed(1) + ') scale(' + sc.toFixed(2) + ')">' + body + '</g>' : '';
  }
  var ambientCtx = null, ambientGain = null, ambientFilter = null, ambientOn = false;
  var activeReactions = [];
  var lastReactionLabel = '';
  var emotion = profile.personality.defaultEmotion || 'neutral';
  var gesture = 'none';
  var gestureStart = 0;
  var showRig = false;
  var pointer = { x: 0, y: 0 };
  var pose = Object.assign({}, EMOTIONS[emotion] || EMOTIONS.neutral);
  var blinkAt = 2400;
  var blinkStart = -1000;
  var speechPlan = null;
  var speechStart = 0;
  var lastTime = 0;

  var svg = document.getElementById('avatarSvg');
  var envSvg = document.getElementById('envSvg');
  var dropStage = document.getElementById('dropStage');
  var behaviorEl = document.getElementById('behaviorReadout');
  var nameEl = document.getElementById('avatarName');
  var metaEl = document.getElementById('stageMeta');

  var interpOv = (profile.visual && profile.visual.species && profile.visual.species.emotionInterpolation) || {};
  var interpDurationMs = interpOv.durationMs || 400;
  var interpEasing = interpOv.easing || 'easeInOutCubic';
  var interpStartPose = Object.assign({}, EMOTIONS[emotion] || EMOTIONS.neutral);
  var interpTargetPose = Object.assign({}, EMOTIONS[emotion] || EMOTIONS.neutral);
  var interpStartMs = 0;
  var interpActive = false;

  function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }

  function easeInterp(t, mode) {
    var x = clamp(t, 0, 1);
    if (mode === 'linear') return x;
    if (mode === 'bounce') {
      var n1 = 7.5625, d1 = 2.75;
      if (x < 1 / d1) return n1 * x * x;
      if (x < 2 / d1) { var k1 = x - 1.5 / d1; return n1 * k1 * k1 + 0.75; }
      if (x < 2.5 / d1) { var k2 = x - 2.25 / d1; return n1 * k2 * k2 + 0.9375; }
      var k3 = x - 2.625 / d1;
      return n1 * k3 * k3 + 0.984375;
    }
    if (mode === 'elastic') {
      if (x === 0 || x === 1) return x;
      return Math.pow(2, -10 * x) * Math.sin((x * 10 - 0.75) * (2 * Math.PI) / 3) + 1;
    }
    // easeInOutCubic (cubic bezier 0.65, 0, 0.35, 1 approx / exact smooth cubic)
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  }

  function setEmotionTarget(nextId, nowMs) {
    var t = nextId || 'neutral';
    emotion = t;
    interpStartPose = Object.assign({}, pose);
    interpTargetPose = Object.assign({}, EMOTIONS[t] || EMOTIONS.neutral);
    interpStartMs = nowMs;
    interpActive = true;
  }

  function charViseme(ch) {
    var c = ch.toLowerCase();
    if ('a'.indexOf(c) >= 0) return 'A';
    if ('e'.indexOf(c) >= 0) return 'E';
    if ('iy'.indexOf(c) >= 0) return 'I';
    if ('o'.indexOf(c) >= 0) return 'O';
    if ('uw'.indexOf(c) >= 0) return 'U';
    if ('fv'.indexOf(c) >= 0) return 'FV';
    if ('mbp'.indexOf(c) >= 0) return 'MBP';
    if (' .,!?;:-'.indexOf(c) >= 0) return 'rest';
    return 'E';
  }

  function formatVoiceText(text, vp) {
    var clean = String(text || '').trim();
    if (!clean) return '';
    if (vp.tone === 'gurgling' && vp.cadence === 'elongated') {
      return clean.split(/\s+/).map(function (w) {
        if (w.length >= 6) {
          var m = Math.floor(w.length / 2);
          return w.slice(0, m) + '... ' + w.slice(m);
        }
        return w;
      }).join(' ... ');
    }
    if (vp.cadence === 'clipped') {
      return clean.replace(/([,;:])\s+/g, '. ');
    }
    return clean;
  }

  function startSpeech(text) {
    var vp = activeVoice || SPECIES_VOICES[(profile.visual.species && profile.visual.species.id) || 'humanoid'] || SPECIES_VOICES.humanoid;
    var formatted = formatVoiceText(text, vp);
    var rate = Math.max(0.5, Math.min(2, vp.speed || profile.voice.rate || 1));
    var dur = 64 / rate;
    var events = [];
    var t = 0;
    for (var i = 0; i < formatted.length; i++) {
      var v = charViseme(formatted[i]);
      var d = '.,!?'.indexOf(formatted[i]) >= 0 ? dur * 2.8 * (vp.pauseScale || 1) : formatted[i] === ' ' ? dur * 0.7 : dur * 1.1;
      events.push({ viseme: v, start: t, end: t + d });
      t += d;
    }
    speechPlan = { events: events, total: t };
    speechStart = performance.now();
    if (formatted.indexOf('?') >= 0) emotion = 'curious';
    else if (formatted.indexOf('!') >= 0) emotion = 'happy';
    triggerGesture('nod');
    if (typeof window.speechSynthesis !== 'undefined') {
      try {
        window.speechSynthesis.cancel();
        var utt = new SpeechSynthesisUtterance(formatted);
        utt.pitch = Math.max(0, Math.min(2, vp.pitch != null ? vp.pitch : (profile.voice.pitch || 1)));
        utt.rate = rate;
        utt.volume = Math.max(0.2, Math.min(1, 0.92 * (1 - (vp.breathiness || 0) * 0.32)));
        window.speechSynthesis.speak(utt);
      } catch (e) {}
    }
  }

  function triggerGesture(id) {
    gesture = id;
    gestureStart = performance.now();
  }

  function evalRxCurve(p, curve) {
    var x = clamp(p, 0, 1);
    if (curve === 'flick') return x < 0.25 ? Math.sin((x / 0.25) * Math.PI * 0.5) : Math.pow(1 - (x - 0.25) / 0.75, 1.5);
    if (curve === 'doublePulse') return Math.abs(Math.sin(x * Math.PI * 2));
    if (curve === 'snap') return x < 0.18 ? x / 0.18 : Math.max(0, 1 - (x - 0.18) / 0.82);
    if (curve === 'sine') return Math.sin(x * Math.PI * 2);
    return Math.sin(x * Math.PI);
  }

  function dispatchInteraction(type) {
    var spId = (profile.visual && profile.visual.species && profile.visual.species.id) || 'humanoid';
    var dict = SPECIES_REACTIONS[spId] || SPECIES_REACTIONS.humanoid;
    var routing = (INTERACTION_ROUTING[spId] || INTERACTION_ROUTING.humanoid)[type] || [];
    var chosen = routing.map(function (id) {
      return dict.find(function (r) { return r.id === id; });
    }).filter(Boolean);
    if (chosen.length === 0 && dict.length > 0) chosen = [dict[0]];
    var now = performance.now();
    var offset = 0;
    chosen.forEach(function (rx) {
      activeReactions = activeReactions.filter(function (a) { return a.spec.id !== rx.id; });
      activeReactions.push({ spec: rx, start: now + offset });
      offset += Math.round(rx.durationMs * 0.42);
    });
    lastReactionLabel = chosen.map(function (c) { return c.label; }).join(' → ');
    if (chosen[0] && chosen[0].suggestedGesture && chosen[0].suggestedGesture !== 'none') {
      triggerGesture(chosen[0].suggestedGesture);
    }
  }

  function sampleInteractionOffsets(now) {
    var out = {
      headX: 0, headY: 0, headRot: 0, torsoY: 0, torsoRot: 0, torsoScaleX: 0, torsoScaleY: 0,
      hoverLift: 0, tailRot: 0, tailPuff: 0, throatSwell: 0, tongueFlick: 0, bubblePop: 0,
      sporeRelease: 0, blinkAdd: 0, colorCycle: 0, reactionGlow: 0, antennaBallSpin: 0
    };
    var keep = [];
    for (var i = 0; i < activeReactions.length; i++) {
      var item = activeReactions[i];
      var e = now - item.start;
      if (e < 0) { keep.push(item); continue; }
      var dur = Math.max(120, item.spec.durationMs || 700);
      if (e > dur) continue;
      var p = e / dur;
      var w = evalRxCurve(p, item.spec.curve);
      var off = item.spec.offsets || {};
      Object.keys(off).forEach(function (k) {
        if (k === 'antennaBallSpin') out.antennaBallSpin += off[k] * p;
        else if (k === 'blinkAdd' || k === 'throatSwell' || k === 'tongueFlick' || k === 'bubblePop' || k === 'sporeRelease' || k === 'colorCycle' || k === 'tailPuff' || k === 'reactionGlow') {
          out[k] = clamp((out[k] || 0) + Math.max(0, off[k] * w), 0, 1);
        } else if (typeof out[k] === 'number') {
          out[k] += off[k] * w;
        }
      });
      keep.push(item);
    }
    activeReactions = keep;
    return out;
  }

  function facePath(style, face, jaw) {
    var w = 48 * jaw;
    if (style === 'abstract') {
      return 'M ' + (-w) + ' -38 L ' + w + ' -44 L ' + (w * 0.92) + ' 24 L 0 58 L ' + (-w * 0.88) + ' 28 Z';
    }
    if (face === 'square') {
      return 'M ' + (-w) + ' -28 C ' + (-w) + ' -56 ' + w + ' -56 ' + w + ' -28 L ' + (w * 0.94) + ' 26 C ' + (w * 0.85) + ' 48 22 54 0 55 C -22 54 ' + (-w * 0.85) + ' 48 ' + (-w * 0.94) + ' 26 Z';
    }
    if (face === 'heart') {
      return 'M ' + (-w) + ' -24 C ' + (-w) + ' -58 ' + w + ' -58 ' + w + ' -24 C ' + w + ' 18 22 48 0 58 C -22 48 ' + (-w) + ' 18 ' + (-w) + ' -24 Z';
    }
    return 'M ' + (-w) + ' -22 C ' + (-w) + ' -58 ' + w + ' -58 ' + w + ' -22 C ' + w + ' 22 28 55 0 56 C -28 55 ' + (-w) + ' 22 ' + (-w) + ' -22 Z';
  }

  function renderPixel(p, b, mouthOpen, blink, gazeX, gazeY) {
    var rects = [];
    function px(x, y, w, h, c) {
      rects.push('<rect x="' + (x * 10 + 40) + '" y="' + (y * 10 + 40) + '" width="' + (w * 10) + '" height="' + (h * 10) + '" fill="' + c + '"/>');
    }
    var bob = Math.round(b.torsoY / 3);
    var hb = Math.round(b.headY / 3);
    // Hair back + body
    px(6, 22 + bob, 20, 10, p.primaryCloth);
    px(10, 22 + bob, 12, 3, p.secondaryCloth);
    px(13, 19 + bob, 6, 4, p.skinShadow);
    // Head
    px(8, 6 + hb, 16, 13, p.skin);
    px(7, 5 + hb, 18, 5, p.hair);
    px(7, 9 + hb, 3, 7, p.hair);
    px(22, 9 + hb, 3, 7, p.hair);
    px(9, 6 + hb, 6, 2, p.hairHighlight);
    // Eyes
    var gx = Math.round(gazeX);
    var gy = Math.round(gazeY * 0.5);
    if (blink > 0.5) {
      px(10, 12 + hb, 4, 1, '#1d1e24');
      px(18, 12 + hb, 4, 1, '#1d1e24');
    } else {
      px(10, 11 + hb, 4, 3, '#f7f8fa');
      px(18, 11 + hb, 4, 3, '#f7f8fa');
      px(11 + gx, 11 + hb + gy, 2, 3, p.eyes);
      px(19 + gx, 11 + hb + gy, 2, 3, p.eyes);
      px(11 + gx, 11 + hb + gy, 1, 1, '#ffffff');
      px(19 + gx, 11 + hb + gy, 1, 1, '#ffffff');
    }
    // Mouth
    if (mouthOpen > 0.25) {
      px(13, 15 + hb, 6, mouthOpen > 0.6 ? 3 : 2, '#692a30');
      px(14, 16 + hb, 4, 1, '#d97e82');
    } else {
      px(13, 16 + hb, 6, 1, '#8c4b4e');
    }
    // Accessories
    if (profile.visual.accessory === 'glasses') {
      px(9, 10 + hb, 6, 1, '#20242c'); px(17, 10 + hb, 6, 1, '#20242c');
      px(15, 11 + hb, 2, 1, '#20242c');
    }
    if (profile.visual.accessory === 'headphones') {
      px(6, 9 + hb, 2, 6, p.accent); px(24, 9 + hb, 2, 6, p.accent);
      px(8, 3 + hb, 16, 2, p.accent);
    }
    if (profile.visual.accessory === 'scarf') {
      px(9, 20 + bob, 14, 3, p.accent);
    }
    return '<g shape-rendering="crispEdges">' + rects.join('') + '</g>';
  }

  function renderFrame(now) {
    var dt = Math.min(80, Math.max(0, now - lastTime));
    lastTime = now;

    if (interpActive) {
      var rawP = clamp((now - interpStartMs) / Math.max(1, interpDurationMs), 0, 1);
      var easedP = easeInterp(rawP, interpEasing);
      Object.keys(interpTargetPose).forEach(function (key) {
        pose[key] = lerp(interpStartPose[key], interpTargetPose[key], easedP);
      });
      if (rawP >= 1) {
        pose = Object.assign({}, interpTargetPose);
        interpActive = false;
      }
    }

    if (now >= blinkAt) {
      blinkStart = now;
      blinkAt = now + (profile.movement.blinkIntervalMs || 3600) + Math.sin(now * 0.003) * 700;
    }
    var rxOff = sampleInteractionOffsets(now);
    var blinkE = now - blinkStart;
    var blink = clamp(((blinkE >= 0 && blinkE <= 165) ? Math.sin((blinkE / 165) * Math.PI) : 0) + rxOff.blinkAdd, 0, 1);
    svg.style.filter = rxOff.colorCycle > 0.04 ? 'hue-rotate(' + (rxOff.colorCycle * 260).toFixed(1) + 'deg) saturate(' + (1 + rxOff.colorCycle * 0.45).toFixed(2) + ')' : '';

    var phase = (now / 1000) * (profile.movement.idleSpeed || 1);
    var breath = Math.sin(phase * 1.5) * 4 * (profile.movement.breathDepth || 1);
    var sway = Math.sin(phase * 0.7) * 3.5 * (profile.movement.headSway || 0.8);

    var gRot = 0, gArmR = 0, gArmL = 0, gSh = 0, gHeadY = 0;
    var gestureActive = false;
    if (gesture !== 'none') {
      var ge = now - gestureStart;
      var gd = 1100;
      if (ge < gd) {
        gestureActive = true;
        var gp = Math.sin((ge / gd) * Math.PI);
        if (gesture === 'wave') { gArmR = -56 * gp - Math.sin(ge * 0.025) * 14 * gp; gRot = -5 * gp; }
        if (gesture === 'nod') { gHeadY = Math.sin((ge / gd) * Math.PI * 2) * 8; }
        if (gesture === 'tilt') { gRot = 11 * gp; }
        if (gesture === 'shrug') { gSh = -12 * gp; gArmL = 16 * gp; gArmR = -16 * gp; }
        if (gesture === 'droop') { gHeadY = 9 * gp; gSh = 8 * gp; gRot = -6 * gp; }
        if (gesture === 'bristle') { gSh = -8 * gp; gRot = Math.sin((ge / gd) * Math.PI * 4) * 6; }
        if (gesture === 'recoil') { gHeadY = -8 * gp; gSh = -11 * gp; }
      } else {
        gesture = 'none';
      }
    }

    var speaking = false;
    var viseme = 'rest';
    var open = pose.mouthOpenBase;
    if (speechPlan) {
      var se = now - speechStart;
      if (se <= speechPlan.total) {
        speaking = true;
        var ev = speechPlan.events.find(function (e) { return se >= e.start && se <= e.end; });
        viseme = ev ? ev.viseme : 'rest';
        open = (VISEMES[viseme] ? VISEMES[viseme].open : 0) * 0.92;
      } else {
        speechPlan = null;
      }
    }

    var p = profile.visual.palette;
    var prop = profile.visual.proportions;
    var vShape = VISEMES[viseme] || VISEMES.rest;
    var gDt = gazeState.lastMs ? clamp((now - gazeState.lastMs) / 1000, 0.001, 0.05) : 0.016;
    gazeState.lastMs = now;
    if (Math.hypot(pointer.x - gazeState.lastPx, pointer.y - gazeState.lastPy) > 0.015) gazeState.lastMoveMs = now;
    gazeState.lastPx = pointer.x; gazeState.lastPy = pointer.y;
    if (!GAZE_CONFIG.enabled) {
      gazeState.tx = 0; gazeState.ty = 0;
    } else if (GAZE_CONFIG.cursorTracking && (now - gazeState.lastMoveMs < 2400)) {
      var gStr = (GAZE_CONFIG.trackingStrength || 85) / 100;
      gazeState.tx = clamp(pointer.x * 0.95 * gStr, -1, 1);
      gazeState.ty = clamp(pointer.y * 0.72 * gStr, -1, 1);
    } else if (GAZE_CONFIG.saccadesEnabled && now >= gazeState.nextMs) {
      var nx = (Math.sin(now * 0.0137 + 1.3) * 0.65 + Math.cos(now * 0.0291) * 0.35) * GAZE_PRESET.saccadeSpanX;
      var ny = (Math.sin(now * 0.0173 + 2.1) * 0.6 + Math.cos(now * 0.031) * 0.4) * GAZE_PRESET.saccadeSpanY;
      if (GAZE_CONFIG.blinkOnSaccade && Math.hypot(nx - gazeState.x, ny - gazeState.y) > GAZE_PRESET.blinkJumpThreshold) {
        gazeState.blinkUntil = now + 130;
      }
      gazeState.tx = clamp(nx, -1, 1); gazeState.ty = clamp(ny, -1, 1);
      gazeState.nextMs = now + 1200 + (100 - (GAZE_CONFIG.saccadeRate || 58)) * 22;
    }
    var gEyeA = 1 - Math.exp(-gDt * (GAZE_PRESET.eyeSpeed || 18));
    var gHeadA = 1 - Math.exp(-gDt * (GAZE_PRESET.headSpeed || 5));
    gazeState.x += (gazeState.tx - gazeState.x) * gEyeA;
    gazeState.y += (gazeState.ty - gazeState.y) * gEyeA;
    var gFollow = (GAZE_CONFIG.headFollow || 68) / 100;
    gazeState.hx += (gazeState.x * gFollow - gazeState.hx) * gHeadA;
    gazeState.hy += (gazeState.y * gFollow - gazeState.hy) * gHeadA;
    if (GAZE_CONFIG.blinkOnSaccade && now < gazeState.blinkUntil) blink = Math.max(blink, 0.92);
    var headRot = pose.headTilt + (MOOD_BASELINE ? MOOD_BASELINE.headTiltBias : 0) + gRot + gazeState.hx * 5.2 + Math.sin(phase * 0.5) * 1.8 + rxOff.headRot;
    var spTail = 0, spEar = 0, spSq = 0;
    if (SPRING_CFG && SPRING_CFG.enabled && SPRING_CFG.strength > 0) {
      var spDt = spState.lastMs ? clamp((now - spState.lastMs) / 1000, 0.001, 0.05) : 0.016;
      var spVRot = (headRot - spState.lastRot) / spDt;
      spState.lastRot = headRot; spState.lastMs = now;
      var sk = SPRING_CFG.stiffness || 1, sc = SPRING_CFG.damping || 1, ss = SPRING_CFG.strength / 100;
      var tp = SPRING_PROFILE.channels.tail, ep = SPRING_PROFILE.channels.earL, qp = SPRING_PROFILE.channels.squash;
      spState.tailV += (-tp.stiffness * sk * spState.tail - tp.damping * sc * spState.tailV - spVRot * tp.inertia * 0.7) * spDt;
      spState.tail = clamp(spState.tail + spState.tailV * spDt, -tp.maxValue, tp.maxValue);
      spState.earV += (-ep.stiffness * sk * spState.ear - ep.damping * sc * spState.earV - spVRot * ep.inertia * 0.6) * spDt;
      spState.ear = clamp(spState.ear + spState.earV * spDt, -ep.maxValue, ep.maxValue);
      spState.sqV += (-qp.stiffness * sk * spState.sq - qp.damping * sc * spState.sqV) * spDt;
      spState.sq = clamp(spState.sq + spState.sqV * spDt, -qp.maxValue, qp.maxValue);
      spTail = spState.tail * ss; spEar = spState.ear * ss; spSq = spState.sq * ss;
    }
    var torsoY = breath * 0.55 + rxOff.torsoY;
    var headY = -60 - (prop.neckLength - 1) * 16 + pose.headLift + gHeadY + rxOff.headY;
    var shW = 64 * prop.shoulderWidth;
    var eSp = 22 * prop.eyeSpacing;
    var eSz = prop.eyeSize;
    var eyeH = Math.max(0.1, eSz * pose.eyeOpen * (1 - blink * 0.94));
    var strokeW = profile.visual.style === 'anime' ? 2.4 : profile.visual.style === 'abstract' ? 0 : 1.5;
    var strokeCol = profile.visual.style === 'anime' ? '#231f27' : 'rgba(20,22,28,0.45)';

    nameEl.textContent = profile.name + ' · ' + profile.visual.style;
    metaEl.textContent = profile.role + ' · ' + ENVIRONMENT.habitat_dna;
    behaviorEl.textContent = activeReactions.length > 0 ? 'Reaction (' + lastReactionLabel + ')' : speaking ? 'Speaking (' + viseme + ')' : gestureActive ? 'Gesture (' + gesture + ')' : blink > 0.2 ? 'Blink' : 'Idle Breath';

    if (envSvg && ENV_PALETTE) {
      var et = now / 1000;
      var epHtml = '<rect x="0" y="324" width="400" height="80" fill="' + ENV_PALETTE.horizonColor + '" opacity="0.55"/>' +
        '<line x1="0" y1="324" x2="400" y2="324" stroke="' + ENV_PALETTE.glowColor + '" stroke-width="1" opacity="0.32"/>';
      for (var pi = 0; pi < ENV_PARTICLES.length; pi++) {
        var pt = ENV_PARTICLES[pi];
        var ptx = pt.baseX + Math.sin(et * pt.speed + pt.phase) * pt.driftX;
        var pty = ENV_PALETTE.particleType === 'EMB'
          ? (pt.baseY - ((et * 26 * pt.speed + pt.phase * 35) % 360) + 360) % 360 + 10
          : ENV_PALETTE.particleType === 'RND' || ENV_PALETTE.particleType === 'ASH'
            ? (pt.baseY + et * (ENV_PALETTE.particleType === 'RND' ? 110 : 22) * pt.speed) % 390
            : pt.baseY + Math.cos(et * pt.speed * 0.8 + pt.phase) * pt.driftY;
        epHtml += '<circle cx="' + ptx.toFixed(1) + '" cy="' + pty.toFixed(1) + '" r="' + pt.radius.toFixed(1) + '" fill="' + (ENV_PALETTE.particleType === 'EMB' ? '#ffbe6b' : ENV_PALETTE.glowColor) + '" opacity="' + pt.alpha.toFixed(2) + '"/>';
      }
      envSvg.innerHTML = epHtml;
    }

    var fxDefs = '';
    if (ENV_LIGHTING && ENV_LIGHTING_FX && ENV_LIGHTING_FX.enabled && ENV_LIGHTING_FX.intensity > 0) {
      var fxScale = ENV_LIGHTING_FX.intensity / 100;
      var fxFlk = ENV_LIGHTING.isFixedTime ? 1 : (ENV_LIGHTING.cycleCode === 'FLK' ? Math.max(0.58, 1 + Math.sin(now * 0.019) * 0.14) : 1);
      var fxPls = ENV_LIGHTING.isFixedTime ? 1 : (ENV_LIGHTING.cycleCode === 'PLP' ? 0.88 + Math.sin(now * 0.0018) * 0.18 : 1);
      var fxRimAlpha = ENV_LIGHTING_FX.rimLight ? clamp(ENV_LIGHTING.rimStrength * fxScale * fxFlk * fxPls, 0, 1) : 0;
      var fxDx = (ENV_LIGHTING.baseOffsetX + pointer.x * 1.4).toFixed(2);
      var fxDy = (ENV_LIGHTING.baseOffsetY + pointer.y * 1.1).toFixed(2);
      fxDefs = '<defs><filter id="habitat-avatar-fx" x="-6%" y="-6%" width="112%" height="112%" color-interpolation-filters="sRGB">' +
        '<feOffset in="SourceAlpha" dx="' + fxDx + '" dy="' + fxDy + '" result="sa"/>' +
        '<feComposite in="SourceAlpha" in2="sa" operator="out" result="rb"/>' +
        '<feGaussianBlur in="rb" stdDeviation="0.9" result="rs"/>' +
        '<feFlood flood-color="' + ENV_LIGHTING.rimColor + '" flood-opacity="' + fxRimAlpha.toFixed(2) + '" result="rf"/>' +
        '<feComposite in="rf" in2="rs" operator="in" result="rt"/>' +
        '<feComposite in="rt" in2="SourceAlpha" operator="in" result="ri"/>' +
        '<feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="ri"/></feMerge>' +
        '</filter></defs>';
    }

    var sp = profile.visual.species;
    if (sp && sp.bodyPlan !== 'humanoid') {
      var sRig = sp.rig || { rootY: 298, torsoW: 1, torsoH: 1, headY: -54, headW: 1.1, headH: 0.95, eyeY: -12, eyeSpacing: 1.1, mouthY: 18, earScale: 1, tailScale: 1, snoutLength: 1, hoverAmp: 0, hoverSpeed: 1, limbSpread: 1, limbScale: 1, squashAmt: 0.04 };
      var hover = sRig.hoverAmp > 0 ? Math.sin(phase * 1.4 * sRig.hoverSpeed) * sRig.hoverAmp : 0;
      var sq = Math.sin(phase * 1.55) * sRig.squashAmt;
      var hw = 58 * sRig.headW;
      var hh = 52 * sRig.headH;
      var tw = 68 * sRig.torsoW;
      var th = 74 * sRig.torsoH;
      var cTorso = sp.silhouette === 'triangle'
        ? 'M 0 ' + (-th) + ' L ' + (tw * 1.12) + ' ' + (th * 0.62) + ' L ' + (-tw * 1.12) + ' ' + (th * 0.62) + ' Z'
        : sp.silhouette === 'diamond' || sp.silhouette === 'crystal'
          ? 'M 0 ' + (-th * 1.05) + ' L ' + (tw * 0.96) + ' 0 L 0 ' + (th * 0.95) + ' L ' + (-tw * 0.96) + ' 0 Z'
          : 'M ' + (-tw) + ' 0 A ' + tw + ' ' + (th * 0.8) + ' 0 1 0 ' + tw + ' 0 A ' + tw + ' ' + (th * 0.8) + ' 0 1 0 ' + (-tw) + ' 0 Z';
      var cHead = sp.silhouette === 'triangle'
        ? 'M 0 ' + (-hh * 1.38) + ' L ' + (hw * 1.14) + ' ' + (hh * 0.96) + ' L ' + (-hw * 1.14) + ' ' + (hh * 0.96) + ' Z'
        : sp.silhouette === 'diamond' || sp.silhouette === 'crystal'
          ? 'M 0 ' + (-hh * 1.24) + ' L ' + (hw * 1.08) + ' 0 L 0 ' + (hh * 1.14) + ' L ' + (-hw * 1.08) + ' 0 Z'
          : 'M ' + (-hw) + ' 0 A ' + hw + ' ' + hh + ' 0 1 0 ' + hw + ' 0 A ' + hw + ' ' + hh + ' 0 1 0 ' + (-hw) + ' 0 Z';
      var spEyes = sp.eyeLayout === 'cyclops'
        ? [{ x: 0, y: sRig.eyeY, r: 21 * prop.eyeSize }]
        : sp.eyeLayout === 'triad'
          ? [
              { x: -24 * sRig.eyeSpacing, y: sRig.eyeY + 8, r: 11 * prop.eyeSize },
              { x: 24 * sRig.eyeSpacing, y: sRig.eyeY + 8, r: 11 * prop.eyeSize },
              { x: 0, y: sRig.eyeY - 20, r: 13 * prop.eyeSize }
            ]
          : [
              { x: -26 * sRig.eyeSpacing * prop.eyeSpacing, y: sp.eyeLayout === 'turret' ? sRig.eyeY - 10 : sRig.eyeY, r: 13 * prop.eyeSize },
              { x: 26 * sRig.eyeSpacing * prop.eyeSpacing, y: sp.eyeLayout === 'turret' ? sRig.eyeY - 10 : sRig.eyeY, r: 13 * prop.eyeSize }
            ];
      var cEyesSvg = spEyes.map(function (ey) {
        return '<g transform="translate(' + ey.x + ',' + ey.y + ')">' +
          (sp.eyeLayout === 'turret' ? '<circle r="' + (ey.r + 7) + '" fill="' + p.skin + '" stroke="' + strokeCol + '" stroke-width="' + strokeW + '"/>' : '') +
          '<g transform="scale(1,' + Math.max(0.08, 1 - blink * 0.94) + ')">' +
          '<circle r="' + ey.r + '" fill="#f6f8fb" stroke="' + strokeCol + '" stroke-width="1.5"/>' +
          '<circle cx="' + (gazeState.x * 3.8) + '" cy="' + (gazeState.y * 2.2) + '" r="' + (ey.r * 0.58) + '" fill="' + p.eyes + '"/>' +
          '<circle cx="' + (gazeState.x * 3.8) + '" cy="' + (gazeState.y * 2.2) + '" r="' + (ey.r * 0.3) + '" fill="#14161d"/>' +
          '<circle cx="' + (gazeState.x * 3.8 - ey.r * 0.25) + '" cy="' + (gazeState.y * 2.2 - ey.r * 0.25) + '" r="' + (ey.r * 0.18) + '" fill="#ffffff"/>' +
          '</g></g>';
      }).join('');
      var cMouthY = sRig.mouthY;
      var cMW = (sp.mouthStyle === 'wideAmphibian' ? 32 : 18) * prop.mouthWidth;
      var cMH = open * 18;
      var cCad = activeVoice ? activeVoice.cadence : 'deliberate';
      var cTone = activeVoice ? activeVoice.tone : 'neutral';
      var cMouthSvg = cMH > 2.4
        ? (cCad === 'clipped'
            ? '<rect x="' + (-cMW * 0.65) + '" y="' + (cMouthY - cMH * 0.42) + '" width="' + (cMW * 1.3) + '" height="' + (cMH * 0.84) + '" rx="3" fill="#4f1f28" stroke="' + p.accent + '" stroke-width="1.5"/>'
            : cCad === 'deliberate' && cTone === 'harmonic'
              ? '<polygon points="0,' + (cMouthY - cMH * 0.58) + ' ' + (cMW * 0.72) + ',' + cMouthY + ' 0,' + (cMouthY + cMH * 0.58) + ' ' + (-cMW * 0.72) + ',' + cMouthY + '" fill="' + p.hair + '" stroke="' + p.accent + '" stroke-width="1.6"/>'
              : '<ellipse cx="0" cy="' + cMouthY + '" rx="' + (cMW * (cCad === 'rhythmic' ? 0.82 : 0.7)) + '" ry="' + (cMH * (cCad === 'elongated' ? 0.72 : 0.55)) + '" fill="#4f1f28"/>')
        : '<path d="M ' + (-cMW) + ' ' + cMouthY + ' Q 0 ' + (cMouthY + clamp(pose.smile + (MOOD_BASELINE ? MOOD_BASELINE.smileBias : 0), -1, 1) * 14) + ' ' + cMW + ' ' + cMouthY + '" fill="none" stroke="' + (sp.mouthStyle === 'glowSlit' ? p.accent : '#2a1a20') + '" stroke-width="3.2" stroke-linecap="round"/>';
      var cEarsSvg = '';
      if (sp.earType === 'round') {
        cEarsSvg = '<circle cx="' + (-hw * 0.66) + '" cy="' + (-hh * 0.78) + '" r="' + (19 * sRig.earScale) + '" fill="' + p.skin + '" stroke="' + strokeCol + '" stroke-width="' + strokeW + '"/>' +
          '<circle cx="' + (hw * 0.66) + '" cy="' + (-hh * 0.78) + '" r="' + (19 * sRig.earScale) + '" fill="' + p.skin + '" stroke="' + strokeCol + '" stroke-width="' + strokeW + '"/>';
      } else if (sp.earType === 'antennae') {
        cEarsSvg = '<path d="M ' + (-hw * 0.4) + ' ' + (-hh * 0.78) + ' Q ' + (-hw * 0.55) + ' ' + (-hh * 1.25) + ' ' + (-hw * 0.65) + ' ' + (-hh * 1.45) + '" fill="none" stroke="' + p.hair + '" stroke-width="3"/>' +
          '<circle cx="' + (-hw * 0.65) + '" cy="' + (-hh * 1.45) + '" r="7" fill="' + p.accent + '"/>' +
          '<path d="M ' + (hw * 0.4) + ' ' + (-hh * 0.78) + ' Q ' + (hw * 0.55) + ' ' + (-hh * 1.25) + ' ' + (hw * 0.65) + ' ' + (-hh * 1.45) + '" fill="none" stroke="' + p.hair + '" stroke-width="3"/>' +
          '<circle cx="' + (hw * 0.65) + '" cy="' + (-hh * 1.45) + '" r="7" fill="' + p.accent + '"/>';
      }
      var cMaskSvg = sp.faceMask ? '<path d="M ' + (-hw * 0.96) + ' ' + sRig.eyeY + ' Q ' + (-hw * 0.45) + ' ' + (sRig.eyeY - 22) + ' 0 ' + (sRig.eyeY - 8) + ' Q ' + (hw * 0.45) + ' ' + (sRig.eyeY - 22) + ' ' + (hw * 0.96) + ' ' + sRig.eyeY + ' Q ' + (hw * 0.65) + ' ' + (sRig.eyeY + 22) + ' 0 ' + (sRig.eyeY + 8) + ' Q ' + (-hw * 0.65) + ' ' + (sRig.eyeY + 22) + ' ' + (-hw * 0.96) + ' ' + sRig.eyeY + ' Z" fill="' + p.hair + '" opacity="0.88"/>' : '';
      var cTailScale = sRig.tailScale * (1 + rxOff.tailPuff * 0.42);
      var cTailSvg = sp.tailType !== 'none'
        ? '<g transform="translate(' + (tw * 0.6) + ',' + (th * 0.35) + ') rotate(' + (Math.sin(phase * 2.4) * 10 + rxOff.tailRot + spTail) + ')">' +
          (rxOff.tailPuff > 0.08 ? '<ellipse cx="' + (52 * cTailScale) + '" cy="' + (-26 * cTailScale) + '" rx="' + (52 * cTailScale) + '" ry="' + (34 * cTailScale) + '" fill="' + p.skin + '" opacity="' + (rxOff.tailPuff * 0.4) + '"/>' : '') +
          '<path d="M 0 0 C ' + (42 * cTailScale) + ' ' + (-12 * cTailScale) + ' ' + (80 * cTailScale) + ' ' + (-38 * cTailScale) + ' ' + (96 * cTailScale) + ' ' + (-86 * cTailScale) + ' C ' + (108 * cTailScale) + ' ' + (-58 * cTailScale) + ' ' + (96 * cTailScale) + ' ' + (-12 * cTailScale) + ' ' + (62 * cTailScale) + ' ' + (18 * cTailScale) + ' Z" fill="' + p.skin + '" stroke="' + strokeCol + '" stroke-width="' + strokeW + '"/></g>'
        : '';
      var idleTick = (Math.sin(phase * 0.9) > 0.92);
      var throatSwell = clamp((sp.snoutType === 'wideFrog' ? Math.max(0, Math.sin(phase * 2.1)) * 0.55 : 0) + rxOff.throatSwell, 0, 1.2);
      var tongueOut = clamp((sp.mouthStyle === 'wideAmphibian' && Math.sin(phase * 0.65) > 0.94 ? (Math.sin(phase * 0.65) - 0.94) / 0.06 : 0) + rxOff.tongueFlick, 0, 1.2);
      var antSpin = (now / 1000) * 140 + rxOff.antennaBallSpin;
      var cTongueSvg = tongueOut > 0.05
        ? '<path d="M 0 ' + (cMouthY + 2) + ' Q ' + (14 * tongueOut) + ' ' + (cMouthY + 14 * tongueOut) + ' ' + (42 * tongueOut) + ' ' + (cMouthY + 22 * tongueOut) + '" fill="none" stroke="#e96d86" stroke-width="5" stroke-linecap="round"/>'
        : '';
      var cThroatSvg = throatSwell > 0.05
        ? '<ellipse cx="0" cy="' + (cMouthY + 18) + '" rx="' + (22 + throatSwell * 16) + '" ry="' + (8 + throatSwell * 12) + '" fill="' + p.accent + '" opacity="' + clamp(0.2 + throatSwell * 0.42, 0, 0.78) + '"/>'
        : '';
      var cBubbleSvg = (sp.silhouette === 'blob' && (idleTick || rxOff.bubblePop > 0.08))
        ? '<circle cx="' + (tw * 0.45) + '" cy="' + (-th * 0.55 - rxOff.bubblePop * 26) + '" r="' + (8 + rxOff.bubblePop * 7) + '" fill="' + p.accent + '" fill-opacity="0.34" stroke="#fff" stroke-width="1.4"/>'
        : '';
      var cSporeSvg = rxOff.sporeRelease > 0.08
        ? '<g opacity="' + rxOff.sporeRelease + '"><circle cx="-38" cy="' + (-th - rxOff.sporeRelease * 36) + '" r="5" fill="' + p.accent + '"/><circle cx="16" cy="' + (-th - 18 - rxOff.sporeRelease * 42) + '" r="4" fill="#fff"/><circle cx="44" cy="' + (-th + 6 - rxOff.sporeRelease * 30) + '" r="5" fill="' + p.accent + '"/></g>'
        : '';
      var cPulseSvg = rxOff.reactionGlow > 0.06
        ? '<circle cx="0" cy="' + (sRig.headY * 0.45) + '" r="' + (76 + rxOff.reactionGlow * 74) + '" fill="none" stroke="' + p.accent + '" stroke-width="3" opacity="' + (rxOff.reactionGlow * 0.75) + '"/>'
        : '';
      var cOrbitSvg = (sp.silhouette === 'orb' || sp.earType === 'antennae')
        ? '<g transform="rotate(' + (antSpin % 360) + ')" opacity="0.45"><ellipse rx="' + (tw * 1.38) + '" ry="' + (th * 0.28) + '" fill="none" stroke="' + p.accent + '" stroke-width="2" stroke-dasharray="8 6"/></g>'
        : '';
      svg.innerHTML = fxDefs +
        '<g transform="translate(200,' + sRig.rootY + ')">' +
          cPulseSvg +
          '<g transform="translate(' + (sway * 0.35 + rxOff.headX) + ',' + (torsoY + hover + rxOff.hoverLift) + ') rotate(' + rxOff.torsoRot + ') scale(' + (1 - (sq + spSq) * 0.65 + rxOff.torsoScaleX) + ',' + (1 + sq + spSq + rxOff.torsoScaleY) + ')">' +
            renderPropSvg('aura', now, p, 0, 0) +
            renderPropSvg('back', now, p, spTail * 0.25, 0) +
            cOrbitSvg +
            cTailSvg +
            '<path d="' + cTorso + '" fill="' + p.primaryCloth + '" stroke="' + strokeCol + '" stroke-width="' + strokeW + '"/>' +
            (sp.bellyPatch ? '<ellipse cx="0" cy="' + (th * 0.22) + '" rx="' + (tw * 0.56) + '" ry="' + (th * 0.56) + '" fill="' + p.accent + '" opacity="0.72"/>' : '') +
            renderPropSvg('neck', now, p, 0, 0) +
            renderPropSvg('hand', now, p, spTail * 0.55, 0) +
            cBubbleSvg + cSporeSvg +
            '<g transform="translate(' + (sway * 0.5) + ',' + (sRig.headY + gHeadY + rxOff.headY) + ') rotate(' + (headRot + spEar * 0.14) + ') scale(' + prop.headScale + ')">' +
              cEarsSvg +
              '<path d="' + cHead + '" fill="' + p.skin + '" stroke="' + strokeCol + '" stroke-width="' + strokeW + '"/>' +
              cMaskSvg +
              (sp.snoutType === 'muzzle' ? '<ellipse cx="0" cy="' + (cMouthY - 6) + '" rx="26" ry="18" fill="' + p.hairHighlight + '"/><ellipse cx="0" cy="' + (cMouthY - 14 + (Math.sin(phase * 3.8) * 1.6)) + '" rx="10" ry="6.5" fill="' + p.hair + '"/>' : '') +
              cThroatSvg + cEyesSvg + cMouthSvg + cTongueSvg +
              renderPropSvg('face', now, p, 0, 0) +
              renderPropSvg('head', now, p, spEar * 0.35, -spSq * 16) +
            '</g>' +
          '</g>' +
        '</g>';
      requestAnimationFrame(renderFrame);
      return;
    }

    if (profile.visual.style === 'pixel') {
      svg.innerHTML = fxDefs + renderPixel(p, { torsoY: torsoY, headY: headY }, open, blink, gazeState.x, gazeState.y);
      requestAnimationFrame(renderFrame);
      return;
    }

    var fPath = facePath(profile.visual.style, profile.visual.faceStructure, prop.jawWidth);
    var mW = 19 * prop.mouthWidth * (speaking ? vShape.width : 1);
    var mH = open * 16;
    var smileCurve = clamp(pose.smile + (MOOD_BASELINE ? MOOD_BASELINE.smileBias : 0), -1, 1) * 11;
    var mouthSvg = mH > 2.2
      ? '<ellipse cx="0" cy="' + (26 + mH * 0.1) + '" rx="' + (mW * 0.72) + '" ry="' + (mH * 0.62) + '" fill="#5c232b" stroke="' + strokeCol + '" stroke-width="1.2"/>' +
        '<ellipse cx="0" cy="' + (26 + mH * 0.42) + '" rx="' + (mW * 0.45) + '" ry="' + (mH * 0.26) + '" fill="#d4727d"/>'
      : '<path d="M ' + (-mW) + ' 26 Q 0 ' + (26 + smileCurve) + ' ' + mW + ' 26" fill="none" stroke="#6d3a3f" stroke-width="2.6" stroke-linecap="round"/>';

    var eyeSvg = function (dir) {
      var ex = dir * eSp;
      var irisR = profile.visual.style === 'anime' ? 11.5 : 8.2;
      if (profile.visual.style === 'abstract') {
        return '<g transform="translate(' + ex + ',-8) scale(' + eSz + ',' + eyeH + ')">' +
          '<circle r="10" fill="#171b24"/><circle cx="' + (gazeState.x * 2.8) + '" cy="' + (gazeState.y * 2.1) + '" r="4.5" fill="' + p.eyes + '"/></g>';
      }
      return '<g transform="translate(' + ex + ',-8) scale(' + eSz + ',' + eyeH + ')">' +
        '<ellipse rx="14" ry="12" fill="#f7f8fa" stroke="' + strokeCol + '" stroke-width="' + (strokeW * 0.7) + '"/>' +
        '<circle cx="' + (gazeState.x * 3.6) + '" cy="' + (gazeState.y * 2.2) + '" r="' + irisR + '" fill="' + p.eyes + '"/>' +
        '<circle cx="' + (gazeState.x * 3.6) + '" cy="' + (gazeState.y * 2.2) + '" r="' + (irisR * 0.46) + '" fill="#15171d"/>' +
        '<circle cx="' + (gazeState.x * 3.6 - 3.5) + '" cy="' + (gazeState.y * 2.2 - 4) + '" r="3" fill="#ffffff" opacity="0.92"/>' +
        '</g>';
    };

    var browSvg = function (dir) {
      var rot = dir < 0 ? pose.browLRot : pose.browRRot;
      var by = -26 + prop.browHeight + pose.browY;
      return '<line x1="-12" y1="0" x2="12" y2="0" stroke="' + p.hair + '" stroke-width="3.6" stroke-linecap="round" transform="translate(' + (dir * eSp) + ',' + by + ') rotate(' + rot + ')"/>';
    };

    var accSvg = '';
    if (profile.visual.accessory === 'glasses') {
      accSvg = '<g fill="rgba(220,235,255,0.08)" stroke="#232833" stroke-width="2.6">' +
        '<rect x="' + (-eSp - 18) + '" y="-21" width="36" height="25" rx="7"/>' +
        '<rect x="' + (eSp - 18) + '" y="-21" width="36" height="25" rx="7"/>' +
        '<line x1="' + (-eSp + 18) + '" y1="-9" x2="' + (eSp - 18) + '" y2="-9"/></g>';
    } else if (profile.visual.accessory === 'headphones') {
      accSvg = '<path d="M -54 -6 A 56 58 0 0 1 54 -6" fill="none" stroke="' + p.accent + '" stroke-width="6"/>' +
        '<rect x="-64" y="-12" width="14" height="32" rx="6" fill="' + p.accent + '"/>' +
        '<rect x="50" y="-12" width="14" height="32" rx="6" fill="' + p.accent + '"/>';
    }

    var rigSvg = showRig
      ? '<g fill="none" stroke="#4c8bf5" stroke-width="1.6" stroke-dasharray="4 3" opacity="0.9">' +
        '<line x1="200" y1="318" x2="200" y2="' + (244 + torsoY) + '"/>' +
        '<line x1="200" y1="' + (244 + torsoY) + '" x2="' + (200 + sway) + '" y2="' + (216 + torsoY + headY) + '"/>' +
        '<line x1="200" y1="' + (244 + torsoY) + '" x2="' + (200 - shW) + '" y2="' + (272 + torsoY + gSh) + '"/>' +
        '<line x1="200" y1="' + (244 + torsoY) + '" x2="' + (200 + shW) + '" y2="' + (272 + torsoY + gSh) + '"/>' +
        '<circle cx="200" cy="318" r="4" fill="#4c8bf5"/>' +
        '<circle cx="' + (200 + sway) + '" cy="' + (216 + torsoY + headY) + '" r="4" fill="#4c8bf5"/>' +
        '<circle cx="' + (200 - shW) + '" cy="' + (272 + torsoY + gSh) + '" r="4" fill="#4c8bf5"/>' +
        '<circle cx="' + (200 + shW) + '" cy="' + (272 + torsoY + gSh) + '" r="4" fill="#4c8bf5"/></g>'
      : '';

    svg.innerHTML = fxDefs +
      '<g transform="translate(200,318)">' +
        '<g transform="translate(' + (sway * 0.35) + ',' + torsoY + ')">' +
          renderPropSvg('aura', now, p, 0, 0) +
          renderPropSvg('back', now, p, spTail * 0.25, 0) +
          '<g transform="translate(' + (-shW) + ',' + (-44 + gSh) + ') rotate(' + gArmL + ')">' +
            '<rect x="-18" y="-10" width="32" height="106" rx="16" fill="' + p.secondaryCloth + '" stroke="' + strokeCol + '" stroke-width="' + strokeW + '"/>' +
          '</g>' +
          '<g transform="translate(' + shW + ',' + (-44 + gSh) + ') rotate(' + gArmR + ')">' +
            '<rect x="-14" y="-10" width="32" height="106" rx="16" fill="' + p.secondaryCloth + '" stroke="' + strokeCol + '" stroke-width="' + strokeW + '"/>' +
          '</g>' +
          '<path d="M ' + (-shW - 10) + ' -28 C ' + (-shW) + ' -64 ' + shW + ' -64 ' + (shW + 10) + ' -28 L ' + (shW + 20) + ' 88 L ' + (-shW - 20) + ' 88 Z" fill="' + p.primaryCloth + '" stroke="' + strokeCol + '" stroke-width="' + strokeW + '"/>' +
          (profile.visual.accessory === 'scarf' ? '<path d="M -42 -58 Q 0 -30 42 -58 L 36 -30 Q 0 -10 -36 -30 Z" fill="' + p.accent + '"/>' : '') +
          renderPropSvg('neck', now, p, 0, 0) +
          renderPropSvg('hand', now, p, spTail * 0.55, 0) +
          '<g transform="translate(0,-74)">' +
            '<rect x="-17" y="-22" width="34" height="44" rx="10" fill="' + p.skinShadow + '"/>' +
            '<g transform="translate(' + (sway * 0.5) + ',' + headY + ') rotate(' + headRot + ') scale(' + prop.headScale + ')">' +
              '<path d="M -56 -16 C -64 -76 64 -76 56 -16 L 62 36 C 32 54 -32 54 -62 36 Z" fill="' + p.hair + '"/>' +
              '<path d="' + fPath + '" fill="' + p.skin + '" stroke="' + strokeCol + '" stroke-width="' + strokeW + '"/>' +
              '<path d="M -4 2 L 0 13 L 4 11" fill="none" stroke="' + p.skinShadow + '" stroke-width="2" stroke-linecap="round"/>' +
              '<ellipse cx="-28" cy="14" rx="9" ry="5" fill="#d97272" opacity="' + (pose.cheekTint * 0.45) + '"/>' +
              '<ellipse cx="28" cy="14" rx="9" ry="5" fill="#d97272" opacity="' + (pose.cheekTint * 0.45) + '"/>' +
              eyeSvg(-1) + eyeSvg(1) + browSvg(-1) + browSvg(1) + mouthSvg +
              '<path d="M -52 -18 C -46 -68 46 -68 52 -18 C 34 -42 12 -32 0 -46 C -14 -30 -36 -40 -52 -18 Z" fill="' + p.hair + '"/>' +
              '<path d="M -26 -46 Q 0 -58 26 -46" fill="none" stroke="' + p.hairHighlight + '" stroke-width="5" stroke-linecap="round" opacity="0.55"/>' +
              accSvg +
              renderPropSvg('face', now, p, 0, 0) +
              renderPropSvg('head', now, p, spEar * 0.35, -spSq * 16) +
            '</g>' +
          '</g>' +
        '</g>' +
      '</g>' + rigSvg;

    requestAnimationFrame(renderFrame);
  }

  function toggleAmbientAudio() {
    var btn = document.getElementById('audioBtn');
    if (ambientOn) {
      ambientOn = false;
      if (ambientGain && ambientCtx) ambientGain.gain.setTargetAtTime(0.0001, ambientCtx.currentTime, 0.14);
      if (btn) btn.classList.remove('active');
      return;
    }
    var Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    if (!ambientCtx) {
      ambientCtx = new Ctx();
      ambientGain = ambientCtx.createGain();
      ambientGain.gain.value = 0.0001;
      ambientGain.connect(ambientCtx.destination);
      ambientFilter = ambientCtx.createBiquadFilter();
      ambientFilter.type = ENV_AUDIO_RECIPE.filterType;
      ambientFilter.frequency.value = ENV_AUDIO_RECIPE.filterFreqHz;
      ambientFilter.Q.value = ENV_AUDIO_RECIPE.filterQ;
      ambientFilter.connect(ambientGain);
      if (ENV_AUDIO_RECIPE.noiseKind !== 'none' && ENV_AUDIO_RECIPE.noiseGain > 0) {
        var len = ambientCtx.sampleRate * 2;
        var buf = ambientCtx.createBuffer(1, len, ambientCtx.sampleRate);
        var d = buf.getChannelData(0);
        var last = 0;
        for (var i = 0; i < len; i++) {
          var w = Math.random() * 2 - 1;
          if (ENV_AUDIO_RECIPE.noiseKind === 'brown') { last = (last + 0.02 * w) / 1.02; d[i] = clamp(last * 3, -1, 1); }
          else d[i] = w * 0.45;
        }
        var ns = ambientCtx.createBufferSource(); ns.buffer = buf; ns.loop = true;
        var ng = ambientCtx.createGain(); ng.gain.value = ENV_AUDIO_RECIPE.noiseGain;
        ns.connect(ng); ng.connect(ambientFilter); ns.start();
      }
      if (ENV_AUDIO_RECIPE.droneGain > 0) {
        var o1 = ambientCtx.createOscillator(); o1.type = ENV_AUDIO_RECIPE.droneWave; o1.frequency.value = ENV_AUDIO_RECIPE.droneFreqHz;
        var o2 = ambientCtx.createOscillator(); o2.type = 'sine'; o2.frequency.value = ENV_AUDIO_RECIPE.droneFreqHz * ENV_AUDIO_RECIPE.droneHarmonyRatio;
        var dg = ambientCtx.createGain(); dg.gain.value = ENV_AUDIO_RECIPE.droneGain;
        o1.connect(dg); o2.connect(dg); dg.connect(ambientFilter); o1.start(); o2.start();
      }
    }
    if (ambientCtx.state === 'suspended') ambientCtx.resume();
    ambientOn = true;
    ambientGain.gain.setTargetAtTime(0.26, ambientCtx.currentTime, 0.2);
    if (btn) btn.classList.add('active');
  }
  function setAmbientPresence(active) {
    if (!ambientOn || !ambientGain || !ambientFilter || !ambientCtx) return;
    var g = active && ENV_AUDIO_RECIPE.presenceCode === 'SIL' ? 0.08 : active && ENV_AUDIO_RECIPE.presenceCode === 'AMP' ? 0.36 : 0.26;
    ambientGain.gain.setTargetAtTime(g, ambientCtx.currentTime, 0.16);
  }
  var audioBtnEl = document.getElementById('audioBtn');
  if (audioBtnEl) audioBtnEl.onclick = toggleAmbientAudio;

  dropStage.addEventListener('pointermove', function (e) {
    var r = dropStage.getBoundingClientRect();
    pointer.x = clamp(((e.clientX - r.left) / r.width) * 2 - 1, -1, 1);
    pointer.y = clamp(((e.clientY - r.top) / r.height) * 2 - 1, -1, 1);
    setAmbientPresence(true);
  });
  dropStage.addEventListener('pointerleave', function () { pointer.x = 0; pointer.y = 0; setAmbientPresence(false); });
  dropStage.addEventListener('click', function () { joltSprings(1.2); dispatchInteraction('tap'); });

  function applyToken(tok) {
    if (!tok) return;
    var parts = tok.split(':');
    if (parts[0] === 'style') profile.visual.style = parts[1];
    if (parts[0] === 'cloth') profile.visual.palette.primaryCloth = parts[1];
    if (parts[0] === 'acc') profile.visual.accessory = parts[1];
    syncEditor();
  }

  dropStage.addEventListener('dragover', function (e) { e.preventDefault(); dropStage.classList.add('drag-over'); });
  dropStage.addEventListener('dragleave', function () { dropStage.classList.remove('drag-over'); });
  dropStage.addEventListener('drop', function (e) {
    e.preventDefault();
    dropStage.classList.remove('drag-over');
    applyToken(e.dataTransfer.getData('text/plain'));
  });

  var emotionBar = document.getElementById('emotionBar');
  Object.keys(EMOTIONS).forEach(function (id) {
    var btn = document.createElement('button');
    btn.className = 'btn' + (id === emotion ? ' active' : '');
    btn.textContent = id.charAt(0).toUpperCase() + id.slice(1);
    btn.type = 'button';
    btn.onclick = function () {
      setEmotionTarget(id, performance.now());
      dispatchInteraction('emotionTrigger');
      Array.prototype.forEach.call(emotionBar.children, function (c) { c.classList.remove('active'); });
      btn.classList.add('active');
    };
    emotionBar.appendChild(btn);
  });

  document.getElementById('speakBtn').onclick = function () {
    var inp = document.getElementById('speechInput');
    dispatchInteraction('voiceCommand');
    startSpeech(inp ? inp.value : 'Hello! I am running locally with zero external dependencies.');
  };
  document.getElementById('pokeBtn').onclick = function () { dispatchInteraction('tap'); };
  document.getElementById('startleBtn').onclick = function () { dispatchInteraction('surprise'); };
  document.getElementById('boredBtn').onclick = function () { dispatchInteraction('idleBoredom'); };
  document.getElementById('waveBtn').onclick = function () { triggerGesture('wave'); };
  document.getElementById('nodBtn').onclick = function () { triggerGesture('nod'); };
  document.getElementById('tiltBtn').onclick = function () { triggerGesture('tilt'); };
  document.getElementById('shrugBtn').onclick = function () { triggerGesture('shrug'); };
  document.getElementById('rigBtn').onclick = function () {
    showRig = !showRig;
    this.classList.toggle('active', showRig);
  };

  function syncEditor() {
    var styleBar = document.getElementById('styleBar');
    if (!styleBar) return;
    styleBar.innerHTML = '';
    ['realistic', 'anime', 'abstract', 'pixel'].forEach(function (st) {
      var b = document.createElement('button');
      b.className = 'btn' + (profile.visual.style === st ? ' active' : '');
      b.textContent = st.charAt(0).toUpperCase() + st.slice(1);
      b.type = 'button';
      b.onclick = function () { profile.visual.style = st; syncEditor(); };
      styleBar.appendChild(b);
    });
    document.getElementById('pHead').value = profile.visual.proportions.headScale;
    document.getElementById('vHead').textContent = profile.visual.proportions.headScale.toFixed(2);
    document.getElementById('pShoulder').value = profile.visual.proportions.shoulderWidth;
    document.getElementById('vShoulder').textContent = profile.visual.proportions.shoulderWidth.toFixed(2);
    document.getElementById('pEye').value = profile.visual.proportions.eyeSize;
    document.getElementById('vEye').textContent = profile.visual.proportions.eyeSize.toFixed(2);
    document.getElementById('pSpace').value = profile.visual.proportions.eyeSpacing;
    document.getElementById('vSpace').textContent = profile.visual.proportions.eyeSpacing.toFixed(2);
    document.getElementById('cSkin').value = profile.visual.palette.skin;
    document.getElementById('cHair').value = profile.visual.palette.hair;
    document.getElementById('cEyes').value = profile.visual.palette.eyes;
    document.getElementById('cCloth').value = profile.visual.palette.primaryCloth;
    document.getElementById('jsonBox').value = JSON.stringify(profile, null, 2);
  }

  if (document.getElementById('styleBar')) {
    Array.prototype.forEach.call(document.querySelectorAll('.token'), function (el) {
      el.addEventListener('dragstart', function (e) { e.dataTransfer.setData('text/plain', el.getAttribute('data-token')); });
      el.addEventListener('click', function () { applyToken(el.getAttribute('data-token')); });
    });
    [['pHead','headScale','vHead'],['pShoulder','shoulderWidth','vShoulder'],['pEye','eyeSize','vEye'],['pSpace','eyeSpacing','vSpace']].forEach(function (item) {
      document.getElementById(item[0]).addEventListener('input', function (e) {
        var val = parseFloat(e.target.value);
        profile.visual.proportions[item[1]] = val;
        document.getElementById(item[2]).textContent = val.toFixed(2);
        document.getElementById('jsonBox').value = JSON.stringify(profile, null, 2);
      });
    });
    [['cSkin','skin'],['cHair','hair'],['cEyes','eyes'],['cCloth','primaryCloth']].forEach(function (item) {
      document.getElementById(item[0]).addEventListener('input', function (e) {
        profile.visual.palette[item[1]] = e.target.value;
        document.getElementById('jsonBox').value = JSON.stringify(profile, null, 2);
      });
    });
    document.getElementById('playCustomSpeech').onclick = function () {
      startSpeech(document.getElementById('speechInput').value);
    };
    document.getElementById('applyJson').onclick = function () {
      var st = document.getElementById('jsonStatus');
      try {
        profile = JSON.parse(document.getElementById('jsonBox').value);
        syncEditor();
        st.textContent = 'Applied character JSON.';
      } catch (err) {
        st.textContent = 'Invalid JSON: ' + err.message;
      }
    };
    document.getElementById('downloadJson').onclick = function () {
      var blob = new Blob([JSON.stringify(profile, null, 2)], { type: 'application/json' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = (profile.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'avatar') + '-profile.json';
      a.click();
    };
    syncEditor();
  }

  requestAnimationFrame(renderFrame);
})();
</script>
</body>
</html>`;
}
