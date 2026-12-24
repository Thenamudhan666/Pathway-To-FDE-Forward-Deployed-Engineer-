import React, { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Billboard, Text } from '@react-three/drei';
import * as THREE from 'three';
import type { ConstructionEvaluation, WingId } from '@/types/fde';
import { WINGS_BY_ID } from '@/data/wings';

export type InspectTarget = WingId | 'core';

interface CampusProps {
  evaluation: ConstructionEvaluation;
  selectedTarget: InspectTarget | null;
  onSelectTarget: (target: InspectTarget) => void;
  interiorCutaway: boolean;
  activeFloor: 'all' | 0 | 1 | 2 | 3;
  blueprintStageOverride: number | null; // null = strictly real progress
  isTwilight: boolean;
}

const WING_LAYOUT: Record<
  WingId,
  { pos: [number, number, number]; rotY: number; size: [number, number, number]; floors: number }
> = {
  sde: { pos: [-9.2, 0, -5.2], rotY: 0.35, size: [6.4, 7.2, 4.6], floors: 3 },
  ai: { pos: [9.2, 0, -5.2], rotY: -0.35, size: [6.8, 7.6, 4.8], floors: 3 },
  customer: { pos: [-8.8, 0, 6.2], rotY: -0.4, size: [6.2, 5.2, 4.4], floors: 2 },
  mlops: { pos: [10.4, 0, 2.2], rotY: -1.15, size: [5.4, 5.4, 4.2], floors: 2 },
  architecture: { pos: [-10.4, 0, 1.2], rotY: 1.15, size: [5.6, 6.8, 4.0], floors: 3 },
  consulting: { pos: [8.4, 0, 7.0], rotY: 0.42, size: [5.8, 5.4, 4.2], floors: 2 },
};

// Reusable concrete/steel/glass architectural materials
function useArchMaterials(isTwilight: boolean) {
  return useMemo(() => {
    return {
      earth: new THREE.MeshStandardMaterial({ color: '#1b1f27', roughness: 0.96, metalness: 0.04 }),
      sitePad: new THREE.MeshStandardMaterial({ color: '#242a35', roughness: 0.9, metalness: 0.06 }),
      excavation: new THREE.MeshStandardMaterial({ color: '#15181f', roughness: 0.98 }),
      rawConcrete: new THREE.MeshStandardMaterial({ color: '#6b7280', roughness: 0.88, metalness: 0.05 }),
      smoothConcrete: new THREE.MeshStandardMaterial({ color: '#cfd5df', roughness: 0.55, metalness: 0.08 }),
      darkSteel: new THREE.MeshStandardMaterial({ color: '#252c38', roughness: 0.38, metalness: 0.78 }),
      rebarSteel: new THREE.MeshStandardMaterial({ color: '#8a5a3b', roughness: 0.65, metalness: 0.7 }),
      craneYellow: new THREE.MeshStandardMaterial({ color: '#d97706', roughness: 0.45, metalness: 0.35 }),
      safetyOrange: new THREE.MeshStandardMaterial({ color: '#ea580c', roughness: 0.5 }),
      plazaStone: new THREE.MeshStandardMaterial({ color: '#323a48', roughness: 0.72, metalness: 0.1 }),
      water: new THREE.MeshStandardMaterial({
        color: isTwilight ? '#0f2942' : '#1e4e6e',
        roughness: 0.08,
        metalness: 0.72,
        transparent: true,
        opacity: 0.88,
      }),
      foliage: new THREE.MeshStandardMaterial({ color: '#2d5a47', roughness: 0.8 }),
      trunk: new THREE.MeshStandardMaterial({ color: '#4a3a2f', roughness: 0.9 }),
      copperConduit: new THREE.MeshStandardMaterial({
        color: '#d97706',
        emissive: '#92400e',
        emissiveIntensity: 0.35,
        metalness: 0.85,
        roughness: 0.25,
      }),
      blueprintWire: new THREE.MeshBasicMaterial({
        color: '#38bdf8',
        wireframe: true,
        transparent: true,
        opacity: 0.22,
      }),
    };
  }, [isTwilight]);
}

// Animated Construction Tower Crane (visible during Stages 0-5)
function TowerCrane({ activeStage, mats }: { activeStage: number; mats: ReturnType<typeof useArchMaterials> }) {
  const jibRef = useRef<THREE.Group>(null);
  const beaconRef = useRef<THREE.MeshStandardMaterial>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (jibRef.current) {
      jibRef.current.rotation.y = Math.sin(t * 0.18) * 0.55 - 0.3;
    }
    if (beaconRef.current) {
      beaconRef.current.emissiveIntensity = 0.8 + Math.sin(t * 3.5) * 0.6;
    }
  });

  if (activeStage >= 6) return null;
  const mastHeight = activeStage === 0 ? 7.5 : 9.5 + activeStage * 1.1;

  return (
    <group position={[-14.5, 0, -10.5]}>
      {/* Concrete crane pad */}
      <mesh position={[0, 0.2, 0]} material={mats.rawConcrete} receiveShadow castShadow>
        <boxGeometry args={[2.6, 0.4, 2.6]} />
      </mesh>
      {/* Lattice mast */}
      <mesh position={[0, mastHeight / 2 + 0.4, 0]} material={mats.craneYellow} castShadow>
        <boxGeometry args={[0.75, mastHeight, 0.75]} />
      </mesh>
      {/* Rotating Jib & Counterweight */}
      <group ref={jibRef} position={[0, mastHeight + 0.5, 0]}>
        <mesh position={[4.5, 0, 0]} material={mats.craneYellow} castShadow>
          <boxGeometry args={[12.5, 0.45, 0.5]} />
        </mesh>
        <mesh position={[-3.2, 0, 0]} material={mats.darkSteel} castShadow>
          <boxGeometry args={[3.4, 0.7, 0.85]} />
        </mesh>
        {/* Operator cab */}
        <mesh position={[0.7, -0.55, 0.45]} material={mats.darkSteel}>
          <boxGeometry args={[0.9, 0.9, 0.8]} />
        </mesh>
        {/* Hook cable */}
        <mesh position={[7.2, -2.8, 0]} material={mats.darkSteel}>
          <cylinderGeometry args={[0.03, 0.03, 5.4, 6]} />
        </mesh>
        <mesh position={[7.2, -5.5, 0]} material={mats.craneYellow}>
          <boxGeometry args={[0.45, 0.35, 0.45]} />
        </mesh>
        {/* Aviation beacon */}
        <mesh position={[0, 0.6, 0]}>
          <sphereGeometry args={[0.16, 12, 12]} />
          <meshStandardMaterial ref={beaconRef} color="#ef4444" emissive="#ef4444" emissiveIntensity={1.2} />
        </mesh>
      </group>
    </group>
  );
}

// Stage 0 Construction Site Monument Sign & Equipment
function ConstructionSiteProps({
  activeStage,
  mats,
}: {
  activeStage: number;
  mats: ReturnType<typeof useArchMaterials>;
}) {
  const showEquipment = activeStage <= 3;

  return (
    <group>
      {/* Master Surveyed Land Base */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.06, 0]} receiveShadow material={mats.earth}>
        <planeGeometry args={[120, 120]} />
      </mesh>

      {/* Site Construction Perimeter Pad */}
      <mesh position={[0, 0.02, 0]} receiveShadow material={activeStage >= 5 ? mats.plazaStone : mats.sitePad}>
        <boxGeometry args={[34, 0.14, 26]} />
      </mesh>

      {/* Concrete Boundary Curb */}
      {[
        { pos: [0, 0.18, -13.1] as [number, number, number], size: [34.4, 0.24, 0.35] as [number, number, number] },
        { pos: [0, 0.18, 13.1] as [number, number, number], size: [34.4, 0.24, 0.35] as [number, number, number] },
        { pos: [-17.1, 0.18, 0] as [number, number, number], size: [0.35, 0.24, 26.4] as [number, number, number] },
        { pos: [17.1, 0.18, 0] as [number, number, number], size: [0.35, 0.24, 26.4] as [number, number, number] },
      ].map((c, idx) => (
        <mesh key={idx} position={c.pos} material={mats.rawConcrete} receiveShadow castShadow>
          <boxGeometry args={c.size} />
        </mesh>
      ))}

      {/* Subtle architectural surveying ground grid lines */}
      <gridHelper args={[32, 16, '#334155', '#1e293b']} position={[0, 0.11, 0]} />

      {/* Professional Architectural Site Monument Sign: FDE ASCENSION */}
      <group position={[0, 0.1, 14.3]}>
        {/* Sign plinth */}
        <mesh position={[0, 0.25, 0]} material={mats.rawConcrete} castShadow receiveShadow>
          <boxGeometry args={[6.4, 0.5, 0.9]} />
        </mesh>
        {/* Brushed graphite signboard */}
        <mesh position={[0, 1.55, 0]} material={mats.darkSteel} castShadow>
          <boxGeometry args={[5.8, 2.1, 0.24]} />
        </mesh>
        {/* Accent top trim */}
        <mesh position={[0, 2.63, 0]}>
          <boxGeometry args={[5.8, 0.08, 0.28]} />
          <meshStandardMaterial color="#3b82f6" emissive="#3b82f6" emissiveIntensity={0.8} />
        </mesh>
        <Text
          position={[0, 1.82, 0.14]}
          fontSize={0.52}
          color="#f8fafc"
          anchorX="center"
          anchorY="middle"
          letterSpacing={0.12}
        >
          FDE ASCENSION
        </Text>
        <Text
          position={[0, 1.24, 0.14]}
          fontSize={0.2}
          color="#94a3b8"
          anchorX="center"
          anchorY="middle"
          letterSpacing={0.08}
        >
          {activeStage === 0
            ? 'SITE 00  //  FROM FOUNDATION TO PRODUCTION'
            : `STAGE 0${activeStage}  //  ENGINEERING HEADQUARTERS`}
        </Text>
      </group>

      {/* Early-stage construction equipment (excavator, rebar stack, site cones, site office) */}
      {showEquipment && (
        <group>
          {/* Rebar material stack */}
          <group position={[-12.2, 0.2, 10.6]}>
            <mesh position={[0, 0.16, 0]} material={mats.rebarSteel} castShadow>
              <boxGeometry args={[3.4, 0.24, 1.1]} />
            </mesh>
            <mesh position={[0, 0.42, 0]} material={mats.rawConcrete} castShadow>
              <boxGeometry args={[2.8, 0.28, 0.9]} />
            </mesh>
          </group>

          {/* Compact site excavator silhouette */}
          <group position={[12.4, 0.15, 10.4]} rotation={[0, -0.7, 0]}>
            <mesh position={[0, 0.25, 0]} material={mats.darkSteel} castShadow>
              <boxGeometry args={[2.4, 0.45, 1.5]} />
            </mesh>
            <mesh position={[-0.2, 0.9, 0]} material={mats.craneYellow} castShadow>
              <boxGeometry args={[1.6, 0.9, 1.3]} />
            </mesh>
            <mesh position={[1.1, 1.5, 0]} rotation={[0, 0, -0.55]} material={mats.craneYellow} castShadow>
              <boxGeometry args={[2.0, 0.28, 0.28]} />
            </mesh>
            <mesh position={[2.0, 1.15, 0]} rotation={[0, 0, 0.9]} material={mats.darkSteel} castShadow>
              <boxGeometry args={[1.3, 0.22, 0.24]} />
            </mesh>
          </group>

          {/* Site survey cones along perimeter */}
          {[
            [-14.5, 0.32, 11.4],
            [-8.5, 0.32, 11.4],
            [8.5, 0.32, 11.4],
            [14.5, 0.32, 11.4],
          ].map((p, idx) => (
            <mesh key={idx} position={p as [number, number, number]} material={mats.safetyOrange} castShadow>
              <coneGeometry args={[0.2, 0.55, 8]} />
            </mesh>
          ))}

          {/* Modular site engineering trailer */}
          <group position={[13.6, 0.12, -10.4]}>
            <mesh position={[0, 0.95, 0]} material={mats.smoothConcrete} castShadow receiveShadow>
              <boxGeometry args={[4.4, 1.8, 1.9]} />
            </mesh>
            <mesh position={[0, 1.9, 0]} material={mats.darkSteel}>
              <boxGeometry args={[4.55, 0.12, 2.05]} />
            </mesh>
            <mesh position={[0, 1.05, 0.97]}>
              <planeGeometry args={[1.6, 0.65]} />
              <meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={0.5} />
            </mesh>
          </group>
        </group>
      )}

      {/* Stage 5+ Architectural Landscaping: Reflecting Water Pools, Trees & Uplights */}
      {activeStage >= 5 && (
        <group>
          {/* Twin architectural reflecting pools flanking entrance */}
          {[-4.4, 4.4].map((x, idx) => (
            <group key={idx} position={[x, 0.14, 10.2]}>
              <mesh material={mats.smoothConcrete} receiveShadow>
                <boxGeometry args={[4.2, 0.16, 2.4]} />
              </mesh>
              <mesh position={[0, 0.09, 0]} material={mats.water}>
                <boxGeometry args={[3.8, 0.04, 2.0]} />
              </mesh>
            </group>
          ))}
          {/* Sculptural modern campus trees */}
          {[
            [-15.2, 0.1, -9.8],
            [-15.2, 0.1, 9.8],
            [15.2, 0.1, -9.8],
            [15.2, 0.1, 9.8],
            [-15.2, 0.1, 0],
            [15.2, 0.1, -4.5],
          ].map((pos, idx) => (
            <group key={idx} position={pos as [number, number, number]}>
              <mesh position={[0, 0.9, 0]} material={mats.trunk} castShadow>
                <cylinderGeometry args={[0.14, 0.2, 1.8, 8]} />
              </mesh>
              <mesh position={[0, 2.35, 0]} material={mats.foliage} castShadow>
                <dodecahedronGeometry args={[1.05, 0]} />
              </mesh>
            </group>
          ))}
        </group>
      )}
    </group>
  );
}

// Individual Interactive Competency Wing (Constructs dynamically from Stage 0 -> Stage 7)
function CompetencyWingMesh({
  wingId,
  wingStage,
  progressPct,
  selected,
  onSelect,
  interiorCutaway,
  activeFloor,
  showBlueprintGhost,
  mats,
  isTwilight,
}: {
  wingId: WingId;
  wingStage: number;
  progressPct: number;
  selected: boolean;
  onSelect: () => void;
  interiorCutaway: boolean;
  activeFloor: 'all' | 0 | 1 | 2 | 3;
  showBlueprintGhost: boolean;
  mats: ReturnType<typeof useArchMaterials>;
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

  useFrame(({ clock }) => {
    if (pulseRef.current) {
      pulseRef.current.rotation.y = clock.getElapsedTime() * 0.6;
    }
  });

  // Ground marker plate always visible & clickable so user can click any wing even at Stage 0!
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
      {/* Surveyed Wing Plot Marker (Stage 0+) */}
      <mesh position={[0, 0.11, 0]} receiveShadow>
        <boxGeometry args={[w + 0.7, 0.06, d + 0.7]} />
        <meshStandardMaterial
          color={selected || hovered ? accentColor : '#283040'}
          emissive={selected || hovered ? accentColor : '#000000'}
          emissiveIntensity={selected ? 0.45 : hovered ? 0.25 : 0}
          roughness={0.75}
        />
      </mesh>

      {/* Optional Blueprint Ghost Wireframe when user enables preview */}
      {showBlueprintGhost && wingStage < 5 && (
        <mesh position={[0, totalH / 2 + 0.2, 0]} material={mats.blueprintWire}>
          <boxGeometry args={[w, totalH, d]} />
        </mesh>
      )}

      {/* STAGE 1: Excavated Footings, Poured Foundation Slab & Vertical Rebar */}
      {wingStage >= 1 && (
        <group>
          <mesh position={[0, 0.26, 0]} material={mats.rawConcrete} castShadow receiveShadow>
            <boxGeometry args={[w + 0.25, 0.34, d + 0.25]} />
          </mesh>
          {/* Rebar starter dowels when still in Stage 1 */}
          {wingStage === 1 &&
            [-w * 0.4, 0, w * 0.4].map((x, i) =>
              [-d * 0.36, d * 0.36].map((z, j) => (
                <mesh key={`${i}-${j}`} position={[x, 0.95, z]} material={mats.rebarSteel} castShadow>
                  <cylinderGeometry args={[0.06, 0.06, 1.1, 6]} />
                </mesh>
              ))
            )}
        </group>
      )}

      {/* STAGE 2+: Concrete Structural Columns, Floor Slabs & Core */}
      {wingStage >= 2 && (
        <group>
          {Array.from({ length: maxVisibleFloor }).map((_, fl) => {
            const yBase = 0.42 + fl * floorH;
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
                      <boxGeometry args={[0.3, floorH, 0.3]} />
                    </mesh>
                  ))
                )}

                {/* Floor Deck Slab */}
                {!hideRoof && (
                  <mesh position={[0, yBase + floorH, 0]} material={slabMat} castShadow receiveShadow>
                    <boxGeometry args={[w + 0.15, 0.24, d + 0.15]} />
                  </mesh>
                )}

                {/* STAGE 3+: Exterior Back/Side Precast Walls & Interior Partitions */}
                {wingStage >= 3 && (
                  <group>
                    {/* Solid rear architectural shear wall */}
                    <mesh
                      position={[0, yBase + floorH / 2, -d * 0.47]}
                      material={wingStage >= 5 ? mats.smoothConcrete : mats.rawConcrete}
                      castShadow
                      receiveShadow
                    >
                      <boxGeometry args={[w, floorH - 0.1, 0.18]} />
                    </mesh>
                    {/* Interior room partition divider */}
                    <mesh
                      position={[-w * 0.12, yBase + floorH / 2, 0]}
                      material={mats.rawConcrete}
                      castShadow
                    >
                      <boxGeometry args={[0.12, floorH - 0.15, d * 0.65]} />
                    </mesh>
                    {/* Window mullions */}
                    {[-w * 0.22, w * 0.22].map((mx, mi) => (
                      <mesh key={mi} position={[mx, yBase + floorH / 2, d * 0.48]} material={mats.darkSteel}>
                        <boxGeometry args={[0.08, floorH - 0.1, 0.08]} />
                      </mesh>
                    ))}
                  </group>
                )}

                {/* STAGE 4+: Technical Infrastructure (Conduits, Lighting Strips, Wing-Specific Tech) */}
                {wingStage >= 4 && (
                  <group>
                    {/* Recessed wing-colored telemetry light bar along floor fascia */}
                    <mesh position={[0, yBase + floorH - 0.06, d * 0.5 + 0.04]}>
                      <boxGeometry args={[w * 0.92, 0.09, 0.06]} />
                      <meshStandardMaterial
                        color={accentColor}
                        emissive={accentColor}
                        emissiveIntensity={isTwilight || wingStage >= 6 ? 1.5 : 0.85}
                      />
                    </mesh>
                    {/* Electrical/network copper conduit */}
                    <mesh position={[w * 0.46, yBase + floorH / 2, -d * 0.35]} material={mats.copperConduit}>
                      <cylinderGeometry args={[0.05, 0.05, floorH, 8]} />
                    </mesh>
                  </group>
                )}

                {/* STAGE 5+: Reflective Architectural Curtain-Wall Glass */}
                {wingStage >= 5 && (
                  <group>
                    {/* Front glazing */}
                    <mesh position={[0, yBase + floorH / 2, d * 0.47]}>
                      <boxGeometry args={[w - 0.2, floorH - 0.2, 0.06]} />
                      <meshPhysicalMaterial
                        color={isTwilight ? '#1e293b' : '#93c5fd'}
                        roughness={0.08}
                        metalness={0.2}
                        transparent
                        opacity={interiorCutaway ? 0.12 : 0.34}
                      />
                    </mesh>
                    {/* Side glazing */}
                    {[-w * 0.48, w * 0.48].map((sx, si) => (
                      <mesh key={si} position={[sx, yBase + floorH / 2, 0]}>
                        <boxGeometry args={[0.06, floorH - 0.2, d - 0.2]} />
                        <meshPhysicalMaterial
                          color={isTwilight ? '#1e293b' : '#93c5fd'}
                          roughness={0.08}
                          metalness={0.2}
                          transparent
                          opacity={interiorCutaway ? 0.1 : 0.3}
                        />
                      </mesh>
                    ))}
                  </group>
                )}

                {/* STAGE 6+: Wing-Specific Furnished Interiors (Workstations, Neural Core, Server Racks, Conference) */}
                {wingStage >= 6 && fl === 0 && (
                  <group position={[0, yBase + 0.12, 0]}>
                    {wingId === 'sde' &&
                      [-1.6, 0, 1.6].map((dx, i) => (
                        <group key={i} position={[dx, 0, 0.4]}>
                          <mesh position={[0, 0.42, 0]} material={mats.darkSteel} castShadow>
                            <boxGeometry args={[1.1, 0.08, 0.65]} />
                          </mesh>
                          <mesh position={[0, 0.72, -0.18]}>
                            <boxGeometry args={[0.8, 0.42, 0.05]} />
                            <meshStandardMaterial color="#60a5fa" emissive="#3b82f6" emissiveIntensity={1.1} />
                          </mesh>
                        </group>
                      ))}

                    {wingId === 'ai' && (
                      <group position={[0.4, 0.9, 0]}>
                        <mesh ref={pulseRef}>
                          <octahedronGeometry args={[0.68, 0]} />
                          <meshStandardMaterial
                            color="#a78bfa"
                            emissive="#8b5cf6"
                            emissiveIntensity={1.6}
                            wireframe
                          />
                        </mesh>
                        <mesh position={[0, -0.7, 0]} material={mats.darkSteel}>
                          <cylinderGeometry args={[1.1, 1.3, 0.25, 16]} />
                        </mesh>
                      </group>
                    )}

                    {wingId === 'mlops' &&
                      [-1.4, -0.5, 0.5, 1.4].map((rx, i) => (
                        <group key={i} position={[rx, 0.9, -0.2]}>
                          <mesh material={mats.darkSteel} castShadow>
                            <boxGeometry args={[0.62, 1.7, 0.95]} />
                          </mesh>
                          <mesh position={[0, 0.25, 0.49]}>
                            <planeGeometry args={[0.42, 1.2]} />
                            <meshStandardMaterial color="#06b6d4" emissive="#06b6d4" emissiveIntensity={1.4} />
                          </mesh>
                        </group>
                      ))}

                    {wingId === 'customer' && (
                      <group position={[0.2, 0, 0.2]}>
                        {/* Executive presentation wall + curved table */}
                        <mesh position={[0, 0.48, 0.3]} material={mats.smoothConcrete}>
                          <cylinderGeometry args={[1.4, 1.4, 0.1, 20]} />
                        </mesh>
                        <mesh position={[0, 1.15, -1.6]}>
                          <boxGeometry args={[3.4, 1.3, 0.08]} />
                          <meshStandardMaterial color="#fbbf24" emissive="#d97706" emissiveIntensity={0.85} />
                        </mesh>
                      </group>
                    )}

                    {wingId === 'architecture' && (
                      <group position={[0.2, 0.5, 0]}>
                        <mesh material={mats.darkSteel}>
                          <boxGeometry args={[2.6, 0.12, 1.4]} />
                        </mesh>
                        <mesh position={[0, 0.52, 0]}>
                          <boxGeometry args={[1.8, 0.6, 0.9]} />
                          <meshStandardMaterial color="#818cf8" emissive="#6366f1" emissiveIntensity={1.2} wireframe />
                        </mesh>
                      </group>
                    )}

                    {wingId === 'consulting' && (
                      <group position={[0, 0.45, 0]}>
                        <mesh material={mats.darkSteel}>
                          <boxGeometry args={[2.8, 0.1, 1.2]} />
                        </mesh>
                        <mesh position={[0, 0.9, -1.55]}>
                          <boxGeometry args={[3.0, 1.1, 0.07]} />
                          <meshStandardMaterial color="#34d399" emissive="#10b981" emissiveIntensity={0.95} />
                        </mesh>
                      </group>
                    )}
                  </group>
                )}
              </group>
            );
          })}

          {/* MLOps Rooftop Cooling Units (Stage 4+) */}
          {wingId === 'mlops' && wingStage >= 4 && !interiorCutaway && (
            <group position={[0, 0.55 + maxVisibleFloor * floorH, 0]}>
              {[-1.3, 0, 1.3].map((x, idx) => (
                <mesh key={idx} position={[x, 0.35, 0]} material={mats.darkSteel} castShadow>
                  <cylinderGeometry args={[0.52, 0.58, 0.7, 12]} />
                </mesh>
              ))}
            </group>
          )}
        </group>
      )}

      {/* Pure WebGL Floating Wing Identifier on Hover or Selection (Zero DOM portal unmount issues) */}
      {(hovered || selected) && (
        <Billboard position={[0, Math.max(2.6, (wingStage >= 2 ? totalH : 1.5) + 1.3), 0]}>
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
            {`${progressPct}% Mastery`}
          </Text>
        </Billboard>
      )}
    </group>
  );
}

// Central FDE Core Atrium, Skybridges, Certification Monoliths & Stage 7 Crowned Command Spire
function CentralCoreAtrium({
  activeStage,
  certsPassed,
  selected,
  onSelect,
  interiorCutaway,
  showBlueprintGhost,
  mats,
  isTwilight,
}: {
  activeStage: number;
  certsPassed: number;
  selected: boolean;
  onSelect: () => void;
  interiorCutaway: boolean;
  showBlueprintGhost: boolean;
  mats: ReturnType<typeof useArchMaterials>;
  isTwilight: boolean;
}) {
  const [hovered, setHovered] = useState(false);
  const spireRingRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (spireRingRef.current) {
      spireRingRef.current.rotation.z = clock.getElapsedTime() * 0.45;
      spireRingRef.current.rotation.x = Math.PI / 2 + Math.sin(clock.getElapsedTime() * 0.3) * 0.12;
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
      {/* Central Survey Circle */}
      <mesh position={[0, 0.11, 0]} receiveShadow>
        <cylinderGeometry args={[4.6, 4.8, 0.08, 32]} />
        <meshStandardMaterial
          color={selected || hovered ? '#3b82f6' : '#252e3d'}
          emissive={selected || hovered ? '#3b82f6' : '#000000'}
          emissiveIntensity={selected ? 0.45 : hovered ? 0.22 : 0}
          roughness={0.75}
        />
      </mesh>

      {/* Blueprint Ghost for Central Tower */}
      {showBlueprintGhost && activeStage < 7 && (
        <mesh position={[0, 5.2, 0]} material={mats.blueprintWire}>
          <cylinderGeometry args={[3.8, 4.1, 10.4, 8]} />
        </mesh>
      )}

      {/* Stage 1+: Central Excavated Foundation Mat & Rebar Ring */}
      {activeStage >= 1 && (
        <group>
          <mesh position={[0, 0.3, 0]} material={mats.rawConcrete} castShadow receiveShadow>
            <cylinderGeometry args={[4.3, 4.5, 0.42, 8]} />
          </mesh>
          {activeStage === 1 &&
            Array.from({ length: 8 }).map((_, i) => {
              const ang = (i / 8) * Math.PI * 2;
              return (
                <mesh
                  key={i}
                  position={[Math.cos(ang) * 3.4, 1.15, Math.sin(ang) * 3.4]}
                  material={mats.rebarSteel}
                >
                  <cylinderGeometry args={[0.07, 0.07, 1.4, 6]} />
                </mesh>
              );
            })}
        </group>
      )}

      {/* Stage 2+: Central Octagonal Atrium Columns, Floors & Helical Core Shaft */}
      {activeStage >= 2 && (
        <group>
          {/* Central vertical structural elevator/stair core */}
          <mesh position={[0, 4.4, 0]} material={activeStage >= 5 ? mats.smoothConcrete : mats.rawConcrete} castShadow>
            <cylinderGeometry args={[1.05, 1.15, 8.2, 8]} />
          </mesh>

          {/* 8 Perimeter Structural Columns */}
          {Array.from({ length: 8 }).map((_, i) => {
            const ang = (i / 8) * Math.PI * 2;
            return (
              <mesh
                key={i}
                position={[Math.cos(ang) * 3.7, 4.2, Math.sin(ang) * 3.7]}
                material={activeStage >= 5 ? mats.smoothConcrete : mats.rawConcrete}
                castShadow
              >
                <boxGeometry args={[0.32, 8.0, 0.32]} />
              </mesh>
            );
          })}

          {/* 3 Concrete Atrium Floor Rings */}
          {[2.8, 5.5, 8.2].map((y, idx) => {
            if (interiorCutaway && idx === 2) return null;
            return (
              <mesh
                key={idx}
                position={[0, y, 0]}
                material={activeStage >= 5 ? mats.smoothConcrete : mats.rawConcrete}
                castShadow
                receiveShadow
              >
                <cylinderGeometry args={[4.1, 4.1, 0.28, 8]} />
              </mesh>
            );
          })}
        </group>
      )}

      {/* Stage 3+: Interconnecting Skybridges linking Core to the 6 Competency Wings */}
      {activeStage >= 3 && (
        <group>
          {(Object.keys(WING_LAYOUT) as WingId[]).map((wid) => {
            const target = WING_LAYOUT[wid].pos;
            const len = Math.hypot(target[0], target[2]) - 4.4;
            const angle = Math.atan2(target[0], target[2]);
            const midX = (target[0] / Math.hypot(target[0], target[2])) * (len / 2 + 2.8);
            const midZ = (target[2] / Math.hypot(target[0], target[2])) * (len / 2 + 2.8);
            return (
              <mesh
                key={wid}
                position={[midX, 3.1, midZ]}
                rotation={[0, angle, 0]}
                material={activeStage >= 5 ? mats.darkSteel : mats.rawConcrete}
                castShadow
              >
                <boxGeometry args={[1.15, 0.65, Math.max(1.2, len)]} />
              </mesh>
            );
          })}
        </group>
      )}

      {/* Stage 4+: Central Technical Infrastructure Core Light Ring */}
      {activeStage >= 4 && (
        <group>
          {[2.96, 5.66, 8.36].map((y, idx) => (
            <mesh key={idx} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[4.12, 0.06, 8, 32]} />
              <meshStandardMaterial
                color="#60a5fa"
                emissive="#3b82f6"
                emissiveIntensity={isTwilight || activeStage >= 6 ? 1.6 : 0.9}
              />
            </mesh>
          ))}
        </group>
      )}

      {/* Stage 5+: Central Glass Curtain Wall Cylinder */}
      {activeStage >= 5 && (
        <mesh position={[0, 4.4, 0]}>
          <cylinderGeometry args={[3.95, 4.02, 7.8, 8, 1, true]} />
          <meshPhysicalMaterial
            color={isTwilight ? '#1e293b' : '#bae6fd'}
            roughness={0.07}
            metalness={0.22}
            transparent
            opacity={interiorCutaway ? 0.1 : 0.32}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}

      {/* Stage 6+: Physical Atrium Certification Achievement Monoliths */}
      {(activeStage >= 6 || certsPassed > 0) && activeStage >= 2 && (
        <group position={[0, 0.55, 0]}>
          {Array.from({ length: Math.min(8, Math.max(certsPassed, activeStage >= 6 ? 4 : 0)) }).map((_, i) => {
            const ang = (i / 8) * Math.PI * 2 + 0.4;
            const lit = i < certsPassed;
            return (
              <mesh key={i} position={[Math.cos(ang) * 2.5, 0.85, Math.sin(ang) * 2.5]}>
                <boxGeometry args={[0.32, 1.5, 0.12]} />
                <meshStandardMaterial
                  color={lit ? '#fbbf24' : '#334155'}
                  emissive={lit ? '#f59e0b' : '#000000'}
                  emissiveIntensity={lit ? 1.4 : 0}
                  metalness={0.7}
                  roughness={0.2}
                />
              </mesh>
            );
          })}
        </group>
      )}

      {/* STAGE 7: Crowned FDE Command Spire & Orbital Telemetry Ring */}
      {activeStage >= 7 && (
        <group position={[0, 8.4, 0]}>
          <mesh position={[0, 1.5, 0]} material={mats.darkSteel} castShadow>
            <cylinderGeometry args={[1.4, 2.8, 2.8, 8]} />
          </mesh>
          <mesh position={[0, 4.6, 0]}>
            <coneGeometry args={[0.32, 4.4, 8]} />
            <meshStandardMaterial color="#e0f2fe" emissive="#60a5fa" emissiveIntensity={1.8} metalness={0.85} roughness={0.15} />
          </mesh>
          <mesh ref={spireRingRef} position={[0, 3.2, 0]}>
            <torusGeometry args={[2.5, 0.08, 12, 48]} />
            <meshStandardMaterial color="#a78bfa" emissive="#8b5cf6" emissiveIntensity={1.9} />
          </mesh>
        </group>
      )}

      {(hovered || selected) && (
        <Billboard position={[0, activeStage >= 7 ? 14.0 : activeStage >= 2 ? 9.8 : 2.9, 0]}>
          <mesh position={[0, 0, -0.02]}>
            <planeGeometry args={[4.9, 1.35]} />
            <meshBasicMaterial color="#0e131c" transparent opacity={0.9} />
          </mesh>
          <mesh position={[0, 0.65, -0.01]}>
            <planeGeometry args={[4.9, 0.06]} />
            <meshBasicMaterial color="#3b82f6" />
          </mesh>
          <Text position={[0, 0.34, 0]} fontSize={0.2} color="#60a5fa" anchorX="center" anchorY="middle">
            {`CENTRAL CORE  //  STAGE ${activeStage}/7`}
          </Text>
          <Text position={[0, -0.02, 0]} fontSize={0.28} color="#ffffff" anchorX="center" anchorY="middle">
            FDE Headquarters Atrium
          </Text>
          <Text position={[0, -0.38, 0]} fontSize={0.2} color="#94a3b8" anchorX="center" anchorY="middle">
            {`${certsPassed} Verified Pro Certs`}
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
  isTwilight,
}) => {
  const mats = useArchMaterials(isTwilight);
  const isPreview = blueprintStageOverride !== null;
  const effectiveGlobalStage = isPreview ? blueprintStageOverride : evaluation.currentStage;
  const showBlueprintGhost = isPreview;

  return (
    <group>
      <ConstructionSiteProps activeStage={effectiveGlobalStage} mats={mats} />
      <TowerCrane activeStage={effectiveGlobalStage} mats={mats} />

      <CentralCoreAtrium
        activeStage={effectiveGlobalStage}
        certsPassed={evaluation.totals.certsPassed}
        selected={selectedTarget === 'core'}
        onSelect={() => onSelectTarget('core')}
        interiorCutaway={interiorCutaway}
        showBlueprintGhost={showBlueprintGhost}
        mats={mats}
        isTwilight={isTwilight}
      />

      {(Object.keys(WING_LAYOUT) as WingId[]).map((wingId) => {
        const metrics = evaluation.wingMetrics[wingId];
        // Each wing reflects its own actual progress; if overall stage is ahead on shared foundations, reflect min foundation
        const realWingStage = Math.max(metrics.wingStage, evaluation.currentStage >= 1 ? 1 : 0);
        const wingStage = isPreview ? blueprintStageOverride : realWingStage;
        return (
          <CompetencyWingMesh
            key={wingId}
            wingId={wingId}
            wingStage={wingStage}
            progressPct={metrics.weightedProgress}
            selected={selectedTarget === wingId}
            onSelect={() => onSelectTarget(wingId)}
            interiorCutaway={interiorCutaway}
            activeFloor={activeFloor}
            showBlueprintGhost={showBlueprintGhost}
            mats={mats}
            isTwilight={isTwilight}
          />
        );
      })}
    </group>
  );
};

export const CAMERA_PRESETS: Record<
  InspectTarget | 'aerial' | 'ground',
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  aerial: { pos: [20, 17.5, 27], target: [-2.5, 1.8, 0.5] },
  ground: { pos: [0, 3.2, 23.5], target: [0, 2.6, 0] },
  core: { pos: [8.5, 8.5, 11.5], target: [0, 4.0, 0] },
  sde: { pos: [-17.5, 8.5, -13.0], target: [-9.2, 3.2, -5.2] },
  ai: { pos: [17.5, 8.8, -13.0], target: [9.2, 3.4, -5.2] },
  customer: { pos: [-16.0, 7.2, 14.5], target: [-8.8, 2.4, 6.2] },
  mlops: { pos: [18.5, 7.2, 9.2], target: [10.4, 2.4, 2.2] },
  architecture: { pos: [-19.2, 8.5, 7.0], target: [-10.4, 3.4, 1.2] },
  consulting: { pos: [15.5, 7.2, 15.2], target: [8.4, 2.5, 7.0] },
};
