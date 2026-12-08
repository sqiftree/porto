"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import {
  CASTLE_OBSTACLES,
  CASTLE_WALLS,
  CHAMBERS,
  ChamberDef,
  ExplorerLoadout,
  findWaypointPath,
  getWingName,
} from "@/data/world";
import { CastleAudio } from "./audio";

export type CameraMode = "ots" | "fps" | "tactical";

export interface TouchInputState {
  forward: number;
  right: number;
  sprint: boolean;
}

interface ExplorerControllerProps {
  active: boolean;
  paused: boolean;
  cameraMode: CameraMode;
  lanternOn: boolean;
  loadout: ExplorerLoadout;
  playerPosRef: React.MutableRefObject<THREE.Vector3>;
  playerYawRef: React.MutableRefObject<number>;
  autoWalkTargetId: string | null;
  touchInputRef: React.MutableRefObject<TouchInputState>;
  onClearAutoWalk: () => void;
  onArriveChamber: (chamber: ChamberDef) => void;
  onHudSync: (info: {
    wing: string;
    nearChamber: ChamberDef | null;
    stamina: number;
    x: number;
    z: number;
    yaw: number;
  }) => void;
  onInteract: (chamber: ChamberDef) => void;
  onToggleLantern: () => void;
  onCycleCamera: () => void;
}

function isInsideAnyWall(x: number, z: number, radius: number): boolean {
  if (x < -13.3 + radius || x > 13.3 - radius || z < -15.3 + radius || z > 21.5 - radius) {
    return true;
  }
  for (const [cx, cz, w, d] of CASTLE_WALLS) {
    const hx = w / 2 + radius;
    const hz = d / 2 + radius;
    if (Math.abs(x - cx) < hx && Math.abs(z - cz) < hz) {
      return true;
    }
  }
  return false;
}

function sweepCameraAgainstWalls(
  originX: number,
  originZ: number,
  targetX: number,
  targetZ: number
): [number, number] {
  const radius = 0.28;
  const steps = 18;
  let safeX = originX;
  let safeZ = originZ;
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const tx = originX + (targetX - originX) * t;
    const tz = originZ + (targetZ - originZ) * t;
    if (isInsideAnyWall(tx, tz, radius)) {
      break;
    }
    safeX = tx;
    safeZ = tz;
  }
  return pushAgainstCastleWalls(safeX, safeZ);
}

function shortestAngleStep(current: number, target: number, factor: number): number {
  let diff = target - current;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return current + diff * factor;
}

function pushAgainstCastleWalls(x: number, z: number): [number, number] {
  // Walkable perimeter clamp (keeps player inside approach road, courtyard, or castle)
  if (z >= 14.6) {
    x = THREE.MathUtils.clamp(x, -4.2, 4.2);
  } else if (z > 0.4) {
    x = THREE.MathUtils.clamp(x, -10.4, 10.4);
  } else {
    x = THREE.MathUtils.clamp(x, -13.3, 13.3);
  }
  z = THREE.MathUtils.clamp(z, -15.3, 21.5);

  const radius = 0.42;
  for (const [cx, cz, w, d] of [...CASTLE_WALLS, ...CASTLE_OBSTACLES]) {
    const hx = w / 2 + radius;
    const hz = d / 2 + radius;
    const dx = x - cx;
    const dz = z - cz;
    if (Math.abs(dx) < hx && Math.abs(dz) < hz) {
      if (hx - Math.abs(dx) < hz - Math.abs(dz)) {
        x = cx + Math.sign(dx || 1) * hx;
      } else {
        z = cz + Math.sign(dz || 1) * hz;
      }
    }
  }
  return [x, z];
}

export function ExplorerController({
  active,
  paused,
  cameraMode,
  lanternOn,
  loadout,
  playerPosRef,
  playerYawRef,
  autoWalkTargetId,
  touchInputRef,
  onClearAutoWalk,
  onArriveChamber,
  onHudSync,
  onInteract,
  onToggleLantern,
  onCycleCamera,
}: ExplorerControllerProps) {
  const { camera, gl } = useThree();
  const groupRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Mesh>(null);
  const rightLegRef = useRef<THREE.Mesh>(null);
  const lanternArmRef = useRef<THREE.Group>(null);
  const lanternLightRef = useRef<THREE.PointLight>(null);

  const keys = useRef<Record<string, boolean>>({});
  const phys = useRef({
    y: 0,
    vy: 0,
    pitch: 0.16,
    stamina: 1.0,
    dragging: false,
    lastMouseX: 0,
    lastMouseY: 0,
    stepTimer: 0,
    hudTimer: 0,
    lastWing: "",
    lastNearId: "" as string | null,
  });

  const pathRef = useRef<[number, number][]>([]);
  const pendingArrivalRef = useRef<ChamberDef | null>(null);
  const gateCreakedRef = useRef(false);
  const stuckTimerRef = useRef(0);

  // Clear held movement/drag state whenever play pauses or deactivates
  useEffect(() => {
    if (!active || paused) {
      keys.current = {};
      phys.current.dragging = false;
      touchInputRef.current = { forward: 0, right: 0, sprint: false };
    }
  }, [active, paused, touchInputRef]);

  // Build auto-walk path when autoWalkTargetId changes
  useEffect(() => {
    if (!autoWalkTargetId) {
      pathRef.current = [];
      pendingArrivalRef.current = null;
      stuckTimerRef.current = 0;
      return;
    }
    const target = CHAMBERS.find((c) => c.id === autoWalkTargetId);
    if (!target) return;
    const directDist = Math.hypot(
      playerPosRef.current.x - target.waypoint[0],
      playerPosRef.current.z - target.waypoint[1]
    );
    if (directDist < 0.85) {
      pathRef.current = [];
      pendingArrivalRef.current = null;
      cbRef.current.onClearAutoWalk();
      cbRef.current.onArriveChamber(target);
      return;
    }
    pathRef.current = findWaypointPath(
      playerPosRef.current.x,
      playerPosRef.current.z,
      autoWalkTargetId
    );
    pendingArrivalRef.current = target;
    stuckTimerRef.current = 0;
  }, [autoWalkTargetId, playerPosRef]);

  const cbRef = useRef({
    active,
    paused,
    onClearAutoWalk,
    onArriveChamber,
    onHudSync,
    onInteract,
    onToggleLantern,
    onCycleCamera,
  });
  cbRef.current = {
    active,
    paused,
    onClearAutoWalk,
    onArriveChamber,
    onHudSync,
    onInteract,
    onToggleLantern,
    onCycleCamera,
  };

  useEffect(() => {
    const dom = gl.domElement;

    const clearAllInput = () => {
      keys.current = {};
      phys.current.dragging = false;
      touchInputRef.current = { forward: 0, right: 0, sprint: false };
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (!cbRef.current.active || cbRef.current.paused) return;
      if (
        document.activeElement &&
        ["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)
      ) {
        return;
      }
      if (e.ctrlKey || e.altKey || e.metaKey) {
        clearAllInput();
        return;
      }

      if (
        [
          "Space",
          "ArrowUp",
          "ArrowDown",
          "ArrowLeft",
          "ArrowRight",
        ].includes(e.code)
      ) {
        e.preventDefault();
      }
      if (
        document.activeElement instanceof HTMLElement &&
        document.activeElement.tagName === "BUTTON" &&
        ["KeyW", "KeyA", "KeyS", "KeyD", "Space", "KeyE", "KeyL", "KeyV"].includes(e.code)
      ) {
        document.activeElement.blur();
      }

      if (e.code === "Escape") {
        clearAllInput();
        pathRef.current = [];
        pendingArrivalRef.current = null;
        stuckTimerRef.current = 0;
        cbRef.current.onClearAutoWalk();
        return;
      }

      keys.current[e.code] = true;

      // Cancel auto-walk on manual movement keys
      if (
        ["KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(
          e.code
        )
      ) {
        if (pathRef.current.length > 0) {
          pathRef.current = [];
          pendingArrivalRef.current = null;
          stuckTimerRef.current = 0;
          cbRef.current.onClearAutoWalk();
        }
      }

      if ((e.code === "KeyE" || e.code === "Enter") && phys.current.lastNearId) {
        const ch = CHAMBERS.find((c) => c.id === phys.current.lastNearId);
        if (ch) cbRef.current.onInteract(ch);
      }

      if (e.code === "KeyL") {
        cbRef.current.onToggleLantern();
      }
      if (e.code === "KeyV") {
        cbRef.current.onCycleCamera();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keys.current[e.code] = false;
      if (!e.shiftKey) {
        keys.current.ShiftLeft = false;
        keys.current.ShiftRight = false;
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (!cbRef.current.active || cbRef.current.paused) return;
      phys.current.dragging = true;
      phys.current.lastMouseX = e.clientX;
      phys.current.lastMouseY = e.clientY;
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (!cbRef.current.active || cbRef.current.paused) return;
      if (document.pointerLockElement === dom) {
        playerYawRef.current -= e.movementX * 0.0024;
        phys.current.pitch = THREE.MathUtils.clamp(
          phys.current.pitch + e.movementY * 0.002,
          -0.25,
          0.95
        );
        return;
      }
      if (!phys.current.dragging) return;
      const dx = e.clientX - phys.current.lastMouseX;
      const dy = e.clientY - phys.current.lastMouseY;
      phys.current.lastMouseX = e.clientX;
      phys.current.lastMouseY = e.clientY;
      playerYawRef.current -= dx * 0.0045;
      phys.current.pitch = THREE.MathUtils.clamp(phys.current.pitch + dy * 0.0035, -0.25, 0.95);
    };

    const handlePointerUp = () => {
      phys.current.dragging = false;
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        clearAllInput();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    window.addEventListener("blur", clearAllInput);
    window.addEventListener("contextmenu", clearAllInput);
    window.addEventListener("pointercancel", clearAllInput);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    dom.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
      window.removeEventListener("blur", clearAllInput);
      window.removeEventListener("contextmenu", clearAllInput);
      window.removeEventListener("pointercancel", clearAllInput);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      dom.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
    };
  }, [gl, playerYawRef, touchInputRef]);

  useFrame(({ clock }, dt) => {
    if (!active) return;
    dt = Math.min(dt, 0.05);
    const t = clock.elapsedTime;
    const p = phys.current;
    const pos = playerPosRef.current;

    let moving = false;
    let isSprinting = false;

    if (!paused) {
      const k = keys.current;
      const touch = touchInputRef.current;
      const f = (k.KeyW || k.ArrowUp ? 1 : 0) - (k.KeyS || k.ArrowDown ? 1 : 0) + touch.forward;
      const r = (k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0) + touch.right;
      const rawMag = Math.hypot(f, r);
      const inputMag = Math.min(1, rawMag);

      let moveDx = 0;
      let moveDz = 0;

      if (rawMag > 0.05) {
        if (pathRef.current.length > 0) {
          pathRef.current = [];
          pendingArrivalRef.current = null;
          stuckTimerRef.current = 0;
          cbRef.current.onClearAutoWalk();
        }
        const yaw = playerYawRef.current;
        moveDx = -Math.sin(yaw) * f + Math.cos(yaw) * r;
        moveDz = -Math.cos(yaw) * f - Math.sin(yaw) * r;
        const len = Math.hypot(moveDx, moveDz);
        moveDx /= len;
        moveDz /= len;
        moving = true;
      } else if (pathRef.current.length > 0) {
        // Auto-Walk along waypoints
        const [wx, wz] = pathRef.current[0];
        const dx = wx - pos.x;
        const dz = wz - pos.z;
        const dist = Math.hypot(dx, dz);

        if (dist < 0.42) {
          pathRef.current.shift();
          if (pathRef.current.length === 0) {
            const arrived = pendingArrivalRef.current;
            pendingArrivalRef.current = null;
            cbRef.current.onClearAutoWalk();
            if (arrived) {
              cbRef.current.onArriveChamber(arrived);
            }
          }
        } else {
          moveDx = dx / dist;
          moveDz = dz / dist;
          moving = true;
          // Smoothly orient yaw in direction of auto-walk
          const targetYaw = Math.atan2(-moveDx, -moveDz);
          let diff = targetYaw - playerYawRef.current;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          playerYawRef.current += diff * Math.min(1, dt * 6);
        }
      }

      const wantSprint = (k.ShiftLeft || k.ShiftRight || touch.sprint) && moving;
      if (wantSprint && p.stamina > 0.06) {
        isSprinting = true;
        p.stamina = Math.max(0, p.stamina - dt / 3.5);
      } else {
        p.stamina = Math.min(1.0, p.stamina + dt / 4.2);
      }

      if (moving) {
        const prevX = pos.x;
        const prevZ = pos.z;
        const activeWaypoint = pathRef.current[0];
        const prevDist = activeWaypoint
          ? Math.hypot(activeWaypoint[0] - prevX, activeWaypoint[1] - prevZ)
          : 0;
        const baseSpeed = isSprinting ? 6.4 : pathRef.current.length > 0 ? 4.6 : 3.7;
        const speed = pathRef.current.length > 0 ? baseSpeed : baseSpeed * inputMag;
        const [nx, nz] = pushAgainstCastleWalls(
          pos.x + moveDx * speed * dt,
          pos.z + moveDz * speed * dt
        );
        pos.x = nx;
        pos.z = nz;

        if (activeWaypoint) {
          const nextDist = Math.hypot(activeWaypoint[0] - pos.x, activeWaypoint[1] - pos.z);
          const progress = prevDist - nextDist;
          if (progress < speed * dt * 0.15) {
            stuckTimerRef.current += dt;
            if (stuckTimerRef.current > 0.55) {
              pathRef.current = [];
              pendingArrivalRef.current = null;
              stuckTimerRef.current = 0;
              cbRef.current.onClearAutoWalk();
            }
          } else {
            stuckTimerRef.current = 0;
          }
        }

        if (groupRef.current) {
          const facing = Math.atan2(moveDx, moveDz);
          groupRef.current.rotation.y = shortestAngleStep(
            groupRef.current.rotation.y,
            facing,
            Math.min(1, dt * 12)
          );
        }

        const stride = Math.sin(t * (isSprinting ? 14 : 9)) * 0.42;
        if (leftLegRef.current) leftLegRef.current.rotation.x = stride;
        if (rightLegRef.current) rightLegRef.current.rotation.x = -stride;

        // Footstep audio cadence
        p.stepTimer -= dt;
        if (p.stepTimer <= 0) {
          p.stepTimer = isSprinting ? 0.28 : 0.44;
          CastleAudio.playFootstep(pos.z > 0.4);
        }
      } else {
        if (leftLegRef.current) leftLegRef.current.rotation.x = 0;
        if (rightLegRef.current) rightLegRef.current.rotation.x = 0;
        p.stepTimer = 0.1;
      }

      // Jump
      if (k.Space && p.y === 0) {
        p.vy = 4.6;
      }
    }

    // Gravity
    p.vy -= 14 * dt;
    p.y = Math.max(0, p.y + p.vy * dt);
    if (p.y === 0) p.vy = 0;
    pos.y = p.y;

    // Gate creak audio trigger once when approaching grand doors
    if (!gateCreakedRef.current && Math.abs(pos.z) < 6.4 && Math.abs(pos.x) < 4.2) {
      gateCreakedRef.current = true;
      CastleAudio.playGateCreak();
    }

    if (groupRef.current) {
      groupRef.current.position.set(pos.x, pos.y, pos.z);
    }

    // Lantern subtle sway & flicker (kept in independent world-space pointLight so FPS mode stays lit)
    if (lanternArmRef.current) {
      lanternArmRef.current.rotation.z = Math.sin(t * (moving ? 7 : 1.5)) * 0.08;
    }
    if (lanternLightRef.current) {
      const yawNow = playerYawRef.current;
      if (cameraMode === "fps") {
        lanternLightRef.current.position.set(
          pos.x - Math.sin(yawNow - 0.35) * 0.55,
          pos.y + 1.48 + (moving ? Math.sin(t * 10) * 0.04 : 0),
          pos.z - Math.cos(yawNow - 0.35) * 0.55
        );
      } else {
        const bodyYaw = groupRef.current ? groupRef.current.rotation.y : yawNow;
        lanternLightRef.current.position.set(
          pos.x + Math.cos(bodyYaw) * 0.36 + Math.sin(bodyYaw) * 0.45,
          pos.y + 1.05,
          pos.z - Math.sin(bodyYaw) * 0.36 + Math.cos(bodyYaw) * 0.45
        );
      }
      lanternLightRef.current.intensity = lanternOn ? 4.4 + Math.sin(t * 14) * 0.25 : 0;
    }

    // Camera Positioning by Perspective Mode
    const yaw = playerYawRef.current;
    if (cameraMode === "fps") {
      const bob = moving ? Math.sin(t * 10) * 0.04 : 0;
      camera.position.set(pos.x, pos.y + 1.62 + bob, pos.z);
      const lookX = pos.x - Math.sin(yaw) * 4;
      const lookY = pos.y + 1.58 - Math.sin(p.pitch) * 2.5;
      const lookZ = pos.z - Math.cos(yaw) * 4;
      camera.lookAt(lookX, lookY, lookZ);
    } else if (cameraMode === "tactical") {
      const targetCam = new THREE.Vector3(pos.x + 6.5, 11.5, pos.z + 9.5);
      camera.position.lerp(targetCam, Math.min(1, dt * 6));
      camera.lookAt(pos.x, 1.0, pos.z);
    } else {
      // RE8 Over-the-Shoulder (OTS) perspective
      const dist = 3.2;
      const shoulder = 0.62;
      const cx =
        pos.x + Math.sin(yaw) * Math.cos(p.pitch) * dist + Math.cos(yaw) * shoulder;
      const cy = pos.y + 1.52 + Math.sin(p.pitch) * dist;
      const cz =
        pos.z + Math.cos(yaw) * Math.cos(p.pitch) * dist - Math.sin(yaw) * shoulder;

      const [clampedCx, clampedCz] = sweepCameraAgainstWalls(
        pos.x,
        pos.z,
        cx,
        cz
      );
      camera.position.lerp(new THREE.Vector3(clampedCx, Math.max(0.6, cy), clampedCz), 0.35);
      camera.lookAt(pos.x - Math.sin(yaw) * 2.2, pos.y + 1.45, pos.z - Math.cos(yaw) * 2.2);
    }

    // Proximity chamber detection & throttled HUD sync (~10Hz or on discrete change)
    let nearChamber: ChamberDef | null = null;
    let minD = 2.6;
    for (const c of CHAMBERS) {
      const d = Math.hypot(pos.x - c.position[0], pos.z - c.position[2]);
      const dw = Math.hypot(pos.x - c.waypoint[0], pos.z - c.waypoint[1]);
      const best = Math.min(d, dw);
      if (best < minD) {
        minD = best;
        nearChamber = c;
      }
    }

    const wing = getWingName(pos.x, pos.z);
    const nearId = nearChamber ? nearChamber.id : null;
    p.hudTimer -= dt;

    if (p.hudTimer <= 0 || wing !== p.lastWing || nearId !== p.lastNearId) {
      p.hudTimer = 0.1;
      p.lastWing = wing;
      p.lastNearId = nearId;
      cbRef.current.onHudSync({
        wing,
        nearChamber,
        stamina: p.stamina,
        x: pos.x,
        z: pos.z,
        yaw,
      });
    }
  });

  // Hide explorer character mesh in first-person mode so camera isn't occluded
  const visibleInMode = cameraMode !== "fps";

  return (
    <>
      <pointLight
        ref={lanternLightRef}
        position={[0, 1.2, 10.5]}
        color={loadout.lanternColor}
        intensity={lanternOn ? 4.4 : 0}
        distance={11.5}
        decay={1.75}
      />

      <group ref={groupRef} visible={visibleInMode}>
      {/* Winter Explorer Long Coat */}
      <mesh position={[0, 0.96, 0]} castShadow>
        <capsuleGeometry args={[0.25, 0.72, 8, 16]} />
        <meshStandardMaterial color={loadout.coatColor} roughness={0.78} />
      </mesh>
      {/* Coat Lower Skirt */}
      <mesh position={[0, 0.56, 0]} castShadow>
        <cylinderGeometry args={[0.25, 0.36, 0.46, 12]} />
        <meshStandardMaterial color={loadout.coatColor} roughness={0.82} />
      </mesh>
      {/* Fur / Antique Gold Collar */}
      <mesh position={[0, 1.38, 0.04]}>
        <cylinderGeometry args={[0.22, 0.27, 0.14, 12]} />
        <meshStandardMaterial color={loadout.trimColor} metalness={0.35} roughness={0.55} />
      </mesh>

      {/* Head */}
      <mesh position={[0, 1.6, 0]} castShadow>
        <sphereGeometry args={[0.16, 14, 14]} />
        <meshStandardMaterial color="#DFCBB8" roughness={0.55} />
      </mesh>
      <mesh position={[0, 1.66, -0.02]}>
        <sphereGeometry args={[0.17, 14, 14]} />
        <meshStandardMaterial color="#1A1718" roughness={0.8} />
      </mesh>

      {/* Left Arm */}
      <mesh position={[-0.3, 0.96, 0]} castShadow>
        <capsuleGeometry args={[0.075, 0.48, 6, 10]} />
        <meshStandardMaterial color={loadout.coatColor} roughness={0.78} />
      </mesh>

      {/* Right Arm + Handheld Brass Oil Lantern */}
      <group ref={lanternArmRef} position={[0.31, 1.0, 0.15]}>
        <mesh position={[0, -0.1, 0.1]} rotation-x={-0.6} castShadow>
          <capsuleGeometry args={[0.075, 0.46, 6, 10]} />
          <meshStandardMaterial color={loadout.coatColor} roughness={0.78} />
        </mesh>
        {/* Brass Oil Lantern */}
        <group position={[0.04, -0.22, 0.34]}>
          <mesh>
            <cylinderGeometry args={[0.06, 0.07, 0.16, 8]} />
            <meshStandardMaterial
              color={lanternOn ? loadout.lanternColor : "#363A42"}
              emissive={lanternOn ? loadout.lanternColor : "#000000"}
              emissiveIntensity={lanternOn ? 2.2 : 0}
              transparent
              opacity={0.9}
            />
          </mesh>
          <mesh position={[0, 0.1, 0]}>
            <coneGeometry args={[0.08, 0.06, 8]} />
            <meshStandardMaterial color="#C8A252" metalness={0.85} roughness={0.25} />
          </mesh>
        </group>
      </group>

      {/* Boots / Legs */}
      <mesh ref={leftLegRef} position={[-0.13, 0.34, 0]} castShadow>
        <capsuleGeometry args={[0.085, 0.56, 6, 10]} />
        <meshStandardMaterial color="#0E1016" roughness={0.7} />
      </mesh>
      <mesh ref={rightLegRef} position={[0.13, 0.34, 0]} castShadow>
        <capsuleGeometry args={[0.085, 0.56, 6, 10]} />
        <meshStandardMaterial color="#0E1016" roughness={0.7} />
      </mesh>
    </group>
    </>
  );
}
