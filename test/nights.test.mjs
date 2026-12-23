import { test } from "node:test";
import assert from "node:assert/strict";
import "../game/rules.js";
import "../game/practice-brain.js";
import "../game/brain.js";
import { score, connect, wornTopics, blurt, POINTS } from "../server/bouncer.mjs";
import { createServer } from "../server/server.mjs";
const { Rules, Nights, PracticeBrain, Brain } = globalThis, ALL = Nights.list("bouncer");

const label = (approach) => ({ approach, strength: "good", repeated: false });
const run = (night, ideas) => ideas.reduce((s, a) => Rules.play(s, score(label(a), 0, night)), Rules.fresh());

test("every night has a clue in his first line, and only changes ideas that exist", () => {
  assert.ok(ALL.length >= 4); assert.equal(new Set(ALL.map((n) => n.id)).size, ALL.length);
  for (const n of ALL) {
    assert.match(n.opening, n.id === "dumped" ? /fine/ : n.topic[1], n.id); assert.ok(n.opening.length <= 90 && n.care.length <= 90, n.id);
    for (const a of Object.keys(n.likes)) assert.ok(POINTS[a] > 0, `${n.id} ${a}`);
  }
});
test("every night can be won with four good ideas, and no four win them all", () => {
  const good = Object.keys(POINTS).filter((a) => POINTS[a] > 4), fours = [];
  for (const a of good) for (const b of good) for (const c of good) for (const d of good) if (a < b && b < c && c < d) fours.push([a, b, c, d]);
  const wins = (n, four) => run(n, four).result === "won";
  for (const n of ALL) assert.ok(fours.some((f) => wins(n, f)), n.id);
  assert.ok(!fours.some((f) => ALL.every((n) => wins(n, f))));
});
test("a bad idea is never made better by the night", () => { for (const n of ALL) for (const a of Object.keys(POINTS)) if (POINTS[a] <= 0) assert.equal(score(label(a), 0, n), score(label(a))); });
test("he never has the same night twice running, and a night can be fixed", () => {
  for (const n of ALL) for (let i = 0; i < 30; i++) assert.notEqual(Nights.pick("bouncer", { not: n.id }).id, n.id);
  assert.equal(Nights.pick("bouncer", { random: () => 0 }), ALL[0]); assert.equal(Nights.pick("bouncer", { random: () => 0.999 }), ALL.at(-1));
  for (const level of ["guard", "dragon", "constructor"]) assert.equal(Nights.pick(level), null);
  assert.equal(Nights.get("bouncer", "nope"), null);
});
test("the AI knows about his night and his first line, and is told to stop once he has mentioned it", async () => {
  const sent = [], night = Nights.get("bouncer", "dumped");
  const get = async (url, o) => {
    if (url.endsWith("/api/tags")) return Response.json({ models: [{ name: "m" }] });
    const b = JSON.parse(o.body); if (!b.messages.length) return Response.json({});
    sent.push(b); return Response.json({ message: { content: JSON.stringify(b.format.properties.approach ? label("kind") : { bouncer_says: "Fine. Totally fine." }) } });
  };
  const ask = await connect({ url: "http://x", model: "m", get });
  await ask([], "you ok?", night); const rules = sent.at(-1).messages[0].content; assert.ok(rules.includes(night.fact) && rules.includes(night.opening));
  await ask([], "you ok?"); assert.doesNotMatch(sent.at(-1).messages[0].content, /Tonight:/);
  assert.doesNotMatch(JSON.stringify(sent), /"likes"|1\.3/);
  await ask([], "you ok?", night); assert.match(sent.at(-1).messages.at(-1).content, /trouble slip out/);
  await ask([{ text: "hey", reply: { approach: "smalltalk", line: "Denise left." } }], "you ok?", night); assert.doesNotMatch(sent.at(-1).messages.at(-1).content, /trouble slip out/);
  const past = [{ text: "hey", reply: { approach: "smalltalk", line: "Denise kept the air fryer." } }];
  assert.equal(wornTopics(past, "nice night", night).length, 1); assert.equal(wornTopics(past, "who's denise?", night).length, 0);
});
test("by his second reply the night has come out, once, and never in anger", () => {
  const past = [{ text: "yo", reply: { approach: "smalltalk", line: "Evening." } }], long = "That is one very long sentence which goes on and on about the door and the pavement and the queue tonight.";
  for (const n of ALL) {
    assert.match(n.slip, n.topic[1]); const said = blurt("Nine years.", n, past, label("kind")); assert.equal(said, `Nine years. ${n.slip}`);
    assert.equal(blurt("Hm.", n, [...past, { text: "a", reply: { approach: "kind", line: said } }], label("kind")), "Hm.");
    assert.equal(blurt("Hm.", n, [], label("kind")), "Hm."); assert.equal(blurt("Hm.", n, past, label("rude")), "Hm."); assert.equal(blurt(long, n, past, label("kind")), long);
  }
  assert.equal(blurt("Hm.", null, past, label("kind")), "Hm.");
});
test("server: a night is scored, and one that doesn't exist is refused", async () => {
  const server = createServer({ brain: async () => async () => ({ ...label("gift"), line: "Hm." }), log() {} });
  await new Promise((r) => server.listen(0, "127.0.0.1", r)); const url = `http://127.0.0.1:${server.address().port}`;
  const post = (p, d) => fetch(url + p, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(d) });
  try {
    const trust = async (night) => { const { id } = await (await post("/api/start", { level: "bouncer", night })).json(); return (await (await post("/api/say", { id, text: "soup?" })).json()).state.trust; };
    assert.equal(await trust(), Rules.START + 17); assert.ok(await trust("socks") > Rules.START + 17); assert.ok(await trust("boss") < Rules.START + 17);
    for (const [level, night] of [["bouncer", "nope"], ["guard", "boss"], ["bouncer", 7]]) assert.equal((await post("/api/start", { level, night })).status, 400, `${level} ${night}`);
  } finally { server.close(); }
});
test("practice: the night changes his answer and what it's worth", () => {
  for (const n of ALL) { const r = PracticeBrain.create(n)("how are you?"); assert.equal(r.text, n.care); assert.equal(r.change, Math.round(19 * Nights.worth(n, "kind"))); }
  assert.match(PracticeBrain.create()("how are you?").text, /socks/);
});
test("the browser passes the night on", async () => {
  const real = globalThis.fetch, sent = [];
  try {
    globalThis.fetch = async (p, o) => { sent.push(JSON.parse(o.body)); return Response.json({ ai: true, id: "7" }); };
    await Brain.connect("bouncer", "boss"); assert.deepEqual(sent, [{ level: "bouncer", night: "boss" }]);
    globalThis.fetch = async () => { throw new Error("off"); };
    assert.match((await (await Brain.connect("bouncer", "boss")).say("how are you?")).text, /camera/);
  } finally { globalThis.fetch = real; }
});
