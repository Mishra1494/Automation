import React, { useMemo } from 'react';
import {
  AbsoluteFill,
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import type { TimingsManifest, WordTiming } from '../../lib/types';
import { AudioTrack } from '../components/AudioTrack';

export interface CursorVsWindsurfReelProps {
  timings: TimingsManifest;
}

const COLORS = {
  bg: '#090D16',
  cyan: '#06B6D4',
  emerald: '#10B981',
  lime: '#C6F932',
  red: '#EF4444',
};

interface WordGroup {
  words: WordTiming[];
  startFrame: number;
  endFrame: number;
}

function groupWords(words: WordTiming[], chunkSize = 4): WordGroup[] {
  const groups: WordGroup[] = [];
  for (let i = 0; i < words.length; i += chunkSize) {
    const slice = words.slice(i, i + chunkSize);
    if (slice.length === 0) continue;
    groups.push({
      words: slice,
      startFrame: slice[0].startFrame,
      endFrame: slice[slice.length - 1].endFrame,
    });
  }
  return groups;
}

const RoundPill: React.FC<{ label: string; color: string }> = ({ label, color }) => (
  <div
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 10,
      padding: '10px 22px',
      borderRadius: 999,
      backgroundColor: `${color}20`,
      border: `1.5px solid ${color}`,
      boxShadow: `0 0 24px ${color}33`,
      marginBottom: 22,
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
        fontSize: 21,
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
/* SCENE 1: SCROLL-STOP HOOK (0:00 - 0:09)                                    */
/* -------------------------------------------------------------------------- */
const Scene1Hook: React.FC<{ battleFrame: number }> = ({ battleFrame }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Fast 0.3s (9 frames) dramatic split-screen collision
  const collide = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 260, mass: 0.65 },
  });

  const vsPop = spring({
    frame: Math.max(0, frame - 4),
    fps,
    config: { damping: 12, stiffness: 240, mass: 0.6 },
  });

  const manualOpacity = interpolate(
    frame,
    [battleFrame, battleFrame + 24],
    [1, 0.2],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  return (
    <div
      style={{
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 24,
      }}
    >
      {/* Split-Screen Collision Cards */}
      <div
        style={{
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          gap: 22,
          position: 'relative',
        }}
      >
        {/* CURSOR (Electric Cyan) */}
        <div
          style={{
            padding: '32px 30px',
            borderRadius: 26,
            background: 'linear-gradient(145deg, rgba(6,182,212,0.22) 0%, rgba(9,13,22,0.95) 100%)',
            border: `2px solid ${COLORS.cyan}`,
            boxShadow: `0 0 42px ${COLORS.cyan}38`,
            transform: `translateX(${interpolate(collide, [0, 1], [-180, 0])}px)`,
            overflow: 'hidden',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ fontSize: 46, fontWeight: 900, color: '#FFFFFF', letterSpacing: '-0.02em' }}>
              CURSOR
            </div>
            <span
              style={{
                padding: '8px 16px',
                borderRadius: 12,
                backgroundColor: 'rgba(6,182,212,0.2)',
                border: `1.5px solid ${COLORS.cyan}`,
                fontFamily: 'monospace',
                fontSize: 20,
                fontWeight: 800,
                color: '#67E8F9',
              }}
            >
              Tab + Composer
            </span>
          </div>
          <div style={{ fontSize: 23, color: '#BAE6FD', marginTop: 10 }}>
            Predictive multi-line autocomplete &amp; cursor jump
          </div>
        </div>

        {/* Center VS Lightning Badge */}
        <div
          style={{
            alignSelf: 'center',
            marginTop: -12,
            marginBottom: -12,
            zIndex: 10,
            padding: '12px 28px',
            borderRadius: 999,
            backgroundColor: COLORS.lime,
            color: '#090D16',
            fontSize: 30,
            fontWeight: 900,
            letterSpacing: '0.08em',
            boxShadow: '0 0 36px rgba(198,249,50,0.65)',
            transform: `scale(${interpolate(vsPop, [0, 1], [0.5, 1])})`,
          }}
        >
          ⚡ VS
        </div>

        {/* WINDSURF (Emerald Teal) */}
        <div
          style={{
            padding: '32px 30px',
            borderRadius: 26,
            background: 'linear-gradient(145deg, rgba(16,185,129,0.22) 0%, rgba(9,13,22,0.95) 100%)',
            border: `2px solid ${COLORS.emerald}`,
            boxShadow: `0 0 42px ${COLORS.emerald}38`,
            transform: `translateX(${interpolate(collide, [0, 1], [180, 0])}px)`,
            overflow: 'hidden',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ fontSize: 46, fontWeight: 900, color: '#FFFFFF', letterSpacing: '-0.02em' }}>
              WINDSURF
            </div>
            <span
              style={{
                padding: '8px 16px',
                borderRadius: 12,
                backgroundColor: 'rgba(16,185,129,0.2)',
                border: `1.5px solid ${COLORS.emerald}`,
                fontFamily: 'monospace',
                fontSize: 20,
                fontWeight: 800,
                color: '#6EE7B7',
              }}
            >
              Cascade Agent
            </span>
          </div>
          <div style={{ fontSize: 23, color: '#A7F3D0', marginTop: 10 }}>
            Autonomous full-repo context &amp; refactoring
          </div>
        </div>
      </div>

      {/* Crossed-out Manual Coding Tag */}
      <div
        style={{
          marginTop: 14,
          padding: '14px 28px',
          borderRadius: 14,
          backgroundColor: 'rgba(239, 68, 68, 0.14)',
          border: '1.5px solid rgba(239, 68, 68, 0.65)',
          color: '#FCA5A5',
          fontSize: 24,
          fontWeight: 800,
          textDecoration: 'line-through',
          opacity: manualOpacity,
        }}
      >
        ✕ Manual Coding in VS Code
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 2: ROUND 1 — AUTOCOMPLETE & SPEED                                    */
/* -------------------------------------------------------------------------- */
const Scene2Speed: React.FC<{ cursorFrame: number; windsurfFrame: number }> = ({
  cursorFrame,
  windsurfFrame,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const tabTriggeredAt = cursorFrame + 18;
  const tabPressed = frame >= tabTriggeredAt;
  // 0.2s (6 frames) autocomplete burst
  const linesRevealed = !tabPressed
    ? 0
    : Math.min(
        6,
        Math.floor(
          interpolate(frame, [tabTriggeredAt, tabTriggeredAt + 6], [0, 6], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          })
        )
      );

  const cursorJumped = frame >= tabTriggeredAt + 24;
  const winnerPop = spring({
    frame: Math.max(0, frame - windsurfFrame),
    fps,
    config: { damping: 14, stiffness: 190, mass: 0.7 },
  });

  const completedLines = [
    '  const [user, setUser] = useState(null);',
    '  useEffect(() => {',
    '    api.getUser(id).then(setUser);',
    '  }, [id]);',
    '  if (!user) return <Spinner />;',
    '  return <ProfileCard user={user} />;',
  ];

  return (
    <div style={{ width: '100%' }}>
      <RoundPill label="ROUND 01 / 03 · SPEED" color={COLORS.cyan} />

      {/* Simulated Dark IDE Code Block */}
      <div
        style={{
          width: '100%',
          borderRadius: 24,
          overflow: 'hidden',
          backgroundColor: '#0B111E',
          border: `2px solid ${COLORS.cyan}`,
          boxShadow: `0 22px 54px rgba(0,0,0,0.55), 0 0 32px ${COLORS.cyan}2B`,
          marginBottom: 24,
        }}
      >
        {/* IDE Header Bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '14px 22px',
            backgroundColor: '#121A2B',
            borderBottom: '1px solid rgba(255,255,255,0.08)',
          }}
        >
          <span style={{ fontFamily: 'monospace', fontSize: 19, color: '#94A3B8' }}>
            UserProfile.tsx — Cursor Tab
          </span>

          {/* Keycap TAB */}
          <div
            style={{
              padding: '6px 16px',
              borderRadius: 10,
              backgroundColor: tabPressed ? COLORS.cyan : '#1E293B',
              color: tabPressed ? '#090D16' : '#CBD5E1',
              fontFamily: 'monospace',
              fontSize: 19,
              fontWeight: 900,
              border: `1.5px solid ${COLORS.cyan}`,
            }}
          >
            {tabPressed ? 'TAB ✓ 0.2s' : 'PRESS TAB ⇥'}
          </div>
        </div>

        {/* Code Lines (compact monospace, strict overflow safe) */}
        <div
          style={{
            padding: '22px 22px 24px 22px',
            fontFamily: '"JetBrains Mono", ui-monospace, monospace',
            fontSize: 21,
            lineHeight: 1.55,
            minHeight: 330,
          }}
        >
          <div style={{ color: '#67E8F9', fontWeight: 700 }}>
            export function UserProfile(&#123; id &#125;) &#123;
          </div>

          {completedLines.map((line, i) => {
            const visible = i < linesRevealed;
            return (
              <div
                key={i}
                style={{
                  color: visible ? '#F8FAFC' : 'rgba(148, 163, 184, 0.32)',
                  backgroundColor: visible
                    ? 'rgba(6, 182, 212, 0.1)'
                    : 'transparent',
                  padding: '2px 8px',
                  borderRadius: 6,
                  whiteSpace: 'pre',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {line}
              </div>
            );
          })}

          <div style={{ color: '#67E8F9', fontWeight: 700 }}>&#125;</div>

          <div
            style={{
              marginTop: 14,
              padding: '6px 10px',
              borderRadius: 8,
              backgroundColor: cursorJumped
                ? 'rgba(198, 249, 50, 0.16)'
                : 'transparent',
              border: cursorJumped
                ? `1px solid ${COLORS.lime}`
                : '1px solid transparent',
              color: cursorJumped ? COLORS.lime : '#64748B',
              whiteSpace: 'pre',
            }}
          >
            {cursorJumped
              ? '⇥ Jumped to renderBadge(user) |'
              : 'function renderBadge(user) { ... }'}
          </div>
        </div>
      </div>

      {/* Winner Stamp */}
      {frame >= windsurfFrame && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '20px 28px',
            borderRadius: 20,
            backgroundColor: 'rgba(198, 249, 50, 0.16)',
            border: `2px solid ${COLORS.lime}`,
            boxShadow: '0 0 36px rgba(198, 249, 50, 0.35)',
            transform: `scale(${interpolate(winnerPop, [0, 1], [0.85, 1])})`,
          }}
        >
          <span style={{ fontSize: 28, fontWeight: 900, color: COLORS.lime }}>
            WINNER: CURSOR ⚡
          </span>
          <span style={{ fontSize: 20, fontWeight: 700, color: '#E2E8F0' }}>
            Tab Prediction King
          </span>
        </div>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 3: ROUND 2 — DEEP CODEBASE AGENT                                     */
/* -------------------------------------------------------------------------- */
const Scene3Agent: React.FC<{ windsurfFrame: number }> = ({ windsurfFrame }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const files = [
    { path: 'src/api/routes.ts', delay: 8 },
    { path: 'src/db/schema.ts', delay: 24 },
    { path: 'src/ui/Dashboard.tsx', delay: 40 },
    { path: 'src/api/auth.ts', delay: 56 },
    { path: 'src/ui/Modal.tsx', delay: 72 },
  ];

  const refactoredDone = frame >= windsurfFrame + 95;
  const winnerPop = spring({
    frame: Math.max(0, frame - (windsurfFrame + 105)),
    fps,
    config: { damping: 14, stiffness: 185, mass: 0.7 },
  });

  return (
    <div style={{ width: '100%' }}>
      <RoundPill label="ROUND 02 / 03 · AI AGENT" color={COLORS.emerald} />

      {/* Auto-Indexed File Tree Card */}
      <div
        style={{
          padding: '24px 26px',
          borderRadius: 24,
          backgroundColor: '#0B131E',
          border: `1.5px solid ${COLORS.emerald}88`,
          marginBottom: 20,
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 16,
          }}
        >
          <span style={{ fontFamily: 'monospace', fontSize: 21, fontWeight: 800, color: '#6EE7B7' }}>
            AUTO-INDEXING REPO TREE
          </span>
          <span style={{ fontSize: 18, color: '#94A3B8', fontFamily: 'monospace' }}>
            No @tagging needed
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {files.map((f) => {
            const lit = frame >= windsurfFrame + f.delay;
            return (
              <div
                key={f.path}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '12px 16px',
                  borderRadius: 12,
                  backgroundColor: lit
                    ? 'rgba(16, 185, 129, 0.16)'
                    : 'rgba(15, 23, 42, 0.7)',
                  border: `1.5px solid ${lit ? COLORS.emerald : 'rgba(148,163,184,0.16)'}`,
                }}
              >
                <span
                  style={{
                    fontFamily: 'monospace',
                    fontSize: 21,
                    fontWeight: 700,
                    color: lit ? '#FFFFFF' : '#64748B',
                  }}
                >
                  📄 {f.path}
                </span>
                <span
                  style={{
                    fontFamily: 'monospace',
                    fontSize: 18,
                    fontWeight: 800,
                    color: lit ? COLORS.emerald : '#475569',
                  }}
                >
                  {lit ? 'SYNCED ✓' : 'SCANNING'}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Cascade Agent Terminal Box */}
      <div
        style={{
          padding: '20px 24px',
          borderRadius: 20,
          backgroundColor: '#0A101B',
          border: `2px solid ${COLORS.emerald}`,
          marginBottom: 20,
          fontFamily: 'monospace',
          fontSize: 21,
          color: refactoredDone ? '#6EE7B7' : '#CBD5E1',
          fontWeight: 800,
        }}
      >
        {refactoredDone
          ? '✓ 5 files refactored automatically'
          : '⟳ Cascade Agent analyzing multi-file graph...'}
      </div>

      {/* Winner Stamp */}
      {frame >= windsurfFrame + 105 && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '20px 28px',
            borderRadius: 20,
            backgroundColor: 'rgba(16, 185, 129, 0.2)',
            border: `2px solid ${COLORS.emerald}`,
            boxShadow: '0 0 36px rgba(16, 185, 129, 0.35)',
            transform: `scale(${interpolate(winnerPop, [0, 1], [0.85, 1])})`,
          }}
        >
          <span style={{ fontSize: 28, fontWeight: 900, color: '#6EE7B7' }}>
            WINNER: WINDSURF 🧠
          </span>
          <span style={{ fontSize: 20, fontWeight: 700, color: '#E2E8F0' }}>
            Deep Repo Context
          </span>
        </div>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 4: ROUND 3 — PRICING & FINAL VERDICT                                 */
/* -------------------------------------------------------------------------- */
const Scene4Verdict: React.FC<{ verdictFrame: number }> = ({ verdictFrame }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const showVerdict = frame >= verdictFrame;
  const verdictPop = spring({
    frame: Math.max(0, frame - verdictFrame),
    fps,
    config: { damping: 16, stiffness: 170, mass: 0.75 },
  });

  return (
    <div style={{ width: '100%' }}>
      <RoundPill label="ROUND 03 / 03 · VERDICT" color={COLORS.lime} />

      {/* 2-Column Summary Matrix */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 20,
          width: '100%',
        }}
      >
        {/* CURSOR CARD */}
        <div
          style={{
            padding: '30px 22px',
            borderRadius: 24,
            background: 'linear-gradient(165deg, rgba(6,182,212,0.18) 0%, #0B111E 100%)',
            border: `2px solid ${COLORS.cyan}`,
            boxShadow: `0 0 32px ${COLORS.cyan}26`,
            display: 'flex',
            flexDirection: 'column',
            gap: 18,
            overflow: 'hidden',
          }}
        >
          <div style={{ fontSize: 32, fontWeight: 900, color: '#FFFFFF' }}>CURSOR</div>
          <div style={{ fontSize: 44, fontWeight: 900, color: COLORS.cyan }}>
            $20<span style={{ fontSize: 22, color: '#94A3B8' }}>/mo</span>
          </div>
          <div
            style={{
              padding: '8px 14px',
              borderRadius: 10,
              backgroundColor: 'rgba(6,182,212,0.18)',
              color: '#67E8F9',
              fontSize: 20,
              fontWeight: 800,
              alignSelf: 'flex-start',
            }}
          >
            ⚡ Best Speed
          </div>
          <div
            style={{
              fontSize: 22,
              lineHeight: 1.4,
              color: showVerdict ? '#FFFFFF' : '#94A3B8',
              fontWeight: showVerdict ? 700 : 500,
            }}
          >
            Best for fast daily coding &amp; rapid edits
          </div>
        </div>

        {/* WINDSURF CARD */}
        <div
          style={{
            padding: '30px 22px',
            borderRadius: 24,
            background: 'linear-gradient(165deg, rgba(16,185,129,0.18) 0%, #0B111E 100%)',
            border: `2px solid ${COLORS.emerald}`,
            boxShadow: `0 0 32px ${COLORS.emerald}26`,
            display: 'flex',
            flexDirection: 'column',
            gap: 18,
            overflow: 'hidden',
          }}
        >
          <div style={{ fontSize: 32, fontWeight: 900, color: '#FFFFFF' }}>WINDSURF</div>
          <div style={{ fontSize: 44, fontWeight: 900, color: COLORS.emerald }}>
            $15<span style={{ fontSize: 22, color: '#94A3B8' }}>/mo</span>
          </div>
          <div
            style={{
              padding: '8px 14px',
              borderRadius: 10,
              backgroundColor: 'rgba(16,185,129,0.18)',
              color: '#6EE7B7',
              fontSize: 20,
              fontWeight: 800,
              alignSelf: 'flex-start',
            }}
          >
            🧠 Best Context
          </div>
          <div
            style={{
              fontSize: 22,
              lineHeight: 1.4,
              color: showVerdict ? '#FFFFFF' : '#94A3B8',
              fontWeight: showVerdict ? 700 : 500,
            }}
          >
            Best for large full-stack projects
          </div>
        </div>
      </div>

      {/* Verdict Summary Strip */}
      {showVerdict && (
        <div
          style={{
            marginTop: 24,
            padding: '20px 26px',
            borderRadius: 20,
            backgroundColor: 'rgba(198, 249, 50, 0.14)',
            border: `2px solid ${COLORS.lime}`,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            transform: `translateY(${interpolate(verdictPop, [0, 1], [20, 0])}px)`,
          }}
        >
          <span style={{ fontSize: 23, fontWeight: 900, color: COLORS.lime }}>
            SPEED → CURSOR
          </span>
          <span style={{ fontSize: 22, color: '#94A3B8', fontWeight: 800 }}>|</span>
          <span style={{ fontSize: 23, fontWeight: 900, color: '#6EE7B7' }}>
            SCALE → WINDSURF
          </span>
        </div>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 5: LEAD-MAGNET PDF & FOLLOW CTA                                      */
/* -------------------------------------------------------------------------- */
const Scene5Cta: React.FC<{ commentFrame: number }> = ({ commentFrame }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pdfPop = spring({
    frame,
    fps,
    config: { damping: 15, stiffness: 170, mass: 0.75 },
  });

  const localComment = Math.max(0, frame - commentFrame);
  const typedLen =
    frame < commentFrame ? 0 : Math.min(3, Math.floor(localComment / 8));
  const sent = frame >= commentFrame + 42;
  const following = frame >= commentFrame + 95;

  return (
    <div
      style={{
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        gap: 24,
      }}
    >
      {/* 3D-Style Glowing PDF Card */}
      <div
        style={{
          position: 'relative',
          padding: '32px 28px',
          borderRadius: 26,
          background:
            'linear-gradient(145deg, rgba(6,182,212,0.22) 0%, rgba(16,185,129,0.2) 100%)',
          border: `2px solid ${COLORS.lime}`,
          boxShadow:
            '14px 14px 0px rgba(6, 182, 212, 0.28), 0 24px 60px rgba(0,0,0,0.55)',
          transform: `scale(${interpolate(pdfPop, [0, 1], [0.9, 1])})`,
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            display: 'inline-block',
            padding: '6px 14px',
            borderRadius: 8,
            backgroundColor: COLORS.lime,
            color: '#090D16',
            fontSize: 18,
            fontWeight: 900,
            marginBottom: 14,
          }}
        >
          FREE PDF GUIDE
        </div>
        <div
          style={{
            fontSize: 30,
            fontWeight: 900,
            lineHeight: 1.25,
            color: '#FFFFFF',
            wordBreak: 'break-word',
          }}
        >
          CURSOR vs WINDSURF: COMPLETE PRO GUIDE &amp; PROMPTS.pdf
        </div>
      </div>

      {/* Animated Comment Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '18px 22px',
          borderRadius: 18,
          backgroundColor: '#111827',
          border: '1.5px solid rgba(148,163,184,0.32)',
        }}
      >
        <span style={{ fontSize: 26, fontWeight: 800, color: '#FFFFFF' }}>
          {'PDF'.slice(0, typedLen) || 'Type comment...'}
          {!sent && frame >= commentFrame && (
            <span style={{ color: COLORS.lime }}>|</span>
          )}
        </span>
        <span
          style={{
            padding: '10px 22px',
            borderRadius: 12,
            backgroundColor: sent ? COLORS.emerald : COLORS.cyan,
            color: '#090D16',
            fontSize: 21,
            fontWeight: 900,
          }}
        >
          {sent ? 'Sent ✓' : 'Send'}
        </span>
      </div>

      {/* DM Sent Notification Pill */}
      {sent && (
        <div
          style={{
            padding: '14px 22px',
            borderRadius: 16,
            backgroundColor: 'rgba(16, 185, 129, 0.2)',
            border: `1.5px solid ${COLORS.emerald}`,
            color: '#6EE7B7',
            fontSize: 23,
            fontWeight: 800,
            textAlign: 'center',
          }}
        >
          ✓ Guide Sent to your DMs!
        </div>
      )}

      {/* Animated Follow + Pill Button (Zero brand/handle!) */}
      <div
        style={{
          alignSelf: 'center',
          padding: '16px 40px',
          borderRadius: 999,
          backgroundColor: following ? '#1E293B' : COLORS.lime,
          border: following ? `2px solid ${COLORS.lime}` : 'none',
          color: following ? COLORS.lime : '#090D16',
          fontSize: 26,
          fontWeight: 900,
          boxShadow: following ? 'none' : '0 0 32px rgba(198,249,50,0.45)',
        }}
      >
        {following ? 'Following ✓' : 'Follow +'}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* MAIN COMPOSITION (ZERO LOGOS / WATERMARKS, STRICT SAFE ZONES)              */
/* -------------------------------------------------------------------------- */
export const CursorVsWindsurfReel: React.FC<CursorVsWindsurfReelProps> = ({
  timings,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const cues = timings.cues;
  const words = timings.words ?? [];

  const s1Start = cues.hook_split?.startFrame ?? 0;
  const s2Start = cues.r1_title?.startFrame ?? 272;
  const s3Start = cues.r2_title?.startFrame ?? 717;
  const s4Start = cues.r3_price?.startFrame ?? 1114;
  const s5Start = cues.cta_pdf?.startFrame ?? 1542;

  const boundaries = [s1Start, s2Start, s3Start, s4Start, s5Start, durationInFrames];
  let sceneIndex = 0;
  for (let i = 0; i < 5; i++) {
    if (frame >= boundaries[i]) sceneIndex = i;
  }

  const segStart = boundaries[sceneIndex];
  const segEnd = boundaries[sceneIndex + 1];
  const sceneProgress =
    segEnd > segStart ? (frame - segStart) / (segEnd - segStart) : 0;

  const accentByScene = [
    COLORS.cyan,
    COLORS.cyan,
    COLORS.emerald,
    COLORS.lime,
    COLORS.emerald,
  ];
  const activeAccent = accentByScene[sceneIndex];

  const wordGroups = useMemo(() => groupWords(words, 4), [words]);
  const activeGroup = useMemo(() => {
    const exact = wordGroups.find(
      (g) => frame >= g.startFrame && frame <= g.endFrame + 4
    );
    if (exact) return exact;
    for (let i = wordGroups.length - 1; i >= 0; i--) {
      if (frame >= wordGroups[i].startFrame && frame - wordGroups[i].endFrame <= 20) {
        return wordGroups[i];
      }
    }
    return null;
  }, [wordGroups, frame]);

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

      {/* Subtle 40px Grid Lines */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(rgba(255, 255, 255, 0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 0.035) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />

      {/* Ambient Accent Radial Glow */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(circle at 46% 52%, ${activeAccent}22 0%, transparent 72%)`,
        }}
      />

      {/* Top Segmented 5-Scene Progress Bar (top: 48px, right safe: 90px) */}
      <div
        style={{
          position: 'absolute',
          top: 48,
          left: 48,
          right: 90,
          display: 'grid',
          gridTemplateColumns: 'repeat(5, 1fr)',
          gap: 10,
          zIndex: 30,
        }}
      >
        {Array.from({ length: 5 }).map((_, idx) => {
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

      {/* Karaoke Captions (top: 16%, right safe: 90px) */}
      <div
        style={{
          position: 'absolute',
          top: '16%',
          left: 48,
          right: 90,
          zIndex: 25,
          display: 'flex',
          justifyContent: 'center',
          pointerEvents: 'none',
        }}
      >
        {activeGroup && (
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              alignItems: 'center',
              gap: '10px 12px',
              padding: '14px 22px',
              borderRadius: 22,
              backgroundColor: 'rgba(9, 13, 22, 0.78)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              boxShadow: '0 14px 36px rgba(0,0,0,0.45)',
            }}
          >
            {activeGroup.words.map((w, idx) => {
              const nextWord = activeGroup.words[idx + 1];
              const isSpoken =
                frame >= w.startFrame &&
                (nextWord ? frame < nextWord.startFrame : frame <= w.endFrame + 4);
              const hasPassed = !isSpoken && frame > w.endFrame;
              return (
                <span
                  key={`${w.word}-${w.startFrame}-${idx}`}
                  style={{
                    display: 'inline-block',
                    padding: isSpoken ? '6px 16px' : '6px 6px',
                    borderRadius: 14,
                    backgroundColor: isSpoken ? COLORS.lime : 'transparent',
                    color: isSpoken
                      ? '#090D16'
                      : hasPassed
                        ? '#FFFFFF'
                        : '#CBD5E1',
                    fontSize: 42,
                    fontWeight: 900,
                    lineHeight: 1.15,
                    letterSpacing: '-0.02em',
                    boxShadow: isSpoken
                      ? '0 0 24px rgba(198, 249, 50, 0.45)'
                      : 'none',
                  }}
                >
                  {w.word}
                </span>
              );
            })}
          </div>
        )}
      </div>

      {/* Main Content Safe Stage (left: 48px, right: 90px, bottom: 260px >= 170px) */}
      <div
        style={{
          position: 'absolute',
          top: 470,
          bottom: 260,
          left: 48,
          right: 90,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 15,
        }}
      >
        <Sequence from={s1Start} durationInFrames={Math.max(1, s2Start - s1Start)}>
          <Scene1Hook battleFrame={(cues.hook_battle?.startFrame ?? 103) - s1Start} />
        </Sequence>

        <Sequence from={s2Start} durationInFrames={Math.max(1, s3Start - s2Start)}>
          <Scene2Speed
            cursorFrame={(cues.r1_cursor?.startFrame ?? s2Start + 84) - s2Start}
            windsurfFrame={(cues.r1_windsurf?.startFrame ?? s2Start + 299) - s2Start}
          />
        </Sequence>

        <Sequence from={s3Start} durationInFrames={Math.max(1, s4Start - s3Start)}>
          <Scene3Agent
            windsurfFrame={(cues.r2_windsurf?.startFrame ?? s3Start + 102) - s3Start}
          />
        </Sequence>

        <Sequence from={s4Start} durationInFrames={Math.max(1, s5Start - s4Start)}>
          <Scene4Verdict
            verdictFrame={(cues.r3_verdict?.startFrame ?? s4Start + 240) - s4Start}
          />
        </Sequence>

        <Sequence from={s5Start} durationInFrames={Math.max(1, durationInFrames - s5Start)}>
          <Scene5Cta
            commentFrame={(cues.cta_comment?.startFrame ?? s5Start + 105) - s5Start}
          />
        </Sequence>
      </div>

      {/* Bottom Comparison Indicator (safely >= 170px above bottom edge, 90px right clear) */}
      <div
        style={{
          position: 'absolute',
          bottom: 175,
          left: 48,
          right: 90,
          display: 'flex',
          justifyContent: 'center',
          zIndex: 25,
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 18,
            padding: '12px 26px',
            borderRadius: 999,
            backgroundColor: 'rgba(15, 23, 42, 0.88)',
            border: '1.5px solid rgba(148, 163, 184, 0.25)',
          }}
        >
          <span
            style={{
              fontSize: 21,
              fontWeight: 900,
              color: sceneIndex === 2 ? '#64748B' : COLORS.cyan,
            }}
          >
            ● CURSOR
          </span>
          <span style={{ fontSize: 19, color: '#475569', fontWeight: 800 }}>vs</span>
          <span
            style={{
              fontSize: 21,
              fontWeight: 900,
              color: sceneIndex === 1 ? '#64748B' : COLORS.emerald,
            }}
          >
            ● WINDSURF
          </span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
