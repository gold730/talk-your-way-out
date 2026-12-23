import { test } from "node:test";
import assert from "node:assert/strict";
import "../game/result.js";
const { Result } = globalThis;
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
test("the copied result is plain text", () => {
  assert.equal(Result.share("Bouncer", true, moves), "Talk Your Way Out\n🥇 I got past the Bouncer in 4 messages\n🟧🟧🟧🟦\nBest line: \"how are you?\"");
  assert.equal(Result.share("Guard", false, [{ text: "move", trust: 0, change: -20 }]), "Talk Your Way Out\nThe Guard said no. I got to 0% trust\n🟥");
  assert.ok(Result.share("Bouncer", true, [{ text: "😀".repeat(9000), trust: 100, change: 25 }]).length < 400);
});
