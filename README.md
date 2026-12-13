# MotionLab Studio

Prompt-driven 9:16 motion-graphics explainer studio built with **Next.js**, **Remotion**, **ElevenLabs (`/with-timestamps`)**, and an **Antigravity Skill**.

## Setup

1. Copy `.env.example` to `.env.local` and set your ElevenLabs API key:
   ```env
   ELEVENLABS_API_KEY=your_key_here
   ELEVENLABS_VOICE_ID=EXAVITQu4vr4xnSDxMaL
   ```
2. Start the web studio:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

## Creating Videos with Antigravity + the Skill

The workspace skill at `.agents/skills/remotion-explainer/SKILL.md` teaches Antigravity how to turn your prompt into a synced Remotion video:
1. Ask Antigravity in chat: *"Use the remotion-explainer skill to create a video explaining Docker vs VMs."*
2. Antigravity writes a `[[cue:...]]` narration script and runs `scripts/generate-tts.ts` to generate the ElevenLabs MP3 + `src/remotion/timings/<id>.timings.json`.
3. Antigravity writes a Remotion TSX composition in `src/remotion/compositions/` and registers it in `src/remotion/registry.ts`.
4. Preview live in the web studio (`@remotion/player`) and click **Export MP4** (`/api/render`).
