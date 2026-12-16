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

const BOWL_MAX_R = 2.15;
const BOWL_K = 0.38;
const SPHERE_RADIUS = 0.19;
const R_START = 1.96;
const THETA_START = 0.65;
const TRAIL_COUNT = 10;

const CLAMP = {
  extrapolateLeft: 'clamp' as const,
  extrapolateRight: 'clamp' as const,
};

function computeSphereLocalPos(frame: number): {
  x: number;
  y: number;
  z: number;
} {
  const rollT = interpolate(frame, [90, 210], [0, 1], {
    ...CLAMP,
    easing: Easing.inOut(Easing.cubic),
  });
  const r = R_START * Math.pow(1 - rollT, 1.35);
  const theta = THETA_START + rollT * 2.4;
  const x = r * Math.cos(theta);
  const z = r * Math.sin(theta);
  const y = BOWL_K * r * r + SPHERE_RADIUS;
  return { x, y, z };
}

function buildParaboloidGeometry(): THREE.BufferGeometry {
  const radialSegs = 28;
  const angularSegs = 56;
  const vertexCount = (radialSegs + 1) * (angularSegs + 1);
  const positions = new Float32Array(vertexCount * 3);
  const colors = new Float32Array(vertexCount * 3);
  const indices: number[] = [];

  const cMin = new THREE.Color('#1D4ED8');
  const cMid = new THREE.Color('#0F2D6B');
  const cRim = new THREE.Color('#0B1E4A');
  const tmp = new THREE.Color();

  let ptr = 0;
  for (let ir = 0; ir <= radialSegs; ir++) {
    const u = ir / radialSegs;
    const r = u * BOWL_MAX_R;
    const y = BOWL_K * r * r;

    if (u < 0.35) {
      tmp.lerpColors(cMin, cMid, u / 0.35);
    } else {
      tmp.lerpColors(cMid, cRim, (u - 0.35) / 0.65);
    }

    for (let ia = 0; ia <= angularSegs; ia++) {
      const a = (ia / angularSegs) * Math.PI * 2;
      const x = r * Math.cos(a);
      const z = r * Math.sin(a);

      positions[ptr * 3] = x;
      positions[ptr * 3 + 1] = y;
      positions[ptr * 3 + 2] = z;

      colors[ptr * 3] = tmp.r;
      colors[ptr * 3 + 1] = tmp.g;
      colors[ptr * 3 + 2] = tmp.b;
      ptr++;
    }
  }

  const stride = angularSegs + 1;
  for (let ir = 0; ir < radialSegs; ir++) {
    for (let ia = 0; ia < angularSegs; ia++) {
      const a = ir * stride + ia;
      const b = a + stride;
      const c = a + 1;
      const d = b + 1;
      indices.push(a, b, c);
      indices.push(c, b, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

const OrbitCameraRig: React.FC<{
  frame: number;
  bowlRotY: number;
  sphereLocalPos: { x: number; y: number; z: number };
}> = ({ frame, bowlRotY, sphereLocalPos }) => {
  const { camera } = useThree();

  // Transform ball's local bowl coordinates into world space
  const cosR = Math.cos(bowlRotY);
  const sinR = Math.sin(bowlRotY);
  const worldBallX = sphereLocalPos.x * cosR + sphereLocalPos.z * sinR;
  const worldBallZ = -sphereLocalPos.x * sinR + sphereLocalPos.z * cosR;
  const worldBallY = 0.08 + sphereLocalPos.y;

  // 0s-3s: wide establishing 3/4 view; 3s-7s: rise overhead & follow ball to minimum
  const followWeight = interpolate(frame, [85, 130], [0, 1], {
    ...CLAMP,
    easing: Easing.inOut(Easing.cubic),
  });
  const topDownT = interpolate(frame, [90, 210], [0, 1], {
    ...CLAMP,
    easing: Easing.inOut(Easing.cubic),
  });

  const targetX = worldBallX * followWeight;
  const targetZ = worldBallZ * followWeight;
  const targetY = interpolate(topDownT, [0, 1], [0.72, worldBallY], CLAMP);

  const baseAngle = 0.35;
  const orbitDelta = interpolate(frame, [90, 210], [0, Math.PI * 0.45], {
    ...CLAMP,
    easing: Easing.inOut(Easing.sin),
  });
  const angle = baseAngle + orbitDelta;

  // Shrink horizontal offset so camera moves above the ball into a steep top-down view
  const offsetRadius = interpolate(topDownT, [0, 1], [10.6, 1.45], CLAMP);
  const camX = targetX + Math.sin(angle) * offsetRadius;
  const camZ = targetZ + Math.cos(angle) * offsetRadius;
  const camY = interpolate(topDownT, [0, 1], [5.0, 9.2], CLAMP);

  useLayoutEffect(() => {
    camera.position.set(camX, camY, camZ);
    camera.lookAt(targetX, targetY, targetZ);
    camera.updateProjectionMatrix();
  }, [camera, camX, camY, camZ, targetX, targetY, targetZ]);

  return null;
};

const Scene3D: React.FC<{ frame: number }> = ({ frame }) => {
  const bowlGeometry = useMemo(() => buildParaboloidGeometry(), []);

  const introFade = interpolate(frame, [0, 36], [0, 1], {
    ...CLAMP,
    easing: Easing.out(Easing.cubic),
  });
  const floorFade = interpolate(frame, [0, 30], [0, 1], {
    ...CLAMP,
    easing: Easing.out(Easing.cubic),
  });

  const bowlRotY = interpolate(frame, [0, 90], [0, 0.55], {
    ...CLAMP,
    easing: Easing.inOut(Easing.sin),
  });

  const spherePos = computeSphereLocalPos(frame);

  // Single smooth pulse when the sphere settles at the minimum (7s-9s)
  const pulseWave =
    frame >= 212 && frame <= 252
      ? Math.sin(interpolate(frame, [212, 252], [0, Math.PI], CLAMP))
      : 0;
  const sphereScale = 1 + 0.34 * pulseWave;
  const auraScale = 1.65 + 0.85 * pulseWave;
  const sphereEmissiveIntensity = 0.9 + 1.3 * pulseWave;

  // Fading trail samples along the descent path (3s-7s)
  const settleTrailFade = interpolate(frame, [202, 226], [1, 0], CLAMP);
  const trailPoints = useMemo(() => {
    if (frame < 90 || settleTrailFade <= 0.01) {
      return [];
    }
    const items: Array<{
      index: number;
      pos: { x: number; y: number; z: number };
      radius: number;
      opacity: number;
    }> = [];
    for (let i = 0; i < TRAIL_COUNT; i++) {
      const sampleFrame = frame - (i + 1) * 3;
      if (sampleFrame < 90) continue;
      const ageFactor = 1 - (i + 1) / (TRAIL_COUNT + 1);
      items.push({
        index: i,
        pos: computeSphereLocalPos(sampleFrame),
        radius: SPHERE_RADIUS * (0.72 - i * 0.052),
        opacity: ageFactor * 0.65 * settleTrailFade * introFade,
      });
    }
    return items;
  }, [frame, introFade, settleTrailFade]);

  const ringBoost = 1 + 0.45 * pulseWave;

  return (
    <>
      <OrbitCameraRig
        frame={frame}
        bowlRotY={bowlRotY}
        sphereLocalPos={spherePos}
      />

      <ambientLight intensity={0.58 * floorFade} color="#93C5FD" />
      <directionalLight
        position={[4, 7, 5]}
        intensity={1.15 * floorFade}
        color="#E2E8F0"
      />

      {/* Faint grid floor */}
      <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[14, 14, 20, 20]} />
        <meshStandardMaterial
          color="#172554"
          emissive="#1E3A8A"
          emissiveIntensity={0.18}
          wireframe
          transparent
          opacity={0.14 * floorFade}
        />
      </mesh>

      {/* Soft electric-blue glow ring on the floor */}
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.45, 0.58, 64]} />
        <meshStandardMaterial
          color={ELECTRIC_BLUE}
          emissive={ELECTRIC_BLUE}
          emissiveIntensity={1.15 * ringBoost}
          transparent
          opacity={0.62 * floorFade}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh position={[0, -0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.58, 1.45, 64]} />
        <meshStandardMaterial
          color={ELECTRIC_BLUE}
          emissive={ELECTRIC_BLUE}
          emissiveIntensity={0.65 * ringBoost}
          transparent
          opacity={0.14 * floorFade}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Rotating paraboloid loss bowl + ball + fading trail */}
      <group position={[0, 0.08, 0]} rotation={[0, bowlRotY, 0]}>
        <mesh geometry={bowlGeometry}>
          <meshStandardMaterial
            vertexColors
            emissive="#0A1F52"
            emissiveIntensity={0.35}
            roughness={0.52}
            metalness={0.22}
            transparent
            opacity={0.92 * introFade}
            side={THREE.DoubleSide}
          />
        </mesh>

        <mesh geometry={bowlGeometry} position={[0, 0.006, 0]}>
          <meshStandardMaterial
            color="#2563EB"
            emissive="#1D4ED8"
            emissiveIntensity={0.28}
            wireframe
            transparent
            opacity={0.22 * introFade}
          />
        </mesh>

        {/* Fading trail spheres */}
        {trailPoints.map((pt) => (
          <mesh key={pt.index} position={[pt.pos.x, pt.pos.y, pt.pos.z]}>
            <sphereGeometry args={[pt.radius, 16, 16]} />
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

        {/* Glowing yellow loss sphere */}
        <mesh
          position={[spherePos.x, spherePos.y, spherePos.z]}
          scale={[sphereScale, sphereScale, sphereScale]}
        >
          <sphereGeometry args={[SPHERE_RADIUS, 28, 28]} />
          <meshStandardMaterial
            color="#FEF08A"
            emissive={BALL_YELLOW}
            emissiveIntensity={sphereEmissiveIntensity}
            roughness={0.18}
            metalness={0.1}
            transparent
            opacity={introFade}
          />
        </mesh>

        {/* Soft yellow glow aura around the sphere */}
        <mesh
          position={[spherePos.x, spherePos.y, spherePos.z]}
          scale={[auraScale, auraScale, auraScale]}
        >
          <sphereGeometry args={[SPHERE_RADIUS, 20, 20]} />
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

export const MlGradientDescent3DSilentVideo: React.FC = () => {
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

  const initCamX = Math.sin(0.35) * 10.6;
  const initCamZ = Math.cos(0.35) * 10.6;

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
        camera={{ position: [initCamX, 5.0, initCamZ], fov: 45 }}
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
            <span style={{ color: ELECTRIC_BLUE }}>minimum</span> loss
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
