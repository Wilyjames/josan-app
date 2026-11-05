// ============================================================
//  DONNÉES DE DÉMONSTRATION DE LA MAQUETTE v3 — KW 45 (02.11–08.11.2026), Donnerstag 05.11 = heute.
//  Les totaux sont ceux de l'image validée par le propriétaire (bureau-ressort.png) :
//  12 Baustellen · 25 Schichten · 205:30 h geplant · 11/25 bestätigt · 15 Schichten unvollständig.
//  Jamais un zéro inventé : ce qui n'est pas mesuré s'écrit « nicht gemessen » / « — ».
//  Allemand seul à l'écran. Les mots du menu (RESSORTS) sont inchangés (n°60).
// ============================================================
const KW = { nr: 45, von: '02.11', bis: '08.11.26', heute: 'Do', heuteIdx: 3, datumLang: 'Donnerstag, 5. November 2026',
  tage: [['Mo','02'],['Di','03'],['Mi','04'],['Do','05'],['Fr','06'],['Sa','07'],['So','08']],
  // Belegung je Tag : Schichten · Personen · unvollständig (pour la Belegungsleiste de l'en-tête des jours)
  belegung: [[5,11,2],[6,13,3],[5,10,3],[5,9,3],[4,8,2],[2,4,1],[1,2,1]] };

// Une Baustelle par ligne (clause 374). Spur : F = Früh, S = Spät, N = Nacht. Zustand : ok (komplett, bestätigt) ·
// warn (vollständig, unbestätigt) · gefahr (unvollständig : il manque quelqu'un) · storno (storniert).
// leute : [Funktion, Name, fehlt?]. kf : [LN, RE, LO] cochés. n : bestätigt / Personen.
const K = (o) => Object.assign({ sp: 'F', zustand: 'ok', leute: [], mat: null, kf: [0,0,0], n: '', fehlt: 0, konflikt: null }, o);
const BAUSTELLEN = [
  { name: 'Karlsruhe Gbf', kunde: 'InfraGo', anr: 'A-2305', tage: 'Mo · 1 Schicht', soll: '1 SI · 1 BÜP', stand: ['gefahr', '1 unvollständig'],
    kaesten: { Mo: [K({ zeit: '06:00–15:00', zustand: 'gefahr', leute: [['SI','Fabian Nack'],['BÜP','offen',1]], mat: 'ATWS · 1 · 4 Box', kf: [1,0,0], n: '1/2', fehlt: 1 })] } },
  { name: 'Rheinbrücke Köln', kunde: 'InfraGo', anr: 'A-2299', tage: 'Mo–Fr · 5 Schichten', soll: '1 SA · 1 SI', stand: ['gefahr', '5 unvollständig'],
    kaesten: Object.fromEntries(['Mo','Di','Mi','Do','Fr'].map((t) => [t, [K({ zeit: '14:00–22:00', sp: 'S', zustand: 'gefahr', leute: [['SA','Bertil Bornemann'],['SI','offen',1]], kf: [0,0,0], n: '1/2', fehlt: 1, konflikt: 'Bornemann : BÜP-Schein abgelaufen 26.10.' })]])) },
  { name: 'Kaiserslautern Hbf', kunde: 'InfraGo', anr: 'A-2291', tage: 'Mo–Mi · 3 Schichten', soll: '1 SA · 1 HELFER', stand: ['ok', 'komplett'],
    kaesten: { Mo: [K({ zeit: '07:00–19:00', leute: [['SA','Dorian Hellmann'],['HELFER','Fabian Nack']], mat: 'ATWS 1 · 4 Box, Warnweste', kf: [1,1,0], n: '2/2' })],
               Di: [K({ zeit: '07:00–19:00', leute: [['SA','Dorian Hellmann'],['HELFER','Fabian Nack']], mat: 'ATWS 1 · 4 Box, Warnweste', kf: [1,1,0], n: '2/2' })],
               Mi: [K({ zeit: '08:00–16:00', leute: [['SA','Dorian Hellmann']], kf: [1,1,1], n: '1/1' })] } },
  { name: 'Mannheim Rbf', kunde: 'DB Netz', anr: 'A-2301', tage: 'Di–Do · 3 Schichten', soll: '1 SA · 1 SI', stand: ['gefahr', '2 unvollständig'],
    kaesten: { Di: [K({ zeit: '22:00–06:00', sp: 'N', leute: [['SA','Timon Neuber'],['SI','Dorian Hellmann']], mat: 'ATWS 2 · 2 Box', kf: [1,0,0], n: '2/2', nacht: 'bis Mi 06:00' })],
               Mi: [K({ zeit: '07:00–17:00', zustand: 'gefahr', leute: [['SA','Dorian Hellmann'],['SI','offen',1]], n: '1/2', fehlt: 1 })],
               Do: [K({ zeit: '07:00–17:00', zustand: 'gefahr', leute: [['SA','Dorian Hellmann'],['SI','offen',1]], n: '1/2', fehlt: 1 })] } },
  { name: 'BÜ Wiesloch', kunde: 'Fwd', anr: 'A-2290', tage: 'Do–Fr · 2 Schichten', soll: '1 SA', stand: ['warn', 'unbestätigt'],
    kaesten: { Do: [K({ zeit: '08:00–16:00', zustand: 'warn', leute: [['SA','Timon Neuber']], n: '0/1' })], Fr: [K({ zeit: '08:00–16:00', zustand: 'warn', leute: [['SA','Timon Neuber']], n: '0/1' })] } },
  { name: 'Heidelberg Hbf', kunde: 'InfraGo', anr: 'A-2306', tage: 'Mo–Di · 2 Schichten', soll: '1 SA · 1 HELFER', stand: ['gefahr', '2 unvollständig'],
    kaesten: { Mo: [K({ zeit: '14:00–22:00', sp: 'S', zustand: 'gefahr', leute: [['SA','Timon Neuber'],['HELFER','offen',1]], n: '1/2', fehlt: 1 })], Di: [K({ zeit: '14:00–22:00', sp: 'S', zustand: 'gefahr', leute: [['SA','Timon Neuber'],['HELFER','offen',1]], n: '1/2', fehlt: 1 })] } },
  { name: 'Bf Germersheim', kunde: 'Fwd', anr: 'A-2315', tage: 'Mi–Do · 2 Schichten', soll: '1 SA · 1 SI', stand: ['gefahr', '2 unvollständig'],
    kaesten: { Mi: [K({ zeit: '06:00–14:00', zustand: 'gefahr', leute: [['SI','Lea Brandt'],['SA','offen',1]], n: '1/2', fehlt: 1 })], Do: [K({ zeit: '06:00–14:00', zustand: 'gefahr', leute: [['SI','Lea Brandt'],['SA','offen',1]], n: '1/2', fehlt: 1 })] } },
  { name: 'Ludwigshafen BASF', kunde: 'DB Netz', anr: 'A-2312', tage: 'Sa–So · 2 Schichten', soll: '1 SA · 1 SI', stand: ['gefahr', '2 unvollständig'],
    kaesten: { Sa: [K({ zeit: '07:00–15:00', zustand: 'gefahr', leute: [['SA','Milan Alder'],['SI','offen',1]], n: '1/2', fehlt: 1 })], So: [K({ zeit: '07:00–15:00', zustand: 'gefahr', leute: [['SA','Milan Alder'],['SI','offen',1]], n: '1/2', fehlt: 1 })] } },
  { name: 'Bf Bruchsal', kunde: 'Fwd', anr: 'A-2288', tage: 'Di · Nacht', soll: '1 SA · 1 SI · 1 HELFER', stand: ['gefahr', '1 unvollständig'],
    kaesten: { Di: [K({ zeit: '22:00–06:00', sp: 'N', zustand: 'gefahr', leute: [['SA','Jonas Weil'],['SI','Samuel Kowal'],['HELFER','offen',1]], mat: 'ATWS 2 · 2 Box', n: '2/3', fehlt: 1, nacht: 'bis Mi 06:00' })] } },
  { name: 'Neustadt (Weinstr.)', kunde: 'DB Netz', anr: 'A-2310', tage: 'Fr · 1 Schicht', soll: '1 SI', stand: ['ok', 'komplett'],
    kaesten: { Fr: [K({ zeit: '08:00–16:00', leute: [['SI','Fabian Nack']], kf: [0,0,0], n: '1/1' })] } },
  { name: 'Saarbrücken Hbf', kunde: 'DB Netz', anr: 'A-2320', tage: 'Fr–Sa · 2 Schichten', soll: '1 SA · 1 SI', stand: ['ok', 'komplett'],
    kaesten: { Fr: [K({ zeit: '22:00–06:00', sp: 'N', leute: [['SA','Jonas Weil'],['SI','Milan Alder']], kf: [1,0,0], n: '2/2', nacht: 'bis Sa 06:00' })], Sa: [K({ zeit: '22:00–06:00', sp: 'N', leute: [['SA','Jonas Weil'],['SI','Milan Alder']], kf: [1,0,0], n: '2/2', nacht: 'bis So 06:00' })] } },
  { name: 'Homburg (Saar)', kunde: 'Fwd', anr: 'A-2318', tage: 'Mo · 1 Schicht', soll: '1 HELFER', stand: ['neutral', 'storniert'],
    kaesten: { Mo: [K({ zeit: '06:00–14:00', zustand: 'storno', leute: [['HELFER','Milan Alder']], n: '1/1' })] } },
];
const WOCHE = { baustellen: 12, schichten: 25, stunden: '205:30 h', bestaetigt: '11/25', unvollstaendig: 15, gesendet: '5/5', bestaetigtGesendet: '1/5', stundenGesendet: '92:00 h' };

// Les treize analyses de la Werkbank (DISPO_FALTEN, ordre inchangé) ; Josan en DERNIER (clause 556).
const WERKBANK = [
  ['Planungsassistent','compass','3','warn'], ['Optimierbar','alert','0/15',null], ['Unterkunft-Fälle','home','3','warn'], ['Plan / Ist','chart','2/26',null],
  ['Zwilling','layers','aus','ruhig'], ['Plan senden','send','5','gefahr'], ['Planungsqualität','check','4','gefahr'], ['Entfernungs-Matrix','pin','0/143',null],
  ['Kosten','euro','nicht gemessen','ruhig'], ['Reihenfolge','grid','—','ruhig'], ['SAAT','doc','—','ruhig'], ['Fahrten','car','12',null], ['Frage an Josan','J',null,null],
];
// Les commandes de semaine (Werkzeugleiste), toutes en clair, « + Baustelle » seul en or.
const WERKZEUGE = ['Woche kopieren → +7 Tage', 'Drucken', 'Plan als PDF', 'Excel (Baukasten)', 'Datum wählen', '+ Woche'];
// Les onze commandes de ligne (toutes visibles au bureau, banc wochenplan-schirm-bank l.253-260).
const ZEILE_TUN = { haeufig: ['+ Schicht', 'Früh', 'Spät', 'Nacht', '24 h'], selten: [['up','Zeile hoch'],['down','Zeile runter'],['target','Soll'],['layers','Zwilling'],['rowx','Zeile löschen'],['trash','Baustelle löschen']] };

// La page du Ressort Disposition (image validée) et sa scène.
const RESSORT_DISPO = { ueber: 'Ressort · 7 Module', titel: 'Disposition', satz: 'Wochenplan, Übersicht, Bilanz, Baustellen-Postfach, Datencenter und Notation.',
  zahlen: [['12','Baustellen KW 45'],['25','Schichten'],['11/25','bestätigt']],
  module: [['plan','Wochenplan','Die Woche planen: Baustellen, Teams, Schichten.','15','gold'],['quartal','Wochen-Übersicht','Mehrere Wochen auf einen Blick.',null,null],['bilanz','Wochenbilanz','Was die Woche ergeben hat.',null,null],['postfach','Baustellen-Postfach','Alles, was je Baustelle eingeht.','19','gold'],['datencenter','Datencenter','Alle Dateien und Nachweise der Baustellen.','28','ruhig'],['notation','Notation & Stellungnahme','Notationen und Stellungnahmen.','1','gold'],['cockpit','Cockpit','Der Tag auf einen Blick: Einsätze, Warnungen, Bestätigungen.',null,null]],
  heute: [['clock','14 Bestätigungen fehlen','Frist heute 12:00 · 4 Leute','14'],['users','Bertil Bornemann nicht planbar','BÜP-Schein abgelaufen 26.10.','1'],['home','3 Unterkunft-Fälle offen','Mannheim Rbf · KW 45','3']],
  zuletzt: [['08:05','Plan senden · KW 45','86 Mitarbeiter · Wilfrid','gesendet','ok'],['07:52','Kasten geändert · Karlsruhe Gbf','Uhrzeit 07:00–19:00 · Thierry','neu zu bestätigen','info'],['07:40','LN akzeptiert · Kaiserslautern Hbf','02.11–04.11 · Medard','LN','ok']],
  josan: ['Zwei Posten offen am Samstag. Milan Alder ist frei geworden.', '18'] };

// Leistungsnachweise (Ressort à un seul module : les tuiles de la scène sont ses Bereiche, les chiffres ses Kennzahlen).
const LN = { ueber: 'Ressort · 1 Modul · 5 Bereiche', titel: 'Leistungsnachweise', satz: 'Ausgabe, Eingang, Prüfung und Zuordnung der Leistungsnachweise.',
  zahlen: [['4','ohne LN'],['16','ohne RE'],['0/16','Tage komplett']],
  kennzahlen: [['Ohne LN','4','gefahr'],['Ohne RE','16','warn'],['Zu prüfen','2','gold'],['Tage komplett (LN & RE)','0 / 16',null]],
  bereiche: [['inbox','Eingang & Prüfung','Was zurückkommt: öffnen, prüfen, annehmen, ablehnen.','4','gold'],['check','Zuordnung','Den LN seinem Leistungszeitraum und seiner Baustelle zuordnen.','4','gold'],['send','Vorbereitung & Versand','LN vorbereiten, an Sakra und Mitarbeiter schicken.',null,null],['euro','Abrechnung & Belege','Rechnungen, Tankbelege und Präsenz der Woche.','6','ruhig'],['clock','Qualität & Archiv','Sakra-Qualität, alle Dateien, der Verlauf.',null,null]],
  reiter: { eingang: ['Ausgabe · Rückgabe','Postfach','Nach Tag'], zuordnung: ['Ohne LN (Zeitraum) · 4','LN-Dossier','Klassisch'] },
  gesten: ['4 Rückgaben prüfen', 'Fehlende anmahnen', 'Boxen anlegen'],
  zeilen: [['Kaiserslautern Hbf','InfraGo · A-2291','02.11 – 04.11 · 3 Tage','Fabian Nack','Hr. Weber · 0170 5551212',['eingereicht · Mitarbeiter','info'],'ohne','ohne','Vorschlag akzeptieren'],
           ['Karlsruhe Gbf','InfraGo · A-2305','02.11 · 1 Tag','Bertil Bornemann','Fr. Lang · 0171 4455667',['angefordert','warn'],'ohne','ohne','LN anfordern'],
           ['Mannheim Rbf','DB Netz · A-2301','03.11 – 05.11 · 3 Tage','Timon Neuber','Hr. Kaya · 0172 9988776',['wartet auf Sakra','warn'],'ohne','ohne','Erinnern'],
           ['BÜ Wiesloch','Fwd · A-2290','05.11 – 06.11 · 2 Tage','—','—',['noch nicht fällig','neutral'],'—','—',null]],
  josan: ['LN abgelehnt — Eskalation (Sakra nachfassen) · 7 weitere', '8'] };

// La Lage (Ressort Assistenz : Lage · Josan-Assistent · Entscheidungen). La salutation reste première (01.11).
const LAGE = { gruss: 'Guten Morgen, Wilfrid', datum: 'Donnerstag, 5. November · KW 45', satz: 'Heute im Einsatz: 14 Leute auf 6 Baustellen. 24 Dinge warten auf dich, 3 davon bis 12:00.',
  zahlen: [['14','heute im Einsatz'],['24','jetzt erledigen'],['11/25','bestätigt']],
  module: [['compass','Lage','Was jetzt zählt — der Tag in einem Blick.','24','gold'],['chat','Josan-Assistent','Fragen an die App, in ganzen Sätzen.',null,null],['alert','Entscheidungen','Was auf eine Entscheidung wartet.','5','gold']],
  naechsterSchritt: { ueber: 'Nächster Schritt · 1 von 24 · Sicherheit', text: 'Bertil Bornemann ist nicht planbar: BÜP-Schein abgelaufen am 26.10. Rheinbrücke Köln hat ihn Mo–Fr als SA.', fertig: 'Fertig, wenn: ein SA mit gültigem BÜP auf allen fünf Schichten steht.', frist: 'Frist heute 12:00', geste: 'Ersatz wählen', danach: ['14 Bestätigungen fehlen · Frist 12:00', '3 Unterkunft-Fälle offen · Mannheim Rbf'] },
  heuteImEinsatz: [['Karlsruhe Gbf','06:00–15:00','Fabian Nack · BÜP offen','gefahr'],['Kaiserslautern Hbf','08:00–16:00','Dorian Hellmann','ok'],['Mannheim Rbf','07:00–17:00','Dorian Hellmann · SI offen','gefahr'],['BÜ Wiesloch','08:00–16:00','Timon Neuber · unbestätigt','warn'],['Rheinbrücke Köln','14:00–22:00','Bertil Bornemann · SI offen','gefahr'],['Bf Germersheim','06:00–14:00','Lea Brandt · SA offen','gefahr']],
  jetztErledigen: [['14 Bestätigungen fehlen','Frist heute 12:00 · 4 Leute','14','gefahr'],['Bertil Bornemann nicht planbar','BÜP-Schein abgelaufen 26.10.','1','gefahr'],['3 Unterkunft-Fälle offen','Mannheim Rbf · KW 45','3','warn'],['4 Leistungsnachweise fehlen','KW 44 · Sakra wartet','4','warn'],['2 Anträge warten','Urlaub · Milan Alder, Lea Brandt','2',null]],
  josan: ['Hier ist nichts zu entscheiden; in deiner Lage wartet etwas.', '47'] };

// L'app Mitarbeiter (Fabian Nack). Carte rouge « Nächste Schicht » (01.11), cartes verticales, sept onglets, Josan en fin d'onglet.
const MA = { name: 'Fabian Nack', kuerzel: 'FN', datum: 'Do 5. Nov · KW 45', gruss: 'Guten Morgen, Fabian',
  naechste: { wann: 'Morgen · Nächste Schicht', in: 'in 23 Std 41 Min', ort: 'Neustadt (Weinstr.)', zeit: 'Fr 06.11 · 08:00–16:00 · 100 SI', treff: 'Stellwerk Nord', psa: 'Bereitlegen: Warnkleidung EN ISO 20471 Kl. 3 · S3-Sicherheitsschuhe · Ausweis' },
  jetztZuTun: [['LN fehlt · Karlsruhe Gbf','Mo 02.11 · Sakra wartet','gefahr','Hochladen'],['2 Dokumente unterschreiben','Unterweisung Gleisbau · PSA-Quittung','warn','Öffnen'],['2 Aushänge lesen','Schwarzes Brett · Disposition','info','Lesen'],['Antrag wartet','Urlaub 23.–27.11 · in Prüfung',null,'›']],
  woche: [['Mo','02','06:00',['ok']],['Di','03','07:00',['ok']],['Mi','04','—',[]],['Do','05','—',[]],['Fr','06','08:00',['rot']],['Sa','07','—',[]],['So','08','—',[]]],
  reiter: [['Heute','check',null],['Plan','plan',null],['Stunden','clock',null],['Chat','chat','2'],['Material','box',null],['Anträge','inbox','1'],['Profil','person',null]],
  planWoche: { titel: 'Deine Woche', unter: 'KW 45 · 3 Schichten · 25:00 h' },
  schichten: [['Mo 02.11','06:00–15:00','Karlsruhe Gbf','SI · mit Bertil Bornemann (BÜP)','Treffpunkt: Tor 3, Durlacher Allee','bestätigt','ok'],['Di 03.11','07:00–19:00','Kaiserslautern Hbf','HELFER · mit Dorian Hellmann (SA)','Treffpunkt: Bahnsteig 5, Nordkopf','bestätigt','ok'],['Fr 06.11','08:00–16:00','Neustadt (Weinstr.)','SI · allein','Treffpunkt: Stellwerk Nord','neu zu bestätigen','rot']],
  josan: ['Dein LN für Karlsruhe Gbf fehlt noch — Sakra wartet seit Mo.', '1'] };

if (typeof module !== 'undefined') module.exports = { KW, BAUSTELLEN, WOCHE, WERKBANK, WERKZEUGE, ZEILE_TUN, RESSORT_DISPO, LN, LAGE, MA };
