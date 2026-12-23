// Level 2: the Guard, at a castle gate in the snow.
// Drawn on a 320x180 grid. x is measured from the middle of his face.
(function (root) {
  const { W, H, Layer, rgb, hash } = root.Pixel;
  const LOOP = 96; // 8 seconds at 12 frames a second, so slow snow can loop
  const DROP = 9;
  const P = {};
  Object.entries({
    ink: "#110d1e",
    s1: "#41203f", s2: "#74384f", s3: "#a85a55", s4: "#cf8763", s5: "#eab183", s6: "#ffdcae", nose: "#c96f5a",
    m0: "#1a1830", m1: "#2d3050", m2: "#48567c", m3: "#7089a8", m4: "#a9c5d3", m5: "#eaf7f0",
    g0: "#453d5c", g1: "#5b5a7c", g2: "#8b8ba6", g3: "#bfc0cd", g4: "#eeeae4",
    f0: "#241a30", f1: "#3f2a40", f2: "#624250", f3: "#8d6560", f4: "#b98d74",
    r0: "#47122f", r1: "#7d1c3a", r2: "#b92f42", r3: "#e85d4f",
    gold: "#e8a33d", goldL: "#ffe08a", goldD: "#8a4a2f",
    o1: "#5b2338", o2: "#9c3b34", o3: "#e06a2c", o4: "#ffab3d", o5: "#ffe891",
    b0: "#151226", b1: "#211d38", b2: "#2f2b4d", b3: "#443f66",
    k0: "#1b1a3d", k1: "#2b2a5c", k2: "#4a3c78", k3: "#7a4f86", k4: "#b5688a",
    moon: "#f4ecd2", moonD: "#c9b9c4", blue: "#6fb7f0", blueL: "#c8ebff", blueD: "#355f9e",
    n1: "#7c86b8", n2: "#b9c9e6", n3: "#f2f8ff",
    eyeW: "#efe3dc", eyeS: "#a98fa8", iris: "#7a5a2c", irisL: "#d9a441", blind: "#c4d6df", blindD: "#8ba4b8",
    wood: "#5d3a35", woodL: "#8f5c44", woodD: "#33202c", maw: "#2a0f22",
  }).forEach(([k, v]) => (P[k] = rgb(v)));
  const flip = (p) => p.map(([x, y]) => [-x, y]);
  const mir = (p) => p.concat(flip(p).reverse());

  // ---------- castle ----------
  function castle(barred = true) {
    const L = new Layer();
    // dusk sky: flat bands with a checkered row between each
    const band = [[0, P.k0], [26, P.k1], [58, P.k2], [88, P.k3], [108, P.k4]];
    band.forEach(([y, c], i) => { L.rect(0, y, W, H - y, c); if (i) for (let j = 1; j < 7; j++) for (let x = 0; x < W; x++) if (j < 4 ? (x + j) & 1 : !(j & 1) && !(x & 3)) L.px(x, y - j, c); });
    for (let i = 0; i < 22; i++) L.px(200 + Math.floor(hash(i + 5) * 118), Math.floor(hash(i + 60) * 56), i % 4 ? P.n1 : P.n3);
    const disc = (cx, cy, r, c, skip) => { for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.6 && !(skip && (x + y) & 1)) L.px(cx + x, cy + y, c); };
    L.ox = -33; // between his plume and the trust meter
    disc(272, 38, 22, P.k2, true); disc(272, 38, 15, P.moon); L.poly([[277, 26], [288, 33], [287, 45], [277, 53], [268, 53], [280, 44]], P.moonD);
    disc(267, 34, 3, P.moonD); disc(274, 43, 2, P.moonD); disc(266, 44, 1, P.moonD); L.rect(265, 27, 4, 1, P.n3);
    L.ox = 0;
    // far hills and a tower with its lights on
    L.poly([[190, 118], [214, 98], [232, 106], [250, 88], [272, 104], [296, 92], [320, 108], [320, 180], [190, 180]], P.k2);
    L.poly([[214, 98], [222, 102], [216, 105], [210, 102]], P.n1); L.poly([[250, 88], [259, 94], [252, 98], [244, 93]], P.n1); L.poly([[296, 92], [306, 98], [298, 100], [289, 96]], P.n1);
    L.rect(292, 72, 14, 60, P.k1); for (const x of [291, 296, 301]) L.rect(x, 68, 4, 5, P.k1); L.rect(297, 80, 3, 5, P.o4); L.rect(297, 96, 3, 4, P.o3);
    // battlement on the right, capped with snow
    for (let x = 206; x < W; x += 26) { stone(L, x, 116, 17, 14, x); L.rect(x, 114, 17, 3, P.n2); L.rect(x + 1, 113, 13, 1, P.n3); L.rect(x + 3, 117, 5, 1, P.n1); }
    stone(L, 196, 130, 124, 50, 7); L.rect(196, 129, 124, 2, P.n1);
    // gatehouse on the left
    stone(L, 0, 0, 206, H, 3); L.rect(204, 0, 2, H, P.ink); L.rect(203, 0, 1, H, P.b3);
    // arch
    const arch = (r, c, top) => { for (let y = 0; y < H - 40; y++) { const h = y < r ? Math.floor(Math.sqrt(r * r - (r - y) ** 2)) : r; L.rect(44 - h, top + y, h * 2, 1, c); } };
    arch(42, P.ink, 30); arch(41, P.b3, 31); arch(36, P.ink, 36);
    for (let a = 0; a < 9; a++) { const t = Math.PI * (a / 8); L.line([[Math.round(44 - 36 * Math.cos(t)), Math.round(72 - 36 * Math.sin(t))], [Math.round(44 - 41 * Math.cos(t)), Math.round(72 - 41 * Math.sin(t))]], P.ink); }
    arch(34, P.o1, 38); L.poly([[14, 100], [74, 100], [78, 180], [10, 180]], P.o2, { clip: [P.o1] });
    L.poly([[14, 90], [74, 90], [74, 100], [14, 100]], P.o2, { dither: 1, clip: [P.o1] }); L.poly([[26, 128], [62, 128], [70, 180], [18, 180]], P.o3, { dither: 1, clip: [P.o2] });
    // portcullis
    if (barred) for (let x = 14; x <= 74; x += 12) for (let y = 38; y < H; y++) if ([P.o1, P.o2, P.o3].includes(L.at(x + 1, y))) { L.rect(x - 1, y, 5, 1, P.ink); L.px(x, y, P.m2); L.px(x + 1, y, P.m1); }
    if (barred) for (let y = 52; y < H; y += 18) { for (let x = 10; x < 78; x++) if (L.at(x, y) !== P.b3) { L.rect(x, y, 1, 4, P.ink); L.px(x, y + 1, P.m1); } for (let x = 14; x <= 74; x += 12) { L.rect(x, y, 3, 3, P.m2); L.px(x, y, P.m4); } }
    // torch bracket
    L.poly([[100, 88], [114, 88], [111, 98], [108, 112], [106, 112], [103, 98]], P.ink); L.poly([[102, 89], [112, 89], [110, 96], [104, 96]], P.m1); L.rect(102, 89, 10, 1, P.m3); L.rect(105, 97, 4, 13, P.wood); L.rect(105, 97, 1, 13, P.woodL);
    return L;
  }
  function stone(L, x0, y0, w, h, seed) {
    L.rect(x0, y0, w, h, P.b0);
    for (let r = 0; r * 13 < h; r++) for (let x = -(((r * 11 + seed) % 5) * 5), n = 0; x < w; n++) {
      const v = hash(seed * 991 + r * 77 + n), bw = 17 + Math.floor(v * 13), a = Math.max(0, x), b = Math.min(w, x + bw - 1), y = r * 13, hh = Math.min(12, h - y);
      if (b > a) {
        L.rect(x0 + a, y0 + y, b - a, hh, v > 0.7 ? P.b2 : P.b1); L.rect(x0 + a, y0 + y, Math.max(0, b - a - 2), 1, v > 0.4 ? P.b3 : P.b2); if (a === x) L.rect(x0 + a, y0 + y, 1, hh - 2, P.b2);
        if (v > 0.55 && b - a > 14 && hh > 9) { L.rect(x0 + a + 5, y0 + y + 5, 6, 1, P.b0); L.rect(x0 + a + 9, y0 + y + 6, 4, 1, P.b0); }
      }
      x += bw;
    }
  }
  // Torch light falls on the stones in rings, and swells between two sizes
  function lit(big) {
    const L = new Layer(); L.over(CASTLE); const cx = 107, cy = 78, r = big ? 4 : 0;
    const up = [[P.b0, P.o1], [P.b1, P.o1], [P.b2, P.o2], [P.b3, P.o3]];
    for (let y = 0; y < H; y++) for (let x = 0; x < 203; x++) {
      const d = Math.hypot(x - cx, (y - cy) * 0.92), c = L.at(x, y), m = up.find((u) => u[0] === c);
      if (!m) continue;
      if (d < 22 + r || (d < 32 + r && (x + y) & 1) || (d < 46 + r && !(y & 1) && !((x + (y >> 1)) & 1))) L.px(x, y, m[1]);
    }
    return L;
  }
  const CASTLE = castle(), GLOW = [lit(false), lit(true)];

  // Winning: the portcullis jerks up a notch every 2 frames until only its teeth show
  const BARE = castle(false), LIFT = 124, FIRE = [P.o1, P.o2, P.o3];
  function raise(L, open) {
    const up = Math.min(LIFT, (open >> 1) * 16); if (!up) return;
    const bar = (x, y) => y < H && CASTLE.d[y * W + x] !== BARE.d[y * W + x];
    for (let y = 30; y < H; y++) for (let x = 4; x < 84; x++) {
      const i = y * W + x; if (bar(x, y)) L.d[i] = BARE.d[i];
      if (bar(x, y + up) && FIRE.includes(BARE.d[i])) L.d[i] = CASTLE.d[i + up * W];
    }
    for (let x = 14; x <= 74; x += 12) for (let j = 0; j < 5; j++) L.rect(x - 1 + (j >> 1), H - up + j, 5 - (j >> 1) * 2, 1, j > 2 ? P.m4 : P.ink, FIRE);
  }

  const FLAMES = [
    [[-6, 0], [-8, -8], [-5, -15], [-4, -9], [-1, -24], [3, -13], [6, -18], [7, -7], [5, 0]],
    [[-6, 0], [-7, -9], [-7, -17], [-2, -11], [1, -21], [4, -12], [8, -14], [7, -6], [5, 0]],
    [[-6, 0], [-8, -6], [-6, -13], [-2, -13], [3, -26], [4, -14], [7, -11], [7, -5], [5, 0]],
    [[-6, 0], [-7, -8], [-4, -19], [-2, -12], [-1, -17], [3, -15], [6, -21], [8, -8], [5, 0]],
  ];
  function flame(L, f) {
    const p = FLAMES[[0, 2, 1, 3, 0, 1, 3, 2][(f >> 1) % 8]], at = (k, dy) => p.map(([x, y]) => [Math.round(x * k), Math.round(y * k) - dy]);
    L.ox = 107; L.oy = 89;
    L.poly(at(1, 0), P.o3); L.poly(at(0.74, 0), P.o4); L.poly(at(0.45, 0), P.o5);
    for (let i = 0; i < 3; i++) { const t = ((f >> 1) + i * 5) % 16; if (t < 10) L.px([-3, 4, 1][i] + ((t >> 1) & 1 ? 1 : -1), -20 - t * 3, t < 5 ? P.o5 : P.o3); }
    L.ox = L.oy = 0;
  }

  // ---------- body ----------
  function plate(L, s) { // shoulder armour: three overlapping lames
    const m = (p) => (s < 0 ? p : flip(p)), A = s < 0;
    [[[-34, 118], [-60, 116], [-84, 126], [-98, 146], [-96, 156], [-70, 146], [-40, 142]], [[-44, 138], [-72, 142], [-96, 152], [-100, 166], [-72, 160], [-46, 158]], [[-50, 154], [-74, 157], [-99, 163], [-101, 180], [-74, 178], [-52, 176]]].reverse().forEach((p, i) => {
      L.poly(m(p), P.ink); const q = p.map(([x, y]) => [Math.round(x * 0.97) - 1, y + 2]); L.poly(m(q), A ? P.m2 : P.m1);
      const [a, b, c, d] = q; L.poly(m([a, b, c, d, [d[0] + 5, d[1] - 1], [c[0] + 3, c[1] + 6], [b[0] + 2, b[1] + 6], [a[0], a[1] + 7]]), A ? P.m3 : P.m2);
      if (A) L.line([[b[0] + 6, b[1] + 1], [c[0] + 2, c[1] + 1]], P.m4);
      const x = q[q.length - 1][0] - 4, y = q[q.length - 1][1] - 5; L.rect(s < 0 ? x : -x - 2, y, 2, 2, P.gold); L.px(s < 0 ? x : -x - 2, y, P.goldL);
    });
  }
  function body(L, breath, tense) {
    L.clear(); L.ox = 160; L.oy = DROP - breath - tense;
    L.poly(mir([[0, 100], [40, 112], [78, 122], [98, 146], [102, 190], [0, 190]]), P.m0);
    // tabard with a locked keyhole for a crest
    L.poly(mir([[0, 118], [36, 124], [46, 190], [0, 190]]), P.r1); L.poly([[-36, 124], [-12, 120], [-16, 190], [-46, 190]], P.r2); L.poly([[-34, 128], [-27, 126], [-34, 190], [-42, 190]], P.r3);
    L.poly([[20, 122], [28, 124], [34, 190], [24, 190]], P.r0); L.poly([[-13, 130], [-9, 130], [-12, 190], [-17, 190]], P.r1);
    L.poly(mir([[0, 142], [13, 145], [13, 158], [8, 167], [0, 172]]), P.ink); L.poly(mir([[0, 143], [12, 146], [12, 158], [7, 166], [0, 171]]), P.gold); L.line([[-11, 146], [-1, 144]], P.goldL); L.line([[-11, 147], [-11, 157]], P.goldL); L.poly([[4, 145], [11, 147], [11, 158], [6, 166], [1, 170], [6, 158]], P.goldD);
    L.rect(-2, 150, 5, 5, P.ink); L.rect(-3, 151, 7, 3, P.ink); L.poly([[-1, 155], [2, 155], [4, 163], [-3, 163]], P.ink);
    plate(L, 1); plate(L, -1);
    // fur collar, built from tufts in three rows
    const tuft = (x, y, s, dark, mid, lite) => { L.poly([[x - 6 * s, y - 5], [x + 6 * s, y - 6], [x + 5 * s, y + 4], [x + 2 * s, y + 11], [x - 1 * s, y + 5], [x - 4 * s, y + 9]], dark); L.poly([[x - 4 * s, y - 5], [x + 4 * s, y - 5], [x + 3 * s, y + 2], [x + 1 * s, y + 6], [x - 2 * s, y + 2]], mid); if (lite) L.line([[x - 2 * s, y - 4], [x - 3 * s, y]], lite); };
    L.poly(mir([[0, 96], [28, 98], [44, 106], [58, 120], [54, 130], [30, 136], [0, 138]]), P.f0);
    [[134, 7, 9], [126, 9, 11], [117, 10, 12], [108, 9, 11]].forEach(([y, n, gap], r) => { for (let i = -n >> 1; i <= n >> 1; i++) { const x = i * gap + (r & 1 ? 5 : 0), yy = y - 4 + Math.floor((x * x) / 210), left = x < -4; if (Math.abs(x) < 60) tuft(x, yy, x < 0 ? 1 : -1, left ? P.f1 : P.f0, left ? P.f3 : P.f1, left ? (x < -22 ? P.f4 : P.f3) : P.f2); } });
    L.rim(-1, 104, 180, P.o3, 0, 1); L.rim(-1, 118, 150, P.o4, 0, 1); L.rim(1, 104, 180, P.blueD, 0, 2); L.rim(1, 110, 160, P.blue, 0, 1);
    // snow that has settled on him
    [[-86, -58, 0], [60, 88, 3], [-50, -34, 5], [36, 52, 2]].forEach(([a, b, s]) => { for (let x = a; x < b; x++) { let y = 90; while (y < 170 && !L.at(x, y)) y++; const h = 1 + Math.floor(hash(x * 3 + s) * 2.4); L.rect(x, y - h + 1, 1, h, x > 0 ? P.n2 : P.n3); L.px(x, y + 1, P.n1); } });
  }

  // ---------- face ----------
  const EYE = [
    "....KKKKKKKK....",
    "..KKKKKKKKKKKK..",
    ".KKwwiiiiiwwWKK.",
    "..wwWi*PPiWWWw..",
    "...wWiIPPiWWw...",
    "....wwIIIwww....",
    ".....uuuuuu.....",
  ];
  function eye(L, x, y, right, lid, look, blind, angry) {
    const map = { K: P.ink, w: P.eyeS, W: P.eyeW, i: P.iris, I: P.irisL, P: P.ink, "*": P.eyeW, u: P.s2 };
    if (blind) Object.assign(map, { i: P.blindD, I: P.blind, P: P.blind, W: P.blind });
    if (angry && !blind) Object.assign(map, { i: P.o3, I: P.o5 });
    const rows = EYE.map((r, j) => {
      if (j < 2 || j > 5 || !look) return r;
      const d = right ? -look : look, a = [...r].map((c) => ("iI*P".includes(c) ? "W" : c));
      [...r].forEach((c, k) => { if ("iI*P".includes(c) && "Ww".includes(a[k + d])) a[k + d] = c; }); return a.join("");
    });
    L.stamp(x, y, rows, map, { flip: right });
    if (!lid) return;
    const n = Math.min(lid, 4), skin = right ? P.s2 : P.s3;
    EYE.forEach((r, j) => { if (j < n) for (let i = 0; i < 16; i++) if (r[i] !== ".") L.px(x + i, y + j, skin); });
    for (let i = 2; i < 14; i++) L.px(x + i, y + n, P.ink);
    if (n >= 4) for (let i = 4; i < 12; i++) L.px(x + i, y + 5, P.ink); else for (let i = 3; i < 13; i++) L.px(x + i, y + n - 1, P.s1);
  }
  function brow(L, s, inn, out) { // bushy: a block with hairs breaking the edge
    const m = (p) => p.map(([x, y]) => [s * x, y]), left = s < 0;
    L.poly(m([[3, 48 + inn], [8, 45 + inn], [16, 43 + out], [23, 46 + out], [25, 52 + out], [20, 51 + out], [15, 50 + out], [9, 53 + inn], [4, 54 + inn]]), P.g0);
    L.poly(m([[4, 48 + inn], [9, 46 + inn], [16, 44 + out], [21, 46 + out], [15, 48 + out], [9, 51 + inn], [5, 52 + inn]]), left ? P.g3 : P.g1);
    for (const [x, y, o] of [[6, 47, inn], [11, 45, inn], [16, 43, out], [20, 45, out]]) L.line(m([[x, y + o + 3], [x + 2, y + o]]), left ? P.g4 : P.g2);
  }

  function beard(L, kind, sway) {
    const jaw = { flat: 0, talk: 3, smirk: 0, grit: 2, shout: 6 }[kind] || 0;
    const mass = [[-23, 66], [-24, 78], [-26, 90], [-22, 98], [-23, 106], [-16, 111], [-14, 120], [-7, 121], [-3 + sway, 131], [3 + sway, 124], [8, 123], [11, 115], [18, 110], [20, 101], [25, 93], [23, 80], [23, 66], [16, 74], [10, 77], [-10, 77], [-16, 74]].map(([x, y]) => [x, y > 90 ? y + jaw : y]);
    for (const [i, j] of [[-1, 0], [1, 0], [0, 1]]) L.poly(mass.map(([x, y]) => [x + i, y + j]), P.ink);
    L.poly(mass, P.g0);
    // locks: light on the torch side, falling toward the point
    const lock = (p, c, h) => { const q = p.map(([x, y]) => [x + (y > 112 ? sway : 0), y > 90 ? y + jaw : y]); L.poly(q, c); if (h) L.line([q[0], q[1], q[2]].map(([x, y]) => [x + 1, y + 1]), h); };
    lock([[-22, 72], [-23, 84], [-19, 97], [-16, 104], [-15, 92], [-18, 78]], P.g3, P.g4); lock([[-16, 78], [-15, 92], [-12, 106], [-9, 114], [-8, 100], [-10, 84]], P.g2, P.g3);
    lock([[-8, 90], [-7, 104], [-4, 117], [-1, 126], [1, 114], [-1, 98]], P.g3, P.g4); lock([[3, 92], [4, 106], [6, 118], [10, 110], [10, 96], [8, 88]], P.g1, P.g2);
    lock([[13, 80], [13, 94], [14, 106], [19, 100], [20, 86], [18, 77]], P.g1, null); lock([[-20, 98], [-19, 106], [-15, 108], [-14, 102]], P.g1, null);
    // frost on the tips
    for (const [x, y] of [[-17, 109], [-9, 119], [-3, 129], [10, 114], [-23, 104]]) { L.rect(x + (y > 112 ? sway : 0), y + jaw - 1, 2, 2, P.n3); }
    // mouth
    if (kind === "shout") { L.poly([[-10, 85], [-5, 83], [6, 83], [11, 85], [12, 94], [6, 100], [-5, 100], [-11, 94]], P.ink); L.poly([[-8, 85], [9, 85], [8, 88], [-7, 88]], P.eyeW); L.poly([[-6, 95], [0, 93], [7, 95], [4, 99], [-4, 99]], P.r2); L.rect(4, 85, 2, 3, P.ink); }
    else if (kind === "grit") { L.poly([[-11, 85], [-5, 83], [6, 83], [12, 85], [11, 92], [5, 94], [-5, 94], [-10, 92]], P.ink); L.poly([[-9, 85], [10, 85], [10, 88], [-9, 88]], P.eyeW); L.poly([[-8, 89], [9, 89], [6, 92], [-5, 92]], P.eyeS); for (const x of [-6, -2, 2, 6]) L.rect(x, 86, 1, 5, P.s2); L.rect(4, 85, 2, 3, P.ink); }
    else if (kind === "talk") { L.poly([[-7, 85], [8, 85], [7, 91], [3, 93], [-3, 93], [-6, 91]], P.ink); L.rect(-4, 86, 7, 2, P.eyeW); L.rect(-3, 91, 6, 1, P.r1); }
    else { const u = kind === "smirk" ? 3 : 0; L.line([[-8, 87], [-4, 86], [5, 86], [10, 86 - u]], P.ink); L.poly([[-5, 87], [6, 87], [3, 90], [-3, 90]], P.s3); L.rect(-4, 87, 4, 1, P.s4); }
    // moustache hangs over the lip
    const up = kind === "smirk" ? 3 : kind === "shout" || kind === "grit" ? -1 : 0;
    L.poly([[-1, 75], [-8, 76], [-15, 81], [-20, 91], [-17, 96], [-13, 89], [-8, 85], [-1, 83]], P.g0); L.poly([[-2, 76], [-8, 77], [-14, 82], [-18, 91], [-13, 86], [-8, 82], [-2, 81]], P.g3); L.line([[-3, 77], [-9, 79], [-14, 84]], P.g4);
    L.poly([[2, 75], [9, 76 - up], [16, 81 - up], [21, 91 - up], [18, 96 - up], [14, 89 - up], [9, 85 - up], [2, 83]], P.g0); L.poly([[3, 76], [9, 77 - up], [15, 82 - up], [19, 91 - up], [14, 86 - up], [9, 82 - up], [3, 81]], P.g2); L.line([[4, 77], [10, 79 - up], [15, 84 - up]], P.g3);
  }

  function visor(L, d, open, angry) {
    L.oy += d;
    const f = (p) => p.concat(flip(p).reverse());
    L.poly(f([[0, 6], [15, 8], [28, 15], [35, 28], [34, 35], [22, 40], [0, open ? 37 : 43]]), P.ink);
    L.poly(f([[0, 7], [15, 9], [27, 16], [33, 28], [32, 34], [21, 38], [0, open ? 35 : 41]]), P.m2);
    L.poly([[-27, 17], [-14, 10], [-2, 8], [-3, 21], [-18, 22], [-30, 26]], P.m3); L.poly([[-22, 15], [-13, 11], [-6, 10], [-8, 14], [-17, 17]], P.m4); L.line([[-19, 14], [-12, 12]], P.m5); L.line([[-18, 15], [-13, 13]], P.m5);
    L.poly([[8, 8], [18, 10], [27, 16], [33, 28], [32, 34], [21, 38], [14, 37], [20, 24]], P.m1);
    L.poly([[-2, 7], [2, 7], [2, open ? 35 : 41], [-2, open ? 35 : 41]], P.m3); L.line([[-2, 8], [-2, open ? 34 : 40]], P.m5); L.line([[2, 8], [2, open ? 34 : 40]], P.m0);
    // eye slits
    L.poly([[-26, 24], [-5, 25], [-5, 29], [-24, 29]], P.ink); L.poly([[26, 24], [5, 25], [5, 29], [24, 29]], P.ink); L.line([[-26, 30], [-5, 30]], P.m4); L.line([[5, 30], [24, 30]], P.m2);
    if (angry) { // only his eyes show, burning through the slits
      L.rect(-18, 25, 9, 3, P.o3); L.rect(-16, 25, 5, 3, P.o4); L.rect(-14, 26, 2, 1, P.o5); L.rect(10, 25, 9, 3, P.blindD); L.rect(12, 25, 5, 3, P.blind); L.rect(13, 26, 2, 1, P.n3);
    }
    for (const x of [-20, -14, -8, 7, 13, 19]) { L.rect(x, 33, 2, 2, P.ink); L.px(x, 35, x < 0 ? P.m4 : P.m2); }
    for (const x of [-31, 29]) { L.rect(x, 28, 3, 3, P.gold); L.px(x, 28, P.goldL); L.px(x + 2, 30, P.goldD); }
    // the dent, from whoever tried last
    L.line([[14, 14], [17, 18], [15, 21]], P.m0); L.line([[15, 14], [18, 18]], P.m3);
    L.oy -= d;
  }

  function head(L, a, f) {
    L.clear(); L.ox = 160; L.oy = DROP;
    // plume, three held shapes
    const s = [0, 1, 2, 1][Math.floor(f / 6) % 4] + (a.angry ? 2 : 0);
    L.poly([[-3, 5], [1, -5], [14, -8], [30, -4 - s], [42, 7 - s], [48 + s, 24], [46 + s, 42], [41, 30], [38, 38], [34, 22], [24, 10], [8, 8]], P.r1);
    L.poly([[0, 2], [3, -4], [14, -6], [27, -2 - s], [36, 7 - s], [30, 6], [20, 3], [10, 4]], P.r3); L.poly([[10, 4], [22, 4], [33, 11 - s], [41, 24], [42 + s, 34], [35, 20], [26, 10]], P.r2);
    L.line([[8, 1], [20, 0], [31, 5]], P.r1); L.line([[36, 14], [42, 26]], P.r0);
    // helmet shell
    L.poly(mir([[0, 2], [14, 4], [26, 11], [33, 24], [35, 44], [36, 66], [33, 84], [25, 94], [22, 92], [21, 60], [0, 58]]), P.m1);
    L.poly([[-14, 4], [-26, 11], [-33, 24], [-35, 44], [-36, 66], [-33, 84], [-25, 94], [-22, 90], [-26, 70], [-25, 42], [-20, 20], [-6, 8]], P.m2);
    L.poly([[-33, 46], [-28, 44], [-28, 68], [-29, 82], [-33, 80], [-35, 64]], P.m3); L.line([[-31, 48], [-32, 66], [-31, 78]], P.m4); L.line([[-31, 52], [-31, 62]], P.m5);
    L.poly([[29, 44], [34, 46], [35, 66], [32, 82], [28, 84]], P.m0); for (const y of [50, 62, 74]) { L.rect(-26, y, 2, 2, P.gold); L.rect(25, y, 2, 2, P.goldD); }
    // face
    L.poly(mir([[0, 30], [22, 32], [24, 50], [23, 70], [20, 82], [12, 92], [0, 96]]), P.s4);
    L.poly([[8, 30], [24, 30], [25, 70], [20, 84], [12, 94], [6, 90], [16, 76], [13, 68], [18, 58], [14, 46]], P.s3, { clip: [P.s4] }); L.poly([[19, 30], [25, 30], [25, 74], [18, 86], [18, 70], [21, 58]], P.s2, { clip: [P.s3, P.s4] });
    L.poly(mir([[0, 34], [23, 35], [23, 42], [0, 41]]), P.s2); // shade under the brim
    L.poly([[-22, 61], [-15, 63], [-9, 64], [-9, 68], [-16, 71], [-22, 69]], P.s5); L.poly([[-19, 63], [-13, 65], [-12, 67], [-17, 68]], P.s6); L.poly([[-20, 66], [-14, 68], [-15, 71], [-21, 70]], P.nose);
    L.poly([[12, 66], [18, 65], [20, 69], [14, 71]], P.nose);
    // sunken eyes and age lines
    L.poly([[-3, 49], [-22, 49], [-23, 56], [-19, 62], [-9, 63], [-4, 59]], P.s3); L.poly([[3, 49], [22, 49], [23, 56], [19, 62], [9, 63], [4, 59]], P.s2);
    L.line([[-14, 43], [-5, 44]], P.s3); L.line([[-11, 46], [-5, 47]], P.s3); L.line([[5, 44], [13, 43]], P.s1);
    L.line([[-19, 62], [-13, 64], [-8, 63]], P.s2); L.line([[-17, 65], [-12, 66]], P.s3); L.line([[8, 63], [13, 64], [19, 62]], P.s1); L.line([[-22, 57], [-20, 59]], P.s2); L.line([[-22, 54], [-21, 54]], P.s2);
    // big cold-bitten nose
    L.poly([[-4, 48], [3, 48], [4, 62], [-5, 62]], P.s4); L.poly([[-3, 48], [0, 48], [1, 64], [-4, 64]], P.s5); L.poly([[2, 48], [6, 52], [7, 64], [3, 66]], P.s2);
    L.poly([[-8, 71], [-5, 65], [0, 63], [6, 65], [9, 71], [8, 75], [3, 77], [-4, 77], [-8, 75]], P.s3); L.poly([[-7, 71], [-4, 65], [1, 64], [4, 68], [3, 74], [-2, 76], [-6, 74]], P.s4);
    L.poly([[-5, 67], [-2, 65], [1, 66], [2, 72], [-2, 74], [-5, 72]], P.nose); L.poly([[-4, 64], [0, 63], [1, 69], [-3, 70]], P.s5); L.rect(-3, 67, 3, 2, P.s6);
    L.line([[-8, 70], [-9, 73], [-7, 76]], P.s2); L.line([[9, 70], [10, 73], [8, 76]], P.s1);
    L.line([[-5, 57], [-1, 55], [4, 58]], P.s2); L.line([[-4, 60], [0, 61]], P.s3); L.rect(-5, 75, 3, 2, P.s1); L.rect(3, 75, 4, 2, P.ink); L.rect(-1, 77, 3, 1, P.s2);
    beard(L, a.mouthKind, a.sway);
    eye(L, -21, 53, false, a.lid, a.look, false, a.angry); eye(L, 6, 53, true, a.lid, a.look, true, a.angry);
    brow(L, -1, a.browIn, a.browOut); brow(L, 1, a.browIn - a.browR, a.browOut - a.browR);
    // the scar runs through the blind eye
    L.line([[17, 40], [16, 47], [17, 51]], P.s5); L.line([[15, 60], [16, 66], [14, 72]], P.s5); L.line([[16, 61], [17, 66], [15, 72]], P.s1);
    if (a.visor > 8) {
      L.poly(mir([[0, 3], [13, 5], [24, 12], [31, 24], [33, 44], [0, 48]]), P.m2); L.poly([[-12, 6], [-23, 13], [-30, 25], [-31, 42], [-24, 40], [-20, 24], [-8, 12]], P.m3);
      L.poly([[-13, 8], [-21, 14], [-26, 24], [-22, 24], [-16, 16]], P.m4); L.line([[-15, 10], [-20, 15]], P.m5); L.poly([[10, 6], [24, 13], [31, 25], [32, 44], [18, 45], [21, 26]], P.m1);
      L.poly([[-3, 2], [3, 2], [3, 47], [-3, 47]], P.m3); L.line([[-3, 4], [-3, 46]], P.m5); L.line([[3, 4], [3, 46]], P.m0); for (const y of [12, 24, 36]) { L.rect(-1, y, 2, 2, P.gold); L.px(-1, y, P.goldL); }
    }
    visor(L, a.visor, a.visor < 8, a.visor > 20);
    // edges: torch on his right, moon on his left
    L.rim(-1, 14, 92, P.o3, 0, 1); L.rim(-1, 22, 40, P.o4, 0, 1); L.rim(-1, 52, 72, P.o5, 0, 1); L.rim(1, 46, 90, P.blueD, 0, 2); L.rim(1, 50, 80, P.blue, 0, 1);
    if (a.visor < 8) for (let x = -20; x < 6; x++) { let y = -2; while (y < 30 && !L.at(x, y)) y++; const h = Math.floor(hash(x + 70) * 2.6); if (y < 28 && h) { L.rect(x, y - h + 1, 1, h, P.n3); L.px(x, y + 1, P.n1); } }
    L.ox = L.oy = 0; L.outline(P.ink);
  }

  // ---------- spear ----------
  function spear(L, mode, bump) {
    L.clear();
    const shaft = (x0, y0, x1, y1) => {
      const n = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / n, uy = (y1 - y0) / n, nx = -uy, ny = ux, at = (a, b) => [Math.round(x0 + ux * a + nx * b), Math.round(y0 + uy * a + ny * b)];
      L.poly([at(0, -2.5), at(n, -2.5), at(n, 2.5), at(0, 2.5)], P.wood); L.poly([at(0, 0.5), at(n, 0.5), at(n, 2.5), at(0, 2.5)], mode ? P.woodL : P.woodD); L.line([at(4, mode ? 1 : -2), at(n, mode ? 1 : -2)], P.woodL);
      L.poly([at(2, -4), at(-4, -9), at(-16, -8), at(-36, 0), at(-16, 8), at(-4, 9), at(2, 4)], P.m2); L.poly([at(0, 0), at(-34, 0), at(-16, 7), at(-4, 8)], mode ? P.m4 : P.m1); L.poly([at(-2, -1), at(-30, 0), at(-16, -6), at(-5, -7)], mode ? P.m3 : P.m4); L.line([at(-2, 0), at(-33, 0)], P.m5);
      L.poly([at(1, -5), at(6, -5), at(6, 5), at(1, 5)], P.gold); L.line([at(1, -4), at(1, 4)], P.goldL);
      L.poly([at(6, 3), at(12, 3), at(22, 9), at(18, 12), at(8, 9)], P.r2); L.poly([at(6, 3), at(10, 4), at(16, 11), at(8, 9)], P.r3);
      return at;
    };
    let gx, gy;
    if (mode) { shaft(82, 152 + bump, 262, 118 + bump); gx = 214; gy = 124 + bump; } // barred across his chest
    else { shaft(246, 38 + bump, 246, 190); gx = 236; gy = 126 + bump; }
    // forearm, then the gauntlet over it
    if (mode) { L.poly([[gx - 2, gy + 30], [gx + 20, gy + 28], [gx + 30, 190], [gx - 10, 190]], P.m1); L.poly([[gx, gy + 32], [gx + 9, gy + 32], [gx + 10, 190], [gx - 7, 190]], P.m2); L.line([[gx + 1, gy + 38], [gx - 3, 178]], P.m4); L.rect(gx - 5, gy + 46, 30, 1, P.m0); }
    L.poly([[gx - 2, gy + 2], [gx + 4, gy - 3], [gx + 17, gy - 2], [gx + 21, gy + 5], [gx + 19, gy + 19], [gx + 12, gy + 24], [gx + 1, gy + 20]], P.m1);
    for (let i = 0; i < 4; i++) { const x = gx + (mode ? i * 5 : 0), y = gy + (mode ? 0 : i * 5); mode ? (L.rect(x, y, 4, 15, P.m2), L.rect(x, y, 3, 2, P.m4), L.rect(x, y + 6, 4, 1, P.m0), L.rect(x, y + 7, 3, 1, P.m3)) : (L.rect(x, y, 17, 4, P.m2), L.rect(x, y, 13, 1, P.m4), L.rect(x + 7, y, 1, 4, P.m0), L.rect(x + 8, y, 3, 1, P.m5)); }
    L.poly([[gx - 1, gy + 20], [gx + 19, gy + 19], [gx + 22, gy + 34], [gx - 4, gy + 36]], P.m1); L.poly([[gx, gy + 21], [gx + 10, gy + 21], [gx + 9, gy + 34], [gx - 3, gy + 35]], P.m3); L.rect(gx - 1, gy + 20, 20, 2, P.gold); L.rect(gx, gy + 20, 9, 1, P.goldL);
    L.outline(P.ink);
    for (let y = 0; y < H; y++) L.d.subarray(y * W, (y + 1) * W).reverse(); // drawn on the right, held on the left, so the trust meter has the right to itself
  }

  // ---------- snow, breath, sparks ----------
  function snow(L, f, { n, speed, size, c, seed, drift }) {
    for (let i = 0; i < n; i++) {
      const h = (k) => hash(seed + i * 5 + k), y = ((Math.floor(h(0) * 192) + speed * f) % 192) - 6;
      const wob = Math.round(2 * Math.sin((2 * Math.PI * ((f >> 1) * 2)) / (LOOP / (1 + Math.floor(h(1) * 2))) + h(2) * 6.3)), x = Math.floor(h(3) * 400) - 30 + ((y * drift) >> 3) + wob;
      if (size === 1) L.px(x, y, c); else if (size === 2) L.rect(x, y, 2, 2, c); else { L.rect(x, y + 1, 4, 2, c); L.rect(x + 1, y, 2, 4, c); }
    }
  }
  const FOG = [
    ["..HH.", "HMMMH", ".MD.."],
    ["...HHH..", ".HHMMMH.", "HMMMMMMH", ".DMMDMD.", "...D...."],
    [".....HH....", "..H.HMMH.H.", ".HMMM.MMMH.", "H.MDMMD.MMH", "..D...DD..D"],
    ["....H.....H..", "..M...HM.....", ".D...M...M..D", "....D......D."],
  ];
  function fog(L, x, y, t) { if (t < 0 || t > 15) return; const rows = FOG[t >> 2]; L.stamp(x - (rows[0].length >> 1) - (t >> 1), y - (t >> 1), rows, { H: P.n2, M: P.n1, D: P.b3 }); }
  function sparks(L, t) { if (t < 0 || t > 4) return; for (let i = 0; i < 14; i++) { const a = hash(i + 11) * 6.28, r = 6 + t * (4 + hash(i + 31) * 5), s = i & 1 ? 1 : -1; const x = 160 + s * 31 + Math.round(Math.cos(a) * r), y = 68 + Math.round(Math.sin(a) * r * 0.7) + t * t; L.rect(x, y, t < 2 ? 2 : 1, t < 2 ? 2 : 1, t < 2 ? P.o5 : t < 3 ? P.o4 : P.o3); } }

  // ---------- acting ----------
  function pose(mood, f) {
    const c = Math.floor((f % 32) / 4), a = { browIn: 0, browOut: 0, browR: 0, lid: 1, look: 0, mouthKind: "flat", angry: false, hx: 0, hy: 0, breath: 0, tense: 0, visor: 0, sway: 0, spear: 0, bump: 0, fog: -1, spark: -1 };
    a.breath = [0, 0, 1, 1, 1, 1, 0, 0][c]; a.hy = -[0, 0, 0, 1, 1, 1, 1, 0][c]; a.sway = [0, 0, 1, 1, 1, 0, 0, 0][c];
    a.fog = (f % 48) - 22;
    if (mood !== "angry") {
      const b = f % LOOP;
      if ([26, 29, 78, 81].includes(b)) a.lid = 2; if ([27, 28, 79, 80].includes(b)) a.lid = 4;
      a.look = b >= 40 && b < 54 ? 1 : b >= 60 && b < 70 ? -1 : 0;
      a.bump = b >= 56 && b < 59 ? -2 : 0; // lifts the spear and taps it down
    }
    if (mood === "smirk") { a.mouthKind = "smirk"; a.browR = 3; }
    if (mood === "talk") { a.mouthKind = ["talk", "flat", "talk", "talk", "flat", "talk", "flat", "flat"][Math.floor(f / 3) % 8]; a.fog = (f % 24) - 2; }
    if (mood === "angry") {
      a.hy = a.breath = a.sway = 0; a.fog = -1;
      if (f < 5) { a.lid = 3; a.hy = -2; a.browIn = 2; a.breath = 1; a.mouthKind = "grit"; }
      else {
        a.angry = true; a.lid = 0; a.browIn = 4; a.tense = 2; a.spear = 1; a.mouthKind = f < 24 ? (Math.floor(f / 3) & 1 ? "shout" : "grit") : Math.floor(f / 12) & 1 ? "shout" : "grit";
        a.visor = f === 5 ? 14 : f === 6 ? 31 : 28; a.spark = f - 6; a.hy = f < 8 ? 3 : 0;
        if (f >= 8 && f < 24) { a.hx = (f >> 1) & 1 ? 1 : -1; a.bump = (f >> 1) & 1; }
        if (f >= 24) { a.tense = 1 + (Math.floor(f / 6) & 1); a.hx = f % 12 < 2 ? 1 : 0; a.fog = (f % 24) - 1; }
      }
    }
    return a;
  }

  const lb = new Layer(), lh = new Layer(), ls = new Layer();
  // Options for the game: sign(out) paints on the wall behind the snow, open is how many
  // frames ago he let the player through, calm turns off shaking and flicker.
  function draw(out, mood, frame, since = frame, { sign, open = 0, calm = false } = {}) {
    const f = frame % LOOP, a = pose(mood, mood === "angry" ? (since < 48 ? since : 24 + (since % 24)) : since % LOOP);
    if (calm) { a.hx = 0; if (mood === "angry") a.bump = 0; }
    out.clear(); out.over(GLOW[calm ? 0 : [0, 0, 1, 0, 1, 1, 0, 1][Math.floor(f / 3) % 8]]);
    if (open) raise(out, open);
    if (sign) sign(out);
    snow(out, f, { n: 170, speed: 2, size: 1, c: P.n1, seed: 1, drift: 1 });
    flame(out, calm ? 0 : f);
    body(lb, a.breath, a.tense); lb.ox = lb.oy = 0; lb.outline(P.ink); head(lh, a, f); spear(ls, a.spear, a.bump);
    if (!a.spear) out.over(ls);
    out.over(lb); out.over(lh, a.hx, a.hy);
    if (a.spear) out.over(ls);
    fog(out, 150 + a.hx, 90 + DROP + a.hy, a.fog); sparks(out, a.spark);
    snow(out, f, { n: 80, speed: 4, size: 1, c: P.n3, seed: 900, drift: 2 }); snow(out, f, { n: 40, speed: 4, size: 2, c: P.n2, seed: 1700, drift: 3 }); snow(out, f, { n: 9, speed: 6, size: 3, c: P.n3, seed: 2600, drift: 4 });
  }
  root.Guard = { draw, LOOP, FPS: 12, moods: ["idle", "talk", "smirk", "angry"] };
})(typeof window === "undefined" ? globalThis : window);
