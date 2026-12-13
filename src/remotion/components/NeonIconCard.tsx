import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export type NeonAccent = 'cyan' | 'pink' | 'purple' | 'amber';

const ACCENT_MAP: Record<
  NeonAccent,
  { border: string; icon: string; glow: string; bg: string }
> = {
  cyan: {
    border: 'rgba(34, 211, 238, 0.65)',
    icon: '#22d3ee',
    glow: 'rgba(34, 211, 238, 0.25)',
    bg: 'rgba(12, 22, 38, 0.72)',
  },
  pink: {
    border: 'rgba(244, 114, 182, 0.68)',
    icon: '#22d3ee',
    glow: 'rgba(244, 114, 182, 0.26)',
    bg: 'rgba(18, 18, 36, 0.74)',
  },
  purple: {
    border: 'rgba(192, 132, 252, 0.68)',
    icon: '#c084fc',
    glow: 'rgba(168, 85, 247, 0.28)',
    bg: 'rgba(20, 16, 40, 0.74)',
  },
  amber: {
    border: 'rgba(251, 191, 36, 0.68)',
    icon: '#fbbf24',
    glow: 'rgba(251, 191, 36, 0.24)',
    bg: 'rgba(30, 24, 14, 0.72)',
  },
};

export interface NeonIconCardProps {
  label: string;
  accent?: NeonAccent;
  enterFrame?: number;
  emphasized?: boolean;
  scale?: number;
  iconType?: 'document' | 'code' | 'database' | 'server';
}

export const NeonIconCard: React.FC<NeonIconCardProps> = ({
  label,
  accent = 'pink',
  enterFrame = 0,
  emphasized = true,
  scale = 1,
  iconType = 'document',
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const localFrame = Math.max(0, frame - enterFrame);
  const visible = frame >= enterFrame;
  if (!visible) return null;

  const pop = spring({
    frame: localFrame,
    fps,
    config: { damping: 16, stiffness: 150, mass: 0.75 },
  });

  const opacity = interpolate(localFrame, [0, 8], [0, emphasized ? 1 : 0.48], {
    extrapolateRight: 'clamp',
  });

  const palette = ACCENT_MAP[accent];
  const floatY = Math.sin(((frame - enterFrame) / fps) * 2.1) * 5;

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 18,
        opacity,
        transform: `translateY(${interpolate(pop, [0, 1], [32, 0]) + floatY}px) scale(${interpolate(pop, [0, 1], [0.82, scale])})`,
      }}
    >
      <div
        style={{
          width: 224,
          height: 170,
          borderRadius: 30,
          border: `3px solid ${palette.border}`,
          backgroundColor: palette.bg,
          boxShadow: emphasized
            ? `0 0 42px ${palette.glow}, inset 0 0 24px rgba(255,255,255,0.04)`
            : '0 8px 24px rgba(0,0,0,0.4)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {iconType === 'document' && (
          <svg width="88" height="88" viewBox="0 0 24 24" fill="none">
            <path
              d="M14 2H7a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7l-5-5z"
              stroke={palette.icon}
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M14 2v5h5M9 13h6M9 17h4"
              stroke={palette.icon}
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
        {iconType === 'code' && (
          <svg width="88" height="88" viewBox="0 0 24 24" fill="none">
            <path
              d="m8 9-4 3 4 3M16 9l4 3-4 3M13.5 6l-3 12"
              stroke={palette.icon}
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
        {iconType === 'database' && (
          <svg width="88" height="88" viewBox="0 0 24 24" fill="none">
            <ellipse cx="12" cy="5" rx="7" ry="3" stroke={palette.icon} strokeWidth="1.8" />
            <path
              d="M5 5v14c0 1.66 3.13 3 7 3s7-1.34 7-3V5"
              stroke={palette.icon}
              strokeWidth="1.8"
            />
            <path
              d="M5 12c0 1.66 3.13 3 7 3s7-1.34 7-3"
              stroke={palette.icon}
              strokeWidth="1.8"
            />
          </svg>
        )}
        {iconType === 'server' && (
          <svg width="88" height="88" viewBox="0 0 24 24" fill="none">
            <rect
              x="3"
              y="4"
              width="18"
              height="6"
              rx="2"
              stroke={palette.icon}
              strokeWidth="1.8"
            />
            <rect
              x="3"
              y="14"
              width="18"
              height="6"
              rx="2"
              stroke={palette.icon}
              strokeWidth="1.8"
            />
            <circle cx="7" cy="7" r="1" fill={palette.icon} />
            <circle cx="7" cy="17" r="1" fill={palette.icon} />
          </svg>
        )}
      </div>

      <span
        style={{
          fontSize: 34,
          fontWeight: 700,
          letterSpacing: '0.08em',
          color: emphasized ? '#f1f5f9' : '#94a3b8',
        }}
      >
        {label}
      </span>
    </div>
  );
};
