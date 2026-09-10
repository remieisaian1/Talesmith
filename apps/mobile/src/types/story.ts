/**
 * Core types for the story system.
 *
 * A Story has scenes; each scene presents choices; each choice applies
 * score effects and points to the next scene. At the end, the score
 * summary + chosen choice labels + ending preference are sent to the AI
 * to write the personalised final novel.
 *
 * Scores are a flexible map so each story can track its own emotional
 * dimensions (Paris uses confidence/heartbreak; Midnight Library uses
 * courage/regret). All keys are optional and default to 0.
 */

export type Genre = 'romance' | 'mystery' | 'fantasy' | 'horror';

/** Every score dimension used by any story. Stories use the subset they need. */
export type ScoreKey =
  | 'romanceScore'
  | 'trustScore'
  | 'mysteryScore'
  | 'confidenceScore'
  | 'heartbreakScore'
  | 'courageScore'
  | 'regretScore';

/** Hidden scores tracked across a play session (never shown to player). */
export type StoryScores = Partial<Record<ScoreKey, number>>;

export const emptyScores = (): StoryScores => ({});

export type EndingPreference =
  | 'happy_romance'
  | 'bittersweet'
  | 'mystery_romance'
  | 'slow_burn';

/** Partial score deltas a choice applies. */
export type ScoreEffects = StoryScores;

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
  /** Short premise used when building the AI prompt for this story. */
  premise?: string;
  /** Genre line used in the AI prompt (e.g. "Romance, mystery, magical realism"). */
  promptGenre?: string;
  /** Per-story ending type names; falls back to the shared defaults. */
  endingNames?: Partial<Record<EndingPreference, string>>;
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

/** Default ending type names (used when a story doesn't override them). */
export const ENDING_TYPE_NAMES: Record<EndingPreference, string> = {
  happy_romance: 'The Beginning',
  bittersweet: 'The Beautiful Almost',
  mystery_romance: "The Letter's Secret",
  slow_burn: 'Slowly, Then Forever',
};

/** Resolve an ending name for a story, preferring its own overrides. */
export function endingNameFor(
  story: Pick<Story, 'endingNames'>,
  ending: EndingPreference,
): string {
  return story.endingNames?.[ending] ?? ENDING_TYPE_NAMES[ending];
}
