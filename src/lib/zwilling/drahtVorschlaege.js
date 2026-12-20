// ============================================================
//  ZWILLING · LES LIENS PROPOSÉS (concept Josan-Netz §12 ; recherche approfondie du 28.11).
//
//  CE SONT DES PROPOSITIONS, PAS DES FAITS (condition 3 du coordinateur) : chaque ligne est une question pour
//  la propriétaire (oui / non / correction). Rien ne les applique : `verdrahten({ draehte })` les lit pour
//  contrôler et simuler, `reaktion` en tire des propositions au niveau 1. Une ligne validée garde son `id`.
//
//  Sources de la recherche (inventaires du 28.11, hors dépôt) : 322 types de Glocke côté app, 53 côté
//  serveur, 24 tâches planifiées, 406 gestes d'utilisateurs, 213 cycles de vie, 11 Ketten, 48 Abläufe de prod.
//
//  Règles de câblage retenues :
//   1. un fait = UN déclencheur : quand une Glocke double une règle de la file, on câble la règle ;
//   2. un ÉVÉNEMENT démarre, pas la fin d'un autre Ablauf, quand l'événement existe (ex. LN acceptée →
//      facturation, au lieu de « fin de LN-Anforderung ») : un LN qui arrive sans relance compte aussi ;
//   3. une étape qui EST un autre Ablauf (ex. « Sicherungspläne erstellen » dans Neuer Auftrag) l'ouvre
//      comme sous-Ablauf (`schritt:`) ; sa fin renseigne l'étape ; aucun doublon de travail ;
//   4. une Kette du code démarre l'Ablauf qui la complète (« Ergänzung zur Kette ») ;
//   5. la paie reste un NOM : un lien qui touche la paie porte `schutz: ["paie"]` → niveau 0, toujours ;
//   6. `wenn` = la condition, écrite pour la propriétaire ; le moteur ne la juge pas, il la montre.
//
//  Ids d'Ablauf : ceux de la prod (export du 28.11, 48 modèles). Aucun nom de personne.
// ============================================================

const s = (id, von, nach, extra = {}) => Object.freeze({ id, von, nach, wirkung: "startet", ...extra });
const m = (id, von, nach, extra = {}) => Object.freeze({ id, von, nach, wirkung: "meldet", ...extra });
const b = (id, von, nach, extra = {}) => Object.freeze({ id, von, nach, wirkung: "beendet", ...extra });

/** A. Un fait démarre un Ablauf. */
const START = [
  // — Personal, Planung —
  s("S01", "kalender:woechentlich", "wochenplan_bestaetigung", { wenn: "jede KW, sobald der Plan gesendet wird" }),
  s("S02", "regel:tausch_offen", "schicht_tausch"),
  s("S03", "glocke:ma_absage", "abwesenheit_ersatz"),
  s("S04", "kette:abwesenheit", "abwesenheit_ersatz", { frage: "Ergänzung zur Kette: mit der Kette starten?" }),
  s("S05", "glocke:antrag_neu", "abwesenheit_ersatz", { serverPruefbar: false, art: "krank", wenn: "Antragsart Krankmeldung", frage: "Krankmeldung ist ein Abwesenheits-Signal: nur als Name" }),   // M9 (30.11) : schutz « paie » retiré — Inhaberin 30.11 « oui les 7 » (S05, S08, S09, F01, F02, R37, B05) ; niveau ≤ 1, proposer seulement ; M9 L5b (30.11) : la VRAIE cloche d'une Krankmeldung — antrag_neu (App.jsx:19758, abwesenheit/wirkung.js:142), filtrée par l'art « krank » ; serverPruefbar: false (G1 : la lage ne porte pas l'art) ; schutz « paie » et niveau 0 inchangés (hier : glocke:antrag_krank, émise par la démo seule)
  s("S06", "glocke:krank_aus_durchfuehrung", "abwesenheit_ersatz", { schutz: ["paie"] }),
  s("S07", "glocke:arbeitsunfall", "arbeitsunfall", { schutz: ["person"] }),
  s("S08", "glocke:antrag_neu", "urlaub_antrag", { serverPruefbar: false, wenn: "Antragsart Urlaub" }),   // M9 (30.11) : schutz « paie » retiré — Inhaberin 30.11 « oui les 7 » (S05, S08, S09, F01, F02, R37, B05) ; niveau ≤ 1, proposer seulement
  s("S09", "glocke:antrag_neu", "vorschuss", { serverPruefbar: false, art: "vorschuss", wenn: "Antragsart Vorschuss", schutz: ["geld"] }),   // M9 (30.11) : schutz « paie » retiré — Inhaberin 30.11 « oui les 7 » (S05, S08, S09, F01, F02, R37, B05) ; niveau ≤ 1, proposer seulement ; M9 L5b (30.11) : la VRAIE cloche d'un Vorschuss neuf — antrag_neu « Neuer Vorschuss-Antrag » (antraege/repository.js:426), filtrée par l'art « vorschuss », objet « antrag:<id> » sans montant ; serverPruefbar: false (G1) ; schutz « paie » et niveau 0 inchangés (hier : glocke:vorschuss, jamais émise)
  s("S10", "glocke:antrag_neu", "mitarbeitergespraech", { serverPruefbar: false, wenn: "Antragsart Gespräch oder Sonstiges", schutz: ["person"] }),
  s("S11", "ereignis:antrag:auslagen", "auslagen", { schutz: ["geld"], frage: "Es gibt im Code KEINE Antragsart Auslagen: anlegen?" }),
  s("S12", "kette:aufnahme", "neueinstellung", { schutz: ["person"] }),
  s("S13", "ereignis:verwaltung:austritt", "austritt", { wenn: "Austritt-Geste der letzten 30 Tage (Kaskaden-Journal ; D2, M3 28.11 ; Schalter tagesbericht:netz_austritt)", schutz: ["person"], frage: "Austritt sendet heute keine Glocke" }),
  s("S14", "regel:nachweis_laeuft_ab", "nachweis_ablauf"),
  s("S15", "regel:pflicht_vor_einsatz", "nachweis_ablauf"),
  s("S16", "regel:ma_nicht_planbar", "nachweis_ablauf"),
  s("S17", "kette:erneuerung_nachweis", "nachweis_ablauf"),
  s("S18", "glocke:unterweisung_faellig", "unterweisung_schulung", { wenn: "14 / 3 / 0 Tage vor Ablauf (Server)" }),
  // — Baustelle, Qualität —
  s("S20", "glocke:machbarkeit_angenommen", "neue_baustelle"),
  s("S21", "kette:neuer_auftrag", "neue_baustelle"),
  s("S22", "regel:schicht_problem", "problem_baustelle"),
  s("S23", "glocke:ma_problem", "problem_baustelle", { frage: "Gleicher Fakt wie schicht_problem? Dann nur einer" }),
  s("S24", "glocke:ma_notfall", "problem_baustelle", { wenn: "sofort (kritisch)" }),
  s("S25", "glocke:bautagebuch_behinderung", "problem_baustelle"),
  s("S26", "regel:kontrolle_offen", "qualitaet_baustelle"),
  s("S27", "regel:nk_bewertung_offen", "nichtkonformitaet"),
  s("S28", "glocke:nichtkonformitaet_qm_neu", "nichtkonformitaet", { wenn: "Abweichung von einem MA gemeldet" }),
  s("S29", "kette:audit_probe", "audit_probe"),
  s("S30", "kette:baustellenende", "baustellenende"),
  s("S31", "ereignis:plan:baustelle_abgeschlossen", "baustellenende", { wenn: "Baustelle auf « abgeschlossen » gesetzt, in den letzten 30 Tagen (D2, M3 28.11 ; Schalter tagesbericht:netz_baustelle_abgeschlossen)", frage: "Heute startet die Kette nur von Hand aus der Akte" }),
  s("S32", "kalender:jaehrlich", "audit_probe", { frage: "Jährliche Audit-Probe ohne Anlass?" }),
  // — LN, Rechnung, Projekt —
  s("S40", "regel:ln_fehlt", "ln_anforderung"),
  s("S41", "glocke:ln_akzeptiert", "einsatz_zur_rechnung", { wenn: "LN akzeptiert (auch ohne Anforderung eingegangen)" }),
  s("S42", "regel:lv_alarm", "nachtrag"),
  s("S43", "ereignis:rechnung:ausgang_ueberfaellig", "rechnung_verfolgung", { wenn: "Zahlungsziel seit 1 bis 60 Tagen überschritten, weder bezahlt noch storniert (D2, M3 28.11 ; Schalter tagesbericht:netz_rechnung_ueberfaellig)", frage: "Signal fehlt: Zahlungsziel überschritten (rechnung_bezahlt gibt es nur in der Demo)" }),
  s("S44", "ereignis:rechnung:storno", "storno_ausgangsrechnung", { wenn: "Rechnung im Register storniert, Rechnungsdatum der letzten 60 Tage (D2, M3 28.11 ; Schalter tagesbericht:netz_rechnung_storno)", schutz: ["kunde"], frage: "Storno hat heute keinen Geste/Signal" }),
  s("S45", "ereignis:rechnung:eingang", "eingangsrechnung", { wenn: "Rechnung ohne eigenes Ablauf (nicht Material, Miete, Unterkunft, Werkstatt)", frage: "Signal fehlt: Eingangsrechnung eingegangen" }),
  s("S46", "kalender:monatlich", "projekt_controlling", { wenn: "am 1. Werktag des Monats (D4, M3 28.11)" }),
  s("S47", "kalender:monatlich", "monatsabschluss_lohn"),   // M9 P6 (30.11) : schutz « paie » retiré (Inhaberin 30.11, recadrage coordination : S47 et R38 seuls) — ne lit que le calendrier et les fériés, propose « monatlich:AAAA-MM », jamais un montant ni une personne ; le niveau 1 vient de la décision écrite par la coordination (hier : schutz paie → toujours 0)
  s("S48", "kalender:monatlich", "ust_bwa"),
  s("S49", "kalender:jaehrlich", "jahresabschluss"),
  // — Fuhrpark, Kraftstoff —
  s("S50", "regel:fahrzeug_tuev_laeuft_ab", "fahrzeug"),
  s("S51", "kette:erneuerung_tuev", "fahrzeug"),
  s("S52", "ereignis:fuhrpark:wartung_faellig", "fahrzeug", { wenn: "geplante Wartung in den nächsten 30 Tagen (D2, M3 28.11 ; Schalter tagesbericht:netz_wartung)", frage: "Signal fehlt: Wartung (keine Frist im Code)" }),
  s("S53", "ereignis:fuhrpark:versicherung_faellig", "fahrzeug", { wenn: "aktive Police endet in 60 Tagen, ohne Folgepolice (D2, M3 28.11 ; Schalter tagesbericht:netz_versicherung)", frage: "Signal fehlt: Versicherung" }),
  s("S96", "ereignis:fuhrpark:tuev_faellig", "fahrzeug", { wenn: "HU/TÜV des Fahrzeugs fällig in den nächsten 30 Tagen (oder seit höchstens 30 Tagen abgelaufen), Fahrzeug nicht stillgelegt (D2, M3 29.11 ; Schalter tagesbericht:netz_tuev)" }),
  s("S54", "regel:fuehrerschein_laeuft_ab", "fuehrerschein_kontrolle"),
  s("S55", "kette:erneuerung_fuehrerschein", "fuehrerschein_kontrolle"),
  s("S56", "kalender:halbjaehrlich", "fuehrerschein_kontrolle", { wenn: "im Januar und Juli, am 1. Werktag (D4, M3 28.11)" }),
  s("S57", "regel:fahrzeug_bedarf", "fahrzeug_nehmen"),
  s("S58", "glocke:fz_anfrage", "fahrzeug_nehmen"),
  s("S59", "glocke:fahrzeug_entzogen", "fahrzeug_rueckgabe"),
  s("S60", "glocke:fz_panne", "fahrzeug_schaden", { wenn: "Panne, Schaden oder Unfall" }),
  s("S61", "glocke:fahrgemeinschaft_fahrzeug_problem", "fahrzeug_schaden"),
  s("S62", "glocke:fz_protokoll", "fahrzeug_schaden", { serverPruefbar: false, wenn: "Rückgabe-Protokoll mit Mangel", frage: "Heute nicht verdrahtet" }),
  s("S97", "ereignis:fuhrpark:rueckgabe_mangel", "fahrzeug_schaden", { wenn: "Rückgabe-Protokoll mit neuem Mangel (nicht aus dem letzten Protokoll übernommen), in den letzten 30 Tagen, nicht widerrufen (D2, M3 29.11 ; Schalter tagesbericht:netz_rueckgabe_mangel)" }),
  s("S63", "ereignis:fuhrpark:bussgeld", "strafzettel", { wenn: "Bußgeld-Ereignis der letzten 30 Tage (D2, M3 28.11 ; Schalter tagesbericht:netz_bussgeld)", frage: "Bußgeld sendet heute keine Glocke" }),
  s("S64", "regel:kraftstoff_offen", "tankbeleg"),
  s("S65", "regel:beleg_fehlt", "tank_beleg_fehlt"),
  s("S66", "glocke:tankbeleg_verloren_gemeldet", "tank_beleg_fehlt"),
  s("S67", "kalender:monatlich", "tank_kontrolle"),
  s("S68", "glocke:fahrgemeinschaft_fahrer_ausgefallen", "fahrgemeinschaft_ausfall"),
  s("S69", "glocke:fahrgemeinschaft_fahrer_fehlt", "fahrgemeinschaft_ausfall"),
  s("S70", "regel:fahrt_nach_planaenderung", "fahrgemeinschaft_ausfall", { wenn: "Fahrer betroffen", frage: "Passt nur teilweise" }),
  // — Material —
  s("S80", "regel:material_nicht_bereit", "material_verlust"),
  s("S81", "glocke:material_verlust_ma", "material_verlust"),
  s("S82", "glocke:verlust_nachtraeglich", "material_verlust"),
  s("S83", "glocke:material_uebergabe_fehlgeschlagen", "material_verlust"),
  s("S84", "regel:bestand_niedrig", "materialbestellung"),
  s("S85", "kette:erneuerung_material", "materialbestellung", { frage: "Erneuerung Material = Bestellung?" }),
  s("S86", "glocke:material_mitgenommen", "material_qr", { wenn: "per QR genommen" }),
  s("S87", "glocke:material_rueckgabe_pruefung", "material_qr", { wenn: "per QR zurückgegeben" }),
  s("S88", "ereignis:projektierung:geprueft", "mietmaterial", { wenn: "Mietmaterial im geprüften Plan — Plan geprüft in den letzten 30 Tagen (D2, M3 28.11 ; Schalter tagesbericht:netz_projektierung_geprueft)", frage: "Projektierung geprüft meldet heute nichts an Material" }),
  // — Unterkunft —
  s("S90", "regel:unterkunft_fehlt", "unterkunft"),
  s("S91", "glocke:unterkunft_vertrag_ablauf", "unterkunft_auszug", { wenn: "60 Tage vor Vertragsende (Server)" }),
  s("S92", "glocke:unterkunft_leerstand_warnung", "unterkunft_auszug"),
  s("S93", "glocke:unterkunft_problem", "unterkunft_problem"),
  // — Verbesserung —
  s("S95", "glocke:qm_nachfass", "prozess_verbesserung", { frage: "Nachfassen ohne Wirkung → Prozess verbessern?" }),
];

/** B. Une étape EST un sous-Ablauf : son ouverture le démarre, sa fin la renseigne « erledigt ». */
const UNTER = [
  s("U01", "schritt:neue_baustelle#2", "sicherungsplan"),
  s("U02", "schritt:neue_baustelle#3", "fahrzeug_nehmen"),
  s("U03", "schritt:neue_baustelle#4", "unterkunft", { wenn: "Unterkunft nötig" }),
  s("U04", "schritt:neue_baustelle#5", "qualitaet_baustelle"),
  s("U05", "schritt:arbeitsunfall#4", "nichtkonformitaet"),
  s("U06", "schritt:austritt#3", "fahrzeug_rueckgabe", { wenn: "Fahrzeug zugeordnet" }),
  s("U07", "schritt:austritt#5", "unterkunft_auszug", { wenn: "Unterkunft belegt" }),
  s("U08", "schritt:baustellenende#2", "fahrzeug_rueckgabe"),
  s("U09", "schritt:material_verlust#5", "materialbestellung", { wenn: "Ersatz nötig" }),
  s("U10", "schritt:neueinstellung#3", "materialbestellung", { wenn: "PSA nicht auf Lager" }),
  s("U11", "schritt:neueinstellung#5", "unterkunft_einzug", { wenn: "Unterkunft nötig" }),
  s("U12", "schritt:wochenplan_bestaetigung#3", "unterkunft_einzug", { wenn: "neuer Bewohner" }),
  s("U13", "schritt:wochenplan_bestaetigung#2", "fahrzeug_nehmen", { wenn: "Fahrzeug fehlt" }),
  s("U14", "schritt:nachtrag#5", "rechnung_verfolgung", { wenn: "abgerechnet und nicht bezahlt bei Fälligkeit" }),
  s("U15", "schritt:qualitaet_baustelle#4", "unterweisung_schulung", { wenn: "Schulungsnachweis fehlt" }),
  s("U16", "schritt:projekt_controlling#4", "nachtrag", { wenn: "Mehrleistung erkannt" }),
  s("U17", "schritt:unterkunft#2", "tank_kontrolle", { wenn: "Fahrtkosten statt Unterkunft", frage: "Abwägung Tankgeld/Unterkunft: eigener Ablauf?" }),
];

/** C. La fin d'un Ablauf démarre le suivant (seulement quand aucun événement ne porte déjà le fait). */
const FOLGE = [
  s("F01", "ende:arbeitsunfall", "abwesenheit_ersatz", { wenn: "arbeitsunfähig" }),   // M9 (30.11) : schutz « paie » retiré — Inhaberin 30.11 « oui les 7 » (S05, S08, S09, F01, F02, R37, B05) ; niveau ≤ 1, proposer seulement
  s("F02", "ende:urlaub_antrag", "abwesenheit_ersatz", { wenn: "genehmigt und Schichten geplant" }),   // M9 (30.11) : schutz « paie » retiré — Inhaberin 30.11 « oui les 7 » (S05, S08, S09, F01, F02, R37, B05) ; niveau ≤ 1, proposer seulement
  s("F03", "ende:abwesenheit_ersatz", "fahrgemeinschaft_ausfall", { wenn: "Ausfall ist Fahrer" }),
  s("F04", "ende:abwesenheit_ersatz", "unterkunft_einzug", { wenn: "Ersatz braucht ein Bett" }),
  s("F05", "ende:neueinstellung", "unterweisung_schulung"),
  s("F06", "ende:baustellenende", "unterkunft_auszug", { wenn: "Unterkunft belegt" }),
  s("F07", "ende:baustellenende", "prozess_verbesserung", { wenn: "Lektion festgehalten (Kette: Lehren)" }),
  s("F08", "ende:einsatz_zur_rechnung", "rechnung_verfolgung", { wenn: "bei Fälligkeit nicht bezahlt" }),
  s("F09", "ende:storno_ausgangsrechnung", "einsatz_zur_rechnung", { wenn: "neue Rechnung nötig", schutz: ["kunde"] }),
  s("F10", "ende:qualitaet_baustelle", "nichtkonformitaet", { wenn: "Mangel festgestellt" }),
  s("F11", "ende:problem_baustelle", "nichtkonformitaet", { wenn: "Abweichung festgestellt" }),
  s("F12", "ende:unterkunft_problem", "nichtkonformitaet", { wenn: "Abweichung festgestellt" }),
  s("F13", "ende:nichtkonformitaet", "unterweisung_schulung", { wenn: "Maßnahme Schulung" }),
  s("F14", "ende:nichtkonformitaet", "prozess_verbesserung", { wenn: "Maßnahme Prozess" }),
  s("F15", "ende:nichtkonformitaet", "audit_probe", { wenn: "wesentlich: Meldung an den Auftraggeber", schutz: ["kunde"] }),
  s("F16", "ende:schicht_tausch", "wochenplan_bestaetigung", { wenn: "Plan geändert: neu senden" }),
  s("F17", "ende:fuehrerschein_kontrolle", "fahrzeug_rueckgabe", { wenn: "Führerschein ungültig" }),
  s("F18", "ende:fahrzeug_schaden", "strafzettel", { wenn: "Bußgeld zum Unfall" }),
  s("F19", "ende:monatsabschluss_lohn", "ust_bwa", { schutz: ["paie"] }),
  s("F20", "ende:tank_kontrolle", "fahrzeug", { wenn: "Verbrauch auffällig: Werkstatt" }),
  s("F21", "ende:neue_baustelle", "mietmaterial", { wenn: "Mietmaterial nötig" }),
];

/** D. Un fait renseigne une étape déjà ouverte (au-delà des règles, dérivées par l'Aufgabe). */
const MELDET = [
  m("R01", "glocke:ln_angefordert", "ln_anforderung#1"),
  m("R02", "glocke:ln_unterschrift_angefordert", "ln_anforderung#2"),
  m("R03", "glocke:ln_eingereicht", "ln_anforderung#3"),
  m("R04", "glocke:ln_abgelehnt", "ln_anforderung#4", { wenn: "Abweichung zu klären" }),
  m("R05", "glocke:ln_klaerung", "ln_anforderung#4"),
  m("R06", "regel:rechnung_fehlt", "einsatz_zur_rechnung#4"),
  m("R07", "glocke:rechnung_zuordnung_vorschlag", "einsatz_zur_rechnung#7"),
  m("R08", "glocke:rechnung_zugeordnet", "einsatz_zur_rechnung#7"),
  m("R09", "glocke:nachtrag_eingereicht", "nachtrag#4"),
  m("R10", "glocke:nachtrag_entschieden", "nachtrag#5"),
  m("R11", "glocke:nachtrag_abrechenbar", "nachtrag#6"),
  m("R12", "glocke:tankbeleg_eingereicht", "tankbeleg#2"),
  m("R13", "glocke:tankbeleg_doppelt", "tankbeleg#2", { wenn: "Doppelbeleg: blockiert" }),
  m("R14", "glocke:tankbeleg_mahnung", "tank_beleg_fehlt#1", { wenn: "3 / 7 / 14 Tage (Server)" }),
  m("R15", "glocke:kraftstoff_rueckzahlung", "tank_beleg_fehlt#3"),
  m("R16", "glocke:kraftstoff_ueber_schaetzung", "tank_kontrolle#1"),
  m("R17", "glocke:fz_protokoll", "fahrzeug_nehmen#2", { wenn: "Übernahme" }),
  m("R18", "glocke:fz_protokoll", "fahrzeug_rueckgabe#1", { wenn: "Rückgabe" }),
  m("R19", "glocke:fz_ohne_uebergabe", "fahrzeug_nehmen#2", { wenn: "blockiert: kein Protokoll" }),
  m("R20", "glocke:unterkunft_kuendigungsfrist", "unterkunft_auszug#3", { wenn: "letzter Kündigungstag" }),
  m("R21", "glocke:unterkunft_zugewiesen", "unterkunft#5"),
  m("R22", "glocke:unterkunft_zahlung_ueberfaellig", "unterkunft#8", { wenn: "Miete überfällig" }),
  m("R23", "glocke:unterkunft_kaution", "unterkunft_auszug#3"),
  m("R24", "glocke:unterkunft_problem_status", "unterkunft_problem#1"),
  m("R25", "glocke:material_ausgegeben", "material_qr#1"),
  m("R26", "glocke:material_rueckgabe_faellig", "material_qr#2"),
  m("R27", "glocke:nichtkonformitaet", "nichtkonformitaet#2"),
  m("R28", "glocke:qm_freigabe", "qualitaet_baustelle#5"),
  m("R29", "glocke:projektierung_erinnerung", "sicherungsplan#2", { wenn: "Vier-Augen-Prüfung offen" }),
  m("R30", "glocke:dokument_angefordert", "nachweis_ablauf#1"),
  m("R31", "glocke:dokument_freigegeben", "nachweis_ablauf#3"),
  m("R32", "glocke:schulung_angekuendigt", "unterweisung_schulung#2"),
  m("R33", "glocke:bestaetigung_offen", "wochenplan_bestaetigung#1", { wenn: "J+1 / J+3 (Server)" }),
  m("R34", "glocke:tausch_kollege", "schicht_tausch#1"),
  m("R35", "glocke:schicht_nicht_durchgefuehrt", "einsatz_zur_rechnung#1", { wenn: "blockiert: Präsenz rot" }),
  m("R36", "glocke:fahrgemeinschaft_empfang", "fahrgemeinschaft_ausfall#1"),
  m("R37", "glocke:au_eingegangen", "abwesenheit_ersatz#1"),   // M9 (30.11) : schutz « paie » retiré — Inhaberin 30.11 « oui les 7 » (S05, S08, S09, F01, F02, R37, B05) ; niveau ≤ 1, proposer seulement
  m("R38", "glocke:einsatz_freigabe_angefordert", "urlaub_antrag#2"),   // M9 P6 (30.11) : schutz « paie » retiré (Inhaberin 30.11, recadrage coordination : S47 et R38 seuls) — objet « einsatz-freigabe:<id de la demande> », sans nom ni montant ; le niveau 1 vient de la décision écrite par la coordination (hier : schutz paie → toujours 0)
];

/** E. Le fait a disparu : l'Ablauf ouvert pour le même objet se clôt (proposé). */
const ENDE = [
  b("B01", "glocke:tausch_zurueckgezogen", "schicht_tausch"),
  b("B02", "glocke:tausch_umgesetzt", "schicht_tausch"),
  b("B03", "glocke:unterkunft_problem_erledigt", "unterkunft_problem"),
  b("B04", "glocke:material_nicht_erhalten_zurueckgezogen", "material_verlust"),
  b("B05", "glocke:urlaub_storniert", "urlaub_antrag"),   // M9 (30.11) : schutz « paie » retiré — Inhaberin 30.11 « oui les 7 » (S05, S08, S09, F01, F02, R37, B05) ; niveau ≤ 1, proposer seulement ; M9 L5b (30.11) : la VRAIE fin d'un Urlaub — urlaub_storniert, objet « urlaub-storno:<id de la demande> » (verwaltung/repository.js:2780, :2853) ; schutz « paie » et niveau 0 inchangés (hier : glocke:antrag_entfallen, qui ne sonne que pour un Vorschuss ou un Tausch)
  b("B06", "glocke:fahrgemeinschaft_storno", "fahrgemeinschaft_ausfall"),
  b("B07", "glocke:kraftstoff_anfrage_abgelehnt", "tankbeleg"),
  b("B08", "ereignis:rechnung:bezahlt", "rechnung_verfolgung", { wenn: "Rechnung im Register bezahlt, nur wenn die Verfolgung dieser Rechnung läuft (D2, M3 28.11 ; Schalter tagesbericht:netz_rechnung_bezahlt)", frage: "Signal nur in der Demo: Zahlungseingang fehlt" }),
];

export const DRAHT_VORSCHLAEGE = Object.freeze([...START, ...UNTER, ...FOLGE, ...MELDET, ...ENDE]);

/**
 * Les liens posés APRÈS le fichier de décisions D1 (draht-entscheidungen-20261128.json, 160 liens). Aucune décision
 * n'existe pour eux : ils restent « offen » et ne produisent RIEN tant que M3 n'a pas écrit la sienne
 * (tagesbericht_draht_entscheiden : ja, stufe 1). Le fichier D1 n'est pas réécrit : il garde la trace du 28.11.
 */
export const NACH_D1 = Object.freeze(["S96", "S97"]);

/**
 * Les faits qu'il faut CRÉER pour que le réseau tourne seul (aucune Glocke, aucune règle aujourd'hui).
 * Chaque entrée : la clé utilisée ci-dessus et ce qui manque. C'est la liste « à faire » des poses (M3).
 * `geliefert` : la migration D2 qui fournit le fait (fonction tagesbericht_netz_ereignisse_<groupe>) et sa clé AUS. `ausserhalb` (M9 P4, 30.11) : le fait vit HORS de l'app par décision de la propriétaire — aucune migration ne le fournit ; jamais avec `geliefert`.
 */
export const FEHLENDE_SIGNALE = Object.freeze([
  { von: "ereignis:antrag:auslagen", fehlt: "Antragsart Auslagen im MA-Antrag", ausserhalb: "Auslagen werden außerhalb der App erfasst (Inhaberin 30.11)" },   // M9 (30.11) : S11 HORS APP, décision de la propriétaire du 30.11 (hier : ouvert)
  { von: "ereignis:verwaltung:austritt", fehlt: "Glocke beim Austritt (Geste existiert, ohne Glocke)", geliefert: { migration: "20261128900600", schalter: "tagesbericht:netz_austritt" } },
  { von: "ereignis:plan:baustelle_abgeschlossen", fehlt: "Signal Baustelle abgeschlossen (Kette startet nur von Hand)", geliefert: { migration: "20261128900800", schalter: "tagesbericht:netz_baustelle_abgeschlossen" } },
  { von: "ereignis:rechnung:ausgang_ueberfaellig", fehlt: "Zahlungsziel überschritten / Zahlungseingang", geliefert: { migration: "20261128900500", schalter: "tagesbericht:netz_rechnung_ueberfaellig" } },
  { von: "ereignis:rechnung:storno", fehlt: "Geste und Signal Storno Ausgangsrechnung", geliefert: { migration: "20261128900500", schalter: "tagesbericht:netz_rechnung_storno" } },
  { von: "ereignis:rechnung:eingang", fehlt: "Signal Eingangsrechnung eingegangen", ausserhalb: "Eingangsrechnungen werden außerhalb der App erfasst (Inhaberin 29.11)" },   // M9 P4 (30.11) : S45 HORS APP, sorti de la liste « à faire » des poses ; le lien S45 reste tel quel et ne propose rien (hier : entrée ouverte, comme si une migration D2 devait venir)
  { von: "ereignis:fuhrpark:wartung_faellig", fehlt: "Frist Wartung", geliefert: { migration: "20261128900400", schalter: "tagesbericht:netz_wartung" } },
  { von: "ereignis:fuhrpark:versicherung_faellig", fehlt: "Frist Versicherung", geliefert: { migration: "20261128900400", schalter: "tagesbericht:netz_versicherung" } },
  { von: "ereignis:fuhrpark:tuev_faellig", fehlt: "Frist HU/TÜV als Fakt für den Server (die Regel S50 prüft nur die App)", geliefert: { migration: "20261129900200", schalter: "tagesbericht:netz_tuev" } },
  { von: "ereignis:fuhrpark:rueckgabe_mangel", fehlt: "Rückgabe-Protokoll mit Mangel als Fakt für den Server (die Glocke fz_protokoll sagt nicht, ob es einen Mangel gibt : S62)", geliefert: { migration: "20261129901200", schalter: "tagesbericht:netz_rueckgabe_mangel" } },
  { von: "ereignis:fuhrpark:bussgeld", fehlt: "Glocke beim Bußgeld (Geste existiert, ohne Glocke)", geliefert: { migration: "20261128900400", schalter: "tagesbericht:netz_bussgeld" } },
  { von: "ereignis:rechnung:bezahlt", fehlt: "nur in der Demo gesendet (glocke:rechnung_bezahlt) ; jetzt aus dem Register", geliefert: { migration: "20261128900500", schalter: "tagesbericht:netz_rechnung_bezahlt" } },
  { von: "ereignis:projektierung:geprueft", fehlt: "Signal Projektierung geprüft → Material- und Besetzungsbedarf", geliefert: { migration: "20261128900700", schalter: "tagesbericht:netz_projektierung_geprueft" } },
]);

// ------------------------------------------------------------
//  M9 (02.12) · LES LIENS QE (hier : aucun) — Q-E « oui » de la Leitung (PROPOSITION-QE §4, SAISIE-QE-QR §6) : 5 liens
//  PROPOSÉS vers les nouveaux Abläufe E2 (`qm_jahresbewertung`), E4 (`altfall_klaerung`) et E5 (`projekt_wochenstatus`).
//  Derrière la clé CLIENT `netz:draht_qe_1202` (absente = AUS) : AUS, `drahtKatalog(false)` rend DRAHT_VORSCHLAEGE
//  lui-même (le même objet) — catalogue, écran « Verbindungen » et jumeau d'hier, octet pour octet. AN, les 5 lignes
//  s'ajoutent à la FIN ; chacune reste « offen » tant que la Leitung n'a pas dit « Ja » (tagesbericht_draht_entscheiden).
//  Ids : la forme du serveur (^[A-Z][0-9]{2,3}$ : « QE1 » y serait refusé) — S98 = QE1, S99 = QE2, F22 = QE4,
//  F23 = QE5, F24 = QE6. QE3 n'existe pas : S20 (glocke:machbarkeit_angenommen) démarre déjà neue_baustelle.
//  Stufe : 1 pour les cinq (plafond STUFE_FREIGEGEBEN, aucune marque `schutz`) ; QE1 et QE2 étaient proposés à 2 —
//  le passage à 2 viendra par la Steuerung après simulation (netz:stufen_1201 reste AUS, non touchée ici).
//  Un Ablauf absent (pas encore saisi par la Leitung) : `verdrahten` écarte le lien (draht_ziel_unbekannt /
//  draht_quelle_unbekannt) — il reste INERTE, même après « Ja », jusqu'à ce que le modèle existe sous cet id.
//  Fiche : docs/schalter/netz-draht-qe-1202.md.
// ------------------------------------------------------------
export const DRAHT_QE_SCHALTER = "netz:draht_qe_1202";
export const DRAHT_QE_1202 = Object.freeze([
  s("S98", "kalender:jaehrlich", "qm_jahresbewertung", { wenn: "im Januar, am 1. Werktag (QE1 ; Stufe 2 vorgeschlagen, Stufe 1 gesetzt ; Schalter netz:draht_qe_1202)" }),
  s("S99", "kalender:woechentlich", "projekt_wochenstatus", { wenn: "jede KW am 1. Werktag, solange das Großprojekt läuft; am Projektende ausschalten (QE2 ; Stufe 2 vorgeschlagen, Stufe 1 gesetzt ; Schalter netz:draht_qe_1202)" }),
  s("F22", "ende:qm_jahresbewertung", "prozess_verbesserung", { wenn: "Maßnahme beschlossen (QE4 ; Schalter netz:draht_qe_1202)" }),
  s("F23", "ende:projekt_wochenstatus", "nachtrag", { wenn: "Mehrleistung erkannt (QE5 ; Schalter netz:draht_qe_1202)" }),
  s("F24", "ende:altfall_klaerung", "prozess_verbesserung", { wenn: "Ursache liegt in einem Ablauf (QE6 ; Schalter netz:draht_qe_1202)" }),
]);

// ------------------------------------------------------------
//  M10 lots T4b + T5 (04.12) · TROIS FAITS DU SERVEUR, TROIS LIENS (hier : aucun). Chacun derrière SA clé SERVEUR, lue
//  aussi côté app (`schalterAn`) et côté edge (la carte read_from) : clé AUS, le lien n'existe pas — catalogue, écran
//  « Verbindungen » et passage du Netz d'hier, octet pour octet. AN, il s'ajoute à la FIN et reste « offen » tant que la
//  Leitung n'a pas dit « Ja » (tagesbericht_draht_entscheiden) : un humain valide le lien, puis chaque proposition.
//  Les trois touchent de l'argent (ADAC à renouveler, Mietmaterial, commande) : schutz « geld » → niveau 1 au plus,
//  proposer seulement. Ids : la forme du serveur (^[A-Z][0-9]{2,3}$). Fiches : docs/schalter/*-1204.md.
// ------------------------------------------------------------
export const DRAHT_T45_SCHALTER = Object.freeze({
  S100: "fuhrpark:adac_frist_1204",
  S101: "material:miete_ende_server_1204",
  S102: "material:bestand_niedrig_server_1204",
});
export const DRAHT_T45_1204 = Object.freeze([
  s("S100", "ereignis:fuhrpark:adac_faellig", "fahrzeug", { schutz: ["geld"], wenn: "ADAC-Schutz des Fahrzeugs endet in den nächsten 30 Tagen (oder ist seit höchstens 30 Tagen abgelaufen), Fahrzeug nicht stillgelegt (M10 T5a 04.12 ; Schalter fuhrpark:adac_frist_1204)" }),
  s("S101", "ereignis:material:miete_ende", "mietmaterial", { schutz: ["geld"], wenn: "Rückgabe von Mietmaterial an den Vermieter in den nächsten 3 Tagen fällig (oder seit höchstens 30 Tagen überfällig) (M10 T5b 04.12 ; Schalter material:miete_ende_server_1204)" }),
  s("S102", "ereignis:material:bestand_niedrig", "materialbestellung", { schutz: ["geld"], wenn: "Lagerbestand eines Artikels unter dem Mindestbestand (M10 T4b 04.12 ; Schalter material:bestand_niedrig_server_1204)" }),
]);

/** M9 (02.12) : le catalogue selon la clé `netz:draht_qe_1202` (lue par l'appelant : `schalterAn` côté app, la carte
 *  read_from côté edge). Seul `true` ajoute les liens QE ; sinon DRAHT_VORSCHLAEGE, le même objet (hier : DRAHT_VORSCHLAEGE seul).
 *  M10 (04.12) : `t45` = { <clé>: true } (DRAHT_T45_SCHALTER) ajoute à la fin les liens dont la clé est AN ; absent, vide ou
 *  tout AUS : le MÊME objet qu'hier.
 *  M10-A1 (04.12) intégration 4 — T2 et T4+T5 avaient pris chacun le 2e paramètre : `t2` (t2Schalter : seul t2.antragArt === true
 *  change le catalogue) reste le 2e, `t45` devient le 3e et vaut par défaut le 2e (les deux cartes n'ont aucune clé commune :
 *  t2 = noms « antragArt »…, t45 = clés read_from « fuhrpark:… », « material:… ») — donc drahtKatalog(qeAn, t2) et
 *  drahtKatalog(qeAn, t45) rendent chacun ce que leur lot rendait ; l'edge passe les deux : drahtKatalog(qeAn, t2, t45). */
export function drahtKatalog(qeAn = false, t2 = null, t45 = t2) {   // M10 (04.12) lot T2 : + t2 ; lots T4b + T5 : + t45 ; M10-A1 : les deux (hier : qeAn seul)
  const basis = qeAn === true ? DRAHT_MIT_QE : DRAHT_VORSCHLAEGE;
  const mitArt = t2 && t2.antragArt === true ? antragArtKatalog(basis) : basis;   // M10 (04.12) lot T2 (hier : basis)
  const an = t45 && typeof t45 === "object" ? DRAHT_T45_1204.filter((d) => t45[DRAHT_T45_SCHALTER[d.id]] === true) : [];   // M10 (04.12) lots T4b + T5
  return an.length ? Object.freeze([...mitArt, ...an]) : mitArt;
}
const DRAHT_MIT_QE = Object.freeze([...DRAHT_VORSCHLAEGE, ...DRAHT_QE_1202]);

// ------------------------------------------------------------
//  M10 (04.12) · LOT T2 — LES DÉMARREURS VUS DU SERVEUR (hier : aucun). Quatre clés SERVEUR read_from, toutes AUS (absentes),
//  lues par la fonction edge netz-vorschlaege (une lecture de la carte par passage) et par les fonctions SQL du lot :
//   · netz:antrag_art_1204         la SORTE d'une demande (`art`) rejoint la Glocke antrag_neu (20261204200200) : S05, S08, S09 et
//                                  S10 deviennent jugeables au serveur (art filtrée par le noyau ; jamais le contenu, le montant,
//                                  une date ni un nom) ; l'objet devient la DEMANDE (« antrag:<id> ») au lieu d'une Glocke par profil ;
//   · netz:urlaub_storno_ende_1204 B05 : « urlaub-storno:<id> » correspond EXPLICITEMENT au départ « antrag:<id> » (netzLauf.js) ;
//   · netz:kette_start_d2_1204     le départ d'une Kette du code devient un fait D2 (20261204200210) : S12 (aufnahme →
//                                  neueinstellung), S17 (erneuerung_nachweis → nachweis_ablauf) ;
//   · netz:regel_server_1204       une règle `regel:` calculée en SQL (20261204200220) : S02 (tausch_offen → schicht_tausch).
//  Le moteur (20261204200230) juge si un fait kette / regel est encore là (fermeture « signal_weg »), sous les mêmes clés.
//  AUS : drahtKatalog(qeAn) rend l'objet d'hier ; netzLauf ne reçoit ni `art`, ni ketten, ni regeln : la sortie d'hier.
//  Paie et argent : niveau ≤ 1 (netzLauf écrit toujours stufe ≤ 1 ; le moteur classe urlaub, vorschuss, krank en paie).
//  Fiches : docs/schalter/netz-antrag-art-1204.md, netz-urlaub-storno-ende-1204.md, netz-kette-start-d2-1204.md,
//  netz-regel-server-1204.md.
// ------------------------------------------------------------
export const T2_SCHALTER = Object.freeze({
  antragArt: "netz:antrag_art_1204",
  urlaubStornoEnde: "netz:urlaub_storno_ende_1204",
  ketteStart: "netz:kette_start_d2_1204",
  regelServer: "netz:regel_server_1204",
});
/** Les sortes de demande que le serveur transmet (liste FERMÉE) ; toute autre sorte = inconnue (aucun lien à `art` ne répond). */
export const T2_ANTRAG_ARTEN = Object.freeze(["urlaub", "krank", "vorschuss", "gespraech", "sonstige", "tausch"]);
/** Les liens `glocke:antrag_neu` qui deviennent jugeables au serveur sous netz:antrag_art_1204, et la sorte qu'ils attendent. */
export const T2_ANTRAG_DRAEHTE = Object.freeze({ S05: "krank", S08: "urlaub", S09: "vorschuss", S10: "gespraech" });
/** Les Ketten du code dont le DÉPART est un fait D2 (groupe « kette ») : seulement celles dont l'Ablauf n'a aucun autre démarreur
 *  au serveur (un fait = un déclencheur ; les autres — abwesenheit, neuer_auftrag, baustellenende, audit_probe, erneuerung_tuev,
 *  erneuerung_fuehrerschein, erneuerung_material — doubleraient S03, S20, S31, S32, S96, S56 ou U09 ; TÜV et permis relèvent en plus d'une autre fenêtre : non ouverts, voir la fiche). */
export const T2_KETTEN = Object.freeze(["aufnahme", "erneuerung_nachweis"]);
/** Les règles de la file calculées en SQL (groupe « regel »). nachweis_laeuft_ab, pflicht_vor_einsatz et ma_nicht_planbar ne
 *  se calculent pas proprement en SQL (plan, pièces, qualifications, Stamm de paie) ; ln_fehlt et kraftstoff_offen : modules
 *  interdits à ce lot (voir la fiche netz-regel-server-1204.md). */
export const T2_REGELN = Object.freeze(["tausch_offen", "nk_frist_ueberschritten", "nk_wirksamkeit_offen"]);   // AUTO-1214 (14.12, DOK) : + les deux files NK d'AUTO-VERW (20261214120700 ; liens S110/S111, drahtNkVerw1214.js) (hier : tausch_offen seul)

/**
 * LE REGISTRE DES DÉMARREURS SERVEUR (lot T2) : chaque départ, sa source, son lien (validé D1 : « ja »), son Ablauf, sa clé et
 * la migration qui le fournit. Repris par signalRegister.js (serverStarter) et l'instantané netzKern.gen.json ; banc de
 * concordance : src/lib/zwilling/__tests__/netz-t2-starter-1204.test.js.
 */
export const T2_STARTER = Object.freeze([
  { quelle: "glocke:antrag_neu", art: "urlaub", draht: "S08", ablauf: "urlaub_antrag", wirkung: "startet", schalter: T2_SCHALTER.antragArt, migration: "20261204200200", schutz: "paie" },
  { quelle: "glocke:antrag_neu", art: "krank", draht: "S05", ablauf: "abwesenheit_ersatz", wirkung: "startet", schalter: T2_SCHALTER.antragArt, migration: "20261204200200", schutz: "paie" },
  { quelle: "glocke:antrag_neu", art: "vorschuss", draht: "S09", ablauf: "vorschuss", wirkung: "startet", schalter: T2_SCHALTER.antragArt, migration: "20261204200200", schutz: "geld" },
  { quelle: "glocke:antrag_neu", art: "gespraech", draht: "S10", ablauf: "mitarbeitergespraech", wirkung: "startet", schalter: T2_SCHALTER.antragArt, migration: "20261204200200", schutz: "person" },
  { quelle: "glocke:urlaub_storniert", art: null, draht: "B05", ablauf: "urlaub_antrag", wirkung: "beendet", schalter: T2_SCHALTER.urlaubStornoEnde, migration: null, schutz: "paie" },
  { quelle: "kette:aufnahme", art: null, draht: "S12", ablauf: "neueinstellung", wirkung: "startet", schalter: T2_SCHALTER.ketteStart, migration: "20261204200210", schutz: "person" },
  { quelle: "kette:erneuerung_nachweis", art: null, draht: "S17", ablauf: "nachweis_ablauf", wirkung: "startet", schalter: T2_SCHALTER.ketteStart, migration: "20261204200210", schutz: null },
  { quelle: "regel:tausch_offen", art: null, draht: "S02", ablauf: "schicht_tausch", wirkung: "startet", schalter: T2_SCHALTER.regelServer, migration: "20261204200220", schutz: null },
].map((x) => Object.freeze(x)));

/** La carte read_from → les quatre clés du lot T2 (seul « an » allume ; toute autre forme = AUS). */
export function t2Schalter(karte) {
  const k = karte && typeof karte === "object" && !Array.isArray(karte) ? karte : {};
  return Object.freeze(Object.fromEntries(Object.entries(T2_SCHALTER).map(([name, key]) => [name, k[key] === "an"])));
}

const T2_ANTRAG_KATALOG = new WeakMap();
/** Sous netz:antrag_art_1204 : S05, S08, S09, S10 sans la marque G1 (`serverPruefbar: false`), avec la sorte attendue. Le reste,
 *  à l'octet (mêmes objets). Mémoïsé : le même catalogue d'entrée rend le même objet. */
function antragArtKatalog(basis) {
  if (T2_ANTRAG_KATALOG.has(basis)) return T2_ANTRAG_KATALOG.get(basis);
  const neu = Object.freeze(basis.map((d) => {
    const art = T2_ANTRAG_DRAEHTE[d.id];
    if (!art) return d;
    const o = { ...d, art };
    delete o.serverPruefbar;
    return Object.freeze(o);
  }));
  T2_ANTRAG_KATALOG.set(basis, neu);
  return neu;
}

/** M3 (08.12) · R17 / R18 — LE TYPE DU PROTOCOLE ROUTE LA GLOCKE fz_protokoll (capture de la propriétaire : la même carte dix
 *  fois). La Glocke ne porte pas le type ; la porte serveur qui écrit les propositions (tagesbericht_netz_vorschlaege_schreiben,
 *  20261208014700) le lit dans le protocole et applique CETTE table : Übernahme → fahrzeug_nehmen (R17), Rückgabe →
 *  fahrzeug_rueckgabe (R18) ; la Glocke jumelle « fz-protokoll-ma:<id> » vaut la primaire « fz-protokoll:<id> » (une
 *  proposition par protocole). Miroir exact du SQL : banc netz-vorschlag-eindeutig-1208-pglite. Les objets du catalogue ne
 *  changent pas (même `wenn`, même `id`). */
export const FZ_PROTOKOLL_ART = Object.freeze({ fahrzeug_nehmen: "uebernahme", fahrzeug_rueckgabe: "rueckgabe" });
