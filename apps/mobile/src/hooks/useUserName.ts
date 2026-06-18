import { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = '@talesmith:userName';

/**
 * Reads/writes the user's name to device storage so the wax seal
 * remembers their initial across launches.
 */
export function useUserName() {
  const [name, setNameState] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let mounted = true;
    AsyncStorage.getItem(KEY)
      .then(value => {
        if (!mounted) return;
        setNameState(value);
        setLoaded(true);
      })
      .catch(() => {
        if (mounted) setLoaded(true);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const setName = useCallback(async (newName: string) => {
    const trimmed = newName.trim();
    if (!trimmed) return;
    await AsyncStorage.setItem(KEY, trimmed);
    setNameState(trimmed);
  }, []);

  const clearName = useCallback(async () => {
    await AsyncStorage.removeItem(KEY);
    setNameState(null);
  }, []);

  return { name, setName, clearName, loaded };
}
