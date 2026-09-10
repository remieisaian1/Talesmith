import React, { useRef } from 'react';
import { Pressable, View, StyleSheet, ViewStyle, Animated } from 'react-native';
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
 *
 * Both springy-scale down when pressed and bounce back on release.
 */
export const AppButton: React.FC<AppButtonProps> = ({
  label,
  onPress,
  variant = 'primary',
  style,
}) => {
  const press = useRef(new Animated.Value(0)).current;

  const pressIn = () =>
    Animated.spring(press, { toValue: 1, useNativeDriver: true, speed: 40, bounciness: 0 }).start();
  const pressOut = () =>
    Animated.spring(press, { toValue: 0, useNativeDriver: true, speed: 20, bounciness: 10 }).start();

  const scale = press.interpolate({ inputRange: [0, 1], outputRange: [1, 0.95] });

  if (variant === 'ghost') {
    return (
      <Animated.View style={{ transform: [{ scale }] }}>
        <Pressable
          onPress={onPress}
          onPressIn={pressIn}
          onPressOut={pressOut}
          style={({ pressed }) => [styles.ghost, pressed && styles.ghostPressed, style]}
        >
          <AppText variant="label" color="ink">{label}</AppText>
        </Pressable>
      </Animated.View>
    );
  }

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <Pressable
        onPress={onPress}
        onPressIn={pressIn}
        onPressOut={pressOut}
        style={({ pressed }) => [styles.primaryFrame, pressed && styles.primaryPressed, style]}
      >
        <View style={styles.primaryInner}>
          <View style={styles.primaryLabelWrap}>
            <AppText variant="label" style={styles.primaryLabel}>{label}</AppText>
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  primaryFrame: {
    padding: 2,
    borderRadius: radii.sm + 1,
    backgroundColor: colors.goldDeep,
  },
  primaryPressed: {
    // brighten the gold frame on press; scale handled by Animated wrapper
    backgroundColor: colors.gold,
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
