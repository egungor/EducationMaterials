# EducationMaterials

Oyunlar, etkileşimli eğitim sayfaları ve yazılım dokümanları. Hepsi statik HTML'dir; derleme adımı yoktur.

| Yol | İçerik |
|---|---|
| `index.html` | Ana sayfa: Oyun, Eğitim, Dokümantasyon ve Çizgi Film düğmeleri |
| `oyun/` | Oyun sayfası; `poyraz/` (Poyraz Mahjong), `nerd-meltdown/`, `puf/` (Püf!) ve `bu-cizgi-kimin/` (Bu Çizgi Kimin?) oyunları, hepsi telefona kurulabilen PWA |
| `egitim/` | Eğitim sayfası: `ew-lab-pwa/` içindeki sayfalara bağlantı verir |
| `dokuman/` | Dokümantasyon sayfası: `rtframework/` ve `supervisor/` bağlantılarını verir |
| `cizgi-film/` | Can Çizdi, Canlandı: filmlerin bağlantıları ve konuşan karakterler (tek sayfa, kendi biçimi var; `stil.css` ya da `site.js` değişince `index.html` içindeki `?v=` sayısını artırın) |
| `shared/` | Bu sayfaların ortak biçimi (`site.css`) ve açık / koyu tema düğmesi (`theme.js`) |
| `ew-lab-pwa/` | EW Lab: Elektronik Harp Akademisi (telefona kurulabilen PWA) ve `PDW.html` eğitim sayfası |
| `rtframework/` | RtFramework C++ bileşen dokümanları (`index.html` hepsini listeler) |
| `supervisor/` | Supervisor programının kullanım dokümanı (tek sayfa) |
| `sw.js` | Eski kök service worker kaydını kaldırır (aşağıya bakın) |
| `.github/workflows/pages.yml` | `main` dalına her gönderimde siteyi GitHub Pages'e yayınlar |

## Yeni sayfa eklemek

1. Sayfayı kendi klasörüne koy (yeni bir konuysa yeni klasör aç).
2. Kartını konusuna göre `oyun/index.html`, `egitim/index.html` ya da `dokuman/index.html` içine ekle. Kökteki `index.html` değişmez.
3. Sayfayı açık ve koyu temalı yap: `<head>` içine `shared/theme.js` betiğini koy, renkleri `[data-theme="light"]` ile ayır,
   düğme için `<button type="button" data-tema></button>` ekle. Seçim `rt-doc-theme` anahtarıyla bütün sayfalarda ortaktır.
4. Kökte yeni bir klasör açtıysan `.github/workflows/pages.yml` içindeki `paths` ve kopyalama satırlarına klasörü ekle.

## Oyunlar

Her oyun kendi klasöründe, kendi `sw.js` dosyasıyla çevrimdışı çalışır. Bir oyunun dosyası değişince o klasördeki
`sw.js` içinde sürümü (`v1`) artır; yoksa telefonlar eski sürümü açmaya devam eder. `planck.min.js` MIT lisanslıdır,
baştaki lisans metni yerinde kalmalıdır. Yazı tipleri ve taş yazıları SIL OFL 1.1 lisanslıdır.

`puf/` top üfleme oyuncağını ön kamerayla izler. Görüntü yalnızca telefonda işlenir, kaydedilmez ve gönderilmez. `goz.js` topu
bulur, `kamera.js` kamerayı açar, `oyun.js` kurulum ekranı, `ayar.js` şifreli ebeveyn ayarlarıdır (şifre yalnız cihazda, özetlenmiş durur), `ucur.js` Günebakan'ı Uçur, `top.js` Canlı Top, `bahce.js` Nefes Bahçesi oyunudur; oyun listesi `ana.js` içindedir. Sürüm numarası `index.html` içindedir (`#surum`), her yayında artırılır.

`bu-cizgi-kimin/` platform ve bulmaca oyunudur; beş grubu (Kumsal, Günaydın Çayırı, Yağmursuz Gece Şehri, Kayıp Eşya Bürosu, Arka Sayfalar; 30 bölüm) ve finali vardır. `dunya.js` kurallar (ekrana hiçbir şey
çizmez), `bolum/` grupların bölüm verisi (her grup kendi dosyasında), `tur*.js` ile `resim*.js` sonradan eklenen nesnelerin kuralları ve çizimleri, `ciz.js` çizim, `girdi.js` dokunmatik, klavye ve oyun kolu, `ses.js` sesler, `oyun.js` ekranlar
ve kayıttır. Yeni bölüm, bölüm dosyasına yeni bir öğe yazılarak eklenir. Sürüm numarası `oyun.js` içindedir (`SURUM`), her yayında artırılır.
Tanıtım sayfası `tanitim/` altındadır ve oyunun `sw.js` dosyası ona dokunmaz.
Tanıtımı olan bir oyunun kartı `oyun/index.html` içinde `.ikili` kutusuna girer: üstte oyunu açan kart, altta `.tanitim` bağlantısı.

## rtframework/ klasörü

RtFramework deposundaki `Doc/Components/` klasörünün kopyasıdır (`_Template.html` ve `README.md`
hariç). Güncellemek için sayfaları ve `Assets/` klasörünü yeniden kopyala. Buradaki `index.html`
kaynaktan ayrılır: üst çubukta Dokümantasyon sayfasına dönüş bağlantısı vardır, bağlantılar API ve
Bileşen başlıklarına ayrılmıştır, bileşenler konularına göre gruplanmıştır ve alt bilgi farklıdır. Bu dosyanın
üstüne kaynaktaki index.html'i kopyalama. Yeni bir bileşen sayfası gelince kartını `rtframework/index.html`
ve İngilizce eşi `rtframework/en/index.html` içinde uyan gruba ekle; kökteki `index.html` artık bileşen listelemez.

`rtframework/Layouts/` bu sitenindir, RtFramework deposundan gelmez: ana sayfanın açık / koyu düğmesinin yanındaki
menüden seçilen tasarımları (Halkalar, Bağlantılar, Rota, Komut satırı, Periyodik tablo) çizer. Bileşenleri
`index.html` içindeki kartlardan okur, yeni kart bütün tasarımlarda görünür. Hangi bileşenin neye dayandığı
`Layouts/Relations.js` içindedir ve elle eklenir. Bu klasörde bir dosya değişince `index.html` içindeki `?v=` sayısını ve
`Layouts.js` içindeki `SURUM` değerini artır. Yazı tipleri SIL OFL 1.1 lisanslıdır.

`rtframework/en/` aynı sayfaların İngilizcesidir (`en/index.html` da kaynaktan ayrılır). Dil düğmesi temanın yanındadır; son
seçilen dil hatırlanır. `Layouts/` dosyalarında görünen her metin iki dilde durur: `d("Türkçe", "English")`.

## supervisor/ klasörü

Supervisor programının kullanım dokümanıdır. Biçimini ve betiğini `rtframework/Assets/` klasöründen alır; o klasör
yenilenince bu sayfaya da bakın. Ayar tabloları, örnek program ve çıktısı Supervisor deposundandır
(`Doc/Design/SettingsGuide.html`, `Src/Supervisor/examples/`, `Examples/demo.ini`), şemalar ve simülasyon
`Doc/Design/SupervisorDesign.html` sayfasındandır: orada değişirse burada da değiştirin.

## Dil

`dokuman/`, `rtframework/` ve `supervisor/` iki dillidir: Türkçe sayfanın İngilizcesi yanındaki `en/` klasöründedir. Birini
değiştirince ötekini de değiştirin. Dil düğmesi ve son seçilen dil `rtframework/Assets/RtDoc.js` içinden, `dokuman/`
sayfasında `shared/language.js` içinden gelir. Sitenin diğer sayfaları Türkçedir.

`supervisor/` ve `dokuman/` sayfaları eşlerini klasör adıyla yazar (`../supervisor/en/index.html`): Vercel klasörü sonunda
`/` olmadan da açabildiği için `en/index.html` yanlış yere giderdi. Kökteki `vercel.json` de böyle bir adresi `/` ile
biten adrese yönlendirir; GitHub Pages bunu kendisi yapar.

## Doküman sürümü

Her doküman sürümünü ve tarihini başlığının üstünde gösterir; ikisi iki dilde aynıdır ve sayfanın başındaki
`<meta name="doc-version" content="1.0" data-date="2026-12-29">` satırından okunur. RtFramework sayfalarınınkini o depo verir.
`supervisor/` ve `rtframework/index.html` değişince o satırı iki dilde de elle artırın (1.0, 1.1, ...).

## Yayın

GitHub Pages, depo kökünü yayınlar: ana sayfa kökte, EW Lab `ew-lab-pwa/` altında, dokümanlar
`rtframework/` altındadır. Site daha önce yalnızca `ew-lab-pwa` klasörünü kökten yayınlıyordu;
kökteki `sw.js`, o dönemden kalan service worker kaydını tarayıcılardan kaldırmak içindir.
Vercel yayını (`ew-lab-pwa/vercel.json`) bundan etkilenmez.
