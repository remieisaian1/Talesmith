import React, { useEffect, useRef, useState } from 'react';
import { View, StyleSheet, ScrollView, Animated, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '../src/components/common/AppText';
import { AppButton } from '../src/components/common/AppButton';
import { LetterStrip } from '../src/components/book/LetterStrip';
import { BackToStory } from '../src/components/common/BackToStory';
import { BookHeader } from '../src/components/common/BookHeader';
import {
  loadActiveSession,
  clearActiveSession,
  saveToLibrary,
} from '../src/store/storyStore';
import {
  saveFinalStory,
  getBookProgress,
  saveBookProgress,
  type SavedStory,
} from '../src/store/progressStore';
import { getStory } from '../src/data/stories';
import { generateNovel, LOADING_MESSAGES } from '../src/services/storyGenerator';
import type { PlaySession, GeneratedNovel } from '../src/types/story';
import { colors, spacing, lineHeights } from '../src/theme';

const { height: screenHeight } = Dimensions.get('window');

type Phase = 'loading' | 'error' | 'novel';

export default function EndingScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [phase, setPhase] = useState<Phase>('loading');
  const [novel, setNovel] = useState<GeneratedNovel | null>(null);
  const [session, setSession] = useState<PlaySession | null>(null);
  const [msgIndex, setMsgIndex] = useState(0);
  const [saved, setSaved] = useState(false);

  const fade = useRef(new Animated.Value(0)).current;

  // Cycle loading messages
  useEffect(() => {
    if (phase !== 'loading') return;
    const t = setInterval(() => {
      setMsgIndex(i => (i + 1) % LOADING_MESSAGES.length);
    }, 1500);
    return () => clearInterval(t);
  }, [phase]);

  const run = async () => {
    setPhase('loading');
    const s = await loadActiveSession();
    if (!s) {
      setPhase('error');
      return;
    }
    setSession(s);
    try {
      const result = await generateNovel(s);
      setNovel(result);
      setPhase('novel');
      Animated.timing(fade, { toValue: 1, duration: 900, useNativeDriver: true }).start();
    } catch {
      setPhase('error');
    }
  };

  useEffect(() => {
    run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSave = async () => {
    if (!session || !novel) return;
    // Keep the legacy library save for backward compatibility
    await saveToLibrary(session, novel);

    // Save into My Stories (new progress system)
    const story = getStory(session.storyId);
    const saved: SavedStory = {
      id: `${session.storyId}-${Date.now()}`,
      bookId: session.storyId,
      bookTitle: story?.title ?? session.storyTitle,
      title: novel.title,
      subtitle: novel.subtitle,
      endingType: novel.endingType,
      story: novel.story,
      finalLine: novel.finalLine,
      history: [],
      scores: session.scores,
      createdAt: Date.now(),
    };
    await saveFinalStory(saved);

    // Mark this book completed in per-book progress
    const prog = await getBookProgress(session.storyId);
    if (prog) {
      await saveBookProgress({ ...prog, isCompleted: true });
    }

    await clearActiveSession();
    setSaved(true);
  };

  const handleNewTale = async () => {
    await clearActiveSession();
    router.replace('/');
  };

  if (phase === 'loading') {
    return (
      <View style={styles.center}>
        <AppText variant="display" align="center" color="goldDeep" style={styles.loadingGlyph}>
          {'\u2766'}
        </AppText>
        <AppText variant="bodyItalic" align="center" color="inkFaded" style={styles.loadingText}>
          {LOADING_MESSAGES[msgIndex]}
        </AppText>
      </View>
    );
  }

  if (phase === 'error') {
    return (
      <View style={styles.center}>
        <AppText variant="display" align="center" color="ink" style={styles.errorText}>
          The ink faded before the story was complete.
        </AppText>
        <View style={styles.errorButtons}>
          <AppButton label="Try again" onPress={run} />
          <View style={{ height: spacing.md }} />
          <LetterStrip label="Return to the story" onPress={() => router.replace('/play')} />
        </View>
      </View>
    );
  }

  // novel phase
  return (
    <View style={styles.root}>
      <View style={[styles.goldLine, { marginTop: insets.top + spacing.md }]} />
      <BackToStory style={styles.backBtn} />
      {session && <BookHeader title={session.storyTitle} />}
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Animated.View style={{ opacity: fade }}>
          <AppText variant="label" align="center" style={styles.endingType}>
            {novel?.endingType}
          </AppText>
          <AppText variant="display" align="center" color="ink" style={styles.title}>
            {novel?.title}
          </AppText>
          <AppText variant="bodyItalic" align="center" color="inkQuiet" style={styles.subtitle}>
            {novel?.subtitle}
          </AppText>

          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <AppText variant="display" color="goldDeep" style={styles.dividerGlyph}>
              {'\u2766'}
            </AppText>
            <View style={styles.dividerLine} />
          </View>

          <AppText variant="body" color="ink" style={styles.story}>
            {novel?.story}
          </AppText>

          <AppText variant="display" align="center" color="ink" style={styles.finalLine}>
            {novel?.finalLine}
          </AppText>

          <View style={styles.actions}>
            {!saved ? (
              <AppButton label="Save to my library" onPress={handleSave} />
            ) : (
              <AppText variant="bodyItalic" align="center" color="goldDeep" style={styles.savedNote}>
                Saved to your library
              </AppText>
            )}
            <View style={{ height: spacing.md }} />
            <LetterStrip label="Begin another tale" onPress={handleNewTale} />
          </View>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.parchment },
  center: {
    flex: 1,
    backgroundColor: colors.parchment,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  loadingGlyph: { fontSize: 30, marginBottom: spacing.lg, opacity: 0.7 },
  loadingText: { fontSize: 18 },
  errorText: { fontSize: 24, marginBottom: spacing.xl },
  errorButtons: { width: '100%', maxWidth: 320 },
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
  backBtn: {
    marginLeft: spacing.lg,
    marginTop: spacing.md,
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
    paddingBottom: spacing['3xl'],
  },
  endingType: { fontSize: 11, letterSpacing: 6, marginBottom: spacing.md },
  title: { fontSize: 34, marginBottom: spacing.sm },
  subtitle: { fontSize: 15, marginBottom: spacing.lg },
  divider: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginVertical: spacing.lg },
  dividerLine: { width: 50, height: 1, backgroundColor: colors.goldDeep, opacity: 0.5 },
  dividerGlyph: { fontSize: 16, marginHorizontal: spacing.md, opacity: 0.7 },
  story: {
    fontSize: 17,
    lineHeight: Math.round(17 * lineHeights.loose),
    marginBottom: spacing.xl,
  },
  finalLine: {
    fontSize: 22,
    lineHeight: Math.round(22 * lineHeights.normal),
    marginBottom: spacing['2xl'],
  },
  actions: { marginTop: spacing.lg },
  savedNote: { fontSize: 16 },
});
