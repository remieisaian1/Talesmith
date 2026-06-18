/**
 * Typography tokens.
 * Three serifs working together:
 * - Cormorant Garamond: italic display moments
 * - Lora: readable body
 * - Cinzel: all-caps labels (ancient book cover feel)
 */
export const fontFamilies = {
  display: 'CormorantGaramond_500Medium',
  displayItalic: 'CormorantGaramond_500Medium_Italic',
  displayBold: 'CormorantGaramond_600SemiBold',
  body: 'Lora_400Regular',
  bodyItalic: 'Lora_400Regular_Italic',
  bodyBold: 'Lora_500Medium',
  label: 'Cinzel_500Medium',
  labelHeavy: 'Cinzel_600SemiBold',
} as const;

export const fontSizes = {
  xs: 10,
  sm: 12,
  base: 16,
  md: 18,
  lg: 22,
  xl: 28,
  '2xl': 32,
  '3xl': 40,
  '4xl': 52,
} as const;

/** Multipliers — multiply by fontSize to get the RN lineHeight value in px. */
export const lineHeights = {
  tight: 1.2,
  normal: 1.5,
  relaxed: 1.7,
  loose: 1.85,
} as const;

export const letterSpacing = {
  tight: -0.5,
  normal: 0,
  wide: 2,
  wider: 4,
  widest: 6,
  widestPlus: 8,
} as const;
