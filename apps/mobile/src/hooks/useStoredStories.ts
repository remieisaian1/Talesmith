import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { PlaySession } from '../types/story';

const KEY = '@talesmith:sessions';

/**
 * Reads completed/in-progress play sessions from device storage.
 * The home screen uses `hasStories` to decide whether to show the
 * "Open my library" link.
 *
 * Right now nothing writes to this key — that comes when we build
 * the story flow. The hook is set up so the library link will
 * appear automatically as soon as sessions get saved.
 */
export function useStoredStories() {
  const [sessions, setSessions] = useState<PlaySession[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let mounted = true;
    AsyncStorage.getItem(KEY)
      .then(raw => {
        if (!mounted) return;
        if (raw) {
          try {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) setSessions(parsed);
          } catch {
            // Corrupt data — ignore, will get overwritten on next save
          }
        }
        setLoaded(true);
      })
      .catch(() => {
        if (mounted) setLoaded(true);
      });
    return () => {
      mounted = false;
    };
  }, []);

  return {
    sessions,
    loaded,
    hasStories: sessions.length > 0,
  };
}
