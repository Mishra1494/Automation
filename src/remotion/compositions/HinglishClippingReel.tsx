import React from 'react';
import {
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import type { TimingsManifest } from '../../lib/types';
import { AudioTrack } from '../components/AudioTrack';
import {
  REEL_COLORS,
  ReelChrome,
  type PipelineStep,
} from '../components/ReelChrome';

export interface HinglishClippingReelProps {
  timings: TimingsManifest;
}

const SceneBadge: React.FC<{ label: string; color: string }> = ({
  label,
  color,
}) => (
  <div
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 10,
      padding: '10px 22px',
      borderRadius: 999,
      backgroundColor: `${color}22`,
      border: `1.5px solid ${color}`,
      boxShadow: `0 0 24px ${color}33`,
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
        fontSize: 22,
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
/* SCENE 1: HOOK (0:00 - 0:12)                                                */
/* -------------------------------------------------------------------------- */
const Scene1Hook: React.FC<{
  reposFrame: number;
  flowFrame: number;
  automateFrame: number;
}> = ({ reposFrame, flowFrame, automateFrame }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const phase: 'video' | 'repos' | 'flow' =
    frame >= flowFrame ? 'flow' : frame >= reposFrame ? 'repos' : 'video';

  const cardPop = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 170, mass: 0.8 },
  });

  const reposPop = spring({
    frame: Math.max(0, frame - reposFrame),
    fps,
    config: { damping: 16, stiffness: 160, mass: 0.8 },
  });

  const flowPop = spring({
    frame: Math.max(0, frame - flowFrame),
    fps,
    config: { damping: 15, stiffness: 165, mass: 0.75 },
  });

  const automatePop = spring({
    frame: Math.max(0, frame - automateFrame),
    fps,
    config: { damping: 13, stiffness: 190, mass: 0.7 },
  });

  const repos = [
    { name: 'yt-dlp/yt-dlp', role: 'Download raw video', color: REEL_COLORS.orange },
    { name: 'ClipsAI/clipsai', role: 'Clip & reframe 9:16', color: REEL_COLORS.blue },
    { name: 'gitroomhq/postiz-app', role: 'Schedule & publish', color: REEL_COLORS.purple },
  ];

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      {phase === 'video' && (
        <div
          style={{
            width: '100%',
            borderRadius: 28,
            padding: 28,
            background: 'linear-gradient(160deg, #131B2E 0%, #0B101D 100%)',
            border: '1.5px solid rgba(148, 163, 184, 0.25)',
            boxShadow: '0 24px 60px rgba(0,0,0,0.55)',
            transform: `scale(${interpolate(cardPop, [0, 1], [0.9, 1])})`,
          }}
        >
          {/* 16:9 Podcast Player */}
          <div
            style={{
              width: '100%',
              aspectRatio: '16 / 9',
              borderRadius: 20,
              background:
                'radial-gradient(circle at 50% 45%, rgba(255, 107, 53, 0.28) 0%, #070B14 75%)',
              border: '1.5px solid rgba(255,255,255,0.12)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              padding: 24,
              boxSizing: 'border-box',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span
                style={{
                  padding: '6px 14px',
                  borderRadius: 8,
                  backgroundColor: 'rgba(15, 23, 42, 0.85)',
                  fontFamily: 'monospace',
                  fontSize: 20,
                  color: '#E2E8F0',
                }}
              >
                podcast_full_episode.mp4
              </span>
              <span
                style={{
                  padding: '6px 14px',
                  borderRadius: 8,
                  backgroundColor: 'rgba(255, 107, 53, 0.2)',
                  border: `1px solid ${REEL_COLORS.orange}`,
                  fontFamily: 'monospace',
                  fontSize: 20,
                  fontWeight: 700,
                  color: REEL_COLORS.orange,
                }}
              >
                01:42:08
              </span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 22 }}>
              <div
                style={{
                  width: 84,
                  height: 84,
                  borderRadius: '50%',
                  backgroundColor: REEL_COLORS.lime,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 0 32px rgba(198, 249, 50, 0.5)',
                }}
              >
                <div
                  style={{
                    width: 0,
                    height: 0,
                    marginLeft: 8,
                    borderTop: '18px solid transparent',
                    borderBottom: '18px solid transparent',
                    borderLeft: '30px solid #050911',
                  }}
                />
              </div>
            </div>

            {/* Waveform bars */}
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6, height: 48 }}>
              {Array.from({ length: 34 }).map((_, i) => {
                const h = 14 + Math.abs(Math.sin(frame * 0.2 + i * 0.5)) * 32;
                return (
                  <div
                    key={i}
                    style={{
                      flex: 1,
                      height: h,
                      borderRadius: 99,
                      backgroundColor: i < 14 ? REEL_COLORS.orange : 'rgba(148,163,184,0.3)',
                    }}
                  />
                );
              })}
            </div>
          </div>
        </div>
      )}

      {phase === 'repos' && (
        <div
          style={{
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            gap: 22,
          }}
        >
          {repos.map((repo, idx) => {
            const stagger = spring({
              frame: Math.max(0, frame - reposFrame - idx * 8),
              fps,
              config: { damping: 16, stiffness: 175, mass: 0.75 },
            });
            return (
              <div
                key={repo.name}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '28px 32px',
                  borderRadius: 24,
                  background: 'linear-gradient(155deg, #131C30 0%, #0C1220 100%)',
                  border: `2px solid ${repo.color}`,
                  boxShadow: `0 16px 40px rgba(0,0,0,0.45), 0 0 24px ${repo.color}28`,
                  transform: `translateY(${interpolate(stagger, [0, 1], [34, 0])}px) scale(${interpolate(reposPop, [0, 1], [0.95, 1])})`,
                  opacity: interpolate(stagger, [0, 1], [0, 1]),
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
                  <div
                    style={{
                      width: 60,
                      height: 60,
                      borderRadius: 16,
                      backgroundColor: `${repo.color}22`,
                      border: `1.5px solid ${repo.color}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 26,
                      fontWeight: 900,
                      color: repo.color,
                    }}
                  >
                    0{idx + 1}
                  </div>
                  <div>
                    <div
                      style={{
                        fontFamily: 'monospace',
                        fontSize: 30,
                        fontWeight: 800,
                        color: '#FFFFFF',
                      }}
                    >
                      {repo.name}
                    </div>
                    <div style={{ fontSize: 22, color: '#94A3B8', marginTop: 4 }}>
                      {repo.role}
                    </div>
                  </div>
                </div>
                <span
                  style={{
                    padding: '8px 14px',
                    borderRadius: 10,
                    backgroundColor: 'rgba(255,255,255,0.06)',
                    fontSize: 18,
                    fontWeight: 700,
                    color: '#CBD5E1',
                  }}
                >
                  GitHub ★
                </span>
              </div>
            );
          })}
        </div>
      )}

      {phase === 'flow' && (
        <div
          style={{
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 44,
            transform: `scale(${interpolate(flowPop, [0, 1], [0.92, 1])})`,
          }}
        >
          {/* Horizontal connected icons */}
          <div
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              padding: '38px 28px',
              borderRadius: 28,
              background: 'rgba(15, 23, 42, 0.85)',
              border: '1.5px solid rgba(148, 163, 184, 0.25)',
            }}
          >
            {[
              { title: 'yt-dlp', sub: 'Download', color: REEL_COLORS.orange },
              { title: 'ClipsAI', sub: 'Clip 9:16', color: REEL_COLORS.blue },
              { title: 'Postiz', sub: 'Publish', color: REEL_COLORS.purple },
            ].map((item, i) => (
              <React.Fragment key={item.title}>
                <div
                  style={{
                    flex: 1,
                    padding: '24px 14px',
                    borderRadius: 22,
                    backgroundColor: `${item.color}1C`,
                    border: `2px solid ${item.color}`,
                    textAlign: 'center',
                    boxShadow: `0 0 28px ${item.color}33`,
                  }}
                >
                  <div
                    style={{
                      fontFamily: 'monospace',
                      fontSize: 28,
                      fontWeight: 900,
                      color: '#FFFFFF',
                    }}
                  >
                    {item.title}
                  </div>
                  <div
                    style={{
                      fontSize: 20,
                      fontWeight: 700,
                      color: item.color,
                      marginTop: 6,
                    }}
                  >
                    {item.sub}
                  </div>
                </div>
                {i < 2 && (
                  <span
                    style={{
                      fontSize: 34,
                      fontWeight: 900,
                      color: REEL_COLORS.lime,
                    }}
                  >
                    →
                  </span>
                )}
              </React.Fragment>
            ))}
          </div>

          {/* { } open source & AUTOMATE lime badges */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            <div
              style={{
                padding: '16px 28px',
                borderRadius: 16,
                backgroundColor: 'rgba(15, 23, 42, 0.9)',
                border: '1.5px solid rgba(148, 163, 184, 0.35)',
                fontFamily: 'monospace',
                fontSize: 28,
                fontWeight: 800,
                color: '#E2E8F0',
              }}
            >
              {'{ }'} open source
            </div>

            {frame >= automateFrame && (
              <div
                style={{
                  padding: '16px 34px',
                  borderRadius: 16,
                  backgroundColor: REEL_COLORS.lime,
                  color: '#050911',
                  fontSize: 30,
                  fontWeight: 900,
                  letterSpacing: '0.08em',
                  boxShadow: '0 0 36px rgba(198, 249, 50, 0.55)',
                  transform: `scale(${interpolate(automatePop, [0, 1], [0.75, 1])})`,
                }}
              >
                AUTOMATE ⚡
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 2: REPO 01 / 03 — YT-DLP                                             */
/* -------------------------------------------------------------------------- */
const Scene2YtDlp: React.FC<{ cmdFrame: number; doneFrame: number }> = ({
  cmdFrame,
  doneFrame,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const status: 'IDLE' | 'RUNNING' | 'DONE ✓' =
    frame >= doneFrame ? 'DONE ✓' : frame >= cmdFrame ? 'RUNNING' : 'IDLE';

  const commandText = '$ yt-dlp "https://youtube.com/watch?v=..."';
  const typedLen =
    frame < cmdFrame
      ? 0
      : Math.min(
          commandText.length,
          Math.floor((frame - cmdFrame) * 1.4)
        );

  const progressPct =
    frame < cmdFrame + 20
      ? 0
      : Math.min(
          100,
          Math.round(
            interpolate(
              frame,
              [cmdFrame + 20, doneFrame],
              [0, 100],
              { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
            )
          )
        );

  const rawPop = spring({
    frame: Math.max(0, frame - doneFrame),
    fps,
    config: { damping: 16, stiffness: 170, mass: 0.75 },
  });

  return (
    <div style={{ width: '100%' }}>
      <SceneBadge label="REPO 01 / 03" color={REEL_COLORS.orange} />

      {/* Header Card */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '24px 30px',
          borderRadius: 24,
          backgroundColor: 'rgba(15, 23, 42, 0.88)',
          border: `2px solid ${REEL_COLORS.orange}`,
          marginBottom: 24,
        }}
      >
        <div>
          <div style={{ fontFamily: 'monospace', fontSize: 38, fontWeight: 900, color: '#FFF' }}>
            yt-dlp
          </div>
          <div style={{ fontSize: 21, color: '#94A3B8' }}>Video &amp; Stream Downloader</div>
        </div>
        <div
          style={{
            padding: '10px 22px',
            borderRadius: 999,
            backgroundColor:
              status === 'DONE ✓'
                ? 'rgba(198, 249, 50, 0.2)'
                : status === 'RUNNING'
                  ? 'rgba(255, 107, 53, 0.22)'
                  : 'rgba(100, 116, 139, 0.25)',
            border: `1.5px solid ${
              status === 'DONE ✓'
                ? REEL_COLORS.lime
                : status === 'RUNNING'
                  ? REEL_COLORS.orange
                  : '#64748B'
            }`,
            fontFamily: 'monospace',
            fontSize: 22,
            fontWeight: 900,
            color:
              status === 'DONE ✓'
                ? REEL_COLORS.lime
                : status === 'RUNNING'
                  ? REEL_COLORS.orange
                  : '#CBD5E1',
          }}
        >
          {status}
        </div>
      </div>

      {/* macOS zsh Terminal */}
      <div
        style={{
          borderRadius: 24,
          overflow: 'hidden',
          backgroundColor: '#0B0F19',
          border: '1.5px solid rgba(148, 163, 184, 0.28)',
          boxShadow: '0 24px 60px rgba(0,0,0,0.55)',
          marginBottom: 24,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '14px 22px',
            backgroundColor: '#131A2A',
            borderBottom: '1px solid rgba(255,255,255,0.08)',
          }}
        >
          <div style={{ display: 'flex', gap: 10 }}>
            <span style={{ width: 14, height: 14, borderRadius: '50%', backgroundColor: '#EF4444' }} />
            <span style={{ width: 14, height: 14, borderRadius: '50%', backgroundColor: '#F59E0B' }} />
            <span style={{ width: 14, height: 14, borderRadius: '50%', backgroundColor: '#10B981' }} />
          </div>
          <span style={{ fontFamily: 'monospace', fontSize: 19, color: '#94A3B8' }}>
            ~/clips — zsh
          </span>
          <div style={{ width: 50 }} />
        </div>

        <div
          style={{
            padding: '26px 26px 30px 26px',
            fontFamily: 'monospace',
            fontSize: 23,
            lineHeight: 1.55,
            minHeight: 270,
          }}
        >
          <div style={{ color: '#F8FAFC', fontWeight: 700, wordBreak: 'break-all' }}>
            {commandText.slice(0, typedLen)}
            <span style={{ color: REEL_COLORS.orange }}>▌</span>
          </div>

          {frame >= cmdFrame + 22 && (
            <div style={{ color: '#94A3B8', marginTop: 14 }}>
              [youtube] Extracting URL...
            </div>
          )}

          {frame >= cmdFrame + 36 && (
            <div style={{ color: '#38BDF8', marginTop: 6 }}>
              [download] Destination: raw_footage.mp4
            </div>
          )}

          {frame >= cmdFrame + 20 && (
            <div style={{ marginTop: 24 }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  marginBottom: 8,
                  color: progressPct === 100 ? REEL_COLORS.lime : REEL_COLORS.orange,
                  fontWeight: 800,
                }}
              >
                <span>Downloading 1080p MP4...</span>
                <span>{progressPct}%</span>
              </div>
              <div
                style={{
                  width: '100%',
                  height: 16,
                  borderRadius: 999,
                  backgroundColor: 'rgba(255,255,255,0.1)',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    width: `${progressPct}%`,
                    height: '100%',
                    borderRadius: 999,
                    background:
                      progressPct === 100
                        ? REEL_COLORS.lime
                        : `linear-gradient(90deg, ${REEL_COLORS.orange}, #FB923C)`,
                  }}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Timeline Strip */}
      {frame >= doneFrame && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '20px 26px',
            borderRadius: 20,
            backgroundColor: 'rgba(198, 249, 50, 0.14)',
            border: `2px solid ${REEL_COLORS.lime}`,
            transform: `translateY(${interpolate(rawPop, [0, 1], [24, 0])}px)`,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <span style={{ fontSize: 28 }}>🎞️</span>
            <span
              style={{
                fontFamily: 'monospace',
                fontSize: 25,
                fontWeight: 800,
                color: '#FFFFFF',
              }}
            >
              raw_footage.mp4
            </span>
          </div>
          <span
            style={{
              padding: '6px 14px',
              borderRadius: 8,
              backgroundColor: REEL_COLORS.lime,
              color: '#050911',
              fontSize: 19,
              fontWeight: 900,
            }}
          >
            READY ✓
          </span>
        </div>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 3: REPO 02 / 03 — CLIPSAI                                            */
/* -------------------------------------------------------------------------- */
const Scene3ClipsAi: React.FC<{
  analyzeFrame: number;
  trimFrame: number;
  reframeFrame: number;
}> = ({ analyzeFrame, trimFrame, reframeFrame }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const isReframed = frame >= reframeFrame;
  const reframeSpring = spring({
    frame: Math.max(0, frame - reframeFrame),
    fps,
    config: { damping: 16, stiffness: 160, mass: 0.8 },
  });

  const clips = [
    { id: 'CLIP 1', text: '“AI workflows replace manual cuts...”', score: '96%' },
    { id: 'CLIP 2', text: '“3 open-source repos automate this...”', score: '94%' },
    { id: 'CLIP 3', text: '“Prompt Claude Code to wire it all...”', score: '91%' },
  ];

  return (
    <div style={{ width: '100%' }}>
      <SceneBadge label="REPO 02 / 03" color={REEL_COLORS.blue} />

      {/* Header Card */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '22px 28px',
          borderRadius: 24,
          backgroundColor: 'rgba(15, 23, 42, 0.88)',
          border: `2px solid ${REEL_COLORS.blue}`,
          marginBottom: 22,
        }}
      >
        <div>
          <div style={{ fontSize: 34, fontWeight: 900, color: '#FFFFFF' }}>
            ClipsAI
          </div>
          <div
            style={{
              fontFamily: 'monospace',
              fontSize: 19,
              fontWeight: 800,
              color: REEL_COLORS.blue,
              letterSpacing: '0.08em',
            }}
          >
            CLIP • TRIM • REFRAME
          </div>
        </div>
        <span
          style={{
            padding: '8px 18px',
            borderRadius: 999,
            backgroundColor: 'rgba(59, 130, 246, 0.2)',
            border: `1.5px solid ${REEL_COLORS.blue}`,
            fontFamily: 'monospace',
            fontSize: 20,
            fontWeight: 800,
            color: '#93C5FD',
          }}
        >
          RUNNING
        </span>
      </div>

      {/* Waveform Timeline */}
      <div
        style={{
          padding: '20px 24px',
          borderRadius: 22,
          backgroundColor: '#0D1322',
          border: '1.5px solid rgba(59, 130, 246, 0.4)',
          marginBottom: 22,
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontFamily: 'monospace',
            fontSize: 19,
            color: '#94A3B8',
            marginBottom: 14,
          }}
        >
          <span>clipsai · long_video.mp4</span>
          <span style={{ color: REEL_COLORS.blue }}>
            {frame >= trimFrame ? '3 SEGMENTS LOCKED' : 'ANALYZING...'}
          </span>
        </div>

        <div
          style={{
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            gap: 5,
            height: 64,
          }}
        >
          {Array.from({ length: 36 }).map((_, i) => {
            const inSelection =
              frame >= trimFrame &&
              ((i >= 3 && i <= 9) || (i >= 14 && i <= 20) || (i >= 25 && i <= 31));
            const h = 16 + Math.abs(Math.cos(i * 0.7 + frame * 0.12)) * 44;
            return (
              <div
                key={i}
                style={{
                  flex: 1,
                  height: h,
                  borderRadius: 99,
                  backgroundColor: inSelection
                    ? REEL_COLORS.blue
                    : 'rgba(148, 163, 184, 0.28)',
                  boxShadow: inSelection ? `0 0 10px ${REEL_COLORS.blue}` : 'none',
                }}
              />
            );
          })}
        </div>
      </div>

      {/* Transcript Lines OR 16:9 -> 9:16 Reframe View */}
      {!isReframed ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {clips.map((c, idx) => {
            const lit = frame >= analyzeFrame + idx * 35;
            return (
              <div
                key={c.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '18px 22px',
                  borderRadius: 18,
                  backgroundColor: lit
                    ? 'rgba(59, 130, 246, 0.16)'
                    : 'rgba(15, 23, 42, 0.65)',
                  border: lit
                    ? `1.5px solid ${REEL_COLORS.blue}`
                    : '1.5px solid rgba(148,163,184,0.16)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <span
                    style={{
                      padding: '6px 12px',
                      borderRadius: 8,
                      backgroundColor: lit ? REEL_COLORS.blue : '#1E293B',
                      color: '#FFF',
                      fontFamily: 'monospace',
                      fontSize: 18,
                      fontWeight: 900,
                    }}
                  >
                    {c.id}
                  </span>
                  <span style={{ fontSize: 22, color: lit ? '#FFF' : '#94A3B8' }}>
                    {c.text}
                  </span>
                </div>
                <span
                  style={{
                    fontFamily: 'monospace',
                    fontSize: 20,
                    fontWeight: 800,
                    color: REEL_COLORS.lime,
                  }}
                >
                  {c.score}
                </span>
              </div>
            );
          })}
        </div>
      ) : (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 24,
            padding: '24px 28px',
            borderRadius: 24,
            backgroundColor: 'rgba(15, 23, 42, 0.85)',
            border: `2px solid ${REEL_COLORS.blue}`,
            transform: `scale(${interpolate(reframeSpring, [0, 1], [0.92, 1])})`,
          }}
        >
          {/* 16:9 Source with blue 9:16 crop box */}
          <div style={{ flex: 1.2, textAlign: 'center' }}>
            <div
              style={{
                width: '100%',
                aspectRatio: '16 / 9',
                borderRadius: 14,
                backgroundColor: '#090D16',
                border: '1.5px solid rgba(148,163,184,0.35)',
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <div
                style={{
                  width: '32%',
                  height: '92%',
                  border: `3px solid ${REEL_COLORS.blue}`,
                  backgroundColor: 'rgba(59, 130, 246, 0.2)',
                  borderRadius: 8,
                  boxShadow: `0 0 24px ${REEL_COLORS.blue}66`,
                }}
              />
            </div>
            <div style={{ fontSize: 19, color: '#94A3B8', marginTop: 10, fontFamily: 'monospace' }}>
              16:9 Source
            </div>
          </div>

          <span style={{ fontSize: 36, fontWeight: 900, color: REEL_COLORS.lime }}>→</span>

          {/* 9:16 Mobile Frame */}
          <div style={{ flex: 0.7, textAlign: 'center' }}>
            <div
              style={{
                width: 150,
                height: 250,
                margin: '0 auto',
                borderRadius: 20,
                background: 'linear-gradient(160deg, #1E3A8A 0%, #0F172A 100%)',
                border: `3px solid ${REEL_COLORS.lime}`,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 0 28px rgba(198, 249, 50, 0.35)',
              }}
            >
              <span style={{ fontSize: 32, fontWeight: 900, color: '#FFF' }}>9:16</span>
              <span style={{ fontSize: 18, color: REEL_COLORS.lime, fontWeight: 700 }}>
                REFRAMED
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 4: REPO 03 / 03 — POSTIZ                                             */
/* -------------------------------------------------------------------------- */
const Scene4Postiz: React.FC<{
  manualFrame: number;
  scheduleFrame: number;
}> = ({ manualFrame, scheduleFrame }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const showCalendar = frame >= scheduleFrame;
  const calPop = spring({
    frame: Math.max(0, frame - scheduleFrame),
    fps,
    config: { damping: 16, stiffness: 165, mass: 0.75 },
  });

  const strikeProgress = interpolate(
    frame,
    [manualFrame + 10, manualFrame + 38],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const clickProgress = interpolate(
    frame,
    [scheduleFrame + 30, scheduleFrame + 55],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  return (
    <div style={{ width: '100%' }}>
      <SceneBadge label="REPO 03 / 03" color={REEL_COLORS.purple} />

      {/* Light-Themed Postiz Dashboard Card */}
      <div
        style={{
          width: '100%',
          borderRadius: 28,
          padding: 30,
          backgroundColor: '#F8FAFC',
          color: '#0F172A',
          border: `3px solid ${REEL_COLORS.purple}`,
          boxShadow: `0 24px 60px rgba(0,0,0,0.5), 0 0 36px ${REEL_COLORS.purple}44`,
          boxSizing: 'border-box',
        }}
      >
        {/* Top Row: Postiz + 5 READY CLIPS */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 22,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 12,
                backgroundColor: REEL_COLORS.purple,
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 900,
                fontSize: 22,
              }}
            >
              P
            </div>
            <span style={{ fontSize: 30, fontWeight: 900 }}>Postiz</span>
          </div>

          <span
            style={{
              padding: '8px 16px',
              borderRadius: 999,
              backgroundColor: '#EDE9FE',
              color: '#5B21B6',
              fontSize: 19,
              fontWeight: 900,
            }}
          >
            5 READY CLIPS
          </span>
        </div>

        {/* 01 - 05 Clip Chips */}
        <div style={{ display: 'flex', gap: 10, marginBottom: 24 }}>
          {['01', '02', '03', '04', '05'].map((num) => (
            <div
              key={num}
              style={{
                flex: 1,
                padding: '12px 0',
                borderRadius: 12,
                backgroundColor: '#FFFFFF',
                border: '1.5px solid #CBD5E1',
                textAlign: 'center',
                fontFamily: 'monospace',
                fontSize: 20,
                fontWeight: 800,
                color: '#334155',
              }}
            >
              Clip {num}
            </div>
          ))}
        </div>

        {!showCalendar ? (
          /* Manual IG / YT / TT upload bars with red strikethrough */
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {[
              'Manual Instagram Reels Upload',
              'Manual YouTube Shorts Upload',
              'Manual TikTok Upload',
            ].map((label) => (
              <div
                key={label}
                style={{
                  position: 'relative',
                  padding: '18px 22px',
                  borderRadius: 14,
                  backgroundColor: '#FFFFFF',
                  border: '1.5px solid #E2E8F0',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontSize: 22,
                  fontWeight: 700,
                  color: '#475569',
                }}
              >
                <span>{label}</span>
                <span style={{ color: '#EF4444', fontWeight: 900 }}>✕</span>

                {frame >= manualFrame && (
                  <div
                    style={{
                      position: 'absolute',
                      left: 16,
                      right: 16,
                      top: '50%',
                      height: 4,
                      backgroundColor: '#EF4444',
                      borderRadius: 99,
                      transform: `scaleX(${strikeProgress})`,
                      transformOrigin: 'left center',
                    }}
                  />
                )}
              </div>
            ))}
          </div>
        ) : (
          /* Weekly Calendar Grid MON 12 - SUN 18 + Schedule click */
          <div style={{ transform: `scale(${interpolate(calPop, [0, 1], [0.95, 1])})` }}>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(7, 1fr)',
                gap: 8,
                marginBottom: 22,
              }}
            >
              {['MON 12', 'TUE 13', 'WED 14', 'THU 15', 'FRI 16', 'SAT 17', 'SUN 18'].map(
                (day, idx) => (
                  <div
                    key={day}
                    style={{
                      padding: '12px 6px',
                      borderRadius: 12,
                      backgroundColor: '#FFFFFF',
                      border: '1.5px solid #E2E8F0',
                      textAlign: 'center',
                    }}
                  >
                    <div style={{ fontSize: 14, fontWeight: 800, color: '#64748B', marginBottom: 10 }}>
                      {day}
                    </div>
                    <div
                      style={{
                        padding: '8px 4px',
                        borderRadius: 8,
                        backgroundColor: idx < 5 ? '#EDE9FE' : '#F1F5F9',
                        color: idx < 5 ? '#6D28D9' : '#94A3B8',
                        fontSize: 14,
                        fontWeight: 800,
                      }}
                    >
                      {idx < 5 ? `Clip 0${idx + 1}` : '—'}
                    </div>
                  </div>
                )
              )}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', position: 'relative' }}>
              <div
                style={{
                  padding: '14px 32px',
                  borderRadius: 14,
                  backgroundColor: clickProgress > 0.8 ? '#10B981' : REEL_COLORS.purple,
                  color: '#FFFFFF',
                  fontSize: 24,
                  fontWeight: 900,
                  boxShadow: '0 8px 24px rgba(139, 92, 246, 0.35)',
                }}
              >
                {clickProgress > 0.8 ? 'Scheduled ✓' : 'Schedule All'}
              </div>

              {/* Animated Cursor */}
              <div
                style={{
                  position: 'absolute',
                  right: interpolate(clickProgress, [0, 1], [180, 36]),
                  bottom: interpolate(clickProgress, [0, 1], [-40, -6]),
                  fontSize: 34,
                }}
              >
                👆
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 5: BONUS AI — CLAUDE CODE ORCHESTRATOR                               */
/* -------------------------------------------------------------------------- */
const Scene5ClaudeCode: React.FC<{
  promptFrame: number;
  pipelineFrame: number;
}> = ({ promptFrame, pipelineFrame }) => {
  const frame = useCurrentFrame();

  const promptText =
    '> Build an automated video clipping and publishing pipeline using these three repositories.';
  const typedLen =
    frame < promptFrame
      ? 0
      : Math.min(promptText.length, Math.floor((frame - promptFrame) * 0.75));

  const boxes = [
    { name: 'yt-dlp', sub: 'Download video', color: REEL_COLORS.orange, offset: 18 },
    { name: 'ClipsAI', sub: 'Clip & reframe', color: REEL_COLORS.blue, offset: 75 },
    { name: 'Postiz', sub: 'Schedule posts', color: REEL_COLORS.purple, offset: 135 },
  ];

  return (
    <div style={{ width: '100%' }}>
      <SceneBadge label="BONUS AI" color={REEL_COLORS.orange} />

      {/* Terminal: claude — clipping-pipeline */}
      <div
        style={{
          borderRadius: 24,
          overflow: 'hidden',
          backgroundColor: '#0B0F19',
          border: `2px solid ${REEL_COLORS.orange}`,
          boxShadow: `0 20px 55px rgba(0,0,0,0.55), 0 0 30px ${REEL_COLORS.orange}25`,
          marginBottom: 28,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '14px 22px',
            backgroundColor: '#161C2E',
            borderBottom: '1px solid rgba(255,255,255,0.08)',
          }}
        >
          <span style={{ fontFamily: 'monospace', fontSize: 20, fontWeight: 800, color: REEL_COLORS.orange }}>
            claude — clipping-pipeline
          </span>
          <span style={{ fontSize: 18, color: '#94A3B8', fontFamily: 'monospace' }}>
            Claude Code
          </span>
        </div>

        <div
          style={{
            padding: 26,
            fontFamily: 'monospace',
            fontSize: 24,
            lineHeight: 1.5,
            minHeight: 180,
            color: '#F8FAFC',
          }}
        >
          {promptText.slice(0, typedLen)}
          <span style={{ color: REEL_COLORS.lime }}>▌</span>
        </div>
      </div>

      {/* 3 Connected Workflow Boxes turning green */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
        }}
      >
        {boxes.map((box, idx) => {
          const isDone = frame >= pipelineFrame + box.offset;
          return (
            <React.Fragment key={box.name}>
              <div
                style={{
                  flex: 1,
                  padding: '24px 16px',
                  borderRadius: 22,
                  backgroundColor: isDone
                    ? 'rgba(16, 185, 129, 0.16)'
                    : 'rgba(15, 23, 42, 0.85)',
                  border: `2px solid ${isDone ? '#10B981' : box.color}`,
                  textAlign: 'center',
                  boxShadow: isDone ? '0 0 28px rgba(16, 185, 129, 0.3)' : 'none',
                }}
              >
                <div style={{ fontFamily: 'monospace', fontSize: 26, fontWeight: 900, color: '#FFF' }}>
                  {box.name}
                </div>
                <div style={{ fontSize: 18, color: '#94A3B8', marginTop: 6 }}>{box.sub}</div>
                <div
                  style={{
                    marginTop: 14,
                    padding: '6px 12px',
                    borderRadius: 999,
                    display: 'inline-block',
                    backgroundColor: isDone ? '#10B981' : 'rgba(148,163,184,0.18)',
                    color: isDone ? '#050911' : '#CBD5E1',
                    fontSize: 17,
                    fontWeight: 900,
                  }}
                >
                  {isDone ? '✓ DONE' : 'QUEUED'}
                </div>
              </div>
              {idx < 2 && (
                <span style={{ fontSize: 30, fontWeight: 900, color: REEL_COLORS.lime }}>→</span>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 6: LEAD-MAGNET CTA                                                   */
/* -------------------------------------------------------------------------- */
const Scene6Cta: React.FC<{ saveFrame: number; followFrame: number }> = ({
  saveFrame,
  followFrame,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const commentText = 'CLIP';
  const typedChars = Math.min(4, Math.floor(frame / 6));
  const sent = frame >= 36;
  const dmSlide = spring({
    frame: Math.max(0, frame - 40),
    fps,
    config: { damping: 15, stiffness: 170, mass: 0.75 },
  });

  const following = frame >= followFrame + 28;

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 22 }}>
      {/* Top CTA Pill */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontSize: 30, fontWeight: 800, color: '#F8FAFC' }}>
          Teeno GitHub links?
        </span>
        <span
          style={{
            padding: '12px 24px',
            borderRadius: 999,
            backgroundColor: REEL_COLORS.lime,
            color: '#050911',
            fontSize: 24,
            fontWeight: 900,
            boxShadow: '0 0 30px rgba(198, 249, 50, 0.45)',
          }}
        >
          Comment CLIP
        </span>
      </div>

      {/* Animated Instagram Comment Box */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '16px 22px',
          borderRadius: 18,
          backgroundColor: '#111827',
          border: '1.5px solid rgba(148,163,184,0.3)',
        }}
      >
        <span style={{ fontSize: 26, fontWeight: 700, color: '#FFFFFF' }}>
          {commentText.slice(0, typedChars)}
          {!sent && <span style={{ color: REEL_COLORS.lime }}>|</span>}
        </span>
        <span
          style={{
            padding: '8px 20px',
            borderRadius: 12,
            backgroundColor: sent ? '#10B981' : REEL_COLORS.blue,
            color: '#FFFFFF',
            fontSize: 20,
            fontWeight: 800,
          }}
        >
          {sent ? 'Sent ✓' : 'Send'}
        </span>
      </div>

      {/* DM Notification + Stack Summary */}
      <div
        style={{
          padding: 24,
          borderRadius: 24,
          backgroundColor: 'rgba(15, 23, 42, 0.88)',
          border: `1.5px solid ${REEL_COLORS.purple}`,
        }}
      >
        {sent && (
          <div
            style={{
              padding: '12px 18px',
              borderRadius: 14,
              backgroundColor: 'rgba(16, 185, 129, 0.2)',
              border: '1.5px solid #10B981',
              color: '#6EE7B7',
              fontSize: 22,
              fontWeight: 800,
              marginBottom: 18,
              transform: `translateY(${interpolate(dmSlide, [0, 1], [-12, 0])}px)`,
            }}
          >
            ✓ 3 GitHub links DM mein · SENT
          </div>
        )}

        <div
          style={{
            fontSize: 19,
            fontWeight: 800,
            letterSpacing: '0.1em',
            color: '#94A3B8',
            marginBottom: 14,
          }}
        >
          YOUR CLIPPING STACK (3/3)
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          {[
            { name: 'yt-dlp', color: REEL_COLORS.orange },
            { name: 'ClipsAI', color: REEL_COLORS.blue },
            { name: 'Postiz', color: REEL_COLORS.purple },
          ].map((item) => (
            <div
              key={item.name}
              style={{
                flex: 1,
                padding: '14px 10px',
                borderRadius: 14,
                backgroundColor: `${item.color}1E`,
                border: `1.5px solid ${item.color}`,
                textAlign: 'center',
                fontFamily: 'monospace',
                fontSize: 22,
                fontWeight: 800,
                color: '#FFFFFF',
              }}
            >
              {item.name}
            </div>
          ))}
        </div>
      </div>

      {/* SAVE & SHARE Lime Buttons */}
      <div style={{ display: 'flex', gap: 18 }}>
        {['🔖 SAVE', '📤 SHARE'].map((label) => {
          const active = frame >= saveFrame;
          return (
            <div
              key={label}
              style={{
                flex: 1,
                padding: '16px 0',
                borderRadius: 16,
                backgroundColor: active ? REEL_COLORS.lime : 'rgba(198,249,50,0.16)',
                color: active ? '#050911' : REEL_COLORS.lime,
                border: `2px solid ${REEL_COLORS.lime}`,
                textAlign: 'center',
                fontSize: 24,
                fontWeight: 900,
                boxShadow: active ? '0 0 28px rgba(198,249,50,0.4)' : 'none',
              }}
            >
              {label}
            </div>
          );
        })}
      </div>

      {/* Creator Follow Card */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '18px 24px',
          borderRadius: 20,
          backgroundColor: 'rgba(15, 23, 42, 0.9)',
          border: '1.5px solid rgba(148, 163, 184, 0.28)',
        }}
      >
        <div>
          <div style={{ fontSize: 24, fontWeight: 800, color: '#FFFFFF' }}>@yourhandle</div>
          <div style={{ fontSize: 18, color: '#94A3B8' }}>Daily AI Automation &amp; GitHub</div>
        </div>
        <div
          style={{
            padding: '12px 26px',
            borderRadius: 14,
            backgroundColor: following ? '#1E293B' : REEL_COLORS.blue,
            border: following ? `1.5px solid ${REEL_COLORS.lime}` : 'none',
            color: following ? REEL_COLORS.lime : '#FFFFFF',
            fontSize: 22,
            fontWeight: 900,
          }}
        >
          {following ? 'Following ✓' : 'Follow'}
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* MAIN COMPOSITION                                                           */
/* -------------------------------------------------------------------------- */
export const HinglishClippingReel: React.FC<HinglishClippingReelProps> = ({
  timings,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const cues = timings.cues;
  const words = timings.words ?? [];

  const s1Start = cues.hook_video?.startFrame ?? 0;
  const s2Start = cues.ytdlp_intro?.startFrame ?? 375;
  const s3Start = cues.clips_intro?.startFrame ?? 692;
  const s4Start = cues.postiz_intro?.startFrame ?? 1086;
  const s5Start = cues.claude_intro?.startFrame ?? 1463;
  const s6Start = cues.cta_comment?.startFrame ?? 2144;

  const boundaries = [s1Start, s2Start, s3Start, s4Start, s5Start, s6Start, durationInFrames];
  let sceneIndex = 0;
  for (let i = 0; i < 6; i++) {
    if (frame >= boundaries[i]) sceneIndex = i;
  }

  const segStart = boundaries[sceneIndex];
  const segEnd = boundaries[sceneIndex + 1];
  const sceneProgress =
    segEnd > segStart ? (frame - segStart) / (segEnd - segStart) : 0;

  const stepByScene: PipelineStep[] = [
    'none',
    'download',
    'clip',
    'post',
    'all',
    'all',
  ];

  const colorByScene = [
    REEL_COLORS.lime,
    REEL_COLORS.orange,
    REEL_COLORS.blue,
    REEL_COLORS.purple,
    REEL_COLORS.orange,
    REEL_COLORS.lime,
  ];

  return (
    <>
      <AudioTrack audioFile={timings.audioFile} />

      <ReelChrome
        sceneIndex={sceneIndex}
        sceneProgress={sceneProgress}
        activeStep={stepByScene[sceneIndex]}
        accentColor={colorByScene[sceneIndex]}
        words={words}
      >
        <Sequence from={s1Start} durationInFrames={Math.max(1, s2Start - s1Start)}>
          <Scene1Hook
            reposFrame={(cues.hook_repos?.startFrame ?? 72) - s1Start}
            flowFrame={(cues.hook_flow?.startFrame ?? 162) - s1Start}
            automateFrame={(cues.hook_automate?.startFrame ?? 296) - s1Start}
          />
        </Sequence>

        <Sequence from={s2Start} durationInFrames={Math.max(1, s3Start - s2Start)}>
          <Scene2YtDlp
            cmdFrame={(cues.ytdlp_cmd?.startFrame ?? s2Start + 69) - s2Start}
            doneFrame={(cues.ytdlp_done?.startFrame ?? s2Start + 239) - s2Start}
          />
        </Sequence>

        <Sequence from={s3Start} durationInFrames={Math.max(1, s4Start - s3Start)}>
          <Scene3ClipsAi
            analyzeFrame={(cues.clips_analyze?.startFrame ?? s3Start + 78) - s3Start}
            trimFrame={(cues.clips_trim?.startFrame ?? s3Start + 257) - s3Start}
            reframeFrame={(cues.clips_reframe?.startFrame ?? s3Start + 302) - s3Start}
          />
        </Sequence>

        <Sequence from={s4Start} durationInFrames={Math.max(1, s5Start - s4Start)}>
          <Scene4Postiz
            manualFrame={(cues.postiz_manual?.startFrame ?? s4Start + 57) - s4Start}
            scheduleFrame={(cues.postiz_schedule?.startFrame ?? s4Start + 237) - s4Start}
          />
        </Sequence>

        <Sequence from={s5Start} durationInFrames={Math.max(1, s6Start - s5Start)}>
          <Scene5ClaudeCode
            promptFrame={(cues.claude_prompt?.startFrame ?? s5Start + 83) - s5Start}
            pipelineFrame={(cues.claude_pipeline?.startFrame ?? s5Start + 406) - s5Start}
          />
        </Sequence>

        <Sequence from={s6Start} durationInFrames={Math.max(1, durationInFrames - s6Start)}>
          <Scene6Cta
            saveFrame={(cues.cta_save?.startFrame ?? s6Start + 100) - s6Start}
            followFrame={(cues.cta_follow?.startFrame ?? s6Start + 209) - s6Start}
          />
        </Sequence>
      </ReelChrome>
    </>
  );
};
