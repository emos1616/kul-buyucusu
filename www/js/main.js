'use strict';
let lastT = 0, acc = 0;
function frame(t) {
  requestAnimationFrame(frame); const dt = Math.min(.05, (t - lastT) / 1000 || 0); lastT = t;
  if (G.on) { if (!G.paused) { acc = Math.min(acc + dt, .06); while (acc >= 1 / 60) { acc -= 1 / 60; step(1 / 60); if (!G.on || G.paused) { acc = 0; break; } } if (G.on) UI.hud(); } draw(); }
  else scene.draw(t / 1000, UI.cur !== 'title');
}
function boot(d) {
  loadSave(d); bakeSprites(); bakeStaffs(); bakeProps(); resize(); addEventListener('resize', () => { resize(); setTimeout(resize, 300); });
  $$('[data-i]').forEach(e => e.insertAdjacentHTML('afterbegin', img(e.dataset.i))); sets(); UI.title(); NET.sync(); $('#rName').addEventListener('keydown', e => { if (e.key === 'Enter') NET.rename(); }); requestAnimationFrame(frame);
}
document.addEventListener('visibilitychange', () => { if (document.hidden) { UI.pause(); SND.ac?.suspend?.(); } else SND.ac?.resume?.().catch(() => { }); });
window.claude?.hot?.snapshot?.(() => kayit());
if (window.claude?.hot?.ready) window.claude.hot.ready(boot); else boot(window.claude?.hot?.data);
if ('serviceWorker' in navigator && location.protocol === 'https:' && window === window.top && !window.claude) navigator.serviceWorker.register('sw.js').catch(() => { });
