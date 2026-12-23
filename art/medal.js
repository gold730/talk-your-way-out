// A small medal on a ribbon, in gold, silver or bronze.
(function (root) {
  const ROWS = [
    "KKKKK...KKKKK", "KpPPK...KPPqK", "KpPPPK.KPPPqK", ".KpPPKKKPPqK.", "..KpPPKPPqK..", "...KKKKKKK...", "..KKLLLLLKK..", ".KLLGGGGGDDK.", ".KLGGWGGGGDK.",
    "KLGGWWGGGGGDK", "KLGWWWWWWWGDK", "KLGGWWWWWGGDK", "KLGGGWWWGGGDK", "KLGGWWWWWGGDK", ".KLGWGGGWGDK.", ".KDDGGGGGDDK.", "..KKDDDDDKK..", "....KKKKK....",
  ];
  const METAL = { gold: ["#ffe9a8", "#e8a33d", "#8a4a2f", "#fff6dc"], silver: ["#eef3fb", "#a3abc8", "#565b80", "#ffffff"], bronze: ["#f0b48a", "#b9683f", "#6a3226", "#ffdcc0"] };
  function draw(canvas, kind) {
    const c = canvas.getContext("2d"), [L, G, D, W] = METAL[kind], ink = { K: "#120c1c", p: "#ff9ac6", P: "#d9337f", q: "#7a1c55", L, G, D, W };
    canvas.width = 13; canvas.height = ROWS.length;
    ROWS.forEach((r, y) => [...r].forEach((k, x) => { if (ink[k]) { c.fillStyle = ink[k]; c.fillRect(x, y, 1, 1); } }));
  }
  root.Medal = { draw };
})(window);
