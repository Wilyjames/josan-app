// Einführung Mitarbeiter, türkische Fassung (24.09.2026).
// « sen » hitabı, uygulamadaki gibi. Düğme adları uygulamanın Türkçe
// sözlüğünden alındı (src/i18n.auto.js), ekranda görünenle aynı.
export default {
  lang: "tr",
  sprachname: "Türkçe",
  ui: {
    einfuehrung: "Tanıtım",
    erinnerung: "Hatırlatma",
    vorteil: "Senin kazancın",
    merke: "Unutma",
    inhalt: "İçindekiler",
    bild: "Şekil",
    von: "/",
    tipp: "İpucu",
    sprachwahl: "Bu kılavuzun dili",
    start: "Başlangıç: 5 Ekim 2026 Pazartesi",
    druck: "Josan Bahnbetrieb · Çalışan uygulaması",
  },

  hero: {
    kicker: "Yeni Josan uygulaman",
    titel: "İşin için her şey. Kendi dilinde. Telefonda ve bilgisayarda.",
    lead: "5 Ekim Pazartesi gününden itibaren Josan'daki işin uygulama üzerinden yürüyor. Planın, saatlerin, iznin, taleplerin: hepsi tek yerde, her an, hafta sonu bile. Uygulamayı telefonda veya bilgisayarda, aynı hesapla kullanırsın. Bu kılavuz kurulumla başlıyor, sonra sana her ekranı iki cihazda yan yana gösteriyor. Ve her maddede bundan ne kazandığın yazıyor.",
  },

  geraete: { pc: "Bilgisayar", tel: "Telefon" },

  gewinne: [
    ["Kendi dilin", "Türkçe, Deutsch, English, Français, Polski veya Română. Sen seçersin, uygulama o dilde konuşur."],
    ["Telefon ve bilgisayar", "İki cihazda aynı uygulama, tek hesap. Telefonda yaptığını bilgisayarda görürsün."],
    ["Saatlerin görünür", "Kaç saat çalıştığını kendin görürsün. Gün, hafta, ay."],
    ["İznin gözünün önünde", "Hakkın, kullandığın, kalan. Talep bir dakikada, doğrudan telefondan."],
    ["Güvenliğin", "Acil arama, konum gönderme, sorun bildirme: tek dokunuşla."],
    ["Sözün geçiyor", "Ne zaman çalışabileceğini, ne zaman çalışamayacağını sen söylersin. Sevkiyat hemen görür."],
  ],

  kapitel: [
    {
      id: "installation",
      titel: "1. Adım: uygulamayı kur",
      intro: "Uygulama App Store'dan gelmiyor. Onu doğrudan <b>josan-cockpit.de/download</b> adresinden, bir dakikadan kısa sürede kurarsın. iPhone, Android, Windows ve Mac'te çalışır. Sonra kendi kendini günceller.",
      bloecke: [
        {
          bilder: ["dl_start"],
          titel: "Sayfayı aç ve dilini seç",
          text: [
            "Tarayıcıda <b>josan-cockpit.de/download</b> adresini aç. Bağlantıyı WhatsApp veya e-posta ile de alırsın.",
            "Sağ üstte sayfanın dili yazar. Ona dokun ve <b>Türkçe</b>'yi seç. Sayfadaki bütün anlatım hemen Türkçeye geçer, sonraki giriş ekranı da Türkçe görünür.",
          ],
          vorteil: "Kurulumun her adımını kendi dilinde okursun. Kimsenin sana telefonda yardım etmesi gerekmez.",
        },
        {
          bilder: ["dl_sprache"],
          titel: "Altı dil",
          text: [
            "Deutsch, Français, English, Türkçe, Polski, Română. Cihaz seçimini giriş ekranı için de hatırlar.",
          ],
        },
        {
          bilder: ["dl_geraete"],
          titel: "Cihazını seç",
          text: [
            "Dört kart var: iPhone ve iPad, Android, Windows ve Mac. Sayfa cihazını tanır ve işaretler.",
            "Her sürüm hesabınla aynı uygulamayı açar. Uygulamayı telefona <b>ve</b> bilgisayara kurabilirsin.",
          ],
          vorteil: "Sana uyan yerde çalışırsın: yolda telefonda, evde büyük ekranda.",
        },
        {
          bilder: ["dl_ios"],
          titel: "iPhone: üç dokunuş",
          text: [
            "1. Sayfayı <b>Safari</b>'de aç. 2. <b>Paylaş</b> simgesine dokun (alttaki çubukta). 3. <b>Ana Ekrana Ekle</b>'yi seç, sonra <b>Ekle</b>.",
            "Önemli: uygulamayı bundan sonra hep ana ekrandaki yeni simgeden aç. Bildirimler ancak böyle gelir.",
          ],
        },
        {
          bilder: ["dl_android"],
          titel: "Android: tek dokunuş",
          text: [
            "1. Sayfayı <b>Chrome</b>'da aç. 2. <b>Uygulamayı yükle</b>'ye dokun. Pencere çıkmazsa: sağ üstte <b>⋮</b>, sonra <b>Uygulamayı yükle</b>. 3. <b>Yükle</b> ile onayla.",
            "Bağlantıyı WhatsApp'ta mı açtın? Önce <b>⋮</b> ile sayfayı Chrome'da aç.",
          ],
        },
        {
          bilder: ["dl_windows"],
          titel: "Windows bilgisayar",
          text: [
            "1. İndirme düğmesine tıkla. 2. <b>JosanCockpit-Setup.exe</b> dosyasını aç. Windows uyarırsa önce <b>Ek bilgi</b>'ye, sonra <b>Yine de çalıştır</b>'a tıkla. 3. Bitti: Josan Cockpit Başlat menüsünde ve masaüstünde.",
            "Dosyasız da olur: Edge veya Chrome'da web uygulaması olarak kur.",
          ],
        },
        {
          bilder: ["dl_mac"],
          titel: "Mac",
          text: [
            "Chrome veya Edge'de: Mac uygulamasını kur düğmesine tıkla ve <b>Yükle</b> ile onayla. Safari'de: <b>Dosya</b> menüsü, sonra <b>Dock'a Ekle</b>.",
          ],
        },
        {
          bilder: ["dl_danach"],
          titel: "Kurulumdan sonra",
          text: [
            "Giriş bilgilerini (e-posta ve şifre) Josan sana e-postayla gönderir. İlk açılışta uygulama <b>bildirim</b> gönderip gönderemeyeceğini sorar: <b>İzin ver</b>'e dokun, yoksa yeni vardiyalardan haberin olmaz.",
            "Güncelleme kurman gerekmez. Her yeni sürüm tüm cihazlara kendiliğinden gelir.",
          ],
          vorteil: "Bir kez kur, hep güncel kalsın. Güncelleme yok, mağaza yok, ücret yok, reklam yok.",
        },
        {
          bilder: ["dl_teilen"],
          titel: "İkinci bir cihaza kur",
          text: [
            "Sayfanın altında bir QR kodu var. Telefon kamerasıyla tara, sayfa telefonda açılır. Böylece uygulamayı ikinci cihaza da bir dakikada kurarsın.",
          ],
        },
      ],
    },
    {
      id: "sprache",
      titel: "2. Adım: kendi dilin",
      intro: "Uygulama altı dil konuşuyor. İstemiyorsan hiçbir şeyi Almanca okumak zorunda değilsin. Her düğme, her mesaj, her hatırlatma seçtiğin dilde görünür.",
      bloecke: [
        {
          bilder: ["willkommen_sprache"],
          titel: "İlk açılışta: Dilin",
          text: [
            "Uygulamayı ilk kez açtığında seni adınla karşılar. En üstte <b>Dilin</b> ve altı kutu vardır: DE Deutsch, FR Français, GB English, TR Türkçe, PL Polski, RO Română.",
            "<b>TR Türkçe</b>'ye dokun. Bütün uygulama hemen Türkçeye geçer. Sonra doğum gününü girersin ve <b>Devam</b>'a dokunursun.",
          ],
          vorteil: "Her vardiyayı, her değişikliği ve her mesajı tam olarak anlarsın. Tahmin yok, şantiyede yanlış anlama yok.",
        },
        {
          bilder: ["de__plan", "tr__plan", "en__plan"],
          fremd: true,
          titel: "Aynı uygulama, üç dil",
          text: [
            "Burada aynı planı Almanca, Türkçe ve İngilizce görüyorsun. Her şey aynı: aynı vardiya, aynı düğmeler, aynı renkler. Sadece dil değişiyor.",
            "İş arkadaşların senden farklı bir dil seçebilir. Herkes uygulamayı en iyi anladığı dilde okur.",
          ],
        },
        {
          bilder: ["sprache"],
          titel: "Sonra değiştirmek: Profil'de",
          text: [
            "Dili istediğin zaman değiştirebilirsin. Aşağıda <b>Profil</b>'e dokun, <b>Dil, doğum günü & acil durum kişisi</b> bölümüne kadar kaydır. <b>Uygulamanın dili</b> alanında dilini seç.",
            "Dil hesabına kaydedilir. Yeni bir telefon alsan bile dilin hazırdır.",
          ],
          vorteil: "Bir kez seç, hep doğru kalsın. Giriş yaptığın her telefonda ve bilgisayarda.",
        },
        {
          bilder: ["kopf_sprache"],
          titel: "Bilgisayarda: üst çubukta da",
          text: [
            "Bilgisayarda daha çok yer var. Orada dil ayrıca en üstteki çubukta, aramanın yanında durur. Bir tıklama yeter.",
          ],
        },
      ],
    },
    {
      id: "start",
      titel: "Giriş yap ve hazırla",
      intro: "İlk seferde iki dakika. Sonra uygulamayı diğer uygulamalar gibi açarsın.",
      bloecke: [
        {
          bilder: ["login"],
          titel: "Giriş",
          text: [
            "Sağ üstte dilini daha burada seçebilirsin. <b>Mitarbeiter</b> seçili kalsın. E-posta adresini ve şifreni gir, sonra <b>Giriş yap</b>'a dokun.",
            "Şifreni mi unuttun? <b>Şifreni mi unuttun?</b> bağlantısına dokun. Sıfırlamak için bir e-posta gelir.",
          ],
        },
        {
          bilder: ["willkommen_2"],
          titel: "Acil durum kişisini gir",
          text: [
            "İkinci adımda acil bir durumda arayacağımız bir kişiyi girersin: örneğin eşin veya annen babanı. Sonra <b>Hadi başlayalım!</b>'a dokun.",
            "Bu kişiyi sadece müdürlük, operasyon yönetimi ve yönetici görür. İş arkadaşların görmez.",
          ],
          vorteil: "Şantiyede başına bir şey gelirse kime haber vereceğimizi hemen biliriz.",
        },
        {
          bilder: ["schrift"],
          titel: "Yazıyı büyüt veya küçült",
          text: [
            "<b>Profil</b>'de, görünüm bölümünde yüzde değeriyle birlikte <b>–</b> ve <b>+</b> var. Bununla yazıyı büyütürsün, örneğin dışarıda güneşte okurken. Altında yazı tipini ve gece için açık veya koyu görünümü seçersin.",
          ],
          vorteil: "Gözlük aramadan rahat okursun. Bu ayar sadece bu cihaz için geçerli.",
        },
        {
          bilder: ["tabbar"],
          titel: "Ekranın altında altı sekme",
          text: [
            "<b>Planı</b>: vardiyaların. <b>Saatler</b>: çalıştığın saatler ve iznin. <b>Sohbet</b>: ekibin ve büro. <b>Malzeme</b>: üzerindeki malzeme. <b>Talepler</b>: izin, hastalık bildirimi, yakıt ve daha fazlası. <b>Profil</b>: bilgilerin ve ayarların.",
            "Bir sekmenin üstündeki kırmızı sayı şu demek: orada seni bekleyen bir şey var.",
          ],
        },
      ],
    },
    {
      id: "plan",
      titel: "Planı: haftan",
      intro: "En önemli sekme. Ne zaman, nerede, kiminle çalıştığını ve yanına ne alman gerektiğini burada görürsün.",
      bloecke: [
        {
          bilder: ["plan"],
          titel: "Sonraki vardiya bir bakışta",
          text: [
            "En üstte kırmızıyla eksik olan yazar, örneğin bir iş kaydı. Altında haftayı seçersin. Büyük kırmızı kart <b>sonraki vardiyanı</b> gösterir: ne kadar kaldı, şantiye, saat, görevin ve hazırlaman gerekenler.",
            "<b>Alarm saatini (.ics) yükleyin</b> ile vardiya telefonunun takvimine girer, 3 gün, 1 gün ve 2 saat önce hatırlatmayla. Altında başlangıç noktan ve boş günlerin yazar.",
          ],
          vorteil: "Artık hiçbir vardiyayı kaçırmazsın. Uygulama kapalı olsa bile telefonun seni zamanında uyarır.",
        },
        {
          bilder: ["schicht_karte"],
          titel: "Bir vardiya, tüm bilgiler",
          text: [
            "Her vardiyanın bir kartı var: şantiye ve saat, görevin (örneğin 100 SI), müşteri, <b>buluşma yeri</b> ve sahadaki <b>irtibat kişisi</b> telefon numarasıyla. Sakra'nın kim olduğunu ve kiminle çalıştığını da görürsün.",
          ],
          vorteil: "Nereye gideceğini ve kimi arayacağını önceden bilirsin. Sabah arama derdi yok.",
        },
        {
          bilder: ["bestaetigung"],
          titel: "Vardiyayı onayla",
          text: [
            "Her vardiyanın altında iki düğme var: <b>onaylandı</b> ve <b>Reddet</b>. Geleceksen onaylandı'ya dokun. Altta yeşil <b>Plan onaylandı · teşekkürler</b> yazısı çıkar.",
            "Birden fazla gün açıksa altta bir kez <b>Haftalık planı onayla</b>'ya dokunursun, bütün günler tamamdır.",
            "Operasyon yönetimi daha sonra saati veya yeri değiştirirse uygulama sana tekrar sorar. O zaman <b>Değişen vardiyaları lütfen yeniden onayla</b> yazar.",
          ],
          vorteil: "Operasyon yönetimi sana güvenebileceğini bilir. Artık teyit için telefon gelmez.",
        },
        {
          bilder: ["schicht_ablehnen"],
          titel: "Reddet, sebebiyle",
          text: [
            "Gelemiyor musun? <b>Reddet</b>'e dokun. Uygulama <b>sebebini</b> sorar. Kısaca neden yaz. Henüz emin değilsen <b>Henüz emin değilim</b>'e dokun.",
            "Sebep olmadan operasyon yönetimi uygun bir yedek bulamaz. Sebep yazınca iş hızlı gider.",
          ],
          vorteil: "Dürüstçe ve zamanında haber verirsin, telefonda tartışma olmadan. Bu senin için de iş arkadaşların için de adil.",
        },
        {
          bilder: ["route"],
          titel: "Tek dokunuşla rota ve arama",
          text: [
            "<b>Rota</b> telefonunun haritasını buluşma yerine giden yolla açar. <b>İrtibat kişisi</b> sahadaki kişiyi doğrudan arar.",
          ],
          vorteil: "Yeni bir şantiyede bile buluşma yerini hemen bulursun.",
        },
        {
          bilder: ["psa", "sicherheit"],
          titel: "KKD ve güvenlik",
          text: [
            "<b>KKD & kıyafet</b> bu görev için neye ihtiyacın olduğunu gösterir: ikaz kıyafeti, S3 ayakkabı, kimlik, baret, telsiz ve daha fazlası. Yanında olanları işaretle ve KKD'nin tam olduğunu onayla.",
            "<b>Güvenlik</b> şantiyenin en önemli kurallarını gösterir. Her yeni şantiyeden önce oku.",
          ],
          vorteil: "Evde hiçbir şey unutmazsın. Ve eve sağ salim dönersin.",
        },
        {
          bilder: ["zeiten_erfassen"],
          titel: "Gerçek saatleri gir",
          text: [
            "Daha erken mi başladın, daha uzun mu çalıştın? <b>Saatleri gir</b>'e dokun, başlangıç ve bitişi yaz ve kaydet. Uygulama plana göre <b>farkı</b> gösterir. Operasyon yönetimi kontrol eder.",
          ],
          vorteil: "Gerçekten çalıştığın her dakika kayıt altında. Senin kendi girdiğin, yazılı olarak.",
        },
        {
          bilder: ["problem_melden", "kann_nicht"],
          titel: "Sorun bildir veya iptal et",
          text: [
            "<b>Bu şantiyede sorun bildir</b>: emniyet malzemesi bozuk, giriş kapalı, iş arkadaşı gelmedi. Yaz ve <b>Şimdi bildir</b>'e dokun. Bildirim şantiye ve tarihle birlikte hemen operasyon yönetimine gider.",
            "<b>Gelemiyorum</b>: onayladığın bir vardiyaya yine de gelemiyorsan. Operasyon yönetimi hemen yeniden planlar.",
          ],
          vorteil: "Bir sorunla yalnız kalmazsın. Büro aynı saniyede haberdar olur.",
        },
        {
          bilder: ["notfall"],
          titel: "Acil durum",
          text: [
            "Planın en altında acil durum alanı var: <b>112</b>'yi ara, <b>Müdürlüğü ara</b> ve <b>Konumumu gönder</b>. Konum doğrudan operasyon yönetimine gider.",
          ],
          vorteil: "Acil bir durumda numara aramazsın. Tek dokunuş, ve yardım nerede olduğunu bilir.",
        },
      ],
    },
    {
      id: "glocke",
      titel: "Zil ve arama",
      intro: "Sağ üstte zil, sol üstte büyüteç.",
      bloecke: [
        {
          bilder: ["glocke"],
          titel: "Bildirimler",
          text: [
            "Zil seni ilgilendiren her şeyi toplar: yeni vardiya, değişen vardiya, malzeme iadesi, reddedilen iş kaydı, eksik yakıt fişi. En üstte en önemli iş yazar. Bir dokunuş doğru ekranı açar.",
          ],
          vorteil: "Ne yapman gerektiğini aramazsın. Uygulama sana doğru sırayla söyler.",
        },
        {
          bilder: ["suche"],
          titel: "Ara",
          text: [
            "Büyüteç vardiyalarında, şantiyelerde ve taleplerinde arar. Bir kelime yaz, örneğin bir şantiyenin adını.",
          ],
        },
      ],
    },
    {
      id: "stunden",
      titel: "Saatler: ne kadar çalıştın",
      intro: "Burada net saatlerini, yani molalar hariç, ve izinlerini görürsün.",
      bloecke: [
        {
          bilder: ["stunden", "stunden_monat"],
          titel: "Gün, hafta, ay",
          text: [
            "En üstte ayın toplamı yazar. Altında <b>Gün</b>, <b>Hafta</b> veya <b>Ay</b> seçersin. Geçmiş her haftayı görev sayısı ve saatlerle gösterir. Çubuklar yoğunluğunun arttığını mı azaldığını mı gösterir.",
            "İptal edilen vardiyalar ve ücretsiz kayıplar sayılmaz.",
          ],
          vorteil: "Saatlerini istediğin zaman kendin kontrol edebilirsin. Ay sonunda sürpriz yok.",
        },
        {
          bilder: ["stunden_urlaub"],
          titel: "İzin ve saat hesabı",
          text: [
            "Altta yıllık <b>izin hakkın</b>, kaç gün <b>kullandığın</b> ve ne kadar <b>kalan iznin</b> olduğu yazar.",
            "Önemli: geçen yıldan kalan izin <b>30 Mart</b>'ta yanar. Zamanında planla.",
          ],
          vorteil: "Sormadan önce iznini görürsün. Ve hiçbir izin günün yanlışlıkla kaybolmaz.",
        },
      ],
    },
    {
      id: "chat",
      titel: "Sohbet: ekibin ve büro",
      intro: "İki alan: şantiyedeki ekibin için <b>Vardiyalar</b>, büro için <b>Sevkiyat</b>.",
      bloecke: [
        {
          bilder: ["chat"],
          titel: "Duyuru panosu ve bölümler",
          text: [
            "En üstte firmanın önemli haberleriyle <b>Duyuru panosu</b> var, örneğin yeni bir son tarih veya bir personel toplantısı. Okuduğunda <b>okudum & anladım</b>'a dokun.",
            "Altında: <b>Bir bölüme yaz</b>. Sorun doğrudan doğru yere gider: operasyon yönetimi, bordro muhasebesi, yakıt, malzeme yönetimi ve diğerleri.",
          ],
          vorteil: "Sorun doğru kişiye yazılı olarak ulaşır. Hiçbir şey kaybolmaz, beş kez aramana gerek kalmaz.",
        },
        {
          bilder: ["chat_dispo"],
          titel: "Sevkiyata mesaj",
          text: [
            "<b>Sevkiyat</b> alanında büronun sana yazdıklarını okursun ve alttaki alandan doğrudan cevap verirsin.",
          ],
        },
      ],
    },
    {
      id: "material",
      titel: "Malzeme: üzerindeki eşyalar",
      intro: "İkaz sistemleri, el lambaları, telsizler: hepsinin bir QR kodu var.",
      bloecke: [
        {
          bilder: ["material"],
          titel: "Her şey gözünün önünde",
          text: [
            "En üstte büyük düğme <b>QR kodunu tara</b>: alırken ve geri getirirken. Altında kaç parçanın sende olduğunu ve hangi şantiyede olduğunu görürsün. Her kart bir parçayı, ne zamandan beri sende olduğunu ve iadenin kontrol edilip edilmediğini gösterir.",
          ],
          vorteil: "Neyin hâlâ sende olduğunu her zaman bilirsin. Ve bir şeyi iade ettiğini kanıtlayabilirsin.",
        },
        {
          bilder: ["material_scan"],
          titel: "Tara",
          text: [
            "En kolayı QR kodu telefonunun normal kamerasıyla taramak. Kamera uygulamayı doğrudan doğru parçada açar. Olmazsa QR'ın altındaki kodu elle girersin.",
          ],
        },
      ],
    },
    {
      id: "antraege",
      titel: "Talepler: hepsi telefondan",
      intro: "Kâğıt yok, büroya gitmek yok. Her talebin kendi kutusu var.",
      bloecke: [
        {
          bilder: ["antr"],
          titel: "Taleplerin",
          text: [
            "<b>Yakıt</b>, <b>İş kayıtları</b> (Sakra isen), <b>İzin</b>, <b>Hastalık bildirimi</b>, <b>Görüşme</b>, <b>Diğer talep</b>, <b>Vardiya değişimi</b>, <b>Avans</b> ve <b>Giriş bildirimi</b>. Altta taleplerini ve durumlarını görürsün.",
          ],
          vorteil: "Talebinin ulaşıp ulaşmadığını, onaylanıp onaylanmadığını ve nedenini her an görürsün.",
        },
        {
          bilder: ["antrag_urlaub"],
          titel: "İzin",
          text: [
            "Türü seç, <b>başlangıç</b> ve <b>bitiş</b> tarihini gir, istersen bir not ekle, sonra <b>Gönder</b>. Bir belge de ekleyebilirsin, örneğin bir rezervasyon.",
          ],
          vorteil: "İzin istemek bir dakika sürer. Cevap uygulamaya gelir.",
        },
        {
          bilder: ["antrag_krank"],
          titel: "Hastalık bildirimi",
          text: [
            "Ne zamandan beri hastasın, tahminen ne zamana kadar. Rapor belgesinin (AU) fotoğrafını çekmen yeter. Bildirim doğrudan sevkiyata gider. Onaydan sonra planda otomatik olarak yok görünürsün. Raporu sonra da gönderebilirsin.",
          ],
          vorteil: "Kendini kötü hissettiğinde yataktan bir fotoğraf yeter. Büroya gitmek yok.",
        },
        {
          bilder: ["antrag_kraftstoff"],
          titel: "Yakıt",
          text: [
            "<b>Taleplerim</b> altında yakıt hesabını ve her yolculuğu güzergâh, kilometre ve önerilen tutarla görürsün. Yeni bir talebi yeni talep düğmesiyle açarsın. Reddedilirse sebebi yanında yazar.",
          ],
          vorteil: "Yolculukların düzgün hesaplanır ve her adımı görürsün. Kâğıt işi olmadan.",
        },
        {
          bilder: ["antrag_vorschuss", "antrag_tausch"],
          titel: "Avans ve vardiya değişimi",
          text: [
            "<b>Avans</b>: tutarı ve sebebi yaz. Talep bordro muhasebesine ve müdürlüğe gider.",
            "<b>Vardiya değişimi</b>: vardiyayı seç, iş arkadaşını seç, sebebi yaz. Önce iş arkadaşın kabul eder, sonra operasyon yönetimi karar verir.",
          ],
          vorteil: "Para ve randevu işlerini doğrudan ve gizlice halledersin, herkesin önünde sormadan.",
        },
        {
          bilder: ["antrag_checkin"],
          titel: "Giriş bildirimi: Sahadayım",
          text: [
            "Şantiyeye vardığında vardiyanda <b>Sahadayım</b>'a dokun. Saat kaydedilir.",
          ],
          vorteil: "Dakikliğin kayıt altında. Kimse orada olmadığını söyleyemez.",
        },
        {
          bilder: ["antrag_sonstige", "antrag_gespraech"],
          titel: "Diğer talep ve görüşme",
          text: [
            "<b>Diğer talep</b>: geri kalan her şey için, örneğin eksik bir iş pantolonu. Takım liderine gider, cevabı Talepler altında okursun.",
            "<b>Görüşme</b>: yüz yüze konuşmak mı istiyorsun? Konuyu ve istediğin zamanı yaz.",
          ],
          vorteil: "Her isteğin bir yolu var. Ve her zaman bir cevap alırsın, ret bile olsa sebebiyle.",
        },
      ],
    },
    {
      id: "profil",
      titel: "Profil: bilgilerin",
      intro: "Firmanın senin hakkında bilmesi gerekenleri burada güncel tutarsın. Ve uygulamayı kendine göre ayarlarsın.",
      bloecke: [
        {
          bilder: ["profil"],
          titel: "Fotoğraf ve bordrolar",
          text: [
            "Bir fotoğraf yükle. İş arkadaşların onu ekip sohbetinde görür. <b>Bordrolarım</b> altında, büro hazırlar hazırlamaz bordrolarını bulursun.",
          ],
          vorteil: "Bordron her an telefonunda. Kaybolacak kâğıt yok.",
        },
        {
          bilder: ["profil_daten", "profil_nachweise"],
          titel: "Adres, telefon, belgeler",
          text: [
            "Bilgilerim bölümünde başlangıç noktanı (adresini) ve telefonunu kendin değiştirirsin. Adres aynı zamanda yakıt hesabının temelidir.",
            "<b>Belgelerim</b> altında göz testi, uygunluk ve diğer belgeleri son geçerlilik tarihiyle girersin. Sevkiyat, süre dolmadan 30 gün önce otomatik uyarılır.",
          ],
          vorteil: "Belgelerin artık fark edilmeden dolmaz. Birden bir şantiyeden alınmazsın.",
        },
        {
          bilder: ["profil_verfuegbarkeit", "profil_push"],
          titel: "Müsaitlik ve bildirimler",
          text: [
            "<b>Müsaitliğim</b> gelecek üç haftayı gösterir. Değiştirmek için bir güne dokun: boş, <b>+</b> çalışmak istiyorum, <b>×</b> müsait değilim. Sevkiyat bunu planlama yaparken canlı görür. Bu bir izin talebinin yerine geçmez.",
            "<b>Bildirimleri aç</b>: böylece uygulama kapalı olsa bile telefonun her yeni veya değişen vardiyada seni uyarır. Lütfen mutlaka aç.",
          ],
          vorteil: "Daha çok mu çalışmak istiyorsun? Tek dokunuşla göster. Bir gün izne mi ihtiyacın var? Sevkiyat plan yapmadan önce bilir.",
        },
        {
          bilder: ["profil_passwort"],
          titel: "Şifre ve araç",
          text: [
            "Burada şifreni değiştirirsin (en az 6 karakter). Firma aracı kullanıyorsan <b>Kullandığım araç</b> altında iade, arıza bildirimi ve araç talebiyle birlikte bulursun.",
          ],
        },
      ],
    },
  ],

  schluss: {
    titel: "Pazartesi için kontrol listen",
    punkte: [
      "Dil seçildi",
      "Doğum günü ve acil durum kişisi girildi",
      "Bildirimler açıldı",
      "Profilde adres ve telefon kontrol edildi",
      "Gelecek hafta planda onaylandı",
      "Yazı boyutu rahat okuyacağın şekilde ayarlandı",
    ],
    text: "Sorun mu var? Sohbette operasyon yönetimine yaz. Ya da takım liderinle konuş. Başlangıçta sana seve seve yardım ederiz.",
  },

  erinnerungen: [
    {
      tag: "28.09 Pazartesi",
      titel: "Uygulamayı kur",
      lead: "Bir hafta sonra başlıyoruz. Bugün tek bir şey: uygulamayı telefonuna kur. Bilgisayarın varsa oraya da.",
      schritte: [
        ["dl_start", "<b>josan-cockpit.de/download</b> adresini aç ve sağ üstte <b>Türkçe</b>'yi seç."],
        ["dl_geraete", "Cihazını seç: iPhone, Android, Windows veya Mac. Sayfa her adımı gösterir."],
        ["dl_danach", "E-postadaki bilgilerle giriş yap ve <b>bildirimlere izin ver</b>."],
      ],
      vorteil: "Bir uygulama, bir hesap, iki cihaz. Yolda telefonda, evde bilgisayarda. Mağaza yok, ücret yok, güncellemeler kendiliğinden gelir.",
      merke: "iPhone: sayfayı <b>Safari</b>'de aç. Android: <b>Chrome</b>'da. WhatsApp'tan mı açtın? Önce tarayıcıda aç.",
    },
    {
      tag: "29.09 Salı",
      titel: "Dilini seç",
      lead: "Uygulama Türkçe, Deutsch, English, Français, Polski ve Română konuşuyor. Bugün: dilini seç.",
      schritte: [
        ["willkommen_sprache", "İlk açılışta uygulama <b>Dilin</b>'i gösterir. <b>TR Türkçe</b>'ye dokun."],
        ["sprache", "Sonra <b>Profil</b>'de, <b>Uygulamanın dili</b> alanında değiştirirsin."],
      ],
      vergleich: true,
      vorteil: "Her vardiyayı ve her mesajı tam olarak anlarsın, çeviri yok, soru sormak yok.",
      merke: "Dil hesabına aittir. Telefonda, bilgisayarda ve her yeni cihazda geçerlidir.",
    },
    {
      tag: "30.09 Çarşamba",
      titel: "Vardiyayı iki saniyede onayla",
      lead: "Her vardiya senden bir cevap alır: onaylandı veya reddedildi. Uygulamadaki en önemli alışkanlık bu.",
      schritte: [
        ["bestaetigung", "Her vardiyanın altında: <b>onaylandı</b> veya <b>Reddet</b>."],
        ["schicht_ablehnen", "Reddederken kısaca <b>sebebini</b> yazarsın. Emin değil misin? <b>Henüz emin değilim</b>."],
      ],
      vorteil: "Operasyon yönetimi seni aramak yerine seninle planlar. Erken haber veren, streslenmeden adil bir yedek alır.",
      merke: "Birden fazla gün mü açık? Altta <b>Haftalık planı onayla</b>'ya dokun, tamam. Bir vardiya değişirse uygulama sana tekrar sorar.",
    },
    {
      tag: "01.10 Perşembe",
      titel: "Senin zamanın, senin güvenliğin",
      lead: "Şantiyede iki şey önemli: saatlerinin doğru olması ve güvende olman. İkisi de tek dokunuşla olur.",
      schritte: [
        ["zeiten_erfassen", "Daha uzun mu çalıştın? <b>Saatleri gir</b>, başlangıç ve bitiş, kaydet."],
        ["problem_melden", "Bir şey mi ters? <b>Bu şantiyede sorun bildir</b>. Operasyon yönetimi hemen öğrenir."],
        ["notfall", "Planın en altında: <b>112</b>, müdürlüğü ara, <b>Konumumu gönder</b>."],
      ],
      vorteil: "Çalıştığın her dakika uygulamada yazılı. Acil bir durumda yardım nerede olduğunu hemen bilir.",
      merke: "Her yeni şantiyeden önce: vardiyada <b>KKD & kıyafet</b> ve <b>Güvenlik</b>'i aç.",
    },
    {
      tag: "02.10 Cuma",
      titel: "Kâğıtsız talepler. Pazartesi başlıyoruz",
      lead: "İzin, hastalık bildirimi, yakıt, avans: artık hepsi telefondan veya bilgisayardan. Pazartesi uygulama herkes için başlıyor.",
      schritte: [
        ["antr", "<b>Talepler</b> sekmesi: her istek için bir kutu."],
        ["antrag_urlaub", "İzin: başlangıç, bitiş, <b>Gönder</b>. Bir dakika. Hasta mısın? Raporun fotoğrafı, <b>Gönder</b>."],
        ["profil_push", "<b>Profil</b>'de: <b>Bildirimleri aç</b>. Böylece hiçbir vardiyayı kaçırmazsın."],
      ],
      vorteil: "Beklemek yok, peşinden koşmak yok, büroya gitmek yok. Cevap sebebiyle birlikte uygulamaya gelir.",
      merke: "5 Ekim Pazartesi'den itibaren plan ve değişiklikler sadece uygulamadan gelir. Sorun mu var? Sohbette operasyon yönetimine yaz.",
    },
  ],
};
