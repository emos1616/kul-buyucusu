// Oyunun gerçek ekranlarını çeker; videolarda telefon çerçevesinde görünür. cek.js çağırır.
module.exports = async (b, url) => {
  const p = await b.newPage({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 3 }), R = {}; p.on('pageerror', e => { console.log('HATA', e.stack); process.exitCode = 1; });
  const L = ['Yıldız Tozu', 'Sen', 'Gece Kuşu', 'Bay Kıvılcım', 'Taş Kafa', 'Mor Şapka', 'Uykucu'].map((n, i) => ({ id: 'x' + i, n, p: [1402600, 1338200, 1190400, 902700, 610300, 388900, 190500][i], l: [83, 81, 76, 70, 58, 49, 37][i] })), K = L.map((r, i) => ({ ...r, k: [41, 38, 33, 27, 21, 16, 12][i] }));
  await p.route('**/*workers.dev/**', r => r.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*' }, contentType: 'application/json', body: JSON.stringify(r.request().url().endsWith('liste') ? { toplam: 7, liste: L, kule: K } : { id: 'x1', n: 'Sen', p: 1338200, l: 81, sira: 2, k: 38, ksira: 2 }) }));
  await p.goto(url); await p.evaluate(() => document.fonts.load('40px Pix', 'İğŞ')); await p.waitForTimeout(500); const al = async (n, o) => { await p.waitForTimeout(350); R[n] = 'data:image/png;base64,' + (await p.screenshot(o)).toString('base64'); };
  await al('baslik');
  await p.evaluate(() => { S.lv = 81; S.pts = 6; S.kat = 38; for (let i = 0; i < 97; i++) S.stars[i] = i % 4 ? 3 : 2; Object.keys(SKILLS).forEach(k => S.sk[k] = 5); Object.keys(PASSIVES).forEach((k, i) => S.pa[k] = i < 4 ? 8 - i : 5); S.slots = ['meteor', 'vortex', 'frost', 'beam']; S.staff = 'ay'; UI.map(97); }); await al('harita');
  for (const [t, s] of [['sk', 'meteor'], ['pa', 'heat'], ['st', 'ay']]) { await p.evaluate(([t, s]) => { UI.tab = t; UI.sel = s; UI.skills('map'); $('#skills').scrollTop = 0; }, [t, s]); await al('sekme-' + t); }
  await p.evaluate(() => { delete S.stars[4]; UI.tower(); }); await al('kule');
  await p.evaluate(() => NET.open('p', 'title')); await p.waitForTimeout(500); await al('siralama'); await p.evaluate(() => NET.open('k', 'title')); await p.waitForTimeout(500); await al('siralama-kule');
  await p.evaluate(() => { startLevel(12); $('#banner').style.display = 'none'; UI.boon(['orbit', 'wrath', 'boom'], () => { }); }); await al('lutuf');
  // yalnızca düğmeler, arkası saydam
  await p.evaluate(() => { UI.show(null); G.paused = false; }); await p.waitForTimeout(200); await p.evaluate(() => { window.requestAnimationFrame = () => 0; $('#banner').style.display = $('#hint').style.display = 'none'; UI.hud(); $('#base').hidden = false; $('#base').style.cssText += ';left:70px;top:500px'; }); await p.addStyleTag({ content: 'html,body{background:transparent!important}canvas{visibility:hidden}' }); await al('hud', { omitBackground: true });
  R.yer = await p.evaluate(() => Object.fromEntries([['atk', '#atk'], ['dash', '#dash'], ['base', '#base'], ['sk1', '.rb.sk'], ['lv', '#lv'], ['plus', '#plus']].map(([k, s]) => { const r = $(s).getBoundingClientRect(); return [k, [(r.x + r.width / 2) * 3, (r.y + r.height / 2) * 3, r.width * 1.5]]; })));
  await p.close(); return R;
};
