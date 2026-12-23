// Tiny pixel-drawing kit. No smoothing anywhere: every call sets whole pixels.
(function (root) {
  const W = 320, H = 180;
  const rgb = (hex) => {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  };

  class Layer {
    constructor() { this.d = new Uint32Array(W * H); this.ox = 0; this.oy = 0; }
    clear() { this.d.fill(0); this.ox = this.oy = 0; return this; }
    at(x, y) { x += this.ox; y += this.oy; return x < 0 || y < 0 || x >= W || y >= H ? 0 : this.d[y * W + x]; }
    // clip: only paint where the layer already has pixels
    px(x, y, c, clip) {
      const X = x + this.ox, Y = y + this.oy;
      if (X < 0 || Y < 0 || X >= W || Y >= H) return;
      const i = Y * W + X;
      if (clip && !this.d[i]) return;
      if (Array.isArray(clip) && !clip.includes(this.d[i])) return;
      this.d[i] = c;
    }
    rect(x, y, w, h, c, clip) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.px(x + i, y + j, c, clip); }
    // dither: 0 solid, 1 checker, 2 sparse. The pattern sticks to the drawing, so it never swims.
    poly(pts, c, { dither = 0, clip } = {}) {
      let lo = Infinity, hi = -Infinity;
      for (const p of pts) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
      for (let y = Math.floor(lo); y <= hi; y++) {
        const xs = [], yc = y + 0.5;
        for (let i = 0; i < pts.length; i++) {
          const [x0, y0] = pts[i], [x1, y1] = pts[(i + 1) % pts.length];
          if ((y0 <= yc) !== (y1 <= yc)) xs.push(x0 + ((yc - y0) * (x1 - x0)) / (y1 - y0));
        }
        xs.sort((a, b) => a - b);
        for (let k = 0; k + 1 < xs.length; k += 2)
          for (let x = Math.round(xs[k]); x < Math.round(xs[k + 1]); x++) {
            if (dither === 1 && (x + y) & 1) continue;
            if (dither === 2 && (y & 1 || (x + (y >> 1)) & 1)) continue;
            this.px(x, y, c, clip);
          }
      }
    }
    line(pts, c, clip) {
      for (let i = 0; i + 1 < pts.length; i++) {
        let [x, y] = pts[i]; const [x1, y1] = pts[i + 1];
        const dx = Math.abs(x1 - x), dy = -Math.abs(y1 - y), sx = x < x1 ? 1 : -1, sy = y < y1 ? 1 : -1;
        let e = dx + dy;
        for (;;) {
          this.px(x, y, c, clip);
          if (x === x1 && y === y1) break;
          const e2 = 2 * e;
          if (e2 >= dy) { e += dy; x += sx; }
          if (e2 <= dx) { e += dx; y += sy; }
        }
      }
    }
    // One character per pixel. "." is empty.
    stamp(x, y, rows, map, { flip = false, clip } = {}) {
      rows.forEach((r, j) => {
        for (let i = 0; i < r.length; i++) {
          const c = map[r[flip ? r.length - 1 - i : i]];
          if (c) this.px(x + i, y + j, c, clip);
        }
      });
    }
    // Light catching one side of the silhouette
    rim(side, y0, y1, c, inset = 1, thick = 1) {
      for (let y = y0; y <= y1; y++) {
        const from = side < 0 ? -this.ox : W - 1 - this.ox;
        for (let x = from; x + this.ox >= 0 && x + this.ox < W; x -= side)
          if (this.at(x, y)) { for (let t = 0; t < thick; t++) this.px(x - side * (inset + t), y, c, true); break; }
      }
    }
    outline(c) {
      const src = this.d.slice(), S = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? 0 : src[y * W + x]);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++)
        if (!src[y * W + x] && (S(x - 1, y) || S(x + 1, y) || S(x, y - 1) || S(x, y + 1))) this.d[y * W + x] = c;
    }
    over(src, dx = 0, dy = 0) {
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const sx = x - dx, sy = y - dy;
        if (sx < 0 || sy < 0 || sx >= W || sy >= H) continue;
        const c = src.d[sy * W + sx];
        if (c) this.d[y * W + x] = c;
      }
    }
    swap(from, to) { const d = this.d; for (let i = 0; i < d.length; i++) { const k = from.indexOf(d[i]); if (k >= 0) d[i] = to[k]; } }
  }

  // Repeatable "random", so rain loops perfectly and every render matches
  const hash = (n) => { let x = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b); x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); return ((x ^ (x >>> 16)) >>> 0) / 4294967296; };

  root.Pixel = { W, H, Layer, rgb, hash };
})(typeof window === "undefined" ? globalThis : window);
