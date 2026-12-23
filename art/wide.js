// A drawing surface for any stretch of a place, not just the 320x180 scene. A backdrop drawn on one of these
// lines up with itself everywhere, so the parts past the edges of the scene never show a join.
(function (root) {
  const { W, H, Layer, hash } = root.Pixel;
  class Wide extends Layer {
    constructor(x0 = 0, y0 = 0, x1 = W, y1 = H) { super(); Object.assign(this, { x0, y0, x1, y1, w: x1 - x0 }); this.d = new Uint32Array(Math.max(0, this.w * (y1 - y0))); }
    at(x, y) { x += this.ox; y += this.oy; return x < this.x0 || y < this.y0 || x >= this.x1 || y >= this.y1 ? 0 : this.d[(y - this.y0) * this.w + x - this.x0]; }
    px(x, y, c, clip) {
      x += this.ox; y += this.oy; if (x < this.x0 || y < this.y0 || x >= this.x1 || y >= this.y1) return;
      const i = (y - this.y0) * this.w + x - this.x0; if (clip && (!this.d[i] || (Array.isArray(clip) && !clip.includes(this.d[i])))) return;
      this.d[i] = c;
    }
  }
  const outside = (x, y) => x < 0 || y < 0 || x >= W || y >= H;
  // Turns a backdrop into what the game asks for: everything past the edges of the scene
  const around = (scene) => (put, x0, y0, x1, y1) => { const L = new Wide(x0, y0, x1, y1); scene(L); for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) if (outside(x, y)) put(x, y, L.at(x, y)); };
  // Specks floating about. Each kind is [one per this many pixels, frames per step, colour, size, seed]. Negative steps rise.
  function specks(put, t, x0, y0, x1, y1, kinds, show = outside) {
    const w = x1 - x0, h = y1 - y0 + 8;
    for (const [per, every, c, size, seed] of kinds) for (let i = 0, n = Math.round((w * h) / per); i < n; i++) {
      const fall = Math.floor(t / Math.abs(every)) * Math.sign(every), y = y0 + ((((Math.floor(hash(seed + i * 3) * h) + fall) % h) + h) % h), x = x0 + ((Math.floor(hash(seed + i * 3 + 1) * w) + Math.round(Math.sin(t / 17 + i * 2) * 4) + w) % w);
      for (let j = 0; j < size; j++) for (let k = 0; k < size; k++) if (show(x + k, y + j)) put(x + k, y + j, c);
    }
  }
  Object.assign(root.Pixel, { Wide, around, specks });
})(typeof window === "undefined" ? globalThis : window);
