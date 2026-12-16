import React, { useMemo } from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import type { TimingsManifest } from '../../lib/types';
import { AudioTrack } from '../components/AudioTrack';

export interface Ep05RagExplainerProps {
  timings: TimingsManifest;
}

const CLAMP = {
  extrapolateLeft: 'clamp' as const,
  extrapolateRight: 'clamp' as const,
};

const EASE_OUT = Easing.out(Easing.cubic);
const EASE_IN_OUT = Easing.inOut(Easing.cubic);

const FONT_SANS =
  'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
const FONT_MONO =
  '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';

const C = {
  bg: '#070709',
  card: 'rgba(14, 15, 20, 0.92)',
  cardSoft: 'rgba(20, 22, 30, 0.85)',
  white: '#FFFFFF',
  muted: 'rgba(255, 255, 255, 0.58)',
  dim: 'rgba(255, 255, 255, 0.34)',
  line: 'rgba(255, 255, 255, 0.22)',
  lineBright: 'rgba(255, 255, 255, 0.78)',
  blue: '#3DA9FF',
  blueSoft: 'rgba(61, 169, 255, 0.14)',
} as const;

/* -------------------------------------------------------------------------- */
/* SFX HELPER                                                                 */
/* -------------------------------------------------------------------------- */
const SfxAt: React.FC<{
  frames: number[];
  src: string;
  volume: number;
  duration?: number;
}> = ({ frames, src, volume, duration = 14 }) => (
  <>
    {frames.map((at, idx) => (
      <Sequence
        key={`${src}-${at}-${idx}`}
        from={Math.max(0, Math.round(at))}
        durationInFrames={duration}
      >
        <Audio src={staticFile(src)} volume={volume} />
      </Sequence>
    ))}
  </>
);

/* -------------------------------------------------------------------------- */
/* DETERMINISTIC HELPER FUNCTIONS                                             */
/* -------------------------------------------------------------------------- */
function typeSlice(text: string, progress: number): string {
  const p = Math.max(0, Math.min(1, progress));
  return text.slice(0, Math.floor(p * text.length));
}

function sampleSegment(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  count: number
): Array<[number, number]> {
  const pts: Array<[number, number]> = [];
  for (let i = 0; i < count; i++) {
    const t = count === 1 ? 0.5 : i / (count - 1);
    pts.push([x1 + (x2 - x1) * t, y1 + (y2 - y1) * t]);
  }
  return pts;
}

function buildRagLetterTargets(): Array<[number, number]> {
  const pts: Array<[number, number]> = [];
  // Letter R (x: -250 .. -120, y: -95 .. 95)
  pts.push(...sampleSegment(-245, -95, -245, 95, 16));
  pts.push(...sampleSegment(-245, -95, -145, -95, 9));
  pts.push(...sampleSegment(-145, -95, -130, -50, 5));
  pts.push(...sampleSegment(-130, -50, -145, -5, 5));
  pts.push(...sampleSegment(-145, -5, -245, -5, 9));
  pts.push(...sampleSegment(-185, -5, -125, 95, 11));

  // Letter A (x: -60 .. +70, y: -95 .. 95)
  pts.push(...sampleSegment(5, -95, -62, 95, 15));
  pts.push(...sampleSegment(5, -95, 72, 95, 15));
  pts.push(...sampleSegment(-35, 22, 45, 22, 9));

  // Letter G (x: +125 .. +255, y: -95 .. 95)
  pts.push(...sampleSegment(245, -70, 210, -95, 5));
  pts.push(...sampleSegment(210, -95, 155, -95, 6));
  pts.push(...sampleSegment(155, -95, 130, -45, 6));
  pts.push(...sampleSegment(130, -45, 130, 45, 9));
  pts.push(...sampleSegment(130, 45, 155, 95, 6));
  pts.push(...sampleSegment(155, 95, 225, 95, 7));
  pts.push(...sampleSegment(225, 95, 248, 50, 6));
  pts.push(...sampleSegment(248, 50, 248, 8, 5));
  pts.push(...sampleSegment(248, 8, 195, 8, 6));

  return pts;
}

const RAG_LETTER_POINTS = buildRagLetterTargets();

interface SphereDot3D {
  x: number;
  y: number;
  z: number;
  size: number;
}

function buildFibonacciSphere(
  count: number,
  radius: number,
  shellSpread = 0.14
): SphereDot3D[] {
  const pts: SphereDot3D[] = [];
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count;
    const yUnit = 1 - 2 * t;
    const rSlice = Math.sqrt(Math.max(0, 1 - yUnit * yUnit));
    const theta = goldenAngle * i;
    const pseudo = Math.sin(i * 12.9898 + 78.233) * 0.5;
    const r = radius * (1 + pseudo * shellSpread);
    pts.push({
      x: Math.cos(theta) * rSlice * r,
      y: yUnit * r,
      z: Math.sin(theta) * rSlice * r,
      size: 1.8 + Math.abs(Math.cos(i * 7.13)) * 1.9,
    });
  }
  return pts;
}

function project3D(
  x: number,
  y: number,
  z: number,
  yaw: number,
  pitch: number,
  fov = 560
): { sx: number; sy: number; scale: number; alpha: number; zDepth: number } {
  const cy = Math.cos(yaw);
  const syYaw = Math.sin(yaw);
  const x1 = x * cy + z * syYaw;
  const z1 = -x * syYaw + z * cy;

  const cp = Math.cos(pitch);
  const sp = Math.sin(pitch);
  const y2 = y * cp - z1 * sp;
  const z2 = y * sp + z1 * cp;

  const scale = fov / Math.max(120, fov + z2);
  const alpha = interpolate(z2, [-240, 240], [1, 0.25], CLAMP);
  return {
    sx: x1 * scale,
    sy: y2 * scale,
    scale,
    alpha,
    zDepth: z2,
  };
}

const HOOK_DOT_SPHERE = buildFibonacciSphere(240, 195, 0.22);
const CLUSTER_SPHERE_TEMPLATE = buildFibonacciSphere(28, 42, 0.35);

/* -------------------------------------------------------------------------- */
/* PERSPECTIVE FLOOR GRID + PERSISTENT TOP CHROME + SEGMENTED BAR             */
/* -------------------------------------------------------------------------- */
const PerspectiveGridBg: React.FC = () => {
  const verticals = [-6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6];
  const horizontals = [0.05, 0.12, 0.21, 0.33, 0.48, 0.66, 0.86];

  return (
    <svg
      viewBox="0 0 1080 1920"
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
      }}
    >
      <defs>
        <linearGradient id="gridFade" x1="0" y1="0.45" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="28%" stopColor="#FFFFFF" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.11" />
        </linearGradient>
        <radialGradient id="centerGlow" cx="50%" cy="54%" r="48%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.065" />
          <stop offset="55%" stopColor="#3DA9FF" stopOpacity="0.025" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x="0" y="0" width="1080" height="1920" fill="url(#centerGlow)" />
      <g stroke="url(#gridFade)" strokeWidth="1.2">
        {verticals.map((i) => (
          <line
            key={`v-${i}`}
            x1={540 + i * 75}
            y1={840}
            x2={540 + i * 280}
            y2={1920}
          />
        ))}
        {horizontals.map((t, idx) => {
          const y = 840 + t * 1080;
          return <line key={`h-${idx}`} x1="0" y1={y} x2="1080" y2={y} />;
        })}
      </g>
    </svg>
  );
};

interface SegmentBoundary {
  startFrame: number;
  endFrame: number;
}

const PersistentHeader: React.FC<{
  segments: SegmentBoundary[];
}> = ({ segments }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const progressPct = interpolate(
    frame,
    [0, Math.max(1, durationInFrames - 1)],
    [0, 100],
    CLAMP
  );

  return (
    <div
      style={{
        position: 'absolute',
        top: 86,
        left: 44,
        right: 44,
        zIndex: 40,
        display: 'flex',
        flexDirection: 'column',
        gap: 16,
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <span
          style={{
            fontFamily: FONT_SANS,
            fontSize: 22,
            fontWeight: 800,
            letterSpacing: '0.16em',
            color: C.white,
          }}
        >
          ML EXPLAINER
        </span>
        <span
          style={{
            fontFamily: FONT_MONO,
            fontSize: 20,
            fontWeight: 600,
            letterSpacing: '0.1em',
            color: C.muted,
          }}
        >
          EP 05 / RAG
        </span>
      </div>

      {/* Segmented progress bar */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: 12,
          display: 'flex',
          alignItems: 'center',
        }}
      >
        <div
          style={{
            width: '100%',
            height: 2.5,
            backgroundColor: 'rgba(255, 255, 255, 0.16)',
            position: 'relative',
          }}
        >
          <div
            style={{
              width: `${progressPct}%`,
              height: '100%',
              backgroundColor: C.white,
              boxShadow: '0 0 10px rgba(255,255,255,0.6)',
            }}
          />
        </div>

        {/* Segment tick marks */}
        {segments.map((seg, idx) => {
          const pct = (seg.startFrame / Math.max(1, durationInFrames)) * 100;
          return (
            <div
              key={`tick-${idx}`}
              style={{
                position: 'absolute',
                left: `${pct}%`,
                top: 1,
                width: 2,
                height: 10,
                backgroundColor:
                  frame >= seg.startFrame
                    ? 'rgba(255,255,255,0.75)'
                    : 'rgba(255,255,255,0.28)',
              }}
            />
          );
        })}

        {/* Leading glowing dot */}
        <div
          style={{
            position: 'absolute',
            left: `calc(${progressPct}% - 5px)`,
            width: 10,
            height: 10,
            borderRadius: '50%',
            backgroundColor: C.white,
            boxShadow: '0 0 14px rgba(255,255,255,0.9)',
          }}
        />
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* FOOTER SUBTITLE & SCENE FRAME (Body above, Subtitle in footer)             */
/* -------------------------------------------------------------------------- */
type HeadlinePart = { text: string; underline?: boolean; blue?: boolean };

const KineticHeadline: React.FC<{
  parts: HeadlinePart[];
  enterFrame?: number;
  fontSize?: number;
}> = ({ parts, enterFrame = 0, fontSize = 40 }) => {
  const frame = useCurrentFrame();
  const local = Math.max(0, frame - enterFrame);
  const opacity = interpolate(local, [0, 12], [0, 1], { ...CLAMP, easing: EASE_OUT });
  const y = interpolate(local, [0, 14], [14, 0], { ...CLAMP, easing: EASE_OUT });

  return (
    <div
      style={{
        maxWidth: 980,
        padding: '18px 36px',
        borderRadius: 18,
        backgroundColor: 'rgba(7, 7, 9, 0.82)',
        border: '1px solid rgba(255, 255, 255, 0.14)',
        boxShadow: '0 10px 36px rgba(0, 0, 0, 0.78)',
        textAlign: 'center',
        fontFamily: FONT_SANS,
        fontSize,
        fontWeight: 700,
        lineHeight: 1.32,
        letterSpacing: '-0.02em',
        color: C.white,
        opacity,
        transform: `translateY(${y}px)`,
      }}
    >
      {parts.map((part, idx) =>
        part.underline ? (
          <span
            key={idx}
            style={{
              color: part.blue ? C.blue : C.white,
              borderBottom: `3.5px solid ${part.blue ? C.blue : C.white}`,
              paddingBottom: 2,
              fontWeight: 800,
            }}
          >
            {part.text}
          </span>
        ) : (
          <span key={idx} style={{ color: part.blue ? C.blue : C.white }}>
            {part.text}
          </span>
        )
      )}
    </div>
  );
};

const SceneFrame: React.FC<{
  subtitle: React.ReactNode;
  children: React.ReactNode;
}> = ({ subtitle, children }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const exitOpacity = interpolate(
    frame,
    [Math.max(1, durationInFrames - 10), durationInFrames],
    [1, 0],
    CLAMP
  );

  return (
    <AbsoluteFill style={{ opacity: exitOpacity }}>
      {/* Body Content Stage (above footer subtitle) */}
      <div
        style={{
          position: 'absolute',
          top: 165,
          bottom: 545,
          left: 0,
          right: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {children}
      </div>

      {/* Footer Subtitle Zone (raised comfortably above bottom safe area) */}
      <div
        style={{
          position: 'absolute',
          bottom: 360,
          left: 36,
          right: 36,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 35,
          pointerEvents: 'none',
        }}
      >
        {subtitle}
      </div>
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* STEP TRACKERS (INDEXING & QUERY AT RUNTIME)                                */
/* -------------------------------------------------------------------------- */
const StepTracker: React.FC<{
  title: string;
  steps: string[];
  activeIndex: number;
}> = ({ title, steps, activeIndex }) => {
  const pct =
    steps.length <= 1 ? 0 : (activeIndex / (steps.length - 1)) * 100;

  return (
    <div
      style={{
        width: '100%',
        padding: '0 62px',
        display: 'flex',
        flexDirection: 'column',
        gap: 18,
      }}
    >
      <div
        style={{
          fontFamily: FONT_MONO,
          fontSize: 20,
          fontWeight: 600,
          letterSpacing: '0.16em',
          color: C.muted,
        }}
      >
        {title}
      </div>

      <div style={{ position: 'relative', width: '100%', paddingTop: 10 }}>
        <div
          style={{
            position: 'absolute',
            top: 22,
            left: 24,
            right: 24,
            height: 2,
            backgroundColor: 'rgba(255,255,255,0.18)',
          }}
        >
          <div
            style={{
              width: `${pct}%`,
              height: '100%',
              backgroundColor: C.white,
              boxShadow: '0 0 10px rgba(255,255,255,0.65)',
            }}
          />
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            position: 'relative',
          }}
        >
          {steps.map((step, i) => {
            const isActive = i === activeIndex;
            const isDone = i < activeIndex;
            return (
              <div
                key={step}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 12,
                  minWidth: 70,
                }}
              >
                <div
                  style={{
                    width: 24,
                    height: 24,
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: isActive
                      ? C.white
                      : isDone
                        ? 'rgba(255,255,255,0.85)'
                        : '#0B0C10',
                    border: `2px solid ${
                      isActive || isDone ? C.white : 'rgba(255,255,255,0.34)'
                    }`,
                    boxShadow: isActive
                      ? '0 0 0 5px rgba(255,255,255,0.18), 0 0 18px rgba(255,255,255,0.75)'
                      : 'none',
                  }}
                >
                  {isDone && (
                    <div
                      style={{
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        backgroundColor: C.bg,
                      }}
                    />
                  )}
                </div>

                <span
                  style={{
                    fontFamily: FONT_MONO,
                    fontSize: 18,
                    fontWeight: isActive ? 800 : 600,
                    letterSpacing: '0.08em',
                    color: isActive ? C.white : isDone ? C.muted : C.dim,
                  }}
                >
                  {step}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 3D WIREFRAME GEOMETRY PRIMITIVES (BOX, CYLINDER, DOC STACK)                */
/* -------------------------------------------------------------------------- */
const IsoBox3D: React.FC<{
  title: string;
  subtitle?: string;
  width?: number;
  height?: number;
  highlight?: boolean;
  badge?: string;
}> = ({
  title,
  subtitle,
  width = 250,
  height = 148,
  highlight = false,
  badge,
}) => {
  const stroke = highlight ? C.white : 'rgba(255,255,255,0.52)';
  const dx = 28;
  const dy = 20;
  const vw = width + dx + 8;
  const vh = height + dy + 8;

  return (
    <div
      style={{
        position: 'relative',
        width: vw,
        height: vh,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {badge && (
        <div
          style={{
            position: 'absolute',
            top: -18,
            padding: '5px 14px',
            borderRadius: 6,
            border: '1px solid rgba(255,255,255,0.4)',
            backgroundColor: '#111218',
            fontFamily: FONT_MONO,
            fontSize: 16,
            fontWeight: 700,
            letterSpacing: '0.1em',
            color: C.white,
            zIndex: 5,
          }}
        >
          {badge}
        </div>
      )}

      <svg
        viewBox={`0 0 ${vw} ${vh}`}
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
      >
        <rect
          x={dx + 4}
          y={4}
          width={width}
          height={height}
          fill="rgba(255,255,255,0.018)"
          stroke={stroke}
          strokeWidth={1.4}
          opacity={0.45}
        />
        <rect
          x={4}
          y={dy + 4}
          width={width}
          height={height}
          fill="rgba(12,13,18,0.75)"
          stroke={stroke}
          strokeWidth={highlight ? 2.4 : 1.8}
        />
        <line x1={4} y1={dy + 4} x2={dx + 4} y2={4} stroke={stroke} strokeWidth={1.6} />
        <line
          x1={width + 4}
          y1={dy + 4}
          x2={width + dx + 4}
          y2={4}
          stroke={stroke}
          strokeWidth={1.6}
        />
        <line
          x1={4}
          y1={height + dy + 4}
          x2={dx + 4}
          y2={height + 4}
          stroke={stroke}
          strokeWidth={1.4}
          opacity={0.55}
        />
        <line
          x1={width + 4}
          y1={height + dy + 4}
          x2={width + dx + 4}
          y2={height + 4}
          stroke={stroke}
          strokeWidth={1.6}
        />
      </svg>

      <div
        style={{
          zIndex: 2,
          marginTop: 14,
          marginRight: 18,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 6,
        }}
      >
        <span
          style={{
            fontFamily: FONT_SANS,
            fontSize: 28,
            fontWeight: 800,
            color: C.white,
            textAlign: 'center',
          }}
        >
          {title}
        </span>
        {subtitle && (
          <span
            style={{
              fontFamily: FONT_MONO,
              fontSize: 18,
              color: C.muted,
              textAlign: 'center',
            }}
          >
            {subtitle}
          </span>
        )}
      </div>
    </div>
  );
};

const IsoCylinder3D: React.FC<{
  title: string;
  subtitle?: string;
  width?: number;
  height?: number;
  glow?: number;
  badge?: string;
}> = ({ title, subtitle, width = 270, height = 190, glow = 0.65, badge }) => {
  const rx = width * 0.44;
  const ry = 28;
  const cx = width / 2;
  const topY = 34;
  const botY = height - 34;

  return (
    <div
      style={{
        position: 'relative',
        width,
        height,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {badge && (
        <div
          style={{
            position: 'absolute',
            top: -16,
            padding: '5px 14px',
            borderRadius: 6,
            border: '1.5px solid rgba(255,255,255,0.65)',
            backgroundColor: '#12141B',
            fontFamily: FONT_MONO,
            fontSize: 17,
            fontWeight: 700,
            letterSpacing: '0.08em',
            color: C.white,
            boxShadow: '0 0 20px rgba(255,255,255,0.22)',
            zIndex: 5,
          }}
        >
          {badge}
        </div>
      )}

      <svg
        viewBox={`0 0 ${width} ${height}`}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          filter: `drop-shadow(0 0 ${14 * glow}px rgba(255,255,255,${0.25 * glow}))`,
        }}
      >
        <path
          d={`M ${cx - rx} ${topY} L ${cx - rx} ${botY} A ${rx} ${ry} 0 0 0 ${cx + rx} ${botY} L ${cx + rx} ${topY} Z`}
          fill="rgba(16, 18, 26, 0.72)"
          stroke="rgba(255,255,255,0.75)"
          strokeWidth={2}
        />
        <ellipse
          cx={cx}
          cy={topY}
          rx={rx}
          ry={ry}
          fill="rgba(255,255,255,0.06)"
          stroke={C.white}
          strokeWidth={2.2}
        />
        <path
          d={`M ${cx - rx} ${topY + (botY - topY) * 0.45} A ${rx} ${ry * 0.85} 0 0 0 ${cx + rx} ${topY + (botY - topY) * 0.45}`}
          fill="none"
          stroke="rgba(255,255,255,0.22)"
          strokeWidth={1.2}
          strokeDasharray="6 6"
        />
      </svg>

      <div
        style={{
          zIndex: 2,
          marginTop: 22,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 6,
        }}
      >
        <span style={{ fontSize: 28, fontWeight: 800, color: C.white }}>{title}</span>
        {subtitle && (
          <span style={{ fontFamily: FONT_MONO, fontSize: 17, color: C.muted }}>
            {subtitle}
          </span>
        )}
      </div>
    </div>
  );
};

const IsoDocStack: React.FC<{
  label: string;
  count?: number;
  highlight?: boolean;
}> = ({ label, count = 11, highlight = false }) => {
  const layers = Array.from({ length: count });
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 14,
      }}
    >
      <div
        style={{
          padding: '6px 16px',
          borderRadius: 6,
          backgroundColor: '#121319',
          border: `1.5px solid ${highlight ? C.white : 'rgba(255,255,255,0.38)'}`,
          fontFamily: FONT_MONO,
          fontSize: 19,
          fontWeight: 700,
          color: C.white,
        }}
      >
        {label}
      </div>

      <svg width={210} height={160} viewBox="0 0 210 160">
        {layers.map((_, i) => {
          const yOff = (count - 1 - i) * 7;
          const isTop = i === count - 1;
          return (
            <polygon
              key={i}
              points={`20,${66 + yOff} 105,${24 + yOff} 190,${66 + yOff} 105,${108 + yOff}`}
              fill={isTop ? 'rgba(255,255,255,0.1)' : 'rgba(12,13,18,0.82)'}
              stroke={
                isTop ? C.white : 'rgba(255,255,255,0.34)'
              }
              strokeWidth={isTop ? 2 : 1.1}
            />
          );
        })}
      </svg>
    </div>
  );
};

const WaveformBars: React.FC<{
  values: number[];
  progress: number;
  height?: number;
  accentWhite?: boolean;
}> = ({ values, progress, height = 100, accentWhite = true }) => (
  <div
    style={{
      width: '100%',
      height,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 10,
      position: 'relative',
      padding: '0 8px',
    }}
  >
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: '50%',
        height: 1,
        backgroundColor: 'rgba(255,255,255,0.2)',
      }}
    />
    {values.map((val, idx) => {
      const reveal = interpolate(
        progress,
        [idx / values.length, (idx + 1) / values.length],
        [0, 1],
        CLAMP
      );
      const barH = Math.abs(val) * (height * 0.44) * reveal;
      const isPos = val >= 0;
      return (
        <div
          key={idx}
          style={{
            flex: 1,
            height: '100%',
            position: 'relative',
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              position: 'absolute',
              width: '72%',
              height: Math.max(2, barH),
              bottom: isPos ? '50%' : undefined,
              top: !isPos ? '50%' : undefined,
              backgroundColor: isPos
                ? accentWhite
                  ? '#F3F4F6'
                  : C.blue
                : 'rgba(255,255,255,0.42)',
              borderRadius: 2,
            }}
          />
        </div>
      );
    })}
  </div>
);

/* -------------------------------------------------------------------------- */
/* SCENE 1: HOOK (0:00 - 0:04 | 3D Dot Ball + Docs -> RAG -> 3D Clusters)     */
/* -------------------------------------------------------------------------- */
const Scene1Hook: React.FC = () => {
  const frame = useCurrentFrame();

  const pillScale = spring({
    frame: Math.max(0, frame - 4),
    fps: 30,
    config: { damping: 15, stiffness: 210 },
  });

  // Phase 1 (0..26): 3D rotating ball of dots
  // Phase 2 (26..58): Morph 3D dot ball into R-A-G letters
  // Phase 3 (92..135): Disperse into 3D dot clusters + "your question" diamond
  const formRag = interpolate(frame, [26, 58], [0, 1], {
    ...CLAMP,
    easing: EASE_IN_OUT,
  });
  const disperseCluster = interpolate(frame, [92, 126], [0, 1], {
    ...CLAMP,
    easing: EASE_IN_OUT,
  });

  const floatingDocs = useMemo(
    () => [
      { id: 0, angle0: 0.2, radiusX: 330, radiusY: 85, rot: -14 },
      { id: 1, angle0: 1.0, radiusX: 345, radiusY: 92, rot: 12 },
      { id: 2, angle0: 1.8, radiusX: 290, radiusY: 75, rot: -8 },
      { id: 3, angle0: 2.6, radiusX: 315, radiusY: 82, rot: 10 },
      { id: 4, angle0: 3.5, radiusX: 335, radiusY: 88, rot: -10 },
      { id: 5, angle0: 4.3, radiusX: 300, radiusY: 78, rot: 7 },
      { id: 6, angle0: 5.2, radiusX: 325, radiusY: 85, rot: -6 },
    ],
    []
  );

  const yaw = frame * 0.036;
  const pitch = 0.22 + Math.sin(frame * 0.03) * 0.12;

  return (
    <SceneFrame
      subtitle={
        <KineticHeadline
          parts={[
            { text: 'Interviewer asks: What is ' },
            { text: 'RAG', underline: true },
            { text: ' & how does it work ' },
            { text: 'internally', underline: true },
            { text: '?' },
          ]}
        />
      }
    >
      {/* INTERVIEW QUESTION Pill */}
      <div
        style={{
          padding: '10px 26px',
          borderRadius: 10,
          backgroundColor: 'rgba(255,255,255,0.06)',
          border: '1.5px solid rgba(255,255,255,0.32)',
          fontFamily: FONT_MONO,
          fontSize: 20,
          fontWeight: 700,
          letterSpacing: '0.16em',
          color: C.white,
          transform: `scale(${interpolate(pillScale, [0, 1], [0.85, 1], CLAMP)})`,
          opacity: interpolate(frame, [2, 12], [0, 1], CLAMP),
        }}
      >
        INTERVIEW QUESTION
      </div>

      {/* 3D Stage: 3D Ball of Dots + Orbiting Docs -> RAG -> 3D Clusters + Vector DB */}
      <div
        style={{
          position: 'relative',
          width: 960,
          height: 740,
          marginTop: 28,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {/* Orbiting 3D wireframe document cards */}
        {floatingDocs.map((doc) => {
          const theta = doc.angle0 + frame * 0.028;
          const zDepth = Math.sin(theta);
          const scale = interpolate(zDepth, [-1, 1], [0.76, 1.08], CLAMP);
          const docOpacity =
            interpolate(zDepth, [-1, 1], [0.28, 0.92], CLAMP) *
            interpolate(disperseCluster, [0, 0.6], [1, 0], CLAMP);
          const ox = Math.cos(theta) * doc.radiusX * (1 - formRag * 0.12);
          const oy = Math.sin(theta) * doc.radiusY - 35;
          return (
            <div
              key={doc.id}
              style={{
                position: 'absolute',
                left: 480 + ox - 46,
                top: 260 + oy - 60,
                width: 92,
                height: 120,
                borderRadius: 8,
                border: '1.8px solid rgba(255,255,255,0.65)',
                backgroundColor: 'rgba(12,13,18,0.72)',
                padding: '13px 11px',
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
                opacity: docOpacity,
                transform: `scale(${scale}) rotate(${doc.rot * (1 - formRag * 0.4)}deg)`,
                zIndex: zDepth > 0 ? 12 : 4,
              }}
            >
              <div style={{ width: '55%', height: 4, backgroundColor: C.white, opacity: 0.78 }} />
              <div style={{ width: '90%', height: 3, backgroundColor: C.muted, opacity: 0.5 }} />
              <div style={{ width: '80%', height: 3, backgroundColor: C.muted, opacity: 0.5 }} />
              <div style={{ width: '70%', height: 3, backgroundColor: C.muted, opacity: 0.38 }} />
            </div>
          );
        })}

        {/* 3D Ball of Dots -> Morph to R-A-G -> Burst into 3D Cluster Spheres */}
        <svg
          viewBox="-420 -250 840 500"
          style={{
            position: 'absolute',
            top: 0,
            left: 20,
            width: 920,
            height: 520,
            pointerEvents: 'none',
            zIndex: 8,
          }}
        >
          {HOOK_DOT_SPHERE.map((dot, i) => {
            const proj = project3D(dot.x, dot.y, dot.z, yaw, pitch);
            const [tx, ty] = RAG_LETTER_POINTS[i % RAG_LETTER_POINTS.length];

            // Cluster centers for final 00:02-00:04 burst
            const clusterIdx = i % 3;
            const cCenter =
              clusterIdx === 0
                ? { x: -165, y: -95 }
                : clusterIdx === 1
                  ? { x: 180, y: -80 }
                  : { x: 15, y: 15 };
            const subDot = CLUSTER_SPHERE_TEMPLATE[i % CLUSTER_SPHERE_TEMPLATE.length];
            const subProj = project3D(subDot.x * 1.35, subDot.y * 1.35, subDot.z * 1.35, yaw * 0.7, pitch);

            const xRag = interpolate(formRag, [0, 1], [proj.sx, tx], CLAMP);
            const yRag = interpolate(formRag, [0, 1], [proj.sy - 20, ty - 25], CLAMP);

            const px = interpolate(
              disperseCluster,
              [0, 1],
              [xRag, cCenter.x + subProj.sx],
              CLAMP
            );
            const py = interpolate(
              disperseCluster,
              [0, 1],
              [yRag, cCenter.y + subProj.sy],
              CLAMP
            );

            const r = interpolate(
              formRag,
              [0, 1],
              [dot.size * proj.scale, 2.5],
              CLAMP
            );
            const alpha = interpolate(
              formRag,
              [0, 1],
              [proj.alpha, 0.92],
              CLAMP
            );

            return <circle key={i} cx={px} cy={py} r={r} fill="#FFFFFF" opacity={alpha} />;
          })}

          {/* Query diamond + "your question / 3 nearest chunks" in final hook beat */}
          {disperseCluster > 0.35 && (
            <g opacity={interpolate(disperseCluster, [0.35, 0.75], [0, 1], CLAMP)}>
              <line x1="-130" y1="-82" x2="-165" y2="-95" stroke="#FFFFFF" strokeWidth="1.6" strokeDasharray="4 4" />
              <line x1="-130" y1="-82" x2="-142" y2="-112" stroke="#FFFFFF" strokeWidth="1.6" strokeDasharray="4 4" />
              <line x1="-130" y1="-82" x2="-182" y2="-75" stroke="#FFFFFF" strokeWidth="1.6" strokeDasharray="4 4" />
              <polygon points="-130,-94 -118,-82 -130,-70 -142,-82" fill="#FFFFFF" />
              <rect x="-105" y="-110" width="150" height="46" rx="8" fill="#12141B" stroke="rgba(255,255,255,0.45)" />
              <text x="-30" y="-90" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontFamily={FONT_MONO} fontWeight="700">
                your question
              </text>
              <text x="-30" y="-73" textAnchor="middle" fill="rgba(255,255,255,0.65)" fontSize="11" fontFamily={FONT_MONO}>
                3 nearest chunks
              </text>
            </g>
          )}
        </svg>

        {/* Glowing Vector DB Cylinder */}
        <div style={{ position: 'absolute', bottom: 40, zIndex: 10 }}>
          <IsoCylinder3D
            title="Vector DB"
            subtitle="embeddings"
            width={280}
            height={190}
            glow={0.9}
          />
        </div>
      </div>
    </SceneFrame>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 2: DEFINITION (R-A-G Acronym + Flow Diagram)                         */
/* -------------------------------------------------------------------------- */
const Scene2Definition: React.FC<{ flowStartOffset: number }> = ({
  flowStartOffset,
}) => {
  const frame = useCurrentFrame();

  const showFlowHeadline = frame >= flowStartOffset;
  const rExpand = interpolate(frame, [6, 22], [0, 1], { ...CLAMP, easing: EASE_OUT });
  const aExpand = interpolate(frame, [18, 34], [0, 1], { ...CLAMP, easing: EASE_OUT });
  const gExpand = interpolate(frame, [30, 46], [0, 1], { ...CLAMP, easing: EASE_OUT });

  const flowNodes = ['External data', 'Retrieve', 'LLM', 'Answer'];
  const flowProg = interpolate(
    frame,
    [flowStartOffset + 6, flowStartOffset + 82],
    [0, 1],
    CLAMP
  );

  const rows = [
    { letter: 'R', rest: 'etrieval', sub: 'fetch relevant info', prog: rExpand },
    { letter: 'A', rest: 'ugmented', sub: 'add it to the prompt', prog: aExpand },
    { letter: 'G', rest: 'eneration', sub: 'LLM writes the answer', prog: gExpand },
  ];

  return (
    <SceneFrame
      subtitle={
        !showFlowHeadline ? (
          <KineticHeadline
            parts={[
              { text: 'RAG means ' },
              { text: 'Retrieval Augmented Generation.', underline: true },
            ]}
          />
        ) : (
          <KineticHeadline
            enterFrame={flowStartOffset}
            parts={[
              { text: 'An LLM first gets ' },
              { text: 'relevant info', underline: true },
              { text: ' from ' },
              { text: 'external data', underline: true },
              { text: ', then ' },
              { text: 'generates', underline: true },
              { text: ' the answer.' },
            ]}
          />
        )
      }
    >
      {/* Stacked Vertical R-A-G Expanding Block */}
      <div
        style={{
          width: 780,
          display: 'flex',
          flexDirection: 'column',
          gap: 34,
          paddingLeft: 40,
        }}
      >
        {rows.map((row) => (
          <div key={row.letter} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span
              style={{
                fontSize: 92,
                fontWeight: 900,
                lineHeight: 1,
                color: C.white,
                width: 76,
              }}
            >
              {row.letter}
            </span>

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
                opacity: row.prog,
                transform: `translateX(${interpolate(row.prog, [0, 1], [-22, 0], CLAMP)}px)`,
              }}
            >
              <span
                style={{
                  fontSize: 54,
                  fontWeight: 700,
                  lineHeight: 1.05,
                  color: C.white,
                }}
              >
                {row.rest}
              </span>
              <span
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 22,
                  color: C.muted,
                }}
              >
                {row.sub}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Flow Diagram: External data -> Retrieve -> LLM -> Answer */}
      {showFlowHeadline && (
        <div
          style={{
            marginTop: 120,
            width: 920,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 24,
            opacity: interpolate(frame - flowStartOffset, [6, 24], [0, 1], CLAMP),
          }}
        >
          <div
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 14,
            }}
          >
            {flowNodes.map((node, i) => {
              const active = flowProg >= i / flowNodes.length;
              const isLast = i === flowNodes.length - 1;
              return (
                <React.Fragment key={node}>
                  <div
                    style={{
                      padding: '14px 26px',
                      borderRadius: 999,
                      border: `2px solid ${
                        isLast && active
                          ? C.white
                          : active
                            ? 'rgba(255,255,255,0.75)'
                            : 'rgba(255,255,255,0.2)'
                      }`,
                      backgroundColor:
                        isLast && active ? C.white : 'rgba(255,255,255,0.04)',
                      color: isLast && active ? C.bg : C.white,
                      fontSize: 24,
                      fontWeight: 700,
                      boxShadow:
                        isLast && active ? '0 0 24px rgba(255,255,255,0.45)' : 'none',
                    }}
                  >
                    {node}
                  </div>
                  {i < flowNodes.length - 1 && (
                    <span
                      style={{
                        fontSize: 28,
                        color: active ? C.white : C.dim,
                        fontWeight: 700,
                      }}
                    >
                      →
                    </span>
                  )}
                </React.Fragment>
              );
            })}
          </div>

          <span style={{ fontFamily: FONT_MONO, fontSize: 20, color: C.dim }}>
            before generating
          </span>
        </div>
      )}
    </SceneFrame>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 3: E-COMMERCE SCENARIO (3 Stacks + 3,000+ + AI Chatbot + Bubbles)    */
/* -------------------------------------------------------------------------- */
const Scene3Scenario: React.FC<{ chatbotStartOffset: number }> = ({
  chatbotStartOffset,
}) => {
  const frame = useCurrentFrame();

  const isChatbotPhase = frame >= chatbotStartOffset;

  const counterVal = Math.floor(
    interpolate(frame, [6, Math.min(96, chatbotStartOffset - 10)], [120, 3000], {
      ...CLAMP,
      easing: EASE_OUT,
    })
  );

  const shiftLeft = interpolate(
    frame,
    [chatbotStartOffset, chatbotStartOffset + 16],
    [0, -165],
    { ...CLAMP, easing: EASE_IN_OUT }
  );

  const bubbles = [
    { text: 'Where is my order?', delay: 14 },
    { text: 'When will I get my refund?', delay: 32 },
    { text: 'Can I return this?', delay: 50 },
  ];

  return (
    <SceneFrame
      subtitle={
        !isChatbotPhase ? (
          <KineticHeadline
            parts={[
              { text: 'Say an e-commerce company has ' },
              { text: 'thousands of pages', underline: true },
              { text: ' of return, refund and delivery policies.' },
            ]}
          />
        ) : (
          <KineticHeadline
            enterFrame={chatbotStartOffset}
            parts={[
              { text: 'It wants its ' },
              { text: 'AI chatbot', underline: true },
              { text: ' to answer customers ' },
              { text: 'based on these documents.', underline: true },
            ]}
          />
        )
      }
    >
      {/* 3 Isometric Stacks -> Slide Left + Connect to AI Chatbot */}
      <div
        style={{
          width: 980,
          height: 360,
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: isChatbotPhase ? 16 : 44,
            transform: `translateX(${shiftLeft}px) scale(${isChatbotPhase ? 0.88 : 1})`,
          }}
        >
          <IsoDocStack label="Returns" />
          <IsoDocStack label="Refunds" />
          <IsoDocStack label="Delivery" />
        </div>

        {/* Dashed connector + AI Chatbot 3D cube */}
        {isChatbotPhase && (
          <div
            style={{
              position: 'absolute',
              right: 30,
              display: 'flex',
              alignItems: 'center',
              gap: 18,
              opacity: interpolate(
                frame - chatbotStartOffset,
                [8, 28],
                [0, 1],
                CLAMP
              ),
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
              <span style={{ fontFamily: FONT_MONO, fontSize: 16, color: C.muted }}>
                answers from docs
              </span>
              <div
                style={{
                  width: 110,
                  height: 2,
                  borderBottom: '2px dashed rgba(255,255,255,0.65)',
                }}
              />
            </div>

            <IsoBox3D
              title="AI Chatbot"
              subtitle="answers customers"
              width={250}
              height={138}
              highlight
            />
          </div>
        )}
      </div>

      {/* Counter OR Floating Chat Bubbles */}
      {!isChatbotPhase ? (
        <div
          style={{
            marginTop: 40,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 12,
          }}
        >
          <span
            style={{
              fontSize: 84,
              fontWeight: 900,
              letterSpacing: '-0.03em',
              color: C.white,
            }}
          >
            {counterVal.toLocaleString()}+
          </span>
          <span
            style={{
              fontFamily: FONT_MONO,
              fontSize: 22,
              color: C.muted,
            }}
          >
            pages of policy documents
          </span>
        </div>
      ) : (
        <div
          style={{
            marginTop: 44,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 20,
          }}
        >
          {bubbles.map((b, i) => {
            const local = Math.max(0, frame - chatbotStartOffset - b.delay);
            const op = interpolate(local, [0, 16], [0, 1], CLAMP);
            const y = interpolate(local, [0, 16], [18, 0], { ...CLAMP, easing: EASE_OUT });
            const offset = i === 0 ? -40 : i === 1 ? 30 : -20;
            return (
              <div
                key={b.text}
                style={{
                  padding: '16px 32px',
                  borderRadius: 14,
                  backgroundColor: 'rgba(18, 20, 28, 0.92)',
                  border: '1.5px solid rgba(255,255,255,0.34)',
                  fontFamily: FONT_MONO,
                  fontSize: 24,
                  fontWeight: 600,
                  color: C.white,
                  opacity: op,
                  transform: `translate(${offset}px, ${y}px)`,
                }}
              >
                {b.text}
              </div>
            );
          })}
        </div>
      )}
    </SceneFrame>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 4: CHUNKING (return-policy.pdf -> slice into chunk 1..4)             */
/* -------------------------------------------------------------------------- */
const Scene4Chunking: React.FC = () => {
  const frame = useCurrentFrame();

  const splitProg = interpolate(frame, [20, 62], [0, 1], {
    ...CLAMP,
    easing: EASE_IN_OUT,
  });

  const chunks = [
    { id: 'chunk 1', text: 'Phones can be returned within 7 days of delivery, in original packaging.' },
    { id: 'chunk 2', text: 'Refunds go to the original payment method within 5–7 business days.' },
    { id: 'chunk 3', text: 'Standard delivery takes 3–5 days. Express delivery in metro cities.' },
    { id: 'chunk 4', text: 'Opened accessories and gift cards cannot be returned or exchanged.' },
  ];

  return (
    <SceneFrame
      subtitle={
        <KineticHeadline
          parts={[
            { text: 'First, the documents are split into small text parts called ' },
            { text: 'chunks.', underline: true },
          ]}
        />
      }
    >
      <div style={{ width: '100%' }}>
        <StepTracker
          title="INDEXING  •  PREPARE THE DATA"
          steps={['DOCUMENT', 'CHUNKING', 'EMBEDDINGS', 'VECTOR DB']}
          activeIndex={1}
        />
      </div>

      {/* Document Card slicing into 4 Chunks */}
      <div
        style={{
          marginTop: 42,
          width: 920,
          borderRadius: 20,
          backgroundColor: C.card,
          border: '1.5px solid rgba(255,255,255,0.28)',
          padding: '24px 28px',
          display: 'flex',
          flexDirection: 'column',
          gap: interpolate(splitProg, [0, 1], [6, 22], CLAMP),
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontFamily: FONT_MONO,
            fontSize: 20,
            color: C.muted,
            paddingBottom: 10,
            borderBottom: '1px solid rgba(255,255,255,0.12)',
          }}
        >
          <span>return-policy.pdf</span>
          <span>page 3 of 314</span>
        </div>

        {chunks.map((chunk, i) => {
          const isFirst = i === 0 && splitProg > 0.7;
          return (
            <React.Fragment key={chunk.id}>
              <div
                style={{
                  padding: '20px 24px',
                  borderRadius: 14,
                  backgroundColor: isFirst
                    ? 'rgba(255,255,255,0.06)'
                    : 'rgba(255,255,255,0.02)',
                  border: `1.5px solid ${
                    isFirst
                      ? C.white
                      : splitProg > 0.35
                        ? 'rgba(255,255,255,0.26)'
                        : 'transparent'
                  }`,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 20,
                }}
              >
                <span
                  style={{
                    fontSize: 25,
                    fontWeight: 600,
                    lineHeight: 1.38,
                    color: C.white,
                  }}
                >
                  {chunk.text}
                </span>

                <span
                  style={{
                    flexShrink: 0,
                    padding: '6px 14px',
                    borderRadius: 8,
                    border: '1px solid rgba(255,255,255,0.35)',
                    fontFamily: FONT_MONO,
                    fontSize: 18,
                    fontWeight: 700,
                    color: C.white,
                    opacity: interpolate(splitProg, [0.25, 0.75], [0, 1], CLAMP),
                  }}
                >
                  {chunk.id}
                </span>
              </div>

              {i < chunks.length - 1 && splitProg < 0.75 && (
                <div
                  style={{
                    width: '100%',
                    borderBottom: '1.5px dashed rgba(255,255,255,0.3)',
                    opacity: interpolate(splitProg, [0.1, 0.35, 0.75], [0, 1, 0], CLAMP),
                  }}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </SceneFrame>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 5: EMBEDDINGS, 3D VECTOR SPACE & VECTOR DB INDEX                     */
/* -------------------------------------------------------------------------- */
const Scene5EmbedAndVectorDb: React.FC<{
  spaceStartOffset: number;
  dbStartOffset: number;
}> = ({ spaceStartOffset, dbStartOffset }) => {
  const frame = useCurrentFrame();

  const phase: 'embed' | 'space' | 'db' =
    frame >= dbStartOffset ? 'db' : frame >= spaceStartOffset ? 'space' : 'embed';

  const waveProg = interpolate(frame, [10, 88], [0, 1], CLAMP);
  const sampleBars = [0.28, -0.82, 0.56, 0.18, -0.68, 0.92, -0.34, 0.62, -0.22, 0.76, -0.48, 0.36];

  const clusterCenters = [
    { cx: -165, cy: -115, cz: 20, label: 'returns' },
    { cx: 165, cy: -125, cz: -30, label: 'refunds' },
    { cx: -10, cy: -25, cz: 35, label: 'delivery' },
  ];

  const dbProg = interpolate(frame - dbStartOffset, [8, 72], [0, 1], CLAMP);

  return (
    <SceneFrame
      subtitle={
        <>
          {phase === 'embed' && (
            <KineticHeadline
              parts={[
                { text: 'Each chunk goes through an ' },
                { text: 'Embedding Model', underline: true },
                { text: ' and becomes a ' },
                { text: 'vector of numbers.', underline: true },
              ]}
            />
          )}
          {phase === 'space' && (
            <KineticHeadline
              enterFrame={spaceStartOffset}
              parts={[
                { text: 'These vectors represent the ' },
                { text: 'meaning', underline: true },
                { text: ' of the text.' },
              ]}
            />
          )}
          {phase === 'db' && (
            <KineticHeadline
              enterFrame={dbStartOffset}
              parts={
                frame - dbStartOffset > 120
                  ? [
                      { text: 'Our data is now ' },
                      { text: 'ready.', underline: true },
                    ]
                  : [
                      { text: 'The embeddings go into a ' },
                      { text: 'Vector Database', underline: true },
                      { text: ', along with a reference to the ' },
                      { text: 'original text.', underline: true },
                    ]
              }
            />
          )}
        </>
      }
    >
      <div style={{ width: '100%' }}>
        <StepTracker
          title="INDEXING  •  PREPARE THE DATA"
          steps={['DOCUMENT', 'CHUNKING', 'EMBEDDINGS', 'VECTOR DB']}
          activeIndex={phase === 'db' ? 3 : 2}
        />
      </div>

      {/* PHASE A: EMBEDDING MODEL + WAVEFORM */}
      {phase === 'embed' && (
        <div
          style={{
            marginTop: 52,
            width: 940,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 54,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
            <IsoBox3D title="chunk 1" subtitle="text" width={190} height={118} />
            <span style={{ fontSize: 30, color: C.white }}>→</span>
            <IsoBox3D title="Embedding" subtitle="model" width={230} height={126} highlight />
            <span style={{ fontSize: 30, color: C.white }}>→</span>
            <IsoBox3D title="vector" subtitle="[0.12, -0.83 ...]" width={220} height={118} />
          </div>

          <div
            style={{
              width: '100%',
              borderRadius: 20,
              backgroundColor: C.card,
              border: '1.5px solid rgba(255,255,255,0.28)',
              padding: '26px 30px',
              display: 'flex',
              flexDirection: 'column',
              gap: 18,
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontFamily: FONT_MONO,
                fontSize: 18,
                color: C.muted,
              }}
            >
              <span>CHUNK 1 → EMBEDDING</span>
              <span>768 dims</span>
            </div>

            <div style={{ fontSize: 22, color: C.muted }}>
              &ldquo;Phones can be returned within 7 days of delivery.&rdquo;
            </div>

            <div
              style={{
                fontFamily: FONT_MONO,
                fontSize: 24,
                fontWeight: 700,
                color: C.white,
              }}
            >
              [ 0.12, -0.83, 0.45, 0.07, -0.56, 0.91, ... ]
            </div>

            <WaveformBars values={sampleBars} progress={waveProg} height={120} />

            <div style={{ fontFamily: FONT_MONO, fontSize: 18, color: C.dim }}>
              each number captures part of the meaning
            </div>
          </div>
        </div>
      )}

      {/* PHASE B: 3D VECTOR SPACE CLUSTERS */}
      {phase === 'space' && (
        <div
          style={{
            marginTop: 64,
            width: 920,
            height: 620,
            position: 'relative',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <svg viewBox="-340 -240 680 440" style={{ width: '100%', height: 500 }}>
            {/* 3D Axes d1, d2, d3 */}
            <line x1="-220" y1="90" x2="240" y2="90" stroke="rgba(255,255,255,0.35)" strokeWidth="1.6" />
            <line x1="-100" y1="150" x2="-100" y2="-190" stroke="rgba(255,255,255,0.35)" strokeWidth="1.6" />
            <line x1="-100" y1="90" x2="120" y2="-45" stroke="rgba(255,255,255,0.28)" strokeWidth="1.4" strokeDasharray="5 5" />
            <text x="248" y="95" fill="rgba(255,255,255,0.55)" fontSize="16" fontFamily={FONT_MONO}>d1</text>
            <text x="-106" y="-200" fill="rgba(255,255,255,0.55)" fontSize="16" fontFamily={FONT_MONO}>d2</text>
            <text x="128" y="-50" fill="rgba(255,255,255,0.55)" fontSize="16" fontFamily={FONT_MONO}>d3</text>

            {clusterCenters.map((cluster, cIdx) => {
              const clusterYaw = (frame - spaceStartOffset) * 0.025 + cIdx * 0.8;
              const clusterPitch = 0.28;
              const centerPop = interpolate(
                Math.max(0, frame - spaceStartOffset - cIdx * 10),
                [0, 16],
                [0, 1],
                CLAMP
              );
              return (
                <g key={cluster.label} opacity={centerPop}>
                  {CLUSTER_SPHERE_TEMPLATE.map((d, dIdx) => {
                    const p = project3D(d.x, d.y, d.z, clusterYaw, clusterPitch);
                    return (
                      <circle
                        key={dIdx}
                        cx={cluster.cx + p.sx}
                        cy={cluster.cy + p.sy}
                        r={d.size * 0.9 * p.scale}
                        fill="#FFFFFF"
                        opacity={p.alpha}
                      />
                    );
                  })}
                  <g transform={`translate(${cluster.cx - 48}, ${cluster.cy - 68})`}>
                    <rect
                      width="96"
                      height="26"
                      rx="6"
                      fill="#12141B"
                      stroke="rgba(255,255,255,0.48)"
                    />
                    <text
                      x="48"
                      y="18"
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize="14"
                      fontFamily={FONT_MONO}
                      fontWeight="700"
                    >
                      {cluster.label}
                    </text>
                  </g>
                </g>
              );
            })}
          </svg>

          <div
            style={{
              padding: '12px 26px',
              borderRadius: 10,
              backgroundColor: C.card,
              border: '1.5px solid rgba(255,255,255,0.34)',
              fontFamily: FONT_MONO,
              fontSize: 20,
              fontWeight: 700,
              letterSpacing: '0.1em',
              color: C.white,
            }}
          >
            SIMILAR MEANING = CLOSE TOGETHER
          </div>
          <div style={{ marginTop: 12, fontFamily: FONT_MONO, fontSize: 18, color: C.dim }}>
            real embeddings have hundreds of dimensions — shown here in 3D
          </div>
        </div>
      )}

      {/* PHASE C: VECTOR DATABASE STORAGE + INDEX TABLE */}
      {phase === 'db' && (
        <div
          style={{
            marginTop: 72,
            width: 940,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 54,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
            <IsoBox3D title="Embedding" subtitle="vector" width={230} height={130} />
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
              <span style={{ fontFamily: FONT_MONO, fontSize: 17, color: C.muted }}>store</span>
              <span style={{ fontSize: 32, color: C.white }}>→</span>
            </div>
            <IsoCylinder3D
              title="Vector DB"
              subtitle="vectors + text refs"
              width={290}
              height={195}
              glow={0.95}
              badge={dbProg > 0.72 ? 'INDEXED ✓' : undefined}
            />
          </div>

          <div
            style={{
              width: '100%',
              borderRadius: 20,
              backgroundColor: C.card,
              border: '1.5px solid rgba(255,255,255,0.28)',
              padding: '26px 30px',
              display: 'flex',
              flexDirection: 'column',
              gap: 18,
            }}
          >
            <div
              style={{
                fontFamily: FONT_MONO,
                fontSize: 18,
                fontWeight: 700,
                letterSpacing: '0.12em',
                color: C.muted,
              }}
            >
              VECTOR DATABASE  •  INDEX
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '110px 1fr 290px',
                fontFamily: FONT_MONO,
                fontSize: 16,
                color: C.dim,
                borderBottom: '1px solid rgba(255,255,255,0.12)',
                paddingBottom: 8,
              }}
            >
              <span>ID</span>
              <span>EMBEDDING</span>
              <span>ORIGINAL TEXT</span>
            </div>

            {[
              { id: 'c_01', vec: '[0.12, -0.83, 0.45 ...]', ref: 'return-policy.pdf • p3' },
              { id: 'c_02', vec: '[0.71, 0.10, -0.22 ...]', ref: 'refund-policy.pdf • p1' },
              { id: 'c_03', vec: '[-0.25, 0.54, 0.89 ...]', ref: 'delivery-faq.pdf • p7' },
            ].map((row, idx) => {
              const rowOp = interpolate(dbProg, [idx * 0.25, idx * 0.25 + 0.3], [0, 1], CLAMP);
              return (
                <div
                  key={row.id}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '110px 1fr 290px',
                    fontFamily: FONT_MONO,
                    fontSize: 21,
                    fontWeight: 600,
                    color: C.white,
                    opacity: rowOp,
                  }}
                >
                  <span>{row.id}</span>
                  <span style={{ color: C.muted }}>{row.vec}</span>
                  <span>{row.ref}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </SceneFrame>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 6: RUNTIME QUERY, EMBEDDING COMPARISON & SIMILARITY SEARCH           */
/* -------------------------------------------------------------------------- */
const Scene6QuerySearch: React.FC<{
  embedStartOffset: number;
  searchStartOffset: number;
}> = ({ embedStartOffset, searchStartOffset }) => {
  const frame = useCurrentFrame();

  const phase: 'ask' | 'embed' | 'search' =
    frame >= searchStartOffset ? 'search' : frame >= embedStartOffset ? 'embed' : 'ask';

  const typedQ = typeSlice(
    'Can I return my phone after 10 days?',
    interpolate(frame, [16, 92], [0, 1], CLAMP)
  );
  const qWave = [0.24, -0.78, 0.52, 0.14, -0.62, 0.88, -0.28, 0.58, -0.18, 0.72, -0.45, 0.33];
  const waveProg = interpolate(frame - embedStartOffset, [8, 72], [0, 1], CLAMP);
  const searchProg = interpolate(frame - searchStartOffset, [6, 72], [0, 1], CLAMP);

  return (
    <SceneFrame
      subtitle={
        <>
          {phase === 'ask' && (
            <KineticHeadline
              parts={[
                { text: 'Now a customer asks the chatbot:\n' },
                { text: '"Can I return my phone after ' },
                { text: '10 days', underline: true },
                { text: '?"' },
              ]}
            />
          )}
          {phase === 'embed' && (
            <KineticHeadline
              enterFrame={embedStartOffset}
              parts={[
                { text: 'This question also gets an embedding from the ' },
                { text: 'same Embedding Model.', underline: true },
              ]}
            />
          )}
          {phase === 'search' && (
            <KineticHeadline
              enterFrame={searchStartOffset}
              parts={[
                { text: 'The Vector DB runs a ' },
                { text: 'similarity search', underline: true },
                { text: ' to find the chunks closest in ' },
                { text: 'meaning.', underline: true },
              ]}
            />
          )}
        </>
      }
    >
      <div style={{ width: '100%' }}>
        <StepTracker
          title="QUERY  •  AT RUNTIME"
          steps={['QUESTION', 'EMBED', 'SEARCH', 'CHUNKS', 'LLM', 'ANSWER']}
          activeIndex={phase === 'ask' ? 0 : phase === 'embed' ? 1 : 2}
        />
      </div>

      {/* PHASE A: CUSTOMER -> AI CHATBOT */}
      {phase === 'ask' && (
        <div
          style={{
            marginTop: 56,
            width: 920,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 60,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 34 }}>
            <IsoBox3D title="Customer" subtitle="asks" width={250} height={140} />
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
              <span style={{ fontFamily: FONT_MONO, fontSize: 17, color: C.muted }}>question</span>
              <span style={{ fontSize: 32, color: C.white }}>→</span>
            </div>
            <IsoBox3D title="AI Chatbot" subtitle="RAG" width={250} height={140} highlight />
          </div>

          <div
            style={{
              width: '100%',
              borderRadius: 20,
              backgroundColor: C.card,
              border: '1.5px solid rgba(255,255,255,0.28)',
              padding: '28px 30px',
              display: 'flex',
              flexDirection: 'column',
              gap: 20,
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontFamily: FONT_MONO,
                fontSize: 18,
                color: C.muted,
              }}
            >
              <span>SUPPORT CHAT</span>
              <span>e-commerce bot</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <div
                style={{
                  padding: '18px 26px',
                  borderRadius: 14,
                  backgroundColor: 'rgba(255,255,255,0.1)',
                  border: '1.5px solid rgba(255,255,255,0.34)',
                  fontSize: 26,
                  fontWeight: 600,
                  color: C.white,
                }}
              >
                {typedQ}
                <span style={{ color: C.blue }}>|</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PHASE B: SAME MODEL -> COMPARABLE VECTORS */}
      {phase === 'embed' && (
        <div
          style={{
            marginTop: 72,
            width: 940,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 50,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <IsoBox3D title="Question" subtitle={'"...after 10 days?"'} width={210} height={120} />
            <span style={{ fontSize: 28, color: C.white }}>→</span>
            <IsoBox3D
              title="Embedding"
              subtitle="model"
              badge="SAME MODEL"
              width={230}
              height={126}
              highlight
            />
            <span style={{ fontSize: 28, color: C.white }}>→</span>
            <IsoBox3D title="query vector" subtitle="[0.18, -0.79 ...]" width={220} height={120} />
          </div>

          <div
            style={{
              width: '100%',
              borderRadius: 20,
              backgroundColor: C.card,
              border: '1.5px solid rgba(255,255,255,0.28)',
              padding: '26px 30px',
              display: 'flex',
              flexDirection: 'column',
              gap: 16,
            }}
          >
            <div style={{ fontFamily: FONT_MONO, fontSize: 18, color: C.muted }}>
              SAME MODEL  •  COMPARABLE VECTORS
            </div>
            <div style={{ fontFamily: FONT_MONO, fontSize: 21, color: C.white }}>
              question &nbsp;[ 0.12, -0.83, 0.44, 0.08, -0.57, ... ]
            </div>
            <div style={{ fontFamily: FONT_MONO, fontSize: 21, color: C.muted }}>
              chunk 1 &nbsp;&nbsp;[ 0.12, -0.83, 0.45, 0.07, -0.56, ... ]
            </div>

            <WaveformBars values={qWave} progress={waveProg} height={110} />

            <div style={{ fontFamily: FONT_MONO, fontSize: 18, color: C.dim }}>
              similar numbers = similar meaning
            </div>
          </div>
        </div>
      )}

      {/* PHASE C: 3D SIMILARITY SEARCH TOP-K = 3 */}
      {phase === 'search' && (
        <div
          style={{
            marginTop: 48,
            width: 920,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 24,
          }}
        >
          <svg viewBox="-320 -180 640 310" style={{ width: '100%', height: 340 }}>
            <line x1="-220" y1="80" x2="240" y2="80" stroke="rgba(255,255,255,0.3)" strokeWidth="1.4" />
            <line x1="-80" y1="120" x2="-80" y2="-160" stroke="rgba(255,255,255,0.3)" strokeWidth="1.4" />
            {/* 3D Spherical Dot Clusters */}
            {[
              { cx: -170, cy: -95, label: 'refunds' },
              { cx: -5, cy: 15, label: 'delivery' },
              { cx: 145, cy: -85, label: 'returns' },
            ].map((cluster, cIdx) => {
              const clusterYaw = (frame - searchStartOffset) * 0.028 + cIdx * 0.9;
              return (
                <g key={cluster.label}>
                  {CLUSTER_SPHERE_TEMPLATE.slice(0, 20).map((d, dIdx) => {
                    const p = project3D(d.x * 0.85, d.y * 0.85, d.z * 0.85, clusterYaw, 0.25);
                    return (
                      <circle
                        key={dIdx}
                        cx={cluster.cx + p.sx}
                        cy={cluster.cy + p.sy}
                        r={d.size * 0.8 * p.scale}
                        fill="#FFFFFF"
                        opacity={p.alpha * 0.88}
                      />
                    );
                  })}
                  <text
                    x={cluster.cx}
                    y={cluster.cy - 44}
                    textAnchor="middle"
                    fill="rgba(255,255,255,0.72)"
                    fontSize="14"
                    fontFamily={FONT_MONO}
                    fontWeight="700"
                  >
                    {cluster.label}
                  </text>
                </g>
              );
            })}

            {/* Snapping Query Diamond + Dashed Similarity Lines */}
            {(() => {
              const qx = interpolate(searchProg, [0, 0.55], [-40, 145], { ...CLAMP, easing: EASE_OUT });
              const qy = interpolate(searchProg, [0, 0.55], [40, -50], { ...CLAMP, easing: EASE_OUT });
              return (
                <g>
                  {searchProg > 0.45 && (
                    <g stroke="#FFFFFF" strokeWidth="1.8" strokeDasharray="5 5" opacity={0.85}>
                      <line x1={qx} y1={qy} x2={135} y2={-95} />
                      <line x1={qx} y1={qy} x2={162} y2={-78} />
                      <line x1={qx} y1={qy} x2={120} y2={-72} />
                    </g>
                  )}
                  <polygon
                    points={`${qx},${qy - 12} ${qx + 12},${qy} ${qx},${qy + 12} ${qx - 12},${qy}`}
                    fill="#FFFFFF"
                  />
                  <rect
                    x={qx + 18}
                    y={qy - 14}
                    width="136"
                    height="26"
                    rx="6"
                    fill="#12141B"
                    stroke="rgba(255,255,255,0.5)"
                  />
                  <text
                    x={qx + 86}
                    y={qy + 4}
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize="14"
                    fontFamily={FONT_MONO}
                    fontWeight="700"
                  >
                    your question
                  </text>
                </g>
              );
            })()}
          </svg>

          <div
            style={{
              width: 680,
              borderRadius: 18,
              backgroundColor: C.card,
              border: '1.5px solid rgba(255,255,255,0.34)',
              padding: '22px 28px',
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
            }}
          >
            <div
              style={{
                fontFamily: FONT_MONO,
                fontSize: 18,
                fontWeight: 700,
                letterSpacing: '0.12em',
                color: C.muted,
                textAlign: 'center',
              }}
            >
              SIMILARITY SEARCH  •  TOP-K = 3
            </div>

            {[
              { score: '0.92', id: 'c_01', text: 'similarity 0.92', active: true },
              { score: '0.87', id: 'c_07', text: 'similarity 0.87', active: false },
              { score: '0.81', id: 'c_12', text: 'similarity 0.81', active: false },
            ].map((item) => (
              <div
                key={item.id}
                style={{
                  padding: '12px 22px',
                  borderRadius: 10,
                  backgroundColor: item.active ? C.white : 'rgba(255,255,255,0.04)',
                  color: item.active ? C.bg : C.muted,
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontFamily: FONT_MONO,
                  fontSize: 22,
                  fontWeight: 800,
                }}
              >
                <span>{item.id}</span>
                <span>{item.text}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </SceneFrame>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 7: RETRIEVAL, PROMPT AUGMENTATION & GENERATION                       */
/* -------------------------------------------------------------------------- */
const Scene7RetrieveAugmentGenerate: React.FC<{
  augmentStartOffset: number;
  generateStartOffset: number;
}> = ({ augmentStartOffset, generateStartOffset }) => {
  const frame = useCurrentFrame();

  const phase: 'chunks' | 'llm' | 'answer' =
    frame >= generateStartOffset
      ? 'answer'
      : frame >= augmentStartOffset
        ? 'llm'
        : 'chunks';

  const answerTyped = typeSlice(
    'Sorry, electronics can only be returned within 7 days of delivery.',
    interpolate(frame - generateStartOffset, [10, 74], [0, 1], CLAMP)
  );

  return (
    <SceneFrame
      subtitle={
        <>
          {phase === 'chunks' && (
            <KineticHeadline
              parts={[
                { text: 'The return policy says: "Phones can be returned within ' },
                { text: '7 days', underline: true },
                { text: ' of delivery." That chunk is ' },
                { text: 'retrieved.', underline: true },
              ]}
            />
          )}
          {phase === 'llm' && (
            <KineticHeadline
              enterFrame={augmentStartOffset}
              parts={[
                { text: 'The ' },
                { text: 'original question', underline: true },
                { text: ' and the ' },
                { text: 'retrieved policy', underline: true },
                { text: ' go to the LLM together, in the ' },
                { text: 'prompt.', underline: true },
              ]}
            />
          )}
          {phase === 'answer' && (
            <KineticHeadline
              enterFrame={generateStartOffset}
              parts={[
                { text: 'The LLM answers: "Sorry, electronics can only be returned within ' },
                { text: '7 days', underline: true },
                { text: ' of delivery."' },
              ]}
            />
          )}
        </>
      }
    >
      <div style={{ width: '100%' }}>
        <StepTracker
          title="QUERY  •  AT RUNTIME"
          steps={['QUESTION', 'EMBED', 'SEARCH', 'CHUNKS', 'LLM', 'ANSWER']}
          activeIndex={phase === 'chunks' ? 3 : phase === 'llm' ? 4 : 5}
        />
      </div>

      {/* PHASE A: RETRIEVED CHUNK C_01 */}
      {phase === 'chunks' && (
        <div
          style={{
            marginTop: 52,
            width: 920,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 44,
          }}
        >
          <div
            style={{
              padding: '14px 30px',
              borderRadius: 12,
              backgroundColor: 'rgba(255,255,255,0.07)',
              border: '2px solid rgba(255,255,255,0.65)',
              fontFamily: FONT_MONO,
              fontSize: 22,
              fontWeight: 700,
              color: C.white,
              boxShadow: '0 0 28px rgba(255,255,255,0.16)',
            }}
          >
            c_01  •  return-policy.pdf
          </div>

          <div
            style={{
              width: '100%',
              borderRadius: 20,
              backgroundColor: C.card,
              border: '1.5px solid rgba(255,255,255,0.28)',
              padding: '28px 30px',
              display: 'flex',
              flexDirection: 'column',
              gap: 18,
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontFamily: FONT_MONO,
                fontSize: 18,
                color: C.muted,
              }}
            >
              <span>RETRIEVED CHUNKS</span>
              <span>top-3</span>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 24,
                padding: '16px 20px',
                borderRadius: 12,
                backgroundColor: 'rgba(255,255,255,0.08)',
                border: '1.5px solid rgba(255,255,255,0.55)',
                fontFamily: FONT_MONO,
                fontSize: 21,
                fontWeight: 700,
                color: C.white,
              }}
            >
              <span>0.92</span>
              <span>c_01</span>
              <span>Phones can be returned within 7 days...</span>
            </div>

            <div
              style={{
                fontFamily: FONT_MONO,
                fontSize: 21,
                color: C.dim,
                padding: '8px 20px',
              }}
            >
              0.87 &nbsp; c_07 &nbsp; Returns need the original packaging...
            </div>

            <div
              style={{
                marginTop: 12,
                textAlign: 'center',
                fontSize: 32,
                fontWeight: 800,
                lineHeight: 1.35,
                color: C.white,
              }}
            >
              &ldquo;Phones can be returned within 7 days of delivery.&rdquo;
            </div>
          </div>
        </div>
      )}

      {/* PHASE B: PROMPT AUGMENTATION */}
      {phase === 'llm' && (
        <div
          style={{
            marginTop: 64,
            width: 940,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 44,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <IsoBox3D title="Retrieved chunk" subtitle="c_01" width={260} height={110} />
              <IsoBox3D title="Question" subtitle="customer" width={260} height={110} />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 70 }}>
              <span style={{ fontFamily: FONT_MONO, fontSize: 17, color: C.muted }}>
                context →
              </span>
              <span style={{ fontFamily: FONT_MONO, fontSize: 17, color: C.muted }}>
                question →
              </span>
            </div>

            <IsoBox3D title="LLM" subtitle="generates" width={250} height={146} highlight />
          </div>

          <div
            style={{
              width: '100%',
              borderRadius: 20,
              backgroundColor: C.card,
              border: '1.5px solid rgba(255,255,255,0.28)',
              padding: '26px 30px',
              display: 'flex',
              flexDirection: 'column',
              gap: 18,
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontFamily: FONT_MONO,
                fontSize: 18,
                color: C.muted,
              }}
            >
              <span>PROMPT  •  LLM</span>
              <span>augmented</span>
            </div>

            <div style={{ fontSize: 22, color: C.muted }}>
              Answer using only the context below.
            </div>

            <div
              style={{
                padding: '16px 20px',
                borderRadius: 12,
                border: '1px solid rgba(255,255,255,0.22)',
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
              }}
            >
              <span style={{ fontFamily: FONT_MONO, fontSize: 16, color: C.dim }}>CONTEXT</span>
              <span style={{ fontSize: 24, fontWeight: 600, color: C.white }}>
                &ldquo;Phones can be returned within 7 days of delivery.&rdquo;
              </span>
            </div>

            <div
              style={{
                padding: '16px 20px',
                borderRadius: 12,
                border: '1px solid rgba(255,255,255,0.22)',
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
              }}
            >
              <span style={{ fontFamily: FONT_MONO, fontSize: 16, color: C.dim }}>QUESTION</span>
              <span style={{ fontSize: 24, fontWeight: 600, color: C.white }}>
                &ldquo;Can I return my phone after 10 days?&rdquo;
              </span>
            </div>
          </div>
        </div>
      )}

      {/* PHASE C: GROUNDED SUPPORT CHAT ANSWER */}
      {phase === 'answer' && (
        <div
          style={{
            marginTop: 72,
            width: 940,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 50,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 32 }}>
            <IsoBox3D title="LLM" subtitle="generates" width={240} height={134} />
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
              <span style={{ fontFamily: FONT_MONO, fontSize: 17, color: C.muted }}>answer</span>
              <span style={{ fontSize: 32, color: C.white }}>→</span>
            </div>
            <IsoBox3D title="Answer" subtitle="to customer" width={250} height={134} highlight />
          </div>

          <div
            style={{
              width: '100%',
              borderRadius: 20,
              backgroundColor: C.card,
              border: '1.5px solid rgba(255,255,255,0.28)',
              padding: '28px 30px',
              display: 'flex',
              flexDirection: 'column',
              gap: 20,
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontFamily: FONT_MONO,
                fontSize: 18,
                color: C.muted,
              }}
            >
              <span>SUPPORT CHAT</span>
              <span>RAG bot</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <div
                style={{
                  padding: '14px 22px',
                  borderRadius: 12,
                  backgroundColor: 'rgba(255,255,255,0.08)',
                  fontSize: 23,
                  color: C.muted,
                }}
              >
                Can I return my phone after 10 days?
              </div>
            </div>

            <div
              style={{
                padding: '20px 24px',
                borderRadius: 14,
                backgroundColor: 'rgba(255,255,255,0.06)',
                border: '1.5px solid rgba(255,255,255,0.52)',
                fontSize: 26,
                fontWeight: 700,
                lineHeight: 1.38,
                color: C.white,
              }}
            >
              {answerTyped}
            </div>

            <div
              style={{
                alignSelf: 'flex-start',
                padding: '8px 18px',
                borderRadius: 8,
                border: '1px solid rgba(255,255,255,0.34)',
                fontFamily: FONT_MONO,
                fontSize: 18,
                fontWeight: 700,
                color: C.white,
              }}
            >
              grounded in: return-policy.pdf  •  c_01
            </div>
          </div>
        </div>
      )}
    </SceneFrame>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 8: CREATIVE CALL-TO-ACTION OUTRO (3 Branching RAG Type Nodes + CTA)  */
/* -------------------------------------------------------------------------- */
const Scene8Outro: React.FC = () => {
  const frame = useCurrentFrame();

  const zoomIn = interpolate(frame, [0, 24], [0.88, 1], {
    ...CLAMP,
    easing: EASE_OUT,
  });
  const cardGlow = 0.45 + 0.35 * Math.sin(frame * 0.1);

  const nodes = [
    { label: 'TYPE 01', x: -275, delay: 8 },
    { label: 'TYPE 02', x: 0, delay: 16 },
    { label: 'TYPE 03', x: 275, delay: 24 },
  ];

  const ctaPop = spring({
    frame: Math.max(0, frame - 34),
    fps: 30,
    config: { damping: 14, stiffness: 180 },
  });

  return (
    <SceneFrame
      subtitle={
        <KineticHeadline
          parts={[
            { text: 'Drop your answer in the ' },
            { text: 'comments', underline: true, blue: true },
            { text: ' & follow ' },
            { text: '@ML Explainer', underline: true },
            { text: '!' },
          ]}
        />
      }
    >
      <div
        style={{
          width: 920,
          borderRadius: 26,
          backgroundColor: 'rgba(13, 15, 22, 0.94)',
          border: `2px solid rgba(61, 169, 255, ${0.42 + 0.25 * cardGlow})`,
          boxShadow: `0 0 ${48 * cardGlow}px rgba(61, 169, 255, 0.2)`,
          padding: '44px 36px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 44,
          transform: `scale(${zoomIn})`,
        }}
      >
        <div
          style={{
            fontFamily: FONT_MONO,
            fontSize: 22,
            fontWeight: 800,
            letterSpacing: '0.18em',
            color: C.blue,
          }}
        >
          TYPES OF RAG
        </div>

        {/* 3 Branching Wireframe Nodes with ? */}
        <svg viewBox="-420 -40 840 320" style={{ width: '100%', height: 320 }}>
          {/* Root RAG Pill */}
          <rect
            x="-90"
            y="-25"
            width="180"
            height="54"
            rx="12"
            fill="#11141E"
            stroke="#FFFFFF"
            strokeWidth="2"
          />
          <text
            x="0"
            y="10"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="24"
            fontFamily={FONT_MONO}
            fontWeight="800"
          >
            RAG TYPES
          </text>

          {nodes.map((node) => {
            const prog = interpolate(
              Math.max(0, frame - node.delay),
              [0, 18],
              [0, 1],
              { ...CLAMP, easing: EASE_OUT }
            );
            return (
              <g key={node.label} opacity={prog}>
                <path
                  d={`M 0 29 C 0 90, ${node.x} 60, ${node.x} 125`}
                  fill="none"
                  stroke="rgba(61, 169, 255, 0.65)"
                  strokeWidth="2.2"
                  strokeDasharray="6 6"
                />
                <rect
                  x={node.x - 115}
                  y={125}
                  width="230"
                  height="130"
                  rx="16"
                  fill="rgba(255,255,255,0.03)"
                  stroke="rgba(255,255,255,0.55)"
                  strokeWidth="2"
                />
                <circle
                  cx={node.x}
                  cy={175}
                  r="26"
                  fill="rgba(61, 169, 255, 0.14)"
                  stroke={C.blue}
                  strokeWidth="2"
                />
                <text
                  x={node.x}
                  y="185"
                  textAnchor="middle"
                  fill={C.blue}
                  fontSize="30"
                  fontFamily={FONT_MONO}
                  fontWeight="800"
                >
                  ?
                </text>
                <text
                  x={node.x}
                  y="232"
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontSize="22"
                  fontFamily={FONT_MONO}
                  fontWeight="700"
                >
                  {node.label}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Kinetic CTA Copy */}
        <div
          style={{
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            gap: 18,
            transform: `scale(${interpolate(ctaPop, [0, 1], [0.9, 1], CLAMP)})`,
            opacity: interpolate(frame, [45, 65], [0, 1], CLAMP),
          }}
        >
          <div
            style={{
              fontSize: 44,
              fontWeight: 900,
              lineHeight: 1.25,
              color: C.white,
            }}
          >
            Do you know the types of <span style={{ color: C.blue }}>RAG?</span>
          </div>
          <div
            style={{
              fontSize: 30,
              fontWeight: 700,
              lineHeight: 1.4,
              color: C.muted,
            }}
          >
            Comment your answer &amp; follow{' '}
            <span style={{ color: C.white }}>@ML Explainer</span> for more!
          </div>
        </div>
      </div>
    </SceneFrame>
  );
};

/* -------------------------------------------------------------------------- */
/* MAIN COMPOSITION                                                           */
/* -------------------------------------------------------------------------- */
export const Ep05RagExplainerVideo: React.FC<Ep05RagExplainerProps> = ({
  timings,
}) => {
  const { durationInFrames } = useVideoConfig();

  const f = (id: string, fallback: number) =>
    timings.cues[id]?.startFrame ?? fallback;

  const s1Start = f('s1_hook', 0);
  const s2Start = f('s2_acronym', 145);
  const s2FlowStart = f('s2_flow', 233);
  const s3Start = f('s3_docs', 427);
  const s3ChatStart = f('s3_chatbot', 596);
  const s4Start = f('s4_chunking', 736);
  const s5Start = f('s5_embed', 864);
  const s5SpaceStart = f('s5_space', 1055);
  const s5DbStart = f('s5_vectordb', 1195);
  const s6Start = f('s6_ask', 1433);
  const s6EmbedStart = f('s6_q_embed', 1586);
  const s6SearchStart = f('s6_search', 1698);
  const s7Start = f('s7_retrieve', 1830);
  const s7AugStart = f('s7_augment', 2063);
  const s7GenStart = f('s7_generate', 2199);
  const s8Start = f('s8_outro', 2326);

  const segments: SegmentBoundary[] = [
    { startFrame: s1Start, endFrame: s2Start },
    { startFrame: s2Start, endFrame: s3Start },
    { startFrame: s3Start, endFrame: s4Start },
    { startFrame: s4Start, endFrame: s5Start },
    { startFrame: s5Start, endFrame: s6Start },
    { startFrame: s6Start, endFrame: s7Start },
    { startFrame: s7Start, endFrame: s8Start },
    { startFrame: s8Start, endFrame: durationInFrames },
  ];

  const tickFrames = [
    18,
    58,
    s2Start + 8,
    s2Start + 22,
    s2Start + 36,
    s3ChatStart + 14,
    s3ChatStart + 32,
    s3ChatStart + 50,
    s4Start + 35,
    s5Start + 30,
    s5DbStart + 30,
    s6Start + 25,
    s6EmbedStart + 25,
    s7AugStart + 25,
    s8Start + 10,
    s8Start + 18,
    s8Start + 26,
  ];
  const clickFrames = [
    4,
    s2FlowStart + 15,
    s4Start + 55,
    s5DbStart + 60,
    s6SearchStart + 40,
    s7Start + 30,
    s7GenStart + 15,
    s8Start + 34,
  ];
  const whooshFrames = [
    s2Start,
    s3Start,
    s4Start,
    s5Start,
    s5SpaceStart,
    s6Start,
    s6SearchStart,
    s7Start,
    s8Start,
  ];
  const bassPulseFrames = [
    58,
    s3Start + 70,
    s5DbStart + 58,
    s6SearchStart + 45,
    s7GenStart + 12,
    s8Start + 34,
  ];

  return (
    <AbsoluteFill
      style={{
        backgroundColor: C.bg,
        color: C.white,
        fontFamily: FONT_SANS,
        overflow: 'hidden',
      }}
    >
      <AudioTrack audioFile={timings.audioFile} />

      {/* Subtle ambient bed */}
      <Audio
        loop
        src={staticFile('audio/bg-ambient.wav')}
        volume={(frame) =>
          frame > durationInFrames - 25
            ? interpolate(frame, [durationInFrames - 25, durationInFrames], [0.065, 0], CLAMP)
            : 0.065
        }
      />

      {/* Sound design layers: digital ticks, UI clicks, data whooshes, rhythmic bass hits */}
      <SfxAt frames={tickFrames} src="audio/digital-tick.wav" volume={0.18} duration={6} />
      <SfxAt frames={clickFrames} src="audio/ui-click.wav" volume={0.22} duration={6} />
      <SfxAt frames={whooshFrames} src="audio/whoosh.wav" volume={0.22} duration={12} />
      <SfxAt frames={bassPulseFrames} src="audio/bass-pulse.wav" volume={0.3} duration={16} />

      {/* Matte black spatial background & perspective grid */}
      <PerspectiveGridBg />
      <PersistentHeader segments={segments} />

      <Sequence from={s1Start} durationInFrames={s2Start - s1Start}>
        <Scene1Hook />
      </Sequence>

      <Sequence from={s2Start} durationInFrames={s3Start - s2Start}>
        <Scene2Definition flowStartOffset={s2FlowStart - s2Start} />
      </Sequence>

      <Sequence from={s3Start} durationInFrames={s4Start - s3Start}>
        <Scene3Scenario chatbotStartOffset={s3ChatStart - s3Start} />
      </Sequence>

      <Sequence from={s4Start} durationInFrames={s5Start - s4Start}>
        <Scene4Chunking />
      </Sequence>

      <Sequence from={s5Start} durationInFrames={s6Start - s5Start}>
        <Scene5EmbedAndVectorDb
          spaceStartOffset={s5SpaceStart - s5Start}
          dbStartOffset={s5DbStart - s5Start}
        />
      </Sequence>

      <Sequence from={s6Start} durationInFrames={s7Start - s6Start}>
        <Scene6QuerySearch
          embedStartOffset={s6EmbedStart - s6Start}
          searchStartOffset={s6SearchStart - s6Start}
        />
      </Sequence>

      <Sequence from={s7Start} durationInFrames={s8Start - s7Start}>
        <Scene7RetrieveAugmentGenerate
          augmentStartOffset={s7AugStart - s7Start}
          generateStartOffset={s7GenStart - s7Start}
        />
      </Sequence>

      <Sequence from={s8Start} durationInFrames={Math.max(30, durationInFrames - s8Start)}>
        <Scene8Outro />
      </Sequence>
    </AbsoluteFill>
  );
};
