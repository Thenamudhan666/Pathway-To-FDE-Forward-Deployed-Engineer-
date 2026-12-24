import React, { Component, Suspense, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import type { ConstructionEvaluation } from '@/types/fde';
import type { ActiveConstructionWork } from '@/store/useCareerStore';
import { ArchitecturalCampus, CAMERA_PRESETS, type InspectTarget } from './ArchitecturalWings';

export type CameraPresetKey = InspectTarget | 'aerial' | 'ground' | 'finalShowcase';
export type LightingPreset = 'daylight' | 'dawn' | 'twilight';

export interface HeadquartersSceneProps {
  evaluation: ConstructionEvaluation;
  selectedTarget: InspectTarget | null;
  onSelectTarget: (target: InspectTarget) => void;
  cameraPreset: CameraPresetKey;
  interiorCutaway: boolean;
  activeFloor: 'all' | 0 | 1 | 2 | 3;
  blueprintStageOverride: number | null;
  showFinalGhost?: boolean;
  activeWork?: ActiveConstructionWork | null;
  lightingPreset: LightingPreset;
  graphicsQuality: 'high' | 'balanced' | 'performance';
}

// Physically inspired atmospheric gradient sky dome with solar scattering disc (100% procedural, zero network HDR loads)
function AtmosphericSkyDome({
  preset,
  sunPosition,
}: {
  preset: LightingPreset;
  sunPosition: [number, number, number];
}) {
  const mat = useMemo(() => {
    const palette =
      preset === 'daylight'
        ? {
            zenith: new THREE.Color('#2862a4'),
            mid: new THREE.Color('#6ca4d6'),
            horizon: new THREE.Color('#d7e6f3'),
            ground: new THREE.Color('#7f8992'),
            sunGlow: new THREE.Color('#fff5dc'),
            sunStrength: 0.52,
          }
        : preset === 'dawn'
          ? {
              zenith: new THREE.Color('#1d2e54'),
              mid: new THREE.Color('#8e5f70'),
              horizon: new THREE.Color('#f0b27a'),
              ground: new THREE.Color('#4a3c3c'),
              sunGlow: new THREE.Color('#ffd08e'),
              sunStrength: 0.72,
            }
          : {
              zenith: new THREE.Color('#070e1d'),
              mid: new THREE.Color('#122544'),
              horizon: new THREE.Color('#264269'),
              ground: new THREE.Color('#0e1420'),
              sunGlow: new THREE.Color('#8ec5ff'),
              sunStrength: 0.16,
            };

    const sunDir = new THREE.Vector3(...sunPosition).normalize();

    return new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uZenith: { value: palette.zenith },
        uMid: { value: palette.mid },
        uHorizon: { value: palette.horizon },
        uGround: { value: palette.ground },
        uSunGlow: { value: palette.sunGlow },
        uSunDir: { value: sunDir },
        uSunStrength: { value: palette.sunStrength },
      },
      vertexShader: /* glsl */ `
        varying vec3 vWorldDir;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldDir = normalize(position);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uZenith;
        uniform vec3 uMid;
        uniform vec3 uHorizon;
        uniform vec3 uGround;
        uniform vec3 uSunGlow;
        uniform vec3 uSunDir;
        uniform float uSunStrength;
        varying vec3 vWorldDir;

        void main() {
          vec3 d = normalize(vWorldDir);
          float h = d.y;

          vec3 col;
          if (h >= 0.0) {
            float t1 = smoothstep(0.0, 0.24, h);
            float t2 = smoothstep(0.18, 0.85, h);
            col = mix(uHorizon, uMid, t1);
            col = mix(col, uZenith, t2);
          } else {
            float tg = smoothstep(0.0, -0.22, h);
            col = mix(uHorizon, uGround, tg);
          }

          float sunDot = max(dot(d, normalize(uSunDir)), 0.0);
          float halo = pow(sunDot, 10.0) * 0.42 * uSunStrength;
          float disc = pow(sunDot, 180.0) * 1.15 * uSunStrength;
          col += uSunGlow * (halo + disc);

          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
  }, [preset, sunPosition]);

  useEffect(() => {
    return () => {
      mat.dispose();
    };
  }, [mat]);

  return (
    <mesh material={mat} frustumCulled={false}>
      <sphereGeometry args={[135, 32, 20]} />
    </mesh>
  );
}

// Updates renderer tone mapping exposure cleanly when lighting preset changes
function ToneMappingSync({ preset }: { preset: LightingPreset }) {
  const { gl } = useThree();
  useEffect(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = preset === 'daylight' ? 1.04 : preset === 'dawn' ? 1.06 : 1.15;
  }, [gl, preset]);
  return null;
}

function CameraController({ preset }: { preset: CameraPresetKey }) {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera } = useThree();
  const desiredPos = useRef(new THREE.Vector3(...CAMERA_PRESETS.aerial.pos));
  const desiredTarget = useRef(new THREE.Vector3(...CAMERA_PRESETS.aerial.target));
  const animating = useRef(false);

  useEffect(() => {
    const cfg = CAMERA_PRESETS[preset] || CAMERA_PRESETS.aerial;
    desiredPos.current.set(...cfg.pos);
    desiredTarget.current.set(...cfg.target);
    animating.current = true;
  }, [preset]);

  useFrame((_, delta) => {
    if (!animating.current || !controlsRef.current) return;
    const step = 1 - Math.exp(-delta * 4.5);
    camera.position.lerp(desiredPos.current, step);
    controlsRef.current.target.lerp(desiredTarget.current, step);
    controlsRef.current.update();
    if (
      camera.position.distanceTo(desiredPos.current) < 0.08 &&
      controlsRef.current.target.distanceTo(desiredTarget.current) < 0.08
    ) {
      animating.current = false;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.07}
      minDistance={7}
      maxDistance={56}
      maxPolarAngle={Math.PI / 2 - 0.04}
      onStart={() => {
        animating.current = false;
      }}
    />
  );
}

class SceneErrorBoundary extends Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full w-full flex-col items-center justify-center bg-[#0d1118] p-6 text-center">
          <p className="font-display text-lg font-semibold text-white">3D Architectural Viewport Unavailable</p>
          <p className="mt-2 max-w-md text-xs text-slate-400">
            WebGL context could not be initialized on this device. All curriculum, dashboard, project, and readiness features remain fully functional.
          </p>
        </div>
      );
    }
    return this.props.children;
  }
}

export const HeadquartersScene: React.FC<HeadquartersSceneProps> = ({
  evaluation,
  selectedTarget,
  onSelectTarget,
  cameraPreset,
  interiorCutaway,
  activeFloor,
  blueprintStageOverride,
  showFinalGhost = false,
  activeWork = null,
  lightingPreset,
  graphicsQuality,
}) => {
  const isTwilight = lightingPreset === 'twilight';
  const isDawn = lightingPreset === 'dawn';

  const fogHex = isTwilight ? '#182b47' : isDawn ? '#cfa082' : '#c6daeb';
  const sunPos: [number, number, number] = isDawn
    ? [34, 15, 22]
    : isTwilight
      ? [-24, 24, -18]
      : [26, 36, 22];
  const sunColor = isTwilight ? '#93c5fd' : isDawn ? '#ffc88c' : '#fff7e8';
  const sunIntensity = isTwilight ? 0.92 : isDawn ? 2.45 : 2.75;
  const hemiSky = isTwilight ? '#4a77b5' : isDawn ? '#f8c89c' : '#b7dcff';
  const hemiGround = isTwilight ? '#141a24' : isDawn ? '#4e4139' : '#6f736d';
  const hemiIntensity = isTwilight ? 0.55 : isDawn ? 0.78 : 0.92;
  const ambientIntensity = isTwilight ? 0.28 : isDawn ? 0.34 : 0.38;

  const dpr: [number, number] =
    graphicsQuality === 'high' ? [1, 2] : graphicsQuality === 'balanced' ? [1, 1.5] : [0.85, 1];
  const activeStage = blueprintStageOverride ?? evaluation.currentStage;

  return (
    <SceneErrorBoundary>
      <div className="relative h-full w-full overflow-hidden bg-[#0b0d11]">
        <Canvas
          shadows={graphicsQuality !== 'performance' ? 'percentage' : false}
          dpr={dpr}
          camera={{ position: CAMERA_PRESETS.aerial.pos, fov: 40, near: 0.25, far: 220 }}
          gl={{
            antialias: graphicsQuality !== 'performance',
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.05,
          }}
        >
          <ToneMappingSync preset={lightingPreset} />
          <color attach="background" args={[fogHex]} />
          <fog attach="fog" args={[fogHex, 46, 138]} />

          <AtmosphericSkyDome preset={lightingPreset} sunPosition={sunPos} />

          {/* Procedural IBL reflection cubemap (baked once per lighting preset for crisp 60fps glass & steel reflections) */}
          <Environment key={lightingPreset} resolution={256} frames={1}>
            {/* Sky Zenith Dome */}
            <Lightformer
              form="ring"
              intensity={isTwilight ? 0.9 : isDawn ? 1.8 : 2.3}
              color={isTwilight ? '#38629e' : isDawn ? '#f4b183' : '#cde6ff'}
              position={[0, 14, 0]}
              rotation={[Math.PI / 2, 0, 0]}
              scale={28}
            />
            {/* Primary Sun Key Reflection Strip */}
            <Lightformer
              form="rect"
              intensity={isTwilight ? 1.4 : isDawn ? 4.2 : 4.6}
              color={isTwilight ? '#9cc4ff' : isDawn ? '#ffcf96' : '#fff9eb'}
              position={[sunPos[0] * 0.5, Math.max(8, sunPos[1] * 0.45), sunPos[2] * 0.5]}
              scale={[14, 7, 1]}
              target={[0, 0, 0]}
            />
            {/* Horizon Atmospheric Bounce Band */}
            <Lightformer
              form="rect"
              intensity={isTwilight ? 0.65 : isDawn ? 1.9 : 1.75}
              color={isTwilight ? '#27436e' : isDawn ? '#eab38a' : '#dceaf7'}
              position={[-16, 4, 16]}
              scale={[28, 6, 1]}
              target={[0, 2, 0]}
            />
            <Lightformer
              form="rect"
              intensity={isTwilight ? 0.55 : isDawn ? 1.4 : 1.5}
              color={isTwilight ? '#1d3254' : isDawn ? '#8d6c88' : '#b7d4ee'}
              position={[16, 5, -16]}
              scale={[26, 6, 1]}
              target={[0, 2, 0]}
            />
            {/* Subtle Architectural Stone Ground Bounce */}
            <Lightformer
              form="rect"
              intensity={isTwilight ? 0.25 : 0.65}
              color={isTwilight ? '#18202c' : '#8e8a80'}
              position={[0, -8, 0]}
              rotation={[-Math.PI / 2, 0, 0]}
              scale={34}
            />
          </Environment>

          <ambientLight intensity={ambientIntensity} color={isTwilight ? '#8fa8cc' : '#f1f5f9'} />
          <hemisphereLight args={[hemiSky, hemiGround, hemiIntensity]} />

          {/* Primary Sunlight with Crisp Architectural Soft Shadows */}
          <directionalLight
            position={sunPos}
            intensity={sunIntensity}
            color={sunColor}
            castShadow={graphicsQuality !== 'performance'}
            shadow-mapSize-width={graphicsQuality === 'high' ? 2048 : 1024}
            shadow-mapSize-height={graphicsQuality === 'high' ? 2048 : 1024}
            shadow-camera-near={5}
            shadow-camera-far={95}
            shadow-camera-left={-30}
            shadow-camera-right={30}
            shadow-camera-top={30}
            shadow-camera-bottom={-30}
            shadow-bias={-0.0003}
            shadow-normalBias={0.035}
          />

          {/* Secondary Sky Bounce Fill Light */}
          <directionalLight
            position={[-22, 16, -20]}
            intensity={isTwilight ? 0.5 : 0.65}
            color={isTwilight ? '#60a5fa' : isDawn ? '#9cb6e0' : '#a9c8e8'}
          />

          {/* Warm Architectural Atrium & Plaza Accent Lighting (shines through glass at Twilight/Dawn or Stage 4+) */}
          {(isTwilight || isDawn || activeStage >= 4) && (
            <>
              <pointLight
                position={[0, 5.5, 0]}
                intensity={isTwilight ? 3.2 : isDawn ? 1.8 : 1.1}
                distance={28}
                decay={1.8}
                color="#ffdfa8"
              />
              <pointLight
                position={[0, 2.2, 13.5]}
                intensity={isTwilight ? 2.4 : 0.7}
                distance={18}
                decay={1.8}
                color="#ffd28c"
              />
            </>
          )}

          <Suspense fallback={null}>
            <ArchitecturalCampus
              evaluation={evaluation}
              selectedTarget={selectedTarget}
              onSelectTarget={onSelectTarget}
              interiorCutaway={interiorCutaway}
              activeFloor={activeFloor}
              blueprintStageOverride={blueprintStageOverride}
              showFinalGhost={showFinalGhost}
              activeWork={activeWork}
              isTwilight={isTwilight}
              lightingPreset={lightingPreset}
            />
          </Suspense>

          <CameraController preset={cameraPreset} />
        </Canvas>
      </div>
    </SceneErrorBoundary>
  );
};
