import React from 'react';
import { Text, TextProps, StyleSheet, TextStyle } from 'react-native';
import {
  colors,
  fontFamilies,
  fontSizes,
  lineHeights,
  letterSpacing,
  ColorKey,
} from '../../theme';

type Variant =
  | 'display'       // big italic display — Cormorant Garamond italic
  | 'displayBold'   // Cormorant Garamond semibold (non-italic)
  | 'h1'            // section heading (italic)
  | 'h2'            // sub-heading (medium)
  | 'body'          // Lora paragraph
  | 'bodyItalic'    // Lora italic
  | 'label'         // Cinzel uppercase, gold — the "ancient label" style
  | 'caption';      // very small uppercase metadata

interface AppTextProps extends TextProps {
  variant?: Variant;
  color?: ColorKey;
  align?: TextStyle['textAlign'];
}

export const AppText: React.FC<AppTextProps> = ({
  variant = 'body',
  color,
  align,
  style,
  children,
  ...rest
}) => {
  const variantStyle = variantStyles[variant];
  const colorStyle = color ? { color: colors[color] } : null;
  const alignStyle = align ? { textAlign: align } : null;

  return (
    <Text style={[variantStyle, colorStyle, alignStyle, style]} {...rest}>
      {children}
    </Text>
  );
};

const variantStyles = StyleSheet.create<Record<Variant, TextStyle>>({
  display: {
    fontFamily: fontFamilies.displayItalic,
    fontSize: fontSizes['2xl'],
    lineHeight: Math.round(fontSizes['2xl'] * lineHeights.tight),
    color: colors.ink,
  },
  displayBold: {
    fontFamily: fontFamilies.displayBold,
    fontSize: fontSizes['2xl'],
    lineHeight: Math.round(fontSizes['2xl'] * lineHeights.tight),
    color: colors.ink,
  },
  h1: {
    fontFamily: fontFamilies.displayItalic,
    fontSize: fontSizes.xl,
    lineHeight: Math.round(fontSizes.xl * lineHeights.tight),
    color: colors.ink,
  },
  h2: {
    fontFamily: fontFamilies.display,
    fontSize: fontSizes.lg,
    lineHeight: Math.round(fontSizes.lg * lineHeights.normal),
    color: colors.ink,
  },
  body: {
    fontFamily: fontFamilies.body,
    fontSize: fontSizes.base,
    lineHeight: Math.round(fontSizes.base * lineHeights.relaxed),
    color: colors.inkFaded,
  },
  bodyItalic: {
    fontFamily: fontFamilies.bodyItalic,
    fontSize: fontSizes.base,
    lineHeight: Math.round(fontSizes.base * lineHeights.relaxed),
    color: colors.inkFaded,
  },
  label: {
    fontFamily: fontFamilies.label,
    fontSize: fontSizes.sm,
    lineHeight: Math.round(fontSizes.sm * lineHeights.normal),
    color: colors.goldDeep,
    textTransform: 'uppercase',
    letterSpacing: letterSpacing.widest,
  },
  caption: {
    fontFamily: fontFamilies.label,
    fontSize: fontSizes.xs,
    color: colors.inkQuiet,
    textTransform: 'uppercase',
    letterSpacing: letterSpacing.wider,
  },
});
