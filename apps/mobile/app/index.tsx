import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { AppText } from '../src/components/common/AppText';
import { AppButton } from '../src/components/common/AppButton';
import { WaxSeal } from '../src/components/book/WaxSeal';
import { NameInputModal } from '../src/components/common/NameInputModal';
import { useUserName } from '../src/hooks/useUserName';
import { useStoredStories } from '../src/hooks/useStoredStories';
import { colors, fontFamilies, lineHeights, spacing } from '../src/theme';

const PARCHMENT_BACKGROUND = '#F5EAD2';
const TALESMITH_OVERLAY = require('../assets/images/talesmith-overlay.png');

const BackgroundOverlay = () => (
  <View
    style={styles.backgroundOverlay}
    pointerEvents="none"
    accessible={false}
    importantForAccessibility="no"
  >
    <Image
      source={TALESMITH_OVERLAY}
      style={styles.backgroundImage}
      resizeMode="cover"
    />
  </View>
);

export default function HomeScreen() {
  const router = useRouter();
  const ornament = useRef(new Animated.Value(0)).current;
  const title = useRef(new Animated.Value(0)).current;
  const sub = useRef(new Animated.Value(0)).current;
  const seal = useRef(new Animated.Value(0)).current;
  const signature = useRef(new Animated.Value(0)).current;
  const button = useRef(new Animated.Value(0)).current;
  const library = useRef(new Animated.Value(0)).current;
  const footer = useRef(new Animated.Value(0)).current;

  const { name, setName, loaded: nameLoaded } = useUserName();
  const { loaded: storiesLoaded } = useStoredStories();
  const [modalVisible, setModalVisible] = useState(false);

  const initial = name?.[0]?.toUpperCase() ?? 'T';
  const isReady = nameLoaded && storiesLoaded;

  useEffect(() => {
    if (!isReady) return;
    Animated.stagger(220, [
      Animated.timing(ornament, { toValue: 1, duration: 850, useNativeDriver: true }),
      Animated.timing(title, { toValue: 1, duration: 950, useNativeDriver: true }),
      Animated.timing(sub, { toValue: 1, duration: 950, useNativeDriver: true }),
      Animated.timing(seal, { toValue: 1, duration: 1050, useNativeDriver: true }),
      Animated.timing(signature, { toValue: 1, duration: 850, useNativeDriver: true }),
      Animated.timing(button, { toValue: 1, duration: 900, useNativeDriver: true }),
      Animated.timing(library, { toValue: 1, duration: 850, useNativeDriver: true }),
      Animated.timing(footer, { toValue: 1, duration: 850, useNativeDriver: true }),
    ]).start();
  }, [isReady, ornament, title, sub, seal, signature, button, library, footer]);

  const fadeUp = (value: Animated.Value) => ({
    opacity: value,
    transform: [
      {
        translateY: value.interpolate({
          inputRange: [0, 1],
          outputRange: [16, 0],
        }),
      },
    ],
  });

  const handleBegin = () => {
    router.push('/story-select');
  };

  const handleLibrary = () => {
    router.push('/library');
  };

  if (!isReady) {
    return (
      <View style={styles.root}>
        <StatusBar style="dark" />
        <BackgroundOverlay />
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <StatusBar style="dark" />
      <BackgroundOverlay />

      <SafeAreaView style={styles.safeArea} edges={['top', 'right', 'bottom', 'left']}>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <Animated.View style={fadeUp(ornament)}>
            <View style={styles.ornamentRow}>
              <View style={styles.ornamentRule} />
              <AppText variant="label" style={styles.ornamentText}>
                TaleSmith
              </AppText>
              <View style={styles.ornamentRule} />
            </View>
          </Animated.View>

          <Animated.View style={[fadeUp(title), styles.titleWrap]}>
            <Text style={styles.title}>
              A letter has arrived with your name written in{' '}
              <Text style={styles.titleGold}>gold</Text>.
            </Text>
          </Animated.View>

          <Animated.View style={[fadeUp(sub), styles.subWrap]}>
            <AppText variant="body" align="center" style={styles.subText}>
              Every choice you make will shape the story waiting inside.
            </AppText>
          </Animated.View>

          <Animated.View style={[fadeUp(seal), styles.sealWrap]}>
            <WaxSeal size={120} letter={initial} />
          </Animated.View>

          <Animated.View style={[fadeUp(signature), styles.signatureWrap]}>
            <Pressable
              onPress={() => setModalVisible(true)}
              hitSlop={12}
              style={({ pressed }) => [
                styles.nameEditContainer,
                pressed && styles.nameEditContainerPressed,
              ]}
            >
              <View style={styles.nameEditContent}>
                {name ? (
                  <>
                    <AppText variant="bodyItalic" align="center" style={styles.signatureText}>
                      for {name}
                    </AppText>
                    <MaterialCommunityIcons
                      name="pencil"
                      size={14}
                      color={colors.gold}
                      style={styles.editIcon}
                    />
                  </>
                ) : (
                  <>
                    <MaterialCommunityIcons
                      name="pencil"
                      size={16}
                      color={colors.goldDeep}
                      style={styles.editIconPlaceholder}
                    />
                    <AppText variant="bodyItalic" align="center" color="goldDeep">
                      Tap to sign your name
                    </AppText>
                  </>
                )}
              </View>
            </Pressable>
          </Animated.View>

          <Animated.View style={fadeUp(button)}>
            <AppButton label="Begin a new tale" onPress={handleBegin} />
          </Animated.View>

          <Animated.View style={[fadeUp(library), styles.libraryWrap]}>
            <Pressable onPress={handleLibrary} hitSlop={10}>
              <AppText variant="bodyItalic" align="center" color="goldDeep">
                Open the library {'>'}
              </AppText>
            </Pressable>
          </Animated.View>

          <Animated.View style={[fadeUp(footer), styles.footerWrap]}>
            <AppText variant="caption" align="center" style={styles.footer}>
              Crafted by lamplight
            </AppText>
          </Animated.View>
        </ScrollView>
      </SafeAreaView>

      <NameInputModal
        visible={modalVisible}
        initialName={name}
        onClose={() => setModalVisible(false)}
        onSave={setName}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: PARCHMENT_BACKGROUND,
  },
  backgroundOverlay: {
    ...StyleSheet.absoluteFillObject,
  },
  backgroundImage: {
    width: '100%',
    height: '100%',
  },
  safeArea: {
    flex: 1,
  },
  scroll: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingVertical: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ornamentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xl,
  },
  ornamentRule: {
    width: 28,
    height: 1,
    backgroundColor: colors.gold,
    opacity: 0.6,
    marginHorizontal: spacing.md,
  },
  ornamentText: {
    fontSize: 11,
    letterSpacing: 8,
    color: colors.goldDeep,
  },
  titleWrap: {
    maxWidth: 340,
  },
  title: {
    fontFamily: fontFamilies.displayItalic,
    fontSize: 30,
    lineHeight: Math.round(30 * lineHeights.tight),
    color: colors.ink,
    textAlign: 'center',
  },
  titleGold: {
    fontFamily: fontFamilies.displayBold,
    color: colors.goldDeep,
    fontStyle: 'italic',
  },
  subWrap: {
    marginTop: spacing.lg,
    maxWidth: 320,
  },
  subText: {
    color: colors.inkFaded,
  },
  sealWrap: {
    marginTop: spacing['2xl'],
    marginBottom: spacing.md,
  },
  signatureWrap: {
    marginBottom: spacing.xl,
  },
  nameEditContainer: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.gold,
    borderStyle: 'dashed',
    backgroundColor: 'transparent',
  },
  nameEditContainerPressed: {
    backgroundColor: colors.gold,
    opacity: 0.08,
  },
  nameEditContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  signatureText: {
    color: colors.inkFaded,
  },
  editIcon: {
    marginLeft: spacing.xs,
  },
  editIconPlaceholder: {
    marginRight: spacing.xs,
  },
  libraryWrap: {
    marginTop: spacing.lg,
  },
  footerWrap: {
    marginTop: spacing['2xl'],
  },
  footer: {
    fontSize: 9,
    letterSpacing: 5,
    color: colors.goldDeep,
  },
});
