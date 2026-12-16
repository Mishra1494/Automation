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

export interface Ep05RagPart2Props {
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
  card: 'rgba(14, 15, 20, 0.94)',
  white: '#FFFFFF',
  muted: 'rgba(255, 255, 255, 0.62)',
  dim: 'rgba(255, 255, 255, 0.36)',
  blue: '#3DA9FF',
  amber: '#F59E0B',
  red: '#EF4444',
  green: '#10B981',
} as const;

/* -------------------------------------------------------------------------- */
/* DETERMINISTIC HELPERS & 3D FIBONACCI SPHERES                               */
/* -------------------------------------------------------------------------- */
function typeSlice(text: string, progress: number): string {
  const p = Math.max(0, Math.min(1, progress));
  return text.slice(0, Math.floor(p * text.length));
}

interface SphereDot3D {
  x: number;
  y: number;
  z: number;
  size: number;
}

function buildFibonacciSphere(
  count: number,
  radius: number,
  shellSpread = 0.2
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
): { sx: number; sy: number; scale: number; alpha: number } {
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
  return { sx: x1 * scale, sy: y2 * scale, scale, alpha };
}

const CLUSTER_SPHERE_TEMPLATE = buildFibonacciSphere(28, 42, 0.35);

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
/* PERSPECTIVE GRID BG & PERSISTENT HEADER (ML EXPLAINER / EP 05 / RAG)       */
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
        <linearGradient id="gridFadeP2" x1="0" y1="0.45" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="28%" stopColor="#FFFFFF" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.11" />
        </linearGradient>
        <radialGradient id="centerGlowP2" cx="50%" cy="48%" r="50%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.055" />
          <stop offset="55%" stopColor="#3DA9FF" stopOpacity="0.025" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x="0" y="0" width="1080" height="1920" fill="url(#centerGlowP2)" />
      <g stroke="url(#gridFadeP2)" strokeWidth="1.2">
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

const PersistentHeader: React.FC<{ segments: SegmentBoundary[] }> = ({
  segments,
}) => {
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

      {/* Segmented top progress bar */}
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
/* FOOTER SUBTITLE + SCENE FRAME                                              */
/* -------------------------------------------------------------------------- */
type HeadlinePart = { text: string; underline?: boolean; blue?: boolean; amber?: boolean };

const FooterSubtitle: React.FC<{
  parts: HeadlinePart[];
  enterFrame?: number;
}> = ({ parts, enterFrame = 0 }) => {
  const frame = useCurrentFrame();
  const local = Math.max(0, frame - enterFrame);
  const opacity = interpolate(local, [0, 10], [0, 1], { ...CLAMP, easing: EASE_OUT });
  const y = interpolate(local, [0, 12], [12, 0], { ...CLAMP, easing: EASE_OUT });

  return (
    <div
      style={{
        maxWidth: 980,
        padding: '18px 34px',
        borderRadius: 18,
        backgroundColor: 'rgba(7, 7, 9, 0.84)',
        border: '1px solid rgba(255, 255, 255, 0.14)',
        boxShadow: '0 10px 36px rgba(0, 0, 0, 0.78)',
        textAlign: 'center',
        fontFamily: FONT_SANS,
        fontSize: 38,
        fontWeight: 700,
        lineHeight: 1.32,
        letterSpacing: '-0.02em',
        color: C.white,
        opacity,
        transform: `translateY(${y}px)`,
      }}
    >
      {parts.map((part, idx) => {
        const col = part.blue ? C.blue : part.amber ? C.amber : C.white;
        return part.underline ? (
          <span
            key={idx}
            style={{
              color: col,
              borderBottom: `3.5px solid ${col}`,
              paddingBottom: 2,
              fontWeight: 800,
            }}
          >
            {part.text}
          </span>
        ) : (
          <span key={idx} style={{ color: col }}>
            {part.text}
          </span>
        );
      })}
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
      <div
        style={{
          position: 'absolute',
          top: 155,
          bottom: 585,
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

      <div
        style={{
          position: 'absolute',
          bottom: 415,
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
/* ILLUSTRATED FLAT-VECTOR AVATARS FOR INTERVIEW HOOK (from 7d42f4ab)         */
/* -------------------------------------------------------------------------- */
const CandidateAvatar: React.FC<{
  size?: number;
  hoodieColor?: string;
  label?: string;
  puzzled?: boolean;
  glasses?: boolean;
}> = ({
  size = 180,
  hoodieColor = '#D97706',
  label = 'You',
  puzzled = false,
  glasses = false,
}) => (
  <svg width={size} height={size} viewBox="0 0 180 180">
    {/* Shoulders / Hoodie */}
    <path
      d="M28 175 C28 134 55 118 90 118 C125 118 152 134 152 175 Z"
      fill={hoodieColor}
    />
    <path d="M68 122 L90 144 L112 122" fill="#E5E7EB" />
    {/* Lanyard & ID badge */}
    <path d="M74 122 L86 156 L104 122" fill="none" stroke="#1F2937" strokeWidth="4" />
    <rect x="81" y="152" width="18" height="22" rx="3" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="1.5" />
    <rect x="85" y="157" width="10" height="4" fill="#3DA9FF" />
    <text x="90" y="169" textAnchor="middle" fill="#1E293B" fontSize="6" fontWeight="800" fontFamily={FONT_MONO}>
      {label.toUpperCase()}
    </text>

    {/* Neck & Head */}
    <rect x="78" y="98" width="24" height="26" rx="10" fill="#B67A4B" />
    <ellipse cx="90" cy="70" rx="36" ry="40" fill="#C68652" />
    {/* Ears */}
    <circle cx="53" cy="72" r="7" fill="#B67A4B" />
    <circle cx="127" cy="72" r="7" fill="#B67A4B" />
    {/* Hair */}
    <path
      d="M53 64 C52 32 72 22 90 22 C112 22 128 34 127 64 C118 48 106 44 90 44 C74 44 62 48 53 64 Z"
      fill="#1E1B18"
    />
    {/* Eyes */}
    <circle cx="75" cy="70" r="3.8" fill="#1E1B18" />
    <circle cx="105" cy="70" r="3.8" fill="#1E1B18" />
    {glasses && (
      <g stroke="#0F172A" strokeWidth="2.4" fill="rgba(255,255,255,0.12)">
        <rect x="64" y="62" width="22" height="15" rx="4" />
        <rect x="94" y="62" width="22" height="15" rx="4" />
        <line x1="86" y1="69" x2="94" y2="69" />
      </g>
    )}
    {/* Brows */}
    <path
      d={puzzled ? 'M67 57 Q75 53 82 58' : 'M67 58 Q75 55 82 58'}
      stroke="#1E1B18"
      strokeWidth="2.5"
      fill="none"
    />
    <path
      d={puzzled ? 'M98 55 Q105 51 113 55' : 'M98 58 Q105 55 113 58'}
      stroke="#1E1B18"
      strokeWidth="2.5"
      fill="none"
    />
    {/* Mouth */}
    {puzzled ? (
      <ellipse cx="90" cy="90" rx="5" ry="6" fill="#4A2511" />
    ) : (
      <path d="M77 87 Q90 95 103 87" stroke="#4A2511" strokeWidth="3" fill="none" strokeLinecap="round" />
    )}
  </svg>
);

const InterviewerAvatar: React.FC<{ size?: number; hasOfferLetter?: boolean }> = ({
  size = 110,
  hasOfferLetter = false,
}) => (
  <svg width={size} height={size} viewBox="0 0 140 140">
    {/* Suit */}
    <path d="M22 138 C22 102 45 92 70 92 C95 92 118 102 118 138 Z" fill="#1E293B" />
    <polygon points="56,92 70,126 84,92" fill="#F8FAFC" />
    <polygon points="67,96 73,96 71,122 69,122" fill="#3DA9FF" />
    {/* Head */}
    <rect x="61" y="75" width="18" height="20" rx="7" fill="#A66D42" />
    <ellipse cx="70" cy="54" rx="26" ry="29" fill="#B5794C" />
    <path
      d="M44 50 C44 26 56 20 70 20 C84 20 96 26 96 50 C88 38 78 36 70 36 C62 36 52 38 44 50 Z"
      fill="#18181B"
    />
    <circle cx="60" cy="54" r="2.8" fill="#18181B" />
    <circle cx="80" cy="54" r="2.8" fill="#18181B" />
    <path d="M62 67 Q70 72 78 67" stroke="#4A2511" strokeWidth="2.4" fill="none" />
    {hasOfferLetter && (
      <g transform="translate(92, 62) rotate(-10)">
        <rect width="38" height="28" rx="4" fill="#ECFDF5" stroke="#10B981" strokeWidth="2" />
        <text x="19" y="13" textAnchor="middle" fill="#047857" fontSize="6" fontWeight="900" fontFamily={FONT_MONO}>
          OFFER
        </text>
        <text x="19" y="22" textAnchor="middle" fill="#047857" fontSize="6" fontWeight="900" fontFamily={FONT_MONO}>
          LETTER
        </text>
      </g>
    )}
  </svg>
);

/* -------------------------------------------------------------------------- */
/* SCENE 1: ANIMATED INTERVIEW HOOK (0:00 - 0:28 | adapted from 7d42f4ab)     */
/* -------------------------------------------------------------------------- */
const Scene1InterviewHook: React.FC<{
  basicStart: number;
  compStart: number;
  followupsStart: number;
  revealStart: number;
}> = ({ basicStart, compStart, followupsStart, revealStart }) => {
  const frame = useCurrentFrame();

  const isFollowupsPhase = frame >= followupsStart;
  const isRevealPhase = frame >= revealStart;
  const showBasicAnswer = frame >= basicStart;
  const showComp = frame >= compStart && !isFollowupsPhase;

  const timerSec = Math.max(
    14,
    30 - Math.floor(interpolate(frame, [30, compStart + 55], [0, 16], CLAMP))
  );
  const timerProg = interpolate(timerSec, [14, 30], [0.4, 1], CLAMP);

  const stampPop = spring({
    frame: Math.max(0, frame - (basicStart + 65)),
    fps: 30,
    config: { damping: 12, stiffness: 240 },
  });
  const compSlide = spring({
    frame: Math.max(0, frame - compStart),
    fps: 30,
    config: { damping: 14, stiffness: 200 },
  });
  const offerFly = interpolate(frame - compStart, [14, 58], [0, 1], {
    ...CLAMP,
    easing: EASE_OUT,
  });

  const lockPop1 = spring({
    frame: Math.max(0, frame - (followupsStart + 10)),
    fps: 30,
    config: { damping: 14, stiffness: 200 },
  });
  const lockPop2 = spring({
    frame: Math.max(0, frame - (followupsStart + 26)),
    fps: 30,
    config: { damping: 14, stiffness: 200 },
  });

  const subtitle = (() => {
    if (isRevealPhase) {
      return (
        <FooterSubtitle
          enterFrame={revealStart}
          parts={[
            { text: 'Here is how ' },
            { text: 'RAG', underline: true, blue: true },
            { text: ' actually works ' },
            { text: 'internally.', underline: true },
          ]}
        />
      );
    }
    if (isFollowupsPhase) {
      return (
        <FooterSubtitle
          enterFrame={followupsStart}
          parts={[
            { text: 'The interviewer asks ' },
            { text: '2 follow-ups', underline: true, amber: true },
            { text: ' — and you get stuck again.' },
          ]}
        />
      );
    }
    if (showComp) {
      return (
        <FooterSubtitle
          enterFrame={compStart}
          parts={[
            { text: 'Your competitor explains it better & ' },
            { text: 'lands the job.', underline: true, blue: true },
          ]}
        />
      );
    }
    if (showBasicAnswer) {
      return (
        <FooterSubtitle
          enterFrame={basicStart}
          parts={[
            { text: '"Giving external data to an LLM" — that\'s a ' },
            { text: 'basic definition.', underline: true, amber: true },
          ]}
        />
      );
    }
    return (
      <FooterSubtitle
        parts={[
          { text: 'AI Engineer Interview Q2: ' },
          { text: 'Explain RAG in 30s.', underline: true, amber: true },
        ]}
      />
    );
  })();

  return (
    <SceneFrame subtitle={subtitle}>
      {/* PHASE 1 & 2: LIVE VIDEO CALL + BASIC ANSWER + COMPETITOR #2 */}
      {!isFollowupsPhase ? (
        <div
          style={{
            width: 960,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 16,
          }}
        >
          {/* Top Amber Pill & Title */}
          <div style={{ alignSelf: 'flex-start', paddingLeft: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div
              style={{
                alignSelf: 'flex-start',
                padding: '6px 16px',
                borderRadius: 999,
                backgroundColor: 'rgba(245, 158, 11, 0.14)',
                border: '1.5px solid rgba(245, 158, 11, 0.45)',
                fontFamily: FONT_MONO,
                fontSize: 17,
                fontWeight: 700,
                letterSpacing: '0.1em',
                color: C.amber,
              }}
            >
              ● AI ENGINEER INTERVIEW • Q2
            </div>
            <div style={{ fontSize: 50, fontWeight: 900, lineHeight: 1.1, color: C.white }}>
              Q2: Explain RAG.
              <br />
              <span style={{ color: C.amber }}>Basic answer = no offer.</span>
            </div>
          </div>

          {/* Video Call Card */}
          <div
            style={{
              width: '100%',
              borderRadius: 22,
              backgroundColor: 'rgba(13, 15, 22, 0.94)',
              border: '1.5px solid rgba(255,255,255,0.2)',
              padding: '18px 22px',
              display: 'flex',
              flexDirection: 'column',
              gap: 16,
              position: 'relative',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                fontFamily: FONT_MONO,
                fontSize: 17,
                fontWeight: 700,
                color: C.muted,
              }}
            >
              <span style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: C.red }} />
              <span>REC • AI ENGINEER INTERVIEW — ROUND 2</span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 0.9fr', gap: 18 }}>
              {/* Left Box: You */}
              <div
                style={{
                  borderRadius: 16,
                  backgroundColor: '#121520',
                  border: '1px solid rgba(255,255,255,0.12)',
                  padding: '16px 14px 10px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  position: 'relative',
                }}
              >
                <CandidateAvatar size={166} hoodieColor="#D97706" label="You" />
                <span
                  style={{
                    alignSelf: 'flex-start',
                    fontFamily: FONT_MONO,
                    fontSize: 16,
                    color: C.muted,
                    marginTop: 4,
                  }}
                >
                  You
                </span>
              </div>

              {/* Right Box: Interviewer + Chat Prompt + Countdown */}
              <div
                style={{
                  borderRadius: 16,
                  backgroundColor: '#121520',
                  border: '1px solid rgba(255,255,255,0.12)',
                  padding: '16px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  position: 'relative',
                }}
              >
                {/* Live 00:30 Countdown Ring */}
                <div
                  style={{
                    position: 'absolute',
                    top: 12,
                    right: 12,
                    width: 78,
                    height: 78,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <svg width="78" height="78" viewBox="0 0 78 78" style={{ position: 'absolute' }}>
                    <circle cx="39" cy="39" r="32" fill="rgba(10,12,18,0.85)" stroke="rgba(255,255,255,0.15)" strokeWidth="4" />
                    <circle
                      cx="39"
                      cy="39"
                      r="32"
                      fill="none"
                      stroke={C.amber}
                      strokeWidth="4"
                      strokeDasharray={2 * Math.PI * 32}
                      strokeDashoffset={2 * Math.PI * 32 * (1 - timerProg)}
                      transform="rotate(-90 39 39)"
                    />
                  </svg>
                  <span style={{ fontFamily: FONT_MONO, fontSize: 17, fontWeight: 800, color: C.amber }}>
                    00:{String(timerSec).padStart(2, '0')}
                  </span>
                </div>

                <InterviewerAvatar size={115} hasOfferLetter={showComp} />
                <span style={{ fontFamily: FONT_MONO, fontSize: 15, color: C.muted }}>Interviewer</span>

                <div
                  style={{
                    width: '100%',
                    marginTop: 10,
                    padding: '10px 14px',
                    borderRadius: 10,
                    backgroundColor: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.14)',
                  }}
                >
                  <div style={{ fontFamily: FONT_MONO, fontSize: 13, color: C.amber, fontWeight: 700 }}>
                    INTERVIEWER • CHAT
                  </div>
                  <div style={{ fontSize: 19, fontWeight: 700, color: C.white, marginTop: 4 }}>
                    &ldquo;Explain the core idea of RAG. 30 seconds.&rdquo;
                  </div>
                </div>
              </div>
            </div>

            {/* White Speech Bar + Red BASIC 4/10 Stamp */}
            {showBasicAnswer && (
              <div
                style={{
                  position: 'relative',
                  padding: '18px 24px',
                  borderRadius: 14,
                  backgroundColor: '#F8FAFC',
                  color: '#0F172A',
                  fontSize: 24,
                  fontWeight: 800,
                  boxShadow: '0 10px 28px rgba(0,0,0,0.45)',
                }}
              >
                &ldquo;Sir... giving external data to an LLM for context is RAG&rdquo;

                {frame >= basicStart + 65 && (
                  <div
                    style={{
                      position: 'absolute',
                      right: 18,
                      top: -18,
                      padding: '8px 18px',
                      borderRadius: 8,
                      border: `3.5px solid ${C.red}`,
                      backgroundColor: 'rgba(15, 10, 12, 0.92)',
                      color: C.red,
                      fontFamily: FONT_MONO,
                      fontSize: 22,
                      fontWeight: 900,
                      letterSpacing: '0.08em',
                      transform: `rotate(-7deg) scale(${interpolate(stampPop, [0, 1], [1.6, 1], CLAMP)})`,
                    }}
                  >
                    BASIC • 4/10
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Competitor #2 Stronger Answer Card */}
          {showComp && (
            <div
              style={{
                width: '100%',
                borderRadius: 20,
                backgroundColor: 'rgba(10, 24, 20, 0.94)',
                border: `2px solid ${C.green}`,
                padding: '18px 22px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 18,
                position: 'relative',
                transform: `translateY(${interpolate(compSlide, [0, 1], [28, 0], CLAMP)}px)`,
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <CandidateAvatar size={105} hoodieColor="#2563EB" label="#2" glasses />
                <span style={{ fontFamily: FONT_MONO, fontSize: 14, color: C.muted }}>Candidate #2</span>
              </div>

              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ fontFamily: FONT_MONO, fontSize: 15, fontWeight: 700, color: C.green }}>
                  SAME QUESTION • STRONGER ANSWER
                </div>
                <div style={{ fontSize: 23, fontWeight: 800, color: C.white }}>
                  &ldquo;Open-book exam, sir...&rdquo;
                </div>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  {['retrieve', 'augment', 'generate'].map((step) => (
                    <span
                      key={step}
                      style={{
                        padding: '4px 12px',
                        borderRadius: 6,
                        backgroundColor: 'rgba(16, 185, 129, 0.16)',
                        border: '1px solid rgba(16, 185, 129, 0.45)',
                        fontFamily: FONT_MONO,
                        fontSize: 16,
                        fontWeight: 700,
                        color: C.green,
                      }}
                    >
                      {step}
                    </span>
                  ))}
                  <span style={{ fontFamily: FONT_MONO, fontSize: 16, color: C.muted, alignSelf: 'center' }}>
                    + citations + evals
                  </span>
                </div>
              </div>

              <div style={{ fontFamily: FONT_MONO, fontSize: 42, fontWeight: 900, color: C.green }}>
                9/10
              </div>

              {/* Flying Offer Letter -> #2 */}
              <div
                style={{
                  position: 'absolute',
                  right: interpolate(offerFly, [0, 1], [280, 26], CLAMP),
                  top: interpolate(offerFly, [0, 1], [-80, -24], CLAMP),
                  padding: '8px 18px',
                  borderRadius: 10,
                  backgroundColor: '#064E3B',
                  border: `2px solid ${C.green}`,
                  fontFamily: FONT_MONO,
                  fontSize: 19,
                  fontWeight: 900,
                  color: '#ECFDF5',
                  boxShadow: '0 8px 28px rgba(16, 185, 129, 0.45)',
                }}
              >
                OFFER LETTER → #2
              </div>
            </div>
          )}
        </div>
      ) : (
        /* PHASE 3: NOTEPAD + 2 LOCKED FOLLOW-UPS + PUZZLED CANDIDATE */
        <div
          style={{
            width: 920,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 30,
          }}
        >
          <div style={{ alignSelf: 'flex-start', display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div
              style={{
                alignSelf: 'flex-start',
                padding: '7px 18px',
                borderRadius: 999,
                backgroundColor: 'rgba(245, 158, 11, 0.14)',
                border: '1.5px solid rgba(245, 158, 11, 0.45)',
                fontFamily: FONT_MONO,
                fontSize: 18,
                fontWeight: 700,
                color: C.amber,
              }}
            >
              ● THE REAL TEST
            </div>
            <div style={{ fontSize: 58, fontWeight: 900, color: C.white }}>
              The real test: <span style={{ color: C.amber }}>2 follow-ups.</span>
            </div>
          </div>

          {/* Interviewer's Notepad */}
          <div
            style={{
              width: 560,
              padding: '22px 28px',
              borderRadius: 12,
              backgroundColor: '#FEF9C3',
              color: '#1E293B',
              transform: 'rotate(-2deg)',
              boxShadow: '0 14px 36px rgba(0,0,0,0.45)',
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
            }}
          >
            <div style={{ fontFamily: FONT_MONO, fontSize: 14, fontWeight: 800, color: '#64748B' }}>
              INTERVIEWER&apos;S NOTES
            </div>
            <div style={{ fontFamily: FONT_MONO, fontSize: 22, fontWeight: 800 }}>
              Q2 • RAG &nbsp;<span style={{ color: C.red }}>basic</span>
            </div>
            <div style={{ fontFamily: FONT_MONO, fontSize: 19, color: '#475569' }}>
              Follow-up 1 • &nbsp;&nbsp;&nbsp; Follow-up 2 •
            </div>
          </div>

          {/* Locked Padlocks + Puzzled Candidate Row */}
          <div
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 28,
            }}
          >
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 18 }}>
              <div
                style={{
                  padding: '20px 26px',
                  borderRadius: 16,
                  backgroundColor: 'rgba(15, 23, 42, 0.9)',
                  border: `2px solid ${C.blue}`,
                  boxShadow: '0 0 24px rgba(61, 169, 255, 0.25)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 18,
                  transform: `scale(${interpolate(lockPop1, [0, 1], [0.88, 1], CLAMP)})`,
                }}
              >
                <span style={{ fontSize: 32 }}>🔒</span>
                <div>
                  <div style={{ fontFamily: FONT_MONO, fontSize: 24, fontWeight: 800, color: C.white }}>
                    FOLLOW-UP 1
                  </div>
                  <div style={{ fontFamily: FONT_MONO, fontSize: 15, color: C.blue }}>SEALED</div>
                </div>
              </div>

              <div
                style={{
                  position: 'relative',
                  padding: '20px 26px',
                  borderRadius: 16,
                  backgroundColor: 'rgba(26, 18, 10, 0.9)',
                  border: `2px solid ${C.amber}`,
                  boxShadow: '0 0 24px rgba(245, 158, 11, 0.25)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 18,
                  transform: `scale(${interpolate(lockPop2, [0, 1], [0.88, 1], CLAMP)})`,
                }}
              >
                <span style={{ fontSize: 32 }}>🔒</span>
                <div>
                  <div style={{ fontFamily: FONT_MONO, fontSize: 24, fontWeight: 800, color: C.white }}>
                    FOLLOW-UP 2
                  </div>
                  <div style={{ fontFamily: FONT_MONO, fontSize: 15, color: C.amber }}>SEALED</div>
                </div>
                <div
                  style={{
                    position: 'absolute',
                    right: -12,
                    top: -12,
                    padding: '4px 12px',
                    borderRadius: 6,
                    backgroundColor: C.amber,
                    color: '#09090B',
                    fontFamily: FONT_MONO,
                    fontSize: 14,
                    fontWeight: 900,
                    transform: 'rotate(8deg)',
                  }}
                >
                  TRICKY
                </div>
              </div>
            </div>

            {/* Puzzled Candidate + Speech Bubble */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
              <div style={{ fontFamily: FONT_MONO, fontSize: 30, fontWeight: 900, color: C.amber }}>?</div>
              <CandidateAvatar size={190} hoodieColor="#D97706" label="You" puzzled />
              <div
                style={{
                  padding: '14px 20px',
                  borderRadius: 12,
                  backgroundColor: 'rgba(255,255,255,0.06)',
                  border: '1.5px solid rgba(255,255,255,0.28)',
                  fontFamily: FONT_MONO,
                  fontSize: 19,
                  color: C.white,
                  textAlign: 'center',
                }}
              >
                &ldquo;Umm... it depends... context?...&rdquo;
              </div>
              <div style={{ fontFamily: FONT_MONO, fontSize: 16, fontWeight: 800, color: C.red, letterSpacing: '0.12em' }}>
                VAGUE • AGAIN
              </div>
            </div>
          </div>
        </div>
      )}
    </SceneFrame>
  );
};

/* -------------------------------------------------------------------------- */
/* REUSABLE 3D WIREFRAME PRIMITIVES & STEP TRACKER (from af047fa6)            */
/* -------------------------------------------------------------------------- */
const StepTracker: React.FC<{
  title: string;
  steps: string[];
  activeIndex: number;
}> = ({ title, steps, activeIndex }) => {
  const pct = steps.length <= 1 ? 0 : (activeIndex / (steps.length - 1)) * 100;

  return (
    <div style={{ width: '100%', padding: '0 62px', display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div style={{ fontFamily: FONT_MONO, fontSize: 20, fontWeight: 600, letterSpacing: '0.16em', color: C.muted }}>
        {title}
      </div>

      <div style={{ position: 'relative', width: '100%', paddingTop: 10 }}>
        <div style={{ position: 'absolute', top: 22, left: 24, right: 24, height: 2, backgroundColor: 'rgba(255,255,255,0.18)' }}>
          <div style={{ width: `${pct}%`, height: '100%', backgroundColor: C.white, boxShadow: '0 0 10px rgba(255,255,255,0.65)' }} />
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', position: 'relative' }}>
          {steps.map((step, i) => {
            const isActive = i === activeIndex;
            const isDone = i < activeIndex;
            return (
              <div key={step} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, minWidth: 70 }}>
                <div
                  style={{
                    width: 24,
                    height: 24,
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: isActive ? C.white : isDone ? 'rgba(255,255,255,0.85)' : '#0B0C10',
                    border: `2px solid ${isActive || isDone ? C.white : 'rgba(255,255,255,0.34)'}`,
                    boxShadow: isActive ? '0 0 0 5px rgba(255,255,255,0.18), 0 0 18px rgba(255,255,255,0.75)' : 'none',
                  }}
                >
                  {isDone && <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: C.bg }} />}
                </div>
                <span style={{ fontFamily: FONT_MONO, fontSize: 18, fontWeight: isActive ? 800 : 600, letterSpacing: '0.08em', color: isActive ? C.white : isDone ? C.muted : C.dim }}>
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

const IsoBox3D: React.FC<{
  title: string;
  subtitle?: string;
  width?: number;
  height?: number;
  highlight?: boolean;
  badge?: string;
}> = ({ title, subtitle, width = 250, height = 148, highlight = false, badge }) => {
  const stroke = highlight ? C.white : 'rgba(255,255,255,0.52)';
  const dx = 28;
  const dy = 20;
  const vw = width + dx + 8;
  const vh = height + dy + 8;

  return (
    <div style={{ position: 'relative', width: vw, height: vh, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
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

      <svg viewBox={`0 0 ${vw} ${vh}`} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        <rect x={dx + 4} y={4} width={width} height={height} fill="rgba(255,255,255,0.018)" stroke={stroke} strokeWidth={1.4} opacity={0.45} />
        <rect x={4} y={dy + 4} width={width} height={height} fill="rgba(12,13,18,0.75)" stroke={stroke} strokeWidth={highlight ? 2.4 : 1.8} />
        <line x1={4} y1={dy + 4} x2={dx + 4} y2={4} stroke={stroke} strokeWidth={1.6} />
        <line x1={width + 4} y1={dy + 4} x2={width + dx + 4} y2={4} stroke={stroke} strokeWidth={1.6} />
        <line x1={4} y1={height + dy + 4} x2={dx + 4} y2={height + 4} stroke={stroke} strokeWidth={1.4} opacity={0.55} />
        <line x1={width + 4} y1={height + dy + 4} x2={width + dx + 4} y2={height + 4} stroke={stroke} strokeWidth={1.6} />
      </svg>

      <div style={{ zIndex: 2, marginTop: 14, marginRight: 18, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
        <span style={{ fontFamily: FONT_SANS, fontSize: 28, fontWeight: 800, color: C.white, textAlign: 'center' }}>{title}</span>
        {subtitle && <span style={{ fontFamily: FONT_MONO, fontSize: 18, color: C.muted, textAlign: 'center' }}>{subtitle}</span>}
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
    <div style={{ position: 'relative', width, height, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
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

      <svg viewBox={`0 0 ${width} ${height}`} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', filter: `drop-shadow(0 0 ${14 * glow}px rgba(255,255,255,${0.25 * glow}))` }}>
        <path d={`M ${cx - rx} ${topY} L ${cx - rx} ${botY} A ${rx} ${ry} 0 0 0 ${cx + rx} ${botY} L ${cx + rx} ${topY} Z`} fill="rgba(16, 18, 26, 0.72)" stroke="rgba(255,255,255,0.75)" strokeWidth={2} />
        <ellipse cx={cx} cy={topY} rx={rx} ry={ry} fill="rgba(255,255,255,0.06)" stroke={C.white} strokeWidth={2.2} />
        <path d={`M ${cx - rx} ${topY + (botY - topY) * 0.45} A ${rx} ${ry * 0.85} 0 0 0 ${cx + rx} ${topY + (botY - topY) * 0.45}`} fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth={1.2} strokeDasharray="6 6" />
      </svg>

      <div style={{ zIndex: 2, marginTop: 22, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
        <span style={{ fontSize: 28, fontWeight: 800, color: C.white }}>{title}</span>
        {subtitle && <span style={{ fontFamily: FONT_MONO, fontSize: 17, color: C.muted }}>{subtitle}</span>}
      </div>
    </div>
  );
};

const IsoDocStack: React.FC<{ label: string; count?: number }> = ({ label, count = 11 }) => {
  const layers = Array.from({ length: count });
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
      <div style={{ padding: '6px 16px', borderRadius: 6, backgroundColor: '#121319', border: '1.5px solid rgba(255,255,255,0.38)', fontFamily: FONT_MONO, fontSize: 19, fontWeight: 700, color: C.white }}>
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
              stroke={isTop ? C.white : 'rgba(255,255,255,0.34)'}
              strokeWidth={isTop ? 2 : 1.1}
            />
          );
        })}
      </svg>
    </div>
  );
};

const WaveformBars: React.FC<{ values: number[]; progress: number; height?: number }> = ({
  values,
  progress,
  height = 100,
}) => (
  <div style={{ width: '100%', height, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, position: 'relative', padding: '0 8px' }}>
    <div style={{ position: 'absolute', left: 0, right: 0, top: '50%', height: 1, backgroundColor: 'rgba(255,255,255,0.2)' }} />
    {values.map((val, idx) => {
      const reveal = interpolate(progress, [idx / values.length, (idx + 1) / values.length], [0, 1], CLAMP);
      const barH = Math.abs(val) * (height * 0.44) * reveal;
      const isPos = val >= 0;
      return (
        <div key={idx} style={{ flex: 1, height: '100%', position: 'relative', display: 'flex', justifyContent: 'center' }}>
          <div
            style={{
              position: 'absolute',
              width: '72%',
              height: Math.max(2, barH),
              bottom: isPos ? '50%' : undefined,
              top: !isPos ? '50%' : undefined,
              backgroundColor: isPos ? '#F3F4F6' : 'rgba(255,255,255,0.42)',
              borderRadius: 2,
            }}
          />
        </div>
      );
    })}
  </div>
);

/* -------------------------------------------------------------------------- */
/* SCENE 2: DEFINITION (R-A-G Acronym + Flow Diagram)                         */
/* -------------------------------------------------------------------------- */
const Scene2Definition: React.FC = () => {
  const frame = useCurrentFrame();

  const rExpand = interpolate(frame, [6, 24], [0, 1], { ...CLAMP, easing: EASE_OUT });
  const aExpand = interpolate(frame, [20, 38], [0, 1], { ...CLAMP, easing: EASE_OUT });
  const gExpand = interpolate(frame, [34, 52], [0, 1], { ...CLAMP, easing: EASE_OUT });
  const flowProg = interpolate(frame, [65, 165], [0, 1], CLAMP);

  const flowNodes = ['External data', 'Retrieve', 'LLM', 'Answer'];
  const rows = [
    { letter: 'R', rest: 'etrieval', sub: 'fetch relevant info', prog: rExpand },
    { letter: 'A', rest: 'ugmented', sub: 'add it to the prompt', prog: aExpand },
    { letter: 'G', rest: 'eneration', sub: 'LLM writes the answer', prog: gExpand },
  ];

  return (
    <SceneFrame
      subtitle={
        <FooterSubtitle
          parts={
            frame < 110
              ? [
                  { text: 'RAG means ' },
                  { text: 'Retrieval Augmented Generation.', underline: true },
                ]
              : [
                  { text: 'An LLM gets ' },
                  { text: 'relevant info', underline: true },
                  { text: ' from ' },
                  { text: 'external data', underline: true },
                  { text: ' before answering.' },
                ]
          }
        />
      }
    >
      <div style={{ width: 780, display: 'flex', flexDirection: 'column', gap: 34, paddingLeft: 40 }}>
        {rows.map((row) => (
          <div key={row.letter} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ fontSize: 92, fontWeight: 900, lineHeight: 1, color: C.white, width: 76 }}>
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
              <span style={{ fontSize: 54, fontWeight: 700, lineHeight: 1.05, color: C.white }}>
                {row.rest}
              </span>
              <span style={{ fontFamily: FONT_MONO, fontSize: 22, color: C.muted }}>{row.sub}</span>
            </div>
          </div>
        ))}
      </div>

      <div style={{ marginTop: 92, width: 920, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22, opacity: interpolate(frame, [58, 78], [0, 1], CLAMP) }}>
        <div style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14 }}>
          {flowNodes.map((node, i) => {
            const active = flowProg >= i / flowNodes.length;
            const isLast = i === flowNodes.length - 1;
            return (
              <React.Fragment key={node}>
                <div
                  style={{
                    padding: '14px 26px',
                    borderRadius: 999,
                    border: `2px solid ${isLast && active ? C.white : active ? 'rgba(255,255,255,0.75)' : 'rgba(255,255,255,0.2)'}`,
                    backgroundColor: isLast && active ? C.white : 'rgba(255,255,255,0.04)',
                    color: isLast && active ? C.bg : C.white,
                    fontSize: 24,
                    fontWeight: 700,
                    boxShadow: isLast && active ? '0 0 24px rgba(255,255,255,0.45)' : 'none',
                  }}
                >
                  {node}
                </div>
                {i < flowNodes.length - 1 && (
                  <span style={{ fontSize: 28, color: active ? C.white : C.dim, fontWeight: 700 }}>→</span>
                )}
              </React.Fragment>
            );
          })}
        </div>
        <span style={{ fontFamily: FONT_MONO, fontSize: 20, color: C.dim }}>before generating</span>
      </div>
    </SceneFrame>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 3: E-COMMERCE SCENARIO                                               */
/* -------------------------------------------------------------------------- */
const Scene3Scenario: React.FC<{ chatbotStartOffset: number }> = ({
  chatbotStartOffset,
}) => {
  const frame = useCurrentFrame();
  const isChatbotPhase = frame >= chatbotStartOffset;

  const counterVal = Math.floor(
    interpolate(frame, [8, Math.min(130, chatbotStartOffset - 12)], [120, 3000], {
      ...CLAMP,
      easing: EASE_OUT,
    })
  );
  const shiftLeft = interpolate(frame, [chatbotStartOffset, chatbotStartOffset + 20], [0, -165], {
    ...CLAMP,
    easing: EASE_IN_OUT,
  });

  const bubbles = [
    { text: 'Where is my order?', delay: 18 },
    { text: 'When will I get my refund?', delay: 40 },
    { text: 'Can I return this?', delay: 62 },
  ];

  return (
    <SceneFrame
      subtitle={
        !isChatbotPhase ? (
          <FooterSubtitle
            parts={[
              { text: 'An e-commerce company has ' },
              { text: 'thousands of pages', underline: true },
              { text: ' of policies.' },
            ]}
          />
        ) : (
          <FooterSubtitle
            enterFrame={chatbotStartOffset}
            parts={[
              { text: 'Its ' },
              { text: 'AI chatbot', underline: true },
              { text: ' must answer ' },
              { text: 'based on these documents.', underline: true },
            ]}
          />
        )
      }
    >
      <div style={{ width: 980, height: 360, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: isChatbotPhase ? 16 : 44, transform: `translateX(${shiftLeft}px) scale(${isChatbotPhase ? 0.88 : 1})` }}>
          <IsoDocStack label="Returns" />
          <IsoDocStack label="Refunds" />
          <IsoDocStack label="Delivery" />
        </div>

        {isChatbotPhase && (
          <div style={{ position: 'absolute', right: 30, display: 'flex', alignItems: 'center', gap: 18, opacity: interpolate(frame - chatbotStartOffset, [8, 26], [0, 1], CLAMP) }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
              <span style={{ fontFamily: FONT_MONO, fontSize: 16, color: C.muted }}>answers from docs</span>
              <div style={{ width: 110, height: 2, borderBottom: '2px dashed rgba(255,255,255,0.65)' }} />
            </div>
            <IsoBox3D title="AI Chatbot" subtitle="answers customers" width={250} height={138} highlight />
          </div>
        )}
      </div>

      {!isChatbotPhase ? (
        <div style={{ marginTop: 40, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
          <span style={{ fontSize: 84, fontWeight: 900, letterSpacing: '-0.03em', color: C.white }}>
            {counterVal.toLocaleString()}+
          </span>
          <span style={{ fontFamily: FONT_MONO, fontSize: 22, color: C.muted }}>
            pages of policy documents
          </span>
        </div>
      ) : (
        <div style={{ marginTop: 44, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20 }}>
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
/* SCENE 4: CHUNKING                                                          */
/* -------------------------------------------------------------------------- */
const Scene4Chunking: React.FC = () => {
  const frame = useCurrentFrame();
  const splitProg = interpolate(frame, [18, 58], [0, 1], { ...CLAMP, easing: EASE_IN_OUT });

  const chunks = [
    { id: 'chunk 1', text: 'Phones can be returned within 7 days of delivery, in original packaging.' },
    { id: 'chunk 2', text: 'Refunds go to the original payment method within 5–7 business days.' },
    { id: 'chunk 3', text: 'Standard delivery takes 3–5 days. Express delivery in metro cities.' },
    { id: 'chunk 4', text: 'Opened accessories and gift cards cannot be returned or exchanged.' },
  ];

  return (
    <SceneFrame
      subtitle={
        <FooterSubtitle
          parts={[
            { text: 'First, documents are split into small text parts called ' },
            { text: 'chunks.', underline: true },
          ]}
        />
      }
    >
      <div style={{ width: '100%' }}>
        <StepTracker title="INDEXING  •  PREPARE THE DATA" steps={['DOCUMENT', 'CHUNKING', 'EMBEDDINGS', 'VECTOR DB']} activeIndex={1} />
      </div>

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
        <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: FONT_MONO, fontSize: 20, color: C.muted, paddingBottom: 10, borderBottom: '1px solid rgba(255,255,255,0.12)' }}>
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
                  backgroundColor: isFirst ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.02)',
                  border: `1.5px solid ${isFirst ? C.white : splitProg > 0.35 ? 'rgba(255,255,255,0.26)' : 'transparent'}`,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 20,
                }}
              >
                <span style={{ fontSize: 25, fontWeight: 600, lineHeight: 1.38, color: C.white }}>{chunk.text}</span>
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
                <div style={{ width: '100%', borderBottom: '1.5px dashed rgba(255,255,255,0.3)', opacity: interpolate(splitProg, [0.1, 0.35, 0.75], [0, 1, 0], CLAMP) }} />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </SceneFrame>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 5: EMBEDDINGS, 3D VECTOR SPACE CLUSTERS & VECTOR DB                  */
/* -------------------------------------------------------------------------- */
const Scene5EmbedAndVectorDb: React.FC<{
  spaceStartOffset: number;
  dbStartOffset: number;
}> = ({ spaceStartOffset, dbStartOffset }) => {
  const frame = useCurrentFrame();

  const phase: 'embed' | 'space' | 'db' =
    frame >= dbStartOffset ? 'db' : frame >= spaceStartOffset ? 'space' : 'embed';

  const waveProg = interpolate(frame, [10, 82], [0, 1], CLAMP);
  const sampleBars = [0.28, -0.82, 0.56, 0.18, -0.68, 0.92, -0.34, 0.62, -0.22, 0.76, -0.48, 0.36];
  const clusterCenters = [
    { cx: -165, cy: -115, label: 'returns' },
    { cx: 165, cy: -125, label: 'refunds' },
    { cx: -10, cy: -25, label: 'delivery' },
  ];
  const dbProg = interpolate(frame - dbStartOffset, [8, 70], [0, 1], CLAMP);

  return (
    <SceneFrame
      subtitle={
        <>
          {phase === 'embed' && (
            <FooterSubtitle
              parts={[
                { text: 'Each chunk goes through an ' },
                { text: 'Embedding Model', underline: true },
                { text: ' to become a ' },
                { text: 'vector of numbers.', underline: true },
              ]}
            />
          )}
          {phase === 'space' && (
            <FooterSubtitle
              enterFrame={spaceStartOffset}
              parts={[
                { text: 'These vectors represent the ' },
                { text: 'meaning', underline: true },
                { text: ' of the text.' },
              ]}
            />
          )}
          {phase === 'db' && (
            <FooterSubtitle
              enterFrame={dbStartOffset}
              parts={
                frame - dbStartOffset > 115
                  ? [{ text: 'At this point, our data is ' }, { text: 'ready.', underline: true }]
                  : [
                      { text: 'Embeddings go into a ' },
                      { text: 'Vector Database', underline: true },
                      { text: ' with text references.' },
                    ]
              }
            />
          )}
        </>
      }
    >
      <div style={{ width: '100%' }}>
        <StepTracker title="INDEXING  •  PREPARE THE DATA" steps={['DOCUMENT', 'CHUNKING', 'EMBEDDINGS', 'VECTOR DB']} activeIndex={phase === 'db' ? 3 : 2} />
      </div>

      {phase === 'embed' && (
        <div style={{ marginTop: 52, width: 940, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 50 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
            <IsoBox3D title="chunk 1" subtitle="text" width={190} height={118} />
            <span style={{ fontSize: 30, color: C.white }}>→</span>
            <IsoBox3D title="Embedding" subtitle="model" width={230} height={126} highlight />
            <span style={{ fontSize: 30, color: C.white }}>→</span>
            <IsoBox3D title="vector" subtitle="[0.12, -0.83 ...]" width={220} height={118} />
          </div>

          <div style={{ width: '100%', borderRadius: 20, backgroundColor: C.card, border: '1.5px solid rgba(255,255,255,0.28)', padding: '26px 30px', display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: FONT_MONO, fontSize: 18, color: C.muted }}>
              <span>CHUNK 1 → EMBEDDING</span>
              <span>768 dims</span>
            </div>
            <div style={{ fontSize: 22, color: C.muted }}>&ldquo;Phones can be returned within 7 days of delivery.&rdquo;</div>
            <div style={{ fontFamily: FONT_MONO, fontSize: 24, fontWeight: 700, color: C.white }}>
              [ 0.12, -0.83, 0.45, 0.07, -0.56, 0.91, ... ]
            </div>
            <WaveformBars values={sampleBars} progress={waveProg} height={120} />
            <div style={{ fontFamily: FONT_MONO, fontSize: 18, color: C.dim }}>each number captures part of the meaning</div>
          </div>
        </div>
      )}

      {phase === 'space' && (
        <div style={{ marginTop: 48, width: 920, height: 620, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <svg viewBox="-340 -240 680 440" style={{ width: '100%', height: 500 }}>
            <line x1="-220" y1="90" x2="240" y2="90" stroke="rgba(255,255,255,0.35)" strokeWidth="1.6" />
            <line x1="-100" y1="150" x2="-100" y2="-190" stroke="rgba(255,255,255,0.35)" strokeWidth="1.6" />
            <line x1="-100" y1="90" x2="120" y2="-45" stroke="rgba(255,255,255,0.28)" strokeWidth="1.4" strokeDasharray="5 5" />
            <text x="248" y="95" fill="rgba(255,255,255,0.55)" fontSize="16" fontFamily={FONT_MONO}>d1</text>
            <text x="-106" y="-200" fill="rgba(255,255,255,0.55)" fontSize="16" fontFamily={FONT_MONO}>d2</text>
            <text x="128" y="-50" fill="rgba(255,255,255,0.55)" fontSize="16" fontFamily={FONT_MONO}>d3</text>

            {clusterCenters.map((cluster, cIdx) => {
              const clusterYaw = (frame - spaceStartOffset) * 0.025 + cIdx * 0.8;
              const centerPop = interpolate(Math.max(0, frame - spaceStartOffset - cIdx * 10), [0, 16], [0, 1], CLAMP);
              return (
                <g key={cluster.label} opacity={centerPop}>
                  {CLUSTER_SPHERE_TEMPLATE.map((d, dIdx) => {
                    const p = project3D(d.x, d.y, d.z, clusterYaw, 0.28);
                    return (
                      <circle key={dIdx} cx={cluster.cx + p.sx} cy={cluster.cy + p.sy} r={d.size * 0.9 * p.scale} fill="#FFFFFF" opacity={p.alpha} />
                    );
                  })}
                  <g transform={`translate(${cluster.cx - 48}, ${cluster.cy - 68})`}>
                    <rect width="96" height="26" rx="6" fill="#12141B" stroke="rgba(255,255,255,0.48)" />
                    <text x="48" y="18" textAnchor="middle" fill="#FFFFFF" fontSize="14" fontFamily={FONT_MONO} fontWeight="700">
                      {cluster.label}
                    </text>
                  </g>
                </g>
              );
            })}
          </svg>

          <div style={{ padding: '12px 26px', borderRadius: 10, backgroundColor: C.card, border: '1.5px solid rgba(255,255,255,0.34)', fontFamily: FONT_MONO, fontSize: 20, fontWeight: 700, letterSpacing: '0.1em', color: C.white }}>
            SIMILAR MEANING = CLOSE TOGETHER
          </div>
          <div style={{ marginTop: 12, fontFamily: FONT_MONO, fontSize: 18, color: C.dim }}>
            real embeddings have hundreds of dimensions — shown here in 3D
          </div>
        </div>
      )}

      {phase === 'db' && (
        <div style={{ marginTop: 56, width: 940, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 50 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
            <IsoBox3D title="Embedding" subtitle="vector" width={230} height={130} />
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
              <span style={{ fontFamily: FONT_MONO, fontSize: 17, color: C.muted }}>store</span>
              <span style={{ fontSize: 32, color: C.white }}>→</span>
            </div>
            <IsoCylinder3D title="Vector DB" subtitle="vectors + text refs" width={290} height={195} glow={0.95} badge={dbProg > 0.72 ? 'INDEXED ✓' : undefined} />
          </div>

          <div style={{ width: '100%', borderRadius: 20, backgroundColor: C.card, border: '1.5px solid rgba(255,255,255,0.28)', padding: '26px 30px', display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div style={{ fontFamily: FONT_MONO, fontSize: 18, fontWeight: 700, letterSpacing: '0.12em', color: C.muted }}>
              VECTOR DATABASE  •  INDEX
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '110px 1fr 290px', fontFamily: FONT_MONO, fontSize: 16, color: C.dim, borderBottom: '1px solid rgba(255,255,255,0.12)', paddingBottom: 8 }}>
              <span>ID</span>
              <span>EMBEDDING</span>
              <span>ORIGINAL TEXT</span>
            </div>
            {[
              { id: 'c_01', vec: '[0.12, -0.83, 0.45 ...]', ref: 'return-policy.pdf • p3' },
              { id: 'c_02', vec: '[0.71, 0.10, -0.22 ...]', ref: 'refund-policy.pdf • p1' },
              { id: 'c_03', vec: '[-0.25, 0.54, 0.89 ...]', ref: 'delivery-faq.pdf • p7' },
            ].map((row, idx) => (
              <div key={row.id} style={{ display: 'grid', gridTemplateColumns: '110px 1fr 290px', fontFamily: FONT_MONO, fontSize: 21, fontWeight: 600, color: C.white, opacity: interpolate(dbProg, [idx * 0.25, idx * 0.25 + 0.3], [0, 1], CLAMP) }}>
                <span>{row.id}</span>
                <span style={{ color: C.muted }}>{row.vec}</span>
                <span>{row.ref}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </SceneFrame>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 6: QUERY & SIMILARITY SEARCH                                         */
/* -------------------------------------------------------------------------- */
const Scene6QuerySearch: React.FC<{
  embedStartOffset: number;
  searchStartOffset: number;
}> = ({ embedStartOffset, searchStartOffset }) => {
  const frame = useCurrentFrame();

  const phase: 'ask' | 'embed' | 'search' =
    frame >= searchStartOffset ? 'search' : frame >= embedStartOffset ? 'embed' : 'ask';

  const typedQ = typeSlice('Can I return my phone after 10 days?', interpolate(frame, [14, 86], [0, 1], CLAMP));
  const qWave = [0.24, -0.78, 0.52, 0.14, -0.62, 0.88, -0.28, 0.58, -0.18, 0.72, -0.45, 0.33];
  const waveProg = interpolate(frame - embedStartOffset, [8, 70], [0, 1], CLAMP);
  const searchProg = interpolate(frame - searchStartOffset, [8, 70], [0, 1], CLAMP);

  return (
    <SceneFrame
      subtitle={
        <>
          {phase === 'ask' && (
            <FooterSubtitle
              parts={[
                { text: 'Customer asks: "Can I return my phone after ' },
                { text: '10 days', underline: true },
                { text: '?"' },
              ]}
            />
          )}
          {phase === 'embed' && (
            <FooterSubtitle
              enterFrame={embedStartOffset}
              parts={[
                { text: 'Embedded using the ' },
                { text: 'exact same Embedding Model.', underline: true },
              ]}
            />
          )}
          {phase === 'search' && (
            <FooterSubtitle
              enterFrame={searchStartOffset}
              parts={[
                { text: 'Vector DB runs a ' },
                { text: 'similarity search', underline: true },
                { text: ' for the closest chunks.' },
              ]}
            />
          )}
        </>
      }
    >
      <div style={{ width: '100%' }}>
        <StepTracker title="QUERY  •  AT RUNTIME" steps={['QUESTION', 'EMBED', 'SEARCH', 'CHUNKS', 'LLM', 'ANSWER']} activeIndex={phase === 'ask' ? 0 : phase === 'embed' ? 1 : 2} />
      </div>

      {phase === 'ask' && (
        <div style={{ marginTop: 56, width: 920, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 56 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 34 }}>
            <IsoBox3D title="Customer" subtitle="asks" width={250} height={140} />
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
              <span style={{ fontFamily: FONT_MONO, fontSize: 17, color: C.muted }}>question</span>
              <span style={{ fontSize: 32, color: C.white }}>→</span>
            </div>
            <IsoBox3D title="AI Chatbot" subtitle="RAG" width={250} height={140} highlight />
          </div>

          <div style={{ width: '100%', borderRadius: 20, backgroundColor: C.card, border: '1.5px solid rgba(255,255,255,0.28)', padding: '28px 30px', display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: FONT_MONO, fontSize: 18, color: C.muted }}>
              <span>SUPPORT CHAT</span>
              <span>e-commerce bot</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <div style={{ padding: '18px 26px', borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.1)', border: '1.5px solid rgba(255,255,255,0.34)', fontSize: 26, fontWeight: 600, color: C.white }}>
                {typedQ}
                <span style={{ color: C.blue }}>|</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {phase === 'embed' && (
        <div style={{ marginTop: 56, width: 940, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 48 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <IsoBox3D title="Question" subtitle={'"...after 10 days?"'} width={210} height={120} />
            <span style={{ fontSize: 28, color: C.white }}>→</span>
            <IsoBox3D title="Embedding" subtitle="model" badge="SAME MODEL" width={230} height={126} highlight />
            <span style={{ fontSize: 28, color: C.white }}>→</span>
            <IsoBox3D title="query vector" subtitle="[0.18, -0.79 ...]" width={220} height={120} />
          </div>

          <div style={{ width: '100%', borderRadius: 20, backgroundColor: C.card, border: '1.5px solid rgba(255,255,255,0.28)', padding: '26px 30px', display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ fontFamily: FONT_MONO, fontSize: 18, color: C.muted }}>SAME MODEL  •  COMPARABLE VECTORS</div>
            <div style={{ fontFamily: FONT_MONO, fontSize: 21, color: C.white }}>question &nbsp;[ 0.12, -0.83, 0.44, 0.08, -0.57, ... ]</div>
            <div style={{ fontFamily: FONT_MONO, fontSize: 21, color: C.muted }}>chunk 1 &nbsp;&nbsp;[ 0.12, -0.83, 0.45, 0.07, -0.56, ... ]</div>
            <WaveformBars values={qWave} progress={waveProg} height={110} />
            <div style={{ fontFamily: FONT_MONO, fontSize: 18, color: C.dim }}>similar numbers = similar meaning</div>
          </div>
        </div>
      )}

      {phase === 'search' && (
        <div style={{ marginTop: 44, width: 920, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24 }}>
          <svg viewBox="-320 -180 640 310" style={{ width: '100%', height: 340 }}>
            <line x1="-220" y1="80" x2="240" y2="80" stroke="rgba(255,255,255,0.3)" strokeWidth="1.4" />
            <line x1="-80" y1="120" x2="-80" y2="-160" stroke="rgba(255,255,255,0.3)" strokeWidth="1.4" />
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
                    return <circle key={dIdx} cx={cluster.cx + p.sx} cy={cluster.cy + p.sy} r={d.size * 0.8 * p.scale} fill="#FFFFFF" opacity={p.alpha * 0.88} />;
                  })}
                  <text x={cluster.cx} y={cluster.cy - 44} textAnchor="middle" fill="rgba(255,255,255,0.72)" fontSize="14" fontFamily={FONT_MONO} fontWeight="700">
                    {cluster.label}
                  </text>
                </g>
              );
            })}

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
                  <polygon points={`${qx},${qy - 12} ${qx + 12},${qy} ${qx},${qy + 12} ${qx - 12},${qy}`} fill="#FFFFFF" />
                  <rect x={qx + 18} y={qy - 14} width="136" height="26" rx="6" fill="#12141B" stroke="rgba(255,255,255,0.5)" />
                  <text x={qx + 86} y={qy + 4} textAnchor="middle" fill="#FFFFFF" fontSize="14" fontFamily={FONT_MONO} fontWeight="700">
                    your question
                  </text>
                </g>
              );
            })()}
          </svg>

          <div style={{ width: 680, borderRadius: 18, backgroundColor: C.card, border: '1.5px solid rgba(255,255,255,0.34)', padding: '22px 28px', display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ fontFamily: FONT_MONO, fontSize: 18, fontWeight: 700, letterSpacing: '0.12em', color: C.muted, textAlign: 'center' }}>
              SIMILARITY SEARCH  •  TOP-K = 3
            </div>
            {[
              { id: 'c_01', text: 'similarity 0.92', active: true },
              { id: 'c_07', text: 'similarity 0.87', active: false },
              { id: 'c_12', text: 'similarity 0.81', active: false },
            ].map((item) => (
              <div key={item.id} style={{ padding: '12px 22px', borderRadius: 10, backgroundColor: item.active ? C.white : 'rgba(255,255,255,0.04)', color: item.active ? C.bg : C.muted, display: 'flex', justifyContent: 'space-between', fontFamily: FONT_MONO, fontSize: 22, fontWeight: 800 }}>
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
    frame >= generateStartOffset ? 'answer' : frame >= augmentStartOffset ? 'llm' : 'chunks';

  const answerTyped = typeSlice(
    'Sorry, electronics can only be returned within 7 days of delivery.',
    interpolate(frame - generateStartOffset, [10, 72], [0, 1], CLAMP)
  );

  return (
    <SceneFrame
      subtitle={
        <>
          {phase === 'chunks' && (
            <FooterSubtitle
              parts={[
                { text: 'Policy says: "Phones can be returned within ' },
                { text: '7 days', underline: true },
                { text: '." Chunk ' },
                { text: 'retrieved.', underline: true },
              ]}
            />
          )}
          {phase === 'llm' && (
            <FooterSubtitle
              enterFrame={augmentStartOffset}
              parts={[
                { text: 'The ' },
                { text: 'question', underline: true },
                { text: ' and ' },
                { text: 'retrieved policy', underline: true },
                { text: ' enter the LLM ' },
                { text: 'prompt.', underline: true },
              ]}
            />
          )}
          {phase === 'answer' && (
            <FooterSubtitle
              enterFrame={generateStartOffset}
              parts={[
                { text: 'LLM generates an answer ' },
                { text: 'grounded in that policy.', underline: true },
              ]}
            />
          )}
        </>
      }
    >
      <div style={{ width: '100%' }}>
        <StepTracker title="QUERY  •  AT RUNTIME" steps={['QUESTION', 'EMBED', 'SEARCH', 'CHUNKS', 'LLM', 'ANSWER']} activeIndex={phase === 'chunks' ? 3 : phase === 'llm' ? 4 : 5} />
      </div>

      {phase === 'chunks' && (
        <div style={{ marginTop: 52, width: 920, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 44 }}>
          <div style={{ padding: '14px 30px', borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.07)', border: '2px solid rgba(255,255,255,0.65)', fontFamily: FONT_MONO, fontSize: 22, fontWeight: 700, color: C.white, boxShadow: '0 0 28px rgba(255,255,255,0.16)' }}>
            c_01  •  return-policy.pdf
          </div>

          <div style={{ width: '100%', borderRadius: 20, backgroundColor: C.card, border: '1.5px solid rgba(255,255,255,0.28)', padding: '28px 30px', display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: FONT_MONO, fontSize: 18, color: C.muted }}>
              <span>RETRIEVED CHUNKS</span>
              <span>top-3</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 24, padding: '16px 20px', borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.08)', border: '1.5px solid rgba(255,255,255,0.55)', fontFamily: FONT_MONO, fontSize: 21, fontWeight: 700, color: C.white }}>
              <span>0.92</span>
              <span>c_01</span>
              <span>Phones can be returned within 7 days...</span>
            </div>
            <div style={{ fontFamily: FONT_MONO, fontSize: 21, color: C.dim, padding: '8px 20px' }}>
              0.87 &nbsp; c_07 &nbsp; Returns need the original packaging...
            </div>
            <div style={{ marginTop: 12, textAlign: 'center', fontSize: 32, fontWeight: 800, lineHeight: 1.35, color: C.white }}>
              &ldquo;Phones can be returned within 7 days of delivery.&rdquo;
            </div>
          </div>
        </div>
      )}

      {phase === 'llm' && (
        <div style={{ marginTop: 52, width: 940, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 40 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <IsoBox3D title="Retrieved chunk" subtitle="c_01" width={260} height={110} />
              <IsoBox3D title="Question" subtitle="customer" width={260} height={110} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 70 }}>
              <span style={{ fontFamily: FONT_MONO, fontSize: 17, color: C.muted }}>context →</span>
              <span style={{ fontFamily: FONT_MONO, fontSize: 17, color: C.muted }}>question →</span>
            </div>
            <IsoBox3D title="LLM" subtitle="generates" width={250} height={146} highlight />
          </div>

          <div style={{ width: '100%', borderRadius: 20, backgroundColor: C.card, border: '1.5px solid rgba(255,255,255,0.28)', padding: '26px 30px', display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: FONT_MONO, fontSize: 18, color: C.muted }}>
              <span>PROMPT  •  LLM</span>
              <span>augmented</span>
            </div>
            <div style={{ fontSize: 22, color: C.muted }}>Answer using only the context below.</div>
            <div style={{ padding: '16px 20px', borderRadius: 12, border: '1px solid rgba(255,255,255,0.22)', display: 'flex', flexDirection: 'column', gap: 6 }}>
              <span style={{ fontFamily: FONT_MONO, fontSize: 16, color: C.dim }}>CONTEXT</span>
              <span style={{ fontSize: 24, fontWeight: 600, color: C.white }}>
                &ldquo;Phones can be returned within 7 days of delivery.&rdquo;
              </span>
            </div>
            <div style={{ padding: '16px 20px', borderRadius: 12, border: '1px solid rgba(255,255,255,0.22)', display: 'flex', flexDirection: 'column', gap: 6 }}>
              <span style={{ fontFamily: FONT_MONO, fontSize: 16, color: C.dim }}>QUESTION</span>
              <span style={{ fontSize: 24, fontWeight: 600, color: C.white }}>
                &ldquo;Can I return my phone after 10 days?&rdquo;
              </span>
            </div>
          </div>
        </div>
      )}

      {phase === 'answer' && (
        <div style={{ marginTop: 56, width: 940, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 48 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 32 }}>
            <IsoBox3D title="LLM" subtitle="generates" width={240} height={134} />
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
              <span style={{ fontFamily: FONT_MONO, fontSize: 17, color: C.muted }}>answer</span>
              <span style={{ fontSize: 32, color: C.white }}>→</span>
            </div>
            <IsoBox3D title="Answer" subtitle="to customer" width={250} height={134} highlight />
          </div>

          <div style={{ width: '100%', borderRadius: 20, backgroundColor: C.card, border: '1.5px solid rgba(255,255,255,0.28)', padding: '28px 30px', display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: FONT_MONO, fontSize: 18, color: C.muted }}>
              <span>SUPPORT CHAT</span>
              <span>RAG bot</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <div style={{ padding: '14px 22px', borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.08)', fontSize: 23, color: C.muted }}>
                Can I return my phone after 10 days?
              </div>
            </div>
            <div style={{ padding: '20px 24px', borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.06)', border: '1.5px solid rgba(255,255,255,0.52)', fontSize: 26, fontWeight: 700, lineHeight: 1.38, color: C.white }}>
              {answerTyped}
            </div>
            <div style={{ alignSelf: 'flex-start', padding: '8px 18px', borderRadius: 8, border: '1px solid rgba(255,255,255,0.34)', fontFamily: FONT_MONO, fontSize: 18, fontWeight: 700, color: C.white }}>
              grounded in: return-policy.pdf  •  c_01
            </div>
          </div>
        </div>
      )}
    </SceneFrame>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 8: INTERVIEW SCORECARD OUTRO (Naive / Advanced / Agentic RAG)       */
/* -------------------------------------------------------------------------- */
const Scene8ScorecardOutro: React.FC = () => {
  const frame = useCurrentFrame();

  const zoomIn = interpolate(frame, [0, 24], [0.88, 1], { ...CLAMP, easing: EASE_OUT });
  const pulse = 0.5 + 0.35 * Math.sin(frame * 0.1);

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
        <FooterSubtitle
          parts={[
            { text: 'Give your answer in the ' },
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
          backgroundColor: 'rgba(13, 15, 22, 0.95)',
          border: `2px solid rgba(61, 169, 255, ${0.42 + 0.25 * pulse})`,
          boxShadow: `0 0 ${48 * pulse}px rgba(61, 169, 255, 0.22)`,
          padding: '38px 36px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 32,
          transform: `scale(${zoomIn})`,
        }}
      >
        <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.12)', paddingBottom: 16 }}>
          <span style={{ fontFamily: FONT_MONO, fontSize: 19, fontWeight: 700, letterSpacing: '0.14em', color: C.blue }}>
            INTERVIEW SCORECARD
          </span>
          <span style={{ padding: '6px 14px', borderRadius: 999, backgroundColor: 'rgba(16, 185, 129, 0.16)', border: `1px solid ${C.green}`, fontFamily: FONT_MONO, fontSize: 16, fontWeight: 800, color: C.green }}>
            INTERNALS CLEARED ✓
          </span>
        </div>

        <svg viewBox="-420 -40 840 310" style={{ width: '100%', height: 300 }}>
          <rect x="-105" y="-25" width="210" height="54" rx="12" fill="#11141E" stroke="#FFFFFF" strokeWidth="2" />
          <text x="0" y="10" textAnchor="middle" fill="#FFFFFF" fontSize="22" fontFamily={FONT_MONO} fontWeight="800">
            TYPES OF RAG
          </text>

          {nodes.map((node) => {
            const prog = interpolate(Math.max(0, frame - node.delay), [0, 18], [0, 1], { ...CLAMP, easing: EASE_OUT });
            return (
              <g key={node.label} opacity={prog}>
                <path d={`M 0 29 C 0 88, ${node.x} 60, ${node.x} 122`} fill="none" stroke="rgba(61, 169, 255, 0.68)" strokeWidth="2.2" strokeDasharray="6 6" />
                <rect x={node.x - 115} y={122} width="230" height="128" rx="16" fill="rgba(255,255,255,0.03)" stroke="rgba(255,255,255,0.55)" strokeWidth="2" />
                <circle cx={node.x} cy={170} r="26" fill="rgba(61, 169, 255, 0.15)" stroke={C.blue} strokeWidth="2" />
                <text x={node.x} y="180" textAnchor="middle" fill={C.blue} fontSize="30" fontFamily={FONT_MONO} fontWeight="800">
                  ?
                </text>
                <text x={node.x} y="226" textAnchor="middle" fill="#FFFFFF" fontSize="22" fontFamily={FONT_MONO} fontWeight="700">
                  {node.label}
                </text>
              </g>
            );
          })}
        </svg>

        <div
          style={{
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            gap: 14,
            transform: `scale(${interpolate(ctaPop, [0, 1], [0.9, 1], CLAMP)})`,
            opacity: interpolate(frame, [40, 58], [0, 1], CLAMP),
          }}
        >
          <div style={{ fontSize: 44, fontWeight: 900, lineHeight: 1.25, color: C.white }}>
            Do you know the types of <span style={{ color: C.blue }}>RAG?</span>
          </div>
          <div style={{ fontSize: 28, fontWeight: 700, lineHeight: 1.4, color: C.muted }}>
            Give your answer in the comments &amp; follow{' '}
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
export const Ep05RagPart2Video: React.FC<Ep05RagPart2Props> = ({ timings }) => {
  const { durationInFrames } = useVideoConfig();

  const f = (id: string, fallback: number) => timings.cues[id]?.startFrame ?? fallback;

  const s1Start = f('s1_intro', 0);
  const s1Basic = f('s1_basic', 199);
  const s1Comp = f('s1_comp', 378);
  const s1Followups = f('s1_followups', 454);
  const s1Reveal = f('s1_reveal', 583);

  const s2Start = f('s2_acronym', 662);
  const s3Start = f('s3_docs', 917);
  const s3ChatStart = f('s3_chatbot', 1066);
  const s4Start = f('s4_chunking', 1186);
  const s5Start = f('s5_embed', 1308);
  const s5SpaceStart = f('s5_space', 1502);
  const s5DbStart = f('s5_vectordb', 1627);
  const s6Start = f('s6_ask', 1832);
  const s6EmbedStart = f('s6_q_embed', 1967);
  const s6SearchStart = f('s6_search', 2066);
  const s7Start = f('s7_retrieve', 2205);
  const s7AugStart = f('s7_augment', 2405);
  const s7GenStart = f('s7_generate', 2546);
  const s8Start = f('s8_outro', 2668);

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

  const tickFrames = [30, 55, 80, 105, 130, 155, 180, s1Followups + 10, s1Followups + 26];
  const clickFrames = [
    s1Basic + 65,
    s1Comp + 8,
    s2Start + 15,
    s3ChatStart + 15,
    s4Start + 40,
    s5DbStart + 50,
    s6SearchStart + 35,
    s7Start + 28,
    s7GenStart + 15,
    s8Start + 15,
  ];
  const whooshFrames = [s1Followups, s2Start, s3Start, s4Start, s5Start, s5SpaceStart, s6Start, s7Start, s8Start];
  const bassPulseFrames = [s1Basic + 65, s1Comp + 32, s2Start, s5DbStart + 52, s6SearchStart + 42, s8Start + 34];

  return (
    <AbsoluteFill style={{ backgroundColor: C.bg, color: C.white, fontFamily: FONT_SANS, overflow: 'hidden' }}>
      <AudioTrack audioFile={timings.audioFile} />

      <Audio
        loop
        src={staticFile('audio/bg-ambient.wav')}
        volume={(frame) =>
          frame > durationInFrames - 25
            ? interpolate(frame, [durationInFrames - 25, durationInFrames], [0.065, 0], CLAMP)
            : 0.065
        }
      />

      <SfxAt frames={tickFrames} src="audio/digital-tick.wav" volume={0.18} duration={6} />
      <SfxAt frames={clickFrames} src="audio/ui-click.wav" volume={0.22} duration={6} />
      <SfxAt frames={whooshFrames} src="audio/whoosh.wav" volume={0.22} duration={12} />
      <SfxAt frames={bassPulseFrames} src="audio/bass-pulse.wav" volume={0.28} duration={16} />

      <PerspectiveGridBg />
      <PersistentHeader segments={segments} />

      <Sequence from={s1Start} durationInFrames={s2Start - s1Start}>
        <Scene1InterviewHook
          basicStart={s1Basic - s1Start}
          compStart={s1Comp - s1Start}
          followupsStart={s1Followups - s1Start}
          revealStart={s1Reveal - s1Start}
        />
      </Sequence>

      <Sequence from={s2Start} durationInFrames={s3Start - s2Start}>
        <Scene2Definition />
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
        <Scene8ScorecardOutro />
      </Sequence>
    </AbsoluteFill>
  );
};
