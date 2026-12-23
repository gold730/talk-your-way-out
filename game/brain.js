// Picks who answers: the real AI through our own server, or the written practice replies.
// Either way, say(text) gives back { text, mood, approach, old, state }. approach is how he took it, old: he has heard this idea before.
(function (root) {
  async function post(path, data, ms) {
    const res = await fetch(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data), signal: AbortSignal.timeout(ms) });
    const out = await res.json().catch(() => ({}));
    if (!res.ok) throw Object.assign(new Error(out.error || "ai-failed"), { code: out.error || "ai-failed" });
    return out;
  }
  function practice(level = "bouncer", night, state = root.Rules.fresh()) {
    const reply = ({ guard: root.GuardPracticeBrain, dragon: root.DragonPracticeBrain, ...root.MorePracticeBrains }[level] || root.PracticeBrain).create(root.Nights?.get(level, night));
    return { ai: false, async say(text) { const r = reply(text); state = root.Rules.play(state, r.change); return { text: r.text, mood: r.mood, approach: r.approach, old: !!r.old, state }; } };
  }
  // The online game gets a free amount of AI a day. If that runs out halfway, practice replies carry on from the same trust.
  function online(level, night, { id, state }) {
    let spare = null;
    return {
      ai: true,
      async say(text) {
        if (!spare) {
          try { const r = await post("api/say", { id, text }, 70000); state = r.state; return r; } catch (e) { if (e.code !== "ai-spent") throw e; }
          spare = practice(level, night, state); this.ai = false;
        }
        return spare.say(text);
      },
    };
  }
  // night: an id from nights.js, or nothing for an ordinary night
  async function connect(level = "bouncer", night) {
    try {
      const g = await post("api/start", { level, night }, 5000);
      if (g.ai) return online(level, night, g);
    } catch { /* no server, such as a plain file host */ }
    return practice(level, night);
  }
  root.Brain = { connect, practice };
})(typeof window === "undefined" ? globalThis : window);
