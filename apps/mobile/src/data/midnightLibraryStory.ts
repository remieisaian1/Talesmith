import type { Story } from '../types/story';

/**
 * The Midnight Library of Hearts — TaleSmith's magical-realism story.
 * Romance / mystery / magical realism. 8 scenes, 4 choices each.
 * Uses courageScore and regretScore alongside the shared romance/trust/
 * mystery dimensions.
 */
export const midnightLibraryStory: Story = {
  id: 'midnight-library',
  title: 'The Midnight Library of Hearts',
  subtitle: 'A personalised TaleSmith story',
  setting:
    'A magical library that appears at midnight to people with unfinished love stories, with towering shelves, floating candles, a candlelit librarian\u2019s desk, a shelf of almosts, a forbidden shelf, and a rainy reading room.',
  loveInterest: 'Noa',
  genre: 'romance',
  promptGenre: 'Romance, mystery, magical realism',
  premise:
    'The main character receives a mysterious red book with their name written in gold. When they open it, they are taken to a hidden midnight library filled with books about unfinished love stories. There they meet Noa, a mysterious librarian with a missing final chapter. As the main character explores books about almost-loves, unsent messages, and possible endings, they must decide what story they are brave enough to keep.',
  endingNames: {
    happy_romance: 'The Beginning We Chose',
    bittersweet: 'The Beautiful Almost',
    mystery_romance: "The Library's Secret",
    slow_burn: 'A Chapter at a Time',
  },
  startSceneId: 'lib-1-book',
  scenes: [
    {
      id: 'lib-1-book',
      title: 'The Book That Was Not Yours',
      text: `It appears on your doorstep at exactly midnight.

A book.

No delivery note. No address. No sound of footsteps leaving.

The cover is deep red, almost black in the hallway light. Your name is written across it in gold, though you are certain no one has ever written it that beautifully before.

There is no title.

Only a sentence engraved beneath your name:

"For the love you never chose."

The lock on the book clicks open by itself.

What do you do?`,
      choices: [
        {
          id: 'open-now',
          label: 'Open the book immediately',
          response: `Your fingers move before your fear can stop them.

The cover lifts, and the hallway light seems to bend toward the pages.`,
          effects: { courageScore: 2, mysteryScore: 1 },
          nextSceneId: 'lib-2-library',
        },
        {
          id: 'check-hallway',
          label: 'Check the hallway first',
          response: `You lean out into the corridor.

Empty. Silent. Not even the lift has moved.

Only you, and a book that knows your name.`,
          effects: { mysteryScore: 2, trustScore: -1 },
          nextSceneId: 'lib-2-library',
        },
        {
          id: 'take-inside',
          label: 'Take the book inside but do not open it',
          response: `You carry it in like something fragile.

It sits on your table, patient, as if it has waited far longer than tonight.`,
          effects: { regretScore: 2, mysteryScore: 1 },
          nextSceneId: 'lib-2-library',
        },
        {
          id: 'laugh-prank',
          label: 'Laugh because this is clearly a prank',
          response: `You laugh, alone, in your doorway.

The laugh fades faster than you expect. The gold letters do not.`,
          effects: { courageScore: 1, romanceScore: 1 },
          nextSceneId: 'lib-2-library',
        },
      ],
    },
    {
      id: 'lib-2-library',
      title: 'The Library Between Pages',
      text: `The moment you open the book, your room disappears.

You are standing in a library that should not fit inside the world.

Shelves rise higher than buildings. Ladders move by themselves. Candles float between aisles, their flames burning gold instead of orange.

Every book whispers.

Some whisper names.

Some whisper dates.

Some whisper things people never had the courage to say.

At the centre of the library stands a desk made of dark wood.

Behind it, someone looks up.

"You're late," they say.

Their name is Noa.`,
      choices: [
        {
          id: 'late-for-what',
          label: '"Late for what?"',
          response: `Noa tilts their head, as if the answer should be obvious.

"For the part where you stop pretending you came here by accident."`,
          effects: { mysteryScore: 2 },
          nextSceneId: 'lib-3-librarian',
        },
        {
          id: 'who-are-you',
          label: '"Who are you?"',
          response: `"The one who keeps the books," Noa says.

"And, lately, the one who keeps the people who linger too long among them."`,
          effects: { trustScore: 1, mysteryScore: 1 },
          nextSceneId: 'lib-3-librarian',
        },
        {
          id: 'want-home',
          label: '"I want to go home."',
          response: `Noa nods, unsurprised.

"Most people say that first. Almost none of them mean it by the end."`,
          effects: { regretScore: 2 },
          nextSceneId: 'lib-3-librarian',
        },
        {
          id: 'walk-closer',
          label: 'Walk closer to the desk',
          response: `You cross the gold-lit floor.

Noa watches you come, and something in their guarded face softens by a degree.`,
          effects: { courageScore: 2, trustScore: 1 },
          nextSceneId: 'lib-3-librarian',
        },
      ],
    },
    {
      id: 'lib-3-librarian',
      title: 'The Librarian with Sad Eyes',
      text: `Noa does not look like a librarian.

Not really.

They look like someone who has been waiting too long and pretending not to care.

Their sleeves are rolled up. Gold ink stains their fingers. Around their neck hangs a tiny key shaped like a heart.

Noa studies you with careful eyes.

"This library only opens for people with unfinished love stories," they say.

You look at the endless shelves.

"How many people are unfinished?"

Noa smiles, but it does not reach their eyes.

"All of them. Some are just better at hiding it."`,
      choices: [
        {
          id: 'ask-key',
          label: 'Ask about the key around Noa\u2019s neck',
          response: `Noa's hand rises to the key, almost protective.

"It opens endings," they say. "That is all I will tell you tonight."`,
          effects: { mysteryScore: 2 },
          nextSceneId: 'lib-4-almosts',
        },
        {
          id: 'ask-my-story',
          label: 'Ask what unfinished story brought you here',
          response: `"You already know," Noa says gently. "You have just never said it out loud."

The truth presses at your throat.`,
          effects: { regretScore: 1, trustScore: 1 },
          nextSceneId: 'lib-4-almosts',
        },
        {
          id: 'noa-unfinished',
          label: 'Tell Noa they seem unfinished too',
          response: `Noa goes very still.

"Careful," they say, almost smiling. "People who notice things tend to stay longer."`,
          effects: { romanceScore: 2, mysteryScore: 1 },
          nextSceneId: 'lib-4-almosts',
        },
        {
          id: 'keep-distance',
          label: 'Keep your distance',
          response: `You fold your arms and stay where you are.

Noa accepts it without offence, the way someone does when they have done the same thing for years.`,
          effects: { regretScore: 2, trustScore: -1 },
          nextSceneId: 'lib-4-almosts',
        },
      ],
    },
    {
      id: 'lib-4-almosts',
      title: 'The Book of Almosts',
      text: `Noa leads you to a shelf labelled:

ALMOSTS.

The word hurts more than it should.

They pull down a thin book bound in pale leather and place it in your hands.

The title appears slowly.

"The Message You Never Sent."

Your throat tightens.

Inside, you see moments from your own life.

A name you stopped typing.

A call you ignored.

A person you watched leave because pride felt safer than honesty.

Noa's voice is softer now.

"The library does not show you the past to punish you. It shows you the doors you left half-open."`,
      choices: [
        {
          id: 'read-message',
          label: 'Read the message you never sent',
          response: `The words are yours, though you never let yourself write them.

Reading them now feels like meeting a braver version of you.`,
          effects: { regretScore: 2, mysteryScore: 1 },
          nextSceneId: 'lib-5-blush',
        },
        {
          id: 'close-book',
          label: 'Close the book before it hurts more',
          response: `You shut it gently, as if the past inside might bruise.

Noa says nothing, but watches you the way one watches a door swing closed.`,
          effects: { regretScore: 2 },
          nextSceneId: 'lib-5-blush',
        },
        {
          id: 'noa-book-here',
          label: 'Ask Noa if they have a book here too',
          response: `Noa's smile falters.

"Everyone who works here has a book," they say. "Mine just refuses to close."`,
          effects: { trustScore: 2, romanceScore: 1 },
          nextSceneId: 'lib-5-blush',
        },
        {
          id: 'right-not-to-send',
          label: '"Maybe I was right not to send it."',
          response: `Noa considers this without judgement.

"Maybe," they say. "Or maybe safe is just the story we tell when we are afraid."`,
          effects: { courageScore: 1, regretScore: 1 },
          nextSceneId: 'lib-5-blush',
        },
      ],
    },
    {
      id: 'lib-5-blush',
      title: 'The Chapter That Blushed',
      text: `The next aisle is warmer.

The books here are red, rose, wine, and gold.

One book trembles as you pass.

Noa reaches for it, but you both touch it at the same time.

The book opens.

A sentence writes itself across the page:

"Some love stories begin when two people reach for the same secret."

Noa pulls their hand away quickly.

For the first time, they look nervous.

"That book should not have opened for both of us," they say.

The air between you changes.`,
      choices: [
        {
          id: 'wanted-together',
          label: '"Maybe it wanted us to read it together."',
          response: `Noa looks at you for a long moment.

"Maybe," they admit, and the word sounds like a door unlocking.`,
          effects: { romanceScore: 3, trustScore: 1 },
          nextSceneId: 'lib-6-forbidden',
        },
        {
          id: 'why-scared',
          label: 'Ask why Noa is scared',
          response: `"Because the last time a book opened for me like that," Noa says, "I never made it home."`,
          effects: { trustScore: 2, mysteryScore: 1 },
          nextSceneId: 'lib-6-forbidden',
        },
        {
          id: 'step-back-pretend',
          label: 'Step back and pretend nothing happened',
          response: `You let your hand drop and look away.

Noa does the same, and the warmth in the aisle cools by a fraction neither of you names.`,
          effects: { regretScore: 2 },
          nextSceneId: 'lib-6-forbidden',
        },
        {
          id: 'smile-interesting',
          label: 'Smile and say, "Interesting."',
          response: `Your smile catches Noa off guard.

They laugh, surprised, and for a second the whole aisle seems to glow brighter.`,
          effects: { romanceScore: 1, courageScore: 2 },
          nextSceneId: 'lib-6-forbidden',
        },
      ],
    },
    {
      id: 'lib-6-forbidden',
      title: 'The Forbidden Shelf',
      text: `A bell rings somewhere deep in the library.

Noa's face changes instantly.

"We need to leave this aisle."

But you have already seen it.

A black shelf hidden behind a curtain of dust.

One book sits alone behind a golden lock.

Its title is written in your handwriting.

"The Final Chapter."

Noa steps in front of it.

"You are not supposed to read that."

Their voice is quiet, but urgent.

For the first time, Noa looks afraid.`,
      choices: [
        {
          id: 'what-hiding',
          label: 'Ask Noa what they are hiding',
          response: `"Something I should have told you the moment you arrived," Noa says.

"But I am a coward about my own endings."`,
          effects: { mysteryScore: 3, trustScore: -1 },
          nextSceneId: 'lib-7-truth',
        },
        {
          id: 'promise-not-touch',
          label: 'Promise not to touch the book',
          response: `You step back from the locked book.

Relief floods Noa's face, and beneath it, something that looks almost like hope.`,
          effects: { trustScore: 2, romanceScore: 1 },
          nextSceneId: 'lib-7-truth',
        },
        {
          id: 'reach-anyway',
          label: 'Reach for the locked book anyway',
          response: `Your fingers brush the golden lock.

It burns cold. Noa catches your wrist, eyes wide.

"Not like this," they breathe. "Please."`,
          effects: { courageScore: 2, mysteryScore: 2, trustScore: -2 },
          nextSceneId: 'lib-7-truth',
        },
        {
          id: 'noa-name-inside',
          label: 'Ask if Noa\u2019s name is inside too',
          response: `Noa's silence is its own answer.

"Yes," they finally say. "It always has been."`,
          effects: { romanceScore: 2, mysteryScore: 1 },
          nextSceneId: 'lib-7-truth',
        },
      ],
    },
    {
      id: 'lib-7-truth',
      title: 'Noa\u2019s Missing Chapter',
      text: `Noa takes you to a quiet reading room where rain runs down the tall windows, though you are certain the library has no outside.

For a long time, they say nothing.

Then they remove the heart-shaped key from around their neck.

"It opens every final chapter," Noa says. "Except mine."

They place the key on the table between you.

"I was brought here years ago, the same as you. I read every almost, every almost-love, every almost-life."

Their voice breaks slightly.

"But I stayed too long. Now I help others leave with the story they choose."

You look at the key.

Then at Noa.

And you realise the library did not only bring you here to find your ending.

It brought you here to decide whether Noa still gets one too.`,
      choices: [
        {
          id: 'take-hand',
          label: 'Take Noa\u2019s hand',
          response: `You close your hand over theirs.

Noa exhales like someone who has been holding their breath for years.`,
          effects: { romanceScore: 3, trustScore: 2 },
          nextSceneId: 'lib-8-final',
        },
        {
          id: 'what-if-leave',
          label: 'Ask what happens if Noa leaves',
          response: `"I don't know," Noa admits. "No one who stayed this long has ever dared to try."`,
          effects: { mysteryScore: 2, trustScore: 1 },
          nextSceneId: 'lib-8-final',
        },
        {
          id: 'deserve-chapter',
          label: '"You deserve a final chapter too."',
          response: `Noa looks at you as if the words are a language they had forgotten.

"No one," they whisper, "has said that to me in a very long time."`,
          effects: { romanceScore: 2, courageScore: 2 },
          nextSceneId: 'lib-8-final',
        },
        {
          id: 'stay-silent',
          label: 'Stay silent because it is too much',
          response: `You say nothing.

Noa nods slowly, mistaking your silence for an answer you did not mean to give.`,
          effects: { regretScore: 2 },
          nextSceneId: 'lib-8-final',
        },
      ],
    },
    {
      id: 'lib-8-final',
      title: 'The Final Chapter',
      text: `The library doors begin to close.

Books tremble on their shelves.

The final chapter waits on the desk, locked in gold.

Noa stands beside you, the heart-shaped key in their palm.

"If you open it," they say, "you choose the story you are willing to carry."

The key glows.

Your name appears on the cover.

Then another name appears beneath it.

Noa.

The library falls silent.

Every almost waits.

Every unsent message.

Every version of you that chose safety over truth.

The lock opens.

The final page is blank.

Waiting.`,
      choices: [
        {
          id: 'write-beginning',
          label: '"Write us a beginning."',
          response: `You take the pen. You take Noa's hand.

Together you write the first line of a story neither of you has to be afraid of.`,
          effects: { romanceScore: 3, trustScore: 2 },
          endingPreference: 'happy_romance',
        },
        {
          id: 'leave-with-memory',
          label: '"Let me leave with the memory."',
          response: `You close the book softly.

Noa smiles, sad and proud at once, as the library begins to fade around you.`,
          effects: { regretScore: 3 },
          endingPreference: 'bittersweet',
        },
        {
          id: 'show-truth',
          label: '"Show me the truth behind the library."',
          response: `Noa nods, and the shelves lean in to listen.

"Then let me show you what every unspoken word becomes."`,
          effects: { mysteryScore: 3, trustScore: 1 },
          endingPreference: 'mystery_romance',
        },
        {
          id: 'write-slowly',
          label: '"We write it slowly."',
          response: `"Slowly," Noa agrees, as if the word itself is a relief.

On the blank page, a single word appears: Tomorrow.`,
          effects: { romanceScore: 2, trustScore: 2, courageScore: 1 },
          endingPreference: 'slow_burn',
        },
      ],
    },
  ],
};
