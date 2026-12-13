import React, { useMemo } from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import type { WordTiming } from '../../lib/types';

export const REEL_COLORS = {
  bg: '#0A0E17',
  orange: '#FF6B35',
  blue: '#3B82F6',
  purple: '#8B5CF6',
  lime: '#C6F932',
};

export type PipelineStep = 'download' | 'clip' | 'post' | 'all' | 'none';

export interface ReelChromeProps {
  sceneIndex: number; // 0 to 5
  sceneProgress: number; // 0 to 1 within current scene
  activeStep: PipelineStep;
  accentColor: string;
  words: WordTiming[];
  children: React.ReactNode;
}

interface WordGroup {
  words: WordTiming[];
  startFrame: number;
  endFrame: number;
}

function groupWordsIntoChunks(words: WordTiming[], chunkSize = 4): WordGroup[] {
  const groups: WordGroup[] = [];
  for (let i = 0; i < words.length; i += chunkSize) {
    const slice = words.slice(i, i + chunkSize);
    if (slice.length === 0) continue;
    groups.push({
      words: slice,
      startFrame: slice[0].startFrame,
      endFrame: slice[slice.length - 1].endFrame,
    });
  }
  return groups;
}

export const ReelChrome: React.FC<ReelChromeProps> = ({
  sceneIndex,
  sceneProgress,
  activeStep,
  accentColor,
  words,
  children,
}) => {
  const frame = useCurrentFrame();

  const wordGroups = useMemo(() => groupWordsIntoChunks(words, 4), [words]);

  const activeGroup = useMemo(() => {
    if (wordGroups.length === 0) return null;
    const exact = wordGroups.find(
      (g) => frame >= g.startFrame && frame <= g.endFrame + 4
    );
    if (exact) return exact;
    // Fallback to nearest preceding group if between pauses
    for (let i = wordGroups.length - 1; i >= 0; i--) {
      if (frame >= wordGroups[i].startFrame) {
        if (frame - wordGroups[i].endFrame <= 24) {
          return wordGroups[i];
        }
        break;
      }
    }
    return null;
  }, [wordGroups, frame]);

  const pipelineSteps: Array<{
    key: 'download' | 'clip' | 'post';
    label: string;
    color: string;
  }> = [
    { key: 'download', label: 'DOWNLOAD', color: REEL_COLORS.orange },
    { key: 'clip', label: 'CLIP', color: REEL_COLORS.blue },
    { key: 'post', label: 'POST', color: REEL_COLORS.purple },
  ];

  return (
    <AbsoluteFill
      style={{
        backgroundColor: REEL_COLORS.bg,
        color: '#F8FAFC',
        fontFamily:
          'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        overflow: 'hidden',
      }}
    >
      {/* 40px Faint Grid Background */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(rgba(255, 255, 255, 0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 0.04) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />

      {/* Subtle Ambient Radial Accent Glow */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(circle at 50% 52%, ${accentColor}26 0%, ${accentColor}0C 42%, transparent 74%)`,
        }}
      />

      {/* Top Segmented Story Progress Bar (6 segments) + Persistent Creator Header */}
      <div
        style={{
          position: 'absolute',
          top: 44,
          left: 44,
          right: 44,
          zIndex: 30,
        }}
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(6, 1fr)',
            gap: 10,
            marginBottom: 22,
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
                    backgroundColor:
                      idx === sceneIndex ? accentColor : '#F8FAFC',
                  }}
                />
              </div>
            );
          })}
        </div>

        {/* Persistent Creator Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div
              style={{
                width: 56,
                height: 56,
                borderRadius: 16,
                background: `linear-gradient(135deg, ${REEL_COLORS.orange} 0%, ${REEL_COLORS.purple} 100%)`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 900,
                fontSize: 24,
                color: '#0A0E17',
                boxShadow: `0 0 20px ${accentColor}44`,
                border: '2px solid rgba(255,255,255,0.22)',
              }}
            >
              YB
            </div>
            <div>
              <div
                style={{
                  fontSize: 25,
                  fontWeight: 800,
                  color: '#FFFFFF',
                  letterSpacing: '-0.01em',
                }}
              >
                Your Brand
              </div>
              <div
                style={{
                  fontSize: 17,
                  fontWeight: 700,
                  letterSpacing: '0.14em',
                  color: REEL_COLORS.lime,
                }}
              >
                AI &amp; TECH
              </div>
            </div>
          </div>

          <div
            style={{
              padding: '8px 18px',
              borderRadius: 999,
              backgroundColor: 'rgba(15, 23, 42, 0.78)',
              border: `1.5px solid ${accentColor}66`,
              fontSize: 18,
              fontWeight: 800,
              letterSpacing: '0.08em',
              color: '#E2E8F0',
            }}
          >
            0{sceneIndex + 1} / 06
          </div>
        </div>
      </div>

      {/* Dynamic Word-by-Word Karaoke Captions (top: 15%) */}
      <div
        style={{
          position: 'absolute',
          top: '15%',
          left: 44,
          right: 44,
          zIndex: 25,
          display: 'flex',
          justifyContent: 'center',
          pointerEvents: 'none',
        }}
      >
        {activeGroup && (
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              alignItems: 'center',
              gap: '10px 12px',
              padding: '16px 24px',
              borderRadius: 24,
              backgroundColor: 'rgba(10, 14, 23, 0.72)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              boxShadow: '0 16px 40px rgba(0, 0, 0, 0.48)',
              maxWidth: 960,
            }}
          >
            {activeGroup.words.map((w, idx) => {
              const nextWord = activeGroup.words[idx + 1];
              const isSpoken =
                frame >= w.startFrame &&
                (nextWord ? frame < nextWord.startFrame : frame <= w.endFrame + 4);
              const hasPassed = !isSpoken && frame > w.endFrame;
              const popScale = isSpoken
                ? interpolate(
                    frame - w.startFrame,
                    [0, 3],
                    [0.94, 1.06],
                    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
                  )
                : 1;
              return (
                <span
                  key={`${w.word}-${w.startFrame}-${idx}`}
                  style={{
                    display: 'inline-block',
                    padding: isSpoken ? '6px 16px' : '6px 6px',
                    borderRadius: 14,
                    backgroundColor: isSpoken ? REEL_COLORS.lime : 'transparent',
                    color: isSpoken
                      ? '#050911'
                      : hasPassed
                        ? '#FFFFFF'
                        : '#CBD5E1',
                    fontSize: 44,
                    fontWeight: 900,
                    lineHeight: 1.15,
                    letterSpacing: '-0.02em',
                    transform: `scale(${popScale})`,
                    boxShadow: isSpoken
                      ? '0 0 24px rgba(198, 249, 50, 0.45)'
                      : 'none',
                  }}
                >
                  {w.word}
                </span>
              );
            })}
          </div>
        )}
      </div>

      {/* Main Interactive Scene Stage */}
      <div
        style={{
          position: 'absolute',
          top: 470,
          bottom: 270,
          left: 44,
          right: 44,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 15,
        }}
      >
        {children}
      </div>

      {/* Persistent 3-Step Bottom Pipeline Pill (safely >= 180px above bottom edge) */}
      <div
        style={{
          position: 'absolute',
          bottom: 185,
          left: 44,
          right: 44,
          zIndex: 30,
          display: 'flex',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 14,
            padding: '14px 26px',
            borderRadius: 999,
            backgroundColor: 'rgba(15, 23, 42, 0.9)',
            border: '1.5px solid rgba(148, 163, 184, 0.25)',
            boxShadow: '0 14px 36px rgba(0, 0, 0, 0.55)',
          }}
        >
          {pipelineSteps.map((step, idx) => {
            const isActive =
              activeStep === 'all' || activeStep === step.key;
            return (
              <React.Fragment key={step.key}>
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '8px 16px',
                    borderRadius: 999,
                    backgroundColor: isActive
                      ? `${step.color}26`
                      : 'transparent',
                    border: isActive
                      ? `1.5px solid ${step.color}`
                      : '1.5px solid transparent',
                    boxShadow: isActive ? `0 0 18px ${step.color}44` : 'none',
                  }}
                >
                  <span
                    style={{
                      width: 11,
                      height: 11,
                      borderRadius: '50%',
                      backgroundColor: isActive ? step.color : '#475569',
                      boxShadow: isActive ? `0 0 10px ${step.color}` : 'none',
                    }}
                  />
                  <span
                    style={{
                      fontSize: 22,
                      fontWeight: 800,
                      letterSpacing: '0.08em',
                      color: isActive ? '#FFFFFF' : '#64748B',
                    }}
                  >
                    {step.label}
                  </span>
                </div>
                {idx < pipelineSteps.length - 1 && (
                  <span
                    style={{
                      fontSize: 22,
                      fontWeight: 800,
                      color: '#64748B',
                    }}
                  >
                    →
                  </span>
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};
