import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export interface CodeCardSpec {
  label: string;
  lines: string[];
  highlightLineIndices?: number[];
  enterFrame?: number;
  highlightFrame?: number;
  dimmedBeforeHighlight?: boolean;
}

export interface CodeComparePanelProps {
  left: CodeCardSpec;
  right: CodeCardSpec;
}

const SingleCodeCard: React.FC<{
  spec: CodeCardSpec;
  side: 'left' | 'right';
}> = ({ spec }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enterFrame = spec.enterFrame ?? 0;
  const localEnter = Math.max(0, frame - enterFrame);
  const enterSpring = spring({
    frame: localEnter,
    fps,
    config: { damping: 18, stiffness: 150, mass: 0.8 },
  });

  const isVisible = frame >= enterFrame;
  const highlightActive =
    spec.highlightFrame !== undefined &&
    frame >= spec.highlightFrame &&
    (spec.highlightLineIndices?.length ?? 0) > 0;

  const highlightOpacity =
    spec.highlightFrame !== undefined
      ? interpolate(frame, [spec.highlightFrame, spec.highlightFrame + 8], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 0;

  const cardOpacity = isVisible
    ? interpolate(localEnter, [0, 8], [0, 1], { extrapolateRight: 'clamp' })
    : 0.22;

  const highlightSet = new Set(spec.highlightLineIndices ?? []);

  return (
    <div
      style={{
        flex: 1,
        minHeight: 620,
        borderRadius: 28,
        padding: '38px 30px',
        background:
          'linear-gradient(165deg, rgba(24, 34, 54, 0.88) 0%, rgba(11, 17, 30, 0.92) 100%)',
        border: '1.5px solid rgba(148, 163, 184, 0.28)',
        boxShadow: '0 24px 60px rgba(0, 0, 0, 0.45)',
        opacity: cardOpacity,
        transform: `translateY(${isVisible ? interpolate(enterSpring, [0, 1], [28, 0]) : 16}px)`,
        display: 'flex',
        flexDirection: 'column',
        boxSizing: 'border-box',
      }}
    >
      <div
        style={{
          fontSize: 44,
          fontWeight: 700,
          color: '#cbd5e1',
          marginBottom: 42,
          letterSpacing: '0.02em',
        }}
      >
        {spec.label}
      </div>

      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
          fontFamily: '"JetBrains Mono", "Fira Code", ui-monospace, SFMono-Regular, monospace',
          fontSize: 27,
          lineHeight: 1.45,
          color: '#e2e8f0',
        }}
      >
        {spec.lines.map((line, idx) => {
          const isHighlighted = highlightActive && highlightSet.has(idx);
          return (
            <div
              key={idx}
              style={{
                position: 'relative',
                padding: isHighlighted ? '18px 14px' : '4px 14px',
                borderRadius: 10,
                backgroundColor: isHighlighted
                  ? `rgba(161, 98, 7, ${0.42 * highlightOpacity})`
                  : 'transparent',
                border: isHighlighted
                  ? `1.5px solid rgba(250, 204, 21, ${0.75 * highlightOpacity})`
                  : '1.5px solid transparent',
                boxShadow: isHighlighted
                  ? `0 0 28px rgba(234, 179, 8, ${0.28 * highlightOpacity})`
                  : 'none',
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word',
                color: line.trim().startsWith('<') || line.includes(':') ? '#f8fafc' : '#94a3b8',
              }}
            >
              {line || ' '}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const CodeComparePanel: React.FC<CodeComparePanelProps> = ({ left, right }) => {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'row',
        gap: 28,
        width: '100%',
        alignItems: 'stretch',
      }}
    >
      <SingleCodeCard spec={left} side="left" />
      <SingleCodeCard spec={right} side="right" />
    </div>
  );
};
