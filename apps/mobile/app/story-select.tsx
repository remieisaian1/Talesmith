import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  ActivityIndicator,
  Animated,
  Easing,
  GestureResponderEvent,
  PanResponder,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Canvas } from '@react-three/fiber/native';
import { AppText } from '../src/components/common/AppText';
import {
  ShelfScene,
  createShelfControls,
} from '../src/components/shelf/ShelfScene';
import { CATALOG, BOOK_COUNT } from '../src/components/shelf/catalog';
import {
  loadAllBookTextures,
  LoadedBookTextures,
} from '../src/components/shelf/loadTextures';
import { setSelectedStory, clearActiveSession } from '../src/store/storyStore';
import { colors, fontFamilies, spacing } from '../src/theme';

/**
 * The Complete Shelf — editorial UI matched to the reference experience:
 * wordmark header, numbered eyebrow, hairline tick index, and a
 * book-details panel with blockquote and format/availability rows.
 */

const BACKGROUND = colors.background;
const HAIRLINE = 'rgba(42, 24, 16, 0.18)';
const REFERENCE_EASE = Easing.bezier(0.22, 1, 0.36, 1);

const pad = (n: number): string => String(n + 1).padStart(2, '0');

export default function StorySelectScreen() {
  const router = useRouter();
  const controls = useRef(createShelfControls());
  const [textures, setTextures] = useState<Record<
    string,
    LoadedBookTextures
  > | null>(null);
  const [mode, setMode] = useState<'browse' | 'inspect'>('browse');
  const [centered, setCentered] = useState(controls.current.targetIndex);

  // --- Animated values -----------------------------------------------------
  /** 0 = browse UI visible, 1 = details panel visible. */
  const focus = useRef(new Animated.Value(0)).current;
  /** Caption swap when the centred book changes. */
  const caption = useRef(new Animated.Value(1)).current;
  /** Whole-screen reveal once textures are ready. */
  const reveal = useRef(new Animated.Value(0)).current;
  const [captionBook, setCaptionBook] = useState(CATALOG[centered]);

  useEffect(() => {
    let mounted = true;
    loadAllBookTextures().then((loaded) => {
      if (mounted) {
        setTextures(loaded);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!textures) return;
    Animated.timing(reveal, {
      toValue: 1,
      duration: 900,
      easing: REFERENCE_EASE,
      useNativeDriver: true,
    }).start();
  }, [textures, reveal]);

  // Caption crossfade when the centred book changes.
  useEffect(() => {
    Animated.timing(caption, {
      toValue: 0,
      duration: 130,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start(() => {
      setCaptionBook(CATALOG[centered]);
      Animated.timing(caption, {
        toValue: 1,
        duration: 240,
        easing: REFERENCE_EASE,
        useNativeDriver: true,
      }).start();
    });
  }, [centered, caption]);

  const animateFocus = useCallback(
    (to: 0 | 1) => {
      Animated.timing(focus, {
        toValue: to,
        duration: 420,
        easing: REFERENCE_EASE,
        useNativeDriver: true,
      }).start();
    },
    [focus]
  );

  const openInspect = useCallback(() => {
    const c = controls.current;
    c.mode = 'inspect';
    c.rotY = 0;
    c.rotX = 0;
    c.zoom = 1;
    c.panX = 0;
    c.panY = 0;
    setMode('inspect');
    animateFocus(1);
  }, [animateFocus]);

  const closeInspect = useCallback(() => {
    controls.current.mode = 'browse';
    setMode('browse');
    animateFocus(0);
  }, [animateFocus]);

  const resetView = useCallback(() => {
    const c = controls.current;
    c.rotY = 0;
    c.rotX = 0;
    c.zoom = 1;
    c.panX = 0;
    c.panY = 0;
  }, []);

  const handleBegin = useCallback(async () => {
    const storyId = CATALOG[centered]?.storyId;
    if (!storyId) return;
    await setSelectedStory(storyId);
    await clearActiveSession();
    router.push('/page-one');
  }, [router, centered]);

  // --- Gestures ------------------------------------------------------------
  const touch = useRef({ lastX: 0, lastY: 0, totalMove: 0, pinchDist: 0 });

  const distance = (e: GestureResponderEvent): number => {
    const t = e.nativeEvent.touches;
    if (t.length < 2) return 0;
    return Math.hypot(t[0].pageX - t[1].pageX, t[0].pageY - t[1].pageY);
  };

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: (e) => {
          touch.current.lastX = e.nativeEvent.pageX;
          touch.current.lastY = e.nativeEvent.pageY;
          touch.current.totalMove = 0;
          touch.current.pinchDist = distance(e);
        },
        onPanResponderMove: (e) => {
          const c = controls.current;
          const touches = e.nativeEvent.touches;
          const x = e.nativeEvent.pageX;
          const y = e.nativeEvent.pageY;
          const dx = x - touch.current.lastX;
          const dy = y - touch.current.lastY;
          touch.current.lastX = x;
          touch.current.lastY = y;
          touch.current.totalMove += Math.abs(dx) + Math.abs(dy);

          if (c.mode === 'browse') {
            c.targetIndex = Math.max(
              -0.4,
              Math.min(BOOK_COUNT - 0.6, c.targetIndex - dx * 0.011)
            );
            return;
          }

          if (touches.length >= 2) {
            const dist = distance(e);
            if (touch.current.pinchDist > 0) {
              const ratio = dist / touch.current.pinchDist;
              c.zoom = Math.max(0.6, Math.min(2.4, c.zoom * ratio));
            }
            touch.current.pinchDist = dist;
            c.panX = Math.max(-1.1, Math.min(1.1, c.panX + dx * 0.0035));
            c.panY = Math.max(-0.9, Math.min(0.9, c.panY - dy * 0.0035));
          } else {
            touch.current.pinchDist = 0;
            c.rotY += dx * 0.011;
            c.rotX = Math.max(-1.25, Math.min(1.25, c.rotX + dy * 0.008));
          }
        },
        onPanResponderRelease: () => {
          const c = controls.current;
          if (c.mode === 'browse') {
            c.targetIndex = Math.max(
              0,
              Math.min(BOOK_COUNT - 1, Math.round(c.targetIndex))
            );
            if (touch.current.totalMove < 10) {
              openInspect();
            }
          }
        },
      }),
    [openInspect]
  );

  // --- Derived animated styles --------------------------------------------
  const browseStyle = {
    opacity: focus.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }),
    transform: [
      {
        translateY: focus.interpolate({
          inputRange: [0, 1],
          outputRange: [0, 12],
        }),
      },
    ],
  };
  const detailsStyle = {
    opacity: focus,
    transform: [
      {
        translateY: focus.interpolate({
          inputRange: [0, 1],
          outputRange: [16, 0],
        }),
      },
    ],
  };
  const captionStyle = {
    opacity: caption,
    transform: [
      {
        translateY: caption.interpolate({
          inputRange: [0, 1],
          outputRange: [8, 0],
        }),
      },
    ],
  };

  const book = CATALOG[centered];

  if (!textures) {
    return (
      <View style={[styles.root, styles.loading]}>
        <ActivityIndicator color={colors.goldDeep} />
        <AppText variant="caption" align="center" color="inkQuiet">
          ASSEMBLING {BOOK_COUNT} VOLUMES
        </AppText>
      </View>
    );
  }

  return (
    <Animated.View style={[styles.root, { opacity: reveal }]}>
      {/* --- Canvas ----------------------------------------------------- */}
      <View style={styles.canvasWrap} {...panResponder.panHandlers}>
        <Canvas
          style={styles.canvas}
          camera={{ fov: 30, near: 0.08, far: 80 }}
          gl={{ antialias: true }}
        >
          <ShelfScene
            controls={controls}
            textures={textures}
            onCenterChange={setCentered}
          />
        </Canvas>

      </View>

      {/* --- Browse caption + tick index -------------------------------- */}
      <Animated.View
        style={[styles.browseBar, browseStyle]}
        pointerEvents={mode === 'browse' ? 'auto' : 'none'}
      >
        <Animated.View style={[captionStyle, styles.captionWrap]}>
          <View style={styles.eyebrow}>
            <AppText variant="caption" color="ink" style={styles.eyebrowText}>
              {pad(centered)}
            </AppText>
            <View style={styles.eyebrowLine} />
            <AppText variant="caption" color="inkQuiet" style={styles.eyebrowText}>
              {String(BOOK_COUNT).padStart(2, '0')}
            </AppText>
          </View>
          <AppText
            variant="display"
            color="ink"
            align="center"
            style={styles.captionTitle}
          >
            {captionBook.shortTitle}
          </AppText>
          <AppText
            variant="bodyItalic"
            color="inkFaded"
            align="center"
            style={styles.captionAuthor}
          >
            {captionBook.author}
          </AppText>
        </Animated.View>

        <Pressable onPress={openInspect} style={styles.inspectBtn}>
          <AppText variant="caption" color="ink" style={styles.inspectBtnText}>
            INSPECT VOLUME
          </AppText>
          <AppText variant="caption" color="goldDeep" style={styles.inspectBtnText}>
            {' ↗'}
          </AppText>
        </Pressable>

        <View style={styles.inputHint}>
          <AppText variant="caption" color="inkQuiet" style={styles.hintText}>
            SWIPE TO BROWSE
          </AppText>
          <View style={styles.hintDot} />
          <AppText variant="caption" color="inkQuiet" style={styles.hintText}>
            TAP TO INSPECT
          </AppText>
        </View>
      </Animated.View>

      {/* --- Book details panel ----------------------------------------- */}
      <Animated.View
        style={[styles.details, detailsStyle]}
        pointerEvents={mode === 'inspect' ? 'auto' : 'none'}
      >
        <View style={styles.detailsTop}>
          <Pressable onPress={closeInspect} hitSlop={10} style={styles.backBtn}>
            <AppText variant="caption" color="ink" style={styles.backText}>
              {'‹  RETURN TO SHELF'}
            </AppText>
          </Pressable>
          <AppText variant="caption" color="inkQuiet" style={styles.positionText}>
            {pad(centered)} / {String(BOOK_COUNT).padStart(2, '0')}
          </AppText>
        </View>

        <ScrollView
          style={styles.detailsScroll}
          contentContainerStyle={styles.detailsContent}
          showsVerticalScrollIndicator={false}
        >
          <AppText variant="caption" color="goldDeep" style={styles.editionEyebrow}>
            LIBRARY EDITION
          </AppText>
          <AppText variant="display" color="ink" style={styles.detailsTitle}>
            {book.title}
          </AppText>
          <AppText variant="bodyItalic" color="inkFaded" style={styles.detailsAuthor}>
            {book.author}
          </AppText>
          <AppText variant="body" color="inkFaded" style={styles.detailsDescription}>
            {book.description}
          </AppText>

          <View style={styles.blockquote}>
            <AppText variant="bodyItalic" color="ink" style={styles.quoteText}>
              “{book.quote}”
            </AppText>
            <AppText variant="caption" color="inkQuiet" style={styles.quoteCite}>
              {book.quoteBy.toUpperCase()}
            </AppText>
          </View>

          <View style={styles.dl}>
            <View style={styles.dlRow}>
              <AppText variant="caption" color="inkQuiet" style={styles.dt}>
                FORMAT
              </AppText>
              <AppText variant="body" color="ink" style={styles.dd}>
                {book.format}
              </AppText>
            </View>
            <View style={styles.dlRow}>
              <AppText variant="caption" color="inkQuiet" style={styles.dt}>
                AVAILABILITY
              </AppText>
              <AppText variant="body" color="ink" style={styles.dd}>
                {book.availability}
              </AppText>
            </View>
          </View>

          {book.storyId ? (
            <Pressable onPress={handleBegin} style={styles.beginLink}>
              <AppText variant="caption" color="ink" style={styles.beginText}>
                BEGIN THIS TALE
              </AppText>
              <AppText variant="caption" color="goldDeep" style={styles.beginText}>
                {'  ↗'}
              </AppText>
            </Pressable>
          ) : null}

          <View style={styles.focusControls}>
            <AppText variant="caption" color="inkQuiet" style={styles.hintText}>
              DRAG TO ORBIT
            </AppText>
            <View style={styles.hintDot} />
            <AppText variant="caption" color="inkQuiet" style={styles.hintText}>
              PINCH TO ZOOM
            </AppText>
            <View style={styles.hintDot} />
            <Pressable onPress={resetView} hitSlop={8}>
              <AppText variant="caption" color="goldDeep" style={styles.hintText}>
                RESET VIEW
              </AppText>
            </Pressable>
          </View>
        </ScrollView>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: BACKGROUND,
  },
  loading: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
  },

  // Canvas
  canvasWrap: {
    flex: 1,
  },
  canvas: {
    flex: 1,
  },

  // Browse caption
  browseBar: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
  },
  captionWrap: {
    alignItems: 'center',
  },
  eyebrow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginBottom: spacing.sm,
  },
  eyebrowText: {
    fontSize: 9,
    letterSpacing: 1.9,
  },
  eyebrowLine: {
    width: 46,
    height: 1,
    backgroundColor: HAIRLINE,
  },
  captionTitle: {
    fontSize: 27,
    lineHeight: 31,
  },
  captionAuthor: {
    marginTop: 2,
  },
  inspectBtn: {
    flexDirection: 'row',
    alignSelf: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: HAIRLINE,
    borderRadius: 2,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    marginTop: spacing.md,
  },
  inspectBtnText: {
    fontSize: 9,
    letterSpacing: 2,
  },

  inputHint: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 11,
    marginTop: spacing.md,
  },
  hintText: {
    fontSize: 7,
    letterSpacing: 1.8,
  },
  hintDot: {
    width: 2,
    height: 2,
    borderRadius: 1,
    backgroundColor: HAIRLINE,
  },

  // Details panel
  details: {
    ...StyleSheet.absoluteFillObject,
    top: undefined,
    bottom: 0,
    maxHeight: '52%',
    backgroundColor: 'rgba(239, 227, 200, 0.97)',
    borderTopWidth: 1,
    borderTopColor: HAIRLINE,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  detailsTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  backBtn: {
    paddingVertical: spacing.xs,
  },
  backText: {
    fontSize: 9,
    letterSpacing: 2,
  },
  positionText: {
    fontSize: 9,
    letterSpacing: 1.6,
  },
  detailsScroll: {
    flex: 1,
  },
  detailsContent: {
    paddingBottom: spacing['2xl'],
  },
  editionEyebrow: {
    fontSize: 8,
    letterSpacing: 2.4,
    marginBottom: spacing.sm,
  },
  detailsTitle: {
    fontSize: 26,
    lineHeight: 30,
  },
  detailsAuthor: {
    marginTop: 2,
  },
  detailsDescription: {
    marginTop: spacing.md,
    fontSize: 14,
    lineHeight: 21,
  },
  blockquote: {
    borderLeftWidth: 1,
    borderLeftColor: colors.gold,
    paddingLeft: spacing.md,
    marginTop: spacing.lg,
    gap: spacing.xs,
  },
  quoteText: {
    fontSize: 15,
  },
  quoteCite: {
    fontSize: 8,
    letterSpacing: 1.8,
  },
  dl: {
    marginTop: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: HAIRLINE,
  },
  dlRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: HAIRLINE,
  },
  dt: {
    fontSize: 8,
    letterSpacing: 2,
  },
  dd: {
    fontSize: 13,
    fontFamily: fontFamilies.body,
  },
  beginLink: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: colors.goldDeep,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    marginTop: spacing.lg,
  },
  beginText: {
    fontSize: 10,
    letterSpacing: 2.2,
  },
  focusControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    marginTop: spacing.lg,
  },
});
