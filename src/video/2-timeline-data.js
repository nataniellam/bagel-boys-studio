const mine = l => clean({...l, set: {...l.set, skin: look?.set.skin || BOYS[me].id}});      // a look dresses the selected boy; he stays the bagel he is
function apply() {
  const had = hero.carries; hero.dress(look); if (hero.carries !== had) changed(me); write(LAST + '-' + BOYS[me].id, look); if (shown()) { drawSlots(); markLooks(); lit = ''; markActions(); } drawWho(me); }      // the board came or went: his actions take longer or shorter, and the timeline makes room
const mark = (b, on) => { b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); };
function wear(l) { look = mine(l); if (shown()) $('lookName').value = look.name; apply(); }

// ---------- the scene: where each boy stands, and what he does and says when. `at` = seconds from the start, `n` = repeats, `lead` = seconds spent putting the board down first
const HOME = [{x: -.7, z: 0, r: 20}, {x: .7, z: 0, r: -20}], SCENE = 'bagelboys-scene', MIX = .25, BARE = 4, scene = {acts: [[], []], says: [[], []], place: HOME.map(p => ({...p})), cam: []};      // BARE = length of an empty timeline, s
let T = 0, playing = true, speed = 1, loop = true, wrapped = false, picked = null, together = false, uid = 1; const past = [], progs = [[], []];
const every = () => [...scene.acts, ...scene.says].flat(), endOf = b => b.at + b.dur, hasEnd = () => Math.max(0, ...every().map(endOf)), camEnd = () => Math.max(0, ...scene.cam.map(endOf)), total = () => Math.max(hasEnd() || BARE, camEnd());
const find = k => { const c = scene.cam.find(x => x.k === k); if (c) return {kind: 'cam', i: 2, b: c}; for (const kind of ['acts', 'says']) for (const i of [0, 1]) { const b = scene[kind].find((l, j) => j === i && l.some(x => x.k === k)); if (b) return {kind, i, b: b.find(x => x.k === k)}; } return null; };
const holds = id => hero.carries && isFree(id), lineDur = id => clips.get(TALK + ':' + id).dur, reps = id => C.LOOPS.includes(bare(id)), order = (a, b) => a.at - b.at;
function settle(i, ripple = true) {      // work out how long his actions take with what he carries. Two in a row that need his hand leave the board on the ground in between. ripple: later things on every row move along
  const L = scene.acts[i].sort(order); as(i, () => {
    const D = moves.down?.duration || 0, U = moves.up?.duration || 0, was = L.map(b => ({at: b.at, end: endOf(b), lead: b.lead || 0})), join = L.map((b, j) => j > 0 && holds(b.id) && holds(L[j - 1].id) && b.at - was[j - 1].end < U + .03), late = L.map(() => 0);
    L.forEach((b, j) => { const h = holds(b.id), d = b.n * clips.get(b.id).dur + (h ? (join[j] ? 0 : D) + (join[j + 1] ? 0 : U) : 0); late[j] = b.dur === undefined ? 0 : d - b.dur; b.dur = d; b.lead = h && !join[j] ? D : 0; });
    if (ripple) for (const b of every()) { const at = b.at; L.forEach((x, j) => { if (b !== x && at >= was[j].end - .02) b.at += late[j]; }); if (scene.says[i].includes(b)) { const j = was.findIndex(w => at >= w.at - .02 && at < w.end - .02); if (j >= 0) b.at += L[j].lead - was[j].lead; } }
    L.forEach((b, j) => { if (j && (join[j] || b.at < endOf(L[j - 1]))) b.at = endOf(L[j - 1]); });
  });
  for (const l of scene.says) { l.sort(order); l.forEach((b, j) => { b.dur = lineDur(b.id); if (j && b.at < endOf(l[j - 1])) b.at = endOf(l[j - 1]); }); } const o = scene.acts[1 - i].sort(order); o.forEach((b, j) => { if (j && b.at < endOf(o[j - 1])) b.at = endOf(o[j - 1]); });
}
function plan(i) {      // his whole body, start to end, with no holes: actions first, talking gestures where he only talks, idle everywhere else
  const P = [], end = total(), idle = (a, b) => { if (b - a > 1e-4) P.push({id: 'idle', at: a, end: b, off: a ? 0 : i * 1.7}); };      // the second boy idles a little later, or they would breathe as one
  const gap = (a, b) => { let x = a; for (const s of scene.says[i]) { const p = Math.max(x, s.at), q = Math.min(b, endOf(s)); if (q - p < .05) continue; idle(x, p); P.push({id: TALK + ':' + s.id, at: p, end: q, off: p - s.at}); x = q; } idle(x, b); };
  let x = 0; for (const b of scene.acts[i]) { gap(x, b.at); P.push({id: b.id, at: b.at, end: endOf(b), b}); x = endOf(b); } gap(x, end); progs[i] = P;
}
function inside(s, time) {      // how far into its clip a stretch of the plan is at that time
  const d = clips.get(s.id).dur, u = Math.max(0, time - s.at); if (!s.b) { const v = s.off + u; return s.id === 'idle' ? v % d : Math.min(v, d); }
  if (u < s.b.lead) return u; const D = holds(s.id) ? moves.down.duration : 0, x = u - s.b.lead, N = s.b.n * d; return D + (x >= N - 1e-4 ? d + x - N : x % d);
}
function bodyAt(time) {      // {id, t, from, k}: what the loaded boy's body does, and what it is still easing out of
  const P = progs[me], j = Math.max(0, P.findLastIndex(s => time >= s.at - 1e-6)), s = P[j], r = {id: s.id, t: inside(s, Math.min(time, s.end)), from: null, k: 1}, p = P[j - 1] || (wrapped ? P.at(-1) : null), u = time - s.at;
  if (p && u < MIX) { const x = u / MIX; r.k = x * x * (3 - 2 * x); r.from = {id: p.id, t: p.id === 'idle' ? (inside(p, p.end) + u) % clips.get('idle').dur : inside(p, p.end)}; } return r;
}
function lipsAt(time) { const b = scene.says[me].find(b => time >= b.at && time < endOf(b)); if (!b) return null; const l = LINES.get(b.id), u = time - b.at, solo = !scene.acts[me].some(a => time >= a.at && time < endOf(a)); return {line: l, u, m: mouthAt(l, u), x: Math.min(1, u / .08, solo ? Math.max(0, (b.dur - u) / .1) : Math.max(0, (l.len + .2 - u) / .2))}; }
function smokeAt(time) {      // the smoke that is still in the air: some of it left his hand in the action before, or before the timeline came round
  const far = 2.4, out = [], P = progs[me], put = (s, now, first) => { const e = Math.min(now, s.end), c = inside(s, e); out.push({id: s.id, t: c + now - e, until: now > s.end ? c : Infinity, since: first ? -Infinity : c - (e - s.at)}); };
  P.forEach((s, j) => { if (s.at <= time + 1e-6 && s.end > time - far) put(s, time, !j && !wrapped); }); if (wrapped && time < far) for (const s of P) if (s.end > time + total() - far) put(s, time + total(), false); return out;
}
const keep = () => write(SCENE, scene), snap = () => { past.push(JSON.stringify(scene)); if (past.length > 60) past.shift(); };
function changed(i = null, ripple = true) { if (i !== null) settle(i, ripple); if (T > total()) T = total(); [0, 1].forEach(plan); keep(); drawTracks(); }
function go(time, on = !calm) { BOYS.forEach((b, i) => as(i, () => { const p = bodyAt(T); jump = calm ? null : {id: p.id, t: p.t, k: 0}; if (!sound.paused) sound.pause(); asked = 0; mute = false; })); T = Math.max(0, time); wrapped = false; playing = on; ui(); }
const clear = (lanes, at, d) => { for (let hit = 1; hit;) { hit = lanes.flat().filter(b => b.at < at + d - .02 && endOf(b) > at + .02).sort((a, b) => endOf(b) - endOf(a))[0]; if (hit) at = endOf(hit); } return at; };      // the first moment from `at` on when there is room
const latest = () => { const l = every().sort(order).at(-1); return !l ? 0 : together ? l.at : hasEnd(); };
function add(id) {      // an action for the selected boy: after everything, or together with the last thing that was added
  if (sel < 0) return; snap(); document.body.classList.remove('editing'); const b = {k: uid++, id, n: reps(id) ? Math.max(1, Math.round(3 / clips.get(id).dur)) : 1}, D = holds(id) ? moves.down.duration + moves.up.duration : 0; b.lead = D ? moves.down.duration : 0; b.dur = b.n * clips.get(id).dur + D; b.at = clear([scene.acts[sel]], latest(), b.dur); scene.acts[sel].push(b); picked = b.k; changed(sel); go(b.at); see(b); }
function say(id) {      // a line goes over the action that is selected, or his last one. If that one has a line already, it goes where an action would
  if (sel < 0) return; document.body.classList.remove('editing'); snap(); const d = lineDur(id), mine = scene.says[sel], quiet = a => !mine.some(s => s.at < endOf(a) - .05 && endOf(s) > a.at + .05), f = picked && find(picked), a = f && f.kind === 'acts' && f.i === sel && quiet(f.b) ? f.b : scene.acts[sel].at(-1), b = {k: uid++, id, dur: d};
  b.at = clear(scene.says, a && quiet(a) ? a.at + a.lead : latest(), d); mine.push(b); picked = b.k; changed(sel); go(a && b.at >= a.at && b.at < endOf(a) ? a.at : b.at); see(b); }
function shift(b, kind, i, at, to = i) {      // move a block in time, or to the other boy. A line said over an action goes with it
  if (kind === 'cam') { b.at = Math.max(0, Math.round(at * 100) / 100); settleCam(); changed(); return; }
  at = Math.max(0, Math.round(at * 100) / 100); const by = at - b.at, riders = kind === 'acts' ? scene.says[i].filter(s => s.at >= b.at - .02 && s.at < endOf(b) - .02) : []; for (const x of [b, ...riders]) { x.at = Math.max(0, x.at + by); if (to !== i) for (const l of kind === 'acts' && x !== b ? [scene.says] : [scene[kind]]) { l[i] = l[i].filter(y => y !== x); l[to].push(x); } }
  settle(to, false); changed(i, false); }
function remove() { const f = find(picked); if (!f) return; snap(); if (f.kind === 'cam') { scene.cam = scene.cam.filter(b => b !== f.b); picked = null; changed(); air(onAir); return; } const l = scene[f.kind], e = endOf(f.b); l[f.i] = l[f.i].filter(b => b !== f.b); picked = null; if (!every().some(b => b.at < e - .02 && endOf(b) > f.b.at + .02)) every().forEach(b => { if (b.at >= e - .02) b.at -= f.b.dur; }); changed(f.i); }      // the rest closes up, unless the other boy is busy meanwhile
function again() { const f = find(picked); if (!f) return; snap(); const b = {...f.b, k: uid++}; if (f.kind === 'cam') { b.at = clear([scene.cam], endOf(f.b), b.dur); scene.cam.push(b); settleCam(); changed(); pick(b.k); go(b.at); see(b); return; } b.at = clear([scene[f.kind][f.i]], endOf(f.b), b.dur); scene[f.kind][f.i].push(b); picked = b.k; changed(f.i); go(b.at); see(b); }
function load(s) { for (const kind of ['acts', 'says']) scene[kind] = [0, 1].map(i => (s?.[kind]?.[i] || []).filter(b => b && Number.isFinite(b.at) && b.at >= 0 && (kind === 'acts' ? clips.has(b.id) && !clips.get(b.id).hidden : LINES.has(b.id))).map(b => ({...b, n: Math.max(1, Math.round(b.n) || 1), k: uid++}))); scene.place = HOME.map((h, i) => { const p = s?.place?.[i]; return p && [p.x, p.z, p.r].every(Number.isFinite) ? {x: p.x, z: p.z, r: p.r} : {...h}; }); scene.cam = cleanCam(s?.cam); settleCam(); picked = null; settle(0); settle(1); }
$('undo').onclick = () => { if (!past.length) return; load(JSON.parse(past.pop())); changed(); air(onAir); }; $('clear').onclick = () => { if (!every().length && !scene.cam.length) return; snap(); scene.acts = [[], []]; scene.says = [[], []]; scene.cam = []; $('air').hidden = true; picked = null; T = 0; wrapped = false; changed(); toast('Cleared the timeline. Undo brings it back.'); };

