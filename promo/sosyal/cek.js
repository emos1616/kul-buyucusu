// node promo/sosyal/cek.js kare <çıktı> [ad parçası]        → 4:5 kareler (PNG)
// node promo/sosyal/cek.js reels <çıktı> <film|hepsi>       → Reels videoları
// SET=../youtube/shorts.js node promo/sosyal/cek.js ...     → YouTube Shorts serisi
// node promo/sosyal/cek.js an <çıktı> <film> 0,1.5,3        → yalnızca bu anlar (JPG)
const { chromium } = require('playwright'), { spawn, execFileSync } = require('child_process'), fs = require('fs'), path = require('path'), http = require('http');
const [, , mod, OUTD, arg = '', arg2] = process.argv, W = path.join(__dirname, '../../www'); fs.mkdirSync(OUTD, { recursive: true });
const ty = { '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => fs.readFile(W + (q.url === '/' ? '/index.html' : q.url), (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': q.url === '/' ? 'text/html' : ty[path.extname(q.url)] || 'application/octet-stream' }); r.end(d); })).listen(0);
// reklamın yardımcıları (FILM'e kadar) + buradaki sahneler
const ad = fs.readFileSync(path.join(__dirname, '../scenes.js'), 'utf8'), KOD = ad.slice(0, ad.indexOf('const FILM = [')) + fs.readFileSync(path.join(__dirname, 'sahneler.js'), 'utf8') + (process.env.SET ? '\n' + fs.readFileSync(path.join(__dirname, process.env.SET), 'utf8') : '');
(async () => {
  const b = await chromium.launch(), url = `http://localhost:${srv.address().port}/`, menu = process.env.SET ? await require('../youtube/menuler.js')(b, url) : null;
  const open = async () => { const p = await b.newPage({ viewport: { width: 270, height: 480 } }); p.on('pageerror', e => { console.log('HATA', e.stack); process.exitCode = 1; }); await p.addInitScript(() => { window.requestAnimationFrame = () => 0; }); await p.route('**/*workers.dev/**', r => r.abort()); await p.goto(url); await p.evaluate(async () => { await document.fonts.load('40px Pix', 'aA'); await document.fonts.load('40px Pix', 'İğŞ'); window.SND_PLAY = SND.play; }); await p.addScriptTag({ content: KOD }); if (menu) await p.evaluate(m => menuYukle(m), menu); return p; };
  const P = await Promise.all([0, 1, 2, 3].map(open));
  if (mod === 'kare') {
    const L = (await P[0].evaluate(() => KARE.map(k => k.ad))).map((a, i) => [a, i]).filter(x => x[0].includes(arg));
    await Promise.all(P.map(async p => { for (let j; (j = L.shift());) { const f = path.join(OUTD, j[0] + '.png'); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, Buffer.from(await p.evaluate(i => kareCek(i), j[1]), 'base64')); } }));
  } else if (mod === 'an') {
    const film = await P[0].evaluate(a => filmSec(a), arg); for (const p of P.slice(1)) await p.evaluate(a => filmSec(a), arg); const q = arg2 ? arg2.split(',').map(Number) : film.reduce((a, l) => (a.t += l, a.L.push(+(a.t - l * .35).toFixed(2)), a), { t: 0, L: [] }).L; // boşsa her sahneden bir an
    await Promise.all(P.map(async p => { for (let t; (t = q.shift()) !== undefined;) { let a = 0, i = 0; while (i < film.length - 1 && t >= a + film[i] - 1e-6) a += film[i++]; const [d] = await p.evaluate(([i, n]) => grab(i, 0, n, true), [i, Math.round((t - a) * 60) + 1]); fs.writeFileSync(path.join(OUTD, `${arg}-${t.toFixed(2).padStart(5, '0')}.jpg`), Buffer.from(d, 'base64')); } }));
  } else for (const F of arg === 'hepsi' ? await P[0].evaluate(() => Object.keys(FILMLER)) : arg.split(',')) {
    const T = path.join(OUTD, '.ara-' + F); fs.mkdirSync(T, { recursive: true }); let film; for (const p of P) film = await p.evaluate(a => filmSec(a), F); const q = film.map((l, i) => [i, l]).sort((x, y) => y[1] - x[1]), cues = [];
    await Promise.all(P.map(async p => { for (let j; (j = q.shift());) {
      const [i, l] = j, n = Math.round(l * 60), ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', '60', '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'fast', '-crf', '21', '-pix_fmt', 'yuv420p', '-threads', '2', `${T}/s${i}.mp4`], { stdio: ['pipe', 'inherit', 'inherit'] }), done = new Promise(r => ff.on('close', r));
      for (let f = 0; f < n; f += 10) for (const d of await p.evaluate(([i, f]) => grab(i, f, 10), [i, f])) if (!ff.stdin.write(Buffer.from(d, 'base64'))) await new Promise(r => ff.stdin.once('drain', r)); ff.stdin.end(); await done; cues.push(...await p.evaluate(() => CUES)); } }));
    fs.writeFileSync(`${T}/a.pcm`, Buffer.from(await P[0].evaluate(c => sound(c), cues), 'base64')); fs.writeFileSync(`${T}/l.txt`, film.map((_, i) => `file 's${i}.mp4'`).join('\n'));
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', `${T}/l.txt`, '-f', 's16le', '-ar', '44100', '-ac', '2', '-i', `${T}/a.pcm`, '-c:v', 'copy', '-af', 'loudnorm=I=-14:TP=-1.5', '-ar', '44100', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', path.join(OUTD, F + '.mp4')]); console.log(F, 'bitti');
  }
  await b.close(); srv.close();
})();
