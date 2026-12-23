// One turn of the game, the same on this computer and online.
import "../game/rules.js";
import "../game/nights.js";
import * as bouncer from "./bouncer.mjs";
import * as guard from "./guard.mjs";
import * as dragon from "./dragon.mjs";
import * as cat from "./cat.mjs";
import * as grandma from "./grandma.mjs";
import * as officer from "./officer.mjs";

const { Rules, Nights } = globalThis;
export const LEVELS = new Map([["bouncer", bouncer], ["guard", guard], ["dragon", dragon], ["cat", cat], ["grandma", grandma], ["officer", officer]]); // who is played, each with their own brain and scoring
export const problem = (status, code) => Object.assign(new Error(code), { status, code });

// night: an id from nights.js, or nothing for an ordinary night. A game is plain data, so it can be stored.
export function newGame({ level = "bouncer", night = null }) {
  if (!LEVELS.has(level)) throw problem(400, "no-level");
  if (night !== null && !Nights.get(level, night)) throw problem(400, "no-night");
  return { level, night, state: Rules.fresh(), history: [] };
}

// Changes g once the reply is in. A failed reply changes nothing, so it costs no message.
export async function turn(g, ask, text) {
  if (g.state.result) throw problem(404, "no-game");
  if (typeof text !== "string" || !text.trim()) throw problem(400, "empty");
  const who = LEVELS.get(g.level), night = Nights.get(g.level, g.night), r = await ask(g.history, text.trim(), night);
  const times = g.history.filter((h) => h.reply.approach === r.approach).length, change = who.score(r, times, night);
  g.state = Rules.play(g.state, change);
  g.history.push({ text: text.trim(), reply: r });
  return { text: r.line, mood: who.moodFor(r, change), approach: r.approach, old: !!r.repeated || times > 1, state: g.state };
}
