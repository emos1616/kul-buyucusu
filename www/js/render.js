'use strict';
const discs = {}, cam = { x: 0, y: 0 };
function disc(r, c, kind) {
  r = Math.max(2, Math.round(r)); const k = r + '_' + c + kind; if (discs[k]) return discs[k];
  const p = new Pix(r * 2 + 1, r * 2 + 1);
  for (let y = 0; y <= r * 2; y++) for (let x = 0; x <= r * 2; x++) { const d = Math.hypot(x - r, y - r); if (d > r + .3) continue; if (d > r - (kind === 'O' ? 3 : 1.2)) p.p(x, y, c); else if (kind === 'f' && (x + y) % 2 === 0) p.p(x, y, c); else if (kind === 's') p.p(x, y, c); }
  return discs[k] = p.cv();
}
const pline = (x0, y0, x1, y1, t) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1), o = t >> 1; for (let i = 0; i <= n; i++) X.fillRect(Math.round(x0 + (x1 - x0) * i / n) - o, Math.round(y0 + (y1 - y0) * i / n) - o, t, t); };

function draw() {
  const W = rm0.w * 16, H = rm0.h * 16, tall = V.h > V.w, off = tall ? V.h * .09 : 6, k = 1 - .0015 ** (1 / 60);
  const B = G.bossE && !G.bossE.dead && P.hp > 0 ? G.bossE : null, bx = B ? clamp((B.x - P.x) * .5, -V.w * .3, V.w * .3) : Math.cos(P.ang) * 12, by = B ? clamp((B.y - 20 - P.y) * .5, -V.h * .3, V.h * .3) : Math.sin(P.ang) * 8;
  V.x += (P.x + bx - V.x) * k; V.y += (P.y + off + by - V.y) * k;
  const lim = (v, half, size, lo, hi) => size + lo + hi <= half * 2 ? size / 2 + (hi - lo) / 2 : clamp(v, half - lo, size + hi - half);
  const cx = Math.round(lim(V.x, V.w / 2, W, 0, 0) - V.w / 2 + rnd(-1, 1) * V.sh), cy = Math.round(lim(V.y, V.h / 2, H, tall ? 30 : 16, tall ? 70 : 10) - V.h / 2 + rnd(-1, 1) * V.sh);
  cam.x = cx; cam.y = cy;
  const see = (x, y, m) => x > cx - m && x < cx + V.w + m && y > cy - m && y < cy + V.h + m, act = rm0.act, T = THEME[act], t = G.t;
  X.globalAlpha = 1; X.fillStyle = hx(T.top); X.fillRect(0, 0, V.w, V.h); X.save(); X.translate(-cx, -cy); X.drawImage(rm0.img, 0, 0);
  if (act) { X.fillStyle = hx(T.pitHi); for (const l of rm0.lamps) if (!l.f && see(l.x, l.y, 10)) { const q = t * 1.3 + l.x * .7 + l.y; X.fillRect(Math.round(l.x + Math.sin(q) * 5), Math.round(l.y + Math.cos(q * .7) * 4 + 2), 3, 1); X.fillRect(Math.round(l.x - Math.cos(q * .8) * 6), Math.round(l.y + Math.sin(q * .6) * 4 + 3), 2, 1); } }
  const D = (c, x, y) => X.drawImage(c, Math.round(x - c.width / 2), Math.round(y - c.height / 2));
  /* yer işaretleri */
  for (const z of G.zones) {
    const u = clamp(z.t / z.T, 0, 1); if (z.t < 0) continue;
    if (z.k === 'warn' || z.k === 'meteor') { X.globalAlpha = z.k === 'meteor' ? .3 : .75; D(disc(z.r, z.c, 'f'), z.x, z.y); X.globalAlpha = 1; D(disc(z.r * u, z.c, 'o'), z.x, z.y); D(disc(z.r, z.k === 'meteor' ? 0xffc04a : 0xff8a7a, 'o'), z.x, z.y); }
    else if (z.k === 'line') { X.globalAlpha = .3 + u * .3; X.fillStyle = hx(z.c); X.save(); X.translate(z.x, z.y); X.rotate(z.a); X.fillRect(0, -z.r, z.L, z.r * 2); X.fillRect(0, -z.r, z.L * u, z.r * 2); X.restore(); }
    else if (z.k === 'cone') { X.fillStyle = hx(z.c); const cone = r => { X.beginPath(); X.moveTo(z.x, z.y); X.arc(z.x, z.y, r, z.a - z.w, z.a + z.w); X.fill(); }; X.globalAlpha = z.son ? (1 - u) * .7 : .26; cone(z.r); if (!z.son) cone(z.r * u); }
    else if (z.k === 'pool') { X.globalAlpha = Math.min(1, (z.T - z.t) * 2) * .8; D(disc(z.r, mix(z.c, 0x201018, .45), 's'), z.x, z.y); D(disc(z.r - 3, z.c, 'f'), z.x, z.y); }
    else if (z.k === 'ice') { X.globalAlpha = (1 - u) * .5; D(disc(z.r, 0xa6ecff, 'f'), z.x, z.y); }
    else if (z.k === 'sum') { X.globalAlpha = .9; D(disc(z.r, z.c, 'o'), z.x, z.y); D(disc(z.r * (1 - u) + 2, 0xffffff, 'o'), z.x, z.y); }
    else if (z.k === 'vortex') { X.globalAlpha = .5; D(disc(z.r, 0x4a2c86, 'f'), z.x, z.y); X.globalAlpha = 1; D(disc(z.r * (1 - (t * 1.4 % 1)), 0xb98cff, 'o'), z.x, z.y); }
    X.globalAlpha = 1;
  }
  if (I.skAim && P.hp > 0) { const a = I.skAim; X.globalAlpha = .7; if (a.spot) D(disc(34, 0xffe08a, 'f'), P.x + Math.cos(a.ang) * a.d, P.y + Math.sin(a.ang) * a.d); else { X.fillStyle = '#ffe08a'; for (let d = 16; d < 130; d += 7) X.fillRect(Math.round(P.x + Math.cos(a.ang) * d) - 1, Math.round(P.y + Math.sin(a.ang) * d) - 1, 3, 3); } X.globalAlpha = 1; }
  /* gölgeler */
  X.fillStyle = 'rgba(12,4,16,.42)'; const sh = (x, y, r) => { r = Math.round(r); x = Math.round(x); y = Math.round(y); X.fillRect(x - r, y - 1, r * 2, 3); X.fillRect(x - r + 2, y - 2, r * 2 - 4, 5); };
  for (const e of G.foes) if (!e.hid) sh(e.x, e.y, e.r); if (P.hp > 0) sh(P.x, P.y, 8); for (const p of rm0.pillars) sh(p.x, p.y, 9);
  /* derinlik sıralı çizim */
  const L = []; for (const p of rm0.pillars) L.push([p.y, () => X.drawImage(PROPS.pillar[act], p.x - 10, p.y - 35)]);
  for (const o of rm0.torches) L.push([o.y - 20, () => { if (act !== 1 && !T.orb) X.drawImage(PROPS.torch[Math.floor(t * 9 + o.x) % 3], o.x - 4, o.y - 11); else D(disc(3, T.orb || 0x7fffd0, 's'), o.x, o.y - 2); }]);
  for (const e of G.foes) if (!e.hid && see(e.x, e.y, 60)) L.push([e.y, () => {
    const s = SPR[e.k], fr = e.st === 'wind' ? 4 : e.st === 'act' || e.st === 'do' ? 5 : e.k === 'bat' ? [0, 1, 2, 3][Math.floor(e.w) % 4 & 3] : Math.floor(e.w) & 3, f = s.f[fr], d = e.dir < 0 ? 1 : 0, c = e.fl > 0 ? f[2 + d] : e.fz > 0 && !e.D.boss ? f[4 + d] : f[d];
    let x = Math.round(e.x - s.w / 2), y = Math.round(e.y - s.h + 3 - (e.fly ? 7 + Math.sin(t * 5 + e.xp) * 2 : 0) - (e.z || 0)), w = s.w, h = s.h; if (e.mini) { w = Math.round(w * .65); h = Math.round(h * .65); x = Math.round(e.x - w / 2); y = Math.round(e.y - h + 2); }
    if (e.st === 'reb') { h = Math.max(6, Math.round(s.h * clamp(1.05 - e.tm / 2, .12, 1))); y = Math.round(e.y - h + 3); }
    if (e.st === 'wind' && Math.floor(e.tm * 16) % 2 === 0) x += 1;
    if (e.elite) { const o = tinted(f[d], { 'hız': '#6fe8ff', 'zırh': '#ffc95a', 'infilak': '#ff5a4a' }[e.elite]); for (const [i, j] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) X.drawImage(o, x + i, y + j); }
    X.drawImage(f[d], x, y, w, h); if (c !== f[d]) { X.globalAlpha = e.fl > 0 ? .85 : .62; X.drawImage(c, x, y, w, h); X.globalAlpha = 1; }
    if (e.hp < e.hpM && !e.D.boss) { X.fillStyle = '#1a0c1c'; X.fillRect(Math.round(e.x) - 9, y - 5, 18, 4); X.fillStyle = e.elite ? '#ffc95a' : '#e04052'; X.fillRect(Math.round(e.x) - 8, y - 4, Math.ceil(16 * Math.max(0, e.hp / e.hpM)), 2); }
  }]);
  if (P.hp > 0) L.push([P.y, () => {
    const d = P.dir < 0 ? 1 : 0, f = SPR.mage.f[P.swing > 0 ? 5 : P.mv ? Math.floor(P.w) & 3 : Math.floor(t * 1.6) % 2 ? 0 : 0], sp = P.whirl > 0, idle = !sp && P.swing <= 0 && !P.beam && !I.atk, a = sp ? t * 22 : idle ? -Math.PI / 2 + P.dir * .16 : P.ang - (P.swing > .1 ? P.dir * .5 : 0), st = STAFF[S.staff][((Math.round(a / TAU * 32) % 32) + 32) % 32];
    const sx = Math.round(P.x - 22 + P.dir * 8 + (idle ? 0 : Math.cos(a) * 5)), sy = Math.round(P.y - 33 + (idle ? (P.mv ? Math.floor(P.w) % 2 : 0) : Math.sin(a) * 4)), back = Math.sin(a) < -.3 && !idle; if (P.inv > 0 && P.fl <= 0 && Math.floor(t * 20) % 2 && G.state === 'fight' && P.dcdT < P.dcd - .28) X.globalAlpha = .55;
    if (back) X.drawImage(st, sx, sy); X.drawImage(f[P.fl > 0 ? 2 + d : d], Math.round(P.x - 13), Math.round(P.y - 28)); if (P.tas > 0) X.drawImage(tinted(f[d], '#a8a89a'), Math.round(P.x - 13), Math.round(P.y - 28)); if (!back) X.drawImage(st, sx, sy); X.globalAlpha = 1; P.tx = sx + 22 + Math.cos(a) * 14; P.ty = sy + 22 + Math.sin(a) * 14;
  }]);
  for (const z of G.zones) if (z.k === 'clone') L.push([z.y, () => { const d = Math.cos(z.a) < 0 ? 1 : 0, f = SPR.mage.f[z.tick > .2 ? 5 : 0], a = Math.cos(z.a) < 0 ? 24 + 6 : 26; X.globalAlpha = Math.min(1, (z.T - z.t) * 2) * .8; X.drawImage(f[d], Math.round(z.x - 13), Math.round(z.y - 28)); X.globalAlpha *= .5; X.drawImage(f[4 + d], Math.round(z.x - 13), Math.round(z.y - 28)); X.globalAlpha = 1; X.drawImage(STAFF[S.staff][((Math.round(z.a / TAU * 32) % 32) + 32) % 32], Math.round(z.x - 22 + (d ? -8 : 8)), Math.round(z.y - 33)); }]);
  if (G.state === 'open') L.push([rm0.po.y, () => X.drawImage(PROPS.portal[Math.floor(t * 8) % 4], rm0.po.x - 18, rm0.po.y - 38)]);
  L.sort((a, b) => a[0] - b[0]); for (const l of L) l[1]();
  X.restore();
  /* ışık katmanı */
  LX.globalCompositeOperation = 'source-over'; LX.globalAlpha = 1; LX.fillStyle = `rgb(${T.amb})`; LX.fillRect(0, 0, V.w, V.h); LX.globalCompositeOperation = 'lighter';
  const li = (x, y, r, c, a = 1) => { if (!see(x, y, r)) return; LX.globalAlpha = a; LX.drawImage(light(r, c), Math.round(x - cx - r), Math.round(y - cy - r)); };
  for (const l of rm0.lamps) li(l.x, l.y, l.r, l.c, l.f ? .75 + Math.sin(t * 9 + l.x) * .08 : .55);
  if (P.hp > 0) li(P.x, P.y - 10, 100, 0xd8c8e8, .85); if (G.state === 'open') li(rm0.po.x, rm0.po.y - 16, 72, 0x6fb4ff);
  for (const s of G.shots) li(s.x, s.y - 8, s.big ? 48 : 24, s.p ? s.c : 0xff5a6a, .7); for (const z of G.zones) if (z.k === 'ring' || z.k === 'pool' || z.k === 'vortex' || z.k === 'meteor' || z.k === 'storm' || z.k === 'clone' || z.k === 'spike') li(z.x, z.y, clamp(Math.round(z.r * 1.5 / 8) * 8, 16, 120), z.c, z.k === 'ring' ? 1 - z.t / z.T : .7); else if (z.k === 'zap' && z.t > 0) li(z.x2, z.y2, 48, 0xffe98a, .8);
  for (const e of G.foes) li(e.x, e.y - 8, 36, 0xa898a8, .6);
  if (G.bossE && !G.bossE.dead) li(G.bossE.x, G.bossE.y - 20, 80, 0xff8a7a, .6);
  X.globalCompositeOperation = 'multiply'; X.drawImage(LC, 0, 0); X.globalCompositeOperation = 'source-over';
  /* kendi ışığı olanlar */
  X.save(); X.translate(-cx, -cy);
  X.globalCompositeOperation = 'lighter'; const gl = (x, y, r, c, a) => { X.globalAlpha = a; X.drawImage(light(r, c), Math.round(x - r), Math.round(y - r)); };
  if (act !== 1 && !T.orb) for (const o of rm0.torches) if (see(o.x, o.y, 30)) gl(o.x, o.y - 6, 20, T.lamp, .5); if (P.hp > 0 && P.tx) gl(P.tx, P.ty, 12, STAFFCOL[S.staff][1], .6); X.globalCompositeOperation = 'source-over'; X.globalAlpha = 1;
  for (const z of G.zones) {
    const u = clamp(z.t / z.T, 0, 1); if (z.t < 0) continue;
    if (z.k === 'ring') { X.globalAlpha = 1 - u; D(disc(z.r * (.3 + .7 * Math.sqrt(u)), z.c, 'O'), z.x, z.y); D(disc(z.r * (.2 + .6 * Math.sqrt(u)), 0xfff6e4, 'o'), z.x, z.y); if (u < .3) { X.globalAlpha = .7; D(disc(z.r * .6, 0xfff0c0, 's'), z.x, z.y); } }
    else if (z.k === 'ghost') { X.globalAlpha = (1 - u) * .5; X.drawImage(z.f, Math.round(z.x - 13), Math.round(z.y - 28)); }
    else if (z.k === 'slash') { X.fillStyle = '#fff6e4'; X.globalAlpha = 1 - u; for (let i = -6; i <= 6; i++) { const a = z.a + i * .16; X.fillRect(Math.round(z.x + Math.cos(a) * z.r * .7), Math.round(z.y + Math.sin(a) * z.r * .7), 2, 2); } }
    else if (z.k === 'zap') { let x = z.x, y = z.y; const n = 5; for (let i = 1; i <= n; i++) { const q = i / n, nx = z.x + (z.x2 - z.x) * q + (i < n ? rnd(-7, 7) : 0), ny = z.y + (z.y2 - z.y) * q + (i < n ? rnd(-7, 7) : 0); X.fillStyle = '#e0a020'; pline(x, y, nx, ny, 3); X.fillStyle = '#fffbe0'; pline(x, y, nx, ny, 1); x = nx; y = ny; } }
    else if (z.k === 'lance') { X.save(); X.translate(z.x, z.y - 6); X.rotate(z.a); X.globalAlpha = 1 - u; X.fillStyle = hx(z.c); X.fillRect(0, -9 * (1 - u), z.L, 18 * (1 - u)); X.fillStyle = '#fff'; X.fillRect(0, -4 * (1 - u), z.L, 8 * (1 - u)); X.restore(); }
    else if (z.k === 'storm') { const a = Math.min(1, z.t * 3, (z.T - z.t) * 2); for (const [i, j, r, c] of [[-20, 2, 13, 0x4b5680], [18, 3, 14, 0x4b5680], [0, -3, 17, 0x4b5680], [-16, -2, 10, 0x7f8cbc], [2, -7, 12, 0x9fb0d8], [17, -1, 9, 0x7f8cbc]]) { X.globalAlpha = a * .92; D(disc(r, c, 's'), z.x + i + Math.sin(t * 2 + i) * 2, z.y - 84 + j); } X.globalAlpha = a * .45; D(disc(z.r, z.c, 'o'), z.x, z.y); }
    else if (z.k === 'spike') { const h = Math.round(24 * Math.min(1, u * 6) * Math.min(1, (1 - u) * 4)); if (h > 1) for (const [i, w, k, c] of [[-6, 3, .6, 0x6fd0ff], [6, 3, .7, 0xb98cff], [0, 4, 1, 0xf08ad8]]) { const q = Math.round(h * k), x = Math.round(z.x + i), y = Math.round(z.y + 3); for (let j = 0; j < q; j++) { const ww = Math.max(1, Math.round(w * 2 * (1 - j / q))); X.fillStyle = '#2a1238'; X.fillRect(x - (ww >> 1) - 1, y - j, ww + 2, 1); X.fillStyle = hx(c); X.fillRect(x - (ww >> 1), y - j, ww, 1); X.fillStyle = '#fff'; if (j > q * .3) X.fillRect(x - (ww >> 1), y - j, 1, 1); } } }
    else if (z.lob) { const x = z.sx + (z.x - z.sx) * u, y = z.sy + (z.y - z.sy) * u - Math.sin(u * Math.PI) * 46; D(disc(5, 0x140b18, 's'), x, y); D(disc(4, z.c === 0xff4a3a ? 0x4a4458 : 0xb6ff5a, 's'), x, y); X.fillStyle = z.c === 0xff4a3a ? '#ffb03a' : '#fff'; X.fillRect(Math.round(x) - 1, Math.round(y) - 3, 2, 2); }
    else if (z.k === 'vortex') { D(disc(11, 0xb98cff, 's'), z.x, z.y - 4); D(disc(8 + Math.sin(t * 12), 0x140820, 's'), z.x, z.y - 4); }
    else if ((z.k === 'meteor' || z.rock) && u > .35) { const q = (1 - u) / .65, mx = z.x + (z.rock ? 20 : 90) * q, my = z.y - 170 * q; if (z.rock) D(disc(6, 0xff7a2a, 's'), mx, my); else { X.drawImage(PROPS.rock, Math.round(mx - 15), Math.round(my - 15)); if (!G.paused) burst(mx + 6, my - 10, 2, [0xff7a2a, 0xffc04a], 30); } }
    X.globalAlpha = 1;
  }
  for (const s of G.shots) {
    const x = Math.round(s.x), y = Math.round(s.y - 8), sp = Math.hypot(s.vx, s.vy) || 1, ux = s.vx / sp, uy = s.vy / sp;
    if (!s.p) { X.fillStyle = '#8a1030'; X.fillRect(x - 4, y - 3, 8, 6); X.fillRect(x - 3, y - 4, 6, 8); X.fillStyle = '#ff4a6a'; X.fillRect(x - 3, y - 2, 6, 4); X.fillRect(x - 2, y - 3, 4, 6); X.fillStyle = '#fff0e0'; X.fillRect(x - 1, y - 1, 2, 2); if (s.k === 'arrow') { X.fillStyle = '#e8dcc4'; pline(x, y, x - ux * 9, y - uy * 9, 1); } }
    else if (s.big) { D(disc(7, 0xf0562c, 's'), x, y); D(disc(5, 0xffb03a, 's'), x + ux * 2, y + uy * 2); D(disc(2, 0xfff6d0, 's'), x + ux * 3, y + uy * 3); }
    else { X.fillStyle = hx(s.c); if (s.r > 8) for (const q of [-1, 1]) pline(x + ux * 3, y + uy * 3, x - ux * 5 - uy * q * 9, y - uy * 5 + ux * q * 9, 3); else pline(x - ux * 7, y - uy * 7, x, y, s.r > 4 ? 4 : 3); X.fillStyle = '#ffffff'; pline(x - ux * 2, y - uy * 2, x + ux, y + uy, 2); }
  }
  if (P.beam?.rays && P.hp > 0) for (const [a, l] of P.beam.rays) { const wd = (P.beam.r > 2 ? 12 : 8) * Math.min(1, P.beam.t * 5), x0 = P.x + Math.cos(a) * 14, y0 = P.y - 10 + Math.sin(a) * 14, x1 = P.x + Math.cos(a) * l, y1 = P.y - 10 + Math.sin(a) * l; [['#8a2a8a', wd + Math.sin(t * 40) * 2], ['#ff8ce8', wd * .7], ['#ffffff', wd * .35]].forEach(([c, w]) => { X.fillStyle = c; pline(x0, y0, x1, y1, Math.max(1, Math.round(w))); }); if (!G.paused) burst(x1, y1, 2, [0xff8ce8, 0xffffff], 70); }
  if (P.hp > 0) { for (let i = 0, n = bn('orbit'); i < n; i++) { const a = P.orb + i / n * TAU; D(disc(4, 0xb98cff, 's'), P.x + Math.cos(a) * 32, P.y - 8 + Math.sin(a) * 26); D(disc(2, 0xffffff, 's'), P.x + Math.cos(a) * 32, P.y - 8 + Math.sin(a) * 26); } if (P.sh > 0) { X.globalAlpha = .55 + Math.sin(t * 6) * .15; D(disc(19, 0x8fc8ff, 'o'), P.x, P.y - 12); X.globalAlpha = .18; D(disc(18, 0x6fb4ff, 's'), P.x, P.y - 12); X.globalAlpha = 1; } if (P.whirl > 0) { X.fillStyle = '#a8ffe4'; for (let i = 0; i < 26; i++) { const a = t * 22 - i * .13; X.globalAlpha = 1 - i / 26; X.fillRect(Math.round(P.x + Math.cos(a) * 31), Math.round(P.y - 8 + Math.sin(a) * 26), 3, 3); } X.globalAlpha = 1; } }
  for (const o of G.drops) if (o.k === 'xp') { X.fillStyle = '#8a5a10'; X.fillRect(Math.round(o.x) - 2, Math.round(o.y) - 2, 4, 4); X.fillStyle = '#ffe08a'; X.fillRect(Math.round(o.x) - 1, Math.round(o.y) - 2, 2, 4); X.fillRect(Math.round(o.x) - 2, Math.round(o.y) - 1, 4, 2); } else D(o.k === 'hp' ? PROPS.orbHp : PROPS.orbMp, o.x, o.y - 5 + Math.sin(o.t * 4) * 2);
  for (const p of G.parts) { X.globalAlpha = Math.min(1, (p.T - p.t) * 5); X.fillStyle = p.c; X.fillRect(Math.round(p.x), Math.round(p.y), p.s, p.s); } X.globalAlpha = 1;
  for (const n of G.nums) drawNum(X, n.v, n.x, n.y - 16 * (1 - (1 - n.t / .7) ** 3), n.c, n.k);
  X.restore();
  /* ekran dışı işaretler */
  const mark = (o, c) => { const x = o.x - cx, y = o.y - cy; if (x > 0 && y > 0 && x < V.w && y < V.h) return; const a = Math.atan2(y - V.h / 2, x - V.w / 2), px = clamp(x, 8, V.w - 8), py = clamp(y, tall ? 58 : 12, V.h - 10); X.fillStyle = '#1a0c1c'; X.fillRect(Math.round(px) - 4, Math.round(py) - 4, 8, 8); X.fillStyle = c; X.fillRect(Math.round(px) - 3, Math.round(py) - 3, 6, 6); X.fillStyle = '#fff'; X.fillRect(Math.round(px + Math.cos(a) * 2) - 1, Math.round(py + Math.sin(a) * 2) - 1, 2, 2); };
  if (G.state === 'open') mark(rm0.po, '#6fb4ff'); else if (G.foes.length < 5) for (const e of G.foes) mark(e, '#e04052');
  const low = P.hp / P.hpM < .3 && P.hp > 0 ? .12 + Math.sin(t * 5) * .06 : 0, a = Math.max((G.red || 0) * .5, low); if (a > 0) { X.globalAlpha = a; X.fillStyle = '#c01830'; X.fillRect(0, 0, V.w, V.h); X.globalAlpha = 1; }
  if (G.fade > 0) { X.fillStyle = '#120a18'; for (let y = 0; y < V.h; y += 12) for (let x = 0; x < V.w; x += 12) { const s = clamp(G.fade * 2.2 - (y / V.h), 0, 1) * 12; if (s > 0) X.fillRect(x + (12 - s) / 2, y + (12 - s) / 2, Math.ceil(s), Math.ceil(s)); } }
}
const tcache = new Map(); const tinted = (c, col) => { let m = tcache.get(c); if (!m) tcache.set(c, m = {}); return m[col] ||= tint(c, col); };

/* ---- açılış sahnesi (yarı çözünürlük, iri piksel) ---- */
const scene = {
  bg: null, em: [],
  bake() {
    const w = this.w = Math.ceil(V.w / 2), h = this.h = Math.ceil(V.h / 2), p = new Pix(w, h), R = rng(11), wide = w > h, hz = Math.round(h * (wide ? .74 : .6)), bay = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    this.mx = Math.round(w * (wide ? .72 : .5)); this.my = hz + Math.round(wide ? 4 : h * .05); const sky = [0x24142e, 0x351a3a, 0x4f2342, 0x742f46, 0xa3443f, 0xd8683a];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = clamp(y / hz * 5, 0, 5), i = Math.floor(v), f = v - i; p.d[y * w + x] = sky[Math.min(5, i + (f > bay[(y & 3) * 4 + (x & 3)] / 16 ? 1 : 0))]; }
    for (let i = 0; i < w * h / 260; i++) p.p(R() * w, R() * hz * .5, R() < .3 ? 0xffe9c8 : 0x8a5a7a);
    const mr = Math.round(Math.min(w, h) * .27), ox = this.mx + (wide ? -8 : 12), oy = hz - Math.round(mr * 1.05); this.o = [ox, oy];
    p.e(ox, oy, mr, mr, 0xf3b27a).e(ox - 2, oy - 2, mr - 4, mr - 4, 0xfbd29a); for (const [a, b, c] of [[-.4, -.3, .2], [.3, .1, .14], [-.1, .45, .12], [.35, -.45, .09]]) p.e(ox + a * mr, oy + b * mr, c * mr, c * mr * .8, 0xf0bd86);
    const ridge = (base, amp, c, sd, st) => { const r = rng(sd); let y = base; for (let x = 0; x < w; x++) { y += Math.round((r() - .5) * 2.4 + (base - y) * .06 * r()); const t = Math.round(y - amp * Math.abs(Math.sin(x * st + sd))); p.r(x, t, 1, h - t, c); } };
    ridge(hz - 2, h * .07, 0x6b2f48, 5, .045);
    const cx = Math.round(ox + mr * (wide ? -1.9 : -.95)), C = 0x3f1e38, by = hz - 4, tw = (x, wd, ht) => { p.r(x, by - ht, wd, ht + 14, C); for (let i = 0; i < wd; i += 3) p.r(x + i, by - ht - 2, 2, 2, C); p.r(x + (wd >> 1), by - ht + 4, 1, 3, 0xffb03a); p.r(x + (wd >> 1), by - ht + 11, 1, 2, 0xf0762c); };
    tw(cx - 12, 6, 22); tw(cx - 4, 9, 34); tw(cx + 7, 6, 26); tw(cx + 14, 5, 15); p.poly([cx - 5, by - 35, cx + .5, by - 46, cx + 6, by - 35], C).poly([cx + 6, by - 27, cx + 10, by - 35, cx + 14, by - 27], C).r(cx - 12, by - 10, 32, 24, C);
    ridge(hz + 6, h * .05, 0x34182f, 9, .08);
    const mx = this.mx, my = this.my; for (let x = 0; x < w; x++) { const d = Math.abs(x - mx), y = my + Math.round(d < 16 ? 0 : (d - 16) * (wide ? .28 : .55) + Math.sin(x * .5) * 1.5); p.r(x, y, 1, h - y, 0x1c0f20).r(x, y, 1, 2, d < 20 ? 0x7c4a5a : 0x4a2a3e); if (R() < .3) p.r(x, y - 2, 1, 2, 0x4a2a3e); if (R() < .2) p.r(x, y + 3 + R() * 12, 3, 1, 0x2c1830); }
    this.bg = p.cv(); this.c = mk(w, h); this.x = this.c.getContext('2d');
  },
  draw(t, dim) {
    if (!this.bg) this.bake(); const x = this.x, { w, h, mx, my } = this; x.globalAlpha = 1; x.drawImage(this.bg, 0, 0);
    const a = -Math.PI / 2 + .2, st = STAFF[S.staff][25], sx = mx + 10, sy = my - 13, b = Math.floor(t * 1.4) % 2; x.drawImage(SPR.mage.f[0][0], mx - 13, my - 30); x.drawImage(st, sx - 22, sy - 22 - b);
    const ox = sx + Math.cos(a) * 14, oy = sy + Math.sin(a) * 14 - b; x.globalCompositeOperation = 'lighter'; x.globalAlpha = .55 + Math.sin(t * 3) * .1; x.drawImage(light(26, STAFFCOL[S.staff][1]), ox - 26 | 0, oy - 26 | 0); x.globalCompositeOperation = 'source-over';
    while (this.em.length < 46) this.em.push({ x: rnd(w), y: h + rnd(h), v: rnd(6, 18), s: rnd(6) }); for (const e of this.em) { e.y -= e.v / 60; if (e.y < -2) { e.y = h + 2; e.x = rnd(w); } x.globalAlpha = clamp(e.y / h * 1.4, 0, 1); x.fillStyle = e.v > 13 ? '#ffc04a' : '#f0762c'; x.fillRect(Math.round(e.x + Math.sin(t + e.s) * 4), Math.round(e.y), 1, 1); }
    X.globalAlpha = 1; X.drawImage(this.c, 0, 0, w * 2, h * 2); if (dim) { X.fillStyle = 'rgba(24,12,30,.72)'; X.fillRect(0, 0, V.w, V.h); }
  }
};
