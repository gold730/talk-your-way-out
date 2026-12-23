// Saves frames as PNGs, using only Node.
// node tools/render-art.js out.png [scale] mood:frame [mood:frame ...] [--who Bouncer|Guard|Dragon|Cat|Grandma|Officer] [--crop x,y,w,h] [--cols n]
const zlib = require("zlib"), fs = require("fs"), path = require("path");
require(path.join(__dirname, "../art/pixel.js")); require(path.join(__dirname, "../art/bouncer.js")); require(path.join(__dirname, "../art/guard.js")); require(path.join(__dirname, "../art/dragon.js"));
for (const f of ["font", "wide", "cat", "grandma", "officer"]) require(path.join(__dirname, `../art/${f}.js`));
const { W, H, Layer } = globalThis.Pixel;

function png(w, h, rgba) {
  const chunk = (type, data) => {
    const body = Buffer.concat([Buffer.from(type), data]), out = Buffer.alloc(body.length + 8);
    out.writeUInt32BE(data.length, 0); body.copy(out, 4); out.writeUInt32BE(zlib.crc32(body), body.length + 4);
    return out;
  };
  const head = Buffer.alloc(13); head.writeUInt32BE(w, 0); head.writeUInt32BE(h, 4); head.set([8, 6, 0, 0, 0], 8);
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) rgba.copy(raw, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", head), chunk("IDAT", zlib.deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]);
}

const args = process.argv.slice(2), opt = (n, d) => { const i = args.indexOf(n); return i < 0 ? d : args.splice(i, 2)[1]; };
const [cx, cy, cw, ch] = opt("--crop", `0,0,${W},${H}`).split(",").map(Number), cols = +opt("--cols", 2), who = opt("--who", "Bouncer");
const file = args.shift(), scale = +args.shift(), shots = args.map((s) => s.split(":"));
const n = Math.min(cols, shots.length), rows = Math.ceil(shots.length / n), OW = n * cw * scale, OH = rows * ch * scale;
const out = Buffer.alloc(OW * OH * 4), layer = new Layer();
shots.forEach(([mood, f], i) => {
  globalThis[who].draw(layer, mood, +f);
  const src = Buffer.from(layer.d.buffer), X = (i % n) * cw * scale, Y = Math.floor(i / n) * ch * scale;
  for (let y = 0; y < ch * scale; y++) for (let x = 0; x < cw * scale; x++) {
    const s = ((cy + Math.floor(y / scale)) * W + cx + Math.floor(x / scale)) * 4;
    src.copy(out, ((Y + y) * OW + X + x) * 4, s, s + 4);
  }
});
fs.writeFileSync(file, png(OW, OH, out));
console.log(`${file} ${OW}x${OH}`);
