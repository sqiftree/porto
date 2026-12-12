"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import lighting from "./lighting.json";
import {
  BLUE_MEDALLIONS,
  CASTLE_WALLS,
  CHAMBERS,
  ChamberDef,
  MedallionDef,
} from "@/data/world";
import {
  getBlueprintTexture,
  getCobbleTextures,
  getColumnTextures,
  getCrimsonCarpetTextures,
  getDarkWoodTextures,
  getMarbleFloorTextures,
  getSnowCourtyardTextures,
  getStainedGlassTexture,
  getStoneWallTextures,
  getTelemetryScreenTexture,
} from "./textures";

interface CastleArchitectureProps {
  playerPosRef: React.MutableRefObject<THREE.Vector3>;
  discoveredChambers: string[];
  brokenMedallions: string[];
  labyrinthSolved: boolean;
  cinematicActive: boolean;
  onSelectChamber: (chamber: ChamberDef) => void;
  onShatterMedallion: (medallion: MedallionDef) => void;
}

export function CastleArchitecture({
  playerPosRef,
  discoveredChambers,
  brokenMedallions,
  labyrinthSolved,
  cinematicActive,
  onSelectChamber,
  onShatterMedallion,
}: CastleArchitectureProps) {
  const leftDoorRef = useRef<THREE.Group>(null);
  const rightDoorRef = useRef<THREE.Group>(null);
  const uavRef = useRef<THREE.Group>(null);
  const propRef = useRef<THREE.Mesh>(null);
  const fireLightRef = useRef<THREE.PointLight>(null);
  const fireFlameRef = useRef<THREE.Mesh>(null);
  const chandelierRef = useRef<THREE.Group>(null);
  const beaconsRef = useRef<THREE.Group>(null);
  const medallionsRef = useRef<THREE.Group>(null);

  const [heroTex, setHeroTex] = useState<THREE.Texture | null>(null);

  // Load generated castle artwork safely for the Main Hall grand oil painting
  useEffect(() => {
    let active = true;
    let loaded: THREE.Texture | null = null;
    const loader = new THREE.TextureLoader();
    loader.load(
      "/castle-village-hero.png",
      (tex) => {
        if (!active) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        loaded = tex;
        setHeroTex(tex);
      },
      undefined,
      () => {
        // Fallback gracefully if asset fails
      }
    );
    return () => {
      active = false;
      loaded?.dispose();
    };
  }, []);

  // Procedural PBR texture sets
  const textures = useMemo(() => {
    return {
      stone: getStoneWallTextures(3, 2),
      column: getColumnTextures(),
      snow: getSnowCourtyardTextures(8, 8),
      cobble: getCobbleTextures(1, 9),
      marble: getMarbleFloorTextures(7, 5),
      carpet: getCrimsonCarpetTextures(),
      wood: getDarkWoodTextures(2, 2),
      stainedGlass: getStainedGlassTexture(),
      gcsScreen: getTelemetryScreenTexture(),
      blueprint: getBlueprintTexture(),
    };
  }, []);

  // Static pine tree positions flanking the snowy approach
  const pineTrees = useMemo(
    () => [
      [-8.5, 0, 17],
      [-12.5, 0, 19.5],
      [-6.5, 0, 21.5],
      [-14.5, 0, 12],
      [-14.5, 0, 4],
      [8.5, 0, 17],
      [12.5, 0, 19.5],
      [6.5, 0, 21.5],
      [14.5, 0, 12],
      [14.5, 0, 4],
    ],
    []
  );

  // Lantern posts along approach & courtyard
  const lanterns = useMemo(
    () => [
      [-2.8, 19],
      [2.8, 19],
      [-2.8, 12.5],
      [2.8, 12.5],
      [-3.2, 4.5],
      [3.2, 4.5],
    ],
    []
  );

  useFrame(({ clock }, dt) => {
    const t = clock.elapsedTime;
    const clamped = Math.min(dt, 0.05);

    // 1. Grand Castle Iron/Oak Doors open automatically when approaching z < 6.8 or during cinematic
    const distToGate = Math.abs(playerPosRef.current.z);
    const shouldOpen =
      cinematicActive || (distToGate < 6.5 && Math.abs(playerPosRef.current.x) < 4.5);
    const targetAngle = shouldOpen ? 1.38 : 0;

    if (leftDoorRef.current && rightDoorRef.current) {
      leftDoorRef.current.rotation.y = THREE.MathUtils.lerp(
        leftDoorRef.current.rotation.y,
        -targetAngle,
        clamped * 3.5
      );
      rightDoorRef.current.rotation.y = THREE.MathUtils.lerp(
        rightDoorRef.current.rotation.y,
        targetAngle,
        clamped * 3.5
      );
    }

    // 2. Narash BUV UAV subtle hover & spinning pusher propeller
    if (uavRef.current) {
      uavRef.current.position.y = 2.55 + Math.sin(t * 1.4) * 0.05;
      uavRef.current.rotation.z = Math.sin(t * 0.7) * 0.04;
    }
    if (propRef.current) {
      propRef.current.rotation.z += clamped * 28;
    }

    // 3. Fireplace dynamic flicker
    if (fireLightRef.current) {
      fireLightRef.current.intensity = 13 + Math.sin(t * 11) * 1.8 + Math.cos(t * 17) * 1.0;
    }
    if (fireFlameRef.current) {
      const s = 1 + Math.sin(t * 13) * 0.12;
      fireFlameRef.current.scale.set(1, s, 1);
    }

    // 4. Grand Chandelier subtle sway
    if (chandelierRef.current) {
      chandelierRef.current.rotation.y = Math.sin(t * 0.25) * 0.04;
    }

    // 5. Chamber diamond beacons spin & float
    if (beaconsRef.current) {
      beaconsRef.current.children.forEach((child, idx) => {
        child.rotation.y = t * 1.3 + idx * 0.6;
        child.position.y = 2.25 + Math.sin(t * 2.2 + idx) * 0.1;
      });
    }

    // 6. Blue Medallions spin
    if (medallionsRef.current) {
      medallionsRef.current.children.forEach((child, idx) => {
        child.rotation.y = t * 2.1 + idx;
      });
    }
  });

  return (
    <group>
      {/* ─── EXTERIOR TERRAIN & SNOWY APPROACH ───────────────────────────── */}
      <mesh
        rotation-x={-Math.PI / 2}
        position={[0, -0.02, 12]}
        receiveShadow
      >
        <planeGeometry args={[68, 36]} />
        <meshStandardMaterial
          color="#E9F0F8"
          map={textures.snow?.map || null}
          bumpMap={textures.snow?.bumpMap || null}
          bumpScale={0.08}
          roughness={0.88}
        />
      </mesh>

      {/* Cobblestone Approach Road */}
      {/* Approach road stops at the facade threshold (z = 0.2): it used to run to
          z = -0.5, i.e. 6 mm above the hall floor, which both poked cobbles into the
          doorway and z-fought the marble at grazing angles. */}
      <mesh
        rotation-x={-Math.PI / 2}
        position={[0, 0.045, 11.8]}
        receiveShadow
      >
        <planeGeometry args={[4.4, 23.2]} />
        <meshStandardMaterial
          color="#E8ECF2"
          map={textures.cobble?.map || null}
          bumpMap={textures.cobble?.bumpMap || null}
          bumpScale={0.07}
          roughness={0.78}
        />
      </mesh>

      {/* Courtyard Stone Plaza */}
      <mesh
        rotation-x={-Math.PI / 2}
        position={[0, 0.03, 7.5]}
        receiveShadow
      >
        <planeGeometry args={[21.5, 14.5]} />
        <meshStandardMaterial
          color="#DCE2EA"
          map={textures.cobble?.map || null}
          bumpMap={textures.cobble?.bumpMap || null}
          bumpScale={0.05}
          roughness={0.82}
        />
      </mesh>

      {/* Snow-Dusted Pine Trees */}
      {pineTrees.map((pos, idx) => (
        <group key={`pine-${idx}`} position={pos as [number, number, number]}>
          <mesh position={[0, 1.0, 0]} castShadow>
            <cylinderGeometry args={[0.18, 0.28, 2.0, 7]} />
            <meshStandardMaterial color="#231914" roughness={0.95} />
          </mesh>
          <mesh position={[0, 2.6, 0]} castShadow>
            <coneGeometry args={[1.45, 2.6, 7]} />
            <meshStandardMaterial color="#182724" roughness={0.9} />
          </mesh>
          <mesh position={[0, 4.1, 0]} castShadow>
            <coneGeometry args={[1.1, 2.2, 7]} />
            <meshStandardMaterial color="#213330" roughness={0.85} />
          </mesh>
          <mesh position={[0, 5.2, 0]} castShadow>
            <coneGeometry args={[0.68, 1.5, 7]} />
            <meshStandardMaterial color="#9BB0C4" roughness={0.85} />
          </mesh>
        </group>
      ))}

      {/* Wrought-Iron Approach & Courtyard Lantern Posts */}
      {lanterns.map(([lx, lz], idx) => (
        <group key={`lantern-${idx}`} position={[lx, 0, lz]}>
          <mesh position={[0, 1.5, 0]} castShadow>
            <cylinderGeometry args={[0.06, 0.1, 3.0, 8]} />
            <meshStandardMaterial color="#141820" metalness={0.75} roughness={0.4} />
          </mesh>
          <mesh position={[0, 3.1, 0]}>
            <octahedronGeometry args={[0.22, 0]} />
            <meshStandardMaterial
              color="#FFC778"
              emissive="#FFAD4F"
              emissiveIntensity={2.6}
              roughness={0.2}
            />
          </mesh>
          <pointLight
            position={[0, 3.05, 0]}
            color="#FFA94D"
            intensity={idx >= 2 ? 9 : 7}
            distance={15}
            decay={1.8}
          />
        </group>
      ))}

      {/* Courtyard Frozen Fountain */}
      <group position={[-5.4, 0, 7.5]}>
        <mesh position={[0, 0.35, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[1.8, 2.0, 0.7, 12]} />
          <meshStandardMaterial
            color="#E4E7EC"
            map={textures.stone?.map || null}
            roughness={0.8}
          />
        </mesh>
        {/* Frozen Ice Basin */}
        <mesh position={[0, 0.66, 0]} rotation-x={-Math.PI / 2}>
          <circleGeometry args={[1.55, 16]} />
          <meshStandardMaterial color="#BBD8F2" roughness={0.18} metalness={0.25} />
        </mesh>
        {/* Center Spire */}
        <mesh position={[0, 1.3, 0]} castShadow>
          <cylinderGeometry args={[0.25, 0.45, 1.6, 8]} />
          <meshStandardMaterial color="#D8DCE4" roughness={0.75} />
        </mesh>
      </group>

      {/* Outer Gate Stone Archway (z = 15) */}
      <group position={[0, 0, 15]}>
        <mesh position={[-2.5, 2.4, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.1, 4.8, 1.1]} />
          <meshStandardMaterial color="#FFFFFF" map={textures.stone?.map || null} roughness={0.85} />
        </mesh>
        <mesh position={[2.5, 2.4, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.1, 4.8, 1.1]} />
          <meshStandardMaterial color="#FFFFFF" map={textures.stone?.map || null} roughness={0.85} />
        </mesh>
        <mesh position={[0, 4.7, 0]} castShadow>
          <boxGeometry args={[6.4, 1.1, 1.2]} />
          <meshStandardMaterial color="#FFFFFF" map={textures.stone?.map || null} roughness={0.85} />
        </mesh>
        {/* Heraldic roundel on the lintel face: iron disc, gilt ring, crimson boss */}
        <mesh position={[0, 4.72, 0.61]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.44, 0.44, 0.06, 24]} />
          <meshStandardMaterial color="#1B1F26" metalness={0.85} roughness={0.38} />
        </mesh>
        <mesh position={[0, 4.72, 0.65]}>
          <torusGeometry args={[0.36, 0.05, 8, 24]} />
          <meshStandardMaterial color="#B8964E" metalness={0.9} roughness={0.24} />
        </mesh>
        <mesh position={[0, 4.72, 0.66]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.19, 0.19, 0.04, 16]} />
          <meshStandardMaterial color="#6D131A" roughness={0.7} />
        </mesh>
        {/* Stepped plinth blocks at each pier foot, dusted with snow: footprint stays clear of the walkway */}
        {[-2.5, 2.5].map((bx) => (
          <group key={`gate-plinth-${bx}`} position={[bx, 0, 0]}>
            <mesh position={[0, 0.12, 0]} castShadow receiveShadow>
              <boxGeometry args={[1.28, 0.24, 1.26]} />
              <meshStandardMaterial
                color="#E6E2D8"
                map={textures.stone?.map || null}
                bumpMap={textures.stone?.bumpMap || null}
                bumpScale={0.05}
                roughness={0.88}
              />
            </mesh>
            <mesh position={[0, 0.32, 0]} castShadow receiveShadow>
              <boxGeometry args={[1.18, 0.16, 1.16]} />
              <meshStandardMaterial
                color="#F2EEE6"
                map={textures.stone?.map || null}
                roughness={0.85}
              />
            </mesh>
            <mesh position={[0, 0.41, 0]} receiveShadow>
              <boxGeometry args={[1.2, 0.03, 1.18]} />
              <meshStandardMaterial color="#C9D6E6" roughness={0.95} metalness={0.02} />
            </mesh>
          </group>
        ))}
        {/* Crimson Banner Flags: hung proud of the iron bands and shaft collars */}
        <mesh position={[-2.5, 3.0, 0.78]}>
          <boxGeometry args={[0.55, 1.8, 0.05]} />
          <meshStandardMaterial color="#6D131A" roughness={0.8} />
        </mesh>
        <mesh position={[2.5, 3.0, 0.78]}>
          <boxGeometry args={[0.55, 1.8, 0.05]} />
          <meshStandardMaterial color="#6D131A" roughness={0.8} />
        </mesh>

        {/* Forged-iron reinforcing bands: cool metal against warm stone, kept at pillar width so the path stays clear */}
        {[1.0, 2.42, 3.72].map((by) =>
          [-2.5, 2.5].map((bx) => (
            <group key={`gate-band-${bx}-${by}`} position={[bx, by, 0]}>
              <mesh castShadow receiveShadow>
                <boxGeometry args={[1.16, 0.16, 1.34]} />
                <meshStandardMaterial
                  color="#1B1F26"
                  metalness={0.9}
                  roughness={0.34}
                  bumpMap={textures.stone?.bumpMap || null}
                  bumpScale={0.02}
                />
              </mesh>
              {/* Rivet heads along the band face */}
              {[-0.34, 0, 0.34].map((rx) => (
                <mesh key={`rivet-${rx}`} position={[rx, 0, 0.68]} castShadow>
                  <sphereGeometry args={[0.045, 8, 8]} />
                  <meshStandardMaterial color="#C8A252" metalness={0.9} roughness={0.24} />
                </mesh>
              ))}
            </group>
          ))
        )}

        {/* Clustered gothic shafts on the outer pillar faces (pale limestone vs. dark hammered iron collars) */}
        {[-2.5, 2.5].map((bx) =>
          [-0.32, 0, 0.32].map((ox, si) => (
            <group key={`gate-shaft-${bx}-${si}`} position={[bx + ox, 2.4, 0.58]}>
              <mesh castShadow receiveShadow>
                <cylinderGeometry args={[0.085, 0.095, 4.4, 6]} />
                <meshStandardMaterial
                  color="#F4EFE4"
                  map={textures.stone?.map || null}
                  roughness={0.82}
                />
              </mesh>
              <mesh position={[0, 1.55, 0]}>
                <cylinderGeometry args={[0.13, 0.13, 0.12, 6]} />
                <meshStandardMaterial color="#C8A252" metalness={0.85} roughness={0.28} />
              </mesh>
            </group>
          ))
        )}

        {/* Moulded pointed arch: two voussoir braces meeting at a shared apex (y=6.7), plus a raised
            hood-mould riding just outside them. Both spring from the lintel top, clear of the opening. */}
        {[
          { a: 1.95, b: 1.45, t: 0.34, depth: 1.0, n: 0, len: 2.5, c: "#E9E4D8" },
          { a: 1.95, b: 1.45, t: 0.16, depth: 1.04, n: 0.24, len: 3.05, c: "#F7F2E6" },
        ].map((band, bi) =>
          [1, -1].map((dir) => {
            const ang = Math.atan2(band.b, band.a);
            const nx = dir * band.n * Math.sin(ang);
            const ny = band.n * Math.cos(ang);
            return (
              <mesh
                key={`gate-ogive-${bi}-${dir}`}
                position={[dir * (band.a / 2) + nx, 5.25 + band.b / 2 + ny, 0]}
                rotation={[0, 0, -dir * ang]}
                castShadow
                receiveShadow
              >
                <boxGeometry args={[band.len, band.t, band.depth]} />
                <meshStandardMaterial
                  color={band.c}
                  map={textures.stone?.map || null}
                  bumpMap={textures.stone?.bumpMap || null}
                  bumpScale={0.07}
                  roughness={0.84}
                  metalness={0.06}
                />
              </mesh>
            );
          })
        )}

        {/* Carved keystone boss wedging the arch apex shut, pinned by a gilt crown and iron tie */}
        <mesh position={[0, 6.82, 0.02]} castShadow receiveShadow>
          <boxGeometry args={[0.44, 0.84, 0.42]} />
          <meshStandardMaterial
            color="#EDE8DC"
            map={textures.stone?.map || null}
            bumpMap={textures.stone?.bumpMap || null}
            bumpScale={0.09}
            roughness={0.8}
            metalness={0.1}
          />
        </mesh>
        <mesh position={[0, 7.28, 0.03]} castShadow>
          <boxGeometry args={[0.62, 0.12, 0.46]} />
          <meshStandardMaterial color="#B8964E" metalness={0.88} roughness={0.26} />
        </mesh>
        <mesh position={[0, 6.58, 0.03]}>
          <boxGeometry args={[0.24, 0.28, 0.44]} />
          <meshStandardMaterial color="#1B1F26" metalness={0.92} roughness={0.3} />
        </mesh>

        {/* Corner pinnacles crowning the lintel ends: dark slate with a gilt finial */}
        {[-2.95, 2.95].map((bx) => (
          <group key={`gate-pinnacle-${bx}`} position={[bx, 5.25, 0]}>
            <mesh position={[0, 0.2, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.46, 0.4, 0.5]} />
              <meshStandardMaterial
                color="#D9D6CE"
                map={textures.stone?.map || null}
                roughness={0.82}
              />
            </mesh>
            <mesh position={[0, 0.72, 0]} castShadow>
              <coneGeometry args={[0.3, 0.86, 4]} />
              <meshStandardMaterial color="#2A323F" roughness={0.68} metalness={0.2} />
            </mesh>
            <mesh position={[0, 1.24, 0]}>
              <cylinderGeometry args={[0.03, 0.05, 0.4, 6]} />
              <meshStandardMaterial color="#C8A252" metalness={0.85} roughness={0.25} />
            </mesh>
          </group>
        ))}

        {/* Hanging gate sconces on the pier faces: diegetic light for the threshold,
            so the entrance reads without relying on the player lantern */}
        {[-2.5, 2.5].map((sx) => (
          <group key={`gate-sconce-${sx}`} position={[sx, 0, 0.66]}>
            <mesh position={[0, 3.92, 0]}>
              <cylinderGeometry args={[0.03, 0.03, 0.62, 6]} />
              <meshStandardMaterial color="#1B1F26" metalness={0.85} roughness={0.4} />
            </mesh>
            <mesh position={[0, 3.46, 0]}>
              <octahedronGeometry args={[0.19, 0]} />
              <meshStandardMaterial
                color="#FFC778"
                emissive="#FFAD4F"
                emissiveIntensity={2.4}
                roughness={0.2}
              />
            </mesh>
            <pointLight position={[0, 3.4, 0.12]} color="#FFB264" intensity={13} distance={13} decay={1.8} />
          </group>
        ))}
      </group>

      {/* ─── TOWERING GOTHIC CASTLE FACADE & TWIN SPIRES (z = 0) ──────────── */}
      {/* Upper Facade Wall Above Grand Entrance */}
      <mesh position={[0, 6.2, 0]} castShadow receiveShadow>
        <boxGeometry args={[28.4, 5.2, 0.9]} />
        <meshStandardMaterial
          color="#FFFFFF"
          map={textures.stone?.map || null}
          bumpMap={textures.stone?.bumpMap || null}
          bumpScale={0.09}
          roughness={0.85}
        />
      </mesh>

      {/* Twin Corner Fortress Towers & Conical Slate Spires */}
      {[-14, 14].map((tx) => (
        <group key={`tower-${tx}`} position={[tx, 0, 0]}>
          <mesh position={[0, 6.5, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[2.3, 2.6, 13.0, 8]} />
            <meshStandardMaterial
              color="#FFFFFF"
              map={textures.stone?.map || null}
              bumpMap={textures.stone?.bumpMap || null}
              bumpScale={0.08}
              roughness={0.85}
            />
          </mesh>
          {/* Conical Dark Slate Roof */}
          <mesh position={[0, 15.6, 0]} castShadow>
            <coneGeometry args={[2.8, 5.6, 8]} />
            <meshStandardMaterial color="#232C3B" roughness={0.7} metalness={0.2} />
          </mesh>
          {/* Gold Spire Finial */}
          <mesh position={[0, 18.8, 0]}>
            <cylinderGeometry args={[0.04, 0.08, 1.2, 6]} />
            <meshStandardMaterial color="#C8A252" metalness={0.85} roughness={0.25} />
          </mesh>
        </group>
      ))}

      {/* Central Keep Bell Tower above Grand Hall */}
      <group position={[0, 0, -18.0]}>
        <mesh position={[0, 8.5, 0]} castShadow>
          <boxGeometry args={[7.4, 17, 4.2]} />
          <meshStandardMaterial
            color="#FFFFFF"
            map={textures.stone?.map || null}
            roughness={0.85}
          />
        </mesh>
        <mesh position={[0, 19.6, 0]} castShadow>
          <coneGeometry args={[4.4, 6.2, 4]} />
          <meshStandardMaterial color="#202836" roughness={0.72} />
        </mesh>
      </group>

      {/* Glowing Amber Gothic Stained Glass Lancet Windows on Facade.
          Placement note: the pane used to be a single plane parked EXACTLY on the
          stone surround's front face (both at world z = 0.50), i.e. a pure depth
          tie. Half of each quad lost the tie to the frame slab, which is why the
          glass looked "punctured" in wedges / speckled and the dark frame read as
          a hole through to the wall. The pane now sits in a real reveal: an opaque
          dark backing, surround bars 12 cm proud of the glass, and polygonOffset so
          no two faces can ever tie on depth again. */}
      {[-9.5, -5.2, 5.2, 9.5].map((wx, idx) => (
        <group key={`facade-win-${idx}`} position={[wx, 5.6, 0.56]}>
          {/* Opaque backing plate: the aperture can never read as see-through */}
          <mesh position={[0, 0, -0.08]}>
            <boxGeometry args={[1.52, 2.94, 0.05]} />
            <meshStandardMaterial color="#0B0E15" roughness={0.95} />
          </mesh>
          {/* Leaded glass pane, recessed 12 cm behind the surround face */}
          <mesh>
            <planeGeometry args={[1.4, 2.8]} />
            <meshStandardMaterial
              side={THREE.DoubleSide}
              map={textures.stainedGlass || null}
              emissive="#D98A3C"
              emissiveMap={textures.stainedGlass || null}
              emissiveIntensity={1.25}
              roughness={0.3}
              polygonOffset
              polygonOffsetFactor={-2}
              polygonOffsetUnits={-2}
            />
          </mesh>
          {/* Stone surround: four bars (never a slab behind the glass) */}
          {[1, -1].map((sx) => (
            <mesh key={`win-stile-${sx}`} position={[sx * 0.845, 0, 0.05]} castShadow receiveShadow>
              <boxGeometry args={[0.17, 3.2, 0.14]} />
              <meshStandardMaterial color="#3E4453" roughness={0.9} />
            </mesh>
          ))}
          <mesh position={[0, 1.525, 0.05]} castShadow receiveShadow>
            <boxGeometry args={[1.86, 0.16, 0.14]} />
            <meshStandardMaterial color="#3E4453" roughness={0.9} />
          </mesh>
          {/* Protruding sill / window ledge */}
          <mesh position={[0, -1.555, 0.1]} castShadow receiveShadow>
            <boxGeometry args={[1.98, 0.14, 0.3]} />
            <meshStandardMaterial color="#474E5E" roughness={0.88} />
          </mesh>
        </group>
      ))}

      {/* Animated Double Castle Entrance Doors (z = 0, x = -2.2..+2.2) */}
      <group position={[-2.15, 0, 0]}>
        <group ref={leftDoorRef}>
          <mesh position={[1.07, 1.85, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.1, 3.7, 0.16]} />
            <meshStandardMaterial
              color="#EADCC8"
              map={textures.wood?.map || null}
              bumpMap={textures.wood?.bumpMap || null}
              bumpScale={0.06}
              roughness={0.75}
            />
          </mesh>
          <mesh position={[1.85, 1.75, 0.12]}>
            <torusGeometry args={[0.12, 0.03, 8, 16]} />
            <meshStandardMaterial color="#C8A252" metalness={0.85} roughness={0.25} />
          </mesh>
        </group>
      </group>

      <group position={[2.15, 0, 0]}>
        <group ref={rightDoorRef}>
          <mesh position={[-1.07, 1.85, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.1, 3.7, 0.16]} />
            <meshStandardMaterial
              color="#EADCC8"
              map={textures.wood?.map || null}
              bumpMap={textures.wood?.bumpMap || null}
              bumpScale={0.06}
              roughness={0.75}
            />
          </mesh>
          <mesh position={[-1.85, 1.75, 0.12]}>
            <torusGeometry args={[0.12, 0.03, 8, 16]} />
            <meshStandardMaterial color="#C8A252" metalness={0.85} roughness={0.25} />
          </mesh>
        </group>
      </group>

      {/* ─── CASTLE INTERIOR FLOOR, CEILING, WALLS & COLUMNS ─────────────── */}
      {/* Veined Gothic Marble Floor */}
      <mesh
        rotation-x={-Math.PI / 2}
        position={[0, 0, -8]}
        receiveShadow
      >
        <planeGeometry args={[28.4, 16.4]} />
        <meshStandardMaterial
          color="#FFFFFF"
          map={textures.marble?.map || null}
          bumpMap={textures.marble?.bumpMap || null}
          bumpScale={0.03}
          roughness={0.32}
          metalness={0.18}
        />
      </mesh>

      {/* Royal Crimson Carpet Runner */}
      <mesh
        rotation-x={-Math.PI / 2}
        position={[0, 0.02, -7.2]}
        receiveShadow
      >
        <planeGeometry args={[2.6, 14.4]} />
        <meshStandardMaterial
          color="#FFFFFF"
          map={textures.carpet?.map || null}
          bumpMap={textures.carpet?.bumpMap || null}
          bumpScale={0.012}
          roughness={0.85}
        />
      </mesh>

      {/* Castle Vaulted Ceiling & Oak Beams */}
      <mesh rotation-x={Math.PI / 2} position={[0, 6.4, -8]}>
        <planeGeometry args={[28.4, 16.4]} />
        <meshStandardMaterial color="#33363F" roughness={0.92} />
      </mesh>
      {[-12, -8, -4, 0].map((bz) => (
        <mesh key={`beam-${bz}`} position={[0, 6.15, bz]}>
          <boxGeometry args={[28, 0.42, 0.35]} />
          <meshStandardMaterial
            map={textures.wood?.map || null}
            bumpMap={textures.wood?.bumpMap || null}
            bumpScale={0.012}
            roughness={0.8}
          />
        </mesh>
      ))}

      {/* AABB Structural Walls */}
      {CASTLE_WALLS.map(([cx, cz, w, d], idx) => {
        const isCourtyard = cz > 0.5;
        const height = isCourtyard ? 2.4 : 6.4;
        return (
          <group key={`wall-${idx}`}>
            <mesh position={[cx, height / 2, cz]} castShadow receiveShadow>
              <boxGeometry args={[w, height, d]} />
              <meshStandardMaterial
                color="#FFFFFF"
                map={textures.stone?.map || null}
                bumpMap={textures.stone?.bumpMap || null}
                bumpScale={0.08}
                roughness={0.86}
              />
            </mesh>
            {/* Dark stone plinth baseboard */}
            <mesh position={[cx, 0.16, cz]}>
              <boxGeometry args={[w + 0.04, 0.32, d + 0.04]} />
              <meshStandardMaterial color="#2B303C" roughness={0.7} />
            </mesh>
          </group>
        );
      })}

      {/* Wing bounce fills: broad warm pools in the side halls so every chamber is
          walkable with the lantern off, without adding shadow-casting lights */}
      <pointLight position={[-10.5, 4.4, -8]} color="#FFD8A8" intensity={lighting.wingFill} distance={14} decay={1.8} />
      <pointLight position={[10.5, 4.4, -8]} color="#FFD8A8" intensity={lighting.wingFill} distance={14} decay={1.8} />

      {/* Grand Main Hall Stone Columns */}
      {[
        [-4.2, -2.5],
        [4.2, -2.5],
        [-4.2, -8.0],
        [4.2, -8.0],
        [-4.2, -13.2],
        [4.2, -13.2],
      ].map(([cx, cz], idx) => (
        <group key={`col-${idx}`} position={[cx, 0, cz]}>
          <mesh position={[0, 0.3, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.9, 0.6, 0.9]} />
            <meshStandardMaterial color="#3C424E" roughness={0.75} />
          </mesh>
          <mesh position={[0, 3.2, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.32, 0.38, 5.4, 12]} />
            <meshStandardMaterial
              color="#F2EEE6"
              map={textures.column?.map || null}
              bumpMap={textures.column?.bumpMap || null}
              bumpScale={0.035}
              roughness={0.8}
            />
          </mesh>
          <mesh position={[0, 6.0, 0]}>
            <boxGeometry args={[0.95, 0.45, 0.95]} />
            <meshStandardMaterial color="#3C424E" roughness={0.75} />
          </mesh>
        </group>
      ))}

      {/* Grand Suspended Wrought-Iron Chandelier (Main Hall) */}
      <group ref={chandelierRef} position={[0, 4.9, -8.0]}>
        <mesh position={[0, 0.75, 0]}>
          <cylinderGeometry args={[0.04, 0.04, 1.5, 6]} />
          <meshStandardMaterial color="#181B22" metalness={0.8} />
        </mesh>
        <mesh rotation-x={Math.PI / 2}>
          <torusGeometry args={[1.35, 0.06, 8, 24]} />
          <meshStandardMaterial color="#5A4C3E" metalness={0.8} roughness={0.35} />
        </mesh>
        {Array.from({ length: 8 }).map((_, i) => {
          const ang = (i / 8) * Math.PI * 2;
          return (
            <group key={`candle-${i}`} position={[Math.cos(ang) * 1.35, 0.16, Math.sin(ang) * 1.35]}>
              <mesh>
                <cylinderGeometry args={[0.04, 0.045, 0.22, 8]} />
                <meshStandardMaterial color="#E8E0D0" roughness={0.6} />
              </mesh>
              <mesh position={[0, 0.16, 0]}>
                <sphereGeometry args={[0.045, 8, 8]} />
                <meshBasicMaterial color="#FFB84D" />
              </mesh>
            </group>
          );
        })}
        <pointLight position={[0, -0.2, 0]} color="#FFB057" intensity={lighting.chandelier} distance={22} decay={1.7} />
      </group>

      {/* Main Hall Gothic Hearth Fireplace */}
      <group position={[4.2, 0, -15.3]}>
        <mesh position={[0, 1.3, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.6, 2.6, 0.7]} />
          <meshStandardMaterial color="#FFFFFF" map={textures.stone?.map || null} roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.85, 0.2]}>
          <boxGeometry args={[1.5, 1.4, 0.4]} />
          <meshStandardMaterial color="#0A0B0F" />
        </mesh>
        <mesh ref={fireFlameRef} position={[0, 0.65, 0.22]}>
          <coneGeometry args={[0.42, 0.9, 8]} />
          <meshBasicMaterial color="#FF7A29" />
        </mesh>
        <pointLight
          ref={fireLightRef}
          position={[0, 1.1, 0.7]}
          color="#FF8C3B"
          intensity={13}
          distance={14}
          decay={2}
        />
      </group>

      {/* ─── CHAMBER 1: MAIN HALL DAIS & HERO PORTRAIT (About) ───────────── */}
      <group position={[0, 0, -14.3]}>
        {/* Raised Stone Dais */}
        <mesh position={[0, 0.2, 0.8]} receiveShadow>
          <boxGeometry args={[4.8, 0.4, 2.6]} />
          <meshStandardMaterial color="#3C424E" roughness={0.7} />
        </mesh>
        {/* Framed Castle Artwork */}
        <group position={[0, 3.0, -1.15]}>
          <mesh>
            <boxGeometry args={[3.9, 2.4, 0.12]} />
            <meshStandardMaterial color="#C8A252" metalness={0.78} roughness={0.28} />
          </mesh>
          <mesh position={[0, 0, 0.07]}>
            <planeGeometry args={[3.6, 2.1]} />
            {heroTex ? (
              <meshStandardMaterial map={heroTex} roughness={0.5} />
            ) : (
              <meshStandardMaterial color="#182030" />
            )}
          </mesh>
        </group>
        {/* Lectern Pedestal */}
        <mesh position={[0, 0.85, 1.7]} castShadow>
          <cylinderGeometry args={[0.25, 0.35, 1.0, 8]} />
          <meshStandardMaterial color="#FFFFFF" map={textures.wood?.map || null} />
        </mesh>
      </group>

      {/* ─── CHAMBER 2: CLOCKWORK OBSERVATORY (UAV & MAVLink GCS) ───────── */}
      <group position={[-11.2, 0, -12.8]}>
        {/* Curved GCS Desk */}
        <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.0, 0.08, 1.1]} />
          <meshStandardMaterial color="#FFFFFF" map={textures.wood?.map || null} />
        </mesh>
        {/* Dual MAVLink Telemetry Screens */}
        <group position={[0, 0.96, -0.2]}>
          <mesh position={[-0.65, 0, 0]} rotation-y={0.2}>
            <boxGeometry args={[1.05, 0.65, 0.05]} />
            <meshStandardMaterial color="#11151E" metalness={0.6} />
          </mesh>
          <mesh position={[-0.65, 0, 0.03]} rotation-y={0.2}>
            <planeGeometry args={[0.96, 0.56]} />
            <meshStandardMaterial
              map={textures.gcsScreen || null}
              emissive="#1B5B78"
              emissiveMap={textures.gcsScreen || null}
              emissiveIntensity={1.1}
            />
          </mesh>
          <mesh position={[0.65, 0, 0]} rotation-y={-0.2}>
            <boxGeometry args={[1.05, 0.65, 0.05]} />
            <meshStandardMaterial color="#11151E" metalness={0.6} />
          </mesh>
          <mesh position={[0.65, 0, 0.03]} rotation-y={-0.2}>
            <planeGeometry args={[0.96, 0.56]} />
            <meshStandardMaterial
              map={textures.gcsScreen || null}
              emissive="#195E4A"
              emissiveMap={textures.gcsScreen || null}
              emissiveIntensity={1.0}
            />
          </mesh>
        </group>

        {/* Suspended Fixed-Wing Narash BUV Aircraft */}
        <group ref={uavRef} position={[0.2, 2.55, 0.8]} rotation-y={0.45}>
          {/* Fuselage */}
          <mesh rotation-x={Math.PI / 2} castShadow>
            <cylinderGeometry args={[0.09, 0.05, 1.8, 12]} />
            <meshStandardMaterial color="#E8E0D0" roughness={0.4} metalness={0.2} />
          </mesh>
          {/* Main Wing */}
          <mesh position={[0, 0.06, 0.05]} castShadow>
            <boxGeometry args={[2.8, 0.035, 0.38]} />
            <meshStandardMaterial color="#C8A252" metalness={0.45} roughness={0.35} />
          </mesh>
          {/* Wingtip Nav Lights */}
          <mesh position={[-1.38, 0.06, 0.05]}>
            <sphereGeometry args={[0.04, 8, 8]} />
            <meshBasicMaterial color="#FF3B3B" />
          </mesh>
          <mesh position={[1.38, 0.06, 0.05]}>
            <sphereGeometry args={[0.04, 8, 8]} />
            <meshBasicMaterial color="#3BFF88" />
          </mesh>
          {/* V-Tail */}
          <mesh position={[-0.18, 0.14, -0.78]} rotation-z={0.55}>
            <boxGeometry args={[0.45, 0.025, 0.2]} />
            <meshStandardMaterial color="#141820" />
          </mesh>
          <mesh position={[0.18, 0.14, -0.78]} rotation-z={-0.55}>
            <boxGeometry args={[0.45, 0.025, 0.2]} />
            <meshStandardMaterial color="#141820" />
          </mesh>
          {/* Spinning Pusher Propeller */}
          <mesh ref={propRef} position={[0, 0, -0.94]}>
            <boxGeometry args={[0.42, 0.03, 0.015]} />
            <meshStandardMaterial color="#C8A252" />
          </mesh>
        </group>

        <pointLight position={[0, 2.4, 0.5]} color="#7FC4EE" intensity={13} distance={13} decay={1.8} />
      </group>

      {/* ─── CHAMBER 3: GRAND LIBRARY (Technical Skills) ─────────────────── */}
      <group position={[-11.0, 0, -3.5]}>
        {/* Towering Mahogany Bookshelves against West Wall */}
        {[-0.75, -2.85].map((bz, idx) => (
          <group key={`shelf-${idx}`} position={[-2.2, 1.8, bz]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[0.6, 3.6, 2.4]} />
              <meshStandardMaterial color="#FFFFFF" map={textures.wood?.map || null} roughness={0.8} />
            </mesh>
            {/* Colored book spine bands */}
            {[0.8, 1.6, 2.4, 3.1].map((by, bi) => (
              <mesh key={`books-${bi}`} position={[0.25, by - 1.8, 0]}>
                <boxGeometry args={[0.18, 0.36, 2.1]} />
                <meshStandardMaterial
                  color={bi % 2 === 0 ? "#6D1D24" : "#263B4D"}
                  roughness={0.75}
                />
              </mesh>
            ))}
          </group>
        ))}
        {/* Astrolabe & Glowing Knowledge Orb */}
        <mesh position={[0, 0.55, 0]} castShadow>
          <cylinderGeometry args={[0.45, 0.55, 1.1, 10]} />
          <meshStandardMaterial color="#FFFFFF" map={textures.wood?.map || null} />
        </mesh>
        <mesh position={[0, 1.35, 0]}>
          <sphereGeometry args={[0.24, 16, 16]} />
          <meshStandardMaterial
            color="#C8A252"
            emissive="#C8A252"
            emissiveIntensity={0.75}
            metalness={0.85}
            roughness={0.2}
          />
        </mesh>
        <pointLight position={[0, 2.2, 0]} color="#E6C983" intensity={12} distance={12} decay={1.8} />
      </group>

      {/* ─── CHAMBER 4: ARTISAN ATELIER (Software Projects) ──────────────── */}
      <group position={[11.0, 0, -12.6]}>
        {/* Drafting Blueprint Workbench */}
        <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.0, 0.1, 1.4]} />
          <meshStandardMaterial color="#FFFFFF" map={textures.wood?.map || null} />
        </mesh>
        <mesh position={[0, 0.61, 0]} rotation-x={-Math.PI / 2}>
          <planeGeometry args={[1.5, 1.0]} />
          <meshStandardMaterial map={textures.blueprint || null} roughness={0.6} />
        </mesh>
        {/* TapClinic Anamnesis Tablet Pedestal */}
        <mesh position={[-1.0, 0.8, 0.25]} rotation-x={-0.35}>
          <boxGeometry args={[0.22, 0.4, 0.03]} />
          <meshStandardMaterial color="#11151E" emissive="#6D44B8" emissiveIntensity={0.8} />
        </mesh>
        {/* Bingilo POS Terminal */}
        <mesh position={[1.0, 0.82, -0.2]} rotation-x={-0.25}>
          <boxGeometry args={[0.55, 0.36, 0.05]} />
          <meshStandardMaterial color="#11151E" emissive="#C8A252" emissiveIntensity={0.55} />
        </mesh>
        <pointLight position={[0, 2.4, 0]} color="#E6C983" intensity={12} distance={12} decay={1.8} />
      </group>

      {/* ─── CHAMBER 5: HALL OF CHRONICLES (Experience & QA) ─────────────── */}
      <group position={[11.2, 0, -5.0]}>
        <mesh position={[0, 0.52, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.2, 0.12, 1.3]} />
          <meshStandardMaterial color="#FFFFFF" map={textures.wood?.map || null} />
        </mesh>
        {/* KRTI 1st Place Golden Wing Trophy */}
        <mesh position={[0, 0.72, 0]}>
          <cylinderGeometry args={[0.16, 0.22, 0.26, 8]} />
          <meshStandardMaterial color="#C8A252" metalness={0.9} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0.95, 0]}>
          <octahedronGeometry args={[0.2, 0]} />
          <meshStandardMaterial
            color="#E6C983"
            emissive="#C8A252"
            emissiveIntensity={0.5}
            metalness={0.9}
            roughness={0.15}
          />
        </mesh>
        <pointLight position={[0, 2.2, 0]} color="#FFB85C" intensity={10} distance={10} decay={1.8} />
      </group>

      {/* ─── CHAMBER 6: MERCHANT'S STUDY (Contact) ───────────────────────── */}
      <group position={[10.9, 0, -2.1]}>
        <mesh position={[0, 0.5, 0]} castShadow>
          <boxGeometry args={[1.6, 0.1, 0.9]} />
          <meshStandardMaterial color="#FFFFFF" map={textures.wood?.map || null} />
        </mesh>
        {/* Brass Raven Postbox */}
        <mesh position={[0.45, 0.78, 0]} castShadow>
          <boxGeometry args={[0.38, 0.46, 0.28]} />
          <meshStandardMaterial color="#C8A252" metalness={0.85} roughness={0.25} />
        </mesh>
        <pointLight position={[0, 1.8, 0]} color="#FF9E42" intensity={9} distance={9} decay={1.8} />
      </group>

      {/* ─── CHAMBER 7: CLOCKWORK LABYRINTH MINI-GAME PEDESTAL ────────────── */}
      <group position={[0, 0, -6.2]}>
        <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.2, 0.9, 1.2]} />
          <meshStandardMaterial color="#FFFFFF" map={textures.wood?.map || null} />
        </mesh>
        <mesh position={[0, 0.95, 0]}>
          <boxGeometry args={[0.92, 0.12, 0.92]} />
          <meshStandardMaterial
            color={labyrinthSolved ? "#C8A252" : "#5D1B22"}
            metalness={0.6}
            roughness={0.35}
          />
        </mesh>
        <mesh position={[0, 1.09, 0]}>
          <sphereGeometry args={[0.1, 16, 16]} />
          <meshStandardMaterial color="#DCE6F2" metalness={0.95} roughness={0.1} />
        </mesh>
      </group>

      {/* ─── DIEGETIC FLOATING CHAMBER BEACONS ───────────────────────────── */}
      <group ref={beaconsRef}>
        {CHAMBERS.map((c) => {
          const isDone =
            c.id === "labyrinth" ? labyrinthSolved : discoveredChambers.includes(c.id);
          return (
            <group
              key={c.id}
              position={[c.position[0], 2.25, c.position[2]]}
              onClick={(e) => {
                if (e.delta > 5) return;
                e.stopPropagation();
                onSelectChamber(c);
              }}
            >
              <mesh>
                <octahedronGeometry args={[0.26, 0]} />
                <meshStandardMaterial
                  color={isDone ? "#8AD8A6" : "#E6C983"}
                  emissive={isDone ? "#2E9E5B" : "#C8A252"}
                  emissiveIntensity={isDone ? 0.55 : 1.0}
                  metalness={0.8}
                  roughness={0.2}
                />
              </mesh>
              <mesh rotation-x={Math.PI / 2}>
                <ringGeometry args={[0.38, 0.43, 24]} />
                <meshBasicMaterial
                  color={isDone ? "#8AD8A6" : "#C8A252"}
                  transparent
                  opacity={0.55}
                  side={THREE.DoubleSide}
                />
              </mesh>
            </group>
          );
        })}
      </group>

      {/* Floor Pulse Rings under Stations */}
      {CHAMBERS.map((c) => {
        const isDone =
          c.id === "labyrinth" ? labyrinthSolved : discoveredChambers.includes(c.id);
        return (
          <mesh
            key={`floor-ring-${c.id}`}
            rotation-x={-Math.PI / 2}
            position={[c.waypoint[0], 0.03, c.waypoint[1]]}
            onClick={(e) => {
              if (e.delta > 5) return;
              e.stopPropagation();
              onSelectChamber(c);
            }}
          >
            <ringGeometry args={[0.62, 0.72, 24]} />
            <meshBasicMaterial
              color={isDone ? "#5EC987" : "#C8A252"}
              transparent
              opacity={0.55}
              side={THREE.DoubleSide}
            />
          </mesh>
        );
      })}

      {/* ─── 5 HIDDEN BLUE MEDALLIONS (Click to Shatter!) ────────────────── */}
      <group ref={medallionsRef}>
        {BLUE_MEDALLIONS.map((m) => {
          if (brokenMedallions.includes(m.id)) return null;
          return (
            <group
              key={m.id}
              position={m.position}
              onClick={(e) => {
                if (e.delta > 5) return;
                e.stopPropagation();
                onShatterMedallion(m);
              }}
            >
              {/* Wrought iron hanging chain */}
              <mesh position={[0, 0.45, 0]}>
                <cylinderGeometry args={[0.015, 0.015, 0.7, 6]} />
                <meshStandardMaterial color="#181D26" metalness={0.8} />
              </mesh>
              {/* Glowing Cerulean Medallion Disc */}
              <mesh>
                <cylinderGeometry args={[0.28, 0.28, 0.06, 8]} />
                <meshStandardMaterial
                  color="#38BDF8"
                  emissive="#0284C7"
                  emissiveIntensity={1.6}
                  metalness={0.75}
                  roughness={0.15}
                />
              </mesh>
              <pointLight color="#38BDF8" intensity={4.5} distance={6} decay={1.9} />
            </group>
          );
        })}
      </group>
    </group>
  );
}
