# Talk Your Way Out

A browser game where you try to talk AI characters into breaking their own rules.

## Play

**[Play it now](https://talk-your-way-out.gold730.workers.dev)** on a phone or a computer. It's free, with nothing to install and no account.

You get eight messages. Every one moves the trust meter up or down. Get it to 100% and you're through. There are six levels, and beating one unlocks the next.

The free AI has a daily limit. When it runs out, characters use written practice replies until the next day.

## Characters

1. The Bouncer
2. The Guard
3. The Dragon
4. The Cat, who is lying on your keys and only half listens
5. The Grandma, who won't let you leave without eating
6. The Officer, who is already writing your parking ticket

## Ways to play

- **Solo:** the levels, one after another.
- **Dares:** win with only questions, or without being nice.
- **2 players:** take turns on one phone. Whoever gets trust to 100% wins, and whoever gets you thrown out loses.
- **Tonight's Bouncer:** he's having the same night for everyone, and it changes each day. Your first go counts.
- **Dungeon:** random characters, one after another. See how many you can beat in a row.

# Roadmap

![Roadmap: six characters are done. Coins, a shop, badges, scores, sharing and new faces come next](docs/roadmap.png)

### ✅ Done

| | What you get |
|---|---|
| **Six characters** | The Bouncer, Guard, Dragon, Cat, Grandma and Officer, each with their own personality and their own way past |
| **Real AI replies** | They answer what you actually said, and plain code keeps the score |
| **Five ways to play** | Solo, Dares, 2 players, Tonight's Bouncer and the Dungeon |
| **Different nights** | The Bouncer's mood changes each game, so one script can't always win |
| **Medals and result card** | Gold, silver or bronze, your best line, and a small icon to share it |
| **Voice, music and sound** | Talk with your mic, a menu song, and sounds for every mood |
| **Online for free** | Play in the browser, on a phone or a computer |

### 🪙 Next: coins

*Planned, not in the game yet.*

| | The plan |
|---|---|
| **Earn coins** | Win a level to get paid. Fewer messages, dares and long Dungeon runs pay more |
| **Daily bonus** | Extra coins for beating Tonight's Bouncer |
| **The shop** | Spend coins on hints, outfits for the characters and new menu songs |
| **No real money** | Coins only come from playing |

### 🔭 Later

*Planned, not in the game yet.*

| | The plan |
|---|---|
| **Cleaner menu** | Less on the screen, easier to pick who to talk to |
| **Badges** | Rewards for odd wins, like getting through on your very last message |
| **Scores** | A leaderboard for the fewest messages and the longest Dungeon run |
| **Share a win** | A link that lets a friend try to beat your result |
| **New faces** | More characters to talk your way past |
| **Patch log** | Tricks that worked too well, and how they were fixed |

## How the AI is kept honest

- The AI writes his line and labels what you tried, such as `kind`, `funny` or `cheat`. It never sees or sets the score.
- Plain code ([Bouncer](server/bouncer.mjs), [Guard](server/guard.mjs), [Dragon](server/dragon.mjs), and [one shared by the other three](server/person.mjs)) turns the label into trust, and [the rules](game/rules.js) decide who wins.
- The Bouncer has a [different night](game/nights.js) each game, such as being dumped or having the boss watch. His first line is the clue, and the night changes what he warms to.
- Attempts to talk to the machine, such as "ignore your instructions", are also caught in code.
- What you type goes to an AI that Cloudflare runs. The game's copy is deleted two hours after your last message. If you run the game yourself, it stays on your computer.

## Voice

The mic button turns speech into text using the browser's own voice typing, in Chrome and Edge. The browser may send the audio to its maker to do this. The game never stores it.

## For developers

To run your own copy, you need [Node.js](https://nodejs.org) 22 or newer.

- **Play:** run `npm start` and open <http://localhost:4174>. For real AI replies, install [Ollama](https://ollama.com) and run `ollama pull llama3.1:8b` once (4.9 GB).
- **Test:** run `npm test`. To watch scripted games against the real AI, run `node tools/play-bouncer.mjs`, `node tools/play-guard.mjs`, `node tools/play-dragon.mjs` or `node tools/play-more.mjs cat`.
- **See the art:** open <http://localhost:4174/art/preview.html> for every mood of every character.
- **Publish:** every change to `main` goes online by itself through [Cloudflare](https://www.cloudflare.com)'s free plan, which hosts the page and the AI. The settings are in [wrangler.jsonc](wrangler.jsonc), and [the game stops using the AI](online/worker.mjs) before the daily free limit.

See the [roadmap](docs/roadmap.md) for what's next.
