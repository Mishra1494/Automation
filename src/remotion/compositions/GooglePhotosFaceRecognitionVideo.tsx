import { createTikTokStyleCaptions, type Caption } from '@remotion/captions';
import React, { useMemo } from 'react';
import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import type { TimingsManifest } from '../../lib/types';
import { AudioTrack } from '../components/AudioTrack';

export interface GooglePhotosFaceRecognitionProps {
  timings: TimingsManifest;
}

const PALETTE = {
  bg: '#050911',
  surface: '#0C1424',
  surfaceSoft: 'rgba(13, 22, 40, 0.84)',
  blue: '#2563EB',
  electric: '#38BDF8',
  cyanGlow: '#00E5FF',
  white: '#F8FAFC',
  muted: '#94A3B8',
  red: '#EF4444',
  emerald: '#22C55E',
  amber: '#F59E0B',
};

const ASSETS = {
  front: 'images/google-photos-face/portrait-front.jpg',
  younger: 'images/google-photos-face/portrait-younger.jpg',
  glasses: 'images/google-photos-face/portrait-glasses.jpg',
  side: 'images/google-photos-face/portrait-side.jpg',
  beard: 'images/google-photos-face/portrait-beard.jpg',
  other: 'images/google-photos-face/portrait-other.jpg',
  friends1: 'images/google-photos-face/friends-back-1.jpg',
  friends2: 'images/google-photos-face/friends-back-2.jpg',
} as const;

const CLAMP = {
  extrapolateLeft: 'clamp' as const,
  extrapolateRight: 'clamp' as const,
};

const ClickTrigger: React.FC<{ frames: number[]; volume?: number }> = ({
  frames,
  volume = 0.32,
}) => (
  <>
    {frames.map((at, idx) => (
      <Sequence key={`click-${at}-${idx}`} from={at} durationInFrames={10}>
        <Audio src={staticFile('audio/ui-click.wav')} volume={volume} />
      </Sequence>
    ))}
  </>
);

const SceneHeader: React.FC<{
  stepLabel: string;
  headline: string;
  accent?: string;
  enterOffset?: number;
}> = ({ stepLabel, headline, accent = PALETTE.electric, enterOffset = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({
    frame: Math.max(0, frame - enterOffset),
    fps,
    config: { damping: 15, stiffness: 200, mass: 0.7 },
  });

  return (
    <div
      style={{
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-start',
        gap: 14,
        opacity: interpolate(pop, [0, 1], [0, 1], CLAMP),
        transform: `translateY(${interpolate(pop, [0, 1], [20, 0], CLAMP)}px)`,
      }}
    >
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 10,
          padding: '8px 18px',
          borderRadius: 999,
          backgroundColor: `${accent}1E`,
          border: `1.5px solid ${accent}88`,
        }}
      >
        <span
          style={{
            width: 8,
            height: 8,
            borderRadius: '50%',
            backgroundColor: accent,
            boxShadow: `0 0 12px ${accent}`,
          }}
        />
        <span
          style={{
            fontSize: 19,
            fontWeight: 800,
            letterSpacing: '0.12em',
            color: accent,
          }}
        >
          {stepLabel}
        </span>
      </div>
      <h2
        style={{
          margin: 0,
          fontSize: 52,
          lineHeight: 1.08,
          fontWeight: 900,
          letterSpacing: '-0.03em',
          color: PALETTE.white,
          textShadow: '0 8px 30px rgba(0, 0, 0, 0.55)',
        }}
      >
        {headline}
      </h2>
    </div>
  );
};

const CornerBrackets: React.FC<{ color?: string; size?: number; stroke?: number }> = ({
  color = PALETTE.cyanGlow,
  size = 26,
  stroke = 4,
}) => {
  const corners: Array<React.CSSProperties> = [
    { top: 14, left: 14, borderTop: `${stroke}px solid ${color}`, borderLeft: `${stroke}px solid ${color}` },
    { top: 14, right: 14, borderTop: `${stroke}px solid ${color}`, borderRight: `${stroke}px solid ${color}` },
    { bottom: 14, left: 14, borderBottom: `${stroke}px solid ${color}`, borderLeft: `${stroke}px solid ${color}` },
    { bottom: 14, right: 14, borderBottom: `${stroke}px solid ${color}`, borderRight: `${stroke}px solid ${color}` },
  ];
  return (
    <>
      {corners.map((cornerStyle, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            width: size,
            height: size,
            pointerEvents: 'none',
            ...cornerStyle,
          }}
        />
      ))}
    </>
  );
};

interface LandmarkProps {
  color: string;
  distortion?: number;
  showBoxes?: boolean;
  progress?: number;
}

const FaceLandmarksSvg: React.FC<LandmarkProps> = ({
  color,
  distortion = 0,
  showBoxes = true,
  progress = 1,
}) => {
  const shiftX = distortion * 18;
  const shiftY = distortion * 14;
  return (
    <svg
      viewBox="0 0 300 400"
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        opacity: progress,
      }}
    >
      {showBoxes && (
        <>
          <rect
            x={72 + shiftX}
            y={128 - shiftY * 0.5}
            width={62}
            height={32}
            rx={6}
            fill="none"
            stroke={color}
            strokeWidth={2.5}
          />
          <rect
            x={166 - shiftX * 0.7}
            y={128 + shiftY * 0.4}
            width={62}
            height={32}
            rx={6}
            fill="none"
            stroke={color}
            strokeWidth={2.5}
          />
          <rect
            x={124 + shiftX * 0.5}
            y={170 + shiftY}
            width={52}
            height={48}
            rx={8}
            fill="none"
            stroke={color}
            strokeWidth={2.5}
          />
          <rect
            x={106 - shiftX}
            y={236 - shiftY * 0.6}
            width={88}
            height={34}
            rx={8}
            fill="none"
            stroke={color}
            strokeWidth={2.5}
          />
        </>
      )}
      <g fill={color}>
        <circle cx={103 + shiftX} cy={144 - shiftY * 0.5} r={4} />
        <circle cx={197 - shiftX * 0.7} cy={144 + shiftY * 0.4} r={4} />
        <circle cx={150 + shiftX * 0.5} cy={196 + shiftY} r={4} />
        <circle cx={125 - shiftX} cy={253 - shiftY * 0.6} r={3.5} />
        <circle cx={175 - shiftX} cy={253 - shiftY * 0.6} r={3.5} />
      </g>
      <path
        d={`M ${103 + shiftX} ${144 - shiftY * 0.5} L ${197 - shiftX * 0.7} ${144 + shiftY * 0.4} L ${150 + shiftX * 0.5} ${196 + shiftY} Z`}
        fill="none"
        stroke={color}
        strokeWidth={1.6}
        strokeDasharray="5 4"
        opacity={0.8}
      />
    </svg>
  );
};

const MESH_NODES: Array<[number, number]> = [
  [150, 96],
  [104, 128],
  [196, 128],
  [103, 152],
  [197, 152],
  [150, 158],
  [150, 198],
  [124, 212],
  [176, 212],
  [118, 250],
  [182, 250],
  [150, 254],
  [150, 294],
  [92, 194],
  [208, 194],
];

const MESH_EDGES: Array<[number, number]> = [
  [0, 1],
  [0, 2],
  [1, 3],
  [2, 4],
  [3, 5],
  [4, 5],
  [5, 6],
  [3, 6],
  [4, 6],
  [6, 7],
  [6, 8],
  [7, 9],
  [8, 10],
  [9, 11],
  [10, 11],
  [11, 12],
  [1, 13],
  [13, 9],
  [2, 14],
  [14, 10],
  [13, 7],
  [14, 8],
];

const FaceConstellationSvg: React.FC<{
  progress: number;
  pulseFrame?: number;
  color?: string;
}> = ({ progress, pulseFrame = 0, color = PALETTE.cyanGlow }) => (
  <svg
    viewBox="0 0 300 400"
    style={{ width: '100%', height: '100%', overflow: 'visible' }}
  >
    <g stroke={color} strokeWidth={1.8} opacity={0.68 * progress}>
      {MESH_EDGES.map(([a, b], idx) => (
        <line
          key={idx}
          x1={MESH_NODES[a][0]}
          y1={MESH_NODES[a][1]}
          x2={MESH_NODES[b][0]}
          y2={MESH_NODES[b][1]}
        />
      ))}
    </g>
    {MESH_NODES.map(([cx, cy], idx) => {
      const pulse = 1 + 0.28 * Math.sin(pulseFrame * 0.18 + idx * 0.7);
      return (
        <g key={idx} opacity={progress}>
          <circle cx={cx} cy={cy} r={8 * pulse} fill={`${color}33`} />
          <circle cx={cx} cy={cy} r={3.6} fill={color} />
        </g>
      );
    })}
  </svg>
);

/* -------------------------------------------------------------------------- */
/* SCENE 1: THE QUESTION (0:00-0:03)                                          */
/* -------------------------------------------------------------------------- */
const Scene1HookQuestion: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const zoom = interpolate(frame, [0, durationInFrames], [1.0, 1.15], CLAMP);
  const scanY = interpolate((frame % 42) / 42, [0, 1], [12, 88], CLAMP);
  const gridOpacity = interpolate(frame, [6, 22], [0, 1], CLAMP);
  const titlePop = spring({
    frame: Math.max(0, frame - 8),
    fps,
    config: { damping: 14, stiffness: 220, mass: 0.7 },
  });

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 28 }}>
      <ClickTrigger frames={[14]} volume={0.34} />
      <SceneHeader
        stepLabel="DAY 2 • FACIAL RECOGNITION"
        headline="HOW DOES IT RECOGNISE YOU?"
        accent={PALETTE.cyanGlow}
      />

      <div
        style={{
          position: 'relative',
          width: '100%',
          height: 820,
          borderRadius: 34,
          overflow: 'hidden',
          border: `2px solid ${PALETTE.electric}66`,
          boxShadow: '0 24px 80px rgba(37, 99, 235, 0.28)',
          backgroundColor: '#03060D',
        }}
      >
        <Img
          src={staticFile(ASSETS.front)}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center 22%',
            transform: `scale(${zoom})`,
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'radial-gradient(circle at 50% 42%, transparent 32%, rgba(5, 9, 17, 0.78) 92%)',
          }}
        />
        {/* Subtle facial scan grid */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            opacity: gridOpacity * 0.45,
            backgroundImage:
              'linear-gradient(rgba(56, 189, 248, 0.25) 1px, transparent 1px), linear-gradient(90deg, rgba(56, 189, 248, 0.25) 1px, transparent 1px)',
            backgroundSize: '36px 36px',
          }}
        />
        {/* Animated horizontal laser scan bar */}
        <div
          style={{
            position: 'absolute',
            left: '14%',
            right: '14%',
            top: `${scanY}%`,
            height: 4,
            borderRadius: 4,
            backgroundColor: PALETTE.cyanGlow,
            boxShadow: `0 0 24px 6px ${PALETTE.cyanGlow}`,
            opacity: gridOpacity,
          }}
        />
        <CornerBrackets size={42} stroke={5} />

        <div
          style={{
            position: 'absolute',
            bottom: 28,
            left: 28,
            right: 28,
            padding: '16px 22px',
            borderRadius: 18,
            backgroundColor: 'rgba(5, 9, 17, 0.84)',
            border: `1.5px solid ${PALETTE.electric}77`,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            transform: `scale(${interpolate(titlePop, [0, 1], [0.92, 1], CLAMP)})`,
          }}
        >
          <span style={{ fontSize: 22, fontWeight: 800, color: PALETTE.cyanGlow }}>
            GOOGLE PHOTOS • FACE ID
          </span>
          <span style={{ fontSize: 20, fontWeight: 700, color: PALETTE.white }}>
            SCANNING...
          </span>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 2: THE CHALLENGE - COLLAGE (0:03-0:07)                               */
/* -------------------------------------------------------------------------- */
const Scene2ChallengeCollage: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cards = [
    {
      src: ASSETS.younger,
      tag: 'YOUNGER VERSION',
      enter: 0,
      rotate: -4,
      xShift: -12,
    },
    {
      src: ASSETS.glasses,
      tag: 'WEARING GLASSES',
      enter: 24,
      rotate: 3.5,
      xShift: 14,
    },
    {
      src: ASSETS.side,
      tag: 'SIDE PROFILE',
      enter: 54,
      rotate: -1.5,
      xShift: 0,
    },
  ];

  const badgePop = spring({
    frame: Math.max(0, frame - 64),
    fps,
    config: { damping: 14, stiffness: 210 },
  });

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 26 }}>
      <ClickTrigger frames={[4, 28, 58]} volume={0.35} />
      <SceneHeader
        stepLabel="THE CHALLENGE"
        headline="Different age. Different look. Same person."
      />

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: 18,
          marginTop: 12,
        }}
      >
        {cards.map((card, i) => {
          const pop = spring({
            frame: Math.max(0, frame - card.enter),
            fps,
            config: { damping: 13, stiffness: 210, mass: 0.7 },
          });
          const scale = interpolate(pop, [0, 1], [0.76, 1], CLAMP);
          const yOffset = interpolate(pop, [0, 1], [65, i === 1 ? -14 : 10], CLAMP);
          return (
            <div
              key={card.tag}
              style={{
                position: 'relative',
                height: 520,
                borderRadius: 26,
                overflow: 'hidden',
                border: `2.5px solid ${PALETTE.cyanGlow}`,
                boxShadow: '0 20px 55px rgba(0, 229, 255, 0.2)',
                opacity: interpolate(pop, [0, 1], [0, 1], CLAMP),
                transform: `translate(${card.xShift}px, ${yOffset}px) rotate(${card.rotate}deg) scale(${scale})`,
                backgroundColor: PALETTE.surface,
              }}
            >
              <Img
                src={staticFile(card.src)}
                style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 20%' }}
              />
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background:
                    'linear-gradient(to top, rgba(5,9,17,0.92) 8%, transparent 55%)',
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  bottom: 16,
                  left: 12,
                  right: 12,
                  padding: '8px 10px',
                  borderRadius: 12,
                  backgroundColor: 'rgba(37, 99, 235, 0.9)',
                  textAlign: 'center',
                  fontSize: 16,
                  fontWeight: 900,
                  letterSpacing: '0.06em',
                  color: '#FFFFFF',
                }}
              >
                {card.tag}
              </div>
            </div>
          );
        })}
      </div>

      {/* Same Person Verification Bar */}
      <div
        style={{
          marginTop: 22,
          padding: '22px 28px',
          borderRadius: 24,
          backgroundColor: 'rgba(12, 20, 36, 0.9)',
          border: `2px solid ${PALETTE.cyanGlow}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          opacity: interpolate(badgePop, [0, 1], [0, 1], CLAMP),
          transform: `translateY(${interpolate(badgePop, [0, 1], [24, 0], CLAMP)}px)`,
          boxShadow: '0 0 38px rgba(56, 189, 248, 0.25)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div
            style={{
              width: 18,
              height: 18,
              borderRadius: '50%',
              backgroundColor: PALETTE.cyanGlow,
              boxShadow: `0 0 18px ${PALETTE.cyanGlow}`,
            }}
          />
          <span style={{ fontSize: 28, fontWeight: 900, color: PALETTE.white }}>
            IDENTITY MATCH: SAME PERSON
          </span>
        </div>
        <span style={{ fontSize: 26, fontWeight: 900, color: PALETTE.cyanGlow }}>
          3 / 3
        </span>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 3: THE OBVIOUS ASSUMPTION (0:07-0:10.5)                              */
/* -------------------------------------------------------------------------- */
const Scene3ObviousAssumption: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const cardsPop = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 180 },
  });
  const scanProg = interpolate(frame, [10, 34], [0, 1], CLAMP);
  const driftStart = Math.round(durationInFrames * 0.65);
  const distort = interpolate(frame, [driftStart, durationInFrames], [0, 1.3], CLAMP);

  const pairLines = [
    { y1: 180, y2: 184 + distort * 24, label: 'EYES' },
    { y1: 245, y2: 245 - distort * 20, label: 'NOSE' },
    { y1: 315, y2: 320 + distort * 28, label: 'MOUTH' },
  ];

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 28 }}>
      <ClickTrigger frames={[12, 24, 36]} volume={0.3} />
      <SceneHeader
        stepLabel="STEP 2 • EXISTING ASSUMPTION"
        headline="Compare eyes + nose + mouth?"
      />

      <div
        style={{
          position: 'relative',
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 34,
          marginTop: 18,
          transform: `scale(${interpolate(cardsPop, [0, 1], [0.94, 1], CLAMP)})`,
        }}
      >
        {[
          { src: ASSETS.front, label: 'PHOTO A' },
          { src: ASSETS.glasses, label: 'PHOTO B' },
        ].map((item, idx) => (
          <div
            key={item.label}
            style={{
              position: 'relative',
              height: 600,
              borderRadius: 28,
              overflow: 'hidden',
              border: `2px solid ${distort > 0.35 ? PALETTE.amber : PALETTE.electric}`,
              backgroundColor: PALETTE.surface,
            }}
          >
            <Img
              src={staticFile(item.src)}
              style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 20%' }}
            />
            <FaceLandmarksSvg
              color={distort > 0.35 ? PALETTE.amber : PALETTE.cyanGlow}
              distortion={idx === 1 ? distort : -distort * 0.4}
              progress={scanProg}
            />
            <div
              style={{
                position: 'absolute',
                top: 16,
                left: 16,
                padding: '6px 14px',
                borderRadius: 10,
                backgroundColor: 'rgba(5,9,17,0.84)',
                border: '1px solid rgba(255,255,255,0.2)',
                fontSize: 18,
                fontWeight: 800,
              }}
            >
              {item.label}
            </div>
          </div>
        ))}

        {/* Thin dashed lines connecting corresponding facial points */}
        <svg
          viewBox="0 0 940 600"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            pointerEvents: 'none',
            opacity: scanProg,
          }}
        >
          {pairLines.map((line, i) => (
            <g key={i}>
              <line
                x1={310}
                y1={line.y1}
                x2={630}
                y2={line.y2}
                stroke={distort > 0.35 ? PALETTE.amber : PALETTE.cyanGlow}
                strokeWidth={3}
                strokeDasharray="8 6"
              />
              <rect
                x={420}
                y={(line.y1 + line.y2) / 2 - 16}
                width={100}
                height={32}
                rx={10}
                fill="#091224"
                stroke={distort > 0.35 ? PALETTE.amber : PALETTE.cyanGlow}
                strokeWidth={2}
              />
              <text
                x={470}
                y={(line.y1 + line.y2) / 2 + 6}
                textAnchor="middle"
                fill="#F8FAFC"
                fontSize={16}
                fontWeight={900}
              >
                {line.label}
              </text>
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 4: SAME FACE, DIFFERENT APPEARANCE (0:08.6-0:13.7)                   */
/* -------------------------------------------------------------------------- */
const Scene4AppearanceShift: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const phaseLen = Math.max(1, durationInFrames / 4);
  const phaseIndex = Math.min(3, Math.floor(frame / phaseLen));
  const localPhase = (frame - phaseIndex * phaseLen) / phaseLen;

  const states = [
    {
      label: 'LIGHTING: BRIGHT → DARK',
      leftTag: 'BRIGHT',
      rightTag: 'DARK',
      src: ASSETS.front,
      filter: `brightness(${interpolate(localPhase, [0, 1], [1.22, 0.36], CLAMP)}) contrast(1.18)`,
      angle: 0,
    },
    {
      label: 'ANGLE: FRONT → SIDE VIEW',
      leftTag: 'FRONT VIEW',
      rightTag: 'SIDE VIEW',
      src: ASSETS.side,
      filter: 'contrast(1.08)',
      angle: interpolate(localPhase, [0, 0.4, 1], [-2, 0, 2], CLAMP),
    },
    {
      label: 'ACCESSORIES: NO GLASSES → GLASSES',
      leftTag: 'NO GLASSES',
      rightTag: 'GLASSES',
      src: ASSETS.glasses,
      filter: 'saturate(1.06)',
      angle: 0,
    },
    {
      label: 'FACIAL HAIR: CLEAN-SHAVEN → BEARD',
      leftTag: 'CLEAN',
      rightTag: 'BEARD',
      src: ASSETS.beard,
      filter: 'contrast(1.1)',
      angle: 0,
    },
  ];

  const active = states[phaseIndex];
  const clickFrames = [1, 2, 3].map((idx) => Math.round(idx * phaseLen));

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 24 }}>
      <ClickTrigger frames={clickFrames} volume={0.35} />
      <SceneHeader
        stepLabel="STEP 3 • WHY PIXELS FAIL"
        headline="Lighting changes. Angle changes. Appearance changes."
      />

      <div
        style={{
          position: 'relative',
          height: 670,
          borderRadius: 34,
          overflow: 'hidden',
          border: `2.5px solid ${PALETTE.electric}`,
          boxShadow: '0 24px 70px rgba(37, 99, 235, 0.25)',
          backgroundColor: '#03060D',
        }}
      >
        <Img
          src={staticFile(active.src)}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center 20%',
            filter: active.filter,
            transform: `scale(1.04) rotate(${active.angle}deg)`,
          }}
        />
        <CornerBrackets color={PALETTE.electric} size={38} />
        <div
          style={{
            position: 'absolute',
            bottom: 24,
            left: 24,
            right: 24,
            padding: '18px 22px',
            borderRadius: 20,
            backgroundColor: 'rgba(5, 9, 17, 0.88)',
            border: `2px solid ${PALETTE.cyanGlow}`,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <span style={{ fontSize: 25, fontWeight: 900, color: PALETTE.cyanGlow }}>
            {active.label}
          </span>
          <span style={{ fontSize: 20, fontWeight: 800, color: PALETTE.white }}>
            {phaseIndex + 1} / 4
          </span>
        </div>
      </div>

      {/* 4-step transformation strip */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
        {['Lighting', 'Side View', 'Glasses', 'Beard'].map((chip, idx) => {
          const isOn = idx === phaseIndex;
          return (
            <div
              key={chip}
              style={{
                padding: '14px 10px',
                borderRadius: 16,
                textAlign: 'center',
                fontSize: 20,
                fontWeight: 900,
                backgroundColor: isOn ? PALETTE.blue : PALETTE.surfaceSoft,
                border: `1.5px solid ${isOn ? PALETTE.cyanGlow : 'rgba(255,255,255,0.14)'}`,
                color: '#FFFFFF',
              }}
            >
              {chip}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 5: THE FAILURE (0:13.7-0:18.2)                                       */
/* -------------------------------------------------------------------------- */
const Scene5Failure: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const scorePct = Math.round(interpolate(frame, [6, 52], [82, 18], CLAMP));
  const crossPop = spring({
    frame: Math.max(0, frame - 26),
    fps,
    config: { damping: 12, stiffness: 230 },
  });

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 26 }}>
      <ClickTrigger frames={[28]} volume={0.36} />
      <SceneHeader
        stepLabel="PIXEL COMPARISON FAILED"
        headline="Pixel-by-pixel matching isn't enough."
        accent={PALETTE.red}
      />

      <div
        style={{
          position: 'relative',
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 28,
          marginTop: 8,
        }}
      >
        {[
          { src: ASSETS.front, filter: 'none', drift: -1.4 },
          { src: ASSETS.beard, filter: 'brightness(0.65) contrast(1.25)', drift: 1.8 },
        ].map((card, i) => (
          <div
            key={i}
            style={{
              position: 'relative',
              height: 500,
              borderRadius: 26,
              overflow: 'hidden',
              border: `2.5px solid ${PALETTE.red}`,
              backgroundColor: '#090D16',
            }}
          >
            <Img
              src={staticFile(card.src)}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: 'center 20%',
                filter: card.filter,
              }}
            />
            <FaceLandmarksSvg color={PALETTE.red} distortion={card.drift} />
          </div>
        ))}

        {/* Big Red Cross Badge */}
        <div
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            width: 112,
            height: 112,
            borderRadius: '50%',
            backgroundColor: PALETTE.red,
            border: '5px solid #050911',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 50px rgba(239, 68, 68, 0.75)',
            transform: `translate(-50%, -50%) scale(${interpolate(crossPop, [0, 1], [0.2, 1], CLAMP)})`,
            opacity: interpolate(crossPop, [0, 1], [0, 1], CLAMP),
          }}
        >
          <span style={{ fontSize: 60, fontWeight: 900, color: '#FFFFFF', lineHeight: 1 }}>
            ✕
          </span>
        </div>
      </div>

      {/* Dropping Similarity Meter */}
      <div
        style={{
          padding: '22px 26px',
          borderRadius: 24,
          backgroundColor: PALETTE.surfaceSoft,
          border: `2px solid ${PALETTE.red}88`,
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: 22, fontWeight: 800, color: PALETTE.white }}>
            PIXEL OVERLAP SCORE
          </span>
          <span style={{ fontSize: 34, fontWeight: 900, color: PALETTE.red }}>
            {scorePct}%
          </span>
        </div>
        <div
          style={{
            width: '100%',
            height: 18,
            borderRadius: 999,
            backgroundColor: 'rgba(255,255,255,0.1)',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              width: `${scorePct}%`,
              height: '100%',
              borderRadius: 999,
              backgroundColor: scorePct > 45 ? PALETTE.amber : PALETTE.red,
            }}
          />
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 6: INTRODUCE MACHINE LEARNING (0:18.2-0:20.0)                        */
/* -------------------------------------------------------------------------- */
const Scene6IntroML: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cardPop = spring({ frame, fps, config: { damping: 14, stiffness: 200 } });
  const meshProgress = interpolate(frame, [6, 26], [0, 1], CLAMP);

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 28 }}>
      <ClickTrigger frames={[10]} volume={0.34} />
      <SceneHeader
        stepLabel="STEP 4 • THE SOLUTION"
        headline="Machine Learning"
        accent={PALETTE.cyanGlow}
      />

      <div
        style={{
          position: 'relative',
          height: 760,
          borderRadius: 34,
          overflow: 'hidden',
          border: `2.5px solid ${PALETTE.cyanGlow}`,
          boxShadow: '0 0 70px rgba(0, 229, 255, 0.28)',
          backgroundColor: '#050B16',
          transform: `scale(${interpolate(cardPop, [0, 1], [0.9, 1], CLAMP)})`,
        }}
      >
        <Img
          src={staticFile(ASSETS.front)}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center 22%',
            opacity: interpolate(meshProgress, [0, 1], [0.95, 0.35], CLAMP),
          }}
        />
        <div style={{ position: 'absolute', inset: 0 }}>
          <FaceConstellationSvg progress={meshProgress} pulseFrame={frame} />
        </div>
        <CornerBrackets size={44} />
        <div
          style={{
            position: 'absolute',
            bottom: 26,
            left: 26,
            right: 26,
            padding: '16px 22px',
            borderRadius: 18,
            backgroundColor: 'rgba(5, 9, 17, 0.88)',
            border: `1.5px solid ${PALETTE.cyanGlow}`,
            display: 'flex',
            justifyContent: 'space-between',
          }}
        >
          <span style={{ fontSize: 22, fontWeight: 900, color: PALETTE.cyanGlow }}>
            NEURAL FEATURE EXTRACTOR
          </span>
          <span style={{ fontSize: 22, fontWeight: 800, color: PALETTE.white }}>
            ACTIVE
          </span>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 7: FACE EMBEDDINGS - VECTOR NUMBERS (0:20.0-0:23.6)                  */
/* -------------------------------------------------------------------------- */
const Scene7FaceVector: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const vectorValues = [
    '0.21',
    '-0.48',
    '0.73',
    '0.12',
    '-0.34',
    '0.89',
    '0.05',
    '-0.61',
    '0.44',
    '-0.19',
    '0.67',
    '...',
  ];

  const arrowProg = interpolate(frame, [10, 26], [0, 1], CLAMP);

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 26 }}>
      <ClickTrigger frames={[14, 24, 34, 44]} volume={0.3} />
      <SceneHeader
        stepLabel="NUMERICAL ENCODING"
        headline="FACE → NUMERICAL REPRESENTATION"
        accent={PALETTE.cyanGlow}
      />

      {/* Top Face Scanner Box */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 22,
          padding: 20,
          borderRadius: 28,
          backgroundColor: PALETTE.surfaceSoft,
          border: `2px solid ${PALETTE.electric}`,
        }}
      >
        <div
          style={{
            position: 'relative',
            width: 240,
            height: 290,
            borderRadius: 22,
            overflow: 'hidden',
            border: `2px solid ${PALETTE.cyanGlow}`,
            flexShrink: 0,
          }}
        >
          <Img
            src={staticFile(ASSETS.front)}
            style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 20%' }}
          />
          <div style={{ position: 'absolute', inset: 0 }}>
            <FaceConstellationSvg progress={0.95} pulseFrame={frame} />
          </div>
        </div>

        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <span style={{ fontSize: 20, fontWeight: 900, color: PALETTE.cyanGlow, letterSpacing: '0.08em' }}>
            CNN / FACE NET MODEL
          </span>
          <span style={{ fontSize: 30, fontWeight: 900, color: PALETTE.white, lineHeight: 1.2 }}>
            Converts facial structure into numbers
          </span>
          <div
            style={{
              height: 6,
              width: `${arrowProg * 100}%`,
              borderRadius: 99,
              background: `linear-gradient(90deg, ${PALETTE.blue}, ${PALETTE.cyanGlow})`,
              boxShadow: `0 0 18px ${PALETTE.cyanGlow}`,
            }}
          />
        </div>
      </div>

      {/* Animated Embedding Vector Array */}
      <div
        style={{
          padding: '28px 26px',
          borderRadius: 30,
          backgroundColor: '#070E1C',
          border: `2.5px solid ${PALETTE.cyanGlow}`,
          boxShadow: '0 20px 60px rgba(0, 229, 255, 0.2)',
          display: 'flex',
          flexDirection: 'column',
          gap: 20,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: 22, fontWeight: 800, color: PALETTE.muted, fontFamily: 'monospace' }}>
            embedding_vector = [
          </span>
          <span
            style={{
              padding: '6px 14px',
              borderRadius: 999,
              backgroundColor: `${PALETTE.blue}44`,
              border: `1px solid ${PALETTE.electric}`,
              fontSize: 18,
              fontWeight: 900,
              color: PALETTE.cyanGlow,
            }}
          >
            128-D VECTOR
          </span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14 }}>
          {vectorValues.map((val, idx) => {
            const pop = spring({
              frame: Math.max(0, frame - (10 + idx * 3.2)),
              fps,
              config: { damping: 14, stiffness: 220 },
            });
            const isNeg = val.startsWith('-');
            return (
              <div
                key={idx}
                style={{
                  padding: '18px 10px',
                  borderRadius: 16,
                  backgroundColor: 'rgba(37, 99, 235, 0.16)',
                  border: `1.5px solid ${isNeg ? PALETTE.electric : PALETTE.cyanGlow}`,
                  textAlign: 'center',
                  fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
                  fontSize: 30,
                  fontWeight: 900,
                  color: PALETTE.white,
                  opacity: interpolate(pop, [0, 1], [0, 1], CLAMP),
                  transform: `translateY(${interpolate(pop, [0, 1], [18, 0], CLAMP)}px) scale(${interpolate(pop, [0, 1], [0.85, 1], CLAMP)})`,
                }}
              >
                {val}
              </div>
            );
          })}
        </div>

        <span style={{ fontSize: 22, fontWeight: 800, color: PALETTE.muted, fontFamily: 'monospace' }}>
          ]
        </span>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 8: 3D MATHEMATICAL FACE EMBEDDING SPACE (0:23.6-0:35.1)              */
/* -------------------------------------------------------------------------- */
const Scene8EmbeddingSpace: React.FC<{ spaceSubCueStart: number }> = ({
  spaceSubCueStart,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const showSimilarityPhase = frame >= spaceSubCueStart;
  const clusterPop = spring({
    frame: Math.max(0, frame - Math.max(12, spaceSubCueStart)),
    fps,
    config: { damping: 16, stiffness: 170 },
  });
  const distLineProg = interpolate(
    frame,
    [spaceSubCueStart + 18, spaceSubCueStart + 58],
    [0, 1],
    CLAMP
  );

  const headline = showSimilarityPhase
    ? 'Similar faces → Similar representations'
    : 'FACE EMBEDDING';

  // Person A cluster (close together in 3D space)
  const personANodes = [
    { x: 245, y: 215, img: ASSETS.front, label: 'Front' },
    { x: 315, y: 255, img: ASSETS.glasses, label: 'Glasses' },
    { x: 270, y: 292, img: ASSETS.side, label: 'Side' },
  ];
  // Person B point (far away in 3D space)
  const personBNode = { x: 675, y: 155, img: ASSETS.other, label: 'Other Person' };

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 22 }}>
      <ClickTrigger
        frames={[Math.max(12, spaceSubCueStart + 6), spaceSubCueStart + 36]}
        volume={0.34}
      />
      <SceneHeader
        stepLabel="MATHEMATICAL VECTOR SPACE"
        headline={headline}
        accent={PALETTE.cyanGlow}
      />

      <div
        style={{
          position: 'relative',
          width: '100%',
          height: 690,
          borderRadius: 32,
          backgroundColor: '#060C19',
          border: `2px solid ${PALETTE.electric}88`,
          boxShadow: '0 24px 80px rgba(37, 99, 235, 0.25)',
          overflow: 'hidden',
        }}
      >
        <svg viewBox="0 0 860 640" style={{ width: '100%', height: '100%' }}>
          {/* 3D Isometric Floor & Walls Grid */}
          <g stroke="rgba(56, 189, 248, 0.14)" strokeWidth={1.5}>
            {[0, 1, 2, 3, 4].map((i) => (
              <line key={`g1-${i}`} x1={120 + i * 140} y1={460} x2={250 + i * 140} y2={350} />
            ))}
            {[0, 1, 2, 3].map((i) => (
              <line
                key={`g2-${i}`}
                x1={120 + i * 42}
                y1={460 - i * 36}
                x2={740 + i * 42}
                y2={460 - i * 36}
              />
            ))}
          </g>

          {/* 3D Coordinate Axes (X, Y, Z) */}
          <g stroke={PALETTE.electric} strokeWidth={3} strokeLinecap="round">
            {/* Origin at (150, 460) */}
            <line x1={150} y1={460} x2={150} y2={78} />
            <line x1={150} y1={460} x2={790} y2={460} />
            <line x1={150} y1={460} x2={340} y2={290} />
          </g>
          <text x={165} y={92} fill={PALETTE.cyanGlow} fontSize={22} fontWeight={800}>
            dim₂ (Structure)
          </text>
          <text x={600} y={495} fill={PALETTE.cyanGlow} fontSize={22} fontWeight={800}>
            dim₁ (Identity)
          </text>
          <text x={352} y={292} fill={PALETTE.electric} fontSize={20} fontWeight={800}>
            dim₃
          </text>

          {/* Same-person tight cluster halo */}
          <ellipse
            cx={278}
            cy={254}
            rx={116}
            ry={88}
            fill="rgba(0, 229, 255, 0.1)"
            stroke={PALETTE.cyanGlow}
            strokeWidth={2.5}
            strokeDasharray="8 6"
            opacity={interpolate(clusterPop, [0, 1], [0, 1], CLAMP)}
          />

          {/* Small distance line inside same-person cluster */}
          <g opacity={distLineProg}>
            <line
              x1={personANodes[0].x}
              y1={personANodes[0].y}
              x2={personANodes[1].x}
              y2={personANodes[1].y}
              stroke={PALETTE.emerald}
              strokeWidth={4}
            />
            <rect x={215} y={152} width={155} height={34} rx={10} fill="#064E3B" stroke={PALETTE.emerald} strokeWidth={2} />
            <text x={292} y={175} textAnchor="middle" fill="#ECFDF5" fontSize={18} fontWeight={900}>
              dist = 0.12 (CLOSE)
            </text>
          </g>

          {/* Large distance line to different person */}
          <g opacity={distLineProg}>
            <line
              x1={personANodes[1].x}
              y1={personANodes[1].y}
              x2={personBNode.x}
              y2={personBNode.y}
              stroke={PALETTE.red}
              strokeWidth={3.5}
              strokeDasharray="10 8"
            />
            <rect x={425} y={176} width={175} height={36} rx={10} fill="#450A0A" stroke={PALETTE.red} strokeWidth={2} />
            <text x={512} y={200} textAnchor="middle" fill="#FEF2F2" fontSize={18} fontWeight={900}>
              dist = 0.94 (FAR)
            </text>
          </g>

          {/* Person B distant cluster halo */}
          <circle
            cx={personBNode.x}
            cy={personBNode.y}
            r={64}
            fill="rgba(239, 68, 68, 0.12)"
            stroke={PALETTE.red}
            strokeWidth={2}
            strokeDasharray="6 6"
            opacity={interpolate(clusterPop, [0, 1], [0, 1], CLAMP)}
          />
        </svg>

        {/* Circular Portrait Nodes positioned over the 3D SVG points */}
        {personANodes.map((node, idx) => {
          const leftPct = (node.x / 860) * 100;
          const topPct = (node.y / 640) * 100;
          return (
            <div
              key={node.label}
              style={{
                position: 'absolute',
                left: `${leftPct}%`,
                top: `${topPct}%`,
                width: 78,
                height: 78,
                borderRadius: '50%',
                overflow: 'hidden',
                border: `3.5px solid ${PALETTE.cyanGlow}`,
                boxShadow: '0 0 22px rgba(0, 229, 255, 0.65)',
                transform: `translate(-50%, -50%) scale(${interpolate(clusterPop, [0, 1], [0.5 + idx * 0.05, 1], CLAMP)})`,
              }}
            >
              <Img
                src={staticFile(node.img)}
                style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 20%' }}
              />
            </div>
          );
        })}

        <div
          style={{
            position: 'absolute',
            left: `${(personBNode.x / 860) * 100}%`,
            top: `${(personBNode.y / 640) * 100}%`,
            width: 82,
            height: 82,
            borderRadius: '50%',
            overflow: 'hidden',
            border: `3.5px solid ${PALETTE.red}`,
            boxShadow: '0 0 22px rgba(239, 68, 68, 0.55)',
            transform: `translate(-50%, -50%) scale(${interpolate(clusterPop, [0, 1], [0.5, 1], CLAMP)})`,
          }}
        >
          <Img
            src={staticFile(personBNode.img)}
            style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 20%' }}
          />
        </div>

        {/* Educational Legend Footer inside chart */}
        <div
          style={{
            position: 'absolute',
            bottom: 20,
            left: 24,
            right: 24,
            padding: '16px 22px',
            borderRadius: 18,
            backgroundColor: 'rgba(5, 9, 17, 0.9)',
            border: `1.5px solid ${PALETTE.electric}66`,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <span style={{ fontSize: 22, fontWeight: 900, color: PALETTE.emerald }}>
            ● Close Distance = Same Person
          </span>
          <span style={{ fontSize: 22, fontWeight: 900, color: PALETTE.red }}>
            ● Far Distance = Different
          </span>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 9: GOOGLE PHOTOS IN ACTION (0:35.1-0:41.5)                           */
/* -------------------------------------------------------------------------- */
const Scene9GooglePhotosUI: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const photos = [
    { src: ASSETS.front, startX: -140, startY: -180, enter: 4 },
    { src: ASSETS.younger, startX: 160, startY: -160, enter: 24 },
    { src: ASSETS.glasses, startX: -150, startY: 160, enter: 44 },
    { src: ASSETS.beard, startX: 170, startY: 180, enter: 64 },
  ];

  const groupedCount = photos.filter((p) => frame >= p.enter + 18).length;

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 24 }}>
      <ClickTrigger frames={[18, 38, 58, 78]} volume={0.35} />
      <SceneHeader
        stepLabel="STEP 5 • GOOGLE PHOTOS IN ACTION"
        headline="Different photos → One person"
      />

      {/* Google Photos Inspired People Grouping Interface */}
      <div
        style={{
          padding: 26,
          borderRadius: 34,
          backgroundColor: '#0D1322',
          border: `2px solid ${PALETTE.electric}77`,
          boxShadow: '0 24px 80px rgba(37, 99, 235, 0.25)',
          display: 'flex',
          flexDirection: 'column',
          gap: 22,
        }}
      >
        {/* App Header Bar */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingBottom: 16,
            borderBottom: '1px solid rgba(255,255,255,0.1)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div
              style={{
                width: 66,
                height: 66,
                borderRadius: '50%',
                overflow: 'hidden',
                border: `3px solid ${PALETTE.cyanGlow}`,
              }}
            >
              <Img
                src={staticFile(ASSETS.front)}
                style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 18%' }}
              />
            </div>
            <div>
              <div style={{ fontSize: 28, fontWeight: 900, color: PALETTE.white }}>
                People • Album
              </div>
              <div style={{ fontSize: 19, fontWeight: 700, color: PALETTE.cyanGlow }}>
                Clustered by Face Embedding
              </div>
            </div>
          </div>
          <div
            style={{
              padding: '10px 18px',
              borderRadius: 999,
              backgroundColor: `${PALETTE.blue}44`,
              border: `1.5px solid ${PALETTE.cyanGlow}`,
              fontSize: 22,
              fontWeight: 900,
              color: PALETTE.white,
            }}
          >
            {groupedCount} Photos
          </div>
        </div>

        {/* 2x2 Album Grid where photos fly in and snap into place */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
          {photos.map((photo, idx) => {
            const snap = spring({
              frame: Math.max(0, frame - photo.enter),
              fps,
              config: { damping: 14, stiffness: 190 },
            });
            const tx = interpolate(snap, [0, 1], [photo.startX, 0], CLAMP);
            const ty = interpolate(snap, [0, 1], [photo.startY, 0], CLAMP);
            const scale = interpolate(snap, [0, 1], [0.7, 1], CLAMP);
            return (
              <div
                key={idx}
                style={{
                  position: 'relative',
                  height: 270,
                  borderRadius: 22,
                  overflow: 'hidden',
                  border: `2px solid ${snap > 0.9 ? PALETTE.cyanGlow : PALETTE.electric}`,
                  opacity: interpolate(snap, [0, 1], [0, 1], CLAMP),
                  transform: `translate(${tx}px, ${ty}px) scale(${scale})`,
                }}
              >
                <Img
                  src={staticFile(photo.src)}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 20%' }}
                />
                <div
                  style={{
                    position: 'absolute',
                    top: 12,
                    right: 12,
                    width: 34,
                    height: 34,
                    borderRadius: '50%',
                    backgroundColor: PALETTE.blue,
                    border: `2px solid ${PALETTE.cyanGlow}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 18,
                    fontWeight: 900,
                    color: '#FFF',
                  }}
                >
                  ✓
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 10: THE SURPRISING DETAIL - NO FACE VISIBLE (0:41.5-0:50.5)          */
/* -------------------------------------------------------------------------- */
const Scene10ContextClues: React.FC<{ hiddenSubCueStart: number }> = ({
  hiddenSubCueStart,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cluesProg = spring({
    frame: Math.max(0, frame - 26),
    fps,
    config: { damping: 14, stiffness: 180 },
  });
  const connectorProg = interpolate(
    frame,
    [Math.max(36, hiddenSubCueStart - 20), hiddenSubCueStart + 20],
    [0, 1],
    CLAMP
  );

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 24 }}>
      <ClickTrigger frames={[28, hiddenSubCueStart]} volume={0.35} />
      <SceneHeader
        stepLabel="NO FACE? NO PROBLEM"
        headline="Sometimes, even the face isn't visible!"
        accent={PALETTE.cyanGlow}
      />

      <div
        style={{
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          gap: 24,
        }}
      >
        {[
          { src: ASSETS.friends1, time: 'PHOTO 1 • 05:14:10 PM' },
          { src: ASSETS.friends2, time: 'PHOTO 2 • 05:14:52 PM (+42s)' },
        ].map((item, idx) => (
          <div
            key={item.time}
            style={{
              position: 'relative',
              height: 350,
              borderRadius: 28,
              overflow: 'hidden',
              border: `2.5px solid ${PALETTE.cyanGlow}`,
              boxShadow: '0 16px 50px rgba(0, 229, 255, 0.2)',
            }}
          >
            <Img
              src={staticFile(item.src)}
              style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 42%' }}
            />
            <div
              style={{
                position: 'absolute',
                top: 16,
                left: 16,
                padding: '8px 16px',
                borderRadius: 12,
                backgroundColor: 'rgba(5,9,17,0.88)',
                border: `1.5px solid ${PALETTE.cyanGlow}`,
                fontSize: 19,
                fontWeight: 900,
                color: PALETTE.white,
              }}
            >
              {item.time}
            </div>

            {/* Face Hidden badge */}
            <div
              style={{
                position: 'absolute',
                top: 16,
                right: 16,
                padding: '8px 14px',
                borderRadius: 12,
                backgroundColor: 'rgba(239, 68, 68, 0.9)',
                fontSize: 17,
                fontWeight: 900,
                color: '#FFFFFF',
                opacity: interpolate(cluesProg, [0, 1], [0, 1], CLAMP),
              }}
            >
              FACE HIDDEN
            </div>

            {/* Matching Clothing Highlight Boxes */}
            <div
              style={{
                position: 'absolute',
                left: idx === 0 ? '28%' : '42%',
                top: '44%',
                width: '18%',
                height: '30%',
                borderRadius: 14,
                border: `3px dashed ${PALETTE.cyanGlow}`,
                boxShadow: `0 0 20px ${PALETTE.cyanGlow}`,
                opacity: interpolate(cluesProg, [0, 1], [0, 1], CLAMP),
              }}
            />
            <div
              style={{
                position: 'absolute',
                left: idx === 0 ? '49%' : '59%',
                top: '38%',
                width: '20%',
                height: '34%',
                borderRadius: 14,
                border: `3px dashed ${PALETTE.amber}`,
                boxShadow: `0 0 20px ${PALETTE.amber}`,
                opacity: interpolate(cluesProg, [0, 1], [0, 1], CLAMP),
              }}
            />
          </div>
        ))}

        {/* Glowing Timeline + Outfit Connector Bridge */}
        <div
          style={{
            padding: '18px 24px',
            borderRadius: 22,
            backgroundColor: '#0A162B',
            border: `2px solid ${PALETTE.cyanGlow}`,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            opacity: connectorProg,
            boxShadow: '0 0 36px rgba(0, 229, 255, 0.35)',
          }}
        >
          <span style={{ fontSize: 22, fontWeight: 900, color: PALETTE.cyanGlow }}>
            TIMELINE: +42s APART
          </span>
          <span style={{ fontSize: 22, fontWeight: 900, color: PALETTE.white }}>
            SAME CLOTHING MATCHED ✓
          </span>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 11: FINAL TAKEAWAY - MERGE 3 PORTRAITS (0:50.6-0:56.9)               */
/* -------------------------------------------------------------------------- */
const Scene11Takeaway: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const merge = spring({
    frame: Math.max(0, frame - 16),
    fps,
    config: { damping: 16, stiffness: 150 },
  });
  const zoomOut = interpolate(frame, [0, durationInFrames], [1.05, 0.94], CLAMP);

  const cards = [
    { src: ASSETS.younger, spreadX: -240, finalX: -120, rotate: -6 },
    { src: ASSETS.glasses, spreadX: 0, finalX: 0, rotate: 0 },
    { src: ASSETS.side, spreadX: 240, finalX: 120, rotate: 6 },
  ];

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 28 }}>
      <ClickTrigger frames={[20]} volume={0.34} />
      <SceneHeader
        stepLabel="STEP 6 • KEY TAKEAWAY"
        headline="Not identical pictures. Same identity."
        accent={PALETTE.cyanGlow}
      />

      <div
        style={{
          position: 'relative',
          height: 650,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transform: `scale(${zoomOut})`,
        }}
      >
        {cards.map((card, idx) => {
          const x = interpolate(merge, [0, 1], [card.spreadX, card.finalX], CLAMP);
          const rot = interpolate(merge, [0, 1], [card.rotate * 2, card.rotate], CLAMP);
          return (
            <div
              key={idx}
              style={{
                position: 'absolute',
                width: 340,
                height: 460,
                borderRadius: 28,
                overflow: 'hidden',
                border: `3px solid ${PALETTE.cyanGlow}`,
                boxShadow: '0 24px 70px rgba(0, 229, 255, 0.25)',
                transform: `translateX(${x}px) rotate(${rot}deg)`,
                zIndex: idx === 1 ? 3 : 2,
              }}
            >
              <Img
                src={staticFile(card.src)}
                style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 20%' }}
              />
            </div>
          );
        })}

        <div
          style={{
            position: 'absolute',
            bottom: 18,
            padding: '16px 34px',
            borderRadius: 999,
            backgroundColor: PALETTE.blue,
            border: `2px solid ${PALETTE.cyanGlow}`,
            boxShadow: '0 0 40px rgba(0, 229, 255, 0.5)',
            zIndex: 5,
            opacity: interpolate(merge, [0, 1], [0, 1], CLAMP),
          }}
        >
          <span style={{ fontSize: 26, fontWeight: 900, color: '#FFFFFF' }}>
            1 GROUPED IDENTITY
          </span>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 12: CLOSING FRAME + FADE TO BLACK (0:56.9-END)                       */
/* -------------------------------------------------------------------------- */
const Scene12Closing: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const pop = spring({ frame, fps, config: { damping: 16, stiffness: 170 } });
  const fadeOut = interpolate(
    frame,
    [Math.max(10, durationInFrames - 16), durationInFrames],
    [1, 0],
    CLAMP
  );

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 32,
        opacity: fadeOut,
        transform: `scale(${interpolate(pop, [0, 1], [0.92, 1], CLAMP)})`,
      }}
    >
      <div
        style={{
          padding: '10px 22px',
          borderRadius: 999,
          backgroundColor: `${PALETTE.blue}33`,
          border: `1.5px solid ${PALETTE.cyanGlow}`,
          fontSize: 20,
          fontWeight: 900,
          letterSpacing: '0.12em',
          color: PALETTE.cyanGlow,
        }}
      >
        DAY 2 / MACHINE LEARNING
      </div>

      <div
        style={{
          width: 340,
          height: 390,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(0,229,255,0.16) 0%, transparent 72%)',
          border: `2px solid ${PALETTE.electric}66`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 36,
          boxShadow: '0 0 70px rgba(37, 99, 235, 0.35)',
        }}
      >
        <FaceConstellationSvg progress={1} pulseFrame={frame * 1.3} />
      </div>

      <h2
        style={{
          margin: 0,
          fontSize: 56,
          lineHeight: 1.12,
          fontWeight: 900,
          textAlign: 'center',
          color: PALETTE.white,
          letterSpacing: '-0.03em',
          maxWidth: 820,
        }}
      >
        Everyday technology.
        <br />
        <span style={{ color: PALETTE.cyanGlow }}>Hidden intelligence.</span>
      </h2>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* MAIN COMPOSITION                                                           */
/* -------------------------------------------------------------------------- */
export const GooglePhotosFaceRecognitionVideo: React.FC<
  GooglePhotosFaceRecognitionProps
> = ({ timings }) => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();

  const cues = timings.cues;
  const words = timings.words ?? [];

  const s1 = cues.s1_question?.startFrame ?? 0;
  const s2 = cues.s2_challenge?.startFrame ?? 51;
  const s3 = cues.s3_obvious?.startFrame ?? 155;
  const s4 = cues.s4_appearance?.startFrame ?? 259;
  const s5 = cues.s5_failure?.startFrame ?? 411;
  const s6 = cues.s6_ml?.startFrame ?? 545;
  const s7 = cues.s7_embedding?.startFrame ?? 599;
  const s8a = cues.s8_intro?.startFrame ?? 709;
  const s8b = cues.s8_space?.startFrame ?? 798;
  const s9 = cues.s9_gphotos?.startFrame ?? 1053;
  const s10a = cues.s10_clues?.startFrame ?? 1247;
  const s10b = cues.s10_hidden?.startFrame ?? 1458;
  const s11 = cues.s11_takeaway?.startFrame ?? 1520;
  const s12 = cues.s12_closing?.startFrame ?? 1708;

  const boundaries = [s1, s2, s3, s4, s5, s6, s7, s8a, s9, s10a, s11, s12, durationInFrames];
  let sceneIdx = 0;
  for (let i = 0; i < 12; i++) {
    if (frame >= boundaries[i]) sceneIdx = i;
  }

  const segStart = boundaries[sceneIdx];
  const segEnd = boundaries[sceneIdx + 1];
  const sceneProgress = segEnd > segStart ? (frame - segStart) / (segEnd - segStart) : 0;

  const pages = useMemo(() => {
    const captions: Caption[] = words.map((w, i) => ({
      text: i === 0 ? w.word : ` ${w.word}`,
      startMs: Math.round(w.startSec * 1000),
      endMs: Math.round(w.endSec * 1000),
      timestampMs: Math.round(w.startSec * 1000),
      confidence: 1,
    }));
    return createTikTokStyleCaptions({
      captions,
      combineTokensWithinMilliseconds: 950,
    }).pages;
  }, [words]);

  const currentTimeMs = (frame / fps) * 1000;
  const activePage = useMemo(() => {
    return (
      pages.find(
        (p) =>
          currentTimeMs >= p.startMs &&
          currentTimeMs <= p.startMs + p.durationMs + 140
      ) ?? null
    );
  }, [pages, currentTimeMs]);

  const fadeToBlackOverlay = interpolate(
    frame,
    [Math.max(0, durationInFrames - 14), durationInFrames],
    [0, 1],
    CLAMP
  );

  return (
    <AbsoluteFill
      style={{
        backgroundColor: PALETTE.bg,
        color: PALETTE.white,
        fontFamily:
          'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        overflow: 'hidden',
      }}
    >
      {/* Mastered ElevenLabs Voiceover + Background Ambient Bed + Transition Whooshes */}
      <AudioTrack audioFile={timings.audioFile} />
      <Audio
        loop
        src={staticFile('audio/bg-ambient.wav')}
        volume={(f) =>
          f > durationInFrames - 22
            ? interpolate(
                f,
                [durationInFrames - 22, durationInFrames],
                [0.06, 0],
                CLAMP
              )
            : 0.06
        }
      />
      {/* Short cinematic impact + scene transitions using yesterday's whoosh.wav */}
      <Sequence from={0} durationInFrames={18}>
        <Audio src={staticFile('audio/whoosh.wav')} volume={0.4} />
      </Sequence>
      {[s2, s3, s4, s5, s6, s7, s8a, s9, s10a, s11, s12].map((tr, i) => (
        <Sequence key={`whoosh-${i}`} from={tr} durationInFrames={18}>
          <Audio src={staticFile('audio/whoosh.wav')} volume={0.26} />
        </Sequence>
      ))}

      {/* Subtle Tech Grid & Radial Electric Blue Glow */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px)',
          backgroundSize: '42px 42px',
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(circle at 50% 42%, rgba(37, 99, 235, 0.22) 0%, transparent 72%)',
        }}
      />

      {/* Top 12-Scene Story Progress Bar */}
      <div
        style={{
          position: 'absolute',
          top: 46,
          left: 48,
          right: 88,
          display: 'grid',
          gridTemplateColumns: 'repeat(12, 1fr)',
          gap: 6,
          zIndex: 30,
        }}
      >
        {Array.from({ length: 12 }).map((_, idx) => {
          const fill = idx < sceneIdx ? 1 : idx === sceneIdx ? Math.min(1, Math.max(0, sceneProgress)) : 0;
          return (
            <div
              key={idx}
              style={{
                height: 6,
                borderRadius: 999,
                backgroundColor: 'rgba(255,255,255,0.16)',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: `${fill * 100}%`,
                  height: '100%',
                  borderRadius: 999,
                  backgroundColor: idx === sceneIdx ? PALETTE.cyanGlow : PALETTE.white,
                }}
              />
            </div>
          );
        })}
      </div>

      {/* Main Visual Stage */}
      <div
        style={{
          position: 'absolute',
          top: 120,
          bottom: 360,
          left: 48,
          right: 86,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          zIndex: 15,
        }}
      >
        <Sequence from={s1} durationInFrames={Math.max(1, s2 - s1)}>
          <Scene1HookQuestion />
        </Sequence>
        <Sequence from={s2} durationInFrames={Math.max(1, s3 - s2)}>
          <Scene2ChallengeCollage />
        </Sequence>
        <Sequence from={s3} durationInFrames={Math.max(1, s4 - s3)}>
          <Scene3ObviousAssumption />
        </Sequence>
        <Sequence from={s4} durationInFrames={Math.max(1, s5 - s4)}>
          <Scene4AppearanceShift />
        </Sequence>
        <Sequence from={s5} durationInFrames={Math.max(1, s6 - s5)}>
          <Scene5Failure />
        </Sequence>
        <Sequence from={s6} durationInFrames={Math.max(1, s7 - s6)}>
          <Scene6IntroML />
        </Sequence>
        <Sequence from={s7} durationInFrames={Math.max(1, s8a - s7)}>
          <Scene7FaceVector />
        </Sequence>
        <Sequence from={s8a} durationInFrames={Math.max(1, s9 - s8a)}>
          <Scene8EmbeddingSpace spaceSubCueStart={Math.max(1, s8b - s8a)} />
        </Sequence>
        <Sequence from={s9} durationInFrames={Math.max(1, s10a - s9)}>
          <Scene9GooglePhotosUI />
        </Sequence>
        <Sequence from={s10a} durationInFrames={Math.max(1, s11 - s10a)}>
          <Scene10ContextClues hiddenSubCueStart={Math.max(1, s10b - s10a)} />
        </Sequence>
        <Sequence from={s11} durationInFrames={Math.max(1, s12 - s11)}>
          <Scene11Takeaway />
        </Sequence>
        <Sequence from={s12} durationInFrames={Math.max(1, durationInFrames - s12)}>
          <Scene12Closing />
        </Sequence>
      </div>

      {/* Highlighted Word-Synced Captions (safe lower third above Reels UI) */}
      <div
        style={{
          position: 'absolute',
          bottom: 190,
          left: 48,
          right: 88,
          zIndex: 25,
          display: 'flex',
          justifyContent: 'center',
          pointerEvents: 'none',
        }}
      >
        {activePage && sceneIdx < 11 && (
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              alignItems: 'center',
              gap: '8px 10px',
              padding: '14px 22px',
              borderRadius: 22,
              backgroundColor: 'rgba(5, 9, 17, 0.88)',
              border: `1.5px solid ${PALETTE.electric}55`,
              boxShadow: '0 14px 36px rgba(0, 0, 0, 0.5)',
            }}
          >
            {activePage.tokens.map((tok, i) => {
              const nextTok = activePage.tokens[i + 1];
              const isSpoken =
                currentTimeMs >= tok.fromMs &&
                (nextTok
                  ? currentTimeMs < nextTok.fromMs
                  : currentTimeMs <= tok.toMs + 140);
              return (
                <span
                  key={`${tok.text}-${tok.fromMs}-${i}`}
                  style={{
                    display: 'inline-block',
                    padding: isSpoken ? '5px 14px' : '5px 4px',
                    borderRadius: 12,
                    backgroundColor: isSpoken ? PALETTE.blue : 'transparent',
                    color: PALETTE.white,
                    fontSize: 36,
                    fontWeight: 900,
                    lineHeight: 1.16,
                    letterSpacing: '-0.02em',
                    boxShadow: isSpoken ? '0 0 24px rgba(0, 229, 255, 0.45)' : 'none',
                  }}
                >
                  {tok.text.trim()}
                </span>
              );
            })}
          </div>
        )}
      </div>

      {/* Quick Fade to Black at Very End */}
      {fadeToBlackOverlay > 0 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: '#000000',
            opacity: fadeToBlackOverlay,
            zIndex: 50,
            pointerEvents: 'none',
          }}
        />
      )}
    </AbsoluteFill>
  );
};
