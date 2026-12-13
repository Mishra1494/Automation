import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import type { NeonAccent } from './NeonIconCard';

const CARD_ACCENTS: Record<NeonAccent, { border: string; badge: string; glow: string }> = {
  cyan: {
    border: 'rgba(56, 189, 248, 0.45)',
    badge: '#38bdf8',
    glow: 'rgba(56, 189, 248, 0.16)',
  },
  pink: {
    border: 'rgba(244, 114, 182, 0.45)',
    badge: '#f472b6',
    glow: 'rgba(244, 114, 182, 0.16)',
  },
  purple: {
    border: 'rgba(192, 132, 252, 0.45)',
    badge: '#c084fc',
    glow: 'rgba(192, 132, 252, 0.16)',
  },
  amber: {
    border: 'rgba(251, 191, 36, 0.45)',
    badge: '#fbbf24',
    glow: 'rgba(251, 191, 36, 0.16)',
  },
};

export interface ConceptCardProps {
  heading: string;
  body: string;
  accent?: NeonAccent;
  enterFrame?: number;
}

export const ConceptCard: React.FC<ConceptCardProps> = ({
  heading,
  body,
  accent = 'cyan',
  enterFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (frame < enterFrame) return null;

  const localFrame = frame - enterFrame;
  const enter = spring({
    frame: localFrame,
    fps,
    config: { damping: 18, stiffness: 150, mass: 0.8 },
  });
  const opacity = interpolate(localFrame, [0, 8], [0, 1], { extrapolateRight: 'clamp' });
  const theme = CARD_ACCENTS[accent];

  return (
    <div
      style={{
        width: '100%',
        padding: '34px 36px',
        borderRadius: 24,
        background:
          'linear-gradient(145deg, rgba(20, 29, 48, 0.88) 0%, rgba(10, 15, 28, 0.92) 100%)',
        border: `1.5px solid ${theme.border}`,
        boxShadow: `0 18px 44px rgba(0,0,0,0.4), 0 0 28px ${theme.glow}`,
        opacity,
        transform: `translateY(${interpolate(enter, [0, 1], [28, 0])}px)`,
        boxSizing: 'border-box',
      }}
    >
      <div
        style={{
          fontSize: 34,
          fontWeight: 700,
          color: theme.badge,
          marginBottom: 12,
          letterSpacing: '-0.01em',
        }}
      >
        {heading}
      </div>
      <div
        style={{
          fontSize: 30,
          lineHeight: 1.4,
          color: '#e2e8f0',
        }}
      >
        {body}
      </div>
    </div>
  );
};
