// Level 5: Grandma, in her kitchen, with a chair wedged under the door handle and far too much food.
// Drawn on a 320x180 grid. x is measured from the middle of her face.
(function (root) {
  const { W, H, Layer, Wide, around, rgb, hash } = root.Pixel;
  const LOOP = 96, DROP = 12, TOP = 112;
  const P = {};
  Object.entries({
    ink: "#160d1a", s0: "#54243a", s1: "#8a3f45", s2: "#b96456", s3: "#db8d6a", s4: "#f2b78a", s5: "#ffddb0", rose: "#e0706a", roseL: "#f59a84",
    h0: "#4b4668", h1: "#77759c", h2: "#a9a9c8", h3: "#d6d6e6", h4: "#fbf7f2",
    a0: "#3d1238", a1: "#6a1f4f", a2: "#97305f", a3: "#c14d6d", a4: "#e67c7c", c0: "#8f6a70", c1: "#c9a592", c2: "#f0d9bb", c3: "#fff6e2",
    k0: "#141c22", k1: "#1f2f30", k2: "#2b423b", k3: "#3c5847", k4: "#587552", t0: "#6e5148", t1: "#9a7560", t2: "#c49e78", t3: "#e5c594", t4: "#f8e3b6",
    w0: "#2b151e", w1: "#512728", w2: "#7e4031", w3: "#aa613a", w4: "#d48f4e", w5: "#f5bf74",
    gold: "#e8a33d", goldL: "#ffe08a", goldD: "#8a4a2f", n0: "#0e1430", n1: "#1a2550", n2: "#2f4380", n3: "#6d8fc9", moon: "#f4ecd2", lamp: "#ffcf70",
    red: "#b52f42", redL: "#e85c52", redD: "#6d1a35", g1: "#2f6a4a", g2: "#5c9a4c", g3: "#a3c95e", b1: "#2f5f86", b2: "#4f92b0", b3: "#9ed4d6", m0: "#39405f", m1: "#6c7796", m2: "#aab7cb", m3: "#eef4f8", eye: "#7a4526", eyeL: "#c98a3f", mouth: "#4b1430", tongue: "#dc6670", steam: "#8fa08c",
  }).forEach(([k, v]) => (P[k] = rgb(v)));
  const flip = (p) => p.map(([x, y]) => [-x, y]), mir = (p) => p.concat(flip(p).reverse()), side = (s, p) => (s < 0 ? flip(p) : p);
  const oval = (L, cx, cy, rx, ry, c, clip) => { for (let y = -Math.ceil(ry); y <= ry; y++) for (let x = -Math.ceil(rx); x <= rx; x++) if ((x / (rx + 0.4)) ** 2 + (y / (ry + 0.4)) ** 2 <= 1) L.px(cx + x, cy + y, c, clip); };

  // ---------- the kitchen ----------
  function kitchen(L) {
    const { x0, y0, x1, y1 } = L, tiles = 78;
    for (let y = y0; y < Math.min(tiles, y1); y++) for (let x = x0; x < x1; x++) L.px(x, y, P.k2);
    const sprig = [".R.....", "RYR..L.", ".R..LL.", ".S.L...", ".SL....", ".S....."]; // small flowers on the wallpaper
    for (let r = Math.floor(y0 / 20) - 1; r * 20 < tiles; r++) for (let c = Math.floor(x0 / 22) - 1; c * 22 < x1; c++) if (r * 20 + 14 < tiles) L.stamp(c * 22 + (r & 1 ? 11 : 0), r * 20 + 6, sprig, { R: P.k4, Y: P.t1, L: P.k3, S: P.k3 }, { clip: [P.k2] });
    // tiles up to the shelf rail, then the floor
    L.rect(x0, tiles, x1 - x0, 80, P.t0); for (let r = 0; r < 7; r++) for (let c = Math.floor(x0 / 12) - 1; c * 12 < x1; c++) { const x = c * 12, y = tiles + 3 + r * 11, v = hash(r * 71 + c + 900); L.rect(x, y, 11, 10, v > 0.86 ? P.b1 : v > 0.4 ? P.t1 : P.t0); L.rect(x, y, 10, 1, v > 0.86 ? P.b2 : P.t2); L.rect(x, y, 1, 9, v > 0.86 ? P.b2 : P.t1); }
    L.rect(x0, tiles - 2, x1 - x0, 5, P.ink); L.rect(x0, tiles - 1, x1 - x0, 3, P.w3); L.rect(x0, tiles - 1, x1 - x0, 1, P.w5);
    L.rect(x0, 154, x1 - x0, y1 - 154, P.w0); for (let r = 0; 156 + r * 12 < y1; r++) for (let c = Math.floor(x0 / 24) - 1; c * 24 < x1; c++) { const x = c * 24 + (r & 1) * 12; L.rect(x, 156 + r * 12, 12, 12, P.w2); L.rect(x + 12, 156 + r * 12, 12, 12, P.w1); L.rect(x, 156 + r * 12, 11, 1, P.w3); }
    L.rect(x0, 154, x1 - x0, 1, P.ink);
    sampler(L); shelf(L); stove(L, 340); fridge(L, -52); lampAt(L);
  }
  function lampAt(L) { // light from the lamp over the table falls down the wall in steps
    const up = new Map([[P.k2, P.k3], [P.k3, P.k4], [P.k4, P.t1], [P.t0, P.t1], [P.t1, P.t2], [P.b1, P.b2]]);
    for (let y = Math.max(L.y0, -30); y < 154; y++) for (let x = 66; x < 262; x++) { const d = Math.hypot(x - 128, (y - 40) * 0.9), c = up.get(L.at(x, y)); if (c && (d < 50 || (d < 62 && (x + y) & 1) || (d < 76 && !(y & 1) && !((x + (y >> 1)) & 1)))) L.px(x, y, c); }
  }
  function sampler(L) { // cross-stitch, with her whole view of life on it
    const x = 74, y = 20; L.line([[x + 17, y - 8], [x + 5, y]], P.w0); L.line([[x + 17, y - 8], [x + 29, y]], P.w0); L.rect(x + 16, y - 10, 3, 3, P.goldL);
    L.rect(x - 1, y - 1, 37, 28, P.ink); L.rect(x, y, 35, 26, P.w3); L.rect(x, y, 35, 1, P.w5); L.rect(x, y, 1, 26, P.w4); L.rect(x + 3, y + 3, 29, 20, P.c2); L.rect(x + 3, y + 3, 29, 1, P.c1); L.rect(x + 3, y + 3, 1, 20, P.c1);
    const G = { E: ["XXXX", "X...", "XXX.", "X...", "X...", "XXXX"], A: [".XX.", "X..X", "X..X", "XXXX", "X..X", "X..X"], T: ["XXXXX", "..X..", "..X..", "..X..", "..X..", "..X.."] };
    [..."EAT"].forEach((c, i) => L.stamp(x + 8 + i * 7 - (i === 2 ? 1 : 0), y + 6, G[c].map((r) => r.replace(/X/g, "R")), { R: P.red }));
    for (let i = 0; i < 6; i++) { const u = x + 6 + i * 4; L.px(u, y + 17, i & 1 ? P.g2 : P.redL); L.px(u + 1, y + 16, i & 1 ? P.g2 : P.redL); L.px(u + 1, y + 18, i & 1 ? P.g2 : P.redL); L.px(u + 2, y + 17, i & 1 ? P.g2 : P.redL); }
  }
  function shelf(L) { // the window over the sink, and a grandchild in a frame
    const x = 224, y = 8;
    L.rect(x - 2, y - 2, 60, 58, P.ink); L.rect(x - 1, y - 1, 58, 56, P.w4); L.rect(x - 1, y - 1, 58, 1, P.w5); L.rect(x + 2, y + 2, 52, 50, P.ink); L.rect(x + 3, y + 3, 50, 48, P.n1); L.rect(x + 3, y + 3, 50, 14, P.n0); for (let i = 0; i < 50; i++) for (let j = 1; j < 4; j++) if ((i + j) & 1) L.px(x + 3 + i, y + 16 + j, P.n0);
    oval(L, x + 39, y + 14, 6, 6, P.moon); for (const [a, b] of [[10, 9], [20, 22], [26, 8], [47, 28], [14, 28]]) L.px(x + a, y + b, P.n3);
    for (const [a, h, w] of [[3, 16, 12], [15, 22, 10], [25, 14, 13], [38, 19, 15]]) { L.rect(x + a, y + 51 - h, w, h, P.n2); L.rect(x + a, y + 51 - h, w, 1, P.n3); for (let j = 4; j < h - 3; j += 5) for (let i = 2; i < w - 3; i += 4) if (hash(a * 31 + j * 7 + i) > 0.45) L.rect(x + a + i, y + 51 - h + j, 2, 2, P.lamp); }
    L.rect(x + 27, y + 3, 2, 48, P.w4); L.rect(x + 3, y + 26, 50, 2, P.w4); L.rect(x + 28, y + 3, 1, 48, P.w2);
    // curtains
    L.rect(x - 6, y - 4, 68, 3, P.ink); L.rect(x - 5, y - 3, 66, 1, P.goldL);
    for (const s of [0, 1]) { const f = (p) => p.map(([a, b]) => [s ? x + 56 - a : x + a, y + b]); L.poly(f([[-4, -2], [17, -2], [13, 14], [5, 30], [8, 34], [6, 50], [-4, 50]]), P.ink); L.poly(f([[-3, -1], [16, -1], [12, 13], [4, 29], [-3, 29]]), s ? P.a2 : P.a3); L.poly(f([[-3, 33], [6, 33], [4, 49], [-3, 49]]), s ? P.a2 : P.a3); L.rect(s ? x + 51 : x - 3, y + 29, 8, 4, P.goldL); for (const a of [2, 7, 12]) L.line(f([[a, 0], [Math.round(a / 2) - 1, 27]]), s ? P.a1 : P.a2); L.line(f([[1, 35], [0, 48]]), s ? P.a1 : P.a2); }
    L.rect(x - 7, y + 55, 70, 5, P.ink); L.rect(x - 6, y + 56, 68, 3, P.w4); L.rect(x - 6, y + 56, 68, 1, P.w5);
  }
  function stove(L, x) { // past the right edge, for wide screens
    L.rect(x - 1, 88, 62, 68, P.ink); L.rect(x, 89, 60, 66, P.m2); L.rect(x, 89, 60, 2, P.m3); L.rect(x, 100, 60, 1, P.m0); L.rect(x + 52, 91, 8, 64, P.m1); for (let i = 0; i < 4; i++) { L.rect(x + 7 + i * 12, 93, 6, 5, P.ink); L.rect(x + 8 + i * 12, 94, 4, 3, P.redL); }
    L.rect(x + 7, 106, 44, 34, P.ink); L.rect(x + 8, 107, 42, 32, P.m1); L.rect(x + 12, 113, 34, 20, P.ink); L.rect(x + 13, 114, 32, 18, P.redD); L.rect(x + 13, 124, 32, 8, P.redL); L.rect(x + 13, 129, 32, 3, P.gold); L.rect(x + 14, 109, 30, 2, P.m3);
    L.rect(x + 12, 66, 38, 22, P.ink); L.rect(x + 13, 67, 36, 20, P.b1); L.rect(x + 13, 67, 6, 20, P.b3); L.rect(x + 19, 67, 12, 20, P.b2); L.rect(x + 10, 63, 42, 5, P.ink); L.rect(x + 11, 64, 40, 3, P.b2); L.rect(x + 28, 59, 7, 5, P.ink); L.rect(x + 29, 60, 5, 3, P.goldL); for (const a of [6, 50]) { L.rect(x + a, 71, 7, 5, P.ink); L.rect(x + a + 1, 72, 5, 3, P.goldD); }
  }
  function fridge(L, x) { // past the left edge
    L.rect(x - 1, 28, 44, 128, P.ink); L.rect(x, 29, 42, 126, P.b3); L.rect(x, 29, 3, 126, P.m3); L.rect(x + 36, 29, 6, 126, P.b2); L.rect(x, 68, 42, 2, P.b1); for (const [y, h] of [[50, 13], [76, 26]]) { L.rect(x + 34, y, 4, h, P.ink); L.rect(x + 35, y + 1, 2, h - 2, P.m3); }
    L.rect(x + 8, 80, 18, 16, P.ink); L.rect(x + 9, 81, 16, 14, P.c3); L.poly([[x + 11, 92], [x + 11, 87], [x + 15, 83], [x + 19, 87], [x + 19, 92]], P.redL); L.rect(x + 20, 85, 2, 2, P.gold); L.rect(x + 16, 79, 3, 3, P.g2); // a drawing of a house
  }
  // The way out: a door, and the chair that keeps it shut
  function door(L, open) {
    const x = 4, w = 56, t = Math.min(1, Math.max(0, open - 9) / 10), lead = Math.round(w * (1 - 0.72 * t));
    L.rect(x - 6, 4, w + 12, 150, P.ink); L.rect(x - 5, 5, w + 10, 149, P.w3); L.rect(x - 5, 5, w + 10, 1, P.w5); L.rect(x - 5, 5, 1, 149, P.w4); L.rect(x + w + 3, 6, 2, 148, P.w2); L.rect(x - 1, 10, w + 2, 144, P.ink);
    if (t) { // the street, once it's open
      L.rect(x, 11, w, 143, P.n1); L.rect(x, 11, w, 40, P.n0); for (let i = 0; i < 9; i++) L.px(x + 18 + Math.floor(hash(i + 3) * 36), 15 + Math.floor(hash(i + 13) * 34), P.n3); L.rect(x, 128, w, 26, P.n2); L.rect(x, 128, w, 1, P.n3);
      for (const [a, h, b] of [[16, 50, 18], [34, 64, 22]]) { L.rect(x + a, 128 - h, b, h, P.n2); L.rect(x + a, 128 - h, b, 1, P.n3); for (let j = 6; j < h - 6; j += 9) for (let i = 3; i < b - 3; i += 6) if (hash(a + j * 3 + i) > 0.4) L.rect(x + a + i, 128 - h + j, 3, 4, P.lamp); }
    }
    L.rect(x, 11, lead, 143, P.ink); L.rect(x, 11, lead - 1, 143, P.g1); L.rect(x, 11, lead - 1, 1, P.g3); L.rect(x + lead - 3, 12, 2, 142, P.k2);
    const n = (a) => Math.round((a * lead) / w); for (const [y, h] of [[18, 48], [96, 46]]) { L.rect(x + n(8), y, n(40), h, P.k2); L.rect(x + n(9), y + 1, n(39) - 1, h - 1, P.g2); L.rect(x + n(10), y + 2, n(37) - 1, h - 3, P.g1); }
    L.rect(x + n(16), 24, n(24), 24, P.ink); L.rect(x + n(17), 25, n(22), 22, P.w4); L.rect(x + n(17), 25, n(22), 1, P.w5); L.rect(x + n(19), 27, n(18), 18, P.ink); L.rect(x + n(20), 28, n(16), 16, P.n1); L.rect(x + n(20), 38, n(16), 6, P.n2); L.rect(x + n(24), 34, n(5), 10, P.n2); L.rect(x + n(25), 36, n(2), 2, P.lamp); L.rect(x + n(31), 30, n(3), 3, P.moon); L.rect(x + n(27), 28, n(2), 16, P.w4); L.rect(x + n(44), 78, n(9), 5, P.ink); L.rect(x + n(45), 79, n(7), 3, P.gold); L.rect(x + n(45), 79, n(7), 1, P.goldL);
    // the chair, tipped back under the handle. It scrapes out of the way first
    const away = open ? Math.min(46, open * 5) : 0, cx = 40 - away, f = (p) => p.map(([a, b]) => [cx + a, b]);
    if (away < 46) {
      const bar = (p, c, d) => { L.poly(f(p), P.ink); L.poly(f(p.map(([a, b], i) => [a + (i === 0 || i === 3 ? 1 : -1), b + (i < 2 ? 1 : -1)])), c); L.line(f([[p[0][0] + 1, p[0][1] + 1], [p[3][0] + 1, p[3][1] - 1]]), d); };
      bar([[-9, 78], [-4, 78], [-16, 152], [-21, 152]], P.w3, P.w5); bar([[11, 78], [16, 78], [6, 152], [1, 152]], P.w3, P.w5); bar([[24, 118], [29, 118], [35, 153], [30, 153]], P.w2, P.w4);
      for (const y of [82, 92, 102]) { const a = -Math.round((y - 78) * 0.16); L.rect(cx + a - 6, y, 22, 6, P.ink); L.rect(cx + a - 5, y + 1, 20, 4, P.w3); L.rect(cx + a - 5, y + 1, 20, 1, P.w5); }
      L.poly(f([[-14, 113], [25, 113], [31, 119], [31, 123], [-16, 123]]), P.ink); L.poly(f([[-13, 114], [24, 114], [30, 119], [-14, 119]]), P.a3); L.poly(f([[-14, 119], [30, 119], [30, 122], [-15, 122]]), P.w3); L.line(f([[-12, 114], [23, 114]]), P.a4);
    }
  }
  const ROOM = (() => { const L = new Wide(); kitchen(L); return L; })();

  // ---------- the table ----------
  function table(L, x0, x1, y1) {
    const a = 70, b = 334; L.rect(a, TOP, Math.min(x1, b) - a, 7, P.c1); L.rect(a, TOP, b - a, 1, P.c3); L.rect(a, TOP - 1, b - a, 1, P.ink); L.rect(a, TOP + 1, b - a, 5, P.c2);
    for (let y = TOP + 6; y < 160 && y < y1; y++) for (let x = a - 2; x < b + 2; x++) { const u = Math.floor((x - a) / 6) & 1, v = Math.floor((y - TOP - 6) / 6) & 1; L.px(x, y, x < a - 1 || x > b ? P.ink : u && v ? P.red : u || v ? P.a4 : P.c3); } // gingham
    L.rect(a - 1, TOP + 6, b - a + 2, 1, P.c1); for (let x = a - 2; x < b + 2; x++) L.px(x, 159 + (x % 6 < 3 ? 1 : 0), P.ink);
  }
  const TABLE = (() => { const L = new Wide(); table(L, 0, W, H); feast(L); return L; })();
  function feast(L) {
    const plate = (x, y, w) => { oval(L, x, y, w + 1, 4, P.ink); oval(L, x, y - 1, w, 3, P.c3); oval(L, x + 1, y, w - 2, 2, P.c1); };
    // dumplings, piled higher than they should be
    plate(98, TOP + 3, 25); const dump = (x, y) => { oval(L, x, y, 8, 6, P.ink); oval(L, x, y, 7, 5, P.t3); oval(L, x - 1, y - 1, 5, 3, P.t4); L.line([[x - 4, y - 3], [x, y - 5], [x + 4, y - 3]], P.t2); L.px(x, y - 4, P.t1); L.rect(x + 3, y + 1, 3, 2, P.t2); };
    for (const [x, y] of [[82, 101], [114, 101], [98, 101], [90, 93], [106, 93], [98, 85]]) dump(x, y + 6);
    // a pie with a slice of steam in it
    L.ox = 33; L.oy = 6; plate(225, TOP - 3, 27); L.poly([[201, 92], [249, 92], [244, 106], [206, 106]], P.ink); L.poly([[203, 94], [247, 94], [243, 105], [207, 105]], P.m1); L.poly([[203, 94], [212, 94], [214, 105], [207, 105]], P.m2);
    L.poly([[198, 94], [202, 88], [212, 83], [225, 81], [238, 83], [248, 88], [252, 94]], P.ink); L.poly([[200, 93], [203, 89], [213, 84], [225, 82], [237, 84], [247, 89], [250, 93]], P.w4); L.poly([[203, 89], [213, 84], [225, 82], [230, 83], [218, 87], [210, 91]], P.w5); for (let x = 200; x < 250; x += 5) { L.rect(x, 91, 3, 3, P.t3); L.rect(x + 3, 92, 2, 2, P.w3); } for (const [x, y] of [[217, 87], [225, 86], [233, 87]]) L.line([[x - 1, y + 2], [x + 1, y - 1]], P.a1);
    // cake, for wide screens
    L.ox = 25; plate(290, TOP - 3, 22); for (const [y, w] of [[92, 17], [80, 12]]) { L.rect(290 - w - 1, y - 1, w * 2 + 3, 14, P.ink); L.rect(290 - w, y, w * 2 + 1, 12, P.a2); L.rect(290 - w, y, 5, 12, P.a3); L.rect(290 - w, y, w * 2 + 1, 4, P.c3); for (let x = -w; x < w; x += 6) L.rect(290 + x, y + 4, 3, 2 + (x & 2), P.c3); } for (const x of [282, 290, 298]) { oval(L, x, 77, 3, 3, P.ink); oval(L, x, 77, 2, 2, P.redL); L.px(x - 1, 76, P.c3); } L.ox = L.oy = 0;
  }

  // ---------- body ----------
  function body(L, a) {
    L.clear(); L.ox = 160; L.oy = DROP - 9 - a.breath;
    L.poly(mir([[0, 84], [17, 88], [36, 96], [54, 106], [64, 122], [68, 190], [0, 190]]), P.a2);
    L.poly([[-17, 88], [-36, 96], [-54, 106], [-63, 121], [-52, 116], [-38, 106], [-22, 100]], P.a3); L.poly([[-30, 94], [-46, 102], [-56, 110], [-44, 106]], P.a4); L.poly([[36, 96], [54, 106], [64, 122], [68, 190], [50, 190], [48, 122]], P.a1);
    // blouse, lace collar and apron straps
    L.poly(mir([[0, 86], [15, 88], [11, 110], [0, 116]]), P.c2); L.poly([[3, 86], [15, 88], [11, 110], [3, 114]], P.c1); L.poly(mir([[0, 74], [13, 76], [14, 88], [0, 94]]), P.s2); L.poly(mir([[0, 76], [13, 78], [13, 86], [0, 88]]), P.s1);
    for (const s of [-1, 1]) { L.poly(side(s, [[2, 94], [15, 85], [27, 91], [24, 101], [9, 105]]), P.ink); L.poly(side(s, [[3, 95], [15, 87], [25, 92], [22, 99], [9, 103]]), s < 0 ? P.c3 : P.c2); for (const [x, y] of [[22, 98], [16, 101], [10, 102]]) L.rect(s * x - 1, y, 2, 2, s < 0 ? P.c1 : P.c0); }
    oval(L, 0, 97, 5, 4, P.ink); oval(L, 0, 97, 4, 3, P.b2); L.rect(-3, 95, 3, 2, P.b3); oval(L, 1, 98, 1, 1, P.c3);
    L.rim(-1, 90, 180, P.w5, 0, 1); L.rim(1, 92, 180, P.n3, 0, 1);
  }

  // ---------- head ----------
  function curl(L, x, y, r, tone, s = 1) {
    const [d, m, l, h] = [[P.h0, P.h1, P.h1, P.h2], [P.h1, P.h2, P.h3, P.h3], [P.h1, P.h3, P.h4, P.h4]][tone];
    oval(L, x, y, r, r, m); oval(L, x - 1, y - 2, Math.round(r * 0.65), Math.round(r * 0.5), l); L.px(x - 3, y - r + 2, h);
    const n = Math.round(r * 0.5); L.line([[x + s * n, y - 1], [x + s * (n - 1), y + n - 1], [x, y + n], [x - s * n, y + n - 2], [x - s * n, y - 1], [x - s, y - n + 1]], d);
  }
  const CURLS = [[-34, 66, 8], [34, 66, 8], [-37, 53, 9], [37, 53, 9], [-34, 39, 10], [34, 39, 10], [-26, 27, 10], [26, 27, 10], [-14, 20, 10], [14, 20, 10], [0, 18, 10]];
  function hair(L, back) {
    if (back) { // the bun, with two knitting needles through it
      for (const s of [-1, 1]) { L.poly(side(s, [[-14, 14], [-11, 14], [21, -7], [20, -9]]), P.ink); L.line(side(s, [[-12, 13], [19, -7]]), P.w5); oval(L, s * 21, -8, 3, 3, P.ink); oval(L, s * 21, -8, 2, 2, s < 0 ? P.redL : P.b2); }
      oval(L, 0, 4, 15, 12, P.ink); oval(L, 0, 4, 14, 11, P.h2); oval(L, 5, 7, 9, 7, P.h1); oval(L, -4, 0, 8, 5, P.h3); L.rect(-8, -4, 6, 2, P.h4); L.line([[-11, 5], [-5, 9], [3, 8], [8, 3], [5, -3], [-1, -4]], P.h0); L.line([[-9, 9], [-2, 12], [7, 11]], P.h0); return;
    }
    for (const [x, y, r] of CURLS) oval(L, x, y, r + 1, r + 1, P.ink); for (const [x, y, r] of CURLS) curl(L, x, y, r, x < -6 ? 2 : x < 20 ? 1 : 0, x < 0 ? -1 : 1);
  }
  function eye(L, s, a) {
    const A = s < 0, cx = s * 15, cy = 57, R = 12;
    oval(L, cx, cy, R + 3, R + 3, P.ink); oval(L, cx, cy, R + 2, R + 2, P.gold); for (let k = -9; k < 4; k++) L.px(cx + k, cy - Math.round(Math.sqrt((R + 2) ** 2 - k * k)), P.goldL); oval(L, cx, cy, R, R, P.ink); const G = [P.goldD]; oval(L, cx, cy, R - 1, R - 1, P.goldD);
    if (a.glare) { oval(L, cx, cy, R - 1, R - 1, P.b3); oval(L, cx - 1, cy - 1, R - 3, R - 3, P.m3); for (const k of [-3, 4]) L.poly([[cx + k - 3, cy + 12], [cx + k, cy + 12], [cx + k + 8, cy - 12], [cx + k + 5, cy - 12]], P.b3, { clip: [P.m3] }); return; } // all you can see is the lamp
    oval(L, cx, cy, R - 1, R - 1, A ? P.s4 : P.s3); L.poly([[cx - 12, cy + 4], [cx + 12, cy + 4], [cx + 8, cy + 12], [cx - 8, cy + 12]], A ? P.s3 : P.s2, { clip: [P.s4, P.s3] });
    if (a.happy) { for (const [y, c] of [[0, P.ink], [1, P.ink], [3, P.s2]]) L.line([[cx - 8, cy + 3 + y], [cx - 5, cy - 1 + y], [cx, cy - 3 + y], [cx + 5, cy - 1 + y], [cx + 8, cy + 3 + y]], c); }
    else if (a.open < 0.3) { L.line([[cx - 8, cy], [cx - 4, cy + 3], [cx + 4, cy + 3], [cx + 8, cy]], P.ink); L.line([[cx - 7, cy + 1], [cx - 4, cy + 4], [cx + 4, cy + 4], [cx + 7, cy + 1]], P.ink); }
    else {
      const h = Math.round(7 * a.open); oval(L, cx, cy, 9, h + 1, P.ink); oval(L, cx, cy + 1, 8, h, P.c2); oval(L, cx - 1, cy + 1, 7, h - 1, P.c3); const e = [P.c2, P.c3], ix = cx + a.look * 3, iy = cy + 1;
      oval(L, ix, iy, 5, 5, P.ink, e); const i2 = [P.ink]; for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) if (x * x + y * y <= 17 && Math.abs(y) < h) L.px(ix + x, iy + y, x * x + y * y < 6 ? P.ink : y > 1 ? P.eyeL : P.eye); L.rect(ix - 3, iy - 3, 2, 2, P.c3); L.px(ix + 2, iy + 2, P.goldL);
      L.line([[cx - 9, cy - h + 3], [cx - 5, cy - h - 1], [cx + 5, cy - h - 1], [cx + 9, cy - h + 3]], P.ink); for (const k of [[-10, 0], [-8, -3]]) L.px(cx - s * k[0], cy - h + 3 + k[1], P.ink);
    }
    L.line([[cx - 8, cy - 4], [cx - 4, cy - 8]], P.c3); L.line([[cx - 7, cy - 3], [cx - 3, cy - 7]], P.c3); // lens shine
  }
  function head(L, a) {
    L.clear(); L.ox = 160; L.oy = DROP; hair(L, true);
    const face = [[0, 22], [16, 24], [27, 34], [32, 48], [33, 62], [31, 74], [25, 84], [15, 91], [6, 94], [0, 94]];
    for (const s of [-1, 1]) { oval(L, s * 34, 65, 5, 7, P.ink); oval(L, s * 34, 65, 4, 6, s < 0 ? P.s4 : P.s2); oval(L, s * 35, 74, 3, 3, P.ink); oval(L, s * 35, 74, 2, 2, P.c3); L.px(s * 35 + 1, 75, P.c1); }
    L.poly(mir(face.map(([x, y], i) => [x + (i ? 1 : 0), y + (i > 6 ? 1 : 0)])), P.ink); L.poly(mir(face), P.s4);
    L.poly([[14, 24], [27, 34], [32, 48], [33, 62], [31, 74], [25, 84], [15, 91], [4, 94], [14, 84], [22, 72], [24, 56], [20, 38]], P.s3); L.poly([[26, 36], [32, 48], [33, 62], [31, 74], [25, 84], [16, 91], [24, 78], [28, 64], [28, 50]], P.s2);
    L.poly([[-24, 34], [-14, 28], [0, 28], [2, 34], [-10, 36], [-22, 42]], P.s5);
    // round rosy cheeks, and the lines from all that smiling
    const up = a.happy ? 2 : 0; for (const s of [-1, 1]) { oval(L, s * 21, 75 - up, 8, 6, s < 0 ? P.roseL : P.rose, [P.s4, P.s3, P.s2]); oval(L, s * 21 - 2, 73 - up, 4, 2, s < 0 ? P.s5 : P.roseL); L.line(side(s, [[10, 71], [13, 76], [14, 81]]), s < 0 ? P.s2 : P.s1); L.line(side(s, [[29, 58], [32, 56]]), s < 0 ? P.s3 : P.s1); L.line(side(s, [[29, 61], [32, 62]]), s < 0 ? P.s3 : P.s1); }
    for (const [x, y, w] of [[-9, 36, 16], [-7, 40, 13]]) L.line([[x, y + 1], [x + (w >> 1), y], [x + w, y + 1]], P.s3);
    // mouth
    if (a.mouth === "shout") { L.poly([[-9, 79], [9, 79], [11, 84], [7, 91], [-7, 91], [-11, 84]], P.ink); L.poly([[-8, 80], [8, 80], [7, 83], [-7, 83]], P.c3); L.poly([[-6, 90], [-3, 87], [4, 87], [7, 90]], P.tongue); }
    else if (a.mouth === "talk") { L.poly([[-7, 79], [7, 79], [7, 84], [4, 88], [-4, 88], [-7, 84]], P.ink); L.rect(-5, 80, 10, 2, P.c3); L.rect(-3, 86, 6, 2, P.tongue); L.line([[-4, 90], [4, 90]], P.s2); }
    else if (a.mouth === "smile") { L.poly([[-12, 77], [12, 77], [9, 84], [4, 88], [-4, 88], [-9, 84]], P.ink); L.poly([[-10, 78], [10, 78], [8, 82], [-8, 82]], P.c3); L.poly([[-6, 85], [6, 85], [3, 87], [-3, 87]], P.tongue); L.line([[-14, 75], [-13, 78]], P.s1); L.line([[14, 75], [13, 78]], P.s1); L.line([[-4, 90], [4, 90]], P.s2); }
    else { L.line([[-9, 81], [-6, 82], [6, 82], [9, 81]], P.ink); L.line([[-9, 80], [-10, 79]], P.s1); L.line([[9, 80], [10, 79]], P.s1); L.poly([[-6, 83], [6, 83], [4, 86], [-4, 86]], P.rose); L.rect(-4, 83, 5, 1, P.roseL); L.line([[-4, 88], [4, 88]], P.s2); }
    eye(L, -1, a); eye(L, 1, a); L.rect(-2, 53, 5, 4, P.ink); L.rect(-1, 54, 3, 2, P.gold); L.rect(-1, 54, 2, 1, P.goldL);
    // button nose, sitting under the glasses
    L.poly([[-6, 69], [-4, 63], [4, 63], [7, 69], [5, 73], [-4, 73]], P.s2); L.poly([[-6, 69], [-3, 62], [2, 62], [4, 69], [2, 72], [-4, 72]], P.s4); L.rect(-4, 65, 4, 3, P.s5); L.rect(-3, 72, 2, 1, P.s1); L.rect(3, 72, 2, 1, P.s1);
    hair(L); for (const s of [-1, 1]) { const o = a.frown, y = 41 - (s > 0 ? a.browR : 0); L.poly(side(s, [[6, y + o + 1], [12, y - 2], [21, y - 2], [26, y + 2 - (o >> 1)], [20, y + 1], [12, y + 1], [7, y + o + 3]]), P.ink); L.line(side(s, [[8, y + o + 1], [13, y - 1], [20, y - 1]]), s < 0 ? P.h4 : P.h3); L.line(side(s, [[9, y + o + 1], [13, y], [20, y]]), s < 0 ? P.h3 : P.h2); }
    L.rim(-1, 30, 76, P.w5, 0, 1); L.rim(1, 30, 76, P.n3, 0, 1);
    if (a.glare) L.swap([P.s4, P.s5, P.s3, P.roseL], [rgb("#e88a72"), rgb("#ffb596"), rgb("#cb6858"), rgb("#e86a62")]);
    L.ox = L.oy = 0; L.outline(P.ink);
  }

  // ---------- the wooden spoon ----------
  function spoon(L, tilt, bump) { // tilt 0 is upright beside her. 1 is pointed at you
    L.clear(); const gx = 217 + tilt * 3, gy = 108 + bump, a = -1.5 + tilt * 0.12, ux = Math.cos(a), uy = Math.sin(a), at = (u, v) => [Math.round(gx + ux * u - uy * v), Math.round(gy + uy * u + ux * v)], size = tilt ? 1.3 : 1;
    L.poly([at(-16, -3), at(48, -3), at(48, 3), at(-16, 3)], P.ink); L.poly([at(-15, -2), at(48, -2), at(48, 2), at(-15, 2)], P.w3); L.poly([at(-15, -2), at(48, -2), at(48, 0), at(-15, 0)], P.w5);
    const bowl = (r, c, o = 0) => { const p = []; for (let i = 0; i < 20; i++) { const t = (i / 20) * 6.283; p.push(at(57 + (size - 1) * 10 + Math.cos(t) * (11 + r) * size + o, Math.sin(t) * (8 + r) * size + o)); } L.poly(p, c); };
    bowl(1, P.ink); bowl(0, P.w4); bowl(-2, P.w2); bowl(-3, P.w3, 1); bowl(-6, P.red, 1);
    // sleeve and fist
    L.poly([[gx - 13, gy + 8], [gx + 13, gy + 6], [gx + 22, gy + 60], [gx - 14, gy + 60]], P.ink); L.poly([[gx - 11, gy + 9], [gx + 11, gy + 8], [gx + 20, gy + 60], [gx - 12, gy + 60]], P.a2); L.poly([[gx - 11, gy + 9], [gx - 3, gy + 9], [gx - 4, gy + 60], [gx - 12, gy + 60]], P.a3); L.rect(gx - 13, gy + 7, 27, 5, P.ink); L.rect(gx - 12, gy + 8, 25, 3, P.a3); L.rect(gx - 12, gy + 8, 12, 1, P.a4);
    L.poly([[gx - 11, gy + 6], [gx - 11, gy - 8], [gx - 6, gy - 12], [gx + 8, gy - 11], [gx + 11, gy - 6], [gx + 10, gy + 7]], P.ink); L.poly([[gx - 10, gy + 5], [gx - 10, gy - 7], [gx - 5, gy - 11], [gx + 7, gy - 10], [gx + 10, gy - 5], [gx + 9, gy + 6]], P.s3); L.poly([[gx - 10, gy + 5], [gx - 10, gy - 7], [gx - 5, gy - 11], [gx + 1, gy - 11], [gx - 2, gy + 5]], P.s4);
    for (const y of [-6, -2, 2]) L.line([[gx - 9, gy + y], [gx + 3, gy + y]], P.s2); L.rect(gx - 8, gy - 9, 5, 1, P.s5); L.rect(gx + 2, gy - 7, 7, 1, P.s2);
  }

  // Two wavering ribbons over anything hot, breaking up as they rise
  function steam(L, f, hard) {
    for (const [x, y] of [[92, 84], [103, 82], [250, 85], [263, 86]]) for (let j = 0; j < (hard ? 30 : 22); j++) {
      const u = x + Math.round(Math.sin((j + f * 0.6 + x * 2) / 5) * (1 + j / 14)), v = y - j; if ((j > 14 && (u + v) & 1)) continue; L.rect(u, v, j > 4 && j < 16 ? 2 : 1, 1, j < 12 ? P.c2 : P.steam);
    }
  }

  // ---------- acting ----------
  function pose(mood, f) {
    const c = Math.floor((f % 40) / 5), b = f % LOOP, a = { open: 1, look: 0, mouth: "flat", happy: false, glare: false, frown: 0, browR: 0, hx: 0, hy: -[0, 0, 0, 1, 1, 1, 1, 0][c], breath: [0, 0, 1, 1, 1, 1, 0, 0][c], spoon: 0, bump: [0, 0, -1, -1, -1, -1, 0, 0][c] };
    if (mood !== "angry") { if ([24, 27, 70, 73].includes(b)) a.open = 0.5; if ([25, 26, 71, 72].includes(b)) a.open = 0; a.look = b >= 36 && b < 48 ? -1 : b >= 52 && b < 62 ? 1 : 0; if (b >= 36 && b < 62) a.browR = 2; } // looks at the food, then at the other food
    if (mood === "talk") { a.mouth = ["talk", "flat", "talk", "talk", "flat", "talk", "flat", "flat"][Math.floor(f / 3) % 8]; a.bump = [0, -2, 0, 0][Math.floor(f / 3) % 4]; }
    if (mood === "smirk") { a.mouth = "smile"; a.happy = true; a.browR = 2; a.bump = [0, -3][Math.floor(f / 4) & 1]; }
    if (mood === "angry") {
      a.hy = a.breath = 0;
      if (f < 5) { a.open = 0; a.hy = 2; a.frown = 2; a.bump = 4; }
      else { a.glare = true; a.frown = 5; a.spoon = 1; a.mouth = f < 24 || f % 12 < 7 ? "shout" : "flat"; a.hy = f < 7 ? -3 : 0; if (f < 24) { a.hx = (f >> 1) & 1 ? 1 : -1; a.bump = (f >> 1) & 1 ? 3 : -2; } else { a.hx = f % 12 < 2 ? 1 : 0; a.bump = [0, 2][Math.floor(f / 3) & 1]; } }
    }
    return a;
  }

  const lb = new Layer(), lh = new Layer(), ls = new Layer();
  // Options for the game: sign(out) paints on the wall behind her, open is how many frames ago she
  // let you go, calm turns off shaking and steam.
  function draw(out, mood, frame, since = frame, { sign, open = 0, calm = false } = {}) {
    const f = frame % LOOP, a = pose(mood, mood === "angry" ? (since < 48 ? since : 24 + (since % 24)) : since % LOOP); if (calm) { a.hx = 0; if (mood === "angry") a.bump = 0; }
    out.clear(); out.over(ROOM); door(out, open); if (sign) sign(out);
    body(lb, a); lb.ox = lb.oy = 0; lb.outline(P.ink); head(lh, a); out.over(lb); out.over(lh, a.hx, a.hy);
    spoon(ls, a.spoon, a.bump); out.over(ls); for (let y = 158; y < H; y++) for (let x = 66; x < W; x++) out.px(x, y, ROOM.at(x, y)); out.over(TABLE); // nothing of her shows under the cloth
    if (!calm) steam(out, frame % 120, mood === "angry");
  }
  const scene = (L) => { kitchen(L); door(L, 0); table(L, L.x0, L.x1, L.y1); feast(L); };
  root.Grandma = { draw, LOOP, FPS: 12, moods: ["idle", "talk", "smirk", "angry"], street: { around: around(scene), weather() {} } };
})(typeof window === "undefined" ? globalThis : window);
