import React, { useMemo } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { CatalogBook } from './catalog';
import type { LoadedBookTextures } from './loadTextures';

/**
 * A clothbound hardcover built to match the reference "Complete Shelf" look:
 * rounded cover boards, inset page block, headbands, and pre-rendered
 * editorial artwork on the front, spine, and back faces.
 *
 * Local axes: X = cover width, Y = height, Z = thickness.
 * The front cover faces +Z; the spine is on -X.
 */

export const BOOK_WIDTH = 1.31;
const PAGE_COLOR = '#e9dfca';
const BOARD = 0.034;

interface Props {
  book: CatalogBook;
  textures: LoadedBookTextures;
  index: number;
}

export const Book3D: React.FC<Props> = ({ book, textures, index }) => {
  const width = BOOK_WIDTH + ((index % 5) - 2) * 0.018;
  const depth = book.thickness;
  const height = book.height;

  const boardMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: book.cover,
        roughness: 0.78,
        metalness: 0,
      }),
    [book.cover]
  );

  const paperMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: PAGE_COLOR,
        roughness: 0.88,
        metalness: 0,
      }),
    []
  );

  const headbandMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: book.accent,
        roughness: 0.62,
        metalness: 0.2,
      }),
    [book.accent]
  );

  const frontMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: textures.front,
        roughness: 0.66,
        metalness: 0.02,
      }),
    [textures.front]
  );

  const backMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: textures.back,
        roughness: 0.66,
        metalness: 0.02,
      }),
    [textures.back]
  );

  const spineMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: textures.spine,
        roughness: 0.7,
        metalness: 0.02,
      }),
    [textures.spine]
  );

  const geometries = useMemo(() => {
    const pageBlock = new RoundedBoxGeometry(
      width - 0.075,
      height - 0.105,
      Math.max(0.08, depth - 0.052),
      3,
      0.018
    );
    const board = new RoundedBoxGeometry(width, height, BOARD, 4, 0.025);
    const spineBoard = new RoundedBoxGeometry(
      0.055,
      height - 0.01,
      depth + 0.012,
      3,
      0.018
    );
    const headband = new THREE.CylinderGeometry(0.017, 0.017, width - 0.1, 10);
    headband.rotateZ(Math.PI / 2);
    const frontPlane = new THREE.PlaneGeometry(width - 0.065, height - 0.065);
    const spinePlane = new THREE.PlaneGeometry(depth - 0.006, height - 0.05);
    return { pageBlock, board, spineBoard, headband, frontPlane, spinePlane };
  }, [width, height, depth]);

  return (
    <group>
      {/* Page block */}
      <mesh geometry={geometries.pageBlock} material={paperMaterial} />

      {/* Cover boards */}
      <mesh
        geometry={geometries.board}
        material={boardMaterial}
        position={[0, 0, depth * 0.5]}
      />
      <mesh
        geometry={geometries.board}
        material={boardMaterial}
        position={[0, 0, -depth * 0.5]}
      />

      {/* Spine board (left edge) */}
      <mesh
        geometry={geometries.spineBoard}
        material={boardMaterial}
        position={[-width * 0.5 + 0.022, 0, 0]}
      />

      {/* Headbands */}
      <mesh
        geometry={geometries.headband}
        material={headbandMaterial}
        position={[0, height * 0.5 - 0.045, 0]}
      />
      <mesh
        geometry={geometries.headband}
        material={headbandMaterial}
        position={[0, -height * 0.5 + 0.045, 0]}
      />

      {/* Artwork faces */}
      <mesh
        geometry={geometries.frontPlane}
        material={frontMaterial}
        position={[0, 0, depth * 0.5 + 0.019]}
      />
      <mesh
        geometry={geometries.frontPlane}
        material={backMaterial}
        position={[0, 0, -depth * 0.5 - 0.019]}
        rotation={[0, Math.PI, 0]}
      />
      <mesh
        geometry={geometries.spinePlane}
        material={spineMaterial}
        position={[-width * 0.5 - 0.011, 0, 0]}
        rotation={[0, -Math.PI / 2, 0]}
      />
    </group>
  );
};
