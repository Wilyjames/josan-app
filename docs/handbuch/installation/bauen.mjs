// Guide d'installation Josan Cockpit : une page A4 par langue (DE FR EN TR PL RO),
// HTML autonome (images en data URI) + PDF via Chrome (puppeteer-core du depot).
//   node docs/handbuch/installation/bauen.mjs   (depuis la racine du depot)
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import puppeteer from "puppeteer-core";

const ICI = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(ICI, "../../..");
const dataUri = (p, mime) => `data:${mime};base64,${readFileSync(p).toString("base64")}`;
const QR = dataUri(resolve(ICI, "josan-cockpit-qr.png"), "image/png");
const LOGO = dataUri(resolve(ICI, "logo-farbe.png"), "image/png"); // logo couleur officiel (bleu), sur pastille blanche
const URL_APP = "josan-cockpit.de";

const L = [
  {
    code: "de", name: "Deutsch",
    title: "Josan Cockpit installieren",
    sub: "Handy, Tablet und PC. In zwei Minuten.",
    intro: "Josan Cockpit ist eine Web-App. Es gibt keinen App-Store und nichts herunterzuladen. Du öffnest einmal die Adresse, tippst auf „Installieren“, und die App liegt wie jede andere App auf deinem Startbildschirm. Updates kommen von selbst.",
    addr: "Die Adresse", scan: "QR-Code mit der Kamera scannen, oder die Adresse im Browser eintippen.",
    loginH: "Anmelden",
    login: "Deine Zugangsdaten (E-Mail und Passwort) bekommst du von Josan per E-Mail. Passwort vergessen? Der Link dafür steht auf dem Anmeldebildschirm.",
    cards: [
      { h: "iPhone und iPad", steps: ["Die Adresse in Safari öffnen (nicht in Chrome).", "Unten das Teilen-Symbol antippen: das Quadrat mit dem Pfeil nach oben.", "„Zum Home-Bildschirm“ wählen, dann „Hinzufügen“."], note: "Benachrichtigungen kommen nur an, wenn die App vom Home-Bildschirm aus geöffnet wird." },
      { h: "Android, Handy und Tablet", steps: ["Die Adresse in Chrome öffnen.", "Oben rechts auf die drei Punkte tippen.", "„App installieren“ wählen, dann „Installieren“."], note: "Steht dort „Zum Startbildschirm hinzufügen“, ist es dasselbe." },
      { h: "PC, Windows und Mac", steps: ["Die Adresse in Edge oder Chrome öffnen.", "Rechts in der Adressleiste erscheint ein kleines Symbol „App installieren“. Anklicken.", "„Installieren“ bestätigen. Die App erscheint im Startmenü und lässt sich an die Taskleiste heften."], note: "Mac mit Safari: Menü „Ablage“, dann „Zum Dock hinzufügen“." },
    ],
    tipH: "Wichtig",
    tip: "Beim ersten Start fragt die App, ob sie Benachrichtigungen senden darf. „Erlauben“ antippen, sonst erfährst du nichts von neuen Schichten.",
    footer: "Fragen: an die Disposition.",
  },
  {
    code: "fr", name: "Français",
    title: "Installer Josan Cockpit",
    sub: "Téléphone, tablette et PC. En deux minutes.",
    intro: "Josan Cockpit est une application web. Pas d'App Store, rien à télécharger. Tu ouvres une fois l'adresse, tu touches « Installer », et l'app se place sur ton écran d'accueil comme toutes les autres. Les mises à jour arrivent toutes seules.",
    addr: "L'adresse", scan: "Scanne le QR code avec l'appareil photo, ou tape l'adresse dans le navigateur.",
    loginH: "Connexion",
    login: "Tes identifiants (e-mail et mot de passe) te sont envoyés par Josan par e-mail. Mot de passe oublié ? Le lien est sur l'écran de connexion.",
    cards: [
      { h: "iPhone et iPad", steps: ["Ouvre l'adresse dans Safari (pas dans Chrome).", "Touche le bouton Partager en bas : le carré avec la flèche vers le haut.", "Choisis « Sur l'écran d'accueil », puis « Ajouter »."], note: "Les notifications n'arrivent que si l'app est ouverte depuis l'écran d'accueil." },
      { h: "Android, téléphone et tablette", steps: ["Ouvre l'adresse dans Chrome.", "Touche les trois points en haut à droite.", "Choisis « Installer l'application », puis « Installer »."], note: "Si tu vois « Ajouter à l'écran d'accueil » à la place, c'est la même chose." },
      { h: "PC, Windows et Mac", steps: ["Ouvre l'adresse dans Edge ou Chrome.", "À droite dans la barre d'adresse apparaît une petite icône « Installer l'application ». Clique dessus.", "Confirme « Installer ». L'app apparaît dans le menu Démarrer et peut être épinglée à la barre des tâches."], note: "Mac avec Safari : menu « Fichier », puis « Ajouter au Dock »." },
    ],
    tipH: "Important",
    tip: "Au premier démarrage, l'app demande l'autorisation d'envoyer des notifications. Touche « Autoriser », sinon tu ne seras pas prévenu des nouvelles Schichten.",
    footer: "Questions : la Disposition.",
  },
  {
    code: "en", name: "English",
    title: "Install Josan Cockpit",
    sub: "Phone, tablet and PC. In two minutes.",
    intro: "Josan Cockpit is a web app. There is no app store and nothing to download. Open the address once, tap “Install”, and the app sits on your home screen like any other. Updates arrive on their own.",
    addr: "The address", scan: "Scan the QR code with your camera, or type the address into your browser.",
    loginH: "Signing in",
    login: "Your login details (e-mail and password) are sent to you by Josan by e-mail. Forgot your password? The link is on the sign-in screen.",
    cards: [
      { h: "iPhone and iPad", steps: ["Open the address in Safari (not in Chrome).", "Tap the Share button at the bottom: the square with the arrow pointing up.", "Choose “Add to Home Screen”, then “Add”."], note: "Notifications only arrive when the app is opened from the home screen." },
      { h: "Android, phone and tablet", steps: ["Open the address in Chrome.", "Tap the three dots at the top right.", "Choose “Install app”, then “Install”."], note: "If you see “Add to Home screen” instead, it is the same thing." },
      { h: "PC, Windows and Mac", steps: ["Open the address in Edge or Chrome.", "A small “Install app” icon appears on the right of the address bar. Click it.", "Confirm “Install”. The app appears in the Start menu and can be pinned to the taskbar."], note: "Mac with Safari: menu “File”, then “Add to Dock”." },
    ],
    tipH: "Important",
    tip: "On first start the app asks for permission to send notifications. Tap “Allow”, otherwise you will not hear about new shifts.",
    footer: "Questions: the Disposition.",
  },
  {
    code: "tr", name: "Türkçe",
    title: "Josan Cockpit'i yükle",
    sub: "Telefon, tablet ve bilgisayar. İki dakikada.",
    intro: "Josan Cockpit bir web uygulamasıdır. Uygulama mağazası yok, indirilecek bir şey yok. Adresi bir kez aç, „Yükle“ye dokun, uygulama diğerleri gibi ana ekranında yerini alır. Güncellemeler kendiliğinden gelir.",
    addr: "Adres", scan: "QR kodu kamerayla tara ya da adresi tarayıcıya yaz.",
    loginH: "Giriş",
    login: "Giriş bilgilerin (e-posta ve şifre) sana Josan tarafından e-posta ile gönderilir. Şifreni mi unuttun? Bağlantı giriş ekranında.",
    cards: [
      { h: "iPhone ve iPad", steps: ["Adresi Safari'de aç (Chrome'da değil).", "Alttaki Paylaş düğmesine dokun: yukarı ok işaretli kare.", "„Ana Ekrana Ekle“yi seç, sonra „Ekle“."], note: "Bildirimler yalnızca uygulama ana ekrandan açıldığında gelir." },
      { h: "Android, telefon ve tablet", steps: ["Adresi Chrome'da aç.", "Sağ üstteki üç noktaya dokun.", "„Uygulamayı yükle“yi seç, sonra „Yükle“."], note: "Bunun yerine „Ana ekrana ekle“ görürsen, aynı şeydir." },
      { h: "Bilgisayar, Windows ve Mac", steps: ["Adresi Edge veya Chrome'da aç.", "Adres çubuğunun sağında küçük bir „Uygulamayı yükle“ simgesi belirir. Tıkla.", "„Yükle“yi onayla. Uygulama Başlat menüsünde görünür ve görev çubuğuna sabitlenebilir."], note: "Mac'te Safari ile: „Dosya“ menüsü, sonra „Dock'a Ekle“." },
    ],
    tipH: "Önemli",
    tip: "İlk açılışta uygulama bildirim izni ister. „İzin ver“e dokun, yoksa yeni vardiyalardan haberin olmaz.",
    footer: "Sorular: Disposition.",
  },
  {
    code: "pl", name: "Polski",
    title: "Zainstaluj Josan Cockpit",
    sub: "Telefon, tablet i komputer. W dwie minuty.",
    intro: "Josan Cockpit to aplikacja internetowa. Nie ma sklepu z aplikacjami i nie ma nic do pobrania. Otwierasz raz adres, dotykasz „Zainstaluj”, a aplikacja pojawia się na ekranie głównym jak każda inna. Aktualizacje przychodzą same.",
    addr: "Adres", scan: "Zeskanuj kod QR aparatem albo wpisz adres w przeglądarce.",
    loginH: "Logowanie",
    login: "Dane logowania (e-mail i hasło) otrzymasz od Josan e-mailem. Nie pamiętasz hasła? Link jest na ekranie logowania.",
    cards: [
      { h: "iPhone i iPad", steps: ["Otwórz adres w Safari (nie w Chrome).", "Dotknij przycisku Udostępnij na dole: kwadrat ze strzałką w górę.", "Wybierz „Do ekranu początkowego”, potem „Dodaj”."], note: "Powiadomienia przychodzą tylko wtedy, gdy aplikacja jest otwierana z ekranu początkowego." },
      { h: "Android, telefon i tablet", steps: ["Otwórz adres w Chrome.", "Dotknij trzech kropek w prawym górnym rogu.", "Wybierz „Zainstaluj aplikację”, potem „Zainstaluj”."], note: "Jeśli zamiast tego widzisz „Dodaj do ekranu głównego”, to to samo." },
      { h: "Komputer, Windows i Mac", steps: ["Otwórz adres w Edge lub Chrome.", "Po prawej stronie paska adresu pojawi się mała ikona „Zainstaluj aplikację”. Kliknij ją.", "Potwierdź „Zainstaluj”. Aplikacja pojawi się w menu Start i można ją przypiąć do paska zadań."], note: "Mac z Safari: menu „Plik”, potem „Dodaj do Docka”." },
    ],
    tipH: "Ważne",
    tip: "Przy pierwszym uruchomieniu aplikacja prosi o zgodę na powiadomienia. Dotknij „Zezwól”, inaczej nie dowiesz się o nowych zmianach.",
    footer: "Pytania: Disposition.",
  },
  {
    code: "ro", name: "Română",
    title: "Instalează Josan Cockpit",
    sub: "Telefon, tabletă și calculator. În două minute.",
    intro: "Josan Cockpit este o aplicație web. Nu există magazin de aplicații și nimic de descărcat. Deschizi o dată adresa, atingi „Instalează”, iar aplicația apare pe ecranul principal ca oricare alta. Actualizările vin de la sine.",
    addr: "Adresa", scan: "Scanează codul QR cu camera sau scrie adresa în browser.",
    loginH: "Autentificare",
    login: "Datele de conectare (e-mail și parolă) le primești de la Josan prin e-mail. Ai uitat parola? Linkul este pe ecranul de conectare.",
    cards: [
      { h: "iPhone și iPad", steps: ["Deschide adresa în Safari (nu în Chrome).", "Atinge butonul Partajare din partea de jos: pătratul cu săgeata în sus.", "Alege „Adaugă la ecranul principal”, apoi „Adaugă”."], note: "Notificările ajung doar dacă aplicația este deschisă de pe ecranul principal." },
      { h: "Android, telefon și tabletă", steps: ["Deschide adresa în Chrome.", "Atinge cele trei puncte din dreapta sus.", "Alege „Instalează aplicația”, apoi „Instalează”."], note: "Dacă vezi în schimb „Adaugă pe ecranul de pornire”, este același lucru." },
      { h: "Calculator, Windows și Mac", steps: ["Deschide adresa în Edge sau Chrome.", "În dreapta barei de adrese apare o pictogramă mică „Instalează aplicația”. Dă clic pe ea.", "Confirmă „Instalează”. Aplicația apare în meniul Start și poate fi fixată în bara de activități."], note: "Mac cu Safari: meniul „Fișier”, apoi „Adaugă în Dock”." },
    ],
    tipH: "Important",
    tip: "La prima pornire aplicația cere permisiunea pentru notificări. Atinge „Permite”, altfel nu vei afla de schimburile noi.",
    footer: "Întrebări: Disposition.",
  },
];

const ICONS = {
  0: '<svg viewBox="0 0 24 24"><rect x="6.5" y="2.5" width="11" height="19" rx="2.2"/><line x1="10.5" y1="18.5" x2="13.5" y2="18.5"/></svg>',
  1: '<svg viewBox="0 0 24 24"><rect x="4" y="2.5" width="16" height="19" rx="2.2"/><circle cx="12" cy="18.3" r=".9" fill="currentColor" stroke="none"/></svg>',
  2: '<svg viewBox="0 0 24 24"><rect x="2.5" y="4.5" width="19" height="12.5" rx="1.8"/><line x1="1.5" y1="20" x2="22.5" y2="20"/></svg>',
};

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const page = (t) => `
<section class="page" lang="${t.code}">
  <header class="top">
    <img class="logo" src="${LOGO}" alt="Josan-Bahnbetrieb">
    <div class="ttl"><h1>${esc(t.title)}</h1><p>${esc(t.sub)}</p></div>
    <div class="lang">${esc(t.name)}</div>
  </header>
  <p class="intro">${esc(t.intro)}</p>
  <div class="cols">
    <aside class="left">
      <div class="addr">
        <div class="lbl">${esc(t.addr)}</div>
        <div class="url">${URL_APP}</div>
        <img class="qr" src="${QR}" alt="QR ${URL_APP}">
        <p class="scan">${esc(t.scan)}</p>
      </div>
      <div class="login"><div class="lbl">${esc(t.loginH)}</div><p>${esc(t.login)}</p></div>
    </aside>
    <main class="right">
      ${t.cards.map((c, i) => `
      <article class="card">
        <h2><span class="ic">${ICONS[i]}</span>${esc(c.h)}</h2>
        <ol>${c.steps.map((s) => `<li>${esc(s)}</li>`).join("")}</ol>
        <p class="note">${esc(c.note)}</p>
      </article>`).join("")}
    </main>
  </div>
  <div class="tip"><b>${esc(t.tipH)}</b> ${esc(t.tip)}</div>
  <footer class="foot"><span>${esc(t.footer)}</span><span>Josan-Bahnbetrieb · ${URL_APP}</span></footer>
</section>`;

const CSS = `
:root{--navy:#0A1523;--gold:#B0893C;--ivory:#FAF8F4;--ink:#1B2430;--mute:#5B6572;--line:#E4DFD5;--jf:'Inter','Segoe UI',system-ui,-apple-system,Roboto,sans-serif;--sf:'Iowan Old Style','Palatino Linotype',Palatino,Georgia,serif}
*{box-sizing:border-box;margin:0;padding:0}
html,body{background:#fff;color:var(--ink);font-family:var(--jf);font-size:10.8pt;line-height:1.42;-webkit-print-color-adjust:exact;print-color-adjust:exact}
@page{size:A4;margin:0}
.page{width:210mm;height:297mm;padding:0 0 9mm;overflow:hidden;page-break-after:always;break-after:page;display:flex;flex-direction:column;background:var(--ivory)}
.page:last-child{page-break-after:auto;break-after:auto}
.top{background:var(--navy);color:#fff;padding:9mm 14mm 8mm;display:flex;align-items:center;gap:8mm}
.logo{height:18mm;width:auto;background:#fff;border-radius:2.5mm;padding:1.5mm 3mm}
.ttl h1{font-family:var(--sf);font-weight:500;font-size:21pt;letter-spacing:.2pt;color:#fff}
.ttl p{color:#C9B27A;font-size:10.5pt;margin-top:1mm}
.lang{margin-left:auto;border:1px solid var(--gold);color:var(--gold);border-radius:99px;padding:1.2mm 4mm;font-size:8.5pt;letter-spacing:.6pt;text-transform:uppercase}
.intro{padding:6mm 14mm 0;font-size:11pt;color:var(--ink);max-width:180mm}
.cols{display:flex;gap:8mm;padding:5mm 14mm 0;flex:1;align-items:stretch}
.left{width:70mm;flex:none;display:flex;flex-direction:column;gap:5mm}
.right{flex:1;display:flex;flex-direction:column;gap:4.5mm}
.lbl{font-size:8pt;letter-spacing:1pt;text-transform:uppercase;color:var(--gold);font-weight:700;margin-bottom:1.5mm}
.addr{background:#fff;border:1px solid var(--line);border-radius:3mm;padding:5mm 5mm 4mm;text-align:center}
.addr .lbl{text-align:left}
.url{font-family:var(--sf);font-size:17.5pt;color:var(--navy);letter-spacing:.2pt;margin:1mm 0 3mm;word-break:break-all}
.qr{width:50mm;height:50mm;display:block;margin:0 auto;border:1px solid var(--line);border-radius:2mm}
.scan{font-size:9.2pt;color:var(--mute);margin-top:3mm;text-align:left}
.login{background:#fff;border:1px solid var(--line);border-radius:3mm;padding:4.5mm 5mm}
.login p{font-size:10.2pt;color:var(--ink)}
.card{background:#fff;border:1px solid var(--line);border-left:1.2mm solid var(--gold);border-radius:3mm;padding:4.5mm 6mm 4mm 6mm}
.card h2{font-family:var(--sf);font-weight:500;font-size:13pt;color:var(--navy);display:flex;align-items:center;gap:3mm;margin-bottom:2mm}
.ic{display:inline-flex;width:7mm;height:7mm;border-radius:2mm;background:var(--navy);color:var(--gold);align-items:center;justify-content:center;flex:none}
.ic svg{width:4.6mm;height:4.6mm;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
.card ol{counter-reset:s;list-style:none;display:flex;flex-direction:column;gap:1.2mm}
.card li{counter-increment:s;position:relative;padding-left:8mm;font-size:10.6pt}
.card li::before{content:counter(s);position:absolute;left:0;top:.3mm;width:5.6mm;height:5.6mm;border-radius:50%;background:var(--gold);color:#fff;font-weight:700;font-size:8.3pt;display:flex;align-items:center;justify-content:center}
.note{margin-top:2.5mm;padding-left:8mm;font-size:9.4pt;color:var(--mute)}
.tip{margin:5mm 14mm 0;background:var(--navy);color:#fff;border-radius:3mm;padding:4mm 6mm;font-size:10.6pt}
.tip b{color:var(--gold);margin-right:2mm;letter-spacing:.3pt}
.foot{margin:4mm 14mm 0;display:flex;justify-content:space-between;font-size:8.4pt;color:var(--mute);border-top:1px solid var(--line);padding-top:2.5mm}
@media screen{body{background:#cfcbc2;padding:8mm 0}.page{margin:0 auto 8mm;box-shadow:0 2mm 8mm rgba(0,0,0,.18)}}
@media screen and (max-width:900px){.page{width:100%;height:auto;min-height:0;overflow:visible}.cols{flex-direction:column}.left{width:100%}.intro,.cols,.tip,.foot,.top{padding-left:6mm;padding-right:6mm}.tip,.foot{margin-left:6mm;margin-right:6mm}}
`;

const html = `<!doctype html>
<html lang="de"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Josan Cockpit installieren</title>
<style>${CSS}</style></head>
<body>${L.map(page).join("\n")}</body></html>`;

const OUT_HTML = resolve(ICI, "Josan-Cockpit-Installation.html");
writeFileSync(OUT_HTML, html, "utf8");
console.log("HTML", OUT_HTML, (html.length / 1024).toFixed(0), "ko");

const CHROMES = ["C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe", "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe"];
const CHROME = CHROMES.find((c) => existsSync(c));
const browser = await puppeteer.launch({ executablePath: CHROME, headless: "new", args: ["--allow-file-access-from-files"] });
const p = await browser.newPage();
await p.goto(pathToFileURL(OUT_HTML).href, { waitUntil: "networkidle0", timeout: 60000 });
await p.evaluate(async () => { if (document.fonts) await document.fonts.ready; });
// mesure : chaque page tient-elle dans 297 mm ?
const mesure = await p.evaluate(() => [...document.querySelectorAll(".page")].map((s) => {
  const r = s.getBoundingClientRect();
  const foot = s.querySelector(".foot").getBoundingClientRect();
  return { lang: s.getAttribute("lang"), pageH: Math.round(r.height), footBottom: Math.round(foot.bottom - r.top), overflow: s.scrollHeight > s.clientHeight + 1 };
}));
console.table(mesure);
const OUT_PDF = resolve(ICI, "Josan-Cockpit-Installation.pdf");
await p.pdf({ path: OUT_PDF, format: "A4", printBackground: true, margin: { top: 0, right: 0, bottom: 0, left: 0 }, preferCSSPageSize: true });
await browser.close().catch(() => {}); setTimeout(() => process.exit(0), 3000).unref();
console.log("PDF", OUT_PDF);
