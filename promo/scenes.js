'use strict';
/* Reklam filmi: gerçek oyun motoruyla kare kare çekilir. 1080x1920, 60 kare/sn, 120 BPM (vuruş 0,5 sn). */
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

const skillShot = (k, act, seed, set, tick, label) => ({
  len: 1, init() { stage(act, seed, { k, pow: 70, staff: ['cirak', 'kemik', 'diken', 'kul'][seed % 4] }); set(); adv(.5, 6); },
  draw(t, f) { tick(t, f); draw(); shoot(1.32 - .14 * ease(t / .3) + t * .05); vign(.55); flash(.75 - t * 7); pic(iconCv(k), 540, 270, 12 * (1 + .7 * (1 - ease(t / .12)))); word(label, 470, 210, t, { c: '#fff2da', sd: hx(mix(SKILLS[k].col, 0x401020, .35)) }); }
});
const bossShot = (k, act, seed, label, pat, mv, c) => ({
  len: 1.5, init() { stage(act, seed, { boss: 1, y: C.y + 56, pow: 20, staff: 'kul' }); const e = this.e = foe(k, C.x, C.y - 38); G.parts = []; e.st = 'do'; e.act = pat; e.tm = 9; e.n = 0; e.f = 0; P.dcdT = 0; V.y = C.y + 30; adv(1, 22); },
  draw(t, f) { mv(t, f, this.e); adv(1.1); draw(); shoot(1.75 - .5 * ease(t / .35) + t * .04, 540, 640, t < .3 ? rnd(-14, 14) : 0); vign(.6); flash(.8 - t * 7); word(label, 330, 230, t - .1, { c: '#fff2da', sd: c }); }
});
const embers = () => { G.on = false; scene.bg = null; scene.em = []; scene.draw(0); for (const e of scene.em) e.y = rnd(scene.h); };

const FILM = [
  /* 1. KANCA: tek can, dört bir yan canavar */
  { len: 4, init() { stage(0, 5, { k: 'meteor', pow: 90 }); ring(['skel', 'ghoul', 'skel', 'archer'], 11, 52); ring(['skel', 'bat', 'knight', 'skel', 'golem'], 15, 88); ring(['ghoul', 'skel'], 12, 122); for (const e of G.foes) { e.hp = e.hpM = Math.min(e.hpM, 160); e.tm = 9; e.dir = e.x < P.x ? 1 : -1; } P.hp = 1; P.hpM = 100; P.leech = 0; adv(.4, 3); },
    draw(t, f) {
      if (t < 2) { adv(.16); for (const e of G.foes) e.w += .09; if (f % 60 === 0) CUES.push([NOW, 'heart']); }
      if (f === 120) { const go = (x, y, T, r) => G.zones.push({ k: 'meteor', x, y, r, t: 0, T, c: 0xff5a2a, fn: z => { boom(z.x, z.y, z.r, 9, 0xff5a2a); shake(12); } }); P.swing = 1.4; P.ang = -Math.PI / 2; go(P.x, P.y - 2, 1, 86); go(P.x - 62, P.y - 58, 1.05, 60); go(P.x + 64, P.y - 50, 1.1, 60); go(P.x - 56, P.y + 58, 1.15, 60); go(P.x + 60, P.y + 60, 1.2, 60); go(P.x, P.y - 104, 1.25, 60); CUES.push([NOW, 'fall']); }
      if (t >= 2) { if (t < 3) for (const e of G.foes) e.stun = 1; adv(t < 3 ? 1 : t < 3.35 ? .45 : .8); P.hp = 1; }
      draw(); const hit = t > 3 && t < 3.4; shoot(t < 2 ? 1.32 + t * .15 : t < 3 ? 1.62 - (t - 2) * .42 : 1.2 - (t - 3) * .08 + .3 * Math.exp(-(t - 3) * 7), 540, 790, hit ? rnd(-26, 26) : 0, hit ? rnd(-26, 26) : 0); vign(t < 3 ? .8 : .4, t < 2 ? '90,4,18' : '20,4,14');
      if (t < 2) { const b = t % 1 < .14 ? 1 : 0; word('1 CANI KALDI', 330, 230 + b * 10, t + .2, { still: 1, c: '#ffffff', sd: '#d01a30', sh: b * 5 }); hpbar(.01, 450); }
      else if (t < 3) { word('YANLIŞ BÜYÜCÜYE', 330, 190, t - 2); word('ÇATTILAR', 500, 270, t - 2.5, { c: '#ffc95a', sh: t > 2.6 ? 3 : 0 }); }
      flash(t > 3 ? 1.1 - (t - 3) * 5 : 0); if (t > 3.8) flash((t - 3.8) * 5, '#120a18');
    } },
  /* 2. isim */
  { len: 2, init() { seedR(9); S = fresh(); embers(); }, draw(t) { scene.draw(t * 1.5 + 1); shoot(1.5 - .42 * ease(t / .5) + t * .04, 540, 1160); vign(.45); word('KÜL', 330, 330, t, { sh: t < .2 ? 12 : 0 }); word('BÜYÜCÜSÜ', 590, 330, t - .25, { c: '#ffc95a', sh: t < .5 ? 10 : 0 }); word('15 BÖLÜM', 1400, 150, t - .75); word('8 YETENEK', 1540, 150, t - 1); word('3 PATRON', 1680, 150, t - 1.25); flash(1 - t * 4); } },
  /* 3. yetenek sağanağı */
  skillShot('fire', 0, 20, () => { for (let i = 0; i < 12; i++) foe(['skel', 'archer', 'ghoul'][i % 3], P.x - 50 + i % 4 * 33, P.y - 58 - Math.floor(i / 4) * 24); }, (t, f) => { if (f === 5) cast(0, { ang: -Math.PI / 2, d: 80 }); if (f === 32) { P.cd.fire = 0; cast(0, { ang: -Math.PI / 2 + .3, d: 80 }); } adv(1.35); }, 'YAK'),
  skillShot('frost', 1, 21, () => ring(['slime', 'spider', 'shroom', 'shaman'], 15, 48), (t, f) => { if (f === 8) cast(0); adv(1); }, 'DONDUR'),
  skillShot('chain', 0, 22, () => { for (let i = 0; i < 13; i++) foe(['knight', 'skel', 'archer'][i % 3], P.x - 84 + i % 5 * 42, P.y - 42 - Math.floor(i / 5) * 32); }, (t, f) => { if (f === 6 || f === 24 || f === 42) { P.cd.chain = 0; cast(0, { ang: -Math.PI / 2 + (f - 24) / 40, d: 80 }); } adv(1); }, 'ÇARP'),
  skillShot('vortex', 2, 23, () => { for (let i = 0; i < 15; i++) { const a = i / 15 * TAU; foe(['imp', 'hound', 'imp', 'knight'][i % 4], P.x + Math.cos(a) * 72, P.y - 74 + Math.sin(a) * 46); } }, (t, f) => { if (f === 3) cast(0, { ang: -Math.PI / 2, d: 74 }); if (f === 0) P.pow = 22; if (f === 50) for (const z of G.zones) if (z.k === 'vortex') z.t = 2.96; adv(f < 46 ? 3 : 1.6); }, 'YUT'),
  skillShot('whirl', 1, 24, () => ring(['spider', 'slime', 'shroom'], 14, 40), (t, f) => { if (f === 5) cast(0); I.mx = Math.cos(t * 6) * .9; I.my = Math.sin(t * 6) * .9; adv(1.3); }, 'BİÇ'),
  skillShot('beam', 2, 25, () => { for (let i = 0; i < 16; i++) foe(['golem', 'imp', 'hound', 'knight'][i % 4], P.x - 90 + i % 6 * 36, P.y - 46 - Math.floor(i / 6) * 34); P.pow = 34; }, (t, f) => { if (f === 5) cast(0, { ang: -Math.PI / 2 - .5, d: 80 }); I.aim = -Math.PI / 2 - .55 + t * 1.3; adv(1.1); }, 'ERİT'),
  /* 4. ölmek bile ilerletir */
  { len: 1.1, init() { stage(2, 31, { hurt: 1 }); ring(['knight', 'hound', 'imp'], 9, 40); foe('golem', P.x - 26, P.y - 12); P.hp = 5; P.hpM = 300; },
    draw(t, f) { if (f === 8) { P.inv = 0; hurt(50); G.over = 99; } adv(t < .13 ? .6 : 1.2); draw(); shoot(1.35 + t * .12); O.globalCompositeOperation = 'saturation'; O.globalAlpha = clamp((t - .15) * 3, 0, .85); O.fillStyle = '#444'; O.fillRect(0, 0, 1080, 1920); O.globalAlpha = 1; O.globalCompositeOperation = 'source-over'; vign(.85); word('ÖLDÜN', 1420, 330, t - .15, { c: '#ff4a55', sd: '#5a0c1c' }); flash(.5 - t * 5); } },
  { len: 1.9, init() { stage(0, 33, { y: C.y + 10 }); this.lv = 0; },
    draw(t, f) {
      const l = Math.round(1 + 29 * ease(t / 1.35)); if (l !== this.lv && f % 4 === 0) { this.lv = l; G.zones.push({ k: 'ring', x: P.x, y: P.y, r: 30 + l * 2, t: .16, T: .5, c: 0xffe08a }); burst(P.x, P.y - 12, 26, [0xffe08a, 0xffffff, 0xffb03a], 90 + l * 3); CUES.push([NOW, 'lv' + l]); } S.staff = ['cirak', 'kemik', 'diken', 'kul'][Math.min(3, l / 8 | 0)];
      adv(1); draw(); shoot(1.45 + t * .16); vign(.5); word('AMA GÜÇLENDİN', 330, 210, t, { c: '#ffc95a' }); word('SEVİYE ' + l, 1330, 230, 1, { sh: t < 1.3 ? 4 : 0 });
      Object.keys(SKILLS).forEach((k, i) => { const q = t - .15 - i * .13; if (q > 0) pic(iconCv(k), 540 + (i % 4 - 1.5) * 200, 1510 + (i >> 2) * 160, 7.5 * (1 + 1.2 * (1 - ease(q / .15)))); }); flash(.9 - t * 5, '#ffe08a');
    } },
  /* 5. patronlar */
  bossShot('bone', 0, 41, 'KEMİK KRAL', 'spiral', t => { I.mx = Math.sin(t * 5); I.my = Math.cos(t * 3) * .4; }, '#7a4a9a'),
  bossShot('queen', 1, 42, 'ÖRÜMCEK ANA', 'fan', (t, f) => { I.mx = -Math.sin(t * 4); I.my = .2; if (f === 34) dash(); }, '#6a8a20'),
  bossShot('ash', 2, 43, 'KÜL LORDU', 'spiral', (t, f, e) => { if (f === 20) { e.act = 'rain'; e.n = 0; } if (f === 26) e.act = 'spiral'; I.mx = Math.cos(t * 4); I.my = .3; if (f === 50) dash(); }, '#d0341c'),
  /* 6. yarım bırakan kanca */
  { len: 2.4, init() { stage(2, 51, { boss: 1, y: C.y + 74, staff: 'kul' }); this.e = foe('ash', C.x, C.y - 22); this.e.st = 'wind'; this.e.tm = 99; G.parts = []; for (let j = 0; j < 3; j++) for (let i = 0; i < 22; i++) { const a = i / 22 * TAU + j * .14, r = 118 + j * 26; shot({ x: P.x + Math.cos(a) * r, y: P.y + Math.sin(a) * r, a: a + Math.PI, v: 40, k: 'flame', d: 0, r: 3, life: 99 }); } P.hp = 20; P.hpM = 100; V.y = C.y + 40; },
    draw(t, f) { this.e.tm = 99; if (f % 30 === 0) CUES.push([NOW, 'heart']); adv(t < 2.2 ? .82 : .4); P.dir = 1; P.ang = -Math.PI / 2; draw(); shoot(1.1 + t * t * .1, 540, 960, rnd(-1, 1) * t * 3, 190 + rnd(-1, 1) * t * 3); vign(.75, '80,6,10'); word('ONU SEN', 230, 220, t); word('YENEBİLİR MİSİN?', 400, 230, t - .5, { c: '#ffc95a', sh: t > 1.4 ? 4 : 0 }); flash(.6 - t * 5); } },
  /* 7. kapanış */
  { len: 3.6, init() { seedR(61); S = fresh(); embers(); },
    draw(t, f) {
      if (f === 18) CUES.push([NOW, 'hit']); if (t < .3) { O.fillStyle = '#0a0410'; O.fillRect(0, 0, 1080, 1920); return; } t -= .3;
      scene.draw(t + 2); shoot(1.14 - .06 * ease(t / .5) + t * .012, 540, 1100); word('KÜL', 300, 270, t); word('BÜYÜCÜSÜ', 510, 270, t - .1, { c: '#ffc95a' });
      const q = ease((t - .55) / .2); if (q > 0) { const p = 1 + .035 * Math.max(0, Math.sin(t * TAU)); O.save(); O.translate(540, 1480 + (1 - q) * 500); O.scale(p, p); for (const [w, h, c] of [[372, 96, '#160a1a'], [360, 84, '#ffb27a'], [348, 72, '#f0762c']]) { O.fillStyle = c; O.fillRect(-w, -h, w * 2, h * 2); } O.font = '132px Pix'; O.textAlign = 'center'; O.textBaseline = 'middle'; O.fillStyle = '#2a0f12'; O.fillText('HEMEN OYNA', 0, 4); O.restore(); }
      word('emos1616.github.io/kul-buyucusu', 1650, 74, t - .8); flash(1 - t * 5);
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
  for (const [t, k] of cues.sort((a, b) => a[0] - b[0])) { ct = t; if (k === 'heart') { T(75, 38, .16, 'sine', 2.6, t); T(68, 34, .2, 'sine', 2, t + .2); } else if (k === 'fall') { T(1500, 160, 1, 'sawtooth', .22, t); N(.95, 500, 6000, .5, t); } else if (k === 'hit') { T(120, 28, .9, 'sine', 2, t); N(.7, 5000, 80, 1, t); } else if (k.startsWith('lv')) T(f(60 + +k.slice(2) * .8), f(61 + +k.slice(2) * .8), .12, 'square', .5, t); else { if (t - (last[k] ?? -1) < .06) continue; last[k] = t; SND_PLAY.call(SND, k); } }
  ct = 0; for (const t of [3, 4]) { T(110, 26, 1.3, 'sine', 2.6, t); N(.6, 6000, 60, 1.3, t); }
  T(55, 58, 2, 'sawtooth', .28, 0, mu); T(55.6, 110, 3, 'sawtooth', .25, 0, mu); N(.4, 9000, 200, .7, 0);
  const prog = [45, 41, 48, 43], arp = [0, 7, 12, 15, 12, 7, 19, 15];
  const bar = (t0, t1, v = 0) => { for (let i = 0, t = t0; t < t1 - .01; i++, t = t0 + i * .125) { const b = prog[Math.floor((t - 4) / 2) % 4], mi = b === 45 ? 3 : 4, q = arp[(i + v) % 8], n = b + 24 + (q === 15 ? 12 + mi : q); if (i % 4 === 0) T(160, 36, .2, 'sine', 2.2, t, mu); if (i % 8 === 4) { N(.2, 5000, 700, 1.1, t, mu); T(220, 120, .1, 'triangle', .8, t, mu); } if (i % 2) N(.04, 11000, 7000, .5, t, mu); if (i % 4) T(f(b), f(b), .12, 'sawtooth', .6, t, mu); T(f(n), f(n), .13, 'square', .28, t, mu); if (i % 16 === 0) for (const z of [12, 12 + mi, 19]) T(f(b + z), f(b + z), 1.9, 'sawtooth', .13, t, mu); } };
  bar(4, 12); bar(13, 19.5, 3);
  for (const [t, n] of [[4, 69], [4.5, 72], [5, 76], [5.5, 74], [6, 72], [6.75, 69], [7, 72], [7.5, 77], [8, 76], [8.75, 74], [9, 72], [9.5, 67], [10, 74], [10.75, 71], [11, 74], [11.5, 79], [13.1, 76], [13.6, 79], [14, 81], [14.5, 84], [15, 81], [15.75, 76], [16, 72], [16.5, 77], [17, 76], [17.5, 72], [18, 74], [18.5, 79], [19, 77]]) T(f(n), f(n), .4, 'square', .42, t, mu);
  T(200, 40, 1, 'sawtooth', .7, 12.1); T(40, 180, 2.3, 'sawtooth', .5, 19.5, mu); for (let i = 0; i < 18; i++) N(.05, 7000, 3000, .25 + i * .05, 19.5 + 2.3 * (1 - (1 - i / 18) ** 1.6), mu); for (let i = 0; i < 4; i++) N(.6, 400 + i * 900, 1500 + i * 2200, .35 + i * .1, 19.5 + i * .57, mu);
  const E = 22.2; for (const n of [45, 57, 60, 64, 69]) T(f(n), f(n), 3, 'sawtooth', .3, E, mu); [69, 72, 76, 81, 84].forEach((n, i) => T(f(n), f(n), .6, 'square', .4, E + i * .125, mu)); for (let i = 0; i < 5; i++) T(140, 36, .22, 'sine', 1.6, E + i * .5, mu);
  const b = await off.startRendering(), L = b.getChannelData(0), Q = b.getChannelData(1), o = new Int16Array(L.length * 2); let pk = 0; for (let i = 0; i < L.length; i++) pk = Math.max(pk, Math.abs(L[i]), Math.abs(Q[i])); for (let i = 0; i < L.length; i++) { const g = clamp((L.length - i) / sr / .25, 0, 1) * .9 / pk * 32767; o[i * 2] = L[i] * g; o[i * 2 + 1] = Q[i] * g; }
  const u = new Uint8Array(o.buffer); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s);
}
