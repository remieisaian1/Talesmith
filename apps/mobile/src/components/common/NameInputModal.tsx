import React, { useEffect, useState } from 'react';
import {
  Modal,
  View,
  TextInput,
  StyleSheet,
  Pressable,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { AppText } from './AppText';
import { AppButton } from './AppButton';
import {
  colors,
  spacing,
  fontFamilies,
  fontSizes,
  letterSpacing,
} from '../../theme';

interface Props {
  visible: boolean;
  initialName?: string | null;
  onClose: () => void;
  onSave: (name: string) => void;
}

/**
 * Modal that asks the player to inscribe their name on the letter.
 * - Tap outside the card to dismiss
 * - Submitting saves and closes
 * - Empty/whitespace input is ignored
 */
export const NameInputModal: React.FC<Props> = ({
  visible,
  initialName,
  onClose,
  onSave,
}) => {
  const [name, setName] = useState(initialName ?? '');

  // Reset the input value whenever the modal opens with a (possibly new) initial
  useEffect(() => {
    if (visible) setName(initialName ?? '');
  }, [visible, initialName]);

  const handleSave = () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    onSave(trimmed);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.backdrop}
      >
        <Pressable style={styles.backdropPress} onPress={onClose}>
          <Pressable style={styles.card} onPress={e => e.stopPropagation()}>
            <View style={styles.ornamentRow}>
              <View style={styles.rule} />
              <AppText variant="label">Inscribe</AppText>
              <View style={styles.rule} />
            </View>

            <AppText variant="display" align="center" style={styles.title}>
              What name shall the letter bear?
            </AppText>

            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Your name"
              placeholderTextColor={colors.inkQuiet}
              style={styles.input}
              autoFocus
              autoCapitalize="words"
              autoCorrect={false}
              maxLength={30}
              onSubmitEditing={handleSave}
              returnKeyType="done"
              selectionColor={colors.goldDeep}
            />

            <View style={styles.actions}>
              <AppButton label="Inscribe" onPress={handleSave} />
            </View>

            <Pressable onPress={onClose} style={styles.cancel} hitSlop={8}>
              <AppText variant="bodyItalic" color="inkQuiet" align="center">
                Not now
              </AppText>
            </Pressable>
          </Pressable>
        </Pressable>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(42, 23, 48, 0.55)',
  },
  backdropPress: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
  },
  card: {
    backgroundColor: colors.parchmentLight,
    paddingVertical: spacing['2xl'],
    paddingHorizontal: spacing.xl,
    width: '100%',
    maxWidth: 380,
    borderWidth: 1,
    borderColor: colors.goldDeep,
  },
  ornamentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  rule: {
    width: 24,
    height: 1,
    backgroundColor: colors.goldDeep,
    opacity: 0.5,
    marginHorizontal: spacing.md,
  },
  title: {
    fontSize: 26,
    lineHeight: 32,
    marginBottom: spacing.xl,
  },
  input: {
    fontFamily: fontFamilies.body,
    fontSize: fontSizes.md,
    color: colors.ink,
    borderBottomWidth: 1,
    borderBottomColor: colors.goldDeep,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.xs,
    marginBottom: spacing.xl,
    textAlign: 'center',
    letterSpacing: letterSpacing.wide,
  },
  actions: {
    alignItems: 'center',
  },
  cancel: {
    marginTop: spacing.lg,
    alignItems: 'center',
  },
});
