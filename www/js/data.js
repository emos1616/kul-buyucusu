'use strict';
/* Denge ve içerik: oyunun sayıları bu dosyadadır. */
const MAXLV = 60, MAXRANK = 5;
const xpNeed = l => Math.round(52 * l ** 1.32);

const SKILLS = {
  fire: { n: 'Ateş Topu', lv: 1, mp: 16, cd: 2.4, aim: 'dir', col: 0xff7a2a, d: 'Çarptığı yerde patlayıp çevresini yakar.', s3: 'Patlama yeri bir süre yanar', s5: 'Üç küçük alev topuna bölünür', st: r => [['Hasar', pct(2.4 * rm(r))], ['Yarıçap', 26 + r * 2]] },
  frost: { n: 'Buz Halkası', lv: 2, mp: 24, cd: 8, aim: 0, col: 0x8fe4ff, d: 'Çevrendeki düşmanları dondurur.', s3: 'Halka genişler, donma uzar', s5: 'Her yöne 12 buz sarkıtı fırlar', st: r => [['Hasar', pct(1.2 * rm(r))], ['Donma', (1.4 + r * .15 + (r > 2 ? .5 : 0)).toFixed(1) + ' sn']] },
  chain: { n: 'Zincir Yıldırım', lv: 4, mp: 20, cd: 4, aim: 'dir', col: 0xffe14a, d: 'Düşmandan düşmana sıçrar, çarpılan daha çok hasar alır.', s3: 'Üç kez daha sıçrar', s5: 'Çarptıklarını sersemletir', st: r => [['Hasar', pct(1.6 * rm(r))], ['Sıçrama', 3 + (r > 2 ? 3 : 0)]] },
  shield: { n: 'Ruh Kalkanı', lv: 6, mp: 26, cd: 14, aim: 0, col: 0x6fb4ff, d: 'Hasarı senin yerine emer.', s3: 'Biterken çevreye patlar', s5: 'Büyüleri geri yansıtır', st: r => [['Emilen', pct(.22 + r * .06) + ' can'], ['Süre', '6 sn']] },
  whirl: { n: 'Asa Kasırgası', lv: 8, mp: 26, cd: 9, aim: 0, col: 0x57d6b4, d: 'Asanı döndürerek yürürken çevreni biçersin.', s3: 'Dönerken daha hızlı koşarsın', s5: 'Etrafa kıvılcım saçar', st: r => [['Vuruş', pct(.6 * rm(r))], ['Süre', '2.6 sn']] },
  vortex: { n: 'Girdap', lv: 10, mp: 30, cd: 12, aim: 'spot', col: 0xb98cff, d: 'Düşmanları içine çeken bir kara delik açar.', s3: 'Çekim alanı büyür', s5: 'Kapanırken içe patlar', st: r => [['Vuruş', pct(.45 * rm(r))], ['Süre', '3 sn']] },
  meteor: { n: 'Meteor', lv: 12, mp: 38, cd: 10, aim: 'spot', col: 0xff5a2a, d: 'Gökten dev bir kaya indirir.', s3: 'Düştüğü yer lava döner', s5: 'Üç meteor birden düşer', st: r => [['Hasar', pct(5 * rm(r))], ['Yarıçap', 38 + r * 2]] },
  beam: { n: 'Yıldız Işını', lv: 14, mp: 42, cd: 13, aim: 'dir', col: 0xff8ce8, d: 'Önündeki her şeyi delip geçen kesintisiz ışın.', s3: 'Işın kalınlaşır', s5: 'Yanlara iki ışın daha çıkar', st: r => [['Saniyede', pct(7 * rm(r))], ['Süre', '1.6 sn']] },
  storm: { n: 'Fırtına Bulutu', lv: 32, mp: 40, cd: 14, aim: 'spot', col: 0x8fb0ff, d: 'Seçtiğin yere bulut çağırır, altındakilere yıldırım yağar.', s3: 'Bulut büyür', s5: 'Her yıldırım bir düşmana daha sıçrar', st: r => [['Yıldırım', pct(1.1 * rm(r))], ['Süre', '5 sn']] },
  spike: { n: 'Kristal Dikenler', lv: 38, mp: 34, cd: 7, aim: 'dir', col: 0xf08ad8, d: 'Yerden bir sıra kristal fışkırır, düşmanları savurur.', s3: 'Sıra uzar', s5: 'Üç kola ayrılır', st: r => [['Hasar', pct(2.6 * rm(r))], ['Uzunluk', r > 2 ? 9 : 6]] },
  clone: { n: 'Ayna Sureti', lv: 44, mp: 44, cd: 18, aim: 0, col: 0x6fe8ff, d: 'Yanında savaşan bir suretin belirir.', s3: 'Suret kaybolurken patlar', s5: 'İki suret birden çıkar', st: r => [['Atış', pct(.8 * rm(r))], ['Süre', '7 sn']] },
  time: { n: 'Zamanı Durdur', lv: 52, mp: 50, cd: 24, aim: 0, col: 0xd9a441, d: 'Bütün düşmanları dondurur, büyülerini yok eder. Patronlar yavaşlar.', s3: 'Yeteneklerin 2 sn erken hazır olur', s5: 'Duran düşmanlar ağır hasar alır', st: r => [['Süre', (1.8 + r * .3).toFixed(1) + ' sn']] }
};
const rm = r => 1 + .25 * (Math.max(r, 1) - 1);
const pct = v => '%' + Math.round(v * 100);
const PASSIVES = {
  heat: { n: 'Kor Kalp', lv: 1, ic: 'fire', d: 'Bütün hasarın artar.', st: r => [['Hasar', '+' + pct(r * .08)]] },
  hp: { n: 'Taş Deri', lv: 1, ic: 'heart', d: 'En yüksek canın artar.', st: r => [['Can', '+' + pct(r * .1)]] },
  mp: { n: 'Mana Pınarı', lv: 2, ic: 'drop', d: 'Mana daha hızlı dolar.', st: r => [['Dolum', '+' + pct(r * .15)]] },
  crit: { n: 'Keskin Zihin', lv: 3, ic: 'eye', d: 'İki kat hasar veren kritik vuruş şansı.', st: r => [['Kritik', pct(.05 + r * .04)]] },
  cdr: { n: 'Hızlı Büyü', lv: 5, ic: 'glass', d: 'Yeteneklerin daha çabuk hazır olur.', st: r => [['Bekleme', '-' + pct(r * .05)]] },
  wind: { n: 'Rüzgâr Adımı', lv: 7, ic: 'boot', d: 'Daha hızlı koşar, daha sık ışınlanırsın.', st: r => [['Hız', '+' + pct(r * .04)], ['Işınlanma', '-' + pct(r * .08)]] },
  leech: { n: 'Kan Paktı', lv: 9, ic: 'fang', d: 'Verdiğin hasarın bir kısmı can olarak döner.', st: r => [['Can çalma', '%' + (r * .6).toFixed(1)]] },
  elem: { n: 'Element Ustalığı', lv: 11, ic: 'star', d: 'Yanma ve donma güçlenir, etkilenen düşman daha çok hasar alır.', st: r => [['Etki', '+' + pct(r * .15)], ['Ek hasar', '+' + pct(r * .05)]] },
  regen: { n: 'Şifalı Kök', lv: 30, ic: 'leaf', d: 'Canın savaşırken yavaşça dolar.', st: r => [['Saniyede can', '%' + (r * .12).toFixed(2)]] },
  armor: { n: 'Kül Zırhı', lv: 34, ic: 'shield', d: 'Aldığın hasar azalır.', st: r => [['Alınan hasar', '-' + pct(r * .04)]] },
  luck: { n: 'Talih', lv: 36, ic: 'luck', d: 'Düşmanlar daha sık can ve mana küresi bırakır.', st: r => [['Şans', '+' + pct(r * .2)]] },
  reap: { n: 'Ruh Hasadı', lv: 40, ic: 'skull', d: 'Her öldürme yeteneklerinin beklemesini kısaltır.', st: r => [['Kısalma', (r * .1).toFixed(1) + ' sn']] },
  fury: { n: 'Son Nefes', lv: 46, ic: 'fang', d: 'Canın yarının altındayken hasarın artar.', st: r => [['Hasar', '+' + pct(r * .07)]] },
  echo: { n: 'Yankı', lv: 50, ic: 'echo', d: 'Kullandığın yetenek bazen beklemeye girmez.', st: r => [['Şans', pct(r * .04)]] }
};
const STAVES = {
  cirak: { n: 'Çırak Asası', d: 'Dengeli ve hızlı atış.', by: 0 },
  kemik: { n: 'Kemik Asa', d: 'Oklar düşmanı delip geçer.', by: 5 },
  diken: { n: 'Diken Asası', d: 'Üçlü yelpaze atış.', by: 10 },
  kul: { n: 'Kül Hükümdarı', d: 'Ağır oklar çarpınca patlar.', by: 15 },
  buz: { n: 'Ayaz Asası', d: 'Oklar bazen düşmanı dondurur.', by: 20 },
  kum: { n: 'Kum Asası', d: 'Oklar duvarlardan seker.', by: 25 },
  deniz: { n: 'Gelgit Asası', d: 'Geniş ve yavaş dalgalar her şeyi deler.', by: 30 },
  kristal: { n: 'Prizma Asa', d: 'Oklar çarpınca ikiye ayrılır.', by: 35 },
  zehir: { n: 'Hidra Dişi', d: 'İkili atış, düşmanı zehirleyip yakar.', by: 40 },
  zaman: { n: 'Akrep ve Yelkovan', d: 'Çok hızlı atar, kritikte beklemeleri kısaltır.', by: 45 },
  kan: { n: 'Kont’un Asası', d: 'Her vuruş biraz can verir.', by: 50 },
  simsek: { n: 'Şimşek Asası', d: 'Vuruşlar yandaki düşmana sıçrar.', by: 55 },
  hiclik: { n: 'Hiçlik Asası', d: 'Oklar düşmanı kendisi bulur.', by: 60 }
};
const BOONS = {
  multi: { n: 'Çatal Ok', ic: 'fork', d: 'Asa atışına bir ok daha ekler.', max: 3 },
  ember: { n: 'Köz Dokunuşu', ic: 'fire', d: 'Asa okların düşmanı yakar.', max: 1 },
  icy: { n: 'Buzlu Adım', ic: 'frost', d: 'Işınlandığın yerde buz halkası patlar.', max: 1 },
  orbit: { n: 'Ruh Küresi', ic: 'orb', d: 'Etrafında dönen küre dokunduğunu yaralar.', max: 3 },
  boom: { n: 'Zincir İnfilak', ic: 'skull', d: 'Ölen düşmanlar patlar.', max: 2 },
  vamp: { n: 'Kan Şerbeti', ic: 'fang', d: 'Her öldürmede 4 can kazanırsın.', max: 2 },
  wrath: { n: 'Öfke', ic: 'star', d: 'Hasarın %20 artar.', max: 4 },
  haste: { n: 'Zaman Kumu', ic: 'glass', d: 'Beklemeler %18 kısalır.', max: 2 },
  well: { n: 'Derin Pınar', ic: 'drop', d: 'Mana %60 hızlı dolar.', max: 2 },
  eye: { n: 'Kartal Gözü', ic: 'eye', d: 'Kritik şansın %12 artar.', max: 2 },
  ward: { n: 'Muska', ic: 'shield', d: 'Her odaya 30 kalkanla girersin.', max: 2 },
  life: { n: 'Can Suyu', ic: 'heart', d: 'Canının yarısını doldurur, +20 en yüksek can.', max: 9 },
  spear: { n: 'Delici Uç', ic: 'pierce', d: 'Asa okların bir düşman daha deler.', max: 2 }
};
/* ai: melee yaklaş-vur, shoot uzaktan, bat uçan, charge koşan, slam alan vuruşu */
const FOES = {
  skel: { n: 'İskelet', hp: 30, spd: 44, dmg: 9, r: 7, xp: 7, ai: 'melee', reach: 20, wind: .5, rest: .7 },
  archer: { n: 'Kapüşonlu Okçu', hp: 22, spd: 36, dmg: 8, r: 7, xp: 8, ai: 'shoot', wind: .7, rest: 1.5, shot: { n: 1, spd: 125, k: 'arrow' } },
  bat: { n: 'Yarasa', hp: 14, spd: 66, dmg: 6, r: 6, xp: 5, ai: 'bat', fly: 1 },
  ghoul: { n: 'Gulyabani', hp: 85, spd: 27, dmg: 17, r: 10, xp: 16, ai: 'slam', reach: 24, area: 28, wind: .85, rest: 1.1 },
  shroom: { n: 'Zehirli Mantar', hp: 28, spd: 40, dmg: 12, r: 8, xp: 8, ai: 'melee', reach: 20, wind: .55, rest: .8, burst: 1 },
  spider: { n: 'Mağara Örümceği', hp: 26, spd: 56, dmg: 9, r: 8, xp: 8, ai: 'charge', wind: .45, rest: 1.1, dash: 190 },
  shaman: { n: 'Boynuzlu Şaman', hp: 34, spd: 30, dmg: 9, r: 8, xp: 13, ai: 'shoot', wind: .9, rest: 2, shot: { n: 3, spd: 92, k: 'hex', arc: .5 }, heal: 1 },
  slime: { n: 'Balçık', hp: 48, spd: 34, dmg: 9, r: 9, xp: 9, ai: 'melee', reach: 18, wind: .5, rest: .8, split: 1 },
  imp: { n: 'İblisçik', hp: 26, spd: 48, dmg: 11, r: 7, xp: 9, ai: 'shoot', wind: .6, rest: 1.4, fly: 1, shot: { n: 1, spd: 140, k: 'flame' } },
  hound: { n: 'Cehennem Tazısı', hp: 38, spd: 62, dmg: 13, r: 9, xp: 11, ai: 'charge', wind: .5, rest: 1, dash: 235 },
  golem: { n: 'Lav Golemi', hp: 125, spd: 24, dmg: 21, r: 12, xp: 24, ai: 'slam', reach: 28, area: 36, wind: .95, rest: 1.3, ring: 1 },
  knight: { n: 'Kara Şövalye', hp: 70, spd: 42, dmg: 16, r: 9, xp: 17, ai: 'melee', reach: 25, wind: .5, rest: .6 },
  bone: { n: 'Kemik Kral', hp: 1300, spd: 26, dmg: 15, r: 18, xp: 160, boss: ['ring', 'summon', 'slam', 'fan', 'spiral'], call: 'skel', k: 'bone', area: 46 },
  queen: { n: 'Örümcek Ana', hp: 1550, spd: 34, dmg: 15, r: 22, xp: 220, boss: ['rush', 'fan', 'summon', 'rush', 'pools', 'ring'], call: 'spider', k: 'hex', area: 48 },
  ash: { n: 'Kül Lordu', hp: 1900, spd: 32, dmg: 16, r: 20, xp: 400, boss: ['slam', 'rain', 'spiral', 'rush', 'summon', 'ring'], call: 'imp', k: 'flame', area: 54 },
  wolf: { n: 'Buz Kurdu', hp: 40, spd: 66, dmg: 12, r: 9, xp: 11, ai: 'charge', wind: .5, rest: 1, dash: 245 },
  yeti: { n: 'Yeti', hp: 130, spd: 27, dmg: 20, r: 12, xp: 24, ai: 'slam', reach: 27, area: 36, wind: .9, rest: 1.2, ring: 1 },
  mummy: { n: 'Mumya', hp: 80, spd: 36, dmg: 16, r: 9, xp: 15, ai: 'melee', reach: 23, wind: .55, rest: .7 },
  scorp: { n: 'Akrep', hp: 44, spd: 40, dmg: 12, r: 10, xp: 12, ai: 'shoot', wind: .8, rest: 2, lob: 'pool' },
  crab: { n: 'Zırhlı Yengeç', hp: 95, spd: 34, dmg: 16, r: 11, xp: 18, ai: 'charge', wind: .6, rest: 1.3, dash: 200 },
  siren: { n: 'Derin Rahibi', hp: 46, spd: 32, dmg: 12, r: 8, xp: 14, ai: 'shoot', wind: .9, rest: 2, shot: { n: 5, spd: 96, k: 'hex', arc: .34 }, heal: 1 },
  shard: { n: 'Kristal Kirpi', hp: 56, spd: 36, dmg: 11, r: 9, xp: 13, ai: 'shoot', wind: .8, rest: 2, shot: { n: 8, spd: 92, k: 'hex', arc: Math.PI / 4 } },
  miner: { n: 'Lanetli Madenci', hp: 52, spd: 38, dmg: 15, r: 8, xp: 13, ai: 'shoot', wind: .8, rest: 1.8, lob: 'bomb' },
  toad: { n: 'Zehir Kurbağası', hp: 54, spd: 44, dmg: 13, r: 9, xp: 12, ai: 'charge', wind: .5, rest: 1.1, dash: 215, burst: 1 },
  wisp: { n: 'Bataklık Feneri', hp: 40, spd: 44, dmg: 12, r: 8, xp: 12, ai: 'shoot', wind: .7, rest: 1.6, fly: 1, shot: { n: 2, spd: 112, k: 'hex', arc: .3 } },
  gear: { n: 'Dişli Muhafız', hp: 62, spd: 58, dmg: 15, r: 10, xp: 14, ai: 'charge', wind: .45, rest: .8, dash: 265 },
  tin: { n: 'Kurmalı Asker', hp: 58, spd: 36, dmg: 13, r: 8, xp: 14, ai: 'shoot', wind: .8, rest: 1.7, shot: { n: 3, spd: 165, k: 'arrow', arc: .12 } },
  vamp: { n: 'Vampir', hp: 72, spd: 48, dmg: 16, r: 8, xp: 17, ai: 'melee', reach: 23, wind: .5, rest: .7, blink: 4 },
  garg: { n: 'Gargoyle', hp: 135, spd: 30, dmg: 20, r: 12, xp: 24, ai: 'slam', reach: 28, area: 36, wind: .85, rest: 1.1, fly: 1, ring: 1 },
  harpy: { n: 'Harpi', hp: 48, spd: 68, dmg: 13, r: 8, xp: 13, ai: 'charge', wind: .45, rest: .9, dash: 250, fly: 1 },
  volt: { n: 'Fırtına Büyücüsü', hp: 56, spd: 32, dmg: 13, r: 8, xp: 16, ai: 'shoot', wind: .7, rest: 1.7, shot: { n: 3, spd: 125, k: 'hex', arc: .3 }, blink: 5 },
  shade: { n: 'Gölge', hp: 70, spd: 50, dmg: 17, r: 8, xp: 17, ai: 'melee', reach: 24, wind: .5, rest: .7, blink: 3.2, fly: 1 },
  eye: { n: 'Boşluk Gözü', hp: 64, spd: 40, dmg: 13, r: 9, xp: 16, ai: 'shoot', wind: .7, rest: 1.6, fly: 1, shot: { n: 3, spd: 118, k: 'hex', arc: .35 }, nova: 6 },
  frostq: { n: 'Buz Kraliçesi', hp: 2000, spd: 32, dmg: 15, r: 18, xp: 330, boss: ['fan', 'cross', 'ring', 'blink', 'rain', 'spiral'], call: 'wolf', k: 'hex', area: 50 },
  pharaoh: { n: 'Unutulan Firavun', hp: 2100, spd: 28, dmg: 15, r: 18, xp: 340, boss: ['summon', 'wave', 'cross', 'pools', 'ring', 'slam'], call: 'mummy', k: 'bone', area: 52 },
  kraken: { n: 'Derinlerin Ağzı', hp: 2250, spd: 24, dmg: 15, r: 23, xp: 350, boss: ['cross', 'spiral', 'pools', 'slam', 'wave', 'summon'], call: 'crab', k: 'hex', area: 58 },
  drake: { n: 'Kristal Ejder', hp: 2300, spd: 36, dmg: 15, r: 22, xp: 360, boss: ['rush', 'fan', 'wave', 'rush', 'rain', 'ring'], call: 'shard', k: 'hex', area: 54 },
  hydra: { n: 'Üç Başlı Hidra', hp: 2400, spd: 28, dmg: 15, r: 23, xp: 370, boss: ['fan', 'pools', 'spiral', 'rush', 'summon', 'fan', 'slam'], call: 'toad', k: 'hex', area: 58 },
  clock: { n: 'Saat Ustası', hp: 2450, spd: 30, dmg: 15, r: 20, xp: 380, boss: ['cross', 'spiral', 'slam', 'cross', 'summon', 'wave'], call: 'gear', k: 'flame', area: 54 },
  count: { n: 'Kan Kontu', hp: 2450, spd: 38, dmg: 15, r: 19, xp: 390, boss: ['blink', 'fan', 'rush', 'summon', 'blink', 'ring', 'cross'], call: 'bat', k: 'hex', area: 52 },
  storm: { n: 'Fırtına Lordu', hp: 2550, spd: 36, dmg: 15, r: 20, xp: 400, boss: ['cross', 'blink', 'wave', 'rain', 'spiral', 'blink', 'fan'], call: 'harpy', k: 'hex', area: 54 },
  void: { n: 'Hiçliğin Efendisi', hp: 4000, spd: 34, dmg: 15, r: 22, xp: 600, boss: ['cross', 'wave', 'blink', 'spiral', 'summon', 'rain', 'blink', 'ring', 'slam'], call: 'shade', k: 'hex', area: 58 }
};
/* zorluk eğrisi: ilk 15 bölümde dik, sonra yumuşak */
const hpMul = c => 1.15 + .33 * Math.min(c, 14) + .21 * Math.max(0, c - 14) + .2 * Math.max(0, c - 42), dmgMul = c => 1.2 + .16 * Math.min(c, 14) + .11 * Math.max(0, c - 14) + .07 * Math.max(0, c - 42), xpMul = c => 1 + .24 * Math.min(c, 14) + .07 * Math.max(0, c - 14);
const ACTS = [{ n: 'Kemik Mahzeni', d: 'Unutulmuş kralın mezarı' }, { n: 'Çürük Orman', d: 'Kökler altında ağ örülür' }, { n: 'Kül Kalesi', d: 'Ateşin tahtı' },
  { n: 'Donmuş Geçit', d: 'Nefesin bile donar' }, { n: 'Kum Mezarlığı', d: 'Altın uyur, lanet uyumaz' }, { n: 'Batık Tapınak', d: 'Dualar suyun altında kaldı' }, { n: 'Kristal Madeni', d: 'Işık burada diş çıkarır' }, { n: 'Zehir Bataklığı', d: 'Sis yutar, çamur saklar' }, { n: 'Saat Kulesi', d: 'Her çark sana karşı döner' }, { n: 'Kan Şatosu', d: 'Kont misafir bekliyor' }, { n: 'Fırtına Kulesi', d: 'Bulutların üstünde savaş' }, { n: 'Hiçlik', d: 'Her şeyin bittiği yer' }];
const LEVELS = [
  { n: 'Sessiz Merdiven', f: ['skel', 'bat'] }, { n: 'Mezar Koridoru', f: ['skel', 'archer', 'bat'] }, { n: 'Kırık Lahitler', f: ['skel', 'archer', 'ghoul'] }, { n: 'Kemik Ocağı', f: ['skel', 'archer', 'bat', 'ghoul'] }, { n: 'Kralın Uykusu', f: ['skel', 'archer', 'ghoul'], boss: 'bone' },
  { n: 'Islak Kökler', f: ['shroom', 'slime'] }, { n: 'Spor Bahçesi', f: ['shroom', 'spider', 'slime'] }, { n: 'Şaman Çemberi', f: ['spider', 'shaman', 'slime'] }, { n: 'Ağ Geçidi', f: ['spider', 'shaman', 'shroom', 'bat'] }, { n: 'Ana’nın Yuvası', f: ['spider', 'shaman', 'slime'], boss: 'queen' },
  { n: 'Yanan Köprü', f: ['imp', 'hound'] }, { n: 'Kor Avlusu', f: ['imp', 'hound', 'knight'] }, { n: 'Dövme Ocağı', f: ['golem', 'imp', 'knight'] }, { n: 'Taht Yolu', f: ['knight', 'hound', 'golem', 'imp'] }, { n: 'Kül Tahtı', f: ['knight', 'hound', 'imp'], boss: 'ash' },
  { n: 'Beyaz Eşik', f: ['wolf', 'bat'] }, { n: 'Kurt Vadisi', f: ['wolf', 'archer'] }, { n: 'Donmuş Şelale', f: ['yeti', 'wolf', 'archer'] }, { n: 'Buzul Yarığı', f: ['yeti', 'wolf', 'shaman'] }, { n: 'Kraliçe’nin Salonu', f: ['wolf', 'yeti', 'archer'], boss: 'frostq' },
  { n: 'Kavrulan Kapı', f: ['mummy', 'scorp'] }, { n: 'Akrep Çukuru', f: ['scorp', 'spider', 'mummy'] }, { n: 'Lanetli Mahzen', f: ['mummy', 'skel', 'scorp'] }, { n: 'Altın Dehliz', f: ['mummy', 'scorp', 'ghoul', 'archer'] }, { n: 'Firavun’un Odası', f: ['mummy', 'scorp'], boss: 'pharaoh' },
  { n: 'Su Altı Merdiveni', f: ['crab', 'slime'] }, { n: 'Mercan Avlu', f: ['crab', 'siren'] }, { n: 'Boğulan Koro', f: ['siren', 'slime', 'crab'] }, { n: 'Kara Akıntı', f: ['crab', 'siren', 'knight'] }, { n: 'Derinlerin Kalbi', f: ['crab', 'siren'], boss: 'kraken' },
  { n: 'Terk Edilmiş Kuyu', f: ['miner', 'bat', 'shard'] }, { n: 'Parlayan Damar', f: ['shard', 'miner'] }, { n: 'Dinamit Yolu', f: ['miner', 'golem', 'shard'] }, { n: 'Kırık Prizma', f: ['shard', 'spider', 'miner'] }, { n: 'Ejder Yuvası', f: ['shard', 'miner', 'golem'], boss: 'drake' },
  { n: 'Batan Yol', f: ['toad', 'slime'] }, { n: 'Fener Sisi', f: ['wisp', 'toad'] }, { n: 'Mantar Batağı', f: ['toad', 'shroom', 'wisp'] }, { n: 'Asılı Kökler', f: ['wisp', 'toad', 'ghoul', 'shaman'] }, { n: 'Üç Boyunlu Gölet', f: ['toad', 'wisp'], boss: 'hydra' },
  { n: 'Paslı Kapı', f: ['gear', 'tin'] }, { n: 'Oyuncak Kışlası', f: ['tin', 'gear'] }, { n: 'Dişli Boğazı', f: ['gear', 'golem', 'tin'] }, { n: 'Sarkaç Köprüsü', f: ['gear', 'tin', 'knight', 'miner'] }, { n: 'On İkinci Vuruş', f: ['tin', 'gear'], boss: 'clock' },
  { n: 'Kırmızı Halı', f: ['vamp', 'bat'] }, { n: 'Taş Bekçiler', f: ['garg', 'bat', 'vamp'] }, { n: 'Kan Mahzeni', f: ['vamp', 'ghoul', 'hound'] }, { n: 'Gece Balosu', f: ['vamp', 'garg', 'knight'] }, { n: 'Kont’un Sofrası', f: ['vamp', 'garg', 'bat'], boss: 'count' },
  { n: 'Rüzgâr Basamağı', f: ['harpy', 'imp'] }, { n: 'Yıldırım Balkonu', f: ['volt', 'harpy'] }, { n: 'Bulut Köprüsü', f: ['harpy', 'volt', 'garg'] }, { n: 'Fırtınanın Gözü', f: ['volt', 'harpy', 'tin', 'wisp'] }, { n: 'Gök Tahtı', f: ['harpy', 'volt'], boss: 'storm' },
  { n: 'Işıksız Kapı', f: ['shade', 'bat'] }, { n: 'Bakan Karanlık', f: ['eye', 'shade'] }, { n: 'Unutulan Yankılar', f: ['shade', 'mummy', 'volt', 'eye'] }, { n: 'Son Basamak', f: ['shade', 'eye', 'garg', 'gear'] }, { n: 'Her Şeyin Sonu', f: ['shade', 'eye'], boss: 'void' }
];
const LAST = LEVELS.length - 1;
