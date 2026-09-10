import AsyncStorage from '@react-native-async-storage/async-storage';
import type {
  Story,
  Scene,
  Choice,
  PlaySession,
  StoryScores,
  ScoreKey,
  RecordedChoice,
  GeneratedNovel,
} from '../types/story';
import { emptyScores } from '../types/story';

const SESSIONS_KEY = '@talesmith:sessions';
const ACTIVE_KEY = '@talesmith:activeSession';
const SELECTED_STORY_KEY = '@talesmith:selectedStory';

/** Apply a choice's score effects onto a running total. */
export function applyEffects(scores: StoryScores, choice: Choice): StoryScores {
  const next: StoryScores = { ...scores };
  (Object.keys(choice.effects) as ScoreKey[]).forEach(key => {
    next[key] = (next[key] ?? 0) + (choice.effects[key] ?? 0);
  });
  return next;
}

/** Create a fresh play session for a story + player. */
export function newSession(story: Story, playerName: string): PlaySession {
  return {
    storyId: story.id,
    storyTitle: story.title,
    playerName,
    startedAt: Date.now(),
    choices: [],
    scores: emptyScores(),
    completed: false,
  };
}

/** Record a choice into the session (immutably returns the next session). */
export function recordChoice(
  session: PlaySession,
  scene: Scene,
  choice: Choice,
): PlaySession {
  const recorded: RecordedChoice = {
    sceneId: scene.id,
    choiceId: choice.id,
    label: choice.label,
  };
  return {
    ...session,
    choices: [...session.choices, recorded],
    scores: applyEffects(session.scores, choice),
    endingPreference: choice.endingPreference ?? session.endingPreference,
    completed: !choice.nextSceneId,
  };
}

/** Look up a scene by id. */
export function getScene(story: Story, sceneId: string): Scene | undefined {
  return story.scenes.find(s => s.id === sceneId);
}

// ---- Selected story (which story the player is about to play) ----

export async function setSelectedStory(storyId: string): Promise<void> {
  try {
    await AsyncStorage.setItem(SELECTED_STORY_KEY, storyId);
  } catch {
    // ignore
  }
}

export async function getSelectedStory(): Promise<string | null> {
  try {
    return await AsyncStorage.getItem(SELECTED_STORY_KEY);
  } catch {
    return null;
  }
}

// ---- Persistence ----

export async function saveActiveSession(session: PlaySession): Promise<void> {
  try {
    await AsyncStorage.setItem(ACTIVE_KEY, JSON.stringify(session));
  } catch {
    // ignore write errors for MVP
  }
}

export async function loadActiveSession(): Promise<PlaySession | null> {
  try {
    const raw = await AsyncStorage.getItem(ACTIVE_KEY);
    return raw ? (JSON.parse(raw) as PlaySession) : null;
  } catch {
    return null;
  }
}

export async function clearActiveSession(): Promise<void> {
  try {
    await AsyncStorage.removeItem(ACTIVE_KEY);
  } catch {
    // ignore
  }
}

/** Append a completed session (with novel) to the saved library. */
export async function saveToLibrary(
  session: PlaySession,
  novel: GeneratedNovel,
): Promise<void> {
  try {
    const raw = await AsyncStorage.getItem(SESSIONS_KEY);
    const list: PlaySession[] = raw ? JSON.parse(raw) : [];
    list.unshift({ ...session, completed: true, novel });
    await AsyncStorage.setItem(SESSIONS_KEY, JSON.stringify(list));
  } catch {
    // ignore
  }
}

export async function loadLibrary(): Promise<PlaySession[]> {
  try {
    const raw = await AsyncStorage.getItem(SESSIONS_KEY);
    return raw ? (JSON.parse(raw) as PlaySession[]) : [];
  } catch {
    return [];
  }
}
