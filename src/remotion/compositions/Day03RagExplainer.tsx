import React from 'react';
import {
  Audio,
  Easing,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import type { TimingsManifest } from '../../lib/types';
import { AudioTrack } from '../components/AudioTrack';
import {
  AnswerBubble,
  CLAMP,
  ChunkBlock,
  DocumentIcon,
  FONT_MONO,
  PipelineBar,
  QueryBox,
  RAG_COLORS,
  RagChrome,
  WireframeCube,
} from '../components/RagPrimitives';

export interface Day03RagExplainerProps {
  timings: TimingsManifest;
}

const TRANSITION_FRAMES = 8;
const EASE_OUT = Easing.out(Easing.cubic);
const EASE_IN_OUT = Easing.inOut(Easing.cubic);

function typeSlice(text: string, progress: number): string {
  const count = Math.floor(Math.max(0, Math.min(1, progress)) * text.length);
  return text.slice(0, count);
}

const SfxPulses: React.FC<{ frames: number[]; src: string; volume: number; duration?: number }> = ({
  frames,
  src,
  volume,
  duration = 12,
}) => (
  <>
    {frames.map((at, idx) => (
      <Sequence key={`${src}-${at}-${idx}`} from={Math.max(0, at)} durationInFrames={duration}>
        <Audio src={staticFile(src)} volume={volume} />
      </Sequence>
    ))}
  </>
);

/* -------------------------------------------------------------------------- */
/* SCENE 1: HOOK (0:00-0:09.8)                                                */
/* -------------------------------------------------------------------------- */
const Scene1Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const docFade = interpolate(frame, [0, 22], [0, 1], { ...CLAMP, easing: EASE_OUT });
  const docY = interpolate(frame, [0, 22], [24, 0], { ...CLAMP, easing: EASE_OUT });

  const bubbleFade = interpolate(frame, [45, 65], [0, 1], { ...CLAMP, easing: EASE_OUT });
  const answerText = 'Sure! Refunds take 7 days back to your card.';
  const typedProg = interpolate(frame, [60, 130], [0, 1], { ...CLAMP, easing: EASE_OUT });

  // Single question-mark pulse near end of hook ("So how does it know?")
  const qPop = interpolate(frame, [188, 206], [0, 1], { ...CLAMP, easing: EASE_OUT });
  const qPulse =
    frame >= 208 && frame <= 238
      ? 1 + 0.14 * Math.sin(interpolate(frame, [208, 238], [0, Math.PI], CLAMP))
      : 1;

  // Hard cut with horizontal wipe during final 8 frames
  const wipeOut = interpolate(
    frame,
    [Math.max(1, durationInFrames - TRANSITION_FRAMES), durationInFrames],
    [0, -1080],
    { ...CLAMP, easing: EASE_IN_OUT }
  );

  return (
    <div
      style={{
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        gap: 44,
        transform: `translateX(${wipeOut}px)`,
      }}
    >
      <SfxPulses frames={[60, 208]} src="audio/ui-click.wav" volume={0.22} />
      <h1
        style={{
          margin: 0,
          fontSize: 72,
          fontWeight: 900,
          letterSpacing: '-0.03em',
          textAlign: 'center',
          color: RAG_COLORS.white,
        }}
      >
        How does it <span style={{ color: RAG_COLORS.blue }}>know?</span>
      </h1>

      <div
        style={{
          width: '100%',
          display: 'grid',
          gridTemplateColumns: '0.85fr 1.15fr',
          alignItems: 'center',
          gap: 30,
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            opacity: docFade,
            transform: `translateY(${docY}px)`,
          }}
        >
          <DocumentIcon label="Refund policy.pdf" width={240} height={300} />
        </div>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 24,
            opacity: bubbleFade,
          }}
        >
          <AnswerBubble
            label="AI RESPONSE"
            text={typeSlice(answerText, typedProg)}
            showCursor={typedProg > 0 && typedProg < 1}
          />

          {/* Pulsing Question Mark Pill */}
          <div
            style={{
              alignSelf: 'flex-end',
              width: 92,
              height: 92,
              borderRadius: '50%',
              backgroundColor: RAG_COLORS.blueSoft,
              border: `3px solid ${RAG_COLORS.blue}`,
              boxShadow: `0 0 30px ${RAG_COLORS.blueGlow}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 52,
              fontWeight: 900,
              color: RAG_COLORS.blue,
              opacity: qPop,
              transform: `scale(${interpolate(qPop, [0, 1], [0.6, 1], CLAMP) * qPulse})`,
            }}
          >
            ?
          </div>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 2: TWO WAYS (Fine-tuning != RAG)                                     */
/* -------------------------------------------------------------------------- */
const NN_NODES: Array<{ x: number; y: number; layer: number }> = [
  { x: 46, y: 74, layer: 0 },
  { x: 46, y: 158, layer: 0 },
  { x: 170, y: 42, layer: 1 },
  { x: 170, y: 116, layer: 1 },
  { x: 170, y: 190, layer: 1 },
  { x: 294, y: 74, layer: 2 },
  { x: 294, y: 158, layer: 2 },
];

const NN_EDGES: Array<[number, number]> = [
  [0, 2],
  [0, 3],
  [0, 4],
  [1, 2],
  [1, 3],
  [1, 4],
  [2, 5],
  [2, 6],
  [3, 5],
  [3, 6],
  [4, 5],
  [4, 6],
];

const Scene2TwoWays: React.FC<{ finetuneOffset: number; ragOffset: number }> = ({
  finetuneOffset,
  ragOffset,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const enterX = interpolate(frame, [0, TRANSITION_FRAMES], [96, 0], {
    ...CLAMP,
    easing: EASE_OUT,
  });

  // Left neural network draw-on + brief weight flicker during finetune cue
  const nnDraw = interpolate(frame, [12, Math.max(40, finetuneOffset + 20)], [0, 1], {
    ...CLAMP,
    easing: EASE_OUT,
  });
  const isFlickering = frame >= finetuneOffset && frame <= finetuneOffset + 42;

  // Right RAG slide-in + search pulse
  const ragSlide = interpolate(frame, [Math.max(18, ragOffset - 12), ragOffset + 18], [0, 1], {
    ...CLAMP,
    easing: EASE_OUT,
  });
  const pulseRadius = interpolate(frame, [ragOffset + 14, ragOffset + 64], [14, 120], {
    ...CLAMP,
    easing: EASE_OUT,
  });
  const pulseOpacity = interpolate(frame, [ragOffset + 14, ragOffset + 64], [0.85, 0], CLAMP);

  // Center != bounce
  const neqPop = spring({
    frame: Math.max(0, frame - 26),
    fps,
    config: { damping: 11, stiffness: 220 },
  });

  // Transition out: Left half slides out left
  const leftExit = interpolate(
    frame,
    [Math.max(1, durationInFrames - TRANSITION_FRAMES), durationInFrames],
    [0, -640],
    { ...CLAMP, easing: EASE_IN_OUT }
  );

  return (
    <div
      style={{
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        gap: 38,
        transform: `translateX(${enterX}px)`,
      }}
    >
      <SfxPulses frames={[finetuneOffset, ragOffset + 12]} src="audio/ui-click.wav" volume={0.24} />

      <h1
        style={{
          margin: 0,
          fontSize: 66,
          fontWeight: 900,
          textAlign: 'center',
          letterSpacing: '-0.03em',
        }}
      >
        Fine-tuning <span style={{ color: RAG_COLORS.blue }}>≠</span> RAG
      </h1>

      <div
        style={{
          width: '100%',
          display: 'grid',
          gridTemplateColumns: '1fr 84px 1fr',
          alignItems: 'center',
          gap: 12,
        }}
      >
        {/* LEFT: FINE-TUNING */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 20,
            transform: `translateX(${leftExit}px)`,
            opacity: interpolate(leftExit, [-640, 0], [0, 1], CLAMP),
          }}
        >
          <div
            style={{
              width: '100%',
              height: 250,
              borderRadius: 20,
              backgroundColor: RAG_COLORS.cardBg,
              border: '2px solid rgba(255,255,255,0.2)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <svg viewBox="0 0 340 230" style={{ width: '92%', height: '92%' }}>
              {NN_EDGES.map(([a, b], i) => {
                const active = isFlickering && (frame + i * 3) % 5 === 0;
                return (
                  <line
                    key={i}
                    x1={NN_NODES[a].x}
                    y1={NN_NODES[a].y}
                    x2={NN_NODES[b].x}
                    y2={NN_NODES[b].y}
                    stroke={active ? RAG_COLORS.blue : 'rgba(255,255,255,0.34)'}
                    strokeWidth={active ? 3.5 : 2}
                    strokeDasharray={180}
                    strokeDashoffset={180 * (1 - nnDraw)}
                  />
                );
              })}
              {NN_NODES.map((n, i) => {
                const visible = nnDraw >= i / NN_NODES.length;
                return (
                  <circle
                    key={i}
                    cx={n.x}
                    cy={n.y}
                    r={14}
                    fill={isFlickering && i % 2 === 1 ? RAG_COLORS.blue : '#171C26'}
                    stroke={RAG_COLORS.white}
                    strokeWidth={2.5}
                    opacity={visible ? 1 : 0}
                  />
                );
              })}
            </svg>
          </div>
          <span
            style={{
              fontFamily: FONT_MONO,
              fontSize: 28,
              fontWeight: 700,
              color: RAG_COLORS.muted,
            }}
          >
            training
          </span>
          <WireframeCube title="Fine-tuning" subtitle="adapt the model" />
        </div>

        {/* CENTER: != */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            fontSize: 72,
            fontWeight: 900,
            color: RAG_COLORS.blue,
            transform: `scale(${interpolate(neqPop, [0, 1], [0.3, 1], CLAMP)})`,
            opacity: interpolate(leftExit, [-400, 0], [0, 1], CLAMP),
          }}
        >
          ≠
        </div>

        {/* RIGHT: RAG */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 20,
            opacity: ragSlide,
            transform: `translateX(${interpolate(ragSlide, [0, 1], [48, 0], CLAMP)}px)`,
          }}
        >
          <div
            style={{
              position: 'relative',
              width: '100%',
              height: 250,
              borderRadius: 20,
              backgroundColor: RAG_COLORS.cardBg,
              border: `2px solid ${RAG_COLORS.blue}`,
              boxShadow: `0 0 28px ${RAG_COLORS.blueSoft}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 18,
              overflow: 'hidden',
            }}
          >
            {/* Document stack glyph */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, width: 112 }}>
              {[0, 1, 2].map((d) => (
                <div
                  key={d}
                  style={{
                    height: 36,
                    borderRadius: 8,
                    backgroundColor: d === 1 ? RAG_COLORS.blueSoft : '#181D27',
                    border: `2px solid ${d === 1 ? RAG_COLORS.blue : 'rgba(255,255,255,0.4)'}`,
                  }}
                />
              ))}
            </div>

            {/* Search icon + expanding pulse ring */}
            <div style={{ position: 'relative', width: 72, height: 72, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div
                style={{
                  position: 'absolute',
                  width: pulseRadius,
                  height: pulseRadius,
                  borderRadius: '50%',
                  border: `3px solid ${RAG_COLORS.blue}`,
                  opacity: pulseOpacity,
                  pointerEvents: 'none',
                }}
              />
              <svg width={52} height={52} viewBox="0 0 24 24" fill="none">
                <circle cx="11" cy="11" r="7" stroke={RAG_COLORS.blue} strokeWidth="2.5" />
                <line x1="16.5" y1="16.5" x2="21" y2="21" stroke={RAG_COLORS.blue} strokeWidth="2.5" strokeLinecap="round" />
              </svg>
            </div>
          </div>

          <span
            style={{
              fontFamily: FONT_MONO,
              fontSize: 28,
              fontWeight: 700,
              color: RAG_COLORS.blue,
            }}
          >
            context
          </span>
          <WireframeCube title="RAG" subtitle="retrieve knowledge" highlight />
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 3: THE NAME (Retrieve / Augment / Generate)                          */
/* -------------------------------------------------------------------------- */
const Scene3Name: React.FC<{
  retrieveOffset: number;
  augmentOffset: number;
  generateOffset: number;
}> = ({ retrieveOffset, augmentOffset, generateOffset }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const rows = [
    { word: 'Retrieve', sub: 'Find relevant text', enter: retrieveOffset, idx: 0 as const },
    { word: 'Augment', sub: 'Add it to the prompt', enter: augmentOffset, idx: 1 as const },
    { word: 'Generate', sub: 'Write the answer', enter: generateOffset, idx: 2 as const },
  ];

  // Exactly one active pipeline step at a time while spoken
  const activeStep: 0 | 1 | 2 | -1 =
    frame >= generateOffset
      ? 2
      : frame >= augmentOffset
        ? 1
        : frame >= retrieveOffset
          ? 0
          : -1;

  // Pipeline pulse + collapse upward at exit
  const exitProgress = interpolate(
    frame,
    [Math.max(1, durationInFrames - TRANSITION_FRAMES), durationInFrames],
    [0, 1],
    { ...CLAMP, easing: EASE_IN_OUT }
  );
  const collapseY = interpolate(exitProgress, [0, 1], [0, -140], CLAMP);
  const pipePulse =
    exitProgress > 0 && exitProgress < 0.7 ? 1 + 0.04 * Math.sin(exitProgress * Math.PI * 2) : 1;

  return (
    <div
      style={{
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        gap: 44,
        opacity: interpolate(exitProgress, [0.4, 1], [1, 0], CLAMP),
      }}
    >
      <SfxPulses
        frames={[retrieveOffset, augmentOffset, generateOffset]}
        src="audio/ui-click.wav"
        volume={0.22}
      />

      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 34,
          transform: `translateY(${collapseY}px)`,
        }}
      >
        {rows.map((row) => {
          const slide = interpolate(frame, [row.enter - 4, row.enter + 14], [0, 1], {
            ...CLAMP,
            easing: EASE_OUT,
          });
          const isCurrent = activeStep === row.idx;
          return (
            <div
              key={row.word}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-start',
                gap: 6,
                opacity: slide,
                transform: `translateX(${interpolate(slide, [0, 1], [-54, 0], CLAMP)}px)`,
              }}
            >
              <div
                style={{
                  fontSize: 84,
                  fontWeight: 900,
                  lineHeight: 1.0,
                  letterSpacing: '-0.03em',
                  color: isCurrent ? RAG_COLORS.blue : RAG_COLORS.white,
                }}
              >
                <span style={{ color: RAG_COLORS.blue }}>{row.word[0]}</span>
                {row.word.slice(1)}
              </div>
              <div
                style={{
                  fontSize: 32,
                  fontWeight: 600,
                  color: isCurrent ? RAG_COLORS.white : RAG_COLORS.muted,
                }}
              >
                {row.sub}
              </div>
            </div>
          );
        })}
      </div>

      <PipelineBar activeStep={activeStep} pulse={pipePulse} />
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 4: CHUNKING (Document splits into 4 blocks)                          */
/* -------------------------------------------------------------------------- */
const Scene4Chunking: React.FC<{ searchOffset: number }> = ({ searchOffset }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const cutDraw = interpolate(frame, [26, 56], [0, 1], { ...CLAMP, easing: EASE_OUT });
  const splitGap = interpolate(frame, [58, 86], [0, 22], { ...CLAMP, easing: EASE_OUT });
  const chunk3Lit = frame >= searchOffset && frame <= searchOffset + 62;

  const exitProgress = interpolate(
    frame,
    [Math.max(1, durationInFrames - TRANSITION_FRAMES), durationInFrames],
    [0, 1],
    { ...CLAMP, easing: EASE_IN_OUT }
  );

  const chunks = [
    { title: 'Chunk 1', body: 'Returns policy window' },
    { title: 'Chunk 2', body: 'Refund eligibility rules' },
    { title: 'Chunk 3', body: 'Original payment method' },
    { title: 'Chunk 4', body: 'Delivery 3 to 5 days' },
  ];

  return (
    <div
      style={{
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        gap: 32,
        transform: `translateX(${interpolate(exitProgress, [0, 1], [0, -160], CLAMP)}px) scale(${interpolate(exitProgress, [0, 1], [1, 0.88], CLAMP)})`,
        opacity: interpolate(exitProgress, [0.35, 1], [1, 0], CLAMP),
      }}
    >
      <SfxPulses frames={[56, searchOffset]} src="audio/ui-click.wav" volume={0.22} />

      <h1
        style={{
          margin: 0,
          fontSize: 64,
          fontWeight: 900,
          textAlign: 'center',
          letterSpacing: '-0.03em',
        }}
      >
        Split into <span style={{ color: RAG_COLORS.blue }}>small chunks</span>
      </h1>

      <div style={{ position: 'relative', width: '100%', display: 'flex', flexDirection: 'column', gap: splitGap }}>
        {chunks.map((c, idx) => (
          <div key={c.title} style={{ position: 'relative' }}>
            <ChunkBlock
              title={c.title}
              body={c.body}
              highlighted={chunk3Lit && idx === 2}
            />
            {idx < 3 && splitGap < 12 && (
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  width: `${cutDraw * 100}%`,
                  bottom: -2,
                  height: 3,
                  backgroundColor: RAG_COLORS.blue,
                  boxShadow: `0 0 12px ${RAG_COLORS.blue}`,
                }}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 5: RETRIEVAL EXAMPLE (3 chunks + query + blue match line)            */
/* -------------------------------------------------------------------------- */
const Scene5Retrieval: React.FC<{ pullOffset: number }> = ({ pullOffset }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const typedProg = interpolate(frame, [16, 72], [0, 1], { ...CLAMP, easing: EASE_OUT });
  const connectAll = interpolate(frame, [80, 112], [0, 1], { ...CLAMP, easing: EASE_OUT });
  const fadeOthers = interpolate(frame, [pullOffset, pullOffset + 22], [1, 0], {
    ...CLAMP,
    easing: EASE_OUT,
  });
  const matchReveal = interpolate(frame, [pullOffset + 8, pullOffset + 28], [0, 1], {
    ...CLAMP,
    easing: EASE_OUT,
  });

  const exitProgress = interpolate(
    frame,
    [Math.max(1, durationInFrames - TRANSITION_FRAMES), durationInFrames],
    [0, 1],
    { ...CLAMP, easing: EASE_IN_OUT }
  );

  const leftChunks = [
    { title: 'Returns', body: 'Takes 7 days', dim: fadeOthers < 0.5 },
    { title: 'Refunds', body: 'Original payment method', dim: false },
    { title: 'Delivery', body: 'Takes 3 to 5 days', dim: fadeOthers < 0.5 },
  ];

  return (
    <div
      style={{
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        gap: 32,
        opacity: interpolate(exitProgress, [0.45, 1], [1, 0], CLAMP),
      }}
    >
      <SfxPulses frames={[80, pullOffset]} src="audio/ui-click.wav" volume={0.24} />

      <h1
        style={{
          margin: 0,
          fontSize: 54,
          fontWeight: 900,
          textAlign: 'center',
          letterSpacing: '-0.025em',
        }}
      >
        Question: <span style={{ color: RAG_COLORS.blue }}>How do refunds work?</span>
      </h1>

      {/* Center Search Query Box */}
      <QueryBox typedText={typeSlice('refunds?', typedProg)} showCursor={typedProg < 1} />

      {/* Left 3 Chunks -> Matched Chunk on Right */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          display: 'grid',
          gridTemplateColumns: '1fr 90px 1fr',
          alignItems: 'center',
          gap: 10,
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {leftChunks.map((c, idx) => (
            <ChunkBlock
              key={c.title}
              title={c.title}
              body={c.body}
              compact
              highlighted={idx === 1 && fadeOthers < 0.6}
              dimmed={c.dim}
            />
          ))}
        </div>

        {/* SVG Connecting Lines (draw-on to all 3, then non-refunds fade out) */}
        <svg viewBox="0 0 90 420" style={{ width: '100%', height: 420 }}>
          <line
            x1={0}
            y1={66}
            x2={90 * connectAll}
            y2={210}
            stroke={RAG_COLORS.blue}
            strokeWidth={3}
            opacity={fadeOthers}
          />
          <line
            x1={0}
            y1={210}
            x2={90 * connectAll}
            y2={210}
            stroke={RAG_COLORS.blue}
            strokeWidth={4.5}
          />
          <line
            x1={0}
            y1={354}
            x2={90 * connectAll}
            y2={210}
            stroke={RAG_COLORS.blue}
            strokeWidth={3}
            opacity={fadeOthers}
          />
        </svg>

        {/* Right: Matched Chunk lifts up smoothly on exit */}
        <div
          style={{
            opacity: matchReveal,
            transform: `translateY(${interpolate(exitProgress, [0, 1], [0, -180], CLAMP)}px)`,
          }}
        >
          <ChunkBlock
            title="MATCHED CHUNK"
            body="Refunds: original payment method."
            highlighted
          />
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 6: PAYOFF (Update doc -> answer changes)                             */
/* -------------------------------------------------------------------------- */
const Scene6Payoff: React.FC<{ updateOffset: number }> = ({ updateOffset }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const answer1 = 'Refunds go to the original payment method.';
  const answer2 = 'Refunds arrive as instant store credit.';

  const type1Prog = interpolate(frame, [12, Math.max(46, updateOffset - 12)], [0, 1], {
    ...CLAMP,
    easing: EASE_OUT,
  });

  // Inline edit cursor edits chunk at updateOffset
  const editOccurred = frame >= updateOffset + 22;
  const pulseOnEdit =
    frame >= updateOffset + 18 && frame <= updateOffset + 46
      ? 1 + 0.03 * Math.sin(interpolate(frame, [updateOffset + 18, updateOffset + 46], [0, Math.PI], CLAMP))
      : 1;

  const type2Prog = interpolate(frame, [updateOffset + 32, updateOffset + 82], [0, 1], {
    ...CLAMP,
    easing: EASE_OUT,
  });

  const activeAnswerText =
    frame < updateOffset + 24 ? typeSlice(answer1, type1Prog) : typeSlice(answer2, type2Prog);

  const exitFade = interpolate(
    frame,
    [Math.max(1, durationInFrames - TRANSITION_FRAMES), durationInFrames],
    [1, 0],
    { ...CLAMP, easing: EASE_IN_OUT }
  );

  return (
    <div
      style={{
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        gap: 38,
        opacity: exitFade,
      }}
    >
      <SfxPulses frames={[updateOffset + 22]} src="audio/ui-click.wav" volume={0.26} />

      <h1
        style={{
          margin: 0,
          fontSize: 60,
          fontWeight: 900,
          textAlign: 'center',
          letterSpacing: '-0.03em',
        }}
      >
        Update the doc <span style={{ color: RAG_COLORS.blue }}>→</span> answer changes
      </h1>

      <div style={{ transform: `scale(${pulseOnEdit})` }}>
        <ChunkBlock
          title={editOccurred ? 'POLICY CHUNK (UPDATED)' : 'POLICY CHUNK'}
          body={
            editOccurred
              ? 'Refunds: instant store credit. |'
              : frame >= updateOffset
                ? 'Refunds: editing...'
                : 'Refunds: original payment method.'
          }
          highlighted
        />
      </div>

      <AnswerBubble
        label={editOccurred ? 'UPDATED ANSWER (NO RETRAINING)' : 'GROUNDED AI ANSWER'}
        text={activeAnswerText}
        accent={editOccurred}
        showCursor={frame < updateOffset + 84}
      />
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* END CARD (0:58-1:00)                                                       */
/* -------------------------------------------------------------------------- */
const SceneEndCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const fadeIn = interpolate(frame, [0, 10], [0, 1], { ...CLAMP, easing: EASE_OUT });
  const fadeOut = interpolate(
    frame,
    [Math.max(10, durationInFrames - 12), durationInFrames],
    [1, 0],
    { ...CLAMP, easing: EASE_IN_OUT }
  );

  return (
    <div
      style={{
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 28,
        opacity: fadeIn * fadeOut,
      }}
    >
      <div
        style={{
          fontSize: 78,
          fontWeight: 900,
          letterSpacing: '-0.03em',
          color: RAG_COLORS.white,
          borderBottom: `4px solid ${RAG_COLORS.blue}`,
          paddingBottom: 14,
        }}
      >
        @mlexplainer
      </div>
      <div
        style={{
          fontSize: 38,
          fontWeight: 600,
          color: RAG_COLORS.muted,
          textAlign: 'center',
        }}
      >
        Follow for AI, explained simply.
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* MAIN COMPOSITION                                                           */
/* -------------------------------------------------------------------------- */
export const Day03RagExplainer: React.FC<Day03RagExplainerProps> = ({ timings }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const cues = timings.cues;

  const s1 = cues.s1_hook?.startFrame ?? 0;
  const s2 = cues.s2_intro?.startFrame ?? 294;
  const s2Finetune = cues.s2_finetune?.startFrame ?? 405;
  const s2Rag = cues.s2_rag?.startFrame ?? 491;

  const s3 = cues.s3_acronym?.startFrame ?? 586;
  const s3Retrieve = cues.s3_retrieve?.startFrame ?? 710;
  const s3Augment = cues.s3_augment?.startFrame ?? 773;
  const s3Generate = cues.s3_generate?.startFrame ?? 824;

  const s4 = cues.s4_split?.startFrame ?? 873;
  const s4Search = cues.s4_search?.startFrame ?? 970;

  const s5 = cues.s5_policy?.startFrame ?? 1099;
  const s5Pull = cues.s5_pull?.startFrame ?? 1323;

  const s6 = cues.s6_answer?.startFrame ?? 1417;
  const s6Update = cues.s6_update?.startFrame ?? 1504;
  const s6End = cues.s6_update?.endFrame ?? 1697;

  const endCardStart = Math.min(durationInFrames - 24, s6End + 2);

  // One short bold caption line per VO beat (never repeating VO word-for-word)
  let captionKey = 's1';
  let captionText = 'AI answers policies it never read.';

  if (frame >= endCardStart) {
    captionKey = 'end';
    captionText = '';
  } else if (frame >= s6Update) {
    captionKey = 's6_up';
    captionText = 'Edit the doc. Skip retraining.';
  } else if (frame >= s6) {
    captionKey = 's6_ans';
    captionText = 'Grounded in your retrieved chunk.';
  } else if (frame >= s5Pull) {
    captionKey = 's5_pull';
    captionText = 'Only the refund chunk matches.';
  } else if (frame >= s5) {
    captionKey = 's5_pol';
    captionText = 'Search pulls the exact clause.';
  } else if (frame >= s4Search) {
    captionKey = 's4_srch';
    captionText = 'Search reaches the exact part.';
  } else if (frame >= s4) {
    captionKey = 's4_spl';
    captionText = 'Break long docs into chunks.';
  } else if (frame >= s3Generate) {
    captionKey = 's3_gen';
    captionText = 'Generate the grounded answer.';
  } else if (frame >= s3Augment) {
    captionKey = 's3_aug';
    captionText = 'Augment the prompt with context.';
  } else if (frame >= s3Retrieve) {
    captionKey = 's3_ret';
    captionText = 'Retrieve the facts you need.';
  } else if (frame >= s3) {
    captionKey = 's3_acr';
    captionText = 'Retrieval-Augmented Generation.';
  } else if (frame >= s2Rag) {
    captionKey = 's2_rag';
    captionText = 'RAG feeds documents at query time.';
  } else if (frame >= s2Finetune) {
    captionKey = 's2_ft';
    captionText = 'Fine-tuning modifies the model.';
  } else if (frame >= s2) {
    captionKey = 's2_in';
    captionText = 'Two ways to use your data.';
  }

  return (
    <RagChrome
      captionText={captionText}
      captionKey={captionKey}
      hideChromeText={frame >= endCardStart}
    >
      <AudioTrack audioFile={timings.audioFile} />
      <Audio
        loop
        src={staticFile('audio/bg-ambient.wav')}
        volume={(f) =>
          f > durationInFrames - 20
            ? interpolate(f, [durationInFrames - 20, durationInFrames], [0.05, 0], CLAMP)
            : 0.05
        }
      />
      <SfxPulses
        frames={[s2, s3, s4, s5, s6, endCardStart]}
        src="audio/whoosh.wav"
        volume={0.18}
        duration={18}
      />

      <Sequence from={s1} durationInFrames={Math.max(1, s2 - s1)}>
        <Scene1Hook />
      </Sequence>
      <Sequence from={s2} durationInFrames={Math.max(1, s3 - s2)}>
        <Scene2TwoWays
          finetuneOffset={Math.max(1, s2Finetune - s2)}
          ragOffset={Math.max(1, s2Rag - s2)}
        />
      </Sequence>
      <Sequence from={s3} durationInFrames={Math.max(1, s4 - s3)}>
        <Scene3Name
          retrieveOffset={Math.max(1, s3Retrieve - s3)}
          augmentOffset={Math.max(1, s3Augment - s3)}
          generateOffset={Math.max(1, s3Generate - s3)}
        />
      </Sequence>
      <Sequence from={s4} durationInFrames={Math.max(1, s5 - s4)}>
        <Scene4Chunking searchOffset={Math.max(1, s4Search - s4)} />
      </Sequence>
      <Sequence from={s5} durationInFrames={Math.max(1, s6 - s5)}>
        <Scene5Retrieval pullOffset={Math.max(1, s5Pull - s5)} />
      </Sequence>
      <Sequence from={s6} durationInFrames={Math.max(1, endCardStart - s6)}>
        <Scene6Payoff updateOffset={Math.max(1, s6Update - s6)} />
      </Sequence>
      <Sequence from={endCardStart} durationInFrames={Math.max(1, durationInFrames - endCardStart)}>
        <SceneEndCard />
      </Sequence>
    </RagChrome>
  );
};
