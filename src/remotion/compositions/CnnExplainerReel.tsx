import { createTikTokStyleCaptions, type Caption } from '@remotion/captions';
import React, { useMemo } from 'react';
import {
  AbsoluteFill,
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import type { TimingsManifest } from '../../lib/types';
import { AudioTrack } from '../components/AudioTrack';
import { DiamondSwordGrid } from '../components/DiamondSwordGrid';

export interface CnnExplainerReelProps {
  timings: TimingsManifest;
}

const COLORS = {
  bg: '#090D16',
  cyan: '#06B6D4',
  amber: '#F59E0B',
  purple: '#8B5CF6',
  blue: '#3B82F6',
  lime: '#C6F932',
  green: '#10B981',
};

const MathBadge: React.FC<{ children: React.ReactNode; color?: string }> = ({
  children,
  color = COLORS.cyan,
}) => (
  <div
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      padding: '12px 26px',
      borderRadius: 16,
      backgroundColor: 'rgba(15, 23, 42, 0.88)',
      border: `1.5px solid ${color}88`,
      boxShadow: `0 0 28px ${color}26`,
      fontFamily: '"Cambria Math", "Times New Roman", Georgia, serif',
      fontSize: 34,
      fontWeight: 700,
      color: '#F8FAFC',
      letterSpacing: '0.02em',
    }}
  >
    {children}
  </div>
);

/* -------------------------------------------------------------------------- */
/* SCENE 1: 3-SECOND SCROLL-STOP HOOK (0:00 - 0:04)                           */
/* -------------------------------------------------------------------------- */
const Scene1Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Appear within 0.2s (6 frames)
  const swordIn = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 260, mass: 0.6 },
  });

  // At 1.5s (frame 45), flash/flip pixels into glowing numbers + sharp zoom pulse
  const flipStart = 45;
  const showNumbers = frame >= flipStart;
  const numberRevealProgress = interpolate(
    frame,
    [flipStart, flipStart + 24],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const zoomPulse =
    frame >= flipStart
      ? 1 +
        0.12 *
          Math.exp(-(frame - flipStart) * 0.14) *
          Math.sin((frame - flipStart) * 0.45)
      : 1;

  const flashOpacity = interpolate(
    frame,
    [flipStart, flipStart + 3, flipStart + 12],
    [0, 0.45, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingTop: 18,
        paddingBottom: 24,
      }}
    >
      {/* Kinetic Title */}
      <div
        style={{
          fontSize: 54,
          fontWeight: 900,
          letterSpacing: '-0.02em',
          textAlign: 'center',
          color: '#FFFFFF',
          textShadow: '0 0 32px rgba(6, 182, 212, 0.45)',
        }}
      >
        HOW AI SEES IMAGES
      </div>

      {/* Bottom Half: 16x16 Pixel-Art Diamond Sword flipping to Matrix */}
      <div
        style={{
          position: 'relative',
          transform: `scale(${interpolate(swordIn, [0, 1], [0.8, 1]) * zoomPulse})`,
        }}
      >
        <DiamondSwordGrid
          size={512}
          showNumbers={showNumbers}
          numberRevealProgress={numberRevealProgress}
        />

        {/* Flash pulse overlay at 1.5s */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: 18,
            backgroundColor: COLORS.cyan,
            opacity: flashOpacity,
            pointerEvents: 'none',
          }}
        />
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 2: LOCAL PATTERNS & SLIDING FILTER                                   */
/* -------------------------------------------------------------------------- */
const Scene2Convolution: React.FC<{ convStartFrame: number }> = ({
  convStartFrame,
}) => {
  const frame = useCurrentFrame();

  const isSliding = frame >= convStartFrame;

  // Slide 3x3 bounding box along the diagonal sword blade
  const pathPoints = [
    { row: 1, col: 12 },
    { row: 2, col: 11 },
    { row: 3, col: 10 },
    { row: 4, col: 9 },
    { row: 5, col: 8 },
    { row: 6, col: 7 },
    { row: 7, col: 6 },
    { row: 8, col: 5 },
    { row: 9, col: 4 },
    { row: 10, col: 3 },
  ];

  const slideFloat = isSliding
    ? interpolate(
        frame,
        [convStartFrame, convStartFrame + 190],
        [0, pathPoints.length - 1],
        { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
      )
    : 3;

  const idx = Math.min(pathPoints.length - 1, Math.floor(slideFloat));
  const nextIdx = Math.min(pathPoints.length - 1, idx + 1);
  const frac = slideFloat - idx;
  const activeBox = {
    row: pathPoints[idx].row + (pathPoints[nextIdx].row - pathPoints[idx].row) * frac,
    col: pathPoints[idx].col + (pathPoints[nextIdx].col - pathPoints[idx].col) * frac,
  };

  const revealedOutputCells = isSliding ? idx + 1 : 0;

  return (
    <div
      style={{
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 24,
      }}
    >
      {/* Top Output Grid (I * K)_{ij} */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 24,
          padding: '18px 26px',
          borderRadius: 22,
          backgroundColor: 'rgba(15, 23, 42, 0.86)',
          border: `1.5px solid ${COLORS.amber}88`,
        }}
      >
        <div>
          <MathBadge color={COLORS.amber}>
            (I * K)<sub style={{ fontSize: 20, marginLeft: 2 }}>ij</sub>
          </MathBadge>
          <div style={{ fontSize: 19, color: '#FCD34D', marginTop: 10, fontFamily: 'monospace' }}>
            {isSliding ? 'Detecting diagonal edges' : '3×3 Local Neighborhood'}
          </div>
        </div>

        {/* 10x10 Output Feature Grid showing diagonal edge cells lighting up */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(10, 1fr)',
            gap: 3,
            width: 190,
            height: 190,
            padding: 8,
            borderRadius: 14,
            backgroundColor: '#050911',
            border: `1.5px solid ${COLORS.amber}`,
          }}
        >
          {Array.from({ length: 100 }).map((_, cellIdx) => {
            const r = Math.floor(cellIdx / 10);
            const c = cellIdx % 10;
            const onDiagonal = r + c === 9 || r + c === 10;
            const stepIndex = 9 - c;
            const lit = onDiagonal && stepIndex < revealedOutputCells;
            return (
              <div
                key={cellIdx}
                style={{
                  borderRadius: 3,
                  backgroundColor: lit
                    ? COLORS.lime
                    : 'rgba(148, 163, 184, 0.14)',
                  boxShadow: lit ? '0 0 10px rgba(198,249,50,0.65)' : 'none',
                }}
              />
            );
          })}
        </div>
      </div>

      {/* Connector Projection Lines */}
      <svg width="320" height="36" viewBox="0 0 320 36">
        <line
          x1="90"
          y1="34"
          x2="160"
          y2="2"
          stroke={isSliding ? COLORS.lime : COLORS.cyan}
          strokeWidth="2.5"
          strokeDasharray="6 4"
        />
        <line
          x1="230"
          y1="34"
          x2="160"
          y2="2"
          stroke={isSliding ? COLORS.lime : COLORS.cyan}
          strokeWidth="2.5"
          strokeDasharray="6 4"
        />
      </svg>

      {/* Math expression I_{i:i+3, j:j+3} above pixel sword */}
      <MathBadge color={COLORS.cyan}>
        I<sub style={{ fontSize: 20, marginLeft: 3 }}>i:i+3, j:j+3</sub>
      </MathBadge>

      <DiamondSwordGrid size={384} highlightBox={activeBox} />
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 3: FEATURE MAPS (4 KERNELS -> 3D ISOMETRIC STACK)                    */
/* -------------------------------------------------------------------------- */
const Scene3FeatureMaps: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Tilt smoothly into 3D isometric stack halfway through scene
  const tiltProgress = interpolate(frame, [110, 175], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const kernels = [
    { label: 'F₁ · Edge', color: COLORS.amber },
    { label: 'F₂ · Blade', color: COLORS.cyan },
    { label: 'F₃ · Hilt', color: COLORS.purple },
    { label: 'F₄ · Glow', color: COLORS.blue },
  ];

  const pop = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 165, mass: 0.75 },
  });

  return (
    <div
      style={{
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 28,
      }}
    >
      <MathBadge color={COLORS.purple}>
        F<sub style={{ fontSize: 20 }}>c</sub> = I * K
        <sub style={{ fontSize: 20 }}>c</sub>
      </MathBadge>

      {/* 4 Color-Coded 3x3 Filter Kernels */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 14,
          width: '100%',
          transform: `scale(${interpolate(pop, [0, 1], [0.9, 1])})`,
        }}
      >
        {kernels.map((k, idx) => (
          <div
            key={k.label}
            style={{
              padding: '14px 10px',
              borderRadius: 16,
              backgroundColor: `${k.color}18`,
              border: `1.5px solid ${k.color}`,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 10,
            }}
          >
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: 3,
                width: 66,
                height: 66,
              }}
            >
              {Array.from({ length: 9 }).map((_, cell) => {
                const active = (cell + idx) % 2 === 0;
                return (
                  <div
                    key={cell}
                    style={{
                      borderRadius: 3,
                      backgroundColor: active ? k.color : 'rgba(255,255,255,0.1)',
                    }}
                  />
                );
              })}
            </div>
            <span style={{ fontFamily: 'monospace', fontSize: 17, fontWeight: 800, color: '#FFF' }}>
              {k.label}
            </span>
          </div>
        ))}
      </div>

      {/* 4 Separate Feature Maps smoothly tilting into 3D Isometric Stack */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: 410,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {kernels.map((k, idx) => {
          const flatX = (idx - 1.5) * 205;
          const flatY = 0;
          const stackX = 0;
          const stackY = (idx - 1.5) * 44;

          const tx = interpolate(tiltProgress, [0, 1], [flatX, stackX]);
          const ty = interpolate(tiltProgress, [0, 1], [flatY, stackY]);
          const rotX = interpolate(tiltProgress, [0, 1], [0, 52]);
          const rotZ = interpolate(tiltProgress, [0, 1], [0, -28]);
          const cardScale = interpolate(tiltProgress, [0, 1], [1, 1.35]);

          return (
            <div
              key={k.label}
              style={{
                position: 'absolute',
                transform: `translate(${tx}px, ${ty}px) perspective(900px) rotateX(${rotX}deg) rotateZ(${rotZ}deg) scale(${cardScale})`,
              }}
            >
              <DiamondSwordGrid size={176} tintColor={k.color} edgeOnlyMode={idx % 2 === 0} />
            </div>
          );
        })}
      </div>

      {tiltProgress > 0.6 && (
        <MathBadge color={COLORS.lime}>
          F = [F₁, F₂, F₃, F₄]
        </MathBadge>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 4: DEEP HIERARCHY — EDGES TO SHAPES                                  */
/* -------------------------------------------------------------------------- */
const Scene4Hierarchy: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const levels = [
    { name: 'Complex Features', desc: 'Sword hilt & blade', color: COLORS.lime, icon: 'sword', delay: 195 },
    { name: 'Shapes', desc: 'Circles & triangles', color: COLORS.purple, icon: 'shapes', delay: 130 },
    { name: 'Textures', desc: 'Checkerboard grids', color: COLORS.cyan, icon: 'checker', delay: 65 },
    { name: 'Edges', desc: 'Diagonal line detectors', color: COLORS.amber, icon: 'edges', delay: 8 },
  ];

  return (
    <div
      style={{
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 22,
      }}
    >
      <MathBadge color={COLORS.cyan}>
        F<sup style={{ fontSize: 18 }}>ℓ+1</sup> = ReLU(F
        <sup style={{ fontSize: 18 }}>ℓ</sup> * K
        <sup style={{ fontSize: 18 }}>ℓ</sup>)
      </MathBadge>

      {/* 4 Rising Layer Stacks (bottom-up visual order, rendered top-down visually) */}
      <div
        style={{
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
        }}
      >
        {levels.map((lvl, idx) => {
          const enter = spring({
            frame: Math.max(0, frame - lvl.delay),
            fps,
            config: { damping: 16, stiffness: 170, mass: 0.75 },
          });
          const active = frame >= lvl.delay;

          return (
            <React.Fragment key={lvl.name}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '18px 24px',
                  borderRadius: 20,
                  backgroundColor: active ? `${lvl.color}18` : 'rgba(15, 23, 42, 0.5)',
                  border: `2px solid ${active ? lvl.color : 'rgba(148,163,184,0.16)'}`,
                  boxShadow: active ? `0 0 28px ${lvl.color}2A` : 'none',
                  opacity: active ? interpolate(enter, [0, 1], [0, 1]) : 0.25,
                  transform: `translateY(${active ? interpolate(enter, [0, 1], [24, 0]) : 12}px)`,
                }}
              >
                {/* Left Isometric Stack Mini Icon + Labels */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
                  <div
                    style={{
                      width: 60,
                      height: 60,
                      borderRadius: 14,
                      backgroundColor: '#050911',
                      border: `1.5px solid ${lvl.color}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
                      {lvl.icon === 'edges' && (
                        <>
                          <line x1="6" y1="30" x2="22" y2="6" stroke={lvl.color} strokeWidth="3" strokeLinecap="round" />
                          <line x1="14" y1="30" x2="30" y2="6" stroke={lvl.color} strokeWidth="3" strokeLinecap="round" />
                        </>
                      )}
                      {lvl.icon === 'checker' && (
                        <>
                          <rect x="6" y="6" width="11" height="11" fill={lvl.color} />
                          <rect x="19" y="19" width="11" height="11" fill={lvl.color} />
                          <rect x="19" y="6" width="11" height="11" stroke={lvl.color} strokeWidth="1.5" />
                          <rect x="6" y="19" width="11" height="11" stroke={lvl.color} strokeWidth="1.5" />
                        </>
                      )}
                      {lvl.icon === 'shapes' && (
                        <>
                          <circle cx="12" cy="13" r="6" stroke={lvl.color} strokeWidth="2.5" />
                          <polygon points="24,14 16,29 31,29" stroke={lvl.color} strokeWidth="2.5" fill="none" />
                        </>
                      )}
                      {lvl.icon === 'sword' && (
                        <>
                          <line x1="8" y1="28" x2="29" y2="7" stroke={lvl.color} strokeWidth="3.5" strokeLinecap="round" />
                          <line x1="10" y1="19" x2="18" y2="27" stroke={COLORS.amber} strokeWidth="3.5" strokeLinecap="round" />
                        </>
                      )}
                    </svg>
                  </div>

                  <div>
                    <div style={{ fontSize: 27, fontWeight: 900, color: '#FFFFFF' }}>
                      {lvl.name}
                    </div>
                    <div style={{ fontSize: 19, color: '#CBD5E1' }}>{lvl.desc}</div>
                  </div>
                </div>

                <span
                  style={{
                    fontFamily: 'monospace',
                    fontSize: 18,
                    fontWeight: 800,
                    color: lvl.color,
                  }}
                >
                  LAYER {4 - idx}
                </span>
              </div>

              {idx < levels.length - 1 && (
                <div
                  style={{
                    alignSelf: 'center',
                    fontSize: 22,
                    fontWeight: 900,
                    color: active ? COLORS.lime : '#334155',
                    marginTop: -10,
                    marginBottom: -10,
                  }}
                >
                  ↑
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 5: FINAL PREDICTION                                                  */
/* -------------------------------------------------------------------------- */
const Scene5Predict: React.FC = () => {
  const frame = useCurrentFrame();

  const barGrow = interpolate(frame, [24, 95], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const rows = [
    { label: 'sword', pct: 96, color: COLORS.green, winner: true },
    { label: 'pickaxe', pct: 3, color: COLORS.cyan, winner: false },
    { label: 'axe', pct: 1, color: COLORS.purple, winner: false },
  ];

  return (
    <div
      style={{
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 28,
      }}
    >
      <MathBadge color={COLORS.green}>p(sword | I)</MathBadge>

      {/* Classifier Cyan Nodes Row */}
      <div
        style={{
          width: '100%',
          padding: '24px 28px',
          borderRadius: 22,
          backgroundColor: 'rgba(15, 23, 42, 0.85)',
          border: `1.5px solid ${COLORS.cyan}88`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 18,
        }}
      >
        <span style={{ fontFamily: 'monospace', fontSize: 19, fontWeight: 800, color: '#67E8F9' }}>
          DENSE CLASSIFIER HEAD
        </span>
        <div style={{ display: 'flex', justifyContent: 'space-around', width: '100%' }}>
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              style={{
                width: 38,
                height: 38,
                borderRadius: '50%',
                backgroundColor: 'rgba(6, 182, 212, 0.25)',
                border: `2.5px solid ${COLORS.cyan}`,
                boxShadow: `0 0 20px ${COLORS.cyan}66`,
              }}
            />
          ))}
        </div>
      </div>

      {/* Live Probability Bar Chart */}
      <div
        style={{
          width: '100%',
          padding: '28px 28px',
          borderRadius: 24,
          backgroundColor: 'rgba(11, 17, 30, 0.92)',
          border: '1.5px solid rgba(148, 163, 184, 0.28)',
          display: 'flex',
          flexDirection: 'column',
          gap: 22,
        }}
      >
        {rows.map((r) => {
          const val = Math.round(r.pct * barGrow);
          return (
            <div key={r.label}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  marginBottom: 8,
                  fontSize: 26,
                  fontWeight: 900,
                }}
              >
                <span style={{ color: r.winner ? '#FFFFFF' : '#94A3B8', fontFamily: 'monospace' }}>
                  {r.label} {r.winner && barGrow > 0.85 ? '✓' : ''}
                </span>
                <span style={{ color: r.winner ? COLORS.lime : '#94A3B8', fontFamily: 'monospace' }}>
                  {val}%
                </span>
              </div>
              <div
                style={{
                  width: '100%',
                  height: 24,
                  borderRadius: 999,
                  backgroundColor: 'rgba(255,255,255,0.08)',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    width: `${Math.max(2, val)}%`,
                    height: '100%',
                    borderRadius: 999,
                    backgroundColor: r.color,
                    boxShadow: r.winner ? `0 0 24px ${COLORS.green}` : 'none',
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 6: SEAMLESS LOOP & PDF CTA                                           */
/* -------------------------------------------------------------------------- */
const Scene6Cta: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pdfPop = spring({
    frame,
    fps,
    config: { damping: 15, stiffness: 170, mass: 0.75 },
  });

  const typedLen = Math.min(3, Math.floor(Math.max(0, frame - 35) / 8));
  const sent = frame >= 75;
  const following = frame >= 120;

  // Seamless zoom back in of the diamond sword on the bottom half
  const swordZoom = interpolate(frame, [0, 260], [0.85, 1.05], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        gap: 18,
      }}
    >
      {/* Top Safe Zone: Glowing PDF Card + Comment Bar + Follow Button */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div
          style={{
            padding: '24px 26px',
            borderRadius: 24,
            background:
              'linear-gradient(145deg, rgba(6,182,212,0.22) 0%, rgba(139,92,246,0.22) 100%)',
            border: `2px solid ${COLORS.lime}`,
            boxShadow: '0 0 36px rgba(198,249,50,0.25)',
            transform: `scale(${interpolate(pdfPop, [0, 1], [0.92, 1])})`,
          }}
        >
          <div
            style={{
              display: 'inline-block',
              padding: '5px 12px',
              borderRadius: 8,
              backgroundColor: COLORS.lime,
              color: '#090D16',
              fontSize: 17,
              fontWeight: 900,
              marginBottom: 10,
            }}
          >
            VISUAL NOTES PDF
          </div>
          <div style={{ fontSize: 26, fontWeight: 900, color: '#FFFFFF', lineHeight: 1.25 }}>
            CNN &amp; DEEP LEARNING VISUAL CHEAT SHEET.pdf
          </div>
        </div>

        {/* Animated Comment Bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '14px 20px',
            borderRadius: 16,
            backgroundColor: '#111827',
            border: '1.5px solid rgba(148,163,184,0.3)',
          }}
        >
          <span style={{ fontSize: 24, fontWeight: 800, color: '#FFFFFF' }}>
            {'PDF'.slice(0, typedLen) || 'Type comment...'}
            {!sent && <span style={{ color: COLORS.lime }}>|</span>}
          </span>
          <span
            style={{
              padding: '8px 18px',
              borderRadius: 12,
              backgroundColor: sent ? COLORS.green : COLORS.cyan,
              color: '#090D16',
              fontSize: 19,
              fontWeight: 900,
            }}
          >
            {sent ? '✓ Sent to your DMs' : 'Send'}
          </span>
        </div>

        {/* Animated Follow Button */}
        <div
          style={{
            alignSelf: 'center',
            padding: '12px 34px',
            borderRadius: 999,
            backgroundColor: following ? '#1E293B' : COLORS.lime,
            border: following ? `2px solid ${COLORS.lime}` : 'none',
            color: following ? COLORS.lime : '#090D16',
            fontSize: 23,
            fontWeight: 900,
          }}
        >
          {following ? 'Following ✓' : 'Follow +'}
        </div>
      </div>

      {/* Bottom Loop: 16x16 Diamond Sword subtly zooming back in */}
      <div
        style={{
          alignSelf: 'center',
          transform: `scale(${swordZoom})`,
        }}
      >
        <DiamondSwordGrid size={340} />
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* MAIN COMPOSITION                                                           */
/* -------------------------------------------------------------------------- */
export const CnnExplainerReel: React.FC<CnnExplainerReelProps> = ({
  timings,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();

  const cues = timings.cues;
  const words = timings.words ?? [];

  const s1Start = cues.hook?.startFrame ?? 0;
  const s2Start = cues.pixels?.startFrame ?? 122;
  const s3Start = cues.fmaps?.startFrame ?? 528;
  const s4Start = cues.layers?.startFrame ?? 827;
  const s5Start = cues.predict?.startFrame ?? 1156;
  const s6Start = cues.cta?.startFrame ?? 1402;

  const boundaries = [s1Start, s2Start, s3Start, s4Start, s5Start, s6Start, durationInFrames];
  let sceneIndex = 0;
  for (let i = 0; i < 6; i++) {
    if (frame >= boundaries[i]) sceneIndex = i;
  }

  const segStart = boundaries[sceneIndex];
  const segEnd = boundaries[sceneIndex + 1];
  const sceneProgress =
    segEnd > segStart ? (frame - segStart) / (segEnd - segStart) : 0;

  const accentByScene = [
    COLORS.cyan,
    COLORS.amber,
    COLORS.purple,
    COLORS.cyan,
    COLORS.green,
    COLORS.lime,
  ];
  const activeAccent = accentByScene[sceneIndex];

  // @remotion/captions TikTok-style page grouping
  const pages = useMemo(() => {
    const captions: Caption[] = words.map((w, i) => ({
      text: i === 0 ? w.word : ` ${w.word}`,
      startMs: Math.round(w.startSec * 1000),
      endMs: Math.round(w.endSec * 1000),
      timestampMs: Math.round(w.startSec * 1000),
      confidence: 1,
    }));
    return createTikTokStyleCaptions({
      captions,
      combineTokensWithinMilliseconds: 1100,
    }).pages;
  }, [words]);

  const currentTimeMs = (frame / fps) * 1000;
  const activePage = useMemo(() => {
    const found = pages.find(
      (p) => currentTimeMs >= p.startMs && currentTimeMs <= p.startMs + p.durationMs + 150
    );
    return found ?? null;
  }, [pages, currentTimeMs]);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.bg,
        color: '#F8FAFC',
        fontFamily:
          'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        overflow: 'hidden',
      }}
    >
      <AudioTrack audioFile={timings.audioFile} />

      {/* Manim/3Blue1Brown Coordinate Grid Background */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(rgba(255, 255, 255, 0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 0.03) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(circle at 48% 55%, ${activeAccent}1F 0%, transparent 72%)`,
        }}
      />

      {/* Top 6-Segment Progress Bar (ZERO Logos or Watermarks) */}
      <div
        style={{
          position: 'absolute',
          top: 48,
          left: 48,
          right: 90,
          display: 'grid',
          gridTemplateColumns: 'repeat(6, 1fr)',
          gap: 10,
          zIndex: 30,
        }}
      >
        {Array.from({ length: 6 }).map((_, idx) => {
          const fill =
            idx < sceneIndex
              ? 1
              : idx === sceneIndex
                ? Math.min(1, Math.max(0, sceneProgress))
                : 0;
          return (
            <div
              key={idx}
              style={{
                height: 6,
                borderRadius: 999,
                backgroundColor: 'rgba(255,255,255,0.16)',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: `${fill * 100}%`,
                  height: '100%',
                  borderRadius: 999,
                  backgroundColor: idx === sceneIndex ? activeAccent : '#F8FAFC',
                }}
              />
            </div>
          );
        })}
      </div>

      {/* @remotion/captions Karaoke Captions (top: 15%) */}
      <div
        style={{
          position: 'absolute',
          top: '15%',
          left: 48,
          right: 90,
          zIndex: 25,
          display: 'flex',
          justifyContent: 'center',
          pointerEvents: 'none',
        }}
      >
        {activePage && (
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              alignItems: 'center',
              gap: '8px 10px',
              padding: '12px 20px',
              borderRadius: 20,
              backgroundColor: 'rgba(9, 13, 22, 0.8)',
              border: '1px solid rgba(255,255,255,0.1)',
              boxShadow: '0 12px 32px rgba(0,0,0,0.45)',
            }}
          >
            {activePage.tokens.map((tok, i) => {
              const nextTok = activePage.tokens[i + 1];
              const isSpoken =
                currentTimeMs >= tok.fromMs &&
                (nextTok ? currentTimeMs < nextTok.fromMs : currentTimeMs <= tok.toMs + 150);
              return (
                <span
                  key={`${tok.text}-${tok.fromMs}-${i}`}
                  style={{
                    display: 'inline-block',
                    padding: isSpoken ? '5px 14px' : '5px 4px',
                    borderRadius: 12,
                    backgroundColor: isSpoken ? COLORS.lime : 'transparent',
                    color: isSpoken ? '#090D16' : '#F8FAFC',
                    fontSize: 40,
                    fontWeight: 900,
                    lineHeight: 1.15,
                    letterSpacing: '-0.02em',
                    boxShadow: isSpoken ? '0 0 22px rgba(198,249,50,0.45)' : 'none',
                  }}
                >
                  {tok.text.trim()}
                </span>
              );
            })}
          </div>
        )}
      </div>

      {/* Main Visual Stage (strictly >= 175px above bottom, 90px right clear) */}
      <div
        style={{
          position: 'absolute',
          top: 465,
          bottom: 185,
          left: 48,
          right: 90,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 15,
        }}
      >
        <Sequence from={s1Start} durationInFrames={Math.max(1, s2Start - s1Start)}>
          <Scene1Hook />
        </Sequence>

        <Sequence from={s2Start} durationInFrames={Math.max(1, s3Start - s2Start)}>
          <Scene2Convolution
            convStartFrame={(cues.conv?.startFrame ?? s2Start + 158) - s2Start}
          />
        </Sequence>

        <Sequence from={s3Start} durationInFrames={Math.max(1, s4Start - s3Start)}>
          <Scene3FeatureMaps />
        </Sequence>

        <Sequence from={s4Start} durationInFrames={Math.max(1, s5Start - s4Start)}>
          <Scene4Hierarchy />
        </Sequence>

        <Sequence from={s5Start} durationInFrames={Math.max(1, s6Start - s5Start)}>
          <Scene5Predict />
        </Sequence>

        <Sequence from={s6Start} durationInFrames={Math.max(1, durationInFrames - s6Start)}>
          <Scene6Cta />
        </Sequence>
      </div>
    </AbsoluteFill>
  );
};
