/* Ebeveyn ayarları. Şifre bu cihazda, tuzlanıp özetlenerek saklanır; hiçbir yere gitmez, kodda hazır şifre yoktur.
   Çocuğun önünden saklamak içindir, gerçek bir güvenlik kilidi değildir. */
const Ayar = (() => {
  const AD = 'puf-ayar', kap = document.getElementById('ayar'), BOY = 4; let k = {}, tus = null;
  try { k = JSON.parse(localStorage.getItem(AD)) || {}; } catch (e) {}
  const yaz = () => { try { localStorage.setItem(AD, JSON.stringify(k)); } catch (e) {} };
  const onalti = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
  async function ozet(s, tuz) { const a = await crypto.subtle.importKey('raw', new TextEncoder().encode(s), 'PBKDF2', false, ['deriveBits']); return onalti(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(tuz), iterations: 100000 }, a, 256)); }
  const ALTTA = ['ana', 'dostlar', 'kuslar'].map(x => document.getElementById(x));
  function kapat() { kap.hidden = true; kap.innerHTML = ''; tus = null; for (const e of ALTTA) e.inert = false; }
  function ac() { Ses.uyan(); Ses.tik(); kap.hidden = false; for (const e of ALTTA) e.inert = true; k.s ? sor() : soru('Burası büyükler için. Açmak için soruyu çöz.', () => belirle()); }
  function goster(h) { tus = null; kap.innerHTML = `<div class="panel">${h}</div><button type="button" class="geri" aria-label="Ana ekrana dön"></button>`; kap.querySelector('.geri').onclick = () => { Ses.tik(); kapat(); }; }
  // rakam tuşları: şifrede dört nokta dolunca, soruda Tamam'a basınca biter
  function rakam(baslik, aciklama, gizli, bitti, ek = '') {
    let s = '', mesgul = false;
    goster(`<h2>${baslik}</h2><p class="acik" role="status">${aciklama}</p><div class="${gizli ? 'noktalar' : 'yanit'}" aria-hidden="true"></div><div class="tuslar">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 'Sil', 0, gizli ? '' : 'Tamam'].map(x => x === '' ? '<i></i>' : `<button type="button">${x}</button>`).join('')}</div>${ek}`);
    const g = kap.querySelector('.noktalar,.yanit'), a = kap.querySelector('.acik');
    const ciz = () => { if (gizli) g.innerHTML = Array.from({ length: BOY }, (_, i) => `<i class="${i < s.length ? 'dolu' : ''}"></i>`).join(''); else g.textContent = s || '?'; };
    const de = t => { s = ''; ciz(); a.textContent = t; g.classList.remove('salla'); void g.offsetWidth; g.classList.add('salla'); };
    const son = async () => { mesgul = true; try { await bitti(s, de); } catch (e) { de('Bu tarayıcıda ayarlar açılamadı.'); } mesgul = false; };
    tus = x => { if (mesgul) return; Ses.tik(); if (x === 'Sil') s = s.slice(0, -1); else if (x === 'Tamam') { if (s && !gizli) son(); return; } else if (s.length < BOY) s += x; ciz(); if (gizli && s.length === BOY) son(); };
    for (const b of kap.querySelectorAll('.tuslar button')) b.onclick = () => tus(b.textContent); ciz();
  }
  function soru(neden, sonra) {
    const a = 12 + Math.random() * 7 | 0, b = 13 + Math.random() * 6 | 0;
    rakam(`${a} × ${b} = ?`, neden, false, (s, de) => { if (+s === a * b) sonra(); else { soru(neden, sonra); kap.querySelector('.acik').textContent = 'Olmadı, yeni soru geldi.'; } });
  }
  function belirle(ilk) {
    if (!ilk) rakam('Yeni şifre', 'Dört rakamlı bir ebeveyn şifresi seç.', true, s => belirle(s));
    else rakam('Bir daha yaz', 'Aynı şifreyi yeniden yaz.', true, async s => { if (s !== ilk) { belirle(); kap.querySelector('.acik').textContent = 'İkisi aynı değildi, baştan seç.'; return; } const t = onalti(crypto.getRandomValues(new Uint8Array(12))), z = await ozet(s, t); k = { ...k, s: z, t, y: 0, b: 0 }; yaz(); ayarlar(); });
  }
  function sor() {
    const bekle = () => Math.ceil(((k.b || 0) - Date.now()) / 1000), dur = () => `Çok denendi. ${bekle()} saniye sonra yeniden dene.`;
    rakam('Ebeveyn şifresi', bekle() > 0 ? dur() : 'Ayarlar için şifreni yaz.', true, async (s, de) => {
      if (bekle() > 0) return de(dur()); if (await ozet(s, k.t) === k.s) { k.y = k.b = 0; yaz(); return ayarlar(); }
      k.y = (k.y || 0) + 1; if (k.y >= 5) { k.y = 0; k.b = Date.now() + 30000; } yaz(); de(bekle() > 0 ? dur() : 'Şifre yanlış, yeniden dene.');
    }, '<button type="button" class="unut">Şifremi unuttum</button>');
    kap.querySelector('.unut').onclick = () => { Ses.tik(); soru('Çözünce yeni şifre seçersin. Ayarlar ilk haline döner, bahçe ve oyun kayıtları durur.', () => { k = {}; yaz(); belirle(); }); };
  }
  function ayarlar() {
    goster(`<h2>Ayarlar</h2><button type="button" class="ayarsatir" role="switch" aria-checked="${!!k.parmak}"><span>Parmakla oynama</span><i></i></button><p class="kucuk">Açıkken her oyun önce “Topla mı, parmakla mı?” diye sorar. Kapalıyken oyunda hiç görünmez.</p><div class="dugmeler"><button type="button" class="bitti">Bitti</button><button type="button" class="degis">Şifreyi değiştir</button></div>`);
    const a = kap.querySelector('.ayarsatir'); a.onclick = () => { k.parmak = !k.parmak; yaz(); a.setAttribute('aria-checked', k.parmak); Ses.tik(); };
    kap.querySelector('.bitti').onclick = () => { Ses.tik(); kapat(); }; kap.querySelector('.degis').onclick = () => { Ses.tik(); belirle(); };
  }
  addEventListener('keydown', e => { if (kap.hidden) return; if (e.key === 'Escape') kapat(); else if (tus && /^\d$/.test(e.key)) tus(e.key); else if (tus && e.key === 'Backspace') tus('Sil'); else if (tus && e.key === 'Enter' && !(e.target.closest && e.target.closest('button'))) tus('Tamam'); });
  document.getElementById('ayarac').onclick = ac;
  return { get parmak() { return !!k.parmak; } };
})();
