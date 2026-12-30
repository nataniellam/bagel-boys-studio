// ---------- a poster that moves. The first frame is the poster exactly as it stands, and the last one leads back into it
const DRIFT = [0, .3, -.2, .4, -.3, .2, -.4], EASE = .35, LINGER = 2.4, LEAST = 3, moversOf = d => d.items.filter(i => i.type === 'boy' && !i.still);      // seconds to ease from idle into an action, how long smoke hangs, the shortest loop (Instagram takes nothing shorter)
const leadOf = act => hero.carries && isFree(act) ? moves.down.duration : 0;
function loopOf(d) { let most = LEAST; for (const i of moversOf(d)) { hero.dress(lookOf(i)); most = Math.max(most, C.LOOPS.includes(i.act) ? clips.get(i.act).dur : hero.span(i.act)); } return Math.ceil(most * FPS - 1e-6) / FPS; }      // everyone goes round in the time the longest action takes
function playPose(it, time, D, nth = 0) {      // pose the hero, already dressed, `time` into a loop of D seconds. Gives back the smoke in the air
  time = (time + DRIFT[nth % DRIFT.length] * (1 - Math.cos(time / D * 2 * Math.PI)) / 2 + D) % D;      // each boy drifts a little out of step and back, so two who do the same thing don't move as one
  const act = it.act, dur = clips.get(act).dur; if (C.LOOPS.includes(act)) { const rate = Math.max(1, Math.round(D / dur)) * dur / D, t = (time * rate + it.t) % dur; hero.pose(act, t); return [{id: act, t, since: -Infinity, until: Infinity}]; }      // a little faster or slower, so that it comes out even
  const span = hero.span(act), rest = D - span, idle = clips.get('idle').dur, u = (time + it.t + leadOf(act)) % D, out = [];
  if (u < span) { const x = u / EASE; if (rest > .02 && x < 1) hero.pose(act, u, {id: 'idle', t: (rest + u) % idle}, x * x * (3 - 2 * x)); else hero.pose(act, u); } else hero.pose('idle', (u - span) % idle);      // the action once, then he stands about until it starts again
  for (const T of [u, u + D]) { if (T - span < LINGER) out.push({id: act, t: T, since: 0, until: T > span ? span : Infinity}); const v = T - span; if (rest > .02 && v >= 0 && v - rest < LINGER) { const e = Math.min(v, rest), c = e % idle; out.push({id: 'idle', t: c + v - e, since: e >= idle ? -Infinity : 0, until: v > rest ? c : Infinity}); } } return out; }
let bareNow = false; function film(d, from, size, width) {      // {D, w, h, draw(x, time)}. What doesn't move is drawn once
  d = dup(d); d.items.forEach(i => reseat(i, from, size)); const w = width, h = Math.round(width * SIZES[size].h / W / 2) * 2, k = w / W, on = new Set(moversOf(d).map(i => i.k)), rows = []; for (const i of d.items) if (on.has(i.k)) rows.push({it: i, look: lookOf(i), nth: rows.filter(r => r.it).length}); else if (rows.at(-1)?.keys) rows.at(-1).keys.add(i.k); else rows.push({keys: new Set([i.k])});
  peek(d, size, size, () => { bareNow = true; try { for (const r of rows) if (r.keys) { objs.forEach((o, n) => { o.visible = r.keys.has(n); }); r.c = picture(w); } } finally { bareNow = false; objs.forEach(o => { o.visible = true; }); } }); const D = loopOf(d);
  return {D, w, h, draw(x, time) { const was = doc; doc = d; try {
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.fillStyle = d.paper; x.fillRect(0, 0, w, h); x.imageSmoothingQuality = 'high';
    for (const r of rows) { if (r.c) { x.drawImage(r.c, 0, 0); continue; } const i = r.it, px = Math.round(Math.min(1200, Math.max(150, i.s * k * 1.25))); hero.dress(r.look); const smoke = playPose(i, time, D, r.nth), p = inked(i, trace(i, px, r.look, smoke, true)), z = i.s * k / px; x.save(); x.translate(i.x * k, i.y * k); x.rotate(i.rot * Math.PI / 180); x.scale(z, z); x.drawImage(p.c, -p.ox, -p.oy); x.restore(); }
    if (d.grain) { x.save(); x.scale(k, k); x.fillStyle = x.createPattern(grainTile, 'repeat'); x.globalAlpha = d.grain * .42; x.fillRect(0, 0, W, h / k); x.restore(); } } finally { doc = was; } }}; }

// ---------- the preview: it plays on top of the poster
let show4 = null; const playing3 = () => !!show4;
function stopLoop() { if (!show4) return; cancelAnimationFrame(show4.raf); show4 = null; $('loop').hidden = true; markPlay(); }
function markPlay() { const any = !!doc && moversOf(doc).length > 0; $('play').textContent = show4 ? 'Stop' : 'Play'; $('play').disabled = !any; $('play').title = any ? '' : 'Add a Bagel Boy who moves first'; mark3($('play'), show4); }
function setLoop() {      // build it for what is on the screen now
  if (!moversOf(doc).length) { stopLoop(); return; } const v = cv.viewportTransform, c = $('loop'), z = Math.min(devicePixelRatio || 1, 1.5), f = film(doc, book.size, book.size, Math.min(W, Math.round(W * v[0] * z))); c.width = f.w; c.height = f.h; c.style.cssText = `left:${v[4]}px;top:${v[5]}px;width:${W * v[0]}px;height:${H * v[0]}px`; show4.f = f; show4.x = c.getContext('2d', {alpha: false}); }
function playLoop() { if (show4) { stopLoop(); return; } if (!moversOf(doc).length) return; objs.get(chosen)?.exitEditing?.(); choose(null); show4 = {}; setLoop(); const from = performance.now(), turn = now => { if (!show4) return; show4.f.draw(show4.x, Math.max(0, now - from) / 1000 % show4.f.D); $('loop').hidden = false; show4.raf = requestAnimationFrame(turn); }; show4.raf = requestAnimationFrame(turn); markPlay(); }

// ---------- saving it
async function videos(sizes, all, times, job, tell) {      // one MP4 for each slide and size. A slide where nobody moves becomes a picture, which a carousel can hold too
  const b = dup(book), list = all ? b.slides : [b.slides[cur]], out = [], jobs = sizes.flatMap(s => list.map((d, n) => ({s, d, n}))), total = jobs.reduce((t, j) => t + (moversOf(j.d).length ? Math.round(loopOf(j.d) * FPS) : 1), 0); let done = 0;
  for (const {s, d, n} of jobs) { const name = fileName(b, s, sizes, all ? n : cur); if (!moversOf(d).length) { const p = await blobOf(peek(d, b.size, s, () => picture(W)), 'png'); if (!p) throw new Error('no picture'); out.push({name: name + '.png', blob: p}); tell(++done, total); continue; }
    const f = film(d, b.size, s, W), N = Math.round(f.D * FPS), r = await encodeVideo({W: f.w, H: f.h, N, times, draw: (x, i) => f.draw(x, i / FPS), job, tell: i => tell(done + i, total)}); if (!r) return null; done += N; out.push({name: name + '.mp4', blob: r.blob}); } return out; }
