// What lies past the edges of each 320x180 scene, so the place can fill any window.
// Everything is measured from the scene's own top left corner. put(x, y, colour) ignores pixels off screen.
(function (root) {
  const { W, H, rgb, hash } = root.Pixel;
  const C = Object.fromEntries(Object.entries({
    ink: "#120c1c", b0: "#150f24", b1: "#211736", b2: "#2e2048", b3: "#3f2a5b", c1: "#1c1732", c2: "#2c284b", c3: "#443f6d", c4: "#706c9f", pinkX: "#5a1a55", pinkD: "#a3246f",
    r1: "#4a4a78", r2: "#7f8fbd", r3: "#c6dcf2",
    s0: "#151226", s1: "#211d38", s2: "#2f2b4d", s3: "#443f66", k0: "#1b1a3d", n1: "#7c86b8", n2: "#b9c9e6", n3: "#f2f8ff",
  }).map(([k, v]) => [k, rgb(v)]));
  const inside = (x, y) => x >= 0 && y >= 0 && x < W && y < H;
  const box = (put, x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c); };

  // ---------- the club ----------
  // The same brick pattern as the wall behind the Bouncer, so the join can't be seen
  function bricks(put, x0, y0, x1, y1) {
    const clip = (x, y, c) => { if (x >= x0 && x < x1 && y >= y0 && y < y1) put(x, y, c); };
    box(put, x0, y0, x1 - x0, y1 - y0, C.b0);
    for (let r = Math.floor(y0 / 6); r * 6 < y1; r++) for (let c = Math.floor(x0 / 14) - 1; c * 14 < x1; c++) {
      const x = c * 14 + (r & 1 ? 7 : 0), y = r * 6, v = hash(r * 97 + c);
      box(clip, x, y, 13, 5, v > 0.8 ? C.b2 : C.b1);
      if (v > 0.45) box(clip, x, y, 9 + Math.floor(v * 4), 1, C.b2);
      if (v > 0.93) box(clip, x + 2, y + 1, 5, 2, C.b3);
    }
  }
  function streaks(put, x0, y0, x1, y1, n, a, b) { for (let i = 0; i < n; i++) box(put, x0 + Math.floor(hash(i + 900) * (x1 - x0)), y0 + Math.floor(hash(i + 990) * (y1 - y0)), 4 + Math.floor(hash(i + 950) * 12), 1, i & 1 ? a : b); }
  function club(put, x0, y0, x1, y1) {
    bricks(put, x0, y0, x1, 156);
    box(put, 222, y0, 7, -y0, C.ink); box(put, 223, y0, 5, -y0, C.c2); box(put, 224, y0, 1, -y0, C.c4); box(put, 227, y0, 1, -y0, C.c1);
    for (let y = -30; y > y0 - 4; y -= 52) { box(put, 221, y, 9, 4, C.ink); box(put, 222, y, 7, 2, C.c3); }
    if (y0 < 0) for (const x of [20, 90]) box(put, x, y0, 1, -y0, C.ink); // the sign's cables
    for (let y = 16; y < 88; y++) for (let x = -6; x < 0; x++) { const dy = Math.max(34 - y, 0, y - 69), m = Math.hypot(12 - x, dy); if (m < 18 && (x + y) & 1 && y % 6 !== 5) put(x, y, C.pinkX); } // pink light on the bricks
    box(put, x0, 156, x1 - x0, y1 - 156, C.b0); box(put, x0, 156, x1 - x0, 1, C.c3); box(put, x0, 157, x1 - x0, 2, C.b2);
    streaks(put, x0, 160, x1, y1, Math.round(((x1 - x0) * (y1 - 160)) / 90), C.b1, C.b2);
  }
  function rain(put, t, x0, y0, x1, y1) {
    const w = x1 - x0 + 60, h = y1 - y0 + 24;
    for (const [per, speed, len, c, tip, seed] of [[488, 8, 5, C.r1, 0, 1], [1320, 12, 8, C.r2, 0, 700], [3742, 16, 15, C.r2, C.r3, 1500]]) for (let i = 0, n = Math.round((w * h) / per); i < n; i++) {
      const y = ((Math.floor(hash(seed + i * 3) * h) + speed * t) % h) - 12, X = Math.floor(hash(seed + i * 3 + 1) * w), l = len + Math.floor(hash(seed + i * 3 + 2) * 4);
      for (let k = 0; k < l; k++) { const a = x0 + X - ((y + k + 12) >> 2), b = y0 + y + k; if (!inside(a, b)) put(a, b, tip && k > l - 3 ? tip : c); }
    }
  }
  // On narrow screens the club sign would be cut in half, so it hangs over his head instead.
  // take() lifts it off the drawn wall, flicker and all, and hang() puts it back higher up.
  const SW = 127, SH = 88, held = new Uint32Array(SW * SH);
  function take(L) {
    for (let y = 0; y < SH; y++) for (let x = 0; x < SW; x++) { const c = L.d[y * W + x]; held[y * SW + x] = x > 108 && c === C.ink ? C.b1 : c; }
    bricks((x, y, c) => L.px(x, y, c), 0, 0, SW, SH + 6);
    L.line([[0, 27], [108, 28], [122, 29], [128, 29]], C.ink); L.line([[0, 32], [108, 33], [130, 36]], C.ink);
  }
  function hang(put, x0, y0, top) {
    for (let y = 0; y < SH; y++) for (let x = 0; x < SW; x++) put(x0 + x, y0 + y, held[y * SW + x]);
    for (const x of [20, 90]) box(put, x0 + x, top, 1, y0 - top, C.ink);
  }

  // ---------- the castle ----------
  function stones(put, x0, y0, x1, y1) {
    box(put, x0, y0, x1 - x0, y1 - y0, C.s0);
    for (let r = Math.floor(y0 / 13); r * 13 < y1; r++) for (let x = x0 - (Math.abs(r * 11 + 3) % 5) * 5, n = 0; x < x1; n++) {
      const v = hash(2973 + r * 77 + n), w = 17 + Math.floor(v * 13), clip = (a, b, c) => { if (a >= x0 && a < x1 && b >= y0 && b < y1) put(a, b, c); };
      box(clip, x, r * 13, w - 1, 12, v > 0.7 ? C.s2 : C.s1); box(clip, x, r * 13, w - 3, 1, v > 0.4 ? C.s3 : C.s2); box(clip, x, r * 13, 1, 10, C.s2);
      if (v > 0.55) { box(clip, x + 5, r * 13 + 5, 6, 1, C.s0); box(clip, x + 9, r * 13 + 6, 4, 1, C.s0); }
      x += w;
    }
  }
  function castle(put, x0, y0, x1, y1, L) {
    box(put, 206, y0, x1 - 206, -y0, C.k0); for (let i = 0; i < (x1 - 206) * -y0 / 260; i++) put(208 + Math.floor(hash(i + 5) * (x1 - 208)), y0 + Math.floor(hash(i + 60) * -y0), i % 4 ? C.n1 : C.n3);
    stones(put, x0, y0, 203, 0); box(put, 203, y0, 1, -y0, C.s3); box(put, 204, y0, 2, -y0, C.ink);
    if (x0 < 0) stones(put, x0, 0, 0, H);
    for (let y = 0; y < H; y++) for (let x = W; x < x1; x++) put(x, y, L.d[y * W + Math.max(0, 2 * W - 1 - x)]);
    box(put, x0, H, x1 - x0, y1 - H, C.s1); box(put, x0, H, x1 - x0, 2, C.n1); streaks(put, x0, H + 4, x1, y1, Math.round(((x1 - x0) * Math.max(0, y1 - H)) / 90), C.s2, C.s3);
  }
  function snow(put, t, x0, y0, x1, y1) {
    const w = x1 - x0, h = y1 - y0 + 6;
    for (const [per, speed, size, c, seed] of [[340, 2, 1, C.n1, 1], [720, 4, 1, C.n3, 900], [1440, 4, 2, C.n2, 1700]]) for (let i = 0, n = Math.round((w * h) / per); i < n; i++) {
      const y = y0 + ((Math.floor(hash(seed + i * 3) * h) + speed * t) % h), x = x0 + ((Math.floor(hash(seed + i * 3 + 1) * w) + ((t + i * 7) >> 3)) % w);
      for (let j = 0; j < size; j++) for (let k = 0; k < size; k++) if (!inside(x + k, y + j)) put(x + k, y + j, c);
    }
  }
  root.Street = { club: { around: club, weather: rain, sign: { take, hang, w: SW, h: SH } }, castle: { around: castle, weather: snow }, cave: root.Dragon.street, hall: root.Cat.street, kitchen: root.Grandma.street, road: root.Officer.street };
})(typeof window === "undefined" ? globalThis : window);
