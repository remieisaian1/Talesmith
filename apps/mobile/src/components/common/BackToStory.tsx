import React from 'react';
import { Pressable, StyleSheet, ViewStyle } from 'react-native';
import { useRouter } from 'expo-router';
import { AppText } from './AppText';
import { colors, spacing } from '../../theme';

interface Props {
  /** Override the default label. */
  label?: string;
  /** Tint for dark backgrounds. */
  light?: boolean;
  style?: ViewStyle;
}

/**
 * Small persistent control that returns the player to the home screen.
 * Sits at the top-left of a screen, below the safe-area inset (callers
 * pass top spacing via `style`).
 */
export const BackToStory: React.FC<Props> = ({ label = 'Back to story', light = false, style }) => {
  const router = useRouter();

  const handlePress = () => {
    router.replace('/');
  };

  return (
    <Pressable onPress={handlePress} hitSlop={10} style={[styles.btn, style]}>
      <AppText
        variant="caption"
        style={[styles.text, { color: light ? colors.goldBright : colors.goldDeep }]}
      >
        {'\u2190'}  {label}
      </AppText>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  btn: {
    alignSelf: 'flex-start',
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.xs,
  },
  text: {
    fontSize: 10,
    letterSpacing: 3,
  },
});
