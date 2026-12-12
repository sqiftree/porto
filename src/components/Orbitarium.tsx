"use client";

import { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Stars } from "@react-three/drei";
import {
  orbitNodes,
  orbitariumBounds,
} from "@/data/orbitarium";
import { projectsData, type Project } from "@/data/projects";

/**
 * Pojok sains kastel yang terisolasi. Tidak menyentuh save, bukan bagian
 * gameplay, murni eksplorasi visual: tiap proyek adalah planet yang mengitari
 * sebuah bintang. Klik planet membuka detail.
 */

function OrbitRibbon({ node }: { node: (typeof orbitNodes)[number] }) {
  const geometry = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    const steps = 96;
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * node.radius, 0, Math.sin(a) * node.radius));
    }
    return new THREE.BufferGeometry().setFromPoints(pts);
  }, [node.radius]);

  return (
    <group rotation={[node.tilt, 0, 0]}>
      <lineLoop geometry={geometry}>
        <lineBasicMaterial color="#b89b67" transparent opacity={0.5} />
      </lineLoop>
    </group>
  );
}

function Planet({
  node,
  selected,
  onSelect,
}: {
  node: (typeof orbitNodes)[number];
  selected: boolean;
  onSelect: (projectId: string) => void;
}) {
  const group = useRef<THREE.Group>(null);
  const spin = useRef<THREE.Mesh>(null);
  const tiltZ = Math.cos(node.tilt);

  useFrame((state) => {
    if (!group.current) return;
    const t = state.clock.elapsedTime * node.speed + node.phase;
    group.current.position.set(
      Math.cos(t) * node.radius,
      0,
      Math.sin(t) * node.radius
    );
    if (spin.current) spin.current.rotation.y += 0.01;
  });

  const planetTop = node.size * 1.55;

  return (
    <group rotation={[node.tilt, 0, 0]}>
      <group ref={group}>
        <mesh
          onClick={(e) => {
            e.stopPropagation();
            onSelect(node.projectId);
          }}
          onPointerOver={() => {
            document.body.style.cursor = "pointer";
          }}
          onPointerOut={() => {
            document.body.style.cursor = "auto";
          }}
        >
          <sphereGeometry args={[node.size, 20, 20]} />
          <meshStandardMaterial
            color={node.accent}
            roughness={0.65}
            metalness={0.1}
            emissive={selected ? new THREE.Color(node.accent).multiplyScalar(0.4) : "#000000"}
          />
        </mesh>
        {/* area klik lebih luas supaya planet kecil mudah dipilih */}
        <mesh
          onClick={(e) => {
            e.stopPropagation();
            onSelect(node.projectId);
          }}
        >
          <sphereGeometry args={[node.size * 2.6, 8, 8]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
        <mesh ref={spin} position={[node.size, 0, 0]}>
          <sphereGeometry args={[node.size * 0.34, 12, 12]} />
          <meshStandardMaterial color="#cbb382" roughness={0.5} />
        </mesh>
      </group>
    </group>
  );
}

function StarCore() {
  return (
    <group>
      <mesh>
        <sphereGeometry args={[0.7, 32, 32]} />
        <meshStandardMaterial
          color="#ffd98a"
          emissive="#ffbe5c"
          emissiveIntensity={1.6}
        />
      </mesh>
      <pointLight color="#ffd080" intensity={2.2} distance={40} decay={2} />
    </group>
  );
}

export function OrbitariumScene({
  onSelectProject,
}: {
  onSelectProject: (project: Project) => void;
}) {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const handleSelectOrbit = (projectId: string) => {
    const project = projectsData.find((p) => p.id === projectId);
    if (project) {
      setSelectedId(projectId);
      onSelectProject(project);
    }
  };

  return (
    <div className="h-[72vh] w-full relative overflow-hidden bg-black select-none">
      <Canvas
        shadows={false}
        camera={{ fov: 50, position: [0, 2.4, orbitariumBounds.camZ] }}
        dpr={[1, 1.75]}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.1,
        }}
      >
        <color attach="background" args={["#050505"]} />
        <ambientLight intensity={0.25} />
        <StarCore />
        <Stars radius={48} depth={32} count={1400} factor={3} saturation={0} fade speed={0.4} />
        {orbitNodes.map((node) => (
          <group key={node.projectId}>
            <OrbitRibbon node={node} />
            <Planet
              node={node}
              selected={selectedId === node.projectId}
              onSelect={handleSelectOrbit}
            />
          </group>
        ))}
        <OrbitControls
          enablePan={false}
          enableZoom
          enableDamping
          dampingFactor={0.08}
          minDistance={6}
          maxDistance={28}
          target={[0, 0, 0]}
        />
      </Canvas>
    </div>
  );
}

/** Panel overlay untuk info proyek ketika sebuah planet dipilih. */
export function OrbitariumPanel({
  project,
  onClose,
}: {
  project: Project | null;
  onClose: () => void;
}) {
  if (!project) return null;
  return (
    <div
      className="absolute bottom-4 left-4 right-4 sm:left-auto sm:right-4 sm:bottom-4 z-10 gothic-panel castle-corner-frame max-w-sm text-left text-parchment shadow-2xl"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="px-4 py-3 border-b border-border bg-obsidian/70 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-crypt border border-border text-muted">
              {project.category}
            </span>
            <span className="text-[10px] font-mono text-gold">{project.year}</span>
          </div>
          <h3 className="mt-1 text-sm font-semibold text-gold leading-tight">
            {project.title}
          </h3>
        </div>
        <button
          onClick={onClose}
          className="btn-castle-ghost h-7 w-7 flex items-center justify-center"
          title="Tutup detail [ESC]"
        >
          ✕
        </button>
      </div>
      <div className="px-4 py-3 max-h-52 overflow-y-auto text-[12px] leading-relaxed text-parchment">
        <p>{project.tagline}</p>
      </div>
    </div>
  );
}
