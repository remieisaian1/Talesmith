import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  Settings,
  DEFAULT_SETTINGS,
  loadSettings,
  saveSettings,
  TEXT_SCALE,
} from './settingsStore';

interface SettingsContextValue {
  settings: Settings;
  loaded: boolean;
  update: (patch: Partial<Settings>) => void;
  /** Convenience flags derived from settings. */
  reducedMotion: boolean;
  textScale: number;
}

const SettingsContext = createContext<SettingsContextValue>({
  settings: DEFAULT_SETTINGS,
  loaded: false,
  update: () => {},
  reducedMotion: false,
  textScale: 1,
});

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    loadSettings().then(s => {
      if (active) {
        setSettings(s);
        setLoaded(true);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const update = useCallback((patch: Partial<Settings>) => {
    setSettings(prev => {
      const next = { ...prev, ...patch };
      saveSettings(next);
      return next;
    });
  }, []);

  const value: SettingsContextValue = {
    settings,
    loaded,
    update,
    reducedMotion: settings.motion === 'reduced',
    textScale: TEXT_SCALE[settings.textSize],
  };

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
};

export function useSettings(): SettingsContextValue {
  return useContext(SettingsContext);
}
