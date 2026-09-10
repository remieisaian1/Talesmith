import { colors } from '../theme';

/**
 * Per-scene atmosphere. Every scene uses the same plain parchment
 * background (#EFE3C8). The only difference between scenes is the
 * ambient particle effect (rain, embers, dust, candle, sparkle) — the
 * background colour never changes.
 */
export type ParticleTheme =
  | 'embers'
  | 'rain'
  | 'dust'
  | 'candle'
  | 'sparkle'
  | 'none';

export interface SceneMood {
  bgTop: string;
  bgBottom: string;
  glow: string;
  surface: string;
  particles: ParticleTheme;
  /** Kept for compatibility; no longer darkens the screen. */
  dim: number;
}

const PARCHMENT = '#EFE3C8';
const NO_GLOW = 'rgba(0,0,0,0)';

/** Shared base: plain parchment, no wash, no glow. */
const base = (particles: ParticleTheme): SceneMood => ({
  bgTop: PARCHMENT,
  bgBottom: PARCHMENT,
  glow: NO_GLOW,
  surface: colors.parchmentLight,
  particles,
  dim: 0,
});

const DEFAULT_MOOD: SceneMood = base('embers');

export const SCENE_MOODS: Record<string, SceneMood> = {
  // --- A Letter from Paris ---
  'scene-1-letter': base('embers'),
  'scene-2-arrival': base('embers'),
  'scene-3-cafe': base('rain'),
  'scene-4-rain': base('rain'),
  'scene-5-bookshop': base('dust'),
  'scene-6-dinner': base('candle'),
  'scene-7-kiss': base('embers'),
  'scene-8-eiffel': base('sparkle'),

  // --- The Midnight Library of Hearts ---
  'lib-1-book': base('embers'),       // the glowing book appears
  'lib-2-library': base('dust'),      // vast shelves, floating dust
  'lib-3-librarian': base('candle'),  // candlelit desk
  'lib-4-almosts': base('dust'),      // faded memory books
  'lib-5-blush': base('embers'),      // warm red-gold romance aisle
  'lib-6-forbidden': base('embers'),  // tense forbidden shelf
  'lib-7-truth': base('rain'),        // rain on the reading-room glass
  'lib-8-final': base('sparkle'),     // glowing final chapter
};

export function getSceneMood(sceneId: string): SceneMood {
  return SCENE_MOODS[sceneId] ?? DEFAULT_MOOD;
}

/** No scene is dark anymore; kept so callers don't break. */
export function isDarkMood(_mood: SceneMood): boolean {
  return false;
}
