# Art map

Status: all six characters are drawn, with sound.

## Rules for every level

- 320x180 grid, scaled up by whole numbers only.
- Every pixel is placed in code. No image generator, blur or smoothing.
- 12 frames a second. Poses are held for at least 2 frames and never glide.
- Large faces, flat clusters of shade, shadows that lean purple, highlights that lean warm.
- One neon or fire colour lights one side, and a cool colour edges the other.
- Dithering is for glow, stubble and scales, not smooth skin.

## Trust

| Trust | Mood | What you see |
|---|---|---|
| 0-19% | Angry | Wind-up, slam, shake, then a held glare |
| 20-69% | Idle | Breathing, blinking, glancing away |
| 70-99% | Won over | Smirk and a raised brow |
| 100% | You're in | He lets you through, and the way in opens |

## Levels

| | 1. Bouncer | 2. Guard | 3. Dragon |
|---|---|---|---|
| Place | Outside Club NOPE, at night | Castle gate, at dusk | Treasure cave |
| Weather | Heavy rain | Drifting snow, torch smoke | Embers, heat haze |
| Main light | Pink sign | Orange torch | Glowing gold |
| Edge light | Cyan street | Blue moonlight | Teal cave glow |
| Face | Undercut, scar, goatee | Scarred veteran, open helmet | One huge eye, then the full head |
| Idle | Breathes, blinks, glances | Taps his spear, breath fogs | Pupil narrows, nostrils smoke |
| Angry | Gritted teeth, steam | Visor slams, spear bars the way | Pupil becomes a slit, fire in the throat |
| Win | Rope drops, doors open on the party | Gate lifts | Tail slides off the way out |

| | 4. Cat | 5. Grandma | 6. Officer |
|---|---|---|---|
| Place | Your hallway, in the morning | Her kitchen, at night | City street, at sunset |
| Moving air | Dust in the sun | Steam off the food | Falling leaves |
| Face | Orange tabby | Huge glasses | Cap, black glasses and a mustache |
| Angry | Hisses and swipes | Glasses glare, spoon up | Blows his whistle, ticket grows |
| Win | Pushes your keys off the table | Chair moves, door opens | Tears up the ticket, clamp drops |

## Files

- `art/pixel.js`: the drawing kit
- `art/bouncer.js`: the Bouncer, his street, the rain and his acting
- `art/guard.js`: the Guard, the castle, the snow and his acting
- `art/dragon.js`: the Dragon, his cave, the embers and his acting
- `art/dragon-eye.js`: his eye, for the menu and the start of his level
- `art/cat.js`, `art/grandma.js`, `art/officer.js`: levels 4 to 6, each with its place
- `art/wide.js`: draws those three places past the edges of the scene
- `art/sound.js`: all music, weather, voices and effects, made in code
- `art/preview.html`: open in a browser to try the moods
- `tools/render-art.js`: saves any frame as a PNG
