import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import React, { useLayoutEffect, useMemo } from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import * as THREE from 'three';
import type { TimingsManifest } from '../../lib/types';
import { AudioTrack } from '../components/AudioTrack';

const BG_COLOR = '#050911';
const BLUE = '#3DA9FF';
const RED = '#FF5C7A';
const GOLD = '#FFC93C';
const WHITE = '#FFFFFF';
const BG_BEAT_PATH = 'audio/synthwave-beat.wav';

const CLAMP = {
  extrapolateLeft: 'clamp' as const,
  extrapolateRight: 'clamp' as const,
};

const EASE_OUT = Easing.out(Easing.cubic);
const EASE_IN_OUT = Easing.inOut(Easing.cubic);

const FONT_SANS =
  'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';

interface CloudPoint {
  id: number;
  x: number;
  y: number;
  z: number;
  label: 'red' | 'blue';
}

function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a += 0x6d2b79f5;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function generateSeededPoints(
  seed: number,
  count: number,
  spread = { x: 4.8, y: 2.7, z: 4.2 }
): CloudPoint[] {
  const rand = mulberry32(seed);
  const pts: CloudPoint[] = [];
  const half = Math.floor(count / 2);
  for (let i = 0; i < count; i++) {
    pts.push({
      id: i,
      x: (rand() - 0.5) * spread.x,
      y: 0.9 + rand() * spread.y,
      z: (rand() - 0.5) * spread.z,
      label: i < half ? 'red' : 'blue',
    });
  }
  return pts;
}

function dist3D(
  a: { x: number; y: number; z: number },
  b: { x: number; y: number; z: number }
): number {
  return Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
}

function computeKNearest(
  pts: CloudPoint[],
  target: { x: number; y: number; z: number },
  k: number
): CloudPoint[] {
  return [...pts].sort((a, b) => dist3D(a, target) - dist3D(b, target)).slice(0, k);
}

const KNN_POINTS = generateSeededPoints(10, 24);
const CUBE_POS = { x: 0.2, y: 2.25, z: 0.1 };
const NEAREST_3 = computeKNearest(KNN_POINTS, CUBE_POS, 3);
const NEAREST_IDS = new Set(NEAREST_3.map((p) => p.id));
const RED_VOTES = NEAREST_3.filter((p) => p.label === 'red').length;
const BLUE_VOTES = NEAREST_3.length - RED_VOTES;
const MAJORITY_COLOR = RED_VOTES >= BLUE_VOTES ? RED : BLUE;

interface BeatMarkers {
  hookEnd: number;
  setupStart: number;
  findStart: number;
  foundStart: number;
  voteStart: number;
  resultStart: number;
  totalFrames: number;
}

const CameraRig: React.FC<{
  radius: number;
  height: number;
  angle: number;
  lookAtY: number;
}> = ({ radius, height, angle, lookAtY }) => {
  const { camera } = useThree();
  useLayoutEffect(() => {
    camera.position.set(
      Math.sin(angle) * radius,
      height,
      Math.cos(angle) * radius
    );
    camera.lookAt(0, lookAtY, 0);
  }, [camera, radius, height, angle, lookAtY]);
  return null;
};

const StageFloor: React.FC = () => {
  return (
    <>
      <ambientLight intensity={0.78} />
      <directionalLight position={[6, 11, 7]} intensity={1.35} color="#ffffff" />

      <gridHelper args={[24, 24, '#1D3354', '#0E1C33']} position={[0, -0.02, 0]} />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]}>
        <ringGeometry args={[2.5, 2.72, 64]} />
        <meshBasicMaterial
          color={BLUE}
          transparent
          opacity={0.3}
          side={THREE.DoubleSide}
        />
      </mesh>
    </>
  );
};

const NeighborCylinder: React.FC<{
  from: { x: number; y: number; z: number };
  to: { x: number; y: number; z: number };
  progress: number;
  opacity: number;
}> = ({ from, to, progress, opacity }) => {
  const { mid, quat, len } = useMemo(() => {
    const a = new THREE.Vector3(from.x, from.y, from.z);
    const b = new THREE.Vector3(to.x, to.y, to.z);
    const curEnd = new THREE.Vector3().lerpVectors(a, b, progress);
    const dir = new THREE.Vector3().subVectors(curEnd, a);
    const length = dir.length();
    const midPt = new THREE.Vector3().addVectors(a, curEnd).multiplyScalar(0.5);
    const q = new THREE.Quaternion();
    if (length > 0.001) {
      q.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    }
    return {
      mid: [midPt.x, midPt.y, midPt.z] as [number, number, number],
      quat: q,
      len: Math.max(0.01, length),
    };
  }, [from.x, from.y, from.z, to.x, to.y, to.z, progress]);

  if (progress <= 0.02 || opacity <= 0.02) {
    return null;
  }

  return (
    <mesh position={mid} quaternion={quat}>
      <cylinderGeometry args={[0.048, 0.048, len, 10]} />
      <meshStandardMaterial
        color={GOLD}
        emissive={GOLD}
        emissiveIntensity={1.2}
        transparent
        opacity={opacity}
      />
    </mesh>
  );
};

const KnnScene3D: React.FC<{ frame: number; beats: BeatMarkers }> = ({ frame, beats }) => {
  const { hookEnd, findStart, foundStart, resultStart, totalFrames } = beats;

  const hookZoom = interpolate(frame, [0, hookEnd], [15.8, 13.0], {
    ...CLAMP,
    easing: EASE_IN_OUT,
  });
  const orbitHook = interpolate(frame, [0, hookEnd], [-0.62, -0.38], CLAMP);
  const orbitSearch = interpolate(frame, [hookEnd, foundStart], [0, 0.56], CLAMP);
  const orbitEnd = interpolate(frame, [resultStart, totalFrames - 28], [0, 0.28], {
    ...CLAMP,
    easing: EASE_IN_OUT,
  });
  const cameraAngle = orbitHook + orbitSearch + orbitEnd;

  const showCube = frame >= hookEnd;
  const cubeSpring = spring({
    frame: Math.max(0, frame - hookEnd),
    fps: 30,
    config: { damping: 13, stiffness: 170 },
  });
  const cubeDropY = interpolate(frame, [hookEnd, hookEnd + 20], [5.4, CUBE_POS.y], {
    ...CLAMP,
    easing: EASE_OUT,
  });

  const nonNearestOpacity =
    frame < foundStart
      ? 1
      : frame < resultStart + 55
        ? interpolate(frame, [foundStart, foundStart + 18], [1, 0.4], CLAMP)
        : interpolate(frame, [resultStart + 55, resultStart + 85], [0.4, 0.85], CLAMP);

  const focusNearest = frame >= foundStart;
  const nearestScale = focusNearest
    ? interpolate(frame, [foundStart, foundStart + 18], [1, 1.28], {
        ...CLAMP,
        easing: EASE_OUT,
      })
    : 1;
  const nearestEmissive = focusNearest
    ? interpolate(frame, [foundStart, foundStart + 18], [0.45, 1.25], CLAMP)
    : 0.45;

  const lineFadeOut = interpolate(frame, [resultStart, resultStart + 30], [1, 0], CLAMP);

  const colorMix = interpolate(frame, [resultStart, resultStart + 28], [0, 1], {
    ...CLAMP,
    easing: EASE_IN_OUT,
  });
  const cubeColor = useMemo(() => {
    const c = new THREE.Color(WHITE);
    c.lerp(new THREE.Color(MAJORITY_COLOR), colorMix);
    return `#${c.getHexString()}`;
  }, [colorMix]);

  const spanPerLine = Math.max(18, Math.floor((foundStart - findStart) / 3));
  const lineProgresses = [0, 1, 2].map((i) => {
    const start = findStart + i * spanPerLine;
    return interpolate(frame, [start, start + spanPerLine - 2], [0, 1], {
      ...CLAMP,
      easing: EASE_OUT,
    });
  });

  return (
    <>
      <CameraRig radius={hookZoom} height={5.5} angle={cameraAngle} lookAtY={2.1} />
      <StageFloor />

      {KNN_POINTS.map((pt) => {
        const isNearest = NEAREST_IDS.has(pt.id);
        const col = pt.label === 'red' ? RED : BLUE;
        const floatY = pt.y + Math.sin(frame * 0.045 + pt.id) * 0.038;
        const scale = isNearest ? nearestScale : 1;
        const opacity = isNearest ? 1 : nonNearestOpacity;

        return (
          <mesh key={pt.id} position={[pt.x, floatY, pt.z]} scale={[scale, scale, scale]}>
            <sphereGeometry args={[0.25, 18, 18]} />
            <meshStandardMaterial
              color={col}
              emissive={col}
              emissiveIntensity={isNearest ? nearestEmissive : 0.42}
              roughness={0.28}
              transparent={!isNearest}
              opacity={opacity}
            />
          </mesh>
        );
      })}

      {showCube && (
        <mesh
          position={[CUBE_POS.x, cubeDropY, CUBE_POS.z]}
          scale={[cubeSpring * 0.98, cubeSpring * 0.98, cubeSpring * 0.98]}
          rotation={[0.35, frame * 0.022, 0]}
        >
          <boxGeometry args={[0.56, 0.56, 0.56]} />
          <meshStandardMaterial
            color={cubeColor}
            emissive={cubeColor}
            emissiveIntensity={0.85}
            roughness={0.22}
          />
        </mesh>
      )}

      {NEAREST_3.map((pt, idx) => {
        const floatY = pt.y + Math.sin(frame * 0.045 + pt.id) * 0.038;
        return (
          <NeighborCylinder
            key={pt.id}
            from={CUBE_POS}
            to={{ x: pt.x, y: floatY, z: pt.z }}
            progress={lineProgresses[idx]}
            opacity={lineFadeOut}
          />
        );
      })}
    </>
  );
};

const HookTitleOverlay: React.FC<{ frame: number; hookEnd: number }> = ({
  frame,
  hookEnd,
}) => {
  if (frame > hookEnd + 6) {
    return null;
  }

  const titleSpring = spring({
    frame,
    fps: 30,
    config: { damping: 14, stiffness: 170 },
  });
  const fadeOut =
    frame >= hookEnd - 12
      ? interpolate(frame, [hookEnd - 12, hookEnd + 4], [1, 0], CLAMP)
      : 1;

  return (
    <div
      style={{
        position: 'absolute',
        top: 255,
        left: 48,
        right: 48,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 20,
        opacity: fadeOut,
        transform: `scale(${0.92 + 0.08 * titleSpring})`,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          padding: '10px 26px',
          borderRadius: 999,
          border: `2px solid ${BLUE}`,
          background: 'rgba(10, 22, 42, 0.88)',
          fontSize: 30,
          fontWeight: 800,
          letterSpacing: '0.08em',
          color: BLUE,
        }}
      >
        3D ML VISUALIZER
      </div>

      <div
        style={{
          fontSize: 82,
          fontWeight: 900,
          letterSpacing: '-0.03em',
          textAlign: 'center',
          color: WHITE,
          lineHeight: 1.08,
          textShadow: '0 8px 32px rgba(0, 0, 0, 0.92)',
        }}
      >
        What is <span style={{ color: BLUE }}>KNN</span>?
      </div>

      <div
        style={{
          fontSize: 42,
          fontWeight: 700,
          color: '#E2E8F0',
          textAlign: 'center',
          textShadow: '0 4px 18px rgba(0, 0, 0, 0.88)',
        }}
      >
        Let&apos;s visualize it in <span style={{ color: BLUE }}>3D!</span>
      </div>
    </div>
  );
};

const TopBarAndLegend: React.FC<{ frame: number; hookEnd: number }> = ({
  frame,
  hookEnd,
}) => {
  const legendOpacity = interpolate(frame, [hookEnd - 6, hookEnd + 10], [0, 1], CLAMP);

  return (
    <div
      style={{
        position: 'absolute',
        top: 66,
        left: 48,
        right: 48,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 28,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 14,
        }}
      >
        <div
          style={{
            width: '100%',
            height: 8,
            borderRadius: 99,
            background: BLUE,
            boxShadow: '0 0 18px rgba(61, 169, 255, 0.7)',
          }}
        />
        <div
          style={{
            fontSize: 34,
            fontWeight: 700,
            color: WHITE,
            letterSpacing: '0.02em',
          }}
        >
          K-Nearest Neighbours (KNN)
        </div>
      </div>

      <div
        style={{
          fontSize: 38,
          fontWeight: 600,
          color: '#E2E8F0',
          textAlign: 'center',
          lineHeight: 1.25,
          textShadow: '0 2px 12px rgba(0,0,0,0.85)',
          opacity: legendOpacity,
        }}
      >
        Dots = examples. Red or blue = known class.
      </div>
    </div>
  );
};

const VoteCountBar: React.FC<{ frame: number; beats: BeatMarkers }> = ({
  frame,
  beats,
}) => {
  const { foundStart, resultStart } = beats;
  if (frame < foundStart + 25 || frame > resultStart + 20) {
    return null;
  }

  const barOpacity =
    frame < foundStart + 40
      ? interpolate(frame, [foundStart + 25, foundStart + 40], [0, 1], CLAMP)
      : frame >= resultStart
        ? interpolate(frame, [resultStart, resultStart + 20], [1, 0], CLAMP)
        : 1;

  const redFill = interpolate(frame, [foundStart + 28, foundStart + 58], [0, 1], {
    ...CLAMP,
    easing: EASE_OUT,
  });
  const blueFill = interpolate(frame, [foundStart + 60, foundStart + 90], [0, 1], {
    ...CLAMP,
    easing: EASE_OUT,
  });

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 356,
        left: 0,
        right: 0,
        display: 'flex',
        justifyContent: 'center',
        gap: 28,
        opacity: barOpacity,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          position: 'relative',
          overflow: 'hidden',
          padding: '16px 38px',
          borderRadius: 20,
          border: `3px solid ${RED}`,
          background: 'rgba(13, 21, 38, 0.92)',
          fontSize: 40,
          fontWeight: 800,
          color: WHITE,
          boxShadow: '0 10px 28px rgba(0, 0, 0, 0.5)',
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            width: `${redFill * 100}%`,
            background: 'rgba(255, 92, 122, 0.34)',
          }}
        />
        <span style={{ position: 'relative' }}>{RED_VOTES} red</span>
      </div>

      <div
        style={{
          position: 'relative',
          overflow: 'hidden',
          padding: '16px 38px',
          borderRadius: 20,
          border: `3px solid ${BLUE}`,
          background: 'rgba(13, 21, 38, 0.92)',
          fontSize: 40,
          fontWeight: 800,
          color: WHITE,
          boxShadow: '0 10px 28px rgba(0, 0, 0, 0.5)',
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            width: `${blueFill * 100}%`,
            background: 'rgba(61, 169, 255, 0.34)',
          }}
        />
        <span style={{ position: 'relative' }}>{BLUE_VOTES} blue</span>
      </div>
    </div>
  );
};

interface CaptionConfig {
  start: number;
  end: number;
  parts: Array<{ text: string; color?: string }>;
}

const CaptionOverlay: React.FC<{ frame: number; beats: BeatMarkers }> = ({
  frame,
  beats,
}) => {
  const { hookEnd, setupStart, findStart, foundStart, voteStart, resultStart, totalFrames } =
    beats;
  const resultSplit = resultStart + Math.floor((totalFrames - resultStart) * 0.46);

  const captions: CaptionConfig[] = [
    {
      start: hookEnd,
      end: setupStart - 1,
      parts: [
        { text: 'Red', color: RED },
        { text: ' or ' },
        { text: 'blue', color: BLUE },
        { text: '?' },
      ],
    },
    {
      start: setupStart,
      end: findStart - 1,
      parts: [
        { text: 'KNN: classify by ' },
        { text: 'neighbours', color: BLUE },
      ],
    },
    {
      start: findStart,
      end: foundStart - 1,
      parts: [
        { text: 'Find the 3 ' },
        { text: 'nearest', color: BLUE },
      ],
    },
    {
      start: foundStart,
      end: voteStart - 1,
      parts: [
        { text: '2 red, 1 blue → ' },
        { text: 'majority', color: BLUE },
        { text: ' wins' },
      ],
    },
    {
      start: voteStart,
      end: resultStart - 1,
      parts: [
        { text: 'Majority:', color: BLUE },
        { text: ' red' },
      ],
    },
    {
      start: resultStart,
      end: resultSplit - 1,
      parts: [
        { text: 'Prediction:', color: BLUE },
        { text: ' red' },
      ],
    },
    {
      start: resultSplit,
      end: totalFrames - 1,
      parts: [
        { text: 'Same idea for any ' },
        { text: 'new', color: BLUE },
        { text: ' point' },
      ],
    },
  ];

  const active = captions.find((c) => frame >= c.start && frame <= c.end);
  if (!active) {
    return null;
  }

  const localF = frame - active.start;
  const opacity = interpolate(localF, [0, 7], [0, 1], CLAMP);

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 185,
        left: 48,
        right: 48,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: 140,
        opacity,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          fontSize: 66,
          fontWeight: 800,
          color: WHITE,
          textAlign: 'center',
          lineHeight: 1.18,
          letterSpacing: '-0.02em',
          textShadow: '0 6px 24px rgba(0, 0, 0, 0.9)',
        }}
      >
        {active.parts.map((part, idx) => (
          <span key={idx} style={{ color: part.color ?? WHITE }}>
            {part.text}
          </span>
        ))}
      </div>
    </div>
  );
};

export interface KnnExplainer20sProps {
  timings?: TimingsManifest;
  audioFile?: string | null;
}

export const KnnExplainer20sVideo: React.FC<KnnExplainer20sProps> = ({
  timings,
  audioFile,
}) => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();

  const f = (id: string, fallback: number) => timings?.cues?.[id]?.startFrame ?? fallback;

  const beats: BeatMarkers = {
    hookEnd: f('s1_hook', 100),
    setupStart: f('s2_setup', 193),
    findStart: f('s3_find', 278),
    foundStart: f('s4_found', 362),
    voteStart: f('s5_vote', 467),
    resultStart: f('s6_result', 513),
    totalFrames: durationInFrames,
  };

  const voiceSrc = audioFile ?? timings?.audioFile ?? 'audio/knn-explainer-20s.mp3';
  const spanPerLine = Math.max(18, Math.floor((beats.foundStart - beats.findStart) / 3));
  const tickFrames = [0, 1, 2].map((i) => beats.findStart + i * spanPerLine);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: BG_COLOR,
        fontFamily: FONT_SANS,
        color: WHITE,
        overflow: 'hidden',
      }}
    >
      {/* ElevenLabs Male Voiceover */}
      <AudioTrack audioFile={voiceSrc} />

      {/* Low-volume Synthwave Music Bed underneath Voiceover */}
      <Sequence from={0} durationInFrames={durationInFrames}>
        <AudioTrack
          audioFile={BG_BEAT_PATH}
          loop
          volume={(fNum) =>
            fNum > durationInFrames - 18
              ? interpolate(fNum, [durationInFrames - 18, durationInFrames], [0.08, 0], CLAMP)
              : 0.08
          }
        />
      </Sequence>

      {tickFrames.map((t, idx) => (
        <Sequence key={`tick-${idx}`} from={t} durationInFrames={6}>
          <Audio src={staticFile('audio/digital-tick.wav')} volume={0.22} />
        </Sequence>
      ))}
      <Sequence from={beats.resultStart} durationInFrames={16}>
        <Audio src={staticFile('audio/converge-chime.wav')} volume={0.28} />
      </Sequence>

      <ThreeCanvas width={width} height={height} camera={{ fov: 44, near: 0.1, far: 100 }}>
        <color attach="background" args={[BG_COLOR]} />
        <KnnScene3D frame={frame} beats={beats} />
      </ThreeCanvas>

      <TopBarAndLegend frame={frame} hookEnd={beats.hookEnd} />
      <HookTitleOverlay frame={frame} hookEnd={beats.hookEnd} />
      <VoteCountBar frame={frame} beats={beats} />
      <CaptionOverlay frame={frame} beats={beats} />
    </AbsoluteFill>
  );
};
