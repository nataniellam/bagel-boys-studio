// ---------- moving and turning a boy
const NEAR = .85, wrapDeg = r => ((r + 180) % 360 + 360) % 360 - 180;
function put(i, x, z) {      // on the floor, never inside the other one
  const o = scene.place[1 - i], lim = (v, m) => Math.max(-m, Math.min(m, v)); x = lim(x, 2.6); z = lim(z, 2); const dx = x - o.x, dz = z - o.z, d = Math.hypot(dx, dz); if (d < NEAR) { const a = d > .001 ? Math.atan2(dz, dx) : i ? 0 : Math.PI; x = o.x + Math.cos(a) * NEAR; z = o.z + Math.sin(a) * NEAR; } scene.place[i].x = x; scene.place[i].z = z; }
const slide = (i, right, away) => { const r = Math.atan2(eye.position.x - orbit.target.x, eye.position.z - orbit.target.z), p = scene.place[i]; put(i, p.x + right * Math.cos(r) - away * Math.sin(r), p.z - right * Math.sin(r) - away * Math.cos(r)); };      // right and away as seen from the camera
const ICON = {move: '<path d="M8 1.5v13M1.5 8h13M8 1.5 6 3.5M8 1.5l2 2M8 14.5l-2-2M8 14.5l2-2M1.5 8l2-2M1.5 8l2 2M14.5 8l-2-2M14.5 8l-2 2"/>', turn: '<path d="M13.5 8.5a5.5 5.5 0 1 1-1.8-4.6M12.4 1.2l-.3 3-3-.4"/>'};
function handle(i, what) {
  const b = el('button', {className: 'grip', title: what === 'move' ? 'Drag to move him' : 'Drag to turn him', innerHTML: `<svg viewBox="0 0 16 16" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[what]}</svg>`}); b.setAttribute('aria-label', `${what === 'move' ? 'Move' : 'Turn'} ${BOYS[i].name}: drag, or use the arrow keys`); const p = () => scene.place[i], turn = d => { p().r = wrapDeg(p().r + d); };
  b.onpointerdown = d => { if (d.button) return; b.setPointerCapture(d.pointerId); let x = d.clientX, y = d.clientY; snap(); b.classList.add('drag'); b.onpointermove = m => { const dx = m.clientX - x, dy = m.clientY - y; x = m.clientX; y = m.clientY; if (what === 'turn') turn(dx * .7); else { const s = perMetre(far(i)); slide(i, dx / s, -dy / s * 2); } }; b.onpointerup = b.onpointercancel = () => { b.onpointermove = b.onpointerup = b.onpointercancel = null; b.classList.remove('drag'); changed(); }; };
  b.onkeydown = e => { const k = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1]}[e.key]; if (!k) return; e.preventDefault(); e.stopPropagation(); if (!e.repeat) snap(); if (what === 'turn') turn((k[0] - k[1]) * 5); else slide(i, k[0] * .05, k[1] * .05); changed(); }; return b;
}
$('home').onclick = () => { snap(); scene.place = HOME.map(h => ({...h})); user = false; look0(view.deg); changed(); };

// ---------- who is selected
for (const [i, b] of BOYS.entries()) {
  b.btn = el('button', {className: 'nm', textContent: b.name}); b.btn.onclick = () => select(i); b.tag = el('div', {className: 'tag'}, handle(i, 'move'), b.btn, handle(i, 'turn')); b.say = el('p', {className: 'say'}); b.say.setAttribute('aria-hidden', 'true'); $('stage').append(b.tag, b.say); b.who = [document.querySelector(`[data-row="${i}"]`)]; b.asks = [];
  document.querySelectorAll('.who div').forEach(w => { const c = el('canvas'), k = el('button', {}, c, el('span', {textContent: b.name})); k.dataset.boy = i; k.onclick = () => select(i); w.append(k); b.who.push(k); b.asks.push(c); });
}
function drawWho(i) { if (sel < 0) as(i, () => BOYS[i].asks.forEach(c => thumb(c, look))); }      // his picture on the two buttons that ask who to dress
function select(i) {
  if (!booted) return; shoot(false); if (i === sel) return; use(Math.max(0, i)); sel = i; const none = i < 0; document.body.classList.toggle('nobody', none); BOYS.forEach((b, j) => { b.tag.classList.toggle('on', j === i); [b.btn, ...b.who].forEach(k => mark(k, j === i)); });
  for (const k of ['save', 'lookName']) $(k).disabled = none; $('lookName').value = none ? '' : look.name; if (none) { BOYS.forEach((b, j) => drawWho(j)); return; }
  if (!duo) { hush(); if (!user) look0(view.deg); } if (picked && find(picked).i !== i) pick(null); drawLooks(); drawSlots(); lit = ''; markActions();
}
function show(both) { duo = both; if (!both && sel < 0) select(0); hush(); document.querySelectorAll('[data-show]').forEach(b => mark(b, (b.dataset.show === 'both') === both)); document.body.classList.toggle('solo', !both); user = false; look0(view.deg); }
document.querySelectorAll('[data-show]').forEach(b => { b.onclick = () => show(b.dataset.show === 'both'); });
let down = null; canvas.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; }); canvas.addEventListener('pointerup', e => { if (!down || !duo || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 5) return; const b = canvas.getBoundingClientRect(), hit = backFirst().reverse().find(i => { const [x, y] = onScreen(i), s = perMetre(far(i)); return Math.abs(e.clientX - b.left - x) < .55 * s && Math.abs(e.clientY - b.top - y) < .95 * s; }); if (hit !== undefined) select(hit); });      // a click on a boy, not a drag. The nearest one wins

// ---------- background: a colour, or a picture of your own. The picture never leaves this browser
const BACK = 'bagelboys-back', back = {color: BACKS.Sage, pic: false, ...read(BACK, {})}, pic = {img: null, url: ''};
function setBack(c = {}) {
  if (Object.keys(c).length && !('set' in c)) back.set = null; Object.assign(back, c); if (!SETS[back.set]) back.set = null; if (!pic.img) back.pic = false; write(BACK, back); const st = $('stage').style; st.backgroundColor = back.color; st.backgroundImage = back.pic ? `url("${pic.url}")` : 'none'; const own = !Object.values(BACKS).includes(back.color), lab = $('anyBack').parentNode;
  document.querySelectorAll('#backs button').forEach(b => mark(b, !back.set && !back.pic && b.dataset.c === back.color)); lab.classList.toggle('on', own && !back.pic); lab.style.background = own ? back.color : ''; lab.firstChild.textContent = own ? '' : '+'; $('anyBack').value = back.color;
  $('dot').style.background = back.pic ? `center/cover url("${pic.url}")` : back.color; $('usePic').hidden = $('noPic').hidden = !pic.img; $('usePic').style.backgroundImage = pic.img ? `url("${pic.url}")` : ''; mark($('usePic'), back.pic); $('addPic').textContent = pic.img ? 'Change' : 'Upload picture'; enter();
}
async function hang(blob) { const url = URL.createObjectURL(blob), img = new Image(); img.src = url; try { await img.decode(); } catch (e) { URL.revokeObjectURL(url); throw e; } if (pic.url) URL.revokeObjectURL(pic.url); pic.img = img; pic.url = url; pic.blob = blob; }
async function setPicture(file) {
  if (!file) return; try {
    const url = URL.createObjectURL(file), img = new Image(); img.src = url; await img.decode(); const w = img.naturalWidth || 1600, h = img.naturalHeight || 1200, k = Math.min(1, 2560 / Math.max(w, h)), c = el('canvas', {width: Math.max(1, Math.round(w * k)), height: Math.max(1, Math.round(h * k))}); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
    const small = await new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error('empty')), 'image/webp', .9)); await hang(small); setBack({pic: true, pid: Date.now()}); await shelf(s => s.put(small, 'back')).catch(() => toast('Picture added. This browser won’t keep it after you close the page.'));
  } catch (e) { console.warn(e); toast(`${file.name} couldn’t be opened. Try a JPG, PNG or WebP picture.`); }
}
for (const [n, c] of Object.entries(BACKS)) { const b = el('button', {title: n}); b.style.background = c; b.dataset.c = c; b.setAttribute('aria-label', 'Background colour: ' + n); b.onclick = () => setBack({color: c, pic: false}); $('backs').insertBefore(b, $('anyBack').parentNode); }
$('anyBack').oninput = e => setBack({color: e.target.value, pic: false}); $('anyBack').onclick = () => setBack({pic: false}); $('usePic').onclick = () => setBack({pic: true}); $('addPic').onclick = () => $('picture').click(); $('picture').onchange = e => { setPicture(e.target.files[0]); e.target.value = ''; };
$('noPic').onclick = () => { if (pic.url) URL.revokeObjectURL(pic.url); pic.img = null; pic.url = ''; setBack({pic: false}); shelf(s => s.delete('back')).catch(() => {}); $('addPic').focus(); };
const openBack = on => { $('back').hidden = !on; $('backBtn').setAttribute('aria-expanded', on); }; $('backBtn').onclick = () => openBack($('back').hidden); addEventListener('pointerdown', e => { if (!$('back').hidden && !e.target.closest('#back, #backBtn')) openBack(false); }); addEventListener('keydown', e => { if (e.key === 'Escape' && !$('back').hidden) { openBack(false); $('backBtn').focus(); } });

// ---------- importing
let pending;
async function bring(file) {
  if (!booted) return; if (/^image\//.test(file?.type)) return setPicture(file); if (/\.json$/i.test(file?.name)) return openFile(file); if (sel < 0) { toast('Select a Bagel Boy first, then import.'); return; } if (!file || !/\.glb$/i.test(file.name)) { toast('Choose a .glb file exported from Blender.'); return; }
  let g; try { g = await loader.parseAsync(await file.arrayBuffer(), ''); } catch (e) { console.warn(e); toast(`${file.name} couldn’t be read. Export it from Blender as a GLB and try again.`); return; }
  const name = nice(file.name.replace(/\.glb$/i, '')), id = 'in' + Date.now(), found = parts(g), have = new Set(Object.keys(hero.bones)); const fits = k => found[k].every(m => !m.isSkinnedMesh || m.skeleton.bones.every(b => have.has(b.name)));
  const wearable = Object.keys(found).filter(fits), misfit = Object.keys(found).length - wearable.length, moves = g.animations.filter(a => a.tracks.some(tr => have.has(tr.name.split('.')[0])));
  if (!wearable.length && !moves.length) { toast(`Nothing in ${file.name} fits. Parts need a bagelboy_ name and the Bagel Boy skeleton.`); return; }
  pending = {id, name, g, moves}; $('h-found').textContent = `Found in ${file.name}`; const L = $('foundList'); L.replaceChildren(); const whole = !!found.skin;
  const box = (kind, v, label, on) => { const c = el('input', {type: 'checkbox', checked: on, value: v}); c.dataset.kind = kind; return el('label', {}, c, label); };
  if (wearable.length) { L.append(el('h3', {textContent: 'Outfits'})); wearable.forEach(k => L.append(box('part', k, slots[k]?.label || nice(k) + ' (new slot)', !whole || !C.SLOTS[k]))); }
  if (moves.length) { L.append(el('h3', {textContent: 'Actions'})); moves.forEach((a, i) => { const dup = clips.has(a.name); L.append(box('clip', i, `${C.ACTIONS[a.name] || nice(a.name)}, ${a.duration.toFixed(1)} s${dup ? ' (another version)' : ''}`, wearable.length === 0 || !dup || whole)); }); }
  if (misfit) L.append(el('p', {className: 'note', textContent: `${misfit} part${misfit > 1 ? 's use' : ' uses'} a different skeleton and can’t be worn.`})); $('found').returnValue = ''; $('found').showModal();
}
$('found').addEventListener('close', () => {
  if ($('found').returnValue !== 'yes' || !pending) { pending = null; return; } const p = pending; pending = null; const on = k => [...document.querySelectorAll(`#foundList input[data-kind=${k}]:checked`)].map(x => x.value), ps = on('part'), cs = on('clip');
  if (!ps.length && !cs.length) { toast('Nothing was ticked, so nothing was added.'); return; }
  if (ps.length) { addSource(p.id, p.name, p.g, ps); ps.forEach(k => { look.set[k] = p.id; delete look.paint[k]; }); }
  cs.forEach(i => { const a = p.moves[i]; addClip(p.id + ':' + a.name, a, C.ACTIONS[a.name] || nice(a.name), p.name); linger(clips.get(p.id + ':' + a.name)); }); drawActions(); drawLooks(); apply(); cs.forEach(i => add(p.id + ':' + p.moves[i].name));
  toast(`Added ${[ps.length && `${ps.length} outfit item${ps.length > 1 ? 's' : ''}`, cs.length && `${cs.length} action${cs.length > 1 ? 's' : ''}`].filter(Boolean).join(' and ')}.`);
});
$('import').onclick = $('import2').onclick = () => $('file').click(); $('file').onchange = e => { bring(e.target.files[0]); e.target.value = ''; };
let drag = 0; addEventListener('dragenter', e => { e.preventDefault(); drag++; document.body.classList.add('drop'); }); addEventListener('dragleave', () => { if (--drag <= 0) { drag = 0; document.body.classList.remove('drop'); } }); addEventListener('dragover', e => e.preventDefault()); addEventListener('drop', e => { e.preventDefault(); drag = 0; document.body.classList.remove('drop'); bring(e.dataTransfer.files[0]); });

// ---------- buttons
$('play').onclick = () => { if (!playing && T >= total() - 1e-3) go(0); else { playing = !playing; if (playing) air(true); BOYS.forEach((b, i) => as(i, () => { mute = false; })); ui(); } }; $('prev').onclick = () => step(-1); $('nextf').onclick = () => step(1); $('loop').onchange = e => { loop = e.target.checked; }; $('speed').onchange = e => { speed = +e.target.value; };
$('scrub').oninput = e => { go(e.target.value / 1000, false); BOYS.forEach((b, i) => as(i, () => { jump = null; })); }; $('scrub').onkeydown = e => { const d = {ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1}[e.key]; if (d) { e.preventDefault(); e.stopPropagation(); step(d); } };
$('lookName').oninput = e => { look.name = e.target.value; write(LAST + '-' + BOYS[me].id, look); }; $('lookName').onkeydown = e => { if (e.key === 'Enter') { e.target.blur(); $('save').click(); } };
$('save').onclick = () => {
  const s = saved(), l = copy(look); l.name = l.name.trim() || 'Untitled look'; if (C.LOOKS.some(x => x.name === l.name)) { if (same(mine(C.LOOKS.find(x => x.name === l.name)), look)) { toast(`“${l.name}” is already here. Change something first, then save.`); return; } let n = 2; while (s.some(x => x.name === `${l.name} look ${n}`)) n++; l.name = `${l.name} look ${n}`; }
  const at = s.findIndex(x => x.name === l.name); if (at < 0) s.push(l); else s[at] = l; if (!write(STORE, s)) { toast('This browser won’t let the studio save looks.'); return; } look.name = l.name; $('lookName').value = l.name; write(LAST + '-' + BOYS[me].id, look); drawLooks();
  const temp = Object.values(l.set).some(x => x && x.startsWith('in')); toast(temp ? `Saved “${l.name}”. Its imported items only last until you close the page.` : at < 0 ? `Saved “${l.name}”.` : `Updated “${l.name}”.`);
};
$('shot').onclick = () => { $('snap').returnValue = ''; $('snap').showModal(); };
$('snap').addEventListener('close', () => {
  const how = $('snap').returnValue; if (how !== 'back' && how !== 'clear') return; const w = 2000, asp = filmAsp(), W = asp > 1 ? w : Math.round(w * asp), H = asp > 1 ? Math.round(w / asp) : w, c = el('canvas', {width: W, height: H}), x = c.getContext('2d');
  if (how === 'back') backdrop(x, W, H);
  asFilm(asp, () => paintAll([...(how === 'back' ? behind() : []), ...backFirst().map(i => as(i, () => [hero.scene, camOf(i)]))], x, 0, 0, W, H)); const name = `${duo ? 'bagel boys' : look.name || 'bagel boy'} ${Math.round(T * FPS)}`;
  c.toBlob(b => { const a = el('a', {href: URL.createObjectURL(b), download: name.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '.png'}); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9e3); toast(how === 'back' ? 'Saved a picture with the background.' : 'Saved a picture with a transparent background.'); });
});
document.querySelectorAll('[data-tab]').forEach(b => { b.onclick = () => { document.querySelectorAll('[data-tab]').forEach(x => mark(x, x === b)); document.querySelectorAll('.panel').forEach(p => p.classList.toggle('show', p.id === b.dataset.tab)); document.body.classList.toggle('acting', b.dataset.tab === 'moves'); drawTracks(); }; }); $('outfit').classList.add('show');
