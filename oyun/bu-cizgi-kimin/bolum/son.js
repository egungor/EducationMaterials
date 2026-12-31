// Son grup: Son Sayfa. Nesnelerin kuralları tur4.js içinde.
// dolas: ipi raptiyelere dola   soru: üç sözden birini seç. ardi: bölüm bitince neyin açılacağı (oyun.js)
'use strict';
(function (B, D) {
  const K = B.son = { ad: 'Son Sayfa', b: [] }, bagla = b => D.bagla(K, { ...b, kapiR: 'kapi-k' });
  bagla({
    ad: 'Dolaşık', kisa: '1', tema: 'son', boss: true, ardi: 1, ipalt: 1, w: 1640, h: 760, zem: 600, bas: [140, 600], kapi: null,
    yer: [[-200, 600, 2100, 400]], tek: [[745, 470, 150]], esya: [],
    n: [{ t: 'renk', x: 1290, y: 480, y0: 480, r: 'm' }, { t: 'renk', x: 1420, y: 350, y0: 350, r: 't' }, { t: 'renk', x: 250, y: 480, y0: 480, r: 'm' }, { t: 'renk', x: 120, y: 350, y0: 350, r: 't' },
      { t: 'dolas', genis: 1, x: 1180, y: 600, sol: 170, sag: 1470, tas: [0, 1, 2, 3], pin: { cancan: [[1060, 232], [560, 232]], amca: [[1250, 270], [380, 270]], acaba: [[1540, 262], [100, 262]] } }],
    soz: [[20, 260, 'k', { cancan: 'İpin ucu burada bitiyor. Kocaman!', amca: 'Bu kez üçümüz birlikteyiz, evladım.', acaba: 'Dosyanın son sayfası. Karalama burada.' }]],
    ipucu: 'İpi parlayan raptiyelere dolayın. Sıra her seferinde değişiyor!',
  });
  bagla({
    ad: 'İçeride', kisa: '2', tema: 'ic', ardi: 2, w: 7900, h: 1000, zem: 600, tav: -500, bas: [140, 600], kapi: [7640, 600],
    yer: [[-200, 600, 1100, 600], [1500, 600, 960, 600], [2460, 300, 760, 900], [3220, 600, 1500, 600], [3560, -700, 260, 1100], [4720, 130, 860, 1070], [5580, 600, 920, 600], [5880, -700, 260, 1140], [6850, 600, 1300, 600]],
    tek: [],
    n: [{ t: 'rap', x: 860, y: 560, hedef: [[1540, 560]] }, { t: 'yay', x: 2370, y: 600 }, { t: 'kagit', x: 3677, y: 400, w: 26, h: 200 }, { t: 'zik', x: 4666, y: 600, ust: 100 }, { t: 'agir', x: 5950, y: 600, w: 120, h: 160, hx: 6615, hy: 760 },
      { t: 'tanik', x: 1800, y: 600, r: 'cati', m: ['Ben evin eski çatısıyım. Ev iyi mi?', 'Yeni çatısı zikzak mı? Yakışmıştır.', 'Ben burada çadır oldum. Rahatım.'] },
      { t: 'tanik', x: 2860, y: 300, r: 'bacak', m: ['Biz atın eski bacaklarıyız.', 'At dört bacaklı mı oldu? Oh, iyi.', 'Biz de dansa başladık. Sol, sağ, sol.'] },
      { t: 'tanik', x: 4090, y: 600, r: 'corap', m: ['Yedi yıl bekledim. Değdi.'] }, { t: 'tanik', x: 4260, y: 600, r: 'corapes', m: ['Ben makinede sanıyordum. İpteymişim.'] }],
    esya: [], yardim: [[1560, 600], [2560, 300], [3300, 600], [3900, 600], [4800, 130], [5660, 600], [6200, 600], [6950, 600]],
    soz: [[60, 380, 'k', { cancan: 'İpin içindeyiz! Yumuşacık!', amca: 'Örgü gibi, evladım. Kazak çıkar bundan.', acaba: 'İçerideyiz. Dosyada böyle bir yer yok.' }],
      [420, 700, 'i', 'Burada beş çizginin beşi de lazım. {yt}'],
      [1540, 1700, 'k', { cancan: 'Kaybolan her şey buradaymış!', amca: 'Demek hepsi burada saklanmış.', acaba: 'Kayıplar bulundu. Hepsi iyi görünüyor.' }],
      [3940, 4060, '#8', 'Neredeydin?'], [4110, 4200, '#7', 'Sen neredeydin?'], [4320, 4460, 'an', 'İki çorap uzun uzun sustu. Sonra yan yana durdular.'],
      [4800, 5200, 'k', { cancan: 'Hiçbiri korkmuyor. Garip.', amca: 'Bunları kimse çalmamış, evladım. Saklamış.', acaba: 'Çalınan eşya bu kadar mutlu olmaz.' }],
      [6900, 7150, 'k', { cancan: 'Ortası boş. Bomboş.', amca: 'En içinde kimse yok, evladım.', acaba: 'Ortada yalnız bir soru var.' }], [7260, 7500, 'an', 'İpin tam ortasında bir ses vardı. Çok küçük bir ses.']],
  });
  bagla({
    ad: 'Soru', kisa: '3', tema: 'son', boss: true, ardi: 3, sozS: 2.6, w: 1760, h: 760, zem: 600, bas: [120, 600], kapi: null,
    yer: [[-200, 600, 2200, 400]], tek: [], esya: [],
    n: [{ t: 'soru', genis: 1, x: 1440, y: 600, tx: [480, 760, 1040], dogru: 1, m: ['Çizgileri geri ver!', 'Sen nesin?', 'Sen bir canavarsın!'] }],
    soz: [[20, 200, 'k', { cancan: 'Durdu. Bize bakıyor mu? Gözü yok ki.', amca: 'Ona bir şey söyleyelim, evladım.', acaba: 'Üç söz var. Birini seçmeliyim.' }]],
    ipucu: 'Bir sözün yanına git ve {yt} ile söyle.',
  });
})(typeof module !== 'undefined' ? (module.exports = {}) : (window.Bolumler = window.Bolumler || {}), typeof Dunya !== 'undefined' ? Dunya : require('../tur4.js'));
