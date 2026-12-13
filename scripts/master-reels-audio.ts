import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

function getArg(flag: string, fallback?: string): string | undefined {
  const idx = process.argv.indexOf(flag);
  return idx !== -1 && process.argv[idx + 1] ? process.argv[idx + 1] : fallback;
}

const id = getArg('--id');
const tempo = Number(getArg('--tempo', '1.25'));

if (!id || !Number.isFinite(tempo) || tempo <= 0.5 || tempo > 2.0) {
  console.error('Usage: npx tsx scripts/master-reels-audio.ts --id <slug> [--tempo 1.25]');
  process.exit(1);
}

const rootDir = process.cwd();
const src = path.join(rootDir, 'public', 'audio', `${id}.mp3`);
const tmp = path.join(rootDir, 'public', 'audio', `${id}.tmp.mp3`);
const timingsPath = path.join(rootDir, 'src', 'remotion', 'timings', `${id}.timings.json`);

execFileSync(
  'ffmpeg',
  [
    '-y',
    '-i',
    src,
    '-af',
    `atempo=${tempo},highpass=f=80,acompressor=threshold=-18dB:ratio=3:attack=5:release=50,loudnorm=I=-14:TP=-1.5:LRA=7`,
    '-c:a',
    'libmp3lame',
    '-b:a',
    '192k',
    tmp,
  ],
  { stdio: 'pipe' }
);

fs.renameSync(tmp, src);

const durRaw = execFileSync(
  'ffprobe',
  [
    '-v',
    'error',
    '-show_entries',
    'format=duration',
    '-of',
    'default=noprint_wrappers=1:nokey=1',
    src,
  ],
  { encoding: 'utf8' }
).trim();

const durSec = Number(durRaw);
const timings = JSON.parse(fs.readFileSync(timingsPath, 'utf8'));
const fps = timings.fps || 30;

for (const key of Object.keys(timings.cues ?? {})) {
  const cue = timings.cues[key];
  cue.startSec = Number((cue.startSec / tempo).toFixed(3));
  cue.endSec = Number((cue.endSec / tempo).toFixed(3));
  cue.startFrame = Math.round(cue.startSec * fps);
  cue.endFrame = Math.max(cue.startFrame + 1, Math.round(cue.endSec * fps));
}

if (Array.isArray(timings.words)) {
  for (const w of timings.words) {
    w.startSec = Number((w.startSec / tempo).toFixed(3));
    w.endSec = Number((w.endSec / tempo).toFixed(3));
    w.startFrame = Math.round(w.startSec * fps);
    w.endFrame = Math.max(w.startFrame + 1, Math.round(w.endSec * fps));
  }
}

timings.durationSeconds = Number((durSec + 0.45).toFixed(3));
timings.durationInFrames = Math.ceil(timings.durationSeconds * fps);
timings.modelId = `${timings.modelId ?? 'elevenlabs'}+reels-${tempo}x-loudnorm`;

fs.writeFileSync(timingsPath, JSON.stringify(timings, null, 2), 'utf8');

console.log(
  JSON.stringify(
    {
      status: 'ok',
      id,
      tempo,
      durationSeconds: timings.durationSeconds,
      durationInFrames: timings.durationInFrames,
      audioBytes: fs.statSync(src).size,
    },
    null,
    2
  )
);
