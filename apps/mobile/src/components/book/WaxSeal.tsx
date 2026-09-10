import React, { useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, Text } from 'react-native';
import Svg, { Circle, Defs, RadialGradient, Stop, ClipPath, Rect, G } from 'react-native-svg';
import { colors, fontFamilies } from '../../theme';

interface WaxSealProps {
  size?: number;
  letter?: string;
  /** When true, only the top half of the seal is shown (opened-letter look). */
  half?: boolean;
}

/**
 * A red wax seal.
 *
 * - Pulsing red glow (iOS shadow, Android static elevation)
 * - Letter fades out/in when `letter` changes
 * - `half` shows only the top half, as if the seal has been broken and
 *   the upper piece remains on the letter flap. No crack, no animation.
 */
export const WaxSeal: React.FC<WaxSealProps> = ({ size = 110, letter = 'T', half = false }) => {
  const glow = useRef(new Animated.Value(0)).current;
  const letterOpacity = useRef(new Animated.Value(1)).current;
  const [displayLetter, setDisplayLetter] = useState(letter);

  // Pulsing glow
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(glow, { toValue: 1, duration: 2500, useNativeDriver: false }),
        Animated.timing(glow, { toValue: 0, duration: 2500, useNativeDriver: false }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [glow]);

  // Letter swap
  useEffect(() => {
    if (letter === displayLetter) return;
    Animated.timing(letterOpacity, { toValue: 0, duration: 250, useNativeDriver: true }).start(() => {
      setDisplayLetter(letter);
      Animated.timing(letterOpacity, { toValue: 1, duration: 350, useNativeDriver: true }).start();
    });
  }, [letter, displayLetter, letterOpacity]);

  const shadowOpacity = glow.interpolate({ inputRange: [0, 1], outputRange: [0.4, 0.85] });
  const shadowRadius = glow.interpolate({ inputRange: [0, 1], outputRange: [14, 30] });

  // When half, the SVG canvas is only the top portion of the circle, and
  // the monogram sits lower so it reads as the bottom edge of the piece.
  const canvasHeight = half ? size * 0.5 : size;

  return (
    <Animated.View
      style={[
        styles.container,
        { width: size, height: canvasHeight, shadowOpacity, shadowRadius },
      ]}
    >
      <Svg width={size} height={canvasHeight} viewBox={half ? '0 0 100 50' : '0 0 100 100'}>
        <Defs>
          <RadialGradient id="wax" cx="32%" cy="32%" r="70%">
            <Stop offset="0%" stopColor={colors.waxRedLight} />
            <Stop offset="50%" stopColor={colors.waxRed} />
            <Stop offset="100%" stopColor={colors.waxRedDeep} />
          </RadialGradient>
          {half && (
            <ClipPath id="topHalf">
              <Rect x="0" y="0" width="100" height="50" />
            </ClipPath>
          )}
        </Defs>
        <G clipPath={half ? 'url(#topHalf)' : undefined}>
          <Circle cx="50" cy="50" r="48" fill="url(#wax)" />
          <Circle
            cx="50"
            cy="50"
            r="42"
            fill="none"
            stroke={colors.goldBright}
            strokeOpacity={0.5}
            strokeWidth={0.7}
            strokeDasharray="3,3"
          />
          {half && (
            /* slightly darker torn bottom edge of the broken piece */
            <Rect x="0" y="47" width="100" height="3" fill={colors.waxRedDeep} opacity={0.5} />
          )}
        </G>
      </Svg>

      {/* Monogram. On the half seal it sits near the bottom edge of the piece. */}
      <Animated.View
        pointerEvents="none"
        style={[
          styles.letterLayer,
          {
            width: size,
            height: canvasHeight,
            opacity: letterOpacity,
            justifyContent: half ? 'flex-end' : 'center',
            paddingBottom: half ? size * 0.04 : 0,
          },
        ]}
      >
        <Text style={[styles.letter, { fontSize: size * 0.34 }]}>{displayLetter}</Text>
      </Animated.View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    shadowColor: colors.waxRed,
    shadowOffset: { width: 0, height: 0 },
    elevation: 14,
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  letterLayer: {
    position: 'absolute',
    top: 0,
    left: 0,
    alignItems: 'center',
  },
  letter: {
    color: 'rgba(255, 232, 210, 0.92)',
    fontFamily: fontFamilies.labelHeavy,
    textShadowColor: 'rgba(0, 0, 0, 0.55)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
});
