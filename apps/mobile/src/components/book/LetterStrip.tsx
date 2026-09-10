import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, ViewStyle } from 'react-native';
import { AppText } from '../common/AppText';
import { colors, spacing, radii } from '../../theme';

interface LetterStripProps {
  label: string;
  onPress: () => void;
  /** Delay (ms) before this strip fades in. */
  appearDelay?: number;
  /** When false the strip stays hidden (until enabled). */
  visible?: boolean;
  style?: ViewStyle;
}

/**
 * A choice rendered as a strip of aged letter paper. Fades and slides
 * in after an optional delay, lifts slightly on press.
 */
export const LetterStrip: React.FC<LetterStripProps> = ({
  label,
  onPress,
  appearDelay = 0,
  visible = true,
  style,
}) => {
  const appear = useRef(new Animated.Value(0)).current;
  const press = useRef(new Animated.Value(0)).current; // 0 = rest, 1 = pressed

  useEffect(() => {
    if (!visible) {
      appear.setValue(0);
      return;
    }
    const t = setTimeout(() => {
      Animated.timing(appear, {
        toValue: 1,
        duration: 700,
        useNativeDriver: true,
      }).start();
    }, appearDelay);
    return () => clearTimeout(t);
  }, [visible, appearDelay, appear]);

  const handlePressIn = () => {
    Animated.spring(press, {
      toValue: 1,
      useNativeDriver: true,
      speed: 40,
      bounciness: 0,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(press, {
      toValue: 0,
      useNativeDriver: true,
      speed: 20,
      bounciness: 10,
    }).start();
  };

  const appearY = appear.interpolate({ inputRange: [0, 1], outputRange: [12, 0] });
  const pressScale = press.interpolate({ inputRange: [0, 1], outputRange: [1, 0.96] });

  return (
    <Animated.View
      style={{
        opacity: appear,
        transform: [{ translateY: appearY }, { scale: pressScale }],
      }}
    >
      <Pressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={({ pressed }) => [styles.strip, pressed && styles.pressed, style]}
      >
        <AppText variant="bodyItalic" color="ink" align="center" style={styles.label}>
          {label}
        </AppText>
      </Pressable>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  strip: {
    backgroundColor: colors.parchmentWarm,
    borderWidth: 1,
    borderColor: colors.goldDeep,
    borderRadius: radii.sm,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    marginVertical: spacing.sm,
    // faint inner aging
    shadowColor: colors.ink,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.12,
    shadowRadius: 3,
    elevation: 2,
  },
  pressed: {
    backgroundColor: colors.parchmentLight,
    borderColor: colors.gold,
  },
  label: {
    fontSize: 17,
  },
});
