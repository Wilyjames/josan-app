// 26.11 · les phrases à juger. Schicht de référence de T1 : M04, B01 Früh 06:00-12:00 (M03 tient le Tag, 13:00-19:00, sur la même ligne).
export default ({ G, hat }) => {
  const T = "2026-11-26";
  const id = (s) => `${T}|${s}#v3`;
  const MA = (n) => [ "mitarbeiter", n ];
  const L = (...l) => l.filter((x) => hat(x[2]));

  // master
  G("master/0", { fam: "diagnose-d0", obj: "baseline", uhr: "07:00", lesen: [["master", "diagnose", "master-auto-pruefungen"]], text: "Diagnose D0 relue après le J0 (les onze auto-contrôles)" });
  G("master/0", { fam: "konten-pruefen", obj: "30", uhr: "07:05", lesen: L(["master", "stamm", "adm-konten-rechte"], ["master", "stamm", "master-schreibrecht-case"]), eingabe: { konten: "15 Mitarbeiter p-vt2609-m01 à m15, 15 profils de bureau p-rolle-* dont p-rolle-qm" }, text: "Les 30 comptes de test sont contrôlés" });
  G("master/0", { fam: "rechte-matrix-lesen", obj: "matrix", uhr: "07:08", lesen: [["master", "stamm", "master-schreibrecht-case"], ["gf", "stamm", "chefin-schreibrechte"]], text: "La Rechte-Matrix est relue sans rien changer" });
  G("master/1", { fam: "lage-briefing", obj: "master", uhr: "06:55", lesen: [["master", "lage", "assistent.briefing"]] });
  G("master/2", { fam: "josan-band", obj: "alle-schirme", uhr: "07:12", lesen: L(["master", "lage", "josan-band"], ["lohn", "lohnauto", "josan-band"], ["mitarbeiter", "heute", "josan-band"]), ecran: null });
  G("master/3", { fam: "josan-tiroir", obj: "verlauf", uhr: "07:15", lesen: [["master", "assistent", "josan-tiroir"]], eingabe: { frage: "Wie viele Schichten sind heute geplant ?" } });

  // gf
  G("gf/2", { fam: "digest-lesen", obj: "morgen", uhr: "07:20", lesen: [["gf", "gfcockpit", "chefin-digest"]], text: "La GF lit le Morgen-Digest" });
  G("gf/2", { fam: "ziele-setzen", obj: "20", uhr: "07:30", tor: "koordinationRepository.zielSpeichern", aufruf: "src/modules/koordination/components/TeamleiterBereich.jsx:1242",
    eingabe: { anzahl: 20, ziele: ["Alle LN des Abschnitts 1 vollständig", "keine kritische Schicht unbestätigt", "keine Lohnfreigabe durch Dokumente blockiert", "Tankbelege > 3 Tage", "Material-Rückgaben klären", "B04 Defizitmaßnahme"], periode: "Abschnitt 1 (26.11. bis 30.11.)" },
    werte: [["Ziele posés", "20"]], lesen: [["gf", "ziele", "chefin-ziel-pruefen"], ["teamleiter", "ziele", "teamleiter-ziel-pruefung"], ["einsatzleiter", "todos", "einsatzleiter-todos-ziele-bericht"]],
    notiz: "La prose nomme six des vingt Ziele ; les quatorze autres sont ceux du cahier V10 (BB bis) et se lisent au Zahlen-Cockpit.", text: "La GF pose les vingt Ziele" });
  G("gf/3", { fam: "cockpit-lesen", obj: "ziele", uhr: "07:35", lesen: [["gf", "gfcockpit", "chefin-digest"], ["gf", "ziele", "chefin-ziel-pruefen", "20"]], nach: [id("gf|ziele-setzen|20")] });

  // teamleiter
  G("teamleiter/0", { fam: "aufgaben-zuweisen", obj: "15-konten", uhr: "08:00", tor: "koordinationRepository.todoSpeichern", aufruf: "src/modules/koordination/components/TeamleiterBereich.jsx:939",
    eingabe: { empfaenger: ["gf", "einsatzleiter", "lohn", "verwaltung", "material", "fuhrpark", "kraftstoff", "unterkunft", "fahrgemeinschaft", "statistiker", "lnb", "projektmanager", "qm", "master"], arten: ["zugewiesen", "System", "Selbst"], aus: "die 20 Ziele" },
    werte: [["Aufgaben zugewiesen", "15/15"]], lesen: [["einsatzleiter", "todos", "einsatzleiter-todos-meine-aufgaben"], ["teamleiter", "ueberwachung", "teamleiter-ueberwachung-zugewiesen"]], nach: [id("gf|ziele-setzen|20")], text: "Les Ziele deviennent des Aufgaben pour les comptes de bureau" });
  G("teamleiter/0", { profil: "einsatzleiter", fam: "aufgabe-organisation", obj: "vorschlag", uhr: "08:20", tor: "koordinationRepository.todoOrganisation", aufruf: "src/modules/todo/components/TodoEcke.jsx:592",
    eingabe: { aufgabe: "keine kritische Schicht unbestätigt", organisation: "Reminder vor 18 Uhr an alle Unbestätigten" }, lesen: [["teamleiter", "ueberwachung", "teamleiter-ueberwachung-zugewiesen", "vorgeschlagen"]], nach: [id("teamleiter|aufgaben-zuweisen|15-konten")], text: "L'Einsatzleitung propose l'Organisation de son Aufgabe" });
  G("teamleiter/0", { fam: "organisation-akzeptieren", obj: "einsatzleiter", uhr: "08:40", tor: "koordinationRepository.todoOrganisationAkzeptieren", aufruf: "src/modules/koordination/components/TeamleiterBereich.jsx:1445",
    eingabe: { aufgabe: "keine kritische Schicht unbestätigt" }, lesen: [["einsatzleiter", "todos", "einsatzleiter-todos-meine-aufgaben", "akzeptiert"]], nach: [id("einsatzleiter|aufgabe-organisation|vorschlag")], text: "Le Teamleiter accepte l'Organisation" });
  G("teamleiter/1", { fam: "aufgaben-lesen", obj: "16-konten", uhr: "08:45", lesen: [["teamleiter", "ueberwachung", "teamleiter-ueberwachung-zugewiesen"], ["einsatzleiter", "todos", "einsatzleiter-todos-meine-aufgaben"]], nach: [id("teamleiter|organisation-akzeptieren|einsatzleiter")] });
  G("teamleiter/2", { profil: "einsatzleiter", fam: "bericht-senden", obj: "tag", uhr: "16:30", tor: "koordinationRepository.berichtSpeichern", aufruf: "src/modules/todo/components/TodoEcke.jsx:115",
    eingabe: { abteilung: "einsatzleiter", titel: "Tagesbericht 26.11.", periode: "tag", datum: T, datei: "VT2609-Tagesbericht.pdf" }, lesen: [["teamleiter", "koord", "teamleiter-berichte-lesen"]], text: "Le premier Bericht part de l'Einsatzleitung" });
  G("teamleiter/2", { fam: "bericht-lesen", obj: "einsatzleiter", uhr: "16:45", tor: "koordinationRepository.berichtAlsGelesen", aufruf: "src/modules/koordination/components/TeamleiterBereich.jsx:227",
    eingabe: { bericht: "Tagesbericht 26.11. (Einsatzleitung)" }, lesen: [["teamleiter", "berichte", "bericht-leser"], ["gf", "berichte", "chefin-bericht-lesen"]], nach: [id("einsatzleiter|bericht-senden|tag")], text: "Le Teamleiter ouvre le Bericht dans le Bericht-Leser" });

  // einsatzleiter
  G("einsatzleiter/23", { fam: "plan-lesen", obj: "abschnitte", uhr: "05:00", lesen: [["einsatzleiter", "plan", "wochenplan.zeile"], ["einsatzleiter", "plan", "einsatzleiter-plan-material-auto"]], text: "Le plan des trois Leistungsabschnitte est relu (Kasten, heures, pauses, Material, Auto)" });
  G("einsatzleiter/23", { fam: "bestaetigung-erinnern", obj: "kw48", uhr: "05:10", tor: "rueckRepository.erinnern", aufruf: "src/modules/bestaetigung/components/UnbestaetigtBoard.jsx:253",
    eingabe: { woche: "KW 48", wer: "alle Unbestätigten" }, lesen: [["einsatzleiter", "unbest", "einsatzleiter-unbest-board-lecture"], ["mitarbeiter", "heute", "mitarbeiter-cloche"]], text: "Les Bestätigungen de la KW 48 sont demandées, avec un Reminder" });
  G("einsatzleiter/24", { fam: "referenz-schicht-lesen", obj: "B01", uhr: "04:40", lesen: L(["einsatzleiter", "plan", "wochenplan.zeile", "06:00-12:00"], ["einsatzleiter", "schicht-detail", "sd-r3"]),
    eingabe: { baustelle: "VT2609-B01 Frankfurt", frueh: "M04 06:00-12:00", tag: "M03 13:00-19:00", abgerechnetAls: "" }, werte: [["abgerechnet als", "wie gemeldet"]],
    nach: [id("einsatzleiter|schicht-setzen|M04-B01-0600"), id("einsatzleiter|schicht-setzen|M03-B01-1300")], text: "La Schicht de référence (M04, B01 Früh) est sur la ligne de B01 avec le Tag ; abgerechnet als vide vaut wie gemeldet" });
  G("einsatzleiter/25", { fam: "referenz-durchfuehrung-lesen", obj: "M04", uhr: "12:16", lesen: [["einsatzleiter", "durchfuehrung", "df.durchgefuehrt", "durchgeführt"]], nach: [id("einsatzleiter|durchfuehrung-feststellen|M04-B01-0600")] });
  G("einsatzleiter/26", { fam: "zeiterfassung-lesen", obj: "M04", uhr: "12:30", lesen: [["einsatzleiter", "zeiterfassung", "U-ZE-01"], ["lohn", "lohnauto", "lm-volet-zeit"]], nach: [id("einsatzleiter|durchfuehrung-feststellen|M04-B01-0600")], text: "La Zeiterfassung rend Soll, Ist et écart de la Schicht de référence" });
  G("einsatzleiter/26", { profil: "lohn", fam: "klaerung-anlegen", obj: "M04", uhr: "12:40", tor: "lohnKlaerungRepository.anlegen", aufruf: "src/modules/lohn/components/KlaerungTab.jsx:142",
    eingabe: { mitarbeiter: "M04", schicht: `${T} B01 06:00-12:00`, grund: "Écart Soll et Ist de la Schicht de référence" }, lesen: [["einsatzleiter", "durchfuehrung", "einsatzleiter-durch-klaerung-lohn"], ["lohn", "lohnauto", "lohn-klaerung-geklaert"]], nach: [id("einsatzleiter|zeiterfassung-lesen|M04")], text: "Une Klärung s'ouvre sur l'écart et se nomme" });
  G("einsatzleiter/27", { fam: "woche-vorschlagen", obj: "kw49", uhr: "09:00", lesen: [["einsatzleiter", "plan", "planung.woche-vorschlagen"], ["einsatzleiter", "plan", "planung.vorschlag"]], eingabe: { woche: "KW 49 (30.11. bis 06.12.)" }, ecran: null, text: "« Woche vorschlagen » rend un plan, chaque proposition avec sa raison" });
  G("einsatzleiter/28", { fam: "vorschlag-annehmen", obj: "kw49", uhr: "09:10", tor: "planungRepository.writeWeekZusammengefuehrt", aufruf: "src/legacy/App.jsx:11013",
    eingabe: { woche: "KW 49", angenommen: "les seules propositions qui égalent le plan du monde VT2609 pour la KW 49 ; aucune autre" }, lesen: [["einsatzleiter", "plan", "wochenplan.zeile"], ["mitarbeiter", "plan", "mitarbeiter-schicht-bestaetigen"]],
    nach: [id("einsatzleiter|woche-vorschlagen|kw49")], notiz: "Accepter une proposition qui ne serait pas dans le monde écrirait une Schicht que l'oracle ignore : seules les propositions égales au plan du monde sont prises.", text: "Le brouillon est accepté : les Kästen naissent du brouillon, aucun sans un oui" });
  G("einsatzleiter/29", { fam: "checkliste-lesen", obj: "B01", uhr: "07:40", lesen: [["einsatzleiter", "baustellen-checkliste", "baustellen-checkliste-r1"], ["einsatzleiter", "akte", "akte-r5"]], nach: [id("material|ausgabe-qr|absperr-M03")], eingabe: { baustelle: "VT2609-B01 Frankfurt" } });

  // verwaltung
  G("verwaltung/0", { fam: "dossiers-radar-lesen", obj: "15", uhr: "07:30", lesen: [["verwaltung", "dokumente", "verwaltung-radare-dokumente"]], text: "Les dossiers des quinze et le radar J-60, J-30, J-7 sont relus" });
  G("verwaltung/0", { fam: "schulung-urlaub-lesen", obj: "15", uhr: "07:40", lesen: [["verwaltung", "schulungen", "verwaltung-schulung-anlegen"], ["verwaltung", "urlaubverw", "verwaltung-urlaubskonto-bearbeiten"]], text: "La Schulung planifiée (UP des 01.12 et 02.12) et les Urlaubskonten sont relus" });

  // material, fuhrpark, kraftstoff
  G("material/7", { fam: "qr-kamera-erlaubnis", obj: "ausgabe", uhr: "06:59", lesen: [["material", "matverfolgung", "material-qr-scannen"]], banc: "la permission de la caméra est un geste du navigateur, le banc ne la joue pas", text: "La caméra est demandée au moment de l'Ausgabe par QR, avec son motif ; refus et « pas encore demandé » se distinguent" });
  G("fuhrpark/0", { fam: "zuordnen", obj: "F-VT2601-M03", uhr: "07:05", tor: "fuhrparkRepository.zuordnen", aufruf: "src/modules/fuhrpark/components/FuhrparkBereich.jsx:729",
    eingabe: { fahrzeug: "F-VT 2601", mitarbeiter: "M03" }, lesen: [["einsatzleiter", "plan", "einsatzleiter-plan-fuhrpark-lecture"], ["mitarbeiter", "profil", "mitarbeiter-fahrzeug"]] });
  G("fuhrpark/0", { fam: "protokoll-unterschreiben", obj: "F-VT2601-M03", uhr: "07:10", tor: "fuhrparkRepository.protokollAnlegen", aufruf: "src/modules/fuhrpark/components/FahrzeugProtokollSheet.jsx:73",
    eingabe: { fahrzeug: "F-VT 2601", mitarbeiter: "M03", art: "uebergabe", km: "nach Tacho", tank: "voll", zustand: "ohne Schaden", unterschrift: "M03" }, lesen: [["fuhrpark", "fzprotokoll", "fuhrpark-protokoll-widerrufen"], ["fuhrpark", "fzfahrten", "fuhrpark-fahrten"]],
    nach: [id("fuhrpark|zuordnen|F-VT2601-M03")], kette: "T10", glied: 1, text: "L'Übergabe-Protokoll signé (kilomètres, tank, état)" });
  G("kraftstoff/7", { fam: "verbrauch-woche-lesen", obj: "nr1", uhr: "07:31", lesen: [["kraftstoff", "kraftstoff-verbrauch-woche", "kfv-r1"], ["mitarbeiter", "kraftstoff-meine-woche", "kfv-mein-zahlen"]], nach: [id("kraftstoff|anfrage-annehmen|nr1")] });

  // fahrgemeinschaft : le problème signalé par M15
  G("fahrgemeinschaft/4", { profil: "mitarbeiter", M: "M15", fam: "fg-problem-melden", obj: "B06", uhr: "05:20", tor: "App.setMsgs", torOrt: "src/legacy/App.jsx:1928",
    eingabe: { fahrgemeinschaft: "B06 06:00, Fahrer M14", text: "VT2609 · Problem mit dem Treffpunkt" }, lesen: [["fahrgemeinschaft", "fahrgemeinschaft", "fg.reiter-probleme"]], nach: [id("fahrgemeinschaft|fg-bestaetigen|B06-M14")], text: "M15 signale un problème sur sa Fahrgemeinschaft" });
  G("fahrgemeinschaft/4", { fam: "fg-problem-erfassen", obj: "B06-M15", uhr: "05:30", tor: "fgProblemRepository.melden", aufruf: "src/modules/fahrgemeinschaft/components/FgVorschlaege.jsx:548",
    eingabe: { fahrgemeinschaft: "B06 06:00, Fahrer M14", typ: "sonstiges", text: "M15 meldet ein Problem" }, lesen: [["fahrgemeinschaft", "fahrgemeinschaft", "fg.reiter-probleme"], ["einsatzleiter", "postfach", "einsatzleiter-fg-fahrer-fehlt"]], nach: [id("mitarbeiter|fg-problem-melden|B06")], text: "La Fahrgemeinschaft consigne le problème de M15" });

  // lnb
  G("lnb/0", { fam: "ln-kw-oeffnen", obj: "abschnitt1", uhr: "08:00", tor: "lnPostfachRepository.kwOeffnen", aufruf: "src/modules/ln/components/LnPostfach.jsx:430",
    eingabe: { abschnitt: 1, von: "2026-11-26", bis: "2026-11-30", slots: ["B01", "B02", "B03", "B04", "B05", "B06", "B07"] }, werte: [["LN-Slots offen", "7"]], lesen: [["lnb", "ln-postfach", "lnp-r7"]] });

  // mitarbeiter
  G("mitarbeiter/18", { M: "M02", fam: "anwesenheit-lesen", obj: "M02", uhr: "18:05", lesen: [["mitarbeiter", "heute", "mitarbeiter-anwesenheit", "Feierabend"]], nach: [id("mitarbeiter|anwesenheit-feierabend|M02-B05-0600")], text: "M02 relit ses trois pointages du jour (unterwegs, vor Ort, Feierabend)" });
  G("mitarbeiter/18", { M: "M02", fam: "ganze-woche-bestaetigen", obj: "M02", uhr: "18:10", tor: "bestaetigungRepository.wocheBestaetigen", aufruf: "src/legacy/App.jsx:20136",
    eingabe: { woche: "KW 48", schichten: "toutes les Schichten de M02 de la semaine" }, lesen: [["einsatzleiter", "unbest", "einsatzleiter-unbest-board-lecture", "bestätigt"], ["mitarbeiter", "plan", "mitarbeiter-ganze-woche"]],
    notiz: "Les confirmations quotidiennes de M02 qui suivent deviennent des répétitions : elles prouvent l'IDEMPOTENCE.", text: "M02 confirme toute sa semaine" });
  G("mitarbeiter/18", { M: "M02", fam: "psa-vollstaendig", obj: "M02", uhr: "05:40", tor: "App.setPsaq", torOrt: "src/legacy/App.jsx:20513", eingabe: { psa: "vollständig" }, lesen: [["mitarbeiter", "plan", "mitarbeiter-psa"]], text: "M02 déclare sa PSA complète" });
  G("mitarbeiter/18", { M: "M02", fam: "krank-ohne-au", obj: "M02", uhr: "18:20", tor: "abwesenheitTor.erfassen", aufruf: "src/legacy/App.jsx:19223",
    eingabe: { typ: "krank", ohneAu: true }, lesen: [["einsatzleiter", "antr", "einsatzleiter-antr-au-fehlt"]],
    banc: "le monde VT2609 ne porte aucune absence de M02 le 26.11 (sa Krankmeldung est celle du 02.12, avec AU) : la jouer écrirait une absence que l'oracle ignore (§2 bis, rien n'est semé). Le cas « sans AU » est joué par M10 le 27.11 (T5 ①)",
    ecran: "même motif qu'au banc", text: "Première Krankmeldung sans AU (M02)" });
  G("mitarbeiter/18", { M: "M02", fam: "antrag-urlaub", obj: "M02", uhr: "18:25", tor: "abwesenheitTor.erfassen", aufruf: "src/legacy/App.jsx:19223",
    eingabe: { typ: "urlaub", von: "2027-01-04", bis: "2027-01-08", grund: "Urlaubsantrag" }, lesen: [["mitarbeiter", "antr", "mitarbeiter-urlaub", "eingereicht"], ["teamleiter", "antr", "teamleiter-antrag-urlaub"]],
    notiz: "Urlaub après la fenêtre des trois semaines : il ne touche ni le plan ni la paie de l'oracle.", text: "M02 demande un Urlaub" });
  G("mitarbeiter/18", { M: "M02", fam: "antrag-fortbildung", obj: "M02", uhr: "18:28", tor: "abwesenheitTor.erfassen", aufruf: "src/legacy/App.jsx:19223",
    eingabe: { typ: "sonstiges", titel: "Fortbildung SiPo" }, lesen: [["mitarbeiter", "antr", "mitarbeiter-sonstige"], ["teamleiter", "antr", "teamleiter-antrag-urlaub"]], text: "M02 demande une Fortbildung (Sonstiger Antrag)" });
  G("mitarbeiter/18", { M: "M02", fam: "antrag-gespraech", obj: "M02", uhr: "18:30", tor: "abwesenheitTor.erfassen", aufruf: "src/legacy/App.jsx:19223",
    eingabe: { typ: "gespraech", thema: "Einsatzplanung Dezember" }, lesen: [["mitarbeiter", "antr", "mitarbeiter-gespraech"], ["teamleiter", "antr", "teamleiter-antrag-urlaub"]], text: "M02 demande un Gespräch" });
  G("mitarbeiter/20", { M: "M04", fam: "cloche-lesen", obj: "M04", uhr: "05:00", lesen: [["mitarbeiter", "heute", "mitarbeiter-cloche"], ["mitarbeiter", "plan", "mitarbeiter-schicht-bestaetigen"]], nach: [id("einsatzleiter|schicht-setzen|M04-B01-0600")],
    notiz: "La confirmation elle-même est le geste 2026-11-26|mitarbeiter|schicht-bestaetigen|M04-B01-0600#v3 ; ici, la cloche arrivée chez M04 et non chez le gemeldet.", text: "La cloche de la Schicht de référence est arrivée chez M04, qui la confirme depuis son onglet Plan" });
  G("mitarbeiter/21", { M: "M04", fam: "ist-zeit-lesen", obj: "M04", uhr: "12:05", lesen: [["mitarbeiter", "plan", "mitarbeiter-ist-zeit", "06:00-12:00"]], nach: [id("mitarbeiter|anwesenheit-feierabend|M04-B01-0600")] });
  G("mitarbeiter/22", { M: "M03", fam: "kraftstoff-motiv-lesen", obj: "nr1", uhr: "06:29", lesen: [["mitarbeiter", "kraftstoff-anfrage-motiv", "kfa-r1"]], nach: [id("mitarbeiter|schicht-bestaetigen|M03-B01-1300")],
    eingabe: { vorschlag: "Schicht B01 13:00-19:00", motivListe: ["Materialabholung", "Werkstatt", "Fahrzeugtausch"] }, notiz: "L'Anfrage elle-même est le geste 2026-11-26|mitarbeiter|kraftstoff-anfrage|nr1#v3." });
  G("mitarbeiter/23", { M: "M03", fam: "meine-woche-lesen", obj: "M03", uhr: "06:35", lesen: [["mitarbeiter", "kraftstoff-meine-woche", "kfv-mein-zahlen"]], nach: [id("mitarbeiter|kraftstoff-anfrage|nr1")] });
  G("mitarbeiter/24", { M: "M01", fam: "anmeldung-lesen", obj: "M01", uhr: "04:20", lesen: [["mitarbeiter", "anmeldung", "jg-root"]], banc: "l'écran de connexion se rend en balisage, mais la bascule de profil et la langue sont des gestes du navigateur",
    notiz: "jg-root est la classe racine de src/AuthGate.jsx, qui ne porte aucun data-anker." });
  for (const tab of ["baustellen", "bericht", "daten", "dispo", "ma", "profil", "renta", "stunden"]) {
    G("mitarbeiter/31", { M: "M05", fam: "ma-tab-lesen", obj: tab, uhr: "20:20", lesen: L(["mitarbeiter", tab, "ma-tabbar"], ["mitarbeiter", tab, `hoch474-ma-${tab}`]), deckt: [`ma-tab:${tab}`], text: `L'onglet ${tab} de l'app Mitarbeiter s'ouvre et rend son contenu` });
  }
};
