// ============================================================
//  23.12.2026 · A5-MITTEILUNGEN — ce que l'app sait dire d'une sorte de cloche (INFO-STANDARD.md) : la suite si personne ne fait rien
//  (`folge`), le geste (`tun`), d'où elle le sait (`woher`). Des faits de l'app, jamais une estimation : une suite incertaine se tait.
//  `ma` : la même sorte, chez le Mitarbeiter (elle remplace mot par mot ce qu'elle nomme). `entfaellt` : la Schicht n'a plus lieu pour lui.
//  `an` : la même sorte selon le profil. `je` : la même sorte a plusieurs sens ; le titre (ou le texte) de la vraie cloche dit lequel, sinon rien de plus.
//  Lu par infoStandard1223.js, sous la clé `glocke:info_standard_1223`. Fiche : docs/schalter/glocke-info-standard-1223.md
// ============================================================
import { prioNorm } from "./logic.js";

const t = (v) => String(v ?? "").trim();
const PLATZ = "der Platz fehlt auf der Baustelle", BEST = "aus der Bestätigung", MA = "aus der App der Person", PLAN = "aus dem Wochenplan";
const AUFGABE = "aus den Aufgaben", ANTRAG = "aus dem Antrag", TANK = "aus dem Tankkonto", LN = "aus dem Leistungsnachweis", FZ = "aus dem Fuhrpark", FG = "aus der Fahrgemeinschaft", MAT = "aus der Materialausgabe";
const ENTFAELLT = "nichts, du musst dort nicht arbeiten", BELEG = "der Tankbeleg fehlt weiter", TUEV = "ohne gültigen TÜV darf das Fahrzeug nicht fahren";
const STAT = "aus der Statistik", ZIELE = "aus den Zielen der Abteilung", ENT = "aus der Entscheidungsliste", BETT = "aus der Belegung der Unterkunft", DRAUSSEN = "das Material fehlt weiter im Lager";
const ABZUG = { folge: "es wird nichts vom Lohn abgezogen", tun: "Abzug bestätigen oder ablehnen" }, ABZUG_MA = { tun: "nichts, die Lohnbuchhaltung entscheidet" };
const IST_SPAET = { folge: "der Lohn ist weiter mit der alten Zeit abgerechnet", tun: "den Lohn-Monat mit der neuen Zeit vergleichen", woher: "aus der geänderten Ist-Zeit" };
export const SORTEN = Object.freeze({
  ma_notfall: { folge: "die Person bleibt ohne Hilfe", tun: "sofort anrufen", woher: MA },
  ma_absage: { folge: PLATZ, tun: "Ersatz einteilen", woher: MA },
  ma_problem: { folge: "die Person bleibt ohne Antwort", tun: "antworten", woher: MA },
  abwesenheit_konflikt: { folge: PLATZ, tun: "Ersatz einteilen", woher: "aus dem Antrag und dem Wochenplan" },
  schicht_zuweisung: { folge: "ohne deine Antwort weiß die Einsatzleitung nicht, ob du kommst", tun: "bestätigen oder ablehnen", woher: PLAN },
  schicht_aenderung: { folge: "die Schicht gilt als nicht bestätigt", tun: "neu bestätigen", woher: PLAN },
  schicht_problem: { folge: "die Schicht bleibt als Problem im Plan", tun: "die Schicht im Plan klären", woher: PLAN },
  antrag_neu: { folge: "die Person bekommt keine Entscheidung", tun: "Antrag entscheiden", woher: "aus dem Antrag" },
  antrag_rueckfrage: { folge: "über den Antrag wird nicht entschieden", tun: "Rückfrage beantworten", woher: "aus dem Antrag" },
  au_fehlt: { folge: "die Krankmeldung bleibt ohne Bescheinigung", tun: "AU nachreichen", woher: "aus der Krankmeldung" },
  au_eingegangen: { tun: "AU ansehen", woher: "aus der hochgeladenen Bescheinigung" },
  dokument_ablauf: { folge: "nach dem Ablauf fehlt der Nachweis", tun: "neues Dokument hochladen", woher: "aus der Personalakte" },
  dokument_ablauf_liste: { folge: "nach dem Ablauf fehlen die Nachweise", tun: "neue Dokumente anfordern", woher: "aus den Personalakten" },
  dokument_angefordert: { folge: "der Nachweis fehlt weiter in der Akte", tun: "Dokument hochladen", woher: "aus der Personalakte" },
  kraftstoff_anfrage: { folge: "die Person kann nicht tanken", tun: "Anfrage entscheiden", woher: "aus der Anfrage" },
  kraftstoff_rueckzahlung: { folge: "die Rückzahlung steht weiter aus", tun: "Rückzahlung klären", woher: "aus dem Tankkonto" },
  kraftstoff_belegverlust: { folge: "der Tankbeleg fehlt weiter", tun: "Tankbeleg einreichen", woher: "aus dem Tankkonto" },
  ln_klaerung: { folge: "die Frage zur Schicht bleibt ohne Antwort", tun: "Frage beantworten", woher: "aus dem Leistungsnachweis" },
  ln_abgelehnt: { folge: "der Leistungsnachweis zählt noch nicht", tun: "Leistungsnachweis korrigieren", woher: "aus der Prüfung" },
  material_rueckgabe_faellig: { folge: "das Material fehlt im Lager", tun: "Material zurückgeben", woher: "aus der Materialausgabe" },
  material_geplant: { folge: "das Material ist nicht vorbereitet", tun: "Material vorbereiten", woher: PLAN },
  kraftstoff_freigabe: { woher: "aus der Kraftstoff-Freigabe" }, postfach_eingang: { tun: "Foto ansehen", woher: "aus dem Baustellen-Postfach" },
  // Chat und Aushang
  chat_nachricht: { tun: "Nachricht lesen", woher: "aus dem Chat" }, dispo_nachricht: { tun: "Nachricht lesen", woher: "aus dem Chat" },
  mitteilung: { tun: "Nachricht lesen", woher: "von der Disposition" }, anschlag: { tun: "Aushang lesen", woher: "vom Schwarzen Brett" },
  // Schicht des Mitarbeiters
  schicht_morgen_abend: { tun: "nichts, nur zur Information", woher: "aus dem Wochenplan und deinem Auftrag an Wily" },
  schicht_entfernt: { ma: { tun: ENTFAELLT, entfaellt: true }, woher: PLAN }, baustelle_storniert: { ma: { tun: ENTFAELLT, entfaellt: true }, woher: PLAN }, baustelle_geloescht: { ma: { tun: ENTFAELLT, entfaellt: true }, woher: PLAN },
  schicht_uhrzeit_geaendert: { tun: "neue Uhrzeit beachten", woher: PLAN }, schicht_nicht_durchgefuehrt: { tun: "bei der Einsatzleitung melden, wenn das nicht stimmt", woher: "aus der Durchführung" },
  // Aufgaben
  aufgabe_zugewiesen: { folge: "die Aufgabe bleibt liegen", tun: "Organisation vorschlagen", woher: AUFGABE }, aufgabe_organisation: { tun: "Vorschlag beantworten", woher: AUFGABE },
  aufgabe_unzureichend: { folge: "die Aufgabe gilt nicht als erledigt", tun: "nachbessern und erneut melden", woher: AUFGABE }, aufgabe_rueckmeldung: { folge: "die Aufgabe bleibt ohne Urteil", tun: "Ergebnis ansehen und beurteilen", woher: AUFGABE },
  // Anträge, Tausch, Urlaub
  antrag_entschieden: { woher: "aus der Entscheidung zu deinem Antrag" }, einsatz_freigabe_angefordert: { folge: "die Freigabe bleibt ohne Entscheidung", tun: "Freigabe entscheiden", woher: "aus dem Urlaubsantrag und dem Wochenplan" },
  tausch_anfrage: { folge: "der Tausch kommt nicht zustande", tun: "zusagen oder absagen", woher: ANTRAG }, tausch_kollege: { woher: "aus der Antwort deines Kollegen" },
  tausch_entscheiden: { folge: "der Plan bleibt, wie er ist", tun: "Tausch entscheiden", woher: ANTRAG }, tausch_umsetzen: { folge: "im Plan steht weiter die alte Einteilung", tun: "Tausch im Plan eintragen", woher: ANTRAG },
  // Fahrt und Fahrzeug
  fahrgemeinschaft_fahrer_fehlt: { folge: "die Mitfahrer haben keinen Fahrer", tun: "neuen Fahrer setzen", woher: FG }, fahrgemeinschaft_fahrer_ausgefallen: { ma: { tun: "auf die neue Einteilung warten" }, woher: FG },
  fz_tuev: { folge: TUEV, tun: "TÜV-Termin machen", woher: FZ }, fahrzeug_tuev: { folge: TUEV, tun: "TÜV-Termin machen", woher: FZ },
  fz_fuehrerschein: { folge: "ohne gültigen Führerschein darf die Person nicht fahren", tun: "neuen Führerschein verlangen", woher: "aus den Führerscheindaten", ma: { folge: "ohne gültigen Führerschein darfst du nicht fahren", tun: "neuen Führerschein vorlegen" } },
  // Tankbeleg
  tankbeleg_fehlt: { folge: BELEG, tun: "Tankbeleg einreichen", woher: TANK }, tankbeleg_abgelehnt: { folge: BELEG, tun: "neuen Tankbeleg einreichen", woher: "aus der Prüfung" },
  tankbeleg_mahnung: { folge: BELEG, tun: "bei der Person nachfragen", woher: TANK, ma: { tun: "Tankbeleg einreichen" } }, tankbeleg_eingereicht: { folge: "der Tankbeleg bleibt ohne Entscheidung", tun: "Tankbeleg annehmen oder ablehnen", woher: "aus dem eingereichten Tankbeleg" },
  // Leistungsnachweis und Projekt
  ln_angefordert: { folge: "der Leistungsnachweis fehlt weiter", tun: "Leistungsnachweis senden", woher: "aus der Anfrage des Büros" }, ln_unterschrift_angefordert: { folge: "der Leistungsnachweis bleibt ohne Unterschrift", tun: "Unterschrift nachtragen", woher: LN },
  ln_eskalation: { folge: "der Leistungsnachweis bleibt abgelehnt", tun: "Leistungsnachweis klären", woher: LN }, ln_abgelehnt_eskalation: { folge: "der Leistungsnachweis bleibt abgelehnt", tun: "Leistungsnachweis klären", woher: LN },
  mehrleistung_gemeldet: { folge: "die Mehrleistung bleibt ohne Bestätigung", tun: "Mehrleistung bestätigen", woher: "von der Baustelle" }, nachtrag_eingereicht: { folge: "der Nachtrag bleibt ohne Entscheidung", tun: "Nachtrag entscheiden", woher: "aus dem Projekt" },
  nichtkonformitaet_qm_neu: { folge: "die Abweichung bleibt ohne Bewertung", tun: "Abweichung bewerten", woher: "aus der gemeldeten Abweichung" },
  // Material und Unterkunft
  material_bestand_niedrig: { folge: "der Bestand bleibt unter dem Mindestbestand", tun: "nachbestellen", woher: "aus dem Lagerbestand" }, material_nicht_erhalten: { folge: "das Material fehlt weiter", tun: "Material nachliefern", woher: MAT },
  material_verlust_ma: { folge: "der Verlust bleibt ohne Entscheidung", tun: "Verlust entscheiden", woher: MA }, unterkunft_problem: { folge: "das Problem in der Unterkunft bleibt", tun: "Problem beheben lassen", woher: MA },
  // Zeit und Person
  zeitbefund_gemeldet: { folge: "die Anwesenheit bleibt ungeklärt", tun: "Anwesenheit einordnen", woher: MA }, ist_abweichung: { folge: "Ist und Soll bleiben verschieden", tun: "Abweichung klären", woher: "aus den gemeldeten Zeiten" },
  stellungnahme_offen: { folge: "deine Sicht fehlt", tun: "kurz schildern, was war", woher: "aus der Anfrage des Büros" }, verfuegbarkeit_anfrage: { tun: "Verfügbarkeit eintragen", woher: "aus der Anfrage der Disposition" },
  schulung_zugewiesen: { tun: "Schulung ansehen", woher: "aus der Schulungsplanung" }, unterlage_angefordert: { folge: "nach dem Ablauf fehlt der Nachweis", tun: "neues Dokument hochladen", woher: "aus der Personalakte" },
  // Lot 20 · Schicht und Zeit
  schicht_bestaetigung: { folge: "ohne deine Antwort weiß die Einsatzleitung nicht, ob du kommst", tun: "bestätigen oder ablehnen", woher: PLAN },
  bestaetigung_zurueckgenommen: { folge: "die Schicht gilt als nicht bestätigt", tun: "diesen Tag neu bestätigen", woher: PLAN }, tausch_umgesetzt: { tun: "die neue Schicht im Plan ansehen", woher: ANTRAG },
  checkin_korrigiert: { tun: "bei der Einsatzleitung melden, wenn die Uhrzeit nicht stimmt", woher: "aus deinem Check-in" }, buero_pruefung: { tun: "melden, wenn die Stunden nicht stimmen", woher: "aus deinen Büro-Stunden" }, buero_geprueft: { woher: "aus deinen Büro-Stunden" },
  nicht_planbar: { folge: "du kannst nicht eingeplant werden", tun: "den fehlenden Nachweis hochladen", woher: "aus der Personalakte" }, urlaub_freigabe: { folge: "die Freigabe bleibt ohne Entscheidung", tun: "Freigabe entscheiden", woher: "aus dem Urlaubsantrag und dem Wochenplan" },
  umbenennen_plan_offen: { folge: "im Wochenplan steht weiter der alte Name", tun: "den Namen im Plan nachziehen", woher: PLAN }, urlaub_storniert: { woher: "aus deinem Urlaubsantrag" }, kette_freigabe_noetig: { folge: "der Schritt wartet weiter", tun: "Freigabe erteilen oder ablehnen", woher: "aus der Handlungskette" },
  // Krank, Unfall
  krank_aus_durchfuehrung: { folge: "ohne bestätigte Krankmeldung keine Lohnfortzahlung", tun: "Krankmeldung bestätigen oder erfassen", woher: "aus der Durchführung" },
  krank_im_urlaub: { woher: "aus der Krankmeldung und dem Urlaub", je: [[/^Ohne AU|\. Ohne AU /, { folge: "die Tage zählen weiter als Urlaub", tun: "AU anfordern" }]] },
  arbeitsunfall: { woher: "aus der Unfallmeldung", an: { "dispo:verwaltung": { tun: "Eintrag im Verbandbuch ansehen" }, "dispo:einsatzleiter": { tun: "klären, ob die Schicht besetzt bleibt" }, "dispo:qm": { folge: "Ursache und Maßnahme sind nicht festgehalten", tun: "Ursache und Maßnahme festhalten" }, "dispo:fuhrpark": { tun: "klären, ob ein Fahrzeug beteiligt war" } } },
  // Lohn
  fuhrpark_lohnabzug: { woher: FZ, je: [[/, verlorenes Material: /, { ...ABZUG, woher: MAT }], [/^Verlorenes Material.*vorgeschlagen$/, { ...ABZUG_MA, woher: MAT }], [/^Verlorenes Material/, { woher: MAT }], [/^Lohnabzug prüfen/, ABZUG], [/vorgeschlagen$/, ABZUG_MA]] }, kraftstoff_lohnabzug: { woher: TANK, je: [[/^Lohnabzug prüfen/, ABZUG], [/vorgeschlagen$/, ABZUG_MA]] }, unterkunft_kaution: { ...ABZUG, woher: "aus dem Unterkunft-Vertrag" },
  kraftstoff_lohnabzug_verschoben: { woher: TANK }, vorschuss_genehmigt: { folge: "der Vorschuss ist nicht vom Lohn abgezogen", tun: "Vorschuss vom Lohn abziehen", woher: ANTRAG }, ist_nach_abrechnung: { ...IST_SPAET },
  lohn_klaerung: { woher: "aus der Lohn-Klärung", je: [[/^Ist-Zeit nach Monatsabschluss/, IST_SPAET], [/Lohn-Klärung: /, { folge: "der Lohn-Fall bleibt ohne Antwort", tun: "Frage beantworten" }], [/Entscheidung zurückgenommen/, { folge: "der Lohn-Fall bleibt ohne Entscheidung", tun: "neu entscheiden" }]] },
  lohn_abrechnung: { tun: "Lohnabrechnung ansehen", woher: "aus der Lohnbuchhaltung" }, lohn_freigabe: { woher: "aus der Lohnbuchhaltung" }, lohn_kondition: { woher: "aus den Lohn-Konditionen" }, lohn_regel: { woher: "aus den Lohn-Regeln" },
  // Tankgeld und Tankbeleg
  tankbeleg_verloren_gemeldet: { folge: "der Verlust bleibt ohne Entscheidung", tun: "Verlust entscheiden", woher: MA }, tankbeleg_doppelt: { folge: "der zweite Tankbeleg bleibt abgewiesen", tun: "freigeben oder als doppelt bestätigen", woher: "aus dem Vergleich der Tankbelege" },
  tankbeleg_doppelt_freigegeben: { folge: BELEG, tun: "Tankbeleg erneut senden", woher: "aus der Prüfung" }, tankbeleg_doppelt_verworfen: { woher: "aus der Prüfung" }, tankbeleg_differenz: { woher: "aus dem Tankbeleg und dem gesendeten Betrag" }, tankbeleg_wiederhergestellt: { woher: TANK },
  kraftstoff_anfrage_abgelehnt: { woher: "aus der Prüfung deiner Anfrage" }, kraftstoff_anfrage_revision: { tun: "auf die neue Entscheidung warten", woher: "aus der Prüfung deiner Anfrage" }, kraftstoff_anfrage_angenommen: { woher: "aus der Kraftstoff-Freigabe" }, kraftstoff_freigabe_korrigiert: { woher: "aus der Kraftstoff-Freigabe" },
  kraftstoff_fehlendes_geld: { woher: TANK }, kraftstoff_bewegung_storno: { woher: TANK }, kraftstoff_aufrechnung: { woher: TANK }, kraftstoff_rueckzahlung_ausnahme: { woher: TANK }, kraftstoff_nachricht: { tun: "Nachricht lesen", woher: "aus den Nachrichten zum Tankbeleg" },
  // Fahrt und Fahrzeug
  fahrgemeinschaft_storno: { folge: "die übrigen Mitfahrer sind nicht neu eingeteilt", tun: "Fahrt neu ordnen", woher: "aus der stornierten Schicht" }, fahrgemeinschaft_fahrzeug_problem: { folge: "das Fahrzeug ist nicht geklärt", tun: "Fahrzeug klären oder tauschen", woher: FG },
  fahrgemeinschaft_kraftstoff_konflikt: { tun: "die Kraftstoff-Anfragen dieser Fahrt vergleichen", woher: FG }, fahrgemeinschaft_geaendert: { ma: { tun: "die geänderte Fahrt ansehen" }, woher: FG }, fahrzeug_zugeordnet: { woher: FZ }, fz_anfrage: { woher: FZ }, fz_protokoll: { woher: "aus dem Übergabe-Protokoll", je: [[/^Fahrzeug und Schlüssel zurückholen/, { folge: "Fahrzeug und Schlüssel bleiben bei der Person", tun: "Rückgabe abmachen und Protokoll ausfüllen", woher: FZ }]] },
  fz_panne: { woher: FZ, je: [[/^Panne gemeldet/, { folge: "die Panne ist nicht geklärt", tun: "Panne bearbeiten", woher: MA }]] },
  // Leistungsnachweis, Baustelle, Projekt
  ln_in_korrektur: { folge: "der Leistungsnachweis zählt noch nicht", tun: "korrigieren und neu senden", woher: "aus der Prüfung" }, ln_abrechenbar: { folge: "der Leistungsnachweis bleibt ohne Rechnung", tun: "Rechnung zuordnen", woher: LN },
  ln_sakra_geaendert: { tun: "neue Fassung ansehen", woher: LN }, ln_akzeptanz_zurueck: { woher: "aus der Prüfung" }, ln_entkoppelt: { woher: LN }, ln_phase: { woher: LN }, ln_kw_geoeffnet: { woher: "aus dem Wochenabschluss" }, ln_kw_geschlossen: { woher: "aus dem Wochenabschluss" },
  bautagebuch_behinderung: { folge: "die Behinderung bleibt ungeklärt", tun: "Behinderung klären", woher: "aus dem Bautagebuch" }, nachtrag_abrechenbar: { folge: "der Nachtrag bleibt ohne Rechnung", tun: "Nachtrag abrechnen", woher: "aus dem Projekt" }, nachtrag_entschieden: { woher: "aus dem Projekt" },
  machbarkeit_angenommen: { folge: "im Wochenplan steht der Auftrag noch nicht so", tun: "Wochenplan anpassen", woher: "aus dem Projekt" }, statistik_entscheidung: { woher: STAT, je: [[/^Entscheidung nötig/, { folge: "der Vorschlag bleibt ohne Entscheidung", tun: "Vorschlag entscheiden" }]] }, statistik_befund: { woher: STAT },
  // Material und Unterkunft
  material_baustelle_entfallen: { folge: DRAUSSEN, tun: "Rückgabe klären", woher: MAT }, material_offen_nach_austritt: { folge: DRAUSSEN, tun: "Rückgabe klären", woher: MAT }, material_uebergabe_fehlgeschlagen: { folge: "das Material fehlt auf der Baustelle", tun: "Übergabe neu planen", woher: MAT },
  material_rueckgabe_pruefung: { folge: "die Rückgabe zählt nicht im Bestand", tun: "Foto ansehen und freigeben", woher: MA }, material_ausgegeben: { tun: "Material nach dem Einsatz zurückgeben", woher: MAT }, material_mitgenommen: { woher: "aus dem QR-Scan" },
  material_verbrauch_abweichend: { tun: "klären, warum der Verbrauch abweicht", woher: "aus dem gemeldeten Verbrauch" }, material_verbrauch_zurueckgenommen: { woher: "aus dem gemeldeten Verbrauch" }, material_nicht_erhalten_zurueckgezogen: { tun: "nichts, die Meldung gilt nicht mehr", woher: MAT },
  unterkunft_austritt_monat_zu: { folge: "das Bett bleibt belegt", tun: "erst den Monatsabschluss öffnen, dann das Bett freigeben", woher: BETT }, unterkunft_belegung_beendet: { woher: BETT }, unterkunft_bett_doppelt: { folge: "zwei Personen haben dasselbe Bett", tun: "einer Person ein anderes Bett geben", woher: BETT },
  unterkunft_haus_doppelt: { folge: "für dieselben Nächte wird zweimal Miete gezählt", tun: "einen der beiden Aufenthalte beenden", woher: BETT }, unterkunft_kapazitaet_unzureichend: { tun: "Personen anders verteilen", woher: BETT }, unterkunft_zugewiesen: { woher: BETT },
  unterkunft_vertrag_wieder_geoeffnet: { woher: "aus dem Unterkunft-Vertrag" }, unterkunft_zuordnung_beendet: { woher: BETT }, unterkunft_zuordnung_wieder_geoeffnet: { woher: BETT },
  // Aufgaben, Ziele, Abweichungen, Akte, Rechte
  aufgabe_wiedergeoeffnet: { folge: "die Aufgabe gilt nicht als erledigt", tun: "Aufgabe wieder aufnehmen", woher: AUFGABE }, aufgabe_erinnerung: { tun: "Aufgabe erledigen", woher: AUFGABE }, aufgabe_geloescht: { tun: "nichts, die Aufgabe gibt es nicht mehr", woher: AUFGABE },
  aufgabe_pruefung_aufgehoben: { woher: AUFGABE }, aufgabe_organisation_zurueckgezogen: { woher: AUFGABE }, bericht_gemeldet: { tun: "Bericht lesen", woher: "aus den Berichten der Abteilungen" },
  ziel_zugewiesen: { tun: "Ziel ansehen", woher: ZIELE }, ziel_unzureichend: { folge: "das Ziel gilt nicht als erreicht", tun: "nachbessern und erneut melden", woher: ZIELE }, ziel_rueckmeldung: { folge: "das Ziel bleibt ohne Bewertung", tun: "Ziel bewerten", woher: ZIELE }, ziel_bewertet: { woher: ZIELE },
  nichtkonformitaet: { woher: "aus den Abweichungen", je: [[/^Deine Erklärung ist gefragt/, { folge: "deine Sicht fehlt", tun: "kurz schildern, was war" }], [/^Wirksamkeit prüfen/, { folge: "niemand weiß, ob die Korrektur hilft", tun: "Wirksamkeit eintragen" }], [/^Maßnahme nicht wirksam/, { folge: "die Abweichung bleibt bestehen", tun: "neue Maßnahme festlegen" }]] },
  notenvorschlag_offen: { folge: "der Vorschlag bleibt ohne Entscheidung", tun: "Notenpunkt annehmen oder ablehnen", woher: "aus dem Vorschlag zur Mitarbeiter-Note" }, stellungnahme_entschieden: { woher: "aus deiner Stellungnahme" },
  dokument_geloescht: { woher: "aus der Personalakte" }, funktionen_bestaetigt: { woher: "aus der Personalakte" }, recht_geaendert: { tun: "ansehen, was jetzt erlaubt ist", woher: "aus den Rechten im Datencenter" }, dashboards_zurueckgesetzt: { woher: "aus dem Verlauf" }, protokolle_geloescht: { woher: "aus dem Verlauf" },
  // nur zur Information (Prio „info“), aber mit einem Handgriff
  fahrgemeinschaft_adresse_pruefen: { tun: "Adresse im Datencenter ergänzen", woher: FG }, fahrgemeinschaft_vorschlag: { tun: "Vorschlag ansehen", woher: FG }, nachweis_eingereicht: { tun: "in der Personalakte übernehmen", woher: MA }, stellungnahme_beantwortet: { tun: "Stellungnahme lesen und entscheiden", woher: MA },
  unterkunft_belegung_ohne_konto: { tun: "die Person selbst informieren", woher: BETT }, unterkunft_pruefung_kandidat: { tun: "entscheiden: Unterkunft oder Fahrt", woher: PLAN }, qm_nachfass: { tun: "Anfrage beantworten", woher: "vom Qualitätsmanagement" }, verfuegbarkeit_beantwortet: { tun: "Antwort ansehen", woher: MA },
  einsatz_freigabe_neu_offen: { ma: { tun: "auf die neue Entscheidung warten" }, woher: "aus dem Urlaubsantrag" }, krank_aus_durchfuehrung_zurueck: { tun: "klären, ob die Krankmeldung noch gilt", woher: "aus der Durchführung" }, antrag_geloescht: { woher: ANTRAG }, antrag_wiederhergestellt: { woher: ANTRAG }, antrag_entfallen: { woher: ANTRAG },
  auftrag_geaendert: { folge: "Plan, Fahrt und Unterkunft bleiben beim alten Auftrag", tun: "ansehen, ob dein Bereich noch passt", woher: "aus dem genehmigten Nachtrag" }, lektion_revision: { folge: "die Lektion gilt weiter", tun: "bestätigen oder zurücknehmen", woher: "aus dem Gedächtnis" },
  v2_falsch_bereit: { folge: "die Schicht bleibt offen", tun: "die Schicht neu lösen", woher: "aus der Prüfung der Schicht" }, v2_nachweis_neu_pruefen: { folge: "der Plan rechnet mit der alten Antwort", tun: "die Schicht neu ansehen", woher: "aus dem Vergleich mit der letzten Antwort" },
  entscheidung_abgelehnt: { woher: ENT }, entscheidung_vertagt: { woher: ENT }, entscheidung_geschlossen: { woher: ENT }, entscheidung_geoeffnet: { woher: ENT }, entscheidung_aufschub_zurueckgenommen: { woher: ENT },
});
/** Ce que l'app sait de CETTE cloche. Une sorte non décrite : rien. */
export function sorteVon(n) {
  if (n.typ === "zuweisung_status") return prioNorm(n.prioritaet) === "info" ? { woher: BEST } : /ist noch unsicher/.test(t(n.text))
    ? { folge: "niemand weiß, ob die Person kommt", tun: "nachfragen", woher: BEST } : { folge: PLATZ, tun: "Ersatz einteilen", woher: BEST };
  if (n.typ === "abwesenheit_konflikt" && t(n.an).startsWith("ma:")) return { tun: "nichts, du musst nicht antreten", woher: "aus deiner Abwesenheit" };
  const basis = SORTEN[n.typ] || {}, fall = (basis.je || []).find(([r]) => r.test(t(n.titel)) || r.test(t(n.text))), so = { ...basis, ...((basis.an || {})[t(n.an)] || {}), ...(fall ? fall[1] : {}) }; return t(n.an).startsWith("ma:") && so.ma ? { ...so, ...so.ma } : so;
}
