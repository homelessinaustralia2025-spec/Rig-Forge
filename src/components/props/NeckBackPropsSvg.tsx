import type { ExpandedPropRenderProps } from './HeadFacePropsSvg';

export function NeckPropsExtraSvg({
  itemId,
  primary,
  strokeW,
  strokeCol,
  t,
}: ExpandedPropRenderProps) {
  switch (itemId) {
    case 'fiberOpticChoker': {
      const shift = Math.sin(t * 5) * 0.35 + 0.65;
      return (
        <g>
          <path d="M -36 -4 Q 0 12 36 -4" fill="none" stroke="#18181B" strokeWidth="10" strokeLinecap="round" />
          <path d="M -34 -4 Q 0 11 34 -4" fill="none" stroke="#22D3EE" strokeWidth="2.2" strokeDasharray="8 5" opacity={shift} />
          <path d="M -32 -1 Q 0 14 32 -1" fill="none" stroke="#F472B6" strokeWidth="2" strokeDasharray="6 6" opacity={1 - shift * 0.4} />
          <polygon points="0,0 8,6 0,13 -8,6" fill="#475569" stroke={primary} strokeWidth="1.8" />
          <circle cx="0" cy="6.5" r="2.2" fill="#E0F2FE" />
        </g>
      );
    }

    case 'dataCableScarf': {
      return (
        <g>
          {/* Draped coil */}
          <path d="M -38 -6 Q 0 14 38 -6" fill="none" stroke={primary} strokeWidth="11" strokeLinecap="round" />
          <path d="M -36 -6 Q 0 13 36 -6" fill="none" stroke="rgba(0,0,0,0.22)" strokeWidth="2" strokeDasharray="4 4" />
          {/* Left hanging cable & RJ-45 plug */}
          <path d="M -18 4 Q -24 20 -20 34" fill="none" stroke={primary} strokeWidth="6.5" strokeLinecap="round" />
          <rect x="-25" y="32" width="10" height="12" rx="2" fill="rgba(226, 232, 240, 0.78)" stroke="#475569" strokeWidth="1.4" />
          <line x1="-22" y1="36" x2="-22" y2="42" stroke="#F59E0B" strokeWidth="1.4" />
          <line x1="-18" y1="36" x2="-18" y2="42" stroke="#F59E0B" strokeWidth="1.4" />
          {/* Right hanging cable & plug */}
          <path d="M 16 4 Q 24 18 18 30" fill="none" stroke={primary} strokeWidth="6.5" strokeLinecap="round" />
          <rect x="13" y="28" width="10" height="12" rx="2" fill="rgba(226, 232, 240, 0.78)" stroke="#475569" strokeWidth="1.4" />
          <circle cx="18" cy="33" r="1.8" fill={Math.sin(t * 7) > 0 ? '#22C55E' : '#166534'} />
        </g>
      );
    }

    case 'grimoireClasp': {
      const bob = Math.sin(t * 2.4) * 3;
      return (
        <g>
          <path d="M -30 -8 Q 0 18 30 -8" fill="none" stroke="#D4AF37" strokeWidth="2" strokeDasharray="3 2" />
          <g transform={`translate(0, ${18 + bob})`}>
            {/* Open gilded spellbook */}
            <path d="M 0 -2 Q -11 -9 -21 -4 L -19 13 Q -10 8 0 14 Z" fill="#FEF3C7" stroke="#78350F" strokeWidth="1.8" strokeLinejoin="round" />
            <path d="M 0 -2 Q 11 -9 21 -4 L 19 13 Q 10 8 0 14 Z" fill="#FDE68A" stroke="#78350F" strokeWidth="1.8" strokeLinejoin="round" />
            <line x1="-14" y1="2" x2="-6" y2="0" stroke="#92400E" strokeWidth="1.2" />
            <line x1="6" y1="0" x2="14" y2="2" stroke="#92400E" strokeWidth="1.2" />
            <path d="M 0 -2 L 0 21 L -3 18 L 0 21 L 3 18" fill="none" stroke={primary} strokeWidth="2.4" strokeLinecap="round" />
          </g>
        </g>
      );
    }

    case 'stormAmulet': {
      const flash = Math.sin(t * 8.5) > 0.78;
      return (
        <g>
          <path d="M -28 -8 Q 0 16 28 -8" fill="none" stroke="#94A3B8" strokeWidth="2" />
          <rect x="-4" y="6" width="8" height="5" rx="1.5" fill="#92400E" />
          <circle cx="0" cy="22" r="13" fill="rgba(56, 189, 248, 0.24)" stroke="#BAE6FD" strokeWidth="1.8" />
          <path d="M -7 20 Q -6 14 -1 16 Q 4 12 8 18 Q 10 23 4 24 L -6 24 Z" fill="#475569" />
          <polyline points="0,20 -3,26 2,26 -1,32" fill="none" stroke={flash ? '#FEF08A' : '#94A3B8'} strokeWidth={flash ? '2.4' : '1.4'} strokeLinecap="round" />
          <circle cx="-4" cy="17" r="1.8" fill="#FFFFFF" opacity="0.65" />
        </g>
      );
    }

    case 'vertebraeTorc': {
      return (
        <g>
          <path d="M -36 -4 Q 0 14 36 -4" fill="none" stroke="#78350F" strokeWidth="2.8" />
          {[-28, -19, -10, 0, 10, 19, 28].map((bx, i) => {
            const by = -4 + Math.cos((bx / 32) * 1.4) * 10;
            const s = i === 3 ? 1.2 : 0.92;
            return (
              <ellipse
                key={bx}
                cx={bx}
                cy={by}
                rx={5 * s}
                ry={6.5 * s}
                fill="#EFE8DC"
                stroke="#44403C"
                strokeWidth="1.4"
              />
            );
          })}
        </g>
      );
    }

    case 'nooseKeyBell': {
      return (
        <g>
          <path d="M -34 -6 Q 0 12 34 -6" fill="none" stroke="#A16207" strokeWidth="6" strokeDasharray="5 2" strokeLinecap="round" />
          <path d="M -34 -6 Q 0 12 34 -6" fill="none" stroke="#713F12" strokeWidth="1.4" />
          {/* Skeleton key */}
          <g transform="translate(-14, 10) rotate(12)">
            <circle cx="0" cy="0" r="4.5" fill="none" stroke="#64748B" strokeWidth="2" />
            <line x1="0" y1="4.5" x2="0" y2="20" stroke="#64748B" strokeWidth="2.4" strokeLinecap="round" />
            <line x1="0" y1="15" x2="4.5" y2="15" stroke="#64748B" strokeWidth="2" />
            <line x1="0" y1="19" x2="3.5" y2="19" stroke="#64748B" strokeWidth="2" />
          </g>
          {/* Cracked brass bell */}
          <g transform="translate(8, 16)">
            <path d="M -8 6 Q -7 -7 0 -8 Q 7 -7 8 6 Z" fill="#CA8A04" stroke="#422006" strokeWidth="1.5" />
            <path d="M -1 -4 L 2 0 L 0 4" fill="none" stroke="#292524" strokeWidth="1.4" />
            <circle cx="0" cy="7.5" r="2.2" fill="#422006" />
          </g>
        </g>
      );
    }

    case 'coolantCoilCollar': {
      const puff = (t * 14) % 14;
      return (
        <g>
          <path d="M -38 -2 Q 0 14 38 -2" fill="none" stroke="#B45309" strokeWidth="10" strokeLinecap="round" />
          {[-24, -12, 0, 12, 24].map((rx) => {
            const ry = -2 + Math.cos((rx / 32) * 1.4) * 9;
            return <rect key={rx} x={rx - 2} y={ry - 6} width="4" height="12" rx="1" fill="#CBD5E1" stroke="#334155" strokeWidth="0.9" />;
          })}
          {/* Cryo vapor wisps */}
          <circle cx={-34 - puff * 0.4} cy={-4 - puff * 0.6} r={3.5 + puff * 0.16} fill="#E0F2FE" opacity={0.6 - puff * 0.04} />
          <circle cx={34 + puff * 0.4} cy={-4 - puff * 0.6} r={3.5 + puff * 0.16} fill="#E0F2FE" opacity={0.6 - puff * 0.04} />
        </g>
      );
    }

    case 'gravGorget': {
      const drift = Math.sin(t * 2.5) * 2.5;
      return (
        <g transform={`translate(0, ${drift})`}>
          {/* Magnetic arc */}
          <path d="M -38 0 Q 0 18 38 0" fill="none" stroke="#38BDF8" strokeWidth="2.2" strokeDasharray="6 4" opacity="0.72" />
          {/* 3 floating alloy gorget plates */}
          <polygon points="-38,-6 -20,2 -22,12 -36,6" fill="#E2E8F0" stroke={strokeCol} strokeWidth={strokeW * 0.75} />
          <polygon points="-14,4 14,4 10,16 -10,16" fill="#CBD5E1" stroke={primary} strokeWidth="2" />
          <polygon points="38,-6 20,2 22,12 36,6" fill="#E2E8F0" stroke={strokeCol} strokeWidth={strokeW * 0.75} />
          <circle cx="0" cy="10" r="2.6" fill={primary} />
        </g>
      );
    }

    case 'venusTrapRuff': {
      return (
        <g>
          {[-28, -14, 0, 14, 28].map((px, i) => {
            const rot = (i - 2) * 24;
            return (
              <g key={px} transform={`translate(${px}, ${i === 2 ? 10 : 5}) rotate(${rot})`}>
                <path d="M -9 -2 Q 0 18 9 -2 Q 0 -8 -9 -2 Z" fill="#65A30D" stroke="#365314" strokeWidth="1.4" />
                <path d="M -6 0 Q 0 12 6 0 Z" fill="#BE123C" opacity="0.88" />
                <path d="M -7 2 L -5 6 M 0 4 L 0 8 M 7 2 L 5 6" stroke="#ECFCCB" strokeWidth="1.2" />
              </g>
            );
          })}
        </g>
      );
    }

    case 'symbioteCollar': {
      const blink = Math.sin(t * 2.7) > -0.9;
      return (
        <g transform="translate(0, 6)">
          <path d="M -40 -4 Q -10 18 0 11 Q 14 4 40 -4" fill="none" stroke="#1E1028" strokeWidth="13" strokeLinecap="round" />
          <path d="M -30 4 Q -36 18 -26 26 M 26 2 Q 36 16 28 26" fill="none" stroke="#3B0764" strokeWidth="5.5" strokeLinecap="round" />
          {/* Tiny blinking amber bead eyes */}
          {blink && (
            <g>
              <circle cx="-18" cy="5" r="3" fill="#FBBF24" />
              <circle cx="0" cy="11" r="3.4" fill="#F59E0B" />
              <circle cx="20" cy="5" r="2.8" fill="#FBBF24" />
              <circle cx="-18" cy="5" r="1.2" fill="#18181B" />
              <circle cx="0" cy="11" r="1.3" fill="#18181B" />
              <circle cx="20" cy="5" r="1.1" fill="#18181B" />
            </g>
          )}
        </g>
      );
    }

    default:
      return null;
  }
}

export function BackPropsExtraSvg({
  itemId,
  primary,
  strokeW,
  strokeCol,
  t,
}: ExpandedPropRenderProps) {
  switch (itemId) {
    case 'foldingDronePack': {
      const spin = (t * 480) % 360;
      return (
        <g>
          {/* Carbon pack body */}
          <polygon points="-28,-32 28,-32 36,16 0,32 -36,16" fill="#1E293B" stroke={strokeCol} strokeWidth={strokeW} />
          {/* Outstretched rotor arms lifted high to clear wings */}
          <line x1="-26" y1="-22" x2="-92" y2="-74" stroke="#475569" strokeWidth="6" strokeLinecap="round" />
          <line x1="26" y1="-22" x2="92" y2="-74" stroke="#475569" strokeWidth="6" strokeLinecap="round" />
          {[-92, 92].map((rx) => (
            <g key={rx} transform={`translate(${rx}, -74)`}>
              <circle r="22" fill="rgba(34, 211, 238, 0.16)" stroke={primary} strokeWidth="2.4" />
              <g transform={`rotate(${spin})`}>
                <line x1="-18" y1="0" x2="18" y2="0" stroke="#E2E8F0" strokeWidth="3" strokeLinecap="round" />
                <line x1="0" y1="-18" x2="0" y2="18" stroke="#E2E8F0" strokeWidth="3" strokeLinecap="round" />
              </g>
              <circle r="4" fill={primary} />
            </g>
          ))}
        </g>
      );
    }

    case 'neonBillboardRig': {
      const flicker = Math.sin(t * 14) > -0.82 ? 1 : 0.45;
      return (
        <g>
          {/* Truss scaffold */}
          <line x1="-54" y1="24" x2="-74" y2="-68" stroke="#64748B" strokeWidth="5" />
          <line x1="-26" y1="24" x2="-74" y2="-44" stroke="#475569" strokeWidth="3.5" />
          {/* Glowing vertical sign */}
          <g transform="translate(-82, -52) rotate(-8)" opacity={flicker}>
            <rect x="-18" y="-36" width="36" height="72" rx="5" fill="#0F172A" stroke="#22D3EE" strokeWidth="3" />
            <polyline points="-8,-20 0,-28 8,-20" fill="none" stroke="#F472B6" strokeWidth="3" strokeLinecap="round" />
            <polyline points="-8,-4 0,-12 8,-4" fill="none" stroke="#22D3EE" strokeWidth="3" strokeLinecap="round" />
            <rect x="-8" y="8" width="16" height="5" rx="1.5" fill={primary} />
            <rect x="-8" y="18" width="16" height="5" rx="1.5" fill="#F472B6" />
          </g>
        </g>
      );
    }

    case 'astrolabeWings': {
      const spin = (t * 14) % 360;
      return (
        <g>
          {[-1, 1].map((side) => (
            <g key={side} transform={`translate(${side * 64}, -8)`}>
              <circle r="40" fill="none" stroke="#D97706" strokeWidth="3.2" opacity="0.88" />
              <ellipse rx="38" ry="18" fill="none" stroke="#FBBF24" strokeWidth="2.2" transform={`rotate(${side * (spin + 24)})`} />
              <ellipse rx="28" ry="10" fill="none" stroke={primary} strokeWidth="1.8" transform={`rotate(${-side * spin})`} />
              <circle cx={Math.cos((spin * Math.PI) / 180) * 40} cy={Math.sin((spin * Math.PI) / 180) * 40} r="4.5" fill="#FEF3C7" />
              <circle r="6" fill="#B45309" stroke="#FEF3C7" strokeWidth="1.4" />
            </g>
          ))}
        </g>
      );
    }

    case 'scrollWheel': {
      return (
        <g transform={`rotate(${(t * 12) % 360})`}>
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const ang = i * 60;
            return (
              <g key={i} transform={`rotate(${ang}) translate(0, -86)`}>
                <rect x="-9" y="-22" width="18" height="44" rx="2" fill="#FEFCE8" stroke="#92400E" strokeWidth="1.8" />
                <line x1="-9" y1="-12" x2="9" y2="-12" stroke="#DC2626" strokeWidth="3" />
                <circle cx="0" cy="4" r="3" fill={primary} />
                <line x1="-4" y1="12" x2="4" y2="12" stroke="#78350F" strokeWidth="1.8" />
              </g>
            );
          })}
        </g>
      );
    }

    case 'ribcageCradle': {
      const pulse = 0.55 + Math.sin(t * 3.4) * 0.35;
      return (
        <g>
          {/* Spectral furnace core */}
          <circle cx="0" cy="2" r="32" fill="#2DD4BF" opacity={pulse * 0.36} />
          <circle cx="0" cy="2" r="16" fill="#5EEAD4" opacity={pulse} />
          {/* Curved ivory ribs */}
          {[-24, -4, 16].map((ry) => (
            <g key={ry}>
              <path d={`M -16 ${ry} Q -78 ${ry - 16} -76 ${ry + 18}`} fill="none" stroke="#EFECE4" strokeWidth="8.5" strokeLinecap="round" />
              <path d={`M 16 ${ry} Q 78 ${ry - 16} 76 ${ry + 18}`} fill="none" stroke="#EFECE4" strokeWidth="8.5" strokeLinecap="round" />
              <path d={`M -16 ${ry} Q -78 ${ry - 16} -76 ${ry + 18}`} fill="none" stroke="#57534E" strokeWidth="1.4" strokeLinecap="round" />
              <path d={`M 16 ${ry} Q 78 ${ry - 16} 76 ${ry + 18}`} fill="none" stroke="#57534E" strokeWidth="1.4" strokeLinecap="round" />
            </g>
          ))}
        </g>
      );
    }

    case 'shadowArms': {
      const wave = Math.sin(t * 2.0) * 6;
      return (
        <g fill="#0B0912" opacity="0.88">
          <path d={`M -26 -24 Q -78 ${-46 + wave} -106 ${-26 + wave} L -116 -34 L -108 -22 L -118 -14 L -104 -14 Q -76 ${-26 + wave} -24 -6 Z`} />
          <path d={`M 26 -24 Q 78 ${-46 - wave} 106 ${-26 - wave} L 116 -34 L 108 -22 L 118 -14 L 104 -14 Q 76 ${-26 - wave} 24 -6 Z`} />
          <path d={`M -28 8 Q -84 ${6 - wave} -108 ${30 - wave} L -118 26 L -108 36 L -114 48 L -98 38 Q -76 ${22 - wave} -26 24 Z`} />
          <path d={`M 28 8 Q 84 ${6 + wave} 108 ${30 + wave} L 118 26 L 108 36 L 114 48 L 98 38 Q 76 ${22 + wave} 26 24 Z`} />
        </g>
      );
    }

    case 'solarSailArray': {
      return (
        <g>
          {[-1, 1].map((side) => (
            <g key={side} transform={`scale(${side}, 1)`}>
              <polygon
                points="22,-18 112,-58 120,16 32,26"
                fill="#F59E0B"
                fillOpacity="0.84"
                stroke="#E2E8F0"
                strokeWidth="2.6"
                strokeLinejoin="round"
              />
              <line x1="22" y1="-18" x2="116" y2="-21" stroke="#78350F" strokeWidth="1.5" opacity="0.65" />
              <line x1="68" y1="-38" x2="76" y2="21" stroke="#78350F" strokeWidth="1.5" opacity="0.65" />
              <line x1="48" y1="-29" x2="54" y2="24" stroke="#FEF3C7" strokeWidth="1.4" opacity="0.6" />
              <line x1="90" y1="-48" x2="98" y2="18" stroke="#FEF3C7" strokeWidth="1.4" opacity="0.6" />
            </g>
          ))}
        </g>
      );
    }

    case 'cryoReactorTank': {
      return (
        <g>
          <rect x="-58" y="-36" width="116" height="66" rx="18" fill="rgba(6, 182, 212, 0.24)" stroke="#64748B" strokeWidth="4" />
          <rect x="-62" y="-42" width="18" height="78" rx="6" fill="#475569" stroke={strokeCol} strokeWidth={strokeW * 0.8} />
          <rect x="44" y="-42" width="18" height="78" rx="6" fill="#475569" stroke={strokeCol} strokeWidth={strokeW * 0.8} />
          <rect x="-44" y="-20" width="88" height="36" rx="8" fill="#06B6D4" opacity="0.52" />
          {[-24, 0, 26].map((bx, i) => (
            <circle key={bx} cx={bx} cy={12 - ((t * 18 + i * 11) % 34)} r="4" fill="#CFFAFE" opacity="0.82" />
          ))}
        </g>
      );
    }

    case 'snailShellPack': {
      return (
        <g transform="translate(18, -6)">
          <circle cx="0" cy="0" r="62" fill="#C26D4A" stroke={strokeCol} strokeWidth={strokeW} />
          <path d="M 0 0 m -44 0 a 44 44 0 1 1 88 0 a 34 34 0 1 1 -68 0 a 22 22 0 1 1 44 0 a 11 11 0 1 1 -22 0" fill="none" stroke="#F5DFC6" strokeWidth="6" strokeLinecap="round" opacity="0.72" />
          {/* Moss cap */}
          <path d="M -42 -42 Q -10 -66 28 -52 Q 8 -34 -28 -30 Z" fill="#5A9E52" stroke={strokeCol} strokeWidth={strokeW * 0.7} />
          <circle cx="-18" cy="-46" r="3" fill="#A3E635" />
        </g>
      );
    }

    case 'sporeFungalCape': {
      return (
        <g>
          {[
            { d: 'M -74 -18 Q 0 -58 74 -18 Q 48 6 0 -2 Q -48 6 -74 -18 Z', fill: '#B45309' },
            { d: 'M -86 14 Q 0 -24 86 14 Q 54 40 0 28 Q -54 40 -86 14 Z', fill: '#D97706' },
            { d: 'M -78 44 Q 0 10 78 44 Q 44 74 0 60 Q -44 74 -78 44 Z', fill: '#7C3AED' },
          ].map((cap, i) => (
            <path key={i} d={cap.d} fill={cap.fill} stroke={strokeCol} strokeWidth={strokeW * 0.85} strokeLinejoin="round" />
          ))}
          {/* Drifting spores */}
          {[-48, -14, 24, 54].map((sx, i) => (
            <circle key={sx} cx={sx} cy={62 + ((t * 14 + i * 7) % 24)} r="3.2" fill="#FEF3C7" opacity="0.78" />
          ))}
        </g>
      );
    }

    default:
      return null;
  }
}
