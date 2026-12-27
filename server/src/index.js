/* Kül Büyücüsü sıralaması. Kişisel bilgi tutulmaz: yalnızca takma ad, skor, seviye ve tarih.
   POST /skor  {k: gizli anahtar, n: ad, s: [en çok 120 bölüm skoru], l: seviye, kat: Sonsuz Kule rekoru, sezon}  → kendi sıran
   GET  /liste → puanda ve kulede ilk 100
   POST /sil   {id} + "x-admin" başlığı → uygunsuz kaydı siler (ADMIN gizli değişkeni tanımlıysa) */
import { DurableObject } from 'cloudflare:workers';

const H = { 'access-control-allow-origin': '*', 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' };
const out = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: H });
const tavan = b => 3600 + 250 * b; // bir bölümde alınabilecek en yüksek skor, oyundaki formülle aynı
const KABA = /(amk|aq$|orospu|orosbu|siktir|sikt|sikis|yarrak|yarak|pezevenk|gavat|amcik|ibne|kahpe|^pic$|^got$|fuck|shit|bitch|nigg|cunt|hitler|^nazi$)/;
const sade = s => s.toLocaleLowerCase('tr').replace(/ı/g, 'i').replace(/ş/g, 's').replace(/ç/g, 'c').replace(/ğ/g, 'g').replace(/ö/g, 'o').replace(/ü/g, 'u').replace(/0/g, 'o').replace(/1/g, 'i').replace(/3/g, 'e').replace(/[^a-z]/g, '');
const temizAd = n => String(n ?? '').normalize('NFC').replace(/[^\p{L}\p{N} _.-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 14).trim();
const ozet = async k => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(k)))].map(b => b.toString(16).padStart(2, '0')).join('');

const SEZON = 2; // artırılınca kule listesi bir kez sıfırlanır; oyundaki SEZON ile aynı olmalı

export class Tablo extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); this.sql = ctx.storage.sql; this.hiz = new Map();
    this.sql.exec('CREATE TABLE IF NOT EXISTS oyuncu (anahtar TEXT PRIMARY KEY, id TEXT UNIQUE, ad TEXT, puan INTEGER, seviye INTEGER, zaman INTEGER); CREATE INDEX IF NOT EXISTS sira ON oyuncu (puan DESC, zaman)');
    /* eski tabloya kule sütunları; var olan kayıtlar korunur */
    if (!this.sql.exec('SELECT name FROM pragma_table_info(?)', 'oyuncu').toArray().some(c => c.name === 'kat')) this.sql.exec('ALTER TABLE oyuncu ADD COLUMN kat INTEGER NOT NULL DEFAULT 0; ALTER TABLE oyuncu ADD COLUMN katzaman INTEGER NOT NULL DEFAULT 0');
    this.sql.exec('CREATE TABLE IF NOT EXISTS ayar (ad TEXT PRIMARY KEY, deger INTEGER)');
    if ((this.sql.exec("SELECT deger FROM ayar WHERE ad = 'sezon'").toArray()[0]?.deger ?? 1) < SEZON) { this.sql.exec('UPDATE oyuncu SET kat = 0, katzaman = 0'); this.sql.exec("INSERT OR REPLACE INTO ayar VALUES ('sezon', ?)", SEZON); }
    this.sql.exec('CREATE INDEX IF NOT EXISTS kule ON oyuncu (kat DESC, katzaman)');
  }
  /* adres başına sınır; IP yalnızca bellekte, kısa süre tutulur */
  sinir(ne, ip, en, sure) {
    const t = Date.now(), k = ne + ip, h = this.hiz.get(k); if (this.hiz.size > 5000) for (const [a, b] of this.hiz) if (b.bitis < t) this.hiz.delete(a);
    if (!h || h.bitis < t) { this.hiz.set(k, { n: 1, bitis: t + sure }); return true; } return ++h.n <= en;
  }
  async skor(d, ip) {
    if (!this.sinir('s', ip, 40, 60e3)) return [{ hata: 'Çok sık denedin, biraz bekle.' }, 429];
    if (typeof d?.k !== 'string' || !/^[0-9a-f]{32}$/.test(d.k) || !Array.isArray(d.s) || d.s.length < 15 || d.s.length > 120) return [{ hata: 'Geçersiz istek' }, 400];
    let puan = 0; for (let i = 0; i < d.s.length; i++) { const v = d.s[i]; if (!Number.isInteger(v) || v < 0 || v > tavan(i) || (v && i && !d.s[i - 1])) return [{ hata: 'Geçersiz skor' }, 400]; puan += v; }
    const kat = d.sezon === SEZON ? d.kat ?? 0 : 0; /* eski sürümün rekorları sayılmaz */ if (!Number.isInteger(kat) || kat < 0 || kat > 500) return [{ hata: 'Geçersiz kat' }, 400];
    const ad = temizAd(d.n), sv = Math.min(100, Math.max(1, Math.trunc(+d.l) || 1)); if (ad.length < 2) return [{ hata: 'Ad en az 2 harf olmalı.' }, 400]; if (KABA.test(sade(ad))) return [{ hata: 'Bu ad kullanılamaz.' }, 400];
    const a = await ozet(d.k), t = Date.now(); let r = this.sql.exec('SELECT * FROM oyuncu WHERE anahtar = ?', a).toArray()[0];
    if (r) this.sql.exec('UPDATE oyuncu SET ad = ?, seviye = ?, zaman = CASE WHEN ? > puan THEN ? ELSE zaman END, puan = MAX(puan, ?), katzaman = CASE WHEN ? > kat THEN ? ELSE katzaman END, kat = MAX(kat, ?) WHERE anahtar = ?', ad, sv, puan, t, puan, kat, t, kat, a);
    else { if (!puan) return [{ hata: 'Önce bir bölüm geç.' }, 400]; if (!this.sinir('y', ip, 20, 36e5)) return [{ hata: 'Çok sık denedin, biraz bekle.' }, 429]; this.sql.exec('INSERT INTO oyuncu (anahtar, id, ad, puan, seviye, zaman, kat, katzaman) VALUES (?, ?, ?, ?, ?, ?, ?, ?)', a, crypto.randomUUID().slice(0, 13), ad, puan, sv, t, kat, t); }
    r = this.sql.exec('SELECT * FROM oyuncu WHERE anahtar = ?', a).toArray()[0];
    const sira = this.sql.exec('SELECT COUNT(*) AS n FROM oyuncu WHERE puan > ? OR (puan = ? AND zaman < ?)', r.puan, r.puan, r.zaman).one().n + 1;
    const ksira = r.kat ? this.sql.exec('SELECT COUNT(*) AS n FROM oyuncu WHERE kat > ? OR (kat = ? AND katzaman < ?)', r.kat, r.kat, r.katzaman).one().n + 1 : 0;
    return [{ id: r.id, n: r.ad, p: r.puan, l: r.seviye, sira, k: r.kat, ksira }, 200];
  }
  liste() { return { toplam: this.sql.exec('SELECT COUNT(*) AS n FROM oyuncu').one().n, liste: this.sql.exec('SELECT id, ad AS n, puan AS p, seviye AS l FROM oyuncu ORDER BY puan DESC, zaman LIMIT 100').toArray(), kule: this.sql.exec('SELECT id, ad AS n, kat AS k, seviye AS l FROM oyuncu WHERE kat > 0 ORDER BY kat DESC, katzaman LIMIT 100').toArray() }; }
  sil(id) { return { silinen: this.sql.exec('DELETE FROM oyuncu WHERE id = ?', String(id)).rowsWritten > 0 }; }
}

export default {
  async fetch(q, env) {
    if (q.method === 'OPTIONS') return new Response(null, { headers: { ...H, 'access-control-allow-headers': 'content-type,x-admin', 'access-control-allow-methods': 'GET,POST' } });
    const yol = new URL(q.url).pathname, T = env.TABLO.get(env.TABLO.idFromName('v1'));
    try {
      if (q.method === 'GET' && yol === '/liste') return out(await T.liste());
      if (q.method === 'GET' && yol === '/') return out({ durum: 'Kül Büyücüsü sıralaması çalışıyor' });
      if (q.method === 'POST') {
        const m = await q.text(); if (m.length > 2000) return out({ hata: 'Geçersiz istek' }, 413); let d; try { d = JSON.parse(m); } catch { return out({ hata: 'Geçersiz istek' }, 400); }
        if (yol === '/skor') return out(...await T.skor(d, q.headers.get('cf-connecting-ip') || '-'));
        if (yol === '/sil' && env.ADMIN && q.headers.get('x-admin') === env.ADMIN) return out(await T.sil(d?.id));
      }
      return out({ hata: 'Yok' }, 404);
    } catch (e) { console.error(e); return out({ hata: 'Sunucu hatası' }, 500); }
  }
};
