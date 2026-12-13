import { NextResponse } from 'next/server';
import { z } from 'zod';
import { generateVoiceAndTimings } from '@/lib/elevenlabs';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const TtsRequestSchema = z.object({
  id: z
    .string()
    .min(1)
    .regex(/^[a-zA-Z0-9_-]+$/),
  script: z.string().min(1),
  captionScript: z.string().optional(),
  provider: z.enum(['elevenlabs', 'edge']).optional(),
  rate: z.string().optional(),
  voiceId: z.string().optional(),
  modelId: z.string().optional(),
  apiKey: z.string().optional(),
  dryRun: z.boolean().optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = TtsRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid TTS request payload', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const result = await generateVoiceAndTimings({
      id: parsed.data.id,
      script: parsed.data.script,
      captionScript: parsed.data.captionScript,
      provider: parsed.data.provider,
      rate: parsed.data.rate,
      voiceId: parsed.data.voiceId,
      modelId: parsed.data.modelId,
      apiKey: parsed.data.apiKey,
      dryRun: parsed.data.dryRun,
    });

    return NextResponse.json({
      ok: true,
      timings: result.timings,
      audioBytesWritten: result.audioBytesWritten,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'TTS generation failed';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
