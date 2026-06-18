import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  StyleSheet,
  Animated,
  ScrollView,
  Dimensions,
  Text,
  Pressable,
} from 'react-native';
import { useRouter } from 'expo-router';
import { AppText } from '../src/components/common/AppText';
import { AppButton } from '../src/components/common/AppButton';
import { WaxSeal } from '../src/components/book/WaxSeal';
import { NameInputModal } from '../src/components/common/NameInputModal';
import { useUserName } from '../src/hooks/useUserName';
import { useStoredStories } from '../src/hooks/useStoredStories';
import { colors, spacing, fontFamilies, lineHeights } from '../src/theme';

const { height: screenHeight } = Dimensions.get('window');

export default function HomeScreen() {
  const router = useRouter();
  // Staggered fade-in for each element
  const ornament = useRef(new Animated.Value(0)).current;
  const title = useRef(new Animated.Value(0)).current;
  const sub = useRef(new Animated.Value(0)).current;
  const seal = useRef(new Animated.Value(0)).current;
  const signature = useRef(new Animated.Value(0)).current;
  const button = useRef(new Animated.Value(0)).current;
  const library = useRef(new Animated.Value(0)).current;
  const footer = useRef(new Animated.Value(0)).current;

  // Persistent state
  const { name, setName, loaded: nameLoaded } = useUserName();
  const { hasStories, loaded: storiesLoaded } = useStoredStories();
  const [modalVisible, setModalVisible] = useState(false);

  // Seal letter follows the user's first initial (uppercased), default "T"
  const initial = name?.[0]?.toUpperCase() ?? 'T';
  const isReady = nameLoaded && storiesLoaded;

  useEffect(() => {
    if (!isReady) return;
    Animated.stagger(280, [
      Animated.timing(ornament, { toValue: 1, duration: 1100, useNativeDriver: true }),
      Animated.timing(title, { toValue: 1, duration: 1300, useNativeDriver: true }),
      Animated.timing(sub, { toValue: 1, duration: 1300, useNativeDriver: true }),
      Animated.timing(seal, { toValue: 1, duration: 1500, useNativeDriver: true }),
      Animated.timing(signature, { toValue: 1, duration: 1100, useNativeDriver: true }),
      Animated.timing(button, { toValue: 1, duration: 1200, useNativeDriver: true }),
      Animated.timing(library, { toValue: 1, duration: 1100, useNativeDriver: true }),
      Animated.timing(footer, { toValue: 1, duration: 1200, useNativeDriver: true }),
    ]).start();
  }, [isReady, ornament, title, sub, seal, signature, button, library, footer]);

  const fadeUp = (v: Animated.Value) => ({
    opacity: v,
    transform: [
      {
        translateY: v.interpolate({
          inputRange: [0, 1],
          outputRange: [16, 0],
        }),
      },
    ],
  });

  const handleBegin = () => {
    router.push('/genre');
  };

  const handleLibrary = () => {
    console.log('Open library');
  };

  // Don't flash unstyled content while AsyncStorage is loading
  if (!isReady) {
    return <View style={styles.scroll} />;
  }

  return (
    <>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View style={fadeUp(ornament)}>
          <View style={styles.ornamentRow}>
            <View style={styles.ornamentRule} />
            <AppText variant="label" style={styles.ornamentText}>TaleSmith</AppText>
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
          <AppText variant="body" align="center" color="inkFaded">
            Every choice you make will shape the story waiting inside.
          </AppText>
        </Animated.View>

        <Animated.View style={[fadeUp(seal), styles.sealWrap]}>
          <WaxSeal size={120} letter={initial} />
        </Animated.View>

        <Animated.View style={[fadeUp(signature), styles.signatureWrap]}>
          <Pressable onPress={() => setModalVisible(true)} hitSlop={10}>
            {name ? (
              <AppText variant="bodyItalic" align="center" color="inkFaded">
                for {name}
              </AppText>
            ) : (
              <AppText variant="bodyItalic" align="center" color="goldDeep">
                ✦  sign your name
              </AppText>
            )}
          </Pressable>
        </Animated.View>

        <Animated.View style={fadeUp(button)}>
          <AppButton label="Begin a new tale" onPress={handleBegin} />
        </Animated.View>

        {hasStories && (
          <Animated.View style={[fadeUp(library), styles.libraryWrap]}>
            <Pressable onPress={handleLibrary} hitSlop={10}>
              <AppText variant="bodyItalic" align="center" color="goldDeep">
                Open my library  →
              </AppText>
            </Pressable>
          </Animated.View>
        )}

        <Animated.View style={[fadeUp(footer), styles.footerWrap]}>
          <AppText variant="caption" align="center" style={styles.footer}>
            Crafted by lamplight
          </AppText>
        </Animated.View>
      </ScrollView>

      <NameInputModal
        visible={modalVisible}
        initialName={name}
        onClose={() => setModalVisible(false)}
        onSave={setName}
      />
    </>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    backgroundColor: colors.parchment,
  },
  content: {
    flexGrow: 1,
    minHeight: screenHeight,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing['3xl'],
    paddingBottom: spacing.xl,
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
    backgroundColor: colors.goldDeep,
    opacity: 0.5,
    marginHorizontal: spacing.md,
  },
  ornamentText: {
    fontSize: 11,
    letterSpacing: 8,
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
  sealWrap: {
    marginTop: spacing['2xl'],
    marginBottom: spacing.md,
  },
  signatureWrap: {
    marginBottom: spacing.xl,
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
  },
});
