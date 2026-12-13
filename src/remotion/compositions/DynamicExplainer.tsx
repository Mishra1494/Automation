import React from 'react';
import { Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import type { DynamicExplainerProps } from '../../lib/types';
import { AudioTrack } from '../components/AudioTrack';
import { CodeComparePanel } from '../components/CodeComparePanel';
import { ConceptCard } from '../components/ConceptCard';
import { NeonIconCard } from '../components/NeonIconCard';
import { SceneShell } from '../components/SceneShell';

export const DynamicExplainer: React.FC<DynamicExplainerProps> = ({
  leftTabLabel,
  rightTabLabel,
  scenes,
  timings,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const globalProgress = durationInFrames > 0 ? frame / durationInFrames : 0;

  if (!scenes || scenes.length === 0) {
    return null;
  }

  return (
    <>
      <AudioTrack audioFile={timings.audioFile} />

      {scenes.map((scene, index) => {
        const startCue = timings.cues[scene.cueId];
        const nextScene = scenes[index + 1];
        const nextCue = nextScene ? timings.cues[nextScene.cueId] : undefined;

        const defaultSegment = Math.floor(durationInFrames / scenes.length);
        const startFrame = startCue ? startCue.startFrame : index * defaultSegment;
        const endFrame = nextCue
          ? nextCue.startFrame
          : index === scenes.length - 1
            ? durationInFrames
            : (index + 1) * defaultSegment;

        const sceneDuration = Math.max(1, endFrame - startFrame);

        return (
          <Sequence key={scene.id} from={startFrame} durationInFrames={sceneDuration}>
            <SceneShell
              badgeText={scene.badgeLabel}
              title={scene.title}
              glowTone={scene.glowColor}
              leftTabLabel={leftTabLabel}
              rightTabLabel={rightTabLabel}
              activeTab={scene.activeTab}
              insightText={scene.insightText}
              globalProgress={globalProgress}
              sceneStartFrame={0}
            >
              {scene.kind === 'icon-stack' && (
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 64,
                  }}
                >
                  {(scene.icons ?? []).map((item, idx) => {
                    const cue = item.appearCueId ? timings.cues[item.appearCueId] : undefined;
                    const enterFrame = cue
                      ? Math.max(4, cue.startFrame - startFrame)
                      : idx * 28 + 4;
                    return (
                      <NeonIconCard
                        key={item.label + idx}
                        label={item.label}
                        accent={item.accent}
                        enterFrame={enterFrame}
                      />
                    );
                  })}
                </div>
              )}

              {scene.kind === 'code-compare' && scene.leftCode && scene.rightCode && (
                <CodeComparePanel
                  left={{
                    label: scene.leftCode.title,
                    lines: scene.leftCode.lines,
                    highlightLineIndices: scene.leftCode.highlightLines,
                    enterFrame: 4,
                    highlightFrame: scene.leftCode.highlightCueId
                      ? Math.max(
                          12,
                          (timings.cues[scene.leftCode.highlightCueId]?.startFrame ??
                            startFrame + 60) - startFrame
                        )
                      : 45,
                  }}
                  right={{
                    label: scene.rightCode.title,
                    lines: scene.rightCode.lines,
                    highlightLineIndices: scene.rightCode.highlightLines,
                    enterFrame: 22,
                    highlightFrame: scene.rightCode.highlightCueId
                      ? Math.max(
                          28,
                          (timings.cues[scene.rightCode.highlightCueId]?.startFrame ??
                            startFrame + 90) - startFrame
                        )
                      : 65,
                  }}
                />
              )}

              {scene.kind === 'bullet-cards' && (
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 28,
                    width: '100%',
                  }}
                >
                  {(scene.cards ?? []).map((card, idx) => {
                    const cue = card.appearCueId ? timings.cues[card.appearCueId] : undefined;
                    const enterFrame = cue
                      ? Math.max(4, cue.startFrame - startFrame)
                      : idx * 24 + 4;
                    return (
                      <ConceptCard
                        key={card.heading + idx}
                        heading={card.heading}
                        body={card.body}
                        accent={card.accent}
                        enterFrame={enterFrame}
                      />
                    );
                  })}
                </div>
              )}
            </SceneShell>
          </Sequence>
        );
      })}
    </>
  );
};
