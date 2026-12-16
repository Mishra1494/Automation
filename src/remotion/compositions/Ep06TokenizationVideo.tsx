import React from 'react';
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

export interface Ep06TokenizationProps {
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
  bg: '#06080E',
  hookBg: '#050507',
  card: 'rgba(13, 18, 28, 0.92)',
  innerCard: 'rgba(9, 13, 21, 0.94)',
  white: '#FFFFFF',
  muted: 'rgba(226, 232, 240, 0.72)',
  dim: 'rgba(226, 232, 240, 0.42)',
  blue: '#3DA9FF',
  purple: '#A78BFA',
  amber: '#F59E0B',
  emerald: '#10B981',
  red: '#EF4444',
  border: 'rgba(255, 255, 255, 0.11)',
} as const;

type TextPart = {
  text: string;
  color?: string;
  bold?: boolean;
};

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

const GridBackground: React.FC<{ isHook?: boolean }> = ({ isHook = false }) => {
  return (
    <AbsoluteFill
      style={{
        backgroundColor: isHook ? C.hookBg : C.bg,
        pointerEvents: 'none',
      }}
    >
      {!isHook && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage:
              'linear-gradient(rgba(61, 169, 255, 0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(61, 169, 255, 0.045) 1px, transparent 1px)',
            backgroundSize: '46px 46px',
          }}
        />
      )}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: isHook
            ? 'radial-gradient(ellipse 65% 45% at 54% 48%, rgba(245, 158, 11, 0.10), transparent 72%)'
            : 'radial-gradient(ellipse 75% 48% at 50% 42%, rgba(61, 169, 255, 0.11), transparent 74%)',
        }}
      />
    </AbsoluteFill>
  );
};

const PersistentChrome: React.FC<{ showBar?: boolean }> = ({ showBar = true }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const progressPct = interpolate(
    frame,
    [0, Math.max(1, durationInFrames - 1)],
    [0, 100],
    CLAMP
  );
  const dotPulse = 0.65 + 0.35 * Math.sin(frame * 0.22);

  return (
    <>
      <div
        style={{
          position: 'absolute',
          top: 66,
          left: 52,
          right: 52,
          zIndex: 50,
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
          pointerEvents: 'none',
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
              fontSize: 23,
              fontWeight: 800,
              letterSpacing: '0.16em',
              color: C.white,
            }}
          >
            ML EXPLAINER
          </span>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
            }}
          >
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                backgroundColor: C.blue,
                opacity: dotPulse,
                boxShadow: `0 0 10px ${C.blue}`,
              }}
            />
            <span
              style={{
                fontFamily: FONT_MONO,
                fontSize: 20,
                fontWeight: 600,
                letterSpacing: '0.09em',
                color: C.muted,
              }}
            >
              EP 06 / TOKENIZATION
            </span>
          </div>
        </div>

        {showBar && (
          <div
            style={{
              width: '100%',
              height: 3,
              borderRadius: 99,
              backgroundColor: 'rgba(255, 255, 255, 0.14)',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${progressPct}%`,
                height: '100%',
                background: `linear-gradient(90deg, ${C.blue}, ${C.purple}, ${C.emerald})`,
                boxShadow: `0 0 12px ${C.blue}`,
              }}
            />
          </div>
        )}
      </div>

      {/* Bottom watermark + tiny 4-point corner star */}
      <div
        style={{
          position: 'absolute',
          bottom: 108,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
          zIndex: 50,
          pointerEvents: 'none',
        }}
      >
        <span
          style={{
            fontFamily: FONT_MONO,
            fontSize: 22,
            letterSpacing: '0.06em',
            color: C.dim,
          }}
        >
          @mlexplainer
        </span>
      </div>

      <svg
        width={22}
        height={22}
        viewBox="0 0 24 24"
        style={{
          position: 'absolute',
          right: 46,
          bottom: 50,
          zIndex: 50,
          opacity: 0.45,
          pointerEvents: 'none',
        }}
      >
        <path
          d="M12 1 L14.6 9.4 L23 12 L14.6 14.6 L12 23 L9.4 14.6 L1 12 L9.4 9.4 Z"
          fill={C.muted}
        />
      </svg>
    </>
  );
};

const PillTag: React.FC<{ text: string; color?: string }> = ({
  text,
  color = C.blue,
}) => (
  <div
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 10,
      padding: '10px 26px',
      borderRadius: 999,
      border: `1.5px solid ${color}55`,
      backgroundColor: `${color}12`,
      fontFamily: FONT_MONO,
      fontSize: 21,
      fontWeight: 700,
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

const SceneHeadline: React.FC<{ parts: TextPart[]; enterFrame?: number }> = ({
  parts,
  enterFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const local = Math.max(0, frame - enterFrame);
  const opacity = interpolate(local, [0, 8], [0, 1], CLAMP);
  const y = interpolate(local, [0, 10], [10, 0], { ...CLAMP, easing: EASE_OUT });

  return (
    <div
      style={{
        fontFamily: FONT_SANS,
        fontSize: 48,
        fontWeight: 800,
        letterSpacing: '-0.025em',
        lineHeight: 1.18,
        textAlign: 'center',
        padding: '0 40px',
        color: C.white,
        opacity,
        transform: `translateY(${y}px)`,
      }}
    >
      {parts.map((p, i) => (
        <span key={i} style={{ color: p.color ?? C.white }}>
          {p.text}
        </span>
      ))}
    </div>
  );
};

const BottomCaption: React.FC<{
  parts: TextPart[];
  enterFrame?: number;
}> = ({ parts, enterFrame = 0 }) => {
  const frame = useCurrentFrame();
  const local = Math.max(0, frame - enterFrame);
  const opacity = interpolate(local, [0, 7], [0, 1], CLAMP);
  const y = interpolate(local, [0, 9], [10, 0], { ...CLAMP, easing: EASE_OUT });

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 315,
        left: 48,
        right: 48,
        display: 'flex',
        justifyContent: 'center',
        zIndex: 45,
        pointerEvents: 'none',
        opacity,
        transform: `translateY(${y}px)`,
      }}
    >
      <div
        style={{
          maxWidth: 940,
          padding: '20px 36px',
          borderRadius: 20,
          backgroundColor: 'rgba(8, 11, 18, 0.90)',
          border: '1px solid rgba(255, 255, 255, 0.12)',
          boxShadow: '0 14px 40px rgba(0, 0, 0, 0.78)',
          fontFamily: FONT_SANS,
          fontSize: 38,
          fontWeight: 700,
          lineHeight: 1.32,
          textAlign: 'center',
          color: C.white,
        }}
      >
        {parts.map((p, i) => (
          <span key={i} style={{ color: p.color ?? C.white }}>
            {p.text}
          </span>
        ))}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 1: HOOK - GOOGLE 50 LAKH INTERVIEW QUESTION (OOP reference style)    */
/* -------------------------------------------------------------------------- */
const Scene1Hook: React.FC<{
  questionOffset: number;
  simpleOffset: number;
}> = ({ questionOffset, simpleOffset }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const showQuestionBeat = frame >= questionOffset;

  // Beat 1: ₹50 LAKH PACKAGE
  const numSpring = spring({
    frame: Math.max(0, frame - 6),
    fps,
    config: { damping: 14, stiffness: 170 },
  });
  const lakhOpacity = interpolate(frame, [16, 26], [0, 1], CLAMP);
  const lakhY = interpolate(frame, [16, 28], [26, 0], { ...CLAMP, easing: EASE_OUT });

  // Beat 2: THE QUESTION + 01..04 Cards
  const qLocal = Math.max(0, frame - questionOffset);
  const qOpacity = interpolate(qLocal, [0, 10], [0, 1], CLAMP);
  const qSlide = interpolate(qLocal, [0, 14], [24, 0], { ...CLAMP, easing: EASE_OUT });

  const stages = [
    { num: '01', label: 'Tokenization', icon: 'split' as const },
    { num: '02', label: 'Embedding', icon: 'embed' as const },
    { num: '03', label: 'Attention', icon: 'attn' as const },
    { num: '04', label: 'Generation', icon: 'gen' as const },
  ];

  return (
    <AbsoluteFill>
      {!showQuestionBeat ? (
        <AbsoluteFill
          style={{
            justifyContent: 'center',
            alignItems: 'center',
            paddingBottom: 220,
          }}
        >
          {/* Top orange diamond + GOOGLE — INTERVIEW QUESTION */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 16,
              marginBottom: 80,
              opacity: interpolate(frame, [0, 12], [0, 1], CLAMP),
            }}
          >
            <span style={{ color: C.amber, fontSize: 22 }}>◆</span>
            <span
              style={{
                fontFamily: FONT_MONO,
                fontSize: 25,
                fontWeight: 700,
                letterSpacing: '0.24em',
                color: C.white,
              }}
            >
              GOOGLE
            </span>
            <div style={{ width: 64, height: 1.5, backgroundColor: 'rgba(255,255,255,0.28)' }} />
            <span
              style={{
                fontFamily: FONT_MONO,
                fontSize: 24,
                fontWeight: 500,
                letterSpacing: '0.22em',
                color: C.muted,
              }}
            >
              INTERVIEW QUESTION
            </span>
          </div>

          {/* Massive ₹50 LAKH */}
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              justifyContent: 'center',
              transform: `scale(${numSpring})`,
            }}
          >
            <span
              style={{
                fontFamily: FONT_SANS,
                fontSize: 96,
                fontWeight: 800,
                color: C.amber,
                marginTop: 22,
                marginRight: 16,
              }}
            >
              ₹
            </span>
            <span
              style={{
                fontFamily: FONT_SANS,
                fontSize: 245,
                fontWeight: 900,
                lineHeight: 0.9,
                letterSpacing: '-0.04em',
                color: C.white,
              }}
            >
              50
            </span>
          </div>

          <div
            style={{
              fontFamily: FONT_SANS,
              fontSize: 146,
              fontWeight: 900,
              lineHeight: 1.0,
              letterSpacing: '0.02em',
              color: C.amber,
              marginTop: 8,
              opacity: lakhOpacity,
              transform: `translateY(${lakhY}px)`,
            }}
          >
            LAKH
          </div>

          {/* PACKAGE | JOB INTERVIEW */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 24,
              marginTop: 46,
              opacity: interpolate(frame, [24, 36], [0, 1], CLAMP),
            }}
          >
            <div style={{ width: 70, height: 1.5, backgroundColor: 'rgba(255,255,255,0.22)' }} />
            <span
              style={{
                fontFamily: FONT_MONO,
                fontSize: 26,
                fontWeight: 600,
                letterSpacing: '0.26em',
                color: C.muted,
              }}
            >
              PACKAGE | JOB INTERVIEW
            </span>
            <div style={{ width: 70, height: 1.5, backgroundColor: 'rgba(255,255,255,0.22)' }} />
          </div>
        </AbsoluteFill>
      ) : (
        <AbsoluteFill
          style={{
            padding: '155px 62px 465px 62px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            opacity: qOpacity,
            transform: `translateY(${qSlide}px)`,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 16,
              marginBottom: 16,
            }}
          >
            <div style={{ width: 34, height: 2, backgroundColor: C.amber }} />
            <span
              style={{
                fontFamily: FONT_MONO,
                fontSize: 22,
                fontWeight: 700,
                letterSpacing: '0.24em',
                color: C.amber,
              }}
            >
              THE QUESTION
            </span>
          </div>

          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: 21,
              letterSpacing: '0.24em',
              color: C.dim,
              marginBottom: 28,
            }}
          >
            ASKED AT GOOGLE
          </div>

          <div
            style={{
              fontFamily: FONT_SANS,
              fontSize: 64,
              fontWeight: 900,
              lineHeight: 1.08,
              letterSpacing: '-0.02em',
              textTransform: 'uppercase',
              marginBottom: 62,
            }}
          >
            <div style={{ color: C.white }}>WHAT IS</div>
            <div style={{ color: C.white }}>TOKENIZATION</div>
            <div style={{ color: C.amber, fontSize: 52, marginTop: 8 }}>
              AND HOW DOES AI ACTUALLY READ YOUR TEXT?
            </div>
          </div>

          {/* 4 Pipeline Pillar Cards matching OOP Reference */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 14,
              marginBottom: 26,
            }}
          >
            <span
              style={{
                fontFamily: FONT_MONO,
                fontSize: 22,
                fontWeight: 600,
                letterSpacing: '0.26em',
                color: C.muted,
              }}
            >
              HOW AI READS
            </span>
            <span
              style={{
                fontFamily: FONT_MONO,
                fontSize: 19,
                padding: '4px 12px',
                borderRadius: 6,
                border: `1.5px solid ${C.amber}77`,
                color: C.amber,
              }}
            >
              04
            </span>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(4, 1fr)',
              gap: 14,
            }}
          >
            {stages.map((st, idx) => {
              const cardDelay = idx * 8;
              const sVal = spring({
                frame: Math.max(0, qLocal - cardDelay),
                fps,
                config: { damping: 14, stiffness: 180 },
              });
              const isFocus = idx === 0;
              return (
                <div
                  key={st.num}
                  style={{
                    height: 230,
                    borderRadius: 18,
                    backgroundColor: isFocus
                      ? 'rgba(245, 158, 11, 0.09)'
                      : 'rgba(18, 20, 26, 0.90)',
                    border: isFocus
                      ? `1.5px solid ${C.amber}`
                      : '1px solid rgba(255,255,255,0.10)',
                    boxShadow: isFocus ? `0 0 28px rgba(245,158,11,0.22)` : 'none',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '18px 10px',
                    transform: `scale(${sVal})`,
                  }}
                >
                  <span
                    style={{
                      fontFamily: FONT_MONO,
                      fontSize: 19,
                      color: isFocus ? C.amber : C.dim,
                      fontWeight: 700,
                    }}
                  >
                    {st.num}
                  </span>

                  <div
                    style={{
                      width: 60,
                      height: 60,
                      borderRadius: 14,
                      border: `1.5px solid ${isFocus ? C.amber : 'rgba(255,255,255,0.22)'}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {st.icon === 'split' && (
                      <svg width={30} height={30} viewBox="0 0 24 24" fill="none">
                        <path
                          d="M6 4v16M18 4v16M12 4v4M12 12v8"
                          stroke={C.amber}
                          strokeWidth={2}
                          strokeLinecap="round"
                        />
                      </svg>
                    )}
                    {st.icon === 'embed' && (
                      <svg width={30} height={30} viewBox="0 0 24 24" fill="none">
                        <circle cx={6} cy={6} r={2.2} stroke={C.white} strokeWidth={1.8} />
                        <circle cx={18} cy={6} r={2.2} stroke={C.white} strokeWidth={1.8} />
                        <circle cx={12} cy={17} r={2.2} stroke={C.white} strokeWidth={1.8} />
                        <path
                          d="M8 7l3 8M16 7l-3 8M8 6h8"
                          stroke="rgba(255,255,255,0.55)"
                          strokeWidth={1.5}
                        />
                      </svg>
                    )}
                    {st.icon === 'attn' && (
                      <svg width={30} height={30} viewBox="0 0 24 24" fill="none">
                        <path
                          d="M4 16c4-8 12-8 16 0M4 8c4 8 12 8 16 0"
                          stroke={C.white}
                          strokeWidth={1.8}
                          strokeLinecap="round"
                        />
                      </svg>
                    )}
                    {st.icon === 'gen' && (
                      <svg width={30} height={30} viewBox="0 0 24 24" fill="none">
                        <path
                          d="M5 12h12M13 6l6 6-6 6"
                          stroke={C.white}
                          strokeWidth={1.9}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    )}
                  </div>

                  <div style={{ textAlign: 'center' }}>
                    <div
                      style={{
                        fontFamily: FONT_SANS,
                        fontSize: 20,
                        fontWeight: 700,
                        color: isFocus ? C.white : C.muted,
                        marginBottom: 8,
                      }}
                    >
                      {st.label}
                    </div>
                    <div
                      style={{
                        width: 28,
                        height: 3,
                        margin: '0 auto',
                        borderRadius: 9,
                        backgroundColor: isFocus ? C.amber : 'rgba(245, 158, 11, 0.45)',
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </AbsoluteFill>
      )}

      {frame < questionOffset ? (
        <BottomCaption
          parts={[
            { text: 'Google asked this for a ' },
            { text: '50 Lakh', color: C.amber },
            { text: ' package job' },
          ]}
        />
      ) : frame < simpleOffset ? (
        <BottomCaption
          enterFrame={questionOffset}
          parts={[
            { text: '"What is ' },
            { text: 'Tokenization', color: C.amber },
            { text: ', & how does AI read text?"' },
          ]}
        />
      ) : (
        <BottomCaption
          enterFrame={simpleOffset}
          parts={[
            { text: "Let's understand it in the " },
            { text: 'simplest way possible.', color: C.amber },
          ]}
        />
      )}
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 2: PROBLEM - RAW WORDS VS NUMBERS                                    */
/* -------------------------------------------------------------------------- */
const Scene2Problem: React.FC<{
  numbersOffset: number;
  piecesOffset: number;
}> = ({ numbersOffset, piecesOffset }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const problemFlipFrame = Math.min(numbersOffset - 18, 52);
  const isProblem = frame >= problemFlipFrame && frame < numbersOffset;
  const isKeyFact = frame >= numbersOffset;

  const badgeText = isKeyFact
    ? 'KEY FACT'
    : isProblem
      ? 'THE PROBLEM'
      : 'HOW AI READS';
  const badgeColor = isKeyFact ? C.emerald : isProblem ? C.red : C.blue;

  const msgProgress = interpolate(frame, [10, 42], [0, 1], {
    ...CLAMP,
    easing: EASE_OUT,
  });
  const textXOpacity = interpolate(frame, [problemFlipFrame, problemFlipFrame + 10], [0, 1], CLAMP);

  const numBoxSpring = spring({
    frame: Math.max(0, frame - numbersOffset),
    fps,
    config: { damping: 14, stiffness: 170 },
  });

  const ids = [15496, 995, 318, 4562, 13];

  return (
    <AbsoluteFill
      style={{
        padding: '155px 48px 465px 48px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 32,
      }}
    >
      <PillTag text={badgeText} color={badgeColor} />

      {!isKeyFact && !isProblem && (
        <SceneHeadline
          parts={[{ text: 'You send ' }, { text: 'plain text', color: C.blue }, { text: ' to AI' }]}
        />
      )}
      {isProblem && (
        <SceneHeadline
          enterFrame={problemFlipFrame}
          parts={[{ text: 'AI cannot read ' }, { text: 'raw words', color: C.red }]}
        />
      )}
      {isKeyFact && (
        <SceneHeadline
          enterFrame={numbersOffset}
          parts={[{ text: 'Computers only read ' }, { text: 'numbers', color: C.emerald }]}
        />
      )}

      {/* Main Dark Stage Card */}
      <div
        style={{
          width: '100%',
          borderRadius: 24,
          backgroundColor: C.card,
          border: `1px solid ${C.border}`,
          padding: '44px 36px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 38,
          boxShadow: '0 24px 64px rgba(0, 0, 0, 0.55)',
        }}
      >
        {/* User -> "Hello AI" -> AI Model Row */}
        <div
          style={{
            position: 'relative',
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          {/* YOU (USER) */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
            <div
              style={{
                width: 150,
                height: 150,
                borderRadius: '50%',
                border: `3px solid ${C.blue}`,
                backgroundColor: '#0A1628',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: `0 0 28px rgba(61,169,255,0.22)`,
              }}
            >
              <svg width={96} height={96} viewBox="0 0 64 64">
                <circle cx={32} cy={24} r={13} fill="#E0A882" />
                <path d="M19 20c0-8 26-8 26 0-3-6-23-6-26 0z" fill="#1F2937" />
                <rect x={21} y={20} width={9} height={6} rx={2} stroke="#FFF" strokeWidth={1.6} fill="none" />
                <rect x={34} y={20} width={9} height={6} rx={2} stroke="#FFF" strokeWidth={1.6} fill="none" />
                <line x1={30} y1={23} x2={34} y2={23} stroke="#FFF" strokeWidth={1.6} />
                <path d="M27 30c3 3 7 3 10 0" stroke="#78350F" strokeWidth={2} fill="none" strokeLinecap="round" />
                <path d="M14 54c2-11 34-11 36 0" fill="#2563EB" />
              </svg>
            </div>
            <span
              style={{
                fontFamily: FONT_MONO,
                fontSize: 22,
                fontWeight: 700,
                color: C.blue,
                letterSpacing: '0.08em',
              }}
            >
              YOU (USER)
            </span>
          </div>

          {/* Dashed Track & "Hello AI" + TEXT X */}
          <div
            style={{
              flex: 1,
              position: 'relative',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 18px',
            }}
          >
            {(isProblem || isKeyFact) && (
              <div
                style={{
                  position: 'absolute',
                  top: -54,
                  padding: '6px 18px',
                  borderRadius: 10,
                  border: `1.5px solid ${C.red}`,
                  backgroundColor: 'rgba(239, 68, 68, 0.16)',
                  fontFamily: FONT_MONO,
                  fontSize: 20,
                  fontWeight: 700,
                  color: C.red,
                  opacity: textXOpacity,
                }}
              >
                TEXT ✕
              </div>
            )}

            <div
              style={{
                width: '100%',
                height: 2,
                borderTop: '3px dashed rgba(255,255,255,0.22)',
                position: 'relative',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              <div
                style={{
                  padding: '12px 24px',
                  borderRadius: 12,
                  backgroundColor: '#0E1929',
                  border: `2px solid ${C.blue}`,
                  fontFamily: FONT_MONO,
                  fontSize: 25,
                  fontWeight: 700,
                  color: C.white,
                  opacity: interpolate(msgProgress, [0, 0.5], [0, 1], CLAMP),
                  transform: `scale(${0.85 + 0.15 * msgProgress})`,
                  boxShadow: '0 8px 24px rgba(0,0,0,0.45)',
                }}
              >
                &ldquo;Hello AI&rdquo;
              </div>
            </div>
          </div>

          {/* AI MODEL */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
            <div
              style={{
                width: 150,
                height: 150,
                borderRadius: 24,
                border: `3px solid ${C.purple}`,
                backgroundColor: '#131026',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 0 28px rgba(167,139,250,0.22)',
              }}
            >
              <svg width={94} height={94} viewBox="0 0 64 64">
                <line x1={16} y1={18} x2={32} y2={32} stroke="rgba(255,255,255,0.35)" strokeWidth={2} />
                <line x1={16} y1={46} x2={32} y2={32} stroke="rgba(255,255,255,0.35)" strokeWidth={2} />
                <line x1={32} y1={32} x2={48} y2={20} stroke="rgba(255,255,255,0.35)" strokeWidth={2} />
                <line x1={32} y1={32} x2={48} y2={44} stroke="rgba(255,255,255,0.35)" strokeWidth={2} />
                <line x1={16} y1={18} x2={48} y2={20} stroke="rgba(255,255,255,0.18)" strokeWidth={1.5} />
                <line x1={16} y1={46} x2={48} y2={44} stroke="rgba(255,255,255,0.18)" strokeWidth={1.5} />
                <circle cx={16} cy={18} r={6} fill={C.purple} />
                <circle cx={16} cy={46} r={6} fill={C.blue} />
                <circle cx={32} cy={32} r={7.5} fill={C.white} />
                <circle cx={48} cy={20} r={6} fill={C.emerald} />
                <circle cx={48} cy={44} r={6} fill={C.amber} />
              </svg>
            </div>
            <span
              style={{
                fontFamily: FONT_MONO,
                fontSize: 22,
                fontWeight: 700,
                color: C.purple,
                letterSpacing: '0.08em',
              }}
            >
              AI MODEL
            </span>
          </div>
        </div>

        {/* Numeric Array Box on KEY FACT */}
        {isKeyFact && (
          <div
            style={{
              width: '100%',
              borderRadius: 18,
              backgroundColor: 'rgba(16, 185, 129, 0.08)',
              border: `1.5px solid ${C.emerald}`,
              padding: '24px 24px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 18,
              transform: `scale(${numBoxSpring})`,
            }}
          >
            <span
              style={{
                fontFamily: FONT_MONO,
                fontSize: 20,
                fontWeight: 700,
                letterSpacing: '0.16em',
                color: C.emerald,
              }}
            >
              COMPUTERS ONLY UNDERSTAND NUMBERS ✓
            </span>

            <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
              {ids.map((n, idx) => {
                const s = spring({
                  frame: Math.max(0, frame - numbersOffset - idx * 3),
                  fps,
                  config: { damping: 14, stiffness: 200 },
                });
                return (
                  <div
                    key={n}
                    style={{
                      padding: '12px 22px',
                      borderRadius: 12,
                      border: `1.5px solid ${C.emerald}99`,
                      backgroundColor: 'rgba(6, 28, 22, 0.9)',
                      fontFamily: FONT_MONO,
                      fontSize: 30,
                      fontWeight: 800,
                      color: C.emerald,
                      transform: `scale(${s})`,
                    }}
                  >
                    {n}
                  </div>
                );
              })}
            </div>

            <span
              style={{
                fontFamily: FONT_MONO,
                fontSize: 18,
                color: C.dim,
              }}
            >
              *Illustrative numeric representation
            </span>
          </div>
        )}
      </div>

      {frame < numbersOffset ? (
        <BottomCaption
          parts={[
            { text: 'When you message ChatGPT, AI ' },
            { text: 'cannot read raw words.', color: C.red },
          ]}
        />
      ) : frame < piecesOffset ? (
        <BottomCaption
          enterFrame={numbersOffset}
          parts={[
            { text: 'Computers only understand ' },
            { text: 'numbers.', color: C.emerald },
          ]}
        />
      ) : (
        <BottomCaption
          enterFrame={piecesOffset}
          parts={[
            { text: 'Text must first break into ' },
            { text: 'smaller pieces.', color: C.blue },
          ]}
        />
      )}
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 3: DEFINITION - TOKENIZATION                                         */
/* -------------------------------------------------------------------------- */
const Scene3Definition: React.FC<{ tokensOffset: number }> = ({ tokensOffset }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pieces = [
    { label: 'Piece 1', color: C.blue },
    { label: 'Piece 2', color: C.purple },
    { label: 'Piece 3', color: C.amber },
    { label: 'Piece 4', color: C.emerald },
  ];

  const bannerSpring = spring({
    frame: Math.max(0, frame - Math.max(24, tokensOffset - 10)),
    fps,
    config: { damping: 14, stiffness: 170 },
  });

  return (
    <AbsoluteFill
      style={{
        padding: '155px 48px 465px 48px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 28,
      }}
    >
      <PillTag text="DEFINITION" color={C.blue} />
      <SceneHeadline
        parts={[
          { text: 'Text → Small Pieces = ' },
          { text: 'Tokens', color: C.blue },
        ]}
      />

      <div
        style={{
          width: '100%',
          borderRadius: 24,
          backgroundColor: C.card,
          border: `1px solid ${C.border}`,
          padding: '32px 34px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 20,
          boxShadow: '0 24px 64px rgba(0, 0, 0, 0.55)',
        }}
      >
        {/* RAW INPUT TEXT */}
        <div
          style={{
            width: '100%',
            borderRadius: 16,
            border: `1.5px solid ${C.blue}66`,
            backgroundColor: C.innerCard,
            padding: '18px 24px',
            textAlign: 'center',
          }}
        >
          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: 18,
              letterSpacing: '0.18em',
              color: C.blue,
              marginBottom: 8,
            }}
          >
            RAW INPUT TEXT
          </div>
          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: 30,
              fontWeight: 700,
              color: C.white,
            }}
          >
            &ldquo;Your prompt sentence goes here&rdquo;
          </div>
        </div>

        <span style={{ fontSize: 32, color: C.purple, fontWeight: 900 }}>↓</span>

        {/* TOKENIZER BLOCK */}
        <div
          style={{
            padding: '20px 44px',
            borderRadius: 18,
            border: `2px solid ${C.purple}`,
            backgroundColor: 'rgba(167, 139, 250, 0.14)',
            boxShadow: '0 0 28px rgba(167, 139, 250, 0.25)',
            textAlign: 'center',
          }}
        >
          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: 28,
              fontWeight: 800,
              color: C.white,
              letterSpacing: '0.12em',
            }}
          >
            ✂ TOKENIZER
          </div>
          <div
            style={{
              fontFamily: FONT_SANS,
              fontSize: 21,
              color: C.muted,
              marginTop: 4,
            }}
          >
            Splits text into smaller chunks
          </div>
        </div>

        <span style={{ fontSize: 32, color: C.blue, fontWeight: 900 }}>↓</span>

        {/* 4 Colored Piece Pills */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: 14,
            width: '100%',
          }}
        >
          {pieces.map((pc, idx) => {
            const s = spring({
              frame: Math.max(0, frame - 18 - idx * 5),
              fps,
              config: { damping: 13, stiffness: 190 },
            });
            return (
              <div
                key={pc.label}
                style={{
                  padding: '16px 8px',
                  borderRadius: 14,
                  border: `2px solid ${pc.color}`,
                  backgroundColor: `${pc.color}14`,
                  textAlign: 'center',
                  fontFamily: FONT_MONO,
                  fontSize: 26,
                  fontWeight: 800,
                  color: C.white,
                  transform: `scale(${s})`,
                }}
              >
                {pc.label}
              </div>
            );
          })}
        </div>

        {/* THIS PROCESS IS CALLED TOKENIZATION */}
        <div
          style={{
            width: '100%',
            borderRadius: 16,
            border: `1.5px solid rgba(255,255,255,0.16)`,
            backgroundColor: 'rgba(255,255,255,0.04)',
            padding: '18px 20px',
            textAlign: 'center',
            marginTop: 6,
            transform: `scale(${0.92 + 0.08 * bannerSpring})`,
            opacity: bannerSpring,
          }}
        >
          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: 18,
              letterSpacing: '0.2em',
              color: C.muted,
              marginBottom: 4,
            }}
          >
            THIS PROCESS IS CALLED
          </div>
          <div
            style={{
              fontFamily: FONT_SANS,
              fontSize: 40,
              fontWeight: 900,
              letterSpacing: '0.1em',
              color: C.blue,
            }}
          >
            TOKENIZATION
          </div>
        </div>
      </div>

      {frame < tokensOffset ? (
        <BottomCaption
          parts={[
            { text: 'Breaking text into chunks is ' },
            { text: 'tokenization,', color: C.blue },
          ]}
        />
      ) : (
        <BottomCaption
          enterFrame={tokensOffset}
          parts={[
            { text: 'and those chunks are called ' },
            { text: 'tokens!', color: C.blue },
          ]}
        />
      )}
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 4: REAL-WORLD EXAMPLE ("Tokenization is easy.")                      */
/* -------------------------------------------------------------------------- */
const Scene4Example: React.FC<{
  exampleOffset: number;
  commonOffset: number;
  splitOffset: number;
  punctOffset: number;
}> = ({ exampleOffset, commonOffset, splitOffset, punctOffset }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const isMyth = frame < exampleOffset;
  const mythFlipped = frame >= Math.floor(exampleOffset * 0.45);
  const stampSpring = spring({
    frame: Math.max(0, frame - Math.floor(exampleOffset * 0.45)),
    fps,
    config: { damping: 12, stiffness: 210 },
  });

  const activeStage =
    frame >= punctOffset
      ? 'punct'
      : frame >= splitOffset
        ? 'split'
        : frame >= commonOffset
          ? 'common'
          : 'intro';

  const tokens = [
    { text: 'Token', sub: 'part 1', group: 'split' as const, color: C.amber },
    { text: 'ization', sub: 'part 2', group: 'split' as const, color: C.amber },
    { text: 'is', sub: '1 token', group: 'common' as const, color: C.blue },
    { text: 'easy', sub: '1 token', group: 'common' as const, color: C.blue },
    { text: '.', sub: 'punct.', group: 'punct' as const, color: C.purple },
  ];

  const barMessage =
    activeStage === 'punct'
      ? { label: 'Punctuation "." becomes its own token!', color: C.purple }
      : activeStage === 'split'
        ? { label: 'Long word "Tokenization" splits → "Token" + "ization"', color: C.amber }
        : activeStage === 'common'
          ? { label: 'Common words "is" & "easy" → 1 token each', color: C.blue }
          : { label: 'Sending "Tokenization is easy." into the tokenizer...', color: C.white };

  const countSpring = spring({
    frame: Math.max(0, frame - (punctOffset + 45)),
    fps,
    config: { damping: 14, stiffness: 190 },
  });
  const showFiveBadge = frame >= punctOffset + 42;

  return (
    <AbsoluteFill
      style={{
        padding: '155px 48px 465px 48px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 26,
      }}
    >
      {isMyth ? (
        <>
          <PillTag
            text={mythFlipped ? 'MYTH BUSTED' : 'QUICK QUESTION'}
            color={mythFlipped ? C.red : C.amber}
          />

          <div
            style={{
              position: 'relative',
              width: '100%',
              marginTop: 32,
              borderRadius: 24,
              backgroundColor: C.card,
              border: `1.5px solid ${mythFlipped ? `${C.red}88` : C.border}`,
              padding: '68px 36px',
              textAlign: 'center',
              boxShadow: '0 24px 64px rgba(0,0,0,0.6)',
            }}
          >
            {mythFlipped && (
              <div
                style={{
                  position: 'absolute',
                  top: -28,
                  right: 28,
                  padding: '10px 28px',
                  borderRadius: 12,
                  border: `3px solid ${C.red}`,
                  backgroundColor: 'rgba(42, 10, 14, 0.96)',
                  fontFamily: FONT_MONO,
                  fontSize: 32,
                  fontWeight: 900,
                  color: C.red,
                  transform: `rotate(-8deg) scale(${stampSpring})`,
                  boxShadow: '0 0 28px rgba(239, 68, 68, 0.35)',
                }}
              >
                NO! ✕
              </div>
            )}

            <div
              style={{
                fontFamily: FONT_MONO,
                fontSize: 22,
                letterSpacing: '0.2em',
                color: C.amber,
                marginBottom: 18,
              }}
            >
              {mythFlipped ? '1 WORD ≠ 1 TOKEN!' : 'WAIT A SECOND...'}
            </div>

            <div
              style={{
                fontFamily: FONT_SANS,
                fontSize: 64,
                fontWeight: 900,
                color: C.white,
              }}
            >
              1 Word{' '}
              <span style={{ color: mythFlipped ? C.red : C.amber }}>
                {mythFlipped ? '≠' : '='}
              </span>{' '}
              1 Token
            </div>
          </div>

          <BottomCaption
            parts={[
              { text: 'Does 1 word always equal 1 token? ' },
              { text: mythFlipped ? 'No!' : '...', color: C.red },
            ]}
          />
        </>
      ) : (
        <>
          <PillTag text="REAL-WORLD EXAMPLE" color={C.blue} />
          <SceneHeadline
            enterFrame={exampleOffset}
            parts={[{ text: 'Real-World ' }, { text: 'Example', color: C.blue }]}
          />

          {/* Input sentence box */}
          <div
            style={{
              width: '100%',
              borderRadius: 20,
              backgroundColor: C.card,
              border: `1px solid ${C.blue}44`,
              padding: '22px 28px',
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 19,
                  letterSpacing: '0.16em',
                  color: C.blue,
                  fontWeight: 700,
                }}
              >
                INPUT SENTENCE
              </span>
              <span
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 20,
                  padding: '4px 14px',
                  borderRadius: 8,
                  backgroundColor: 'rgba(255,255,255,0.08)',
                  color: C.muted,
                }}
              >
                3 Words
              </span>
            </div>

            <div
              style={{
                padding: '18px 20px',
                borderRadius: 14,
                backgroundColor: '#05080F',
                fontFamily: FONT_MONO,
                fontSize: 38,
                fontWeight: 700,
                textAlign: 'center',
                color: C.white,
              }}
            >
              &ldquo;Tokenization is easy.&rdquo;
            </div>
          </div>

          <div
            style={{
              padding: '8px 24px',
              borderRadius: 999,
              border: `1.5px solid ${C.purple}88`,
              backgroundColor: 'rgba(167, 139, 250, 0.14)',
              fontFamily: FONT_MONO,
              fontSize: 20,
              fontWeight: 700,
              color: C.purple,
              letterSpacing: '0.12em',
            }}
          >
            ↓ TOKENIZER SPLITS ↓
          </div>

          {/* 5 Token Slots */}
          <div
            style={{
              width: '100%',
              borderRadius: 22,
              backgroundColor: C.card,
              border: `1px solid ${C.border}`,
              padding: '28px 24px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 24,
            }}
          >
            <div style={{ display: 'flex', gap: 12, justifyContent: 'center', width: '100%' }}>
              {tokens.map((tok, i) => {
                const isLit =
                  activeStage === tok.group ||
                  (activeStage === 'punct' && tok.group !== 'punct' ? true : false);
                const isPrimary = activeStage === tok.group;
                const s = spring({
                  frame: Math.max(0, frame - exampleOffset - i * 4),
                  fps,
                  config: { damping: 14, stiffness: 190 },
                });
                return (
                  <div
                    key={tok.text}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 8,
                      transform: `scale(${s * (isPrimary ? 1.07 : 1)})`,
                      opacity: isPrimary || isLit ? 1 : 0.45,
                    }}
                  >
                    <div
                      style={{
                        padding: '16px 20px',
                        borderRadius: 14,
                        border: `2px solid ${isPrimary ? tok.color : `${tok.color}66`}`,
                        backgroundColor: isPrimary ? `${tok.color}22` : `${tok.color}0B`,
                        boxShadow: isPrimary ? `0 0 22px ${tok.color}44` : 'none',
                        fontFamily: FONT_MONO,
                        fontSize: 32,
                        fontWeight: 800,
                        color: isPrimary ? C.white : tok.color,
                      }}
                    >
                      {tok.text}
                    </div>
                    <span
                      style={{
                        fontFamily: FONT_MONO,
                        fontSize: 18,
                        color: isPrimary ? tok.color : C.dim,
                      }}
                    >
                      {tok.sub}
                    </span>
                  </div>
                );
              })}
            </div>

            <div
              style={{
                width: '100%',
                padding: '14px 18px',
                borderRadius: 12,
                border: `1px solid ${barMessage.color}44`,
                backgroundColor: '#070B12',
                textAlign: 'center',
                fontFamily: FONT_SANS,
                fontSize: 25,
                fontWeight: 700,
                color: barMessage.color,
              }}
            >
              {barMessage.label}
            </div>
          </div>

          {showFiveBadge && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 22,
                transform: `scale(${countSpring})`,
              }}
            >
              <div
                style={{
                  padding: '12px 26px',
                  borderRadius: 14,
                  border: `1.5px solid ${C.border}`,
                  backgroundColor: C.card,
                  fontFamily: FONT_MONO,
                  fontSize: 24,
                  fontWeight: 800,
                  color: C.white,
                }}
              >
                WORDS: <span style={{ color: C.muted }}>3</span>
              </div>
              <span style={{ fontSize: 30, color: C.blue, fontWeight: 900 }}>→</span>
              <div
                style={{
                  padding: '12px 26px',
                  borderRadius: 14,
                  border: `1.5px solid ${C.emerald}`,
                  backgroundColor: 'rgba(16,185,129,0.14)',
                  fontFamily: FONT_MONO,
                  fontSize: 24,
                  fontWeight: 800,
                  color: C.emerald,
                }}
              >
                TOKENS: 5
              </div>
            </div>
          )}

          {frame < commonOffset ? (
            <BottomCaption
              enterFrame={exampleOffset}
              parts={[{ text: 'Look at ' }, { text: '"Tokenization is easy."', color: C.blue }]}
            />
          ) : frame < splitOffset ? (
            <BottomCaption
              enterFrame={commonOffset}
              parts={[
                { text: 'Common words like ' },
                { text: '"is" & "easy"', color: C.blue },
                { text: ' become single tokens.' },
              ]}
            />
          ) : frame < punctOffset ? (
            <BottomCaption
              enterFrame={splitOffset}
              parts={[
                { text: 'Long words like ' },
                { text: '"Tokenization"', color: C.amber },
                { text: ' split into two parts,' },
              ]}
            />
          ) : (
            <BottomCaption
              enterFrame={punctOffset}
              parts={[
                { text: 'and punctuation counts too! ' },
                { text: '3 words → 5 tokens.', color: C.emerald },
              ]}
            />
          )}
        </>
      )}
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 5: TOKEN IDs - UNIQUE NUMBERS                                        */
/* -------------------------------------------------------------------------- */
const Scene5TokenIds: React.FC<{ readsOffset: number }> = ({ readsOffset }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const mapped = [
    { tok: 'Token', id: 1042, tokColor: C.amber },
    { tok: 'ization', id: 2089, tokColor: C.amber },
    { tok: 'is', id: 318, tokColor: C.blue },
    { tok: 'easy', id: 4562, tokColor: C.blue },
    { tok: '.', id: 13, tokColor: C.purple },
  ];

  return (
    <AbsoluteFill
      style={{
        padding: '155px 44px 465px 44px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 28,
      }}
    >
      <PillTag text="TOKEN IDs" color={C.emerald} />
      <SceneHeadline
        parts={[
          { text: 'Each Token Gets a ' },
          { text: 'Unique ID', color: C.emerald },
        ]}
      />

      <div
        style={{
          width: '100%',
          borderRadius: 24,
          backgroundColor: C.card,
          border: `1px solid ${C.border}`,
          padding: '34px 22px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 26,
          boxShadow: '0 24px 64px rgba(0, 0, 0, 0.55)',
        }}
      >
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', width: '100%' }}>
          {mapped.map((m, idx) => {
            const s = spring({
              frame: Math.max(0, frame - 8 - idx * 6),
              fps,
              config: { damping: 14, stiffness: 190 },
            });
            return (
              <div
                key={m.tok}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 12,
                  flex: 1,
                }}
              >
                <div
                  style={{
                    width: '100%',
                    padding: '14px 6px',
                    borderRadius: 12,
                    border: `2px solid ${m.tokColor}`,
                    backgroundColor: `${m.tokColor}14`,
                    fontFamily: FONT_MONO,
                    fontSize: 28,
                    fontWeight: 800,
                    textAlign: 'center',
                    color: m.tokColor,
                  }}
                >
                  {m.tok}
                </div>

                <span
                  style={{
                    fontSize: 28,
                    color: C.emerald,
                    fontWeight: 900,
                    opacity: s,
                  }}
                >
                  ↓
                </span>

                <div
                  style={{
                    width: '100%',
                    padding: '14px 6px',
                    borderRadius: 12,
                    border: `2px solid ${C.emerald}`,
                    backgroundColor: 'rgba(16, 185, 129, 0.14)',
                    boxShadow: '0 0 18px rgba(16, 185, 129, 0.2)',
                    fontFamily: FONT_MONO,
                    fontSize: 28,
                    fontWeight: 900,
                    textAlign: 'center',
                    color: C.emerald,
                    transform: `scale(${s})`,
                  }}
                >
                  {m.id}
                </div>
              </div>
            );
          })}
        </div>

        <div
          style={{
            width: '100%',
            padding: '16px 20px',
            borderRadius: 14,
            backgroundColor: '#070B12',
            border: `1px solid ${C.emerald}44`,
            textAlign: 'center',
            fontFamily: FONT_SANS,
            fontSize: 26,
            fontWeight: 700,
            color: C.white,
          }}
        >
          Every token maps to a unique{' '}
          <span style={{ color: C.emerald }}>Token ID (number)</span>
        </div>
      </div>

      {/* Numeric summary pill */}
      <div
        style={{
          padding: '14px 30px',
          borderRadius: 14,
          border: `1.5px solid ${C.emerald}66`,
          backgroundColor: 'rgba(16,185,129,0.09)',
          fontFamily: FONT_MONO,
          fontSize: 27,
          fontWeight: 800,
          color: C.emerald,
        }}
      >
        AI INPUT: [1042, 2089, 318, 4562, 13]
      </div>

      {frame < readsOffset ? (
        <BottomCaption
          parts={[
            { text: 'Every token maps to a unique ' },
            { text: 'Token ID.', color: C.emerald },
          ]}
        />
      ) : (
        <BottomCaption
          enterFrame={readsOffset}
          parts={[
            { text: 'This numeric array is what AI ' },
            { text: 'actually reads.', color: C.emerald },
          ]}
        />
      )}
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 6: WHY IT MATTERS                                                    */
/* -------------------------------------------------------------------------- */
const Scene6WhyMatters: React.FC<{ cardsOffset: number }> = ({ cardsOffset }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const card1Spring = spring({
    frame: Math.max(0, frame - cardsOffset),
    fps,
    config: { damping: 14, stiffness: 170 },
  });
  const card2Spring = spring({
    frame: Math.max(0, frame - cardsOffset - 10),
    fps,
    config: { damping: 14, stiffness: 170 },
  });

  return (
    <AbsoluteFill
      style={{
        padding: '155px 46px 465px 46px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 28,
      }}
    >
      <PillTag text="WHY IT MATTERS" color={C.purple} />
      <SceneHeadline
        parts={[
          { text: 'Why ' },
          { text: 'Tokens', color: C.emerald },
          { text: ' Matter in Real AI' },
        ]}
      />

      {/* Pipeline Box matching tok_50/tok_52 */}
      <div
        style={{
          width: '100%',
          borderRadius: 22,
          backgroundColor: C.card,
          border: `1px solid ${C.border}`,
          padding: '26px 24px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 18,
        }}
      >
        <span
          style={{
            fontFamily: FONT_MONO,
            fontSize: 19,
            letterSpacing: '0.2em',
            color: C.muted,
          }}
        >
          HOW AI GENERATES ANSWERS
        </span>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            width: '100%',
          }}
        >
          <div
            style={{
              flex: 1.25,
              padding: '18px 12px',
              borderRadius: 14,
              border: `1.5px solid ${C.emerald}`,
              backgroundColor: 'rgba(16,185,129,0.1)',
              textAlign: 'center',
            }}
          >
            <div style={{ fontFamily: FONT_MONO, fontSize: 17, color: C.emerald, marginBottom: 6 }}>
              TOKEN IDs
            </div>
            <div style={{ fontFamily: FONT_MONO, fontSize: 22, fontWeight: 800, color: C.white }}>
              [1042, 2089...]
            </div>
          </div>

          <span style={{ fontSize: 28, color: C.emerald, fontWeight: 900 }}>→</span>

          <div
            style={{
              flex: 0.9,
              padding: '18px 10px',
              borderRadius: 14,
              border: `1.5px solid ${C.purple}`,
              backgroundColor: 'rgba(167,139,250,0.12)',
              textAlign: 'center',
            }}
          >
            <div style={{ fontFamily: FONT_MONO, fontSize: 19, fontWeight: 800, color: C.white }}>
              AI MODEL
            </div>
            <div style={{ fontFamily: FONT_SANS, fontSize: 18, color: C.muted, marginTop: 4 }}>
              Predicts next
            </div>
          </div>

          <span style={{ fontSize: 28, color: C.blue, fontWeight: 900 }}>→</span>

          <div
            style={{
              flex: 1,
              padding: '18px 10px',
              borderRadius: 14,
              border: `1.5px solid ${C.blue}`,
              backgroundColor: 'rgba(61,169,255,0.12)',
              textAlign: 'center',
            }}
          >
            <div style={{ fontFamily: FONT_MONO, fontSize: 17, color: C.blue, marginBottom: 6 }}>
              OUTPUT
            </div>
            <div style={{ fontFamily: FONT_SANS, fontSize: 24, fontWeight: 800, color: C.white }}>
              Next Token
            </div>
          </div>
        </div>
      </div>

      {/* 2 Feature Cards: CONTEXT LIMIT & API COST */}
      {frame >= cardsOffset && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 18,
            width: '100%',
          }}
        >
          <div
            style={{
              borderRadius: 20,
              backgroundColor: C.card,
              border: `1.5px solid ${C.amber}66`,
              padding: '28px 24px',
              transform: `scale(${card1Spring})`,
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
            }}
          >
            <span style={{ fontSize: 34 }}>📏</span>
            <span
              style={{
                fontFamily: FONT_MONO,
                fontSize: 20,
                fontWeight: 800,
                letterSpacing: '0.14em',
                color: C.amber,
              }}
            >
              CONTEXT LIMIT
            </span>
            <span
              style={{
                fontFamily: FONT_SANS,
                fontSize: 30,
                fontWeight: 800,
                color: C.white,
              }}
            >
              Counted in Tokens
            </span>
            <span style={{ fontFamily: FONT_SANS, fontSize: 22, color: C.muted }}>
              Not by word count
            </span>
          </div>

          <div
            style={{
              borderRadius: 20,
              backgroundColor: C.card,
              border: `1.5px solid ${C.emerald}66`,
              padding: '28px 24px',
              transform: `scale(${card2Spring})`,
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
            }}
          >
            <span style={{ fontSize: 34 }}>💳</span>
            <span
              style={{
                fontFamily: FONT_MONO,
                fontSize: 20,
                fontWeight: 800,
                letterSpacing: '0.14em',
                color: C.emerald,
              }}
            >
              API COST
            </span>
            <span
              style={{
                fontFamily: FONT_SANS,
                fontSize: 30,
                fontWeight: 800,
                color: C.white,
              }}
            >
              Billed per Token
            </span>
            <span style={{ fontFamily: FONT_SANS, fontSize: 22, color: C.muted }}>
              Input + Output tokens
            </span>
          </div>
        </div>
      )}

      {frame < cardsOffset ? (
        <BottomCaption
          parts={[
            { text: 'AI models predict the ' },
            { text: 'next token,', color: C.emerald },
            { text: ' not the next word.' },
          ]}
        />
      ) : (
        <BottomCaption
          enterFrame={cardsOffset}
          parts={[
            { text: 'Context limits & API billing use ' },
            { text: 'tokens, not words!', color: C.amber },
          ]}
        />
      )}
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 7: OUTRO - RECAP + EMOJI CHALLENGE CTA                               */
/* -------------------------------------------------------------------------- */
const Scene7Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cardSpring = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 165 },
  });
  const btnPulse = 1 + 0.035 * Math.sin(frame * 0.2);

  return (
    <AbsoluteFill
      style={{
        padding: '155px 48px 465px 48px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 30,
      }}
    >
      <PillTag text="FOLLOW FOR MORE" color={C.emerald} />

      {/* Quick Recap Box */}
      <div
        style={{
          width: '100%',
          borderRadius: 20,
          backgroundColor: C.card,
          border: `1px solid ${C.border}`,
          padding: '24px 28px',
          textAlign: 'center',
        }}
      >
        <div
          style={{
            fontFamily: FONT_MONO,
            fontSize: 19,
            letterSpacing: '0.2em',
            color: C.blue,
            marginBottom: 12,
          }}
        >
          QUICK RECAP
        </div>
        <div
          style={{
            fontFamily: FONT_MONO,
            fontSize: 28,
            fontWeight: 800,
            color: C.white,
          }}
        >
          Text <span style={{ color: C.blue }}>→</span> Tokens{' '}
          <span style={{ color: C.purple }}>→</span> Token IDs{' '}
          <span style={{ color: C.emerald }}>→</span> AI
        </div>
      </div>

      {/* Challenge CTA Card */}
      <div
        style={{
          width: '100%',
          borderRadius: 24,
          backgroundColor: C.card,
          border: `1.5px solid ${C.emerald}88`,
          boxShadow: '0 0 42px rgba(16, 185, 129, 0.18)',
          padding: '44px 36px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 24,
          textAlign: 'center',
          transform: `scale(${cardSpring})`,
        }}
      >
        <span
          style={{
            fontFamily: FONT_MONO,
            fontSize: 20,
            fontWeight: 700,
            letterSpacing: '0.2em',
            color: C.emerald,
          }}
        >
          CHALLENGE QUESTION
        </span>

        <div
          style={{
            fontFamily: FONT_SANS,
            fontSize: 40,
            fontWeight: 900,
            lineHeight: 1.2,
            color: C.white,
          }}
        >
          How does a Tokenizer handle{' '}
          <span style={{ color: C.amber }}>emojis</span>? 🚀
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            fontFamily: FONT_MONO,
            fontSize: 26,
            color: C.muted,
          }}
        >
          <span
            style={{
              padding: '8px 18px',
              borderRadius: 10,
              backgroundColor: 'rgba(255,255,255,0.06)',
              border: `1px solid ${C.border}`,
            }}
          >
            &ldquo;🔥🚀&rdquo;
          </span>
          <span style={{ color: C.blue }}>→</span>
          <span
            style={{
              padding: '8px 18px',
              borderRadius: 10,
              backgroundColor: 'rgba(61,169,255,0.12)',
              border: `1.5px solid ${C.blue}`,
              color: C.blue,
              fontWeight: 800,
            }}
          >
            [ ?, ?, ? ]
          </span>
        </div>

        <div
          style={{
            fontFamily: FONT_SANS,
            fontSize: 26,
            fontWeight: 600,
            color: C.muted,
          }}
        >
          Drop your answer in the comments!
        </div>

        <div
          style={{
            marginTop: 6,
            padding: '18px 46px',
            borderRadius: 999,
            background: `linear-gradient(90deg, ${C.emerald}, ${C.blue})`,
            boxShadow: '0 0 28px rgba(16, 185, 129, 0.45)',
            fontFamily: FONT_SANS,
            fontSize: 30,
            fontWeight: 900,
            color: '#041214',
            transform: `scale(${btnPulse})`,
          }}
        >
          Follow @mlexplainer
        </div>
      </div>

      <BottomCaption
        parts={[
          { text: 'Comment how tokenizers split ' },
          { text: 'emojis', color: C.amber },
          { text: ' & follow @mlexplainer!' },
        ]}
      />
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* MAIN COMPOSITION                                                           */
/* -------------------------------------------------------------------------- */
export const Ep06TokenizationVideo: React.FC<Ep06TokenizationProps> = ({ timings }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const f = (id: string, fallback: number) => timings.cues[id]?.startFrame ?? fallback;

  const s1Start = f('s1_google', 0);
  const s1Q = f('s1_question', 114);
  const s1Simple = f('s1_simple', 244);

  const s2Start = f('s2_send', 308);
  const s2Numbers = f('s2_numbers', 427);
  const s2Pieces = f('s2_pieces', 507);

  const s3Start = f('s3_def', 640);
  const s3Tokens = f('s3_tokens', 736);

  const s4Start = f('s4_myth', 812);
  const s4Example = f('s4_example', 910);
  const s4Common = f('s4_common', 964);
  const s4Split = f('s4_split', 1070);
  const s4Punct = f('s4_punct', 1196);

  const s5Start = f('s5_ids', 1363);
  const s5Reads = f('s5_reads', 1510);

  const s6Start = f('s6_predict', 1641);
  const s6Cards = f('s6_cards', 1771);

  const s7Start = f('s7_outro', 1950);

  const isHookFrame = frame < s2Start;

  const clickFrames = [
    s1Q,
    s2Start + 12,
    s3Tokens,
    s4Common,
    s4Split,
    s4Punct,
    s5Start + 10,
    s6Cards,
    s7Start + 14,
  ];
  const whooshFrames = [s2Start, s3Start, s4Start, s5Start, s6Start, s7Start];
  const bassFrames = [14, s1Q + 8, s2Numbers, s4Start + 36, s6Cards, s7Start + 18];

  return (
    <AbsoluteFill
      style={{
        backgroundColor: isHookFrame ? C.hookBg : C.bg,
        fontFamily: FONT_SANS,
        color: C.white,
        overflow: 'hidden',
      }}
    >
      <AudioTrack audioFile={timings.audioFile} />

      <Audio
        loop
        src={staticFile('audio/bg-ambient.wav')}
        volume={(fNum) =>
          fNum > durationInFrames - 24
            ? interpolate(fNum, [durationInFrames - 24, durationInFrames], [0.06, 0], CLAMP)
            : 0.06
        }
      />

      <SfxAt frames={clickFrames} src="audio/ui-click.wav" volume={0.22} duration={6} />
      <SfxAt frames={whooshFrames} src="audio/whoosh.wav" volume={0.24} duration={12} />
      <SfxAt frames={bassFrames} src="audio/bass-pulse.wav" volume={0.28} duration={16} />

      <GridBackground isHook={isHookFrame} />
      <PersistentChrome showBar={!isHookFrame || frame >= s1Q} />

      <Sequence from={s1Start} durationInFrames={s2Start - s1Start}>
        <Scene1Hook
          questionOffset={s1Q - s1Start}
          simpleOffset={s1Simple - s1Start}
        />
      </Sequence>

      <Sequence from={s2Start} durationInFrames={s3Start - s2Start}>
        <Scene2Problem
          numbersOffset={s2Numbers - s2Start}
          piecesOffset={s2Pieces - s2Start}
        />
      </Sequence>

      <Sequence from={s3Start} durationInFrames={s4Start - s3Start}>
        <Scene3Definition tokensOffset={s3Tokens - s3Start} />
      </Sequence>

      <Sequence from={s4Start} durationInFrames={s5Start - s4Start}>
        <Scene4Example
          exampleOffset={s4Example - s4Start}
          commonOffset={s4Common - s4Start}
          splitOffset={s4Split - s4Start}
          punctOffset={s4Punct - s4Start}
        />
      </Sequence>

      <Sequence from={s5Start} durationInFrames={s6Start - s5Start}>
        <Scene5TokenIds readsOffset={s5Reads - s5Start} />
      </Sequence>

      <Sequence from={s6Start} durationInFrames={s7Start - s6Start}>
        <Scene6WhyMatters cardsOffset={s6Cards - s6Start} />
      </Sequence>

      <Sequence from={s7Start} durationInFrames={durationInFrames - s7Start}>
        <Scene7Outro />
      </Sequence>
    </AbsoluteFill>
  );
};
