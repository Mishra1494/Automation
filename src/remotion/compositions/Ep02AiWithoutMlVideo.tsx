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

export interface Ep02AiWithoutMlProps {
  timings: TimingsManifest;
}

const C = {
  bg: '#070B14',
  card: '#0D1426',
  cardBorder: 'rgba(56, 189, 248, 0.25)',
  white: '#FFFFFF',
  muted: '#94A3B8',
  cyan: '#38BDF8',
  amber: '#F59E0B',
  green: '#10B981',
  red: '#EF4444',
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
}> = ({ kicker, badgeText, badgeColor, titleNode }) => {
  const frame = useCurrentFrame();
  const enter = interpolate(frame, [0, 12], [0, 1], { ...CLAMP, easing: EASE_OUT });
  return (
    <div
      style={{
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-start',
        gap: 12,
        opacity: enter,
        transform: `translateY(${interpolate(enter, [0, 1], [16, 0], CLAMP)}px)`,
      }}
    >
      {kicker && (
        <span
          style={{
            fontSize: 21,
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
          fontSize: 66,
          fontWeight: 900,
          lineHeight: 1.07,
          letterSpacing: '-0.03em',
          color: C.white,
        }}
      >
        {titleNode}
      </div>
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
  padding = '24px',
  style,
}) => (
  <div
    style={{
      width: '100%',
      backgroundColor: bg,
      border: `1.5px solid ${borderColor}`,
      borderRadius: 22,
      padding,
      boxShadow: `0 16px 40px rgba(0, 0, 0, 0.35), 0 0 22px ${borderColor}`,
      ...style,
    }}
  >
    {children}
  </div>
);

const PersonAvatar: React.FC<{
  variant: 'interviewer' | 'candidate';
  size?: number;
}> = ({ variant, size = 160 }) => {
  const isInterviewer = variant === 'interviewer';
  const shirtColor = isInterviewer ? '#0284C7' : C.amber;
  return (
    <svg width={size} height={size} viewBox="0 0 180 180">
      <path d="M32 164 C34 128, 146 128, 148 164 Z" fill={shirtColor} />
      {isInterviewer && <polygon points="84,132 96,132 93,164 87,164" fill="#E0F2FE" />}
      <rect x="76" y="106" width="28" height="24" rx="10" fill="#FDBA74" />
      <circle cx="90" cy="76" r="38" fill="#FED7AA" />
      <path
        d="M52 72 C52 34, 128 34, 128 72 C122 54, 102 48, 90 50 C76 48, 58 54, 52 72 Z"
        fill="#1E293B"
      />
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
      <path d="M78 92 Q90 102 102 92" fill="none" stroke="#0F172A" strokeWidth="3.5" strokeLinecap="round" />
    </svg>
  );
};

const RobotHeadIcon: React.FC<{ size?: number }> = ({ size = 96 }) => (
  <svg width={size} height={size} viewBox="0 0 120 120">
    <line x1="60" y1="12" x2="60" y2="26" stroke={C.cyan} strokeWidth="4" />
    <circle cx="60" cy="10" r="6" fill={C.cyan} />
    <rect x="20" y="26" width="80" height="62" rx="18" fill="#0A192F" stroke={C.cyan} strokeWidth="4" />
    <rect x="10" y="46" width="8" height="22" rx="4" fill={C.cyan} />
    <rect x="102" y="46" width="8" height="22" rx="4" fill={C.cyan} />
    <circle cx="44" cy="52" r="7" fill={C.cyan} />
    <circle cx="76" cy="52" r="7" fill={C.cyan} />
    <path d="M46 70 Q60 80 74 70" fill="none" stroke={C.cyan} strokeWidth="4" strokeLinecap="round" />
    <rect x="40" y="94" width="40" height="20" rx="6" fill="rgba(56,189,248,0.18)" stroke={C.cyan} strokeWidth="2.5" />
    <text x="60" y="109" textAnchor="middle" fill={C.cyan} fontSize="14" fontWeight="900">
      AI
    </text>
  </svg>
);

/* -------------------------------------------------------------------------- */
/* KARAOKE SUBTITLES                                                          */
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
    ['ai', 'artificial', 'intelligence', 'traditional', 'rules', 'reasoning'].includes(clean)
  ) {
    return C.cyan;
  }
  if (
    ['ml', 'machine', 'learning', 'minimax', 'algorithm', 'data', 'patterns', 'historical'].includes(clean)
  ) {
    return C.amber;
  }
  if (['dl', 'deep', 'yes', 'optimal', 'best', 'decisions'].includes(clean)) {
    return C.green;
  }
  if (['no', 'misconception', 'spam', 'without'].includes(clean)) {
    return C.red;
  }
  return null;
}

/* -------------------------------------------------------------------------- */
/* SCENE 1: INTERVIEW HOOK + MISCONCEPTION + YES REVEAL                       */
/* -------------------------------------------------------------------------- */
const Scene1Hook: React.FC<{
  candidateAt: number;
  misconceptionAt: number;
  yesAt: number;
}> = ({ candidateAt, misconceptionAt, yesAt }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const phase: 1 | 2 | 3 =
    frame >= misconceptionAt ? 3 : frame >= candidateAt ? 2 : 1;

  const enterPop = spring({ frame, fps, config: { damping: 14, stiffness: 190 } });
  const quotePop = spring({
    frame: Math.max(0, frame - candidateAt),
    fps,
    config: { damping: 14, stiffness: 190 },
  });
  const alertPop = spring({
    frame: Math.max(0, frame - misconceptionAt),
    fps,
    config: { damping: 12, stiffness: 220 },
  });
  const strikeProg = interpolate(frame, [misconceptionAt + 14, misconceptionAt + 38], [0, 1], {
    ...CLAMP,
    easing: EASE_OUT,
  });
  const yesPop = spring({
    frame: Math.max(0, frame - yesAt),
    fps,
    config: { damping: 12, stiffness: 220 },
  });

  const badges = [
    { label: 'AI', color: C.cyan, crossed: false },
    { label: 'ML', color: C.amber, crossed: true },
    { label: 'DL', color: C.green, crossed: true },
  ];

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 26 }}>
      <SfxTrigger frames={[64, candidateAt, misconceptionAt, yesAt]} src="audio/ui-click.wav" volume={0.3} />
      <SectionHeader
        badgeText="AI INTERVIEW QUESTION"
        badgeColor={C.amber}
        titleNode={
          <>
            AI without <span style={{ color: C.cyan }}>ML &amp; DL?</span>
          </>
        }
      />

      {phase === 1 && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 22,
            opacity: interpolate(enterPop, [0, 1], [0, 1], CLAMP),
            transform: `scale(${interpolate(enterPop, [0, 1], [0.92, 1], CLAMP)})`,
          }}
        >
          {[
            { variant: 'interviewer' as const, label: 'INTERVIEWER' },
            { variant: 'candidate' as const, label: 'CANDIDATE' },
          ].map((p) => (
            <GlassCard
              key={p.label}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 14,
                padding: '26px 18px',
              }}
            >
              <PersonAvatar variant={p.variant} size={178} />
              <span style={{ fontSize: 24, fontWeight: 900, letterSpacing: '0.08em' }}>
                {p.label}
              </span>
            </GlassCard>
          ))}
        </div>
      )}

      {phase >= 2 && (
        <GlassCard
          borderColor={phase === 2 ? 'rgba(239, 68, 68, 0.5)' : C.cardBorder}
          padding="22px 24px"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 20,
            opacity: interpolate(quotePop, [0, 1], [0, 1], CLAMP),
            transform: `translateY(${interpolate(quotePop, [0, 1], [20, 0], CLAMP)}px)`,
          }}
        >
          <PersonAvatar variant="candidate" size={110} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span style={{ fontSize: 20, fontWeight: 800, color: C.muted, letterSpacing: '0.08em' }}>
              CANDIDATE REPLY
            </span>
            <span style={{ fontSize: 32, fontWeight: 900, color: C.white, lineHeight: 1.18 }}>
              &ldquo;No — ML &amp; DL are the foundation of AI.&rdquo;
            </span>
          </div>
        </GlassCard>
      )}

      {phase === 3 && (
        <GlassCard
          bg="rgba(239, 68, 68, 0.14)"
          borderColor="rgba(239, 68, 68, 0.68)"
          padding="24px"
          style={{
            textAlign: 'center',
            opacity: interpolate(alertPop, [0, 1], [0, 1], CLAMP),
            transform: `scale(${interpolate(alertPop, [0, 1], [0.85, 1], CLAMP)})`,
          }}
        >
          <div style={{ fontSize: 44, fontWeight: 900, color: C.red }}>NOT EXACTLY!</div>
          <div style={{ fontSize: 27, fontWeight: 700, color: C.white, marginTop: 4 }}>
            Biggest misconception of all.
          </div>
        </GlassCard>
      )}

      {/* AI, ML, DL Badges (ML & DL get crimson strikethrough in Step 3) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 18 }}>
        {badges.map((b, idx) => {
          const pop = spring({
            frame: Math.max(0, frame - idx * 10),
            fps,
            config: { damping: 13, stiffness: 210 },
          });
          const struck = phase === 3 && b.crossed;
          return (
            <div
              key={b.label}
              style={{
                position: 'relative',
                padding: '20px 10px',
                borderRadius: 18,
                backgroundColor: struck ? 'rgba(13,20,38,0.6)' : `${b.color}20`,
                border: `2px solid ${struck ? 'rgba(239, 68, 68, 0.5)' : b.color}`,
                boxShadow: !struck && phase === 3 ? `0 0 32px ${C.cyan}55` : 'none',
                textAlign: 'center',
                fontSize: 44,
                fontWeight: 900,
                color: struck ? C.muted : b.color,
                opacity: interpolate(pop, [0, 1], [0, 1], CLAMP),
              }}
            >
              {b.label}
              {struck && (
                <svg viewBox="0 0 120 80" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
                  <line
                    x1={18}
                    y1={40}
                    x2={18 + 84 * strikeProg}
                    y2={40}
                    stroke={C.red}
                    strokeWidth={6}
                    strokeLinecap="round"
                  />
                </svg>
              )}
            </div>
          );
        })}
      </div>

      {/* Emerald Green YES! Banner */}
      {phase === 3 && (
        <div
          style={{
            padding: '24px',
            borderRadius: 20,
            backgroundColor: 'rgba(16, 185, 129, 0.16)',
            border: `2.5px solid ${C.green}`,
            boxShadow: `0 0 38px ${C.green}44`,
            textAlign: 'center',
            fontSize: 58,
            fontWeight: 900,
            color: C.green,
            opacity: interpolate(yesPop, [0, 1], [0, 1], CLAMP),
            transform: `scale(${interpolate(yesPop, [0, 1], [0.75, 1], CLAMP)})`,
          }}
        >
          YES!
        </div>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 2: CLASSICAL GAME-PLAYING AI — CHESS                                 */
/* -------------------------------------------------------------------------- */
const CHESS_ROWS: string[][] = [
  ['♜', '♞', '♝', '♛', '♚', '♝', '♞', '♜'],
  ['♟', '♟', '♟', '♟', '♟', '♟', '♟', '♟'],
  ['', '', '', '', '', '', '', ''],
  ['', '', '', '', '', '', '', ''],
  ['', '', '', '', '♘', '', '', ''],
  ['', '', '', '', '', '', '', ''],
  ['♙', '♙', '♙', '♙', '', '♙', '♙', '♙'],
  ['♖', '♘', '♗', '♕', '♔', '♗', '', '♖'],
];

const Scene2Chess: React.FC<{ rulesAt: number; minimaxAt: number }> = ({
  rulesAt,
  minimaxAt,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const boardPop = spring({ frame, fps, config: { damping: 15, stiffness: 185 } });
  const c1Pop = spring({
    frame: Math.max(0, frame - rulesAt),
    fps,
    config: { damping: 14, stiffness: 200 },
  });
  const c2Pop = spring({
    frame: Math.max(0, frame - minimaxAt),
    fps,
    config: { damping: 14, stiffness: 200 },
  });

  const targetLit = frame >= 24;

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 26 }}>
      <SfxTrigger frames={[24, rulesAt, minimaxAt]} src="audio/ui-click.wav" volume={0.28} />
      <SectionHeader
        badgeText="CLASSICAL GAME-PLAYING AI"
        badgeColor={C.cyan}
        titleNode={
          <>
            A computer
            <br />
            playing <span style={{ color: C.cyan }}>chess.</span>
          </>
        }
      />

      {/* 8x8 Animated Chessboard */}
      <GlassCard
        padding="22px"
        style={{
          display: 'flex',
          justifyContent: 'center',
          transform: `scale(${interpolate(boardPop, [0, 1], [0.92, 1], CLAMP)})`,
        }}
      >
        <div
          style={{
            position: 'relative',
            width: 472,
            height: 472,
            borderRadius: 14,
            overflow: 'hidden',
            border: `2px solid ${C.cyan}55`,
            display: 'grid',
            gridTemplateColumns: 'repeat(8, 1fr)',
            gridTemplateRows: 'repeat(8, 1fr)',
          }}
        >
          {CHESS_ROWS.map((row, r) =>
            row.map((piece, c) => {
              const isDark = (r + c) % 2 === 1;
              const isKnightOrigin = r === 4 && c === 4;
              const isTargetSquare = (r === 2 && c === 5) || (r === 2 && c === 3);
              let bg = isDark ? '#1E293B' : '#334155';
              if (isKnightOrigin) bg = 'rgba(245, 158, 11, 0.45)';
              if (targetLit && isTargetSquare) bg = 'rgba(16, 185, 129, 0.42)';
              return (
                <div
                  key={`${r}-${c}`}
                  style={{
                    backgroundColor: bg,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 36,
                    color: r < 2 ? '#94A3B8' : C.white,
                    border:
                      targetLit && isTargetSquare
                        ? `2px solid ${C.green}`
                        : isKnightOrigin
                          ? `2px solid ${C.amber}`
                          : 'none',
                  }}
                >
                  {piece}
                </div>
              );
            })
          )}
        </div>
      </GlassCard>

      {/* Sequential Input Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        <GlassCard
          padding="22px"
          style={{
            textAlign: 'center',
            opacity: interpolate(c1Pop, [0, 1], [0, 1], CLAMP),
            transform: `translateY(${interpolate(c1Pop, [0, 1], [24, 0], CLAMP)}px)`,
          }}
        >
          <div style={{ fontSize: 20, fontWeight: 800, color: C.muted, letterSpacing: '0.1em' }}>
            INPUT
          </div>
          <div style={{ fontSize: 34, fontWeight: 900, color: C.white, marginTop: 6 }}>
            Chess Rules
          </div>
        </GlassCard>

        <GlassCard
          borderColor="rgba(245, 158, 11, 0.55)"
          padding="22px"
          style={{
            textAlign: 'center',
            opacity: interpolate(c2Pop, [0, 1], [0, 1], CLAMP),
            transform: `translateY(${interpolate(c2Pop, [0, 1], [24, 0], CLAMP)}px)`,
          }}
        >
          <div style={{ fontSize: 20, fontWeight: 800, color: C.amber, letterSpacing: '0.1em' }}>
            ALGORITHM
          </div>
          <div style={{ fontSize: 34, fontWeight: 900, color: C.amber, marginTop: 6 }}>
            Minimax
          </div>
        </GlassCard>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 3: HOW MINIMAX THINKS AHEAD                                          */
/* -------------------------------------------------------------------------- */
const Scene3Minimax: React.FC<{ leafAt: number; bestAt: number }> = ({
  leafAt,
  bestAt,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const branchProg = interpolate(frame, [8, 36], [0, 1], { ...CLAMP, easing: EASE_OUT });
  const leafPop = spring({
    frame: Math.max(0, frame - leafAt),
    fps,
    config: { damping: 14, stiffness: 195 },
  });
  const bestPop = spring({
    frame: Math.max(0, frame - bestAt),
    fps,
    config: { damping: 12, stiffness: 220 },
  });
  const isPicked = frame >= bestAt;

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 20 }}>
      <SfxTrigger frames={[leafAt, bestAt]} src="audio/ui-click.wav" volume={0.3} />
      <SectionHeader
        badgeText="SEARCH & EVALUATION"
        badgeColor={C.amber}
        titleNode={
          <>
            Minimax:
            <br />
            <span style={{ color: C.amber }}>Think ahead.</span>
          </>
        }
      />

      {/* Animated Decision Tree Card */}
      <GlassCard padding="20px">
        <svg viewBox="0 0 820 430" style={{ width: '100%', height: 420 }}>
          {/* Upper branches */}
          <line
            x1={410}
            y1={64}
            x2={230}
            y2={185}
            stroke={isPicked ? C.green : 'rgba(255,255,255,0.4)'}
            strokeWidth={isPicked ? 5 : 3}
            strokeDasharray={260}
            strokeDashoffset={260 * (1 - branchProg)}
          />
          <line
            x1={410}
            y1={64}
            x2={590}
            y2={185}
            stroke="rgba(255,255,255,0.32)"
            strokeWidth={3}
            strokeDasharray={260}
            strokeDashoffset={260 * (1 - branchProg)}
          />

          {/* Lower leaf branches */}
          <g opacity={interpolate(leafPop, [0, 1], [0, 1], CLAMP)}>
            <line
              x1={230}
              y1={185}
              x2={140}
              y2={328}
              stroke={isPicked ? C.green : 'rgba(255,255,255,0.35)'}
              strokeWidth={isPicked ? 5 : 3}
            />
            <line x1={230} y1={185} x2={320} y2={328} stroke="rgba(255,255,255,0.3)" strokeWidth={3} />
            <line x1={590} y1={185} x2={500} y2={328} stroke="rgba(255,255,255,0.3)" strokeWidth={3} />
            <line x1={590} y1={185} x2={680} y2={328} stroke="rgba(255,255,255,0.3)" strokeWidth={3} />
          </g>

          {/* Root Node: MAX — COMPUTER */}
          <circle
            cx={410}
            cy={64}
            r={38}
            fill="#0A192F"
            stroke={isPicked ? C.green : C.amber}
            strokeWidth={4}
          />
          <text x={410} y={76} textAnchor="middle" fill={isPicked ? C.green : C.amber} fontSize={36} fontWeight={900}>
            {isPicked ? '3' : '?'}
          </text>
          <text x={410} y={122} textAnchor="middle" fill={C.amber} fontSize={19} fontWeight={900}>
            MAX — COMPUTER
          </text>

          {/* Move A & Move B Nodes */}
          <text x={286} y={136} textAnchor="middle" fill={isPicked ? C.green : C.white} fontSize={19} fontWeight={800}>
            MOVE A
          </text>
          <text x={534} y={136} textAnchor="middle" fill={C.muted} fontSize={19} fontWeight={800}>
            MOVE B
          </text>

          <circle
            cx={230}
            cy={185}
            r={34}
            fill="#0A192F"
            stroke={isPicked ? C.green : C.cyan}
            strokeWidth={4}
          />
          <text x={230} y={196} textAnchor="middle" fill={isPicked ? C.green : C.white} fontSize={32} fontWeight={900}>
            {isPicked ? '3' : '?'}
          </text>

          <circle cx={590} cy={185} r={34} fill="#0A192F" stroke={C.cyan} strokeWidth={3.5} />
          <text x={590} y={196} textAnchor="middle" fill={C.white} fontSize={32} fontWeight={900}>
            {isPicked ? '2' : '?'}
          </text>

          <text x={410} y={248} textAnchor="middle" fill={C.cyan} fontSize={19} fontWeight={900}>
            MIN — OPPONENT
          </text>

          {/* Evaluated Leaf Scores */}
          {[
            { x: 140, val: '3', win: true },
            { x: 320, val: '5', win: false },
            { x: 500, val: '2', win: false },
            { x: 680, val: '7', win: false },
          ].map((leaf) => (
            <g key={leaf.x} opacity={interpolate(leafPop, [0, 1], [0, 1], CLAMP)}>
              <circle
                cx={leaf.x}
                cy={328}
                r={34}
                fill={isPicked && leaf.win ? 'rgba(16,185,129,0.2)' : '#0A192F'}
                stroke={isPicked && leaf.win ? C.green : C.cyan}
                strokeWidth={isPicked && leaf.win ? 4.5 : 3}
              />
              <text x={leaf.x} y={340} textAnchor="middle" fill={C.white} fontSize={32} fontWeight={900}>
                {leaf.val}
              </text>
            </g>
          ))}

          <text x={410} y={404} textAnchor="middle" fill={C.muted} fontSize={18} fontWeight={800}>
            EVALUATED POSITION SCORES
          </text>
        </svg>
      </GlassCard>

      {/* Formula Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <GlassCard
          borderColor={isPicked ? C.green : C.cardBorder}
          padding="16px"
          style={{ textAlign: 'center', opacity: interpolate(leafPop, [0, 1], [0, 1], CLAMP) }}
        >
          <div style={{ fontSize: 18, fontWeight: 800, color: C.muted }}>MOVE A</div>
          <div style={{ fontSize: 30, fontWeight: 900, color: C.white, fontFamily: 'monospace' }}>
            min(3, 5) = 3
          </div>
        </GlassCard>
        <GlassCard
          padding="16px"
          style={{ textAlign: 'center', opacity: interpolate(leafPop, [0, 1], [0, 1], CLAMP) }}
        >
          <div style={{ fontSize: 18, fontWeight: 800, color: C.muted }}>MOVE B</div>
          <div style={{ fontSize: 30, fontWeight: 900, color: C.white, fontFamily: 'monospace' }}>
            min(2, 7) = 2
          </div>
        </GlassCard>
      </div>

      {/* Best Move Green Banner */}
      <GlassCard
        bg="rgba(16, 185, 129, 0.16)"
        borderColor="rgba(16, 185, 129, 0.7)"
        padding="18px 24px"
        style={{
          textAlign: 'center',
          opacity: interpolate(bestPop, [0, 1], [0, 1], CLAMP),
          transform: `scale(${interpolate(bestPop, [0, 1], [0.88, 1], CLAMP)})`,
        }}
      >
        <div style={{ fontSize: 36, fontWeight: 900, color: C.green }}>
          BEST MOVE: A
        </div>
        <div style={{ fontSize: 24, fontWeight: 800, color: C.white, fontFamily: 'monospace' }}>
          max(3, 2) = 3
        </div>
      </GlassCard>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 4: INTELLIGENCE WITHOUT TRAINING DATA                                */
/* -------------------------------------------------------------------------- */
const Scene4NoTraining: React.FC<{ robotAt: number; badgeAt: number }> = ({
  robotAt,
  badgeAt,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const c1 = spring({ frame, fps, config: { damping: 14, stiffness: 190 } });
  const c2 = spring({
    frame: Math.max(0, frame - robotAt),
    fps,
    config: { damping: 14, stiffness: 190 },
  });
  const c3 = spring({
    frame: Math.max(0, frame - badgeAt),
    fps,
    config: { damping: 12, stiffness: 215 },
  });

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 26 }}>
      <SfxTrigger frames={[10, robotAt, badgeAt]} src="audio/ui-click.wav" volume={0.3} />
      <SectionHeader
        badgeText="NO ML REQUIRED"
        badgeColor={C.green}
        titleNode={
          <>
            No historical
            <br />
            <span style={{ color: C.amber }}>training data.</span>
          </>
        }
      />

      {/* 1. Red-Crossed Database Card */}
      <GlassCard
        borderColor="rgba(239, 68, 68, 0.45)"
        padding="26px"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 24,
          opacity: interpolate(c1, [0, 1], [0, 1], CLAMP),
        }}
      >
        <svg width={116} height={116} viewBox="0 0 120 120" style={{ flexShrink: 0 }}>
          <ellipse cx={60} cy={30} rx={36} ry={13} fill="#0F172A" stroke={C.cyan} strokeWidth={3.5} />
          <path d="M24 30 V90 C24 98, 96 98, 96 90 V30" fill="#0F172A" stroke={C.cyan} strokeWidth={3.5} />
          <path d="M24 60 C24 68, 96 68, 96 60" fill="none" stroke={C.cyan} strokeWidth={3} />
          <line x1={18} y1={22} x2={102} y2={98} stroke={C.red} strokeWidth={6} strokeLinecap="round" />
          <line x1={102} y1={22} x2={18} y2={98} stroke={C.red} strokeWidth={6} strokeLinecap="round" />
        </svg>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <span style={{ fontSize: 36, fontWeight: 900, color: C.white }}>No model training</span>
          <span style={{ fontSize: 25, fontWeight: 600, color: C.muted }}>
            Uses rules, search, and evaluation.
          </span>
        </div>
      </GlassCard>

      {/* 2. Blue Robot Icon Card */}
      <GlassCard
        padding="26px"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 24,
          opacity: interpolate(c2, [0, 1], [0, 1], CLAMP),
          transform: `translateY(${interpolate(c2, [0, 1], [24, 0], CLAMP)}px)`,
        }}
      >
        <div style={{ flexShrink: 0 }}>
          <RobotHeadIcon size={112} />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <span style={{ fontSize: 36, fontWeight: 900, color: C.cyan }}>Reasoning &amp;</span>
          <span style={{ fontSize: 36, fontWeight: 900, color: C.white }}>Decision Making</span>
        </div>
      </GlassCard>

      {/* 3. Green THIS IS STILL AI Highlight */}
      <GlassCard
        bg="rgba(16, 185, 129, 0.16)"
        borderColor="rgba(16, 185, 129, 0.7)"
        padding="24px"
        style={{
          textAlign: 'center',
          opacity: interpolate(c3, [0, 1], [0, 1], CLAMP),
          transform: `scale(${interpolate(c3, [0, 1], [0.85, 1], CLAMP)})`,
        }}
      >
        <span style={{ fontSize: 44, fontWeight: 900, color: C.green, letterSpacing: '0.04em' }}>
          THIS IS STILL AI.
        </span>
      </GlassCard>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 5: TRADITIONAL AI vs MACHINE LEARNING (3 Sub-beats)                  */
/* -------------------------------------------------------------------------- */
const Scene5TradVsMl: React.FC<{ mlAt: number; spamAt: number }> = ({
  mlAt,
  spamAt,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const part: 'A' | 'B' | 'C' =
    frame >= spamAt ? 'C' : frame >= mlAt ? 'B' : 'A';
  const subFrame = part === 'C' ? frame - spamAt : part === 'B' ? frame - mlAt : frame;
  const pop = spring({ frame: Math.max(0, subFrame), fps, config: { damping: 14, stiffness: 195 } });

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 22 }}>
      <SfxTrigger frames={[10, mlAt, spamAt]} src="audio/ui-click.wav" volume={0.28} />
      {part === 'A' && (
        <>
          <SectionHeader
            badgeText="CLASSICAL APPROACH"
            badgeColor={C.cyan}
            titleNode={
              <>
                Traditional
                <br />
                <span style={{ color: C.cyan }}>AI</span>
              </>
            }
          />
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, opacity: pop }}>
            {[
              { title: 'Predefined Rules', sub: 'Knowledge supplied by humans', color: C.cyan },
              { title: 'Algorithm', sub: 'Search, logic, and evaluation', color: C.amber },
              { title: 'Decision', sub: 'Select an appropriate action', color: C.green },
            ].map((item, idx) => (
              <React.Fragment key={item.title}>
                <GlassCard borderColor={`${item.color}66`} padding="24px" style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 38, fontWeight: 900, color: item.color }}>{item.title}</div>
                  <div style={{ fontSize: 25, fontWeight: 600, color: C.muted, marginTop: 6 }}>{item.sub}</div>
                </GlassCard>
                {idx < 2 && <span style={{ fontSize: 34, fontWeight: 900, color: C.white }}>↓</span>}
              </React.Fragment>
            ))}
          </div>
        </>
      )}

      {part === 'B' && (
        <>
          <SectionHeader
            badgeText="DATA-DRIVEN APPROACH"
            badgeColor={C.amber}
            titleNode={
              <>
                Machine
                <br />
                <span style={{ color: C.amber }}>Learning</span>
              </>
            }
          />
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, opacity: pop }}>
            <GlassCard borderColor="rgba(56, 189, 248, 0.45)" padding="20px" style={{ textAlign: 'center' }}>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
                {[12, 21, 30, 39, 48, 57, 66].map((n) => (
                  <div
                    key={n}
                    style={{
                      padding: '10px 15px',
                      borderRadius: 10,
                      backgroundColor: 'rgba(56,189,248,0.16)',
                      border: `1.5px solid ${C.cyan}`,
                      fontSize: 28,
                      fontWeight: 900,
                    }}
                  >
                    {n}
                  </div>
                ))}
              </div>
              <div style={{ fontSize: 30, fontWeight: 900, color: C.cyan, marginTop: 10 }}>
                Training Data
              </div>
            </GlassCard>
            <span style={{ fontSize: 32, fontWeight: 900, color: C.amber }}>↓</span>
            <GlassCard borderColor="rgba(245, 158, 11, 0.55)" padding="22px" style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 36, fontWeight: 900, color: C.amber }}>Learning Algorithm</div>
              <div style={{ fontSize: 24, fontWeight: 600, color: C.muted, marginTop: 4 }}>
                Learns patterns from examples
              </div>
            </GlassCard>
            <span style={{ fontSize: 32, fontWeight: 900, color: C.green }}>↓</span>
            <GlassCard borderColor="rgba(16, 185, 129, 0.55)" padding="22px" style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 36, fontWeight: 900, color: C.green }}>Trained Model</div>
              <div style={{ fontSize: 24, fontWeight: 600, color: C.muted, marginTop: 4 }}>
                Makes predictions on new data
              </div>
            </GlassCard>
          </div>
        </>
      )}

      {part === 'C' && (
        <>
          <SectionHeader
            badgeText="ML EXAMPLE"
            badgeColor={C.amber}
            titleNode={
              <>
                Email
                <br />
                <span style={{ color: C.amber }}>Spam Detection</span>
              </>
            }
          />
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, opacity: pop }}>
            <GlassCard padding="20px" style={{ textAlign: 'center' }}>
              <div style={{ display: 'flex', justifyContent: 'center', gap: 22 }}>
                {[C.cyan, C.red, C.green, C.red].map((col, idx) => (
                  <svg key={idx} width={88} height={64} viewBox="0 0 88 64">
                    <rect x={4} y={4} width={80} height={56} rx={10} fill="#0A1324" stroke={col} strokeWidth={3} />
                    <polyline points="6,8 44,36 82,8" fill="none" stroke={col} strokeWidth={3} />
                  </svg>
                ))}
              </div>
              <div style={{ fontSize: 22, fontWeight: 800, color: C.muted, marginTop: 12, letterSpacing: '0.08em' }}>
                LABELLED TRAINING EMAILS
              </div>
            </GlassCard>

            <span style={{ fontSize: 30, fontWeight: 900, color: C.amber }}>↓</span>

            <GlassCard borderColor="rgba(245, 158, 11, 0.55)" padding="20px" style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 34, fontWeight: 900, color: C.amber }}>ML Classifier</div>
            </GlassCard>

            <span style={{ fontSize: 30, fontWeight: 900, color: C.white }}>↓</span>

            <div style={{ width: '100%', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
              <GlassCard bg="rgba(239, 68, 68, 0.14)" borderColor="rgba(239, 68, 68, 0.65)" padding="20px" style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 34, fontWeight: 900, color: C.red }}>SPAM</div>
                <div style={{ fontSize: 23, fontWeight: 700, color: C.white, marginTop: 6 }}>
                  &ldquo;Claim your prize!&rdquo;
                </div>
              </GlassCard>
              <GlassCard bg="rgba(16, 185, 129, 0.14)" borderColor="rgba(16, 185, 129, 0.65)" padding="20px" style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 34, fontWeight: 900, color: C.green }}>NOT SPAM</div>
                <div style={{ fontSize: 23, fontWeight: 700, color: C.white, marginTop: 6 }}>
                  &ldquo;Meeting at 10 AM&rdquo;
                </div>
              </GlassCard>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 6: BIG PICTURE RECAP                                                 */
/* -------------------------------------------------------------------------- */
const Scene6Recap: React.FC<{ nonMlAt: number }> = ({ nonMlAt }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const c1 = spring({ frame: Math.max(0, frame - 10), fps, config: { damping: 14 } });
  const c2 = spring({ frame: Math.max(0, frame - 26), fps, config: { damping: 14 } });
  const c3 = spring({ frame: Math.max(0, frame - 42), fps, config: { damping: 14 } });
  const badgePop = spring({
    frame: Math.max(0, frame - nonMlAt),
    fps,
    config: { damping: 12, stiffness: 210 },
  });

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 22 }}>
      <SfxTrigger frames={[18, nonMlAt]} src="audio/ui-click.wav" volume={0.3} />
      <SectionHeader
        badgeText="REMEMBER THIS"
        badgeColor={C.cyan}
        titleNode={
          <>
            All ML is AI.
            <br />
            <span style={{ color: C.amber }}>Not all AI is ML.</span>
          </>
        }
      />

      <GlassCard padding="18px" style={{ height: 590, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <svg viewBox="0 0 760 620" style={{ width: '100%', height: '100%' }}>
          {/* Outer AI Circle */}
          <g opacity={interpolate(c1, [0, 1], [0, 1], CLAMP)}>
            <circle cx={380} cy={310} r={290} fill="rgba(56, 189, 248, 0.09)" stroke={C.cyan} strokeWidth={4} />
            <text x={380} y={76} textAnchor="middle" fill={C.cyan} fontSize={40} fontWeight={900}>
              AI
            </text>
            <text x={380} y={110} textAnchor="middle" fill={C.white} fontSize={22} fontWeight={700}>
              Artificial Intelligence
            </text>
          </g>

          {/* Middle ML Circle shifted slightly lower-right so top-left has room for NON-ML AI badge */}
          <g opacity={interpolate(c2, [0, 1], [0, 1], CLAMP)}>
            <circle cx={435} cy={375} r={195} fill="rgba(245, 158, 11, 0.14)" stroke={C.amber} strokeWidth={4} />
            <text x={435} y={232} textAnchor="middle" fill={C.amber} fontSize={38} fontWeight={900}>
              ML
            </text>
            <text x={435} y={262} textAnchor="middle" fill={C.white} fontSize={20} fontWeight={700}>
              Machine Learning
            </text>
          </g>

          {/* Inner DL Circle */}
          <g opacity={interpolate(c3, [0, 1], [0, 1], CLAMP)}>
            <circle cx={435} cy={432} r={116} fill="rgba(16, 185, 129, 0.22)" stroke={C.green} strokeWidth={4} />
            <text x={435} y={428} textAnchor="middle" fill={C.green} fontSize={40} fontWeight={900}>
              DL
            </text>
            <text x={435} y={460} textAnchor="middle" fill={C.white} fontSize={19} fontWeight={700}>
              Deep Learning
            </text>
          </g>

          {/* Dashed Blue NON-ML AI Badge inside AI ring */}
          <g
            opacity={interpolate(badgePop, [0, 1], [0, 1], CLAMP)}
            transform={`translate(178,240) scale(${interpolate(badgePop, [0, 1], [0.75, 1], CLAMP)}) translate(-178,-240)`}
          >
            <rect
              x={108}
              y={178}
              width={142}
              height={124}
              rx={22}
              fill="rgba(56,189,248,0.16)"
              stroke={C.cyan}
              strokeWidth={3}
              strokeDasharray="8 6"
            />
            <text x={179} y={222} textAnchor="middle" fill={C.cyan} fontSize={23} fontWeight={900}>
              NON-ML
            </text>
            <text x={179} y={250} textAnchor="middle" fill={C.cyan} fontSize={23} fontWeight={900}>
              AI
            </text>
            <text x={179} y={282} textAnchor="middle" fill={C.white} fontSize={16} fontWeight={700}>
              Rules &amp; Search
            </text>
          </g>
        </svg>
      </GlassCard>

      <GlassCard
        bg="rgba(56, 189, 248, 0.14)"
        borderColor="rgba(56, 189, 248, 0.6)"
        padding="18px 24px"
        style={{ textAlign: 'center', opacity: interpolate(badgePop, [0, 1], [0, 1], CLAMP) }}
      >
        <span style={{ fontSize: 30, fontWeight: 900, color: C.white }}>
          AI does not always require learning.
        </span>
      </GlassCard>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 7: FINAL INTERVIEW CHALLENGE CTA                                     */
/* -------------------------------------------------------------------------- */
const Scene7Challenge: React.FC<{ buttonsAt: number; commentAt: number }> = ({
  buttonsAt,
  commentAt,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cardPop = spring({ frame, fps, config: { damping: 14, stiffness: 190 } });
  const btnPop = spring({
    frame: Math.max(0, frame - buttonsAt),
    fps,
    config: { damping: 12, stiffness: 215 },
  });
  const commentPulse = 1 + 0.05 * Math.sin(Math.max(0, frame - commentAt) * 0.22);

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 24 }}>
      <SfxTrigger frames={[16, buttonsAt]} src="audio/ui-click.wav" volume={0.3} />
      <SectionHeader
        badgeText="INTERVIEW CHALLENGE"
        badgeColor={C.amber}
        titleNode={
          <>
            Can a chatbot work
            <br />
            <span style={{ color: C.amber }}>without ML?</span>
          </>
        }
      />

      {/* Chat Bubble Card */}
      <GlassCard
        padding="24px"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 20,
          opacity: interpolate(cardPop, [0, 1], [0, 1], CLAMP),
        }}
      >
        <RobotHeadIcon size={88} />
        <div
          style={{
            flex: 1,
            padding: '18px 22px',
            borderRadius: 16,
            backgroundColor: '#131C33',
            border: `1.5px solid ${C.cyan}44`,
            fontSize: 32,
            fontWeight: 800,
            color: C.white,
          }}
        >
          &ldquo;Hello! How can I help?&rdquo;
        </div>
      </GlassCard>

      {/* Sub-card */}
      <GlassCard padding="24px" style={{ textAlign: 'center', opacity: interpolate(cardPop, [0, 1], [0, 1], CLAMP) }}>
        <div style={{ fontSize: 21, fontWeight: 800, color: C.muted, letterSpacing: '0.1em' }}>
          RULE-BASED CHATBOT
        </div>
        <div style={{ fontSize: 36, fontWeight: 900, color: C.white, marginTop: 6 }}>
          Machine Learning required?
        </div>
      </GlassCard>

      {/* Side-by-side YES / NO */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 20,
          opacity: interpolate(btnPop, [0, 1], [0, 1], CLAMP),
          transform: `scale(${interpolate(btnPop, [0, 1], [0.82, 1], CLAMP)})`,
        }}
      >
        <div
          style={{
            padding: '24px',
            borderRadius: 20,
            backgroundColor: 'rgba(16, 185, 129, 0.14)',
            border: `2.5px solid ${C.green}`,
            textAlign: 'center',
            fontSize: 44,
            fontWeight: 900,
            color: C.green,
          }}
        >
          YES
        </div>
        <div
          style={{
            padding: '24px',
            borderRadius: 20,
            backgroundColor: 'rgba(239, 68, 68, 0.14)',
            border: `2.5px solid ${C.red}`,
            textAlign: 'center',
            fontSize: 44,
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
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* MAIN COMPOSITION                                                           */
/* -------------------------------------------------------------------------- */
export const Ep02AiWithoutMlVideo: React.FC<Ep02AiWithoutMlProps> = ({ timings }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const cues = timings.cues;
  const words = timings.words ?? [];

  const s1 = cues.s1_hook?.startFrame ?? 0;
  const s2 = cues.s2_chess?.startFrame ?? 532;
  const s3 = cues.s3_minimax?.startFrame ?? 706;
  const s4 = cues.s4_noml?.startFrame ?? 878;
  const s5 = cues.s5_trad_vs_ml?.startFrame ?? 1136;
  const s6 = cues.s6_recap?.startFrame ?? 1528;
  const s7 = cues.s7_cta?.startFrame ?? 1716;

  // Dynamic sub-beats synced directly to ElevenLabs words
  const s1CandAt = findWordFrame(words, /^candidate$/i, s1, 182);
  const s1MisconcAt = findWordFrame(words, /^biggest$/i, s1, 390);
  const s1YesAt = findWordFrame(words, /^YES/i, s1, 474);

  const s2RulesAt = findWordFrame(words, /^rules$/i, s2, 608);
  const s2MinimaxAt = findWordFrame(words, /^Minimax/i, s2, 672);

  const s3LeafAt = findWordFrame(words, /^opponent's$/i, s3, 788);
  const s3BestAt = findWordFrame(words, /^optimal$/i, s3, 829);

  const s4RobotAt = findWordFrame(words, /^reasoning$/i, s4, 975);
  const s4BadgeAt = findWordFrame(words, /^classic$/i, s4, 1047);

  const s5MlAt = findWordFrame(words, /^Whereas$/i, s5, 1281);
  const s5SpamAt = findWordFrame(words, /^spam$/i, s5, 1393);

  const s6NonMlAt = findWordFrame(words, /^not$/i, s6 + 80, 1640);

  const s7ButtonsAt = findWordFrame(words, /^Machine$/i, s7, 1833);
  const s7CommentAt = findWordFrame(words, /^Drop$/i, s7, 1868);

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

      {/* Subtle Dark Grid Overlay */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(rgba(255, 255, 255, 0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 0.03) 1px, transparent 1px)',
          backgroundSize: '42px 42px',
        }}
      />

      {/* Center mlexplainer Watermark */}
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
          }}
        >
          mlexplainer
        </span>
      </div>

      {/* Top 4px Progress Bar */}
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

      {/* Persistent Header (MLEXPLAINER + EP 02 / AI) */}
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
          EP 02 / AI
        </div>
      </div>

      {/* Main Stage */}
      <div
        style={{
          position: 'absolute',
          top: 145,
          bottom: 560,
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
            candidateAt={Math.max(1, s1CandAt - s1)}
            misconceptionAt={Math.max(1, s1MisconcAt - s1)}
            yesAt={Math.max(1, s1YesAt - s1)}
          />
        </Sequence>
        <Sequence from={s2} durationInFrames={Math.max(1, s3 - s2)}>
          <Scene2Chess
            rulesAt={Math.max(1, s2RulesAt - s2)}
            minimaxAt={Math.max(1, s2MinimaxAt - s2)}
          />
        </Sequence>
        <Sequence from={s3} durationInFrames={Math.max(1, s4 - s3)}>
          <Scene3Minimax
            leafAt={Math.max(1, s3LeafAt - s3)}
            bestAt={Math.max(1, s3BestAt - s3)}
          />
        </Sequence>
        <Sequence from={s4} durationInFrames={Math.max(1, s5 - s4)}>
          <Scene4NoTraining
            robotAt={Math.max(1, s4RobotAt - s4)}
            badgeAt={Math.max(1, s4BadgeAt - s4)}
          />
        </Sequence>
        <Sequence from={s5} durationInFrames={Math.max(1, s6 - s5)}>
          <Scene5TradVsMl
            mlAt={Math.max(1, s5MlAt - s5)}
            spamAt={Math.max(1, s5SpamAt - s5)}
          />
        </Sequence>
        <Sequence from={s6} durationInFrames={Math.max(1, s7 - s6)}>
          <Scene6Recap nonMlAt={Math.max(1, s6NonMlAt - s6)} />
        </Sequence>
        <Sequence from={s7} durationInFrames={Math.max(1, durationInFrames - s7)}>
          <Scene7Challenge
            buttonsAt={Math.max(1, s7ButtonsAt - s7)}
            commentAt={Math.max(1, s7CommentAt - s7)}
          />
        </Sequence>
      </div>

      {/* Bottom Karaoke Captions (safely lifted >= 400px above bottom / well clear of Instagram UI) */}
      <div
        style={{
          position: 'absolute',
          top: 1390,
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
              border: `1.5px solid ${C.cardBorder}`,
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
