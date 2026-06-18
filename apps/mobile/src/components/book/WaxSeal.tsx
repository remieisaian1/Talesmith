import React, { useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, RadialGradient, Stop, Path, ClipPath, Rect, G } from 'react-native-svg';
import { colors, fontFamilies } from '../../theme';

interface WaxSealProps {
  size?: number;
  letter?: string;
  /** When true, the seal splits down the middle and the two halves open. */
  cracked?: boolean;
}

const AnimatedG = Animated.createAnimatedComponent(G);

/**
 * A red wax seal.
 *
 * - Pulsing red glow (iOS shadow, Android static elevation)
 * - Letter fades out/in when `letter` changes
 * - When `cracked` flips true, the seal splits vertically down the
 *   middle and the two halves rotate open like a breaking seal.
 */
export const WaxSeal: React.FC<WaxSealProps> = ({
  size = 110,
  letter = 'T',
  cracked = false,
}) => {
  const glow = useRef(new Animated.Value(0)).current;
  const letterOpacity = useRef(new Animated.Value(1)).current;
  const open = useRef(new Animated.Value(0)).current; // 0 closed, 1 open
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

  // Open from the middle
  useEffect(() => {
    if (!cracked) {
      open.setValue(0);
      return;
    }
    // fade the monogram first, then swing the halves apart
    Animated.sequence([
      Animated.timing(letterOpacity, { toValue: 0, duration: 250, useNativeDriver: true }),
      Animated.timing(open, { toValue: 1, duration: 900, useNativeDriver: true }),
    ]).start();
  }, [cracked, open, letterOpacity]);

  const shadowOpacity = glow.interpolate({ inputRange: [0, 1], outputRange: [0.4, 0.85] });
  const shadowRadius = glow.interpolate({ inputRange: [0, 1], outputRange: [14, 30] });

  // Left half pivots on its right edge, right half on its left edge.
  // We fake the hinge by translating out + skewing via translateX.
  const leftShift = open.interpolate({ inputRange: [0, 1], outputRange: [0, -size * 0.42] });
  const rightShift = open.interpolate({ inputRange: [0, 1], outputRange: [0, size * 0.42] });
  const leftScaleX = open.interpolate({ inputRange: [0, 1], outputRange: [1, 0.55] });
  const rightScaleX = open.interpolate({ inputRange: [0, 1], outputRange: [1, 0.55] });
  const halfFade = open.interpolate({ inputRange: [0, 0.7, 1], outputRange: [1, 1, 0.55] });

  const renderHalf = (side: 'left' | 'right') => (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Defs>
        <RadialGradient id={`wax-${side}`} cx="32%" cy="32%" r="70%">
          <Stop offset="0%" stopColor={colors.waxRedLight} />
          <Stop offset="50%" stopColor={colors.waxRed} />
          <Stop offset="100%" stopColor={colors.waxRedDeep} />
        </RadialGradient>
        <ClipPath id={`clip-${side}`}>
          {side === 'left' ? (
            <Rect x="0" y="0" width="50" height="100" />
          ) : (
            <Rect x="50" y="0" width="50" height="100" />
          )}
        </ClipPath>
      </Defs>
      <G clipPath={`url(#clip-${side})`}>
        <Circle cx="50" cy="50" r="48" fill={`url(#wax-${side})`} />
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
        {/* torn inner edge along the split */}
        <Path
          d="M50 2 L47 20 L52 38 L46 56 L51 74 L48 90 L50 98"
          stroke={colors.waxRedDeep}
          strokeWidth={1.4}
          fill="none"
          strokeLinejoin="round"
        />
      </G>
    </Svg>
  );

  return (
    <Animated.View
      style={[
        styles.container,
        { width: size, height: size, shadowOpacity, shadowRadius },
      ]}
    >
      {/* Left half */}
      <Animated.View
        style={[
          styles.half,
          { width: size, height: size, transform: [{ translateX: leftShift }, { scaleX: leftScaleX }], opacity: halfFade },
        ]}
      >
        {renderHalf('left')}
      </Animated.View>

      {/* Right half */}
      <Animated.View
        style={[
          styles.half,
          { width: size, height: size, transform: [{ translateX: rightShift }, { scaleX: rightScaleX }], opacity: halfFade },
        ]}
      >
        {renderHalf('right')}
      </Animated.View>

      {/* Monogram on top (fades out when opening) */}
      <Animated.View
        pointerEvents="none"
        style={[styles.letterLayer, { width: size, height: size, opacity: letterOpacity }]}
      >
        <Text style={[styles.letter, { fontSize: size * 0.42 }]}>{displayLetter}</Text>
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
  half: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  letterLayer: {
    position: 'absolute',
    top: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  letter: {
    color: 'rgba(255, 232, 210, 0.92)',
    fontFamily: fontFamilies.labelHeavy,
    textShadowColor: 'rgba(0, 0, 0, 0.55)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
});
