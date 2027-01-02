// Groupings.js: ana sayfadaki kartların gruplanışı: işlev, katman, öğrenme sırası, nerede kullanılabilir, platform, A'dan Z'ye.
//
// index.html bu dosyayı <head> içinde yükler. "Bileşen" bölümünün başına seçiciyi koyar. "İşlev" görünümü sayfanın kendi
// kartlarıdır ve değişmez; diğer görünümler o kartların kopyalarından kurulur. Seçim bu cihazda hatırlanır.
// Adresin sonundaki #grup-katman gibi bir ek o görünümü açar.
//
// Yeni bir kart bütün görünümlerde kendiliğinden görünür: işlev, katman ve A'dan Z'ye görünümlerinde doğru yerinde;
// öğrenme sırasında "İhtiyaç olunca", nerede görünümünde "Henüz ayrılmadı", platformda "Her platformda" altında. Doğru yeri için
// aşağıdaki OGRENME, NEREDE ve PLATFORM listelerine ekle. NEREDE, bileşen sayfalarındaki "gerçek zaman" tablosuna dayanır.
(function () {
  "use strict";
  var ANAHTAR = "rt-ana-grup", ISLEV = "islev", kok = document.documentElement, INGILIZCE = kok.lang === "en";
  function d(turkce, ingilizce) { return INGILIZCE ? ingilizce : turkce; }

  var GORUNUMLER = [
    { id: ISLEV, ad: d("İşlev", "Function") },
    { id: "katman", ad: d("Katman", "Layer"), kur: katman,
      ne: d("Aşağıdan yukarıya dört katman. Bir katman yalnızca altındakileri kullanır.", "Four layers from bottom to top. A layer uses only the ones below it.") },
    { id: "ogrenme", ad: d("Öğrenme sırası", "Learning order"), kur: ogrenme,
      ne: d('Baştan başlayan için önerilen sıra. İlk bölüm çalışan bir program yazmaya yeter; gerisini ihtiyaca göre oku. Tek bir bileşene giden yol için <a href="#tasarim-rota">Rota tasarımına</a> bak.',
        'The suggested order for a newcomer. The first part is enough to write a working program; read the rest as you need it. For the road to a single component see the <a href="#tasarim-rota">Route layout</a>.') },
    { id: "nerede", ad: d("Nerede kullanılabilir", "Where it can be used"), kur: nerede,
      ne: d("Çalışma sırasında en sık yapılan çağrılara göre. Hemen her bileşende <code>StartUp()</code> startup'a aittir. Her çağrının durumu, bileşen sayfasının gerçek zaman tablosundadır.",
        "By the calls made most often while the program runs. In nearly every component <code>StartUp()</code> belongs to startup. The real-time table on the component's page tells it for each call.") },
    { id: "platform", ad: d("Platform", "Platform"), kur: platform,
      ne: d("Desteklenen platformlar: Linux, POSIX tabanlı custom OS ve Windows. Bir bileşen bir platformda yoksa kod yine derlenir, <code>StartUp()</code> <code>NotSupported</code> döner.",
        "The supported platforms: Linux, the POSIX-based custom OS and Windows. Where a component is missing the code still compiles and <code>StartUp()</code> returns <code>NotSupported</code>.") },
    { id: "az", ad: d("A'dan Z'ye", "A to Z"), kur: az, ne: d("Adını bildiğin bileşeni bulmak için.", "To find a component whose name you know.") }
  ];

  // ------------------------------------------------------------------ elle yazılan bilgiler
  // [başlık, cümle, sayfalar]; sayfalar dosya adıdır (File.html -> File), yazıldıkları sırayla dizilir.
  var OGRENME = [
    [d("Önce bunlar", "These first"), d("Çalışan bir program: hatalar, süreler, component'ler, mesajlar ve log.", "A working program: errors, durations, components, messages and the log."),
      "GettingStarted Architecture ErrorSystem Duration ActiveObject Topic ActiveObjectGuide Logger AppThermostat Troubleshooting CapacityCalculator ALogsLife Glossary Platforms ReleaseNotes"],
    [d("Her gün kullanılan parçalar", "The parts of every day"), d("Heap olmadan dizi, metin, queue ve sahiplik.", "Arrays, text, queues and ownership without the heap."),
      "FaultHandler Span StaticVector FixedString TextBuilder StaticQueue RingBuffer ScopeGuard Owned MonotonicClock TimeStatistics DataStructureGuide StandardAlgorithms"],
    [d("Thread'ler ve mesajlar", "Threads and messages"), d("Veri bir thread'den ya da interrupt'tan diğerine nasıl geçer.", "How data goes from one thread or interrupt to another."),
      "MessagingGuide MessagePool Shared ReplyTo Thread ThisThread Semaphore Mutex ConditionVariable MessageQueue SpscQueue LatestValue MpscQueue ByteRing RealTimeGuide AppMotorLoop"],
    [d("Dosya, ağ ve cihazlar", "Files, network and devices"), d("Programın dışıyla konuşmak.", "Talking to the world outside the program."),
      "File FileSystem DirectoryReader IniReader Configuration LogAndSettingsGuide Ipv4Address UdpSocket TcpStream TcpClient AppCommandServer NetSender CommunicationGuide AppRemoteStation SocketWaiter MessageCatalog Ping PingMonitor SerialPort ModbusRtuMaster ModbusRtuSlave ModbusTcp ModbusGuide"],
    [d("Birden fazla process", "More than one process"), d("Programı process'lere bölmek ve onları ayakta tutmak.", "Splitting the program into processes and keeping them alive."),
      "Process StopSignal AppService SharedMemory IpcQueue IpcPool IpcReceiver LocalStream AppRecorder SupervisionProtocol HealthClient"],
    [d("Sahada çalışan bir ürün", "A product in the field"), d("Kayıt, kendini sınama, izleme ve sistem durumu.", "Recording, self-test, monitoring and the state of the system."),
      "StateMachine SysMode SysModeGuide AppTurntable FileLogAdapter NetworkLogAdapters WallTime WallClock RecordSession RecordManager RecordManagerGuide AppVibration BuiltInTest BuiltInTestGuide Watchdog ThreadList ResourceMonitor RobustnessGuide Sanitizer"],
    [d("İhtiyaç olunca", "When you need them"), d("Tek başına okunabilen, özel bir işi çözen parçalar.", "Parts that solve one special job and can be read on their own."), ""]
  ];
  // Her kartın altına düşen kısa not: hangi çağrı. [Türkçe, İngilizce]; notu olmayan sayfada "" yeter.
  var NEREDE = [
    [d("Interrupt'ta da", "In an interrupt too"), d("En az bir tarafı interrupt'tan çağrılabilir. RT thread'de de serbesttir.", "At least one side may be called from an interrupt. Fine on an RT thread as well."), {
      SpscQueue: ["Yazan ya da okuyan taraf interrupt olabilir: TryPush(), TryPop()", "The writing or the reading side may be the interrupt: TryPush(), TryPop()"],
      LatestValue: ["Interrupt'tan: Write()", "From an interrupt: Write()"],
      ByteRing: ["Yazan taraf interrupt olabilir: Write()", "The writing side may be the interrupt: Write()"],
      Semaphore: ["Interrupt'tan: GiveFromInterrupt(). Take() bekler", "From an interrupt: GiveFromInterrupt(). Take() waits"],
      SharedPool: ["Interrupt'tan: Acquire() ve geri verme", "From an interrupt: Acquire() and giving back"],
      MessagePool: ["Interrupt'tan: Acquire() ve geri verme", "From an interrupt: Acquire() and giving back"],
      Shared: ["Interrupt'tan: kopyalama ve bırakma", "From an interrupt: copying and letting go"] }],
    [d("RT thread'de", "On an RT thread"), d("Çalışma sırasındaki çağrılar beklemez ve heap kullanmaz.", "The calls of the run phase do not wait and use no heap."), {
      ErrorSystem: "", FaultHandler: ["SetFaultHandler() startup'ta", "SetFaultHandler() at startup"], Duration: "", TimeStatistics: "", MonotonicClock: "", WallTime: "", WallClock: "",
      FixedString: "", TextBuilder: "", Parse: "", TextBytes: "", Span: "", StaticVector: "", StaticFlatMap: "", StaticList: "", StaticQueue: "", StaticPriorityQueue: "", RingBuffer: "", SlotMap: "", Bitmap: "",
      ByteReader: "", FunctionRef: "", StateMachine: "", ScopeGuard: "", BitFlags: "", SafeNumber: "", Control: "", Owned: "", SecureZero: "", ResourcePool: "", ObjectPool: "", MpscQueue: "", MessageCatalog: "", Ipv4Address: "",
      MessageQueue: ["TrySend(), TryReceive(). Send() ve Receive() bekler", "TrySend(), TryReceive(). Send() and Receive() wait"],
      IpcPool: "", IpcReceiver: ["IpcSender::Send()", "IpcSender::Send()"], ActiveObject: ["Post(), timer'lar", "Post(), the timers"], ReplyTo: ["ReplyWaiter::WaitFor() bekler", "ReplyWaiter::WaitFor() waits"], Topic: ["Publish()", "Publish()"],
      Logger: ["RT_LOG_… çağrıları", "The RT_LOG_… calls"], RecordSession: ["Ad değiştirme I/O thread'inde", "Renaming in an I/O thread"],
      RecordManager: ["Record(). Diske kendi thread'i yazar", "Record(). Its own thread writes to the disk"],
      SysMode: ["PostEvent(), Request(), GetStatus()", "PostEvent(), Request(), GetStatus()"], BuiltInTest: ["Report(), GetResult()", "Report(), GetResult()"],
      Watchdog: ["ThreadWatch::Touch()", "ThreadWatch::Touch()"], Sanitizer: ["Erase(). Silme kendi thread'inde", "Erase(). The erasing is in its own thread"],
      HealthClient: ["Checkpoint::Touch(), SetHealth()", "Checkpoint::Touch(), SetHealth()"], PingMonitor: ["GetReading(). Ping kendi thread'inde", "GetReading(). The ping is in its own thread"],
      StopSignal: ["IsRequested(). Wait() bekler", "IsRequested(). Wait() waits"] }],
    [d("RT thread'de dikkatle", "On an RT thread, with care"), d("Ya bekler ama süresi sınırlanabilir ya da süresi sabit değildir.", "They wait for a time that you can limit, or their time is not constant."), {
      Mutex: ["Kilit doluysa bekler; kısa tut", "Waits when it is held; hold it shortly"], ConditionVariable: ["WaitUntil() ile döngünün deadline'ı", "WaitUntil() with the deadline of the cycle"],
      ThisThread: ["SleepUntil(): periyodik döngünün bekleme noktası", "SleepUntil(): the waiting point of a periodic loop"],
      StaticHashMap: ["Arama ortalamada O(1), en kötüde O(n)", "A look-up is O(1) on average, O(n) at worst"],
      SharedMemory: ["Bir sayfaya ilk erişim page fault yapar", "The first access to a page causes a page fault"],
      IpcQueue: ["TrySend(), TryReceive(): birer system call", "TrySend(), TryReceive(): a system call each"], LocalStream: ["Try…() ve Try…Until() biçimleri", "The Try…() and Try…Until() forms"],
      UdpSocket: ["SendTo(), TryReceive(): birer system call", "SendTo(), TryReceive(): a system call each"], TcpStream: ["Try…() ve Try…Until() biçimleri", "The Try…() and Try…Until() forms"],
      TcpClient: ["Send(): network'ü beklemez, kısa bir kilit alır", "Send(): does not wait for the network, takes a short lock"], NetSender: ["Send(): network'ü beklemez, kısa bir kilit alır", "Send(): does not wait for the network, takes a short lock"],
      SerialPort: ["Try…() ve Try…Until() biçimleri", "The Try…() and Try…Until() forms"],
      ResourceMonitor: ["GetReading(): hesap sürerken kısa bir mutex bekleyebilir", "GetReading(): may wait for a short mutex during the computation"] }],
    [d("Bekleyebilen bir thread'de", "On a thread that may wait"), d("Diski, network'ü ya da bir cihazı bekler: düşük öncelikli bir I/O thread'ine ver.", "They wait for the disk, the network or a device: give them to an I/O thread of low priority."), {
      File: "", FileSystem: "", DirectoryReader: "", SocketWaiter: "", Ping: "", ModbusRtuMaster: "", ModbusRtuSlave: "", ModbusTcp: "",
      Process: ["TryWait() ve Kill() beklemez", "TryWait() and Kill() do not wait"],
      ThreadList: ["Read(): stack'leri tarar", "Read(): looks through the stacks"],
      FileLogAdapter: ["Logger'ın thread'inde çalışır; log çağrısı beklemez", "Runs on the Logger's thread; the log call does not wait"],
      NetworkLogAdapters: ["Logger'ın thread'inde çalışır; log çağrısı beklemez", "Runs on the Logger's thread; the log call does not wait"] }],
    [d("Startup'ta", "At startup"), d("İşi program açılırken biter; sonuç çalışma sırasında serbestçe okunur.", "The job is done while the program starts; the result is read freely afterwards."), {
      Thread: ["Kurma startup'ta, Join() kapanışta", "Created at startup, Join() at shutdown"], Configuration: ["Load() startup'ta; değerler sonra düz alan", "Load() at startup; the values are plain fields afterwards"],
      IniReader: ["Her okuma metni baştan tarar", "Every read goes through the text again"] }],
    [d("Programın parçası değil", "Not a part of the program"), d("Rehberler, örnek uygulamalar, test yardımcısı ve protokol tanımı.", "Guides, example applications, a test helper and the definition of a protocol."), {
      GettingStarted: "", Architecture: "", Platforms: "", Troubleshooting: "", CapacityCalculator: "", ALogsLife: "", Glossary: "", ReleaseNotes: "", StandardAlgorithms: "", MessagingGuide: "", BuiltInTestGuide: "", RecordManagerGuide: "", AppThermostat: "", AppRecorder: "", ActiveObjectGuide: "", CommunicationGuide: "", DataStructureGuide: "", RealTimeGuide: "", LogAndSettingsGuide: "", RobustnessGuide: "", SysModeGuide: "", ModbusGuide: "", AppCommandServer: "", AppRemoteStation: "", AppMotorLoop: "", AppTurntable: "", AppVibration: "", AppService: "", AllocGuard: ["Yalnızca testlerde", "In tests only"], SupervisionProtocol: "" }],
    [d("Henüz ayrılmadı", "Not sorted yet"), d("Bileşenin sayfasındaki gerçek zaman tablosuna bak.", "See the real-time table on the component's page."), {}]
  ];
  var PLATFORM = [
    [d("Yalnızca POSIX", "POSIX only"), d("Linux ve POSIX tabanlı custom OS. Windows'ta <code>StartUp()</code> <code>NotSupported</code> döner.", "Linux and the POSIX-based custom OS. On Windows <code>StartUp()</code> returns <code>NotSupported</code>."), {
      SharedMemory: "", IpcQueue: "", IpcPool: "", IpcReceiver: "", LocalStream: ["Unix domain socket'i olmayan POSIX'te de yok", "Missing on a POSIX system without Unix domain sockets too"], AppRecorder: "" }],
    [d("Yalnızca Linux ve Windows", "Linux and Windows only"), d("Seri hat diğer POSIX sistemlerde henüz yok; <code>StartUp()</code> <code>NotSupported</code> döner.", "There is no serial line on other POSIX systems yet; <code>StartUp()</code> returns <code>NotSupported</code>."), {
      SerialPort: "", ModbusRtuMaster: "", ModbusRtuSlave: "" }],
    [d("Her platformda, bir farkla", "On every platform, with a difference"), d("Arayüz aynıdır; bir özellik platforma göre değişir.", "The interface is the same; one property depends on the platform."), {
      Thread: ["Windows'ta RT öncelikleri üç seviyeye iner, hard real-time garantisi yok", "On Windows the RT priorities come down to three, with no hard real-time guarantee"],
      Mutex: ["Windows'ta priority inheritance yok", "No priority inheritance on Windows"], MessageQueue: ["Windows'ta kilidinde priority inheritance yok", "No priority inheritance in its lock on Windows"],
      Process: ["Çalışma dizini ve devralınan process'ler platforma göre değişir", "The working directory and attached processes depend on the platform"],
      ThreadList: ["İşletim sisteminin söylemediği sayı NotSupported olur", "A number that the operating system does not tell is NotSupported"],
      ResourceMonitor: ["İşletim sisteminin söylemediği değerler izlenmez", "Values that the operating system does not tell are not watched"] }],
    [d("Her platformda", "On every platform"), d("Aynı arayüz, aynı davranış. Hangi platformda denendiği <a href=\"Platforms.html\">platform tablosunda</a> yazar.", "The same interface, the same behaviour. The <a href=\"Platforms.html\">platform table</a> says on which platform it was tried."), {}]
  ];

  // ------------------------------------------------------------------ seçim
  function gorunum(id) { return GORUNUMLER.filter(function (g) { return g.id === id; })[0] || null; }
  function sakli() { try { return localStorage.getItem(ANAHTAR); } catch (e) { return null; } }
  function adresten() { var m = /^#grup-([a-z]+)$/.exec(location.hash); return m && gorunum(m[1]) ? m[1] : null; }
  var secili = adresten() || sakli();
  if (!gorunum(secili)) { secili = ISLEV; }
  kok.setAttribute("data-grup", secili); // sayfa çizilmeden: öbür görünüm bir an görünüp kaybolmasın (Groupings.css)

  // ------------------------------------------------------------------ kartlar
  var bolum = null, kartlar = [], kokten = {}, hedef = null, secici = null;
  function oku() {
    var grup = "";
    bolum.querySelectorAll(".grup, a.card.doc[href]").forEach(function (e) {
      if (e.classList.contains("grup")) { grup = e.id; return; }
      var etiket = e.querySelector(".layer").textContent.trim();
      var k = { kok: e.getAttribute("href").replace(/\.html.*$/, ""), href: e.getAttribute("href"), ad: e.querySelector("h3").textContent.trim(), etiket: etiket, rehber: grup === "rehber" || grup === "ornek", oge: e };
      kartlar.push(k); kokten[k.kok] = k;
    });
  }
  function katman() {
    var liste = [["RTBASE", "RtBase", d("Hata sistemi, veri yapıları, havuzlar, metin ve süre tipleri. İşletim sistemi header'ı yok.", "The error system, data structures, pools, text and time types. No operating system headers.")],
      ["RTOS", "RtOs", d("Thread, kilit, saat, dosya, network ve process'ler arası iletişim; her platformda aynı arayüz.", "Threads, locks, clocks, files, network and communication between processes; the same interface on every platform.")],
      ["RTCORE", "RtCore", d("Active Object, Logger ve mesajların network'e ve process'lere taşınması.", "Active Object, the Logger and carrying messages over the network and between processes.")],
      ["RTEXT", "RtExt", d("Projenin isteğe bağlı aldığı paketler.", "Packages that a project takes when it wants them.")]];
    return liste.map(function (l) {
      return { ad: l[1], ne: l[2], kartlar: kartlar.filter(function (k) { return !k.rehber && k.etiket.split(" ")[0] === l[0]; }) };
    }).concat({ ad: "Documents", ne: d("Rehberler ve örnek uygulamalar: birkaç bileşeni bir arada anlatan sayfalar.", "Guides and example applications: pages that show several components together."), kartlar: kartlar.filter(function (k) { return k.rehber; }) });
  }
  // Listede adı geçmeyen kartlar, kalan numaralı gruba düşer.
  function dagit(gruplar, kalan) {
    var yazilan = {};
    gruplar.forEach(function (g) { g.kartlar = g.kartlar.filter(function (k) { if (k) { yazilan[k.kok] = true; } return k; }); });
    gruplar[kalan].kartlar = gruplar[kalan].kartlar.concat(kartlar.filter(function (k) { return !yazilan[k.kok]; }));
    return gruplar;
  }
  function ogrenme() {
    var sira = 0, g = dagit(OGRENME.map(function (o) { return { ad: o[0], ne: o[1], kartlar: o[2].split(" ").map(function (k) { return kokten[k]; }) }; }), OGRENME.length - 1);
    g.slice(0, -1).forEach(function (x, i) { x.ad = (i + 1) + ". " + x.ad; x.no = {}; x.kartlar.forEach(function (k) { x.no[k.kok] = sira += 1; }); });
    return g;
  }
  function notlu(liste) {
    return dagit(liste.map(function (l) { return { ad: l[0], ne: l[1], notlar: l[2], kartlar: Object.keys(l[2]).map(function (k) { return kokten[k]; }) }; }), liste.length - 1);
  }
  function nerede() { return notlu(NEREDE); }
  function platform() { return notlu(PLATFORM); }
  function az() {
    var dil = INGILIZCE ? "en" : "tr", harf = {}, sira = [];
    kartlar.slice().sort(function (a, b) { return a.ad.localeCompare(b.ad, dil); }).forEach(function (k) {
      var h = k.ad.charAt(0).toLocaleUpperCase(dil); if (!harf[h]) { harf[h] = { ad: h, liste: true, kartlar: [] }; sira.push(harf[h]); } harf[h].kartlar.push(k);
    });
    return sira;
  }

  // ------------------------------------------------------------------ çizim
  function oge(ad, sinif, metin) { var e = document.createElement(ad); if (sinif) { e.className = sinif; } if (metin) { e.textContent = metin; } return e; }
  function ciz() {
    kok.setAttribute("data-grup", secili);
    secici.querySelectorAll("button").forEach(function (b) { var ac = b.dataset.grup === secili; b.setAttribute("aria-checked", String(ac)); b.tabIndex = ac ? 0 : -1; });
    hedef.textContent = "";
    var g = gorunum(secili);
    if (!g.kur) { return; }
    var gruplar = g.kur().filter(function (x) { return x.kartlar.length; }), chips = oge("div", "chips"), ne = oge("p", "grp-ne");
    ne.innerHTML = g.ne; hedef.appendChild(ne); hedef.appendChild(chips);
    var liste = gruplar[0].liste ? hedef.appendChild(oge("div", "grp-az")) : null;
    gruplar.forEach(function (x, i) {
      var id = g.id + "-" + (i + 1), bas = oge("h3", "grup", x.ad), a = oge("a", "", x.ad);
      bas.id = id; a.href = "#" + id; if (!x.liste) { a.appendChild(oge("small", "", String(x.kartlar.length))); } chips.appendChild(a);
      if (x.liste) {
        var ul = oge("ul"), kutu = oge("div", "grp-harf");
        x.kartlar.forEach(function (k) {
          var li = oge("li"), b = oge("a", "", k.ad), ico = k.oge.querySelector(".ico"); b.href = k.href; if (ico) { b.insertBefore(ico.cloneNode(true), b.firstChild); } b.appendChild(oge("small", "", k.etiket)); li.appendChild(b); ul.appendChild(li);
        });
        kutu.appendChild(bas); kutu.appendChild(ul); liste.appendChild(kutu); return;
      }
      hedef.appendChild(bas);
      if (x.ne) { var p = oge("p", "grp-alt"); p.innerHTML = x.ne; hedef.appendChild(p); }
      var dl = oge("div", "doclist");
      x.kartlar.forEach(function (k) {
        var c = k.oge.cloneNode(true), n = x.notlar && x.notlar[k.kok];
        if (x.no) { c.querySelector(".layer").insertAdjacentElement("afterbegin", oge("span", "grp-no", String(x.no[k.kok]))); }
        if (n) { c.appendChild(oge("p", "grp-not", n[INGILIZCE ? 1 : 0])); }
        dl.appendChild(c);
      });
      hedef.appendChild(dl);
    });
  }
  function sec(id, sakla) { secili = id; if (sakla) { try { localStorage.setItem(ANAHTAR, id); } catch (e) { /* gizli sekme: seçim bu açılışta kalır */ } } ciz(); }

  // #dosya gibi bir bağlantı işlev görünümündeki bir gruba gider: o görünüm gizliyse açılır, hatırlanan seçim değişmez.
  function adres() {
    var id = adresten(), e = null;
    if (id) { if (id !== secili) { sec(id, true); } bolum.scrollIntoView(); return; }
    try { e = location.hash.length > 1 ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null; } catch (hata) { /* bozuk adres */ }
    if (e && e.classList.contains("grup") && !hedef.contains(e)) { if (secili !== ISLEV) { sec(ISLEV, false); } e.scrollIntoView(); }
    else if (e && hedef.contains(e)) { e.scrollIntoView(); }
  }

  document.addEventListener("DOMContentLoaded", function () {
    bolum = document.getElementById("bilesen");
    if (!bolum) { return; }
    oku();
    secici = oge("div", "grp-sec"); secici.setAttribute("role", "radiogroup"); secici.setAttribute("aria-label", d("Gruplama", "Grouping"));
    GORUNUMLER.forEach(function (g) { var b = oge("button", "", g.ad); b.type = "button"; b.dataset.grup = g.id; b.setAttribute("role", "radio"); secici.appendChild(b); });
    secici.onclick = function (e) { var b = e.target.closest("button"); if (b) { sec(b.dataset.grup, true); } };
    secici.onkeydown = function (e) {
      var yon = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key], n = GORUNUMLER.length;
      if (!yon) { return; }
      e.preventDefault(); sec(GORUNUMLER[(GORUNUMLER.indexOf(gorunum(secili)) + yon + n) % n].id, true); secici.querySelector('[aria-checked="true"]').focus();
    };
    hedef = oge("div", "grp-goster");
    bolum.querySelector("h2").insertAdjacentElement("afterend", secici); secici.insertAdjacentElement("afterend", hedef);
    ciz(); addEventListener("hashchange", adres); if (location.hash) { adres(); }
  });
})();
