import { test } from "node:test";
import assert from "node:assert/strict";

const kept = new Map();
Object.defineProperty(globalThis, "localStorage", { configurable: true, value: { getItem: (k) => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, v) } });
let visit = 0;
const load = async () => { await import(`../game/save.js?visit=${++visit}`); return globalThis.Save; };
const first = { id: "a", ready: true }, second = { id: "b", ready: true, after: "a" }, third = { id: "c", ready: false, after: "b" };

test("a level opens when the one before it is beaten, and stays open", async () => {
  let s = await load();
  assert.deepEqual([first, second, third].map(s.state), ["open", "locked", "soon"]);
  s.beat("a", 5); s.beat("a", 7); s.beat("b", 8); s.beat("b", 4);
  s = await load();
  assert.deepEqual([first, second, third].map(s.state), ["open", "open", "soon"]);
  assert.deepEqual(["a", "b", "c"].map(s.fewest), [5, 4, undefined]); // only the best game counts
});
test("the volume is remembered, silence included, and doesn't wipe progress", async () => {
  let s = await load(); assert.equal(s.volume, 80);
  s.volume = 0; s = await load();
  assert.equal(s.volume, 0); assert.ok(s.beaten("a"));
});
test("a browser that blocks saving still plays", async () => {
  Object.defineProperty(globalThis, "localStorage", { configurable: true, get() { throw new Error("blocked"); } });
  const s = await load(); s.beat("a", 5); s.volume = 30;
  assert.equal(s.state(second), "open"); assert.equal(s.volume, 30);
});
