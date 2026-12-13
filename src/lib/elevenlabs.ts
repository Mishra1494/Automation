import { spawn } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import {
  VIDEO_FPS,
  type CueTiming,
  type TimingsManifest,
  type WordTiming,
} from './types';

export interface ParsedCueSegment {
  id: string;
  text: string;
  startChar: number;
  endChar: number;
}

export interface ElevenLabsAlignment {
  characters: string[];
  character_start_times_seconds: number[];
  character_end_times_seconds: number[];
}

export interface GenerateVoiceOptions {
  id: string;
  script: string;
  captionScript?: string;
  provider?: 'elevenlabs' | 'edge';
  rate?: string;
  apiKey?: string;
  voiceId?: string;
  modelId?: string;
  fps?: number;
  dryRun?: boolean;
  outputDir?: string; // defaults to process.cwd()
}

const CUE_REGEX = /\[\[cue:([a-zA-Z0-9_-]+)\]\]/g;

export function parseCueScript(rawScript: string): {
  segments: ParsedCueSegment[];
  cleanText: string;
} {
  const matches = [...rawScript.matchAll(CUE_REGEX)];
  const rawSegments: Array<{ id: string; text: string }> = [];

  if (matches.length === 0) {
    const clean = rawScript.trim().replace(/\s+/g, ' ');
    rawSegments.push({ id: 's1_main', text: clean });
  } else {
    for (let i = 0; i < matches.length; i++) {
      const current = matches[i];
      const next = matches[i + 1];
      const id = current[1];
      const start = (current.index ?? 0) + current[0].length;
      const end = next?.index ?? rawScript.length;
      const text = rawScript.slice(start, end).trim().replace(/\s+/g, ' ');
      if (text.length > 0) {
        rawSegments.push({ id, text });
      }
    }
  }

  let cursor = 0;
  const segments: ParsedCueSegment[] = [];
  const parts: string[] = [];

  for (const seg of rawSegments) {
    if (parts.length > 0) {
      cursor += 1; // space separator
    }
    const startChar = cursor;
    const endChar = startChar + seg.text.length;
    segments.push({
      id: seg.id,
      text: seg.text,
      startChar,
      endChar,
    });
    parts.push(seg.text);
    cursor = endChar;
  }

  return {
    segments,
    cleanText: parts.join(' '),
  };
}

function extractWordsFromAlignment(
  alignment: ElevenLabsAlignment,
  fps: number
): WordTiming[] {
  const words: WordTiming[] = [];
  const { characters, character_start_times_seconds, character_end_times_seconds } =
    alignment;

  let currentWord = '';
  let wordStartSec = 0;
  let wordEndSec = 0;

  for (let i = 0; i < characters.length; i++) {
    const ch = characters[i];
    const start = character_start_times_seconds[i] ?? wordEndSec;
    const end = character_end_times_seconds[i] ?? start;

    if (/\s/.test(ch)) {
      if (currentWord.length > 0) {
        words.push({
          word: currentWord,
          startSec: Number(wordStartSec.toFixed(3)),
          endSec: Number(wordEndSec.toFixed(3)),
          startFrame: Math.round(wordStartSec * fps),
          endFrame: Math.max(Math.round(wordStartSec * fps) + 1, Math.round(wordEndSec * fps)),
        });
        currentWord = '';
      }
    } else {
      if (currentWord.length === 0) {
        wordStartSec = start;
      }
      currentWord += ch;
      wordEndSec = end;
    }
  }

  if (currentWord.length > 0) {
    words.push({
      word: currentWord,
      startSec: Number(wordStartSec.toFixed(3)),
      endSec: Number(wordEndSec.toFixed(3)),
      startFrame: Math.round(wordStartSec * fps),
      endFrame: Math.max(Math.round(wordStartSec * fps) + 1, Math.round(wordEndSec * fps)),
    });
  }

  return words;
}

export function buildEstimatedTimings(
  id: string,
  segments: ParsedCueSegment[],
  fps = VIDEO_FPS
): TimingsManifest {
  const cues: Record<string, CueTiming> = {};
  const cueOrder: string[] = [];
  const words: WordTiming[] = [];

  let cursorSec = 0;
  const charsPerSec = 14.5;

  for (const seg of segments) {
    const estDuration = Math.max(1.8, seg.text.length / charsPerSec + 0.35);
    const startSec = Number(cursorSec.toFixed(3));
    const endSec = Number((cursorSec + estDuration).toFixed(3));

    cues[seg.id] = {
      id: seg.id,
      text: seg.text,
      startSec,
      endSec,
      startFrame: Math.round(startSec * fps),
      endFrame: Math.round(endSec * fps),
    };
    cueOrder.push(seg.id);

    const segWords = seg.text.split(/\s+/).filter(Boolean);
    const step = estDuration / Math.max(1, segWords.length);
    segWords.forEach((word, idx) => {
      const ws = startSec + idx * step;
      const we = ws + step * 0.9;
      words.push({
        word,
        startSec: Number(ws.toFixed(3)),
        endSec: Number(we.toFixed(3)),
        startFrame: Math.round(ws * fps),
        endFrame: Math.max(Math.round(ws * fps) + 1, Math.round(we * fps)),
      });
    });

    cursorSec += estDuration;
  }

  const totalSec = Number((cursorSec + 0.6).toFixed(3));
  return {
    id,
    fps,
    durationSeconds: totalSec,
    durationInFrames: Math.max(fps, Math.ceil(totalSec * fps)),
    audioFile: null,
    generatedAt: new Date().toISOString(),
    mode: 'estimated',
    cues,
    cueOrder,
    words,
  };
}

async function runEdgeTtsPython(payload: {
  segments: Array<{ id: string; speechText: string; captionText: string }>;
  voice: string;
  rate: string;
  fps: number;
  outputMp3: string;
}): Promise<{
  durationSeconds: number;
  durationInFrames: number;
  cues: Record<string, CueTiming>;
  cueOrder: string[];
  words: WordTiming[];
}> {
  const scriptPath = path.join(process.cwd(), 'scripts', 'edge_tts_generate.py');
  return new Promise((resolve, reject) => {
    const proc = spawn('python', [scriptPath], {
      stdio: ['pipe', 'pipe', 'pipe'],
    });
    let stdout = '';
    let stderr = '';
    proc.stdout.on('data', (chunk) => {
      stdout += String(chunk);
    });
    proc.stderr.on('data', (chunk) => {
      stderr += String(chunk);
    });
    proc.on('error', (err) => reject(err));
    proc.on('close', (code) => {
      if (code !== 0) {
        reject(new Error(`edge_tts_generate.py exited with ${code}: ${stderr}`));
        return;
      }
      try {
        resolve(JSON.parse(stdout.trim()));
      } catch (err) {
        reject(new Error(`Failed to parse edge_tts_generate.py output: ${err}; stdout=${stdout}`));
      }
    });
    proc.stdin.write(JSON.stringify(payload));
    proc.stdin.end();
  });
}

export async function generateVoiceAndTimings(
  options: GenerateVoiceOptions
): Promise<{ timings: TimingsManifest; audioBytesWritten: number }> {
  const fps = options.fps ?? VIDEO_FPS;
  const rootDir = options.outputDir ?? process.cwd();
  const { segments, cleanText } = parseCueScript(options.script);
  const captionParsed = options.captionScript
    ? parseCueScript(options.captionScript)
    : null;

  const timingsPath = path.join(
    rootDir,
    'src',
    'remotion',
    'timings',
    `${options.id}.timings.json`
  );
  await fs.mkdir(path.dirname(timingsPath), { recursive: true });

  const provider =
    options.provider ??
    (options.voiceId?.includes('Neural') ? 'edge' : 'elevenlabs');

  if (provider === 'edge' && !options.dryRun) {
    const voice = options.voiceId?.trim() || 'hi-IN-MadhurNeural';
    const rate = options.rate?.trim() || '+8%';
    const audioRelPath = `audio/${options.id}.mp3`;
    const audioAbsPath = path.join(rootDir, 'public', 'audio', `${options.id}.mp3`);

    const captionMap = new Map(
      (captionParsed?.segments ?? []).map((s) => [s.id, s.text])
    );

    const edgeResult = await runEdgeTtsPython({
      segments: segments.map((s) => ({
        id: s.id,
        speechText: s.text,
        captionText: captionMap.get(s.id) ?? s.text,
      })),
      voice,
      rate,
      fps,
      outputMp3: audioAbsPath,
    });

    const stat = await fs.stat(audioAbsPath);
    const manifest: TimingsManifest = {
      id: options.id,
      fps,
      durationSeconds: edgeResult.durationSeconds,
      durationInFrames: edgeResult.durationInFrames,
      audioFile: audioRelPath,
      voiceId: voice,
      modelId: `edge-tts:${rate}`,
      generatedAt: new Date().toISOString(),
      mode: 'edge-tts',
      cues: edgeResult.cues,
      cueOrder: edgeResult.cueOrder,
      words: edgeResult.words,
    };

    await fs.writeFile(timingsPath, JSON.stringify(manifest, null, 2), 'utf8');
    return { timings: manifest, audioBytesWritten: stat.size };
  }

  const apiKey = options.apiKey?.trim() || process.env.ELEVENLABS_API_KEY?.trim();
  const voiceId =
    options.voiceId?.trim() ||
    process.env.ELEVENLABS_VOICE_ID?.trim() ||
    'nPczCjzI2devNBz1zQrb';
  const modelId =
    options.modelId?.trim() ||
    process.env.ELEVENLABS_MODEL_ID?.trim() ||
    'eleven_multilingual_v2';

  if (options.dryRun || !apiKey || apiKey === 'your_elevenlabs_api_key_here') {
    const estimated = buildEstimatedTimings(options.id, segments, fps);
    await fs.writeFile(timingsPath, JSON.stringify(estimated, null, 2), 'utf8');
    return { timings: estimated, audioBytesWritten: 0 };
  }

  const endpoint = `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(
    voiceId
  )}/with-timestamps`;

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'xi-api-key': apiKey,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      text: cleanText,
      model_id: modelId,
      voice_settings: {
        stability: 0.38,
        similarity_boost: 0.8,
        style: 0.3,
        use_speaker_boost: true,
      },
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`ElevenLabs API error (${response.status}): ${errorText}`);
  }

  const data = (await response.json()) as {
    audio_base64: string;
    alignment?: ElevenLabsAlignment;
    normalized_alignment?: ElevenLabsAlignment;
  };

  if (!data.audio_base64) {
    throw new Error('ElevenLabs response did not include audio_base64.');
  }

  const audioBuffer = Buffer.from(data.audio_base64, 'base64');
  const audioRelPath = `audio/${options.id}.mp3`;
  const audioAbsPath = path.join(rootDir, 'public', 'audio', `${options.id}.mp3`);
  await fs.mkdir(path.dirname(audioAbsPath), { recursive: true });
  await fs.writeFile(audioAbsPath, audioBuffer);

  const alignment = data.alignment ?? data.normalized_alignment;
  if (
    !alignment ||
    !Array.isArray(alignment.characters) ||
    alignment.characters.length === 0
  ) {
    const fallback = buildEstimatedTimings(options.id, segments, fps);
    fallback.audioFile = audioRelPath;
    fallback.mode = 'elevenlabs';
    fallback.voiceId = voiceId;
    fallback.modelId = modelId;
    await fs.writeFile(timingsPath, JSON.stringify(fallback, null, 2), 'utf8');
    return { timings: fallback, audioBytesWritten: audioBuffer.length };
  }

  const alignLen = alignment.characters.length;
  const scale = cleanText.length > 0 ? alignLen / cleanText.length : 1;

  const cues: Record<string, CueTiming> = {};
  const cueOrder: string[] = [];

  for (let i = 0; i < segments.length; i++) {
    const seg = segments[i];
    const mappedStart = Math.min(
      alignLen - 1,
      Math.max(0, Math.round(seg.startChar * scale))
    );
    const mappedEnd = Math.min(
      alignLen - 1,
      Math.max(mappedStart, Math.round(seg.endChar * scale) - 1)
    );

    const startSec =
      i === 0
        ? 0
        : alignment.character_start_times_seconds[mappedStart] ??
          alignment.character_end_times_seconds[Math.max(0, mappedStart - 1)] ??
          0;
    const endSec =
      alignment.character_end_times_seconds[mappedEnd] ?? startSec + 1.5;

    cues[seg.id] = {
      id: seg.id,
      text: seg.text,
      startSec: Number(startSec.toFixed(3)),
      endSec: Number(endSec.toFixed(3)),
      startFrame: Math.round(startSec * fps),
      endFrame: Math.max(
        Math.round(startSec * fps) + 1,
        Math.round(endSec * fps)
      ),
    };
    cueOrder.push(seg.id);
  }

  const lastAudioSec =
    alignment.character_end_times_seconds[
      alignment.character_end_times_seconds.length - 1
    ] ?? 10;
  const totalSec = Number((lastAudioSec + 0.7).toFixed(3));

  const manifest: TimingsManifest = {
    id: options.id,
    fps,
    durationSeconds: totalSec,
    durationInFrames: Math.max(fps, Math.ceil(totalSec * fps)),
    audioFile: audioRelPath,
    voiceId,
    modelId,
    generatedAt: new Date().toISOString(),
    mode: 'elevenlabs',
    cues,
    cueOrder,
    words: extractWordsFromAlignment(alignment, fps),
  };

  await fs.writeFile(timingsPath, JSON.stringify(manifest, null, 2), 'utf8');

  return {
    timings: manifest,
    audioBytesWritten: audioBuffer.length,
  };
}
