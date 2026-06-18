# TaleSmith — Code Drop #3 (Page One: The Letter Opens)

The screen you reach after pressing "Begin a new tale". The seal cracks,
the letter opens, and the first line writes itself in ink — then three
parchment choice strips fade in.

## No new packages

This drop uses only what you already installed (expo-router,
react-native-svg, the fonts, async-storage). Just merge the files and run.

## Where files go

```
apps/mobile/
├── app/
│   ├── _layout.tsx                          (unchanged)
│   ├── index.tsx                            <- OVERWRITE (Begin now navigates)
│   └── page-one.tsx                         <- NEW
└── src/
    ├── components/
    │   └── book/
    │       ├── WaxSeal.tsx                   <- OVERWRITE (adds cracked mode)
    │       └── LetterStrip.tsx              <- NEW
    └── hooks/
        └── useInkReveal.ts                  <- NEW
```

Everything else is untouched from earlier drops.

## What you should see

1. Press "Begin a new tale" on the home screen -> fade transition to Page One.
2. A gold glowing line stretches across the top.
3. A parchment letter-card fades in with the cracked wax seal at its top
   (your initial still on it). The seal gives a small shudder as the crack
   appears.
4. Caption: "the wax seal cracks".
5. The sentence "You were not supposed to find this letter." writes
   itself out one character at a time with a blinking gold cursor.
6. When the sentence finishes, three aged-parchment choice strips fade in
   one after another:
   - Break the seal and read it all
   - Read only the first line
   - Set the letter down
7. Footer: "Page 1".

Tapping a choice currently logs to the console. Next drop wires the choices
into the play session and routes onward.

## Easy things to change

- The opening line: OPENING_LINE constant at the top of page-one.tsx
- The choices: the CHOICES array right below it
- Ink speed: the speed value in the useInkReveal call (lower = faster)
- Seal crack timing: the setTimeout values in the effect (crackTimer, inkTimer)

## Next milestone (just tell me to do it)

1. Wire choices into a play session (record + persist)
2. Genre selection screen (the four portals)
3. Scene two and the branching flow
4. The AI novel generation at the end
