// ---------- keeping things: a small store in this browser, and the questions both pages ask with the same three dialogs
const shelf = f => new Promise((ok, no) => { const q = indexedDB.open('bagelboys', 1); q.onupgradeneeded = () => q.result.createObjectStore('files'); q.onerror = () => no(q.error); q.onsuccess = () => { const d = q.result, x = d.transaction('files', 'readwrite'), g = f(x.objectStore('files')); x.oncomplete = () => { ok(g.result); d.close(); }; x.onerror = () => no(x.error); }; });
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const answer = d => new Promise(ok => { d.returnValue = ''; d.addEventListener('close', () => ok(d.returnValue), {once: true}); d.showModal(); });
function sure(title, note, yes, no) { $('h-sure').textContent = title; $('sureNote').textContent = note; $('sureYes').textContent = yes; $('sureNo').hidden = !no; $('sureNo').textContent = no || ''; return answer($('sure')); }
async function nameIt(title, value, yes) { $('h-naming').textContent = title; $('namingIn').value = value; $('namingYes').textContent = yes; const p = answer($('naming')); $('namingIn').select(); return await p === 'yes' ? $('namingIn').value.trim() || 'Untitled project' : null; }
const freeName = (name, list, id) => { const has = n => list.some(p => p.id !== id && p.name.toLowerCase() === n.toLowerCase()); if (!has(name)) return name; let n = 2; while (has(`${name} ${n}`)) n++; return `${name} ${n}`; };
const day = t => { const d = new Date(t), n = new Date(), hm = d.toLocaleTimeString([], {hour: 'numeric', minute: '2-digit'}); return d.toDateString() === n.toDateString() ? `Today, ${hm}` : d.toLocaleDateString([], {day: 'numeric', month: 'short', year: 'numeric'}); };
const asURL = b => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(b); });

