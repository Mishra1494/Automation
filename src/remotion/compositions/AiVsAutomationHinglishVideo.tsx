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

export interface AiVsAutomationHinglishProps {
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

const SceneTag: React.FC<{ label: string; color: string }> = ({ label, color }) => (
  <div
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 10,
      padding: '10px 20px',
      borderRadius: 999,
      backgroundColor: `${color}1F`,
      border: `1.5px solid ${color}`,
      marginBottom: 20,
    }}
  >
    <span
      style={{
        width: 10,
        height: 10,
        borderRadius: '50%',
        backgroundColor: color,
      }}
    />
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
/* SCENE 0: HOOK — ELEVATOR CONTROL PANEL                                     */
/* -------------------------------------------------------------------------- */
const SceneHook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pop = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 190, mass: 0.7 },
  });

  const pressedBtn = frame >= 38 ? 5 : null;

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
      <div>
        <SceneTag label="AI DEMYSTIFIED" color={COLORS.orange} />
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
          Your Elevator: Smart or AI?
        </h1>
      </div>

      {/* Elevator Control Panel */}
      <div
        style={{
          padding: '30px 32px',
          borderRadius: 28,
          backgroundColor: 'rgba(15, 23, 42, 0.9)',
          border: `2px solid ${COLORS.orange}`,
          boxShadow: '0 22px 54px rgba(0,0,0,0.55)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 24,
        }}
      >
        <div
          style={{
            width: '100%',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '12px 20px',
            borderRadius: 14,
            backgroundColor: '#050911',
            border: '1.5px solid rgba(255, 138, 61, 0.45)',
            fontFamily: 'monospace',
          }}
        >
          <span style={{ fontSize: 22, color: '#94A3B8' }}>FLOOR DISPLAY</span>
          <span style={{ fontSize: 36, fontWeight: 900, color: COLORS.orange }}>
            {pressedBtn ? '▲ 05' : '• 01'}
          </span>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: 16,
            width: '100%',
          }}
        >
          {[1, 2, 3, 4, 5, 6, 7, 8].map((num) => {
            const lit = pressedBtn === num;
            return (
              <div
                key={num}
                style={{
                  height: 84,
                  borderRadius: '50%',
                  backgroundColor: lit
                    ? 'rgba(255, 138, 61, 0.25)'
                    : 'rgba(30, 41, 59, 0.7)',
                  border: `2.5px solid ${lit ? COLORS.orange : 'rgba(148,163,184,0.35)'}`,
                  boxShadow: lit ? '0 0 28px rgba(255, 138, 61, 0.55)' : 'none',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: 'monospace',
                  fontSize: 32,
                  fontWeight: 900,
                  color: lit ? COLORS.orange : '#CBD5E1',
                }}
              >
                {num}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 1: AUTOMATION                                                        */
/* -------------------------------------------------------------------------- */
const Scene1Automation: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cabinFloor = Math.min(5, Math.max(1, Math.round(interpolate(frame, [10, 120], [1, 5], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  }))));
  const cabinBottom = interpolate(frame, [10, 120], [14, 180], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Traffic light cycling on fixed timer
  const lightPhase = Math.floor(frame / 45) % 3;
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
        <SceneTag label="01 • JUST AUTOMATION" color={COLORS.orange} />
        <div style={{ fontSize: 58, fontWeight: 900, color: COLORS.orange, lineHeight: 1.05 }}>
          Not AI — Fixed Rules!
        </div>
      </div>

      {/* Animated Elevator Shaft + Traffic Light */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: 20 }}>
        {/* Elevator Shaft */}
        <div
          style={{
            padding: 24,
            borderRadius: 24,
            backgroundColor: 'rgba(15, 23, 42, 0.88)',
            border: `2px solid ${COLORS.orange}`,
            display: 'flex',
            alignItems: 'center',
            gap: 22,
          }}
        >
          <div
            style={{
              position: 'relative',
              width: 110,
              height: 290,
              borderRadius: 16,
              backgroundColor: '#050911',
              border: '2px solid rgba(255,138,61,0.5)',
            }}
          >
            <div
              style={{
                position: 'absolute',
                left: 14,
                right: 14,
                bottom: cabinBottom,
                height: 82,
                borderRadius: 10,
                backgroundColor: 'rgba(255,138,61,0.28)',
                border: '2px solid #FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: 'monospace',
                fontSize: 28,
                fontWeight: 900,
                color: COLORS.orange,
              }}
            >
              {cabinFloor}
            </div>
          </div>

          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 28, fontWeight: 900, color: '#FFFFFF', marginBottom: 10 }}>
              Pre-Programmed
            </div>
            <div style={{ fontFamily: 'monospace', fontSize: 20, color: '#FDBA74', lineHeight: 1.45 }}>
              if (btn == 5){'\n'}  moveTo(5);
            </div>
          </div>
        </div>

        {/* Timer-Based Traffic Light (from research.txt) */}
        <div
          style={{
            padding: 22,
            borderRadius: 24,
            backgroundColor: 'rgba(15, 23, 42, 0.88)',
            border: '1.5px solid rgba(148,163,184,0.3)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <span style={{ fontSize: 18, fontWeight: 800, color: '#94A3B8' }}>
            TIMER SIGNAL
          </span>
          <div
            style={{
              padding: 14,
              borderRadius: 18,
              backgroundColor: '#050911',
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
            }}
          >
            {[
              { c: COLORS.red, active: lightPhase === 0 },
              { c: COLORS.orange, active: lightPhase === 1 },
              { c: COLORS.green, active: lightPhase === 2 },
            ].map((bulb, i) => (
              <div
                key={i}
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: '50%',
                  backgroundColor: bulb.active ? bulb.c : 'rgba(255,255,255,0.1)',
                  boxShadow: bulb.active ? `0 0 20px ${bulb.c}` : 'none',
                }}
              />
            ))}
          </div>
          <span style={{ fontSize: 17, fontWeight: 700, color: '#FDBA74' }}>
            0 Learning
          </span>
        </div>
      </div>

      <div
        style={{
          padding: '18px 24px',
          borderRadius: 18,
          backgroundColor: 'rgba(255, 138, 61, 0.14)',
          border: `1.5px solid ${COLORS.orange}`,
          fontSize: 24,
          fontWeight: 800,
          color: '#FED7AA',
          textAlign: 'center',
        }}
      >
        No learning, no intelligence — just automation!
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 2: WHAT IS AI?                                                       */
/* -------------------------------------------------------------------------- */
const Scene2WhatIsAi: React.FC = () => {
  const frame = useCurrentFrame();

  const pulse = (frame % 45) / 45;
  const outputs = [
    { label: 'Predictions', delay: 20 },
    { label: 'Recommendations', delay: 55 },
    { label: 'Decisions', delay: 90 },
  ];

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div>
        <SceneTag label="02 • WHAT IS AI?" color={COLORS.cyan} />
        <div style={{ fontSize: 54, fontWeight: 900, color: '#FFFFFF', lineHeight: 1.08 }}>
          Data → Patterns → Decisions
        </div>
      </div>

      {/* Neural Network / Data Flow Card */}
      <div
        style={{
          padding: '30px 26px',
          borderRadius: 26,
          backgroundColor: 'rgba(15, 23, 42, 0.88)',
          border: `2px solid ${COLORS.cyan}`,
          boxShadow: '0 0 36px rgba(54, 227, 255, 0.24)',
          display: 'flex',
          flexDirection: 'column',
          gap: 24,
        }}
      >
        {/* Nodes Row */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div
            style={{
              padding: '18px 20px',
              borderRadius: 16,
              backgroundColor: 'rgba(54, 227, 255, 0.16)',
              border: `1.5px solid ${COLORS.cyan}`,
              fontFamily: 'monospace',
              fontSize: 22,
              fontWeight: 900,
              color: '#CFFAFE',
            }}
          >
            INPUT DATA
          </div>

          <div style={{ position: 'relative', width: 110, height: 18 }}>
            <div
              style={{
                position: 'absolute',
                left: pulse * 94,
                top: 2,
                width: 14,
                height: 14,
                borderRadius: '50%',
                backgroundColor: COLORS.lime,
                boxShadow: `0 0 14px ${COLORS.lime}`,
              }}
            />
          </div>

          <div
            style={{
              padding: '18px 22px',
              borderRadius: 16,
              backgroundColor: 'rgba(139, 92, 246, 0.24)',
              border: `2px solid ${COLORS.purple}`,
              fontFamily: 'monospace',
              fontSize: 22,
              fontWeight: 900,
              color: '#FFFFFF',
            }}
          >
            AI MODEL
          </div>
        </div>

        {/* 3 Generated Outputs */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {outputs.map((o) => {
            const active = frame >= o.delay;
            return (
              <div
                key={o.label}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '16px 22px',
                  borderRadius: 14,
                  backgroundColor: active
                    ? 'rgba(54, 227, 255, 0.18)'
                    : 'rgba(15, 23, 42, 0.6)',
                  border: `1.5px solid ${active ? COLORS.cyan : 'rgba(148,163,184,0.2)'}`,
                }}
              >
                <span style={{ fontSize: 26, fontWeight: 800, color: '#FFFFFF' }}>
                  {o.label}
                </span>
                <span
                  style={{
                    fontFamily: 'monospace',
                    fontSize: 20,
                    fontWeight: 900,
                    color: active ? COLORS.lime : '#475569',
                  }}
                >
                  {active ? 'INFERRED ✓' : '...'}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 3: REAL-LIFE EXAMPLES                                                */
/* -------------------------------------------------------------------------- */
const Scene3Examples: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const items = [
    { icon: '📱', title: 'Phone Face Unlock', sub: 'Adapts to lighting & angles', delay: 4 },
    { icon: '🎬', title: 'Netflix Recommendations', sub: 'Learns your watch patterns', delay: 55 },
    { icon: '💬', title: 'ChatGPT', sub: 'Understands & generates language', delay: 110 },
  ];

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div>
        <SceneTag label="03 • REAL-LIFE AI" color={COLORS.lime} />
        <div style={{ fontSize: 54, fontWeight: 900, color: '#FFFFFF' }}>
          Real AI Examples
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        {items.map((item) => {
          const visible = frame >= item.delay;
          const enter = spring({
            frame: Math.max(0, frame - item.delay),
            fps,
            config: { damping: 15, stiffness: 175, mass: 0.75 },
          });
          return (
            <div
              key={item.title}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 22,
                padding: '24px 26px',
                borderRadius: 22,
                backgroundColor: 'rgba(15, 23, 42, 0.88)',
                border: `2px solid ${visible ? COLORS.cyan : 'rgba(148,163,184,0.2)'}`,
                opacity: visible ? interpolate(enter, [0, 1], [0, 1]) : 0.2,
                transform: `translateX(${visible ? interpolate(enter, [0, 1], [-50, 0]) : -20}px)`,
              }}
            >
              <span style={{ fontSize: 44 }}>{item.icon}</span>
              <div>
                <div style={{ fontSize: 30, fontWeight: 900, color: '#FFFFFF' }}>
                  {item.title}
                </div>
                <div style={{ fontSize: 21, color: '#A5F3FC', marginTop: 4 }}>
                  {item.sub}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Counterexamples chip from research.txt */}
      <div
        style={{
          padding: '16px 22px',
          borderRadius: 16,
          backgroundColor: 'rgba(239, 68, 68, 0.14)',
          border: '1.5px solid rgba(239, 68, 68, 0.55)',
          fontSize: 22,
          fontWeight: 800,
          color: '#FCA5A5',
          textAlign: 'center',
        }}
      >
        ✕ Not AI: Basic Calculator • Digital Watch • Elevator
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 4: AI VS AUTOMATION                                                  */
/* -------------------------------------------------------------------------- */
const Scene4Compare: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pop = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 170, mass: 0.75 },
  });

  const aiFocus = frame >= 120;

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div>
        <SceneTag label="04 • AI VS AUTOMATION" color={COLORS.orange} />
        <div style={{ fontSize: 52, fontWeight: 900, color: '#FFFFFF' }}>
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
        {/* Left: AUTOMATION */}
        <div
          style={{
            padding: '28px 22px',
            borderRadius: 24,
            backgroundColor: 'rgba(15, 23, 42, 0.9)',
            border: `2.5px solid ${COLORS.orange}`,
            boxShadow: !aiFocus ? '0 0 34px rgba(255, 138, 61, 0.32)' : 'none',
            display: 'flex',
            flexDirection: 'column',
            gap: 18,
          }}
        >
          <div style={{ fontSize: 30, fontWeight: 900, color: COLORS.orange }}>
            AUTOMATION
          </div>
          <div style={{ fontSize: 23, fontWeight: 700, color: '#FFFFFF', lineHeight: 1.35 }}>
            Fixed if-then rules
          </div>
          <div
            style={{
              padding: '14px 12px',
              borderRadius: 12,
              backgroundColor: 'rgba(255,138,61,0.14)',
              fontFamily: 'monospace',
              fontSize: 19,
              color: '#FED7AA',
            }}
          >
            Same input → Same output
          </div>
        </div>

        {/* Right: AI */}
        <div
          style={{
            padding: '28px 22px',
            borderRadius: 24,
            backgroundColor: 'rgba(15, 23, 42, 0.9)',
            border: `2.5px solid ${COLORS.cyan}`,
            boxShadow: aiFocus ? '0 0 34px rgba(54, 227, 255, 0.35)' : 'none',
            display: 'flex',
            flexDirection: 'column',
            gap: 18,
          }}
        >
          <div style={{ fontSize: 30, fontWeight: 900, color: COLORS.cyan }}>
            AI
          </div>
          <div style={{ fontSize: 23, fontWeight: 700, color: '#FFFFFF', lineHeight: 1.35 }}>
            Data &amp; Inference
          </div>
          <div
            style={{
              padding: '14px 12px',
              borderRadius: 12,
              backgroundColor: 'rgba(54,227,255,0.14)',
              fontFamily: 'monospace',
              fontSize: 19,
              color: '#CFFAFE',
            }}
          >
            Learns &amp; adapts live
          </div>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 5: MACHINE LEARNING SUBSET                                           */
/* -------------------------------------------------------------------------- */
const Scene5MachineLearning: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const vennSpring = spring({
    frame,
    fps,
    config: { damping: 15, stiffness: 165, mass: 0.75 },
  });

  const takeawayVisible = frame >= 150;

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div>
        <SceneTag label="05 • MACHINE LEARNING" color={COLORS.purple} />
        <div style={{ fontSize: 52, fontWeight: 900, color: '#FFFFFF' }}>
          ML is a Subset of AI
        </div>
      </div>

      {/* Concentric AI > ML Diagram */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          padding: '16px 0',
          transform: `scale(${interpolate(vennSpring, [0, 1], [0.85, 1])})`,
        }}
      >
        <div
          style={{
            width: 440,
            height: 440,
            borderRadius: '50%',
            backgroundColor: 'rgba(54, 227, 255, 0.12)',
            border: `3px solid ${COLORS.cyan}`,
            boxShadow: '0 0 40px rgba(54, 227, 255, 0.25)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'flex-start',
            paddingTop: 34,
            boxSizing: 'border-box',
          }}
        >
          <div style={{ fontSize: 34, fontWeight: 900, color: COLORS.cyan }}>
            Artificial Intelligence
          </div>

          <div
            style={{
              marginTop: 28,
              width: 270,
              height: 270,
              borderRadius: '50%',
              backgroundColor: 'rgba(139, 92, 246, 0.24)',
              border: `3px solid ${COLORS.purple}`,
              boxShadow: '0 0 32px rgba(139, 92, 246, 0.35)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 20,
              textAlign: 'center',
              boxSizing: 'border-box',
            }}
          >
            <div style={{ fontSize: 30, fontWeight: 900, color: '#FFFFFF' }}>
              Machine Learning
            </div>
            <div style={{ fontSize: 20, color: '#DDD6FE', marginTop: 10 }}>
              Trains on data to learn patterns
            </div>
          </div>
        </div>
      </div>

      {takeawayVisible && (
        <div
          style={{
            padding: '20px 24px',
            borderRadius: 18,
            backgroundColor: 'rgba(198, 249, 50, 0.16)',
            border: `2px solid ${COLORS.lime}`,
            fontSize: 26,
            fontWeight: 900,
            color: COLORS.lime,
            textAlign: 'center',
          }}
        >
          All ML is AI — but all AI is not ML!
        </div>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 6: ENDING CTA & QUIZ                                                 */
/* -------------------------------------------------------------------------- */
const Scene6Ending: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pop = spring({
    frame,
    fps,
    config: { damping: 15, stiffness: 170, mass: 0.75 },
  });

  const showFollow = frame >= 180;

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
          padding: '32px 28px',
          borderRadius: 26,
          backgroundColor: 'rgba(15, 23, 42, 0.9)',
          border: `2px solid ${COLORS.orange}`,
        }}
      >
        <div style={{ fontSize: 44, fontWeight: 900, color: '#FFFFFF', lineHeight: 1.15 }}>
          Har smart machine <span style={{ color: COLORS.orange }}>AI</span> nahi hoti!
        </div>
        <div style={{ fontSize: 24, color: '#CBD5E1', marginTop: 12 }}>
          Smart lagna ≠ Data-driven intelligence
        </div>
      </div>

      <div
        style={{
          padding: '24px 28px',
          borderRadius: 22,
          backgroundColor: 'rgba(54, 227, 255, 0.14)',
          border: `1.5px solid ${COLORS.cyan}`,
        }}
      >
        <div style={{ fontSize: 20, fontWeight: 800, color: COLORS.cyan, marginBottom: 8 }}>
          QUICK QUIZ 👇
        </div>
        <div style={{ fontSize: 28, fontWeight: 800, color: '#FFFFFF' }}>
          Is a calculator an example of AI? 🤔
        </div>
      </div>

      <div
        style={{
          padding: '20px 28px',
          borderRadius: 999,
          backgroundColor: showFollow ? COLORS.lime : 'rgba(198, 249, 50, 0.2)',
          border: `2px solid ${COLORS.lime}`,
          color: showFollow ? '#090D16' : COLORS.lime,
          fontSize: 26,
          fontWeight: 900,
          textAlign: 'center',
          boxShadow: showFollow ? '0 0 36px rgba(198,249,50,0.45)' : 'none',
        }}
      >
        Follow for more AI, simply explained!
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* MAIN COMPOSITION                                                           */
/* -------------------------------------------------------------------------- */
export const AiVsAutomationHinglishVideo: React.FC<AiVsAutomationHinglishProps> = ({
  timings,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();

  const cues = timings.cues;
  const words = timings.words ?? [];

  const s0 = cues.hook?.startFrame ?? 0;
  const s1 = cues.s1_auto?.startFrame ?? 181;
  const s2 = cues.s2_ai?.startFrame ?? 482;
  const s3 = cues.s3_examples?.startFrame ?? 739;
  const s4 = cues.s4_diff?.startFrame ?? 987;
  const s5 = cues.s5_ml?.startFrame ?? 1273;
  const s6 = cues.ending?.startFrame ?? 1622;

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
    COLORS.lime,
    COLORS.orange,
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
        <Sequence from={s0} durationInFrames={Math.max(1, s1 - s0)}>
          <SceneHook />
        </Sequence>
        <Sequence from={s1} durationInFrames={Math.max(1, s2 - s1)}>
          <Scene1Automation />
        </Sequence>
        <Sequence from={s2} durationInFrames={Math.max(1, s3 - s2)}>
          <Scene2WhatIsAi />
        </Sequence>
        <Sequence from={s3} durationInFrames={Math.max(1, s4 - s3)}>
          <Scene3Examples />
        </Sequence>
        <Sequence from={s4} durationInFrames={Math.max(1, s5 - s4)}>
          <Scene4Compare />
        </Sequence>
        <Sequence from={s5} durationInFrames={Math.max(1, s6 - s5)}>
          <Scene5MachineLearning />
        </Sequence>
        <Sequence from={s6} durationInFrames={Math.max(1, durationInFrames - s6)}>
          <Scene6Ending />
        </Sequence>
      </div>
    </AbsoluteFill>
  );
};
