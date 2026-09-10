import React, { useEffect, useMemo, useRef } from 'react';
import { View, StyleSheet, Animated, Dimensions, Easing } from 'react-native';
import Svg, { Defs, RadialGradient, Stop, Rect } from 'react-native-svg';

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');

interface Props {
  /** Number of dust motes. */
  count?: number;
}

/**
 * Full-screen midnight background with glowing gold dust drifting up,
 * matching the magical night-sky look. Used on "moment" screens
 * (home, Eiffel finale), not the parchment reading screens.
 *
 * - radial midnight-blue gradient base
 * - gold motes rise with horizontal sway, fading in and out
 */
export const DustBackground: React.FC<Props> = ({ count = 34 }) => {
  return (
    <View style={[StyleSheet.absoluteFill, styles.base]} pointerEvents="none">
      {/* Midnight radial gradient */}
      <Svg width={SCREEN_W} height={SCREEN_H} style={StyleSheet.absoluteFill}>
        <Defs>
          <RadialGradient id="night" cx="50%" cy="42%" r="75%">
            <Stop offset="0%" stopColor="#1A1840" />
            <Stop offset="42%" stopColor="#0A0D28" />
            <Stop offset="100%" stopColor="#050818" />
          </RadialGradient>
        </Defs>
        <Rect x="0" y="0" width={SCREEN_W} height={SCREEN_H} fill="url(#night)" />
      </Svg>

      <DustField count={count} />
    </View>
  );
};

const DustField: React.FC<{ count: number }> = ({ count }) => {
  const motes = useMemo(
    () =>
      Array.from({ length: count }).map((_, i) => ({
        key: i,
        left: Math.random() * SCREEN_W,
        size: 1.5 + Math.random() * 2.5,
        duration: 12000 + Math.random() * 14000,
        delay: Math.random() * 14000,
        drift: (Math.random() - 0.5) * 80,
      })),
    [count],
  );

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {motes.map(({ key, ...m }) => (
        <DustMote key={key} {...m} />
      ))}
    </View>
  );
};

const DustMote: React.FC<{
  left: number;
  size: number;
  duration: number;
  delay: number;
  drift: number;
}> = ({ left, size, duration, delay, drift }) => {
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const run = () =>
      Animated.timing(progress, {
        toValue: 1,
        duration,
        delay,
        easing: Easing.linear,
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (finished) {
          progress.setValue(0);
          run();
        }
      });
    run();
    return () => progress.stopAnimation();
  }, [progress, duration, delay]);

  const translateY = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [20, -SCREEN_H - 40],
  });
  const translateX = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, drift],
  });
  const opacity = progress.interpolate({
    inputRange: [0, 0.15, 0.85, 1],
    outputRange: [0, 0.7, 0.7, 0],
  });

  return (
    <Animated.View
      style={{
        position: 'absolute',
        left,
        bottom: 0,
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: '#F7E9C4',
        opacity,
        transform: [{ translateY }, { translateX }],
        shadowColor: '#F7E9C4',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.8,
        shadowRadius: size * 2,
      }}
    />
  );
};

const styles = StyleSheet.create({
  base: {
    backgroundColor: '#050818',
  },
});
DustBackground.displayName = 'DustBackground';
