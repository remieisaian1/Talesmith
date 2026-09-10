import * as THREE from 'three';
import { Asset } from 'expo-asset';
import { BOOK_ASSETS } from './bookAssets';
import { CATALOG } from './catalog';

/**
 * Texture loading for expo-gl.
 *
 * expo-gl's texImage2D accepts an Expo Asset directly as a pixel source,
 * so we hand three.js a texture whose `image.data` is the downloaded asset
 * and mark it as a data texture. This avoids DOM Image objects, which do
 * not exist in React Native.
 */

export interface LoadedBookTextures {
  front: THREE.Texture;
  spine: THREE.Texture;
  back: THREE.Texture;
}

async function loadTexture(moduleId: number): Promise<THREE.Texture> {
  const asset = Asset.fromModule(moduleId);
  await asset.downloadAsync();
  const texture = new THREE.Texture();
  // expo-gl accepts an Expo Asset as the pixel source for texImage2D.
  texture.image = {
    data: asset,
    width: asset.width ?? 1,
    height: asset.height ?? 1,
  };
  (texture as unknown as { isDataTexture: boolean }).isDataTexture = true;
  texture.flipY = true;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = false;
  texture.needsUpdate = true;
  return texture;
}

/** Load every book's three faces. Resolves once all textures are ready. */
export async function loadAllBookTextures(): Promise<
  Record<string, LoadedBookTextures>
> {
  const result: Record<string, LoadedBookTextures> = {};
  await Promise.all(
    CATALOG.map(async (book) => {
      const faces = BOOK_ASSETS[book.id];
      const [front, spine, back] = await Promise.all([
        loadTexture(faces.front),
        loadTexture(faces.spine),
        loadTexture(faces.back),
      ]);
      result[book.id] = { front, spine, back };
    })
  );
  return result;
}
