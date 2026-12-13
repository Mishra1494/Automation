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

export interface Ep03PythonCommentsProps {
  timings: TimingsManifest;
}

const C = {
  bg: '#070B14',
  card: '#0D1426',
  codeBg: '#0B101B',
  cardBorder: 'rgba(56, 189, 248, 0.25)',
  white: '#F8FAFC',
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
  badgeText: string;
  badgeColor: string;
  titleNode: React.ReactNode;
}> = ({ badgeText, badgeColor, titleNode }) => {
  const frame = useCurrentFrame();
  const enter = interpolate(frame, [0, 10], [0, 1], { ...CLAMP, easing: EASE_OUT });
  return (
    <div
      style={{
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-start',
        gap: 12,
        opacity: enter,
        transform: `translateY(${interpolate(enter, [0, 1], [14, 0], CLAMP)}px)`,
      }}
    >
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
            letterSpacing: '0.09em',
            color: badgeColor,
          }}
        >
          {badgeText}
        </span>
      </div>
      <div
        style={{
          fontSize: 64,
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
      borderRadius: 20,
      padding,
      boxShadow: `0 18px 44px rgba(0, 0, 0, 0.45), 0 0 22px ${borderColor}`,
      ...style,
    }}
  >
    {children}
  </div>
);

const AudioWaveform: React.FC<{ frame: number; color: string }> = ({ frame, color }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 4, height: 24 }}>
    {[0.4, 0.85, 0.6, 1.0, 0.55].map((amp, idx) => {
      const h = 8 + 14 * Math.abs(Math.sin(frame * 0.28 + idx * 1.1)) * amp;
      return (
        <div
          key={idx}
          style={{
            width: 4,
            height: h,
            borderRadius: 999,
            backgroundColor: color,
          }}
        />
      );
    })}
  </div>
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
  if (['python', 'docs', 'documentation', 'console', 'code', 'runtime', 'memory'].includes(clean)) {
    return C.cyan;
  }
  if (['string', 'literal', 'literals', 'triple', 'unused', 'hash'].includes(clean)) {
    return C.amber;
  }
  if (['print', 'prints', 'variable', 'text', 'singleline'].includes(clean)) {
    return C.green;
  }
  if (['no', 'not', 'multiline'].includes(clean)) {
    return C.red;
  }
  return null;
}

/* -------------------------------------------------------------------------- */
/* SCENE 1: INTERVIEWER & CANDIDATE CONVERSATION                              */
/* -------------------------------------------------------------------------- */
const Scene1Interview: React.FC<{
  candidateAt: number;
  counterAt: number;
  whyAt: number;
}> = ({ candidateAt, counterAt, whyAt }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const p1 = spring({ frame, fps, config: { damping: 14, stiffness: 200 } });
  const p2 = spring({
    frame: Math.max(0, frame - candidateAt),
    fps,
    config: { damping: 14, stiffness: 200 },
  });
  const p3 = spring({
    frame: Math.max(0, frame - counterAt),
    fps,
    config: { damping: 12, stiffness: 225 },
  });
  const whyPop = spring({
    frame: Math.max(0, frame - whyAt),
    fps,
    config: { damping: 14, stiffness: 210 },
  });

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 22 }}>
      <SfxTrigger frames={[6, candidateAt, counterAt, whyAt]} src="audio/ui-click.wav" volume={0.3} />
      <SectionHeader
        badgeText="PYTHON INTERVIEW QUESTION"
        badgeColor={C.cyan}
        titleNode={
          <>
            Multiline comments
            <br />
            in <span style={{ color: C.cyan }}>Python?</span>
          </>
        }
      />

      {/* Left-aligned Interviewer Card */}
      <div
        style={{
          width: '88%',
          alignSelf: 'flex-start',
          opacity: interpolate(p1, [0, 1], [0, 1], CLAMP),
          transform: `translateX(${interpolate(p1, [0, 1], [-36, 0], CLAMP)}px)`,
        }}
      >
        <GlassCard borderColor="rgba(56, 189, 248, 0.55)" padding="22px 26px">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <span style={{ fontSize: 20, fontWeight: 900, letterSpacing: '0.1em', color: C.cyan }}>
              INTERVIEWER
            </span>
            <AudioWaveform frame={frame} color={C.cyan} />
          </div>
          <div style={{ fontSize: 34, fontWeight: 800, lineHeight: 1.24, color: C.white }}>
            &ldquo;How do we write a multiline comment in Python?&rdquo;
          </div>
        </GlassCard>
      </div>

      {/* Right-aligned Candidate Card */}
      <div
        style={{
          width: '88%',
          alignSelf: 'flex-end',
          opacity: interpolate(p2, [0, 1], [0, 1], CLAMP),
          transform: `translateX(${interpolate(p2, [0, 1], [36, 0], CLAMP)}px)`,
        }}
      >
        <GlassCard borderColor="rgba(245, 158, 11, 0.5)" padding="22px 26px">
          <div style={{ fontSize: 20, fontWeight: 900, letterSpacing: '0.1em', color: C.amber, marginBottom: 10 }}>
            CANDIDATE
          </div>
          <div style={{ fontSize: 32, fontWeight: 800, lineHeight: 1.28, color: C.white }}>
            &ldquo;Using{' '}
            <span style={{ fontFamily: 'monospace', color: C.amber }}>&quot;&quot;&quot; ... &quot;&quot;&quot;</span> or{' '}
            <span style={{ fontFamily: 'monospace', color: C.amber }}>&apos;&apos;&apos; ... &apos;&apos;&apos;</span>&rdquo;
          </div>
        </GlassCard>
      </div>

      {/* Full-Width Crimson Red Counter-Reveal */}
      <GlassCard
        bg="rgba(239, 68, 68, 0.14)"
        borderColor="rgba(239, 68, 68, 0.72)"
        padding="24px 26px"
        style={{
          opacity: interpolate(p3, [0, 1], [0, 1], CLAMP),
          transform: `scale(${interpolate(p3, [0, 1], [0.88, 1], CLAMP)})`,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <span style={{ fontSize: 20, fontWeight: 900, letterSpacing: '0.1em', color: C.red }}>
            INTERVIEWER
          </span>
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: '50%',
              backgroundColor: C.red,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 20,
              fontWeight: 900,
              color: C.white,
            }}
          >
            ✕
          </div>
        </div>
        <div style={{ fontSize: 36, fontWeight: 900, lineHeight: 1.2, color: C.white }}>
          &ldquo;<span style={{ color: C.red }}>NO.</span> Python does not support multiline comments.&rdquo;
        </div>
      </GlassCard>

      {/* Bottom Transition Pill */}
      <div
        style={{
          alignSelf: 'center',
          padding: '12px 30px',
          borderRadius: 999,
          backgroundColor: 'rgba(56, 189, 248, 0.16)',
          border: `1.5px solid ${C.cyan}`,
          fontSize: 28,
          fontWeight: 900,
          color: C.cyan,
          opacity: interpolate(whyPop, [0, 1], [0, 1], CLAMP),
          transform: `translateY(${interpolate(whyPop, [0, 1], [18, 0], CLAMP)}px)`,
        }}
      >
        Here&apos;s why ↓
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 2: OFFICIAL PYTHON DOCS                                              */
/* -------------------------------------------------------------------------- */
const Scene2Docs: React.FC<{ row2At: number; bannerAt: number }> = ({
  row2At,
  bannerAt,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cardPop = spring({ frame, fps, config: { damping: 14, stiffness: 190 } });
  const r2Pop = spring({
    frame: Math.max(0, frame - row2At),
    fps,
    config: { damping: 14, stiffness: 200 },
  });
  const banPop = spring({
    frame: Math.max(0, frame - bannerAt),
    fps,
    config: { damping: 13, stiffness: 210 },
  });

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 26 }}>
      <SfxTrigger frames={[14, row2At, bannerAt]} src="audio/ui-click.wav" volume={0.3} />
      <SectionHeader
        badgeText="OFFICIAL PYTHON DOCS"
        badgeColor={C.amber}
        titleNode={
          <>
            They are{' '}
            <span style={{ color: C.amber }}>String Literals.</span>
          </>
        }
      />

      {/* Dark Browser / Docs Card */}
      <GlassCard
        padding="0"
        style={{
          overflow: 'hidden',
          opacity: interpolate(cardPop, [0, 1], [0, 1], CLAMP),
          transform: `scale(${interpolate(cardPop, [0, 1], [0.94, 1], CLAMP)})`,
        }}
      >
        {/* Browser Chrome */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '16px 22px',
            backgroundColor: '#11192E',
            borderBottom: '1px solid rgba(255,255,255,0.1)',
          }}
        >
          <div style={{ display: 'flex', gap: 9 }}>
            <span style={{ width: 13, height: 13, borderRadius: '50%', backgroundColor: C.red }} />
            <span style={{ width: 13, height: 13, borderRadius: '50%', backgroundColor: C.amber }} />
            <span style={{ width: 13, height: 13, borderRadius: '50%', backgroundColor: C.green }} />
          </div>
          <span style={{ fontFamily: 'monospace', fontSize: 22, fontWeight: 700, color: C.muted }}>
            docs.python.org • Lexical Analysis
          </span>
          <span style={{ width: 42 }} />
        </div>

        <div style={{ padding: '28px 26px', display: 'flex', flexDirection: 'column', gap: 22 }}>
          {/* Row 1: # Single-Line Comment */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 20,
              padding: '22px',
              borderRadius: 16,
              backgroundColor: 'rgba(16, 185, 129, 0.12)',
              border: `1.5px solid ${C.green}`,
            }}
          >
            <span style={{ fontFamily: 'monospace', fontSize: 44, fontWeight: 900, color: C.green, minWidth: 96, textAlign: 'center' }}>
              #
            </span>
            <span style={{ fontSize: 30, fontWeight: 900, color: C.white }}>
              → Single-Line Comment
            </span>
          </div>

          {/* Row 2: """ / ''' String Literal */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 20,
              padding: '22px',
              borderRadius: 16,
              backgroundColor: 'rgba(245, 158, 11, 0.12)',
              border: `1.5px solid ${C.amber}`,
              opacity: interpolate(r2Pop, [0, 1], [0, 1], CLAMP),
              transform: `translateY(${interpolate(r2Pop, [0, 1], [18, 0], CLAMP)}px)`,
            }}
          >
            <span style={{ fontFamily: 'monospace', fontSize: 30, fontWeight: 900, color: C.amber, minWidth: 96, textAlign: 'center' }}>
              &quot;&quot;&quot; / &apos;&apos;&apos;
            </span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <span style={{ fontSize: 30, fontWeight: 900, color: C.white }}>
                → String Literal
              </span>
              <span style={{ fontSize: 24, fontWeight: 700, color: C.amber }}>
                (Used as comment)
              </span>
            </div>
          </div>
        </div>
      </GlassCard>

      {/* Blue Highlight Question Banner */}
      <GlassCard
        bg="rgba(56, 189, 248, 0.15)"
        borderColor={C.cyan}
        padding="24px"
        style={{
          textAlign: 'center',
          opacity: interpolate(banPop, [0, 1], [0, 1], CLAMP),
          transform: `scale(${interpolate(banPop, [0, 1], [0.9, 1], CLAMP)})`,
        }}
      >
        <span style={{ fontSize: 34, fontWeight: 900, color: C.cyan }}>
          But how do they behave like comments?
        </span>
      </GlassCard>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 3: LIVE RUNNING CODE & CONSOLE OUTPUT PROOF                          */
/* -------------------------------------------------------------------------- */
const Scene3LiveCode: React.FC<{ run1At: number; stepBAt: number; run2At: number }> = ({
  run1At,
  stepBAt,
  run2At,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const isStepB = frame >= stepBAt;
  const term1Open = frame >= run1At;
  const term2Open = frame >= run2At;

  const badge1Pop = spring({
    frame: Math.max(0, frame - (run1At + 12)),
    fps,
    config: { damping: 14, stiffness: 200 },
  });
  const term1Pop = spring({
    frame: Math.max(0, frame - run1At),
    fps,
    config: { damping: 16, stiffness: 190 },
  });
  const term2Pop = spring({
    frame: Math.max(0, frame - run2At),
    fps,
    config: { damping: 16, stiffness: 190 },
  });

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 22 }}>
      <SfxTrigger frames={[run1At, stepBAt, run2At]} src="audio/ui-click.wav" volume={0.34} />
      <SectionHeader
        badgeText="LIVE CODE PROOF"
        badgeColor={C.green}
        titleNode={
          <>
            Assigned <span style={{ color: C.muted }}>vs.</span>{' '}
            <span style={{ color: C.amber }}>Unused.</span>
          </>
        }
      />

      {/* VS Code Window main.py */}
      <GlassCard
        bg={C.codeBg}
        borderColor="rgba(255, 255, 255, 0.16)"
        padding="0"
        style={{ overflow: 'hidden' }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '14px 20px',
            backgroundColor: '#131A2C',
            borderBottom: '1px solid rgba(255,255,255,0.08)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ width: 12, height: 12, borderRadius: '50%', backgroundColor: C.red }} />
            <span style={{ width: 12, height: 12, borderRadius: '50%', backgroundColor: C.amber }} />
            <span style={{ width: 12, height: 12, borderRadius: '50%', backgroundColor: C.green }} />
            <span style={{ fontFamily: 'monospace', fontSize: 22, fontWeight: 700, color: C.muted, marginLeft: 10 }}>
              main.py
            </span>
          </div>

          <div
            style={{
              padding: '7px 18px',
              borderRadius: 10,
              backgroundColor: 'rgba(16, 185, 129, 0.2)',
              border: `1.5px solid ${C.green}`,
              fontFamily: 'monospace',
              fontSize: 21,
              fontWeight: 900,
              color: C.green,
            }}
          >
            ▶ Run
          </div>
        </div>

        {/* Code Body */}
        <div style={{ padding: '22px 24px', fontFamily: '"JetBrains Mono", ui-monospace, monospace', fontSize: 30, fontWeight: 700, lineHeight: 1.5 }}>
          {!isStepB ? (
            <>
              <div>
                <span style={{ color: C.cyan }}>text</span> <span style={{ color: C.white }}>=</span>{' '}
                <span style={{ color: C.amber }}>&quot;&quot;&quot;Hello Python</span>
              </div>
              <div style={{ color: C.amber }}>Multiline text&quot;&quot;&quot;</div>
              <div
                style={{
                  marginTop: 6,
                  padding: '4px 10px',
                  borderRadius: 8,
                  backgroundColor: frame >= run1At - 18 ? 'rgba(56, 189, 248, 0.18)' : 'transparent',
                }}
              >
                <span style={{ color: C.green }}>print</span>
                <span style={{ color: C.white }}>(text)</span>
              </div>
            </>
          ) : (
            <>
              <div
                style={{
                  padding: '12px 14px',
                  borderRadius: 14,
                  border: `2px dashed ${C.amber}`,
                  backgroundColor: 'rgba(245, 158, 11, 0.08)',
                }}
              >
                <div style={{ color: C.amber }}>&quot;&quot;&quot;Hello Python</div>
                <div style={{ color: C.amber }}>Multiline text&quot;&quot;&quot;</div>
                <div style={{ fontSize: 20, fontWeight: 800, color: C.amber, marginTop: 8 }}>
                  Unused string literal → Behaves like a comment
                </div>
              </div>
              <div style={{ marginTop: 14 }}>
                <span style={{ color: C.green }}>print</span>
                <span style={{ color: C.white }}>(</span>
                <span style={{ color: C.cyan }}>&quot;Done&quot;</span>
                <span style={{ color: C.white }}>)</span>
              </div>
            </>
          )}
        </div>

        {/* Terminal Drawer */}
        {((!isStepB && term1Open) || (isStepB && term2Open)) && (
          <div
            style={{
              backgroundColor: '#050810',
              borderTop: `2px solid ${C.green}66`,
              padding: '20px 24px',
              fontFamily: 'ui-monospace, monospace',
              opacity: interpolate(!isStepB ? term1Pop : term2Pop, [0, 1], [0, 1], CLAMP),
              transform: `translateY(${interpolate(!isStepB ? term1Pop : term2Pop, [0, 1], [20, 0], CLAMP)}px)`,
            }}
          >
            <div style={{ fontSize: 22, fontWeight: 800, color: C.green, marginBottom: 10 }}>
              $ python main.py
            </div>
            {!isStepB ? (
              <div style={{ fontSize: 28, fontWeight: 700, color: C.white, lineHeight: 1.35 }}>
                Hello Python
                <br />
                Multiline text
              </div>
            ) : (
              <div style={{ fontSize: 28, fontWeight: 700, color: C.white }}>Done</div>
            )}
          </div>
        )}
      </GlassCard>

      {!isStepB && term1Open && (
        <GlassCard
          bg="rgba(16, 185, 129, 0.14)"
          borderColor={C.green}
          padding="18px 24px"
          style={{
            textAlign: 'center',
            opacity: interpolate(badge1Pop, [0, 1], [0, 1], CLAMP),
          }}
        >
          <span style={{ fontSize: 29, fontWeight: 900, color: C.green }}>
            Printed! It&apos;s a real string object.
          </span>
        </GlassCard>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 4: RUNTIME SPACE QUESTION & CTA                                      */
/* -------------------------------------------------------------------------- */
const Scene4Runtime: React.FC<{ buttonsAt: number; ctaAt: number }> = ({
  buttonsAt,
  ctaAt,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cardPop = spring({ frame, fps, config: { damping: 14, stiffness: 190 } });
  const btnPop = spring({
    frame: Math.max(0, frame - buttonsAt),
    fps,
    config: { damping: 12, stiffness: 215 },
  });
  const ctaPop = spring({
    frame: Math.max(0, frame - ctaAt),
    fps,
    config: { damping: 14, stiffness: 200 },
  });
  const pulse = 1 + 0.08 * Math.sin(frame * 0.2);

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 24 }}>
      <SfxTrigger frames={[10, buttonsAt, ctaAt]} src="audio/ui-click.wav" volume={0.3} />
      <SectionHeader
        badgeText="RUNTIME CHALLENGE"
        badgeColor={C.amber}
        titleNode={
          <>
            Does it take space
            <br />
            <span style={{ color: C.cyan }}>at runtime?</span>
          </>
        }
      />

      {/* Code Block -> Dotted Line -> RAM Module */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 70px 1fr',
          alignItems: 'center',
          gap: 8,
          opacity: interpolate(cardPop, [0, 1], [0, 1], CLAMP),
        }}
      >
        <GlassCard borderColor={C.amber} padding="24px 18px" style={{ textAlign: 'center' }}>
          <div style={{ fontFamily: 'monospace', fontSize: 28, fontWeight: 900, color: C.amber }}>
            &quot;&quot;&quot; ... &quot;&quot;&quot;
          </div>
          <div style={{ fontSize: 22, fontWeight: 700, color: C.muted, marginTop: 8 }}>
            Unused String Literal
          </div>
        </GlassCard>

        <svg viewBox="0 0 70 40" style={{ width: '100%', height: 40 }}>
          <line
            x1={4}
            y1={20}
            x2={66}
            y2={20}
            stroke={C.cyan}
            strokeWidth={4}
            strokeDasharray="8 6"
          />
        </svg>

        <GlassCard borderColor={C.cyan} padding="20px 16px" style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              width: 58,
              height: 58,
              borderRadius: '50%',
              backgroundColor: 'rgba(56, 189, 248, 0.18)',
              border: `2px solid ${C.cyan}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 34,
              fontWeight: 900,
              color: C.cyan,
              transform: `scale(${pulse})`,
            }}
          >
            ?
          </div>
          <div style={{ fontFamily: 'monospace', fontSize: 20, fontWeight: 900, color: C.white }}>
            RUNTIME MEMORY (RAM)
          </div>
        </GlassCard>
      </div>

      {/* Choice Badges YES / NO */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 18,
          opacity: interpolate(btnPop, [0, 1], [0, 1], CLAMP),
          transform: `scale(${interpolate(btnPop, [0, 1], [0.85, 1], CLAMP)})`,
        }}
      >
        <GlassCard bg="rgba(16, 185, 129, 0.14)" borderColor={C.green} padding="22px 16px" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 34, fontWeight: 900, color: C.green }}>YES</div>
          <div style={{ fontSize: 23, fontWeight: 700, color: C.white, marginTop: 4 }}>Takes space</div>
        </GlassCard>
        <GlassCard bg="rgba(239, 68, 68, 0.14)" borderColor={C.red} padding="22px 16px" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 34, fontWeight: 900, color: C.red }}>NO</div>
          <div style={{ fontSize: 23, fontWeight: 700, color: C.white, marginTop: 4 }}>Ignored</div>
        </GlassCard>
      </div>

      {/* Bottom CTA Pill */}
      <GlassCard
        bg="rgba(245, 158, 11, 0.14)"
        borderColor={C.amber}
        padding="20px 18px"
        style={{
          textAlign: 'center',
          opacity: interpolate(ctaPop, [0, 1], [0, 1], CLAMP),
          transform: `translateY(${interpolate(ctaPop, [0, 1], [16, 0], CLAMP)}px)`,
        }}
      >
        <span style={{ fontSize: 27, fontWeight: 900, color: C.amber, letterSpacing: '0.04em' }}>
          COMMENT YOUR ANSWER ↓ • FOLLOW @MLEXPLAINER
        </span>
      </GlassCard>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* MAIN COMPOSITION                                                           */
/* -------------------------------------------------------------------------- */
export const Ep03PythonCommentsVideo: React.FC<Ep03PythonCommentsProps> = ({
  timings,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const cues = timings.cues;
  const words = timings.words ?? [];

  const s1 = cues.s1_hook?.startFrame ?? 0;
  const s2 = cues.s2_docs?.startFrame ?? 410;
  const s3 = cues.s3_code?.startFrame ?? 756;
  const s4 = cues.s4_runtime?.startFrame ?? 1121;

  // Sub-beats anchored strictly to ElevenLabs words
  const s1CandAt = findWordFrame(words, /^candidate$/i, s1, 105);
  const s1CounterAt = findWordFrame(words, /^No\.$/i, s1, 294);
  const s1WhyAt = findWordFrame(words, /^Here's$/i, s1, 386);

  const s2Row2At = findWordFrame(words, /^triple$/i, s2, 570);
  const s2BannerAt = findWordFrame(words, /^behave$/i, s2 + 240, 721);

  const s3Run1At = findWordFrame(words, /^run$/i, s3, 837);
  const s3StepBAt = findWordFrame(words, /^That$/i, s3 + 100, 922);
  const s3Run2At = findWordFrame(words, /^behaves$/i, s3 + 220, 1083);

  const s4ButtonsAt = findWordFrame(words, /^runtime\?$/i, s4, 1214);
  const s4CtaAt = findWordFrame(words, /^Comment$/i, s4, 1236);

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
          f > durationInFrames - 16
            ? interpolate(
                f,
                [durationInFrames - 16, durationInFrames],
                [0.055, 0],
                CLAMP
              )
            : 0.055
        }
      />
      <SfxTrigger frames={[s2, s3, s4]} src="audio/whoosh.wav" volume={0.22} duration={18} />

      {/* Technical Grid Background */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(rgba(56, 189, 248, 0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(56, 189, 248, 0.03) 1px, transparent 1px)',
          backgroundSize: '42px 42px',
        }}
      />

      {/* Faint Center Watermark */}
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

      {/* Persistent Header */}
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
          EP 03 / PYTHON
        </div>
      </div>

      {/* Main Stage */}
      <div
        style={{
          position: 'absolute',
          top: 145,
          bottom: 570,
          left: 48,
          right: 48,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          zIndex: 15,
        }}
      >
        <Sequence from={s1} durationInFrames={Math.max(1, s2 - s1)}>
          <Scene1Interview
            candidateAt={Math.max(1, s1CandAt - s1)}
            counterAt={Math.max(1, s1CounterAt - s1)}
            whyAt={Math.max(1, s1WhyAt - s1)}
          />
        </Sequence>
        <Sequence from={s2} durationInFrames={Math.max(1, s3 - s2)}>
          <Scene2Docs
            row2At={Math.max(1, s2Row2At - s2)}
            bannerAt={Math.max(1, s2BannerAt - s2)}
          />
        </Sequence>
        <Sequence from={s3} durationInFrames={Math.max(1, s4 - s3)}>
          <Scene3LiveCode
            run1At={Math.max(1, s3Run1At - s3)}
            stepBAt={Math.max(1, s3StepBAt - s3)}
            run2At={Math.max(1, s3Run2At - s3)}
          />
        </Sequence>
        <Sequence from={s4} durationInFrames={Math.max(1, durationInFrames - s4)}>
          <Scene4Runtime
            buttonsAt={Math.max(1, s4ButtonsAt - s4)}
            ctaAt={Math.max(1, s4CtaAt - s4)}
          />
        </Sequence>
      </div>

      {/* Dynamic Bottom Karaoke Captions (safely lifted above Instagram UI) */}
      <div
        style={{
          position: 'absolute',
          top: 1385,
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
