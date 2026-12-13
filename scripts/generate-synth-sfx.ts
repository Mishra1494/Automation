import fs from 'node:fs';
import path from 'node:path';

const SAMPLE_RATE = 44100;

function writeMonoWav(filePath: string, samples: Float32Array): { peak: number; bytes: number } {
  const numSamples = samples.length;
  const dataSize = numSamples * 2;
  const buf = Buffer.alloc(44 + dataSize);

  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + dataSize, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(SAMPLE_RATE, 24);
  buf.writeUInt32LE(SAMPLE_RATE * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(dataSize, 40);

  let peak = 0;
  for (let i = 0; i < numSamples; i++) {
    const clamped = Math.max(-0.95, Math.min(0.95, samples[i]));
    peak = Math.max(peak, Math.abs(clamped));
    buf.writeInt16LE(Math.round(clamped * 32767), 44 + i * 2);
  }

  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, buf);
  return { peak: Number(peak.toFixed(4)), bytes: buf.length };
}

function generateSynthwaveBeat(): Float32Array {
  const durationSec = 16; // Exact 8 bars @ 120 BPM (0.5s/beat)
  const total = durationSec * SAMPLE_RATE;
  const out = new Float32Array(total);
  const chordRoots = [55.0, 43.65, 65.41, 49.0]; // A1, F1, C2, G1

  let seed = 1337;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 0xffffffff - 0.5;
  };

  let lpPad = 0;
  for (let i = 0; i < total; i++) {
    const t = i / SAMPLE_RATE;
    const beatPos = t * 2; // 120 BPM = 2 beats/sec
    const beatFrac = beatPos - Math.floor(beatPos);
    const step8Pos = t * 4;
    const step8Frac = step8Pos - Math.floor(step8Pos);
    const bar = Math.floor(t / 2) % 4;
    const root = chordRoots[bar];

    // Warm punchy kick every beat
    const kickEnv = Math.exp(-beatFrac * 18);
    const kickFreq = 46 + 95 * Math.exp(-beatFrac * 34);
    const kick = Math.sin(2 * Math.PI * kickFreq * (beatFrac / 2)) * kickEnv * 0.42;

    // Snare / clap on beats 2 & 4
    const beatIdx = Math.floor(beatPos) % 4;
    const snareEnv = beatIdx === 1 || beatIdx === 3 ? Math.exp(-beatFrac * 24) : 0;
    const snare = rand() * snareEnv * 0.22;

    // Crisp lo-fi hat on 8th-note offbeats
    const hatEnv = Math.floor(step8Pos) % 2 === 1 ? Math.exp(-step8Frac * 42) : Math.exp(-step8Frac * 60) * 0.35;
    const hat = rand() * hatEnv * 0.1;

    // Driving 8th-note synthwave bass
    const bassEnv = Math.exp(-step8Frac * 6);
    const bassRaw =
      0.65 * Math.sin(2 * Math.PI * root * t) +
      0.35 * Math.sin(2 * Math.PI * root * 2 * t);
    const bass = bassRaw * bassEnv * 0.22;

    // Warm detuned synthwave triad pad (A minor / F / C / G)
    const f1 = root * 4;
    const f2 = root * 4 * 1.498;
    const f3 = root * 4 * (bar === 1 || bar === 2 ? 1.26 : 1.189);
    const padRaw =
      (Math.sin(2 * Math.PI * f1 * t) +
        0.7 * Math.sin(2 * Math.PI * f2 * t + 0.3) +
        0.7 * Math.sin(2 * Math.PI * f3 * t + 0.7)) *
      0.09;
    lpPad = lpPad * 0.96 + padRaw * 0.04;

    // Smooth edge fade for seamless looping
    const fadeIn = Math.min(1, t / 0.06);
    const fadeOut = Math.min(1, (durationSec - t) / 0.25);

    out[i] = (kick + snare + hat + bass + lpPad * 2.1) * fadeIn * fadeOut;
  }
  return out;
}

function generateWebZip(): Float32Array {
  const durationSec = 0.22;
  const total = Math.floor(durationSec * SAMPLE_RATE);
  const out = new Float32Array(total);
  let seed = 42;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 0xffffffff - 0.5;
  };

  let prev = 0;
  for (let i = 0; i < total; i++) {
    const t = i / SAMPLE_RATE;
    const norm = t / durationSec;
    const env = Math.sin(Math.PI * Math.min(1, norm / 0.18)) * Math.exp(-norm * 4.5);
    const chirpFreq = 1900 - 1350 * Math.pow(norm, 0.7);
    const snap = Math.sin(2 * Math.PI * chirpFreq * t) * 0.45;
    const n = rand();
    const hp = n - prev * 0.72;
    prev = n;
    out[i] = (snap + hp * 0.55) * env * 0.7;
  }
  return out;
}

function generateDigitalTick(): Float32Array {
  const durationSec = 0.07;
  const total = Math.floor(durationSec * SAMPLE_RATE);
  const out = new Float32Array(total);
  for (let i = 0; i < total; i++) {
    const t = i / SAMPLE_RATE;
    const env = Math.exp(-t * 58);
    const sig =
      Math.sin(2 * Math.PI * 1320 * t) * 0.55 +
      Math.sin(2 * Math.PI * 2640 * t) * 0.35;
    out[i] = sig * env * 0.65;
  }
  return out;
}

function generateConvergeChime(): Float32Array {
  const durationSec = 0.5;
  const total = Math.floor(durationSec * SAMPLE_RATE);
  const out = new Float32Array(total);
  for (let i = 0; i < total; i++) {
    const t = i / SAMPLE_RATE;
    const env = Math.min(1, t / 0.012) * Math.exp(-t * 5.2);
    const c5 = Math.sin(2 * Math.PI * 523.25 * t);
    const e5 = Math.sin(2 * Math.PI * 659.25 * Math.max(0, t - 0.04));
    const g5 = Math.sin(2 * Math.PI * 783.99 * Math.max(0, t - 0.08));
    out[i] = (c5 * 0.38 + e5 * 0.35 + g5 * 0.35) * env * 0.72;
  }
  return out;
}

const outDir = path.join(process.cwd(), 'public', 'audio');
const summary = {
  'synthwave-beat.wav': writeMonoWav(path.join(outDir, 'synthwave-beat.wav'), generateSynthwaveBeat()),
  'web-zip.wav': writeMonoWav(path.join(outDir, 'web-zip.wav'), generateWebZip()),
  'digital-tick.wav': writeMonoWav(path.join(outDir, 'digital-tick.wav'), generateDigitalTick()),
  'converge-chime.wav': writeMonoWav(path.join(outDir, 'converge-chime.wav'), generateConvergeChime()),
};
console.log(JSON.stringify(summary, null, 2));
