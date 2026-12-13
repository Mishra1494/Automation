import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export const RAG_COLORS = {
  bg: '#0a0a0a',
  cardBg: '#11141B',
  border: 'rgba(255, 255, 255, 0.22)',
  borderStrong: 'rgba(255, 255, 255, 0.65)',
  white: '#FFFFFF',
  muted: '#9CA3AF',
  dim: '#6B7280',
  blue: '#2F7BFF',
  blueSoft: 'rgba(47, 123, 255, 0.16)',
  blueGlow: 'rgba(47, 123, 255, 0.45)',
} as const;

export const CLAMP = {
  extrapolateLeft: 'clamp' as const,
  extrapolateRight: 'clamp' as const,
};

export const FONT_SANS =
  'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
export const FONT_MONO =
  '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';

/* -------------------------------------------------------------------------- */
/* PERSISTENT CHROME (Header, Progress Bar, Short Caption, Safe Footer)       */
/* -------------------------------------------------------------------------- */
export interface RagChromeProps {
  captionText: string;
  captionKey: string;
  hideChromeText?: boolean;
  children: React.ReactNode;
}

export const RagChrome: React.FC<RagChromeProps> = ({
  captionText,
  captionKey,
  hideChromeText = false,
  children,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();

  const progressPct = interpolate(frame, [0, Math.max(1, durationInFrames - 1)], [0, 100], CLAMP);
  const captionPop = spring({
    frame,
    fps,
    config: { damping: 20, stiffness: 220, mass: 0.6 },
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: RAG_COLORS.bg,
        color: RAG_COLORS.white,
        fontFamily: FONT_SANS,
        overflow: 'hidden',
      }}
    >
      {/* Subtle Faint Technical Grid */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(rgba(255, 255, 255, 0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 0.03) 1px, transparent 1px)',
          backgroundSize: '44px 44px',
        }}
      />

      {/* Ambient Subtle Electric-Blue Glow */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(circle at 50% 48%, rgba(47, 123, 255, 0.13) 0%, rgba(47, 123, 255, 0.03) 45%, transparent 74%)',
        }}
      />

      {/* Top Safe Chrome (starts at y >= 126px, safely below 120px IG top bar) */}
      <div
        style={{
          position: 'absolute',
          top: 126,
          left: 36,
          right: 36,
          zIndex: 30,
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
        }}
      >
        <div
          style={{
            width: '100%',
            height: 4,
            borderRadius: 999,
            backgroundColor: 'rgba(255, 255, 255, 0.14)',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              width: `${progressPct}%`,
              height: '100%',
              backgroundColor: RAG_COLORS.blue,
              boxShadow: `0 0 12px ${RAG_COLORS.blue}`,
            }}
          />
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontFamily: FONT_MONO,
            fontSize: 28,
            fontWeight: 600,
            letterSpacing: '0.08em',
            color: RAG_COLORS.muted,
          }}
        >
          <span>SYSTEMS / EXPLAINED</span>
          <span>AI SYSTEMS · 03</span>
        </div>
      </div>

      {/* Center Stage (y: 230px to 1530px, cleanly bounded) */}
      <div
        style={{
          position: 'absolute',
          top: 230,
          bottom: 390,
          left: 36,
          right: 36,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 15,
        }}
      >
        {children}
      </div>

      {/* Single Bold Scene Caption under Visual (y ~ 1545px–1625px) */}
      {!hideChromeText && captionText.length > 0 && (
        <div
          key={captionKey}
          style={{
            position: 'absolute',
            bottom: 298,
            left: 36,
            right: 36,
            display: 'flex',
            justifyContent: 'center',
            zIndex: 25,
            opacity: interpolate(captionPop, [0, 1], [0.85, 1], CLAMP),
          }}
        >
          <div
            style={{
              padding: '12px 26px',
              borderRadius: 14,
              backgroundColor: 'rgba(17, 20, 27, 0.92)',
              border: '1.5px solid rgba(255, 255, 255, 0.16)',
              fontSize: 34,
              fontWeight: 800,
              color: RAG_COLORS.white,
              letterSpacing: '-0.015em',
              textAlign: 'center',
              lineHeight: 1.25,
            }}
          >
            {captionText}
          </div>
        </div>
      )}

      {/* Bottom Safe Footer (ends above bottom 220px IG UI gutter) */}
      <div
        style={{
          position: 'absolute',
          bottom: 232,
          left: 36,
          right: 36,
          zIndex: 30,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontFamily: FONT_MONO,
          fontSize: 28,
          fontWeight: 600,
          letterSpacing: '0.06em',
          color: RAG_COLORS.muted,
          borderTop: '1px solid rgba(255, 255, 255, 0.1)',
          paddingTop: 14,
        }}
      >
        <span>RAG / FINE-TUNING</span>
        <span style={{ color: RAG_COLORS.white, fontWeight: 700 }}>@mlexplainer</span>
        <span>03 / 60</span>
      </div>
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* DOCUMENT ICON                                                              */
/* -------------------------------------------------------------------------- */
export const DocumentIcon: React.FC<{
  label?: string;
  width?: number;
  height?: number;
  highlight?: boolean;
  opacity?: number;
}> = ({ label, width = 230, height = 290, highlight = false, opacity = 1 }) => {
  const stroke = highlight ? RAG_COLORS.blue : RAG_COLORS.white;
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 18,
        opacity,
      }}
    >
      <div
        style={{
          width,
          height,
          borderRadius: 20,
          backgroundColor: RAG_COLORS.cardBg,
          border: `2.5px solid ${stroke}`,
          boxShadow: highlight ? `0 0 32px ${RAG_COLORS.blueGlow}` : 'none',
          padding: '28px 24px',
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        {/* Top Folded Corner Notch */}
        <svg
          width={56}
          height={56}
          viewBox="0 0 56 56"
          style={{ position: 'absolute', top: -2, right: -2 }}
        >
          <polygon points="0,0 56,56 0,56" fill="#1E2430" stroke={stroke} strokeWidth={2.5} />
        </svg>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginTop: 28 }}>
          <div style={{ width: '58%', height: 10, borderRadius: 6, backgroundColor: stroke }} />
          <div style={{ width: '92%', height: 8, borderRadius: 6, backgroundColor: 'rgba(255,255,255,0.28)' }} />
          <div style={{ width: '84%', height: 8, borderRadius: 6, backgroundColor: 'rgba(255,255,255,0.28)' }} />
          <div style={{ width: '90%', height: 8, borderRadius: 6, backgroundColor: 'rgba(255,255,255,0.22)' }} />
          <div style={{ width: '72%', height: 8, borderRadius: 6, backgroundColor: 'rgba(255,255,255,0.22)' }} />
        </div>

        <div
          style={{
            fontFamily: FONT_MONO,
            fontSize: 28,
            fontWeight: 700,
            color: highlight ? RAG_COLORS.blue : RAG_COLORS.muted,
          }}
        >
          PDF
        </div>
      </div>

      {label && (
        <span
          style={{
            fontFamily: FONT_MONO,
            fontSize: 28,
            fontWeight: 700,
            color: RAG_COLORS.white,
          }}
        >
          {label}
        </span>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* PIPELINE BAR (Retrieve -> Add context -> Generate)                         */
/* -------------------------------------------------------------------------- */
export const PipelineBar: React.FC<{
  activeStep: 0 | 1 | 2 | -1;
  pulse?: number;
}> = ({ activeStep, pulse = 1 }) => {
  const steps = ['Retrieve', 'Add context', 'Generate'];
  return (
    <div
      style={{
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12,
        transform: `scale(${pulse})`,
      }}
    >
      {steps.map((step, idx) => {
        const isActive = idx === activeStep;
        return (
          <React.Fragment key={step}>
            <div
              style={{
                flex: 1,
                padding: '18px 12px',
                borderRadius: 999,
                textAlign: 'center',
                fontSize: 30,
                fontWeight: 800,
                backgroundColor: isActive ? RAG_COLORS.blue : RAG_COLORS.cardBg,
                border: `2px solid ${isActive ? RAG_COLORS.blue : RAG_COLORS.border}`,
                color: RAG_COLORS.white,
                boxShadow: isActive ? `0 0 28px ${RAG_COLORS.blueGlow}` : 'none',
              }}
            >
              {step}
            </div>
            {idx < steps.length - 1 && (
              <span style={{ fontSize: 32, fontWeight: 700, color: RAG_COLORS.muted }}>→</span>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* CHUNK BLOCK                                                                */
/* -------------------------------------------------------------------------- */
export const ChunkBlock: React.FC<{
  title: string;
  body?: string;
  highlighted?: boolean;
  dimmed?: boolean;
  compact?: boolean;
}> = ({ title, body, highlighted = false, dimmed = false, compact = false }) => (
  <div
    style={{
      width: '100%',
      padding: compact ? '16px 20px' : '22px 26px',
      borderRadius: 18,
      backgroundColor: highlighted ? RAG_COLORS.blueSoft : RAG_COLORS.cardBg,
      border: `2.5px solid ${highlighted ? RAG_COLORS.blue : RAG_COLORS.border}`,
      boxShadow: highlighted ? `0 0 32px ${RAG_COLORS.blueGlow}` : 'none',
      opacity: dimmed ? 0.35 : 1,
      display: 'flex',
      flexDirection: 'column',
      gap: 8,
    }}
  >
    <span
      style={{
        fontFamily: FONT_MONO,
        fontSize: 28,
        fontWeight: 700,
        color: highlighted ? RAG_COLORS.blue : RAG_COLORS.muted,
      }}
    >
      {title}
    </span>
    {body && (
      <span
        style={{
          fontSize: compact ? 28 : 32,
          fontWeight: 700,
          lineHeight: 1.28,
          color: RAG_COLORS.white,
        }}
      >
        {body}
      </span>
    )}
  </div>
);

/* -------------------------------------------------------------------------- */
/* QUERY BOX                                                                  */
/* -------------------------------------------------------------------------- */
export const QueryBox: React.FC<{
  typedText: string;
  showCursor?: boolean;
}> = ({ typedText, showCursor = true }) => (
  <div
    style={{
      width: '100%',
      padding: '20px 24px',
      borderRadius: 18,
      backgroundColor: RAG_COLORS.cardBg,
      border: `2.5px solid ${RAG_COLORS.blue}`,
      boxShadow: `0 0 26px ${RAG_COLORS.blueSoft}`,
      display: 'flex',
      alignItems: 'center',
      gap: 16,
    }}
  >
    <svg width={32} height={32} viewBox="0 0 24 24" fill="none">
      <circle cx="11" cy="11" r="7" stroke={RAG_COLORS.blue} strokeWidth="2.5" />
      <line x1="16.5" y1="16.5" x2="21" y2="21" stroke={RAG_COLORS.blue} strokeWidth="2.5" strokeLinecap="round" />
    </svg>
    <span style={{ fontFamily: FONT_MONO, fontSize: 32, fontWeight: 700, color: RAG_COLORS.white }}>
      {typedText}
      {showCursor && <span style={{ color: RAG_COLORS.blue }}>|</span>}
    </span>
  </div>
);

/* -------------------------------------------------------------------------- */
/* ANSWER BUBBLE                                                              */
/* -------------------------------------------------------------------------- */
export const AnswerBubble: React.FC<{
  label?: string;
  text: string;
  accent?: boolean;
  showCursor?: boolean;
}> = ({ label = 'AI ANSWER', text, accent = false, showCursor = false }) => (
  <div
    style={{
      width: '100%',
      padding: '26px 28px',
      borderRadius: 22,
      backgroundColor: accent ? RAG_COLORS.blueSoft : RAG_COLORS.cardBg,
      border: `2.5px solid ${accent ? RAG_COLORS.blue : RAG_COLORS.borderStrong}`,
      boxShadow: accent ? `0 0 34px ${RAG_COLORS.blueGlow}` : 'none',
      display: 'flex',
      flexDirection: 'column',
      gap: 12,
    }}
  >
    <span
      style={{
        fontFamily: FONT_MONO,
        fontSize: 28,
        fontWeight: 700,
        color: accent ? RAG_COLORS.blue : RAG_COLORS.muted,
      }}
    >
      {label}
    </span>
    <div style={{ fontSize: 36, fontWeight: 800, lineHeight: 1.3, color: RAG_COLORS.white }}>
      {text}
      {showCursor && <span style={{ color: RAG_COLORS.blue }}>|</span>}
    </div>
  </div>
);

/* -------------------------------------------------------------------------- */
/* SUBTLE 3D ISOMETRIC WIREFRAME CUBE (from VisualRefrence)                   */
/* -------------------------------------------------------------------------- */
export const WireframeCube: React.FC<{
  title: string;
  subtitle: string;
  highlight?: boolean;
}> = ({ title, subtitle, highlight = false }) => {
  const stroke = highlight ? RAG_COLORS.blue : 'rgba(255,255,255,0.42)';
  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: 220,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <svg
        viewBox="0 0 360 200"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
        }}
      >
        <rect x="24" y="42" width="276" height="142" fill="none" stroke={stroke} strokeWidth={2} />
        <rect
          x="60"
          y="16"
          width="276"
          height="142"
          fill="none"
          stroke={stroke}
          strokeWidth={1.5}
          opacity={0.45}
        />
        <line x1="24" y1="42" x2="60" y2="16" stroke={stroke} strokeWidth={1.6} />
        <line x1="300" y1="42" x2="336" y2="16" stroke={stroke} strokeWidth={1.6} />
        <line x1="24" y1="184" x2="60" y2="158" stroke={stroke} strokeWidth={1.6} />
        <line x1="300" y1="184" x2="336" y2="158" stroke={stroke} strokeWidth={1.6} />
      </svg>
      <div style={{ fontSize: 40, fontWeight: 900, color: RAG_COLORS.white, zIndex: 2 }}>
        {title}
      </div>
      <div style={{ fontFamily: FONT_MONO, fontSize: 28, fontWeight: 600, color: RAG_COLORS.muted, zIndex: 2 }}>
        {subtitle}
      </div>
    </div>
  );
};
