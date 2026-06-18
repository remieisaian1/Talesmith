/**
 * TaleSmith palette.
 * Parchment, ink, gold, wax red, plum shadow.
 * No bright modern colors anywhere.
 */
export const colors = {
  parchment: '#EFE3C8',
  parchmentLight: '#F5EDD5',
  parchmentWarm: '#E8D5B0',

  ink: '#2A1810',
  inkFaded: '#6B4F3A',
  inkQuiet: '#8C7458',

  gold: '#C9A961',
  goldBright: '#DCC180',
  goldDeep: '#8B7530',

  waxRed: '#8B2C2C',
  waxRedDeep: '#6B1F1F',
  waxRedLight: '#B14848',

  plum: '#3D2440',
  plumDeep: '#2A1730',

  // Semantic aliases for convenience
  background: '#EFE3C8',
  surface: '#F5EDD5',
  textPrimary: '#2A1810',
  textSecondary: '#6B4F3A',
  textMuted: '#8C7458',
  accent: '#C9A961',
} as const;

export type ColorKey = keyof typeof colors;
