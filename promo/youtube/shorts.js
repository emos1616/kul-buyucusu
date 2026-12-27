/* YouTube Shorts: 15 bölümlük tanıtım serisi. sosyal/sahneler.js'den sonra yüklenir (bkz. sosyal/cek.js). */
const KITAP = {};
const menuYukle = async R => { for (const [k, u] of Object.entries(R)) { if (k === 'yer') { KITAP.yer = u; continue; } const i = new Image(); i.src = u; await i.decode(); KITAP[k] = i; } };
/* 150 BPM müzik, sahne uzunluğuna göre kendisi kurulur */
const film = (ad, tr, ...sahne) => { sahne = sahne.flat(); const T = sahne.reduce((a, s) => a + s.len, 0), ilk = sahne[0].len, n = Math.max(1, Math.floor((T - 2.4 - ilk - .4) / 1.6)), m = []; for (let i = 0, j = 0; i < n; i += 4, j++) m.push([ilk + i * 1.6, Math.min(4, n - i), [{}, { oct: 12, harm: 1 }, { harm: 1 }, { nodrum: j === 3 && n - i > 4 ? 1 : 0, oct: 12 }][j % 4]]); FILMLER[ad] = { muzik: m, es: ilk + n * 1.6, tr, sahne }; };
/* YouTube düğmeleri sağ altta ve en altta: yazılar 1500'ün üstünde kalır */
function altyazi(s, t, c = '#ffe9c8', y = 1445) { if (t < 0 || !s) return; const z = 62, w = 800; O.font = `${z}px Pix`; const L = []; let l = ''; for (const k of s.split(' ')) { if (l && O.measureText(l + ' ' + k).width > w) { L.push(l); l = k; } else l = l ? l + ' ' + k : k; } L.push(l); const h = L.length * 70 + 44, dy = (1 - ease(t / .14)) * 60; O.globalAlpha = clamp(t / .1, 0, 1); kutu(90, y - h / 2 + dy, 860, h); L.forEach((q, i) => yazi(q, 520, y - h / 2 + dy + 74 + i * 70, z, c, 'center')); O.globalAlpha = 1; }
const bant = (a, b, t, c) => { word(a, 205, 165, t + .02, { sd: c || '#a3443f' }); if (b) word(b, 335, 92, t - .08, { c: '#ffc95a' }); };
const ARKA = {}, arka = (act, k = .5) => { const c = ARKA[act + '-' + k] ||= (() => { sahneDev(act, null, 860, 1, k); const c = mk(1080, 1920); c.getContext('2d').drawImage(OUT, 0, 0); return c; })(); O.globalAlpha = 1; O.globalCompositeOperation = 'source-over'; O.drawImage(c, 0, 0); };
const bossOf = a => LEVELS[a * 5 + 4].boss, asaOf = a => Object.keys(STAVES).find(k => STAVES[k].by === a * 5 + 5);
const yurut = (h = 5, w = .8) => t => { I.mx = Math.sin(t * h) * w; };
/* dövüş sahnesi; c: {kare: yetenek}, boss+sal: patron ve saldırısı, tek: tek seferlik saldırıyı yineleme aralığı */
const dov = o => ({ len: o.len || 2.4, init() {
  kur(o.act, o.seed ?? 11 + o.act, { n: o.n ?? 7, hp: o.hp, pow: o.pow || 50, staff: o.staff, k: o.k, foes: o.foes }); this.e = null; if (o.lutuf) run.b = { ...run.b, ...o.lutuf }; for (const k of Object.values(o.c || {})) S.sk[k] = 5;
  if (o.boss) { const e = this.e = big(foe(o.boss, C.x, C.y - (o.uz || 40))); if (o.sal) { e.st = 'do'; e.act = o.sal; e.tm = 99; e.n = 0; e.f = 0; e.rage = o.rage; } } if (o.sakin) sakin(); adv(1, o.on ?? 12); if (o.kurul) o.kurul(this);
}, draw(t, f) {
  if (f === 0) CUES.push([NOW, o.ses || 'hit'], ...(o.no != null ? [[NOW, 'no' + o.no % 11]] : [])); if (o.c?.[f]) buyu(o.c[f], o.ci ?? UP, o.cd || 82); const e = this.e; if (e && o.sal) { e.tm = 99; if (o.tek && f % o.tek === 0) { e.n = 0; e.f = 0; } }
  I.mx = I.my = 0; o.mv && o.mv(t, f, this); I.atk = o.atk !== 0; I.aim = o.nis ? o.nis(t) : e ? Math.atan2(e.y - P.y, e.x - P.x) : UP + Math.sin(t * 4) * .5; o.her && o.her(t, f, this); G.stop = G.slow = 0; adv(o.hiz || 1); if (e) e.fl = 0; G.drops = []; G.nums = G.nums.slice(-7); kam(); oyun(o.z || 1.4, Math.min(t, 1.2), o.dy ?? 5);
  if (o.a) bant(o.a, o.b, t, o.rk); if (o.ic) { const q = ease((t - .05) / .15); if (q > 0) pic(iconCv(o.ic), 540, o.icy || 480, 9 * q); } o.ust?.(t, f, this); altyazi(o.alt, t - (o.gec ?? .25)); flash(.22 - t * 3);
} });
/* telefon çerçevesinde gerçek menü; isaret: [x,y,r] daire içine alır */
function tel(k, t, o = {}) { const s = o.s || .66, x = 540 - 540 * s, y = (o.y ?? 520) + (1 - ease(t / .18)) * 700, w = 1080 * s, h = 1920 * s, c = o.h || 1; kutu(x, y, w, h * c, '#c98b5a'); O.imageSmoothingEnabled = true; if (o.ciz) o.ciz(x, y, s); const i = KITAP[k]; if (i) O.drawImage(i, 0, o.sy || 0, 1080, 1920 * c, x, y, w, h * c); O.imageSmoothingEnabled = false; if (o.isaret && t > .3) { const [a, b, r] = o.isaret, p = 1 + .1 * Math.sin(t * 14); O.strokeStyle = '#160a1a'; O.lineWidth = 22; O.beginPath(); O.arc(x + a * s, y + b * s, (r + 26) * s * p, 0, TAU); O.stroke(); O.strokeStyle = '#ffe14a'; O.lineWidth = 11; O.stroke(); } }
const menu = (k, a, b, alt, len = 2.8, o = {}) => ({ len, init() { seedR(4); }, draw(t, f) { if (f === 0) CUES.push([NOW, 'door'], [NOW, 'no' + (o.no || 0)]); arka(o.act ?? 11, .62); vign(.5); tel(k, t, { h: .72, y: 440, ...o }); bant(a, b, t); altyazi(alt, t - .3, undefined, o.ay || 1430); flash(.15 - t * 3); } });
const soru = (a, b, act = 11, ek) => ({ len: 2, init() { kur(act, 5, { n: 0 }); }, draw(t, f) { if (f === 0) CUES.push([NOW, 'dur']); adv(1); kam(); oyun(1.6, t, 150); vign(.5); word(a, 380, 190, t + .02); word(b, 570, 230, t - .25, { c: '#ffc95a' }); word(ek || 'YORUMA YAZ', 1060, 130, t - .6); } });
/* YouTube kapanışı: bağlantı kanal sayfasında */
const bitir = (st = 'hiclik') => ({ len: 2.8, init() { seedR(61); S = fresh(); S.staff = st; embers(); }, draw(t, f) { if (f === 0) CUES.push([NOW, 'hit']); scene.draw(t + 2); shoot(1.2 - .12 * ease(t / .4) + t * .012, 540, 1100); word('KÜL', 330, 250, t + .05); word('BÜYÜCÜSÜ', 530, 250, t - .1, { c: '#ffc95a' }); const q = ease((t - .4) / .16); if (q > 0) { O.save(); O.translate(540, 1290 + (1 - q) * 600); const p = 1 + .05 * Math.max(0, 1 - (t % .4) * 5); O.scale(p, p); for (const [w, h, c] of [[372, 90, '#160a1a'], [360, 78, '#ffb27a'], [348, 66, '#f0762c']]) { O.fillStyle = c; O.fillRect(-w, -h, w * 2, h * 2); } O.font = '116px Pix'; O.textAlign = 'center'; O.textBaseline = 'middle'; O.fillStyle = '#2a0f12'; O.fillText('LİNK KANALDA', 0, 4); O.restore(); } word('ÜCRETSİZ OYNA', 1450, 84, t - .6); flash(.35 - t * 4); } });
const liste = (len, act, a, b, kart, no) => ({ len, init() { }, draw(t, f) { if (f === 0) CUES.push([NOW, 'door']); arka(act, .62); bant(a, b, t); kart.forEach(([ic, n, d], i) => { const u = t - .15 - i * .22; if (Math.abs(u) < .0084) CUES.push([NOW, 'no' + ((no || 0) + i)]); if (u < 0) return; const y = 480 + i * 222, x = (1 - ease(u / .16)) * 1100; kutu(80 + x, y, 880, 176); if (typeof ic === 'string') pic(iconCv(ic), 180 + x, y + 88, 7); else ic(180 + x, y + 88); yazi(n, 280 + x, y + 76, 74, '#ffc95a'); O.font = '50px Pix'; yazi(d, 280 + x, y + 138, Math.min(50, 50 * 650 / O.measureText(d).width), '#fff2da'); }); flash(.15 - t * 3); } });

for (const k in FILMLER) delete FILMLER[k];

film('01-oyun-nedir', 0,
  dov({ len: 1.8, act: 11, n: 16, hp: 1e9, hiz: .5, ses: 'heart', a: '20 SANİYEDE', b: 'KÜL BÜYÜCÜSÜ NEDİR?', on: 60, dy: 150 }),
  dov({ act: 0, c: { 0: 'fire', 40: 'fire', 90: 'frost' }, n: 9, a: 'BÜYÜCÜSÜN', b: 'ASAN VAR, DÜŞMANIN ÇOK', alt: 'Odaları temizle, kapıdan geç, bölümü bitir.' }),
  dov({ act: 1, n: 9, pow: 70, c: { 10: 'chain', 60: 'meteor' }, a: 'ÖLDÜR', b: 'SEVİYE ATLA', alt: 'Her canavar tecrübe verir. En yüksek seviye 100.' }),
  dov({ act: 6, n: 10, hp: 700, c: { 0: 'vortex', 60: 'meteor', 100: 'spike' }, a: '12 YETENEK', b: 'DÖRDÜNÜ YANINA AL', alt: 'Kazandığın puanlarla kendi büyücünü kurarsın.' }),
  dov({ act: 17, n: 0, boss: 'medusa', sal: 'spiral', mv: yurut(), a: '24 PATRON', b: 'HER 5 BÖLÜMDE BİRİ', alt: 'Hepsinin saldırıları farklı.' }),
  dov({ act: 15, n: 8, hp: 400, staff: 'gulle', a: '25 ASA', b: 'PATRONLAR DÜŞÜRÜR', alt: 'Her asa başka türlü dövüşür.' }),
  menu('harita', '120 BÖLÜM', '24 AYRI DİYAR', 'Bir bölümü geçince sıradaki açılır.', 2.4),
  { len: 2.4, init() { }, draw(t, f) { if (f === 0) CUES.push([NOW, 'tele']); kuleArka(2 + t * 1.6, .3); O.globalAlpha = 1; pic(SPR.mage.f[Math.floor(t * 9) & 3][0], 520, 940, 12); asaCiz('hiclik', 610, 910, 12); vign(.5); bant('SONSUZ KULE', 'HİÇ BİTMİYOR', t); altyazi('Düşene kadar tırman, sıralamaya gir.', t - .25); } },
  bitir());

const HUD = (a, b, alt, is, o = {}) => ({ len: 3, init() { kur(o.act ?? 2, 21, { n: o.n ?? 6, hp: 1e9, pow: 40, k: 'meteor' }); sakin(); adv(1, 5); }, draw(t, f) { if (f === 0) CUES.push([NOW, 'no' + (o.no || 0)]); I.mx = I.my = 0; I.atk = false; o.is?.(t, f); G.stop = G.slow = 0; adv(1); G.drops = []; G.nums = G.nums.slice(-5); kam(); draw(); arka(11, .72); tel('hud', o.ilk ? t : 9, { s: .6, y: 500, h: .985, isaret: is && KITAP.yer?.[is], ciz(x, y, s) { O.save(); O.beginPath(); O.rect(x, y, 1080 * s, 1890 * s); O.clip(); O.imageSmoothingEnabled = false; const z = 1.25 * s; O.drawImage(cv, x + 540 * s - 540 * z, y + 800 * s - 960 * z, 1080 * z, 1920 * z); O.restore(); } }); word(a, 190, 165, t + .02); altyazi(alt, t - .15, undefined, 375); } });
film('02-nasil-oynanir', 3,
  dov({ len: 1.6, act: 2, n: 12, hp: 1e9, hiz: .6, ses: 'roar', a: 'BUNU BİLMEDEN', b: 'SAVAŞA GİRME', dy: 150 }),
  HUD('YÜRÜ', 'SOL BAŞPARMAK', 'Sol tarafı sürükle, büyücü o yöne koşar.', 'base', { ilk: 1, is(t) { I.mx = Math.cos(t * 3); I.my = Math.sin(t * 3) * .7; } }),
  HUD('SALDIR', 'BÜYÜK DÜĞME', 'Basılı tut, asan en yakın düşmana ateş eder.', 'atk', { no: 2, is() { I.atk = true; } }),
  HUD('IŞINLAN', 'TEHLİKEDEN KAÇ', 'Işınlanırken kısa bir an hasar almazsın.', 'dash', { no: 4, is(t, f) { I.mx = f % 90 < 45 ? 1 : -1; if (f % 45 === 20) { P.dcd = 0; P.dash = 0; dash(); CUES.push([NOW, 'tele']); } } }),
  HUD('YETENEK', 'DOKUN YA DA SÜRÜKLE', 'Dokunursan kendi nişan alır. Sürüklersen hedefi sen seçersin.', 'sk1', { no: 6, is(t, f) { if (f === 10 || f === 95) buyu('meteor', f === 10 ? UP : UP - .5, 84); } }),
  HUD('BECERİ PUANI', 'SEVİYE ATLAYINCA', 'Yukarıdaki yıldıza dokun, puanını hemen harca.', 'plus', { no: 8, is(t, f) { I.atk = true; if (f % 60 === 10) burst(P.x, P.y - 12, 40, [0xffe08a, 0xffffff], 130); } }),
  dov({ len: 2.8, act: 0, n: 0, boss: 'bone', on: 1, c: { 60: 'fire' }, her(t, f, s) { if (f % 84 === 0) { s.e.st = 'wind'; s.e.act = 'slam'; s.e.tm = 1; G.zones.push({ k: 'warn', x: s.e.x, y: s.e.y, r: s.e.D.area, t: 0, T: 1, c: 0xff4a3a, own: s.e }); } }, mv: t => { I.my = t < 1 ? .9 : 0; }, a: 'KIRMIZI ALAN', b: 'VURUŞUN GELECEĞİ YER', alt: 'Kırmızıyı gördün mü hemen çık.' }),
  bitir('cirak'));

const adim = (n, a, alt, ciz) => ({ len: 3, init() { }, draw(t, f) { if (f === 0) CUES.push([NOW, 'no' + n * 2], [NOW, 'door']); arka(2, .6); word(String(n), 290, 260, t + .02, { c: '#ffc95a' }); word(a, 500, 130, t - .1); ciz(t); altyazi(alt, t - .25, undefined, 1330); flash(.15 - t * 3); } });
film('03-telefona-ekle', 5,
  { len: 2, init() { seedR(61); S = fresh(); embers(); }, draw(t, f) { if (f === 0) CUES.push([NOW, 'hit']); scene.draw(t + 2); shoot(1.1, 540, 1100, 0, 60); word('MAĞAZA YOK', 330, 190, t + .2); word('İNDİRME YOK', 520, 190, t - .4, { c: '#ffc95a' }); word('YİNE DE TELEFONUNDA', 700, 96, t - .9); } },
  adim(1, 'LİNKİ AÇ', 'iPhone’da Safari, Android’de Chrome kullan.', t => { tel('baslik', t, { s: .5, y: 600, h: .62 }); }),
  adim(2, 'MENÜYÜ AÇ', 'iPhone: Paylaş düğmesi. Android: sağ üstteki üç nokta.', t => { const p = 1 + .06 * Math.sin(t * 12); kutu(130, 720, 360, 400); O.save(); O.translate(310, 900); O.scale(p, p); O.fillStyle = '#6fb4ff'; O.fillRect(-90, -20, 22, 150); O.fillRect(68, -20, 22, 150); O.fillRect(-90, 108, 180, 22); O.fillRect(-90, -20, 50, 22); O.fillRect(40, -20, 50, 22); O.fillRect(-11, -130, 22, 170); for (let i = 0; i < 5; i++) O.fillRect(-11 - i * 14, -130 + i * 14, 22 + i * 28, 14); O.restore(); kutu(580, 720, 360, 400); for (let i = -1; i < 2; i++) { O.fillStyle = '#ffc95a'; O.fillRect(760 - 20, 920 + i * 80 * p - 20, 40, 40); } yazi('iPhone', 310, 1095, 56, '#fff2da', 'center'); yazi('Android', 760, 1095, 56, '#fff2da', 'center'); }),
  adim(3, 'ANA EKRANA EKLE', 'Listede yoksa aşağı kaydır. Sonra Ekle’ye bas.', t => { kutu(110, 800, 860, 170, '#c98b5a', 'rgba(60,34,72,.95)'); O.fillStyle = '#6fb4ff'; O.fillRect(180, 840, 90, 90); O.fillStyle = '#22122a'; O.fillRect(192, 852, 66, 66); O.fillStyle = '#6fb4ff'; O.fillRect(217, 862, 16, 46); O.fillRect(202, 877, 46, 16); yazi('Ana Ekrana Ekle', 310, 912, 84, '#ffe9c8'); }),
  adim(4, 'SİMGEDEN OYNA', 'Tam ekran açılır. Bir kez açtıktan sonra internetsiz de oynanır.', t => { O.save(); O.translate(540, 910); const p = 1 + .05 * Math.max(0, 1 - (t % .8) * 4); O.scale(p, p); O.translate(-540, -910); kutu(360, 730, 360, 360, '#ffc95a', 'rgba(138,53,80,.95)'); O.fillStyle = '#ffd9a0'; for (let y = -8; y <= 8; y++) { const r = Math.round(Math.sqrt(72 - y * y)); O.fillRect(540 - r * 16, 900 + y * 16, r * 32, 16); } pic(SPR.mage.f[0][0], 525, 925, 9); asaCiz('cirak', 590, 905, 9); O.restore(); }),
  bitir('cirak'));

const KISA = { fire: 'Patlar ve yakar.', frost: 'Çevrendekileri dondurur.', chain: 'Düşmandan düşmana sıçrar.', shield: 'Hasarı senin yerine emer.', whirl: 'Yürürken biçersin.', vortex: 'Düşmanları içine çeker.', meteor: 'Gökten kaya indirir.', beam: 'Önündeki her şeyi deler.', storm: 'Alana yıldırım yağar.', spike: 'Yerden kristal fışkırır.', clone: 'Yanında suretin savaşır.', time: 'Herkes durur, sen durmazsın.' };
film('04-12-yetenek', -2,
  dov({ len: 1.6, act: 11, n: 12, hp: 300, pow: 90, c: { 0: 'meteor', 12: 'storm', 30: 'beam' }, a: '12 YETENEK', b: 'HEPSİ TEK VİDEODA', dy: 150 }),
  Object.keys(SKILLS).map((k, i) => dov({ len: 2, act: ACTOF[k], seed: 31 + i, n: 9, k, hp: ['time', 'shield', 'frost'].includes(k) ? 1e9 : 420, pow: 40, on: 16, no: i, c: { 4: k, ...(k === 'chain' || k === 'fire' ? { 64: k } : {}) }, atk: k === 'clone' ? 1 : 0, sakin: 1, mv: k === 'whirl' ? t => { I.my = t < .8 ? -.8 : .5; I.mx = Math.sin(t * 5); } : 0, her: k === 'shield' ? (t, f) => { if (f % 24 === 8) for (let j = 0; j < 9; j++) foeShot({ x: C.x - 70 + j * 17, y: C.y - 10, dmg: 1 }, Math.PI / 2, 80, 'hex'); } : 0, a: TR(SKILLS[k].n), b: `SEVİYE ${SKILLS[k].lv}`, rk: HEX(SKILLS[k].col), ic: k, gec: .1, alt: KISA[k] })),
  soru('HANGİ 4’ÜNÜ', 'SEÇERSİN?'), bitir('cirak'));

const kombo = (n, x, y, act, w, alt, o = {}) => dov({ len: 4, act, seed: 40 + n, n: 12, hp: 1100, pow: 70, k: x, on: 5, no: n * 3, c: { 20: x, [20 + w]: y, ...(o.c || {}) }, atk: o.atk || 0, sakin: 1, alt, mv: o.mv, ust(t) { word(`KOMBO ${n}`, 190, 150, t + .02, { c: '#ffc95a' }); const q = ease((t - .33) / .14), r = ease((t - (20 + w) / 60) / .14); if (q > 0) pic(iconCv(x), 330, 370, 10 * q); if (r > 0) { word('+', 360, 160, 9, { still: 1 }); pic(iconCv(y), 750, 370, 10 * r); } word(r > 0 ? `${TR(SKILLS[x].n)} + ${TR(SKILLS[y].n)}` : TR(SKILLS[x].n), 530, 90, r > 0 ? t - (20 + w) / 60 : t - .33); } });
film('05-3-guclu-kombo', 5,
  dov({ len: 1.8, act: 13, n: 16, hp: 1e9, hiz: .5, ses: 'heart', a: 'BU 3 KOMBO', b: 'ODAYI TEK BAŞINA SİLER', dy: 150, on: 40 }),
  kombo(1, 'vortex', 'storm', 16, 60, 'Girdap hepsini toplar, bulut toplu halde çarpar.', { c: { 160: 'meteor' } }), kombo(2, 'frost', 'fire', 3, 50, 'Dondur, sonra üst üste patlat. Donan düşman kaçamaz.', { c: { 120: 'fire', 170: 'fire' } }), kombo(3, 'clone', 'beam', 21, 60, 'Suret ateş ederken ışınla odayı süpür.', { atk: 1 }),
  soru('SENİN KOMBON', 'NE?', 3), bitir());

film('06-25-asa', 2,
  dov({ len: 1.8, act: 23, n: 12, hp: 300, staff: 'anka', pow: 60, a: '25 ASA', b: 'SENİNKİ HANGİSİ?', dy: 150 }),
  Object.keys(STAVES).map((k, i) => ({ ...dov({ len: 1.2, act: i ? i - 1 : 0, seed: 60 + i, n: 7, hp: 900, pow: 40, staff: k, sakin: 1, on: 26, no: i, nis: t => UP + Math.sin(t * 6) * (k === 'kum' ? .9 : .45), a: TR(STAVES[k].n), b: STAVES[k].by ? `${STAVES[k].by}. BÖLÜM` : 'BAŞLANGIÇ', rk: '#5a1a4a', gec: 0, alt: STAVES[k].d, ust: t => { O.globalCompositeOperation = 'lighter'; O.globalAlpha = .6; O.drawImage(light(40, STAFFCOL[k][1]), 390, 330, 300, 300); O.globalAlpha = 1; O.globalCompositeOperation = 'source-over'; asaCiz(k, 540, 480, 8 * (1 + .4 * (1 - ease(t / .12)))); } }) })),
  soru('EN İYİSİ', 'HANGİSİ?', 21), bitir('anka'));

const PK = Object.keys(PASSIVES), PD = { heat: 'Bütün hasarın artar.', hp: 'Daha çok can.', mp: 'Mana daha hızlı dolar.', crit: 'İki kat vurma şansı.', cdr: 'Yetenekler çabuk dolar.', wind: 'Daha hızlı koşarsın.', leech: 'Vurdukça can kazanırsın.', elem: 'Ateş ve buz güçlenir.', regen: 'Canın yavaşça dolar.', armor: 'Daha az hasar alırsın.', luck: 'Daha çok can küresi düşer.', reap: 'Öldürdükçe beklemen kısalır.', fury: 'Canın azken daha sert vurursun.', echo: 'Yetenek bazen beklemez.' }, pk = (a, b) => PK.slice(a, b).map(k => [PASSIVES[k].ic, PASSIVES[k].n, `${PD[k]} Sv. ${PASSIVES[k].lv}`]);
film('07-seviye-ve-pasifler', 0,
  { len: 2, init() { kur(0, 3, { n: 0 }); }, draw(t, f) { const lv = Math.min(100, 1 + Math.floor(ease(t / 1.6) * 100)); if (f % 6 === 0) CUES.push([NOW, 'tik' + Math.floor(f / 6)]); if (f % 8 === 0) { burst(P.x, P.y - 12, 26, [0xffe08a, 0xffffff, 0xffb03a], 130); G.zones.push({ k: 'ring', x: P.x, y: P.y, r: 60, t: 0, T: .5, c: 0xffe08a }); } adv(1); V.x = P.x; V.y = P.y - 10; oyun(1.9, t, 150); word('SEVİYE', 330, 200, 9, { still: 1 }); word(String(lv), 560, 340, f % 6 / 60 + .1, { c: '#ffc95a' }); } },
  dov({ act: 1, n: 9, pow: 60, c: { 20: 'fire', 80: 'chain' }, k: 'chain', a: 'ÖLSEN BİLE', b: 'TECRÜBEN KALIR', alt: 'Her seviye beceri puanı verir. Sen daha güçlü dönersin.', len: 2.8 }),
  menu('sekme-pa', '14 PASİF', 'HEP AÇIK GÜÇLER', 'Düğmeye basmazsın, sürekli çalışırlar.', 2.8, { act: 6 }),
  liste(3.6, 0, 'ERKEN AÇILANLAR', '', pk(0, 4)), liste(3.6, 3, 'ORTA OYUN', '', pk(4, 8), 2), liste(3.6, 9, 'İLERİ SEVİYE', '', pk(8, 12), 4), liste(2.6, 11, 'EN SON', '', pk(12, 14), 6),
  dov({ len: 3.2, act: 21, n: 14, hp: 900, pow: 90, staff: 'yildiz', c: { 0: 'clone', 30: 'meteor', 80: 'storm', 130: 'beam' }, a: '60’TAN SONRA', b: 'USTALIK AÇILIR', alt: 'Pasifler 5. kademeyi aşar, 9’a kadar çıkar.' }),
  soru('SEN KAÇINCI', 'SEVİYESİN?', 9), bitir());

film('08-lutuflar', 3,
  menu('lutuf', 'ÜÇÜNDEN BİRİ', 'HANGİSİNİ ALIRDIN?', 'Odalar arasında üç güçten birini seçersin.', 2.8, { act: 8, h: .62, sy: 660 }),
  Object.entries(BOONS).map(([k, b], i) => dov({ len: 1.8, act: [0, 12, 3, 16, 9, 9, 23, 8, 5, 21, 7, 17, 20][i], seed: 80 + i, n: 9, hp: ['boom', 'vamp'].includes(k) ? 60 : 500, pow: 40, lutuf: { [k]: b.max > 4 ? 1 : b.max }, no: i, a: TR(b.n), b: b.max > 1 && b.max < 9 ? `${b.max} KEZ ALINABİLİR` : '', ic: b.ic, gec: .1, alt: b.d, c: k === 'haste' || k === 'well' ? { 5: 'fire', 35: 'frost', 65: 'chain' } : {}, mv: k === 'icy' ? (t, f) => { I.my = -.8; if (f % 50 === 8) { P.dcd = 0; P.dash = 0; dash(); } } : k === 'orbit' ? t => { I.my = t < 1 ? -.9 : 0; } : 0, her: k === 'ward' ? (t, f) => { if (f === 0) { P.sh = 60; P.shT = 9; } } : k === 'life' ? (t, f) => { if (f % 30 === 5) burst(P.x, P.y - 12, 30, [0xff5a6a, 0xffb0b8], 90); } : 0 })),
  soru('TEK HAKKIN VAR', 'HANGİSİ?', 10), bitir());

const canavar = (n, k, act, alt, o = {}) => dov({ len: 3, act, seed: 90 + n, n: o.n || 6, foes: [k], hp: o.hp, pow: o.pow || 30, k: 'fire', on: 1, no: n, a: `${n}. ${TR(FOES[k].n)}`, b: ACTS[act].n.toLocaleUpperCase('tr'), alt, mv: yurut(3, .7), ...o, ust(t) { pic(SPR[k].f[Math.floor(t * 6) & 3][0], 540, 490, 6 * ease(t / .15)); } });
film('09-tehlikeli-canavarlar', -2,
  dov({ len: 1.8, act: 22, n: 14, foes: ['rat', 'sick', 'ink', 'clown'], hp: 1e9, hiz: .6, ses: 'roar', a: '54 CANAVAR', b: 'BU 6’SINA DİKKAT ET', dy: 150 }),
  canavar(1, 'ink', 12, 'Öldürünce ikiye bölünür. Önce alanı boşalt.', { pow: 60 }), canavar(2, 'larva', 14, 'Ölünce patlar. Uzaktan vur, dibinde durma.', { pow: 60 }), canavar(3, 'clown', 13, 'Bomba fırlatır. Sürekli hareket et.', { hp: 1e9, her(t, f) { if (f % 60 === 0) for (const e of G.foes) e.tm = .05; } }), canavar(4, 'seer', 21, 'Diğerlerini iyileştirir. İlk hedefin o olsun.', { foes: ['seer', 'comet'], n: 6, hp: 1e9 }), canavar(5, 'copy', 19, 'Işınlanır, mermileri seni takip eder.', { hp: 1e9, her(t, f) { if (f % 60 === 0) for (const e of G.foes) e.tm = .05; } }), canavar(6, 'hammer', 16, 'Yere vurunca her yöne mermi saçar.', { n: 3, hp: 1e9, uz: 60 }),
  soru('EN SİNİR', 'EDENİ HANGİSİ?', 22), bitir());

const SAL = { bone: 'spiral', queen: 'fan', ash: 'spiral', frostq: 'ring', pharaoh: 'wave', kraken: 'spiral', drake: 'ring', hydra: 'fan', clock: 'cross', count: 'ring', storm: 'spiral', void: 'spiral', sage: 'seek', puppet: 'grid', hive: 'ring', captain: 'volley', iron: 'sweep', medusa: 'gaze', were: 'pounce', twin: 'sweep', worm: 'dig', bull: 'cage', plague: 'cage', phoenix: 'gaps' }, ON = { cage: 24, gaze: 20, volley: 40, grid: 30, pounce: 20, dig: 34 };
film('10-24-patron', 0,
  { len: 1.8, init() { seedR(3); }, draw(t, f) { const n = Math.min(23, Math.floor(t * 14)); if (f % 5 === 0) CUES.push([NOW, 'tik' + Math.floor(f / 5)]); arka(11, .5); const s = SPR[bossOf(n)].f[0][0]; pic(s, 540, 980, Math.min(13, 800 / s.height, 940 / s.width)); vign(.5); word('24 PATRON', 320, 210, t + .2); word('KAÇINI YENERSİN?', 490, 110, t - .3, { c: '#ffc95a' }); } },
  ACTS.map((a, i) => { const k = bossOf(i); return dov({ len: 1.2, act: i, n: 0, boss: k, sal: SAL[k], on: ON[SAL[k]] || 40, staff: 'hiclik', no: i, mv: yurut(), hp: 1e9, z: 1.5, a: `${i + 1}`, ust(t) { word(TR(FOES[k].n), 345, 120, t, { c: '#ffc95a' }); word(`${i * 5 + 5}. BÖLÜM: ${TR(ACTS[i].n)}`, 1390, 74, 9, { still: 1 }); lifebar(1 - (i + t / 1.2) / 24.5, 1470); } }); }),
  soru('KAÇINCIDA', 'DÜŞTÜN?', 23), bitir());

const kacis = (n, k, sal, act, a, alt, o = {}) => dov({ len: 3.6, act, n: 0, boss: k, sal, on: 1, no: n * 2, staff: 'hiclik', z: 1.3, atk: 0, a: `${n}. ${a}`, b: TR(FOES[k].n), alt, ...o });
film('11-patrondan-kacma', -2,
  dov({ len: 1.8, act: 21, n: 0, boss: 'bull', sal: 'cage', tek: 200, on: 20, hiz: .6, ses: 'heart', a: 'HEP ÖLÜYOR MUSUN?', b: 'BÖYLE KAÇACAKSIN', dy: 150 }),
  kacis(1, 'medusa', 'gaze', 17, 'TAŞ BAKIŞ', 'Işık konisinden yana çık ya da sütunun arkasına geç.', { tek: 100, mv: t => { I.mx = t % 1.67 < .9 ? 1 : 0; if (t > 1.67) I.mx *= -1; } }),
  kacis(2, 'puppet', 'grid', 13, 'IŞIN IZGARASI', 'Çizgilerin üstünde durma, aradaki boşlukta bekle.', { mv: yurut(2, .5) }),
  kacis(3, 'captain', 'volley', 15, 'TOP ATEŞİ', 'Geriye değil, yana kaç. Patlamalar düz ilerler.', { mv: t => { I.mx = Math.sin(t * 2.4); } }),
  kacis(4, 'worm', 'dig', 20, 'YERALTI DALIŞI', 'Kırmızı daireyi görünce durma, içinden koşarak çık.', { mv: t => { I.mx = Math.sin(t * 2); I.my = Math.cos(t * 2) * .5; } }),
  kacis(5, 'phoenix', 'gaps', 23, 'ATEŞ HALKASI', 'Halkada hep bir boşluk var. Onu bul ve içinden geç.', { mv: yurut(2, .6) }),
  kacis(6, 'iron', 'sweep', 16, 'DÖNEN LAZER', 'Lazerin önünden kaç ya da ışınlanıp arkasına geç.', { tek: 108, mv: t => { I.mx = Math.sin(t * 2); } }),
  soru('EN ZOR PATRON', 'HANGİSİ?', 23), bitir());

film('12-yeni-60-bolum', 3,
  { len: 2, init() { seedR(2); }, draw(t, f) { if (f === 0) CUES.push([NOW, 'hit']); if (f === 48) CUES.push([NOW, 'up'], [NOW, 'hit']); arka(23, .5); vign(.5); word('YENİ GÜNCELLEME', 300, 100, t + .2, { c: '#8fe0a0', sd: '#1a5a3a' }); word(t < .8 ? '60' : '120', 780, 520, t < .8 ? t + .2 : t - .8, { c: '#ffc95a' }); word('BÖLÜM', 1130, 220, t + .1); if (t > .8) flash(.5 - (t - .8) * 3); } },
  ACTS.slice(12).map((a, j) => { const i = j + 12, k = bossOf(i); return dov({ len: 1.8, act: i, n: 5, hp: 1e9, boss: k, sal: SAL[k], on: ON[SAL[k]] || 40, sakin: 1, no: j, staff: 'hiclik', mv: yurut(), a: TR(a.n), b: `${i * 5 + 1}-${i * 5 + 5}. BÖLÜM`, rk: '#7a2236', gec: .1, alt: `Patron: ${FOES[k].n}` }); }),
  liste(3.2, 23, 'HEPSİ BİRLİKTE', 'YENİ GELENLER', [['skull', '12 patron', 'Hiçbiri eskilere benzemiyor.'], ['eye', '24 canavar', 'Her diyarın kendi sürüsü var.'], ['bolt', '12 asa', 'Her yeni patron bir tane düşürür.'], ['star', '100. seviye', 'Eski sınır 60’tı.']]),
  bitir('anka'));

film('13-sonsuz-kule', 5,
  { len: 1.8, init() { this.k = 0; }, draw(t, f) { if (f === 0) CUES.push([NOW, 'hit']); const u = 9 * (t / 1.8) ** 1.7, n = Math.floor(u); if (n !== this.k) { this.k = n; CUES.push([NOW, 'tik' + n]); } kuleArka(u, .25); pic(SPR.mage.f[Math.floor(t * 9) & 3][0], 520, 1080, 12); asaCiz('hiclik', 610, 1050, 12); vign(.6); word('BU KULEYİ', 320, 210, t + .2); word('KİMSE BİTİREMEZ', 510, 150, t - .4, { c: '#ffc95a' }); } },
  menu('kule', 'NASIL İŞLİYOR?', 'HERKES EŞİT BAŞLAR', '1. seviye, Çırak Asası, tek yetenek.', 3, { act: 11 }),
  dov({ len: 2.8, act: 4, n: 9, hp: 200, c: { 10: 'fire', 70: 'fire' }, no: 2, a: 'HER KAT 3 FAZ', b: 'ÜÇÜNÜ DE TEMİZLE', alt: 'Tırmandıkça seviye atlarsın, zorluk da artar.' }),
  menu('lutuf', 'GÜÇ SEÇ', 'HER KATTA BİR TANE', 'Kulede güçler düşene kadar sende kalır.', 2.8, { act: 6, no: 4, h: .62, sy: 660 }),
  dov({ len: 2.8, act: 19, n: 3, hp: 1e9, boss: 'twin', sal: 'sweep', tek: 108, on: 10, no: 5, mv: yurut(), staff: 'kan', a: '5 KATTA BİR', b: 'PATRON + YENİ BOYUT', alt: '24 boyut var, sıraları her denemede değişir.' }),
  dov({ len: 2.8, act: 14, n: 14, hp: 1e9, hiz: .8, ses: 'heart', no: 6, a: 'TEK CAN', b: 'DÜŞERSEN BAŞTAN', alt: 'Normal moddaki ilerlemene hiçbir şey olmaz.', ust(t) { lifebar(Math.max(.03, .5 - t / 6), 1590); } }),
  menu('siralama-kule', 'SIRALAMA', 'KİM EN YUKARIDA?', 'En yüksek katını herkes görür.', 3, { act: 10, no: 8, sy: 537 }),
  soru('KAÇINCI KATTA', 'DÜŞERSİN?', 11), bitir());

film('14-skor-ve-siralama', 2,
  menu('siralama', '1. SIRAYA', 'NASIL ÇIKILIR?', '', 2, { act: 6, sy: 537 }),
  liste(3.8, 6, 'BÖLÜM PUANI', 'NEYDEN GELİYOR?', [['star', 'Yıldız', 'Her yıldız 300 puan.'], ['glass', 'Hız', '4 dakikanın altında her saniye 5 puan.'], ['shield', 'Temiz oyun', 'Hiç hasar almazsan 500 puan.'], ['skull', 'İleri bölüm', 'Her bölüm öncekinden 250 fazla.']]),
  dov({ len: 3, act: 3, n: 8, pow: 60, c: { 10: 'frost', 60: 'meteor' }, no: 3, a: '3 YILDIZ İÇİN', b: 'İKİ ŞART VAR', alt: 'Çabuk bitir ve az hasar al. Patronda 4 dakikan var.', ust(t) { for (let i = 0; i < 3; i++) { const q = ease((t - .3 - i * .25) / .15); if (q > 0) pic(iconCv('star'), 340 + i * 200, 490, 9 * q); } } }),
  menu('harita', 'GERİ DÖN', 'ESKİ BÖLÜMÜ TEKRAR OYNA', 'Her bölümün en iyi skoru sayılır. Güçlenince geri gel.', 3, { act: 1, no: 5 }),
  dov({ len: 2.8, act: 21, n: 10, hp: 500, pow: 80, staff: 'yildiz', c: { 5: 'storm', 50: 'spike', 100: 'meteor' }, no: 6, a: 'ÜYELİK YOK', b: 'KENDİLİĞİNDEN GİRERSİN', alt: '1. bölümü geç, adını yaz, listedesin.' }),
  menu('siralama-kule', 'KULE AYRI', 'İKİNCİ BİR LİSTE', 'Orada puan değil, en yüksek kat yarışır.', 2.8, { act: 10, no: 8, sy: 537 }),
  soru('SEN KAÇINCI', 'SIRADASIN?', 6), bitir());

const anka = o => dov({ act: 23, n: 0, boss: 'phoenix', on: 30, staff: 'hiclik', mv: yurut(4, .9), z: 1.35, ...o });
film('15-olmeyen-patron', -2,
  anka({ len: 2, sal: 'gaps', hiz: .7, ses: 'roar', a: 'BU PATRON', b: 'ÖLÜNCE BİTMİYOR', dy: 150 }),
  anka({ len: 2.6, sal: 'gaps', on: 50, a: '120. BÖLÜM', b: 'KÜLLERİN ANKASI', alt: 'Oyunun son patronu. Halkadaki boşluktan geç.', no: 1 }),
  anka({ len: 2.4, sal: 'pounce', on: 10, a: 'SIÇRAR', alt: 'Üstüne iner. Kırmızı daireden çık.', no: 2 }), anka({ len: 2.4, sal: 'sweep', tek: 108, on: 10, a: 'YAKAR', alt: 'Odayı ateşten ışınla tarar.', no: 3 }), anka({ len: 2.4, sal: 'cage', tek: 110, on: 10, a: 'SARAR', alt: 'Etrafını kapatır, açık taraftan çık.', no: 4 }),
  anka({ len: 5.6, sal: 'seek', on: 10, a: '', atk: 1, c: { 10: 'meteor', 50: 'beam' }, her(t, f, s) { const e = s.e; if (f === 96) { CUES.push([NOW, 'dur']); e.hpM = 1e4; kill(e); } if (f >= 96 && f < 230) { I.atk = false; if (f % 24 === 0) CUES.push([NOW, 'heart']); } if (f === 232) { CUES.push([NOW, 'roar'], [NOW, 'hit']); } if (f > 232) { e.hp = e.hpM = 1e9; } }, ust(t, f) { if (t < 1.6) { bant('CANI BİTİYOR', 'AZ KALDI', t); lifebar(Math.max(.01, .35 - t * .22), 1480); } else if (t < 3.8) { bant('ÖLDÜ!', t > 2.7 ? '...MÜ?' : '', t - 1.6); if (t > 2.4) altyazi('Kül yığınına dikkatli bak.', t - 2.4); } else { word('YENİDEN DOĞDU', 215, 170, t - 3.85, { c: '#ff7a2a', sd: '#7a1a0c' }); lifebar(.45, 1590); altyazi('Canının yarısına yakınıyla geri gelir.', t - 4.2); } } }),
  { len: 3, init() { }, draw(t, f) { if (f === 0) CUES.push([NOW, 'up']); arka(23, .5); vign(.5); O.globalCompositeOperation = 'lighter'; O.globalAlpha = .9; O.drawImage(light(60, 0xff8a2a), 540 - 460, 900 - 460, 920, 920); O.globalAlpha = 1; O.globalCompositeOperation = 'source-over'; asaCiz('anka', 540, 900 + Math.sin(t * 5) * 14, 18 * ease(t / .2)); bant('ÖDÜLÜN', 'ANKA ASASI', t); altyazi('Düşersen seni de bir kez küllerinden doğurur.', t - .35); } },
  soru('YENEBİLEN', 'VAR MI?', 23), bitir('anka'));
