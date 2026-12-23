// ============================================================
//  S3-PROFILE · 23.12.2026 — LES SEIZE FICHES (concept V5 §5), en données.
//
//  Par profil : `morgen` (ce que la Lage dit d'abord, dans l'ordre du §5),
//  `abend` (ce qui compte pour demain) et `auftraege` (ses trois ordres du
//  catalogue, par identifiant : un ordre retiré du catalogue rougit au banc).
//
//  Une ligne : { id, wort, eins, sicht, rechner | regeln | dazu }.
//   · `regeln`  : le compte est celui de la file unique, jamais refait ici ;
//   · `rechner` : un calcul pur de rechner.js ;
//   · `sicht`   : l'écran où cela se règle. Le profil ne l'ouvre pas → la
//                 ligne n'existe pas pour lui (aucun droit élargi).
//   · `gut`     : ce que dit la ligne quand il n'y a rien.
//   · `stand`   : un état du jour, pas une chose à faire : il ne passe jamais
//                 devant ce qui presse et ne compte pas comme offen.
// ============================================================
const Z = (id, wort, sicht, wie, mehr = {}) => Object.freeze({ id, wort, sicht, ...wie, ...mehr });
const R = (...regeln) => ({ regeln });
const C = (rechner) => ({ rechner });
const STAND = { stand: true };

const ENTSCHEIDEN = (regeln) => Z("entscheiden", "Zu entscheiden", null, R(...regeln), { gut: "Keine Entscheidung wartet" });
const EINSATZ = (sicht = "plan", wort = "Heute im Einsatz") => Z("einsatz", wort, sicht, C("einsatzAm"), STAND);
const KETTEN = (sicht = "abwesenheiten") => Z("ketten", "Laufende Ketten", sicht, C("kettenLaufen"), STAND);
const RADAR = (sicht) => Z("radar", "Lücken in der Audit-Probe", sicht, C("radar"));
const LEKTION = (sicht) => Z("lektion", "Das haben wir hier gelernt", sicht, C("lektionen"), { stand: true, gut: "Keine Lektion für diese Baustellen" });
const POSTEN = Z("posten", "Offene Posten in 72 Stunden", "plan", C("postenOffen"), { gut: "Alle Posten der nächsten 72 Stunden sind besetzt" });
const UNBEST = Z("unbestaetigt", "Nicht bestätigt, Beginn in 24 Stunden", "unbest", C("unbestaetigt24"), { gut: "Alle haben bestätigt" });

export const PROFIL_FICHE = Object.freeze({
  einsatzleiter: {
    morgen: [POSTEN, UNBEST,
      Z("ruhe", "Zu wenig Ruhe zwischen zwei Schichten", "plan", C("ruheZuKurz"), { gut: "Alle Ruhezeiten passen" }),
      Z("ohne_uhrzeit", "Schichten ohne Uhrzeit", "plan", C("ohneUhrzeit")),
      Z("problem", "Schichten mit Problem", "plan", R("schicht_problem", "problem_gemeldet")),
      Z("tausch", "Tausch zu entscheiden", "antr", R("tausch_offen")),
      Z("abwesend", "Abwesenheiten ungeklärt", "abwesenheiten", R("abwesenheit_offen")),
      Z("versorgung", "Material, Bett oder Fahrt fehlt", "plan", R("material_nicht_bereit", "unterkunft_fehlt", "fahrt_nach_planaenderung")),
      KETTEN(), LEKTION("plan")],
    abend: [UNBEST, POSTEN, EINSATZ("plan", "Morgen im Einsatz")],
    auftraege: ["plan-a6", "plan-a8", "plan-a2"],
  },
  teamleiter: {
    morgen: [ENTSCHEIDEN(["schicht_problem", "kontrolle_offen", "bericht_kritisch", "aufgabe_blockiert"]),
      Z("ohne_zustaendige", "Aufgaben ohne Verantwortliche", "todosall", C("aufgabenOhneZustaendige"), { gut: "Jede Aufgabe hat jemanden" }),
      Z("ueberfaellig", "Überfällige Aufgaben", "todosall", R("aufgabe_ueberfaellig")),
      Z("durchfuehrung", "Schichten ohne Rückmeldung „gemacht“", "durchfuehrung", C("durchfuehrungOffen"), { gut: "Jede Schicht der letzten 7 Tage ist geklärt" }),
      Z("abweichungen", "Abweichungen über der Frist", "abweichungen", R("nk_frist_ueberschritten")),
      RADAR("projekte"), LEKTION("projekte"), EINSATZ()],
    abend: [Z("durchfuehrung", "Schichten ohne Rückmeldung „gemacht“", "durchfuehrung", C("durchfuehrungOffen")), POSTEN, EINSATZ("plan", "Morgen im Einsatz")],
    // §5 nomme « Audit-Probe » et « Lektion » : leur écran (qmcockpit) ne lui est pas ouvert. Droits d'aujourd'hui, donc deux autres.
    auftraege: ["koo-a1", "qm-a2", "plan-a6"],
  },
  chefin: {
    morgen: [ENTSCHEIDEN(["bericht_kritisch", "aufgabe_blockiert", "nk_wirksamkeit_offen", "ln_abgelehnt"]),
      EINSATZ(), POSTEN,
      Z("rechnung_fehlt", "Leistung ohne Rechnung", "plan", R("rechnung_fehlt")),
      Z("rechnung_ueber", "Rechnungen überfällig", "finanzen", R("rechnung_ueberfaellig")),
      Z("ln", "Offene Leistungsnachweise der Woche", "ln", R("ln_fehlt")),
      Z("los", "Aufträge knapp am Soll", "projekte", C("losKnapp"), { gut: "Kein Auftrag ist knapp" }),
      Z("varianten", "Varianten zu entscheiden", "projekte", C("variantenOffen"))],
    abend: [POSTEN, EINSATZ("plan", "Morgen im Einsatz")],
    auftraege: ["pro-a1", "wi-a4", "wi-a1"],
  },
  lohn: {
    // Des comptes et des dossiers : ni montant, ni paie d'une personne.
    morgen: [Z("monat", "Was den Monatsabschluss blockiert", "lohnmonat", R("monat_nicht_abschliessbar")),
      Z("ist", "Ist-Stunden weichen vom Plan ab", "lohnmonat", R("lohn_ist_abweichung"), { nurZahl: true }),
      Z("abrechnung", "Abrechnungen noch nicht angesehen", "durchfuehrung", R("lohn_abrechnung_ungesehen"), { nurZahl: true }),
      Z("durchfuehrung", "Schichten ohne Rückmeldung „gemacht“", "durchfuehrung", C("durchfuehrungOffen")),
      Z("belege", "Tankbelege fehlen", "fuel", R("beleg_fehlt")),
      Z("abwesend", "Abwesenheiten ungeklärt", "abwesenheiten", R("abwesenheit_offen"))],
    abend: [Z("durchfuehrung", "Schichten ohne Rückmeldung „gemacht“", "durchfuehrung", C("durchfuehrungOffen")),
      Z("belege", "Tankbelege fehlen", "fuel", R("beleg_fehlt"))],
    auftraege: ["lohn-a6", "lohn-a1", "lohn-a3"],
  },
  verwaltung: {
    morgen: [Z("planbar", "Nicht planbare Mitarbeiter", "dokumente", R("ma_nicht_planbar", "pflicht_vor_einsatz")),
      Z("nachweis", "Nachweise laufen ab", "dokumente", R("nachweis_laeuft_ab"), { stufen: true }),
      Z("antraege", "Abwesenheiten zu beantworten", "antr", C("antraegeOffen"), { gut: "Alle Anträge sind beantwortet" }),
      Z("bg", "Unfallanzeige: Frist 3 Tage", "medizinisch", R("bg_anzeige_frist")),
      Z("neu", "Neu im Haus, 30 Tage davor und danach", "stamm", C("neueLeute"), STAND),
      Z("dokument", "Auffällige Dokumente", "datencenter", R("dokument_auffaelligkeit"))],
    abend: [Z("antraege", "Abwesenheiten zu beantworten", "antr", C("antraegeOffen")),
      Z("planbar", "Nicht planbare Mitarbeiter", "dokumente", R("ma_nicht_planbar", "pflicht_vor_einsatz"))],
    auftraege: ["pers-a1", "pers-a2", "pers-a3"],
  },
  material: {
    morgen: [Z("raus", "Heute auszugeben", "material", C("materialRaus"), { gut: "Heute geht nichts mehr raus" }),
      Z("bereit", "Material nicht bereit oder nicht erhalten", "material", R("material_nicht_bereit")),
      Z("zurueck", "Rückgabe überfällig", "matverfolgung", R("material_rueckgabe_ueberfaellig")),
      Z("bestand", "Bestand unter der Mindestmenge", "material", R("bestand_niedrig")),
      Z("naechste", "Bedarf der nächsten Woche", "material", C("materialNaechsteWoche"), { stand: true, gut: "Für die nächste Woche ist kein Material geplant" })],
    abend: [Z("raus", "Für morgen vorzubereiten", "material", C("materialRaus"), { gut: "Für morgen ist nichts vorzubereiten" }),
      Z("zurueck", "Rückgabe überfällig", "matverfolgung", R("material_rueckgabe_ueberfaellig"))],
    auftraege: ["mat-a1", "mat-a2", "mat-a3"],
  },
  fuhrpark: {
    morgen: [Z("bedarf", "Schichten ohne passendes Fahrzeug", "fzzuord", R("fahrzeug_bedarf")),
      Z("doppelt", "Fahrzeug doppelt vergeben, 7 Tage", "fzzuord", C("fahrzeugDoppelt"), { gut: "Kein Fahrzeug ist doppelt vergeben" }),
      Z("tuev", "TÜV läuft ab", "fzwartung", R("fahrzeug_tuev_laeuft_ab")),
      Z("schein", "Führerschein läuft ab", "fzfuehrerschein", R("fuehrerschein_laeuft_ab")),
      Z("protokoll", "Übergabe-Protokoll fehlt", "fzprotokoll", C("protokollFehlt"), { gut: "Alle Protokolle sind da" }),
      Z("frei", "Freie Fahrzeuge heute", "fzzuord", C("fahrzeugeFrei"), STAND)],
    abend: [Z("bedarf", "Schichten ohne passendes Fahrzeug", "fzzuord", R("fahrzeug_bedarf")),
      Z("protokoll", "Übergabe-Protokoll fehlt", "fzprotokoll", C("protokollFehlt")),
      Z("frei", "Freie Fahrzeuge morgen", "fzzuord", C("fahrzeugeFrei"), STAND)],
    auftraege: ["fz-a1", "fz-a2", "fz-a3"],
  },
  kraftstoff: {
    morgen: [Z("eilig", "Tankanfragen für heute und morgen", "fuel", C("tankEilig"), { gut: "Keine eilige Anfrage" }),
      Z("anfragen", "Offene Tankanfragen", "fuel", R("kraftstoff_offen")),
      Z("belege", "Tankbelege fehlen", "fuel", R("beleg_fehlt")),
      Z("salden", "Konten im Minus", "fuel", C("saldenOffen"), { gut: "Kein Konto ist im Minus" }),
      Z("tank_doppelt", "Tankgeld zweimal für dieselbe Schicht", "fuel", C("tankDoppelt"), { gut: "Jede Schicht hat nur ein Tankgeld" }),
      Z("tank_auffaellig", "Verbrauch passt nicht zur Strecke oder zum Beleg", "fuel", C("tankAuffaellig"), { gut: "Kein Verbrauch fällt auf" }),
      Z("beleg_doppelt", "Tankbeleg sieht aus wie ein anderer", "fuel", C("belegDoppelt"), { gut: "Kein Beleg ist doppelt" })],
    abend: [Z("eilig", "Tankanfragen für heute und morgen", "fuel", C("tankEilig")), Z("belege", "Tankbelege fehlen", "fuel", R("beleg_fehlt"))],
    auftraege: ["fuel-a1", "fuel-a2", "fuel-a4"],
  },
  unterkunft: {
    morgen: [Z("bett", "Ein Bett fehlt", "unterkunft", R("unterkunft_fehlt"), { gut: "Alle haben ein Bett" }),
      Z("wechsel", "Heute Einzug oder Auszug", "unterkunft", C("bettenWechsel"), { gut: "Heute zieht niemand ein oder aus" }),
      Z("kandidat", "Unterkunft vorgeschlagen, noch nicht entschieden", "unterkunft", C("bettenKandidaten"), { gut: "Jeder Vorschlag ist entschieden" }),
      Z("unklar", "Unterkunft nicht beurteilbar, Angaben fehlen", "unterkunft", C("bettenUnklar"), { gut: "Alle Fälle sind beurteilbar" }),
      Z("frei", "Freie Betten heute", "unterkunft", C("bettenFrei"), STAND)],
    abend: [Z("wechsel", "Morgen Einzug oder Auszug", "unterkunft", C("bettenWechsel"), { gut: "Morgen zieht niemand ein oder aus" }),
      Z("bett", "Ein Bett fehlt", "unterkunft", R("unterkunft_fehlt")),
      Z("frei", "Freie Betten morgen", "unterkunft", C("bettenFrei"), STAND)],
    auftraege: ["unt-a1", "unt-a2", "unt-a3"],
  },
  fahrgemeinschaft: {
    morgen: [Z("pruefen", "Fahrten nach Planänderung prüfen", "fahrgemeinschaft", R("fahrt_nach_planaenderung"), { gut: "Keine Fahrt ist zu prüfen" }),
      Z("platz", "Heute ohne eingetragene Fahrt", "fahrgemeinschaft", C("ohnePlatz"), { gut: "Alle haben heute eine Fahrt" }),
      Z("abfahrt", "Abfahrten heute", "fahrgemeinschaft", C("abfahrten"), STAND)],
    abend: [Z("platz", "Morgen ohne eingetragene Fahrt", "fahrgemeinschaft", C("ohnePlatz"), { gut: "Alle haben morgen eine Fahrt" }),
      Z("abfahrt", "Abfahrten morgen", "fahrgemeinschaft", C("abfahrten"), STAND)],
    auftraege: ["fg-a1", "fg-a2", "fg-a4"],
  },
  statistiker: {
    morgen: [Z("kosten", "Kosten ohne Baustelle", "statzuord", C("kostenOffen"), { gut: "Alle Kosten sind zugeordnet" }),
      Z("ohne_lv", "Stunden ohne LV-Position", "projekte", R("stunden_ohne_lv")),
      Z("befunde", "Offene Befunde", "finanzen", C("befundeOffen"), { gut: "Kein Befund ist offen" }),
      EINSATZ("plan")],
    abend: [Z("kosten", "Kosten ohne Baustelle", "statzuord", C("kostenOffen")), EINSATZ("plan", "Morgen im Einsatz")],
    auftraege: ["wi-a2", "wi-a3", "wi-a5"],
  },
  lnb: {
    morgen: [Z("fehlt", "Offene Leistungsnachweise der Woche", "ln", R("ln_fehlt")),
      Z("abgelehnt", "Vom Kunden abgelehnt oder zu korrigieren", "ln", R("ln_abgelehnt", "ln_korrektur_angefordert")),
      Z("ruecklauf", "Rücklauf zu prüfen", "ln", R("ln_ruecklauf_zu_pruefen", "ln_zuordnung_abweichung")),
      Z("scan", "Scans ohne Zuordnung", "ln", R("ln_scan_ohne_zuordnung")),
      Z("unterschrift", "Unterschrift oder Empfänger fehlt", "ln", R("ln_unterschrift_fehlt", "ln_freigabe_ohne_empfaenger")),
      Z("vorlage", "Kunde ohne gewählte LN-Vorlage", "ln", C("kundeOhneVorlage"), { gut: "Jeder Kunde im Plan hat seine Vorlage" }),
      Z("rechnung", "Leistung ohne Rechnung", "plan", R("rechnung_fehlt")), LEKTION("ln")],
    abend: [Z("fehlt", "Offene Leistungsnachweise der Woche", "ln", R("ln_fehlt")), EINSATZ("plan", "Morgen im Einsatz")],
    auftraege: ["ln-a1", "ln-a2", "ln-a4"],
  },
  projektmanager: {
    morgen: [Z("lv", "Aufträge fast ausgeschöpft", "projekte", R("lv_alarm")),
      Z("los", "Lose knapp am Soll", "projekte", C("losKnapp"), { gut: "Kein Los ist knapp" }),
      Z("nachtrag", "Nachträge einzureichen", "projekte", C("nachtraegeOffen"), { gut: "Kein Nachtrag wartet auf dich" }),
      Z("ohne_lv", "Stunden ohne LV-Position", "projekte", R("stunden_ohne_lv")),
      Z("varianten", "Varianten zu entscheiden", "projekte", C("variantenOffen")),
      Z("warten", "Nachträge beim Kunden", "projekte", C("nachtraegeWarten"), STAND),
      Z("soll_ist", "Soll und Ist je Los", "projekte", C("sollIst"), { stand: true, gut: "Kein Auftrag mit LV" }),
      KETTEN("projekte"), RADAR("projekte")],
    abend: [Z("nachtrag", "Nachträge einzureichen", "projekte", C("nachtraegeOffen")), EINSATZ("plan", "Morgen im Einsatz")],
    auftraege: ["pro-a1", "pro-a2", "pro-a3"],
  },
  qm: {
    morgen: [Z("frist", "Maßnahmen über der Frist", "abweichungen", R("nk_frist_ueberschritten")),
      Z("wirksam", "Wirksamkeit zu prüfen", "abweichungen", R("nk_wirksamkeit_offen")),
      Z("bewerten", "Abweichungen zu bewerten", "abweichungen", R("nk_bewertung_offen")),
      Z("kontrolle", "Kontrollen zu vervollständigen", "qmcockpit", R("kontrolle_offen")),
      Z("nachweis", "Nachweis fehlt vor der Schicht", "qmcockpit", R("ma_nicht_planbar", "pflicht_vor_einsatz")),
      RADAR("qmcockpit")],
    abend: [Z("frist", "Maßnahmen über der Frist", "abweichungen", R("nk_frist_ueberschritten")), EINSATZ("plan", "Morgen im Einsatz")],
    auftraege: ["qm-a1", "qm-a2", "qm-a3"],
  },
  master: {
    morgen: [Z("rechte", "Zuständige ohne Recht", "stamm", R("traeger_ohne_recht")),
      Z("blockiert", "Blockierte Aufgaben", "todosall", R("aufgabe_blockiert")),
      Z("fehler", "Fehler der App auf diesem Gerät, 24 Stunden", "diagnose", C("appFehler"), { gut: "Kein Fehler auf diesem Gerät" }),
      Z("doppelt", "Doppelte Mitarbeiter-Akten", "stamm", C("doppelteNamen"), { gut: "Keine Akte ist doppelt" }),
      Z("dokument", "Auffällige Dokumente", "datencenter", R("dokument_auffaelligkeit")),
      POSTEN, Z("seit_gestern", "Geändert seit gestern", "verlauf", C("seitGestern"), { stand: true, gut: "Seit gestern hat sich nichts geändert" }), EINSATZ()],
    abend: [Z("fehler", "Fehler der App auf diesem Gerät, 24 Stunden", "diagnose", C("appFehler")), POSTEN, EINSATZ("plan", "Morgen im Einsatz")],
    auftraege: ["sys-a1", "sys-a2", "sys-a4"],
  },
  mitarbeiter: {
    // Sa matinée vient de `lageMitarbeiter` (maTag.js) : ni file, ni écran de bureau.
    morgen: [], abend: [], auftraege: ["ma-a1", "ma-a2", "ma-a3"],
  },
});
export const FICHE_PROFILE = Object.freeze(Object.keys(PROFIL_FICHE));
