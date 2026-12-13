# MotionLab Design System & Component Reference

## Canvas Specs
- **Resolution:** `1080 × 1920` (9:16 portrait)
- **Frame Rate:** `30 fps`
- **Background:** `#050911` with ambient radial glow (`teal`, `cyan`, `purple`, `emerald`, or `amber`)

## Reusable Primitives (`src/remotion/components/`)

1. **`SceneShell`**
   - Props: `badgeText`, `title`, `glowTone`, `leftTabLabel`, `rightTabLabel`, `activeTab` (`'left' | 'right'`), `insightText`, `globalProgress` (`frame / durationInFrames`), `sceneStartFrame` (`0` inside `<Sequence>`).
   - Provides the top pill badge, bold 80px title, center stage flex container, bottom dual-tab indicator, `💡` insight bar, and bottom gradient progress bar.

2. **`NeonIconCard`**
   - Props: `label`, `accent` (`'cyan' | 'pink' | 'purple' | 'amber'`), `enterFrame`, `emphasized`, `scale`, `iconType` (`'document' | 'code' | 'database' | 'server'`).
   - Best for Scene 1 and Scene 3 visual anchors.

3. **`CodeComparePanel`**
   - Props: `left` and `right` objects (`label`, `lines`, `highlightLineIndices`, `enterFrame`, `highlightFrame`).
   - Renders side-by-side glassmorphic code cards with timed amber spotlight boxes over matching lines.

4. **`ConceptCard`**
   - Props: `heading`, `body`, `accent`, `enterFrame`.
   - Best for non-code conceptual comparisons or takeaway bullets.

5. **`AudioTrack`**
   - Props: `audioFile` (`timings.audioFile`). Safely skips rendering `<Audio />` when `null`.

## Remotion Animation Rules
- Always clamp `interpolate(..., { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })`.
- Remember that inside a `<Sequence from={s}>`, `useCurrentFrame()` returns **local frames** starting at `0`. Subtract `s` when converting global `timings.cues[id].startFrame` to local `enterFrame` / `highlightFrame`.
- Compute `globalProgress` outside `<Sequence>` (or pass parent `frame / durationInFrames`) so the bottom progress bar moves smoothly from `0%` to `100%` across the entire video.
