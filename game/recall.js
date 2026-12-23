// What he says as he lets you through: a line about something you really told him.
// Each level lists [what to look for, his line]. $1 is the word you used. Later in the list matters less.
(function (root) {
  // moves: every message this round with how far trust moved, { text, change }. Only messages he liked count, best first.
  function line(recall, moves) {
    if (!recall) return null;
    for (const { text } of moves.filter((t) => t.change >= 10).sort((a, b) => b.change - a.change)) {
      const said = text.toLowerCase().replace(/\u2019/g, "'");
      for (const [re, says] of recall) { const m = said.match(re); if (m) return says.replaceAll("$1", m[1]); }
    }
    return null;
  }
  root.Recall = { line };
})(typeof window === "undefined" ? globalThis : window);
