import React from 'react';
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

export interface AIElevatorPart1Props {
  timings: TimingsManifest;
}

const PALETTE = {
  bg: '#0B1020',
  text: '#FFFFFF',
  automation: '#FF8A3D',
  ai: '#36E3FF',
  red: '#EF4444',
  green: '#22C55E',
};

const SceneFrame: React.FC<{
  labLabel: string;
  accentColor: string;
  globalProgress: number;
  children: React.ReactNode;
}> = ({ labLabel, accentColor, globalProgress, children }) => {
  return (
    <AbsoluteFill
      style={{
        backgroundColor: PALETTE.bg,
        color: PALETTE.text,
        fontFamily:
          'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        overflow: 'hidden',
      }}
    >
      {/* Subtle radial glow */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(circle at 50% 48%, ${accentColor}20 0%, rgba(11, 16, 32, 0.94) 68%, #070B16 100%)`,
        }}
      />

      {/* Safe-zone container: >= 250px from top and bottom edges for all text */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          padding: '250px 52px 250px 52px',
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        {/* Top Lab Label */}
        <div>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 12,
              padding: '10px 22px',
              borderRadius: 999,
              backgroundColor: 'rgba(15, 23, 42, 0.85)',
              border: `1.5px solid ${accentColor}88`,
              marginBottom: 22,
            }}
          >
            <span
              style={{
                width: 11,
                height: 11,
                borderRadius: '50%',
                backgroundColor: accentColor,
                boxShadow: `0 0 12px ${accentColor}`,
              }}
            />
            <span
              style={{
                fontSize: 22,
                fontWeight: 800,
                letterSpacing: '0.12em',
                color: '#E2E8F0',
              }}
            >
              {labLabel}
            </span>
          </div>
        </div>

        {/* Center Stage */}
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            width: '100%',
          }}
        >
          {children}
        </div>
      </div>

      {/* Graphical Progress Bar (non-text, subtle bottom indicator) */}
      <div
        style={{
          position: 'absolute',
          left: 52,
          right: 52,
          bottom: 220,
          height: 6,
          borderRadius: 999,
          backgroundColor: 'rgba(148, 163, 184, 0.2)',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            width: `${Math.min(100, Math.max(0, globalProgress * 100))}%`,
            height: '100%',
            borderRadius: 999,
            background: `linear-gradient(90deg, ${PALETTE.automation} 0%, ${PALETTE.ai} 100%)`,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 01 / 03 • KNOWLEDGE LAB                                              */
/* -------------------------------------------------------------------------- */
const Scene1Knowledge: React.FC<{ s1bLocalFrame: number }> = ({ s1bLocalFrame }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headlineOpacity = interpolate(frame, [0, 12], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const card1Spring = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 165, mass: 0.75 },
  });

  const showNo = frame >= s1bLocalFrame;
  const noSlam = spring({
    frame: Math.max(0, frame - s1bLocalFrame),
    fps,
    config: { damping: 11, stiffness: 240, mass: 0.65 },
  });

  const card2Spring = spring({
    frame: Math.max(0, frame - s1bLocalFrame),
    fps,
    config: { damping: 16, stiffness: 165, mass: 0.75 },
  });

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        height: '100%',
      }}
    >
      {/* Top Headline + Slamming NO. */}
      <div>
        <h1
          style={{
            margin: 0,
            fontSize: 90,
            lineHeight: 1.04,
            fontWeight: 900,
            letterSpacing: '-0.03em',
            color: PALETTE.text,
            opacity: headlineOpacity,
          }}
        >
          IS YOUR ELEVATOR AI?
        </h1>

        {showNo && (
          <div
            style={{
              marginTop: 10,
              fontSize: 200,
              lineHeight: 0.92,
              fontWeight: 900,
              color: PALETTE.automation,
              textShadow: '0 0 42px rgba(255, 138, 61, 0.45)',
              transform: `scale(${interpolate(noSlam, [0, 1], [1.7, 1])})`,
              transformOrigin: 'left center',
            }}
          >
            NO.
          </div>
        )}
      </div>

      {/* NeonIconCard Stack */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 28,
          width: '100%',
        }}
      >
        {/* Card 1: Elevator */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 28,
            padding: '28px 32px',
            borderRadius: 28,
            backgroundColor: 'rgba(15, 23, 42, 0.85)',
            border: `2.5px solid ${PALETTE.automation}`,
            boxShadow: '0 0 36px rgba(255, 138, 61, 0.25)',
            transform: `translateY(${interpolate(card1Spring, [0, 1], [36, 0])}px) scale(${interpolate(card1Spring, [0, 1], [0.9, 1])})`,
          }}
        >
          <svg width="108" height="108" viewBox="0 0 108 108" fill="none">
            {/* Shaft rectangle */}
            <rect
              x="16"
              y="10"
              width="76"
              height="88"
              rx="10"
              stroke={PALETTE.automation}
              strokeWidth="4"
              fill="rgba(255, 138, 61, 0.08)"
            />
            {/* Floor display showing "5" */}
            <rect
              x="38"
              y="18"
              width="32"
              height="20"
              rx="4"
              fill="#0B1020"
              stroke={PALETTE.automation}
              strokeWidth="2.5"
            />
            <text
              x="54"
              y="33"
              textAnchor="middle"
              fill={PALETTE.automation}
              fontSize="15"
              fontWeight="900"
              fontFamily="monospace"
            >
              5
            </text>
            {/* Cabin box */}
            <rect
              x="28"
              y="46"
              width="52"
              height="44"
              rx="6"
              fill="rgba(255, 138, 61, 0.24)"
              stroke="#FFFFFF"
              strokeWidth="3"
            />
            <line x1="54" y1="46" x2="54" y2="90" stroke="#FFFFFF" strokeWidth="2" />
          </svg>

          <div>
            <div style={{ fontSize: 40, fontWeight: 900, color: PALETTE.text }}>
              Elevator
            </div>
            <div style={{ fontSize: 24, color: '#FDBA74', marginTop: 6 }}>
              Fixed rule: press 5 → go to floor 5
            </div>
          </div>
        </div>

        {/* Card 2: Face unlock / Chatbot */}
        {showNo && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 28,
              padding: '28px 32px',
              borderRadius: 28,
              backgroundColor: 'rgba(15, 23, 42, 0.85)',
              border: `2.5px solid ${PALETTE.ai}`,
              boxShadow: '0 0 36px rgba(54, 227, 255, 0.25)',
              transform: `translateY(${interpolate(card2Spring, [0, 1], [36, 0])}px) scale(${interpolate(card2Spring, [0, 1], [0.9, 1])})`,
            }}
          >
            {/* Brain / AI Chip Icon */}
            <svg width="108" height="108" viewBox="0 0 108 108" fill="none">
              <rect
                x="26"
                y="26"
                width="56"
                height="56"
                rx="12"
                stroke={PALETTE.ai}
                strokeWidth="4"
                fill="rgba(54, 227, 255, 0.14)"
              />
              <rect
                x="40"
                y="40"
                width="28"
                height="28"
                rx="6"
                stroke="#FFFFFF"
                strokeWidth="3"
              />
              {/* Chip pins */}
              <path
                d="M42 14V26M54 14V26M66 14V26M42 82V94M54 82V94M66 82V94M14 42H26M14 54H26M14 66H26M82 42H94M82 54H94M82 66H94"
                stroke={PALETTE.ai}
                strokeWidth="4"
                strokeLinecap="round"
              />
            </svg>

            <div>
              <div style={{ fontSize: 38, fontWeight: 900, color: PALETTE.text }}>
                Face unlock / Chatbot
              </div>
              <div style={{ fontSize: 24, color: '#A5F3FC', marginTop: 6 }}>
                Learns patterns from data
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 02 / 03 • DISCOVERY LAB                                              */
/* -------------------------------------------------------------------------- */
const Scene2Discovery: React.FC<{
  rightLocalFrame: number;
  highlightLocalFrame: number;
}> = ({ rightLocalFrame, highlightLocalFrame }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const leftEnter = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 165, mass: 0.75 },
  });

  const rightVisible = frame >= rightLocalFrame;
  const rightEnter = spring({
    frame: Math.max(0, frame - rightLocalFrame),
    fps,
    config: { damping: 16, stiffness: 165, mass: 0.75 },
  });

  const highlightActive = frame >= highlightLocalFrame;
  const highlightOpacity = interpolate(
    frame,
    [highlightLocalFrame, highlightLocalFrame + 10],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  // 3-step bar chart growth for AI learning loop
  const aiLocal = Math.max(0, frame - rightLocalFrame);
  const stepLevel = aiLocal >= 120 ? 3 : aiLocal >= 65 ? 2 : 1;
  const barHeights = [
    stepLevel >= 1 ? 52 : 18,
    stepLevel >= 2 ? 98 : 28,
    stepLevel >= 3 ? 148 : 34,
  ];

  // Animated data dots flowing into MODEL box
  const dotPhase = (aiLocal % 45) / 45;

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        height: '100%',
      }}
    >
      {/* Two-column CodeComparePanel */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 24,
          width: '100%',
          flex: 1,
          maxHeight: 920,
        }}
      >
        {/* Left Column: AUTOMATION */}
        <div
          style={{
            padding: '32px 24px',
            borderRadius: 26,
            backgroundColor: 'rgba(15, 23, 42, 0.88)',
            border: `2.5px solid ${PALETTE.automation}`,
            boxShadow: '0 0 36px rgba(255, 138, 61, 0.22)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            transform: `translateY(${interpolate(leftEnter, [0, 1], [32, 0])}px)`,
            overflow: 'hidden',
          }}
        >
          <div>
            <div
              style={{
                fontSize: 34,
                fontWeight: 900,
                color: PALETTE.automation,
                letterSpacing: '0.04em',
                marginBottom: 34,
              }}
            >
              AUTOMATION
            </div>

            <div
              style={{
                fontFamily: '"JetBrains Mono", ui-monospace, monospace',
                fontSize: 26,
                lineHeight: 1.55,
                color: '#FFFFFF',
                display: 'flex',
                flexDirection: 'column',
                gap: 18,
              }}
            >
              <div
                style={{
                  padding: '14px 12px',
                  borderRadius: 12,
                  backgroundColor: highlightActive
                    ? `rgba(255, 138, 61, ${0.28 * highlightOpacity})`
                    : 'rgba(255, 255, 255, 0.04)',
                  border: highlightActive
                    ? `2px solid rgba(255, 138, 61, ${highlightOpacity})`
                    : '2px solid transparent',
                  wordBreak: 'break-word',
                }}
              >
                if (button === 5) &#123;{'\n'}  goTo(5);{'\n'}&#125;
              </div>

              <div style={{ color: '#94A3B8', fontSize: 22 }}>
                // same input → same output, always
              </div>
            </div>
          </div>

          <div
            style={{
              padding: '14px 16px',
              borderRadius: 14,
              backgroundColor: 'rgba(255, 138, 61, 0.14)',
              fontSize: 22,
              fontWeight: 700,
              color: '#FED7AA',
            }}
          >
            Deterministic • 0 learning
          </div>
        </div>

        {/* Right Column: AI */}
        <div
          style={{
            padding: '32px 24px',
            borderRadius: 26,
            backgroundColor: 'rgba(15, 23, 42, 0.88)',
            border: `2.5px solid ${PALETTE.ai}`,
            boxShadow: '0 0 36px rgba(54, 227, 255, 0.22)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            opacity: rightVisible ? interpolate(rightEnter, [0, 1], [0, 1]) : 0.18,
            transform: `translateY(${rightVisible ? interpolate(rightEnter, [0, 1], [36, 0]) : 20}px)`,
            overflow: 'hidden',
          }}
        >
          <div>
            <div
              style={{
                fontSize: 34,
                fontWeight: 900,
                color: PALETTE.ai,
                letterSpacing: '0.04em',
                marginBottom: 28,
              }}
            >
              AI
            </div>

            {/* Learning Loop: Data dots -> MODEL box + 3-step Bar Chart */}
            <div
              style={{
                padding: '20px 14px',
                borderRadius: 18,
                backgroundColor: '#070B16',
                border: '1.5px solid rgba(54, 227, 255, 0.35)',
                display: 'flex',
                flexDirection: 'column',
                gap: 24,
              }}
            >
              {/* Data dots flowing into MODEL */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ position: 'relative', width: 140, height: 48 }}>
                  {[0, 0.33, 0.66].map((offset, idx) => {
                    const p = (dotPhase + offset) % 1;
                    return (
                      <div
                        key={idx}
                        style={{
                          position: 'absolute',
                          left: p * 116,
                          top: 16 + Math.sin(p * Math.PI * 2 + idx) * 8,
                          width: 14,
                          height: 14,
                          borderRadius: '50%',
                          backgroundColor: PALETTE.ai,
                          boxShadow: `0 0 12px ${PALETTE.ai}`,
                        }}
                      />
                    );
                  })}
                </div>

                <div
                  style={{
                    padding: '14px 18px',
                    borderRadius: 12,
                    backgroundColor: 'rgba(54, 227, 255, 0.2)',
                    border: `2px solid ${PALETTE.ai}`,
                    fontFamily: 'monospace',
                    fontSize: 22,
                    fontWeight: 900,
                    color: '#FFFFFF',
                  }}
                >
                  MODEL
                </div>
              </div>

              {/* 3-Step Growing Bar Chart */}
              <div>
                <div
                  style={{
                    fontSize: 18,
                    fontFamily: 'monospace',
                    color: '#A5F3FC',
                    marginBottom: 10,
                  }}
                >
                  Accuracy improves ({stepLevel}/3)
                </div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'flex-end',
                    gap: 16,
                    height: 155,
                    padding: '0 12px',
                    borderBottom: '2px solid rgba(148, 163, 184, 0.35)',
                  }}
                >
                  {barHeights.map((h, i) => (
                    <div
                      key={i}
                      style={{
                        flex: 1,
                        height: h,
                        borderRadius: '8px 8px 0 0',
                        backgroundColor:
                          i < stepLevel ? PALETTE.ai : 'rgba(54, 227, 255, 0.25)',
                        boxShadow:
                          i < stepLevel ? '0 0 18px rgba(54,227,255,0.4)' : 'none',
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div
            style={{
              padding: '14px 16px',
              borderRadius: 14,
              backgroundColor: 'rgba(54, 227, 255, 0.14)',
              fontSize: 22,
              fontWeight: 700,
              color: '#CFFAFE',
            }}
          >
            Face unlock gets better with more data
          </div>
        </div>
      </div>

      {/* Bottom Summary Text at s2_highlight */}
      {highlightActive && (
        <div
          style={{
            marginTop: 28,
            fontSize: 60,
            lineHeight: 1.18,
            fontWeight: 900,
            color: PALETTE.text,
            textAlign: 'center',
            opacity: highlightOpacity,
          }}
        >
          Automation: fixed rules &nbsp;|&nbsp; AI: learns from examples
        </div>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 03 / 03 • CONCEPT LAB                                                */
/* -------------------------------------------------------------------------- */
const Scene3Concept: React.FC<{ s3bLocalFrame: number }> = ({ s3bLocalFrame }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const rows = [
    { name: 'Elevator', isAi: false, delay: 0 },
    { name: 'Face unlock', isAi: true, delay: 15 },
    { name: 'Chatbot', isAi: true, delay: 30 },
  ];

  const showOutro = frame >= s3bLocalFrame;
  const outroSpring = spring({
    frame: Math.max(0, frame - s3bLocalFrame),
    fps,
    config: { damping: 16, stiffness: 170, mass: 0.75 },
  });

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        height: '100%',
      }}
    >
      {/* ConceptCard: Does it get better with data? */}
      <div
        style={{
          padding: '34px 32px',
          borderRadius: 28,
          backgroundColor: 'rgba(15, 23, 42, 0.88)',
          border: '2px solid rgba(148, 163, 184, 0.3)',
          boxShadow: '0 20px 50px rgba(0, 0, 0, 0.45)',
        }}
      >
        <div
          style={{
            fontSize: 42,
            fontWeight: 900,
            color: PALETTE.text,
            marginBottom: 28,
          }}
        >
          Does it get better with data?
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {rows.map((r) => {
            const slide = spring({
              frame: Math.max(0, frame - r.delay),
              fps,
              config: { damping: 16, stiffness: 170, mass: 0.75 },
            });
            const drawProgress = interpolate(
              frame,
              [r.delay + 8, r.delay + 26],
              [0, 1],
              { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
            );
            const dashOffset = interpolate(drawProgress, [0, 1], [60, 0]);

            return (
              <div
                key={r.name}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '20px 26px',
                  borderRadius: 20,
                  backgroundColor: 'rgba(11, 16, 32, 0.9)',
                  border: `2px solid ${r.isAi ? PALETTE.green : PALETTE.red}`,
                  transform: `translateX(${interpolate(slide, [0, 1], [-90, 0])}px)`,
                  opacity: interpolate(slide, [0, 1], [0, 1]),
                }}
              >
                <span style={{ fontSize: 36, fontWeight: 800, color: PALETTE.text }}>
                  {r.name}
                </span>

                <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
                  {r.isAi ? (
                    <path
                      d="M10 25L20 35L38 14"
                      stroke={PALETTE.green}
                      strokeWidth="5.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeDasharray="60"
                      strokeDashoffset={dashOffset}
                    />
                  ) : (
                    <>
                      <path
                        d="M12 12L36 36"
                        stroke={PALETTE.red}
                        strokeWidth="5.5"
                        strokeLinecap="round"
                        strokeDasharray="60"
                        strokeDashoffset={dashOffset}
                      />
                      <path
                        d="M36 12L12 36"
                        stroke={PALETTE.red}
                        strokeWidth="5.5"
                        strokeLinecap="round"
                        strokeDasharray="60"
                        strokeDashoffset={dashOffset}
                      />
                    </>
                  )}
                </svg>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Verdict & CTA */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 20,
          opacity: showOutro ? interpolate(outroSpring, [0, 1], [0, 1]) : 0,
          transform: `translateY(${showOutro ? interpolate(outroSpring, [0, 1], [28, 0]) : 24}px)`,
        }}
      >
        <div>
          <div
            style={{
              fontSize: 80,
              lineHeight: 1.06,
              letterSpacing: '-0.03em',
              fontWeight: 900,
              color: PALETTE.automation,
            }}
          >
            Automation follows rules.
          </div>
          <div
            style={{
              fontSize: 80,
              lineHeight: 1.06,
              letterSpacing: '-0.03em',
              fontWeight: 900,
              color: PALETTE.ai,
              marginTop: 8,
            }}
          >
            AI learns from data.
          </div>
        </div>

        <div
          style={{
            fontSize: 50,
            fontWeight: 800,
            color: PALETTE.text,
            lineHeight: 1.2,
          }}
        >
          Comment one device you think is AI 👇
        </div>

        <div
          style={{
            fontSize: 26,
            fontWeight: 700,
            letterSpacing: '0.1em',
            color: '#94A3B8',
          }}
        >
          @YOURHANDLE
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* MAIN COMPOSITION                                                           */
/* -------------------------------------------------------------------------- */
export const AIElevatorPart1Video: React.FC<AIElevatorPart1Props> = ({
  timings,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const cues = timings.cues;
  const s1Start = cues.s1_a?.startFrame ?? 0;
  const s1bFrame = cues.s1_b?.startFrame ?? 138;
  const s2Start = cues.s2_left?.startFrame ?? 351;
  const s2RightFrame = cues.s2_right?.startFrame ?? 500;
  const s2HighlightFrame = cues.s2_highlight?.startFrame ?? 730;
  const s3Start = cues.s3_a?.startFrame ?? 906;
  const s3bFrame = cues.s3_b?.startFrame ?? 1093;

  const globalProgress = durationInFrames > 0 ? frame / durationInFrames : 0;

  return (
    <>
      <AudioTrack audioFile={timings.audioFile} />

      <Sequence from={s1Start} durationInFrames={Math.max(1, s2Start - s1Start)}>
        <SceneFrame
          labLabel="01 / 03 • KNOWLEDGE LAB"
          accentColor={PALETTE.automation}
          globalProgress={globalProgress}
        >
          <Scene1Knowledge s1bLocalFrame={Math.max(1, s1bFrame - s1Start)} />
        </SceneFrame>
      </Sequence>

      <Sequence from={s2Start} durationInFrames={Math.max(1, s3Start - s2Start)}>
        <SceneFrame
          labLabel="02 / 03 • DISCOVERY LAB"
          accentColor={PALETTE.ai}
          globalProgress={globalProgress}
        >
          <Scene2Discovery
            rightLocalFrame={Math.max(1, s2RightFrame - s2Start)}
            highlightLocalFrame={Math.max(1, s2HighlightFrame - s2Start)}
          />
        </SceneFrame>
      </Sequence>

      <Sequence
        from={s3Start}
        durationInFrames={Math.max(1, durationInFrames - s3Start)}
      >
        <SceneFrame
          labLabel="03 / 03 • CONCEPT LAB"
          accentColor={PALETTE.ai}
          globalProgress={globalProgress}
        >
          <Scene3Concept s3bLocalFrame={Math.max(1, s3bFrame - s3Start)} />
        </SceneFrame>
      </Sequence>
    </>
  );
};
