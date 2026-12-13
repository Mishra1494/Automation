import { createTikTokStyleCaptions, type Caption } from '@remotion/captions';
import React, { useMemo } from 'react';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import type { TimingsManifest } from '../../lib/types';
import { AudioTrack } from '../components/AudioTrack';

export interface AiVsAutomationEnglishProps {
  timings: TimingsManifest;
}

const COLORS = {
  bg: '#090D16',
  orange: '#FF8A3D',
  cyan: '#36E3FF',
  purple: '#8B5CF6',
  lime: '#C6F932',
  red: '#EF4444',
  green: '#22C55E',
};

const PillBadge: React.FC<{ label: string; color: string }> = ({ label, color }) => (
  <div
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 10,
      padding: '10px 20px',
      borderRadius: 999,
      backgroundColor: `${color}1F`,
      border: `1.5px solid ${color}`,
      marginBottom: 18,
    }}
  >
    <span style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: color }} />
    <span
      style={{
        fontSize: 20,
        fontWeight: 900,
        letterSpacing: '0.12em',
        color: '#FFFFFF',
      }}
    >
      {label}
    </span>
  </div>
);

/* -------------------------------------------------------------------------- */
/* SCENE 1: ELEVATOR CONTROL PANEL                                            */
/* -------------------------------------------------------------------------- */
const Scene1Panel: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pop = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 190, mass: 0.7 },
  });

  const activeBtn =
    frame >= 72 ? 5 : frame >= 36 ? 2 : frame >= 18 ? 1 : null;

  return (
    <div
      style={{
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        gap: 28,
        transform: `scale(${interpolate(pop, [0, 1], [0.92, 1])})`,
      }}
    >
      {[18, 36, 72].map((clickFrame) => (
        <Sequence key={`click-${clickFrame}`} from={clickFrame} durationInFrames={12}>
          <Audio src={staticFile('audio/ui-click.wav')} volume={0.35} />
        </Sequence>
      ))}
      <div>
        <PillBadge label="01 / 07 • HOOK" color={COLORS.orange} />
        <h1
          style={{
            margin: 0,
            fontSize: 64,
            lineHeight: 1.08,
            fontWeight: 900,
            letterSpacing: '-0.03em',
            color: '#FFFFFF',
          }}
        >
          Your Elevator: Smart or Not?
        </h1>
      </div>

      <div
        style={{
          padding: '30px 30px',
          borderRadius: 28,
          backgroundColor: 'rgba(15, 23, 42, 0.9)',
          border: `2px solid ${COLORS.orange}`,
          boxShadow: '0 22px 54px rgba(0,0,0,0.55)',
          display: 'flex',
          flexDirection: 'column',
          gap: 24,
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '12px 20px',
            borderRadius: 14,
            backgroundColor: '#050911',
            border: '1.5px solid rgba(255,138,61,0.45)',
            fontFamily: 'monospace',
          }}
        >
          <span style={{ fontSize: 21, color: '#94A3B8' }}>ELEVATOR PANEL</span>
          <span style={{ fontSize: 34, fontWeight: 900, color: COLORS.orange }}>
            {activeBtn ? `▲ FLOOR 0${activeBtn}` : '• IDLE'}
          </span>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: 16,
          }}
        >
          {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => {
            const lit = activeBtn === n;
            return (
              <div
                key={n}
                style={{
                  height: 82,
                  borderRadius: '50%',
                  backgroundColor: lit
                    ? 'rgba(255,138,61,0.28)'
                    : 'rgba(30,41,59,0.7)',
                  border: `2.5px solid ${lit ? COLORS.orange : 'rgba(148,163,184,0.35)'}`,
                  boxShadow: lit ? '0 0 28px rgba(255,138,61,0.55)' : 'none',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: 'monospace',
                  fontSize: 32,
                  fontWeight: 900,
                  color: lit ? COLORS.orange : '#CBD5E1',
                }}
              >
                {n}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 2: JUST AUTOMATION                                                   */
/* -------------------------------------------------------------------------- */
const Scene2Automation: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const floor = Math.min(
    5,
    Math.max(
      1,
      Math.round(
        interpolate(frame, [10, 120], [1, 5], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      )
    )
  );
  const cabinBottom = interpolate(frame, [10, 120], [16, 196], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const pop = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 170, mass: 0.75 },
  });

  return (
    <div
      style={{
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        gap: 24,
        transform: `scale(${interpolate(pop, [0, 1], [0.94, 1])})`,
      }}
    >
      <div>
        <PillBadge label="02 / 07 • AUTOMATION" color={COLORS.orange} />
        <div style={{ fontSize: 62, fontWeight: 900, color: COLORS.orange, lineHeight: 1.05 }}>
          Just Automation
        </div>
      </div>

      <div
        style={{
          padding: 28,
          borderRadius: 26,
          backgroundColor: 'rgba(15, 23, 42, 0.88)',
          border: `2px solid ${COLORS.orange}`,
          display: 'flex',
          alignItems: 'center',
          gap: 28,
        }}
      >
        {/* Moving Elevator Shaft */}
        <div
          style={{
            position: 'relative',
            width: 130,
            height: 310,
            borderRadius: 18,
            backgroundColor: '#050911',
            border: '2px solid rgba(255,138,61,0.55)',
            flexShrink: 0,
          }}
        >
          <div
            style={{
              position: 'absolute',
              left: 16,
              right: 16,
              bottom: cabinBottom,
              height: 86,
              borderRadius: 12,
              backgroundColor: 'rgba(255,138,61,0.28)',
              border: '2.5px solid #FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: 'monospace',
              fontSize: 34,
              fontWeight: 900,
              color: COLORS.orange,
            }}
          >
            {floor}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={{ fontSize: 32, fontWeight: 900, color: '#FFFFFF' }}>
            Fixed Instructions
          </div>
          <div
            style={{
              padding: '16px 18px',
              borderRadius: 14,
              backgroundColor: '#070B14',
              fontFamily: 'monospace',
              fontSize: 22,
              color: '#FDBA74',
              lineHeight: 1.5,
            }}
          >
            if (pressed === 5) {'\n'}  goToFloor(5);
          </div>
          <div style={{ fontSize: 23, color: '#CBD5E1' }}>
            No learning from data • Repeats fixed logic
          </div>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 3: REAL AI = LEARNING FROM DATA                                      */
/* -------------------------------------------------------------------------- */
const Scene3RealAi: React.FC = () => {
  const frame = useCurrentFrame();
  const pulse = (frame % 42) / 42;

  const examples = [
    { icon: '📱', title: 'Face Recognition', sub: 'Adapts to your face data', delay: 45 },
    { icon: '💬', title: 'ChatGPT', sub: 'Learns patterns from examples', delay: 110 },
  ];

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div>
        <PillBadge label="03 / 07 • WHAT IS AI?" color={COLORS.cyan} />
        <div style={{ fontSize: 54, fontWeight: 900, color: '#FFFFFF', lineHeight: 1.08 }}>
          Real AI = Learning from Data
        </div>
      </div>

      {/* Neural Network / Data Flow Graphic */}
      <div
        style={{
          padding: '28px 26px',
          borderRadius: 24,
          backgroundColor: 'rgba(15, 23, 42, 0.9)',
          border: `2px solid ${COLORS.cyan}`,
          boxShadow: '0 0 36px rgba(54,227,255,0.22)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div
          style={{
            padding: '16px 20px',
            borderRadius: 14,
            backgroundColor: 'rgba(54,227,255,0.16)',
            border: `1.5px solid ${COLORS.cyan}`,
            fontFamily: 'monospace',
            fontSize: 21,
            fontWeight: 900,
            color: '#CFFAFE',
          }}
        >
          DATA
        </div>

        <div style={{ position: 'relative', flex: 1, height: 24, margin: '0 14px' }}>
          {[0, 0.5].map((off, idx) => {
            const p = (pulse + off) % 1;
            return (
              <div
                key={idx}
                style={{
                  position: 'absolute',
                  left: `${p * 88}%`,
                  top: 5,
                  width: 14,
                  height: 14,
                  borderRadius: '50%',
                  backgroundColor: COLORS.lime,
                  boxShadow: `0 0 14px ${COLORS.lime}`,
                }}
              />
            );
          })}
        </div>

        <div
          style={{
            padding: '16px 20px',
            borderRadius: 14,
            backgroundColor: 'rgba(139,92,246,0.24)',
            border: `2px solid ${COLORS.purple}`,
            fontFamily: 'monospace',
            fontSize: 21,
            fontWeight: 900,
            color: '#FFFFFF',
          }}
        >
          NEURAL NET
        </div>

        <span style={{ fontSize: 28, color: COLORS.lime, margin: '0 10px' }}>→</span>

        <div
          style={{
            padding: '16px 18px',
            borderRadius: 14,
            backgroundColor: 'rgba(198,249,50,0.16)',
            border: `1.5px solid ${COLORS.lime}`,
            fontFamily: 'monospace',
            fontSize: 21,
            fontWeight: 900,
            color: COLORS.lime,
          }}
        >
          OUTPUT
        </div>
      </div>

      {/* Real-life AI Examples */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {examples.map((ex) => {
          const active = frame >= ex.delay;
          return (
            <div
              key={ex.title}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 20,
                padding: '20px 24px',
                borderRadius: 20,
                backgroundColor: 'rgba(15, 23, 42, 0.85)',
                border: `2px solid ${active ? COLORS.cyan : 'rgba(148,163,184,0.2)'}`,
                opacity: active ? 1 : 0.25,
              }}
            >
              <span style={{ fontSize: 42 }}>{ex.icon}</span>
              <div>
                <div style={{ fontSize: 28, fontWeight: 900, color: '#FFFFFF' }}>{ex.title}</div>
                <div style={{ fontSize: 20, color: '#A5F3FC' }}>{ex.sub}</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 4: SPLIT-SCREEN RULES VS LEARNING                                    */
/* -------------------------------------------------------------------------- */
const Scene4Split: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const lightIdx = Math.floor(frame / 40) % 3;
  const pop = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 170, mass: 0.75 },
  });

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div>
        <PillBadge label="04 / 07 • RULES VS LEARNING" color={COLORS.orange} />
        <div style={{ fontSize: 54, fontWeight: 900, color: '#FFFFFF' }}>
          Rules vs. Learning
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 20,
          transform: `scale(${interpolate(pop, [0, 1], [0.94, 1])})`,
        }}
      >
        {/* Left: Automation (Traffic Light / Calculator) */}
        <div
          style={{
            padding: '28px 22px',
            borderRadius: 24,
            backgroundColor: 'rgba(15, 23, 42, 0.9)',
            border: `2.5px solid ${COLORS.orange}`,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 20,
          }}
        >
          <div style={{ fontSize: 30, fontWeight: 900, color: COLORS.orange }}>
            AUTOMATION
          </div>

          <div
            style={{
              padding: 14,
              borderRadius: 18,
              backgroundColor: '#050911',
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
            }}
          >
            {[COLORS.red, COLORS.orange, COLORS.green].map((c, idx) => (
              <div
                key={idx}
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: '50%',
                  backgroundColor: lightIdx === idx ? c : 'rgba(255,255,255,0.1)',
                  boxShadow: lightIdx === idx ? `0 0 18px ${c}` : 'none',
                }}
              />
            ))}
          </div>

          <div style={{ fontSize: 21, color: '#FED7AA', textAlign: 'center', fontWeight: 700 }}>
            Same rules every time
          </div>
        </div>

        {/* Right: AI (Brain/Chip) */}
        <div
          style={{
            padding: '28px 22px',
            borderRadius: 24,
            backgroundColor: 'rgba(15, 23, 42, 0.9)',
            border: `2.5px solid ${COLORS.cyan}`,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 20,
          }}
        >
          <div style={{ fontSize: 30, fontWeight: 900, color: COLORS.cyan }}>
            AI
          </div>

          <svg width="110" height="110" viewBox="0 0 108 108" fill="none">
            <rect
              x="26"
              y="26"
              width="56"
              height="56"
              rx="12"
              stroke={COLORS.cyan}
              strokeWidth="4"
              fill="rgba(54, 227, 255, 0.16)"
            />
            <rect x="40" y="40" width="28" height="28" rx="6" stroke="#FFFFFF" strokeWidth="3" />
            <path
              d="M42 14V26M54 14V26M66 14V26M42 82V94M54 82V94M66 82V94M14 42H26M14 54H26M14 66H26M82 42H94M82 54H94M82 66H94"
              stroke={COLORS.cyan}
              strokeWidth="4"
              strokeLinecap="round"
            />
          </svg>

          <div style={{ fontSize: 21, color: '#CFFAFE', textAlign: 'center', fontWeight: 700 }}>
            Learns &amp; adapts to new inputs
          </div>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 5: ON-SCREEN COMPARISON TABLE & QUOTE                                */
/* -------------------------------------------------------------------------- */
const Scene5Quote: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pop = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 170, mass: 0.75 },
  });

  return (
    <div
      style={{
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        gap: 24,
        transform: `scale(${interpolate(pop, [0, 1], [0.94, 1])})`,
      }}
    >
      <PillBadge label="05 / 07 • KEY COMPARISON" color={COLORS.lime} />

      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <div
          style={{
            padding: '26px 28px',
            borderRadius: 22,
            backgroundColor: 'rgba(255, 138, 61, 0.14)',
            border: `2px solid ${COLORS.orange}`,
          }}
        >
          <div style={{ fontSize: 28, fontWeight: 900, color: COLORS.orange }}>
            Automation:
          </div>
          <div style={{ fontSize: 32, fontWeight: 800, color: '#FFFFFF', marginTop: 6 }}>
            Fixed rules (if-then)
          </div>
        </div>

        <div
          style={{
            padding: '26px 28px',
            borderRadius: 22,
            backgroundColor: 'rgba(54, 227, 255, 0.14)',
            border: `2px solid ${COLORS.cyan}`,
          }}
        >
          <div style={{ fontSize: 28, fontWeight: 900, color: COLORS.cyan }}>
            AI:
          </div>
          <div style={{ fontSize: 32, fontWeight: 800, color: '#FFFFFF', marginTop: 6 }}>
            Data-driven inference
          </div>
        </div>
      </div>

      <div
        style={{
          padding: '24px 28px',
          borderRadius: 22,
          backgroundColor: 'rgba(15, 23, 42, 0.9)',
          border: `1.5px solid ${COLORS.lime}`,
          fontSize: 26,
          fontStyle: 'italic',
          lineHeight: 1.4,
          color: '#F8FAFC',
        }}
      >
        “Automation follows <span style={{ color: COLORS.orange, fontWeight: 800 }}>predefined rules</span> while AI <span style={{ color: COLORS.cyan, fontWeight: 800 }}>learns and adapts</span>.”
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 6: ML IS A SUBSET OF AI                                              */
/* -------------------------------------------------------------------------- */
const Scene6MachineLearning: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pop = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 170, mass: 0.75 },
  });

  return (
    <div
      style={{
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        gap: 22,
        transform: `scale(${interpolate(pop, [0, 1], [0.94, 1])})`,
      }}
    >
      <div>
        <PillBadge label="06 / 07 • MACHINE LEARNING" color={COLORS.purple} />
        <div style={{ fontSize: 54, fontWeight: 900, color: '#FFFFFF' }}>
          ML is a Subset of AI
        </div>
      </div>

      {/* Data -> Model -> Prediction */}
      <div
        style={{
          padding: '22px 24px',
          borderRadius: 22,
          backgroundColor: 'rgba(15, 23, 42, 0.88)',
          border: `2px solid ${COLORS.purple}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontFamily: 'monospace',
          fontSize: 22,
          fontWeight: 900,
        }}
      >
        <span style={{ color: COLORS.cyan }}>Data</span>
        <span style={{ color: COLORS.lime }}>➔</span>
        <span style={{ color: '#FFFFFF' }}>Model</span>
        <span style={{ color: COLORS.lime }}>➔</span>
        <span style={{ color: COLORS.lime }}>Prediction</span>
      </div>

      {/* Counterexamples */}
      <div
        style={{
          padding: '18px 22px',
          borderRadius: 18,
          backgroundColor: 'rgba(239, 68, 68, 0.14)',
          border: '1.5px solid rgba(239, 68, 68, 0.55)',
          fontSize: 22,
          fontWeight: 700,
          color: '#FCA5A5',
        }}
      >
        ✕ Calculator &amp; fixed-timer traffic light never self-improve
      </div>

      {/* Key Rule */}
      <div
        style={{
          padding: '24px 26px',
          borderRadius: 22,
          backgroundColor: 'rgba(198, 249, 50, 0.16)',
          border: `2px solid ${COLORS.lime}`,
          fontSize: 27,
          fontWeight: 900,
          color: COLORS.lime,
          textAlign: 'center',
          lineHeight: 1.35,
        }}
      >
        All ML is AI — but not all AI is ML!
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 7: END CARD & @mlexplainer CTA                                       */
/* -------------------------------------------------------------------------- */
const Scene7Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pop = spring({
    frame,
    fps,
    config: { damping: 15, stiffness: 170, mass: 0.75 },
  });

  const followLit = frame >= 150;

  return (
    <div
      style={{
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        gap: 24,
        transform: `scale(${interpolate(pop, [0, 1], [0.94, 1])})`,
      }}
    >
      <div
        style={{
          padding: '34px 30px',
          borderRadius: 26,
          backgroundColor: 'rgba(15, 23, 42, 0.92)',
          border: `2px solid ${COLORS.orange}`,
        }}
      >
        <div style={{ fontSize: 48, fontWeight: 900, color: '#FFFFFF', lineHeight: 1.15 }}>
          Not all that&apos;s smart is <span style={{ color: COLORS.orange }}>AI</span>
        </div>
        <div style={{ fontSize: 24, color: '#A5F3FC', marginTop: 12 }}>
          AI means data-driven intelligence, not just automation.
        </div>
      </div>

      <div
        style={{
          padding: '24px 28px',
          borderRadius: 22,
          backgroundColor: followLit ? COLORS.lime : 'rgba(198, 249, 50, 0.2)',
          border: `2px solid ${COLORS.lime}`,
          color: followLit ? '#090D16' : COLORS.lime,
          fontSize: 27,
          fontWeight: 900,
          textAlign: 'center',
          boxShadow: followLit ? '0 0 36px rgba(198,249,50,0.45)' : 'none',
        }}
      >
        Follow @mlexplainer for more AI explained!
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* MAIN COMPOSITION                                                           */
/* -------------------------------------------------------------------------- */
export const AiVsAutomationEnglishVideo: React.FC<AiVsAutomationEnglishProps> = ({
  timings,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();

  const cues = timings.cues;
  const words = timings.words ?? [];

  const s0 = cues.s1_hook?.startFrame ?? 0;
  const s1 = cues.s2_auto?.startFrame ?? 167;
  const s2 = cues.s3_ai?.startFrame ?? 395;
  const s3 = cues.s4_diff?.startFrame ?? 667;
  const s4 = cues.s5_quote?.startFrame ?? 884;
  const s5 = cues.s6_ml?.startFrame ?? 1057;
  const s6 = cues.s7_outro?.startFrame ?? 1392;

  const boundaries = [s0, s1, s2, s3, s4, s5, s6, durationInFrames];
  let sceneIndex = 0;
  for (let i = 0; i < 7; i++) {
    if (frame >= boundaries[i]) sceneIndex = i;
  }

  const segStart = boundaries[sceneIndex];
  const segEnd = boundaries[sceneIndex + 1];
  const sceneProgress =
    segEnd > segStart ? (frame - segStart) / (segEnd - segStart) : 0;

  const accentByScene = [
    COLORS.orange,
    COLORS.orange,
    COLORS.cyan,
    COLORS.orange,
    COLORS.lime,
    COLORS.purple,
    COLORS.lime,
  ];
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
      <Audio loop src={staticFile('audio/bg-ambient.wav')} volume={0.06} />
      {[s1, s2, s3, s4, s5, s6].map((transitionFrame, idx) => (
        <Sequence
          key={`whoosh-${idx}`}
          from={transitionFrame}
          durationInFrames={18}
        >
          <Audio src={staticFile('audio/whoosh.wav')} volume={0.28} />
        </Sequence>
      ))}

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

      {/* Top 7-Segment Story Progress Bar */}
      <div
        style={{
          position: 'absolute',
          top: 48,
          left: 48,
          right: 90,
          display: 'grid',
          gridTemplateColumns: 'repeat(7, 1fr)',
          gap: 8,
          zIndex: 30,
        }}
      >
        {Array.from({ length: 7 }).map((_, idx) => {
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
                    fontSize: 38,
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

      {/* Main Stage */}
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
        <Sequence from={s0} durationInFrames={Math.max(1, s1 - s0)}>
          <Scene1Panel />
        </Sequence>
        <Sequence from={s1} durationInFrames={Math.max(1, s2 - s1)}>
          <Scene2Automation />
        </Sequence>
        <Sequence from={s2} durationInFrames={Math.max(1, s3 - s2)}>
          <Scene3RealAi />
        </Sequence>
        <Sequence from={s3} durationInFrames={Math.max(1, s4 - s3)}>
          <Scene4Split />
        </Sequence>
        <Sequence from={s4} durationInFrames={Math.max(1, s5 - s4)}>
          <Scene5Quote />
        </Sequence>
        <Sequence from={s5} durationInFrames={Math.max(1, s6 - s5)}>
          <Scene6MachineLearning />
        </Sequence>
        <Sequence from={s6} durationInFrames={Math.max(1, durationInFrames - s6)}>
          <Scene7Outro />
        </Sequence>
      </div>
    </AbsoluteFill>
  );
};
