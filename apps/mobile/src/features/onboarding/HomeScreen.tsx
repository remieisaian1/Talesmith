
import React, { useRef, useEffect } from "react";
import {
  View,
  ScrollView,
  Text,
  StyleSheet,
  SafeAreaView,
  Animated,
  TouchableOpacity,
  Dimensions,
} from "react-native";
import { colors, typography, spacing, shadows } from "@/theme/colors";

interface HomeScreenProps {
  onBegin: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({ onBegin }) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }),
    ]).start();
  }, [fadeAnim, slideAnim]);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        scrollEnabled={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Hero Section */}
        <View style={styles.heroSection}>
          {/* Letter Card */}
          <Animated.View
            style={[
              styles.letterCard,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }],
              },
            ]}
          >
            <View style={styles.letterBorder} />
            <Text style={styles.letterCaption}>to the bearer of this seal</Text>
            <Text style={styles.letterTitle}>Your Name</Text>
            <Text style={styles.letterSubtitle}>
              written in gold, sealed in red, awaiting your hand
            </Text>

            {/* Wax Seal */}
            <View style={styles.waxSeal}>
              <Text style={styles.waxSealText}>S</Text>
            </View>
          </Animated.View>

          {/* Right Side Text Content */}
          <Animated.View
            style={[
              styles.heroContent,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }],
              },
            ]}
          >
            <Text style={styles.pageLabel}>Page I — The Book Opens</Text>

            <Text style={styles.heroTitle}>
              A letter has arrived{"\n"}
              with your name <Text style={styles.goldText}>written in gold.</Text>
            </Text>

            <Text style={styles.heroSubtitle}>
              Every choice you make will shape the story waiting inside.
            </Text>

            <TouchableOpacity
              style={styles.beginButton}
              onPress={onBegin}
              activeOpacity={0.9}
            >
              <Text style={styles.beginButtonText}>Begin</Text>
            </TouchableOpacity>

            <Text style={styles.divider}>✦</Text>
          </Animated.View>
        </View>

        {/* Scroll Cue */}
        <View style={styles.scrollCue}>
          <Text style={styles.scrollCueText}>turn the page</Text>
          <View style={styles.scrollCueBar} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.paper,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
  },
  heroSection: {
    flex: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.lg,
    justifyContent: "center",
    alignItems: "center",
  },
  letterCard: {
    width: "85%",
    maxWidth: 280,
    aspectRatio: 0.75,
    backgroundColor: colors.paperLight,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 4,
    padding: spacing.md,
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.xl,
    ...shadows.md,
  },
  letterBorder: {
    position: "absolute",
    top: spacing.sm,
    left: spacing.sm,
    right: spacing.sm,
    bottom: spacing.sm,
    borderWidth: 1,
    borderColor: `${colors.antique_gold}99`,
    borderRadius: 2,
  },
  letterCaption: {
    fontSize: 12,
    fontStyle: "italic",
    color: `${colors.ink}b3`,
    marginBottom: spacing.sm,
  },
  letterTitle: {
    ...typography.display,
    fontSize: 24,
    color: colors.antique_gold,
    marginBottom: spacing.xs,
  },
  letterSubtitle: {
    fontSize: 11,
    fontStyle: "italic",
    color: `${colors.ink}99`,
    maxWidth: "80%",
  },
  waxSeal: {
    position: "absolute",
    bottom: -12,
    right: -12,
    width: 50,
    height: 50,
    backgroundColor: colors.royal_red,
    borderRadius: 25,
    justifyContent: "center",
    alignItems: "center",
    ...shadows.lg,
  },
  waxSealText: {
    fontSize: 28,
    fontWeight: "700",
    color: colors.paperLight,
  },
  heroContent: {
    width: "100%",
    alignItems: "center",
    paddingHorizontal: spacing.md,
  },
  pageLabel: {
    fontSize: 11,
    fontWeight: "600",
    letterSpacing: 2,
    color: colors.antique_gold,
    marginBottom: spacing.md,
    textTransform: "uppercase",
  },
  heroTitle: {
    ...typography.display,
    fontSize: 32,
    lineHeight: 40,
    color: colors.ink,
    textAlign: "center",
    marginBottom: spacing.lg,
  },
  goldText: {
    color: colors.antique_gold,
  },
  heroSubtitle: {
    fontSize: 18,
    fontStyle: "italic",
    color: colors.imperial_purple,
    textAlign: "center",
    marginBottom: spacing.lg,
  },
  beginButton: {
    backgroundColor: colors.royal_red,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: `${colors.antique_gold}b3`,
    marginBottom: spacing.lg,
  },
  beginButtonText: {
    color: colors.paperLight,
    ...typography.display,
    fontSize: 14,
    letterSpacing: 1.5,
    textTransform: "uppercase",
  },
  divider: {
    fontSize: 20,
    color: colors.antique_gold,
  },
  scrollCue: {
    paddingVertical: spacing.lg,
    alignItems: "center",
  },
  scrollCueText: {
    fontSize: 11,
    fontStyle: "italic",
    color: `${colors.imperial_purple}b3`,
    letterSpacing: 1.5,
    textTransform: "uppercase",
    marginBottom: spacing.sm,
  },
  scrollCueBar: {
    width: 1,
    height: 20,
    backgroundColor: colors.antique_gold,
  },
});