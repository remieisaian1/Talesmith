import type { Story } from '../types/story';
import { parisStory } from './parisStory';
import { midnightLibraryStory } from './midnightLibraryStory';

/** All playable stories, keyed by id. */
export const STORIES: Record<string, Story> = {
  [parisStory.id]: parisStory,
  [midnightLibraryStory.id]: midnightLibraryStory,
};

/** Ordered list for menus/pickers. */
export const STORY_LIST: Story[] = [parisStory, midnightLibraryStory];

export function getStory(storyId: string): Story | undefined {
  return STORIES[storyId];
}
