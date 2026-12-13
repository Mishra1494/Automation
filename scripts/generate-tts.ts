import fs from 'node:fs/promises';
import path from 'node:path';
import { generateVoiceAndTimings } from '../src/lib/elevenlabs';

function parseArgs(argv: string[]) {
  const args: Record<string, string | boolean> = {};
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token.startsWith('--')) {
      const key = token.slice(2);
      const next = argv[i + 1];
      if (!next || next.startsWith('--')) {
        args[key] = true;
      } else {
        args[key] = next;
        i++;
      }
    }
  }
  return args;
}

async function loadEnvLocal() {
  for (const filename of ['.env.local', '.env']) {
    try {
      const content = await fs.readFile(path.join(process.cwd(), filename), 'utf8');
      for (const line of content.split(/\r?\n/)) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) continue;
        const eqIdx = trimmed.indexOf('=');
        if (eqIdx === -1) continue;
        const k = trimmed.slice(0, eqIdx).trim();
        const v = trimmed.slice(eqIdx + 1).trim().replace(/^["']|["']$/g, '');
        if (!process.env[k]) {
          process.env[k] = v;
        }
      }
    } catch {
      // ignore missing env file
    }
  }
}

async function main() {
  await loadEnvLocal();
  const args = parseArgs(process.argv.slice(2));

  const id = typeof args.id === 'string' ? args.id : '';
  const scriptFile = typeof args.scriptFile === 'string' ? args.scriptFile : '';
  const captionFile = typeof args.captionFile === 'string' ? args.captionFile : '';
  const scriptTextArg = typeof args.script === 'string' ? args.script : '';
  const provider =
    args.provider === 'edge' || args.provider === 'elevenlabs'
      ? args.provider
      : undefined;
  const rate = typeof args.rate === 'string' ? args.rate : undefined;
  const voiceId = typeof args.voice === 'string' ? args.voice : undefined;
  const modelId = typeof args.model === 'string' ? args.model : undefined;
  const dryRun = Boolean(args['dry-run']);

  if (!id) {
    console.error(
      'Usage: npx tsx scripts/generate-tts.ts --id <composition-id> (--scriptFile <path> | --script "...") [--provider edge|elevenlabs] [--voice <id>] [--rate "+8%"] [--captionFile <path>] [--dry-run]'
    );
    process.exit(1);
  }

  let script = scriptTextArg;
  if (!script && scriptFile) {
    script = await fs.readFile(path.resolve(process.cwd(), scriptFile), 'utf8');
  }

  let captionScript: string | undefined;
  if (captionFile) {
    captionScript = await fs.readFile(path.resolve(process.cwd(), captionFile), 'utf8');
  }

  if (!script) {
    console.error('Missing --scriptFile or --script content.');
    process.exit(1);
  }

  const result = await generateVoiceAndTimings({
    id,
    script,
    captionScript,
    provider,
    rate,
    voiceId,
    modelId,
    dryRun,
  });

  console.log(
    JSON.stringify(
      {
        status: 'ok',
        id: result.timings.id,
        mode: result.timings.mode,
        audioFile: result.timings.audioFile,
        audioBytesWritten: result.audioBytesWritten,
        durationSeconds: result.timings.durationSeconds,
        durationInFrames: result.timings.durationInFrames,
        cueCount: result.timings.cueOrder.length,
        timingsFile: `src/remotion/timings/${id}.timings.json`,
      },
      null,
      2
    )
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
