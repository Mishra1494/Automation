import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import React, { useLayoutEffect, useMemo } from 'react';
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import * as THREE from 'three';

const BG_COLOR = '#050911';
const BLUE = '#3DA9FF';
const RED = '#FF5C7A';
const MINT = '#34D399';
const GOLD = '#FBBF24';
const GREY = '#94A3B8';

const CLAMP = {
  extrapolateLeft: 'clamp' as const,
  extrapolateRight: 'clamp' as const,
};

const EASE_OUT = Easing.out(Easing.cubic);

const FONT_SANS =
  'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
const FONT_MONO =
  '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';

function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a += 0x6d2b79f5;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface CloudPoint {
  id: number;
  x: number;
  y: number;
  z: number;
  label: 'red' | 'blue';
}

function generateCloudPoints(
  seed: number,
  count: number,
  spread = { x: 3.4, y: 1.85, z: 2.8 }
): CloudPoint[] {
  const rand = mulberry32(seed);
  const pts: CloudPoint[] = [];
  const half = Math.floor(count / 2);
  for (let i = 0; i < count; i++) {
    pts.push({
      id: i,
      x: (rand() - 0.5) * spread.x,
      y: 0.75 + rand() * spread.y,
      z: (rand() - 0.5) * spread.z,
      label: i < half ? 'red' : 'blue',
    });
  }
  return pts;
}

function generateTreePoints(seed: number, count: number): CloudPoint[] {
  const rand = mulberry32(seed);
  const pts: CloudPoint[] = [];
  for (let i = 0; i < count; i++) {
    const x = (rand() - 0.5) * 3.3;
    const y = 0.75 + rand() * 1.85;
    const z = (rand() - 0.5) * 2.5;
    const label: 'red' | 'blue' =
      x > 0.05 ? (i % 7 === 0 ? 'blue' : 'red') : y < 1.65 ? 'red' : 'blue';
    pts.push({ id: i, x, y, z, label });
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
  return [...pts]
    .sort((a, b) => dist3D(a, target) - dist3D(b, target))
    .slice(0, k);
}

function computeNearestIndex(
  pt: { x: number; y: number; z: number },
  centres: Array<{ x: number; y: number; z: number }>
): number {
  let bestIdx = 0;
  let bestDist = Infinity;
  for (let i = 0; i < centres.length; i++) {
    const d = dist3D(pt, centres[i]);
    if (d < bestDist) {
      bestDist = d;
      bestIdx = i;
    }
  }
  return bestIdx;
}

function computeClusterCentroids(
  pts: CloudPoint[],
  centres: Array<{ x: number; y: number; z: number }>
): Array<{ x: number; y: number; z: number }> {
  const sums = centres.map(() => ({ x: 0, y: 0, z: 0, count: 0 }));
  for (const pt of pts) {
    const idx = computeNearestIndex(pt, centres);
    sums[idx].x += pt.x;
    sums[idx].y += pt.y;
    sums[idx].z += pt.z;
    sums[idx].count += 1;
  }
  return sums.map((s, i) =>
    s.count > 0
      ? { x: s.x / s.count, y: s.y / s.count, z: s.z / s.count }
      : centres[i]
  );
}

function buildStarGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const outer = 0.22;
  const inner = 0.095;
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const angle = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.06,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.015,
    bevelSegments: 2,
  });
  geo.center();
  return geo;
}

const SceneCameraRig: React.FC<{
  radius: number;
  height: number;
  angle: number;
  lookAtY?: number;
}> = ({ radius, height, angle, lookAtY = 1.5 }) => {
  const { camera } = useThree();
  const camX = Math.sin(angle) * radius;
  const camZ = Math.cos(angle) * radius;

  useLayoutEffect(() => {
    camera.position.set(camX, height, camZ);
    camera.lookAt(0, lookAtY, 0);
    camera.updateProjectionMatrix();
  }, [camera, camX, height, camZ, lookAtY]);

  return null;
};

const FloorAndLights: React.FC = () => (
  <>
    <ambientLight intensity={0.62} color="#B8D8FF" />
    <directionalLight position={[4, 8, 5]} intensity={1.15} color="#FFFFFF" />

    <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[14, 14, 22, 22]} />
      <meshStandardMaterial
        color="#1D4ED8"
        emissive="#1E3A8A"
        emissiveIntensity={0.2}
        wireframe
        transparent
        opacity={0.16}
      />
    </mesh>

    <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[1.55, 1.72, 64]} />
      <meshStandardMaterial
        color={BLUE}
        emissive={BLUE}
        emissiveIntensity={1.1}
        transparent
        opacity={0.55}
        side={THREE.DoubleSide}
      />
    </mesh>
  </>
);

const ConnectorCylinder: React.FC<{
  from: { x: number; y: number; z: number };
  to: { x: number; y: number; z: number };
  progress: number;
  color: string;
}> = ({ from, to, progress, color }) => {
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

  if (progress <= 0.02) return null;

  return (
    <mesh position={mid} quaternion={quat}>
      <cylinderGeometry args={[0.022, 0.022, len, 8]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.95} transparent opacity={0.9} />
    </mesh>
  );
};

const Scene0Intro3D: React.FC<{ localFrame: number }> = ({ localFrame }) => {
  const radius = interpolate(localFrame, [0, 89], [11.2, 10.1], {
    ...CLAMP,
    easing: Easing.inOut(Easing.sin),
  });
  const height = interpolate(localFrame, [0, 89], [4.4, 4.0], CLAMP);

  const cardPositions: Array<{ x: number; delay: number }> = [
    { x: -1.6, delay: 44 },
    { x: 0, delay: 56 },
    { x: 1.6, delay: 68 },
  ];

  return (
    <>
      <SceneCameraRig radius={radius} height={height} angle={0.18} lookAtY={1.35} />
      <FloorAndLights />

      {cardPositions.map((card, i) => {
        const op = interpolate(localFrame, [card.delay, card.delay + 14], [0.85, 0], CLAMP);
        const yFloat = 1.45 + Math.sin(localFrame * 0.06 + i * 1.4) * 0.07;
        return (
          <mesh key={i} position={[card.x, yFloat, 0]} visible={op > 0.01}>
            <boxGeometry args={[1.15, 0.72, 0.08]} />
            <meshStandardMaterial
              color="#0E1B36"
              emissive={BLUE}
              emissiveIntensity={0.32}
              transparent
              opacity={op}
              roughness={0.35}
            />
          </mesh>
        );
      })}
    </>
  );
};

const KNN_POINTS = generateCloudPoints(10, 24);
const KNN_QUERY_POS = { x: 0.15, y: 1.65, z: 0.1 };
const KNN_NEAREST = computeKNearest(KNN_POINTS, KNN_QUERY_POS, 3);
const KNN_NEAREST_IDS = new Set(KNN_NEAREST.map((p) => p.id));

const Scene1Knn3D: React.FC<{ localFrame: number }> = ({ localFrame }) => {
  const orbitAngle = interpolate(localFrame, [210, 269], [0.35, 0.92], {
    ...CLAMP,
    easing: Easing.inOut(Easing.sin),
  });

  const cubePop = spring({
    frame: Math.max(0, localFrame - 60),
    fps: 30,
    config: { damping: 14, stiffness: 180 },
  });
  const showCube = localFrame >= 60;

  const lineProg = interpolate(localFrame, [120, 155], [0, 1], {
    ...CLAMP,
    easing: EASE_OUT,
  });

  const turnRedT = interpolate(localFrame, [210, 232], [0, 1], CLAMP);
  const cubeColor = useMemo(() => {
    const c = new THREE.Color(GREY);
    c.lerp(new THREE.Color(RED), turnRedT);
    return `#${c.getHexString()}`;
  }, [turnRedT]);

  const pulseFactor =
    localFrame >= 135 && localFrame <= 255
      ? 1 + 0.28 * Math.abs(Math.sin((localFrame - 135) * 0.14))
      : 1;

  return (
    <>
      <SceneCameraRig radius={9.4} height={4.2} angle={orbitAngle} lookAtY={1.55} />
      <FloorAndLights />

      {KNN_POINTS.map((pt) => {
        const isNearest = KNN_NEAREST_IDS.has(pt.id);
        const col = pt.label === 'red' ? RED : BLUE;
        const floatY = pt.y + Math.sin(localFrame * 0.05 + pt.id) * 0.04;
        const s = isNearest && localFrame >= 135 ? pulseFactor : 1;
        return (
          <mesh key={pt.id} position={[pt.x, floatY, pt.z]} scale={[s, s, s]}>
            <sphereGeometry args={[0.11, 16, 16]} />
            <meshStandardMaterial
              color={col}
              emissive={col}
              emissiveIntensity={isNearest && localFrame >= 135 ? 1.15 : 0.45}
              roughness={0.3}
            />
          </mesh>
        );
      })}

      {showCube && (
        <mesh
          position={[KNN_QUERY_POS.x, KNN_QUERY_POS.y, KNN_QUERY_POS.z]}
          scale={[cubePop, cubePop, cubePop]}
          rotation={[0.35, localFrame * 0.02, 0]}
        >
          <boxGeometry args={[0.25, 0.25, 0.25]} />
          <meshStandardMaterial
            color={cubeColor}
            emissive={turnRedT > 0.2 ? RED : '#64748B'}
            emissiveIntensity={0.45 + 0.5 * turnRedT}
            roughness={0.25}
          />
        </mesh>
      )}

      {localFrame >= 120 &&
        KNN_NEAREST.map((neighbor) => {
          const floatY = neighbor.y + Math.sin(localFrame * 0.05 + neighbor.id) * 0.04;
          const lineCol = neighbor.label === 'red' ? RED : BLUE;
          return (
            <ConnectorCylinder
              key={`line-${neighbor.id}`}
              from={KNN_QUERY_POS}
              to={{ x: neighbor.x, y: floatY, z: neighbor.z }}
              progress={lineProg}
              color={lineCol}
            />
          );
        })}
    </>
  );
};

const KMEANS_POINTS = generateCloudPoints(2026, 24, { x: 3.5, y: 1.8, z: 2.8 });
const KMEANS_INIT_CENTRES = [
  { x: -1.15, y: 2.1, z: 0.75 },
  { x: 1.05, y: 2.05, z: -0.7 },
  { x: 0.1, y: 0.95, z: 0.4 },
];
const KMEANS_TARGET_CENTRES = computeClusterCentroids(
  KMEANS_POINTS,
  KMEANS_INIT_CENTRES
);
const CLUSTER_COLORS = [RED, BLUE, MINT] as const;

const Scene2KMeans3D: React.FC<{ localFrame: number }> = ({ localFrame }) => {
  const starGeometry = useMemo(() => buildStarGeometry(), []);

  const orbitAngle = interpolate(localFrame, [180, 269], [0.35, 0.92], {
    ...CLAMP,
    easing: Easing.inOut(Easing.sin),
  });

  const showStars = localFrame >= 60;
  const starPop = spring({
    frame: Math.max(0, localFrame - 60),
    fps: 30,
    config: { damping: 14, stiffness: 180 },
  });

  const slideT = interpolate(localFrame, [180, 245], [0, 1], {
    ...CLAMP,
    easing: Easing.inOut(Easing.cubic),
  });

  const activeCentres = useMemo(
    () =>
      KMEANS_INIT_CENTRES.map((initPos, i) => ({
        x: interpolate(slideT, [0, 1], [initPos.x, KMEANS_TARGET_CENTRES[i].x], CLAMP),
        y: interpolate(slideT, [0, 1], [initPos.y, KMEANS_TARGET_CENTRES[i].y], CLAMP),
        z: interpolate(slideT, [0, 1], [initPos.z, KMEANS_TARGET_CENTRES[i].z], CLAMP),
      })),
    [slideT]
  );

  const assignColors = localFrame >= 120;

  return (
    <>
      <SceneCameraRig radius={9.4} height={4.2} angle={orbitAngle} lookAtY={1.55} />
      <FloorAndLights />

      {KMEANS_POINTS.map((pt) => {
        const cIdx = computeNearestIndex(pt, activeCentres);
        const col = assignColors ? CLUSTER_COLORS[cIdx] : GREY;
        const floatY = pt.y + Math.sin(localFrame * 0.05 + pt.id) * 0.035;
        return (
          <mesh key={pt.id} position={[pt.x, floatY, pt.z]}>
            <sphereGeometry args={[0.11, 16, 16]} />
            <meshStandardMaterial
              color={col}
              emissive={col}
              emissiveIntensity={assignColors ? 0.55 : 0.25}
              roughness={0.32}
            />
          </mesh>
        );
      })}

      {showStars &&
        activeCentres.map((pos, idx) => (
          <mesh
            key={`star-${idx}`}
            geometry={starGeometry}
            position={[pos.x, pos.y, pos.z]}
            scale={[starPop * 1.15, starPop * 1.15, starPop * 1.15]}
            rotation={[0, localFrame * 0.03 + idx, 0]}
          >
            <meshStandardMaterial
              color={GOLD}
              emissive="#F59E0B"
              emissiveIntensity={0.95}
              roughness={0.22}
              metalness={0.2}
            />
          </mesh>
        ))}
    </>
  );
};

const TREE_POINTS = generateTreePoints(5513, 22);

function computeMajorityColor(pts: CloudPoint[]): string {
  const reds = pts.filter((p) => p.label === 'red').length;
  const blues = pts.length - reds;
  return reds >= blues ? RED : BLUE;
}

const BOX_RIGHT_COLOR = computeMajorityColor(TREE_POINTS.filter((p) => p.x > 0.05));
const BOX_LEFT_TOP_COLOR = computeMajorityColor(
  TREE_POINTS.filter((p) => p.x <= 0.05 && p.y >= 1.65)
);
const BOX_LEFT_BOT_COLOR = computeMajorityColor(
  TREE_POINTS.filter((p) => p.x <= 0.05 && p.y < 1.65)
);

const Scene3DecisionTree3D: React.FC<{ localFrame: number }> = ({ localFrame }) => {
  const orbitAngle = interpolate(localFrame, [210, 269], [0.28, 0.85], {
    ...CLAMP,
    easing: Easing.inOut(Easing.sin),
  });

  const plane1Slide = interpolate(localFrame, [60, 92], [4.5, 1.68], {
    ...CLAMP,
    easing: EASE_OUT,
  });
  const showPlane1 = localFrame >= 60;

  const plane2Slide = interpolate(localFrame, [150, 180], [-4.2, -0.82], {
    ...CLAMP,
    easing: EASE_OUT,
  });
  const showPlane2 = localFrame >= 150;

  const boxFade = interpolate(localFrame, [210, 232], [0, 0.16], CLAMP);

  return (
    <>
      <SceneCameraRig radius={9.4} height={4.2} angle={orbitAngle} lookAtY={1.55} />
      <FloorAndLights />

      {TREE_POINTS.map((pt) => {
        const col = pt.label === 'red' ? RED : BLUE;
        const floatY = pt.y + Math.sin(localFrame * 0.045 + pt.id) * 0.03;
        return (
          <mesh key={pt.id} position={[pt.x, floatY, pt.z]}>
            <sphereGeometry args={[0.11, 16, 16]} />
            <meshStandardMaterial
              color={col}
              emissive={col}
              emissiveIntensity={0.48}
              roughness={0.3}
            />
          </mesh>
        );
      })}

      {showPlane1 && (
        <mesh position={[0.05, plane1Slide, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[3.2, 2.2]} />
          <meshStandardMaterial
            color={BLUE}
            emissive={BLUE}
            emissiveIntensity={0.45}
            transparent
            opacity={0.28}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}

      {showPlane2 && (
        <mesh position={[plane2Slide, 1.65, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1.75, 3.0]} />
          <meshStandardMaterial
            color="#F8FAFC"
            emissive={BLUE}
            emissiveIntensity={0.35}
            transparent
            opacity={0.3}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}

      {boxFade > 0.01 && (
        <>
          <mesh position={[0.92, 1.68, 0]}>
            <boxGeometry args={[1.65, 2.1, 2.9]} />
            <meshStandardMaterial
              color={BOX_RIGHT_COLOR}
              emissive={BOX_RIGHT_COLOR}
              emissiveIntensity={0.35}
              transparent
              opacity={boxFade}
              depthWrite={false}
            />
          </mesh>
          <mesh position={[-0.82, 2.2, 0]}>
            <boxGeometry args={[1.65, 1.0, 2.9]} />
            <meshStandardMaterial
              color={BOX_LEFT_TOP_COLOR}
              emissive={BOX_LEFT_TOP_COLOR}
              emissiveIntensity={0.35}
              transparent
              opacity={boxFade}
              depthWrite={false}
            />
          </mesh>
          <mesh position={[-0.82, 1.12, 0]}>
            <boxGeometry args={[1.65, 1.0, 2.9]} />
            <meshStandardMaterial
              color={BOX_LEFT_BOT_COLOR}
              emissive={BOX_LEFT_BOT_COLOR}
              emissiveIntensity={0.35}
              transparent
              opacity={boxFade}
              depthWrite={false}
            />
          </mesh>
        </>
      )}
    </>
  );
};

export const MlAlgorithms3DIntroSilentVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  const sceneIdx: 0 | 1 | 2 | 3 =
    frame < 90 ? 0 : frame < 360 ? 1 : frame < 630 ? 2 : 3;

  const activeTabIndex = sceneIdx === 0 ? 0 : sceneIdx - 1;
  const tabProgress =
    sceneIdx === 0
      ? interpolate(frame, [0, 89], [0, 0.25], CLAMP)
      : sceneIdx === 1
        ? interpolate(frame, [90, 359], [0, 1], CLAMP)
        : sceneIdx === 2
          ? interpolate(frame, [360, 629], [0, 1], CLAMP)
          : interpolate(frame, [630, 899], [0, 1], CLAMP);

  const captionParts = useMemo((): Array<{ text: string; highlight?: boolean }> => {
    if (sceneIdx === 0) {
      return [
        { text: "Let's visualize " },
        { text: '3 ML algorithms', highlight: true },
      ];
    }
    if (sceneIdx === 1) {
      const f = frame - 90;
      if (f < 60) return [{ text: '1. KNN: classify by ' }, { text: 'neighbours', highlight: true }];
      if (f < 120) return [{ text: 'New ' }, { text: 'point?', highlight: true }];
      if (f < 210) return [{ text: '3 ' }, { text: 'nearest:', highlight: true }, { text: ' 2 red, 1 blue' }];
      return [{ text: 'Prediction: ' }, { text: 'red', highlight: true }];
    }
    if (sceneIdx === 2) {
      const f = frame - 360;
      if (f < 60) return [{ text: '2. K-Means: find the ' }, { text: 'groups', highlight: true }];
      if (f < 120) return [{ text: 'Step 1: random ' }, { text: 'centres', highlight: true }];
      if (f < 180) return [{ text: 'Step 2: ' }, { text: 'assign', highlight: true }, { text: ' each point' }];
      return [{ text: 'Step 3: move ' }, { text: 'centres.', highlight: true }, { text: ' Repeat.' }];
    }
    const f = frame - 630;
    if (f < 60) return [{ text: '3. Decision Tree: split with ' }, { text: 'rules', highlight: true }];
    if (f < 150) return [{ text: 'Is ' }, { text: 'height', highlight: true }, { text: ' > 170 cm?' }];
    if (f < 210) return [{ text: 'Is ' }, { text: 'weight', highlight: true }, { text: ' < 70 kg?' }];
    return [{ text: 'Each box = one ' }, { text: 'answer', highlight: true }];
  }, [frame, sceneIdx]);

  const tabs = ['1. KNN', '2. K-Means', '3. Decision Tree'];
  const introCards = [
    { label: 'KNN', fadeStart: 44 },
    { label: 'K-Means', fadeStart: 56 },
    { label: 'Decision Tree', fadeStart: 68 },
  ];

  const showTreeInset = sceneIdx === 3 && frame - 630 >= 210;

  return (
    <AbsoluteFill style={{ backgroundColor: BG_COLOR, overflow: 'hidden', fontFamily: FONT_SANS }}>
      <ThreeCanvas
        width={width}
        height={height}
        camera={{ position: [2, 4.2, 9.4], fov: 45 }}
        gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }}
      >
        {sceneIdx === 0 && <Scene0Intro3D localFrame={frame} />}
        {sceneIdx === 1 && <Scene1Knn3D localFrame={frame - 90} />}
        {sceneIdx === 2 && <Scene2KMeans3D localFrame={frame - 360} />}
        {sceneIdx === 3 && <Scene3DecisionTree3D localFrame={frame - 630} />}
      </ThreeCanvas>

      <div
        style={{
          position: 'absolute',
          top: 90,
          left: 44,
          right: 44,
          display: 'grid',
          gridTemplateColumns: '1fr 1fr 1fr',
          gap: 14,
          zIndex: 25,
        }}
      >
        {tabs.map((label, idx) => {
          const isActive = idx === activeTabIndex;
          const isDone = sceneIdx > 0 && idx < activeTabIndex;
          const fillPct = isDone ? 100 : isActive ? tabProgress * 100 : 0;
          return (
            <div key={label} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div
                style={{
                  height: 6,
                  borderRadius: 999,
                  backgroundColor: 'rgba(255,255,255,0.14)',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    width: `${fillPct}%`,
                    height: '100%',
                    backgroundColor: BLUE,
                    boxShadow: isActive ? `0 0 12px ${BLUE}` : 'none',
                  }}
                />
              </div>
              <span
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 22,
                  fontWeight: isActive ? 800 : 600,
                  color: isActive ? '#FFFFFF' : isDone ? '#94A3B8' : 'rgba(255,255,255,0.36)',
                  textAlign: 'center',
                }}
              >
                {label}
              </span>
            </div>
          );
        })}
      </div>

      {sceneIdx === 0 && (
        <div
          style={{
            position: 'absolute',
            top: 840,
            left: 56,
            right: 56,
            display: 'grid',
            gridTemplateColumns: '1fr 1fr 1fr',
            gap: 20,
            pointerEvents: 'none',
            zIndex: 20,
          }}
        >
          {introCards.map((c) => {
            const op = interpolate(frame, [c.fadeStart, c.fadeStart + 14], [1, 0], CLAMP);
            const scale = interpolate(frame, [0, 89], [0.96, 1.04], CLAMP);
            return (
              <div
                key={c.label}
                style={{
                  padding: '26px 14px',
                  borderRadius: 16,
                  backgroundColor: 'rgba(10, 18, 36, 0.85)',
                  border: '1.5px solid rgba(61, 169, 255, 0.5)',
                  boxShadow: '0 8px 30px rgba(61, 169, 255, 0.16)',
                  textAlign: 'center',
                  fontSize: 28,
                  fontWeight: 800,
                  color: '#FFFFFF',
                  opacity: op,
                  transform: `scale(${scale})`,
                }}
              >
                {c.label}
              </div>
            );
          })}
        </div>
      )}

      {showTreeInset && (
        <div
          style={{
            position: 'absolute',
            top: 210,
            right: 44,
            width: 300,
            padding: '18px 16px',
            borderRadius: 16,
            backgroundColor: 'rgba(9, 16, 30, 0.88)',
            border: '1.5px solid rgba(61, 169, 255, 0.45)',
            zIndex: 25,
            opacity: interpolate(frame - 630, [210, 224], [0, 1], CLAMP),
          }}
        >
          <svg viewBox="0 0 260 155" style={{ width: '100%', height: 'auto' }}>
            <line x1="130" y1="30" x2="65" y2="76" stroke="rgba(255,255,255,0.45)" strokeWidth="2" />
            <line x1="130" y1="30" x2="195" y2="76" stroke="rgba(255,255,255,0.45)" strokeWidth="2" />
            <line x1="195" y1="92" x2="155" y2="132" stroke="rgba(255,255,255,0.45)" strokeWidth="2" />
            <line x1="195" y1="92" x2="235" y2="132" stroke="rgba(255,255,255,0.45)" strokeWidth="2" />

            <rect x="64" y="6" width="132" height="28" rx="7" fill="#0F2042" stroke={BLUE} strokeWidth="1.5" />
            <text x="130" y="25" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontFamily={FONT_MONO} fontWeight="700">
              height &gt; 170?
            </text>

            <circle cx="65" cy="84" r="14" fill={BOX_RIGHT_COLOR} />
            <rect x="134" y="70" width="122" height="28" rx="7" fill="#0F2042" stroke="#FFFFFF" strokeWidth="1.3" />
            <text x="195" y="88" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontFamily={FONT_MONO} fontWeight="700">
              weight &lt; 70?
            </text>

            <circle cx="155" cy="136" r="13" fill={BOX_LEFT_BOT_COLOR} />
            <circle cx="235" cy="136" r="13" fill={BOX_LEFT_TOP_COLOR} />
          </svg>
        </div>
      )}

      <div
        style={{
          position: 'absolute',
          top: sceneIdx === 0 ? 340 : undefined,
          bottom: sceneIdx === 0 ? undefined : 240,
          left: 44,
          right: 44,
          display: 'flex',
          justifyContent: 'center',
          pointerEvents: 'none',
          zIndex: 30,
        }}
      >
        <div
          style={{
            fontSize: sceneIdx === 0 ? 60 : 50,
            fontWeight: 800,
            lineHeight: 1.24,
            letterSpacing: '-0.02em',
            color: '#FFFFFF',
            textAlign: 'center',
            textShadow: '0 4px 24px rgba(0,0,0,0.85)',
          }}
        >
          {captionParts.map((part, i) => (
            <span key={i} style={{ color: part.highlight ? BLUE : '#FFFFFF' }}>
              {part.text}
            </span>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};
