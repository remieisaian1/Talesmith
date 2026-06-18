import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated } from 'react-native';
import Svg, { Path, Defs, LinearGradient, Stop, G } from 'react-native-svg';
import { colors } from '../../theme';

interface Props {
  /** 0..1 how far through the story the player is. */
  progress: number;
  width?: number;
}

const AnimatedG = Animated.createAnimatedComponent(G);
const AnimatedPath = Animated.createAnimatedComponent(Path);

/**
 * A quill pen trailing a wavy line of ink, matching the reference.
 * The ink trail starts faint and fills gold up to the quill's position,
 * and the quill slides along the trail as `progress` increases.
 *
 * viewBox is 320x90. The wavy ink line runs left->right; the quill
 * nib sits at the right end of the drawn portion.
 */
export const ChapterProgress: React.FC<Props> = ({ progress, width = 300 }) => {
  const p = useRef(new Animated.Value(0)).current;
  const height = width * (90 / 320);

  const clamped = Math.max(0.04, Math.min(1, progress));

  useEffect(() => {
    Animated.timing(p, {
      toValue: clamped,
      duration: 700,
      useNativeDriver: false,
    }).start();
  }, [clamped, p]);

  // The wavy ink path (left squiggle -> straightening as it nears the quill).
  const INK =
    'M6 60 ' +
    'C 30 40, 50 30, 70 46 ' +
    'C 90 62, 96 78, 116 74 ' +
    'C 138 70, 150 44, 178 40 ' +
    'C 205 36, 225 44, 250 40';
  const INK_LENGTH = 320; // approx path length for dash animation

  // Dashoffset reveals the gold ink from the start up to progress.
  const dashOffset = p.interpolate({
    inputRange: [0, 1],
    outputRange: [INK_LENGTH, 0],
  });

  // Quill travels along the trail. We translate it horizontally across
  // the drawn span (x ~6 -> ~250) and let a slight vertical follow the
  // end of the line.
  const quillX = p.interpolate({ inputRange: [0, 1], outputRange: [-176, 68] });
  const quillY = p.interpolate({ inputRange: [0, 1], outputRange: [14, 0] });

  return (
    <View style={[styles.wrap, { width, height }]}>
      <Svg width={width} height={height} viewBox="0 0 320 90">
        <Defs>
          <LinearGradient id="inkGold" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0%" stopColor={colors.goldDeep} />
            <Stop offset="100%" stopColor={colors.goldBright} />
          </LinearGradient>
        </Defs>

        {/* faint full ink trail */}
        <Path
          d={INK}
          fill="none"
          stroke={colors.goldDeep}
          strokeOpacity={0.22}
          strokeWidth={2}
          strokeLinecap="round"
        />

        {/* gold ink fill, revealed by dashoffset up to the quill */}
        <AnimatedPath
          d={INK}
          fill="none"
          stroke="url(#inkGold)"
          strokeWidth={2.4}
          strokeLinecap="round"
          strokeDasharray={INK_LENGTH}
          strokeDashoffset={dashOffset}
        />

        {/* The quill, drawn pointing up-right with its nib at lower-left,
            so the nib meets the ink line. Rendered around x≈250,y≈40,
            then translated by progress. */}
        <AnimatedG
          style={{ transform: [{ translateX: quillX }, { translateY: quillY }] }}
        >
          <G>
            {/* nib */}
            <Path
              d="M250 40 L262 30 L260 34 L256 38 Z"
              fill={colors.goldDeep}
            />
            {/* shaft */}
            <Path
              d="M260 33 C 278 18, 296 8, 312 4"
              fill="none"
              stroke={colors.goldDeep}
              strokeWidth={2}
              strokeLinecap="round"
            />
            {/* central rachis of the plume */}
            <Path
              d="M262 31 C 280 20, 298 12, 312 6"
              fill="none"
              stroke={colors.gold}
              strokeOpacity={0.7}
              strokeWidth={1}
            />
            {/* barbs — short strokes fanning off the shaft on both sides */}
            <G stroke={colors.goldDeep} strokeOpacity={0.65} strokeWidth={1} strokeLinecap="round">
              <Path d="M268 28 l -7 6" fill="none" />
              <Path d="M274 24 l -7 6" fill="none" />
              <Path d="M280 20 l -7 6" fill="none" />
              <Path d="M286 16 l -7 6" fill="none" />
              <Path d="M292 13 l -7 6" fill="none" />
              <Path d="M298 10 l -6 6" fill="none" />
              <Path d="M271 31 l 7 -6" fill="none" />
              <Path d="M277 27 l 7 -6" fill="none" />
              <Path d="M283 23 l 7 -6" fill="none" />
              <Path d="M289 19 l 7 -6" fill="none" />
              <Path d="M295 15 l 6 -6" fill="none" />
              <Path d="M301 12 l 6 -6" fill="none" />
            </G>
          </G>
        </AnimatedG>
      </Svg>
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    alignSelf: 'center',
    shadowColor: colors.goldBright,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.35,
    shadowRadius: 5,
    elevation: 2,
  },
});
