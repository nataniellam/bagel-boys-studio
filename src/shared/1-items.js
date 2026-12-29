import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {clone} from 'three/addons/utils/SkeletonUtils.js';

const C = window.STUDIO, FPS = 24, FOV = 13, FADE = .15, STORE = 'bagelboys-looks', LAST = 'bagelboys-last', PROJ = 'bagelboys-project'; let stir = () => {};      // stir = something changed, see whether the project still matches

const BACKS = {Gold: '#f7be1f', Red: '#f0392b', Sage: '#d1ddd3', White: '#ffffff', Charcoal: '#3a3532'};
const HOLD = {arm: /^DEF-(shoulder|upperarm|forearm|hand|socket_hand|thumb\d|index\d|middle\d|pinky\d)(_skin\d?)?_L$/}, SKIN = ['bagel', 'arm', 'leg'], $ = id => document.getElementById(id), el = (t, p = {}, ...k) => { const e = Object.assign(document.createElement(t), p); e.append(...k); return e; };
const nice = s => (s = s.replace(/[_-]+/g, ' ').trim(), s.charAt(0).toUpperCase() + s.slice(1));
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, write = (k, v) => { if (k !== PROJ) stir(); try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
let toastT; const toast = m => { $('toast').textContent = m; $('toast').classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => $('toast').classList.remove('on'), 4200); };

// ---------- what can be worn and played. Each source is one GLB; its bagelboy_ parts become items in slots
const sources = {}, clips = new Map(), slots = {}; let base;
for (const [k, s] of Object.entries(C.SLOTS)) slots[k] = {...s, items: new Map()};
const partOf = m => { for (let o = m; o; o = o.parent) { const x = /^bagelboy_(.+?)(?:_[LR])?(?:_\d+)?$/.exec(o.name); if (x && x[1] !== 'rig') return x[1]; } return null; };
const slotOf = p => SKIN.includes(p) ? 'skin' : p === 'forehead' ? 'cap' : p;
function parts(g) { const r = {}; g.scene.updateMatrixWorld(true); g.scene.traverse(o => { if (!o.isMesh) return; const p = partOf(o); if (p) (r[slotOf(p)] ??= []).push(o); }); return r; }
function addSource(id, name, g, only) {
  sources[id] = {id, name, g, parts: parts(g)};
  for (const k of Object.keys(sources[id].parts)) { if (C.HIDE.includes(k + '/' + id) || only && !only.includes(k)) continue; (slots[k] ??= {label: nice(k), none: true, items: new Map()}).items.set(id, C.ITEMS[k + '/' + id] || name); }
}
const moves = {};      // the clips that only carry the board: he crouches, puts it down, picks it up. Never listed as actions
const addClip = (id, clip, label, group) => clips.set(id, {id, clip, label, group, dur: clip.duration, frames: Math.max(1, Math.round(clip.duration * FPS))});

function linger(c) {      // an action where he breathes out smoke lasts until the last of it is gone. Meanwhile he takes a small, slow breath from his idle and comes back to where he was, so whatever follows fits
  const idle = clips.get('idle'), end = c.dur, k = base.parser.json.meshes.map(m => m.extras?.targetNames?.indexOf('hole_shrink') ?? -1).find(i => i >= 0), hole = c.clip.tracks.find(t => t.name.endsWith('.morphTargetInfluences')); if (!idle || !hole || k === undefined || C.LOOPS.includes(bare(c.id))) return;
  const w = hole.getValueSize(); let held = false, out = null; hole.times.forEach((t, i) => { const s = hole.values[i * w + k]; if (s > .8) held = true; else if (held && s < .5) out ??= t; }); if (out === null) return;
  let gone = 0; for (let i = 0; i < SMOKE.puffs; i++) gone = Math.max(gone, i / SMOKE.puffs * SMOKE.blow + SMOKE.puffLife * (.75 + .25 * rnd(i))); const n = Math.ceil((out + gone - end) * FPS + .5); if (n < 1) return; const more = n / FPS;
  const tracks = c.clip.tracks.map(t => { const from = idle.clip.tracks.find(x => x.name === t.name), size = t.getValueSize(), times = [...t.times], values = [...t.values]; if (!from || from.getValueSize() !== size) return t.clone(); const at = from.createInterpolant(new Float32Array(size));
    if (times.at(-1) < end - 1e-4) { times.push(end); values.push(...values.slice(-size)); } for (let i = 1; i <= n; i++) { times.push(end + i / FPS); values.push(...at.evaluate(more * .38 * Math.sin(Math.PI * i / n) ** 2)); } return new t.constructor(t.name, times, values); });
  c.clip = new THREE.AnimationClip(c.clip.name, end + more, tracks); c.dur = end + more; c.frames = Math.round(c.dur * FPS);
}

