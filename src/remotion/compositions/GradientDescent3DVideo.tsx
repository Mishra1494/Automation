import { ThreeCanvas } from '@remotion/three';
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
import * as THREE from 'three';
import type { TimingsManifest } from '../../lib/types';

export interface GradientDescent3DProps {
  timings: TimingsManifest;
}

const C = {
  bg: '#07090F',
  codeBg: '#0D1117',
  header: '#64748B',
  white: '#F8FAFC',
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

const PYTHON_LINES: Array<{
  num: number;
  tokens: Array<{ text: string; color: string }>;
}> = [
  {
    num: 1,
    tokens: [
      { text: 'w ', color: '#E2E8F0' },
      { text: '= ', color: '#38BDF8' },
      { text: '-3.20', color: '#F59E0B' },
    ],
  },
  {
    num: 2,
    tokens: [
      { text: 'lr ', color: '#E2E8F0' },
      { text: '= ', color: '#38BDF8' },
      { text: '0.15', color: '#F59E0B' },
    ],
  },
  {
    num: 3,
    tokens: [
      { text: 'for ', color: '#F472B6' },
      { text: 'step ', color: '#E2E8F0' },
      { text: 'in ', color: '#F472B6' },
      { text: 'range', color: '#38BDF8' },
      { text: '(epochs):', color: '#E2E8F0' },
    ],
  },
  {
    num: 4,
    tokens: [
      { text: '    pred ', color: '#E2E8F0' },
      { text: '= ', color: '#38BDF8' },
      { text: 'X @ w', color: '#A5B4FC' },
    ],
  },
  {
    num: 5,
    tokens: [
      { text: '    error ', color: '#E2E8F0' },
      { text: '= ', color: '#38BDF8' },
      { text: 'pred - y', color: '#E2E8F0' },
    ],
  },
  {
    num: 6,
    tokens: [
      { text: '    grad ', color: '#E2E8F0' },
      { text: '= (', color: '#38BDF8' },
      { text: '2 ', color: '#F59E0B' },
      { text: '/ n) * (X.T @ error)', color: '#E2E8F0' },
    ],
  },
  {
    num: 7,
    tokens: [
      { text: '    w ', color: '#E2E8F0' },
      { text: '= ', color: '#38BDF8' },
      { text: 'w - lr * grad', color: '#FDE68A' },
    ],
  },
  {
    num: 8,
    tokens: [
      { text: '    loss ', color: '#E2E8F0' },
      { text: '= ', color: '#38BDF8' },
      { text: 'np.mean(error ', color: '#34D399' },
      { text: '** 2)', color: '#F59E0B' },
    ],
  },
  {
    num: 9,
    tokens: [
      { text: 'return ', color: '#F472B6' },
      { text: 'w', color: '#10B981' },
    ],
  },
];

/* -------------------------------------------------------------------------- */
/* DETERMINISTIC PHYSICS HELPER                                               */
/* -------------------------------------------------------------------------- */
function computeBallState(frame: number): {
  wx: number;
  wz: number;
  wy: number;
  lossVal: number;
  webStrength: number;
  isOvershoot: boolean;
  isConverged: boolean;
  spidyDrop: number;
  spidyRecoil: number;
} {
  const easeOut = Easing.out(Easing.cubic);
  const easeInOut = Easing.inOut(Easing.cubic);

  let wx = -3.2;
  let wz = 0.4;

  if (frame >= 150 && frame < 240) {
    // Big step + slight overshoot onto opposite wall (+1.45)
    const p = interpolate(frame, [150, 205], [0, 1], { ...CLAMP, easing: easeInOut });
    wx = interpolate(p, [0, 1], [-3.2, 1.45], CLAMP);
    wz = interpolate(p, [0, 1], [0.4, -0.25], CLAMP);
  } else if (frame >= 240 && frame < 300) {
    // Damped convergence step 1: +1.45 -> -0.58
    const p = interpolate(frame, [256, 294], [0, 1], { ...CLAMP, easing: easeInOut });
    wx = interpolate(p, [0, 1], [1.45, -0.58], CLAMP);
    wz = interpolate(p, [0, 1], [-0.25, 0.1], CLAMP);
  } else if (frame >= 300 && frame < 360) {
    // Damped convergence step 2: -0.58 -> 0.00
    const p = interpolate(frame, [316, 355], [0, 1], { ...CLAMP, easing: easeInOut });
    wx = interpolate(p, [0, 1], [-0.58, 0.0], CLAMP);
    wz = interpolate(p, [0, 1], [0.1, 0.0], CLAMP);
  } else if (frame >= 360) {
    wx = 0;
    wz = 0;
  }

  // Paraboloid bowl height (scaled nicely for 3D scene)
  const bowlY = 0.24 * (wx * wx + wz * wz);
  const lossRaw = Math.max(0.01, 0.46346 * (wx * wx + wz * wz));

  // Web active windows right when Spidy yanks the sphere
  const web1 =
    frame >= 146 && frame <= 195
      ? Math.sin(interpolate(frame, [146, 195], [0, Math.PI], CLAMP))
      : 0;
  const web2 =
    frame >= 252 && frame <= 290
      ? Math.sin(interpolate(frame, [252, 290], [0, Math.PI], CLAMP))
      : 0;
  const web3 =
    frame >= 312 && frame <= 350
      ? Math.sin(interpolate(frame, [312, 350], [0, Math.PI], CLAMP))
      : 0;
  const webStrength = Math.max(web1, web2, web3);

  const spidyDrop = interpolate(frame, [0, 32], [0, 1], { ...CLAMP, easing: easeOut });
  const spidyRecoil =
    frame >= 168 && frame <= 212
      ? Math.sin(interpolate(frame, [168, 212], [0, Math.PI], CLAMP))
      : 0;

  return {
    wx,
    wz,
    wy: bowlY + 0.22,
    lossVal: frame >= 360 ? 0.01 : Number(lossRaw.toFixed(2)),
    webStrength,
    isOvershoot: frame >= 188 && frame <= 240,
    isConverged: frame >= 360,
    spidyDrop,
    spidyRecoil,
  };
}

function getActiveCodeLines(frame: number): number[] {
  if (frame < 60) return [1, 2];
  if (frame < 90) return [4];
  if (frame < 120) return [5];
  if (frame < 150) return [6];
  if (frame < 205) return [7];
  if (frame < 240) return [8];
  if (frame < 260) return [6];
  if (frame < 280) return [7];
  if (frame < 300) return [8];
  if (frame < 320) return [6];
  if (frame < 340) return [7];
  if (frame < 360) return [8];
  return [9];
}

/* -------------------------------------------------------------------------- */
/* 3D LOSS SURFACE PARABOLOID BOWL + MASCOT + SILK WEB                        */
/* -------------------------------------------------------------------------- */
const ParaboloidBowlMesh: React.FC = () => {
  const geometry = useMemo(() => {
    const segs = 34;
    const size = 7.4;
    const geo = new THREE.PlaneGeometry(size, size, segs, segs);
    geo.rotateX(-Math.PI / 2);

    const pos = geo.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const cLow = new THREE.Color('#10B981');
    const cMid = new THREE.Color('#38BDF8');
    const cHigh = new THREE.Color('#6366F1');
    const tmp = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const y = 0.24 * (x * x + z * z);
      pos.setY(i, y);

      const t = Math.min(1, y / 3.4);
      if (t < 0.35) {
        tmp.lerpColors(cLow, cMid, t / 0.35);
      } else {
        tmp.lerpColors(cMid, cHigh, (t - 0.35) / 0.65);
      }
      colors[i * 3] = tmp.r;
      colors[i * 3 + 1] = tmp.g;
      colors[i * 3 + 2] = tmp.b;
    }

    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    return geo;
  }, []);

  return (
    <group>
      {/* Translucent gradient surface */}
      <mesh geometry={geometry}>
        <meshStandardMaterial
          vertexColors
          transparent
          opacity={0.22}
          roughness={0.4}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* Glowing wireframe contour grid */}
      <mesh geometry={geometry} position={[0, 0.008, 0]}>
        <meshBasicMaterial
          vertexColors
          wireframe
          transparent
          opacity={0.55}
        />
      </mesh>
    </group>
  );
};

const WebCylinder: React.FC<{
  start: [number, number, number];
  end: [number, number, number];
  strength: number;
}> = ({ start, end, strength }) => {
  const { mid, quat, len } = useMemo(() => {
    const a = new THREE.Vector3(...start);
    const b = new THREE.Vector3(...end);
    const dir = new THREE.Vector3().subVectors(b, a);
    const fullLen = dir.length();
    const curEnd = new THREE.Vector3().lerpVectors(a, b, Math.min(1, strength * 1.65));
    const midPt = new THREE.Vector3().addVectors(a, curEnd).multiplyScalar(0.5);
    const curLen = a.distanceTo(curEnd);
    const q = new THREE.Quaternion();
    if (fullLen > 0.001) {
      q.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    }
    return {
      mid: [midPt.x, midPt.y, midPt.z] as [number, number, number],
      quat: q,
      len: Math.max(0.01, curLen),
    };
  }, [start, end, strength]);

  if (strength <= 0.02) return null;

  return (
    <mesh position={mid} quaternion={quat}>
      <cylinderGeometry args={[0.032, 0.032, len, 8]} />
      <meshBasicMaterial color="#F8FAFC" transparent opacity={Math.min(1, strength * 1.4)} />
    </mesh>
  );
};

const SpidyMascot3D: React.FC<{
  frame: number;
  dropProgress: number;
  recoil: number;
  converged: boolean;
}> = ({ frame, dropProgress, recoil, converged }) => {
  const perchX = 2.35;
  const perchY = interpolate(dropProgress, [0, 1], [3.8, 2.05], CLAMP);
  const perchZ = -1.25;

  const crouchY = converged ? -0.18 : recoil * -0.12;
  const tiltZ = recoil * 0.24;
  const celebrationBounce = converged ? Math.sin((frame - 360) * 0.2) * 0.08 : 0;

  return (
    <group position={[perchX, perchY, perchZ]}>
      {/* Dark Floating Ledge */}
      <mesh position={[0, -0.58, 0]}>
        <boxGeometry args={[1.55, 0.18, 1.05]} />
        <meshStandardMaterial color="#111827" roughness={0.6} metalness={0.3} />
      </mesh>
      <mesh position={[0, -0.49, 0]}>
        <boxGeometry args={[1.58, 0.025, 1.08]} />
        <meshBasicMaterial color="#38BDF8" transparent opacity={0.45} />
      </mesh>

      {/* Stylized Red & Blue Spider-hero */}
      <group position={[0, crouchY + celebrationBounce, 0]} rotation={[0, -0.42, tiltZ]}>
        {/* Legs (Blue lower + Red boots) */}
        <mesh position={[-0.22, -0.26, 0.08]} rotation={[0.35, 0, 0.2]}>
          <capsuleGeometry args={[0.1, 0.34, 6, 12]} />
          <meshStandardMaterial color="#1D4ED8" roughness={0.4} />
        </mesh>
        <mesh position={[0.22, -0.26, 0.08]} rotation={[0.35, 0, -0.2]}>
          <capsuleGeometry args={[0.1, 0.34, 6, 12]} />
          <meshStandardMaterial color="#1D4ED8" roughness={0.4} />
        </mesh>
        <mesh position={[-0.28, -0.42, 0.2]}>
          <sphereGeometry args={[0.11, 12, 12]} />
          <meshStandardMaterial color="#DC2626" roughness={0.35} />
        </mesh>
        <mesh position={[0.28, -0.42, 0.2]}>
          <sphereGeometry args={[0.11, 12, 12]} />
          <meshStandardMaterial color="#DC2626" roughness={0.35} />
        </mesh>

        {/* Torso (Crimson Red core + Electric Blue sides) */}
        <mesh position={[0, 0.14, 0]}>
          <capsuleGeometry args={[0.24, 0.36, 8, 16]} />
          <meshStandardMaterial color="#DC2626" roughness={0.35} />
        </mesh>
        <mesh position={[-0.18, 0.08, 0]}>
          <boxGeometry args={[0.14, 0.36, 0.28]} />
          <meshStandardMaterial color="#1D4ED8" roughness={0.4} />
        </mesh>
        <mesh position={[0.18, 0.08, 0]}>
          <boxGeometry args={[0.14, 0.36, 0.28]} />
          <meshStandardMaterial color="#1D4ED8" roughness={0.4} />
        </mesh>

        {/* Head + Classic White Angled Eye Masks */}
        <group position={[0, 0.62, 0.04]}>
          <mesh>
            <sphereGeometry args={[0.26, 20, 20]} />
            <meshStandardMaterial color="#EF4444" roughness={0.3} />
          </mesh>
          {/* Left White Eye */}
          <mesh position={[-0.09, 0.02, 0.22]} rotation={[0, -0.22, 0.35]}>
            <boxGeometry args={[0.11, 0.06, 0.05]} />
            <meshBasicMaterial color="#FFFFFF" />
          </mesh>
          {/* Right White Eye */}
          <mesh position={[0.09, 0.02, 0.22]} rotation={[0, 0.22, -0.35]}>
            <boxGeometry args={[0.11, 0.06, 0.05]} />
            <meshBasicMaterial color="#FFFFFF" />
          </mesh>
        </group>

        {/* Shooting Arm aimed toward loss sphere */}
        <mesh position={[-0.38, 0.22, 0.24]} rotation={[0.5, 0.3, 0.9]}>
          <capsuleGeometry args={[0.08, 0.42, 6, 12]} />
          <meshStandardMaterial color="#EF4444" roughness={0.35} />
        </mesh>
        <mesh position={[0.32, 0.16, -0.04]} rotation={[-0.2, 0, -0.5]}>
          <capsuleGeometry args={[0.08, 0.36, 6, 12]} />
          <meshStandardMaterial color="#1D4ED8" roughness={0.4} />
        </mesh>
      </group>
    </group>
  );
};

const GradientArrow3D: React.FC<{
  position: [number, number, number];
  visible: boolean;
}> = ({ position, visible }) => {
  if (!visible) return null;
  return (
    <group position={[position[0] + 0.52, position[1] - 0.16, position[2] - 0.06]} rotation={[0, 0, -2.05]}>
      <mesh position={[0, 0.35, 0]}>
        <cylinderGeometry args={[0.055, 0.055, 0.7, 10]} />
        <meshBasicMaterial color="#EF4444" />
      </mesh>
      <mesh position={[0, 0.78, 0]}>
        <coneGeometry args={[0.14, 0.28, 12]} />
        <meshBasicMaterial color="#EF4444" />
      </mesh>
    </group>
  );
};

const Scene3DContent: React.FC<{ frame: number }> = ({ frame }) => {
  const ball = computeBallState(frame);
  const showSlopeArrow = frame >= 60 && frame < 150;
  const spidyWrist: [number, number, number] = [1.96, 2.30, -0.98];

  const minRingScale = ball.isConverged
    ? 1 + 0.16 * Math.sin((frame - 360) * 0.22)
    : 1;

  return (
    <>
      <ambientLight intensity={0.85} />
      <directionalLight position={[4, 8, 5]} intensity={1.4} color="#FFFFFF" />
      <pointLight position={[0, 1.5, 0]} intensity={1.8} color="#38BDF8" />
      <pointLight position={[ball.wx, ball.wy + 0.5, ball.wz]} intensity={2.2} color="#F59E0B" />

      <group rotation={[0.14, -0.18, 0]} position={[0, -0.75, 0]}>
        <ParaboloidBowlMesh />

        {/* Glowing Center Minimum Target Ring at (0, 0, 0) */}
        <mesh
          position={[0, 0.04, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={[minRingScale, minRingScale, 1]}
        >
          <ringGeometry args={[0.28, 0.42, 32]} />
          <meshBasicMaterial
            color={ball.isConverged ? '#10B981' : '#38BDF8'}
            transparent
            opacity={ball.isConverged ? 0.95 : 0.45}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* Golden-Amber Gradient Ball */}
        <mesh position={[ball.wx, ball.wy, ball.wz]}>
          <sphereGeometry args={[0.26, 24, 24]} />
          <meshStandardMaterial
            color={ball.isConverged ? '#10B981' : '#F59E0B'}
            emissive={ball.isConverged ? '#059669' : '#D97706'}
            emissiveIntensity={0.65}
            roughness={0.22}
            metalness={0.15}
          />
        </mesh>

        {/* Steepest Descent Gradient Slope Arrow (Frames 60-150) */}
        <GradientArrow3D position={[ball.wx, ball.wy, ball.wz]} visible={showSlopeArrow} />

        {/* Silk Web Shoot Line */}
        <WebCylinder
          start={spidyWrist}
          end={[ball.wx, ball.wy, ball.wz]}
          strength={ball.webStrength}
        />

        {/* Background Spidy Mascot */}
        <SpidyMascot3D
          frame={frame}
          dropProgress={ball.spidyDrop}
          recoil={ball.spidyRecoil}
          converged={ball.isConverged}
        />
      </group>
    </>
  );
};

/* -------------------------------------------------------------------------- */
/* MAIN COMPOSITION                                                           */
/* -------------------------------------------------------------------------- */
export const GradientDescent3DVideo: React.FC<GradientDescent3DProps> = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const ball = computeBallState(frame);
  const activeLines = getActiveCodeLines(frame);

  let stepLabel = `init w = -3.20 | loss = ${ball.lossVal.toFixed(2)}`;
  let stepColor: string = C.cyan;
  if (frame >= 360) {
    stepLabel = 'converged! global min = 0.01';
    stepColor = C.green;
  } else if (frame >= 240) {
    stepLabel = 'grad = +1.01 → step left';
    stepColor = C.amber;
  } else if (frame >= 188) {
    stepLabel = 'overshoot! w = +1.45';
    stepColor = C.red;
  } else if (frame >= 150) {
    stepLabel = 'w = w - lr * grad';
    stepColor = C.amber;
  } else if (frame >= 60) {
    stepLabel = 'grad = -2.24 → step right';
    stepColor = C.amber;
  }

  const bannerPop = spring({
    frame: Math.max(0, frame - 362),
    fps,
    config: { damping: 12, stiffness: 210 },
  });

  const tickFrames = [0, 60, 90, 120, 150, 205, 240, 260, 280, 300, 320, 340, 360];
  const webZipFrames = [148, 254, 314];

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
      {/* Beat-Only Audio Mix: Energetic Synthwave (-14dB -> 0.20) + Web-Zips + Digital Ticks */}
      <Audio
        loop
        src={staticFile('audio/synthwave-beat.wav')}
        volume={(f) =>
          f > durationInFrames - 18
            ? interpolate(f, [durationInFrames - 18, durationInFrames], [0.36, 0], CLAMP)
            : 0.36
        }
      />
      {webZipFrames.map((at) => (
        <Sequence key={`zip-${at}`} from={at} durationInFrames={10}>
          <Audio src={staticFile('audio/web-zip.wav')} volume={0.42} />
        </Sequence>
      ))}
      {tickFrames.map((at) => (
        <Sequence key={`tick-${at}`} from={at} durationInFrames={6}>
          <Audio src={staticFile('audio/digital-tick.wav')} volume={0.34} />
        </Sequence>
      ))}
      <Sequence from={360} durationInFrames={24}>
        <Audio src={staticFile('audio/converge-chime.wav')} volume={0.5} />
      </Sequence>

      {/* Perspective Subtle Grid Floor */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(rgba(56, 189, 248, 0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(56, 189, 248, 0.04) 1px, transparent 1px)',
          backgroundSize: '46px 46px',
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(circle at 50% 44%, rgba(56, 189, 248, 0.14) 0%, transparent 70%)',
        }}
      />

      {/* Micro Header */}
      <div
        style={{
          position: 'absolute',
          top: 50,
          left: 48,
          right: 48,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
          fontSize: 21,
          fontWeight: 800,
          letterSpacing: '0.1em',
          color: C.header,
          zIndex: 30,
        }}
      >
        <span>MLEXPLAINER</span>
        <span>EP 03 / ML ALGOS</span>
      </div>

      {/* TIER 1: Title & Metric Pills (Top 18%) */}
      <div
        style={{
          position: 'absolute',
          top: 108,
          left: 48,
          right: 48,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 20,
          zIndex: 25,
        }}
      >
        <h1
          style={{
            margin: 0,
            fontSize: 74,
            fontWeight: 900,
            letterSpacing: '-0.03em',
            color: C.white,
          }}
        >
          Gradient <span style={{ color: C.cyan }}>Descent</span>
        </h1>

        <div style={{ display: 'flex', gap: 20 }}>
          <div
            style={{
              padding: '12px 26px',
              borderRadius: 999,
              backgroundColor: 'rgba(245, 158, 11, 0.14)',
              border: `1.5px solid ${C.amber}`,
              fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
              fontSize: 28,
              fontWeight: 900,
              color: C.amber,
            }}
          >
            LR: 0.15
          </div>

          <div
            style={{
              padding: '12px 28px',
              borderRadius: 999,
              backgroundColor: ball.isConverged
                ? 'rgba(16, 185, 129, 0.18)'
                : 'rgba(56, 189, 248, 0.14)',
              border: `1.5px solid ${ball.isConverged ? C.green : C.cyan}`,
              fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
              fontSize: 28,
              fontWeight: 900,
              color: ball.isConverged ? C.green : C.white,
            }}
          >
            LOSS:{' '}
            <span style={{ color: ball.isConverged ? C.green : C.cyan }}>
              {ball.lossVal.toFixed(2)}
            </span>
          </div>
        </div>
      </div>

      {/* TIER 2: Center 3D Stage (Middle 48%) */}
      <div
        style={{
          position: 'absolute',
          top: 310,
          left: 0,
          width: 1080,
          height: 820,
          zIndex: 10,
        }}
      >
        <ThreeCanvas
          width={1080}
          height={820}
          camera={{ position: [0, 3.6, 7.1], fov: 42 }}
          gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }}
        >
          <Scene3DContent frame={frame} />
        </ThreeCanvas>

        {/* Live Floating Action Pill */}
        <div
          style={{
            position: 'absolute',
            bottom: 18,
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center',
            zIndex: 20,
          }}
        >
          <div
            style={{
              padding: '14px 28px',
              borderRadius: 999,
              backgroundColor: 'rgba(13, 17, 23, 0.92)',
              border: `2px solid ${stepColor}`,
              boxShadow: `0 0 28px ${stepColor}44`,
              fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
              fontSize: 28,
              fontWeight: 800,
              color: stepColor,
            }}
          >
            {stepLabel}
          </div>
        </div>
      </div>

      {/* TIER 3: Synchronized Python Code Card (lifted 150px above bottom) */}
      <div
        style={{
          position: 'absolute',
          bottom: 150,
          left: 48,
          right: 48,
          zIndex: 25,
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
        }}
      >
        {ball.isConverged && (
          <div
            style={{
              alignSelf: 'center',
              padding: '12px 28px',
              borderRadius: 14,
              backgroundColor: 'rgba(16, 185, 129, 0.2)',
              border: `2px solid ${C.green}`,
              boxShadow: '0 0 32px rgba(16, 185, 129, 0.45)',
              fontSize: 28,
              fontWeight: 900,
              letterSpacing: '0.06em',
              color: C.green,
              opacity: interpolate(bannerPop, [0, 1], [0, 1], CLAMP),
              transform: `scale(${interpolate(bannerPop, [0, 1], [0.82, 1], CLAMP)})`,
            }}
          >
            CONVERGED AT GLOBAL MINIMUM
          </div>
        )}

        <div
          style={{
            width: '100%',
            borderRadius: 20,
            backgroundColor: C.codeBg,
            border: '1.5px solid rgba(255, 255, 255, 0.14)',
            boxShadow: '0 24px 60px rgba(0, 0, 0, 0.65)',
            overflow: 'hidden',
          }}
        >
          {/* macOS Window Chrome + Filename Tab */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '14px 20px',
              backgroundColor: '#161B22',
              borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
            }}
          >
            <div style={{ display: 'flex', gap: 10 }}>
              <span style={{ width: 14, height: 14, borderRadius: '50%', backgroundColor: '#EF4444' }} />
              <span style={{ width: 14, height: 14, borderRadius: '50%', backgroundColor: '#F59E0B' }} />
              <span style={{ width: 14, height: 14, borderRadius: '50%', backgroundColor: '#10B981' }} />
            </div>
            <span
              style={{
                fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
                fontSize: 22,
                fontWeight: 700,
                color: '#94A3B8',
              }}
            >
              gradient_descent.py
            </span>
            <span style={{ width: 52 }} />
          </div>

          {/* 9-Line Exact Python Snippet */}
          <div style={{ padding: '16px 0' }}>
            {PYTHON_LINES.map((line) => {
              const isActive = activeLines.includes(line.num);
              return (
                <div
                  key={line.num}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    padding: '6px 24px',
                    backgroundColor: isActive ? 'rgba(239, 68, 68, 0.22)' : 'transparent',
                    borderLeft: isActive ? `5px solid ${C.red}` : '5px solid transparent',
                    fontFamily: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
                    fontSize: 27,
                    fontWeight: isActive ? 800 : 600,
                    lineHeight: 1.45,
                  }}
                >
                  <span style={{ width: 42, color: isActive ? C.white : '#475569', userSelect: 'none' }}>
                    {line.num}
                  </span>
                  <div style={{ whiteSpace: 'pre' }}>
                    {line.tokens.map((tok, i) => (
                      <span key={i} style={{ color: tok.color }}>
                        {tok.text}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
