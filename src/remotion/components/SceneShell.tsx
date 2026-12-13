import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

export type GlowTone = 'teal' | 'cyan' | 'purple' | 'emerald' | 'amber';

const GLOW_PALETTES: Record<GlowTone, { primary: string; secondary: string; dot: string }> = {
  teal: {
    primary: 'rgba(13, 148, 136, 0.28)',
    secondary: 'rgba(6, 182, 212, 0.14)',
    dot: '#22d3ee',
  },
  cyan: {
    primary: 'rgba(8, 145, 178, 0.28)',
    secondary: 'rgba(59, 130, 246, 0.14)',
    dot: '#38bdf8',
  },
  purple: {
    primary: 'rgba(124, 58, 237, 0.26)',
    secondary: 'rgba(219, 39, 119, 0.12)',
    dot: '#c084fc',
  },
  emerald: {
    primary: 'rgba(16, 185, 129, 0.24)',
    secondary: 'rgba(6, 182, 212, 0.12)',
    dot: '#34d399',
  },
  amber: {
    primary: 'rgba(217, 119, 6, 0.24)',
    secondary: 'rgba(244, 63, 94, 0.12)',
    dot: '#fbbf24',
  },
};

export interface SceneShellProps {
  badgeText: string; // e.g. "01 / 03 • KNOWLEDGE LAB"
  title: string;
  glowTone?: GlowTone;
  leftTabLabel: string;
  rightTabLabel: string;
  activeTab: 'left' | 'right';
  insightText: string;
  globalProgress: number; // 0 to 1 across entire video
  sceneStartFrame?: number;
  children: React.ReactNode;
}

export const SceneShell: React.FC<SceneShellProps> = ({
  badgeText,
  title,
  glowTone = 'teal',
  leftTabLabel,
  rightTabLabel,
  activeTab,
  insightText,
  globalProgress,
  sceneStartFrame = 0,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const localFrame = Math.max(0, frame - sceneStartFrame);

  const palette = GLOW_PALETTES[glowTone];

  const headerEnter = spring({
    frame: localFrame,
    fps,
    config: { damping: 20, stiffness: 160, mass: 0.8 },
  });

  const titleOpacity = interpolate(localFrame, [0, 10], [0, 1], {
    extrapolateRight: 'clamp',
  });
  const titleY = interpolate(headerEnter, [0, 1], [18, 0]);

  const pulse = 1 + 0.04 * Math.sin((frame / fps) * Math.PI * 1.2);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#050911',
        color: '#f8fafc',
        fontFamily:
          'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        overflow: 'hidden',
      }}
    >
      {/* Subtle dark ambient radial glow */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(circle at 50% 48%, ${palette.primary} 0%, ${palette.secondary} 32%, rgba(5, 9, 17, 0.96) 72%, #04070d 100%)`,
          transform: `scale(${pulse})`,
        }}
      />

      {/* Subtle grid texture */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.015) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.015) 1px, transparent 1px)',
          backgroundSize: '64px 64px',
          opacity: 0.5,
        }}
      />

      {/* Main vertical layout container */}
      <div
        style={{
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          height: '100%',
          width: '100%',
          padding: '72px 56px 56px 56px',
          boxSizing: 'border-box',
        }}
      >
        {/* Top Lab Pill + Title */}
        <div
          style={{
            opacity: titleOpacity,
            transform: `translateY(${titleY}px)`,
          }}
        >
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 12,
              padding: '10px 22px',
              borderRadius: 999,
              backgroundColor: 'rgba(15, 23, 42, 0.72)',
              border: '1px solid rgba(148, 163, 184, 0.2)',
              boxShadow: '0 8px 24px rgba(0,0,0,0.35)',
              marginBottom: 28,
            }}
          >
            <span
              style={{
                width: 11,
                height: 11,
                borderRadius: '50%',
                backgroundColor: palette.dot,
                boxShadow: `0 0 12px ${palette.dot}`,
                display: 'inline-block',
              }}
            />
            <span
              style={{
                fontSize: 22,
                fontWeight: 700,
                letterSpacing: '0.14em',
                color: '#cbd5e1',
                textTransform: 'uppercase',
              }}
            >
              {badgeText}
            </span>
          </div>

          <h1
            style={{
              margin: 0,
              fontSize: 80,
              lineHeight: 1.06,
              fontWeight: 800,
              letterSpacing: '-0.025em',
              color: '#ffffff',
            }}
          >
            {title}
          </h1>
        </div>

        {/* Center Visual Stage */}
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            width: '100%',
            position: 'relative',
          }}
        >
          {children}
        </div>

        {/* Bottom Dual-Tab HUD + Insight Bar + Global Progress */}
        <div style={{ width: '100%' }}>
          {/* Two-column comparison tabs */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: 24,
              marginBottom: 20,
            }}
          >
            {[
              { key: 'left' as const, label: leftTabLabel },
              { key: 'right' as const, label: rightTabLabel },
            ].map((tab) => {
              const isActive = activeTab === tab.key;
              return (
                <div key={tab.key} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <div
                    style={{
                      height: 4,
                      width: '100%',
                      borderRadius: 999,
                      background: isActive
                        ? 'linear-gradient(90deg, #e2e8f0 0%, #38bdf8 100%)'
                        : 'rgba(148, 163, 184, 0.22)',
                      boxShadow: isActive ? '0 0 14px rgba(56, 189, 248, 0.45)' : 'none',
                    }}
                  />
                  <span
                    style={{
                      fontSize: 34,
                      fontWeight: isActive ? 700 : 500,
                      color: isActive ? '#f8fafc' : '#64748b',
                      letterSpacing: '-0.01em',
                    }}
                  >
                    {tab.label}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Insight caption bar */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 16,
              padding: '20px 26px',
              borderRadius: 18,
              backgroundColor: 'rgba(15, 23, 42, 0.78)',
              border: '1px solid rgba(148, 163, 184, 0.18)',
              marginBottom: 22,
            }}
          >
            <span style={{ fontSize: 28 }}>💡</span>
            <span
              style={{
                fontSize: 28,
                fontWeight: 500,
                color: '#cbd5e1',
                letterSpacing: '0.005em',
              }}
            >
              {insightText}
            </span>
          </div>

          {/* Global Progress Bar */}
          <div
            style={{
              width: '100%',
              height: 7,
              borderRadius: 999,
              backgroundColor: 'rgba(148, 163, 184, 0.16)',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${Math.min(100, Math.max(0, globalProgress * 100))}%`,
                height: '100%',
                borderRadius: 999,
                background: 'linear-gradient(90deg, #38bdf8 0%, #a855f7 55%, #ec4899 100%)',
              }}
            />
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
