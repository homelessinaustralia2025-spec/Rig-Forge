import {
  computeSpeciesEyePositions,
  getSpeciesEarAnchor,
  getSpeciesHeadPath,
  getSpeciesTailPath,
  getSpeciesTorsoPath,
} from '../engine/species';
import { getCadenceMouthMorph, resolveVoiceProfile, type VoiceProfile } from '../engine/voiceProfiles';
import { PropsSvgLayer } from './PropsSvgLayer';
import type { AvatarProfile, RigFrameState, SpeciesDefinition } from '../engine/types';

interface SpeciesCreatureSvgProps {
  profile: AvatarProfile;
  species: SpeciesDefinition;
  frame: RigFrameState;
  voiceProfile?: VoiceProfile;
  showRig?: boolean;
  showHandles?: boolean;
  onHandleDragStart?: (handleId: string, e: React.PointerEvent<SVGCircleElement>) => void;
  svgRef?: React.RefObject<SVGSVGElement | null>;
}

export function SpeciesCreatureSvg({
  profile,
  species,
  frame,
  voiceProfile,
  showRig = false,
  showHandles = false,
  onHandleDragStart,
  svgRef,
}: SpeciesCreatureSvgProps) {
  const { style, palette, proportions, accessory, layers } = profile.visual;
  const { bones, pose, gazeX, gazeY, mouthOpen } = frame;
  const { rig } = species;

  const isAnime = style === 'anime';
  const isAbstract = style === 'abstract';
  const isPixel = style === 'pixel';
  const strokeW = isAnime ? 2.4 : isAbstract ? 0 : isPixel ? 3.2 : 1.3;
  const strokeCol = isAnime ? '#181A22' : isPixel ? '#12151C' : 'rgba(18, 22, 30, 0.42)';

  const isJellyfish = species.silhouette === 'jellyfish';
  const isMoth = species.silhouette === 'moth';
  const isBat = species.silhouette === 'bat';
  const isCentaur = species.silhouette === 'centaur';
  const isUnicorn = species.silhouette === 'unicorn';
  const isVampire = species.silhouette === 'vampire';
  const isRobot = species.silhouette === 'robot';
  const isDragon = species.silhouette === 'dragon';
  const isKitsune = species.silhouette === 'kitsune';
  const isPhoenix = species.silhouette === 'phoenix';
  const isOwl = species.silhouette === 'owl';
  const isOctopus = species.silhouette === 'octopus';
  const isFloating =
    (species.bodyPlan === 'floating' || species.bodyPlan === 'geometric') && !isRobot;
  const showOrbitRing =
    isFloating && !isJellyfish && !isVampire && !isOctopus;
  const centaurHeadShiftX = isCentaur ? -24 : 0;
  const torsoPath = getSpeciesTorsoPath(species);
  const headPath = getSpeciesHeadPath(species, proportions.jawWidth);
  const tailPath = getSpeciesTailPath(species);
  const eyeSockets = computeSpeciesEyePositions(
    species,
    proportions.eyeSpacing,
    proportions.eyeSize
  );

  const activeVoice = voiceProfile ?? resolveVoiceProfile(species.id, profile.id);
  const voiceSpeaking = frame.activeBehavior === 'Speaking' || mouthOpen > 0.14;
  const mouthTimeMs = (typeof performance !== 'undefined' ? performance.now() : 0) + (frame.bones.appendage.rot * 12);
  const mouthMorph = getCadenceMouthMorph(activeVoice, mouthOpen, mouthTimeMs, voiceSpeaking);
  const mouthHalfW = (species.mouthStyle === 'wideAmphibian' ? 32 : 18) * bones.mouth.scaleX * mouthMorph.rxScale;
  const mouthH = mouthOpen * (species.mouthStyle === 'wideAmphibian' ? 22 : 15) * mouthMorph.ryScale;
  const smileCurve = pose.smile * (species.mouthStyle === 'wideAmphibian' ? 16 : 10);
  const throatPulse = Math.min(1, (frame.morphs?.throatPulse ?? 0.15) + mouthMorph.gulpSwell * 0.45);
  const antennaeGlow = Math.min(1, (frame.morphs?.antennaeGlow ?? 0.5) + mouthMorph.overtoneGlow * 0.2);
  const beh = frame.behaviorOffsets;
  const tongueFlick = beh?.tongueFlick ?? 0;
  const antennaBallSpin = beh?.antennaBallSpin ?? 0;
  const orbPulse = beh?.orbPulse ?? 0;
  const coreShimmer = beh?.coreShimmer ?? 0;
  const bubblePop = beh?.bubblePop ?? 0;
  const sporeRelease = beh?.sporeRelease ?? 0;
  const oozeWave = beh?.oozeWave ?? 0;
  const colorCycle = beh?.colorCycle ?? 0;
  const tailPuff = beh?.tailPuff ?? 0;
  const reactionGlow = beh?.reactionGlow ?? 0;
  const eyeShiftY = (bones.eyeL.y - rig.eyeY) * 0.72;

  // World coordinates for rig overlay & drag handles
  const torsoWorldX = bones.root.x + bones.torso.x;
  const torsoWorldY = bones.root.y + bones.torso.y;
  const headWorldX = torsoWorldX + bones.head.x;
  const headWorldY = torsoWorldY + bones.head.y;
  const earLAnchor = getSpeciesEarAnchor(species, -1);
  const earRAnchor = getSpeciesEarAnchor(species, 1);

  const renderEar = (side: -1 | 1) => {
    if (species.earType === 'none') return null;
    const bone = side < 0 ? bones.earL : bones.earR;
    const anchor = side < 0 ? earLAnchor : earRAnchor;
    const s = rig.earScale;

    return (
      <g transform={`translate(${anchor.x}, ${anchor.y}) rotate(${bone.rot}) scale(${s})`}>
        {species.earType === 'round' && (
          <>
            <circle cx={side * 6} cy="-12" r="19" fill={palette.skin} stroke={strokeCol} strokeWidth={strokeW} />
            <circle cx={side * 6} cy="-12" r="10.5" fill={palette.hair} />
            <circle cx={side * 6} cy="-12" r="6" fill={palette.hairHighlight} opacity="0.55" />
          </>
        )}
        {species.earType === 'pointed' && isVampire && (
          <>
            <path
              d={`M ${-side * 4} -8 L ${side * 16} -2 L ${side * 2} 14 Z`}
              fill={palette.skin}
              stroke={strokeCol}
              strokeWidth={strokeW * 0.85}
              strokeLinejoin="round"
            />
            <path
              d={`M ${-side * 1} -3 L ${side * 10} 0 L ${side * 2} 8 Z`}
              fill={palette.skinShadow}
              opacity="0.58"
            />
          </>
        )}
        {species.earType === 'pointed' && isKitsune && (
          <>
            <path
              d={`M ${-side * 14} 10 L ${side * 8} -52 L ${side * 24} 12 Z`}
              fill={palette.skin}
              stroke={strokeCol}
              strokeWidth={strokeW}
              strokeLinejoin="round"
            />
            <path
              d={`M ${side * 1} -31 L ${side * 8} -52 L ${side * 16} -24 Z`}
              fill={palette.primaryCloth}
            />
            <path
              d={`M ${side * 5} -41 L ${side * 8} -52 L ${side * 12} -39 Z`}
              fill="#2A1718"
            />
            <path
              d={`M ${-side * 5} 4 L ${side * 7} -30 L ${side * 14} 4 Z`}
              fill={palette.primaryCloth}
              opacity="0.72"
            />
          </>
        )}
        {species.earType === 'pointed' && isOwl && (
          <>
            <path
              d={`M ${-side * 10} 4 L ${side * 14} -44 L ${side * 24} 8 Z`}
              fill={palette.hair}
              stroke={strokeCol}
              strokeWidth={strokeW * 0.85}
              strokeLinejoin="round"
            />
            <path
              d={`M ${-side * 4} 2 L ${side * 12} -30 L ${side * 16} 2 Z`}
              fill={palette.accent}
              opacity="0.55"
            />
          </>
        )}
        {species.earType === 'pointed' && !isVampire && !isKitsune && !isOwl && (
          <>
            <path
              d={`M ${-side * 12} 4 L ${side * 8} -42 L ${side * 22} 8 Z`}
              fill={palette.skin}
              stroke={strokeCol}
              strokeWidth={strokeW}
              strokeLinejoin="round"
            />
            <path
              d={`M ${-side * 4} 0 L ${side * 8} -27 L ${side * 14} 2 Z`}
              fill={palette.accent}
              opacity="0.72"
            />
          </>
        )}
        {species.earType === 'tall' && (
          <>
            <ellipse
              cx={side * 4}
              cy="-32"
              rx="11"
              ry="32"
              fill={palette.skin}
              stroke={strokeCol}
              strokeWidth={strokeW}
            />
            <ellipse cx={side * 4} cy="-30" rx="5.5" ry="20" fill={palette.accent} opacity="0.65" />
          </>
        )}
        {species.earType === 'antennae' && isMoth && (
          <>
            <path
              d={`M 0 4 Q ${side * 10} -24 ${side * 24} -48`}
              fill="none"
              stroke={palette.hair}
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            {[0.25, 0.45, 0.65, 0.82].map((t, i) => {
              const bx = side * (t * 20 + i * 0.8);
              const by = -t * 46;
              return (
                <g key={i} stroke={palette.accent} strokeWidth="2.2" strokeLinecap="round" opacity="0.92">
                  <line x1={bx} y1={by} x2={bx + side * (12 - i * 1.4)} y2={by - 7} />
                  <line x1={bx} y1={by} x2={bx - side * (7 - i * 0.8)} y2={by - 9} />
                </g>
              );
            })}
            <circle cx={side * 24} cy="-48" r="2.8" fill={palette.hairHighlight} opacity={0.7 + coreShimmer * 0.3} />
          </>
        )}
        {species.earType === 'antennae' && isRobot && (
          <>
            <line x1="0" y1="2" x2={side * 6} y2="-32" stroke={palette.skinShadow} strokeWidth="4" strokeLinecap="round" />
            <circle
              cx={side * 6}
              cy="-35"
              r={7 + coreShimmer * 3.5}
              fill={palette.accent}
              opacity={0.22 + coreShimmer * 0.35}
            />
            <circle
              cx={side * 6}
              cy="-35"
              r="5"
              fill={palette.accent}
              stroke={palette.hair}
              strokeWidth="1.6"
            />
          </>
        )}
        {species.earType === 'antennae' && !isMoth && !isRobot && (
          <>
            <path
              d={`M 0 2 Q ${side * 10} -28 ${side * 18} -48`}
              fill="none"
              stroke={palette.hair}
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            <circle
              cx={side * 18}
              cy="-48"
              r={10 + antennaeGlow * 7}
              fill={palette.accent}
              opacity={0.14 + antennaeGlow * 0.34}
            />
            <circle
              cx={side * 18}
              cy="-48"
              r={6.8 + antennaeGlow * 1.8}
              fill={palette.accent}
              stroke={strokeCol}
              strokeWidth={strokeW * 0.7}
            />
            <g transform={`translate(${side * 18}, -48) rotate(${antennaBallSpin * side + (bones.appendage.rot * 0.65)})`}>
              <ellipse
                rx={11.5 + coreShimmer * 2.5}
                ry="4.2"
                fill="none"
                stroke={palette.hairHighlight}
                strokeWidth="1.4"
                opacity={0.45 + coreShimmer * 0.45}
              />
              <circle cx="11.5" cy="0" r="2.2" fill="#FFFFFF" opacity={0.55 + coreShimmer * 0.42} />
            </g>
            <circle cx={side * 16} cy="-50" r="2.6" fill="#FFFFFF" opacity={0.6 + antennaeGlow * 0.36} />
          </>
        )}
        {species.earType === 'fins' && (
          <path
            d={`M 0 -6 Q ${side * 34} -26 ${side * 46} 6 Q ${side * 26} 18 0 12 Z`}
            fill={palette.accent}
            stroke={strokeCol}
            strokeWidth={strokeW * 0.8}
            opacity="0.88"
          />
        )}
        {species.earType === 'horns' && isUnicorn && (
          <>
            <path
              d={`M ${-side * 9} 8 L ${side * 10} -32 L ${side * 18} 10 Z`}
              fill={palette.skin}
              stroke={strokeCol}
              strokeWidth={strokeW * 0.85}
              strokeLinejoin="round"
            />
            <path
              d={`M ${-side * 3} 4 L ${side * 10} -20 L ${side * 12} 4 Z`}
              fill="#F3B8D8"
              opacity="0.72"
            />
          </>
        )}
        {species.earType === 'horns' && isDragon && (
          <>
            <path
              d={`M ${-side * 8} 10 C ${side * 2} -18 ${side * 16} -38 ${side * 38} -46 C ${side * 32} -24 ${side * 22} -6 ${side * 14} 12 Z`}
              fill={palette.hairHighlight}
              stroke={strokeCol}
              strokeWidth={strokeW * 0.85}
              strokeLinejoin="round"
            />
            <path
              d={`M ${side * 4} -8 L ${side * 14} -4 M ${side * 12} -22 L ${side * 22} -18 M ${side * 22} -34 L ${side * 30} -31`}
              stroke={palette.skinShadow}
              strokeWidth="2"
              strokeLinecap="round"
              opacity="0.55"
            />
          </>
        )}
        {species.earType === 'horns' && !isUnicorn && !isDragon && (
          <path
            d={`M ${-side * 6} 6 Q ${side * 4} -26 ${side * 26} -38 Q ${side * 14} -12 ${side * 14} 8 Z`}
            fill={palette.hairHighlight}
            stroke={strokeCol}
            strokeWidth={strokeW * 0.85}
            strokeLinejoin="round"
          />
        )}
        {species.earType === 'crest' && isPhoenix && side < 0 && (
          <g transform={`translate(${-anchor.x / s}, ${(-34 * rig.headH - anchor.y) / s})`}>
            <path
              d="M -22 14 Q -36 -20 -20 -50 Q -6 -22 -2 12 Z"
              fill={palette.primaryCloth}
              stroke={strokeCol}
              strokeWidth={strokeW * 0.72}
              strokeLinejoin="round"
            />
            <path
              d="M 22 14 Q 36 -20 20 -50 Q 6 -22 2 12 Z"
              fill={palette.primaryCloth}
              stroke={strokeCol}
              strokeWidth={strokeW * 0.72}
              strokeLinejoin="round"
            />
            <path
              d="M -13 14 Q -8 -28 0 -60 Q 8 -28 13 14 Z"
              fill={palette.accent}
              stroke={strokeCol}
              strokeWidth={strokeW * 0.75}
              strokeLinejoin="round"
            />
            <circle cx="0" cy="-60" r={5 + coreShimmer * 3} fill={palette.hairHighlight} opacity={0.85 + coreShimmer * 0.15} />
          </g>
        )}
        {species.earType === 'crest' && !isPhoenix && side < 0 && (
          <path
            d={`M -18 4 Q -6 -32 0 -6 Q 6 -36 18 4 Z`}
            fill={palette.accent}
            stroke={strokeCol}
            strokeWidth={strokeW * 0.8}
            transform={`translate(${-anchor.x / s}, ${(-52 * rig.headH - anchor.y) / s})`}
          />
        )}
      </g>
    );
  };

  const renderTail = () => {
    if (isJellyfish || isOctopus) return null;
    if (isDragon) {
      const s = rig.tailScale * 0.86;
      return (
        <g data-testid="dragon-tail" transform={`translate(${38 * rig.torsoW}, ${26 * rig.torsoH}) rotate(${bones.tail.rot * 0.72})`}>
          <path
            d={`M -6 -6 Q ${54 * s} ${-4 * s} ${84 * s} ${-48 * s} Q ${94 * s} ${-64 * s} ${102 * s} ${-56 * s}`}
            fill="none"
            stroke={palette.skin}
            strokeWidth="18"
            strokeLinecap="round"
          />
          <path
            d={`M -6 -6 Q ${54 * s} ${-4 * s} ${84 * s} ${-48 * s} Q ${94 * s} ${-64 * s} ${102 * s} ${-56 * s}`}
            fill="none"
            stroke={strokeCol}
            strokeWidth={strokeW * 0.75}
            strokeLinecap="round"
            opacity="0.35"
          />
          {/* Golden ridge ticks & spade tip */}
          <path
            d={`M ${94 * s} ${-58 * s} L ${112 * s} ${-76 * s} L ${126 * s} ${-54 * s} L ${102 * s} ${-42 * s} Z`}
            fill={palette.accent}
            stroke={strokeCol}
            strokeWidth={strokeW * 0.85}
            strokeLinejoin="round"
          />
          <circle cx={42 * s} cy={-16 * s} r="4.5" fill={palette.accent} />
          <circle cx={64 * s} cy={-30 * s} r="4" fill={palette.accent} />
        </g>
      );
    }
    if (isKitsune) {
      const sway = bones.tail.rot * 0.72;
      const tails = [
        { rot: -38 + sway * 0.9, scale: 0.96, ox: 34 },
        { rot: -8 + sway * 0.65, scale: 1.08, ox: 42 },
        { rot: 22 + sway * 1.1, scale: 0.94, ox: 38 },
      ];
      return (
        <g data-testid="kitsune-tails">
          {tails.map((t, i) => (
            <g
              key={i}
              transform={`translate(${t.ox * rig.torsoW}, ${22 * rig.torsoH}) rotate(${t.rot}) scale(${t.scale * (1 + tailPuff * 0.14)})`}
            >
              <path
                d="M -6 0 C 32 -18 76 -48 104 -102 C 118 -72 110 -16 68 18 C 38 36 12 28 -6 14 Z"
                fill={palette.skin}
                stroke={strokeCol}
                strokeWidth={strokeW * 0.82}
                strokeLinejoin="round"
              />
              {/* Flame-tinted vermilion and glowing golden spirit tip */}
              <path
                d="M 74 -58 C 90 -74 99 -89 104 -102 C 114 -82 112 -52 94 -28 Q 84 -42 74 -58 Z"
                fill={palette.primaryCloth}
              />
              <path
                d="M 92 -82 C 98 -90 101 -96 104 -102 C 109 -92 108 -78 100 -68 Q 96 -74 92 -82 Z"
                fill={palette.accent}
                opacity={0.9 + coreShimmer * 0.1}
              />
            </g>
          ))}
        </g>
      );
    }
    if (isPhoenix) {
      const sway = bones.tail.rot * 0.7;
      const plumes = [
        { rot: -20 + sway * 0.85, len: 0.78, col: palette.primaryCloth },
        { rot: 0 + sway * 0.65, len: 0.92, col: palette.accent },
        { rot: 20 + sway * 1.05, len: 0.76, col: palette.skin },
      ];
      return (
        <g data-testid="phoenix-tail-plumes">
          {plumes.map((p, i) => (
            <g
              key={i}
              transform={`translate(${(i - 1) * 16}, ${40 * rig.torsoH}) rotate(${p.rot}) scale(${p.len})`}
            >
              <path
                d="M 0 0 C -16 28 18 54 4 84 C -6 98 -16 92 -8 76 C 2 56 -22 32 0 0 Z"
                fill={p.col}
                stroke={strokeCol}
                strokeWidth={strokeW * 0.7}
                strokeLinejoin="round"
                opacity="0.96"
              />
              <circle cx="2" cy="82" r={6.5 + coreShimmer * 2.2} fill={palette.hairHighlight} opacity={0.88 + coreShimmer * 0.12} />
              <circle cx="2" cy="82" r="3" fill={palette.secondaryCloth} />
            </g>
          ))}
        </g>
      );
    }
    if (isCentaur) {
      return (
        <g transform={`translate(${66 * rig.torsoW}, -8) rotate(${bones.tail.rot * 0.82})`}>
          <path
            d="M -6 -6 C 22 -12 42 4 36 44 C 28 58 16 66 6 60 C 16 40 12 18 -4 8 Z"
            fill={palette.hair}
            stroke={strokeCol}
            strokeWidth={strokeW * 0.8}
            strokeLinejoin="round"
          />
          <path
            d="M 6 4 C 20 10 26 28 22 48"
            fill="none"
            stroke={palette.skinShadow}
            strokeWidth="3.2"
            strokeLinecap="round"
            opacity="0.65"
          />
        </g>
      );
    }
    if (isUnicorn) {
      return (
        <g transform={`translate(${44 * rig.torsoW}, ${26 * rig.torsoH}) rotate(${bones.tail.rot * 0.78})`}>
          <path
            d="M 0 0 C 32 -12 58 8 64 42 C 50 38 40 48 34 64 C 22 46 20 26 0 18 Z"
            fill={palette.hair}
            stroke={strokeCol}
            strokeWidth={strokeW * 0.75}
            strokeLinejoin="round"
          />
          <path
            d="M 6 6 C 28 0 46 16 52 38"
            fill="none"
            stroke="#F5B8E1"
            strokeWidth="7"
            strokeLinecap="round"
            opacity="0.88"
          />
          <path
            d="M 8 10 C 24 10 34 26 36 46"
            fill="none"
            stroke={palette.accent}
            strokeWidth="4.2"
            strokeLinecap="round"
            opacity="0.82"
          />
        </g>
      );
    }
    // Pip preset includes a small playful agile tail stub for Tail Flick idle behavior
    if (profile.id === 'pip-frog' && species.tailType === 'none') {
      return (
        <g transform={`translate(${42 * rig.torsoW}, ${26 * rig.torsoH}) rotate(${bones.tail.rot})`}>
          <path
            d="M 0 0 Q 22 -8 34 -22 Q 40 -10 26 8 Q 14 14 0 8 Z"
            fill={palette.skinShadow}
            stroke={strokeCol}
            strokeWidth={strokeW * 0.85}
            strokeLinejoin="round"
          />
          <circle cx="31" cy="-16" r="4" fill={palette.accent} opacity="0.72" />
        </g>
      );
    }
    if (species.tailType === 'none' || !tailPath) return null;
    const isStrokeOnly =
      species.tailType === 'whip' ||
      species.tailType === 'ribbon' ||
      species.tailType === 'curled';
    return (
      <g
        transform={`translate(${bones.tail.x}, ${bones.tail.y}) rotate(${bones.tail.rot}) scale(${1 + tailPuff * 0.34}, ${1 + tailPuff * 0.42})`}
      >
        {tailPuff > 0.06 && (
          <circle
            cx={64 * rig.tailScale}
            cy={-28 * rig.tailScale}
            r={34 * rig.tailScale * (0.9 + tailPuff * 0.25)}
            fill={palette.hairHighlight}
            opacity={tailPuff * 0.28}
          />
        )}
        {isStrokeOnly ? (
          <g>
            <path
              d={tailPath}
              fill="none"
              stroke={
                species.tailType === 'ribbon'
                  ? palette.accent
                  : species.tailType === 'curled'
                    ? palette.skin
                    : palette.skinShadow
              }
              strokeWidth={species.tailType === 'ribbon' ? 12 : species.tailType === 'curled' ? 15 : 9}
              strokeLinecap="round"
              opacity="0.96"
            />
            {species.tailType === 'curled' && (
              <>
                <path
                  d={tailPath}
                  fill="none"
                  stroke={strokeCol}
                  strokeWidth={strokeW * 0.7}
                  strokeLinecap="round"
                  opacity="0.32"
                />
                <circle
                  cx={90 * rig.tailScale}
                  cy={-82 * rig.tailScale}
                  r={7.5}
                  fill={palette.hairHighlight}
                />
              </>
            )}
          </g>
        ) : (
          <g>
            <path
              d={tailPath}
              fill={
                species.tailType === 'paddle'
                  ? palette.hair
                  : species.tailType === 'bustle'
                    ? palette.primaryCloth
                    : palette.skin
              }
              stroke={strokeCol}
              strokeWidth={strokeW}
              strokeLinejoin="round"
            />
            {species.tailType === 'ringed' && (
              <g fill="none" stroke={palette.hair} strokeWidth="9" strokeLinecap="round" opacity="0.9">
                <path d={`M ${28 * rig.tailScale} ${-4 * rig.tailScale} L ${38 * rig.tailScale} ${20 * rig.tailScale}`} />
                <path d={`M ${54 * rig.tailScale} ${-16 * rig.tailScale} L ${68 * rig.tailScale} ${10 * rig.tailScale}`} />
                <path d={`M ${78 * rig.tailScale} ${-42 * rig.tailScale} L ${92 * rig.tailScale} ${-26 * rig.tailScale}`} />
              </g>
            )}
            {species.tailType === 'paddle' && (
              <g stroke={palette.skinShadow} strokeWidth="1.6" opacity="0.62">
                <line x1={22 * rig.tailScale} y1={-4 * rig.tailScale} x2={44 * rig.tailScale} y2={24 * rig.tailScale} />
                <line x1={44 * rig.tailScale} y1={-10 * rig.tailScale} x2={66 * rig.tailScale} y2={24 * rig.tailScale} />
                <line x1={66 * rig.tailScale} y1={-6 * rig.tailScale} x2={82 * rig.tailScale} y2={20 * rig.tailScale} />
              </g>
            )}
            {species.tailType === 'fan' && (
              <g fill="none" stroke={palette.accent} strokeWidth="5.5" strokeLinecap="round" opacity="0.88">
                <path d={`M ${20 * rig.tailScale} ${4 * rig.tailScale} L ${64 * rig.tailScale} ${-26 * rig.tailScale}`} />
                <path d={`M ${22 * rig.tailScale} ${8 * rig.tailScale} L ${72 * rig.tailScale} ${4 * rig.tailScale}`} stroke={palette.hairHighlight} />
                <path d={`M ${18 * rig.tailScale} ${12 * rig.tailScale} L ${50 * rig.tailScale} ${28 * rig.tailScale}`} />
              </g>
            )}
            {species.tailType === 'bustle' && (
              <g fill={palette.hair} opacity="0.9">
                <circle cx={48 * rig.tailScale} cy={2 * rig.tailScale} r={8.5} />
                <circle cx={42 * rig.tailScale} cy={16 * rig.tailScale} r={7} />
              </g>
            )}
          </g>
        )}
      </g>
    );
  };

  const renderLimbs = () => {
    if (species.limbPlan === 'none') return null;

    if (species.limbPlan === 'floatingOrbs') {
      return (
        <g>
          <g transform={`translate(${bones.limbL.x}, ${bones.limbL.y}) scale(${bones.limbL.scaleX})`}>
            <circle r="15" fill={palette.skin} stroke={strokeCol} strokeWidth={strokeW * 0.9} />
            <circle cx="-4" cy="-5" r="4.5" fill={palette.hairHighlight} opacity="0.7" />
            <circle r="21" fill="none" stroke={palette.accent} strokeWidth="1.5" strokeDasharray="4 4" opacity="0.65" />
          </g>
          <g transform={`translate(${bones.limbR.x}, ${bones.limbR.y}) scale(${bones.limbR.scaleX})`}>
            <circle r="15" fill={palette.skin} stroke={strokeCol} strokeWidth={strokeW * 0.9} />
            <circle cx="-4" cy="-5" r="4.5" fill={palette.hairHighlight} opacity="0.7" />
            <circle r="21" fill="none" stroke={palette.accent} strokeWidth="1.5" strokeDasharray="4 4" opacity="0.65" />
          </g>
        </g>
      );
    }

    if (species.limbPlan === 'frogLegs') {
      return (
        <g>
          {([-1, 1] as const).map((side) => {
            const bone = side < 0 ? bones.limbL : bones.limbR;
            return (
              <g
                key={side}
                transform={`translate(${side * 58 * rig.torsoW * rig.limbSpread}, ${34 * rig.torsoH}) rotate(${bone.rot * 0.35}) scale(${rig.limbScale})`}
              >
                <ellipse
                  cx={side * 16}
                  cy="0"
                  rx="28"
                  ry="20"
                  fill={palette.skinShadow}
                  stroke={strokeCol}
                  strokeWidth={strokeW}
                />
                <path
                  d={`M ${side * 2} 14 C ${side * 22} 12 ${side * 42} 18 ${side * 42} 28 C ${side * 38} 34 ${side * 28} 32 ${side * 24} 28 C ${side * 20} 34 ${side * 10} 34 ${side * 6} 28 C ${side * 2} 33 ${-side * 8} 32 ${-side * 10} 26 Z`}
                  fill={palette.skin}
                  stroke={strokeCol}
                  strokeWidth={strokeW * 0.85}
                  strokeLinejoin="round"
                />
                {/* Refined frog toe pads */}
                <circle cx={side * 40} cy="27" r="3.4" fill={palette.hairHighlight} opacity="0.72" />
                <circle cx={side * 24} cy="30" r="3.1" fill={palette.hairHighlight} opacity="0.72" />
                <circle cx={side * 6} cy="30" r="3.1" fill={palette.hairHighlight} opacity="0.72" />
              </g>
            );
          })}
        </g>
      );
    }

    if (isJellyfish) {
      const swayL = bones.limbL.rot * 0.9 + oozeWave * 14;
      const swayR = bones.limbR.rot * 0.9 - oozeWave * 14;
      const swayC = bones.tail.rot * 0.72 + Math.sin(mouthTimeMs * 0.0022) * 10;
      const strands = [
        { x: -58, len: 86, sway: swayL * 1.15, w: 6.5, col: palette.skin, op: 0.74 },
        { x: -34, len: 102, sway: swayL * 0.85 + swayC * 0.4, w: 5.5, col: palette.accent, op: 0.78 },
        { x: -12, len: 112, sway: swayC, w: 9, col: palette.accent, op: 0.58 },
        { x: 12, len: 108, sway: -swayC * 0.9, w: 9, col: palette.hairHighlight, op: 0.52 },
        { x: 34, len: 98, sway: swayR * 0.85 - swayC * 0.35, w: 5.5, col: palette.skin, op: 0.78 },
        { x: 58, len: 82, sway: swayR * 1.1, w: 6.5, col: palette.skin, op: 0.72 },
      ];
      return (
        <g data-testid="jellyfish-tentacles">
          {strands.map((st, idx) => (
            <path
              key={idx}
              d={`M ${st.x} 6 Q ${st.x + st.sway * 0.75} ${st.len * 0.36} ${st.x - st.sway * 0.45} ${st.len * 0.68} T ${st.x + st.sway * 0.8} ${st.len}`}
              fill="none"
              stroke={st.col}
              strokeWidth={st.w}
              strokeLinecap="round"
              opacity={st.op}
            />
          ))}
        </g>
      );
    }

    if (isOctopus) {
      const swayL = bones.limbL.rot * 0.72 + oozeWave * 10;
      const swayR = bones.limbR.rot * 0.72 - oozeWave * 10;
      const swayC = bones.tail.rot * 0.56 + Math.sin(mouthTimeMs * 0.0026) * 7;
      const arms = [
        { x: -34, cx1: -76, cy1: 18, cx2: -116, cy2: 68, ex: -98, ey: 52, sx: -68, sy: 42, sway: swayL * 0.9, col: palette.skinShadow, w: 17 },
        { x: 34, cx1: 76, cy1: 18, cx2: 116, cy2: 68, ex: 98, ey: 52, sx: 68, sy: 42, sway: swayR * 0.9, col: palette.skinShadow, w: 17 },
        { x: -24, cx1: -56, cy1: 32, cx2: -76, cy2: 96, ex: -52, ey: 82, sx: -52, sy: 62, sway: swayL * 0.6 + swayC * 0.35, col: palette.primaryCloth, w: 19 },
        { x: 24, cx1: 56, cy1: 32, cx2: 76, cy2: 96, ex: 52, ey: 82, sx: 52, sy: 62, sway: swayR * 0.6 - swayC * 0.35, col: palette.primaryCloth, w: 19 },
        { x: -12, cx1: -24, cy1: 42, cx2: -32, cy2: 102, ex: -14, ey: 90, sx: -22, sy: 72, sway: swayC * 0.75, col: palette.skin, w: 20 },
        { x: 12, cx1: 24, cy1: 42, cx2: 32, cy2: 102, ex: 14, ey: 90, sx: 22, sy: 72, sway: -swayC * 0.75, col: palette.skin, w: 20 },
      ];
      return (
        <g data-testid="octopus-tentacles">
          {arms.map((a, idx) => {
            const pathD = `M ${a.x} 6 C ${a.cx1 + a.sway * 0.45} ${a.cy1} ${a.cx2 + a.sway * 0.85} ${a.cy2} ${a.ex + a.sway * 0.65} ${a.ey}`;
            return (
              <g key={idx}>
                <path
                  d={pathD}
                  fill="none"
                  stroke={strokeCol}
                  strokeWidth={a.w + strokeW * 1.4}
                  strokeLinecap="round"
                />
                <path
                  d={pathD}
                  fill="none"
                  stroke={a.col}
                  strokeWidth={a.w}
                  strokeLinecap="round"
                />
                {/* Cream suction cups nestled smoothly along outer curl */}
                <circle cx={a.x + (a.cx2 - a.x) * 0.36 + a.sway * 0.2} cy={a.cy1 + 14} r="3.8" fill={palette.accent} opacity="0.88" />
                <circle cx={a.sx + a.sway * 0.42} cy={a.sy} r="3.3" fill={palette.accent} opacity="0.88" />
              </g>
            );
          })}
        </g>
      );
    }

    if (isKitsune) {
      return (
        <g data-testid="kitsune-paws">
          {([-1, 1] as const).map((side) => {
            const bone = side < 0 ? bones.limbL : bones.limbR;
            return (
              <g
                key={side}
                transform={`translate(${side * 44 * rig.torsoW}, ${-10 * rig.torsoH}) rotate(${bone.rot * 0.45}) scale(${rig.limbScale})`}
              >
                {/* Upper arm anchored cleanly inside the torso shoulder */}
                <path
                  d={`M ${-side * 16} -8 C ${side * 14} -4 ${side * 30} 20 ${side * 24} 52 Q ${side * 10} 60 ${-side * 2} 50 Q ${-side * 4} 24 ${-side * 16} -8 Z`}
                  fill={palette.primaryCloth}
                  stroke={strokeCol}
                  strokeWidth={strokeW}
                  strokeLinejoin="round"
                />
                {/* Cream shrine-fox sock & soft paw pad */}
                <path
                  d={`M ${-side * 1} 36 Q ${side * 11} 42 ${side * 23} 36 L ${side * 24} 52 Q ${side * 10} 60 ${-side * 2} 50 Z`}
                  fill={palette.skin}
                />
                <circle cx={side * 11} cy="48" r="5" fill={palette.skinShadow} opacity="0.6" />
              </g>
            );
          })}
        </g>
      );
    }

    if (isCentaur) {
      const canterA = Math.sin(mouthTimeMs * 0.0046) * 8 + oozeWave * 6;
      const canterB = -canterA;
      const legs = [
        { x: -46, y: 20, swing: canterA * 0.9, lift: Math.max(0, -canterA * 0.7), shade: palette.hair },
        { x: 54, y: 18, swing: canterB * 0.9, lift: Math.max(0, -canterB * 0.7), shade: palette.hair },
        { x: -24, y: 22, swing: canterB, lift: Math.max(0, -canterB * 0.85), shade: palette.skinShadow },
        { x: 74, y: 20, swing: canterA, lift: Math.max(0, -canterA * 0.85), shade: palette.skinShadow },
      ];
      return (
        <g data-testid="centaur-horse-legs">
          {legs.map((leg, i) => (
            <g key={i} transform={`translate(${leg.x}, ${leg.y}) rotate(${leg.swing})`}>
              <path
                d={`M -9 -2 L 9 -2 L 7 ${52 - leg.lift * 0.6} L -7 ${52 - leg.lift * 0.6} Z`}
                fill={leg.shade}
                stroke={strokeCol}
                strokeWidth={strokeW * 0.85}
                strokeLinejoin="round"
              />
              <path
                d={`M -8 ${50 - leg.lift * 0.6} L 8 ${50 - leg.lift * 0.6} L 9 ${62 - leg.lift * 0.6} L -9 ${62 - leg.lift * 0.6} Z`}
                fill="#241C17"
                stroke={strokeCol}
                strokeWidth={strokeW * 0.65}
              />
            </g>
          ))}
        </g>
      );
    }

    if (isRobot) {
      return (
        <g data-testid="robot-arms">
          {([-1, 1] as const).map((side) => {
            const bone = side < 0 ? bones.limbL : bones.limbR;
            return (
              <g
                key={side}
                transform={`translate(${side * 66 * rig.torsoW}, -26) rotate(${bone.rot * 0.55})`}
              >
                <circle cx="0" cy="0" r="14" fill={palette.secondaryCloth} stroke={strokeCol} strokeWidth={strokeW * 0.9} />
                <rect x={side < 0 ? -24 : 0} y="-4" width="24" height="44" rx="6" fill={palette.skin} stroke={strokeCol} strokeWidth={strokeW * 0.9} />
                <rect x={side < 0 ? -20 : 4} y="10" width="16" height="8" rx="2" fill={palette.accent} opacity="0.65" />
                <path
                  d={`M ${side < 0 ? -22 : 2} 42 L ${side < 0 ? -22 : 2} 58 L ${side < 0 ? -15 : 9} 64 M ${side < 0 ? -2 : 22} 42 L ${side < 0 ? -2 : 22} 58 L ${side < 0 ? -9 : 15} 64`}
                  fill="none"
                  stroke={palette.hair}
                  strokeWidth="5"
                  strokeLinecap="round"
                />
              </g>
            );
          })}
        </g>
      );
    }

    if (isMoth) {
      const flutter = Math.sin(mouthTimeMs * 0.015) * 8 + oozeWave * 7;
      return (
        <g data-testid="moth-wings">
          {([-1, 1] as const).map((side) => {
            const bone = side < 0 ? bones.limbL : bones.limbR;
            const rot = side * (flutter * 0.85) + bone.rot * 0.45;
            return (
              <g key={side} transform={`translate(${side * 18}, -22) rotate(${rot})`}>
                {/* Sweeping luna hindwing with long swallowtail */}
                <path
                  d={`M 0 10 C ${side * 58} 12 ${side * 96} 44 ${side * 78} 78 C ${side * 68} 96 ${side * 78} 118 ${side * 68} 130 C ${side * 54} 114 ${side * 50} 90 ${side * 22} 72 C ${side * 6} 62 0 42 0 10 Z`}
                  fill={palette.secondaryCloth}
                  stroke={strokeCol}
                  strokeWidth={strokeW * 0.85}
                  strokeLinejoin="round"
                  opacity="0.95"
                />
                {/* Wide scalloped luna forewing */}
                <path
                  d={`M 0 0 C ${side * 44} -58 ${side * 124} -64 ${side * 138} -24 C ${side * 144} 4 ${side * 102} 38 ${side * 56} 40 C ${side * 24} 40 4 24 0 0 Z`}
                  fill={palette.primaryCloth}
                  stroke={strokeCol}
                  strokeWidth={strokeW * 0.9}
                  strokeLinejoin="round"
                />
                {/* Cream wing rim & golden eyespot */}
                <path
                  d={`M ${side * 12} -14 C ${side * 52} -44 ${side * 104} -42 ${side * 122} -20`}
                  fill="none"
                  stroke={palette.skin}
                  strokeWidth="5"
                  strokeLinecap="round"
                  opacity="0.72"
                />
                <circle cx={side * 78} cy="-4" r="13" fill={palette.accent} opacity="0.9" stroke={palette.hair} strokeWidth="2.2" />
                <circle cx={side * 78} cy="-4" r="6" fill={palette.hairHighlight} />
                <circle cx={side * 50} cy="56" r="8" fill={palette.accent} opacity="0.78" stroke={palette.hair} strokeWidth="1.6" />
              </g>
            );
          })}
        </g>
      );
    }

    if (isBat) {
      const wrapAmount = Math.max(0, -oozeWave);
      return (
        <g data-testid="bat-wings">
          {/* Overhead moonlit perch rail & clinging silhouettes */}
          <line x1="-118" y1="68" x2="118" y2="68" stroke="#3E334D" strokeWidth="8" strokeLinecap="round" />
          <line x1="-112" y1="66" x2="112" y2="66" stroke="#7A6A8F" strokeWidth="2" strokeLinecap="round" opacity="0.55" />
          {([-1, 1] as const).map((side) => (
            <g key={`bat-foot-${side}`} transform={`translate(${side * 18}, 64)`}>
              <path d={`M ${-side * 6} -6 L ${-side * 8} 6 M 0 -6 L 0 7 M ${side * 6} -6 L ${side * 8} 6`} stroke="#221B2B" strokeWidth="3.6" strokeLinecap="round" />
            </g>
          ))}
          {([-1, 1] as const).map((side) => {
            const bone = side < 0 ? bones.limbL : bones.limbR;
            const rot = side * (-wrapAmount * 22) + bone.rot * 0.4;
            return (
              <g key={`bat-wing-${side}`} transform={`translate(${side * 24}, -26) rotate(${rot})`}>
                <path
                  d={`M 0 0 C ${side * 38} -52 ${side * 96} -56 ${side * 124} -14 Q ${side * 98} 10 ${side * 88} 36 Q ${side * 68} 20 ${side * 56} 46 Q ${side * 36} 30 ${side * 24} 52 Q ${side * 8} 34 0 28 Z`}
                  fill={palette.hair}
                  stroke={strokeCol}
                  strokeWidth={strokeW * 0.85}
                  strokeLinejoin="round"
                />
                <path
                  d={`M ${side * 6} -2 Q ${side * 56} -28 ${side * 96} -8 M ${side * 12} 4 Q ${side * 46} 2 ${side * 64} 28`}
                  fill="none"
                  stroke={palette.accent}
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  opacity="0.4"
                />
                {/* Tiny thumb claw mounted on upper wing ridge */}
                <circle cx={side * 46} cy="-38" r="3.6" fill={palette.hairHighlight} opacity="0.9" />
              </g>
            );
          })}
        </g>
      );
    }

    if (isVampire) {
      return (
        <g data-testid="vampire-cape-arms">
          {([-1, 1] as const).map((side) => {
            const bone = side < 0 ? bones.limbL : bones.limbR;
            return (
              <g
                key={side}
                transform={`translate(${side * 42}, -36) rotate(${bone.rot * 0.35})`}
              >
                <path
                  d={`M ${-side * 4} -4 C ${side * 24} 6 ${side * 34} 52 ${side * 28} 92 Q ${side * 8} 82 ${-side * 6} 90 Z`}
                  fill={palette.primaryCloth}
                  stroke={strokeCol}
                  strokeWidth={strokeW * 0.85}
                  strokeLinejoin="round"
                />
                <path
                  d={`M ${side * 2} 8 C ${side * 16} 22 ${side * 20} 58 ${side * 16} 82`}
                  fill="none"
                  stroke={palette.secondaryCloth}
                  strokeWidth="4"
                  strokeLinecap="round"
                  opacity="0.72"
                />
              </g>
            );
          })}
        </g>
      );
    }

    if (isDragon) {
      return (
        <g data-testid="dragon-wings-and-legs">
          {/* Wide bat-membrane dragon wings tucked behind broad shoulders */}
          {([-1, 1] as const).map((side) => {
            const bone = side < 0 ? bones.limbL : bones.limbR;
            const rot = bone.rot * 0.45;
            return (
              <g key={`drg-wing-${side}`} transform={`translate(${side * 24}, -26) rotate(${rot})`}>
                <path
                  d={`M 0 0 C ${side * 38} -58 ${side * 108} -74 ${side * 144} -26 Q ${side * 116} 4 ${side * 106} 36 Q ${side * 80} 18 ${side * 66} 48 Q ${side * 42} 28 ${side * 24} 48 Q ${side * 10} 26 0 22 Z`}
                  fill={palette.secondaryCloth}
                  stroke={strokeCol}
                  strokeWidth={strokeW * 0.9}
                  strokeLinejoin="round"
                />
                {/* Warm ember inner webbing gradient panels */}
                <path
                  d={`M ${side * 12} -4 Q ${side * 58} -34 ${side * 118} -20 Q ${side * 98} 4 ${side * 92} 24 Q ${side * 72} 10 ${side * 60} 32 Q ${side * 38} 16 ${side * 20} 30 Z`}
                  fill={palette.primaryCloth}
                  opacity="0.88"
                />
                <path
                  d={`M ${side * 4} -2 Q ${side * 58} -32 ${side * 118} -18 M ${side * 14} 2 Q ${side * 52} 0 ${side * 64} 32 M ${side * 4} -2 L ${side * 52} -44`}
                  fill="none"
                  stroke={palette.accent}
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  opacity="0.62"
                />
                {/* Upper wing thumb claw */}
                <path
                  d={`M ${side * 54} -44 L ${side * 62} -58 L ${side * 66} -40 Z`}
                  fill={palette.hairHighlight}
                  stroke={strokeCol}
                  strokeWidth={strokeW * 0.65}
                  strokeLinejoin="round"
                />
              </g>
            );
          })}
          {/* Grounded ruby legs with golden talons */}
          {([-1, 1] as const).map((side) => (
            <g key={`drg-leg-${side}`} transform={`translate(${side * 40 * rig.torsoW}, ${26 * rig.torsoH})`}>
              <path
                d={`M ${-side * 14} -12 C ${side * 22} -6 ${side * 28} 22 ${side * 22} 46 Q ${side * 8} 54 ${-side * 12} 46 Z`}
                fill={palette.skin}
                stroke={strokeCol}
                strokeWidth={strokeW}
                strokeLinejoin="round"
              />
              <path
                d={`M ${-side * 6} 46 L ${-side * 8} 56 M ${side * 5} 48 L ${side * 5} 58 M ${side * 16} 46 L ${side * 20} 55`}
                stroke={palette.accent}
                strokeWidth="4.2"
                strokeLinecap="round"
              />
            </g>
          ))}
        </g>
      );
    }

    if (isPhoenix) {
      const flap = Math.sin(mouthTimeMs * 0.008) * 7;
      return (
        <g data-testid="phoenix-wings">
          {/* Blazing swept solar wings */}
          {([-1, 1] as const).map((side) => {
            const bone = side < 0 ? bones.limbL : bones.limbR;
            const rot = side * flap + bone.rot * 0.45;
            return (
              <g key={`phx-wing-${side}`} transform={`translate(${side * 22}, -22) rotate(${rot})`}>
                <path
                  d={`M 0 0 C ${side * 46} -66 ${side * 116} -76 ${side * 146} -28 C ${side * 126} -8 ${side * 114} 24 ${side * 96} 44 C ${side * 80} 26 ${side * 66} 50 ${side * 44} 54 C ${side * 24} 50 ${side * 10} 34 0 24 Z`}
                  fill={palette.skinShadow}
                  stroke={strokeCol}
                  strokeWidth={strokeW * 0.85}
                  strokeLinejoin="round"
                />
                <path
                  d={`M ${side * 8} -6 C ${side * 48} -48 ${side * 98} -52 ${side * 122} -18 C ${side * 96} 2 ${side * 72} 22 ${side * 34} 26 Z`}
                  fill={palette.primaryCloth}
                  opacity="0.94"
                />
                <path
                  d={`M ${side * 16} -8 Q ${side * 58} -30 ${side * 96} -16`}
                  fill="none"
                  stroke={palette.accent}
                  strokeWidth="6"
                  strokeLinecap="round"
                  opacity="0.9"
                />
              </g>
            );
          })}
          {/* Delicate golden hovering talons */}
          {([-1, 1] as const).map((side) => (
            <g key={`phx-leg-${side}`} transform={`translate(${side * 18}, 54)`}>
              <line x1="0" y1="-6" x2={side * 2} y2="18" stroke={palette.accent} strokeWidth="4.6" strokeLinecap="round" />
              <path d={`M ${side * -8} 19 L ${side * 2} 16 L ${side * 11} 20`} fill="none" stroke={palette.accent} strokeWidth="3.8" strokeLinecap="round" />
            </g>
          ))}
        </g>
      );
    }

    if (isOwl) {
      return (
        <g data-testid="owl-wings">
          {/* Woodland perch branch beneath cozy owl body */}
          <line x1="-108" y1="74" x2="108" y2="74" stroke="#4D3624" strokeWidth="10" strokeLinecap="round" />
          <line x1="-98" y1="71" x2="98" y2="71" stroke="#7A5A3E" strokeWidth="2.8" strokeLinecap="round" opacity="0.58" />
          {/* Golden branch-gripping talons */}
          {([-1, 1] as const).map((side) => (
            <g key={`owl-foot-${side}`} transform={`translate(${side * 22}, 66)`}>
              <path d={`M ${-side * 7} 2 L ${-side * 8} 12 M 0 2 L 0 13 M ${side * 7} 2 L ${side * 8} 12`} stroke={palette.accent} strokeWidth="4.2" strokeLinecap="round" />
            </g>
          ))}
          {/* Cozy tucked folded wings */}
          {([-1, 1] as const).map((side) => {
            const bone = side < 0 ? bones.limbL : bones.limbR;
            return (
              <g
                key={`owl-wing-${side}`}
                transform={`translate(${side * 52 * rig.torsoW}, ${-22 * rig.torsoH}) rotate(${bone.rot * 0.25})`}
              >
                <path
                  d={`M ${-side * 10} -4 C ${side * 26} 0 ${side * 34} 42 ${side * 16} 78 C ${side * 2} 84 ${-side * 6} 56 ${-side * 10} 22 Z`}
                  fill={palette.hair}
                  stroke={strokeCol}
                  strokeWidth={strokeW}
                  strokeLinejoin="round"
                />
                <path
                  d={`M ${side * 4} 16 C ${side * 18} 22 ${side * 20} 48 ${side * 10} 64`}
                  fill="none"
                  stroke={palette.accent}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  opacity="0.55"
                />
              </g>
            );
          })}
        </g>
      );
    }

    if (species.limbPlan === 'wings') {
      const isIbis = species.silhouette === 'ibis';
      return (
        <g>
          {/* Perched / Wading legs beneath avian body */}
          {([-1, 1] as const).map((side) => (
            <g key={`leg-${side}`} transform={`translate(${side * (isIbis ? 24 : 20)}, ${isIbis ? 52 : 56})`}>
              <line
                x1="0"
                y1="-6"
                x2={side * 2}
                y2={isIbis ? 32 : 16}
                stroke={isIbis ? '#20232A' : palette.accent}
                strokeWidth={isIbis ? 4.8 : 5.2}
                strokeLinecap="round"
              />
              <path
                d={`M ${side * -10} ${isIbis ? 33 : 17} L ${side * 2} ${isIbis ? 30 : 14} L ${side * 12} ${isIbis ? 34 : 18} M ${side * 2} ${isIbis ? 30 : 14} L ${side * 3} ${isIbis ? 37 : 21}`}
                fill="none"
                stroke={isIbis ? '#20232A' : palette.accent}
                strokeWidth={isIbis ? 3.8 : 4.2}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
          ))}
          {([-1, 1] as const).map((side) => {
            const bone = side < 0 ? bones.limbL : bones.limbR;
            return (
              <g
                key={`wing-${side}`}
                transform={`translate(${side * 44 * rig.torsoW}, ${-12 * rig.torsoH}) rotate(${bone.rot * 0.55}) scale(${rig.limbScale})`}
              >
                <path
                  d={`M 0 0 C ${side * 36} -8 ${side * 44} 34 ${side * 26} 60 C ${side * 10} 66 ${side * 2} 42 0 18 Z`}
                  fill={isIbis ? palette.primaryCloth : palette.skin}
                  stroke={strokeCol}
                  strokeWidth={strokeW}
                  strokeLinejoin="round"
                />
                {isIbis ? (
                  <path
                    d={`M ${side * 28} 44 Q ${side * 26} 62 ${side * 14} 58 Q ${side * 8} 46 ${side * 28} 44 Z`}
                    fill={palette.hair}
                  />
                ) : (
                  <path
                    d={`M ${side * 12} 14 C ${side * 28} 18 ${side * 30} 42 ${side * 20} 52`}
                    fill="none"
                    stroke={palette.hairHighlight}
                    strokeWidth="4"
                    strokeLinecap="round"
                    opacity="0.72"
                  />
                )}
              </g>
            );
          })}
        </g>
      );
    }

    if (species.limbPlan === 'tentacles') {
      return (
        <g>
          {([-1, 1] as const).map((side) => {
            const bone = side < 0 ? bones.limbL : bones.limbR;
            return (
              <g
                key={side}
                transform={`translate(${side * 52 * rig.torsoW * rig.limbSpread}, ${12 * rig.torsoH}) rotate(${bone.rot}) scale(${rig.limbScale})`}
              >
                <path
                  d={`M 0 0 Q ${side * 38} 16 ${side * 28} 48 Q ${side * 16} 66 ${side * 4} 48 Q ${side * 6} 26 0 18 Z`}
                  fill={palette.skinShadow}
                  stroke={strokeCol}
                  strokeWidth={strokeW * 0.85}
                />
              </g>
            );
          })}
        </g>
      );
    }

    if (isUnicorn) {
      return (
        <g data-testid="unicorn-legs">
          {([-1, 1] as const).map((side) => {
            const bone = side < 0 ? bones.limbL : bones.limbR;
            return (
              <g
                key={side}
                transform={`translate(${side * 48 * rig.torsoW}, ${-8 * rig.torsoH}) rotate(${bone.rot * 0.4}) scale(${rig.limbScale})`}
              >
                {/* Upper leg tucked seamlessly inside the torso shoulder */}
                <path
                  d={`M ${-side * 16} -10 C ${side * 16} -4 ${side * 32} 22 ${side * 28} 54 Q ${side * 16} 62 ${side * 2} 54 Q ${-side * 2} 24 ${-side * 16} -10 Z`}
                  fill={palette.skin}
                  stroke={strokeCol}
                  strokeWidth={strokeW}
                  strokeLinejoin="round"
                />
                {/* Soft lavender fetlock feathering */}
                <path
                  d={`M ${side * 5} 42 Q ${side * 15} 47 ${side * 25} 42`}
                  fill="none"
                  stroke={palette.hairHighlight}
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  opacity="0.82"
                />
                {/* Rounded golden hoof */}
                <path
                  d={`M ${side * 4} 49 Q ${side * 15} 46 ${side * 26} 49 Q ${side * 27} 58 ${side * 15} 59 Q ${side * 3} 58 ${side * 4} 49 Z`}
                  fill={palette.accent}
                  stroke={strokeCol}
                  strokeWidth={strokeW * 0.65}
                  strokeLinejoin="round"
                />
              </g>
            );
          })}
        </g>
      );
    }

    // Paws (with webbed variant for Platypus) or Arms
    const isPlatypus = species.silhouette === 'platypus';
    return (
      <g>
        {([-1, 1] as const).map((side) => {
          const bone = side < 0 ? bones.limbL : bones.limbR;
          const isPaws = species.limbPlan === 'paws';
          return (
            <g
              key={side}
              transform={`translate(${bone.x}, ${bone.y}) rotate(${bone.rot}) scale(${rig.limbScale})`}
            >
              {isPlatypus ? (
                <path
                  d={`M ${-side * 10} 26 Q ${side * 24} 20 ${side * 32} 44 Q ${side * 20} 50 ${side * 12} 44 Q ${side * 4} 50 ${-side * 6} 44 Q ${-side * 16} 48 ${-side * 16} 36 Z`}
                  fill={palette.hair}
                  stroke={strokeCol}
                  strokeWidth={strokeW * 0.9}
                  strokeLinejoin="round"
                />
              ) : (
                <>
                  <path
                    d={
                      isPaws
                        ? `M ${-side * 8} -8 Q ${side * 22} 8 ${side * 18} 44 Q ${side * 6} 56 ${-side * 12} 42 Z`
                        : `M ${-side * 6} -12 Q ${side * 24} 6 ${side * 26} 68 Q ${side * 10} 76 ${-side * 10} 66 Z`
                    }
                    fill={
                      isPaws
                        ? species.silhouette === 'cat'
                          ? palette.skin
                          : palette.hair
                        : palette.primaryCloth
                    }
                    stroke={strokeCol}
                    strokeWidth={strokeW}
                  />
                  {isPaws && (
                    <ellipse
                      cx={side * 5}
                      cy="40"
                      rx="10"
                      ry="7"
                      fill={
                        species.silhouette === 'cat'
                          ? palette.accent
                          : palette.skinShadow
                      }
                      opacity={species.silhouette === 'cat' ? 0.55 : 1}
                    />
                  )}
                </>
              )}
            </g>
          );
        })}
      </g>
    );
  };

  const renderCreatureEye = (socket: { id: string; x: number; y: number; r: number; side: -1 | 0 | 1 }) => {
    const pOffX = gazeX * socket.r * 0.28;
    const pOffY = gazeY * socket.r * 0.2;
    const openScale = Math.max(
      0.08,
      Math.min(1.3, pose.eyeOpen) * (1 - frame.blinkAmount * 0.94)
    );
    const irisR = socket.r * (species.eyeLayout === 'cyclops' ? 0.54 : 0.62);
    const pupilR = irisR * 0.52 * pose.pupilScale;

    return (
      <g key={socket.id} transform={`translate(${socket.x}, ${socket.y + eyeShiftY})`}>
        {species.eyeLayout === 'turret' && (
          <circle
            r={socket.r + 7}
            fill={palette.skin}
            stroke={strokeCol}
            strokeWidth={strokeW}
          />
        )}
        <g transform={`scale(1, ${openScale})`}>
          {isRobot && (
            <>
              <rect
                x={-socket.r * 1.18}
                y={-socket.r * 0.95}
                width={socket.r * 2.36}
                height={socket.r * 1.9}
                rx="6"
                fill={palette.accent}
                opacity={0.28 + coreShimmer * 0.34}
              />
              <rect
                x={-socket.r * 0.95}
                y={-socket.r * 0.68}
                width={socket.r * 1.9}
                height={socket.r * 1.36}
                rx="4.5"
                fill={palette.eyes}
              />
              <rect
                x={-socket.r * 0.55 + pOffX * 0.35}
                y={-socket.r * 0.35 + pOffY * 0.35}
                width={socket.r * 1.1}
                height={socket.r * 0.4}
                rx="2"
                fill="#FFFFFF"
                opacity="0.88"
              />
            </>
          )}
          {!isRobot && (
            <>
              <circle
                r={socket.r}
                fill={species.silhouette === 'blob' ? palette.hair : '#F6F8FB'}
                stroke={strokeCol}
                strokeWidth={isAbstract ? 0 : 1.5}
              />
              {species.silhouette === 'blob' ? (
                <>
                  <circle cx={pOffX * 0.6 - socket.r * 0.28} cy={pOffY * 0.6 - socket.r * 0.28} r={socket.r * 0.3} fill="#FFFFFF" opacity="0.92" />
                  <circle cx={pOffX * 0.6 + socket.r * 0.26} cy={pOffY * 0.6 + socket.r * 0.26} r={socket.r * 0.14} fill="#FFFFFF" opacity="0.65" />
                </>
              ) : (
                <>
                  {isVampire && (
                    <circle cx={pOffX} cy={pOffY} r={irisR + 3.5} fill={palette.eyes} opacity="0.32" />
                  )}
                  <circle cx={pOffX} cy={pOffY} r={irisR} fill={palette.eyes} />
                  <circle cx={pOffX} cy={pOffY} r={pupilR} fill="#12141B" />
                  <circle
                    cx={pOffX - irisR * 0.38}
                    cy={pOffY - irisR * 0.38}
                    r={Math.max(2, socket.r * 0.2)}
                    fill="#FFFFFF"
                    opacity="0.94"
                  />
                </>
              )}
            </>
          )}
        </g>

        {/* Emotion-driven expressive brow / eyelid arc */}
        <path
          d={`M ${-socket.r * 0.86} ${-socket.r - 3 + pose.browY * 0.55} Q 0 ${-socket.r - 7 + pose.browY * 0.55} ${socket.r * 0.86} ${-socket.r - 3 + pose.browY * 0.55}`}
          fill="none"
          stroke={species.faceMask ? palette.hairHighlight : palette.hair}
          strokeWidth={isAbstract ? 4.2 : 3.2}
          strokeLinecap="round"
          opacity={Math.min(1, Math.max(0, (Math.abs(pose.browLRot) - 1.5) / 5 + (Math.abs(pose.browY) - 0.8) / 3))}
          transform={`rotate(${socket.side < 0 ? pose.browLRot : socket.side > 0 ? pose.browRRot : 0})`}
        />
      </g>
    );
  };

  const renderMouth = () => {
    const strokeMouth = isVampire ? '#362430' : isFloating ? palette.accent : '#2A1A20';
    const breathArc =
      mouthMorph.breathPuff > 0.12 ? (
        <g aria-hidden="true" opacity={Math.min(0.65, mouthMorph.breathPuff * 0.85)}>
          <path
            d={`M ${mouthHalfW * 0.55} 2 Q ${mouthHalfW * 0.95} -3 ${mouthHalfW * 1.18} 3`}
            fill="none"
            stroke="#E6EEF9"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeDasharray="3 3"
          />
        </g>
      ) : null;

    if (mouthH > 2.5) {
      const cy = mouthH * 0.18 + mouthMorph.jawJitter;
      const rx = Math.max(8, mouthHalfW * 0.72);
      const ry = Math.max(3, mouthH * 0.56);

      if (mouthMorph.shapeKind === 'staccatoRect') {
        return (
          <g data-mouth-cadence={activeVoice.cadence} data-mouth-shape="staccatoRect">
            <rect
              x={-rx * 0.92}
              y={cy - ry * 0.78}
              width={rx * 1.84}
              height={ry * 1.56}
              rx={Math.max(2, ry * 0.25)}
              fill={isFloating ? palette.hair : '#4F1F28'}
              stroke={strokeMouth}
              strokeWidth={isAbstract ? 0 : 1.6}
            />
            <line
              x1={-rx * 0.65}
              y1={cy}
              x2={rx * 0.65}
              y2={cy}
              stroke={isFloating ? palette.accent : '#D9707B'}
              strokeWidth="2"
              strokeLinecap="round"
              opacity="0.72"
            />
            {breathArc}
          </g>
        );
      }

      if (mouthMorph.shapeKind === 'diamond') {
        return (
          <g data-mouth-cadence={activeVoice.cadence} data-mouth-shape="diamond">
            {mouthMorph.overtoneGlow > 0.1 && (
              <polygon
                points={`0,${cy - ry - 4} ${rx + 5},${cy} 0,${cy + ry + 4} ${-rx - 5},${cy}`}
                fill="none"
                stroke={palette.accent}
                strokeWidth="1.8"
                opacity={mouthMorph.overtoneGlow * 0.6}
              />
            )}
            <polygon
              points={`0,${cy - ry} ${rx},${cy} 0,${cy + ry} ${-rx},${cy}`}
              fill={isFloating ? palette.hair : '#4F1F28'}
              stroke={strokeMouth}
              strokeWidth={isAbstract ? 0 : 1.5}
              strokeLinejoin="round"
            />
            {breathArc}
          </g>
        );
      }

      if (mouthMorph.shapeKind === 'wetWave') {
        const w = mouthMorph.undulation * 4.2;
        return (
          <g data-mouth-cadence={activeVoice.cadence} data-mouth-shape="wetWave">
            <path
              d={`M ${-rx} ${cy} Q ${-rx * 0.45} ${cy - ry - w} 0 ${cy - ry * 0.6 + w * 0.6} Q ${rx * 0.45} ${cy - ry + w} ${rx} ${cy} Q ${rx * 0.45} ${cy + ry + w} 0 ${cy + ry * 0.85 - w * 0.5} Q ${-rx * 0.45} ${cy + ry - w} ${-rx} ${cy} Z`}
              fill={isFloating ? palette.hair : '#3D232A'}
              stroke={strokeMouth}
              strokeWidth={isAbstract ? 0 : 1.6}
            />
            <circle cx={-rx * 0.28} cy={cy - ry * 0.15 + w * 0.4} r="2.2" fill={palette.accent} opacity="0.65" />
            <circle cx={rx * 0.34} cy={cy + ry * 0.2 - w * 0.4} r="1.8" fill="#FFFFFF" opacity="0.55" />
            {breathArc}
          </g>
        );
      }

      if (mouthMorph.shapeKind === 'gulpArc') {
        return (
          <g data-mouth-cadence={activeVoice.cadence} data-mouth-shape="gulpArc">
            <ellipse
              cx="0"
              cy={cy + mouthMorph.gulpSwell * 2.2}
              rx={rx * (1 + mouthMorph.gulpSwell * 0.18)}
              ry={ry * (0.9 + mouthMorph.gulpSwell * 0.28)}
              fill={isFloating ? palette.hair : '#4F1F28'}
              stroke={strokeMouth}
              strokeWidth={isAbstract ? 0 : 1.6}
            />
            {!isFloating && (
              <ellipse
                cx="0"
                cy={cy + ry * 0.44}
                rx={Math.max(5, mouthHalfW * 0.42)}
                ry={Math.max(2.5, mouthH * 0.24)}
                fill="#D9707B"
              />
            )}
            {breathArc}
          </g>
        );
      }

      return (
        <g data-mouth-cadence={activeVoice.cadence} data-mouth-shape="ellipse">
          {mouthMorph.overtoneGlow > 0.2 && (
            <ellipse
              cx="0"
              cy={cy}
              rx={rx + 4}
              ry={ry + 3}
              fill="none"
              stroke={palette.accent}
              strokeWidth="1.6"
              opacity={mouthMorph.overtoneGlow * 0.5}
            />
          )}
          <ellipse
            cx="0"
            cy={cy}
            rx={rx}
            ry={ry}
            fill={isFloating ? palette.hair : '#4F1F28'}
            stroke={strokeMouth}
            strokeWidth={isAbstract ? 0 : 1.5}
          />
          {!isFloating && (
            <ellipse
              cx="0"
              cy={cy + mouthH * 0.24}
              rx={Math.max(5, mouthHalfW * 0.4)}
              ry={Math.max(2.5, mouthH * 0.22)}
              fill="#D9707B"
            />
          )}
          {breathArc}
        </g>
      );
    }

    if (species.mouthStyle === 'glowSlit') {
      return (
        <g>
          <path
            d={`M ${-mouthHalfW} 0 Q 0 ${smileCurve * 0.7} ${mouthHalfW} 0`}
            fill="none"
            stroke={palette.accent}
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          <path
            d={`M ${-mouthHalfW * 0.7} 0 Q 0 ${smileCurve * 0.5} ${mouthHalfW * 0.7} 0`}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="1.5"
            strokeLinecap="round"
            opacity="0.7"
          />
        </g>
      );
    }

    if (species.mouthStyle === 'geometric') {
      return (
        <polygon
          points={`${-mouthHalfW},0 0,${smileCurve * 0.9 + 5} ${mouthHalfW},0`}
          fill="none"
          stroke={palette.hairHighlight}
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
      );
    }

    if (species.mouthStyle === 'snout') {
      return (
        <g>
          <path
            d={`M ${-mouthHalfW * 0.85} 4 Q ${-mouthHalfW * 0.42} ${smileCurve * 0.7 + 4} 0 0 Q ${mouthHalfW * 0.42} ${smileCurve * 0.7 + 4} ${mouthHalfW * 0.85} 4`}
            fill="none"
            stroke={strokeMouth}
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        </g>
      );
    }

    // wideAmphibian / human
    return (
      <path
        d={`M ${-mouthHalfW} 0 Q 0 ${smileCurve} ${mouthHalfW} 0`}
        fill="none"
        stroke={strokeMouth}
        strokeWidth={species.mouthStyle === 'wideAmphibian' ? 3.2 : 2.6}
        strokeLinecap="round"
      />
    );
  };

  const svgStyle: React.CSSProperties | undefined =
    isPixel || colorCycle > 0.04
      ? {
          ...(isPixel ? { imageRendering: 'pixelated' as const } : {}),
          ...(colorCycle > 0.04 ? { filter: `hue-rotate(${Math.round(colorCycle * 220)}deg) saturate(${1 + colorCycle * 0.35})` } : {}),
        }
      : undefined;

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 400 400"
      className="h-full w-full select-none"
      role="img"
      aria-label={`${profile.name} (${species.name}) avatar in ${style} style`}
      style={svgStyle}
    >
      <defs>
        <radialGradient id="rf-sp-glow" cx="50%" cy="44%" r="54%">
          <stop offset="0%" stopColor={palette.accent} stopOpacity={Math.min(0.62, 0.18 + reactionGlow * 0.44)} />
          <stop offset="100%" stopColor={palette.background} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="rf-sp-skin" cx="42%" cy="32%" r="72%">
          <stop offset="0%" stopColor={palette.hairHighlight} stopOpacity="0.28" />
          <stop offset="48%" stopColor={palette.skin} />
          <stop offset="100%" stopColor={palette.skinShadow} />
        </radialGradient>
        <clipPath id="rf-sp-head-clip">
          <path d={headPath} />
        </clipPath>
        <clipPath id="rf-sp-torso-clip">
          <path d={torsoPath} />
        </clipPath>
      </defs>

      <circle cx="200" cy="196" r="196" fill="url(#rf-sp-glow)" />

      {/* Harmonic / bright pulse reaction ring */}
      {reactionGlow > 0.06 && (
        <g aria-hidden="true" data-testid="reaction-pulse-ring" className="pointer-events-none">
          <circle
            cx="200"
            cy={Math.min(280, bones.root.y - 38)}
            r={72 + reactionGlow * 96}
            fill="none"
            stroke={palette.accent}
            strokeWidth={3.2 - reactionGlow * 1.4}
            opacity={(1 - reactionGlow * 0.45) * 0.78}
          />
          <circle
            cx="200"
            cy={Math.min(280, bones.root.y - 38)}
            r={44 + reactionGlow * 64}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="1.6"
            opacity={(1 - reactionGlow * 0.5) * 0.62}
          />
        </g>
      )}

      {/* Grounded / hover shadow */}
      <ellipse
        cx={isCentaur ? 210 : 200}
        cy={isFloating ? 348 : isCentaur ? 378 : Math.min(378, bones.root.y + 62 * rig.torsoH)}
        rx={isFloating ? 54 - bones.torso.y * 0.65 : isCentaur ? 104 : 78 * rig.torsoW}
        ry={isFloating ? 11 : 14}
        fill="#05070B"
        opacity={isFloating ? 0.32 : 0.42}
      />

      <g shapeRendering={isPixel ? 'crispEdges' : undefined}>
        <g transform={`translate(${bones.root.x}, ${bones.root.y})`}>
          {/* Vampire layered translucent shadow trail afterimages */}
          {isVampire && (
            <g aria-hidden="true" data-testid="vampire-shadow-trail" className="pointer-events-none">
              <g transform={`translate(${bones.torso.x * 0.5 - 24 - coreShimmer * 14}, ${bones.torso.y + 4})`} opacity={0.18 + coreShimmer * 0.14}>
                <path d={torsoPath} fill="#1A0E24" />
              </g>
              <g transform={`translate(${bones.torso.x * 0.25 - 46 - coreShimmer * 22}, ${bones.torso.y + 10})`} opacity={0.1 + coreShimmer * 0.1}>
                <path d={torsoPath} fill="#2A0F22" />
              </g>
              <g transform={`translate(${bones.torso.x * 0.75 + 16 + coreShimmer * 8}, ${bones.torso.y + 2})`} opacity={0.12 + coreShimmer * 0.08}>
                <path d={torsoPath} fill="#1A0E24" />
              </g>
            </g>
          )}

          {/* Bat sonar-ping concentric echolocation rings */}
          {isBat && (reactionGlow > 0.04 || coreShimmer > 0.1) && (
            <g aria-hidden="true" data-testid="bat-sonar-rings" className="pointer-events-none">
              {[0, 1, 2].map((i) => {
                const wave = ((mouthTimeMs * 0.0014 + i * 0.33) % 1);
                return (
                  <circle
                    key={i}
                    cx="0"
                    cy={-68}
                    r={44 + wave * 112}
                    fill="none"
                    stroke={palette.accent}
                    strokeWidth="2.4"
                    opacity={(1 - wave) * (0.28 + Math.max(reactionGlow, coreShimmer) * 0.52)}
                  />
                );
              })}
            </g>
          )}

          {/* Phoenix radiant solar halo ring behind shoulders & crest */}
          {isPhoenix && (
            <g aria-hidden="true" data-testid="phoenix-solar-halo" className="pointer-events-none" opacity={0.48 + coreShimmer * 0.38}>
              <circle cx="0" cy={-62} r={86 + orbPulse * 14} fill="none" stroke={palette.accent} strokeWidth="3.2" strokeDasharray="14 8" />
              <circle cx="0" cy={-62} r={104 + orbPulse * 18} fill="none" stroke={palette.primaryCloth} strokeWidth="1.6" opacity="0.55" />
            </g>
          )}

          {/* Octopus playful ink-puff cloud rings */}
          {isOctopus && sporeRelease > 0.04 && (
            <g aria-hidden="true" data-testid="octopus-ink-puff" className="pointer-events-none" opacity={Math.sin(Math.min(1, sporeRelease) * Math.PI) * 0.85}>
              <circle cx={-34 - sporeRelease * 28} cy={18 + sporeRelease * 24} r={14 + sporeRelease * 18} fill="#2A1C46" />
              <circle cx={38 + sporeRelease * 26} cy={22 + sporeRelease * 20} r={12 + sporeRelease * 16} fill="#362259" />
              <circle cx={0} cy={38 + sporeRelease * 28} r={16 + sporeRelease * 18} fill="#1E1336" opacity="0.82" />
            </g>
          )}

          <g
            transform={`translate(${bones.torso.x}, ${bones.torso.y}) rotate(${bones.torso.rot}) scale(${bones.torso.scaleX}, ${bones.torso.scaleY})`}
          >
            {/* Optional floating orbit ring + Aether Orb pulse resonance */}
            {showOrbitRing && (
              <g transform={`rotate(${bones.appendage.rot})`} opacity={0.45 + coreShimmer * 0.35}>
                <ellipse
                  rx={106 * rig.torsoW * (1 + orbPulse * 0.45)}
                  ry={24 * rig.torsoH * (1 + orbPulse * 0.45)}
                  fill="none"
                  stroke={palette.accent}
                  strokeWidth={2 + coreShimmer * 1.1}
                  strokeDasharray="8 6"
                />
              </g>
            )}
            {species.silhouette === 'orb' && (orbPulse > 0.02 || coreShimmer > 0.04) && (
              <circle
                cx="0"
                cy={-28 * rig.torsoH}
                r={76 * rig.torsoW * (1 + Math.abs(orbPulse) * 0.9)}
                fill="none"
                stroke={palette.accent}
                strokeWidth="2.2"
                opacity={Math.min(0.65, Math.abs(orbPulse) * 1.8 + coreShimmer * 0.35)}
              />
            )}

            {/* Aura & Back props layered behind body */}
            <PropsSvgLayer slot="aura" profile={profile} species={species} frame={frame} />
            <PropsSvgLayer slot="back" profile={profile} species={species} frame={frame} />

            {/* LAYER 1: Body (Tail + Limbs + Torso) */}
            {layers.body.visible && (
              <g opacity={layers.body.opacity}>
                {renderTail()}
                {renderLimbs()}
                {isVampire && (
                  <>
                    {/* Dramatic high-collared crimson-lined cape framing neck and pale face */}
                    <path
                      d="M -78 -36 L -74 -128 L -22 -74 L 22 -74 L 74 -128 L 78 -36 L 48 -18 L -48 -18 Z"
                      fill={palette.primaryCloth}
                      stroke={strokeCol}
                      strokeWidth={strokeW * 0.9}
                      strokeLinejoin="round"
                    />
                    <path
                      d="M -66 -40 L -62 -112 L -18 -70 L 18 -70 L 62 -112 L 66 -40 Z"
                      fill={palette.secondaryCloth}
                    />
                  </>
                )}
                <path
                  d={torsoPath}
                  fill={
                    isCentaur
                      ? palette.skinShadow
                      : isJellyfish
                        ? palette.primaryCloth
                        : style === 'realistic'
                          ? 'url(#rf-sp-skin)'
                          : palette.primaryCloth
                  }
                  fillOpacity={isJellyfish ? 0.34 : 1}
                  stroke={strokeCol}
                  strokeWidth={isJellyfish ? strokeW * 0.65 : strokeW}
                  strokeLinejoin="round"
                />
                {isMoth && (
                  <g>
                    {/* Fluffy cream moth thorax ruff */}
                    <ellipse cx="0" cy="-38" rx="44" ry="18" fill={palette.skin} stroke={strokeCol} strokeWidth={strokeW * 0.75} />
                    <ellipse cx="-24" cy="-36" rx="14" ry="12" fill={palette.hairHighlight} opacity="0.82" />
                    <ellipse cx="24" cy="-36" rx="14" ry="12" fill={palette.hairHighlight} opacity="0.82" />
                    <ellipse cx="0" cy="-32" rx="18" ry="11" fill={palette.hairHighlight} opacity="0.85" />
                  </g>
                )}
                {isCentaur && (
                  <g data-testid="centaur-rider-torso">
                    {/* Upright woodland ranger human torso seamlessly joining chestnut horse barrel at x = -24 */}
                    <rect x="-48" y="-82" width="48" height="68" rx="14" fill={palette.primaryCloth} stroke={strokeCol} strokeWidth={strokeW * 0.9} />
                    <line x1="-42" y1="-78" x2="-6" y2="-18" stroke={palette.hair} strokeWidth="6" strokeLinecap="round" opacity="0.82" />
                    <rect x="-52" y="-22" width="56" height="10" rx="5" fill={palette.hair} stroke={strokeCol} strokeWidth={strokeW * 0.6} />
                    <circle cx="-24" cy="-17" r="4.5" fill={palette.accent} />
                    {/* Human ranger arms with tunic sleeves */}
                    <path d="M -48 -70 C -66 -54 -68 -26 -58 -10" fill="none" stroke={palette.skin} strokeWidth="10" strokeLinecap="round" />
                    <path d="M -48 -70 C -58 -62 -62 -52 -62 -44" fill="none" stroke={palette.primaryCloth} strokeWidth="13" strokeLinecap="round" />
                    <path d="M 0 -70 C 18 -54 22 -30 14 -14" fill="none" stroke={palette.skin} strokeWidth="10" strokeLinecap="round" />
                    <path d="M 0 -70 C 10 -62 14 -52 15 -44" fill="none" stroke={palette.primaryCloth} strokeWidth="13" strokeLinecap="round" />
                    {/* Human neck */}
                    <rect x="-32" y="-96" width="16" height="20" rx="6" fill={palette.skin} />
                  </g>
                )}
                {isRobot && (
                  <g data-testid="robot-chassis-details">
                    {/* Neck piston */}
                    <rect x="-12" y="-66" width="24" height="18" rx="3" fill={palette.hair} stroke={strokeCol} strokeWidth="1.6" />
                    {/* Corner bolts */}
                    {[[-46, -42], [46, -42], [-46, 38], [46, 38]].map(([bx, by], i) => (
                      <circle key={i} cx={bx} cy={by} r="3.6" fill={palette.skinShadow} stroke={palette.hair} strokeWidth="1.2" />
                    ))}
                    {/* Chest diagnostic power-core bars */}
                    <rect x="-34" y="-22" width="68" height="38" rx="6" fill={palette.hair} stroke={palette.skinShadow} strokeWidth="2" />
                    {[-22, -6, 10, 26].map((mx, i) => (
                      <rect
                        key={i}
                        x={mx - 4}
                        y={-12 + (i % 2 === 0 ? 0 : 6)}
                        width="8"
                        height={20 - (i % 2 === 0 ? 0 : 6)}
                        rx="2"
                        fill={palette.accent}
                        opacity={0.55 + coreShimmer * 0.4}
                      />
                    ))}
                    {/* Twin hydraulic shoulder steam valves + puffs */}
                    {([-1, 1] as const).map((side) => (
                      <g key={side} transform={`translate(${side * 58}, -52)`}>
                        <rect x="-7" y="-12" width="14" height="16" rx="3" fill={palette.hair} stroke={palette.skinShadow} strokeWidth="1.6" />
                        {(sporeRelease > 0.04 || throatPulse > 0.35) && (
                          <g aria-hidden="true" data-testid="robot-steam-puff" opacity={Math.max(sporeRelease, throatPulse * 0.65) * 0.85}>
                            <circle cx={side * (8 + sporeRelease * 12)} cy={-22 - sporeRelease * 24} r={7 + sporeRelease * 8} fill="#E6F4FF" />
                            <circle cx={side * (2 + sporeRelease * 8)} cy={-36 - sporeRelease * 32} r={5 + sporeRelease * 6} fill="#FFFFFF" opacity="0.72" />
                          </g>
                        )}
                      </g>
                    ))}
                  </g>
                )}
                {isVampire && (
                  <g>
                    {/* Crisp ivory shirt V and glowing ruby cravat brooch */}
                    <path d="M -22 -42 L 0 18 L 22 -42 Z" fill={palette.skin} />
                    <polygon points="0,-24 11,-6 0,12 -11,-6" fill={palette.accent} stroke={palette.hair} strokeWidth="2" />
                    <circle cx="-3" cy="-10" r="2.5" fill="#FFFFFF" opacity="0.68" />
                  </g>
                )}
                {isUnicorn && (
                  <g>
                    {/* Flowing pastel unicorn mane behind neck */}
                    <path
                      d="M -38 -62 C -74 -52 -82 -14 -68 24 C -54 12 -46 0 -36 -18 Z"
                      fill={palette.hair}
                      stroke={strokeCol}
                      strokeWidth={strokeW * 0.7}
                      strokeLinejoin="round"
                    />
                    <path
                      d="M -42 -48 C -64 -38 -68 -10 -58 14"
                      fill="none"
                      stroke="#F5B8E1"
                      strokeWidth="6"
                      strokeLinecap="round"
                      opacity="0.86"
                    />
                  </g>
                )}
                <g clipPath="url(#rf-sp-torso-clip)">
                  {species.bellyPatch && (
                    <ellipse
                      cx="0"
                      cy={18 * rig.torsoH}
                      rx={38 * rig.torsoW}
                      ry={42 * rig.torsoH}
                      fill={isUnicorn ? '#F6EEFF' : isOwl || isKitsune ? palette.hairHighlight : palette.accent}
                      opacity={isUnicorn || isOwl || isKitsune ? '0.9' : '0.78'}
                    />
                  )}
                  {isDragon && (
                    <g stroke={palette.skinShadow} strokeWidth="2.6" strokeLinecap="round" opacity="0.58">
                      <path d="M -26 -4 Q 0 4 26 -4" fill="none" />
                      <path d="M -30 14 Q 0 22 30 14" fill="none" />
                      <path d="M -26 32 Q 0 40 26 32" fill="none" />
                      <path d="M -20 48 Q 0 54 20 48" fill="none" />
                    </g>
                  )}
                  {isOwl && (
                    <g fill="none" stroke={palette.skinShadow} strokeWidth="2.8" strokeLinecap="round" opacity="0.55">
                      <path d="M -22 2 Q -12 10 -2 2 M 2 2 Q 12 10 22 2" />
                      <path d="M -28 20 Q -16 28 -4 20 M -4 20 Q 8 28 20 20" />
                      <path d="M -20 38 Q -8 46 4 38 M 4 38 Q 16 46 28 38" />
                    </g>
                  )}
                  {isPhoenix && (
                    <g fill="none" stroke={palette.hairHighlight} strokeWidth="3.2" strokeLinecap="round" opacity="0.65">
                      <path d="M -18 -2 Q 0 12 18 -2" />
                      <path d="M -22 18 Q 0 32 22 18" />
                      <path d="M -16 38 Q 0 48 16 38" />
                    </g>
                  )}
                  {species.spots && !isJellyfish && !isOwl && !isOctopus && (
                    <g fill={palette.skinShadow} opacity="0.45">
                      <circle cx={-34 * rig.torsoW} cy={-8 * rig.torsoH} r="9" />
                      <circle cx={38 * rig.torsoW} cy={14 * rig.torsoH} r="7" />
                      <circle cx={-26 * rig.torsoW} cy={32 * rig.torsoH} r="6" />
                    </g>
                  )}
                  {species.stripes && !isRobot && (
                    <g stroke={palette.hair} strokeWidth="6" strokeLinecap="round" opacity="0.38">
                      <line x1={-28 * rig.torsoW} y1={-8 * rig.torsoH} x2={28 * rig.torsoW} y2={-8 * rig.torsoH} />
                      <line x1={-22 * rig.torsoW} y1={14 * rig.torsoH} x2={22 * rig.torsoW} y2={14 * rig.torsoH} />
                    </g>
                  )}
                  {isCentaur && (
                    <ellipse cx="14" cy="24" rx="54" ry="18" fill={palette.hairHighlight} opacity="0.32" />
                  )}
                  {species.silhouette === 'blob' && (
                    <path
                      d={`M ${-58 * rig.torsoW} ${-8 * rig.torsoH + oozeWave * 6} Q 0 ${-24 * rig.torsoH - oozeWave * 8} ${58 * rig.torsoW} ${-8 * rig.torsoH + oozeWave * 6}`}
                      fill="none"
                      stroke="#FFFFFF"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      opacity={0.18 + Math.abs(oozeWave) * 0.28}
                    />
                  )}
                </g>
                {isKitsune && (
                  <g data-testid="kitsune-neck-ruff">
                    {/* Fluffy cream shrine-fox neck ruff layered cleanly over chest */}
                    <path
                      d="M -46 -42 Q -36 -10 -18 -20 Q 0 2 18 -20 Q 36 -10 46 -42 Q 24 -28 0 -30 Q -24 -28 -46 -42 Z"
                      fill={palette.hairHighlight}
                      stroke={strokeCol}
                      strokeWidth={strokeW * 0.78}
                      strokeLinejoin="round"
                    />
                  </g>
                )}
                {/* Moss Slime / Jellyfish bubbles & Unicorn/Moth sparkles */}
                {(species.silhouette === 'blob' || isJellyfish) && (
                  <g aria-hidden="true" className="pointer-events-none">
                    {bubblePop > 0.04 && (
                      <g opacity={Math.sin(Math.min(1, bubblePop) * Math.PI) * 0.92}>
                        <circle
                          cx={32 * rig.torsoW}
                          cy={-26 * rig.torsoH - bubblePop * 28}
                          r={4.5 + bubblePop * 6.5}
                          fill={palette.accent}
                          fillOpacity="0.28"
                          stroke="#FFFFFF"
                          strokeWidth="1.4"
                        />
                        <circle
                          cx={-28 * rig.torsoW}
                          cy={-18 * rig.torsoH - bubblePop * 18}
                          r={3 + bubblePop * 4}
                          fill={palette.accent}
                          fillOpacity="0.22"
                          stroke="#FFFFFF"
                          strokeWidth="1.1"
                        />
                      </g>
                    )}
                    {sporeRelease > 0.04 && species.silhouette === 'blob' && (
                      <g opacity={Math.sin(Math.min(1, sporeRelease) * Math.PI) * 0.9}>
                        <circle cx={-42 * rig.torsoW - sporeRelease * 14} cy={-38 * rig.torsoH - sporeRelease * 36} r="3" fill={palette.hairHighlight} />
                        <circle cx={-12 * rig.torsoW + sporeRelease * 10} cy={-54 * rig.torsoH - sporeRelease * 42} r="2.4" fill={palette.accent} />
                        <circle cx={24 * rig.torsoW + sporeRelease * 16} cy={-44 * rig.torsoH - sporeRelease * 34} r="2.8" fill="#FFFFFF" />
                        <circle cx={46 * rig.torsoW + sporeRelease * 8} cy={-24 * rig.torsoH - sporeRelease * 28} r="2.1" fill={palette.hairHighlight} />
                      </g>
                    )}
                  </g>
                )}
                {/* Kitsune floating foxfire wisps (kitsune-bi) */}
                {isKitsune && (
                  <g aria-hidden="true" data-testid="kitsune-foxfire" className="pointer-events-none">
                    {[
                      { x: -94, y: -38 - Math.sin(mouthTimeMs * 0.003) * 8 },
                      { x: 94, y: -56 - Math.cos(mouthTimeMs * 0.0028) * 8 },
                    ].map((w, i) => (
                      <g key={i} transform={`translate(${w.x}, ${w.y})`} opacity={0.72 + coreShimmer * 0.28}>
                        <circle r={11 + coreShimmer * 5} fill={palette.accent} opacity="0.28" />
                        <path d="M 0 -11 Q 8 -1 0 9 Q -8 -1 0 -11 Z" fill={palette.accent} />
                        <circle cy="1" r="3.2" fill="#FFF9DE" />
                      </g>
                    ))}
                  </g>
                )}
                {/* Dragon & Phoenix rising ember sparks */}
                {(isDragon || isPhoenix) && (
                  <g aria-hidden="true" data-testid="ember-sparks" className="pointer-events-none" opacity={0.45 + Math.max(sporeRelease, coreShimmer) * 0.52}>
                    <circle cx={-66 - sporeRelease * 12} cy={-46 - ((mouthTimeMs * 0.03) % 44)} r="3.4" fill={palette.accent} />
                    <circle cx={68 + sporeRelease * 14} cy={-38 - (((mouthTimeMs * 0.026) + 20) % 48)} r="2.8" fill={palette.hairHighlight} />
                    <circle cx={-28 + sporeRelease * 10} cy={-78 - (((mouthTimeMs * 0.034) + 12) % 42)} r="2.4" fill="#FFBE55" />
                  </g>
                )}
              </g>
            )}

            {/* Scarf / Collar Pin clothing overlay */}
            {layers.clothing.visible && (
              <g opacity={layers.clothing.opacity}>
                {accessory === 'scarf' && (
                  <g>
                    <path
                      d={`M ${-42 * rig.torsoW} ${-38 * rig.torsoH} Q 0 ${-16 * rig.torsoH} ${42 * rig.torsoW} ${-38 * rig.torsoH} L ${36 * rig.torsoW} ${-16 * rig.torsoH} Q 0 ${2 * rig.torsoH} ${-36 * rig.torsoW} ${-16 * rig.torsoH} Z`}
                      fill={palette.accent}
                      stroke={strokeCol}
                      strokeWidth={strokeW * 0.6}
                    />
                    <path
                      d={`M 12 ${-16 * rig.torsoH} L 30 ${-14 * rig.torsoH} L 28 ${24 * rig.torsoH} Q 19 ${29 * rig.torsoH} 10 ${24 * rig.torsoH} Z`}
                      fill={palette.accent}
                      stroke={strokeCol}
                      strokeWidth={strokeW * 0.6}
                    />
                  </g>
                )}
                {accessory === 'collarPin' && (
                  <circle cx={26 * rig.torsoW} cy={-6 * rig.torsoH} r="7.5" fill={palette.accent} stroke={palette.hair} strokeWidth="2" />
                )}
              </g>
            )}

            {/* Neck / Collar prop */}
            <PropsSvgLayer slot="neck" profile={profile} species={species} frame={frame} />

            {/* Held / Orbit hand prop */}
            <PropsSvgLayer slot="hand" profile={profile} species={species} frame={frame} />

            {/* Head Bone Group (centaur shifts upright human head to x=-24 to match rider & prop anchors) */}
            <g
              transform={`translate(${bones.head.x}, ${bones.head.y}) rotate(${bones.head.rot}) scale(${bones.head.scaleX}, ${bones.head.scaleY})`}
            >
              <g transform={centaurHeadShiftX ? `translate(${centaurHeadShiftX}, 0)` : undefined}>
                {/* Ears / Antennae / Fins / Horns behind head */}
                {layers.body.visible && (
                  <g opacity={layers.body.opacity}>
                    {renderEar(-1)}
                    {renderEar(1)}
                  </g>
                )}

                {/* Unicorn signature spiraled golden horn + animated spiraling glow */}
                {isUnicorn && (
                  <g data-testid="unicorn-spiral-horn">
                    <path
                      d="M -11 -44 L 0 -116 L 11 -44 Z"
                      fill={palette.accent}
                      stroke={strokeCol}
                      strokeWidth={strokeW * 0.7}
                      strokeLinejoin="round"
                    />
                    <path
                      d="M -9 -56 L 8 -62 M -7 -72 L 6 -78 M -5 -88 L 4 -94 M -2 -102 L 2 -105"
                      stroke="#FFF6D6"
                      strokeWidth="2.8"
                      strokeLinecap="round"
                    />
                    {/* Animated spiraling glow aura around the horn */}
                    <path
                      d={`M -16 -52 C 20 -60 -18 -76 16 -84 C -14 -92 12 -104 0 -118`}
                      fill="none"
                      stroke="#FFE99A"
                      strokeWidth={3.6 + coreShimmer * 2}
                      strokeLinecap="round"
                      strokeDasharray="16 10"
                      strokeDashoffset={-Math.round((mouthTimeMs * 0.04) % 26)}
                      opacity={0.55 + coreShimmer * 0.42}
                    />
                    <circle cx="0" cy="-116" r={10 + coreShimmer * 7} fill="#FFF2B8" opacity={0.28 + coreShimmer * 0.42} />
                    <circle cx="0" cy="-116" r="3.6" fill="#FFFFFF" opacity="0.96" />
                    <circle cx={-16 - coreShimmer * 5} cy="-90" r="2.8" fill="#F5B8E1" opacity={0.5 + coreShimmer * 0.45} />
                    <circle cx={15 + coreShimmer * 5} cy="-76" r="2.4" fill="#A5E5FF" opacity={0.5 + coreShimmer * 0.45} />
                  </g>
                )}

                {/* LAYER 2: Head / Face */}
                {layers.face.visible && (
                  <g opacity={layers.face.opacity}>
                    {isJellyfish && (
                      <>
                        {/* Translucent bioluminescent inner mantle dome */}
                        <path
                          d={`M ${-48 * rig.headW} 14 C ${-48 * rig.headW} -48 ${48 * rig.headW} -48 ${48 * rig.headW} 14 Q 0 28 ${-48 * rig.headW} 14 Z`}
                          fill={palette.accent}
                          opacity={0.34 + coreShimmer * 0.32}
                        />
                      </>
                    )}
                    <path
                      d={headPath}
                      fill={
                        isJellyfish
                          ? palette.skin
                          : style === 'realistic'
                            ? 'url(#rf-sp-skin)'
                            : palette.skin
                      }
                      fillOpacity={isJellyfish ? 0.62 : 1}
                      stroke={strokeCol}
                      strokeWidth={strokeW}
                      strokeLinejoin="round"
                    />

                    {/* Robot CRT dark glass visor bezel */}
                    {isRobot && (
                      <rect
                        x={-46 * rig.headW}
                        y={-28 * rig.headH}
                        width={92 * rig.headW}
                        height={46 * rig.headH}
                        rx="9"
                        fill={palette.hair}
                        stroke={palette.skinShadow}
                        strokeWidth="2.4"
                      />
                    )}

                    <g clipPath="url(#rf-sp-head-clip)">
                      {/* Geometric facet shadow */}
                      {(species.silhouette === 'triangle' ||
                        species.silhouette === 'diamond' ||
                        species.silhouette === 'crystal' ||
                        isAbstract) && (
                        <rect
                          x="0"
                          y={-120 * rig.headH}
                          width={140 * rig.headW}
                          height={240 * rig.headH}
                          fill={palette.skinShadow}
                          opacity="0.28"
                        />
                      )}

                      {/* Signature Raccoon / Critter Bandit Mask */}
                      {species.faceMask && (
                        <path
                          d={`M ${-56 * rig.headW} ${rig.eyeY + 2} Q ${-28 * rig.headW} ${rig.eyeY - 22} 0 ${rig.eyeY - 8} Q ${28 * rig.headW} ${rig.eyeY - 22} ${56 * rig.headW} ${rig.eyeY + 2} Q ${40 * rig.headW} ${rig.eyeY + 22} 0 ${rig.eyeY + 8} Q ${-40 * rig.headW} ${rig.eyeY + 22} ${-56 * rig.headW} ${rig.eyeY + 2} Z`}
                          fill={palette.hair}
                          opacity="0.88"
                        />
                      )}

                      {/* Jellyfish translucent bell spots */}
                      {isJellyfish && (
                        <g fill="#FFFFFF" opacity="0.48">
                          <circle cx={-34 * rig.headW} cy={-26 * rig.headH} r="6" />
                          <circle cx={38 * rig.headW} cy={-22 * rig.headH} r="4.5" />
                          <circle cx={12 * rig.headW} cy={-44 * rig.headH} r="3.5" />
                        </g>
                      )}

                      {/* Octopus bioluminescent shimmering mantle spots */}
                      {isOctopus && (
                        <g fill={palette.accent} opacity={0.55 + coreShimmer * 0.42}>
                          <circle cx={-28 * rig.headW} cy={-36 * rig.headH} r="6.5" />
                          <circle cx={26 * rig.headW} cy={-40 * rig.headH} r="5.5" />
                          <circle cx={-6 * rig.headW} cy={-50 * rig.headH} r="4" />
                          <circle cx={38 * rig.headW} cy={-16 * rig.headH} r="4.2" fill={palette.hairHighlight} />
                        </g>
                      )}

                      {/* Owl iconic heart-shaped pale facial disc */}
                      {isOwl && (
                        <path
                          d={`M 0 -22 C ${-22 * rig.headW} -48 ${-58 * rig.headW} -28 ${-48 * rig.headW} 14 C ${-40 * rig.headW} 38 ${-16 * rig.headW} 40 0 30 C ${16 * rig.headW} 40 ${40 * rig.headW} 38 ${48 * rig.headW} 14 C ${58 * rig.headW} -28 ${22 * rig.headW} -48 0 -22 Z`}
                          fill={palette.hairHighlight}
                          stroke={palette.hair}
                          strokeWidth="2.4"
                          strokeLinejoin="round"
                        />
                      )}

                      {/* Kitsune crimson shrine forehead diamond marking */}
                      {isKitsune && (
                        <g>
                          <polygon points="0,-38 7,-26 0,-14 -7,-26" fill={palette.primaryCloth} />
                          <polygon points="-22,-32 -14,-24 -20,-20" fill={palette.primaryCloth} opacity="0.82" />
                          <polygon points="22,-32 14,-24 20,-20" fill={palette.primaryCloth} opacity="0.82" />
                        </g>
                      )}

                      {/* Head spots */}
                      {species.spots && !isJellyfish && !isMoth && !isOwl && !isOctopus && (
                        <g fill={palette.skinShadow} opacity="0.45">
                          <circle cx={-34 * rig.headW} cy={-26 * rig.headH} r="7.5" />
                          <circle cx={28 * rig.headW} cy={-32 * rig.headH} r="5.5" />
                        </g>
                      )}

                      {/* Iconic coral parrot cheek patches */}
                      {species.silhouette === 'bird' && (
                        <g fill={palette.accent} opacity="0.86">
                          <circle cx={-34 * rig.headW} cy={rig.eyeY + 22} r="10.5" />
                          <circle cx={34 * rig.headW} cy={rig.eyeY + 22} r="10.5" />
                        </g>
                      )}

                      {/* Swept hair for Centaur ranger */}
                      {isCentaur && (
                        <path
                          d="M -46 -20 C -44 -58 44 -58 46 -20 Q 28 -36 0 -28 Q -28 -38 -46 -20 Z"
                          fill={palette.hair}
                        />
                      )}

                      {/* Slicked widow's-peak hair for Vampire */}
                      {isVampire && (
                        <path
                          d="M -52 -16 C -50 -62 50 -62 52 -16 Q 28 -44 10 -34 L 0 -18 L -10 -34 Q -28 -44 -52 -16 Z"
                          fill={palette.hair}
                        />
                      )}

                      {/* Pastel forelock mane for Unicorn */}
                      {isUnicorn && (
                        <path
                          d="M -46 -18 C -36 -54 18 -56 44 -20 Q 14 -32 -8 -18 Q -24 -30 -46 -18 Z"
                          fill={palette.hair}
                        />
                      )}

                      {/* Cheek blush */}
                      {pose.cheekTint > 0.14 && !isRobot && (
                        <g opacity={pose.cheekTint * 0.48}>
                          <ellipse cx={-34 * rig.headW} cy={rig.mouthY - 4} rx="11" ry="6" fill={pose.browLRot > 10 ? '#D94D4D' : '#EE7E85'} />
                          <ellipse cx={34 * rig.headW} cy={rig.mouthY - 4} rx="11" ry="6" fill={pose.browLRot > 10 ? '#D94D4D' : '#EE7E85'} />
                        </g>
                      )}

                      {/* Specular sheen for smooth creatures */}
                      {!isAbstract && !isRobot && (
                        <ellipse
                          cx={-18 * rig.headW}
                          cy={-28 * rig.headH}
                          rx={isJellyfish ? 24 * rig.headW : 14 * rig.headW}
                          ry={isJellyfish ? 9 * rig.headH : 6.5 * rig.headH}
                          fill="#FFFFFF"
                          opacity={isJellyfish ? '0.58' : species.silhouette === 'blob' ? '0.42' : '0.18'}
                          transform={`rotate(-18 ${-18 * rig.headW} ${-28 * rig.headH})`}
                        />
                      )}
                    </g>
                  </g>
                )}

              {/* Snout / Muzzle / Beak */}
              {layers.face.visible && species.snoutType !== 'none' && species.snoutType !== 'human' && (
                <g
                  opacity={layers.face.opacity}
                  transform={`translate(${bones.snout.x}, ${bones.snout.y}) scale(${bones.snout.scaleX}, ${bones.snout.scaleY})`}
                >
                  {species.snoutType === 'muzzle' && (
                    <>
                      <ellipse cx="0" cy="4" rx="26" ry="18" fill={isDragon ? palette.skin : palette.hairHighlight} stroke={isDragon ? strokeCol : undefined} strokeWidth={isDragon ? strokeW * 0.72 : undefined} />
                      {isDragon ? (
                        <g>
                          <ellipse cx="-9" cy="-2" rx="3.4" ry="4.5" fill={palette.hair} />
                          <ellipse cx="9" cy="-2" rx="3.4" ry="4.5" fill={palette.hair} />
                          {sporeRelease > 0.04 && (
                            <g opacity={sporeRelease * 0.85}>
                              <circle cx={-12 - sporeRelease * 10} cy={-8 - sporeRelease * 18} r={4 + sporeRelease * 5} fill="#FFCC70" />
                              <circle cx={12 + sporeRelease * 10} cy={-8 - sporeRelease * 18} r={4 + sporeRelease * 5} fill="#FFCC70" />
                            </g>
                          )}
                        </g>
                      ) : (
                        <>
                          <ellipse cx="0" cy="-4" rx="10" ry="6.5" fill={palette.hair} />
                          <ellipse cx="-2" cy="-6" rx="3" ry="1.8" fill="#FFFFFF" opacity="0.55" />
                        </>
                      )}
                    </>
                  )}
                  {species.snoutType === 'catMuzzle' && (
                    <g>
                      {/* Soft cheeks & whiskers (omit whiskers on bat for crisp nocturnal snout) */}
                      <ellipse cx="-10" cy="4" rx="13" ry="10" fill={palette.hairHighlight} opacity="0.88" />
                      <ellipse cx="10" cy="4" rx="13" ry="10" fill={palette.hairHighlight} opacity="0.88" />
                      {!isBat && (
                        <g stroke={palette.hair} strokeWidth="1.9" strokeLinecap="round" opacity="0.62">
                          <line x1="-22" y1="2" x2="-52" y2="-4" />
                          <line x1="-24" y1="7" x2="-54" y2="8" />
                          <line x1="-21" y1="12" x2="-48" y2="18" />
                          <line x1="22" y1="2" x2="52" y2="-4" />
                          <line x1="24" y1="7" x2="54" y2="8" />
                          <line x1="21" y1="12" x2="48" y2="18" />
                        </g>
                      )}
                      {/* Cute triangular nose */}
                      <path
                        d="M -7 -5 Q 0 -9 7 -5 Q 4 2 0 4 Q -4 2 -7 -5 Z"
                        fill={isKitsune ? '#2A1718' : palette.accent}
                        stroke={strokeCol}
                        strokeWidth={strokeW * 0.55}
                      />
                    </g>
                  )}
                  {species.snoutType === 'bill' && (
                    <g>
                      <path
                        d="M -30 -4 C -32 -14 32 -14 30 -4 C 36 16 24 26 0 26 C -24 26 -36 16 -30 -4 Z"
                        fill={palette.hair}
                        stroke={strokeCol}
                        strokeWidth={strokeW * 0.9}
                        strokeLinejoin="round"
                      />
                      <ellipse cx="-10" cy="-2" rx="10" ry="3.2" fill="#FFFFFF" opacity="0.16" />
                      <circle cx="-9" cy="4" r="2.2" fill="#171B22" />
                      <circle cx="9" cy="4" r="2.2" fill="#171B22" />
                    </g>
                  )}
                  {species.snoutType === 'beak' && (
                    <path
                      d={isOwl ? 'M -10 -4 C -10 -12 10 -12 10 -4 L 0 18 Z' : 'M -14 -2 L 14 -2 L 0 18 Z'}
                      fill={palette.accent}
                      stroke={strokeCol}
                      strokeWidth={strokeW * 0.72}
                      strokeLinejoin="round"
                    />
                  )}
                  {species.snoutType === 'parrotBeak' && (
                    <g>
                      <path
                        d="M -13 0 C -13 -12 13 -12 13 0 C 13 12 4 24 -2 24 C -2 18 2 14 -6 10 C -11 8 -13 4 -13 0 Z"
                        fill={isPhoenix ? palette.accent : palette.hairHighlight}
                        stroke={strokeCol}
                        strokeWidth={strokeW * 0.85}
                        strokeLinejoin="round"
                      />
                      <path
                        d="M -8 10 Q 0 18 7 10 Q 1 13 -8 10 Z"
                        fill={palette.hair}
                      />
                      <circle cx="-5" cy="-4" r="1.8" fill={palette.hair} opacity="0.65" />
                      <circle cx="5" cy="-4" r="1.8" fill={palette.hair} opacity="0.65" />
                    </g>
                  )}
                  {species.snoutType === 'ibisBeak' && (
                    <g>
                      {/* Iconic long downward-curved black bin-chicken beak */}
                      <path
                        d="M -11 -4 C 12 -6 46 0 74 28 C 66 28 38 14 -11 10 Z"
                        fill="#181B22"
                        stroke="#0D0F14"
                        strokeWidth={strokeW * 0.7}
                        strokeLinejoin="round"
                      />
                      <path
                        d="M 4 -2 C 26 -1 48 6 66 22"
                        fill="none"
                        stroke="#4A5262"
                        strokeWidth="2"
                        strokeLinecap="round"
                        opacity="0.65"
                      />
                    </g>
                  )}
                  {species.snoutType === 'wideFrog' && (
                    <g>
                      <ellipse
                        cx="0"
                        cy={22 + throatPulse * 4}
                        rx={24 + throatPulse * 14}
                        ry={8 + throatPulse * 12}
                        fill={palette.accent}
                        opacity={0.18 + throatPulse * 0.46}
                      />
                      <g fill={palette.skinShadow} opacity="0.55">
                        <circle cx="-11" cy="-6" r="2.8" />
                        <circle cx="11" cy="-6" r="2.8" />
                      </g>
                      {/* Subtle frog cheek highlights for refined Pip look */}
                      <ellipse cx="-38" cy="4" rx="10" ry="5.5" fill={palette.hairHighlight} opacity="0.32" />
                      <ellipse cx="38" cy="4" rx="10" ry="5.5" fill={palette.hairHighlight} opacity="0.32" />
                    </g>
                  )}
                  {species.snoutType === 'mask' && (
                    <ellipse cx="0" cy="2" rx="24" ry="14" fill={palette.accent} opacity="0.32" />
                  )}
                </g>
              )}

              {/* LAYER 3: Eyes */}
              {layers.eyes.visible && (
                <g opacity={layers.eyes.opacity}>
                  {eyeSockets.map(renderCreatureEye)}
                </g>
              )}

              {/* LAYER 4: Mouth (+ Frog autonomous darting tongue flick) */}
              {layers.mouth.visible &&
                (mouthOpen > 0.08 ||
                  (species.snoutType !== 'bill' &&
                    species.snoutType !== 'parrotBeak' &&
                    species.snoutType !== 'ibisBeak')) && (
                <g
                  opacity={layers.mouth.opacity}
                  transform={`translate(${bones.mouth.x}, ${bones.mouth.y})`}
                >
                  {renderMouth()}
                  {(isVampire || isBat) && (
                    <g aria-hidden="true" data-testid="species-fangs">
                      <polygon
                        points={`${-mouthHalfW * 0.56},1 ${-mouthHalfW * 0.34},1 ${-mouthHalfW * 0.45},${isVampire ? 11 : 7}`}
                        fill="#FFFFFF"
                        stroke={strokeCol}
                        strokeWidth="1"
                      />
                      <polygon
                        points={`${mouthHalfW * 0.34},1 ${mouthHalfW * 0.56},1 ${mouthHalfW * 0.45},${isVampire ? 11 : 7}`}
                        fill="#FFFFFF"
                        stroke={strokeCol}
                        strokeWidth="1"
                      />
                    </g>
                  )}
                  {species.mouthStyle === 'wideAmphibian' && tongueFlick > 0.04 && (
                    <g aria-hidden="true" data-testid="frog-tongue-flick">
                      <path
                        d={`M 0 2 Q ${10 * tongueFlick} ${12 * tongueFlick} ${28 * tongueFlick} ${14 + 6 * tongueFlick}`}
                        fill="none"
                        stroke="#E96D86"
                        strokeWidth={4.5 + tongueFlick * 2}
                        strokeLinecap="round"
                      />
                      <circle
                        cx={28 * tongueFlick}
                        cy={14 + 6 * tongueFlick}
                        r={3.2 + tongueFlick * 1.4}
                        fill="#F493A7"
                      />
                    </g>
                  )}
                </g>
              )}

              {/* Optional Accessories on head */}
              {layers.eyes.visible && accessory === 'glasses' && eyeSockets.length >= 2 && (
                <g opacity={layers.eyes.opacity} fill="rgba(220,235,255,0.08)" stroke="#222731" strokeWidth="2.5">
                  <rect x={eyeSockets[0].x - eyeSockets[0].r - 4} y={eyeSockets[0].y - eyeSockets[0].r - 2} width={(eyeSockets[0].r + 4) * 2} height={(eyeSockets[0].r + 2) * 2} rx="8" />
                  <rect x={eyeSockets[1].x - eyeSockets[1].r - 4} y={eyeSockets[1].y - eyeSockets[1].r - 2} width={(eyeSockets[1].r + 4) * 2} height={(eyeSockets[1].r + 2) * 2} rx="8" />
                  <line x1={eyeSockets[0].x + eyeSockets[0].r + 4} y1={eyeSockets[0].y} x2={eyeSockets[1].x - eyeSockets[1].r - 4} y2={eyeSockets[1].y} />
                </g>
              )}
              {layers.face.visible && accessory === 'headphones' && (
                <g opacity={layers.face.opacity}>
                  <path
                    d={`M ${-56 * rig.headW} ${rig.eyeY} A ${56 * rig.headW} ${62 * rig.headH} 0 0 1 ${56 * rig.headW} ${rig.eyeY}`}
                    fill="none"
                    stroke={palette.accent}
                    strokeWidth="6.5"
                    strokeLinecap="round"
                  />
                  <rect x={-64 * rig.headW} y={rig.eyeY - 12} width="15" height="32" rx="7" fill={palette.accent} stroke="#1B1F27" strokeWidth="2" />
                  <rect x={49 * rig.headW} y={rig.eyeY - 12} width="15" height="32" rx="7" fill={palette.accent} stroke="#1B1F27" strokeWidth="2" />
                </g>
              )}
              </g>

              {/* Species-aware Face & Head props (already carry centaur offset in propsEngine) */}
              <PropsSvgLayer slot="face" profile={profile} species={species} frame={frame} />
              <PropsSvgLayer slot="head" profile={profile} species={species} frame={frame} />
            </g>
          </g>
        </g>
      </g>

      {/* Optional Extended Creature Bone Rig Overlay */}
      {showRig && (
        <g aria-hidden="true" opacity="0.95">
          <g fill="none" stroke="#4C8BF5" strokeWidth="1.8" strokeDasharray="4 3">
            <line x1={bones.root.x} y1={bones.root.y} x2={torsoWorldX} y2={torsoWorldY} />
            <line x1={torsoWorldX} y1={torsoWorldY} x2={headWorldX} y2={headWorldY} />
            {species.earType !== 'none' && (
              <>
                <line x1={headWorldX} y1={headWorldY} x2={headWorldX + earLAnchor.x} y2={headWorldY + earLAnchor.y} />
                <line x1={headWorldX} y1={headWorldY} x2={headWorldX + earRAnchor.x} y2={headWorldY + earRAnchor.y} />
              </>
            )}
            {species.tailType !== 'none' && (
              <line x1={torsoWorldX} y1={torsoWorldY} x2={torsoWorldX + bones.tail.x} y2={torsoWorldY + bones.tail.y} />
            )}
            {species.limbPlan !== 'none' && (
              <>
                <line x1={torsoWorldX} y1={torsoWorldY} x2={torsoWorldX + bones.limbL.x} y2={torsoWorldY + bones.limbL.y} />
                <line x1={torsoWorldX} y1={torsoWorldY} x2={torsoWorldX + bones.limbR.x} y2={torsoWorldY + bones.limbR.y} />
              </>
            )}
          </g>
          {[
            { x: bones.root.x, y: bones.root.y, label: 'root' },
            { x: torsoWorldX, y: torsoWorldY, label: 'torso' },
            { x: headWorldX, y: headWorldY, label: 'head' },
            ...(species.earType !== 'none'
              ? [
                  { x: headWorldX + earLAnchor.x, y: headWorldY + earLAnchor.y, label: 'earL' },
                  { x: headWorldX + earRAnchor.x, y: headWorldY + earRAnchor.y, label: 'earR' },
                ]
              : []),
            ...(species.tailType !== 'none'
              ? [{ x: torsoWorldX + bones.tail.x, y: torsoWorldY + bones.tail.y, label: 'tail' }]
              : []),
            ...(species.limbPlan !== 'none'
              ? [
                  { x: torsoWorldX + bones.limbL.x, y: torsoWorldY + bones.limbL.y, label: 'limbL' },
                  { x: torsoWorldX + bones.limbR.x, y: torsoWorldY + bones.limbR.y, label: 'limbR' },
                ]
              : []),
          ].map((joint) => (
            <g key={joint.label}>
              <circle cx={joint.x} cy={joint.y} r="4.5" fill="#101216" stroke="#4C8BF5" strokeWidth="2" />
              <text
                x={joint.x + 8}
                y={joint.y + 3}
                fill="#E8F0FE"
                stroke="#0F1218"
                strokeWidth="3.2"
                paintOrder="stroke"
                fontSize="10"
                fontWeight="600"
                fontFamily="ui-monospace, Menlo, monospace"
              >
                {joint.label}
              </text>
            </g>
          ))}
        </g>
      )}

      {/* Optional Direct Drag-to-Sculpt Handles */}
      {showHandles && onHandleDragStart && (
        <g aria-label="Direct creature proportion handles">
          {[
            { id: 'headScale', x: headWorldX, y: headWorldY - 68 * rig.headH, label: 'Head' },
            { id: 'shoulderWidth', x: torsoWorldX + 76 * rig.torsoW, y: torsoWorldY, label: 'Body' },
            { id: 'eyeSpacing', x: headWorldX + 34 * rig.eyeSpacing, y: headWorldY + rig.eyeY, label: 'Eyes' },
            { id: 'jawWidth', x: headWorldX + 60 * rig.headW, y: headWorldY + 18, label: 'Width' },
          ].map((h) => (
            <g key={h.id}>
              <circle
                cx={h.x}
                cy={h.y}
                r="8.5"
                fill="rgba(76, 139, 245, 0.25)"
                stroke="#4C8BF5"
                strokeWidth="2"
                className="cursor-grab active:cursor-grabbing"
                onPointerDown={(e) => {
                  e.stopPropagation();
                  onHandleDragStart(h.id, e);
                }}
              />
              <circle cx={h.x} cy={h.y} r="2.5" fill="#FFFFFF" className="pointer-events-none" />
              <text
                x={h.x + 12}
                y={h.y + 3.5}
                fill="#FFFFFF"
                stroke="#0F1218"
                strokeWidth="3"
                paintOrder="stroke"
                fontSize="10"
                fontWeight="600"
                className="pointer-events-none"
              >
                {h.label}
              </text>
            </g>
          ))}
        </g>
      )}
    </svg>
  );
}
