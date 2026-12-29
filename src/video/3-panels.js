// ---------- outfit panel
function drawSlots() {
  const box = $('slots'), focus = document.activeElement?.dataset?.k; box.replaceChildren();
  for (const [k, s] of Object.entries(slots)) {
    if (!s.items.size || !allowed(k, look) || k === 'skin' && s.items.size <= BOYS.length) continue;      // choosing a boy chooses his bagel
    const row = el('div', {className: 'slot'}), tiles = el('div', {className: 'tiles'}), id = look.set[k], p = id && paintOf(k, id);
    const h = el('h3', {}, s.label); if (k !== 'skin') { const a = el('button', {className: 'txt', textContent: 'Import'}); a.dataset.k = k + '/+'; a.setAttribute('aria-label', `Import a new item for ${s.label}`); a.onclick = () => $('file').click(); h.append(a); } row.append(h);
    const put = (i, label, body) => { const b = el('button', {className: 'tile' + (i ? '' : ' none')}, ...body, el('span', {textContent: label})); b.dataset.k = k + '/' + i; b.setAttribute('aria-label', `${s.label}: ${label}`); mark(b, id === i); b.onclick = () => { look.set[k] = i; if (i) for (const o of s.swaps || []) { look.set[o] = null; delete look.paint[o]; } if (look.paint[k] && !(i && paintOf(k, i))) delete look.paint[k]; apply(); }; tiles.append(b); };
    if (!s.single || s.items.size > 1) { if (s.none) put(null, 'None', []); for (const [i, label] of s.items) { const c = el('canvas'); put(i, label, [c]); const l = copy(look); l.set[k] = i; if (!paintOf(k, i)) delete l.paint[k]; try { thumb(c, l, k); } catch (e) { console.warn(e); } }
      row.append(tiles); }
    if (p) {
      const sw = el('div', {className: 'sw', role: 'group'}); sw.setAttribute('aria-label', s.label + ' colour'); const own = ownOf(k, id), now = look.paint[k], list = [['Original', own, null], ...Object.entries(C.COLOURS).filter(([, c]) => c !== own && !(k === 'sock' && c === '#f2f0ea') && !(k === 'cap' && c === '#444445')).slice(0, 5).map(([n, c]) => [n, c, c])];
      for (const [n, c, v] of list) { const b = el('button', {title: n}); b.style.background = c; b.dataset.k = k + '/c' + n; b.setAttribute('aria-label', `${s.label} colour: ${n}`); mark(b, (now ?? null) === v); b.onclick = () => { if (v) look.paint[k] = v; else delete look.paint[k]; apply(); }; sw.append(b); }
      const custom = now && !list.some(x => x[2] === now), inp = el('input', {type: 'color', value: now || own}); inp.setAttribute('aria-label', s.label + ' colour: choose your own'); inp.oninput = () => { look.paint[k] = inp.value; hero.dress(look); }; inp.onchange = () => { look.paint[k] = inp.value; apply(); };
      const lab = el('label', {title: 'Choose your own', className: custom ? 'on' : ''}, custom ? '' : '+', inp); if (custom) lab.style.background = now; sw.append(lab); row.append(sw);
    }
    box.append(row);
  }
  if (focus) box.querySelector(`[data-k="${CSS.escape(focus)}"]`)?.focus({preventScroll: true});
}
const same = (a, b) => { const f = l => JSON.stringify([Object.keys(slots).map(k => l.set[k] ?? null), Object.keys(slots).map(k => l.paint[k] ?? null)]); return f(a) === f(b); };
function drawLooks() {
  const box = $('looks'); box.replaceChildren(); const add = (l, i) => { const full = mine(l), c = el('canvas'), b = el('button', {className: 'tile'}, c, el('span', {textContent: l.name})); b.style.background = ''; b._look = full; b.setAttribute('aria-label', 'Look: ' + l.name); b.onclick = () => wear(l); const w = el('div', {className: 'lk'}, b); if (i !== undefined) { const d = el('button', {className: 'del', textContent: '×'}); d.setAttribute('aria-label', 'Delete look ' + l.name); d.onclick = () => { const s = saved(), [gone] = s.splice(i, 1); write(STORE, s); drawLooks(); toast(`Deleted “${gone.name}”.`); }; w.append(d); } box.append(w); thumb(c, full); };
  C.LOOKS.filter(l => !BOYS.some((b, i) => i !== me && b.name === l.name)).forEach(l => add(l)); saved().forEach(add); markLooks();
}
function markLooks() { document.querySelectorAll('#looks .tile').forEach(b => mark(b, same(b._look, look))); }

// ---------- actions
function drawActions() {
  const box = $('actions'); box.replaceChildren(); const g = {}; for (const c of clips.values()) if (!c.hidden) (g[c.group] ??= []).push(c);
  const seg = el('div', {className: 'seg', role: 'group'}); seg.setAttribute('aria-label', 'When a new action starts'); for (const [v, n, tip] of [[false, 'Next', 'Start after everything on the timeline'], [true, 'Together', 'Start together with the last thing on the timeline']]) { const b = el('button', {textContent: n, title: tip}); b.onclick = () => { together = v; seg.childNodes.forEach(x => mark(x, x === b)); }; mark(b, together === v); seg.append(b); } box.append(el('h3', {textContent: 'New actions play'}), seg);
  for (const [name, list] of Object.entries(g)) { const w = el('div', {className: 'moves2'}); box.append(el('h3', {textContent: name}), w); for (const c of list) { const b = el('button', {className: 'act'}, el('span', {textContent: c.label, title: c.label}), el('span')); b.dataset.id = c.id; b.onclick = () => add(c.id); w.append(b); } }
  if (LINES.size && clips.has(TALK)) { const w = el('div', {className: 'lines', id: 'lines', role: 'group'}); w.setAttribute('aria-label', 'Lines he can say'); for (const l of LINES.values()) { const b = el('button', {textContent: l.text}); b.dataset.line = l.id; b.onclick = () => say(l.id); w.append(b); } box.append(el('h3', {textContent: 'Say over his action'}), w); }
  markActions();
}
let lit = ''; function markActions(now = null) { if (!shown() || sel < 0) return; const l = lipsAt(T), key = [sel, now?.id, l?.line.id].join(); if (now && key === lit) return; lit = key; document.querySelectorAll('#actions .act').forEach(b => { b.classList.toggle('on', b.dataset.id === now?.id); b.lastChild.textContent = hero.span(b.dataset.id).toFixed(1) + ' s'; }); document.querySelectorAll('#lines button').forEach(b => b.classList.toggle('on', b.dataset.line === l?.line.id)); }
function ui() { $('play').textContent = playing ? 'Pause' : 'Play'; }
const step = d => { const n = Math.round(total() * FPS); go(((Math.round(T * FPS) + d + n + 1) % (n + 1)) / FPS, false); BOYS.forEach((b, i) => as(i, () => { jump = null; })); };

// ---------- timeline. Two rows for each boy: what he does and what he says
let px = 60, dragging = false; const area = $('area'), lanes = $('lanes'), blocks = new Map();
const nameOf = (kind, b) => kind === 'cam' ? shotName(b) : kind === 'says' ? LINES.get(b.id).text : clips.get(b.id).label + (b.n > 1 ? ` ×${b.n}` : '');
function drawTracks() {
  if (!booted || dragging) return; const focus = document.activeElement?.dataset?.b, room = area.clientWidth, end = total(), span = Math.max(8, end + .8); if (!room) return; px = Math.max(room / span, 36); lanes.style.width = Math.max(room, Math.ceil(span * px)) + 'px'; blocks.clear(); lanes.querySelectorAll('.lane').forEach(l => l.replaceChildren());
  const every2 = px > 70 ? 1 : px > 44 ? 2 : 5, ticks = []; for (let s = 0; s * px < lanes.offsetWidth - 8; s += every2) { const i = el('i', {textContent: s ? s + ' s' : '0'}); i.style.left = s * px + 'px'; ticks.push(i); } $('ticks').replaceChildren(...ticks); $('scrub').max = Math.round(end * 1000); $('scrub').style.width = end * px + 'px'; $('ends').style.left = end * px + 'px';
  for (const kind of ['acts', 'says']) scene[kind].forEach((L, i) => { const lane = lanes.querySelector(`.lane[data-kind=${kind}][data-boy="${i}"]`); for (const b of L) { const e = el('button', {className: 'blk ' + kind, title: nameOf(kind, b)}, el('span', {textContent: nameOf(kind, b)})); e.dataset.b = b.k; e.style.left = b.at * px + 'px'; e.style.width = Math.max(10, b.dur * px - 2) + 'px'; e.setAttribute('aria-label', `${BOYS[i].name}, ${nameOf(kind, b)}, starts at ${b.at.toFixed(1)} seconds`); mark(e, b.k === picked); if (kind === 'acts' && reps(b.id)) e.append(el('i', {className: 'more', title: 'Drag to repeat'})); hold(e, b, kind, i); lane.append(e); blocks.set(b.k, {e, b}); }
    if (kind === 'acts') lane.dataset.hint = L.length || scene.says[i].length ? '' : 'Idle. Choose an action to add it here'; });
  const cl = lanes.querySelector('.lane.cam'); for (const b of scene.cam) { const e = el('button', {className: 'blk cam', title: shotName(b)}, el('span', {textContent: shotName(b)}), el('i', {className: 'more', title: 'Drag to change its length'})); e.dataset.b = b.k; e.style.left = b.at * px + 'px'; e.style.width = Math.max(10, b.dur * px - 2) + 'px'; e.setAttribute('aria-label', `Camera, ${shotName(b)}, starts at ${b.at.toFixed(1)} seconds`); mark(e, b.k === picked); hold(e, b, 'cam', 2); cl.append(e); blocks.set(b.k, {e, b}); } cl.dataset.hint = scene.cam.length ? '' : 'Your view. Choose Camera to add shots';
  $('undo').disabled = !past.length; $('clear').disabled = !every().length && !scene.cam.length; $('home').hidden = HOME.every((h, i) => ['x', 'z', 'r'].every(k => Math.abs(h[k] - scene.place[i][k]) < .001)); drawPop(); if (focus) lanes.querySelector(`[data-b="${focus}"]`)?.focus({preventScroll: true}); markActions();
}
const see = b => { const x = b.at * px; if (x < area.scrollLeft + 20 || x + 60 > area.scrollLeft + area.clientWidth) area.scrollLeft = Math.max(0, x - 40); };
function pick(k) { document.body.classList.toggle('editing', !!k); const f = k && find(k); picked = f ? k : null; if (f?.kind === 'cam') { shoot(true); air(true); if (T < f.b.at || T >= endOf(f.b)) go(f.b.at, playing); } else if (f && f.i !== sel) select(f.i); else if (f) shoot(false); blocks.forEach(({e}, q) => mark(e, q === picked)); drawPop(); }
function hold(e, b, kind, i) {      // drag a block along its row or to the other boy, drag its end to repeat it, or use the arrow keys
  e.onpointerdown = d => {
    if (d.button) return; d.stopPropagation(); e.setPointerCapture(d.pointerId); const x0 = d.clientX, y0 = d.clientY, at0 = b.at, more = d.target.className === 'more', one = clips.get(b.id)?.dur, n0 = b.n, d0 = b.dur; let moved = false, at = at0, to = i; const marks = [0, T, total(), ...[...every(), ...scene.cam].filter(o => o !== b).flatMap(o => [o.at, endOf(o)])]; if (kind === 'says') marks.push(...scene.acts[i].map(a => a.at + a.lead));
    e.onpointermove = m => { const dx = m.clientX - x0; if (!moved && Math.hypot(dx, m.clientY - y0) < 5) return; if (!moved) { moved = dragging = true; e.classList.add('drag'); snap(); }
      if (more && kind === 'cam') { let end = at0 + d0 + dx / px; const s = marks.reduce((p, q) => Math.abs(q - end) < Math.abs(p - end) ? q : p, 1e9); if (Math.abs(s - end) < 8 / px) end = s; b.dur = lim(Math.round((end - at0) * 100) / 100, .5, 60); e.style.width = b.dur * px - 2 + 'px'; return; }
      if (more) { b.n = Math.max(1, Math.min(60, n0 + Math.round(dx / px / one))); e.style.width = (b.dur + (b.n - n0) * one) * px - 2 + 'px'; e.firstChild.textContent = nameOf(kind, b); return; }
      at = Math.max(0, at0 + dx / px); let best = 8 / px; for (const s of marks) for (const w of [s, s - b.dur]) if (w >= 0 && Math.abs(at0 + dx / px - w) < best) { best = Math.abs(at0 + dx / px - w); at = w; } const l = document.elementsFromPoint(m.clientX, m.clientY).find(o => o.dataset?.kind === kind); to = l ? +l.dataset.boy : i; const home = e.parentNode; e.style.left = at * px + 'px'; e.style.transform = to !== i ? `translateY(${lanes.querySelector(`.lane[data-kind=${kind}][data-boy="${to}"]`).offsetTop - home.offsetTop}px)` : ''; };
    const done = () => { e.onpointermove = e.onpointerup = e.onpointercancel = null; dragging = false; if (!moved) { pick(b.k); return; } picked = b.k; if (more && kind === 'cam') { settleCam(); changed(); } else if (more) changed(i); else shift(b, kind, i, at, to); pick(b.k); }; e.onpointerup = e.onpointercancel = done; };
  e.onclick = c => { if (!c.detail) pick(b.k); };
  e.onkeydown = q => { const d = {ArrowLeft: -.1, ArrowRight: .1}[q.key]; if (d) { q.preventDefault(); q.stopPropagation(); snap(); picked = b.k; shift(b, kind, i, b.at + d); } if (q.key === 'Delete' || q.key === 'Backspace') { q.preventDefault(); q.stopPropagation(); picked = b.k; remove(); } };
}
function drawPop() {      // what can be done with the selected block
  const p = $('pop'), f = picked && find(picked), h = f && blocks.get(picked); p.classList.toggle('empty', !h); p.classList.toggle('shot', h && f.kind === 'cam'); if (!h) { p.replaceChildren(el('span', {textContent: every().length || scene.cam.length ? 'Drag a block to move it. Select one to change it.' : 'Actions and lines you choose are added here.'})); return; } const {b, kind, i} = f, B = (t, fn, c = 'btn') => { const x = el('button', {className: c, textContent: t}); x.onclick = fn; return x; };
  const num = el('input', {type: 'number', min: 0, step: .1, value: +b.at.toFixed(2)}); num.onchange = () => { const v = parseFloat(num.value); if (Number.isFinite(v)) { snap(); shift(b, kind, i, v); } }; if (kind === 'cam') { p.replaceChildren(...camPop(b, B, num)); return; } const row = [el('strong', {textContent: nameOf(kind, b)}), el('label', {}, 'Starts at', num, 's')];
  if (kind === 'acts' && reps(b.id)) { const r = el('input', {type: 'number', min: 1, max: 60, step: 1, value: b.n}); r.onchange = () => { const v = Math.round(+r.value); if (v >= 1 && v <= 60) { snap(); b.n = v; changed(i); } }; row.push(el('label', {}, 'Repeat', r)); }
  row.push(B('Duplicate', again), B('Give to ' + BOYS[1 - i].name, () => { snap(); shift(b, kind, i, clear([scene[kind][1 - i]], b.at, b.dur), 1 - i); select(1 - i); }), B('Remove', remove)); p.replaceChildren(...row);
}
lanes.addEventListener('pointerdown', e => { if (e.target.closest('.blk')) return; pick(null); if (e.target.classList.contains('lane')) { if (e.target.dataset.kind === 'cam') shoot(true); const x = (e.clientX - lanes.getBoundingClientRect().left) / px; go(Math.min(total(), x), playing); } });
document.querySelectorAll('[data-row]').forEach(b => { b.onclick = () => select(+b.dataset.row); });

