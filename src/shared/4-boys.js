// ---------- state
let look, hero, ghost, puff, gpuff, jump = null, user = false, booted = false;      // jump = the pose he is still easing out of after a jump in time
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches; 

// ---------- the two boys. Everything above and below works on one boy at a time: `as` lends it the other one's state for a moment
const BOYS = C.FILES.slice(0, 2).map(f => ({id: f.id, name: f.name, s: null})); let me = 0, sel = -1, duo = true;      // me = whose state is loaded, sel = who is selected (-1: nobody yet)
const stow = () => ({look, hero, puff, sound, asked, mute, jump});
function use(i) { if (i === me) return; BOYS[me].s = stow(); me = i; ({look, hero, puff, sound, asked, mute, jump} = BOYS[i].s); }
function as(i, f) { const was = me; use(i); try { return f(); } finally { use(was); } }
const shown = () => me === sel, onStage = () => duo ? [0, 1] : [Math.max(0, sel)], hush = () => BOYS.forEach((b, i) => as(i, () => { if (!sound.paused) sound.pause(); asked = 0; }));

const copy = l => ({name: l.name, set: {...l.set}, paint: {...l.paint}}), saved = () => read(STORE, []);
const clean = l => { const d = C.LOOKS[0], r = copy({...d, ...l, set: {...l.set}, paint: {...l.paint}}); for (const k of Object.keys(slots)) if (!(k in r.set) && slots[k].needs && slots[k].items.has(r.set[slots[k].needs])) r.set[k] = r.set[slots[k].needs]; else if (!(k in r.set) || r.set[k] && !slots[k].items.has(r.set[k])) r.set[k] = slots[k].none ? null : slots[k].items.has(d.set[k]) ? d.set[k] : [...slots[k].items.keys()][0]; for (const k of Object.keys(r.set)) if (!slots[k]) delete r.set[k]; return r; };

