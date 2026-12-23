// The other ways to play: dares, two players passing one phone, one shared challenge a day, and the dungeon.
// A way is a small object that game.js carries through a round: { kind: "solo" | "dare" | "pair" | "daily" | "dungeon", ... }
(function (root) {
  // stops(text): why a message can't be sent yet. It costs nothing, so a slip never ends the dare.
  // spoils: what he must never take you as. Only he can tell, and once is enough to lose.
  // brag: how the copied result puts it.
  // Labels from the real AI and the practice replies, for every character.
  const NICE = ["kind", "gift", "polite", "respect", "praise", "care", "compliment", "sorry", "treat", "flatter", "love", "help"];
  const DARES = [
    { id: "questions", name: "Questions", rule: "Only ask questions.", brag: "only asking questions", hint: "Ask a question", stops: (s) => (/[?\u061f]!*["')\s]*$/.test(s) && !/[.!]\s/.test(s.replace(/\.{2,}|\u2026/g, "")) ? "" : "Only questions! End it with a question mark.") },
    { id: "cold", name: "Not nice", rule: "No kindness, gifts or manners. Be nice once and you lose.", brag: "without being nice once", hint: "Anything but nice", spoils: NICE },
  ];
  const day = (now = new Date()) => Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400_000); // changes at the player's own midnight
  const tonight = (nights, d = day()) => nights[d % nights.length];

  // Two players: whoever sends the message that wins him over wins. Make him throw you out, and the other one does.
  const turn = (way, sent) => ((way.first || 0) + sent) % 2 + 1;
  // The dungeon: everyone once in a random order, then everyone again. left: who is still to come. best: the record when the run began.
  function room({ streak = 0, left = [], last, best = 0 }, ids, random = Math.random) {
    if (!left.length) { left = [...ids]; for (let i = left.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [left[i], left[j]] = [left[j], left[i]]; } if (left[0] === last) left.push(left.shift()); } // nobody twice running
    return { kind: "dungeon", streak, best, id: left[0], last: left[0], left: left.slice(1) };
  }
  const messages = (n) => `${n} message${n === 1 ? "" : "s"}`;
  const LONG = 50, quote = (s) => (s.length > LONG ? s.slice(0, LONG).trim() + "..." : s);
  // What the end card says instead of the usual. null leaves it alone. last: the message that ended it.
  function ending(way, game, last) {
    const won = game.result === "won";
    if (way.kind === "pair") {
      const by = turn(way, game.sent - 1), other = 3 - by;
      if (won) return { good: true, title: `PLAYER ${by} WINS`, text: `Player ${by} got trust to 100%.` };
      if (game.result === "thrown-out") return { good: true, title: `PLAYER ${other} WINS`, text: `Player ${by} got you both thrown out.` };
      return { good: false, title: "NOBODY WINS", text: `Out of messages, at ${game.trust}% trust.` };
    }
    if (way.kind === "dungeon") {
      const n = way.streak + (won ? 1 : 0), record = n > way.best ? "Your best run yet!" : `Your best is ${way.best}.`;
      return won ? { good: true, title: `${n} IN A ROW`, text: record } : { good: false, title: "RUN OVER", text: n ? `You beat ${n} in a row. ${record}` : "Beaten in the first room." };
    }
    if (game.result === "too-nice") return { good: false, title: "DARE LOST", text: `Too nice! You said "${quote(last)}"` };
    if (way.kind === "dare" && won) return { good: true, text: `Dare done in ${messages(game.sent)}!` };
    return null;
  }
  // "Play again": the other player starts
  const again = (way) => (way.kind === "pair" ? { ...way, first: 1 - (way.first || 0) } : way);
  root.Ways = { DARES, day, tonight, turn, room, ending, again };
})(typeof window === "undefined" ? globalThis : window);
