// Level 6: the parking Officer, writing you a ticket before you've even said hello.
// Drawn on a 320x180 grid. x is measured from the middle of his face.
(function (root) {
  const { W, H, Layer, Wide, around, specks, rgb, hash } = root.Pixel;
  const LOOP = 96, DROP = 8, ROAD = 132;
  const P = {};
  Object.entries({
    ink: "#130d1c", s0: "#3d1a30", s1: "#6b2f3a", s2: "#954a3e", s3: "#bd6c4a", s4: "#db935f", s5: "#f6c088", lip: "#b23a4c", lipL: "#e2685f",
    h0: "#1a0f22", h1: "#33182f", h2: "#5a2638", h3: "#8f3f3c", h4: "#cf6e42",
    n0: "#12152e", n1: "#1d2348", n2: "#2d3868", n3: "#465a92", n4: "#7f9bc6", y0: "#6a7a1e", y1: "#a7b82a", y2: "#d6e03c", y3: "#f4f78a", r1: "#7b86a6", r2: "#c3cfde", r3: "#f6fbff",
    sk0: "#3a2a5c", sk1: "#6b3a6c", sk2: "#a54d6d", sk3: "#dd6f61", sk4: "#f59c5f", sk5: "#ffcf7d", sun: "#fff0bd", b0: "#241a3c", b1: "#34244c", b2: "#4b305c", b3: "#6d3f66", win: "#ffc45e", winD: "#c4633f",
    p0: "#2c2540", p1: "#463a58", p2: "#66556f", p3: "#8f7680", p4: "#c39a86", d0: "#171428", d1: "#221d36", d2: "#302945", yel: "#e8b83d", yelL: "#ffe07a",
    c0: "#0f3a4a", c1: "#1b6a78", c2: "#32a0a0", c3: "#7fdcc6", glass: "#1b2547", glassL: "#f0a068", m0: "#2f3350", m1: "#565d80", m2: "#8d97b5", m3: "#d5deea",
    red: "#c42f42", redL: "#f2685a", redD: "#701c38", redB: "#a32036", g0: "#1f3a34", g1: "#2f5f42", g2: "#558a45", g3: "#9cbd55", gD: "#132824", w1: "#4a2632", w2: "#7a4438", w3: "#a8654a", gold: "#e8a33d", goldL: "#ffe08a", goldD: "#8a4a2f", paper: "#fff6e2", paperD: "#d3bfae", line: "#8f7f96", f2: "#86303a", f3: "#a9433c", f4: "#c95e48", f5: "#ea8a6a",
  }).forEach(([k, v]) => (P[k] = rgb(v)));
  const flip = (p) => p.map(([x, y]) => [-x, y]), mir = (p) => p.concat(flip(p).reverse()), side = (s, p) => (s < 0 ? flip(p) : p);
  const oval = (L, cx, cy, rx, ry, c, clip) => { for (let y = -Math.ceil(ry); y <= ry; y++) for (let x = -Math.ceil(rx); x <= rx; x++) if ((x / (rx + 0.4)) ** 2 + (y / (ry + 0.4)) ** 2 <= 1) L.px(cx + x, cy + y, c, clip); };

  // ---------- the street, late in the day ----------
  const BAND = [[-999, P.sk0], [0, P.sk1], [22, P.sk2], [42, P.sk3], [60, P.sk4], [76, P.sk5]];
  function street(L) {
    const { x0, y0, x1, y1 } = L;
    BAND.forEach(([y, c], i) => { const top = Math.max(y0, y); if (top < 112) L.rect(x0, top, x1 - x0, 112 - top, c); if (i) for (let j = 1; j < 7; j++) for (let x = x0; x < x1; x++) if (j < 4 ? (x + j) & 1 : !(j & 1) && !(x & 3)) L.px(x, y - j, c); });
    oval(L, 118, 78, 19, 19, P.sun); for (const [x, y, w] of [[88, 30, 30], [98, 27, 14], [196, 48, 34], [206, 45, 16], [-70, 40, 40], [370, 26, 36], [104, 76, 40]]) { L.rect(x, y, w, 2, P.sk5); L.rect(x + 4, y + 2, w - 12, 1, P.sk4); }
    // far roofs, then the row across the road
    for (let i = Math.floor(x0 / 15) - 1; i * 15 < x1; i++) { const h = 14 + Math.floor(hash(i + 260) * 20); L.rect(i * 15, 108 - h, 15, h, P.b3); if (hash(i + 290) > 0.6) L.rect(i * 15 + 4, 103 - h, 3, 5, P.b3); }
    const house = (x, w, h, k) => { L.rect(x, 112 - h, w, h, P.ink); L.rect(x + 1, 113 - h, w - 2, h, k ? P.b2 : P.b1); L.rect(x + 1, 113 - h, 2, h, k ? P.b3 : P.b2); L.rect(x - 1, 112 - h, w + 2, 3, P.ink); L.rect(x, 113 - h, w, 1, P.sk3); for (let r = 0; r * 15 < h - 22; r++) for (let c = 0; c * 12 < w - 14; c++) { const a = x + 6 + c * 12, b = 120 - h + r * 15, on = hash(x * 7 + r * 31 + c) > 0.55; L.rect(a, b, 7, 9, P.ink); L.rect(a + 1, b + 1, 5, 7, on ? P.win : P.b0); L.rect(a + 1, b + 1, 5, 2, on ? P.yelL : P.b1); L.rect(a + 3, b + 1, 1, 7, P.ink); L.rect(a - 1, b + 9, 9, 1, P.b3); } };
    for (const [x, w, h, k] of [[-190, 50, 84, 0], [-138, 42, 66, 1], [-94, 54, 92, 0], [-38, 46, 74, 1], [10, 48, 88, 0], [216, 44, 82, 1], [262, 56, 98, 0], [320, 44, 72, 1], [366, 52, 90, 0], [420, 46, 70, 1], [468, 60, 94, 0]]) house(x, w, h, k);
    // pavement, kerb, two yellow lines and the road
    L.rect(x0, 110, x1 - x0, ROAD - 110, P.p1); L.rect(x0, 110, x1 - x0, 1, P.ink); L.rect(x0, 111, x1 - x0, 2, P.p3); for (let c = Math.floor(x0 / 26) - 1; c * 26 < x1; c++) { L.line([[c * 26 + 10, 112], [c * 26, ROAD - 5]], P.p0); if (hash(c + 77) > 0.5) L.rect(c * 26 + 12, 118, 10, 1, P.p2); }
    L.rect(x0, ROAD - 5, x1 - x0, 5, P.p3); L.rect(x0, ROAD - 5, x1 - x0, 1, P.p4); L.rect(x0, ROAD, x1 - x0, y1 - ROAD, P.d1); L.rect(x0, ROAD, x1 - x0, 2, P.ink);
    for (let i = 0, n = ((x1 - x0) * Math.max(0, y1 - ROAD)) / 70; i < n; i++) L.rect(x0 + Math.floor(hash(i + 900) * (x1 - x0)), ROAD + 3 + Math.floor(hash(i + 990) * (y1 - ROAD)), 3 + Math.floor(hash(i + 950) * 9), 1, i & 1 ? P.d2 : P.d0);
    for (const y of [ROAD + 5, ROAD + 11]) { L.rect(x0, y, x1 - x0, 3, P.yel); L.rect(x0, y, x1 - x0, 1, P.yelL); }
    sign(L); meter(L); van(L);
  }
  function sign(L) { // the no parking sign, and the tree that hides the important part
    L.rect(84, 30, 6, 102, P.ink); L.rect(85, 30, 4, 101, P.m1); L.rect(85, 30, 1, 101, P.m3); L.rect(88, 30, 1, 101, P.m0);
    L.rect(72, 22, 30, 38, P.ink); L.rect(73, 23, 28, 36, P.r3); L.rect(74, 24, 26, 34, P.red); L.rect(75, 25, 24, 32, P.r3); L.rect(75, 55, 24, 2, P.r2);
    oval(L, 87, 38, 10, 10, P.red); oval(L, 87, 38, 7, 7, P.n3); L.poly([[80, 32], [82, 30], [94, 43], [92, 45]], P.red); for (const [x, w] of [[77, 9], [88, 10]]) L.rect(x, 52, w, 2, P.n1);
    trunk(L); canopy(L);
  }
  function trunk(L) { // flared at the root, forking up into the leaves
    L.poly([[34, 124], [43, 118], [46, 108], [45, -30], [59, -30], [59, -2], [74, 12], [92, 20], [91, 27], [71, 20], [59, 10], [58, 108], [62, 117], [72, 124], [61, 123], [57, 126], [52, 121], [46, 126], [43, 122]], P.ink);
    L.poly([[37, 123], [45, 118], [48, 109], [47, -30], [57, -30], [57, -1], [73, 14], [90, 22], [72, 18], [57, 6], [56, 109], [61, 118], [69, 123], [61, 121], [57, 123], [52, 118], [46, 124], [44, 120]], P.w2);
    L.poly([[53, -30], [57, -30], [56, 109], [61, 118], [69, 123], [61, 121], [57, 123], [53, 116]], P.w1); L.line([[48, 20], [48, 108], [45, 118], [39, 122]], P.w3); L.line([[58, 2], [72, 15], [86, 21]], P.w3);
    for (const [x, y, n] of [[51, 28, 14], [53, 50, 20], [50, 66, 11], [52, 84, 18], [50, 100, 10]]) { L.line([[x, y], [x, y + n]], P.w1); L.px(x - 1, y + n, P.w1); L.line([[x - 1, y + 1], [x - 1, y + 4]], P.w3); }
    oval(L, 52, 58, 2, 3, P.ink); oval(L, 52, 57, 1, 1, P.w1);
  }
  // The leaves: small shaded clumps laid over each other from the top down, lit from the upper left
  function canopy(L) {
    const MASS = [[18, -14, 15], [82, -20, 15], [34, -36, 18], [66, -40, 18], [28, -6, 12], [50, -18, 18], [70, -10, 13], [50, -46, 15], [44, 0, 10], [60, 6, 9], [101, 22, 9], [74, 15, 10], [89, 20, 10], [66, 0, 12], [80, 28, 7], [98, 32, 7], [90, 31, 6]];
    const inside = (x, y) => MASS.some(([cx, cy, r]) => Math.hypot(x - cx, y - cy) <= r - 2);
    const clumps = [];
    for (let j = 0, y = -62; y < 40; y += 5, j++) for (let x = (j & 1) * 4; x < 112; x += 8) { const u = x + Math.round((hash(x * 13 + j) - 0.5) * 4), v = y + Math.round((hash(j * 29 + x) - 0.5) * 3); if (inside(u, v)) clumps.push([u, v]); }
    for (const [x, y] of clumps) oval(L, x, y, 7, 6, P.ink);
    for (const [x, y] of clumps) oval(L, x, y, 6, 5, P.g0);
    const TONES = [[P.gD, P.g0, P.g1], [P.g0, P.g1, P.g2], [P.g1, P.g2, P.g3]]; // shade, middle, sunny
    for (const [x, y] of clumps) {
      const [cx, cy, r] = MASS.reduce((a, b) => (Math.hypot(x - b[0], y - b[1]) / b[2] < Math.hypot(x - a[0], y - a[1]) / a[2] ? b : a)), k = (x - cx + (y - cy) * 1.6) / r;
      const [lo, mid, hi] = TONES[k < -0.3 ? 2 : k > 0.8 ? 0 : 1];
      oval(L, x, y, 5, 4, P.gD); oval(L, x, y - 1, 5, 3, lo); oval(L, x - 1, y - 2, 3, 2, mid); L.rect(x - 3, y - 3, 2, 1, hi); L.px(x, y - 4, hi); L.px(x - 4, y - 1, mid); L.px(x + 3, y, mid); L.px(x + 1, y + 2, lo);
    }
  }
  function meter(L) { // the parking meter, taped up
    L.ox = 236; L.rect(-3, 78, 7, 52, P.ink); L.rect(-2, 78, 5, 51, P.m1); L.rect(-2, 78, 1, 51, P.m3); L.rect(2, 78, 1, 51, P.m0); L.rect(-7, 126, 15, 5, P.ink); L.rect(-6, 127, 13, 3, P.m1); L.rect(-6, 127, 13, 1, P.m2);
    L.poly([[-14, 80], [-14, 48], [-10, 40], [-4, 36], [5, 36], [11, 40], [15, 48], [15, 80]], P.ink); L.poly([[-12, 78], [-12, 49], [-9, 42], [-4, 38], [5, 38], [10, 42], [13, 49], [13, 78]], P.m1); L.poly([[-12, 78], [-12, 49], [-9, 42], [-4, 38], [-6, 46], [-8, 78]], P.m3); L.poly([[8, 42], [13, 49], [13, 78], [9, 78]], P.m0);
    L.rect(-9, 45, 19, 12, P.ink); L.rect(-8, 46, 17, 10, P.g0); L.line([[-8, 47], [-2, 51], [-4, 55]], P.g3); L.line([[-2, 51], [5, 48], [8, 52]], P.g3); L.rect(-5, 72, 11, 4, P.ink); L.rect(-4, 73, 5, 1, P.m3);
    L.poly([[-13, 61], [14, 58], [14, 68], [-13, 71]], P.ink); L.poly([[-12, 62], [13, 59], [13, 67], [-12, 70]], P.paper); for (const [x, w] of [[-9, 5], [-2, 4], [4, 6]]) { L.rect(x, 64 - (x > 0 ? 1 : 0), w, 2, P.red); } L.ox = 0;
  }
  function van(L) { // his. Look where it's parked
    L.ox = 262; L.oy = 0; L.poly([[-2, 134], [-2, 84], [6, 76], [66, 76], [84, 96], [102, 101], [106, 108], [106, 134]], P.ink); L.poly([[0, 132], [0, 85], [7, 78], [65, 78], [83, 98], [100, 103], [104, 109], [104, 132]], P.r2); L.poly([[0, 85], [7, 78], [65, 78], [68, 82], [2, 86]], P.r3); L.rect(0, 124, 104, 8, P.r1);
    for (let i = 0; i < 14; i++) L.rect(i * 8 - 1 + (i ? 0 : 1), 108, i ? 8 : 7, 6, i & 1 ? P.n2 : P.y2, [P.r2]); for (let i = 0; i < 14; i++) L.rect(i * 8 - 1, 114, 8, 6, i & 1 ? P.y2 : P.n2, [P.r2]);
    L.poly([[56, 82], [64, 82], [78, 97], [56, 97]], P.ink); L.poly([[58, 84], [63, 84], [75, 96], [58, 96]], P.glass); L.line([[61, 95], [66, 88]], P.glassL); L.rect(24, 70, 16, 7, P.ink); L.rect(25, 71, 14, 5, P.gold); L.rect(25, 71, 14, 1, P.goldL); L.rect(99, 110, 5, 5, P.yelL);
    for (const x of [20, 84]) { oval(L, x, 134, 11, 10, P.ink); oval(L, x, 134, 8, 7, P.d2); oval(L, x, 134, 4, 4, P.m2); oval(L, x - 1, 133, 2, 2, P.m3); } L.ox = 0;
  }
  // ---------- your car, with a clamp on it ----------
  function car(L, open, f) {
    const free = Math.max(0, open - 14), flash = open > 16 && (open >> 2) % 3 === 0, hop = open > 14 && open < 20 ? [-3, -2, 0, -1, 0, 0][open - 14] : 0;
    L.ox = -14; L.oy = hop;
    L.poly([[-14, 142], [-16, 118], [-8, 112], [4, 109], [18, 90], [24, 86], [56, 86], [64, 91], [76, 109], [82, 113], [85, 122], [84, 142]], P.ink); L.poly([[-12, 140], [-14, 119], [-7, 114], [5, 111], [80, 111], [83, 123], [82, 140]], P.c1); L.poly([[-14, 119], [-7, 114], [5, 111], [80, 111], [82, 116], [-12, 121]], P.c3); L.rect(-13, 121, 95, 6, P.c2); L.rect(-13, 135, 96, 5, P.c0);
    L.poly([[5, 111], [19, 91], [25, 88], [55, 88], [62, 92], [74, 111]], P.c2); L.poly([[19, 91], [25, 88], [55, 88], [62, 92], [58, 91], [24, 91]], P.c3); L.poly([[10, 110], [21, 94], [37, 94], [37, 110]], P.ink); L.poly([[42, 110], [42, 94], [58, 94], [69, 110]], P.ink); L.poly([[13, 109], [22, 95], [36, 95], [36, 109]], P.glass); L.poly([[43, 109], [43, 95], [57, 95], [66, 109]], P.glass); L.line([[18, 107], [27, 96]], P.glassL); L.line([[21, 107], [30, 96]], P.glassL); L.line([[50, 107], [56, 98]], P.glassL);
    L.line([[39, 111], [39, 138]], P.c0); L.rect(44, 118, 7, 3, P.ink); L.rect(44, 118, 6, 1, P.m3); L.rect(77, 118, 6, 7, P.ink); L.rect(78, 119, 4, 5, flash ? P.sun : P.yel); L.rect(-13, 118, 4, 7, P.red); L.rect(79, 131, 7, 5, P.ink); L.rect(80, 132, 5, 2, P.m2); if (flash) for (const [x, y, w] of [[86, 116, 9], [86, 121, 14], [86, 126, 9]]) L.rect(x, y, w, 2, P.yelL);
    L.oy = 0; for (const x of [6, 64]) { oval(L, x, 140, 12, 11, P.ink); oval(L, x, 140, 9, 8, P.d2); oval(L, x, 140, 5, 5, P.m1); oval(L, x - 1, 139, 3, 3, P.m3); oval(L, x, 140, 1, 1, P.ink); }
    L.oy = Math.min(60, (free * free) >> 1); if (L.oy < 60) { // the clamp drops off when he gives in
      L.poly([[52, 128], [76, 128], [80, 134], [80, 150], [72, 156], [56, 156], [48, 150], [48, 134]], P.ink); L.poly([[53, 130], [75, 130], [78, 135], [78, 149], [71, 154], [57, 154], [50, 149], [50, 135]], P.yel); L.poly([[53, 130], [75, 130], [78, 135], [50, 135]], P.yelL); L.rect(60, 138, 9, 9, P.ink); L.rect(61, 139, 7, 7, P.red); L.rect(61, 139, 7, 2, P.redL); L.rect(42, 139, 9, 6, P.ink); L.rect(42, 140, 8, 4, P.gold);
    } L.oy = hop;
    if (!open || open < 10) { L.rect(47, 100, 13, 9, P.ink); L.rect(48, 101, 11, 7, P.paper); L.rect(50, 103, 7, 1, P.red); L.rect(50, 105, 5, 1, P.line); } // one ticket already
    L.ox = L.oy = 0;
  }
  const STREET = (() => { const L = new Wide(); street(L); return L; })();

  // ---------- body ----------
  function body(L, a) {
    L.clear(); L.ox = 160; L.oy = DROP - a.breath;
    L.poly(mir([[0, 86], [18, 90], [40, 98], [58, 106], [68, 120], [74, 190], [0, 190]]), P.n2); L.poly([[40, 98], [58, 106], [68, 120], [74, 190], [56, 190], [52, 120]], P.n1); L.poly([[-18, 90], [-40, 98], [-58, 106], [-67, 119], [-54, 112], [-38, 105], [-20, 99]], P.n3);
    // the yellow vest, with silver bands
    L.poly(mir([[8, 100], [22, 91], [44, 99], [47, 130], [50, 190], [0, 190], [0, 118]]), P.y2); L.poly([[26, 93], [44, 99], [47, 130], [50, 190], [28, 190], [28, 120]], P.y1); L.poly([[-22, 91], [-44, 99], [-46, 120], [-38, 118], [-34, 102]], P.y3); L.line([[0, 118], [0, 190]], P.y0);
    for (const s of [-1, 1]) { L.poly(side(s, [[26, 92], [36, 96], [39, 190], [29, 190]]), s < 0 ? P.r3 : P.r2); L.line(side(s, [[25, 92], [28, 190]]), s < 0 ? P.y1 : P.y0); L.line(side(s, [[37, 96], [40, 190]]), s < 0 ? P.y1 : P.y0); } L.rect(-46, 132, 93, 9, P.r2); L.rect(-46, 132, 40, 9, P.r3);
    // shirt, tie, neck
    L.poly(mir([[0, 88], [16, 90], [9, 106], [0, 118]]), P.r2); L.poly(mir([[0, 76], [17, 78], [17, 91], [0, 98]]), P.s3); L.poly(mir([[0, 80], [17, 82], [17, 90], [7, 95], [0, 96]]), P.s1); for (const s of [-1, 1]) L.poly(side(s, [[1, 98], [13, 87], [20, 92], [11, 106]]), s < 0 ? P.r3 : P.r1); L.poly([[-4, 97], [5, 97], [3, 103], [7, 116], [0, 124], [-6, 116], [-2, 103]], P.ink); L.poly([[-3, 98], [4, 98], [2, 103], [5, 115], [0, 122], [-4, 115], [-1, 103]], P.n1); L.line([[-1, 104], [-3, 115]], P.n3);
    L.rim(-1, 92, 180, P.sk5, 0, 1); L.rim(1, 92, 180, P.n4, 0, 1);
  }

  // ---------- head ----------
  function hair(L) { // ears, and what the cap lets you see of a short back and sides
    for (const s of [-1, 1]) {
      const A = s < 0; L.poly(side(s, [[29, 50], [35, 48], [39, 52], [39, 60], [35, 68], [30, 69]]), P.ink); L.poly(side(s, [[30, 51], [35, 50], [37, 53], [37, 60], [34, 66], [30, 67]]), A ? P.s4 : P.s2); L.line(side(s, [[33, 53], [35, 55], [34, 61]]), A ? P.s2 : P.s1);
      L.poly(side(s, [[25, 30], [35, 30], [35, 48], [32, 52], [32, 66], [28, 68], [27, 46]]), P.ink); L.poly(side(s, [[27, 32], [33, 32], [33, 47], [31, 50], [31, 64], [29, 65], [28, 46]]), A ? P.h2 : P.h1); if (A) L.line(side(s, [[32, 36], [32, 46], [30, 52]]), P.h3);
    }
  }
  // The mustache. He combs it on duty
  function tash(L, lift) { // lift: one end curls up when he smirks
    const half = (s, up) => { L.poly(side(s, [[0, 77], [6, 75], [13, 77], [18, 81 - up], [22, 88 - up * 2], [17, 90 - up], [9, 87], [0, 85]]), P.ink); L.poly(side(s, [[0, 79], [6, 77], [12, 79], [17, 83 - up], [20, 87 - up * 2], [16, 88 - up], [9, 85], [0, 83]]), s < 0 ? P.h2 : P.h1); };
    half(-1, 0); half(1, lift);
    L.line([[-3, 79], [-8, 79], [-14, 82], [-18, 86]], P.h4); L.line([[-3, 82], [-9, 82], [-15, 86]], P.h3); L.line([[4, 80], [9, 80], [15, 84 - lift]], P.h2); L.line([[0, 78], [0, 84]], P.h0);
  }
  function cap(L) {
    L.poly([[-37, 30], [-39, 16], [-33, 7], [-16, 1], [3, -1], [22, 2], [36, 9], [40, 18], [37, 30]], P.ink); L.poly([[-35, 22], [-37, 16], [-31, 9], [-15, 3], [3, 1], [21, 4], [34, 11], [38, 18], [35, 23]], P.n2); L.poly([[-35, 20], [-35, 15], [-30, 10], [-15, 4], [0, 2], [-8, 8], [-22, 13], [-30, 20]], P.n3); L.line([[-31, 12], [-16, 6], [-6, 4]], P.n4); L.poly([[20, 5], [34, 11], [38, 18], [35, 23], [22, 22], [27, 14]], P.n1);
    // checkered band
    for (let x = -34; x <= 34; x++) { const y = 21 + Math.round((x * x) / 400), q = Math.floor((x + 36) / 4) & 1; for (let j = 0; j < 8; j++) L.px(x, y + j, (j >> 2) & 1 ? (q ? P.y2 : P.n0) : q ? P.n0 : P.y2); L.px(x, y - 1, P.ink); L.px(x, y + 8, P.ink); if (x > 14) for (let j = 0; j < 8; j++) if (L.at(x, y + j) === P.y2) L.px(x, y + j, P.y1); }
    // badge, then the shiny peak pulled down low
    L.poly([[-7, 10], [0, 6], [8, 10], [7, 20], [0, 26], [-6, 20]], P.ink); L.poly([[-5, 11], [0, 8], [6, 11], [5, 19], [0, 24], [-4, 19]], P.gold); L.line([[-4, 12], [0, 9]], P.goldL); L.line([[-4, 12], [-3, 19]], P.goldL); L.rect(-1, 12, 3, 8, P.ink); L.rect(1, 12, 3, 2, P.ink); L.rect(3, 13, 1, 3, P.ink); L.rect(1, 16, 3, 1, P.ink);
    L.poly([[-34, 33], [-20, 30], [0, 29], [20, 30], [34, 33], [29, 41], [14, 45], [0, 46], [-14, 45], [-29, 41]], P.ink); L.poly([[-31, 34], [-19, 32], [0, 31], [19, 32], [31, 34], [27, 40], [13, 43], [0, 44], [-13, 43], [-27, 40]], P.n0); L.poly([[-28, 35], [-18, 33], [-6, 32], [-10, 35], [-20, 37]], P.n4); L.poly([[-24, 40], [-12, 42], [0, 43], [12, 42], [22, 40], [12, 44], [-12, 44]], P.n2);
  }
  // Black glasses, with one hard shine across each lens
  function shades(L, d, a) {
    L.oy += d; for (const s of [-1, 1]) {
      const p = side(s, [[2, 50], [27, 47], [29, 54], [26, 64], [18, 69], [9, 68], [4, 61]]); L.poly(p.map(([x, y]) => [x + (x > s * 15 ? 1 : -1), y + (y > 57 ? 1 : -1)]), P.ink); L.poly(p, P.h0); L.poly(side(s, [[6, 60], [26, 57], [24, 63], [17, 67], [10, 66]]), P.n0);
      const c = a.angry ? P.red : P.n3; L.line(s < 0 ? [[-24, 57], [-19, 51]] : [[8, 58], [14, 52]], P.r3); L.line(s < 0 ? [[-23, 59], [-16, 51]] : [[9, 60], [17, 52]], P.r1); L.line(side(s, [[11, 66], [17, 67], [23, 63]]), c); L.line(side(s, [[2, 50], [27, 47]]), P.n3);
      L.line(side(s, [[28, 50], [32, 52]]), P.ink);
    } L.rect(-3, 49, 7, 3, P.ink); L.rect(-2, 50, 5, 1, P.n3); L.oy -= d;
  }
  function eyes(L, a) { // only seen when the glasses slide down
    for (const s of [-1, 1]) { const cx = s * 15, A = s < 0; L.poly([[cx - 10, 53], [cx - 6, 49], [cx + 6, 49], [cx + 10, 53], [cx + 6, 58], [cx - 6, 58]], P.ink); L.poly([[cx - 8, 53], [cx - 5, 51], [cx + 5, 51], [cx + 8, 53], [cx + 5, 57], [cx - 5, 57]], P.paper); L.rect(cx - 2 + a.look, 51, 6, 6, P.g1); L.rect(cx - 1 + a.look, 52, 4, 4, P.g3); L.rect(cx + a.look, 52, 2, 4, P.ink); L.px(cx - 1 + a.look, 52, P.r3); L.line([[cx - 9, 52], [cx - 5, 49], [cx + 5, 49], [cx + 9, 52]], P.ink); L.line(side(s, [[24, 52], [28, 48]]), P.ink); L.poly(side(s, [[5, 47], [15, 44], [26, 46], [26, 49], [15, 47], [6, 50]]), A ? P.h2 : P.h1); }
  }
  // Angry, his whole face darkens. No round patches, they look like blush
  function flush(L) { [[P.s2, P.f2], [P.s3, P.f3], [P.s4, P.f4], [P.s5, P.f5]].forEach(([from, to]) => { for (let i = 0; i < L.d.length; i++) if (L.d[i] === from) L.d[i] = to; }); }
  function brows(L) { // slammed down over the glasses, with the frown between them
    for (const s of [-1, 1]) { L.poly(side(s, [[2, 50], [29, 39], [33, 46], [5, 59], [2, 57]]), P.ink); L.poly(side(s, [[4, 52], [28, 42], [30, 45], [5, 56]]), s < 0 ? P.h2 : P.h1); L.line(side(s, [[5, 52], [27, 43]]), P.h4); L.line(side(s, [[1, 45], [2, 50]]), P.ink); }
  }
  function head(L, a) {
    L.clear(); L.ox = 160; L.oy = DROP;
    const face = [[0, 30], [29, 32], [32, 48], [32, 70], [30, 82], [24, 91], [15, 98], [6, 100], [0, 100]]; L.poly(mir(face.map(([x, y], i) => [x + (i ? 1 : 0), y + (i > 5 ? 1 : 0)])), P.ink); L.poly(mir(face), P.s4);
    L.poly([[10, 30], [29, 32], [32, 48], [32, 70], [30, 82], [24, 91], [15, 98], [5, 100], [14, 88], [19, 74], [16, 56]], P.s3); L.poly([[24, 34], [32, 48], [32, 70], [30, 82], [24, 91], [15, 98], [22, 82], [26, 64]], P.s2); L.poly([[-28, 67], [-17, 70], [-14, 74], [-20, 78], [-27, 74]], P.s5); L.poly([[-31, 74], [-29, 82], [-23, 91], [-14, 98], [-19, 88], [-25, 78]], P.s3);
    L.poly(mir([[0, 40], [30, 38], [31, 48], [0, 50]]), P.s2); // shade under the peak
    if (a.shades > 3) eyes(L, a);
    // nose and mouth
    L.poly([[-2, 58], [3, 58], [6, 70], [5, 75], [-4, 75], [-6, 71]], P.s3); L.poly([[-2, 58], [1, 58], [2, 72], [-4, 73], [-5, 70]], P.s5); L.poly([[2, 60], [5, 68], [7, 73], [4, 76], [2, 74]], P.s2); L.rect(-4, 75, 2, 1, P.s1); L.rect(3, 75, 3, 1, P.s0); L.line([[-1, 77], [-1, 79]], P.s3);
    if (a.mouth === "whistle") { L.rect(-8, 84, 17, 8, P.ink); L.rect(-7, 85, 15, 6, P.m2); L.rect(-7, 85, 15, 2, P.r3); oval(L, 6, 92, 7, 6, P.ink); oval(L, 6, 92, 6, 5, P.m2); oval(L, 4, 90, 3, 2, P.r3); L.rect(-1, 86, 5, 3, P.ink); oval(L, 7, 93, 2, 2, P.m0); }
    else if (a.angry && a.mouth === "flat") { // gritted teeth, corners dragged down
      L.poly([[-10, 84], [11, 84], [15, 94], [7, 92], [-6, 92], [-14, 94]], P.ink); L.poly([[-8, 85], [9, 85], [11, 90], [-10, 90]], P.paper); L.line([[-9, 88], [10, 88]], P.line); for (let x = -5; x <= 7; x += 4) L.line([[x, 85], [x, 89]], P.line);
    }
    else if (a.mouth === "shout") { L.poly([[-11, 83], [12, 83], [15, 96], [9, 98], [-8, 98], [-14, 96]], P.ink); L.poly([[-8, 85], [9, 85], [10, 88], [-9, 88]], P.paper); L.poly([[-10, 94], [11, 94], [8, 96], [-7, 96]], P.paper); L.rect(-5, 92, 11, 2, P.lipL); }
    else if (a.mouth === "talk") { const h = 5; L.poly([[-9, 83], [9, 83], [8, 85 + h], [4, 87 + h], [-4, 87 + h], [-7, 85 + h]], P.ink); L.rect(-6, 85, 13, 2, P.paper); L.poly([[-5, 84 + h], [6, 84 + h], [3, 86 + h], [-3, 86 + h]], P.lipL); }
    else { const u = a.mouth === "smirk" ? 3 : 0; L.line([[-8, 88], [-4, 89], [5, 89 - (u >> 1)], [11, 88 - u]], P.ink); L.line([[-4, 91], [5, 91]], P.s2); if (u) L.line([[24, 78], [25, 82]], P.s1); }
    L.line([[-3, 96], [4, 96]], P.s2); tash(L, a.mouth === "smirk" ? 2 : 0);
    hair(L); if (a.angry) flush(L); shades(L, a.shades, a); cap(L); if (a.angry) brows(L);
    L.rim(-1, 6, 86, P.sk5, 0, 1); L.rim(1, 6, 86, P.n4, 0, 1); L.ox = L.oy = 0; L.outline(P.ink);
  }

  // ---------- the pad, the pen and the ticket that never ends ----------
  // The long ticket: it comes off the top of the pad, flops over and drops to the road, where it piles up
  const FALL = [[209, 88], [213, 76], [222, 70], [232, 73], [239, 84], [242, 104], [241, 130], [243, 166]];
  const PATH = FALL.slice(1).flatMap(([x1, y1], i) => { const [x0, y0] = FALL[i], n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2); return Array.from({ length: n }, (_, j) => [x0 + ((x1 - x0) * j) / n, y0 + ((y1 - y0) * j) / n]); });
  function ticket(L, a) {
    const { ox, oy } = L, n = Math.min(PATH.length, a.roll * 6); L.ox = L.oy = 0;
    const at = (i) => { const [x, y] = PATH[i], [ax, ay] = PATH[Math.max(0, i - 8)], [bx, by] = PATH[Math.min(PATH.length - 1, i + 8)], d = Math.hypot(bx - ax, by - ay); return [x + Math.sin(i / 30 - a.wave) * 2 * Math.min(1, i / 150), y, (ay - by) / d, (bx - ax) / d]; };
    const across = (i, r, c, from = -r) => { const [x, y, nx, ny] = at(i); for (let k = from; k <= r; k += 0.5) L.rect(Math.round(x + nx * k), Math.round(y + ny * k), 1, 1, c); };
    for (let i = 0; i < n; i++) { const [x, y] = at(i); oval(L, Math.round(x), Math.round(y), 8, 8, P.ink); }
    for (let i = 0; i < n; i++) across(i, 7, i % 90 > 82 ? P.paperD : P.paper);
    for (let i = 8; i < n; i += 11) across(i, -5 + Math.floor(hash(i) * 10), i % 44 === 8 ? P.red : P.line, -5);
    if (n === PATH.length) for (const [x, y, w] of [[228, 170, 30], [236, 165, 24], [231, 161, 22]]) { L.rect(x - 1, y - 1, w + 2, 7, P.ink); L.rect(x, y, w, 5, P.paper); L.rect(x, y + 3, w, 2, P.paperD); L.rect(x + 4, y + 1, w >> 1, 1, P.line); }
    L.ox = ox; L.oy = oy;
  }
  function hands(L, a) {
    L.clear(); L.ox = 205; L.oy = 101 + a.pad;
    if (a.roll) ticket(L, a);
    L.poly([[-15, 16], [-11, -18], [19, -15], [16, 20]], P.ink); L.poly([[-13, 14], [-10, -12], [17, -9], [14, 18]], P.paper); L.poly([[-10, -16], [17, -13], [17, -9], [-10, -12]], P.n3); L.rect(0, -17, 8, 5, P.ink); L.rect(1, -16, 6, 3, P.m3); L.rect(-7, -8, 13, 2, P.red); for (const [y, w] of [[-3, 18], [1, 15], [5, 18], [9, 11]]) L.line([[-9, y - 1], [-9 + w, y + 1]], P.line);
    // left hand under the pad, right hand with the pen
    const fist = (x, y) => { L.poly([[x - 9, y + 7], [x - 10, y - 3], [x - 5, y - 8], [x + 6, y - 7], [x + 10, y - 1], [x + 9, y + 8]], P.ink); L.poly([[x - 8, y + 6], [x - 9, y - 3], [x - 4, y - 7], [x + 5, y - 6], [x + 9, y - 1], [x + 8, y + 7]], P.s4); L.poly([[x + 2, y - 7], [x + 5, y - 6], [x + 9, y - 1], [x + 8, y + 7], [x + 3, y + 7]], P.s3); for (const k of [-3, 1]) L.line([[x - 8, y + k], [x + 2, y + k]], P.s2); };
    const [px, py] = a.pen; L.poly([[px - 9, py + 1], [px + 13, py - 21], [px + 17, py - 17], [px - 5, py + 5]], P.ink); L.poly([[px - 7, py + 1], [px + 13, py - 19], [px + 15, py - 17], [px - 5, py + 3]], P.n4); L.line([[px - 6, py + 1], [px + 12, py - 17]], P.r3); L.px(px - 9, py + 4, P.ink); L.px(px - 8, py + 3, P.ink);
    fist(px + 6, py + 1); L.poly([[px - 4, py + 6], [px + 17, py + 5], [px + 24, py + 40], [px + 2, py + 46]], P.ink); L.poly([[px - 2, py + 8], [px + 16, py + 7], [px + 22, py + 40], [px + 4, py + 44]], P.n2); L.poly([[px - 2, py + 8], [px + 4, py + 8], [px + 9, py + 43], [px + 4, py + 44]], P.n3);
    L.ox = L.oy = 0;
  }
  function shreds(out, t) { for (let i = 0; i < 16; i++) { const x = 205 + Math.round((hash(i + 5) - 0.5) * 5 * t + Math.sin(t / 3 + i) * 3), y = 92 - Math.round(hash(i + 25) * 9 * Math.min(t, 7) * 0.6) + Math.round((t * t) / 14); if (t < 40) scrap(out, x, y, i & 1 ? P.paper : P.paperD, (t + i) & 4 ? 4 : 2); } }
  const scrap = (L, x, y, c, w) => { L.rect(x - 1, y - 1, w + 2, 5, P.ink); L.rect(x, y, w, 3, c); };

  // ---------- acting ----------
  function pose(mood, f) {
    const c = Math.floor((f % 32) / 4), b = f % LOOP, w = Math.floor(f / 2), a = { shades: 0, look: 0, mouth: "flat", angry: false, hx: 0, hy: -[0, 0, 0, 1, 1, 1, 1, 0][c], breath: [0, 0, 1, 1, 1, 1, 0, 0][c], pad: 0, pen: [-2 + (w % 9), -1 + ((w % 9) & 1)], roll: 0, wave: 0, whistle: -1 };
    if (mood !== "angry") { if (b >= 44 && b < 60) a.pen = [10, 2]; if (b >= 62 && b < 80) a.shades = b < 64 || b > 77 ? 4 : 0; } // stops, looks up, goes back to writing
    if (mood === "idle" && b >= 48 && b < 60) a.shades = 7;
    if (mood !== "angry" && mood !== "smirk") a.shades = mood === "idle" && b >= 48 && b < 60 ? 7 : 0;
    if (mood === "talk") a.mouth = ["talk", "flat", "talk", "talk", "flat", "talk", "flat", "flat"][Math.floor(f / 3) % 8];
    if (mood === "smirk") { a.mouth = "smirk"; a.shades = f < 3 ? 4 : 9; a.pen = [10, 2]; a.look = b % 40 > 30 ? 1 : 0; }
    if (mood === "angry") {
      a.hy = a.breath = 0; a.wave = f / 3;
      if (f < 5) { a.hy = 2; a.pen = [10, 3]; a.pad = 2; }
      else { a.angry = true; a.mouth = f < 24 ? "whistle" : f % 12 < 8 ? "shout" : "flat"; a.whistle = f < 24 ? f - 5 : -1; a.hy = f < 7 ? -3 : 0; a.roll = Math.min(66, (f - 4) * 5); a.pen = [2 + (f % 3) * 3, 1]; if (f < 24) a.hx = (f >> 1) & 1 ? 1 : -1; else { a.hx = f % 12 < 2 ? 1 : 0; } }
    }
    return a;
  }

  const lb = new Layer(), lh = new Layer(), lp = new Layer(), LEAF = [[5200, 2, P.g3, 2, 60], [7600, 3, P.sk4, 2, 800]];
  // Options for the game: sign(out) paints on the street behind him, open is how many frames ago he
  // let you off, calm turns off shaking and falling leaves.
  function draw(out, mood, frame, since = frame, { sign, open = 0, calm = false } = {}) {
    const f = frame % LOOP, a = pose(mood, mood === "angry" ? (since < 48 ? since : 24 + (since % 24)) : since % LOOP); if (calm) a.hx = a.wave = 0;
    out.clear(); out.over(STREET); car(out, open, f); if (sign) sign(out);
    if (!calm) specks((x, y, c) => out.px(x, y, c), frame, 0, 0, W, H, LEAF, () => true);
    if (a.whistle >= 0) for (const [o, c] of [[1, P.ink], [0, P.r3]]) for (let i = 0; i < 3; i++) { // the noise of it
      const r = 46 + ((a.whistle + i * 4) % 12) * 3; for (let k = -0.42; k <= 0.42; k += 0.01) out.rect(160 - Math.round(Math.cos(k) * r) - o, 80 + Math.round(Math.sin(k) * r) - o, 2 + o * 2, 1 + o * 2, c);
    }
    body(lb, a); lb.ox = lb.oy = 0; lb.outline(P.ink); head(lh, a); if (a.angry) flush(lb); out.over(lb); out.over(lh, a.hx, a.hy);
    if (open < 10) { hands(lp, a); out.over(lp); } else shreds(out, open - 10); // he tears it up
  }
  const scene = (L) => { street(L); car(L, 0, 0); };
  root.Officer = { draw, LOOP, FPS: 12, moods: ["idle", "talk", "smirk", "angry"], street: { around: around(scene), weather: (put, t, x0, y0, x1, y1) => specks(put, t, x0, y0, x1, y1, LEAF) } };
})(typeof window === "undefined" ? globalThis : window);
