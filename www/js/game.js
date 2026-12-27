'use strict';
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a), clamp = (v, a, b) => v < a ? a : v > b ? b : v, pickR = a => a[Math.floor(Math.random() * a.length)];
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), angTo = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);

/* ---- kayıt ---- */
const KEY = 'kulbuyucusu1', SEZON = 2; /* kule sezonu: artırılınca kule rekorları sıfırlanır, sunucudakiyle aynı olmalı */
const fresh = () => ({ v: 1, lv: 1, xp: 0, pts: 1, sk: { fire: 1 }, pa: {}, slots: ['fire', null, null, null], staff: 'cirak', stars: {}, sc: {}, kat: 0, sezon: SEZON, kule: null, set: { sfx: 1, mus: 1, vib: 1, shake: 1 } });
let S = fresh();
function loadSave(d) {
  try { d = JSON.parse(localStorage.getItem(KEY)) || d; } catch { }
  if (d && d.v === 1) S = { ...fresh(), ...d, set: { ...fresh().set, ...d.set } }; if (S.kule && !S.kule.ch) S.kule = null; /* eski kurallı tırmanış */ if (d && d.sezon !== SEZON) { S.kat = 0; S.sezon = SEZON; if (S.kule) S.kule.old = 0; }
}
/* Kulede ayrı bir karakterle oynanır. Kuledeyken S'nin karakter alanları kule karakteridir, normal moddaki ANA'da bekler.
   Kayda her zaman normal karakter yazılır; uygulama kuledeyken kapansa da normal ilerleme bozulmaz. */
const CHF = ['lv', 'xp', 'pts', 'sk', 'pa', 'slots', 'staff']; let ANA = null;
const pickCh = (o, F = CHF) => JSON.parse(JSON.stringify(Object.fromEntries(F.map(k => [k, o[k]]))));
const kayit = () => { if (!ANA) return S; if (S.kule) S.kule.ch = pickCh(S, [...CHF, 'asa']); const d = { ...S, ...ANA }; delete d.asa; return d; };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(kayit())); } catch { } };
function kuleGir(ch) { kuleCik(); ANA = pickCh(S); Object.assign(S, pickCh(ch || { ...fresh(), asa: [] }, [...CHF, 'asa'])); }
function kuleCik() { if (!ANA) return; Object.assign(S, ANA); delete S.asa; ANA = null; }
const asaVar = k => !STAVES[k].by || (ANA ? S.asa.includes(k) : !!S.stars[STAVES[k].by - 1]);

const cv = document.getElementById('cv'), X = cv.getContext('2d'), LC = mk(1, 1), LX = LC.getContext('2d');
const V = { w: 0, h: 0, x: 0, y: 0, sh: 0 };
function resize() {
  const d = window.devicePixelRatio || 1, W = Math.round(innerWidth * d), H = Math.round(innerHeight * d), s = Math.max(1, Math.round(Math.min(W, H) / 225));
  V.w = Math.ceil(W / s); V.h = Math.ceil(H / s); V.s = s / d; cv.width = LC.width = V.w; cv.height = LC.height = V.h; cv.style.width = V.w * s / d + 'px'; cv.style.height = V.h * s / d + 'px';
  X.imageSmoothingEnabled = false; scene.bg = null;
}

const I = { mx: 0, my: 0, atk: false, aim: null, skAim: null };
const G = { on: false, paused: false, t: 0, foes: [], shots: [], zones: [], parts: [], nums: [], drops: [], stop: 0, fade: 0 };
let P = null, run = null, rm0 = null;

/* ---- oda üretimi ---- */
function genRoom(act, seed, boss) {
  for (let k = 0; k < 40; k++) {
    const R = rng(seed + k * 991), w = (boss ? 26 : 22 + Math.floor(R() * 4) * 2) + 1, h = boss ? 24 : 21 + Math.floor(R() * 5), t = new Uint8Array(w * h).fill(1), c = w >> 1, sp = { x: c, y: h - 6 }, po = { x: c, y: 6 };
    const box = (x, y, a, b, v) => { for (let j = y; j < y + b; j++) for (let i = x; i < x + a; i++) if (i > 2 && j > 3 && i < w - 3 && j < h - 3) t[j * w + i] = v; };
    const sym = (x, y, a, b, v) => { box(x, y, a, b, v); box(w - x - a, y, a, b, v); };
    box(3, 4, w - 6, h - 7, 0);
    for (const y of [4, h - 3]) if (R() < .75) { const a = 2 + Math.floor(R() * 4), b = 2 + Math.floor(R() * 3); sym(3, y === 4 ? 4 : h - 3 - b, a, b, 1); }
    if (!boss) {
      if (R() < .7) sym(5 + Math.floor(R() * 2), 8 + Math.floor(R() * (h - 17)), 2 + Math.floor(R() * 3), 2 + Math.floor(R() * 2), 2);
      if (R() < .55) sym(6 + Math.floor(R() * 3), 7 + Math.floor(R() * (h - 15)), 2, 2 + Math.floor(R() * 2), 1);
      if (R() < .35) box(c - 2, (h >> 1) - 1, 5, 3, 2);
    }
    for (let i = 0; i < (boss ? 2 : 3); i++) if (R() < .8) { const x = 5 + Math.floor(R() * (c - 8)), y = 7 + Math.floor(R() * (h - 14)); if (t[y * w + x] === 0) sym(x, y, 1, 1, 3); }
    for (const q of [sp, po]) for (let j = -1; j <= 1; j++) for (let i = -2; i <= 2; i++) t[(q.y + j) * w + q.x + i] = 0;
    const seen = new Uint8Array(w * h), st = [sp.y * w + sp.x]; seen[st[0]] = 1; let n = 0;
    while (st.length) { const i = st.pop(); n++; for (const d of [1, -1, w, -w]) if (!seen[i + d] && t[i + d] === 0) { seen[i + d] = 1; st.push(i + d); } }
    for (let i = 0; i < t.length; i++) if (t[i] === 0 && !seen[i]) t[i] = 1;
    if (n < 130 || !seen[po.y * w + po.x]) continue;
    const r = { act, seed, w, h, t, sp: { x: sp.x * 16 + 8, y: sp.y * 16 + 8 }, po: { x: po.x * 16 + 8, y: po.y * 16 + 8 }, pillars: [], torches: [], lamps: [], cells: [], flow: new Int16Array(w * h) };
    let gap = 2;
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const v = t[y * w + x];
      if (v === 0) r.cells.push([x, y]);
      if (v === 3) r.pillars.push({ x: x * 16 + 8, y: y * 16 + 14 });
      if (v === 2 && (x + y) % 2 === 0 && act) r.lamps.push({ x: x * 16 + 8, y: y * 16 + 8, r: 34, c: THEME[act].pitL || (act === 1 ? 0x2f9f8a : 0xd8501c) });
      if (v === 1 && t[(y + 1) * w + x] === 0 && --gap <= 0) { gap = 5; r.torches.push({ x: x * 16 + 8, y: y * 16 + 8 }); r.lamps.push({ x: x * 16 + 8, y: y * 16 + 10, r: 72, c: THEME[act].lamp, f: 1 }); }
    }
    r.img = bakeRoom(r); return r;
  }
  return genRoom(act, seed + 5, true);
}
const tile = (x, y) => rm0.t[(y >> 4) * rm0.w + (x >> 4)] ?? 1;
const blocked = (x, y, fly) => { const t = tile(x, y); return fly ? t === 1 || t === 3 : t !== 0; };
function move(o, dx, dy, r, fly) {
  const f = (x, y) => blocked(x - r, y - r * .6, fly) || blocked(x + r, y - r * .6, fly) || blocked(x - r, y + r * .6, fly) || blocked(x + r, y + r * .6, fly);
  let ok = true;
  if (!f(o.x + dx, o.y)) o.x += dx; else ok = false;
  if (!f(o.x, o.y + dy)) o.y += dy; else ok = false;
  return ok;
}
/* köşeye takılınca yana kaydırır */
function walk(o, dx, dy, r, fly) {
  const x = o.x, y = o.y, d = Math.hypot(dx, dy); move(o, dx, dy, r, fly); if (Math.hypot(o.x - x, o.y - y) > d * .5) { o.sl = 0; return; }
  const free = (x, y) => !blocked(x - r, y - r * .6, fly) && !blocked(x + r, y - r * .6, fly) && !blocked(x - r, y + r * .6, fly) && !blocked(x + r, y + r * .6, fly);
  const H = Math.abs(dx) > Math.abs(dy);
  for (const h of [H, !H]) { const s = Math.sign(h ? dx : dy); if (!s) continue; for (let k = 2; k <= 14; k += 3) for (const q of o.sl < 0 ? [-k, k] : [k, -k]) if (free(x + (h ? s * 3 : q), y + (h ? q : s * 3))) { o.x = x; o.y = y; o.sl = Math.sign(q); move(o, h ? 0 : o.sl * d, h ? o.sl * d : 0, r, fly); return; } }
}
function los(a, b, fly) { const d = dist(a, b), n = Math.ceil(d / 7); for (let i = 1; i < n; i++) { const x = a.x + (b.x - a.x) * i / n, y = a.y + (b.y - a.y) * i / n; if (blocked(x, y, fly)) return false; } return true; }
function flow() {
  const { w, t, flow: f } = rm0; f.fill(-1); const s = (P.y >> 4) * w + (P.x >> 4), q = [s]; f[s] = 0;
  for (let i = 0; i < q.length; i++) for (const d of [1, -1, w, -w]) { const n = q[i] + d; if (f[n] < 0 && t[n] === 0) { f[n] = f[q[i]] + 1; q.push(n); } }
}
function steer(e) {
  if (los(e, P, e.fly)) return angTo(e, P);
  const w = rm0.w, x = e.x >> 4, y = e.y >> 4; let b = 1e9, bx = P.x, by = P.y;
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
    if (!i && !j) continue; const n = (y + j) * w + x + i, v = rm0.flow[n];
    if (v < 0 || (i && j && (rm0.t[y * w + x + i] || rm0.t[(y + j) * w + x]))) continue;
    if (v + (i && j ? .4 : 0) < b) { b = v + (i && j ? .4 : 0); bx = (x + i) * 16 + 8; by = (y + j) * 16 + 8; }
  }
  return Math.atan2(by - e.y, bx - e.x);
}

/* ---- oyuncu ---- */
const pr = k => er(S.pa[k] || 0), bn = k => run?.b[k] || 0;
function calc() {
  const o = P.hpM; P.pow = 10 * (1 + .08 * (S.lv - 1)) * (1 + pr('heat') * .08) * (1 + bn('wrath') * .2);
  P.hpM = Math.round((100 + 11 * (S.lv - 1)) * (1 + pr('hp') * .1)) + bn('life') * 20; P.mpM = 100 + 3 * (S.lv - 1); P.reg = 7 * (1 + pr('mp') * .15 + bn('well') * .6);
  P.crit = .05 + pr('crit') * .04 + bn('eye') * .12; P.cdr = (1 - pr('cdr') * .05) * .82 ** bn('haste'); P.spd = 84 * (1 + pr('wind') * .04); P.dcd = 1.5 * (1 - pr('wind') * .08);
  P.leech = pr('leech') * .006; P.el = 1 + pr('elem') * .15; P.elB = 1 + pr('elem') * .05; P.def = 1 - pr('armor') * .04;
  if (o && P.hpM > o) P.hp += P.hpM - o; P.hp = Math.min(P.hp, P.hpM);
}
function startLevel(ch) {
  kuleCik();
  const L = LEVELS[ch]; run = { ch, L, c: ch, act: Math.floor(ch / 5), room: 0, rooms: 3, b: {}, kills: 0, t: 0, xp: 0, taken: 0, lv0: S.lv, rr: 1 };
  begin(); UI.banner(L.n, `Bölüm ${ch + 1}`);
  if (ch === 0) G.hints = [[1.8, UI.touch ? 'Sol tarafa dokunup sürükleyerek yürü' : 'WASD ile yürü'], [5.5, UI.touch ? 'Büyük düğmeyi basılı tutup saldır' : 'Fareyi basılı tutup saldır'], [10, UI.touch ? 'Yeteneği nişan almak için sürükleyip bırak' : '1-4 yetenek, boşluk ışınlanma']]; else G.hints = [];
}
function begin(hp = 1) {
  P = { x: 0, y: 0, hp: 1, mp: 100, cd: {}, dir: 1, ang: -Math.PI / 2, w: 0, inv: 0, sh: 0, shT: 0, atk: 0, dash: 0, dcdT: 0, orb: 0, swing: 0 }; calc(); P.hp = Math.max(1, P.hpM * hp); P.mp = P.mpM;
  G.on = true; G.paused = false; G.over = 0; G.stop = G.slow = 0; SND.act = run.act; SND.boss = false; UI.show(null); enterRoom();
}
/* ---- Sonsuz Kule: her kat 3 faz, her 5 katta yeni boyut (canavarlar ve patron onunla değişir) ---- */
const shuf = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function dimAct(d) {
  const A = run.acts; while (A.length <= d) { let b = shuf(ACTS.map((_, i) => i)); if (!A.length) { const f = Math.floor(Math.random() * 3); b = [f, ...b.filter(i => i !== f)]; } else if (b[0] === A[A.length - 1]) b.push(b.shift()); A.push(...b); } return A[d];
}
function setFloor() {
  const f = run.f, d = Math.floor((f - 1) / 5), j = (f - 1) % 5, a = run.act = dimAct(d), L = LEVELS[a * 5 + j], fs = [...L.f];
  if (d > 3) { const g = pickR(LEVELS[pickR(run.acts.slice(0, d)) * 5 + 1].f); if (!fs.includes(g)) fs.push(g); } /* yukarıda eski boyutlardan sızanlar olur */
  run.L = { n: ACTS[a].n, f: fs, boss: L.boss }; run.c = (f - 1) * 1.3 + Math.max(0, f - 6) * 1.1; run.up = 1.055 ** Math.max(0, f - 10); run.dim = d; SND.act = a;
  if (f > (S.kat || 0)) { S.kat = f; save(); NET.sync(); }
}
function floorBanner() { if (run.f % 5 === 1) { UI.banner(run.L.n, run.f === 1 ? 'Sonsuz Kule, 1. kat' : `${run.f}. kat, yeni boyut`); SND.play('vortex'); const c = THEME[run.act].lamp; for (const r of [40, 80, 130]) G.zones.push({ k: 'ring', x: P.x, y: P.y, r, t: 0, T: .5 + r / 160, c }); burst(P.x, P.y - 8, 60, [c, 0xffffff], 170); shake(5); } else UI.banner(`${run.f}. kat`, run.L.boss ? 'Patron katı' : run.L.n); }
function startTower(cont) {
  const k = cont && S.kule; kuleGir(k && k.ch); run = { tower: 1, ch: -1, f: 1, room: 0, rooms: 3, b: {}, acts: [], kills: 0, t: 0, xp: 0, taken: 0, lv0: S.lv, old: S.kat || 0, ...(k ? { f: k.f, room: k.room, b: { ...k.b }, acts: [...k.acts], kills: k.kills, t: k.t, lv0: k.lv0, old: k.old, anka: k.anka } : {}) };
  setFloor(); G.hints = []; begin(k ? k.hp : 1); if (k) UI.banner(`${run.f}. kat`, 'Kaldığın yerden'); else floorBanner();
}
/* uygulama kapansa da tırmanış kaldığı fazdan, kalan canla sürer; ölünce silinir */
function saveTower() { if (!run?.tower || !G.on) return; S.kule = P.hp > 0 ? { f: run.f, room: run.room, b: run.b, acts: run.acts, kills: run.kills, t: run.t, lv0: run.lv0, old: run.old, anka: run.anka, hp: P.hp / P.hpM } : null; save(); }
function enterRoom() {
  const L = run.L; for (const k of [...L.f, L.boss, L.boss && FOES[L.boss].call]) k && SPR[k];
  const act = run.act, boss = !!L.boss && run.room === run.rooms - 1;
  rm0 = genRoom(act, (run.tower ? run.f * 7 : run.ch) * 131 + run.room * 17 + 5 + Math.floor(Math.random() * 6) * 1000, boss); rm0.boss = boss;
  P.x = rm0.sp.x; P.y = rm0.sp.y; P.beam = null; P.whirl = 0; for (const k of ['foes', 'shots', 'zones', 'parts', 'nums', 'drops']) G[k] = [];
  G.pending = 0; G.wave = 0; G.waves = boss ? 1 : run.tower || run.ch < 2 ? 2 : 3; G.state = 'fight'; G.wait = 1; G.flowT = 0; G.fade = 1; G.bossE = null; V.x = P.x; V.y = P.y;
  if (bn('ward')) { P.sh = 30 * bn('ward'); P.shT = 99; P.shR = 0; }
  SND.boss = boss; SND.play('door'); flow(); UI.room(); saveTower();
}
function freeSpot(min = 80, max = 400) {
  for (let i = 0; i < 60; i++) { const [x, y] = pickR(rm0.cells), o = { x: x * 16 + 8, y: y * 16 + 8 }, d = dist(o, P); if (d > (i < 40 ? min : 50) && d < max && ![1, -1, rm0.w, -rm0.w].some(k => rm0.t[y * rm0.w + x + k] === 1)) return o; }
  return { x: rm0.po.x, y: rm0.po.y };
}
function spawnAt(k, o, opt = {}) {
  G.pending++; G.zones.push({ k: 'sum', x: o.x, y: o.y, r: FOES[k].boss ? 34 : 13, t: 0, T: opt.fast || .8, c: 0xb98cff, fn: () => { G.pending--; addFoe(k, o.x, o.y, opt); } });
}
function addFoe(k, x, y, opt = {}) {
  const D = FOES[k], c = run.c, up = run.up || 1, hs = hpMul(c, !run.tower) * up * (D.boss ? 1.05 * (run.tower ? Math.min(1, (1300 + 220 * run.dim) / D.hp) : 1) : 1), e = { k, D, x, y, r: D.r, fly: D.fly, spd: D.spd * rnd(1, 1.18), dmg: D.dmg * dmgMul(c, !run.tower) * up ** .8, st: 'go', tm: rnd(.2, .8), w: rnd(6), dir: 1, kx: 0, ky: 0, fl: 0, fz: 0, burn: 0, shock: 0, xp: D.xp * xpMul(c) * (run.tower ? 1.5 : 1), sc: 1, ...opt };
  e.hpM = D.hp * hs; if (e.elite) { e.hpM *= 2.6; e.xp *= 2.5; e.dmg *= 1.2; if (e.elite === 'hız') e.spd *= 1.4; if (e.elite === 'zırh') e.hpM *= 1.4; } if (e.mini) { e.hpM *= .35; e.xp *= .3; e.r = 6; }
  e.hp = e.hpM; if (D.boss) { e.pat = 0; e.tm = 1.2; G.bossE = e; SND.play('roar'); shake(6); UI.banner(D.n, run.tower ? 'Kat patronu' : 'Bölüm sonu'); } if (e.minion) e.xp *= .25;
  G.foes.push(e); burst(x, y - 6, 12, [0xb98cff, 0xe8d8ff], 60); return e;
}
function nextWave() {
  const L = run.L; G.wave++;
  if (rm0.boss) { spawnAt(L.boss, { x: rm0.po.x, y: rm0.po.y + 40 }, { fast: 1.6 }); return; }
  let n = 3.2 + Math.min(run.c, 14) * .36 + clamp(run.c - 14, 0, 66) * .04 + run.room * .8 + G.wave * .6, el = run.c > 0 && G.wave === G.waves && (run.room === 2 || Math.random() < .3);
  while (n > .4) { const k = pickR(L.f), c = FOES[k].xp > 14 ? 1.9 : k === 'bat' ? .6 : 1; n -= c; spawnAt(k, freeSpot(), el ? { elite: pickR(['hız', 'zırh', 'infilak']) } : {}); el = false; }
  SND.play('tele');
}
function nearest(from, max = 175, skip) { let b = null, bd = max; for (const e of G.foes) { if (e.hid || skip?.has(e)) continue; const d = dist(from, e); if (d < bd && los(from, e, true)) { bd = d; b = e; } } return b; }
function autoAim() { const e = nearest(P); if (e) return { ang: angTo(P, e), d: Math.min(dist(P, e), 130), e }; return { ang: P.ang, d: 70 }; }

/* ---- hasar ---- */
function hitFoe(e, m, o = {}) {
  if (e.dead || e.hid || e.st === 'reb') return;
  let d = P.pow * m * rnd(.9, 1.1) * (P.hp < P.hpM * .5 ? 1 + pr('fury') * .07 : 1); const cr = Math.random() < P.crit + (o.cr || 0); if (cr) { d *= 2; if (S.staff === 'zaman') for (const k in P.cd) P.cd[k] -= .1; } if (e.shock > 0) d *= 1.2; if (e.burn > 0 || e.fz > 0 || e.shock > 0) d *= P.elB;
  e.hp -= d; e.fl = .08; if (o.kb && !e.D.boss) { const k = o.kb / (e.r / 8); e.kx += Math.cos(o.ang) * k; e.ky += Math.sin(o.ang) * k; }
  if (o.fire) { e.burn = 3 * P.el; e.burnD = P.pow * .16 * P.el; } if (o.ice) e.fz = Math.max(e.fz, o.ice * P.el * (e.D.boss ? .3 : 1)); if (o.shock) e.shock = 4 * P.el; if (o.stun && !e.D.boss) e.stun = o.stun;
  if (P.leech) P.hp = Math.min(P.hpM, P.hp + d * P.leech);
  num(e.x, e.y - 18, Math.max(1, Math.round(d)), cr ? '#ffd84a' : o.c || '#fff6e4', cr ? 2 : 1); if (!o.q) SND.play(cr ? 'crit' : 'hit'); if (e.hp <= 0) kill(e);
}
/* anka: ilk ölümünde küle döner, sonra yeniden doğar */
function reborn(e) { e.reb = 1; e.st = 'reb'; e.tm = 2.2; e.hp = 1; e.burn = e.fz = e.shock = 0; e.hid = 0; e.z = e.ht = 0; G.shots = G.shots.filter(s => s.p); G.zones = G.zones.filter(z => z.k !== 'warn' && z.k !== 'line'); burst(e.x, e.y - 14, 80, [0xff8a2a, 0xffd86a, 0x6a5a5a], 130); shake(8); SND.play('boom'); UI.banner('Küle döndü...', e.D.n); }
function kill(e) {
  if (e.dead) return; if (e.D.reborn && !e.reb) return reborn(e); e.dead = 1; run.kills++; if (pr('reap')) for (const k in P.cd) P.cd[k] -= .1 * pr('reap'); SND.play('kill'); burst(e.x, e.y - 8, e.D.boss ? 90 : 16, [0xfff2d8, 0xe0533d, 0x7a2f4a], e.D.boss ? 150 : 80); if (e.D.boss || e.elite) { G.stop = .12; shake(7); buzz('HEAVY'); }
  for (let i = 0, n = clamp(Math.round(e.xp / 6), 1, 8); i < n; i++) G.drops.push({ k: 'xp', x: e.x, y: e.y - 6, vx: rnd(-60, 60), vy: rnd(-60, 60), t: 0, v: e.xp / n });
  if (Math.random() < (e.elite ? 1 : .07 * (1 + pr('luck') * .2)) && !e.minion) G.drops.push({ k: 'hp', x: e.x, y: e.y, vx: rnd(-20, 20), vy: rnd(-20, 20), t: 0 }); else if (Math.random() < .1 * (1 + pr('luck') * .2)) G.drops.push({ k: 'mp', x: e.x, y: e.y, vx: rnd(-20, 20), vy: rnd(-20, 20), t: 0 });
  if (bn('vamp')) P.hp = Math.min(P.hpM, P.hp + 4 * bn('vamp'));
  if (e.D.split && !e.mini) for (let i = 0; i < 2; i++) addFoe(e.k, e.x + (i ? 1 : -1), e.y, { mini: 1, kx: i ? 90 : -90, elite: 0 });
  if (e.D.burst) G.zones.push({ k: 'warn', x: e.x, y: e.y, r: 24, t: 0, T: .6, c: 0xb6ff5a, fn: z => { G.zones.push({ k: 'pool', x: z.x, y: z.y, r: 22, t: 0, T: 3, c: 0x9ad84a, foe: 1, d: e.dmg * .5 }); burst(z.x, z.y, 14, [0xb6ff5a, 0x6f9a2a], 60); } });
  if (e.D.nova && !e.minion) for (let i = 0; i < e.D.nova; i++) foeShot(e, (i + .5) / e.D.nova * TAU, 80, 'hex', .7);
  if (e.elite === 'infilak') G.zones.push({ k: 'warn', x: e.x, y: e.y, r: 34, t: 0, T: .8, c: 0xff4a3a, fn: z => { boom(z.x, z.y, 34, 0, 0xff5a2a); if (dist(z, P) < 38) hurt(e.dmg); } });
  if (bn('boom')) { boom(e.x, e.y, 24, .8 * bn('boom'), 0xff9a4a, 1); }
  if (e.D.boss) { for (const f of G.foes) if (f !== e && !f.dead) { f.minion = 1; f.hp = 0; kill(f); } G.shots = G.shots.filter(s => s.p); G.zones = G.zones.filter(z => z.k !== 'sum' && z.k !== 'warn' && z.k !== 'line'); G.pending = 0; G.slow = 1.2; SND.play('boom'); }
}
function hurt(d, src) {
  if (P.inv > 0 || P.hp <= 0 || G.state !== 'fight') return; P.inv = .55; d *= P.def;
  if (P.sh > 0) { const a = Math.min(P.sh, d); P.sh -= a; d -= a; burst(P.x, P.y - 10, 8, [0x6fb4ff, 0xffffff], 70); SND.play('shield'); if (P.sh <= 0) endShield(); if (d < 1) return; }
  P.hp -= d; run.taken += d; P.fl = .12; G.red = .5; shake(4); SND.play('hurt'); buzz('MEDIUM'); num(P.x, P.y - 30, Math.round(d), '#ff6a5a', 1); burst(P.x, P.y - 10, 10, [0xd8384a, 0x7a1f3a], 80);
  if (P.hp <= 0 && S.staff === 'anka' && !run.anka) { run.anka = 1; P.hp = P.hpM * .5; P.inv = 2; G.shots = G.shots.filter(s => s.p); boom(P.x, P.y, 70, 4, 0xff7a2a); SND.play('up'); UI.banner('Küllerinden doğdun', 'Anka Asası'); return; }
  if (P.hp <= 0) { P.hp = 0; G.state = 'dead'; saveTower(); G.over = 1.6; G.slow = 1.6; SND.play('lose'); SND.boss = false; burst(P.x, P.y - 10, 40, [0x4256ad, 0xffb03a, 0xffffff], 100); }
}
function endShield() { P.shT = 0; P.sh = 0; if (P.shR > 2) { boom(P.x, P.y, 46, 2.2 * rm(P.shR), 0x6fb4ff); } P.shR = 0; }
function gainXP(v) {
  run.xp += v; if (S.lv >= MAXLV) return; S.xp += v;
  while (S.lv < MAXLV && S.xp >= xpNeed(S.lv)) { S.xp -= xpNeed(S.lv); S.lv++; S.pts += S.lv > 60 ? 1 : 2; calc(); P.hp = Math.min(P.hpM, P.hp + P.hpM * .35); P.mp = P.mpM; SND.play('up'); buzz('HEAVY'); G.zones.push({ k: 'ring', x: P.x, y: P.y, r: 60, t: 0, T: .6, c: 0xffe08a }); burst(P.x, P.y - 12, 40, [0xffe08a, 0xffffff, 0xffb03a], 110); const u = Object.values(SKILLS).find(s => s.lv === S.lv); UI.banner(`Seviye ${S.lv}`, u ? `Yeni yetenek açıldı: ${u.n}` : S.lv === 60 ? 'Ustalık açıldı: pasifler 9. kademeye çıkar' : S.lv > 60 ? 'Beceri puanı kazandın' : '2 beceri puanı kazandın'); }
  if (S.lv >= MAXLV) S.xp = 0; save();
}
const num = (x, y, v, c, k) => { if (G.nums.length < 50) G.nums.push({ x: x + rnd(-5, 5), y, v, c, k, t: 0 }); };
const shake = v => { if (S.set.shake) V.sh = Math.max(V.sh, v); };
function burst(x, y, n, cs, sp, g = 0) { for (let i = 0; i < n && G.parts.length < 420; i++) { const a = rnd(TAU), v = rnd(.2, 1) * sp; G.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, T: rnd(.25, .65), c: hx(pickR(cs)), s: rnd() < .3 ? 2 : 1, g }); } }
function boom(x, y, r, m, c, q) {
  G.zones.push({ k: 'ring', x, y, r, t: 0, T: .35, c }); burst(x, y - 4, Math.round(r * .8), [c, 0xfff0b0, mix(c, 0x401020, .5)], r * 3.4); if (!q) { SND.play('boom'); shake(r / 9); }
  if (m) for (const e of G.foes) if (dist({ x, y }, e) < r + e.r) hitFoe(e, m, { q: 1, kb: 110, ang: angTo({ x, y }, e), fire: c === 0xff7a2a || c === 0xff5a2a });
}
function shot(o) { G.shots.push({ r: 4, t: 0, life: 1.6, hit: new Set(), vx: Math.cos(o.a) * o.v, vy: Math.sin(o.a) * o.v, ...o }); }
function foeShot(e, a, v, k, d = 1, o) { if (G.shots.length < 180) shot({ x: e.x, y: e.y, a, v, k, d: e.dmg * d, r: 3.4, life: 4, ...o }); }

/* ---- saldırı ve yetenekler ---- */
function attack() {
  const a = I.aim ?? autoAim().ang, st = S.staff, heavy = st === 'kul' || st === 'gulle', big = st === 'demir' && (P.sayac = (P.sayac || 0) + 1) % 5 === 0; P.ang = a; P.swing = .16; P.atk = { kul: .52, deniz: .46, zaman: .22, gulle: .6 }[st] || .34;
  let n = 1 + bn('multi') + (st === 'diken' ? 2 : st === 'zehir' ? 1 : 0); const m = { cirak: 1, kemik: .95, diken: .5, kul: 1.5, buz: 1.05, kum: 1.15, deniz: 1.5, kristal: .95, zehir: .75, zaman: .8, kan: 1.15, simsek: .95, hiclik: 1.2, murekkep: 1.3, kukla: .95, kovan: 1.1, gulle: 2.3, demir: 1.2, tas: 1.3, ay: 1.25, ayna: 1.25, magma: 1.25, yildiz: 1.25, veba: 1.2, anka: 1.45 }[st] * (big ? 2.6 : 1) * (n > 1 && st !== 'diken' && st !== 'zehir' ? .82 : 1), wide = st === 'deniz' || big, sp = st === 'diken' ? .2 : .15;
  for (let i = 0; i < n; i++) shot({ p: 1, x: P.x + Math.cos(a) * 12, y: P.y + Math.sin(a) * 12, a: a + (i - (n - 1) / 2) * sp, v: wide ? 175 : heavy ? 210 : 260, k: 'bolt', st, c: STAFFCOL[st][1], m, r: wide ? 10 : heavy ? 5 : 4, life: st === 'kum' ? 1.4 : wide ? 1.1 : .85, bnc: st === 'kum' ? 2 : 0, pc: (st === 'kemik' ? 3 : wide || st === 'kukla' ? 9 : 0) + bn('spear'), fire: bn('ember') || st === 'zehir' || st === 'anka', ex: st === 'gulle' ? 34 : heavy ? 22 : 0, base: 1 });
  if (st === 'ayna') for (let i = 0; i < n; i++) shot({ p: 1, x: P.x, y: P.y, a: a + Math.PI + (i - (n - 1) / 2) * sp, v: 260, k: 'bolt', st, c: STAFFCOL[st][1], m: m * .8, r: 4, life: .85, pc: bn('spear'), fire: bn('ember'), base: 1 });
  SND.play('bolt'); burst(P.x + Math.cos(a) * 15, P.y - 10 + Math.sin(a) * 15, 3, [STAFFCOL[st][1], 0xffffff], 40);
}
function dash() {
  if (P.dcdT > 0 || P.hp <= 0 || !G.on) return; P.dcdT = P.dcd; const a = I.mx || I.my ? Math.atan2(I.my, I.mx) : P.ang; let L = 58, x, y;
  const bad = (x, y) => blocked(x - 5, y - 3) || blocked(x + 5, y - 3) || blocked(x - 5, y + 3) || blocked(x + 5, y + 3);
  let wall = L; for (let d = 4; d <= L; d += 4) if (tile(P.x + Math.cos(a) * d, P.y + Math.sin(a) * d) === 1) { wall = d - 4; break; }
  for (L = wall; L > 0; L -= 4) { x = P.x + Math.cos(a) * L; y = P.y + Math.sin(a) * L; if (!bad(x, y)) break; }
  if (L > 0) { const f = SPR.mage.f[0][P.dir > 0 ? 0 : 1]; for (let i = 0; i < 4; i++) G.zones.push({ k: 'ghost', x: P.x + (x - P.x) * i / 4, y: P.y + (y - P.y) * i / 4, t: 0, T: .15 + i * .07, f, r: 0 }); burst(P.x, P.y - 8, 12, [0x8aa4ff, 0xffffff], 50); P.x = x; P.y = y; burst(x, y - 8, 12, [0x8aa4ff, 0xffffff], 70); }
  P.inv = Math.max(P.inv, .28); SND.play('dash'); buzz();
  if (bn('icy')) nova(44, .9, .9);
}
/* iki nokta arasındaki şeritte mi */
const inLane = (o, x, y, a, L, r) => { const dx = o.x - x, dy = o.y - y, u = dx * Math.cos(a) + dy * Math.sin(a); return u > -r && u < L && Math.abs(-dx * Math.sin(a) + dy * Math.cos(a)) < r; };
function lance(e, a, T, L = 230) { G.zones.push({ k: 'line', x: e.x, y: e.y, a, L, r: 9, t: 0, T, c: 0xff4a3a, fn: z => { if (e.dead) return; G.zones.push({ k: 'lance', x: z.x, y: z.y, a, L, r: 9, t: 0, T: .22, c: THEME[rm0.act].lamp }); if (inLane(P, z.x, z.y, a, L, 12)) hurt(e.dmg * 1.1); } }); }
function blinkTo(e, o, T, fn) { G.zones.push({ k: 'sum', x: o.x, y: o.y, r: e.D.boss ? 30 : 13, t: 0, T, c: 0xff6ae0, fn: () => { if (e.dead) return; burst(e.x, e.y - 8, 14, [0x6a2f86, 0xe8c8ff], 70); e.x = o.x; e.y = o.y; burst(e.x, e.y - 8, 14, [0x6a2f86, 0xe8c8ff], 70); SND.play('dash'); fn?.(); } }); }
function nova(r, m, fz) { SND.play('frost'); G.zones.push({ k: 'ring', x: P.x, y: P.y, r, t: 0, T: .4, c: 0x8fe4ff }); G.zones.push({ k: 'ice', x: P.x, y: P.y, r, t: 0, T: 1.4, c: 0x8fe4ff }); for (const e of G.foes) if (dist(P, e) < r + e.r) hitFoe(e, m, { ice: fz, c: '#a6ecff', q: 1 }); for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; burst(P.x + Math.cos(a) * r * .8, P.y + Math.sin(a) * r * .8, 1, [0xffffff, 0x8fe4ff], 30); } }
function canCast(i) { const k = S.slots[i]; return k && G.on && !G.paused && P.hp > 0 && !(P.cd[k] > 0) && P.mp >= SKILLS[k].mp; }
function cast(i, aim) {
  const k = S.slots[i]; if (!canCast(i)) { if (k) SND.play('no'); return false; }
  const D = SKILLS[k], r = S.sk[k] || 1, m = rm(r); P.mp -= D.mp; P.cd[k] = P.cdM = D.cd * P.cdr; P.cdF = P.cdF || {}; P.cdF[k] = P.cd[k]; if (Math.random() < pr('echo') * .04) { P.cd[k] = .4; G.zones.push({ k: 'ring', x: P.x, y: P.y, r: 26, t: 0, T: .4, c: 0x6fe8ff }); }
  const A = aim || (D.aim ? autoAim() : { ang: P.ang, d: 0 }); if (D.aim) P.ang = A.ang; P.swing = .25; buzz();
  const tx = P.x + Math.cos(A.ang) * A.d, ty = P.y + Math.sin(A.ang) * A.d;
  ({
    fire: () => { SND.play('fire'); shot({ p: 1, x: P.x + Math.cos(A.ang) * 12, y: P.y + Math.sin(A.ang) * 12, a: A.ang, v: 200, k: 'fire', c: 0xff7a2a, m: 0, r: 6, life: 1.1, big: m, rk: r }); },
    frost: () => { nova(52 + (r > 2 ? 14 : 0), 1.2 * m, 1.4 + r * .15 + (r > 2 ? .5 : 0)); shake(3); if (r > 4) for (let j = 0; j < 12; j++) shot({ p: 1, x: P.x, y: P.y, a: j / 12 * TAU, v: 230, k: 'ice', c: 0x8fe4ff, m: 1, r: 4, life: .8, ice: 1, pc: 2 }); },
    chain: () => {
      SND.play('zap'); let from = { x: P.x + Math.cos(A.ang) * 12, y: P.y - 12 }, e = null, bd = 9; const seen = new Set();
      for (const f of G.foes) { const d = dist(P, f), da = Math.abs(Math.atan2(Math.sin(angTo(P, f) - A.ang), Math.cos(angTo(P, f) - A.ang))); if (d < 165 && da < .7 && da + d / 200 < bd && los(P, f, true)) { bd = da + d / 200; e = f; } }
      if (!e) { G.zones.push({ k: 'zap', x: from.x, y: from.y, x2: P.x + Math.cos(A.ang) * 90, y2: P.y - 10 + Math.sin(A.ang) * 90, t: 0, T: .2, r: 0 }); return; }
      for (let j = 0, n = 4 + (r > 2 ? 3 : 0); j < n && e; j++) { G.zones.push({ k: 'zap', x: from.x, y: from.y, x2: e.x, y2: e.y - 8, t: -j * .05, T: .22, r: 0 }); seen.add(e); from = { x: e.x, y: e.y - 8 }; const c = e; hitFoe(c, 1.6 * m * .93 ** j, { shock: 1, stun: r > 4 ? .9 : 0, c: '#ffe98a', q: 1 }); e = null; let b = 95; for (const f of G.foes) if (!seen.has(f) && !f.dead && dist(c, f) < b) { b = dist(c, f); e = f; } } shake(2);
    },
    shield: () => { SND.play('shield'); P.sh = P.hpM * (.22 + r * .06); P.shT = 6; P.shR = r; G.zones.push({ k: 'ring', x: P.x, y: P.y, r: 28, t: 0, T: .4, c: 0x6fb4ff }); },
    whirl: () => { P.whirl = 2.6; P.whT = 0; P.whR = r; },
    vortex: () => { SND.play('vortex'); G.zones.push({ k: 'vortex', x: tx, y: ty, r: r > 2 ? 70 : 54, t: 0, T: 3, c: 0xb98cff, m: .45 * m, tick: 0, rk: r }); },
    meteor: () => { const R = 38 + r * 2, go = (x, y, T) => G.zones.push({ k: 'meteor', x, y, r: R, t: 0, T, c: 0xff5a2a, fn: z => { boom(z.x, z.y, R, 5 * m * (r > 4 ? .6 : 1), 0xff5a2a); shake(8); buzz('HEAVY'); if (r > 2) G.zones.push({ k: 'pool', x: z.x, y: z.y, r: R * .75, t: 0, T: 4, c: 0xff7a2a, m: .35 * m, tick: 0 }); } }); go(tx, ty, .8); if (r > 4) { go(tx + rnd(-46, 46), ty + rnd(-46, 46), 1.05); go(tx + rnd(-46, 46), ty + rnd(-46, 46), 1.3); } SND.play('fire'); },
    beam: () => { SND.play('beam'); P.beam = { t: 1.6, a: A.ang, tick: 0, r, m: .7 * m }; },
    storm: () => { SND.play('zap'); G.zones.push({ k: 'storm', x: tx, y: ty, r: r > 2 ? 74 : 58, t: 0, T: 5, c: 0x8fb0ff, m: 1.1 * m, tick: .2, rk: r }); },
    spike: () => { const n = r > 2 ? 9 : 6, hit = new Set(); for (const o of r > 4 ? [-.42, 0, .42] : [0]) for (let j = 0; j < n; j++) { const a = A.ang + o, x = P.x + Math.cos(a) * (20 + j * 17), y = P.y + Math.sin(a) * (20 + j * 17); if (blocked(x, y, true)) break; G.zones.push({ k: 'spike', x, y, r: 15, t: -j * .045, T: .55, c: 0xf08ad8, hit, m: 2.6 * m, a, v: j % 3 }); } SND.play('frost'); shake(4); },
    clone: () => { SND.play('shield'); for (let j = 0; j < (r > 4 ? 2 : 1); j++) { const a = P.ang + (j ? -1.9 : 1.9); let x = P.x + Math.cos(a) * 22, y = P.y + Math.sin(a) * 22; if (blocked(x, y)) { x = P.x; y = P.y; } G.zones.push({ k: 'clone', x, y, r: 12, t: 0, T: 7, c: 0x6fe8ff, m: .8 * m, tick: .3 + j * .2, a: P.ang, rk: r, fn: z => { if (z.rk > 2) boom(z.x, z.y, 44, 2.4 * rm(z.rk), 0x6fe8ff); else burst(z.x, z.y - 10, 20, [0x6fe8ff, 0xffffff], 60); } }); burst(x, y - 10, 20, [0x6fe8ff, 0xffffff], 70); } },
    time: () => { SND.play('vortex'); const T = 1.8 + r * .3; G.shots = G.shots.filter(s => { if (!s.p) burst(s.x, s.y - 8, 3, [0xffe0a0, 0xffffff], 30); return s.p; }); G.zones.push({ k: 'ring', x: P.x, y: P.y, r: 118, t: 0, T: .7, c: 0xffd06a }); for (const e of [...G.foes]) { e.fz = Math.max(e.fz, T * (e.D.boss ? 1.2 : 1)); if (r > 4) hitFoe(e, 3 * m, { q: 1, c: '#ffd06a' }); } if (r > 2) for (const q in P.cd) if (q !== 'time') P.cd[q] -= 2; shake(3); }
  })[k](); return true;
}
function ray(x, y, a, max = 230) { let d = 8; for (; d < max; d += 5) if (blocked(x + Math.cos(a) * d, y + Math.sin(a) * d, true)) break; return d; }

/* ---- düşman davranışı ---- */
function foeStep(e, dt) {
  const D = e.D; e.fl -= dt; e.shock -= dt;
  if (e.burn > 0) { e.burn -= dt; e.bt = (e.bt || 0) + dt; if (rnd() < dt * 14) G.parts.push({ x: e.x + rnd(-6, 6), y: e.y - rnd(16), vx: 0, vy: -26, t: 0, T: .4, c: pickR(['#ff7a2a', '#ffc04a']), s: 1, g: 0 }); if (e.bt > .5) { e.bt = 0; e.hp -= e.burnD * 1; num(e.x, e.y - 16, Math.max(1, Math.round(e.burnD)), '#ff9a4a', 1); if (e.hp <= 0) return kill(e); } }
  if (e.kx || e.ky) { move(e, e.kx * dt, e.ky * dt, Math.min(e.r, 6), e.fly); e.kx *= .02 ** dt; e.ky *= .02 ** dt; if (Math.abs(e.kx) + Math.abs(e.ky) < 3) e.kx = e.ky = 0; }
  if (e.fz > 0) { e.fz -= dt * (D.boss ? 1 : 1); if (!D.boss) return; } if (e.stun > 0) { e.stun -= dt; return; }
  if (e.slow > 0) { e.slow -= dt; dt *= D.boss ? .85 : .6; }
  const sl = D.boss && e.fz > 0 ? .5 : 1; dt *= sl; e.tm -= dt; const d = dist(e, P), cr = Math.min(e.r, 6), alive = P.hp > 0;
  const go = (a, v) => { if (!alive) return; walk(e, Math.cos(a) * v * dt, Math.sin(a) * v * dt, cr, e.fly); e.w += dt * v * .16; if (Math.abs(Math.cos(a)) > .2) e.dir = Math.sign(Math.cos(a)); };
  const face = () => e.dir = P.x < e.x ? -1 : 1;
  if (D.boss) return bossStep(e, dt, go, face, d);
  if (D.ai === 'bat') { e.w += dt * 11; const a = steer(e) + Math.sin(G.t * 3 + e.r * 7 + e.xp) * 1.1; if (e.tm > 0) go(a + Math.PI, e.spd * .8); else go(a, e.spd); if (d < e.r + 7 && e.tm <= 0) { hurt(e.dmg); e.tm = .9; } return; }
  if (D.blink && e.st === 'go' && alive) { e.bk = (e.bk ?? rnd(1.5, D.blink)) - dt; if (e.bk <= 0 && d > 50 && d < 230) { e.bk = D.blink * rnd(.9, 1.3); blinkTo(e, D.ai === 'melee' ? freeSpot(26, 62) : freeSpot(70, 130), .55, () => { e.tm = .35; }); } }
  if (e.st === 'go') {
    const see = d < 190 && los(e, P, true);
    if (D.ai === 'melee' || D.ai === 'slam') { if (d < D.reach && e.tm <= 0) { e.st = 'wind'; e.tm = D.wind; face(); e.a = angTo(e, P); if (D.ai === 'slam') G.zones.push({ k: 'warn', x: e.x, y: e.y, r: D.area, t: 0, T: D.wind, c: 0xff4a3a, own: e }); } else if (d > D.reach * .7) go(steer(e), e.spd); else face(); }
    else if (D.ai === 'shoot') {
      if (see && e.tm <= 0 && d < 165) { e.st = 'wind'; e.tm = D.wind; face(); } else if (see && d < 62) go(angTo(P, e) + .5 * e.dir, e.spd * .9); else if (d > 120 || !see) go(steer(e), e.spd); else { go(angTo(e, P) + 1.57 * (e.xp % 2 > 1 ? 1 : -1), e.spd * .45); face(); }
      if (D.heal && e.tm < -.1) for (const f of G.foes) if (f !== e && f.hp < f.hpM * .7 && dist(e, f) < 90 && !f.healed) { f.healed = 1; f.hp = Math.min(f.hpM, f.hp + f.hpM * .25); burst(f.x, f.y - 8, 10, [0xb6ff5a, 0xffffff], 40); break; }
    }
    else if (D.ai === 'charge') { if (see && d < 105 && e.tm <= 0) { e.st = 'wind'; e.tm = D.wind; e.a = angTo(e, P); face(); G.zones.push({ k: 'line', x: e.x, y: e.y, a: e.a, L: 95, r: 6, t: 0, T: D.wind, c: 0xff4a3a, own: e }); } else go(steer(e) + Math.sin(G.t * 2 + e.xp) * .5, d < 45 ? e.spd * .3 : e.spd); }
  } else if (e.st === 'wind') {
    if (e.tm > 0) return; e.st = 'act'; e.tm = .22;
    if (D.ai === 'melee') { e.kx = Math.cos(e.a) * 130; e.ky = Math.sin(e.a) * 130; const da = Math.cos(angTo(e, P) - e.a); if (d < D.reach + 11 && da > .1) hurt(e.dmg); G.zones.push({ k: 'slash', x: e.x + Math.cos(e.a) * 13, y: e.y - 8 + Math.sin(e.a) * 13, a: e.a, r: D.reach * .7, t: 0, T: .16 }); }
    if (D.ai === 'slam') { shake(3); SND.play('boom'); G.zones.push({ k: 'ring', x: e.x, y: e.y, r: D.area, t: 0, T: .3, c: 0xffb08a }); burst(e.x, e.y, 16, [0xb0a090, 0x6a5a60], 90); if (d < D.area + 4) hurt(e.dmg); if (D.ring) for (let i = 0; i < 8; i++) foeShot(e, i / 8 * TAU, 85, 'flame', .6); }
    if (D.lob) { const o = { x: P.x, y: P.y }, bomb = D.lob === 'bomb'; SND.play('bolt'); G.zones.push({ k: 'warn', x: o.x, y: o.y, r: bomb ? 27 : 22, t: 0, T: .95, c: bomb ? 0xff4a3a : 0xb6ff5a, lob: 1, sx: e.x, sy: e.y - 16, fn: z => { if (bomb) { boom(z.x, z.y, 27, 0, 0xff8a2a, 1); SND.play('boom'); if (dist(z, P) < 30) hurt(e.dmg); } else { G.zones.push({ k: 'pool', x: z.x, y: z.y, r: 22, t: 0, T: 3.5, c: 0x9ad84a, foe: 1, d: e.dmg * .6 }); burst(z.x, z.y, 12, [0xb6ff5a], 50); } } }); }
    else if (D.ai === 'shoot') { const s = D.shot, a = angTo(e, P); for (let i = 0; i < s.n; i++) foeShot(e, a + (i - (s.n - 1) / 2) * (s.arc || 0), s.spd, s.k, 1, { hom: s.hom, nova: s.nova }); SND.play(s.k === 'arrow' ? 'bolt' : 'fire'); }
    if (D.ai === 'charge') e.tm = .45;
  } else if (e.st === 'act') {
    if (D.ai === 'charge') { const ok = move(e, Math.cos(e.a) * D.dash * dt, Math.sin(e.a) * D.dash * dt, cr, e.fly); e.w += dt * 20; if (d < e.r + 8) hurt(e.dmg); if (!ok) e.tm = 0; if (rnd() < .5) burst(e.x, e.y, 1, [0x9a8a90], 20); }
    if (e.tm <= 0) { e.st = 'go'; e.tm = D.rest * rnd(.8, 1.2) * Math.max(.55, 1 - .028 * run.c); }
  }
}
function bossStep(e, dt, go, face, d) {
  const D = e.D, p2 = e.hp < e.hpM * .5, rate = p2 ? 1.35 : 1;
  if (p2 && !e.rage) { e.rage = 1; SND.play('roar'); shake(8); UI.banner('Öfkelendi!', D.n); G.zones.push({ k: 'ring', x: e.x, y: e.y - 10, r: 80, t: 0, T: .6, c: 0xff4a3a }); }
  if (e.st === 'reb') { e.hp = Math.min(e.hpM * .45, e.hp + e.hpM * .45 * dt / 2); if (rnd() < .6) burst(e.x + rnd(-24, 24), e.y - rnd(30), 1, [0xff8a2a, 0xffd86a], 40); if (e.tm <= 0) { e.st = 'go'; e.tm = .9; SND.play('roar'); shake(9); UI.banner('Küllerinden doğdu!', D.n); G.zones.push({ k: 'ring', x: e.x, y: e.y - 10, r: 100, t: 0, T: .7, c: 0xffb03a }); for (let j = 0; j < 20; j++) foeShot(e, j / 20 * TAU, 90, D.k, .8); } return; }
  if (d < e.r + 5 && e.st === 'rush') hurt(e.dmg * 1.2);
  if (e.st === 'go') { if (d > 40) go(steer(e), e.spd * rate); else face(); if (e.tm <= 0) { e.act = D.boss[e.pat++ % D.boss.length]; e.more = e.act === 'triple' ? 2 : 0; if (e.act === 'triple') e.act = 'rush'; e.st = 'wind'; e.tm = .7 / rate; face(); e.n = 0; if (e.act === 'slam') { e.tm = .95 / rate; G.zones.push({ k: 'warn', x: e.x, y: e.y, r: D.area, t: 0, T: e.tm, c: 0xff4a3a, own: e }); } if (e.act === 'rush') { e.a = angTo(e, P); G.zones.push({ k: 'line', x: e.x, y: e.y, a: e.a, L: 190, r: 14, t: 0, T: e.tm, c: 0xff4a3a, own: e }); } } return; }
  if (e.st === 'wind') { if (rnd() < .4) burst(e.x + rnd(-20, 20), e.y - rnd(40), 1, [0xff6a4a, 0xffe0a0], 20); if (e.tm <= 0) { e.st = e.act === 'rush' ? 'rush' : 'do'; e.tm = { rush: .75, spiral: 2.4, fan: 1.2, ring: .9, cross: 2.1, wave: 1.9, blink: .95, seek: 1.5, grid: 2.1, volley: 1.7, sweep: 1.9, gaze: 1.1, pounce: 2.5, dig: 3, cage: 1.3, gaps: 1.8 }[e.act] || .35; e.f = 0; } return; }
  e.f -= dt; const rest = () => { e.z = e.ht = 0; e.hid = 0; if (e.more > 0 && P.hp > 0) { e.more--; e.st = 'wind'; e.act = 'rush'; e.n = 0; e.tm = .48 / rate; e.a = angTo(e, P); face(); G.zones.push({ k: 'line', x: e.x, y: e.y, a: e.a, L: 190, r: 14, t: 0, T: e.tm, c: 0xff4a3a, own: e }); return; } e.st = 'go'; e.tm = p2 ? .8 : 1.4; };
  if (e.st === 'rush') { const ok = move(e, Math.cos(e.a) * 260 * dt, Math.sin(e.a) * 260 * dt, 6); e.w += dt * 18; burst(e.x, e.y, 1, [0x9a8a90], 30); if (!ok) { if (!e.n) { shake(6); SND.play('boom'); for (let i = 0; i < 10; i++) foeShot(e, i / 10 * TAU, 90, D.k, .7); } e.n = 1; e.tm = 0; } if (e.tm <= 0) rest(); return; }
  const every = (t, f) => { if (e.f <= 0) { e.f = t; f(e.n++); } };
  /* sıçrama ve yeraltı: hedefe varınca yere vurur */
  if (e.ht > 0) {
    e.ht -= dt; const u = clamp(1 - e.ht / e.hT, 0, 1), dig = e.act === 'dig'; if (dig) { e.x = e.x0 + (e.hx - e.x0) * u; e.y = e.y0 + (e.hy - e.y0) * u; burst(e.x, e.y, 2, [0xff8a2a, 0x5a3a34], 50); } else { e.x = e.x0 + (e.hx - e.x0) * u; e.y = e.y0 + (e.hy - e.y0) * u; e.z = Math.sin(u * Math.PI) * 54; }
    if (e.ht <= 0) { e.z = 0; e.hid = 0; e.x = e.hx; e.y = e.hy; shake(7); SND.play('boom'); burst(e.x, e.y, 36, [0xffb08a, 0x8a7a80], 150); G.zones.push({ k: 'ring', x: e.x, y: e.y, r: 34, t: 0, T: .35, c: 0xffb08a }); if (dist(e, P) < 36) hurt(e.dmg * 1.1); for (let i = 0, n = p2 ? 12 : 8; i < n; i++) foeShot(e, (i + .5) / n * TAU, 96, D.k, .7); }
  }
  const jump = T => { const o = tile(P.x, P.y) === 0 ? { x: (P.x >> 4) * 16 + 8, y: (P.y >> 4) * 16 + 8 } : freeSpot(20, 80); e.x0 = e.x; e.y0 = e.y; e.hx = o.x; e.hy = o.y; e.ht = e.hT = T; face(); G.zones.push({ k: 'warn', x: o.x, y: o.y, r: 34, t: 0, T, c: 0xff4a3a, own: e }); SND.play('tele'); };
  switch (e.act) {
    case 'seek': every(p2 ? .34 : .46, i => { for (const q of [-1, 1]) foeShot(e, angTo(e, P) + q * (1.1 + i * .1), 86, D.k, .8, { hom: 1.7, life: 3.6 }); SND.play('bolt'); }); break;
    case 'grid': every(1, i => { const o = i % 2, n = p2 ? 5 : 4, sh = rnd(-14, 14); for (let j = 0; j < n; j++) { const q = (j - (n - 1) / 2) * 46 + sh, s = Object.create(e); s.x = o ? P.x - 170 : P.x + q; s.y = o ? P.y + q : P.y - 170; lance(s, o ? 0 : Math.PI / 2, .85, 340); } SND.play('tele'); }); break;
    case 'volley': every(p2 ? .7 : .85, () => { const a0 = angTo(e, P); for (const o of p2 ? [-.38, 0, .38] : [-.2, .2]) for (let j = 0; j < 8; j++) { const x = e.x + Math.cos(a0 + o) * (34 + j * 25), y = e.y + Math.sin(a0 + o) * (34 + j * 25); if (tile(x, y) === 1) break; G.zones.push({ k: 'warn', x, y, r: 17, t: -j * .07, T: .75, c: 0xff4a3a, rock: 1, fn: z => { boom(z.x, z.y, 17, 0, 0xff8a2a, 1); if (dist(z, P) < 20) hurt(e.dmg); } }); } SND.play('fire'); }); break;
    case 'sweep': if (!e.n) { e.sg = Math.random() < .5 ? -1 : 1; e.a = angTo(e, P) - e.sg * 1.1; } every(.1, i => { for (const o of p2 ? [0, Math.PI] : [0]) lance(e, e.a + o + e.sg * i * .125, .62); if (i % 3 === 0) SND.play('tele'); }); break;
    case 'gaze': if (!e.n++) { SND.play('tele'); G.zones.push({ k: 'cone', x: e.x, y: e.y, a: angTo(e, P), w: p2 ? .7 : .52, r: 175, t: 0, T: .95, c: 0xc6f0a0, own: e, fn: z => { SND.play('zap'); G.zones.push({ k: 'cone', x: z.x, y: z.y, a: z.a, w: z.w, r: z.r, t: 0, T: .25, c: 0xffffff, son: 1 }); const q = angTo(z, P) - z.a; if (dist(z, P) < z.r && Math.abs(Math.atan2(Math.sin(q), Math.cos(q))) < z.w && los(z, P, true) && P.inv <= 0) { hurt(e.dmg); P.tas = 1.3; } } }); } break;
    case 'pounce': every(.82, () => jump(.72)); break;
    case 'dig': every(1, () => { e.hid = 1; burst(e.x, e.y - 10, 30, [0xff8a2a, 0x5a3a34], 100); jump(.95); }); break;
    case 'cage': if (!e.n++) { const g = rnd(TAU), pz = e.k === 'plague', c = { x: P.x, y: P.y }; for (let j = 0; j < 9; j++) { const a = g + j / 11 * TAU, x = c.x + Math.cos(a) * 52, y = c.y + Math.sin(a) * 52; if (tile(x, y) === 1) continue; G.zones.push({ k: 'warn', x, y, r: 19, t: 0, T: .6 + j * .03, c: pz ? 0xb6ff5a : 0xff4a3a, fn: z => { if (pz) G.zones.push({ k: 'pool', x: z.x, y: z.y, r: 19, t: 0, T: 3.5, c: 0x9ad84a, foe: 1, d: e.dmg * .5 }); else { boom(z.x, z.y, 19, 0, D.k === 'flame' ? 0xff8a2a : 0x9fc0ff, 1); if (dist(z, P) < 22) hurt(e.dmg); } } }); } for (const [T, r] of [[1.35, 32], ...(p2 ? [[2, 26]] : [])]) G.zones.push({ k: 'warn', x: c.x, y: c.y, r, t: 0, T, c: 0xff4a3a, rock: 1, fn: z => { boom(z.x, z.y, r, 0, 0xffe08a, 1); SND.play('boom'); if (dist(z, P) < r + 3) hurt(e.dmg * 1.2); } }); SND.play('tele'); } break;
    case 'gaps': every(p2 ? .55 : .7, () => { const g = angTo(e, P) + rnd(-1.1, 1.1); for (let j = 0; j < 32; j++) { const a = j / 32 * TAU, q = Math.abs(Math.atan2(Math.sin(a - g), Math.cos(a - g))); if (q > .36) foeShot(e, a, 80, D.k, .8); } SND.play('fire'); }); break;
    case 'ring': every(.42, i => { const n = p2 ? 18 : 14; for (let j = 0; j < n; j++) foeShot(e, (j + i * .5) / n * TAU, 88, D.k, .8); SND.play('fire'); }); break;
    case 'fan': every(.36, i => { const a = angTo(e, P), n = p2 ? 6 : 5; for (let j = 0; j < n; j++) foeShot(e, a + (j - (n - 1) / 2) * .22, 118, D.k, .8); SND.play('fire'); }); break;
    case 'spiral': every(.1, i => { const m = p2 ? 3 : 2; for (let j = 0; j < m; j++) foeShot(e, i * .27 + j / m * TAU, 84, D.k, .7); if (i % 3 === 0) SND.play('bolt'); }); break;
    case 'summon': if (!e.n++) for (let i = 0; i < (p2 ? 4 : 3); i++) if (G.foes.length + G.pending < 8) spawnAt(D.call, freeSpot(50, 200), { minion: 1 }); break;
    case 'slam': if (!e.n++) { shake(7); SND.play('boom'); burst(e.x, e.y, 40, [0xffb08a, 0x8a7a80], 160); G.zones.push({ k: 'ring', x: e.x, y: e.y, r: D.area, t: 0, T: .35, c: 0xffb08a }); if (d < D.area + 5) hurt(e.dmg * 1.4); for (let i = 0; i < 12; i++) foeShot(e, i / 12 * TAU, 100, D.k, .7); } break;
    case 'cross': every(.62, i => { const n = p2 ? 6 : 4, a = angTo(e, P) + (i % 2 ? Math.PI / n : 0); for (let j = 0; j < n; j++) lance(e, a + j / n * TAU, .75); SND.play('tele'); }); break;
    case 'wave': every(p2 ? .55 : .75, i => { const a = angTo(e, P), gap = 2 + Math.floor(Math.random() * 5); for (let j = 0; j < 9; j++) if (j !== gap && j !== gap + 1) foeShot({ x: e.x - Math.sin(a) * (j - 4) * 15, y: e.y + Math.cos(a) * (j - 4) * 15, dmg: e.dmg }, a, 98, D.k, .8); SND.play('fire'); }); break;
    case 'blink': if (!e.n++) blinkTo(e, freeSpot(60, 120), .6, () => { const n = p2 ? 14 : 10; for (let j = 0; j < n; j++) foeShot(e, j / n * TAU, 92, D.k, .7); }); break;
    case 'rain': if (!e.n++) for (let i = 0; i < (p2 ? 11 : 8); i++) { const o = i < 2 ? { x: P.x + rnd(-14, 14), y: P.y + rnd(-14, 14) } : freeSpot(20, 130); G.zones.push({ k: 'warn', x: o.x, y: o.y, r: 21, t: -i * .13, T: 1, c: 0xff4a3a, rock: 1, fn: z => { boom(z.x, z.y, 21, 0, 0xff8a2a, 1); SND.play('boom'); if (dist(z, P) < 25) hurt(e.dmg * 1.1); } }); } break;
    case 'pools': if (!e.n++) for (let i = 0; i < (p2 ? 6 : 4); i++) { const o = i < 1 ? { x: P.x, y: P.y } : freeSpot(20, 110); G.zones.push({ k: 'warn', x: o.x, y: o.y, r: 24, t: -i * .1, T: .9, c: 0xb6ff5a, fn: z => { G.zones.push({ k: 'pool', x: z.x, y: z.y, r: 24, t: 0, T: 5, c: 0x9ad84a, foe: 1, d: e.dmg * .5 }); burst(z.x, z.y, 12, [0xb6ff5a], 50); } }); } break;
  }
  if (e.tm <= 0 && !(e.ht > 0)) rest();
}

/* asaların vuruş etkileri */
function staffHit(s, e) {
  const st = s.st; if (st === 'murekkep') e.slow = 1.6;
  if (st === 'kovan' && rnd() < .35) shot({ p: 1, x: s.x, y: s.y, a: rnd(TAU), v: 190, k: 'bolt', st: 'hiclik', c: 0xffc83a, m: .5, r: 3, life: 1.1, hit: new Set([e]) });
  if (st === 'tas' && !e.dead && rnd() < .16) { if (e.D.boss) e.slow = 1; else e.stun = Math.max(e.stun || 0, 1); burst(e.x, e.y - 8, 10, [0xb0b0a0, 0xe0e0d0], 50); }
  if (st === 'yildiz' && rnd() < .2) G.zones.push({ k: 'fall', rock: 1, x: e.x, y: e.y, r: 26, t: 0, T: .45, c: 0xffe9a0, fn: z => boom(z.x, z.y, 26, 1.6, 0xffe08a, 1) });
   if (st === 'buz' && !e.dead && rnd() < .22) { e.fz = Math.max(e.fz, .8 * P.el * (e.D.boss ? .4 : 1)); burst(e.x, e.y - 8, 6, [0xffffff, 0x8fe4ff], 40); }
  if (st === 'kan') P.hp = Math.min(P.hpM, P.hp + P.hpM * .003);
  if (st === 'kristal') for (const q of [-.55, .55]) { const a = Math.atan2(s.vy, s.vx) + q; shot({ p: 1, x: s.x, y: s.y, a, v: 230, k: 'bolt', c: s.c, m: s.m * .4, r: 3, life: .45, hit: new Set(s.hit) }); }
  if (st === 'simsek') { const f = nearest(e, 75, new Set([e])); if (f && !f.dead) { G.zones.push({ k: 'zap', x: e.x, y: e.y - 8, x2: f.x, y2: f.y - 8, t: 0, T: .16, r: 0 }); hitFoe(f, s.m * .45, { q: 1, c: '#ffe98a' }); } }
}

/* ---- ana adım ---- */
function step(dt) {
  G.t += dt; G.red = Math.max(0, (G.red || 0) - dt); V.sh *= .004 ** dt; G.fade = Math.max(0, G.fade - dt * 2.4);
  if (G.stop > 0) { G.stop -= dt; return; } if (G.slow > 0) { G.slow -= dt; dt *= .35; }
  run.t += dt; if (G.hints.length && run.t > G.hints[0][0]) UI.hint(G.hints.shift()[1]);
  /* oyuncu */
  P.inv -= dt; P.fl = (P.fl || 0) - dt; P.atk -= dt; P.swing -= dt; P.dcdT -= dt; for (const k in P.cd) P.cd[k] -= dt; P.mp = Math.min(P.mpM, P.mp + P.reg * dt); if (P.hp > 0 && G.state === 'fight' && pr('regen')) P.hp = Math.min(P.hpM, P.hp + P.hpM * .0012 * pr('regen') * dt); if (P.shT > 0 && (P.shT -= dt) <= 0) endShield();
  if (P.hp > 0) {
    P.tas = (P.tas || 0) - dt; const l = Math.hypot(I.mx, I.my), sp = P.spd * (P.tas > 0 ? .3 : 1) * (P.beam ? .4 : 1) * (P.whirl > 0 && P.whR > 2 ? 1.3 : 1); P.mv = l > .15;
    if (P.mv) { const k = Math.min(l, 1) / l * sp * dt; walk(P, I.mx * k, I.my * k, 5); P.w += dt * 9; if (!I.atk && P.swing < 0 && !P.beam) P.ang = Math.atan2(I.my, I.mx); }
    if (Math.abs(Math.cos(P.ang)) > .1) P.dir = Math.cos(P.ang) < 0 ? -1 : 1;
    if (I.atk && P.atk <= 0 && !P.beam && !(P.whirl > 0)) attack();
    if (P.whirl > 0) { P.whirl -= dt; P.whT -= dt; if (P.whT <= 0) { P.whT = .22; SND.play('whirl'); for (const e of G.foes) if (dist(P, e) < 33 + e.r) hitFoe(e, .6 * rm(P.whR), { kb: 45, ang: angTo(P, e), c: '#a8ffe4', q: 1 }); if (P.whR > 4) for (let i = 0; i < 2; i++) shot({ p: 1, x: P.x, y: P.y, a: rnd(TAU), v: 200, k: 'ice', c: 0x57d6b4, m: .5, r: 4, life: .5 }); } }
    if (P.beam) { const b = P.beam; b.t -= dt; const w = I.aim ?? (nearest(P) ? angTo(P, nearest(P)) : b.a), da = Math.atan2(Math.sin(w - b.a), Math.cos(w - b.a)); b.a += clamp(da, -1.6 * dt, 1.6 * dt); P.ang = b.a; b.tick -= dt; const wd = b.r > 2 ? 11 : 7; b.rays = (b.r > 4 ? [-.35, 0, .35] : [0]).map(o => [b.a + o, ray(P.x, P.y, b.a + o)]); if (b.tick <= 0) { b.tick = .1; for (const [a, L] of b.rays) for (const e of G.foes) { const dx = e.x - P.x, dy = e.y - P.y, u = dx * Math.cos(a) + dy * Math.sin(a), v = Math.abs(-dx * Math.sin(a) + dy * Math.cos(a)); if (u > 0 && u < L + 6 && v < wd + e.r) hitFoe(e, b.m, { q: 1, c: '#ffc4f2' }); } shake(1.5); } if (b.t <= 0) P.beam = null; }
    const no = bn('orbit'); if (no) { P.orb += dt * 3; for (let i = 0; i < no; i++) { const a = P.orb + i / no * TAU, o = { x: P.x + Math.cos(a) * 32, y: P.y + Math.sin(a) * 26 }; for (const e of G.foes) if (dist(o, e) < 6 + e.r && !(e.ob > G.t)) { e.ob = G.t + .5; hitFoe(e, .8, { kb: 40, ang: a, c: '#d7b8ff' }); } } }
  }
  if ((G.flowT -= dt) <= 0) { G.flowT = .25; flow(); }
  for (const e of G.foes) if (!e.dead) foeStep(e, dt);
  for (let i = 0; i < G.foes.length; i++) for (let j = i + 1; j < G.foes.length; j++) { const a = G.foes[i], b = G.foes[j], d = dist(a, b) || .1, m = (a.r + b.r) * .8; if (d < m) { const k = (m - d) / d * .5, dx = (b.x - a.x) * k, dy = (b.y - a.y) * k; if (!a.D.boss) move(a, -dx, -dy, 6, a.fly); if (!b.D.boss) move(b, dx, dy, 6, b.fly); } }
  G.foes = G.foes.filter(e => !e.dead);
  /* mermiler */
  for (const s of G.shots) {
    if (s.st === 'hiclik') { const e = nearest(s, 95, s.hit); if (e) { const a = Math.atan2(s.vy, s.vx), w = angTo(s, e), v = Math.hypot(s.vx, s.vy), q = a + clamp(Math.atan2(Math.sin(w - a), Math.cos(w - a)), -6 * dt, 6 * dt); s.vx = Math.cos(q) * v; s.vy = Math.sin(q) * v; } }
    if (s.hom && s.t < 2.4 && P.hp > 0) { const a = Math.atan2(s.vy, s.vx), w = angTo(s, P), v = Math.hypot(s.vx, s.vy), q = a + clamp(Math.atan2(Math.sin(w - a), Math.cos(w - a)), -s.hom * dt, s.hom * dt); s.vx = Math.cos(q) * v; s.vy = Math.sin(q) * v; }
    if (s.st === 'kukla') { if (!s.don && s.t > .42) { s.don = 1; s.hit.clear(); s.life = 1.6; } if (s.don) { const a = angTo(s, P); s.vx = Math.cos(a) * 290; s.vy = Math.sin(a) * 290; if (dist(s, P) < 12) s.dead = 1; } }
    s.t += dt; s.x += s.vx * dt; s.y += s.vy * dt; if (s.k === 'fire' || s.big) { if (rnd() < .8) G.parts.push({ x: s.x + rnd(-3, 3), y: s.y - 8 + rnd(-3, 3), vx: rnd(-10, 10), vy: rnd(-24, 0), t: 0, T: .35, c: pickR(['#ff7a2a', '#ffc04a', '#8a2a2a']), s: 2, g: 0 }); } else if (s.p && rnd() < .35) G.parts.push({ x: s.x, y: s.y - 8, vx: 0, vy: 0, t: 0, T: .22, c: hx(s.c), s: 1, g: 0 });
    const end = () => { if (s.big) { boom(s.x, s.y, 26 + s.rk * 2, 2.4 * s.big, 0xff7a2a); if (s.rk > 2) G.zones.push({ k: 'pool', x: s.x, y: s.y, r: 22, t: 0, T: 2.6, c: 0xff7a2a, m: .3 * s.big, tick: 0 }); if (s.rk > 4) for (let i = 0; i < 3; i++) shot({ p: 1, x: s.x - s.vx * .03, y: s.y - s.vy * .03, a: Math.atan2(s.vy, s.vx) + (i - 1) * 2.1, v: 170, k: 'fire', c: 0xff7a2a, m: 1.1 * s.big, r: 5, life: .45, fire: 1 }); } else if (s.ex) boom(s.x, s.y, s.ex, s.st === 'gulle' ? 1.1 : .6, 0xff9a4a, 1); else if (s.st === 'magma' && rnd() < .45) G.zones.push({ k: 'pool', x: s.x, y: s.y, r: 18, t: 0, T: 2, c: 0xff7a2a, m: .28, tick: 0 }); if (s.nova) for (let i = 0; i < s.nova; i++) foeShot({ x: s.x - s.vx * .02, y: s.y - s.vy * .02, dmg: s.d }, i / s.nova * TAU, 90, 'flame', .6); s.dead = 1; };
    if (s.t > s.life) end(); else if (s.bnc > 0 && blocked(s.x, s.y, true)) { s.bnc--; s.hit.clear(); const px = s.x - s.vx * dt, py = s.y - s.vy * dt, hx1 = blocked(s.x, py, true), hy1 = blocked(px, s.y, true); if (hx1 || !hy1) s.vx *= -1; if (hy1 || !hx1) s.vy *= -1; s.x = px; s.y = py; burst(s.x, s.y - 8, 4, [s.c, 0xffffff], 40); } else if (s.don && blocked(s.x, s.y, true)) s.dead = 1; else if (s.st === 'kukla' && blocked(s.x, s.y, true)) { s.x -= s.vx * dt; s.y -= s.vy * dt; s.don = 1; s.hit.clear(); s.life = 1.6; } else if (blocked(s.x, s.y, true)) { s.x -= s.vx * dt; s.y -= s.vy * dt; if (s.p) burst(s.x, s.y - 8, 4, [s.c, 0xffffff], 40); end(); }
    else if (s.p) { for (const e of G.foes) if (!e.dead && !e.hid && !s.hit.has(e) && Math.hypot(s.x - e.x, (s.y - e.y) * .85) < s.r + e.r) { s.hit.add(e); if (!s.big) hitFoe(e, s.m * (s.st === 'veba' ? 1 + .9 * (1 - e.hp / e.hpM) : 1), { cr: s.st === 'ay' ? .25 : 0, kb: 45, ang: Math.atan2(s.vy, s.vx), fire: s.fire, ice: s.ice, c: s.k === 'ice' ? '#a6ecff' : 0 }); if (s.base) { P.mp = Math.min(P.mpM, P.mp + 2); staffHit(s, e); } burst(s.x, s.y - 8, 5, [s.c, 0xffffff], 60); if (s.big || !(s.pc-- > 0)) { end(); break; } } }
    else if (Math.hypot(s.x - P.x, s.y - P.y) < s.r + 4.5 && P.hp > 0 && P.inv <= 0) { if (P.sh > 0 && P.shR > 4) { s.p = 1; s.vx *= -1.6; s.vy *= -1.6; s.c = 0x6fb4ff; s.m = 1.2; s.k = 'bolt'; s.t = 0; s.life = 1.2; P.inv = .1; SND.play('shield'); } else { hurt(s.d); s.dead = 1; } }
  }
  G.shots = G.shots.filter(s => !s.dead);
  /* alanlar */
  for (const z of G.zones) {
    z.t += dt; if (z.own && (z.own.dead || z.own.fz > 0 && !z.own.D.boss)) { z.dead = 1; if (!z.own.dead) { z.own.st = 'go'; z.own.tm = .3; } continue; }
    if (z.k === 'pool') { if (rnd() < .3) G.parts.push({ x: z.x + rnd(-z.r, z.r) * .7, y: z.y + rnd(-z.r, z.r) * .5, vx: 0, vy: -18, t: 0, T: .5, c: hx(z.c), s: 1, g: 0 }); if (z.foe) { if (Math.hypot(P.x - z.x, (P.y - z.y) * 1.3) < z.r) hurt(z.d); } else if ((z.tick -= dt) <= 0) { z.tick = .4; for (const e of G.foes) if (dist(z, e) < z.r + e.r * .5) hitFoe(e, z.m, { fire: 1, q: 1, c: '#ff9a4a' }); } }
    if (z.k === 'vortex') { for (const e of G.foes) if (!e.D.boss) { const d = dist(z, e); if (d < z.r + 10 && d > 5) { const a = angTo(e, z), v = 75 / (e.r / 8); move(e, Math.cos(a) * v * dt, Math.sin(a) * v * dt, 6, e.fly); } } if ((z.tick -= dt) <= 0) { z.tick = .3; for (const e of G.foes) if (dist(z, e) < z.r * .75 + e.r) hitFoe(e, z.m, { q: 1, c: '#d7b8ff' }); } for (let i = 0; i < 2; i++) { const a = rnd(TAU); G.parts.push({ x: z.x + Math.cos(a) * z.r, y: z.y - 6 + Math.sin(a) * z.r * .8, vx: -Math.cos(a) * z.r * 2 - Math.sin(a) * 40, vy: -Math.sin(a) * z.r * 1.6 + Math.cos(a) * 40, t: 0, T: .42, c: pickR(['#b98cff', '#ffffff', '#7c4bd0']), s: 1, g: 0 }); } if (z.t >= z.T && z.rk > 4) boom(z.x, z.y, z.r, 3 * rm(z.rk), 0xb98cff); }
    if (z.k === 'storm' && (z.tick -= dt) <= 0) { z.tick = .32; const c = G.foes.filter(e => !e.dead && dist(z, e) < z.r + e.r); if (c.length) { let e = pickR(c); G.zones.push({ k: 'zap', x: z.x + rnd(-20, 20), y: z.y - 78, x2: e.x, y2: e.y - 8, t: 0, T: .18, r: 0 }); SND.play('zap'); hitFoe(e, z.m, { q: 1, shock: 1, c: '#ffe98a' }); if (z.rk > 4) { const f = nearest(e, 80, new Set([e])); if (f && !f.dead) { G.zones.push({ k: 'zap', x: e.x, y: e.y - 8, x2: f.x, y2: f.y - 8, t: 0, T: .18, r: 0 }); hitFoe(f, z.m * .7, { q: 1, shock: 1, c: '#ffe98a' }); } } } }
    if (z.k === 'spike' && z.t > 0 && !z.on) { z.on = 1; burst(z.x, z.y - 6, 6, [0xf08ad8, 0x6fd0ff, 0xffffff], 70); for (const e of G.foes) if (!z.hit.has(e) && dist(z, e) < z.r + e.r) { z.hit.add(e); hitFoe(e, z.m, { kb: 140, ang: z.a, stun: .4, c: '#ffc4f2', q: 1 }); } }
    if (z.k === 'clone' && (z.tick -= dt) <= 0) { const e = nearest(z, 165); z.tick = .36; if (e) { z.a = angTo(z, e); shot({ p: 1, x: z.x + Math.cos(z.a) * 10, y: z.y + Math.sin(z.a) * 10, a: z.a, v: 250, k: 'bolt', c: 0x6fe8ff, m: z.m, r: 4, life: .8 }); } }
    if (z.t >= z.T) { z.dead = 1; z.fn?.(z); }
  }
  G.zones = G.zones.filter(z => !z.dead);
  for (const p of G.parts) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= .06 ** dt; p.vy *= .06 ** dt; } G.parts = G.parts.filter(p => p.t < p.T);
  for (const n of G.nums) n.t += dt; G.nums = G.nums.filter(n => n.t < .7);
  for (const o of G.drops) { o.t += dt; const d = dist(o, { x: P.x, y: P.y - 6 }), pull = o.k === 'xp' ? o.t > .35 : d < 40 && (o.k === 'hp' ? P.hp < P.hpM : P.mp < P.mpM); if (pull) { const a = angTo(o, { x: P.x, y: P.y - 6 }), v = o.k === 'xp' ? 130 + o.t * 240 : 150; o.vx = Math.cos(a) * v; o.vy = Math.sin(a) * v; } else { o.vx *= .03 ** dt; o.vy *= .03 ** dt; } o.x += o.vx * dt; o.y += o.vy * dt; if (d < 9 && o.t > .25 && P.hp > 0) { if (o.k === 'xp') { gainXP(o.v); o.dead = 1; SND.play('orb'); } else if (pull) { o.dead = 1; SND.play('orb'); if (o.k === 'hp') { P.hp = Math.min(P.hpM, P.hp + P.hpM * .15); num(P.x, P.y - 30, Math.round(P.hpM * .15), '#7cff9a', 1); } else P.mp = Math.min(P.mpM, P.mp + 35); } } }
  G.drops = G.drops.filter(o => !o.dead);
  /* oda akışı */
  if (G.state === 'fight') {
    const left = G.foes.length + G.pending; if (G.wait > 0) { G.wait -= dt; if (G.wait <= 0) nextWave(); }
    else if (left <= (G.wave < G.waves ? 1 : 0)) { if (G.wave < G.waves) nextWave(); else { G.state = 'clear'; G.over = run.room === run.rooms - 1 ? 2 : 1; G.shots = G.shots.filter(s => s.p); G.zones = G.zones.filter(z => !z.foe); SND.boss = false; if (run.room === run.rooms - 1) { SND.play('win'); run.tower ? kuleOdul() : UI.banner('Bölüm tamamlandı', run.L.n); } } }
  } else if (G.over > 0 && (G.over -= dt) <= 0) {
    if (G.state === 'dead') endLevel(false); else if (run.room === run.rooms - 1 && !run.tower) endLevel(true);
    else if (run.tower && run.room < run.rooms - 1) openDoor();
    else { const more = k => bn(k) < BOONS[k].max || run.tower && ['wrath', 'life', 'ward'].includes(k), few = Object.keys(BOONS).filter(more).length < 4, ks = Object.keys(BOONS).filter(k => more(k) && (few || k !== 'life' || P.hp < P.hpM * .75 || Math.random() < .3)), c = []; while (c.length < 3) c.push(ks.splice(Math.floor(Math.random() * ks.length), 1)[0]); if (P.hp < P.hpM * .4 && !c.includes('life')) c[2] = 'life'; UI.boon(c, k => { run.b[k] = bn(k) + 1; if (k === 'life') P.hp += P.hpM * .5; calc(); openDoor(); }); }
  } else if (G.state === 'open' && Math.hypot(P.x - rm0.po.x, P.y - rm0.po.y) < 13) { G.state = 'go'; const up = run.tower && run.room === run.rooms - 1; P.hp = Math.min(P.hpM, P.hp + P.hpM * (!run.tower ? .08 : up && run.L.boss ? .3 : .05)); if (up) { run.f++; run.room = 0; setFloor(); } else run.room++; enterRoom(); if (up) floorBanner(); }
}
/* kule patronu asasını bu tırmanış için bırakır */
function kuleOdul() {
  const k = run.L.boss && Object.keys(STAVES).find(q => STAVES[q].by === run.act * 5 + 5); if (!k || asaVar(k)) return UI.banner(`${run.f}. kat temizlendi`, run.L.n);
  S.asa.push(k); S.pts++; const on = S.staff === 'cirak'; if (on) S.staff = k; save(); UI.banner(STAVES[k].n, on ? 'Yeni asa kuşandın' : 'Yeni asa, Yetenekler ekranında');
}
function openDoor() { G.state = 'open'; SND.play('door'); burst(rm0.po.x, rm0.po.y - 16, 40, [0xa6ecff, 0x4f8fe0], 90); }
function endLevel(win) {
  G.on = false; G.drops.forEach(o => o.k === 'xp' && gainXP(o.v)); G.drops = []; let stars = 0, first = false, staff = null; run.score = 0; run.best = false;
  if (run.tower) { S.kule = null; SND.boss = false; save(); NET.sync(); return UI.towerEnd(); }
  if (win) { stars = 1 + (run.taken < P.hpM * .8) + (run.t < (LEVELS[run.ch].boss ? 240 : 210)); first = !S.stars[run.ch]; if (first && LEVELS[run.ch].boss) { S.pts++; staff = Object.keys(STAVES).find(k => STAVES[k].by === run.ch + 1); } const old = chScore(run.ch); run.score = scoreOf(run.ch, stars, run.t, run.taken, P.hpM); run.best = run.score > old; S.stars[run.ch] = Math.max(S.stars[run.ch] || 0, stars); S.sc[run.ch] = Math.max(old, run.score); }
  SND.boss = false; save(); NET.sync(); UI.result(win, stars, first, staff);
}
