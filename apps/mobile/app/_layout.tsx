import React from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { Stack, usePathname } from 'expo-router';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { SettingsProvider } from '../src/store/SettingsContext';
import {
  BottomNavigation,
  BOTTOM_NAV_BASE_HEIGHT,
  shouldHideBottomNavigation,
} from '../src/components/common/BottomNavigation';
import { useFonts } from 'expo-font';
import {
  Cinzel_400Regular,
  Cinzel_500Medium,
  Cinzel_600SemiBold,
} from '@expo-google-fonts/cinzel';
import {
  CormorantGaramond_400Regular,
  CormorantGaramond_500Medium,
  CormorantGaramond_500Medium_Italic,
  CormorantGaramond_600SemiBold,
} from '@expo-google-fonts/cormorant-garamond';
import {
  Lora_400Regular,
  Lora_400Regular_Italic,
  Lora_500Medium,
} from '@expo-google-fonts/lora';
import { colors } from '../src/theme';

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Cinzel_400Regular,
    Cinzel_500Medium,
    Cinzel_600SemiBold,
    CormorantGaramond_400Regular,
    CormorantGaramond_500Medium,
    CormorantGaramond_500Medium_Italic,
    CormorantGaramond_600SemiBold,
    Lora_400Regular,
    Lora_400Regular_Italic,
    Lora_500Medium,
  });

  if (!fontsLoaded) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: colors.parchment,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <ActivityIndicator color={colors.goldDeep} />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <SettingsProvider>
        <StatusBar style="dark" />
        <AppShell />
      </SettingsProvider>
    </SafeAreaProvider>
  );
}

function AppShell() {
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  const hideBottomNav = shouldHideBottomNavigation(pathname);
  const bottomReserve = hideBottomNav
    ? 0
    : BOTTOM_NAV_BASE_HEIGHT + Math.max(insets.bottom, 4);

  return (
    <View style={styles.shell}>
      <View style={[styles.stackHost, { marginBottom: bottomReserve }]}>
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: colors.parchment },
            animation: 'fade',
          }}
        />
      </View>
      <BottomNavigation hidden={hideBottomNav} />
    </View>
  );
}

const styles = StyleSheet.create({
  shell: {
    flex: 1,
    backgroundColor: colors.parchment,
  },
  stackHost: {
    flex: 1,
  },
});
