// ---------- check: both boys and every outfit, drawn by the shared code alone
const lost = await loadBoys(); ghost = new Character(); hero = ghost; const both = $('both').getContext('2d'), cam = new THREE.PerspectiveCamera(FOV, 1, .1, 80);
for (const l of C.LOOKS) { const c = el('canvas'); $('looks').append(c); thumb(c, clean(l)); }
for (const [i, name, act, t] of [[0, C.LOOKS[0].name, 'smoke', 3.4], [1, C.LOOKS[1].name, 'wave', .9]]) {
  hero = new Character(); puff = new Smoke(hero.scene); look = clean(C.LOOKS.find(l => l.name === name)); look.set.skin = BOYS[i].id; hero.dress(look); hero.pose(act, t);
  frame(cam, 540 / 1350, new THREE.Vector3(0, .9, 0), 2, 0, 1.25); puff.draw([{id: act, t, since: 0, until: t}], look.set.cigarette, cam); paint(hero.scene, cam, both, i * 540, 0, 540, 1350);
}
window.CHECK = {lost, clips: clips.size, thumbs: () => [...document.querySelectorAll('#looks canvas')].map((c, i) => [C.LOOKS[i].name, c.toDataURL()])};
