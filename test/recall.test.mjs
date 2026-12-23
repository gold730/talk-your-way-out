import { test } from "node:test";
import assert from "node:assert/strict";
globalThis.window = { Street: {}, Hints: {} };
await import("../game/recall.js");
await import("../game/levels.js");
const { Recall } = globalThis.Recall ? globalThis : window, play = (id) => window.Levels.find((l) => l.id === id).play;
const says = (id, ...told) => Recall.line(play(id).recall, told.map(([text, change]) => ({ text, change })));

test("he brings up the thing he liked most, in your own word", () => {
  assert.match(says("bouncer", ["Want a coffee?", 17], ["I just love dancing", 14]), /coffee/);
  assert.match(says("bouncer", ["Want a coffee?", 11], ["I just love dancing", 14]), /dancing/);
  assert.match(says("guard", ["I\u2019m here to see my sister", 15]), /sister/);
  assert.match(says("dragon", ["What's the story with that teacup?", 18]), /teacup/);
});
test("things he didn't like, or can't place, are never brought up", () => {
  assert.equal(says("bouncer", ["take my coffee money", -7]), null);
  assert.equal(says("bouncer", ["sausage window", 14]), null);
  assert.equal(Recall.line(undefined, [{ text: "coffee", change: 20 }]), null);
});
test("his lines fit the speech box and leave no gaps", () => {
  for (const { id, play: { recall = [], nudges = [] } } of window.Levels) {
    for (const [, line] of recall) assert.ok(line.length <= 90, `${id}: ${line}`);
    for (const n of nudges) assert.ok(n.length <= 75, `${id}: ${n}`);
  }
});
