// 4. grup: Kayıp Eşya Bürosu. Nesnelerin kuralları tur2.js içinde.
// seri + sayitas: taşlara sırayla bas   bant: taşıma bandı, kol onu ters çevirir   yuk (bant) + gise: eşyayı şekline göre kutusuna koy
// tus: geri / dur / ileri, ci'dekileri yönetir (asansor, koprup, fidan, bant)   kagit: Noktalı Çizgi'yle yırtılır   boyakap + yikama + boyakapi: renk karıştır
'use strict';
(function (B, D) {
  const K = B.buro = { ad: 'Kayıp Eşya Bürosu', b: [] }, bagla = b => D.bagla(K, { ...b, kapiR: 'kapi-b' });
  const sira = (ad, taslar, x, y, once, sonra) => [{ t: 'seri', ad, x, y, ci: taslar.filter(q => q[3]).sort((a, b) => a[3] - b[3]).map(q => ad + q[0]), once, sonra }, ...taslar.map(q => ({ t: 'sayitas', ad: ad + q[0], l: ad, no: q[0], x: q[1], y: q[2] }))];
  const kap = (x, ust, alt, ci) => ({ t: 'kapak', x, y: ust, w: 46, h: alt - ust, ci, r: 'kapakb' });
  bagla({
    ad: 'Sıra Numaranız?', tema: 'buro', w: 6100, h: 860, zem: 600, tav: -500, bas: [140, 600], kapi: [5800, 600],
    yer: [[-200, 600, 1700, 500], [1760, 600, 1500, 500], [3260, 360, 1000, 740], [4500, 600, 1800, 500]],
    tek: [[1545, 520, 170], [2075, 180, 150], [3080, 480, 130], [3560, 20, 170], [4000, -90, 180]],
    n: [...sira('a', [[2, 560, 520, 2], [1, 740, 520, 1], [3, 920, 520, 3]], 1123, 60, '105', '106'), kap(1100, 130, 600, ['a']),
      { t: 'tanik', x: 1320, y: 600, r: 'kemer' },
      ...sira('b', [[10, 1960, 520, 1], [30, 2150, 405, 3], [20, 2340, 520, 2], [40, 2340, 290, 4], [25, 2530, 405]], 2803, 60, '106', '107'), kap(2780, 130, 600, ['b']),
      { t: 'zik', x: 3480, y: 360, ust: -20 }, { t: 'yay', x: 4090, y: 360 },
      ...sira('c', [[107, 4720, 520, 3], [701, 4900, 405], [105, 5060, 520, 1], [108, 5060, 290], [106, 5240, 405, 2]], 5503, 60, '107', '108'), kap(5480, 130, 600, ['c'])],
    esya: [{ x: 2150, y: 116, r: 'zimba' }, { x: 3645, y: -44, r: 'atac' }, { x: 4090, y: -154, r: 'termos' }],
    yardim: [[1240, 600], [1840, 600], [2900, 600], [3340, 360], [4580, 600], [5600, 600]],
    soz: [[60, 400, 'k', { cancan: 'Tabelada bir sayı var. Kıpırdamıyor!', amca: 'Sıra alalım, evladım. Uzun sürer.', acaba: 'Bu büroyu tanıyorum. Yedi yıldır aynı sayı.' }],
      [410, 900, 'i', 'Numaralı taşlara küçükten büyüğe bas.'],
      [1500, 1740, 'an', 'Kahramanımız bir form doldurdu. Sonra o formun formunu.'],
      [1800, 2050, 'k', { cancan: 'On, yirmi, otuz! Araya bir kaçak girmiş.', amca: 'Onar onar sayalım, evladım.', acaba: 'İçlerinden biri sıraya uymuyor.' }],
      [2900, 3060, 'k', { cancan: 'Sayı değişti! Gördün mü?', amca: 'Yüz yedi oldu, evladım. Durdu.', acaba: 'Yüz yedi. Yine takıldı.' }],
      [4560, 4680, 'an', 'Herkes yüz yediyi bekliyordu. Yüz yedi de bekliyordu.'],
      [5000, 5200, 'k', { cancan: 'Yedi yüz bir mi? O ters yazılmış!', amca: 'Yüz yediyi arıyoruz. Tersini değil.', acaba: 'Yedi yüz bir: Sahte kimlik.' }],
      [5600, 5760, 'k', { cancan: 'Yüz sekiz! Tabela ilerledi!', amca: 'Yüz yedi rahatladı, evladım.', acaba: 'Yüz yedi dosyası kapandı.' }]],
  });
  const es = (d, x, y, bant) => ({ t: 'yuk', x, y: y - 44, deger: d, r: 'y-' + d, el: 1, bant }), kutu = (ad, d, x, y) => ({ t: 'gise', ad, deger: d, x, y });
  bagla({
    ad: 'Taşıma Bandı', tema: 'buro', w: 6500, h: 860, zem: 600, tav: -500, bas: [140, 600], kapi: [6250, 180],
    yer: [[-200, 600, 900, 500], [1300, 600, 500, 500], [2500, 600, 2700, 500], [5900, 180, 800, 920]],
    tek: [[920, 420, 150], [3180, 180, 170], [4560, 250, 170], [4770, 20, 170]],
    n: [{ t: 'bant', ad: 'b1', x: 720, y: 600, w: 560, v: 170 }, { t: 'kol', x: 1690, y: 600, ci: ['b2'] }, { t: 'bant', ad: 'b2', x: 1820, y: 600, w: 660, v: -420 },
      { t: 'bant', ad: 'b3', x: 2680, y: 520, w: 460, v: 110 }, es('daire', 2760, 520, 'b3'), es('kare', 2980, 520, 'b3'), kutu('k1', 'kare', 3250, 600), kutu('k2', 'daire', 3400, 600), kap(3520, 60, 600, ['k1', 'k2']),
      { t: 'zik', x: 3120, y: 600, ust: 150 },
      { t: 'bant', ad: 'b4', x: 3700, y: 520, w: 560, v: -130 }, { t: 'bant', ad: 'b5', x: 3760, y: 390, w: 440, v: 130 }, es('ucgen', 3800, 520, 'b4'), es('yildiz', 4080, 520, 'b4'), es('tuhaf', 3950, 390, 'b5'),
      kutu('k3', 'yildiz', 4360, 600), kutu('k4', 'ucgen', 4510, 600), kutu('k5', 'tuhaf', 4680, 600), { t: 'yay', x: 4840, y: 600 }, kap(4960, -120, 600, ['k3', 'k4', 'k5']),
      { t: 'bant', ad: 'b6', x: 5180, y: 490, w: 330, v: -150 }, { t: 'bant', ad: 'b7', x: 5440, y: 380, w: 300, v: 150 }, { t: 'bant', ad: 'b8', x: 5600, y: 270, w: 270, v: -110 }],
    esya: [{ x: 995, y: 356, r: 'kulaklik' }, { x: 3270, y: 116, r: 'hesap' }, { x: 4860, y: -44, r: 'ayicik' }],
    yardim: [[1380, 600], [2580, 600], [3640, 600], [5060, 600], [5980, 180]],
    soz: [[60, 420, 'k', { cancan: 'Yol kendi kendine yürüyor!', amca: 'Oh! Ayağım yok ama yorulmuştum.', acaba: 'Kayıp eşyalar buradan geçiyor.' }],
      [1360, 1660, 'i', 'Bu bant ters gidiyor. Kolu {yt} ile çek.'],
      [2540, 2720, 'i', 'Eşyayı {yt} ile al. Şekli aynı olan kutuya {yt} ile koy.'],
      [3600, 3760, 'k', { cancan: 'Bu eşyanın şekli ne? Hiçbir şeye benzemiyor!', amca: 'O ne evladım? Bana gülümsüyor.', acaba: 'Tanımlanamayan nesne. En sevdiğim tür.' }],
      [4540, 4760, 'an', 'Kutuda “Ne olduğu belli olmayanlar” yazıyordu. En dolusu oydu.'],
      [5050, 5170, 'k', { cancan: 'Bantların üstünden yukarı!', amca: 'Merdiven niyetine bant, evladım.', acaba: 'Üç bant. Üçü de başka yöne.' }],
      [5980, 6200, 'k', { cancan: 'O kutudakilerin adını kim koyacak?', amca: 'Adı yoksa bekler, evladım.', acaba: 'Adsızların kutusu. Bunu unutmam.' }]],
  });
  const tus = (k, x, y, ci) => ({ t: 'tus', k, x, y, ci });
  bagla({
    ad: 'Kumanda Kimde?', tema: 'buro', w: 6900, h: 860, zem: 600, tav: -900, bas: [140, 600], kapi: [6650, -200],
    yer: [[-200, 600, 1000, 500], [800, 250, 800, 850], [2300, 250, 900, 850], [3900, 250, 700, 850], [4600, -200, 900, 1300], [6100, -200, 1000, 1300]],
    tek: [[980, 140, 150], [1180, 30, 170], [2225, 345, 75], [2720, 140, 150], [2940, 30, 170], [4900, -310, 130], [5100, -420, 170]],
    n: [tus('ileri', 540, 600, ['f1']), { t: 'fidan', ad: 'f1', x: 700, y: 600, ust: 215 }, { t: 'tanik', x: 330, y: 600, r: 'kumanda', m: ['Üç düğmem var. Hepsi önemli.', 'Dün geceyi iki kere izledim.', 'Durdurma beni. Tam güzel yerindeyim.'] },
      tus('dur', 1510, 250, ['s1', 's2']), { t: 'asansor', ad: 's1', x: 1690, w: 170, y0: 600, y1: 0, per: 3.2 }, { t: 'asansor', ad: 's2', x: 1990, w: 170, y0: 600, y1: 0, per: 3.2, f: .03 },
      { t: 'tanik', x: 2480, y: 250, r: 'kemer', m: ['Kumandayı kim oynatıyor?', 'Numaranızıalınızsırayageçiniz! Pardon. Hızlı bastınız.', 'Lütfen beni geri sarmayın. Yoruluyorum.'] },
      tus('geri', 2960, 250, ['kp']), tus('dur', 3100, 250, ['kp']), { t: 'koprup', ad: 'kp', x: 3200, y: 250, w: 700 },
      tus('ileri', 4330, 250, ['f2']), { t: 'fidan', ad: 'f2', x: 4505, y: 250, ust: -235, sn: 4.2 },
      tus('dur', 5400, -200, ['b1']), { t: 'bant', ad: 'b1', x: 5520, y: -200, w: 560, v: -430 }],
    esya: [{ x: 1265, y: -34, r: 'telefon' }, { x: 3025, y: -34, r: 'takvim' }, { x: 5185, y: -484, r: 'disfirca' }],
    yardim: [[880, 250], [2380, 250], [3980, 250], [4680, -200], [6180, -200]],
    soz: [[60, 280, 'k', { cancan: 'Kumandanın düğmeleri yerde!', amca: 'Ben hep yanlışına basarım, evladım.', acaba: 'Üç düğme. Üç şüpheli.' }],
      [420, 640, 'i', 'Düğmeye {yt} ile bas, sonra fidanın yaprağına çık. Zaman hızlanır!'],
      [1300, 1500, 'i', 'Asansörler çok hızlı. Alçaldıklarında {yt} ile durdur, yine basınca yürür.'],
      [2700, 2940, 'k', { cancan: 'Köprü yıkıldı! Geri saralım!', amca: 'Az önce buradaydı, evladım.', acaba: 'Köprü kayıp. Yirmi saniye önce vardı.' }],
      [2945, 3080, 'i', 'Önce geri sar. Köprü kurulunca hemen durdur!'],
      [3980, 4260, 'an', 'Film burada koptu. Kimse fark etmedi.'],
      [4700, 5000, 'k', { cancan: 'Bir günde ağaç oldu!', amca: 'Çiçeklerim kıskandı, evladım.', acaba: 'Fidan üç saniyede büyüdü. Not aldım.' }],
      [5250, 5480, 'k', { cancan: 'Bu bant çok hızlı. Duraklat!', amca: 'Şunu bir durdurun, evladım.', acaba: 'Bandı durdurursam yürürüm. Basit.' }],
      [6180, 6500, 'k', { cancan: 'Keşke pazar gününü de durdursak!', amca: 'Güzel şeyi geri sarmak lazım.', acaba: 'Zaman ifadesi alındı. Sıradaki!' }]],
  });
  const kg = (x, y, h) => ({ t: 'kagit', x, y, w: 26, h }), yk = (x, y, w) => ({ t: 'kagit', x, y, w, h: 24 });
  bagla({
    ad: 'Noktalı Çizgi', tema: 'buro', w: 6300, h: 1240, zem: 960, tav: -500, bas: [140, 600], kapi: [6050, 250],
    yer: [[-200, 600, 2200, 640], [860, -500, 76, 860], [1500, -500, 76, 860], [2000, 960, 1400, 280], [2170, 600, 330, 180], [2500, -500, 200, 1280], [3400, 600, 900, 640], [4300, 250, 2200, 990], [4700, -500, 76, 560], [5560, -500, 76, 560], [1130, 360, 90, 28]],
    tek: [[2880, 850, 140], [3060, 740, 130], [3230, 660, 130], [3700, 470, 150], [3930, 370, 200]],
    n: [{ t: 'cizgi', x: 500, y: 516, g: 'noktali' }, kg(885, 360, 240), kg(1475, 360, 240), kg(1525, 360, 240), kg(1576, 360, 240), yk(2000, 600, 170), kg(2240, 780, 180), kg(2600, 780, 180),
      { t: 'zik', x: 1240, y: 600, ust: 330 }, { t: 'tanik', x: 1760, y: 600, r: 'kemer', m: ['Şu duvarı dün çizdirmiştik.', 'Yırtınız. Ama düzgün yırtınız.', 'Yırtılan duvar için form var. Formu da yırtabilirsiniz.'] },
      { t: 'tanik', x: 3560, y: 600, r: 'kust', m: ['Mmmevrak! Mmmiyam mmmiyam!', 'Mmmmühür de yedim. Mmmübarek!'] },
      kg(4725, 60, 190), kg(5210, -60, 310), kg(5585, 60, 190), { t: 'yay', x: 5040, y: 250 }],
    esya: [{ x: 1165, y: 296, r: 'klasor' }, { x: 2350, y: 896, r: 'buyutec' }, { x: 5190, y: -124, r: 'zarf' }],
    yardim: [[1000, 600], [1680, 600], [2300, 960], [2800, 960], [3480, 600], [4380, 250], [5700, 250]],
    soz: [[60, 400, 'k', { cancan: 'Noktalar yürüyor! Tık tık tık tık.', amca: 'Bak evladım, nokta nokta kaçıyor.', acaba: 'Kesik kesik bir iz. Şifre olabilir.' }],
      [600, 840, 'i', 'Noktalı kâğıdı {yt} ile yırt.'],
      [1360, 1460, 'k', { cancan: 'Yine duvar. Bakalım arkasında ne var!', amca: 'Yırtalım evladım. Yavaşça.', acaba: 'Duvarın arkasında duvar kokusu alıyorum.' }],
      [1620, 1720, 'an', 'Duvarın arkasında duvar vardı. Onun arkasında da duvar.'],
      [1840, 1980, 'i', 'Yerdeki kâğıdın üstünde de {yt} işe yarar.'],
      [2700, 2950, 'k', { cancan: 'Büronun altında büro varmış!', amca: 'Burası serin, evladım.', acaba: 'Gizli geçit. Arşivde kayıtlı değil.' }],
      [4380, 4660, 'k', { cancan: 'Dört çizgi oldu! Bir tane kaldı.', amca: 'Dördü bulduk, evladım. Biri eksik.', acaba: 'Dört çizgi bulundu. Son şüpheli yuvarlak.' }],
      [5680, 5960, 'k', { cancan: 'Eski sayfalarda da kâğıt duvar vardı!', amca: 'Şehir’deki kâğıdı hatırlıyor musun?', acaba: 'Eski sayfalarda yırtılacak kâğıt kalmıştı.' }]],
  });
  const kp = (r, x, y) => ({ t: 'boyakap', r, x, y }), kd = (r, x, ust, alt) => ({ t: 'boyakapi', r, x, y: ust, w: 50, h: alt - ust }), yika = (x, y) => ({ t: 'yikama', x, y });
  bagla({
    ad: 'Renksiz Arşiv', tema: 'arsiv', w: 6500, h: 860, zem: 600, tav: -700, bas: [140, 600], kapi: [6250, 0],
    yer: [[-200, 600, 2500, 500], [2300, 250, 900, 850], [3200, 600, 1500, 500], [4700, 300, 500, 800], [5200, 0, 1500, 1100]],
    tek: [[1950, 470, 130], [2130, 350, 130], [2560, 110, 150], [2790, -20, 170], [3560, 470, 150], [3790, 350, 150], [3560, 230, 170], [4440, 485, 110], [4570, 380, 110], [4960, 190, 90], [5080, 90, 90], [5600, -140, 150], [5840, -260, 170]],
    n: [{ t: 'firca', genis: 1, x: 0, y: 0 }, { t: 'tanik', x: 330, y: 600, r: 'kemer', m: ['Boya için ödenek bekliyoruz. Yedi yıldır.', 'Üç kova var. Altı kapı var. Kolay gelsin.', 'Ben siyah beyaz da güzelim.'] },
      kp('m', 620, 600), kd('m', 860, 160, 600), kp('s', 1080, 600), kp('m', 1240, 600), yika(1400, 600), kd('ms', 1640, 160, 600),
      kp('k', 2400, 250), kp('s', 2560, 250), yika(2720, 250), kd('ks', 2960, -260, 250),
      kp('s', 3865, 350), kp('m', 3640, 230), kp('k', 3330, 600), yika(3480, 600), kd('km', 4080, 0, 600), kd('s', 4330, 0, 600),
      kp('m', 5300, 0), yika(5440, 0), kp('k', 5580, 0), kd('k', 5960, -560, 0)],
    esya: [{ x: 2875, y: -84, r: 'rulo' }, { x: 3625, y: 166, r: 'palet' }, { x: 5900, y: -324, r: 'onluk' }],
    yardim: [[960, 600], [1760, 600], [2380, 250], [3280, 600], [4460, 600], [5260, 0], [6060, 0]],
    soz: [[60, 280, 'k', { cancan: 'Renkler nereye gitmiş? Her yer gri!', amca: 'Bu oda solmuş, evladım.', acaba: 'Renk yok. İpucu da gri.' }],
      [480, 800, 'i', 'Fırçayı kovaya {yt} ile batır, kapıyı {yt} ile boya.'],
      [960, 1200, 'i', 'İki renk karışınca yeni renk olur. Mavi ile sarı ne yapar?'],
      [1740, 1900, 'k', { cancan: 'Mavi, sarı, yeşil! Oldu!', amca: 'Yeşil çıktı evladım. Çayır gibi.', acaba: 'Mavi artı sarı eşittir yeşil. Kanıtlandı.' }],
      [2330, 2380, 'k', { cancan: 'Bu kapı turuncu istiyor. Güneş gibi!', amca: 'Turuncu, evladım. Mandalina rengi.', acaba: 'Turuncu. Gözlerimden biri gibi.' }],
      [3240, 3420, 'i', 'Üç renk birden çamur olur. Suyla {yt} yıka, baştan dene.'],
      [4180, 4300, 'an', 'Ve sarı kapı yalnız sarı istedi. Fırçanın temiz olması iyiydi.'],
      [5240, 5480, 'k', { cancan: 'Son kapı! Tek renk istiyor.', amca: 'Kırmızı yeter, evladım. Karıştırma.', acaba: 'Bazen tek renk yeter.' }],
      [6040, 6200, 'k', { cancan: 'Gökkuşağı gibi oldu! Çerçeveletelim.', amca: 'Ne güzel boyadın, evladım.', acaba: 'Altı kapı, altı renk. Arşiv uyandı.' }]],
  });
  bagla({
    ad: 'Evrak', kisa: 'Evrak', tema: 'buro', boss: true, w: 1900, h: 760, zem: 600, bas: [140, 600], kapi: null,
    yer: [[-200, 600, 2300, 400]], n: [{ t: 'evrak', genis: 1, x: 1560, y: 600, gx: [440, 690, 940, 1190], form: ['4', '7', '9', '110'], iste: [2, 0, 1] }], esya: [],
    soz: [[20, 280, 'k', { cancan: 'Kâğıttan bir adam! Kâğıttan koca bir adam!', amca: 'Bu kadar kâğıt bana da gelmişti.', acaba: 'Evrak Bey. Kendisi de bir evrak.' }]],
    ipucu: 'İstediği formu gişeden {yt} ile al, Evrak’a götür.',
  });
})(typeof module !== 'undefined' ? (module.exports = {}) : (window.Bolumler = window.Bolumler || {}), typeof Dunya !== 'undefined' ? Dunya : require('../tur2.js'));
