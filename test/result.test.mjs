import { test } from "node:test";
import assert from "node:assert/strict";
import "../game/result.js";
import "../game/ways.js";
const { Result, Ways } = globalThis;
const moves = [["hi", 44, 4], ["how are you?", 63, 19], ["let me in", 57, -6], ["i brought\ncoffee", 76, 19]].map(([text, trust, change]) => ({ text, trust, change }));

test("fewer messages earn a better medal", () => assert.deepEqual([3, 4, 5, 6, 7, 8].map(Result.medal), ["gold", "gold", "silver", "silver", "bronze", "bronze"]));
test("the reaction matches the way trust moved", () => {
  assert.equal(Result.reaction(17, false), "He liked that. Trust +17");
  assert.equal(Result.reaction(17, false, "She"), "She liked that. Trust +17");
  assert.equal(Result.reaction(4, true), "Heard that already. Trust +4");
  assert.equal(Result.reaction(0, false), "That did nothing.");
  assert.equal(Result.reaction(-22, true), "He hated that. Trust -22"); // a second threat is still a threat
  for (let c = 1; c <= 25; c++) { assert.match(Result.reaction(c, false), /loved|liked|warmed/); assert.match(Result.reaction(-c, false), /didn't like|hated/); }
});
test("the best line is the one that won the most, and there may be none", () => {
  assert.equal(Result.best(moves).text, "how are you?");
  assert.equal(Result.best([{ text: "move", trust: 34, change: -6 }]), null);
});
test("the copied result reads like something you'd send a friend", () => {
  const link = "https://talk-your-way-out.gold730.workers.dev", lost = [{ text: "move", trust: 0, change: -20 }], dare = (id) => ({ kind: "dare", dare: Ways.DARES.find((d) => d.id === id) });
  assert.equal(Result.share("Bouncer", true, moves), `I got past the Bouncer in 4 messages 🥇\nBest line: "how are you?"\nThink you can beat that? ${link}`);
  assert.equal(Result.share("Guard", false, lost), `I made the Guard furious 💀\nThink you can do better? ${link}`);
  assert.equal(Result.share("Cat", false, moves), `The Cat said no. I got to 76% trust 💀\nBest line: "how are you?"\nThink you can do better? ${link}`);
  assert.match(Result.share("Bouncer", true, moves, { kind: "daily" }), /^I got past tonight's Bouncer in 4 messages 🥇\n/);
  assert.match(Result.share("Bouncer", false, moves, { kind: "daily" }), /^Tonight's Bouncer said no/);
  assert.match(Result.share("Grandma", true, moves, dare("questions")), /in 4 messages only asking questions 🥇\n/);
  assert.match(Result.share("Grandma", true, moves, dare("cold")), /in 4 messages without being nice once 🥇\n/);
  assert.ok(Result.share("Bouncer", true, [{ text: "😀".repeat(9000), trust: 100, change: 25 }]).length < 400);
});
