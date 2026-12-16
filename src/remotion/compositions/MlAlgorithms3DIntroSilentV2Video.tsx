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
const GOLD = '#FFC93C';
const GREY = '#94A3B8';
const WHITE = '#FFFFFF';

const CLAMP = {
  extrapolateLeft: 'clamp' as const,
  extrapolateRight: 'clamp' as const,
};

const EASE_OUT = Easing.out(Easing.cubic);
const EASE_IN_OUT = Easing.inOut(Easing.cubic);

const FONT_SANS =
  'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';

/* -------------------------------------------------------------------------- */
/* SEEDED POINT & MATH HELPERS (DETERMINISTIC)                                */
/* -------------------------------------------------------------------------- */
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

function generateDecisionTreePoints(seed: number, count: number): CloudPoint[] {
  const rand = mulberry32(seed);
  const pts: CloudPoint[] = [];
  for (let i = 0; i < count; i++) {
    const x = (rand() - 0.5) * 4.7;
    const y = 0.95 + rand() * 2.65;
    const z = (rand() - 0.5) * 3.8;
    const label: 'red' | 'blue' =
      x > 0.1 ? (i % 9 === 0 ? 'blue' : 'red') : y < 2.25 ? 'red' : 'blue';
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

function computeNearestCentreIndex(
  pt: { x: number; y: number; z: number },
  centres: Array<{ x: number; y: number; z: number }>
): number {
  let best = 0;
  let bestD = Infinity;
  for (let i = 0; i < centres.length; i++) {
    const d = dist3D(pt, centres[i]);
    if (d < bestD) {
      bestD = d;
      best = i;
    }
  }
  return best;
}

function computeCentroids(
  pts: CloudPoint[],
  centres: Array<{ x: number; y: number; z: number }>
): Array<{ x: number; y: number; z: number }> {
  const acc = centres.map(() => ({ x: 0, y: 0, z: 0, n: 0 }));
  for (const pt of pts) {
    const idx = computeNearestCentreIndex(pt, centres);
    acc[idx].x += pt.x;
    acc[idx].y += pt.y;
    acc[idx].z += pt.z;
    acc[idx].n += 1;
  }
  return acc.map((g, i) =>
    g.n > 0 ? { x: g.x / g.n, y: g.y / g.n, z: g.z / g.n } : centres[i]
  );
}

function buildStarGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const outer = 0.34;
  const inner = 0.15;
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
    depth: 0.09,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 2,
  });
  geo.center();
  return geo;
}

/* -------------------------------------------------------------------------- */
/* CAMERA HELPER (CLOUD FILLS ~70% OF FRAME WIDTH)                            */
/* -------------------------------------------------------------------------- */
const CameraHelper: React.FC<{
  radius: number;
  height: number;
  angle: number;
  lookAtY?: number;
}> = ({ radius, height, angle, lookAtY = 2.05 }) => {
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

/* -------------------------------------------------------------------------- */
/* SHARED FLOOR, FAINT GLOW RING (OPACITY 0.3), AND 2 LIGHTS                  */
/* -------------------------------------------------------------------------- */
const StageBase: React.FC = () => (
  <>
    <ambientLight intensity={0.68} color="#C7E0FF" />
    <directionalLight position={[5, 10, 6]} intensity={1.2} color={WHITE} />

    <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[18, 18, 22, 22]} />
      <meshStandardMaterial
        color="#1D4ED8"
        emissive="#1E3A8A"
        emissiveIntensity={0.18}
        wireframe
        transparent
        opacity={0.15}
      />
    </mesh>

    <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[2.35, 2.6, 64]} />
      <meshStandardMaterial
        color={BLUE}
        emissive={BLUE}
        emissiveIntensity={0.85}
        transparent
        opacity={0.3}
        side={THREE.DoubleSide}
      />
    </mesh>
  </>
);

const BrightLine: React.FC<{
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
      <cylinderGeometry args={[0.042, 0.042, len, 8]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.15} />
    </mesh>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 0: TITLE (frames 0-119, 4s)                                          */
/* -------------------------------------------------------------------------- */
const Scene0Title3D: React.FC<{ localFrame: number }> = ({ localFrame }) => {
  const angle = interpolate(localFrame, [0, 119], [0.15, 0.35], CLAMP);
  return (
    <>
      <CameraHelper radius={13.4} height={5.2} angle={angle} lookAtY={1.9} />
      <StageBase />
    </>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 1: KNN (frames 120-479, 12s)                                         */
/* -------------------------------------------------------------------------- */
const KNN_POINTS = generateSeededPoints(10, 24);
const KNN_CUBE_POS = { x: 0.2, y: 2.25, z: 0.1 };
const KNN_NEAREST = computeKNearest(KNN_POINTS, KNN_CUBE_POS, 3);
const KNN_NEAREST_IDS = new Set(KNN_NEAREST.map((p) => p.id));

const Scene1Knn3D: React.FC<{ localFrame: number }> = ({ localFrame }) => {
  const introOrbit = interpolate(localFrame, [0, 59], [0.25, 0.45], CLAMP);
  const outroOrbit = interpolate(localFrame, [300, 359], [0, 0.65], {
    ...CLAMP,
    easing: EASE_IN_OUT,
  });
  const angle = introOrbit + outroOrbit;

  const showCube = localFrame >= 60;
  const cubeSpring = spring({
    frame: Math.max(0, localFrame - 60),
    fps: 30,
    config: { damping: 14, stiffness: 180 },
  });

  const lineProg = interpolate(localFrame, [120, 165], [0, 1], {
    ...CLAMP,
    easing: EASE_OUT,
  });

  const turnRedT = interpolate(localFrame, [282, 300], [0, 1], CLAMP);
  const cubeColor = useMemo(() => {
    const c = new THREE.Color(WHITE);
    c.lerp(new THREE.Color(RED), turnRedT);
    return `#${c.getHexString()}`;
  }, [turnRedT]);

  const nearestBoost =
    localFrame >= 145 && localFrame < 300
      ? 1.24 + 0.12 * Math.sin((localFrame - 145) * 0.18)
      : localFrame >= 300
        ? 1.2
        : 1;

  return (
    <>
      <CameraHelper radius={13.2} height={5.6} angle={angle} lookAtY={2.1} />
      <StageBase />

      {KNN_POINTS.map((pt) => {
        const isNearest = KNN_NEAREST_IDS.has(pt.id);
        const col = pt.label === 'red' ? RED : BLUE;
        const floatY = pt.y + Math.sin(localFrame * 0.04 + pt.id) * 0.04;
        const scale = isNearest && localFrame >= 145 ? nearestBoost : 1;
        return (
          <mesh key={pt.id} position={[pt.x, floatY, pt.z]} scale={[scale, scale, scale]}>
            <sphereGeometry args={[0.25, 18, 18]} />
            <meshStandardMaterial
              color={col}
              emissive={col}
              emissiveIntensity={isNearest && localFrame >= 145 ? 1.15 : 0.45}
              roughness={0.28}
            />
          </mesh>
        );
      })}

      {showCube && (
        <mesh
          position={[KNN_CUBE_POS.x, KNN_CUBE_POS.y, KNN_CUBE_POS.z]}
          scale={[cubeSpring, cubeSpring, cubeSpring]}
          rotation={[0.35, localFrame * 0.02, 0]}
        >
          <boxGeometry args={[0.5, 0.5, 0.5]} />
          <meshStandardMaterial
            color={cubeColor}
            emissive={turnRedT > 0.25 ? RED : WHITE}
            emissiveIntensity={0.45 + 0.5 * turnRedT}
            roughness={0.2}
          />
        </mesh>
      )}

      {localFrame >= 120 &&
        KNN_NEAREST.map((n) => {
          const ny = n.y + Math.sin(localFrame * 0.04 + n.id) * 0.04;
          const col = n.label === 'red' ? RED : BLUE;
          return (
            <BrightLine
              key={`knn-line-${n.id}`}
              from={KNN_CUBE_POS}
              to={{ x: n.x, y: ny, z: n.z }}
              progress={lineProg}
              color={col}
            />
          );
        })}
    </>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 2: K-MEANS (frames 480-839, 12s, 2 CLUSTERS, 30 POINTS)              */
/* -------------------------------------------------------------------------- */
const KMEANS_POINTS = generateSeededPoints(2026, 30, { x: 4.8, y: 2.6, z: 4.0 });
const KMEANS_STAR_INIT = [
  { x: -1.45, y: 2.75, z: 0.9 },
  { x: 1.45, y: 1.65, z: -0.9 },
];
const KMEANS_STAR_STEP1 = computeCentroids(KMEANS_POINTS, KMEANS_STAR_INIT);
const KMEANS_STAR_STEP2 = computeCentroids(KMEANS_POINTS, KMEANS_STAR_STEP1);

const Scene2KMeans3D: React.FC<{ localFrame: number }> = ({ localFrame }) => {
  const starGeo = useMemo(() => buildStarGeometry(), []);
  const angle = interpolate(localFrame, [0, 359], [0.3, 0.72], CLAMP);

  const showStars = localFrame >= 60;
  const starPop = spring({
    frame: Math.max(0, localFrame - 60),
    fps: 30,
    config: { damping: 14, stiffness: 180 },
  });

  const move1T = interpolate(localFrame, [210, 275], [0, 1], {
    ...CLAMP,
    easing: EASE_IN_OUT,
  });
  const move2T = interpolate(localFrame, [315, 345], [0, 1], {
    ...CLAMP,
    easing: EASE_IN_OUT,
  });

  const activeCentres = useMemo(
    () =>
      KMEANS_STAR_INIT.map((initPos, i) => {
        const s1 = KMEANS_STAR_STEP1[i];
        const s2 = KMEANS_STAR_STEP2[i];
        const x1 = interpolate(move1T, [0, 1], [initPos.x, s1.x], CLAMP);
        const y1 = interpolate(move1T, [0, 1], [initPos.y, s1.y], CLAMP);
        const z1 = interpolate(move1T, [0, 1], [initPos.z, s1.z], CLAMP);
        return {
          x: interpolate(move2T, [0, 1], [x1, s2.x], CLAMP),
          y: interpolate(move2T, [0, 1], [y1, s2.y], CLAMP),
          z: interpolate(move2T, [0, 1], [z1, s2.z], CLAMP),
        };
      }),
    [move1T, move2T]
  );

  const assignColors = localFrame >= 118;
  const assignmentCentres =
    localFrame >= 304 ? KMEANS_STAR_STEP1 : KMEANS_STAR_INIT;
  const finalCentres = localFrame >= 315 ? activeCentres : assignmentCentres;

  const linesOpacity = interpolate(localFrame, [118, 124, 158, 168], [0, 0.35, 0.35, 0], CLAMP);

  const linesGeometry = useMemo(() => {
    const positions = new Float32Array(KMEANS_POINTS.length * 6);
    KMEANS_POINTS.forEach((pt, idx) => {
      const cIdx = computeNearestCentreIndex(pt, finalCentres);
      const c = activeCentres[cIdx];
      const floatY = pt.y + Math.sin(localFrame * 0.04 + pt.id) * 0.035;
      positions[idx * 6] = pt.x;
      positions[idx * 6 + 1] = floatY;
      positions[idx * 6 + 2] = pt.z;
      positions[idx * 6 + 3] = c.x;
      positions[idx * 6 + 4] = c.y;
      positions[idx * 6 + 5] = c.z;
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, [activeCentres, finalCentres, localFrame]);

  return (
    <>
      <CameraHelper radius={13.2} height={5.6} angle={angle} lookAtY={2.1} />
      <StageBase />

      {KMEANS_POINTS.map((pt) => {
        const cIdx = computeNearestCentreIndex(pt, finalCentres);
        const col = assignColors ? (cIdx === 0 ? RED : BLUE) : GREY;
        const floatY = pt.y + Math.sin(localFrame * 0.04 + pt.id) * 0.035;
        return (
          <mesh key={pt.id} position={[pt.x, floatY, pt.z]}>
            <sphereGeometry args={[0.25, 16, 16]} />
            <meshStandardMaterial
              color={col}
              emissive={col}
              emissiveIntensity={assignColors ? 0.55 : 0.25}
              roughness={0.3}
            />
          </mesh>
        );
      })}

      {linesOpacity > 0.01 && (
        <lineSegments geometry={linesGeometry}>
          <lineBasicMaterial color={WHITE} transparent opacity={linesOpacity} />
        </lineSegments>
      )}

      {showStars &&
        activeCentres.map((pos, idx) => (
          <mesh
            key={`star-${idx}`}
            geometry={starGeo}
            position={[pos.x, pos.y, pos.z]}
            scale={[starPop * 1.25, starPop * 1.25, starPop * 1.25]}
            rotation={[0, localFrame * 0.035 + idx * 1.2, 0]}
          >
            <meshStandardMaterial
              color={GOLD}
              emissive={GOLD}
              emissiveIntensity={0.95}
              roughness={0.22}
              metalness={0.2}
            />
          </mesh>
        ))}
    </>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 3: DECISION TREE (frames 840-1199, 12s, FIXED CAMERA)                */
/* -------------------------------------------------------------------------- */
const TREE_POINTS = generateDecisionTreePoints(5513, 30);

function majorityColor(pts: CloudPoint[]): string {
  const reds = pts.filter((p) => p.label === 'red').length;
  return reds >= pts.length - reds ? RED : BLUE;
}

const BOX_RIGHT_COL = majorityColor(TREE_POINTS.filter((p) => p.x > 0.1));
const BOX_LEFT_TOP_COL = majorityColor(
  TREE_POINTS.filter((p) => p.x <= 0.1 && p.y >= 2.25)
);
const BOX_LEFT_BOT_COL = majorityColor(
  TREE_POINTS.filter((p) => p.x <= 0.1 && p.y < 2.25)
);

const Scene3DecisionTree3D: React.FC<{ localFrame: number }> = ({ localFrame }) => {
  const showPlane1 = localFrame >= 46;
  const plane1Y = interpolate(localFrame, [46, 74], [5.8, 2.28], {
    ...CLAMP,
    easing: EASE_OUT,
  });
  const plane1Opacity =
    localFrame < 135
      ? interpolate(localFrame, [46, 58], [0, 0.6], CLAMP)
      : interpolate(localFrame, [135, 148], [0.6, 0.25], CLAMP);

  const showPlane2 = localFrame >= 150;
  const plane2X = interpolate(localFrame, [150, 178], [-5.5, -1.15], {
    ...CLAMP,
    easing: EASE_OUT,
  });
  const plane2Opacity = interpolate(localFrame, [150, 162], [0, 0.6], CLAMP);

  const boxOpacity = interpolate(localFrame, [240, 265], [0, 0.18], CLAMP);

  return (
    <>
      <CameraHelper radius={13.2} height={5.6} angle={0.28} lookAtY={2.1} />
      <StageBase />

      {TREE_POINTS.map((pt) => {
        const col = pt.label === 'red' ? RED : BLUE;
        const floatY = pt.y + Math.sin(localFrame * 0.04 + pt.id) * 0.03;
        return (
          <mesh key={pt.id} position={[pt.x, floatY, pt.z]}>
            <sphereGeometry args={[0.25, 16, 16]} />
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
        <mesh position={[0.1, plane1Y, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[4.4, 3.0]} />
          <meshStandardMaterial
            color={BLUE}
            emissive={BLUE}
            emissiveIntensity={0.35}
            transparent
            opacity={plane1Opacity}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}

      {showPlane2 && (
        <mesh position={[plane2X, 2.25, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[2.5, 4.2]} />
          <meshStandardMaterial
            color={WHITE}
            emissive={BLUE}
            emissiveIntensity={0.3}
            transparent
            opacity={plane2Opacity}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}

      {boxOpacity > 0.01 && (
        <>
          <mesh position={[1.35, 2.28, 0]}>
            <boxGeometry args={[2.4, 2.9, 4.1]} />
            <meshStandardMaterial
              color={BOX_RIGHT_COL}
              emissive={BOX_RIGHT_COL}
              emissiveIntensity={0.35}
              transparent
              opacity={boxOpacity}
              depthWrite={false}
            />
          </mesh>
          <mesh position={[-1.15, 2.98, 0]}>
            <boxGeometry args={[2.4, 1.38, 4.1]} />
            <meshStandardMaterial
              color={BOX_LEFT_TOP_COL}
              emissive={BOX_LEFT_TOP_COL}
              emissiveIntensity={0.35}
              transparent
              opacity={boxOpacity}
              depthWrite={false}
            />
          </mesh>
          <mesh position={[-1.15, 1.56, 0]}>
            <boxGeometry args={[2.4, 1.38, 4.1]} />
            <meshStandardMaterial
              color={BOX_LEFT_BOT_COL}
              emissive={BOX_LEFT_BOT_COL}
              emissiveIntensity={0.35}
              transparent
              opacity={boxOpacity}
              depthWrite={false}
            />
          </mesh>
        </>
      )}
    </>
  );
};

/* -------------------------------------------------------------------------- */
/* CAPTION COMPONENT (64px+, WHITE, ONE HIGHLIGHTED WORD IN #3DA9FF)          */
/* -------------------------------------------------------------------------- */
type CaptionSegment = { text: string; highlight?: boolean };

const CaptionBar: React.FC<{
  parts: CaptionSegment[];
  isTitle?: boolean;
}> = ({ parts, isTitle = false }) => (
  <div
    style={{
      position: 'absolute',
      top: isTitle ? 310 : undefined,
      bottom: isTitle ? undefined : 230,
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
        fontSize: isTitle ? 74 : 66,
        fontWeight: 900,
        lineHeight: 1.2,
        letterSpacing: '-0.02em',
        color: WHITE,
        textAlign: 'center',
        textShadow: '0 6px 28px rgba(0, 0, 0, 0.9)',
      }}
    >
      {parts.map((p, i) => (
        <span key={i} style={{ color: p.highlight ? BLUE : WHITE }}>
          {p.text}
        </span>
      ))}
    </div>
  </div>
);

/* -------------------------------------------------------------------------- */
/* MAIN COMPOSITION (1200 frames / 40s @ 30fps)                               */
/* -------------------------------------------------------------------------- */
export const MlAlgorithms3DIntroSilentV2Video: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  const sceneIdx: 0 | 1 | 2 | 3 =
    frame < 120 ? 0 : frame < 480 ? 1 : frame < 840 ? 2 : 3;

  const activeTab = sceneIdx === 0 ? -1 : sceneIdx - 1;
  const tabProgress =
    sceneIdx === 1
      ? interpolate(frame, [120, 479], [0, 1], CLAMP)
      : sceneIdx === 2
        ? interpolate(frame, [480, 839], [0, 1], CLAMP)
        : sceneIdx === 3
          ? interpolate(frame, [840, 1199], [0, 1], CLAMP)
          : 0;

  const legendText =
    sceneIdx === 1
      ? 'Dots = examples. Red or blue = known class.'
      : sceneIdx === 2
        ? 'Goal: group the dots into 2 clusters.'
        : sceneIdx === 3
          ? 'Dots = people. Axes = height, weight.'
          : null;

  const captionParts = useMemo((): CaptionSegment[] => {
    if (sceneIdx === 0) {
      return [
        { text: "Let's visualize " },
        { text: '3 ML algorithms', highlight: true },
      ];
    }
    if (sceneIdx === 1) {
      const f = frame - 120;
      if (f < 60) return [{ text: '1. KNN: classify by ' }, { text: 'neighbours', highlight: true }];
      if (f < 120) return [{ text: 'New ' }, { text: 'point?', highlight: true }];
      if (f < 210) return [{ text: 'Find the 3 ' }, { text: 'nearest', highlight: true }];
      if (f < 300) return [{ text: '2 red, 1 blue → ' }, { text: 'red', highlight: true }];
      return [{ text: 'Prediction: ' }, { text: 'red', highlight: true }];
    }
    if (sceneIdx === 2) {
      const f = frame - 480;
      if (f < 60) return [{ text: '2. K-Means: find the ' }, { text: 'groups', highlight: true }];
      if (f < 120) return [{ text: 'Step 1: place 2 random ' }, { text: 'centres', highlight: true }];
      if (f < 210) return [{ text: 'Step 2: each dot ' }, { text: 'joins', highlight: true }, { text: ' its nearest centre' }];
      if (f < 300) return [{ text: "Step 3: move each centre to its group's " }, { text: 'middle', highlight: true }];
      return [{ text: 'Repeat until ' }, { text: 'nothing', highlight: true }, { text: ' changes' }];
    }
    const f = frame - 840;
    if (f < 60) return [{ text: '3. Decision Tree: split with ' }, { text: 'rules', highlight: true }];
    if (f < 150) return [{ text: 'Question 1: ' }, { text: 'height', highlight: true }, { text: ' > 170 cm?' }];
    if (f < 240) return [{ text: 'Question 2: ' }, { text: 'weight', highlight: true }, { text: ' < 70 kg?' }];
    if (f < 330) return [{ text: 'Each box = one ' }, { text: 'answer', highlight: true }];
    return [{ text: 'Red box → red. ' }, { text: 'Blue', highlight: true }, { text: ' box → blue.' }];
  }, [frame, sceneIdx]);

  const tabs = ['1. KNN', '2. K-Means', '3. Decision Tree'];
  const introCards = [
    { label: '1. KNN', litAt: 30 },
    { label: '2. K-Means', litAt: 45 },
    { label: '3. Decision Tree', litAt: 60 },
  ];

  const showKnnCountBar = sceneIdx === 1 && frame - 120 >= 210 && frame - 120 < 300;

  return (
    <AbsoluteFill style={{ backgroundColor: BG_COLOR, overflow: 'hidden', fontFamily: FONT_SANS }}>
      <ThreeCanvas
        width={width}
        height={height}
        camera={{ position: [4, 5.6, 13.2], fov: 45 }}
        gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }}
      >
        {sceneIdx === 0 && <Scene0Title3D localFrame={frame} />}
        {sceneIdx === 1 && <Scene1Knn3D localFrame={frame - 120} />}
        {sceneIdx === 2 && <Scene2KMeans3D localFrame={frame - 480} />}
        {sceneIdx === 3 && <Scene3DecisionTree3D localFrame={frame - 840} />}
      </ThreeCanvas>

      {/* Top 3-Segment Progress Tabs (32px labels, all dim in Scene 0) */}
      <div
        style={{
          position: 'absolute',
          top: 90,
          left: 44,
          right: 44,
          display: 'grid',
          gridTemplateColumns: '1fr 1fr 1fr',
          gap: 16,
          zIndex: 25,
        }}
      >
        {tabs.map((label, idx) => {
          const isActive = idx === activeTab;
          const isDone = activeTab > idx;
          const fillPct = isDone ? 100 : isActive ? tabProgress * 100 : 0;
          return (
            <div key={label} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div
                style={{
                  height: 8,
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
                    boxShadow: isActive ? `0 0 14px ${BLUE}` : 'none',
                  }}
                />
              </div>
              <span
                style={{
                  fontSize: 32,
                  fontWeight: isActive ? 800 : 600,
                  color: isActive ? WHITE : isDone ? GREY : 'rgba(255,255,255,0.34)',
                  textAlign: 'center',
                }}
              >
                {label}
              </span>
            </div>
          );
        })}
      </div>

      {/* Section Legend Line (>= 36px) */}
      {legendText && (
        <div
          style={{
            position: 'absolute',
            top: 215,
            left: 44,
            right: 44,
            textAlign: 'center',
            fontSize: 36,
            fontWeight: 700,
            color: '#CBD5E1',
            zIndex: 25,
            pointerEvents: 'none',
          }}
        >
          {legendText}
        </div>
      )}

      {/* Scene 0: Three Large Cards in a Row lighting up at 1s, 1.5s, 2s */}
      {sceneIdx === 0 && (
        <div
          style={{
            position: 'absolute',
            top: 760,
            left: 48,
            right: 48,
            display: 'grid',
            gridTemplateColumns: '1fr 1fr 1fr',
            gap: 20,
            zIndex: 25,
            pointerEvents: 'none',
          }}
        >
          {introCards.map((card) => {
            const lit = frame >= card.litAt;
            const pop = spring({
              frame: Math.max(0, frame - card.litAt),
              fps: 30,
              config: { damping: 14, stiffness: 180 },
            });
            return (
              <div
                key={card.label}
                style={{
                  padding: '38px 14px',
                  borderRadius: 20,
                  backgroundColor: lit ? 'rgba(16, 36, 72, 0.92)' : 'rgba(10, 16, 30, 0.78)',
                  border: `2.5px solid ${lit ? BLUE : 'rgba(255,255,255,0.16)'}`,
                  boxShadow: lit ? '0 0 36px rgba(61, 169, 255, 0.35)' : 'none',
                  textAlign: 'center',
                  fontSize: 36,
                  fontWeight: 800,
                  color: lit ? WHITE : 'rgba(255,255,255,0.38)',
                  transform: `scale(${lit ? interpolate(pop, [0, 1], [0.95, 1.04], CLAMP) : 0.95})`,
                }}
              >
                {card.label}
              </div>
            );
          })}
        </div>
      )}

      {/* Scene 1: 2D Count Bar under cloud (7-10s) */}
      {showKnnCountBar && (
        <div
          style={{
            position: 'absolute',
            bottom: 430,
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center',
            gap: 28,
            zIndex: 25,
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              padding: '14px 32px',
              borderRadius: 14,
              backgroundColor: 'rgba(255, 92, 122, 0.18)',
              border: `2px solid ${RED}`,
              fontSize: 38,
              fontWeight: 800,
              color: RED,
            }}
          >
            2 red
          </div>
          <div
            style={{
              padding: '14px 32px',
              borderRadius: 14,
              backgroundColor: 'rgba(61, 169, 255, 0.16)',
              border: `2px solid ${BLUE}`,
              fontSize: 38,
              fontWeight: 800,
              color: BLUE,
            }}
          >
            1 blue
          </div>
        </div>
      )}

      {/* Single Large High-Contrast Caption */}
      <CaptionBar parts={captionParts} isTitle={sceneIdx === 0} />
    </AbsoluteFill>
  );
};
