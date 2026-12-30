// ---------- the poster: one plain object that can be saved, undone and drawn. Everything on it is listed from back to front
import * as fabric from 'https://cdn.jsdelivr.net/npm/fabric@7.4.0/dist/index.min.mjs';
const RED = '#a02c25', BLUE = '#034f78', YELLOW = '#fbb902', CREAM = '#f7efdc', BLACK = '#14110f', WHITE = '#ffffff', INKS = {Red: RED, Blue: BLUE, Yellow: YELLOW, Cream: CREAM, Black: BLACK, White: WHITE};
let H = 1350; const W = 1080, MARGIN = 54, FONTS = [{id: 'anton', name: 'Anton', family: 'Anton', weight: 400}, {id: 'courier', name: 'Courier Prime', family: 'Courier Prime', weight: 400}, {id: 'courier-bold', name: 'Courier Prime Bold', family: 'Courier Prime', weight: 700}];
const words = o => ({type: 'text', font: 'anton', size: 120, w: W - MARGIN * 2, x: W / 2, y: 100, rot: 0, align: 'center', track: 0, lead: .94, caps: true, ...o}), boy = o => ({type: 'boy', who: 0, look: null, act: 'idle', t: 0, turn: 0, cig: true, style: 'ink', shade: 52, x: W / 2, y: 1150, s: 380, rot: 0, ...o}), mark = o => ({type: 'mark', w: 380, x: W / 2, y: 1290, rot: 0, ...o});
const pic = o => ({type: 'pic', pid: 'dish', w: 500, x: W / 2, y: H / 2, rot: 0, ...o}), look3 = n => C.LOOKS.find(l => l.name === n);
const at2 = (square, story) => ({at: {square, story}});      // where a template's pieces go in the other sizes
const TEMPLATES = [{id: 'notice', name: 'Notice', make: () => ({paper: YELLOW, ink: BLUE, rough: .5, grain: .5, items: [
  words({text: 'Good things\ntake time.', size: 206, y: 50, w: 1000, ...at2({x: 540, w: 1000, size: 176, y: 30}, {y: 262})}), words({text: 'So does this queue.', font: 'courier', size: 50, y: 556, w: 700, rot: -4, caps: false, ...at2({size: 42, y: 452}, {size: 54, y: 800})}),
  boy({who: 0, act: 'thumbs_up', t: 1.1, x: 272, y: 1162, s: 332, ...at2({x: 300, y: 962, s: 262}, {x: 280, y: 1440, s: 350})}), boy({who: 1, act: 'shrug', t: 1.1, x: 808, y: 1150, s: 292, ...at2({x: 760, y: 955, s: 232}, {x: 808, y: 1430, s: 300})}), mark(at2({w: 340, y: 1028}, {y: 1530}))]})},
  {id: 'repeat', name: 'Repeat', make: () => ({paper: CREAM, ink: BLUE, rough: .5, grain: .5, items: [words({text: 'Bagel\nBagel\nBagel\nBagel', size: 298, y: 20, w: 1040, x: 556, track: 115, lead: .88, ...at2({size: 240, y: 12, x: 553}, {size: 326, y: 222, w: 1070, x: 558})}), boy({who: 1, act: 'smoke', t: 1.4, turn: 25, style: 'full', x: 540, y: 1122, s: 575, ...at2({x: 540, y: 938, s: 465}, {x: 540, y: 1480, s: 680})}), mark({color: RED, ...at2({w: 340, y: 1026}, {y: 1546})})]})},
  {id: 'lineup', name: 'Line-up', make: () => ({paper: CREAM, ink: RED, rough: .5, grain: .5, items: [...[[0, 'Bagel Boy', 'thumbs_up', 1.1, 0, 195], [1, 'Patchwork', 'wave', 1, 0, 190], [0, 'Skater', 'idle', 1, 0, 200], [1, 'Bagel Boy 2', 'smoke', 1.4, 25, 212], [0, 'Baker', 'wave', 1, 0, 190], [1, 'Skater', 'idle', 1, 0, 200], [0, 'Bagel Boy', 'smoke', 1.4, -25, 212], [1, 'Baker', 'thumbs_up', 1.1, 0, 200], [0, 'Bagel Boy', 'point', 1.5, 0, 168], [1, 'Goat', 'celebrate', 1.1, 0, 200], [1, 'Bagel Boy 2', 'walk', .3, 55, 205], [1, 'Bagel Boy 2', 'shrug', 1.1, 0, 146]]
    .map(([who, look, act, t, turn, s], i) => { const blue = (i + Math.floor(i / 4)) % 2, n = Math.floor(i / 2), row = Math.floor(n / 3) * 2 + (n % 3 > 1) * 1, col = n % 3 > 1 ? 1 : n % 3 * 2, [c, r] = blue ? [[1, 0], [0, 1], [2, 1], [1, 2], [0, 3], [2, 3]][n] : [col, row]; return boy({who, look: look3(look), act, t, turn, s, x: 153 + i % 4 * 258, y: 384 + Math.floor(i / 4) * 360, color: blue ? BLUE : RED, ...at2({x: 153 + i % 4 * 258, y: 280 + Math.floor(i / 4) * 286, s: s * .78}, {x: 190 + c * 350, y: 742 + r * 296, s: s * .9})}); }), words({text: 'Same two idiots', size: 150, y: 1158, w: 1060, ...at2({x: 540, size: 150, y: 904, w: 1060}, {y: 262})})]})},
  {id: 'statement', name: 'Statement', make: () => ({paper: RED, ink: CREAM, rough: .5, grain: .5, items: [words({text: 'We don’t have\na philosophy.', size: 76, y: 56, lead: 1, ...at2({size: 60, y: 34}, {size: 84, y: 256})}), words({text: 'We have\nan oven.', size: 260, y: 250, lead: .915, ...at2({w: 972, size: 214, y: 186}, {size: 272, y: 478})}), boy({who: 1, look: look3('Baker'), act: 'thumbs_up', t: 1.1, x: 526, y: 1608, s: 515, color: BLUE, ...at2({x: 528, y: 1258, s: 430}, {x: 516, y: 2060, s: 690})})]})},
  {id: 'newbagel', name: 'New bagel', make: () => ({dish: 'all-my-exes', paper: CREAM, ink: RED, rough: .5, grain: .5, items: [words({role: 'name', text: 'All my\nexes', size: 316, y: 66, w: 920, x: 524, align: 'left', lead: .933, ...at2({x: 524, w: 920, size: 262, y: 14}, {y: 246})}), words({role: 'where', text: 'Only at Novena', font: 'courier-bold', size: 38, y: 448, w: 400, x: 816, align: 'right', caps: false, ...at2({x: 816, w: 400, size: 36, y: 336}, {size: 42, y: 624})}), words({role: 'price', text: '$18', font: 'courier', size: 38, y: 498, w: 400, x: 816, align: 'right', caps: false, ...at2({x: 816, w: 400, size: 36, y: 384}, {size: 42, y: 680})}),
    boy({who: 0, act: 'point', t: 1.5, x: 236, y: 1300, s: 372, color: BLUE, ...at2({x: 246, y: 1040, s: 296}, {x: 252, y: 1530, s: 410})}), pic({role: 'photo', x: 806, y: 990, w: 510, ...at2({x: 776, y: 782, w: 480}, {x: 800, y: 1190, w: 530})}), mark({w: 340, x: 846, y: 1284, color: BLUE, ...at2({w: 300, x: 866, y: 1028}, {y: 1546})})]})}];
const PAIRS = [[YELLOW, BLUE, 'Blue on yellow'], [CREAM, BLUE, 'Blue on cream'], [CREAM, RED, 'Red on cream'], [BLUE, YELLOW, 'Yellow on blue'], [BLUE, CREAM, 'Cream on blue'], [RED, CREAM, 'Cream on red']];
let book = null, cur = 0;      // the whole poster: {size, slides}. doc is the slide on the screen
let doc = null, cv = null, chosen = null, guides = [], cut = false, safeOn = true, nextKey = 1; const objs = new Map(), past3 = []; let at = -1;
const pics = new Map(), lostPic = () => { const [c, x] = sheet(400, 300); x.fillStyle = '#c9d1ca'; x.fillRect(0, 0, 400, 300); x.fillStyle = BLACK; x.font = '500 26px Chillax, sans-serif'; x.textAlign = 'center'; x.fillText('Picture missing', 200, 158); return c; };      // the pictures themselves are kept apart, an item only names one
const itemOf = k => doc.items.find(i => i.k === k), fontOf = i => FONTS.find(f => f.id === i.font) || FONTS[0], caps = (i, s) => i.caps ? s.toLocaleUpperCase() : s;
function tidy(d) {      // fill in what an item leaves out, and give everything a key
  if (d.slides) { d.slides.forEach(tidy); return {size: 'post', slides: d.slides}; }
  d.items.forEach(i => { i.k = nextKey++; i.color ??= d.ink; if (i.type === 'boy') { const l = i.look || C.LOOKS.find(l => l.name === BOYS[i.who].name) || C.LOOKS[0]; i.look = {name: l.name, set: {...l.set}, paint: {...l.paint}}; } if (i.at && !i.at.post) for (const s of ['square', 'story']) if (i.at[s]) { const auto = moved(placeOf(i), s); i.at[s] = {...auto, ...i.at[s]}; if (close(i.at[s], auto)) delete i.at[s]; } }); return d; }

class Words extends fabric.Textbox {      // words with a rough, inked edge. Only the drawing is roughened, so they can still be typed into
  static type = 'Words';
  drawObject(ctx, clip, o) {
    super.drawObject(ctx, clip, o); if (ctx !== this._cacheContext || !doc?.rough || !this.text.trim()) return; const {width: w, height: h} = ctx.canvas, z = o.zoomX, d = ctx.getImageData(0, 0, w, h).data, q = new Float32Array(w * h); for (let i = 0; i < q.length; i++) q[i] = d[i * 4 + 3] / 255;
    const amp = Math.min(doc.rough * 3.4, this.fontSize * .012), c = stamp(soften(shake(q, w, h, amp, Math.min(6, this.fontSize * .1), z, o.cacheTranslationX, o.cacheTranslationY), w, h, Math.max(.45, .5 * z)), w, h, .5, this.fill);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, w, h); ctx.drawImage(c, 0, 0); ctx.restore();
  }
}
const markImg = new Image(), tinted = new Map(); const markIn = c => { if (!tinted.has(c)) { const [r, x] = sheet(markImg.naturalWidth, markImg.naturalHeight); x.drawImage(markImg, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = c; x.fillRect(0, 0, r.width, r.height); tinted.set(c, r); } return tinted.get(c); };
const turned = (x, y, deg) => { const a = deg * Math.PI / 180; return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]; };
function show(i, quick) {      // make what is on the canvas match the item
  let o = objs.get(i.k); if (!o) {
    o = i.type === 'text' ? new Words('', {originX: 'center', originY: 'top', splitByGrapheme: false}) : new fabric.FabricImage(sheet(1, 1)[0], {originX: 'center', originY: 'center', objectCaching: false});
    o.k = i.k; o.set({borderColor: '#2f6bff', cornerColor: '#fff', cornerStrokeColor: '#2f6bff', cornerSize: 13, touchCornerSize: 30, transparentCorners: false, borderScaleFactor: 2, padding: i.type === 'text' ? 0 : 2, lockScalingFlip: true, editingBorderColor: '#2f6bff', cursorColor: '#2f6bff', selectionColor: 'rgb(47 107 255/.3)'}); { const side = i.type === 'text' || i.type === 'shape', up = i.type === 'shape'; o.setControlsVisibility({mt: up, mb: up, ml: side, mr: side}); }; objs.set(i.k, o); cv.add(o);
  }
  if (i.type === 'text') { const f = fontOf(i), s = caps(i, i.text); o.set({fontFamily: f.family, fontWeight: f.weight, fontSize: i.size, width: i.w, textAlign: i.align, charSpacing: i.track, lineHeight: i.lead, fill: i.color, left: i.x, top: i.y, angle: i.rot, scaleX: 1, scaleY: 1}); if (o.text !== s) { o.set('text', s); if (o.isEditing && o.hiddenTextarea) o.hiddenTextarea.value = s; } o.initDimensions(); o.dirty = true; }
  else if (i.type === 'shape') { const {c, k} = shapePic(i, quick), up = FIGURES[i.shape].flat ? false : true; o.setControlsVisibility({mt: up, mb: up}); o.setElement(c); o.set({width: c.width, height: c.height, scaleX: 1 / k, scaleY: 1 / k, left: i.x, top: i.y, angle: i.rot}); o.k3 = k; o.pad3 = c.width / k - i.w; }
  else if (i.type === 'mark' || i.type === 'pic') { const c = i.type === 'pic' ? i.dots && dots(i, quick) || pics.get(i.pid)?.img || lostPic() : markIn(i.color); o.setElement(c); const cw = c.naturalWidth || c.width, ch = c.naturalHeight || c.height; o.set({width: cw, height: ch, scaleX: i.w / cw, scaleY: i.w / cw, left: i.x, top: i.y, angle: i.rot}); }
  else { const p = portrait(i, quick), z = i.s / p.px, [dx, dy] = turned((p.c.width / 2 - p.ox) * z, (p.c.height / 2 - p.oy) * z, i.rot); o.foot = [(p.ox - p.c.width / 2) / p.px, (p.oy - p.c.height / 2) / p.px]; o.setElement(p.c); o.set({width: p.c.width, height: p.c.height, scaleX: z, scaleY: z, left: i.x + dx, top: i.y + dy, angle: i.rot}); o.px = p.px; }
  o.setCoords(); cv.requestRenderAll(); return o;
}
function take(o) {      // the other way: what was dragged, sized or turned on the canvas goes into the item
  const i = itemOf(o.k); i.rot = Math.round((o.angle + 180) % 360 * 10) / 10 - 180; if (i.rot < -180) i.rot += 360;
  if (i.type === 'text') { i.size = Math.round(Math.max(12, o.fontSize * o.scaleX)); if (i.box) i.box *= o.scaleX; i.w = o.width * o.scaleX; i.x = o.left; i.y = o.top; }
  else if (i.type === 'shape') { const fx = o.scaleX * o.k3, fy = o.scaleY * o.k3; if (Math.abs(fx - fy) < 1e-4) i.thick = Math.min(300, Math.max(1, i.thick * fx)); i.w = Math.max(10, i.w * fx); i.h = Math.max(10, i.h * fy); i.x = o.left; i.y = o.top; }      // pulled by a corner the lines grow too, pulled by a side they don't
  else if (i.type === 'mark' || i.type === 'pic') { i.w = o.width * o.scaleX; i.x = o.left; i.y = o.top; }
  else { i.s = o.scaleX * o.px; const [dx, dy] = turned(o.foot[0] * i.s, o.foot[1] * i.s, i.rot); i.x = o.left + dx; i.y = o.top + dy; }
  return i;
}
const stack = () => doc.items.forEach((i, n) => cv.moveObjectTo(objs.get(i.k), n));
function drawAll() { const live = new Set(doc.items.map(i => i.k)); for (const [k, o] of objs) if (!live.has(k)) { cv.remove(o); objs.delete(k); } doc.items.forEach(i => show(i)); stack(); if (chosen && !itemOf(chosen)) choose(null); cv.requestRenderAll(); }

// ---------- undo. Every finished change is one step
const plain = () => JSON.stringify(book);
function commit() { const s = plain(); if (s === past3[at]?.s) return; past3.length = at + 1; past3.push({s, on: cur, size: book.size}); if (past3.length > 80) past3.shift(); at = past3.length - 1; after(); }
function step(d) { if (!past3[at + d]) return; const o = chosen && objs.get(chosen); if (o?.isEditing) { o.exitEditing(); if (d < 0 && at < 1) return; } const made = past3[d < 0 ? at : at + d]; at += d; book = resize(JSON.parse(past3[at].s), made.size); past3[at].s = plain(); cur = Math.min(made.on, book.slides.length - 1); doc = book.slides[cur]; useSize(); drawAll(); after(); }      // go to where the change was made, so it is seen
function start3(d) { past3.length = 0; at = -1; book = asBook(d); cur = 0; doc = book.slides[0]; useSize(); objs.forEach(o => cv.remove(o)); objs.clear(); chosen = null; cv.discardActiveObject(); drawAll(); commit(); }
function after() { $('undo').disabled = at < 1; $('redo').disabled = at >= past3.length - 1; write(DRAFT, {doc: book, file}); drawLayers(); drawPanel(); drawName(); drawStrip(); if (playing3()) setLoop(); markPlay(); }

// ---------- choosing and changing
function choose(k) { if (k) stopLoop(); chosen = k; const o = k && objs.get(k); if (o) { if (cv.getActiveObject() !== o) cv.setActiveObject(o); } else cv.discardActiveObject(); cv.requestRenderAll(); drawLayers(); drawPanel(); if (o) tab('edit'); }
let due = null; function edit(i, patch, live) {      // live = still dragging a slider: draw at most once a frame, and leave the undo step for the end
  Object.assign(i, patch); if (!live) { due = null; show(i); commit(); return; } if (!due) requestAnimationFrame(() => { const [a, p] = due || []; due = null; if (a) show(a, true); }); due = [i]; }
const readable = c => contrast(c, doc.paper) >= 1.7, bestInk = () => [doc.ink, CREAM, BLUE, BLACK].find(readable) || WHITE;
function swapInk(a, b) { if (a === b) return; const f = c => c === a ? b : c === b ? a : c; doc.items.forEach(i => { i.color = f(i.color); if (i.back) i.back = f(i.back); }); doc.paper = f(doc.paper); doc.ink = f(doc.ink); }      // two colours change places everywhere, so whatever could be read before still can be
const panels = () => doc.items.some(i => i.type === 'shape');
function recolour(patch, live) { if (panels()) { const {paper, ink, ...rest} = patch; if (paper) swapInk(doc.paper, paper); if (ink && ink !== doc.paper) swapInk(doc.ink, ink); Object.assign(doc, rest); return; } if (patch.ink) doc.items.forEach(i => { if (i.color === doc.ink) i.color = patch.ink; }); Object.assign(doc, patch); if (patch.paper && !live) { const c = bestInk(); doc.items.forEach(i => { if (i.color !== doc.ink && (i.type === 'text' || i.type === 'mark') && !readable(i.color)) i.color = c; }); if (c !== doc.ink) { doc.items.forEach(i => { if (i.color === doc.ink) i.color = c; }); doc.ink = c; } } }      // words never disappear into new paper
function paperEdit(patch, live) { recolour(patch, live);
  if (!live || !('grain' in patch)) doc.items.forEach(i => show(i, live)); cv.requestRenderAll(); if (!live) commit(); }
function put(i, here) { if (!here) Object.assign(i, moved(placeOf(i), book.size)); tidy({ink: doc.ink, items: [i]}); if (i.type === 'boy' && i.color === doc.ink) i.color = doc.ink; doc.items.push(i); show(i); commit(); choose(i.k); }
function gone() { if (!chosen) return; const n = nameOf(itemOf(chosen)); doc.items = doc.items.filter(i => i.k !== chosen); chosen = null; cv.discardActiveObject(); drawAll(); commit(); toast(`Deleted ${n}. Undo brings it back.`); }
function twin() { const i = itemOf(chosen); if (!i) return; const c = dup(i); delete c.role; for (const p of [c, ...Object.values(c.at || {})]) { p.x += 40; p.y += 40; } put(c, true); }
function layer(d) { const n = doc.items.findIndex(i => i.k === chosen), m = n + d; if (n < 0 || m < 0 || m >= doc.items.length) return; [doc.items[n], doc.items[m]] = [doc.items[m], doc.items[n]]; stack(); cv.requestRenderAll(); commit(); }
const nameOf = i => i.type === 'text' ? `“${i.text.replace(/\s+/g, ' ').trim().slice(0, 28) || 'Empty text'}”` : i.type === 'mark' ? 'Wordmark' : i.type === 'shape' ? FIGURES[i.shape].name + (i.text && i.shape === 'ring' ? `, “${i.text}”` : '') : i.type === 'pic' ? i.role && DISHES.find(d => d.id === doc.dish && d.photo === i.pid)?.name || 'Picture' : `${BOYS[i.who].name}, ${(clips.get(i.act)?.label || '').toLowerCase()}`;
function fill() {      // the widest line reaches both margins
  const i = itemOf(chosen), o = objs.get(chosen), room = W - MARGIN * 2; o.set({width: 6000}); o.initDimensions(); let wide = 0; for (let n = 0; n < o._textLines.length; n++) wide = Math.max(wide, o.getLineWidth(n)); if (wide < 1) { show(i); return; } edit(i, {size: Math.floor(i.size * room / wide), w: room + 8, x: W / 2}); }

// ---------- the canvas. The poster sits in the middle of the stage; handles may reach past its edge, the picture may not
function fitStage() {
  const s = $('stage'), w = s.clientWidth, h = s.clientHeight; if (!w || !h) return; cv.setDimensions({width: w, height: h}); const p = w < 600 ? 12 : 28, z = Math.min((w - p * 2) / W, (h - p * 2) / H); cv.setViewportTransform([z, 0, 0, z, Math.round((w - W * z) / 2), Math.round((h - H * z) / 2)]); cv.requestRenderAll(); }
function snapTo(o) {      // pulls to the middle and the margins while he drags
  const b = o.getBoundingRect(), near = 9 / cv.getZoom(), tries = (a, n, L, lo = MARGIN, hi = L - MARGIN) => { for (const [e, t] of [[a + n / 2, L / 2], [a, lo], [a + n, hi]]) if (Math.abs(e - t) < near) return [t - e, t]; return null; }, x = tries(b.left, b.width, W), y = tries(b.top, b.height, H, ...(book.size === 'story' ? SAFE : [])); guides = []; if (x) { o.left += x[0]; guides.push(['x', x[1]]); } if (y) { o.top += y[0]; guides.push(['y', y[1]]); } o.setCoords(); }
function openCanvas() {
  fabric.config.configure({perfLimitSizeTotal: 12e6, maxCacheSideLimit: 8192}); cv = new fabric.Canvas('view', {selection: false, preserveObjectStacking: true, controlsAboveOverlay: true, renderOnAddRemove: false, uniformScaling: true, uniScaleKey: null, altActionKey: null, centeredKey: 'altKey', targetFindTolerance: 4});
  cv.selectionKey = null; const inPoster = (x, f) => { const v = cv.viewportTransform; x.save(); x.transform(...v); f(x); x.restore(); };
  cv._renderBackground = x => bareNow || inPoster(x, () => { x.fillStyle = doc?.paper || WHITE; x.fillRect(0, 0, W, H); });
  cv._renderOverlay = x => bareNow || inPoster(x, () => {
    if (doc?.grain) { x.fillStyle = x.createPattern(grainTile, 'repeat'); x.globalAlpha = doc.grain * .42; x.fillRect(0, 0, W, H); x.globalAlpha = 1; } if (exporting) return;
    x.fillStyle = '#d1ddd3'; x.beginPath(); x.rect(-9e3, -9e3, 18e3 + W, 18e3 + H); x.rect(0, 0, W, H); x.fill('evenodd'); const z = 1 / cv.getZoom(); x.lineWidth = 1.5 * z; x.strokeStyle = '#2f6bff'; for (const [k, v] of guides) { x.beginPath(); if (k === 'x') { x.moveTo(v, 0); x.lineTo(v, H); } else { x.moveTo(0, v); x.lineTo(W, v); } x.stroke(); }
    x.fillStyle = 'rgb(20 17 15/.45)'; if (book?.size === 'story') { if (safeOn) { x.fillRect(0, 0, W, SAFE[0]); x.fillRect(0, SAFE[1], W, H - SAFE[1]); x.fillStyle = WHITE; x.font = '500 34px Chillax, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('Instagram’s buttons go here', W / 2, SAFE[0] / 2); x.fillText('Instagram’s buttons go here', W / 2, (SAFE[1] + H) / 2); } }
    else if (cut) { const g = (W - H * 3 / 4) / 2; x.fillRect(0, 0, g, H); x.fillRect(W - g, 0, g, H); }
  });
  const pickUp = e => { const o = e.selected?.[0]; if (o && o.k !== chosen) choose(o.k); }; cv.on('selection:created', pickUp); cv.on('selection:updated', pickUp); cv.on('selection:cleared', () => { if (chosen) choose(null); });
  cv.on('object:moving', e => snapTo(e.target)); cv.on('mouse:up', () => { if (guides.length) { guides = []; cv.requestRenderAll(); } });
  cv.on('object:modified', e => { const o = e.target; if (!o?.k || !itemOf(o.k)) return; const i = take(o); if (e.action !== 'drag' && e.action !== 'rotate' || i.type === 'boy') show(i); commit(); });
  cv.on('text:changed', e => { const o = e.target, i = itemOf(o.k); if (i.caps) { const u = o.text.toLocaleUpperCase(); if (u !== o.text && u.length === o.text.length) { o.text = u; o.hiddenTextarea.value = u; o.initDimensions(); o.dirty = true; cv.requestRenderAll(); } if (i.text.toLocaleUpperCase() !== o.text) i.text = o.text; } else i.text = o.text; const t = $('panel').querySelector('textarea'); if (t) t.value = i.text; });
  cv.on('text:editing:exited', e => { if (itemOf(e.target.k)) commit(); });
}
let exporting = false; function picture(width) {      // the finished poster, `width` pixels wide
  const v = cv.viewportTransform, [c, x] = sheet(width, Math.round(width * H / W)); guides = []; exporting = true; try { x.drawImage(cv.toCanvasElement(width / W / v[0], {left: v[4], top: v[5], width: W * v[0] + 1e-6, height: H * v[0] + 1e-6}), 0, 0); } finally { exporting = false; cv.requestRenderAll(); } return c; }

