import data from './catalog.json';

/** TaleSmith edition of The Complete Shelf catalog. */

export type BookMotif =
  | 'lattice'
  | 'corrosion'
  | 'efficiency'
  | 'network'
  | 'boom'
  | 'organization'
  | 'schematic'
  | 'flight'
  | 'circuit'
  | 'orbit'
  | 'branches'
  | 'wave'
  | 'runner'
  | 'gather'
  | 'maze'
  | 'fracture'
  | 'continuum'
  | 'windows'
  | 'steps';

export interface CatalogBook {
  id: string;
  title: string;
  shortTitle: string;
  author: string;
  /** Playable story id, or null for a forthcoming volume. */
  storyId: string | null;
  description: string;
  quote: string;
  quoteBy: string;
  format: string;
  availability: string;
  cover: string;
  accent: string;
  ink: string;
  motif: BookMotif;
  height: number;
  thickness: number;
}

export const IMPRINT: string = data.imprint;
export const TAGLINE: string = data.tagline;
export const CATALOG: CatalogBook[] = data.books as CatalogBook[];
export const BOOK_COUNT = CATALOG.length;
