'use strict';
/* Reklam filmi: gerçek oyun motoruyla kare kare çekilir. 1080x1920, 60 kare/sn, 150 BPM (vuruş 0,4 sn, ölçü 1,6 sn). */
const OUT = mk(1080, 1920), O = OUT.getContext('2d'); let CUES = [], NOW = 0;
SND.play = k => CUES.push([+NOW.toFixed(3), k]);
UI.banner = UI.hint = UI.hud = () => { }; gainXP = () => { }; const realHurt = hurt;
const seedR = s => { Math.random = rng(s); };
const ease = v => 1 - (1 - clamp(v, 0, 1)) ** 3;
const C = { x: 216, y: 210 };
function stage(act, seed, o = {}) {
  seedR(seed); S = { ...fresh(), lv: 20, staff: o.staff || 'cirak', slots: [o.k || 'fire', null, null, null], sk: { [o.k || 'fire']: 5 } };
  startLevel(act * 5 + (o.boss ? 4 : 1)); rm0 = genRoom(act, o.room || 7, true); rm0.boss = false; G.wait = 1e9; G.fade = 0; G.bossE = null; G.zones = []; G.parts = []; V.sh = 0;
  P.x = o.x ?? C.x; P.y = o.y ?? C.y + 20; P.ang = -Math.PI / 2; P.pow = o.pow || 60; P.hp = P.hpM = 1e6; P.mp = 999; V.x = P.x; V.y = P.y + 43; hurt = o.hurt ? realHurt : () => { }; I.atk = false; I.aim = null; I.mx = I.my = 0; flow();
}
const foe = (k, x, y, o) => { const e = addFoe(k, x, y, o); e.tm = rnd(.5, 1.2); return e; };
const ring = (ks, n, r, o) => { for (let i = 0; i < n; i++) { const a = i / n * TAU + .2; foe(ks[i % ks.length], P.x + Math.cos(a) * r * rnd(.9, 1.15), P.y + Math.sin(a) * r * rnd(.85, 1.05), o); } G.parts = []; };
const adv = (sp, n = 1) => { for (let i = 0; i < n; i++) step(sp / 60); };
/* oyun görüntüsünü kameraya basar */
function shoot(z = 1, fx = 540, fy = 800, dx = 0, dy = 0) { O.globalAlpha = 1; O.imageSmoothingEnabled = false; O.fillStyle = '#120a18'; O.fillRect(0, 0, 1080, 1920); O.drawImage(cv, fx - fx * z + dx, fy - fy * z + dy, 1080 * z, 1920 * z); }
function word(s, y, size, t, o = {}) {
  if (t < 0) return; let k = o.still ? 1 + .04 * Math.max(0, 1 - t * 2) : 1 + 1.6 * (1 - ease(t / .13)); if (t > .13) k += .05 * Math.exp(-(t - .13) * 14) * Math.cos(t * 60);
  O.save(); O.font = `${size}px Pix`; const fit = Math.min(1, 960 / O.measureText(s).width); O.translate(540 + (o.sh ? rnd(-o.sh, o.sh) : 0), y + (o.sh ? rnd(-o.sh, o.sh) : 0)); O.scale(k * fit, k * fit); O.globalAlpha = o.still ? 1 : clamp(t / .06, 0, 1); O.textAlign = 'center'; O.textBaseline = 'middle'; O.lineJoin = 'miter'; O.miterLimit = 2;
  const d = Math.round(size * .055); O.strokeStyle = '#160a1a'; O.lineWidth = size * .13; O.strokeText(s, 0, 0); O.strokeText(s, 0, d * 1.6); O.fillStyle = o.sd || '#a3443f'; O.fillText(s, 0, d); O.fillStyle = o.c || '#ffe9c8'; O.fillText(s, 0, 0); O.restore();
}
const flash = (a, c = '#fff6e4') => { if (a > 0) { O.globalAlpha = clamp(a, 0, 1); O.fillStyle = c; O.fillRect(0, 0, 1080, 1920); O.globalAlpha = 1; } };
const pic = (src, x, y, s) => { O.imageSmoothingEnabled = false; O.drawImage(src, Math.round(x - src.width * s / 2), Math.round(y - src.height * s / 2), src.width * s, src.height * s); };
const vign = (a, c = '20,4,14') => { const g = O.createRadialGradient(540, 860, 420, 540, 900, 1150); g.addColorStop(0, `rgba(${c},0)`); g.addColorStop(1, `rgba(${c},${a})`); O.fillStyle = g; O.fillRect(0, 0, 1080, 1920); };
const ICO = {}, iconCv = k => ICO[k] ||= (() => { const p = new Pix(18, 18), q = new Pix(16, 16); ICON[k](q); q.d.forEach((v, i) => { if (v >= 0) p.d[(Math.floor(i / 16) + 1) * 18 + i % 16 + 1] = v; }); return p.outline().cv(); })();
function hpbar(f, y) { O.fillStyle = '#160a1a'; O.fillRect(196, y - 12, 688, 84); O.fillStyle = '#4a1a2a'; O.fillRect(208, y, 664, 60); O.fillStyle = '#ff3a4a'; O.fillRect(208, y, Math.max(12, 664 * f), 60); }

const embers = () => { G.on = false; scene.bg = null; scene.em = []; scene.draw(0); for (const e of scene.em) e.y = rnd(scene.h); };


/* patron geçidi: sayaç artar, can erir, her patron vuruşta patlar */
const GECIT = [
  ['bone', 0, 'KEMİK KRAL', 'spiral', 'fire', .4, 'kemik', '#7a4a9a'], ['queen', 1, 'ÖRÜMCEK ANA', 'fan', 'chain', .4, 'diken', '#6a8a20'], ['ash', 2, 'KÜL LORDU', 'spiral', 'frost', .8, 'kul', '#d0341c'],
  ['frostq', 3, 'BUZ KRALİÇESİ', 'fan', 'meteor', .8, 'kul', '#2f6fc0'], ['pharaoh', 4, 'FİRAVUN', 'wave', 'spike', .8, 'kum', '#a8741c'], ['kraken', 5, 'DERİNLERİN AĞZI', 'spiral', 'storm', .8, 'deniz', '#8a3f86'], ['drake', 6, 'KRİSTAL EJDER', 'ring', 'beam', .8, 'kristal', '#7a3fc0'],
  ['hydra', 7, 'HİDRA', 'fan', 'fire', .8, 'zehir', '#3f8a2a'], ['clock', 8, 'SAAT USTASI', 'cross', 'time', .8, 'zaman', '#b0702a'], ['count', 9, 'KAN KONTU', 'ring', 'clone', .8, 'kan', '#b0203a'], ['storm', 10, 'FIRTINA LORDU', 'spiral', 'chain', .8, 'simsek', '#4a62b8']
];
const LEAD = { fire: 15, chain: 2, frost: 6, meteor: 50, spike: 8, storm: 26, beam: 14, time: 4, clone: 40 };
function lifebar(v, y = 1700) {
  const w = 800, x = 140, c = v > .5 ? '#5fd04a' : v > .22 ? '#ffb03a' : '#ff3a4a'; O.fillStyle = '#160a1a'; O.fillRect(x - 14, y - 14, w + 28, 88); O.fillStyle = '#4a1a2a'; O.fillRect(x, y, w, 60); O.fillStyle = c; O.fillRect(x, y, Math.max(10, Math.round(w * v / 10) * 10), 60); O.fillStyle = 'rgba(255,255,255,.35)'; O.fillRect(x, y, Math.max(10, Math.round(w * v / 10) * 10), 14);
}
const gecit = ([k, act, label, pat, sk, len, staff, c], i) => ({
  len, init() {
    stage(act, 70 + i, { boss: 1, y: C.y + 58, pow: 26, staff, k: sk }); rm0.pillars = []; const e = this.e = foe(k, C.x, C.y - 34); e.hp = e.hpM = 1e9; e.dir = 1; e.st = 'do'; e.act = pat; e.tm = 9; e.n = 0; e.f = 0; V.y = C.y + 30;
    const L = LEAD[sk] || 10; adv(1, Math.max(4, 46 - L)); P.cd = {}; cast(0, { ang: -Math.PI / 2, d: 92 }); if (sk === 'time') adv(1, 4); adv(1, L); G.nums = G.nums.slice(-3); I.atk = true; I.aim = -Math.PI / 2;
  },
  draw(t, f) {
    const K = Math.round(len * 60 * .68), e = this.e; if (f === 0) CUES.push([NOW, 'no' + i], [NOW, { frost: 'frost', spike: 'frost', storm: 'zap', chain: 'zap', beam: 'beam', time: 'vortex', clone: 'shield' }[sk] || 'fire']);
    if (sk === 'chain' && f === 10) { P.cd = {}; cast(0, { ang: -Math.PI / 2, d: 92 }); }
    if (f === K) { e.D = { ...e.D }; kill(e); G.stop = 0; G.slow = 0; boom(e.x, e.y - 12, 74, 0, 0xffb03a); boom(e.x - 18, e.y - 30, 46, 0, 0xfff0b0); I.atk = false; G.drops = []; shake(12); }
    I.mx = Math.sin(t * 7 + i) * .8; I.my = 0; e.dir = 1; adv(f < K ? 1.1 : .75); e.fl = f > K - 5 && f < K ? .05 : 0; G.drops = []; draw();
    const h = f >= K ? Math.exp(-(t - K / 60) * 9) : 0; shoot(2 - .4 * ease(t / .16) + t * .06 + .14 * h, 540, 800, rnd(-26, 26) * h, 170 + rnd(-26, 26) * h); vign(.6); flash(.28 - t * 3); flash(h * .3, '#ffd08a');
    word(String(i + 1), 220, 400, t + .06, { c: '#ffc95a', sd: '#8a3a1a' }); word(label, 455, 200, t + .02, { c: '#fff2da', sd: c });
    const v = n => 1 - n / 11.6; lifebar(v(i) + (v(i + 1) - v(i)) * ease((t - .06) / .2));
  }
});
const arrow = (x, y, dir, s, c = '#ffc95a') => { O.save(); O.translate(x, y); O.scale(s, s * dir); for (const [g, k] of [[3, '#160a1a'], [0, c]]) { O.fillStyle = k; O.fillRect(-4 - g, -26 - g, 8 + g * 2, 18 + g * 2); for (let i = 0; i < 6; i++) O.fillRect(-12 + i * 2 - g, -8 + i * 2 - (i ? 0 : g), 24 - i * 4 + g * 2, 2 + g); } O.restore(); };
/* dev patron, minik büyücü: oyunun kendi çizimleri büyütülmüş */
const dev = (t, z, dark = 0, glow = 0) => {
  O.imageSmoothingEnabled = false; O.fillStyle = '#0a0414'; O.fillRect(0, 0, 1080, 1920); O.save(); O.translate(540, 900); O.scale(z, z); O.translate(-540, -900); const w = rm0.img.width * 6, h = rm0.img.height * 6; O.drawImage(rm0.img, 540 - w / 2, 1000 - h / 2, w, h); O.fillStyle = 'rgba(12,4,26,.55)'; O.fillRect(-300, -300, 1700, 2600);
  O.globalCompositeOperation = 'lighter'; O.globalAlpha = .5 + Math.sin(t * 9) * .08; const L = light(120, 0xb050ff); O.drawImage(L, 540 - 780, 760 - 780, 1560, 1560); O.globalAlpha = .95; O.drawImage(light(48, 0x6fb4ff), 540 - 260, 1560 - 260, 520, 520); O.globalCompositeOperation = 'source-over'; O.globalAlpha = 1;
  const F = SPR.void.f[Math.floor(t * 7) & 3], by = 800 + Math.sin(t * 5) * 14; O.fillStyle = 'rgba(0,0,0,.5)'; O.fillRect(240, 1236, 600, 40); pic(F[0], 540, by, 13); if (dark) { O.globalAlpha = dark; pic(tint(F[0], '#0a0414'), 540, by, 13); O.globalAlpha = 1; }
  if (glow) { O.globalCompositeOperation = 'lighter'; O.globalAlpha = glow; for (const x of [-4.5, 5]) O.drawImage(light(32, 0xff3ac0), 540 + x * 13 - 130, by - 15 * 13 - 130, 260, 260); O.globalCompositeOperation = 'source-over'; O.globalAlpha = 1; }
  O.fillStyle = 'rgba(0,0,0,.5)'; O.fillRect(484, 1628, 112, 16); pic(SPR.mage.f[0][0], 540, 1565, 5.6); pic(STAFF.hiclik[24], 582, 1538, 5.6); O.restore();
};
const FILM = [
  /* 1. KANCA: sen / o */
  { len: 1.6, init() { stage(11, 3, { boss: 1 }); }, draw(t, f) {
      if (f === 0) CUES.push([NOW, 'vur1']); if (f === 48) CUES.push([NOW, 'vur2'], [NOW, 'roar']); const b = t < .8, u = b ? t : t - .8, sh = b ? 0 : 26 * Math.exp(-u * 6);
      O.setTransform(1, 0, 0, 1, rnd(-sh, sh), rnd(-sh, sh)); dev(t, b ? 1.02 + t * .04 : 1.16 - .06 * ease(u / .2) + u * .06); O.setTransform(1, 0, 0, 1, 0, 0); vign(.45, '10,2,26');
      const j = Math.abs(Math.sin(t * 7.85)) * 16; if (b) { word('SEN', 1300, 260, t, { still: 1, c: '#ffffff', sd: '#3a62c0' }); arrow(540, 1482 - j, 1, 3); } else { word('RAKİBİN', 215, 330, u + .05, { c: '#ff5ad0', sd: '#5a1a8a', sh: 4 }); } flash(b ? 0 : .4 - u * 4, '#ffd0f4');
    } },
  /* 2. soru */
  { len: 1.6, init() { seedR(12); this.k = GECIT.map(g => g[0]); rm0 = genRoom(11, 7, true); }, draw(t, f) {
      const n = Math.floor(f / 6), k = [...this.k, 'void'][n % 12]; if (f % 6 === 0) CUES.push([NOW, 'tik' + n]);
      O.fillStyle = '#2a1a48'; O.fillRect(0, 0, 1080, 1920); O.globalAlpha = .5; O.drawImage(light(120, 0xb050ff), 540 - 900, 1050 - 900, 1800, 1800); O.globalAlpha = 1; const s = SPR[k], z = Math.min(860 / s.w, 760 / s.h) * (1.06 - (f % 6) * .01); pic(tint(s.f[0][0], '#12061e'), 540 + 16, 1090 + 16, z); pic(s.f[f % 6 < 3 ? 0 : 1][0], 540, 1090, z); vign(.75);
      word('KAÇINCIDA', 310, 260, t + .05, { c: '#fff2da' }); word('DÜŞERSİN?', 530, 260, t - .38, { c: '#ffc95a', sh: t > .5 && t < .7 ? 8 : 0 }); if (t > .8) lifebar(ease((t - .8) / .5)); flash(.35 - t * 4);
    } },
  ...GECIT.map(gecit),
  /* 4. on ikinci: sessizlik */
  { len: 1.6, init() { stage(11, 3, { boss: 1 }); }, draw(t, f) {
      if (f === 0) CUES.push([NOW, 'dur']); if (f === 24 || f === 60) CUES.push([NOW, 'heart']); dev(t, 1 + t * .1, clamp(1 - (t - .75) * 1.6, 0, 1) * .96, clamp((t - .2) * 2, 0, 1)); O.globalAlpha = clamp(.72 - (t - .75), .1, .72); O.fillStyle = '#04010a'; O.fillRect(0, 0, 1080, 1920); O.globalAlpha = 1;
      O.globalCompositeOperation = 'lighter'; O.globalAlpha = clamp((t - .15) * 3, 0, .9); for (const x of [-58, 65]) O.drawImage(light(16, 0xff3ac0), 540 + x - 70, 605 + t * -4 - 70, 140, 140); O.globalCompositeOperation = 'source-over'; O.globalAlpha = 1; vign(.9, '4,0,12');
      word('12', 235, 430, t - .1, { c: '#ff3a4a', sd: '#5a0c1c' }); word('SONUNCU', 1330, 230, t - .8, { c: '#fff2da', sd: '#5a1a8a' }); lifebar(.03); if (Math.floor(t * 5) % 2) { O.strokeStyle = '#ff3a4a'; O.lineWidth = 8; O.strokeRect(122, 1682, 836, 96); } flash((t - 1.5) * 5);
    } },
  /* 5. büyük kapışma */
  { len: 3.2, init() { stage(11, 88, { boss: 1, y: C.y + 60, pow: 46, staff: 'hiclik', k: 'storm' }); rm0.pillars = []; for (const k in SKILLS) S.sk[k] = 5; const e = this.e = foe('void', C.x, C.y - 40); e.hp = e.hpM = 1e9; e.st = 'do'; e.act = 'spiral'; e.tm = 99; e.n = 0; e.f = 0; e.rage = 1; for (let i = 0; i < 9; i++) foe(['shade', 'eye'][i % 2], C.x - 90 + i * 22, C.y - 50 + (i % 3) * 26); V.y = C.y + 30; G.zones = []; adv(1, 20); this.c = { 0: 'clone', 16: 'storm', 48: 'meteor', 96: 'spike', 120: 'beam', 144: 'meteor' }; },
    draw(t, f) {
      const k = this.c[f], e = this.e; if (k) { S.slots[0] = k; P.cd = {}; P.mp = 999; cast(0, { ang: -Math.PI / 2, d: 84 }); } if (f === 110) { e.act = 'cross'; e.n = 0; e.f = 0; } if (f % 48 === 0 && f) for (let i = 0; i < 4; i++) foe(['shade', 'eye'][i % 2], C.x - 80 + i * 52, C.y - 20); I.atk = f < 118 || f > 175; I.aim = -Math.PI / 2; I.mx = Math.sin(t * 5) * .9; I.my = Math.cos(t * 3) * .2; e.tm = 99; G.stop = 0; G.slow = 0; adv(1.15); e.fl = f % 48 < 3 ? .05 : 0; G.drops = []; draw();
      const q = t % .8, h = Math.exp(-q * 9); shoot(1.16 + .1 * h + t * .03, 540, 800, rnd(-14, 14) * h, 60 + rnd(-14, 14) * h); vign(.55, '20,4,40'); flash(.22 * h, '#f0d0ff');
      const W = [['60 BÖLÜM', '#ffc95a'], ['12 YETENEK', '#6fe8ff'], ['13 ASA', '#b6ff5a'], ['1 CAN', '#ff5a6a']], i = Math.min(3, Math.floor(t / .8 + 1e-6)); word(W[i][0], 300, 300, q + .03, { c: W[i][1], sd: '#3a1a5a' }); lifebar(.03);
    } },
  /* 6. yarım bırakan kanca */
  { len: 1.6, init() { stage(11, 51, { boss: 1, y: C.y + 66, staff: 'hiclik' }); rm0.pillars = []; const e = this.e = foe('void', C.x, C.y - 30); e.st = 'wind'; e.tm = 99; G.zones = []; G.parts = []; for (let j = 0; j < 3; j++) for (let i = 0; i < 20; i++) { const a = i / 20 * TAU + j * .16, r = 92 + j * 26; shot({ x: P.x + Math.cos(a) * r, y: P.y + Math.sin(a) * r, a: a + Math.PI, v: 46, k: 'hex', d: 0, r: 3, life: 99 }); } V.y = C.y + 34; },
    draw(t, f) { if (f === 0 || f === 48) CUES.push([NOW, 'heart']); this.e.tm = 99; adv(t < .7 ? .8 : .22); P.ang = -Math.PI / 2; draw(); shoot(1.25 + t * t * .25, 540, 1000, 0, 250); vign(.8, '60,4,50'); word('SONUNU', 270, 260, t + .02); word('SEN YAZ', 490, 300, t - .4, { c: '#ffc95a', sh: t > .9 ? 5 : 0 }); lifebar(.03); flash(.7 - t * 7); } },
  /* 7. kapanış */
  { len: 3.2, init() { seedR(61); S = fresh(); S.staff = 'hiclik'; embers(); },
    draw(t, f) {
      if (f === 0) CUES.push([NOW, 'hit']); scene.draw(t + 2); shoot(1.2 - .12 * ease(t / .4) + t * .012, 540, 1100); word('KÜL', 300, 270, t + .02); word('BÜYÜCÜSÜ', 510, 270, t - .2, { c: '#ffc95a' });
      const q = ease((t - .4) / .16); if (q > 0) { const p = 1 + .05 * Math.max(0, 1 - (t % .4) * 5); O.save(); O.translate(540, 1420 + (1 - q) * 500); O.scale(p, p); for (const [w, h, c] of [[372, 96, '#160a1a'], [360, 84, '#ffb27a'], [348, 72, '#f0762c']]) { O.fillStyle = c; O.fillRect(-w, -h, w * 2, h * 2); } O.font = '132px Pix'; O.textAlign = 'center'; O.textBaseline = 'middle'; O.fillStyle = '#2a0f12'; O.fillText('HEMEN OYNA', 0, 4); O.restore(); }
      word('ÜCRETSİZ, İNDİRMEDEN', 1580, 92, t - .6, { c: '#ffc95a' }); word('emos1616.github.io/kul-buyucusu', 1680, 74, t - .8); flash(1 - t * 6);
    } }
];
let TOTAL = 0; for (const s of FILM) { s.at = +TOTAL.toFixed(3); TOTAL += s.len; }
let cur = -1;
function grab(si, from, n, onlyLast) {
  const s = FILM[si], out = []; if (cur !== si || from === 0) { cur = si; NOW = s.at; s.init(); CUES = []; }
  for (let f = from; f < from + n && f < Math.round(s.len * 60); f++) { NOW = s.at + f / 60; O.setTransform(1, 0, 0, 1, 0, 0); O.globalAlpha = 1; O.globalCompositeOperation = 'source-over'; s.draw(f / 60, f); if (!onlyLast || f === from + n - 1) out.push(OUT.toDataURL('image/jpeg', .93).slice(23)); }
  return out;
}

/* ---- ses: oyunun kendi efektleri + 120 BPM müzik ---- */
async function sound(cues) {
  const sr = 44100, off = new OfflineAudioContext(2, Math.ceil(TOTAL * sr), sr); let ct = 0; const wrap = { get currentTime() { return ct; }, state: 'running' }; for (const k of ['createOscillator', 'createGain', 'createBufferSource', 'createBiquadFilter']) wrap[k] = () => off[k]();
  const lim = off.createDynamicsCompressor(); lim.threshold.value = -14; lim.ratio.value = 8; lim.connect(off.destination); const fx = off.createGain(), mu = off.createGain(); fx.gain.value = .34; mu.gain.value = .3; fx.connect(lim); mu.connect(lim);
  const nb = off.createBuffer(1, sr, sr), d = nb.getChannelData(0), r = rng(3); for (let i = 0; i < sr; i++) d[i] = r() * 2 - 1; Object.assign(SND, { ac: wrap, sfx: fx, mus: mu, nb, last: {} }); S = fresh();
  const T = (a, b, t, ty, v, at, o = fx) => SND.tone(a, b, t, ty, v, at, o), N = (t, a, b, v, at, o = fx) => SND.noise(t, a, b, v, at, o), f = m => 440 * 2 ** ((m - 69) / 12), last = {};
  const riff = [[69, 0, 69, 72, 0, 74, 0, 76, 0, 76, 0, 74, 72, 74, 0, 0], [79, 0, 76, 74, 0, 72, 0, 74, 0, 72, 0, 69, 67, 69, 0, 0]], prog = [45, 41, 48, 43], up = [69, 72, 74, 76, 79, 81, 84, 86, 88, 91, 93];
  for (const [t, k] of cues.sort((a, b) => a[0] - b[0])) {
    ct = t; if (k === 'heart') { T(75, 38, .16, 'sine', 2.8, t); T(68, 34, .2, 'sine', 2.2, t + .2); } else if (k === 'hit' || k === 'vur1' || k === 'vur2') { T(k === 'vur1' ? 170 : 120, 28, .8, 'sine', 2.4, t); N(.5, 6000, 80, 1.1, t); if (k === 'vur1') { T(f(81), f(81), .25, 'square', .4, t); T(f(88), f(88), .3, 'square', .3, t + .1); } else if (k === 'vur2') for (const n of [33, 34, 39]) T(f(n), f(n - 1), .75, 'sawtooth', .8, t); }
    else if (k.startsWith('tik')) T(f(57 + +k.slice(3)), f(57 + +k.slice(3)), .07, 'square', .45, t); else if (k.startsWith('no')) { const n = up[+k.slice(2)]; if (n === undefined) continue; T(f(n), f(n), .16, 'square', .7, t); T(f(n + 7), f(n + 7), .16, 'square', .35, t); }
    else if (k === 'dur') { T(400, 24, 1.1, 'sawtooth', .9, t); N(.8, 4000, 60, .8, t); } else { const g = { hit: .12, bolt: .12, crit: .15, kill: .2 }[k] || .07; if (t - (last[k] ?? -1) < g) continue; last[k] = t; SND_PLAY.call(SND, k); }
  }
  /* 16 adım = 1,6 sn. Aynı melodi her bölümde döner, akılda kalan bu */
  const st = .1, drum = (t, i) => { if (i % 4 === 0) T(165, 36, .17, 'sine', 2.3, t, mu); if (i % 8 === 4) { N(.16, 5500, 800, 1.2, t, mu); T(230, 120, .09, 'triangle', .8, t, mu); } if (i % 4 === 2) N(.05, 11000, 7000, .75, t, mu); else if (i % 2) N(.025, 11000, 8000, .3, t, mu); };
  const lead = (n, t, v, oct = 0) => { if (!n) return; n += oct; T(f(n), f(n), .15, 'square', v, t, mu); T(f(n) * 1.006, f(n) * 1.006, .15, 'sawtooth', v * .5, t, mu); };
  const bar = (t0, bars, o = {}) => { for (let i = 0; i < bars * 16; i++) { const t = t0 + i * st, m = i >> 4, s = i % 16, b = prog[m % 4]; ct = 0; if (!o.nodrum) drum(t, i); if (!o.nobass) T(f(s % 4 === 2 ? b + 12 : b), f(s % 4 === 2 ? b + 12 : b), .09, 'sawtooth', s % 4 ? .75 : .4, t, mu); lead(riff[m % 2][s], t, o.v || .5, o.oct || 0); if (o.harm && riff[m % 2][s]) T(f(riff[m % 2][s] - 5), f(riff[m % 2][s] - 5), .13, 'square', .2, t, mu); if (s === 0) for (const z of [12, 19, 24]) T(f(b + z), f(b + z), 1.5, 'sawtooth', .11, t, mu); } };
  ct = 0; T(55, 55, 1.6, 'sawtooth', .35, 0, mu); bar(1.6, 1, { nodrum: 1, nobass: 1, v: .4 }); for (let i = 0; i < 16; i++) N(.05, 7000, 2500, .2 + i * .06, 1.6 + i * .1, mu); T(60, 480, 1.6, 'sawtooth', .3, 1.6, mu);
  bar(3.2, 5); T(120, 960, .8, 'sawtooth', .25, 10.4, mu);
  T(41, 40, 1.6, 'sine', 1.4, 11.2, mu); T(1760, 1760, 1.5, 'sine', .05, 11.3, mu); N(.5, 300, 9000, .9, 12.3, mu);
  T(110, 26, 1.1, 'sine', 2.4, 12.8); bar(12.8, 2, { oct: 12, v: .5, harm: 1 });
  T(38, 36, 1.6, 'sine', 1.4, 16, mu); [69, 0, 69, 72, 0, 74, 0, 76].forEach((n, i) => lead(n, 16 + i * .2, .22)); T(60, 900, .8, 'sawtooth', .35, 16.8, mu); N(.8, 400, 9000, .7, 16.8, mu);
  bar(17.6, 1, { harm: 1, v: 1 }); for (let i = 0; i < 7; i++) T(165, 36, .2, 'sine', 1.8, 17.6 + i * .4); [[69, 0], [69, .2], [72, .3], [74, .5], [76, .7], [81, .8]].forEach(([n, d]) => lead(n, 19.2 + d, 1)); for (const n of [45, 57, 64, 69, 73]) T(f(n), f(n), 1.3, 'sawtooth', .5, 20, mu); for (const d of [0, .4, .8]) T(165, 34, .22, 'sine', 2, 19.2 + d, mu);
  const b = await off.startRendering(), L = b.getChannelData(0), Q = b.getChannelData(1), o = new Int16Array(L.length * 2); let pk = 0; for (let i = 0; i < L.length; i++) pk = Math.max(pk, Math.abs(L[i]), Math.abs(Q[i])); for (let i = 0; i < L.length; i++) { const g = clamp((L.length - i) / sr / .25, 0, 1) * .9 / pk * 32767; o[i * 2] = L[i] * g; o[i * 2 + 1] = Q[i] * g; }
  const u = new Uint8Array(o.buffer); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s);
}
