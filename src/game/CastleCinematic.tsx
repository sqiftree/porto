"use client";

import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import {
  computeCinematicCamera,
  computeTitleCamera,
  CINEMATIC_DURATION,
} from "./cameraRig";

interface CastleCinematicProps {
  mode: "title" | "cinematic";
  onComplete?: () => void;
}

/**
 * Controls the 3D camera during the live Title backdrop drift and the
 * 3-act RE8-style Castle Approach cinematic.
 *
 * Seluruh posisi dan titik pandang berasal dari ./cameraRig sehingga bingkai
 * tetap rendah di jalan masuk dan tidak pernah menukik ke atap kastil.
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
      const shot = computeTitleCamera(t);
      camera.position.set(shot.position.x, shot.position.y, shot.position.z);
      camera.lookAt(shot.target.x, shot.target.y, shot.target.z);
      return;
    }

    if (startRef.current === null) {
      startRef.current = t;
    }
    const elapsed = t - startRef.current;
    const progress = Math.min(elapsed / CINEMATIC_DURATION, 1);

    const shot = computeCinematicCamera(progress);
    camera.position.set(shot.position.x, shot.position.y, shot.position.z);
    camera.lookAt(shot.target.x, shot.target.y, shot.target.z);

    if (progress >= 1 && !doneRef.current) {
      doneRef.current = true;
      onComplete?.();
    }
  });

  return null;
}
