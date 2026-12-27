'use strict';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const img = (k, c = '') => `<img class="ic ${c}" src="${icon(k)}" alt="">`;
const thumbs = {}; const face = k => thumbs[k] ||= (() => { const a = ART[k], p = new Pix(a.w, a.h); a.draw(p, 0, 0); return p.outline().cv().toDataURL(); })();
const UI = {
  touch: matchMedia('(pointer:coarse)').matches, cur: 'title', tab: 'sk', sel: 'fire', lvSel: 0, back: 'map', hpS: '',
  show(k) { this.cur = k; $$('.screen').forEach(e => e.hidden = e.id !== k); $('#hud').hidden = !!k && !['pause', 'boon'].includes(k); if (k) { G.paused = true; I.mx = I.my = 0; I.atk = false; I.aim = I.skAim = null; resetStick(); } else G.paused = false; const s = k && $('#' + k); if (s) s.scrollTop = 0; },
  title() { G.on = false; kuleCik(); $('#play span').textContent = Object.keys(S.stars).length || S.lv > 1 ? 'Devam et' : 'Oyuna başla'; $('#tRank').hidden = !API; this.show('title'); },
  open(l) { return l === 0 || !!S.stars[l - 1]; },
  map(sel) {
    G.on = false; kuleCik(); SND.boss = false; if (sel === undefined) { sel = LEVELS.findIndex((l, i) => this.open(i) && !S.stars[i]); if (sel < 0) sel = LAST; } this.lvSel = sel;
    $('#mLv').textContent = 'Seviye ' + S.lv; $('#mXp').style.width = S.lv >= MAXLV ? '100%' : S.xp / xpNeed(S.lv) * 100 + '%'; const b = $('#toSk'); b.classList.toggle('glow', S.pts > 0); b.innerHTML = `${img('star')}<span>Yetenekler${S.pts ? ` (${S.pts})` : ''}</span>`;
    $('#acts').innerHTML = ACTS.map((a, i) => `<section class="act" style="--m:${THEME[i].map};" ${this.open(i * 5) ? `data-bg="${i}"` : ''}><h3>${a.n}</h3><p>${a.d}</p><div class="nodes">${[0, 1, 2, 3, 4].map(j => { const n = i * 5 + j, o = this.open(n), s = S.stars[n] || 0, L = LEVELS[n]; return `<button class="node ${o ? '' : 'shut'} ${n === sel ? 'on' : ''} ${L.boss ? 'bossn' : ''}" data-l="${n}" aria-label="Bölüm ${n + 1}: ${L.n}${o ? '' : ', kilitli'}">${o ? L.boss ? `<img src="${face(L.boss)}" alt="">` : n + 1 : img('lock')}<i>${[1, 2, 3].map(q => `<b class="${q <= s ? 'f' : ''}"></b>`).join('')}</i></button>`; }).join('')}</div></section>`).join('');
    this.lvInfo(); this.show('map'); $('.node.on')?.scrollIntoView({ block: 'center' });
    /* arka planlar bölge ekrana yaklaşınca çizilir */
    this.obs?.disconnect(); this.obs = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; this.obs.unobserve(e.target); e.target.style.backgroundImage = `linear-gradient(rgba(22,11,28,.35),rgba(22,11,28,.62)),url(${this.actBg(+e.target.dataset.bg)})`; }), { root: $('#acts'), rootMargin: '300px' }); $$('.act[data-bg]').forEach(e => this.obs.observe(e));
  },
  actBg(i) { return (this.bgs ||= [])[i] ||= genRoom(i, 40 + i, false).img.toDataURL(); },
  lvInfo() { const n = this.lvSel, L = LEVELS[n]; $('#lvName').textContent = `${n + 1}. ${L.n}`; $('#lvFoes').innerHTML = [...L.f, L.boss].filter(Boolean).map(k => `<img src="${face(k)}" alt="${FOES[k].n}" title="${FOES[k].n}">`).join(''); $$('.node').forEach(e => e.classList.toggle('on', +e.dataset.l === n)); },
  /* yetenekler */
  skills(back) { if (back) this.back = back; this.draw(); this.show('skills'); },
  draw() {
    const T = this.tab, act = T === 'sk', set = act ? SKILLS : T === 'pa' ? PASSIVES : STAVES, own = act ? S.sk : S.pa; if (!set[this.sel]) this.sel = T === 'st' ? S.staff : Object.keys(set)[0];
    $('#pts').textContent = S.pts; $$('#tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.t === T));
    const pips = r => `<i class="pips">${[1, 2, 3, 4, 5].map(q => `<b class="${q <= r - MAXRANK ? 'f u' : q <= r ? 'f' : ''}"></b>`).join('')}</i>`, top = act ? MAXRANK : USTA, val = act ? q => q : er;
    $('#grid').innerHTML = Object.entries(set).map(([k, d]) => { const lock = T === 'st' ? !asaVar(k) : S.lv < d.lv; return `<button class="cell ${k === this.sel ? 'on' : ''} ${lock ? 'shut' : ''}" data-k="${k}">${T === 'st' ? `<img class="ic stf" src="${STAFF[k][28].toDataURL()}" alt="">` : img(d.ic || k)}<span>${d.n}</span>${T === 'st' ? `<em>${S.staff === k ? 'Elinde' : lock ? 'Kilitli' : 'Hazır'}</em>` : lock ? `<em>Seviye ${d.lv}</em>` : pips(own[k] || 0)}${act && S.slots.includes(k) ? `<u>${S.slots.indexOf(k) + 1}</u>` : ''}</button>`; }).join('');
    const k = this.sel, d = set[k], r = own[k] || 0; let h = `<h3>${d.n}</h3><p>${d.d}</p>`;
    if (T === 'st') { const lock = !asaVar(k); h += lock ? `<p class="mut">${ANA ? 'Bu tırmanışta' : d.by + '. bölümün sonundaki'} ${FOES[LEVELS[d.by - 1].boss].n} yenilince kazanılır.</p>` : `<button class="btn main" id="wield" ${S.staff === k ? 'disabled' : ''}>${S.staff === k ? 'Kullanılıyor' : 'Bu asayı kuşan'}</button>`; }
    else {
      const a = d.st(val(Math.max(r, 1))), b = r && r < top ? d.st(val(r + 1)) : null; h += `<dl>${a.map(([n, v], i) => `<div><dt>${n}</dt><dd>${v}${b && b[i][1] !== v ? ` <ins>${b[i][1]}</ins>` : ''}</dd></div>`).join('')}${act ? `<div><dt>Mana</dt><dd>${d.mp}</dd></div><div><dt>Bekleme</dt><dd>${d.cd} sn</dd></div>` : ''}</dl>`;
      if (act) h += `<ul><li class="${r > 2 ? 'got' : ''}"><b>3. kademe</b> ${d.s3}</li><li class="${r > 4 ? 'got' : ''}"><b>5. kademe</b> ${d.s5}</li></ul>`;
      const nl = r >= MAXRANK && !act ? 60 : d.lv, lock = S.lv < nl && r < top; if (!act && r >= MAXRANK) h += '<p class="mut">Ustalık kademesi</p>'; h += `<button class="btn main" id="up" ${lock || !S.pts || r >= top ? 'disabled' : ''}>${lock ? `Seviye ${nl} gerekli` : r >= top ? 'En yüksek kademe' : !S.pts ? 'Puanın yok' : r ? `${r + 1}. kademeye yükselt` : 'Öğren'}</button>`;
      if (act && r) h += `<div class="slots" role="group" aria-label="Yuvaya yerleştir"><span>Yuva</span>${S.slots.map((s, i) => `<button data-s="${i}" class="${s === k ? 'on' : ''}" aria-label="${i + 1}. yuva">${s ? img(s) : ''}<b>${i + 1}</b></button>`).join('')}</div>`;
    }
    $('#detail').innerHTML = h;
  },
  /* oyun içi */
  room() { $('#rooms').innerHTML = (run.tower ? `<em>${run.f}. kat</em>` : '') + [0, 1, 2].map(i => `<b class="${i < run.room ? 'f' : i === run.room ? 'n' : ''}"></b>`).join(''); $('#boss').hidden = true; this.slots(); },
  slots() { $$('.sk').forEach((b, i) => { const k = S.slots[i]; b.hidden = !k; b.innerHTML = k ? img(k) + '<s></s><em></em>' : ''; }); },
  hud() {
    const h = `${Math.ceil(P.hp)}|${P.hpM}|${P.mp | 0}|${P.mpM}|${S.lv}|${S.xp | 0}|${S.pts}|${P.sh | 0}`; if (h !== this.hpS) { this.hpS = h; $('#hp b').style.width = P.hp / P.hpM * 100 + '%'; $('#hp i').style.width = Math.min(100, P.sh / P.hpM * 100) + '%'; $('#hp span').textContent = `${Math.ceil(P.hp)}/${P.hpM}`; $('#mp b').style.width = P.mp / P.mpM * 100 + '%'; $('#xp b').style.width = S.lv >= MAXLV ? '100%' : S.xp / xpNeed(S.lv) * 100 + '%'; $('#lv').textContent = S.lv; const q = $('#plus'); q.hidden = !S.pts; q.lastChild.textContent = S.pts; }
    $$('.sk').forEach((b, i) => { const k = S.slots[i]; if (!k) return; const c = Math.max(0, P.cd[k] || 0), f = c ? c / (P.cdF?.[k] || 1) : 0; b.children[1].style.height = f * 100 + '%'; b.lastChild.textContent = c > 0 ? Math.ceil(c) : ''; b.classList.toggle('dry', P.mp < SKILLS[k].mp); });
    $('#dash s').style.height = clamp(P.dcdT / P.dcd, 0, 1) * 100 + '%'; const e = G.bossE, B = $('#boss'); B.hidden = !e || e.dead; if (e && !e.dead) { B.children[0].textContent = e.D.n; B.querySelector('b').style.width = Math.max(0, e.hp / e.hpM * 100) + '%'; }
  },
  banner(a, b) { const e = $('#banner'); e.innerHTML = ''; const s = document.createElement('small'), t = document.createElement('strong'); s.textContent = b; t.textContent = a; if (/puan|açıldı/.test(b)) e.append(t, s); else e.append(s, t); e.classList.remove('go'); void e.offsetWidth; e.classList.add('go'); },
  hint(t) { const e = $('#hint'); e.textContent = t; e.classList.remove('go'); void e.offsetWidth; e.classList.add('go'); },
  boon(ks, cb) { $('#cards').innerHTML = ks.map(k => `<button class="card" data-k="${k}">${img(BOONS[k].ic)}<div><h3>${BOONS[k].n}${bn(k) ? ` ${bn(k) + 1}` : ''}</h3><p>${BOONS[k].d}</p></div></button>`).join(''); $('#boon p').textContent = run.tower ? 'Düşene kadar seninle.' : 'Bu bölümün sonuna kadar seninle.'; this.show('boon'); const t0 = performance.now(); $$('.card').forEach(b => b.onclick = () => { if (performance.now() - t0 < 350) return; SND.play('up'); this.show(null); cb(b.dataset.k); }); },
  /* Sonsuz Kule */
  tower() {
    G.on = false; kuleCik(); SND.boss = false; const o = !!S.stars[0], k = S.kule; $('#tBest').textContent = S.kat ? S.kat + '. kat' : '–'; $('#tNo').hidden = o; $('#tRank2').hidden = !API;
    $('#tCont').hidden = !o || !k; if (k) $('#tCont').textContent = `Devam et: ${k.f}. kat`; const b = $('#tNew'); b.disabled = !o; b.classList.toggle('main', !k); delete b.dataset.ok; b.textContent = k ? 'Baştan başla' : 'Tırmanmaya başla';
    const T = $('#tDims'); if (!T.children.length) T.innerHTML = ACTS.map((a, i) => `<img src="${face(LEVELS[i * 5 + 4].boss)}" alt="${a.n}" title="${a.n}">`).join(''); this.show('tower');
  },
  towerEnd() {
    const rec = run.f > run.old, m = Math.floor(run.t / 60), s = String(Math.floor(run.t % 60)).padStart(2, '0'); $('#rT').textContent = `${run.f}. kat`; $('#rS').innerHTML = img('skull'); $('#rS').ariaLabel = '';
    $('#rD').innerHTML = [['En yüksek katın', S.kat + '. kat'], ['Öldürülen', run.kills], ['Süre', `${m}:${s}`], ['Ulaştığın seviye', S.lv]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
    $('#rN').textContent = rec ? 'Yeni rekor! Bu katı arkadaşların da sıralamada görecek.' : `${S.kat > run.f ? `Rekoruna ${S.kat - run.f} kat kaldı` : 'Rekorunu eşitledin'}. Normal moddaki ilerlemen olduğu gibi duruyor.`; $('#next').textContent = 'Yeniden tırman'; $('#rMap').textContent = 'Kule'; $('#rSk').hidden = true; kuleCik(); this.show('result');
  },
  result(win, st, first, staff) {
    $('#rMap').textContent = 'Harita'; $('#rSk').hidden = false;
    $('#rT').textContent = win ? 'Zafer' : 'Düştün'; $('#rS').innerHTML = win ? [1, 2, 3].map(i => `<img class="${i <= st ? '' : 'off'}" src="${icon('star')}" alt="">`).join('') : img('skull'); $('#rS').ariaLabel = win ? st + ' yıldız' : '';
    const m = Math.floor(run.t / 60), s = String(Math.floor(run.t % 60)).padStart(2, '0'); $('#rD').innerHTML = [['Öldürülen', run.kills], ['Süre', `${m}:${s}`], ['Tecrübe', Math.round(run.xp)], ['Seviye', run.lv0 < S.lv ? `${run.lv0} ’den ${S.lv}` : S.lv], ...(win ? [[run.best ? 'Yeni rekor' : 'Skor', fmt(run.score)], ['Toplam skor', fmt(total())]] : [])].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
    $('#rN').textContent = first && run.ch === 59 ? `Hiçliğin Efendisi yenildi ama ardında yeni diyarlar açıldı. Yeni asa: ${STAVES.hiclik.n}.` : staff && run.ch !== LAST ? `Yeni asa: ${STAVES[staff].n}. Yetenekler ekranından kuşanabilirsin.` : win && run.ch === LAST ? `${first ? `Yeni asa: ${STAVES.anka.n}. ` : ''}Anka küle döndü, bütün diyarlar kurtuldu. Şimdi hedef: her bölümde üç yıldız.` : !win ? 'Kazandığın tecrübe sende kaldı. Yeteneklerini güçlendirip yeniden dene.' : st < 3 ? 'Az hasar al ve hızlı bitir: üç yıldız senin.' : 'Kusursuz bir geçişti.';
    $('#next').textContent = win && run.ch < LAST ? 'Sonraki bölüm' : 'Yeniden oyna'; $('#rSk').innerHTML = `${img('star')}<span>Yetenekler${S.pts ? ` (${S.pts})` : ''}</span>`; $('#rSk').classList.toggle('glow', S.pts > 0); this.show('result');
  },
  pause() { if (!G.on || G.paused) return; saveTower(); $('#quit').textContent = run.tower ? 'Kaydet ve çık' : 'Bölümü bırak'; this.show('pause'); }
};
function sets() { $$('[data-set]').forEach(b => { b.setAttribute('aria-pressed', !!S.set[b.dataset.set]); b.lastElementChild.textContent = S.set[b.dataset.set] ? 'Açık' : 'Kapalı'; }); }

/* ---- düğmeler ---- */
document.addEventListener('click', e => {
  SND.start(); const b = e.target.closest('button'); if (!b || b.closest('#pad')) return; if (!b.disabled) SND.play('ui'); const d = b.dataset;
  if (d.set) { S.set[d.set] = S.set[d.set] ? 0 : 1; save(); SND.vol(); sets(); return; }
  if (d.l) { if (!UI.open(+d.l)) return SND.play('no'); if (UI.lvSel === +d.l) return startLevel(+d.l); UI.lvSel = +d.l; return UI.lvInfo(); }
  if (d.r) return NET.open(d.r); if (d.t) { UI.tab = d.t; return UI.draw(); } if (b.classList.contains('cell')) { UI.sel = d.k; return UI.draw(); }
  if (d.s) { const i = +d.s, j = S.slots.indexOf(UI.sel); if (j >= 0) S.slots[j] = S.slots[i]; S.slots[i] = UI.sel; save(); return UI.draw(); }
  switch (b.id) {
    case 'play': return UI.map(); case 'tRank': return NET.open('p', 'title'); case 'tRank2': return NET.open('k', 'tower'); case 'rBack': return NET.from === 'tower' ? UI.tower() : UI.title(); case 'tKule': return UI.tower(); case 'tBack': return UI.title(); case 'tCont': return startTower(true);
    case 'tNew': if (S.kule && !b.dataset.ok) { b.dataset.ok = 1; b.textContent = 'Emin misin? Tırmanışın silinir'; setTimeout(() => { if (b.dataset.ok) UI.cur === 'tower' && UI.tower(); }, 3000); return; } return startTower();
    case 'rSave': return NET.rename(); case 'tSet': case 'mSet': UI.setBack = UI.cur; return UI.show('settings'); case 'setBack': return UI.show(UI.setBack || 'title'); case 'mBack': return UI.title();
    case 'toSk': return UI.skills('map'); case 'rSk': return UI.skills('result'); case 'pSk': return UI.skills('pause'); case 'plus': return UI.skills('game'); case 'go': return startLevel(UI.lvSel);
    case 'skBack': save(); if (P && G.on) { calc(); UI.slots(); } if (UI.back === 'game') return UI.show(null); if (UI.back === 'map') return UI.map(UI.lvSel); if (UI.back === 'result') { const q = $('#rSk'); q.lastChild.textContent = 'Yetenekler' + (S.pts ? ` (${S.pts})` : ''); q.classList.toggle('glow', S.pts > 0); } return UI.show(UI.back);
    case 'up': { const o = UI.tab === 'sk' ? S.sk : S.pa, k = UI.sel; S.pts--; o[k] = (o[k] || 0) + 1; if (UI.tab === 'sk' && o[k] === 1) { const i = S.slots.indexOf(null); if (i >= 0) S.slots[i] = k; } save(); SND.play('up'); return UI.draw(); }
    case 'wield': S.staff = UI.sel; save(); return UI.draw();
    case 'respec': if (b.dataset.ok) { S.pts += Object.values(S.sk).reduce((a, c) => a + c, 0) - 1 + Object.values(S.pa).reduce((a, c) => a + c, 0); S.sk = { fire: 1 }; S.pa = {}; S.slots = ['fire', null, null, null]; save(); delete b.dataset.ok; b.textContent = 'Puanları sıfırla'; UI.draw(); } else { b.dataset.ok = 1; b.textContent = 'Emin misin?'; setTimeout(() => { delete b.dataset.ok; b.textContent = 'Puanları sıfırla'; }, 2500); } return;
    case 'pauseB': return UI.pause(); case 'cont': return UI.show(null); case 'quit': case 'rMap': if (run?.tower) { if (b.id === 'quit') saveTower(); return UI.tower(); } return UI.map(run ? Math.min(LAST, run.ch + (S.stars[run.ch] && b.id === 'rMap' ? 1 : 0)) : undefined);
    case 'next': return run.tower ? startTower() : startLevel($('#next').textContent === 'Sonraki bölüm' ? run.ch + 1 : run.ch);
  }
});

/* ---- dokunmatik ---- */
let stick = null; const SB = $('#base'), SK = $('#knob');
function resetStick() { stick = null; SB.hidden = true; I.mx = I.my = 0; }
const zone = $('#stick');
zone.addEventListener('pointerdown', e => { SND.start(); if (e.pointerType === 'mouse') { if (e.button === 0) I.atk = true; return; } if (stick) return; stick = { id: e.pointerId, x: e.clientX, y: e.clientY }; try { zone.setPointerCapture(e.pointerId); } catch { } SB.hidden = false; SB.style.left = e.clientX + 'px'; SB.style.top = e.clientY + 'px'; SK.style.transform = ''; });
zone.addEventListener('pointermove', e => { if (!stick || e.pointerId !== stick.id) return; let dx = e.clientX - stick.x, dy = e.clientY - stick.y; const d = Math.hypot(dx, dy), R = 46; if (d > R) { dx *= R / d; dy *= R / d; } I.mx = d < 7 ? 0 : dx / R; I.my = d < 7 ? 0 : dy / R; SK.style.transform = `translate(${dx}px,${dy}px)`; });
for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) zone.addEventListener(n, e => { if (stick && e.pointerId === stick.id) resetStick(); });
function hold(b, dn, mv, up) { let q = null; b.addEventListener('pointerdown', e => { SND.start(); e.preventDefault(); if (q) return; q = { id: e.pointerId, x: e.clientX, y: e.clientY }; try { b.setPointerCapture(e.pointerId); } catch { } b.classList.add('dn'); dn(); }); b.addEventListener('pointermove', e => { if (q && e.pointerId === q.id) mv?.(e.clientX - q.x, e.clientY - q.y); }); for (const n of ['pointerup', 'pointercancel']) b.addEventListener(n, e => { if (q && e.pointerId === q.id) { q = null; b.classList.remove('dn'); up?.(n === 'pointerup'); } }); }
hold($('#atk'), () => I.atk = true, (x, y) => I.aim = Math.hypot(x, y) > 16 ? Math.atan2(y, x) : null, () => { I.atk = false; I.aim = null; });
hold($('#dash'), () => { if (!G.paused) dash(); });
$$('.sk').forEach((b, i) => hold(b, () => { if (G.paused) return; if (!SKILLS[S.slots[i]]?.aim) cast(i); }, (x, y) => { const D = SKILLS[S.slots[i]], d = Math.hypot(x, y); if (!D?.aim || G.paused) return; I.skAim = d > 14 ? { ang: Math.atan2(y, x), d: clamp((d - 14) * 1.7, 10, 125), spot: D.aim === 'spot' } : null; }, ok => { if (ok && !G.paused && SKILLS[S.slots[i]]?.aim) cast(i, I.skAim ? { ...I.skAim } : null); I.skAim = null; }));

/* ---- klavye ve fare ---- */
const keys = {}; const mvk = () => { const h = (a, b) => (keys[a] || keys[b] ? 1 : 0); I.mx = h('KeyD', 'ArrowRight') - h('KeyA', 'ArrowLeft'); I.my = h('KeyS', 'ArrowDown') - h('KeyW', 'ArrowUp'); };
const mAim = e => { if (!P || !G.on) return; const r = cv.getBoundingClientRect(), s = r.width / V.w; I.mAng = Math.atan2(e.clientY / s - (P.y - 8 - cam.y), e.clientX / s - (P.x - cam.x)); I.mD = Math.min(125, Math.hypot(e.clientY / s - (P.y - cam.y), e.clientX / s - (P.x - cam.x))); if (I.atk) I.aim = I.mAng; };
addEventListener('pointermove', e => { if (e.pointerType === 'mouse') mAim(e); });
addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && e.target === zone) { mAim(e); I.aim = I.mAng ?? null; } });
addEventListener('pointerup', e => { if (e.pointerType === 'mouse') { I.atk = false; I.aim = null; } });
addEventListener('keydown', e => {
  if (e.repeat) return; if (e.code === 'Escape') { if (UI.cur === 'pause') UI.show(null); else UI.pause(); return; } if (!G.on || G.paused) return; keys[e.code] = 1; mvk();
  if (e.code === 'Space') { e.preventDefault(); dash(); } const m = /^Digit([1-4])$/.exec(e.code); if (m) cast(m[1] - 1, I.mAng !== undefined ? { ang: I.mAng, d: I.mD } : null); if (e.code.startsWith('Arrow')) e.preventDefault();
});
addEventListener('keyup', e => { if (keys[e.code]) { keys[e.code] = 0; mvk(); } });
for (const n of ['gesturestart', 'contextmenu', 'dblclick']) document.addEventListener(n, e => e.preventDefault());
document.addEventListener('touchmove', e => { if (!e.target.closest('.screen')) e.preventDefault(); }, { passive: false });
