'use strict';
/* Bütün sesler WebAudio ile üretilir. */
const SND = {
  ac: null, sfx: null, mus: null, last: {}, step: 0, next: 0, act: 0, boss: false,
  start() {
    if (this.ac) { if (this.ac.state !== 'running') this.ac.resume().catch(() => { }); return; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    try { this.ac = new A(); } catch { return; }
    const a = this.ac, lim = a.createDynamicsCompressor(); lim.connect(a.destination);
    this.sfx = a.createGain(); this.mus = a.createGain(); this.sfx.connect(lim); this.mus.connect(lim); this.vol();
    const n = this.nb = a.createBuffer(1, a.sampleRate, a.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    a.resume().catch(() => { }); this.next = a.currentTime + .1; setInterval(() => this.seq(), 60);
  },
  vol() { if (!this.ac) return; this.sfx.gain.value = S.set.sfx ? .5 : 0; this.mus.gain.value = S.set.mus ? .2 : 0; },
  tone(f0, f1, t, type = 'square', v = .3, at = 0, out = this.sfx) {
    const a = this.ac, o = a.createOscillator(), g = a.createGain(), T = Math.max(a.currentTime, at || 0);
    o.type = type; o.frequency.setValueAtTime(f0, T); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), T + t);
    g.gain.setValueAtTime(v, T); g.gain.exponentialRampToValueAtTime(.001, T + t); o.connect(g).connect(out); o.start(T); o.stop(T + t + .02);
  },
  noise(t, f0, f1, v = .4, at = 0, out = this.sfx) {
    const a = this.ac, s = a.createBufferSource(), g = a.createGain(), f = a.createBiquadFilter(), T = Math.max(a.currentTime, at || 0);
    s.buffer = this.nb; f.type = 'lowpass'; f.frequency.setValueAtTime(f0, T); f.frequency.exponentialRampToValueAtTime(f1, T + t);
    g.gain.setValueAtTime(v, T); g.gain.exponentialRampToValueAtTime(.001, T + t); s.connect(f).connect(g).connect(out); s.start(T, Math.random() * .4); s.stop(T + t + .02);
  },
  play(k) {
    if (!this.ac || !S.set.sfx || this.ac.state !== 'running') return; const n = this.ac.currentTime; if (n - (this.last[k] || 0) < .045) return; this.last[k] = n;
    const T = (...a) => this.tone(...a), N = (...a) => this.noise(...a);
    ({
      bolt: () => T(760 + Math.random() * 80, 260, .1, 'square', .13), hit: () => { N(.06, 2600, 500, .22); T(220, 90, .06, 'square', .12); }, crit: () => { N(.1, 5000, 700, .3); T(500, 120, .1, 'sawtooth', .18); },
      kill: () => { N(.2, 1800, 120, .35); T(180, 45, .2, 'square', .18); }, hurt: () => { T(300, 70, .22, 'sawtooth', .35); N(.12, 1500, 300, .3); }, dash: () => N(.18, 5000, 400, .28),
      fire: () => { N(.25, 1200, 300, .35); T(240, 90, .2, 'sawtooth', .16); }, boom: () => { N(.5, 1400, 60, .7); T(110, 30, .4, 'sine', .6); }, frost: () => { [1400, 1800, 2300].forEach((f, i) => T(f, f * .7, .3, 'triangle', .16, n + i * .04)); N(.3, 8000, 2000, .16); },
      zap: () => { for (let i = 0; i < 4; i++) T(1500 - i * 200, 200, .07, 'sawtooth', .16, n + i * .035); }, shield: () => { T(260, 520, .3, 'triangle', .3); T(390, 780, .35, 'sine', .2); }, whirl: () => N(.16, 900, 2400, .2), vortex: () => { T(70, 160, .9, 'sawtooth', .2); N(.9, 200, 900, .25); },
      beam: () => { T(660, 700, 1.5, 'sawtooth', .08); T(990, 1040, 1.5, 'square', .05); }, orb: () => T(700, 1200, .1, 'triangle', .2), ui: () => T(520, 640, .06, 'square', .12), no: () => T(170, 120, .14, 'square', .16), tele: () => T(420, 480, .12, 'triangle', .1),
      up: () => [523, 659, 784, 1047].forEach((f, i) => T(f, f, .22, 'square', .16, n + i * .08)), win: () => [392, 523, 659, 784, 1047].forEach((f, i) => T(f, f, .35, 'triangle', .28, n + i * .12)), lose: () => [330, 262, 208, 165].forEach((f, i) => T(f, f * .97, .4, 'triangle', .28, n + i * .18)), door: () => { T(130, 390, .5, 'triangle', .3); N(.4, 300, 1800, .2); }, roar: () => { T(95, 40, .9, 'sawtooth', .5); N(.8, 700, 90, .5); }
    })[k]?.();
  },
  seq() {
    const a = this.ac; if (a.state !== 'running' || !S.set.mus) { this.next = a.currentTime + .1; return; }
    if (this.next < a.currentTime - .5) this.next = a.currentTime + .05;
    const roots = [[45, 45, 41, 43], [43, 46, 41, 38], [40, 41, 40, 38], [45, 40, 41, 40], [40, 41, 43, 41], [38, 45, 43, 41], [42, 42, 38, 45], [39, 39, 42, 37], [43, 38, 43, 45], [38, 46, 43, 45], [40, 48, 43, 47], [36, 37, 36, 42], [41, 40, 44, 43], [43, 44, 43, 37], [45, 47, 40, 42], [38, 41, 36, 45], [36, 36, 39, 41], [40, 43, 45, 38], [45, 41, 48, 43], [42, 48, 41, 47], [36, 43, 37, 41], [41, 45, 38, 48], [39, 38, 45, 44], [45, 48, 43, 50]][this.act], sc = [[0, 3, 7, 10, 12, 15], [0, 2, 7, 9, 12, 14], [0, 1, 7, 8, 12, 13], [0, 2, 3, 7, 14, 15], [0, 1, 4, 5, 7, 13], [0, 2, 5, 7, 9, 12], [0, 4, 7, 11, 12, 16], [0, 1, 3, 6, 10, 12], [0, 4, 7, 9, 12, 16], [0, 2, 3, 7, 8, 11], [0, 2, 3, 7, 10, 14], [0, 1, 6, 7, 11, 13], [0, 3, 6, 7, 12, 15], [0, 4, 6, 7, 11, 16], [0, 2, 4, 7, 9, 14], [0, 3, 5, 7, 10, 17], [0, 1, 5, 7, 12, 13], [0, 1, 4, 7, 8, 16], [0, 4, 7, 9, 11, 14], [0, 3, 6, 9, 12, 18], [0, 1, 3, 7, 10, 13], [0, 2, 6, 7, 11, 14], [0, 1, 3, 6, 8, 15], [0, 4, 7, 10, 12, 19]][this.act], live = G.on && !G.paused, spb = this.boss ? .125 : live ? .155 : .2;
    while (this.next < a.currentTime + .2) {
      const i = this.step++, bar = Math.floor(i / 16), root = roots[bar % 4], f = m => 440 * 2 ** ((m - 69) / 12), t = this.next, st = i % 16, M = this.mus;
      if (live ? st % 4 === 0 || (this.boss && st % 2 === 0) || st === 14 : st === 0) this.tone(f(root), f(root), live ? .22 : 1.6, 'triangle', .9, t, M);
      if (st === 0) for (const n of [12, 15 + (this.act === 1), 19]) this.tone(f(root + n), f(root + n), spb * 15, 'sine', .22, t, M);
      if ([0, 3, 6, 10, 12, 14].includes(st) && (bar % 8 < 6 || st < 8)) { const n = sc[(i * 7 + bar * 3) % 6]; this.tone(f(root + 24 + n), f(root + 24 + n), .28, 'square', .13, t, M); }
      if (live) { if (st % 8 === 0) this.tone(120, 38, .16, 'sine', 1, t, M); if (st % 8 === 4) this.noise(.12, 3500, 700, .4, t, M); if (this.boss && st % 2) this.noise(.03, 9000, 5000, .2, t, M); }
      this.next += spb;
    }
  }
};
const buzz = k => { try { const h = window.Capacitor?.Plugins?.Haptics; if (S.set.vib && h) h.impact({ style: k || 'LIGHT' }); } catch { } };
