import type { ExpandedPropRenderProps } from './HeadFacePropsSvg';

export function HandPropsExtraSvg({
  itemId,
  primary,
  strokeW,
  strokeCol,
  t,
}: ExpandedPropRenderProps) {
  switch (itemId) {
    case 'glitchKatanaHilt': {
      const jit = Math.sin(t * 16) > 0.7 ? 3.5 : 0;
      return (
        <g transform="rotate(24)">
          {/* Wrapped chrome handle */}
          <rect x="-4" y="6" width="8" height="24" rx="2" fill="#18181B" stroke="#94A3B8" strokeWidth="1.4" />
          <rect x="-11" y="2" width="22" height="5" rx="1.5" fill={primary} stroke="#FFFFFF" strokeWidth="1" />
          {/* Broken floating hologram blade segments */}
          <polygon points="-3,0 3,0 3,-16 -3,-16" fill="#22D3EE" opacity="0.92" />
          <polygon points={`${-3 + jit},-19 ${3 + jit},-19 ${3 + jit},-35 ${-3 + jit},-35`} fill="#F472B6" opacity="0.86" />
          <polygon points={`${-2 - jit},-38 ${2 - jit},-38 0,-54`} fill="#22D3EE" opacity="0.94" />
        </g>
      );
    }

    case 'holoBonsaiCube': {
      const bob = Math.sin(t * 2.2) * 3;
      return (
        <g transform={`translate(0, ${bob})`}>
          {/* Isometric clear wireframe cube */}
          <polygon points="0,-24 22,-11 22,13 0,26 -22,13 -22,-11" fill="rgba(34, 211, 238, 0.14)" stroke="#22D3EE" strokeWidth="1.8" strokeLinejoin="round" />
          <polyline points="-22,-11 0,2 22,-11" fill="none" stroke="#22D3EE" strokeWidth="1.2" opacity="0.7" />
          <line x1="0" y1="2" x2="0" y2="26" stroke="#22D3EE" strokeWidth="1.2" opacity="0.7" />
          {/* Digital pine bonsai */}
          <path d="M 0 14 Q -4 6 2 -2" fill="none" stroke="#5EEAD4" strokeWidth="3" strokeLinecap="round" />
          <ellipse cx="4" cy="-6" rx="10" ry="5" fill="#2DD4BF" opacity="0.86" />
          <ellipse cx="-6" cy="-1" rx="7" ry="3.5" fill={primary} opacity="0.82" />
        </g>
      );
    }

    case 'mimicTeacup': {
      const blink = Math.sin(t * 3.1) > -0.88;
      return (
        <g>
          {/* Gilded handle */}
          <path d="M 12 -4 C 24 -4 24 14 12 14" fill="none" stroke="#D97706" strokeWidth="3.6" strokeLinecap="round" />
          {/* Porcelain cup cracked open into fangs */}
          <path d="M -14 -8 L 14 -8 L 12 18 Q 0 24 -12 18 Z" fill="#F8FAFC" stroke={strokeCol} strokeWidth={strokeW * 0.85} />
          <path d="M -14 2 L 14 2 L 12 11 Q 0 15 -12 11 Z" fill="#4C0519" />
          {/* Tiny pearly teeth */}
          <polygon points="-10,2 -7,7 -4,2 0,8 4,2 7,7 10,2" fill="#FFFFFF" />
          {blink && (
            <g>
              <circle cx="0" cy="-2" r="4.5" fill="#FBBF24" />
              <circle cx="0" cy="-2" r="2" fill="#18181B" />
            </g>
          )}
        </g>
      );
    }

    case 'bottledAurora': {
      const wave = Math.sin(t * 2.4) * 3;
      return (
        <g>
          <rect x="-6" y="-22" width="12" height="6" rx="2" fill="#B45309" />
          <rect x="-13" y="-16" width="26" height="36" rx="10" fill="rgba(15, 23, 42, 0.72)" stroke="#CBD5E1" strokeWidth="2" />
          {/* Aurora ribbons */}
          <path d={`M -10 10 Q ${-4 + wave} -2 4 -10`} fill="none" stroke="#34D399" strokeWidth="6" strokeLinecap="round" opacity="0.82" />
          <path d={`M -8 12 Q ${4 - wave} 4 9 -6`} fill="none" stroke="#A78BFA" strokeWidth="4.5" strokeLinecap="round" opacity="0.78" />
          <circle cx="-3" cy="-8" r="1.4" fill="#FFFFFF" />
          <circle cx="5" cy="4" r="1.2" fill="#FFFFFF" />
        </g>
      );
    }

    case 'skullLantern': {
      const chatter = Math.sin(t * 10) > 0.4 ? 1.8 : 0;
      return (
        <g>
          <line x1="0" y1="-26" x2="0" y2="-14" stroke="#78350F" strokeWidth="2.4" />
          <circle cx="0" cy="0" r="24" fill="#4ADE80" opacity="0.18" />
          <circle cx="0" cy="-2" r="13.5" fill="#EFECE4" stroke="#44403C" strokeWidth="1.8" />
          {/* Glowing green hollow eye sockets */}
          <circle cx="-5" cy="-3" r="3.6" fill="#22C55E" />
          <circle cx="5" cy="-3" r="3.6" fill="#22C55E" />
          {/* Chattering jaw */}
          <rect x="-8" y={9 + chatter} width="16" height="7" rx="2.5" fill="#E7E5E4" stroke="#44403C" strokeWidth="1.5" />
          <line x1="-4" y1={9 + chatter} x2="-4" y2={15 + chatter} stroke="#44403C" strokeWidth="1.2" />
          <line x1="0" y1={9 + chatter} x2="0" y2={15 + chatter} stroke="#44403C" strokeWidth="1.2" />
          <line x1="4" y1={9 + chatter} x2="4" y2={15 + chatter} stroke="#44403C" strokeWidth="1.2" />
        </g>
      );
    }

    case 'eyeJar': {
      const drift = Math.sin(t * 2.1) * 2;
      return (
        <g>
          <rect x="-12" y="-20" width="24" height="5" rx="1.5" fill="#78716C" stroke="#292524" strokeWidth="1.4" />
          <rect x="-14" y="-15" width="28" height="38" rx="7" fill="rgba(163, 230, 53, 0.24)" stroke="#E2E8F0" strokeWidth="2" />
          {[
            { cx: -5, cy: -5 + drift, r: 5.5, iris: '#DC2626' },
            { cx: 5, cy: 6 - drift, r: 5.2, iris: primary },
            { cx: -3, cy: 14 + drift * 0.5, r: 4.8, iris: '#0EA5E9' },
          ].map((e, i) => (
            <g key={i} transform={`translate(${e.cx}, ${e.cy})`}>
              <circle r={e.r} fill="#FAF8F5" stroke="#44403C" strokeWidth="1" />
              <circle r={e.r * 0.45} fill={e.iris} />
              <circle r={e.r * 0.2} fill="#18181B" />
            </g>
          ))}
        </g>
      );
    }

    case 'blackHoleOrb': {
      const tilt = -18 + Math.sin(t * 1.4) * 6;
      return (
        <g transform={`translate(0, ${Math.sin(t * 2.0) * 3}) rotate(${tilt})`}>
          <ellipse rx="24" ry="6.5" fill="none" stroke="#F59E0B" strokeWidth="5.5" opacity="0.72" />
          <ellipse rx="24" ry="6.5" fill="none" stroke="#FEF08A" strokeWidth="2.2" />
          <circle r="11" fill="#020617" stroke="#FBBF24" strokeWidth="2" />
          <path d="M -24 0 A 24 6.5 0 0 0 24 0" fill="none" stroke="#FB923C" strokeWidth="3.2" />
        </g>
      );
    }

    case 'plasmaTuningFork': {
      const arc = Math.sin(t * 24) > 0 ? 1 : -1;
      return (
        <g transform="rotate(14)">
          <rect x="-3" y="8" width="6" height="24" rx="2" fill="#334155" />
          <path d="M -11 -26 L -11 -2 Q -11 10 0 10 Q 11 10 11 -2 L 11 -26" fill="none" stroke="#CBD5E1" strokeWidth="5.5" strokeLinecap="round" />
          <polyline
            points={`-9,-22 ${-2},${-22 + arc * 6} ${3},${-22 - arc * 5} 9,-22`}
            fill="none"
            stroke="#C084FC"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <circle cx="0" cy="-22" r="5" fill="#A855F7" opacity="0.38" />
        </g>
      );
    }

    case 'conchBlade': {
      return (
        <g transform="rotate(28)">
          {/* Opalescent blade */}
          <path d="M -4 0 Q -8 -24 0 -46 Q 10 -24 6 0 Z" fill="#FDE6F3" stroke="#0D9488" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M 0 -4 L 0 -38" stroke="#2DD4BF" strokeWidth="2" strokeLinecap="round" opacity="0.72" />
          {/* Spiral conch hilt */}
          <ellipse cx="0" cy="8" rx="10" ry="11" fill="#FDBA74" stroke="#9A3412" strokeWidth="1.6" />
          <path d="M -5 8 A 5 5 0 1 1 5 8 A 2.5 2.5 0 1 1 0 8" fill="none" stroke="#FFF7ED" strokeWidth="2" />
        </g>
      );
    }

    case 'pitcherBulb': {
      const sway = Math.sin(t * 2.1) * 5;
      return (
        <g transform={`rotate(${sway})`}>
          <path d="M 0 -24 Q -6 -10 0 -4" fill="none" stroke="#15803D" strokeWidth="3" strokeLinecap="round" />
          <path d="M -10 -4 C -16 8 -14 26 0 28 C 14 26 16 8 10 -4 Z" fill="#4ADE80" stroke="#166534" strokeWidth="1.8" />
          <ellipse cx="0" cy="-4" rx="10.5" ry="4.5" fill="#EC4899" stroke="#831843" strokeWidth="1.6" />
          <circle cx="-5" cy="10" r="2.2" fill="#DB2777" opacity="0.7" />
          <circle cx="4" cy="16" r="2.6" fill="#DB2777" opacity="0.7" />
          {/* Glowing nectar drip */}
          <circle cx="0" cy={28 + ((t * 10) % 10)} r="2.6" fill="#FDE047" />
        </g>
      );
    }

    default:
      return null;
  }
}

export function AuraPropsExtraSvg({
  itemId,
  primary,
  t,
}: ExpandedPropRenderProps) {
  switch (itemId) {
    case 'pixelGlitches': {
      const j = Math.floor(t * 6) % 2 === 0 ? 1 : -1;
      return (
        <g>
          {[
            { x: -94, y: -24 * j, w: 18, h: 6, col: '#22D3EE' },
            { x: 78, y: -14, w: 14, h: 14, col: '#FF3B8D' },
            { x: -82, y: 24, w: 22, h: 5, col: primary },
            { x: 64, y: 28 * j * 0.5, w: 10, h: 10, col: '#22D3EE' },
            { x: -24, y: -62, w: 16, h: 5, col: '#FFFFFF' },
            { x: 38, y: -56, w: 8, h: 8, col: '#FF3B8D' },
          ].map((b, i) => (
            <rect key={i} x={b.x} y={b.y} width={b.w} height={b.h} fill={b.col} opacity={0.86} />
          ))}
        </g>
      );
    }

    case 'scanlineRadar': {
      const ang = (t * 80) % 360;
      const rad = (ang * Math.PI) / 180;
      return (
        <g opacity="0.82">
          <ellipse rx="112" ry="30" fill="none" stroke="#22D3EE" strokeWidth="1.8" strokeDasharray="6 4" />
          <ellipse rx="84" ry="22" fill="none" stroke={primary} strokeWidth="1.2" opacity="0.6" />
          <line x1="0" y1="0" x2={Math.cos(rad) * 112} y2={Math.sin(rad) * 30} stroke="#22D3EE" strokeWidth="2.4" />
          {/* Target lock-on blips */}
          {[0.8, 2.5, 4.4].map((a, i) => (
            <circle
              key={i}
              cx={Math.cos(a) * 94}
              cy={Math.sin(a) * 24}
              r="3.8"
              fill={Math.sin(t * 5 + i * 2) > 0 ? '#FF3B5C' : '#22D3EE'}
            />
          ))}
        </g>
      );
    }

    case 'tarotRing': {
      return (
        <g>
          {[0, 1, 2, 3, 4].map((i) => {
            const ang = (i * (Math.PI * 2)) / 5 + t * 0.55;
            const px = Math.cos(ang) * 98;
            const py = Math.sin(ang) * 28 - 6;
            return (
              <g key={i} transform={`translate(${px.toFixed(1)}, ${py.toFixed(1)}) rotate(${(Math.sin(ang) * 10).toFixed(1)})`}>
                <rect x="-8" y="-12" width="16" height="24" rx="2.5" fill="#FFFBEB" stroke="#D97706" strokeWidth="1.6" />
                <polygon points="0,-6 4,0 0,6 -4,0" fill={i % 2 === 0 ? primary : '#B45309'} />
              </g>
            );
          })}
        </g>
      );
    }

    case 'weatherCloud': {
      const flash = Math.sin(t * 6.5) > 0.78;
      return (
        <g transform={`translate(-66, ${-68 + Math.sin(t * 1.9) * 3})`}>
          <path d="M -26 6 A 14 14 0 0 1 -10 -14 A 18 18 0 0 1 20 -10 A 13 13 0 0 1 28 8 Z" fill="#64748B" stroke="#334155" strokeWidth="1.8" />
          {/* Raindrop dashes */}
          {[-16, -4, 8, 18].map((rx, i) => (
            <line
              key={rx}
              x1={rx}
              y1={12 + ((t * 28 + i * 7) % 18)}
              x2={rx - 3}
              y2={19 + ((t * 28 + i * 7) % 18)}
              stroke="#38BDF8"
              strokeWidth="2"
              strokeLinecap="round"
              opacity="0.82"
            />
          ))}
          {flash && <polyline points="2,8 -5,22 2,22 -4,36" fill="none" stroke="#FEF08A" strokeWidth="2.8" strokeLinecap="round" />}
        </g>
      );
    }

    case 'boneMoths': {
      return (
        <g>
          {[0, 2.1, 4.2].map((off, i) => {
            const a = off + t * 0.95;
            const px = Math.cos(a) * 96;
            const py = Math.sin(a) * 34 - 18 + Math.sin(t * 5 + i) * 5;
            const flap = 0.55 + Math.abs(Math.sin(t * 14 + i)) * 0.55;
            return (
              <g key={i} transform={`translate(${px.toFixed(1)}, ${py.toFixed(1)}) scale(${flap.toFixed(2)}, 1)`}>
                <polygon points="0,0 -11,-8 -7,4" fill="#F5F5F4" stroke="#44403C" strokeWidth="1.2" />
                <polygon points="0,0 11,-8 7,4" fill="#F5F5F4" stroke="#44403C" strokeWidth="1.2" />
                <circle r="2.6" fill="#292524" />
              </g>
            );
          })}
        </g>
      );
    }

    case 'cursedSigilRing': {
      const pulse = 0.65 + Math.sin(t * 3.5) * 0.3;
      return (
        <g transform={`rotate(${(t * -18) % 360})`} opacity={pulse}>
          <ellipse rx="112" ry="30" fill="none" stroke="#E11D48" strokeWidth="2.4" />
          <ellipse rx="96" ry="24" fill="none" stroke="#9F1239" strokeWidth="1.6" strokeDasharray="8 6" />
          {[0, 90, 180, 270].map((deg) => (
            <polygon
              key={deg}
              points="0,-38 6,-26 -6,-26"
              fill="#F43F5E"
              transform={`rotate(${deg})`}
            />
          ))}
        </g>
      );
    }

    case 'microSatellites': {
      return (
        <g>
          <ellipse rx="106" ry="30" fill="none" stroke="#94A3B8" strokeWidth="1.1" strokeDasharray="4 6" opacity="0.55" />
          {[0, 2.09, 4.18].map((off, i) => {
            const a = off + t * 0.68;
            const px = Math.cos(a) * 106;
            const py = Math.sin(a) * 30 - 6;
            return (
              <g key={i} transform={`translate(${px.toFixed(1)}, ${py.toFixed(1)})`}>
                <rect x="-12" y="-3" width="8" height="6" fill="#2563EB" stroke="#93C5FD" strokeWidth="0.9" />
                <rect x="4" y="-3" width="8" height="6" fill="#2563EB" stroke="#93C5FD" strokeWidth="0.9" />
                <rect x="-4" y="-4" width="8" height="8" rx="1" fill="#FBBF24" stroke="#78350F" strokeWidth="0.9" />
              </g>
            );
          })}
        </g>
      );
    }

    case 'quantumDebris': {
      return (
        <g>
          {[0, 1.25, 2.5, 3.75, 5].map((off, i) => {
            const a = off + t * 0.58;
            const px = Math.cos(a) * 98;
            const py = Math.sin(a) * 28 - 10;
            return (
              <g key={i} transform={`translate(${px.toFixed(1)}, ${py.toFixed(1)})`}>
                <polygon points="0,-9 6,0 0,9 -6,0" fill="none" stroke="#22D3EE" strokeWidth="1.2" transform="translate(5, -3)" opacity="0.55" />
                <polygon points="0,-9 6,0 0,9 -6,0" fill={i % 2 === 0 ? primary : '#334155'} stroke="#E2E8F0" strokeWidth="1.1" />
              </g>
            );
          })}
        </g>
      );
    }

    case 'sporeRing': {
      return (
        <g>
          {[0, 0.9, 1.8, 2.7, 3.6, 4.5, 5.4].map((off, i) => {
            const a = off + t * 0.42;
            const px = Math.cos(a) * (88 + (i % 2) * 14);
            const py = Math.sin(a) * 32 - 14 + Math.sin(t * 2 + i) * 6;
            return (
              <g key={i} transform={`translate(${px.toFixed(1)}, ${py.toFixed(1)})`}>
                <circle r="7" fill={i % 2 === 0 ? '#A7F3D0' : '#FEF3C7'} opacity="0.28" />
                <circle r="3" fill={i % 2 === 0 ? '#6EE7B7' : '#FDE68A'} opacity="0.92" />
              </g>
            );
          })}
        </g>
      );
    }

    case 'koiSpirits': {
      return (
        <g>
          {[
            { off: 0, body: '#FB7185', glow: '#FDA4AF' },
            { off: Math.PI, body: '#67E8F9', glow: '#A5F3FC' },
          ].map((k, i) => {
            const a = k.off + t * 0.8;
            const px = Math.cos(a) * 96;
            const py = Math.sin(a) * 30 - 8;
            const angle = Math.atan2(Math.cos(a) * 30, -Math.sin(a) * 96) * (180 / Math.PI);
            return (
              <g key={i} transform={`translate(${px.toFixed(1)}, ${py.toFixed(1)}) rotate(${angle.toFixed(1)})`} opacity="0.86">
                <ellipse rx="11" ry="4.5" fill={k.body} />
                <path d="M -9 0 Q -20 -8 -26 0 Q -20 8 -9 0 Z" fill={k.glow} opacity="0.72" />
                <circle cx="6" cy="-1" r="1.2" fill="#FFFFFF" />
              </g>
            );
          })}
        </g>
      );
    }

    default:
      return null;
  }
}
