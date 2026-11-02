// 02.12 · les phrases à juger.
export default ({ G, P }) => {
  const T = "2026-12-02";
  const id = (s, t = T) => `${t}|${s}#v3`;
  const MONDE_0312 = (was) => `le monde VT2609 date ${was} du 03.12 (datensatz.json, material.ausgaben) : le jouer le 02.12 avancerait d'un jour un coût que l'oracle place le 03.12. Joué à sa date (lot K6)`;

  // CAS : deux sessions du Master, A écrit un champ neutre, B périmée est refusée
  const CAS = [
    ["plan", "planungRepository.writeWeekZusammengefuehrt", "src/legacy/App.jsx:2329", { kasten: "VT2609-B01 Frankfurt", feld: "Zusatz interne Nr.", wert: "VT2609-CAS-A" }, ["einsatzleiter", "plan", "wochenplan.zeile"]],
    ["material", "materialRepository.inventarFeld", null, { artikel: "VT2609 Absperrmaterial", feld: "notiz", wert: "VT2609-CAS-A" }, ["material", "material", "material-nachbestell-radar"]],
    ["fuel", "kraftstoffRepository.freigabeKorrigieren", null, { anfrage: "nr 26", betragFreigegeben: 300, notiz: "VT2609-CAS-A (même montant)" }, ["kraftstoff", "fuel", "kraftstoff-annehmen"]],
    ["kosten", "verwaltungRepository.kostenSpeichern", null, { position: "une Kostenposition Verwaltung du monde", betrag: "inchangé", notiz: "VT2609-CAS-A" }, ["verwaltung", "kosten", "verwaltung-kosten-erfassen"]],
    ["unterkunft", "unterkunftRepository.aendern", "src/modules/unterkunft/components/UnterkunftHaeuser.jsx:608", { unterkunft: "VT2609-U01 Mannheim", feld: "notiz", wert: "VT2609-CAS-A" }, ["unterkunft", "unterkunft-haeuser", "uh-r1"]],
  ];
  let n = 0;
  for (const [obj, tor, aufruf, ein, les] of CAS) {
    const a = G("master/0", { fam: "cas-sitzung-a", obj, uhr: `10:${String(n).padStart(2, "0")}`, tor, ...(aufruf ? { aufruf } : {}), eingabe: { sitzung: "A", ...ein }, lesen: [les],
      notiz: "Un champ neutre : le geste ne change aucun nombre de l'oracle.", text: `Session A écrit (${obj})` });
    G("master/0", { fam: "cas-sitzung-b", obj, uhr: `10:${String(n + 1).padStart(2, "0")}`, tor, ...(aufruf ? { aufruf } : {}), eingabe: { sitzung: "B, lue avant l'écriture de A", ...ein, wert: "VT2609-CAS-B" },
      refus: "version périmée : la collision est nommée, rien n'est écrasé en silence", kontrollen: ["STALE VERSION/CAS"], lesen: [les], nach: [a], banc: null, ecran: null, text: `Session B périmée refusée (${obj})` });
    n += 2;
  }
  G("master/1", { fam: "cas-verlauf-lesen", obj: "5-module", uhr: "10:15", lesen: [["teamleiter", "verlauf", "teamleiter-verlauf-lire"]], nach: [id("master|cas-sitzung-b|unterkunft")], text: "Aucun écrasement silencieux : le Verlauf garde les cinq collisions nommées" });

  // T2 ⑪ : effacer une ligne, puis une Baustelle entière
  G("einsatzleiter/6", { fam: "zeile-loeschen", obj: "B05-M02", uhr: "09:00", tor: "planungRepository.writeWeekZusammengefuehrt", aufruf: "src/legacy/App.jsx:9532", eingabe: { kasten: "VT2609-B05 Darmstadt", zeile: "M02, 03.12", bestaetigung: "la confirmation nomme ce qui part" },
    lesen: [["einsatzleiter", "plan", "wochenplan.zeile"], ["teamleiter", "verlauf", "teamleiter-verlauf-lire"]], kontrollen: ["RÜCKWEG"] });
  G("einsatzleiter/6", { fam: "zeile-wiederherstellen", obj: "B05-M02", uhr: "09:05", tor: "planungRepository.writeWeekZusammengefuehrt", aufruf: "src/legacy/App.jsx:9532", eingabe: { kasten: "VT2609-B05 Darmstadt", zeile: "M02, 03.12", rueckweg: true },
    lesen: [["einsatzleiter", "plan", "wochenplan.zeile"], ["mitarbeiter", "plan", "mitarbeiter-schicht-bestaetigen"]], nach: [id("einsatzleiter|zeile-loeschen|B05-M02")], text: "Le retour remet la ligne : le plan du monde est intact" });
  G("einsatzleiter/6", { fam: "baustelle-loeschen", obj: "kaskade", uhr: "09:10", tor: "planungRepository.writeWeekZusammengefuehrt", aufruf: "src/legacy/App.jsx:9532", eingabe: { baustelle: "une Baustelle créée par le lauf", kaskade: "liste de ce qui part" },
    lesen: [["einsatzleiter", "plan", "einsatzleiter-plan-baustelle-supprimer"]], banc: "effacer partout une Baustelle du monde détruirait les données de test (§12, décision 4) ; la cascade se joue sur la Baustelle que le lauf crée (chaîne T16, lot K7)", ecran: "même motif qu'au banc" });
  G("einsatzleiter/7", { fam: "zelle-dokument-refus", obj: "M06", uhr: "09:20", tor: "planungRepository.writeWeekZusammengefuehrt", aufruf: "src/legacy/App.jsx:9532", eingabe: { mitarbeiter: "M06", datum: "2026-12-03", baustelle: "VT2609-B02 Mannheim" },
    refus: "le document de M06 a expiré le 02.12 : le plan refuse la cellule et nomme le document et sa date", lesen: [["einsatzleiter", "plan", "einsatzleiter-plan-equipe-affecter"]], nach: [id("verwaltung|dokument-abgelaufen-lesen|M06")] });

  G("lohn/0", { fam: "buero-kalender-lesen", obj: "november", uhr: "14:00", lesen: [["lohn", "buero-kalender", "U-BK-02"], ["lohn", "buero-kalender", "U-BK-04"]], text: "Fin de mois : le Büro de novembre se relit au Büro-Kalender (saisie par exception)" });
  G("lohn/0", { fam: "buero-monat-pruefen", obj: "november", uhr: "14:10", tor: "bueroRepository.monatPruefen", eingabe: { monat: "2026-11", lignes: "les seules lignes Büro du monde" }, lesen: [["lohn", "lohnauto", "lohn-buero-pruefen", "geprüft"], ["lohn", "lohnauto", "lohn-monat-ouvrir"]], nach: [id("lohn|buero-kalender-lesen|november")] });
  G("lohn/0", { fam: "ist-klaerungen-lesen", obj: "november", uhr: "14:20", lesen: [["lohn", "lohnauto", "lm-volet-zeit"], ["lohn", "lohnauto", "lohn-klaerung-geklaert"]], text: "Les Ist sont verrouillés, les Klärungen préparées" });

  G("verwaltung/6", { fam: "dokument-abgelaufen-lesen", obj: "M06", uhr: "07:30", lesen: [["verwaltung", "dokumente", "verwaltung-radare-dokumente", "nicht planbar"], ["lohn", "lohnauto", "lohn-freigeben", "blockiert"]] });
  G("verwaltung/6", { fam: "psa-kosten", obj: "dezember", uhr: "07:40", tor: "verwaltungRepository.kostenSpeichern", eingabe: { art: "PSA & Kleidung", betrag: 200 }, lesen: [["verwaltung", "kosten", "verwaltung-kosten-erfassen"]],
    banc: "les Kosten PSA du monde (B03, B04, B05, 200 € chacune, datées du 08.12) sont posées au stock du J0 par weltBauen (welt.js:277) : les saisir encore les compterait deux fois", ecran: "même motif qu'au banc", text: "PSA-Kosten saisis (§5 P)" });
  G("verwaltung/7", { fam: "dokument-regel-lesen", obj: "M06", uhr: "07:35", lesen: [["einsatzleiter", "plan", "einsatzleiter-plan-equipe-affecter", "nicht planbar"], ["lohn", "lohnauto", "lohn-freigeben", "blockiert"]], nach: [id("verwaltung|dokument-abgelaufen-lesen|M06")] });

  G("material/0", { fam: "verlust-schaden", obj: "a14-a10-a07", uhr: "16:00", tor: "materialRepository.verlustBuchen", eingabe: { verluste: ["Werkzeugkoffer B06 (M14)", "Funkgeräte B04 (M13)"], schaden: "ATWS-Set B03 (M11)" }, lesen: [["material", "matverfolgung", "material-rueckgabe-radar"]],
    banc: MONDE_0312("ces Verluste et ce Schaden"), ecran: MONDE_0312("ces Verluste et ce Schaden"), text: "Verlust Werkzeugkoffer (B06), Funkgeräte (B04) ; Schaden ATWS-Set (B03)" });
  G("material/0", { fam: "code-unbekannt", obj: "scan", uhr: "16:10", lesen: [["material", "matverfolgung", "material-qr-scannen"]], refus: "code inconnu : le scan le dit et n'écrit rien", banc: "le scan passe par la caméra du navigateur ; le banc juge la règle du code inconnu" });
  G("material/0", { fam: "kamera-fehlt", obj: "scan", uhr: "16:15", lesen: [["material", "matverfolgung", "material-qr-scannen"]], refus: "caméra indisponible : l'écran le dit et propose la saisie à la main", banc: "la caméra est un service du navigateur" });
  G("material/1", { fam: "verlust", obj: "a14", uhr: "16:20", tor: "materialRepository.verlustBuchen", eingabe: { artikel: "VT2609 Werkzeugkoffer", baustelle: "VT2609-B06 Nürnberg", traeger: "M14", grund: "auf der Baustelle abhanden gekommen" }, lesen: [["statistiker", "statkosten", "statistiker-remontees"]],
    banc: MONDE_0312("le Verlust a14"), ecran: MONDE_0312("le Verlust a14") });
  G("material/2", { fam: "doppel-ausgabe", obj: "scan", uhr: "16:30", tor: "materialRepository.ausgabeStornieren", eingabe: { doppelScan: "deux scans du même code sous dix secondes" }, lesen: [["material", "matverfolgung", "material-qr-scannen"]], kontrollen: ["DOUBLE CLICK"],
    banc: "le monde ne porte aucune Ausgabe le 02.12 : la double Ausgabe se joue sur l'Ausgabe du monde du 03.12 (a22 ou a24), lot K6", ecran: "même motif qu'au banc" });

  G("unterkunft/0", { profil: "einsatzleiter", fam: "bett-konflikt", obj: "U03", uhr: "09:30", tor: "unterkunftRepository.belegen", aufruf: "src/modules/unterkunft/components/UnterkunftHaeuser.jsx:238", eingabe: { unterkunft: "VT2609-U03 Saarbrücken", bett: "un lit occupé", mitarbeiter: "M12" },
    refus: "conflit de Belegung : l'app avertit et n'écrit rien", lesen: [["unterkunft", "unterkunft", "unterkunft-einquartieren"]] });
  G("unterkunft/0", { fam: "auszug", obj: "U03", uhr: "09:40", tor: "unterkunftRepository.freigeben", eingabe: { unterkunft: "VT2609-U03 Saarbrücken", mitarbeiter: "M13", ab: T }, lesen: [["unterkunft", "unterkunft-haeuser", "uh-r1"], ["statistiker", "rentab", "statistiker-rentab-analysieren"]], kontrollen: ["RÜCKWEG"] });
  G("unterkunft/0", { fam: "auszug-zuruecknehmen", obj: "U03", uhr: "09:45", tor: "unterkunftRepository.belegungWiederOeffnen", aufruf: "src/modules/unterkunft/components/UnterkunftHaeuser.jsx:529", eingabe: { unterkunft: "VT2609-U03 Saarbrücken", mitarbeiter: "M13" },
    lesen: [["unterkunft", "unterkunft-haeuser", "uh-r1"]], nach: [id("unterkunft|auszug|U03")], text: "Auszug zurücknehmen : le lit redevient occupé, le coût du monde est intact" });
  G("unterkunft/0", { fam: "problem-lesen", obj: "M09", uhr: "09:50", lesen: [["unterkunft", "msgs", "unterkunft-msgs"]], nach: [id("mitarbeiter|unterkunft-problem|M09", "2026-12-01")] });

  const NK = "le signalement de M08 du 01.12 (B03)";
  G("qm/0", { fam: "nk-bewerten", obj: "M08", uhr: "08:00", tor: "nichtkonformitaetenRepository.bewerten", eingabe: { nk: NK, bewertung: "mittel" }, lesen: [["qm", "qm-uebersicht", "qm-ue-r2"]], nach: [id("mitarbeiter|abweichung-melden|M08", "2026-12-01")] });
  G("qm/0", { fam: "nk-sofortmassnahme", obj: "M08", uhr: "08:10", tor: "nichtkonformitaetenRepository.sofortmassnahme", eingabe: { nk: NK, massnahme: "Absperrung ergänzt" }, lesen: [["qm", "qm-uebersicht", "qm-ue-r2"]], nach: [id("qm|nk-bewerten|M08")] });
  G("qm/0", { fam: "nk-ursache", obj: "M08", uhr: "08:20", tor: "nichtkonformitaetenRepository.ursacheFesthalten", eingabe: { nk: NK, ursache: "Material zu spät geliefert" }, lesen: [["qm", "qm-uebersicht", "qm-ue-r2"]], nach: [id("qm|nk-sofortmassnahme|M08")] });
  G("qm/0", { fam: "nk-schliessen-zu-frueh", obj: "M08", uhr: "08:30", tor: "nichtkonformitaetenRepository.schliessen", eingabe: { nk: NK }, refus: "la clôture avant la sixième étape est refusée avec son motif", lesen: [["qm", "qm-uebersicht", "qm-ue-r2"]], nach: [id("qm|nk-ursache|M08")] });
  G("qm/1", { fam: "nk-massnahme", obj: "M08", uhr: "08:40", tor: "nichtkonformitaetenRepository.massnahmeHinzufuegen", eingabe: { nk: NK, massnahme: "Materialbestellung zwei Tage vor Einsatz", verantwortlich: "teamleiter", frist: "2026-12-06" },
    lesen: [["teamleiter", "todosall", "teamleiter-aufgabe-statut"], ["qm", "qm-uebersicht", "qm-ue-r2"]], nach: [id("qm|nk-schliessen-zu-frueh|M08")], text: "Une Maßnahme est posée avec son responsable et sa Frist ; le QM propose, il n'ordonne pas" });

  G("mitarbeiter/18", { M: "M12", fam: "startpunkt-aendern", obj: "M12", uhr: "18:00", tor: "App.setStammdaten", torOrt: "src/legacy/App.jsx:21132", eingabe: { startpunkt: "une autre adresse de M12" }, lesen: [["mitarbeiter", "profil", "mitarbeiter-meine-daten"], ["fahrgemeinschaft", "fahrgemeinschaft", "fg-analyse"]] });
  G("mitarbeiter/18", { M: "M12", fam: "startpunkt-zurueck", obj: "M12", uhr: "18:05", tor: "App.setStammdaten", torOrt: "src/legacy/App.jsx:21132", eingabe: { startpunkt: "l'adresse du monde" }, lesen: [["mitarbeiter", "profil", "mitarbeiter-meine-daten"]], nach: [id("mitarbeiter|startpunkt-aendern|M12")], text: "Le Startpunkt revient à l'adresse du monde" });
  P(id("mitarbeiter|abwesenheit-krank|M12"), { notiz: "Envoyée hors ligne : la Krankmeldung attend dans la file de l'appareil et part au retour du réseau." });
  G("mitarbeiter/18", { M: "M12", fam: "offline-logout", obj: "M12", uhr: "06:00", lesen: [["mitarbeiter", "ma", "mitarbeiter-hors-ligne"]], nach: [id("mitarbeiter|abwesenheit-krank|M12")], banc: "le réseau coupé et la file de l'appareil sont des gestes du navigateur", text: "M12 se déconnecte avec sa Krankmeldung encore en file" });
  G("mitarbeiter/18", { M: "M13", fam: "fremde-queue", obj: "M13", uhr: "06:05", lesen: [["mitarbeiter", "ma", "mitarbeiter-hors-ligne"]], refus: "la file de M12 ne part jamais sous le compte de M13", nach: [id("mitarbeiter|offline-logout|M12")], banc: "la session et la file de l'appareil sont des gestes du navigateur ; le banc juge la règle de l'auteur de la file" });
  G("mitarbeiter/18", { M: "M13", fam: "f5-doppelklick", obj: "M13", uhr: "06:10", lesen: [["mitarbeiter", "plan", "mitarbeiter-schicht-bestaetigen"]], kontrollen: [], banc: "F5 et le double clic sont des gestes du navigateur ; leur effet (rien n'écrit deux fois) est le contrôle DOUBLE CLICK des portes du jour", text: "F5 et double clic : rien ne s'écrit deux fois" });

  G("mitarbeiter/20", { M: "M11", fam: "schaden-rueckgabe", obj: "a07", uhr: "18:30", tor: "materialRepository.rueckgabeEinreichen", aufruf: "src/modules/material/components/MaterialMaBereich.jsx:524", eingabe: { artikel: "VT2609 ATWS-Set", zustand: "defekt", foto: "VT2609-Schaden.jpg" },
    lesen: [["material", "matverfolgung", "material-rueckgabe-freigeben"]], banc: MONDE_0312("le Schaden a07"), ecran: MONDE_0312("le Schaden a07") });
};
