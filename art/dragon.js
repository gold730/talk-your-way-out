// Level 3: the Dragon, curled around his gold in a cave, with his tail across the only way out.
// Drawn on a 320x180 grid. x is measured from the middle of his face.
(function (root) {
  const { W, H, Layer, rgb, hash } = root.Pixel;
  const LOOP = 96, DROP = 10;
  const P = {};
  Object.entries({
    ink: "#0d0814", v0: "#1c0610", v1: "#3d0b18", v2: "#6b1420", v3: "#9c2226", v4: "#cc3d2c", v5: "#f0784a", t1: "#1d4a5c", t2: "#2f7f82", t3: "#6fc4a8",
    e0: "#3a0f22", e1: "#7d2130", e2: "#c43d28", e3: "#ff6a2b", e4: "#ffa53a", e5: "#ffd76a", e6: "#fff3bf",
    h0: "#0e0a13", h1: "#1f1a25", h2: "#342c39", h3: "#574b57", h4: "#94858a", f1: "#a5745f", f3: "#d9ae7a", f4: "#ffe9b8",
    m0: "#130b15", m1: "#24141f", m2: "#40202b", m3: "#7d2f35",
    k0: "#0f0a1a", k1: "#17102a", k2: "#211838", k3: "#2e2249", k4: "#40305c", w1: "#4a2838", w2: "#74403c", w3: "#a5623f",
    g0: "#4a2430", g1: "#7e4530", g2: "#bd7a2f", g3: "#e8a93d", g4: "#ffd76a", g5: "#fff3bf",
    sky: "#6fc6dc", skyL: "#b9ecea", skyH: "#fff6d8", hill: "#3f8f8c", hillD: "#28666f",
    b0: "#4a2328", b1: "#7a3f2e", b2: "#9c5636", b3: "#c98149",
    ruby: "#d8345c", rubyL: "#ff8fa0", emer: "#2fa37c", emerL: "#8ff0c0", cup: "#dfe9f2", cupD: "#8ba4c8", cupB: "#3f6fd0", smoke: "#b9adb4", smokeD: "#75687a", red: "#a3263f", redL: "#d9485a", redD: "#5f1530",
  }).forEach(([k, v]) => (P[k] = rgb(v)));
  const flip = (p) => p.map(([x, y]) => [-x, y]), mir = (p) => p.concat(flip(p).reverse());
  const side = (s, p) => (s < 0 ? flip(p) : p);

  // ---------- the cave ----------
  // Rock and gold are worked out from the position alone, so they carry on past the edges of the scene.
  const CW = 30, CH = 21;
  function rock(x, y) {
    const cx = Math.floor(x / CW), cy = Math.floor(y / CH); let a = 1e9, b = 1e9, id = 0, dx = 0, dy = 0;
    for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) {
      const n = (cy + j + 50) * 977 + (cx + i + 50) * 13, px = (cx + i + 0.15 + hash(n) * 0.7) * CW, py = (cy + j + 0.15 + hash(n + 5) * 0.7) * CH, d = Math.abs(x - px) * 0.75 + Math.abs(y - py) * 1.1;
      if (d < a) { b = a; a = d; id = n; dx = x - px; dy = y - py; } else if (d < b) b = d;
    }
    if (b - a < 1.6) return P.k0;
    const low = y > 62 + hash(id + 3) * 34, far = y < 26 ? 1 : 0, face = dy + dx * 0.4;
    if (low && face > 4) return y > 104 ? ((x + y) & 1 ? P.w2 : P.w1) : P.w1; // the gold lights the rock from underneath
    return [P.k1, P.k2, P.k3][Math.max(0, (hash(id + 9) > 0.5 ? 1 : 0) + (face < -4 ? 1 : 0) - far)];
  }
  const pile = (x) => Math.round(143 + Math.sin(x / 23) * 4 + Math.sin(x / 9 + 1) * 2 - 38 * Math.exp(-(((x - 262) / 44) ** 2)) - 22 * Math.exp(-(((x + 52) / 34) ** 2)) - 26 * Math.exp(-(((x - 372) / 50) ** 2)));
  function gold(x, y) {
    const deep = y - pile(x), c = Math.floor(x / 7), Y = y + Math.floor(hash(c + 40) * 5), r = Math.floor(Y / 5), lx = x - c * 7, ly = Y - r * 5, v = hash(r * 313 + c + 700);
    const t = (deep < 4 ? 3 : deep < 16 ? 2 : 1) + (v > 0.7 ? 1 : v < 0.2 ? -1 : 0), tones = [P.g0, P.g1, P.g2, P.g3, P.g4, P.g5], tone = (n) => tones[Math.max(0, Math.min(5, n))], edge = lx === 0 || lx === 6;
    if (ly === 4 || (edge && (ly === 0 || ly === 3))) return tone(t - 2);
    if (v > 0.984) return ly === 0 ? P.rubyL : P.ruby; if (v < 0.014) return ly === 0 ? P.emerL : P.emer;
    return ly === 0 || lx === 0 ? tone(t + 1) : lx > 4 || ly === 3 ? tone(t - 1) : ly === 2 && lx > 1 && lx < 5 ? tone(t - (v > 0.45 ? 1 : 0)) : tone(t);
  }
  const spike = (i) => ({ x: i * 19 + Math.floor(hash(i + 600) * 12), l: 8 + Math.floor(hash(i + 640) ** 2 * 34), w: 4 + Math.floor(hash(i + 660) * 5) });
  function hanging(put, x0, y0, x1) { // stone teeth along the roof
    for (let i = Math.floor(x0 / 19) - 1; i * 19 < x1 + 20; i++) {
      const s = spike(i); for (let y = Math.max(y0, 0); y < s.l; y++) { const half = Math.max(0, Math.round(s.w * (1 - y / s.l))); for (let x = -half - 1; x <= half + 1; x++) put(s.x + x, y, Math.abs(x) > half ? P.k0 : x < -half / 3 ? P.k4 : x < half / 2 ? P.k3 : P.k2); }
    }
  }
  // Everything past the edges, for windows wider or taller than the scene. Above it is the solid roof the teeth hang from.
  const ROOF = new Map([[P.k3, P.k2], [P.k2, P.k1]]);
  function roof(x, y) { const lip = 3 + Math.floor(hash(Math.floor(x / 5) + 900) * 3); return y >= -lip ? (y === -lip ? P.k0 : y > -3 ? P.k3 : P.k4) : ((c) => ROOF.get(c) || c)(rock(x, y)); }
  function around(put, x0, y0, x1, y1) {
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) if (x < 0 || y < 0 || x >= W || y >= H) put(x, y, y < 0 ? roof(x, y) : y >= pile(x) ? gold(x, y) : rock(x, y));
    hanging((x, y, c) => { if (x < 0 || y < 0 || x >= W) put(x, y, c); }, x0, y0, x1); chest((x, y, c) => { if (x < 0) put(x, y, c); });
  }

  // An old chest, tipped over and half sunk in the coins. It sits just past the left edge, so wide screens see it.
  const CHEST = (() => {
    const flat = new Layer(), L = new Layer(), r = (x, y, w, h, c) => flat.rect(x, y, w, h, c);
    // drawn straight first: the lid thrown back, then the gold, then the box
    flat.poly([[5, 11], [7, 5], [11, 2], [31, 2], [35, 5], [37, 11], [38, 17], [4, 17]], P.ink); flat.poly([[7, 11], [9, 6], [12, 4], [30, 4], [33, 6], [35, 11], [36, 15], [6, 15]], P.b1); flat.poly([[9, 6], [12, 4], [30, 4], [33, 6], [34, 8], [8, 8]], P.b2); r(12, 4, 18, 1, P.b3); r(7, 11, 29, 1, P.b0);
    for (const x of [10, 29]) { r(x - 1, 3, 5, 13, P.ink); r(x, 4, 3, 12, P.g2); r(x, 4, 1, 12, P.g4); }
    r(4, 15, 34, 5, P.ink); flat.poly([[6, 20], [7, 16], [11, 13], [16, 14], [20, 11], [26, 13], [30, 12], [35, 16], [36, 20]], P.g1); flat.poly([[7, 20], [8, 16], [12, 14], [16, 15], [20, 12], [25, 14], [30, 13], [34, 17], [35, 20]], P.g3);
    for (const [x, y] of [[9, 16], [14, 15], [19, 13], [24, 15], [29, 14], [32, 17], [17, 17], [12, 18], [26, 18]]) { r(x, y, 4, 1, P.g5); r(x, y + 1, 4, 1, P.g4); r(x, y + 2, 4, 1, P.g2); } r(21, 15, 3, 2, P.ruby); r(21, 15, 2, 1, P.rubyL); r(8, 18, 3, 1, P.emerL); r(8, 19, 3, 1, P.emer);
    r(2, 19, 38, 19, P.ink); r(4, 21, 34, 16, P.b1); r(4, 21, 34, 2, P.b3); r(4, 23, 34, 3, P.b2); for (const y of [27, 32]) r(4, y, 34, 1, P.b0); r(35, 23, 3, 14, P.b0);
    for (const x of [8, 30]) { r(x - 1, 20, 6, 17, P.ink); r(x, 20, 4, 17, P.g2); r(x, 20, 1, 17, P.g4); r(x, 20, 4, 1, P.g5); for (const y of [23, 29]) r(x + 1, y, 2, 1, P.g0); }
    r(17, 19, 9, 10, P.ink); r(18, 20, 7, 8, P.g3); r(18, 20, 7, 1, P.g5); r(18, 20, 1, 8, P.g4); r(24, 21, 1, 7, P.g1); r(21, 22, 2, 2, P.ink); r(21, 24, 1, 2, P.ink); // the lock
    // then tipped over, a whole pixel at a time, so the lines stay clean
    for (let y = 0; y < 40; y++) for (let x = 0; x < 42; x++) { const c = flat.d[y * W + x], v = y + Math.round((x - 21) * 0.24), u = x + Math.round((20 - v) * 0.2); if (c) L.px(u + 20, v + 96, c); }
    return L;
  })();
  function chest(put) { for (let y = 90; y < 150; y++) for (let x = -60; x < 40; x++) { const c = CHEST.d[y * W + x + 60]; if (c && y < pile(x) + 2 + Math.floor(hash((x >> 2) + 70) * 4)) put(x, y, c); } }

  const CUP = [ // the one thing in here that isn't treasure
    ".....KKKKKKKK....", "....KWWWWWWKK....", "....KDDDDDDDKKK..", "....KWWWWWWDK.K..", "....KWBWBWBDK.K..", "....KWWBWBWDKK...", ".....KWWWWDK.....", "....KKKKKKKKK....", "..KKRRRRRRRRRKK..", ".KRLLLRRRRRRRRRK.", "GKRRRRRRRRRRRDDKG", ".KKRDDDDDDDDDDKK.", "...KKKKKKKKKKK...",
  ];
  const CROWN = ["G..G..G..G", "GG.GG.GG.G", "GLGGLGGLGD", "GLGRGGRGGD", "GGGGGGGGDD", "KKKKKKKKKK"];
  function cave() {
    const L = new Layer();
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) L.px(x, y, rock(x, y));
    // the way out: a ragged hole with a morning behind it
    const hole = [[6, 180], [4, 120], [8, 84], [6, 62], [16, 44], [30, 34], [44, 37], [56, 50], [61, 72], [59, 96], [65, 126], [64, 180]], grow = (p, n) => p.map(([x, y]) => [x + (x < 34 ? -n : n), y < 60 ? y - n : y]);
    L.poly(grow(hole, 4), P.k0); L.poly(grow(hole, 3), P.k4); L.poly(grow(hole, 1), P.k0); L.poly(hole, P.sky);
    const S = [P.sky, P.skyL, P.skyH, P.hill, P.hillD];
    L.poly([[0, 78], [70, 78], [70, 180], [0, 180]], P.skyL, { clip: S }); for (let x = 0; x < 70; x++) for (let j = 1; j < 6; j++) if ((x + j) & 1) L.px(x, 78 - j, P.skyL, S);
    for (let y = -11; y <= 11; y++) for (let x = -11; x <= 11; x++) if (x * x + y * y < 125) L.px(40 + x, 70 + y, P.skyH, S);
    for (const [x, y, w] of [[12, 58, 15], [15, 56, 8], [40, 88, 18], [44, 86, 8]]) L.rect(x, y, w, 2, P.skyH, S);
    L.poly([[0, 116], [14, 102], [28, 110], [44, 98], [70, 114], [70, 180], [0, 180]], P.hill, { clip: S }); L.poly([[0, 130], [24, 120], [50, 126], [70, 118], [70, 180], [0, 180]], P.hillD, { clip: S });
    hanging((x, y, c) => L.px(x, y, c), 0, 0, W);
    // teal crystals, which light his other side
    for (const [x, y, h, lean] of [[299, 74, 22, 5], [291, 78, 14, -4], [307, 80, 13, 7]]) { L.poly([[x - 4, y], [x + lean - 2, y - h], [x + lean + 1, y - h], [x + 4, y]], P.ink); L.poly([[x - 3, y], [x + lean - 1, y - h + 2], [x + 3, y]], P.t2); L.poly([[x - 3, y], [x + lean - 1, y - h + 2], [x, y]], P.t3); L.line([[x - 5, y], [x + 5, y]], P.k0); }
    for (let x = 0; x < W; x++) for (let y = pile(x); y < H; y++) L.px(x, y, y === pile(x) - 0 && hash(x) > 0.6 ? P.g5 : gold(x, y));
    for (let x = 0; x < W; x++) for (let j = 1; j < 9; j++) if ((x + j) % (j < 4 ? 2 : 4) === 0 && (x < 2 || x > 66)) L.px(x, pile(x) - j, j < 4 ? P.w3 : P.w2); // glow off the coins
    chest((x, y, c) => { if (x >= 0) L.px(x, y, c); });
    // things he took off people
    L.poly([[284, 116], [287, 116], [280, 62], [277, 62]], P.ink); L.poly([[284, 116], [286, 116], [279, 63], [278, 63]], P.cupD); L.line([[278, 70], [284, 112]], P.cup); L.line([[271, 74], [287, 71]], P.g4); L.line([[271, 75], [287, 72]], P.g2); L.rect(277, 58, 3, 4, P.ruby);
    L.stamp(240, 105, CROWN, { G: P.g4, L: P.g5, D: P.g2, R: P.ruby, K: P.ink });
    L.poly([[222, 112], [234, 112], [231, 121], [229, 122], [229, 128], [233, 130], [223, 130], [227, 128], [227, 122], [225, 121]], P.g3); L.line([[223, 113], [226, 121]], P.g5); L.rect(222, 111, 12, 1, P.g5); L.rect(231, 114, 1, 6, P.g1);
    // the ledge with the teacup on it, kept well away from the gold
    L.poly([[68, 92], [97, 92], [99, 97], [92, 104], [86, 116], [78, 112], [70, 102]], P.k0); L.poly([[69, 93], [96, 93], [97, 96], [91, 102], [85, 112], [79, 109], [72, 101]], P.k3); L.poly([[69, 93], [96, 93], [96, 95], [70, 95]], P.k4); L.poly([[80, 98], [92, 98], [85, 112], [81, 109]], P.w1);
    L.stamp(74, 80, CUP, { K: P.ink, W: P.cup, D: P.cupD, B: P.cupB, R: P.red, L: P.redL, G: P.g4 }); L.px(80, 80, P.ink); L.px(80, 81, P.ink); // the chip in the rim
    return L;
  }
  const CAVE = cave();
  // While he breathes fire the cave around him lights up, breaking up before the edges of the scene
  const HOT = (() => { const L = new Layer().clear(); L.over(CAVE); L.swap([P.k0, P.k1, P.k2, P.k3, P.k4, P.w1, P.w2, P.g0, P.g1, P.g2], [P.e0, P.w1, P.w1, P.w2, P.w3, P.w2, P.w3, P.g1, P.g2, P.g3]); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const far = Math.hypot((x - 160) / 155, (y - 108) / 112); if (far > 0.97 || (far > 0.86 && (y & 1 || (x + (y >> 1)) & 1)) || (far > 0.72 && (x + y) & 1)) L.px(x, y, CAVE.at(x, y)); } return L; })();

  // ---------- his tail, laid across the way out ----------
  const TAIL = (() => {
    const key = [[118, 176], [92, 158], [62, 133], [34, 129], [18, 114], [23, 100], [41, 95], [57, 86], [55, 73], [42, 67], [30, 67]], pts = [], at = (i) => key[Math.max(0, Math.min(key.length - 1, i))];
    for (let i = 0; i + 1 < key.length; i++) for (let k = 0; k < 14; k++) { const t = k / 14, q = [0, 1].map((n) => { const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)].map((p) => p[n]); return 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t); }); pts.push(q); }
    return pts;
  })();
  function tail(L, open, wag) {
    L.clear(); const n = TAIL.length, end = Math.max(0, n - open * 5); if (end < 8) return; // it slides back the way it came
    const SPADE = 15, spot = (i) => { const [x, y] = TAIL[i], late = Math.max(0, i - end + 30) / 30; return [Math.round(x), Math.round(y - late * late * wag)]; }, fat = (i) => 2 + 10 * Math.min(1, (end - i) / n + 0.05);
    const disc = (cx, cy, r, c, lo = -99) => { cy = Math.round(cy); for (let y = -Math.ceil(r); y <= r; y++) for (let x = -Math.ceil(r); x <= r; x++) if (x * x + y * y <= r * r && y - x * 0.3 > lo) L.px(cx + x, cy + y, c); };
    const each = (fn) => { for (let i = 0; i < end; i++) { const [x, y] = spot(i); fn(x, y, fat(i), i); } };
    each((x, y, r, i) => { if (i % 9 === 4 && i < end - 8) { const h = Math.round(r) + 6; L.poly([[x - 5, y - r + 3], [x + 1, y - h - 1], [x + 5, y - r + 3]], P.ink); L.poly([[x - 3, y - r + 3], [x + 1, y - h + 1], [x + 3, y - r + 3]], P.m2); } disc(x, y, r + 1, P.ink); });
    each((x, y, r) => disc(x, y, r, P.v2)); each((x, y, r) => disc(x, y - r * 0.2, r * 0.75, P.v3)); each((x, y, r) => disc(x, y - r * 0.5, r * 0.36, P.v4)); each((x, y, r) => disc(x, y, r, P.h2, r * 0.6));
    for (let i = 3; i < end - 9; i += 5) { const [x, y] = spot(i), r = fat(i); L.line([[x - 1, y - Math.round(r * 0.5)], [x + 1, y], [x - 1, y + Math.round(r * 0.5)]], P.v1); L.px(x - 2, y - Math.round(r * 0.5), P.v5); }
    // the spade on the end: same skin as the tail at its neck, turning to the red of his wings
    const [tx, ty] = spot(end - 1), [bx, by] = spot(Math.max(0, end - 7)), a = Math.atan2(ty - by, tx - bx), turn = (p) => p.map(([u, v]) => [Math.round(tx + u * Math.cos(a) - v * Math.sin(a)), Math.round(ty + u * Math.sin(a) + v * Math.cos(a))]);
    const up = Math.cos(a) < 0 ? 1 : -1, half = (k) => [[-3, 0], [-3, 3 * k], [-6, 7 * k], [-7, 10 * k], [-1, 9 * k], [6, 6 * k], [12, 3 * k], [SPADE + 3, 0]];
    const whole = half(1).concat(half(-1).reverse()); for (const [i, k] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) L.poly(turn(whole).map(([x, y]) => [x + i, y + k]), P.ink);
    L.poly(turn(half(up)), P.m2); L.poly(turn(half(-up)), P.m1); L.poly(turn([[0, 4 * up], [-5, 9 * up], [0, 8 * up], [6, 5 * up], [12, 2 * up], [5, 3 * up]]), P.m3); // lit from above
    L.poly(turn([[-6, -2], [-6, 2], [3, 2], [9, 0], [3, -2]]), P.v3); L.line(turn([[-5, up], [3, up], [9, 0]]), P.v4); L.line(turn([[9, 0], [SPADE + 1, 0]]), P.m3); // the bone running through it
  }

  // ---------- body ----------
  function body(L, breath) {
    L.clear(); L.ox = 160; L.oy = DROP - breath;
    // folded wings behind the shoulders
    for (const s of [-1, 1]) {
      L.poly(side(s, [[34, 118], [58, 100], [82, 104], [96, 124], [104, 176], [30, 180]]), P.v0); L.poly(side(s, [[40, 122], [59, 104], [80, 108], [92, 126], [98, 176], [40, 180]]), s < 0 ? P.m1 : P.m0);
      for (const [x, y] of [[66, 176], [82, 176], [95, 170]]) L.line(side(s, [[58, 104], [x, y]]), P.ink);
      L.poly(side(s, [[38, 122], [57, 100], [61, 101], [82, 105], [95, 124], [90, 122], [79, 110], [60, 107], [44, 126]]), s < 0 ? P.v4 : P.v2); L.poly(side(s, [[56, 101], [59, 92], [62, 101]]), P.h3);
    }
    L.poly(mir([[0, 84], [30, 88], [38, 108], [58, 124], [70, 150], [72, 190], [0, 190]]), P.v2);
    L.poly([[-30, 88], [-38, 108], [-58, 124], [-70, 150], [-72, 190], [-44, 190], [-36, 130], [-22, 100]], P.v3); L.poly([[30, 88], [38, 108], [58, 124], [70, 150], [72, 190], [50, 190], [42, 134], [26, 104]], P.v1);
    scales(L, -74, 88, 148, 96, [P.v1, P.v2, P.v3]);
    for (let i = 0; i < 9; i++) { const y = 104 + i * 9, w = 17 + i * 2; L.poly(mir([[0, y + 3], [w, y - 1], [w + 2, y + 6], [0, y + 11]]), P.ink); L.poly(mir([[0, y + 4], [w - 1, y], [w, y + 5], [0, y + 9]]), P.h1); L.poly([[0, y + 4], [-w + 1, y], [-w, y + 5], [-6, y + 8]], P.h2); L.line([[-w + 2, y + 1], [-3, y + 4]], P.h3); }
    L.rim(-1, 100, 180, P.e3, 0, 1); L.rim(1, 100, 180, P.t2, 0, 1);
  }
  // Overlapping scales, drawn as small dark cups with a lit lip. Only on skin of the given colours.
  function scales(L, x0, y0, w, h, on) {
    const dark = new Map([[P.v0, P.ink], [P.v1, P.v0], [P.v2, P.v1], [P.v3, P.v2], [P.v4, P.v3]]), lit = new Map([[P.v1, P.v2], [P.v2, P.v3], [P.v3, P.v4], [P.v4, P.v5]]), src = L.d.slice(), get = (x, y) => { const X = x + L.ox, Y = y + L.oy; return X < 0 || Y < 0 || X >= W || Y >= H ? 0 : src[Y * W + X]; };
    for (let r = 0; r * 5 < h; r++) for (let c = 0; c * 8 < w; c++) {
      const x = x0 + c * 8 + (r & 1 ? 4 : 0), y = y0 + r * 5;
      for (const [i, j] of [[-3, 0], [-3, 1], [-2, 2], [-1, 3], [0, 3], [1, 3], [2, 2], [3, 1], [3, 0]]) { const p = get(x + i, y + j); if (on.includes(p)) L.px(x + i, y + j, dark.get(p)); }
      if (hash(r * 57 + c + 9) > 0.35) for (const [i, j] of [[-2, 0], [-2, 1], [-1, 2]]) { const p = get(x + i, y + j); if (on.includes(p) && lit.has(p)) L.px(x + i, y + j, lit.get(p)); }
    }
  }

  // ---------- head ----------
  function frill(L, s, fl) { // the webbed fan beside each cheek. It opens when he's cross.
    const f = (p) => side(s, p), tips = [[60 + fl, 30 - fl], [70 + fl, 48 - (fl >> 1)], [68 + fl, 68], [54 + fl, 84 + (fl >> 1)]], roots = [[32, 42], [34, 52], [34, 64], [30, 74]], dip = [[58 + (fl >> 1), 42 - (fl >> 1)], [60 + (fl >> 1), 58], [54 + (fl >> 1), 73]];
    const web = [[30, 36], tips[0], dip[0], tips[1], dip[1], tips[2], dip[2], tips[3], [28, 86]];
    L.poly(f(web), P.m0); L.poly(f([[30, 40], [48, 40], dip[0], [52, 56], dip[1], [48, 66], dip[2], [44, 78], [28, 84]]), s < 0 ? P.m2 : P.m1, { clip: [P.m0] }); L.poly(f([[30, 44], [44, 48], [46, 60], [42, 70], [30, 80]]), s < 0 ? P.m1 : P.m0, { clip: [P.m1, P.m2] });
    tips.forEach((t, i) => { const [x, y] = roots[i]; L.poly(f([[x, y - 3], t, [x, y + 3]]), P.ink); L.poly(f([[x, y - 2], t, [x, y + 1]]), s < 0 ? P.v4 : P.v2); L.line(f([[x, y - 1], [Math.round((x + t[0]) / 2), Math.round((y + t[1]) / 2) - 1]]), s < 0 ? P.v5 : P.v3); });
  }
  function horn(L, s) {
    const f = (p) => side(s, p), A = s < 0;
    L.poly(f([[12, 22], [18, 13], [32, 9], [45, 6], [54, -1], [59, -10], [64, -9], [65, 2], [59, 15], [47, 24], [36, 28], [28, 34]]), P.ink);
    L.poly(f([[14, 22], [20, 14], [33, 11], [46, 8], [55, 1], [60, -8], [63, -8], [63, 2], [57, 13], [46, 22], [35, 26], [27, 32]]), A ? P.h2 : P.h1);
    L.poly(f([[16, 21], [21, 15], [33, 12], [46, 9], [56, 1], [61, -8], [61, -2], [56, 7], [47, 14], [34, 17], [22, 21]]), A ? P.h3 : P.h2); if (A) L.line(f([[21, 16], [33, 13], [46, 10], [55, 3]]), P.h4);
    L.poly(f([[27, 31], [35, 25], [46, 21], [57, 12], [62, 3], [60, 13], [47, 23], [36, 27]]), A ? P.h1 : P.h0);
    for (const [x, y, u, v] of [[24, 14, 28, 27], [31, 12, 35, 25], [38, 10, 43, 22], [45, 8, 50, 18], [51, 5, 57, 12], [56, 0, 62, 5]]) L.line(f([[x, y], [u, v]]), A ? P.h1 : P.h0);
  }
  // Slit eyes, slanted so he always looks like he's deciding something
  function eye(L, s, a) {
    const A = s < 0, wide = a.angry ? 0.95 : 1;
    const lid = (i) => Math.round(-i * 0.26), up = (i) => lid(i) - Math.round((1 - ((i - 10) / 11) ** 2) * 6 * a.open * wide), lo = (i) => lid(i) + Math.round((1 - ((i - 10) / 11) ** 2) * 5 * a.open);
    L.oy += 57;
    for (let i = -2; i <= 22; i++) { const e = Math.max(0, Math.min(20, i)); L.rect(s * (10 + i), up(e) - 3, 1, lo(e) - up(e) + 6, P.ink); }
    for (let i = 0; i <= 20; i++) for (let y = up(i), b = lo(i); y <= b; y++) {
      const dx = s * (i - 10) - a.look * 3, dy = y - lid(10), d = Math.hypot(dx * 0.9, dy * 1.1);
      let c = d < 3 ? P.e6 : d < 5 ? P.e5 : d < 7.5 ? P.e4 : d < 9 ? P.e3 : P.e2; if (a.angry && d >= 3) c = d < 6 ? P.e6 : d < 9 ? P.e5 : P.e3;
      if (Math.abs(dx) <= (a.slit && Math.abs(dy) < 4 ? 1 : 0)) c = P.ink; else if (y === up(i)) c = d < 7 ? P.e3 : P.e1;
      L.px(s * (10 + i), y, c);
    }
    if (a.open > 0.7) { L.rect(s * 20 + a.look * 3 - 4, lid(10) - 3, 2, 2, P.e6); for (let i = 3; i < 19; i++) L.px(s * (10 + i), lo(i) + 2, A ? P.v5 : P.t2); }
    if (a.open < 0.2) L.line([[s * 10, lid(0) + 1], [s * 20, lid(10) + 1], [s * 30, lid(20) + 1]], A ? P.v4 : P.v2);
    L.oy -= 57;
  }
  function brow(L, s, lift, inn) {
    const f = (p) => side(s, p.map(([x, y]) => [x, y - lift + (x < 16 ? inn : 0)])), A = s < 0;
    L.poly(f([[4, 57], [6, 47], [15, 42], [24, 36], [32, 28], [35, 35], [42, 32], [40, 44], [36, 48], [24, 48], [14, 52]]), P.ink);
    L.poly(f([[6, 54], [8, 48], [16, 43], [25, 38], [31, 31], [33, 38], [40, 35], [38, 43], [34, 46], [24, 46], [13, 50]]), A ? P.v4 : P.v2);
    L.poly(f([[8, 49], [16, 44], [25, 39], [31, 32], [31, 38], [24, 42], [15, 46]]), A ? P.v5 : P.v3); L.line(f([[7, 53], [13, 49], [24, 45], [34, 45]]), A ? P.v2 : P.v1); if (A) L.line(f([[10, 47], [16, 43], [25, 38]]), P.h3); else L.line(f([[25, 38], [31, 32]]), P.t3);
  }
  function fire(L, t, calm) { // jets from both corners of his mouth, curling up past his cheeks
    const big = t < 3 ? 0.5 + t * 0.25 : t < 16 ? 1 + (calm ? 0 : ((t >> 1) & 1) * 0.1) : Math.max(0, 1 - (t - 15) * 0.16); if (big <= 0.1) return;
    for (const s of [-1, 1]) {
      const wob = (i) => (calm ? 0 : Math.round((hash((t >> 1) * 31 + i * 7 + (s > 0 ? 100 : 0)) - 0.5) * 9)), root_ = [20, 100], at = (p, k) => side(s, p.map(([x, y], i) => [Math.round(root_[0] + (x - root_[0]) * big * k + (y < 70 ? wob(i) : 0)), Math.round(root_[1] + (y - root_[1]) * big * k + (y < 70 ? wob(i + 9) : 0))]));
      const jet = [[10, 97], [30, 95], [46, 88], [55, 76], [54, 62], [51, 52], [64, 62], [69, 72], [75, 58], [73, 40], [70, 30], [84, 44], [89, 60], [90, 72], [98, 64], [99, 54], [106, 68], [104, 84], [96, 98], [82, 108], [62, 113], [42, 114], [22, 110], [8, 105]];
      L.poly(at(jet, 1.04), P.e1); L.poly(at(jet, 0.96), P.e3); L.poly(at(jet, 0.74), P.e4); L.poly(at(jet, 0.52), P.e5); L.poly(at(jet, 0.3), P.e6);
      if (!calm) for (let i = 0; i < 12; i++) { const k = (t * 3 + i * 5) % 34; L.rect(s * (62 + Math.floor(hash(i + 20) * 40)), 96 - k * 2 - Math.floor(hash(i + 50) * 20), k < 14 ? 2 : 1, k < 14 ? 2 : 1, k < 12 ? P.e5 : k < 24 ? P.e3 : P.e2); }
    }
  }

  function head(L, a) {
    L.clear(); L.ox = 160; L.oy = DROP;
    frill(L, 1, a.flare); frill(L, -1, a.flare); horn(L, 1); horn(L, -1);
    // the inside of his mouth, then the lower jaw hanging under it
    const j = a.jaw - 6, hot = a.angry || a.glow;
    L.poly(mir([[0, 90], [25, 88], [25, 100 + j], [0, 106 + j]]), P.ink); if (a.jaw) { L.poly(mir([[0, 95], [21, 94], [20, 98 + j], [0, 103 + j]]), hot ? P.e2 : P.m0); L.poly(mir([[0, 97 + (j >> 1)], [10, 98 + (j >> 1)], [15, 101 + j], [0, 104 + j]]), hot ? P.e5 : P.m2); if (hot) L.poly(mir([[0, 95], [13, 95], [10, 99 + j], [0, 101 + j]]), P.e6); }
    L.poly(mir([[0, 102 + j], [14, 101 + j], [24, 94 + j], [29, 86], [31, 92 + (j >> 1)], [27, 104 + j], [17, 113 + j], [6, 117 + j], [0, 117 + j]]), P.ink);
    L.poly(mir([[0, 104 + j], [14, 103 + j], [25, 96 + j], [29, 92 + (j >> 1)], [25, 103 + j], [16, 111 + j], [6, 115 + j], [0, 115 + j]]), P.v2); L.poly([[0, 104 + j], [-14, 103 + j], [-25, 96 + j], [-28, 94 + (j >> 1)], [-23, 102 + j], [-13, 107 + j], [0, 109 + j]], P.v4); L.poly([[2, 111 + j], [16, 106 + j], [25, 100 + j], [16, 111 + j], [6, 115 + j]], P.v1);
    for (const [x, h] of [[-19, 6], [-9, 7], [7, 7], [17, 6]]) { L.poly([[x - 1, 108 + j], [x + 4, 108 + j], [x + 2, 110 + h + j]], P.ink); L.poly([[x, 109 + j], [x + 3, 109 + j], [x + 2, 109 + h + j]], x < 0 ? P.h3 : P.h1); } // chin spikes
    if (a.jaw) for (const x of [-17, -7, 5, 15]) L.poly([[x, 103 + j - (Math.abs(x) >> 3)], [x + 3, 103 + j - (Math.abs(x) >> 3)], [x + 1, 97 + j - (Math.abs(x) >> 3)]], P.f4);
    // skull
    const skull = [[0, 15], [12, 17], [26, 24], [36, 35], [40, 48], [39, 62], [33, 72], [31, 84], [30, 91], [24, 96], [0, 97]];
    L.poly(mir(skull.map(([x, y], i) => [x + (i > 1 && i < 9 ? 1 : 0), y - (i < 3 ? 1 : 0)])), P.ink); L.poly(mir(skull), P.v3);
    L.poly([[14, 18], [26, 24], [36, 35], [40, 48], [39, 62], [33, 72], [31, 84], [28, 92], [24, 74], [28, 56], [22, 36]], P.v2); L.poly([[30, 32], [36, 35], [40, 48], [39, 62], [33, 72], [31, 84], [28, 80], [33, 60], [35, 46]], P.v1);
    L.poly([[-12, 18], [-26, 24], [-35, 35], [-39, 48], [-38, 60], [-34, 50], [-28, 34], [-16, 24]], P.v4); L.poly([[-38, 60], [-33, 71], [-31, 84], [-27, 80], [-28, 70], [-32, 62]], P.v4);
    scales(L, -40, 18, 80, 76, [P.v1, P.v2, P.v3, P.v4]);
    // plates down the middle of his forehead
    for (const [y, w, h] of [[18, 6, 11], [28, 7, 12], [39, 6, 12]]) { L.poly([[0, y - 5], [w + 1, y], [w - 2, y + h], [0, y + h + 2], [-w + 2, y + h], [-w - 1, y]], P.ink); L.poly([[0, y - 3], [-w, y + 1], [-w + 3, y + h - 1], [0, y + h]], P.h3); L.poly([[0, y - 3], [w, y + 1], [w - 3, y + h - 1], [0, y + h]], P.h1); L.line([[-1, y - 2], [-w + 1, y + 1]], P.h4); }
    // muzzle: narrow between the eyes, wide at the nose
    L.poly([[-6, 52], [6, 52], [11, 64], [22, 74], [28, 84], [27, 94], [18, 99], [6, 97], [0, 99], [-6, 97], [-18, 99], [-27, 94], [-28, 84], [-22, 74], [-11, 64]], P.ink);
    L.poly([[-5, 52], [5, 52], [10, 65], [21, 75], [26, 85], [25, 93], [17, 97], [6, 95], [0, 97], [-6, 95], [-17, 97], [-25, 93], [-26, 85], [-21, 75], [-10, 65]], P.v3);
    L.poly([[1, 52], [5, 52], [10, 65], [21, 75], [26, 85], [25, 93], [17, 97], [6, 95], [1, 97], [4, 84], [2, 70]], P.v2); L.poly([[16, 78], [22, 78], [26, 86], [25, 93], [17, 97], [9, 95], [18, 90]], P.v1);
    scales(L, -26, 66, 52, 24, [P.v2, P.v3]);
    L.poly([[-4, 53], [0, 53], [0, 72], [-5, 78], [-14, 75], [-20, 77], [-10, 66]], P.v4); L.poly([[-3, 55], [-1, 55], [-1, 68], [-6, 71]], P.v5); L.line([[-9, 68], [-19, 77]], P.v5);
    for (const [y, w] of [[57, 3], [64, 4], [71, 5]]) { L.line([[-w, y], [0, y + 2], [w, y]], P.v1); L.line([[-w, y + 1], [-1, y + 3]], P.v5); }
    // nostrils, wide and warm inside
    for (const s of [-1, 1]) { const A = s < 0, f = (p) => side(s, p); L.poly(f([[6, 84], [9, 77], [16, 75], [21, 79], [19, 86], [12, 88]]), A ? P.v4 : P.v2); L.line(f([[8, 79], [11, 76], [16, 75], [20, 78]]), A ? P.v5 : P.v3); L.poly(f([[8, 84], [11, 79], [16, 78], [18, 81], [15, 85], [10, 86]]), P.ink); if (hot || a.flick) L.rect(s * 13 - 1, 81, 3, 2, a.angry ? P.e4 : P.e2); }
    // the lip, with one side that can curl, and the teeth he can't quite hide
    const c = a.curl; L.line([[-26, 93], [-18, 97], [-6, 95], [0, 97], [6, 95], [18, 97 - (c >> 1)], [27, 92 - c], [30, 88 - c]], P.ink); L.line([[-25, 91], [-17, 95], [-6, 93]], P.v5);
    if (c) { L.poly([[14, 97], [25, 92], [31, 84], [35, 80], [35, 84], [30, 91], [22, 99], [14, 101]], P.ink); L.poly([[-14, 98], [-24, 95], [-31, 88], [-36, 80], [-34, 90], [-27, 98], [-14, 103]], P.ink); L.line([[-38, 83], [-37, 79], [-33, 79]], P.v5); L.line([[17, 98], [25, 94], [30, 88]], P.h3); L.line([[-16, 99], [-25, 96], [-31, 90]], P.h4); } // a grin that goes up his cheeks
    for (const [x, h] of [[-21, 9], [-13, 5], [11, 5], [19, 9]]) { const up = x > 0 ? c >> 1 : 0, y = (Math.abs(x) > 15 ? 95 : 96) - up; L.poly([[x - 2, y], [x + 4, y], [x + 1, y + h + 2]], P.ink); L.poly([[x - 1, y], [x + 3, y], [x + 1, y + h]], x < 0 ? P.f4 : P.f3); }
    L.poly([[-30, 50], [-9, 57], [-10, 61], [-20, 63], [-33, 56]], P.v1); L.poly([[30, 50], [9, 57], [10, 61], [20, 63], [33, 56]], P.v0);
    eye(L, -1, a); eye(L, 1, a); brow(L, -1, 0 - a.frown, a.frown); brow(L, 1, a.browR - a.frown, a.frown);
    for (const s of [-1, 1]) for (const [x, y, h] of [[35, 66, 9], [32, 76, 8], [30, 85, 6]]) { L.poly(side(s, [[x - 5, y - 2], [x + h, y + 3], [x - 4, y + 4]]), P.ink); L.poly(side(s, [[x - 4, y - 1], [x + h - 2, y + 3], [x - 4, y + 3]]), s < 0 ? P.h3 : P.h1); } // spikes along the jaw
    L.rim(-1, 20, 112, P.e3, 0, 1); L.rim(1, -10, 96, P.t2, 0, 1); L.rim(1, 30, 80, P.t3, 0, 1);
    L.ox = L.oy = 0; L.outline(P.ink);
  }

  // ---------- smoke, embers, glints ----------
  const SMOKE = [
    [".HH.", "HMMD", ".DD."],
    ["..HHH..", ".HMMMH.", "HMMMMMD", ".DMMDD."],
    ["....HH...", ".HH.HMMH.", "HMMM.MMMD", ".MD.MMDD.", "...D..D.."],
    ["..H....H..", ".M...HM...", "D...M...D.", "...D....D."],
  ];
  const puff = (L, x, y, t, s) => { if (t < 0 || t > 19) return; const r = SMOKE[Math.floor(t / 5)]; L.stamp(x + s * (4 + t) - (r[0].length >> 1), y - Math.floor((t * t) / 16) - (t >> 1), r, { H: P.smoke, M: P.smokeD, D: P.h3 }, { flip: s < 0 }); };
  // The smirk comes with a smoke ring
  function ring(L, t) { if (t < 2 || t > 22) return; const r = 3 + (t >> 2), cx = 192 + t, cy = 100 - t * 2; for (let i = 0; i < 40; i++) { const a = (i / 40) * 6.283; if (t > 15 && i % 3 === 0) continue; const x = cx + Math.round(Math.cos(a) * r * 1.3), y = cy + Math.round(Math.sin(a) * r * 0.75); L.rect(x, y, 2, 2, Math.sin(a) < 0 ? P.smoke : P.smokeD); } }
  // Sparks drifting up. show(x, y) says which pixels this caller is in charge of.
  function embers(put, t, x0, y0, x1, y1, show = (x, y) => x < 0 || y < 0 || x >= W || y >= H) {
    const w = x1 - x0, h = y1 - y0 + 8;
    for (const [per, speed, c, size, seed] of [[1500, 1, P.e2, 1, 40], [2300, 2, P.e4, 1, 900], [7000, 2, P.e5, 2, 1800]]) for (let i = 0, n = Math.round((w * h) / per); i < n; i++) {
      const y = y1 - ((Math.floor(hash(seed + i * 3) * h) + speed * t) % h), x = x0 + ((Math.floor(hash(seed + i * 3 + 1) * w) + Math.round(Math.sin(t / 9 + i * 2) * 3) + w) % w);
      for (let j = 0; j < size; j++) for (let k = 0; k < size; k++) if (show(x + k, y + j)) put(x + k, y + j, c);
    }
  }
  function glints(L, f) { for (let i = 0; i < 9; i++) { const t = (f + i * 29) % LOOP; if (t > 5) continue; const x = 200 + Math.floor(hash(i + 81) * 116), y = pile(x) + 3 + Math.floor(hash(i + 91) * 22), n = t > 1 && t < 4 ? 2 : 1; L.line([[x - n, y], [x + n, y]], P.g5); L.line([[x, y - n], [x, y + n]], P.g5); } }

  // ---------- acting ----------
  function pose(mood, f) {
    const c = Math.floor((f % 32) / 4), a = { open: 0.8, slit: 1, look: 0, jaw: 0, curl: 0, browR: 0, frown: 0, flare: 0, angry: false, glow: false, flick: false, hx: 0, hy: -[0, 0, 0, 1, 1, 1, 1, 0][c], breath: [0, 0, 1, 1, 1, 1, 0, 0][c], wag: [0, 1, 3, 4, 4, 3, 1, 0][c], smoke: (f % 48) - 18, ring: -1, fire: -1 };
    a.flick = f % 48 > 12 && f % 48 < 22; // a glow in his nose just before the smoke
    if (mood !== "angry") {
      const b = f % LOOP; if ([30, 33, 75, 78].includes(b)) a.open = 0.4; if ([31, 32, 76, 77].includes(b)) a.open = 0;
      a.look = b >= 40 && b < 54 ? -1 : b >= 60 && b < 72 ? 1 : 0; if (b >= 60 && b < 72) a.slit = 0; // his pupils narrow
    }
    if (mood === "talk") { a.jaw = [4, 7, 2, 6, 0, 5, 3, 0][Math.floor(f / 3) % 8]; a.smoke = (f % 36) - 4; }
    if (mood === "smirk") { a.curl = 5; a.browR = 6; a.open = Math.min(a.open, 0.65); a.ring = f - 4; a.smoke = -1; }
    if (mood === "angry") {
      a.hy = a.breath = a.wag = 0; a.smoke = -1; a.flick = false; a.frown = 3;
      if (f < 5) { a.open = 0.35; a.hy = -3; a.breath = 2; a.glow = true; a.flick = true; a.frown = 1; } // breathes in, and his nose lights up
      else {
        a.angry = true; a.open = 1; a.slit = 0; a.flare = 6; a.fire = f - 5; a.jaw = f < 24 ? 12 : [3, 5][Math.floor(f / 6) & 1]; a.hy = f < 7 ? 3 : 1; a.wag = [0, 5][(f >> 2) & 1];
        if (f < 24) a.hx = (f >> 1) & 1 ? 1 : -1; else { a.hx = f % 12 < 2 ? 1 : 0; a.smoke = (f % 24) - 2; }
      }
    }
    return a;
  }

  const lb = new Layer(), lh = new Layer(), lt = new Layer(), lf = new Layer(), all = () => true;
  // Options for the game: sign(out) paints on the wall behind him, open is how many frames
  // ago he let the player go, calm turns off shaking and flicker.
  function draw(out, mood, frame, since = frame, { sign, open = 0, calm = false } = {}) {
    const f = frame % LOOP, a = pose(mood, mood === "angry" ? (since < 48 ? since : 24 + (since % 24)) : mood === "smirk" ? since : since % LOOP);
    if (calm) a.hx = 0;
    out.clear(); out.over(a.fire >= 0 && a.fire < 18 ? HOT : CAVE); if (!calm) glints(out, f);
    tail(lt, open, a.wag); out.over(lt);
    if (sign) sign(out);
    if (!calm) embers((x, y, c) => out.px(x, y, c), frame, 0, 0, W, H, (x, y) => x > 70 && y < 150);
    body(lb, a.breath); lb.ox = lb.oy = 0; lb.outline(P.ink); head(lh, a); out.over(lb); out.over(lh, a.hx, a.hy);
    if (a.fire >= 0) { lf.clear(); lf.ox = 160; lf.oy = DROP; fire(lf, a.fire, calm); out.over(lf, a.hx, a.hy); }
    for (const s of [-1, 1]) puff(out, 160 + s * 18, 80 + DROP + a.hy, a.smoke, s);
    ring(out, a.ring);
  }
  root.Dragon = { draw, LOOP, FPS: 12, moods: ["idle", "talk", "smirk", "angry"], street: { around, weather: embers } };
})(typeof window === "undefined" ? globalThis : window);
