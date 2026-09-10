import React, { useState, useCallback } from 'react';
import { View, StyleSheet, ScrollView, Animated, Alert, Pressable, type StyleProp, type ViewStyle } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '../src/components/common/AppText';
import { STORY_LIST } from '../src/data/stories';
import {
  getAllProgress,
  statusOf,
  startBookProgress,
  clearBookProgress,
  type BookProgress,
  type BookStatus,
} from '../src/store/progressStore';
import { setSelectedStory } from '../src/store/storyStore';
import type { Story } from '../src/types/story';
import { colors, spacing } from '../src/theme';

const GENRE_TAGS: Record<string, string> = {
  'letter-from-paris': 'Romance \u00b7 Mystery \u00b7 Travel',
  'midnight-library': 'Romance \u00b7 Mystery \u00b7 Magical Realism',
};

export default function LibraryScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [progress, setProgress] = useState<Record<string, BookProgress>>({});

  useFocusEffect(
    useCallback(() => {
      let active = true;
      getAllProgress().then(p => {
        if (active) setProgress(p);
      });
      return () => {
        active = false;
      };
    }, []),
  );

  const beginBook = async (story: Story) => {
    await setSelectedStory(story.id);
    await startBookProgress(story.id, story.startSceneId);
    router.push('/page-one');
  };

  const continueBook = async (story: Story) => {
    await setSelectedStory(story.id);
    router.push('/play');
  };

  const replayBook = (story: Story) => {
    Alert.alert(
      'Start this tale again?',
      'Your saved final chapters will stay, but your current progress will restart.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Restart',
          style: 'destructive',
          onPress: async () => {
            await clearBookProgress(story.id);
            await setSelectedStory(story.id);
            await startBookProgress(story.id, story.startSceneId);
            const next = await getAllProgress();
            setProgress(next);
            router.push('/page-one');
          },
        },
      ],
    );
  };

  const readFinal = (story: Story) => {
    // Jump to My Stories to read saved final chapters for this book
    router.replace('/my-stories');
  };

  return (
    <View style={styles.root}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: insets.top + spacing.xl }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View style={styles.ruleRow}>
            <View style={styles.rule} />
            <AppText variant="label">Your shelf</AppText>
            <View style={styles.rule} />
          </View>
          <AppText variant="display" align="center" style={styles.title}>
            Choose a book to open
          </AppText>
        </View>

        {STORY_LIST.map((story, i) => (
          <BookCard
            key={story.id}
            story={story}
            index={i}
            status={statusOf(progress[story.id] ?? null)}
            onBegin={() => beginBook(story)}
            onContinue={() => continueBook(story)}
            onReplay={() => replayBook(story)}
            onReadFinal={() => readFinal(story)}
          />
        ))}

        <AppText variant="caption" align="center" color="inkQuiet" style={styles.footer}>
          More tales will arrive in time
        </AppText>
      </ScrollView>

    </View>
  );
}

const STATUS_LABEL: Record<BookStatus, string> = {
  new: 'Not yet begun',
  'in-progress': 'In progress',
  completed: 'Completed',
};

type ActionTone = 'begin' | 'continue' | 'replay';

const BookActionButton: React.FC<{
  label: string;
  onPress: () => void;
  tone: ActionTone;
  style?: StyleProp<ViewStyle>;
}> = ({ label, onPress, tone, style }) => (
  <Pressable
    accessibilityRole="button"
    accessibilityLabel={label}
    onPress={onPress}
    style={({ pressed }) => [
      styles.actionPill,
      tone === 'begin' && styles.actionBegin,
      tone === 'continue' && styles.actionContinue,
      tone === 'replay' && styles.actionReplay,
      pressed && styles.actionPressed,
      style,
    ]}
  >
    <AppText
      variant="caption"
      align="center"
      numberOfLines={1}
      adjustsFontSizeToFit
      minimumFontScale={0.86}
      style={[styles.actionLabel, tone === 'replay' && styles.actionReplayLabel]}
    >
      {label}
    </AppText>
  </Pressable>
);

const BookCard: React.FC<{
  story: Story;
  index: number;
  status: BookStatus;
  onBegin: () => void;
  onContinue: () => void;
  onReplay: () => void;
  onReadFinal: () => void;
}> = ({ story, index, status, onBegin, onContinue, onReplay, onReadFinal }) => {
  const appear = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    const t = setTimeout(() => {
      Animated.timing(appear, { toValue: 1, duration: 700, useNativeDriver: true }).start();
    }, 120 + index * 150);
    return () => clearTimeout(t);
  }, [appear, index]);

  return (
    <Animated.View
      style={{
        opacity: appear,
        transform: [{ translateY: appear.interpolate({ inputRange: [0, 1], outputRange: [18, 0] }) }],
      }}
    >
      <View style={styles.card}>
        <View style={styles.cardInner}>
          <AppText variant="display" align="center" color="goldDeep" style={styles.glyph}>
            {'\u2766'}
          </AppText>
          <AppText variant="h1" align="center" color="ink" style={styles.bookTitle}>
            {story.title}
          </AppText>
          <AppText variant="caption" align="center" color="goldDeep" style={styles.tags}>
            {GENRE_TAGS[story.id] ?? 'Romance'}
          </AppText>
          <AppText variant="bodyItalic" align="center" color="inkFaded" style={styles.desc}>
            {story.setting}
          </AppText>
          <AppText variant="caption" align="center" color="inkQuiet" style={styles.status}>
            {STATUS_LABEL[status]}
          </AppText>

          <View style={styles.actions}>
            {status === 'new' && <BookActionButton label="BEGIN" tone="begin" onPress={onBegin} />}
            {status === 'in-progress' && (
              <BookActionButton label="CONTINUE" tone="continue" onPress={onContinue} />
            )}
            {status === 'completed' && (
              <>
                <BookActionButton label="READ FINAL CHAPTER" tone="continue" onPress={onReadFinal} />
                <BookActionButton label="REPLAY" tone="replay" onPress={onReplay} style={styles.replayAction} />
              </>
            )}
          </View>
        </View>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.parchment },
  content: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing['2xl'],
  },
  header: { marginBottom: spacing.xl, alignItems: 'center' },
  ruleRow: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.md },
  rule: { width: 28, height: 1, backgroundColor: colors.goldDeep, opacity: 0.5, marginHorizontal: spacing.md },
  title: { fontSize: 26, maxWidth: 300 },
  card: {
    backgroundColor: colors.parchmentLight,
    borderWidth: 1,
    borderColor: colors.goldDeep,
    marginBottom: spacing.lg,
    padding: 2,
  },
  cardInner: {
    borderWidth: 1,
    borderColor: 'rgba(201,169,97,0.35)',
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
  },
  glyph: { fontSize: 22, marginBottom: spacing.sm, opacity: 0.8 },
  bookTitle: { fontSize: 23, marginBottom: spacing.sm, maxWidth: 280 },
  tags: { fontSize: 9, letterSpacing: 2, marginBottom: spacing.md },
  desc: { fontSize: 14, lineHeight: 21, maxWidth: 290, marginBottom: spacing.md },
  status: { fontSize: 9, letterSpacing: 3, marginBottom: spacing.lg },
  actions: { width: '100%', alignItems: 'center' },
  actionPill: {
    minHeight: 34,
    minWidth: 118,
    maxWidth: '100%',
    borderWidth: 1,
    borderColor: '#B88A2E',
    borderRadius: 999,
    paddingHorizontal: spacing.md + spacing.xs,
    paddingVertical: spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionBegin: {
    backgroundColor: '#3F2A56',
  },
  actionContinue: {
    backgroundColor: '#511317',
  },
  actionReplay: {
    backgroundColor: 'rgba(245, 234, 210, 0.72)',
  },
  actionPressed: {
    opacity: 0.82,
    transform: [{ scale: 0.98 }],
  },
  actionLabel: {
    color: '#FFF8E8',
    fontSize: 11,
    lineHeight: 15,
    letterSpacing: 1.3,
  },
  actionReplayLabel: {
    color: '#511317',
  },
  replayAction: {
    marginTop: spacing.sm,
    minWidth: 92,
  },
  footer: { fontSize: 9, letterSpacing: 4, marginTop: spacing.md },
});
