import { useState, useEffect, useRef } from 'react';

interface Options {
  /** ms between characters */
  speed?: number;
  /** ms to wait before the first character appears */
  startDelay?: number;
  /** when false, the effect is paused/reset */
  enabled?: boolean;
}

/**
 * Reveals `text` one character at a time, like ink writing itself.
 * Returns the visible substring and a `done` flag.
 */
export function useInkReveal(text: string, options: Options = {}) {
  const { speed = 55, startDelay = 400, enabled = true } = options;
  const [shown, setShown] = useState('');
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!enabled) {
      setShown('');
      setDone(false);
      return;
    }

    let i = 0;
    setShown('');
    setDone(false);

    let interval: ReturnType<typeof setInterval>;
    const start = setTimeout(() => {
      interval = setInterval(() => {
        i += 1;
        setShown(text.slice(0, i));
        if (i >= text.length) {
          clearInterval(interval);
          setDone(true);
        }
      }, speed);
    }, startDelay);

    return () => {
      clearTimeout(start);
      if (interval) clearInterval(interval);
    };
  }, [text, speed, startDelay, enabled]);

  return { shown, done };
}
