import React, { useRef, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Pressable, Animated } from 'react-native';
import { useRouter } from 'expo-router';
import { AppText } from '../src/components/common/AppText';
import { setSelectedStory, clearActiveSession } from '../src/store/storyStore';
import { colors, spacing } from '../src/theme';

interface Portal {
  genre: string;
  glyph: string;
  quote: string;
  available: boolean;
  /** Story this card launches, if any. */
  storyId?: string;
}

const PORTALS: Portal[] = [
  {
    genre: 'Romance',
    glyph: '\u2766',
    quote: 'A message sent at midnight. A secret kept too long.',
    available: true,
    storyId: 'letter-from-paris',
  },
  {
    genre: 'The Midnight Library',
    glyph: '\u2726',
    quote: 'A book appears at midnight, your name written in gold.',
    available: true,
    storyId: 'midnight-library',
  },
  { genre: 'Fantasy', glyph: '\u2727', quote: 'The crown chooses its next keeper.', available: false },
  { genre: 'Horror', glyph: '\u263e', quote: 'The house only appears when it rains.', available: false },
];

export default function GenreScreen() {
  const router = useRouter();

  const handleSelect = async (portal: Portal) => {
    if (!portal.available || !portal.storyId) return;
    await setSelectedStory(portal.storyId);
    await clearActiveSession();
    router.push('/page-one');
  };

  return (
    <View style={styles.root}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={styles.ruleRow}>
            <View style={styles.rule} />
            <AppText variant="label">Choose a door</AppText>
            <View style={styles.rule} />
          </View>
          <AppText variant="display" align="center" style={styles.title}>
            Four worlds await your hand
          </AppText>
        </View>

        {PORTALS.map((portal, i) => (
          <PortalCard key={portal.genre} portal={portal} index={i} onPress={() => handleSelect(portal)} />
        ))}

        <AppText variant="caption" align="center" color="inkQuiet" style={styles.footer}>
          More doors will open soon
        </AppText>
      </ScrollView>
    </View>
  );
}

const PortalCard: React.FC<{ portal: Portal; index: number; onPress: () => void }> = ({
  portal,
  index,
  onPress,
}) => {
  const appear = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const t = setTimeout(() => {
      Animated.timing(appear, { toValue: 1, duration: 700, useNativeDriver: true }).start();
    }, 150 + index * 160);
    return () => clearTimeout(t);
  }, [appear, index]);

  return (
    <Animated.View
      style={{
        opacity: appear,
        transform: [{ translateY: appear.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) }],
      }}
    >
      <Pressable
        onPress={onPress}
        disabled={!portal.available}
        style={({ pressed }) => [
          styles.card,
          !portal.available && styles.cardLocked,
          pressed && portal.available && styles.cardPressed,
        ]}
      >
        <View style={styles.cardInner}>
          <AppText variant="display" align="center" color="goldDeep" style={styles.glyph}>
            {portal.glyph}
          </AppText>
          <AppText variant="label" align="center" style={styles.genre}>
            {portal.genre}
          </AppText>
          <AppText variant="bodyItalic" align="center" color="ink" style={styles.quote}>
            {portal.quote}
          </AppText>
          {!portal.available && (
            <AppText variant="caption" align="center" color="inkQuiet" style={styles.locked}>
              Sealed for now
            </AppText>
          )}
        </View>
      </Pressable>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.parchment },
  content: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing['3xl'],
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
  cardLocked: { opacity: 0.55 },
  cardPressed: {
    backgroundColor: colors.parchmentWarm,
    borderColor: colors.gold,
    transform: [{ translateY: -3 }],
  },
  cardInner: {
    borderWidth: 1,
    borderColor: 'rgba(201,169,97,0.35)',
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
  },
  glyph: { fontSize: 24, marginBottom: spacing.xs },
  genre: { fontSize: 13, letterSpacing: 4, marginBottom: spacing.md, textAlign: 'center' },
  quote: { fontSize: 19, maxWidth: 260 },
  locked: { fontSize: 9, letterSpacing: 4, marginTop: spacing.md },
  footer: { fontSize: 9, letterSpacing: 4, marginTop: spacing.md },
});
