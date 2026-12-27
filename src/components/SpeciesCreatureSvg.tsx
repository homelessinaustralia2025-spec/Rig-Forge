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

  const isFloating = species.bodyPlan === 'floating' || species.bodyPlan === 'geometric';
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
        {species.earType === 'pointed' && (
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
        {species.earType === 'antennae' && (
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
        {species.earType === 'horns' && (
          <path
            d={`M ${-side * 6} 6 Q ${side * 4} -26 ${side * 26} -38 Q ${side * 14} -12 ${side * 14} 8 Z`}
            fill={palette.hairHighlight}
            stroke={strokeCol}
            strokeWidth={strokeW * 0.85}
            strokeLinejoin="round"
          />
        )}
        {species.earType === 'crest' && side < 0 && (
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
                    fill={isPaws ? (species.silhouette === 'cat' ? palette.skin : palette.hair) : palette.primaryCloth}
                    stroke={strokeCol}
                    strokeWidth={strokeW}
                  />
                  {isPaws && (
                    <ellipse cx={side * 5} cy="40" rx="10" ry="7" fill={species.silhouette === 'cat' ? palette.accent : palette.skinShadow} opacity={species.silhouette === 'cat' ? 0.55 : 1} />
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
    const strokeMouth = isFloating ? palette.accent : '#2A1A20';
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
        cx="200"
        cy={isFloating ? 344 : Math.min(378, bones.root.y + 62 * rig.torsoH)}
        rx={isFloating ? 54 - bones.torso.y * 0.65 : 78 * rig.torsoW}
        ry={isFloating ? 11 : 15}
        fill="#05070B"
        opacity={isFloating ? 0.34 : 0.42}
      />

      <g shapeRendering={isPixel ? 'crispEdges' : undefined}>
        <g transform={`translate(${bones.root.x}, ${bones.root.y})`}>
          <g
            transform={`translate(${bones.torso.x}, ${bones.torso.y}) rotate(${bones.torso.rot}) scale(${bones.torso.scaleX}, ${bones.torso.scaleY})`}
          >
            {/* Optional floating orbit ring + Aether Orb pulse resonance */}
            {isFloating && (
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
                <path
                  d={torsoPath}
                  fill={style === 'realistic' ? 'url(#rf-sp-skin)' : palette.primaryCloth}
                  stroke={strokeCol}
                  strokeWidth={strokeW}
                  strokeLinejoin="round"
                />
                <g clipPath="url(#rf-sp-torso-clip)">
                  {species.bellyPatch && (
                    <ellipse
                      cx="0"
                      cy={18 * rig.torsoH}
                      rx={38 * rig.torsoW}
                      ry={42 * rig.torsoH}
                      fill={palette.accent}
                      opacity="0.72"
                    />
                  )}
                  {species.spots && (
                    <g fill={palette.skinShadow} opacity="0.45">
                      <circle cx={-34 * rig.torsoW} cy={-8 * rig.torsoH} r="9" />
                      <circle cx={38 * rig.torsoW} cy={14 * rig.torsoH} r="7" />
                      <circle cx={-26 * rig.torsoW} cy={32 * rig.torsoH} r="6" />
                    </g>
                  )}
                  {species.stripes && (
                    <g stroke={palette.hair} strokeWidth="6" strokeLinecap="round" opacity="0.38">
                      <line x1={-28 * rig.torsoW} y1={-8 * rig.torsoH} x2={28 * rig.torsoW} y2={-8 * rig.torsoH} />
                      <line x1={-22 * rig.torsoW} y1={14 * rig.torsoH} x2={22 * rig.torsoW} y2={14 * rig.torsoH} />
                    </g>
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
                {/* Moss Slime autonomous bubble pops & drifting spores */}
                {species.silhouette === 'blob' && (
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
                    {sporeRelease > 0.04 && (
                      <g opacity={Math.sin(Math.min(1, sporeRelease) * Math.PI) * 0.9}>
                        <circle cx={-42 * rig.torsoW - sporeRelease * 14} cy={-38 * rig.torsoH - sporeRelease * 36} r="3" fill={palette.hairHighlight} />
                        <circle cx={-12 * rig.torsoW + sporeRelease * 10} cy={-54 * rig.torsoH - sporeRelease * 42} r="2.4" fill={palette.accent} />
                        <circle cx={24 * rig.torsoW + sporeRelease * 16} cy={-44 * rig.torsoH - sporeRelease * 34} r="2.8" fill="#FFFFFF" />
                        <circle cx={46 * rig.torsoW + sporeRelease * 8} cy={-24 * rig.torsoH - sporeRelease * 28} r="2.1" fill={palette.hairHighlight} />
                      </g>
                    )}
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

            {/* Head Bone Group */}
            <g
              transform={`translate(${bones.head.x}, ${bones.head.y}) rotate(${bones.head.rot}) scale(${bones.head.scaleX}, ${bones.head.scaleY})`}
            >
              {/* Ears / Antennae / Fins / Horns behind head */}
              {layers.body.visible && (
                <g opacity={layers.body.opacity}>
                  {renderEar(-1)}
                  {renderEar(1)}
                </g>
              )}

              {/* LAYER 2: Head / Face */}
              {layers.face.visible && (
                <g opacity={layers.face.opacity}>
                  <path
                    d={headPath}
                    fill={style === 'realistic' ? 'url(#rf-sp-skin)' : palette.skin}
                    stroke={strokeCol}
                    strokeWidth={strokeW}
                    strokeLinejoin="round"
                  />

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

                    {/* Head spots */}
                    {species.spots && (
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

                    {/* Cheek blush */}
                    {pose.cheekTint > 0.14 && (
                      <g opacity={pose.cheekTint * 0.48}>
                        <ellipse cx={-34 * rig.headW} cy={rig.mouthY - 4} rx="11" ry="6" fill={pose.browLRot > 10 ? '#D94D4D' : '#EE7E85'} />
                        <ellipse cx={34 * rig.headW} cy={rig.mouthY - 4} rx="11" ry="6" fill={pose.browLRot > 10 ? '#D94D4D' : '#EE7E85'} />
                      </g>
                    )}

                    {/* Specular sheen for smooth creatures */}
                    {!isAbstract && (
                      <ellipse
                        cx={-18 * rig.headW}
                        cy={-28 * rig.headH}
                        rx={14 * rig.headW}
                        ry={6.5 * rig.headH}
                        fill="#FFFFFF"
                        opacity={species.silhouette === 'blob' ? '0.42' : '0.18'}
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
                      <ellipse cx="0" cy="4" rx="26" ry="18" fill={palette.hairHighlight} />
                      <ellipse cx="0" cy="-4" rx="10" ry="6.5" fill={palette.hair} />
                      <ellipse cx="-2" cy="-6" rx="3" ry="1.8" fill="#FFFFFF" opacity="0.55" />
                    </>
                  )}
                  {species.snoutType === 'catMuzzle' && (
                    <g>
                      {/* Soft cheeks & whiskers */}
                      <ellipse cx="-10" cy="4" rx="13" ry="10" fill={palette.hairHighlight} opacity="0.88" />
                      <ellipse cx="10" cy="4" rx="13" ry="10" fill={palette.hairHighlight} opacity="0.88" />
                      <g stroke={palette.hair} strokeWidth="1.9" strokeLinecap="round" opacity="0.62">
                        <line x1="-22" y1="2" x2="-52" y2="-4" />
                        <line x1="-24" y1="7" x2="-54" y2="8" />
                        <line x1="-21" y1="12" x2="-48" y2="18" />
                        <line x1="22" y1="2" x2="52" y2="-4" />
                        <line x1="24" y1="7" x2="54" y2="8" />
                        <line x1="21" y1="12" x2="48" y2="18" />
                      </g>
                      {/* Pink triangular nose */}
                      <path
                        d="M -7 -5 Q 0 -9 7 -5 Q 4 2 0 4 Q -4 2 -7 -5 Z"
                        fill={palette.accent}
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
                    <polygon
                      points="-14,-2 14,-2 0,18"
                      fill={palette.accent}
                      stroke={strokeCol}
                      strokeWidth={strokeW * 0.7}
                      strokeLinejoin="round"
                    />
                  )}
                  {species.snoutType === 'parrotBeak' && (
                    <g>
                      <path
                        d="M -13 0 C -13 -12 13 -12 13 0 C 13 12 4 24 -2 24 C -2 18 2 14 -6 10 C -11 8 -13 4 -13 0 Z"
                        fill={palette.hairHighlight}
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

              {/* Species-aware Face & Head props */}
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
