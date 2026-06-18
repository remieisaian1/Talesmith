import { useState, useEffect, useRef, useCallback } from 'react';

/**
 * Reveals an array of paragraphs one at a time, each typed character by
 * character. When a paragraph finishes, the next begins after a short
 * pause. `skip()` instantly completes the current paragraph.
 *
 * Returns:
 * - visible: the paragraphs revealed so far (full or partial last one)
 * - allDone: true once every paragraph is fully shown
 * - skip: fast-forward the paragraph currently typing
 */
export function useParagraphReveal(
  paragraphs: string[],
  opts: { speed?: number; gap?: number; enabled?: boolean } = {},
) {
  const { speed = 24, gap = 450, enabled = true } = opts;

  const [revealedCount, setRevealedCount] = useState(0); // fully revealed paragraphs
  const [partial, setPartial] = useState('');            // currently typing paragraph text
  const [typingIndex, setTypingIndex] = useState(0);     // which paragraph is typing

  const charRef = useRef(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimers = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    intervalRef.current = null;
    timeoutRef.current = null;
  };

  // Reset when the paragraph set changes
  useEffect(() => {
    clearTimers();
    setRevealedCount(0);
    setPartial('');
    setTypingIndex(0);
    charRef.current = 0;
  }, [paragraphs]);

  // Drive the typing of the current paragraph
  useEffect(() => {
    if (!enabled) return;
    if (typingIndex >= paragraphs.length) return;

    const text = paragraphs[typingIndex];
    charRef.current = 0;
    setPartial('');

    intervalRef.current = setInterval(() => {
      charRef.current += 1;
      setPartial(text.slice(0, charRef.current));
      if (charRef.current >= text.length) {
        if (intervalRef.current) clearInterval(intervalRef.current);
        intervalRef.current = null;
        // pause, then move this paragraph into the revealed list
        timeoutRef.current = setTimeout(() => {
          setRevealedCount(c => c + 1);
          setPartial('');
          setTypingIndex(i => i + 1);
        }, gap);
      }
    }, speed);

    return clearTimers;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [typingIndex, enabled, paragraphs]);

  const skip = useCallback(() => {
    if (typingIndex >= paragraphs.length) return;
    clearTimers();
    // complete current paragraph immediately
    setRevealedCount(c => c + 1);
    setPartial('');
    setTypingIndex(i => i + 1);
  }, [typingIndex, paragraphs.length]);

  const visible = [
    ...paragraphs.slice(0, revealedCount),
    ...(typingIndex < paragraphs.length && partial ? [partial] : []),
  ];

  const allDone = revealedCount >= paragraphs.length;

  return { visible, allDone, skip };
}
