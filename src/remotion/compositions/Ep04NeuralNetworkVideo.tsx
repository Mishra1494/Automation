import React, { useMemo } from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import type { TimingsManifest, WordTiming } from '../../lib/types';
import { AudioTrack } from '../components/AudioTrack';

export interface Ep04NeuralNetworkProps {
  timings: TimingsManifest;
}

const C = {
  bg: '#060A12',
  card: '#0C1324',
  cardBorder: 'rgba(56, 189, 248, 0.24)',
  white: '#F8FAFC',
  muted: '#94A3B8',
  footer: '#64748B',
  cyan: '#38BDF8',
  amber: '#F59E0B',
  green: '#10B981',
  red: '#EF4444',
  indigo: '#6366F1',
} as const;

const CLAMP = {
  extrapolateLeft: 'clamp' as const,
  extrapolateRight: 'clamp' as const,
};

const EASE_OUT = Easing.out(Easing.cubic);

function findWordFrame(
  words: WordTiming[],
  pattern: RegExp,
  minFrame: number,
  fallback: number
): number {
  const found = words.find(
    (w) => w.startFrame >= minFrame && pattern.test(w.word)
  );
  return found ? found.startFrame : fallback;
}

const SfxTrigger: React.FC<{
  frames: number[];
  src: string;
  volume: number;
  duration?: number;
}> = ({ frames, src, volume, duration = 12 }) => (
  <>
    {frames.map((at, idx) => (
      <Sequence
        key={`${src}-${at}-${idx}`}
        from={Math.max(0, Math.round(at))}
        durationInFrames={duration}
      >
        <Audio src={staticFile(src)} volume={volume} />
      </Sequence>
    ))}
  </>
);

const EyebrowHeader: React.FC<{
  eyebrow: string;
  headline: React.ReactNode;
  eyebrowColor?: string;
}> = ({ eyebrow, headline, eyebrowColor = C.muted }) => {
  const frame = useCurrentFrame();
  const enter = interpolate(frame, [0, 9], [0, 1], { ...CLAMP, easing: EASE_OUT });
  return (
    <div
      style={{
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 12,
        opacity: enter,
        transform: `translateY(${interpolate(enter, [0, 1], [12, 0], CLAMP)}px)`,
        textAlign: 'center',
      }}
    >
      <span
        style={{
          fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
          fontSize: 22,
          fontWeight: 800,
          letterSpacing: '0.16em',
          color: eyebrowColor,
        }}
      >
        {eyebrow}
      </span>
      <div
        style={{
          fontSize: 62,
          fontWeight: 900,
          lineHeight: 1.08,
          letterSpacing: '-0.03em',
          color: C.white,
        }}
      >
        {headline}
      </div>
    </div>
  );
};

const GlassCard: React.FC<{
  children: React.ReactNode;
  borderColor?: string;
  bg?: string;
  padding?: string;
  style?: React.CSSProperties;
}> = ({
  children,
  borderColor = C.cardBorder,
  bg = C.card,
  padding = '24px',
  style,
}) => (
  <div
    style={{
      width: '100%',
      backgroundColor: bg,
      border: `1.5px solid ${borderColor}`,
      borderRadius: 22,
      padding,
      boxShadow: `0 18px 44px rgba(0, 0, 0, 0.45), 0 0 24px ${borderColor}`,
      ...style,
    }}
  >
    {children}
  </div>
);

/* -------------------------------------------------------------------------- */
/* SHARED 4-LAYER NEURAL NETWORK GRAPH (3 -> 4 -> 4 -> 1)                     */
/* -------------------------------------------------------------------------- */
const NN_LAYERS = [
  { x: 110, ys: [90, 175, 260] },
  { x: 315, ys: [52, 134, 216, 298] },
  { x: 520, ys: [52, 134, 216, 298] },
  { x: 725, ys: [175] },
];

const NeuralNetGraph: React.FC<{
  frame: number;
  direction: 'forward' | 'backward';
  color: string;
  height?: number;
}> = ({ frame, direction, color, height = 350 }) => {
  const cycle = (frame % 45) / 45;
  const activeLayer = direction === 'forward' ? cycle * 3 : (1 - cycle) * 3;

  return (
    <svg viewBox="0 0 835 350" style={{ width: '100%', height }}>
      {/* Edges */}
      {NN_LAYERS.slice(0, -1).map((layer, lIdx) => {
        const next = NN_LAYERS[lIdx + 1];
        const edgeMid = lIdx + 0.5;
        const dist = Math.abs(activeLayer - edgeMid);
        const lit = Math.max(0, 1 - dist * 1.15);
        return layer.ys.map((y1, i) =>
          next.ys.map((y2, j) => {
            const dotT =
              direction === 'forward'
                ? Math.max(0, Math.min(1, activeLayer - lIdx))
                : Math.max(0, Math.min(1, lIdx + 1 - activeLayer));
            const dx = layer.x + (next.x - layer.x) * (direction === 'forward' ? dotT : 1 - dotT);
            const dy = y1 + (y2 - y1) * (direction === 'forward' ? dotT : 1 - dotT);
            const showDot = lit > 0.35 && (i + j) % 3 === 0;
            return (
              <g key={`${lIdx}-${i}-${j}`}>
                <line
                  x1={layer.x}
                  y1={y1}
                  x2={next.x}
                  y2={y2}
                  stroke={color}
                  strokeWidth={1.4 + lit * 1.6}
                  opacity={0.18 + lit * 0.55}
                />
                {showDot && <circle cx={dx} cy={dy} r={4.5} fill={color} opacity={0.95} />}
              </g>
            );
          })
        );
      })}

      {/* Nodes */}
      {NN_LAYERS.map((layer, lIdx) => {
        const nodeDist = Math.abs(activeLayer - lIdx);
        const nodeLit = Math.max(0, 1 - nodeDist * 1.1);
        return layer.ys.map((y, idx) => (
          <g key={`${lIdx}-${idx}`}>
            <circle
              cx={layer.x}
              cy={y}
              r={24}
              fill={`${color}18`}
              stroke={color}
              strokeWidth={1.6 + nodeLit * 2}
              opacity={0.35 + nodeLit * 0.65}
            />
            <circle cx={layer.x} cy={y} r={8.5} fill={nodeLit > 0.4 ? color : '#1E293B'} stroke={color} strokeWidth={2.5} />
          </g>
        ));
      })}
    </svg>
  );
};

/* -------------------------------------------------------------------------- */
/* KARAOKE SUBTITLES                                                          */
/* -------------------------------------------------------------------------- */
interface SubtitlePage {
  words: WordTiming[];
  startFrame: number;
  endFrame: number;
}

function buildSubtitlePages(words: WordTiming[]): SubtitlePage[] {
  const pages: SubtitlePage[] = [];
  for (let i = 0; i < words.length; i += 4) {
    const slice = words.slice(i, i + 4);
    if (slice.length === 0) continue;
    pages.push({
      words: slice,
      startFrame: slice[0].startFrame,
      endFrame: slice[slice.length - 1].endFrame,
    });
  }
  return pages;
}

function getKeywordColor(rawWord: string): string | null {
  const clean = rawWord.toLowerCase().replace(/[^a-z0-9]/g, '');
  if (
    ['neural', 'network', 'networks', 'deep', 'learning', 'forward', 'pass', 'prediction', 'predictions', 'predict', 'predicts', '50', '55', 'mlexplainer'].includes(clean)
  ) {
    return C.cyan;
  }
  if (
    ['weights', 'biases', 'neurons', 'backpropagation', 'chain', 'rule', 'gradient', 'gradients', 'descent', 'rate', '1200', '3', 'update'].includes(clean)
  ) {
    return C.amber;
  }
  if (['actual', '60', 'improve', 'better', 'parameters', 'lower'].includes(clean)) {
    return C.green;
  }
  if (['loss', 'wrong', 'error', 'errors', 'mistakes', '10lakh', 'difference', 'high'].includes(clean)) {
    return C.red;
  }
  return null;
}

/* -------------------------------------------------------------------------- */
/* SCENE 1: INTERVIEW HOOK (0:00 - 0:14)                                      */
/* -------------------------------------------------------------------------- */
const Scene1Hook: React.FC<{ calloutAt: number }> = ({ calloutAt }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const graphPop = spring({ frame, fps, config: { damping: 14, stiffness: 210 } });
  const callPop = spring({
    frame: Math.max(0, frame - calloutAt),
    fps,
    config: { damping: 14, stiffness: 200 },
  });

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 34, alignItems: 'center' }}>
      <SfxTrigger frames={[6, calloutAt]} src="audio/ui-click.wav" volume={0.28} />
      <EyebrowHeader
        eyebrow="THE INTERVIEW"
        headline={
          <>
            HOW DOES A
            <br />
            <span style={{ color: C.cyan }}>NEURAL NETWORK</span>
            <br />
            LEARN?
          </>
        }
      />

      <div
        style={{
          width: '100%',
          opacity: interpolate(graphPop, [0, 1], [0, 1], CLAMP),
          transform: `scale(${interpolate(graphPop, [0, 1], [0.92, 1], CLAMP)})`,
        }}
      >
        <NeuralNetGraph frame={frame} direction="forward" color={C.cyan} height={360} />
      </div>

      <GlassCard
        borderColor={C.amber}
        padding="24px 28px"
        style={{
          width: '86%',
          textAlign: 'center',
          opacity: interpolate(callPop, [0, 1], [0, 1], CLAMP),
          transform: `translateY(${interpolate(callPop, [0, 1], [18, 0], CLAMP)}px)`,
        }}
      >
        <div style={{ fontSize: 34, fontWeight: 900, color: C.amber }}>
          Prediction is easy.
        </div>
        <div style={{ fontSize: 27, fontWeight: 700, color: C.white, marginTop: 6 }}>
          But how does it correct mistakes?
        </div>
      </GlassCard>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 2: REAL-WORLD HOUSE PRICE EXAMPLE                                    */
/* -------------------------------------------------------------------------- */
const Scene2House: React.FC<{ cardsAt: number }> = ({ cardsAt }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const housePop = spring({ frame, fps, config: { damping: 14, stiffness: 190 } });
  const cardsPop = spring({
    frame: Math.max(0, frame - cardsAt),
    fps,
    config: { damping: 14, stiffness: 195 },
  });

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 32, alignItems: 'center' }}>
      <SfxTrigger frames={[12, cardsAt]} src="audio/ui-click.wav" volume={0.28} />
      <EyebrowHeader eyebrow="REAL-WORLD EXAMPLE" headline="Predict a house price" />

      {/* Clean Flat Vector House Icon */}
      <div
        style={{
          opacity: interpolate(housePop, [0, 1], [0, 1], CLAMP),
          transform: `scale(${interpolate(housePop, [0, 1], [0.85, 1], CLAMP)})`,
        }}
      >
        <svg width={200} height={180} viewBox="0 0 200 180">
          <polygon points="100,18 22,82 178,82" fill="#EA580C" />
          <rect x="38" y="82" width="124" height="84" rx="8" fill="#FDE68A" />
          <rect x="82" y="114" width="36" height="52" rx="4" fill="#92400E" />
          <rect x="50" y="96" width="24" height="24" rx="4" fill="#38BDF8" />
          <rect x="126" y="96" width="24" height="24" rx="4" fill="#38BDF8" />
        </svg>
      </div>

      {/* Side-by-Side Feature Cards */}
      <div
        style={{
          width: '100%',
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 22,
          opacity: interpolate(cardsPop, [0, 1], [0, 1], CLAMP),
          transform: `translateY(${interpolate(cardsPop, [0, 1], [22, 0], CLAMP)}px)`,
        }}
      >
        <GlassCard padding="24px" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 21, fontWeight: 800, color: C.muted, letterSpacing: '0.1em' }}>
            AREA
          </div>
          <div style={{ fontSize: 40, fontWeight: 900, color: C.white, marginTop: 8 }}>
            1,200 sq ft
          </div>
        </GlassCard>

        <GlassCard padding="24px" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 21, fontWeight: 800, color: C.muted, letterSpacing: '0.1em' }}>
            BEDROOMS
          </div>
          <div style={{ fontSize: 40, fontWeight: 900, color: C.white, marginTop: 8 }}>
            3 BHK
          </div>
        </GlassCard>
      </div>

      <div
        style={{
          padding: '10px 26px',
          borderRadius: 999,
          backgroundColor: 'rgba(56, 189, 248, 0.14)',
          border: `1.5px solid ${C.cyan}`,
          fontSize: 22,
          fontWeight: 900,
          letterSpacing: '0.1em',
          color: C.cyan,
        }}
      >
        INPUT FEATURES
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 3: STEP 01 — FORWARD PASS                                            */
/* -------------------------------------------------------------------------- */
const Scene3Forward: React.FC<{ counterAt: number }> = ({ counterAt }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const priceVal = Math.round(
    interpolate(frame, [Math.max(10, counterAt - 28), counterAt + 14], [0, 50], {
      ...CLAMP,
      easing: EASE_OUT,
    })
  );
  const boxPop = spring({ frame: Math.max(0, frame - 20), fps, config: { damping: 14 } });

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 26, alignItems: 'center' }}>
      <SfxTrigger frames={[18, counterAt]} src="audio/ui-click.wav" volume={0.3} />
      <EyebrowHeader
        eyebrow="STEP 01 — FORWARD PASS"
        headline={
          <>
            Inputs → <span style={{ color: C.cyan }}>Hidden Layers</span> → Output
          </>
        }
      />

      <NeuralNetGraph frame={frame} direction="forward" color={C.cyan} height={330} />

      {/* Three Small Pill Tags */}
      <div style={{ display: 'flex', gap: 18 }}>
        {['Weights', 'Biases', 'Neurons'].map((tag) => (
          <div
            key={tag}
            style={{
              padding: '10px 24px',
              borderRadius: 999,
              backgroundColor: C.card,
              border: `1.5px solid ${C.cardBorder}`,
              fontSize: 24,
              fontWeight: 800,
              color: C.muted,
            }}
          >
            {tag}
          </div>
        ))}
      </div>

      {/* Animated ₹0L -> ₹50L Readout */}
      <GlassCard
        borderColor={C.cyan}
        padding="24px"
        style={{
          width: '78%',
          textAlign: 'center',
          opacity: interpolate(boxPop, [0, 1], [0, 1], CLAMP),
        }}
      >
        <div style={{ fontSize: 22, fontWeight: 800, color: C.muted, letterSpacing: '0.12em' }}>
          PREDICTED PRICE
        </div>
        <div style={{ fontSize: 72, fontWeight: 900, color: C.cyan, marginTop: 6 }}>
          ₹{priceVal}L
        </div>
      </GlassCard>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 4: STEP 02 — MEASURE THE ERROR (LOSS FUNCTION)                       */
/* -------------------------------------------------------------------------- */
const Scene4Loss: React.FC<{ lossBoxAt: number }> = ({ lossBoxAt }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const topPop = spring({ frame, fps, config: { damping: 14, stiffness: 195 } });
  const diffPop = spring({
    frame: Math.max(0, frame - 42),
    fps,
    config: { damping: 12, stiffness: 215 },
  });
  const lossPop = spring({
    frame: Math.max(0, frame - lossBoxAt),
    fps,
    config: { damping: 14, stiffness: 190 },
  });

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 28, alignItems: 'center' }}>
      <SfxTrigger frames={[42, lossBoxAt]} src="audio/ui-click.wav" volume={0.3} />
      <EyebrowHeader eyebrow="STEP 02 — MEASURE THE ERROR" headline="Prediction vs Reality" />

      <div
        style={{
          width: '100%',
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 24,
          opacity: interpolate(topPop, [0, 1], [0, 1], CLAMP),
        }}
      >
        <GlassCard borderColor={C.cyan} padding="24px" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 21, fontWeight: 800, color: C.muted, letterSpacing: '0.1em' }}>
            PREDICTED
          </div>
          <div style={{ fontSize: 64, fontWeight: 900, color: C.cyan, marginTop: 6 }}>
            ₹50L
          </div>
        </GlassCard>

        <GlassCard borderColor={C.green} padding="24px" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 21, fontWeight: 800, color: C.muted, letterSpacing: '0.1em' }}>
            ACTUAL
          </div>
          <div style={{ fontSize: 64, fontWeight: 900, color: C.green, marginTop: 6 }}>
            ₹60L
          </div>
        </GlassCard>
      </div>

      {/* Dashed Crimson Double-Arrow + ₹10L Difference */}
      <div
        style={{
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 14,
          opacity: interpolate(diffPop, [0, 1], [0, 1], CLAMP),
        }}
      >
        <svg viewBox="0 0 820 40" style={{ width: '100%', height: 40 }}>
          <line x1={30} y1={20} x2={790} y2={20} stroke={C.red} strokeWidth={4} strokeDasharray="12 10" />
          <polyline points="48,10 28,20 48,30" fill="none" stroke={C.red} strokeWidth={4} strokeLinecap="round" />
          <polyline points="772,10 792,20 772,30" fill="none" stroke={C.red} strokeWidth={4} strokeLinecap="round" />
        </svg>
        <div style={{ fontSize: 48, fontWeight: 900, color: C.red }}>
          ₹10L difference
        </div>
      </div>

      <GlassCard
        borderColor="rgba(239, 68, 68, 0.55)"
        padding="24px"
        style={{
          width: '86%',
          textAlign: 'center',
          opacity: interpolate(lossPop, [0, 1], [0, 1], CLAMP),
          transform: `translateY(${interpolate(lossPop, [0, 1], [18, 0], CLAMP)}px)`,
        }}
      >
        <div style={{ fontSize: 36, fontWeight: 900, color: C.white }}>Loss Function</div>
        <div style={{ fontSize: 25, fontWeight: 600, color: C.muted, marginTop: 6 }}>
          Quantifies prediction error
        </div>
      </GlassCard>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 5: STEP 03 — BACKPROPAGATION                                         */
/* -------------------------------------------------------------------------- */
const Scene5Backprop: React.FC<{ chainAt: number }> = ({ chainAt }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cardPop = spring({
    frame: Math.max(0, frame - chainAt),
    fps,
    config: { damping: 14, stiffness: 195 },
  });

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 28, alignItems: 'center' }}>
      <SfxTrigger frames={[12, chainAt]} src="audio/ui-click.wav" volume={0.3} />
      <EyebrowHeader
        eyebrow="STEP 03 — BACKPROPAGATION"
        headline={
          <>
            Trace the error{' '}
            <span style={{ color: C.amber }}>backward</span>
          </>
        }
      />

      <NeuralNetGraph frame={frame} direction="backward" color={C.amber} height={350} />

      <GlassCard
        borderColor={C.amber}
        padding="24px 28px"
        style={{
          width: '88%',
          textAlign: 'center',
          opacity: interpolate(cardPop, [0, 1], [0, 1], CLAMP),
          transform: `translateY(${interpolate(cardPop, [0, 1], [16, 0], CLAMP)}px)`,
        }}
      >
        <div style={{ fontSize: 38, fontWeight: 900, color: C.amber }}>Chain Rule</div>
        <div style={{ fontSize: 26, fontWeight: 600, color: C.white, marginTop: 8 }}>
          Calculate how loss changes with each weight
        </div>
      </GlassCard>

      <div
        style={{
          padding: '10px 26px',
          borderRadius: 999,
          backgroundColor: 'rgba(245, 158, 11, 0.16)',
          border: `1.5px solid ${C.amber}`,
          fontSize: 22,
          fontWeight: 900,
          letterSpacing: '0.12em',
          color: C.amber,
        }}
      >
        GRADIENTS
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 6: STEP 04 — GRADIENT DESCENT                                        */
/* -------------------------------------------------------------------------- */
const Scene6GradientDescent: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  // Exact quadratic Bezier coordinates for M 90 66 Q 360 280 760 272
  const t = interpolate(frame, [10, Math.max(40, durationInFrames - 18)], [0.08, 0.92], {
    ...CLAMP,
    easing: Easing.inOut(Easing.cubic),
  });
  const mt = 1 - t;
  const dotX = mt * mt * 90 + 2 * mt * t * 360 + t * t * 760;
  const dotY = mt * mt * 66 + 2 * mt * t * 280 + t * t * 272;

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 28, alignItems: 'center' }}>
      <SfxTrigger frames={[14]} src="audio/ui-click.wav" volume={0.3} />
      <EyebrowHeader eyebrow="STEP 04 — GRADIENT DESCENT" headline="Update the weights" />

      <GlassCard padding="24px">
        <svg viewBox="0 0 840 310" style={{ width: '100%', height: 300 }}>
          <defs>
            <linearGradient id="lossGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={C.red} />
              <stop offset="50%" stopColor={C.amber} />
              <stop offset="100%" stopColor={C.green} />
            </linearGradient>
          </defs>
          <path
            d="M 90 66 Q 360 280 760 272"
            fill="none"
            stroke="url(#lossGrad)"
            strokeWidth={6}
            strokeLinecap="round"
          />
          <circle cx={dotX} cy={dotY} r={22} fill="rgba(245,158,11,0.28)" />
          <circle cx={dotX} cy={dotY} r={12} fill={C.amber} stroke={C.white} strokeWidth={3} />
        </svg>
      </GlassCard>

      <div style={{ fontSize: 40, fontWeight: 900, color: C.green }}>
        Move toward lower loss
      </div>

      <div
        style={{
          padding: '16px 30px',
          borderRadius: 16,
          backgroundColor: C.card,
          border: `1.5px solid ${C.amber}`,
          fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
          fontSize: 27,
          fontWeight: 800,
          color: C.white,
        }}
      >
        w ← w − learning rate × gradient
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 7: ANOTHER FORWARD PASS & TRAINING LOOP                              */
/* -------------------------------------------------------------------------- */
const Scene7Loop: React.FC<{ loopPartAt: number }> = ({ loopPartAt }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const isLoopBeat = frame >= loopPartAt;
  const subFrame = Math.max(0, frame - loopPartAt);

  const valProg = interpolate(frame, [24, Math.max(54, loopPartAt - 16)], [50, 55], {
    ...CLAMP,
    easing: EASE_OUT,
  });
  const activeStepIdx = Math.floor(subFrame / Math.max(12, (durationInFrames - loopPartAt) / 4)) % 4;
  const cardPop = spring({ frame: subFrame, fps, config: { damping: 15, stiffness: 195 } });

  const steps = [
    '01 FORWARD PASS',
    '02 LOSS CALCULATION',
    '03 BACKPROPAGATION',
    '04 WEIGHT UPDATE',
  ];

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 26, alignItems: 'center' }}>
      <SfxTrigger frames={[40, loopPartAt]} src="audio/ui-click.wav" volume={0.3} />
      <SfxTrigger frames={[42]} src="audio/converge-chime.wav" volume={0.34} duration={20} />

      {!isLoopBeat ? (
        <>
          <EyebrowHeader eyebrow="TRY AGAIN" headline="Another forward pass" />
          <NeuralNetGraph frame={frame} direction="forward" color={C.green} height={330} />
          <GlassCard borderColor={C.green} padding="26px" style={{ width: '88%', textAlign: 'center' }}>
            <div style={{ fontSize: 21, fontWeight: 800, color: C.muted, letterSpacing: '0.1em' }}>
              PREDICTED HOUSE PRICE
            </div>
            <div style={{ fontSize: 58, fontWeight: 900, marginTop: 10 }}>
              <span style={{ color: C.muted }}>₹50L</span>{' '}
              <span style={{ color: C.white }}>→</span>{' '}
              <span style={{ color: C.green }}>₹{Math.round(valProg)}L</span>
            </div>
            <div style={{ fontSize: 24, fontWeight: 600, color: C.muted, marginTop: 8 }}>
              Illustrative improvement after an update
            </div>
          </GlassCard>
        </>
      ) : (
        <>
          <EyebrowHeader
            eyebrow="THE TRAINING LOOP"
            headline={
              <>
                Repeat. <span style={{ color: C.cyan }}>Learn.</span> Improve.
              </>
            }
          />
          <div
            style={{
              width: '100%',
              display: 'flex',
              flexDirection: 'column',
              gap: 16,
              opacity: interpolate(cardPop, [0, 1], [0, 1], CLAMP),
            }}
          >
            {steps.map((label, idx) => {
              const lit = idx === activeStepIdx;
              return (
                <GlassCard
                  key={label}
                  borderColor={lit ? C.cyan : C.cardBorder}
                  bg={lit ? 'rgba(56, 189, 248, 0.16)' : C.card}
                  padding="22px 28px"
                  style={{ textAlign: 'center' }}
                >
                  <span
                    style={{
                      fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
                      fontSize: 32,
                      fontWeight: 900,
                      color: lit ? C.cyan : C.white,
                      letterSpacing: '0.06em',
                    }}
                  >
                    {label}
                  </span>
                </GlassCard>
              );
            })}
          </div>
          <div style={{ fontSize: 25, fontWeight: 600, color: C.muted }}>
            Parameters gradually adjust through training
          </div>
        </>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 8: KEY TAKEAWAY & INTERVIEW CHALLENGE CTA                            */
/* -------------------------------------------------------------------------- */
const Scene8Outro: React.FC<{ challengeAt: number }> = ({ challengeAt }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const isChallenge = frame >= challengeAt;
  const subFrame = Math.max(0, frame - challengeAt);
  const chalPop = spring({ frame: subFrame, fps, config: { damping: 14, stiffness: 195 } });

  // Exact quadratic Bezier oscillation along M 110 70 Q 430 330 750 70
  const oscT = interpolate((subFrame % 42) / 42, [0, 1], [0, Math.PI * 2], CLAMP);
  const u = 0.5 + 0.42 * Math.sin(oscT);
  const mu = 1 - u;
  const oscX = mu * mu * 110 + 2 * mu * u * 430 + u * u * 750;
  const oscY = mu * mu * 70 + 2 * mu * u * 330 + u * u * 70;

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 26, alignItems: 'center' }}>
      <SfxTrigger frames={[8, challengeAt]} src="audio/ui-click.wav" volume={0.3} />
      {!isChallenge ? (
        <>
          <EyebrowHeader
            eyebrow="THE TAKEAWAY"
            headline={
              <>
                NOT MAGIC.
                <br />
                <span style={{ color: C.cyan }}>LEARNING FROM ERRORS.</span>
              </>
            }
          />
          <NeuralNetGraph frame={frame} direction="forward" color={C.cyan} height={330} />
          <GlassCard borderColor={C.cyan} padding="20px 28px" style={{ textAlign: 'center' }}>
            <span style={{ fontSize: 30, fontWeight: 900, color: C.white }}>
              Predict → Compare → Update → Repeat
            </span>
          </GlassCard>
        </>
      ) : (
        <>
          <EyebrowHeader
            eyebrow="INTERVIEW CHALLENGE"
            eyebrowColor={C.amber}
            headline={
              <>
                What if the{' '}
                <span style={{ color: C.cyan }}>LEARNING RATE</span>
                <br />
                is too high?
              </>
            }
          />
          <GlassCard
            borderColor={C.red}
            padding="20px"
            style={{
              opacity: interpolate(chalPop, [0, 1], [0, 1], CLAMP),
              transform: `scale(${interpolate(chalPop, [0, 1], [0.94, 1], CLAMP)})`,
            }}
          >
            <svg viewBox="0 0 860 290" style={{ width: '100%', height: 270 }}>
              <path
                d="M 110 70 Q 430 330 750 70"
                fill="none"
                stroke={C.cyan}
                strokeWidth={5}
                opacity={0.75}
              />
              {/* Wild zig-zag bounce path */}
              <polyline
                points="160,115 690,112 195,90 660,92"
                fill="none"
                stroke={C.red}
                strokeWidth={3.5}
                strokeDasharray="10 8"
              />
              <circle cx={oscX} cy={oscY} r={20} fill="rgba(245,158,11,0.3)" />
              <circle cx={oscX} cy={oscY} r={11} fill={C.amber} stroke={C.white} strokeWidth={3} />
            </svg>
          </GlassCard>

          <div
            style={{
              fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
              fontSize: 27,
              fontWeight: 900,
              color: C.cyan,
              letterSpacing: '0.06em',
              textAlign: 'center',
            }}
          >
            WHAT HAPPENS TO GRADIENT DESCENT?
          </div>

          <div style={{ display: 'flex', gap: 18 }}>
            <div
              style={{
                padding: '14px 26px',
                borderRadius: 999,
                backgroundColor: 'rgba(16, 185, 129, 0.16)',
                border: `2px solid ${C.green}`,
                fontSize: 28,
                fontWeight: 900,
                color: C.green,
              }}
            >
              Comment your answer ↓
            </div>
            <div
              style={{
                padding: '14px 26px',
                borderRadius: 999,
                backgroundColor: 'rgba(56, 189, 248, 0.14)',
                border: `2px solid ${C.cyan}`,
                fontSize: 28,
                fontWeight: 900,
                color: C.cyan,
              }}
            >
              Follow @mlexplainer
            </div>
          </div>
        </>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* MAIN COMPOSITION                                                           */
/* -------------------------------------------------------------------------- */
export const Ep04NeuralNetworkVideo: React.FC<Ep04NeuralNetworkProps> = ({
  timings,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();

  const cues = timings.cues;
  const words = timings.words ?? [];

  const s1 = cues.s1_hook?.startFrame ?? 0;
  const s2 = cues.s2_house?.startFrame ?? 438;
  const s3 = cues.s3_forward?.startFrame ?? 645;
  const s4 = cues.s4_loss?.startFrame ?? 865;
  const s5 = cues.s5_backprop?.startFrame ?? 1123;
  const s6 = cues.s6_gd?.startFrame ?? 1296;
  const s7 = cues.s7_loop?.startFrame ?? 1429;
  const s8 = cues.s8_cta?.startFrame ?? 1802;

  const s1CalloutAt = findWordFrame(words, /^Prediction$/i, s1 + 100, 265);
  const s2CardsAt = findWordFrame(words, /^area$/i, s2, 548);
  const s3CounterAt = findWordFrame(words, /^50$/i, s3, 809);
  const s4LossBoxAt = findWordFrame(words, /^Loss$/i, s4, 993);
  const s5ChainAt = findWordFrame(words, /^Chain$/i, s5, 1160);
  const s7LoopPartAt = findWordFrame(words, /^During$/i, s7, 1529);
  const s8ChallengeAt = findWordFrame(words, /^Now$/i, s8, 1936);

  const subtitlePages = useMemo(() => buildSubtitlePages(words), [words]);
  const activeSub = useMemo(() => {
    const exact = subtitlePages.find(
      (p) => frame >= p.startFrame && frame <= p.endFrame + 6
    );
    if (exact) return exact;
    for (let i = subtitlePages.length - 1; i >= 0; i--) {
      if (frame >= subtitlePages[i].startFrame && frame - subtitlePages[i].endFrame <= 18) {
        return subtitlePages[i];
      }
    }
    return null;
  }, [subtitlePages, frame]);

  const progressPct = interpolate(
    frame,
    [0, Math.max(1, durationInFrames - 1)],
    [0, 100],
    CLAMP
  );
  const curSecStr = String(Math.floor(frame / fps)).padStart(2, '0');
  const totSecStr = String(Math.round(durationInFrames / fps));

  return (
    <AbsoluteFill
      style={{
        backgroundColor: C.bg,
        color: C.white,
        fontFamily:
          'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        overflow: 'hidden',
      }}
    >
      <AudioTrack audioFile={timings.audioFile} />
      <Audio
        loop
        src={staticFile('audio/bg-ambient.wav')}
        volume={(f) =>
          f > durationInFrames - 18
            ? interpolate(
                f,
                [durationInFrames - 18, durationInFrames],
                [0.055, 0],
                CLAMP
              )
            : 0.055
        }
      />
      <SfxTrigger
        frames={[s2, s3, s4, s5, s6, s7, s8]}
        src="audio/whoosh.wav"
        volume={0.2}
        duration={18}
      />

      {/* Ambient Cyan/Indigo Radial Glow */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(circle at 50% 42%, rgba(56, 189, 248, 0.14) 0%, rgba(99, 102, 241, 0.06) 45%, transparent 74%)',
        }}
      />

      {/* Center Watermark */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          pointerEvents: 'none',
          zIndex: 2,
        }}
      >
        <span
          style={{
            fontSize: 48,
            fontWeight: 900,
            letterSpacing: '0.16em',
            color: 'rgba(255, 255, 255, 0.035)',
          }}
        >
          mlexplainer
        </span>
      </div>

      {/* Persistent Top Header */}
      <div
        style={{
          position: 'absolute',
          top: 52,
          left: 48,
          right: 48,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          zIndex: 35,
        }}
      >
        <div style={{ fontSize: 30, fontWeight: 900, letterSpacing: '0.06em' }}>
          <span style={{ color: C.cyan }}>ML</span>
          <span style={{ color: C.white }}>EXPLAINER</span>
        </div>
        <div
          style={{
            padding: '8px 18px',
            borderRadius: 999,
            backgroundColor: C.card,
            border: `1.5px solid ${C.cardBorder}`,
            fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
            fontSize: 21,
            fontWeight: 800,
            color: C.cyan,
            letterSpacing: '0.08em',
          }}
        >
          EP 04 / DL
        </div>
      </div>

      {/* Top Electric-Blue Playback Progress Bar right below Header */}
      <div
        style={{
          position: 'absolute',
          top: 112,
          left: 48,
          right: 48,
          height: 4,
          borderRadius: 999,
          backgroundColor: 'rgba(255, 255, 255, 0.1)',
          zIndex: 35,
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            width: `${progressPct}%`,
            height: '100%',
            backgroundColor: C.cyan,
            boxShadow: `0 0 12px ${C.cyan}`,
          }}
        />
      </div>

      {/* Main Stage */}
      <div
        style={{
          position: 'absolute',
          top: 145,
          bottom: 530,
          left: 48,
          right: 48,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          zIndex: 15,
        }}
      >
        <Sequence from={s1} durationInFrames={Math.max(1, s2 - s1)}>
          <Scene1Hook calloutAt={Math.max(1, s1CalloutAt - s1)} />
        </Sequence>
        <Sequence from={s2} durationInFrames={Math.max(1, s3 - s2)}>
          <Scene2House cardsAt={Math.max(1, s2CardsAt - s2)} />
        </Sequence>
        <Sequence from={s3} durationInFrames={Math.max(1, s4 - s3)}>
          <Scene3Forward counterAt={Math.max(1, s3CounterAt - s3)} />
        </Sequence>
        <Sequence from={s4} durationInFrames={Math.max(1, s5 - s4)}>
          <Scene4Loss lossBoxAt={Math.max(1, s4LossBoxAt - s4)} />
        </Sequence>
        <Sequence from={s5} durationInFrames={Math.max(1, s6 - s5)}>
          <Scene5Backprop chainAt={Math.max(1, s5ChainAt - s5)} />
        </Sequence>
        <Sequence from={s6} durationInFrames={Math.max(1, s7 - s6)}>
          <Scene6GradientDescent />
        </Sequence>
        <Sequence from={s7} durationInFrames={Math.max(1, s8 - s7)}>
          <Scene7Loop loopPartAt={Math.max(1, s7LoopPartAt - s7)} />
        </Sequence>
        <Sequence from={s8} durationInFrames={Math.max(1, durationInFrames - s8)}>
          <Scene8Outro challengeAt={Math.max(1, s8ChallengeAt - s8)} />
        </Sequence>
      </div>

      {/* Bottom Karaoke Captions (lifted safely >= 165px above bottom) */}
      <div
        style={{
          position: 'absolute',
          bottom: 175,
          left: 48,
          right: 48,
          display: 'flex',
          justifyContent: 'center',
          zIndex: 30,
          pointerEvents: 'none',
        }}
      >
        {activeSub && (
          <div
            style={{
              display: 'inline-flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              alignItems: 'center',
              gap: '8px 16px',
              padding: '16px 28px',
              borderRadius: 20,
              backgroundColor: C.card,
              border: `1.5px solid ${C.cardBorder}`,
              boxShadow: '0 14px 36px rgba(0, 0, 0, 0.5)',
            }}
          >
            {activeSub.words.map((w, idx) => {
              const kwColor = getKeywordColor(w.word);
              const isSpoken = frame >= w.startFrame && frame <= w.endFrame + 4;
              return (
                <span
                  key={`${w.word}-${w.startFrame}-${idx}`}
                  style={{
                    fontSize: 36,
                    fontWeight: 900,
                    lineHeight: 1.2,
                    color: kwColor ?? C.white,
                    textShadow: isSpoken ? '0 0 16px rgba(56, 189, 248, 0.55)' : 'none',
                  }}
                >
                  {w.word.replace(/—/g, ' — ')}
                </span>
              );
            })}
          </div>
        )}
      </div>

      {/* Bottom Footer */}
      <div
        style={{
          position: 'absolute',
          bottom: 52,
          left: 48,
          right: 48,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
          fontSize: 20,
          fontWeight: 700,
          letterSpacing: '0.1em',
          color: C.footer,
          zIndex: 35,
        }}
      >
        <span>DEEP LEARNING • EXPLAINED</span>
        <span>
          {curSecStr} / {totSecStr}s
        </span>
      </div>
    </AbsoluteFill>
  );
};
