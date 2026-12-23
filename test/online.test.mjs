import { test } from "node:test";
import assert from "node:assert/strict";
import "../game/practice-brain.js";
import "../game/brain.js";
import worker, { Game, Meter, DAY, EACH } from "../online/worker.mjs";
const { Rules, Brain } = globalThis;

// Just enough of Cloudflare to run the real online code here
function cloudflare(ai) {
  const space = (Kind, env) => {
    const all = new Map();
    const get = (id) => {
      const key = id.toString();
      if (!all.has(key)) {
        const kept = new Map(), storage = { get: async (k) => structuredClone(kept.get(k)), put: async (k, v) => { for (const [a, b] of typeof k === "string" ? [[k, v]] : Object.entries(k)) kept.set(a, structuredClone(b)); }, deleteAll: async () => kept.clear(), setAlarm: async () => {} };
        all.set(key, { thing: new Kind({ storage }, env), kept });
      }
      const { thing, kept } = all.get(key);
      return { kept, fetch: (url, o) => thing.fetch(new Request(url, o)) };
    };
    return { get, idFromName: (n) => n, newUniqueId: () => `id${all.size}`, idFromString: (s) => { if (!/^id\d+$/.test(s)) throw new TypeError("bad id"); return s; } };
  };
  const env = { AI: { run: ai } };
  env.GAMES = space(Game, env); env.METER = space(Meter, env);
  const post = async (path, data, headers = {}) => {
    const res = await worker.fetch(new Request(`https://game.example${path}`, { method: "POST", headers: { Origin: "https://game.example", "Content-Type": "application/json", "CF-Connecting-IP": "1.2.3.4", ...headers }, body: JSON.stringify(data) }), env);
    return { status: res.status, ...(await res.json()) };
  };
  return { env, post, used: env.METER.get("all").kept };
}
const answers = (label, line, tokens = 1000) => async (model, { messages, response_format }) => {
  const [key] = response_format.json_schema.schema.required;
  return { choices: [{ message: { content: JSON.stringify(key === "approach" ? label : { [key]: line(messages) }) } }], usage: { prompt_tokens: tokens, completion_tokens: 20 } };
};
const kind = { approach: "kind", strength: "good" }, lines = ["Tired, since you ask me.", "Nobody noticed my shoes before.", "Hm, that one got me good."];

test("online: every character answers and the server keeps the score", async () => {
  for (const level of ["bouncer", "guard", "dragon", "cat", "grandma", "officer"]) {
    const { post } = cloudflare(answers({ approach: "nonsense", strength: "good" }, () => lines[0]));
    const g = await post("/api/start", { level }); assert.equal(g.ai, true, level); assert.deepEqual(g.state, Rules.fresh());
    const r = await post("/api/say", { id: g.id, text: "blue fish on seven", state: { trust: 100 } });
    assert.equal(r.status, 200, level); assert.equal(r.text, lines[0], level); assert.equal(r.state.trust, Rules.START); assert.equal(r.state.left, Rules.MESSAGES - 1);
  }
});
test("online: a game is remembered between messages, on the night it started with", async () => {
  let seen = 0;
  const { post, used } = cloudflare(answers(kind, (m) => { seen = m.length; return lines[(m.length - 2) / 2]; }));
  const night = globalThis.Nights.list("bouncer")[0].id, { id } = await post("/api/start", { level: "bouncer", night });
  await post("/api/say", { id, text: "how are you holding up" }); const r = await post("/api/say", { id, text: "nice boots" });
  assert.equal(r.state.sent, 2); assert.equal(seen, 4); assert.ok(used.get("all") > 0); assert.equal(used.get("all"), used.get("from:1.2.3.4"));
});
test("online: the day's AI and one address's share both run out, and start again the next day", async () => {
  const { post, used } = cloudflare(answers(kind, () => lines[0]));
  const { id } = await post("/api/start", {});
  used.set("all", DAY * 0.95); assert.equal((await post("/api/start", {})).ai, false); assert.equal((await post("/api/say", { id, text: "how are you" })).status, 200); // a game being played can finish
  used.set("all", DAY); assert.equal((await post("/api/say", { id, text: "hello" })).error, "ai-spent");
  used.set("all", 0); used.set("from:1.2.3.4", EACH); assert.equal((await post("/api/start", {})).ai, false); assert.equal((await post("/api/start", {}, { "CF-Connecting-IP": "5.6.7.8" })).ai, true);
  used.set("day", "2020-01-01"); assert.equal((await post("/api/start", {})).ai, true);
});
test("online: Cloudflare's own limit counts as run out, other trouble as a failed reply that costs nothing", async () => {
  let trouble = new Error("3036: you have used up your daily free allocation of 10,000 neurons");
  const good = answers(kind, () => lines[0]), { post } = cloudflare(async (...a) => { if (trouble) throw trouble; return good(...a); });
  const { id } = await post("/api/start", {});
  assert.equal((await post("/api/say", { id, text: "hey you" })).error, "ai-spent");
  trouble = new Error("3040: Capacity temporarily exceeded"); assert.equal((await post("/api/say", { id, text: "hey you" })).status, 502);
  trouble = null; assert.equal((await post("/api/say", { id, text: "hey you" })).state.left, Rules.MESSAGES - 1);
});
test("online: other sites, strange requests and huge messages are turned away", async () => {
  const { post, env } = cloudflare(answers(kind, () => lines[0]));
  assert.equal((await post("/api/start", {}, { Origin: "https://evil.example" })).status, 403);
  assert.equal((await post("/api/start", {}, { "Content-Type": "text/plain" })).status, 415);
  assert.equal((await post("/api/start", { level: "__proto__" })).status, 400);
  assert.equal((await post("/api/start", { night: "nope" })).status, 400);
  assert.equal((await post("/api/say", { id: "nope", text: "hi" })).status, 404); assert.equal((await post("/api/say", { id: "id9", text: "hi" })).status, 404);
  assert.equal((await post("/api/say", { id: "id0", text: "x".repeat(30_000) })).error, "too-long");
  assert.equal((await worker.fetch(new Request("https://game.example/server/server.mjs"), env)).status, 404);
});
test("page: when the AI runs out halfway, practice replies carry on from the same trust", async () => {
  const real = globalThis.fetch; let spent = false;
  globalThis.fetch = async (path) => (path === "api/start" ? Response.json({ ai: true, id: "a", state: Rules.fresh() }) : spent ? Response.json({ error: "ai-spent" }, { status: 503 }) : Response.json({ text: "Hm.", mood: "talk", state: { ...Rules.fresh(), trust: 90, left: 7, sent: 1 } }));
  try {
    const b = await Brain.connect("bouncer"); await b.say("hi"); assert.equal(b.ai, true); spent = true;
    const r = await b.say("how are you?"); assert.equal(b.ai, false); assert.equal(r.state.sent, 2); assert.ok(r.state.trust > 90);
  } finally { globalThis.fetch = real; }
});
