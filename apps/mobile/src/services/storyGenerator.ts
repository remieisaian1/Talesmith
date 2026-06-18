import type { PlaySession, GeneratedNovel, EndingPreference } from '../types/story';
import { ENDING_TYPE_NAMES } from '../types/story';
import { parisStory } from '../data/parisStory';

/**
 * Builds the user-prompt text sent to the backend AI.
 * The backend holds the API key and the system prompt; the phone never
 * calls the model directly (see docs). This just assembles the payload.
 */
export function buildNovelPrompt(session: PlaySession): {
  systemHint: string;
  userPrompt: string;
} {
  const ending: EndingPreference = session.endingPreference ?? 'slow_burn';
  const endingType = ENDING_TYPE_NAMES[ending];
  const choiceLines = session.choices
    .map(c => `- ${session.playerName} chose: ${c.label}`)
    .join('\n');
  const s = session.scores;

  const userPrompt = `Return only valid JSON in this exact structure:
{ "title": "", "subtitle": "", "story": "", "endingType": "", "finalLine": "" }

Write a personalised romantic short novel based on this completed interactive story.

Story title: ${parisStory.title}
Genre: Romance, mystery, emotional drama
Setting: ${parisStory.setting}
Main character: ${session.playerName}
Love interest: ${parisStory.loveInterest}

Story premise:
The main character receives a mysterious letter with their name written in gold. Inside is a ticket to Paris and the sentence: "Meet me in Paris, where we almost said goodbye." They travel to Paris and meet Ari, a mysterious person connected to the letter and to a missed moment from their past.

Player choices:
${choiceLines}

Player emotional profile:
Romance score: ${s.romanceScore}
Trust score: ${s.trustScore}
Mystery score: ${s.mysteryScore}
Confidence score: ${s.confidenceScore}
Heartbreak score: ${s.heartbreakScore}

Ending type: ${endingType}

Writing instructions:
- Write the story as a short romantic novel ending, not a game summary.
- Make it feel like the player's choices shaped the story.
- Use the player's name naturally.
- Do not mention scores, variables, prompts, or game mechanics.
- Show the emotional consequences of the choices through the story.
- Keep the romance emotional, tender, and respectful.
- Do not include explicit sexual content or graphic violence.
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

  const ending: EndingPreference = session.endingPreference ?? 'slow_burn';
  const endingType = ENDING_TYPE_NAMES[ending];
  const name = session.playerName;

  const placeholders: Record<EndingPreference, GeneratedNovel> = {
    happy_romance: {
      title: 'The Beginning',
      subtitle: 'A personalised TaleSmith romance',
      story: `This is where your story will appear, ${name}.\n\nOnce the backend is connected, TaleSmith will weave the choices you made in Paris into a full short novel written just for you. For now, this placeholder confirms the whole journey worked: the letter, the cafe, the rain, the bookshop, the candlelight, the bridge, and the lights of the Eiffel Tower at midnight.\n\nYou chose the beginning.`,
      endingType,
      finalLine:
        'Some stories do not begin when people meet. Some begin when they finally stop running.',
    },
    bittersweet: {
      title: 'The Beautiful Almost',
      subtitle: 'A personalised TaleSmith romance',
      story: `This is where your story will appear, ${name}.\n\nOnce the backend is connected, your choices will become a full short novel. This placeholder confirms the journey reached its bittersweet close.`,
      endingType,
      finalLine:
        'Some loves are not meant to last a lifetime. Some are meant to remind us we were alive enough to feel them.',
    },
    mystery_romance: {
      title: "The Letter's Secret",
      subtitle: 'A personalised TaleSmith romance',
      story: `This is where your story will appear, ${name}.\n\nOnce the backend is connected, your choices will become a full short novel. This placeholder confirms the journey reached the secret behind the letter.`,
      endingType,
      finalLine:
        'In its place was a single sentence written in gold: Now write the rest yourselves.',
    },
    slow_burn: {
      title: 'Slowly, Then Forever',
      subtitle: 'A personalised TaleSmith romance',
      story: `This is where your story will appear, ${name}.\n\nOnce the backend is connected, your choices will become a full short novel. This placeholder confirms the journey reached its gentle, hopeful close.`,
      endingType,
      finalLine:
        'They did not promise forever that night. They promised tomorrow. And somehow, that felt braver.',
    },
  };

  return placeholders[ending];
}

export const LOADING_MESSAGES = [
  'Writing your final chapter...',
  'Gathering the choices you left behind...',
  'Turning ink into memory...',
  'Sealing your story...',
];
