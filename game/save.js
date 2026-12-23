// What the browser remembers between visits: the volume, who has been beaten, and in how few messages.
(function (root) {
  const KEY = "talk-your-way-out";
  // Some browsers block saving. The game still works then, it just forgets.
  function read() { try { return JSON.parse(root.localStorage.getItem(KEY)) || {}; } catch { return {}; } }
  let now = read();
  function write(change) { now = { ...now, ...change }; try { root.localStorage.setItem(KEY, JSON.stringify(now)); } catch { /* forgotten on reload */ } }
  const beaten = (id) => (now.beaten || []).includes(id);
  root.Save = {
    beaten,
    beat(id, sent) { write({ beaten: beaten(id) ? now.beaten : [...(now.beaten || []), id], fewest: { ...now.fewest, [id]: Math.min(sent, now.fewest?.[id] ?? sent) } }); },
    fewest: (id) => now.fewest?.[id], // missing if he was beaten before medals existed
    dared: (id, dare) => (now.dares || []).includes(`${id} ${dare}`),
    dare(id, dare) { if (!this.dared(id, dare)) write({ dares: [...(now.dares || []), `${id} ${dare}`] }); },
    // Tonight's Bouncer: only the first go of the day is kept
    tonight: (day) => (now.tonight?.day === day ? now.tonight : null),
    finishTonight(day, won, sent) { if (!this.tonight(day)) write({ tonight: { day, won, sent } }); },
    get streak() { return now.streak || 0; }, // the longest run in the dungeon
    set streak(n) { if (n > this.streak) write({ streak: n }); },
    get volume() { return now.volume ?? 80; }, // 0 to 100
    set volume(v) { write({ volume: v }); },
    // A level is "open", "locked" until the one before it is beaten, or "soon"
    state: (lv) => (!lv.ready ? "soon" : lv.after && !beaten(lv.after) ? "locked" : "open"),
  };
})(typeof window === "undefined" ? globalThis : window);
