import React from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import { useRouter, usePathname } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from './AppText';
import { colors, spacing } from '../../theme';

interface Tab {
  label: string;
  route: '/' | '/library' | '/my-stories' | '/settings';
  glyph: string;
}

const TABS: Tab[] = [
  { label: 'Home', route: '/', glyph: '\u2302' },
  { label: 'Library', route: '/library', glyph: '\u2756' },
  { label: 'Stories', route: '/my-stories', glyph: '\u2727' },
  { label: 'Settings', route: '/settings', glyph: '\u2699' },
];

interface Props {
  /** Use light colours for dark backgrounds (e.g. the Home screen). */
  light?: boolean;
}

/**
 * Bottom tab bar. Rendered by the four destination screens. Story-playing
 * screens omit it so reading stays full-screen.
 */
export const TabBar: React.FC<Props> = ({ light = false }) => {
  const router = useRouter();
  const pathname = usePathname();
  const insets = useSafeAreaInsets();

  const inactiveColor = light ? 'rgba(220,193,128,0.55)' : colors.inkQuiet;
  const activeColor = light ? colors.goldBright : colors.goldDeep;
  const ruleColor = light ? 'rgba(220,193,128,0.4)' : colors.goldDeep;

  const go = (route: Tab['route'], active: boolean) => {
    if (active) return;
    router.replace(route);
  };

  return (
    <View
      style={[
        styles.bar,
        { paddingBottom: Math.max(insets.bottom, spacing.sm), backgroundColor: light ? 'transparent' : colors.parchment },
      ]}
    >
      <View style={[styles.rule, { backgroundColor: ruleColor }]} />
      <View style={styles.row}>
        {TABS.map(tab => {
          const active =
            tab.route === '/' ? pathname === '/' : pathname.startsWith(tab.route);
          return (
            <Pressable
              key={tab.route}
              style={styles.tab}
              hitSlop={8}
              onPress={() => go(tab.route, active)}
            >
              <AppText
                variant="display"
                style={[styles.glyph, { color: active ? activeColor : inactiveColor }]}
              >
                {tab.glyph}
              </AppText>
              <AppText
                variant="caption"
                style={[styles.label, { color: active ? activeColor : inactiveColor }]}
              >
                {tab.label}
              </AppText>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  bar: {
    paddingTop: spacing.sm,
  },
  rule: {
    height: 1,
    opacity: 0.4,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-start',
  },
  tab: {
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    minWidth: 64,
  },
  glyph: {
    fontSize: 18,
    marginBottom: 2,
  },
  label: {
    fontSize: 9,
    letterSpacing: 2,
  },
});
