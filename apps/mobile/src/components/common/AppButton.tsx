import React from 'react';
import { Pressable, View, StyleSheet, ViewStyle } from 'react-native';
import { AppText } from './AppText';
import { colors, spacing, radii, fontFamilies, fontSizes, letterSpacing } from '../../theme';

interface AppButtonProps {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'ghost';
  style?: ViewStyle;
}

/**
 * Primary: dark ink button with a gold double-stroke frame.
 * Ghost: transparent button with a single gold border, used for choices.
 */
export const AppButton: React.FC<AppButtonProps> = ({
  label,
  onPress,
  variant = 'primary',
  style,
}) => {
  if (variant === 'ghost') {
    return (
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [
          styles.ghost,
          pressed && styles.ghostPressed,
          style,
        ]}
      >
        <AppText variant="label" color="ink">{label}</AppText>
      </Pressable>
    );
  }

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.primaryFrame,
        pressed && styles.primaryPressed,
        style,
      ]}
    >
      <View style={styles.primaryInner}>
        <View style={styles.primaryLabelWrap}>
          <AppText variant="label" style={styles.primaryLabel}>{label}</AppText>
        </View>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  primaryFrame: {
    padding: 2,
    borderRadius: radii.sm + 1,
    backgroundColor: colors.goldDeep,
  },
  primaryPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
  primaryInner: {
    backgroundColor: colors.ink,
    borderRadius: radii.sm,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl + spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryLabelWrap: {
    alignItems: 'center',
  },
  primaryLabel: {
    color: colors.parchmentLight,
    fontFamily: fontFamilies.label,
    fontSize: fontSizes.sm,
    letterSpacing: letterSpacing.widest,
  },
  ghost: {
    borderWidth: 1,
    borderColor: colors.goldDeep,
    borderRadius: radii.sm,
    paddingVertical: spacing.md - 2,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  ghostPressed: {
    backgroundColor: colors.ink,
    opacity: 0.95,
  },
});
