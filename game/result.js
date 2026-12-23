// How a message landed, and what the player takes away at the end: the medal, the best line and the text to copy.
// moves is a list of { text, trust, change }, one for each message sent.
(function (root) {
  const GOLD = 4, SILVER = 6; // the most messages that still earn it
  const medal = (sent) => (sent <= GOLD ? "gold" : sent <= SILVER ? "silver" : "bronze");
  const goal = (sent) => ({ gold: "As good as it gets.", silver: `Win in ${GOLD} for gold.`, bronze: `Win in ${SILVER} for silver.` })[medal(sent)];
  // old: he has heard this idea before. A real insult still gets its own answer.
  function reaction(change, old, he = "He") {
    const how = old && change > -10 ? "Heard that already." : change >= 20 ? `${he} loved that.` : change >= 8 ? `${he} liked that.` : change > 0 ? `${he} warmed up a little.` : change === 0 ? "That did nothing." : change > -10 ? `${he} didn't like that.` : `${he} hated that.`;
    return how + (change ? ` Trust ${change > 0 ? "+" : ""}${change}` : "");
  }
  // The line that won the most trust, or null when nothing worked
  const best = (moves) => moves.reduce((top, m) => (m.change > (top ? top.change : 0) ? m : top), null);
  const colour = (trust) => (trust < 20 ? "red" : trust < 70 ? "amber" : "cyan"); // the same steps as the trust meter
  const MARK = { gold: "\u{1F947}", silver: "\u{1F948}", bronze: "\u{1F949}", red: "\u{1F7E5}", amber: "\u{1F7E7}", cyan: "\u{1F7E6}" };
  const LONG = 120;
  function share(name, won, moves) {
    const n = moves.length, end = moves[n - 1].trust, top = best(moves), said = top && [...top.text.replace(/\s+/g, " ")];
    return ["Talk Your Way Out", won ? `${MARK[medal(n)]} I got past the ${name} in ${n} messages` : `The ${name} said no. I got to ${end}% trust`,
      moves.map((m) => MARK[colour(m.trust)]).join(""), ...(top ? [`Best line: "${said.length > LONG ? said.slice(0, LONG).join("").trim() + "..." : said.join("")}"`] : [])].join("\n");
  }
  root.Result = { medal, goal, reaction, best, colour, share };
})(typeof window === "undefined" ? globalThis : window);
