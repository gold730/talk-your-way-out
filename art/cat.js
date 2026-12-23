// Level 4: the Cat, a big orange tabby, flat out on the hall table with your keys under his paw.
// Drawn on a 320x180 grid. x is measured from the middle of his face.
(function (root) {
  const { W, H, Layer, Wide, around, specks, rgb, hash } = root.Pixel;
  const LOOP = 96, DROP = 4;
  const P = {};
  Object.entries({
    ink: "#150c1c", o0: "#4b1c2c", o1: "#84352c", o2: "#b9562f", o3: "#e08238", o4: "#f6ad55", o5: "#ffd795",
    c0: "#8a5a62", c1: "#c79a8c", c2: "#f0d6b6", c3: "#fff5e0", n0: "#93394a", n1: "#dc7278", n2: "#ffb0a4",
    g0: "#2d4a26", g1: "#5f8a2c", g2: "#a5c93a", g3: "#e3f07a", tongue: "#e0616e",
    t0: "#0f2230", t1: "#143040", t2: "#1b4150", t3: "#265663", t4: "#3b7579", sun1: "#6d8a63", sun2: "#b0a45f", sun3: "#e6c473",
    w0: "#2a141f", w1: "#4a2328", w2: "#713a30", w3: "#9c5636", w4: "#c98149", w5: "#f0b46c",
    gold: "#e8a33d", goldL: "#ffe08a", goldD: "#8a4a2f", s0: "#39405f", s1: "#7f8dad", s2: "#c3d0e0", s3: "#f4fbff", red: "#b52f42", redL: "#ea5d52", redD: "#6d1a35",
    day: "#fff0b8", dayD: "#ffd67c", green: "#4f9a62", greenD: "#256052", greenL: "#93cf74", pot: "#c4573f", potL: "#ef8a5c", potD: "#7b2c37", blue: "#2f4a86", blueL: "#4d74b8",
  }).forEach(([k, v]) => (P[k] = rgb(v)));
  const flip = (p) => p.map(([x, y]) => [-x, y]), mir = (p) => p.concat(flip(p).reverse()), side = (s, p) => (s < 0 ? flip(p) : p);
  const TOP = 105; // the table top

  // ---------- the hall ----------
  function hall(L) {
    const { x0, y0, x1, y1 } = L, rail = 92;
    // striped wallpaper with a small leaf in every other stripe
    for (let y = y0; y < Math.min(y1, rail); y++) for (let x = x0; x < x1; x++) { const m = ((x % 16) + 16) % 16; L.px(x, y, m === 0 ? P.t1 : m < 8 ? P.t2 : P.t1); }
    const leaf = ["..L..", ".LLM.", "LLMMM", ".LMM.", "..M..", "..M.."];
    for (let r = Math.floor(y0 / 18) - 1; r * 18 < rail; r++) for (let c = Math.floor(x0 / 16) - 1; c * 16 < x1; c++) if (r * 18 + 12 < rail) L.stamp(c * 16 + 2, r * 18 + (c & 1 ? 9 : 0) - 2, leaf, { L: P.t4, M: P.t3, D: P.t2 }, { clip: [P.t2, P.t1] });
    // panelling, then the floor
    L.rect(x0, rail, x1 - x0, 70, P.w1); L.rect(x0, rail - 2, x1 - x0, 6, P.ink); L.rect(x0, rail - 1, x1 - x0, 3, P.w3); L.rect(x0, rail - 1, x1 - x0, 1, P.w4);
    for (let c = Math.floor(x0 / 40) - 1; c * 40 < x1; c++) { const x = c * 40 + 6; L.rect(x, rail + 9, 30, 46, P.w0); L.rect(x + 1, rail + 10, 29, 45, P.w2); L.rect(x + 3, rail + 12, 26, 42, P.w1); }
    L.rect(x0, 154, x1 - x0, 2, P.ink); L.rect(x0, 156, x1 - x0, 5, P.w3); L.rect(x0, 156, x1 - x0, 1, P.w4); L.rect(x0, 161, x1 - x0, 1, P.ink);
    for (let y = 162; y < y1; y++) for (let x = x0; x < x1; x++) { const r = Math.floor((y - 162) / 7), u = x + Math.floor(hash(r + 60) * 60), n = Math.floor(u / 60); L.px(x, y, (y - 162) % 7 === 0 || ((u % 60) + 60) % 60 === 0 ? P.w0 : hash(r * 91 + n) > 0.5 ? P.w2 : P.w1); }
    door(L); rack(L); portrait(L); plant(L, 352); table(L);
    // the morning comes through the door and lies across the wall
    const up = new Map([[P.t1, P.t3], [P.t2, P.t4], [P.t3, P.sun1], [P.t4, P.sun2]]), beam = (x, y) => { const u = x - 76 - y * 0.55; return u > 0 && u < 74 && y < rail - 2 ? (u % 38 < 33 ? Math.min(u, 74 - u) : 0) : 0; };
    for (let y = Math.max(y0, -40); y < rail; y++) for (let x = 60; x < 230; x++) { const b = beam(x, y), c = up.get(L.at(x, y)); if (c && b && (b > 4 || (x + y) & 1)) L.px(x, y, c); }
  }
  function door(L) {
    const x = 2, w = 62;
    L.rect(x - 6, 0, w + 12, 156, P.ink); L.rect(x - 5, 1, w + 10, 155, P.w3); L.rect(x - 5, 1, w + 10, 1, P.w5); L.rect(x - 5, 1, 1, 155, P.w4); L.rect(x + w + 3, 2, 2, 154, P.w2);
    L.rect(x - 1, 6, w + 2, 150, P.ink); L.rect(x, 7, w, 149, P.red); L.rect(x, 7, 1, 149, P.redL); L.rect(x + w - 2, 7, 2, 149, P.redD);
    // glass with the street behind it
    L.rect(x + 9, 14, 44, 62, P.redD); L.rect(x + 10, 15, 42, 60, P.ink); L.rect(x + 11, 16, 40, 58, P.dayD);
    const G = [P.dayD, P.day]; for (let j = 0; j < 58; j++) for (let i = 0; i < 40; i++) if (Math.hypot(i - 24, j - 14) < 17 || (Math.hypot(i - 24, j - 14) < 24 && (i + j) & 1)) L.px(x + 11 + i, 16 + j, P.day);
    L.poly([[x + 11, 58], [x + 20, 50], [x + 28, 55], [x + 38, 46], [x + 51, 54], [x + 51, 74], [x + 11, 74]], P.greenL, { clip: G }); L.poly([[x + 11, 66], [x + 26, 60], [x + 51, 66], [x + 51, 74], [x + 11, 74]], P.green, { clip: true });
    L.rect(x + 30, 15, 2, 60, P.redD); L.rect(x + 10, 43, 42, 2, P.redD); L.rect(x + 30, 15, 1, 60, P.redL); L.rect(x + 10, 43, 42, 1, P.redL);
    // letter box, handle and lock
    L.rect(x + 17, 86, 28, 8, P.ink); L.rect(x + 18, 87, 26, 6, P.gold); L.rect(x + 18, 87, 26, 1, P.goldL); L.rect(x + 20, 90, 22, 1, P.goldD);
    L.rect(x + 53, 80, 6, 16, P.ink); L.rect(x + 54, 81, 4, 14, P.gold); L.rect(x + 54, 81, 1, 14, P.goldL); L.rect(x + 55, 90, 2, 3, P.ink); L.rect(x + 48, 83, 8, 4, P.ink); L.rect(x + 49, 84, 7, 2, P.goldL);
    for (const y of [104, 130]) { L.rect(x + 9, y, 44, 20, P.redD); L.rect(x + 11, y + 2, 42, 18, P.redL); L.rect(x + 11, y + 2, 41, 17, P.red); }
  }
  const TINY = { K: ["X.X", "X.X", "XX.", "X.X", "X.X"], E: ["XXX", "X..", "XX.", "X..", "XXX"], Y: ["X.X", "X.X", ".X.", ".X.", ".X."], S: ["XXX", "X..", "XXX", "..X", "XXX"] };
  function rack(L) { // where the keys should be
    L.rect(74, 26, 34, 15, P.ink); L.rect(75, 27, 32, 13, P.w3); L.rect(75, 27, 32, 1, P.w5); L.rect(75, 39, 32, 1, P.w2);
    [..."KEYS"].forEach((c, i) => L.stamp(82 + i * 5, 31, TINY[c].map((r) => r.replace(/X/g, "O")), { O: P.goldL }));
    for (const x of [79, 90, 101]) { L.rect(x, 40, 3, 5, P.ink); L.rect(x + 1, 40, 1, 4, P.goldL); L.rect(x - 1, 44, 5, 2, P.ink); L.rect(x, 44, 3, 1, P.gold); }
  }
  function portrait(L) { // himself, as a general
    const x = 230, y = 5;
    L.line([[x + 22, y - 11], [x + 6, y]], P.w0); L.line([[x + 22, y - 11], [x + 38, y]], P.w0); L.rect(x + 21, y - 13, 3, 3, P.goldL);
    L.rect(x - 1, y - 1, 46, 60, P.ink); L.rect(x, y, 44, 58, P.gold); L.rect(x, y, 44, 1, P.goldL); L.rect(x, y, 1, 58, P.goldL); L.rect(x + 42, y + 1, 2, 57, P.goldD); L.rect(x + 1, y + 56, 43, 2, P.goldD);
    for (let i = 4; i < 42; i += 6) { L.rect(x + i, y + 1, 2, 2, P.goldD); L.rect(x + i, y + 54, 2, 2, P.goldL); } for (let j = 8; j < 52; j += 6) { L.rect(x + 1, y + j, 2, 2, P.goldD); L.rect(x + 40, y + j, 2, 2, P.goldL); }
    L.rect(x + 5, y + 5, 34, 48, P.ink); L.rect(x + 6, y + 6, 32, 46, P.redD); L.poly([[x + 6, y + 6], [x + 20, y + 6], [x + 6, y + 30]], P.red);
    L.ox = x + 22; L.oy = y; const C = [P.redD, P.red];
    L.poly([[-15, 52], [-13, 40], [-6, 36], [7, 36], [13, 40], [15, 52]], P.ink); L.poly([[-14, 52], [-12, 41], [-6, 37], [7, 37], [12, 41], [14, 52]], P.blue); L.poly([[-14, 52], [-12, 41], [-7, 38], [-8, 52]], P.blueL);
    L.rect(-13, 41, 6, 2, P.goldL); L.rect(8, 41, 6, 2, P.gold); L.line([[0, 38], [0, 51]], P.goldL); for (const j of [42, 46, 50]) L.rect(2, j, 2, 1, P.goldL); L.rect(-7, 44, 3, 3, P.redL); L.rect(-7, 47, 3, 3, P.goldL);
    L.poly([[-10, 26], [-11, 15], [-5, 19], [5, 19], [11, 15], [11, 26], [9, 34], [4, 38], [-4, 38], [-9, 34]], P.ink); L.poly([[-9, 26], [-10, 17], [-5, 20], [5, 20], [10, 17], [10, 26], [8, 33], [3, 37], [-3, 37], [-8, 33]], P.o3); L.poly([[4, 20], [10, 17], [10, 26], [8, 33], [3, 37], [5, 28]], P.o2);
    L.poly([[-4, 30], [4, 30], [3, 37], [-3, 37]], P.c2); L.rect(-1, 30, 2, 1, P.n1); for (const s of [-7, 3]) { L.rect(s, 26, 4, 1, P.ink); L.rect(s + 1, 27, 2, 1, P.g2); } L.line([[-2, 33], [0, 32], [2, 33]], P.ink);
    for (const t of [-1, 1]) { L.poly(side(t, [[5, 14], [11, 5], [13, 6], [14, 18]]), P.ink); L.poly(side(t, [[7, 14], [11, 7], [12, 17]]), t < 0 ? P.o3 : P.o2); }
    L.poly([[-15, 19], [-9, 14], [-3, 11], [4, 11], [10, 14], [15, 19], [8, 20], [0, 18], [-8, 20]], P.ink); L.poly([[-12, 18], [-7, 14], [-2, 12], [3, 12], [8, 14], [12, 18], [6, 18], [0, 16], [-6, 18]], P.blue); L.line([[-11, 18], [-6, 17], [0, 16], [6, 17], [11, 18]], P.goldL); L.rect(-1, 13, 3, 2, P.redL);
    L.ox = L.oy = 0;
  }
  function plant(L, x) { // on the floor at the far end, for wide screens
    for (const [dx, dy, a, b] of [[-26, -64, -8, -30], [-14, -86, -2, -38], [4, -94, 4, -40], [20, -78, 8, -36], [30, -54, 10, -28], [-32, -40, -10, -20]]) {
      L.poly([[x + dx, 128 + dy], [x + a - 5, 128 + b], [x, 130], [x + a + 5, 128 + b]], P.ink); L.poly([[x + dx + 1, 130 + dy], [x + a - 3, 128 + b], [x, 129], [x + a + 3, 128 + b]], dx < 0 ? P.green : P.greenD); L.line([[x + dx + 1, 131 + dy], [x + a, 128 + b], [x, 128]], dx < 0 ? P.greenL : P.green);
    }
    L.poly([[x - 17, 124], [x + 17, 124], [x + 13, 160], [x - 13, 160]], P.ink); L.poly([[x - 15, 126], [x + 15, 126], [x + 11, 158], [x - 11, 158]], P.pot); L.poly([[x - 15, 126], [x - 8, 126], [x - 6, 158], [x - 11, 158]], P.potL); L.poly([[x + 8, 126], [x + 15, 126], [x + 11, 158], [x + 6, 158]], P.potD);
    L.rect(x - 19, 121, 38, 8, P.ink); L.rect(x - 18, 122, 36, 6, P.pot); L.rect(x - 18, 122, 36, 1, P.potL); L.rect(x + 9, 123, 9, 5, P.potD);
  }
  function table(L) {
    const a = 74, b = 322;
    for (const x of [a + 5, b - 13]) { L.rect(x - 1, 134, 10, 44, P.ink); L.rect(x, 134, 8, 43, P.w3); L.rect(x, 134, 2, 43, P.w5); L.rect(x + 6, 134, 2, 43, P.w2); }
    L.rect(a + 2, TOP + 5, b - a - 4, 30, P.ink); L.rect(a + 3, TOP + 6, b - a - 6, 28, P.w3); L.rect(a + 3, TOP + 6, b - a - 6, 2, P.w1); L.rect(a + 3, TOP + 33, b - a - 6, 1, P.w1);
    for (const x of [a + 12, a + 90, a + 168]) { L.rect(x, TOP + 11, 68, 19, P.w1); L.rect(x + 1, TOP + 12, 67, 18, P.w4); L.rect(x + 2, TOP + 13, 65, 16, P.w3); L.rect(x + 31, TOP + 18, 7, 6, P.ink); L.rect(x + 32, TOP + 19, 5, 4, P.gold); L.rect(x + 32, TOP + 19, 2, 2, P.goldL); }
    L.rect(a - 2, TOP - 2, b - a + 4, 8, P.ink); L.rect(a - 1, TOP - 1, b - a + 2, 6, P.w4); L.rect(a - 1, TOP - 1, b - a + 2, 1, P.w5); L.rect(a - 1, TOP + 4, b - a + 2, 1, P.w2);
    for (let i = 0; i < 18; i++) L.rect(a + 4 + Math.floor(hash(i + 7) * (b - a - 24)), TOP + 1 + (i % 3), 5 + Math.floor(hash(i + 17) * 9), 1, P.w3);
    // the post he has been sitting on, and a cup he hasn't pushed off yet
    L.poly([[254, 104], [258, 100], [287, 100], [284, 104]], P.ink); L.poly([[256, 103], [259, 101], [285, 101], [283, 103]], P.c3); L.rect(262, 102, 9, 1, P.s1);
    L.rect(294, 88, 15, 16, P.ink); L.rect(295, 89, 13, 14, P.blueL); L.rect(295, 89, 3, 14, P.s2); L.rect(304, 89, 4, 14, P.blue); L.rect(295, 89, 13, 1, P.s3); L.rect(308, 92, 5, 8, P.ink); L.rect(309, 94, 2, 4, P.t2);
  }
  const HALL = (() => { const L = new Wide(); hall(L); return L; })();

  // ---------- body ----------
  const STRIPE = new Map([[P.o4, P.o2], [P.o3, P.o1], [P.o2, P.o1], [P.o5, P.o3]]);
  const stripe = (L, p) => { const t = new Layer(); t.ox = L.ox; t.oy = L.oy; t.poly(p, 1); for (let i = 0; i < t.d.length; i++) if (t.d[i]) { const c = STRIPE.get(L.d[i]); if (c) L.d[i] = c; } };
  function tail(L, w) { // round the back and up behind him, with a tip that can't keep still
    L.clear(); L.ox = 160; const pts = []; for (let i = 0; i <= 40; i++) { const t = i / 40, late = t * t; pts.push([Math.round(58 + 44 * Math.sin(t * 1.9) + late * w * 0.7), Math.round(TOP - 9 + 5 * Math.sin(t * 3.1) - 25 * late), 8 - 2 * t]); }
    const disc = (x, y, r, c) => { for (let j = -9; j <= 9; j++) for (let i = -9; i <= 9; i++) if (i * i + j * j <= r * r) L.px(x + i, y + j, c); };
    for (const [x, y, r] of pts) disc(x, y, r + 1, P.ink); for (const [x, y, r] of pts) disc(x, y, r, P.o2); for (const [x, y, r] of pts) disc(x - 1, y - 1, r - 2, P.o3);
    pts.forEach(([x, y, r], i) => {
      if (i % 7 === 3 && i < 33) { const [u, v] = pts[i + 1], [p, q] = pts[i - 1], n = Math.hypot(u - p, v - q), nx = (q - v) / n, ny = (u - p) / n; for (let k = -r; k <= r; k += 0.5) L.rect(Math.round(x + nx * k), Math.round(y + ny * k), 3, 2, P.o1, [P.o2, P.o3]); }
      if (i > 35) disc(x, y, r, P.c1);
    }); for (const [x, y, r] of pts.slice(36)) disc(x - 1, y - 1, r - 2, P.c2);
  }
  function body(L, a) {
    L.clear(); L.ox = 160; L.oy = -a.breath; const f = a.puff;
    const mass = [[0, 60], [30, 66], [52 + f, 74], [68 + f, 84], [76 + f, 96], [76 + f, TOP], [0, TOP]].map(([x, y]) => [x, y === TOP ? TOP + a.breath : y]);
    L.poly(mir(mass), P.o3); L.poly([[26, 62], [52 + f, 74], [68 + f, 84], [76 + f, 96], [78 + f, TOP + 2], [40, TOP + 2], [50, 92]], P.o2, { clip: true }); L.poly([[60 + f, 78], [68 + f, 84], [78 + f, 96], [78 + f, TOP + 2], [62, TOP + 2], [68, 94]], P.o1, { clip: true });
    L.poly([[-30, 66], [-52 - f, 74], [-68 - f, 84], [-74 - f, 94], [-60, 88], [-44, 80]], P.o4, { clip: true }); L.poly([[-44, 71], [-54 - f, 75], [-64 - f, 81], [-54, 79]], P.o5, { clip: true });
    for (const s of [-1, 1]) for (const p of [[[50 + f, 72], [58 + f, 76], [54, 88], [48, 96], [49, 84]], [[64 + f, 80], [70 + f, 86], [66, 95], [60, 102], [62, 92]]]) stripe(L, side(s, p));
    // cream bib in three tufts
    L.poly([[-24, 84], [24, 84], [20, TOP], [-20, TOP]], P.c2); L.poly([[8, 84], [24, 84], [20, TOP], [10, TOP]], P.c1); for (const [x, y] of [[-14, 96], [-4, 99], [6, 97]]) L.line([[x, y - 5], [x + 2, y], [x + 4, y - 4]], P.c1);
    if (f) for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const t = i / 8, x = 36 + t * 45, y = 66 + t * t * 30; L.poly(side(s, [[x - 4, y + 3], [x + 5, y - 5], [x + 5, y + 5]].map((q) => q.map(Math.round))), s < 0 ? P.o4 : P.o2); }
    L.rim(-1, 70, TOP - 6, P.o5, 0, 1); L.rim(1, 74, TOP - 4, P.t4, 0, 1);
  }
  const KEY = [
    "..KKKKK....", ".KgLLggK...", "KgLKKKggK..", "KLK...KgK..", "KLK...KgK..", "KgLKKKggK..", ".KgLggdK...", "..KKgKK....", "..KLdK.....", "..KLdKKK...", "..KLddLK...", "..KLdKKK...", "..KLddLK...", "..KLdKK....", "...KK......",
  ];
  function keys(L, x, y, swing) { // a ring, a house key and a little fish
    for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) { const d = i * i + j * j; if (d <= 29 && d >= 8) L.px(x + i, y + j, d > 20 || d < 12 ? P.ink : i + j < 0 ? P.s3 : P.s1); }
    L.stamp(x - 9 + swing, y + 3, KEY, { K: P.ink, g: P.gold, L: P.goldL, d: P.goldD }); L.stamp(x + 1 + swing, y + 4, ["..K..", ".KsK.", "KSssK", "KKSsK", "KSssK", ".KsK.", ".KKK.", "KsKsK", ".K.K."], { K: P.ink, s: P.redL, S: P.goldL });
  }
  function paw(L, x, y, s, claws) {
    const f = (p) => p.map(([u, v]) => [x + s * u, y + v]);
    L.poly(f([[-15, 6], [-14, -3], [-8, -8], [6, -8], [13, -4], [15, 5], [12, 10], [-12, 10]]), P.ink); L.poly(f([[-14, 5], [-13, -2], [-7, -7], [5, -7], [12, -3], [14, 5], [11, 9], [-11, 9]]), P.o3); L.poly([[x - 13, y + 3], [x - 12, y - 2], [x - 6, y - 7], [x + 3, y - 7], [x - 4, y - 3], [x - 8, y + 4]], P.o4);
    L.poly(f([[-14, 5], [-12, 0], [-4, -1], [4, -1], [11, 0], [14, 5], [11, 9], [-11, 9]]), P.c2); L.rect(x + 5, y + 1, 7, 7, P.c1, [P.c2]); L.rect(x - 10, y, 9, 1, P.c3, [P.c2]);
    for (const u of [-5, 4]) L.line([[x + u, y + 3], [x + u, y + 8]], P.c0);
    if (claws) for (const u of [-10, 0, 9]) { L.poly([[x + u - 2, y + 8], [x + u + 3, y + 8], [x + u + 1, y + 15]], P.ink); L.poly([[x + u - 1, y + 8], [x + u + 2, y + 8], [x + u + 1, y + 13]], P.s3); }
  }

  // ---------- head ----------
  function ear(L, s, flat) {
    const f = (p) => side(s, p.map(([x, y]) => (flat ? [x + Math.round((44 - y) * 0.55), y + Math.round((44 - y) * 0.62)] : [x, y]))), A = s < 0;
    L.poly(f([[13, 30], [21, 14], [35, 1], [40, 1], [46, 20], [48, 44], [30, 44]]), P.ink); L.poly(f([[15, 31], [22, 16], [35, 4], [39, 4], [44, 21], [46, 44], [30, 44]]), A ? P.o4 : P.o2);
    if (A) L.line(f([[16, 29], [23, 16], [35, 5]]), P.o5);
    L.poly(f([[22, 33], [26, 20], [35, 10], [38, 12], [41, 26], [40, 40], [30, 40]]), P.n0); L.poly(f([[29, 34], [31, 22], [36, 14], [38, 24], [38, 38], [32, 40]]), A ? P.n1 : P.n0);
  }
  function eye(L, s, a) {
    const A = s < 0, R = 12, cx = 21, cy = 55, tilt = (i) => Math.round(-i * 0.16), bow = (i) => Math.sqrt(Math.max(0, 1 - (i / (R + 0.6)) ** 2));
    const up = (i) => { const t = -Math.round(bow(i) ** 0.8 * 10); return tilt(i) + Math.max(t, Math.round(-10 + a.lid - (A ? 0 : a.browR) + (a.mad ? -i * -0.25 - 1 : 0))); }, lo = (i) => tilt(i) + Math.round(bow(i) * 8) - a.squint;
    L.oy += cy;
    for (let i = -R - 2; i <= R + 2; i++) { const e = Math.max(-R, Math.min(R, i)); if (lo(e) > up(e)) L.rect(s * (cx + i), up(e) - 3, 1, lo(e) - up(e) + 5, P.ink); else L.rect(s * (cx + i), lo(e) - 1, 1, 2, P.ink); }
    for (let i = -R; i <= R; i++) for (let y = up(i); y <= lo(i) && lo(i) > up(i); y++) {
      const dx = s * i - a.look * 3, d = Math.hypot(dx * 0.85, y - 1), wide = a.pupil * Math.sqrt(Math.max(0, 1 - ((y + 0.5) / 9) ** 2));
      let c = d < 5 ? P.g3 : d < 9 ? P.g2 : P.g1; if (y === up(i) || y === up(i) + 1) c = c === P.g3 ? P.g2 : c === P.g2 ? P.g1 : P.g0; if (Math.abs(dx) <= wide) c = P.ink; L.px(s * (cx + i), y, c);
    }
    if (lo(0) - up(0) > 6) { const x = s * cx + a.look * 3 - 5; L.rect(x, Math.max(up(0) + 2, -4), 3, 3, P.c3); }
    if (lo(0) > up(0)) for (let i = -9; i <= 9; i++) L.px(s * (cx + i), up(i) - 4, A ? P.o5 : P.o3); // the lid catches the light
    L.oy -= cy;
  }
  function head(L, a) {
    L.clear(); L.ox = 160; L.oy = DROP; const q = a.puff ? 4 : 0;
    ear(L, 1, a.ears); ear(L, -1, a.ears);
    const face = [[0, 27], [14, 27], [30, 31], [42, 40], [48, 52], [49, 62], [57 + q, 67], [50, 70], [56 + q, 77], [47, 78], [50 + q, 86], [40, 85], [30, 92], [14, 97], [0, 98]];
    L.poly(mir(face.map(([x, y], i) => [x + (i > 1 ? 1 : 0), i < 3 ? y - 1 : y + 1])), P.ink); L.poly(mir(face), P.o3);
    L.poly([[14, 27], [30, 31], [42, 40], [48, 52], [49, 62], [57 + q, 67], [50, 70], [56 + q, 77], [47, 78], [50 + q, 86], [40, 85], [30, 92], [14, 97], [26, 84], [34, 70], [34, 50], [26, 36]], P.o2); L.poly([[42, 40], [48, 52], [49, 62], [57 + q, 67], [50, 70], [56 + q, 77], [47, 78], [50 + q, 86], [40, 85], [44, 72], [42, 56]], P.o1);
    L.poly([[-12, 28], [-30, 32], [-41, 41], [-47, 54], [-47, 64], [-40, 60], [-38, 48], [-28, 38], [-14, 34]], P.o4); L.poly([[-20, 30], [-31, 34], [-39, 42], [-34, 42], [-26, 36]], P.o5); L.poly([[-46, 68], [-38, 66], [-32, 74], [-36, 84], [-46, 82]], P.o4);
    // the M every tabby has, and stripes along his cheeks
    for (const p of [[[-2, 27], [3, 27], [2, 43], [0, 46], [-1, 43]], [[-9, 27], [-5, 27], [-5, 38], [-8, 43], [-9, 36]], [[5, 27], [9, 27], [10, 36], [9, 43], [6, 38]], [[-19, 28], [-15, 27], [-13, 34], [-17, 41], [-20, 36]], [[15, 27], [19, 28], [21, 36], [18, 41], [14, 34]]]) stripe(L, p);
    for (const s of [-1, 1]) for (const p of [[[49, 57], [38, 60], [35, 63], [49, 62]], [[51, 70], [39, 69], [34, 71], [48, 74]], [[47, 80], [37, 77], [33, 78], [44, 84]]]) stripe(L, side(s, p));
    // round the eyes, and down the nose
    L.poly([[-34, 62], [-24, 68], [-11, 64], [-8, 60], [-10, 70], [-24, 74]], P.c2); L.poly([[34, 62], [24, 68], [11, 64], [8, 60], [10, 70], [24, 74]], P.c1);
    L.poly([[-6, 44], [6, 44], [8, 60], [7, 68], [-7, 68], [-8, 60]], P.o3); L.poly([[-5, 46], [0, 46], [1, 66], [-6, 66], [-6, 58]], P.o4); L.poly([[-3, 50], [-1, 50], [0, 63], [-4, 63]], P.o5); L.poly([[4, 46], [7, 50], [8, 66], [4, 67]], P.o2);
    // muzzle
    if (a.mouth === "hiss") {
      L.poly([[0, 72], [16, 71], [21, 78], [18, 88], [9, 95], [-9, 95], [-18, 88], [-21, 78], [-16, 71]], P.ink); L.poly([[-15, 91], [-9, 95], [9, 95], [15, 91], [11, 97], [0, 99], [-11, 97]], P.c2); L.poly([[4, 95], [9, 95], [15, 91], [11, 97], [2, 99]], P.c1); L.poly([[0, 75], [14, 74], [18, 80], [15, 87], [8, 92], [-8, 92], [-15, 87], [-18, 80], [-14, 74]], P.n0); L.poly([[-9, 86], [-3, 82], [4, 82], [10, 86], [7, 91], [-7, 91]], P.tongue); L.rect(-1, 83, 2, 6, P.n0);
      for (const [x, h] of [[-13, 11], [10, 11]]) { L.poly([[x - 1, 74], [x + 5, 74], [x + 2, 75 + h]], P.ink); L.poly([[x, 74], [x + 4, 74], [x + 2, 73 + h]], P.c3); } for (const x of [-10, 7]) L.poly([[x, 91], [x + 4, 91], [x + 2, 85]], P.c3); for (let x = -5; x < 6; x += 3) L.rect(x, 75, 2, 2, P.c3);
      L.poly([[-22, 70], [-12, 64], [0, 67], [12, 64], [22, 70], [16, 75], [0, 74], [-16, 75]], P.c2); L.poly([[4, 67], [12, 64], [22, 70], [16, 75], [4, 74]], P.c1);
    } else {
      const m = a.mouth === "open" ? 4 : 0;
      if (m) { L.poly([[-8, 82], [8, 82], [7, 92], [3, 96], [-3, 96], [-7, 92]], P.ink); L.poly([[-4, 90], [0, 88], [4, 90], [3, 94], [-3, 94]], P.tongue); L.rect(-5, 84, 2, 3, P.c3); L.rect(4, 84, 2, 3, P.c3); }
      L.poly([[-12, 88 + m], [12, 88 + m], [9, 95 + (m >> 1)], [0, 97 + (m >> 1)], [-9, 95 + (m >> 1)]], P.c2); if (m) L.poly([[-8, 83], [8, 83], [5, 91], [-5, 91]], P.ink), L.poly([[-3, 88], [3, 88], [3, 91], [-3, 91]], P.tongue), L.rect(-5, 84, 2, 3, P.c3), L.rect(4, 84, 2, 3, P.c3);
      L.poly([[4, 88 + m], [12, 88 + m], [9, 95 + (m >> 1)], [2, 97 + (m >> 1)]], P.c1);
      L.poly([[0, 70], [-8, 69], [-19, 74], [-22, 81], [-16, 87], [-6, 87], [0, 82]], P.c2); L.poly([[0, 70], [8, 69], [19, 74], [22, 81], [16, 87], [6, 87], [0, 82]], P.c2); L.poly([[8, 82], [20, 76], [22, 81], [16, 87], [6, 87]], P.c1); L.poly([[-16, 73], [-8, 71], [-6, 76], [-14, 79]], P.c3);
      const up = a.mouth === "smirk" ? 4 : 0; L.line([[-19, 84], [-16, 87], [-6, 87], [-1, 83], [0, 78]], P.c0); if (!up) L.line([[0, 83], [6, 87], [16, 87], [20, 84], [22, 82]], P.c0); L.line([[-8, 87], [-1, 83], [1, 83], [8, 87]], P.ink); if (up) L.line([[8, 87], [15, 87], [20, 84], [25, 78]], P.ink), L.line([[9, 88], [16, 88], [21, 85]], P.ink);
    }
    for (const [x, y] of [[-15, 77], [-12, 81], [-17, 82], [14, 77], [11, 81], [16, 82]]) if (a.mouth !== "hiss") L.px(x, y, P.c0);
    L.poly([[-7, 65], [7, 65], [6, 69], [1, 74], [-1, 74], [-6, 69]], P.ink); L.poly([[-6, 66], [6, 66], [4, 69], [1, 72], [-1, 72], [-4, 69]], P.n1); L.rect(-4, 66, 4, 2, P.n2); L.rect(-4, 69, 2, 1, P.n0); L.rect(3, 69, 2, 1, P.n0);
    eye(L, -1, a); eye(L, 1, a);
    if (a.mad) for (const s of [-1, 1]) L.poly(side(s, [[6, 47], [12, 43], [30, 38], [36, 40], [22, 45], [10, 51]]), s < 0 ? P.o4 : P.o1);
    L.rim(-1, 48, 88, P.o5, 0, 1); L.rim(1, 48, 88, P.t4, 0, 1);
    L.ox = L.oy = 0; L.outline(P.ink); L.ox = 160; L.oy = DROP;
    // whiskers last, so they cross everything
    for (const s of [-1, 1]) for (const [y, u, v] of [[76, 68, 68], [79, 72, 78], [82, 66, 88]]) { const d = a.ears ? -8 : a.twitch; L.line(side(s, [[20, y], [42, Math.round((y + v) / 2) + (d >> 1)], [u, v + d]]), s < 0 ? P.c3 : P.c2); }
  }
  function swipe(L, t) { // three claw marks across the air
    if (t < 0 || t > 7) return; const n = Math.min(1, (t + 1) / 3), gone = Math.max(0, t - 3) / 5;
    for (let i = 0; i < 3; i++) { const a = [-62 + i * 13, 18 + i * 3], b = [-26 + i * 13, 98 + i * 2], at = (k) => [160 + Math.round(a[0] + (b[0] - a[0]) * k + Math.sin(k * 3.1) * -9), Math.round(a[1] + (b[1] - a[1]) * k)]; for (let k = gone; k < n; k += 0.012) { const [x, y] = at(k), w = Math.max(1, Math.round(4 * Math.sin(((k - gone) / Math.max(0.01, n - gone)) * 3.1))); L.rect(x - 1, y, w + 2, 1, P.ink); L.rect(x, y, w, 1, P.s3); } }
  }

  // ---------- acting ----------
  function pose(mood, f) {
    const c = Math.floor((f % 48) / 6), b = f % LOOP, a = { lid: 7, squint: 0, look: 0, pupil: 2, mouth: "flat", ears: 0, puff: 0, mad: false, browR: 0, twitch: 0, hx: 0, hy: -[0, 0, 0, 1, 1, 1, 0, 0][c], breath: [0, 0, 1, 1, 1, 1, 0, 0][c], wag: [0, 0, 2, 5, 7, 5, 2, 0][Math.floor(f / 3) % 8], paw: 0, swipe: -1 };
    if (mood !== "angry") {
      if (b >= 30 && b < 44) a.lid = b < 32 || b > 41 ? 11 : 20; // a long, slow blink. He's in no hurry
      a.look = b >= 54 && b < 66 ? 1 : b >= 74 && b < 84 ? -1 : 0; a.twitch = b >= 48 && b < 50 ? -3 : 0;
    }
    if (mood === "talk") { a.mouth = ["open", "flat", "open", "open", "flat", "flat", "open", "flat"][Math.floor(f / 3) % 8]; a.lid = Math.min(a.lid, 6); }
    if (mood === "smirk") { a.mouth = "smirk"; a.pupil = 5; a.lid = f % 48 < 40 ? 5 : 11; a.browR = a.lid > 6 ? 0 : 3; a.squint = 1; a.wag = [0, 4, 8, 10, 8, 4][Math.floor(f / 4) % 6]; }
    if (mood === "angry") {
      a.hy = a.breath = 0; a.wag = [-6, 8][(f >> 1) & 1];
      if (f < 5) { a.lid = 9; a.ears = 1; a.hy = 2; a.pupil = 1; }
      else { a.mad = true; a.ears = 1; a.puff = 7; a.lid = 2; a.pupil = 1; a.mouth = f < 24 || f % 24 < 14 ? "hiss" : "flat"; a.hy = f < 7 ? -3 : 0; a.paw = f < 9 ? 1 : 0; a.swipe = f - 5; if (f < 24) a.hx = (f >> 1) & 1 ? 1 : -1; else a.hx = f % 12 < 2 ? 1 : 0; }
    }
    return a;
  }

  const lb = new Layer(), lh = new Layer(), lt = new Layer(), MOTES = [[2600, 3, P.sun3, 1, 40], [5200, 4, P.dayD, 1, 700]];
  // Options for the game: sign(out) paints on the wall behind him, open is how many frames ago he
  // gave in, calm turns off shaking and drifting dust.
  function draw(out, mood, frame, since = frame, { sign, open = 0, calm = false } = {}) {
    const f = frame % LOOP, a = pose(mood, mood === "angry" ? (since < 48 ? since : 24 + (since % 24)) : since % LOOP); if (calm) a.hx = 0;
    out.clear(); out.over(HALL); if (sign) sign(out);
    if (!calm) specks((x, y, c) => out.px(x, y, c), frame, 0, 0, W, 104, MOTES, (x, y) => y < 92);
    tail(lt, a.wag); out.over(lt); body(lb, a); lb.ox = lb.oy = 0; lb.outline(P.ink); out.over(lb); head(lh, a); out.over(lh, a.hx, a.hy);
    // Winning: he looks at you, and pushes your keys off the table, a shove at a time
    const shove = Math.min(3, open >> 3) * 6, fall = Math.max(0, open - 26), kx = 111 - shove, ky = TOP + Math.round((fall * fall) / 3);
    if (fall < 16) keys(out, kx, ky, open > 26 ? 0 : calm ? 0 : [0, 0, 1, 1, 0, 0, -1, -1][(f >> 2) % 8]);
    paw(out, 128 - shove + (open && open < 26 ? [0, 3][(open >> 2) & 1] : 0), TOP - 2 - (a.paw ? 30 : 0), 1, a.paw); paw(out, 188, TOP - 2, -1, false);
    swipe(out, a.swipe);
  }
  root.Cat = { draw, LOOP, FPS: 12, moods: ["idle", "talk", "smirk", "angry"], street: { around: around(hall), weather: (put, t, x0, y0, x1, y1) => specks(put, t, x0, y0, x1, y1, MOTES) } };
})(typeof window === "undefined" ? globalThis : window);
