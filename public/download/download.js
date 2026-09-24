// =============================================================================
//  PAGE DE TÉLÉCHARGEMENT (public/download/index.html) : tout ce qui bouge.
//
//  Fichier à part, et non script en ligne : la CSP de la maison (public/_headers)
//  dit `script-src 'self'`. Un <script> dans la page serait refusé en silence.
//
//   . la langue : ?lang=, sinon celle de l'écran de connexion (même clé de
//     stockage), sinon celle du navigateur ; l'allemand est lu dans la page ;
//   . l'appareil : il choisit le bouton principal et la carte mise en avant ;
//   . l'installation en un clic : Chrome et Edge annoncent `beforeinstallprompt`
//     quand l'app est installable ; le bouton l'ouvre. Sans cet événement
//     (iPhone, Safari, Firefox, app déjà installée), le même bouton ouvre la
//     marche à suivre de l'appareil, jamais un clic mort ;
//   . /download/versionen.json : taille et version de chaque fichier, les
//     mêmes chiffres que ceux dont le programme Windows se sert pour se mettre
//     à jour.
// =============================================================================
(function () {
  "use strict";

  var SPRACHEN = ["de", "fr", "en", "tr", "pl", "ro"];
  var SPRACH_NAMEN = { de: "Deutsch", fr: "Français", en: "English", tr: "Türkçe", pl: "Polski", ro: "Română" };
  // Drapeaux dessinés au carré : la pastille ronde les recadre sans les déformer.
  var FLAGGEN = {
    de: '<svg viewBox="0 0 30 30"><rect width="30" height="10" fill="#141414"/><rect y="10" width="30" height="10" fill="#DD0000"/><rect y="20" width="30" height="10" fill="#FFCE00"/></svg>',
    fr: '<svg viewBox="0 0 30 30"><rect width="10" height="30" fill="#0055A4"/><rect x="10" width="10" height="30" fill="#fff"/><rect x="20" width="10" height="30" fill="#EF4135"/></svg>',
    en: '<svg viewBox="0 0 30 30"><rect width="30" height="30" fill="#012169"/><path d="M0 0l30 30M30 0L0 30" stroke="#fff" stroke-width="6"/><path d="M0 0l30 30M30 0L0 30" stroke="#C8102E" stroke-width="2.2"/><path d="M15 0v30M0 15h30" stroke="#fff" stroke-width="10"/><path d="M15 0v30M0 15h30" stroke="#C8102E" stroke-width="6"/></svg>',
    tr: '<svg viewBox="0 0 30 30"><rect width="30" height="30" fill="#E30A17"/><circle cx="12.5" cy="15" r="7.5" fill="#fff"/><circle cx="14.4" cy="15" r="6" fill="#E30A17"/><polygon fill="#fff" points="21,11.7 21.78,13.93 24.14,13.98 22.26,15.41 22.94,17.67 21,16.32 19.06,17.67 19.75,15.41 17.86,13.98 20.22,13.93"/></svg>',
    pl: '<svg viewBox="0 0 30 30"><rect width="30" height="15" fill="#fff"/><rect y="15" width="30" height="15" fill="#DC143C"/></svg>',
    ro: '<svg viewBox="0 0 30 30"><rect width="10" height="30" fill="#002B7F"/><rect x="10" width="10" height="30" fill="#FCD116"/><rect x="20" width="10" height="30" fill="#CE1126"/></svg>'
  };
  var LS_SPRACHE = "josan_login_lang"; // src/lib/geraete-schluessel.js, LOGIN_SPRACHE_KEY
  var SEITE = "https://josan-cockpit.de/download/";

  // ---------------------------------------------------------------------------
  //  TEXTES. L'allemand vit dans la page (data-t) ; ici, les cinq autres
  //  langues, et l'allemand des seuls textes que le script pose lui-même.
  // ---------------------------------------------------------------------------
  var DE_DYN = {
    cta_ios: "Auf dem iPhone installieren",
    cta_ipad: "Auf dem iPad installieren",
    cta_android: "App installieren",
    cta_windows: "Für Windows herunterladen",
    cta_mac: "Mac-App installieren",
    cta_offen: "App öffnen",
    cta_sub_pwa: "Installation in einem Klick",
    cta_sub_ios: "Drei Fingertipps, ohne App Store",
    cta_sub_installiert: "Auf diesem Gerät bereits installiert",
    unbekannt: "unbekanntes Gerät",
    ok_installiert: "Josan Cockpit ist installiert.",
    ok_download: "Download gestartet",
    standalone_hinweis: "Du nutzt die installierte App bereits.",
    inapp_hinweis: "Du bist in der Vorschau einer anderen App. Öffne die Seite im Browser, um zu installieren.",
    t_kopiert: "Link kopiert",
    einheit_kb: "KB",
    einheit_mb: "MB",
    version_n: "Version {v}",
    t_share_titel: "Josan Cockpit installieren",
    blatt_win_web: "Windows · Web-App"
  };

  var T = {
    fr: {
      z_plattformen: "plateformes",
      z_sprachen: "langues",
      z_updates: "mises à jour automatiques",
      titel: "Télécharger Josan Cockpit · iPhone, Android, Windows, Mac",
      beschreibung: "Installer Josan Cockpit sur iPhone, Android, Windows et Mac. En quelques secondes, avec des mises à jour automatiques.",
      zum_inhalt: "Aller au contenu",
      kopf_sub: "Téléchargement",
      sprache: "Langue",
      anmelden: "Se connecter",
      hero_eyebrow: "Téléchargement et installation",
      hero_lead: "L'app pour iPhone, Android, Windows et Mac. Installée en quelques secondes et toujours à jour.",
      cta_andere: "Choisir une version",
      alle_versionen: "Toutes les versions",
      erkannt: "Détecté :",
      vertrauen_updates: "Mises à jour automatiques",
      vertrauen_frei: "Gratuite et sans publicité",
      vertrauen_quelle: "Directement depuis josan-cockpit.de",
      toast_titel: "Nouvelle version chargée",
      toast_text: "automatiquement, sans rien faire",
      v_titel: "Choisis ton <em>appareil</em>",
      v_lead: "Chaque version ouvre la même app avec ton compte. Toutes se mettent à jour d'elles-mêmes.",
      dein_geraet: "Ton appareil",
      ios_titel: "iPhone et iPad",
      ios_meta: "App web · iOS 16.4 ou plus récent",
      ios_text: "Se place sur l'écran d'accueil comme toutes les autres apps et démarre sans barre de navigateur. L'installation se fait en trois touches.",
      installieren: "Installer",
      anleitung: "Mode d'emploi",
      auto_update: "Se met à jour automatiquement",
      auto_kurz: "Mise à jour auto",
      and_meta: "App web via Chrome · ou APK",
      and_text: "Une touche suffit. Si tu préfères installer un fichier, télécharge l'app Android en APK.",
      app_installieren: "Installer l'app",
      apk_laden: "Télécharger l'APK",
      win_meta: "Programme pour Windows 10 et 11",
      win_text: "Place Josan Cockpit dans le menu Démarrer et sur le Bureau, sans droits d'administrateur. Ou en app web directement depuis Edge ou Chrome.",
      win_laden: "Télécharger le programme",
      als_webapp: "Installer en app web",
      mac_meta: "App pour macOS · Safari, Chrome ou Edge",
      mac_text: "Devient une vraie app : dans le Dock, le dossier Applications et la recherche Spotlight.",
      mac_installieren: "Installer l'app Mac",
      ios_qr: "Par QR code sur l'iPhone",
      mac_safari: "Installer avec Safari",
      u_eyebrow: "Toujours à jour",
      u_titel: "Les mises à jour arrivent <em>toutes seules</em>",
      u_lead: "Tu n'as plus jamais rien à télécharger ni à confirmer. Chaque nouvelle version arrive automatiquement sur tous les appareils.",
      u1_t: "Nouvelle version publiée",
      u1_d: "Josan met une amélioration en ligne sur josan-cockpit.de.",
      u2_t: "Ton appareil la charge",
      u2_d: "À l'ouverture de l'app, et même pendant qu'elle tourne, en arrière-plan.",
      u3_t: "Tu continues à travailler",
      u3_d: "Avec la dernière version, sur tous les appareils à la fois.",
      ud_web: "<b>App web</b> sur iPhone, Android, Windows et Mac : charge chaque nouvelle version à l'ouverture et bascule d'elle-même pendant l'utilisation.",
      ud_win: "<b>Programme Windows</b> : ouvre l'app à jour à chaque démarrage et se remplace lui-même en arrière-plan dès qu'une nouvelle version paraît. Chaque fichier est vérifié par empreinte avant l'échange.",
      ud_apk: "<b>APK Android</b> : charge l'app directement depuis josan-cockpit.de à chaque démarrage. Les nouveautés arrivent sans nouvel APK.",
      a_eyebrow: "Pas à pas",
      a_titel: "Comment <em>installer</em>",
      ios_s1: "Ouvre cette page dans <b>Safari</b>.",
      ios_s2: "Touche l'icône Partager {teilen}. Elle se trouve en bas dans la barre, ou derrière <b>···</b> sur les iPhone récents.",
      ios_s3: "Choisis <b>Sur l'écran d'accueil</b>, puis <b>Ajouter</b>.",
      ios_hinweis: "Les notifications n'arrivent que si l'app est ouverte depuis l'écran d'accueil.",
      m_ios_kopieren: "Copier",
      m_ios_home: "Sur l'écran d'accueil",
      m_ios_lesezeichen: "Ajouter un signet",
      and_s1: "Ouvre cette page dans <b>Chrome</b>.",
      and_s2: "Touche <b>Installer l'app</b>. Si aucune fenêtre ne s'ouvre : en haut à droite sur <b>⋮</b>, puis <b>Installer l'application</b>.",
      and_s3: "Confirme avec <b>Installer</b>. L'app est maintenant sur l'écran d'accueil.",
      and_hinweis: "Ouvert depuis WhatsApp ? Passe d'abord par <b>⋮</b> et <b>Ouvrir dans Chrome</b>.",
      apk_titel: "Plutôt un fichier APK ?",
      apk_text: "Télécharge, ouvre et installe. Android demande une fois si le navigateur peut installer des apps : <b>Paramètres</b>, puis <b>Autoriser</b>.",
      m_and_tab: "Nouvel onglet",
      m_and_teilen: "Partager…",
      m_and_install: "Installer l'application",
      win_s1: "Clique sur <b>Télécharger le programme</b>.",
      win_s2: "Ouvre le fichier <b>JosanCockpit-Setup.exe</b>. Si Windows affiche un avertissement, clique sur <b>Informations complémentaires</b>, puis <b>Exécuter quand même</b>.",
      win_s3: "C'est fait : Josan Cockpit est dans le menu Démarrer et sur le Bureau.",
      win_hinweis: "Sans fichier, c'est possible aussi : dans Edge ou Chrome, clique sur <b>Installer en app web</b>, ou à droite de la barre d'adresse sur l'icône <b>Installer l'application</b>.",
      m_win_titel: "Windows a protégé votre ordinateur",
      m_win_mehr: "Informations complémentaires",
      m_win_trotzdem: "Exécuter quand même",
      m_win_nicht: "Ne pas exécuter",
      mac_s1: "Dans <b>Chrome</b> ou <b>Edge</b> : clique sur <b>Installer l'app Mac</b>.",
      mac_s2: "Confirme avec <b>Installer</b>. L'app s'ouvre dans sa propre fenêtre.",
      mac_s3: "Dans <b>Safari</b> : menu <b>Fichier</b>, puis <b>Ajouter au Dock</b>.",
      mac_hinweis: "L'app Mac charge chaque nouvelle version d'elle-même, comme sur tous les autres appareils.",
      m_mac_ablage: "Fichier",
      m_mac_bearbeiten: "Édition",
      m_mac_darstellung: "Présentation",
      m_mac_fenster: "Nouvelle fenêtre",
      m_mac_tab: "Nouvel onglet",
      m_mac_dock: "Ajouter au Dock…",
      m_mac_teilen: "Partager",
      n_titel: "Après <em>l'installation</em>",
      n1_d: "Tes identifiants (e-mail et mot de passe) te sont envoyés par Josan par e-mail. Mot de passe oublié ? Le lien est sur l'écran de connexion.",
      n2_t: "Autoriser les notifications",
      n2_d: "Au premier démarrage, l'app demande l'autorisation d'envoyer des notifications. Touche « Autoriser », sinon tu ne seras pas prévenu des nouvelles Schichten.",
      n3_t: "Des questions ?",
      n3_d: "La Disposition t'aide, y compris pour l'installation.",
      t_eyebrow: "Partager",
      t_titel: "Installer sur un <em>autre appareil</em>",
      t_text: "Scanne le code avec l'appareil photo du téléphone, ou envoie-toi le lien.",
      t_teilen: "Partager le lien",
      t_kopieren: "Copier le lien",
      f_titel: "Questions <em>fréquentes</em>",
      f1_q: "Pourquoi l'app n'est-elle pas dans l'App Store ?",
      f1_a: "Josan Cockpit est une app web. Elle s'installe directement depuis josan-cockpit.de, se comporte comme une app normale et se met à jour toute seule. Aucun store n'est nécessaire.",
      f2_q: "Dois-je installer des mises à jour ?",
      f2_a: "Non. Chaque version récupère les nouveautés automatiquement, y compris le programme Windows et l'APK Android.",
      f3_q: "Je ne vois pas de bouton pour installer.",
      f3_a: "L'app est peut-être déjà installée, ou le navigateur ne le permet pas. Sur iPhone, utilise Safari, sur Android Chrome, sur ordinateur Edge ou Chrome. Le mode d'emploi ci-dessus montre chaque étape.",
      f4_q: "Windows affiche un avertissement à l'ouverture du fichier. Est-ce normal ?",
      f4_a: "Oui. Windows avertit pour les programmes qu'il a encore rarement vus. Clique sur <b>Informations complémentaires</b>, puis sur <b>Exécuter quand même</b>. Le fichier vient directement de josan-cockpit.de et ne demande aucun droit d'administrateur.",
      f5_q: "Comment supprimer l'app ?",
      f5_a: "Comme toute autre app : sur le téléphone, appui long sur l'icône puis supprimer ; sous Windows, via Paramètres, Applications. Ton compte et tes données sont conservés.",
      f6_q: "Existe-t-il un programme d'installation pour Mac ?",
      f6_a: "Ce n'est pas nécessaire. L'app Mac s'installe en un clic depuis Chrome ou Edge, et dans Safari par <b>Fichier</b> puis <b>Ajouter au Dock</b>. Elle se retrouve ensuite dans le Dock et le dossier Applications, comme toute autre app.",
      impressum: "Mentions légales",
      datenschutz: "Protection des données",
      blatt_pfeil: "Le bouton Partager est en bas",
      schliessen: "Fermer",
      cta_ios: "Installer sur l'iPhone",
      cta_ipad: "Installer sur l'iPad",
      cta_android: "Installer l'app",
      cta_windows: "Télécharger pour Windows",
      cta_mac: "Installer l'app Mac",
      cta_offen: "Ouvrir l'app",
      cta_sub_pwa: "Installation en un clic",
      cta_sub_ios: "Trois touches, sans App Store",
      cta_sub_installiert: "Déjà installée sur cet appareil",
      unbekannt: "appareil inconnu",
      ok_installiert: "Josan Cockpit est installé.",
      ok_download: "Téléchargement lancé",
      standalone_hinweis: "Tu utilises déjà l'app installée.",
      inapp_hinweis: "Tu es dans l'aperçu d'une autre app. Ouvre la page dans le navigateur pour installer.",
      t_kopiert: "Lien copié",
      einheit_kb: "Ko",
      einheit_mb: "Mo",
      version_n: "Version {v}",
      t_share_titel: "Installer Josan Cockpit",
      blatt_win_web: "Windows · app web"
    },
    en: {
      z_plattformen: "platforms",
      z_sprachen: "languages",
      z_updates: "automatic updates",
      titel: "Download Josan Cockpit · iPhone, Android, Windows, Mac",
      beschreibung: "Install Josan Cockpit on iPhone, Android, Windows and Mac. In seconds, with automatic updates.",
      zum_inhalt: "Skip to content",
      kopf_sub: "Download",
      sprache: "Language",
      anmelden: "Sign in",
      hero_eyebrow: "Download and installation",
      hero_lead: "The app for iPhone, Android, Windows and Mac. Installed in seconds and always up to date.",
      cta_andere: "Choose a version",
      alle_versionen: "All versions",
      erkannt: "Detected:",
      vertrauen_updates: "Automatic updates",
      vertrauen_frei: "Free and ad-free",
      vertrauen_quelle: "Straight from josan-cockpit.de",
      toast_titel: "New version loaded",
      toast_text: "automatically, nothing to do",
      v_titel: "Choose your <em>device</em>",
      v_lead: "Every version opens the same app with your account. All of them update themselves.",
      dein_geraet: "Your device",
      ios_titel: "iPhone and iPad",
      ios_meta: "Web app · iOS 16.4 or later",
      ios_text: "Sits on your home screen like any other app and opens without a browser bar. Installation takes three taps.",
      installieren: "Install",
      anleitung: "Instructions",
      auto_update: "Updates automatically",
      auto_kurz: "Auto-update",
      and_meta: "Web app via Chrome · or APK",
      and_text: "One tap is enough. If you prefer installing a file, download the Android app as an APK.",
      app_installieren: "Install the app",
      apk_laden: "Download the APK",
      win_meta: "Program for Windows 10 and 11",
      win_text: "Puts Josan Cockpit in the Start menu and on the desktop, no administrator rights needed. Or as a web app straight from Edge or Chrome.",
      win_laden: "Download the program",
      als_webapp: "Install as web app",
      mac_meta: "App for macOS · Safari, Chrome or Edge",
      mac_text: "Becomes a real app: in the Dock, the Applications folder and Spotlight search.",
      mac_installieren: "Install the Mac app",
      ios_qr: "To iPhone via QR code",
      mac_safari: "Install with Safari",
      u_eyebrow: "Always up to date",
      u_titel: "Updates arrive <em>on their own</em>",
      u_lead: "You never have to download or confirm anything again. Every new version reaches all devices automatically.",
      u1_t: "New version released",
      u1_d: "Josan publishes an improvement on josan-cockpit.de.",
      u2_t: "Your device loads it",
      u2_d: "When the app opens, and even while it is running, in the background.",
      u3_t: "You keep working",
      u3_d: "With the latest version, on all devices at once.",
      ud_web: "<b>Web app</b> on iPhone, Android, Windows and Mac: loads every new version when it opens and switches over by itself while in use.",
      ud_win: "<b>Windows program</b>: opens the current app at every start and replaces itself in the background as soon as a new release appears. Every file is verified by checksum before the swap.",
      ud_apk: "<b>Android APK</b>: loads the app straight from josan-cockpit.de at every start. New features arrive without a new APK.",
      a_eyebrow: "Step by step",
      a_titel: "How to <em>install</em>",
      ios_s1: "Open this page in <b>Safari</b>.",
      ios_s2: "Tap the Share icon {teilen}. It sits in the bottom bar, or behind <b>···</b> on newer iPhones.",
      ios_s3: "Choose <b>Add to Home Screen</b>, then <b>Add</b>.",
      ios_hinweis: "Notifications only arrive when the app is opened from the home screen.",
      m_ios_kopieren: "Copy",
      m_ios_home: "Add to Home Screen",
      m_ios_lesezeichen: "Add Bookmark",
      and_s1: "Open this page in <b>Chrome</b>.",
      and_s2: "Tap <b>Install the app</b>. If no window appears: tap <b>⋮</b> at the top right, then <b>Install app</b>.",
      and_s3: "Confirm with <b>Install</b>. The app is now on your home screen.",
      and_hinweis: "Opened from WhatsApp? First use <b>⋮</b> and <b>Open in Chrome</b>.",
      apk_titel: "Prefer an APK file?",
      apk_text: "Download, open and install. Android asks once whether the browser may install apps: <b>Settings</b>, then <b>Allow</b>.",
      m_and_tab: "New tab",
      m_and_teilen: "Share…",
      m_and_install: "Install app",
      win_s1: "Click <b>Download the program</b>.",
      win_s2: "Open the file <b>JosanCockpit-Setup.exe</b>. If Windows shows a warning, click <b>More info</b>, then <b>Run anyway</b>.",
      win_s3: "Done: Josan Cockpit is in the Start menu and on the desktop.",
      win_hinweis: "It also works without a file: in Edge or Chrome, click <b>Install as web app</b>, or the <b>Install app</b> icon on the right of the address bar.",
      m_win_titel: "Windows protected your PC",
      m_win_mehr: "More info",
      m_win_trotzdem: "Run anyway",
      m_win_nicht: "Don't run",
      mac_s1: "In <b>Chrome</b> or <b>Edge</b>: click <b>Install the Mac app</b>.",
      mac_s2: "Confirm with <b>Install</b>. The app opens in its own window.",
      mac_s3: "In <b>Safari</b>: <b>File</b> menu, then <b>Add to Dock</b>.",
      mac_hinweis: "The Mac app loads every new version by itself, just like on every other device.",
      m_mac_ablage: "File",
      m_mac_bearbeiten: "Edit",
      m_mac_darstellung: "View",
      m_mac_fenster: "New Window",
      m_mac_tab: "New Tab",
      m_mac_dock: "Add to Dock…",
      m_mac_teilen: "Share",
      n_titel: "After <em>installing</em>",
      n1_d: "Your login details (e-mail and password) are sent to you by Josan by e-mail. Forgot your password? The link is on the sign-in screen.",
      n2_t: "Allow notifications",
      n2_d: "On first start the app asks for permission to send notifications. Tap “Allow”, otherwise you will not hear about new shifts.",
      n3_t: "Questions?",
      n3_d: "The Disposition team will help you, including with the installation.",
      t_eyebrow: "Pass it on",
      t_titel: "Install on <em>another device</em>",
      t_text: "Scan the code with your phone camera, or send yourself the link.",
      t_teilen: "Share link",
      t_kopieren: "Copy link",
      f_titel: "Frequently asked <em>questions</em>",
      f1_q: "Why isn't the app in the App Store?",
      f1_a: "Josan Cockpit is a web app. It installs straight from josan-cockpit.de, behaves like a regular app and updates itself. No store is needed.",
      f2_q: "Do I have to install updates?",
      f2_a: "No. Every version fetches new features automatically, including the Windows program and the Android APK.",
      f3_q: "I don't see an install button.",
      f3_a: "The app may already be installed, or the browser can't do it. Use Safari on iPhone, Chrome on Android, Edge or Chrome on a computer. The instructions above show every step.",
      f4_q: "Windows shows a warning when I open the file. Is that normal?",
      f4_a: "Yes. Windows warns about programs it has rarely seen. Click <b>More info</b>, then <b>Run anyway</b>. The file comes straight from josan-cockpit.de and needs no administrator rights.",
      f5_q: "How do I remove the app?",
      f5_a: "Like any other app: on your phone, long-press the icon and remove it; on Windows, go to Settings, Apps. Your account and your data are kept.",
      f6_q: "Is there an installer for Mac?",
      f6_a: "It isn't needed. The Mac app installs in one click from Chrome or Edge, and in Safari via <b>File</b>, then <b>Add to Dock</b>. It then sits in the Dock and the Applications folder like any other app.",
      impressum: "Legal notice",
      datenschutz: "Privacy",
      blatt_pfeil: "The Share button is at the bottom",
      schliessen: "Close",
      cta_ios: "Install on iPhone",
      cta_ipad: "Install on iPad",
      cta_android: "Install the app",
      cta_windows: "Download for Windows",
      cta_mac: "Install the Mac app",
      cta_offen: "Open the app",
      cta_sub_pwa: "One-click installation",
      cta_sub_ios: "Three taps, no App Store",
      cta_sub_installiert: "Already installed on this device",
      unbekannt: "unknown device",
      ok_installiert: "Josan Cockpit is installed.",
      ok_download: "Download started",
      standalone_hinweis: "You are already using the installed app.",
      inapp_hinweis: "You are in another app's preview. Open the page in your browser to install.",
      t_kopiert: "Link copied",
      einheit_kb: "KB",
      einheit_mb: "MB",
      version_n: "Version {v}",
      t_share_titel: "Install Josan Cockpit",
      blatt_win_web: "Windows · web app"
    },
    tr: {
      z_plattformen: "platform",
      z_sprachen: "dil",
      z_updates: "otomatik güncelleme",
      titel: "Josan Cockpit'i indir · iPhone, Android, Windows, Mac",
      beschreibung: "Josan Cockpit'i iPhone, Android, Windows ve Mac'e kur. Saniyeler içinde, otomatik güncellemelerle.",
      zum_inhalt: "İçeriğe geç",
      kopf_sub: "İndirme",
      sprache: "Dil",
      anmelden: "Giriş yap",
      hero_eyebrow: "İndirme ve kurulum",
      hero_lead: "iPhone, Android, Windows ve Mac için uygulama. Saniyeler içinde kurulur ve her zaman günceldir.",
      cta_andere: "Sürüm seç",
      alle_versionen: "Tüm sürümler",
      erkannt: "Algılanan:",
      vertrauen_updates: "Otomatik güncellemeler",
      vertrauen_frei: "Ücretsiz ve reklamsız",
      vertrauen_quelle: "Doğrudan josan-cockpit.de'den",
      toast_titel: "Yeni sürüm yüklendi",
      toast_text: "otomatik, sen hiçbir şey yapmadan",
      v_titel: "<em>Cihazını</em> seç",
      v_lead: "Her sürüm aynı uygulamayı hesabınla açar. Hepsi kendi kendini günceller.",
      dein_geraet: "Senin cihazın",
      ios_titel: "iPhone ve iPad",
      ios_meta: "Web uygulaması · iOS 16.4 veya üzeri",
      ios_text: "Diğer uygulamalar gibi ana ekranda durur ve tarayıcı çubuğu olmadan açılır. Kurulum üç dokunuş sürer.",
      installieren: "Yükle",
      anleitung: "Talimatlar",
      auto_update: "Otomatik güncellenir",
      auto_kurz: "Otomatik güncelleme",
      and_meta: "Chrome üzerinden web uygulaması · veya APK",
      and_text: "Tek dokunuş yeterli. Dosya kurmayı tercih edersen Android uygulamasını APK olarak indir.",
      app_installieren: "Uygulamayı yükle",
      apk_laden: "APK'yı indir",
      win_meta: "Windows 10 ve 11 için program",
      win_text: "Josan Cockpit'i yönetici hakları olmadan Başlat menüsüne ve masaüstüne yerleştirir. Ya da doğrudan Edge veya Chrome'dan web uygulaması olarak.",
      win_laden: "Programı indir",
      als_webapp: "Web uygulaması olarak yükle",
      mac_meta: "macOS uygulaması · Safari, Chrome veya Edge",
      mac_text: "Gerçek bir uygulama olur: Dock'ta, Uygulamalar klasöründe ve Spotlight aramasında.",
      mac_installieren: "Mac uygulamasını yükle",
      ios_qr: "QR kodla iPhone'a",
      mac_safari: "Safari ile yükle",
      u_eyebrow: "Her zaman güncel",
      u_titel: "Güncellemeler <em>kendiliğinden</em> gelir",
      u_lead: "Artık hiçbir şey indirmen ya da onaylaman gerekmez. Her yeni sürüm tüm cihazlara otomatik ulaşır.",
      u1_t: "Yeni sürüm yayınlandı",
      u1_d: "Josan, josan-cockpit.de üzerinde bir iyileştirme yayınlar.",
      u2_t: "Cihazın onu yükler",
      u2_d: "Uygulama açılırken ve hatta çalışırken, arka planda.",
      u3_t: "Çalışmaya devam edersin",
      u3_d: "En yeni sürümle, tüm cihazlarda aynı anda.",
      ud_web: "iPhone, Android, Windows ve Mac'te <b>web uygulaması</b>: her yeni sürümü açılışta yükler ve kullanım sırasında kendiliğinden geçiş yapar.",
      ud_win: "<b>Windows programı</b>: her açılışta güncel uygulamayı açar ve yeni bir sürüm çıktığında kendini arka planda değiştirir. Her dosya değiştirilmeden önce sağlama toplamıyla kontrol edilir.",
      ud_apk: "<b>Android APK</b>: uygulamayı her açılışta doğrudan josan-cockpit.de'den yükler. Yeni özellikler yeni bir APK olmadan gelir.",
      a_eyebrow: "Adım adım",
      a_titel: "Nasıl <em>kurulur</em>",
      ios_s1: "Bu sayfayı <b>Safari</b>'de aç.",
      ios_s2: "Paylaş simgesine {teilen} dokun. Alttaki çubukta ya da yeni iPhone'larda <b>···</b> menüsünün içindedir.",
      ios_s3: "<b>Ana Ekrana Ekle</b>'yi seç, sonra <b>Ekle</b>.",
      ios_hinweis: "Bildirimler yalnızca uygulama ana ekrandan açıldığında gelir.",
      m_ios_kopieren: "Kopyala",
      m_ios_home: "Ana Ekrana Ekle",
      m_ios_lesezeichen: "Yer İşareti Ekle",
      and_s1: "Bu sayfayı <b>Chrome</b>'da aç.",
      and_s2: "<b>Uygulamayı yükle</b>'ye dokun. Pencere açılmazsa: sağ üstte <b>⋮</b>, sonra <b>Uygulamayı yükle</b>.",
      and_s3: "<b>Yükle</b> ile onayla. Uygulama artık ana ekranında.",
      and_hinweis: "WhatsApp'tan mı açtın? Önce <b>⋮</b> ile <b>Chrome'da aç</b>.",
      apk_titel: "APK dosyası mı tercih edersin?",
      apk_text: "İndir, aç ve yükle. Android bir kez tarayıcının uygulama yükleyip yükleyemeyeceğini sorar: <b>Ayarlar</b>, sonra <b>İzin ver</b>.",
      m_and_tab: "Yeni sekme",
      m_and_teilen: "Paylaş…",
      m_and_install: "Uygulamayı yükle",
      win_s1: "<b>Programı indir</b>'e tıkla.",
      win_s2: "<b>JosanCockpit-Setup.exe</b> dosyasını aç. Windows uyarırsa <b>Ek bilgi</b>'ye, sonra <b>Yine de çalıştır</b>'a tıkla.",
      win_s3: "Tamam: Josan Cockpit Başlat menüsünde ve masaüstünde.",
      win_hinweis: "Dosyasız da olur: Edge veya Chrome'da <b>Web uygulaması olarak yükle</b>'ye ya da adres çubuğunun sağındaki <b>Uygulamayı yükle</b> simgesine tıkla.",
      m_win_titel: "Windows bilgisayarınızı korudu",
      m_win_mehr: "Ek bilgi",
      m_win_trotzdem: "Yine de çalıştır",
      m_win_nicht: "Çalıştırma",
      mac_s1: "<b>Chrome</b> veya <b>Edge</b>'de: <b>Mac uygulamasını yükle</b>'ye tıkla.",
      mac_s2: "<b>Yükle</b> ile onayla. Uygulama kendi penceresinde açılır.",
      mac_s3: "<b>Safari</b>'de: <b>Dosya</b> menüsü, sonra <b>Dock'a Ekle</b>.",
      mac_hinweis: "Mac uygulaması, diğer tüm cihazlarda olduğu gibi her yeni sürümü kendisi yükler.",
      m_mac_ablage: "Dosya",
      m_mac_bearbeiten: "Düzen",
      m_mac_darstellung: "Görüntü",
      m_mac_fenster: "Yeni Pencere",
      m_mac_tab: "Yeni Sekme",
      m_mac_dock: "Dock'a Ekle…",
      m_mac_teilen: "Paylaş",
      n_titel: "Kurulumdan <em>sonra</em>",
      n1_d: "Giriş bilgilerin (e-posta ve şifre) sana Josan tarafından e-posta ile gönderilir. Şifreni mi unuttun? Bağlantı giriş ekranında.",
      n2_t: "Bildirimlere izin ver",
      n2_d: "İlk açılışta uygulama bildirim izni ister. „İzin ver“e dokun, yoksa yeni vardiyalardan haberin olmaz.",
      n3_t: "Soruların mı var?",
      n3_d: "Disposition sana yardımcı olur, kurulumda da.",
      t_eyebrow: "Paylaş",
      t_titel: "Başka bir cihaza <em>kur</em>",
      t_text: "Kodu telefon kamerasıyla tara ya da bağlantıyı kendine gönder.",
      t_teilen: "Bağlantıyı paylaş",
      t_kopieren: "Bağlantıyı kopyala",
      f_titel: "Sık sorulan <em>sorular</em>",
      f1_q: "Uygulama neden App Store'da değil?",
      f1_a: "Josan Cockpit bir web uygulamasıdır. Doğrudan josan-cockpit.de'den kurulur, normal bir uygulama gibi davranır ve kendini günceller. Bunun için mağazaya gerek yok.",
      f2_q: "Güncellemeleri yüklemem gerekiyor mu?",
      f2_a: "Hayır. Windows programı ve Android APK dahil her sürüm yenilikleri otomatik alır.",
      f3_q: "Kurulum düğmesini göremiyorum.",
      f3_a: "Uygulama zaten yüklü olabilir ya da tarayıcı bunu yapamıyordur. iPhone'da Safari, Android'de Chrome, bilgisayarda Edge veya Chrome kullan. Yukarıdaki talimatlar her adımı gösterir.",
      f4_q: "Dosyayı açarken Windows uyarı veriyor. Bu normal mi?",
      f4_a: "Evet. Windows, henüz nadiren gördüğü programlar için uyarır. <b>Ek bilgi</b>'ye, sonra <b>Yine de çalıştır</b>'a tıkla. Dosya doğrudan josan-cockpit.de'den gelir ve yönetici hakları gerektirmez.",
      f5_q: "Uygulamayı nasıl kaldırırım?",
      f5_a: "Diğer uygulamalar gibi: telefonda simgeye uzun bas ve kaldır; Windows'ta Ayarlar, Uygulamalar üzerinden. Hesabın ve verilerin korunur.",
      f6_q: "Mac için bir kurulum programı var mı?",
      f6_a: "Gerek yok. Mac uygulaması Chrome veya Edge'den tek tıkla, Safari'de ise <b>Dosya</b> ve <b>Dock'a Ekle</b> ile kurulur. Ardından diğer uygulamalar gibi Dock'ta ve Uygulamalar klasöründe durur.",
      impressum: "Künye",
      datenschutz: "Gizlilik",
      blatt_pfeil: "Paylaş düğmesi aşağıda",
      schliessen: "Kapat",
      cta_ios: "iPhone'a yükle",
      cta_ipad: "iPad'e yükle",
      cta_android: "Uygulamayı yükle",
      cta_windows: "Windows için indir",
      cta_mac: "Mac uygulamasını yükle",
      cta_offen: "Uygulamayı aç",
      cta_sub_pwa: "Tek tıkla kurulum",
      cta_sub_ios: "Üç dokunuş, App Store'suz",
      cta_sub_installiert: "Bu cihazda zaten yüklü",
      unbekannt: "bilinmeyen cihaz",
      ok_installiert: "Josan Cockpit yüklendi.",
      ok_download: "İndirme başladı",
      standalone_hinweis: "Yüklü uygulamayı zaten kullanıyorsun.",
      inapp_hinweis: "Başka bir uygulamanın önizlemesindesin. Kurmak için sayfayı tarayıcıda aç.",
      t_kopiert: "Bağlantı kopyalandı",
      einheit_kb: "KB",
      einheit_mb: "MB",
      version_n: "Sürüm {v}",
      t_share_titel: "Josan Cockpit'i yükle",
      blatt_win_web: "Windows · web uygulaması"
    },
    pl: {
      z_plattformen: "platformy",
      z_sprachen: "języków",
      z_updates: "automatycznych aktualizacji",
      titel: "Pobierz Josan Cockpit · iPhone, Android, Windows, Mac",
      beschreibung: "Zainstaluj Josan Cockpit na iPhonie, Androidzie, Windows i Macu. W kilka sekund, z automatycznymi aktualizacjami.",
      zum_inhalt: "Przejdź do treści",
      kopf_sub: "Pobieranie",
      sprache: "Język",
      anmelden: "Zaloguj się",
      hero_eyebrow: "Pobieranie i instalacja",
      hero_lead: "Aplikacja na iPhone'a, Androida, Windows i Maca. Instaluje się w kilka sekund i jest zawsze aktualna.",
      cta_andere: "Wybierz wersję",
      alle_versionen: "Wszystkie wersje",
      erkannt: "Wykryto:",
      vertrauen_updates: "Automatyczne aktualizacje",
      vertrauen_frei: "Bezpłatna i bez reklam",
      vertrauen_quelle: "Prosto z josan-cockpit.de",
      toast_titel: "Wczytano nową wersję",
      toast_text: "automatycznie, bez Twojego udziału",
      v_titel: "Wybierz swoje <em>urządzenie</em>",
      v_lead: "Każda wersja otwiera tę samą aplikację z Twoim kontem. Wszystkie aktualizują się same.",
      dein_geraet: "Twoje urządzenie",
      ios_titel: "iPhone i iPad",
      ios_meta: "Aplikacja webowa · iOS 16.4 lub nowszy",
      ios_text: "Leży na ekranie początkowym jak każda inna aplikacja i otwiera się bez paska przeglądarki. Instalacja to trzy dotknięcia.",
      installieren: "Zainstaluj",
      anleitung: "Instrukcja",
      auto_update: "Aktualizuje się automatycznie",
      auto_kurz: "Autoaktualizacja",
      and_meta: "Aplikacja webowa przez Chrome · lub APK",
      and_text: "Wystarczy jedno dotknięcie. Jeśli wolisz zainstalować plik, pobierz aplikację na Androida jako APK.",
      app_installieren: "Zainstaluj aplikację",
      apk_laden: "Pobierz APK",
      win_meta: "Program dla Windows 10 i 11",
      win_text: "Umieszcza Josan Cockpit w menu Start i na pulpicie, bez uprawnień administratora. Albo jako aplikację webową prosto z Edge lub Chrome.",
      win_laden: "Pobierz program",
      als_webapp: "Zainstaluj jako aplikację webową",
      mac_meta: "Aplikacja na macOS · Safari, Chrome lub Edge",
      mac_text: "Staje się prawdziwą aplikacją: w Docku, w folderze Aplikacje i w wyszukiwaniu Spotlight.",
      mac_installieren: "Zainstaluj aplikację na Maca",
      ios_qr: "Na iPhone'a przez kod QR",
      mac_safari: "Zainstaluj w Safari",
      u_eyebrow: "Zawsze aktualna",
      u_titel: "Aktualizacje przychodzą <em>same</em>",
      u_lead: "Nie musisz już niczego pobierać ani potwierdzać. Każda nowa wersja trafia na wszystkie urządzenia automatycznie.",
      u1_t: "Nowa wersja opublikowana",
      u1_d: "Josan udostępnia ulepszenie na josan-cockpit.de.",
      u2_t: "Twoje urządzenie ją wczytuje",
      u2_d: "Przy otwieraniu aplikacji, a nawet w trakcie jej działania, w tle.",
      u3_t: "Pracujesz dalej",
      u3_d: "Na najnowszej wersji, na wszystkich urządzeniach jednocześnie.",
      ud_web: "<b>Aplikacja webowa</b> na iPhonie, Androidzie, Windows i Macu: wczytuje każdą nową wersję przy otwarciu i sama przełącza się w trakcie pracy.",
      ud_win: "<b>Program dla Windows</b>: przy każdym uruchomieniu otwiera aktualną aplikację i sam się podmienia w tle, gdy pojawi się nowa wersja. Każdy plik jest sprawdzany sumą kontrolną przed podmianą.",
      ud_apk: "<b>APK na Androida</b>: przy każdym uruchomieniu wczytuje aplikację prosto z josan-cockpit.de. Nowe funkcje przychodzą bez nowego APK.",
      a_eyebrow: "Krok po kroku",
      a_titel: "Jak <em>zainstalować</em>",
      ios_s1: "Otwórz tę stronę w <b>Safari</b>.",
      ios_s2: "Dotknij ikony Udostępnij {teilen}. Znajdziesz ją na dolnym pasku albo pod <b>···</b> w nowszych iPhone'ach.",
      ios_s3: "Wybierz <b>Do ekranu początkowego</b>, potem <b>Dodaj</b>.",
      ios_hinweis: "Powiadomienia przychodzą tylko wtedy, gdy aplikacja jest otwierana z ekranu początkowego.",
      m_ios_kopieren: "Kopiuj",
      m_ios_home: "Do ekranu początkowego",
      m_ios_lesezeichen: "Dodaj zakładkę",
      and_s1: "Otwórz tę stronę w <b>Chrome</b>.",
      and_s2: "Dotknij <b>Zainstaluj aplikację</b>. Jeśli nie pojawi się okno: w prawym górnym rogu <b>⋮</b>, potem <b>Zainstaluj aplikację</b>.",
      and_s3: "Potwierdź przyciskiem <b>Zainstaluj</b>. Aplikacja jest teraz na ekranie głównym.",
      and_hinweis: "Otwarte z WhatsAppa? Najpierw przez <b>⋮</b> wybierz <b>Otwórz w Chrome</b>.",
      apk_titel: "Wolisz plik APK?",
      apk_text: "Pobierz, otwórz i zainstaluj. Android raz zapyta, czy przeglądarka może instalować aplikacje: <b>Ustawienia</b>, potem <b>Zezwól</b>.",
      m_and_tab: "Nowa karta",
      m_and_teilen: "Udostępnij…",
      m_and_install: "Zainstaluj aplikację",
      win_s1: "Kliknij <b>Pobierz program</b>.",
      win_s2: "Otwórz plik <b>JosanCockpit-Setup.exe</b>. Jeśli Windows ostrzeże, kliknij <b>Więcej informacji</b>, a potem <b>Uruchom mimo to</b>.",
      win_s3: "Gotowe: Josan Cockpit jest w menu Start i na pulpicie.",
      win_hinweis: "Da się też bez pliku: w Edge lub Chrome kliknij <b>Zainstaluj jako aplikację webową</b> albo ikonę <b>Zainstaluj aplikację</b> po prawej stronie paska adresu.",
      m_win_titel: "System Windows ochronił ten komputer",
      m_win_mehr: "Więcej informacji",
      m_win_trotzdem: "Uruchom mimo to",
      m_win_nicht: "Nie uruchamiaj",
      mac_s1: "W <b>Chrome</b> lub <b>Edge</b>: kliknij <b>Zainstaluj aplikację na Maca</b>.",
      mac_s2: "Potwierdź przyciskiem <b>Zainstaluj</b>. Aplikacja otworzy się we własnym oknie.",
      mac_s3: "W <b>Safari</b>: menu <b>Plik</b>, potem <b>Dodaj do Docka</b>.",
      mac_hinweis: "Aplikacja na Maca sama wczytuje każdą nową wersję, tak jak na innych urządzeniach.",
      m_mac_ablage: "Plik",
      m_mac_bearbeiten: "Edycja",
      m_mac_darstellung: "Widok",
      m_mac_fenster: "Nowe okno",
      m_mac_tab: "Nowa karta",
      m_mac_dock: "Dodaj do Docka…",
      m_mac_teilen: "Udostępnij",
      n_titel: "Po <em>instalacji</em>",
      n1_d: "Dane logowania (e-mail i hasło) otrzymasz od Josan e-mailem. Nie pamiętasz hasła? Link jest na ekranie logowania.",
      n2_t: "Zezwól na powiadomienia",
      n2_d: "Przy pierwszym uruchomieniu aplikacja prosi o zgodę na powiadomienia. Dotknij „Zezwól”, inaczej nie dowiesz się o nowych zmianach.",
      n3_t: "Pytania?",
      n3_d: "Disposition pomoże Ci, także przy instalacji.",
      t_eyebrow: "Przekaż dalej",
      t_titel: "Zainstaluj na <em>innym urządzeniu</em>",
      t_text: "Zeskanuj kod aparatem telefonu albo wyślij sobie link.",
      t_teilen: "Udostępnij link",
      t_kopieren: "Kopiuj link",
      f_titel: "Częste <em>pytania</em>",
      f1_q: "Dlaczego aplikacji nie ma w App Store?",
      f1_a: "Josan Cockpit to aplikacja webowa. Instaluje się prosto z josan-cockpit.de, działa jak zwykła aplikacja i sama się aktualizuje. Sklep nie jest do tego potrzebny.",
      f2_q: "Czy muszę instalować aktualizacje?",
      f2_a: "Nie. Każda wersja pobiera nowości automatycznie, także program dla Windows i APK na Androida.",
      f3_q: "Nie widzę przycisku instalacji.",
      f3_a: "Aplikacja może być już zainstalowana albo przeglądarka tego nie potrafi. Na iPhonie użyj Safari, na Androidzie Chrome, na komputerze Edge lub Chrome. Instrukcja powyżej pokazuje każdy krok.",
      f4_q: "Windows ostrzega przy otwieraniu pliku. Czy to normalne?",
      f4_a: "Tak. Windows ostrzega przed programami, które widział jeszcze rzadko. Kliknij <b>Więcej informacji</b>, a potem <b>Uruchom mimo to</b>. Plik pochodzi prosto z josan-cockpit.de i nie wymaga uprawnień administratora.",
      f5_q: "Jak usunąć aplikację?",
      f5_a: "Jak każdą inną aplikację: na telefonie przytrzymaj ikonę i usuń; w Windows przez Ustawienia, Aplikacje. Twoje konto i dane pozostają.",
      f6_q: "Czy jest instalator na Maca?",
      f6_a: "Nie jest potrzebny. Aplikację na Maca instaluje się jednym kliknięciem w Chrome lub Edge, a w Safari przez <b>Plik</b> i <b>Dodaj do Docka</b>. Potem jest w Docku i w folderze Aplikacje, jak każda inna aplikacja.",
      impressum: "Nota prawna",
      datenschutz: "Prywatność",
      blatt_pfeil: "Przycisk Udostępnij jest na dole",
      schliessen: "Zamknij",
      cta_ios: "Zainstaluj na iPhonie",
      cta_ipad: "Zainstaluj na iPadzie",
      cta_android: "Zainstaluj aplikację",
      cta_windows: "Pobierz na Windows",
      cta_mac: "Zainstaluj aplikację na Maca",
      cta_offen: "Otwórz aplikację",
      cta_sub_pwa: "Instalacja jednym kliknięciem",
      cta_sub_ios: "Trzy dotknięcia, bez App Store",
      cta_sub_installiert: "Już zainstalowana na tym urządzeniu",
      unbekannt: "nieznane urządzenie",
      ok_installiert: "Josan Cockpit jest zainstalowany.",
      ok_download: "Pobieranie rozpoczęte",
      standalone_hinweis: "Korzystasz już z zainstalowanej aplikacji.",
      inapp_hinweis: "Jesteś w podglądzie innej aplikacji. Otwórz stronę w przeglądarce, aby zainstalować.",
      t_kopiert: "Link skopiowany",
      einheit_kb: "KB",
      einheit_mb: "MB",
      version_n: "Wersja {v}",
      t_share_titel: "Zainstaluj Josan Cockpit",
      blatt_win_web: "Windows · aplikacja webowa"
    },
    ro: {
      z_plattformen: "platforme",
      z_sprachen: "limbi",
      z_updates: "actualizări automate",
      titel: "Descarcă Josan Cockpit · iPhone, Android, Windows, Mac",
      beschreibung: "Instalează Josan Cockpit pe iPhone, Android, Windows și Mac. În câteva secunde, cu actualizări automate.",
      zum_inhalt: "Salt la conținut",
      kopf_sub: "Descărcare",
      sprache: "Limbă",
      anmelden: "Autentificare",
      hero_eyebrow: "Descărcare și instalare",
      hero_lead: "Aplicația pentru iPhone, Android, Windows și Mac. Instalată în câteva secunde și mereu la zi.",
      cta_andere: "Alege o versiune",
      alle_versionen: "Toate versiunile",
      erkannt: "Detectat:",
      vertrauen_updates: "Actualizări automate",
      vertrauen_frei: "Gratuită și fără reclame",
      vertrauen_quelle: "Direct de pe josan-cockpit.de",
      toast_titel: "Versiune nouă încărcată",
      toast_text: "automat, fără să faci nimic",
      v_titel: "Alege-ți <em>dispozitivul</em>",
      v_lead: "Fiecare versiune deschide aceeași aplicație cu contul tău. Toate se actualizează singure.",
      dein_geraet: "Dispozitivul tău",
      ios_titel: "iPhone și iPad",
      ios_meta: "Aplicație web · iOS 16.4 sau mai nou",
      ios_text: "Stă pe ecranul principal ca orice altă aplicație și se deschide fără bara browserului. Instalarea durează trei atingeri.",
      installieren: "Instalează",
      anleitung: "Instrucțiuni",
      auto_update: "Se actualizează automat",
      auto_kurz: "Actualizare automată",
      and_meta: "Aplicație web prin Chrome · sau APK",
      and_text: "O atingere este de ajuns. Dacă preferi să instalezi un fișier, descarcă aplicația Android ca APK.",
      app_installieren: "Instalează aplicația",
      apk_laden: "Descarcă APK",
      win_meta: "Program pentru Windows 10 și 11",
      win_text: "Pune Josan Cockpit în meniul Start și pe desktop, fără drepturi de administrator. Sau ca aplicație web direct din Edge sau Chrome.",
      win_laden: "Descarcă programul",
      als_webapp: "Instalează ca aplicație web",
      mac_meta: "Aplicație pentru macOS · Safari, Chrome sau Edge",
      mac_text: "Devine o aplicație adevărată: în Dock, în dosarul Aplicații și în căutarea Spotlight.",
      mac_installieren: "Instalează aplicația pentru Mac",
      ios_qr: "Pe iPhone prin cod QR",
      mac_safari: "Instalează cu Safari",
      u_eyebrow: "Mereu la zi",
      u_titel: "Actualizările vin <em>de la sine</em>",
      u_lead: "Nu mai trebuie să descarci sau să confirmi nimic. Fiecare versiune nouă ajunge automat pe toate dispozitivele.",
      u1_t: "Versiune nouă publicată",
      u1_d: "Josan publică o îmbunătățire pe josan-cockpit.de.",
      u2_t: "Dispozitivul tău o încarcă",
      u2_d: "La deschiderea aplicației, și chiar în timp ce rulează, în fundal.",
      u3_t: "Lucrezi mai departe",
      u3_d: "Cu cea mai nouă versiune, pe toate dispozitivele deodată.",
      ud_web: "<b>Aplicația web</b> pe iPhone, Android, Windows și Mac: încarcă fiecare versiune nouă la deschidere și trece singură la ea în timpul utilizării.",
      ud_win: "<b>Programul Windows</b>: deschide aplicația la zi la fiecare pornire și se înlocuiește singur în fundal imediat ce apare o versiune nouă. Fiecare fișier este verificat prin sumă de control înainte de înlocuire.",
      ud_apk: "<b>APK-ul Android</b>: încarcă aplicația direct de pe josan-cockpit.de la fiecare pornire. Funcțiile noi vin fără un APK nou.",
      a_eyebrow: "Pas cu pas",
      a_titel: "Cum se <em>instalează</em>",
      ios_s1: "Deschide această pagină în <b>Safari</b>.",
      ios_s2: "Atinge pictograma Partajare {teilen}. Se află în bara de jos sau în spatele <b>···</b> pe iPhone-urile mai noi.",
      ios_s3: "Alege <b>Adaugă la ecranul principal</b>, apoi <b>Adaugă</b>.",
      ios_hinweis: "Notificările ajung doar dacă aplicația este deschisă de pe ecranul principal.",
      m_ios_kopieren: "Copiază",
      m_ios_home: "Adaugă la ecranul principal",
      m_ios_lesezeichen: "Adaugă marcaj",
      and_s1: "Deschide această pagină în <b>Chrome</b>.",
      and_s2: "Atinge <b>Instalează aplicația</b>. Dacă nu apare nicio fereastră: sus în dreapta pe <b>⋮</b>, apoi <b>Instalează aplicația</b>.",
      and_s3: "Confirmă cu <b>Instalează</b>. Aplicația este acum pe ecranul principal.",
      and_hinweis: "Deschis din WhatsApp? Mai întâi, prin <b>⋮</b>, alege <b>Deschide în Chrome</b>.",
      apk_titel: "Preferi un fișier APK?",
      apk_text: "Descarcă, deschide și instalează. Android întreabă o dată dacă browserul poate instala aplicații: <b>Setări</b>, apoi <b>Permite</b>.",
      m_and_tab: "Filă nouă",
      m_and_teilen: "Distribuie…",
      m_and_install: "Instalează aplicația",
      win_s1: "Dă clic pe <b>Descarcă programul</b>.",
      win_s2: "Deschide fișierul <b>JosanCockpit-Setup.exe</b>. Dacă Windows avertizează, dă clic pe <b>Mai multe informații</b>, apoi pe <b>Rulează oricum</b>.",
      win_s3: "Gata: Josan Cockpit este în meniul Start și pe desktop.",
      win_hinweis: "Merge și fără fișier: în Edge sau Chrome, dă clic pe <b>Instalează ca aplicație web</b> sau pe pictograma <b>Instalează aplicația</b> din dreapta barei de adrese.",
      m_win_titel: "Windows a protejat PC-ul",
      m_win_mehr: "Mai multe informații",
      m_win_trotzdem: "Rulează oricum",
      m_win_nicht: "Nu rula",
      mac_s1: "În <b>Chrome</b> sau <b>Edge</b>: dă clic pe <b>Instalează aplicația pentru Mac</b>.",
      mac_s2: "Confirmă cu <b>Instalează</b>. Aplicația se deschide în propria fereastră.",
      mac_s3: "În <b>Safari</b>: meniul <b>Fișier</b>, apoi <b>Adaugă în Dock</b>.",
      mac_hinweis: "Aplicația pentru Mac încarcă singură fiecare versiune nouă, la fel ca pe toate celelalte dispozitive.",
      m_mac_ablage: "Fișier",
      m_mac_bearbeiten: "Editare",
      m_mac_darstellung: "Vizualizare",
      m_mac_fenster: "Fereastră nouă",
      m_mac_tab: "Filă nouă",
      m_mac_dock: "Adaugă în Dock…",
      m_mac_teilen: "Partajează",
      n_titel: "După <em>instalare</em>",
      n1_d: "Datele de conectare (e-mail și parolă) le primești de la Josan prin e-mail. Ai uitat parola? Linkul este pe ecranul de conectare.",
      n2_t: "Permite notificările",
      n2_d: "La prima pornire aplicația cere permisiunea pentru notificări. Atinge „Permite”, altfel nu vei afla de schimburile noi.",
      n3_t: "Întrebări?",
      n3_d: "Disposition te ajută, inclusiv la instalare.",
      t_eyebrow: "Transmite mai departe",
      t_titel: "Instalează pe <em>alt dispozitiv</em>",
      t_text: "Scanează codul cu camera telefonului sau trimite-ți linkul.",
      t_teilen: "Distribuie linkul",
      t_kopieren: "Copiază linkul",
      f_titel: "Întrebări <em>frecvente</em>",
      f1_q: "De ce nu este aplicația în App Store?",
      f1_a: "Josan Cockpit este o aplicație web. Se instalează direct de pe josan-cockpit.de, se comportă ca o aplicație obișnuită și se actualizează singură. Nu e nevoie de un magazin.",
      f2_q: "Trebuie să instalez actualizări?",
      f2_a: "Nu. Fiecare versiune preia automat noutățile, inclusiv programul Windows și APK-ul Android.",
      f3_q: "Nu văd niciun buton de instalare.",
      f3_a: "Poate aplicația este deja instalată sau browserul nu poate face asta. Pe iPhone folosește Safari, pe Android Chrome, pe computer Edge sau Chrome. Instrucțiunile de mai sus arată fiecare pas.",
      f4_q: "Windows afișează un avertisment la deschiderea fișierului. Este normal?",
      f4_a: "Da. Windows avertizează la programele pe care le-a văzut rar. Dă clic pe <b>Mai multe informații</b>, apoi pe <b>Rulează oricum</b>. Fișierul vine direct de pe josan-cockpit.de și nu necesită drepturi de administrator.",
      f5_q: "Cum elimin aplicația?",
      f5_a: "Ca pe orice altă aplicație: pe telefon ține apăsat pe pictogramă și elimin-o; pe Windows, din Setări, Aplicații. Contul și datele tale rămân păstrate.",
      f6_q: "Există un program de instalare pentru Mac?",
      f6_a: "Nu este nevoie. Aplicația pentru Mac se instalează cu un clic din Chrome sau Edge, iar în Safari prin <b>Fișier</b> și <b>Adaugă în Dock</b>. Apoi stă în Dock și în dosarul Aplicații, ca orice altă aplicație.",
      impressum: "Informații legale",
      datenschutz: "Confidențialitate",
      blatt_pfeil: "Butonul Partajare este jos",
      schliessen: "Închide",
      cta_ios: "Instalează pe iPhone",
      cta_ipad: "Instalează pe iPad",
      cta_android: "Instalează aplicația",
      cta_windows: "Descarcă pentru Windows",
      cta_mac: "Instalează aplicația pentru Mac",
      cta_offen: "Deschide aplicația",
      cta_sub_pwa: "Instalare cu un clic",
      cta_sub_ios: "Trei atingeri, fără App Store",
      cta_sub_installiert: "Deja instalată pe acest dispozitiv",
      unbekannt: "dispozitiv necunoscut",
      ok_installiert: "Josan Cockpit este instalat.",
      ok_download: "Descărcarea a început",
      standalone_hinweis: "Folosești deja aplicația instalată.",
      inapp_hinweis: "Ești în previzualizarea altei aplicații. Deschide pagina în browser pentru a instala.",
      t_kopiert: "Link copiat",
      einheit_kb: "KB",
      einheit_mb: "MB",
      version_n: "Versiunea {v}",
      t_share_titel: "Instalează Josan Cockpit",
      blatt_win_web: "Windows · aplicație web"
    }
  };

  // ---------------------------------------------------------------------------
  //  OUTILS
  // ---------------------------------------------------------------------------
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function lesen(k) { try { return window.localStorage.getItem(k); } catch { return null; } }
  function schreiben(k, v) { try { window.localStorage.setItem(k, v); } catch { /* navigation privée */ } }

  var GLYPHE_TEILEN = '<span class="glyph" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="m8 7 4-4 4 4"/><path d="M7 10H6a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2h-1"/></svg></span>';

  // L'allemand, lu dans la page AVANT toute traduction.
  var DE = {};
  $$("[data-t]").forEach(function (el) {
    var k = el.getAttribute("data-t");
    if (!(k in DE)) DE[k] = el.tagName === "TITLE" ? el.textContent : el.innerHTML;
  });
  $$("[data-t-content]").forEach(function (el) { DE[el.getAttribute("data-t-content")] = el.getAttribute("content"); });
  $$("[data-t-aria-label]").forEach(function (el) { DE[el.getAttribute("data-t-aria-label")] = el.getAttribute("aria-label"); });
  Object.keys(DE_DYN).forEach(function (k) { if (!(k in DE)) DE[k] = DE_DYN[k]; });

  var sprache = "de";
  function t(k, werte) {
    var d = T[sprache];
    var s = (d && d[k] != null) ? d[k] : DE[k];
    if (s == null) return k;
    if (werte) Object.keys(werte).forEach(function (w) { s = s.split("{" + w + "}").join(werte[w]); });
    return s;
  }

  // ---------------------------------------------------------------------------
  //  L'APPAREIL
  // ---------------------------------------------------------------------------
  var ua = navigator.userAgent || "";
  var tactileMac = /Macintosh/.test(ua) && navigator.maxTouchPoints > 1; // iPadOS se dit « Macintosh »
  var P = {
    ipad: /iPad/.test(ua) || tactileMac,
    ios: /iPhone|iPad|iPod/.test(ua) || tactileMac,
    android: /Android/i.test(ua),
    windows: /Windows NT/.test(ua),
    mac: /Macintosh|Mac OS X/.test(ua) && !tactileMac && !/iPhone|iPad|iPod/.test(ua),
    linux: /Linux/.test(ua) && !/Android/i.test(ua)
  };
  P.os = P.ios ? "ios" : P.android ? "android" : P.windows ? "windows" : P.mac ? "mac" : P.linux ? "linux" : "";
  P.browser =
    /EdgiOS|EdgA|Edg\//.test(ua) ? "Microsoft Edge" :
    /SamsungBrowser/.test(ua) ? "Samsung Internet" :
    /OPR\/|Opera/.test(ua) ? "Opera" :
    /FxiOS|Firefox\//.test(ua) ? "Firefox" :
    /CriOS|Chrome\//.test(ua) ? "Chrome" :
    /Safari\//.test(ua) ? "Safari" : "";
  P.inApp = /FBAN|FBAV|Instagram|Line\/|MicroMessenger|WhatsApp|; wv\)/.test(ua);
  P.standalone = (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true;

  // Ouverte depuis l'icône de l'écran d'accueil sans venir d'un lien : c'est
  // l'app que la personne voulait, pas la page qui l'installe.
  if (P.standalone && !document.referrer) {
    window.location.replace("/");
    return;
  }

  // ---------------------------------------------------------------------------
  //  INSTALLATION EN UN CLIC (Chrome, Edge, Samsung Internet)
  // ---------------------------------------------------------------------------
  var angebot = null;      // l'événement beforeinstallprompt, gardé pour le clic
  var installiert = false;
  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault();
    angebot = e;
  });
  window.addEventListener("appinstalled", function () {
    angebot = null;
    installiert = true;
    melden(t("ok_installiert"));
    ctaEinrichten();
  });

  function passt(ziel) {
    if (ziel === "windows-web") return P.os === "windows" || P.os === "linux";
    return ziel === P.os;
  }

  function installieren(ziel) {
    // Safari sur Mac n'a pas d'installation en un clic : la marche à suivre, directement.
    if (ziel === "mac-safari") { blattOeffnen("mac"); return; }
    if (installiert && passt(ziel)) { window.location.href = "/"; return; }
    if (angebot && passt(ziel)) {
      var e = angebot;
      angebot = null;
      try {
        e.prompt();
        if (e.userChoice && e.userChoice.then) {
          e.userChoice.then(function (r) {
            if (r && r.outcome === "accepted") { installiert = true; ctaEinrichten(); }
          });
        }
      } catch { blattOeffnen(ziel); }
      return;
    }
    blattOeffnen(ziel);
  }

  // ---------------------------------------------------------------------------
  //  LA FEUILLE : la marche à suivre de l'appareil, par-dessus la page
  // ---------------------------------------------------------------------------
  var blatt = $("#blatt");
  function blattOeffnen(ziel) {
    var tab = ziel === "windows-web" ? "windows" : ziel;
    var titel = { ios: t("ios_titel"), android: "Android", windows: "Windows", mac: "Mac", "windows-web": t("blatt_win_web") }[ziel] || "";
    if (!blatt || typeof blatt.showModal !== "function") {
      tabWaehlen(tab, false);
      var a = $("#anleitung");
      if (a) a.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    var inhalt = $("#blatt-inhalt");
    inhalt.innerHTML = "";
    if (ziel === "windows-web") {
      var p = document.createElement("p");
      p.className = "notiz";
      p.innerHTML = $("#p-windows .notiz").innerHTML;
      inhalt.appendChild(p);
    } else {
      var panel = $("#p-" + tab);
      if (panel) {
        var teil = panel.querySelector(".panel-inhalt").cloneNode(true);
        inhalt.appendChild(teil);
        var mock = panel.querySelector(".mock");
        if (mock) inhalt.appendChild(mock.cloneNode(true));
      }
    }
    $("#blatt-titel").textContent = titel;
    $("#blatt-pfeil").hidden = !(ziel === "ios" && P.ios && !P.ipad);
    blatt.showModal();
  }
  if (blatt) {
    $("#blatt-zu").addEventListener("click", function () { blatt.close(); });
    blatt.addEventListener("click", function (e) { if (e.target === blatt) blatt.close(); });
  }

  // ---------------------------------------------------------------------------
  //  LES ONGLETS DU PAS À PAS
  // ---------------------------------------------------------------------------
  var TABS = ["ios", "android", "windows", "mac"];
  function tabWaehlen(name, fokus) {
    TABS.forEach(function (n) {
      var tb = $("#t-" + n), p = $("#p-" + n);
      var an = n === name;
      tb.setAttribute("aria-selected", an ? "true" : "false");
      tb.tabIndex = an ? 0 : -1;
      p.hidden = !an;
      if (an && fokus) tb.focus();
    });
  }
  TABS.forEach(function (n, i) {
    var tb = $("#t-" + n);
    tb.addEventListener("click", function () { tabWaehlen(n, false); });
    tb.addEventListener("keydown", function (e) {
      var j = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : e.key === "Home" ? 0 : e.key === "End" ? TABS.length - 1 : null;
      if (j === null) return;
      e.preventDefault();
      tabWaehlen(TABS[(j + TABS.length) % TABS.length], true);
    });
  });
  $$("[data-tab]").forEach(function (a) {
    a.addEventListener("click", function () { tabWaehlen(a.getAttribute("data-tab"), false); });
  });

  // ---------------------------------------------------------------------------
  //  LE BOUTON PRINCIPAL, selon l'appareil
  // ---------------------------------------------------------------------------
  var ctaZiel = null;
  var infos = null; // /download/versionen.json
  function ctaEinrichten() {
    var cta = $("#cta"), text = $("#cta-text"), sub = $("#cta-sub");
    cta.removeAttribute("download");
    ctaZiel = null;
    var s = "";
    if (P.standalone || installiert) {
      cta.href = "/";
      text.textContent = t("cta_offen");
      s = P.standalone ? "" : t("cta_sub_installiert");
    } else if (P.os === "ios") {
      cta.href = "#anleitung";
      ctaZiel = "ios";
      text.textContent = t(P.ipad ? "cta_ipad" : "cta_ios");
      s = t("cta_sub_ios");
    } else if (P.os === "android") {
      cta.href = "#anleitung";
      ctaZiel = "android";
      text.textContent = t("cta_android");
      s = t("cta_sub_pwa");
    } else if (P.os === "windows") {
      cta.href = "/download/JosanCockpit-Setup.exe";
      cta.setAttribute("download", "JosanCockpit-Setup.exe");
      text.textContent = t("cta_windows");
      s = dateiZeile("windows", true);
    } else if (P.os === "mac") {
      cta.href = "#anleitung";
      ctaZiel = "mac";
      text.textContent = t("cta_mac");
      s = t("cta_sub_pwa");
    } else {
      cta.href = "#versionen";
      text.textContent = t("cta_andere");
    }
    sub.textContent = s;
    sub.hidden = !s;
  }
  $("#cta").addEventListener("click", function (e) {
    if (!ctaZiel) return;
    e.preventDefault();
    installieren(ctaZiel);
  });

  $$("[data-aktion]").forEach(function (b) {
    b.addEventListener("click", function () { installieren(b.getAttribute("data-aktion")); });
  });

  // Un téléchargement ne se voit pas toujours : on le dit.
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[download]");
    if (a) melden(t("ok_download"));
  });

  // ---------------------------------------------------------------------------
  //  TAILLE ET VERSION DES FICHIERS
  // ---------------------------------------------------------------------------
  function groesse(bytes) {
    var nf;
    try { nf = new Intl.NumberFormat(sprache, { maximumFractionDigits: 1 }); } catch { nf = { format: String }; }
    if (bytes < 1024 * 1024) return Math.max(1, Math.round(bytes / 1024)) + " " + t("einheit_kb");
    return nf.format(Math.round(bytes / 104857.6) / 10) + " " + t("einheit_mb");
  }
  // Sous un bouton de carte, la place est comptée : taille et version seules.
  // Le bouton principal du haut, plus large, nomme aussi le fichier.
  function dateiZeile(welche, mitName) {
    var name = welche === "windows" ? "JosanCockpit-Setup.exe" : "JosanCockpit.apk";
    var i = infos && infos[welche];
    if (!i) return name;
    var z = groesse(i.groesse) + " · " + t("version_n", { v: i.version });
    return mitName ? name + " · " + groesse(i.groesse) : z;
  }
  function infosZeigen() {
    $$("[data-info]").forEach(function (el) { el.textContent = dateiZeile(el.getAttribute("data-info"), false); });
    ctaEinrichten();
  }
  if (window.fetch) {
    fetch("/download/versionen.json", { cache: "no-cache" })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) { if (j) { infos = j; infosZeigen(); } })
      .catch(function () { /* la page reste utilisable sans les chiffres */ });
  }

  // ---------------------------------------------------------------------------
  //  PARTAGER LE LIEN
  // ---------------------------------------------------------------------------
  var teilenKnopf = $("#link-teilen");
  if (navigator.share) {
    teilenKnopf.hidden = false;
    teilenKnopf.addEventListener("click", function () {
      navigator.share({ title: t("t_share_titel"), url: SEITE }).catch(function () { /* fermé par la personne */ });
    });
  }
  $("#link-kopieren").addEventListener("click", function () {
    function ok() { melden(t("t_kopiert")); }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(SEITE).then(ok, altKopieren);
    } else {
      altKopieren();
    }
    function altKopieren() {
      var f = document.createElement("textarea");
      f.value = SEITE;
      f.setAttribute("readonly", "");
      f.style.position = "fixed"; f.style.opacity = "0";
      document.body.appendChild(f);
      f.select();
      try { if (document.execCommand("copy")) ok(); } catch { /* rien à faire */ }
      document.body.removeChild(f);
    }
  });

  // ---------------------------------------------------------------------------
  //  BANDEAU D'ÉTAT
  // ---------------------------------------------------------------------------
  var meldungZeit = 0;
  function melden(text) {
    var m = $("#meldung");
    $("#meldung-text").textContent = text;
    m.classList.add("an");
    clearTimeout(meldungZeit);
    meldungZeit = setTimeout(function () { m.classList.remove("an"); }, 2800);
  }

  // ---------------------------------------------------------------------------
  //  LANGUE
  // ---------------------------------------------------------------------------
  function spracheBestimmen() {
    var q = null;
    try { q = new URLSearchParams(window.location.search).get("lang"); } catch { /* navigateur trop ancien : pas de ?lang= */ }
    if (q && SPRACHEN.indexOf(q) >= 0) return q;
    var s = lesen(LS_SPRACHE);
    if (s && SPRACHEN.indexOf(s) >= 0) return s;
    var liste = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || "de"];
    for (var i = 0; i < liste.length; i++) {
      var k = String(liste[i]).slice(0, 2).toLowerCase();
      if (SPRACHEN.indexOf(k) >= 0) return k;
    }
    return "de";
  }

  function anwenden(l) {
    sprache = l;
    document.documentElement.lang = l;
    $$("[data-t]").forEach(function (el) {
      var v = t(el.getAttribute("data-t"));
      if (el.tagName === "TITLE") { document.title = v; return; }
      el.innerHTML = v.split("{teilen}").join(GLYPHE_TEILEN);
    });
    $$("[data-t-content]").forEach(function (el) { el.setAttribute("content", t(el.getAttribute("data-t-content"))); });
    $$("[data-t-aria-label]").forEach(function (el) { el.setAttribute("aria-label", t(el.getAttribute("data-t-aria-label"))); });
    spracheKnopfZeigen();
    erkanntZeigen();
    hinweisZeigen();
    infosZeigen();
  }

  // ---------------------------------------------------------------------------
  //  LE MENU DES LANGUES : drapeau rond, nom dans sa langue, coche dorée.
  //  Clavier : flèches, Début, Fin, Entrée ou Espace pour choisir, Échap.
  // ---------------------------------------------------------------------------
  var spKnopf = $("#sprache-knopf"), spMenue = $("#sprache-menue");
  SPRACHEN.forEach(function (l) {
    var li = document.createElement("li");
    li.setAttribute("role", "option");
    li.setAttribute("lang", l);
    li.tabIndex = -1;
    li.dataset.lang = l;
    li.innerHTML = '<span class="flagge" aria-hidden="true">' + FLAGGEN[l] + '</span><span class="name">' + SPRACH_NAMEN[l] +
      '</span><span class="kurz" aria-hidden="true">' + l.toUpperCase() + '</span><svg class="haken" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';
    li.addEventListener("click", function () { spracheWaehlen(l); });
    spMenue.appendChild(li);
  });
  function spracheKnopfZeigen() {
    $("#sprache-flagge").innerHTML = FLAGGEN[sprache];
    $("#sprache-name").textContent = SPRACH_NAMEN[sprache];
    $$("li", spMenue).forEach(function (li) { li.setAttribute("aria-selected", li.dataset.lang === sprache ? "true" : "false"); });
  }
  function menueAuf() {
    spMenue.hidden = false;
    spKnopf.setAttribute("aria-expanded", "true");
    var an = $('li[aria-selected="true"]', spMenue) || $("li", spMenue);
    if (an) an.focus();
  }
  function menueZu(fokus) {
    if (spMenue.hidden) return;
    spMenue.hidden = true;
    spKnopf.setAttribute("aria-expanded", "false");
    if (fokus) spKnopf.focus();
  }
  function spracheWaehlen(l) {
    if (SPRACHEN.indexOf(l) < 0) return;
    schreiben(LS_SPRACHE, l);
    anwenden(l);
    menueZu(true);
  }
  spKnopf.addEventListener("click", function () { if (spMenue.hidden) menueAuf(); else menueZu(false); });
  spKnopf.addEventListener("keydown", function (e) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); menueAuf(); }
  });
  spMenue.addEventListener("keydown", function (e) {
    var liste = $$("li", spMenue), i = liste.indexOf(document.activeElement);
    if (e.key === "ArrowDown") { e.preventDefault(); liste[(i + 1) % liste.length].focus(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); liste[(i - 1 + liste.length) % liste.length].focus(); }
    else if (e.key === "Home") { e.preventDefault(); liste[0].focus(); }
    else if (e.key === "End") { e.preventDefault(); liste[liste.length - 1].focus(); }
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); if (i >= 0) spracheWaehlen(liste[i].dataset.lang); }
    else if (e.key === "Escape") { e.preventDefault(); menueZu(true); }
    else if (e.key === "Tab") { menueZu(false); }
  });
  document.addEventListener("click", function (e) {
    if (!spMenue.hidden && !$("#sprache").contains(e.target)) menueZu(false);
  });

  function erkanntZeigen() {
    var name = { ios: P.ipad ? "iPad" : "iPhone", android: "Android", windows: "Windows", mac: "Mac", linux: "Linux" }[P.os];
    var w = name ? name + (P.browser ? " · " + P.browser : "") : t("unbekannt");
    $("#erkannt-wert").textContent = w;
    $("#erkannt").hidden = false;
  }

  function hinweisZeigen() {
    var text = P.standalone ? t("standalone_hinweis") : P.inApp ? t("inapp_hinweis") : "";
    $("#hinweis-text").textContent = text;
    $("#hinweis-leiste").hidden = !text;
  }

  // ---------------------------------------------------------------------------
  //  DÉMARRAGE
  // ---------------------------------------------------------------------------
  document.body.classList.remove("ohne-js");
  // « Per QR-Code aufs iPhone » n'a pas de sens sur l'iPhone lui-même.
  $$("[data-ausser]").forEach(function (el) { if (el.getAttribute("data-ausser") === P.os) el.hidden = true; });
  if (P.os) {
    var karte = $("#k-" + (P.os === "linux" ? "windows" : P.os));
    if (karte && P.os !== "linux") {
      karte.classList.add("dein");
      var chip = karte.querySelector(".chip");
      if (chip) chip.hidden = false;
      // La carte de l'appareil passe en tête sur téléphone, là où la colonne est unique.
      if (window.matchMedia && window.matchMedia("(max-width: 640px)").matches) karte.parentNode.insertBefore(karte, karte.parentNode.firstChild);
    }
    tabWaehlen(P.os === "linux" ? "windows" : P.os, false);
  }
  anwenden(spracheBestimmen());

  // Apparition douce, section par section.
  var auf = $$(".auf");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (eintraege) {
      eintraege.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("da"); io.unobserve(x.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    auf.forEach(function (el) { io.observe(el); });
  } else {
    auf.forEach(function (el) { el.classList.add("da"); });
  }

  // Le même service worker que l'app : certains navigateurs (Samsung Internet,
  // anciennes versions de Chrome) n'offrent l'installation qu'avec lui.
  if ("serviceWorker" in navigator && window.location.hostname !== "localhost" && window.location.hostname !== "127.0.0.1") {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("/sw.js").catch(function () { /* l'installation reste possible sans lui */ });
    });
  }
})();
