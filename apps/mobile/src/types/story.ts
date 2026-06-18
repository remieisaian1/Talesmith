/**
 * Core types for the story system.
 *
 * A Story has scenes; each scene presents choices; each choice applies
 * score effects and points to the next scene. At the end, the score
 * summary + chosen choice labels + ending preference are sent to the AI
 * to write the personalised final novel.
 */

export type Genre = 'romance' | 'mystery' | 'fantasy' | 'horror';

/** Hidden scores tracked across a play session (never shown to player). */
export interface StoryScores {
  romanceScore: number;
  trustScore: number;
  mysteryScore: number;
  confidenceScore: number;
  heartbreakScore: number;
}

export const emptyScores = (): StoryScores => ({
  romanceScore: 0,
  trustScore: 0,
  mysteryScore: 0,
  confidenceScore: 0,
  heartbreakScore: 0,
});

export type EndingPreference =
  | 'happy_romance'
  | 'bittersweet'
  | 'mystery_romance'
  | 'slow_burn';

/** Partial score deltas a choice applies. */
export type ScoreEffects = Partial<StoryScores>;

export interface Choice {
  id: string;
  /** Button label shown to the player. */
  label: string;
  /** Narrative beat shown after the choice is made. */
  response: string;
  effects: ScoreEffects;
  /** Omit on the final scene's choices. */
  nextSceneId?: string;
  /** Only set on final-scene choices. */
  endingPreference?: EndingPreference;
}

export interface Scene {
  id: string;
  title: string;
  /** The scene narrative shown before the choices. */
  text: string;
  choices: Choice[];
}

export interface Story {
  id: string;
  genre: Genre;
  title: string;
  subtitle: string;
  setting: string;
  loveInterest: string;
  scenes: Scene[];
  startSceneId: string;
}

/** A single recorded choice during a play session. */
export interface RecordedChoice {
  sceneId: string;
  choiceId: string;
  label: string;
}

export interface PlaySession {
  storyId: string;
  storyTitle: string;
  playerName: string;
  startedAt: number;
  choices: RecordedChoice[];
  scores: StoryScores;
  endingPreference?: EndingPreference;
  completed: boolean;
  /** Generated novel, populated after AI generation. */
  novel?: GeneratedNovel;
}

export interface GeneratedNovel {
  title: string;
  subtitle: string;
  story: string;
  endingType: string;
  finalLine: string;
}

/** Maps an ending preference to a human-readable ending type name. */
export const ENDING_TYPE_NAMES: Record<EndingPreference, string> = {
  happy_romance: 'The Beginning',
  bittersweet: 'The Beautiful Almost',
  mystery_romance: "The Letter's Secret",
  slow_burn: 'Slowly, Then Forever',
};
