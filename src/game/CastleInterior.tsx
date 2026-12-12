import { memo, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { CABINETS, CASTLE_WALLS, FURNITURE } from "@/data/world";
import { getStainedGlassTexture } from "./textures";

const walnut = "#69392A";
const ebony = "#372027";
const brass = "#E5AF54";
const gilt = "#FFDD8C";
const sea = "#206065";
const wine = "#952E40";
const books = [wine, "#405473", "#B26A39", sea, "#80364B", "#476B51", "#754935"];

type Block = [color: string, x: number, y: number, z: number,
  width: number, height: number, depth: number, tilt?: number];

// Batch the static joinery, including book spines, into a single draw per room.
function Joinery({ blocks }: { blocks: Block[] }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = ref.current!;
    const transform = new THREE.Object3D();
    const tint = new THREE.Color();
    blocks.forEach(([color, x, y, z, w, h, d, tilt = 0], i) => {
      transform.position.set(x, y, z);
      transform.rotation.z = tilt;
      transform.scale.set(w, h, d);
      transform.updateMatrix();
      mesh.setMatrixAt(i, transform.matrix);
      mesh.setColorAt(i, tint.set(color));
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.instanceColor!.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [blocks]);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, blocks.length]} receiveShadow>
      <boxGeometry />
      <meshStandardMaterial roughness={0.68} />
    </instancedMesh>
  );
}

function bookcase(width: number, depth: number, index: number) {
  const blocks: Block[] = [
    [ebony, 0, 1.96, -depth / 2 + 0.06, width, 3.88, 0.12],
    [walnut, 0, 0.42, 0, width, 0.84, depth - 0.12],
    [ebony, 0, 0.1, 0, width, 0.2, depth],
    [walnut, 0, 3.92, 0, width, 0.18, depth],
    [brass, 0, 3.8, 0, width, 0.045, depth],
  ];
  const bays = Math.round(width / 1.55);
  const span = (width - 0.16) / bays;
  for (let i = 0; i <= bays; i++) {
    const left = -width / 2 + 0.08 + span * i;
    blocks.push([walnut, left, 1.98, 0, 0.14, 3.84, depth],
      [brass, left, 2.35, depth / 2, 0.025, 2.8, 0.012]);
    if (i === bays) break;
    for (const side of [-1, 1]) {
      const x = left + span / 2 + side * span / 4;
      blocks.push([ebony, x, 0.5, 0.34, span / 2 - 0.11, 0.52, 0.04],
        [walnut, x, 0.5, 0.37, span / 2 - 0.19, 0.43, 0.035],
        [gilt, x - side * 0.13, 0.55, 0.402, 0.06, 0.06, 0.045, Math.PI / 4]);
    }
    for (let shelf = 0; shelf < 5; shelf++) {
      const y = 0.86 + shelf * 0.58;
      blocks.push([walnut, left + span / 2, y, 0, span - 0.12, 0.075, depth - 0.05]);
      const seed = index * 29 + i * 13 + shelf * 7;
      if (index !== 0 && (shelf + i + index) % 3 === 0) {
        for (const side of [-1, 1]) {
          const x = left + span / 2 + side * 0.28;
          blocks.push([index === 2 ? sea : walnut, x, y + 0.2, 0, 0.48, 0.32, 0.53],
            [ebony, x, y + 0.36, 0, 0.51, 0.07, 0.56],
            [brass, x, y + 0.24, 0.27, 0.17, 0.085, 0.02]);
        }
        continue;
      }
      let x = left + 0.09;
      for (let j = 0; x < left + span - 0.21; j++) {
        const n = seed + j * 17;
        const w = 0.073 + (n % 5) * 0.014;
        const h = 0.3 + ((n * 7) % 11) * 0.018;
        const z = 0.04 + (n % 3) * 0.024;
        blocks.push([books[(n + shelf) % books.length], x + w / 2, y + 0.038 + h / 2, z, w, h, 0.4],
          [brass, x + w / 2, y + h - 0.042, z + 0.204, w * 0.9, 0.019, 0.012]);
        x += w + 0.009;
      }
    }
  }
  return blocks;
}

type DeskId = "projects" | "uav" | "contact" | "experience";
function desk(id: DeskId) {
  const [, , w, d] = FURNITURE[id];
  const blocks: Block[] = [
    [walnut, 0, 0.85, 0, w, 0.1, d],
    [brass, 0, 0.786, 0, w - 0.03, 0.028, d - 0.03],
    [ebony, 0, 0.685, 0, w - 0.14, 0.18, d - 0.14],
    [id === "experience" ? wine : sea, 0, 0.907, 0, w - 0.17, 0.014, d - 0.17],
  ];
  for (const side of [-1, 1]) {
    const x = side * (w / 2 - 0.22);
    blocks.push([walnut, x, 0.38, 0, 0.26, 0.68, d - 0.25],
      [ebony, x, 0.08, 0, 0.38, 0.16, d - 0.14],
      [brass, x, 0.18, 0, 0.31, 0.045, d - 0.21],
      [brass, x + side * 0.132, 0.435, 0, 0.016, 0.19, 0.19, 0],
      [brass, 0, 0.69, side * (d / 2 - 0.065), 0.12, 0.12, 0.035, Math.PI / 4]);
  }
  if (id === "uav") {
    for (const x of [-0.65, 0.65]) blocks.push([ebony, x, 1.02, -0.22, 0.12, 0.22, 0.1],
      [brass, x, 0.94, -0.22, 0.45, 0.05, 0.29]);
  } else if (id === "experience") {
    blocks.push([ebony, 0, 0.98, 0, 0.72, 0.13, 0.6], [gilt, 0, 1.06, 0, 0.62, 0.04, 0.53]);
    for (const side of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        blocks.push([i % 2 ? brass : gilt, side * (0.31 + i * 0.058), 1.33 + i * 0.09, 0,
          0.47, 0.065, 0.08, side * (0.4 + i * 0.11)]);
      }
    }
  } else if (id === "contact") {
    blocks.push([ebony, 0.45, 1.39, 0, 0.49, 0.07, 0.36],
      [ebony, 0.45, 1.22, 0.141, 0.24, 0.055, 0.015],
      ["#FFE5AF", -0.25, 0.925, 0, 0.55, 0.016, 0.36], [wine, -0.25, 0.94, 0, 0.08, 0.02, 0.08]);
  }
  return blocks;
}

// One batch for the wall panelling, pointed door surrounds and floor inlay.
function trim() {
  const panel = (
    blocks: Block[], side: number, vertical: boolean,
    x: number, z: number, w: number, d: number,
    t: number, y: number, span: number, h: number, depth: number, color: string,
  ) => {
    const offset = side * (depth / 2 - 0.004);
    blocks.push(vertical
      ? [color, x + side * w / 2 + offset, y, z + t, depth, h, span]
      : [color, x + t, y, z + side * d / 2 + offset, span, h, depth]);
  };
  const blocks: Block[] = [];
  for (const [x, z, w, d] of CASTLE_WALLS) {
    if (z > 0) continue;
    const vertical = d > w;
    const length = vertical ? d : w;
    for (const side of [-1, 1]) {
      // Don't wrap the exterior facade or project through the outer walls.
      if ((z === 0 && side > 0) || (z === -16 && side < 0) || (x === side * 14)) continue;
      panel(blocks, side, vertical, x, z, w, d, 0, 0.73, length, 1.04, 0.046, ebony);
      panel(blocks, side, vertical, x, z, w, d, 0, 1.22, length, 0.11, 0.105, walnut);
      panel(blocks, side, vertical, x, z, w, d, 0, 1.14, length, 0.035, 0.08, brass);
      panel(blocks, side, vertical, x, z, w, d, 0, 5.78, length, 0.24, 0.17, walnut);
      panel(blocks, side, vertical, x, z, w, d, 0, 5.63, length, 0.045, 0.14, brass);
      const count = Math.ceil(length / 1.35);
      const step = length / count;
      for (let i = 0; i < count; i++) {
        panel(blocks, side, vertical, x, z, w, d, (i + 0.5) * step - length / 2, 0.73, step - 0.1, 0.69, 0.062, walnut);
      }
    }
  }
  for (const side of [-1, 1]) {
    // Gilded collar and foot for the six limestone columns.
    for (const z of [-2.5, -8, -13.2]) {
      blocks.push([brass, side * 4.2, 0.59, z, 0.93, 0.055, 0.93],
        [brass, side * 4.2, 5.77, z, 0.93, 0.085, 0.93]);
    }
    for (const z of [-4, -12]) {
      const x = side * 9.05;
      const color = z === -12 ? "#233C60" : side < 0 ? sea : wine;
      blocks.push([color, x, 0.017, z, 6.55, 0.014, 3.09]);
      for (const dir of [-1, 1]) {
        blocks.push([brass, x, 0.026, z + dir * 1.41, 6.34, 0.009, 0.033],
          [brass, x + dir * 3.14, 0.026, z, 0.034, 0.009, 2.85],
          [ebony, side * 6, 2.05, z + dir * 1.88, 0.76, 4.1, 0.21],
          [brass, side * 6, 3.68, z + dir * 1.88, 0.83, 0.13, 0.3]);
      }
    }
    // Open register on the lectern, gilt frame and runner on the dais.
    blocks.push(["#FFE1A3", side * 0.19, 1.422, -12.6, 0.38, 0.06, 0.48, side * 0.1],
      [brass, side * 1.99, 3, -15.45, 0.09, 2.57, 0.17],
      [brass, 0, 3 + side * 1.25, -15.45, 4, 0.09, 0.17]);
  }
  blocks.push([walnut, 0, 1.35, -12.6, 0.91, 0.08, 0.58],
    [wine, 0, 0.407, -13.5, 2.6, 0.014, 2.6],
    [brass, 0, 0.33, -12.195, 4.79, 0.038, 0.019],
    [walnut, 4.2, 2.56, -15.18, 2.65, 0.2, 0.84],
    [brass, 4.2, 2.43, -15.18, 2.61, 0.06, 0.81]);
  return blocks;
}

function arch() {
  const blocks: Block[] = [[ebony, 0, 5.6, 0, 4, 1.52, 0.54],
    [brass, 0, 4.86, 0, 0.42, 0.42, 0.74, Math.PI / 4]];
  for (const side of [-1, 1]) {
    for (let i = 0; i < 9; i++) {
      const a = ((i + 0.5) / 9) * Math.PI / 2;
      const x = Math.cos(a) * side * 1.8;
      const y = 3.66 + Math.sin(a) * 1.19;
      const h = 5.15 - y;
      blocks.push([ebony, x, y + h / 2, 0, 0.34, h, 0.52],
        [i % 2 ? "#775140" : walnut, x, y, 0, 0.36, 0.22, 0.69,
          -side * Math.atan2(1.19 * Math.cos(a), 1.8 * Math.sin(a))]);
    }
  }
  return blocks;
}

const doors = arch();
const panelling = trim();
const shelving = CABINETS.map(([, , depth, width], i) => bookcase(width, depth, i));
const desks = (["projects", "uav", "experience", "contact"] as const).map(id => ({
  id, layout: FURNITURE[id], blocks: desk(id),
}));

function Lancet({ x, z }: { x: number; z: number }) {
  const glass = getStainedGlassTexture();
  const frame = useMemo<Block[]>(() => {
    const blocks: Block[] = [[ebony, 0, 0, 0, 1.67, 3.32, 0.1],
      [walnut, 0, -1.61, 0, 1.84, 0.16, 0.37], [brass, 0, 0, 0.08, 0.035, 3.1, 0.05]];
    for (const side of [-1, 1]) {
      blocks.push([brass, side * 0.74, 0, 0.07, 0.048, 3.13, 0.09],
        [ebony, 0, side * 0.68, 0.08, 1.51, 0.05, 0.06],
        [walnut, side * 0.39, 1.68, 0.07, 1.08, 0.14, 0.21, -side * 0.64]);
    }
    return blocks;
  }, []);
  return (
    <group position={[x, 3.31, z]}>
      <Joinery blocks={frame} />
      <mesh position={[0, 0, 0.055]}>
        <planeGeometry args={[1.46, 3.1]} />
        <meshBasicMaterial map={glass} toneMapped={false} />
      </mesh>
    </group>
  );
}

export const CastleInterior = memo(function CastleInterior() {
  return (
    <group>
      <Joinery blocks={panelling} />
      {CABINETS.map(([x, z], i) => (
        <group key={`${x}:${z}`} position={[x, 0, z]} rotation-y={-Math.sign(x) * Math.PI / 2}>
          <Joinery blocks={shelving[i]} />
        </group>
      ))}
      {desks.map(({ id, layout: [x, z], blocks }) => (
        <group key={id} position={[x, 0, z]}>
          <Joinery blocks={blocks} />
        </group>
      ))}
      {[-6, 6].map(x => (
        <group key={x}>
          {[-4, -12].map(z => (
            <group key={z} position={[x, 0, z]} rotation-y={Math.PI / 2}>
              <Joinery blocks={doors} />
            </group>
          ))}
          <Lancet x={x * 1.65} z={-7.69} />
          <Lancet x={x * 1.65} z={-15.52} />
        </group>
      ))}
      <Lancet x={-4.15} z={-15.52} />
    </group>
  );
});
