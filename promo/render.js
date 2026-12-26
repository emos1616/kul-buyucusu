// node promo/render.js <geçici klasör>              → promo/kul-buyucusu-reklam.mp4
// node promo/render.js <geçici klasör> 0,1.5,3.05   → yalnızca bu anların kareleri
const { chromium } = require('playwright'), { spawn, execFileSync } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path'), http = require('http');
const W = path.join(__dirname, '../www'), TMP = process.argv[2], at = process.argv[3]; fs.mkdirSync(TMP, { recursive: true });
const ty = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => fs.readFile(W + (q.url === '/' ? '/index.html' : q.url), (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': ty[path.extname(q.url === '/' ? '.html' : q.url)] || (q.url === '/' ? 'text/html' : 'application/octet-stream') }); r.end(d); })).listen(0);
(async () => {
  const b = await chromium.launch(), url = `http://localhost:${srv.address().port}/`;
  const open = async () => { const p = await b.newPage({ viewport: { width: 270, height: 480 } }); p.on('pageerror', e => console.log('HATA', e.stack)); await p.addInitScript(() => { window.requestAnimationFrame = () => 0; }); await p.goto(url); await p.evaluate(async () => { await document.fonts.load('40px Pix', 'aA'); await document.fonts.load('40px Pix', 'İğŞ'); window.SND_PLAY = SND.play; }); await p.addScriptTag({ path: path.join(__dirname, 'scenes.js') }); return p; };
  const p0 = await open(), film = await p0.evaluate(() => FILM.map(s => s.len));
  if (at) {
    for (const t of at.split(',').map(Number)) { let a = 0, i = 0; while (i < film.length - 1 && t >= a + film[i] - 1e-6) a += film[i++]; const [d] = await p0.evaluate(([i, n]) => grab(i, 0, n, true), [i, Math.round((t - a) * 60) + 1]); fs.writeFileSync(path.join(TMP, `k${t.toFixed(2).padStart(5, '0')}.jpg`), Buffer.from(d, 'base64')); }
    await b.close(); srv.close(); return;
  }
  const q = film.map((l, i) => [i, l]).sort((x, y) => y[1] - x[1]), cues = [], N = Math.max(2, Math.min(4, os.cpus().length));
  await Promise.all(Array.from({ length: N }, async (_, w) => {
    const p = w ? await open() : p0;
    for (let j; (j = q.shift());) {
      const [i, l] = j, n = Math.round(l * 60), ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', '60', '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'fast', '-crf', '22', '-pix_fmt', 'yuv420p', '-threads', '2', `${TMP}/s${i}.mp4`], { stdio: ['pipe', 'inherit', 'inherit'] }), done = new Promise(r => ff.on('close', r));
      for (let f = 0; f < n; f += 10) for (const d of await p.evaluate(([i, f]) => grab(i, f, 10), [i, f])) if (!ff.stdin.write(Buffer.from(d, 'base64'))) await new Promise(r => ff.stdin.once('drain', r));
      ff.stdin.end(); await done; cues.push(...await p.evaluate(() => CUES));
    }
  }));
  fs.writeFileSync(`${TMP}/a.pcm`, Buffer.from(await p0.evaluate(c => sound(c), cues), 'base64')); await b.close(); srv.close();
  fs.writeFileSync(`${TMP}/l.txt`, film.map((_, i) => `file 's${i}.mp4'`).join('\n'));
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', `${TMP}/l.txt`, '-f', 's16le', '-ar', '44100', '-ac', '2', '-i', `${TMP}/a.pcm`, '-c:v', 'copy', '-af', 'loudnorm=I=-14:TP=-1.5', '-ar', '44100', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', path.join(__dirname, 'kul-buyucusu-reklam.mp4')]); console.log('bitti,', cues.length, 'ses olayı');
})();
