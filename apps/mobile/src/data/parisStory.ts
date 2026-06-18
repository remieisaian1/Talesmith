import type { Story } from '../types/story';

/**
 * A Letter from Paris — the first TaleSmith story.
 * Romance / mystery / emotional drama. 8 scenes, 4 choices each.
 * Scene 1's text lives on the Page One screen; this data drives
 * scenes 1-8 in the play flow.
 */
export const parisStory: Story = {
  id: 'letter-from-paris',
  title: 'A Letter from Paris',
  subtitle: 'A personalised TaleSmith romance',
  setting:
    'Paris, including a café by the Seine, rainy streets, a bookshop in Montmartre, a candlelit restaurant, and the Eiffel Tower at midnight.',
  loveInterest: 'Ari',
  genre: 'romance',
  startSceneId: 'scene-1-letter',
  scenes: [
    {
      id: 'scene-1-letter',
      title: 'The Letter',
      text: `Rain taps softly against your window.

The evening feels ordinary until something slides beneath your door.

A cream-coloured envelope rests on the floor, sealed with red wax. Your name is written across the front in gold ink.

Inside, there is a ticket to Paris.

One sentence is written beneath it:

"Meet me in Paris, where we almost said goodbye."

The ticket leaves tomorrow morning.

For a moment, the room feels completely still.

What do you do?`,
      choices: [
        {
          id: 'follow-letter',
          label: 'Follow the letter',
          response: `You pack before fear can speak.

By morning, the city you know is behind you.

Paris is waiting.`,
          effects: { romanceScore: 1, confidenceScore: 2 },
          nextSceneId: 'scene-2-arrival',
        },
        {
          id: 'search-sender',
          label: 'Search for the sender',
          response: `You turn the envelope over, searching for a name, an address, anything.

There is nothing.

Only a faint trace of perfume and gold dust.`,
          effects: { mysteryScore: 2, trustScore: -1 },
          nextSceneId: 'scene-2-arrival',
        },
        {
          id: 'almost-throw',
          label: 'Almost throw it away',
          response: `You hold the letter above the bin.

But your fingers refuse to let go.

Some stories know when you are lying to yourself.`,
          effects: { heartbreakScore: 2, romanceScore: 1 },
          nextSceneId: 'scene-2-arrival',
        },
        {
          id: 'call-friend',
          label: 'Call your best friend',
          response: `Your best friend screams so loudly you have to pull the phone away from your ear.

"You are absolutely going to Paris," they say. "This is either love or a crime, and either way, I need updates."`,
          effects: { confidenceScore: 1, romanceScore: 1 },
          nextSceneId: 'scene-2-arrival',
        },
      ],
    },
    {
      id: 'scene-2-arrival',
      title: 'Arrival in Paris',
      text: `Paris greets you with cold air, golden lights, and the smell of coffee after rain.

At the airport, you reach into your coat pocket and find a folded note you are certain was not there before.

It says:

"Start where strangers become memories."

Below it, an address is written in careful handwriting.

A small café near the Seine.

When you arrive, someone is already sitting by the window.

They look up.

Their eyes soften.

"You came," they say.

Their name is Ari.`,
      choices: [
        {
          id: 'do-i-know-you',
          label: '"Do I know you?"',
          response: `Ari smiles like they expected the question.

"Maybe not yet," they say. "Maybe more than you think."`,
          effects: { mysteryScore: 2 },
          nextSceneId: 'scene-3-cafe',
        },
        {
          id: 'did-you-send',
          label: '"Did you send the letter?"',
          response: `Ari looks down at their coffee.

"I helped it reach you," they say. "That is not the same thing."`,
          effects: { trustScore: 1, mysteryScore: 1 },
          nextSceneId: 'scene-3-cafe',
        },
        {
          id: 'should-leave',
          label: '"This is too strange. I should leave."',
          response: `Ari does not stop you.

"You can," they say gently. "But if you do, you may always wonder what Paris was trying to tell you."`,
          effects: { heartbreakScore: 2, trustScore: -1 },
          nextSceneId: 'scene-3-cafe',
        },
        {
          id: 'sit-and-smile',
          label: 'Sit down and smile',
          response: `You sit opposite Ari.

For the first time since the letter arrived, your heartbeat feels less like fear and more like possibility.

Ari smiles.

"Braver than I expected."`,
          effects: { romanceScore: 2, trustScore: 1 },
          nextSceneId: 'scene-3-cafe',
        },
      ],
    },
    {
      id: 'scene-3-cafe',
      title: 'The Café by the Seine',
      text: `The café is warm and narrow, filled with candlelight and quiet conversations.

Rain slips down the window beside you.

Ari places a small notebook on the table.

Its cover is old, soft at the corners, and marked with the same gold ink as your letter.

You open it.

Inside are short fragments from your life.

Moments where you almost chose love.

Almost sent the message.

Almost stayed.

Almost said how you felt.

The final page is blank.

At the top, one word appears:

"Paris."

Ari watches you carefully.

"This page has not been written yet."`,
      choices: [
        {
          id: 'how-do-you-know',
          label: 'Ask Ari how they know this',
          response: `Ari's face becomes serious.

"Because I was there for one of those almosts."`,
          effects: { mysteryScore: 2, trustScore: 1 },
          nextSceneId: 'scene-4-rain',
        },
        {
          id: 'close-notebook',
          label: 'Close the notebook',
          response: `You close the notebook gently.

"Some stories stay unfinished for a reason."

Ari does not argue, but something in their expression fades.`,
          effects: { heartbreakScore: 2 },
          nextSceneId: 'scene-4-rain',
        },
        {
          id: 'touch-page',
          label: 'Touch the blank page',
          response: `The page warms beneath your fingers.

Ink slowly appears.

"The first choice is whether to run."`,
          effects: { mysteryScore: 1, confidenceScore: 1 },
          nextSceneId: 'scene-4-rain',
        },
        {
          id: 'make-joke',
          label: 'Make a joke',
          response: `You lean back and say, "So Paris is stalking me now?"

Ari laughs.

The tension breaks, and suddenly the room feels easier to breathe in.`,
          effects: { romanceScore: 1, confidenceScore: 2 },
          nextSceneId: 'scene-4-rain',
        },
      ],
    },
    {
      id: 'scene-4-rain',
      title: 'The Rain Walk',
      text: `After the café, Ari offers to walk with you along the Seine.

The city glows under the rain. Boats pass beneath bridges. Streetlights shimmer on the water like broken gold.

For a while, neither of you speaks.

Then Ari asks:

"Do you believe people get second chances?"

The question feels too personal.

You think about every message you never sent.

Every goodbye you pretended did not hurt.

Every person you almost became.`,
      choices: [
        {
          id: 'yes-if-brave',
          label: '"Yes, but only if both people are brave."',
          response: `Ari looks at you with something almost like hope.

"Then maybe bravery is the only thing Paris asks of us."`,
          effects: { romanceScore: 2, confidenceScore: 1 },
          nextSceneId: 'scene-5-bookshop',
        },
        {
          id: 'no-people-leave',
          label: '"No. People leave for a reason."',
          response: `Ari nods slowly.

"Sometimes," they say. "But sometimes people leave because staying mattered too much."`,
          effects: { heartbreakScore: 2 },
          nextSceneId: 'scene-5-bookshop',
        },
        {
          id: 'want-to-believe',
          label: '"I want to believe that."',
          response: `Ari walks a little closer beside you.

"That is enough for tonight."`,
          effects: { romanceScore: 1, trustScore: 2 },
          nextSceneId: 'scene-5-bookshop',
        },
        {
          id: 'asking-for-yourself',
          label: '"Depends. Are you asking for yourself?"',
          response: `Ari smiles, but their voice is softer when they answer.

"Maybe I am asking for us."`,
          effects: { romanceScore: 2, mysteryScore: 1 },
          nextSceneId: 'scene-5-bookshop',
        },
      ],
    },
    {
      id: 'scene-5-bookshop',
      title: 'The Bookshop in Montmartre',
      text: `The next clue leads you up the winding streets of Montmartre.

At the top of a quiet hill, hidden between a flower shop and a shuttered bakery, you find an old bookshop.

A bell rings as you enter.

The shop smells of dust, roses, and old paper.

The owner looks at you as if she has been expecting you.

Without asking your name, she hands you a book wrapped in brown paper.

The title is:

"The Things We Almost Said."

Inside the book is a pressed rose and a photograph.

You recognise yourself in the photo.

You are younger, standing at a train station, looking over your shoulder.

In the background, blurred but unmistakable, stands Ari.

Ari was there.

Ari says quietly:

"I tried to speak to you that day. But you disappeared into the crowd."`,
      choices: [
        {
          id: 'why-not-sooner',
          label: '"Why did you not find me sooner?"',
          response: `Ari's voice lowers.

"Because I thought some people are only meant to be almosts."`,
          effects: { romanceScore: 2, heartbreakScore: 1 },
          nextSceneId: 'scene-6-dinner',
        },
        {
          id: 'feels-impossible',
          label: '"This feels impossible."',
          response: `Ari smiles gently.

"Most beautiful things do at first."`,
          effects: { mysteryScore: 1, romanceScore: 1 },
          nextSceneId: 'scene-6-dinner',
        },
        {
          id: 'step-closer',
          label: 'Step closer to Ari',
          response: `You step closer.

For a moment, neither of you speaks.

The whole bookshop feels like it is holding its breath.`,
          effects: { romanceScore: 3, trustScore: 1 },
          nextSceneId: 'scene-6-dinner',
        },
        {
          id: 'step-away',
          label: 'Step away',
          response: `You step back.

You need air. Space. Something ordinary.

Ari lowers their eyes.

"I understand."`,
          effects: { heartbreakScore: 2, trustScore: -1 },
          nextSceneId: 'scene-6-dinner',
        },
      ],
    },
    {
      id: 'scene-6-dinner',
      title: 'Dinner Under Golden Lights',
      text: `That evening, Ari brings you to a tiny restaurant hidden on a quiet street.

Candles flicker on every table.

The walls are covered with handwritten love letters from strangers.

Ari explains that every letter was written by someone who was too afraid to say the words out loud.

Then Ari gives you a blank card and a pen.

"Write one thing you are afraid to say," they whisper.

The candlelight moves across the table.

Your hand hovers over the paper.`,
      choices: [
        {
          id: 'scared-of-wanting',
          label: '"I am scared of wanting this."',
          response: `Ari reads the card.

For a second, their expression breaks open.

"Me too," they whisper.`,
          effects: { romanceScore: 3, trustScore: 2 },
          nextSceneId: 'scene-7-kiss',
        },
        {
          id: 'cannot-trust',
          label: '"I do not know if I can trust you."',
          response: `Ari folds the card carefully.

"Then let me earn it."`,
          effects: { trustScore: 2, mysteryScore: 1 },
          nextSceneId: 'scene-7-kiss',
        },
        {
          id: 'write-funny',
          label: 'Write something funny',
          response: `You write: "I am afraid this pasta is better than my personality."

Ari laughs so hard the candle flame shakes.`,
          effects: { confidenceScore: 2, romanceScore: 1 },
          nextSceneId: 'scene-7-kiss',
        },
        {
          id: 'refuse-write',
          label: 'Refuse to write',
          response: `You place the pen down.

Ari does not push you.

But the silence between you becomes heavier.`,
          effects: { heartbreakScore: 2 },
          nextSceneId: 'scene-7-kiss',
        },
      ],
    },
    {
      id: 'scene-7-kiss',
      title: 'The Almost Kiss',
      text: `After dinner, you and Ari walk through the glowing streets.

Music drifts from somewhere nearby.

At the edge of a bridge, Ari stops.

"I need to tell you the truth."

The river moves beneath you, dark and silver.

Ari takes a breath.

"The letter was not only from me. It was from the part of you that still believes in impossible things."

You look at them, confused.

Ari continues.

"I found it in the bookshop. It had your name on it. When I touched it, I remembered you. The almost. The moment at the station. The life that could have happened."

The air stills.

Ari steps closer.

For one second, it feels like all of Paris is waiting.`,
      choices: [
        {
          id: 'kiss-ari',
          label: 'Kiss Ari',
          response: `The kiss is soft at first.

Then it becomes every almost that came before it.

Every missed train.

Every unsent message.

Every version of you that still wanted to be brave.`,
          effects: { romanceScore: 4, confidenceScore: 1 },
          nextSceneId: 'scene-8-eiffel',
        },
        {
          id: 'full-truth-first',
          label: 'Ask for the full truth first',
          response: `You look into Ari's eyes.

"No more half-answers."

Ari nods.

"Then tomorrow, I will show you where the letter came from."`,
          effects: { trustScore: 3, mysteryScore: 2 },
          nextSceneId: 'scene-8-eiffel',
        },
        {
          id: 'pull-away',
          label: 'Pull away',
          response: `You step back before the moment can become real.

Ari looks hurt, but they do not reach for you.

"I understand," they say again.

This time, it sounds like goodbye.`,
          effects: { heartbreakScore: 3 },
          nextSceneId: 'scene-8-eiffel',
        },
        {
          id: 'want-to-but-scared',
          label: '"I want to, but I\u2019m scared."',
          response: `Ari's expression softens.

"Then we can be scared slowly."

Their hand finds yours.

They do not ask for more.`,
          effects: { romanceScore: 2, trustScore: 2, heartbreakScore: 1 },
          nextSceneId: 'scene-8-eiffel',
        },
      ],
    },
    {
      id: 'scene-8-eiffel',
      title: 'Midnight at the Eiffel Tower',
      text: `The final clue brings you to the Eiffel Tower at midnight.

Paris sparkles beneath the dark sky.

Ari waits with the original letter in their hand.

The gold ink is fading.

Ari says:

"Paris only gives people one night to choose the story they want to keep."

The letter trembles between you.

You understand now.

This was never only about Ari.

It was about every version of yourself that ran from love because it felt safer than staying.

Ari asks:

"When you remember this night years from now, what do you want it to be?"`,
      choices: [
        {
          id: 'the-beginning',
          label: '"The beginning."',
          response: `You take Ari's hand.

For once, you do not choose the almost.

You choose the beginning.`,
          effects: { romanceScore: 3, trustScore: 2 },
          endingPreference: 'happy_romance',
        },
        {
          id: 'beautiful-memory',
          label: '"A beautiful memory."',
          response: `You smile through the ache in your chest.

Some stories are not meant to last forever.

Some are meant to teach you that you were brave enough to feel them.`,
          effects: { heartbreakScore: 3 },
          endingPreference: 'bittersweet',
        },
        {
          id: 'the-truth',
          label: '"The truth."',
          response: `You look at the fading gold ink.

"Before I choose love, I need to know what this letter really is."

Ari nods.

The letter opens by itself one final time.`,
          effects: { mysteryScore: 3, trustScore: 1 },
          endingPreference: 'mystery_romance',
        },
        {
          id: 'second-chance',
          label: '"A second chance."',
          response: `Your voice shakes, but you do not look away.

"I am scared. But I want to try."

Ari smiles.

And under the midnight lights, trying feels like enough.`,
          effects: { romanceScore: 2, trustScore: 2, heartbreakScore: 1 },
          endingPreference: 'slow_burn',
        },
      ],
    },
  ],
};
