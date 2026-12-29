function speak() {      // the voice of the boy whose state is loaded
  const L = scene.says[me], b = L.find(b => T >= b.at && T < b.at + LINES.get(b.id).len - .06), next = b || L.find(b => b.at > T) || L[0], l = b && LINES.get(b.id), u = b ? T - b.at : 0;
  if (next && sound.line !== next.id && (b || sound.paused)) { sound.pause(); sound.line = next.id; sound.src = LINES.get(next.id).file; asked = 0; }
  if (!playing || !b || !l.file || mute || $('reel').open) { if (!sound.paused) sound.pause(); asked = 0; return null; }
  if (sound.playbackRate !== speed) sound.playbackRate = speed; if (!sound.paused) return b; if (asked || sound.ended && u > l.len - .3) return null;
  const mine = asked = performance.now(), who = me; if (Math.abs(sound.currentTime - u) > .03) sound.currentTime = u;
  sound.play().then(() => as(who, () => { if (asked === mine) asked = 0; }), e => as(who, () => { if (asked !== mine || e.name === 'AbortError') { if (asked === mine) asked = 0; return; } asked = 0; mute = true; if (e.name !== 'NotAllowedError') toast('The sound for that line couldn’t play, so he’s only mouthing it.'); })); return null;
}
addEventListener('click', function unlock() { removeEventListener('click', unlock, true); if (booted) BOYS.forEach((b, i) => as(i, () => { mute = false; if (sound.paused && sound.src) { const s = sound; s.muted = true; s.play().then(() => { s.pause(); s.muted = false; }, () => { s.muted = false; }); } })); }, true);      // some phones only allow sounds that were first started by a tap
document.addEventListener('visibilitychange', () => { if (document.hidden) hush(); });

