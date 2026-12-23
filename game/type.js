// Turns the hand-drawn pixel letters into a real font, so the typing box, its cursor and every
// button use the same letters as the speech box. One letter pixel is a 64-unit square, 16 to an em.
(function (root) {
  const F = root.PixelFont, U = 64, EM = 16 * U, UP = 9 * U, DOWN = -2 * U, BASE = 7;
  const u8 = (n) => [n & 255], u16 = (n) => [(n >> 8) & 255, n & 255], u32 = (n) => [...u16(n >>> 16), ...u16(n & 65535)];
  const all = (list, f) => list.flatMap(f);

  // Each run of filled pixels becomes one rectangle
  function shape(ch) {
    const on = new Set(); F.text(ch, 0, 0, (x, y) => on.add(x + "," + y));
    const boxes = [];
    for (let y = 0; y < 11; y++) for (let x = 0; x < 9; x++) if (on.has(x + "," + y)) { const x0 = x; while (on.has(x + "," + y)) x++; boxes.push([x0 * U, (BASE - y - 1) * U, x * U, (BASE - y) * U]); }
    if (!boxes.length) return { data: [], points: 0, runs: 0, left: 0 };
    const pts = all(boxes, ([a, b, c, d]) => [[a, b], [a, d], [c, d], [c, b]]), xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    const steps = (v) => all(v, (n, i) => u16(n - (i ? v[i - 1] : 0)));
    const data = [...u16(boxes.length), ...u16(Math.min(...xs)), ...u16(Math.min(...ys)), ...u16(Math.max(...xs)), ...u16(Math.max(...ys)),
      ...all(boxes, (_, i) => u16(i * 4 + 3)), ...u16(0), ...pts.map(() => 1), ...steps(xs), ...steps(ys)];
    while (data.length & 3) data.push(0);
    return { data, points: pts.length, runs: boxes.length, left: Math.min(...xs) };
  }

  function build() {
    const same = { "\u2018": "'", "\u2019": "'", "\u201c": '"', "\u201d": '"', "\u2013": "-", "\u2014": "-" };
    const chars = [...Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).filter(F.has), ...Object.keys(same)].sort();
    const glyphs = ["?", ...chars.map((c) => same[c] || c)].map((c) => ({ ...shape(c), wide: (F.width(c) + 1) * U })), n = glyphs.length;
    const codes = [...chars.map((c, i) => [c.charCodeAt(0), i + 1]), [0xffff, 0]], seg = codes.length, pow = 2 ** Math.floor(Math.log2(seg));
    const map = [...u16(4), ...u16(16 + seg * 8), ...u16(0), ...u16(seg * 2), ...u16(pow * 2), ...u16(Math.log2(pow)), ...u16((seg - pow) * 2),
      ...all(codes, ([c]) => u16(c)), ...u16(0), ...all(codes, ([c]) => u16(c)), ...all(codes, ([c, g]) => u16(c === 0xffff ? 1 : g - c)), ...codes.flatMap(() => u16(0))];
    let at = 0; const where = [0, ...glyphs.map((g) => (at += g.data.length))], widest = Math.max(...glyphs.map((g) => g.wide));
    const words = [[1, "Talk Pixel"], [2, "Regular"], [3, "Talk Pixel 1"], [4, "Talk Pixel"], [6, "TalkPixel"]]; let off = 0;
    const T = {
      "OS/2": [...u16(4), ...u16(6 * U), ...u16(400), ...u16(5), ...u16(0), ...all(Array(10).fill(U), u16), ...u16(0), ...Array(10).fill(0), ...Array(16).fill(0), 32, 32, 32, 32, ...u16(64), ...u16(32), ...u16(0xfffe),
        ...u16(UP), ...u16(DOWN), ...u16(0), ...u16(UP), ...u16(-DOWN), ...u32(1), ...u32(0), ...u16(5 * U), ...u16(7 * U), ...u16(0), ...u16(32), ...u16(1)],
      cmap: [...u16(0), ...u16(1), ...u16(3), ...u16(1), ...u32(12), ...map],
      glyf: all(glyphs, (g) => g.data),
      head: [...u32(0x10000), ...u32(0x10000), ...u32(0), ...u32(0x5f0f3cf5), ...u16(3), ...u16(EM), ...Array(16).fill(0), ...u16(0), ...u16(DOWN), ...u16(widest), ...u16(UP), ...u16(0), ...u16(8), ...u16(2), ...u16(1), ...u16(0)],
      hhea: [...u32(0x10000), ...u16(UP), ...u16(DOWN), ...u16(0), ...u16(widest), ...u16(0), ...u16(0), ...u16(widest), ...u16(1), ...Array(12).fill(0), ...u16(0), ...u16(n)],
      hmtx: all(glyphs, (g) => [...u16(g.wide), ...u16(g.left)]),
      loca: all(where, u32),
      maxp: [...u32(0x10000), ...u16(n), ...u16(Math.max(...glyphs.map((g) => g.points))), ...u16(Math.max(...glyphs.map((g) => g.runs))), ...u16(0), ...u16(0), ...u16(2), ...Array(16).fill(0)],
      name: [...u16(0), ...u16(words.length), ...u16(6 + words.length * 12), ...all(words, ([id, s]) => { const r = [3, 1, 0x409, id, s.length * 2, off].flatMap(u16); off += s.length * 2; return r; }), ...all(words, ([, s]) => all([...s], (c) => u16(c.charCodeAt(0))))],
      post: [...u32(0x30000), ...Array(28).fill(0)],
    };
    const names = Object.keys(T), sum = (b) => { let s = 0; for (let i = 0; i < b.length; i += 4) s = (s + (((b[i] << 24) | ((b[i + 1] || 0) << 16) | ((b[i + 2] || 0) << 8) | (b[i + 3] || 0)) >>> 0)) >>> 0; return s; };
    let pos = 12 + names.length * 16; const index = [], bodies = [];
    for (const k of names) { const b = T[k]; index.push(...[...k].flatMap((c) => u8(c.charCodeAt(0))), ...u32(sum(b)), ...u32(pos), ...u32(b.length)); const pad = [...b]; while (pad.length & 3) pad.push(0); bodies.push(...pad); pos += pad.length; }
    return new Uint8Array([...u32(0x10000), ...u16(names.length), ...u16(128), ...u16(3), ...u16(names.length * 16 - 128), ...index, ...bodies]);
  }
  root.PixelType = { build };
  if (root.document && root.FontFace) { const face = new root.FontFace("Talk Pixel", build().buffer); root.document.fonts.add(face); face.load().catch(() => {}); } // falls back to a plain typewriter font
})(typeof window === "undefined" ? globalThis : window);
