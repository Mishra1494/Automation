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
import type { TimingsManifest, WordTiming } from '../../lib/types';
import { AudioTrack } from '../components/AudioTrack';

export interface Ep08OverfittingMlProps {
  timings: TimingsManifest;
}

const CLAMP = {
  extrapolateLeft: 'clamp' as const,
  extrapolateRight: 'clamp' as const,
};

const EASE_OUT = Easing.out(Easing.cubic);

const FONT_SANS =
  'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
const FONT_MONO =
  '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';

const C = {
  bg: '#060A12',
  card: 'rgba(11, 18, 32, 0.94)',
  inner: 'rgba(7, 11, 20, 0.95)',
  white: '#FFFFFF',
  muted: 'rgba(226, 232, 240, 0.72)',
  dim: 'rgba(226, 232, 240, 0.42)',
  blue: '#38BDF8',
  lime: '#A3E635',
  amber: '#F59E0B',
  emerald: '#10B981',
  red: '#EF4444',
  border: 'rgba(255, 255, 255, 0.11)',
} as const;

// Shared 12-dot U-shaped training points inside 840x430 SVG plot coords
const TRAIN_POINTS: Array<{ x: number; y: number }> = [
  { x: 64, y: 158 },
  { x: 128, y: 238 },
  { x: 196, y: 222 },
  { x: 266, y: 318 },
  { x: 334, y: 262 },
  { x: 404, y: 330 },
  { x: 472, y: 344 },
  { x: 540, y: 274 },
  { x: 608, y: 304 },
  { x: 676, y: 236 },
  { x: 744, y: 244 },
  { x: 804, y: 162 },
];

const UNSEEN_TEST_POINTS: Array<{ x: number; y: number }> = [
  { x: 162, y: 224 },
  { x: 368, y: 304 },
  { x: 574, y: 294 },
  { x: 710, y: 232 },
];

const SfxAt: React.FC<{
  frames: number[];
  src: string;
  volume: number;
  duration?: number;
}> = ({ frames, src, volume, duration = 12 }) => (
  <>
    {frames.map((at, idx) => (
      <Sequence key={`${src}-${idx}-${at}`} from={Math.max(0, at)} durationInFrames={duration}>
        <Audio src={staticFile(src)} volume={volume} />
      </Sequence>
    ))}
  </>
);

const ObsidianGridBackground: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.bg, pointerEvents: 'none' }}>
    <div
      style={{
        position: 'absolute',
        inset: 0,
        backgroundImage:
          'linear-gradient(rgba(56, 189, 248, 0.042) 1px, transparent 1px), linear-gradient(90deg, rgba(56, 189, 248, 0.042) 1px, transparent 1px)',
        backgroundSize: '48px 48px',
      }}
    />
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background:
          'radial-gradient(ellipse 75% 48% at 50% 42%, rgba(56, 189, 248, 0.11), rgba(16, 185, 129, 0.05) 48%, transparent 78%)',
      }}
    />
    {/* Subtle center watermark */}
    <div
      style={{
        position: 'absolute',
        top: '50%',
        left: 0,
        right: 0,
        transform: 'translateY(-50%)',
        textAlign: 'center',
        fontFamily: FONT_MONO,
        fontSize: 42,
        fontWeight: 800,
        letterSpacing: '0.28em',
        color: C.white,
        opacity: 0.05,
        textTransform: 'lowercase',
      }}
    >
      mlexplainer
    </div>
  </AbsoluteFill>
);

const PersistentChrome: React.FC<{ segmentStarts: number[] }> = ({ segmentStarts }) => {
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
        top: 62,
        left: 48,
        right: 48,
        zIndex: 50,
        display: 'flex',
        flexDirection: 'column',
        gap: 14,
        pointerEvents: 'none',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div
          style={{
            fontFamily: FONT_SANS,
            fontSize: 24,
            fontWeight: 900,
            letterSpacing: '0.14em',
          }}
        >
          <span style={{ color: C.white }}>ML</span>
          <span style={{ color: C.blue }}>EXPLAINER</span>
        </div>

        <div
          style={{
            padding: '6px 18px',
            borderRadius: 999,
            border: `1.5px solid ${C.lime}88`,
            backgroundColor: 'rgba(163, 230, 53, 0.12)',
            fontFamily: FONT_MONO,
            fontSize: 20,
            fontWeight: 800,
            letterSpacing: '0.1em',
            color: C.lime,
          }}
        >
          EP 08 / ML
        </div>
      </div>

      {/* Thin Electric-Blue Progress Bar */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: 4,
          borderRadius: 99,
          backgroundColor: 'rgba(255, 255, 255, 0.14)',
        }}
      >
        <div
          style={{
            width: `${progressPct}%`,
            height: '100%',
            borderRadius: 99,
            backgroundColor: C.blue,
            boxShadow: `0 0 12px ${C.blue}`,
          }}
        />
        {segmentStarts.map((sf, idx) => (
          <div
            key={`tick-${idx}`}
            style={{
              position: 'absolute',
              left: `${(sf / Math.max(1, durationInFrames)) * 100}%`,
              top: -2,
              width: 2,
              height: 8,
              backgroundColor: 'rgba(6, 10, 18, 0.9)',
            }}
          />
        ))}
      </div>
    </div>
  );
};

interface WordGroup {
  words: WordTiming[];
  startFrame: number;
  endFrame: number;
}

function buildKaraokeGroups(words: WordTiming[], maxWords = 6): WordGroup[] {
  const groups: WordGroup[] = [];
  let cur: WordTiming[] = [];
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    cur.push(w);
    const endsSentence = /[.?!:—"]$/.test(w.word);
    const nextGap = i + 1 < words.length ? words[i + 1].startFrame - w.endFrame : 99;
    if (cur.length >= maxWords || endsSentence || nextGap > 4) {
      groups.push({
        words: cur,
        startFrame: cur[0].startFrame,
        endFrame: cur[cur.length - 1].endFrame,
      });
      cur = [];
    }
  }
  if (cur.length > 0) {
    groups.push({
      words: cur,
      startFrame: cur[0].startFrame,
      endFrame: cur[cur.length - 1].endFrame,
    });
  }
  return groups;
}

const KEYWORD_COLORS: Record<string, string> = {
  '99%': C.emerald,
  '65%': C.red,
  training: C.emerald,
  test: C.red,
  overfitting: C.red,
  underfitting: C.amber,
  simple: C.amber,
  complex: C.red,
  'zig-zags': C.red,
  noise: C.red,
  balanced: C.emerald,
  generalize: C.emerald,
  unseen: C.emerald,
  poor: C.red,
  excellent: C.emerald,
  good: C.emerald,
  regularization: C.amber,
  mlexplainer: C.blue,
};

const KaraokeCaptionBar: React.FC<{ words?: WordTiming[] }> = ({ words = [] }) => {
  const frame = useCurrentFrame();
  const groups = useMemo(() => buildKaraokeGroups(words, 6), [words]);

  if (groups.length === 0) {
    return null;
  }

  let activeIdx = groups.findIndex((g) => frame >= g.startFrame && frame <= g.endFrame + 8);
  if (activeIdx === -1) {
    for (let i = groups.length - 1; i >= 0; i--) {
      if (frame >= groups[i].startFrame) {
        activeIdx = i;
        break;
      }
    }
  }
  if (activeIdx === -1) {
    activeIdx = 0;
  }

  const group = groups[activeIdx];
  const local = Math.max(0, frame - group.startFrame);
  const y = interpolate(local, [0, 8], [8, 0], { ...CLAMP, easing: EASE_OUT });

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 265,
        left: 44,
        right: 44,
        display: 'flex',
        justifyContent: 'center',
        zIndex: 48,
        pointerEvents: 'none',
        transform: `translateY(${y}px)`,
      }}
    >
      <div
        style={{
          maxWidth: 960,
          padding: '20px 34px',
          borderRadius: 20,
          backgroundColor: 'rgba(8, 13, 24, 0.90)',
          border: `1px solid ${C.blue}33`,
          boxShadow: '0 14px 40px rgba(0, 0, 0, 0.8)',
          fontFamily: FONT_SANS,
          fontSize: 38,
          fontWeight: 700,
          lineHeight: 1.32,
          textAlign: 'center',
        }}
      >
        {group.words.map((w, idx) => {
          const isCurrent = frame >= w.startFrame && frame <= w.endFrame + 2;
          const isPast = frame > w.endFrame + 2;
          const clean = w.word.toLowerCase().replace(/[^a-z0-9%-]/g, '');
          const keywordCol = KEYWORD_COLORS[clean];
          const color = isCurrent
            ? keywordCol ?? C.blue
            : isPast
              ? keywordCol ?? C.white
              : 'rgba(226, 232, 240, 0.5)';
          return (
            <span
              key={`${w.startFrame}-${idx}`}
              style={{
                color,
                textShadow: isCurrent ? `0 0 16px ${color}66` : 'none',
              }}
            >
              {w.word}
              {idx < group.words.length - 1 ? ' ' : ''}
            </span>
          );
        })}
      </div>
    </div>
  );
};

const PillBadge: React.FC<{ text: string; color?: string }> = ({
  text,
  color = C.blue,
}) => (
  <div
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 10,
      padding: '9px 22px',
      borderRadius: 999,
      border: `1.5px solid ${color}66`,
      backgroundColor: `${color}14`,
      fontFamily: FONT_MONO,
      fontSize: 20,
      fontWeight: 800,
      letterSpacing: '0.16em',
      color,
    }}
  >
    <span
      style={{
        width: 8,
        height: 8,
        borderRadius: '50%',
        backgroundColor: color,
        boxShadow: `0 0 8px ${color}`,
      }}
    />
    {text}
  </div>
);

/* -------------------------------------------------------------------------- */
/* SCENE 1: INTERVIEW TRAP (99% Train vs 65% Test)                            */
/* -------------------------------------------------------------------------- */
const Scene1InterviewTrap: React.FC<{
  candOffset: number;
  gapOffset: number;
  overfitOffset: number;
}> = ({ candOffset, gapOffset, overfitOffset }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const trainPct = Math.round(
    interpolate(frame, [16, 75], [0, 99], { ...CLAMP, easing: EASE_OUT })
  );
  const testPct = Math.round(
    interpolate(frame, [52, 132], [0, 65], { ...CLAMP, easing: EASE_OUT })
  );

  const showCand = frame >= candOffset && frame < overfitOffset;
  const showGap = frame >= gapOffset && frame < overfitOffset;
  const isOverfitReveal = frame >= overfitOffset;

  const overfitSpring = spring({
    frame: Math.max(0, frame - overfitOffset),
    fps,
    config: { damping: 12, stiffness: 190 },
  });
  const candSpring = spring({
    frame: Math.max(0, frame - candOffset),
    fps,
    config: { damping: 14, stiffness: 175 },
  });
  const gapSpring = spring({
    frame: Math.max(0, frame - gapOffset),
    fps,
    config: { damping: 14, stiffness: 175 },
  });

  return (
    <AbsoluteFill
      style={{
        padding: '140px 48px 415px 48px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 28,
      }}
    >
      <div style={{ alignSelf: 'flex-start' }}>
        <PillBadge text="THE INTERVIEW" color={C.amber} />
      </div>

      <div
        style={{
          fontFamily: FONT_SANS,
          fontSize: 54,
          fontWeight: 900,
          letterSpacing: '-0.025em',
          textAlign: 'center',
          color: C.white,
        }}
      >
        <span style={{ color: C.emerald }}>99%</span> Train vs{' '}
        <span style={{ color: C.red }}>65%</span> Test
      </div>

      {!isOverfitReveal ? (
        <>
          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: 22,
              fontWeight: 800,
              letterSpacing: '0.16em',
              color: C.amber,
            }}
          >
            INTERVIEWER&apos;S TRAP
          </div>

          {/* Side-by-side Accuracy Readouts */}
          <div
            style={{
              width: '100%',
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: 20,
            }}
          >
            <div
              style={{
                borderRadius: 22,
                backgroundColor: C.card,
                border: `2px solid ${C.emerald}99`,
                boxShadow: '0 0 36px rgba(16, 185, 129, 0.22)',
                padding: '32px 20px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 16,
              }}
            >
              <span
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 20,
                  fontWeight: 700,
                  letterSpacing: '0.08em',
                  color: C.white,
                }}
              >
                TRAINING ACCURACY
              </span>
              <span
                style={{
                  fontFamily: FONT_SANS,
                  fontSize: 94,
                  fontWeight: 900,
                  lineHeight: 1,
                  color: C.emerald,
                }}
              >
                {trainPct}%
              </span>
              <div
                style={{
                  width: '100%',
                  height: 10,
                  borderRadius: 99,
                  backgroundColor: 'rgba(255,255,255,0.08)',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    width: `${trainPct}%`,
                    height: '100%',
                    borderRadius: 99,
                    backgroundColor: C.emerald,
                  }}
                />
              </div>
            </div>

            <div
              style={{
                borderRadius: 22,
                backgroundColor: C.card,
                border: `2px solid ${C.red}99`,
                boxShadow: '0 0 36px rgba(239, 68, 68, 0.22)',
                padding: '32px 20px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 16,
              }}
            >
              <span
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 20,
                  fontWeight: 700,
                  letterSpacing: '0.08em',
                  color: C.white,
                }}
              >
                TEST ACCURACY
              </span>
              <span
                style={{
                  fontFamily: FONT_SANS,
                  fontSize: 94,
                  fontWeight: 900,
                  lineHeight: 1,
                  color: C.red,
                }}
              >
                {testPct}%
              </span>
              <div
                style={{
                  width: '100%',
                  height: 10,
                  borderRadius: 99,
                  backgroundColor: 'rgba(255,255,255,0.08)',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    width: `${testPct}%`,
                    height: '100%',
                    borderRadius: 99,
                    backgroundColor: C.red,
                  }}
                />
              </div>
            </div>
          </div>

          {/* Interviewer & Candidate Prompt Cards */}
          {showCand && (
            <div
              style={{
                width: '100%',
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 16,
                transform: `scale(${candSpring})`,
              }}
            >
              <div
                style={{
                  borderRadius: 16,
                  backgroundColor: C.card,
                  border: `1.5px solid ${C.blue}66`,
                  padding: '18px 18px',
                }}
              >
                <div style={{ fontFamily: FONT_MONO, fontSize: 17, fontWeight: 800, color: C.blue, marginBottom: 6 }}>
                  CANDIDATE
                </div>
                <div style={{ fontSize: 23, fontWeight: 700, color: C.white }}>
                  &ldquo;Almost perfect on training data!&rdquo;
                </div>
              </div>

              <div
                style={{
                  borderRadius: 16,
                  backgroundColor: C.card,
                  border: `1.5px solid ${showGap ? C.red : 'rgba(255,255,255,0.12)'}`,
                  padding: '18px 18px',
                  opacity: showGap ? 1 : 0.45,
                  transform: showGap ? `scale(${gapSpring})` : 'scale(1)',
                }}
              >
                <div style={{ fontFamily: FONT_MONO, fontSize: 17, fontWeight: 800, color: C.amber, marginBottom: 6 }}>
                  INTERVIEWER
                </div>
                <div style={{ fontSize: 23, fontWeight: 700, color: showGap ? C.red : C.muted }}>
                  {showGap ? '"Exactly — THAT is the problem."' : '"Wait for it..."'}
                </div>
              </div>
            </div>
          )}

          {showGap && (
            <div
              style={{
                width: '100%',
                borderRadius: 18,
                backgroundColor: 'rgba(239, 68, 68, 0.09)',
                border: `1.5px solid ${C.red}88`,
                padding: '18px 24px',
                textAlign: 'center',
                transform: `scale(${gapSpring})`,
              }}
            >
              <div style={{ fontFamily: FONT_MONO, fontSize: 21, fontWeight: 800, color: C.red }}>
                GENERALIZATION GAP
              </div>
              <div style={{ fontSize: 23, fontWeight: 700, color: C.white, marginTop: 4 }}>
                High training accuracy ≠ great test performance
              </div>
            </div>
          )}
        </>
      ) : (
        /* Reveal OVERFITTING Alert Badge + Mini Jagged Curve (ref_18) */
        <div
          style={{
            width: '100%',
            borderRadius: 26,
            backgroundColor: C.card,
            border: `2px solid ${C.red}`,
            boxShadow: '0 0 48px rgba(239, 68, 68, 0.28)',
            padding: '46px 36px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 24,
            textAlign: 'center',
            transform: `scale(${overfitSpring})`,
          }}
        >
          <div
            style={{
              padding: '10px 28px',
              borderRadius: 999,
              backgroundColor: 'rgba(239, 68, 68, 0.18)',
              border: `2px solid ${C.red}`,
              fontFamily: FONT_MONO,
              fontSize: 22,
              fontWeight: 900,
              letterSpacing: '0.16em',
              color: C.red,
            }}
          >
            ALERT • DIAGNOSIS
          </div>

          <div
            style={{
              fontFamily: FONT_SANS,
              fontSize: 68,
              fontWeight: 900,
              letterSpacing: '0.03em',
              color: C.red,
            }}
          >
            OVERFITTING!
          </div>

          <div
            style={{
              fontSize: 29,
              fontWeight: 700,
              color: C.white,
              lineHeight: 1.35,
              maxWidth: 740,
            }}
          >
            The model learns training details that don&apos;t generalize.
          </div>

          <div
            style={{
              width: 300,
              borderRadius: 18,
              backgroundColor: C.inner,
              border: `1.5px solid ${C.red}88`,
              padding: '18px 20px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 10,
            }}
          >
            <svg width={240} height={95} viewBox="0 0 240 95">
              <polyline
                points="20,66 48,48 72,54 102,22 132,42 162,16 190,48 220,66"
                fill="none"
                stroke={C.red}
                strokeWidth={4}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {[
                [20, 66],
                [48, 48],
                [72, 54],
                [102, 22],
                [132, 42],
                [162, 16],
                [190, 48],
                [220, 66],
              ].map(([cx, cy], idx) => (
                <circle key={idx} cx={cx} cy={cy} r={4.5} fill={C.blue} />
              ))}
            </svg>
            <span
              style={{
                fontFamily: FONT_MONO,
                fontSize: 19,
                fontWeight: 800,
                color: C.red,
                letterSpacing: '0.12em',
              }}
            >
              TOO COMPLEX
            </span>
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* SHARED SCATTER PLOT STAGE FOR SCENES 2, 3, AND 4                           */
/* -------------------------------------------------------------------------- */
const ScatterPlotStage: React.FC<{
  mode: 'underfit' | 'overfit' | 'balanced';
  pillText: string;
  pillColor: string;
  headline: string;
  subLabel: string;
  footerLabel: string;
  footerColor: string;
}> = ({
  mode,
  pillText,
  pillColor,
  headline,
  subLabel,
  footerLabel,
  footerColor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const drawProgress = interpolate(frame, [18, 95], [0, 1], {
    ...CLAMP,
    easing: EASE_OUT,
  });

  const zigzagPath = TRAIN_POINTS.map(
    (p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x} ${p.y}`
  ).join(' ');
  const smoothCurvePath = 'M 64 176 Q 434 452 804 176';
  const flatLinePath = 'M 64 252 L 804 252';

  const curvePath =
    mode === 'underfit'
      ? flatLinePath
      : mode === 'overfit'
        ? zigzagPath
        : smoothCurvePath;
  const curveColor =
    mode === 'underfit' ? C.amber : mode === 'overfit' ? C.red : C.emerald;
  const totalLen = mode === 'overfit' ? 1450 : 960;

  return (
    <AbsoluteFill
      style={{
        padding: '140px 46px 415px 46px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 24,
      }}
    >
      <div style={{ alignSelf: 'flex-start' }}>
        <PillBadge text={pillText} color={pillColor} />
      </div>

      <div style={{ textAlign: 'center' }}>
        <div
          style={{
            fontFamily: FONT_SANS,
            fontSize: 52,
            fontWeight: 900,
            color: C.white,
            letterSpacing: '-0.02em',
          }}
        >
          {headline}
        </div>
        <div
          style={{
            fontFamily: FONT_MONO,
            fontSize: 25,
            fontWeight: 800,
            letterSpacing: '0.14em',
            color: pillColor,
            marginTop: 8,
          }}
        >
          {subLabel}
        </div>
      </div>

      {/* Scatter Plot Card */}
      <div
        style={{
          width: '100%',
          borderRadius: 24,
          backgroundColor: C.card,
          border: `1.5px solid ${C.border}`,
          padding: '28px 26px',
          boxShadow: '0 24px 64px rgba(0, 0, 0, 0.58)',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 8,
            padding: '0 8px',
          }}
        >
          <span style={{ fontFamily: FONT_MONO, fontSize: 18, color: C.muted, letterSpacing: '0.14em' }}>
            TARGET
          </span>
          {mode === 'balanced' && (
            <div style={{ display: 'flex', gap: 18, fontFamily: FONT_MONO, fontSize: 17 }}>
              <span style={{ color: C.blue }}>● TRAIN</span>
              <span style={{ color: C.amber }}>● UNSEEN TEST</span>
            </div>
          )}
        </div>

        <svg width="100%" viewBox="0 0 868 430" style={{ display: 'block' }}>
          {/* Grid lines */}
          {[86, 172, 258, 344].map((y) => (
            <line
              key={`hy-${y}`}
              x1={24}
              y1={y}
              x2={844}
              y2={y}
              stroke="rgba(255,255,255,0.06)"
              strokeWidth={1.5}
            />
          ))}
          {[174, 348, 522, 696].map((x) => (
            <line
              key={`vx-${x}`}
              x1={x}
              y1={20}
              x2={x}
              y2={406}
              stroke="rgba(255,255,255,0.06)"
              strokeWidth={1.5}
            />
          ))}

          {/* Animated Fitted Line / Curve */}
          <path
            d={curvePath}
            fill="none"
            stroke={curveColor}
            strokeWidth={6}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={totalLen}
            strokeDashoffset={totalLen * (1 - drawProgress)}
            style={{ filter: `drop-shadow(0 0 10px ${curveColor}88)` }}
          />

          {/* Training Dots */}
          {TRAIN_POINTS.map((p, idx) => {
            const s =
              mode === 'underfit'
                ? spring({
                    frame: Math.max(0, frame - idx * 2),
                    fps,
                    config: { damping: 14, stiffness: 190 },
                  })
                : 1;
            return (
              <circle
                key={`tr-${idx}`}
                cx={p.x}
                cy={p.y}
                r={10 * s}
                fill={C.blue}
                stroke={C.white}
                strokeWidth={2.5}
              />
            );
          })}

          {/* Unseen Test Dots for Balanced Scene */}
          {mode === 'balanced' &&
            UNSEEN_TEST_POINTS.map((p, idx) => {
              const s = spring({
                frame: Math.max(0, frame - 65 - idx * 7),
                fps,
                config: { damping: 13, stiffness: 185 },
              });
              return (
                <circle
                  key={`te-${idx}`}
                  cx={p.x}
                  cy={p.y}
                  r={11.5 * s}
                  fill={C.amber}
                  stroke={C.white}
                  strokeWidth={2.5}
                />
              );
            })}
        </svg>

        <div
          style={{
            marginTop: 8,
            padding: '0 8px',
            fontFamily: FONT_MONO,
            fontSize: 18,
            letterSpacing: '0.14em',
            color: C.muted,
          }}
        >
          FEATURE VALUE →
        </div>
      </div>

      <div
        style={{
          fontFamily: FONT_MONO,
          fontSize: 23,
          fontWeight: 800,
          letterSpacing: '0.14em',
          color: footerColor,
          textAlign: 'center',
        }}
      >
        {footerLabel}
      </div>
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 5: TRAIN VS TEST COMPARISON + KEY TAKEAWAY                           */
/* -------------------------------------------------------------------------- */
const Scene5Comparison: React.FC<{
  overOffset: number;
  balOffset: number;
  goalOffset: number;
}> = ({ overOffset, balOffset, goalOffset }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const activeRow =
    frame >= goalOffset
      ? 'goal'
      : frame >= balOffset
        ? 'bal'
        : frame >= overOffset
          ? 'over'
          : 'under';

  const rows = [
    {
      key: 'under',
      label: 'UNDERFITTING',
      train: 'Poor',
      test: 'Poor',
      trainColor: C.red,
      testColor: C.red,
      accent: C.amber,
      enter: 0,
    },
    {
      key: 'over',
      label: 'OVERFITTING',
      train: 'Excellent',
      test: 'Poor',
      trainColor: C.amber,
      testColor: C.red,
      accent: C.red,
      enter: overOffset,
    },
    {
      key: 'bal',
      label: 'BALANCED',
      train: 'Good',
      test: 'Good',
      trainColor: C.emerald,
      testColor: C.emerald,
      accent: C.emerald,
      enter: balOffset,
    },
  ];

  const goalSpring = spring({
    frame: Math.max(0, frame - goalOffset),
    fps,
    config: { damping: 14, stiffness: 180 },
  });

  return (
    <AbsoluteFill
      style={{
        padding: '140px 46px 415px 46px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 24,
      }}
    >
      <div style={{ alignSelf: 'flex-start' }}>
        <PillBadge text="TRAIN VS TEST" color={C.blue} />
      </div>

      <div
        style={{
          fontFamily: FONT_SANS,
          fontSize: 46,
          fontWeight: 900,
          color: C.white,
          textAlign: 'center',
        }}
      >
        Three Model Behaviors
      </div>

      {/* Mini Behavior Thumbnails matching ref_54 */}
      <div
        style={{
          width: '100%',
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: 14,
        }}
      >
        {[
          {
            title: 'UNDERFIT',
            color: C.amber,
            path: 'M 14 48 L 126 48',
          },
          {
            title: 'OVERFIT',
            color: C.red,
            path: 'M 14 48 L 34 32 L 54 44 L 74 16 L 94 38 L 114 24 L 126 48',
          },
          {
            title: 'BALANCED',
            color: C.emerald,
            path: 'M 14 52 Q 70 12 126 52',
          },
        ].map((thumb) => (
          <div
            key={thumb.title}
            style={{
              borderRadius: 16,
              backgroundColor: C.card,
              border: `1.5px solid ${thumb.color}88`,
              padding: '14px 10px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <svg width={140} height={64} viewBox="0 0 140 64">
              <path
                d={thumb.path}
                fill="none"
                stroke={thumb.color}
                strokeWidth={3.5}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {[24, 50, 72, 96, 118].map((x, idx) => (
                <circle
                  key={idx}
                  cx={x}
                  cy={[42, 28, 22, 30, 42][idx]}
                  r={3.5}
                  fill={C.blue}
                />
              ))}
            </svg>
            <span
              style={{
                fontFamily: FONT_MONO,
                fontSize: 17,
                fontWeight: 800,
                color: thumb.color,
              }}
            >
              {thumb.title}
            </span>
          </div>
        ))}
      </div>

      {/* Stacked 3-Row Comparison Table Card */}
      <div
        style={{
          width: '100%',
          borderRadius: 22,
          backgroundColor: C.card,
          border: `1px solid ${C.border}`,
          padding: '20px 22px',
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
        }}
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1.35fr 1fr 1fr',
            padding: '0 14px 6px 14px',
            borderBottom: '1px solid rgba(255,255,255,0.08)',
            fontFamily: FONT_MONO,
            fontSize: 17,
            color: C.dim,
          }}
        >
          <span>MODEL</span>
          <span style={{ textAlign: 'center' }}>TRAIN</span>
          <span style={{ textAlign: 'center' }}>TEST</span>
        </div>

        {rows.map((r) => {
          const isLit = activeRow === r.key || activeRow === 'goal';
          const isFocused = activeRow === r.key;
          const s = spring({
            frame: Math.max(0, frame - r.enter),
            fps,
            config: { damping: 14, stiffness: 185 },
          });
          return (
            <div
              key={r.key}
              style={{
                display: 'grid',
                gridTemplateColumns: '1.35fr 1fr 1fr',
                alignItems: 'center',
                padding: '16px 16px',
                borderRadius: 14,
                backgroundColor: isFocused ? `${r.accent}18` : 'rgba(255,255,255,0.03)',
                border: `1.5px solid ${isFocused ? r.accent : 'rgba(255,255,255,0.07)'}`,
                opacity: frame >= r.enter ? (isLit ? 1 : 0.45) : 0.3,
                transform: `scale(${0.95 + 0.05 * s})`,
              }}
            >
              <span
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 22,
                  fontWeight: 900,
                  color: r.accent,
                }}
              >
                {r.label}
              </span>
              <span
                style={{
                  textAlign: 'center',
                  fontFamily: FONT_SANS,
                  fontSize: 26,
                  fontWeight: 800,
                  color: r.trainColor,
                }}
              >
                {r.train}
              </span>
              <span
                style={{
                  textAlign: 'center',
                  fontFamily: FONT_SANS,
                  fontSize: 26,
                  fontWeight: 800,
                  color: r.testColor,
                }}
              >
                {r.test}
              </span>
            </div>
          );
        })}
      </div>

      {/* Key Takeaway Bar */}
      <div
        style={{
          width: '100%',
          borderRadius: 18,
          backgroundColor: activeRow === 'goal' ? 'rgba(16,185,129,0.16)' : C.card,
          border: `2px solid ${activeRow === 'goal' ? C.emerald : C.border}`,
          boxShadow: activeRow === 'goal' ? '0 0 32px rgba(16,185,129,0.28)' : 'none',
          padding: '20px 24px',
          textAlign: 'center',
          fontFamily: FONT_SANS,
          fontSize: 32,
          fontWeight: 900,
          color: C.white,
          transform: activeRow === 'goal' ? `scale(${0.94 + 0.06 * goalSpring})` : 'scale(1)',
        }}
      >
        Goal = <span style={{ color: C.emerald }}>GENERALIZE</span>, not memorize.
      </div>
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 6: FINAL INTERVIEW CHALLENGE & CTA                                   */
/* -------------------------------------------------------------------------- */
const Scene6ChallengeCta: React.FC<{ ctaOffset: number }> = ({ ctaOffset }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const options = [
    { num: '1.', label: 'Reduce Complexity', color: C.blue, enter: 40 },
    { num: '2.', label: 'Use Regularization', color: C.amber, enter: 78 },
    { num: '3.', label: 'Add More Data', color: C.emerald, enter: 118 },
  ];

  const ctaPulse = 1 + 0.025 * Math.sin(frame * 0.22);

  return (
    <AbsoluteFill
      style={{
        padding: '140px 48px 415px 48px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 28,
      }}
    >
      <div style={{ alignSelf: 'flex-start' }}>
        <PillBadge text="INTERVIEW CHALLENGE" color={C.amber} />
      </div>

      <div style={{ textAlign: 'center' }}>
        <div
          style={{
            fontFamily: FONT_SANS,
            fontSize: 52,
            fontWeight: 900,
            color: C.white,
            lineHeight: 1.12,
          }}
        >
          How do you fix{' '}
          <span style={{ color: C.red }}>Overfitting</span>?
        </div>
        <div
          style={{
            fontFamily: FONT_MONO,
            fontSize: 21,
            letterSpacing: '0.16em',
            color: C.amber,
            marginTop: 12,
          }}
        >
          YOUR MODEL IS OVERFITTING — PICK ONE
        </div>
      </div>

      {/* 3 Bouncing Option Pills */}
      <div
        style={{
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          gap: 18,
        }}
      >
        {options.map((opt) => {
          const s = spring({
            frame: Math.max(0, frame - opt.enter),
            fps,
            config: { damping: 12, stiffness: 190 },
          });
          const active = frame >= opt.enter;
          return (
            <div
              key={opt.num}
              style={{
                width: '100%',
                borderRadius: 20,
                backgroundColor: active ? `${opt.color}14` : C.card,
                border: `2px solid ${active ? opt.color : C.border}`,
                boxShadow: active ? `0 0 28px ${opt.color}28` : 'none',
                padding: '24px 30px',
                display: 'flex',
                alignItems: 'center',
                gap: 20,
                opacity: active ? 1 : 0.35,
                transform: `scale(${active ? s : 0.96})`,
              }}
            >
              <span
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 32,
                  fontWeight: 900,
                  color: opt.color,
                }}
              >
                {opt.num}
              </span>
              <span
                style={{
                  fontFamily: FONT_SANS,
                  fontSize: 36,
                  fontWeight: 800,
                  color: C.white,
                }}
              >
                {opt.label}
              </span>
            </div>
          );
        })}
      </div>

      {/* Bottom CTA Pill */}
      <div
        style={{
          width: '100%',
          borderRadius: 999,
          background:
            frame >= ctaOffset
              ? `linear-gradient(90deg, ${C.blue}, ${C.emerald})`
              : 'rgba(15, 23, 42, 0.92)',
          border: `1.5px solid ${frame >= ctaOffset ? C.emerald : C.amber}`,
          boxShadow:
            frame >= ctaOffset ? '0 0 34px rgba(16, 185, 129, 0.42)' : 'none',
          padding: '18px 26px',
          textAlign: 'center',
          fontFamily: FONT_MONO,
          fontSize: 22,
          fontWeight: 900,
          letterSpacing: '0.07em',
          color: frame >= ctaOffset ? '#041214' : C.amber,
          transform: frame >= ctaOffset ? `scale(${ctaPulse})` : 'scale(1)',
        }}
      >
        COMMENT WHICH FIRST &amp; WHY ↓ • FOLLOW @MLEXPLAINER
      </div>
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* MAIN COMPOSITION                                                           */
/* -------------------------------------------------------------------------- */
export const Ep08OverfittingMlVideo: React.FC<Ep08OverfittingMlProps> = ({ timings }) => {
  const { durationInFrames } = useVideoConfig();

  const f = (id: string, fallback: number) => timings.cues[id]?.startFrame ?? fallback;

  const s1Start = f('s1_ask', 0);
  const s1Cand = f('s1_cand', 265);
  const s1Gap = f('s1_gap', 386);
  const s1Overfit = f('s1_overfit', 490);

  const s2Start = f('s2_under_a', 548);
  const s3Start = f('s3_over', 871);
  const s4Start = f('s4_bal', 1103);

  const s5Start = f('s5_under', 1354);
  const s5Over = f('s5_over', 1444);
  const s5Bal = f('s5_bal', 1577);
  const s5Goal = f('s5_goal', 1687);

  const s6Start = f('s6_ask', 1890);
  const s6Cta = f('s6_cta', 2151);

  const segments = [s1Start, s2Start, s3Start, s4Start, s5Start, s6Start];

  const clickFrames = [
    s1Cand,
    s1Gap,
    s1Overfit,
    s5Over,
    s5Bal,
    s5Goal,
    s6Start + 40,
    s6Start + 78,
    s6Start + 118,
    s6Cta,
  ];
  const whooshFrames = [s2Start, s3Start, s4Start, s5Start, s6Start];
  const bassFrames = [s1Overfit, s3Start + 15, s4Start + 15, s5Goal, s6Cta];

  return (
    <AbsoluteFill
      style={{
        backgroundColor: C.bg,
        fontFamily: FONT_SANS,
        color: C.white,
        overflow: 'hidden',
      }}
    >
      <AudioTrack audioFile={timings.audioFile} />

      {/* Low-volume (-25dB ~= 0.056) dark ambient tech beat */}
      <Audio
        loop
        src={staticFile('audio/bg-ambient.wav')}
        volume={(fNum) =>
          fNum > durationInFrames - 24
            ? interpolate(fNum, [durationInFrames - 24, durationInFrames], [0.056, 0], CLAMP)
            : 0.056
        }
      />

      <SfxAt frames={clickFrames} src="audio/ui-click.wav" volume={0.22} duration={6} />
      <SfxAt frames={whooshFrames} src="audio/whoosh.wav" volume={0.24} duration={12} />
      <SfxAt frames={bassFrames} src="audio/bass-pulse.wav" volume={0.26} duration={16} />

      <ObsidianGridBackground />
      <PersistentChrome segmentStarts={segments} />

      <Sequence from={s1Start} durationInFrames={s2Start - s1Start}>
        <Scene1InterviewTrap
          candOffset={s1Cand - s1Start}
          gapOffset={s1Gap - s1Start}
          overfitOffset={s1Overfit - s1Start}
        />
      </Sequence>

      <Sequence from={s2Start} durationInFrames={s3Start - s2Start}>
        <ScatterPlotStage
          mode="underfit"
          pillText="UNDERFITTING"
          pillColor={C.amber}
          headline="Model is too simple"
          subLabel="UNDERFIT • RIGID LINE"
          footerLabel="MISSES THE UNDERLYING PATTERN"
          footerColor={C.amber}
        />
      </Sequence>

      <Sequence from={s3Start} durationInFrames={s4Start - s3Start}>
        <ScatterPlotStage
          mode="overfit"
          pillText="OVERFITTING"
          pillColor={C.red}
          headline="Memorizing the noise"
          subLabel="MODEL TOO COMPLEX"
          footerLabel="FOLLOWS TRAINING NOISE"
          footerColor={C.red}
        />
      </Sequence>

      <Sequence from={s4Start} durationInFrames={s5Start - s4Start}>
        <ScatterPlotStage
          mode="balanced"
          pillText="BALANCED FIT"
          pillColor={C.emerald}
          headline="Just right"
          subLabel="BALANCED MODEL"
          footerLabel="SMOOTH TREND • UNSEEN TEST POINTS"
          footerColor={C.emerald}
        />
      </Sequence>

      <Sequence from={s5Start} durationInFrames={s6Start - s5Start}>
        <Scene5Comparison
          overOffset={s5Over - s5Start}
          balOffset={s5Bal - s5Start}
          goalOffset={s5Goal - s5Start}
        />
      </Sequence>

      <Sequence from={s6Start} durationInFrames={durationInFrames - s6Start}>
        <Scene6ChallengeCta ctaOffset={s6Cta - s6Start} />
      </Sequence>

      <KaraokeCaptionBar words={timings.words} />
    </AbsoluteFill>
  );
};
