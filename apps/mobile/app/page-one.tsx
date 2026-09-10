import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  StyleSheet,
  Animated,
  ScrollView,
  Dimensions,
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '../src/components/common/AppText';
import { LetterStrip } from '../src/components/book/LetterStrip';
import { useInkReveal } from '../src/hooks/useInkReveal';
import { BackToStory } from '../src/components/common/BackToStory';
import { BookHeader } from '../src/components/common/BookHeader';
import { clearActiveSession, getSelectedStory } from '../src/store/storyStore';
import { startBookProgress, getBookProgress } from '../src/store/progressStore';
import { getStory } from '../src/data/stories';
import { colors, spacing, fontFamilies, lineHeights } from '../src/theme';

const { height: screenHeight } = Dimensions.get('window');

const OPENINGS = {
  'letter-from-paris': {
    line: 'You were not supposed to find this letter.',
    choices: [
      { id: 'open', label: 'Open the letter' },
      { id: 'first-line', label: 'Let the gold ink pull you closer' },
      { id: 'set-down', label: 'Set the letter down' },
    ],
  },
  'midnight-library': {
    line: 'A book waits on your doorstep, your name written across it in gold.',
    choices: [
      { id: 'open', label: 'Open the book' },
      { id: 'first-line', label: 'Trace the gold letters of your name' },
      { id: 'set-down', label: 'Leave the book unopened' },
    ],
  },
};

const DEFAULT_OPENING = OPENINGS['letter-from-paris'];

export default function PageOne() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [opening, setOpening] = useState(DEFAULT_OPENING);
  const [storyId, setStoryId] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    getSelectedStory().then(id => {
      if (!mounted) return;
      setStoryId(id);
      if (id && OPENINGS[id as keyof typeof OPENINGS]) {
        setOpening(OPENINGS[id as keyof typeof OPENINGS]);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  // Sequence: card fades in -> ink writes -> choices appear
  const cardOpacity = useRef(new Animated.Value(0)).current;
  const goldLine = useRef(new Animated.Value(0)).current;
  const [startInk, setStartInk] = useState(false);

  const { shown, done } = useInkReveal(opening.line, {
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

    // begin writing once the opened letter has settled in
    const inkTimer = setTimeout(() => setStartInk(true), 900);

    return () => {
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
    // Ensure per-book progress exists so Library/My Stories stay in sync.
    await clearActiveSession();
    const id = storyId ?? (await getSelectedStory());
    if (id) {
      const existing = await getBookProgress(id);
      if (!existing || existing.isCompleted) {
        const story = getStory(id);
        if (story) await startBookProgress(id, story.startSceneId);
      }
    }
    router.replace('/play');
  };

  const showLibraryFrame = storyId === 'midnight-library';

  return (
    <View style={styles.root}>
      {showLibraryFrame && (
        <Image
          source={require('../assets/images/library-frame.png')}
          style={styles.frame}
          resizeMode="contain"
          pointerEvents="none"
        />
      )}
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

      <BackToStory style={[styles.backBtn, { marginTop: spacing.sm }]} />
      {storyId && <BookHeader title={getStory(storyId)?.title ?? ''} />}

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View style={[styles.card, { opacity: cardOpacity }]}>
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
              label={opening.choices[0].label}
              onPress={() => handleChoice(opening.choices[0].id)}
              visible={done}
              appearDelay={150}
            />
            <LetterStrip
              label={opening.choices[1].label}
              onPress={() => handleChoice(opening.choices[1].id)}
              visible={done}
              appearDelay={450}
            />
            <LetterStrip
              label={opening.choices[2].label}
              onPress={() => handleChoice(opening.choices[2].id)}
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
  frame: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
    opacity: 0.5,
  },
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
    paddingTop: spacing['3xl'],
    paddingBottom: spacing['2xl'],
    justifyContent: 'center',
  },
  pageLabel: {
    fontSize: 11,
    letterSpacing: 6,
    marginBottom: spacing.lg,
  },
  backBtn: {
    marginLeft: spacing.lg,
    marginBottom: spacing.sm,
  },
  card: {
    backgroundColor: colors.parchmentLight,
    borderWidth: 1,
    borderColor: colors.goldDeep,
    paddingTop: spacing.xl,
    paddingBottom: spacing.xl,
    paddingHorizontal: spacing.lg,
    // soft folded-paper shadow
    shadowColor: colors.plum,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 24,
    elevation: 6,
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
