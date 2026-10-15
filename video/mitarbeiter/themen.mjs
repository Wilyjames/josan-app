// Le film du Mitarbeiter, version par thèmes (clauses 492 et 496, 08.10.2026).
// Wilfrid : « chaque video doit couvrir un theme », « toutes les fonctions »,
// « bon meme 2 min 30 », « la voix doit etre raffinee et douce ».
//
// Une vidéo = un thème, de 1 min 30 à 2 min 30. Chaque scène dit QUOI capturer
// (profil, onglet, gestes) et QUOI mettre en valeur (un libellé ou un
// sélecteur) : la capture mesure elle-même le rectangle, plus rien n'est
// mesuré à la main. Les libellés de l'app s'écrivent entre « » : en turc, ils
// sont remplacés par la traduction que l'app affiche (src/i18n.auto.js).
//
// Profils de la démo (inventaire du 08.10) :
//   Timon Neuber    : Mitarbeiter ordinaire
//   Fabian Nack     : Sakra à Kaiserslautern (Checkliste, Kontrolle), premier démarrage pas fait
//   Dorian Hellmann : Sakra, véhicule, Fahrgemeinschaft (conducteur), Kraftstoff, matériel
//   Milan Alder     : Unterkunft, passager d'une Fahrgemeinschaft

// la carte d une Schicht à venir qui porte Treffpunkt, Ansprechpartner et Mit (Bf Bruchsal chez Timon) :
// les scènes du thème 3 s y tiennent toutes, plutôt que sur une carte passée et pâlie (08.10, 14 h)
const K = '.mcard:has(.tp-zeile)';
// Thème 14 : une Fahrgemeinschaft confirmée pour demain (Dorian conduit, Milan monte), semée dans
// le monde de démo jetable par le geste de la Disposition.
const FG_SAEN = `
  const R = await import('/src/modules/fahrgemeinschaft/repository.js');
  const d = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
  try {
    await R.fahrgemeinschaftenRepository.bestaetigen({ datum: d, baustelle: 'Kaiserslautern Hbf', uhrzeit: '07:00',
      fahrer: { maId: 'dorian-hellmann', name: 'Dorian Hellmann', startQuelle: 'wohnort' },
      fahrzeugId: 'fz-caddy', fahrzeugArt: 'dienst', kennzeichen: 'GG-JS 214', plaetze: 4,
      mitfahrer: [{ maId: 'milan-alder', name: 'Milan Alder', startQuelle: 'wohnort', von: '05:30', umweg: 1, unterkunftName: null }],
      treffpunkt: 'Sammelplatz Bahnhof Speyer', abfahrtEmpfohlen: '05:30', simulation: false,
      umwegGesamt: 1, kmReferenz: 40, kmFahrgemeinschaft: 42, kmErsparnis: 38, liter: 3, betrag: 6 }, 'Disposition');
  } catch (e) { return 'ERR ' + e.message; }
  const Q = await import('/src/data/queryClient.js'); Q.queryClient.invalidateQueries({ queryKey: ['fahrgemeinschaft'] });
  return d;`;
// Thème 10 : la liste « Meine Anträge » de Timon, semée dans le monde de démo jetable avec
// les quatre états que la voix nomme (eingereicht, genehmigt, abgelehnt avec motif, Rückfrage).
const ANTR_SAEN = `
  const S = await import('/src/lib/storage.js');
  const alt = await S.sGet('state:antraege', []); const l = Array.isArray(alt) ? alt : [];
  const t = (h) => new Date(Date.now() - h * 3600000).toISOString();
  const tag = (d) => new Date(Date.now() + d * 86400000).toISOString().slice(0, 10);
  const neu = [
    { id: 'vz-a1', typ: 'krank', name: 'Timon Neuber', status: 'eingereicht', erstellt: t(1), von: tag(0), bis: tag(1), detail: 'Krank, AU folgt' },
    { id: 'vz-a2', typ: 'tausch', name: 'Timon Neuber', status: 'rueckfrage', erstellt: t(5), detail: 'Tausch: Bf Bruchsal, Rückfrage der Einsatzleitung' },
    { id: 'vz-a3', typ: 'vorschuss', name: 'Timon Neuber', status: 'abgelehnt', erstellt: t(30), betrag: 300, detail: 'Vorschuss, abgelehnt: nur ein Vorschuss pro Monat' },
  ];
  const liste = [...l.filter((a) => !String(a.id).startsWith('vz-a')), ...neu];
  await S.sSet('state:antraege', liste);
  // l'app a lu state:antraege au démarrage : on pousse la même liste dans son état React
  // (le hook useState dont la valeur est le tableau que reçoit l'écran des Anträge)
  const el = document.querySelector('.antr-btns'); if (!el) return 'pas d ecran';
  const k = Object.keys(el).find((x) => x.startsWith('__reactFiber')); let f = el[k], A = null;
  while (f && !A) { if (f.memoizedProps && Array.isArray(f.memoizedProps.antraege)) A = f.memoizedProps.antraege; f = f.return; }
  if (!A) return 'pas de liste';
  for (let g = f; g; g = g.return) for (let h = g.memoizedState; h && typeof h === 'object' && 'next' in h; h = h.next)
    if (h.memoizedState === A && h.queue && h.queue.dispatch) { h.queue.dispatch([...A.filter((a) => !String(a.id).startsWith('vz-a')), ...neu]); return 'etat'; }
  return 'stockage seul';`;
// Thème 9 : une remise « depot » (à confirmer am Einsatzort) et une remise directe (chez lui,
// à rendre) semées chez Dorian dans le monde de démo jetable, par le geste du Lager.
const MAT_SAEN = `
  const R = await import('/src/modules/material/repository.js'); const S = await import('/src/lib/storage.js');
  const L = await import('/src/modules/material/logic.js');
  const st = await S.sGet('state:material', null); const inv = (st && st.inventar) || [];
  const frei = inv.filter((x) => !/ATWS/i.test(x.name || '') && (x.bestand == null || x.bestand > 2));
  const a = frei[0], b = frei[1] || frei[0]; if (!a) return false;
  const M = R.materialRepository;
  await M.bewegungBuchen({ artikelId: a.id, typ: 'ausgabe', baustelle: 'Kaiserslautern Hbf', menge: 2, wer: 'Lager', empfaenger: 'Dorian Hellmann', empfaengerId: 'dorian-hellmann', uebergabeArt: 'depot', zustand: 'einsatzbereit' });
  await M.bewegungBuchen({ artikelId: b.id, typ: 'ausgabe', baustelle: 'Kaiserslautern Hbf', menge: 1, wer: 'Lager', empfaenger: 'Dorian Hellmann', empfaengerId: 'dorian-hellmann', uebergabeArt: 'direkt', zustand: 'einsatzbereit' });
  const Q = await import('/src/data/queryClient.js'); Q.queryClient.invalidateQueries({ queryKey: ['material'] });
  window.__vzCode = L.matArtikelCode(a);
  return a.name + ' / ' + b.name;`;
const CODE_TIPPEN = `
  const i = document.querySelector('.modal input'); if (!i) return false;
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(i, window.__vzCode || 'M-000000');
  i.dispatchEvent(new Event('input', { bubbles: true })); i.blur(); return true;`;
// Un refus de LN semé dans le monde de démo jetable (thème 5) : on lit data et name dans
// les props React de la liste, on prend le premier LN « angefordert » et on l'écrit
// « abgelehnt » dans state:ln, avec motif et note, comme le LN-Management.
const LN_ABLEHNEN = `
  const el = document.querySelector('.kf-item-z'); if (!el) return false;
  const k = Object.keys(el).find((x) => x.startsWith('__reactFiber')); let f = el[k];
  while (f && !(f.memoizedProps && f.memoizedProps.data && f.memoizedProps.name)) f = f.return;
  if (!f) return false;
  const { data, name } = f.memoizedProps;
  const L = await import('/src/modules/ln/logic.js'); const S = await import('/src/lib/storage.js');
  const st = await S.sGet('state:ln', {});
  const e = L.lnEintraege(data, name, st).find((x) => x.status === 'angefordert');
  if (!e) return false;
  const ts = new Date().toISOString();
  await S.sSet('state:ln', { ...st, [e.key]: { st: 'abgelehnt', wer: name, motiv: 'unleserlich', grundId: 'unleserlich',
    note: 'Seite 2 ist unscharf. Bitte gerade und gut lesbar neu fotografieren.', anzahlAblehnungen: 1, pruefer: 'LN-Management', pruefTs: ts, ts } });
  const Q = await import('/src/data/queryClient.js'); Q.queryClient.invalidateQueries({ queryKey: ['ln', 'state'] });
  return e.key;`;
const T = 'Timon Neuber', F = 'Fabian Nack', D = 'Dorian Hellmann', M = 'Milan Alder';

export const STIMMEN = {
  de: { n: { stimme: 'de-DE-SeraphinaMultilingualNeural', rate: '-10%', pitch: '-2Hz' } },
  tr: { n: { stimme: 'tr-TR-EmelNeural', rate: '-12%', pitch: '-2Hz' } },
};

// une scène : s(id, aufnahme, fokus, de, tr, extra)
//   aufnahme : { p: profil, tab, do: [gestes] } ; geste = 'Texte' (toucher) | { zu: 'Titre' } | { sel: 'css' } | { warte: ms }
//   fokus    : 'Texte' ou { sel } : le rectangle mis en valeur, null = écran entier
function s(id, aufnahme, fokus, de, tr, extra = {}) {
  return { id, aufnahme, fokus, de, tr, ...extra };
}
function titel(nr, de, tr, sagDe, sagTr) {
  return { id: 'k', v: 'kapitel', nr, de: sagDe, tr: sagTr, titel: { de, tr } };
}
function merke(de, tr, sagDe, sagTr) {
  return { id: 'z', v: 'checks', punkte: { de, tr }, de: sagDe, tr: sagTr, nach: 1.2 };
}

export const THEMEN = [
  // ------------------------------------------------------------------ 1
  { id: '01-start', tab: null, titel: { de: 'Start', tr: 'Başlangıç' }, szenen: [
    titel(1, ['Dein', 'Start.'], ['Senin', 'başlangıcın.'], 'Willkommen bei Josan Cockpit. In zwei Minuten bist du startklar.', 'Josan Cockpit’e hoş geldin. İki dakikada hazırsın.'),
    s('mail', { k: 'mail' }, null,
      'Deine Zugangsdaten kommen per E-Mail. Schau auch im Spam-Ordner nach. Fehlt etwas, melde dich direkt bei uns.',
      'Giriş bilgilerin e-postayla gelir. Spam klasörüne de bak. Bir şey eksikse doğrudan bize haber ver.'),
    // clause 503 : une capture PAR GESTE que la voix nomme (teile), calée sur le mot (ab / abTr)
    s('web', { url: '/', lang: true, ua: 'iphone' }, null,
      'Öffne josan-cockpit.de im Browser. Wähle deine Sprache, dann «Mitarbeiter», gib E-Mail und Passwort ein, und tippe auf «Anmelden».',
      'Tarayıcıda josan-cockpit.de adresini aç. Dilini seç, sonra «Mitarbeiter» seçeneğini, e-postanı ve şifreni gir ve «Anmelden» düğmesine dokun.',
      { say: { de: 'Öffne josan cockpit punkt d e im Browser. Wähle deine Sprache, dann Mitarbeiter, gib E-Mail und Passwort ein, und tippe auf Anmelden.' },
        teile: [
          { id: 'sprache', ab: 'Wähle', abTr: 'Dilini', fokus: { sel: '.jg-lang' } },
          { id: 'rolle', ab: 'Mitarbeiter', abTr: 'Mitarbeiter', do: ['Mitarbeiter'], fokus: { sel: '.jg-tabs' } },
          { id: 'felder', ab: 'E-Mail', abTr: 'e-postanı', do: [{ tippe: 'input[type=email]', text: 't.neuber@josan-gmbh.de' }, { tippe: 'input[type=password]', text: 'JosanDemo2026' }], fokus: { sel: '.jg-inp', alle: true } },
          { id: 'anmelden', ab: 'Anmelden', abTr: 'Anmelden', fokus: { sel: '.jg-btn' } },
        ] }),
    // ordre vérifié par la coordination (08.10) : la page de connexion avec le lien en bas, PUIS /download
    s('dl', { url: '/', lang: true, ua: 'iphone', do: [{ zu: 'App installieren' }] }, null,
      'Noch bequemer: die App auf dem Startbildschirm. Unten auf der Anmeldeseite führt «App installieren» zur Download-Seite.',
      'Daha da kolayı: uygulamayı ana ekrana ekle. Giriş sayfasının altındaki «App installieren» bağlantısı indirme sayfasına götürür.',
      { teile: [
          { id: 'link', ab: 'Unten', abTr: 'Giriş', fokus: { sel: '.jg-app' } },
          { id: 'cta', ab: 'Download-Seite', abTr: 'indirme', url: '/download/index.html', fokus: { sel: '.btn-gold.btn-gross' } },
        ] }),
    s('dl-ios', { url: '/download/index.html', lang: true, ua: 'iphone', do: [{ scroll: '.tabs[role=tablist]' }] }, { sel: '#p-ios .schritte' },
      'iPhone: in Safari auf Teilen, dann Zum Home-Bildschirm. Android: in Chrome auf App installieren. Windows und Mac: über den Browser oder das Programm.',
      'iPhone’da Safari’de Paylaş’a, sonra Ana Ekrana Ekle’ye dokun. Android’de Chrome’da Uygulamayı yükle’ye dokun. Windows ve Mac’te tarayıcıdan veya programdan kurulur.',
      { teile: [
          { id: 'android', ab: 'Android', abTr: 'Android', do: [{ sel: '#t-android' }, { scroll: '.tabs[role=tablist]' }], fokus: { sel: '#p-android .schritte' } },
          { id: 'windows', ab: 'Windows', abTr: 'Windows', do: [{ sel: '#t-windows' }, { scroll: '.tabs[role=tablist]' }], fokus: { sel: '#p-windows .schritte' } },
        ] }),
    s('willkommen', { p: F, erster: true }, { sel: '.fl-hero' },
      'Beim ersten Start begrüßt dich die App. Wähle deine Sprache: sie folgt dir auf jedes Gerät.',
      'İlk açılışta uygulama seni karşılar. Dilini seç: seçtiğin dil seni her cihazda takip eder.',
      { teile: [{ id: 'sprache', ab: 'Wähle', abTr: 'Dilini', fokus: { sel: '.fl-langs' } }] }),
    s('notfall', { p: F, erster: true, do: ['Weiter'] }, { sel: '.fl-body' },
      'Dann dein Notfallkontakt. Nur Geschäftsführung, Einsatzleitung und Administrator sehen ihn, und nur für den Ernstfall.',
      'Sonra acil durum kişin. Onu yalnızca yönetim, Einsatzleitung ve yönetici görür, sadece acil durumda.',
      { teile: [{ id: 'wer', ab: 'Nur', abTr: 'Onu', fokus: { sel: '.fl-body .hint' } }] }),
    s('tabs', { p: T, tab: 'heute' }, { sel: '.tabbar' },
      'Unten findest du sieben Reiter: Heute, Plan, Stunden, Chat, Material, Anträge und Profil. Zu jedem gibt es ein eigenes Video.',
      'Altta yedi sekme var: Bugün, Plan, Saatler, Sohbet, Malzeme, Talepler ve Profil. Her biri için ayrı bir video var.',
      { teile: [
          { id: 'heute', ab: 'Heute', abTr: 'Bugün', fokus: { sel: '[data-anker="ma-tab-heute"]' } },
          { id: 'plan', ab: 'Plan', abTr: 'Plan', fokus: { sel: '[data-anker="ma-tab-plan"]' } },
          { id: 'stunden', ab: 'Stunden', abTr: 'Saatler', fokus: { sel: '[data-anker="ma-tab-stunden"]' } },
          { id: 'chat', ab: 'Chat', abTr: 'Sohbet', fokus: { sel: '[data-anker="ma-tab-chat"]' } },
          { id: 'material', ab: 'Material', abTr: 'Malzeme', fokus: { sel: '[data-anker="ma-tab-material"]' } },
          { id: 'antr', ab: 'Anträge', abTr: 'Talepler', fokus: { sel: '[data-anker="ma-tab-antr"]' } },
          { id: 'profil', ab: 'Profil', abTr: 'Profil', fokus: { sel: '[data-anker="ma-tab-profil"]' } },
          { id: 'alle', ab: 'Zu', abTr: 'Her', fokus: { sel: '.tabbar' } },
        ] }),
    merke(['Zugang per E-Mail', 'App auf dem Startbildschirm', 'Sprache und Notfallkontakt'], ['Giriş bilgileri e-postada', 'Uygulama ana ekranda', 'Dil ve acil durum kişisi'],
      'Das merkst du dir: Zugang per E-Mail, die App auf dem Startbildschirm, Sprache und Notfallkontakt.',
      'Bunu unutma: giriş bilgileri e-postada, uygulama ana ekranda, dil ve acil durum kişisi.'),
  ] },

  // ------------------------------------------------------------------ 2
  { id: '02-heute', tab: 'heute', titel: { de: 'Heute', tr: 'Bugün' }, szenen: [
    titel(2, ['Deine', 'Tagesmappe.'], ['Günün', 'dosyası.'], 'Heute: deine Mappe für den Tag.', 'Bugün: günün dosyası.'),
    s('denkt', { p: T, tab: 'heute' }, { sel: '.jd-band, .josan-band, [data-anker="josan-band"], .jd-kopf' },
      'Ganz oben denkt Josan mit: er sagt dir, was gerade wichtig ist, und mit «Erledigen» bist du direkt dort.',
      'En üstte Josan seninle düşünür: şu an neyin önemli olduğunu söyler, «Erledigen» ile hemen oraya gidersin.',
      { teile: [{ id: 'erledigen', ab: 'Erledigen', abTr: 'Erledigen', fokus: 'Erledigen' }] }),
    s('lage', { p: T, tab: 'heute', do: [{ zu: 'Deine Lage' }] }, { sel: '[data-anker="lage-ma"]' },
      'Darunter deine Lage: heute, die nächsten sieben und die nächsten dreißig Tage, mit allem, was noch offen ist.',
      'Altında durumun: bugün, önümüzdeki yedi ve otuz gün, açık kalan her şeyle birlikte.',
      { teile: [
          { id: 'heute', ab: 'heute', abTr: 'bugün', fokus: { sel: '[data-anker="lage-ma-horizont"]', n: 0 } },
          { id: 'sieben', ab: 'sieben', abTr: 'yedi', fokus: { sel: '[data-anker="lage-ma-horizont"]', n: 1 } },
          { id: 'dreissig', ab: 'dreißig', abTr: 'otuz', fokus: { sel: '[data-anker="lage-ma-horizont"]', n: 2 } },
        ] }),
    s('mappe', { p: T, tab: 'heute', do: [{ zu: 'Heute' }] }, { sel: '.sm-mappe' },
      'Dann deine Mappe: Baustelle, Uhrzeit, Treffpunkt, Funktion, Kunde und A-Nummer. Alles für deine Schicht an einem Ort.',
      'Sonra dosyan: şantiye, saat, buluşma yeri, görev, müşteri ve A numarası. Vardiyan için her şey tek yerde.',
      { teile: [
          { id: 'schicht', ab: 'Baustelle', abTr: 'şantiye', do: [{ scroll: '[data-anker="sakra-mappe-schicht"]' }], fokus: { sel: '[data-anker="sakra-mappe-schicht-kopf"]' } },
          { id: 'treffpunkt', ab: 'Treffpunkt', abTr: 'buluşma', fokus: { sel: '[data-anker="sakra-mappe-treffpunkt"]' } },
          { id: 'funktion', ab: 'Funktion', abTr: 'görev', fokus: { sel: '[data-anker="sakra-mappe-funktion"]' } },
          { id: 'kunde', ab: 'Kunde', abTr: 'müşteri', fokus: { sel: '[data-anker="sakra-mappe-kunde"]' } },
          { id: 'anr', ab: 'A-Nummer', abTr: 'numarası', fokus: { sel: '[data-anker="sakra-mappe-anr"]' } },
          { id: 'alles', ab: 'Alles', abTr: 'Vardiyan', fokus: { sel: '[data-anker="sakra-mappe-schicht"]' } },
        ] }),
    // Décision (456) : dans l'écran du Mitarbeiter, cinq des six règles de « Noch offen » ne
    // lisent aucune source (App.jsx, maWelt ne porte que le matériel) : « nicht gemessen » y
    // est structurel pour tout profil, et l'app ne se touche pas (491). On cadre donc le
    // titre, puis un vrai point ouvert : l'Aushang à confirmer.
    s('offen', { p: T, tab: 'heute', do: [{ zu: 'Noch offen vor der Schicht' }] }, { sel: '.sm-kopfpunkte .sm-abs-h' },
      'Unter «Noch offen vor der Schicht» steht, was vor dem Einsatz noch fehlt. Auch Aushänge, die du noch bestätigen musst, siehst du hier. Lies jeden Punkt, und frag nach, wenn etwas unklar ist.',
      '«Noch offen vor der Schicht» bölümünde göreve kadar eksik olanlar yazar. Onaylaman gereken duyuruları da burada görürsün. Her maddeyi oku, belirsiz bir şey varsa sor.',
      { teile: [
          { id: 'aushang', ab: 'Auch', abTr: 'Onaylaman', do: [{ zu: 'Aushänge zu bestätigen' }], fokus: 'Aushänge zu bestätigen' },
          { id: 'lesen', ab: 'Lies', abTr: 'Her', fokus: 'Lesen und bestätigen' },
        ] }),
    s('unterschrift', { p: T, tab: 'heute', do: [{ zu: 'Zur Unterschrift' }] }, { sel: '[data-anker="sakra-mappe-zur-unterschrift"]' },
      'Wartet ein Dokument auf deine Unterschrift, steht es hier, mit «Öffnen». Mehr dazu im Video Checkliste und Unterschrift.',
      'Bir belge imzanı bekliyorsa burada durur, «Öffnen» ile açılır. Ayrıntılar Kontrol listesi ve imza videosunda.',
      { teile: [{ id: 'oeffnen', ab: 'Öffnen', abTr: 'Öffnen', fokus: { sel: '[data-anker="sakra-mappe-zu-oeffnen"]' } }] }),
    s('kontakte', { p: T, tab: 'heute', do: [{ zu: 'Kontakte' }] }, { sel: '[data-anker="sakra-mappe-kontakte"], [data-anker="sakra-mappe-kontakte-stumm"]' },
      'Kontakte, Hinweise und deine Einweisung für diese Baustelle findest du gleich hier.',
      'Bu şantiye için kişiler, notlar ve bilgilendirmen hemen burada.',
      { teile: [
          { id: 'hinweise', ab: 'Hinweise', abTr: 'notlar', fokus: { sel: '[data-anker="sakra-mappe-hinweise"], [data-anker="sakra-mappe-hinweise-stumm"]' } },
          { id: 'einweisung', ab: 'Einweisung', abTr: 'bilgilendirmen', fokus: { sel: '[data-anker="sakra-mappe-einweisung"], [data-anker="sakra-mappe-einweisung-stumm"]' } },
        ] }),
    s('checkliste', { p: T, tab: 'heute', do: [{ zu: 'Checkliste' }] }, { sel: '[data-anker="sakra-mappe-checkliste"]' },
      'Die Checkliste der Baustelle zeigt jeden Punkt, der heute zu prüfen ist. Mit «Öffnen» arbeitest du sie ab.',
      'Şantiyenin kontrol listesi bugün kontrol edilecek her maddeyi gösterir. «Öffnen» ile üzerinden geçersin.',
      { teile: [{ id: 'oeffnen', ab: 'Öffnen', abTr: 'Öffnen', fokus: { sel: '[data-anker="sakra-mappe-checkliste-oeffnen"]' } }] }),
    s('material', { p: T, tab: 'heute', do: [{ zu: 'Material' }] }, { sel: '[data-anker="sakra-mappe-material"]' },
      'Unter Material siehst du, was du bekommen sollst. Fehlt ein Teil, tippst du auf «Nicht erhalten»: das Lager wird sofort informiert.',
      'Malzeme bölümünde alman gerekenleri görürsün. Bir parça eksikse «Nicht erhalten» düğmesine dokun: depo hemen haberdar olur.',
      { teile: [
          { id: 'nicht', ab: 'Fehlt', abTr: 'Bir', fokus: { sel: '[data-anker="sakra-mappe-material-nicht-erhalten"]' } },
          { id: 'lager', ab: 'Lager', abTr: 'depo', do: [{ sel: '[data-anker="sakra-mappe-material-nicht-erhalten"]' }], fokus: { sel: '.modal, [data-anker="sakra-mappe-material"]' } },
        ] }),
    s('josan', { p: T, tab: 'heute', do: [{ zu: 'Frage an Josan' }] }, 'Frage an Josan',
      'Du hast eine Frage? Frag Josan, den Assistenten der App. Er antwortet und bringt dich an die richtige Stelle.',
      'Bir sorun mu var? Uygulamanın asistanı Josan’a sor. Cevap verir ve seni doğru yere götürür.',
      { teile: [
          { id: 'tippen', ab: 'Frag', abTr: 'asistanı', do: [{ tippe: '#assistent-eingabe, .ja-inp', text: 'Was fehlt für meine Schicht?', textTr: 'Vardiyam için ne eksik?' }], fokus: 'Frage an Josan' },
          { id: 'antwort', ab: 'antwortet', abTr: 'Cevap', do: ['Fragen'], fokus: 'Frage an Josan' },
        ] }),
    s('abweichung', { p: T, tab: 'heute', do: [{ zu: 'Abweichung melden' }] }, 'Abweichung melden',
      'Ist etwas anders gelaufen als geplant? Mit «Abweichung melden» beschreibst du was, wo und wann, auf Wunsch mit Foto.',
      'Bir şey plandan farklı mı oldu? «Abweichung melden» ile ne olduğunu, nerede ve ne zaman olduğunu yazarsın; istersen fotoğrafla.',
      { teile: [{ id: 'formular', ab: 'beschreibst', abTr: 'nerede', do: ['Abweichung melden'], fokus: { sel: '[data-anker="ma.abweichung.panel"]' } }] }),
    merke(['Lage und Mappe lesen', 'Offene Punkte klären', 'Fehlendes Material melden'], ['Durumu ve dosyayı oku', 'Açık konuları netleştir', 'Eksik malzemeyi bildir'],
      'Das merkst du dir: Lage und Mappe lesen, offene Punkte klären, fehlendes Material melden.',
      'Bunu unutma: durumu ve dosyayı oku, açık konuları netleştir, eksik malzemeyi bildir.'),
  ] },

  // ------------------------------------------------------------------ 3
  { id: '03-plan', tab: 'plan', titel: { de: 'Plan und Schicht', tr: 'Plan ve vardiya' }, szenen: [
    titel(3, ['Plan und', 'Schicht.'], ['Plan ve', 'vardiya.'], 'Dein Plan: wo, wann und mit wem du arbeitest.', 'Planın: nerede, ne zaman ve kiminle çalıştığın.'),
    s('woche', { p: T, tab: 'plan' }, { sel: '.ma-week' },
      'Im Plan wählst du die Woche. Oben steht deine nächste Schicht, mit Countdown, Treffpunkt und dem, was du bereitlegen musst.',
      'Plan sekmesinde haftayı seçersin. Üstte sonraki vardiyan yazar: geri sayım, buluşma yeri ve hazırlaman gerekenler.',
      { teile: [
          { id: 'naechste', ab: 'Oben', abTr: 'Üstte', fokus: { sel: '[data-anker="ma-plan-naechste"]' } },
          { id: 'countdown', ab: 'Countdown', abTr: 'geri', fokus: { sel: '.next-top', eng: true } },
          { id: 'bereit', ab: 'bereitlegen', abTr: 'hazırlaman', fokus: { sel: '.next-psa:not(.soft)', eng: true } },
        ] }),
    s('wecker', { p: T, tab: 'plan', do: [{ zu: 'Wecker laden' }] }, 'Wecker laden',
      'Mit «Wecker laden» kommt die Schicht in den Kalender deines Handys, mit Erinnerung. Und mit «Push aufs Handy» meldet sich die App von selbst.',
      '«Wecker laden» düğmesiyle vardiya, hatırlatmayla birlikte telefonunun takvimine eklenir. «Push aufs Handy» ile uygulama kendiliğinden haber verir.',
      { teile: [{ id: 'push', ab: 'Push', abTr: 'Push', fokus: 'Push aufs Handy' }] }),
    // 08.10, 13 h 50 : la carte entière d une Schicht À VENIR qui porte Treffpunkt, Ansprechpartner et Mit
    s('karte', { p: T, tab: 'plan', neu: true, do: [{ scroll: K + ':not(.storno)' }] }, { sel: K + ':not(.storno)' },
      'Jede Schichtkarte zeigt Treffpunkt, Ansprechpartner, den Sakra und dein Team.',
      'Her vardiya kartı buluşma yerini, irtibat kişisini, Sakra’yı ve ekibini gösterir.',
      { teile: [
          { id: 'treffpunkt', ab: 'Treffpunkt', abTr: 'buluşma', fokus: { sel: K + ':not(.storno) .tp-zeile', eng: true } },
          { id: 'ansprech', ab: 'Ansprechpartner', abTr: 'irtibat', fokus: { sel: K + ':not(.storno) .mc-line:not(.tp-zeile)', eng: true } },
          { id: 'team', ab: 'Team', abTr: 'ekibini', fokus: { sel: K + ':not(.storno) .mc-kollegen', eng: true } },
        ] }),
    s('antwort', { p: T, tab: 'plan', neu: true, do: [{ scroll: K + ' .bst' }] }, { sel: K + ' .bst-ok' },
      'Dann antwortest du: «Bestätigen», «Ablehnen» mit Grund, oder «Noch unsicher».',
      'Sonra cevap verirsin: «Bestätigen», gerekçeyle «Ablehnen» ya da «Noch unsicher».',
      { teile: [
          { id: 'ablehnen', ab: 'Ablehnen', abTr: 'Ablehnen', fokus: { sel: K + ' .bst-nein' } },
          { id: 'unsicher', ab: 'Noch', abTr: 'Noch', fokus: { sel: K + ' .bst-pill', eng: true } },
        ] }),
    s('route', { p: T, tab: 'plan', neu: true, do: [{ scroll: K + ' .bst' }] }, { sel: K + ' a.linkbtn' },
      'Mit «Route» öffnet sich der Weg zum Treffpunkt, mit «Ansprechpartner» rufst du direkt an.',
      '«Route» ile buluşma yerine giden yol açılır, «Ansprechpartner» ile doğrudan ararsın.',
      { teile: [{ id: 'anruf', ab: 'Ansprechpartner', abTr: 'Ansprechpartner', fokus: { sel: K + ' a.linkbtn', n: 1 } }] }),
    s('psa', { p: T, tab: 'plan', neu: true, do: [{ sel: K + ' button.acc' }, { scroll: K + ' button.acc' }] }, { sel: K + ' button.acc' },
      'Unter «PSA & Kleidung» hakst du jedes Teil ab, und unter «Sicherheit» stehen die Regeln für deinen Einsatz.',
      '«PSA & Kleidung» listesinde her parçayı işaretlersin; «Sicherheit» bölümünde görevine ait kurallar yazar.',
      { teile: [
          { id: 'haken', ab: 'hakst', abTr: 'her', fokus: 'Warnkleidung' },
          { id: 'sicherheit', ab: 'Sicherheit', abTr: 'Sicherheit', do: [{ sel: K + ' button.acc ~ button.acc' }, { scroll: K + ' button.acc ~ button.acc' }], fokus: { sel: K + ' button.acc ~ button.acc' } },
        ] }),
    s('kann', { p: T, tab: 'plan', neu: true, do: [{ scroll: K + ' .bst' }] }, { sel: K + ' .btn-problem ~ .btn-problem' },
      'Kannst du eine zugesagte Schicht nicht halten, tippst du auf «Kann nicht» und nennst den Grund. Ruf bei kurzer Frist zusätzlich an.',
      'Kabul ettiğin bir vardiyaya gidemiyorsan «Kann nicht» düğmesine dokun ve nedenini yaz. Süre kısaysa ayrıca telefon et.',
      { teile: [{ id: 'grund', ab: 'nennst', abTr: 'nedenini', do: [{ sel: K + ' .btn-problem ~ .btn-problem' }], fokus: { sel: '.modal, textarea' } }] }),
    s('problem', { p: T, tab: 'plan', neu: true, do: [{ scroll: K + ' .bst' }] }, { sel: K + ' .btn-problem' },
      'Ein Problem auf der Baustelle meldest du hier: die Meldung geht sofort an die Einsatzleitung.',
      'Şantiyedeki bir sorunu buradan bildirirsin: bildirim hemen Einsatzleitung’a gider.',
      { teile: [{ id: 'meldung', ab: 'Meldung', abTr: 'bildirim', do: [{ sel: K + ' .btn-problem' }], fokus: { sel: '.modal, textarea' } }] }),
    s('woche-ok', { p: T, tab: 'plan' }, { sel: '.bst-woche' },
      'Hast du alles gelesen, bestätigst du die ganze Woche auf einmal.',
      'Her şeyi okuduysan bütün haftayı tek seferde onaylarsın.',
      { teile: [{ id: 'ganze', ab: 'ganze', abTr: 'bütün', fokus: 'Ganze Woche bestätigen' }] }),
    merke(['Woche und Karte lesen', 'Zusagen, ablehnen, unsicher', 'Kann nicht und Problem melden'], ['Haftayı ve kartı oku', 'Kabul, ret, emin değilim', 'Gidemiyorum ve sorun bildir'],
      'Das merkst du dir: Woche und Karte lesen, ehrlich antworten, und Probleme sofort melden.',
      'Bunu unutma: haftayı ve kartı oku, dürüstçe cevap ver, sorunları hemen bildir.'),
  ] },

  // ------------------------------------------------------------------ 4
  { id: '04-zeiten', tab: 'plan', titel: { de: 'Zeiterfassung', tr: 'Çalışma saatleri' }, szenen: [
    titel(4, ['Deine', 'Zeiten.'], ['Çalışma', 'saatlerin.'], 'Deine Zeiten: so wie du wirklich gearbeitet hast.', 'Saatlerin: gerçekten çalıştığın gibi.'),
    s('ist', { p: D, tab: 'plan', do: [{ zu: 'Ist:' }] }, 'Ist:',
      'Nach der Schicht siehst du auf der Karte deine Ist-Zeit: wie geplant, in Prüfung, oder bestätigt.',
      'Vardiyadan sonra kartta gerçek saatini görürsün: planlandığı gibi, incelemede ya da onaylandı.',
      { teile: [{ id: 'bestaetigt', ab: 'bestätigt', abTr: 'onaylandı', fokus: 'bestätigt' }] }),
    s('erfassen', { p: D, tab: 'plan', do: ['Zeiten erfassen'] }, 'speichern',
      'Stimmt etwas nicht, tippst du auf «Zeiten erfassen», trägst Beginn und Ende ein, und speicherst.',
      'Bir şey doğru değilse «Zeiten erfassen» düğmesine dokun, başlangıç ve bitişi gir ve kaydet.',
      { teile: [
          { id: 'felder', ab: 'Beginn', abTr: 'başlangıç', fokus: { sel: '.mcard .ist-form input', alle: true } },
          { id: 'speichern', ab: 'speicherst', abTr: 'kaydet', fokus: 'speichern' },
        ] }),
    s('status', { p: D, tab: 'plan', do: [{ zu: 'Ist:' }] }, 'bestätigt',
      'Gespeichert heißt: angekommen. Bestätigt heißt: geprüft. Eine Differenz zum Plan siehst du direkt daneben.',
      'Kaydedildi: sana ulaştı demek. Onaylandı: kontrol edildi demek. Planla aradaki farkı hemen yanında görürsün.',
      { teile: [{ id: 'differenz', ab: 'Differenz', abTr: 'farkı', fokus: 'Differenz' }] }),
    s('korrektur', { p: D, tab: 'plan', do: [{ zu: 'Ist:' }] }, 'Zeiten erfassen',
      'Ist der Monat schon abgeschlossen, fragst du eine Korrektur an, mit Grund. Sie geht an die Lohnbuchhaltung.',
      'Ay kapandıysa gerekçeyle düzeltme talep edersin. Talep bordro birimine gider.'),
    merke(['Echte Zeiten erfassen', 'Status lesen', 'Korrektur mit Grund'], ['Gerçek saatleri gir', 'Durumu oku', 'Gerekçeli düzeltme'],
      'Das merkst du dir: echte Zeiten erfassen, den Status lesen, und Korrekturen mit Grund.',
      'Bunu unutma: gerçek saatleri gir, durumu oku, düzeltmeyi gerekçeyle iste.'),
  ] },

  // ------------------------------------------------------------------ 5
  { id: '05-leistungsnachweis', tab: 'antr', titel: { de: 'Leistungsnachweis', tr: 'Hizmet belgesi' }, szenen: [
    titel(5, ['Der', 'Leistungsnachweis.'], ['Hizmet', 'belgesi.'], 'Der Leistungsnachweis: wer ihn abgibt, und wie.', 'Hizmet belgesi: kim teslim eder ve nasıl.'),
    s('wer', { p: D, tab: 'plan', do: [{ zu: 'LN:' }] }, 'LN:',
      'Den Leistungsnachweis gibt der Sakra der Schicht ab. Gibt es keinen Sakra, ist das ganze Team zuständig. Auf der Schichtkarte steht sein Stand.',
      'Hizmet belgesini vardiyanın Sakra’sı teslim eder. Sakra yoksa bütün ekip sorumludur. Durumu vardiya kartında yazar.',
      { teile: [{ id: 'stand', ab: 'Schichtkarte', abTr: 'Durumu', fokus: 'hochladen' }] }),
    s('warnung', { p: D, tab: 'plan' }, { sel: '.warn-gross' },
      'Fehlt er, warnt dich die App ganz oben, bis er bearbeitet ist.',
      'Eksikse uygulama seni en üstte uyarır; işlem bitene kadar.'),
    s('bereich', { p: D, tab: 'antr', do: ['Leistungsnachweise'] }, 'offene Nachweise',
      'Unter Anträge, Leistungsnachweise, siehst du jede Schicht mit ihrem Stand: angefordert, eingereicht, abgelehnt oder akzeptiert.',
      'Talepler, Leistungsnachweise bölümünde her vardiyayı durumuyla görürsün: istendi, gönderildi, reddedildi ya da kabul edildi.',
      { teile: [{ id: 'stand', ab: 'Stand', abTr: 'durumuyla', fokus: 'Angefordert' }] }),
    s('hochladen', { p: D, tab: 'antr', do: ['Leistungsnachweise'] }, 'Zeitraum des Nachweises',
      'Prüfe den Zeitraum, und tippe auf «Leistungsnachweis hochladen». Fotografiere jede Seite gerade und gut lesbar, oder wähle ein PDF.',
      'Dönemi kontrol et ve «Leistungsnachweis hochladen» düğmesine dokun. Her sayfayı düz ve okunaklı fotoğrafla ya da bir PDF seç.',
      { teile: [
          { id: 'knopf', ab: 'tippe', abTr: 'düğmesine', fokus: 'Leistungsnachweis hochladen' },
          { id: 'foto', ab: 'Fotografiere', abTr: 'Her', fokus: 'Leistungsnachweis hochladen' },
        ] }),
    // 08.10, 14 h 50 : la démo n'a aucun LN refusé chez Dorian ; on sème un refus dans le
    // monde jetable (state:ln, comme l'écrit le geste « ablehnen » du LN-Managements), puis
    // on montre le bandeau rouge et « Korrigieren & neu hochladen » (SakraLnBereich.jsx)
    s('abgelehnt', { p: D, tab: 'antr', neu: true, do: ['Leistungsnachweise', { js: LN_ABLEHNEN, warte: 2500 }, { scroll: '.kf-item:has(.kf-abl)' }] }, { sel: '.kf-item:has(.kf-abl)' },
      'Wird er abgelehnt, steht der Grund in Rot. Korrigiere genau diesen Punkt, und lade neu hoch.',
      'Reddedilirse nedeni kırmızıyla yazar. Tam o noktayı düzelt ve yeniden yükle.',
      { teile: [
          { id: 'grund', ab: 'Grund', abTr: 'nedeni', fokus: { sel: '.kf-abl', eng: true } },
          { id: 'neu', ab: 'Korrigiere', abTr: 'düzelt', fokus: { text: 'Korrigieren & neu hochladen', eng: true } },
        ] }),
    s('kanal', { p: D, tab: 'antr', do: ['Leistungsnachweise', { zu: 'Sakra-Kanal' }] }, 'Sakra-Kanal',
      'Im Sakra-Kanal tauschen sich alle Sakras und BÜPs aus, mit dem LN-Management und der Geschäftsführung.',
      'Sakra kanalında tüm Sakra’lar ve BÜP’ler haberleşir; LN yönetimi ve yönetimle birlikte.',
      { teile: [{ id: 'mitglieder', ab: 'LN-Management', abTr: 'LN', fokus: 'Mitglieder & Kontakt' }] }),
    merke(['Sakra gibt ab, sonst das Team', 'Lesbar hochladen', 'Ablehnung gezielt korrigieren'], ['Sakra teslim eder, yoksa ekip', 'Okunaklı yükle', 'Reddi tam düzelt'],
      'Das merkst du dir: der Sakra gibt ab, lesbar hochladen, und Ablehnungen gezielt korrigieren.',
      'Bunu unutma: Sakra teslim eder, okunaklı yükle, reddi tam düzelt.'),
  ] },

  // ------------------------------------------------------------------ 6
  { id: '06-checkliste', tab: 'heute', titel: { de: 'Checkliste und Unterschrift', tr: 'Kontrol listesi ve imza' }, szenen: [
    titel(6, ['Checkliste und', 'Unterschrift.'], ['Kontrol listesi', 've imza.'], 'Checkliste, Kontrolle und Dokumente: lesen und unterschreiben, direkt in der App.', 'Kontrol listesi, kontrol ve belgeler: uygulamada oku ve imzala.'),
    s('liste', { p: F, tab: 'heute', do: [{ zu: 'Zur Unterschrift' }] }, { sel: '[data-anker="sakra-mappe-zur-unterschrift"]' },
      'In deiner Mappe unter Heute stehen die Checkliste der Baustelle, die Kontrolle und die Dokumente zur Unterschrift.',
      'Bugün sekmesindeki dosyanda şantiyenin kontrol listesi, kontrol ve imzalanacak belgeler yer alır.',
      { teile: [{ id: 'checkliste', ab: 'Checkliste', abTr: 'kontrol', do: [{ zu: 'Checkliste' }], fokus: 'Checkliste' }] }),
    s('oeffnen', { p: F, tab: 'heute', neu: true, do: [{ zu: 'Zur Unterschrift' }, { sel: '[data-anker="sakra-mappe-zu-oeffnen"]' }] }, 'Unterschriften',
      'Öffne das Dokument. Oben siehst du, welche Unterschriften fehlen, und welche Zone deine ist.',
      'Belgeyi aç. Üstte hangi imzaların eksik olduğunu ve hangi alanın senin olduğunu görürsün.',
      { teile: [{ id: 'zone', ab: 'Zone', abTr: 'alanın', do: [{ zu: 'Sachlich richtig durch SAKRA' }], fokus: 'Sachlich richtig durch SAKRA' }] }),
    s('lesen', { p: F, tab: 'heute', neu: true, do: [{ zu: 'Zur Unterschrift' }, { sel: '[data-anker="sakra-mappe-zu-oeffnen"]' }] }, 'PDF ansehen',
      'Lies es ganz, als PDF, zum Download oder per WhatsApp. Stimmt eine Angabe nicht, tippst du auf «Angaben stimmen nicht».',
      'Belgeyi baştan sona oku: PDF olarak, indirerek ya da WhatsApp ile. Bir bilgi yanlışsa «Angaben stimmen nicht» düğmesine dokun.',
      { teile: [
          { id: 'whatsapp', ab: 'WhatsApp', abTr: 'WhatsApp', fokus: 'WhatsApp' },
          { id: 'stimmt', ab: 'Stimmt', abTr: 'Bir', fokus: 'Angaben stimmen nicht' },
        ] }),
    s('signieren', { p: F, tab: 'heute', neu: true, do: [{ zu: 'Zur Unterschrift' }, { sel: '[data-anker="sakra-mappe-zu-oeffnen"]' }] }, 'In der App unterschreiben',
      'Ist es deine Zone, tippst du auf «In der App unterschreiben», unterschreibst mit dem Finger, und speicherst. Die Unterschrift landet auf dem Original.',
      'Alan seninse «In der App unterschreiben» düğmesine dokun, parmağınla imzala ve kaydet. İmza orijinal belgeye işlenir.',
      { teile: [{ id: 'finger', ab: 'unterschreibst', abTr: 'parmağınla', do: ['In der App unterschreiben', { scroll: 'canvas' }, { zeichne: 'canvas' }], fokus: { sel: 'canvas' } }] }),
    s('kunde', { p: F, tab: 'heute', neu: true, do: [{ zu: 'Zur Unterschrift' }, { sel: '[data-anker="sakra-mappe-zu-oeffnen"]' }] }, 'unterschreiben lassen',
      'Als Sakra gibst du dein Handy dem Kunden: im Kundenmodus sieht er nur das Dokument und seine Zone, und unterschreibt. Zurück geht es nur mit deinem Passwort.',
      'Sakra olarak telefonunu müşteriye verirsin: müşteri modunda yalnızca belgeyi ve kendi alanını görür ve imzalar. Geri dönüş sadece senin şifrenle olur.',
      { teile: [{ id: 'modus', ab: 'Kundenmodus', abTr: 'müşteri', do: ['unterschreiben lassen'], fokus: null }] }),
    s('offline', { p: F, tab: 'heute', neu: true, do: [{ zu: 'Unterwegs' }] }, 'Unterwegs',
      'Kein Netz? Die Unterschrift wird auf dem Gerät gespeichert, und gesendet, sobald du wieder Empfang hast.',
      'İnternet yok mu? İmza cihazda saklanır ve bağlantı gelince gönderilir.'),
    merke(['Ganz lesen', 'Nur die eigene Zone', 'Kunde im Kundenmodus'], ['Baştan sona oku', 'Yalnızca kendi alanın', 'Müşteri modunda müşteri'],
      'Das merkst du dir: ganz lesen, nur in deiner Zone unterschreiben, und den Kunden im Kundenmodus unterschreiben lassen.',
      'Bunu unutma: baştan sona oku, yalnızca kendi alanında imzala, müşteriyi müşteri modunda imzalat.'),
  ] },

  // ------------------------------------------------------------------ 7
  { id: '07-sakra', tab: 'plan', titel: { de: 'Als Sakra', tr: 'Sakra olarak' }, szenen: [
    titel(7, ['Als', 'Sakra.'], ['Sakra', 'olarak.'], 'Bist du Sakra einer Schicht, hast du ein paar Aufgaben mehr.', 'Bir vardiyanın Sakra’sıysan birkaç ek görevin olur.'),
    s('du', { p: D, tab: 'plan', do: [{ zu: 'Du bist Sakra' }] }, 'Du bist Sakra',
      'Auf der Schichtkarte steht dann: Du bist Sakra dieser Schicht.',
      'Vardiya kartında şunu görürsün: bu vardiyanın Sakra’sı sensin.'),
    // 08.10, 15 h : le bloc « Team melden (Sakra) » ne naît que le jour même, sous le profil qui
    // EST Sakra ce jour-là (App.jsx, isToday && sak) : Fabian Nack, Kaiserslautern. Le clic sur
    // « anwesend » s écrit dans le monde de démo jetable et donne l image de « So stimmt … ».
    s('team', { p: F, tab: 'plan', neu: true, uhr: '2026-10-06T15:30:00', do: [{ scroll: '.mcard:has(.mc-team-meldung)' }] }, { sel: '.mc-team-meldung' },
      'Am Einsatztag meldest du dein Team: für jeden Kollegen anwesend oder abwesend. So stimmt die Abrechnung.',
      'Görev günü ekibini bildirirsin: her arkadaş için var ya da yok. Böylece hesaplama doğru olur.',
      { teile: [
          { id: 'knoepfe', ab: 'anwesend', abTr: 'var', fokus: { sel: '.mc-team-meldung .anw-btns', eng: true } },
          { id: 'abrechnung', ab: 'So', abTr: 'Böylece', do: [{ sel: '.mc-team-meldung .anw' }], fokus: { sel: '.mc-team-meldung' } },
        ] }),
    s('zeit', { p: D, tab: 'plan', do: [{ zu: 'Zeiterfassung' }] }, 'Zeiterfassung',
      'Oben im Plan siehst du die Zeiterfassung deines Teams, und schließt den Monat ab, wenn alles erfasst ist.',
      'Planın üstünde ekibinin saat kaydını görürsün; her şey girildiğinde ayı kapatırsın.',
      { teile: [
          { id: 'nachweis', ab: 'Teams', abTr: 'ekibinin', fokus: 'An den Nachweis' },
          { id: 'monat', ab: 'Monat', abTr: 'ayı', fokus: 'Monat abschließen' },
        ] }),
    s('ln', { p: D, tab: 'antr', do: ['Leistungsnachweise'] }, 'Leistungsnachweis hochladen',
      'Den Leistungsnachweis und die Unterschriften im Kundenmodus kennst du schon aus den Videos fünf und sechs.',
      'Hizmet belgesini ve müşteri modundaki imzaları beşinci ve altıncı videolardan zaten biliyorsun.'),
    merke(['Team melden', 'Zeiten des Teams', 'Leistungsnachweis abgeben'], ['Ekibi bildir', 'Ekibin saatleri', 'Hizmet belgesini teslim et'],
      'Das merkst du dir: Team melden, die Zeiten des Teams, und den Leistungsnachweis abgeben.',
      'Bunu unutma: ekibi bildir, ekibin saatlerine bak, hizmet belgesini teslim et.'),
  ] },

  // ------------------------------------------------------------------ 8
  { id: '08-kraftstoff', tab: 'antr', titel: { de: 'Kraftstoff und Tankbeleg', tr: 'Yakıt ve fiş' }, szenen: [
    titel(8, ['Kraftstoff und', 'Tankbeleg.'], ['Yakıt', 've fiş.'], 'Kraftstoff: anfragen, tanken, Beleg senden.', 'Yakıt: talep et, yakıt al, fişi gönder.'),
    s('woche', { p: D, tab: 'antr', do: ['Kraftstoff'] }, 'Meine Woche',
      'Unter Anträge, Kraftstoff, siehst du deine Woche: geschätzt, ausgezahlt, und was noch offen ist.',
      'Talepler, Kraftstoff bölümünde haftanı görürsün: tahmini, ödenen ve açık kalan.',
      { teile: [
          { id: 'schaetzung', ab: 'geschätzt', abTr: 'tahmini', fokus: { text: 'Schätzung', eng: true } },
          { id: 'ausgezahlt', ab: 'ausgezahlt', abTr: 'ödenen', fokus: { text: 'Ausgezahlt', eng: true } },
          { id: 'rest', ab: 'offen', abTr: 'açık', fokus: { text: 'Rest', eng: true } },
        ] }),
    s('neu', { p: D, tab: 'antr', do: ['Kraftstoff', 'Neue Anfrage'] }, 'Wofür brauchst du Kraftstoff',
      'Für eine neue Anfrage wählst du die Schicht, Start und Ziel, das Fahrzeug, und ob hin und zurück. Die App rechnet Kilometer und Betrag.',
      'Yeni bir talep için vardiyayı, başlangıcı ve hedefi, aracı ve gidiş dönüş olup olmadığını seçersin. Uygulama kilometreyi ve tutarı hesaplar.',
      { teile: [
          { id: 'schicht', ab: 'Schicht', abTr: 'vardiyayı', do: ['Schicht'], fokus: null },
          { id: 'start', ab: 'Start', abTr: 'başlangıcı', do: ['Bf Bruchsal', 'Weiter'], fokus: null },
          // 08.10, 15 h 05 : l étape Fahrzeug, calée sur le mot (Start, Umwege, puis Fahrzeug)
          { id: 'fahrzeug', ab: 'Fahrzeug', abTr: 'aracı', do: ['Weiter', 'Weiter'], fokus: null },
        ] }),
    // 08.10, 14 h 55 : .kf-liste défile à l intérieur (max-height 506 px) ; la page mesurait et
    // photographiait un autre défilement. Pour le film, la liste s ouvre en entier.
    s('beleg', { p: D, tab: 'antr', neu: true, do: ['Kraftstoff', { css: '.kf-liste{max-height:none!important;overflow:visible!important}' }, { scroll: '.kf-beleg' }] }, { sel: '.kf-beleg' },
      'Nach dem Tanken fügst du das Foto vom Beleg hinzu, mit Kilometerstand und Betrag, und sendest.',
      'Yakıt aldıktan sonra fişin fotoğrafını, kilometreyle ve tutarla ekler ve gönderirsin.',
      { teile: [
          { id: 'foto', ab: 'Foto', abTr: 'fotoğrafını', fokus: { text: 'Beleg oder PDF hinzufügen', eng: true } },
          { id: 'km', ab: 'Kilometerstand', abTr: 'kilometreyle', fokus: { sel: '.kf-beleg input[placeholder*="km"]', eng: true } },
          { id: 'senden', ab: 'sendest', abTr: 'gönderirsin', fokus: { text: 'Beleg senden', eng: true } },
        ] }),
    s('konto', { p: D, tab: 'antr', neu: true, do: ['Kraftstoff', { css: '.kf-liste{max-height:none!important;overflow:visible!important}' }, { zu: 'Mein Kraftstoff-Konto' }] }, 'Mein Kraftstoff-Konto',
      'Dein Kraftstoff-Konto zeigt jede Differenz, und Rückfragen beantwortest du direkt im Verlauf.',
      'Yakıt hesabın her farkı gösterir; soruları doğrudan geçmişte cevaplarsın.',
      // 08.10, 15 h 05 : la Rückfrage du Kraftstoff dans le fil « Nachrichten zum Tankbeleg »
      { teile: [{ id: 'rueckfrage', ab: 'Rückfragen', abTr: 'soruları', do: [{ scroll: '.kf-beleg' }, { zu: 'Nachrichten zum Tankbeleg' }], fokus: { text: 'der Tankbeleg zur Materialfahrt Wörth fehlt noch — kannst du ihn hochladen', eng: true } }] }),
    merke(['Erst anfragen', 'Beleg mit Betrag', 'Konto prüfen'], ['Önce talep et', 'Tutarlı fiş', 'Hesabı kontrol et'],
      'Das merkst du dir: erst anfragen, dann den Beleg mit Betrag, und dein Konto prüfen.',
      'Bunu unutma: önce talep et, sonra tutarıyla fişi gönder, hesabını kontrol et.'),
  ] },

  // ------------------------------------------------------------------ 9
  { id: '09-material', tab: 'material', titel: { de: 'Material', tr: 'Malzeme' }, szenen: [
    titel(9, ['Dein', 'Material.'], ['Senin', 'malzemen.'], 'Material: alles im Blick, alles sauber zurück.', 'Malzeme: her şey gözünün önünde, her şey düzgün iade.'),
    s('start', { p: D, tab: 'material' }, 'QR-Code scannen',
      'Unter Material tippst du auf «QR-Code scannen», beim Mitnehmen wie beim Zurückbringen. Darunter siehst du offene Positionen, Teile bei dir und Baustellen.',
      'Malzeme sekmesinde alırken de iade ederken de «QR-Code scannen» düğmesine dokunursun. Altında açık kalemleri, sendeki parçaları ve şantiyeleri görürsün.',
      { teile: [{ id: 'zahlen', ab: 'Darunter', abTr: 'Altında', fokus: 'Teile bei dir' }] }),
    // 08.10, 15 h 20 (09 refusée) : la démo n'a aucune remise « am Einsatzort » ouverte pour
    // Dorian ; on en sème une dans le monde jetable (le geste du Lager, bewegungBuchen, depot),
    // on tape son code dans « Material scannen », puis on montre la carte de la Übergabe.
    s('uebergabe', { p: D, tab: 'material', neu: true, do: [{ js: MAT_SAEN, warte: 2500 }, 'QR-Code scannen'] }, { sel: '.modal' },
      'Bekommst du Material auf der Baustelle, scannst du den Code oder gibst ihn ein, und bestätigst die Übergabe: mit Zustand, ganz, teilweise, oder gar nicht.',
      'Şantiyede malzeme alırsan kodu okutur ya da yazarsın ve teslimi onaylarsın: durumuyla birlikte, tamamen, kısmen ya da hiç.',
      { teile: [
          { id: 'code', ab: 'gibst', abTr: 'yazarsın', do: [{ js: CODE_TIPPEN, warte: 700 }], fokus: { sel: '.modal input', eng: true } },
          { id: 'bestaetigen', ab: 'bestätigst', abTr: 'onaylarsın', do: [{ sel: '.modal .m-x' }, { scroll: '.ma-mat-card:has(.ma-mat-handover-info)' }], fokus: { sel: '.ma-mat-card:has(.ma-mat-handover-info)' } },
        ] }),
    s('bei-mir', { p: D, tab: 'material', do: [{ zu: 'Noch bei mir' }] }, 'Noch bei mir',
      'Unter «Noch bei mir» steht alles, was du gerade hast, mit dem QR-Code jedes Teils.',
      '«Noch bei mir» bölümünde şu anda sende olan her şey, her parçanın QR koduyla yazar.',
      { teile: [{ id: 'qr', ab: 'QR-Code', abTr: 'QR', fokus: { text: 'Material-QR-Code', eng: true } }] }),
    // 08.10, 15 h 20 (09 refusée) : une remise directe semée chez Dorian donne une carte avec
    // « Ins Lager zurückbringen » ; puis la feuille de retour (Foto, Zustand) ; puis « Rückgabe wird geprüft »
    s('zurueck', { p: D, tab: 'material', neu: true, do: [{ js: MAT_SAEN, warte: 2500 }, { zu: 'Ins Lager zurückbringen' }] }, { text: 'Ins Lager zurückbringen', eng: true },
      'Zum Zurückbringen tippst du auf «Ins Lager zurückbringen», machst ein Foto, und gibst den Zustand an. Bis das Lager prüft, steht «Rückgabe wird geprüft».',
      'İade için «Ins Lager zurückbringen» düğmesine dokun, fotoğraf çek ve durumunu belirt. Depo kontrol edene kadar «Rückgabe wird geprüft» yazar.',
      { teile: [
          { id: 'blatt', ab: 'machst', abTr: 'fotoğraf', do: ['Ins Lager zurückbringen', 'Zurückbringen (ins Lager)'], fokus: { sel: '.modal' } },
          { id: 'geprueft', ab: 'Bis', abTr: 'Depo', do: [{ sel: '.modal .m-x' }, { zu: 'Rückgabe wird geprüft' }], fokus: { text: 'Rückgabe wird geprüft', eng: true } },
        ] }),
    s('verlauf', { p: D, tab: 'material', do: [{ zu: 'Mein Verlauf' }] }, 'Mein Verlauf',
      'Und «Mein Verlauf» zeigt alles, was du je mitgenommen und zurückgebracht hast.',
      '«Mein Verlauf» da bugüne kadar aldığın ve iade ettiğin her şeyi gösterir.',
      {}),
    merke(['QR beim Mitnehmen', 'Übergabe bestätigen', 'Rückgabe mit Foto'], ['Alırken QR', 'Teslimi onayla', 'Fotoğraflı iade'],
      'Das merkst du dir: QR beim Mitnehmen, die Übergabe bestätigen, und die Rückgabe mit Foto.',
      'Bunu unutma: alırken QR, teslimi onayla, iadeyi fotoğrafla yap.'),
  ] },

  // ------------------------------------------------------------------ 10
  { id: '10-antraege', tab: 'antr', titel: { de: 'Anträge', tr: 'Talepler' }, szenen: [
    titel(10, ['Deine', 'Anträge.'], ['Senin', 'taleplerin.'], 'Anträge: alles, was du beantragen oder melden willst.', 'Talepler: talep etmek veya bildirmek istediğin her şey.'),
    s('uebersicht', { p: T, tab: 'antr' }, { sel: '.antr-btns' },
      'Unter Anträge findest du alles auf einen Blick: Urlaub, Krankmeldung, Gespräch, Schicht-Tausch, Vorschuss, Check-in und mehr.',
      'Talepler sekmesinde her şeyi bir bakışta bulursun: izin, hastalık bildirimi, görüşme, vardiya değişimi, avans, Check-in ve fazlası.',
      { teile: [
          { id: 'urlaub', ab: 'Urlaub', abTr: 'izin', fokus: { sel: '[data-anker="ma-antrag-urlaub"]' } },
          { id: 'krank', ab: 'Krankmeldung', abTr: 'hastalık', fokus: { sel: '[data-testid="antrag-krank"]' } },
          { id: 'gespraech', ab: 'Gespräch', abTr: 'görüşme', fokus: { sel: '[data-testid="antrag-gespraech"]' } },
          { id: 'tausch', ab: 'Schicht-Tausch', abTr: 'vardiya', fokus: 'Schicht-Tausch' },
          { id: 'vorschuss', ab: 'Vorschuss', abTr: 'avans', fokus: 'Vorschuss' },
          { id: 'checkin', ab: 'Check-in', abTr: 'Check-in', fokus: { sel: '.antr-checkin' } },
          { id: 'mehr', ab: 'mehr', abTr: 'fazlası', fokus: { sel: '.antr-btns' } },
        ] }),
    s('urlaub', { p: T, tab: 'antr', do: ['Urlaub'] }, { sel: '.modal' },
      'Urlaub: Art, von, bis, eine Anmerkung, senden. Das offizielle Formular kannst du auch herunterladen.',
      'İzin: tür, başlangıç, bitiş, bir not, gönder. Resmi formu da indirebilirsin.',
      { teile: [
          { id: 'art', ab: 'Art', abTr: 'tür', fokus: { sel: '.modal .jw-knopf, .modal select' } },
          { id: 'von', ab: 'von', abTr: 'başlangıç', fokus: { sel: '.modal input', alle: true } },
          { id: 'senden', ab: 'senden', abTr: 'gönder', fokus: 'Senden' },
          { id: 'formular', ab: 'Formular', abTr: 'Resmi', fokus: 'Urlaubsantrag-Formular' },
        ] }),
    s('krank', { p: T, tab: 'antr', do: ['Krankmeldung'] }, { sel: '.modal' },
      'Krank? Trag ein, ab wann und bis wann, und füge die AU-Bescheinigung hinzu, gleich oder später. Ruf zusätzlich die Einsatzleitung an.',
      'Hasta mısın? Hangi tarihten hangi tarihe kadar olduğunu yaz ve doktor raporunu hemen ya da sonra ekle. Ayrıca Einsatzleitung’u ara.',
      { teile: [
          { id: 'von', ab: 'Trag', abTr: 'Hangi', fokus: { sel: '.modal input', alle: true } },
          { id: 'au', ab: 'AU-Bescheinigung', abTr: 'doktor', fokus: 'Foto / PDF auswählen' },
          { id: 'anruf', ab: 'Ruf', abTr: 'Ayrıca', fokus: { sel: '.modal .hint, .modal small, .modal p' } },
        ] }),
    s('tausch', { p: T, tab: 'antr', do: ['Schicht-Tausch'] }, 'Tausch mit',
      'Beim Schicht-Tausch wählst du Schicht und Kollegen. Zuerst sagt dein Kollege zu, dann entscheidet die Einsatzleitung.',
      'Vardiya değişiminde vardiyayı ve arkadaşını seçersin. Önce arkadaşın kabul eder, sonra Einsatzleitung karar verir.',
      { teile: [{ id: 'senden', ab: 'entscheidet', abTr: 'karar', fokus: 'Antrag senden' }] }),
    s('vorschuss', { p: T, tab: 'antr', do: ['Vorschuss'] }, { text: 'Betrag *', eng: true },
      'Einen Vorschuss beantragst du mit Betrag und Grund. Für ein Gespräch oder alles andere gibt es «Gespräch» und «Sonstiger Antrag».',
      'Avansı tutar ve nedenle istersin. Görüşme veya başka her şey için «Gespräch» ve «Sonstiger Antrag» var.',
      { teile: [
          { id: 'grund', ab: 'Grund', abTr: 'nedenle', fokus: 'Grund / Wunsch' },
          { id: 'sonstige', ab: 'Für', abTr: 'Görüşme', do: ['Zurück'], fokus: { sel: '[data-testid="antrag-gespraech"], [data-testid="antrag-sonstige"]', alle: true } },
        ] }),
    s('checkin', { p: T, tab: 'antr', do: ['Check-in'] }, 'Ich bin vor Ort',
      'Auf der Baustelle angekommen? «Ich bin vor Ort»: so weiß die Einsatzleitung Bescheid.',
      'Şantiyeye vardın mı? «Ich bin vor Ort»: böylece Einsatzleitung haberdar olur.'),
    s('status', { p: T, tab: 'antr', neu: true, do: [{ js: ANTR_SAEN, warte: 1200 }, { sel: '[data-anker="ma-tab-heute"]' }, { sel: '[data-anker="ma-tab-antr"]' }, { warte: 1500 }, { scroll: '[data-testid="antr-meine"]' }] }, { sel: '[data-testid="antr-meine"]' },
      'Unten siehst du den Stand jedes Antrags: eingereicht, genehmigt, abgelehnt mit Grund, oder eine Rückfrage, die du beantwortest.',
      'Altta her talebin durumunu görürsün: gönderildi, onaylandı, gerekçeyle reddedildi ya da cevaplaman gereken bir soru.',
      { teile: [
          { id: 'eingereicht', ab: 'eingereicht', abTr: 'gönderildi', fokus: { sel: '[data-testid="antr-meine"] .antr-item:has(.st-chip.eingereicht)', eng: true } },
          { id: 'genehmigt', ab: 'genehmigt', abTr: 'onaylandı', fokus: { sel: '[data-testid="antr-meine"] .antr-item:has(.st-chip.genehmigt)', eng: true } },
          { id: 'abgelehnt', ab: 'abgelehnt', abTr: 'gerekçeyle', fokus: { sel: '[data-testid="antr-meine"] .antr-item:has(.st-chip.abgelehnt)', eng: true } },
          { id: 'rueckfrage', ab: 'Rückfrage', abTr: 'cevaplaman', fokus: { sel: '[data-testid="antr-meine"] .antr-item:has(.st-chip.rueckfrage)', eng: true } },
        ] }),
    merke(['Richtiger Antrag', 'Krank: melden und anrufen', 'Status lesen'], ['Doğru talep', 'Hasta: bildir ve ara', 'Durumu oku'],
      'Das merkst du dir: der richtige Antrag, krank melden und anrufen, und den Status lesen.',
      'Bunu unutma: doğru talep, hastaysan bildir ve ara, durumu oku.'),
  ] },

  // ------------------------------------------------------------------ 11
  { id: '11-stunden', tab: 'stunden', titel: { de: 'Stunden und Urlaub', tr: 'Saatler ve izin' }, szenen: [
    titel(11, ['Stunden und', 'Urlaub.'], ['Saatler', 've izin.'], 'Deine Stunden und dein Urlaub, jederzeit im Blick.', 'Saatlerin ve iznin, her zaman gözünün önünde.'),
    s('netto', { p: D, tab: 'stunden' }, { sel: '[data-anker="ma-stunden-kopf"]' },
      'Unter Stunden siehst du deine Netto-Arbeitsstunden, ohne Pausen, nach Tag, Woche oder Monat.',
      'Saatler sekmesinde molalar hariç net çalışma saatlerini gün, hafta veya aya göre görürsün.',
      { teile: [
          { id: 'tag', ab: 'Tag', abTr: 'gün', do: ['Tag'], fokus: { sel: '[data-anker="ma-stunden-kopf"]' } },
          { id: 'woche', ab: 'Woche', abTr: 'hafta', do: ['Woche'], fokus: { sel: '[data-anker="ma-stunden-kopf"]' } },
          { id: 'monat', ab: 'Monat', abTr: 'aya', do: ['Monat'], fokus: { sel: '[data-anker="ma-stunden-kopf"]' } },
        ] }),
    s('verlauf', { p: D, tab: 'stunden', do: [{ zu: 'Verlauf' }] }, 'Verlauf',
      'Im Verlauf vergleichst du jede Woche mit deinen Einsätzen, und darunter siehst du die Netto-Stunden je Woche.',
      'Geçmişte her haftayı görevlerinle karşılaştırırsın; altında haftalık net saatleri görürsün.',
      { teile: [
          { id: 'kw', ab: 'Woche', abTr: 'haftayı', fokus: { text: 'KW 41', eng: true } },
          { id: 'jewoche', ab: 'darunter', abTr: 'altında', do: [{ zu: 'Netto-Stunden je Woche' }], fokus: 'Netto-Stunden je Woche' },
        ] }),
    s('urlaub', { p: D, tab: 'stunden', do: [{ zu: 'Urlaub & Stundenkonto' }] }, 'Urlaub & Stundenkonto',
      'Darunter dein Urlaub: Anspruch, genommen, und was dir noch bleibt. Dazu dein Stundenkonto.',
      'Altında iznin: hakkın, kullandığın ve kalan izin. Bir de saat hesabın.',
      { teile: [
          { id: 'anspruch', ab: 'Anspruch', abTr: 'hakkın', fokus: { text: 'Urlaubsanspruch', eng: true } },
          { id: 'genommen', ab: 'genommen', abTr: 'kullandığın', fokus: { text: 'Genommen 20', eng: true } },
          { id: 'rest', ab: 'bleibt', abTr: 'kalan', fokus: { text: 'Resturlaub verfügbar', eng: true } },
          { id: 'konto', ab: 'Stundenkonto', abTr: 'saat', fokus: { text: 'Stundenkonto —', eng: true } },
        ] }),
    merke(['Netto-Stunden', 'Woche vergleichen', 'Resturlaub kennen'], ['Net saatler', 'Haftayı karşılaştır', 'Kalan izni bil'],
      'Das merkst du dir: Netto-Stunden, Wochen vergleichen, und deinen Resturlaub kennen.',
      'Bunu unutma: net saatler, haftaları karşılaştır, kalan iznini bil.'),
  ] },

  // ------------------------------------------------------------------ 12
  { id: '12-chat', tab: 'chat', titel: { de: 'Chat und Schwarzes Brett', tr: 'Sohbet ve duyuru panosu' }, szenen: [
    titel(12, ['Chat und', 'Schwarzes Brett.'], ['Sohbet ve', 'duyuru panosu.'], 'Chat: dein Team und das Büro, direkt erreichbar.', 'Sohbet: ekibine ve ofise doğrudan ulaş.'),
    s('brett', { p: T, tab: 'chat', do: [{ zu: 'Schwarzes Brett' }] }, 'Schwarzes Brett',
      'Am Schwarzen Brett stehen die Mitteilungen der Firma. Nach dem Lesen tippst du auf «gelesen & verstanden».',
      'Duyuru panosunda şirketin duyuruları yer alır. Okuduktan sonra «gelesen & verstanden» düğmesine dokun.',
      { teile: [{ id: 'gelesen', ab: 'Nach', abTr: 'Okuduktan', fokus: 'gelesen & verstanden' }] }),
    // 08.10, 15 h 35 (12 refusée) : le fil de l'équipe OUVERT avec un message, puis le chat
    // privé avec un collègue, puis le trombone « Foto / Datei anhängen » ; le message part dans
    // le monde de démo jetable
    s('team', { p: T, tab: 'chat', neu: true, do: ['Schichten', { sel: '.chat-schicht-karte' }, { tippe: 'textarea.chat-ta', text: 'Bin um 21:30 am Treffpunkt BÜ km 4,2. Bringe die Absperrung mit.' }, { sel: '.chat-send-row .sendbtn' }, { warte: 900 }, { scroll: '.chat-fil-head' }] }, { sel: '.bubbles' },
      'Unter Schichten schreibst du deinem Team auf der Baustelle, auch privat an einen Kollegen, mit Fotos und Dateien.',
      'Vardiyalar bölümünde şantiyedeki ekibine yazarsın; bir arkadaşına özel olarak da, fotoğraf ve dosyalarla.',
      { teile: [
          { id: 'privat', ab: 'privat', abTr: 'özel', do: [{ sel: '.chat-team-pill' }, { warte: 900 }, { scroll: '.chat-fil-head' }], fokus: { sel: '.chat-fil-head' } },
          { id: 'anhang', ab: 'Fotos', abTr: 'fotoğraf', fokus: { sel: 'button[title="Foto / Datei anhängen"]', eng: true } },
        ] }),
    s('abteilung', { p: T, tab: 'chat', do: [{ zu: 'An eine Abteilung schreiben' }] }, 'An eine Abteilung schreiben',
      'Mit «An eine Abteilung schreiben» erreichst du direkt die Einsatzleitung, die Lohnbuchhaltung, den Kraftstoff oder das Material.',
      '«An eine Abteilung schreiben» ile doğrudan Einsatzleitung’a, bordroya, yakıta veya malzemeye ulaşırsın.',
      { teile: [
          { id: 'einsatzleitung', ab: 'Einsatzleitung', abTr: 'Einsatzleitung', fokus: 'Einsatzleitung' },
          { id: 'lohn', ab: 'Lohnbuchhaltung', abTr: 'bordroya', fokus: 'Lohnbuchhaltung' },
          { id: 'kraftstoff', ab: 'Kraftstoff', abTr: 'yakıta', fokus: 'Kraftstoff' },
          { id: 'material', ab: 'Material', abTr: 'malzemeye', fokus: 'Materialwirtschaft' },
        ] }),
    s('dispo', { p: T, tab: 'chat', do: ['Disposition'] }, 'Disposition',
      'Unter Disposition wählst du das Thema, und schreibst. Eine Nachricht kannst du dreißig Minuten lang ändern oder löschen.',
      'Disposition bölümünde konuyu seçip yazarsın. Bir mesajı otuz dakika boyunca değiştirebilir veya silebilirsin.',
      { teile: [
          // 08.10, 15 h 35 (12 refusée) : le sélecteur de thème ouvert, puis le champ, puis le
          // message envoyé avec ✎ et 🗑 sur la bulle (30 minutes)
          { id: 'thema', ab: 'wählst', abTr: 'konuyu', do: [{ scroll: '.chat-input' }, { sel: '.chat-send-row .jw-knopf' }], fokus: { sel: '.jw-blatt' } },
          { id: 'schreiben', ab: 'schreibst', abTr: 'yazarsın', do: [{ sel: '.jw-blatt .jw-zeile' }, { tippe: 'textarea.chat-ta', text: 'Bin um 6 Uhr am Treffpunkt.', textTr: 'Saat 6’da buluşma yerindeyim.' }, { scroll: '.chat-input' }], fokus: { sel: '.chat-input' } },
          { id: 'aendern', ab: 'dreißig', abTr: 'otuz', do: [{ sel: '.chat-send-row .sendbtn' }, { warte: 900 }], fokus: { sel: '.bubbles .msg-editbar', eng: true } },
        ] }),
    merke(['Lesen und bestätigen', 'Team auf der Baustelle', 'Die richtige Abteilung'], ['Oku ve onayla', 'Şantiyedeki ekip', 'Doğru birim'],
      'Das merkst du dir: Mitteilungen lesen und bestätigen, dein Team, und die richtige Abteilung.',
      'Bunu unutma: duyuruları oku ve onayla, ekibin, doğru birim.'),
  ] },

  // ------------------------------------------------------------------ 13
  { id: '13-profil', tab: 'profil', titel: { de: 'Dein Profil', tr: 'Profilin' }, szenen: [
    titel(13, ['Dein', 'Profil.'], ['Senin', 'profilin.'], 'Dein Profil: deine Daten, deine Einstellungen, deine Unterlagen.', 'Profilin: bilgilerin, ayarların, belgelerin.'),
    s('foto', { p: T, tab: 'profil', do: [{ zu: 'Profilfoto' }] }, 'Profilfoto',
      'Lade ein Foto hoch: so erkennen dich deine Kollegen im Team-Chat.',
      'Bir fotoğraf yükle: böylece arkadaşların seni ekip sohbetinde tanır.',
      { teile: [{ id: 'aendern', ab: 'erkennen', abTr: 'böylece', fokus: { text: 'Foto ändern', eng: true } }] }),
    s('lohn', { p: T, tab: 'profil', do: [{ zu: 'Meine Lohnabrechnungen' }] }, 'Meine Lohnabrechnungen',
      'Deine Lohnabrechnungen lädst du hier herunter, sobald sie bereitstehen.',
      'Bordrolarını hazır olduklarında buradan indirirsin.'),
    s('daten', { p: T, tab: 'profil', do: [{ zu: 'Meine Daten' }] }, 'Meine Daten',
      'Unter «Meine Daten» pflegst du Adresse und Telefon. Die Adresse ist auch der Startpunkt für den Kraftstoff.',
      '«Meine Daten» bölümünde adresini ve telefonunu güncellersin. Adres, yakıt için başlangıç noktasıdır.',
      { teile: [
          { id: 'adresse', ab: 'Adresse', abTr: 'adresini', fokus: { text: 'Startpunkt / Adresse', eng: true } },
          { id: 'telefon', ab: 'Telefon', abTr: 'telefonunu', fokus: { text: 'Telefon', eng: true } },
        ] }),
    s('nachweise', { p: T, tab: 'profil', do: [{ zu: 'Meine Nachweise' }] }, 'Meine Nachweise',
      'Deine Nachweise, zum Beispiel den Sehtest, trägst du mit Ablaufdatum ein. Die Disposition wird dreißig Tage vorher gewarnt.',
      'Göz testi gibi belgelerini son geçerlilik tarihiyle eklersin. Disposition otuz gün önce uyarılır.',
      { teile: [
          { id: 'datum', ab: 'Ablaufdatum', abTr: 'tarihiyle', fokus: { text: 'Datum wählen', eng: true } },
          { id: 'warnung', ab: 'Disposition', abTr: 'Disposition', fokus: { text: 'Mit Ablaufdatum hinterlegen — die Disposition wird 30 Tage vor Ablauf', eng: true } },
        ] }),
    s('anzeige', { p: T, tab: 'profil', do: [{ zu: 'Anzeige' }] }, 'Hell oder dunkel',
      'Unter Anzeige wählst du hell oder dunkel, die Schriftgröße und die Schriftart.',
      'Görünüm bölümünde açık veya koyu temayı, yazı boyutunu ve yazı tipini seçersin.',
      { teile: [
          { id: 'dunkel', ab: 'dunkel', abTr: 'koyu', do: ['Auf dunkel umschalten', { zu: 'Anzeige' }], fokus: 'Hell oder dunkel' },
          { id: 'groesse', ab: 'Schriftgröße', abTr: 'yazı', do: ['Auf hell umschalten', { zu: 'Hell oder dunkel' }], fokus: { sel: '.fs-grp', eng: true } },
          { id: 'art', ab: 'Schriftart', abTr: 'tipini', fokus: { text: 'Schriftart', eng: true } },
        ] }),
    s('verfuegbar', { p: T, tab: 'profil', do: [{ zu: 'Meine Verfügbarkeit' }] }, { sel: '[data-anker="ma-verfuegbarkeit"]' },
      'Unter «Meine Verfügbarkeit» zeigst du für drei Wochen, wann du kannst, wann du gern mehr arbeitest, und wann nicht. Ein Tipp wechselt.',
      '«Meine Verfügbarkeit» bölümünde üç hafta için ne zaman müsait olduğunu, ne zaman fazla çalışmak istediğini ve ne zaman olmadığını gösterirsin. Tek dokunuş değiştirir.',
      { teile: [{ id: 'tipp', ab: 'Ein', abTr: 'Tek', do: [{ sel: '[data-anker="ma-verfuegbarkeit"] button' }], fokus: { sel: '[data-anker="ma-verfuegbarkeit"]' } }] }),
    s('push', { p: T, tab: 'profil', do: [{ zu: 'Benachrichtigungen' }] }, 'Benachrichtigungen',
      'Schalte die Benachrichtigungen ein: dein Handy sagt dir, wenn sich dein Plan ändert.',
      'Bildirimleri aç: planın değiştiğinde telefonun sana haber verir.',
      { teile: [{ id: 'knopf', ab: 'Handy', abTr: 'telefonun', fokus: 'Benachrichtigungen aktivieren' }] }),
    s('passwort', { p: T, tab: 'profil', do: [{ zu: 'Passwort ändern' }] }, 'Passwort ändern',
      'Und hier änderst du dein Passwort. Gib es niemals weiter.',
      'Şifreni de buradan değiştirirsin. Onu asla kimseyle paylaşma.',
      { teile: [{ id: 'felder', ab: 'Gib', abTr: 'Onu', fokus: 'Passwort speichern' }] }),
    merke(['Daten aktuell halten', 'Nachweise mit Datum', 'Passwort nur für dich'], ['Bilgileri güncel tut', 'Tarihli belgeler', 'Şifre yalnızca sende'],
      'Das merkst du dir: Daten aktuell halten, Nachweise mit Datum, und dein Passwort nur für dich.',
      'Bunu unutma: bilgilerini güncel tut, belgeleri tarihiyle ekle, şifren yalnızca sende kalsın.'),
  ] },

  // ------------------------------------------------------------------ 14
  { id: '14-unterwegs', tab: 'profil', titel: { de: 'Fahrzeug, Unterkunft, Fahrgemeinschaft', tr: 'Araç, konaklama, ortak yolculuk' }, szenen: [
    titel(14, ['Unterwegs', 'zur Arbeit.'], ['İşe', 'yolculuk.'], 'Fahrzeug, Unterkunft und Fahrgemeinschaft.', 'Araç, konaklama ve ortak yolculuk.'),
    s('fahrzeug', { p: D, tab: 'profil', do: [{ zu: 'Mein Fahrzeug' }] }, 'Mein Fahrzeug',
      'Fährst du einen Firmenwagen, steht er unter «Mein Fahrzeug». Übernahme und Rückgabe gehen mit Protokoll und Unterschrift auf dem Handy.',
      'Şirket aracı kullanıyorsan «Mein Fahrzeug» bölümünde görünür. Teslim alma ve iade, tutanak ve telefonda imzayla yapılır.',
      { teile: [
          { id: 'wagen', ab: 'steht', abTr: 'bölümünde', fokus: { text: 'VW Caddy', eng: true } },
          { id: 'protokoll', ab: 'Protokoll', abTr: 'tutanak', fokus: 'Rückgabe / Protokoll' },
        ] }),
    s('panne', { p: D, tab: 'profil', do: [{ zu: 'Mein Fahrzeug' }] }, 'Panne melden',
      'Eine Panne meldest du mit einem Tipp. Brauchst du ein Fahrzeug, fragst du es hier an.',
      'Arızayı tek dokunuşla bildirirsin. Araca ihtiyacın varsa buradan talep edersin.',
      { teile: [{ id: 'anfragen', ab: 'Brauchst', abTr: 'Araca', fokus: 'Fahrzeug anfragen' }] }),
    s('unterkunft', { p: M, tab: 'profil', do: [{ zu: 'Meine Unterkunft' }] }, 'Meine Unterkunft',
      'Arbeitest du weit weg, findest du unter «Meine Unterkunft» Adresse, Zeitraum und Kontakt, und meldest dort ein Problem.',
      'Uzakta çalışıyorsan «Meine Unterkunft» bölümünde adres, dönem ve irtibat kişisini bulursun; bir sorunu oradan bildirirsin.',
      { teile: [
          { id: 'adresse', ab: 'Adresse', abTr: 'adres', fokus: { text: 'Bahnhofstr. 12', eng: true } },
          { id: 'problem', ab: 'meldest', abTr: 'sorunu', fokus: { text: 'Problem melden', eng: true } },
        ] }),
    // 08.10, 15 h 45 (14 refusée) : ni Milan ni Dorian n'ont de Fahrgemeinschaft À VENIR dans la
    // démo (le semis porte sur des jours passés de la semaine). On en sème une pour demain dans le
    // monde jetable, par le geste de la Disposition (bestaetigen) : Dorian conduit, Milan monte.
    s('fahrgemeinschaft', { p: M, tab: 'profil', neu: true, do: [{ js: FG_SAEN, warte: 1800 }, { css: '.macontent{padding-bottom:700px!important}' }, { scroll: '.sec:has(.kf-item.blau .tp-zeile)' }] }, { sel: '.kf-item.blau:has(.tp-zeile)' },
      'Unter «Meine Fahrgemeinschaft» siehst du Abfahrt, Treffpunkt, Fahrer und Mitfahrer. Du sagst zu, oder ab, mit Grund.',
      '«Meine Fahrgemeinschaft» bölümünde kalkışı, buluşma yerini, sürücüyü ve yolcuları görürsün. Katılır ya da gerekçeyle vazgeçersin.',
      { teile: [
          { id: 'knoepfe', ab: 'sagst', abTr: 'Katılır', fokus: { sel: '.kf-item.blau:has(.tp-zeile) .kf-lt-akt', eng: true } },
          { id: 'grund', ab: 'Grund', abTr: 'gerekçeyle', do: ['Kann nicht mitfahren'], fokus: { sel: '.modal' } },
        ] }),
    merke(['Protokoll mit Unterschrift', 'Panne sofort melden', 'Fahrgemeinschaft zusagen'], ['İmzalı tutanak', 'Arızayı hemen bildir', 'Ortak yolculuğa katıl'],
      'Das merkst du dir: Protokoll mit Unterschrift, Pannen sofort melden, und die Fahrgemeinschaft zusagen.',
      'Bunu unutma: imzalı tutanak, arızayı hemen bildir, ortak yolculuğa katıl.'),
  ] },

  // ------------------------------------------------------------------ 15
  { id: '15-helfer', tab: null, titel: { de: 'Glocke, Suche, Notfall', tr: 'Zil, arama, acil durum' }, szenen: [
    titel(15, ['Deine', 'Helfer.'], ['Senin', 'yardımcıların.'], 'Zum Schluss: deine Helfer in der App.', 'Son olarak: uygulamadaki yardımcıların.'),
    s('glocke', { p: D, tab: 'plan' }, { sel: '[data-anker="schale-glocke-knopf"], .nbell-wrap button' },
      'Die Glocke zeigt dir alles Neue. Eine geänderte Schicht bestätigst du direkt dort.',
      'Zil sana tüm yenilikleri gösterir. Değişen bir vardiyayı doğrudan orada onaylarsın.',
      { teile: [
          { id: 'offen', ab: 'alles', abTr: 'tüm', do: [{ sel: '[data-anker="schale-glocke-knopf"], .nbell-wrap button' }], fokus: { sel: '[data-anker="schale-glocke-panel"]' } },
          { id: 'neu', ab: 'geänderte', abTr: 'Değişen', fokus: 'bestätigen' },
        ] }),
    // 08.10, 14 h 20 : la loupe ne trouve que les Schichten CONFIRMÉES (MaSearch.jsx, wirk.zaehlt) ;
    // Timon n en a aucune, d où « Nichts gefunden ». Dorian a Kaiserslautern Hbf confirmé.
    s('suche', { p: D, tab: 'plan' }, { sel: '.mahead-r button.iconbtn:not([data-anker])' },
      'Mit der Lupe findest du jede Baustelle, jedes Material und jeden Antrag.',
      'Büyüteçle her şantiyeyi, her malzemeyi ve her talebi bulursun.',
      { teile: [{ id: 'feld', ab: 'findest', abTr: 'her', do: [{ sel: '.mahead-r button.iconbtn:not([data-anker])' }, { tippe: 'input[type=search], .modal input', text: 'Kaiserslautern', textTr: 'Kaiserslautern' }], fokus: { sel: '.modal, [class*="suche"]' } }] }),
    // 08.10, 13 h 40 : « Mannheim » rendait « Nichts gefunden » sous une voix qui promet
    // de tout trouver ; « Kaiserslautern » rend trois Schichten dans la démo.
    s('josan', { p: D, tab: 'heute', do: [{ zu: 'Frage an Josan' }] }, 'Frage an Josan',
      'Josan denkt mit: er zeigt dir, was als Nächstes zu tun ist, und beantwortet deine Fragen.',
      'Josan seninle birlikte düşünür: sırada ne yapman gerektiğini gösterir ve sorularını cevaplar.',
      { teile: [{ id: 'band', ab: 'zeigt', abTr: 'sırada', do: [{ zu: 'Josan denkt mit' }], fokus: { sel: '.jd-band' } }] }),
    // 08.10, 13 h 40 : le cadrage par le libellé « Notfall » tombait sur une étiquette
    // décalée à gauche, sans 112 ni les deux boutons ; on vise le bloc .notfall entier.
    s('notfall', { p: D, tab: 'plan', neu: true, do: [{ css: '.cbar{display:none!important}.macontent{padding-bottom:520px!important}' }, { scroll: '.notfall' }] }, { sel: '.notfall' },
      'Im Notfall findest du hier die Nummern, und sendest deinen Standort. Ruf trotzdem immer direkt an.',
      'Acil durumda numaralar burada; konumunu da gönderirsin. Yine de her zaman doğrudan ara.',
      { teile: [{ id: 'standort', ab: 'Standort', abTr: 'konumunu', fokus: 'Meinen Standort senden' }] }),
    s('tutorial', { p: D, tab: 'plan' }, { sel: '[data-anker="ma-tutorial"]' },
      'Das Tutorial erklärt dir jede Seite in fünf Minuten, im Übungsmodus, ohne dass etwas gespeichert wird.',
      'Tutorial her sayfayı beş dakikada anlatır, alıştırma modunda, hiçbir şey kaydedilmeden.',
      { teile: [{ id: 'kapitel', ab: 'jede', abTr: 'her', do: [{ sel: '[data-anker="ma-tutorial"]' }], fokus: 'Diese Seite erklären' }] }),
    s('ende', { k: 'finale' }, null,
      'Weniger Papier. Weniger Suchen. Mehr Überblick. Hast du eine Frage, melde dich früh bei uns. Willkommen bei Josan.',
      'Daha az kağıt. Daha az arama. Daha fazla düzen. Bir sorun varsa bize erkenden haber ver. Josan’a hoş geldin.', { nach: 2.4 }),
  ] },
];
