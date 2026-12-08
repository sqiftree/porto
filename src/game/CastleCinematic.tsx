"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";

interface CastleCinematicProps {
  mode: "title" | "cinematic";
  onComplete?: () => void;
}

/**
 * Controls the 3D camera during the live Title backdrop drift and the
 * 3-act RE8-style Castle Approach cinematic.
 */
export function CastleCinematic({ mode, onComplete }: CastleCinematicProps) {
  const { camera } = useThree();
  const startRef = useRef<number | null>(null);
  const doneRef = useRef(false);

  useEffect(() => {
    startRef.current = null;
    doneRef.current = false;
  }, [mode]);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;

    if (mode === "title") {
      // Slow, elevated Carpathian ridge camera sway looking cleanly past approach lanterns at the moonlit spires
      const px = Math.sin(t * 0.14) * 1.4;
      const py = 3.8 + Math.sin(t * 0.22) * 0.2;
      const pz = 23.4 + Math.cos(t * 0.12) * 0.9;
      camera.position.set(px, py, pz);
      camera.lookAt(1.6, 6.6, -4.0);
      return;
    }

    if (startRef.current === null) {
      startRef.current = t;
    }
    const elapsed = t - startRef.current;
    const dur = 6.2;
    const progress = Math.min(elapsed / dur, 1);

    // Smoothly interpolate through 3 dramatic camera beats:
    // 0.0 - 0.35: Low snowy ridge looking up at towers (z: 21 -> 15)
    // 0.35 - 0.72: Crossing the iron gate into lantern-lit courtyard (z: 15 -> 6)
    // 0.72 - 1.00: Sweeping into OTS position behind explorer facing castle doors
    if (progress < 0.35) {
      const k = progress / 0.35;
      const z = THREE.MathUtils.lerp(22.0, 15.2, k);
      const y = THREE.MathUtils.lerp(1.9, 3.4, k);
      camera.position.set(Math.sin(k * 1.5) * 1.2, y, z);
      camera.lookAt(0, 6.8 - k * 2.2, -2.0);
    } else if (progress < 0.72) {
      const k = (progress - 0.35) / 0.37;
      const z = THREE.MathUtils.lerp(15.2, 6.5, k);
      const y = THREE.MathUtils.lerp(3.4, 2.5, k);
      camera.position.set(THREE.MathUtils.lerp(1.0, -0.8, k), y, z);
      camera.lookAt(0, 2.6, -6.0);
    } else {
      const k = (progress - 0.72) / 0.28;
      camera.position.set(
        THREE.MathUtils.lerp(-0.8, 0.62, k),
        THREE.MathUtils.lerp(2.5, 1.95, k),
        THREE.MathUtils.lerp(6.5, 11.2, k)
      );
      camera.lookAt(0, 1.5, 0);
    }

    if (progress >= 1 && !doneRef.current) {
      doneRef.current = true;
      onComplete?.();
    }
  });

  return null;
}
