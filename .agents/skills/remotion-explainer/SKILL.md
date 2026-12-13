---
name: remotion-explainer
description: >-
  Use this skill whenever the user asks to create, generate, or edit a motion-graphics
  explainer video in this project using Remotion and ElevenLabs voiceovers. Guides
  scripting with cue markers, ElevenLabs timestamp alignment, deterministic Remotion TSX
  composition authoring, and registry registration.
---

# Remotion + ElevenLabs Explainer Video Workflow

Follow this exact procedure whenever generating a new vertical (`1080x1920`, `30fps`) explainer video from a user prompt.

## 1. Plan the Narrative & Cue Script

Break the topic into **3 focused scenes** (total 25–45 seconds, ~65–115 words):
1. `01 / 03 • KNOWLEDGE LAB` — Introduce the two concepts or core idea (`NeonIconCard` stack).
2. `02 / 03 • DISCOVERY LAB` — Concrete side-by-side comparison (`CodeComparePanel` with highlighted lines, or custom SVG diagram).
3. `03 / 03 • CONCEPT LAB` — Key trade-offs & takeaway (`NeonIconCard` or `ConceptCard` stack).

Write the narration using `[[cue:cue_id]]` markers before every visual beat or highlight:

```text
[[cue:s1_a]] ...
[[cue:s1_b]] ...
[[cue:s2_left]] ...
[[cue:s2_right]] ...
[[cue:s2_highlight]] ...
[[cue:s3_a]] ...
[[cue:s3_b]] ...
```

## 2. Generate Voiceover & Exact Frame Timings

Run the TTS alignment script (creates `src/remotion/timings/<slug>.timings.json` and `public/audio/<slug>.mp3`):

- **Free Indian Male Hindi/Hinglish (`hi-IN-MadhurNeural` via Edge TTS — 100% free, unlimited):**
  Write Hindi words in Devanagari + English tech terms in `--scriptFile` for natural Indian pronunciation, and pass `--captionFile` with Romanized Hinglish if Romanized captions are desired:
  ```bash
  npx tsx scripts/generate-tts.ts --id <slug> --provider edge --voice hi-IN-MadhurNeural --rate "+10%" --scriptFile <hindi-speech.txt> --captionFile <hinglish-captions.txt>
  ```
- **ElevenLabs (when API credits are available):**
  ```bash
  npx tsx scripts/generate-tts.ts --id <slug> --provider elevenlabs --script "<your cue script>"
  ```

Or pass `--dry-run` explicitly if testing without generating audio. Always inspect the generated `src/remotion/timings/<slug>.timings.json` so you know the exact `startFrame` / `endFrame` for every cue.

## 3. Write the Remotion Composition

Create `src/remotion/compositions/<PascalName>Video.tsx`:
- Read [design-system.md](./references/design-system.md) for the exact layout tokens, component props, and animation rules.
- **Relative imports only** inside `src/remotion/` (never `@/` aliases) so `@remotion/bundler` and `remotion studio` resolve cleanly.
- **No CSS transitions or `requestAnimationFrame`**. Drive all motion via `useCurrentFrame()`, `spring()`, and `interpolate()`.
- Drive `<Sequence from={...} durationInFrames={...}>`, card entrances, tab switches, and code highlights directly from `timings.cues[cueId].startFrame`.
- Include `<AudioTrack audioFile={timings.audioFile} />` at the root of the composition.

## 4. Register in `src/remotion/metadata.ts` & `src/remotion/registry.ts`

1. Add the composition's metadata entry (prompt, `narrationScript`, `timings`, `defaultProps`) to `COMPOSITION_METADATA` in `src/remotion/metadata.ts` (keep `metadata.ts` free of React/Remotion imports so Next.js Server Components can read it).
2. Import your new TSX component in `src/remotion/registry.ts` and add it to `COMPONENT_MAP`.

## 5. Verify

1. Run `npx tsc --noEmit` to ensure zero TypeScript errors.
2. Confirm the Next.js Studio UI (`/api/compositions`) and Remotion CLI (`npx remotion compositions src/remotion/index.ts`) both list `<slug>`.
3. If requested by the user, render the final video with `npx remotion render src/remotion/index.ts <slug> out/<slug>.mp4`.
