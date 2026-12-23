// A hand-drawn pixel font. Capitals are 7 pixels tall; g, j, p, q and y hang 2 lower.
(function (root) {
  const G = {
    A: ".XXX./X...X/X...X/XXXXX/X...X/X...X/X...X", B: "XXXX./X...X/X...X/XXXX./X...X/X...X/XXXX.", C: ".XXX./X...X/X..../X..../X..../X...X/.XXX.",
    D: "XXXX./X...X/X...X/X...X/X...X/X...X/XXXX.", E: "XXXXX/X..../X..../XXXX./X..../X..../XXXXX", F: "XXXXX/X..../X..../XXXX./X..../X..../X....",
    G: ".XXX./X...X/X..../X.XXX/X...X/X...X/.XXX.", H: "X...X/X...X/X...X/XXXXX/X...X/X...X/X...X", I: "XXX/.X./.X./.X./.X./.X./XXX",
    J: "..XXX/...X./...X./...X./...X./X..X./.XX..", K: "X...X/X..X./X.X../XX.../X.X../X..X./X...X", L: "X..../X..../X..../X..../X..../X..../XXXXX",
    M: "X...X/XX.XX/X.X.X/X.X.X/X...X/X...X/X...X", N: "X...X/XX..X/XX..X/X.X.X/X..XX/X..XX/X...X", O: ".XXX./X...X/X...X/X...X/X...X/X...X/.XXX.",
    P: "XXXX./X...X/X...X/XXXX./X..../X..../X....", Q: ".XXX./X...X/X...X/X...X/X.X.X/X..X./.XX.X", R: "XXXX./X...X/X...X/XXXX./X.X../X..X./X...X",
    S: ".XXXX/X..../X..../.XXX./....X/....X/XXXX.", T: "XXXXX/..X../..X../..X../..X../..X../..X..", U: "X...X/X...X/X...X/X...X/X...X/X...X/.XXX.",
    V: "X...X/X...X/X...X/X...X/X...X/.X.X./..X..", W: "X...X/X...X/X...X/X.X.X/X.X.X/XX.XX/X...X", X: "X...X/X...X/.X.X./..X../.X.X./X...X/X...X",
    Y: "X...X/X...X/.X.X./..X../..X../..X../..X..", Z: "XXXXX/....X/...X./..X../.X.../X..../XXXXX",
    a: "/ /.XXX./....X/.XXXX/X...X/.XXXX", b: "X..../X..../XXXX./X...X/X...X/X...X/XXXX.", c: "/ /.XXX/X.../X.../X.../.XXX", d: "....X/....X/.XXXX/X...X/X...X/X...X/.XXXX",
    e: "/ /.XXX./X...X/XXXXX/X..../.XXX.", f: "..XX/.X../XXXX/.X../.X../.X../.X..", g: "/ /.XXXX/X...X/X...X/X...X/.XXXX/....X/.XXX.", h: "X..../X..../XXXX./X...X/X...X/X...X/X...X",
    i: "X/ /X/X/X/X/X", j: "..X/ /..X/..X/..X/..X/..X/X.X/.X.", k: "X.../X.../X..X/X.X./XX../X.X./X..X", l: "X./X./X./X./X./X./.X",
    m: "/ /XX.X./X.X.X/X.X.X/X.X.X/X.X.X", n: "/ /XXXX./X...X/X...X/X...X/X...X", o: "/ /.XXX./X...X/X...X/X...X/.XXX.", p: "/ /XXXX./X...X/X...X/X...X/XXXX./X..../X....",
    q: "/ /.XXXX/X...X/X...X/X...X/.XXXX/....X/....X", r: "/ /X.XX/XX../X.../X.../X...", s: "/ /.XXX/X.../.XX./...X/XXX.", t: ".X../.X../XXXX/.X../.X../.X../..XX",
    u: "/ /X...X/X...X/X...X/X...X/.XXXX", v: "/ /X...X/X...X/X...X/.X.X./..X..", w: "/ /X...X/X.X.X/X.X.X/X.X.X/.X.X.", x: "/ /X...X/.X.X./..X../.X.X./X...X",
    y: "/ /X...X/X...X/X...X/X...X/.XXXX/....X/.XXX.", z: "/ /XXXX/...X/.XX./X.../XXXX",
    0: ".XXX./X...X/X..XX/X.X.X/XX..X/X...X/.XXX.", 1: ".X./XX./.X./.X./.X./.X./XXX", 2: ".XXX./X...X/....X/..XX./.X.../X..../XXXXX", 3: "XXXX./....X/....X/.XXX./....X/....X/XXXX.",
    4: "...X./..XX./.X.X./X..X./XXXXX/...X./...X.", 5: "XXXXX/X..../XXXX./....X/....X/X...X/.XXX.", 6: ".XXX./X..../X..../XXXX./X...X/X...X/.XXX.", 7: "XXXXX/....X/...X./..X../..X../.X.../.X...",
    8: ".XXX./X...X/X...X/.XXX./X...X/X...X/.XXX.", 9: ".XXX./X...X/X...X/.XXXX/....X/....X/.XXX.",
    ".": "/ / / / / /X", ",": "/ / / / /.X/.X/X.", "!": "X/X/X/X/X/ /X", "?": ".XXX./X...X/....X/..XX./..X../ /..X..", "'": "X/X/ / / / / ", '"': "X.X/X.X/ / / / / ",
    "-": "/ / /XXX/ / / ", ":": "/ /X/ / /X/ ", ";": "/ /.X/ / /.X/X.", "(": ".X/X./X./X./X./X./.X", ")": "X./.X/.X/.X/.X/.X/X.", "%": "XX..X/XX..X/...X./..X../.X.../X..XX/X..XX",
    "/": "....X/....X/...X./..X../.X.../X..../X....", "&": ".XX../X..X./X.X../.X.../X.X.X/X..X./.XX.X", "$": "..X../.XXXX/X.X../.XXX./..X.X/XXXX./..X..", "+": "/ /..X../..X../XXXXX/..X../..X..",
    "*": "/X.X/.X./X.X/ / / ", "#": ".X.X./.X.X./XXXXX/.X.X./XXXXX/.X.X./.X.X.",
  };
  const glyph = {};
  for (const [k, v] of Object.entries(G)) { const rows = v.split("/"), w = Math.max(...rows.map((r) => r.trim().length)); glyph[k] = { w, rows }; }
  glyph[" "] = { w: 2, rows: [] };
  const plain = (s) => s.replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/[\u2013\u2014]/g, "-").replace(/\u2026/g, "...");
  const width = (s) => [...plain(s)].reduce((n, c) => n + (glyph[c] || glyph["?"]).w + 1, -1);
  // dot(x, y) is called for every filled pixel
  function text(s, x, y, dot) {
    for (const c of plain(s)) {
      const g = glyph[c] || glyph["?"];
      g.rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] === "X") dot(x + i, y + j); });
      x += g.w + 1;
    }
  }
  function wrap(s, max) {
    const lines = [""];
    for (const word of plain(s).split(" ")) { const next = lines.at(-1) ? lines.at(-1) + " " + word : word; if (width(next) <= max || !lines.at(-1)) lines[lines.length - 1] = next; else lines.push(word); }
    return lines;
  }
  root.PixelFont = { text, width, wrap, has: (c) => c in glyph, LINE: 11 };
})(typeof window === "undefined" ? globalThis : window);
