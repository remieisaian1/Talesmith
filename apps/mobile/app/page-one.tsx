import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  StyleSheet,
  Animated,
  ScrollView,
  Dimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '../src/components/common/AppText';
import { WaxSeal } from '../src/components/book/WaxSeal';
import { LetterStrip } from '../src/components/book/LetterStrip';
import { useInkReveal } from '../src/hooks/useInkReveal';
import { useUserName } from '../src/hooks/useUserName';
import { clearActiveSession } from '../src/store/storyStore';
import { colors, spacing, fontFamilies, lineHeights } from '../src/theme';

const { height: screenHeight } = Dimensions.get('window');

const OPENING_LINE = 'You were not supposed to find this letter.';

const CHOICES = [
  { id: 'open', label: 'Open the letter' },
  { id: 'first-line', label: 'Let the gold ink pull you closer' },
  { id: 'set-down', label: 'Set the letter down' },
];

export default function PageOne() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { name } = useUserName();
  const initial = name?.[0]?.toUpperCase() ?? 'T';

  // Sequence: card fades in -> seal cracks -> ink writes -> choices appear
  const cardOpacity = useRef(new Animated.Value(0)).current;
  const goldLine = useRef(new Animated.Value(0)).current;
  const [cracked, setCracked] = useState(false);
  const [startInk, setStartInk] = useState(false);

  const { shown, done } = useInkReveal(OPENING_LINE, {
    enabled: startInk,
    speed: 52,
    startDelay: 300,
  });

  useEffect(() => {
    Animated.timing(goldLine, {
      toValue: 1,
      duration: 1400,
      useNativeDriver: true,
    }).start();

    Animated.timing(cardOpacity, {
      toValue: 1,
      duration: 1000,
      useNativeDriver: true,
    }).start();

    // crack the seal shortly after the card appears
    const crackTimer = setTimeout(() => setCracked(true), 800);
    // begin writing once the seal has finished opening
    const inkTimer = setTimeout(() => setStartInk(true), 2100);

    return () => {
      clearTimeout(crackTimer);
      clearTimeout(inkTimer);
    };
  }, [cardOpacity, goldLine]);

  const handleChoice = async (choiceId: string) => {
    if (choiceId === 'set-down') {
      // Set the letter down -> return to the home screen
      if (router.canGoBack()) {
        router.back();
      } else {
        router.replace('/');
      }
      return;
    }
    // Both "read it all" and "read first line" open the story.
    // Clear any stale session so we always begin at Scene 1.
    await clearActiveSession();
    router.replace('/play');
  };

  return (
    <View style={styles.root}>
      {/* Gold glowing line across the top */}
      <Animated.View
        style={[
          styles.goldLine,
          {
            marginTop: insets.top + spacing.md,
            opacity: goldLine,
            transform: [
              { scaleX: goldLine.interpolate({ inputRange: [0, 1], outputRange: [0.3, 1] }) },
            ],
          },
        ]}
      />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View style={[styles.card, { opacity: cardOpacity }]}>
          {/* Cracked seal sits at the top of the letter */}
          <View style={styles.sealWrap}>
            <WaxSeal size={92} letter={initial} cracked={cracked} />
          </View>

          <AppText variant="caption" align="center" color="inkQuiet" style={styles.innerLabel}>
            The wax seal cracks
          </AppText>

          {/* The line that writes itself in ink */}
          <View style={styles.lineWrap}>
            <AppText variant="display" align="center" style={styles.inkLine}>
              {shown}
              {startInk && !done ? <AppText style={styles.cursor}>|</AppText> : null}
            </AppText>
          </View>

          {/* Choices appear once the sentence finishes */}
          <View style={styles.choices}>
            <LetterStrip
              label={CHOICES[0].label}
              onPress={() => handleChoice(CHOICES[0].id)}
              visible={done}
              appearDelay={150}
            />
            <LetterStrip
              label={CHOICES[1].label}
              onPress={() => handleChoice(CHOICES[1].id)}
              visible={done}
              appearDelay={450}
            />
            <LetterStrip
              label={CHOICES[2].label}
              onPress={() => handleChoice(CHOICES[2].id)}
              visible={done}
              appearDelay={750}
            />
          </View>
        </Animated.View>

        <AppText variant="caption" align="center" color="inkQuiet" style={styles.footer}>
          Page 1
        </AppText>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.parchment,
  },
  goldLine: {
    height: 2,
    marginHorizontal: spacing.xl,
    backgroundColor: colors.gold,
    shadowColor: colors.goldBright,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 8,
    elevation: 4,
  },
  content: {
    flexGrow: 1,
    minHeight: screenHeight * 0.85,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
    paddingBottom: spacing['2xl'],
    justifyContent: 'center',
  },
  pageLabel: {
    fontSize: 11,
    letterSpacing: 6,
    marginBottom: spacing.lg,
  },
  card: {
    backgroundColor: colors.parchmentLight,
    borderWidth: 1,
    borderColor: colors.goldDeep,
    paddingTop: spacing['2xl'],
    paddingBottom: spacing.xl,
    paddingHorizontal: spacing.lg,
    // soft folded-paper shadow
    shadowColor: colors.plum,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 24,
    elevation: 6,
  },
  sealWrap: {
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  innerLabel: {
    fontSize: 9,
    letterSpacing: 4,
    marginBottom: spacing.xl,
  },
  lineWrap: {
    minHeight: 110,
    justifyContent: 'center',
    paddingHorizontal: spacing.sm,
    marginBottom: spacing.xl,
  },
  inkLine: {
    fontSize: 27,
    lineHeight: Math.round(27 * lineHeights.tight),
  },
  cursor: {
    color: colors.goldDeep,
    fontFamily: fontFamilies.display,
  },
  choices: {
    marginTop: spacing.sm,
  },
  footer: {
    fontSize: 9,
    letterSpacing: 4,
    marginTop: spacing['2xl'],
  },
});
