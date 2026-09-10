import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Animated,
  Dimensions,
  Pressable,
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '../src/components/common/AppText';
import { LetterStrip } from '../src/components/book/LetterStrip';
import { BackToStory } from '../src/components/common/BackToStory';
import { SceneAtmosphere } from '../src/components/book/SceneAtmosphere';
import { BookHeader } from '../src/components/common/BookHeader';
import { useUserName } from '../src/hooks/useUserName';
import { useParagraphReveal } from '../src/hooks/useParagraphReveal';
import { useSettings } from '../src/store/SettingsContext';
import { parisStory } from '../src/data/parisStory';
import { getStory } from '../src/data/stories';
import { getSceneMood, isDarkMood } from '../src/data/sceneMoods';
import {
  newSession,
  recordChoice,
  getScene,
  saveActiveSession,
  loadActiveSession,
  getSelectedStory,
} from '../src/store/storyStore';
import {
  saveBookProgress,
  getBookProgress,
  type HistoryChoice,
} from '../src/store/progressStore';
import type { PlaySession, Scene, Choice } from '../src/types/story';
import { colors, spacing, lineHeights } from '../src/theme';

const { height: screenHeight } = Dimensions.get('window');

const PARAS_PER_PAGE = 3;

/**
 * Background art per Midnight Library scene. require() paths must be
 * static literals, so this is a fixed map. Scenes 5-8 have no art yet
 * and simply fall through to plain parchment + particles.
 */
const LIBRARY_SCENE_ART: Record<string, ReturnType<typeof require>> = {
  'lib-1-book': require('../assets/images/lib-scene-1.png'),
  'lib-2-library': require('../assets/images/lib-scene-2.png'),
  'lib-3-librarian': require('../assets/images/lib-scene-3.png'),
  'lib-4-almosts': require('../assets/images/lib-scene-4.png'),
};

const toRoman = (n: number): string => {
  const map: [number, string][] = [
    [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I'],
  ];
  let out = '';
  let v = n;
  for (const [val, sym] of map) {
    while (v >= val) {
      out += sym;
      v -= val;
    }
  }
  return out || 'I';
};

function paginate(text: string, perPage = PARAS_PER_PAGE): string[][] {
  const paras = text
    .split(/\n\s*\n/)
    .map(p => p.trim())
    .filter(Boolean);
  const pages: string[][] = [];
  for (let i = 0; i < paras.length; i += perPage) {
    pages.push(paras.slice(i, i + perPage));
  }
  return pages.length ? pages : [['']];
}

export default function PlayScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { name } = useUserName();
  const playerName = name ?? 'Traveller';

  const [session, setSession] = useState<PlaySession | null>(null);
  const [scene, setScene] = useState<Scene | null>(null);
  const [story, setStory] = useState(parisStory);

  const [mode, setMode] = useState<'scene' | 'response'>('scene');
  const [pageIndex, setPageIndex] = useState(0);
  const [responseText, setResponseText] = useState('');
  const [pendingNext, setPendingNext] = useState<string | null>(null);

  const fade = useRef(new Animated.Value(0)).current;
  const scrollRef = useRef<ScrollView>(null);

  const pages = useMemo(() => {
    if (mode === 'response') return paginate(responseText);
    return scene ? paginate(scene.text) : [['']];
  }, [mode, responseText, scene]);

  const currentParagraphs = pages[pageIndex] ?? [];
  const isLastPage = pageIndex >= pages.length - 1;

  const { reducedMotion, textScale } = useSettings();

  const { visible, allDone, skip } = useParagraphReveal(currentParagraphs, {
    speed: reducedMotion ? 1 : 22,
    gap: reducedMotion ? 0 : 420,
  });

  useEffect(() => {
    let mounted = true;
    (async () => {
      const existing = await loadActiveSession();
      if (!mounted) return;
      if (existing && !existing.completed) {
        const activeStory = getStory(existing.storyId) ?? parisStory;
        setStory(activeStory);
        const last = existing.choices[existing.choices.length - 1];
        const lastScene = last ? getScene(activeStory, last.sceneId) : undefined;
        const lastChoice = lastScene?.choices.find(c => c.id === last?.choiceId);
        const nextId = lastChoice?.nextSceneId ?? activeStory.startSceneId;
        setSession(existing);
        setScene(getScene(activeStory, nextId) ?? null);
      } else {
        const selectedId = await getSelectedStory();
        const chosen = (selectedId && getStory(selectedId)) || parisStory;
        const savedProgress = await getBookProgress(chosen.id);
        setStory(chosen);
        const s: PlaySession =
          savedProgress && !savedProgress.isCompleted
            ? {
                storyId: chosen.id,
                storyTitle: chosen.title,
                playerName,
                startedAt: savedProgress.startedAt,
                choices: savedProgress.history.map(entry => ({
                  sceneId: entry.sceneId,
                  choiceId: entry.choiceId,
                  label: entry.choiceLabel,
                })),
                scores: savedProgress.scores,
                endingPreference: savedProgress.endingPreference as PlaySession['endingPreference'],
                completed: false,
              }
            : newSession(chosen, playerName);
        const sceneId =
          savedProgress && !savedProgress.isCompleted
            ? savedProgress.currentSceneId
            : chosen.startSceneId;
        setSession(s);
        setScene(getScene(chosen, sceneId) ?? getScene(chosen, chosen.startSceneId) ?? null);
        saveActiveSession(s);
      }
      fadeIn();
    })();
    return () => {
      mounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fadeIn = () => {
    fade.setValue(0);
    Animated.timing(fade, { toValue: 1, duration: 700, useNativeDriver: true }).start();
  };

  const scrollTop = () => scrollRef.current?.scrollTo({ y: 0, animated: true });

  const handleTapText = () => {
    if (!allDone) skip();
  };

  const handleTurnPage = () => {
    if (!isLastPage) {
      setPageIndex(i => i + 1);
      fadeIn();
      scrollTop();
    }
  };

  // Back arrow: step to the previous page within the current text.
  // Stays inside the current scene/response so recorded scores aren't
  // disturbed. Disabled on the first page.
  const handlePrevPage = () => {
    if (pageIndex > 0) {
      setPageIndex(i => i - 1);
      fadeIn();
      scrollTop();
    }
  };

  // Forward arrow: same as turning the page, but only valid once the
  // current page has finished typing and there is a next page.
  const handleForwardArrow = () => {
    if (allDone && !isLastPage) {
      handleTurnPage();
    }
  };

  const handleChoice = (choice: Choice) => {
    if (!session || !scene) return;
    const updated = recordChoice(session, scene, choice);
    setSession(updated);
    saveActiveSession(updated);

    // Mirror into per-book progress (history + scores + position + completion)
    const isComplete = !choice.nextSceneId;
    const historyEntry: HistoryChoice = {
      bookId: story.id,
      sceneId: scene.id,
      sceneTitle: scene.title,
      choiceId: choice.id,
      choiceLabel: choice.label,
      responseText: choice.response,
      effects: choice.effects,
      chosenAt: Date.now(),
    };
    (async () => {
      const prev = await getBookProgress(story.id);
      await saveBookProgress({
        bookId: story.id,
        currentSceneId: choice.nextSceneId ?? scene.id,
        history: [...(prev?.history ?? []), historyEntry],
        scores: updated.scores,
        startedAt: prev?.startedAt ?? Date.now(),
        updatedAt: Date.now(),
        isCompleted: isComplete,
        endingPreference: updated.endingPreference,
      });
    })();

    setResponseText(choice.response);
    setPendingNext(choice.nextSceneId ?? null);
    setMode('response');
    setPageIndex(0);
    fadeIn();
    scrollTop();
  };

  const handleAfterResponse = () => {
    if (!session) return;
    if (pendingNext) {
      const next = getScene(story, pendingNext);
      setScene(next ?? null);
      setMode('scene');
      setPageIndex(0);
      setResponseText('');
      setPendingNext(null);
      fadeIn();
      scrollTop();
    } else {
      router.replace('/ending');
    }
  };

  if (!session || !scene) {
    return <View style={styles.root} />;
  }

  const sceneIndex = story.scenes.findIndex(s => s.id === scene.id) + 1;

  // Per-scene background art for the Midnight Library (scenes 5-8 left blank).
  // require() paths must be static literals in React Native.
  const libraryArt =
    story.id === 'midnight-library' ? LIBRARY_SCENE_ART[scene.id] : undefined;

  const mood = getSceneMood(scene.id);
  const darkMood = isDarkMood(mood);
  const textColor: 'parchmentLight' | 'ink' = darkMood ? 'parchmentLight' : 'ink';

  const renderAdvance = () => {
    if (!allDone) return null;

    if (mode === 'scene') {
      if (!isLastPage) {
        return (
          <View style={styles.advance}>
            <LetterStrip label="Turn the page" onPress={handleTurnPage} appearDelay={150} />
          </View>
        );
      }
      return (
        <View style={styles.advance}>
          {scene.choices.map((choice, i) => (
            <LetterStrip
              key={choice.id}
              label={choice.label}
              onPress={() => handleChoice(choice)}
              appearDelay={i * 170}
            />
          ))}
        </View>
      );
    }

    if (!isLastPage) {
      return (
        <View style={styles.advance}>
          <LetterStrip label="Turn the page" onPress={handleTurnPage} appearDelay={150} />
        </View>
      );
    }
    return (
      <View style={styles.advance}>
        <LetterStrip
          label={pendingNext ? 'Continue' : 'Write my final chapter'}
          onPress={handleAfterResponse}
          appearDelay={200}
        />
      </View>
    );
  };

  return (
    <View style={styles.root}>
      {!reducedMotion && <SceneAtmosphere mood={mood} />}

      {libraryArt && (
        <Image
          source={libraryArt}
          style={styles.sceneFrame}
          resizeMode="contain"
          pointerEvents="none"
        />
      )}

      {/* Back to story + chapter nav, below the notch/camera */}
      <View style={[styles.progressBar, { paddingTop: insets.top + spacing.md }]}>
        <BackToStory style={styles.backBtn} />
        <BookHeader title={story.title} />
        <View style={styles.navRow}>
          <Pressable
            onPress={handlePrevPage}
            disabled={pageIndex === 0}
            hitSlop={12}
            style={styles.arrowBtn}
          >
            <AppText
              variant="display"
              color={pageIndex === 0 ? 'inkQuiet' : 'goldDeep'}
              style={[styles.arrow, pageIndex === 0 && styles.arrowDisabled]}
            >
              {'\u2190'}
            </AppText>
          </Pressable>

          <AppText variant="label" align="center" style={styles.chapterCaption}>
            Chapter {toRoman(sceneIndex)}
          </AppText>

          <Pressable
            onPress={handleForwardArrow}
            disabled={!allDone || isLastPage}
            hitSlop={12}
            style={styles.arrowBtn}
          >
            <AppText
              variant="display"
              color={!allDone || isLastPage ? 'inkQuiet' : 'goldDeep'}
              style={[styles.arrow, (!allDone || isLastPage) && styles.arrowDisabled]}
            >
              {'\u2192'}
            </AppText>
          </Pressable>
        </View>
      </View>

      <ScrollView
        ref={scrollRef}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <AppText variant="label" align="center" style={styles.sceneLabel}>
          {scene.title}
        </AppText>

        {/* Centered letter-style box, tinted to the scene mood */}
        <Pressable onPress={handleTapText} style={styles.letterBox}>
          <View style={[styles.letterBoxInner, darkMood && styles.letterBoxInnerDark]}>
            <Animated.View style={{ opacity: fade }}>
              {visible.map((para, i) => (
                <AppText
                  key={`${pageIndex}-${i}`}
                  variant={mode === 'response' ? 'display' : 'body'}
                  color={textColor}
                  align={mode === 'response' ? 'center' : 'justify'}
                  style={[
                    mode === 'response' ? styles.responsePara : styles.bodyPara,
                    { fontSize: (mode === 'response' ? 23 : 18) * textScale },
                  ]}
                >
                  {para}
                </AppText>
              ))}
            </Animated.View>

            {!allDone && (
              <AppText variant="caption" align="center" color="inkQuiet" style={styles.tapHint}>
                tap to continue
              </AppText>
            )}
          </View>
        </Pressable>

        {renderAdvance()}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.parchment },
  sceneFrame: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
    opacity: 0.45,
  },
  progressBar: {
    paddingBottom: spacing.md,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    zIndex: 2,
  },
  backBtn: {
    alignSelf: 'flex-start',
    marginBottom: spacing.sm,
  },
  chapterCaption: { fontSize: 11, letterSpacing: 5, marginHorizontal: spacing.lg },
  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.sm,
  },
  arrowBtn: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  arrow: { fontSize: 24, lineHeight: 26 },
  arrowDisabled: { opacity: 0.3 },
  content: {
    flexGrow: 1,
    minHeight: screenHeight * 0.7,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing['2xl'],
  },
  sceneLabel: { fontSize: 11, letterSpacing: 6, marginBottom: spacing.lg },
  letterBox: {
    backgroundColor: colors.parchmentLight,
    borderWidth: 1,
    borderColor: colors.goldDeep,
    padding: 2,
    // soft folded-paper shadow
    shadowColor: colors.plum,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.16,
    shadowRadius: 20,
    elevation: 5,
  },
  letterBoxInner: {
    borderWidth: 1,
    borderColor: 'rgba(201,169,97,0.35)',
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.lg,
    minHeight: 220,
    justifyContent: 'center',
  },
  letterBoxInnerDark: {
    borderColor: 'rgba(220,193,128,0.45)',
  },
  bodyPara: {
    fontSize: 18,
    lineHeight: Math.round(18 * lineHeights.loose),
    marginBottom: spacing.lg,
  },
  responsePara: {
    fontSize: 23,
    lineHeight: Math.round(23 * lineHeights.normal),
    marginBottom: spacing.lg,
    marginTop: spacing.sm,
  },
  tapHint: { fontSize: 9, letterSpacing: 3, marginTop: spacing.md, opacity: 0.7 },
  advance: { marginTop: spacing.xl },
});
