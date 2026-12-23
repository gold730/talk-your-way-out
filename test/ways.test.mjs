import { test } from "node:test";
import assert from "node:assert/strict";
import "../game/rules.js";
import "../game/practice-brain.js";
import "../game/guard-practice.js";
import "../game/dragon-practice.js";
import "../game/nights.js";
import "../game/ways.js";
import "../game/brain.js";
import { POINTS as bouncer } from "../server/bouncer.mjs";
import { POINTS as guard } from "../server/guard.mjs";
import { POINTS as dragon } from "../server/dragon.mjs";
const { Ways, Brain, Rules, Nights } = globalThis, dare = (id) => Ways.DARES.find((d) => d.id === id);

test("only questions: a message has to be a question all the way through", () => {
  const { stops } = dare("questions");
  for (const s of ["how are you?", "want a coffee, big man?", "Hmm... really?", "you cold? hungry?", "seriously?!", 'what is "NOPE"?', "\u0643\u064a\u0641 \u062d\u0627\u0644\u0643\u061f"]) assert.equal(stops(s), "", s);
  for (const s of ["let me in", "I'm sad. Can I come in?", "how are you", "nice! got food?"]) assert.ok(stops(s), s);
});
test("not nice: every character can still be won without a nice message on an ordinary night", () => {
  for (const [who, points] of Object.entries({ bouncer, guard, dragon })) {
    const cold = Object.entries(points).filter(([k]) => !dare("cold").spoils.includes(k)).map(([, p]) => p).sort((a, b) => b - a).slice(0, Rules.MESSAGES);
    assert.ok(Rules.START + cold.filter((p) => p > 0).reduce((a, b) => a + b, 0) >= 100, who);
  }
});
test("practice replies say how a message was taken", async () => {
  for (const [who, line, want] of [["bouncer", "how are you?", "care"], ["guard", "please", "polite"], ["dragon", "i brought you a cake", "gift"]]) assert.equal((await Brain.practice(who).say(line)).approach, want, who);
});
test("two players take turns, and the other one starts the next game", () => {
  const way = { kind: "pair" };
  assert.deepEqual([0, 1, 2].map((n) => Ways.turn(way, n)), [1, 2, 1]);
  assert.equal(Ways.turn(Ways.again(way), 0), 2); assert.equal(Ways.turn(Ways.again(Ways.again(way)), 0), 1);
});
test("two players: the last message wins it, or hands it to the other player", () => {
  const end = (result, sent) => Ways.ending({ kind: "pair" }, { result, sent, trust: 60 });
  assert.equal(end("won", 5).title, "PLAYER 1 WINS"); assert.equal(end("won", 4).title, "PLAYER 2 WINS");
  assert.equal(end("thrown-out", 3).title, "PLAYER 2 WINS"); assert.equal(end("out-of-messages", 8).good, false);
});
test("a normal game keeps its usual ending", () => assert.equal(Ways.ending({ kind: "solo" }, { result: "won", sent: 4 }), null));
test("everyone gets the same night on one date, and it changes the next day", () => {
  const nights = Nights.list("bouncer"), at = (...d) => Ways.tonight(nights, Ways.day(new Date(...d)));
  assert.equal(at(2026, 11, 23, 0, 1), at(2026, 11, 23, 23, 59)); assert.notEqual(at(2026, 11, 23), at(2026, 11, 24));
});
test("dungeon: everyone comes once before anyone comes back, and nobody twice running", () => {
  const ids = ["a", "b", "c", "d"], seen = []; let way = {};
  for (let i = 0; i < 400; i++) { const { id, ...next } = Ways.room(way, ids); seen.push(id); way = next; }
  for (let i = 0; i < 400; i += 4) assert.deepEqual(seen.slice(i, i + 4).sort(), ids);
  assert.ok(seen.every((id, i) => id !== seen[i - 1])); assert.deepEqual(new Set(seen.filter((_, i) => i % 4 === 0)).size, 4);
});
test("dungeon: a win counts up, a loss ends the run, and a record is noticed", () => {
  const end = (streak, best, result) => Ways.ending({ kind: "dungeon", streak, best }, { result, sent: 5, trust: 50 });
  assert.deepEqual(end(2, 2, "won"), { good: true, title: "3 IN A ROW", text: "Your best run yet!" });
  assert.match(end(1, 4, "won").text, /best is 4/); assert.match(end(3, 2, "thrown-out").text, /beat 3 in a row.*best run yet/); assert.match(end(0, 0, "out-of-messages").text, /first room/);
});
test("not nice: one nice message ends it, and says which one", () => {
  const end = (last) => Ways.ending({ kind: "dare", dare: dare("cold") }, { result: "too-nice", sent: 2, trust: 100 }, last);
  assert.equal(end("how are you").title, "DARE LOST"); assert.equal(end("how are you").good, false);
  assert.match(end("how are you").text, /"how are you"/); assert.ok(end("so kind ".repeat(500)).text.length < 90);
});
