// Runs the game online, on Cloudflare's free plan. The page itself is served by Cloudflare straight from the
// files listed in .assetsignore, so only /api/ gets here.
// It can't run up a bill: the free plan stops instead of charging, and Meter stops before that.
import { LEVELS, newGame, problem, turn } from "../server/play.mjs";

// Cloudflare counts AI use in "neurons" and gives away 10,000 a day, reset at midnight UTC.
// If you change the model, copy its two prices from https://developers.cloudflare.com/workers-ai/platform/pricing/
const MODEL = "@cf/google/gemma-4-26b-a4b-it", IN = 9091 / 1e6, OUT = 27273 / 1e6;
export const DAY = 9500, EACH = 3000; // the most everyone together, and one internet address, can use in a day
const STARTING = 0.9; // no new games after this much, so the ones being played can finish
const MAX_BODY = 20_000, KEEP = 2 * 3600_000;

const json = (data, status = 200) => Response.json(data, { status, headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } });
async function answer(work) {
  try { return json(await work()); } catch (e) {
    if (e.status && e.code) return json({ error: e.code }, e.status);
    console.error(`AI reply failed: ${e.message}`);
    return json({ error: "ai-failed" }, 502);
  }
}
const call = async (stub, path, data) => {
  const res = await stub.fetch(`https://game${path}`, { method: "POST", body: JSON.stringify(data) }), out = await res.json();
  if (!res.ok) throw problem(res.status, out.error);
  return out;
};
const meter = (env) => env.METER.get(env.METER.idFromName("all"));

// The characters speak Ollama. This passes their questions to Cloudflare's AI and its answers back.
export function cloudflareAI(ai, used) {
  return async (url, { body, signal }) => {
    if (url.endsWith("/api/tags")) return Response.json({ models: [{ name: MODEL }] });
    const { messages, format, options } = JSON.parse(body);
    if (!messages.length) return new Response(); // only wakes Ollama up
    const late = new Promise((_, no) => signal.addEventListener("abort", () => no(signal.reason)));
    const out = await Promise.race([late, ai.run(MODEL, {
      messages, temperature: options.temperature, max_completion_tokens: options.num_predict,
      response_format: { type: "json_schema", json_schema: { name: "answer", schema: format, strict: true } },
      chat_template_kwargs: { enable_thinking: false },
    })]).catch((e) => { throw /\b3036\b|daily free allocation/i.test(`${e.code} ${e.message}`) ? problem(503, "ai-spent") : e; });
    used((out.usage?.prompt_tokens ?? 4000) * IN + (out.usage?.completion_tokens ?? 120) * OUT);
    return Response.json({ message: { content: out.choices?.[0]?.message?.content ?? "" } });
  };
}

// One per game. It remembers the game for two hours after the last message, then deletes it.
export class Game {
  constructor(ctx, env) { this.store = ctx.storage; this.env = env; this.busy = false; }
  async fetch(req) {
    const { pathname } = new URL(req.url), data = await req.json();
    return answer(() => (pathname === "/start" ? this.start(data) : this.say(data)));
  }
  async save(g) { await this.store.put("game", g); await this.store.setAlarm(Date.now() + KEEP); }
  async start(g) { await this.save(g); return g.state; }
  async say({ text, from }) {
    const g = await this.store.get("game");
    if (!g) throw problem(404, "no-game");
    if (this.busy) throw problem(409, "busy");
    this.busy = true;
    let cost = 0;
    try {
      await call(meter(this.env), "/check", { from });
      const ask = await LEVELS.get(g.level).connect({ url: "", model: MODEL, get: cloudflareAI(this.env.AI, (n) => { cost += n; }) });
      const out = await turn(g, ask, text);
      await this.save(g);
      return out;
    } finally {
      this.busy = false;
      if (cost) await call(meter(this.env), "/add", { from, cost });
    }
  }
  async alarm() { await this.store.deleteAll(); }
}

// Only one of these. It adds up the AI used today, in total and by each internet address, and forgets it the next day.
export class Meter {
  constructor(ctx) { this.store = ctx.storage; }
  async fetch(req) {
    const { pathname } = new URL(req.url), { from, starting, cost } = await req.json();
    return answer(async () => {
      const day = new Date().toISOString().slice(0, 10);
      if ((await this.store.get("day")) !== day) { await this.store.deleteAll(); await this.store.put("day", day); }
      const all = (await this.store.get("all")) ?? 0, mine = (await this.store.get(`from:${from}`)) ?? 0, part = starting ? STARTING : 1;
      if (pathname === "/add") await this.store.put({ all: all + cost, [`from:${from}`]: mine + cost });
      else if (all >= DAY * part || mine >= EACH * part) throw problem(503, "ai-spent");
      return {};
    });
  }
}

// One home has a whole block of the newer, longer addresses, so only the first half of those counts
const address = (req) => { const ip = req.headers.get("CF-Connecting-IP") || "unknown"; return ip.includes(":") ? ip.split(":").slice(0, 4).join(":") : ip; };

async function read(req) {
  const text = await req.text();
  if (text.length > MAX_BODY) throw problem(413, "too-long");
  try { return JSON.parse(text || "{}") ?? {}; } catch { throw problem(400, "bad-json"); }
}

export default {
  fetch: (req, env) => answer(async () => {
    const { pathname, origin } = new URL(req.url), from = address(req);
    if (req.method !== "POST") throw problem(404, "not-found");
    // Other websites must not be able to use up the AI
    if (req.headers.get("Origin") !== origin) throw problem(403, "wrong-site");
    if (!/^application\/json/.test(req.headers.get("Content-Type") || "")) throw problem(415, "json-only");
    const data = await read(req);
    if (pathname === "/api/start") {
      const g = newGame(data);
      try { await call(meter(env), "/check", { from, starting: true }); } catch (e) { if (e.code === "ai-spent") return { ai: false }; throw e; }
      const id = env.GAMES.newUniqueId();
      return { ai: true, id: id.toString(), state: await call(env.GAMES.get(id), "/start", g) };
    }
    if (pathname === "/api/say") {
      let id; try { id = env.GAMES.idFromString(data.id); } catch { throw problem(404, "no-game"); }
      return call(env.GAMES.get(id), "/say", { text: data.text, from });
    }
    throw problem(404, "not-found");
  }),
};
