import fs from 'node:fs/promises';
import path from 'node:path';
import { StudioClient } from '@/components/StudioClient';
import type { CompositionMetadataSummary, TimingsManifest } from '@/lib/types';
import { COMPOSITION_METADATA } from '@/remotion/metadata';

export const dynamic = 'force-dynamic';

async function loadInitialCompositions(): Promise<{
  compositions: CompositionMetadataSummary[];
  hasEnvKey: boolean;
}> {
  const rootDir = process.cwd();
  const hasEnvKey = Boolean(
    process.env.ELEVENLABS_API_KEY &&
      process.env.ELEVENLABS_API_KEY !== 'your_elevenlabs_api_key_here'
  );

  const compositions: CompositionMetadataSummary[] = await Promise.all(
    COMPOSITION_METADATA.map(async (comp) => {
      let timings: TimingsManifest = comp.timings;
      try {
        const raw = await fs.readFile(
          path.join(rootDir, 'src', 'remotion', 'timings', `${comp.id}.timings.json`),
          'utf8'
        );
        timings = JSON.parse(raw) as TimingsManifest;
      } catch {
        // fallback to imported timings
      }

      if (timings.audioFile) {
        try {
          await fs.access(path.join(rootDir, 'public', timings.audioFile));
        } catch {
          timings = { ...timings, audioFile: null, mode: 'estimated' };
        }
      }

      let hasRenderedMp4 = false;
      try {
        await fs.access(path.join(rootDir, 'out', `${comp.id}.mp4`));
        hasRenderedMp4 = true;
      } catch {
        hasRenderedMp4 = false;
      }

      return {
        id: comp.id,
        title: comp.title,
        description: comp.description,
        prompt: comp.prompt,
        kind: comp.kind,
        durationInFrames: timings.durationInFrames,
        durationSeconds: timings.durationSeconds,
        fps: timings.fps || comp.fps,
        width: comp.width,
        height: comp.height,
        audioFile: timings.audioFile,
        voiceMode: timings.mode,
        narrationScript: comp.narrationScript,
        cues: timings.cues,
        cueOrder: timings.cueOrder,
        hasRenderedMp4,
      };
    })
  );

  return { compositions, hasEnvKey };
}

export default async function HomePage() {
  const { compositions, hasEnvKey } = await loadInitialCompositions();
  return (
    <StudioClient
      initialCompositions={compositions}
      initialHasEnvKey={hasEnvKey}
    />
  );
}
