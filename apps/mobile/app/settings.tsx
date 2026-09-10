import React from 'react';
import { View, StyleSheet, ScrollView, Pressable, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '../src/components/common/AppText';
import { useSettings } from '../src/store/SettingsContext';
import { clearAllSavedStories } from '../src/store/progressStore';
import { colors, spacing } from '../src/theme';

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const { settings, update } = useSettings();

  const confirmClear = () => {
    Alert.alert(
      'Clear saved stories?',
      'This removes every final chapter you have saved. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: () => clearAllSavedStories(),
        },
      ],
    );
  };

  return (
    <View style={styles.root}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: insets.top + spacing.xl }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View style={styles.ruleRow}>
            <View style={styles.rule} />
            <AppText variant="label">Settings</AppText>
            <View style={styles.rule} />
          </View>
          <AppText variant="display" align="center" style={styles.title}>
            Preferences
          </AppText>
        </View>

        <Segment
          label="Text size"
          options={[
            { key: 'small', label: 'Small' },
            { key: 'medium', label: 'Medium' },
            { key: 'large', label: 'Large' },
          ]}
          value={settings.textSize}
          onChange={k => update({ textSize: k as never })}
        />

        <Segment
          label="Theme"
          options={[
            { key: 'light', label: 'Light' },
            { key: 'dark', label: 'Dark' },
            { key: 'system', label: 'System' },
          ]}
          value={settings.theme}
          onChange={k => update({ theme: k as never })}
        />

        <Segment
          label="Motion"
          options={[
            { key: 'normal', label: 'Normal' },
            { key: 'reduced', label: 'Reduced' },
          ]}
          value={settings.motion}
          onChange={k => update({ motion: k as never })}
        />

        <Segment
          label="Story length"
          options={[
            { key: 'short', label: 'Short' },
            { key: 'medium', label: 'Medium' },
            { key: 'long', label: 'Long' },
          ]}
          value={settings.storyLength}
          onChange={k => update({ storyLength: k as never })}
        />

        <Pressable onPress={confirmClear} style={styles.clearBtn} hitSlop={8}>
          <AppText variant="label" align="center" style={styles.clearText}>
            Clear saved stories
          </AppText>
        </Pressable>

        <AppText variant="bodyItalic" align="center" color="inkQuiet" style={styles.privacy}>
          TaleSmith keeps everything on your device. No account, no cloud, no
          tracking. Your stories are yours alone.
        </AppText>
      </ScrollView>

    </View>
  );
}

const Segment: React.FC<{
  label: string;
  options: { key: string; label: string }[];
  value: string;
  onChange: (key: string) => void;
}> = ({ label, options, value, onChange }) => (
  <View style={styles.segmentBlock}>
    <AppText variant="label" color="goldDeep" style={styles.segmentLabel}>
      {label}
    </AppText>
    <View style={styles.segmentRow}>
      {options.map(opt => {
        const active = opt.key === value;
        return (
          <Pressable
            key={opt.key}
            onPress={() => onChange(opt.key)}
            style={[styles.option, active && styles.optionActive]}
          >
            <AppText
              variant="bodyItalic"
              align="center"
              style={[styles.optionText, active && styles.optionTextActive]}
            >
              {opt.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  </View>
);

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.parchment },
  content: { paddingHorizontal: spacing.lg, paddingBottom: spacing['2xl'] },
  header: { marginBottom: spacing.xl, alignItems: 'center' },
  ruleRow: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.md },
  rule: { width: 28, height: 1, backgroundColor: colors.goldDeep, opacity: 0.5, marginHorizontal: spacing.md },
  title: { fontSize: 26 },
  segmentBlock: { marginBottom: spacing.xl },
  segmentLabel: { fontSize: 11, letterSpacing: 4, marginBottom: spacing.md },
  segmentRow: {
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: colors.goldDeep,
    borderRadius: 4,
    overflow: 'hidden',
  },
  option: {
    flex: 1,
    paddingVertical: spacing.md,
    alignItems: 'center',
    backgroundColor: colors.parchmentLight,
  },
  optionActive: { backgroundColor: colors.ink },
  optionText: { fontSize: 15, color: colors.ink },
  optionTextActive: { color: colors.parchmentLight },
  clearBtn: {
    borderWidth: 1,
    borderColor: colors.waxRed,
    borderRadius: 4,
    paddingVertical: spacing.md,
    marginTop: spacing.md,
    marginBottom: spacing.xl,
  },
  clearText: { fontSize: 11, letterSpacing: 3, color: colors.waxRed },
  privacy: { fontSize: 14, lineHeight: 22, maxWidth: 320, alignSelf: 'center' },
});
