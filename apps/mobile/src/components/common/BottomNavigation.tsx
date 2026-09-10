import React from 'react';
import {
  Image,
  ImageSourcePropType,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { usePathname, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from './AppText';
import { colors, fontFamilies, spacing } from '../../theme';

export const BOTTOM_NAV_BASE_HEIGHT = 80;

type NavRoute = '/' | '/library' | '/my-stories' | '/settings';

interface NavItem {
  key: string;
  label: string;
  route: NavRoute;
  icon: ImageSourcePropType;
  matches: (pathname: string) => boolean;
}

const NAV_ITEMS: NavItem[] = [
  {
    key: 'home',
    label: 'Home',
    route: '/',
    icon: require('../../../assets/images/nav-home.png'),
    matches: pathname => pathname === '/',
  },
  {
    key: 'bookshelf',
    label: 'Bookshelf',
    route: '/library',
    icon: require('../../../assets/images/nav-bookshelf.png'),
    matches: pathname =>
      pathname === '/library' ||
      pathname === '/genre' ||
      pathname === '/story-select',
  },
  {
    key: 'my-tales',
    label: 'My Tales',
    route: '/my-stories',
    icon: require('../../../assets/images/nav-my-tales.png'),
    matches: pathname =>
      pathname === '/my-stories' ||
      pathname === '/ending',
  },
  {
    key: 'settings',
    label: 'Settings',
    route: '/settings',
    icon: require('../../../assets/images/nav-settings.png'),
    matches: pathname => pathname === '/settings',
  },
];

const IMMERSIVE_ROUTE_ROOTS = ['/play', '/page-one', '/story'];

export const shouldHideBottomNavigation = (pathname: string) =>
  IMMERSIVE_ROUTE_ROOTS.some(
    route => pathname === route || pathname.startsWith(`${route}/`),
  );

interface BottomNavigationProps {
  hidden?: boolean;
}

export const BottomNavigation: React.FC<BottomNavigationProps> = ({ hidden = false }) => {
  const router = useRouter();
  const pathname = usePathname();
  const insets = useSafeAreaInsets();

  if (hidden) return null;

  const bottomInset = Math.max(insets.bottom, spacing.xs);

  const go = (route: NavRoute, active: boolean) => {
    if (!active) router.replace(route);
  };

  return (
    <View style={[styles.bar, { height: BOTTOM_NAV_BASE_HEIGHT + bottomInset, paddingBottom: bottomInset }]}>
      <View style={styles.row}>
        {NAV_ITEMS.map(item => {
          const active = item.matches(pathname);
          const color = active ? colors.goldDeep : 'rgba(107, 79, 58, 0.78)';

          return (
            <Pressable
              key={item.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              accessibilityLabel={item.label}
              hitSlop={6}
              onPress={() => go(item.route, active)}
              style={({ pressed }) => [
                styles.tab,
                active && styles.tabActive,
                pressed && styles.tabPressed,
              ]}
            >
              <View style={[styles.iconHalo, active && styles.iconHaloActive]}>
                <Image
                  source={item.icon}
                  resizeMode="contain"
                  style={[
                    styles.icon,
                    {
                      tintColor: color,
                      opacity: active ? 1 : 0.76,
                    },
                  ]}
                />
              </View>
              <AppText
                variant="caption"
                numberOfLines={1}
                style={[
                  styles.label,
                  {
                    color,
                    opacity: active ? 1 : 0.86,
                  },
                ]}
              >
                {item.label}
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
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 20,
    paddingTop: spacing.sm,
    paddingHorizontal: spacing.sm,
    backgroundColor: 'transparent',
    borderTopWidth: 1,
    borderTopColor: 'rgba(139, 117, 48, 0.72)',
  },
  row: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'stretch',
    justifyContent: 'space-between',
  },
  tab: {
    flex: 1,
    minWidth: 0,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  tabActive: {
    shadowColor: colors.goldDeep,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.18,
    shadowRadius: 7,
  },
  tabPressed: {
    opacity: 0.82,
  },
  iconHalo: {
    width: 44,
    height: 36,
    borderRadius: 0,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
    marginBottom: 2,
  },
  iconHaloActive: {
    backgroundColor: 'transparent',
  },
  icon: {
    width: 35,
    height: 35,
  },
  label: {
    maxWidth: '100%',
    fontFamily: fontFamilies.label,
    fontSize: 12,
    lineHeight: 15,
    letterSpacing: 0,
    textAlign: 'center',
  },
});
