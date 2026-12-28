import {
  getPropColor,
  getSlotAnchor,
  resolveEquippedProps,
} from '../engine/propsEngine';
import type {
  AvatarProfile,
  PropSlotId,
  RigFrameState,
  SpeciesDefinition,
} from '../engine/types';
import { FacePropsExtraSvg, HeadPropsExtraSvg } from './props/HeadFacePropsSvg';
import { BackPropsExtraSvg, NeckPropsExtraSvg } from './props/NeckBackPropsSvg';
import { AuraPropsExtraSvg, HandPropsExtraSvg } from './props/HandAuraPropsSvg';

interface PropsSvgLayerProps {
  slot: PropSlotId;
  profile: AvatarProfile;
  species: SpeciesDefinition;
  frame: RigFrameState;
  overrideX?: number;
  overrideY?: number;
}

export function PropsSvgLayer({
  slot,
  profile,
  species,
  frame,
  overrideX,
  overrideY,
}: PropsSvgLayerProps) {
  const propsState = resolveEquippedProps(profile);
  const itemId = propsState.slots[slot];
  if (!itemId) return null;

  const { style, palette, proportions } = profile.visual;
  const anchor = getSlotAnchor(species, slot, proportions);
  const x = overrideX ?? anchor.x;
  const y = overrideY ?? anchor.y;
  const scale = anchor.scale * propsState.scale;
  const primary = getPropColor(propsState, palette.accent);
  const isAnime = style === 'anime';
  const strokeW = style === 'abstract' ? 0 : isAnime ? 2.1 : 1.4;
  const strokeCol = isAnime ? '#1A1D26' : 'rgba(18, 22, 30, 0.55)';

  // Optional spring-physics follow-through driven by active damped springs
  const phys = frame.physics;
  const lagRot =
    propsState.springLag && phys?.enabled
      ? slot === 'hand'
        ? phys.tailAngleDelta * 0.55
        : slot === 'head'
          ? phys.earLAngleDelta * 0.38
          : slot === 'back'
            ? phys.tailAngleDelta * 0.25
            : 0
      : 0;
  const lagY =
    propsState.springLag && phys?.enabled && slot === 'head'
      ? -phys.squashDelta * 18
      : 0;
  const t = typeof performance !== 'undefined' ? performance.now() / 1000 : 0;

  return (
    <g
      data-prop-slot={slot}
      data-prop-id={itemId}
      transform={`translate(${x}, ${y + lagY}) rotate(${anchor.rotation + lagRot}) scale(${scale})`}
      className="pointer-events-none"
    >
      {/* ────────── HEADWEAR ────────── */}
      {slot === 'head' && itemId === 'sprout' && (
        <g>
          <path d="M 0 6 Q -2 -12 0 -22" fill="none" stroke="#4D8F52" strokeWidth="3.6" strokeLinecap="round" />
          <path d="M 0 -18 C -16 -24 -22 -12 -14 -4 C -8 0 -2 -6 0 -14 Z" fill="#6EC46A" stroke={strokeCol} strokeWidth={strokeW * 0.8} />
          <path d="M 0 -16 C 14 -28 24 -16 16 -6 C 10 -1 3 -6 0 -14 Z" fill="#8CD97A" stroke={strokeCol} strokeWidth={strokeW * 0.8} />
          <circle cx="-1" cy="-21" r="2.2" fill="#D5F5B8" opacity="0.85" />
        </g>
      )}

      {slot === 'head' && itemId === 'crown' && (
        <g>
          <path
            d="M -26 6 L -22 -18 L -9 -4 L 0 -24 L 9 -4 L 22 -18 L 26 6 Z"
            fill="#EFC14E"
            stroke={strokeCol}
            strokeWidth={strokeW}
            strokeLinejoin="round"
          />
          <rect x="-25" y="1" width="50" height="7" rx="2.5" fill="#D49A2A" stroke={strokeCol} strokeWidth={strokeW * 0.8} />
          <circle cx="0" cy="-24" r="3.4" fill="#FFF3C4" />
          <circle cx="-11" cy="4" r="2.2" fill={primary} />
          <circle cx="0" cy="4" r="2.5" fill="#FFFFFF" opacity="0.9" />
          <circle cx="11" cy="4" r="2.2" fill={primary} />
        </g>
      )}

      {slot === 'head' && itemId === 'beanie' && (
        <g>
          <path
            d="M -40 8 C -42 -28 42 -28 40 8 Z"
            fill={primary}
            stroke={strokeCol}
            strokeWidth={strokeW}
          />
          <rect x="-43" y="2" width="86" height="14" rx="7" fill={primary} stroke={strokeCol} strokeWidth={strokeW} />
          <g stroke="rgba(0,0,0,0.2)" strokeWidth="2" strokeLinecap="round">
            <line x1="-26" y1="4" x2="-26" y2="14" />
            <line x1="-9" y1="4" x2="-9" y2="14" />
            <line x1="9" y1="4" x2="9" y2="14" />
            <line x1="26" y1="4" x2="26" y2="14" />
          </g>
          <circle cx="0" cy="-24" r="8.5" fill="#F2F4F8" stroke={strokeCol} strokeWidth={strokeW * 0.85} />
        </g>
      )}

      {slot === 'head' && itemId === 'wizardHat' && (
        <g>
          <ellipse cx="0" cy="4" rx="48" ry="10.5" fill="#2A2F4A" stroke={strokeCol} strokeWidth={strokeW} />
          <path
            d="M -28 4 Q -14 -26 6 -56 Q 16 -46 28 4 Z"
            fill="#343B5C"
            stroke={strokeCol}
            strokeWidth={strokeW}
            strokeLinejoin="round"
          />
          <path d="M -24 -2 Q 0 6 24 -2" fill="none" stroke={primary} strokeWidth="5.5" strokeLinecap="round" />
          <polygon points="-2,-26 0,-21 5,-20 1,-17 2,-12 -2,-15 -6,-12 -5,-17 -9,-20 -4,-21" fill="#F6D16C" />
        </g>
      )}

      {slot === 'head' && itemId === 'halo' && (
        <g transform={`translate(0, ${-16 + Math.sin(t * 2.2) * 3})`}>
          <ellipse rx="32" ry="8.5" fill="none" stroke={primary} strokeWidth="6" opacity="0.28" />
          <ellipse rx="32" ry="8.5" fill="none" stroke="#FFF4CE" strokeWidth="3" />
        </g>
      )}
      {slot === 'head' && (
        <HeadPropsExtraSvg itemId={itemId} primary={primary} strokeW={strokeW} strokeCol={strokeCol} t={t} hairColor={palette.hair} />
      )}

      {/* ────────── FACE / EYEWEAR ────────── */}
      {slot === 'face' && itemId === 'roundSpecs' && (
        <g fill="rgba(215, 238, 255, 0.14)" stroke={primary} strokeWidth="2.8">
          <circle cx="-22" cy="0" r="14.5" />
          <circle cx="22" cy="0" r="14.5" />
          <path d="M -7.5 -1 Q 0 -6 7.5 -1" fill="none" strokeLinecap="round" />
          <line x1="-36.5" y1="-2" x2="-46" y2="-6" strokeLinecap="round" />
          <line x1="36.5" y1="-2" x2="46" y2="-6" strokeLinecap="round" />
          <path d="M -29 -6 L -22 -11" stroke="#FFFFFF" strokeWidth="1.6" opacity="0.65" strokeLinecap="round" />
          <path d="M 15 -6 L 22 -11" stroke="#FFFFFF" strokeWidth="1.6" opacity="0.65" strokeLinecap="round" />
        </g>
      )}

      {slot === 'face' && itemId === 'cyberVisor' && (
        <g>
          <path
            d="M -46 -11 Q 0 -18 46 -11 L 42 8 Q 0 18 -42 8 Z"
            fill={primary}
            fillOpacity="0.32"
            stroke={primary}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <path d="M -38 -6 L 12 -9" stroke="#FFFFFF" strokeWidth="2" opacity="0.68" strokeLinecap="round" />
          <circle cx="34" cy="0" r="2.6" fill="#FFFFFF" opacity="0.88" />
        </g>
      )}

      {slot === 'face' && itemId === 'monocle' && (
        <g>
          <circle cx="22" cy="0" r="15" fill="rgba(240, 248, 255, 0.14)" stroke="#E3B34C" strokeWidth="3" />
          <path d="M 37 2 Q 44 18 39 36" fill="none" stroke="#E3B34C" strokeWidth="1.6" strokeDasharray="3 2" />
          <path d="M 15 -7 L 23 -11" stroke="#FFFFFF" strokeWidth="1.8" opacity="0.7" strokeLinecap="round" />
        </g>
      )}

      {slot === 'face' && itemId === 'bandaid' && (
        <g transform="translate(30, 14) rotate(-18)">
          <rect x="-11" y="-5" width="22" height="10" rx="3.5" fill="#F2DEC1" stroke="#B7926A" strokeWidth="1.4" />
          <rect x="-4" y="-4" width="8" height="8" rx="1" fill="#E3C39A" />
          <circle cx="-7.5" cy="0" r="0.9" fill="#9E7B56" />
          <circle cx="7.5" cy="0" r="0.9" fill="#9E7B56" />
        </g>
      )}
      {slot === 'face' && (
        <FacePropsExtraSvg itemId={itemId} primary={primary} strokeW={strokeW} strokeCol={strokeCol} t={t} hairColor={palette.hair} />
      )}

      {/* ────────── NECK & COLLAR ────────── */}
      {slot === 'neck' && itemId === 'bandana' && (
        <g>
          <path
            d="M -38 -4 Q 0 12 38 -4 L 0 32 Z"
            fill={primary}
            stroke={strokeCol}
            strokeWidth={strokeW}
            strokeLinejoin="round"
          />
          <path d="M -24 2 Q 0 12 24 2" fill="none" stroke="#FFFFFF" strokeWidth="2" opacity="0.4" strokeLinecap="round" />
          <circle cx="0" cy="14" r="3" fill="#FFFFFF" opacity="0.35" />
        </g>
      )}

      {slot === 'neck' && itemId === 'bowtie' && (
        <g transform="translate(0, 4)">
          <polygon points="-24,-10 -2,0 -24,10" fill={primary} stroke={strokeCol} strokeWidth={strokeW * 0.9} strokeLinejoin="round" />
          <polygon points="24,-10 2,0 24,10" fill={primary} stroke={strokeCol} strokeWidth={strokeW * 0.9} strokeLinejoin="round" />
          <rect x="-6" y="-6" width="12" height="12" rx="3.5" fill={palette.hair} stroke={strokeCol} strokeWidth={strokeW * 0.8} />
        </g>
      )}

      {slot === 'neck' && itemId === 'bellCollar' && (
        <g>
          <path d="M -36 -4 Q 0 14 36 -4" fill="none" stroke={primary} strokeWidth="9" strokeLinecap="round" />
          <circle cx="0" cy="10" r="8.5" fill="#F0C14B" stroke={strokeCol} strokeWidth={strokeW * 0.85} />
          <line x1="-5" y1="12" x2="5" y2="12" stroke="#5E4310" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="0" cy="14.5" r="2" fill="#5E4310" />
        </g>
      )}

      {slot === 'neck' && itemId === 'pendant' && (
        <g>
          <path d="M -28 -8 Q 0 22 28 -8" fill="none" stroke="#D8DCE6" strokeWidth="2" opacity="0.85" />
          <polygon points="0,4 8,16 0,28 -8,16" fill={primary} stroke={strokeCol} strokeWidth={strokeW * 0.75} strokeLinejoin="round" />
          <circle cx="-1" cy="13" r="2.2" fill="#FFFFFF" opacity="0.85" />
        </g>
      )}
      {slot === 'neck' && (
        <NeckPropsExtraSvg itemId={itemId} primary={primary} strokeW={strokeW} strokeCol={strokeCol} t={t} hairColor={palette.hair} />
      )}

      {/* ────────── BACK & CAPE ────────── */}
      {slot === 'back' && itemId === 'cape' && (
        <g>
          <path
            d="M -46 -42 C -68 -8 -78 48 -68 96 Q 0 108 68 96 C 78 48 68 -8 46 -42 Z"
            fill={primary}
            stroke={strokeCol}
            strokeWidth={strokeW}
            strokeLinejoin="round"
          />
          <path d="M -40 -26 C -52 24 -54 58 -48 84" fill="none" stroke="#000000" strokeWidth="3" opacity="0.16" strokeLinecap="round" />
          <path d="M 40 -26 C 52 24 54 58 48 84" fill="none" stroke="#000000" strokeWidth="3" opacity="0.16" strokeLinecap="round" />
        </g>
      )}

      {slot === 'back' && itemId === 'leafCloak' && (
        <g>
          <path
            d="M -44 -34 C -74 -4 -84 44 -58 76 C -34 62 -16 86 0 92 C 16 86 34 62 58 76 C 84 44 74 -4 44 -34 Z"
            fill="#4B8F52"
            stroke={strokeCol}
            strokeWidth={strokeW}
            strokeLinejoin="round"
          />
          <path d="M -28 -18 L -46 54 M 28 -18 L 46 54" stroke="#8AD27C" strokeWidth="2.4" opacity="0.48" strokeLinecap="round" />
        </g>
      )}

      {slot === 'back' && itemId === 'jetpack' && (
        <g>
          <rect x="-74" y="-34" width="24" height="58" rx="9" fill="#5D677A" stroke={strokeCol} strokeWidth={strokeW} />
          <rect x="50" y="-34" width="24" height="58" rx="9" fill="#5D677A" stroke={strokeCol} strokeWidth={strokeW} />
          <rect x="-70" y="-12" width="16" height="8" rx="2" fill={primary} />
          <rect x="54" y="-12" width="16" height="8" rx="2" fill={primary} />
          <ellipse cx="-62" cy="30" rx="8" ry={8 + Math.sin(t * 14) * 3} fill="#FFAE4D" opacity="0.82" />
          <ellipse cx="62" cy="30" rx="8" ry={8 + Math.cos(t * 14) * 3} fill="#FFAE4D" opacity="0.82" />
        </g>
      )}

      {slot === 'back' && itemId === 'wings' && (
        <g opacity="0.88">
          <path
            d="M -20 -12 C -96 -64 -116 -2 -62 18 C -98 28 -86 68 -36 38 Z"
            fill={primary}
            fillOpacity="0.48"
            stroke="#FFFFFF"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M 20 -12 C 96 -64 116 -2 62 18 C 98 28 86 68 36 38 Z"
            fill={primary}
            fillOpacity="0.48"
            stroke="#FFFFFF"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </g>
      )}
      {slot === 'back' && (
        <BackPropsExtraSvg itemId={itemId} primary={primary} strokeW={strokeW} strokeCol={strokeCol} t={t} hairColor={palette.hair} />
      )}

      {/* ────────── HAND / ORBIT PROP ────────── */}
      {slot === 'hand' && itemId === 'lantern' && (
        <g>
          <line x1="0" y1="-22" x2="0" y2="-8" stroke="#2D2F3A" strokeWidth="2.4" />
          <circle cx="0" cy="8" r="26" fill="#FFD17A" opacity="0.2" />
          <rect x="-13" y="-8" width="26" height="32" rx="10" fill="#FFE3A3" stroke="#C97E2A" strokeWidth="2.2" />
          <rect x="-10" y="-11" width="20" height="5" rx="2" fill="#323542" />
          <rect x="-10" y="22" width="20" height="5" rx="2" fill="#323542" />
          <ellipse cx="0" cy="8" rx="6" ry="9" fill="#FFF7D6" opacity="0.92" />
        </g>
      )}

      {slot === 'hand' && itemId === 'mug' && (
        <g>
          <path d="M 10 -4 C 22 -4 22 14 10 14" fill="none" stroke={primary} strokeWidth="4" strokeLinecap="round" />
          <rect x="-12" y="-10" width="24" height="30" rx="5" fill={primary} stroke={strokeCol} strokeWidth={strokeW} />
          <ellipse cx="0" cy="-9" rx="10" ry="3" fill="#5B3926" />
          <path d={`M -5 -16 Q -8 -24 -4 -29`} fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" opacity="0.55" />
          <path d={`M 4 -15 Q 7 -23 3 -28`} fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" opacity="0.45" />
        </g>
      )}

      {slot === 'hand' && itemId === 'wand' && (
        <g transform="rotate(14)">
          <line x1="-2" y1="30" x2="0" y2="-18" stroke="#6E4E37" strokeWidth="4.6" strokeLinecap="round" />
          <polygon
            points="0,-34 4,-24 14,-21 4,-17 0,-7 -4,-17 -14,-21 -4,-24"
            fill={primary}
            stroke="#FFFFFF"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <circle cx="0" cy="-21" r="3" fill="#FFFFFF" opacity="0.9" />
        </g>
      )}

      {slot === 'hand' && itemId === 'crystal' && (
        <g transform={`translate(0, ${Math.sin(t * 2.5) * 4})`}>
          <circle cx="0" cy="0" r="22" fill={primary} opacity="0.22" />
          <polygon points="0,-24 14,-4 0,24 -14,-4" fill={primary} stroke={strokeCol} strokeWidth={strokeW * 0.9} strokeLinejoin="round" />
          <polygon points="0,-24 14,-4 0,24" fill="#FFFFFF" opacity="0.24" />
        </g>
      )}
      {slot === 'hand' && (
        <HandPropsExtraSvg itemId={itemId} primary={primary} strokeW={strokeW} strokeCol={strokeCol} t={t} hairColor={palette.hair} />
      )}

      {/* ────────── AURA RING ────────── */}
      {slot === 'aura' && itemId === 'fireflies' && (
        <g>
          {[0, 1.57, 3.14, 4.71].map((ang, i) => {
            const a = ang + t * 0.72;
            const px = Math.cos(a) * 92;
            const py = Math.sin(a) * 32 - 8;
            return (
              <g key={i} transform={`translate(${px.toFixed(1)}, ${py.toFixed(1)})`}>
                <circle r="8.5" fill={primary} opacity="0.28" />
                <circle r="3.4" fill="#FFF7C7" opacity="0.96" />
              </g>
            );
          })}
        </g>
      )}

      {slot === 'aura' && itemId === 'runeRing' && (
        <g transform={`rotate(${(t * 16) % 360})`} opacity="0.72">
          <ellipse rx="108" ry="26" fill="none" stroke={primary} strokeWidth="2.2" strokeDasharray="10 6" />
          <circle cx="108" cy="0" r="4" fill="#FFFFFF" />
          <circle cx="-108" cy="0" r="4" fill={primary} />
        </g>
      )}

      {slot === 'aura' && itemId === 'notes' && (
        <g fill={primary} opacity="0.9">
          <g transform={`translate(-84, ${-24 + Math.sin(t * 2.1) * 8}) scale(0.95)`}>
            <circle cx="0" cy="10" r="4.5" />
            <path d="M 3.5 10 L 3.5 -8 L 13 -11 L 13 6" fill="none" stroke={primary} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="9.5" cy="6" r="4.5" />
          </g>
          <g transform={`translate(76, ${-36 + Math.cos(t * 1.9) * 8}) scale(0.85)`}>
            <circle cx="0" cy="8" r="4.5" />
            <path d="M 3.5 8 L 3.5 -10 Q 12 -9 12 -2" fill="none" stroke={primary} strokeWidth="2.6" strokeLinecap="round" />
          </g>
        </g>
      )}
      {slot === 'aura' && (
        <AuraPropsExtraSvg itemId={itemId} primary={primary} strokeW={strokeW} strokeCol={strokeCol} t={t} hairColor={palette.hair} />
      )}
    </g>
  );
}
