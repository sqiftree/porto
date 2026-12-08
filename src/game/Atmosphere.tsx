"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { getSoftParticleTexture } from "./textures";
import lighting from "./lighting.json";

interface AtmosphereProps {
  quality: "high" | "medium";
  reducedMotion?: boolean;
}

const SNOW_COUNT = 340;
const EMBER_COUNT = 110;

export function Atmosphere({ quality, reducedMotion = false }: AtmosphereProps) {
  const snowRef = useRef<THREE.Points>(null);
  const emberRef = useRef<THREE.Points>(null);
  const particleTex = useMemo(() => getSoftParticleTexture(), []);

  const snowData = useMemo(() => {
    const positions = new Float32Array(SNOW_COUNT * 3);
    const speeds = new Float32Array(SNOW_COUNT);
    for (let i = 0; i < SNOW_COUNT; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 44;
      positions[i * 3 + 1] = Math.random() * 18;
      positions[i * 3 + 2] = 0.8 + Math.random() * 25; // Strictly outdoors (courtyard & ridge)
      speeds[i] = 1.1 + Math.random() * 1.4;
    }
    return { positions, speeds };
  }, []);

  const emberData = useMemo(() => {
    const positions = new Float32Array(EMBER_COUNT * 3);
    const phases = new Float32Array(EMBER_COUNT);
    for (let i = 0; i < EMBER_COUNT; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 26;
      positions[i * 3 + 1] = 0.4 + Math.random() * 5.2;
      positions[i * 3 + 2] = -15.5 + Math.random() * 15; // Inside the castle
      phases[i] = Math.random() * Math.PI * 2;
    }
    return { positions, phases };
  }, []);

  useFrame(({ clock }, dt) => {
    if (reducedMotion) return;
    const clamped = Math.min(dt, 0.05);
    const t = clock.elapsedTime;

    if (snowRef.current) {
      const attr = snowRef.current.geometry.attributes.position as THREE.BufferAttribute;
      const arr = attr.array as Float32Array;
      for (let i = 0; i < SNOW_COUNT; i++) {
        arr[i * 3 + 1] -= snowData.speeds[i] * clamped;
        arr[i * 3] += Math.sin(t * 0.8 + i) * 0.008;
        if (arr[i * 3 + 1] < 0) {
          arr[i * 3 + 1] = 17.5;
          arr[i * 3] = (Math.random() - 0.5) * 44;
          arr[i * 3 + 2] = 0.8 + Math.random() * 25;
        }
      }
      attr.needsUpdate = true;
    }

    if (emberRef.current) {
      const attr = emberRef.current.geometry.attributes.position as THREE.BufferAttribute;
      const arr = attr.array as Float32Array;
      for (let i = 0; i < EMBER_COUNT; i++) {
        arr[i * 3 + 1] += 0.14 * clamped;
        arr[i * 3] += Math.cos(t * 0.7 + emberData.phases[i]) * 0.004;
        if (arr[i * 3 + 1] > 5.8) {
          arr[i * 3 + 1] = 0.3;
        }
      }
      attr.needsUpdate = true;
    }
  });

  const mountains = useMemo(
    () => [
      { pos: [-26, 7, -34] as [number, number, number], r: 16, h: 20 },
      { pos: [-8, 9, -40] as [number, number, number], r: 18, h: 25 },
      { pos: [14, 8, -38] as [number, number, number], r: 17, h: 23 },
      { pos: [30, 6.5, -32] as [number, number, number], r: 15, h: 19 },
      { pos: [-32, 6, -12] as [number, number, number], r: 14, h: 16 },
      { pos: [32, 6, -12] as [number, number, number], r: 14, h: 16 },
    ],
    []
  );

  return (
    <>
      <color attach="background" args={["#0B1019"]} />
      {/* Lighter, shallower haze: keeps distant spires readable without eating interior midtones */}
      <fogExp2 attach="fog" args={["#1A2434", 0.012]} />

      {/* Cold Carpathian Moonlight + warm stone bounce off the ground */}
      <hemisphereLight args={["#9CBBDD", "#3B3630", lighting.hemisphere]} />
      <ambientLight intensity={lighting.ambient} color="#A9C0D8" />
      <directionalLight
        position={[14, 24, 18]}
        intensity={lighting.moon}
        color="#A8C8EE"
        castShadow={quality === "high"}
        shadow-mapSize={quality === "high" ? [2048, 2048] : [1024, 1024]}
        shadow-camera-near={2}
        shadow-camera-far={70}
        shadow-camera-left={-22}
        shadow-camera-right={22}
        shadow-camera-top={24}
        shadow-camera-bottom={-22}
        shadow-bias={-0.0005}
      />

      {/* Rim Backlight from behind the spires */}
      <directionalLight position={[-10, 14, -28]} intensity={lighting.rim} color="#6384B0" />

      {/* Low facade bounce so the gate and courtyard walls keep shape in shade */}
      <directionalLight position={[0, 5, 26]} intensity={lighting.facadeBounce} color="#8FA8C8" />

      {/* Pale Full Moon & Halo */}
      <group position={[10, 22, -42]}>
        <mesh>
          <sphereGeometry args={[2.8, 24, 24]} />
          <meshBasicMaterial color="#DCE8F8" fog={false} />
        </mesh>
        <mesh>
          <ringGeometry args={[2.9, 5.4, 32]} />
          <meshBasicMaterial
            color="#88A9D4"
            transparent
            opacity={0.14}
            side={THREE.DoubleSide}
            fog={false}
          />
        </mesh>
      </group>

      {/* Distant Carpathian Mountain Silhouettes */}
      {mountains.map((m, idx) => (
        <mesh key={`mt-${idx}`} position={m.pos}>
          <coneGeometry args={[m.r, m.h, 6]} />
          <meshStandardMaterial color="#1C2431" roughness={0.95} />
        </mesh>
      ))}

      {/* Falling Snowflakes (Outdoors) */}
      <points ref={snowRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={SNOW_COUNT}
            array={snowData.positions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          color="#DCE8F7"
          map={particleTex || null}
          size={0.18}
          transparent
          alphaTest={0.02}
          opacity={0.82}
          sizeAttenuation
          depthWrite={false}
        />
      </points>

      {/* Warm Candlelight Dust Motes (Indoors) */}
      <points ref={emberRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={EMBER_COUNT}
            array={emberData.positions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          color="#E6C983"
          map={particleTex || null}
          size={0.12}
          transparent
          alphaTest={0.02}
          opacity={0.65}
          sizeAttenuation
          depthWrite={false}
        />
      </points>
    </>
  );
}
