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
const ELECTRIC_BLUE = '#3DA9FF';
const BALL_YELLOW = '#FACC15';

const CLAMP = {
  extrapolateLeft: 'clamp' as const,
  extrapolateRight: 'clamp' as const,
};

interface TreeNodeSpec {
  id: string;
  pos: [number, number, number];
  radius: number;
  depth: 0 | 1 | 2;
  onActivePath: boolean;
  isTargetLeaf: boolean;
  activateFrame: number;
}

interface TreeEdgeSpec {
  id: string;
  from: [number, number, number];
  to: [number, number, number];
  onActivePath: boolean;
  startFrame: number;
  endFrame: number;
}

const TREE_NODES: TreeNodeSpec[] = [
  {
    id: 'root',
    pos: [0, 3.05, 0],
    radius: 0.25,
    depth: 0,
    onActivePath: true,
    isTargetLeaf: false,
    activateFrame: 90,
  },
  {
    id: 'left',
    pos: [-1.22, 1.85, 0.36],
    radius: 0.21,
    depth: 1,
    onActivePath: false,
    isTargetLeaf: false,
    activateFrame: 999,
  },
  {
    id: 'right',
    pos: [1.22, 1.85, -0.36],
    radius: 0.21,
    depth: 1,
    onActivePath: true,
    isTargetLeaf: false,
    activateFrame: 146,
  },
  {
    id: 'll',
    pos: [-1.82, 0.65, 0.72],
    radius: 0.19,
    depth: 2,
    onActivePath: false,
    isTargetLeaf: false,
    activateFrame: 999,
  },
  {
    id: 'lr',
    pos: [-0.62, 0.65, -0.04],
    radius: 0.19,
    depth: 2,
    onActivePath: false,
    isTargetLeaf: false,
    activateFrame: 999,
  },
  {
    id: 'rl',
    pos: [0.62, 0.65, 0.08],
    radius: 0.2,
    depth: 2,
    onActivePath: true,
    isTargetLeaf: true,
    activateFrame: 208,
  },
  {
    id: 'rr',
    pos: [1.82, 0.65, -0.74],
    radius: 0.19,
    depth: 2,
    onActivePath: false,
    isTargetLeaf: false,
    activateFrame: 999,
  },
];

const TREE_EDGES: TreeEdgeSpec[] = [
  {
    id: 'root-left',
    from: [0, 3.05, 0],
    to: [-1.22, 1.85, 0.36],
    onActivePath: false,
    startFrame: 999,
    endFrame: 999,
  },
  {
    id: 'root-right',
    from: [0, 3.05, 0],
    to: [1.22, 1.85, -0.36],
    onActivePath: true,
    startFrame: 92,
    endFrame: 146,
  },
  {
    id: 'left-ll',
    from: [-1.22, 1.85, 0.36],
    to: [-1.82, 0.65, 0.72],
    onActivePath: false,
    startFrame: 999,
    endFrame: 999,
  },
  {
    id: 'left-lr',
    from: [-1.22, 1.85, 0.36],
    to: [-0.62, 0.65, -0.04],
    onActivePath: false,
    startFrame: 999,
    endFrame: 999,
  },
  {
    id: 'right-rl',
    from: [1.22, 1.85, -0.36],
    to: [0.62, 0.65, 0.08],
    onActivePath: true,
    startFrame: 156,
    endFrame: 210,
  },
  {
    id: 'right-rr',
    from: [1.22, 1.85, -0.36],
    to: [1.82, 0.65, -0.74],
    onActivePath: false,
    startFrame: 999,
    endFrame: 999,
  },
];

const ROOT_POS: [number, number, number] = [0, 3.05, 0];
const SPLIT1_POS: [number, number, number] = [1.22, 1.85, -0.36];
const LEAF_POS: [number, number, number] = [0.62, 0.65, 0.08];

function computeSampleOrbLocalPos(frame: number): {
  x: number;
  y: number;
  z: number;
} {
  // 0s-3s (0..90): hover slightly in front/above root node
  if (frame <= 90) {
    return {
      x: ROOT_POS[0],
      y: ROOT_POS[1] + 0.34,
      z: ROOT_POS[2] + 0.16,
    };
  }

  // 3s-4.9s (90..146): travel root -> right split node
  if (frame <= 146) {
    const t = interpolate(frame, [92, 146], [0, 1], {
      ...CLAMP,
      easing: Easing.inOut(Easing.cubic),
    });
    const startY = ROOT_POS[1] + 0.34 * (1 - t);
    const startZ = ROOT_POS[2] + 0.16 * (1 - t);
    return {
      x: interpolate(t, [0, 1], [ROOT_POS[0], SPLIT1_POS[0]], CLAMP),
      y: interpolate(t, [0, 1], [startY, SPLIT1_POS[1]], CLAMP),
      z: interpolate(t, [0, 1], [startZ, SPLIT1_POS[2]], CLAMP) + 0.24 * Math.sin(t * Math.PI),
    };
  }

  // Brief decision pause at split node (146..156)
  if (frame < 156) {
    return {
      x: SPLIT1_POS[0],
      y: SPLIT1_POS[1],
      z: SPLIT1_POS[2],
    };
  }

  // 5.2s-7s (156..210): travel right split -> target leaf node
  const t2 = interpolate(frame, [156, 210], [0, 1], {
    ...CLAMP,
    easing: Easing.inOut(Easing.cubic),
  });
  return {
    x: interpolate(t2, [0, 1], [SPLIT1_POS[0], LEAF_POS[0]], CLAMP),
    y: interpolate(t2, [0, 1], [SPLIT1_POS[1], LEAF_POS[1]], CLAMP),
    z: interpolate(t2, [0, 1], [SPLIT1_POS[2], LEAF_POS[2]], CLAMP) + 0.22 * Math.sin(t2 * Math.PI),
  };
}

const BranchCylinder: React.FC<{
  edge: TreeEdgeSpec;
  frame: number;
  introFade: number;
}> = ({ edge, frame, introFade }) => {
  const { mid, quat, len } = useMemo(() => {
    const a = new THREE.Vector3(...edge.from);
    const b = new THREE.Vector3(...edge.to);
    const dir = new THREE.Vector3().subVectors(b, a);
    const length = dir.length();
    const midPt = new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5);
    const q = new THREE.Quaternion();
    if (length > 0.001) {
      q.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    }
    return {
      mid: [midPt.x, midPt.y, midPt.z] as [number, number, number],
      quat: q,
      len: length,
    };
  }, [edge.from, edge.to]);

  const activeProgress = edge.onActivePath
    ? interpolate(frame, [edge.startFrame, edge.endFrame], [0, 1], CLAMP)
    : 0;

  const isLit = activeProgress > 0.05;
  const color = isLit ? BALL_YELLOW : '#1D4ED8';
  const emissive = isLit ? BALL_YELLOW : '#0F2D6B';
  const emissiveIntensity = isLit ? 0.45 + 0.75 * activeProgress : 0.3;
  const radius = isLit ? 0.044 : 0.032;

  return (
    <mesh position={mid} quaternion={quat}>
      <cylinderGeometry args={[radius, radius, len, 12]} />
      <meshStandardMaterial
        color={color}
        emissive={emissive}
        emissiveIntensity={emissiveIntensity}
        roughness={0.35}
        metalness={0.2}
        transparent
        opacity={(isLit ? 0.95 : 0.68) * introFade}
      />
    </mesh>
  );
};

const CameraRig: React.FC<{
  frame: number;
  treeRotY: number;
  orbLocalPos: { x: number; y: number; z: number };
}> = ({ frame, treeRotY, orbLocalPos }) => {
  const { camera } = useThree();

  const cosR = Math.cos(treeRotY);
  const sinR = Math.sin(treeRotY);
  const worldOrbX = orbLocalPos.x * cosR + orbLocalPos.z * sinR;
  const worldOrbZ = -orbLocalPos.x * sinR + orbLocalPos.z * cosR;
  const worldOrbY = orbLocalPos.y;

  // 0s-3s: establishing view of full tree; 3s-7s: smoothly orbit & follow orb to leaf
  const followWeight = interpolate(frame, [88, 130], [0, 1], {
    ...CLAMP,
    easing: Easing.inOut(Easing.cubic),
  });
  const descentT = interpolate(frame, [90, 210], [0, 1], {
    ...CLAMP,
    easing: Easing.inOut(Easing.cubic),
  });

  const targetX = worldOrbX * followWeight * 0.72;
  const targetZ = worldOrbZ * followWeight * 0.72;
  const targetY = interpolate(
    descentT,
    [0, 1],
    [1.85, worldOrbY + 0.12],
    CLAMP
  );

  const baseAngle = 0.28;
  const orbitDelta = interpolate(frame, [90, 210], [0, 0.65], {
    ...CLAMP,
    easing: Easing.inOut(Easing.sin),
  });
  const angle = baseAngle + orbitDelta;

  const radius = interpolate(descentT, [0, 1], [10.4, 6.2], CLAMP);
  const camX = targetX + Math.sin(angle) * radius;
  const camZ = targetZ + Math.cos(angle) * radius;
  const camY = interpolate(descentT, [0, 1], [3.1, 3.8], CLAMP);

  useLayoutEffect(() => {
    camera.position.set(camX, camY, camZ);
    camera.lookAt(targetX, targetY, targetZ);
    camera.updateProjectionMatrix();
  }, [camera, camX, camY, camZ, targetX, targetY, targetZ]);

  return null;
};

const Scene3D: React.FC<{ frame: number }> = ({ frame }) => {
  const introFade = interpolate(frame, [0, 36], [0, 1], {
    ...CLAMP,
    easing: Easing.out(Easing.cubic),
  });
  const floorFade = interpolate(frame, [0, 30], [0, 1], {
    ...CLAMP,
    easing: Easing.out(Easing.cubic),
  });

  // Gentle tree rotation during intro (0s-3s), then holds steady as camera orbits
  const treeRotY = interpolate(frame, [0, 90], [-0.28, 0.14], {
    ...CLAMP,
    easing: Easing.inOut(Easing.sin),
  });

  const orbPos = computeSampleOrbLocalPos(frame);

  // Single pulse when the sample reaches the target leaf (7s-9s)
  const pulseWave =
    frame >= 210 && frame <= 252
      ? Math.sin(interpolate(frame, [210, 252], [0, Math.PI], CLAMP))
      : 0;
  const orbScale = 1 + 0.35 * pulseWave;
  const auraScale = 1.7 + 0.9 * pulseWave;

  // Short fading trail behind the traveling orb
  const settleTrailFade = interpolate(frame, [204, 224], [1, 0], CLAMP);
  const trailPoints = useMemo(() => {
    if (frame < 92 || settleTrailFade <= 0.01) return [];
    const pts: Array<{
      index: number;
      pos: { x: number; y: number; z: number };
      radius: number;
      opacity: number;
    }> = [];
    for (let i = 0; i < 6; i++) {
      const sampleFrame = frame - (i + 1) * 3;
      if (sampleFrame < 92) continue;
      const age = 1 - (i + 1) / 7;
      pts.push({
        index: i,
        pos: computeSampleOrbLocalPos(sampleFrame),
        radius: 0.11 * (0.8 - i * 0.09),
        opacity: age * 0.65 * settleTrailFade * introFade,
      });
    }
    return pts;
  }, [frame, introFade, settleTrailFade]);

  const ringBoost = 1 + 0.45 * pulseWave;

  return (
    <>
      <CameraRig frame={frame} treeRotY={treeRotY} orbLocalPos={orbPos} />

      <ambientLight intensity={0.62 * floorFade} color="#93C5FD" />
      <directionalLight
        position={[4, 8, 5]}
        intensity={1.2 * floorFade}
        color="#E2E8F0"
      />

      {/* Faint grid floor */}
      <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[14, 14, 20, 20]} />
        <meshStandardMaterial
          color="#172554"
          emissive="#1E3A8A"
          emissiveIntensity={0.2}
          wireframe
          transparent
          opacity={0.16 * floorFade}
        />
      </mesh>

      {/* Soft electric-blue glow ring on the floor */}
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.9, 1.04, 64]} />
        <meshStandardMaterial
          color={ELECTRIC_BLUE}
          emissive={ELECTRIC_BLUE}
          emissiveIntensity={1.05 * ringBoost}
          transparent
          opacity={0.55 * floorFade}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh position={[0, -0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.04, 2.05, 64]} />
        <meshStandardMaterial
          color={ELECTRIC_BLUE}
          emissive={ELECTRIC_BLUE}
          emissiveIntensity={0.6 * ringBoost}
          transparent
          opacity={0.13 * floorFade}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* 3D Decision Tree Group */}
      <group rotation={[0, treeRotY, 0]}>
        {TREE_EDGES.map((edge) => (
          <BranchCylinder
            key={edge.id}
            edge={edge}
            frame={frame}
            introFade={introFade}
          />
        ))}

        {TREE_NODES.map((node) => {
          const isActivated = node.onActivePath && frame >= node.activateFrame;
          const nodePulse = node.isTargetLeaf ? 1 + 0.25 * pulseWave : 1;
          const baseColor = isActivated
            ? node.isTargetLeaf
              ? BALL_YELLOW
              : ELECTRIC_BLUE
            : '#0F2D6B';
          const emissiveColor = isActivated
            ? node.isTargetLeaf
              ? BALL_YELLOW
              : ELECTRIC_BLUE
            : '#1D4ED8';
          const emissiveInt = isActivated
            ? node.isTargetLeaf
              ? 1.0 + 1.1 * pulseWave
              : 0.9
            : 0.48;

          return (
            <mesh
              key={node.id}
              position={node.pos}
              scale={[nodePulse, nodePulse, nodePulse]}
            >
              <sphereGeometry args={[node.radius, 24, 24]} />
              <meshStandardMaterial
                color={baseColor}
                emissive={emissiveColor}
                emissiveIntensity={emissiveInt}
                roughness={0.28}
                metalness={0.22}
                transparent
                opacity={introFade}
              />
            </mesh>
          );
        })}

        {/* Fading trail behind sample orb */}
        {trailPoints.map((pt) => (
          <mesh key={pt.index} position={[pt.pos.x, pt.pos.y, pt.pos.z]}>
            <sphereGeometry args={[pt.radius, 14, 14]} />
            <meshStandardMaterial
              color={BALL_YELLOW}
              emissive={BALL_YELLOW}
              emissiveIntensity={0.95}
              transparent
              opacity={pt.opacity}
              roughness={0.25}
            />
          </mesh>
        ))}

        {/* Glowing yellow data-sample orb */}
        <mesh
          position={[orbPos.x, orbPos.y, orbPos.z]}
          scale={[orbScale, orbScale, orbScale]}
        >
          <sphereGeometry args={[0.14, 24, 24]} />
          <meshStandardMaterial
            color="#FEF08A"
            emissive={BALL_YELLOW}
            emissiveIntensity={1.05 + 1.2 * pulseWave}
            roughness={0.18}
            metalness={0.1}
            transparent
            opacity={introFade}
          />
        </mesh>

        {/* Soft yellow aura */}
        <mesh
          position={[orbPos.x, orbPos.y, orbPos.z]}
          scale={[auraScale, auraScale, auraScale]}
        >
          <sphereGeometry args={[0.14, 16, 16]} />
          <meshStandardMaterial
            color={BALL_YELLOW}
            emissive={BALL_YELLOW}
            emissiveIntensity={1.1}
            transparent
            opacity={(0.24 + 0.2 * pulseWave) * introFade}
            depthWrite={false}
          />
        </mesh>
      </group>
    </>
  );
};

export const MlDecisionTree3DSilentVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  const cardSpring = spring({
    frame: Math.max(0, frame - 210),
    fps,
    config: { damping: 16, stiffness: 150 },
  });
  const showCard = frame >= 210;
  const cardOpacity =
    interpolate(frame, [210, 224], [0, 1], CLAMP) *
    interpolate(frame, [270, 296], [1, 0], CLAMP);
  const cardTranslateY = interpolate(cardSpring, [0, 1], [-18, 0], CLAMP);

  const outroFadeOpacity = interpolate(frame, [270, 298], [0, 1], {
    ...CLAMP,
    easing: Easing.inOut(Easing.quad),
  });

  const initCamX = Math.sin(0.28) * 10.4;
  const initCamZ = Math.cos(0.28) * 10.4;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: BG_COLOR,
        overflow: 'hidden',
      }}
    >
      <ThreeCanvas
        width={width}
        height={height}
        camera={{ position: [initCamX, 3.1, initCamZ], fov: 45 }}
        gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }}
      >
        <Scene3D frame={frame} />
      </ThreeCanvas>

      {/* Single floating card at top (7s-9s) */}
      {showCard && (
        <div
          style={{
            position: 'absolute',
            top: 220,
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center',
            pointerEvents: 'none',
            opacity: cardOpacity,
            transform: `translateY(${cardTranslateY}px)`,
          }}
        >
          <div
            style={{
              padding: '18px 38px',
              borderRadius: 18,
              backgroundColor: 'rgba(9, 16, 30, 0.84)',
              border: '1.5px solid rgba(61, 169, 255, 0.45)',
              boxShadow: '0 12px 40px rgba(61, 169, 255, 0.18)',
              fontFamily:
                'ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
              fontSize: 44,
              fontWeight: 700,
              letterSpacing: '-0.02em',
              color: '#FFFFFF',
            }}
          >
            <span style={{ color: ELECTRIC_BLUE }}>leaf</span> prediction
          </div>
        </div>
      )}

      {/* Smooth 9s-10s fade-out curtain to #050911 */}
      {outroFadeOpacity > 0 && (
        <AbsoluteFill
          style={{
            backgroundColor: BG_COLOR,
            opacity: outroFadeOpacity,
            pointerEvents: 'none',
          }}
        />
      )}
    </AbsoluteFill>
  );
};
