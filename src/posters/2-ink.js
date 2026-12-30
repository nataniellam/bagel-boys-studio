// ---------- one ink: a drawn boy, or words, turned into a rough print. All sizes are in poster pixels unless they say otherwise
const contrast = (a, b) => { const l = h => { const c = new THREE.Color(h); return .2126 * c.r + .7152 * c.g + .0722 * c.b; }, [x, y] = [l(a), l(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
const GRID = 128, lattice = [7, 19, 41].map(k => Float32Array.from({length: GRID * GRID}, (_, i) => { const x = Math.sin((i + 1) * 12.9898 + k * 78.233) * 43758.5453; return (x - Math.floor(x)) * 2 - 1; }));
function wobble(n, x, y) {      // smooth noise, -1 to 1. The same spot always gives the same value, so an edge never shimmers and an export matches the screen
  const xi = Math.floor(x), yi = Math.floor(y); let fx = x - xi, fy = y - yi; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy); const g = lattice[n], a = xi & 127, b = xi + 1 & 127, c = (yi & 127) * GRID, d = (yi + 1 & 127) * GRID;
  return (g[c + a] * (1 - fx) + g[c + b] * fx) * (1 - fy) + (g[d + a] * (1 - fx) + g[d + b] * fx) * fy;
}
function shake(q, w, h, amp, cell, px, ox = 0, oy = 0) {      // move every point of a mask a little. amp and cell in poster pixels, px = mask pixels in one of them
  if (amp <= 0) return q; const r = new Float32Array(w * h), k = 1 / (cell * px), m = amp * px;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const nx = (x - ox) * k, ny = (y - oy) * k, u = x + m * (wobble(0, nx, ny) + .5 * wobble(2, nx * 2.3, ny * 2.3)), v = y + m * (wobble(1, nx, ny) + .5 * wobble(2, ny * 2.3 + 50, nx * 2.3)), a = Math.floor(u), b = Math.floor(v); if (a < 0 || b < 0 || a >= w - 1 || b >= h - 1) continue;
    const fu = u - a, fv = v - b, i = b * w + a; r[y * w + x] = (q[i] * (1 - fu) + q[i + 1] * fu) * (1 - fv) + (q[i + w] * (1 - fu) + q[i + w + 1] * fu) * fv;
  }
  return r;
}
function soften(q, w, h, s) {      // a small blur, so that the cut after it rounds corners the way ink does
  const n = Math.max(1, Math.ceil(s * 2.5)), g = Array.from({length: n * 2 + 1}, (_, i) => Math.exp(-((i - n) ** 2) / (2 * s * s))), sum = g.reduce((a, b) => a + b); let a = q;
  for (const step of [1, w]) { const r = new Float32Array(w * h); for (let y = step === 1 ? 0 : n; y < (step === 1 ? h : h - n); y++) for (let x = step === 1 ? n : 0; x < (step === 1 ? w - n : w); x++) { let v = 0; const i = y * w + x; for (let j = -n; j <= n; j++) v += a[i + j * step] * g[j + n]; r[i] = v / sum; } a = r; }
  return a;
}
const sheet = (w, h, opt) => { const c = el('canvas', {width: w, height: h}); return [c, c.getContext('2d', opt)]; };
function stamp(q, w, h, at, colour) {      // a mask as a flat colour. `at` = where the cut is made
  const [c, x] = sheet(w, h), d = x.createImageData(w, h), n = parseInt(colour.slice(1), 16), r = n >> 16, g = n >> 8 & 255, b = n & 255; for (let i = 0, j = 0; i < q.length; i++, j += 4) { const v = (q[i] - at) * 5 + .5; if (v <= 0) continue; d.data[j] = r; d.data[j + 1] = g; d.data[j + 2] = b; d.data[j + 3] = v >= 1 ? 255 : v * 255; } x.putImageData(d, 0, 0); return c;
}
function grown(c, by, colour) {      // the same shape with a border of `by` pixels, in one colour
  const [r, x] = sheet(c.width, c.height); for (const k of [1, .5]) for (let i = 0; i < 28; i++) x.drawImage(c, Math.cos(i / 28 * 6.2832) * by * k, Math.sin(i / 28 * 6.2832) * by * k); x.drawImage(c, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = colour; x.fillRect(0, 0, r.width, r.height); return r;
}

// ---------- a boy for a poster: dressed, posed, turned and cut out. Drawn only as large as he is needed
const VIEW = {w: 3.6, h: 2.7, mid: new THREE.Vector3(0, .98, 0)}, EDGE = .034, LOOKING = .1, lens3 = new THREE.PerspectiveCamera(FOV, 1, .1, 80);      // metres the camera sees, the width of the cut-out edge, the scale of the first quick look for where he is
const MOMENT = {idle: 0, idle_look: 1, walk: .25, smoke: 1.67, talk: .6, wave: .9, point: 1.5, thumbs_up: 1.1, shrug: 1.1, surprised: .5, impatient: .4, celebrate: .7};      // the best moment of each action, in seconds
const lookOf = it => { const l = clean({...it.look}); l.set.skin = BOYS[it.who].id; if (!it.cig) l.set.cigarette = null; else l.set.cigarette ??= 'one'; return l; };
const edgeOf = it => it.edge ?? (it.style === 'ink' && contrast(doc.paper, CREAM) > 3);      // a one-ink boy on a dark colour gets a cream edge unless told otherwise
const inkOf = it => { const p = edgeOf(it) ? CREAM : doc.paper; return contrast(it.color, p) >= 2 ? it.color : [BLUE, RED, BLACK, CREAM].find(c => c !== doc.paper && contrast(c, p) >= 3) || BLACK; };      // never ink that can't be seen
const kept = new Map(), tint = (c, colour) => { const [r, x] = sheet(c.width, c.height); x.drawImage(c, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = colour; x.fillRect(0, 0, r.width, r.height); return r; };
function outline(it, quick) {      // the slow part, kept so that a new colour or a drag never repeats it
  const px = Math.round((quick ? .55 : 1) * Math.min(1200, Math.max(620, it.s * 1.5)) / 20) * 20, ink = it.style === 'ink', edge = edgeOf(it), key = JSON.stringify([it.who, it.look.set, it.look.paint, it.act, it.t, it.turn, it.cig, it.style, px, edge, ink && [it.shade, doc.rough, Math.round(it.s)]]);
  if (kept.has(key)) { const r = kept.get(key); kept.delete(key); kept.set(key, r); return r; }
  const l = lookOf(it); hero.dress(l); const t = it.t + (hero.carries && isFree(it.act) ? moves.down.duration : 0); hero.pose(it.act, t); const r = trace(it, px, l, [{id: it.act, t, since: -Infinity, until: Infinity}]);
  kept.set(key, r); if (kept.size > 30) kept.delete(kept.keys().next().value); return r;
}
function trace(it, px, l, smoke, moving) {      // draw the hero as he stands now, px pixels to a metre. moving: the rough edge stays put on the paper, or it would swim from frame to frame
  const ink = it.style === 'ink', edge = edgeOf(it); frame(lens3, VIEW.w / VIEW.h, VIEW.mid, VIEW.h, it.turn, VIEW.w); lens3.updateMatrixWorld(true); puff.draw(smoke, l.set.cigarette, lens3);
  const shot = (k, x, y, w, h) => { const [c, g] = sheet(w, h, {willReadFrequently: true}); lens3.setViewOffset(Math.round(VIEW.w * k), Math.round(VIEW.h * k), x, y, w, h); paint(hero.scene, lens3, g, 0, 0, w, h); lens3.clearViewOffset(); return [c, g]; };
  const k = px * LOOKING, sw = Math.round(VIEW.w * k), sh = Math.round(VIEW.h * k), a = shot(k, 0, 0, sw, sh)[1].getImageData(0, 0, sw, sh).data; let x0 = sw, y0 = sh, x1 = 0, y1 = 0;
  for (let y = 0; y < sh; y++) for (let x = 0; x < sw; x++) if (a[(y * sw + x) * 4 + 3] > 8) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const pad = 2 + Math.ceil(EDGE * k + .012 * k), up = px / k, X = Math.round((x0 - pad) * up), Y = Math.round((y0 - pad) * up), w = Math.round((x1 - x0 + 1 + pad * 2) * up), h = Math.round((y1 - y0 + 1 + pad * 2) * up), [c, g] = shot(px, X, Y, w, h), foot = new THREE.Vector3().project(lens3), one = px / it.s;
  const r = {c, px, ox: (foot.x + 1) / 2 * VIEW.w * px - X, oy: (1 - foot.y) / 2 * VIEW.h * px - Y}; if (ink) {
    const d = g.getImageData(0, 0, w, h).data, line = new Float32Array(w * h), whole = new Float32Array(w * h); for (let i = 0, j = 0; i < line.length; i++, j += 4) { const al = d[j + 3] / 255; if (!al) continue; whole[i] = al; line[i] = Math.min(1, Math.max(0, (it.shade - (d[j] * .299 + d[j + 1] * .587 + d[j + 2] * .114)) / 14 + .5)) * al; }
    const amp = doc.rough * 1.8, s = Math.max(.6, .0024 * px), press = (q, at) => stamp(soften(shake(q, w, h, amp, 5, one, ...(moving ? [r.ox, r.oy] : [])), w, h, s), w, h, at, BLACK); r.body = press(whole, .5); r.line = press(line, .42); r.c = null;
  }
  if (edge) r.ring = grown(r.body || c, EDGE * px, CREAM); return r;
}
function portrait(it, quick) {      // {c, px, ox, oy}: his picture, its pixels per metre, and where the ground between his feet is in it
  return inked(it, outline(it, quick)); }
function inked(it, o) {      // put the colours on
  if (o.c && !o.ring) return o; const b = o.c || o.body, [c, x] = sheet(b.width, b.height); if (o.ring) x.drawImage(o.ring, 0, 0); if (o.c) x.drawImage(o.c, 0, 0); else { x.drawImage(tint(o.body, o.ring ? CREAM : doc.paper), 0, 0); x.drawImage(tint(o.line, inkOf(it)), 0, 0); } return {...o, c};
}

const grainTile = (() => {      // paper grain: fine dark specks, one tile that repeats without a seam
  const n = 512, [c, x] = sheet(n, n), d = x.createImageData(n, n), a = Float32Array.from({length: n * n}, (_, i) => rnd(i * 1.37 + 5)); for (let y = 0; y < n; y++) for (let q = 0; q < n; q++) { const at = (u, v) => a[(v + n) % n * n + (u + n) % n], v = at(q, y) * .72 + (at(q - 1, y) + at(q + 1, y) + at(q, y - 1) + at(q, y + 1)) * .07; d.data[(y * n + q) * 4 + 3] = Math.max(0, v - .4) * 260; } x.putImageData(d, 0, 0); return c;
})();

