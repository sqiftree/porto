"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { EXPLORER_LOADOUTS } from "@/data/world";
import { buildExplorer } from "@/game/explorers/rig.mjs";


const angles = [0, -0.65, Math.PI];

export default function ExplorerPreview() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const controls = useRef({ angle: 0, walking: false, close: true });
  const [angle, setAngle] = useState(0);
  const [close, setClose] = useState(true);
  const [walking, setWalking] = useState(false);
  const [error, setError] = useState(false);
  useEffect(() => { controls.current = { angle, walking, close }; }, [angle, walking, close]);
  useEffect(() => {
    if (!canvas.current) return;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ canvas: canvas.current, antialias: true }); }
    catch { setError(true); return; }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setClearColor(0x242b32);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 20);
    camera.position.set(0, 0.91, 5);
    scene.add(new THREE.HemisphereLight(0xffeee2, 0x888077, 1.9));
    for (const [x, y, z, power] of [[-3, 4, 4, 3], [3, 2, -2, 2.5]]) {
      const light = new THREE.DirectionalLight(0xffefdc, power);
      light.position.set(x, y, z);
      scene.add(light);
    }
    const rigs = EXPLORER_LOADOUTS.map((outfit, i) => {
      const rig = buildExplorer(outfit.id, outfit.lanternColor);

      rig.model.position.x = i === 0 ? -0.48 : 0.48;
      scene.add(rig.model);
      return rig;
    });
    let previous = "";
    renderer.setAnimationLoop((time) => {
      const { clientWidth: w, clientHeight: h } = renderer.domElement;
      if (!w || !h) return;
      const state = controls.current;
      const key = `${w}:${h}:${state.angle}:${state.walking}:${state.close}`;
      if (key === previous && !state.walking) return;
      previous = key;
      renderer.setSize(w, h, false);
      const half = state.close ? Math.max(0.182, 0.315 * h / w) : Math.max(1.01, 0.95 * h / w);
      camera.position.y = state.close ? 1.641 : 0.91;
      camera.top = half; camera.bottom = -half;
      camera.right = half * w / h; camera.left = -camera.right;
      camera.updateProjectionMatrix();
      rigs.forEach((rig, i) => {
        rig.model.position.x = (i === 0 ? -1 : 1) * (state.close ? 0.16 : 0.48);
        rig.model.rotation.y = angles[state.angle];
        const stride = state.walking ? Math.sin(time * 0.006) * 0.32 : 0;
        rig.pose(stride, Math.abs(stride) * 0.04);
      });
      renderer.render(scene, camera);
    });
    return () => { renderer.setAnimationLoop(null); rigs.forEach(rig => rig.dispose()); renderer.dispose(); };
  }, []);
  return <main className="min-h-screen bg-obsidian px-4 py-6 text-parchment">
    <section className="mx-auto max-w-2xl space-y-3">
      <h1 className="font-display text-2xl text-gold">Pratinjau penjelajah</h1>
      <p>Rani Sekarwangi di kiri, Damar Wicaksono di kanan. Keduanya bisa dimainkan di kastel.</p>
      {error && <p role="alert">WebGL tidak tersedia. Buka halaman ini di browser dengan akselerasi grafis aktif.</p>}
      <canvas ref={canvas} aria-label="Model 3D Rani dan Damar" className="block w-full rounded" style={{ height: "min(60vh, 490px)" }} />
      <div className="flex flex-wrap gap-2">
        <button type="button" aria-pressed={close} className="rounded border px-3 py-2 aria-pressed:text-gold" onClick={() => setClose(!close)}>{close ? "Lihat seluruh badan" : "Lihat wajah"}</button>
        {["Depan", "Tiga perempat", "Belakang"].map((label, i) => <button type="button" key={label} aria-pressed={angle === i} className="rounded border px-3 py-2 aria-pressed:text-gold" onClick={() => setAngle(i)}>{label}</button>)}
        <button type="button" aria-pressed={walking} className="rounded border px-3 py-2" onClick={() => setWalking(!walking)}>{walking ? "Berhenti" : "Jalan"}</button>
      </div>
    </section>
  </main>;
}
