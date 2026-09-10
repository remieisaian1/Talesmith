import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * App preferences, persisted locally. Read once at app start via the
 * SettingsProvider; components consume them through useSettings().
 */
export type TextSize = 'small' | 'medium' | 'large';
export type ThemePref = 'light' | 'dark' | 'system';
export type MotionPref = 'normal' | 'reduced';
export type StoryLength = 'short' | 'medium' | 'long';

export interface Settings {
  textSize: TextSize;
  theme: ThemePref;
  motion: MotionPref;
  storyLength: StoryLength;
}

export const DEFAULT_SETTINGS: Settings = {
  textSize: 'medium',
  theme: 'light',
  motion: 'normal',
  storyLength: 'medium',
};

const KEY = '@talesmith:settings';

export async function loadSettings(): Promise<Settings> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...(JSON.parse(raw) as Partial<Settings>) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function saveSettings(settings: Settings): Promise<void> {
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(settings));
  } catch {
    // ignore
  }
}

/** Multiplier applied to base font sizes for the chosen text size. */
export const TEXT_SCALE: Record<TextSize, number> = {
  small: 0.9,
  medium: 1,
  large: 1.15,
};
