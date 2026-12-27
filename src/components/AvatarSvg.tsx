import { getEffectiveSpecies } from '../engine/species';
import { SpeciesCreatureSvg } from './SpeciesCreatureSvg';
import { PropsSvgLayer } from './PropsSvgLayer';
import type { VoiceProfile } from '../engine/voiceProfiles';
import type { AvatarProfile, FaceStructure, HairStyle, RigFrameState } from '../engine/types';

export interface AvatarSvgProps {
  profile: AvatarProfile;
  frame: RigFrameState;
  voiceProfile?: VoiceProfile;
  showRig?: boolean;
  showHandles?: boolean;
  onHandleDragStart?: (handleId: string, e: React.PointerEvent<SVGCircleElement>) => void;
  svgRef?: React.RefObject<SVGSVGElement | null>;
}

function getFacePath(
  style: AvatarProfile['visual']['style'],
  structure: FaceStructure,
  jaw: number
): string {
  const w = 50 * jaw;
  if (style === 'abstract') {
    if (structure === 'round') {
      return `M ${-w} -26 A ${w} ${w * 1.12} 0 1 1 ${w} -26 L ${w * 0.94} 28 A ${w * 0.94} 34 0 0 1 ${-w * 0.94} 28 Z`;
    }
    return `M ${-w * 0.98} -48 L ${w * 1.02} -50 L ${w * 0.92} 22 L 0 60 L ${-w * 0.88} 26 Z`;
  }

  switch (structure) {
    case 'heart':
      return `M ${-w * 1.02} -24 C ${-w * 1.06} -68 ${w * 1.06} -68 ${w * 1.02} -24 C ${w * 0.98} 18 22 49 0 58 C -22 49 ${-w * 0.98} 18 ${-w * 1.02} -24 Z`;
    case 'square':
      return `M ${-w} -30 C ${-w} -64 ${w} -64 ${w} -30 L ${w * 0.94} 26 C ${w * 0.86} 48 26 55 0 56 C -26 55 ${-w * 0.86} 48 ${-w * 0.94} 26 Z`;
    case 'round':
      return `M ${-w * 1.05} -16 C ${-w * 1.08} -66 ${w * 1.08} -66 ${w * 1.05} -16 C ${w * 1.08} 30 34 57 0 58 C -34 57 ${-w * 1.08} 30 ${-w * 1.05} -16 Z`;
    case 'angular':
      return `M ${-w} -28 C ${-w} -64 ${w} -64 ${w} -28 L ${w * 0.86} 24 C ${w * 0.5} 45 16 57 0 60 C -16 57 ${-w * 0.5} 45 ${-w * 0.86} 24 Z`;
    case 'oval':
    default:
      return `M ${-w} -24 C ${-w} -64 ${w} -64 ${w} -24 C ${w} 22 28 56 0 58 C -28 56 ${-w} 22 ${-w} -24 Z`;
  }
}

function getHairBackPath(hairStyle: HairStyle): string {
  switch (hairStyle) {
    case 'layered':
      return 'M -58 -22 C -68 -90 68 -90 58 -22 C 62 12 68 46 66 84 C 48 76 34 80 18 86 C 6 78 -6 78 -18 86 C -34 80 -48 76 -66 84 C -68 46 -62 12 -58 -22 Z';
    case 'bob':
      return 'M -64 -20 C -72 -88 72 -88 64 -20 C 72 16 74 44 62 56 C 36 66 -36 66 -62 56 C -74 44 -72 16 -64 -20 Z';
    case 'curly':
      return 'M -66 -12 C -82 -34 -78 -68 -54 -76 C -34 -94 34 -94 54 -76 C 78 -68 82 -34 66 -12 C 82 14 72 52 48 60 C 26 70 -26 70 -48 60 C -72 52 -82 14 -66 -12 Z';
    case 'buns':
      return 'M -58 -18 C -66 -84 66 -84 58 -18 L 56 20 C 34 32 -34 32 -56 20 Z';
    case 'swept':
      return 'M -58 -22 C -64 -82 64 -82 58 -22 L 56 12 C 32 22 -32 22 -56 12 Z';
    case 'short':
    default:
      return 'M -56 -22 C -62 -80 62 -80 56 -22 L 54 10 C 32 18 -32 18 -54 10 Z';
  }
}

function getHairFrontPath(hairStyle: HairStyle, style: AvatarProfile['visual']['style']): string {
  if (style === 'abstract') {
    if (hairStyle === 'short' || hairStyle === 'swept') {
      return 'M -55 -20 L -50 -68 L 22 -80 L 58 -46 L 54 -18 L 8 -38 Z';
    }
    return 'M -58 -18 L -54 -72 L 56 -74 L 62 -16 L 28 -44 L -8 -32 L -40 -48 Z';
  }

  switch (hairStyle) {
    case 'layered':
      return 'M -60 -12 C -62 -82 62 -82 60 -12 C 56 14 54 34 46 46 C 48 16 46 -12 36 -28 C 28 -14 22 -8 18 -20 C 12 -32 6 -36 0 -22 C -6 -36 -14 -34 -22 -16 C -28 -28 -36 -26 -42 -12 C -48 8 -48 26 -46 46 C -54 32 -56 12 -60 -12 Z';
    case 'bob':
      return 'M -60 -10 C -60 -80 60 -80 60 -10 C 56 18 52 38 44 48 C 46 14 42 -20 30 -34 C 14 -26 -14 -26 -30 -34 C -42 -20 -46 14 -44 48 C -52 38 -56 18 -60 -10 Z';
    case 'swept':
      return 'M -57 -18 C -60 -82 54 -88 60 -22 C 42 -48 18 -54 -10 -44 C -28 -38 -44 -28 -57 -18 Z';
    case 'curly':
      return 'M -60 -14 C -68 -48 -46 -78 -18 -72 C 0 -86 30 -82 46 -66 C 66 -52 68 -28 58 -10 C 44 -34 26 -38 14 -28 C 2 -42 -18 -42 -30 -28 C -44 -36 -54 -26 -60 -14 Z';
    case 'buns':
      return 'M -56 -16 C -58 -78 58 -78 56 -16 C 36 -42 16 -46 0 -32 C -16 -46 -36 -42 -56 -16 Z';
    case 'short':
    default:
      return 'M -56 -18 C -56 -76 56 -76 56 -18 C 38 -42 22 -40 12 -30 C 4 -44 -14 -42 -24 -30 C -36 -40 -48 -32 -56 -18 Z';
  }
}

function PixelAvatar({
  profile,
  frame,
}: {
  profile: AvatarProfile;
  frame: RigFrameState;
}) {
  const { palette, clothing, accessory, hairStyle, layers } = profile.visual;
  const bob = Math.round(frame.bones.torso.y / 3.2);
  const headBob = Math.round((frame.bones.head.y + 62) / 3.5);
  const gazeX = Math.round(frame.gazeX * 1.1);
  const gazeY = Math.round(frame.gazeY * 0.6);
  const blink = frame.blinkAmount > 0.55;
  const mOpen = frame.mouthOpen;

  const rects: Array<{ x: number; y: number; w: number; h: number; fill: string; opacity?: number }> = [];
  const px = (x: number, y: number, w: number, h: number, fill: string, opacity = 1) => {
    if (opacity <= 0.01) return;
    rects.push({ x: 40 + x * 10, y: 20 + y * 10, w: w * 10, h: h * 10, fill, opacity });
  };

  // Hair back for long styles
  if (layers.body.visible && (hairStyle === 'layered' || hairStyle === 'bob' || hairStyle === 'curly')) {
    px(6, 7 + headBob, 20, hairStyle === 'layered' ? 19 : 14, palette.hair, layers.body.opacity);
  }
  if (layers.body.visible && hairStyle === 'buns') {
    px(5, 3 + headBob, 4, 4, palette.hair, layers.body.opacity);
    px(23, 3 + headBob, 4, 4, palette.hair, layers.body.opacity);
  }

  // Body & neck
  if (layers.body.visible) {
    const bo = layers.body.opacity;
    const armShiftL = Math.round(frame.bones.armL.rot / 18);
    const armShiftR = Math.round(frame.bones.armR.rot / 18);
    px(13, 19 + bob, 6, 4, palette.skinShadow, bo);
    px(4, 23 + bob + Math.max(-4, -Math.abs(armShiftL)), 4, 18, palette.secondaryCloth, bo);
    px(24, 23 + bob + Math.max(-4, armShiftR), 4, 18, palette.secondaryCloth, bo);
  }

  // Clothing layer (extends smoothly to bottom)
  if (layers.clothing.visible) {
    const co = layers.clothing.opacity;
    px(7, 22 + bob, 18, 19, palette.primaryCloth, co);
    px(8, 22 + bob, 16, 2, palette.secondaryCloth, co);
    if (clothing === 'jacket' || clothing === 'collar') {
      px(13, 22 + bob, 6, 19, '#E9EDF2', co);
      px(15, 24 + bob, 2, 17, palette.secondaryCloth, co);
    } else if (clothing === 'turtleneck') {
      px(11, 20 + bob, 10, 4, palette.secondaryCloth, co);
    } else if (clothing === 'tunic') {
      px(12, 23 + bob, 8, 2, palette.accent, co);
    }
    if (accessory === 'scarf') {
      px(9, 20 + bob, 14, 3, palette.accent, co);
      px(18, 22 + bob, 3, 7, palette.accent, co);
    }
    if (accessory === 'collarPin') {
      px(19, 25 + bob, 2, 2, palette.accent, co);
    }
  }

  // Face layer
  if (layers.face.visible) {
    const fo = layers.face.opacity;
    px(8, 7 + headBob, 16, 12, palette.skin, fo);
    px(9, 19 + headBob, 14, 1, palette.skinShadow, fo);
    px(7, 11 + headBob, 1, 3, palette.skinShadow, fo);
    px(24, 11 + headBob, 1, 3, palette.skinShadow, fo);
    // Hair top + bangs
    px(7, 4 + headBob, 18, 5, palette.hair, fo);
    px(7, 8 + headBob, 2, 7, palette.hair, fo);
    px(23, 8 + headBob, 2, 7, palette.hair, fo);
    px(9, 5 + headBob, 6, 1, palette.hairHighlight, fo);
    px(18, 5 + headBob, 3, 1, palette.hairHighlight, fo);
    if (frame.pose.cheekTint > 0.22) {
      px(9, 14 + headBob, 2, 1, frame.pose.browLRot > 10 ? '#D95A5A' : '#E07A7A', fo * frame.pose.cheekTint * 0.72);
      px(21, 14 + headBob, 2, 1, frame.pose.browLRot > 10 ? '#D95A5A' : '#E07A7A', fo * frame.pose.cheekTint * 0.72);
    }
  }

  // Eyes layer
  if (layers.eyes.visible) {
    const eo = layers.eyes.opacity;
    const browLift = frame.pose.browY < -2 ? -1 : frame.pose.browY > 2 ? 1 : 0;
    const isAngry = frame.pose.browLRot > 10;
    const isSad = frame.pose.browLRot < -10;
    if (isAngry) {
      px(10, 9 + headBob, 2, 1, palette.hair, eo);
      px(12, 10 + headBob, 2, 1, palette.hair, eo);
      px(20, 9 + headBob, 2, 1, palette.hair, eo);
      px(18, 10 + headBob, 2, 1, palette.hair, eo);
    } else if (isSad) {
      px(10, 10 + headBob, 2, 1, palette.hair, eo);
      px(12, 9 + headBob, 2, 1, palette.hair, eo);
      px(20, 10 + headBob, 2, 1, palette.hair, eo);
      px(18, 9 + headBob, 2, 1, palette.hair, eo);
    } else {
      px(10, 9 + headBob + browLift, 4, 1, palette.hair, eo);
      px(18, 9 + headBob + browLift, 4, 1, palette.hair, eo);
    }

    if (blink) {
      px(10, 12 + headBob, 4, 1, '#1B1D24', eo);
      px(18, 12 + headBob, 4, 1, '#1B1D24', eo);
    } else {
      const eyeH = isAngry || isSad ? 2 : 3;
      const eyeY = isAngry || isSad ? 12 + headBob : 11 + headBob;
      px(10, eyeY, 4, eyeH, '#F4F6FA', eo);
      px(18, eyeY, 4, eyeH, '#F4F6FA', eo);
      px(11 + gazeX, eyeY + Math.min(0, gazeY), 2, eyeH, palette.eyes, eo);
      px(19 + gazeX, eyeY + Math.min(0, gazeY), 2, eyeH, palette.eyes, eo);
      px(11 + gazeX, eyeY, 1, 1, '#FFFFFF', eo);
      px(19 + gazeX, eyeY, 1, 1, '#FFFFFF', eo);
    }

    if (accessory === 'glasses') {
      px(9, 10 + headBob, 6, 1, '#1F242D', eo);
      px(17, 10 + headBob, 6, 1, '#1F242D', eo);
      px(15, 11 + headBob, 2, 1, '#1F242D', eo);
      px(9, 14 + headBob, 6, 1, '#1F242D', eo);
      px(17, 14 + headBob, 6, 1, '#1F242D', eo);
    }
  }

  // Mouth layer
  if (layers.mouth.visible) {
    const mo = layers.mouth.opacity;
    if (mOpen > 0.24) {
      px(13, 15 + headBob, 6, mOpen > 0.58 ? 3 : 2, '#5C2229', mo);
      px(14, 16 + headBob, 4, 1, '#D97B85', mo);
    } else if (frame.pose.smile > 0.45) {
      px(13, 16 + headBob, 1, 1, '#7A4248', mo);
      px(14, 17 + headBob, 4, 1, '#7A4248', mo);
      px(18, 16 + headBob, 1, 1, '#7A4248', mo);
    } else if (frame.pose.smile < -0.4) {
      px(13, 17 + headBob, 1, 1, '#6E353C', mo);
      px(14, 16 + headBob, 4, 1, '#6E353C', mo);
      px(18, 17 + headBob, 1, 1, '#6E353C', mo);
    } else {
      px(13, 16 + headBob, 6, 1, '#7A4248', mo);
    }
  }

  // Headphones
  if (layers.face.visible && accessory === 'headphones') {
    const fo = layers.face.opacity;
    px(8, 2 + headBob, 16, 2, palette.accent, fo);
    px(6, 9 + headBob, 2, 6, palette.accent, fo);
    px(24, 9 + headBob, 2, 6, palette.accent, fo);
    px(7, 11 + headBob, 1, 2, '#1E232C', fo);
    px(24, 11 + headBob, 1, 2, '#1E232C', fo);
  }

  return (
    <g shapeRendering="crispEdges">
      {rects.map((r, idx) => (
        <rect
          key={idx}
          x={r.x}
          y={r.y}
          width={r.w}
          height={r.h}
          fill={r.fill}
          opacity={r.opacity}
        />
      ))}
    </g>
  );
}

export function AvatarSvg({
  profile,
  frame,
  voiceProfile,
  showRig = false,
  showHandles = false,
  onHandleDragStart,
  svgRef,
}: AvatarSvgProps) {
  const activeSpecies = getEffectiveSpecies(profile);
  if (activeSpecies.bodyPlan !== 'humanoid') {
    return (
      <SpeciesCreatureSvg
        profile={profile}
        species={activeSpecies}
        frame={frame}
        voiceProfile={voiceProfile}
        showRig={showRig}
        showHandles={showHandles}
        onHandleDragStart={onHandleDragStart}
        svgRef={svgRef}
      />
    );
  }

  const { visual } = profile;
  const { style, palette, proportions, faceStructure, hairStyle, clothing, accessory, layers } = visual;
  const { bones, pose, gazeX, gazeY, mouthOpen } = frame;

  const isAnime = style === 'anime';
  const isAbstract = style === 'abstract';
  const strokeW = isAnime ? 2.2 : isAbstract ? 0 : 1.1;
  const strokeCol = isAnime ? '#201C27' : 'rgba(20, 22, 28, 0.35)';

  const shoulderW = 64 * proportions.shoulderWidth;
  const facePath = getFacePath(style, faceStructure, proportions.jawWidth);
  const hairBackPath = getHairBackPath(hairStyle);
  const hairFrontPath = getHairFrontPath(hairStyle, style);

  const eyeSpacing = 22 * proportions.eyeSpacing;
  const mouthHalfW = 17 * bones.mouth.scaleX;
  const mouthH = mouthOpen * 16;
  const smileCurve = pose.smile * (isAnime ? 11.5 : 9);
  const noseLen = 12 * proportions.noseLength;

  // World coordinates for rig overlay & drag handles
  const torsoWorldX = bones.root.x + bones.torso.x;
  const torsoWorldY = bones.root.y + bones.torso.y;
  const neckWorldX = torsoWorldX;
  const neckWorldY = torsoWorldY + bones.neck.y;
  const headWorldX = neckWorldX + bones.head.x;
  const headWorldY = neckWorldY + bones.head.y;
  const shLWorldX = torsoWorldX + bones.shoulderL.x;
  const shLWorldY = torsoWorldY + bones.shoulderL.y;
  const shRWorldX = torsoWorldX + bones.shoulderR.x;
  const shRWorldY = torsoWorldY + bones.shoulderR.y;

  const renderEye = (side: -1 | 1) => {
    const bone = side < 0 ? bones.eyeL : bones.eyeR;
    const tx = bone.x;
    const ty = bone.y;
    const pOffsetX = gazeX * (isAnime ? 4.0 : 3.0);
    const pOffsetY = gazeY * 2.0;
    const irisR = isAnime ? 10.6 : 7.8;
    const pupilR = irisR * 0.46 * pose.pupilScale;

    if (isAbstract) {
      return (
        <g transform={`translate(${tx}, ${ty}) scale(${bone.scaleX}, ${bone.scaleY})`}>
          {side < 0 ? (
            <>
              <circle r="11" fill="#171B24" />
              <circle cx={pOffsetX * 0.7} cy={pOffsetY * 0.7} r="5" fill={palette.eyes} />
              <circle cx={pOffsetX * 0.7 - 2} cy={pOffsetY * 0.7 - 2} r="1.8" fill="#FFFFFF" />
            </>
          ) : (
            <>
              <rect x="-11" y="-9" width="22" height="18" rx="9" fill="#F4F2EC" />
              <circle cx={pOffsetX * 0.7} cy={pOffsetY * 0.7} r="5.5" fill={palette.eyes} />
              <circle cx={pOffsetX * 0.7} cy={pOffsetY * 0.7} r="2.4" fill="#171B24" />
            </>
          )}
        </g>
      );
    }

    const clipId = `eye-clip-${side < 0 ? 'l' : 'r'}`;
    return (
      <g transform={`translate(${tx}, ${ty}) scale(${bone.scaleX}, ${bone.scaleY})`}>
        <defs>
          <clipPath id={clipId}>
            <ellipse rx={isAnime ? 14.2 : 13.5} ry={isAnime ? 12.2 : 8.6} />
          </clipPath>
        </defs>
        <ellipse
          rx={isAnime ? 14.2 : 13.5}
          ry={isAnime ? 12.2 : 8.6}
          fill={isAnime ? '#FAFBFD' : '#F3F4F6'}
          stroke={strokeCol}
          strokeWidth={isAnime ? 1.4 : 0.8}
        />
        <g clipPath={`url(#${clipId})`}>
          <circle cx={pOffsetX} cy={pOffsetY + (isAnime ? 0.8 : 0)} r={irisR} fill={palette.eyes} />
          {!isAnime && (
            <circle
              cx={pOffsetX}
              cy={pOffsetY}
              r={irisR * 0.84}
              fill="none"
              stroke="rgba(15,18,24,0.28)"
              strokeWidth="1.6"
            />
          )}
          {isAnime && (
            <ellipse
              cx={pOffsetX}
              cy={pOffsetY + 5.2}
              rx={irisR * 0.62}
              ry={irisR * 0.3}
              fill="#FFFFFF"
              opacity="0.34"
            />
          )}
          <circle cx={pOffsetX} cy={pOffsetY} r={pupilR} fill="#14161D" />
          <circle
            cx={pOffsetX - 3.4}
            cy={pOffsetY - 3.5}
            r={isAnime ? 3.4 : 2.2}
            fill="#FFFFFF"
            opacity="0.94"
          />
          {isAnime && (
            <circle cx={pOffsetX + 3.1} cy={pOffsetY + 2.6} r="1.6" fill="#FFFFFF" opacity="0.82" />
          )}
          <rect
            x="-18"
            y={isAnime ? -15 : -12}
            width="36"
            height={isAnime ? 6.5 : 4.5}
            fill="rgba(22, 18, 28, 0.2)"
          />
        </g>
        <path
          d={isAnime ? 'M -15 -1 Q 0 -15 15 -2' : 'M -14 0 Q 0 -10.8 14 0'}
          fill="none"
          stroke={isAnime ? '#1E1A24' : '#262124'}
          strokeWidth={isAnime ? 3.5 : 2.1}
          strokeLinecap="round"
        />
      </g>
    );
  };

  const renderBrow = (side: -1 | 1) => {
    const bone = side < 0 ? bones.browL : bones.browR;
    return (
      <path
        d={
          isAnime
            ? 'M -12 1 Q 0 -3.5 12 1'
            : isAbstract
              ? 'M -13 0 L 13 0'
              : 'M -13 2 Q 0 -3 13 1'
        }
        fill="none"
        stroke={palette.hair}
        strokeWidth={isAbstract ? 4.4 : isAnime ? 3.0 : 3.6}
        strokeLinecap="round"
        transform={`translate(${bone.x}, ${bone.y}) rotate(${bone.rot})`}
      />
    );
  };

  const renderClothingDetails = () => {
    if (clothing === 'jacket') {
      return (
        <g>
          {/* Crisp dress shirt V opening */}
          <path d="M -26 -58 L 26 -58 L 0 28 Z" fill="#EAECEF" />
          <line x1="0" y1="-22" x2="0" y2="28" stroke="#CBD2DC" strokeWidth="1.5" />
          {/* Symmetrical tailored collar lapels */}
          <path
            d="M -26 -58 L -46 -32 L -28 -20 L -34 -6 L 0 28 L -18 -58 Z"
            fill={palette.secondaryCloth}
            stroke={strokeCol}
            strokeWidth={strokeW * 0.5}
          />
          <path
            d="M 26 -58 L 46 -32 L 28 -20 L 34 -6 L 0 28 L 18 -58 Z"
            fill={palette.secondaryCloth}
            stroke={strokeCol}
            strokeWidth={strokeW * 0.5}
          />
          {/* Button */}
          <circle cx="0" cy="46" r="3.5" fill={palette.accent} opacity="0.85" />
        </g>
      );
    }
    if (clothing === 'collar') {
      return (
        <g>
          <path d="M -32 -58 L 0 -32 L 32 -58 L 24 -22 L 0 -40 L -24 -22 Z" fill="#ECEFF4" />
          <line x1="0" y1="-32" x2="0" y2="120" stroke={palette.secondaryCloth} strokeWidth="2.5" opacity="0.55" />
        </g>
      );
    }
    if (clothing === 'turtleneck') {
      return (
        <path
          d="M -28 -76 Q 0 -66 28 -76 L 32 -34 Q 0 -18 -32 -34 Z"
          fill={palette.secondaryCloth}
          stroke={strokeCol}
          strokeWidth={strokeW * 0.55}
        />
      );
    }
    if (clothing === 'tunic') {
      return (
        <g>
          <path
            d="M -34 -56 Q 0 -22 34 -56"
            fill="none"
            stroke={palette.accent}
            strokeWidth="5"
            strokeLinecap="round"
          />
          <line x1="0" y1="-38" x2="0" y2="26" stroke={palette.accent} strokeWidth="3.5" strokeLinecap="round" />
        </g>
      );
    }
    // Sweater ribbed neckline
    return (
      <g>
        <path
          d="M -32 -56 Q 0 -28 32 -56"
          fill="none"
          stroke={palette.secondaryCloth}
          strokeWidth="10"
          strokeLinecap="round"
        />
        <path
          d="M -26 -54 Q 0 -32 26 -54"
          fill="none"
          stroke="rgba(255,255,255,0.12)"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </g>
    );
  };

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 400 400"
      className="h-full w-full select-none"
      role="img"
      aria-label={`${profile.name} avatar in ${style} style`}
    >
      <defs>
        <radialGradient id="rf-skin-grad" cx="46%" cy="38%" r="68%">
          <stop offset="0%" stopColor={palette.skin} />
          <stop offset="100%" stopColor={palette.skinShadow} />
        </radialGradient>
        <linearGradient id="rf-cloth-grad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={palette.primaryCloth} />
          <stop offset="100%" stopColor={palette.secondaryCloth} />
        </linearGradient>
        <linearGradient id="rf-hair-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={palette.hairHighlight} stopOpacity="0.88" />
          <stop offset="48%" stopColor={palette.hair} />
          <stop offset="100%" stopColor={palette.hair} />
        </linearGradient>
        <radialGradient id="rf-stage-glow" cx="50%" cy="40%" r="54%">
          <stop offset="0%" stopColor={palette.accent} stopOpacity="0.16" />
          <stop offset="100%" stopColor={palette.background} stopOpacity="0" />
        </radialGradient>
      </defs>

      <circle cx="200" cy="186" r="196" fill="url(#rf-stage-glow)" />

      {style === 'pixel' ? (
        <g>
          <g transform={`translate(${bones.root.x}, ${bones.root.y})`}>
            <PropsSvgLayer slot="aura" profile={profile} species={activeSpecies} frame={frame} />
            <PropsSvgLayer slot="back" profile={profile} species={activeSpecies} frame={frame} />
          </g>
          <PixelAvatar profile={profile} frame={frame} />
          <g transform={`translate(${bones.root.x}, ${bones.root.y})`}>
            <PropsSvgLayer slot="neck" profile={profile} species={activeSpecies} frame={frame} overrideY={-108} />
            <PropsSvgLayer slot="hand" profile={profile} species={activeSpecies} frame={frame} overrideX={82} overrideY={-18} />
            <PropsSvgLayer slot="face" profile={profile} species={activeSpecies} frame={frame} overrideY={-160} />
            <PropsSvgLayer slot="head" profile={profile} species={activeSpecies} frame={frame} overrideY={-222} />
          </g>
        </g>
      ) : (
        <g transform={`translate(${bones.root.x}, ${bones.root.y})`}>
          <g
            transform={`translate(${bones.torso.x}, ${bones.torso.y}) rotate(${bones.torso.rot}) scale(${bones.torso.scaleX}, ${bones.torso.scaleY})`}
          >
            {/* Aura & Back props behind humanoid body */}
            <PropsSvgLayer slot="aura" profile={profile} species={activeSpecies} frame={frame} />
            <PropsSvgLayer slot="back" profile={profile} species={activeSpecies} frame={frame} />

            {/* LAYER 1: Body (Arms + Sleeves) */}
            {layers.body.visible && (
              <g opacity={layers.body.opacity}>
                {/* Left Arm / Sleeve */}
                <g transform={`translate(${bones.shoulderL.x}, ${bones.shoulderL.y}) rotate(${bones.armL.rot})`}>
                  <path
                    d="M -2 -18 C -24 -12 -32 16 -34 140 L 14 140 L 14 -14 Z"
                    fill={palette.secondaryCloth}
                    stroke={strokeCol}
                    strokeWidth={strokeW}
                  />
                </g>
                {/* Right Arm / Sleeve */}
                <g transform={`translate(${bones.shoulderR.x}, ${bones.shoulderR.y}) rotate(${bones.armR.rot})`}>
                  <path
                    d="M 2 -18 C 24 -12 32 16 34 140 L -14 140 L -14 -14 Z"
                    fill={palette.secondaryCloth}
                    stroke={strokeCol}
                    strokeWidth={strokeW}
                  />
                  {frame.activeGesture === 'wave' && (
                    <circle cx="14" cy="112" r="14" fill={palette.skin} stroke={strokeCol} strokeWidth={strokeW * 0.7} />
                  )}
                </g>
              </g>
            )}

            {/* LAYER 5: Clothing (Grounded Torso extending below viewBox bottom) */}
            {layers.clothing.visible && (
              <g opacity={layers.clothing.opacity}>
                <path
                  d={
                    isAbstract
                      ? `M ${-shoulderW - 22} 0 L ${-shoulderW} -54 L ${shoulderW} -54 L ${shoulderW + 22} 0 L ${shoulderW + 30} 135 L ${-shoulderW - 30} 135 Z`
                      : `M ${-shoulderW - 20} 2 C ${-shoulderW - 14} -58 -24 -64 0 -64 C 24 -64 ${shoulderW + 14} -58 ${shoulderW + 20} 2 L ${shoulderW + 26} 135 L ${-shoulderW - 26} 135 Z`
                  }
                  fill={isAbstract ? palette.primaryCloth : 'url(#rf-cloth-grad)'}
                  stroke={strokeCol}
                  strokeWidth={strokeW}
                />
                {renderClothingDetails()}
                {accessory === 'scarf' && (
                  <g>
                    <path
                      d="M -42 -58 Q 0 -22 42 -58 L 36 -26 Q 0 -4 -36 -26 Z"
                      fill={palette.accent}
                      stroke={strokeCol}
                      strokeWidth={strokeW * 0.6}
                    />
                    <path
                      d="M 12 -26 L 32 -24 L 30 34 Q 21 39 10 34 Z"
                      fill={palette.accent}
                      stroke={strokeCol}
                      strokeWidth={strokeW * 0.6}
                    />
                  </g>
                )}
                {accessory === 'collarPin' && (
                  <circle cx="34" cy="-2" r="7.5" fill={palette.accent} stroke={palette.secondaryCloth} strokeWidth="2" />
                )}
              </g>
            )}

            {/* Neck & Held props */}
            <PropsSvgLayer slot="neck" profile={profile} species={activeSpecies} frame={frame} />
            <PropsSvgLayer slot="hand" profile={profile} species={activeSpecies} frame={frame} />

            {/* Neck pivot */}
            <g transform={`translate(${bones.neck.x}, ${bones.neck.y})`}>
              {layers.body.visible && (
                <g opacity={layers.body.opacity} transform={`rotate(${bones.neck.rot}) scale(1, ${bones.neck.scaleY})`}>
                  <rect
                    x="-17"
                    y="-32"
                    width="34"
                    height="56"
                    rx="10"
                    fill={palette.skinShadow}
                    stroke={strokeCol}
                    strokeWidth={strokeW * 0.55}
                  />
                  <ellipse cx="0" cy="-16" rx="18" ry="8" fill="rgba(22,14,16,0.18)" />
                </g>
              )}

              {/* Head Bone Group */}
              <g
                transform={`translate(${bones.head.x}, ${bones.head.y}) rotate(${bones.head.rot}) scale(${bones.head.scaleX}, ${bones.head.scaleY})`}
              >
                {/* Hair Back */}
                {layers.face.visible && (
                  <g opacity={layers.face.opacity}>
                    {hairStyle === 'buns' && (
                      <>
                        <circle cx="-48" cy="-58" r="22" fill={palette.hair} stroke={strokeCol} strokeWidth={strokeW * 0.8} />
                        <circle cx="48" cy="-58" r="22" fill={palette.hair} stroke={strokeCol} strokeWidth={strokeW * 0.8} />
                      </>
                    )}
                    <path
                      d={hairBackPath}
                      fill={palette.hair}
                      stroke={strokeCol}
                      strokeWidth={strokeW}
                    />
                  </g>
                )}

                {/* LAYER 2: Face */}
                {layers.face.visible && (
                  <g opacity={layers.face.opacity}>
                    <ellipse
                      cx={-50 * proportions.jawWidth}
                      cy="4"
                      rx="8.5"
                      ry="14"
                      fill={palette.skinShadow}
                      stroke={strokeCol}
                      strokeWidth={strokeW * 0.7}
                    />
                    <ellipse
                      cx={50 * proportions.jawWidth}
                      cy="4"
                      rx="8.5"
                      ry="14"
                      fill={palette.skinShadow}
                      stroke={strokeCol}
                      strokeWidth={strokeW * 0.7}
                    />

                    <path
                      d={facePath}
                      fill={style === 'realistic' ? 'url(#rf-skin-grad)' : palette.skin}
                      stroke={strokeCol}
                      strokeWidth={strokeW}
                    />

                    {isAbstract && (
                      <path
                        d={`M 0 -49 L ${50 * proportions.jawWidth} -50 L ${46 * proportions.jawWidth} 22 L 0 60 Z`}
                        fill={palette.skinShadow}
                        opacity="0.34"
                      />
                    )}

                    <ellipse
                      cx={-27 * proportions.eyeSpacing}
                      cy="14"
                      rx="11"
                      ry="5.5"
                      fill="#DF7272"
                      opacity={pose.cheekTint * 0.42}
                    />
                    <ellipse
                      cx={27 * proportions.eyeSpacing}
                      cy="14"
                      rx="11"
                      ry="5.5"
                      fill="#DF7272"
                      opacity={pose.cheekTint * 0.42}
                    />

                    {isAnime ? (
                      <path
                        d={`M -2 ${noseLen * 0.25} L 2 ${noseLen * 0.85} L -1 ${noseLen * 0.95}`}
                        fill="none"
                        stroke={palette.skinShadow}
                        strokeWidth="1.9"
                        strokeLinecap="round"
                      />
                    ) : isAbstract ? (
                      <polygon
                        points={`0,-4 ${6 * proportions.noseLength},${noseLen + 4} -4,${noseLen + 4}`}
                        fill={palette.skinShadow}
                      />
                    ) : (
                      <g>
                        <path
                          d={`M -3 -2 L 0 ${noseLen} L 4 ${noseLen - 2}`}
                          fill="none"
                          stroke={palette.skinShadow}
                          strokeWidth="2.1"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <ellipse cx="0" cy={noseLen - 1} rx="4.5" ry="2.1" fill="#FFFFFF" opacity="0.22" />
                      </g>
                    )}
                  </g>
                )}

                {/* LAYER 3: Eyes & Brows */}
                {layers.eyes.visible && (
                  <g opacity={layers.eyes.opacity}>
                    {renderEye(-1)}
                    {renderEye(1)}
                    {renderBrow(-1)}
                    {renderBrow(1)}
                  </g>
                )}

                {/* LAYER 4: Mouth & Lip-sync Visemes */}
                {layers.mouth.visible && (
                  <g opacity={layers.mouth.opacity} transform={`translate(${bones.mouth.x}, ${bones.mouth.y})`}>
                    {mouthH > 2.4 ? (
                      <g>
                        <ellipse
                          cx="0"
                          cy={mouthH * 0.14}
                          rx={Math.max(8, mouthHalfW * 0.72)}
                          ry={mouthH * 0.62}
                          fill="#541F27"
                          stroke={strokeCol}
                          strokeWidth={isAbstract ? 0 : 1.2}
                        />
                        <rect
                          x={-mouthHalfW * 0.48}
                          y={-mouthH * 0.42}
                          width={mouthHalfW * 0.96}
                          height={Math.min(4.5, mouthH * 0.34)}
                          rx="2"
                          fill="#F5F5F7"
                          opacity={frame.viseme === 'U' || frame.viseme === 'O' ? 0.45 : 0.9}
                        />
                        <ellipse
                          cx="0"
                          cy={mouthH * 0.48}
                          rx={mouthHalfW * 0.42}
                          ry={Math.max(2.2, mouthH * 0.24)}
                          fill="#D56E78"
                        />
                      </g>
                    ) : (
                      <g>
                        <path
                          d={`M ${-mouthHalfW} 0 Q 0 ${smileCurve} ${mouthHalfW} 0`}
                          fill="none"
                          stroke={isAbstract ? '#1B1F28' : '#713B41'}
                          strokeWidth={isAnime ? 2.5 : 2.8}
                          strokeLinecap="round"
                        />
                        {style === 'realistic' && (
                          <path
                            d={`M ${-mouthHalfW * 0.48} ${smileCurve * 0.52 + 3.5} Q 0 ${smileCurve * 0.72 + 5.5} ${mouthHalfW * 0.48} ${smileCurve * 0.52 + 3.5}`}
                            fill="none"
                            stroke={palette.skinShadow}
                            strokeWidth="1.9"
                            opacity="0.5"
                            strokeLinecap="round"
                          />
                        )}
                      </g>
                    )}
                  </g>
                )}

                {/* Hair Front Bangs */}
                {layers.face.visible && (
                  <g opacity={layers.face.opacity}>
                    <path
                      d={hairFrontPath}
                      fill={style === 'realistic' ? 'url(#rf-hair-grad)' : palette.hair}
                      stroke={strokeCol}
                      strokeWidth={strokeW}
                    />
                    {!isAbstract && (
                      <path
                        d="M -30 -48 Q 0 -64 30 -48"
                        fill="none"
                        stroke={palette.hairHighlight}
                        strokeWidth={isAnime ? 6.2 : 4.2}
                        strokeLinecap="round"
                        opacity={isAnime ? 0.62 : 0.4}
                      />
                    )}
                  </g>
                )}

                {/* Accessories */}
                {layers.eyes.visible && accessory === 'glasses' && (
                  <g opacity={layers.eyes.opacity} fill="rgba(220,235,255,0.08)" stroke="#222731" strokeWidth="2.5">
                    <rect x={-eyeSpacing - 18} y="-20" width="36" height="25" rx="6" />
                    <rect x={eyeSpacing - 18} y="-20" width="36" height="25" rx="6" />
                    <line x1={-eyeSpacing + 18} y1="-9" x2={eyeSpacing - 18} y2="-9" />
                    <line x1={-eyeSpacing - 18} y1="-11" x2={-52} y2="-14" />
                    <line x1={eyeSpacing + 18} y1="-11" x2={52} y2="-14" />
                  </g>
                )}
                {layers.face.visible && accessory === 'headphones' && (
                  <g opacity={layers.face.opacity}>
                    <path
                      d="M -56 -8 A 58 64 0 0 1 56 -8"
                      fill="none"
                      stroke={palette.accent}
                      strokeWidth="6.5"
                      strokeLinecap="round"
                    />
                    <rect x="-67" y="-14" width="16" height="36" rx="7" fill={palette.accent} stroke="#1B1F27" strokeWidth="2" />
                    <rect x="51" y="-14" width="16" height="36" rx="7" fill={palette.accent} stroke="#1B1F27" strokeWidth="2" />
                  </g>
                )}

                {/* Humanoid Face & Head Props */}
                <PropsSvgLayer slot="face" profile={profile} species={activeSpecies} frame={frame} />
                <PropsSvgLayer slot="head" profile={profile} species={activeSpecies} frame={frame} />
              </g>
            </g>
          </g>
        </g>
      )}

      {/* Optional Live 2D Bone Rig Overlay with high-contrast haloed labels */}
      {showRig && (
        <g aria-hidden="true" opacity="0.95">
          <g fill="none" stroke="#4C8BF5" strokeWidth="1.8" strokeDasharray="4 3">
            <line x1={bones.root.x} y1={bones.root.y} x2={torsoWorldX} y2={torsoWorldY} />
            <line x1={torsoWorldX} y1={torsoWorldY} x2={neckWorldX} y2={neckWorldY} />
            <line x1={neckWorldX} y1={neckWorldY} x2={headWorldX} y2={headWorldY} />
            <line x1={neckWorldX} y1={neckWorldY + 20} x2={shLWorldX} y2={shLWorldY} />
            <line x1={neckWorldX} y1={neckWorldY + 20} x2={shRWorldX} y2={shRWorldY} />
          </g>
          {[
            { x: bones.root.x, y: bones.root.y, label: 'root' },
            { x: neckWorldX, y: neckWorldY, label: 'neck' },
            { x: headWorldX, y: headWorldY, label: 'head' },
            { x: shLWorldX, y: shLWorldY, label: 'shL' },
            { x: shRWorldX, y: shRWorldY, label: 'shR' },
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
        <g aria-label="Direct avatar proportion handles">
          {[
            { id: 'headScale', x: headWorldX, y: headWorldY - 76 * proportions.headScale, label: 'Head' },
            { id: 'shoulderWidth', x: shRWorldX + 20, y: shRWorldY + 14, label: 'Shoulder' },
            { id: 'eyeSpacing', x: headWorldX + eyeSpacing + 18, y: headWorldY - 8, label: 'Eyes' },
            { id: 'jawWidth', x: headWorldX + 54 * proportions.jawWidth, y: headWorldY + 26, label: 'Jaw' },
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
