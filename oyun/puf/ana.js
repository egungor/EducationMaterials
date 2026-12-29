// Ana ekran. Bir oyun bitince "hazir: true" olur ve "ac" ile açılır: kart tümüyle boyanır, kalem ve "Boyanıyor" kalkar.
const im = (ad, sinif, bicim = '') => `<img src="img/${ad}.webp" class="${sinif}" alt="" ${bicim ? `style="${bicim}"` : ''}>`;
const OYUNLAR = [
  { id: 'gunebakan', ad: 'Günebakan’ı Uçur', zemin: 'z1', hazir: true, ac: () => Oyun.ac(Ucur), ses: 'gunebakan', sahne: c =>
    im('bulut0' + c, 'b-a') + im('bulut1' + c, 'b-b') + `<div class="ucan">${im('demet' + c, 'demet')}${im('amca' + c, 'amca')}</div>` },
  { id: 'top', ad: 'Canlı Top', zemin: 'z2', hazir: true, ac: () => Oyun.ac(CanliTop), ses: 'kus', sahne: c =>
    `<div class="oyuncak">${im('boru-arka' + c, 'boru')}${im('top-acik' + c, 'topu t1')}${im('top-mutlu' + c, 'topu t2')}${im('boru-on' + c, 'boru')}</div>` },
  { id: 'bahce', ad: 'Nefes Bahçesi', zemin: 'z3', hazir: true, ac: () => Oyun.ac(NefesBahce), ses: 'gunaydin', sahne: c =>
    [[0, 4, 78], [3, 19, 96], [1, 35, 64], [4, 49, 88], [2, 66, 52], [0, 83, 70]].map(([i, x, h], n) =>
      im('cicek' + i + c, 'cicek', `left:${x}%;--h:${h};animation-delay:${-n * .7}s,${n * .11}s`)).join('') }
];
const KUS_SOZ = ['merhaba', 'manti', 'muz', 'makarna', 'mahvolduk', 'moda', 'maymun', 'mantar', 'mukemmel', 'mucize', 'mayista', 'midye', 'mozart', 'manzara', 'mehtap'];
const YAZI = { merhaba: 'Mmmerhaba!', manti: 'Mmmantı!', muz: 'Mmmuz!', makarna: 'Mmmakarna!', mahvolduk: 'Mmmahvolduk!', moda: 'Mmmoda!', maymun: 'Mmmaymun!', mantar: 'Mmmantar!', mukemmel: 'Mmmükemmel!', mucize: 'Mmmucize!', mayista: 'Mmmayısta!', midye: 'Mmmidye!', mozart: 'Mmmozart!', manzara: 'Mmmanzara!', mehtap: 'Mmmehtap!' };

const $ = s => document.querySelector(s), durgun = matchMedia('(prefers-reduced-motion:reduce)').matches;
const soz = t => { $('#soz').textContent = t; };
let torba = [];
const sozSec = () => { if (!torba.length) torba = [...KUS_SOZ].sort(() => Math.random() - .5); return torba.pop(); };

// ---- kartlar ----
const kartlar = OYUNLAR.map((o, sira) => {
  const el = document.createElement('button'); el.type = 'button'; el.className = 'kart' + (o.hazir ? ' hazir' : ''); el.setAttribute('aria-label', o.ad + (o.hazir ? '' : ', henüz boyanıyor'));
  el.innerHTML = `<div class="kat renk">${im(o.zemin, 'zemin')}<div class="sahne">${o.sahne('')}</div></div>` +
    (o.hazir ? '' : `<div class="kat cizgi" aria-hidden="true">${im(o.zemin + '-c', 'zemin')}<div class="sahne">${o.sahne('-c')}</div></div>${im('kalem', 'kalem')}`) +
    `<span class="ad">${o.ad}</span>${o.hazir ? '' : '<span class="im">Boyanıyor…</span>'}`;
  $('#kartlar').append(el);
  const k = { o, el, sira, cizgi: el.querySelector('.cizgi'), kalem: el.querySelector('.kalem'), im: el.querySelector('.im'), oran: .5, hedef: .5, bitis: 0 };
  el.addEventListener('click', () => dokun(k));
  return k;
});
// Boyanmış yerle kurşun kalem arasındaki sınır: eğik, zikzaklı bir boya kenarı.
const DIS = 9;
function sinir(k, t) {
  const x = k.oran * 128 - 12, s = [];
  for (let i = 0; i <= DIS * 2; i++) { const y = -40 + i * 180 / (DIS * 2); s.push([x + (50 - y) * .13 + (i % 2 ? 4.2 : -2.4) + Math.sin(i * 2.7 + k.sira * 2) * 1.5, y]); }
  const p = s.map(p => p[0].toFixed(2) + '% ' + p[1].toFixed(1) + '%').join(',') + ',150% 140%,150% -40%'; if (p !== k.p) k.cizgi.style.setProperty('--p', k.p = p);
  // kalemin ucu sınırda gezer
  const calis = Math.abs(k.hedef - k.oran) > .01, u = .5 + .5 * Math.sin(t * (calis ? 26 : 2.1) + k.sira * 1.7), y = calis ? 8 + u * 80 : 26 + u * (k.el.clientHeight > k.el.clientWidth * .7 ? 40 : 20), px = x + (50 - y) * .13 + 1, w = k.el.clientWidth, h = k.el.clientHeight, kh = k.kalem.clientHeight, kw = k.kalem.clientWidth;
  k.kalem.style.transform = `translate(${(px / 100 * w - kw * .1).toFixed(1)}px,${(y / 100 * h - kh * .95).toFixed(1)}px)`;
  k.kalem.style.opacity = k.oran > .99 ? 0 : 1;
}
async function dokun(k) {
  Ses.uyan();
  if (k.o.hazir) { Ses.tik(); k.o.ac(); return; }
  if (k.bitis) return;
  k.hedef = 1; k.bitis = performance.now() + 5200; k.im.textContent = 'Az kaldı!'; soz(k.o.ad + ' henüz boyanıyor.'); Ses.boya();
  setTimeout(() => {
    k.el.classList.add('sevin');
    if (k.o.ses === 'kus') { const n = Math.random() * kuslar.length | 0; kusSoyle(kuslar[n]); } else Ses.soyle(k.o.ses);
  }, 850);
}

// ---- kuşlar: M harfleri, dokununca M ile başlayan bir söz söylerler ----
const kuslar = [0, 2, 4].map((tur, n) => {
  const el = document.createElement('button'); el.type = 'button'; el.className = 'kus'; el.setAttribute('aria-label', 'Kuşa dokun'); el.innerHTML = '<i></i>';
  $('#kuslar').append(el); const k = { el, i: el.firstChild, tur, n, konus: 0, x: 0, y: 0, hop: 0 };
  el.addEventListener('click', () => { Ses.uyan(); sohbet++; for (const o of Object.values(DOST)) o.el.classList.remove('saskin'); kusSoyle(k); }); return k;
});
async function kusSoyle(k) {
  const s = sozSec(); k.hop = performance.now(); k.konus = performance.now() + 1100;
  const b = document.createElement('div'); b.className = 'balon'; b.textContent = YAZI[s]; $('#kuslar').append(b); soz(YAZI[s]);
  const w = b.offsetWidth, x = Math.max(8, Math.min(innerWidth - w - 8, k.x + k.el.offsetWidth / 2 - w / 2)), y = k.y + k.el.offsetHeight; b.style.left = x + 'px'; b.style.top = y + 'px';
  setTimeout(() => b.remove(), 1700); Ses.soyle('m-' + s, .97 + k.n * .05);
}
function kusUcur(k, t) {
  const g = $('h1').getBoundingClientRect(), r = kartlar[0].el.getBoundingClientRect(), w = k.el.offsetWidth, h = k.el.offsetHeight, bos = g.left, z = t * (.32 + k.n * .05) + k.n * 2.1, hop = Math.max(0, 1 - (performance.now() - k.hop) / 500);
  // ikisi başlığın yanlarında uçar, üçüncüsü ilk kartın sağ üst köşesinde dolanır
  const [ox, oy, sx] = k.n === 0 ? [bos * .45, g.top + g.height * (innerWidth < innerHeight ? .82 : .34), Math.min(14, bos * .1)] : k.n === 1 ? [innerWidth - bos * .45, g.top + g.height * .78, Math.min(12, bos * .12)] : innerWidth < innerHeight ? [r.right - w * .62, r.top - h * .02, 12] : [bos * .8, g.top + g.height * .8, bos * .12];
  k.x = ox - w / 2 + Math.sin(z) * sx; k.y = oy - h / 2 + Math.sin(z * 1.9) * 7 - Math.sin(hop * Math.PI) * 26;
  k.x = Math.max(2, Math.min(innerWidth - w - 2, k.x)); k.y = Math.max(0, k.y);
  k.el.style.transform = `translate(${k.x.toFixed(1)}px,${k.y.toFixed(1)}px) rotate(${(Math.sin(z + 1) * 6).toFixed(1)}deg)`;
  const kanat = Math.sin(t * (7.5 + k.n)) > 0 ? 0 : 1, agiz = performance.now() < k.konus && Math.sin(t * 22) > -.3 ? 2 : 0;
  k.i.style.backgroundPosition = `${k.tur * 20}% ${(kanat + agiz) * 100 / 3}%`;
}

// ---- çayırın arkasındakiler: üç filmden replikler; bazılarına arkadaşı ya da kuşlar karşılık verir ----
const DOST = { acaba: { el: $('#acaba'), torba: [], ilk: 'a-adim' }, cancan: { el: $('#cancan'), torba: [], ilk: 'cancan' } };
const REPLIK = {
  acaba: ['vaycanina', 'a-adim', 'a-yagmur+a-aslinda', 'a-sehir', 'a-takim', 'a-yuzyedi', 'a-neredeydi', 'a-nevar', 'a-kapali+c-hep', 'a-arkamda+c-biri', 'a-garip', 'a-acaba', 'a-dava', 'a-hava'],
  cancan: ['cancan', 'yasasin', 'c-yanak', 'c-adim', 'c-kuslar+kus+kus+c-acikmis', 'c-gulme', 'c-biri', 'c-gulumse', 'c-gidik', 'c-gidik', 'c-hep', 'c-piyano', 'c-ucurtma', 'c-resim', 'c-gunes']
};
const kimin = ad => ad[0] === 'a' || ad === 'vaycanina' ? 'acaba' : 'cancan', bekle = sn => new Promise(r => setTimeout(r, sn * 1000));
let sohbet = 0;
async function replik(k) {
  const d = DOST[k], bu = ++sohbet; for (const o of Object.values(DOST)) o.el.classList.remove('saskin'); d.el.classList.add('saskin'); // dokununca hemen kıpırdasın
  if (!d.torba.length) { d.torba = [...new Set(REPLIK[k])].sort(() => Math.random() - .5); if (d.torba.at(-1) === d.son) d.torba.reverse(); }
  let s = d.torba.pop(); if (d.ilk) { if (s !== d.ilk) { d.torba = d.torba.filter(x => x !== d.ilk); d.torba.unshift(s); } s = d.ilk; d.ilk = ''; } d.son = s;
  for (const ad of s.split('+')) {
    if (ad === 'kus') { kusSoyle(kuslar[Math.random() * kuslar.length | 0]); await bekle(1.05); if (bu !== sohbet) return; continue; }
    const el = DOST[kimin(ad)].el; el.classList.add('saskin'); const sn = await Ses.soyle(ad); if (bu !== sohbet) return; await bekle(sn || 1.3); if (bu !== sohbet) return; el.classList.remove('saskin'); await bekle(.12); if (bu !== sohbet) return;
  }
}
for (const k in DOST) DOST[k].el.addEventListener('click', () => { Ses.uyan(); replik(k); });
const sesDugme = $('#ses'), sesYaz = () => sesDugme.setAttribute('aria-pressed', Ses.acik);
sesDugme.addEventListener('click', () => { Ses.degistir(); sesYaz(); Ses.tik(); }); sesYaz();

// ---- döngü ----
let once = 0, anaAcik = true;
function kare(ms) {
  if (!anaAcik) return;
  const t = ms / 1000, dt = Math.min(.05, t - once); once = t;
  for (const k of kartlar) if (!k.o.hazir) {
    if (k.bitis && ms > k.bitis) { k.bitis = 0; k.hedef = .5; k.im.textContent = 'Boyanıyor…'; k.el.classList.remove('sevin'); }
    const f = k.hedef - k.oran; k.oran += Math.sign(f) * Math.min(Math.abs(f), dt * (k.hedef === 1 ? .62 : .45)); sinir(k, durgun ? k.sira : t);
  }
  for (const k of kuslar) kusUcur(k, durgun ? 1 : t);
  requestAnimationFrame(kare);
}
requestAnimationFrame(kare);
// Kayıtlar ilk dokunuşa hazır olsun.
addEventListener('load', () => setTimeout(() => ['mmm', 'b-gun1', 'b-gun2', 'b-gun3', 'b-gun4', 'b-gun5', 'b-gunler', 'b-selam', 'b-gozlerim', 'b-mutlu', 'gunebakan', 'gunaydin', 'vaycanina', 'cancan', 'yasasin', 'tutun', 'gungun', 'gunaydin1', 'dahahizli', 'dusmedim', 'beklerim', 'buradayim', ...KUS_SOZ.map(s => 'm-' + s), ...new Set(Object.values(REPLIK).flat().flatMap(s => s.split('+')).filter(s => s !== 'kus'))].forEach(Ses.indir), 300));
// Oyun açılınca ana ekranın döngüsü durur, dönünce sürer.
const Ana = { dur() { anaAcik = false; sohbet++; Ses.sus(); document.body.classList.add('oyunda'); }, don() { document.body.classList.remove('oyunda'); if (!anaAcik) { anaAcik = true; requestAnimationFrame(kare); } } };
