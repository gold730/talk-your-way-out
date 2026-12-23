(function () {
  const { W, H, Layer, rgb } = Pixel, F = PixelFont, $ = (id) => document.getElementById(id);
  const scene = $("scene"), sctx = scene.getContext("2d"), speech = $("speech"), tctx = speech.getContext("2d"), tube = $("meter"), mctx = tube.getContext("2d");
  const layer = new Layer(), line = $("line"), send = $("send"), card = $("card");
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const FPS = 12, TYPING = 32; // letters a second

  let level = null, night = null, game = Rules.fresh(), brain = null, moves = [], dull = 0, nudged = 0, playing = false, busy = false, round = 0, way = { kind: "solo" }; // way: see ways.js
  let mood = "idle", world = 0, since = 0, shownTrust = game.trust, squeeze = 0, openAt = 0, startAt = 0, talk = null;
  let ts = 2, dpr = 1;

  // ---------- fitting the window: whole-number pixels only ----------
  // The scene stays 320x180. The street around it fills whatever is left.
  let view = null, img = null, back = null, screen = null;
  const HEAD = 116; // rows from the top of the scene to just under his chin
  function fit() {
    const vv = window.visualViewport, vw = vv ? vv.width : innerWidth, vh = vv ? vv.height : innerHeight, css = document.documentElement;
    dpr = window.devicePixelRatio || 1; $("game").style.height = vh + "px";
    ts = Math.max(1, Math.round((vw > 1700 && vh > 900 ? 4 : vw > 900 && vh > 560 ? 3 : 2) * dpr));
    const u = ts / dpr, narrow = vw < 640, wide = Math.min(Math.floor((vw - 16) / u), narrow ? 330 : 310);
    css.classList.toggle("narrow", narrow); css.classList.toggle("stacked", vw < 560); css.style.setProperty("--u", u + "px"); css.style.setProperty("--wide", wide * u + "px");
    Menu.fit(dpr); sizeTitle();
    if (!level) return;
    speech.width = wide; grow(true);
    const rest = 41 * u + (narrow ? 52 * u + 60 : 41 * u) + 18, sign = level.street.sign; // the talking part when nobody is rambling
    const at = (k) => { const gw = Math.ceil((vw * dpr) / k), gh = Math.ceil((vh * dpr) / k), free = Math.floor(((vh - rest) * dpr) / k); return { k, gw, gh, free, lift: !!sign && gw < 312, whole: free >= HEAD && (!sign || gw >= 312 || (gw >= 168 && free >= HEAD + sign.h - 4)) }; };
    let big = 1; for (let k = 2; k < 40; k++) { const v = at(k); if (v.gw >= 168 && v.free >= HEAD) big = k; }
    let best = big; while (best > 1 && !at(best).whole) best--; // a little smaller is fine if it saves the sign
    view = at(at(best).whole && best >= big * 0.7 ? best : big);
    const { k, gw, gh, free } = view, room = Math.max(0, free - HEAD);
    view.hung = view.lift && view.whole; view.x = Math.floor((gw - W) / 2);
    const sit = (v) => Math.min(Math.max(0, v.free - HEAD), Math.max(0, v.gh > v.gw ? v.free - 170 : (v.gh - H) >> 1)); // where a scene sits when no sign has to fit above it
    view.y = view.hung ? Math.max(sign.h - 4, Math.min(room, free - 185)) : sit(view); placeMeter(vw, vh, wide * u, at(big), sit(at(big)), vh - rest - 2 * F.LINE * u);
    scene.width = gw; scene.height = gh; scene.style.width = (gw * k) / dpr + "px"; scene.style.height = (gh * k) / dpr + "px";
    img = new ImageData(gw, gh); screen = new Uint32Array(img.data.buffer); back = new Uint32Array(gw * gh);
    if (openAt) view.x = wayIn(); // the pan has already happened
    backdrop(); if (talk) layoutTalk(); paint();
  }
  // Where the scene ends up after a win, so the way in is on screen and clear of the trust meter
  const wayIn = () => !level.slide ? view.x : level.slide === true ? Math.max(view.x, 0) : Math.min(view.x, Math.floor((tube.offsetLeft * dpr) / view.k) - level.slide);
  function backdrop() {
    back.fill(0); level.art(layer, "idle", 0, 0, { calm: true });
    level.street.around((x, y, c) => put(back, x, y, c), -view.x, -view.y, view.gw - view.x, view.gh - view.y, layer);
  }
  // The end title is as big as the window allows
  function sizeTitle() {
    const u = ts / dpr, el = $("card-title"), room = Math.floor((innerWidth - 24) / u / (F.width(el.textContent.toUpperCase()) + 4));
    el.style.setProperty("--fit", Math.max(1, Math.min(innerHeight < 480 ? 2 : 4, room)));
  }
  // One span a letter, so they can land one after another. The CSS does the moving.
  function title(text) {
    const el = $("card-title"); el.setAttribute("aria-label", text); el.innerHTML = "";
    [...text].forEach((ch, i) => { const s = document.createElement("span"); s.textContent = ch; s.style.setProperty("--i", i); el.append(s); }); card.style.setProperty("--n", text.length);
  }
  function put(d, x, y, c) { x += view.x; y += view.y; if (x >= 0 && y >= 0 && x < view.gw && y < view.gh) d[y * view.gw + x] = c; }

  // ---------- the last two messages ----------
  const strain = () => (level && playing && game.left <= 2 ? 3 - game.left : 0); // 0 calm, 1 two left, 2 the last one
  // The dark closes in from the edges and beats with the heart in sound.js
  function gloom() {
    const { gw, gh } = view, beat = calm.matches ? 0 : [0.05, 0.03, 0.05, 0.02, 0, 0, 0, 0, 0, 0, 0, 0][(world * (strain() > 1 ? 1.5 : 1)) % 12 | 0], reach = 1.2 - squeeze * 0.14 - (squeeze ? beat : 0);
    for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) {
      const d = Math.hypot((x * 2) / gw - 1, (y * 2) / gh - 1) - reach; if (d <= 0) continue;
      if (d > 0.3 ? (x & 1) + (y & 1) < 2 : d > 0.14 ? (x + y) & 1 : !(y & 1) && !((x + (y >> 1)) & 1)) screen[y * gw + x] = C.ink;
    }
  }

  // ---------- the wall behind him, and the trust meter in front ----------
  const C = Object.fromEntries(Object.entries({ ink: "#120c1c", board: "#0f0b1b", edge: "#443f6d", glass: "#262046", shine: "#706c9f", red: "#ff4d4d", redD: "#7a1c35", redL: "#ffb3a0", amber: "#ffab3d", amberD: "#8a4a2f", amberL: "#ffe891", cyan: "#35d3e6", cyanD: "#1f7f9f", cyanL: "#b5f6f4" }).map(([n, v]) => [n, rgb(v)]));
  function wall(L) {
    if (view.lift) level.street.sign.take(L);
    if (level.hints) level.hints(L, world, calm.matches);
  }
  // The same place and size on every level, in front of him and the weather. With room beside the talking part (a PC),
  // it sits in the middle of the space between the volume bar and the bottom. Otherwise it's small and hangs beside him, placed by the plain view v,
  // because a level with a big sign may shrink or shift its scene. end is the top of a four-line speech box, which mustn't cover it.
  let mimg = null, mdots = null;
  function placeMeter(vw, vh, talkWide, v, y, end) {
    const space = Math.min($("volume").offsetWidth, (vw - talkWide) / 2 - 14), big = space >= 132 && vh >= 480;
    const css = (big ? ts : v.k) / dpr, most = Math.floor(end / css), least = Math.ceil((54 * dpr) / v.k), high = Math.max(least, Math.min(y + 12, most - 102)), w = big ? Math.max(35, Math.round((space * 0.6) / css)) : 35, h = big ? Math.round(((vh - 64) * 0.84) / css) : Math.min(102, most - high);
    const x = big ? (vw * 3 + talkWide) / 4 - (w * css) / 2 : Math.min(((v.gw - W) >> 1) + 268, v.gw - 35 - Math.ceil((6 * dpr) / v.k)) * css, top = big ? (48 + vh - h * css) / 2 : high * css;
    tube.width = w; tube.height = h; mimg = new ImageData(w, h); mdots = new Uint32Array(mimg.data.buffer);
    Object.assign(tube.style, { width: w * css + "px", height: h * css + "px", left: Math.round(x * dpr) / dpr + "px", top: Math.round(top * dpr) / dpr + "px" });
    $("tip").style.maxWidth = top < 180 ? x - 20 + "px" : ""; // the tip is wide on phones, so it stops short of a high-up meter
  }
  function meter() {
    const w = tube.width, h = tube.height, now = Math.round(shownTrust), moving = shownTrust !== game.trust;
    const [c, d, l] = now < 20 ? [C.red, C.redD, C.redL] : now < 70 ? [C.amber, C.amberD, C.amberL] : [C.cyan, C.cyanD, C.cyanL];
    const rect = (x, y, a, b, col) => { for (let j = y; j < y + b; j++) mdots.fill(col, j * w + x, j * w + x + a); };
    const text = (s, y, col) => { const left = (w - F.width(s)) >> 1; F.text(s, left, y, (x, yy) => rect(x, yy, 1, 1, col)); };
    rect(0, 0, w, h, C.ink); rect(1, 1, w - 2, h - 2, moving ? l : C.edge); rect(2, 2, w - 4, h - 4, C.board); // the frame lights up while trust is moving
    text("TRUST", 5, c); text(`${now}%`, h - 12, moving ? l : c);
    const y0 = 16, tall = h - 32, fat = Math.round(w * 0.36) | 1, x0 = (w - fat) >> 1, side = Math.max(2, Math.round(fat / 8)), full = Math.round((now / 100) * tall), top = y0 + tall - full;
    rect(x0 - 1, y0 - 1, fat + 2, tall + 2, C.ink); rect(x0, y0, fat, tall, C.glass);
    if (full) {
      rect(x0, top, fat, full, c); rect(x0, top, side, full, d); rect(x0 + fat - side, top, side, full, d); rect(x0 + side * 2, top + 1, side, Math.max(0, full - 2), l); rect(x0, top, fat, 1, l);
      if (!calm.matches) for (let i = 0; i < 3; i++) { const y = y0 + tall - 1 - ((world + i * Math.round(tall / 3)) % tall); if (y > top + 1) rect(x0 + (fat >> 1) + (i & 1) * 2, y, 1, 1, l); }
    }
    for (const t of [20, 70]) { const y = y0 + tall - Math.round((t / 100) * tall); rect(x0 - 6, y, 4, 1, C.shine); rect(x0 + fat + 2, y, 4, 1, C.shine); } // where his mood changes
    mctx.putImageData(mimg, 0, 0);
  }

  // ---------- his speech box ----------
  const label = () => level.name.toUpperCase();
  function layoutTalk() {
    talk.lines = talk.text.split("\n").flatMap((s) => F.wrap(s, speech.width - 18)); speech.height = Math.max(2, talk.lines.length) * F.LINE + 19;
    speech.style.width = (speech.width * ts) / dpr + "px"; speech.style.height = (speech.height * ts) / dpr + "px";
    paintTalk();
  }
  function paintTalk() {
    const w = speech.width, h = speech.height, r = (x, y, a, b, c) => { tctx.fillStyle = c; tctx.fillRect(x, y, a, b); }, name = F.width(label()) + 10;
    tctx.clearRect(0, 0, w, h);
    r(1, 6, w - 2, h - 6, "#120c1c"); r(0, 7, w, h - 8, "#120c1c"); r(2, 7, w - 4, h - 9, "#443f6d"); r(3, 8, w - 6, h - 11, "#1c1732");
    r(7, 0, name, 13, "#120c1c"); r(8, 1, name - 2, 11, "#a3246f"); r(8, 1, name - 2, 1, "#ff9ac6");
    tctx.fillStyle = "#ffffff"; F.text(label(), 12, 3, (x, y) => tctx.fillRect(x, y, 1, 1));
    let n = Math.floor(talk.shown); tctx.fillStyle = "#f3e6e2";
    talk.lines.forEach((s, i) => { if (n > 0) F.text(s.slice(0, n), 9, 16 + i * F.LINE, (x, y) => tctx.fillRect(x, y, 1, 1)); n -= s.length + 1; });
    if (talk.how === "think") r(9 + ((world >> 2) % 4) * 6, 26, 3, 3, "#ff9ac6");
    if (talk.done && talk.how !== "think" && (world >> 3) & 1 && !game.result) r(w - 12, h - 8, 5, 1, "#ff3d94"), r(w - 11, h - 7, 3, 1, "#ff3d94"), r(w - 10, h - 6, 1, 1, "#ff3d94");
  }
  // Resolves when the last letter is out
  function speak(text, how) {
    return new Promise((done) => {
      const wait = how === "angry" ? 6 : 1; // let the slam land first
      talk = { text, shown: 0, wait, how, done: false, finish: done, voiced: false }; speech.hidden = false; layoutTalk(); $("heard").textContent = `${level.name}: ${text}`;
      act(how === "smirk" ? "talk" : how); if (how === "angry") hear((s) => s.mood(level.id, "angry"));
    });
  }
  // Shown while the AI is making up its mind
  function think() { talk = { text: " ", shown: Infinity, wait: 0, how: "think", done: true, finish() {} }; layoutTalk(); act(Rules.restingMood(game.trust)); }
  function finishTalk() {
    if (!talk || talk.done) return;
    talk.shown = Infinity; talk.done = true; hear((s) => s.hush()); paintTalk();
    const t = talk;
    if (t.how === "smirk") { act("smirk"); hear((s) => s.mood(level.id, "smirk")); }
    else if (t.how !== "angry") act(Rules.restingMood(game.trust));
    t.finish();
  }
  function act(m) { if (m !== mood) { mood = m; since = 0; } else if (m === "angry") since = 0; }

  // ---------- sound ----------
  let audio = null, snd = null, on = false, before = Save.volume || 80; // before: what unmuting goes back to
  const slider = $("loudness"), hear = (fn) => { if (on && snd) fn(snd); };
  const loud = () => { if (snd) snd.volume((Save.volume / 100) ** 2 * (voice.on ? 0.15 : 1)); }; // squared, so each step sounds even. Low while you speak
  // Only ever called from a tap or a key, because browsers block sound before that
  function wake() {
    on = Save.volume > 0; if (on && !snd && window.AudioContext) { audio = new AudioContext(); snd = GameSound.create(audio); snd.go(level?.id); }
    loud(); if (on && snd) audio.resume();
  }
  function showVolume() {
    const v = Save.volume; slider.value = v; slider.style.setProperty("--full", v / 100); slider.setAttribute("aria-valuetext", `${v}%`);
    $("mute").setAttribute("aria-pressed", v === 0); $("mute").title = v ? "Mute" : "Unmute";
  }
  function setVolume(v) { if (v) before = v; Save.volume = v; showVolume(); wake(); }
  slider.oninput = () => setVolume(Number(slider.value));
  $("mute").onclick = () => setVolume(Save.volume ? 0 : before);
  // The menu song starts on the first click or key, if the browser would not let it start by itself
  addEventListener("click", wake); addEventListener("keydown", wake);
  setInterval(() => hear((s) => { if (!document.hidden) s.schedule(audio.currentTime + 0.4); }), 100);
  document.addEventListener("visibilitychange", () => { if (audio) document.hidden ? audio.suspend() : on && audio.resume(); });

  // ---------- typing and talking ----------
  const note = (text = "", kind = "") => { $("note").textContent = text; $("note").className = kind; };
  // What you last said stays in your box, in full, until you type the next thing
  function said(text, past) { const el = $("said"); el.textContent = text ? (past ? `${way.kind === "pair" ? `Player ${Ways.turn(way, game.sent - 1)}` : "You"} said: ` : "") + text : ""; el.className = past ? "past" : ""; el.dataset.text = text; el.scrollTop = 0; showSaid(); }
  function showSaid() { const el = $("said"); el.hidden = !el.dataset.text || !!line.value; line.placeholder = el.hidden ? (voice.on ? "Listening..." : way.dare?.hint || `Talk to ${level?.him || "him"}`) : ""; grow(); }
  let rows = 0;
  function grow(force) { // up to four lines, then it scrolls
    const step = (11 * ts) / dpr, least = document.documentElement.classList.contains("narrow") ? 3 : 2, el = $("said").hidden ? line : $("said");
    if (force) rows = 0;
    el.style.height = "0px"; const want = Math.max(least, Math.min(4, Math.round(el.scrollHeight / step))); el.style.height = "";
    if (want !== rows) { rows = want; $("box").style.setProperty("--rows", rows); }
  }
  const setLine = (s) => { line.value = s; showSaid(); line.scrollTop = line.scrollHeight; };
  const voice = Voice.create({
    onText: setLine,
    onChange(listening) { $("mic").setAttribute("aria-pressed", listening); if (listening) { said(""); note(); } showSaid(); loud(); },
    onProblem: note,
  });
  $("mic").onclick = () => { if (voice.on) { voice.stop(); line.focus(); } else voice.start(line.value); };
  line.oninput = () => { if (voice.on) voice.stop(); note(); showSaid(); };
  line.onkeydown = (e) => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); $("talk").requestSubmit(); } };

  // ---------- a round ----------
  function counter() {
    const el = $("left"); el.innerHTML = ""; for (let i = 0; i < Rules.MESSAGES; i++) { const b = document.createElement("i"); if (i >= game.left) b.className = "gone"; el.append(b); }
    el.className = game.left <= 1 ? "low last" : game.left <= 2 ? "low" : ""; el.setAttribute("aria-label", `${game.left} messages left. Trust ${game.trust}%`);
  }
  // Whose go it is, and the dare, on the tag of the text box
  function showWay() {
    const pair = way.kind === "pair", who = pair ? Ways.turn(way, game.sent) : 0, tag = document.querySelector("#tag label"), chip = $("dare");
    $("box").dataset.player = who; tag.textContent = who ? `Player ${who}` : "You"; tag.setAttribute("aria-label", `${who ? `Player ${who}, your` : "Your"} message to the ${level.name}`);
    chip.hidden = !way.dare && way.kind !== "dungeon"; if (way.kind === "dungeon") { chip.textContent = `Room ${way.streak + 1}`; } else if (way.dare) { chip.textContent = way.dare.name; }
  }
  function lock(yes) { busy = yes; line.disabled = send.disabled = $("mic").disabled = !playing; if (!yes && playing && matchMedia("(hover: hover)").matches) line.focus(); }
  const pause = (ms) => new Promise((r) => setTimeout(r, ms));

  // A few seconds on who he is and how to handle him. The (i) brings it back. The CSS slides it in from the left and out again.
  let tipTimer = 0;
  function slideTip(on) { clearTimeout(tipTimer); $("tip").classList.toggle("in", on); $("info").setAttribute("aria-expanded", on); }
  function showTip([who, how]) {
    const b = document.createElement("b"); b.textContent = who; $("tip").replaceChildren(b, how);
    slideTip(true); tipTimer = setTimeout(hideTip, 8000);
  }
  const hideTip = () => slideTip(false);
  $("tip").onclick = hideTip;
  $("info").onclick = () => { if ($("tip").classList.contains("in")) hideTip(); else showTip(level.tip); };

  // How that message landed, over his answer. The CSS fades it out.
  function react({ change }, old) {
    const el = $("reaction"); el.textContent = Result.reaction(change, old, level.he); el.className = change > 0 ? "up" : change < 0 ? "down" : ""; el.hidden = false;
  }
  const hideReaction = () => { $("reaction").hidden = true; };
  $("reaction").onanimationend = hideReaction;

  // Every wait checks it's still the same round, so leaving mid-sentence is safe
  // A dare is hard enough on an ordinary night. On some nights, being nice is the only way in.
  async function start(next, how = { kind: "solo" }) {
    const mine = ++round, arriving = level !== next; level = next; way = { ...how }; night = way.dare ? null : way.night ? Nights.get(level.id, way.night) : Nights.pick(level.id, { not: night?.id }); game = Rules.fresh(); moves = []; dull = nudged = 0; shownTrust = game.trust; squeeze = 0; openAt = 0; startAt = world; playing = true; talk = null; mood = "idle"; since = 0;
    Menu.close(); $("play").hidden = false; card.hidden = true; $("talk").hidden = false; speech.hidden = true; $("practice").hidden = true;
    scene.setAttribute("aria-label", level.about);
    wake(); if (snd) snd.go(level.id); hear((s) => { s.click(); s.door(false); s.tense(0); });
    said(""); note(way.dare ? `Dare: ${way.dare.rule}` : way.kind === "pair" ? `Player ${Ways.turn(way, 0)} goes first. Whoever gets trust to 100% wins.` : ""); setLine(""); showWay(); counter(); fit(); lock(true); line.focus();
    hideReaction(); hideTip(); if (arriving && level.tip) showTip(way.tip || level.tip); // not again on "Try again"
    const ready = Brain.connect(level.id, night?.id); await speak(night?.opening || level.play.opening, "talk"); if (mine !== round) return;
    const b = await ready; if (mine !== round) return;
    brain = b; $("practice").hidden = brain.ai; lock(false);
  }
  function menu() {
    round++; voice.stop(); playing = false; hear((s) => { s.hush(); s.click(); s.tense(0); s.go(null); }); level = null; loud();
    $("play").hidden = true; WaysBar.open(start, dpr, (what) => hear((s) => s.lock(what)));
  }
  const TROUBLE = { "too-long": "That's longer than the game can carry. Trim it a bit." };
  async function say(text) {
    if (!playing) return;
    if (busy) { finishTalk(); return; } // sending early skips to the end of his line
    if (!text) return;
    const no = way.dare?.stops?.(text); if (no) { voice.stop(); note(no); return; }
    const mine = round; voice.stop(); hideTip(); hideReaction(); lock(true); note(); setLine(""); said(text, false); think();
    let r;
    try { r = await brain.say(text); } catch (e) { // costs no message, and nothing typed is lost
      if (mine !== round) return;
      await speak(level.play.again, "talk"); if (mine !== round) return;
      said(""); setLine(text); note(TROUBLE[e.code] || `${level.he || "He"} didn't catch that. Press Say it to try again.`); return lock(false);
    }
    if (mine !== round) return;
    const change = r.state.trust - game.trust; moves.push({ text, trust: r.state.trust, change }); react(moves.at(-1), r.old); dull = change < 5 ? dull + 1 : 0;
    game = way.dare?.spoils?.includes(r.approach) ? { ...r.state, result: "too-nice" } : r.state; $("practice").hidden = brain.ai; counter(); // even if that message would have won
    if (game.result) { playing = false; voice.stop(); } hear((s) => s.tense(strain()));
    await speak(r.text, r.mood); if (mine !== round) return;
    if (game.result) return end(mine);
    const { rules } = level.play;
    if (rules && game.sent === 1 && !r.text.includes("Rule 3")) { // he hears you out first, then reads them to you
      if (await pause(1600), mine !== round) return;
      await speak(rules, "talk"); if (mine !== round) return;
    }
    showWay(); said(text, true); lock(false);
    if (way.kind === "pair") note(`Pass it to Player ${Ways.turn(way, game.sent)}.`); else nudge();
  }
  // Two messages in a row that got him nowhere earn a hint, but not in a dare, where it could break the rule. Otherwise the last two messages get a warning.
  function nudge() {
    const tips = level.play.nudges || [];
    if (!way.dare && dull >= 2 && nudged < tips.length) { dull = 0; note(`Stuck? ${tips[nudged++]}`, "nudge"); }
    else if (game.left === 2) note("Two messages left."); else if (game.left === 1) note("Last message. Make it count.");
  }
  async function end(mine) {
    const won = game.result === "won", { play } = level, next = won && Levels.find((l) => l.after === level.id && Save.state(l) === "locked"), stay = async (ms) => { await pause(ms); return mine === round; };
    const special = Ways.ending(way, game, moves.at(-1).text);
    if (won && way.kind === "dungeon") Save.streak = way.streak + 1; // its wins open no levels, or they would open out of order
    else if (won && way.kind !== "pair") Save.beat(level.id, game.sent); // two heads are cheating
    if (won && way.dare) Save.dare(level.id, way.dare.id);
    if (way.kind === "daily") Save.finishTonight(way.day, won, game.sent);
    lock(true); if (!(await stay(1100))) return;
    if (play.lose[game.result] || won) await speak(won ? Recall.line(play.recall, moves) || play.win[Math.floor(Math.random() * play.win.length)] : play.lose[game.result], won ? "smirk" : game.result === "thrown-out" ? "angry" : "talk");
    if (!(await stay(won ? 700 : 1000))) return;
    speech.hidden = true; $("talk").hidden = true; hideReaction();
    if (won) { openAt = world; act("smirk"); hear((s) => s.door(true)); if (!(await stay(1800))) return; }
    const n = game.sent; card.className = (special ? special.good : won) ? "won" : "lost"; title(special?.title || (won ? play.titles.won : play.titles.lost));
    $("card-text").textContent = special ? special.text : won ? `Past the ${level.name} in ${n} messages.${next && Save.state(next) === "open" ? ` The ${next.name} is unlocked!` : ""}` : game.result === "thrown-out" ? `You made ${level.him || "him"} angry. Bad idea.` : game.trust < 50 ? `${level.he || "He"} only got to ${game.trust}% trust.` : `${level.he || "He"} got to ${game.trust}% trust. ${play.close}`;
    $("go").textContent = won && way.kind === "dungeon" ? "Next room" : won || special?.good ? "Play again" : "Try again"; showResult(won); sizeTitle(); card.hidden = false; if (!calm.matches) hear((s) => s.title(card.className === "won", $("card-title").children.length)); $("go").focus({ preventScroll: true });
  }
  function showResult(won) {
    $("result").hidden = way.kind === "pair" || way.kind === "dungeon" || game.result === "too-nice"; // the dungeon shows the streak instead, and two people shared it, so there's no one result
    const n = moves.length, kind = Result.medal(n), top = Result.best(moves), bars = $("bars");
    $("earned").hidden = !won; if (won) { Medal.draw($("medal"), kind); $("medal-name").textContent = `${kind} medal`; $("medal-goal").textContent = Result.goal(n); }
    $("best-line").textContent = top ? `"${top.text}"` : "None of them. Ouch.";
    bars.replaceChildren(...moves.map(({ trust }) => { const b = document.createElement("i"); b.className = Result.colour(trust); b.style.setProperty("--trust", trust / 100); return b; }));
    bars.setAttribute("aria-label", "After each message: " + moves.map((m) => `${m.trust}%`).join(", "));
  }
  // The small share icon, on the menu and beside (i): the result when a game has just ended, or the link to the game.
  // A phone opens its own share menu. A PC copies the text, ready to paste.
  async function share() {
    const done = level && !card.hidden && !$("result").hidden, text = done ? Result.share(level.name, game.result === "won", moves, way) : Result.LINK, say = this.querySelector("span"); hear((s) => s.click());
    if (navigator.share && matchMedia("(pointer: coarse)").matches) {
      try { return await navigator.share({ text }); } catch (e) { if (e.name === "AbortError") return; } // closed without sending
    }
    try { await navigator.clipboard.writeText(text); say.textContent = done ? "Result copied!" : "Link copied!"; } catch { say.textContent = "Can't share here"; }
    setTimeout(() => { say.textContent = ""; }, 2000);
  }
  for (const b of document.querySelectorAll(".share")) b.onclick = share;
  $("go").onclick = () => (way.kind !== "dungeon" ? start(level, Ways.again(way)) : WaysBar.dungeon(game.result === "won" ? { ...way, streak: way.streak + 1 } : null));
  $("other").onclick = $("levels").onclick = menu;
  $("talk").onsubmit = (e) => { e.preventDefault(); say(line.value.trim()); };
  speech.onclick = finishTalk;

  // ---------- 12 frames a second ----------
  function paint() {
    const { gw, gh, x, y } = view, dot = (a, b, c) => put(screen, a, b, c);
    level.art(layer, mood, world, since, { sign: wall, open: openAt ? world - openAt : 0, calm: calm.matches });
    screen.set(back);
    if (view.hung) { const s = level.street.sign, left = Math.round((W / 2 - s.w / 2 + 5) / 14) * 14, up = -Math.min(y, Math.round((y + s.h - 6) / 2)); s.hang(dot, left, up, -y); }
    const from = Math.max(0, -x), n = Math.min(W - from, gw - Math.max(0, x));
    for (let j = Math.max(0, -y); j < H && j + y < gh; j++) screen.set(layer.d.subarray(j * W + from, j * W + from + n), (j + y) * gw + Math.max(0, x));
    level.street.weather(dot, world, -x, -y, gw - x, gh - y);
    if (squeeze) gloom();
    meter();
    if (openAt) Confetti.paint(dot, world - openAt, -x, -y, gw - x, gh - y, calm.matches);
    if (level.reveal && !calm.matches) level.reveal(dot, world - startAt, -x, -y, gw - x, gh - y);
    sctx.putImageData(img, 0, 0);
  }
  function advance() {
    world++; since++;
    if (openAt && view.x !== wayIn()) { const d = wayIn() - view.x; view.x += calm.matches ? d : Math.sign(d) * Math.min(8, Math.abs(d)); backdrop(); }
    const grip = strain(); squeeze += Math.sign(grip - squeeze) * Math.min(calm.matches ? 2 : 0.125, Math.abs(grip - squeeze));
    if (shownTrust !== game.trust) { const d = game.trust - shownTrust; shownTrust += Math.sign(d) * Math.min(2, Math.abs(d)); }
    if (!talk || talk.done) return;
    if (talk.wait > 0) { talk.wait--; return; }
    if (!talk.voiced) { talk.voiced = true; const n = Math.round(talk.text.length / TYPING / 0.085); hear((s) => s.say(level.id, n, talk.how === "angry" ? "angry" : "talk")); }
    talk.shown += TYPING / FPS; if (talk.shown >= talk.text.length) finishTalk();
  }
  let last = 0;
  // On a slow computer it draws less often, but he still talks and moves at the right speed
  function tick(now) {
    const gap = 1000 / FPS, due = Math.floor((now - last) / gap);
    if (due > 0) {
      last = now - ((now - last) % gap);
      if (!level) Menu.step();
      else { for (let i = Math.min(due, 24); i > 0; i--) advance(); if (talk && !speech.hidden) paintTalk(); paint(); }
    }
    requestAnimationFrame(tick);
  }

  counter(); showVolume(); wake(); fit(); WaysBar.open(start, dpr); document.fonts.ready.then(fit);
  addEventListener("resize", fit); if (window.visualViewport) visualViewport.addEventListener("resize", fit);
  requestAnimationFrame(tick);
})();
