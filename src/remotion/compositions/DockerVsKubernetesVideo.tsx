import React from 'react';
import { Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import type { TimingsManifest } from '../../lib/types';
import { AudioTrack } from '../components/AudioTrack';
import { CodeComparePanel } from '../components/CodeComparePanel';
import { NeonIconCard } from '../components/NeonIconCard';
import { SceneShell } from '../components/SceneShell';

export interface DockerVsKubernetesProps {
  timings: TimingsManifest;
}

export const DockerVsKubernetesVideo: React.FC<DockerVsKubernetesProps> = ({
  timings,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const cues = timings.cues;
  const s1Start = cues.s1_docker?.startFrame ?? 0;
  const s2Start = cues.s2_docker?.startFrame ?? 212;
  const s3Start = cues.s3_docker?.startFrame ?? 595;

  const s1K8sEnter = Math.max(20, (cues.s1_k8s?.startFrame ?? 116) - s1Start);
  const s2K8sEnter = Math.max(24, (cues.s2_k8s?.startFrame ?? s2Start + 145) - s2Start);
  const s2HighlightFrame = Math.max(
    s2K8sEnter + 16,
    (cues.s2_highlight?.startFrame ?? s2Start + 267) - s2Start
  );
  const s3K8sEnter = Math.max(20, (cues.s3_k8s?.startFrame ?? s3Start + 79) - s3Start);

  const globalProgress = durationInFrames > 0 ? frame / durationInFrames : 0;

  return (
    <>
      <AudioTrack audioFile={timings.audioFile} />

      {/* SCENE 1: 01 / 03 • KNOWLEDGE LAB */}
      <Sequence from={s1Start} durationInFrames={Math.max(1, s2Start - s1Start)}>
        <SceneShell
          badgeText="01 / 03 • KNOWLEDGE LAB"
          title="Containers"
          glowTone="cyan"
          leftTabLabel="Docker"
          rightTabLabel="Kubernetes"
          activeTab={frame >= (cues.s1_k8s?.startFrame ?? 116) ? 'right' : 'left'}
          insightText="Package once • orchestrate at scale"
          globalProgress={globalProgress}
          sceneStartFrame={0}
        >
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 72,
            }}
          >
            <NeonIconCard
              label="Docker"
              accent="cyan"
              enterFrame={4}
              emphasized={true}
              iconType="code"
            />
            <NeonIconCard
              label="Kubernetes"
              accent="purple"
              enterFrame={s1K8sEnter}
              emphasized={true}
              iconType="server"
            />
          </div>
        </SceneShell>
      </Sequence>

      {/* SCENE 2: 02 / 03 • DISCOVERY LAB */}
      <Sequence from={s2Start} durationInFrames={Math.max(1, s3Start - s2Start)}>
        <SceneShell
          badgeText="02 / 03 • DISCOVERY LAB"
          title="Run vs. Orchestrate"
          glowTone="teal"
          leftTabLabel="Docker"
          rightTabLabel="Kubernetes"
          activeTab={
            frame >= (cues.s2_k8s?.startFrame ?? s2Start + 145) ? 'right' : 'left'
          }
          insightText="Single container CLI vs. declarative Deployment"
          globalProgress={globalProgress}
          sceneStartFrame={0}
        >
          <CodeComparePanel
            left={{
              label: 'Docker',
              enterFrame: 4,
              highlightFrame: s2HighlightFrame,
              highlightLineIndices: [1],
              lines: [
                '# Single container',
                'docker run \\',
                '  -p 3000:3000 \\',
                '  app',
              ],
            }}
            right={{
              label: 'Kubernetes',
              enterFrame: s2K8sEnter,
              highlightFrame: s2HighlightFrame,
              highlightLineIndices: [0, 2],
              lines: [
                'kind: Deployment',
                'spec:',
                '  replicas: 3',
                '  template:',
                '    image: app',
              ],
            }}
          />
        </SceneShell>
      </Sequence>

      {/* SCENE 3: 03 / 03 • CONCEPT LAB */}
      <Sequence from={s3Start} durationInFrames={Math.max(1, durationInFrames - s3Start)}>
        <SceneShell
          badgeText="03 / 03 • CONCEPT LAB"
          title="When to use each"
          glowTone="purple"
          leftTabLabel="Docker"
          rightTabLabel="Kubernetes"
          activeTab={
            frame >= (cues.s3_k8s?.startFrame ?? s3Start + 79) ? 'right' : 'left'
          }
          insightText="Local dev & single hosts vs. multi-node clusters"
          globalProgress={globalProgress}
          sceneStartFrame={0}
        >
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 72,
            }}
          >
            <NeonIconCard
              label="Local & Single Host"
              accent="cyan"
              enterFrame={4}
              emphasized={true}
              iconType="code"
            />
            <NeonIconCard
              label="Auto-Scale Clusters"
              accent="pink"
              enterFrame={s3K8sEnter}
              emphasized={frame >= (cues.s3_k8s?.startFrame ?? s3Start + 79)}
              iconType="server"
            />
          </div>
        </SceneShell>
      </Sequence>
    </>
  );
};

