import fs from 'node:fs';
import path from 'node:path';

const SAMPLE_RATE = 44100;

function writeWav16BitMono(filePath: string, samples: Float32Array): { peak: number; bytes: number } {
  const numSamples = samples.length;
  const dataSize = numSamples * 2;
  const buffer = Buffer.alloc(44 + dataSize);

  // RIFF header
  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write('WAVE', 8);

  // fmt subchunk
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16); // PCM chunk size
  buffer.writeUInt16LE(1, 20); // PCM format
  buffer.writeUInt16LE(1, 22); // Mono
  buffer.writeUInt32LE(SAMPLE_RATE, 24);
  buffer.writeUInt32LE(SAMPLE_RATE * 2, 28); // byte rate
  buffer.writeUInt16LE(2, 32); // block align
  buffer.writeUInt16LE(16, 34); // bits per sample

  // data subchunk
  buffer.write('data', 36);
  buffer.writeUInt32LE(dataSize, 40);

  let peak = 0;
  for (let i = 0; i < numSamples; i++) {
    const clamped = Math.max(-0.98, Math.min(0.98, samples[i]));
    peak = Math.max(peak, Math.abs(clamped));
    const int16 = clamped < 0 ? Math.round(clamped * 32767) : Math.round(clamped * 32767);
    buffer.writeInt16LE(int16, 44 + i * 2);
  }

  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, buffer);
  return { peak: Number(peak.toFixed(4)), bytes: buffer.length };
}

function triangleWave(phase: number): number {
  const p = phase - Math.floor(phase);
  return 4 * Math.abs(p - 0.5) - 1;
}

function generateBgAmbient(): Float32Array {
  const durationSec = 60;
  const totalSamples = SAMPLE_RATE * durationSec;
  const raw = new Float32Array(totalSamples);

  // Warm lo-fi/tech chord progression (Cm9 -> Abmaj7 -> Fm9 -> Gsus4)
  // Frequencies chosen so integer/harmonic cycles blend smoothly
  const chords = [
    [130.81, 196.0, 233.08, 293.66], // Cm9
    [103.83, 155.56, 196.0, 246.94], // Abmaj7
    [87.31, 130.81, 174.61, 207.65], // Fm7
    [98.0, 146.83, 196.0, 261.63],   // Gsus4
  ];

  const chordLen = totalSamples / chords.length;
  const xfadeSamples = Math.floor(SAMPLE_RATE * 1.5);

  // One-pole lowpass state for warm analog pad tone
  let lp = 0;
  const lpAlpha = 0.085; // ~600Hz warmth

  for (let i = 0; i < totalSamples; i++) {
    const t = i / SAMPLE_RATE;
    const chordIdx = Math.min(chords.length - 1, Math.floor(i / chordLen));
    const nextChordIdx = (chordIdx + 1) % chords.length;
    const posInChord = i - chordIdx * chordLen;

    let blend = 0;
    if (posInChord > chordLen - xfadeSamples) {
      blend = (posInChord - (chordLen - xfadeSamples)) / xfadeSamples;
      blend = 0.5 - 0.5 * Math.cos(Math.PI * blend);
    }

    const cA = chords[chordIdx];
    const cB = chords[nextChordIdx];

    let sample = 0;
    const lfo = 1 + 0.0018 * Math.sin(2 * Math.PI * 0.25 * t);

    for (let v = 0; v < 4; v++) {
      const fA = cA[v] * lfo;
      const fB = cB[v] * lfo;
      const sigA =
        0.72 * Math.sin(2 * Math.PI * fA * t) +
        0.28 * triangleWave(fA * t);
      const sigB =
        0.72 * Math.sin(2 * Math.PI * fB * t) +
        0.28 * triangleWave(fB * t);
      sample += (1 - blend) * sigA + blend * sigB;
    }

    sample *= 0.14;
    lp = lp + lpAlpha * (sample - lp);
    raw[i] = lp;
  }

  // Smooth loop boundary crossfade over first/last 0.4s
  const loopFade = Math.floor(SAMPLE_RATE * 0.4);
  for (let i = 0; i < loopFade; i++) {
    const gain = i / loopFade;
    raw[i] *= gain;
    raw[totalSamples - 1 - i] *= gain;
  }

  return raw;
}

function generateUiClick(): Float32Array {
  const durationSec = 0.06;
  const totalSamples = Math.floor(SAMPLE_RATE * durationSec);
  const out = new Float32Array(totalSamples);

  for (let i = 0; i < totalSamples; i++) {
    const t = i / SAMPLE_RATE;
    // Crisp high-pitched transient + subtle body click
    const pitchEnv = 1450 * Math.exp(-t * 140) + 620;
    const body = Math.sin(2 * Math.PI * pitchEnv * t);
    const snap = Math.sin(2 * Math.PI * 2900 * t) * Math.exp(-t * 240);
    const ampEnv = Math.exp(-t * 95);
    const fadeOut = i > totalSamples - 120 ? (totalSamples - i) / 120 : 1;
    out[i] = (0.58 * body + 0.26 * snap) * ampEnv * fadeOut;
  }

  return out;
}

function generateWhoosh(): Float32Array {
  const durationSec = 0.28;
  const totalSamples = Math.floor(SAMPLE_RATE * durationSec);
  const out = new Float32Array(totalSamples);

  // Deterministic PRNG for reproducible clean noise
  let seed = 133742;
  const nextRand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return (seed / 0xffffffff) * 2 - 1;
  };

  let lp1 = 0;
  let lp2 = 0;
  let hp = 0;
  let prevRaw = 0;

  for (let i = 0; i < totalSamples; i++) {
    const progress = i / totalSamples;
    const noise = nextRand();

    // Sweeping center cutoff (low -> bright mid -> soft tail)
    const sweep = Math.sin(Math.PI * progress);
    const lpAlpha = 0.06 + 0.36 * sweep;
    const hpAlpha = 0.94;

    hp = hpAlpha * (hp + noise - prevRaw);
    prevRaw = noise;

    lp1 = lp1 + lpAlpha * (hp - lp1);
    lp2 = lp2 + lpAlpha * (lp1 - lp2);

    const env = Math.pow(Math.sin(Math.PI * progress), 1.35);
    out[i] = lp2 * env * 0.85;
  }

  return out;
}

function main() {
  const outDir = path.join(process.cwd(), 'public', 'audio');
  const results = {
    'bg-ambient.wav': writeWav16BitMono(path.join(outDir, 'bg-ambient.wav'), generateBgAmbient()),
    'ui-click.wav': writeWav16BitMono(path.join(outDir, 'ui-click.wav'), generateUiClick()),
    'whoosh.wav': writeWav16BitMono(path.join(outDir, 'whoosh.wav'), generateWhoosh()),
  };
  console.log(JSON.stringify(results, null, 2));
}

main();
