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
import { CodeComparePanel } from '../components/CodeComparePanel';
import { ConceptCard } from '../components/ConceptCard';
import { NeonIconCard } from '../components/NeonIconCard';
import { SceneShell } from '../components/SceneShell';

export interface AiVideoAutomationReelProps {
  timings: TimingsManifest;
}

const HookScene: React.FC<{
  hookSubLocalFrame: number;
  globalProgress: number;
}> = ({ hookSubLocalFrame, globalProgress }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const punch = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 200, mass: 0.7 },
  });

  const subActive = frame >= hookSubLocalFrame;
  const subSpring = spring({
    frame: Math.max(0, frame - hookSubLocalFrame),
    fps,
    config: { damping: 15, stiffness: 180, mass: 0.7 },
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#050911',
        color: '#f8fafc',
        fontFamily:
          'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        overflow: 'hidden',
      }}
    >
      {/* High-contrast radial glow */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: subActive
            ? 'radial-gradient(circle at 50% 45%, rgba(34, 211, 238, 0.34) 0%, rgba(168, 85, 247, 0.2) 38%, #04070d 80%)'
            : 'radial-gradient(circle at 50% 45%, rgba(244, 63, 94, 0.32) 0%, rgba(217, 119, 6, 0.16) 38%, #04070d 80%)',
        }}
      />

      <div
        style={{
          position: 'relative',
          height: '100%',
          width: '100%',
          padding: '84px 56px 56px 56px',
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        {/* Pattern-interrupt badge */}
        <div>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 12,
              padding: '12px 24px',
              borderRadius: 999,
              backgroundColor: 'rgba(244, 63, 94, 0.18)',
              border: '1.5px solid rgba(251, 113, 133, 0.65)',
              marginBottom: 40,
            }}
          >
            <span style={{ fontSize: 24 }}>⚡</span>
            <span
              style={{
                fontSize: 22,
                fontWeight: 800,
                letterSpacing: '0.14em',
                color: '#fda4af',
              }}
            >
              STOP MANUAL EDITING
            </span>
          </div>

          <h1
            style={{
              margin: 0,
              fontSize: 92,
              lineHeight: 1.04,
              fontWeight: 900,
              letterSpacing: '-0.03em',
              color: '#ffffff',
              transform: `scale(${interpolate(punch, [0, 1], [0.92, 1])})`,
            }}
          >
            6 Hours of Editing?
          </h1>
        </div>

        {/* High-contrast hook card */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 28,
          }}
        >
          <div
            style={{
              padding: '40px 38px',
              borderRadius: 28,
              background: 'rgba(15, 23, 42, 0.84)',
              border: '2px solid rgba(251, 113, 133, 0.45)',
              boxShadow: '0 24px 60px rgba(0,0,0,0.55)',
            }}
          >
            <div
              style={{
                fontSize: 30,
                fontWeight: 700,
                color: '#fda4af',
                marginBottom: 10,
              }}
            >
              OLD WORKFLOW
            </div>
            <div
              style={{
                fontSize: 44,
                fontWeight: 800,
                color: '#cbd5e1',
                textDecoration: subActive ? 'line-through' : 'none',
                opacity: subActive ? 0.55 : 1,
              }}
            >
              Scrub timelines &amp; captions
            </div>
          </div>

          {subActive && (
            <div
              style={{
                padding: '42px 38px',
                borderRadius: 28,
                background:
                  'linear-gradient(135deg, rgba(8, 145, 178, 0.32) 0%, rgba(124, 58, 237, 0.3) 100%)',
                border: '2px solid rgba(34, 211, 238, 0.78)',
                boxShadow: '0 0 48px rgba(34, 211, 238, 0.28)',
                transform: `translateY(${interpolate(subSpring, [0, 1], [32, 0])}px) scale(${interpolate(subSpring, [0, 1], [0.94, 1])})`,
              }}
            >
              <div
                style={{
                  fontSize: 28,
                  fontWeight: 800,
                  letterSpacing: '0.08em',
                  color: '#67e8f9',
                  marginBottom: 10,
                }}
              >
                AI AUTOMATION
              </div>
              <div
                style={{
                  fontSize: 48,
                  fontWeight: 900,
                  color: '#ffffff',
                  lineHeight: 1.15,
                }}
              >
                1 Prompt → Full Reel
              </div>
            </div>
          )}
        </div>

        {/* Bottom Progress Bar */}
        <div
          style={{
            width: '100%',
            height: 7,
            borderRadius: 999,
            backgroundColor: 'rgba(148, 163, 184, 0.16)',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              width: `${Math.min(100, Math.max(0, globalProgress * 100))}%`,
              height: '100%',
              borderRadius: 999,
              background: 'linear-gradient(90deg, #fb7185 0%, #38bdf8 55%, #a855f7 100%)',
            }}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const AiVideoAutomationReel: React.FC<AiVideoAutomationReelProps> = ({
  timings,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();

  const cues = timings.cues;
  const hookStart = cues.hook?.startFrame ?? 0;
  const hookSubFrame = cues.hook_sub?.startFrame ?? 99;

  const c1Start = cues.c1_manual?.startFrame ?? 176;
  const c1AiFrame = cues.c1_ai?.startFrame ?? 264;

  const c2Start = cues.c2_voice?.startFrame ?? 367;
  const c2HighlightFrame = cues.c2_highlight?.startFrame ?? 462;

  const c3Start = cues.c3_render?.startFrame ?? 546;
  const c3ScaleFrame = cues.c3_scale?.startFrame ?? 680;

  const ctaStart = cues.cta_follow?.startFrame ?? 762;
  const ctaCommentFrame = cues.cta_comment?.startFrame ?? 836;

  const globalProgress = durationInFrames > 0 ? frame / durationInFrames : 0;

  const ctaCommentLocal = Math.max(12, ctaCommentFrame - ctaStart);
  const ctaCommentPop = spring({
    frame: Math.max(0, frame - ctaCommentFrame),
    fps,
    config: { damping: 14, stiffness: 170, mass: 0.75 },
  });

  return (
    <>
      <AudioTrack audioFile={timings.audioFile} />

      {/* 0–5.8s: SCROLL-STOPPING HOOK */}
      <Sequence from={hookStart} durationInFrames={Math.max(1, c1Start - hookStart)}>
        <HookScene
          hookSubLocalFrame={Math.max(12, hookSubFrame - hookStart)}
          globalProgress={globalProgress}
        />
      </Sequence>

      {/* CHAPTER 01 / 03: MANUAL VS AI PIPELINE */}
      <Sequence from={c1Start} durationInFrames={Math.max(1, c2Start - c1Start)}>
        <SceneShell
          badgeText="01 / 03 • WORKFLOW SHIFT"
          title="Manual vs. AI"
          glowTone="amber"
          leftTabLabel="Manual"
          rightTabLabel="AI Pipeline"
          activeTab={frame >= c1AiFrame ? 'right' : 'left'}
          insightText="Replace timeline edits with code generation"
          globalProgress={globalProgress}
          sceneStartFrame={0}
        >
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 34,
              width: '100%',
            }}
          >
            <ConceptCard
              heading="Manual Editing"
              body="Hours of cutting clips, keyframes, and syncing captions by hand."
              accent="amber"
              enterFrame={2}
            />
            <ConceptCard
              heading="AI Skill Pipeline"
              body="A custom skill turns one text prompt into deterministic React scenes."
              accent="cyan"
              enterFrame={Math.max(18, c1AiFrame - c1Start)}
            />
          </div>
        </SceneShell>
      </Sequence>

      {/* CHAPTER 02 / 03: VOICE + CODE SYNC */}
      <Sequence from={c2Start} durationInFrames={Math.max(1, c3Start - c2Start)}>
        <SceneShell
          badgeText="02 / 03 • FRAME SYNC"
          title="Voice + Code"
          glowTone="teal"
          leftTabLabel="ElevenLabs"
          rightTabLabel="Remotion"
          activeTab={frame >= c2HighlightFrame ? 'right' : 'left'}
          insightText="Word timestamps drive exact frame highlights"
          globalProgress={globalProgress}
          sceneStartFrame={0}
        >
          <CodeComparePanel
            left={{
              label: 'ElevenLabs',
              enterFrame: 2,
              highlightFrame: Math.max(20, c2HighlightFrame - c2Start),
              highlightLineIndices: [2, 3],
              lines: [
                '// Word alignment',
                'c2_highlight: {',
                '  startSec: 15.41,',
                '  startFrame: 462',
                '}',
              ],
            }}
            right={{
              label: 'Remotion',
              enterFrame: 16,
              highlightFrame: Math.max(20, c2HighlightFrame - c2Start),
              highlightLineIndices: [2, 3],
              lines: [
                '// React frame sync',
                '<CodePanel',
                '  highlightFrame={',
                '    cue.startFrame',
                '  } />',
              ],
            }}
          />
        </SceneShell>
      </Sequence>

      {/* CHAPTER 03 / 03: AUTO RENDER & SCALE */}
      <Sequence from={c3Start} durationInFrames={Math.max(1, ctaStart - c3Start)}>
        <SceneShell
          badgeText="03 / 03 • AUTO RENDER"
          title="Prompt to MP4"
          glowTone="cyan"
          leftTabLabel="FFmpeg"
          rightTabLabel="Daily Reels"
          activeTab={frame >= c3ScaleFrame ? 'right' : 'left'}
          insightText="1080×1920 H.264 export from one prompt"
          globalProgress={globalProgress}
          sceneStartFrame={0}
        >
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 64,
            }}
          >
            <NeonIconCard
              label="1080p MP4 Export"
              accent="cyan"
              enterFrame={2}
              emphasized={true}
              iconType="server"
            />
            <NeonIconCard
              label="Daily AI Reels"
              accent="pink"
              enterFrame={Math.max(20, c3ScaleFrame - c3Start)}
              emphasized={frame >= c3ScaleFrame}
              iconType="code"
            />
          </div>
        </SceneShell>
      </Sequence>

      {/* 25–33s: INSTAGRAM ENGAGEMENT CTA */}
      <Sequence from={ctaStart} durationInFrames={Math.max(1, durationInFrames - ctaStart)}>
        <SceneShell
          badgeText="SAVE & GET THE PDF"
          title="Get the Workflow"
          glowTone="purple"
          leftTabLabel="Follow"
          rightTabLabel="Comment"
          activeTab={frame >= ctaCommentFrame ? 'right' : 'left'}
          insightText="Instant setup guide in your DMs"
          globalProgress={globalProgress}
          sceneStartFrame={0}
        >
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 36,
              width: '100%',
            }}
          >
            <ConceptCard
              heading="Follow for more"
              body="Daily AI engineering, Remotion, and automation breakdowns."
              accent="purple"
              enterFrame={2}
            />

            {frame >= ctaStart + ctaCommentLocal && (
              <div
                style={{
                  width: '100%',
                  padding: '44px 38px',
                  borderRadius: 28,
                  background:
                    'linear-gradient(135deg, rgba(168, 85, 247, 0.28) 0%, rgba(236, 72, 153, 0.28) 100%)',
                  border: '2px solid rgba(244, 114, 182, 0.85)',
                  boxShadow: '0 0 54px rgba(236, 72, 153, 0.32)',
                  transform: `translateY(${interpolate(ctaCommentPop, [0, 1], [30, 0])}px) scale(${interpolate(ctaCommentPop, [0, 1], [0.94, 1])})`,
                  boxSizing: 'border-box',
                }}
              >
                <div
                  style={{
                    fontSize: 52,
                    fontWeight: 900,
                    color: '#ffffff',
                    marginBottom: 14,
                    letterSpacing: '-0.02em',
                  }}
                >
                  Comment &apos;WORKFLOW&apos; 👇
                </div>
                <div
                  style={{
                    fontSize: 30,
                    fontWeight: 500,
                    color: '#fbcfe8',
                    lineHeight: 1.35,
                  }}
                >
                  I&apos;ll send you the complete step-by-step PDF.
                </div>
              </div>
            )}
          </div>
        </SceneShell>
      </Sequence>
    </>
  );
};
