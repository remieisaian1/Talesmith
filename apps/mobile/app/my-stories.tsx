import React, { useState, useCallback } from 'react';
import { View, StyleSheet, ScrollView, Pressable, Alert, Modal } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '../src/components/common/AppText';
import { LetterStrip } from '../src/components/book/LetterStrip';
import {
  loadSavedStories,
  deleteSavedStory,
  type SavedStory,
} from '../src/store/progressStore';
import { colors, spacing, lineHeights } from '../src/theme';

export default function MyStoriesScreen() {
  const insets = useSafeAreaInsets();
  const [stories, setStories] = useState<SavedStory[]>([]);
  const [reading, setReading] = useState<SavedStory | null>(null);

  const refresh = useCallback(() => {
    let active = true;
    loadSavedStories().then(list => {
      if (active) setStories(list);
    });
    return () => {
      active = false;
    };
  }, []);

  useFocusEffect(refresh);

  const confirmDelete = (s: SavedStory) => {
    Alert.alert('Delete this story?', 'This final chapter will be removed for good.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteSavedStory(s.id);
          refresh();
        },
      },
    ]);
  };

  const fmtDate = (ts: number) =>
    new Date(ts).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });

  return (
    <View style={styles.root}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: insets.top + spacing.xl }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View style={styles.ruleRow}>
            <View style={styles.rule} />
            <AppText variant="label">My stories</AppText>
            <View style={styles.rule} />
          </View>
          <AppText variant="display" align="center" style={styles.title}>
            Your final chapters
          </AppText>
        </View>

        {stories.length === 0 ? (
          <AppText variant="bodyItalic" align="center" color="inkQuiet" style={styles.empty}>
            No final chapters yet. Begin a tale and write your first ending.
          </AppText>
        ) : (
          stories.map(s => (
            <View key={s.id} style={styles.card}>
              <View style={styles.cardInner}>
                <AppText variant="caption" align="center" color="goldDeep" style={styles.ending}>
                  {s.endingType}
                </AppText>
                <AppText variant="h1" align="center" color="ink" style={styles.storyTitle}>
                  {s.title}
                </AppText>
                <AppText variant="bodyItalic" align="center" color="inkFaded" style={styles.origin}>
                  from {s.bookTitle}
                </AppText>
                <AppText variant="caption" align="center" color="inkQuiet" style={styles.date}>
                  {fmtDate(s.createdAt)}
                </AppText>
                <View style={styles.actions}>
                  <LetterStrip label="Read Again" onPress={() => setReading(s)} />
                  <Pressable onPress={() => confirmDelete(s)} style={styles.delete} hitSlop={8}>
                    <AppText variant="caption" align="center" style={styles.deleteText}>
                      Delete
                    </AppText>
                  </Pressable>
                </View>
              </View>
            </View>
          ))
        )}
      </ScrollView>

      {/* Read-again modal */}
      <Modal visible={!!reading} animationType="fade" onRequestClose={() => setReading(null)}>
        <View style={styles.readerRoot}>
          <ScrollView
            contentContainerStyle={[styles.readerContent, { paddingTop: insets.top + spacing.xl }]}
            showsVerticalScrollIndicator={false}
          >
            <AppText variant="label" align="center" style={styles.ending}>
              {reading?.endingType}
            </AppText>
            <AppText variant="display" align="center" color="ink" style={styles.readerTitle}>
              {reading?.title}
            </AppText>
            <AppText variant="bodyItalic" align="center" color="inkQuiet" style={styles.readerSub}>
              {reading?.subtitle}
            </AppText>

            <View style={styles.divider}>
              <View style={styles.dividerLine} />
              <AppText variant="display" color="goldDeep" style={styles.dividerGlyph}>
                {'\u2766'}
              </AppText>
              <View style={styles.dividerLine} />
            </View>

            <AppText variant="body" color="ink" style={styles.readerBody}>
              {reading?.story}
            </AppText>
            <AppText variant="display" align="center" color="ink" style={styles.readerFinal}>
              {reading?.finalLine}
            </AppText>

            <View style={{ marginTop: spacing.xl }}>
              <LetterStrip label="Close" onPress={() => setReading(null)} />
            </View>
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.parchment },
  content: { flexGrow: 1, paddingHorizontal: spacing.lg, paddingBottom: spacing['2xl'] },
  header: { marginBottom: spacing.xl, alignItems: 'center' },
  ruleRow: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.md },
  rule: { width: 28, height: 1, backgroundColor: colors.goldDeep, opacity: 0.5, marginHorizontal: spacing.md },
  title: { fontSize: 26 },
  empty: { fontSize: 16, maxWidth: 280, marginTop: spacing['3xl'], alignSelf: 'center' },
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
  ending: { fontSize: 10, letterSpacing: 4, marginBottom: spacing.sm },
  storyTitle: { fontSize: 22, marginBottom: spacing.xs, maxWidth: 280 },
  origin: { fontSize: 14, marginBottom: spacing.xs },
  date: { fontSize: 9, letterSpacing: 3, marginBottom: spacing.lg },
  actions: { width: '100%', alignItems: 'stretch' },
  delete: { marginTop: spacing.sm, paddingVertical: spacing.sm },
  deleteText: { fontSize: 9, letterSpacing: 3, color: colors.waxRed },
  // reader modal
  readerRoot: { flex: 1, backgroundColor: colors.parchment },
  readerContent: { paddingHorizontal: spacing.lg, paddingBottom: spacing['3xl'] },
  readerTitle: { fontSize: 32, marginBottom: spacing.sm, marginTop: spacing.sm },
  readerSub: { fontSize: 15, marginBottom: spacing.lg },
  divider: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginVertical: spacing.lg },
  dividerLine: { width: 50, height: 1, backgroundColor: colors.goldDeep, opacity: 0.5 },
  dividerGlyph: { fontSize: 16, marginHorizontal: spacing.md, opacity: 0.7 },
  readerBody: { fontSize: 17, lineHeight: Math.round(17 * lineHeights.loose), marginBottom: spacing.xl },
  readerFinal: { fontSize: 22, lineHeight: Math.round(22 * lineHeights.normal), marginBottom: spacing.xl },
});
