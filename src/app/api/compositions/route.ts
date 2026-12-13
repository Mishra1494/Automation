import fs from 'node:fs/promises';
import path from 'node:path';
import { NextResponse } from 'next/server';
import type { CompositionMetadataSummary, TimingsManifest } from '@/lib/types';
import { COMPOSITION_METADATA } from '@/remotion/metadata';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  const rootDir = process.cwd();
  const hasEnvElevenLabsKey = Boolean(
    process.env.ELEVENLABS_API_KEY &&
      process.env.ELEVENLABS_API_KEY !== 'your_elevenlabs_api_key_here'
  );

  const items: CompositionMetadataSummary[] = await Promise.all(
    COMPOSITION_METADATA.map(async (comp) => {
      let timings: TimingsManifest = comp.timings;
      const timingsPath = path.join(
        rootDir,
        'src',
        'remotion',
        'timings',
        `${comp.id}.timings.json`
      );
      try {
        const raw = await fs.readFile(timingsPath, 'utf8');
        timings = JSON.parse(raw) as TimingsManifest;
      } catch {
        // use bundled timings fallback
      }

      if (timings.audioFile) {
        const audioDiskPath = path.join(rootDir, 'public', timings.audioFile);
        try {
          await fs.access(audioDiskPath);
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

  return NextResponse.json({
    hasEnvElevenLabsKey,
    compositions: items,
  });
}
