import React from 'react';
import { View, StyleSheet } from 'react-native';
import { AppText } from './AppText';
import { colors, spacing } from '../../theme';

interface Props {
  title: string;
  light?: boolean;
}

/**
 * Small centred label showing which book the player is currently in.
 * Sits at the top of story screens (page-one, play, ending).
 */
export const BookHeader: React.FC<Props> = ({ title, light = false }) => {
  if (!title) return null;
  const color = light ? colors.goldBright : colors.goldDeep;
  return (
    <View style={styles.wrap}>
      <View style={[styles.rule, { backgroundColor: color }]} />
      <AppText variant="caption" align="center" style={[styles.text, { color }]} numberOfLines={1}>
        {title}
      </AppText>
      <View style={[styles.rule, { backgroundColor: color }]} />
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  rule: {
    width: 18,
    height: 1,
    opacity: 0.5,
    marginHorizontal: spacing.sm,
  },
  text: {
    fontSize: 9,
    letterSpacing: 3,
    maxWidth: 240,
  },
});
