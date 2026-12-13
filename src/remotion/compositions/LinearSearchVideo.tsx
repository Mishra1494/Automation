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

export interface LinearSearchVideoProps {
  timings: TimingsManifest;
}

const COLORS = {
  bg: '#090D16',
  cyan: '#06B6D4',
  amber: '#F59E0B',
  red: '#EF4444',
  lime: '#C6F932',
  purple: '#8B5CF6',
};

const ARRAY_VALUES = [14, 7, 29, 42, 8];
const TARGET_VALUE = 42;

const ArrayVisual: React.FC<{
  activeIndex: number | null;
  matchedIndex: number | null;
  checkedUpTo: number;
}> = ({ activeIndex, matchedIndex, checkedUpTo }) => {
  return (
    <div style={{ width: '100%' }}>
      {/* Target Pill */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 24,
        }}
      >
        <span
          style={{
            fontFamily: 'monospace',
            fontSize: 22,
            fontWeight: 800,
            color: '#94A3B8',
          }}
        >
          arr = [14, 7, 29, 42, 8]
        </span>
        <span
          style={{
            padding: '10px 22px',
            borderRadius: 999,
            backgroundColor: 'rgba(6, 182, 212, 0.18)',
            border: `2px solid ${COLORS.cyan}`,
            fontFamily: 'monospace',
            fontSize: 24,
            fontWeight: 900,
            color: '#67E8F9',
          }}
        >
          target = {TARGET_VALUE}
        </span>
      </div>

      {/* Array Cells */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(5, 1fr)',
          gap: 14,
          width: '100%',
        }}
      >
        {ARRAY_VALUES.map((val, idx) => {
          const isMatched = matchedIndex === idx;
          const isActive = activeIndex === idx;
          const isRejected = !isMatched && !isActive && idx < checkedUpTo;

          const borderColor = isMatched
            ? COLORS.lime
            : isActive
              ? COLORS.amber
              : isRejected
                ? 'rgba(239, 68, 68, 0.55)'
                : 'rgba(148, 163, 184, 0.28)';

          const bgColor = isMatched
            ? 'rgba(198, 249, 50, 0.22)'
            : isActive
              ? 'rgba(245, 158, 11, 0.2)'
              : isRejected
                ? 'rgba(239, 68, 68, 0.1)'
                : 'rgba(15, 23, 42, 0.85)';

          return (
            <div
              key={idx}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 10,
              }}
            >
              <div
                style={{
                  width: '100%',
                  aspectRatio: '1 / 1',
                  borderRadius: 20,
                  backgroundColor: bgColor,
                  border: `2.5px solid ${borderColor}`,
                  boxShadow: isMatched
                    ? '0 0 32px rgba(198, 249, 50, 0.45)'
                    : isActive
                      ? '0 0 26px rgba(245, 158, 11, 0.38)'
                      : 'none',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <span
                  style={{
                    fontFamily: 'monospace',
                    fontSize: 44,
                    fontWeight: 900,
                    color: isMatched
                      ? COLORS.lime
                      : isRejected
                        ? '#FCA5A5'
                        : '#FFFFFF',
                  }}
                >
                  {val}
                </span>
                {isRejected && (
                  <span style={{ fontSize: 18, fontWeight: 900, color: COLORS.red }}>
                    ✕
                  </span>
                )}
                {isMatched && (
                  <span style={{ fontSize: 18, fontWeight: 900, color: COLORS.lime }}>
                    ✓
                  </span>
                )}
              </div>

              <span
                style={{
                  fontFamily: 'monospace',
                  fontSize: 20,
                  fontWeight: 800,
                  color: isMatched
                    ? COLORS.lime
                    : isActive
                      ? COLORS.amber
                      : '#64748B',
                }}
              >
                i={idx}
              </span>

              {isActive && !isMatched && (
                <span style={{ fontSize: 24, color: COLORS.amber }}>▲</span>
              )}
              {isMatched && (
                <span style={{ fontSize: 24, color: COLORS.lime }}>▲</span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 1: HOOK                                                              */
/* -------------------------------------------------------------------------- */
const Scene1Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pop = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 200, mass: 0.7 },
  });

  return (
    <div
      style={{
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        gap: 32,
        transform: `scale(${interpolate(pop, [0, 1], [0.92, 1])})`,
      }}
    >
      <div>
        <div
          style={{
            display: 'inline-block',
            padding: '8px 18px',
            borderRadius: 999,
            backgroundColor: 'rgba(6, 182, 212, 0.18)',
            border: `1.5px solid ${COLORS.cyan}`,
            color: '#67E8F9',
            fontSize: 20,
            fontWeight: 900,
            letterSpacing: '0.1em',
            marginBottom: 16,
          }}
        >
          DSA • BRUTE FORCE
        </div>
        <h1
          style={{
            margin: 0,
            fontSize: 66,
            fontWeight: 900,
            lineHeight: 1.08,
            letterSpacing: '-0.03em',
            color: '#FFFFFF',
          }}
        >
          Linear Search
        </h1>
      </div>

      <ArrayVisual activeIndex={null} matchedIndex={null} checkedUpTo={0} />

      <div
        style={{
          padding: '20px 26px',
          borderRadius: 20,
          backgroundColor: 'rgba(15, 23, 42, 0.85)',
          border: '1.5px solid rgba(148, 163, 184, 0.25)',
          fontSize: 25,
          fontWeight: 700,
          color: '#CBD5E1',
          textAlign: 'center',
        }}
      >
        Unsorted array — where is <span style={{ color: COLORS.cyan }}>42</span>?
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 2: BRUTE FORCE SCAN & MATCH                                          */
/* -------------------------------------------------------------------------- */
const Scene2ScanAndMatch: React.FC<{ matchLocalFrame: number }> = ({
  matchLocalFrame,
}) => {
  const frame = useCurrentFrame();

  const isMatched = frame >= matchLocalFrame;
  // Step through i=0, i=1, i=2 before matchLocalFrame, then lock onto i=3
  const stepProgress = interpolate(
    frame,
    [15, Math.max(40, matchLocalFrame - 10)],
    [0, 2.99],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const activeIndex = isMatched ? 3 : Math.min(2, Math.floor(stepProgress));
  const matchedIndex = isMatched ? 3 : null;
  const checkedUpTo = isMatched ? 3 : activeIndex;

  const codeLines = [
    'for (let i = 0; i < arr.length; i++) {',
    '  if (arr[i] === target) {',
    '    return i;',
    '  }',
    '}',
  ];

  return (
    <div
      style={{
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        gap: 28,
      }}
    >
      <ArrayVisual
        activeIndex={activeIndex}
        matchedIndex={matchedIndex}
        checkedUpTo={checkedUpTo}
      />

      {/* Comparison Status Pill */}
      <div
        style={{
          padding: '16px 24px',
          borderRadius: 18,
          backgroundColor: isMatched
            ? 'rgba(198, 249, 50, 0.16)'
            : 'rgba(245, 158, 11, 0.16)',
          border: `2px solid ${isMatched ? COLORS.lime : COLORS.amber}`,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontFamily: 'monospace',
          fontSize: 24,
          fontWeight: 900,
        }}
      >
        <span style={{ color: '#FFFFFF' }}>
          arr[{activeIndex}] = {ARRAY_VALUES[activeIndex]}
        </span>
        <span style={{ color: isMatched ? COLORS.lime : COLORS.amber }}>
          {isMatched ? '=== 42 → RETURN 3 ✓' : `!== 42 (next)`}
        </span>
      </div>

      {/* Code Block */}
      <div
        style={{
          padding: '22px 24px',
          borderRadius: 22,
          backgroundColor: '#0B111E',
          border: '1.5px solid rgba(148, 163, 184, 0.25)',
          fontFamily: '"JetBrains Mono", ui-monospace, monospace',
          fontSize: 22,
          lineHeight: 1.55,
        }}
      >
        {codeLines.map((line, idx) => {
          const highlightCompare = !isMatched && idx === 1;
          const highlightReturn = isMatched && idx === 2;
          return (
            <div
              key={idx}
              style={{
                padding: '3px 10px',
                borderRadius: 8,
                backgroundColor: highlightReturn
                  ? 'rgba(198, 249, 50, 0.22)'
                  : highlightCompare
                    ? 'rgba(245, 158, 11, 0.2)'
                    : 'transparent',
                color: highlightReturn
                  ? COLORS.lime
                  : highlightCompare
                    ? '#FCD34D'
                    : '#E2E8F0',
                fontWeight: highlightReturn || highlightCompare ? 800 : 500,
                whiteSpace: 'pre',
              }}
            >
              {line}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 3: COMPLEXITY VERDICT                                                */
/* -------------------------------------------------------------------------- */
const Scene3Complexity: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pop = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 185, mass: 0.7 },
  });

  return (
    <div
      style={{
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        gap: 24,
        transform: `scale(${interpolate(pop, [0, 1], [0.9, 1])})`,
      }}
    >
      <div
        style={{
          padding: '34px 30px',
          borderRadius: 26,
          background:
            'linear-gradient(150deg, rgba(139, 92, 246, 0.22) 0%, rgba(15, 23, 42, 0.94) 100%)',
          border: `2px solid ${COLORS.lime}`,
          boxShadow: '0 0 38px rgba(198, 249, 50, 0.25)',
        }}
      >
        <div
          style={{
            fontSize: 22,
            fontWeight: 800,
            letterSpacing: '0.1em',
            color: COLORS.lime,
            marginBottom: 10,
          }}
        >
          TIME COMPLEXITY
        </div>
        <div style={{ fontSize: 64, fontWeight: 900, color: '#FFFFFF', fontFamily: 'monospace' }}>
          O(n)
        </div>
        <div style={{ fontSize: 24, color: '#CBD5E1', marginTop: 10, lineHeight: 1.35 }}>
          Checks up to all <strong style={{ color: '#FFF' }}>n</strong> elements in the worst case.
        </div>
      </div>

      <div
        style={{
          padding: '24px 30px',
          borderRadius: 22,
          backgroundColor: 'rgba(15, 23, 42, 0.88)',
          border: `1.5px solid ${COLORS.cyan}`,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <span style={{ fontSize: 24, fontWeight: 800, color: '#94A3B8' }}>
          Space Complexity
        </span>
        <span style={{ fontFamily: 'monospace', fontSize: 34, fontWeight: 900, color: COLORS.cyan }}>
          O(1)
        </span>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* MAIN COMPOSITION                                                           */
/* -------------------------------------------------------------------------- */
export const LinearSearchVideo: React.FC<LinearSearchVideoProps> = ({
  timings,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();

  const cues = timings.cues;
  const words = timings.words ?? [];

  const s1Start = cues.hook?.startFrame ?? 0;
  const s2Start = cues.brute?.startFrame ?? 112;
  const matchGlobal = cues.match?.startFrame ?? 336;
  const s3Start = cues.complexity?.startFrame ?? 442;

  const boundaries = [s1Start, s2Start, s3Start, durationInFrames];
  let sceneIndex = 0;
  for (let i = 0; i < 3; i++) {
    if (frame >= boundaries[i]) sceneIndex = i;
  }

  const segStart = boundaries[sceneIndex];
  const segEnd = boundaries[sceneIndex + 1];
  const sceneProgress =
    segEnd > segStart ? (frame - segStart) / (segEnd - segStart) : 0;

  const accentByScene = [COLORS.cyan, COLORS.amber, COLORS.lime];
  const activeAccent = accentByScene[sceneIndex];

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
      combineTokensWithinMilliseconds: 1050,
    }).pages;
  }, [words]);

  const currentTimeMs = (frame / fps) * 1000;
  const activePage = useMemo(() => {
    return (
      pages.find(
        (p) =>
          currentTimeMs >= p.startMs &&
          currentTimeMs <= p.startMs + p.durationMs + 150
      ) ?? null
    );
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
          background: `radial-gradient(circle at 48% 54%, ${activeAccent}22 0%, transparent 72%)`,
        }}
      />

      {/* Top 3-Segment Progress Bar */}
      <div
        style={{
          position: 'absolute',
          top: 48,
          left: 48,
          right: 90,
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: 10,
          zIndex: 30,
        }}
      >
        {Array.from({ length: 3 }).map((_, idx) => {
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

      {/* Karaoke Captions (top: 15%) */}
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
                (nextTok
                  ? currentTimeMs < nextTok.fromMs
                  : currentTimeMs <= tok.toMs + 150);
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
                    boxShadow: isSpoken
                      ? '0 0 22px rgba(198,249,50,0.45)'
                      : 'none',
                  }}
                >
                  {tok.text.trim()}
                </span>
              );
            })}
          </div>
        )}
      </div>

      {/* Main Stage (safe zones: left 48, right 90, bottom 185) */}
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
          <Scene2ScanAndMatch
            matchLocalFrame={Math.max(40, matchGlobal - s2Start)}
          />
        </Sequence>

        <Sequence from={s3Start} durationInFrames={Math.max(1, durationInFrames - s3Start)}>
          <Scene3Complexity />
        </Sequence>
      </div>
    </AbsoluteFill>
  );
};
