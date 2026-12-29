// ---------- projects: everything on the stage under one name. Both outfits, the timeline, where they stand, the background and the camera. Kept in this browser; a file carries one to another computer
const KIND = 'bagelboys-project', flat = o => Object.fromEntries(Object.entries(o || {}).filter(e => e[1]).sort((a, b) => a[0] < b[0] ? -1 : 1)), near = v => Math.round(v * 1000) / 1000;
let proj = {id: null, name: '', was: '', sig: null, ...read(PROJ, {})}, stirT;
const picked2 = p => ({color: p.color, set: p.set || null, pic: p.pic ? p.pid || 1 : 0});
const setup = () => ({looks: BOYS.map((b, i) => as(i, () => copy(look))), scene: {acts: scene.acts.map(l => l.map(({k, ...b}) => ({...b}))), says: scene.says.map(l => l.map(({k, ...b}) => ({...b}))), place: scene.place.map(p => ({...p})), cam: scene.cam.map(({k, ...b}) => ({...b}))}, back: {color: back.color, set: back.set || null, pic: back.pic, pid: back.pid || 1}});
const fresh = () => ({looks: BOYS.map(b => { const l = clean(C.LOOKS.find(l => l.name === b.name) || C.LOOKS[0]); l.set.skin = b.id; return l; }), scene: {acts: [[], []], says: [[], []], place: HOME.map(p => ({...p}))}, back: {color: BACKS.Sage, set: null, pic: false}, duo: true});
const sigOf = s => JSON.stringify([s.looks.map(l => [flat(l.set), flat(l.paint)]), ['acts', 'says'].map(k => s.scene[k].map(l => l.map(b => [b.id, near(b.at), b.n || 1]))), s.scene.place.map(p => [near(p.x), near(p.z), near(p.r)]), picked2(s.back), ...(s.scene.cam?.length ? [s.scene.cam.map(b => [near(b.at), near(b.dur), b.who, b.size, b.move, near(b.deg || 0), b.view ? [...b.view.eye, ...b.view.to] : 0])] : [])]);      // what counts as a change. Turning the camera does not
const dirty = () => sigOf(setup()) !== (proj.sig ?? sigOf(fresh())) || (proj.id ? proj.name !== proj.was : !!proj.name.trim());
function drawProject() {
  if (!booted) return; const d = dirty(), b = $('keepProj'), done = !!proj.id && !d; if (document.activeElement !== $('projName')) $('projName').value = proj.name; b.classList.toggle('main', !done); b.querySelector('.long').textContent = done ? 'Saved' : 'Save project'; b.querySelector('.short').textContent = done ? 'Saved' : 'Save'; b.setAttribute('aria-label', done ? 'Project saved' : 'Save project'); }
const stay = () => { write(PROJ, proj); drawProject(); };
stir = () => { clearTimeout(stirT); stirT = setTimeout(drawProject, 120); };
const allProjects = async () => (await shelf(s => s.getAll(IDBKeyRange.bound('p:', 'p:\uffff')))).sort((a, b) => b.at - a.at), putProject = p => shelf(s => s.put(p, 'p:' + p.id));
const NOKEEP = 'This browser won’t let the studio save projects. Private windows often block it.';
const borrowed = s => s.looks.some(l => Object.values(l.set).some(x => /^in\d/.test(x || ''))) || s.scene.acts.flat().some(b => /^in\d/.test(b.id));
async function saveProject(ask = !proj.id && !proj.name.trim()) {      // true = saved
  let name = proj.name.trim() || 'Untitled project'; if (ask) { name = await nameIt('Name this project', '', 'Save project'); if (!name) return false; }
  const s = setup(), sig = sigOf(s), c = el('canvas', {width: 320, height: 200}); filmFrame(c.getContext('2d'), T, 320, 200, false);
  try { const id = proj.id || newId(); name = freeName(name.slice(0, 40), await allProjects(), id); await putProject({...s, id, name, at: Date.now(), duo, guide, cam: (v => ({user: v.user, deg: v.deg, lens: v.g, eye: v.p.toArray(), to: v.t.toArray()}))(viewNow()), picture: back.pic ? pic.blob : null, thumb: c.toDataURL('image/jpeg', .85)}); proj = {id, name, was: name, sig}; }
  catch (e) { console.warn(e); toast(NOKEEP); return false; }
  $('projName').value = name; stay(); toast(borrowed(s) ? `Saved “${name}”. Its imported items only last until you close the page.` : `Saved “${name}”.`); return true;
}
async function safe() {      // before something else takes the stage: true = go on
  if (!dirty()) return true; const r = await sure('Save your changes first?', proj.name.trim() ? `“${proj.name.trim()}” has changes that aren’t saved.` : 'What’s on the stage isn’t saved as a project yet.', 'Save', 'Don’t save'); return r === 'yes' ? saveProject() : r === 'no'; }
async function stageIt(p) {      // put a whole setup on the stage. Returns whether something it uses is missing
  const lost = p.looks.some(l => Object.entries(l.set).some(([k, v]) => v && !slots[k]?.items.has(v))) || p.scene.acts.flat().some(b => !clips.has(b.id)) || p.scene.says.flat().some(b => !LINES.has(b.id)); if (p.back.set && SETS[p.back.set]) try { await openRoom(p.back.set); } catch {}
  if (p.back.pic && p.picture) try { await hang(p.picture); shelf(s => s.put(p.picture, 'back')).catch(() => {}); } catch {}
  hush(); pick(null); if (away) { away = false; } select(-1); BOYS.forEach((b, i) => as(i, () => { look = clean(p.looks[i] || {}); look.set.skin = b.id; apply(); jump = null; })); load(p.scene); past.length = 0; T = 0; wrapped = false; changed();
  setBack({color: p.back.color, set: p.back.set || null, pic: !!(p.back.pic && p.picture), pid: p.back.pid || 1}); view.deg = p.cam?.deg || 0; user = false; setGuide(p.guide); show(p.duo !== false); air(true); markView(view.deg);
  if (p.cam?.user) { orbit.enableDamping = false; orbit.update(); orbit.enableDamping = !calm; user = true; orbit.target.fromArray(p.cam.to); eye.position.fromArray(p.cam.eye); glass = p.cam.lens || 0; aim(); orbit.update(); }      // the first update uses up any glide left from the last drag, or it would push the camera off
  BOYS.forEach((b, i) => drawWho(i)); return lost;
}
async function openProject(p, quiet) { const lost = await stageIt(p); proj = {id: p.id, name: p.name, was: p.name, sig: sigOf(setup())}; $('projName').value = p.name; stay(); if (!quiet) toast(lost ? `Opened “${p.name}”. Something it used was imported and isn’t here any more.` : `Opened “${p.name}”.`); }
async function drawProjects(focus) {
  let list; try { list = await allProjects(); } catch { toast(NOKEEP); return false; } const box = $('projList'); box.replaceChildren(); $('noProj').hidden = list.length > 0;
  for (const p of list) {
    const now = p.id === proj.id, open = el('button', {type: 'button', className: 'open'}, el('img', {src: p.thumb, alt: ''}), el('span', {}, el('strong', {textContent: p.name}), el('small', {textContent: now ? `Open now. Saved ${day(p.at).replace('Today', 'today')}` : day(p.at)}))); open.setAttribute('aria-label', now ? `${p.name}, open now` : `Open ${p.name}`);
    open.onclick = async () => { if (now && !dirty()) { $('projects').close(); return; } if (now) { if (await sure('Go back to the saved version?', `The changes you made to “${p.name}” since you saved it will be lost.`, 'Go back') !== 'yes') return; } else if (!await safe()) return; box.classList.add('busy'); try { await openProject(p); $('projects').close(); } finally { box.classList.remove('busy'); } };
    const act = (label, f) => { const b = el('button', {type: 'button', className: 'txt', textContent: label}); b.setAttribute('aria-label', `${label} ${p.name}`); b.onclick = f; return b; };
    const row = el('li', {className: now ? 'on' : ''}, open, el('div', {}, act('Rename', async () => { const n = await nameIt('Rename project', p.name, 'Rename'); if (!n) return; p.name = freeName(n.slice(0, 40), list, p.id); await putProject(p); if (now) { proj.name = proj.was = p.name; $('projName').value = p.name; stay(); } drawProjects(p.id); }),
      act('Duplicate', async () => { const q = {...p, id: newId(), name: freeName(`${p.name.slice(0, 35)} copy`, list), at: Date.now()}; await putProject(q); drawProjects(q.id); }), act('Export', () => exportProject(p)),
      act('Delete', async () => { if (await sure(`Delete “${p.name}”?`, now ? 'This can’t be undone. What’s on the stage stays there, unsaved.' : 'This can’t be undone. Export it first if you may want it later.', 'Delete') !== 'yes') return; await shelf(s => s.delete('p:' + p.id)); if (now) { proj = {id: null, name: p.name, was: '', sig: null}; stay(); } drawProjects(true); toast(`Deleted “${p.name}”.`); }))); row.dataset.id = p.id; box.append(row);
  }
  if (focus) (box.querySelector(`[data-id="${focus}"] .open`) || box.querySelector('.open') || $('newProj')).focus(); return true;
}
async function exportProject(p) {
  const {id, at, thumb, picture, ...rest} = p, a = el('a', {href: URL.createObjectURL(new Blob([JSON.stringify({kind: KIND, version: 1, ...rest, picture: picture ? await asURL(picture) : null})], {type: 'application/json'})), download: (p.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'project') + '.bagelboys.json'}); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9e3); toast(borrowed(p) ? 'Exported. Imported outfits and actions aren’t in the file.' : `Exported “${p.name}”.`); }
function readProject(j) {      // a file could hold anything, so only what is understood is taken over
  if (j?.kind !== KIND || !Array.isArray(j.looks) || !j.scene) throw new Error('not a project'); const num = (v, lo, hi, d = 0) => Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d, words = o => Object.fromEntries(Object.entries(o && typeof o === 'object' ? o : {}).filter(([k, v]) => slots[k] && (v === null || typeof v === 'string' && v.length < 60))), three = v => Array.isArray(v) && v.length === 3 && v.every(n => Number.isFinite(n) && Math.abs(n) < 100);
  const row = l => (Array.isArray(l) ? l : []).slice(0, 200).filter(b => b && typeof b.id === 'string').map(b => ({id: b.id, at: num(b.at, 0, 3600), n: num(b.n, 1, 60, 1), dur: Number.isFinite(b.dur) ? b.dur : undefined, lead: num(b.lead, 0, 60)}));
  return {id: newId(), at: Date.now(), name: String(j.name || 'Imported project').slice(0, 40), looks: [0, 1].map(i => ({name: String(j.looks[i]?.name || BOYS[i].name).slice(0, 40), set: words(j.looks[i]?.set), paint: Object.fromEntries(Object.entries(words(j.looks[i]?.paint)).filter(e => e[1]))})), scene: {acts: [0, 1].map(i => row(j.scene.acts?.[i])), says: [0, 1].map(i => row(j.scene.says?.[i])), place: [0, 1].map(i => { const p = j.scene.place?.[i]; return {x: num(p?.x, -5, 5, HOME[i].x), z: num(p?.z, -5, 5, HOME[i].z), r: num(p?.r, -3600, 3600, HOME[i].r)}; }), cam: cleanCam(j.scene.cam).map(({k, ...b}) => b)}, guide: Object.hasOwn(RATIO, j.guide ?? '') ? j.guide : null,
    back: {color: /^#[0-9a-f]{6}$/i.test(j.back?.color) ? j.back.color : BACKS.Sage, set: Object.hasOwn(SETS, j.back?.set ?? '') ? j.back.set : null, pic: !!j.back?.pic, pid: Date.now()}, duo: j.duo !== false, cam: j.cam && three(j.cam.eye) && three(j.cam.to) ? {user: !!j.cam.user, deg: num(j.cam.deg, -360, 360), lens: num(j.cam.lens, 0, 90), eye: j.cam.eye, to: j.cam.to} : null, picture: typeof j.picture === 'string' && /^data:image\/(webp|png|jpeg);base64,/.test(j.picture) ? j.picture : null};
}
async function openFile(file) {
  if (!booted || !file) return; let p; try { p = readProject(JSON.parse(await file.text())); if (p.picture) p.picture = await (await fetch(p.picture)).blob(); } catch (e) { console.warn(e); toast(`${file.name} isn’t a Bagel Boys project.`); return; }
  if (!await safe()) return; try { p.name = freeName(p.name, await allProjects()); } catch {} const lost = await stageIt(p); proj = {id: null, name: p.name, was: '', sig: null}; if (await saveProject()) toast(lost ? `Opened “${p.name}” and saved it here. Something it used was imported and isn’t in the file.` : `Opened “${p.name}” and saved it here.`); $('projects').close();
}
$('projBtn').onclick = async () => { if (await drawProjects()) $('projects').showModal(); }; $('projClose').onclick = () => $('projects').close();
$('newProj').onclick = async () => { if (!await safe()) return; await stageIt(fresh()); proj = {id: null, name: '', was: '', sig: null}; $('projName').value = ''; stay(); $('projects').close(); toast('Started a new project.'); };
$('openProj').onclick = () => $('projFile').click(); $('projFile').onchange = e => { openFile(e.target.files[0]); e.target.value = ''; };
$('projName').oninput = e => { proj.name = e.target.value; stay(); }; $('projName').onkeydown = e => { if (e.key === 'Enter') { e.target.blur(); saveProject(); } }; $('projName').onblur = () => { if (proj.id && !proj.name.trim()) { proj.name = proj.was; stay(); } };
let saving = false; const keepIt = async () => { if (saving) return; saving = true; try { await saveProject(); } finally { saving = false; } }; $('keepProj').onclick = keepIt;
addEventListener('keydown', e => { if ((e.metaKey || e.ctrlKey) && !e.shiftKey && e.key.toLowerCase() === 's') { e.preventDefault(); if (booted && !document.querySelector('dialog[open]')) keepIt(); } });

