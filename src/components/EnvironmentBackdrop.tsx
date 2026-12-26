import { useMemo } from 'react';
import {
  generateEnvironmentParticles,
  getHabitatVisualPalette,
} from '../engine/environmentEngine';
import type { EnvironmentLayer } from '../engine/types';

interface EnvironmentBackdropProps {
  environment: EnvironmentLayer;
  timeMs: number;
  pointerX: number;
  pointerY: number;
  pointerActive: boolean;
  rippleOrigin: { x: number; y: number; startedAtMs: number } | null;
}

export function EnvironmentBackdrop({
  environment,
  timeMs,
  pointerX,
  pointerY,
  pointerActive,
  rippleOrigin,
}: EnvironmentBackdropProps) {
  const palette = useMemo(() => getHabitatVisualPalette(environment), [environment]);
  const particles = useMemo(() => generateEnvironmentParticles(environment), [environment]);

  // Subtle lighting cycle modulation (disabled when fixed time is set)
  const slowWave = palette.isFixedTime
    ? 0
    : palette.cycleCode === 'FLK'
      ? Math.sin(timeMs * 0.017) * 0.14 + (Math.sin(timeMs * 0.043) > 0.85 ? -0.18 : 0)
      : palette.cycleCode === 'PLP'
        ? Math.sin(timeMs * 0.0016) * 0.12
        : Math.sin(timeMs * 0.00055) * 0.09;

  const isSilenced = pointerActive && palette.presenceCode === 'SIL';
  const isAmplified = pointerActive && palette.presenceCode === 'AMP';
  const isGlitch = pointerActive && palette.presenceCode === 'STG';

  const tSec = (timeMs / 1000) * (isSilenced ? 0.35 : 1);
  const px = pointerX * 14;
  const py = pointerY * 8;
  const glowBoost = isAmplified ? 0.24 : 0;
  const shaftAlpha = Math.max(0.03, Math.min(0.32, palette.shaftOpacity + slowWave * 0.45 + glowBoost * 0.5));

  // Ripple ring driven by stage tap or pointer entrance on liquid/moss/void habitats
  const rippleElapsed = rippleOrigin ? timeMs - rippleOrigin.startedAtMs : -1;
  const showRipple = rippleOrigin !== null && rippleElapsed >= 0 && rippleElapsed <= 1300;
  const rippleProgress = showRipple ? rippleElapsed / 1300 : 0;
  const rx = rippleOrigin ? 200 + rippleOrigin.x * 135 : 200;
  const ry = rippleOrigin ? 235 + rippleOrigin.y * 95 : 280;

  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden"
      data-habitat-dna={environment.habitat_dna}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 400 400"
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-full block"
      >
        <defs>
          <linearGradient id="env-sky-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={palette.bgTop} />
            <stop offset="56%" stopColor={palette.bgMid} />
            <stop offset="100%" stopColor={palette.bgBottom} />
          </linearGradient>
          <radialGradient id="env-glow-grad" cx="50%" cy="42%" r="58%">
            <stop offset="0%" stopColor={palette.glowColor} stopOpacity={Math.min(0.45, 0.22 + glowBoost + slowWave * 0.3)} />
            <stop offset="58%" stopColor={palette.accentColor} stopOpacity={0.07} />
            <stop offset="100%" stopColor={palette.bgBottom} stopOpacity={0} />
          </radialGradient>
        </defs>

        {/* Base sky gradient + soft radial illumination */}
        <rect width="400" height="400" fill="url(#env-sky-grad)" />
        <rect width="400" height="400" fill="url(#env-glow-grad)" />

        {/* Directional atmospheric light shafts */}
        <g opacity={shaftAlpha} transform={`translate(${px * -0.25}, 0)`}>
          <polygon points="48,0 132,0 210,400 84,400" fill={palette.shaftColor} />
          <polygon points="244,0 326,0 370,400 264,400" fill={palette.shaftColor} opacity="0.65" />
        </g>

        {/* Verticality backdrop silhouettes */}
        {palette.verticality === 'T' && (
          <g fill={palette.horizonColor} opacity="0.62" transform={`translate(${px * -0.3}, 0)`}>
            <rect x="18" y="0" width="38" height="400" />
            <rect x="86" y="0" width="22" height="400" opacity="0.6" />
            <rect x="294" y="0" width="24" height="400" opacity="0.6" />
            <rect x="342" y="0" width="42" height="400" />
          </g>
        )}

        {palette.verticality === 'C' && (
          <g fill={palette.bgBottom} opacity="0.72" transform={`translate(${px * -0.2}, 0)`}>
            <path d="M 0 0 L 400 0 L 400 82 Q 332 42 292 66 Q 245 18 200 44 Q 154 16 108 62 Q 66 36 0 88 Z" />
            <path d="M 0 0 L 58 0 L 42 150 L 0 210 Z" opacity="0.55" />
            <path d="M 342 0 L 400 0 L 400 210 L 358 150 Z" opacity="0.55" />
          </g>
        )}

        {palette.verticality === 'S' && (
          <g fill={palette.bgBottom} opacity="0.68" transform={`translate(${px * -0.25}, 0)`}>
            <path d="M -20 0 L 180 0 Q 126 52 72 68 Q 34 86 -20 120 Z" />
            <path d="M 218 0 L 420 0 L 420 116 Q 362 80 318 60 Q 268 42 218 0 Z" />
          </g>
        )}

        {palette.verticality === 'V' && (
          <g fill="none" stroke={palette.accentColor} opacity={isAmplified ? 0.36 : 0.2}>
            <ellipse
              cx={200 + px * -0.2}
              cy={192 + py * -0.2}
              rx={156}
              ry={44}
              strokeWidth="1.2"
              strokeDasharray="6 8"
              transform={`rotate(${(tSec * 4) % 360} ${200 + px * -0.2} ${192 + py * -0.2})`}
            />
            <ellipse
              cx={200 + px * -0.15}
              cy={192 + py * -0.15}
              rx={116}
              ry={116}
              strokeWidth="0.9"
              strokeDasharray="3 9"
            />
          </g>
        )}

        {/* Terrain foreground silhouette */}
        {palette.terrainShape === 'moss' && (
          <g transform={`translate(${px * 0.22}, ${py * 0.14})`}>
            <path d="M -20 330 Q 65 294 148 318 Q 228 286 308 314 Q 368 296 420 326 L 420 420 L -20 420 Z" fill={palette.horizonColor} opacity="0.88" />
            <path d="M -20 356 Q 82 326 196 346 Q 296 320 420 352 L 420 420 L -20 420 Z" fill={palette.bgBottom} opacity="0.9" />
            <ellipse cx="78" cy="330" rx="22" ry="6" fill={palette.glowColor} opacity="0.24" />
            <ellipse cx="322" cy="322" rx="18" ry="5" fill={palette.glowColor} opacity="0.22" />
          </g>
        )}

        {palette.terrainShape === 'marsh' && (
          <g transform={`translate(${px * 0.2}, 0)`}>
            <rect x="-20" y="318" width="440" height="100" fill={palette.horizonColor} opacity="0.78" />
            <line x1="0" y1="322" x2="400" y2="322" stroke={palette.glowColor} strokeWidth="1" opacity="0.35" />
            <ellipse cx="96" cy="348" rx="34" ry="8" fill={palette.accentColor} opacity="0.32" />
            <ellipse cx="304" cy="356" rx="40" ry="9" fill={palette.accentColor} opacity="0.28" />
            {/* Reeds silhouette */}
            <path d="M 38 354 Q 44 294 34 252 M 46 356 Q 54 304 62 270 M 356 356 Q 348 298 358 258 M 348 358 Q 338 308 328 282" stroke={palette.bgBottom} strokeWidth="4" strokeLinecap="round" fill="none" />
          </g>
        )}

        {palette.terrainShape === 'chrome' && (
          <g transform={`translate(${px * 0.16}, 0)`}>
            <rect x="-20" y="294" width="440" height="126" fill={palette.bgBottom} opacity="0.88" />
            <line x1="0" y1="294" x2="400" y2="294" stroke={palette.glowColor} strokeWidth="1.5" opacity={isGlitch ? 0.85 : 0.45} />
            <g stroke={palette.accentColor} strokeWidth="1" opacity={isGlitch ? 0.42 : 0.24}>
              <line x1="0" y1="312" x2="400" y2="312" />
              <line x1="0" y1="336" x2="400" y2="336" />
              <line x1="0" y1="366" x2="400" y2="366" />
              <line x1="200" y1="294" x2="-40" y2="410" />
              <line x1="200" y1="294" x2="70" y2="410" />
              <line x1="200" y1="294" x2="152" y2="410" />
              <line x1="200" y1="294" x2="248" y2="410" />
              <line x1="200" y1="294" x2="330" y2="410" />
              <line x1="200" y1="294" x2="440" y2="410" />
            </g>
          </g>
        )}

        {palette.terrainShape === 'crystal' && (
          <g transform={`translate(${px * 0.22}, 0)`}>
            <polygon points="-10,410 38,268 78,334 114,312 162,410" fill={palette.horizonColor} opacity="0.82" />
            <polygon points="244,410 296,304 334,332 366,258 416,410" fill={palette.horizonColor} opacity="0.82" />
            <polygon points="38,268 58,342 78,334" fill={palette.glowColor} opacity="0.18" />
            <polygon points="366,258 344,344 334,332" fill={palette.glowColor} opacity="0.18" />
            <rect x="-20" y="346" width="440" height="74" fill={palette.bgBottom} opacity="0.88" />
          </g>
        )}

        {palette.terrainShape === 'grating' && (
          <g>
            <rect x="-20" y="328" width="440" height="92" fill={palette.bgBottom} opacity="0.9" />
            <line x1="0" y1="328" x2="400" y2="328" stroke={palette.accentColor} strokeWidth="2" opacity="0.38" />
            <g stroke={palette.horizonColor} strokeWidth="2" opacity="0.8">
              {[20, 60, 100, 140, 180, 220, 260, 300, 340, 380].map((x) => (
                <line key={x} x1={x} y1="328" x2={x - 16} y2="410" />
              ))}
            </g>
          </g>
        )}

        {palette.terrainShape === 'dunes' && (
          <g transform={`translate(${px * 0.18}, 0)`}>
            <path d="M -20 330 Q 112 288 242 326 Q 332 296 420 322 L 420 420 L -20 420 Z" fill={palette.horizonColor} opacity="0.84" />
            <path d="M -20 356 Q 140 318 292 356 Q 362 340 420 350 L 420 420 L -20 420 Z" fill={palette.bgBottom} opacity="0.88" />
          </g>
        )}

        {palette.terrainShape === 'frost' && (
          <g transform={`translate(${px * 0.2}, 0)`}>
            <polygon points="-20,336 68,318 152,338 244,312 340,334 420,318 420,420 -20,420" fill={palette.horizonColor} opacity="0.86" />
            <polygon points="-20,358 104,342 222,364 336,346 420,360 420,420 -20,420" fill={palette.bgBottom} opacity="0.88" />
            <polyline points="-20,336 68,318 152,338 244,312 340,334 420,318" fill="none" stroke={palette.glowColor} strokeWidth="1.2" opacity="0.45" />
          </g>
        )}

        {palette.terrainShape === 'void' && (
          <g opacity="0.28" stroke={palette.glowColor} fill="none">
            <ellipse cx="200" cy="342" rx="112" ry="18" strokeWidth="1.2" />
            <ellipse cx="200" cy="342" rx="68" ry="10" strokeWidth="1" opacity="0.65" />
          </g>
        )}

        {/* Presence / tap expanding ripple ring */}
        {showRipple && (
          <g data-testid="habitat-ripple-ring" opacity={(1 - rippleProgress) * 0.72}>
            <ellipse
              cx={rx}
              cy={ry}
              rx={16 + rippleProgress * 92}
              ry={6 + rippleProgress * 30}
              fill="none"
              stroke={palette.glowColor}
              strokeWidth="2.2"
            />
            <ellipse
              cx={rx}
              cy={ry}
              rx={6 + rippleProgress * 58}
              ry={3 + rippleProgress * 18}
              fill="none"
              stroke={palette.accentColor}
              strokeWidth="1.2"
            />
          </g>
        )}

        {/* Ambient particles capped for smooth rendering */}
        <g>
          {particles.map((p) => {
            let x = p.baseX + Math.sin(tSec * p.speed + p.phase) * p.driftX;
            let y = p.baseY;

            if (palette.particleType === 'EMB') {
              y = (p.baseY - ((tSec * 28 * p.speed + p.phase * 40) % 360) + 360) % 360 + 10;
            } else if (palette.particleType === 'RND' || palette.particleType === 'ASH') {
              const dropSpeed = palette.particleType === 'RND' ? 120 : 22;
              y = (p.baseY + (tSec * dropSpeed * p.speed + p.phase * 30)) % 390;
              if (palette.particleType === 'RND') {
                x = (p.baseX + tSec * 22) % 400;
              }
            } else {
              y = p.baseY + Math.cos(tSec * p.speed * 0.8 + p.phase) * p.driftY;
            }

            // Cursor-reactive physics (swarm / scatter / plant rebound)
            if (pointerActive) {
              const cx = 200 + pointerX * 130;
              const cy = 200 + pointerY * 130;
              const dx = cx - x;
              const dy = cy - y;
              const dist = Math.hypot(dx, dy) + 1;
              if (palette.presenceCode === 'SWA' && dist < 170) {
                x += (dx / dist) * 18;
                y += (dy / dist) * 18;
              } else if (palette.presenceCode === 'SCA' && dist < 150) {
                x -= (dx / dist) * 28;
                y -= (dy / dist) * 28;
              }
            }

            if (palette.particleType === 'RND') {
              return (
                <line
                  key={p.id}
                  x1={x}
                  y1={y}
                  x2={x + 4}
                  y2={y + 12}
                  stroke={palette.glowColor}
                  strokeWidth="1.2"
                  strokeLinecap="round"
                  opacity={p.alpha * 0.6}
                />
              );
            }

            if (palette.particleType === 'ARC') {
              const flicker = Math.sin(tSec * 9 + p.phase * 3) > 0.55;
              if (!flicker) return null;
              return (
                <polyline
                  key={p.id}
                  points={`${x},${y} ${x + 7},${y - 5} ${x + 12},${y + 3} ${x + 18},${y - 4}`}
                  fill="none"
                  stroke={palette.glowColor}
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  opacity={0.78}
                />
              );
            }

            const pulse = palette.particleType === 'GLW'
              ? 0.45 + 0.55 * Math.abs(Math.sin(tSec * 2.1 + p.phase))
              : 1;

            return (
              <circle
                key={p.id}
                cx={x}
                cy={y}
                r={p.radius}
                fill={palette.particleType === 'EMB' ? '#ffbe6b' : palette.glowColor}
                opacity={Math.min(1, p.alpha * pulse + (isAmplified ? 0.18 : 0))}
              />
            );
          })}
        </g>

        {/* Subtle glitch scanlines when STG is active with user presence */}
        {isGlitch && (
          <g fill={palette.accentColor} opacity="0.14">
            <rect x="0" y={(tSec * 140) % 390} width="400" height="2" />
            <rect x="0" y={((tSec * 140) + 195) % 390} width="400" height="1.5" />
          </g>
        )}
      </svg>
    </div>
  );
}
