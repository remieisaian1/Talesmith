import type { PlaySession, GeneratedNovel, EndingPreference, Story } from '../types/story';
import { endingNameFor } from '../types/story';
import { getStory } from '../data/stories';

/** Human-readable labels for score keys, used in the AI prompt. */
const SCORE_LABELS: Record<string, string> = {
  romanceScore: 'Romance',
  trustScore: 'Trust',
  mysteryScore: 'Mystery',
  confidenceScore: 'Confidence',
  heartbreakScore: 'Heartbreak',
  courageScore: 'Courage',
  regretScore: 'Regret',
};

/**
 * Builds the user-prompt text sent to the backend AI.
 * The backend holds the API key and the system prompt; the phone never
 * calls the model directly. This just assembles the payload from
 * whichever story the session belongs to.
 */
export function buildNovelPrompt(session: PlaySession): {
  systemHint: string;
  userPrompt: string;
} {
  const story = getStory(session.storyId);
  const ending: EndingPreference = session.endingPreference ?? 'slow_burn';
  const endingType = story ? endingNameFor(story, ending) : ending;

  const choiceLines = session.choices
    .map(c => `- ${session.playerName} chose: ${c.label}`)
    .join('\n');

  const scoreLines = Object.entries(session.scores)
    .filter(([, v]) => typeof v === 'number')
    .map(([k, v]) => `${SCORE_LABELS[k] ?? k} score: ${v}`)
    .join('\n');

  const title = story?.title ?? session.storyTitle;
  const genre = story?.promptGenre ?? 'Romance';
  const setting = story?.setting ?? '';
  const loveInterest = story?.loveInterest ?? '';
  const premise = story?.premise ?? '';

  const userPrompt = `Return only valid JSON in this exact structure:
{ "title": "", "subtitle": "", "story": "", "endingType": "", "finalLine": "" }

Write a personalised short novel based on this completed interactive story.

Story title: ${title}
Genre: ${genre}
Setting: ${setting}
Main character: ${session.playerName}
Love interest: ${loveInterest}

Story premise:
${premise}

Player choices:
${choiceLines}

Player emotional profile:
${scoreLines}

Ending type: ${endingType}

Writing instructions:
- Write the story as a short novel ending, not a game summary.
- Make it feel like the player's choices shaped the story.
- Use the player's name naturally.
- Do not mention scores, variables, prompts, or game mechanics.
- Show the emotional consequences of the choices through the story.
- Keep the romance emotional, tender, and respectful.
- Do not include explicit sexual content or graphic violence.
- Do not romanticise manipulation, stalking, coercion, or toxic behaviour.
- Use beautiful but simple language and short paragraphs for mobile reading.
- Length: 900-1200 words.
- End with a memorable final line.`;

  const systemHint =
    'You are TaleSmith, a romantic fiction writer for an interactive story game. ' +
    'Turn the completed journey into a polished, cinematic short novel ending. ' +
    'No explicit content, no game mechanics, respectful love interest, teen/YA appropriate.';

  return { systemHint, userPrompt };
}

/**
 * Generate the final novel.
 *
 * TODO (next drop): replace the placeholder below with a fetch to your
 * backend:
 *
 *   const res = await fetch(`${API_BASE}/generate`, {
 *     method: 'POST',
 *     headers: { 'Content-Type': 'application/json' },
 *     body: JSON.stringify(buildNovelPrompt(session)),
 *   });
 *   const data = await res.json();
 *   return data as GeneratedNovel;
 *
 * The backend (apps/api) holds the API key and system prompt, calls the
 * model, and returns the JSON novel. Never put the key in the app.
 */
export async function generateNovel(session: PlaySession): Promise<GeneratedNovel> {
  // --- Placeholder so the flow is playable before the backend exists ---
  await new Promise(r => setTimeout(r, 2600)); // simulate latency

  const story = getStory(session.storyId);
  const ending: EndingPreference = session.endingPreference ?? 'slow_burn';
  const endingType = story ? endingNameFor(story, ending) : ending;
  const name = session.playerName;
  const subtitle = story?.subtitle ?? 'A personalised TaleSmith story';

  const finalLines: Record<EndingPreference, string> = {
    happy_romance:
      'And for the first time, the final chapter did not feel like an ending. It felt like a door.',
    bittersweet:
      'Some stories stay with us not because they are unfinished, but because they taught us how to feel again.',
    mystery_romance:
      'Somewhere between all the words people never said, they finally found the courage to write their own.',
    slow_burn:
      'They did not write forever that night. They wrote tomorrow, and somehow, tomorrow was enough.',
  };

  return {
    title: endingType,
    subtitle,
    story: `This is where your story will appear, ${name}.\n\nOnce the backend is connected, TaleSmith will weave the choices you made into a full short novel written just for you. For now, this placeholder confirms the whole journey worked from beginning to end.`,
    endingType,
    finalLine: finalLines[ending],
  };
}

export const LOADING_MESSAGES = [
  'Writing your final chapter...',
  'Gathering the choices you left behind...',
  'Turning ink into memory...',
  'Sealing your story...',
];
