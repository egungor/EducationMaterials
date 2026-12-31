// 5. grup: Arka Sayfalar. Nesnelerin kuralları tur3.js içinde.
// ikiz + plaka: ters ikizle aynı anda işaretlere bas   toplam: sayıları 10 yap, köprü olsun   yarim: eksik çizgiyi bul (dogru yoksa zaten tamam)
// agir: Yuvarlak takılınca tekerlenir (bin: üstüne binince gider)   bekci: gözü açıkken kıpırdama
'use strict';
(function (B, D) {
  const K = B.arka = { ad: 'Arka Sayfalar', b: [] }, bagla = b => D.bagla(K, { ...b, kapiR: 'kapi-k' });
  const kap = (ad, x, ust, alt, ci) => ({ t: 'kapak', ad, x, y: ust, w: 44, h: alt - ust, ci, r: 'kapakk' });
  // ikiz odası: kahramanın odası [a, d], kapak d'de, ikizin odası [d + 60, e]
  const oda = (no, a, d, e, bas, sen, o) => [{ t: 'ikiz', ad: 'i' + no, x: bas, y: 600, z: [a, d], al: [d + 60, e], l: 'k' + no }, { t: 'plaka', ad: 'p' + no, x: sen, y: 600 }, { t: 'plaka', ad: 'q' + no, x: o, y: 600, i: 'i' + no }, kap('k' + no, d, 60, 600, ['p' + no, 'q' + no])];
  bagla({
    ad: 'Ters Sayfa', tema: 'kareli', w: 6500, h: 860, zem: 600, tav: -500, bas: [140, 600], kapi: [6250, 600],
    yer: [[-200, 600, 1800, 500], [1760, 600, 1300, 500], [3240, 600, 1360, 500], [4760, 600, 2000, 500]],
    tek: [[1210, 470, 140], [1380, 350, 150], [2560, 300, 170], [3960, 470, 130], [4120, 350, 130], [3960, 230, 160]],
    n: [...oda(1, 440, 900, 1500, 1330, 700, 1070), ...oda(2, 1840, 2380, 2900, 2800, 2240, 2470), ...oda(3, 3300, 3780, 4460, 4400, 3735, 3910), ...oda(4, 4860, 5480, 6120, 5900, 5180, 5840),
      { t: 'zik', x: 2700, y: 600, ust: 270 }],
    esya: [{ x: 1455, y: 286, r: 'ayna' }, { x: 2640, y: 236, r: 'boncuk' }, { x: 4040, y: 166, r: 'yapboz' }],
    yardim: [[1540, 600], [1820, 600], [2960, 600], [3280, 600], [4520, 600], [4820, 600], [6160, 600]],
    soz: [[60, 380, 'k', { cancan: 'Defterin arkası! Yazılar ters!', amca: 'Buraya hiç gelmemiştim, evladım.', acaba: 'Arka sayfa. Kimse bakmaz. Ben bakarım.' }],
      [470, 690, 'i', 'Sen sağa gidince ikizin sola gider. İkiniz de işarete basın!'],
      [1560, 1600, 'an', 'Ve tersten yaşadılar mutlu hep.'],
      [1880, 2200, 'k', { cancan: 'O duvara dayanınca duruyor. Ben yürüyorum!', amca: 'O durur, ben giderim, evladım.', acaba: 'İkizim duvara çarpıyor. Not aldım.' }],
      [3320, 3600, 'i', 'Kapıya dayan ve yürümeye devam et. İkizin yürümeyi sürdürür.'],
      [4900, 5150, 'i', 'Kapıya kadar yürü, sonra geri gel. Aranızdaki mesafe değişir.'],
      [6130, 6230, 'k', { cancan: 'Ters ikizim beni özleyecek. Yani özlemeyecek!', amca: 'Güle güle dedi. Demek hoş geldin.', acaba: 'İkizim masum. Yani suçlu. Yani masum.' }]],
  });
  const say = (d, x, y, ad) => ({ t: 'yuk', ad: ad || 's' + d + '_' + x, x, y: y - 34, deger: d, ciz: 'sayiblok', el: 1 });
  bagla({
    ad: 'Toplama Köprüsü', tema: 'kareli', w: 7200, h: 860, zem: 600, tav: -500, bas: [140, 600], kapi: [6950, 600],
    yer: [[-200, 600, 1100, 500], [1500, 600, 1000, 500], [3100, 600, 1200, 500], [4900, 600, 1100, 500], [6600, 600, 900, 500]],
    tek: [[1950, 470, 130], [2130, 350, 150], [1950, 230, 150], [3380, 470, 130], [3560, 350, 130], [3560, 110, 190], [5250, 470, 120], [5420, 350, 140], [5250, 230, 140], [6720, 470, 130], [6860, 350, 150]],
    n: [{ t: 'toplam', ad: 't1', sayi: 7, x: 900, y: 600, w: 600 }, say(4, 400, 600), say(3, 600, 600),
      { t: 'toplam', ad: 't2', sayi: 8, x: 2500, y: 600, w: 600 }, say(3, 1700, 600), say(1, 1850, 600), say(2, 2200, 350),
      { t: 'toplam', ad: 't3', sayi: 5, x: 4300, y: 600, w: 600 }, say(4, 3250, 600), say(6, 3900, 600), say(5, 3650, 110), { t: 'zik', x: 3780, y: 600, ust: 80 },
      { t: 'toplam', ad: 't4', sayi: 1, x: 6000, y: 600, w: 600 }, say(2, 5050, 600), say(3, 5310, 470), say(4, 5490, 350), say(7, 5650, 600)],
    esya: [{ x: 2025, y: 166, r: 'abakus' }, { x: 5320, y: 166, r: 'domino' }, { x: 6935, y: 286, r: 'kumbara' }],
    yardim: [[1580, 600], [3180, 600], [4980, 600], [6680, 600]],
    soz: [[60, 300, 'k', { cancan: 'Ödev: Toplamı on yapan sayıları bul!', amca: 'Ödev varmış, evladım. Kolay gelsin.', acaba: 'Sayılar birini arıyor. Kayıp dosyası.' }],
      [320, 560, 'i', 'Sayıyı {yt} ile al, uçurumun başındaki sayıya {yt} ile ver. Toplam 10 olsun.'],
      [1540, 1680, 'an', 'Üç ile yedi bir daha ayrılmadı.'],
      [2330, 2430, 'k', { cancan: 'Sekizin arkadaşı kim? Parmaklarımla sayayım.', amca: 'Sekize ne eklesek, evladım?', acaba: 'Sekiz. Eksik olan küçük bir sayı.' }],
      [3150, 3300, 'k', { cancan: 'Beş yalnız kalmış. Bir beş daha lazım!', amca: 'Beşe beş yakışır, evladım.', acaba: 'Beşin ikizi aranıyor. Yukarıda olabilir.' }],
      [4960, 5180, 'i', 'Bir sayı yetmezse bir tane daha ver. İki, üç sayı da toplanır.'],
      [6660, 6850, 'k', { cancan: 'Üç kişi el ele! Kocaman on oldu!', amca: 'Kalabalık olunca güzel, evladım.', acaba: 'Dört sayı, bir on. Kusursuz plan.' }]],
  });
  const ya = (r, dogru, x, y, o) => ({ t: 'yarim', ad: r, r, dogru, x, y, ...o });
  bagla({
    ad: 'Yarım Kalanlar Köyü', kisa2: 'Köy', tema: 'kareli', w: 7000, h: 860, zem: 600, tav: -900, bas: [140, 600], kapi: [6750, 0],
    yer: [[-200, 600, 1300, 500], [1100, 300, 700, 800], [2700, 300, 800, 800], [3500, -100, 500, 1200], [5000, 0, 2200, 1100]],
    tek: [[520, 490, 90], [1290, 190, 130], [1450, 80, 150], [3160, 190, 120], [2960, 80, 150], [5480, -110, 130], [5660, -220, 150]],
    n: [ya('ev', 'zikzak', 780, 600, { bas: 0, sirt: [270, 218], u: 100 }), { t: 'tanik', x: 300, y: 600, r: 'y-tuhaf', boy: 100, m: ['Bizi çizerken yemek hazır olmuş.', 'Kimse geri dönmedi. Yemek güzelmiş.', 'Ben yarım mıyım, bütün müyüm? Belli değil.'] },
      ya('at', 'duz', 1690, 300, { bas: 1, sirt: [150, 108], hx: 2610, v: 330 }), ya('sincap', 'kivrik', 3400, 300, { bas: 2, sirt: [130, 60], yayli: 560 }),
      ya('ucak', 'noktali', 3870, -100, { bas: 0, sirt: [190, 62], hx: 4900, v: 300 }), ya('masa', '', 5900, 0, { u: 90 }), kap('k', 6280, -560, 0, ['masa'])],
    esya: [{ x: 1525, y: 16, r: 'kurdele' }, { x: 3035, y: 16, r: 'mumboya' }, { x: 5735, y: -284, r: 'comlek' }],
    yardim: [[1180, 300], [2780, 300], [3580, -100], [5080, 0], [6360, 0]],
    soz: [[60, 220, 'k', { cancan: 'Her şey yarım! Ev bile yarım!', amca: 'Yarım kalmışlar, evladım. Üşümüşlerdir.', acaba: 'Yarım tanıklar. Yarım ifadeler.' }],
      [560, 720, 'i', '{yt} ile çizgi dene. Hangisi uyarsa o tamamlar.'],
      [1140, 1400, 'k', { cancan: 'Atın iki bacağı yok! Nasıl koşsun?', amca: 'Bacaksız da olur ama zor, evladım.', acaba: 'İki bacak kayıp. Dört değil, iki.' }],
      [1560, 1640, 'i', 'Tamamlanınca sırtına zıpla!'],
      [2740, 2950, 'an', 'At teşekkür etti. Sonra eve kadar bacaklarına baktı.'],
      [3560, 3780, 'k', { cancan: 'Tek kanatlı uçak! Yalnız dönüyormuş.', amca: 'Kanadı noktalı galiba, evladım.', acaba: 'Uçak. Kanadın yerinde kesik izler var.' }],
      [5060, 5400, 'an', 'Köyün en sonunda üç bacaklı bir masa oturuyordu. Yani duruyordu.'],
      [6340, 6650, 'k', { cancan: 'Masa haklı. O zaten tamammış!', amca: 'Herkesi düzeltmek gerekmez, evladım.', acaba: 'Eksik sandım. Değilmiş. Özür diledim.' }]],
  });
  const ag = (ad, x, y, hx, o) => ({ t: 'agir', ad, x, y, hx, ...o });
  bagla({
    ad: 'Yuvarlak', tema: 'kareli', w: 7300, h: 1000, zem: 600, tav: -900, bas: [140, 600], kapi: [7050, -120],
    yer: [[-200, 600, 1500, 600], [820, -600, 260, 1040], [1650, 600, 750, 600], [2150, 330, 500, 870], [3900, 330, 1600, 870], [5150, -120, 2300, 1320], [4300, -600, 260, 670], [6200, -720, 260, 440]],
    tek: [[2320, 110, 150], [2480, 0, 130], [3100, 60, 170], [5010, 65, 110], [4850, -45, 110], [5560, -240, 120], [5700, -340, 150]],
    n: [{ t: 'cizgi', x: 480, y: 516, g: 'yuvarlak' }, ag('a', 890, 600, 1430, { w: 120, h: 160, hy: 760 }),
      ag('b', 1760, 600, 2020, { w: 120, h: 140 }), ag('araba', 2420, 330, 3690, { w: 200, h: 96, r: 'araba', bin: 1, v: 330 }),
      ag('c', 4370, 330, 4860, { w: 120, h: 150 }), ag('d', 4370, 180, 4990, { w: 120, h: 110, alt: 'c', yere: 330 }), { t: 'kagit', x: 6317, y: -280, w: 26, h: 160 }, { t: 'yay', x: 6020, y: -120 }],
    esya: [{ x: 2545, y: -64, r: 'kaykay' }, { x: 3185, y: -4, r: 'balon' }, { x: 5775, y: -404, r: 'misket' }],
    yardim: [[1180, 600], [1720, 600], [2230, 330], [3980, 330], [5230, -120], [6560, -120]],
    soz: [[60, 380, 'k', { cancan: 'Bir şey yuvarlanıyor. Kendi kendine!', amca: 'Dön dön dur, evladım. Başın döner.', acaba: 'Son şüpheli. Köşesi yok, saklanamaz.' }],
      [600, 860, 'i', 'Ağır kutunun yanında {yt} bas, altına tekerlek girsin.'],
      [1170, 1290, 'k', { cancan: 'Kutu gitti, çukur doldu!', amca: 'Bir taşla iki kuş, evladım.', acaba: 'Kutu engeldi. Şimdi köprü.' }],
      [2180, 2300, 'k', { cancan: 'Arabanın tekerleri kare!', amca: 'Kare tekerlek bel ağrıtır, evladım.', acaba: 'Kare tekerlek. Kim çizdi bunu?' }],
      [2310, 2360, '#3', 'Tekerim kare. Biraz sarsıyor.'],
      [2362, 2420, 'i', 'Arabaya da tekerlek tak, sonra üstüne bin.'],
      [3960, 4200, 'an', 'Araba ilk kez sarsılmadı. Biraz özledi.'],
      [4580, 4720, 'i', 'Kutular basamak olur. Alttakini gönder, üstteki iner.'],
      [5220, 5480, 'k', { cancan: 'Beş çizgi! Hepsi bizde!', amca: 'Beşi bir yerde, evladım. Bayram gibi.', acaba: 'Beş çizgi tamam. Ya Karalama?' }],
      [6540, 6800, 'k', { cancan: 'Eski sayfalarda ağır kutular vardı!', amca: 'O kutuları hatırladın mı, evladım?', acaba: 'Eski sayfalardaki kutular. Artık açılır.' }]],
  });
  const bek = (a, b, x, o) => ({ t: 'bekci', z: [a, b], x, y: 600, kap: 2.3, ac: 1.7, ...o });
  bagla({
    ad: 'Cetvel Karakolu', tema: 'kareli', w: 7000, h: 860, zem: 600, tav: -500, bas: [140, 600], kapi: [6750, 600],
    yer: [[-200, 600, 7400, 500], [3420, 535, 60, 65], [3760, 535, 60, 65], [4080, 535, 60, 65]],
    tek: [[1540, 480, 130], [1700, 360, 150], [2960, 480, 120], [2790, 360, 140], [4550, 480, 130], [4720, 360, 130], [4550, 240, 150]],
    n: [bek(640, 1400, 1020), { t: 'tanik', x: 400, y: 600, r: 'corap', boy: 90, m: ['Beni de ölçtüler. Yamuk çıktım.', 'Çorap zaten yamuk olur. Dinlemediler.', 'Dümdüz dur. Nefes al ama düz al.'] },
      bek(1900, 2720, 2310, { f: 1 }), { t: 'bant', x: 1980, y: 566, w: 640, v: 130 }, bek(3260, 4240, 3750, { kap: 2.7, ac: 1.5 }),
      bek(5000, 5600, 5300, { kap: 2.2, ac: 1.5 }), bek(5760, 6400, 6080, { kap: 1.9, ac: 1.9, f: 1.2 }), { t: 'bant', x: 5820, y: 566, w: 520, v: -70 }],
    esya: [{ x: 1775, y: 296, r: 'kalemtiras' }, { x: 2860, y: 296, r: 'pergel' }, { x: 4625, y: 176, r: 'rozet' }],
    yardim: [[1460, 600], [2780, 600], [4400, 600], [5680, 600], [6480, 600]],
    soz: [[60, 330, 'k', { cancan: 'Kulağım iki santim fazlaymış!', amca: 'Şapkamı da ölçecekler, evladım.', acaba: 'Kuyruğum soru işareti. Ölçülmez.' }],
      [480, 630, 'i', 'Bekçinin gözü açıkken kıpırdama. Kapanınca yürü!'],
      [1460, 1600, 'k', { cancan: 'Dümdüz durdum! Kulağım hariç.', amca: 'Taş gibi durdum, evladım.', acaba: 'Heykel oldum. İnandı.' }],
      [1780, 1890, 'i', 'Bant seni durduğun yerde de taşır.'],
      [2740, 2900, 'an', 'Bekçi ölçtü, yazdı, sildi, yine ölçtü.'],
      [3080, 3240, 'k', { cancan: 'Zıplarken yakalanmayayım!', amca: 'Havada durulmuyor, evladım. Denedim.', acaba: 'Zıplamadan önce göze bak.' }],
      [4380, 4700, 'k', { cancan: 'Her şey düz olunca biraz sıkıcı.', amca: 'Yamuk olan da güzeldir, evladım.', acaba: 'Düz olmak suç mu? Yamuk olmak mı?' }],
      [6440, 6700, 'k', { cancan: 'Geçtik! Kulağımla, şapkamla, her şeyimle.', amca: 'Yamuk yamuk geçtik, evladım.', acaba: 'Ölçü tutmadı. Biz tuttuk.' }]],
  });
  bagla({
    ad: 'Cetvel Bey', kisa: 'Cetvel', tema: 'kareli', boss: true, w: 1900, h: 760, zem: 600, bas: [140, 600], kapi: null,
    yer: [[-200, 600, 2300, 400]], tek: [[700, 480, 110], [840, 360, 170]], n: [{ t: 'cetvel', genis: 1, x: 1560, y: 600, gx: [420, 925, 1180], gy: 360 }], esya: [],
    soz: [[20, 280, 'k', { cancan: 'Kocaman bir cetvel! Kaşları bile düz!', amca: 'Bu bey hiç eğilmemiş, evladım.', acaba: 'Cetvel Bey. Otuz santim, sıfır gülümseme.' }]],
    ipucu: 'Düz olmayan şeyleri {yt} ile al, ölçsün diye Cetvel Bey’e götür.',
  });
})(typeof module !== 'undefined' ? (module.exports = {}) : (window.Bolumler = window.Bolumler || {}), typeof Dunya !== 'undefined' ? Dunya : require('../tur3.js'));
