// Level 1: the Bouncer, outside a club called NOPE.
// Drawn on a 320x180 grid. x is measured from the middle of his face.
(function (root) {
  const { W, H, Layer, rgb, hash } = root.Pixel;
  const DROP = 5; // how far down the frame he stands
  const LOOP = 48; // 4 seconds at 12 frames a second
  const P = {};
  Object.entries({
    ink: "#120c1c",
    s1: "#3d1a3b", s2: "#6b2c4a", s3: "#9d484b", s4: "#cb7552", s5: "#eaa56d", s6: "#ffd8a0",
    h0: "#17112a", h1: "#262046", h2: "#3a3d68", h3: "#4d6f8f", h4: "#7fc0bd",
    c0: "#0f0b1b", c1: "#1c1732", c2: "#2c284b", c3: "#443f6d", c4: "#706c9f",
    pink: "#ff3d94", pinkL: "#ff9ac6", pinkD: "#a3246f", pinkX: "#5a1a55",
    cyan: "#35d3e6", cyanL: "#b5f6f4", cyanD: "#1f7f9f",
    eyeW: "#f3e6e2", eyeS: "#b195b4", iris: "#2b8f94", irisL: "#6fe0c8",
    b0: "#150f24", b1: "#211736", b2: "#2e2048", b3: "#3f2a5b",
    gold: "#e8a33d", goldL: "#ffe08a", goldD: "#8a4a2f", rope: "#b3213f", ropeL: "#ef5358", ropeD: "#631435",
    r1: "#4a4a78", r2: "#7f8fbd", r3: "#c6dcf2", tooth: "#f7ead7", fire: "#ff6a2b",
  }).forEach(([k, v]) => (P[k] = rgb(v)));
  const mir = (p) => p.concat(p.slice().reverse().map(([x, y]) => [-x, y]));

  // ---------- street ----------
  const GLYPH = {
    N: ["X...X", "XX..X", "XXX.X", "X.XXX", "X..XX", "X...X", "X...X"],
    O: [".XXX.", "X...X", "X...X", "X...X", "X...X", "X...X", ".XXX."],
    P: ["XXXX.", "X...X", "X...X", "XXXX.", "X....", "X....", "X...."],
    E: ["XXXXX", "X....", "X....", "XXXX.", "X....", "X....", "XXXXX"],
    C: [".XXX.", "X...X", "X....", "X....", "X....", "X...X", ".XXX."],
    L: ["X....", "X....", "X....", "X....", "X....", "X....", "XXXXX"],
    U: ["X...X", "X...X", "X...X", "X...X", "X...X", "X...X", ".XXX."],
    B: ["XXXX.", "X...X", "X...X", "XXXX.", "X...X", "X...X", "XXXX."],
  };
  function letters(word, x, y, sx, sy, gap) {
    const out = [];
    [...word].forEach((ch, n) => GLYPH[ch].forEach((row, j) => [...row].forEach((v, i) => {
      if (v === "X") for (let b = 0; b < sy; b++) for (let a = 0; a < sx; a++) out.push([x + n * (5 * sx + gap) + i * sx + a, y + j * sy + b]);
    })));
    return out;
  }
  const NOPE = letters("NOPE", 12, 34, 4, 5, 4), CLUB = letters("CLUB", 34, 15, 2, 2, 4);

  function glow(L, dots, near, mid, rad) {
    const box = [W, H, 0, 0];
    dots.forEach(([x, y]) => { box[0] = Math.min(box[0], x); box[1] = Math.min(box[1], y); box[2] = Math.max(box[2], x); box[3] = Math.max(box[3], y); });
    for (let y = box[1] - rad; y <= box[3] + rad; y++) for (let x = box[0] - rad; x <= box[2] + rad; x++) {
      let m = 1e9;
      for (const [a, b] of dots) { const d = (a - x) ** 2 + (b - y) ** 2; if (d < m) m = d; }
      m = Math.sqrt(m);
      if (m < 2.5) L.px(x, y, near);
      else if (m < 6) (x + y) & 1 ? L.px(x, y, near) : L.px(x, y, mid);
      else if (m < 11) L.px(x, y, mid, [P.b1, P.b2, P.b3]);
      else if (m < rad && !((x + y) & 1)) L.px(x, y, mid, [P.b1, P.b2, P.b3]);
    }
  }

  function wall(lit) {
    const L = new Layer();
    L.rect(0, 0, W, H, P.b0);
    for (let r = 0; r < 26; r++) for (let c = -1; c < 25; c++) {
      const x = c * 14 + (r & 1 ? 7 : 0), y = r * 6, v = hash(r * 97 + c);
      L.rect(x, y, 13, 5, v > 0.8 ? P.b2 : P.b1);
      if (v > 0.45) L.rect(x, y, 9 + Math.floor(v * 4), 1, P.b2);
      if (v > 0.93) L.rect(x + 2, y + 1, 5, 2, P.b3);
    }
    // sign board
    L.rect(4, 8, 104, 68, P.ink); L.rect(5, 9, 102, 66, P.c0); L.rect(5, 9, 102, 1, P.b3); L.rect(5, 74, 102, 1, P.b2);
    if (lit) { glow(L, NOPE, P.pinkD, P.pinkX, 18); glow(L, CLUB, P.cyanD, P.h1, 7); }
    CLUB.forEach(([x, y]) => L.px(x, y, lit ? P.cyan : P.h2));
    NOPE.forEach(([x, y]) => L.px(x, y, lit ? P.pink : P.pinkX));
    const has = new Set(NOPE.map((p) => p.join()));
    if (lit) NOPE.forEach(([x, y]) => { if (!has.has([x, y - 1].join()) || !has.has([x - 1, y].join())) L.px(x, y, P.pinkL); });
    // cables
    L.line([[20, 0], [20, 8]], P.ink); L.line([[90, 0], [90, 8]], P.ink);
    L.line([[108, 22], [122, 29], [150, 31], [190, 26], [224, 14]], P.ink); L.line([[108, 26], [130, 36], [170, 38], [224, 20]], P.ink);
    // door
    L.rect(236, 24, 68, 132, P.ink); L.rect(239, 27, 62, 129, P.c1); L.rect(242, 30, 56, 126, P.c2);
    L.rect(242, 30, 56, 1, P.c3); L.rect(242, 30, 1, 126, P.c3); L.rect(269, 30, 2, 126, P.ink); L.rect(271, 30, 1, 126, P.c3);
    for (const x of [247, 276]) {
      L.rect(x, 42, 17, 34, P.ink); L.rect(x + 1, 43, 15, 32, P.pinkX); L.rect(x + 1, 43, 15, 14, P.pinkD);
      L.poly([[x + 1, 57], [x + 16, 57], [x + 16, 63], [x + 1, 63]], P.pinkD, { dither: 1 });
      L.line([[x + 3, 54], [x + 11, 44]], P.pinkL); L.line([[x + 3, 58], [x + 6, 54]], P.pink);
      L.rect(x, 92, 17, 48, P.c1); L.rect(x, 139, 17, 1, P.c3); L.rect(x + 16, 92, 1, 48, P.c3);
    }
    L.rect(264, 84, 3, 20, P.goldD); L.rect(264, 84, 1, 20, P.gold); L.rect(264, 86, 1, 4, P.goldL);
    L.rect(274, 84, 3, 20, P.goldD); L.rect(274, 84, 1, 20, P.gold); L.rect(274, 86, 1, 4, P.goldL);
    // drainpipe
    L.rect(222, 0, 7, 156, P.ink); L.rect(223, 0, 5, 156, P.c2); L.rect(224, 0, 1, 156, P.c4); L.rect(227, 0, 1, 156, P.c1);
    for (const y of [22, 74, 126]) { L.rect(221, y, 9, 4, P.ink); L.rect(222, y, 7, 2, P.c3); }
    // wet pavement
    L.rect(0, 156, W, 24, P.b0); L.rect(0, 156, W, 1, P.c3); L.rect(0, 157, W, 2, P.b2);
    for (let i = 0; i < 70; i++) L.rect(Math.floor(hash(i + 900) * W), 160 + Math.floor(hash(i + 990) * 20), 4 + Math.floor(hash(i + 950) * 12), 1, i & 1 ? P.b1 : P.b2);
    return L;
  }
  const WALL_ON = wall(true), WALL_OFF = wall(false);

  function reflections(L, f, lit) {
    const t = f >> 2;
    for (let y = 160; y < 180; y++) {
      const w = Math.floor(hash(y * 7 + (t % 4)) * 7) - 3, k = y - 160;
      if (lit && y % 3) { L.rect(16 + w, y, 34 - k, 1, k > 11 ? P.pinkX : P.pinkD); L.rect(62 - w, y, 26 - (k >> 1), 1, P.pinkX); if (k < 9) L.rect(24 + w, y, 10, 1, P.pink); }
      if (y % 4 !== 1) { L.rect(250 + w, y, 12 - (k >> 2), 1, P.pinkX); L.rect(279 - w, y, 12 - (k >> 2), 1, P.pinkX); }
    }
  }

  // ---------- body ----------
  function body(L, breath, tense) {
    L.clear(); L.ox = 160; L.oy = DROP - breath - tense;
    L.poly(mir([[0, 100], [24, 104], [38, 110], [62, 118], [82, 126], [94, 138], [100, 154], [104, 190], [0, 190]]), P.c1);
    // left shoulder catches the pink sign, right one the street
    L.poly([[-38, 110], [-62, 118], [-82, 126], [-93, 138], [-80, 134], [-60, 126], [-40, 119]], P.c3, { clip: true });
    L.poly([[-40, 119], [-60, 126], [-80, 134], [-93, 139], [-96, 150], [-80, 144], [-56, 134], [-40, 128]], P.c2, { clip: true });
    L.poly([[-46, 114], [-62, 119], [-76, 125], [-62, 122], [-48, 117]], P.c4, { clip: true });
    L.poly([[40, 112], [62, 119], [82, 127], [93, 139], [76, 135], [58, 128], [42, 122]], P.c2, { clip: true });
    L.poly([[56, 118], [72, 123], [86, 131], [70, 127]], P.c3, { clip: true });
    // leather creases
    L.poly([[-84, 140], [-70, 152], [-66, 190], [-72, 190], [-76, 156]], P.c0, { clip: true });
    L.poly([[-88, 146], [-79, 156], [-76, 178], [-80, 178], [-84, 160]], P.c3, { clip: true });
    L.poly([[84, 142], [71, 154], [67, 190], [74, 190], [77, 157]], P.c0, { clip: true });
    L.poly([[-58, 138], [-50, 148], [-48, 160], [-54, 150]], P.c2, { clip: true });
    L.poly([[60, 138], [52, 148], [49, 162], [56, 150]], P.c2, { clip: true });
    L.rim(-1, 111, 180, P.pinkD, 0, 2); L.rim(-1, 111, 172, P.pink, 0, 1);
    L.rim(1, 111, 180, P.cyanD, 0, 1); L.rim(1, 118, 150, P.cyan, 0, 1);
    // neck
    L.poly(mir([[0, 80], [21, 80], [22, 98], [27, 112], [0, 124]]), P.s2);
    L.poly([[-20, 92], [-12, 104], [-8, 116], [-22, 108]], P.s3); L.poly([[-19, 98], [-15, 104], [-13, 111], [-20, 107]], P.s4);
    L.poly([[-20, 82], [21, 82], [22, 98], [10, 105], [-6, 104], [-17, 96]], P.s1);
    L.poly([[4, 104], [13, 102], [6, 119], [2, 119]], P.s1); L.line([[-7, 106], [-2, 118]], P.s1);
    // tee and chain
    L.poly(mir([[0, 121], [14, 116], [30, 106], [34, 130], [18, 190], [0, 190]]), P.c0);
    L.poly([[-27, 111], [-13, 119], [0, 123], [-2, 132], [-22, 122]], P.c1);
    for (let x = -23; x <= 23; x++) {
      const y = 114 + Math.round(13 * Math.sqrt(1 - (x / 24) ** 2)), k = (x + 60) % 4;
      L.px(x, y - 1, k === 0 ? P.goldL : k === 3 ? P.goldD : P.gold); L.px(x, y, k === 3 ? P.ink : x > 6 ? P.goldD : P.gold); L.px(x, y + 1, P.goldD);
    }
    // turned-up collar
    const colL = [[-23, 91], [-36, 95], [-43, 106], [-40, 122], [-21, 150], [-11, 164], [-17, 136], [-27, 112]];
    L.poly(colL, P.ink); L.poly([[-24, 93], [-35, 97], [-41, 107], [-38, 121], [-20, 147], [-15, 153], [-20, 135], [-29, 112]], P.c2);
    L.poly([[-26, 94], [-35, 98], [-40, 107], [-37, 119], [-31, 126], [-35, 109], [-31, 101]], P.c3);
    L.line([[-27, 94], [-35, 98], [-40, 107], [-38, 118]], P.pink); L.line([[-34, 99], [-39, 108]], P.pinkL);
    const f = (p) => p.map(([x, y]) => [-x, y]);
    L.poly(f(colL), P.ink); L.poly(f([[-24, 93], [-35, 97], [-41, 107], [-38, 121], [-20, 147], [-15, 153], [-20, 135], [-29, 112]]), P.c1);
    L.poly(f([[-30, 98], [-36, 101], [-39, 108], [-36, 119], [-29, 131], [-33, 114]]), P.c2);
    L.line([[27, 94], [35, 98], [40, 107], [38, 118]], P.cyanD); L.line([[36, 99], [40, 107]], P.cyan);
    // staff badge
    L.rect(-62, 141, 25, 13, P.ink); L.rect(-61, 142, 23, 11, P.gold); L.rect(-61, 142, 23, 1, P.goldL); L.rect(-61, 152, 23, 1, P.goldD);
    const tiny = { N: ["X.X", "XXX", "XXX", "X.X", "X.X"], O: ["XXX", "X.X", "X.X", "X.X", "XXX"] };
    [..."NO"].forEach((ch, i) => L.stamp(-53 + i * 5, 145, tiny[ch].map((r) => r.replace(/X/g, "K")), { K: P.ink }));
  }

  // ---------- face ----------
  // K lash, w shaded white, W white, i dark iris, I bright iris, P pupil, * glint, u underlid
  const EYE = [
    "...KKKKKKKKK....",
    ".KKKKKKKKKKKKKK.",
    "KKwwKiiiiiKwwKKK",
    ".KwWKi*PPiKWWwK.",
    "..wWKiIPPiKWWw..",
    "...wWKIIIiKWw...",
    "....uuuuuuuu....",
  ];
  function eye(L, x, y, flip, lid, look, angry) {
    const map = { K: P.ink, w: P.eyeS, W: P.eyeW, i: P.iris, I: P.irisL, P: P.ink, "*": P.eyeW, u: P.s2 };
    if (angry) { map.i = P.rope; map.I = P.fire; map["*"] = P.goldL; }
    const rows = EYE.map((r, j) => {
      if (j < 2 || j > 5) return r;
      const a = r.indexOf("K", 2), b = r.lastIndexOf("K", 12), iris = r.slice(a, b + 1);
      if (a < 0 || !look) return r;
      const dir = flip ? -look : look, base = [...(r.slice(0, a) + "W".repeat(b - a + 1) + r.slice(b + 1))];
      [...iris].forEach((ch, k) => { const p = a + k + dir; if (base[p] === "W" || base[p] === "w") base[p] = ch; });
      return base.join("");
    });
    if (lid === 0 || angry) L.stamp(x, y, rows, map, { flip });
    else {
      L.stamp(x, y, rows, map, { flip });
      const n = Math.min(lid, 4);
      EYE.forEach((r, j) => { for (let i = 0; i < 16; i++) { const s = r[flip ? 15 - i : i]; if (s !== "." && j < n) L.px(x + i, y + j, j === 0 ? P.s2 : flip ? P.s2 : P.s3); } });
      for (let i = 1; i < 15; i++) { L.px(x + i, y + n, P.ink); if (i > 2 && i < 13 && n !== 1) L.px(x + i, y + n + 1, P.ink); }
      if (n === 1) for (let i = 2; i < 14; i++) L.px(x + i, y + 2, P.ink);
      if (lid >= 4) for (let i = 3; i < 13; i++) L.px(x + i, y + 6, P.s2);
    }
  }

  function brow(L, side, inner, outer) {
    const s = side, pts = [[3, 50 + inner], [9, 47 + inner], [18, 44 + outer], [24, 47 + outer], [26, 51 + outer], [18, 49 + outer], [10, 52 + inner], [4, 54 + inner]].map(([x, y]) => [s * x, y]);
    L.poly(pts, P.ink);
    L.poly([[5, 50 + inner], [10, 48 + inner], [18, 45 + outer], [22, 47 + outer], [17, 47 + outer], [10, 50 + inner]].map(([x, y]) => [s * x, y]), s < 0 ? P.h2 : P.h1);
    if (s < 0) { L.line([[-10, 48 + inner], [-13, 47 + ((inner + outer) >> 1)]], P.h3); L.line([[-16, 46 + outer], [-19, 45 + outer]], P.h3); }
    else L.rect(16, 43 + outer, 2, 8, P.s4); // the scar cuts through this brow
  }

  function mouth(L, kind) {
    if (kind === "grit") {
      L.poly([[-12, 81], [-6, 79], [7, 79], [13, 81], [14, 86], [9, 90], [-8, 90], [-13, 86]], P.ink);
      L.poly([[-10, 81], [-5, 80], [6, 80], [11, 81], [11, 84], [-10, 84]], P.tooth); L.poly([[-9, 85], [10, 85], [7, 88], [-6, 88]], P.eyeS);
      for (const x of [-7, -3, 1, 5, 9]) { L.rect(x, 82, 1, 2, P.eyeS); L.rect(x - 1, 85, 1, 3, P.s2); }
      L.rect(8, 81, 3, 3, P.eyeS); L.line([[-6, 91], [7, 91]], P.s1);
      L.line([[-14, 79], [-15, 84]], P.s1); L.line([[15, 79], [16, 84]], P.s1);
      return;
    }
    if (kind === "talk") {
      L.poly([[-9, 82], [-3, 80], [4, 80], [10, 82], [6, 89], [-5, 89]], P.ink); L.rect(-5, 82, 11, 2, P.tooth); L.rect(-3, 87, 7, 1, P.ropeD);
      L.line([[-5, 91], [5, 91]], P.s2); return;
    }
    const up = kind === "smirk" ? 3 : 0;
    L.poly([[-8, 82], [-3, 80], [0, 81], [3, 80], [9, 82 - up]], P.s3); L.rect(-4, 80, 3, 1, P.s4);
    L.line([[-10, 84], [-7, 83], [6, 83], [10, 83 - up], [11, 82 - up]], P.ink); L.px(-11, 85, P.s1); L.px(-10, 85, P.s1);
    if (up) L.line([[13, 77], [14, 80], [13, 83]], P.s1);
    L.poly([[-6, 85], [7, 85], [4, 88], [-4, 88]], P.s4); L.rect(-4, 85, 5, 1, P.s5); L.line([[-4, 88], [4, 88]], P.s2);
  }

  function head(L, { browIn, browOut, browR, lid, look, mouthKind, angry }) {
    L.clear(); L.ox = 160;
    // ears
    for (const s of [-1, 1]) {
      const m = (p) => p.map(([x, y]) => [s * x, y]);
      L.poly(m([[27, 50], [32, 48], [36, 51], [36, 60], [33, 68], [28, 71]]), s < 0 ? P.s4 : P.s2);
      L.poly(m([[29, 53], [33, 52], [34, 58], [31, 65], [29, 66]]), s < 0 ? P.s2 : P.s1);
      L.line(m([[31, 56], [32, 60], [30, 63]]), s < 0 ? P.s3 : P.s2);
    }
    // face block: heavy jaw, square chin
    const face = mir([[0, 26], [24, 28], [29, 40], [30, 56], [29, 70], [26, 84], [19, 94], [12, 101], [0, 102]]);
    L.poly(face, P.s4);
    // shadow side, in flat clusters
    L.poly([[12, 26], [30, 26], [31, 60], [29, 72], [26, 86], [12, 103], [5, 103], [10, 92], [18, 82], [15, 72], [22, 64], [20, 52], [18, 40]], P.s3, { clip: true });
    L.poly([[23, 30], [31, 30], [31, 62], [29, 74], [26, 86], [13, 103], [10, 101], [18, 90], [21, 78], [24, 68], [27, 56], [26, 42]], P.s2, { clip: true });
    // lit planes
    L.poly([[-22, 36], [-8, 34], [2, 36], [-1, 42], [-12, 42], [-22, 45]], P.s5); L.poly([[-17, 37], [-8, 36], [-6, 39], [-15, 40]], P.s6);
    L.poly([[-28, 62], [-20, 65], [-10, 66], [-9, 70], [-17, 73], [-27, 70]], P.s5); L.poly([[-24, 65], [-15, 67], [-13, 69], [-19, 70], [-25, 68]], P.s6);
    // eye sockets
    L.poly([[-3, 50], [-24, 49], [-26, 56], [-22, 63], [-9, 64], [-4, 60]], P.s3); L.poly([[3, 50], [24, 49], [26, 56], [22, 63], [9, 64], [4, 60]], P.s2);
    // hollow cheeks and jaw
    L.poly([[-29, 71], [-18, 75], [-14, 82], [-16, 92], [-24, 86]], P.s3, { clip: true }); L.poly([[-28, 75], [-20, 79], [-18, 87], [-24, 85]], P.s2, { clip: true });
    L.poly([[-24, 86], [-15, 91], [-6, 92], [-8, 102], [-13, 101]], P.s3, { clip: true });
    // stubble
    L.poly([[-26, 80], [-20, 84], [-15, 93], [-8, 96], [-8, 103], [-13, 102], [-21, 94]], P.s2, { dither: 1, clip: [P.s3, P.s4] });
    L.poly([[26, 80], [20, 84], [15, 92], [9, 95], [9, 103], [13, 102], [21, 94]], P.s1, { dither: 1, clip: [P.s2, P.s3] });
    [[-22, 80, 2], [-19, 83, 3], [-16, 88, 2], [-13, 91, 3], [-11, 94, 2], [12, 90, 3], [15, 87, 2], [18, 82, 2]].forEach(([x, y, n]) => L.rect(x, y, n, 1, x < 0 ? P.s2 : P.s1, true));
    // nose
    L.poly([[-4, 50], [2, 50], [2, 66], [-5, 67]], P.s4); L.poly([[-3, 52], [0, 52], [0, 68], [-4, 67]], P.s5);
    L.poly([[2, 50], [6, 53], [6, 64], [9, 71], [7, 75], [1, 74]], P.s2); L.poly([[-7, 69], [-4, 66], [2, 67], [4, 72], [1, 75], [-6, 74]], P.s4);
    L.poly([[-4, 67], [0, 67], [1, 71], [-3, 72]], P.s5); L.rect(-3, 68, 3, 2, P.s6);
    L.line([[-8, 70], [-8, 73], [-6, 75]], P.s2); L.line([[9, 70], [9, 73], [7, 75]], P.s1); L.rect(-5, 74, 3, 2, P.s1); L.rect(3, 74, 4, 2, P.ink); L.rect(-1, 75, 3, 1, P.s2);
    L.line([[-1, 77], [-1, 79]], P.s3);
    // old break across the nose
    L.line([[-5, 58], [-1, 60], [3, 59]], P.s2);
    L.line([[-10, 75], [-14, 80]], P.s3); L.line([[11, 75], [15, 80]], P.s1);
    if (angry) { L.line([[-3, 53], [-2, 48]], P.s1); L.line([[2, 53], [2, 47]], P.s1); L.line([[-7, 65], [-3, 63]], P.s2); L.line([[4, 63], [8, 65]], P.s1); L.line([[-12, 34], [-4, 36], [5, 35], [11, 33]], P.s3); }
    mouth(L, mouthKind);
    // goatee
    if (mouthKind === "grit") {
      L.poly([[-14, 80], [-9, 76], [-1, 77], [-1, 79], [-8, 79], [-13, 84]], P.h1); L.poly([[15, 80], [10, 76], [1, 77], [1, 79], [9, 79], [14, 84]], P.h0); L.line([[-11, 78], [-8, 76]], P.h2);
    } else {
      const k = mouthKind === "smirk" ? 2 : 0;
      L.poly([[-12, 81], [-7, 77], [-1, 78], [-1, 80], [-7, 80], [-11, 84]], P.h1); L.poly([[13, 81 - k], [8, 77], [1, 78], [1, 80], [8, 80], [12, 84 - k]], P.h0);
      L.line([[-9, 79], [-6, 77]], P.h2);
    }
    L.poly([[-6, 92], [-2, 91], [3, 91], [7, 92], [8, 97], [5, 102], [1, 106], [-3, 103], [-7, 98]], P.h0);
    L.poly([[-5, 93], [-1, 92], [-1, 98], [-2, 102], [-5, 98]], P.h1); L.line([[-4, 94], [-3, 99]], P.h2); L.line([[0, 93], [0, 100]], P.h2); L.px(-2, 93, P.h3);
    eye(L, -22, 54, false, lid, look, angry); eye(L, 7, 54, true, lid, look, angry);
    L.line([[-19, 63], [-13, 64], [-8, 63]], P.s2); L.line([[9, 63], [14, 64], [19, 63]], P.s1);
    brow(L, -1, browIn, browOut); brow(L, 1, browIn - browR, browOut - browR);
    L.line([[17, 61], [18, 65], [17, 69]], P.s4); L.px(17, 70, P.s4);
    // shaved sides
    L.poly([[-30, 32], [-25, 32], [-25, 46], [-27, 58], [-30, 60]], P.h1); L.poly([[30, 32], [25, 32], [25, 46], [27, 58], [30, 60]], P.h0);
    L.poly([[-29, 58], [-26, 58], [-27, 68], [-29, 68]], P.h1, { dither: 1 }); L.poly([[29, 58], [26, 58], [27, 68], [29, 68]], P.h0, { dither: 1 });
    hair(L);
    // earpiece
    L.rect(32, 57, 4, 5, P.ink); L.rect(33, 58, 2, 3, P.c4); L.line([[34, 62], [36, 66], [34, 69], [36, 73], [34, 77], [36, 82], [35, 90]], P.c4); L.line([[35, 62], [37, 66], [35, 69], [37, 73], [35, 77], [37, 82]], P.ink);
    // neon on the edges of his face
    L.rim(-1, 74, 92, P.pinkD, 0, 2); L.rim(-1, 72, 88, P.pink, 0, 1); L.rim(-1, 49, 66, P.pink, 0, 1); L.rim(-1, 50, 56, P.pinkL, 0, 1);
    L.rim(1, 72, 94, P.cyanD, 0, 1); L.rim(1, 78, 90, P.cyan, 0, 1);
    if (angry) L.swap([P.s4, P.s5, P.s6], [rgb("#d4604a"), rgb("#f08a5c"), rgb("#ffc08a")]);
    L.ox = 0; L.outline(P.ink);
  }

  function hair(L) {
    const mass = [[-30, 42], [-33, 34], [-32, 24], [-35, 19], [-28, 15], [-29, 8], [-20, 9], [-17, 2], [-9, 6], [-3, 0], [4, 5], [12, 1], [16, 7], [25, 6], [25, 13], [33, 16], [31, 23], [34, 32], [30, 42], [27, 33], [22, 28], [16, 32], [12, 27], [4, 31], [-3, 27], [-8, 33], [-14, 28], [-21, 34], [-26, 33]];
    L.poly(mass, P.h0);
    // each lock is a cluster that sweeps back from the forehead
    const locks = [
      [[-28, 32], [-31, 24], [-27, 17], [-24, 15], [-26, 23], [-24, 31]], [[-22, 32], [-24, 21], [-19, 11], [-15, 6], [-18, 16], [-17, 28]],
      [[-14, 27], [-15, 16], [-9, 8], [-5, 5], [-9, 15], [-9, 30]], [[-5, 26], [-6, 14], [-1, 5], [3, 7], [-1, 14], [0, 27]],
      [[4, 29], [3, 16], [9, 6], [13, 6], [8, 15], [10, 26]], [[14, 30], [13, 17], [19, 9], [22, 10], [18, 18], [20, 27]], [[24, 30], [23, 20], [28, 16], [30, 18], [27, 24], [28, 33]],
    ];
    locks.forEach((p, i) => L.poly(p, i < 5 ? P.h2 : P.h1));
    locks.slice(0, 5).forEach((p) => L.line([[p[0][0] + 2, p[0][1] - 4], [p[1][0] + 2, p[1][1]], [p[2][0] + 1, p[2][1] + 1]], P.h3));
    // wet shine: a broken band that follows the skull
    [[-27, 21, 3], [-21, 17, 4], [-13, 14, 4], [-4, 12, 4], [5, 13, 3]].forEach(([x, y, n]) => { L.rect(x, y, 2, n, P.h4); L.rect(x + 1, y - 2, 1, 2, P.cyanL); });
    L.line([[-31, 34], [-31, 25], [-33, 20]], P.pink); L.line([[-27, 14], [-28, 9]], P.pinkD); L.line([[31, 34], [30, 24], [32, 17]], P.cyanD); L.line([[24, 12], [24, 7]], P.cyanD);
    // soaked strands stuck to his forehead
    L.poly([[-3, 24], [3, 26], [2, 34], [5, 43], [0, 37], [-3, 31]], P.h0); L.line([[0, 27], [0, 34], [2, 38]], P.h2);
    L.poly([[-17, 27], [-12, 28], [-14, 34], [-12, 41], [-17, 36]], P.h0); L.line([[-15, 29], [-15, 35]], P.h2);
  }

  // ---------- rain ----------
  // Every drop covers a whole number of screen heights per loop, so the loop has no seam.
  function rain(L, f, { n, speed, len, c, tip, seed }) {
    for (let i = 0; i < n; i++) {
      const y0 = Math.floor(hash(seed + i * 3) * 192), y = ((y0 + speed * f) % 192) - 10, x0 = Math.floor(hash(seed + i * 3 + 1) * 380);
      const l = len + Math.floor(hash(seed + i * 3 + 2) * 4);
      for (let k = 0; k < l; k++) L.px(x0 - ((y + k + 10) >> 2), y + k, tip && k > l - 3 ? tip : c);
    }
  }
  const SPLASH = [[[0, 0]], [[-1, -1], [1, -1], [0, 0]], [[-2, -2], [2, -2], [-1, 0], [1, 0]], [[-3, -1], [3, -2]]];
  function splashes(L, solid, f) {
    for (let i = 0; i < 52; i++) {
      const t = (f + Math.floor(hash(i + 40) * 12)) % 12;
      if (t > 3) continue;
      const cycle = Math.floor(((f + Math.floor(hash(i + 40) * 12)) % LOOP) / 12), x = 54 + Math.floor(hash(i * 5 + cycle * 131) * 212);
      let y = 0; while (y < H && !solid.d[y * W + x]) y++;
      if (y < 150) SPLASH[t].forEach(([a, b]) => L.px(x + a, y + b - 1, t < 2 ? P.r3 : P.r2));
    }
    for (let i = 0; i < 29; i++) {
      const o = Math.floor(hash(i + 300) * 16), t = (f + o) % 16, cycle = Math.floor(((f + o) % LOOP) / 16);
      const x = Math.floor(hash(i * 11 + cycle * 53) * W), y = 161 + Math.floor(hash(i * 13 + cycle * 71) * 17);
      if (solid.d[y * W + x]) continue;
      if (t === 0) L.rect(x, y - 2, 1, 2, P.r3);
      else if (t < 3) L.rect(x - 2, y, 5, 1, P.r2);
      else if (t < 6) { L.rect(x - 5, y, 3, 1, P.r1); L.rect(x + 3, y, 3, 1, P.r1); }
    }
  }
  function drip(L, x, y, f, off) {
    const t = (f + off) % 24;
    if (t < 8) L.px(x, y, P.r3); else if (t < 12) { L.px(x, y, P.r3); L.px(x, y + 1, P.r2); }
    else { const d = (t - 11) ** 2; if (y + d < H) L.rect(x, y + d, 1, 3, P.r3); }
  }
  function rope(L, fell) {
    for (const x of [30, 288]) {
      L.rect(x - 1, 137, 7, 43, P.ink); L.rect(x, 138, 5, 42, P.gold); L.rect(x + 1, 138, 1, 42, P.goldL); L.rect(x + 4, 138, 1, 42, P.goldD);
      L.poly([[x - 2, 131], [x, 128], [x + 5, 128], [x + 7, 131], [x + 7, 135], [x + 5, 138], [x, 138], [x - 2, 135]], P.ink); L.rect(x, 130, 5, 6, P.gold); L.rect(x - 1, 131, 1, 4, P.gold); L.rect(x + 1, 130, 2, 2, P.goldL); L.rect(x + 4, 132, 2, 3, P.goldD);
    }
    const down = Math.min(60, fell * fell); // it drops faster each frame, then it's gone
    if (down >= 60) return;
    for (let x = 35; x < 288; x++) {
      const u = (x - 161) / 127, y = 142 + down + Math.round(27 * (1 - u * u)), k = (x + 400) % 6;
      L.rect(x, y - 1, 1, 8, P.ink); L.rect(x, y, 1, 6, P.rope); L.rect(x, y + 4, 1, 2, P.ropeD); if (k < 3) L.px(x, y + 1 + (k >> 1), P.ropeL); if (k === 5) L.rect(x, y + 1, 1, 4, P.ropeD);
    }
  }

  // ---------- the club, once he lets you in ----------
  // The doors swing inwards and the party behind them lights up the pavement.
  const LEAF = [27, 27, 27, 24, 24, 18, 18, 11, 11, 6, 6, 4], LIGHTS = [[P.pink, P.pinkD], [P.cyan, P.cyanD], [P.goldL, P.gold]]; // LEAF: how wide each door still looks, frame by frame
  // Somebody dancing, cut out against the lights. x is the middle, y the feet. c catches one edge
  function dancer(L, x, y, side, up, c) {
    const m = (p) => p.map(([a, b]) => [x + a * side, y + b]), limb = (p, wide) => { for (let i = 0; i < wide; i++) L.line(m(p.map(([a, b]) => [a + i, b])), P.ink); };
    limb([[-3, -20], [-5, -10], [-6, 0]], 4); limb(up ? [[1, -20], [5, -11], [3, 0]] : [[1, -20], [3, -10], [4, 0]], 4);
    L.poly(m([[-5, -38], [6, -38], [5, -27], [6, -17], [-5, -17], [-3, -27]]), P.ink);
    limb(up ? [[-6, -37], [-10, -44], [-7, -54]] : [[-6, -37], [-11, -31], [-9, -23]], 3); limb(up ? [[4, -37], [9, -43], [8, -52]] : [[4, -37], [9, -45], [7, -55]], 3);
    L.poly(m([[-3, -49], [4, -49], [5, -46], [5, -42], [3, -39], [-2, -39], [-4, -42], [-4, -46]]), P.ink); L.rect(x - 1, y - 40, 3, 3, P.ink);
    L.line(m([[-4, -46], [-4, -43]]), c); L.line(m([[-5, -36], [-3, -27], [-5, -18]]), c);
  }
  function dj(L, x, y, up, c) { // his cousin, behind the decks, one hand in the air
    L.poly([[x - 9, y], [x - 9, y - 9], [x - 5, y - 12], [x + 6, y - 12], [x + 9, y - 9], [x + 9, y]], P.c1);
    for (let i = 0; i < 3; i++) L.line([[x + 7 + i, y - 9], [x + 12 + i, y - 14 - up], [x + 10 + i, y - 23 - up]], P.c1);
    L.poly([[x - 3, y - 23], [x + 4, y - 23], [x + 5, y - 20], [x + 5, y - 16], [x + 3, y - 12], [x - 2, y - 12], [x - 4, y - 16], [x - 4, y - 20]], P.c1);
    L.line([[x - 4, y - 21], [x - 2, y - 24], [x + 3, y - 24], [x + 5, y - 21]], P.c4); L.rect(x - 6, y - 20, 3, 5, c); L.rect(x + 5, y - 20, 2, 5, c); L.rect(x - 2, y - 14, 5, 1, P.eyeW);
    L.line([[x - 9, y - 8], [x - 5, y - 12]], c);
  }
  function party(L, f, calm) {
    const beat = calm ? 0 : Math.floor(f / 6), hop = calm ? 0 : f % 6 < 3 ? 1 : 0, [hot, warm] = LIGHTS[beat % 3], [other] = LIGHTS[(beat + 1) % 3];
    L.rect(242, 30, 56, 126, P.pinkX); L.rect(242, 30, 56, 30, P.h1); L.poly([[242, 60], [298, 60], [298, 72], [242, 72]], P.h1, { dither: 1 });
    for (let j = 0; j < 5; j++) for (let i = -4; i < 4; i++) { // a lit dance floor that spreads out towards the door
      const y0 = 124 + [0, 3, 8, 15, 24][j], y1 = 124 + [3, 8, 15, 24, 32][j], a = (y) => 270 + i * (6 + (y - 124) / 3), b = (y) => 270 + (i + 1) * (6 + (y - 124) / 3);
      for (let y = y0; y < y1; y++) for (let x = Math.round(a(y)); x < Math.round(b(y)); x++) if (x >= 242 && x < 298) L.px(x, y, y === y0 ? P.pinkX : (i + j + beat) & 1 ? P.pinkD : (i * 3 + j + beat) % 5 ? P.ropeD : warm);
    }
    for (const [x, to, c] of [[256, [248, 262], hot], [284, [278, 294], other]]) { const s = calm ? 0 : Math.round(Math.sin((f / LOOP) * Math.PI * 4 + x) * 5); L.poly([[x - 1, 32], [x + 2, 32], [to[1] + s, 126], [to[0] + s, 126]], c, { dither: 2 }); }
    L.rect(270, 30, 1, 7, P.ink); L.poly([[267, 37], [274, 37], [276, 40], [276, 44], [273, 47], [268, 47], [265, 44], [265, 40]], P.c4); // the mirror ball
    for (let y = 37; y < 47; y += 2) for (let x = 265 + ((y >> 1) & 1); x < 276; x += 2) if (L.at(x, y) === P.c4) L.px(x, y, (x + y + (calm ? 0 : f >> 1)) % 5 ? P.r2 : P.eyeW);
    for (let i = 0; i < 9; i++) L.rect(243 + ((Math.floor(hash(i + 70) * 53) + (calm ? 0 : f >> 1)) % 53), 50 + Math.floor(hash(i + 80) * 60), 2, 1, i & 1 ? P.pinkL : P.goldL); // its spots
    dj(L, 270, 93, hop * 2, P.cyan); L.rect(254, 92, 33, 33, P.ink); L.rect(255, 93, 31, 31, P.c2); L.rect(255, 93, 31, 1, other);
    L.rect(263, 101, 15, 15, P.ink); L.rect(264, 102, 13, 13, P.c3); L.rect(267 - hop, 105 - hop, 7 + hop * 2, 7 + hop * 2, P.ink); L.rect(269, 107, 3, 3, hot); // the speaker thumps
    dancer(L, 252, 141 - hop, 1, beat & 1, hot); dancer(L, 289, 143 - (1 - hop), -1, !(beat & 1), hot);
  }
  function doors(L, f, opened, calm) {
    const w = calm ? 4 : LEAF[Math.min(opened, LEAF.length - 1)]; if (w === 27) return;
    const shut = L.d.slice(), away = 27 - w, [hot, warm] = LIGHTS[calm ? 2 : Math.floor(f / 6) % 3];
    party(L, f, calm);
    for (let i = 0; i < w; i++) { // each door gets narrower, and shorter at the edge that swings away
      const from = Math.floor((i * 27) / w), k = Math.round((away * i) / w), top = 30 + (k >> 1), low = 156 - (k >> 2);
      for (let y = 30; y < 156; y++) {
        const on = y >= top && y < low, sy = 30 + Math.floor(((y - top) * 126) / (low - top));
        for (const [x, sx] of [[242 + i, 242 + from], [297 - i, 297 - from]]) L.px(x, y, !on ? P.ink : i === w - 1 ? P.pinkL : shut[sy * W + sx]);
      }
    }
    for (const x of [239, 300]) L.rect(x, 28, 1, 128, P.pink); L.rect(239, 27, 62, 1, P.pinkL); // the frame glows
    const reach = Math.min(22, away); // and the light runs out over the wet pavement
    for (let j = 0; j < reach; j++) for (let x = 242 - j; x < 298 + j; x++) if (j < 5 ? (x + j) & 1 || j < 2 : j < 13 ? (x + j) & 1 : !(j & 1) && !((x + (j >> 1)) & 1)) L.px(x, 157 + j, j < 9 ? hot : warm);
  }

  // ---------- acting ----------
  // Poses are held for 2 or more frames. Nothing glides between them.
  function pose(mood, f) {
    const on2 = f >> 1, a = { browIn: 0, browOut: 0, browR: 0, lid: 1, look: 0, mouthKind: "flat", angry: false, hx: 0, hy: 0, breath: 0, tense: 0, steam: false };
    a.breath = [0, 0, 1, 1, 1, 0][Math.floor((f % 24) / 4)];
    a.hy = -[0, 0, 0, 1, 1, 1][Math.floor((f % 24) / 4)];
    const blink = f % LOOP;
    if (mood !== "angry") {
      if (blink === 18 || blink === 21) a.lid = 2; if (blink === 19 || blink === 20) a.lid = 4;
      a.look = blink >= 30 && blink < 40 ? 1 : 0;
    }
    if (mood === "smirk") { a.mouthKind = "smirk"; a.browR = 3; }
    if (mood === "talk") a.mouthKind = ["talk", "flat", "talk", "talk", "flat", "talk", "flat", "flat"][Math.floor(f / 3) % 8];
    if (mood === "angry") {
      a.hy = 0; a.breath = 0;
      if (f < 5) { a.lid = 3; a.hy = 2; a.browOut = 1; } // wind-up: he looks down and breathes in
      else {
        a.angry = true; a.browIn = 4; a.browOut = -1; a.mouthKind = "grit"; a.tense = 3; a.steam = true;
        if (f < 7) a.hy = -3; else if (f < 24) { a.hx = on2 & 1 ? 1 : -1; a.hy = -1; }
        else { a.tense = 2 + (Math.floor(f / 6) & 1); a.hy = -(Math.floor(f / 6) & 1); a.hx = f % 12 < 2 ? 1 : 0; }
      }
    }
    return a;
  }

  const lb = new Layer(), lh = new Layer(), solid = new Layer();
  // Three hand-drawn puffs: a tight jet, a curl, then wisps. H light, M mid, D dark.
  const PUFF = [
    ["......HH", "..HHHHMM", "HHMMMMD.", ".MDDD..."],
    [".....HHH..", "..HHHMMHH.", ".HMMHHMMMH", "HMMMMMMMD.", ".DMMD.DD..", "..DD......"],
    ["....HH....H.", "..HM..HHM...", ".M...HM..M..", "..D.M...D...", "...D...D...."],
    ["......H....", "..H....M...", ".......D...", "...M......."],
  ];
  function steam(L, f) {
    const map = { H: P.r3, M: P.r2, D: P.r1 };
    for (const s of [-1, 1]) for (const off of [0, 6]) {
      const t = ((f >> 1) + off + (s < 0 ? 0 : 3)) % 12; if (t > 7) continue;
      const rows = PUFF[t >> 1], w = rows[0].length, x = 160 + s * (39 + t * 2);
      L.stamp(s > 0 ? x : x - w, 53 + DROP - t * 2, rows, map, { flip: s < 0 });
    }
  }

  // frame drives the weather; since counts from when his mood last changed
  // Options for the game: sign(out) paints on the wall behind the rain, rope is how many
  // frames ago the rope was let go and the doors began to open, calm turns off shaking and flicker.
  function draw(out, mood, frame, since = frame, { sign, rope: let_go = 0, calm = false } = {}) {
    const f = frame % LOOP, a = pose(mood, mood === "angry" ? (since < LOOP ? since : 24 + (since % 24)) : since % LOOP);
    if (calm) a.hx = 0;
    const lit = calm || !(f === 9 || f === 11 || (mood === "angry" && f % 8 === 0));
    out.clear(); out.over(lit ? WALL_ON : WALL_OFF);
    if (sign) sign(out);
    reflections(out, f, lit);
    if (let_go) doors(out, f, let_go, calm);
    rain(out, f, { n: 150, speed: 8, len: 5, c: P.r1, seed: 1 });
    body(lb, a.breath, a.tense); lb.ox = lb.oy = 0; lb.outline(P.ink);
    head(lh, a);
    if (let_go > 6) for (const l of [lb, lh]) l.swap([P.cyan, P.cyanD], [P.pinkL, P.pink]); // the party lights his other side
    solid.clear(); solid.over(lb); solid.over(lh, a.hx, a.hy + DROP);
    out.over(solid);
    if (a.steam) steam(out, f);
    splashes(out, solid, f);
    drip(out, 160 + a.hx, 106 + DROP + a.hy, f, 0); drip(out, 119, 124 + DROP, f, 9); drip(out, 201, 124 + DROP, f, 17);
    rope(out, let_go);
    rain(out, f, { n: 55, speed: 12, len: 8, c: P.r2, seed: 700 });
    rain(out, f, { n: 20, speed: 16, len: 15, c: P.r2, tip: P.r3, seed: 1500 });
  }

  root.Bouncer = { draw, LOOP, FPS: 12, moods: ["idle", "talk", "smirk", "angry"] };
})(typeof window === "undefined" ? globalThis : window);
