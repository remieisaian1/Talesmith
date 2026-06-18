import React, { useEffect, useMemo, useRef } from 'react';
import { View, StyleSheet, Animated, Dimensions, Easing } from 'react-native';
import type { SceneMood, ParticleTheme } from '../../data/sceneMoods';

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');

interface Props {
  mood: SceneMood;
}

/**
 * Full-screen atmosphere behind the story content:
 * - a vertical color wash (bgTop -> bgBottom)
 * - a soft radial glow
 * - a themed ambient particle layer (rain / embers / candle / dust / sparkle)
 *
 * Sits absolutely behind everything; pointerEvents none so taps pass through.
 */
export const SceneAtmosphere: React.FC<Props> = ({ mood }) => {
  // Transparent layer: paints no background of its own, so the screen's
  // own creamy parchment shows through unchanged. Only the ambient
  // particles (rain / embers / dust / candle / sparkle) are rendered.
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <ParticleField theme={mood.particles} />
    </View>
  );
};

// ---- Particle field ----

interface ParticleFieldProps {
  theme: ParticleTheme;
}

const ParticleField: React.FC<ParticleFieldProps> = ({ theme }) => {
  if (theme === 'none') return null;
  if (theme === 'rain') return <Rain />;
  return <Motes theme={theme} />;
};

// Rain: thin vertical streaks falling fast on a loop.
const Rain: React.FC = () => {
  const drops = useMemo(
    () =>
      Array.from({ length: 36 }).map((_, i) => ({
        key: i,
        x: Math.random() * SCREEN_W,
        delay: Math.random() * 2000,
        duration: 700 + Math.random() * 600,
        length: 12 + Math.random() * 18,
        opacity: 0.10 + Math.random() * 0.18,
      })),
    [],
  );

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {drops.map(({ key, ...d }) => (
        <RainDrop key={key} {...d} />
      ))}
    </View>
  );
};

const RainDrop: React.FC<{
  x: number;
  delay: number;
  duration: number;
  length: number;
  opacity: number;
}> = ({ x, delay, duration, length, opacity }) => {
  const y = useRef(new Animated.Value(-40)).current;

  useEffect(() => {
    const run = () =>
      Animated.timing(y, {
        toValue: SCREEN_H + 40,
        duration,
        delay,
        easing: Easing.linear,
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (finished) {
          y.setValue(-40);
          run();
        }
      });
    run();
    return () => y.stopAnimation();
  }, [y, duration, delay]);

  return (
    <Animated.View
      style={{
        position: 'absolute',
        left: x,
        width: 1.4,
        height: length,
        backgroundColor: '#9FB0C4',
        opacity,
        transform: [{ translateY: y }, { rotate: '12deg' }],
      }}
    />
  );
};

// Motes: soft round particles drifting. Reused for embers, candle,
// dust, sparkle with per-theme tuning.
const THEME_TUNING: Record<
  Exclude<ParticleTheme, 'rain' | 'none'>,
  { count: number; color: string; size: [number, number]; rise: boolean; twinkle: boolean; speed: [number, number] }
> = {
  embers:  { count: 18, color: '#C9A961', size: [1.5, 3.5], rise: true,  twinkle: false, speed: [9000, 16000] },
  candle:  { count: 16, color: '#E0B05A', size: [2, 4],     rise: true,  twinkle: true,  speed: [7000, 12000] },
  dust:    { count: 22, color: '#C7B48E', size: [1, 2.4],   rise: false, twinkle: false, speed: [12000, 22000] },
  sparkle: { count: 26, color: '#E7D7A0', size: [1.2, 3],   rise: false, twinkle: true,  speed: [3000, 6000] },
};

const Motes: React.FC<{ theme: Exclude<ParticleTheme, 'rain' | 'none'> }> = ({ theme }) => {
  const cfg = THEME_TUNING[theme];
  const motes = useMemo(
    () =>
      Array.from({ length: cfg.count }).map((_, i) => ({
        key: `${theme}-${i}`,
        x: Math.random() * SCREEN_W,
        startY: Math.random() * SCREEN_H,
        size: cfg.size[0] + Math.random() * (cfg.size[1] - cfg.size[0]),
        duration: cfg.speed[0] + Math.random() * (cfg.speed[1] - cfg.speed[0]),
        delay: Math.random() * 4000,
        drift: (Math.random() - 0.5) * 40,
      })),
    [theme],
  );

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {motes.map(({ key, ...m }) => (
        <Mote key={key} {...m} color={cfg.color} rise={cfg.rise} twinkle={cfg.twinkle} />
      ))}
    </View>
  );
};

const Mote: React.FC<{
  x: number;
  startY: number;
  size: number;
  duration: number;
  delay: number;
  drift: number;
  color: string;
  rise: boolean;
  twinkle: boolean;
}> = ({ x, startY, size, duration, delay, drift, color, rise, twinkle }) => {
  const progress = useRef(new Animated.Value(0)).current;
  const glow = useRef(new Animated.Value(0)).current;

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

  useEffect(() => {
    if (!twinkle) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(glow, { toValue: 1, duration: 900 + Math.random() * 800, useNativeDriver: true }),
        Animated.timing(glow, { toValue: 0, duration: 900 + Math.random() * 800, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [glow, twinkle]);

  // Vertical travel: rise = upward, else gentle downward fall.
  const travel = rise ? -SCREEN_H * 0.5 : SCREEN_H * 0.4;
  const translateY = progress.interpolate({ inputRange: [0, 1], outputRange: [0, travel] });
  const translateX = progress.interpolate({ inputRange: [0, 1], outputRange: [0, drift] });
  const fade = progress.interpolate({
    inputRange: [0, 0.15, 0.85, 1],
    outputRange: [0, 1, 1, 0],
  });
  const opacity = twinkle
    ? Animated.multiply(fade, glow.interpolate({ inputRange: [0, 1], outputRange: [0.35, 1] }))
    : fade;

  return (
    <Animated.View
      style={{
        position: 'absolute',
        left: x,
        top: startY,
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: color,
        opacity,
        transform: [{ translateY }, { translateX }],
        shadowColor: color,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.8,
        shadowRadius: size,
      }}
    />
  );
};
