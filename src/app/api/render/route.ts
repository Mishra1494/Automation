import fs from 'node:fs/promises';
import path from 'node:path';
import { bundle } from '@remotion/bundler';
import { renderMedia, selectComposition } from '@remotion/renderer';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import type { TimingsManifest } from '@/lib/types';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const RenderRequestSchema = z.object({
  id: z
    .string()
    .min(1)
    .regex(/^[a-zA-Z0-9_-]+$/),
});

export async function POST(request: Request) {
  const startedAt = Date.now();
  try {
    const body = await request.json();
    const parsed = RenderRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid composition id' },
        { status: 400 }
      );
    }

    const id = parsed.data.id;
    const rootDir = process.cwd();
    const entryPoint = path.join(rootDir, 'src', 'remotion', 'index.ts');
    const publicDir = path.join(rootDir, 'public');
    const outDir = path.join(rootDir, 'out');
    const outputLocation = path.join(outDir, `${id}.mp4`);

    await fs.mkdir(outDir, { recursive: true });

    let latestTimings: TimingsManifest | undefined;
    try {
      const timingsRaw = await fs.readFile(
        path.join(rootDir, 'src', 'remotion', 'timings', `${id}.timings.json`),
        'utf8'
      );
      latestTimings = JSON.parse(timingsRaw) as TimingsManifest;
      if (latestTimings.audioFile) {
        try {
          await fs.access(path.join(publicDir, latestTimings.audioFile));
        } catch {
          latestTimings.audioFile = null;
        }
      }
    } catch {
      latestTimings = undefined;
    }

    const serveUrl = await bundle({
      entryPoint,
      publicDir,
    });

    const inputProps = latestTimings ? { timings: latestTimings } : {};

    const composition = await selectComposition({
      serveUrl,
      id,
      inputProps,
    });

    await renderMedia({
      composition,
      serveUrl,
      codec: 'h264',
      outputLocation,
      inputProps,
    });

    const stat = await fs.stat(outputLocation);

    return NextResponse.json({
      ok: true,
      id,
      downloadUrl: `/api/render?id=${encodeURIComponent(id)}&t=${Date.now()}`,
      fileSizeBytes: stat.size,
      durationMs: Date.now() - startedAt,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Render failed';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id') ?? '';

  if (!/^[a-zA-Z0-9_-]+$/.test(id)) {
    return NextResponse.json({ error: 'Invalid id' }, { status: 400 });
  }

  const filePath = path.join(process.cwd(), 'out', `${id}.mp4`);
  try {
    const data = await fs.readFile(filePath);
    return new NextResponse(data, {
      status: 200,
      headers: {
        'Content-Type': 'video/mp4',
        'Content-Disposition': `attachment; filename="${id}.mp4"`,
        'Content-Length': String(data.length),
      },
    });
  } catch {
    return NextResponse.json(
      { error: 'Rendered MP4 not found. Render it first.' },
      { status: 404 }
    );
  }
}
