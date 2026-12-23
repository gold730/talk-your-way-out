// The opening screen: the name in big letters over the road ahead (club, castle, dragon's mountain), then the live portraits, three at a time.
(function () {
  const { W, H, Layer, rgb, hash } = Pixel, F = PixelFont, $ = (id) => document.getElementById(id), calm = matchMedia("(prefers-reduced-motion: reduce)");
  const EMBER = [rgb("#ffd79a"), rgb("#e88a4c")];
  const SKY = ["#1b1024", "#2a1529", "#421d2e", "#632b32", "#8a4035", "#b8623c"].map(rgb), STAR = [rgb("#8d6a78"), rgb("#ffe9c4")];
  // The city, from the far towers to the rooftops in front. Lists go: front, side, edge
  const HILL = rgb("#34182a"), FARAWAY = rgb("#5b2a36"), DIM = rgb("#a35a45"), MID = ["#3f1d2e", "#2e1524", "#6e3340"].map(rgb), BIG = ["#2b1422", "#1d0d19", "#5c2c38"].map(rgb), LOW = ["#170b15", "#331a28"].map(rgb), PANE = rgb("#150a14"), WARM = rgb("#c9743f");
  const PINK = rgb("#ff3d94"), LAMP = rgb("#f4b566"), LAVA = [rgb("#ff6a2b"), rgb("#ffd76a")], SMOKE = rgb("#6b3a3c");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const LOCK = {
    rows: ["......KKKKKKK......", "....KKhHHHHHsKK....", "...KhHHsssssHHsK...", "..KhHsKKKKKKKsHsK..", "..KhHsK.....KhHsK..", "..KhHsK.....KhHsK..", "..KhHsK.....KhHsK..", ".KKKKKKKKKKKKKKKKK.", "KLLLLLLLLLLLLLLLLLK", "KLGGGGGGGGGGGGGGGDK", "KLGGGGGGKKKGGGGGGDK", "KLGGGGGKKKKKGGGGGDK", "KLGGGGGKKKKKGGGGGDK", "KLGGGGGGKKKGGGGGGDK", "KLGGGGGGKKKGGGGGGDK", "KLGGGGGGKKKGGGGGGDK", "KLGGGGGGGGGGGGGGGDK", "KDDDDDDDDDDDDDDDDDK", ".KKKKKKKKKKKKKKKKK."],
    ink: Object.fromEntries(Object.entries({ K: "#120c1c", L: "#ffe9a8", G: "#e8a33d", D: "#8a4a2f", h: "#dfe6f2", H: "#8d95b8", s: "#4f5174" }).map(([k, v]) => [k, rgb(v)])),
  };
  const layer = new Layer(), cards = [], back = $("menu-back"), bctx = back.getContext("2d"), logo = $("logo"), lctx = logo.getContext("2d");
  let onPick = null, onLock = null, ratio = 1, still = null, img = null, frame = 0, peak = null;

  for (const lv of [...Levels, ...WaysBar.cards]) {
    const b = document.createElement("button"); b.type = "button"; b.className = "who"; b.dataset.level = lv.id;
    b.innerHTML = `<canvas aria-hidden="true"></canvas><canvas class="who-medal" aria-hidden="true" hidden></canvas>${lv.title ? "" : `<span class="who-number">${cards.length + 1}</span>`}<span class="who-text"><span class="who-name">${lv.title || `The ${lv.name}`}</span><span class="who-place">${lv.place}</span></span><span class="who-state"></span>`;
    b.onclick = () => { if (Save.state(lv) === "open") onPick(lv); };
    $("cast").append(b); const cv = b.firstChild; cards.push({ lv, b, cv, c: cv.getContext("2d"), state: "", burst: -1, img: null, x: 0, y: 0 });
  }
  // ---------- the arrows ----------
  const cast = $("cast"), SHOWN = 3, upright = () => document.documentElement.classList.contains("stacked"), stride = () => cards[1].b.offsetLeft - cards[0].b.offsetLeft;
  const first = () => Math.round(cast.scrollLeft / stride());
  const turn = (to, behavior) => cast.scrollTo({ left: to * stride(), behavior });
  function arrows() { if (upright()) return; const at = first(); $("before").disabled = !(at > 0); $("after").disabled = !(at < Levels.length - SHOWN); }
  $("before").onclick = () => turn(first() - SHOWN, calm.matches ? "instant" : "smooth"); $("after").onclick = () => turn(first() + SHOWN, calm.matches ? "instant" : "smooth");
  cast.onscroll = arrows;
  function reveal(i) { if (upright()) cast.scrollTo({ top: cards[i].b.offsetTop - cards[0].b.offsetTop, behavior: "instant" }); else turn(i - (i % SHOWN), "instant"); arrows(); }
  const near = ({ b }) => !b.hidden && b.offsetLeft < cast.scrollLeft + cast.clientWidth * 1.4 && b.offsetLeft + b.offsetWidth > cast.scrollLeft - cast.clientWidth * 0.4 && b.offsetTop < cast.scrollTop + cast.clientHeight * 1.4 && b.offsetTop + b.offsetHeight > cast.scrollTop - cast.clientHeight * 0.4;

  // A lock that has just been earned rattles, snaps and falls away in front of the player. burst counts the frames.
  const SHAKE = 8, SNAP = 18, GONE = 46;
  function unlock() {
    for (const p of cards) if (p.burst >= 0) {
      p.burst++; if (p.burst === SHAKE) onLock("rattle");
      if (p.burst === SNAP) { onLock("break"); label(); fit(ratio); }
      if (p.burst > GONE) p.burst = -1;
    }
  }
  function drawLock(cw, ch, dot, burst) {
    const big = ch >= 80 ? 2 : 1, x0 = (cw - 19 * big) >> 1, y0 = Math.max(0, Math.min(ch - 19 * big - 4, Math.round(ch * 0.52))), t = burst - SNAP; // under his eyes, so he still glares
    const rattle = burst >= SHAKE && t < 0 ? ((burst & 1) * 2 - 1) * (burst > 14 ? 2 : 1) : 0, crack = (j) => 9 + [0, 1, 0, -1, -1, 0, 1, 1, 0, -1, 0, 1][j % 12];
    for (let j = 0; j < 19 * big; j++) for (let i = 0; i < 19 * big; i++) {
      const J = Math.floor(j / big), I = Math.floor(i / big); let c = LOCK.ink[LOCK.rows[J][I]], x = x0 + i + rattle, y = y0 + j;
      if (!c) continue;
      if (t < 0 && J > 6 && burst > 11 && I === crack(J) && J < 7 + (burst - 11) * 2) c = LOCK.ink.K;
      if (t >= 0) { // the loop flies up, the two halves drop away
        if (t < 2) c = LOCK.ink.L;
        const loop = J < 7, side = I < crack(J) ? -1 : 1; x += loop ? t * big : Math.round(side * t * 1.6 * big); y += Math.round((loop ? -5 * t + 0.42 * t * t : -1.5 * t + 0.42 * t * t) * big);
      }
      dot(x, y, c);
    }
    if (t >= 0) for (let i = 0; i < 26; i++) { const a = hash(i + 7) * 6.3, v = 1.5 + hash(i + 50) * 4, x = x0 + 9 * big + Math.round(Math.cos(a) * v * t * big), y = y0 + 11 * big + Math.round((Math.sin(a) * v * t - t + 0.3 * t * t) * big); if (t < 8 + i) for (let k = 0; k < big * big; k++) dot(x + (k % big), y + Math.floor(k / big), i % 3 ? LOCK.ink.G : LOCK.ink.L); }
  }
  function label() {
    $("cast").classList.toggle("alone", cards.some((p) => { p.b.hidden = !WaysBar.shows(p.lv); return p.lv.title && !p.b.hidden; }));
    for (const p of cards) {
      const { lv, b } = p, was = p.state; p.state = Save.state(lv); if (was === "locked" && p.state === "open" && p.burst < 0 && !calm.matches) p.burst = 0; if (p.burst >= 0 && p.burst < SNAP) p.state = "locked"; b.dataset.state = p.state;
      const say = p.state === "soon" ? "Coming soon" : p.state === "locked" ? `Beat the ${Levels.find((l) => l.id === lv.after).name}` : WaysBar.done(lv) ? "Dare done" : Save.beaten(lv.id) ? "Play again" : "Play";
      if (p.state === "open") b.removeAttribute("aria-disabled"); else b.setAttribute("aria-disabled", "true");
      b.querySelector(".who-state").textContent = say;
      const sent = Save.fewest(lv.id), won = b.querySelector(".who-medal"); won.hidden = !sent; if (sent) Medal.draw(won, Result.medal(sent));
      if (lv.title) { b.querySelector(".who-place").textContent = lv.place; b.setAttribute("aria-label", `${lv.title}. ${lv.place}. ${say}`); }
      else b.setAttribute("aria-label", `Level ${cards.indexOf(p) + 1}. The ${lv.name}, ${lv.place === "???" ? "somewhere unknown" : lv.place}. ${p.state === "locked" ? `Locked. ${say} first` : say}${sent ? `. ${Result.medal(sent)} medal, ${sent} messages` : ""}`);
    }
  }

  // ---------- the name: fat letters, lit from above, with a thick lower edge ----------
  function drawLogo(room, tall, dpr) {
    const all = ["TALK YOUR WAY OUT"], wide = (rows) => Math.max(...rows.map((s) => F.width(s))) * 2 + 5, high = (rows) => rows.length * 19 + 3;
    const size = (rows) => Math.floor(Math.min((room * dpr) / wide(rows), (tall * dpr) / high(rows)));
    const two = ["TALK YOUR", "WAY OUT"], rows = size(two) > size(all) * 1.3 ? two : all, z = Math.max(1, size(rows)), w = wide(rows), h = high(rows);
    logo.width = w; logo.height = h; logo.style.width = (w * z) / dpr + "px"; logo.style.height = (h * z) / dpr + "px";
    const face = [], dot = (x, y, a, b, c) => { lctx.fillStyle = c; lctx.fillRect(x, y, a, b); };
    rows.forEach((s, r) => F.text(s, 0, 0, (x, y) => face.push([x * 2 + 1 + ((w - 5 - F.width(s) * 2) >> 1), y * 2 + r * 19 + 1, y])));
    for (const [x, y] of face) dot(x - 1, y - 1, 5, 7, "#120c1c");
    for (const [x, y] of face) dot(x, y, 3, 5, "#8a2f2b");
    for (const [x, y] of face) dot(x, y, 3, 3, "#c4552f");
    for (const [x, y, row] of face) dot(x, y, 3, 2, ["#fff6dc", "#ffe9c4", "#ffdc9c", "#ffcb78", "#f9b75c", "#f3a14b", "#e88a4c"][row]);
    return (w * z) / dpr;
  }

  // ---------- the view behind it ----------
  const steps = (ramp, v, x, y) => { v = Math.max(0, v) * (ramp.length - 0.5); const flat = Math.floor(v); return ramp[Math.min(ramp.length - 1, flat + ((v - flat - 0.62) / 0.38 > bayer(x, y) ? 1 : 0))]; }; // each step is flat, then breaks up near the next
  function view(w, h, base) { // base: the row where the portraits begin
    const d = new Uint32Array(w * h), put = (x, y, c) => { if (x >= 0 && x < w && y >= 0 && y < h) d[y * w + x] = c; };
    const box = (x, y, a, b, c) => { for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) put(x + i, y + j, c); };
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) put(x, y, y < base ? steps(SKY, (y / base) ** 1.5 * 0.95, x, y) : HILL);
    for (let i = 0; i < w / 7; i++) put(Math.floor(hash(i + 300) * w), Math.floor(hash(i + 400) ** 1.4 * base * 0.75), STAR[i % 3 ? 0 : 1]);
    // The mountain, with something hot in it
    const px = Math.round(w * 0.85), ph = Math.round(base * 0.68), py = base - ph;
    for (let j = 0; py + j < h; j++) { const half = 3 + j * 1.15 + hash((j >> 1) + 500) * 3; box(Math.round(px - half), py + j, Math.round(half * 2), 1, HILL); }
    box(px - 2, py, 5, 1, LAVA[1]); for (let j = 1; j < ph * 0.6; j++) put(px + Math.round(Math.sin(j / 2.5) * 1.5) + (j >> 3), py + j, LAVA[j % 4 ? 0 : 1]);
    peak = { x: px, y: py };
    // Far off: thin, faint towers with sky between them
    for (let x = 2, i = 0; x < w; i++) {
      const a = 5 + Math.floor(hash(i + 610) * 8), y = Math.round(base * (0.98 - hash(i + 620) ** 2 * 0.42)), c = FARAWAY;
      box(x, y, a, h - y, c); if (hash(i + 630) > 0.5) box(x + 2, y - 3, a - 4, 3, c); if (hash(i + 640) > 0.7) box(x + (a >> 1), y - 9, 1, 9, c);
      for (let r = y + 3; r < h; r += 3) for (let q = x + 1; q < x + a - 1; q += 2) if (hash(r * 71 + q * 5) > 0.84) put(q, r, DIM);
      x += a + Math.floor(hash(i + 650) * 9);
    }
    // The middle of town: stepped tops, a dark side, tidy rows of small windows
    for (let x = -5, i = 0; x < w; i++) {
      const a = 14 + Math.floor(hash(i + 710) * 12), y = Math.round(base * (1.12 - hash(i + 720) * 0.42)), side = 4, c = MID[0], glow = hash(i + 730) > 0.72 ? PINK : LAMP, crown = 4 + Math.floor(hash(i + 740) * 5);
      const slab = (x0, y0, a0, b0) => { box(x0, y0, a0, b0, c); box(x0 + a0 - side, y0, side, b0, MID[1]); box(x0, y0, a0 - side, 1, MID[2]); };
      if (hash(i + 750) > 0.35) { slab(x + 3, y - crown, a - 6, crown); if (hash(i + 760) > 0.5) { box(x + 6, y - crown - 11, 1, 11, MID[1]); put(x + 6, y - crown - 12, PINK); } }
      slab(x, y, a, h - y);
      for (let r = y + 4, f = 0; r < h; r += 4, f++) for (let q = x + 2; q < x + a - side - 2; q += 4) put(q, r, hash(f * 37 + q * 11 + i) > 0.6 ? glow : MID[1]), put(q + 1, r, hash(f * 37 + q * 11 + i) > 0.6 ? glow : MID[1]);
      x += a + (hash(i + 770) > 0.5 ? 3 + Math.floor(hash(i + 780) * 12) : 0);
    }
    // Close up: a few big blocks, with ledges, framed windows and things on the roof
    const block = (x, y, a, seed, sign) => {
      const side = Math.round(a * 0.2), front = a - side, cols = Math.max(2, Math.floor((front - 4) / 9)), gap = (front - cols * 5) / (cols + 1);
      box(x, y, front, h - y, BIG[0]); box(x + front, y, side, h - y, BIG[1]); box(x - 1, y - 2, a + 2, 3, BIG[2]); box(x + front, y - 2, side + 1, 3, BIG[0]);
      box(x + 5, y - 9, 11, 7, BIG[0]); box(x + 13, y - 9, 3, 7, BIG[1]); box(x + 5, y - 10, 11, 1, BIG[2]); // stairs up to the roof
      const t = x + front - 11; box(t, y - 11, 8, 6, BIG[1]); box(t + 1, y - 13, 6, 1, BIG[1]); box(t, y - 12, 8, 1, BIG[2]); box(t + 1, y - 5, 1, 3, BIG[1]); box(t + 6, y - 5, 1, 3, BIG[1]); // water tank
      if (sign) box(x + 2, y + 3, front - 4, 1, PINK);
      for (let r = y + 8, f = 0; r < h; r += 12, f++) {
        for (let k = 0; k < cols; k++) {
          const q = Math.round(x + gap + k * (5 + gap)), v = hash(seed + f * 13 + k * 7), on = v > 0.52;
          box(q, r, 5, 5, on ? (v > 0.8 ? LAMP : WARM) : PANE); box(q + 2, r, 1, 5, on ? BIG[1] : BIG[0]); box(q - 1, r + 5, 7, 1, BIG[2]);
        }
        if (f % 3 === 2) box(x, r + 8, front, 1, BIG[1]);
        for (let q = x + front + 2; q < x + a - 2; q += 4) box(q, r + 1, 2, 3, hash(seed + f * 5 + q) > 0.75 ? WARM : PANE);
      }
    };
    const wide = Math.max(34, Math.min(66, Math.round(w * 0.12)));
    block(-Math.round(wide * 0.25), Math.round(base * 1.08), wide, 31, true); block(Math.round(w * 0.36), Math.round(base * 1.16), wide, 57); block(w - Math.round(wide * 0.8), Math.round(base * 1.14), wide, 83);
    // Low rooftops along the bottom, where the city ends
    for (let x = -6, i = 0; x < w; i++) {
      const a = 24 + Math.floor(hash(i + 810) * 22), y = h - 13 - Math.floor(hash(i + 820) * 14);
      box(x, y, a, h - y, LOW[0]); box(x, y, a, 2, LOW[1]); box(x + a - 1, y + 2, 1, h - y, SKY[0]);
      const q = x + 4 + Math.floor(hash(i + 830) * (a - 16)); box(q, y - 4, 7, 4, LOW[0]); box(q, y - 5, 7, 1, LOW[1]);
      for (let k = x + 5; k < x + a - 6; k += 8) box(k, y + 6, 4, 3, hash(k * 3 + i) > 0.7 ? WARM : SKY[0]);
      x += a;
    }
    return d;
  }

  function fit(dpr) {
    ratio = dpr;
    const menu = $("menu"); if (menu.hidden) return;
    const vw = menu.clientWidth, vh = menu.clientHeight, side = getComputedStyle(menu), corner = $("volume").offsetWidth + 24;
    const inner = vw - parseFloat(side.paddingLeft) - parseFloat(side.paddingRight), took = drawLogo(inner, Math.max(44, vh * 0.13), dpr);
    menu.classList.toggle("tight", (vw - took) / 2 < corner); // no room beside the name, so the volume gets its own row
    const k = Math.max(2, Math.round((vw > 700 ? 4 : 3) * dpr));
    back.width = Math.ceil((vw * dpr) / k); back.height = Math.ceil((vh * dpr) / k); back.style.width = (back.width * k) / dpr + "px"; back.style.height = (back.height * k) / dpr + "px";
    still = view(back.width, back.height, Math.round((($("cast").offsetTop + 8) * dpr) / k)); img = new ImageData(back.width, back.height);
    for (const p of cards) if (!p.b.hidden) {
      p.cv.style.width = p.cv.style.height = "0"; // so the old size can't hold the card open
    }
    for (const p of cards) if (!p.b.hidden) {
      const text = p.b.querySelector(".who-text"), tag = p.b.querySelector(".who-state"), side = getComputedStyle(p.b), w = p.b.clientWidth - 2 * parseFloat(side.paddingLeft), h = p.b.clientHeight - 2 * parseFloat(side.paddingTop) - text.offsetHeight - (getComputedStyle(tag).position === "absolute" ? 0 : tag.offsetHeight + parseFloat(getComputedStyle(tag).marginBottom));
      const z = Math.max(1, Math.ceil((w * dpr) / W), Math.floor(Math.min((w * dpr) / 96, (h * dpr) / 70)));
      p.cv.width = Math.min(W, Math.floor((w * dpr) / z)); p.cv.height = Math.max(1, Math.min(H, Math.floor((h * dpr) / z)));
      p.cv.style.width = (p.cv.width * z) / dpr + "px"; p.cv.style.height = (p.cv.height * z) / dpr + "px";
      p.x = (W - p.cv.width) >> 1; p.y = Math.max(0, Math.min(H - p.cv.height, p.lv.look - (p.cv.height >> 1))); p.img = new ImageData(p.cv.width, p.cv.height);
    }
    arrows(); paint();
  }
  // A locked portrait is the same drawing in a few cold, dark shades
  const SHADE = ["#120c1c", "#191327", "#221b35", "#2d2545", "#3a3157", "#4a406b"].map(rgb), dark = new Map();
  function shade(c) {
    let s = dark.get(c);
    if (!s) dark.set(c, (s = SHADE[Math.min(5, Math.floor(((c & 255) * 0.3 + ((c >> 8) & 255) * 0.59 + ((c >> 16) & 255) * 0.11) / 36))]));
    return s;
  }
  function paint() {
    if (!img) return;
    const d = new Uint32Array(img.data.buffer), w = back.width, h = back.height, t = calm.matches ? 40 : frame; d.set(still);
    const dot = (x, y, c) => { if (x >= 0 && x < w && y >= 0 && y < h) d[y * w + x] = c; };
    for (let i = 0; i < 7; i++) { // smoke off the mountain
      const age = ((t >> 2) + i * 4) % 28, x = peak.x + 1 + Math.round(age * 0.5 + Math.sin(age / 4 + i) * 1.5), y = peak.y - 2 - age, r = 1 + (age >> 3);
      for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) if (a * a + b * b <= r * r && (age < 9 || (x + a + y + b) & 1)) dot(x + a, y + b, SMOKE);
    }
    if (!calm.matches) for (let i = 0; i < 9; i++) { // a few embers, drifting up
      const span = h + 30, y = h - ((Math.floor(hash(i) * span) + Math.floor(frame / (2 + (i % 3)))) % span), x = Math.floor(hash(i + 40) * w) + Math.round(Math.sin(frame / 14 + i) * 2);
      dot(x, y, EMBER[i & 1]);
    }
    bctx.putImageData(img, 0, 0);
    for (const p of cards) if (near(p)) {
      (p.lv.portrait || p.lv.art)(layer, "idle", frame, frame, { calm: calm.matches }); const o = new Uint32Array(p.img.data.buffer), cw = p.cv.width, ch = p.cv.height, locked = p.state === "locked", dim = locked || p.lv.dark, lit = p.burst >= SNAP ? (p.burst - SNAP + 1) * 14 : 1e4; // colour spreads out from where the lock was
      for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) { const c = layer.d[(y + p.y) * W + x + p.x]; o[y * cw + x] = dim || Math.hypot(x - cw / 2, y - ch * 0.6) > lit ? shade(c) : c; }
      if (locked || p.burst >= SNAP) drawLock(cw, ch, (x, y, c) => { if (x >= 0 && x < cw && y >= 0 && y < ch) o[y * cw + x] = c; }, p.burst);
      p.c.putImageData(p.img, 0, 0);
    }
  }
  window.Menu = {
    fit,
    refresh() { label(); fit(ratio); }, // after picking another way to play
    step() { if (calm.matches) return; frame++; unlock(); paint(); },
    open(pick, dpr, lock = () => {}) { onPick = pick; onLock = lock; $("menu").hidden = false; label(); fit(dpr); const open = cards.filter((p) => !p.b.hidden && Save.state(p.lv) === "open"); const next = open.find((p) => !Save.beaten(p.lv.id)) || open[0]; next.b.focus({ preventScroll: true }); if (!next.lv.title) reveal(cards.indexOf(next)); },
    close() { $("menu").hidden = true; },
  };
})();
