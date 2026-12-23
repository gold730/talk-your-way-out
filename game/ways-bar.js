// The row on the menu that picks a way to play, and the lines under it that say what it is before you start.
(function () {
  const $ = (id) => document.getElementById(id), { DARES } = Ways, bouncer = Levels.find((l) => l.id === "bouncer");
  let kind = "solo", dare = DARES[0], go = null;
  const today = () => { const day = Ways.day(); return { day, night: Ways.tonight(Nights.list("bouncer"), day), done: Save.tonight(day) }; };
  const PICK = {
    solo: { name: "Solo", about: () => "Beat each one to unlock the next. Tonight's Bouncer is new every day." },
    dare: { name: "Dares", about: () => `The same characters, with a twist. ${dare.rule}` },
    pair: { name: "2 players", about: () => "Share one screen and take turns. Whoever gets trust to 100% wins." },
    dungeon: { name: "Dungeon", about: () => "Random characters, one after another. How many can you beat in a row? Lose once and it's over." },
  };
  // Ways with a card of their own on the menu, instead of the characters. dark: drawn as a shadow.
  const cards = [
    { id: "dungeon", title: "The Dungeon", ready: true, look: 64, dark: true, get place() { return Save.streak ? `Your best: ${Save.streak} in a row` : "No streak yet"; },
      art(out, mood, frame, since, more) { const lv = Levels[Math.floor(frame / 12) % Levels.length]; (lv.portrait || lv.art)(out, mood, frame, since, more); } }, // someone new every second
  ];
  function button(text, on, act) {
    const b = document.createElement("button"); b.type = "button"; b.textContent = text; b.setAttribute("aria-pressed", on); b.onclick = () => { act(); show(); Menu.refresh(); }; return b;
  }
  // Rebuilding a row drops the pressed button, so focus goes back to its replacement
  function fill(row, buttons) { const at = [...row.children].indexOf(document.activeElement); row.replaceChildren(...buttons); if (at >= 0) row.children[at]?.focus({ preventScroll: true }); }
  function show() {
    fill($("ways"), Object.entries(PICK).map(([k, { name }]) => button(name, k === kind, () => { kind = k; })));
    $("ways-about").textContent = PICK[kind].about(); $("ways-more").hidden = kind !== "dare" && kind !== "solo";
    fill($("ways-more"), kind === "solo" ? [tonight()] : DARES.map((d) => button(d.name, d === dare, () => { dare = d; })));
  }
  // Everyone gets the same Bouncer today, and he starts straight from this button
  function tonight() {
    const { day, night, done } = today(), b = document.createElement("button"); b.type = "button"; b.className = "tonight"; b.textContent = done ? `Tonight: ${done.won ? `in with ${done.sent}` : "not in"}` : "Tonight's Bouncer";
    b.onclick = () => go(bouncer, { kind: "daily", day, night: night.id, tip: ["Tonight's Bouncer", `${night.name}. Everyone gets the same one today, and your first try counts.`] }); return b;
  }
  function pick(lv) {
    if (kind === "dungeon") window.WaysBar.dungeon();
    else go(lv, kind === "dare" ? { kind, dare } : { kind });
  }
  window.WaysBar = {
    cards,
    open(start, dpr, lock) { go = start; show(); Menu.open(pick, dpr, lock); },
    shows: (lv) => (cards.some((c) => c.id === kind) ? lv.id === kind : !cards.includes(lv)),
    done: (lv) => kind === "dare" && Save.dared(lv.id, dare.id),
    // The next room, or the first one of a new run
    dungeon(way) { const { id, ...next } = Ways.room(way || { best: Save.streak }, Levels.filter((l) => l.ready).map((l) => l.id)); go(Levels.find((l) => l.id === id), next); },
  };
})();
