'use strict';
/* Piksel art motoru: bütün görseller burada kodla çizilir, dış dosya yoktur. */
const TAU = Math.PI * 2;
const hx = c => '#' + c.toString(16).padStart(6, '0');
const mix = (a, b, t) => {
  const f = s => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
  return (f(16) << 16) | (f(8) << 8) | f(0);
};
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

class Pix {
  constructor(w, h, oy = 0) { this.w = w; this.h = h; this.oy = oy; /* üstte boşluk */ this.d = new Int32Array(w * h).fill(-1); }
  g(x, y) { return x < 0 || y < 0 || x >= this.w || y >= this.h ? -1 : this.d[y * this.w + x]; }
  p(x, y, c) { x = Math.round(x); y = Math.round(y) + this.oy; if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = c; return this; }
  r(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.p(x + i, y + j, c); return this; }
  e(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++)
      if (((x - cx) / (rx + .2)) ** 2 + ((y - cy) / (ry + .2)) ** 2 <= 1) this.p(x, y, c);
    return this;
  }
  l(x0, y0, x1, y1, c, t = 1) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) { const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n); this.r(x, y, t, t, c); }
    return this;
  }
  poly(a, c) {
    for (let y = -this.oy; y < this.h - this.oy; y++) for (let x = 0; x < this.w; x++) {
      let ins = false; const px = x + .01, py = y + .01;
      for (let i = 0, j = a.length - 2; i < a.length; j = i, i += 2)
        if ((a[i + 1] > py) !== (a[j + 1] > py) && px < (a[j] - a[i]) * (py - a[i + 1]) / (a[j + 1] - a[i + 1]) + a[i]) ins = !ins;
      if (ins) this.p(x, y, c);
    }
    return this;
  }
  /* parçayı ayrı gölgeleyip üstüne koyar: hacim hissi buradan gelir */
  part(fn, hi = .22, lo = .3) {
    const q = new Pix(this.w, this.h, this.oy); fn(q); const o = q.d.slice(), W = this.w;
    for (let y = 0; y < this.h; y++) for (let x = 0; x < W; x++) {
      const c = o[y * W + x]; if (c < 0) continue;
      const at = (i, j) => i < 0 || j < 0 || i >= W || j >= this.h ? -1 : o[j * W + i];
      let v = c;
      if (at(x, y + 1) < 0 || at(x + 1, y) < 0) v = mix(c, 0x120818, lo);
      else if (at(x, y - 1) < 0 || at(x - 1, y) < 0) v = mix(c, 0xfff2d8, hi);
      this.d[y * W + x] = v;
    }
    return this;
  }
  outline(c = 0x140b18) {
    const o = this.d.slice(), W = this.w;
    for (let y = 0; y < this.h; y++) for (let x = 0; x < W; x++) if (o[y * W + x] < 0)
      if ((x && o[y * W + x - 1] >= 0) || (x < W - 1 && o[y * W + x + 1] >= 0) || (y && o[(y - 1) * W + x] >= 0) || (y < this.h - 1 && o[(y + 1) * W + x] >= 0)) this.d[y * W + x] = c;
    return this;
  }
  cv() {
    const c = mk(this.w, this.h), x = c.getContext('2d'), im = x.createImageData(this.w, this.h);
    this.d.forEach((v, i) => { if (v >= 0) { im.data[i * 4] = v >> 16; im.data[i * 4 + 1] = v >> 8 & 255; im.data[i * 4 + 2] = v & 255; im.data[i * 4 + 3] = 255; } });
    x.putImageData(im, 0, 0); return c;
  }
}
const flipX = c => { const o = mk(c.width, c.height), x = o.getContext('2d'); x.translate(c.width, 0); x.scale(-1, 1); x.drawImage(c, 0, 0); return o; };
const tint = (c, col) => { const o = mk(c.width, c.height), x = o.getContext('2d'); x.drawImage(c, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, c.width, c.height); return o; };

/* ---- karakterler: draw(p, s, pose)  s: adım salınımı -1..1, pose: 0 yürü 1 hazırlan 2 vur ---- */
const ART = {
  mage: { w: 26, h: 32, draw(p, s, po) {
    const b = Math.abs(s) > .5 ? 1 : 0, R = 0x34458f, D = 0x232c66, G = 0xe9b44c;
    p.r(9 + s * 2, 28, 4, 2, 0x4a2f2a).r(14 - s * 2, 28, 4, 2, 0x4a2f2a);
    p.part(q => q.poly([9, 15 + b, 17, 15 + b, 21 + s, 29, 5 + s, 29], R));
    p.poly([12, 17 + b, 15, 17 + b, 17 + s, 29, 11 + s, 29], D);
    p.r(6 + s, 27, 14, 1, G).r(9, 21 + b, 9, 1, G).p(13, 21 + b, 0xfff0b0);
    p.part(q => q.e(9, 18 + b, 2, 3, 0x4256ad)).part(q => q.e(18, 18 + b + (po ? -1 : 0), 2, 3, 0x4256ad));
    p.r(18, 20 + b, 2, 2, 0xf0c39a);
    p.part(q => q.e(13, 12 + b, 4, 3.4, 0xf0c39a));
    p.part(q => q.poly([9, 13 + b, 18, 13 + b, 17, 18 + b, 14, 22 + b, 11, 18 + b], 0xe9e4f0));
    p.r(13, 13 + b, 5, 1, 0xffffff).p(14, 11 + b, 0x221430).p(17, 11 + b, 0x221430).p(16, 12 + b, 0xd99a72);
    p.part(q => q.poly([8, 10 + b, 18, 10 + b, 13, 1 + b, 7 - s, 2 + b, 10, 4 + b], R));
    p.part(q => q.e(13, 9 + b, 8, 1.6, 0x4256ad));
    p.r(9, 8 + b, 9, 1, G).r(14, 7 + b, 2, 2, 0xffe9a0);
    p.p(6 - s, 2 + b, G);
  } },
  skel: { w: 24, h: 26, draw(p, s, po) {
    const B = 0xe3dac4, b = Math.abs(s) > .5 ? 1 : 0;
    p.r(9 + s * 2, 19, 2, 5, B).r(13 - s * 2, 19, 2, 5, B).r(9 + s * 2, 23, 3, 1, B).r(13 - s * 2, 23, 3, 1, B);
    p.r(9, 18 + b, 6, 2, 0xb8a98c).r(11, 11 + b, 2, 8, B);
    for (let i = 0; i < 3; i++) p.r(8, 12 + b + i * 2, 8, 1, B);
    p.part(q => q.e(12, 6 + b, 4.6, 4, B).r(9, 9 + b, 6, 2, B));
    p.r(11, 5 + b, 2, 2, 0x2a1520).r(14, 5 + b, 2, 2, 0x2a1520).p(12, 6 + b, 0xff5a3c).p(15, 6 + b, 0xff5a3c).r(10, 10 + b, 5, 1, 0x5a4a50);
    p.part(q => q.e(7, 15 + b, 3, 3.6, 0x7a4b33)).p(7, 15 + b, 0xd9a441);
    const S = 0xaebccb;
    if (po === 1) p.l(16, 12, 18, 9, B, 1).l(17, 9, 11, 1, S, 2); else if (po === 2) p.l(16, 13, 18, 14, B).l(18, 15, 23, 18, S, 2);
    else p.l(16, 13 + b, 18, 15 + b, B).l(18, 15 + b, 21, 6 + b, S, 2);
  } },
  archer: { w: 24, h: 26, draw(p, s, po) {
    const B = 0xd9d3c0, b = Math.abs(s) > .5 ? 1 : 0, C = 0x5a2f4e;
    p.r(9 + s * 2, 19, 2, 5, B).r(13 - s * 2, 19, 2, 5, B);
    p.part(q => q.poly([8, 11 + b, 16, 11 + b, 17, 21, 6, 21], C)).r(8, 17 + b, 8, 1, 0xc98b3a);
    p.part(q => q.poly([6, 11 + b, 8, 3 + b, 13, 1 + b, 17, 5 + b, 17, 11 + b], C));
    p.e(13, 7 + b, 3, 3, 0x1c0e1a).p(13, 7 + b, 0x7cff9a).p(15, 7 + b, 0x7cff9a);
    const x = 18; p.l(x, 6 + b, x + 3, 11 + b, 0x9a6238, 1).l(x + 3, 11 + b, x + 3, 14 + b, 0x9a6238, 1).l(x + 3, 14 + b, x, 19 + b, 0x9a6238, 1);
    const pull = po === 1 ? 13 : 18; p.l(x, 6 + b, pull, 12 + b, 0xd8d0c0).l(pull, 12 + b, x, 19 + b, 0xd8d0c0);
    if (po === 1) p.l(13, 12 + b, 22, 12 + b, 0xffe9a0);
    p.r(15, 12 + b, 3, 1, B);
  } },
  bat: { w: 26, h: 18, draw(p, s) {
    const C = 0x6b3a6e, u = s * 5;
    p.part(q => q.poly([12, 8, 6, 5 - u, 1, 7 - u, 3, 10 - u * .4, 6, 10, 8, 12, 12, 12], C)).part(q => q.poly([13, 8, 19, 5 - u, 25, 7 - u, 22, 10 - u * .4, 19, 10, 17, 12, 13, 12], C));
    p.part(q => q.e(12.5, 9, 3.4, 4, 0x8a4a80).r(9, 3, 2, 3, 0x8a4a80).r(14, 3, 2, 3, 0x8a4a80));
    p.r(11, 8, 1, 2, 0xffe14a).r(14, 8, 1, 2, 0xffe14a).p(12, 11, 0xffffff).p(14, 11, 0xffffff);
  } },
  ghoul: { w: 30, h: 30, draw(p, s, po) {
    const C = 0x7f9a6a, b = Math.abs(s) > .5 ? 1 : 0, h = po === 1 ? -9 : po === 2 ? 4 : 0;
    p.part(q => q.r(9 + s * 2, 22, 5, 6, 0x4a3a44)).part(q => q.r(16 - s * 2, 22, 5, 6, 0x4a3a44));
    p.part(q => q.e(15, 16 + b, 8, 8, C)); p.part(q => q.poly([8, 18 + b, 22, 18 + b, 21, 25, 9, 25], 0x5c4350));
    p.e(16, 17 + b, 3, 2.4, 0xa9b98a).l(12, 13 + b, 15, 14 + b, 0x5d7350).p(18, 14 + b, 0x5d7350);
    p.part(q => q.e(18, 8 + b, 5, 4.6, C)); p.r(17, 7 + b, 2, 2, 0xfff3a0).r(21, 7 + b, 2, 2, 0xfff3a0).p(18, 8 + b, 0x40101a).p(22, 8 + b, 0x40101a).r(17, 11 + b, 5, 1, 0x3a1822).p(18, 11 + b, 0xffffff).p(21, 11 + b, 0xffffff);
    p.part(q => q.e(7, 17 + b + h, 3, 5, C)).part(q => q.e(24, 17 + b + h, 3, 5, C));
    p.r(22, 21 + b + h, 5, 2, 0xd9d3c0).r(5, 21 + b + h, 5, 2, 0xd9d3c0);
  } },
  shroom: { w: 24, h: 24, draw(p, s, po) {
    const b = Math.abs(s) > .5 ? 1 : 0, q0 = po === 1 ? 1.5 : 0;
    p.r(8 + s, 21, 3, 2, 0xb9a78a).r(13 - s, 21, 3, 2, 0xb9a78a);
    p.part(q => q.e(12, 16 + b, 4.5, 5, 0xe8d9b8)); p.r(12, 15 + b, 1, 3, 0x2a1520).r(15, 15 + b, 1, 3, 0x2a1520).r(13, 19 + b, 2, 1, 0x8a4a50);
    p.part(q => q.e(12, 8 + b, 10 + q0, 6, 0xc2386b).r(0, 12 + b, 24, 6, -1));
    p.e(7, 7 + b, 1.6, 1.6, 0xffd9c0).e(14, 5 + b, 2, 1.6, 0xffd9c0).e(19, 9 + b, 1.2, 1, 0xffd9c0).r(3, 11 + b, 18, 1, 0x7a1f4a);
  } },
  spider: { w: 28, h: 20, draw(p, s, po) {
    const C = 0x3f4a78, L = 0x2c3458;
    for (let i = 0; i < 4; i++) { const k = (i % 2 ? s : -s) * 2, x = 8 + i * 3.6; p.l(x + 1, 11, x - 5 + i * 2 + k, 6 - (po ? 2 : 0), L).l(x - 5 + i * 2 + k, 6, x - 7 + i * 3 + k, 17, L); }
    p.part(q => q.e(9, 10, 6, 5.4, C)); p.r(7, 7, 2, 5, 0xe0533d).r(9, 9, 2, 1, 0xe0533d).r(5, 9, 2, 1, 0xe0533d);
    p.part(q => q.e(18, 11, 4, 3.6, 0x55629a)); p.p(19, 9, 0xff6a5a).p(21, 9, 0xff6a5a).p(20, 11, 0xffb0a0).p(18, 11, 0xffb0a0).r(21, 13, 1, 3, 0xe8e0d0).r(18, 14, 1, 2, 0xe8e0d0);
  } },
  shaman: { w: 26, h: 28, draw(p, s, po) {
    const b = Math.abs(s) > .5 ? 1 : 0, y = po ? -3 : 0;
    p.part(q => q.poly([8, 12 + b, 17, 12 + b, 20 + s, 26, 5 + s, 26], 0x2f6a58)).r(6 + s, 24, 13, 1, 0xb7d15a);
    p.part(q => q.e(12, 9 + b, 5, 5, 0xc9a36a)); p.r(10, 7 + b, 2, 3, 0x2b1a20).r(14, 7 + b, 2, 3, 0x2b1a20).p(11, 8 + b, 0xb6ff5a).p(15, 8 + b, 0xb6ff5a).r(10, 12 + b, 6, 1, 0x5a3a2a);
    p.l(8, 5 + b, 5, 1 + b, 0xe6dcc6, 1).l(5, 1 + b, 7, 0 + b, 0xe6dcc6).l(16, 5 + b, 19, 1 + b, 0xe6dcc6).l(19, 1 + b, 17, 0 + b, 0xe6dcc6);
    p.l(22, 7 + y, 22, 25 + y, 0x7a5236, 1); p.part(q => q.e(22, 5 + y, 2, 2, 0xb6ff5a)); p.r(19, 15 + b + y, 4, 2, 0xc9a36a);
  } },
  slime: { w: 24, h: 20, draw(p, s, po) {
    const k = po === 1 ? 2 : s;
    p.part(q => q.e(12, 12 + k, 9 + k, 7 - k, 0x4fb89a).r(0, 18, 24, 4, -1)); p.e(12, 14 + k, 5, 3, 0x2f7f78).e(8, 8 + k, 2, 1.2, 0xc8ffe6);
    p.r(12, 11 + k, 2, 3, 0x12302e).r(17, 11 + k, 2, 3, 0x12302e).p(12, 11 + k, 0xffffff).p(17, 11 + k, 0xffffff);
  } },
  imp: { w: 26, h: 24, draw(p, s, po) {
    const C = 0xd4483a, b = s * 1.5;
    p.part(q => q.poly([10, 11 + b, 2, 4 - s * 3, 0, 12 - s * 3, 5, 12, 8, 16], 0x7a2338)).part(q => q.poly([15, 11 + b, 23, 4 - s * 3, 25, 12 - s * 3, 20, 12, 17, 16], 0x7a2338));
    p.part(q => q.e(13, 14 + b, 4, 5, C)).r(10, 19 + b, 2, 3, C).r(15, 19 + b, 2, 3, C);
    p.part(q => q.e(13, 8 + b, 4.6, 4, C)); p.l(9, 5 + b, 7, 1 + b, 0xf0d9b0).l(17, 5 + b, 19, 1 + b, 0xf0d9b0);
    p.r(11, 7 + b, 2, 2, 0xffe14a).r(15, 7 + b, 2, 2, 0xffe14a).r(12, 10 + b, 4, 1, 0x4a101a);
    if (po === 1) p.part(q => q.e(20, 7 + b, 3, 3, 0xffa030)).e(20, 7 + b, 1, 1, 0xfff3b0);
  } },
  hound: { w: 30, h: 22, draw(p, s, po) {
    const C = 0x4a3038, y = po === 1 ? 2 : 0;
    p.part(q => q.r(6 + s * 3, 15, 3, 6, C).r(18 - s * 3, 15, 3, 6, C)).part(q => q.r(10 - s * 3, 15, 3, 6, C).r(21 + s * 3, 15, 2, 6, C));
    p.part(q => q.e(13, 12 + y, 9, 4.6, C)).l(4, 10 + y, 1, 5 + s, C, 2);
    for (let i = 0; i < 6; i++) p.l(6 + i * 3, 8 + y, 5 + i * 3 - s, 4 + y - (i % 2), i % 2 ? 0xffb03a : 0xff6a2a, 1);
    p.part(q => q.e(23, 9 + y, 4, 3.6, C).r(25, 9 + y, 5, 3, C).r(21, 3 + y, 2, 4, C)); p.r(24, 8 + y, 2, 1, 0xffe14a).r(26, 12 + y, 4, 1, 0xff7a3a).p(27, 11 + y, 0xffffff).p(29, 11 + y, 0xffffff);
    p.l(9, 12 + y, 12, 14 + y, 0xff6a2a).l(15, 11 + y, 17, 13 + y, 0xff6a2a);
  } },
  golem: { w: 36, h: 34, draw(p, s, po) {
    const C = 0x5d4a52, F = 0xff7a2a, b = Math.abs(s) > .5 ? 1 : 0, h = po === 1 ? -12 : po === 2 ? 5 : 0;
    p.part(q => q.r(9 + s * 2, 25, 7, 8, C)).part(q => q.r(20 - s * 2, 25, 7, 8, C));
    p.part(q => q.poly([7, 12 + b, 12, 7 + b, 25, 7 + b, 29, 12 + b, 26, 27, 10, 27], C));
    p.l(13, 13 + b, 18, 18 + b, F).l(18, 18 + b, 23, 14 + b, F).l(18, 18 + b, 17, 24 + b, F).e(18, 18 + b, 2, 2, 0xffd06a);
    p.part(q => q.e(20, 7 + b, 5, 4, 0x6d5862)); p.r(18, 7 + b, 2, 1, 0xffd06a).r(22, 7 + b, 2, 1, 0xffd06a);
    p.part(q => q.e(5, 18 + b + h, 4, 7, 0x6d5862)).part(q => q.e(31, 18 + b + h, 4, 7, 0x6d5862)); p.l(4, 14 + b + h, 6, 19 + b + h, F).l(31, 14 + b + h, 30, 20 + b + h, F);
  } },
  knight: { w: 28, h: 30, draw(p, s, po) {
    const C = 0x45465e, b = Math.abs(s) > .5 ? 1 : 0;
    p.part(q => q.poly([7, 12 + b, 13, 11 + b, 9 + s, 27, 3 + s, 26], 0x8f2338));
    p.part(q => q.r(9 + s * 2, 21, 4, 7, C)).part(q => q.r(15 - s * 2, 21, 4, 7, C));
    p.part(q => q.poly([8, 12 + b, 19, 12 + b, 18, 22 + b, 9, 22 + b], 0x565873)).r(9, 20 + b, 9, 1, 0xd9a441);
    p.part(q => q.e(8, 13 + b, 3, 2.6, 0x6c6f8f)).part(q => q.e(19, 13 + b, 3, 2.6, 0x6c6f8f));
    p.part(q => q.e(14, 7 + b, 4.6, 4.6, 0x565873)); p.r(13, 7 + b, 6, 1, 0x140b18).p(15, 7 + b, 0xff5030).p(17, 7 + b, 0xff5030);
    p.l(11, 3 + b, 9, 0, 0x8f2338, 2).l(17, 3 + b, 20, 0, 0x8f2338, 1);
    const S = 0xc7cfdd;
    if (po === 1) p.l(20, 13, 10, 0, S, 2); else if (po === 2) p.l(20, 16, 27, 20, S, 2); else p.l(21, 17 + b, 25, 4 + b, S, 2).r(19, 17 + b, 5, 1, 0xd9a441);
  } },
  bone: { w: 54, h: 56, draw(p, s, po) {
    const B = 0xe6dcc4, b = Math.abs(s) > .5 ? 1 : 0, h = po === 1 ? -10 : po === 2 ? 5 : 0;
    p.part(q => q.poly([14, 22 + b, 40, 22 + b, 47 + s * 2, 53, 7 + s * 2, 53], 0x4b2450)); for (let i = 0; i < 7; i++) p.r(8 + s * 2 + i * 6, 51 + i % 2 * 2, 3, 3, 0x33163a);
    p.r(24, 24 + b, 5, 20, B); for (let i = 0; i < 4; i++) p.part(q => q.r(18 + (i > 2 ? 1 : 0), 26 + b + i * 4, 17, 2, B));
    p.poly([19, 42, 34, 42, 38, 54, 15, 54], 0x6c3570); p.r(17, 41, 19, 2, 0xe0a83c);
    p.part(q => q.e(13, 24 + b, 6, 4.6, 0x7a7488)).part(q => q.e(41, 24 + b, 6, 4.6, 0x7a7488)); p.l(11, 21 + b, 9, 16 + b, B, 2).l(43, 21 + b, 45, 16 + b, B, 2);
    p.part(q => q.e(27, 14 + b, 9, 8, B).r(21, 19 + b, 13, 5, B));
    p.e(24, 14 + b, 2.4, 2.6, 0x241226).e(32, 14 + b, 2.4, 2.6, 0x241226).r(24, 14 + b, 2, 2, 0x67f0ff).r(32, 14 + b, 2, 2, 0x67f0ff).r(28, 17 + b, 1, 2, 0x241226);
    for (let i = 0; i < 6; i++) p.r(22 + i * 2, 21 + b, 1, 2, 0x6a5560);
    p.part(q => q.poly([17, 8 + b, 17, 0, 22, 4 + b, 27, -1, 32, 4 + b, 38, 0, 37, 8 + b], 0xe0a83c)); p.r(26, 4 + b, 3, 2, 0xe0533d);
    p.l(43, 27 + b, 47, 33 + b + h, B, 3).l(10, 27 + b, 6, 34 + b + h, B, 3);
    p.l(49, 10 + h, 49, 50 + h, 0x6b4a38, 2); p.part(q => q.e(49, 8 + h, 4, 4, 0x67f0ff)).r(48, 6 + h, 2, 2, 0xffffff);
  } },
  queen: { w: 72, h: 48, draw(p, s, po) {
    const L = 0x43305c, C = 0x5b3f78;
    for (let k = 0; k < 2; k++) for (let i = 0; i < 4; i++) { const d = (i + k) % 2 ? s * 3 : -s * 3, x = 30 + i * 5, kx = 8 + i * 17 + d, ky = 12 - (po === 1 ? 6 : 0) + k * 4; p.l(x, 28, kx, ky, L, 2).l(kx, ky, kx - 6 + i * 4 + d, 45 - k * 3, L, 2); }
    p.part(q => q.e(22, 23, 17, 15, C)); p.part(q => q.poly([14, 14, 22, 20, 30, 14, 25, 24, 30, 33, 22, 28, 14, 33, 19, 24], 0xc6e04e), .3, .4);
    p.e(12, 14, 3, 2, 0x8d6cab);
    p.part(q => q.e(46, 27, 9, 8, 0x6e4e8f)); p.part(q => q.e(56, 30, 7, 6, 0x6e4e8f));
    for (const [x, y, r] of [[55, 26, 1.4], [60, 27, 1.4], [57, 30, .8], [61, 31, .8], [52, 28, .8]]) p.e(x, y, r, r, 0xffd84a);
    p.l(58, 34, 57, 41, 0xf0e4d0, 2).l(62, 33, 63, 40, 0xf0e4d0, 2).r(57, 41, 1, 2, 0xc6e04e).r(63, 40, 1, 2, 0xc6e04e);
    p.part(q => q.poly([42, 20, 43, 11, 47, 17, 50, 9, 52, 18, 56, 14, 55, 23], 0xe0a83c));
  } },
  ash: { w: 68, h: 62, draw(p, s, po) {
    const C = 0x7d2430, b = Math.abs(s) > .5 ? 1 : 0, h = po === 1 ? -14 : po === 2 ? 6 : 0, F = 0xff8a2a, w = s * 3;
    p.part(q => q.poly([26, 26 + b, 10, 6 + w, 1, 14 + w, 3, 34 + w, 9, 28 + w, 13, 38, 19, 32, 26, 38], 0x3c1826)).part(q => q.poly([42, 26 + b, 58, 6 + w, 67, 14 + w, 65, 34 + w, 59, 28 + w, 55, 38, 49, 32, 42, 38], 0x3c1826));
    p.part(q => q.r(23 + s * 2, 45, 9, 15, 0x4c1a26)).part(q => q.r(37 - s * 2, 45, 9, 15, 0x4c1a26)); p.r(21 + s * 2, 58, 11, 3, 0x241018).r(37 - s * 2, 58, 11, 3, 0x241018);
    p.part(q => q.poly([18, 25 + b, 50, 25 + b, 44, 49, 24, 49], C)); p.l(28, 30 + b, 34, 35 + b, F, 2).l(34, 35 + b, 40, 30 + b, F, 2).l(34, 36 + b, 34, 46, F, 2).e(34, 35 + b, 3, 3, 0xffe08a);
    p.r(24, 47, 21, 3, 0xe0a83c);
    p.part(q => q.e(17, 27 + b, 7, 5.6, 0x3a3348)).part(q => q.e(51, 27 + b, 7, 5.6, 0x3a3348)); for (const x of [13, 19, 47, 53]) p.l(x, 23 + b, x, 18 + b, 0xe6dcc4, 2);
    p.part(q => q.e(34, 16 + b, 8, 8, C)); p.part(q => q.l(27, 11 + b, 21, 8 + b, 0x2a1a24, 3).l(21, 8 + b, 20, 0, 0x2a1a24, 3)).part(q => q.l(40, 11 + b, 46, 8 + b, 0x2a1a24, 3).l(46, 8 + b, 47, 0, 0x2a1a24, 3));
    p.r(29, 15 + b, 4, 2, 0xffe08a).r(36, 15 + b, 4, 2, 0xffe08a).r(30, 20 + b, 9, 2, 0x240c14); for (let i = 0; i < 4; i++) p.p(31 + i * 2, 20 + b, 0xffffff);
    for (let i = 0; i < 5; i++) p.l(30 + i * 2, 8 + b, 30 + i * 2 + s, 3 + b - i % 2 * 3, i % 2 ? 0xffd06a : F, 1);
    p.part(q => q.l(14, 31 + b, 10, 42 + h, C, 6)).part(q => q.l(51, 31 + b, 56, 40 + h, C, 6)); p.l(61, 16 + h, 58, 56 + h, 0x3a2a34, 2); p.part(q => q.poly([56, 20 + h, 58, 8 + h, 67, 4 + h, 66, 20 + h, 60, 24 + h], 0xb8bccb)); p.r(58, 14 + h, 1, 8, F);
  } }
};
const SPR = {};
function bakeSprites() {
  for (const k in ART) {
    let c0; Object.defineProperty(SPR, k, { enumerable: true, get: () => c0 ||= bake1(k) });
  }
}
/* her canavar ilk gerektiğinde çizilir, açılış hızlı kalır */
function bake1(k) {
  {
    const a = ART[k], fr = [], add = (s, po) => { const p = new Pix(a.w, a.h + (a.pad || 0), a.pad); a.draw(p, s, po); const c = p.outline().cv(), f = flipX(c); fr.push([c, f, tint(c, '#fff'), tint(f, '#fff'), tint(c, '#8fe4ff'), tint(f, '#8fe4ff')]); };
    add(0, 0); add(1, 0); add(0, 0); add(-1, 0); add(0, 1); add(0, 2);
    return { w: a.w, h: a.h + (a.pad || 0), f: fr };
  }
}
/* asa: 32 yöne önceden çizilir */
const STAFFCOL = { cirak: [0x8a5a38, 0x6fe8ff], kemik: [0xe3dac4, 0xb98cff], diken: [0x4f7a3c, 0xc6f04e], kul: [0x3a2a34, 0xff8a2a] };
const STAFF = {};
function bakeStaffs() {
  for (const k in STAFFCOL) {
    const [w, o] = STAFFCOL[k]; STAFF[k] = [];
    for (let i = 0; i < 32; i++) {
      const a = i / 32 * Math.PI * 2, p = new Pix(44, 44), c = Math.cos(a), s = Math.sin(a), X = t => 22 + c * t, Y = t => 22 + s * t;
      p.l(X(-8), Y(-8), X(11), Y(11), w, 2);
      const n = [-s, c]; p.l(X(10) + n[0] * 3, Y(10) + n[1] * 3, X(15) + n[0] * 3, Y(15) + n[1] * 3, w, 1).l(X(10) - n[0] * 3, Y(10) - n[1] * 3, X(15) - n[0] * 3, Y(15) - n[1] * 3, w, 1);
      p.part(q => q.e(X(14), Y(14), 2.2, 2.2, o)); p.p(X(14) - 1, Y(14) - 1, 0xffffff);
      STAFF[k].push(p.outline().cv());
    }
  }
}

/* ---- simgeler 16x16 ---- */
const ICON = {
  bolt: p => p.l(3, 13, 10, 6, 0x9a6640, 2).part(q => q.e(11.5, 4.5, 3, 3, 0x6fe8ff)).p(10, 3, 0xffffff),
  dash: p => p.poly([1, 4, 6, 4, 10, 8, 6, 12, 1, 12, 5, 8], 0x6f86d8).poly([7, 4, 11, 4, 15, 8, 11, 12, 7, 12, 11, 8], 0xd6e2ff),
  fire: p => p.part(q => q.poly([8, 0, 13, 6, 14, 11, 11, 15, 5, 15, 2, 11, 4, 6, 6, 8], 0xf0562c)).poly([8, 6, 11, 10, 10, 14, 6, 14, 5, 10], 0xffb03a).e(8, 12, 1.4, 2, 0xfff0b0),
  frost: p => { for (const [a, b] of [[8, 1], [2, 4], [14, 4]]) p.l(a, b, 16 - a, 16 - b, 0xa6ecff, 1); p.e(8, 8, 2, 2, 0xffffff); for (const [x, y] of [[6, 3], [10, 3], [6, 13], [10, 13], [2, 7], [14, 7], [2, 10], [14, 10]]) p.p(x, y, 0x5cc4f0); return p; },
  chain: p => p.part(q => q.poly([9, 0, 3, 8, 7, 8, 5, 15, 13, 6, 9, 6, 12, 0], 0xffe14a)),
  shield: p => p.part(q => q.poly([2, 2, 8, 0, 14, 2, 13, 10, 8, 15, 3, 10], 0x4f8fe0)).poly([5, 4, 8, 3, 11, 4, 10, 9, 8, 12, 6, 9], 0xbfe4ff),
  whirl: p => { for (let i = 0; i < 60; i++) { const a = i / 60 * 11, r = 1 + i / 60 * 6.4; p.p(8 + Math.cos(a) * r, 8 + Math.sin(a) * r, i > 40 ? 0x57d6b4 : 0xc9ffe8); } return p; },
  vortex: p => { p.e(8, 8, 7, 7, 0x4a2c86).e(8, 8, 5, 5, 0x7c4bd0).e(8, 8, 3, 3, 0x1a0c2c); for (let i = 0; i < 6; i++) { const a = i * 1.05; p.l(8 + Math.cos(a) * 4, 8 + Math.sin(a) * 4, 8 + Math.cos(a + .6) * 7, 8 + Math.sin(a + .6) * 7, 0xd7b8ff); } return p; },
  meteor: p => p.l(15, 0, 8, 7, 0xffb03a, 2).l(12, 0, 6, 6, 0xf0562c, 2).l(15, 4, 9, 10, 0xf0562c, 2).part(q => q.e(6, 10, 4.6, 4.6, 0x74505a)).p(5, 9, 0xffb03a).p(7, 11, 0xffb03a).p(4, 11, 0xffb03a),
  beam: p => p.l(1, 13, 13, 1, 0xe05cc8, 4).l(2, 13, 13, 2, 0xffd0f6, 2).e(3, 12, 2.6, 2.6, 0xffffff),
  heart: p => p.part(q => q.poly([8, 15, 1, 8, 1, 4, 4, 1, 8, 4, 12, 1, 15, 4, 15, 8], 0xd8384a)).r(3, 4, 2, 2, 0xffb0b0),
  drop: p => p.part(q => q.poly([8, 0, 13, 8, 12, 13, 8, 15, 4, 13, 3, 8], 0x3f7fe0)).r(6, 9, 1, 3, 0xc6e4ff),
  eye: p => p.part(q => q.poly([0, 8, 5, 3, 11, 3, 16, 8, 11, 13, 5, 13], 0xefe6d6)).e(8, 8, 3, 3, 0xe0a030).r(8, 6, 1, 5, 0x1a0c1c),
  glass: p => p.r(3, 1, 10, 2, 0xc98b3a).r(3, 13, 10, 2, 0xc98b3a).poly([4, 3, 12, 3, 9, 8, 12, 13, 4, 13, 7, 8], 0xd6ecf5).poly([5, 5, 11, 5, 8, 8], 0xffc95a).r(5, 11, 6, 2, 0xffc95a),
  boot: p => p.part(q => q.poly([4, 2, 10, 2, 10, 9, 15, 11, 15, 14, 4, 14], 0x9a6640)).r(4, 13, 11, 1, 0x4a2f2a).r(4, 3, 6, 1, 0xffe0a0).l(0, 5, 2, 5, 0xd6ecf5).l(0, 9, 2, 9, 0xd6ecf5),
  fang: p => p.r(1, 3, 14, 3, 0xc03a56).part(q => q.poly([3, 5, 7, 5, 5, 13], 0xfff3e0)).part(q => q.poly([9, 5, 13, 5, 11, 13], 0xfff3e0)).e(5, 14, 1, 1, 0xd8384a),
  star: p => p.part(q => q.poly([8, 0, 10, 6, 16, 6, 11, 10, 13, 16, 8, 12, 3, 16, 5, 10, 0, 6, 6, 6], 0xffc95a)),
  orb: p => p.part(q => q.e(5, 5, 3.4, 3.4, 0xb98cff)).part(q => q.e(12, 11, 2.4, 2.4, 0x6fe8ff)).p(10, 3, 0xffffff).p(3, 12, 0xffffff).p(7, 14, 0xb98cff),
  skull: p => p.part(q => q.e(8, 6, 6, 5.4, 0xe6dcc4).r(5, 10, 7, 4, 0xe6dcc4)).r(4, 6, 3, 3, 0x2a1520).r(9, 6, 3, 3, 0x2a1520).r(6, 12, 1, 2, 0x2a1520).r(9, 12, 1, 2, 0x2a1520),
  fork: p => p.l(2, 13, 7, 8, 0x9a6640, 2).l(8, 7, 8, 1, 0x6fe8ff, 1).l(8, 7, 14, 7, 0x6fe8ff).l(8, 7, 13, 2, 0xffffff).e(8, 1, 1, 1, 0x6fe8ff).e(14, 7, 1, 1, 0x6fe8ff).e(13, 2, 1, 1, 0xffffff),
  pierce: p => p.l(1, 14, 13, 2, 0xb98cff, 1).poly([10, 1, 15, 1, 15, 6], 0xffffff).e(6, 9, 3.4, 3.4, 0x54365f).l(3, 12, 13, 2, 0xe2ccff),
  lock: p => p.l(5, 7, 5, 3, 0x9a8fa6, 1).l(5, 3, 10, 3, 0x9a8fa6).l(10, 3, 10, 7, 0x9a8fa6).part(q => q.r(3, 7, 10, 8, 0x776b88)).r(7, 9, 2, 4, 0x1c1020)
};
const icons = {};
const icon = k => icons[k] ||= (() => { const p = new Pix(18, 18), q = new Pix(16, 16); ICON[k](q); q.d.forEach((v, i) => { if (v >= 0) p.d[(Math.floor(i / 16) + 1) * 18 + i % 16 + 1] = v; }); return p.outline().cv().toDataURL(); })();

/* ---- ışık: kademeli, noktalı piksel hale ---- */
const lights = {};
function light(r, col) {
  const k = r + '_' + col; if (lights[k]) return lights[k];
  const c = mk(r * 2, r * 2), x = c.getContext('2d'), im = x.createImageData(r * 2, r * 2), R = col >> 16, G = col >> 8 & 255, B = col & 255, bay = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  for (let y = 0; y < r * 2; y++) for (let i = 0; i < r * 2; i++) {
    const d = Math.hypot(i - r + .5, y - r + .5) / r; if (d >= 1) continue;
    let v = (1 - d) ** 1.4 * 9; v = Math.floor(v + bay[(y & 3) * 4 + (i & 3)] / 16) / 9;
    const n = (y * r * 2 + i) * 4; im.data[n] = R; im.data[n + 1] = G; im.data[n + 2] = B; im.data[n + 3] = Math.min(1, v) * 255;
  }
  x.putImageData(im, 0, 0); return lights[k] = c;
}

/* ---- bölge renkleri ve oda çizimi ---- */
const THEME = [
  { floor: [0x574b66, 0x50445f, 0x5e526d], line: 0x3a3048, top: 0x2a2036, rim: 0x6d5f80, face: 0x4a3d5a, faceHi: 0x675878, pit: 0x120a1a, pitHi: 0x2a1c3a, amb: [124, 110, 148], lamp: 0xff9a4a, map: '#4a3d5a' },
  { floor: [0x3f5a4a, 0x3a5246, 0x46634e], line: 0x2b4038, top: 0x1c2c2c, rim: 0x5c7c50, face: 0x4c4438, faceHi: 0x6c614a, pit: 0x1f6a62, pitHi: 0x4fc0a0, amb: [112, 138, 134], lamp: 0x6fffc0, map: '#33513f' },
  { floor: [0x54393c, 0x4b3338, 0x5d4040], line: 0x2e1c22, top: 0x221218, rim: 0x7c4a48, face: 0x4e2c32, faceHi: 0x74413e, pit: 0xe0501c, pitHi: 0xffc04a, amb: [150, 112, 112], lamp: 0xff6a2a, map: '#6b2a2a' }
];
function bakeRoom(rm) {
  const T = THEME[rm.act], W = rm.w, H = rm.h, R = rng(rm.seed ^ 77), p = new Pix(W * 16, H * 16), at = (x, y) => x < 0 || y < 0 || x >= W || y >= H ? 1 : rm.t[y * W + x];
  const pick = a => a[Math.floor(R() * a.length)];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const X = x * 16, Y = y * 16, t = at(x, y);
    if (t === 1) {
      p.r(X, Y, 16, 16, T.top);
      for (let i = 0; i < 5; i++) p.p(X + R() * 15, Y + R() * 15, mix(T.top, T.rim, .25));
    } else if (t === 2) {
      p.r(X, Y, 16, 16, T.pit);
      for (let i = 0; i < 4; i++) p.r(X + Math.floor(R() * 12), Y + Math.floor(R() * 15), 3 + Math.floor(R() * 4), 1, mix(T.pit, T.pitHi, .35));
      if (at(x, y - 1) !== 2) { p.r(X, Y, 16, 5, mix(T.line, 0, .25)).r(X, Y, 16, 1, T.line); for (let i = 0; i < 4; i++) p.r(X + i * 4 + 1, Y + 1, 1, 3 + Math.floor(R() * 3), mix(T.line, 0, .5)); }
    } else {
      const c = pick(T.floor); p.r(X, Y, 16, 16, c);
      if (rm.act === 1) {
        for (let i = 0; i < 16; i++) p.p(X + R() * 15, Y + R() * 15, pick(T.floor));
        if (R() < .4) { const gx = X + 3 + Math.floor(R() * 10), gy = Y + 4 + Math.floor(R() * 9); p.l(gx, gy, gx - 1, gy - 3, 0x6f9a55).l(gx + 1, gy, gx + 1, gy - 4, 0x82ad5c).l(gx + 2, gy, gx + 4, gy - 2, 0x6f9a55); }
        if (R() < .09) { const gx = X + 8, gy = Y + 9; p.r(gx, gy, 1, 3, 0xe8d9b8).e(gx, gy - 1, 2, 1, 0x7fffd0); }
        if (R() < .12) p.part(q => 0).e(X + 8, Y + 8, 4, 2.4, 0x59705f).e(X + 7.5, Y + 7.5, 3, 1.4, 0x70886f);
      } else if (T.soft) T.deco(p, X, Y, R); else {
        const off = y % 2 * 8;
        p.r(X, Y + 15, 16, 1, T.line).r(X + (off + 7) % 16, Y, 1, 16, T.line).r(X, Y, 16, 1, mix(c, 0xffffff, .07));
        for (let i = 0; i < 5; i++) p.p(X + R() * 15, Y + R() * 14, mix(c, T.line, .5));
        if (R() < .14) { let cx = X + R() * 12, cy = Y + 2; for (let i = 0; i < 10; i++) { p.p(cx, cy, rm.act === 2 ? (i % 3 ? 0xff7a2a : 0xffc04a) : T.line); cx += Math.round(R() * 2 - 1); cy += 1; } }
        T.deco?.(p, X, Y, R);
        if (rm.act === 0 && R() < .05) p.r(X + 4, Y + 8, 6, 1, 0xcabfa8).r(X + 3, Y + 7, 2, 3, 0xcabfa8).r(X + 10, Y + 7, 2, 3, 0xcabfa8);
      }
      if (at(x, y - 1) === 1) for (let j = 0; j < 6; j++) for (let i = 0; i < 16; i++) if (j < 3 || (i + j) % 2) { const o = p.g(X + i, Y + j); p.p(X + i, Y + j, mix(o, 0x0a0410, .5 - j * .06)); }
      if (at(x - 1, y) === 1) for (let i = 0; i < 16; i++) for (let j = 0; j < 3; j++) p.p(X + j, Y + i, mix(p.g(X + j, Y + i), 0x0a0410, .3));
    }
  }
  /* duvar yüzleri ve kenar ışığı */
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (at(x, y) === 1) {
    const X = x * 16, Y = y * 16;
    if (y < H - 1 && at(x, y + 1) !== 1) {
      const y0 = Y - 8; p.r(X, y0, 16, 24, T.face);
      for (let r = 0; r < 4; r++) { const o = r % 2 * 5; for (let i = 0; i < 16; i++) p.p(X + i, y0 + r * 6 + 5, T.line); p.r(X + (o + 3) % 16, y0 + r * 6, 1, 6, T.line).r(X + (o + 11) % 16, y0 + r * 6, 1, 6, T.line); if (R() < .5) p.r(X + (o + 4) % 13, y0 + r * 6, 5, 1, T.faceHi); }
      p.r(X, y0, 16, 2, T.rim).r(X, y0 + 2, 16, 1, T.line).r(X, Y + 13, 16, 3, mix(T.face, 0, .45));
      if (rm.act === 1 || T.vine) for (let i = 0; i < 4; i++) p.r(X + Math.floor(R() * 16), y0, 1, 4 + Math.floor(R() * 12), pick(T.vine || [0x5f8a4c, 0x4c7444]));
    }
    const L = at(x - 1, y) !== 1, Rr = at(x + 1, y) !== 1, U = at(x, y - 1) !== 1;
    if (U && y) p.r(X, Y, 16, 2, T.rim); if (L && x) p.r(X, Y, 2, 16, mix(T.rim, T.top, .3)); if (Rr && x < W - 1) p.r(X + 14, Y, 2, 16, mix(T.rim, T.top, .3));
  }
  return p.cv();
}
const PROPS = {};
function bakeProps() {
  const mkp = (w, h, f) => { const p = new Pix(w, h); f(p); return p.outline().cv(); };
  PROPS.pillar = [
    mkp(20, 38, p => p.part(q => q.r(2, 30, 16, 7, 0x6a5c7c)).part(q => q.r(4, 8, 12, 23, 0x7d6f90)).r(7, 9, 1, 21, 0x5a4d6c).r(12, 9, 1, 21, 0x5a4d6c).part(q => q.r(2, 2, 16, 7, 0x8f80a4)).l(9, 14, 12, 20, 0x483c58)),
    mkp(20, 38, p => p.part(q => q.poly([4, 36, 7, 12, 13, 12, 17, 36], 0x5a4636)).l(8, 16, 7, 34, 0x3e3026).l(12, 18, 13, 34, 0x3e3026).part(q => q.e(9.5, 9, 8.6, 7, 0x4d7f52)).e(7, 6, 3, 2, 0x7cab5e).e(13, 10, 2, 1.4, 0x7cab5e)),
    mkp(20, 38, p => p.part(q => q.poly([3, 36, 5, 14, 9, 2, 12, 9, 16, 16, 17, 36], 0x4a2c36)).l(9, 10, 11, 20, 0xff7a2a).l(11, 20, 8, 32, 0xffb03a).l(13, 18, 14, 28, 0xff7a2a)), ...PILLARS2.map(f => mkp(20, 38, f))
  ];
  PROPS.torch = [0, 1, 2].map(f => mkp(9, 16, p => { p.r(3, 8, 3, 6, 0x6b4a38).r(2, 7, 5, 2, 0xb08040); p.poly([1, 7, 4 + f - 1, 0, 8, 7], 0xff7a2a).poly([3, 7, 4, 3, 6, 7], 0xffe08a); }));
  PROPS.portal = [0, 1, 2, 3].map(f => mkp(36, 42, p => { p.part(q => q.e(17.5, 21, 16, 19, 0x6a5c7c)); p.e(17.5, 21, 12, 15, 0x2c3aa0).e(17.5, 21, 9, 12, 0x4f8fe0).e(17.5, 21, 5, 8, 0xa6ecff); for (let i = 0; i < 9; i++) { const a = i * .7 + f * .4, r = 4 + i; p.p(17.5 + Math.cos(a) * r * .9, 21 + Math.sin(a) * r * 1.2, 0xffffff); } p.r(4, 37, 28, 4, 0x55486a); }));
  PROPS.orbHp = mkp(9, 9, p => p.part(q => q.e(4, 4, 3, 3, 0xe04052)).p(3, 3, 0xffffff));
  PROPS.orbMp = mkp(9, 9, p => p.part(q => q.e(4, 4, 3, 3, 0x4f8fe0)).p(3, 3, 0xffffff));
  PROPS.rock = mkp(30, 30, p => p.part(q => q.e(14, 14, 12, 12, 0x5a3a44)).l(8, 10, 14, 15, 0xff8a2a, 2).l(14, 15, 20, 11, 0xffc04a, 2).l(14, 15, 13, 23, 0xff8a2a, 2));
}
const DIGITS = ['111101101101111', '010110010010111', '111001111100111', '111001111001111', '101101111001001', '111100111001111', '111100111101111', '111001010010010', '111101111101111', '111101111001111'];
function drawNum(x, n, px, py, col, k = 1) {
  const s = String(n), w = s.length * 4 * k; px = Math.round(px - w / 2); py = Math.round(py);
  for (const [dx, dy, c] of [[-1, 0, '#1a0c1c'], [1, 0, '#1a0c1c'], [0, -1, '#1a0c1c'], [0, 1, '#1a0c1c'], [0, 0, col]]) {
    x.fillStyle = c;
    for (let i = 0; i < s.length; i++) { const d = DIGITS[+s[i]]; if (d) for (let j = 0; j < 15; j++) if (d[j] === '1') x.fillRect(px + dx + (i * 4 + j % 3) * k, py + dy + Math.floor(j / 3) * k, k, k); }
  }
}
