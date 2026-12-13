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

export interface Ep01AiVsMlVsDlProps {
  timings: TimingsManifest;
}

const C = {
  bg: '#060913',
  card: '#0D1426',
  cardBorder: 'rgba(56, 189, 248, 0.25)',
  white: '#FFFFFF',
  muted: '#94A3B8',
  cyan: '#38BDF8',
  amber: '#F59E0B',
  green: '#10B981',
  red: '#EF4444',
  indigo: '#818CF8',
  purple: '#A855F7',
} as const;

const CLAMP = {
  extrapolateLeft: 'clamp' as const,
  extrapolateRight: 'clamp' as const,
};

const EASE_OUT = Easing.out(Easing.cubic);

function findWordFrame(
  words: WordTiming[],
  pattern: RegExp,
  minFrame: number,
  fallback: number
): number {
  const found = words.find(
    (w) => w.startFrame >= minFrame && pattern.test(w.word)
  );
  return found ? found.startFrame : fallback;
}

/* -------------------------------------------------------------------------- */
/* REUSABLE UI & VECTOR HELPERS                                               */
/* -------------------------------------------------------------------------- */
const SfxTrigger: React.FC<{
  frames: number[];
  src: string;
  volume: number;
  duration?: number;
}> = ({ frames, src, volume, duration = 12 }) => (
  <>
    {frames.map((at, idx) => (
      <Sequence
        key={`${src}-${at}-${idx}`}
        from={Math.max(0, Math.round(at))}
        durationInFrames={duration}
      >
        <Audio src={staticFile(src)} volume={volume} />
      </Sequence>
    ))}
  </>
);

const SectionHeader: React.FC<{
  kicker?: string;
  badgeText: string;
  badgeColor: string;
  titleNode: React.ReactNode;
  subtitle?: string;
}> = ({ kicker, badgeText, badgeColor, titleNode, subtitle }) => {
  const frame = useCurrentFrame();
  const enter = interpolate(frame, [0, 12], [0, 1], { ...CLAMP, easing: EASE_OUT });
  return (
    <div
      style={{
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-start',
        gap: 14,
        opacity: enter,
        transform: `translateY(${interpolate(enter, [0, 1], [16, 0], CLAMP)}px)`,
      }}
    >
      {kicker && (
        <span
          style={{
            fontSize: 22,
            fontWeight: 700,
            letterSpacing: '0.14em',
            color: C.muted,
          }}
        >
          {kicker}
        </span>
      )}
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          padding: '8px 20px',
          borderRadius: 999,
          backgroundColor: `${badgeColor}1A`,
          border: `1.5px solid ${badgeColor}`,
        }}
      >
        <span
          style={{
            fontSize: 21,
            fontWeight: 800,
            letterSpacing: '0.08em',
            color: badgeColor,
          }}
        >
          {badgeText}
        </span>
      </div>
      <div
        style={{
          fontSize: 70,
          fontWeight: 900,
          lineHeight: 1.06,
          letterSpacing: '-0.03em',
          color: C.white,
        }}
      >
        {titleNode}
      </div>
      {subtitle && (
        <span style={{ fontSize: 28, fontWeight: 500, color: C.muted }}>
          {subtitle}
        </span>
      )}
    </div>
  );
};

const GlassCard: React.FC<{
  children: React.ReactNode;
  borderColor?: string;
  bg?: string;
  padding?: string;
  style?: React.CSSProperties;
}> = ({
  children,
  borderColor = C.cardBorder,
  bg = C.card,
  padding = '28px',
  style,
}) => (
  <div
    style={{
      width: '100%',
      backgroundColor: bg,
      border: `1px solid ${borderColor}`,
      borderRadius: 24,
      padding,
      boxShadow: `0 16px 40px rgba(0, 0, 0, 0.35), 0 0 24px ${borderColor}`,
      ...style,
    }}
  >
    {children}
  </div>
);

const PersonAvatar: React.FC<{
  variant: 'interviewer' | 'candidate';
  size?: number;
}> = ({ variant, size = 180 }) => {
  const isInterviewer = variant === 'interviewer';
  const shirtColor = isInterviewer ? '#0284C7' : C.amber;
  return (
    <svg width={size} height={size} viewBox="0 0 180 180">
      {/* Shoulders */}
      <path
        d="M32 164 C34 128, 146 128, 148 164 Z"
        fill={shirtColor}
      />
      {isInterviewer && (
        <polygon points="84,132 96,132 93,164 87,164" fill="#E0F2FE" />
      )}
      {/* Neck */}
      <rect x="76" y="106" width="28" height="24" rx="10" fill="#FDBA74" />
      {/* Head */}
      <circle cx="90" cy="76" r="38" fill="#FED7AA" />
      {/* Hair */}
      <path
        d="M52 72 C52 34, 128 34, 128 72 C122 54, 102 48, 90 50 C76 48, 58 54, 52 72 Z"
        fill="#1E293B"
      />
      {/* Glasses for interviewer */}
      {isInterviewer ? (
        <g stroke="#0F172A" strokeWidth="3.5" fill="rgba(56,189,248,0.18)">
          <rect x="62" y="66" width="22" height="16" rx="4" />
          <rect x="96" y="66" width="22" height="16" rx="4" />
          <line x1="84" y1="73" x2="96" y2="73" strokeWidth="3" />
          <circle cx="73" cy="74" r="3" fill="#0F172A" stroke="none" />
          <circle cx="107" cy="74" r="3" fill="#0F172A" stroke="none" />
        </g>
      ) : (
        <g fill="#0F172A">
          <circle cx="75" cy="74" r="4" />
          <circle cx="105" cy="74" r="4" />
        </g>
      )}
      {/* Friendly smile */}
      <path
        d="M78 92 Q90 102 102 92"
        fill="none"
        stroke="#0F172A"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
    </svg>
  );
};

/* -------------------------------------------------------------------------- */
/* DYNAMIC BOTTOM SUBTITLES (y: 1380px, 3-5 words, keyword accent highlight)  */
/* -------------------------------------------------------------------------- */
interface SubtitlePage {
  words: WordTiming[];
  startFrame: number;
  endFrame: number;
}

function buildSubtitlePages(words: WordTiming[]): SubtitlePage[] {
  const pages: SubtitlePage[] = [];
  for (let i = 0; i < words.length; i += 4) {
    const slice = words.slice(i, i + 4);
    if (slice.length === 0) continue;
    pages.push({
      words: slice,
      startFrame: slice[0].startFrame,
      endFrame: slice[slice.length - 1].endFrame,
    });
  }
  return pages;
}

function getKeywordColor(rawWord: string): string | null {
  const clean = rawWord.toLowerCase().replace(/[^a-z0-9]/g, '');
  if (
    clean === 'ai' ||
    clean === 'artificial' ||
    clean === 'intelligence' ||
    clean === 'human'
  ) {
    return C.cyan;
  }
  if (
    clean === 'ml' ||
    clean === 'machine' ||
    clean === 'learning' ||
    clean === 'predictions' ||
    clean === 'data'
  ) {
    return C.amber;
  }
  if (
    clean === 'dl' ||
    clean === 'deep' ||
    clean === 'neural' ||
    clean === 'networks' ||
    clean === 'complex'
  ) {
    return C.green;
  }
  return null;
}

/* -------------------------------------------------------------------------- */
/* SCENE 1: THE INTERVIEW HOOK                                                */
/* -------------------------------------------------------------------------- */
const Scene1Hook: React.FC<{
  aiWordAt: number;
  mlWordAt: number;
  dlWordAt: number;
}> = ({ aiWordAt, mlWordAt, dlWordAt }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cardsPop = spring({ frame, fps, config: { damping: 14, stiffness: 190 } });
  const badges = [
    { label: 'AI', color: C.cyan, at: aiWordAt },
    { label: 'ML', color: C.amber, at: mlWordAt },
    { label: 'DL', color: C.green, at: dlWordAt },
  ];
  const diffOpacity = interpolate(frame, [dlWordAt + 10, dlWordAt + 24], [0, 1], {
    ...CLAMP,
    easing: EASE_OUT,
  });

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 30 }}>
      <SfxTrigger frames={[aiWordAt, mlWordAt, dlWordAt]} src="audio/ui-click.wav" volume={0.28} />
      <SectionHeader
        kicker="THE INTERVIEW"
        badgeText="AI INTERVIEW QUESTION"
        badgeColor={C.amber}
        titleNode="AI vs ML vs DL"
      />

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 24,
          transform: `scale(${interpolate(cardsPop, [0, 1], [0.92, 1], CLAMP)})`,
          opacity: interpolate(cardsPop, [0, 1], [0, 1], CLAMP),
        }}
      >
        {[
          { variant: 'interviewer' as const, label: 'INTERVIEWER' },
          { variant: 'candidate' as const, label: 'CANDIDATE' },
        ].map((person) => (
          <GlassCard
            key={person.label}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 18,
              padding: '30px 20px',
            }}
          >
            <PersonAvatar variant={person.variant} size={196} />
            <span
              style={{
                fontSize: 25,
                fontWeight: 900,
                letterSpacing: '0.08em',
                color: C.white,
              }}
            >
              {person.label}
            </span>
          </GlassCard>
        ))}
      </div>

      {/* Sequential [ AI ] [ ML ] [ DL ] Badges */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 18 }}>
        {badges.map((b) => {
          const pop = spring({
            frame: Math.max(0, frame - b.at),
            fps,
            config: { damping: 12, stiffness: 220 },
          });
          return (
            <div
              key={b.label}
              style={{
                padding: '22px 12px',
                borderRadius: 20,
                backgroundColor: `${b.color}1F`,
                border: `2px solid ${b.color}`,
                boxShadow: `0 0 28px ${b.color}3D`,
                textAlign: 'center',
                fontSize: 44,
                fontWeight: 900,
                color: b.color,
                opacity: interpolate(pop, [0, 1], [0, 1], CLAMP),
                transform: `scale(${interpolate(pop, [0, 1], [0.65, 1], CLAMP)})`,
              }}
            >
              {b.label}
            </div>
          );
        })}
      </div>

      <div
        style={{
          fontSize: 40,
          fontWeight: 900,
          letterSpacing: '0.04em',
          color: C.amber,
          textAlign: 'left',
          opacity: diffOpacity,
        }}
      >
        WHAT&apos;S THE DIFFERENCE?
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 2: THE COMMON MISCONCEPTION                                          */
/* -------------------------------------------------------------------------- */
const Scene2Misconception: React.FC<{
  eqAt: number;
  notExactlyAt: number;
  breakDownAt: number;
}> = ({ eqAt, notExactlyAt, breakDownAt }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const quotePop = spring({ frame, fps, config: { damping: 15, stiffness: 190 } });
  const eqPop = spring({
    frame: Math.max(0, frame - eqAt),
    fps,
    config: { damping: 14, stiffness: 200 },
  });
  const redPop = spring({
    frame: Math.max(0, frame - notExactlyAt),
    fps,
    config: { damping: 11, stiffness: 240 },
  });
  const calloutAlpha = interpolate(frame, [breakDownAt, breakDownAt + 14], [0, 1], CLAMP);

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 28 }}>
      <SfxTrigger frames={[eqAt, notExactlyAt, breakDownAt]} src="audio/ui-click.wav" volume={0.3} />
      <SectionHeader
        kicker="THE MISCONCEPTION"
        badgeText="COMMON MISCONCEPTION"
        badgeColor={C.amber}
        titleNode={null}
      />

      {/* Candidate Quote Card */}
      <GlassCard
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 24,
          padding: '24px 28px',
          opacity: interpolate(quotePop, [0, 1], [0, 1], CLAMP),
          transform: `translateY(${interpolate(quotePop, [0, 1], [20, 0], CLAMP)}px)`,
        }}
      >
        <PersonAvatar variant="candidate" size={116} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <span style={{ fontSize: 21, fontWeight: 800, color: C.muted, letterSpacing: '0.08em' }}>
            CANDIDATE
          </span>
          <span style={{ fontSize: 40, fontWeight: 900, color: C.white, lineHeight: 1.15 }}>
            &ldquo;They are all the same!&rdquo;
          </span>
        </div>
      </GlassCard>

      {/* AI = ML = DL Card */}
      <GlassCard
        style={{
          padding: '34px 24px',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: 24,
          opacity: interpolate(eqPop, [0, 1], [0, 1], CLAMP),
          transform: `scale(${interpolate(eqPop, [0, 1], [0.9, 1], CLAMP)})`,
        }}
      >
        <span style={{ fontSize: 64, fontWeight: 900, color: C.cyan }}>AI</span>
        <span style={{ fontSize: 54, fontWeight: 900, color: C.white }}>=</span>
        <span style={{ fontSize: 64, fontWeight: 900, color: C.amber }}>ML</span>
        <span style={{ fontSize: 54, fontWeight: 900, color: C.white }}>=</span>
        <span style={{ fontSize: 64, fontWeight: 900, color: C.green }}>DL</span>
      </GlassCard>

      {/* Impact Coral Red NOT EXACTLY Card */}
      <GlassCard
        bg="rgba(239, 68, 68, 0.14)"
        borderColor="rgba(239, 68, 68, 0.65)"
        style={{
          padding: '32px 24px',
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
          opacity: interpolate(redPop, [0, 1], [0, 1], CLAMP),
          transform: `scale(${interpolate(redPop, [0, 1], [0.8, 1], CLAMP)})`,
        }}
      >
        <span style={{ fontSize: 56, fontWeight: 900, color: C.red, letterSpacing: '0.02em' }}>
          NOT EXACTLY!
        </span>
        <span style={{ fontSize: 28, fontWeight: 600, color: C.white }}>
          Related concepts, different meanings.
        </span>
      </GlassCard>

      <div
        style={{
          fontSize: 38,
          fontWeight: 900,
          color: C.cyan,
          letterSpacing: '0.04em',
          opacity: calloutAlpha,
        }}
      >
        LET&apos;S BREAK IT DOWN.
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 3: ARTIFICIAL INTELLIGENCE                                           */
/* -------------------------------------------------------------------------- */
const Scene3AI: React.FC<{
  reasonAt: number;
  problemAt: number;
  decisionAt: number;
}> = ({ reasonAt, problemAt, decisionAt }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cardPop = spring({ frame, fps, config: { damping: 14, stiffness: 185 } });
  const rows = [
    { num: '01', label: 'Reasoning', at: reasonAt },
    { num: '02', label: 'Problem solving', at: problemAt },
    { num: '03', label: 'Decision making', at: decisionAt },
  ];

  const particles = [
    { x: 140, y: 70, phase: 0 },
    { x: 780, y: 80, phase: 1.4 },
    { x: 190, y: 240, phase: 2.3 },
    { x: 750, y: 220, phase: 0.7 },
  ];

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 22 }}>
      <SfxTrigger frames={[reasonAt, problemAt, decisionAt]} src="audio/ui-click.wav" volume={0.28} />
      <SectionHeader
        badgeText="01 / ARTIFICIAL INTELLIGENCE"
        badgeColor={C.cyan}
        titleNode={
          <>
            Artificial
            <br />
            <span style={{ color: C.cyan }}>Intelligence</span>
          </>
        }
      />

      {/* Glowing Robot Card + Particles */}
      <GlassCard
        style={{
          position: 'relative',
          height: 310,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
          transform: `scale(${interpolate(cardPop, [0, 1], [0.92, 1], CLAMP)})`,
        }}
      >
        <svg viewBox="0 0 920 290" style={{ width: '100%', height: '100%' }}>
          {particles.map((p, idx) => (
            <circle
              key={idx}
              cx={p.x}
              cy={p.y + Math.sin(frame * 0.1 + p.phase) * 12}
              r={5.5}
              fill={C.cyan}
              opacity={0.7}
            />
          ))}
          {/* Antenna */}
          <line x1="460" y1="30" x2="460" y2="54" stroke={C.cyan} strokeWidth="5" />
          <circle cx="460" cy="24" r="9" fill={C.cyan} />
          {/* Robot Head */}
          <rect
            x="365"
            y="54"
            width="190"
            height="132"
            rx="30"
            fill="#0A192F"
            stroke={C.cyan}
            strokeWidth="5"
          />
          {/* Ears */}
          <rect x="342" y="96" width="18" height="48" rx="8" fill={C.cyan} />
          <rect x="560" y="96" width="18" height="48" rx="8" fill={C.cyan} />
          {/* Eyes */}
          <circle cx="422" cy="112" r="14" fill={C.cyan} />
          <circle cx="498" cy="112" r="14" fill={C.cyan} />
          {/* Smile */}
          <path d="M430 148 Q460 166 490 148" fill="none" stroke={C.cyan} strokeWidth="5" strokeLinecap="round" />
          {/* AI Chest Badge */}
          <rect
            x="395"
            y="206"
            width="130"
            height="62"
            rx="16"
            fill="rgba(56, 189, 248, 0.16)"
            stroke={C.cyan}
            strokeWidth="3.5"
          />
          <text
            x="460"
            y="248"
            textAnchor="middle"
            fill={C.cyan}
            fontSize="36"
            fontWeight="900"
          >
            AI
          </text>
        </svg>
      </GlassCard>

      {/* Definition Box */}
      <GlassCard padding="22px 26px">
        <div style={{ fontSize: 31, fontWeight: 700, lineHeight: 1.32, color: C.white }}>
          Machines performing tasks that normally require{' '}
          <span style={{ color: C.cyan }}>human intelligence</span>.
        </div>
      </GlassCard>

      {/* 3 Sequential Rows */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {rows.map((r) => {
          const pop = spring({
            frame: Math.max(0, frame - r.at),
            fps,
            config: { damping: 14, stiffness: 200 },
          });
          return (
            <GlassCard
              key={r.num}
              padding="18px 24px"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 20,
                opacity: interpolate(pop, [0, 1], [0, 1], CLAMP),
                transform: `translateX(${interpolate(pop, [0, 1], [-40, 0], CLAMP)}px)`,
              }}
            >
              <span style={{ fontSize: 28, fontWeight: 900, color: C.cyan, fontFamily: 'monospace' }}>
                {r.num}
              </span>
              <span style={{ fontSize: 32, fontWeight: 800, color: C.white }}>{r.label}</span>
            </GlassCard>
          );
        })}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 4: MACHINE LEARNING                                                  */
/* -------------------------------------------------------------------------- */
const Scene4ML: React.FC<{ exampleAt: number }> = ({ exampleAt }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const isExampleBeat = frame >= exampleAt;
  const subFrame = Math.max(0, frame - exampleAt);

  const tiles = [12, 21, 30, 39, 48, 57, 66];
  const pipePop1 = spring({ frame: Math.max(0, frame - 20), fps, config: { damping: 15 } });
  const pipePop2 = spring({ frame: Math.max(0, frame - 55), fps, config: { damping: 15 } });
  const pipePop3 = spring({ frame: Math.max(0, frame - 90), fps, config: { damping: 15 } });

  // Sub-beat scatter + regression
  const exPop = spring({ frame: subFrame, fps, config: { damping: 15, stiffness: 185 } });
  const dotsProg = interpolate(subFrame, [6, 36], [0, 1], { ...CLAMP, easing: EASE_OUT });
  const lineProg = interpolate(subFrame, [26, 62], [0, 1], { ...CLAMP, easing: EASE_OUT });
  const predPop = spring({ frame: Math.max(0, subFrame - 60), fps, config: { damping: 13 } });

  const scatterPts = [
    { x: 140, y: 310 },
    { x: 220, y: 274 },
    { x: 300, y: 256 },
    { x: 380, y: 214 },
    { x: 460, y: 190 },
    { x: 540, y: 152 },
    { x: 620, y: 126 },
  ];

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 24 }}>
      <SfxTrigger frames={[55, 90, exampleAt, exampleAt + 60]} src="audio/ui-click.wav" volume={0.28} />
      {!isExampleBeat ? (
        <>
          <SectionHeader
            kicker="MACHINE LEARNING"
            badgeText="02 / MACHINE LEARNING"
            badgeColor={C.amber}
            subtitle="A subset of Artificial Intelligence"
            titleNode={
              <>
                <span style={{ color: C.amber }}>Machine</span>
                <br />
                Learning
              </>
            }
          />

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
            <GlassCard
              borderColor="rgba(245, 158, 11, 0.35)"
              padding="22px"
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 16,
                opacity: interpolate(pipePop1, [0, 1], [0, 1], CLAMP),
              }}
            >
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
                {tiles.map((num) => (
                  <div
                    key={num}
                    style={{
                      padding: '12px 18px',
                      borderRadius: 12,
                      backgroundColor: 'rgba(56, 189, 248, 0.16)',
                      border: `1.5px solid ${C.cyan}`,
                      fontSize: 30,
                      fontWeight: 900,
                      color: C.white,
                    }}
                  >
                    {num}
                  </div>
                ))}
              </div>
              <span style={{ fontSize: 28, fontWeight: 800, color: C.cyan }}>
                Historical Data
              </span>
            </GlassCard>

            <span style={{ fontSize: 36, fontWeight: 900, color: C.amber, opacity: pipePop2 }}>↓</span>

            <GlassCard
              borderColor="rgba(245, 158, 11, 0.55)"
              padding="24px"
              style={{ textAlign: 'center', opacity: interpolate(pipePop2, [0, 1], [0, 1], CLAMP) }}
            >
              <div style={{ fontSize: 38, fontWeight: 900, color: C.amber }}>
                Learning Algorithm
              </div>
              <div style={{ fontSize: 26, fontWeight: 600, color: C.muted, marginTop: 6 }}>
                Identifies patterns in data
              </div>
            </GlassCard>

            <span style={{ fontSize: 36, fontWeight: 900, color: C.green, opacity: pipePop3 }}>↓</span>

            <GlassCard
              borderColor="rgba(16, 185, 129, 0.55)"
              padding="24px"
              style={{ textAlign: 'center', opacity: interpolate(pipePop3, [0, 1], [0, 1], CLAMP) }}
            >
              <div style={{ fontSize: 42, fontWeight: 900, color: C.green }}>
                Predictions
              </div>
            </GlassCard>
          </div>
        </>
      ) : (
        <>
          <SectionHeader
            kicker="REAL WORLD EXAMPLE"
            badgeText="ML EXAMPLE"
            badgeColor={C.amber}
            titleNode={
              <>
                Predicting
                <br />
                <span style={{ color: C.amber }}>House Prices</span>
              </>
            }
          />

          <GlassCard
            borderColor="rgba(245, 158, 11, 0.45)"
            padding="24px"
            style={{
              opacity: interpolate(exPop, [0, 1], [0, 1], CLAMP),
              transform: `scale(${interpolate(exPop, [0, 1], [0.94, 1], CLAMP)})`,
            }}
          >
            <div style={{ fontSize: 22, fontWeight: 800, letterSpacing: '0.1em', color: C.muted, marginBottom: 10 }}>
              HISTORICAL HOUSING DATA
            </div>
            <svg viewBox="0 0 820 390" style={{ width: '100%', height: 390 }}>
              {/* Grid lines */}
              {[90, 170, 250, 330].map((y) => (
                <line key={y} x1={90} y1={y} x2={780} y2={y} stroke="rgba(255,255,255,0.08)" strokeWidth={2} />
              ))}
              {/* Axes */}
              <line x1={90} y1={40} x2={90} y2={340} stroke={C.muted} strokeWidth={3} />
              <line x1={90} y1={340} x2={780} y2={340} stroke={C.muted} strokeWidth={3} />
              <text x={38} y={195} fill={C.muted} fontSize={20} fontWeight={800} transform="rotate(-90 38 195)">
                PRICE
              </text>
              <text x={435} y={380} textAnchor="middle" fill={C.muted} fontSize={20} fontWeight={800}>
                HOUSE SIZE
              </text>

              {/* Scatter Dots */}
              {scatterPts.map((pt, idx) => {
                const show = dotsProg >= idx / scatterPts.length;
                return (
                  <circle
                    key={idx}
                    cx={pt.x}
                    cy={pt.y}
                    r={10}
                    fill={C.cyan}
                    opacity={show ? 1 : 0}
                  />
                );
              })}

              {/* Regression Line */}
              <line
                x1={115}
                y1={322}
                x2={720}
                y2={84}
                stroke={C.amber}
                strokeWidth={6}
                strokeLinecap="round"
                strokeDasharray={700}
                strokeDashoffset={700 * (1 - lineProg)}
              />

              {/* Prediction Green Dot */}
              <g opacity={interpolate(predPop, [0, 1], [0, 1], CLAMP)}>
                <line x1={705} y1={90} x2={705} y2={340} stroke="rgba(255,255,255,0.35)" strokeWidth={2.5} strokeDasharray="6 6" />
                <circle cx={705} cy={90} r={14} fill={C.green} stroke={C.white} strokeWidth={3} />
                <text x={705} y={58} textAnchor="middle" fill={C.green} fontSize={22} fontWeight={900}>
                  PREDICTION
                </text>
              </g>
            </svg>
          </GlassCard>

          <GlassCard
            borderColor="rgba(16, 185, 129, 0.55)"
            padding="22px 26px"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 20,
              opacity: interpolate(predPop, [0, 1], [0, 1], CLAMP),
            }}
          >
            <span style={{ fontSize: 48 }}>🏠</span>
            <div>
              <div style={{ fontSize: 22, fontWeight: 800, color: C.muted }}>NEW HOUSE</div>
              <div style={{ fontSize: 38, fontWeight: 900, color: C.green }}>Estimated Price</div>
            </div>
          </GlassCard>
        </>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 5: DEEP LEARNING                                                     */
/* -------------------------------------------------------------------------- */
const Scene5DL: React.FC<{ appsAt: number }> = ({ appsAt }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const isAppsBeat = frame >= appsAt;
  const subFrame = Math.max(0, frame - appsAt);

  const layers = [
    { x: 110, ys: [100, 180, 260], color: C.cyan },
    { x: 270, ys: [65, 130, 195, 260, 325], color: C.indigo },
    { x: 430, ys: [65, 130, 195, 260, 325], color: C.purple },
    { x: 590, ys: [65, 130, 195, 260, 325], color: C.indigo },
    { x: 750, ys: [130, 230], color: C.green },
  ];

  const cardPop1 = spring({ frame: subFrame, fps, config: { damping: 14, stiffness: 190 } });
  const cardPop2 = spring({
    frame: Math.max(0, subFrame - 28),
    fps,
    config: { damping: 14, stiffness: 190 },
  });

  const pulseX = interpolate((frame % 48) / 48, [0, 1], [110, 750], CLAMP);

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 24 }}>
      <SfxTrigger frames={[14, appsAt, appsAt + 28]} src="audio/ui-click.wav" volume={0.28} />
      {!isAppsBeat ? (
        <>
          <SectionHeader
            kicker="DEEP LEARNING"
            badgeText="03 / DEEP LEARNING"
            badgeColor={C.green}
            subtitle="A subset of Machine Learning"
            titleNode={
              <>
                <span style={{ color: C.green }}>Deep</span>
                <br />
                Learning
              </>
            }
          />

          <GlassCard borderColor="rgba(16, 185, 129, 0.4)" padding="22px">
            <div style={{ textAlign: 'center', fontSize: 24, fontWeight: 800, color: C.green, letterSpacing: '0.12em', marginBottom: 8 }}>
              DEEP NEURAL NETWORK
            </div>
            <svg viewBox="0 0 860 400" style={{ width: '100%', height: 390 }}>
              {/* Connections */}
              {layers.slice(0, -1).map((layer, lIdx) => {
                const next = layers[lIdx + 1];
                return layer.ys.map((y1, i) =>
                  next.ys.map((y2, j) => {
                    const nearPulse = Math.abs((layer.x + next.x) / 2 - pulseX) < 110;
                    return (
                      <line
                        key={`${lIdx}-${i}-${j}`}
                        x1={layer.x}
                        y1={y1}
                        x2={next.x}
                        y2={y2}
                        stroke={nearPulse ? C.cyan : 'rgba(129, 140, 248, 0.3)'}
                        strokeWidth={nearPulse ? 2.5 : 1.4}
                      />
                    );
                  })
                );
              })}
              {/* Nodes */}
              {layers.map((layer, lIdx) =>
                layer.ys.map((y, idx) => (
                  <g key={`${lIdx}-${idx}`}>
                    <circle cx={layer.x} cy={y} r={18} fill={`${layer.color}30`} />
                    <circle
                      cx={layer.x}
                      cy={y}
                      r={11}
                      fill="#060913"
                      stroke={layer.color}
                      strokeWidth={3.5}
                    />
                  </g>
                ))
              )}
              <text x={110} y={376} textAnchor="middle" fill={C.cyan} fontSize={20} fontWeight={800}>
                INPUT
              </text>
              <text x={430} y={376} textAnchor="middle" fill={C.indigo} fontSize={20} fontWeight={800}>
                HIDDEN LAYERS
              </text>
              <text x={750} y={376} textAnchor="middle" fill={C.green} fontSize={20} fontWeight={800}>
                OUTPUT
              </text>
            </svg>
          </GlassCard>

          <GlassCard borderColor="rgba(16, 185, 129, 0.45)" padding="22px 26px" style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 36, fontWeight: 900, color: C.green }}>
              Learns Complex Patterns
            </div>
            <div style={{ fontSize: 25, fontWeight: 600, color: C.muted, marginTop: 6 }}>
              Using multiple neural network layers
            </div>
          </GlassCard>
        </>
      ) : (
        <>
          <SectionHeader
            kicker="DEEP LEARNING IN ACTION"
            badgeText="REAL WORLD APPLICATIONS"
            badgeColor={C.green}
            titleNode={
              <>
                Deep Learning
                <br />
                <span style={{ color: C.green }}>In Action</span>
              </>
            }
          />

          {/* Face Recognition Card */}
          <GlassCard
            borderColor="rgba(56, 189, 248, 0.45)"
            padding="24px"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 24,
              opacity: interpolate(cardPop1, [0, 1], [0, 1], CLAMP),
              transform: `translateY(${interpolate(cardPop1, [0, 1], [24, 0], CLAMP)}px)`,
            }}
          >
            <svg width={180} height={180} viewBox="0 0 180 180">
              <rect
                x={20}
                y={20}
                width={140}
                height={140}
                rx={16}
                fill="rgba(56,189,248,0.08)"
                stroke={C.cyan}
                strokeWidth={3}
                strokeDasharray="10 8"
              />
              <circle cx={90} cy={90} r={44} fill="none" stroke={C.cyan} strokeWidth={3} />
              <circle cx={74} cy={82} r={5} fill={C.cyan} />
              <circle cx={106} cy={82} r={5} fill={C.cyan} />
              <path d="M74 108 Q90 120 106 108" fill="none" stroke={C.cyan} strokeWidth={3} strokeLinecap="round" />
            </svg>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <span style={{ fontSize: 38, fontWeight: 900, color: C.white }}>Face Recognition</span>
              <span style={{ fontSize: 25, fontWeight: 600, color: C.muted }}>
                Facial features detected
              </span>
            </div>
          </GlassCard>

          {/* Self-Driving Cars Object Detection Card */}
          <GlassCard
            borderColor="rgba(16, 185, 129, 0.5)"
            padding="24px"
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
              opacity: interpolate(cardPop2, [0, 1], [0, 1], CLAMP),
              transform: `translateY(${interpolate(cardPop2, [0, 1], [24, 0], CLAMP)}px)`,
            }}
          >
            <span style={{ fontSize: 38, fontWeight: 900, color: C.white }}>Self-Driving Cars</span>
            <svg viewBox="0 0 820 220" style={{ width: '100%', height: 220 }}>
              <rect x={0} y={0} width={820} height={220} rx={16} fill="#070D19" />
              {/* Lane line */}
              <line x1={380} y1={20} x2={380} y2={200} stroke={C.amber} strokeWidth={6} strokeDasharray="24 18" />
              {/* Pedestrian Box */}
              <rect x={76} y={36} width={144} height={154} fill="none" stroke={C.amber} strokeWidth={3.5} />
              <rect x={76} y={14} width={144} height={26} fill={C.amber} />
              <text x={148} y={33} textAnchor="middle" fill="#060913" fontSize={18} fontWeight={900}>
                PEDESTRIAN
              </text>
              <circle cx={148} cy={78} r={14} fill="none" stroke={C.white} strokeWidth={3.5} />
              <line x1={148} y1={92} x2={148} y2={144} stroke={C.white} strokeWidth={4} />
              <line x1={120} y1={112} x2={176} y2={112} stroke={C.white} strokeWidth={4} />
              <line x1={148} y1={144} x2={126} y2={178} stroke={C.white} strokeWidth={4} />
              <line x1={148} y1={144} x2={170} y2={178} stroke={C.white} strokeWidth={4} />

              {/* Car Box */}
              <rect x={425} y={42} width={196} height={142} fill="none" stroke={C.green} strokeWidth={3.5} />
              <rect x={425} y={18} width={84} height={26} fill={C.green} />
              <text x={467} y={37} textAnchor="middle" fill="#060913" fontSize={18} fontWeight={900}>
                CAR
              </text>
              <rect x={448} y={96} width={150} height={64} rx={14} fill="#1E3A5F" stroke={C.cyan} strokeWidth={3} />
              <rect x={466} y={70} width={114} height={36} rx={10} fill="#0F172A" stroke={C.cyan} strokeWidth={3} />

              {/* Traffic Light */}
              <rect x={688} y={24} width={68} height={148} rx={12} fill="#0F172A" stroke={C.cyan} strokeWidth={3} />
              <circle cx={722} cy={56} r={13} fill={C.red} />
              <circle cx={722} cy={98} r={13} fill={C.amber} />
              <circle cx={722} cy={140} r={13} fill={C.green} />
            </svg>
            <span style={{ fontSize: 24, fontWeight: 700, color: C.muted }}>Object Detection</span>
          </GlassCard>
        </>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 6: NESTED HIERARCHY RECAP (Outward -> Inward Circles)                */
/* -------------------------------------------------------------------------- */
const Scene6Hierarchy: React.FC<{ mlCircleAt: number; dlCircleAt: number }> = ({
  mlCircleAt,
  dlCircleAt,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const c1 = spring({ frame: Math.max(0, frame - 22), fps, config: { damping: 14, stiffness: 170 } });
  const c2 = spring({
    frame: Math.max(0, frame - mlCircleAt),
    fps,
    config: { damping: 14, stiffness: 185 },
  });
  const c3 = spring({
    frame: Math.max(0, frame - dlCircleAt),
    fps,
    config: { damping: 14, stiffness: 200 },
  });

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 26 }}>
      <SfxTrigger frames={[22, mlCircleAt, dlCircleAt]} src="audio/ui-click.wav" volume={0.3} />
      <SectionHeader
        kicker="THE BIG PICTURE"
        badgeText="REMEMBER THIS"
        badgeColor={C.cyan}
        titleNode={
          <>
            Three concepts.
            <br />
            <span style={{ color: C.cyan }}>One hierarchy.</span>
          </>
        }
      />

      <GlassCard padding="24px" style={{ height: 670, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <svg viewBox="0 0 760 660" style={{ width: '100%', height: '100%' }}>
          {/* Outer AI Circle */}
          <g
            opacity={interpolate(c1, [0, 1], [0, 1], CLAMP)}
            transform={`translate(380,330) scale(${interpolate(c1, [0, 1], [0.75, 1], CLAMP)}) translate(-380,-330)`}
          >
            <circle cx={380} cy={330} r={300} fill="rgba(56, 189, 248, 0.1)" stroke={C.cyan} strokeWidth={4} />
            <text x={380} y={88} textAnchor="middle" fill={C.cyan} fontSize={44} fontWeight={900}>
              AI
            </text>
            <text x={380} y={124} textAnchor="middle" fill={C.white} fontSize={24} fontWeight={700}>
              Artificial Intelligence
            </text>
          </g>

          {/* Middle ML Circle */}
          <g
            opacity={interpolate(c2, [0, 1], [0, 1], CLAMP)}
            transform={`translate(380,388) scale(${interpolate(c2, [0, 1], [0.75, 1], CLAMP)}) translate(-380,-388)`}
          >
            <circle cx={380} cy={388} r={220} fill="rgba(245, 158, 11, 0.14)" stroke={C.amber} strokeWidth={4} />
            <text x={380} y={228} textAnchor="middle" fill={C.amber} fontSize={42} fontWeight={900}>
              ML
            </text>
            <text x={380} y={262} textAnchor="middle" fill={C.white} fontSize={23} fontWeight={700}>
              Machine Learning
            </text>
          </g>

          {/* Inner DL Circle */}
          <g
            opacity={interpolate(c3, [0, 1], [0, 1], CLAMP)}
            transform={`translate(380,450) scale(${interpolate(c3, [0, 1], [0.75, 1], CLAMP)}) translate(-380,-450)`}
          >
            <circle cx={380} cy={450} r={136} fill="rgba(16, 185, 129, 0.22)" stroke={C.green} strokeWidth={4} />
            <text x={380} y={445} textAnchor="middle" fill={C.green} fontSize={44} fontWeight={900}>
              DL
            </text>
            <text x={380} y={482} textAnchor="middle" fill={C.white} fontSize={22} fontWeight={700}>
              Deep Learning
            </text>
          </g>
        </svg>
      </GlassCard>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 7: CLIFFHANGER CTA & NEXT EPISODE TEASER                             */
/* -------------------------------------------------------------------------- */
const Scene7Outro: React.FC<{
  strikeAt: number;
  buttonsAt: number;
  commentAt: number;
  teaserAt: number;
}> = ({ strikeAt, buttonsAt, commentAt, teaserAt }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const strikeProg = interpolate(frame, [strikeAt, strikeAt + 22], [0, 1], {
    ...CLAMP,
    easing: EASE_OUT,
  });
  const btnPop = spring({
    frame: Math.max(0, frame - buttonsAt),
    fps,
    config: { damping: 13, stiffness: 210 },
  });
  const commentPulse = 1 + 0.05 * Math.sin(Math.max(0, frame - commentAt) * 0.22);
  const teaserPop = spring({
    frame: Math.max(0, frame - teaserAt),
    fps,
    config: { damping: 15, stiffness: 190 },
  });

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 22 }}>
      <SfxTrigger frames={[strikeAt + 8, buttonsAt, teaserAt]} src="audio/ui-click.wav" volume={0.3} />
      <SectionHeader
        kicker="YOUR TURN"
        badgeText="FINAL INTERVIEW QUESTION"
        badgeColor={C.amber}
        titleNode={
          <>
            Can AI exist
            <br />
            <span style={{ color: C.amber }}>without ML &amp; DL?</span>
          </>
        }
      />

      {/* AI? over crossed-out ML & DL */}
      <GlassCard padding="28px 24px" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22 }}>
        <span style={{ fontSize: 76, fontWeight: 900, color: C.cyan }}>AI?</span>
        <div style={{ display: 'flex', gap: 22 }}>
          {[
            { label: 'ML', color: C.amber },
            { label: 'DL', color: C.green },
          ].map((box) => (
            <div
              key={box.label}
              style={{
                position: 'relative',
                width: 140,
                height: 82,
                borderRadius: 16,
                backgroundColor: '#131C33',
                border: `2px solid ${box.color}66`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 40,
                fontWeight: 900,
                color: C.white,
              }}
            >
              {box.label}
              <svg viewBox="0 0 140 82" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
                <line
                  x1={14}
                  y1={41}
                  x2={14 + 112 * strikeProg}
                  y2={41}
                  stroke={C.red}
                  strokeWidth={6}
                  strokeLinecap="round"
                />
              </svg>
            </div>
          ))}
        </div>
      </GlassCard>

      {/* YES / NO Buttons */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 20,
          opacity: interpolate(btnPop, [0, 1], [0, 1], CLAMP),
          transform: `scale(${interpolate(btnPop, [0, 1], [0.85, 1], CLAMP)})`,
        }}
      >
        <div
          style={{
            padding: '22px',
            borderRadius: 20,
            backgroundColor: 'rgba(16, 185, 129, 0.14)',
            border: `2.5px solid ${C.green}`,
            textAlign: 'center',
            fontSize: 42,
            fontWeight: 900,
            color: C.green,
          }}
        >
          YES
        </div>
        <div
          style={{
            padding: '22px',
            borderRadius: 20,
            backgroundColor: 'rgba(239, 68, 68, 0.14)',
            border: `2.5px solid ${C.red}`,
            textAlign: 'center',
            fontSize: 42,
            fontWeight: 900,
            color: C.red,
          }}
        >
          NO
        </div>
      </div>

      {/* Pulsing Amber Comment Prompt */}
      <div
        style={{
          textAlign: 'center',
          fontSize: 32,
          fontWeight: 900,
          color: C.amber,
          letterSpacing: '0.04em',
          transform: `scale(${frame >= commentAt ? commentPulse : 1})`,
          opacity: interpolate(frame, [Math.max(0, commentAt - 10), commentAt + 4], [0, 1], CLAMP),
        }}
      >
        COMMENT YOUR ANSWER ↓
      </div>

      {/* Bottom Next Episode 02 Teaser Card */}
      <GlassCard
        padding="20px 24px"
        style={{
          textAlign: 'center',
          opacity: interpolate(teaserPop, [0, 1], [0, 1], CLAMP),
          transform: `translateY(${interpolate(teaserPop, [0, 1], [16, 0], CLAMP)}px)`,
        }}
      >
        <div style={{ fontSize: 20, fontWeight: 800, color: C.muted, letterSpacing: '0.12em' }}>
          NEXT EPISODE / 02
        </div>
        <div style={{ fontSize: 30, fontWeight: 900, color: C.white, marginTop: 4 }}>
          AI Without Machine Learning
        </div>
      </GlassCard>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* MAIN COMPOSITION                                                           */
/* -------------------------------------------------------------------------- */
export const Ep01AiVsMlVsDlVideo: React.FC<Ep01AiVsMlVsDlProps> = ({ timings }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const cues = timings.cues;
  const words = timings.words ?? [];

  const s1 = cues.interview_hook?.startFrame ?? 0;
  const s2 = cues.misconception?.startFrame ?? 152;
  const s3 = cues.ai_section?.startFrame ?? 443;
  const s4 = cues.ml_section?.startFrame ?? 750;
  const s5 = cues.dl_section?.startFrame ?? 1040;
  const s6 = cues.hierarchy_recap?.startFrame ?? 1344;
  const s7 = cues.outro_cta?.startFrame ?? 1602;

  // Dynamic sub-beat frames looked up directly from ElevenLabs word timestamps
  const aiWordAt = findWordFrame(words, /^AI/i, s1, 70);
  const mlWordAt = findWordFrame(words, /^Machine/i, s1, 83);
  const dlWordAt = findWordFrame(words, /^Deep/i, s1, 116);

  const eqAt = findWordFrame(words, /^same$/i, s2, 258);
  const notExactlyAt = findWordFrame(words, /^biggest$/i, s2, 358);
  const breakDownAt = findWordFrame(words, /^Let's$/i, s2, 399);

  const reasonAt = findWordFrame(words, /^reasoning/i, s3, 660);
  const problemAt = findWordFrame(words, /^problem/i, s3, 679);
  const decisionAt = findWordFrame(words, /^decision/i, s3, 707);

  const mlExampleAt = findWordFrame(words, /^predicting$/i, s4, 957);
  const dlAppsAt = findWordFrame(words, /^face$/i, s5, 1241);

  const mlCircleAt = findWordFrame(words, /^Machine$/i, s6, 1470);
  const dlCircleAt = findWordFrame(words, /^Deep$/i, s6, 1552);

  const strikeAt = findWordFrame(words, /^without$/i, s7, 1705);
  const buttonsAt = findWordFrame(words, /^Learning\?$/i, s7, 1739);
  const commentAt = findWordFrame(words, /^Drop$/i, s7, 1764);
  const teaserAt = findWordFrame(words, /^explain$/i, s7, 1812);

  const subtitlePages = useMemo(() => buildSubtitlePages(words), [words]);
  const activeSub = useMemo(() => {
    const exact = subtitlePages.find(
      (p) => frame >= p.startFrame && frame <= p.endFrame + 6
    );
    if (exact) return exact;
    for (let i = subtitlePages.length - 1; i >= 0; i--) {
      if (frame >= subtitlePages[i].startFrame && frame - subtitlePages[i].endFrame <= 18) {
        return subtitlePages[i];
      }
    }
    return null;
  }, [subtitlePages, frame]);

  const progressPct = interpolate(
    frame,
    [0, Math.max(1, durationInFrames - 1)],
    [0, 100],
    CLAMP
  );

  return (
    <AbsoluteFill
      style={{
        backgroundColor: C.bg,
        color: C.white,
        fontFamily:
          'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        overflow: 'hidden',
      }}
    >
      {/* Audio Mix: Mastered ElevenLabs Voiceover + Ambient Bed + Scene Whooshes */}
      <AudioTrack audioFile={timings.audioFile} />
      <Audio
        loop
        src={staticFile('audio/bg-ambient.wav')}
        volume={(f) =>
          f > durationInFrames - 18
            ? interpolate(
                f,
                [durationInFrames - 18, durationInFrames],
                [0.055, 0],
                CLAMP
              )
            : 0.055
        }
      />
      <SfxTrigger frames={[s2, s3, s4, s5, s6, s7]} src="audio/whoosh.wav" volume={0.22} duration={18} />

      {/* Subtle Dark Grid Background */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(rgba(255, 255, 255, 0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 0.03) 1px, transparent 1px)',
          backgroundSize: '42px 42px',
        }}
      />

      {/* Faint Centered Watermark at ~4% Opacity */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          pointerEvents: 'none',
          zIndex: 2,
        }}
      >
        <span
          style={{
            fontSize: 48,
            fontWeight: 900,
            letterSpacing: '0.16em',
            color: 'rgba(255, 255, 255, 0.04)',
            textTransform: 'lowercase',
          }}
        >
          mlexplainer
        </span>
      </div>

      {/* Thin 4px Top Edge Progress Bar (#38BDF8 -> #F59E0B) */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 4,
          backgroundColor: 'rgba(255, 255, 255, 0.08)',
          zIndex: 40,
        }}
      >
        <div
          style={{
            width: `${progressPct}%`,
            height: '100%',
            background: `linear-gradient(90deg, ${C.cyan}, ${C.amber})`,
          }}
        />
      </div>

      {/* Persistent Top Header (y: 60px) */}
      <div
        style={{
          position: 'absolute',
          top: 60,
          left: 48,
          right: 48,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          zIndex: 35,
        }}
      >
        <div style={{ fontSize: 30, fontWeight: 900, letterSpacing: '0.06em' }}>
          <span style={{ color: C.cyan }}>ML</span>
          <span style={{ color: C.white }}>EXPLAINER</span>
        </div>
        <div
          style={{
            fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
            fontSize: 22,
            fontWeight: 700,
            color: C.muted,
            letterSpacing: '0.08em',
          }}
        >
          EP 01 / AI
        </div>
      </div>

      {/* Main Stage */}
      <div
        style={{
          position: 'absolute',
          top: 145,
          bottom: 575,
          left: 48,
          right: 48,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          zIndex: 15,
        }}
      >
        <Sequence from={s1} durationInFrames={Math.max(1, s2 - s1)}>
          <Scene1Hook
            aiWordAt={Math.max(1, aiWordAt - s1)}
            mlWordAt={Math.max(1, mlWordAt - s1)}
            dlWordAt={Math.max(1, dlWordAt - s1)}
          />
        </Sequence>
        <Sequence from={s2} durationInFrames={Math.max(1, s3 - s2)}>
          <Scene2Misconception
            eqAt={Math.max(1, eqAt - s2)}
            notExactlyAt={Math.max(1, notExactlyAt - s2)}
            breakDownAt={Math.max(1, breakDownAt - s2)}
          />
        </Sequence>
        <Sequence from={s3} durationInFrames={Math.max(1, s4 - s3)}>
          <Scene3AI
            reasonAt={Math.max(1, reasonAt - s3)}
            problemAt={Math.max(1, problemAt - s3)}
            decisionAt={Math.max(1, decisionAt - s3)}
          />
        </Sequence>
        <Sequence from={s4} durationInFrames={Math.max(1, s5 - s4)}>
          <Scene4ML exampleAt={Math.max(1, mlExampleAt - s4)} />
        </Sequence>
        <Sequence from={s5} durationInFrames={Math.max(1, s6 - s5)}>
          <Scene5DL appsAt={Math.max(1, dlAppsAt - s5)} />
        </Sequence>
        <Sequence from={s6} durationInFrames={Math.max(1, s7 - s6)}>
          <Scene6Hierarchy
            mlCircleAt={Math.max(1, mlCircleAt - s6)}
            dlCircleAt={Math.max(1, dlCircleAt - s6)}
          />
        </Sequence>
        <Sequence from={s7} durationInFrames={Math.max(1, durationInFrames - s7)}>
          <Scene7Outro
            strikeAt={Math.max(1, strikeAt - s7)}
            buttonsAt={Math.max(1, buttonsAt - s7)}
            commentAt={Math.max(1, commentAt - s7)}
            teaserAt={Math.max(1, teaserAt - s7)}
          />
        </Sequence>
      </div>

      {/* Dynamic Bottom Subtitles Pill around y: 1380px */}
      <div
        style={{
          position: 'absolute',
          top: 1380,
          left: 48,
          right: 48,
          display: 'flex',
          justifyContent: 'center',
          zIndex: 30,
          pointerEvents: 'none',
        }}
      >
        {activeSub && (
          <div
            style={{
              display: 'inline-flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              alignItems: 'center',
              gap: '8px 16px',
              padding: '16px 28px',
              borderRadius: 20,
              backgroundColor: C.card,
              border: `1px solid ${C.cardBorder}`,
              boxShadow: '0 14px 36px rgba(0, 0, 0, 0.5)',
            }}
          >
            {activeSub.words.map((w, idx) => {
              const kwColor = getKeywordColor(w.word);
              const isSpoken = frame >= w.startFrame && frame <= w.endFrame + 4;
              return (
                <span
                  key={`${w.word}-${w.startFrame}-${idx}`}
                  style={{
                    fontSize: 36,
                    fontWeight: 900,
                    lineHeight: 1.2,
                    color: kwColor ?? C.white,
                    textShadow: isSpoken ? '0 0 16px rgba(56, 189, 248, 0.55)' : 'none',
                  }}
                >
                  {w.word.replace(/—/g, ' — ')}
                </span>
              );
            })}
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};
