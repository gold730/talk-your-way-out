// Paper confetti for a win. It falls once, and settles on any ground below the scene.
(function (root) {
  const { H, rgb, hash } = root.Pixel;
  const COLOURS = [["#ffe891", "#e8a33d"], ["#ff9ac6", "#ff3d94"], ["#b5f6f4", "#35d3e6"], ["#fff6e4", "#f4b566"]].map((p) => p.map(rgb));
  // t is frames since the win. x0..y1 is what's on screen, measured from the scene's top left corner.
  function paint(put, t, x0, y0, x1, y1, calm) {
    const w = x1 - x0, h = y1 - y0, ground = y1 - H, n = Math.min(900, Math.round((w * h) / 150));
    for (let i = 0; i < n; i++) {
      const a = hash(i * 5 + 11), b = hash(i * 5 + 12), c = hash(i * 5 + 13), two = COLOURS[i % COLOURS.length];
      const rest = ground > 12 ? H + 3 + Math.floor(Math.sqrt(c) * (ground - 6)) : y1 + 9, x = x0 + Math.floor(a * w);
      const y = calm ? rest : y0 - 4 - Math.floor(b * h * 1.1) + Math.floor(t * (4 + c * 3)), down = y >= rest;
      if (!down && y < y0 - 3) continue;
      const X = down || calm ? x : x + Math.round(Math.sin(t / 4 + i) * 3), Y = Math.min(y, rest), turn = down ? 0 : (t + i) & 3;
      const [pw, ph] = [[3, 2], [2, 2], [3, 1], [1, 3]][turn];
      for (let k = 0; k < ph; k++) for (let j = 0; j < pw; j++) put(X + j, Y + k, two[k || turn === 2 ? 1 : 0]);
    }
  }
  root.Confetti = { paint };
})(typeof window === "undefined" ? globalThis : window);
