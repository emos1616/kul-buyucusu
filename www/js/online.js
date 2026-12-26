'use strict';
/* Online sıralama. API boşsa sıralama düğmesi görünmez, oyun aynen çalışır. */
let API = 'https://kul-siralama.doodlecizim.workers.dev';
const scoreOf = (n, stars, t, taken, hp) => Math.round(1000 + 250 * n + stars * 300 + Math.max(0, 240 - t) * 5 + clamp(1 - taken / hp, 0, 1) * 500);
/* skordan önce kazanılmış yıldızlar da sayılır */
const chScore = n => S.stars[n] ? S.sc?.[n] || 1000 + 250 * n + S.stars[n] * 300 : 0;
const total = () => LEVELS.reduce((a, _, i) => a + chScore(i), 0), fmt = n => n.toLocaleString('tr-TR');
const NET = {
  me: null, d: null, busy: false, tab: 'p',
  id() {
    if (this.d) return this.d; try { this.d = JSON.parse(localStorage.getItem('kulbuyucusu_kimlik')); } catch { }
    if (!this.d?.k) { const b = crypto.getRandomValues(new Uint8Array(16)); this.d = { k: [...b].map(v => v.toString(16).padStart(2, '0')).join(''), n: 'Büyücü ' + (1000 + (b[0] << 8 | b[1]) % 9000), sent: 0 }; this.keep(); } return this.d;
  },
  keep() { try { localStorage.setItem('kulbuyucusu_kimlik', JSON.stringify(this.d)); } catch { } },
  async call(p, body) { const c = new AbortController(), t = setTimeout(() => c.abort(), 9000); try { const r = await fetch(API + p, body ? { method: 'POST', body: JSON.stringify(body), signal: c.signal } : { signal: c.signal }), j = await r.json(); if (!r.ok) throw Object.assign(new Error(j.hata || 'Hata'), { server: true }); return j; } finally { clearTimeout(t); } },
  async send(name) { const d = this.id(), p = total(), kat = S.kat || 0; const r = await this.call('/skor', { k: d.k, n: name || d.n, s: LEVELS.map((_, i) => chScore(i)), l: (ANA || S).lv, kat, sezon: SEZON }); this.me = r; d.n = r.n; d.sent = p; d.kat = kat; d.sezon = SEZON; this.keep(); return r; },
  /* skor arttıysa sessizce gönder; internet yoksa sonra yeniden denenir */
  sync() { if (!API || !total() || (total() <= this.id().sent && (S.kat || 0) <= (this.d.sezon === SEZON && this.d.kat || 0)) || this.busy) return; this.busy = true; this.send().then(() => true, () => false).then(ok => { this.busy = false; if (ok) this.sync(); /* bu arada yeni rekor geldiyse */ }); },
  async open(tab, from) {
    if (tab) this.tab = tab; if (from) this.from = from; const K = this.tab === 'k', no = this.no = (this.no || 0) + 1; UI.show('rank'); $$('#rTabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.r === this.tab)); const L = $('#rList'), M = $('#rMe'), msg = t => { const p = document.createElement('p'); p.className = 'mut'; p.textContent = t; L.replaceChildren(p); }; msg('Yükleniyor...'); this.card();
    let e1 = null; if (total()) await this.send().catch(e => { e1 = e; }); if (no !== this.no) return; this.card(e1?.server ? e1.message : '');
    try { const j = await this.call('/liste'); if (UI.cur !== 'rank' || no !== this.no) return; const { toplam } = j, liste = K ? j.kule || [] : j.liste; $('#rCount').textContent = toplam ? `${fmt(toplam)} oyuncu` : '';
      if (!liste.length) return msg(K ? 'Kuleye henüz kimse tırmanmadı. İlk sen ol!' : 'Henüz kimse yok. İlk sen ol!');
      L.replaceChildren(...liste.map((r, i) => { const e = document.createElement('div'); e.className = 'row' + (r.id === this.me?.id ? ' me' : '') + (i < 3 ? ' top' : ''); for (const [k, v] of [['b', i + 1], ['span', r.n], ['i', 'Sv. ' + r.l], ['strong', K ? r.k + '. kat' : fmt(r.p)]]) { const c = document.createElement(k); c.textContent = v; e.append(c); } return e; }));
    } catch { if (UI.cur === 'rank' && no === this.no) msg('Sıralamaya ulaşılamadı. İnternetini kontrol edip yeniden dene. Skorun kaybolmaz.'); }
  },
  card(err) { const K = this.tab === 'k'; $('#rWhat').textContent = K ? 'En yüksek katın' : 'Toplam skorun'; $('#rMe').hidden = !total(); $('#rNo').hidden = !!total(); $('#rName').value = this.id().n; $('#rPos').textContent = (K ? this.me?.ksira : this.me?.sira) ? (K ? this.me.ksira : this.me.sira) + '.' : '–'; $('#rPts').textContent = K ? (S.kat ? S.kat + '. kat' : '–') : fmt(Math.max(total(), this.me?.p || 0)); $('#rErr').textContent = err || ''; },
  async rename() { const v = $('#rName').value.trim(); $('#rName').blur(); if (v === this.id().n) return; const b = $('#rSave'); b.disabled = true; try { await this.send(v); b.disabled = false; this.open(); } catch (e) { $('#rErr').textContent = e.server ? e.message : 'Kaydedilemedi, internetini kontrol et.'; b.disabled = false; } }
};
addEventListener('online', () => NET.sync());
