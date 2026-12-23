// The Dragon's eye: his portrait on the menu, and the first thing you see when his level starts.
(function (root) {
  const { Layer, rgb, hash } = root.Pixel, CX = 160, CY = 80;
  const P = Object.fromEntries(Object.entries({
    ink: "#0d0814", v0: "#1c0610", v1: "#3d0b18", v2: "#6b1420", v3: "#9c2226", v4: "#cc3d2c", t1: "#5a101c", t2: "#a83428", t3: "#f0784a", b1: "#17111c", b2: "#282130", b3: "#43394a", b4: "#8a7c86",
    e0: "#3a0f22", e1: "#7d2130", e2: "#c43d28", e3: "#ff6a2b", e4: "#ffa53a", e5: "#ffd76a", e6: "#fff3bf",
  }).map(([k, v]) => [k, rgb(v)]));
  const tilt = (x) => Math.round(x * 0.14);
  const top = (x, o) => tilt(x) - Math.round(Math.pow(1 - (x / 46) ** 2, 0.72) * 25 * o), low = (x, o) => tilt(x) + Math.round(Math.pow(1 - (x / 46) ** 2, 1.15) * 19 * o);

  // Scales overlap like roof tiles, so the lowest row goes down first
  const HIDE = (() => {
    const L = new Layer().clear(); L.rect(0, 0, 320, 180, P.ink);
    for (let r = 24; r >= -1; r--) for (let c = -1; c < 28; c++) {
      const x = c * 12 + (r & 1 ? 6 : 0), y = r * 8, d = Math.hypot((x - CX) / 1.45, y - CY - (x - CX) * 0.14) + hash(r * 31 + c) * 7;
      const [a, b, hi] = d < 33 ? [P.t1, P.v2, P.t3] : d < 45 ? [P.v3, P.v2, P.t2] : d < 60 ? [P.v2, P.v1, P.v4] : d < 80 ? [P.v1, P.v0, P.v3] : [P.v0, P.ink, P.v1];
      L.poly([[x - 7, y - 5], [x + 7, y - 5], [x + 7, y + 2], [x + 4, y + 6], [x, y + 9], [x - 4, y + 6], [x - 7, y + 2]], P.ink);
      L.poly([[x - 6, y - 5], [x + 6, y - 5], [x + 6, y + 1], [x + 3, y + 5], [x, y + 8], [x - 3, y + 5], [x - 6, y + 1]], a);
      L.poly([[x, y - 5], [x + 6, y - 5], [x + 6, y + 1], [x + 3, y + 5], [x, y + 8]], b, { dither: d < 60 ? 0 : 1 });
      L.line([[x - 6, y - 1], [x - 5, y + 2], [x - 3, y + 4]], hi); if (d < 60) L.px(x - 4, y - 1, hi);
    }
    // heavy brow: one ridge that grows out of one corner of the eye, follows the lid and closes on the other corner
    L.ox = CX; L.oy = CY; const at = (x) => Math.max(0, 1 - (x / 53) ** 2), over = (x) => top(Math.max(-46, Math.min(46, x)), 1) - 3, ridge = (x) => over(x) - Math.round(13 * at(x) ** 0.6);
    for (const c of [-38, -21, -3, 15, 31, 43]) { // horns, rooted in the ridge and leaning back along it
      const h = Math.round(15 * at(c) ** 0.7) + 3, w = 5 + Math.round(4 * at(c)), y = ridge(c), a = ridge(c - w), b = ridge(c + w);
      L.poly([[c - w - 1, a + 5], [c - w + 1, a - 1], [c + 5, y - h - 1], [c + w + 1, b], [c + w + 1, b + 6]], P.ink); L.poly([[c - w + 1, a + 5], [c - w + 3, a], [c + 5, y - h + 2], [c + w - 1, b + 1], [c + w - 1, b + 6]], P.b2);
      L.poly([[c + 5, y - h + 2], [c + w - 1, b + 1], [c + w - 1, b + 6], [c + 2, y + 5]], P.b1); L.line([[c - w + 3, a], [c + 4, y - h + 3]], P.b4); L.line([[c - w + 4, a + 1], [c + 4, y - h + 5]], P.b3);
    }
    for (let x = -53; x <= 53; x++) {
      const a = ridge(x), b = over(x) + 2, n = b - a; L.rect(x, a - 1, 1, n + 3, P.ink); if (Math.abs(x) > 51) continue;
      for (let y = a; y <= b; y++) { const k = (y - a) / Math.max(1, n); L.px(x, y, k < 0.16 ? (x < 8 ? P.b4 : P.b3) : k < 0.42 ? P.b3 : k < 0.76 ? P.b2 : P.b1); }
    }
    for (let x = -44; x < 50; x += 11) L.line([[x + 2, ridge(x + 2) + 2], [x, over(x) + 1]], P.ink); // folds in the skin
    L.ox = L.oy = 0;
    return L;
  })();

  function eye(L, open, look, slit) {
    L.ox = CX; L.oy = CY;
    for (let x = -54; x <= 54; x++) { const e = Math.max(-46, Math.min(46, x)), past = Math.abs(x) - 46, fat = past > 0 ? Math.max(1, 4 - (past >> 1)) : 4; L.rect(x, tilt(x) + top(e, open) - tilt(e) - fat + (past > 0 ? 1 : 0), 1, low(e, open) - top(e, open) + fat * 2 - (past > 0 ? 1 : 0), P.ink); }
    for (let x = -45; x <= 45; x++) {
      const a = top(x, open), b = low(x, open);
      for (let y = a; y <= b; y++) {
        const dx = x - look, dy = y - tilt(x) + 1, d = Math.hypot(dx, dy * 1.04), ray = hash(Math.round(Math.atan2(dy, dx) * 9) + 77) * 6, q = d + ray + ((x + y) & 1 ? 1.5 : 0);
        let c = d > 25 ? (q < 34 ? P.e1 : P.e0) : d > 23 ? P.ink : q < 10 ? P.e6 : q < 14 ? P.e5 : q < 18.5 ? P.e4 : q < 24 ? P.e3 : P.e2;
        const half = slit * Math.sqrt(Math.max(0, 1 - (dy / 23) ** 2)); if (Math.abs(dx) <= half) c = P.ink; else if (Math.abs(dx) <= half + 1 && Math.abs(dy) < 22) c = P.e2;
        if (y < a + 3 || (y < a + 6 && (x + y) & 1)) c = c === P.ink ? c : d > 25 ? P.e0 : P.e1; // shade under the lid
        L.px(x, y, c);
      }
      if (open > 0.4) { L.px(x, b + 1, x > -34 && x < 30 ? P.e3 : P.e1); if (x > -26 && x < 20) L.px(x, b + 4, P.t3); }
      L.px(x, a - 4, x < 10 ? P.t3 : P.t2);
    }
    if (open > 0.8) { L.rect(look - 12, -13, 5, 4, P.e6); L.rect(look - 13, -12, 1, 2, P.e6); L.rect(look + 9, 7, 2, 2, P.e5); }
    if (open < 0.2) L.line([[-44, tilt(-44) + 1], [0, 2], [44, tilt(44) + 1]], P.t2);
    L.ox = L.oy = 0;
  }
  const BLINK = [0.55, 0.05, 0.05, 0.55];
  function draw(out, mood, frame) {
    const f = frame % 96, b = f - 60, look = f >= 24 && f < 46 ? -7 : f >= 66 && f < 80 ? 6 : 0;
    out.clear(); out.over(HIDE); eye(out, b >= 0 && b < 4 ? BLINK[b] : 1, look, f >= 66 && f < 74 ? 6 : 4);
  }
  // His level opens on the eye alone, waking up in the dark. Then his pupil widens until you're looking through it at him.
  // t is frames since the level started. x0..y1 is what's on screen, measured from the scene's top left corner.
  const WAKE = [0, 0, 0, 0.05, 0.3, 0.6, 0.85, 1], WIDEN = 20, held = new Layer();
  function reveal(put, t, x0, y0, x1, y1) {
    const grow = t - WIDEN; if (grow > 11) return;
    const open = WAKE[t] ?? 1, wide = grow < 0 ? 0 : 5 * 1.7 ** grow, tall = grow < 0 ? 1 : 22 * 1.35 ** grow;
    held.clear(); held.over(HIDE); eye(held, open, 0, t < 14 ? 6 : 4);
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const dx = x - CX, dy = y - CY, gap = grow < 0 ? 2 : Math.hypot(dx / wide, dy / tall); if (gap < 1) continue;
      const far = Math.hypot(dx / 1.5, dy) + ((x + y) & 1 ? 9 : 0), dark = t < 3 || far > 82 || x < 0 || y < 0 || x >= 320 || y >= 180;
      put(x, y, gap < 1.12 ? P.e5 : dark ? P.ink : held.at(x, y));
    }
  }
  root.DragonEye = { draw, reveal, FPS: 12 };
})(typeof window === "undefined" ? globalThis : window);
