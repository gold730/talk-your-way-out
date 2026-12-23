// Runs the game on this computer: serves the page and passes messages to the AI.
import http from "node:http";
import { readFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { LEVELS, newGame, problem, turn } from "./play.mjs";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8" };
// Only these can be fetched, so the server code never can
const PUBLIC = /^\/(index\.html|(art|game)\/[a-z0-9-]+\.(js|css|html))$/;
const LOCAL = /^(localhost|127\.0\.0\.1)(:\d+)?$/;
const MAX_BODY = 1_000_000; // a safety stop far beyond any real message

export function createServer({ brain = (level) => LEVELS.get(level).connect(), log = console.error } = {}) {
  const games = new Map();

  async function start(data) {
    const game = newGame(data), ask = await brain(game.level);
    if (!ask) return { ai: false };
    for (const [id, g] of games) if (Date.now() - g.at > 2 * 3600_000 || games.size >= 500) games.delete(id);
    const id = randomUUID();
    games.set(id, { game, ask, at: Date.now(), busy: false });
    return { ai: true, id, state: game.state };
  }

  async function say({ id, text }) {
    const g = games.get(id);
    if (!g) throw problem(404, "no-game");
    if (g.busy) throw problem(409, "busy");
    g.busy = true;
    try {
      const out = await turn(g.game, g.ask, text);
      g.at = Date.now();
      return out;
    } finally { g.busy = false; }
  }

  async function body(req) {
    const parts = []; let size = 0;
    for await (const p of req) { size += p.length; if (size > MAX_BODY) throw problem(413, "too-long"); parts.push(p); }
    try { return JSON.parse(Buffer.concat(parts).toString("utf8") || "{}") ?? {}; } catch { throw problem(400, "bad-json"); }
  }
  function send(res, status, data, type = "application/json") {
    res.writeHead(status, { "Content-Type": type, "Cache-Control": "no-cache", "X-Content-Type-Options": "nosniff" });
    res.end(type === "application/json" ? JSON.stringify(data) : data);
  }

  return http.createServer(async (req, res) => {
    try {
      // Other websites open in the same browser must not be able to use the AI
      if (!LOCAL.test(req.headers.host || "")) throw problem(403, "local-only");
      const { pathname } = new URL(req.url, "http://localhost");
      if (req.method === "POST") {
        const from = req.headers.origin;
        if (from && from !== `http://${req.headers.host}`) throw problem(403, "wrong-site");
        if (!/^application\/json/.test(req.headers["content-type"] || "")) throw problem(415, "json-only");
        const data = await body(req);
        if (pathname === "/api/start") return send(res, 200, await start(data));
        if (pathname === "/api/say") return send(res, 200, await say(data));
        throw problem(404, "not-found");
      }
      const file = pathname === "/" ? "/index.html" : pathname;
      if (req.method !== "GET" || !PUBLIC.test(file)) throw problem(404, "not-found");
      send(res, 200, await readFile(path.join(ROOT, file)), TYPES[path.extname(file)]);
    } catch (e) {
      if (e.code === "ENOENT") return send(res, 404, { error: "not-found" });
      if (e.status && e.code) return send(res, e.status, { error: e.code });
      log(`AI reply failed: ${e.message}`);
      send(res, 502, { error: "ai-failed" });
    }
  });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT) || 4174;
  createServer().listen(port, "127.0.0.1", async () => console.log(`Talk Your Way Out: http://localhost:${port} (${(await LEVELS.get("bouncer").connect()) ? "real AI replies" : "practice replies, Ollama isn't ready"})`));
}
