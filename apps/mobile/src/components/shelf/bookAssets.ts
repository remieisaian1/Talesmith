/**
 * Static asset map for the pre-rendered cover art.
 * Metro requires literal require() calls, so this file is explicit.
 * Regenerate images with: node scripts/generate-covers.mjs
 */

export interface BookFaces {
  front: number;
  spine: number;
  back: number;
}

export const BOOK_ASSETS: Record<string, BookFaces> = {
  'orchard-of-small-hours': {
    front: require('../../../assets/books/orchard-of-small-hours-front.png'),
    spine: require('../../../assets/books/orchard-of-small-hours-spine.png'),
    back: require('../../../assets/books/orchard-of-small-hours-back.png'),
  },
  'saltwater-almanac': {
    front: require('../../../assets/books/saltwater-almanac-front.png'),
    spine: require('../../../assets/books/saltwater-almanac-spine.png'),
    back: require('../../../assets/books/saltwater-almanac-back.png'),
  },
  'clockmakers-garden': {
    front: require('../../../assets/books/clockmakers-garden-front.png'),
    spine: require('../../../assets/books/clockmakers-garden-spine.png'),
    back: require('../../../assets/books/clockmakers-garden-back.png'),
  },
  'letters-to-a-distant-shore': {
    front: require('../../../assets/books/letters-to-a-distant-shore-front.png'),
    spine: require('../../../assets/books/letters-to-a-distant-shore-spine.png'),
    back: require('../../../assets/books/letters-to-a-distant-shore-back.png'),
  },
  'letter-from-paris': {
    front: require('../../../assets/books/letter-from-paris-front.png'),
    spine: require('../../../assets/books/letter-from-paris-spine.png'),
    back: require('../../../assets/books/letter-from-paris-back.png'),
  },
  'lantern-route': {
    front: require('../../../assets/books/lantern-route-front.png'),
    spine: require('../../../assets/books/lantern-route-spine.png'),
    back: require('../../../assets/books/lantern-route-back.png'),
  },
  'field-guide-to-vanishing': {
    front: require('../../../assets/books/field-guide-to-vanishing-front.png'),
    spine: require('../../../assets/books/field-guide-to-vanishing-spine.png'),
    back: require('../../../assets/books/field-guide-to-vanishing-back.png'),
  },
  'weight-of-honey': {
    front: require('../../../assets/books/weight-of-honey-front.png'),
    spine: require('../../../assets/books/weight-of-honey-spine.png'),
    back: require('../../../assets/books/weight-of-honey-back.png'),
  },
  'cartography-for-dreamers': {
    front: require('../../../assets/books/cartography-for-dreamers-front.png'),
    spine: require('../../../assets/books/cartography-for-dreamers-spine.png'),
    back: require('../../../assets/books/cartography-for-dreamers-back.png'),
  },
  'quiet-machines': {
    front: require('../../../assets/books/quiet-machines-front.png'),
    spine: require('../../../assets/books/quiet-machines-spine.png'),
    back: require('../../../assets/books/quiet-machines-back.png'),
  },
  'tides-of-the-inland-sea': {
    front: require('../../../assets/books/tides-of-the-inland-sea-front.png'),
    spine: require('../../../assets/books/tides-of-the-inland-sea-spine.png'),
    back: require('../../../assets/books/tides-of-the-inland-sea-back.png'),
  },
  'midnight-library': {
    front: require('../../../assets/books/midnight-library-front.png'),
    spine: require('../../../assets/books/midnight-library-spine.png'),
    back: require('../../../assets/books/midnight-library-back.png'),
  },
  'astronomers-supper': {
    front: require('../../../assets/books/astronomers-supper-front.png'),
    spine: require('../../../assets/books/astronomers-supper-spine.png'),
    back: require('../../../assets/books/astronomers-supper-back.png'),
  },
  'notes-from-the-winter-house': {
    front: require('../../../assets/books/notes-from-the-winter-house-front.png'),
    spine: require('../../../assets/books/notes-from-the-winter-house-spine.png'),
    back: require('../../../assets/books/notes-from-the-winter-house-back.png'),
  },
  'apprentice-of-echoes': {
    front: require('../../../assets/books/apprentice-of-echoes-front.png'),
    spine: require('../../../assets/books/apprentice-of-echoes-spine.png'),
    back: require('../../../assets/books/apprentice-of-echoes-back.png'),
  },
  'ledger-of-borrowed-things': {
    front: require('../../../assets/books/ledger-of-borrowed-things-front.png'),
    spine: require('../../../assets/books/ledger-of-borrowed-things-spine.png'),
    back: require('../../../assets/books/ledger-of-borrowed-things-back.png'),
  },
  'runner-of-rooftops': {
    front: require('../../../assets/books/runner-of-rooftops-front.png'),
    spine: require('../../../assets/books/runner-of-rooftops-spine.png'),
    back: require('../../../assets/books/runner-of-rooftops-back.png'),
  },
  'songs-for-the-departing': {
    front: require('../../../assets/books/songs-for-the-departing-front.png'),
    spine: require('../../../assets/books/songs-for-the-departing-spine.png'),
    back: require('../../../assets/books/songs-for-the-departing-back.png'),
  },
  'staircase-at-the-end-of-the-garden': {
    front: require('../../../assets/books/staircase-at-the-end-of-the-garden-front.png'),
    spine: require('../../../assets/books/staircase-at-the-end-of-the-garden-spine.png'),
    back: require('../../../assets/books/staircase-at-the-end-of-the-garden-back.png'),
  },
};
