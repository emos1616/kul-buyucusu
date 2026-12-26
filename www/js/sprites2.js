'use strict';
/* 16-45. bölümlerin çizimleri: Donmuş Geçit, Kum Mezarlığı, Batık Tapınak, Kristal Madeni, Fırtına Kulesi, Hiçlik */
const bob = s => Math.abs(s) > .5 ? 1 : 0;
Object.assign(ART, {
  wolf: { w: 32, h: 23, draw(p, s, po) {
    const C = 0xb9d3e6, D = 0x7fa3c4, y = po === 1 ? 2 : 0;
    p.part(q => q.r(7 + s * 3, 15, 3, 7, D).r(19 - s * 3, 15, 3, 7, D)).part(q => q.r(11 - s * 3, 15, 3, 7, C).r(22 + s * 3, 15, 3, 7, C));
    p.part(q => q.poly([6, 9 + y, 0, 4 + s, 1, 11 + s, 7, 14 + y], C)); p.part(q => q.e(14, 12 + y, 9, 4.6, C)).r(8, 15 + y, 12, 2, 0xe8f4fb);
    for (let i = 0; i < 4; i++) p.poly([9 + i * 3, 9 + y, 11 + i * 3, 3 + y - i % 2 * 2, 13 + i * 3, 9 + y], 0x6fe0ff);
    p.part(q => q.e(24, 9 + y, 4, 4, C).r(26, 9 + y, 5, 3, C).poly([20, 7 + y, 22, 0 + y, 25, 6 + y], C)); p.r(25, 7 + y, 2, 1, 0x1a4a8a).r(30, 9 + y, 2, 1, 0x1c2a40).r(27, 12 + y, 4, 1, 0x3a5a80).p(28, 12 + y, 0xffffff).p(30, 12 + y, 0xffffff);
  } },
  yeti: { w: 36, h: 34, draw(p, s, po) {
    const C = 0xdfeaf2, D = 0xa9c0d6, b = bob(s), h = po === 1 ? -12 : po === 2 ? 5 : 0;
    p.part(q => q.r(10 + s * 2, 26, 7, 7, D)).part(q => q.r(20 - s * 2, 26, 7, 7, D));
    p.part(q => q.e(18, 17 + b, 11, 11, C)); p.e(19, 20 + b, 6, 6, 0xf6fbff); for (let i = 0; i < 6; i++) p.l(9 + i * 4, 25 + b, 8 + i * 4, 28 + b, C);
    p.part(q => q.e(20, 9 + b, 7, 6, C)); p.part(q => q.e(21, 10 + b, 4.6, 4, 0x5d7fa6)); p.r(18, 8 + b, 2, 2, 0xfff0a0).r(23, 8 + b, 2, 2, 0xfff0a0).r(18, 12 + b, 6, 1, 0x1c2a40).p(19, 12 + b, 0xffffff).p(22, 12 + b, 0xffffff);
    p.part(q => q.l(14, 5 + b, 11, 1 + b, 0x6b7f9a, 2)).part(q => q.l(26, 5 + b, 29, 1 + b, 0x6b7f9a, 2));
    p.part(q => q.e(5, 18 + b + h, 4, 8, C)).part(q => q.e(31, 18 + b + h, 4, 8, C)); p.r(3, 25 + b + h, 5, 2, 0x5d7fa6).r(29, 25 + b + h, 5, 2, 0x5d7fa6);
  } },
  mummy: { w: 26, h: 29, draw(p, s, po) {
    const C = 0xd9c49a, D = 0xa88d62, b = bob(s);
    p.part(q => q.r(8 + s * 2, 20, 4, 8, C)).part(q => q.r(14 - s * 2, 20, 4, 8, C)); p.part(q => q.poly([7, 11 + b, 19, 11 + b, 18, 22 + b, 8, 22 + b], C)); p.part(q => q.e(13, 7 + b, 5, 5, C));
    for (const y of [4, 9, 13, 16, 19]) p.l(8, y + b, 17, y + 1 + b, D); p.l(9, 24, 12, 25, D).l(15, 25, 18, 24, D);
    p.r(11, 6 + b, 8, 2, 0x2a1a14).r(12, 6 + b, 2, 2, 0x5affc0).r(16, 6 + b, 2, 2, 0x5affc0);
    const y = po === 1 ? 7 : po === 2 ? 17 : 13; p.part(q => q.l(17, 13 + b, 23, y + b, C, 3)).l(24, y + b, 25, y + 4 + b, C).part(q => q.l(7, 13 + b, 4, 18 + b, C, 3)); p.l(4, 20 + b, 2 - s, 26 + b, C);
  } },
  scorp: { w: 34, h: 26, draw(p, s, po) {
    const C = 0xb5622e, D = 0x7d3b20, t = po === 1 ? -2 : po === 2 ? 5 : 0;
    for (let i = 0; i < 4; i++) { const k = (i % 2 ? s : -s) * 1.6; p.l(11 + i * 3, 18, 8 + i * 4 + k, 24, D, 1); }
    p.part(q => q.l(8, 17, 3, 12, C, 4)).part(q => q.l(3, 12, 4, 5, C, 3)).part(q => q.l(4, 4, 11 + t, 2, C, 3)); p.l(13 + t, 3, 15 + t, 7, 0xb6ff5a, 2);
    p.part(q => q.e(14, 17, 8, 4.4, C)); for (let i = 0; i < 3; i++) p.r(10 + i * 4, 14, 1, 6, D);
    p.part(q => q.e(23, 17, 3.6, 3, C)); p.p(24, 15, 0xffe14a).p(26, 15, 0xffe14a);
    p.part(q => q.l(23, 19, 28, 21, C, 2).e(30, 20, 3, 2.4, C)).part(q => q.l(23, 14, 28, 12, C, 2).e(30, 11, 3, 2.4, C)); p.r(31, 20, 3, 1, 0x3a1810).r(31, 11, 3, 1, 0x3a1810);
  } },
  crab: { w: 34, h: 26, draw(p, s, po) {
    const C = 0xd2584a, D = 0x8a2f3a, h = po === 1 ? -5 : 0;
    for (let i = 0; i < 3; i++) { const k = (i % 2 ? s : -s) * 1.6; p.l(9 - i, 18, 4 + i * 3 + k, 25, D, 2).l(24 + i, 18, 21 + i * 4 + k, 25, D, 2); }
    p.part(q => q.e(17, 16, 11, 6.4, C)); p.part(q => q.poly([7, 14, 11, 7, 23, 7, 27, 14], 0x3f8f92)); for (let i = 0; i < 4; i++) p.e(11 + i * 4, 11 + i % 2, 1, 1, 0x9fe6d0); p.r(9, 18, 16, 1, 0xf0a080);
    p.l(14, 8, 13, 3, C).l(20, 8, 21, 3, C); p.e(13, 3, 1.5, 1.5, 0xffffff).e(21, 3, 1.5, 1.5, 0xffffff).p(14, 3, 0x140b18).p(22, 3, 0x140b18);
    p.part(q => q.e(4, 11 + h, 4, 4, C)).part(q => q.e(30, 11 + h, 4, 4, C)); p.poly([2, 6 + h, 6, 6 + h, 4, 11 + h], 0x140b18).poly([28, 6 + h, 32, 6 + h, 30, 11 + h], 0x140b18);
  } },
  siren: { w: 28, h: 31, draw(p, s, po) {
    const C = 0x4aa6a0, R = 0x2c4a86, b = bob(s), y = po ? -3 : 0;
    p.part(q => q.poly([9, 13 + b, 18, 13 + b, 21 + s, 29, 6 + s, 29], R)); p.poly([12, 14 + b, 15, 14 + b, 16 + s, 29, 11 + s, 29], 0x5f8fd0).r(6 + s, 27, 15, 1, 0xe9c46a);
    p.part(q => q.poly([13, 1 + b, 6, 5 + b, 8, 12 + b, 5, 15 + b, 10, 14 + b], 0x8a4fae)); p.part(q => q.e(14, 9 + b, 5, 5, C)); p.r(13, 7 + b, 2, 3, 0xfff6b0).r(17, 7 + b, 2, 3, 0xfff6b0).p(14, 8 + b, 0x140b18).p(18, 8 + b, 0x140b18).r(14, 12 + b, 4, 1, 0x1f4a50); p.l(10, 11 + b, 11, 13 + b, 0x2c6a70);
    p.l(23, 6 + y, 23, 28 + y, 0xe9c46a, 1).l(20, 3 + y, 20, 7 + y, 0xe9c46a).l(26, 3 + y, 26, 7 + y, 0xe9c46a).l(20, 7 + y, 26, 7 + y, 0xe9c46a).l(23, 1 + y, 23, 6 + y, 0xffffff); p.part(q => q.r(19, 16 + b + y, 4, 3, C));
  } },
  shard: { w: 28, h: 23, draw(p, s, po) {
    const g = po === 1 ? 3 : 0, cs = [0xb06cf0, 0x6fd0ff, 0xf08ad8, 0x8f7cff, 0x6fd0ff];
    p.r(8 + s * 2, 19, 3, 3, 0x4a3a5c).r(17 - s * 2, 19, 3, 3, 0x4a3a5c);
    for (let i = 0; i < 5; i++) { const x = 5 + i * 4, tx = 1 + i * 6; p.part(q => q.poly([x - 2, 15, tx, 5 - g + Math.abs(i - 2) * 2, x + 4, 15], cs[i]), .45, .2); }
    p.part(q => q.e(14, 16, 9, 4.6, 0x5c4a72)); p.part(q => q.e(22, 16, 4, 3.4, 0x7a6592)); p.r(22, 14, 2, 2, 0xffe9a0).p(23, 15, 0x140b18).p(26, 16, 0x140b18).r(22, 18, 3, 1, 0x2a1a34);
  } },
  miner: { w: 28, h: 28, draw(p, s, po) {
    const b = bob(s), K = 0x8fae7a;
    p.part(q => q.r(8 + s * 2, 20, 4, 7, 0x4a3b4e)).part(q => q.r(14 - s * 2, 20, 4, 7, 0x4a3b4e)); p.part(q => q.poly([7, 12 + b, 19, 12 + b, 19, 22 + b, 7, 22 + b], 0x8a5a3a)); p.r(7, 18 + b, 12, 1, 0x3a2430).r(12, 18 + b, 2, 1, 0xffd06a);
    p.part(q => q.e(13, 9 + b, 4.6, 4.4, K)); p.r(13, 8 + b, 2, 2, 0x1a0c1c).r(17, 8 + b, 1, 2, 0x1a0c1c).p(14, 8 + b, 0xff5a4a).r(13, 12 + b, 4, 1, 0x3a4a30);
    p.part(q => q.e(13, 5 + b, 6, 3, 0xe0a83c).r(0, 7 + b, 28, 4, -1)).r(6, 6 + b, 14, 1, 0xb0781c); p.part(q => q.e(18, 4 + b, 2, 2, 0xfff6c0));
    if (po === 1) p.part(q => q.l(19, 13, 22, 7, K, 2)).part(q => q.e(23, 4, 3.6, 3.6, 0x3a3448)).p(25, 0, 0xffb03a).p(26, 0, 0xfff0a0); else p.part(q => q.l(19, 14 + b, 22, 18 + b, K, 2)).l(23, 7 + b, 21, 23 + b, 0x7a5236, 1).l(18, 8 + b, 23, 5 + b, 0xb8c4d6, 1).l(23, 5 + b, 27, 9 + b, 0xb8c4d6, 1);
  } },
  harpy: { w: 34, h: 28, draw(p, s, po) {
    const C = 0x5f78c8, u = po === 1 ? -5 : s * 5;
    p.part(q => q.poly([14, 12, 7, 5 - u, 0, 6 - u, 2, 13 - u, 5, 13 - u * .5, 7, 17, 13, 17], C)).part(q => q.poly([19, 12, 26, 5 - u, 33, 6 - u, 31, 13 - u, 28, 13 - u * .5, 26, 17, 20, 17], C)); p.l(7, 6 - u, 13, 13, 0xc8d8ff).l(26, 6 - u, 20, 13, 0xc8d8ff);
    p.part(q => q.e(16.5, 16, 4, 5.4, 0xe8d6c0)); p.poly([12, 17, 21, 17, 19, 23, 14, 23], 0x7f97e0); p.l(14, 22, 13, 26, 0xe0a83c).l(19, 22, 20, 26, 0xe0a83c).r(12, 26, 3, 1, 0xe0a83c).r(19, 26, 3, 1, 0xe0a83c);
    p.part(q => q.poly([10, 6, 13, 1, 20, 1, 22, 5, 18, 5, 14, 11], 0xffe14a)); p.part(q => q.e(17, 8, 4, 3.8, 0xe8d6c0)); p.r(16, 7, 1, 2, 0x2a1a50).r(19, 7, 1, 2, 0x2a1a50).r(21, 9, 2, 1, 0xe0a83c).r(13, 3, 7, 2, 0xffe14a);
  } },
  volt: { w: 26, h: 31, draw(p, s, po) {
    const R = 0x4b3f8a, b = bob(s), y = po ? -4 : 0;
    p.part(q => q.poly([8, 13 + b, 17, 13 + b, 20 + s, 27, 16, 25, 13 + s, 30, 10, 25, 5 + s, 27], R)); p.l(13, 15 + b, 11, 19 + b, 0xffe14a).l(11, 19 + b, 14, 20 + b, 0xffe14a).l(14, 20 + b, 12, 25 + b, 0xffe14a);
    p.part(q => q.poly([5, 13 + b, 8, 4 + b, 13, 0 + b, 18, 5 + b, 19, 13 + b], 0x5f51a8)); p.e(14, 9 + b, 3.6, 3.6, 0x120a24).r(12, 8 + b, 2, 2, 0xbdf4ff).r(16, 8 + b, 2, 2, 0xbdf4ff);
    p.part(q => q.e(6, 17 + b + y, 2, 2.4, 0x8fd0ff)).part(q => q.e(20, 17 + b + y, 2, 2.4, 0x8fd0ff)); if (po) p.l(7, 12 + y, 13, 9 + y, 0xfffbe0).l(13, 9 + y, 14, 13 + y, 0xfffbe0).l(14, 13 + y, 20, 11 + y, 0xfffbe0);
  } },
  shade: { w: 28, h: 29, draw(p, s, po) {
    const C = 0x3a2458, w = s * 2;
    p.part(q => q.poly([7, 10, 19, 10, 22 + w, 22, 19, 21, 18 + w, 28, 14, 23, 10 + w, 28, 8, 22, 3 + w, 24], C), .35, .2); p.part(q => q.e(13, 8, 6, 6, 0x4c3074), .4, .2);
    p.poly([12, 6, 16, 8, 12, 9], 0xff6ae0).poly([19, 6, 16, 8, 19, 9], 0xff6ae0); for (let i = 0; i < 4; i++) p.p(12 + i * 2, 11, 0xffd0f4); p.l(9, 3, 6, 0, C, 2).l(17, 3, 20, 0, C, 2);
    const a = po === 1 ? [22, 4] : po === 2 ? [26, 17] : [23, 13]; p.part(q => q.l(18, 13, a[0] - 1, a[1], 0x4c3074, 2)); for (let i = -1; i < 2; i++) p.l(a[0], a[1] + 1, a[0] + 3, a[1] + 2 + i * 3, 0xe8c8ff);
  } },
  eye: { w: 30, h: 30, draw(p, s, po) {
    const t = s * 2, o = po === 1 ? 1 : 0;
    for (let i = 0; i < 5; i++) p.part(q => q.l(7 + i * 4, 18, 5 + i * 5 + (i % 2 ? t : -t), 28 - i % 2 * 2, 0x6a2f86, 2));
    p.part(q => q.e(15, 13, 10.5, 10, 0x8a46a8)); p.part(q => q.e(17, 13, 7.6, 7 + o, 0xf4e9f4)); p.e(19, 13, 4.4, 4.6, po === 1 ? 0xff4a6a : 0x49e0c0).e(20, 13, 1.8, 3.4, 0x140b18).r(18, 10, 2, 2, 0xffffff); p.l(11, 10, 13, 11, 0xe0607a).l(11, 16, 13, 15, 0xe0607a);
    for (const [x, y] of [[7, 5], [15, 2], [23, 5]]) p.part(q => q.l(x, y + 3, x + (x - 15) * .3, y - 1, 0x6a2f86, 2)); 
  } },
  /* patronlar */
  frostq: { w: 58, h: 62, draw(p, s, po) {
    const b = bob(s), h = po === 1 ? -10 : po === 2 ? 4 : 0, I = 0x9fe6ff, R = 0x3a66b0;
    for (const [x, t] of [[14, 6], [20, 1], [38, 1], [44, 6]]) p.part(q => q.poly([x - 4, 26 + b, x + (x < 29 ? -7 : 7), t + b, x + 4, 24 + b], I), .5, .2);
    p.part(q => q.poly([21, 25 + b, 37, 25 + b, 40, 38, 50 + s * 2, 59, 8 + s * 2, 59, 18, 38], R)); p.poly([26, 38, 32, 38, 37 + s, 59, 21 + s, 59], 0x9cc6ee); for (let i = 0; i < 7; i++) p.poly([9 + i * 6 + s, 59, 12 + i * 6 + s, 53, 15 + i * 6 + s, 59], 0xe8f8ff);
    p.r(20, 37, 18, 2, 0xe8f8ff); p.part(q => q.poly([14, 23 + b, 29, 27 + b, 44, 23 + b, 40, 31 + b, 18, 31 + b], 0xe8f4fb));
    p.part(q => q.poly([20, 8 + b, 38, 8 + b, 41, 32 + b, 36, 26 + b, 22, 26 + b, 17, 32 + b], 0xd4e4f4)); p.part(q => q.e(29, 16 + b, 7, 8, 0xa9c8e8));
    p.r(25, 15 + b, 3, 2, 0x1a3a8a).r(32, 15 + b, 3, 2, 0x1a3a8a).p(26, 15 + b, 0x8ff0ff).p(33, 15 + b, 0x8ff0ff).r(28, 21 + b, 4, 1, 0x3a4a90);
    p.part(q => q.poly([20, 11 + b, 19, 3 + b, 23, 7 + b, 25, 0 + b, 29, 6 + b, 33, 0 + b, 35, 7 + b, 39, 3 + b, 38, 11 + b], I), .5, .2); p.r(28, 7 + b, 3, 3, 0xffffff);
    p.part(q => q.l(17, 29 + b, 11, 38 + b, 0xa9c8e8, 3)).part(q => q.l(40, 29 + b, 47, 35 + b + h, 0xa9c8e8, 3)); p.l(50, 14 + h, 50, 56 + h, 0x5f7fb0, 2); p.part(q => q.poly([46, 14 + h, 51, 2 + h, 56, 14 + h, 51, 20 + h], I), .5, .2);
  } },
  pharaoh: { w: 58, h: 60, draw(p, s, po) {
    const b = bob(s), h = po === 1 ? -11 : po === 2 ? 5 : 0, G = 0xe6b23c, B = 0x2f6fb8, K = 0xcdb68a;
    p.part(q => q.r(21 + s * 2, 46, 7, 12, K)).part(q => q.r(31 - s * 2, 46, 7, 12, K)); for (const y of [49, 53]) p.r(21 + s * 2, y, 7, 1, 0x8f754c).r(31 - s * 2, y, 7, 1, 0x8f754c);
    p.part(q => q.poly([17, 25 + b, 42, 25 + b, 39, 42 + b, 20, 42 + b], K)); for (let i = 0; i < 4; i++) p.l(19, 30 + b + i * 3, 39, 31 + b + i * 3, 0x9c8258);
    p.part(q => q.poly([18, 41 + b, 41, 41 + b, 44 + s, 51, 15 + s, 51], 0xf0e6cc)); p.part(q => q.poly([26, 41 + b, 33, 41 + b, 32, 54, 27, 54], G)); p.r(18, 40 + b, 23, 2, B);
    p.part(q => q.poly([13, 24 + b, 46, 24 + b, 40, 32 + b, 19, 32 + b], G)); for (let i = 0; i < 6; i++) p.r(17 + i * 5, 26 + b, 2, 3, i % 2 ? 0xc03a3a : B);
    p.part(q => q.poly([20, 3 + b, 38, 3 + b, 44, 14 + b, 43, 29 + b, 36, 29 + b, 36, 12 + b, 22, 12 + b, 22, 29 + b, 15, 29 + b, 14, 14 + b], G)); for (let i = 0; i < 7; i++) p.l(15, 13 + b + i * 2, 20, 13 + b + i * 2, i % 2 ? G : B).l(38, 13 + b + i * 2, 43, 13 + b + i * 2, i % 2 ? G : B);
    p.part(q => q.e(29, 16 + b, 7, 8, 0x5c4a3c)); p.r(24, 15 + b, 4, 2, 0x5affc0).r(31, 15 + b, 4, 2, 0x5affc0).r(26, 20 + b, 7, 1, 0x1a0c10).p(27, 20 + b, 0xf0e6cc).p(31, 20 + b, 0xf0e6cc); p.part(q => q.r(28, 23 + b, 3, 6, B)); p.part(q => q.l(29, 5 + b, 29, 0, 0x4fae6a, 2)).p(30, 0, 0xff4a3a);
    p.part(q => q.l(15, 27 + b, 9, 38 + b, K, 5)).part(q => q.l(42, 27 + b, 48, 35 + b + h, K, 5)); p.l(52, 8 + h, 52, 56 + h, G, 2).l(52, 8 + h, 47, 4 + h, G, 2).l(47, 4 + h, 46, 9 + h, G, 2); p.r(52, 20 + h, 2, 4, B).r(52, 40 + h, 2, 4, B);
  } },
  kraken: { w: 74, h: 60, draw(p, s, po) {
    const C = 0x8a3f86, D = 0x632c6a, U = 0xf0a8c0, h = po === 1 ? -8 : 0, w = s * 3;
    for (const [x, kx, ky, ex, ey] of [[24, 10, 34, 2, 22 + h], [50, 64, 34, 71, 22 + h], [28, 14, 50, 4, 54], [46, 60, 50, 69, 54], [33, 28, 54, 20, 58], [41, 46, 54, 54, 58]]) { const j = x < 37 ? w : -w; p.part(q => q.l(x, 38, kx + j, ky, D, 6).l(kx + j, ky, ex, ey + j, D, 4)); for (let i = 1; i < 4; i++) p.r(kx + j + (ex - kx - j) * i / 4 + 1, ky + (ey + j - ky) * i / 4 + 1, 2, 2, U); }
    p.part(q => q.e(37, 20, 19, 18, C)); p.part(q => q.e(37, 38, 13, 9, C)); p.e(30, 8, 5, 3, 0xb869ac).e(46, 12, 2, 2, 0xb869ac).e(25, 17, 2, 2, 0xb869ac);
    p.part(q => q.e(29, 27, 5, 5, 0xffe08a)).part(q => q.e(46, 27, 5, 5, 0xffe08a)); p.r(30, 24, 2, 7, 0x140b18).r(46, 24, 2, 7, 0x140b18); p.l(23, 20, 33, 23, D, 2).l(52, 20, 42, 23, D, 2);
    p.e(37.5, 39, 6, 4 + (po ? 1 : 0), 0x240c24); for (let i = 0; i < 4; i++) p.poly([32 + i * 3, 35, 35 + i * 3, 35, 33.5 + i * 3, 39], 0xf6ecd8); p.poly([33, 43, 36, 43, 34.5, 40], 0xf6ecd8).poly([39, 43, 42, 43, 40.5, 40], 0xf6ecd8);
    p.part(q => q.poly([23, 8, 22, -1, 29, 3, 37, -2, 45, 3, 53, -1, 51, 8, 37, 5], 0xe0b04a)); p.r(36, 1, 3, 3, 0x49e0c0);
  } },
  drake: { w: 78, h: 56, draw(p, s, po) {
    const C = 0x5a4a8c, D = 0x3f3368, K = [0x6fd0ff, 0xf08ad8, 0xb98cff], y = po === 1 ? 3 : 0, w = s * 4;
    p.part(q => q.poly([34, 22 + y, 24, 2 + w, 8, 0 + w, 14, 12 + w, 6, 18 + w, 18, 20 + w, 18, 28, 32, 30], 0x7a5fb4), .3, .3); p.l(33, 24 + y, 24, 3 + w, D, 2).l(24, 3 + w, 14, 12 + w, D).l(26, 8 + w, 18, 20 + w, D);
    p.part(q => q.l(20, 36 + y, 6, 42 + s * 2, C, 6)).part(q => q.l(6, 42 + s * 2, 1, 34 + s * 3, C, 3));
    p.part(q => q.r(24 + s * 3, 42, 8, 12, D)).part(q => q.r(46 - s * 3, 42, 7, 12, D)); p.part(q => q.e(37, 35 + y, 17, 11, C)); p.e(39, 41 + y, 11, 4, 0x9c86c8); p.part(q => q.r(30 - s * 3, 44, 8, 11, C)).part(q => q.r(50 + s * 3, 44, 7, 11, C)); for (const x of [30 - s * 3, 50 + s * 3]) p.r(x, 53, 9, 2, 0xe8e0f0);
    p.part(q => q.l(48, 28 + y, 57, 14 + y, C, 8)); p.part(q => q.e(62, 13 + y, 8, 6.4, C).r(63, 12 + y, 13, 6, C)); p.part(q => q.r(62, 18 + y + (po === 2 ? 3 : 1), 12, 3, D));
    for (let i = 0; i < 5; i++) p.poly([64 + i * 2.4, 18 + y, 66 + i * 2.4, 18 + y, 65 + i * 2.4, 20 + y], 0xffffff); p.r(63, 10 + y, 4, 2, 0xffe14a).p(65, 10 + y, 0x140b18).p(74, 13 + y, 0x140b18);
    for (const [x, yy, k] of [[24, 27, 0], [31, 24, 1], [39, 24, 2], [46, 22, 0], [50, 15, 1], [55, 8, 2]]) p.part(q => q.poly([x - 3, yy + 3 + y, x - 2, yy - 8 + y, x + 4, yy + 2 + y], K[k]), .5, .2);
    p.part(q => q.poly([58, 9 + y, 52, -1 + y, 63, 7 + y], K[0]), .5, .2).part(q => q.poly([63, 8 + y, 60, -2 + y, 68, 7 + y], K[1]), .5, .2);
  } },
  storm: { w: 70, h: 62, draw(p, s, po) {
    const b = bob(s), h = po === 1 ? -12 : po === 2 ? 5 : 0, C = 0x47609c, Y = 0xffe14a, w = s * 3;
    for (const m of [0, 1]) { const x = v => m ? 69 - v : v; p.part(q => q.poly([x(27), 24 + b, x(14), 5 + w, x(2), 1 + w, x(5), 11 + w, x(0), 16 + w, x(6), 22 + w, x(4), 30 + w, x(13), 32 + w, x(24), 36], 0xc9d6f0), .4, .3); for (let i = 0; i < 3; i++) p.l(x(6 + i * 2), 11 + i * 7 + w, x(22), 26 + i * 2, 0x8b9fd0); }
    for (let i = 0; i < 6; i++) p.part(q => q.e(20 + i * 6 + (i % 2 ? s : -s), 54 + i % 2 * 2, 6, 5, 0x6d7ba6)); p.l(28, 58, 26, 61, Y).l(42, 57, 44, 61, Y);
    p.part(q => q.poly([19, 24 + b, 51, 24 + b, 44, 50, 26, 50], C)); p.part(q => q.poly([23, 26 + b, 47, 26 + b, 42, 38 + b, 28, 38 + b], 0xd9e2f4)); p.poly([37, 25 + b, 30, 34 + b, 35, 34 + b, 32, 43 + b, 41, 31 + b, 36, 31 + b, 40, 25 + b], Y); p.r(25, 47, 20, 3, 0xe0a83c);
    p.part(q => q.e(18, 26 + b, 7, 5, 0xe0a83c)).part(q => q.e(52, 26 + b, 7, 5, 0xe0a83c));
    p.part(q => q.poly([27, 14 + b, 43, 14 + b, 42, 24 + b, 35, 31 + b, 28, 24 + b], 0xf2f5ff)); p.part(q => q.e(35, 14 + b, 7.4, 7, 0x8fb0dc)); p.r(29, 13 + b, 4, 2, 0xffffff).r(37, 13 + b, 4, 2, 0xffffff).l(28, 10 + b, 33, 12 + b, 0xf2f5ff).l(42, 10 + b, 37, 12 + b, 0xf2f5ff).r(31, 19 + b, 9, 2, 0xf2f5ff);
    p.part(q => q.poly([26, 9 + b, 24, 1 + b, 30, 5 + b, 35, -2 + b, 40, 5 + b, 46, 1 + b, 44, 9 + b], Y));
    p.part(q => q.l(15, 29 + b, 11, 41 + b, C, 6)).part(q => q.l(52, 29 + b, 57, 38 + h, C, 6)); p.part(q => q.poly([61, 2 + h, 52, 22 + h, 58, 22 + h, 54, 44 + h, 67, 17 + h, 61, 17 + h, 67, 2 + h], Y), .5, .25);
  } },
  void: { w: 76, h: 66, draw(p, s, po) {
    const C = 0x2c1a4c, V = 0xb050ff, h = po === 1 ? -9 : po === 2 ? 4 : 0, w = s * 3, H = 0xe8c8ff;
    p.e(38, 24, 25, 24, V).e(38, 24, 23, 22, 0x120824); for (let i = 0; i < 16; i++) { const a = i * .393 + s * .1; p.p(38 + Math.cos(a) * 21, 24 + Math.sin(a) * 20, i % 2 ? 0xffffff : 0xff6ae0); }
    for (const m of [0, 1]) for (const [a, bb, c, d] of [[14, 30, 3, 18 + h + w], [12, 42, 1, 44 - w]]) { const x = v => m ? 75 - v : v; p.part(q => q.l(x(27), 32, x(a), bb, C, 5).l(x(a), bb, x(c + 2), d, C, 4), .4, .2); for (let i = -1; i < 2; i++) p.l(x(c + 2), d, x(c - 1), d - 4 + i * 4, H, 1); }
    p.part(q => q.poly([24, 26, 52, 26, 56 + w, 50, 50, 48, 48 + w, 64, 41, 54, 37 + w, 65, 32, 54, 26 + w, 63, 25, 49, 18 + w, 52], C), .4, .2); p.part(q => q.poly([22, 25, 54, 25, 47, 33, 29, 33], 0x4c3074), .4, .2);
    p.part(q => q.poly([33, 34, 43, 34, 41, 47, 35, 47], 0x4c3074)); p.e(38, 40, 4, 4.4, 0xff6ae0).e(38, 40, 2, 2.4, 0xffffff);
    p.part(q => q.poly([28, 12, 48, 12, 46, 23, 38, 31, 30, 23], 0xe6dcf0)); p.poly([31, 16, 37, 19, 32, 21], 0x120824).poly([45, 16, 39, 19, 44, 21], 0x120824).p(33, 18, 0xff6ae0).p(34, 18, 0xff6ae0).p(42, 18, 0xff6ae0).p(43, 18, 0xff6ae0).e(38, 14, 2, 1.4, 0xff6ae0); for (let i = 0; i < 4; i++) p.r(35 + i * 2, 25, 1, 2, 0x120824);
    for (const m of [0, 1]) { const x = v => m ? 75 - v : v; p.part(q => q.l(x(29), 12, x(22), 7, 0x4c3074, 3).l(x(22), 7, x(24), 0, 0x4c3074, 2)); } p.part(q => q.poly([32, 12, 34, 4, 38, 9, 42, 4, 44, 12], V), .4, .2);
  } }
});
Object.assign(STAFFCOL, { buz: [0x7fa3c4, 0x9ff0ff], kum: [0xc99a4a, 0xffd06a], deniz: [0x2f7f8a, 0x49e0c0], kristal: [0x6a4f9a, 0xf08ad8], simsek: [0x47609c, 0xffe14a], hiclik: [0x2c1a4c, 0xc060ff] });
Object.assign(ICON, {
  storm: p => p.part(q => q.e(5, 6, 4, 3, 0x9fb0d8).e(10, 5, 4.6, 4, 0x9fb0d8)).r(3, 8, 11, 1, 0x6d7ba6).poly([8, 8, 5, 12, 8, 12, 6, 16, 12, 10, 9, 10, 11, 8], 0xffe14a),
  clone: p => p.part(q => q.poly([10, 1, 14, 8, 15, 15, 7, 15, 8, 8], 0x8a6fd8)).part(q => q.poly([5, 2, 9, 9, 10, 15, 1, 15, 2, 9], 0x6fe8ff)).e(5.5, 9, 1.6, 1.6, 0xffffff).e(11.5, 8, 1.2, 1.2, 0xe2ccff),
  leaf: p => p.part(q => q.poly([2, 14, 2, 7, 7, 2, 15, 1, 14, 9, 9, 14], 0x5fae4c)).l(1, 15, 11, 5, 0xd6f0a0)
});

/* ---- bölge görünümleri ---- */
const speck = (n, cs) => (p, X, Y, R) => { for (let i = 0; i < n; i++) p.p(X + R() * 15, Y + R() * 15, cs[Math.floor(R() * cs.length)]); };
THEME.push(
  { floor: [0x6f8fae, 0x6786a6, 0x7898b6], line: 0x4c6a8c, top: 0x22314a, rim: 0xdcecf6, face: 0x4a6c92, faceHi: 0x8fb8d8, pit: 0x1c4a78, pitHi: 0x8fe4ff, amb: [128, 142, 172], lamp: 0x8fe4ff, map: '#35557a', orb: 0x9ff0ff, pitL: 0x3a8fd0, soft: 1,
    deco(p, X, Y, R) { speck(6, [0x8fb0cc, 0x5f7f9f])(p, X, Y, R); if (R() < .16) p.e(X + 8, Y + 8, 5, 3, 0xc9deec).e(X + 7, Y + 7, 4, 2, 0xe8f4fb); else if (R() < .14) { const x = X + 3 + R() * 6, y = Y + 3 + R() * 6; p.l(x, y, x + 5, y + 4, 0xb4dcf0).l(x + 3, y + 2, x + 2, y + 7, 0xb4dcf0); } } },
  { floor: [0xb08a56, 0xa88250, 0xb8925e], line: 0x7d5a38, top: 0x3a2620, rim: 0xe0bc7c, face: 0x8a623c, faceHi: 0xc0935a, pit: 0x4a2c20, pitHi: 0xc79a58, amb: [156, 134, 118], lamp: 0xffb04a, map: '#7d5a38', soft: 1,
    deco(p, X, Y, R) { speck(5, [0xc8a26a, 0x94703f])(p, X, Y, R); if (R() < .4) { const y = Y + 3 + R() * 9; for (let i = 0; i < 13; i++) p.p(X + 1 + i, y + Math.round(Math.sin(i * .7)), 0xcaa66e); } if (R() < .05) p.e(X + 8, Y + 8, 3, 2.4, 0xe8dcc0).r(X + 6, Y + 8, 1, 1, 0x3a2620).r(X + 9, Y + 8, 1, 1, 0x3a2620); } },
  { floor: [0x3a6272, 0x355b6b, 0x416b7a], line: 0x234453, top: 0x122631, rim: 0x5fa89a, face: 0x2f5560, faceHi: 0x5a8f8c, pit: 0x12507a, pitHi: 0x6fe0e0, amb: [108, 138, 152], lamp: 0x49e0c0, map: '#1f4f5c', orb: 0x7fffe0, pitL: 0x2a9fc0, vine: [0x3f8f6a, 0x2f7558],
    deco(p, X, Y, R) { if (R() < .1) p.e(X + 8, Y + 8, 5, 3, 0x2a6f8c).r(X + 5, Y + 7, 4, 1, 0x7fd0e0); else if (R() < .1) p.l(X + 5, Y + 11, X + 4, Y + 6, 0x4fae7a).l(X + 7, Y + 11, X + 8, Y + 5, 0x3f8f6a).l(X + 9, Y + 11, X + 11, Y + 7, 0x4fae7a); else if (R() < .05) p.part(q => 0).e(X + 8, Y + 9, 2.6, 2, 0xf0b8a8).r(X + 7, Y + 8, 1, 2, 0xc07a78); } },
  { floor: [0x4a4066, 0x443a5e, 0x51476e], line: 0x322a4a, top: 0x1c1630, rim: 0x8a6fc0, face: 0x3c3158, faceHi: 0x6a5496, pit: 0x140e26, pitHi: 0xb06cf0, amb: [122, 110, 156], lamp: 0xd070ff, map: '#443468', orb: 0xf08ad8, pitL: 0x8a3fd0, soft: 1,
    deco(p, X, Y, R) { speck(9, [0x574c76, 0x3a3154])(p, X, Y, R); if (R() < .12) { const c = [0x6fd0ff, 0xf08ad8, 0xb98cff][Math.floor(R() * 3)], x = X + 6 + R() * 4; p.poly([x - 2, Y + 12, x, Y + 4, x + 3, Y + 12], c).poly([x + 2, Y + 12, x + 5, Y + 7, x + 6, Y + 12], mix(c, 0x201030, .35)).p(x, Y + 6, 0xffffff); } } },
  { floor: [0x66769c, 0x5f6f95, 0x6e7ea4], line: 0x43517a, top: 0x1f2847, rim: 0xe0c468, face: 0x46567f, faceHi: 0x8b9fd0, pit: 0x34406e, pitHi: 0xc9d6f0, amb: [124, 132, 164], lamp: 0xffe98a, map: '#3f4d7c', orb: 0xffe98a, pitL: 0x6f86d8,
    deco(p, X, Y, R) { if (R() < .08) p.poly([X + 9, Y + 2, X + 5, Y + 9, X + 8, Y + 9, X + 6, Y + 14, X + 12, Y + 7, X + 9, Y + 7, X + 11, Y + 2], 0x8fa2d0); else if (R() < .08) p.r(X + 2, Y + 2, 12, 1, 0xb89a4c).r(X + 2, Y + 13, 12, 1, 0xb89a4c).r(X + 2, Y + 2, 1, 12, 0xb89a4c).r(X + 13, Y + 2, 1, 12, 0xb89a4c); } },
  { floor: [0x3a2c56, 0x34274e, 0x40315e], line: 0x22183a, top: 0x0c0718, rim: 0x9a4fe0, face: 0x2a1c46, faceHi: 0x5c3a94, pit: 0x080412, pitHi: 0xff6ae0, amb: [118, 98, 150], lamp: 0xc060ff, map: '#2a1a48', orb: 0xff6ae0, pitL: 0x7a2fd0,
    deco(p, X, Y, R) { if (R() < .1) { const x = X + 4 + R() * 7, y = Y + 4 + R() * 7; p.r(x, y - 1, 1, 3, 0xb08ad8).r(x - 1, y, 3, 1, 0xb08ad8); } else if (R() < .06) p.e(X + 8, Y + 8, 5, 5, 0x5c3a94).e(X + 8, Y + 8, 4, 4, 0x34274e).r(X + 8, Y + 5, 1, 7, 0x5c3a94); } }
);
const PILLARS2 = [
  p => p.part(q => q.poly([3, 37, 2, 18, 8, 2, 13, 10, 18, 22, 17, 37], 0x8fcdf0), .5, .3).l(8, 5, 8, 34, 0xe8f8ff).l(13, 12, 14, 35, 0x5f9fd0),
  p => p.part(q => q.poly([4, 37, 6, 8, 14, 8, 16, 37], 0xc0935a)).part(q => q.poly([5, 8, 10, 0, 15, 8], 0xe6b23c)).r(8, 13, 4, 1, 0x7d5a38).e(10, 18, 2, 1.4, 0x7d5a38).r(8, 23, 1, 4, 0x7d5a38).r(11, 23, 1, 4, 0x7d5a38).l(7, 31, 13, 31, 0x7d5a38),
  p => p.part(q => q.r(2, 31, 16, 6, 0x4f8088)).part(q => q.r(5, 9, 10, 22, 0x6fa0a0)).r(8, 9, 1, 22, 0x47757c).r(12, 9, 1, 22, 0x47757c).part(q => q.poly([3, 9, 6, 2, 11, 5, 17, 3, 16, 9], 0x6fa0a0)).l(4, 12, 9, 20, 0x3f8f6a, 2).l(9, 20, 6, 30, 0x3f8f6a, 2),
  p => p.part(q => q.e(10, 34, 9, 3, 0x4a3f66)).part(q => q.poly([2, 34, 0, 18, 7, 32], 0x6fd0ff), .5, .3).part(q => q.poly([5, 35, 9, 1, 14, 35], 0xb06cf0), .5, .3).part(q => q.poly([12, 35, 18, 13, 18, 34], 0xf08ad8), .5, .3).l(9, 6, 8, 28, 0xf0dcff),
  p => p.part(q => q.r(2, 32, 16, 5, 0xd0b45c)).part(q => q.r(5, 8, 10, 24, 0xd9e2f4)).r(8, 9, 1, 22, 0xa4b2d6).r(12, 9, 1, 22, 0xa4b2d6).part(q => q.r(2, 3, 16, 5, 0xe0c468)).part(q => q.e(10, 2, 3, 2, 0xffe98a)),
  p => p.part(q => q.poly([4, 37, 7, 24, 13, 24, 16, 37], 0x3a2658), .4, .3).part(q => q.poly([4, 18, 10, 2, 16, 14, 10, 23], 0x5c3a94), .5, .3).e(10, 13, 2.6, 2.6, 0xff6ae0).e(10, 13, 1, 1, 0xffffff)
];

/* ---- Zehir Bataklığı, Saat Kulesi, Kan Şatosu ---- */
Object.assign(ART, {
  toad: { w: 30, h: 22, draw(p, s, po) {
    const C = 0x7f9a3a, D = 0x56702a, y = po === 1 ? 2 : Math.abs(s) > .5 ? -1 : 0;
    p.part(q => q.e(6, 17, 5, 4, D)).part(q => q.e(22, 18, 4, 3, D)); p.part(q => q.e(14, 13 + y, 11, 6.6, C)); p.e(17, 16 + y, 7, 3, 0xd9d89a);
    p.part(q => q.e(12, 6 + y, 3.4, 3.4, C)).part(q => q.e(21, 6 + y, 3.4, 3.4, C)); p.e(13, 6 + y, 1.6, 1.8, 0xffb03a).e(22, 6 + y, 1.6, 1.8, 0xffb03a).r(13, 5 + y, 1, 3, 0x140b18).r(22, 5 + y, 1, 3, 0x140b18);
    p.l(12, 13 + y, 24, 13 + y, 0x2c3a1a); for (const [a, b] of [[6, 10], [9, 8], [4, 14], [10, 13]]) p.e(a, b + y, 1, 1, 0xc05ad0); p.r(2, 20, 7, 1, C).r(19, 20, 8, 1, C);
  } },
  wisp: { w: 26, h: 29, draw(p, s, po) {
    const G = 0x8fe04a, w = s * 2;
    p.part(q => q.poly([6, 12, 20, 12, 21 + w, 24, 17, 21, 14 + w, 28, 11, 22, 6 + w, 26, 5, 19], 0x3f5a4a), .3, .2); p.part(q => q.poly([5, 13, 8, 3, 14, 0, 19, 4, 21, 13], 0x56745a)); p.e(14, 9, 4.4, 4.4, 0x101a14).r(12, 8, 2, 2, G).r(16, 8, 2, 2, G);
    const y = po === 1 ? 5 : 13; p.l(18, 15, 22, y, 0x6b4a38, 1); p.part(q => q.r(20, y + 1, 5, 6, 0x4a3a2a)).r(21, y + 2, 3, 4, po ? 0xffffff : G).p(22, y, 0xd9a441);
  } },
  gear: { w: 28, h: 28, draw(p, s, po) {
    const B = 0xc98b3a, D = 0x7a4f2a, o = s * .4 + (po ? .3 : 0);
    p.part(q => { for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + o; q.e(13.5 + Math.cos(a) * 11, 13.5 + Math.sin(a) * 11, 1.8, 1.8, B); } q.e(13.5, 13.5, 10, 10, B); }); p.e(13.5, 13.5, 7, 7, D); p.part(q => q.e(13.5, 13.5, 5.4, 5.4, 0x9fb0c0));
    p.e(15, 13.5, 3, 3, 0x1a0c1c).e(15.5, 13.5, 1.8, 1.8, po === 1 ? 0xffffff : 0xff5a3a).p(15, 12, 0xffffff); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + o; p.p(13.5 + Math.cos(a) * 8.6, 13.5 + Math.sin(a) * 8.6, 0xffe0a0); }
  } },
  tin: { w: 28, h: 31, draw(p, s, po) {
    const b = bob(s), R = 0xb83a44, B = 0xd9a441;
    p.part(q => q.r(9 + s * 2, 21, 4, 9, 0x35406a)).part(q => q.r(15 - s * 2, 21, 4, 9, 0x35406a)); p.part(q => q.r(8, 12 + b, 12, 10, R)); p.l(9, 12 + b, 19, 21 + b, 0xf0e6cc).l(19, 12 + b, 9, 21 + b, 0xf0e6cc).r(8, 20 + b, 12, 1, B);
    p.part(q => q.e(14, 9 + b, 4, 3.6, 0xd8dfe8)); p.r(13, 8 + b, 1, 2, 0x140b18).r(16, 8 + b, 1, 2, 0x140b18).r(12, 11 + b, 5, 1, 0x5a4a50); p.part(q => q.r(9, 0 + b, 9, 6, 0x2a2440)).r(9, 5 + b, 10, 1, B).r(13, 1 + b, 2, 2, B);
    p.l(7, 16 + b, 4, 16 + b, B).l(4, 13 + b, 4, 19 + b, B, 1).l(2, 13 + b, 2, 19 + b, B); const y = po === 1 ? 14 : 15 + b; p.l(17, y + 1, 26 - (po === 2 ? 2 : 0), y - 1, 0x7a5236, 2).l(21, y - 1, 27 - (po === 2 ? 2 : 0), y - 2, 0xc7cfdd); if (po === 2) p.p(27, y - 2, 0xffe08a);
  } },
  vamp: { w: 30, h: 31, draw(p, s, po) {
    const b = bob(s), K = 0x2a1a34, R = 0xb0203a, u = po === 1 ? -6 : 0;
    p.part(q => q.poly([14, 11 + b, 3, 13 + b + u, 1 + s, 27 + u, 6, 25, 9 + s, 29, 15, 24, 20 + s, 29, 23, 25, 28 + s, 27 + u, 25, 13 + b + u], K), .4, .2); p.poly([7, 14 + b, 21, 14 + b, 19, 26, 9, 26], R);
    p.part(q => q.r(11 + s, 22, 3, 8, 0x1c1226)).part(q => q.r(15 - s, 22, 3, 8, 0x1c1226)); p.part(q => q.poly([10, 13 + b, 19, 13 + b, 18, 23 + b, 11, 23 + b], 0x4a3450)); p.poly([13, 13 + b, 17, 13 + b, 15, 18 + b], 0xf0e6f0).r(14, 14 + b, 2, 2, 0xff4a5a);
    p.part(q => q.poly([8, 13 + b, 7, 7 + b, 12, 11 + b, 18, 11 + b, 22, 7 + b, 21, 13 + b], K), .4, .2); p.part(q => q.e(15, 7 + b, 4.4, 4.6, 0xe4d8e6)); p.part(q => q.poly([10, 7 + b, 10, 2 + b, 15, 1 + b, 20, 2 + b, 20, 6 + b, 16, 4 + b, 12, 5 + b], 0x1c1226)); p.p(15, 7 + b, 0xff3a4a).p(18, 7 + b, 0xff3a4a).r(15, 10 + b, 3, 1, 0x6a1a2a).p(15, 11 + b, 0xffffff).p(18, 11 + b, 0xffffff);
  } },
  garg: { w: 36, h: 33, draw(p, s, po) {
    const C = 0x7a7a90, D = 0x54546c, b = bob(s), h = po === 1 ? -10 : po === 2 ? 4 : 0;
    for (const m of [0, 1]) { const x = v => m ? 35 - v : v; p.part(q => q.poly([x(13), 14 + b, x(6), 1 + s * 2, x(0), 5 + s * 2, x(2), 19 + s * 2, x(6), 16, x(8), 21, x(13), 20], D)); }
    p.part(q => q.r(11 + s * 2, 24, 6, 8, C)).part(q => q.r(19 - s * 2, 24, 6, 8, C)); p.part(q => q.poly([9, 13 + b, 27, 13 + b, 25, 26, 11, 26], C)); p.l(13, 17 + b, 18, 20 + b, D).l(18, 20 + b, 23, 17 + b, D).l(18, 20 + b, 18, 25, D);
    p.part(q => q.e(19, 9 + b, 5.4, 5, C)); p.l(15, 5 + b, 13, 0 + b, 0xb0b0c0, 1).l(22, 5 + b, 25, 0 + b, 0xb0b0c0, 1); p.r(18, 8 + b, 2, 2, 0xff5a3a).r(22, 8 + b, 2, 2, 0xff5a3a).r(18, 12 + b, 5, 1, 0x2a2434).p(18, 11 + b, 0xffffff).p(22, 11 + b, 0xffffff);
    p.part(q => q.e(8, 19 + b + h, 3.4, 6, C)).part(q => q.e(28, 19 + b + h, 3.4, 6, C));
  } },
  hydra: { w: 78, h: 62, draw(p, s, po) {
    const C = 0x4f8a4a, D = 0x35643c, B = 0xd9d89a, l = po === 1 ? -4 : po === 2 ? 5 : 0, w = s * 2;
    p.part(q => q.l(22, 48, 8, 52 + w, C, 8)).part(q => q.l(8, 54 + w, 1, 46 + w, C, 4)); p.part(q => q.e(36, 46, 20, 12, C)); p.e(41, 51, 13, 6, B); for (let i = 0; i < 4; i++) p.l(31 + i * 2, 47 + i * 3, 51 - i * 2, 47 + i * 3, 0xb0a86a);
    p.part(q => q.r(22 + s * 2, 52, 9, 9, D)).part(q => q.r(45 - s * 2, 52, 9, 9, D)); for (let i = 0; i < 4; i++) p.poly([18 + i * 5, 38, 20 + i * 5, 30, 23 + i * 5, 37], 0xc05ad0);
    const head = (nx, ny, hx0, hy) => { p.part(q => q.l(nx, 40, ny, (40 + hy) / 2, C, 7).l(ny, (40 + hy) / 2, hx0, hy + 2, C, 7)); p.part(q => q.e(hx0 + 5, hy + 2, 8, 6, C).r(hx0 + 7, hy + 1, 12, 5, C)); p.part(q => q.r(hx0 + 6, hy + 7 + (po ? 2 : 1), 11, 3, D)); p.r(hx0 + 7, hy + 6, 10, 1, 0x3a1024); for (let i = 0; i < 3; i++) p.r(hx0 + 9 + i * 3, hy + 6, 1, 2, 0xffffff); p.r(hx0 + 7, hy, 3, 2, 0xffe14a).p(hx0 + 9, hy, 0x140b18); p.part(q => q.poly([hx0 - 1, hy, hx0 - 5, hy - 6, hx0 + 4, hy - 3], 0xc05ad0)); };
    head(28, 16, 14 + w, 10 + l * .4); head(48, 58, 54 - w, 24 + l); head(38, 40, 36 + w, 4 + l * .6);
  } },
  clock: { w: 62, h: 64, draw(p, s, po) {
    const B = 0xc98b3a, D = 0x7a4f2a, I = 0x5a6074, b = bob(s), h = po === 1 ? -11 : po === 2 ? 5 : 0, o = s * .4;
    p.part(q => { for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + o; q.e(30 + Math.cos(a) * 24, 28 + Math.sin(a) * 24, 2.6, 2.6, D); } q.e(30, 28, 23, 23, D); }); p.e(30, 28, 17, 17, 0x3a2430);
    p.part(q => q.r(20 + s * 2, 48, 8, 14, I)).part(q => q.r(33 - s * 2, 48, 8, 14, I)); p.r(18 + s * 2, 59, 11, 4, 0x353a4c).r(33 - s * 2, 59, 11, 4, 0x353a4c);
    p.part(q => q.poly([15, 26 + b, 46, 26 + b, 42, 51, 19, 51], B)); p.part(q => q.e(30, 38 + b, 9, 9, 0xf4ecd8)); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; p.p(30 + Math.cos(a) * 7.4, 38 + b + Math.sin(a) * 7.4, 0x3a2430); } const a = -1.57 + s * .5 + (po ? 1.4 : 0); p.l(30, 38 + b, 30 + Math.cos(a) * 6, 38 + b + Math.sin(a) * 6, 0xb83a44, 1).l(30, 38 + b, 33, 40 + b, 0x3a2430).p(30, 38 + b, 0x140b18);
    p.part(q => q.e(14, 28 + b, 6, 5, I)).part(q => q.e(47, 28 + b, 6, 5, I)); p.part(q => q.poly([22, 9 + b, 39, 9 + b, 38, 24 + b, 23, 24 + b], 0xd8dfe8)); p.r(24, 14 + b, 13, 4, 0x1a1224).r(26, 15 + b, 3, 2, 0x6fe8ff).r(33, 15 + b, 3, 2, 0x6fe8ff); for (let i = 0; i < 6; i++) p.r(25 + i * 2, 21 + b, 1, 3, 0x5a6074);
    p.part(q => q.poly([19, 10 + b, 42, 10 + b, 38, 6 + b, 36, 0 + b, 25, 0 + b, 23, 6 + b], 0x3a2f5c)).r(24, 6 + b, 14, 2, B);
    p.part(q => q.l(11, 31 + b, 8, 43 + b, I, 5)).part(q => q.e(9, 47 + b, 4, 4, B)); p.part(q => q.l(47, 31 + b, 52, 38 + b + h, I, 5)); p.l(55, 12 + h, 55, 56 + h, 0x4a3a44, 2); p.part(q => q.poly([53, 14 + h, 48, 9 + h, 55, 0 + h, 61, 9 + h, 57, 14 + h], 0xc7cfdd));
  } },
  count: { w: 72, h: 64, draw(p, s, po) {
    const b = bob(s), K = 0x2a1430, R = 0xb0203a, u = po === 1 ? -9 : po === 2 ? 4 : 0, w = s * 2, S0 = 0xe4d8e6;
    for (const m of [0, 1]) { const x = v => m ? 71 - v : v; p.part(q => q.poly([x(30), 22 + b, x(16), 8 + u + w, x(2), 4 + u + w, x(6), 16 + u + w, x(0), 26 + u + w, x(6), 32 + w, x(4), 44 + w, x(14), 42, x(16), 52, x(28), 46], K), .45, .2); p.l(x(16), 9 + u + w, x(28), 26, 0x5c2450).l(x(16), 10 + u + w, x(7), 31 + w, 0x5c2450).l(x(17), 10 + u + w, x(15), 42, 0x5c2450); }
    p.part(q => q.r(29 + s * 2, 47, 6, 15, 0x1c1226)).part(q => q.r(37 - s * 2, 47, 6, 15, 0x1c1226)); p.r(28 + s * 2, 60, 8, 2, 0x0c0612).r(37 - s * 2, 60, 8, 2, 0x0c0612);
    p.part(q => q.poly([25, 25 + b, 47, 25 + b, 45, 40, 49 + w, 56, 41, 48, 31, 48, 23 + w, 56, 27, 40], 0x5a1a34)); p.part(q => q.poly([31, 25 + b, 41, 25 + b, 40, 46, 32, 46], 0xe8dcc8)); for (let i = 0; i < 4; i++) p.r(35, 32 + i * 4, 2, 2, 0xe0b04a); p.poly([32, 25 + b, 40, 25 + b, 36, 34 + b], R).r(35, 26 + b, 3, 3, 0xff5a6a);
    p.part(q => q.poly([22, 26 + b, 20, 12 + b, 28, 21 + b, 44, 21 + b, 52, 12 + b, 50, 26 + b, 42, 30 + b, 30, 30 + b], 0x7a1a34)); p.part(q => q.e(36, 13 + b, 7, 8, S0)); p.part(q => q.poly([28, 13 + b, 28, 4 + b, 36, 1 + b, 44, 4 + b, 44, 13 + b, 41, 7 + b, 36, 10 + b, 31, 7 + b], 0xd8d0e0)); p.part(q => q.poly([29, 14 + b, 25, 9 + b, 29, 11 + b], S0)).part(q => q.poly([43, 14 + b, 47, 9 + b, 43, 11 + b], S0));
    p.r(32, 13 + b, 3, 2, 0xff2a3a).r(38, 13 + b, 3, 2, 0xff2a3a).r(33, 18 + b, 7, 1, 0x6a1a2a).r(33, 19 + b, 1, 2, 0xffffff).r(39, 19 + b, 1, 2, 0xffffff);
    p.part(q => q.l(24, 28 + b, 18, 38 + b, 0x5a1a34, 4)).part(q => q.e(18, 41 + b, 2.6, 2.6, S0)); p.part(q => q.l(46, 28 + b, 54, 36 + b + u, 0x5a1a34, 4)).part(q => q.e(57, 37 + b + u, 2.6, 2.6, S0)); p.l(58, 33 + b + u, 66, 12 + b + u, 0xd9dfe8, 2).l(54, 34 + b + u, 62, 37 + b + u, 0xe0b04a, 2);
  } }
});
Object.assign(STAFFCOL, { zehir: [0x35643c, 0xb6ff5a], zaman: [0x7a4f2a, 0x6fe8ff], kan: [0x5a1a34, 0xff4a5a] });
Object.assign(ICON, {
  spike: p => p.part(q => q.poly([1, 15, 3, 8, 6, 15], 0x6fd0ff)).part(q => q.poly([5, 15, 8, 4, 11, 15], 0xb98cff)).part(q => q.poly([9, 15, 13, 0, 15, 15], 0xf08ad8)),
  time: p => p.part(q => q.e(8, 8, 7, 7, 0xd9a441)).e(8, 8, 5, 5, 0xf4ecd8).l(8, 8, 8, 4, 0x3a2430).l(8, 8, 11, 9, 0xb83a44).p(8, 8, 0x140b18),
  luck: p => { for (const [x, y] of [[5, 5], [11, 5], [5, 10], [11, 10]]) p.part(q => q.e(x, y, 2.8, 2.8, 0x5fae4c)); return p.l(8, 8, 10, 15, 0x3f7a34, 1); },
  echo: p => p.e(5, 8, 4.4, 4.4, 0x6fe8ff).e(5, 8, 3, 3, 0x33203a).e(11, 8, 4.4, 4.4, 0xb98cff).e(11, 8, 3, 3, 0x33203a).e(8, 8, 1.2, 1.2, 0xffffff)
});
const T3 = [
  { floor: [0x4f5a38, 0x485233, 0x57633e], line: 0x333c24, top: 0x1c2214, rim: 0x8f9a4a, face: 0x443a2c, faceHi: 0x6f5f3c, pit: 0x4a7a1f, pitHi: 0xc6f04e, amb: [126, 138, 112], lamp: 0xb6ff5a, map: '#47552a', orb: 0xb6ff5a, pitL: 0x7ab02a, soft: 1, vine: [0x6f7f34, 0x56642a],
    deco(p, X, Y, R) { speck(12, [0x5f6b42, 0x3f492c])(p, X, Y, R); if (R() < .14) p.e(X + 8, Y + 8, 5, 3, 0x5f8a2a).e(X + 7, Y + 7, 2, 1, 0x9ad84a); else if (R() < .2) p.l(X + 6, Y + 12, X + 5, Y + 6, 0x8f9a4a).l(X + 8, Y + 12, X + 8, Y + 4, 0xa8b05a).l(X + 10, Y + 12, X + 12, Y + 7, 0x8f9a4a).r(X + 8, Y + 3, 1, 3, 0x6b4a38); else if (R() < .05) p.e(X + 8, Y + 8, 3, 2, 0xc05ad0).r(X + 7, Y + 9, 2, 4, 0xd9d8b0); } },
  { floor: [0x6a5444, 0x624d3e, 0x725b4a], line: 0x44332a, top: 0x241a1c, rim: 0xd9a441, face: 0x54403a, faceHi: 0xa8783c, pit: 0x1c1418, pitHi: 0xc98b3a, amb: [146, 128, 118], lamp: 0xffc06a, map: '#5f4634', pitL: 0xc98b3a,
    deco(p, X, Y, R) { if (R() < .1) { const c = 0x8a6a44; p.e(X + 8, Y + 8, 5, 5, c).e(X + 8, Y + 8, 3, 3, 0x4c3a30).e(X + 8, Y + 8, 1, 1, c); for (let i = 0; i < 8; i++) p.r(X + 7.5 + Math.cos(i * .785) * 6, Y + 7.5 + Math.sin(i * .785) * 6, 2, 2, c); } else if (R() < .14) for (const [a, b] of [[2, 2], [13, 2], [2, 12], [13, 12]]) p.p(X + a, Y + b, 0xd9a441); } },
  { floor: [0x4b3f56, 0x44394f, 0x53465e], line: 0x361c2a, top: 0x1c0c18, rim: 0xc05060, face: 0x44223a, faceHi: 0x7a3a54, pit: 0x7a0f24, pitHi: 0xff5a6a, amb: [130, 116, 138], lamp: 0xff5a5a, map: '#5a1c32', orb: 0xff6a6a, pitL: 0xc02040,
    deco(p, X, Y, R) { if (R() < .08) p.e(X + 8, Y + 8, 5, 3, 0x8a1830).p(X + 3, Y + 12, 0x8a1830).p(X + 13, Y + 5, 0x8a1830); else if (R() < .1) p.poly([X + 8, Y + 2, X + 13, Y + 8, X + 8, Y + 14, X + 3, Y + 8], 0x7a3a54).poly([X + 8, Y + 5, X + 10, Y + 8, X + 8, Y + 11, X + 6, Y + 8], 0x44223a); } }
];
/* sıra: buz, kum, su, kristal, bataklık, saat, kan, fırtına, hiçlik */
THEME.splice(7, 0, ...T3);
PILLARS2.splice(4, 0,
  p => p.part(q => q.poly([5, 37, 7, 14, 4, 6, 8, 10, 10, 1, 12, 10, 17, 5, 13, 15, 15, 37], 0x5a4a34)).l(9, 14, 9, 34, 0x3e3224).e(12, 24, 1.6, 2.4, 0x241a14).l(5, 7, 4, 16, 0x8f9a4a).l(15, 8, 16, 18, 0x8f9a4a).e(6, 33, 2, 1.4, 0xc05ad0),
  p => p.part(q => q.r(3, 31, 14, 6, 0x7a4f2a)).part(q => q.r(6, 14, 8, 18, 0xc98b3a)).r(6, 19, 8, 1, 0x7a4f2a).r(6, 26, 8, 1, 0x7a4f2a).part(q => q.e(10, 8, 7.4, 7.4, 0xd9a441)).e(10, 8, 5, 5, 0xf4ecd8).l(10, 8, 10, 4, 0x3a2430).l(10, 8, 13, 9, 0xb83a44),
  p => p.part(q => q.r(3, 32, 14, 5, 0x44223a)).part(q => q.r(6, 10, 8, 22, 0x6a3450)).part(q => q.poly([3, 10, 4, 4, 8, 7, 10, 0, 12, 7, 16, 4, 17, 10], 0x8a3a54)).e(10, 17, 2.4, 2.4, 0xff5a6a).p(9, 16, 0xffffff).r(8, 24, 1, 7, 0x44223a).r(11, 24, 1, 7, 0x44223a));
