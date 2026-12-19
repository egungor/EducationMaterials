# EducationMaterials

Etkileşimli eğitim sayfaları. Hepsi tek başına çalışan statik HTML'dir; derleme adımı yoktur.

| Yol | İçerik |
|---|---|
| `index.html` | Ana sayfa: depodaki bütün sayfalara bağlantı verir |
| `ew-lab-pwa/` | EW Lab: Elektronik Harp Akademisi (telefona kurulabilen PWA) ve `PDW.html` eğitim sayfası |
| `rtframework/` | RtFramework C++ bileşen dokümanları (`index.html` hepsini listeler) |
| `sw.js` | Eski kök service worker kaydını kaldırır (aşağıya bakın) |
| `.github/workflows/pages.yml` | `main` dalına her gönderimde siteyi GitHub Pages'e yayınlar |

## Yeni sayfa eklemek

1. Sayfayı kendi klasörüne koy (yeni bir konuysa yeni klasör aç).
2. `index.html` içine bir kart ekle.
3. Yeni bir klasör açtıysan `.github/workflows/pages.yml` içindeki kopyalama satırına klasörü ekle.

## rtframework/ klasörü

RtFramework deposundaki `Doc/Components/` klasörünün kopyasıdır (`_Template.html` ve `README.md`
hariç). Güncellemek için sayfaları ve `Assets/` klasörünü yeniden kopyala. Buradaki `index.html`
kaynaktan iki yerde ayrılır: üst çubukta ana sayfaya dönüş bağlantısı vardır ve alt bilgi farklıdır.
Yeni bir bileşen sayfası gelince kartını hem `rtframework/index.html` hem de kökteki `index.html`
içine ekle.

## Yayın

GitHub Pages, depo kökünü yayınlar: ana sayfa kökte, EW Lab `ew-lab-pwa/` altında, dokümanlar
`rtframework/` altındadır. Site daha önce yalnızca `ew-lab-pwa` klasörünü kökten yayınlıyordu;
kökteki `sw.js`, o dönemden kalan service worker kaydını tarayıcılardan kaldırmak içindir.
Vercel yayını (`ew-lab-pwa/vercel.json`) bundan etkilenmez.
