import React, { Component, Suspense, useEffect, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import type { ConstructionEvaluation } from '@/types/fde';
import { ArchitecturalCampus, CAMERA_PRESETS, type InspectTarget } from './ArchitecturalWings';

export interface HeadquartersSceneProps {
  evaluation: ConstructionEvaluation;
  selectedTarget: InspectTarget | null;
  onSelectTarget: (target: InspectTarget) => void;
  cameraPreset: InspectTarget | 'aerial' | 'ground';
  interiorCutaway: boolean;
  activeFloor: 'all' | 0 | 1 | 2 | 3;
  blueprintStageOverride: number | null;
  lightingPreset: 'daylight' | 'dawn' | 'twilight';
  graphicsQuality: 'high' | 'balanced' | 'performance';
}

function CameraController({ preset }: { preset: InspectTarget | 'aerial' | 'ground' }) {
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
      maxDistance={52}
      maxPolarAngle={Math.PI / 2 - 0.05}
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
  lightingPreset,
  graphicsQuality,
}) => {
  const isTwilight = lightingPreset === 'twilight';
  const isDawn = lightingPreset === 'dawn';

  const bgHex = isTwilight ? '#070a10' : isDawn ? '#121622' : '#0d131d';
  const sunColor = isTwilight ? '#7dd3fc' : isDawn ? '#fed7aa' : '#f8fafc';
  const sunIntensity = isTwilight ? 0.9 : isDawn ? 1.55 : 1.85;
  const ambientIntensity = isTwilight ? 0.42 : isDawn ? 0.55 : 0.65;
  const dpr: [number, number] =
    graphicsQuality === 'high' ? [1, 2] : graphicsQuality === 'balanced' ? [1, 1.5] : [0.85, 1];

  return (
    <SceneErrorBoundary>
      <div className="relative h-full w-full overflow-hidden bg-[#0b0d11]">
        <Canvas
          shadows={graphicsQuality !== 'performance'}
          dpr={dpr}
          camera={{ position: CAMERA_PRESETS.aerial.pos, fov: 42, near: 0.2, far: 180 }}
          gl={{ antialias: graphicsQuality !== 'performance', powerPreference: 'high-performance' }}
        >
          <color attach="background" args={[bgHex]} />
          <fog attach="fog" args={[bgHex, 36, 92]} />

          <ambientLight intensity={ambientIntensity} color={isTwilight ? '#94a3b8' : '#e2e8f0'} />
          <hemisphereLight
            args={[isTwilight ? '#38bdf8' : '#cbd5e1', '#1e293b', isTwilight ? 0.45 : 0.65]}
          />
          <directionalLight
            position={isDawn ? [24, 18, 12] : [22, 32, 18]}
            intensity={sunIntensity}
            color={sunColor}
            castShadow={graphicsQuality !== 'performance'}
            shadow-mapSize-width={graphicsQuality === 'high' ? 2048 : 1024}
            shadow-mapSize-height={graphicsQuality === 'high' ? 2048 : 1024}
            shadow-camera-left={-26}
            shadow-camera-right={26}
            shadow-camera-top={26}
            shadow-camera-bottom={-26}
            shadow-bias={-0.0004}
          />
          {/* Subtle cool rim light for architectural depth */}
          <directionalLight position={[-18, 14, -20]} intensity={0.45} color="#818cf8" />

          {/* Architectural interior illumination when operational or twilight */}
          {(isTwilight || (blueprintStageOverride ?? evaluation.currentStage) >= 4) && (
            <pointLight position={[0, 6, 0]} intensity={1.8} distance={28} color="#60a5fa" />
          )}

          <Suspense fallback={null}>
            <ArchitecturalCampus
              evaluation={evaluation}
              selectedTarget={selectedTarget}
              onSelectTarget={onSelectTarget}
              interiorCutaway={interiorCutaway}
              activeFloor={activeFloor}
              blueprintStageOverride={blueprintStageOverride}
              isTwilight={isTwilight}
            />
          </Suspense>

          <CameraController preset={cameraPreset} />
        </Canvas>
      </div>
    </SceneErrorBoundary>
  );
};
