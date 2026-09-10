import AsyncStorage from '@react-native-async-storage/async-storage';
import type { StoryScores, GeneratedNovel } from '../types/story';

/**
 * Per-book progress + saved final chapters.
 *
 * This sits alongside the original storyStore (which handles the live
 * play session). Here we persist progress keyed by bookId so each book
 * remembers where the player left off, and store completed final
 * chapters in "My Stories".
 */

const PROGRESS_KEY = '@talesmith:progress';     // Record<bookId, BookProgress>
const STORIES_KEY = '@talesmith:finalStories';  // SavedStory[]

/** A single recorded choice for the journey/history. */
export interface HistoryChoice {
  bookId: string;
  sceneId: string;
  sceneTitle: string;
  choiceId: string;
  choiceLabel: string;
  responseText: string;
  effects: StoryScores;
  chosenAt: number;
}

/** Progress for one book. */
export interface BookProgress {
  bookId: string;
  currentSceneId: string;
  history: HistoryChoice[];
  scores: StoryScores;
  startedAt: number;
  updatedAt: number;
  isCompleted: boolean;
  endingPreference?: string;
}

/** A saved final chapter shown in My Stories. */
export interface SavedStory {
  id: string;
  bookId: string;
  bookTitle: string;
  title: string;       // generated final-chapter title
  subtitle: string;
  endingType: string;
  story: string;
  finalLine: string;
  history: HistoryChoice[];
  scores: StoryScores;
  createdAt: number;
}

// ---- Per-book progress ----

type ProgressMap = Record<string, BookProgress>;

async function readProgressMap(): Promise<ProgressMap> {
  try {
    const raw = await AsyncStorage.getItem(PROGRESS_KEY);
    return raw ? (JSON.parse(raw) as ProgressMap) : {};
  } catch {
    return {};
  }
}

async function writeProgressMap(map: ProgressMap): Promise<void> {
  try {
    await AsyncStorage.setItem(PROGRESS_KEY, JSON.stringify(map));
  } catch {
    // ignore
  }
}

export async function getBookProgress(bookId: string): Promise<BookProgress | null> {
  const map = await readProgressMap();
  return map[bookId] ?? null;
}

export async function getAllProgress(): Promise<ProgressMap> {
  return readProgressMap();
}

export async function saveBookProgress(progress: BookProgress): Promise<void> {
  const map = await readProgressMap();
  map[progress.bookId] = { ...progress, updatedAt: Date.now() };
  await writeProgressMap(map);
}

/** Start fresh progress for a book at its first scene. */
export async function startBookProgress(
  bookId: string,
  startSceneId: string,
): Promise<BookProgress> {
  const now = Date.now();
  const progress: BookProgress = {
    bookId,
    currentSceneId: startSceneId,
    history: [],
    scores: {},
    startedAt: now,
    updatedAt: now,
    isCompleted: false,
  };
  const map = await readProgressMap();
  map[bookId] = progress;
  await writeProgressMap(map);
  return progress;
}

/** Clear only the active progress for one book (used by Replay). */
export async function clearBookProgress(bookId: string): Promise<void> {
  const map = await readProgressMap();
  delete map[bookId];
  await writeProgressMap(map);
}

export type BookStatus = 'new' | 'in-progress' | 'completed';

export function statusOf(progress: BookProgress | null): BookStatus {
  if (!progress) return 'new';
  if (progress.isCompleted) return 'completed';
  return 'in-progress';
}

// ---- Saved final chapters (My Stories) ----

export async function loadSavedStories(): Promise<SavedStory[]> {
  try {
    const raw = await AsyncStorage.getItem(STORIES_KEY);
    return raw ? (JSON.parse(raw) as SavedStory[]) : [];
  } catch {
    return [];
  }
}

export async function saveFinalStory(story: SavedStory): Promise<void> {
  try {
    const list = await loadSavedStories();
    list.unshift(story);
    await AsyncStorage.setItem(STORIES_KEY, JSON.stringify(list));
  } catch {
    // ignore
  }
}

export async function deleteSavedStory(id: string): Promise<void> {
  try {
    const list = await loadSavedStories();
    const next = list.filter(s => s.id !== id);
    await AsyncStorage.setItem(STORIES_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
}

export async function clearAllSavedStories(): Promise<void> {
  try {
    await AsyncStorage.removeItem(STORIES_KEY);
  } catch {
    // ignore
  }
}

export function buildNovelFromSaved(s: SavedStory): GeneratedNovel {
  return {
    title: s.title,
    subtitle: s.subtitle,
    story: s.story,
    endingType: s.endingType,
    finalLine: s.finalLine,
  };
}
