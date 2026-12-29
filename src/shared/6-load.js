// ---------- loading: every file in outfits.js, sorted into slots, items and actions. Gives back the files that couldn't be loaded
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
async function loadBoys() {
  if (location.protocol === 'file:') await new Promise((ok, no) => { const s = el('script', {src: 'assets/models-inline.js', onload: ok, onerror: no}); document.head.append(s); });      // opened by double click: browsers block fetch, so the two boys come from a script
  const inline = window.BOYS ? {one: window.BOYS[1], two: window.BOYS[2], ...window.BOYS} : {}, got = await Promise.allSettled(C.FILES.map(f => loader.loadAsync(inline[f.id] || f.file)));
  if (got[0].status !== 'fulfilled') throw got[0].reason; const lost = []; base = got[0].value;
  got.forEach((r, i) => { const f = C.FILES[i]; if (r.status !== 'fulfilled') { lost.push(f.file); return; } r.value.scene.traverse(o => { if (o.isMesh) for (const m of [o.material].flat()) if (m.map) m.map.anisotropy = 8; }); addSource(f.id, f.name, r.value); for (const a of r.value.animations) if (C.CARRY.clips[a.name]) moves[C.CARRY.clips[a.name]] = a; else if (!clips.has(a.name)) addClip(a.name, a, C.ACTIONS[a.name] || nice(a.name), C.LOOPS.includes(a.name) ? 'Loops' : 'One-offs'); });
  for (const v of C.VARIANTS) if (sources[v.of]?.parts[v.slot]) { sources[v.id] = {id: v.id, name: v.name, parts: {[v.slot]: sources[v.of].parts[v.slot]}}; slots[v.slot].items.set(v.id, v.name); }
  const order = Object.keys(C.ACTIONS), l = [...clips.values()].sort((a, b) => (a.group > b.group) - (a.group < b.group) || (order.indexOf(a.id) + 99) % 99 - (order.indexOf(b.id) + 99) % 99); clips.clear(); l.forEach(c => clips.set(c.id, c)); clips.forEach(linger); addLines();
  return lost;
}

