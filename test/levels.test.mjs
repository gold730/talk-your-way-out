import { test } from "node:test";
import assert from "node:assert/strict";
globalThis.window = { Street: {}, Hints: {} };
await import("../game/levels.js");

test("every playable level has a short tip: his personality, then how to handle him", () => {
  for (const { id, ready, tip } of window.Levels) if (ready) { assert.equal(tip?.length, 2, id); assert.ok(tip.join(" ").length <= 110, id); }
});
