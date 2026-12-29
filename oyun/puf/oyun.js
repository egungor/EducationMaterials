/* Oyun kabuğu: ebeveyn ayarlardan açtıysa topla mı parmakla mı oynanacağını sorar, kamerayı açar, topu bulana kadar kılavuzu gösterir, sonra oyunu başlatır. */
const Oyun = (() => {
  const kap = document.getElementById('oyun'); let o = null, no = 0, calis = false;
  const kagit = (h, sinif = '') => `<div class="panel ${sinif}">${h}</div>`;
  // Parmak modu kapalıyken ondan söz edilmez: oyun doğrudan kamerayla açılır, gezilecek bahçe varsa yalnız o sorulur.
  const gezer = () => !!(o.gez && o.gez());
  function karsila() {
    kap.className = 'kur'; kap.innerHTML = kagit('<h2>Ne yapalım?</h2><div class="dugmeler"><button type="button" class="topla">Çiçek büyüt</button><button type="button" class="gezin">Bahçemi gez</button></div><p class="kucuk">Oynarken ön kamera topu izler. Görüntü telefonda kalır.</p>') + '<button type="button" class="geri" aria-label="Ana ekrana dön"></button>';
    kap.querySelector('.geri').onclick = kapat; kap.querySelector('.topla').onclick = () => { Ses.uyan(); Ses.tik(); ac(o, 'top'); }; kap.querySelector('.gezin').onclick = () => { Ses.uyan(); Ses.tik(); no++; basla(true); };
  }
  function sec() {
    kap.className = 'kur'; kap.innerHTML = kagit(`<h2>Nasıl oynayalım?</h2><div class="secim"><button type="button" class="topla"><span class="res"><img src="img/boru-arka.webp" alt=""><img src="img/top-mutlu.webp" class="t" alt=""><img src="img/boru-on.webp" alt=""></span>Topla</button><button type="button" class="parmakla"><span class="res"><img src="img/parmak.webp" class="p" alt=""></span>Parmakla</button></div><p class="kucuk">Topla oynarken ön kamera topu izler. Görüntü telefonda kalır.</p>${gezer() ? '<div class="dugmeler"><button type="button" class="gezin">Bahçemi gez</button></div>' : ''}`, 'genis') + '<button type="button" class="geri" aria-label="Ana ekrana dön"></button>';
    const g = kap.querySelector('.gezin'); if (g) g.onclick = () => { Ses.uyan(); Ses.tik(); no++; basla(true); };
    kap.querySelector('.geri').onclick = kapat; kap.querySelector('.topla').onclick = () => { Ses.uyan(); Ses.tik(); ac(o, 'top'); }; kap.querySelector('.parmakla').onclick = () => { Ses.uyan(); Ses.tik(); parmakla(); };
  }
  function parmakla() { no++; Kamera.parmakla(); basla(); }
  async function ac(oyun, nasil) {
    o = oyun; const bu = ++no; Ana.dur(); kap.hidden = false; if (!nasil && (Ayar.parmak || gezer())) { o.yukle().catch(() => {}); Ayar.parmak ? sec() : karsila(); return; } kap.className = 'kur';
    kap.innerHTML = '<canvas class="buyuk-ayna"></canvas><p class="mesaj gel" role="status">Kamera açılıyor…</p><p class="ipucu">Görüntü telefonda kalır.</p><button type="button" class="geri" aria-label="Ana ekrana dön"></button>'; kap.querySelector('.geri').onclick = kapat;
    o.yukle().catch(() => {});
    try { await Kamera.ac(); } catch (e) { if (bu === no) hata(e); return; }
    if (bu !== no) { Kamera.kapat(); return; }
    Kamera.koptu = () => hata({ name: 'Koptu' }); kur(bu);
  }
  function hata(e) {
    const ic = !!window.claude, izin = e.name === 'NotAllowedError' || e.name === 'SecurityError'; if (o) o.kapat();
    const [b, m] = izin && ic ? ['Kamera burada açılmadı', 'Claude uygulamasının içinde kamera çalışmıyor. Bu sayfayı Safari’de aç, kamera sorulunca izin ver.'] : izin ? ['Kamera izni gerekiyor', 'Topu görebilmem için kameraya izin ver. Görüntü telefonda kalır, kaydedilmez.'] : e.name === 'NotFoundError' || e.name === 'KameraYok' ? ['Kamera bulunamadı', 'Bu cihazda ya da bu tarayıcıda kamera açılamıyor.'] : ['Kamera kapandı', 'Başka bir uygulama kullanıyor olabilir.'];
    calis = false; kap.className = 'kur'; kap.innerHTML = kagit(`<h2>${b}</h2><p>${m}</p><div class="dugmeler"><button type="button" class="yine">Yeniden dene</button>${Ayar.parmak ? '<button type="button" class="parmak">Parmakla oyna</button>' : ''}</div>`) + '<button type="button" class="geri" aria-label="Ana ekrana dön"></button>';
    kap.querySelector('.geri').onclick = kapat; kap.querySelector('.yine').onclick = () => { Ses.uyan(); ac(o, 'top'); }; const p = kap.querySelector('.parmak'); if (p) p.onclick = () => { Ses.uyan(); parmakla(); };
  }
  function kur(bu) {
    const t = kap.querySelector('.buyuk-ayna'), c = t.getContext('2d'), m = kap.querySelector('.mesaj'), ip = kap.querySelector('.ipucu'); let bas = 0, buldu = 0, son = ''; calis = true;
    const yaz = s => { if (s !== son) { son = s; m.textContent = s; m.classList.remove('gel'); void m.offsetWidth; m.classList.add('gel'); } };
    t.onclick = e => { Ses.uyan(); if (Kamera.dokun(t, e.clientX, e.clientY)) Ses.tik(); else yaz('Tam topun üstüne dokun'); };
    const kare = ms => {
      if (!calis || bu !== no) return; const s = ms / 1000; if (!bas) bas = s; const q = Math.min(2, devicePixelRatio || 1), w = Math.round(t.clientWidth * q), h = Math.round(t.clientHeight * q); if (t.width !== w || t.height !== h) { t.width = w; t.height = h; }
      const d = Kamera.d; Kamera.ciz(c, w, h, s);
      if (d.evre === 'ara' || d.evre === 'kayip') Kamera.halka(c, w, h, s);
      if (d.evre === 'izle') { if (!buldu) { buldu = s; Ses.arp(3); } yaz('Buldum!'); ip.textContent = ''; if (s - buldu > 1.3) { calis = false; basla(); return; } }
      else { buldu = 0; if (d.evre === 'aday') yaz('Sakin dur…'); else yaz('Topu sepete koy, halkaya getir'); if (s - bas > 9) ip.textContent = 'Bulamıyorsam ekranda topun üstüne dokun.'; else ip.textContent = 'Telefonu karşına dik koy.'; }
      requestAnimationFrame(kare);
    }; requestAnimationFrame(kare);
  }
  async function basla(gez) { const bu = no; kap.className = 'oynaniyor'; try { await o.ac(kap, gez); } catch (e) { if (bu === no) kap.innerHTML = kagit('<h2>Oyun açılamadı</h2><p>İnternetini kontrol edip yeniden dene.</p>') + '<button type="button" class="geri"></button>', kap.querySelector('.geri').onclick = kapat; } }
  function kapat() { no++; calis = false; if (o) o.kapat(); Kamera.koptu = null; Kamera.kapat(); kap.hidden = true; kap.innerHTML = ''; Ana.don(); }
  // Oyun sırasında top kaybolursa köşedeki küçük ayna, topu ilk bulduğumuz ekran gibi büyür: halka çıkar, topun üstüne dokunulabilir. Bulununca küçülür.
  function arat(ayna, buyuk) { if (ayna.classList.contains('ara') === buyuk) return; ayna.classList.toggle('ara', buyuk); const q = Math.min(2, devicePixelRatio || 1); ayna.width = ayna.offsetWidth * q; ayna.height = ayna.offsetHeight * q; }
  function aynaCiz(ayna, c, t) { const b = ayna.classList.contains('ara'), w = ayna.width, h = ayna.height, e = Kamera.d.evre; c.clearRect(0, 0, w, h); Kamera.ciz(c, w, h, t, { odak: !b }); if (b && (e === 'ara' || e === 'kayip')) Kamera.halka(c, w, h, t); }
  function aynaDokun(ayna, e, ac) { if (Kamera.parmak || Kamera.d.evre === 'izle') return; Ses.uyan(); if (!ayna.classList.contains('ara')) ac(); else if (Kamera.dokun(ayna, e.clientX, e.clientY)) Ses.tik(); }
  return { ac, kapat, arat, aynaCiz, aynaDokun };
})();
