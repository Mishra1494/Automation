'use client';

import { Player, type PlayerRef } from '@remotion/player';
import {
  Check,
  Clock,
  Copy,
  Download,
  Film,
  KeyRound,
  Mic,
  Play,
  RefreshCw,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { CompositionMetadataSummary, TimingsManifest } from '@/lib/types';
import { COMPOSITION_REGISTRY } from '@/remotion/registry';

const VOICE_PRESETS = [
  { id: 'hi-IN-MadhurNeural', label: 'Madhur — Indian Male Hindi/Hinglish (FREE)', provider: 'edge' as const },
  { id: 'en-IN-PrabhatNeural', label: 'Prabhat — Indian Male English (FREE)', provider: 'edge' as const },
  { id: 'hi-IN-SwaraNeural', label: 'Swara — Indian Female Hindi (FREE)', provider: 'edge' as const },
  { id: 'en-IN-NeerjaExpressiveNeural', label: 'Neerja — Indian Female Expressive (FREE)', provider: 'edge' as const },
  { id: 'EXAVITQu4vr4xnSDxMaL', label: 'Sarah (ElevenLabs)', provider: 'elevenlabs' as const },
  { id: '21m00Tcm4TlvDq8ikWAM', label: 'Rachel (ElevenLabs)', provider: 'elevenlabs' as const },
  { id: 'nPczCjzI2devNBz1zQrb', label: 'Brian (ElevenLabs Male)', provider: 'elevenlabs' as const },
  { id: 'pNInz6obpgDQGcFmaJgB', label: 'Adam (ElevenLabs Male)', provider: 'elevenlabs' as const },
];

export function StudioClient({
  initialCompositions,
  initialHasEnvKey,
}: {
  initialCompositions: CompositionMetadataSummary[];
  initialHasEnvKey: boolean;
}) {
  const playerRef = useRef<PlayerRef>(null);

  const [compositions, setCompositions] =
    useState<CompositionMetadataSummary[]>(initialCompositions);
  const [hasEnvKey, setHasEnvKey] = useState(initialHasEnvKey);
  const [selectedId, setSelectedId] = useState<string>(
    initialCompositions[0]?.id ?? 'xml-vs-json'
  );

  const [scriptDraft, setScriptDraft] = useState<string>(
    initialCompositions[0]?.narrationScript ?? ''
  );
  const [voiceId, setVoiceId] = useState<string>(VOICE_PRESETS[0].id);
  const [apiKeyInput, setApiKeyInput] = useState<string>('');
  const [topicPrompt, setTopicPrompt] = useState<string>(
    'Explain Docker vs Virtual Machines in a 35s vertical explainer'
  );
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  const [isGeneratingTts, setIsGeneratingTts] = useState(false);
  const [isRendering, setIsRendering] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(
    initialCompositions[0]?.hasRenderedMp4
      ? `/api/render?id=${encodeURIComponent(initialCompositions[0].id)}`
      : null
  );

  const selectedMeta = useMemo(
    () => compositions.find((c) => c.id === selectedId) ?? compositions[0],
    [compositions, selectedId]
  );

  const selectedRegistry = useMemo(
    () =>
      COMPOSITION_REGISTRY.find((c) => c.id === selectedId) ??
      COMPOSITION_REGISTRY[0],
    [selectedId]
  );

  const refreshCompositions = useCallback(async (preserveSelection?: string) => {
    const res = await fetch('/api/compositions', { cache: 'no-store' });
    if (!res.ok) return;
    const data = (await res.json()) as {
      hasEnvElevenLabsKey: boolean;
      compositions: CompositionMetadataSummary[];
    };
    setHasEnvKey(data.hasEnvElevenLabsKey);
    setCompositions(data.compositions);
    const targetId = preserveSelection ?? selectedId;
    const found = data.compositions.find((c) => c.id === targetId);
    if (found) {
      setDownloadUrl(
        found.hasRenderedMp4 ? `/api/render?id=${encodeURIComponent(found.id)}` : null
      );
    }
  }, [selectedId]);

  useEffect(() => {
    if (selectedMeta) {
      setScriptDraft(selectedMeta.narrationScript);
      setDownloadUrl(
        selectedMeta.hasRenderedMp4
          ? `/api/render?id=${encodeURIComponent(selectedMeta.id)}`
          : null
      );
      setErrorMessage(null);
      setStatusMessage(null);
    }
  }, [selectedId]); // eslint-disable-line react-hooks/exhaustive-deps

  const activeTimings: TimingsManifest | undefined = useMemo(() => {
    if (!selectedMeta || !selectedRegistry) return undefined;
    return {
      ...selectedRegistry.timings,
      durationInFrames: selectedMeta.durationInFrames,
      durationSeconds: selectedMeta.durationSeconds,
      fps: selectedMeta.fps,
      audioFile: selectedMeta.audioFile,
      mode: selectedMeta.voiceMode,
      cues: selectedMeta.cues,
      cueOrder: selectedMeta.cueOrder,
    };
  }, [selectedMeta, selectedRegistry]);

  const playerInputProps = useMemo(() => {
    if (!selectedRegistry || !activeTimings) return {};
    return {
      ...selectedRegistry.defaultProps,
      timings: activeTimings,
    };
  }, [selectedRegistry, activeTimings]);

  async function handleGenerateTts(dryRun: boolean) {
    if (!selectedMeta) return;
    setErrorMessage(null);
    setStatusMessage(
      dryRun
        ? 'Recalculating cue frame timings...'
        : 'Generating ElevenLabs voiceover & alignment timestamps...'
    );
    setIsGeneratingTts(true);

    try {
      const selectedPreset = VOICE_PRESETS.find((v) => v.id === voiceId);
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: selectedMeta.id,
          script: scriptDraft,
          provider: selectedPreset?.provider ?? (voiceId.includes('Neural') ? 'edge' : 'elevenlabs'),
          voiceId,
          apiKey: apiKeyInput.trim() || undefined,
          dryRun,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Voice generation failed');
      }

      await refreshCompositions(selectedMeta.id);
      setStatusMessage(
        dryRun
          ? `Updated estimated timings (${data.timings.durationSeconds}s / ${data.timings.durationInFrames} frames).`
          : `ElevenLabs voiceover synced! (${data.timings.durationSeconds}s / ${data.timings.durationInFrames} frames)`
      );
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'TTS request failed');
      setStatusMessage(null);
    } finally {
      setIsGeneratingTts(false);
    }
  }

  async function handleRenderMp4() {
    if (!selectedMeta) return;
    setErrorMessage(null);
    setStatusMessage('Bundling & rendering 1080×1920 MP4 via Remotion...');
    setIsRendering(true);

    try {
      const res = await fetch('/api/render', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: selectedMeta.id }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Render failed');
      }
      setDownloadUrl(data.downloadUrl);
      const mb = (data.fileSizeBytes / (1024 * 1024)).toFixed(2);
      const sec = (data.durationMs / 1000).toFixed(1);
      setStatusMessage(`Rendered ${selectedMeta.id}.mp4 (${mb} MB) in ${sec}s.`);
      await refreshCompositions(selectedMeta.id);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Render failed');
      setStatusMessage(null);
    } finally {
      setIsRendering(false);
    }
  }

  function handleCopyAgentPrompt() {
    const full = `Use the remotion-explainer skill to create a new video composition for: "${topicPrompt}". Generate the ElevenLabs voiceover (or dry-run timings if no key), write the Remotion TSX composition, register it in src/remotion/registry.ts, and verify it builds cleanly.`;
    navigator.clipboard.writeText(full);
    setCopiedPrompt(true);
    setTimeout(() => setCopiedPrompt(false), 1800);
  }

  function seekToFrame(frame: number) {
    playerRef.current?.seekTo(frame);
    playerRef.current?.play();
  }

  return (
    <div className="min-h-screen bg-[#050911] text-slate-100">
      {/* Top Navbar */}
      <header className="border-b border-slate-800/80 bg-slate-950/70 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500/25 to-purple-500/25 ring-1 ring-cyan-400/40">
              <Film className="h-5 w-5 text-cyan-300" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-white">
                MotionLab Studio
              </h1>
              <p className="text-xs text-slate-400">
                Antigravity Skill + ElevenLabs Timestamps + Remotion Renderer
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-medium ring-1 ${
                hasEnvKey || apiKeyInput.trim()
                  ? 'bg-emerald-500/10 text-emerald-300 ring-emerald-500/30'
                  : 'bg-amber-500/10 text-amber-300 ring-amber-500/30'
              }`}
            >
              <KeyRound className="h-3.5 w-3.5" />
              {hasEnvKey
                ? 'ElevenLabs .env.local ready'
                : apiKeyInput.trim()
                  ? 'ElevenLabs session key set'
                  : 'ElevenLabs key not set (dry-run ready)'}
            </span>

            <button
              onClick={() => refreshCompositions()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 font-medium text-slate-300 ring-1 ring-slate-700 hover:bg-slate-800"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Refresh Registry
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-6 py-6 lg:grid-cols-12">
        {/* LEFT COLUMN: Compositions + Antigravity Prompt + Script & ElevenLabs */}
        <div className="space-y-6 lg:col-span-7">
          {/* Prompt-to-Code Agent Workflow Banner */}
          <section className="rounded-2xl border border-cyan-500/25 bg-gradient-to-br from-slate-900/90 via-slate-900/70 to-cyan-950/30 p-5">
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-cyan-300">
              <Sparkles className="h-4 w-4" />
              Create New Video via Antigravity Skill
            </div>
            <p className="mb-3 text-xs leading-relaxed text-slate-300">
              Describe your next video below, copy the prompt, and send it in Antigravity chat.
              Antigravity uses <code className="rounded bg-slate-800 px-1.5 py-0.5 text-cyan-200">.agents/skills/remotion-explainer/SKILL.md</code> to write custom Remotion TSX, sync ElevenLabs audio, and add it here automatically.
            </p>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                value={topicPrompt}
                onChange={(e) => setTopicPrompt(e.target.value)}
                placeholder="e.g., Explain REST vs GraphQL in 35s"
                className="flex-1 rounded-xl border border-slate-700/80 bg-slate-950/80 px-3.5 py-2 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
              />
              <button
                onClick={handleCopyAgentPrompt}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-500/20 px-4 py-2 text-xs font-semibold text-cyan-200 ring-1 ring-cyan-400/40 hover:bg-cyan-500/30"
              >
                {copiedPrompt ? (
                  <>
                    <Check className="h-4 w-4 text-emerald-300" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    Copy Agent Prompt
                  </>
                )}
              </button>
            </div>
          </section>

          {/* Compositions Library */}
          <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-300">
                Video Compositions ({compositions.length})
              </h2>
              <span className="text-xs text-slate-500">1080×1920 • 30fps</span>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {compositions.map((comp) => {
                const active = comp.id === selectedId;
                return (
                  <button
                    key={comp.id}
                    onClick={() => setSelectedId(comp.id)}
                    className={`flex flex-col items-start rounded-xl border p-4 text-left transition ${
                      active
                        ? 'border-cyan-400/70 bg-cyan-950/25 shadow-[0_0_24px_rgba(34,211,238,0.12)]'
                        : 'border-slate-800 bg-slate-950/60 hover:border-slate-700'
                    }`}
                  >
                    <div className="mb-1 flex w-full items-center justify-between gap-2">
                      <span className="font-semibold text-white">{comp.title}</span>
                      <span className="rounded-md bg-slate-800 px-2 py-0.5 text-[11px] font-mono text-slate-300">
                        {comp.durationSeconds.toFixed(1)}s
                      </span>
                    </div>
                    <p className="mb-3 line-clamp-2 text-xs text-slate-400">
                      {comp.description}
                    </p>
                    <div className="flex items-center gap-2 text-[11px]">
                      {comp.audioFile ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-emerald-300">
                          <Volume2 className="h-3 w-3" />{' '}
                          {comp.voiceMode === 'edge-tts' ? 'Free Indian TTS' : 'ElevenLabs Audio'}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-slate-800 px-2 py-0.5 text-slate-400">
                          <VolumeX className="h-3 w-3" /> Silent Preview
                        </span>
                      )}
                      <span className="rounded-full bg-slate-800/80 px-2 py-0.5 text-slate-400">
                        {comp.cueOrder.length} cues
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Narration Script + ElevenLabs Voiceover Generator */}
          {selectedMeta && (
            <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-slate-300">
                  <Mic className="h-4 w-4 text-purple-400" />
                  ElevenLabs Voice & Cue Script
                </h2>
                <span className="text-xs text-slate-400">
                  Use <code className="text-purple-300">[[cue:id]]</code> tags to lock animations to speech
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-400">
                    Voice Preset
                  </label>
                  <select
                    value={voiceId}
                    onChange={(e) => setVoiceId(e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-purple-400 focus:outline-none"
                  >
                    {VOICE_PRESETS.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-400">
                    ElevenLabs API Key {hasEnvKey ? '(optional override)' : '(required for audio)'}
                  </label>
                  <input
                    type="password"
                    value={apiKeyInput}
                    onChange={(e) => setApiKeyInput(e.target.value)}
                    placeholder={hasEnvKey ? 'Using .env.local key' : 'xi-...'}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-purple-400 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-400">
                  Narration Script
                </label>
                <textarea
                  rows={6}
                  value={scriptDraft}
                  onChange={(e) => setScriptDraft(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3 font-mono text-xs leading-relaxed text-slate-200 focus:border-purple-400 focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  disabled={isGeneratingTts}
                  onClick={() => handleGenerateTts(false)}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-600 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-purple-950/40 hover:brightness-110 disabled:opacity-50"
                >
                  <Mic className="h-4 w-4" />
                  {isGeneratingTts ? 'Syncing Voice...' : 'Generate Voiceover'}
                </button>

                <button
                  disabled={isGeneratingTts}
                  onClick={() => handleGenerateTts(true)}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-xs font-medium text-slate-300 hover:bg-slate-800 disabled:opacity-50"
                >
                  <Clock className="h-4 w-4" />
                  Recalculate Dry-Run Timings
                </button>
              </div>

              {/* Synced Cue Timeline */}
              <div>
                <div className="mb-2 text-xs font-medium text-slate-400">
                  Synced Cue Timeline (click a cue to jump in Player)
                </div>
                <div className="max-h-52 space-y-1.5 overflow-y-auto pr-1">
                  {selectedMeta.cueOrder.map((cueId) => {
                    const cue = selectedMeta.cues[cueId];
                    if (!cue) return null;
                    return (
                      <button
                        key={cueId}
                        onClick={() => seekToFrame(cue.startFrame)}
                        className="flex w-full items-start justify-between gap-3 rounded-lg border border-slate-800/80 bg-slate-950/70 px-3 py-2 text-left text-xs hover:border-cyan-500/40 hover:bg-slate-900"
                      >
                        <div className="flex items-start gap-2">
                          <Play className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-400" />
                          <div>
                            <span className="font-mono font-semibold text-cyan-300">
                              {cue.id}
                            </span>
                            <p className="text-slate-400">{cue.text}</p>
                          </div>
                        </div>
                        <span className="shrink-0 font-mono text-[11px] text-slate-400">
                          {cue.startSec.toFixed(1)}s–{cue.endSec.toFixed(1)}s (f{cue.startFrame})
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>
          )}
        </div>

        {/* RIGHT COLUMN: Live 9:16 @remotion/player & MP4 Export */}
        <div className="space-y-4 lg:col-span-5">
          <div className="sticky top-6 rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold text-white">
                  Live Remotion Preview
                </h2>
                <p className="text-xs text-slate-400">
                  {selectedMeta?.title} • {selectedMeta?.durationInFrames} frames @{' '}
                  {selectedMeta?.fps}fps
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  disabled={isRendering || !selectedMeta}
                  onClick={handleRenderMp4}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400 disabled:opacity-50"
                >
                  <Film className="h-4 w-4" />
                  {isRendering ? 'Rendering MP4...' : 'Export MP4'}
                </button>
              </div>
            </div>

            {statusMessage && (
              <div className="mb-3 rounded-xl border border-cyan-500/30 bg-cyan-950/30 px-3.5 py-2.5 text-xs text-cyan-200">
                {statusMessage}
              </div>
            )}

            {errorMessage && (
              <div className="mb-3 rounded-xl border border-rose-500/40 bg-rose-950/40 px-3.5 py-2.5 text-xs text-rose-200">
                {errorMessage}
              </div>
            )}

            {downloadUrl && (
              <a
                href={downloadUrl}
                className="mb-4 flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-4 py-2.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25"
              >
                <Download className="h-4 w-4" />
                Download Rendered MP4 ({selectedMeta?.id}.mp4)
              </a>
            )}

            {/* Portrait 9:16 Player Frame */}
            <div className="mx-auto w-full max-w-[360px] overflow-hidden rounded-2xl border border-slate-700/80 bg-black shadow-2xl">
              {selectedRegistry && selectedMeta && (
                <Player
                  ref={playerRef}
                  component={selectedRegistry.component}
                  inputProps={playerInputProps}
                  durationInFrames={Math.max(30, selectedMeta.durationInFrames)}
                  fps={selectedMeta.fps}
                  compositionWidth={selectedMeta.width}
                  compositionHeight={selectedMeta.height}
                  style={{
                    width: '100%',
                    aspectRatio: '9 / 16',
                  }}
                  controls
                  loop
                />
              )}
            </div>

            {selectedMeta?.audioFile && (
              <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950/80 p-3">
                <div className="mb-2 flex items-center justify-between text-xs">
                  <span className="font-mono text-slate-300">
                    public/{selectedMeta.audioFile}
                  </span>
                  <a
                    href={`/${selectedMeta.audioFile}`}
                    download={`${selectedMeta.id}.mp3`}
                    className="font-semibold text-cyan-300 hover:text-cyan-200"
                  >
                    Download MP3
                  </a>
                </div>
                <audio
                  key={selectedMeta.audioFile}
                  controls
                  src={`/${selectedMeta.audioFile}`}
                  className="h-9 w-full"
                />
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
