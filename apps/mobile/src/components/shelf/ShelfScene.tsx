import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber/native';
import { Book3D, BOOK_WIDTH } from './Book3D';
import { CATALOG } from './catalog';
import type { LoadedBookTextures } from './loadTextures';

/**
 * The Complete Shelf — 3D world, matching the reference experience:
 * books shelved spine-out on a walnut shelf; the centred volume pulls
 * forward and turns to present its front cover; inspect brings it close
 * for orbit, pan, and zoom.
 *
 * Continuous values live in a mutable controls object owned by the screen;
 * useFrame reads it every tick so gestures never re-render React.
 */

export interface ShelfControls {
  mode: 'browse' | 'inspect';
  /** Browse target in book-index units (float while dragging). */
  targetIndex: number;
  /** Inspect orbit / zoom / pan. */
  rotX: number;
  rotY: number;
  zoom: number;
  panX: number;
  panY: number;
}

export const createShelfControls = (): ShelfControls => ({
  mode: 'browse',
  targetIndex: 4,
  rotX: 0,
  rotY: 0,
  zoom: 1,
  panX: 0,
  panY: 0,
});

// --- Reference scene constants --------------------------------------------
const SHELF_TOP = 0.02;
const SHELVED_Z = -0.64;
const PRESENTED_Z = 0.4;
const PRESENTED_SCALE = 1.035;
const ROTATION_BUMP = 0.92;
const INSPECT_SCALE = 0.92;
const GAP = 0.045;
/** Parchment, matching the rest of the app. */
const BACKGROUND = '#EFE3C8';
const HALF_FOV_TAN = Math.tan((30 / 2) * (Math.PI / 180));

/** X centre of every slot (books are packed by thickness, spine-out). */
export const SLOT_X: number[] = (() => {
  const xs: number[] = [];
  let cursor = 0;
  for (const book of CATALOG) {
    cursor += book.thickness * 0.5;
    xs.push(cursor);
    cursor += book.thickness * 0.5 + GAP;
  }
  const mid = (xs[0] + xs[xs.length - 1]) / 2;
  return xs.map((x) => x - mid);
})();

const clamp = (v: number, lo: number, hi: number): number =>
  Math.max(lo, Math.min(hi, v));
const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
const smooth = (t: number): number => {
  const v = clamp(t, 0, 1);
  return v * v * (3 - 2 * v);
};
const easeOutCubic = (t: number): number => {
  const v = 1 - clamp(t, 0, 1);
  return 1 - v * v * v;
};

/** Reference inspection idle sway (lift + gentle pitch/yaw/roll). */
const IDLE_LIFT = 0.014;
const IDLE_PITCH = THREE.MathUtils.degToRad(0.28);
const IDLE_YAW = THREE.MathUtils.degToRad(0.48);
const IDLE_ROLL = THREE.MathUtils.degToRad(0.22);

function slotXAt(fi: number): number {
  const i0 = clamp(Math.floor(fi), 0, SLOT_X.length - 1);
  const i1 = clamp(i0 + 1, 0, SLOT_X.length - 1);
  return lerp(SLOT_X[i0], SLOT_X[i1], clamp(fi - i0, 0, 1));
}

interface Props {
  controls: React.MutableRefObject<ShelfControls>;
  textures: Record<string, LoadedBookTextures>;
  onCenterChange: (index: number) => void;
}

export const ShelfScene: React.FC<Props> = ({
  controls,
  textures,
  onCenterChange,
}) => {
  const { camera, scene, size } = useThree();
  const shelfGroup = useRef<THREE.Group>(null);
  const bookRefs = useRef<(THREE.Group | null)[]>([]);
  const scroll = useRef(controls.current.targetIndex);
  const lastCenter = useRef(-1);
  const intro = useRef(0);
  const time = useRef(0);
  const camZ = useRef(6.4);
  const inspectZ = useRef(1.05);

  useEffect(() => {
    // Fit the presented cover to the actual screen aspect so it never
    // leaves the frame on narrow phones.
    const aspect = Math.max(0.3, size.width / Math.max(1, size.height));
    const browseDist = 1.04 / (HALF_FOV_TAN * aspect);
    camZ.current = Math.min(10.5, Math.max(5.0, PRESENTED_Z + browseDist));
    const inspectDist = 0.8 / (HALF_FOV_TAN * aspect);
    inspectZ.current = Math.min(
      camZ.current - 2.4,
      camZ.current - inspectDist
    );
    camera.position.set(0, 1.78, camZ.current + 1.95);
    camera.lookAt(0, 1.28, 0.15);
    scene.background = new THREE.Color(BACKGROUND);
    scene.fog = new THREE.Fog(BACKGROUND, 10, 26);
  }, [camera, scene, size]);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 1 / 20);
    const c = controls.current;
    // Gentler damping constants for a calmer, smoother glide.
    const k = 1 - Math.pow(0.01, delta);
    const kFast = 1 - Math.pow(0.0035, delta);
    time.current += delta;

    // Entrance: slow dolly from above down into the browse position.
    if (intro.current < 1) {
      intro.current = Math.min(1, intro.current + delta / 1.9);
      const e = easeOutCubic(intro.current);
      camera.position.set(
        0,
        lerp(1.78, 1.42, e),
        lerp(camZ.current + 1.95, camZ.current, e)
      );
      camera.lookAt(0, 1.28, 0.15);
    }

    const target = clamp(c.targetIndex, 0, CATALOG.length - 1);
    scroll.current = lerp(scroll.current, target, k);
    if (shelfGroup.current) {
      shelfGroup.current.position.x = -slotXAt(scroll.current);
    }

    const center = Math.round(target);
    if (center !== lastCenter.current) {
      lastCenter.current = center;
      onCenterChange(center);
    }

    for (let i = 0; i < CATALOG.length; i++) {
      const g = bookRefs.current[i];
      if (!g) continue;
      const book = CATALOG[i];
      const baseY = SHELF_TOP + book.height * 0.5;

      // How "present" this book is: 1 when centred, 0 when shelved.
      const presence = smooth(1 - Math.abs(scroll.current - i));

      if (c.mode === 'inspect' && i === center) {
        const t = time.current;
        const s = INSPECT_SCALE * c.zoom;
        const lift = Math.sin(t * 0.7) * IDLE_LIFT;
        g.position.x = lerp(g.position.x, SLOT_X[i] + c.panX, kFast);
        g.position.y = lerp(g.position.y, baseY + 0.12 + c.panY + lift, kFast);
        g.position.z = lerp(g.position.z, inspectZ.current, kFast);
        g.rotation.y = lerp(
          g.rotation.y,
          c.rotY + Math.sin(t * 0.6) * IDLE_YAW,
          kFast
        );
        g.rotation.x = lerp(
          g.rotation.x,
          c.rotX + Math.sin(t * 0.45) * IDLE_PITCH,
          kFast
        );
        g.rotation.z = lerp(g.rotation.z, Math.sin(t * 0.52) * IDLE_ROLL, kFast);
        g.scale.setScalar(lerp(g.scale.x, s, kFast));
        continue;
      }

      // Browse pose: shelved (spine-out) -> presented (cover forward),
      // arcing through a forward "rotation lane" so covers never clip
      // their neighbours mid-turn.
      const yaw = lerp(Math.PI / 2, 0, presence);
      const z =
        lerp(SHELVED_Z, PRESENTED_Z, presence) +
        Math.sin(presence * Math.PI) * ROTATION_BUMP;
      const scale = lerp(1, PRESENTED_SCALE, presence);

      g.position.x = lerp(g.position.x, SLOT_X[i], kFast);
      g.position.y = lerp(g.position.y, baseY, kFast);
      g.position.z = lerp(g.position.z, z, kFast);
      g.rotation.x = lerp(g.rotation.x, 0, kFast);
      g.rotation.y = lerp(g.rotation.y, yaw, kFast);
      g.rotation.z = lerp(g.rotation.z, 0, kFast);
      g.scale.setScalar(lerp(g.scale.x, scale, kFast));
    }
  });

  return (
    <>
      {/* Reference lighting rig */}
      <hemisphereLight args={['#fff8ea', '#6e5848', 2.4]} />
      <directionalLight position={[3.2, 5.4, 4.6]} intensity={4.6} color="#fff6e7" />
      <directionalLight position={[-4, 3, -2]} intensity={2.1} color="#c8d5e5" />
      <pointLight position={[-2.2, 1.2, 2.6]} intensity={1.2} color="#d79b72" distance={10} decay={2} />

      {/* Warm parchment backdrop planes, matching the app */}
      <mesh position={[0, 4, -3.2]}>
        <planeGeometry args={[34, 18]} />
        <meshStandardMaterial color="#EFE3C8" roughness={0.96} />
      </mesh>
      <mesh position={[0, -1.2, 2]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[36, 18]} />
        <meshStandardMaterial color="#E8D5B0" roughness={0.94} />
      </mesh>

      <group ref={shelfGroup}>
        {CATALOG.map((book, i) => (
          <group
            key={book.id}
            ref={(el) => {
              bookRefs.current[i] = el;
            }}
            position={[SLOT_X[i], SHELF_TOP + book.height * 0.5, SHELVED_Z]}
            rotation={[0, Math.PI / 2, 0]}
          >
            <Book3D book={book} textures={textures[book.id]} index={i} />
          </group>
        ))}
      </group>
    </>
  );
};

export { BOOK_WIDTH };
