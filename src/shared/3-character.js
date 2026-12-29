// ---------- recolouring: only the item's own colour changes, so ink lines, laces and shading stay
const PAINT = {vivid: [1, .73], gold: [1, .871], grey: [2, .0637], white: [3, .92], wool: [4, .174], denim: [4, .209], navy: [5, .117], blot: [7, .84], wash: [6, .061], silk: [2, .0265]}, CLEAR = new THREE.DataTexture(new Uint8Array(4), 1, 1); CLEAR.needsUpdate = true;
function paintable(src) {
  const m = src.clone(); m.toneMapped = false; m.userData.u = {uMode: {value: 0}, uBase: {value: 1}, uTint: {value: new THREE.Color()}, uMul: {value: new THREE.Color(1, 1, 1)}, uTop: {value: CLEAR}, uTattoo: {value: CLEAR}, uBack: {value: 0}};
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, m.userData.u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uBack;').replace('#include <project_vertex>', '#include <project_vertex>\nif (uBack > 0.) { vec4 b = projectionMatrix * (mvPosition - vec4(0., 0., uBack, 0.)); gl_Position.z = b.z / b.w * gl_Position.w; }');      // uBack = metres further from the camera when deciding what covers what; the picture itself does not move
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform int uMode; uniform float uBase; uniform vec3 uTint; uniform vec3 uMul; uniform sampler2D uTop; uniform sampler2D uTattoo;').replace('#include <map_fragment>', `#include <map_fragment>
      #ifdef USE_MAP
      { vec4 a = texture2D(uTop, vMapUv), b = texture2D(uTattoo, vMapUv); diffuseColor.rgb = mix(mix(diffuseColor.rgb, a.rgb, a.a), b.rgb, b.a); }
      #endif
      { vec3 c = diffuseColor.rgb; float hi = max(c.r, max(c.g, c.b)), lo = min(c.r, min(c.g, c.b)), sat = hi > 0. ? (hi - lo) / hi : 0.;
        if (uMode == 1) c = mix(c, uTint * hi / uBase, smoothstep(.35, .8, sat));
        else if (uMode == 2) { vec3 ink = vec3(.0070, .0056, .0048); c = mix(ink + (uTint - ink) * max(hi - .0075, 0.) / (uBase - .0075), c, smoothstep(uBase * 1.5, uBase * 3.5, hi)); }
        else if (uMode == 3) c = uTint * hi / uBase;
        else if (uMode == 4) c = mix(c, uTint * hi / uBase, smoothstep(.2, .4, sat));
        else if (uMode == 5) c = mix(c, uTint * hi / uBase, smoothstep(.36, .5, sat));
        else if (uMode == 7) c = mix(c, uTint * hi / uBase, smoothstep(.13, .24, hi));
        else if (uMode == 6) c = uTint * pow(hi / uBase, .6) * smoothstep(.004, .02, hi);
        diffuseColor.rgb = min(c * uMul, vec3(1.)); }`);
  };
  m.customProgramCacheKey = () => 'studio-paint'; return m;
}
const ratio = new THREE.Color(160, 116, 47), dark = new THREE.Color(90, 59, 14); const lin = c => new THREE.Color().setRGB(c.r / 255, c.g / 255, c.b / 255, THREE.SRGBColorSpace);
const DARK_TO_GOLD = (a => (a.r /= lin(dark).r, a.g /= lin(dark).g, a.b /= lin(dark).b, a))(lin(ratio));

const fits = new Map(); function fitted(g, f) {      // the same mesh with its points moved: [first height, step, count, hole height, hole reach, depth centre, width factors, depth factors, lift]
  let by = fits.get(g); if (!by) fits.set(g, by = new Map()); if (by.has(f)) return by.get(f); const [z0, dz, n, hz, hr, cy] = f, at = (k, z) => { const x = Math.min(n - 1.001, Math.max(0, (z - z0) / dz)), i = Math.floor(x), o = 6 + k * n + i; return f[o] + (f[o + 1] - f[o]) * (x - i); };
  const p = g.attributes.position, out = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const x = p.getX(i), h = p.getY(i), d = -p.getZ(i), k = Math.exp(-((Math.hypot(x, h - hz) / hr) ** 4)), a = at(0, h), b = at(1, h); out[i * 3] = x * (a + (1 - a) * k); out[i * 3 + 1] = h + at(2, h); out[i * 3 + 2] = -(cy + (d - cy) * (b + (1 - b) * k)); }
  const r = new THREE.BufferGeometry(); r.index = g.index; for (const [k, v] of Object.entries(g.attributes)) r.setAttribute(k, v); r.setAttribute('position', new THREE.BufferAttribute(out, 3)); r.morphAttributes = g.morphAttributes; r.morphTargetsRelative = g.morphTargetsRelative; r.groups = g.groups; by.set(f, r); return r;
}

const crops = new Map(); function cropped(g, y) {      // the same clothes without the part that is always hidden under a jacket, so a lifted thigh can never show through it
  let by = crops.get(g); if (!by) crops.set(g, by = new Map()); if (by.has(y)) return by.get(y); const p = g.attributes.position, ix = g.index.array, keep = [];
  for (let i = 0; i < ix.length; i += 3) if (Math.min(p.getY(ix[i]), p.getY(ix[i + 1]), p.getY(ix[i + 2])) < y) keep.push(ix[i], ix[i + 1], ix[i + 2]);
  const r = new THREE.BufferGeometry(); for (const [k, v] of Object.entries(g.attributes)) r.setAttribute(k, v); r.setIndex(keep); r.morphAttributes = g.morphAttributes; r.morphTargetsRelative = g.morphTargetsRelative; by.set(y, r); return r;
}

const tucks = new Map(); function tucked(g, over) {      // the same clothes pulled in just enough to stay inside the ones worn over them (cut-offs under the apron)
  let by = tucks.get(g); if (!by) tucks.set(g, by = new Map()); if (by.has(over)) return by.get(over);
  const A = 72, H = 14, q = over.attributes.position; over.computeBoundingBox(); const b = over.boundingBox, cz = (b.min.z + b.max.z) / 2, y0 = b.min.y, dy = (b.max.y - y0) / H, T = Array.from({length: H}, () => new Float32Array(A).fill(Infinity)), ang = (x, z) => (Math.atan2(z - cz, x) / Math.PI / 2 + 1) % 1 * A;
  for (let i = 0; i < q.count; i++) { const x = q.getX(i), z = q.getZ(i), h = Math.min(H - 1, Math.floor((q.getY(i) - y0) / dy)), a = Math.floor(ang(x, z)) % A; T[h][a] = Math.min(T[h][a], Math.hypot(x, z - cz)); }
  for (const t of T) { const f = Float32Array.from(t); for (let a = 0; a < A; a++) if (f[a] === Infinity) { let l = 1, r = 1; while (f[(a - l + A) % A] === Infinity && l < A) l++; while (f[(a + r) % A] === Infinity && r < A) r++; const u = f[(a - l + A) % A], v = f[(a + r) % A]; t[a] = (u * r + v * l) / (l + r); } }
  const p = g.attributes.position, out = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), d = Math.hypot(x, z - cz), a = ang(x, z), a0 = Math.floor(a) % A, h = Math.max(0, Math.min(H - 1.001, (y - y0) / dy - .5)), h0 = Math.floor(h), at = k => T[k][a0] + (T[k][(a0 + 1) % A] - T[k][a0]) * (a - Math.floor(a)), lim = at(h0) + (at(h0 + 1) - at(h0)) * (h - h0) - .034, n = d > lim ? lim + .014 * (1 - Math.exp(-(d - lim) / .03)) : d; out[i * 3] = x * n / d; out[i * 3 + 1] = y; out[i * 3 + 2] = cz + (z - cz) * n / d; }
  const r = new THREE.BufferGeometry(); r.index = g.index; for (const [k, v] of Object.entries(g.attributes)) r.setAttribute(k, v); r.setAttribute('position', new THREE.BufferAttribute(out, 3)); r.groups = g.groups; by.set(over, r); return r;
}

// ---------- one dressed character: the first file's skeleton wearing meshes from every file
const bare = i => i.replace(/^in\d+:/, '').replace(/^talk:.*/, 'talk'), isFree = i => C.CARRY.free.includes(bare(i));
class Character {
  constructor() {
    this.scene = new THREE.Scene(); this.root = clone(base.scene); this.scene.add(this.root); const sun = new THREE.DirectionalLight(0xffffff, 2.2); sun.position.set(-2, 4, 5); this.scene.add(sun, new THREE.HemisphereLight(0xffffff, 0xb9b0a4, 1.7)); this.bones = {};      // the boys' own shading is painted in; the lights are for new clothes with plain Blender materials
    const old = [];
    this.root.traverse(o => { if (o.isBone) this.bones[o.name] = o; if (o.isMesh) old.push(o); }); this.home = old[0].parent;
    this.main = old.find(o => o.morphTargetInfluences && partOf(o) === 'bagel'); old.forEach(o => { if (o !== this.main) o.removeFromParent(); }); this.main.visible = false; this.main.frustumCulled = false;      // kept hidden: the clips move its hole, the visible bagel copies it
    this.arm = Object.entries(this.bones).filter(([n]) => HOLD.arm.test(n)).map(([n, b]) => ({n, b, q: new THREE.Quaternion(), p: new THREE.Vector3(), hq: null, hp: null})); this.have = {}; this.mix = new THREE.AnimationMixer(this.root); this.acts = {}; this.cam = new THREE.PerspectiveCamera(FOV, 1, .1, 80);
  }
  worn(slot, id) {
    const key = slot + '/' + id; if (this.have[key]) return this.have[key];
    const out = []; for (const m of sources[id]?.parts[slot] || []) {
      const n = m.clone(false); n.name = 'worn_' + m.name; n.frustumCulled = false; n.visible = false; n.material = Array.isArray(m.material) ? m.material.map(paintable) : paintable(m.material);
      if (m.isSkinnedMesh) { const b = m.skeleton.bones.map(x => this.bones[x.name]); if (b.some(x => !x)) continue; n.bind(new THREE.Skeleton(b, m.skeleton.boneInverses), m.bindMatrix.clone()); this.home.add(n); }
      else { let p = m.parent; while (p && !this.bones[p.name]) p = p.parent; if (p) { const rel = p.matrixWorld.clone().invert().multiply(m.matrixWorld); rel.decompose(n.position, n.quaternion, n.scale); this.bones[p.name].add(n); } else { m.matrixWorld.decompose(n.position, n.quaternion, n.scale); this.root.add(n); } }
      n.userData.part = partOf(m); out.push(n);
    }
    return this.have[key] = out;
  }
  shape(look) {      // some clothes carry a body shape (body_fit): the bagel and the chain take it while they are worn
    let f = null; for (const [slot, id] of ['jacket', 'apron', ...Object.keys(look.set)].map(k => [k, look.set[k]])) if (id) for (const m of sources[id]?.parts[slot] || []) for (let o = m; o; o = o.parent) f ??= o.userData.body_fit || null;
    for (const slot of ['skin', 'chain']) { const id = look.set[slot]; if (id) for (const m of this.worn(slot, id)) if (slot === 'chain' || m.userData.part === 'bagel') { m.userData.plain ??= m.geometry; m.geometry = f ? fitted(m.userData.plain, f) : m.userData.plain; } }
    for (const [slot, s] of Object.entries(slots)) if (s.under?.[look.set[slot]]) { const k = [s.under[look.set[slot]]].flat().find(o => look.set[o]), over = k && this.worn(k, look.set[k]).find(m => !m.userData.layer); for (const m of this.worn(slot, look.set[slot])) { m.userData.plain ??= m.geometry; m.geometry = over ? tucked(m.userData.plain, over.geometry) : m.userData.plain; } }
    for (const [slot, s] of Object.entries(slots)) if (s.hidden && look.set[slot]) { const y = Object.entries(s.hidden).find(([k]) => look.set[k])?.[1]; for (const m of this.worn(slot, look.set[slot])) { m.userData.plain ??= m.geometry; const g = s.under?.[look.set[slot]] ? m.geometry : m.userData.plain; m.geometry = y ? cropped(g, y) : g; } }
  }
  dress(look) {
    this.shape(look);
    this.board = look.set.skateboard ? {id: look.set.skateboard, held: !C.VARIANTS.some(v => v.id === look.set.skateboard && v.ground)} : null;
    const layers = {uTop: CLEAR, uTattoo: CLEAR}; this.dangle = null; for (const l of Object.values(this.have)) l.forEach(m => { m.visible = false; });
    if (!look.set.cap) for (const f of Object.values(sources)) for (const m of Object.values(f.parts).flat()) if (m.userData.bare && m.userData.only === look.set.skin) layers.uTop = [m.material].flat()[0].map;      // no headwear: hide the shade painted for the cap, whatever else he wears
    for (const [slot, id] of Object.entries(look.set)) if (id && allowed(slot, look)) for (const m of this.worn(slot, id)) {
      if (m.userData.layer) { if (!m.userData.bare && (!m.userData.only || m.userData.only === look.set.skin)) layers[slot === 'tattoo' ? 'uTattoo' : 'uTop'] = [m.material].flat()[0].map; continue; }
      if (m.userData.hang) this.dangle = {slot, id, on: look.set[slots[slot].needs], spec: m.userData.hang};
      m.visible = true; const p = paintOf(slot, id), tint = look.paint[slot];
      for (const mat of [m.material].flat()) { const u = mat.userData.u; const skin = m.userData.part === 'forehead'; u.uMode.value = tint && p && !skin ? PAINT[p][0] : 0; if (tint && p) { u.uBase.value = PAINT[p][1]; u.uTint.value.set(tint); } u.uMul.value.setRGB(1, 1, 1); if (skin && look.set.skin === 'one') u.uMul.value.copy(DARK_TO_GOLD); }
    }
    for (const [slot, id] of Object.entries(look.set)) if (id) for (const m of this.worn(slot, id)) { const over = m.userData.part === 'leg' || slot === 'sock' || slot === 'shoe' ? 'shorts' : slot, h = Object.entries(slots[over]?.behind || {}).find(([k]) => look.set[k]); for (const mat of [m.material].flat()) if (mat.userData.u) mat.userData.u.uBack.value = h && look.set[over] ? h[1] : 0; }      // a lifted thigh never shows through a jacket: trousers, legs, socks and shoes count as further back together
    for (const m of this.worn('skin', look.set.skin)) for (const mat of [m.material].flat()) for (const k in layers) mat.userData.u[k].value = layers[k];      // paint that lies over the skin: tattoos, or the bare top of his head
  }
  act(id, twin) { const c = clips.get(id)?.clip || moves[id]; return this.acts[twin ? id + '~' : id] ??= this.mix.clipAction(twin ? c.clone() : c); }      // twin: the same clip once more, to fade from one place in it to another
  grip() {      // the arm that holds the board: the first frame of idle, with the bends set in outfits.js
    if (this.armed) for (const a of this.arm) { a.b.quaternion.copy(a.q); a.b.position.copy(a.p); }
    this.armed = false; const b = this.board; this.board = null; this.pose('idle', 0); this.board = b; const e = new THREE.Euler(), r = Math.PI / 180;
    for (const a of this.arm) { a.hq = a.b.quaternion.clone(); a.hp = a.b.position.clone(); for (const [n, d] of Object.entries(C.CARRY.bend)) if (new RegExp('^DEF-' + n + '_L$').test(a.n)) a.hq.multiply(new THREE.Quaternion().setFromEuler(e.set(d[0] * r, d[1] * r, d[2] * r))); }
    const was = this.arm.map(a => [a.b.quaternion.clone(), a.b.position.clone()]), H = C.CARRY.held, p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);      // where the board sits in that hand: from here on it moves with the hand, so the palm stays pressed to it
    for (const a of this.arm) { a.b.quaternion.copy(a.hq); a.b.position.copy(a.hp); } this.root.updateMatrixWorld(true);
    this.bones['DEF-body'].matrixWorld.clone().multiply(new THREE.Matrix4().compose(new THREE.Vector3(...H.at), new THREE.Quaternion().setFromEuler(new THREE.Euler(...H.turn.map(x => x * r), 'YXZ')), one)).decompose(p, q, s); this.inHand = this.bones['DEF-hand_L'].matrixWorld.clone().invert().multiply(new THREE.Matrix4().compose(p, q, one));
    this.arm.forEach((a, i) => { a.b.quaternion.copy(was[i][0]); a.b.position.copy(was[i][1]); });
  }
  get carries() { return !!(this.board?.held && moves.down && moves.up); }
  span(id) { const d = clips.get(id).dur; return this.carries && isFree(id) ? moves.down.duration + d + moves.up.duration : d; }      // how long an action takes with what he is carrying: some need the board put down first and picked up after
  seg(id, t) {      // which clip shows at t, and how far into it. mode: held = under his arm, off = on the ground. Before 0 he is still picking the board up from the last action
    if (!this.carries) return {clip: id, t, mode: this.board?.held ? 'held' : 'off'}; const a = moves.down.duration, u = moves.up.duration, d = clips.get(id).dur;
    if (!isFree(id)) return t < 0 ? {clip: 'up', t: Math.max(0, t + u), mode: 'up'} : {clip: id, t, mode: 'held'};
    return t < a ? {clip: 'down', t: Math.max(0, t), mode: 'down'} : t < a + d ? {clip: id, t: t - a, mode: 'off'} : {clip: 'up', t: Math.min(u, t - a - d), mode: 'up'};
  }
  gripped(g) { const T = C.CARRY.timing; return g.mode === 'held' || g.mode === 'down' && g.t <= T.open + 1e-4 || g.mode === 'up' && g.t >= T.closed - 1e-4; }      // is the board in his hand?
  fingers(g, thumb) { const T = C.CARRY.timing, f = (a, b) => { const x = Math.min(1, Math.max(0, (g.t - a) / (b - a))); return x * x * (3 - 2 * x); }; return g.mode === 'held' ? 1 : g.mode === 'down' ? 1 - f(...(thumb ? T.thumbOff : [T.open, T.opened])) : g.mode === 'up' ? f(...(thumb ? T.thumbOn : [T.on, T.closed])) : 0; }      // 1 = closed. The thumb stays flat until the hand is clear, or it would dip through the board
  carry(g, id, from, fid, k) {      // the board is either exactly where his closed hand holds it or lying on the ground, never in between
    const w = from ? 1 - k : 0, h = (g.mode === 'held' ? 1 - w : 0) + (from?.mode === 'held' ? w : 0), f = [false, true].map(q => this.fingers(g, q) * (1 - w) + (from ? this.fingers(from, q) * w : 0));
    this.armed = true; for (const a of this.arm) { a.q.copy(a.b.quaternion); a.p.copy(a.b.position); const x = /thumb/.test(a.n) ? f[1] : /index|middle|pinky/.test(a.n) ? f[0] : h; a.b.quaternion.slerp(a.hq, x); a.b.position.lerp(a.hp, h); }
    const wide = i => C.CARRY.wide[bare(i)] || 0, o = (g.mode === 'held' ? wide(id) * (1 - w) : 0) + (from?.mode === 'held' ? wide(fid) * w : 0); if (o) this.bones['DEF-upperarm_L'].quaternion.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, o * Math.PI / 180)));      // a wider arm for actions where a leg would hit the board
    const m = this.worn('skateboard', this.board.id)[0]; if (!m) return;
    if (this.gripped(g)) { this.root.updateMatrixWorld(true); this.bones['DEF-hand_L'].matrixWorld.clone().multiply(this.inHand).decompose(m.position, m.quaternion, new THREE.Vector3()); }
    else { m.position.set(...C.CARRY.ground.at); m.quaternion.setFromEuler(new THREE.Euler(...C.CARRY.ground.turn.map(x => x * Math.PI / 180), 'YXZ')); }
  }
  hang(a, b, k) {      // keys and the like: loose pieces on a point of the body, turned the way swingOf worked out
    const [x, y, z, l1] = this.dangle.spec, v = i => b ? b[i].clone().lerp(a[i], k).normalize() : a[i], M = new THREE.Matrix4(), X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(); this.root.updateMatrixWorld(true);
    const at = new THREE.Vector3(x, y, z).applyMatrix4(a.inv).applyMatrix4(this.bones['DEF-body_skin'].matrixWorld);
    this.worn(this.dangle.slot, this.dangle.id).forEach((m, i) => { Y.copy(v(i)).negate(); Z.copy(v(i + 3)); X.crossVectors(Y, Z).normalize(); Z.crossVectors(X, Y); m.quaternion.setFromRotationMatrix(M.makeBasis(X, Y, Z)); m.position.copy(at); if (i) m.position.addScaledVector(v(0), l1); });
  }
  pose(id, t, from, k = 1, lips = null) {      // show clip `id` at t seconds, optionally still fading from another pose
    const d = this.quiet ? null : this.dangle, sw = d && swingOf(id, d)(t), sf = d && from && k < 1 ? swingOf(from.id, d)(from.t) : null;
    if (this.board && !this.arm[0].hq) this.grip();      // first of all: it poses him itself, and that must be cleared away with the rest
    for (const a of Object.values(this.acts)) if (a.isRunning() || a.enabled) { a.setEffectiveWeight(0); }
    const g = this.seg(id, t), f = from && k < 1 ? this.seg(from.id, from.t) : null, set = (i, time, w, twin) => { const a = this.act(i, twin); a.enabled = true; a.paused = false; a.play(); a.setLoop(THREE.LoopOnce, 1); a.clampWhenFinished = true; const c = clips.get(i); a.time = Math.min(c?.rate ? time * c.rate % c.base : time, a.getClip().duration - 1e-5); a.setEffectiveWeight(w); };
    const same = f && f.clip === g.clip, mix = f && (!same || Math.abs(f.t - g.t) > .05); if (mix) set(f.clip, f.t, 1 - k, same); set(g.clip, g.t, mix ? k : 1); if (this.armed) for (const a of this.arm) { a.b.quaternion.copy(a.q); a.b.position.copy(a.p); } this.mix.update(0);
    if (lips) for (const n in lips.m) { const i = this.main.morphTargetDictionary[n], v = this.main.morphTargetInfluences; v[i] += (lips.m[n] - v[i]) * lips.x; }      // what he says shapes the hole, whatever his body does
    if (this.board) this.carry(g, id, f, from?.id, k); else this.armed = false;
    if (sw) this.hang(sw, sf, k);
    for (const l of Object.values(this.have)) for (const m of l) if (m.visible && m.userData.part === 'bagel' && m.morphTargetInfluences) for (let i = 0; i < m.morphTargetInfluences.length; i++) m.morphTargetInfluences[i] = this.main.morphTargetInfluences[i] ?? 0;
  }
}
const allowed = (slot, l) => { const s = slots[slot]; return !(s?.needs && (!l.set[s.needs] || s.fits && !s.fits.includes(l.set[s.needs])) || s?.not && [s.not].flat().some(k => l.set[k])); };      // can this slot be used with what he wears?
const paintOf = (slot, id) => { const p = slots[slot]?.paint; return p?.[id] || null; };
const ownOf = (slot, id) => { const o = slots[slot].own; return typeof o === 'string' ? o : o?.[id]; };

// ---------- drawing: one hidden renderer, copied to whichever 2D canvas needs it
const R = new THREE.WebGLRenderer({antialias: true, alpha: true}); R.setPixelRatio(1); R.setSize(16, 16, false); R.setScissorTest(true); R.setClearColor(0, 0); R.autoClear = false;
function paint(scene, cam, ctx, x, y, w, h) { paintAll([[scene, cam]], ctx, x, y, w, h); }
function paintAll(list, ctx, x, y, w, h) {
  const s = R.domElement; if (s.width < w || s.height < h) R.setSize(Math.max(s.width, w), Math.max(s.height, h), false);
  R.setViewport(0, 0, w, h); R.setScissor(0, 0, w, h); R.clear(); for (const [scene, cam] of list) R.render(scene, cam); ctx.drawImage(s, 0, s.height - h, w, h, x, y, w, h);
}
function frame(cam, asp, mid, tall, deg = 0, wide = 0) { cam.aspect = asp; const t = Math.max(tall, wide / asp), d = t / 2 / Math.tan(cam.fov * Math.PI / 360), a = -deg * Math.PI / 180; cam.position.set(mid.x + Math.sin(a) * d * -1, mid.y + d * .06, mid.z + Math.cos(a) * d); cam.lookAt(mid); cam.updateProjectionMatrix(); }
const fit = (c, d = Math.min(devicePixelRatio || 1, 2)) => { const w = Math.round(c.clientWidth * d), h = Math.round(c.clientHeight * d); if (w && h && (c.width !== w || c.height !== h)) { c.width = w; c.height = h; } return [c.width, c.height]; };

