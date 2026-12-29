// ---------- saving a video. Every frame is drawn from the timeline and packed into an MP4 here in the browser, so it never drops a frame and nothing is uploaded
const MUXER = 'https://cdn.jsdelivr.net/npm/mp4-muxer@5.2.1/build/mp4-muxer.min.mjs', SIZES = {wide: [16 / 9, 1], tall: [1, 16 / 9], square: [1, 1]}, RATES = {1080: 9e6, 1440: 16e6, 2160: 34e6}, RATE = 48000; let filming = null;      // filming = {stop} while a video is being made: the stage waits
// ---------- scenes: a place to stand in. The room is drawn first, by the same camera, so the boys really stand in it and things in front of them cover them
const SETS = {punggol: {name: 'Punggol', file: 'assets/scene-punggol.glb'}}, LENS = 26, ROOM = {tall: 3.2, mid: 1.36}, rooms = {};      // a wider lens than on a plain background, or the room would look flat
const INSIDE = {back: c => c.z > -1.5, left: c => c.x > -3.9, right: c => c.x < 3.2, front: c => c.z < 5, top: c => c.y < 3.4, floor: () => true};      // a side is only drawn while the camera is on the inner side of it
const room = () => rooms[back.set]?.scene ? rooms[back.set] : null;
async function openRoom(id) {
  if (rooms[id]) return rooms[id].wait; const r = rooms[id] = {}; return r.wait = (async () => {
    if (location.protocol === 'file:' && !window.SETS) await new Promise((ok, no) => document.head.append(el('script', {src: 'assets/scenes-inline.js', onload: ok, onerror: no})));
    const g = await loader.loadAsync(window.SETS?.[id] || SETS[id].file), s = new THREE.Scene(); r.sides = {};
    for (const m of [...g.scene.children]) { const side = m.name.split('_')[0], o = m.material, see = /net/.test(o.name); if (o.map) o.map.anisotropy = 8; m.material = new THREE.MeshBasicMaterial({map: o.map, vertexColors: !!m.geometry.attributes.color, side: o.side, transparent: false, alphaTest: see ? .45 : 0, toneMapped: false}); (r.sides[side] ??= new THREE.Group()).add(m); }
    s.add(...Object.values(r.sides)); r.under = BOYS.map(() => { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 40), new THREE.MeshBasicMaterial({color: '#14110f', transparent: true, opacity: .34, depthWrite: false})); m.rotation.x = -Math.PI / 2; m.scale.set(.46, .3, 1); m.position.y = .006; s.add(m); return m; }); r.scene = s;
  })().catch(e => { delete rooms[id]; throw e; });
}
function behind() {      // what is drawn before the boys
  const r = room(); if (!r) return []; for (const k in r.sides) r.sides[k].visible = INSIDE[k]?.(eye.position) ?? true; const on = onStage(); r.under.forEach((m, i) => { const p = scene.place[i]; m.visible = on.includes(i); m.position.x = p.x; m.position.z = p.z; m.rotation.z = p.r * Math.PI / 180; }); return [[r.scene, eye]];
}
let stood = null; function enter() {      // called whenever the background changes
  const id = back.set, now = () => { const k = room() ? id : null; if (k !== stood) { stood = k; user = false; look0(view.deg); } document.querySelectorAll('#sets button').forEach(b => mark(b, b.dataset.set === back.set)); };
  if (id && !room()) openRoom(id).then(() => { if (back.set === id) now(); }, e => { console.error(e); back.set = null; setBack(); toast(`Couldn’t load ${SETS[id].name}.`); }); now();
}
for (const [id, s] of Object.entries(SETS)) { const b = el('button', {className: 'btn', textContent: s.name}); b.dataset.set = id; b.onclick = () => setBack({set: id, pic: false}); $('sets').append(b); }
function backdrop(x, W, H) { x.fillStyle = back.color; x.fillRect(0, 0, W, H); if (back.pic) { const p = pic.img, k = Math.max(W / p.naturalWidth, H / p.naturalHeight), a = p.naturalWidth * k, b = p.naturalHeight * k; x.drawImage(p, (W - a) / 2, (H - b) / 2, a, b); } }
function bubble(x, i, text, W, H, both) {      // the same speech bubble as on the stage, above his head
  const f = Math.round(Math.min(W, H) * .034), most = Math.min(f * 24, W * (both ? .46 : .86)); x.font = `500 ${f}px Chillax, system-ui, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
  const wrap = m => { const out = ['']; for (const w of text.split(' ')) { const t = out.at(-1) ? out.at(-1) + ' ' + w : w; if (x.measureText(t).width > m && out.at(-1)) out.push(w); else out[out.length - 1] = t; } return out; }; let rows = wrap(most - f * 2); if (rows.length > 1) for (let m = most - f * 2; m > f * 4; m -= f / 2) { const r = wrap(m); if (r.length > rows.length) break; rows = r; }
  const w = Math.max(...rows.map(r => x.measureText(r).width)) + f * 2, h = rows.length * f * 1.35 + f, v = new THREE.Vector3(scene.place[i].x, 1.72, scene.place[i].z).project(eye), px = (v.x + 1) / 2 * W, cx = Math.max(w / 2 + f, Math.min(W - w / 2 - f, px)), y = Math.max(f, (1 - v.y) / 2 * H - h - f * .8), tip = Math.max(cx - w / 2 + f * 1.4, Math.min(cx + w / 2 - f * 1.4, px)), s = f * .13;
  x.lineWidth = s; x.lineJoin = 'round'; x.strokeStyle = '#14110f'; x.fillStyle = '#fff'; x.beginPath(); x.roundRect(cx - w / 2, y, w, h, f * .95); x.fill(); x.stroke(); x.beginPath(); x.moveTo(tip - f * .5, y + h - s / 2); x.lineTo(tip, y + h + f * .55); x.lineTo(tip + f * .5, y + h - s / 2); x.fill(); x.beginPath(); x.moveTo(tip - f * .5, y + h); x.lineTo(tip, y + h + f * .55); x.lineTo(tip + f * .5, y + h); x.stroke();
  x.fillStyle = '#14110f'; rows.forEach((r, n) => x.fillText(r, cx, y + f * .5 + f * 1.35 * (n + .5)));
}
function zoomFor(a, v = eye.position.clone().sub(orbit.target), asp = filmAsp(), own = user) {      // how much further back (or closer) the camera goes so the picture fits another shape. A zoom chosen by hand is kept
  if (Math.abs(asp - a) < .01) return 1; const high = 2 * v.length() * Math.tan(lens() * Math.PI / 360), r = Math.atan2(v.x, v.z), across = onStage().map(i => scene.place[i].x * Math.cos(r) - scene.place[i].z * Math.sin(r)), need = (Math.max(...across) - Math.min(...across) + REACH * 2) / (high * a);
  return own ? Math.max(1, Math.min(asp / a, need)) : Math.max((room() ? ROOM.tall : 2.6) / high, need); }
function filmFrame(x, time, W, H, words) {      // one finished frame, seen from the camera on the stage
  const was = [eye.position.clone(), eye.quaternion.clone(), wrapped, orbit.target.clone(), user, glass], a = W / H, s = shotAt(time); wrapped = false;
  if (s) shotPose(s, time - s.at, a); else { if (away) { eye.position.copy(ownView.p); orbit.target.copy(ownView.t); user = ownView.user; glass = ownView.g; } eye.position.sub(orbit.target).multiplyScalar(zoomFor(a)).add(orbit.target); if (!user) onFloor(a); eye.lookAt(orbit.target); } eye.fov = lens(); eye.aspect = a; eye.updateProjectionMatrix(); eye.updateMatrixWorld();
  try { backdrop(x, W, H); const on = backFirst(), list = on.map(i => { const cam = camOf(i); return as(i, () => { const p = bodyAt(time); hero.pose(p.id, p.t, p.from, p.k, lipsAt(time)); puff.draw(smokeAt(time), look.set.cigarette, cam); return [hero.scene, cam]; }); }); paintAll([...behind(), ...list], x, 0, 0, W, H); if (words) for (const i of on) { const l = as(i, () => lipsAt(time)); if (l && l.u < l.line.len) bubble(x, i, l.line.text, W, H, on.length > 1); } }
  finally { eye.position.copy(was[0]); eye.quaternion.copy(was[1]); wrapped = was[2]; orbit.target.copy(was[3]); user = was[4]; glass = was[5]; aim(); eye.updateMatrixWorld(); }
}
async function soundtrack(secs) {      // the lines, mixed at the moments they are said
  const L = onStage().flatMap(i => scene.says[i]); if (!L.length) return null; if (location.protocol === 'file:' && !window.VOICES) await new Promise((ok, no) => { document.head.append(el('script', {src: 'assets/voice-inline.js', onload: ok, onerror: no})); });
  const mix = new OfflineAudioContext(2, Math.ceil(secs * RATE), RATE), got = {}; for (const id of new Set(L.map(b => b.id))) { const r = await fetch(window.VOICES?.[id] || LINES.get(id).file); if (!r.ok) throw new Error('voice ' + id); got[id] = await mix.decodeAudioData(await r.arrayBuffer()); }
  for (const b of L) { const s = mix.createBufferSource(); s.buffer = got[b.id]; s.connect(mix.destination); s.start(Math.max(b.at, 2048 / RATE)); } return mix.startRendering();
}
const firstOf = async (list, ok) => { for (const c of list) try { if (await ok(c)) return c; } catch {} return null; };
async function makeVideo([W, H], words, job, tell) {
  if (!window.VideoEncoder) throw Object.assign(new Error('no encoder'), {say: 'This browser can’t make videos. Try an up-to-date Chrome, Edge or Safari.'}); const secs = total(), N = Math.max(1, Math.round(secs * FPS)), {Muxer, ArrayBufferTarget} = await import(MUXER);
  const vc = c => ({codec: c, width: W, height: H, bitrate: RATES[Math.min(W, H)], framerate: FPS}), codec = await firstOf(['avc1.640028', 'avc1.640032', 'avc1.640033', 'avc1.4d0033', 'avc1.42e033', 'vp09.00.51.08'], async c => (await VideoEncoder.isConfigSupported(vc(c))).supported); if (!codec) throw Object.assign(new Error('no codec'), {say: 'This browser can’t make a video at that quality. Try a lower one.'});
  const track = await soundtrack(N / FPS), ac = c => ({codec: c, sampleRate: RATE, numberOfChannels: 2, bitrate: 160e3}), voices = track && window.AudioEncoder ? await firstOf(['mp4a.40.2', 'opus'], async c => (await AudioEncoder.isConfigSupported(ac(c))).supported) : null;
  const target = new ArrayBufferTarget(), mux = new Muxer({target, fastStart: 'in-memory', firstTimestampBehavior: 'offset', video: {codec: codec.startsWith('avc') ? 'avc' : 'vp9', width: W, height: H, frameRate: FPS}, ...(voices ? {audio: {codec: voices === 'opus' ? 'opus' : 'aac', sampleRate: RATE, numberOfChannels: 2}} : {})}); let bad = null; const fail = e => { bad ??= e; };
  const video = new VideoEncoder({output: (c, m) => mux.addVideoChunk(c, m), error: fail}), audio = voices ? new AudioEncoder({output: (c, m) => mux.addAudioChunk(c, m), error: fail}) : null, c = el('canvas', {width: W, height: H}), x = c.getContext('2d', {alpha: false});
  try {
    video.configure(vc(codec)); if (audio) { audio.configure(ac(voices)); const n = track.length, step = RATE / 10, early = voices === 'opus' ? 0 : 2048;      // AAC encoders put about this many silent samples in front
       for (let i = 0; i < n; i += step) { const k = Math.min(step, n - i), d = new Float32Array(k * 2); for (const ch of [0, 1]) d.set(track.getChannelData(ch).subarray(i + early, i + early + k), ch * k); const a = new AudioData({format: 'f32-planar', sampleRate: RATE, numberOfFrames: k, numberOfChannels: 2, timestamp: Math.round(i / RATE * 1e6), data: d}); audio.encode(a); a.close(); } }
    const rest = new MessageChannel(), breathe = () => new Promise(r => { rest.port1.onmessage = r; rest.port2.postMessage(0); });      // lets the page react, and keeps going in a background tab
    for (let i = 0; i < N; i++) { filmFrame(x, i / FPS, W, H, words); const f = new VideoFrame(c, {timestamp: Math.round(i / FPS * 1e6), duration: Math.round(1e6 / FPS)}); video.encode(f, {keyFrame: i % (FPS * 2) === 0}); f.close(); tell(i + 1, N); do await breathe(); while (video.encodeQueueSize > 6 && !bad && !job.stop); if (bad) throw bad; if (job.stop) return null; }
    await video.flush(); if (audio) await audio.flush(); if (bad) throw bad; if (job.stop) return null; mux.finalize(); return {blob: new Blob([target.buffer], {type: 'video/mp4'}), silent: !!track && !voices};
  } finally { for (const e of [video, audio]) if (e && e.state !== 'closed') e.close(); }
}
$('film').onclick = () => { hush(); const s = total(); const n = scene.cam.length; $('filmNote').textContent = `The whole timeline, ${s.toFixed(1)} seconds, ${n ? `with your ${n === 1 ? 'camera shot' : n + ' camera shots'}` : 'from where the camera is now'}.`; if (guide) $('reel').querySelector(`[name=shape][value=${guide}]`).checked = true; $('filmWords').parentNode.hidden = !onStage().some(i => scene.says[i].length); filmState(false); $('reel').showModal(); };
const filmState = busy => { $('reelSet').hidden = busy; $('reelRun').hidden = !busy; $('reelGo').hidden = busy; };
const stopFilm = () => { if (filming) filming.stop = true; }; $('reelNo').onclick = () => { stopFilm(); $('reel').close(); }; $('reel').addEventListener('close', stopFilm);
$('reel').querySelector('form').onsubmit = async e => {
  e.preventDefault(); if (filming) return; const job = filming = {stop: false}, chosen = n => $('reel').querySelector(`[name=${n}]:checked`).value, size = SIZES[chosen('shape')].map(v => Math.round(v * chosen('quality'))), bar = $('reelBar'), say = $('reelSay'); bar.value = 0; say.textContent = 'Getting ready'; filmState(true); hush(); await document.fonts?.load('500 32px Chillax').catch(() => {});
  try { const r = await makeVideo(size, $('filmWords').checked, job, (i, n) => { bar.max = n; bar.value = i; say.textContent = i === n ? 'Finishing' : `Frame ${i} of ${n}`; });
    if (r) { const url = URL.createObjectURL(r.blob), a = el('a', {href: url, download: (duo ? 'bagel-boys' : (look.name || 'bagel boy').toLowerCase().replace(/[^a-z0-9]+/g, '-')) + `-${chosen('quality')}p.mp4`}); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 6e4); $('reel').close(); toast(r.silent ? 'Saved the video without sound, because this browser can’t add it. Chrome and Edge can.' : 'Saved the video.'); } }
  catch (err) { console.warn(err); $('reel').close(); toast(err.say || 'The video couldn’t be made. Check your internet connection and try again.'); }
  finally { filming = null; R.setSize(16, 16, false); }
};
addEventListener('keydown', e => { if (!booted || document.querySelector('dialog[open]')) return; const typing = /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName) && e.target.type !== 'checkbox' && e.target.type !== 'range'; if (typing) return; if ((e.metaKey || e.ctrlKey) && !e.shiftKey && e.key.toLowerCase() === 'z') { e.preventDefault(); $('undo').click(); return; } if (e.target.tagName === 'BUTTON') return; if (e.key === ' ') { e.preventDefault(); $('play').click(); } if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1); if ((e.key === 'Delete' || e.key === 'Backspace') && picked) { e.preventDefault(); remove(); } if (e.key === 'Escape') pick(null); });

