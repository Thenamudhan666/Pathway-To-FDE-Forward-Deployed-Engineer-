import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Billboard, Text } from '@react-three/drei';
import * as THREE from 'three';
import type { ConstructionEvaluation, WingId } from '@/types/fde';
import type { ActiveConstructionWork } from '@/store/useCareerStore';
import { WINGS_BY_ID } from '@/data/wings';
import { createArchitecturalTextures } from './proceduralTextures';
import type { LightingPreset } from './HeadquartersScene';

export type InspectTarget = WingId | 'core';

interface CampusProps {
  evaluation: ConstructionEvaluation;
  selectedTarget: InspectTarget | null;
  onSelectTarget: (target: InspectTarget) => void;
  interiorCutaway: boolean;
  activeFloor: 'all' | 0 | 1 | 2 | 3;
  blueprintStageOverride: number | null; // null = strictly real progress
  showFinalGhost?: boolean;
  activeWork?: ActiveConstructionWork | null;
  isTwilight: boolean;
  lightingPreset?: LightingPreset;
}

const WING_LAYOUT: Record<
  WingId,
  { pos: [number, number, number]; rotY: number; size: [number, number, number]; floors: number }
> = {
  sde: { pos: [-9.4, 0, -5.4], rotY: 0.34, size: [6.5, 7.5, 4.7], floors: 3 },
  ai: { pos: [9.4, 0, -5.4], rotY: -0.34, size: [6.8, 7.8, 4.8], floors: 3 },
  customer: { pos: [-8.9, 0, 6.2], rotY: -0.38, size: [6.2, 5.4, 4.4], floors: 2 },
  mlops: { pos: [10.6, 0, 2.0], rotY: -1.14, size: [5.6, 5.6, 4.3], floors: 2 },
  architecture: { pos: [-10.6, 0, 1.1], rotY: 1.14, size: [5.8, 7.0, 4.1], floors: 3 },
  consulting: { pos: [8.6, 0, 7.1], rotY: 0.4, size: [5.9, 5.5, 4.3], floors: 2 },
};

const CRANE_BASE: [number, number, number] = [-14.8, 0, -10.8];

function useArchMaterials(lightingPreset: LightingPreset) {
  const textures = useMemo(() => createArchitecturalTextures(), []);

  useEffect(() => {
    return () => {
      textures.dispose();
    };
  }, [textures]);

  const mats = useMemo(() => {
    const isTwilight = lightingPreset === 'twilight';
    const isDawn = lightingPreset === 'dawn';

    return {
      earth: new THREE.MeshStandardMaterial({
        map: textures.grassMap,
        bumpMap: textures.grassBump,
        bumpScale: 0.04,
        color: isTwilight ? '#2e4430' : '#7a9274',
        roughness: 0.94,
        metalness: 0.02,
      }),
      asphalt: new THREE.MeshStandardMaterial({
        map: textures.asphaltMap,
        bumpMap: textures.asphaltBump,
        bumpScale: 0.045,
        color: isTwilight ? '#3a414d' : '#555b66',
        roughness: 0.88,
        metalness: 0.05,
      }),
      soil: new THREE.MeshStandardMaterial({
        map: textures.soilMap,
        bumpMap: textures.soilBump,
        bumpScale: 0.07,
        color: isTwilight ? '#625a52' : '#9c8f80',
        roughness: 0.96,
        metalness: 0.02,
      }),
      excavation: new THREE.MeshStandardMaterial({
        map: textures.soilMap,
        bumpMap: textures.soilBump,
        bumpScale: 0.08,
        color: '#3f3832',
        roughness: 0.98,
      }),
      plaza: new THREE.MeshStandardMaterial({
        map: textures.plazaMap,
        bumpMap: textures.plazaBump,
        bumpScale: 0.032,
        color: isTwilight ? '#767f8c' : isDawn ? '#ddd4c8' : '#d5d8dc',
        roughness: 0.64,
        metalness: 0.06,
      }),
      walkwayLight: new THREE.MeshStandardMaterial({
        map: textures.plazaMap,
        bumpMap: textures.plazaBump,
        bumpScale: 0.025,
        color: isTwilight ? '#8c96a4' : '#e6e4de',
        roughness: 0.56,
        metalness: 0.08,
      }),
      rawConcrete: new THREE.MeshStandardMaterial({
        map: textures.concreteMap,
        bumpMap: textures.concreteBump,
        bumpScale: 0.042,
        color: isTwilight ? '#7c8490' : '#a9afb8',
        roughness: 0.85,
        metalness: 0.05,
      }),
      smoothConcrete: new THREE.MeshStandardMaterial({
        map: textures.concreteMap,
        bumpMap: textures.concreteBump,
        bumpScale: 0.018,
        color: isTwilight ? '#b8c0cc' : isDawn ? '#f2ece4' : '#ebedf0',
        roughness: 0.44,
        metalness: 0.06,
      }),
      darkSteel: new THREE.MeshStandardMaterial({
        roughnessMap: textures.metalRoughness,
        color: '#2b323d',
        roughness: 0.34,
        metalness: 0.82,
        envMapIntensity: 1.35,
      }),
      brushedAluminum: new THREE.MeshStandardMaterial({
        roughnessMap: textures.metalRoughness,
        color: '#c2cbd6',
        roughness: 0.24,
        metalness: 0.88,
        envMapIntensity: 1.5,
      }),
      chrome: new THREE.MeshStandardMaterial({
        color: '#e6ebf0',
        roughness: 0.08,
        metalness: 0.96,
        envMapIntensity: 1.8,
      }),
      cedarWood: new THREE.MeshStandardMaterial({
        map: textures.woodMap,
        bumpMap: textures.woodBump,
        bumpScale: 0.035,
        color: isTwilight ? '#9a6b44' : '#c99364',
        roughness: 0.68,
        metalness: 0.04,
      }),
      rebarSteel: new THREE.MeshStandardMaterial({
        color: '#8f5939',
        roughness: 0.65,
        metalness: 0.72,
      }),
      scaffoldSteel: new THREE.MeshStandardMaterial({
        color: '#cfd6e0',
        roughness: 0.42,
        metalness: 0.78,
        envMapIntensity: 1.2,
      }),
      craneYellow: new THREE.MeshStandardMaterial({
        roughnessMap: textures.metalRoughness,
        color: '#dfa017',
        roughness: 0.36,
        metalness: 0.34,
        envMapIntensity: 1.15,
      }),
      safetyOrange: new THREE.MeshStandardMaterial({
        color: '#e55d1c',
        roughness: 0.46,
      }),
      roadLine: new THREE.MeshStandardMaterial({
        color: '#e2e6ec',
        roughness: 0.75,
      }),
      water: new THREE.MeshStandardMaterial({
        color: isTwilight ? '#122c47' : isDawn ? '#2c546e' : '#2b6485',
        roughness: 0.05,
        metalness: 0.84,
        envMapIntensity: 1.9,
        transparent: true,
        opacity: 0.9,
      }),
      foliageDark: new THREE.MeshStandardMaterial({
        color: isTwilight ? '#1f3b26' : '#2e5733',
        roughness: 0.86,
      }),
      foliageMid: new THREE.MeshStandardMaterial({
        color: isTwilight ? '#274a2f' : '#3d6e3f',
        roughness: 0.84,
      }),
      foliageLight: new THREE.MeshStandardMaterial({
        color: isTwilight ? '#305738' : '#4e8249',
        roughness: 0.82,
      }),
      hedge: new THREE.MeshStandardMaterial({
        map: textures.grassMap,
        bumpMap: textures.grassBump,
        bumpScale: 0.05,
        color: isTwilight ? '#24422a' : '#3c683a',
        roughness: 0.88,
      }),
      trunk: new THREE.MeshStandardMaterial({
        map: textures.woodMap,
        bumpMap: textures.woodBump,
        bumpScale: 0.06,
        color: '#5c4637',
        roughness: 0.92,
      }),
      mulch: new THREE.MeshStandardMaterial({
        map: textures.soilMap,
        color: '#3c2f25',
        roughness: 0.96,
      }),
      copperConduit: new THREE.MeshStandardMaterial({
        color: '#c97834',
        metalness: 0.86,
        roughness: 0.28,
        envMapIntensity: 1.3,
      }),
      solar: new THREE.MeshStandardMaterial({
        map: textures.solarMap,
        color: '#304e7a',
        metalness: 0.68,
        roughness: 0.16,
        envMapIntensity: 1.55,
      }),
      blueprintWire: new THREE.MeshBasicMaterial({
        color: '#38bdf8',
        wireframe: true,
        transparent: true,
        opacity: 0.24,
      }),
      warmCeiling: new THREE.MeshStandardMaterial({
        color: '#fff1d6',
        emissive: '#ffd28a',
        emissiveIntensity: isTwilight ? 1.55 : isDawn ? 0.95 : 0.32,
        roughness: 0.4,
      }),
      warmAccentLight: new THREE.MeshStandardMaterial({
        color: '#fff4dc',
        emissive: '#ffcf80',
        emissiveIntensity: isTwilight ? 1.85 : isDawn ? 1.1 : 0.45,
      }),
      glassBump: textures.glassBump,
    };
  }, [textures, lightingPreset]);

  useEffect(() => {
    return () => {
      Object.values(mats).forEach((m) => {
        if (m instanceof THREE.Material) m.dispose();
      });
    };
  }, [mats]);

  return mats;
}

type ArchMats = ReturnType<typeof useArchMaterials>;

// Realistic Multi-Cluster Architectural Tree with Stone Tree Grate & Layered Organic Foliage
function RealisticTree({
  position,
  scale = 1,
  seed = 0,
  mats,
}: {
  position: [number, number, number];
  scale?: number;
  seed?: number;
  mats: ArchMats;
}) {
  const rotY = (seed * 1.7) % (Math.PI * 2);
  return (
    <group position={position} rotation={[0, rotY, 0]} scale={scale}>
      {/* Limestone circular planter curb + mulch soil */}
      <mesh position={[0, 0.12, 0]} material={mats.smoothConcrete} receiveShadow castShadow>
        <cylinderGeometry args={[0.92, 0.96, 0.22, 16]} />
      </mesh>
      <mesh position={[0, 0.22, 0]} material={mats.mulch} receiveShadow>
        <cylinderGeometry args={[0.78, 0.78, 0.06, 14]} />
      </mesh>

      {/* Tapered realistic trunk + bifurcating branches */}
      <mesh position={[0, 1.15, 0]} material={mats.trunk} castShadow receiveShadow>
        <cylinderGeometry args={[0.11, 0.21, 1.95, 10]} />
      </mesh>
      <mesh position={[0.22, 1.85, 0.08]} rotation={[0.1, 0, -0.45]} material={mats.trunk} castShadow>
        <cylinderGeometry args={[0.05, 0.09, 0.85, 7]} />
      </mesh>
      <mesh position={[-0.2, 1.9, -0.1]} rotation={[-0.15, 0, 0.42]} material={mats.trunk} castShadow>
        <cylinderGeometry args={[0.05, 0.09, 0.82, 7]} />
      </mesh>

      {/* Multi-cluster organic foliage canopy in nuanced botanical greens */}
      <mesh position={[0, 2.75, 0]} material={mats.foliageMid} castShadow receiveShadow>
        <sphereGeometry args={[0.92, 12, 10]} />
      </mesh>
      <mesh position={[0.62, 2.42, 0.34]} material={mats.foliageDark} castShadow receiveShadow>
        <sphereGeometry args={[0.68, 10, 8]} />
      </mesh>
      <mesh position={[-0.58, 2.48, -0.28]} material={mats.foliageDark} castShadow receiveShadow>
        <sphereGeometry args={[0.72, 10, 8]} />
      </mesh>
      <mesh position={[0.28, 3.15, -0.32]} material={mats.foliageLight} castShadow receiveShadow>
        <sphereGeometry args={[0.64, 10, 8]} />
      </mesh>
      <mesh position={[-0.36, 2.95, 0.45]} material={mats.foliageLight} castShadow receiveShadow>
        <sphereGeometry args={[0.6, 10, 8]} />
      </mesh>
      <mesh position={[0.1, 2.28, -0.58]} material={mats.foliageMid} castShadow receiveShadow>
        <sphereGeometry args={[0.56, 10, 8]} />
      </mesh>
    </group>
  );
}

// Realistic Open-Truss Lattice Tower Crane — aims smoothly toward active construction wing & hoists steel I-beam
function TowerCrane({
  activeStage,
  activeWorkTarget,
  mats,
}: {
  activeStage: number;
  activeWorkTarget: InspectTarget | null;
  mats: ArchMats;
}) {
  const jibRef = useRef<THREE.Group>(null);
  const trolleyRef = useRef<THREE.Group>(null);
  const payloadRef = useRef<THREE.Group>(null);
  const beaconRef = useRef<THREE.MeshStandardMaterial>(null);

  const targetAngle = useMemo(() => {
    if (!activeWorkTarget) return null;
    const tgt =
      activeWorkTarget === 'core' ? ([0, 0, 0] as [number, number, number]) : WING_LAYOUT[activeWorkTarget].pos;
    const dx = tgt[0] - CRANE_BASE[0];
    const dz = tgt[2] - CRANE_BASE[2];
    return Math.atan2(-dz, dx);
  }, [activeWorkTarget]);

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    if (jibRef.current) {
      if (targetAngle !== null) {
        const current = jibRef.current.rotation.y;
        const diff = Math.atan2(Math.sin(targetAngle - current), Math.cos(targetAngle - current));
        jibRef.current.rotation.y += diff * Math.min(1, delta * 2.4);
      } else {
        jibRef.current.rotation.y = Math.sin(t * 0.16) * 0.5 - 0.35;
      }
    }
    if (trolleyRef.current && payloadRef.current) {
      const working = targetAngle !== null;
      const desiredX = working ? 8.3 + Math.sin(t * 1.05) * 1.15 : 7.0;
      trolleyRef.current.position.x += (desiredX - trolleyRef.current.position.x) * Math.min(1, delta * 2.5);
      const liftY = working ? -4.3 + Math.sin(t * 1.65) * 1.45 : -5.4;
      payloadRef.current.position.y += (liftY - payloadRef.current.position.y) * Math.min(1, delta * 3);
    }
    if (beaconRef.current) {
      beaconRef.current.emissiveIntensity = 0.85 + Math.sin(t * (targetAngle !== null ? 7 : 3.2)) * 0.7;
    }
  });

  if (activeStage >= 6) return null;
  const bayCount = activeStage === 0 ? 7 : 8 + activeStage;
  const bayH = 1.15;
  const mastHeight = bayCount * bayH;
  const halfM = 0.42;

  return (
    <group position={CRANE_BASE}>
      {/* Reinforced concrete crane foundation pad + steel baseplate */}
      <mesh position={[0, 0.24, 0]} material={mats.rawConcrete} receiveShadow castShadow>
        <boxGeometry args={[3.0, 0.48, 3.0]} />
      </mesh>
      <mesh position={[0, 0.52, 0]} material={mats.darkSteel} castShadow>
        <boxGeometry args={[1.45, 0.12, 1.45]} />
      </mesh>

      {/* Open-Truss 4-Chord Lattice Tower Mast */}
      <group position={[0, 0.56, 0]}>
        {[-halfM, halfM].map((cx, i) =>
          [-halfM, halfM].map((cz, j) => (
            <mesh key={`${i}-${j}`} position={[cx, mastHeight / 2, cz]} material={mats.craneYellow} castShadow>
              <boxGeometry args={[0.1, mastHeight, 0.1]} />
            </mesh>
          ))
        )}
        {/* Horizontal frames & diagonal cross-bracing per bay */}
        {Array.from({ length: bayCount }).map((_, b) => {
          const yMid = b * bayH + bayH / 2;
          const yTop = (b + 1) * bayH;
          const diagLen = Math.hypot(halfM * 2, bayH);
          const diagAng = Math.atan2(halfM * 2, bayH);
          return (
            <group key={b}>
              {/* Horizontal collar bars */}
              <mesh position={[0, yTop, halfM]} material={mats.craneYellow}>
                <boxGeometry args={[halfM * 2, 0.06, 0.06]} />
              </mesh>
              <mesh position={[0, yTop, -halfM]} material={mats.craneYellow}>
                <boxGeometry args={[halfM * 2, 0.06, 0.06]} />
              </mesh>
              <mesh position={[halfM, yTop, 0]} material={mats.craneYellow}>
                <boxGeometry args={[0.06, 0.06, halfM * 2]} />
              </mesh>
              <mesh position={[-halfM, yTop, 0]} material={mats.craneYellow}>
                <boxGeometry args={[0.06, 0.06, halfM * 2]} />
              </mesh>
              {/* Diagonal cross struts on front/back/sides */}
              <mesh
                position={[0, yMid, halfM]}
                rotation={[0, 0, b % 2 === 0 ? diagAng : -diagAng]}
                material={mats.craneYellow}
              >
                <boxGeometry args={[0.055, diagLen, 0.055]} />
              </mesh>
              <mesh
                position={[0, yMid, -halfM]}
                rotation={[0, 0, b % 2 === 0 ? -diagAng : diagAng]}
                material={mats.craneYellow}
              >
                <boxGeometry args={[0.055, diagLen, 0.055]} />
              </mesh>
              <mesh
                position={[halfM, yMid, 0]}
                rotation={[b % 2 === 0 ? diagAng : -diagAng, 0, 0]}
                material={mats.craneYellow}
              >
                <boxGeometry args={[0.055, diagLen, 0.055]} />
              </mesh>
              <mesh
                position={[-halfM, yMid, 0]}
                rotation={[b % 2 === 0 ? -diagAng : diagAng, 0, 0]}
                material={mats.craneYellow}
              >
                <boxGeometry args={[0.055, diagLen, 0.055]} />
              </mesh>
            </group>
          );
        })}
      </group>

      {/* Slewing Turntable Ring + Rotating Jib Assembly */}
      <group ref={jibRef} position={[0, mastHeight + 0.72, 0]}>
        <mesh position={[0, -0.1, 0]} material={mats.darkSteel} castShadow>
          <cylinderGeometry args={[0.68, 0.72, 0.28, 16]} />
        </mesh>

        {/* Cathead A-Frame Apex Tower */}
        {[-0.36, 0.36].map((z, i) => (
          <group key={i}>
            <mesh position={[0.2, 1.35, z * 0.55]} rotation={[z > 0 ? -0.12 : 0.12, 0, 0.14]} material={mats.craneYellow} castShadow>
              <boxGeometry args={[0.09, 2.8, 0.09]} />
            </mesh>
            <mesh position={[-0.2, 1.35, z * 0.55]} rotation={[z > 0 ? -0.12 : 0.12, 0, -0.14]} material={mats.craneYellow} castShadow>
              <boxGeometry args={[0.09, 2.8, 0.09]} />
            </mesh>
          </group>
        ))}

        {/* Aviation Warning Beacon at Apex */}
        <mesh position={[0, 2.85, 0]}>
          <sphereGeometry args={[0.14, 12, 12]} />
          <meshStandardMaterial ref={beaconRef} color="#ef4444" emissive="#ef4444" emissiveIntensity={1.4} />
        </mesh>

        {/* Open-Truss Horizontal Jib Boom (3 main steel chords + bays) */}
        <group position={[5.6, 0.25, 0]}>
          {/* Top apex chord + 2 bottom chords */}
          <mesh position={[0, 0.36, 0]} material={mats.craneYellow} castShadow>
            <boxGeometry args={[12.8, 0.09, 0.09]} />
          </mesh>
          <mesh position={[0, -0.22, 0.32]} material={mats.craneYellow} castShadow>
            <boxGeometry args={[12.8, 0.09, 0.09]} />
          </mesh>
          <mesh position={[0, -0.22, -0.32]} material={mats.craneYellow} castShadow>
            <boxGeometry args={[12.8, 0.09, 0.09]} />
          </mesh>
          {/* Triangular web struts */}
          {Array.from({ length: 11 }).map((_, idx) => {
            const x = -5.6 + idx * 1.12;
            return (
              <group key={idx} position={[x, 0.06, 0]}>
                <mesh position={[0, 0, 0.16]} rotation={[0.48, 0, 0]} material={mats.craneYellow}>
                  <boxGeometry args={[0.055, 0.68, 0.055]} />
                </mesh>
                <mesh position={[0, 0, -0.16]} rotation={[-0.48, 0, 0]} material={mats.craneYellow}>
                  <boxGeometry args={[0.055, 0.68, 0.055]} />
                </mesh>
                <mesh position={[0, -0.28, 0]} material={mats.craneYellow}>
                  <boxGeometry args={[0.055, 0.055, 0.66]} />
                </mesh>
              </group>
            );
          })}
        </group>

        {/* Steel Pendant Guy Cables from Cathead Apex (0, 2.75, 0) to Jib (9.6, 0.58, 0) & Counter-Jib (-4.2, 0.35, 0) */}
        <mesh position={[4.8, 1.665, 0]} rotation={[0, 0, -1.793]} material={mats.brushedAluminum}>
          <cylinderGeometry args={[0.024, 0.024, 9.84, 6]} />
        </mesh>
        <mesh position={[-2.1, 1.55, 0]} rotation={[0, 0, 2.09]} material={mats.brushedAluminum}>
          <cylinderGeometry args={[0.024, 0.024, 4.84, 6]} />
        </mesh>

        {/* Counter-Jib Steel Frame & Stacked Concrete Counterweight Slabs */}
        <mesh position={[-2.4, 0.12, 0]} material={mats.darkSteel} castShadow>
          <boxGeometry args={[4.6, 0.24, 0.78]} />
        </mesh>
        {[-3.4, -3.85, -4.3].map((cx, idx) => (
          <mesh key={idx} position={[cx, 0.42, 0]} material={mats.rawConcrete} castShadow>
            <boxGeometry args={[0.36, 1.05, 0.96]} />
          </mesh>
        ))}

        {/* Glazed Operator Cabin */}
        <group position={[0.78, -0.45, 0.68]}>
          <mesh material={mats.craneYellow} castShadow>
            <boxGeometry args={[1.15, 1.15, 0.92]} />
          </mesh>
          <mesh position={[0.42, 0.06, 0]}>
            <boxGeometry args={[0.38, 0.72, 0.78]} />
            <meshStandardMaterial
              color="#93c5fd"
              emissive="#fef08a"
              emissiveIntensity={0.45}
              metalness={0.5}
              roughness={0.12}
            />
          </mesh>
        </group>

        {/* Trolley Winch, Dual Wire Hoist Ropes & Suspended Steel I-Beam Payload */}
        <group ref={trolleyRef} position={[7.0, 0, 0]}>
          <mesh position={[0, -0.05, 0]} material={mats.darkSteel} castShadow>
            <boxGeometry args={[0.82, 0.24, 0.76]} />
          </mesh>
          <group ref={payloadRef} position={[0, -5.0, 0]}>
            {/* Dual steel hoist cables */}
            {[-0.14, 0.14].map((cz, i) => (
              <mesh key={i} position={[0, 2.5, cz]} material={mats.brushedAluminum}>
                <cylinderGeometry args={[0.018, 0.018, 5.0, 6]} />
              </mesh>
            ))}
            {/* Weighted crane hook block */}
            <mesh position={[0, 0.05, 0]} material={mats.craneYellow} castShadow>
              <boxGeometry args={[0.36, 0.46, 0.34]} />
            </mesh>
            <mesh position={[0, -0.22, 0]} material={mats.darkSteel}>
              <torusGeometry args={[0.14, 0.04, 8, 16, Math.PI * 1.4]} />
            </mesh>
            {/* Rigging slings + Hoisted Structural Steel I-Beam */}
            {activeWorkTarget && (
              <group position={[0, -0.78, 0]}>
                <mesh position={[-0.65, 0.3, 0]} rotation={[0, 0, -0.82]} material={mats.brushedAluminum}>
                  <cylinderGeometry args={[0.015, 0.015, 1.55, 6]} />
                </mesh>
                <mesh position={[0.65, 0.3, 0]} rotation={[0, 0, 0.82]} material={mats.brushedAluminum}>
                  <cylinderGeometry args={[0.015, 0.015, 1.55, 6]} />
                </mesh>
                {/* Detailed I-Beam (top flange, web, bottom flange) */}
                <mesh position={[0, 0.12, 0]} material={mats.darkSteel} castShadow>
                  <boxGeometry args={[2.9, 0.07, 0.3]} />
                </mesh>
                <mesh position={[0, 0, 0]} material={mats.darkSteel} castShadow>
                  <boxGeometry args={[2.9, 0.24, 0.08]} />
                </mesh>
                <mesh position={[0, -0.12, 0]} material={mats.darkSteel} castShadow>
                  <boxGeometry args={[2.9, 0.07, 0.3]} />
                </mesh>
              </group>
            )}
          </group>
        </group>
      </group>
    </group>
  );
}

// Active Construction Work Rig: Pulsing safety perimeter, holographic laser scan, sparks & WebGL telemetry
function ActiveConstructionRig({
  width,
  height,
  depth,
  accentHex,
  label,
  deltaText,
}: {
  width: number;
  height: number;
  depth: number;
  accentHex: string;
  label: string;
  deltaText: string;
}) {
  const scanRef = useRef<THREE.Mesh>(null);
  const sparksRef = useRef<THREE.Group>(null);
  const beaconMatRef = useRef<THREE.MeshStandardMaterial>(null);

  const sparkSeeds = useMemo(
    () =>
      Array.from({ length: 8 }).map((_, i) => ({
        angle: (i / 8) * Math.PI * 2,
        radius: Math.min(width, depth) * 0.34,
        speed: 0.9 + (i % 3) * 0.35,
        phase: i * 0.78,
      })),
    [width, depth]
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const scanH = Math.max(2.4, height);
    if (scanRef.current) {
      scanRef.current.position.y = 0.35 + ((t * 1.45) % scanH);
    }
    if (sparksRef.current) {
      sparksRef.current.children.forEach((child, i) => {
        const s = sparkSeeds[i];
        const cycle = (t * s.speed + s.phase) % 1;
        child.position.set(
          Math.cos(s.angle + t * 0.7) * s.radius,
          0.35 + cycle * Math.max(2.6, height * 0.85),
          Math.sin(s.angle + t * 0.7) * s.radius
        );
        const sc = Math.sin(cycle * Math.PI) * 1.15;
        child.scale.setScalar(Math.max(0.05, sc));
      });
    }
    if (beaconMatRef.current) {
      beaconMatRef.current.emissiveIntensity = 1.0 + Math.sin(t * 7) * 0.8;
    }
  });

  return (
    <group>
      {/* Pulsing amber safety perimeter laser rails */}
      {[
        { pos: [0, 0.24, depth * 0.54] as [number, number, number], sz: [width + 0.8, 0.08, 0.08] as [number, number, number] },
        { pos: [0, 0.24, -depth * 0.54] as [number, number, number], sz: [width + 0.8, 0.08, 0.08] as [number, number, number] },
        { pos: [width * 0.54, 0.24, 0] as [number, number, number], sz: [0.08, 0.08, depth + 0.8] as [number, number, number] },
        { pos: [-width * 0.54, 0.24, 0] as [number, number, number], sz: [0.08, 0.08, depth + 0.8] as [number, number, number] },
      ].map((bar, idx) => (
        <mesh key={idx} position={bar.pos}>
          <boxGeometry args={bar.sz} />
          <meshStandardMaterial
            ref={idx === 0 ? beaconMatRef : undefined}
            color="#f59e0b"
            emissive="#f59e0b"
            emissiveIntensity={1.5}
          />
        </mesh>
      ))}

      {/* Sweeping Architectural Laser Level Scan Plane */}
      <mesh ref={scanRef} position={[0, 1.2, 0]}>
        <boxGeometry args={[width + 0.25, 0.06, depth + 0.25]} />
        <meshBasicMaterial color={accentHex} transparent opacity={0.36} />
      </mesh>

      {/* Rising Welding / Fabrication Sparks */}
      <group ref={sparksRef}>
        {sparkSeeds.map((_, i) => (
          <mesh key={i}>
            <octahedronGeometry args={[0.11, 0]} />
            <meshBasicMaterial color={i % 2 === 0 ? '#fbbf24' : accentHex} />
          </mesh>
        ))}
      </group>

      {/* Pure WebGL Live Work Telemetry Billboard */}
      <Billboard position={[0, Math.max(3.7, height + 2.0), 0]}>
        <mesh position={[0, 0, -0.02]}>
          <planeGeometry args={[5.8, 1.35]} />
          <meshBasicMaterial color="#0b111a" transparent opacity={0.94} />
        </mesh>
        <mesh position={[0, 0.64, -0.01]}>
          <planeGeometry args={[5.8, 0.08]} />
          <meshBasicMaterial color="#f59e0b" />
        </mesh>
        <Text position={[0, 0.32, 0]} fontSize={0.2} color="#fbbf24" anchorX="center" anchorY="middle">
          ACTIVE CONSTRUCTION WORK
        </Text>
        <Text
          position={[0, -0.04, 0]}
          fontSize={0.23}
          maxWidth={5.3}
          color="#ffffff"
          anchorX="center"
          anchorY="middle"
        >
          {label.length > 34 ? `${label.slice(0, 33)}…` : label}
        </Text>
        <Text position={[0, -0.39, 0]} fontSize={0.19} color="#38bdf8" anchorX="center" anchorY="middle">
          {deltaText}
        </Text>
      </Billboard>
    </group>
  );
}

// Realistic Campus Grounds, Surrounding Boulevard Road, Detailed Excavator, Site Trailer & Completed Landscaping
function ConstructionSiteProps({
  activeStage,
  isWorking,
  mats,
}: {
  activeStage: number;
  isWorking: boolean;
  mats: ArchMats;
}) {
  const showEquipment = activeStage <= 3;
  const excavatorCabRef = useRef<THREE.Group>(null);
  const excavatorArmRef = useRef<THREE.Group>(null);
  const excavatorStickRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (excavatorCabRef.current) {
      excavatorCabRef.current.rotation.y = isWorking ? Math.sin(t * 0.85) * 0.42 : 0.12;
    }
    if (excavatorArmRef.current) {
      excavatorArmRef.current.rotation.z = isWorking ? -0.45 + Math.sin(t * 1.9) * 0.22 : -0.5;
    }
    if (excavatorStickRef.current) {
      excavatorStickRef.current.rotation.z = isWorking ? 1.15 - Math.sin(t * 1.9 + 0.6) * 0.25 : 1.18;
    }
  });

  return (
    <group>
      {/* Surrounding Landscaped Campus Lawn Terrain */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.18, 0]} material={mats.earth} receiveShadow>
        <planeGeometry args={[220, 220]} />
      </mesh>

      {/* Architectural Asphalt Boulevard Ring Road & Front Arrival Drop-off */}
      <group position={[0, -0.1, 0]}>
        <mesh position={[0, 0, 19.8]} material={mats.asphalt} receiveShadow>
          <boxGeometry args={[68, 0.12, 6.2]} />
        </mesh>
        {/* Dashed white road lane markings */}
        {Array.from({ length: 13 }).map((_, idx) => (
          <mesh key={idx} position={[-27 + idx * 4.5, 0.068, 19.8]} material={mats.roadLine}>
            <boxGeometry args={[2.1, 0.015, 0.14]} />
          </mesh>
        ))}
        {/* Raised granite sidewalk & curb along front boulevard */}
        <mesh position={[0, 0.07, 16.25]} material={mats.walkwayLight} receiveShadow>
          <boxGeometry args={[42, 0.18, 1.3]} />
        </mesh>
      </group>

      {/* Main Architectural Campus Plinth (Graded Earth/Gravel at Stage 0-3 -> Travertine Stone Plaza at Stage 4+) */}
      <mesh
        position={[0, 0.02, 0]}
        material={activeStage >= 4 ? mats.plaza : mats.soil}
        receiveShadow
      >
        <boxGeometry args={[34.5, 0.28, 28.5]} />
      </mesh>

      {/* Raised Precast Concrete Site Retaining Border */}
      {[
        { pos: [0, 0.16, 14.3] as [number, number, number], sz: [34.8, 0.34, 0.42] as [number, number, number] },
        { pos: [0, 0.16, -14.3] as [number, number, number], sz: [34.8, 0.34, 0.42] as [number, number, number] },
        { pos: [17.3, 0.16, 0] as [number, number, number], sz: [0.42, 0.34, 28.8] as [number, number, number] },
        { pos: [-17.3, 0.16, 0] as [number, number, number], sz: [0.42, 0.34, 28.8] as [number, number, number] },
      ].map((b, i) => (
        <mesh key={i} position={b.pos} material={mats.smoothConcrete} castShadow receiveShadow>
          <boxGeometry args={b.sz} />
        </mesh>
      ))}

      {/* Subtle architectural construction grid only during early site prep (Stage 0-2) */}
      {activeStage <= 2 && (
        <gridHelper args={[33, 22, '#64748b', '#3b4250']} position={[0, 0.17, 0]} />
      )}

      {/* Architectural Concrete & Brushed-Steel Monument Sign at Campus Entrance */}
      <group position={[0, 0.16, 13.6]}>
        {/* Raised stone planter base */}
        <mesh position={[0, 0.18, 0]} material={mats.smoothConcrete} castShadow receiveShadow>
          <boxGeometry args={[6.4, 0.36, 1.35]} />
        </mesh>
        {/* Board-formed dark concrete monolith */}
        <mesh position={[0, 1.08, 0]} material={mats.darkSteel} castShadow receiveShadow>
          <boxGeometry args={[5.6, 1.55, 0.38]} />
        </mesh>
        {/* Brushed aluminum top architectural coping */}
        <mesh position={[0, 1.88, 0]} material={mats.brushedAluminum} castShadow>
          <boxGeometry args={[5.72, 0.08, 0.46]} />
        </mesh>
        {/* Subtle warm uplight bar at base */}
        <mesh position={[0, 0.38, 0.25]} material={mats.warmAccentLight}>
          <boxGeometry args={[4.6, 0.04, 0.05]} />
        </mesh>
        <Text
          position={[0, 1.24, 0.21]}
          fontSize={0.44}
          color="#f8fafc"
          anchorX="center"
          anchorY="middle"
          letterSpacing={0.09}
        >
          FDE ASCENSION
        </Text>
        <Text
          position={[0, 0.78, 0.21]}
          fontSize={0.16}
          color={activeStage >= 6 ? '#93c5fd' : '#cbd5e1'}
          anchorX="center"
          anchorY="middle"
          letterSpacing={0.07}
        >
          {`STAGE 0${activeStage}  //  ${activeStage === 0 ? 'FOUNDATION CONSTRUCTION SITE' : activeStage >= 7 ? 'FORWARD DEPLOYED ENGINEERING HQ' : 'ACTIVE CAMPUS CONSTRUCTION'}`}
        </Text>
      </group>

      {/* Stage 0-3 Realistic Construction Equipment, Tracked Hydraulic Excavator, Safety Fencing, Material Laydown & Site Office */}
      {showEquipment && (
        <group>
          {/* Realistic Tracked Hydraulic Excavator */}
          <group position={[-12.6, 0.16, 9.6]} rotation={[0, 0.62, 0]}>
            {/* Left & Right Caterpillar Steel Tracks + Drive Rollers */}
            {[-0.68, 0.68].map((tz, i) => (
              <group key={i} position={[0, 0.24, tz]}>
                <mesh material={mats.darkSteel} castShadow receiveShadow>
                  <boxGeometry args={[2.55, 0.42, 0.42]} />
                </mesh>
                {[-1.15, 1.15].map((wx, j) => (
                  <mesh key={j} position={[wx, 0, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.darkSteel} castShadow>
                    <cylinderGeometry args={[0.23, 0.23, 0.44, 12]} />
                  </mesh>
                ))}
              </group>
            ))}
            {/* Undercarriage axle frame */}
            <mesh position={[0, 0.3, 0]} material={mats.darkSteel} castShadow>
              <boxGeometry args={[1.6, 0.24, 1.2]} />
            </mesh>

            {/* Rotating Upper Turret House, Cab, Exhaust & Articulated Hydraulic Boom */}
            <group ref={excavatorCabRef} position={[0, 0.56, 0]}>
              {/* Main yellow counterweight & engine housing */}
              <mesh position={[-0.42, 0.42, 0]} material={mats.craneYellow} castShadow receiveShadow>
                <boxGeometry args={[1.75, 0.76, 1.38]} />
              </mesh>
              <mesh position={[-1.25, 0.38, 0]} material={mats.darkSteel} castShadow>
                <boxGeometry args={[0.22, 0.68, 1.32]} />
              </mesh>
              {/* Exhaust stack */}
              <mesh position={[-0.95, 1.02, -0.35]} material={mats.darkSteel} castShadow>
                <cylinderGeometry args={[0.055, 0.065, 0.58, 8]} />
              </mesh>
              {/* Glazed Operator Cab with ROPS Frame & Roof Beacon */}
              <group position={[0.28, 0.72, 0.34]}>
                <mesh material={mats.darkSteel} castShadow>
                  <boxGeometry args={[1.02, 1.05, 0.72]} />
                </mesh>
                <mesh position={[0.04, 0.06, 0.02]}>
                  <boxGeometry args={[0.92, 0.72, 0.74]} />
                  <meshStandardMaterial color="#8cb8d8" metalness={0.55} roughness={0.1} transparent opacity={0.75} />
                </mesh>
                <mesh position={[0, 0.62, 0]}>
                  <cylinderGeometry args={[0.08, 0.09, 0.14, 10]} />
                  <meshStandardMaterial color="#f59e0b" emissive="#f59e0b" emissiveIntensity={isWorking ? 1.8 : 0.6} />
                </mesh>
              </group>

              {/* Articulated Hydraulic Boom + Chrome Cylinders + Stick + Curved Toothed Bucket */}
              <group ref={excavatorArmRef} position={[0.58, 0.55, -0.2]} rotation={[0, 0, -0.48]}>
                <mesh position={[1.05, 0.15, 0]} material={mats.craneYellow} castShadow>
                  <boxGeometry args={[2.25, 0.3, 0.28]} />
                </mesh>
                {/* Hydraulic cylinder piston rod */}
                <mesh position={[0.65, 0.36, 0]} rotation={[0, 0, 1.42]} material={mats.chrome}>
                  <cylinderGeometry args={[0.045, 0.045, 1.25, 8]} />
                </mesh>
                {/* Dipper Stick & Steel Bucket */}
                <group ref={excavatorStickRef} position={[2.08, 0.12, 0]} rotation={[0, 0, 1.18]}>
                  <mesh position={[0.72, 0, 0]} material={mats.craneYellow} castShadow>
                    <boxGeometry args={[1.55, 0.22, 0.22]} />
                  </mesh>
                  <mesh position={[0.45, 0.18, 0]} rotation={[0, 0, 1.46]} material={mats.chrome}>
                    <cylinderGeometry args={[0.035, 0.035, 0.9, 8]} />
                  </mesh>
                  {/* Curved excavator steel bucket */}
                  <group position={[1.52, -0.12, 0]} rotation={[0, 0, 0.55]}>
                    <mesh material={mats.darkSteel} castShadow>
                      <boxGeometry args={[0.58, 0.45, 0.54]} />
                    </mesh>
                    {[-0.18, 0, 0.18].map((tz, ti) => (
                      <mesh key={ti} position={[0.34, -0.16, tz]} material={mats.brushedAluminum}>
                        <boxGeometry args={[0.16, 0.06, 0.07]} />
                      </mesh>
                    ))}
                  </group>
                </group>
              </group>
            </group>
          </group>

          {/* Bundled Structural Steel I-Beams & Timber Cribbing Laydown Yard */}
          <group position={[11.8, 0.18, 9.8]} rotation={[0, -0.28, 0]}>
            {[-1.1, 1.1].map((x, i) => (
              <mesh key={i} position={[x, 0.08, 0]} material={mats.cedarWood} castShadow>
                <boxGeometry args={[0.22, 0.16, 2.2]} />
              </mesh>
            ))}
            {[-0.65, -0.22, 0.22, 0.65].map((z, i) => (
              <mesh key={i} position={[0, 0.28, z]} material={mats.rebarSteel} castShadow>
                <boxGeometry args={[3.4, 0.22, 0.24]} />
              </mesh>
            ))}
            {[-0.38, 0.08, 0.52].map((z, i) => (
              <mesh key={i} position={[0.12, 0.5, z]} material={mats.darkSteel} castShadow>
                <boxGeometry args={[3.2, 0.2, 0.22]} />
              </mesh>
            ))}
          </group>

          {/* Precast Concrete Jersey Barriers & Safety Cones along Frontage */}
          {[-12.2, -7.8, 7.8, 12.2].map((bx, i) => (
            <mesh key={i} position={[bx, 0.48, 12.4]} material={mats.rawConcrete} castShadow receiveShadow>
              <boxGeometry args={[2.6, 0.65, 0.48]} />
            </mesh>
          ))}
          {[
            [-14.6, 0.16, 11.4],
            [-9.8, 0.16, 11.4],
            [9.8, 0.16, 11.4],
            [14.6, 0.16, 11.4],
          ].map((p, idx) => (
            <group key={idx} position={p as [number, number, number]}>
              <mesh position={[0, 0.03, 0]} material={mats.darkSteel}>
                <boxGeometry args={[0.42, 0.06, 0.42]} />
              </mesh>
              <mesh position={[0, 0.3, 0]} material={mats.safetyOrange} castShadow>
                <coneGeometry args={[0.16, 0.52, 10]} />
              </mesh>
              <mesh position={[0, 0.36, 0]} material={mats.roadLine}>
                <cylinderGeometry args={[0.078, 0.095, 0.1, 10]} />
              </mesh>
            </group>
          ))}

          {/* Realistic Modular Construction Field Engineering Office Trailer */}
          <group position={[13.6, 0.16, -10.5]} rotation={[0, -0.18, 0]}>
            {/* Concrete pier blocks */}
            {[-1.8, 0, 1.8].map((px, i) => (
              <mesh key={i} position={[px, 0.14, 0]} material={mats.rawConcrete}>
                <boxGeometry args={[0.35, 0.28, 2.0]} />
              </mesh>
            ))}
            {/* Insulated steel modular cabin */}
            <mesh position={[0, 1.25, 0]} material={mats.smoothConcrete} castShadow receiveShadow>
              <boxGeometry args={[4.8, 1.95, 2.15]} />
            </mesh>
            {/* Dark fascia roof trim + Rooftop HVAC AC unit */}
            <mesh position={[0, 2.26, 0]} material={mats.darkSteel} castShadow>
              <boxGeometry args={[4.95, 0.14, 2.3]} />
            </mesh>
            <mesh position={[1.35, 2.52, 0]} material={mats.brushedAluminum} castShadow>
              <boxGeometry args={[0.95, 0.38, 0.85]} />
            </mesh>
            {/* Glazed office windows with warm interior light + steel door */}
            {[-1.25, 0.35].map((wx, i) => (
              <group key={i} position={[wx, 1.38, 1.09]}>
                <mesh material={mats.darkSteel}>
                  <boxGeometry args={[1.18, 0.78, 0.05]} />
                </mesh>
                <mesh position={[0, 0, 0.02]}>
                  <planeGeometry args={[1.06, 0.66]} />
                  <meshStandardMaterial color="#cfe4f5" emissive="#fde68a" emissiveIntensity={0.42} metalness={0.4} roughness={0.12} />
                </mesh>
              </group>
            ))}
            <mesh position={[1.72, 1.15, 1.09]} material={mats.darkSteel}>
              <boxGeometry args={[0.76, 1.55, 0.06]} />
            </mesh>
            {/* Entry steps */}
            <mesh position={[1.72, 0.26, 1.48]} material={mats.scaffoldSteel} castShadow>
              <boxGeometry args={[0.95, 0.28, 0.65]} />
            </mesh>
          </group>

          {/* Perimeter mature background trees outside construction fence */}
          {[
            [-20.5, -0.1, -13.0, 1.15],
            [20.5, -0.1, -13.5, 1.2],
            [-21.0, -0.1, 11.5, 1.05],
            [21.2, -0.1, 11.2, 1.12],
          ].map(([x, y, z, s], idx) => (
            <RealisticTree key={idx} position={[x, y, z]} scale={s} seed={idx + 1} mats={mats} />
          ))}
        </group>
      )}

      {/* Stage 5+ Architectural Campus Landscaping: Grand Granite Promenade, Reflecting Pools, Benches, Bollards & Mature Trees */}
      {activeStage >= 5 && (
        <group>
          {/* Grand Travertine Stone Promenade linking Arrival Monument -> Central Atrium */}
          <mesh position={[0, 0.19, 8.7]} material={mats.walkwayLight} receiveShadow>
            <boxGeometry args={[3.8, 0.08, 8.9]} />
          </mesh>
          {/* Subtle warm recessed pathway guide strips */}
          {[-1.88, 1.88].map((x, idx) => (
            <mesh key={idx} position={[x, 0.24, 8.7]} material={mats.warmAccentLight}>
              <boxGeometry args={[0.05, 0.03, 8.7]} />
            </mesh>
          ))}

          {/* Twin Architectural Reflecting Pools with Limestone Coping & Boxwood Hedges */}
          {[-4.7, 4.7].map((x, idx) => (
            <group key={idx} position={[x, 0.19, 10.1]}>
              {/* Limestone basin coping */}
              <mesh material={mats.smoothConcrete} castShadow receiveShadow>
                <boxGeometry args={[4.6, 0.26, 2.75]} />
              </mesh>
              {/* Shimmering reflective water */}
              <mesh position={[0, 0.14, 0]} material={mats.water}>
                <boxGeometry args={[4.15, 0.04, 2.3]} />
              </mesh>
              {/* Manicured boxwood hedge strip behind each pool */}
              <mesh position={[0, 0.34, -1.78]} material={mats.hedge} castShadow receiveShadow>
                <boxGeometry args={[4.5, 0.52, 0.56]} />
              </mesh>
            </group>
          ))}

          {/* Minimalist Architectural Cedar-and-Steel Plaza Benches */}
          {[-2.85, 2.85].map((x, idx) => (
            <group key={idx} position={[x, 0.18, 6.2]} rotation={[0, idx === 0 ? Math.PI / 2 : -Math.PI / 2, 0]}>
              <mesh position={[0, 0.34, 0]} material={mats.cedarWood} castShadow>
                <boxGeometry args={[1.65, 0.09, 0.48]} />
              </mesh>
              {[-0.62, 0.62].map((lx, j) => (
                <mesh key={j} position={[lx, 0.17, 0]} material={mats.darkSteel} castShadow>
                  <boxGeometry args={[0.1, 0.34, 0.44]} />
                </mesh>
              ))}
            </group>
          ))}

          {/* Architectural Brushed-Steel Warm Bollard Lights */}
          {[
            [-2.2, 0.18, 12.1],
            [2.2, 0.18, 12.1],
            [-2.2, 0.18, 8.6],
            [2.2, 0.18, 8.6],
            [-2.2, 0.18, 5.4],
            [2.2, 0.18, 5.4],
          ].map((p, idx) => (
            <group key={idx} position={p as [number, number, number]}>
              <mesh position={[0, 0.34, 0]} material={mats.darkSteel} castShadow>
                <cylinderGeometry args={[0.075, 0.085, 0.68, 10]} />
              </mesh>
              <mesh position={[0, 0.66, 0]} material={mats.warmAccentLight}>
                <cylinderGeometry args={[0.075, 0.075, 0.11, 10]} />
              </mesh>
              <mesh position={[0, 0.74, 0]} material={mats.darkSteel}>
                <cylinderGeometry args={[0.085, 0.085, 0.05, 10]} />
              </mesh>
            </group>
          ))}

          {/* Lush Multi-Cluster Campus Trees framing the Plaza & Perimeter */}
          {[
            [-15.4, 0.15, -10.2, 1.05],
            [-15.4, 0.15, 10.4, 1.0],
            [15.4, 0.15, -10.2, 1.1],
            [15.4, 0.15, 10.4, 0.96],
            [-15.6, 0.15, -0.5, 0.92],
            [15.6, 0.15, -4.6, 0.98],
            [-14.9, 0.15, 5.2, 0.88],
            [14.9, 0.15, 6.4, 0.92],
            [-21.0, -0.1, -12.5, 1.25],
            [21.0, -0.1, -12.5, 1.22],
            [-20.8, -0.1, 12.8, 1.15],
            [20.8, -0.1, 12.8, 1.18],
          ].map(([x, y, z, s], idx) => (
            <RealisticTree key={idx} position={[x, y, z]} scale={s} seed={idx + 3} mats={mats} />
          ))}
        </group>
      )}
    </group>
  );
}

// Individual Photorealistic Competency Wing (Continuous Micro-Progress + Stages 0 -> 7 + Solar/HVAC Rooftops)
function CompetencyWingMesh({
  wingId,
  wingStage,
  progressPct,
  isPreview,
  selected,
  onSelect,
  interiorCutaway,
  activeFloor,
  showBlueprintGhost,
  activeWork,
  mats,
  isTwilight,
}: {
  wingId: WingId;
  wingStage: number;
  progressPct: number;
  isPreview: boolean;
  selected: boolean;
  onSelect: () => void;
  interiorCutaway: boolean;
  activeFloor: 'all' | 0 | 1 | 2 | 3;
  showBlueprintGhost: boolean;
  activeWork: ActiveConstructionWork | null;
  mats: ArchMats;
  isTwilight: boolean;
}) {
  const [hovered, setHovered] = useState(false);
  const wing = WINGS_BY_ID[wingId];
  const cfg = WING_LAYOUT[wingId];
  const [w, totalH, d] = cfg.size;
  const floorH = totalH / cfg.floors;

  const accentColor = wing.accentHex;
  const maxVisibleFloor = activeFloor === 'all' ? cfg.floors : Math.min(cfg.floors, activeFloor + 1);
  const pulseRef = useRef<THREE.Mesh>(null);
  const outerRingRef = useRef<THREE.Mesh>(null);
  const isActivelyBuilding = Boolean(!isPreview && activeWork && activeWork.wingId === wingId);

  // Continuous micro-construction progress at Stage 0 & Stage 1
  const microStage0Ratio = !isPreview && wingStage === 0 && progressPct > 0 ? Math.min(1, progressPct / 4) : 0;
  const microStage1Ratio = !isPreview && wingStage === 1 ? Math.min(1, Math.max(0, (progressPct - 4) / 10)) : 0;

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (pulseRef.current) {
      pulseRef.current.rotation.y = t * 0.65;
      pulseRef.current.rotation.x = Math.sin(t * 0.5) * 0.22;
    }
    if (outerRingRef.current) {
      outerRingRef.current.rotation.z = -t * 0.5;
    }
  });

  const currentRenderedHeight = wingStage >= 2 ? maxVisibleFloor * floorH + 0.5 : wingStage === 1 ? 1.8 : 1.0;

  return (
    <group
      position={cfg.pos}
      rotation={[0, cfg.rotY, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = 'auto';
      }}
    >
      {/* Surveyed Wing Plot Plinth (Stage 0+) */}
      <mesh position={[0, 0.18, 0]} receiveShadow>
        <boxGeometry args={[w + 0.72, 0.08, d + 0.72]} />
        <meshStandardMaterial
          color={selected || hovered || isActivelyBuilding ? accentColor : wingStage >= 4 ? '#9ba3af' : '#585f6b'}
          emissive={selected || hovered || isActivelyBuilding ? accentColor : '#000000'}
          emissiveIntensity={isActivelyBuilding ? 0.45 : selected ? 0.35 : hovered ? 0.2 : 0}
          roughness={0.78}
        />
      </mesh>

      {/* Optional Translucent Ghost Blueprint Silhouette */}
      {showBlueprintGhost && wingStage < 5 && (
        <mesh position={[0, totalH / 2 + 0.28, 0]} material={mats.blueprintWire}>
          <boxGeometry args={[w, totalH, d]} />
        </mesh>
      )}

      {/* CONTINUOUS MICRO-CONSTRUCTION AT STAGE 0 (Whenever wing progressPct > 0) */}
      {microStage0Ratio > 0 && (
        <group>
          <mesh position={[0, 0.22, 0]} material={mats.excavation} receiveShadow>
            <boxGeometry args={[w * (0.55 + microStage0Ratio * 0.4), 0.06, d * (0.55 + microStage0Ratio * 0.4)]} />
          </mesh>
          {[-w * 0.36, w * 0.36].map((fx, fi) =>
            [-d * 0.32, d * 0.32].map((fz, fj) => (
              <group key={`${fi}-${fj}`} position={[fx, 0.22, fz]}>
                <mesh
                  position={[0, 0.14 * microStage0Ratio + 0.08, 0]}
                  material={mats.rawConcrete}
                  castShadow
                  receiveShadow
                >
                  <boxGeometry args={[0.92, 0.16 + 0.28 * microStage0Ratio, 0.92]} />
                </mesh>
                {[-0.22, 0.22].map((rx, ri) => (
                  <mesh key={ri} position={[rx, 0.46 * microStage0Ratio + 0.24, 0]} material={mats.rebarSteel} castShadow>
                    <cylinderGeometry args={[0.04, 0.04, 0.32 + 0.55 * microStage0Ratio, 6]} />
                  </mesh>
                ))}
              </group>
            ))
          )}
        </group>
      )}

      {/* STAGE 1: Poured Reinforced Concrete Foundation Slab, Rebar Cages & Steel Scaffolding */}
      {wingStage >= 1 && (
        <group>
          <mesh position={[0, 0.34, 0]} material={mats.rawConcrete} castShadow receiveShadow>
            <boxGeometry args={[w + 0.3, 0.36, d + 0.3]} />
          </mesh>
          {wingStage === 1 && (
            <group>
              {[-w * 0.4, 0, w * 0.4].map((x, i) =>
                [-d * 0.36, d * 0.36].map((z, j) => (
                  <mesh
                    key={`${i}-${j}`}
                    position={[x, 0.92 + microStage1Ratio * 0.65, z]}
                    material={mats.rebarSteel}
                    castShadow
                  >
                    <cylinderGeometry args={[0.065, 0.065, 1.05 + microStage1Ratio * 1.3, 6]} />
                  </mesh>
                ))
              )}
              {microStage1Ratio > 0.25 && (
                <mesh position={[0, 1.28 + microStage1Ratio * 0.6, d * 0.46]} material={mats.scaffoldSteel}>
                  <boxGeometry args={[w * 0.9, 0.07, 0.07]} />
                </mesh>
              )}
            </group>
          )}
        </group>
      )}

      {/* STAGE 2+: Photorealistic Multi-Story Architecture — Board-Formed Concrete, Cedar Soffits, Low-E Curtain Glass & Rooftop Solar/HVAC */}
      {wingStage >= 2 && (
        <group>
          {Array.from({ length: maxVisibleFloor }).map((_, fl) => {
            const yBase = 0.5 + fl * floorH;
            const slabMat = wingStage >= 5 ? mats.smoothConcrete : mats.rawConcrete;
            const isTopFloor = fl === cfg.floors - 1;
            const hideRoof = interiorCutaway && isTopFloor;

            return (
              <group key={fl}>
                {/* 6 Structural Columns */}
                {[-w * 0.44, 0, w * 0.44].map((cx, ci) =>
                  [-d * 0.42, d * 0.42].map((cz, cj) => (
                    <mesh
                      key={`${ci}-${cj}`}
                      position={[cx, yBase + floorH / 2, cz]}
                      material={slabMat}
                      castShadow
                      receiveShadow
                    >
                      <boxGeometry args={[0.32, floorH, 0.32]} />
                    </mesh>
                  ))
                )}

                {/* Cantilevered Floor Deck Slab + Dark Anodized Spandrel Trim + Warm Cedar Wood Soffit Underside */}
                {!hideRoof && (
                  <group position={[0, yBase + floorH, 0]}>
                    <mesh material={slabMat} castShadow receiveShadow>
                      <boxGeometry args={[w + 0.38, 0.24, d + 0.38]} />
                    </mesh>
                    {wingStage >= 5 && (
                      <>
                        {/* Slim architectural dark anodized fascia band */}
                        <mesh position={[0, 0.02, d * 0.5 + 0.19]} material={mats.darkSteel}>
                          <boxGeometry args={[w + 0.4, 0.18, 0.05]} />
                        </mesh>
                        {/* Warm architectural cedar wood soffit underside */}
                        <mesh position={[0, -0.125, 0]} material={mats.cedarWood}>
                          <boxGeometry args={[w + 0.3, 0.03, d + 0.3]} />
                        </mesh>
                      </>
                    )}
                  </group>
                )}

                {/* STAGE 3+: Precast Concrete Rear Shear Wall, Interior Acoustic Partition & Steel Mullion Frame */}
                {wingStage >= 3 && (
                  <group>
                    <mesh
                      position={[0, yBase + floorH / 2, -d * 0.46]}
                      material={wingStage >= 5 ? mats.smoothConcrete : mats.rawConcrete}
                      castShadow
                      receiveShadow
                    >
                      <boxGeometry args={[w, floorH - 0.12, 0.22]} />
                    </mesh>
                    <mesh
                      position={[-w * 0.14, yBase + floorH / 2, -0.15]}
                      material={wingStage >= 5 ? mats.smoothConcrete : mats.rawConcrete}
                      castShadow
                    >
                      <boxGeometry args={[0.14, floorH - 0.16, d * 0.58]} />
                    </mesh>
                    {/* Structural vertical mullions */}
                    {[-w * 0.3, -w * 0.1, w * 0.1, w * 0.3].map((mx, mi) => (
                      <mesh key={mi} position={[mx, yBase + floorH / 2, d * 0.47]} material={mats.darkSteel} castShadow>
                        <boxGeometry args={[0.075, floorH - 0.12, 0.11]} />
                      </mesh>
                    ))}
                    {/* Horizontal mid-transom glazing bar */}
                    <mesh position={[0, yBase + floorH * 0.34, d * 0.47]} material={mats.darkSteel}>
                      <boxGeometry args={[w - 0.16, 0.055, 0.09]} />
                    </mesh>
                  </group>
                )}

                {/* STAGE 4+: MEP Risers & Refined Architectural Edge Illumination */}
                {wingStage >= 4 && (
                  <group>
                    {/* Tasteful recessed architectural edge strip */}
                    <mesh position={[0, yBase + floorH - 0.11, d * 0.5 + 0.2]}>
                      <boxGeometry args={[w * 0.9, 0.045, 0.04]} />
                      <meshStandardMaterial
                        color={accentColor}
                        emissive={accentColor}
                        emissiveIntensity={isTwilight ? 1.45 : 0.55}
                      />
                    </mesh>
                    <mesh position={[w * 0.44, yBase + floorH / 2, -d * 0.34]} material={mats.copperConduit}>
                      <cylinderGeometry args={[0.055, 0.055, floorH, 8]} />
                    </mesh>
                  </group>
                )}

                {/* STAGE 5+: Sky-Reflecting Low-E Curtain-Wall Glazing & Brushed Aluminum Brise-Soleil Fins */}
                {wingStage >= 5 && (
                  <group>
                    {/* Front curtain wall glass */}
                    <mesh position={[0, yBase + floorH / 2, d * 0.46]}>
                      <boxGeometry args={[w - 0.18, floorH - 0.22, 0.05]} />
                      <meshStandardMaterial
                        bumpMap={mats.glassBump}
                        bumpScale={0.012}
                        color={isTwilight ? '#1d354d' : '#a8cce0'}
                        roughness={0.06}
                        metalness={0.42}
                        envMapIntensity={1.8}
                        transparent
                        opacity={interiorCutaway ? 0.1 : isTwilight ? 0.42 : 0.54}
                      />
                    </mesh>
                    {/* Side curtain wall glass */}
                    {[-w * 0.47, w * 0.47].map((sx, si) => (
                      <mesh key={si} position={[sx, yBase + floorH / 2, 0]}>
                        <boxGeometry args={[0.05, floorH - 0.22, d - 0.18]} />
                        <meshStandardMaterial
                          bumpMap={mats.glassBump}
                          bumpScale={0.012}
                          color={isTwilight ? '#1d354d' : '#a8cce0'}
                          roughness={0.06}
                          metalness={0.42}
                          envMapIntensity={1.75}
                          transparent
                          opacity={interiorCutaway ? 0.09 : isTwilight ? 0.38 : 0.48}
                        />
                      </mesh>
                    ))}
                    {/* Brushed anodized aluminum vertical brise-soleil shading fins */}
                    {[-w * 0.4, -w * 0.2, 0, w * 0.2, w * 0.4].map((lx, li) => (
                      <mesh key={li} position={[lx, yBase + floorH / 2, d * 0.54]} material={mats.brushedAluminum} castShadow>
                        <boxGeometry args={[0.045, floorH - 0.18, 0.18]} />
                      </mesh>
                    ))}
                  </group>
                )}

                {/* STAGE 6+: Warm Recessed Interior Ceiling Illumination & Wing-Specific Furnished Studios */}
                {wingStage >= 6 && (
                  <group>
                    {!hideRoof && (
                      <mesh position={[0, yBase + floorH - 0.17, 0]} material={mats.warmCeiling}>
                        <boxGeometry args={[w * 0.7, 0.04, d * 0.54]} />
                      </mesh>
                    )}

                    {fl === 0 && (
                      <group position={[0, yBase + 0.12, 0]}>
                        {wingId === 'sde' &&
                          [-1.65, 0, 1.65].map((dx, i) => (
                            <group key={i} position={[dx, 0, 0.35]}>
                              <mesh position={[0, 0.42, 0]} material={mats.cedarWood} castShadow>
                                <boxGeometry args={[1.15, 0.07, 0.65]} />
                              </mesh>
                              <mesh position={[0, 0.72, -0.18]} material={mats.darkSteel}>
                                <boxGeometry args={[0.82, 0.44, 0.05]} />
                              </mesh>
                              <mesh position={[0, 0.72, -0.15]}>
                                <planeGeometry args={[0.74, 0.36]} />
                                <meshStandardMaterial color="#60a5fa" emissive="#3b82f6" emissiveIntensity={0.85} />
                              </mesh>
                            </group>
                          ))}

                        {wingId === 'ai' && (
                          <group position={[0.25, 0.95, 0]}>
                            <mesh ref={pulseRef}>
                              <octahedronGeometry args={[0.6, 0]} />
                              <meshStandardMaterial
                                color="#a78bfa"
                                emissive="#8b5cf6"
                                emissiveIntensity={1.4}
                                wireframe
                              />
                            </mesh>
                            <mesh ref={outerRingRef} rotation={[Math.PI / 2.4, 0, 0]}>
                              <torusGeometry args={[0.98, 0.035, 8, 28]} />
                              <meshStandardMaterial color="#c4b5fd" emissive="#8b5cf6" emissiveIntensity={1.2} />
                            </mesh>
                            <mesh position={[0, -0.75, 0]} material={mats.smoothConcrete} castShadow>
                              <cylinderGeometry args={[1.15, 1.32, 0.24, 20]} />
                            </mesh>
                          </group>
                        )}

                        {wingId === 'mlops' &&
                          [-1.4, -0.48, 0.48, 1.4].map((rx, i) => (
                            <group key={i} position={[rx, 0.92, -0.2]}>
                              <mesh material={mats.darkSteel} castShadow>
                                <boxGeometry args={[0.62, 1.72, 0.94]} />
                              </mesh>
                              <mesh position={[0, 0.22, 0.48]}>
                                <planeGeometry args={[0.38, 1.15]} />
                                <meshStandardMaterial color="#22d3ee" emissive="#06b6d4" emissiveIntensity={1.05} />
                              </mesh>
                            </group>
                          ))}

                        {wingId === 'customer' && (
                          <group position={[0.2, 0, 0.2]}>
                            <mesh position={[0, 0.46, 0.3]} material={mats.cedarWood} castShadow>
                              <cylinderGeometry args={[1.38, 1.38, 0.09, 24]} />
                            </mesh>
                            <mesh position={[0, 1.15, -1.55]} material={mats.darkSteel}>
                              <boxGeometry args={[3.4, 1.28, 0.08]} />
                            </mesh>
                            <mesh position={[0, 1.15, -1.5]}>
                              <planeGeometry args={[3.2, 1.12]} />
                              <meshStandardMaterial color="#fde68a" emissive="#d97706" emissiveIntensity={0.65} />
                            </mesh>
                          </group>
                        )}

                        {wingId === 'architecture' && (
                          <group position={[0.2, 0.48, 0]}>
                            <mesh material={mats.cedarWood} castShadow>
                              <boxGeometry args={[2.6, 0.1, 1.38]} />
                            </mesh>
                            <mesh position={[0, 0.52, 0]}>
                              <boxGeometry args={[1.75, 0.62, 0.88]} />
                              <meshStandardMaterial color="#818cf8" emissive="#6366f1" emissiveIntensity={1.1} wireframe />
                            </mesh>
                          </group>
                        )}

                        {wingId === 'consulting' && (
                          <group position={[0, 0.45, 0]}>
                            <mesh material={mats.cedarWood} castShadow>
                              <boxGeometry args={[2.8, 0.09, 1.2]} />
                            </mesh>
                            <mesh position={[0, 0.92, -1.52]} material={mats.darkSteel}>
                              <boxGeometry args={[3.0, 1.12, 0.07]} />
                            </mesh>
                            <mesh position={[0, 0.92, -1.48]}>
                              <planeGeometry args={[2.82, 0.96]} />
                              <meshStandardMaterial color="#6ee7b7" emissive="#10b981" emissiveIntensity={0.7} />
                            </mesh>
                          </group>
                        )}
                      </group>
                    )}
                  </group>
                )}
              </group>
            );
          })}

          {/* Realistic Architectural Rooftop Parapet, Photovoltaic Solar Arrays, HVAC Mechanical Penthouses & Green-Roof Strips (Stage 5+) */}
          {wingStage >= 5 && !interiorCutaway && (
            <group position={[0, 0.62 + maxVisibleFloor * floorH, 0]}>
              {/* Dark recessed gravel roof membrane */}
              <mesh position={[0, 0.04, 0]} material={mats.asphalt} receiveShadow>
                <boxGeometry args={[w + 0.1, 0.08, d + 0.1]} />
              </mesh>
              {/* Raised precast concrete parapet walls with brushed aluminum coping */}
              {[
                { pos: [0, 0.22, d * 0.5 + 0.14] as [number, number, number], sz: [w + 0.42, 0.36, 0.14] as [number, number, number] },
                { pos: [0, 0.22, -d * 0.5 - 0.14] as [number, number, number], sz: [w + 0.42, 0.36, 0.14] as [number, number, number] },
                { pos: [w * 0.5 + 0.14, 0.22, 0] as [number, number, number], sz: [0.14, 0.36, d + 0.3] as [number, number, number] },
                { pos: [-w * 0.5 - 0.14, 0.22, 0] as [number, number, number], sz: [0.14, 0.36, d + 0.3] as [number, number, number] },
              ].map((p, idx) => (
                <group key={idx} position={p.pos}>
                  <mesh material={mats.smoothConcrete} castShadow receiveShadow>
                    <boxGeometry args={p.sz} />
                  </mesh>
                  <mesh position={[0, 0.19, 0]} material={mats.brushedAluminum}>
                    <boxGeometry args={[p.sz[0] + 0.03, 0.04, p.sz[2] + 0.03]} />
                  </mesh>
                </group>
              ))}

              {/* Subtle architectural crown edge accent on Stage 7 */}
              {wingStage >= 7 && (
                <mesh position={[0, 0.36, d * 0.5 + 0.22]}>
                  <boxGeometry args={[w * 0.85, 0.04, 0.04]} />
                  <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={isTwilight ? 1.5 : 0.6} />
                </mesh>
              )}

              {/* Wing-specific Realistic Rooftop Engineering */}
              {wingId === 'mlops' ? (
                /* Industrial Louvered Cooling Towers & Chiller Plant */
                <group position={[0, 0.46, 0]}>
                  {[-1.35, 0, 1.35].map((x, idx) => (
                    <group key={idx} position={[x, 0, 0]}>
                      <mesh material={mats.brushedAluminum} castShadow receiveShadow>
                        <boxGeometry args={[1.05, 0.72, 1.35]} />
                      </mesh>
                      <mesh position={[0, 0.38, 0]} material={mats.darkSteel}>
                        <cylinderGeometry args={[0.38, 0.42, 0.1, 14]} />
                      </mesh>
                    </group>
                  ))}
                </group>
              ) : (
                /* Tilted Photovoltaic Solar Panel Arrays + Louvered Mechanical Penthouse + Green-Roof Strip */
                <group>
                  {/* Tilted Solar PV Racks */}
                  {[-0.9, 0.75].map((rz, idx) => (
                    <group key={idx} position={[-w * 0.14, 0.28, rz]} rotation={[0.26, 0, 0]}>
                      <mesh material={mats.solar} castShadow>
                        <boxGeometry args={[w * 0.56, 0.05, 1.05]} />
                      </mesh>
                      <mesh position={[0, -0.04, 0]} material={mats.brushedAluminum}>
                        <boxGeometry args={[w * 0.58, 0.03, 1.08]} />
                      </mesh>
                    </group>
                  ))}
                  {/* Mechanical HVAC Penthouse */}
                  <mesh position={[w * 0.28, 0.38, -d * 0.15]} material={mats.brushedAluminum} castShadow>
                    <boxGeometry args={[1.35, 0.62, 1.45]} />
                  </mesh>
                  {/* Sustainable Green-Roof Sedum Strip */}
                  <mesh position={[w * 0.28, 0.12, d * 0.24]} material={mats.hedge} receiveShadow>
                    <boxGeometry args={[1.4, 0.12, 1.05]} />
                  </mesh>
                </group>
              )}
            </group>
          )}
        </group>
      )}

      {/* LIVE ACTIVE CONSTRUCTION RIG OVER THIS WING WHEN USER JUST PROGRESSED IT */}
      {isActivelyBuilding && activeWork && (
        <ActiveConstructionRig
          width={w}
          height={currentRenderedHeight}
          depth={d}
          accentHex={accentColor}
          label={`${wing.shortName} · ${activeWork.sourceLabel}`}
          deltaText={`${activeWork.prevWingPct}% -> ${activeWork.nextWingPct}%  |  ${activeWork.nextTargetPct}% to next`}
        />
      )}

      {/* Pure WebGL Floating Wing Identifier on Hover or Selection */}
      {(hovered || selected) && !isActivelyBuilding && (
        <Billboard position={[0, Math.max(2.6, (wingStage >= 2 ? totalH : 1.5) + 1.5), 0]}>
          <mesh position={[0, 0, -0.02]}>
            <planeGeometry args={[4.4, 1.35]} />
            <meshBasicMaterial color="#0e131c" transparent opacity={0.9} />
          </mesh>
          <mesh position={[0, 0.65, -0.01]}>
            <planeGeometry args={[4.4, 0.06]} />
            <meshBasicMaterial color={accentColor} />
          </mesh>
          <Text position={[0, 0.34, 0]} fontSize={0.2} color={accentColor} anchorX="center" anchorY="middle">
            {`${wing.code}  //  STAGE ${wingStage}/7`}
          </Text>
          <Text position={[0, -0.02, 0]} fontSize={0.28} color="#ffffff" anchorX="center" anchorY="middle">
            {wing.shortName}
          </Text>
          <Text position={[0, -0.38, 0]} fontSize={0.2} color="#94a3b8" anchorX="center" anchorY="middle">
            {isPreview ? 'FINAL ARCHITECTURAL VISION' : `${progressPct}% Mastery`}
          </Text>
        </Billboard>
      )}
    </group>
  );
}

// Sculptural Glass-and-Steel Central Core Atrium, Glazed Skybridges & Realistic Architectural Flagship Spire
function CentralCoreAtrium({
  activeStage,
  overallPct,
  certsPassed,
  isPreview,
  selected,
  onSelect,
  interiorCutaway,
  showBlueprintGhost,
  activeWork,
  mats,
  isTwilight,
}: {
  activeStage: number;
  overallPct: number;
  certsPassed: number;
  isPreview: boolean;
  selected: boolean;
  onSelect: () => void;
  interiorCutaway: boolean;
  showBlueprintGhost: boolean;
  activeWork: ActiveConstructionWork | null;
  mats: ArchMats;
  isTwilight: boolean;
}) {
  const [hovered, setHovered] = useState(false);
  const beaconMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const isActivelyBuilding = Boolean(!isPreview && activeWork && activeWork.wingId === 'core');

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (beaconMatRef.current) {
      beaconMatRef.current.emissiveIntensity = 1.4 + Math.sin(t * 2.4) * 0.7;
    }
  });

  return (
    <group
      position={[0, 0, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = 'auto';
      }}
    >
      {/* Central Architectural Rotunda Base Plinth */}
      <mesh position={[0, 0.19, 0]} receiveShadow>
        <cylinderGeometry args={[4.75, 5.05, 0.14, 32]} />
        <meshStandardMaterial
          color={selected || hovered || isActivelyBuilding ? '#3b82f6' : activeStage >= 4 ? '#c4c9d0' : '#5e6570'}
          emissive={selected || hovered || isActivelyBuilding ? '#3b82f6' : '#000000'}
          emissiveIntensity={isActivelyBuilding ? 0.45 : selected ? 0.35 : hovered ? 0.2 : 0}
          roughness={0.68}
        />
      </mesh>

      {/* Micro-excavation indicator on Core at Stage 0 when progress > 0 */}
      {!isPreview && activeStage === 0 && overallPct > 0 && (
        <mesh position={[0, 0.25, 0]} material={mats.excavation}>
          <cylinderGeometry args={[3.5, 3.7, 0.06, 20]} />
        </mesh>
      )}

      {/* Optional Ghost Blueprint for Central Rotunda + Spire */}
      {showBlueprintGhost && activeStage < 7 && (
        <group>
          <mesh position={[0, 5.2, 0]} material={mats.blueprintWire}>
            <cylinderGeometry args={[4.0, 4.2, 10.2, 16]} />
          </mesh>
          <mesh position={[0, 12.8, 0]} material={mats.blueprintWire}>
            <coneGeometry args={[1.7, 4.8, 12]} />
          </mesh>
        </group>
      )}

      {/* Stage 1+: Reinforced Concrete Mat Foundation & Circular Rebar Ring */}
      {activeStage >= 1 && (
        <group>
          <mesh position={[0, 0.38, 0]} material={mats.rawConcrete} castShadow receiveShadow>
            <cylinderGeometry args={[4.45, 4.65, 0.42, 24]} />
          </mesh>
          {activeStage === 1 &&
            Array.from({ length: 12 }).map((_, i) => {
              const ang = (i / 12) * Math.PI * 2;
              return (
                <mesh
                  key={i}
                  position={[Math.cos(ang) * 3.55, 1.2, Math.sin(ang) * 3.55]}
                  material={mats.rebarSteel}
                  castShadow
                >
                  <cylinderGeometry args={[0.065, 0.065, 1.45, 6]} />
                </mesh>
              );
            })}
        </group>
      )}

      {/* Stage 2+: Circular Structural Rotunda, Cedar-Clad Elevator Core, Columns & Floor Decks */}
      {activeStage >= 2 && (
        <group>
          {/* Central Elevator Core (Board-formed concrete -> Warm Architectural Cedar Slats at Stage 5+) */}
          <mesh
            position={[0, 4.45, 0]}
            material={activeStage >= 5 ? mats.cedarWood : mats.rawConcrete}
            castShadow
            receiveShadow
          >
            <cylinderGeometry args={[1.18, 1.28, 8.2, 16]} />
          </mesh>

          {/* 12 Perimeter Architectural Structural Columns */}
          {Array.from({ length: 12 }).map((_, i) => {
            const ang = (i / 12) * Math.PI * 2;
            return (
              <mesh
                key={i}
                position={[Math.cos(ang) * 3.82, 4.35, Math.sin(ang) * 3.82]}
                material={activeStage >= 5 ? mats.brushedAluminum : mats.rawConcrete}
                castShadow
              >
                <cylinderGeometry args={[0.14, 0.16, 8.1, 10]} />
              </mesh>
            );
          })}

          {/* Multi-Level Circular Floor Ring Slabs with Warm Cedar Wood Soffits */}
          {[2.9, 5.65, 8.4].map((y, idx) => {
            if (interiorCutaway && idx === 2) return null;
            return (
              <group key={idx} position={[0, y, 0]}>
                <mesh material={activeStage >= 5 ? mats.smoothConcrete : mats.rawConcrete} castShadow receiveShadow>
                  <cylinderGeometry args={[4.28, 4.28, 0.28, 28]} />
                </mesh>
                {activeStage >= 5 && (
                  <>
                    <mesh position={[0, -0.145, 0]} material={mats.cedarWood}>
                      <cylinderGeometry args={[4.15, 4.15, 0.04, 28]} />
                    </mesh>
                    {/* Slim dark anodized edge ring */}
                    <mesh position={[0, 0.02, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.darkSteel}>
                      <torusGeometry args={[4.28, 0.07, 8, 36]} />
                    </mesh>
                  </>
                )}
              </group>
            );
          })}

          {/* Grand Cantilevered Front Arrival Canopy (Stage 5+) */}
          {activeStage >= 5 && (
            <group position={[0, 2.85, 4.9]}>
              <mesh material={mats.darkSteel} castShadow receiveShadow>
                <boxGeometry args={[4.6, 0.22, 2.8]} />
              </mesh>
              <mesh position={[0, -0.12, 0]} material={mats.cedarWood}>
                <boxGeometry args={[4.4, 0.04, 2.6]} />
              </mesh>
              {[-1.9, 1.9].map((cx, i) => (
                <mesh key={i} position={[cx, -1.35, 1.1]} material={mats.brushedAluminum} castShadow>
                  <cylinderGeometry args={[0.09, 0.11, 2.55, 10]} />
                </mesh>
              ))}
            </group>
          )}
        </group>
      )}

      {/* Stage 3+: Realistic Glazed Architectural Skybridges with Steel Trusses linking Core to all 6 Wings */}
      {activeStage >= 3 && (
        <group>
          {(Object.keys(WING_LAYOUT) as WingId[]).map((wid) => {
            const target = WING_LAYOUT[wid].pos;
            const dist = Math.hypot(target[0], target[2]);
            const len = Math.max(1.4, dist - 4.5);
            const angle = Math.atan2(target[0], target[2]);
            const midX = (target[0] / dist) * (len / 2 + 2.85);
            const midZ = (target[2] / dist) * (len / 2 + 2.85);
            return (
              <group key={wid} position={[midX, 3.15, midZ]} rotation={[0, angle, 0]}>
                {/* Structural steel bridge deck */}
                <mesh position={[0, -0.25, 0]} material={activeStage >= 5 ? mats.darkSteel : mats.rawConcrete} castShadow>
                  <boxGeometry args={[1.38, 0.22, len]} />
                </mesh>
                {activeStage >= 5 && (
                  <>
                    {/* Glazed skybridge corridor enclosure */}
                    <mesh position={[0, 0.35, 0]}>
                      <boxGeometry args={[1.28, 1.0, len]} />
                      <meshStandardMaterial
                        color={isTwilight ? '#1d364d' : '#b2d5ea'}
                        roughness={0.07}
                        metalness={0.42}
                        envMapIntensity={1.7}
                        transparent
                        opacity={0.48}
                      />
                    </mesh>
                    {/* Slim brushed-aluminum roof deck & warm recessed underside strip */}
                    <mesh position={[0, 0.9, 0]} material={mats.brushedAluminum} castShadow>
                      <boxGeometry args={[1.44, 0.12, len]} />
                    </mesh>
                    <mesh position={[0, -0.37, 0]} material={mats.warmAccentLight}>
                      <boxGeometry args={[0.18, 0.03, len * 0.9]} />
                    </mesh>
                  </>
                )}
              </group>
            );
          })}
        </group>
      )}

      {/* Stage 4+: Subtle Warm Cove Lighting Rings under Atrium Decks */}
      {activeStage >= 4 && (
        <group>
          {[2.76, 5.5, 8.24].map((y, idx) => (
            <mesh key={idx} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.warmAccentLight}>
              <torusGeometry args={[3.92, 0.045, 8, 36]} />
            </mesh>
          ))}
        </group>
      )}

      {/* Stage 5+: Smooth Curved Sky-Reflecting Curtain-Wall Glass Cylinder */}
      {activeStage >= 5 && (
        <mesh position={[0, 4.45, 0]}>
          <cylinderGeometry args={[4.02, 4.08, 7.9, 32, 1, true]} />
          <meshStandardMaterial
            bumpMap={mats.glassBump}
            bumpScale={0.01}
            color={isTwilight ? '#1c354c' : '#b2d5eb'}
            roughness={0.05}
            metalness={0.45}
            envMapIntensity={1.85}
            transparent
            opacity={interiorCutaway ? 0.1 : isTwilight ? 0.36 : 0.48}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}

      {/* Stage 6+: Architectural Bronze Certification Monoliths inside Atrium Floor */}
      {(activeStage >= 6 || certsPassed > 0) && activeStage >= 2 && (
        <group position={[0, 0.62, 0]}>
          <mesh position={[0, 0.04, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.warmAccentLight}>
            <torusGeometry args={[2.65, 0.05, 8, 36]} />
          </mesh>
          {Array.from({ length: Math.min(8, Math.max(certsPassed, activeStage >= 6 ? 6 : 0)) }).map((_, i) => {
            const ang = (i / 8) * Math.PI * 2 + 0.4;
            const lit = isPreview || i < certsPassed;
            return (
              <mesh key={i} position={[Math.cos(ang) * 2.58, 0.85, Math.sin(ang) * 2.58]} castShadow>
                <boxGeometry args={[0.32, 1.5, 0.1]} />
                <meshStandardMaterial
                  color={lit ? '#d9a441' : '#475569'}
                  emissive={lit ? '#b47818' : '#000000'}
                  emissiveIntensity={lit ? 0.65 : 0}
                  metalness={0.82}
                  roughness={0.22}
                  envMapIntensity={1.4}
                />
              </mesh>
            );
          })}
        </group>
      )}

      {/* STAGE 7: Sculptural Glass-and-Steel Diagrid Pavilion Crown, Observation Gallery & Architectural Flagship Spire */}
      {activeStage >= 7 && (
        <group position={[0, 8.55, 0]}>
          {/* Cantilevered Skydeck Observation Gallery with Transparent Glass Balustrade */}
          <mesh position={[0, 0.14, 0]} material={mats.smoothConcrete} castShadow receiveShadow>
            <cylinderGeometry args={[4.45, 4.35, 0.24, 32]} />
          </mesh>
          <mesh position={[0, 0.56, 0]}>
            <cylinderGeometry args={[4.36, 4.36, 0.64, 32, 1, true]} />
            <meshStandardMaterial
              color="#c8e1f0"
              roughness={0.06}
              metalness={0.35}
              envMapIntensity={1.7}
              transparent
              opacity={0.42}
              side={THREE.DoubleSide}
            />
          </mesh>
          <mesh position={[0, 0.9, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.brushedAluminum}>
            <torusGeometry args={[4.36, 0.04, 8, 36]} />
          </mesh>

          {/* Sculptural Curved Glass Oculus Skylight Dome + Brushed-Steel Structural Ribs */}
          <mesh position={[0, 0.3, 0]}>
            <sphereGeometry args={[3.15, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.46]} />
            <meshStandardMaterial
              color={isTwilight ? '#22405e' : '#bdddf2'}
              roughness={0.05}
              metalness={0.5}
              envMapIntensity={1.9}
              transparent
              opacity={0.62}
            />
          </mesh>
          {/* Warm architectural interior light glowing inside the oculus dome */}
          <mesh position={[0, 0.6, 0]} material={mats.warmCeiling}>
            <cylinderGeometry args={[1.9, 2.2, 0.18, 20]} />
          </mesh>
          {/* 12 Brushed-Aluminum Curved Crown Ribs */}
          {Array.from({ length: 12 }).map((_, i) => {
            const ang = (i / 12) * Math.PI * 2;
            return (
              <mesh
                key={i}
                position={[Math.cos(ang) * 2.35, 1.55, Math.sin(ang) * 2.35]}
                rotation={[0, -ang, 0.58]}
                material={mats.brushedAluminum}
                castShadow
              >
                <boxGeometry args={[0.11, 3.1, 0.14]} />
              </mesh>
            );
          })}

          {/* Upper Mechanical / Structural Steel Collar */}
          <mesh position={[0, 2.95, 0]} material={mats.darkSteel} castShadow>
            <cylinderGeometry args={[0.92, 1.38, 0.68, 20]} />
          </mesh>
          <mesh position={[0, 3.3, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.warmAccentLight}>
            <torusGeometry args={[0.96, 0.04, 8, 28]} />
          </mesh>

          {/* Tapered Architectural Brushed-Steel Flagship Communications Spire */}
          <mesh position={[0, 5.85, 0]} material={mats.brushedAluminum} castShadow>
            <cylinderGeometry args={[0.07, 0.42, 5.2, 16]} />
          </mesh>
          {/* Precision horizontal structural telemetry collars on spire */}
          {[4.3, 5.4, 6.5].map((sy, idx) => (
            <mesh key={idx} position={[0, sy, 0]} material={mats.darkSteel}>
              <cylinderGeometry args={[0.48 - idx * 0.11, 0.48 - idx * 0.11, 0.1, 16]} />
            </mesh>
          ))}
          {/* Subtle Architectural Crown Beacon Finial */}
          <mesh position={[0, 8.55, 0]}>
            <sphereGeometry args={[0.14, 14, 14]} />
            <meshStandardMaterial
              ref={beaconMatRef}
              color="#fff7ed"
              emissive="#93c5fd"
              emissiveIntensity={1.6}
            />
          </mesh>
        </group>
      )}

      {isActivelyBuilding && activeWork && (
        <ActiveConstructionRig
          width={8.4}
          height={activeStage >= 2 ? 9.0 : 2.8}
          depth={8.4}
          accentHex="#3b82f6"
          label={`CENTRAL ATRIUM · ${activeWork.sourceLabel}`}
          deltaText={`Building ${activeWork.prevBuildingPct}% -> ${activeWork.nextBuildingPct}%`}
        />
      )}

      {(hovered || selected) && !isActivelyBuilding && (
        <Billboard position={[0, activeStage >= 7 ? 15.0 : activeStage >= 2 ? 10.0 : 3.0, 0]}>
          <mesh position={[0, 0, -0.02]}>
            <planeGeometry args={[5.0, 1.35]} />
            <meshBasicMaterial color="#0e131c" transparent opacity={0.9} />
          </mesh>
          <mesh position={[0, 0.65, -0.01]}>
            <planeGeometry args={[5.0, 0.06]} />
            <meshBasicMaterial color="#3b82f6" />
          </mesh>
          <Text position={[0, 0.34, 0]} fontSize={0.2} color="#60a5fa" anchorX="center" anchorY="middle">
            {`CENTRAL CORE  //  STAGE ${activeStage}/7`}
          </Text>
          <Text position={[0, -0.02, 0]} fontSize={0.28} color="#ffffff" anchorX="center" anchorY="middle">
            FDE Headquarters Atrium
          </Text>
          <Text position={[0, -0.38, 0]} fontSize={0.2} color="#94a3b8" anchorX="center" anchorY="middle">
            {isPreview ? 'FINAL FDE HEADQUARTERS VISION' : `${certsPassed} Verified Pro Certs`}
          </Text>
        </Billboard>
      )}
    </group>
  );
}

export const ArchitecturalCampus: React.FC<CampusProps> = ({
  evaluation,
  selectedTarget,
  onSelectTarget,
  interiorCutaway,
  activeFloor,
  blueprintStageOverride,
  showFinalGhost = false,
  activeWork = null,
  isTwilight,
  lightingPreset,
}) => {
  const effectiveLighting: LightingPreset = lightingPreset ?? (isTwilight ? 'twilight' : 'daylight');
  const mats = useArchMaterials(effectiveLighting);
  const isPreview = blueprintStageOverride !== null;
  const effectiveGlobalStage = isPreview ? blueprintStageOverride : evaluation.currentStage;
  const showGhost = showFinalGhost || (isPreview && blueprintStageOverride < 7);
  const activeWorkTarget: InspectTarget | null = !isPreview && activeWork ? activeWork.wingId : null;

  return (
    <group>
      <ConstructionSiteProps
        activeStage={effectiveGlobalStage}
        isWorking={Boolean(activeWorkTarget) || (!isPreview && evaluation.overallBuildingPercent > 0)}
        mats={mats}
      />
      <TowerCrane
        activeStage={effectiveGlobalStage}
        activeWorkTarget={activeWorkTarget}
        mats={mats}
      />

      <CentralCoreAtrium
        activeStage={effectiveGlobalStage}
        overallPct={evaluation.overallBuildingPercent}
        certsPassed={evaluation.totals.certsPassed}
        isPreview={isPreview}
        selected={selectedTarget === 'core'}
        onSelect={() => onSelectTarget('core')}
        interiorCutaway={interiorCutaway}
        showBlueprintGhost={showGhost}
        activeWork={activeWork}
        mats={mats}
        isTwilight={isTwilight}
      />

      {(Object.keys(WING_LAYOUT) as WingId[]).map((wingId) => {
        const metrics = evaluation.wingMetrics[wingId];
        const realWingStage = Math.max(metrics.wingStage, evaluation.currentStage >= 1 ? 1 : 0);
        const wingStage = isPreview ? blueprintStageOverride : realWingStage;
        return (
          <CompetencyWingMesh
            key={wingId}
            wingId={wingId}
            wingStage={wingStage}
            progressPct={metrics.weightedProgress}
            isPreview={isPreview}
            selected={selectedTarget === wingId}
            onSelect={() => onSelectTarget(wingId)}
            interiorCutaway={interiorCutaway}
            activeFloor={activeFloor}
            showBlueprintGhost={showGhost}
            activeWork={activeWork}
            mats={mats}
            isTwilight={isTwilight}
          />
        );
      })}
    </group>
  );
};

export const CAMERA_PRESETS: Record<
  InspectTarget | 'aerial' | 'ground' | 'finalShowcase',
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  aerial: { pos: [21, 17.5, 28], target: [-2.5, 2.0, 0.5] },
  finalShowcase: { pos: [31.5, 21.0, 39.5], target: [0, 6.2, 0] },
  ground: { pos: [0, 3.6, 25.5], target: [0, 3.2, 0] },
  core: { pos: [10.0, 9.5, 13.5], target: [0, 4.5, 0] },
  sde: { pos: [-2.0, 11.5, 9.0], target: [-11.8, 2.4, -4.0] },
  ai: { pos: [18.0, 9.0, -13.5], target: [9.4, 3.4, -5.4] },
  customer: { pos: [-16.2, 7.5, 14.8], target: [-8.9, 2.5, 6.2] },
  mlops: { pos: [18.8, 7.5, 9.4], target: [10.6, 2.5, 2.0] },
  architecture: { pos: [-19.4, 8.8, 7.2], target: [-10.6, 3.4, 1.1] },
  consulting: { pos: [15.8, 7.5, 15.4], target: [8.6, 2.5, 7.1] },
};
