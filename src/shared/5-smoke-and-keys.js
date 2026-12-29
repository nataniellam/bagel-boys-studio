// ---------- smoke. Worked out from the frame, not simulated, so scrubbing, stepping and saved pictures always show the right smoke
const SMOKE = {rate: 64, life: 1.7, rise: .29, sway: .036, thin: .007, wide: .02, ink: .0055,      // the thread off the lit end: circles a second, seconds, m/s, metres
  puffs: 26, blow: .8, puffLife: 1.75, reach: .50, lift: .34, spread: .10, big: .092, puffInk: .008};      // the breath out of the hole
const HOLE = new THREE.Vector3(0, .87, .27), paths = {}, rnd = n => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
function pathOf(id, cig) {      // where the lit end and the hole are through a clip, and when he breathes out
  const key = [id, cig, hero.carries].join('|'); if (paths[key]) return paths[key]; const g = ghost, was = g.board; g.board = hero.board; const total = g.span(id), t0 = g.carries && !isFree(id) ? -moves.up.duration : 0, n = Math.ceil((total - t0) * 48), tips = [], holes = [], dirs = [], shrink = g.main.morphTargetDictionary.hole_shrink; let out = null, held = false;
  const tip = tipOf(cig); if (!tip) { g.board = was; return paths[key] = {none: true}; }
  const bagel = g.worn('skin', C.FILES[0].id).find(m => m.userData.part === 'bagel'), bi = bagel.geometry.attributes.skinIndex.getX(0), body = bagel.skeleton.bones[bi], hole = HOLE.clone().applyMatrix4(bagel.skeleton.boneInverses[bi]), front = HOLE.clone().add(new THREE.Vector3(0, 0, .1)).applyMatrix4(bagel.skeleton.boneInverses[bi]);
  for (let i = 0; i <= n; i++) { const at = t0 + i / n * (total - t0); g.pose(id, at); g.root.updateMatrixWorld(true); tips.push(tip.at.clone().applyMatrix4(tip.bone.matrixWorld)); const h = hole.clone().applyMatrix4(body.matrixWorld); holes.push(h); dirs.push(front.clone().applyMatrix4(body.matrixWorld).sub(h).normalize()); const s = g.main.morphTargetInfluences[shrink] || 0; if (s > .8) held = true; else if (held && s < .5 && out === null) out = at; } g.board = was;
  const get = (a, t) => { const x = Math.min(1, Math.max(0, (t - t0) / (total - t0))) * n, i = Math.min(n - 1, Math.floor(x)); return a[i].clone().lerp(a[i + 1], x - i); };
  return paths[key] = {dur: total, loops: C.LOOPS.includes(bare(id)), out, tip: t => get(tips, t), speed: t => get(tips, t + .04).distanceTo(get(tips, t - .04)) / .08, hole: t => get(holes, t), dir: t => get(dirs, t)};
}
const tips = {}; function tipOf(cig) {      // the lit end is the one pointing away from him while he inhales
  if (cig in tips) return tips[cig]; const m = ghost.worn('cigarette', cig)[0], id = clips.has('smoke') ? 'smoke' : null; if (!m || !id) return tips[cig] = null;
  ghost.pose(id, 1.67); ghost.root.updateMatrixWorld(true); const a = m.geometry.attributes.position, all = []; for (let i = 0; i < a.count; i++) all.push(m.getVertexPosition(i, new THREE.Vector3()).applyMatrix4(m.matrixWorld));
  const far = Math.max(...all.map(v => v.z)), end = all.filter(v => v.z > far - .004), mid = end.reduce((s, v) => s.add(v), new THREE.Vector3()).divideScalar(end.length), bone = m.isSkinnedMesh ? m.skeleton.bones[m.geometry.attributes.skinIndex.getX(0)] : m.parent; return tips[cig] = {bone, at: bone.worldToLocal(mid)};
}
class Smoke {      // three stacks of flat circles: all the ink, then all the grey, then all the white, so they join into one drawn cloud
  constructor(scene) { const geo = new THREE.CircleGeometry(1, 24), MAX = 700; this.max = MAX; this.lay = ['#14110f', '#cfcbc3', '#fbf9f4'].map((c, i) => { const m = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({color: c, transparent: true, depthWrite: false, toneMapped: false}), MAX); m.renderOrder = 10 + i; m.frustumCulled = false; m.count = 0; scene.add(m); return m; }); }
  clear() { this.lay.forEach(m => { m.count = 0; }); }
  draw(layers, cig, cam) {
    this.clear(); if (!cig) return; let n = 0; const M = new THREE.Matrix4(), one = new THREE.Vector3(), q = cam.quaternion, right = new THREE.Vector3(1, 0, 0).applyQuaternion(q), up = new THREE.Vector3(0, 1, 0).applyQuaternion(q), p2 = new THREE.Vector3();
    const dot = (p, r, ink) => { if (n >= this.max || r < .0008) return; this.lay[0].setMatrixAt(n, M.compose(p, q, one.setScalar(r + Math.min(ink, r)))); this.lay[1].setMatrixAt(n, M.compose(p, q, one.setScalar(r))); this.lay[2].setMatrixAt(n, M.compose(p2.copy(p).addScaledVector(right, -r * .16).addScaledVector(up, r * .18), q, one.setScalar(r * .8))); n++; };
    for (const L of layers) {      // {id, t, since, until, wrapped}: only smoke that left between since and until
      const P = pathOf(L.id, cig); if (P.none) continue; const wrap = L.wrapped || P.loops, N = Math.round(P.dur * SMOKE.rate), gap = P.dur / N;
      for (let k = Math.floor(L.t / gap); ; k--) {
        const e = k * gap, age = L.t - e; if (age > SMOKE.life) break; if (e < L.since || e > L.until) continue; const from = e < 0 && wrap ? (e % P.dur + P.dur) % P.dur : e, a = age / SMOKE.life, ph = 2 * Math.PI * Math.round(P.dur * 1.1) / P.dur * e, amp = SMOKE.sway * Math.min(1, a * 1.5), p = P.tip(from), fast = P.speed(from), calmly = Math.min(1, Math.max(0, (.8 - fast) / .5)); if (calmly < .45) continue;      // a quick hand scatters the thread
        p.y += SMOKE.rise * age * (1 - .18 * a); p.x += amp * (Math.sin(age * 2 + ph) + .35 * Math.sin(age * 15 + ph)); p.z += amp * .6 * Math.cos(age * 2 + ph); dot(p, (SMOKE.thin + (SMOKE.wide - SMOKE.thin) * a) * Math.min(1, (1 - a) * 2.6) * calmly, SMOKE.ink);
      }
      if (P.out !== null) for (let k = 0; k < SMOKE.puffs; k++) for (const e of L.wrapped ? [P.out + k / SMOKE.puffs * SMOKE.blow, P.out + k / SMOKE.puffs * SMOKE.blow - P.dur] : [P.out + k / SMOKE.puffs * SMOKE.blow]) {
        const age = L.t - e, life = SMOKE.puffLife * (.75 + .25 * rnd(k)); if (age < 0 || age > life || e < L.since || e > L.until) continue; const a = age / life, go = 1 - Math.pow(1 - a, 2.4), from = e < 0 ? e + P.dur : e, p = P.hole(from), d = P.dir(from), th = rnd(k + 40) * 6.283, sp = SMOKE.spread * (.15 + go) * (.4 + .6 * rnd(k + 80));
        p.addScaledVector(d, SMOKE.reach * go * (.7 + .5 * rnd(k + 120))); p.x += Math.cos(th) * sp; p.y += Math.sin(th) * sp * .7 + SMOKE.lift * a * a; dot(p, SMOKE.big * (.6 + .4 * rnd(k + 160)) * Math.min(1, .28 + a * 2.6) * Math.min(1, (1 - a) * 1.9), SMOKE.puffInk);
      }
    }
    this.lay.forEach(m => { m.count = n; m.instanceMatrix.needsUpdate = true; });
  }
}

// ---------- things that dangle. A strap and ring (first piece) with two keys on it, each its own pendulum, resting against the cloth and the leg. Worked out once per action and kept, so scrubbing and stepping always show the same swing
const SWING = {rate: 48, sub: 4, g: 9.8, drag: 2.2, rub: 4, with: [.5, .85, .82], most: [.55, .75, .85], ease: .3, gap: [.016, .021, .023], long: [1, .92, .68]}, swings = {};      // samples a second, steps per sample, m/s2, air drag, extra drag while touching, how much of his own movement they simply follow, sideways, up and forward (the rest makes them swing), the furthest each leans from straight down in radians, seconds to settle at either end; how far the ring and each key stay off the cloth; how long each acts, so the keys never swing as one
function swingOf(id, d) {
  const key = [id, d.id, d.on, hero.carries].join('|'); if (swings[key]) return swings[key];
  const G = ghost, was = G.board, hush = G.quiet; G.board = hero.board; G.quiet = true; const V = THREE.Vector3, [ax, ay, az, L1, L2] = d.spec, total = G.span(id), lead = G.carries && !isFree(id) ? moves.up.duration : 0, loops = C.LOOPS.includes(bare(id));
  const cloth = G.worn(slots[d.slot].needs, d.on), skel = cloth[0].skeleton, bi = skel.bones.findIndex(b => b.name === 'DEF-body_skin'), inv = skel.boneInverses[bi], bone = G.bones['DEF-body_skin'], at = new V(ax, ay, az).applyMatrix4(inv), side = Math.sign(ax) || 1;
  const pts = [], tris = []; for (const m of [...cloth, ...G.worn('skin', C.FILES[0].id).filter(m => m.userData.part === 'leg')]) {      // the front of the cloth and of the leg near them. Outlines and linings use one single colour of the picture, so they are easy to leave out
    const g = m.geometry, p = g.attributes.position, uv = g.attributes.uv, ix = g.index, seen = new Map(), id3 = i => { if (!seen.has(i)) { seen.set(i, pts.length); pts.push([m, i]); } return seen.get(i); };
    for (let i = 0; i < ix.count; i += 3) { const q = [ix.getX(i), ix.getX(i + 1), ix.getX(i + 2)]; if (Math.abs(uv.getX(q[0]) - uv.getX(q[1])) + Math.abs(uv.getY(q[0]) - uv.getY(q[1])) + Math.abs(uv.getX(q[0]) - uv.getX(q[2])) + Math.abs(uv.getY(q[0]) - uv.getY(q[2])) < 1e-4) continue; const x = (p.getX(q[0]) + p.getX(q[1]) + p.getX(q[2])) / 3 * side, y = (p.getY(q[0]) + p.getY(q[1]) + p.getY(q[2])) / 3, z = (p.getZ(q[0]) + p.getZ(q[1]) + p.getZ(q[2])) / 3; if (x < -.02 || x > .27 || y < .2 || y > ay + .02 || z < -.02) continue; tris.push(q.map(id3)); }
  }
  const N = pts.length, take = t => { G.pose(id, t); G.root.updateMatrixWorld(true); const a = new Float32Array(N * 3 + 6), v = new V(); for (let i = 0; i < N; i++) { const [m, k] = pts[i]; m.getVertexPosition(k, v).applyMatrix4(m.matrixWorld).toArray(a, i * 3); } v.copy(at).applyMatrix4(bone.matrixWorld).toArray(a, N * 3); new V(ax, ay, az + .1).applyMatrix4(inv).applyMatrix4(bone.matrixWorld).sub(v).normalize().toArray(a, N * 3 + 3); return a; };
  const line = (t0, t1) => { const n = Math.max(2, Math.ceil((t1 - t0) * SWING.rate)), a = []; for (let i = 0; i <= n; i++) a.push(take(Math.min(t1 - 1e-4, t0 + (t1 - t0) * i / n))); return a; }, main = line(0, total), first = lead ? line(-lead, 0) : null; G.board = was; G.quiet = hush;
  const F = new Float32Array(N * 3 + 6), P = [new V(), new V(), new V()], O = [new V(), new V(), new V()], W = [new V(), new V(), new V()], A = new V(), a = new V(), b = new V(), c = new V(), n = new V(), e = new V(), q = new V(), best = new V(), face = new V(), dt = 1 / SWING.rate / SWING.sub, len = [L1, L2 * SWING.long[1], L2 * SWING.long[2]], hit = [0, 0, 0];
  const push = (p, gap) => {      // how far p has to move out to clear the surface, or null when it is clear. best = which way
    let top = -9, tz = 1; for (const [i, j, k] of tris) { a.fromArray(F, i * 3); if (Math.abs(p.x - a.x) > .06 || Math.abs(p.y - a.y) > .06) continue; b.fromArray(F, j * 3).sub(a); c.fromArray(F, k * 3).sub(a); n.crossVectors(b, c); if (n.z < 1e-9) continue; const ex = p.x - a.x, ey = p.y - a.y, u = (ex * c.y - ey * c.x) / n.z, w = (b.x * ey - b.y * ex) / n.z; if (u < -.05 || w < -.05 || u + w > 1.05) continue; const z = a.z + b.z * u + c.z * w; if (z > top) { top = z; tz = Math.max(.45, n.z / n.length()); best.copy(n).normalize(); } }
    const z = top + gap / tz; if (z <= p.z || z - p.z > .2) return null; face.copy(best); best.set(0, 0, 1); return z - p.z; };      // the frontmost surface at that spot, so a fold in the cloth can't confuse it
  const tie = (p, from, l) => { e.copy(p).sub(from).setLength(l); p.copy(from).add(e); }, u = new V();
  const last = new V(), share = new V(...SWING.with), hold = (p, from, l, i) => { e.copy(p).sub(from).normalize(); const f = Math.acos(Math.max(-1, Math.min(1, -e.y))), m = SWING.most[i]; if (f > m) { const h = Math.hypot(e.x, e.z) || 1, k = Math.sin(m) / h; p.set(from.x + e.x * k * l, from.y - Math.cos(m) * l, from.z + e.z * k * l); } };
  const go = () => {
    A.fromArray(F, N * 3); a.copy(A).sub(last).multiply(share); last.copy(A); for (let i = 0; i < 3; i++) { P[i].add(a); O[i].add(a); } for (let i = 0; i < 3; i++) { const d0 = Math.exp(-(SWING.drag + (hit[i] ? SWING.rub : 0)) * dt), o = u.copy(P[i]); const nx = P[i].x + (P[i].x - O[i].x) * d0, ny = P[i].y + (P[i].y - O[i].y) * d0 - SWING.g * dt * dt, nz = P[i].z + (P[i].z - O[i].z) * d0; O[i].copy(o); P[i].set(nx, ny, nz); hit[i] = 0; }
    hold(P[0], A, L1, 0); for (const i of [1, 2]) hold(P[i], P[0], len[i], i);
    for (let r = 0; r < 3; r++) { tie(P[0], A, L1); for (const i of [1, 2]) { tie(P[i], P[0], len[i]); for (const s of [1, .5]) { u.copy(P[i]).sub(P[0]).setLength(L2 * s).add(P[0]); const x = push(u, SWING.gap[i]); if (x !== null) { P[i].addScaledVector(best, x * len[i] / (L2 * s)); O[i].z = P[i].z; W[i].addScaledVector(face, .03); hit[i] = 1; } } tie(P[i], P[0], len[i]); } for (const s of [1, .55]) { u.copy(P[0]).sub(A).multiplyScalar(s).add(A); const x = push(u, SWING.gap[0]); if (x !== null) { P[0].addScaledVector(best, x / s); O[0].z = P[0].z; W[0].addScaledVector(face, .03); hit[0] = 1; } } }
    tie(P[0], A, L1); tie(P[1], P[0], len[1]); tie(P[2], P[0], len[2]); a.fromArray(F, N * 3 + 3); for (const w of W) w.addScaledVector(a, .02).normalize();
  };
  const now = () => { const r = [u.copy(P[0]).sub(A).normalize().clone(), u.copy(P[1]).sub(P[0]).normalize().clone(), u.copy(P[2]).sub(P[0]).normalize().clone(), W[0].clone(), W[1].clone(), W[2].clone()]; return r; };
  const rest = S0 => { F.set(S0); A.fromArray(F, N * 3); last.copy(A); P[0].copy(A).y -= L1; P[1].copy(P[0]).y -= len[1]; P[2].copy(P[0]).y -= len[2]; O.forEach((o, i) => o.copy(P[i])); W.forEach(w => w.fromArray(F, N * 3 + 3)); for (let i = 0; i < 260; i++) go(); };
  const play = S0 => { const r = [now()]; for (let i = 1; i < S0.length; i++) { for (let s = 1; s <= SWING.sub; s++) { const k = s / SWING.sub, x = S0[i - 1], y = S0[i]; for (let j = 0; j < F.length; j++) F[j] = x[j] + (y[j] - x[j]) * k; go(); } r.push(now()); }
    for (let q = 0; q < 3; q++) { const c0 = r.slice(); for (let i = 1; i < r.length - 1; i++) r[i] = c0[i].map((v, j) => v.clone().multiplyScalar(2).add(c0[i - 1][j]).add(c0[i + 1][j]).normalize()); } return r; };      // takes the last twitches out
  const mix = (x, y, k) => x.map((v, i) => v.clone().lerp(y[i], k).normalize()), sm = x => x * x * (3 - 2 * x), ease = Math.round(SWING.ease * SWING.rate);
  let early = null; if (first) { rest(first[0]); early = play(first); } rest(main[0]); if (loops) play(main); const r = play(main), m = r.length - 1; let home = r[0];
  if (!loops && clips.has('idle')) { home = swingOf('idle', d)(0); for (let i = 0; i < ease; i++) r[i] = mix(home, r[i], sm(i / ease)); } for (let i = 0; i <= ease && i < m; i++) r[m - i] = mix(home, r[m - i], sm(i / ease));      // ends the way it begins, and one-offs join up with idle
  const get = (l, x) => { x = Math.min(1, Math.max(0, x)) * (l.length - 1); const i = Math.min(l.length - 2, Math.floor(x)); return mix(l[i], l[i + 1], x - i); };
  return swings[key] = t => { const o = t < 0 && early ? get(early, (t + lead) / lead) : get(r, t / total); o.inv = inv; return o; };
}

// ---------- thumbnails
function thumb(c, l, only) {      // `only` = show just that slot's item, close up
  const ctx = c.getContext('2d'); [c.width, c.height] = only ? [168, 116] : [168, 156]; ghost.dress(l); ghost.pose('idle', 0);
  if (!only) { frame(ghost.cam, c.width / c.height, new THREE.Vector3(0, .77, 0), 1.66, 28); paint(ghost.scene, ghost.cam, ctx, 0, 0, c.width, c.height); return; }
  const ink = only === 'tattoo', show = new Set(ghost.worn(ink ? 'skin' : only, ink ? l.set.skin : l.set[only]).filter(m => m.userData.layer ? false : ink ? m.userData.part !== 'leg' : only === 'bands' ? !/_L(_|$)/.test(m.name) : only !== 'shoe' && only !== 'sock' || !/_R(_|$)/.test(m.name))), box = new THREE.Box3(), v = new THREE.Vector3();
  for (const s of Object.values(ghost.have)) s.forEach(m => { m.visible = m.visible && show.has(m); }); ghost.scene.updateMatrixWorld(true);
  for (const m of show) { const n = m.geometry.attributes.position.count, st = Math.max(1, n >> 9); for (let i = 0; i < n; i += st) { m.getVertexPosition(i, v); box.expandByPoint(v.applyMatrix4(m.matrixWorld)); } }
  const mid = box.getCenter(new THREE.Vector3()), size = box.getSize(new THREE.Vector3()); frame(ghost.cam, c.width / c.height, mid, size.y * 1.12, slots[only].turn?.[l.set[only]] ?? (ink ? 215 : only === 'cap' ? 55 : 35), Math.hypot(size.x, size.z) * .98); paint(ghost.scene, ghost.cam, ctx, 0, 0, c.width, c.height);
}

