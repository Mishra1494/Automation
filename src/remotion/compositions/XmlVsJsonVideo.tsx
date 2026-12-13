import React from 'react';
import { Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import type { TimingsManifest } from '../../lib/types';
import { AudioTrack } from '../components/AudioTrack';
import { CodeComparePanel } from '../components/CodeComparePanel';
import { NeonIconCard } from '../components/NeonIconCard';
import { SceneShell } from '../components/SceneShell';

export interface XmlVsJsonProps {
  timings: TimingsManifest;
}

export const XML_VS_JSON_PROMPT =
  'Create a 30s vertical explainer comparing XML and JSON with neon icon cards, side-by-side code comparison with highlighted matching fields, and a clear takeaway.';

export const XML_VS_JSON_SCRIPT = `[[cue:s1_xml]] XML and JSON are both ways to structure data for sharing between systems.
[[cue:s1_json]] They look different, but serve the same purpose.
[[cue:s2_xml]] For example, a book record in XML uses tags like book, title Example, and author Jane Doe.
[[cue:s2_json]] In JSON, the same record uses clean key-value pairs.
[[cue:s2_highlight]] Notice how both represent the exact same title field and value.
[[cue:s3_json]] JSON is often shorter and easier to read in code,
[[cue:s3_xml]] while XML supports more complex data types and metadata. Choose based on your system needs.`;

export const XmlVsJsonVideo: React.FC<XmlVsJsonProps> = ({ timings }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const cues = timings.cues;
  const s1Start = cues.s1_xml?.startFrame ?? 0;
  const s2Start = cues.s2_xml?.startFrame ?? 264;
  const s3Start = cues.s3_json?.startFrame ?? 630;

  const s1JsonEnter = Math.max(24, (cues.s1_json?.startFrame ?? 45) - s1Start);
  const s2JsonEnter = Math.max(30, (cues.s2_json?.startFrame ?? s2Start + 120) - s2Start);
  const s2HighlightFrame = Math.max(
    s2JsonEnter + 18,
    (cues.s2_highlight?.startFrame ?? s2Start + 180) - s2Start
  );
  const s3XmlEnter = Math.max(20, (cues.s3_xml?.startFrame ?? s3Start + 70) - s3Start);

  const globalProgress = durationInFrames > 0 ? frame / durationInFrames : 0;

  return (
    <>
      <AudioTrack audioFile={timings.audioFile} />

      {/* SCENE 1: 01 / 03 • KNOWLEDGE LAB */}
      <Sequence from={s1Start} durationInFrames={Math.max(1, s2Start - s1Start)}>
        <SceneShell
          badgeText="01 / 03 • KNOWLEDGE LAB"
          title="XML"
          glowTone="teal"
          leftTabLabel="XML"
          rightTabLabel="JSON"
          activeTab={frame >= (cues.s1_json?.startFrame ?? 156) ? 'right' : 'left'}
          insightText="Conceptual overview"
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
              label="XML"
              accent="pink"
              enterFrame={4}
              emphasized={true}
              iconType="document"
            />
            <NeonIconCard
              label="JSON"
              accent="purple"
              enterFrame={s1JsonEnter}
              emphasized={true}
              iconType="document"
            />
          </div>
        </SceneShell>
      </Sequence>

      {/* SCENE 2: 02 / 03 • DISCOVERY LAB */}
      <Sequence from={s2Start} durationInFrames={Math.max(1, s3Start - s2Start)}>
        <SceneShell
          badgeText="02 / 03 • DISCOVERY LAB"
          title="Same field, same value"
          glowTone="emerald"
          leftTabLabel="XML"
          rightTabLabel="JSON"
          activeTab={
            frame >= (cues.s2_json?.startFrame ?? s2Start + 140) ? 'right' : 'left'
          }
          insightText="Illustrative record • source excerpt"
          globalProgress={globalProgress}
          sceneStartFrame={0}
        >
          <CodeComparePanel
            left={{
              label: 'XML',
              enterFrame: 4,
              highlightFrame: s2HighlightFrame,
              highlightLineIndices: [2],
              lines: [
                '<book>',
                '',
                '  <title>Example</title>',
                '',
                '</book>',
              ],
            }}
            right={{
              label: 'JSON',
              enterFrame: s2JsonEnter,
              highlightFrame: s2HighlightFrame,
              highlightLineIndices: [2],
              lines: [
                '{',
                '',
                '  "title": "Example"',
                '',
                '}',
              ],
            }}
          />
        </SceneShell>
      </Sequence>

      {/* SCENE 3: 03 / 03 • CONCEPT LAB */}
      <Sequence from={s3Start} durationInFrames={Math.max(1, durationInFrames - s3Start)}>
        <SceneShell
          badgeText="03 / 03 • CONCEPT LAB"
          title="JSON"
          glowTone="purple"
          leftTabLabel="JSON"
          rightTabLabel="XML"
          activeTab={
            frame >= (cues.s3_xml?.startFrame ?? s3Start + 90) ? 'right' : 'left'
          }
          insightText="Conceptual overview"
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
              label="JSON"
              accent="pink"
              enterFrame={4}
              emphasized={true}
              iconType="document"
            />
            <NeonIconCard
              label="XML"
              accent="cyan"
              enterFrame={s3XmlEnter}
              emphasized={frame >= (cues.s3_xml?.startFrame ?? s3Start + 70)}
              iconType="document"
            />
          </div>
        </SceneShell>
      </Sequence>
    </>
  );
};
