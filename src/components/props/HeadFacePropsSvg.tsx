export interface ExpandedPropRenderProps {
  itemId: string;
  primary: string;
  strokeW: number;
  strokeCol: string;
  t: number;
  hairColor: string;
}

export function HeadPropsExtraSvg({
  itemId,
  primary,
  strokeW,
  strokeCol,
  t,
}: ExpandedPropRenderProps) {
  switch (itemId) {
    case 'neuralJackCrown': {
      const pulse = 0.55 + Math.sin(t * 6.5) * 0.45;
      return (
        <g>
          {/* Coiled trailing patch cables */}
          <path d="M -34 2 Q -52 12 -46 28 Q -42 36 -31 31" fill="none" stroke="#1E2430" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M 34 2 Q 52 14 46 29 Q 42 37 31 32" fill="none" stroke="#1E2430" strokeWidth="3.2" strokeLinecap="round" />
          {/* Gunmetal circlet */}
          <path d="M -40 4 Q 0 -10 40 4 L 38 12 Q 0 -1 -38 12 Z" fill="#323B4C" stroke={strokeCol} strokeWidth={strokeW} strokeLinejoin="round" />
          {/* 5 coaxial jacks */}
          {[-24, -12, 0, 12, 24].map((jx, idx) => {
            const h = idx === 2 ? -24 : idx === 1 || idx === 3 ? -19 : -14;
            return (
              <g key={jx}>
                <rect x={jx - 3.2} y={h} width="6.4" height={-h + 2} rx="1.6" fill="#525F78" stroke={strokeCol} strokeWidth={strokeW * 0.7} />
                <rect x={jx - 2} y={h - 4} width="4" height="5" rx="1" fill="#E5B552" />
                <circle cx={jx} cy={h + 6} r="1.6" fill={idx % 2 === 0 ? primary : '#FF9F43'} opacity={idx % 2 === 0 ? pulse : 1 - pulse * 0.45} />
              </g>
            );
          })}
        </g>
      );
    }

    case 'glitchHaloRig': {
      const jitter = Math.sin(t * 11) > 0.72 ? 4.5 : 0;
      return (
        <g transform={`translate(0, ${-20 + Math.sin(t * 2.4) * 2.5})`}>
          <ellipse rx="36" ry="9" fill="none" stroke="#FF3B8D" strokeWidth="2.8" strokeDasharray="16 5 8 4" transform={`translate(${jitter * 0.7}, -1.2)`} opacity="0.82" />
          <ellipse rx="36" ry="9" fill="none" stroke="#22D3EE" strokeWidth="3" strokeDasharray="22 6 10 5" transform={`translate(${-jitter * 0.6}, 1.2)`} opacity="0.92" />
          <ellipse rx="34" ry="8" fill="none" stroke={primary} strokeWidth="1.6" opacity="0.55" />
          {/* Glitch scan-bars */}
          <rect x={-26 + jitter} y="-13" width="18" height="2.6" fill="#22D3EE" opacity="0.9" />
          <rect x={10 - jitter} y="9" width="16" height="2.6" fill="#FF3B8D" opacity="0.88" />
          <rect x={-6 + jitter * 0.5} y="-16" width="8" height="2.4" fill="#FFFFFF" opacity="0.85" />
          <rect x={28} y="-6" width="5" height="5" fill="#22D3EE" opacity="0.8" />
          <rect x={-34} y="3" width="4" height="4" fill="#FF3B8D" opacity="0.8" />
        </g>
      );
    }

    case 'ruinObelisk': {
      const bob = Math.sin(t * 2.0) * 4;
      const glow = 0.65 + Math.sin(t * 3.1) * 0.35;
      return (
        <g transform={`translate(0, ${-28 + bob})`}>
          {/* Base floating shadow spark */}
          <ellipse cx="0" cy="22" rx="14" ry="3.2" fill={primary} opacity="0.24" />
          {/* Obelisk shaft */}
          <polygon points="0,-28 11,-14 8,16 -8,16 -11,-14" fill="#9E9382" stroke={strokeCol} strokeWidth={strokeW * 0.9} strokeLinejoin="round" />
          <polygon points="0,-28 11,-14 8,16 0,16" fill="#7D7364" opacity="0.55" />
          {/* Carved amber rune seam */}
          <line x1="0" y1="-16" x2="0" y2="10" stroke="#F8C65B" strokeWidth="2.2" strokeLinecap="round" opacity={glow} />
          <polyline points="-4,-6 0,-10 4,-6 0,-2 -4,-6" fill="none" stroke="#F8C65B" strokeWidth="1.6" opacity={glow} />
          {/* Hanging moss clump */}
          <path d="M -9 -10 Q -13 -3 -10 5 Q -6 1 -5 -6 Z" fill="#5A9F5B" stroke={strokeCol} strokeWidth={strokeW * 0.55} />
          <circle cx="8" cy="-8" r="2.2" fill="#74BF6F" />
        </g>
      );
    }

    case 'antlerTerrarium': {
      const sway = Math.sin(t * 1.9) * 4;
      return (
        <g>
          {/* Left antler branch */}
          <path d="M -14 6 Q -28 -8 -38 -28 M -24 -6 Q -38 -12 -46 -6 M -31 -18 Q -24 -30 -26 -38" fill="none" stroke="#7A5B40" strokeWidth="5.2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M -14 6 Q -28 -8 -38 -28 M -24 -6 Q -38 -12 -46 -6 M -31 -18 Q -24 -30 -26 -38" fill="none" stroke="#B08963" strokeWidth="2" strokeLinecap="round" />
          {/* Right antler branch */}
          <path d="M 14 6 Q 28 -8 38 -28 M 24 -6 Q 38 -12 46 -6 M 31 -18 Q 24 -30 26 -38" fill="none" stroke="#7A5B40" strokeWidth="5.2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M 14 6 Q 28 -8 38 -28 M 24 -6 Q 38 -12 46 -6 M 31 -18 Q 24 -30 26 -38" fill="none" stroke="#B08963" strokeWidth="2" strokeLinecap="round" />
          {/* Hanging terrarium bulbs */}
          <g transform={`translate(-38, -28) rotate(${sway})`}>
            <line x1="0" y1="0" x2="0" y2="11" stroke="#C5B091" strokeWidth="1.4" />
            <circle cx="0" cy="18" r="8.5" fill="rgba(182, 245, 218, 0.28)" stroke="#C7F0DC" strokeWidth="1.6" />
            <path d="M -5 21 Q 0 11 5 21 Z" fill="#5FC47A" />
            <circle cx="-2" cy="16" r="1.4" fill="#FFF7BA" />
          </g>
          <g transform={`translate(38, -28) rotate(${-sway})`}>
            <line x1="0" y1="0" x2="0" y2="11" stroke="#C5B091" strokeWidth="1.4" />
            <circle cx="0" cy="18" r="8.5" fill="rgba(182, 245, 218, 0.28)" stroke="#C7F0DC" strokeWidth="1.6" />
            <path d="M -5 21 Q 0 12 5 21 Z" fill={primary} />
            <circle cx="2" cy="15" r="1.4" fill="#FFF7BA" />
          </g>
        </g>
      );
    }

    case 'weepingCandleCage': {
      const f1 = Math.sin(t * 9) * 1.4;
      const f2 = Math.cos(t * 11) * 1.4;
      return (
        <g>
          {/* Base rim */}
          <ellipse cx="0" cy="5" rx="30" ry="7" fill="#2A262A" stroke={strokeCol} strokeWidth={strokeW * 0.9} />
          {/* Iron dome cage bars */}
          <path d="M -26 4 C -28 -36 28 -36 26 4" fill="none" stroke="#4D484F" strokeWidth="2.8" />
          <path d="M -14 6 C -15 -34 15 -34 14 6" fill="none" stroke="#3D3840" strokeWidth="2.4" />
          <line x1="0" y1="-34" x2="0" y2="7" stroke="#3D3840" strokeWidth="2.4" />
          <circle cx="0" cy="-37" r="4" fill="none" stroke="#4D484F" strokeWidth="2.4" />
          {/* Wax candles */}
          <g>
            <rect x="-22" y="-12" width="7" height="17" rx="1.5" fill="#F2EAD8" stroke="#8F8272" strokeWidth="1.2" />
            <path d="M -20 4 Q -22 13 -19 17" fill="none" stroke="#F2EAD8" strokeWidth="2.4" strokeLinecap="round" />
            <ellipse cx={-18.5 + f1 * 0.4} cy="-16" rx="2.6" ry="5" fill="#FFD166" />
            <rect x="15" y="-10" width="7" height="15" rx="1.5" fill="#F2EAD8" stroke="#8F8272" strokeWidth="1.2" />
            <path d="M 19 4 Q 22 12 18 15" fill="none" stroke="#F2EAD8" strokeWidth="2.2" strokeLinecap="round" />
            <ellipse cx={18.5 + f2 * 0.4} cy="-14" rx="2.4" ry="4.6" fill="#FFD166" />
            <rect x="-3.5" y="-20" width="7" height="24" rx="1.5" fill="#EFE4CC" stroke="#8F8272" strokeWidth="1.2" />
            <ellipse cx={f1 * 0.35} cy="-25" rx="3" ry="6" fill="#FFE082" />
          </g>
        </g>
      );
    }

    case 'eyeballFascinator': {
      const lookX = Math.sin(t * 2.3) * 2.2;
      const lookY = Math.cos(t * 1.9) * 1.5;
      return (
        <g transform="rotate(-10)">
          {/* Velvet saucer base */}
          <ellipse cx="0" cy="4" rx="34" ry="9" fill="#2B1A2E" stroke={strokeCol} strokeWidth={strokeW * 0.9} />
          <ellipse cx="0" cy="1" rx="22" ry="5" fill="#442447" />
          {/* Twisted stalks */}
          <path d="M -14 0 Q -24 -16 -20 -26" fill="none" stroke="#1E1421" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M 2 0 Q -2 -20 4 -34" fill="none" stroke="#1E1421" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M 16 0 Q 26 -14 22 -24" fill="none" stroke="#1E1421" strokeWidth="2.6" strokeLinecap="round" />
          {/* 3 twitching eyeballs */}
          {[
            { x: -20, y: -27, r: 8.5, px: -lookX, py: lookY, iris: '#DC2626' },
            { x: 4, y: -35, r: 10.5, px: lookX, py: -lookY, iris: primary },
            { x: 22, y: -25, r: 7.5, px: lookX * 0.8, py: lookY * 1.1, iris: '#10B981' },
          ].map((e, i) => (
            <g key={i} transform={`translate(${e.x}, ${e.y})`}>
              <circle r={e.r} fill="#F9F4EE" stroke="#3D1F28" strokeWidth="1.8" />
              <circle cx={e.px} cy={e.py} r={e.r * 0.44} fill={e.iris} />
              <circle cx={e.px} cy={e.py} r={e.r * 0.22} fill="#121218" />
              <circle cx={e.px - 2} cy={e.py - 2} r="1.6" fill="#FFFFFF" opacity="0.92" />
            </g>
          ))}
        </g>
      );
    }

    case 'cryoFishbowl': {
      const fx = Math.sin(t * 1.7) * 18;
      const fy = Math.cos(t * 1.7) * 4 - 16;
      const dir = Math.cos(t * 1.7) >= 0 ? 1 : -1;
      return (
        <g>
          {/* Steel flange ring */}
          <rect x="-42" y="2" width="84" height="12" rx="6" fill="#64748B" stroke={strokeCol} strokeWidth={strokeW} />
          {/* Glass dome */}
          <circle cx="0" cy="-26" r="40" fill="rgba(125, 224, 240, 0.22)" stroke="#C7F3FA" strokeWidth="2.8" />
          {/* Sloshing coolant level */}
          <path d="M -36 -14 Q -12 -20 0 -13 Q 18 -7 36 -15 A 38 38 0 0 1 -36 -14 Z" fill="#14B8C4" opacity="0.46" />
          {/* Tiny micro koi-bot */}
          <g transform={`translate(${fx.toFixed(1)}, ${fy.toFixed(1)}) scale(${dir}, 1)`}>
            <ellipse rx="6.5" ry="3.5" fill="#FF9233" stroke="#1E293B" strokeWidth="1.1" />
            <polygon points="-6,0 -11,-4 -11,4" fill="#FFB866" />
            <circle cx="3" cy="-0.8" r="1" fill="#121826" />
          </g>
          {/* Rising bubbles */}
          <circle cx="-18" cy={-26 + ((t * 14) % 18) * -1} r="2.2" fill="#E0FCFF" opacity="0.78" />
          <circle cx="14" cy={-22 + (((t * 12) + 8) % 20) * -1} r="1.8" fill="#E0FCFF" opacity="0.72" />
          {/* Glass specular arc */}
          <path d="M -26 -46 A 32 32 0 0 1 -6 -58" fill="none" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" opacity="0.65" />
        </g>
      );
    }

    case 'dishTiara': {
      const wave = (t * 2.2) % 1;
      return (
        <g>
          {/* Alloy tiara band */}
          <path d="M -34 6 Q 0 -6 34 6 L 31 12 Q 0 1 -31 12 Z" fill="#CBD5E1" stroke={strokeCol} strokeWidth={strokeW * 0.9} />
          {/* Left parabolic dish */}
          <g transform="translate(-22, -6) rotate(-26)">
            <path d="M -14 0 A 14 14 0 0 0 14 0 Z" fill="#E2E8F0" stroke="#475569" strokeWidth="1.8" />
            <line x1="0" y1="0" x2="0" y2="-12" stroke="#475569" strokeWidth="2" />
            <circle cx="0" cy="-12" r="2.5" fill={primary} />
            <path d="M -8 -16 A 10 10 0 0 1 8 -16" fill="none" stroke={primary} strokeWidth="1.6" opacity={1 - wave} />
          </g>
          {/* Right parabolic dish */}
          <g transform="translate(22, -6) rotate(26)">
            <path d="M -14 0 A 14 14 0 0 0 14 0 Z" fill="#E2E8F0" stroke="#475569" strokeWidth="1.8" />
            <line x1="0" y1="0" x2="0" y2="-12" stroke="#475569" strokeWidth="2" />
            <circle cx="0" cy="-12" r="2.5" fill={primary} />
            <path d="M -8 -16 A 10 10 0 0 1 8 -16" fill="none" stroke={primary} strokeWidth="1.6" opacity={wave} />
          </g>
          <circle cx="0" cy="-2" r="4" fill={primary} stroke={strokeCol} strokeWidth={strokeW * 0.6} />
        </g>
      );
    }

    case 'cordycepsCrown': {
      return (
        <g>
          {[
            { d: 'M -12 6 Q -24 -12 -18 -26 Q -14 -34 -22 -42', cx: -22, cy: -42, r: 5.5, col: '#F97316' },
            { d: 'M 0 6 Q -6 -16 4 -32 Q 8 -38 2 -46', cx: 2, cy: -46, r: 6.5, col: '#FB923C' },
            { d: 'M 14 6 Q 28 -10 22 -24 Q 18 -30 28 -36', cx: 28, cy: -36, r: 5, col: '#EA580C' },
            { d: 'M -24 8 Q -34 -4 -30 -16', cx: -30, cy: -16, r: 4, col: '#F59E0B' },
          ].map((s, i) => (
            <g key={i}>
              <path d={s.d} fill="none" stroke={s.col} strokeWidth="5.2" strokeLinecap="round" />
              <path d={s.d} fill="none" stroke={strokeCol} strokeWidth={strokeW * 0.45} strokeLinecap="round" opacity="0.45" />
              <circle cx={s.cx} cy={s.cy} r={s.r} fill="#FDBA74" stroke="#9A3412" strokeWidth="1.4" />
              <circle cx={s.cx - 1.4} cy={s.cy - 1.4} r="1.5" fill="#FFF7ED" />
            </g>
          ))}
          {/* Drifting amber spores */}
          {[0, 1, 2].map((i) => (
            <circle
              key={i}
              cx={-18 + i * 20 + Math.sin(t * 2 + i) * 4}
              cy={-48 - ((t * 10 + i * 6) % 14)}
              r="2.2"
              fill="#FDE68A"
              opacity={0.78 - ((t * 0.5 + i * 0.3) % 0.55)}
            />
          ))}
        </g>
      );
    }

    case 'biolumeCoralCrest': {
      const glow = 0.72 + Math.sin(t * 2.8) * 0.28;
      return (
        <g>
          <path d="M -26 6 Q -38 -12 -32 -28 M -32 -16 L -44 -20" fill="none" stroke="#0D9488" strokeWidth="7" strokeLinecap="round" />
          <path d="M -10 4 Q -14 -20 -6 -38 M -10 -22 L 2 -28" fill="none" stroke="#14B8A6" strokeWidth="7.5" strokeLinecap="round" />
          <path d="M 10 4 Q 18 -18 12 -34 M 14 -18 L 28 -24" fill="none" stroke="#0F766E" strokeWidth="7" strokeLinecap="round" />
          <path d="M 24 6 Q 36 -6 38 -18" fill="none" stroke="#14B8A6" strokeWidth="6" strokeLinecap="round" />
          {/* Bioluminescent magenta-pink coral tips */}
          {[
            [-32, -28], [-44, -20], [-6, -38], [2, -28], [12, -34], [28, -24], [38, -18],
          ].map(([cx, cy], i) => (
            <g key={i} opacity={glow}>
              <circle cx={cx} cy={cy} r="6.5" fill={primary} opacity="0.28" />
              <circle cx={cx} cy={cy} r="3.2" fill="#F472B6" />
              <circle cx={cx} cy={cy} r="1.4" fill="#FDF2F8" />
            </g>
          ))}
        </g>
      );
    }

    default:
      return null;
  }
}

export function FacePropsExtraSvg({
  itemId,
  primary,
  strokeW,
  strokeCol,
  t,
}: ExpandedPropRenderProps) {
  switch (itemId) {
    case 'barcodeOptic': {
      const sweepY = -7 + ((t * 18) % 14);
      return (
        <g>
          <rect x="-42" y="-11" width="84" height="22" rx="5" fill="#181C26" stroke={strokeCol} strokeWidth={strokeW} />
          {/* Inventory barcode stripes */}
          {[-34, -28, -24, -17, -12, -6, 0, 5, 11, 18, 22, 29, 34].map((bx, i) => (
            <rect
              key={bx}
              x={bx}
              y="-7"
              width={i % 3 === 0 ? 3.5 : 1.8}
              height="14"
              fill={i % 4 === 0 ? primary : '#E2E8F0'}
              opacity={0.85}
            />
          ))}
          <line x1="-40" y1={sweepY} x2="40" y2={sweepY} stroke="#FF3B5C" strokeWidth="2.2" />
        </g>
      );
    }

    case 'neonOniMask': {
      return (
        <g transform="translate(0, 14)">
          <path d="M -38 -8 L -18 -2 L 0 4 L 18 -2 L 38 -8 L 32 16 Q 0 28 -32 16 Z" fill="#1E1B24" stroke={primary} strokeWidth="2.2" strokeLinejoin="round" />
          {/* Cyber jaw seam */}
          <path d="M -28 2 L -12 8 L 0 12 L 12 8 L 28 2" fill="none" stroke={primary} strokeWidth="1.8" opacity="0.85" />
          {/* Upturned white-hot tusks */}
          <path d="M -22 14 Q -28 -2 -18 -8 Q -15 4 -12 12 Z" fill="#F8FAFC" stroke={primary} strokeWidth="1.4" strokeLinejoin="round" />
          <path d="M 22 14 Q 28 -2 18 -8 Q 15 4 12 12 Z" fill="#F8FAFC" stroke={primary} strokeWidth="1.4" strokeLinejoin="round" />
          {/* Cheek vents */}
          <line x1="-30" y1="8" x2="-24" y2="10" stroke="#94A3B8" strokeWidth="1.6" />
          <line x1="24" y1="10" x2="30" y2="8" stroke="#94A3B8" strokeWidth="1.6" />
        </g>
      );
    }

    case 'runeBlindfold': {
      const shimmer = 0.65 + Math.sin(t * 3.0) * 0.35;
      return (
        <g>
          {/* Trailing cloth ribbon */}
          <path d="M 38 -4 Q 54 6 50 28 L 42 24 Q 45 8 34 2 Z" fill="#312E81" stroke={strokeCol} strokeWidth={strokeW * 0.75} />
          <path d="M -44 -10 Q 0 -18 44 -10 L 42 10 Q 0 18 -42 10 Z" fill="#3730A3" stroke={strokeCol} strokeWidth={strokeW * 0.85} />
          {/* Hovering gilded runes */}
          <g stroke="#FBBF24" strokeWidth="2" fill="none" strokeLinecap="round" opacity={shimmer}>
            <path d="M -20 -4 L -20 4 M -24 -1 L -16 -1" />
            <polygon points="0,-6 6,0 0,6 -6,0" />
            <path d="M 20 -5 L 24 0 L 20 5 L 16 0" />
          </g>
        </g>
      );
    }

    case 'mothMasquerade': {
      return (
        <g>
          <path
            d="M 0 -4 C -12 -18 -44 -20 -48 2 C -46 14 -24 16 -14 8 C -8 4 -4 0 0 0 C 4 0 8 4 14 8 C 24 16 46 14 48 2 C 44 -20 12 -18 0 -4 Z"
            fill="#ECFDF5"
            fillOpacity="0.9"
            stroke={primary}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          {/* Cutout eye sockets */}
          <ellipse cx="-20" cy="0" rx="10" ry="7" fill="#1E293B" opacity="0.55" />
          <ellipse cx="20" cy="0" rx="10" ry="7" fill="#1E293B" opacity="0.55" />
          {/* Gold temple flicks & spots */}
          <circle cx="-38" cy="2" r="3" fill={primary} />
          <circle cx="38" cy="2" r="3" fill={primary} />
          <path d="M -38 -12 Q -46 -26 -34 -28" fill="none" stroke="#D4AF37" strokeWidth="2" strokeLinecap="round" />
          <path d="M 38 -12 Q 46 -26 34 -28" fill="none" stroke="#D4AF37" strokeWidth="2" strokeLinecap="round" />
        </g>
      );
    }

    case 'porcelainCrackMask': {
      return (
        <g>
          <path
            d="M -34 -14 Q 0 -19 34 -14 Q 38 8 18 24 Q 0 30 -18 24 Q -38 8 -34 -14 Z"
            fill="#F7F5F2"
            fillOpacity="0.96"
            stroke="#57534E"
            strokeWidth="2"
          />
          {/* Hollow eyes */}
          <ellipse cx="-16" cy="-1" rx="9" ry="7" fill="#18181B" />
          <ellipse cx="16" cy="-1" rx="9" ry="7" fill="#18181B" />
          {/* Doll blush */}
          <ellipse cx="-22" cy="12" rx="6" ry="3.5" fill="#FDA4AF" opacity="0.5" />
          <ellipse cx="22" cy="12" rx="6" ry="3.5" fill="#FDA4AF" opacity="0.5" />
          {/* Weeping black cracks */}
          <path d="M -16 -16 L -12 -8 L -16 -4 M -15 6 L -13 15 L -18 21" fill="none" stroke="#1C1917" strokeWidth="1.7" strokeLinecap="round" />
          <path d="M 10 -15 L 15 -7 M 13 16 L 9 25" fill="none" stroke="#1C1917" strokeWidth="1.4" strokeLinecap="round" />
        </g>
      );
    }

    case 'zipperMouthGuard': {
      return (
        <g transform="translate(0, 18)">
          <path d="M -30 -8 Q 0 -14 30 -8 L 26 12 Q 0 18 -26 12 Z" fill="#27272A" stroke={strokeCol} strokeWidth={strokeW * 0.9} strokeLinejoin="round" />
          {/* Zipper track & brass teeth */}
          <line x1="-22" y1="2" x2="22" y2="2" stroke="#18181B" strokeWidth="5" />
          {[-18, -12, -6, 0, 6, 12, 18].map((zx) => (
            <rect key={zx} x={zx - 2} y="-1.5" width="3.5" height="7" rx="0.8" fill="#D97706" />
          ))}
          {/* Pull tab */}
          <rect x="14" y="2" width="5" height="9" rx="1.5" fill="#FBBF24" stroke="#78350F" strokeWidth="1" />
          {/* Cross stitches */}
          <path d="M -24 -4 L -20 -8 M -24 -8 L -20 -4 M 20 -4 L 24 -8 M 20 -8 L 24 -4" stroke="#E11D48" strokeWidth="1.5" strokeLinecap="round" />
        </g>
      );
    }

    case 'triLensGoggles': {
      const spin = (t * 40) % 360;
      return (
        <g>
          {/* Strap */}
          <rect x="-46" y="-8" width="92" height="16" rx="6" fill="#475569" stroke={strokeCol} strokeWidth={strokeW * 0.85} />
          {/* Main pair */}
          <circle cx="-22" cy="0" r="14" fill="#0F172A" stroke="#D97706" strokeWidth="3.5" />
          <circle cx="-22" cy="0" r="9.5" fill="#10B981" opacity="0.72" />
          <circle cx="20" cy="0" r="15.5" fill="#0F172A" stroke="#D97706" strokeWidth="3.5" />
          <circle cx="20" cy="0" r="10.8" fill="#10B981" opacity="0.78" />
          {/* Third offset radar lens */}
          <g transform="translate(0, -14)">
            <circle r="11" fill="#0F172A" stroke="#CBD5E1" strokeWidth="2.8" />
            <circle r="7.2" fill="#34D399" opacity="0.82" />
            <line x1="-5" y1="0" x2="5" y2="0" stroke="#064E3B" strokeWidth="1.4" transform={`rotate(${spin})`} />
          </g>
          <circle cx="17" cy="-4" r="2.6" fill="#ECFDF5" opacity="0.9" />
          <circle cx="-25" cy="-4" r="2.2" fill="#ECFDF5" opacity="0.85" />
        </g>
      );
    }

    case 'oxygenBreather': {
      return (
        <g transform="translate(0, 14)">
          {/* Twin corrugated hoses */}
          <path d="M -14 4 Q -38 8 -46 28" fill="none" stroke="#94A3B8" strokeWidth="6" strokeDasharray="4 2" strokeLinecap="round" />
          <path d="M 14 4 Q 38 8 46 28" fill="none" stroke="#94A3B8" strokeWidth="6" strokeDasharray="4 2" strokeLinecap="round" />
          {/* Titanium valve pod */}
          <polygon points="0,-10 16,-2 12,14 -12,14 -16,-2" fill="#CBD5E1" stroke={strokeCol} strokeWidth={strokeW * 0.9} strokeLinejoin="round" />
          <circle cx="0" cy="3" r="6" fill="#0F172A" stroke="#38BDF8" strokeWidth="2.2" />
          <circle cx="0" cy="3" r="2.5" fill={primary} opacity="0.9" />
        </g>
      );
    }

    case 'lichenBeardVeil': {
      const sway = Math.sin(t * 1.6) * 2.5;
      return (
        <g transform={`translate(${sway * 0.4}, 16)`}>
          {[-26, -16, -6, 4, 14, 24].map((lx, i) => {
            const len = i === 2 || i === 3 ? 34 : i === 1 || i === 4 ? 26 : 19;
            return (
              <g key={lx}>
                <path
                  d={`M ${lx} -4 Q ${lx + (i % 2 === 0 ? -4 : 4)} ${len * 0.5} ${lx + sway * 0.5} ${len}`}
                  fill="none"
                  stroke={i % 2 === 0 ? '#9EB89A' : '#B7CEAF'}
                  strokeWidth="5.8"
                  strokeLinecap="round"
                />
                <circle cx={lx + sway * 0.5} cy={len} r="2.4" fill="#E0F7FA" opacity="0.88" />
              </g>
            );
          })}
          <circle cx="-12" cy="8" r="2.5" fill="#D9F99D" opacity="0.8" />
          <circle cx="10" cy="14" r="2.2" fill="#D9F99D" opacity="0.8" />
        </g>
      );
    }

    case 'compoundEyes': {
      return (
        <g>
          {[-22, 22].map((ex) => (
            <g key={ex} transform={`translate(${ex}, 0)`}>
              <ellipse rx="15" ry="13" fill="#D97706" stroke="#451A03" strokeWidth="2.4" />
              <ellipse rx="12" ry="10" fill="#F59E0B" />
              {/* Honeycomb grid */}
              <path d="M -8 -4 L 8 -4 M -10 1 L 10 1 M -6 6 L 6 6 M -4 -9 L -4 9 M 4 -9 L 4 9" stroke="#78350F" strokeWidth="0.95" opacity="0.52" />
              <ellipse cx="-4" cy="-5" rx="4.5" ry="2.6" fill="#FEF3C7" opacity="0.72" />
            </g>
          ))}
          <path d="M -7 -2 Q 0 -7 7 -2" fill="none" stroke="#451A03" strokeWidth="2.6" strokeLinecap="round" />
        </g>
      );
    }

    default:
      return null;
  }
}
