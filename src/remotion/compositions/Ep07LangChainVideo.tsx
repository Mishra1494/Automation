import React, { useMemo } from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import type { TimingsManifest, WordTiming } from '../../lib/types';
import { AudioTrack } from '../components/AudioTrack';

export interface Ep07LangChainProps {
  timings: TimingsManifest;
}

const CLAMP = {
  extrapolateLeft: 'clamp' as const,
  extrapolateRight: 'clamp' as const,
};

const EASE_OUT = Easing.out(Easing.cubic);

const FONT_SANS =
  'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
const FONT_MONO =
  '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';

const C = {
  bg: '#070B14',
  card: 'rgba(13, 19, 31, 0.94)',
  innerCard: 'rgba(8, 12, 21, 0.94)',
  white: '#FFFFFF',
  muted: 'rgba(226, 232, 240, 0.72)',
  dim: 'rgba(226, 232, 240, 0.42)',
  blue: '#38BDF8',
  emerald: '#10B981',
  amber: '#F59E0B',
  red: '#EF4444',
  purple: '#A78BFA',
  border: 'rgba(255, 255, 255, 0.11)',
} as const;

const SfxAt: React.FC<{
  frames: number[];
  src: string;
  volume: number;
  duration?: number;
}> = ({ frames, src, volume, duration = 12 }) => (
  <>
    {frames.map((at, idx) => (
      <Sequence key={`${src}-${idx}-${at}`} from={Math.max(0, at)} durationInFrames={duration}>
        <Audio src={staticFile(src)} volume={volume} />
      </Sequence>
    ))}
  </>
);

const ObsidianGridBackground: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.bg, pointerEvents: 'none' }}>
    <div
      style={{
        position: 'absolute',
        inset: 0,
        backgroundImage:
          'linear-gradient(rgba(56, 189, 248, 0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(56, 189, 248, 0.045) 1px, transparent 1px)',
        backgroundSize: '46px 46px',
      }}
    />
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background:
          'radial-gradient(ellipse 72% 46% at 50% 42%, rgba(16, 185, 129, 0.09), rgba(56, 189, 248, 0.07) 45%, transparent 76%)',
      }}
    />
  </AbsoluteFill>
);

const PersistentHeader: React.FC<{ segmentStarts: number[] }> = ({ segmentStarts }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const progressPct = interpolate(
    frame,
    [0, Math.max(1, durationInFrames - 1)],
    [0, 100],
    CLAMP
  );

  return (
    <>
      <div
        style={{
          position: 'absolute',
          top: 64,
          left: 50,
          right: 50,
          zIndex: 50,
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
          pointerEvents: 'none',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span
            style={{
              fontFamily: FONT_SANS,
              fontSize: 23,
              fontWeight: 800,
              letterSpacing: '0.16em',
              color: C.white,
            }}
          >
            MLEXPLAINER
          </span>
          <span
            style={{
              fontFamily: FONT_MONO,
              fontSize: 20,
              fontWeight: 600,
              letterSpacing: '0.1em',
              color: C.muted,
            }}
          >
            EP 07 / LANGCHAIN
          </span>
        </div>

        <div
          style={{
            position: 'relative',
            width: '100%',
            height: 3.5,
            borderRadius: 99,
            backgroundColor: 'rgba(255, 255, 255, 0.14)',
          }}
        >
          <div
            style={{
              width: `${progressPct}%`,
              height: '100%',
              borderRadius: 99,
              background: `linear-gradient(90deg, ${C.blue}, ${C.emerald})`,
              boxShadow: `0 0 10px ${C.emerald}`,
            }}
          />
          {segmentStarts.map((sf, idx) => (
            <div
              key={`seg-${idx}`}
              style={{
                position: 'absolute',
                left: `${(sf / Math.max(1, durationInFrames)) * 100}%`,
                top: -2,
                width: 2,
                height: 7.5,
                backgroundColor: 'rgba(7, 11, 20, 0.85)',
              }}
            />
          ))}
        </div>
      </div>

      {/* Bottom Watermark above bottom safe zone */}
      <div
        style={{
          position: 'absolute',
          bottom: 72,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
          zIndex: 50,
          pointerEvents: 'none',
        }}
      >
        <span
          style={{
            fontFamily: FONT_MONO,
            fontSize: 22,
            letterSpacing: '0.07em',
            color: C.dim,
          }}
        >
          @mlexplainer
        </span>
      </div>
    </>
  );
};

interface WordGroup {
  words: WordTiming[];
  startFrame: number;
  endFrame: number;
}

function buildKaraokeGroups(words: WordTiming[], maxWords = 6): WordGroup[] {
  const groups: WordGroup[] = [];
  let cur: WordTiming[] = [];
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    cur.push(w);
    const endsSentence = /[.?!:—"]$/.test(w.word);
    const nextGap = i + 1 < words.length ? words[i + 1].startFrame - w.endFrame : 99;
    if (cur.length >= maxWords || endsSentence || nextGap > 4) {
      groups.push({
        words: cur,
        startFrame: cur[0].startFrame,
        endFrame: cur[cur.length - 1].endFrame,
      });
      cur = [];
    }
  }
  if (cur.length > 0) {
    groups.push({
      words: cur,
      startFrame: cur[0].startFrame,
      endFrame: cur[cur.length - 1].endFrame,
    });
  }
  return groups;
}

const KEYWORD_COLORS: Record<string, string> = {
  langchain: C.blue,
  not: C.red,
  llm: C.purple,
  text: C.blue,
  data: C.blue,
  apis: C.amber,
  api: C.amber,
  memory: C.emerald,
  framework: C.emerald,
  swap: C.emerald,
  pdf: C.blue,
  refund: C.blue,
  prompt: C.emerald,
  grounded: C.emerald,
  order: C.amber,
  'multi-step': C.emerald,
  workflows: C.emerald,
  agents: C.blue,
  mlexplainer: C.blue,
};

const KaraokeCaptionBar: React.FC<{ words?: WordTiming[] }> = ({ words = [] }) => {
  const frame = useCurrentFrame();
  const groups = useMemo(() => buildKaraokeGroups(words, 6), [words]);

  if (groups.length === 0) {
    return null;
  }

  let activeIdx = groups.findIndex((g) => frame >= g.startFrame && frame <= g.endFrame + 8);
  if (activeIdx === -1) {
    for (let i = groups.length - 1; i >= 0; i--) {
      if (frame >= groups[i].startFrame) {
        activeIdx = i;
        break;
      }
    }
  }
  if (activeIdx === -1) {
    activeIdx = 0;
  }

  const group = groups[activeIdx];
  const local = Math.max(0, frame - group.startFrame);
  const y = interpolate(local, [0, 8], [8, 0], { ...CLAMP, easing: EASE_OUT });

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 165,
        left: 46,
        right: 46,
        display: 'flex',
        justifyContent: 'center',
        zIndex: 48,
        pointerEvents: 'none',
        transform: `translateY(${y}px)`,
      }}
    >
      <div
        style={{
          maxWidth: 940,
          padding: '20px 34px',
          borderRadius: 20,
          backgroundColor: 'rgba(8, 12, 20, 0.90)',
          border: '1px solid rgba(255, 255, 255, 0.13)',
          boxShadow: '0 14px 40px rgba(0, 0, 0, 0.78)',
          fontFamily: FONT_SANS,
          fontSize: 38,
          fontWeight: 700,
          lineHeight: 1.32,
          textAlign: 'center',
        }}
      >
        {group.words.map((w, idx) => {
          const isCurrent = frame >= w.startFrame && frame <= w.endFrame + 2;
          const isPast = frame > w.endFrame + 2;
          const clean = w.word.toLowerCase().replace(/[^a-z0-9-]/g, '');
          const keywordCol = KEYWORD_COLORS[clean];
          const color = isCurrent
            ? keywordCol ?? C.blue
            : isPast
              ? keywordCol ?? C.white
              : 'rgba(226, 232, 240, 0.52)';
          return (
            <span
              key={`${w.startFrame}-${idx}`}
              style={{
                color,
                textShadow: isCurrent ? `0 0 16px ${color}66` : 'none',
              }}
            >
              {w.word}
              {idx < group.words.length - 1 ? ' ' : ''}
            </span>
          );
        })}
      </div>
    </div>
  );
};

const PillBadge: React.FC<{ text: string; color?: string }> = ({
  text,
  color = C.blue,
}) => (
  <div
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 10,
      padding: '10px 24px',
      borderRadius: 999,
      border: `1.5px solid ${color}44`,
      backgroundColor: 'rgba(13, 19, 31, 0.92)',
      boxShadow: `0 6px 24px rgba(0,0,0,0.45)`,
      fontFamily: FONT_MONO,
      fontSize: 20,
      fontWeight: 700,
      letterSpacing: '0.15em',
      color: C.white,
    }}
  >
    <span
      style={{
        width: 9,
        height: 9,
        borderRadius: '50%',
        backgroundColor: color,
        boxShadow: `0 0 10px ${color}`,
      }}
    />
    {text}
  </div>
);

const SceneTitle: React.FC<{ parts: Array<{ text: string; color?: string }> }> = ({
  parts,
}) => (
  <div
    style={{
      fontFamily: FONT_SANS,
      fontSize: 48,
      fontWeight: 800,
      letterSpacing: '-0.02em',
      textAlign: 'center',
      color: C.white,
      lineHeight: 1.15,
    }}
  >
    {parts.map((p, idx) => (
      <span key={idx} style={{ color: p.color ?? C.white }}>
        {p.text}
      </span>
    ))}
  </div>
);

/* -------------------------------------------------------------------------- */
/* SCENE 1: HOOK - WHAT IS LANGCHAIN?                                         */
/* -------------------------------------------------------------------------- */
const Scene1Hook: React.FC<{ notAiOffset: number }> = ({ notAiOffset }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const iconSpring = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 170 },
  });
  const compareSpring = spring({
    frame: Math.max(0, frame - notAiOffset),
    fps,
    config: { damping: 13, stiffness: 185 },
  });
  const showCompare = frame >= notAiOffset;

  return (
    <AbsoluteFill
      style={{
        padding: '150px 52px 350px 52px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 34,
      }}
    >
      <div style={{ alignSelf: 'flex-start', marginBottom: 18 }}>
        <PillBadge text="WHAT IS LANGCHAIN?" color={C.blue} />
      </div>

      {/* Glowing Link Icon Card */}
      <div
        style={{
          width: 176,
          height: 176,
          borderRadius: 36,
          backgroundColor: 'rgba(13, 33, 48, 0.85)',
          border: `1.5px solid ${C.blue}66`,
          boxShadow: `0 0 56px rgba(56, 189, 248, 0.25)`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transform: `scale(${iconSpring})`,
        }}
      >
        <svg width={94} height={94} viewBox="0 0 64 64" fill="none">
          <rect
            x={10}
            y={22}
            width={24}
            height={20}
            rx={10}
            stroke={C.blue}
            strokeWidth={5}
          />
          <rect
            x={30}
            y={22}
            width={24}
            height={20}
            rx={10}
            stroke={C.emerald}
            strokeWidth={5}
          />
          <circle cx={21} cy={32} r={3.5} fill={C.blue} />
          <circle cx={43} cy={32} r={3.5} fill={C.emerald} />
        </svg>
      </div>

      <div style={{ textAlign: 'center' }}>
        <div
          style={{
            fontFamily: FONT_SANS,
            fontSize: 68,
            fontWeight: 900,
            letterSpacing: '-0.025em',
            lineHeight: 1.12,
          }}
        >
          What is <span style={{ color: C.blue }}>LangChain</span>?
        </div>
        <div
          style={{
            fontFamily: FONT_SANS,
            fontSize: 28,
            fontWeight: 500,
            color: C.muted,
            marginTop: 14,
          }}
        >
          Explain • Small Example • Interview Answer
        </div>
      </div>

      {showCompare && (
        <div
          style={{
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 24,
            marginTop: 12,
            transform: `scale(${0.86 + 0.14 * compareSpring})`,
            opacity: compareSpring,
          }}
        >
          <div
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 16,
            }}
          >
            <div
              style={{
                flex: 1,
                padding: '26px 20px',
                borderRadius: 20,
                backgroundColor: C.card,
                border: `1.5px solid ${C.emerald}88`,
                textAlign: 'center',
              }}
            >
              <div style={{ fontSize: 32, fontWeight: 800, color: C.emerald }}>LangChain</div>
              <div style={{ fontSize: 22, color: C.muted, marginTop: 6 }}>
                Orchestration Layer
              </div>
            </div>

            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: '50%',
                border: `2.5px solid ${C.red}`,
                backgroundColor: 'rgba(239, 68, 68, 0.16)',
                boxShadow: `0 0 22px rgba(239, 68, 68, 0.35)`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 34,
                fontWeight: 900,
                color: C.red,
                flexShrink: 0,
              }}
            >
              ≠
            </div>

            <div
              style={{
                flex: 1,
                padding: '26px 20px',
                borderRadius: 20,
                backgroundColor: C.card,
                border: `1.5px solid ${C.purple}77`,
                textAlign: 'center',
              }}
            >
              <div style={{ fontSize: 32, fontWeight: 800, color: C.purple }}>AI Model</div>
              <div style={{ fontSize: 22, color: C.muted, marginTop: 6 }}>
                LLM (GPT / Gemini)
              </div>
            </div>
          </div>

          <div
            style={{
              padding: '12px 32px',
              borderRadius: 12,
              border: `1.5px solid ${C.red}99`,
              backgroundColor: 'rgba(239, 68, 68, 0.14)',
              fontFamily: FONT_MONO,
              fontSize: 23,
              fontWeight: 800,
              letterSpacing: '0.16em',
              color: C.red,
            }}
          >
            NOT AN AI MODEL
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 2: RAW LLM VS LANGCHAIN ARCHITECTURE                                 */
/* -------------------------------------------------------------------------- */
const Scene2Architecture: React.FC<{
  lcOffset: number;
  swapOffset: number;
}> = ({ lcOffset, swapOffset }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const hasLangChain = frame >= lcOffset;
  const lcSpring = spring({
    frame: Math.max(0, frame - lcOffset),
    fps,
    config: { damping: 14, stiffness: 170 },
  });

  const swapLocal = Math.max(0, frame - swapOffset);
  const modelName =
    frame < swapOffset
      ? 'Standalone LLM'
      : swapLocal < 18
        ? 'Gemini Model'
        : 'Claude Model';
  const showSwapBadge = frame >= swapOffset;

  const dotProg = (frame * 0.04) % 1;

  const cards = [
    {
      title: 'Private Data',
      sub: 'PDFs • Docs • DB',
      color: C.blue,
      enter: 24,
      icon: 'doc' as const,
    },
    {
      title: 'Tools & APIs',
      sub: 'Live Actions',
      color: C.amber,
      enter: 42,
      icon: 'plug' as const,
    },
    {
      title: 'Memory',
      sub: 'Chat Context',
      color: C.emerald,
      enter: 60,
      icon: 'mem' as const,
    },
  ];

  return (
    <AbsoluteFill
      style={{
        padding: '150px 46px 350px 46px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 24,
      }}
    >
      <div style={{ alignSelf: 'flex-start' }}>
        <PillBadge text="HOW IT WORKS" color={C.emerald} />
      </div>

      <SceneTitle
        parts={[
          { text: 'Raw ' },
          { text: 'LLM', color: C.purple },
          { text: ' vs ' },
          { text: 'LangChain', color: C.emerald },
        ]}
      />

      {/* Top LLM Box */}
      <div
        style={{
          position: 'relative',
          width: 610,
          borderRadius: 22,
          backgroundColor: C.card,
          border: `2px solid ${C.purple}`,
          padding: '24px 30px',
          textAlign: 'center',
          boxShadow: '0 0 36px rgba(167, 139, 250, 0.16)',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 8,
          }}
        >
          <span
            style={{
              padding: '4px 14px',
              borderRadius: 8,
              backgroundColor: 'rgba(167, 139, 250, 0.18)',
              fontFamily: FONT_MONO,
              fontSize: 18,
              fontWeight: 700,
              color: C.purple,
            }}
          >
            AI MODEL
          </span>

          {showSwapBadge && (
            <span
              style={{
                padding: '4px 14px',
                borderRadius: 8,
                border: `1.5px solid ${C.emerald}`,
                backgroundColor: 'rgba(16, 185, 129, 0.16)',
                fontFamily: FONT_MONO,
                fontSize: 18,
                fontWeight: 800,
                color: C.emerald,
              }}
            >
              ⇄ SWAP ANY
            </span>
          )}
        </div>

        <div style={{ fontSize: 40, fontWeight: 900, color: C.white }}>{modelName}</div>
        <div style={{ fontFamily: FONT_MONO, fontSize: 21, color: C.muted, marginTop: 6 }}>
          {hasLangChain
            ? showSwapBadge
              ? 'Same LangChain Code • Swap Model'
              : 'Connected via Standard Interface'
            : 'Prompt In → Text Out Only'}
        </div>
      </div>

      {/* Connector Area + Optional LangChain Bridge */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: 295,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <svg
          width={980}
          height={295}
          viewBox="0 0 980 295"
          style={{ position: 'absolute', inset: 0, overflow: 'visible' }}
        >
          {!hasLangChain ? (
            <>
              {[
                { x1: 350, x2: 165 },
                { x1: 490, x2: 490 },
                { x1: 630, x2: 815 },
              ].map((ln, idx) => (
                <g key={idx}>
                  <line
                    x1={ln.x1}
                    y1={0}
                    x2={ln.x2}
                    y2={295}
                    stroke={C.red}
                    strokeWidth={3}
                    strokeDasharray="10 10"
                    strokeOpacity={0.7}
                  />
                  <circle
                    cx={(ln.x1 + ln.x2) / 2}
                    cy={148}
                    r={20}
                    fill="#1A0C12"
                    stroke={C.red}
                    strokeWidth={2.5}
                  />
                  <text
                    x={(ln.x1 + ln.x2) / 2}
                    y={156}
                    textAnchor="middle"
                    fill={C.red}
                    fontSize={22}
                    fontWeight={900}
                  >
                    ✕
                  </text>
                </g>
              ))}
            </>
          ) : (
            <>
              {/* Top trunk: LLM -> LangChain */}
              <line x1={490} y1={0} x2={490} y2={82} stroke={C.emerald} strokeWidth={4} />
              <circle cx={490} cy={82 * dotProg} r={7} fill={C.emerald} />

              {/* Bottom 3 branches: LangChain -> Data, Tools, Memory */}
              <path
                d="M 330 205 C 270 245, 200 245, 165 295"
                fill="none"
                stroke={C.blue}
                strokeWidth={4}
              />
              <circle
                cx={interpolate(dotProg, [0, 1], [315, 165])}
                cy={interpolate(dotProg, [0, 1], [212, 290])}
                r={7}
                fill={C.blue}
              />

              <line x1={490} y1={205} x2={490} y2={295} stroke={C.amber} strokeWidth={4} />
              <circle
                cx={490}
                cy={205 + 90 * dotProg}
                r={7}
                fill={C.amber}
              />

              <path
                d="M 650 205 C 710 245, 780 245, 815 295"
                fill="none"
                stroke={C.emerald}
                strokeWidth={4}
              />
              <circle
                cx={interpolate(dotProg, [0, 1], [665, 815])}
                cy={interpolate(dotProg, [0, 1], [212, 290])}
                r={7}
                fill={C.emerald}
              />
            </>
          )}
        </svg>

        {hasLangChain && (
          <div
            style={{
              position: 'relative',
              zIndex: 5,
              width: 720,
              borderRadius: 22,
              backgroundColor: '#0A201B',
              border: `2px solid ${C.emerald}`,
              boxShadow: '0 0 42px rgba(16, 185, 129, 0.30)',
              padding: '22px 30px',
              textAlign: 'center',
              transform: `scale(${lcSpring})`,
            }}
          >
            <span
              style={{
                display: 'inline-block',
                padding: '4px 16px',
                borderRadius: 8,
                backgroundColor: 'rgba(16, 185, 129, 0.22)',
                fontFamily: FONT_MONO,
                fontSize: 18,
                fontWeight: 800,
                color: C.emerald,
                marginBottom: 8,
              }}
            >
              OPEN-SOURCE FRAMEWORK
            </span>
            <div style={{ fontSize: 40, fontWeight: 900, color: C.white }}>LangChain</div>
            <div style={{ fontFamily: FONT_MONO, fontSize: 20, color: C.muted, marginTop: 4 }}>
              Standard Interface + Workflow Orchestrator
            </div>
          </div>
        )}
      </div>

      {/* 3 Bottom Capability Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: 18,
          width: '100%',
        }}
      >
        {cards.map((c) => {
          const s = spring({
            frame: Math.max(0, frame - c.enter),
            fps,
            config: { damping: 14, stiffness: 185 },
          });
          return (
            <div
              key={c.title}
              style={{
                borderRadius: 20,
                backgroundColor: C.card,
                border: `1.5px solid ${c.color}99`,
                padding: '24px 16px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 12,
                textAlign: 'center',
                transform: `scale(${s})`,
              }}
            >
              <div
                style={{
                  width: 58,
                  height: 58,
                  borderRadius: 14,
                  border: `1.5px solid ${c.color}66`,
                  backgroundColor: `${c.color}14`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {c.icon === 'doc' && (
                  <svg width={30} height={30} viewBox="0 0 24 24" fill="none">
                    <rect x={5} y={3} width={14} height={18} rx={2.5} stroke={c.color} strokeWidth={2} />
                    <path d="M8.5 8h7M8.5 12h7M8.5 16h4" stroke={c.color} strokeWidth={2} strokeLinecap="round" />
                  </svg>
                )}
                {c.icon === 'plug' && (
                  <svg width={30} height={30} viewBox="0 0 24 24" fill="none">
                    <path
                      d="M9 3v4M15 3v4M7 7h10v4a5 5 0 0 1-10 0V7zM12 16v5"
                      stroke={c.color}
                      strokeWidth={2}
                      strokeLinecap="round"
                    />
                  </svg>
                )}
                {c.icon === 'mem' && (
                  <svg width={30} height={30} viewBox="0 0 24 24" fill="none">
                    <circle cx={12} cy={12} r={9} stroke={c.color} strokeWidth={2} />
                    <circle cx={9} cy={10} r={1.8} fill={c.color} />
                    <circle cx={15} cy={10} r={1.8} fill={c.color} />
                    <circle cx={12} cy={15.5} r={1.8} fill={c.color} />
                  </svg>
                )}
              </div>
              <div style={{ fontSize: 27, fontWeight: 800, color: C.white }}>{c.title}</div>
              <div style={{ fontFamily: FONT_MONO, fontSize: 19, color: C.muted }}>{c.sub}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 3: COMPANY PDF CHATBOT + API WORKFLOW                                */
/* -------------------------------------------------------------------------- */
const Scene3Workflow: React.FC<{
  askOffset: number;
  ragOffset: number;
  apiOffset: number;
}> = ({ askOffset, ragOffset, apiOffset }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const qSpring = spring({
    frame: Math.max(0, frame - Math.min(askOffset, 18)),
    fps,
    config: { damping: 14, stiffness: 180 },
  });
  const step1Spring = spring({
    frame: Math.max(0, frame - ragOffset),
    fps,
    config: { damping: 14, stiffness: 185 },
  });
  const step2Spring = spring({
    frame: Math.max(0, frame - (ragOffset + 32)),
    fps,
    config: { damping: 14, stiffness: 185 },
  });
  const step3Spring = spring({
    frame: Math.max(0, frame - (ragOffset + 78)),
    fps,
    config: { damping: 14, stiffness: 185 },
  });
  const apiSpring = spring({
    frame: Math.max(0, frame - apiOffset),
    fps,
    config: { damping: 14, stiffness: 185 },
  });

  const dot = (frame * 0.05) % 1;

  return (
    <AbsoluteFill
      style={{
        padding: '150px 44px 350px 44px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 20,
      }}
    >
      <div style={{ alignSelf: 'flex-start' }}>
        <PillBadge text="SMALL EXAMPLE" color={C.blue} />
      </div>

      <div style={{ textAlign: 'center' }}>
        <SceneTitle
          parts={[
            { text: 'Company ' },
            { text: 'PDF Chatbot', color: C.blue },
            { text: ' + ' },
            { text: 'API', color: C.amber },
          ]}
        />
        <div
          style={{
            fontFamily: FONT_MONO,
            fontSize: 20,
            letterSpacing: '0.2em',
            color: C.dim,
            marginTop: 8,
          }}
        >
          ILLUSTRATIVE WORKFLOW EXAMPLE
        </div>
      </div>

      {/* User Query Row */}
      <div
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          gap: 18,
          transform: `scale(${qSpring})`,
        }}
      >
        <div
          style={{
            width: 102,
            height: 102,
            borderRadius: '50%',
            border: `2.5px solid ${C.blue}`,
            backgroundColor: '#0A172A',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <svg width={64} height={64} viewBox="0 0 64 64">
            <circle cx={32} cy={24} r={12} fill="#E0A882" />
            <path d="M20 20c0-8 24-8 24 0-3-5-21-5-24 0z" fill="#1F2937" />
            <path d="M14 54c2-11 34-11 36 0" fill="#2563EB" />
          </svg>
        </div>

        <div
          style={{
            flex: 1,
            padding: '18px 24px',
            borderRadius: 18,
            backgroundColor: C.card,
            border: `1.5px solid ${C.blue}`,
          }}
        >
          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: 17,
              letterSpacing: '0.14em',
              color: C.blue,
              marginBottom: 4,
            }}
          >
            USER QUERY
          </div>
          <div style={{ fontSize: 30, fontWeight: 800, color: C.white }}>
            &ldquo;What is the refund policy?&rdquo;
          </div>
        </div>
      </div>

      {/* Step Grid */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 26,
          marginTop: 6,
        }}
      >
        {/* Top Left: Step 1 PDF */}
        <div
          style={{
            borderRadius: 18,
            backgroundColor: C.card,
            border: `1.5px solid ${C.blue}`,
            padding: '20px 18px',
            transform: `scale(${step1Spring})`,
          }}
        >
          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: 18,
              fontWeight: 800,
              color: C.blue,
              marginBottom: 14,
            }}
          >
            1. COMPANY_POLICY.PDF
          </div>
          <div
            style={{
              height: 10,
              width: '72%',
              borderRadius: 6,
              backgroundColor: 'rgba(255,255,255,0.1)',
              marginBottom: 10,
            }}
          />
          <div
            style={{
              padding: '12px 14px',
              borderRadius: 12,
              border: `1.5px solid ${C.blue}`,
              backgroundColor: 'rgba(56,189,248,0.10)',
              fontFamily: FONT_MONO,
              fontSize: 21,
              fontWeight: 700,
              color: C.white,
            }}
          >
            ✓ 7-day full refund...
          </div>
          <div
            style={{
              height: 10,
              width: '58%',
              borderRadius: 6,
              backgroundColor: 'rgba(255,255,255,0.1)',
              marginTop: 10,
            }}
          />
        </div>

        {/* Top Right: Step 2 LangChain */}
        <div
          style={{
            borderRadius: 18,
            backgroundColor: C.card,
            border: `1.5px solid ${C.emerald}`,
            padding: '20px 18px',
            transform: `scale(${step2Spring})`,
          }}
        >
          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: 18,
              fontWeight: 800,
              color: C.emerald,
              marginBottom: 8,
            }}
          >
            2. LANGCHAIN
          </div>
          <div style={{ fontSize: 28, fontWeight: 800, color: C.white, marginBottom: 10 }}>
            Retrieve → Prompt
          </div>
          <div
            style={{
              padding: '12px 14px',
              borderRadius: 12,
              backgroundColor: 'rgba(16,185,129,0.09)',
              border: '1px solid rgba(16,185,129,0.35)',
              fontFamily: FONT_MONO,
              fontSize: 19,
              lineHeight: 1.4,
              color: C.muted,
            }}
          >
            <div>Context: 7-day refund</div>
            <div>Q: Refund policy?</div>
          </div>
        </div>

        {/* Bottom Left: Tool Call API */}
        <div
          style={{
            borderRadius: 18,
            backgroundColor: C.card,
            border: `1.5px solid ${C.amber}`,
            padding: '20px 18px',
            transform: `scale(${apiSpring})`,
            opacity: frame >= apiOffset ? 1 : 0,
          }}
        >
          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: 18,
              fontWeight: 800,
              color: C.amber,
              marginBottom: 8,
            }}
          >
            + TOOL CALL (API)
          </div>
          <div style={{ fontSize: 27, fontWeight: 800, color: C.white, marginBottom: 10 }}>
            Order Status API
          </div>
          <div
            style={{
              padding: '10px 12px',
              borderRadius: 10,
              backgroundColor: 'rgba(245,158,11,0.12)',
              fontFamily: FONT_MONO,
              fontSize: 19,
              fontWeight: 700,
              color: C.amber,
            }}
          >
            GET /order/482 → Shipped
          </div>
        </div>

        {/* Bottom Right: Step 3 LLM Grounded Answer */}
        <div
          style={{
            borderRadius: 18,
            backgroundColor: C.card,
            border: `1.5px solid ${C.purple}`,
            padding: '20px 18px',
            transform: `scale(${step3Spring})`,
          }}
        >
          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: 18,
              fontWeight: 800,
              color: C.purple,
              marginBottom: 10,
            }}
          >
            3. LLM → GROUNDED ANSWER
          </div>
          <div
            style={{
              padding: '14px 14px',
              borderRadius: 12,
              border: `1.5px solid ${C.emerald}88`,
              backgroundColor: 'rgba(16,185,129,0.09)',
              fontFamily: FONT_MONO,
              fontSize: 20,
              fontWeight: 700,
              lineHeight: 1.38,
              color: C.white,
            }}
          >
            &ldquo;7-day full refund available per Company_Policy.pdf.&rdquo;
          </div>
        </div>

        {/* Connector Arrows Overlay */}
        <svg
          width={992}
          height={420}
          viewBox="0 0 992 420"
          style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'visible' }}
        >
          {frame >= ragOffset + 32 && (
            <>
              <line x1={474} y1={95} x2={514} y2={95} stroke={C.blue} strokeWidth={4} />
              <circle cx={474 + 40 * dot} cy={95} r={6} fill={C.blue} />
            </>
          )}
          {frame >= ragOffset + 78 && (
            <>
              <line x1={740} y1={194} x2={740} y2={228} stroke={C.purple} strokeWidth={4} />
              <circle cx={740} cy={194 + 34 * dot} r={6} fill={C.purple} />
            </>
          )}
          {frame >= apiOffset && (
            <>
              <path
                d="M 555 190 Q 410 205 260 228"
                fill="none"
                stroke={C.amber}
                strokeWidth={3.5}
                strokeDasharray="8 8"
              />
              <circle
                cx={interpolate(dot, [0, 1], [555, 260])}
                cy={interpolate(dot, [0, 1], [190, 228])}
                r={6}
                fill={C.amber}
              />
            </>
          )}
        </svg>
      </div>

      {/* Footer summary pill */}
      {frame >= apiOffset && (
        <div
          style={{
            width: '100%',
            padding: '14px 20px',
            borderRadius: 14,
            backgroundColor: C.card,
            border: `1px solid ${C.border}`,
            textAlign: 'center',
            fontFamily: FONT_SANS,
            fontSize: 24,
            fontWeight: 700,
            color: C.white,
            transform: `scale(${apiSpring})`,
          }}
        >
          PDF Retrieval (RAG) + Live API Tools = One Connected Workflow
        </div>
      )}
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 4: WHEN TO USE LANGCHAIN                                             */
/* -------------------------------------------------------------------------- */
const Scene4WhenToUse: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const leftSpring = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 175 },
  });
  const rightSpring = spring({
    frame: Math.max(0, frame - 20),
    fps,
    config: { damping: 14, stiffness: 175 },
  });

  return (
    <AbsoluteFill
      style={{
        padding: '150px 46px 350px 46px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 32,
      }}
    >
      <div style={{ alignSelf: 'flex-start' }}>
        <PillBadge text="WHEN TO USE" color={C.amber} />
      </div>

      <SceneTitle parts={[{ text: 'When to Use It?' }]} />

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 22,
          width: '100%',
        }}
      >
        {/* Left Red Card */}
        <div
          style={{
            borderRadius: 24,
            backgroundColor: C.card,
            border: `1.5px solid ${C.red}88`,
            padding: '34px 26px',
            display: 'flex',
            flexDirection: 'column',
            gap: 22,
            transform: `scale(${leftSpring})`,
          }}
        >
          <span
            style={{
              alignSelf: 'flex-start',
              padding: '8px 18px',
              borderRadius: 10,
              backgroundColor: 'rgba(239,68,68,0.16)',
              border: `1px solid ${C.red}66`,
              fontFamily: FONT_MONO,
              fontSize: 20,
              fontWeight: 800,
              color: C.red,
            }}
          >
            ✕ NOT NEEDED
          </span>

          <div style={{ fontSize: 38, fontWeight: 900, color: C.white }}>Single Prompt</div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 18, fontSize: 25, color: C.muted }}>
            <div>• Simple 1-step Q&amp;A</div>
            <div>• Direct LLM API is faster &amp; simpler</div>
            <div>• Zero extra abstraction</div>
          </div>
        </div>

        {/* Right Green Card */}
        <div
          style={{
            borderRadius: 24,
            backgroundColor: '#0A1E1B',
            border: `2px solid ${C.emerald}`,
            boxShadow: '0 0 36px rgba(16, 185, 129, 0.22)',
            padding: '34px 26px',
            display: 'flex',
            flexDirection: 'column',
            gap: 22,
            transform: `scale(${rightSpring})`,
          }}
        >
          <span
            style={{
              alignSelf: 'flex-start',
              padding: '8px 18px',
              borderRadius: 10,
              backgroundColor: 'rgba(16,185,129,0.2)',
              border: `1px solid ${C.emerald}88`,
              fontFamily: FONT_MONO,
              fontSize: 20,
              fontWeight: 800,
              color: C.emerald,
            }}
          >
            ✓ USE LANGCHAIN
          </span>

          <div style={{ fontSize: 38, fontWeight: 900, lineHeight: 1.15, color: C.white }}>
            Multi-Step Workflows
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 18, fontSize: 25, color: C.white }}>
            <div>• Private Docs (RAG)</div>
            <div>• External APIs &amp; Tools</div>
            <div>• Memory &amp; AI Agents</div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 5: CRISP INTERVIEW ANSWER & CTA END SCREEN                           */
/* -------------------------------------------------------------------------- */
const Scene5InterviewAndCta: React.FC<{
  partBOffset: number;
  ctaOffset: number;
}> = ({ partBOffset, ctaOffset }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const isCta = frame >= ctaOffset;
  const quoteSpring = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 170 },
  });
  const ctaSpring = spring({
    frame: Math.max(0, frame - ctaOffset),
    fps,
    config: { damping: 14, stiffness: 170 },
  });

  const hl1 = frame >= 22;
  const hl2 = frame >= Math.floor(partBOffset * 0.55);
  const hl3 = frame >= partBOffset + 12;
  const hl4 = frame >= partBOffset + 75;

  const ctaProgress = interpolate(frame - ctaOffset, [0, 95], [22, 86], CLAMP);

  const badgeStyle = (active: boolean, col: string): React.CSSProperties => ({
    padding: '2px 10px',
    borderRadius: 8,
    backgroundColor: active ? `${col}30` : 'transparent',
    color: active ? col : C.white,
    fontWeight: active ? 900 : 700,
  });

  if (isCta) {
    const tags = ['Data (RAG)', 'Tools & APIs', 'Memory', 'AI Agents'];
    return (
      <AbsoluteFill
        style={{
          padding: '150px 48px 350px 48px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 32,
          transform: `scale(${0.92 + 0.08 * ctaSpring})`,
          opacity: ctaSpring,
        }}
      >
        <div style={{ alignSelf: 'flex-start' }}>
          <PillBadge text="MLEXPLAINER" color={C.emerald} />
        </div>

        <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', justifyContent: 'center' }}>
          {tags.map((t) => (
            <div
              key={t}
              style={{
                padding: '12px 22px',
                borderRadius: 12,
                backgroundColor: C.card,
                border: `1px solid ${C.border}`,
                fontFamily: FONT_SANS,
                fontSize: 25,
                fontWeight: 700,
                color: C.white,
              }}
            >
              {t}
            </div>
          ))}
        </div>

        <div
          style={{
            width: '100%',
            borderRadius: 26,
            background:
              'linear-gradient(180deg, rgba(14, 34, 34, 0.94) 0%, rgba(10, 17, 28, 0.96) 100%)',
            border: `1.5px solid ${C.emerald}77`,
            boxShadow: '0 0 46px rgba(16, 185, 129, 0.2)',
            padding: '48px 38px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 24,
            textAlign: 'center',
          }}
        >
          <span
            style={{
              fontFamily: FONT_MONO,
              fontSize: 28,
              fontWeight: 700,
              color: C.blue,
            }}
          >
            @mlexplainer
          </span>

          <div
            style={{
              fontFamily: FONT_SANS,
              fontSize: 48,
              fontWeight: 900,
              color: C.white,
            }}
          >
            Follow for Daily AI &amp; ML
          </div>

          <div
            style={{
              width: '100%',
              height: 16,
              borderRadius: 99,
              backgroundColor: 'rgba(255,255,255,0.1)',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${ctaProgress}%`,
                height: '100%',
                borderRadius: 99,
                background: `linear-gradient(90deg, ${C.blue}, ${C.emerald})`,
              }}
            />
          </div>

          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: 22,
              letterSpacing: '0.26em',
              color: C.muted,
            }}
          >
            LEARN • BUILD • EVOLVE
          </div>
        </div>
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill
      style={{
        padding: '150px 46px 350px 46px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 26,
      }}
    >
      <div style={{ alignSelf: 'flex-start' }}>
        <PillBadge text="INTERVIEW ANSWER" color={C.amber} />
      </div>

      {/* Interviewer vs Candidate Row */}
      <div
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-around',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
          <svg width={96} height={96} viewBox="0 0 64 64">
            <rect x={14} y={50} width={36} height={4} rx={2} fill="rgba(255,255,255,0.18)" />
            <circle cx={32} cy={22} r={12} fill="#E0A882" />
            <path d="M20 18c0-7 24-7 24 0-3-4-21-4-24 0z" fill="#111827" />
            <rect x={22} y={19} width={8.5} height={5.5} rx={2} stroke={C.amber} strokeWidth={1.6} fill="none" />
            <rect x={33.5} y={19} width={8.5} height={5.5} rx={2} stroke={C.amber} strokeWidth={1.6} fill="none" />
            <line x1={30.5} y1={21.5} x2={33.5} y2={21.5} stroke={C.amber} strokeWidth={1.6} />
            <path d="M28 28c2.5 2 5.5 2 8 0" stroke="#78350F" strokeWidth={1.6} fill="none" strokeLinecap="round" />
            <path d="M16 52c2-11 30-11 32 0" fill="#334155" />
            <polygon points="32,45 28,39 36,39" fill="#FFF" />
          </svg>
          <span style={{ fontFamily: FONT_MONO, fontSize: 19, color: C.muted }}>
            INTERVIEWER
          </span>
        </div>

        <div style={{ textAlign: 'center' }}>
          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: 22,
              fontWeight: 800,
              letterSpacing: '0.08em',
              color: C.amber,
              marginBottom: 8,
            }}
          >
            CRISP 2-LINE ANSWER
          </div>
          <div
            style={{
              width: 170,
              height: 4,
              borderRadius: 99,
              background: `linear-gradient(90deg, ${C.amber}, ${C.emerald})`,
            }}
          />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
          <svg width={96} height={96} viewBox="0 0 64 64">
            <rect x={14} y={50} width={36} height={4} rx={2} fill="rgba(16,185,129,0.28)" />
            <circle cx={32} cy={22} r={12} fill="#E0A882" />
            <path d="M20 18c0-7 24-7 24 0-3-4-21-4-24 0z" fill="#111827" />
            <circle cx={27.5} cy={21.5} r={1.6} fill="#111827" />
            <circle cx={36.5} cy={21.5} r={1.6} fill="#111827" />
            <path d="M28 27.5c2.5 2 5.5 2 8 0" stroke="#78350F" strokeWidth={1.6} fill="none" strokeLinecap="round" />
            <path d="M16 52c2-11 30-11 32 0" fill={C.emerald} />
          </svg>
          <span style={{ fontFamily: FONT_MONO, fontSize: 19, color: C.emerald }}>
            YOU (CANDIDATE)
          </span>
        </div>
      </div>

      {/* Quote Card */}
      <div
        style={{
          width: '100%',
          borderRadius: 24,
          backgroundColor: C.card,
          border: `1.5px solid ${C.amber}88`,
          padding: '36px 34px',
          boxShadow: '0 24px 60px rgba(0,0,0,0.55)',
          transform: `scale(${quoteSpring})`,
        }}
      >
        <div
          style={{
            fontFamily: FONT_SANS,
            fontSize: 54,
            fontWeight: 900,
            lineHeight: 0.6,
            color: C.amber,
            opacity: 0.45,
            marginBottom: 14,
          }}
        >
          &ldquo;
        </div>

        <div
          style={{
            fontFamily: FONT_SANS,
            fontSize: 34,
            fontWeight: 700,
            lineHeight: 1.5,
            color: C.white,
          }}
        >
          LangChain is an{' '}
          <span style={badgeStyle(hl1, C.emerald)}>open-source framework</span>{' '}
          for building{' '}
          <span style={badgeStyle(hl2, C.blue)}>LLM apps and agents</span>.
          <div style={{ height: 22 }} />
          It connects models to{' '}
          <span style={badgeStyle(hl3, C.amber)}>
            external data, tools, and memory
          </span>{' '}
          to orchestrate{' '}
          <span style={badgeStyle(hl4, C.emerald)}>multi-step workflows</span>.
        </div>
      </div>

      <div
        style={{
          fontFamily: FONT_MONO,
          fontSize: 20,
          letterSpacing: '0.14em',
          color: C.amber,
        }}
      >
        ★ SAVE THIS FOR YOUR NEXT AI INTERVIEW
      </div>
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* MAIN COMPOSITION                                                           */
/* -------------------------------------------------------------------------- */
export const Ep07LangChainVideo: React.FC<Ep07LangChainProps> = ({ timings }) => {
  const { durationInFrames } = useVideoConfig();

  const f = (id: string, fallback: number) => timings.cues[id]?.startFrame ?? fallback;

  const s1Start = f('s1_hook', 0);
  const s1NotAi = f('s1_not_ai', 80);

  const s2Start = f('s2_raw', 160);
  const s2Lc = f('s2_lc', 328);
  const s2Swap = f('s2_swap', 473);

  const s3Start = f('s3_intro', 533);
  const s3Ask = f('s3_ask', 653);
  const s3Rag = f('s3_rag', 747);
  const s3Api = f('s3_api', 950);

  const s4Start = f('s4_when', 1042);

  const s5Start = f('s5_int_a', 1184);
  const s5PartB = f('s5_int_b', 1335);
  const s5Cta = f('s5_cta', 1497);

  const segments = [s1Start, s2Start, s3Start, s4Start, s5Start];

  const clickFrames = [
    s1NotAi,
    s2Start + 24,
    s2Start + 42,
    s2Start + 60,
    s2Swap,
    s3Rag,
    s3Rag + 32,
    s3Rag + 78,
    s3Api,
    s4Start + 20,
    s5Start + 22,
    s5PartB + 12,
  ];
  const whooshFrames = [s2Start, s2Lc, s3Start, s4Start, s5Start, s5Cta];
  const bassFrames = [s1NotAi, s2Lc, s3Api, s4Start, s5Cta];

  return (
    <AbsoluteFill
      style={{
        backgroundColor: C.bg,
        fontFamily: FONT_SANS,
        color: C.white,
        overflow: 'hidden',
      }}
    >
      <AudioTrack audioFile={timings.audioFile} />

      {/* Low-volume (-25dB ~= 0.056) ambient tech beat */}
      <Audio
        loop
        src={staticFile('audio/bg-ambient.wav')}
        volume={(fNum) =>
          fNum > durationInFrames - 22
            ? interpolate(fNum, [durationInFrames - 22, durationInFrames], [0.056, 0], CLAMP)
            : 0.056
        }
      />

      <SfxAt frames={clickFrames} src="audio/ui-click.wav" volume={0.22} duration={6} />
      <SfxAt frames={whooshFrames} src="audio/whoosh.wav" volume={0.24} duration={12} />
      <SfxAt frames={bassFrames} src="audio/bass-pulse.wav" volume={0.26} duration={16} />

      <ObsidianGridBackground />
      <PersistentHeader segmentStarts={segments} />

      <Sequence from={s1Start} durationInFrames={s2Start - s1Start}>
        <Scene1Hook notAiOffset={s1NotAi - s1Start} />
      </Sequence>

      <Sequence from={s2Start} durationInFrames={s3Start - s2Start}>
        <Scene2Architecture
          lcOffset={s2Lc - s2Start}
          swapOffset={s2Swap - s2Start}
        />
      </Sequence>

      <Sequence from={s3Start} durationInFrames={s4Start - s3Start}>
        <Scene3Workflow
          askOffset={s3Ask - s3Start}
          ragOffset={s3Rag - s3Start}
          apiOffset={s3Api - s3Start}
        />
      </Sequence>

      <Sequence from={s4Start} durationInFrames={s5Start - s4Start}>
        <Scene4WhenToUse />
      </Sequence>

      <Sequence from={s5Start} durationInFrames={durationInFrames - s5Start}>
        <Scene5InterviewAndCta
          partBOffset={s5PartB - s5Start}
          ctaOffset={s5Cta - s5Start}
        />
      </Sequence>

      <KaraokeCaptionBar words={timings.words} />
    </AbsoluteFill>
  );
};
