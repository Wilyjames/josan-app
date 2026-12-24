// ============================================================
//  V2 · PILOT (compte 2, fenêtre C2-PILOT, lot 13) — le plan du pilote : concept 17.2, 17.3, 17.4.
//  PUR : aucun React, aucune lecture réseau, aucune écriture, aucun envoi. La carte des clés (read_from) est PASSÉE
//  par l'appelant ; l'horloge aussi (`heute` en « YYYY-MM-DD », date de Berlin).
//
//  · concept 17.3 — les cinq phases (Referenz → Vergleich → Pilot auf Lesen → Vorbereitung → Erweiterung), leur critère
//    de poursuite, les clés V2 que chaque phase allume (liste EXACTE, une clé = une fiche docs/schalter), la population
//    de chaque clé par profil (lue dans la ligne « **Profil** » de sa fiche), et les quatre motifs de suspension.
//  · concept 17.4 — le périmètre (Disposition, Ressourcen, Entscheider ; une semaine, deux sites), le déroulé jour par
//    jour avec ses critères d'arrêt, la fiche d'une différence (six motifs) et la décision de passage.
//  · concept 17.2 — la question de la première tranche est déjà livrée (ansicht/tranche172.js, banc
//    ansicht/__tests__/ecrans-172-1217.test.jsx) : ici on la cite seulement comme cas du jour 1.
//
//  Une clé est GLOBALE (read_from) : « par profil » = qui la voit, par le droit de l'écran hôte. Aucune clé ne vise un
//  seul profil ; ce qui manque pour restreindre une phase à la population du pilote est rendu par `pilotLuecken`.
//  Lohn / Projekte : manuell, auf Wunsch des Chefs — aucune clé de paie ni de projet n'est dans ce plan.
// ============================================================

export const PROFILE = Object.freeze(["master", "chefin", "teamleiter", "einsatzleiter", "statistiker", "kraftstoff", "fuhrpark",
  "verwaltung", "lohn", "material", "lnb", "projektmanager", "unterkunft", "fahrgemeinschaft", "qm"]);
export const PROFIL_NAME = Object.freeze({
  master: "Administrator", chefin: "Geschäftsführung", teamleiter: "Teamleiter", einsatzleiter: "Einsatzleitung", statistiker: "Statistiker",
  kraftstoff: "Kraftstoff", fuhrpark: "Fuhrpark", verwaltung: "Verwaltung", lohn: "Lohnbuchhaltung", material: "Materialwirtschaft",
  lnb: "LN-Management", projektmanager: "Projektmanager", unterkunft: "Unterkunft", fahrgemeinschaft: "Fahrgemeinschaft", qm: "Qualitätsmanagement",
});

// Les populations, telles que les fiches les écrivent (ligne « **Profil** » de docs/schalter/concept-v2-*.md).
const LEITUNG = Object.freeze(["chefin", "master"]);            // Lage, Zwilling-Steuerung (REGLER_SICHT, lib/fixProfileSicht1216.js)
const GF = Object.freeze(["chefin"]);                           // tagesbericht_ablauf_konto() = 'leitung'
const PLAN = PROFILE;                                           // Ansicht « plan » : les 15 profils (lib/roles.js, STATS_BASE)
const MOTOR = Object.freeze([]);                                // kein Bildschirm — reiner Motor
const MITARBEITER = Object.freeze([]);                          // nur Mitarbeiter-Konten (kein Büroprofil der Liste)

/** I107 ④ — « Lohn / Projekte : manuell » : les clés V2 qui touchent Projekte / Auftrag ont leur fiche mais ne sont PAS
 *  dans le plan du pilote (aucune clé de paie ni de projet). Liste nommée, fermée : le banc 173-174 vérifie que chacune
 *  a sa fiche, n'est pas au plan et porte bien un mot de paie ou de projet dans son nom. */
export const MANUELL = Object.freeze([
  Object.freeze({ key: "concept:v2_auftrag_ein_fakt_1219", warum: "Auftrag geändert: ein Fakt mit dem Server (A17) — Projekte manuell" }),
  Object.freeze({ key: "concept:v2_projekte_deckel_1219", warum: "Zulässigkeit: höchstens 2 Projekte (A14) — Projekte manuell" }),
  Object.freeze({ key: "concept:v2_rechnungen_echt_1219", warum: "Zahlungen und Rechnungen (R25, Geld) — Projekte manuell, schaltet sich nicht automatisch ein (COORD 19.12, A22)" }),
  Object.freeze({ key: "concept:v2_rechnungen_bezahlt_echt_1219", warum: "Zahlungseingang der Rechnungen als zweite Quelle (R25, Geld) — Projekte manuell, schaltet sich nicht automatisch ein (wie concept:v2_rechnungen_echt_1219)" }),   // I158g
]);

/** Les cinq phases du concept 17.3, dans l'ordre. `weiter` = le critère de poursuite, mot pour mot traduit. */
export const PHASEN = Object.freeze([
  { key: "referenz", name: "Referenz", wer: "Fiktive, stabile Daten und datierte Szenarien", modus: "nur Kopie",
    weiter: "Erwartete Ergebnisse vor der Rechnung schriftlich festgelegt" },
  { key: "vergleich", name: "Vergleich", wer: "Geschäftsführung und Administrator", modus: "paralleles Lesen: heutige Ergebnisse neben V2",
    weiter: "Alle wichtigen Abweichungen erklärt oder korrigiert" },
  { key: "pilot", name: "Pilot auf Lesen", wer: "Kleiner Kreis: Disposition, Ressourcen, Entscheider", modus: "nur lesen, keine neue automatische Handlung",
    weiter: "Die Teams verstehen das Ergebnis und die Unbekannten" },
  { key: "vorbereitung", name: "Vorbereitung", wer: "Alle Büro-Profile mit Wochenplan", modus: "echte Dossiers vorbereitet, Zustimmung und Handlung nur über erlaubte Wege",
    weiter: "Jede Handlung lässt sich nachlesen und der Entscheidung zuordnen" },
  { key: "erweiterung", name: "Erweiterung", wer: "Je Bereich, Geste und Population gewählt", modus: "Selbstständigkeit je Bereich, mit Stopp",
    weiter: "Überwachung, Stopp und Rückkehr zum vorherigen Verhalten nachgewiesen" },
]);

/**
 * concept 17.3 — LA liste exacte : chaque clé V2 livrée (une fiche docs/schalter/<clé>.md), sa phase, qui la voit.
 * Ordre : par phase, puis par nom. `pilot` = notre propre clé (l'écran du plan, Geschäftsführung, phase Referenz).
 */
export const SCHLUESSEL = Object.freeze([
  // C2-ROUGES-POSE-N (19.12) : les clés V2 du compte 1 (fiches docs/schalter/concept-v2-* de la pose m / pose n), rangées
  // par phase selon leur ligne « **Profil** » ; liste exacte = fiches (concept 17.3). Moteurs et serveur sans écran → Referenz.
  { key: "concept:v2_audit16_1218", phase: "referenz", sieht: MOTOR, was: "Prüfregeln der V2-Verträge (Audit 16)" },
  { key: "concept:v2_audit_terrain_1218", phase: "referenz", sieht: MOTOR, was: "Korrekturen Audit 10.5 und 12 (Motor)" },
  { key: "concept:v2_befund_l2_1218", phase: "referenz", sieht: MOTOR, was: "Befund-Fakten vom Server" },
  { key: "concept:v2_ereignisse_r10_1218", phase: "referenz", sieht: MOTOR, was: "Panne und Ende der Schicht als Fakten" },
  { key: "concept:v2_parallel_1218", phase: "referenz", sieht: MOTOR, was: "V1-Verbraucher parallel gelesen" },
  { key: "concept:v2_lage_verbraucher_1220", phase: "referenz", sieht: MOTOR, was: "Verbraucher des Plans: Ziele und Warnkarten im Register der Lage" },   // c3 (20.12) : concept 16 l.1271, fiche concept-v2-lage-verbraucher-1220.md
  { key: "concept:v2_basis_auftrag_1220", phase: "referenz", sieht: MOTOR, was: "Basis eines Chiffres: aus dem Plan abgeleitet, Auftrag nicht gelesen" },   // c3 (20.12) : concept 19.1c l.1482, fiche concept-v2-basis-auftrag-1220.md
  { key: "concept:v2_vertraege_echt_1218", phase: "referenz", sieht: MOTOR, was: "Verträge 16.3 an den echten Aufrufern" },
  { key: "concept:v2_vertrag_alle_1220", phase: "referenz", sieht: MOTOR, was: "Verträge 16.3 für alle Objekte: unvollständige markiert" },   // c3 lot 10 (20.12) : §16.3, fiche concept-v2-vertrag-alle-1220.md
  { key: "concept:v2_vertrag_prioritaet_1220", phase: "referenz", sieht: MOTOR, was: "Vertragliche Priorität je Posten (7.6), sonst „nicht hinterlegt“" },   // c3 lot 21 (20.12) : §7.6, fiche concept-v2-vertrag-prioritaet-1220.md
  { key: "concept:v2_krise_finition_1218", phase: "vergleich", sieht: LEITUNG, was: "Krise: Feinschliff (Beträge nur für Geld-Profile)" },
  { key: "concept:v2_vergleich_tranche_1218", phase: "vergleich", sieht: LEITUNG, was: "Erste Tranche im Vergleich" },
  { key: "concept:v2_bedingungen_libell_1218", phase: "pilot", sieht: LEITUNG, was: "„Bedingungen“ in der Lage" },
  { key: "concept:v2_lage_gesten_1218", phase: "pilot", sieht: LEITUNG, was: "Lage: Ursache prüfen, Optionen vergleichen" },
  { key: "concept:v2_lage_kopf_details_1218", phase: "pilot", sieht: LEITUNG, was: "Lage: Woche, Folgeglieder, Quellen prüfen" },
  { key: "concept:v2_lage_umfang_1218", phase: "pilot", sieht: LEITUNG, was: "Lage: Umfang je Profil" },
  { key: "concept:v2_ablaeufe_dossier_1220", phase: "vorbereitung", sieht: LEITUNG, was: "Abläufe je Dossier: Abläufe, Schritte und Entscheidungen getrennt gezählt" },   // C3 (20.12)
  { key: "concept:v2_prognose_ist_1220", phase: "vorbereitung", sieht: LEITUNG, was: "Prognose gegen Ist: getrennt gegen den später gelesenen Plan und die dokumentierte Ausführung" },   // C3 (20.12)
  { key: "concept:v2_lektion_schwelle_1220", phase: "vorbereitung", sieht: MOTOR, was: "Lektion: Schwellenanpassung nach den Stufen, alter Wert bleibt (Motor)" },   // C3 (20.12)
  { key: "concept:v2_audit_19_1218", phase: "vorbereitung", sieht: Object.freeze(["chefin", "einsatzleiter"]), was: "Drei Fragen eines abgeschlossenen Dossiers" },
  { key: "concept:v2_ausfuehrung_1218", phase: "vorbereitung", sieht: Object.freeze(["chefin", "einsatzleiter"]), was: "Ausführung der Entscheidungen" },
  { key: "concept:v2_geste_nachweis_1220", phase: "vorbereitung", sieht: Object.freeze(["chefin", "einsatzleiter"]), was: "Ausführung: Rechte und Nachweis des Gestes" },
  { key: "concept:v2_ausfuehrung_bleibt_1220", phase: "vorbereitung", sieht: Object.freeze(["chefin", "einsatzleiter"]), was: "Ausführung: was nach der Korrektur im Dossier bleibt" },
  { key: "concept:v2_dossier_folge_1220", phase: "vorbereitung", sieht: Object.freeze(["chefin", "einsatzleiter"]), was: "Ausführung: die Suite eines Dossiers (Restvorfälle, Wiederaufnahme, Korrektur, Lektion, Wirtschaft)" },
  { key: "concept:v2_ausfuehrung_basis_1220", phase: "vorbereitung", sieht: Object.freeze(["chefin", "einsatzleiter"]), was: "Ausführung: vor jeder Ausführung den heutigen Stand neu lesen" },
  { key: "concept:v2_wiederaufnahme_1220", phase: "vorbereitung", sieht: Object.freeze(["chefin", "einsatzleiter"]), was: "Ausführung: Wiederaufnahme eines gescheiterten Auftrags und ausdrückliche Korrektur" },
  { key: "concept:v2_storno_bedingungen_1220", phase: "vorbereitung", sieht: Object.freeze(["chefin", "einsatzleiter"]), was: "Ausführung: bei Verzicht stornierbar, Kosten, Berechtigung" },
  { key: "concept:v2_vorpruefung_abweichung_1220", phase: "vorbereitung", sieht: Object.freeze(["chefin", "einsatzleiter"]), was: "Entscheidung anlegen: Abweichungen der Vorprüfung zeigen, gültige Optionen behalten" },
  { key: "concept:v2_assistent_dossier_1220", phase: "vorbereitung", sieht: Object.freeze(["chefin", "einsatzleiter"]), was: "Assistent: Was ist nach meiner Entscheidung passiert?" },
  { key: "planspiel:v2_assistent_stimme_1221", phase: "vorbereitung", sieht: PLAN, was: "Digitaler Zwilling: im Ort „Stimme“ den Josan-Assistenten der V2 fragen (nur lesen, Aktionen nur geprüft)" },   // C3 21.12 (ordre n°138, L10 P-V2-ASSISTENT-STIMME, §15.3)
  { key: "concept:v2_dossier_1218", phase: "vorbereitung", sieht: Object.freeze(["chefin", "einsatzleiter"]), was: "Entscheidungsdossier mit einem Ausführer" },
  { key: "concept:v2_experte_1219", phase: "vorbereitung", sieht: PLAN, was: "Wie gerechnet: Fassungen, Regeln, Lesezeiten" },
  { key: "concept:v2_erinnerung_sofort_1218", phase: "vorbereitung", sieht: Object.freeze(["einsatzleiter"]), was: "Erledigte Erinnerung verschwindet sofort (Glocke)" },
  { key: "planspiel:v2_kanal_ort_1221", phase: "vorbereitung", sieht: LEITUNG, was: "Digitaler Zwilling: im Ort Kommunikation der Verlauf der Tausche und die Regel der Erinnerungen" },   // C3 21.12 (ordre n°138, L8 P-V2-KANAL-ORT)
  { key: "concept:v2_quellen_1218", phase: "vorbereitung", sieht: PLAN, was: "Stand und Quelle an jedem Element" },
  { key: "concept:v2_ressource_rueckkehr_1219", phase: "vorbereitung", sieht: Object.freeze(["einsatzleiter", "teamleiter", "fuhrpark", "material"]), was: "Ressource wieder einsatzbereit" },
  { key: "concept:v2_ein_ausfuehrer_1219", phase: "vorbereitung", sieht: MOTOR, was: "Ein Ausführer: nur über die Vernetzung (Motor)" },   // compte 3 (pilot-173-174 ①)
  { key: "concept:v2_entwurf_1219", phase: "vorbereitung", sieht: MOTOR, was: "Entwurf mit Annahmen, geplante Veröffentlichung (Motor)" },   // compte 3 (pilot-173-174 ①)
  { key: "concept:v2_ablesung_diff_1219", phase: "vorbereitung", sieht: MOTOR, was: "Unterschied zwischen zwei Ablesungen (Motor)" },   // compte 3 (pilot-173-174 ①)
  { key: "concept:v2_bestand_gemeinsam_1219", phase: "vorbereitung", sieht: PLAN, was: "Material · gemeinsamer Bestand aller Baustellen" },   // compte 3 (pilot-173-174 ①)
  { key: "concept:v2_beleg_stand_1220", phase: "vorbereitung", sieht: PLAN, was: "Dossier: Beleg erhalten, zugeordnet, geprüft, angenommen" },   // C3 20.12 (RESTE-CONCEPT l.270)
  { key: "concept:planspiel_innen_univers_1220", phase: "vorbereitung", sieht: PLAN, was: "Digitaler Zwilling: das Innere als Bild (Kraftstoff zuerst), Liste als zweiter Reiter" },   // C3 20.12 (ordre n°92, P-INNEN-UNIVERS)
  { key: "planspiel:rundgang_recette_1221", phase: "referenz", sieht: LEITUNG, was: "Digitaler Zwilling: Rundgang der Prüfungen unten im Steuerpult (sechs Versuche, 60 Fälle, Nachweise, Verweise; auf einer Kopie)" },   // C3 21.12 (ordre n°138, lot L12 P-RUNDGANG-RECETTE)
  { key: "planspiel:v2_tafel_bahnhof_1221", phase: "vorbereitung", sieht: LEITUNG, was: "Digitaler Zwilling: die Tafel V2 im Bahnhof (Art der Werte, Gewinn je Maßnahme, Zähler und Nenner, Abgleich, bedrohte Stunden, Belege)" },   // C3 21.12 (ordre n°138, L2 P-V2-TAFEL-BAHNHOF)
  { key: "planspiel:v2_gedaechtnis_ort_1221", phase: "vorbereitung", sieht: LEITUNG, was: "Digitaler Zwilling: im Ort „Gedächtnis“ Ergebnis, Beweisstufen, Lektion und Nutzen der V2" },   // C3 21.12 (ordre n°138, L6 P-V2-GEDAECHTNIS-ORT)
  { key: "planspiel:v2_lage_1221", phase: "vorbereitung", sieht: LEITUNG, was: "Digitaler Zwilling: die Lage (fünf Fragen, drei Gesten, Warum?, Antwort, Regelkreis, Abläufe je Dossier) unter der Stadt" },   // C3 21.12 (ordre n°138, lot L1 P-V2-LAGE)
  { key: "concept:v2_antwort_ecran_1220", phase: "vorbereitung", sieht: PLAN, was: "Dossier: Antworten offen, Wirkung von Zusage und Absage" },   // C3 20.12 (RESTE-CONCEPT l.506)
  { key: "concept:v2_dossier_wirkung_felder_1220", phase: "vorbereitung", sieht: PLAN, was: "Entscheidung anlegen: lokale und übergreifende Auswirkung, Vorbehalte je Option" },   // C3 20.12 (RESTE-CONCEPT 14-05)
  { key: "concept:v2_dossier_statistik_1220", phase: "vorbereitung", sieht: LEITUNG, was: "Entscheidung anlegen: Kette Entscheidung → Ausführung → Menge → wirtschaftlicher Nachweis" },   // c3 lot 12 (20.12) : §16.2, fiche concept-v2-dossier-statistik-1220.md
  { key: "concept:v2_gesten_natur_1220", phase: "vorbereitung", sieht: PLAN, was: "Entscheidung anlegen: Art jedes Schritts (vorbereitend, umkehrbar, zustimmungspflichtig, nicht umkehrbar), Bestätigung vor der Ausführung" },   // C3 20.12 (RESTE-CONCEPT 14-10)
  { key: "concept:v2_ueberwachung_server_1219", phase: "vorbereitung", sieht: MOTOR, was: "Überwachung auf dem Server: Lücken ohne offenen Browser" },
  { key: "concept:v2_ueberwachung_server_ansicht_1219", phase: "vorbereitung", sieht: GF, was: "Überwachung: vom Server gemeldete Lücken sehen" },
  { key: "concept:v2_signale_alle_1218", phase: "vorbereitung", sieht: Object.freeze(PROFILE.filter((p) => p !== "lohn")), was: "Alle Signale in „Meine Signale“" },
  { key: "concept:v2_terrain_l1_1218", phase: "vorbereitung", sieht: PLAN, was: "Meine Signale: Erledigt, wenn · Schon getan" },
  { key: "concept:v2_signale_buendeln_1220", phase: "vorbereitung", sieht: Object.freeze(["chefin", "einsatzleiter"]), was: "Meine Signale: Hinweise gebündelt (eine Zeile)" },
  { key: "concept:v2_erinnerung_antwort_1222", phase: "vorbereitung", sieht: Object.freeze([]), was: "Server: eine Antwort nimmt überflüssige Erinnerungen sofort zurück" },   // C2-KONZEPT-RESTE 22.12 (concept 4.1)
  { key: "concept:v2_nicht_zugeordnet_1222", phase: "vorbereitung", sieht: Object.freeze(["chefin"]), was: "Lage unten: Stunden ohne sicheres Projekt, Personen ohne Personalnummer" },   // C2-KONZEPT-RESTE 22.12 (concept 5.4)
  { key: "concept:v2_lv_ursache_reichweite_1222", phase: "vorbereitung", sieht: Object.freeze(["projektmanager", "chefin"]), was: "LV-Alarme: eine Ursache, ein Fall, mit den betroffenen geplanten Schichten" },   // C2-KONZEPT-RESTE 22.12 (concept 4.2)
  { key: "concept:v2_verlagert_echt_1222", phase: "vorbereitung", sieht: Object.freeze(["chefin"]), was: "Ergebniskontrolle: der Monat danach, verbessert oder nur verlagert" },   // C2-KONZEPT-RESTE 22.12 (concept 1.3)
  { key: "concept:v2_nachtabfahrt_echt_1222", phase: "vorbereitung", sieht: Object.freeze(["chefin"]), was: "Ergebniskontrolle: Lektion Nachtabfahrten aus den echten Fahrten" },   // C2-KONZEPT-RESTE 22.12 (concept 15.2)
  { key: "concept:v2_erinnerung_empfaenger_1222", phase: "vorbereitung", sieht: Object.freeze([]), was: "Server: jede Erinnerung beim richtigen Empfänger (Schicht geändert, Sakra gewechselt, Vertretung)" },   // C2-LUECKEN-A 22.12 (concept 4.1)
  { key: "concept:v2_lv_ursache_1220", phase: "vorbereitung", sieht: Object.freeze(["chefin", "projektmanager"]), was: "Entscheidungen: LV-Alarme einer Ursache (ein Los) als ein Fall, mit Reichweite auf das Projekt" },   // C3 20.12 (lot 20, concept 4.2 [T12])
  { key: "concept:v2_identitaet_1222", phase: "vorbereitung", sieht: Object.freeze(["einsatzleiter", "projektmanager"]), was: "Wochenplan: eine Kopie nennt ihr Original; eine Schicht, die zwei Projekte beanspruchen, zählt zu keinem, bis jemand klärt" },   // 22.12 (concept §5.4)
  { key: "concept:v2_parcours_1222", phase: "vorbereitung", sieht: Object.freeze(["chefin", "einsatzleiter"]), was: "Plan senden: belegte Betten und fehlende Nächte; Tage kopieren: Wirkung aller gewählten Tage; LN: zum Zeitbefund und zurück; Leitstand: Herkunft der Diagnose" },   // 22.12 (concept §4.2)
  { key: "concept:v2_dossier_vier_sichten_1220", phase: "vorbereitung", sieht: PLAN, was: "Meine Signale: Akte gemeinsamen Ursprungs, jeder Fakt mit seinem Stand, jedes Profil sieht seinen Teil" },   // lot c3 20.12 (12.2 l. 906)
  { key: "concept:v2_verdikt_rolle_1220", phase: "vorbereitung", sieht: PLAN, was: "Lage: derselbe Fall, je Rolle im erlaubten Detail" },   // lot c3 20.12 (17.1 L3, l. 1304)
  { key: "concept:v2_sicht_baustelle_1220", phase: "vorbereitung", sieht: PLAN, was: "Rechte je Baustelle: verborgene Baustelle nur „nicht verfügbar“" },   // c3 lot 18 (20.12, §16.5 ; décision du Chef 21:22Z)
  { key: "concept:v2_sicht_kanal_1220", phase: "vorbereitung", sieht: PLAN, was: "Rechte je Baustelle auch in Export, Verlauf und Assistent" },   // c3 lot 19 (20.12, §10.2 / §16.5 ; décision du Chef 21:22Z)
  { key: "concept:v2_zuordnung_bestaetigen_1220", phase: "vorbereitung", sieht: Object.freeze(["chefin", "einsatzleiter"]), was: "Dossier: „Zuordnung bestätigen“ bei Vorschlägen nur nach Text (lokal)" },
  { key: "concept:v2_abschluss_ln_1220", phase: "vorbereitung", sieht: PLAN, was: "Meine Signale: LN abgelehnt erst erledigt, wenn eine annehmbare Fassung beim berechtigten Empfänger angekommen ist" },
  { key: "concept:v2_dossier_akte_1220", phase: "vorbereitung", sieht: PLAN, was: "Dossier: auslösendes Ereignis, Vorfall, erreichte Objekte mit Version, schon getan (lesbar, ohne Kennungen)" },
  { key: "concept:v2_abschluss_nachweis_1220", phase: "vorbereitung", sieht: PLAN, was: "Meine Signale: Nachweis läuft ab erst erledigt mit gültigem Nachweis zum Termin oder zulässiger Ersatzzuteilung" },
  { key: "concept:v2_erste_schicht_bedingungen_1220", phase: "vorbereitung", sieht: PLAN, was: "Meine Signale: neue Person erst erledigt, wenn die Bedingungen für den ersten Einsatz erfüllt sind" },
  { key: "concept:v2_baustelle_abschluss_1220", phase: "vorbereitung", sieht: PLAN, was: "Meine Signale: Baustellenende mit Abschlussliste, Restausgaben und Lehren (ohne Namen der Baustelle)" },
  { key: "concept:v2_unterkunft_storno_1220", phase: "vorbereitung", sieht: Object.freeze(["unterkunft", "verwaltung"]), was: "Meine Signale: stornierte Unterkunft mit vom Büro erfassten Restkosten, sonst „Preis nicht festgelegt“" },   // K-CONCEPT-FIN-C lot 11 (§12.1 l. 893, décision du Chef 20.12 21:22Z)
  { key: "concept:v2_ziel_echt_1218", phase: "vorbereitung", sieht: PLAN, was: "Gleiches Ziel, vier Blickwinkel (echter Plan)" },
  { key: "concept:v2_steuerung_echt_1219", phase: "vorbereitung", sieht: LEITUNG, was: "Zwilling-Steuerung auf echten Daten: vier Wege, beste vergleichbare Woche" },   // K-STEUERUNG-ECHT (compte 3)
  { key: "concept:v2_ziele_lage_abgleich_1220", phase: "vorbereitung", sieht: MOTOR, was: "Ziele mit Lage abgleichen: Durchgang, Zielabstand, festgestellter Verlust getrennt (Motor; Steuerung bleibt aus)" },   // c3 lot concept §2.1 l. 136, fiche concept-v2-ziele-lage-abgleich-1220.md
  // Referenz — les moteurs (aucun écran) et l'écran du plan
  { key: "concept:v2_ausfuehrung_1216", phase: "referenz", sieht: MOTOR, was: "Motor Ausführung" },
  { key: "concept:v2_dossier_1216", phase: "referenz", sieht: MOTOR, was: "Motor Dossier" },
  { key: "concept:v2_modell_1218", phase: "referenz", sieht: MOTOR, was: "Motor Modell" },
  { key: "concept:v2_personal_1216", phase: "referenz", sieht: MOTOR, was: "Motor Personal" },
  { key: "concept:v2_pilot_1219", phase: "referenz", sieht: LEITUNG, was: "Pilot-Plan (dieser Bildschirm)" },
  { key: "planspiel:v2_pilot_pult_1221", phase: "referenz", sieht: LEITUNG, was: "Digitaler Zwilling: der Pilot-Plan unten im Steuerpult (Reihenfolge L0–L7, Phasen, Ablauf)" },   // C3 21.12 (ordre n°138, lot L11 P-V2-PILOT-PULT)
  { key: "concept:v2_pilot_passage_1220", phase: "referenz", sieht: LEITUNG, was: "Pilot: Freigabe des Übergangs je Rolle (Disposition, Ressourcen, Fach, Geschäftsführung)" },   // c3 lot 26 (20.12) : §17.4 l. 1346, fiche concept-v2-pilot-passage-1220.md
  { key: "concept:v2_propagation_1216", phase: "referenz", sieht: MOTOR, was: "Motor Weitergabe" },
  { key: "concept:v2_resilienz_1216", phase: "referenz", sieht: MOTOR, was: "Motor Resilienz" },
  { key: "concept:v2_ressourcen_1216", phase: "referenz", sieht: MOTOR, was: "Motor Ressourcen" },
  { key: "concept:v2_szenario_1216", phase: "referenz", sieht: MOTOR, was: "Motor Szenario" },
  { key: "concept:v2_ziel_1216", phase: "referenz", sieht: MOTOR, was: "Motor Ziel" },
  // C2-INTEGRATION (19.12) : les clés-moteurs livrées par les autres fenêtres du compte 2 (aucun écran).
  { key: "concept:v2_arbeit_1219", phase: "referenz", sieht: MOTOR, was: "Motor Arbeit (15 Büro-Profile)" },
  { key: "concept:v2_autonomie_1216", phase: "referenz", sieht: MOTOR, was: "Motor Autonomie" },
  { key: "concept:v2_chiffres_1219", phase: "referenz", sieht: MOTOR, was: "Motor Kennzahlen 6.2–6.7" },
  { key: "concept:v2_equipe_1219", phase: "referenz", sieht: MOTOR, was: "Motor Team-Nachweis" },
  { key: "concept:v2_faisable_1219", phase: "referenz", sieht: MOTOR, was: "Motor Machbarkeit" },
  { key: "concept:v2_l0_1216", phase: "referenz", sieht: MOTOR, was: "Motor L0" },
  { key: "concept:v2_maxalter_1219", phase: "referenz", sieht: MOTOR, was: "Gültigkeitsdauer der Quellen (maxAlter)" },   // C2-MONTAGES-C2 (F33)
  { key: "concept:v2_messen_1219", phase: "referenz", sieht: MOTOR, was: "Motor Nutzen-Kennzahlen" },
  { key: "concept:v2_modell_ebenen_1219", phase: "referenz", sieht: MOTOR, was: "Motor Modell-Ebenen" },
  { key: "concept:v2_niveau4_1219", phase: "referenz", sieht: MOTOR, was: "Motor Stufe 4" },
  { key: "concept:v2_signal_eintraege_1219", phase: "referenz", sieht: MOTOR, was: "Signal-Einträge (Daten)" },
  { key: "concept:v2_team_unterkunft_1219", phase: "referenz", sieht: MOTOR, was: "Motor Team-Zeitraum und Unterkunft je Person und Nacht" },   // K-R40 (compte 3)
  { key: "concept:v2_zeit_1216", phase: "referenz", sieht: MOTOR, was: "Motor Zeit" },
  // C2-ROUGES-BASE (19.12) : les clés livrées après la vague 2 (une fiche docs/schalter chacune). Moteurs sans écran → Referenz.
  { key: "concept:v2_antwort_1219", phase: "referenz", sieht: MOTOR, was: "Motor Antwort" },
  { key: "concept:v2_audit_14_15_1219", phase: "referenz", sieht: MOTOR, was: "Korrekturen Audit 14–15 (Motor)" },
  { key: "concept:v2_assistent_option_gueltig_1220", phase: "referenz", sieht: MOTOR, was: "Assistent: Kosten und Gültigkeit der Option (Motor)" },
  { key: "concept:v2_assistent_kontext_1220", phase: "referenz", sieht: MOTOR, was: "Assistent: Kontext nur für erlaubte Objekte (Motor)" },
  { key: "concept:v2_assistent_deckung_1220", phase: "referenz", sieht: MOTOR, was: "Assistent: Woche im Geste, Folgewochen gelesen (Motor)" },
  { key: "concept:v2_assistent_typen_1220", phase: "referenz", sieht: MOTOR, was: "Assistent: Übung für die fünf berechneten Fragetypen vorbereitet (Motor)" },
  { key: "concept:v2_assistent_anwendung_1220", phase: "referenz", sieht: MOTOR, was: "Assistent: Anwendung durch dieselbe Prüfung wie der Fachbildschirm, nichts ausgeführt (Motor)" },
  { key: "concept:v2_assistent_deckung_funktion_1220", phase: "referenz", sieht: MOTOR, was: "Assistent: Deckung je Funktion der gezeigten Woche aus bereits berechneter Prognose (Motor)" },
  { key: "concept:v2_audit_18_20_1219", phase: "referenz", sieht: MOTOR, was: "Korrekturen Audit 18–20 (Motor)" },
  { key: "concept:v2_audit11_1219", phase: "referenz", sieht: MOTOR, was: "Korrekturen Audit 11 (Motor)" },
  { key: "concept:v2_bildschirme_1219", phase: "referenz", sieht: MOTOR, was: "Motor Bildschirme" },
  { key: "concept:v2_pilot_profil_1219", phase: "referenz", sieht: MOTOR, was: "Pilot je Profil (Hauptschlüssel ; Karte im Pilot-Bildschirm, Population = concept:v2_pilot_1219)" },
  { key: "concept:v2_vergleich_1219", phase: "referenz", sieht: MOTOR, was: "Motor Vergleich V1 ↔ V2" },
  { key: "concept:v2_versprechen_1219", phase: "referenz", sieht: MOTOR, was: "Motor Versprechen" },
  { key: "concept:v2_verstehen_1219", phase: "referenz", sieht: MOTOR, was: "Motor Verstehen" },
  { key: "concept:v2_pilot_1218", phase: "vorbereitung", sieht: LEITUNG, was: "Pilot: Korrekturen Audit 17.3/17.4 (im Pilot-Bildschirm)" },
  { key: "concept:v2_population_1219", phase: "vorbereitung", sieht: MOTOR, was: "Aktivierung je Population (Hauptschlüssel ; Population = Bildschirm)" },
  { key: "concept:v2_neuberechnen_1219", phase: "referenz", sieht: MOTOR, was: "Neu rechnen und Freigabe neu prüfen (16.8)" },   // C2-DEFAUTS-ESSAI-N : kein eigener Bildschirm → Referenz
  { key: "concept:v2_audit54_1219", phase: "vorbereitung", sieht: MOTOR, was: "Korrekturen Audit 00–11: ein Wortschatz (Motor)" },   // I107 ④ (compte 2)
  { key: "concept:v2_perf_1219", phase: "referenz", sieht: MOTOR, was: "Personal schneller rechnen (16.4)" },   // I142 : fiche arrivée sur la tête ee81027042 après la base d'I107 (5b7489ad20)
  { key: "concept:v2_zwei_tabs_c2_1219", phase: "referenz", sieht: MOTOR, was: "Schutz: zwei Tabs überschreiben sich nicht still (kein Bildschirm)" },   // QUELLEN #220 final : fiche 953e4d347d (aucune vue, une garde) — à confirmer compte 2
  { key: "concept:v2_buero_listen_1219", phase: "vorbereitung", sieht: MOTOR, was: "Vier Büro-Listen im Lage-Ergebnis (kein Bildschirm)" },   // I107 ④ (compte 1, A52 : à confirmer, besoins)
  { key: "concept:v2_pilot_p3_1219", phase: "referenz", sieht: LEITUNG, was: "Pilot: Aussetzen-Prüfung aus den Recette-Ergebnissen" },   // C2-DEFAUTS-ESSAI-N : avec v2_pilot_1218 (fiche : Geschäftsführung, Administrator)
  { key: "concept:v2_pilot_befunde_1220", phase: "referenz", sieht: LEITUNG, was: "Pilot: Zähler der Aussetzen-Prüfung aus den Recette-Ergebnissen im Pilot-Plan" },   // C3 (20.12, lot 24, §17.3)
  { key: "concept:v2_wochen_ordnung_1219", phase: "referenz", sieht: MOTOR, was: "Personal: Wochen in der Reihenfolge des Kalenders" },   // I170 : fiche concept-v2-wochen-ordnung-1219 (« kein eigener Bildschirm »)
  { key: "concept:v2_lektion_revision_1219", phase: "referenz", sieht: MOTOR, was: "Gedächtnis: Lektion zur Revision fällig" },   // I170 : fiche concept-v2-lektion-revision-1219 (« kein eigener Bildschirm, reiner Text des Signals »)
  // Vergleich — fiktive Krise und Vergleich, nur Zwilling-Steuerung
  { key: "concept:v2_ecran_krise_1217", phase: "vergleich", sieht: LEITUNG, was: "Krise A · B · C" },
  { key: "concept:v2_ecran_vergleich_1217", phase: "vergleich", sieht: LEITUNG, was: "Vergleich P0 · P1 · P2" },
  { key: "concept:v2_krise_voll_1218", phase: "vergleich", sieht: LEITUNG, was: "Krise vollständig" },
  { key: "concept:v2_krise_echt_1219", phase: "vergleich", sieht: LEITUNG, was: "Krise: 16:40 auf einem echten Entscheidungsdossier" },   // K-KRISE-ECHT (compte 3) : fiche concept-v2-krise-echt-1219.md ; Preise « nicht festgelegt » ; indépendante de krise_voll
  { key: "concept:v2_ecran_nutzen_1219", phase: "vergleich", sieht: LEITUNG, was: "Nutzen und Stufe 4 (Geschäftsführung, Administrator)" },
  { key: "concept:v2_messen_echt_1219", phase: "vergleich", sieht: LEITUNG, was: "Nutzen: echte Quellen der Messung (Autopilot, Entscheidungsregister)" },
  { key: "concept:v2_inverse_1219", phase: "vergleich", sieht: LEITUNG, was: "Strategie-Ebene im Vergleich" },
  { key: "concept:v2_inverse_reel_1219", phase: "vergleich", sieht: LEITUNG, was: "Ziel suchen und Strategie mit dem echten Plan (angespannteste Nacht als Vorschlag)" },
  { key: "concept:v2_entlastung_belegt_1219", phase: "vergleich", sieht: LEITUNG, was: "Strategie mit dem echten Plan: welche Schichten eine Option bereit macht (Prüfhinweis)" },   // C3 K-ENTLASTUNG-BELEGT (concept 1.4)
  { key: "concept:v2_audit_reste_1219", phase: "vergleich", sieht: LEITUNG, was: "Zeile „Neu berechnet“ im Vergleich" },
  { key: "concept:v2_ecran_choix_1219", phase: "vergleich", sieht: LEITUNG, was: "Wahl im Vergleich" },
  { key: "concept:v2_ziel_rahmen_1219", phase: "vergleich", sieht: LEITUNG, was: "Ziel-Rahmen mit Beträgen" },
  { key: "concept:v2_ziel_haus_1219", phase: "vergleich", sieht: LEITUNG, was: "Ziel-Suche mit den Regeln des Hauses (Szenarien, Inverse auf dem echten Plan)" },   // QUELLEN 19.12 : fiche 6d76f35529 (compte 2) — Zwilling-Steuerung › Szenarien = LEITUNG, aux côtés de v2_inverse_reel_1219 — à confirmer compte 2
  { key: "concept:v2_ecran_steuerung_1218", phase: "vorbereitung", sieht: LEITUNG, was: "Zwilling-Steuerung: vier Wege" },
  { key: "concept:v2_bestaetigung_verantwortlich_1219", phase: "vergleich", sieht: LEITUNG, was: "Krise: Verantwortlicher je Zusage, „ohne Antwort“" },
  { key: "concept:v2_fristen_fragil_1219", phase: "vergleich", sieht: LEITUNG, was: "Krise: Fristen und Fragilität (8.3, 8.4)" },   // QUELLEN #220 final : fiche 45c5595f86 (écran sous Krise, comme bestaetigung_verantwortlich) — à confirmer compte 2
  { key: "concept:v2_fristen_echt_1219", phase: "vergleich", sieht: LEITUNG, was: "Krise: Fristen auf echten Daten (nur mit „Fristen fragil“)" },   // I150i compte 2 : fiche concept-v2-fristen-echt-1219.md ; sans effet tant que fristen_fragil reste AUS
  // Pilot auf Lesen — echte Daten, nur lesen, nur Leitung
  { key: "concept:v2_echte_daten_1217", phase: "pilot", sieht: LEITUNG, was: "Echte Daten lesen (in den Leitungs-Bildschirmen)" },
  { key: "concept:v2_domaenen_alle_1219", phase: "vorbereitung", sieht: PLAN, was: "Quellenband: eine Zeile je Bereich (Personal, Fahrzeug, Unterkunft, Material, Büro), V2 und V1 (nur mit Echte Daten an)" },   // K-R5 (compte 3) : fiche concept-v2-domaenen-alle-1219.md (pilot-173-174 ①)
  { key: "concept:v2_ecran_dossier_1217", phase: "pilot", sieht: LEITUNG, was: "Dossier aus der Lage" },
  { key: "concept:v2_ecran_lage_1217", phase: "pilot", sieht: LEITUNG, was: "Lage-Zeile" },
  { key: "concept:v2_ecran_lage_voll_1218", phase: "pilot", sieht: LEITUNG, was: "Lage vollständig" },
  { key: "concept:v2_fuenf_fragen_1220", phase: "pilot", sieht: LEITUNG, was: "Lage vollständig: fünf Fragen (blockiert, zu prüfen, fragil, bereit)" },   // CORRIGÉ inter-lots (4) : L1 619cc978b2 (K-LOTS-LAGE), fiche concept-v2-fuenf-fragen-1220.md ; phase et profil de l'hôte concept:v2_ecran_lage_voll_1218
  { key: "concept:v2_lage_komplett_1219", phase: "pilot", sieht: LEITUNG, was: "Lage: Einordnung mit Grund, Kette je Einsatz, Was du entscheiden kannst" },
  { key: "concept:v2_warum_1218", phase: "pilot", sieht: LEITUNG, was: "Warum? zu einem Verdikt" },
  { key: "concept:v2_liste_karte_1219", phase: "pilot", sieht: LEITUNG, was: "Liste oder Karte in der Lage" },   // C2-ROUGES-BASE ef0ec17eb0 (partiel, I142) : fiche dans n, seule clé « pilot » du bloc
  { key: "concept:v2_glossar_1219", phase: "vorbereitung", sieht: LEITUNG, was: "Begriffe unter „Experte“ der Lage" },   // I107 ④ (compte 1, A30 : à confirmer, besoins)
  // Vorbereitung — alle Profile mit Wochenplan, Signale an die Träger
  { key: "concept:v2_assistent_1218", phase: "vorbereitung", sieht: PLAN, was: "Josan-Assistent liest das Modell" },
  { key: "concept:v2_ecran_mz_1217", phase: "vorbereitung", sieht: PLAN, was: "Mein Zwilling" },
  { key: "concept:v2_ecran_stadt_1217", phase: "vorbereitung", sieht: PLAN, was: "Zwilling-Schicht" },
  { key: "concept:v2_ecran_terrain_1217", phase: "vorbereitung", sieht: LEITUNG, was: "Terrain (Mitarbeiter sehen nur sich selbst)" },
  { key: "planspiel:konzept_neu_ab_1221", phase: "vorbereitung", sieht: LEITUNG, was: "Digitaler Zwilling: im Ort Störungen eine neue Baustelle als Variante A und B durchspielen (Team, Termin, Tage, bereite Stunden)" },   // C2-PS-KONZEPT-KRISE P4 21.12 (concept 7.7)
  { key: "planspiel:konzept_inverse_1221", phase: "vorbereitung", sieht: LEITUNG, was: "Digitaler Zwilling: im Ort Der Zwilling vom Ziel her rechnen (Ziel suchen, Reihenfolge, Einzelpunkte, Fristen, Strategie), Ergebnis auch auf der Karte" },   // C2-PS-KONZEPT-KRISE P3 21.12 (concept ch. 8)
  { key: "planspiel:konzept_krise_1640_1221", phase: "vorbereitung", sieht: LEITUNG, was: "Digitaler Zwilling: in der Krise einen Plan wählen, Entscheidung um 16:40 und Chronik der Probe, echtes Dossier lesen" },   // C2-PS-KONZEPT-KRISE P2 21.12 (concept 9.5, 9.6)
  { key: "planspiel:konzept_krise_1221", phase: "vorbereitung", sieht: LEITUNG, was: "Digitaler Zwilling: im Ort Störungen eine Krise durchspielen, drei Pläne im Vergleich, Ergebnis auch auf der Karte" },   // C2-PS-KONZEPT-KRISE P1 21.12 (concept ch. 9)
  { key: "planspiel:v2_terrain_ort_1221", phase: "vorbereitung", sieht: LEITUNG, was: "Digitaler Zwilling: im Ort des Mitarbeiters das Terrain-Bild der V2 (heute auf den Baustellen, Telefon als Beispiel)" },   // C3 21.12 (ordre n°138, L9 P-V2-TERRAIN-ORT)
  { key: "concept:v2_ecran_wochenplan_1217", phase: "vorbereitung", sieht: PLAN, was: "Wochenplan-Band" },
  { key: "concept:v2_team_ecran_1219", phase: "vorbereitung", sieht: PLAN, was: "Wochenplan: Karte „Neue Baustelle“ (Team, Termine, Nächte; Simulation)" },
  { key: "concept:v2_ecran_tafel_1219", phase: "vorbereitung", sieht: LEITUNG, was: "Kennzahlen-Tafel 6.4 in der Lage" },
  { key: "concept:v2_distinkt_klick_1220", phase: "vorbereitung", sieht: LEITUNG, was: "Tafel: bedrohte Stunden einmal gezählt, je Dienst beim Klick" },   // CORRIGÉ inter-lots (4) : T2 ce13bffb5b (K-LOTS-TAFEL), fiche concept-v2-distinkt-klick-1220.md ; phase et profil de l'hôte concept:v2_ecran_tafel_1219
  { key: "concept:v2_reserve_soll_1220", phase: "vorbereitung", sieht: LEITUNG, was: "Tafel: was die Reserve kostet (Varianten, Änderungen, Personen, Stunden), mit Recht „plan“" },   // CORRIGÉ inter-lots (4) : T3' b58558cbcf (K-LOTS-TAFEL), fiche concept-v2-reserve-soll-1220.md ; phase et profil de l'hôte concept:v2_ecran_tafel_1219
  { key: "concept:v2_gewinn_marginal_1220", phase: "vorbereitung", sieht: LEITUNG, was: "Tafel: Grenzgewinn je Maßnahme, heute und morgen, mit Recht „plan“" },   // CORRIGÉ inter-lots (4) : T5 234c77f4f0 (K-LOTS-TAFEL), fiche concept-v2-gewinn-marginal-1220.md ; phase et profil de l'hôte concept:v2_ecran_tafel_1219
  { key: "concept:v2_verlust_korrektur_1220", phase: "vorbereitung", sieht: LEITUNG, was: "Kennzahlen-Tafel 6.4: Festgestellter Verlust ohne „keine Eingabe“, Korrekturen mit alter Angabe" },
  { key: "concept:v2_ergebnis_1218", phase: "vorbereitung", sieht: LEITUNG, was: "Ergebniskontrolle" },
  { key: "concept:v2_ergebnis_echt_1219", phase: "vorbereitung", sieht: LEITUNG, was: "Ergebniskontrolle auf echten Daten (nur mit Ergebniskontrolle und Echte Daten an)" },   // QUELLEN 19.12 : fiche 85fa90b5cb (A8) — lit le réel, agit seulement si v2_ergebnis_1218 (vorbereitung) ET v2_echte_daten_1217 (pilot) AN : même phase et même population que l'écran hôte
  { key: "concept:v2_verlagert_1220", phase: "vorbereitung", sieht: LEITUNG, was: "Ergebniskontrolle: Monat danach, verbessert oder nur verlagert (in Std.)" },
  { key: "concept:v2_tausch_echt_1219", phase: "vorbereitung", sieht: MOTOR, was: "Tausch-Anträge aus den echten Daten (R57), von keinem Bildschirm gerufen" },   // I158g : fiche I161d (fusion I161e e810b64385) absente du plan → liste exacte rouge
  { key: "concept:v2_tausch_verlauf_1220", phase: "vorbereitung", sieht: ["einsatzleiter", "teamleiter", "chefin"], was: "Tausch in vier Ständen (Zustimmung, Plan, Bestätigung, Ergebnis) im Planungspanel (nur mit Tausch echt und Echte Daten an)" },   // c3 lot concept §4.1 l.250 : hôte PlanungsPanel, fiche concept-v2-tausch-verlauf-1220.md
  { key: "concept:v2_exposition_echt_1219", phase: "vorbereitung", sieht: MOTOR, was: "Einmalige Belastung je Schicht auf der echten Woche (R44), von keinem Bildschirm gerufen" },   // I158g
  { key: "concept:v2_libellen_1218", phase: "vorbereitung", sieht: PLAN, was: "Abdeckung im Plan" },
  { key: "concept:v2_gedaechtnis_1216", phase: "vorbereitung", sieht: PLAN, was: "Gedächtnis (eigene Entscheidungen)" },
  { key: "concept:v2_quellen_zeit_1218", phase: "vorbereitung", sieht: PLAN, was: "Quellen und Zeit" },
  { key: "concept:v2_quellen_zeit_voll_1219", phase: "vorbereitung", sieht: PLAN, was: "Quellen und Zeit vollständig (veraltet, gültig bis, Neu lesen)" },   // K-R3 C3 : fiche présente, absente du plan → liste exacte rouge
  { key: "concept:v2_quellen_lesung_1219", phase: "vorbereitung", sieht: PLAN, was: "Neu lesen mit Uhrzeit, Widerspruch, Lesefehler (nur mit Quellen und Zeit vollständig)" },   // K-R3-RESTE C3
  { key: "concept:v2_ressourcen_1219", phase: "vorbereitung", sieht: PLAN, was: "Machbarkeitsnachweis für die Disposition" },
  { key: "concept:v2_signal_zustaende_1218", phase: "vorbereitung", sieht: PLAN, was: "Signal-Zustände je Profil" },
  { key: "concept:v2_signale_1218", phase: "vorbereitung", sieht: Object.freeze(["chefin", "einsatzleiter"]), was: "V2-Signale" },
  { key: "concept:v2_zeit_genau_1219", phase: "vorbereitung", sieht: PLAN, was: "Bezugszeit und vier Daten" },
  { key: "concept:v2_banc_croise_1219", phase: "vorbereitung", sieht: PLAN, was: "Kreuzprüfung Ziel-Suche (Fahrer, Welten)" },
  { key: "concept:v2_audit_04_05_1219", phase: "vorbereitung", sieht: PLAN, was: "Korrekturen Audit 04–05 (wie die Hosts)" },
  { key: "concept:v2_ecran_zeit_1219", phase: "vorbereitung", sieht: PLAN, was: "Bildschirm Zeit" },
  { key: "concept:v2_events_factures_1219", phase: "vorbereitung", sieht: Object.freeze(["chefin", "statistiker", "projektmanager", "einsatzleiter", "fahrgemeinschaft", "unterkunft", "lnb"]), was: "Ereignisse „Rechnung“ und „Auftrag geändert“" },
  { key: "concept:v2_ma_optionen_1219", phase: "vorbereitung", sieht: MITARBEITER, was: "Verhinderung melden, Rückfrage (Mitarbeiter-Karte)" },
  { key: "concept:v2_dossier_warum_1219", phase: "vorbereitung", sieht: PLAN, was: "Dossier: warum (Fall, Bedingungen, Entscheidung)" },   // K-DOSSIER-WARUM (compte 3)
  { key: "concept:v2_signal_zyklus_1219", phase: "vorbereitung", sieht: PLAN, was: "Signal-Zyklus in „Meine Signale“" },
  { key: "concept:v2_signal_kreislauf_1219", phase: "vorbereitung", sieht: PLAN, was: "Signal-Kreislauf: wer und wann je Zustand, „nicht gelesen“" },   // K-R4 (compte 3)
  { key: "concept:v2_stammqualitaet_1219", phase: "vorbereitung", sieht: Object.freeze(["chefin", "master", "einsatzleiter", "verwaltung"]), was: "Vom Büro zu erfassen" },
  { key: "concept:v2_wahrheit06_1219", phase: "vorbereitung", sieht: LEITUNG, was: "Wahrheit der Kennzahlen in der Tafel" },
  { key: "concept:v2_messwert_art_1220", phase: "vorbereitung", sieht: LEITUNG, was: "Art jedes Werts in der Tafel: gemessen, geschätzt, simuliert, unbekannt" },   // K-CONCEPT-TAFEL (compte 3)
  { key: "concept:v2_zeit_audit13_1219", phase: "vorbereitung", sieht: PLAN, was: "Zeitschnitt, Quellenstand, Prognosefehler" },
  { key: "concept:v2_audit_10_4_1219", phase: "vorbereitung", sieht: PLAN, was: "Mein Zwilling: Heute zuerst (Audit 10.4)" },
  { key: "concept:v2_audit_10_4_suite_1219", phase: "vorbereitung", sieht: PLAN, was: "Mein Zwilling: Heute zuerst, Fortsetzung (Audit 10.4)" },   // I142 : fiche arrivée sur la tête ee81027042 après la base d'I107 (5b7489ad20)
  { key: "concept:v2_lernen_1219", phase: "vorbereitung", sieht: MOTOR, was: "Lektionen aus geprüften Fällen (r9), Motor und Tabelle" },   // K-LERNEN-ECRAN : fiche r9 (merge cf92b3c0eb) absente du plan → pilot-173-174 ① rouge sur essai+r9
  { key: "concept:v2_lernen_ecran_1219", phase: "vorbereitung", sieht: PLAN, was: "Lektion eines ähnlichen Falls im Dossier; Übernehmen/Ablehnen nur Geschäftsführung oder Administrator" },   // K-LERNEN-ECRAN (compte 3)
  { key: "concept:v2_ecran_zeit_schnitt_1219", phase: "vorbereitung", sieht: PLAN, was: "Bildschirm Zeit: Bezugszeit und Prognosefehler je Horizont" },   // I142 : fiche arrivée sur la tête ee81027042 après la base d'I107 (5b7489ad20)
  { key: "concept:v2_zugang_c1_1219", phase: "vorbereitung", sieht: PLAN, was: "Barrierefreiheit der Lage (Kette, Telefon)" },   // I142 : fiche arrivée sur la tête ee81027042 après la base d'I107 (5b7489ad20) ; ligne de 8af77792f2
  { key: "concept:v2_abwaegung_rang_1219", phase: "vorbereitung", sieht: Object.freeze(["chefin", "master", "einsatzleiter"]), was: "Eine Reihenfolge der Varianten (Abwägung und Rang)" },   // I142 : fiche arrivée sur la tête ee81027042 après la base d'I107 (5b7489ad20) ; ligne de c2-integration
  { key: "concept:v2_zwilling_graphe_1219", phase: "vorbereitung", sieht: PLAN, was: "Karte und Abhängigkeiten als Graph" },   // I142 : fiche arrivée sur la tête ee81027042 après la base d'I107 (5b7489ad20) ; ligne de c2-integration
  { key: "concept:v2_zwilling_reel_1219", phase: "vorbereitung", sieht: PLAN, was: "Unternehmen und Karte auf dem echten Plan" },   // I142 : fiche arrivée sur la tête ee81027042 après la base d'I107 (5b7489ad20) ; ligne de c2-integration
  { key: "concept:v2_profile15_ecran_1220", phase: "vorbereitung", sieht: PLAN, was: "Organisation: die fünfzehn Profile mit den echten Rechten" },
  { key: "concept:v2_kontinuitaet_experte_1219", phase: "vorbereitung", sieht: PLAN, was: "Rückkehr, Suche und Für Fachleute im Digitalen Zwilling" },   // K-KONTINUITAET (C3, F38)
  { key: "concept:v2_audit_zwilling_1218", phase: "vorbereitung", sieht: PLAN, was: "Korrekturen Audit 09/10 (Digitaler Zwilling)" },
  { key: "concept:v2_ecran_modi_1218", phase: "vorbereitung", sieht: PLAN, was: "Digitaler Zwilling in vier Modi" },
  { key: "concept:v2_ecran_szenarien_1218", phase: "vorbereitung", sieht: PLAN, was: "Szenarien: eine Frage, ein Eingang" },
  { key: "concept:v2_szenarien_echt_1219", phase: "vorbereitung", sieht: PLAN, was: "Szenarien auf der echten Woche: Ausfall, Fahrzeug weg" },   // c3 K-SZENARIEN-ECHT : fiche concept-v2-szenarien-echt-1219.md
  { key: "concept:v2_zwilling_echt_1218", phase: "vorbereitung", sieht: PLAN, was: "Büro und Strategie 30/90 auf echten Daten" },
  { key: "concept:v2_zwilling_suite_1218", phase: "vorbereitung", sieht: PLAN, was: "Szenarien und Steuerung auf den vier Modi" },
  { key: "concept:v2_audit_12_1219", phase: "vorbereitung", sieht: PLAN, was: "Propagation: Träger, Wiederholung, Abschluss je Signal" },
  { key: "concept:v2_entscheidung_anlegen_1219", phase: "vorbereitung", sieht: LEITUNG, was: "Entscheidung anlegen (Menü „Entscheidungen“)" },   // I107 ④ (compte 1, A2 : à confirmer, besoins)
  { key: "concept:v2_prognose_echt_1219", phase: "vorbereitung", sieht: LEITUNG, was: "Gespeicherte Prognosen: Horizont und Fälligkeit (echte Daten)" },   // I166b (§13.4, compte 2) : lecteur réel n3_prognose_ist
  { key: "concept:v2_wissen_am_1220", phase: "vorbereitung", sieht: LEITUNG, was: "Vergangenheit: damals gewusst, heute bekannt (echte Daten)" },   // lot c3 20.12 (§13.1 l. 930, §13.2 l. 941)
  { key: "concept:v2_vergleich_folgewoche_1220", phase: "vorbereitung", sieht: PLAN, was: "Folgewoche: letzte vollständige Lesung, Variante als Annahme" },   // lot c3 20.12 (§13.6 l. 984)
  { key: "concept:v2_variante_neu_1220", phase: "vorbereitung", sieht: PLAN, was: "Variante: ursprüngliche bleibt, neu berechnete zeigt die betroffenen Posten" },   // lot 5 n°105 c3 20.12 (§13.6)
  { key: "concept:v2_ordnung_regel_1220", phase: "vorbereitung", sieht: PLAN, was: "Leitstand „Jetzt zuerst“: die Regel der Reihenfolge und die Stufe je Fall" },   // lot 9 n°105 c3 20.12 (§6.5 l.434)
  { key: "concept:v2_gesamt_frisch_1220", phase: "vorbereitung", sieht: PLAN, was: "Gesamtstand der Quellen: nur „aktuell“, wenn jede kritische Quelle gelesen und gültig ist" },   // lot c3 20.12 (§13.1 l. 931)
  { key: "concept:v2_naechste_24_std_1220", phase: "vorbereitung", sieht: PLAN, was: "Nächste 24 Std.: Schichten je Intervall, Bestätigung, Posten, Zeit für Ersatz (echte Daten)" },   // lot c3 20.12 (§13.1 l. 932)
  { key: "concept:v2_plan_staende_1220", phase: "vorbereitung", sieht: PLAN, was: "Plan in 30 Tagen: veröffentlicht, Entwurf und Annahme getrennt (echte Daten, Stand nicht gelesen)" },   // lot c3 20.12 (§13.1 l. 934)
  { key: "concept:v2_horizont_90_1220", phase: "vorbereitung", sieht: PLAN, was: "90 Tage: Spanne je Woche aus gelesenen Wochen, Methode und Annahme, keine Genauigkeit je Schicht (echte Daten)" },   // lot c3 20.12 (§13.1 l. 935)
  { key: "concept:v2_dossier_phasen_1220", phase: "vorbereitung", sieht: Object.freeze(["chefin", "einsatzleiter"]), was: "Entscheidungen: Lebenszyklus je Dossier (14 Stationen) und was als Nächstes möglich ist" },   // lot 13 n°105 c3 20.12 (§14.2)
  { key: "concept:v2_dossier_mehrere_auftraege_1220", phase: "vorbereitung", sieht: Object.freeze(["chefin", "einsatzleiter"]), was: "Entscheidungen: mehrere Aufträge je Dossier, ein Fehlschlag hält nur seine Folgen an" },   // lot 14 n°105 c3 20.12 (§14.1, §14.4, §14.6)
  { key: "planspiel:v2_dossier_innen_1221", phase: "vorbereitung", sieht: LEITUNG, was: "Digitaler Zwilling: Dossier im Netz der Abläufe und in jedem Ablauf (Entscheidung, Ausführung, Lebenszyklus, Verantwortliche, Vorfälle, Selbst-Fälle)" },   // lot L4 P-V2-DOSSIER-INNEN n°138 c3 21.12 (§5.4 §9.5 §11.1 §12.2 §14.1 §14.2 §14.4 §14.7 §19.3)
  { key: "concept:v2_vier_daten_basis_1220", phase: "vorbereitung", sieht: LEITUNG, was: "Vier Daten je Fakt: Wirkung, Meldung, Eingang bei Josan, Letzte Prüfung (echte Daten)" },   // lot 16 n°105 c3 20.12 (§13.2 l. 941)
  { key: "concept:v2_sicht_audit_1220", phase: "vorbereitung", sieht: LEITUNG, was: "Lesejournal: wer eine Akte gelesen hat, nur als Profilkennung (kein Name)" },   // lot 17 n°105 c3 20.12 (§16.5)
  { key: "concept:v2_lesejournal_1222", phase: "vorbereitung", sieht: LEITUNG, was: "Lesejournal: wer wann eine sensible Ansicht oder Akte geöffnet hat, mit einstellbarer Aufbewahrung" },   // C2-KONZEPT-RECHTE P2 (§16.5)
  { key: "concept:v2_baustelle_rechte_1222", phase: "vorbereitung", sieht: Object.freeze(["master"]), was: "Rechte je Baustelle von Hand setzen und wieder aufheben; ohne Einschränkung sieht jeder alles wie heute" },   // C2-KONZEPT-RECHTE P1 (§16.5)
  { key: "concept:v2_fahrzeug_weg_echt_1219", phase: "vorbereitung", sieht: Object.freeze(["master", "chefin", "einsatzleiter", "fuhrpark"]), was: "Fahrzeug weg: abhängige Zuordnungen ungültig (echte Daten)" },   // I166 R15 (compte 2) : Profil de la fiche (fuhrpark.select)
  { key: "concept:v2_einheit_doppelt_echt_1219", phase: "vorbereitung", sieht: Object.freeze(["master", "chefin", "einsatzleiter"]), was: "Gleiche Einheit, gleiche Zeit: nur eine kann gelten (echte Daten)" },   // I166 R16 : Profil de la fiche (fuhrpark + unterkunft)
  { key: "concept:v2_teil_dossier_echt_1219", phase: "vorbereitung", sieht: Object.freeze(["master", "chefin", "einsatzleiter"]), was: "Fahrzeug gehalten, Bett offen: Teil-Dossier (echte Daten)" },   // I166 R17 : Profil de la fiche (fuhrpark + unterkunft)
  { key: "concept:v2_server_uhr_echt_1219", phase: "vorbereitung", sieht: LEITUNG, was: "Serverseitige Kontrollen ohne Browser (echte Daten)" },   // I166 R35 : Profil de la fiche (sonder.vollzugriff)
  { key: "concept:v2_fg_echt_1219", phase: "vorbereitung", sieht: ["fuhrpark", "fahrgemeinschaft", "einsatzleiter", "chefin"], was: "Fahrgemeinschaft: letzte Analyse und Fahrerwechsel (echte Daten)" },   // I167c (R58, compte 2) : lecteur réel state:fahrgemeinschaft_vorschlaege
  { key: "concept:v2_info_wert_1219", phase: "vorbereitung", sieht: MOTOR, was: "Welche fehlende Auskunft entscheidet zwischen den Varianten" },   // K-INFO-WERT (C3, 19.12) : calcul, aucun écran
  { key: "concept:v2_erstes_bild_1219", phase: "vorbereitung", sieht: Object.freeze(["chefin", "master", "statistiker", "kraftstoff", "fuhrpark", "verwaltung", "material", "lnb", "projektmanager", "unterkunft", "fahrgemeinschaft", "qm"]), was: "Erstes Bild je Profil: Entscheidungen oder datierte Pflichten (echte Daten)" },   // F10 (C3, A10/D5) : Profil de la fiche
  { key: "concept:v2_heute_buero_1219", phase: "vorbereitung", sieht: Object.freeze(["chefin", "master", "einsatzleiter"]), was: "Heute im Büro: Josan nennt zuerst die echten Zahlen des Tages" },   // K-HEUTE-BUERO (C3, 19.12, D9) : nur mit concept:v2_echte_daten_1217
  { key: "concept:v2_ln_ruecklauf_1219", phase: "vorbereitung", sieht: MOTOR, was: "Rücklauf der Leistungsnachweise: Leistungswoche, Eingang, Median je Horizont" },   // K-LN-RUECKLAUF (C3, 19.12) : lecteur + calcul, aucun écran
  { key: "concept:v2_lernen_ln_1220", phase: "vorbereitung", sieht: MOTOR, was: "Lernen: jedes Stück an seiner Leistungswoche, Eingangsdatum behalten, Verzug messen" },   // C3 20.12 (§15.1 Punkt 5, l. 1148) : lecteur pur, aucun écran
  { key: "concept:v2_ohne_id_null_1219", phase: "vorbereitung", sieht: PLAN, was: "Keine technische Kennung, „nicht gelesen“ statt 0 (V2-Schirme)" },   // K-OHNE-ID-NULL (ORDRE N°12, compte 3) : Profil de la fiche (Büro-Profile der V2-Schirme)
  { key: "concept:v2_info_wert_echt_1219", phase: "vorbereitung", sieht: PLAN, was: "Szenarien: welche Auskunft entscheidet, wenn jemand ausfällt" },   // c3 K-INFO-WERT-ECHT : fiche concept-v2-info-wert-echt-1219.md
  { key: "concept:v2_vertrag_felder_1220", phase: "vorbereitung", sieht: LEITUNG, was: "Lage: Bedarf mit fester Kennung, festem Umfang, Zeitraum, Gültigkeit und Herkunft" },   // C3 n°70 lot 1 : fiche concept-v2-vertrag-felder-1220.md
  { key: "concept:v2_teil_neuberechnung_1220", phase: "vorbereitung", sieht: MOTOR, was: "Nur geänderte Bereiche neu rechnen, Ergebnis gleich der vollen Rechnung" },   // C3 n°70 lot 2 : fiche concept-v2-teil-neuberechnung-1220.md
  { key: "concept:v2_rueckkehr_ecran_1220", phase: "vorbereitung", sieht: LEITUNG, was: "Lage: Rückkehr von Fahrzeug und Material mit Datum, Material je Zeitraum" },   // C3 n°70 lot 3 : fiche concept-v2-rueckkehr-ecran-1220.md
  { key: "concept:v2_praeferenzen_1220", phase: "vorbereitung", sieht: LEITUNG, was: "Szenarien: vom Büro erfasste Vorlieben (Fahrzeug, Material, Projekt, Büro) nur bei Gleichstand, nie als Pflicht" },   // K-CONCEPT-FIN-C lot 22 (§7.3, décision du Chef 20.12 21:22Z)
  { key: "planspiel:v2_quartiere_team_1221", phase: "vorbereitung", sieht: PLAN, was: "Digitaler Zwilling: in „Quartiere“ Team und Nächte einer neuen Baustelle, Posten nach Vertragspriorität, Bett, Material, Fahrzeug und doppelte Entnahme" },   // C3 21.12 (ordre n°138, L7 P-V2-QUARTIERE-TEAM)
  { key: "planspiel:v2_praeferenzen_1221", phase: "vorbereitung", sieht: PLAN, was: "Digitaler Zwilling: unter „Quartiere“ die Vorlieben des Büros (Fahrzeug, Material, Büro) ansehen, merken, entfernen — nur bei Gleichstand" },   // C3 21.12 (ordre n°138, L14 P-V2-PRAEFERENZEN, §7.3)
  // Erweiterung — Selbstständigkeit je Bereich, mit Stopp und Überwachung
  { key: "concept:v2_ecran_selbst_1217", phase: "erweiterung", sieht: GF, was: "Selbstständigkeit je Bereich" },
  { key: "concept:v2_selbst_faelle_1217", phase: "erweiterung", sieht: GF, was: "Fälle je Bereich, Stopp" },
  { key: "concept:v2_selbst_faelle_liste_1220", phase: "vorbereitung", sieht: GF, was: "Fälle je Bereich: Liste mit Kennung, Versuche, Fehler, Wiederaufnahmen, Korrekturen" },   // c3 lot 7 (20.12) : §14.7, fiche concept-v2-selbst-faelle-liste-1220.md
  { key: "concept:v2_ueberwachung_1218", phase: "erweiterung", sieht: GF, was: "Überwachung" },
  { key: "concept:v2_kataloge_vergleich_1220", phase: "erweiterung", sieht: GF, was: "Katalog und Autonomie-Einstellungen: erst die Kennungen vergleichen" },   // c3 (20.12) : concept 2.5 l.175, fiche concept-v2-kataloge-vergleich-1220.md
  { key: "concept:v2_stufe5_messung_1220", phase: "erweiterung", sieht: MOTOR, was: "Stufe 5: Verfügbarkeit, Schwellen und Grenzen, vorige Fassung, Messung vorher und nachher" },   // C3 20.12 (§14.6, l. 1076) : contrôle + mesure en lecture, aucun écran
  { key: "concept:v2_empfaenger_pruefung_1220", phase: "erweiterung", sieht: MOTOR, was: "Terrain: Empfänger und Vertretung vor der Ausführung prüfen" },   // C3 20.12 (§14.5, l. 1059) : contrôle dans tore.js et zulaessigkeit.js
]);

/** concept 17.3 — les quatre motifs de suspension (« Suspendre l'extension si… »), plus celui du 17.4 (aucun acte). */
export const ANHALTEN = Object.freeze([
  { key: "geschuetzt_verschoben", text: "Eine Variante verschiebt still eine geschützte Zuteilung" },
  { key: "doppelte_wirkung", text: "Dieselbe Anfrage erzeugt zwei Wirkungen" },
  { key: "vertraulich_ohne_recht", text: "Ein vertrauliches Dossier erscheint ohne Recht" },
  { key: "simulation_aendert_echt", text: "Eine Simulation ändert die Wirklichkeit" },
  { key: "pilot_erzeugt_akt", text: "Der Pilot erzeugt eine Zuteilung, Buchung oder Nachricht" },
]);

/** concept 17.4 — les six motifs d'une différence. */
export const MOTIVE = Object.freeze([
  { key: "umfang", text: "anderer Umfang" },
  { key: "daten_fehlen", text: "fehlende Daten" },
  { key: "regel_falsch", text: "falsche Regel" },
  { key: "echter_konflikt", text: "echter Konflikt" },
  { key: "loesung_verpasst", text: "nützliche Lösung verpasst" },
  { key: "erklaerung_ungenuegend", text: "Erklärung ungenügend" },
]);

/** concept 17.4 — le périmètre de départ (valeurs par défaut, source : le concept). */
export const UMFANG = Object.freeze({
  kreis: Object.freeze([
    { rolle: "disposition", profil: "einsatzleiter", text: "Ein Team der Disposition" },
    { rolle: "ressourcen", profil: "fuhrpark", text: "Ein Verantwortlicher für Ressourcen (Fahrzeuge zuerst, Tranche nach 17.2)" },
    { rolle: "entscheider", profil: "chefin", text: "Ein Entscheider" },
  ]),
  tage: 7, baustellen: 2,
  satz: "Eine Woche, zwei Baustellen mit gemeinsamen Mitteln, die benachbarten Einsätze mitgelesen. Keine Zuteilung, Buchung oder Nachricht zusätzlich.",
  frage: "Können diese zwei Baustellen sich diesen Mitarbeiter teilen, ohne eine Schicht unbesetzt zu lassen?",
});

/** concept 17.4 — les cinq conditions de la décision de passage (quatre rôles + trois preuves). */
export const UEBERGANG = Object.freeze([
  { key: "disposition_geprueft", wer: "einsatzleiter", text: "Disposition hat Zuteilungen und Alternativen geprüft" },
  { key: "ressourcen_bestaetigt", wer: "fuhrpark", text: "Ressourcen haben die Kapazitäten bestätigt" },
  { key: "fach_validiert", wer: "master", text: "Fachverantwortlicher hat Einheiten und Rechte validiert" },
  { key: "kritische_erklaert", wer: null, text: "Kritische Fälle erklärt" },
  { key: "rezepte_ok", wer: null, text: "Rezepte des Umfangs bestanden" },
  { key: "stopp_getestet", wer: null, text: "Stopp getestet (Schlüssel aus = App wie vorher)" },
  { key: "direktion_entscheidet", wer: "chefin", text: "Geschäftsführung entscheidet über den nächsten Schritt" },
]);

/**
 * concept 17.4 — le déroulé jour par jour (sept jours, la semaine examinée). Chaque jour : qui, quoi, et le contrôle
 * d'arrêt (les motifs ANHALTEN, vérifiés CHAQUE jour ; un seul positif → arrêt immédiat, signal à la Geschäftsführung).
 */
export const TAGE = Object.freeze([
  { tag: 1, phase: "referenz", wer: ["chefin", "einsatzleiter", "fuhrpark"], was: "Erwartete Ergebnisse der Woche schriftlich festlegen, bevor gerechnet wird.",
    fertig: "Erwartung je Fall schriftlich" },
  { tag: 2, phase: "referenz", wer: ["einsatzleiter"], was: "Die Frage der ersten Tranche auf der Kopie: zwei Baustellen, ein Mitarbeiter; Verstärkung Y, Reihenfolge getauscht, Sonntagabend, Pflichtquelle fehlt.",
    fertig: "Vier Gegenproben wie erwartet" },
  { tag: 3, phase: "vergleich", wer: ["chefin", "einsatzleiter"], was: "Heutige Planung und V2 nebeneinander lesen; jede Abweichung festhalten (Vorschlag heute, Variante V2, gelesene Versionen).",
    fertig: "Jede Abweichung mit Motiv" },
  { tag: 4, phase: "vergleich", wer: ["einsatzleiter", "fuhrpark"], was: "Abweichungen einordnen (sechs Motive) und jede Korrektur mit dem Fall nachspielen, der sie gezeigt hat.",
    fertig: "Wichtige Abweichungen erklärt oder korrigiert" },
  { tag: 5, phase: "pilot", wer: ["chefin", "einsatzleiter", "fuhrpark"], was: "Echte Daten nur lesen, parallel zum gewohnten Wochenplan; Teams erklären Ergebnis und Unbekannte.",
    fertig: "Teams verstehen Ergebnis und Unbekannte" },
  { tag: 6, phase: "pilot", wer: ["master"], was: "Stopp prüfen: Schlüssel aus, App wie vorher; Einheiten und Rechte validieren.",
    fertig: "Stopp getestet" },
  { tag: 7, phase: "pilot", wer: ["chefin"], was: "Entscheidung: in die Vorbereitung oder Pilot bleibt auf Lesen.",
    fertig: "Entscheidung mit Begründung" },
]);

/** Le signal d'arrêt (à ajouter au plan des signaux V2 par le compte 1 ; ici rien n'est envoyé). */
export const SIGNAL_ANHALTEN = Object.freeze({
  typ: "v2_pilot_anhalten", name: "V2-Pilot angehalten", an: Object.freeze(["chefin"]), kanal: "sofort",
  wann: "Sobald ein Anhaltegrund gezählt ist", frist: Object.freeze({ std: 4 }), ablauf: null, ohneAblauf: "technisch: Pilot-Steuerung, eigene Entscheidung der Geschäftsführung",
});

const istZahl = (n) => typeof n === "number" && Number.isFinite(n) && n >= 0;
const an = (karte, k) => { try { return !!karte && typeof karte === "object" && karte[k] === "an"; } catch { return false; } };

/** Les clés d'une phase. */
export const schluesselDerPhase = (phase) => SCHLUESSEL.filter((s) => s.phase === phase);

/**
 * concept 17.3 — la liste PAR PROFIL : pour chaque profil, phase par phase, les clés qui lui montrent quelque chose.
 * Rend { profil, name, je: { referenz: [keys], … }, erste: première phase où il voit quelque chose ou null }.
 */
export function schluesselJeProfil() {
  return PROFILE.map((p) => {
    const je = Object.fromEntries(PHASEN.map((ph) => [ph.key, schluesselDerPhase(ph.key).filter((s) => s.sieht.includes(p)).map((s) => s.key)]));
    const erste = PHASEN.find((ph) => je[ph.key].length)?.key || null;
    return { profil: p, name: PROFIL_NAME[p], je, erste };
  });
}

/**
 * concept 17.3 — où en est le déploiement, LU dans la carte des clés (passée). Une phase est « erreicht » quand toutes
 * ses clés sont « an ». La phase actuelle = la dernière d'une suite sans trou depuis Referenz. Carte absente : rien lu.
 */
export function phaseStand(karte) {
  if (!karte || typeof karte !== "object") return { gelesen: false, aktuell: null, phasen: PHASEN.map((p) => ({ key: p.key, name: p.name, an: null, von: schluesselDerPhase(p.key).length, erreicht: false })) };
  const phasen = PHASEN.map((p) => {
    const ks = schluesselDerPhase(p.key);
    const n = ks.filter((s) => an(karte, s.key)).length;
    return { key: p.key, name: p.name, an: n, von: ks.length, erreicht: n === ks.length, fehlen: ks.filter((s) => !an(karte, s.key)).map((s) => s.key) };
  });
  let aktuell = null;
  for (const p of phasen) { if (!p.erreicht) break; aktuell = p.key; }
  // Une clé d'une phase ULTÉRIEURE allumée avant que la précédente soit complète = un saut (à signaler, pas à cacher).
  const idx = aktuell ? PHASEN.findIndex((p) => p.key === aktuell) : -1;
  const sprung = phasen.slice(idx + 2).filter((p) => p.an > 0).map((p) => p.key);
  return { gelesen: true, aktuell, naechste: PHASEN[idx + 1]?.key || null, phasen, sprung };
}

/**
 * concept 17.3 / 17.4 — l'arrêt. `befunde` = { <motif>: nombre | null }. Absent ou non-nombre → « nicht gemessen ».
 * Un seul motif > 0 → anhalten (et le signal à la Geschäftsführung). Aucun motif mesuré → ni « weiter » ni « anhalten ».
 */
export function anhaltenPruefen(befunde = {}) {
  const b = befunde && typeof befunde === "object" ? befunde : {};
  const gruende = ANHALTEN.map((a) => ({ key: a.key, text: a.text, wert: istZahl(b[a.key]) ? b[a.key] : null }));
  const treffer = gruende.filter((g) => g.wert != null && g.wert > 0);
  const gemessen = gruende.filter((g) => g.wert != null).length;
  const zustand = treffer.length ? "anhalten" : gemessen === gruende.length ? "weiter" : "nicht gemessen";
  return { zustand, gruende, treffer: treffer.map((g) => g.key), signal: treffer.length ? { ...SIGNAL_ANHALTEN, gruende: treffer.map((g) => g.key) } : null };
}

/**
 * concept 17.4 l. 1344 — les motifs qui CORRIGENT quelque chose (données, règle, solution, explication) : chacun se
 * REJOUE avec le cas qui l'a révélé. Même liste que KORREKTUR_GRUENDE du module pilote de B (banc a27).
 */
export const KORREKTUR_MOTIVE = Object.freeze(["daten_fehlen", "regel_falsch", "loesung_verpasst", "erklaerung_ungenuegend"]);
const nachspiel = (f) => {
  if (!f || typeof f !== "object" || Array.isArray(f)) return null;
  const fallId = f.fall == null ? "" : String(f.fall).trim();
  return fallId && (f.ergebnis === "gruen" || f.ergebnis === "rot") ? Object.freeze({ fall: fallId, ergebnis: f.ergebnis }) : null;
};

/**
 * concept 17.4 — la fiche d'une différence. Refuse (fehler) ce qui manque : la proposition actuelle, la variante V2,
 * les versions lues, la décision motivée du responsable, un motif parmi les six — et, pour une CORRECTION
 * (KORREKTUR_MOTIVE), le rejeu avec son cas : `fall = { fall, ergebnis: "gruen" | "rot" }` ; absent ou incomplet →
 * « fall », rouge → « fall_rot » (A27, audit DOSSIER 17.4d : une seule règle avec abweichungPruefen, module pilote de B).
 * Rien n'est écrit.
 */
export function abweichungAnlegen({ aktuell, v2, versionen, entscheidung, begruendung, motiv, fall } = {}) {
  const fehlt = [];
  if (!aktuell) fehlt.push("aktuell");
  if (!v2) fehlt.push("v2");
  if (!versionen || typeof versionen !== "object" || !Object.keys(versionen).length) fehlt.push("versionen");
  if (!entscheidung) fehlt.push("entscheidung");
  if (!begruendung || !String(begruendung).trim()) fehlt.push("begruendung");
  if (!MOTIVE.some((m) => m.key === motiv)) fehlt.push("motiv");
  const n = nachspiel(fall);
  if (KORREKTUR_MOTIVE.includes(motiv)) {
    if (!n) fehlt.push("fall");
    else if (n.ergebnis === "rot") fehlt.push("fall_rot");
  }
  if (fehlt.length) return { fehler: true, fehlt };
  return Object.freeze({ aktuell, v2, versionen: { ...versionen }, entscheidung, begruendung: String(begruendung).trim(), motiv,
    motivText: MOTIVE.find((m) => m.key === motiv).text, nachspielen: n, korrektur: KORREKTUR_MOTIVE.includes(motiv), schreibt: false });
}

/** Les différences comptées par motif ; liste absente → « nicht gemessen » (null), jamais 0. */
export function abweichungenZaehlen(liste) {
  if (!Array.isArray(liste)) return Object.fromEntries(MOTIVE.map((m) => [m.key, null]));
  const z = Object.fromEntries(MOTIVE.map((m) => [m.key, 0]));
  for (const a of liste) if (a && z[a.motiv] != null) z[a.motiv] += 1;
  return z;
}

/**
 * concept 17.4 — la décision de passage. `stand` = { <condition>: true | false | null }. Passage en Vorbereitung
 * seulement si TOUTES sont vraies ; sinon « Pilot bleibt auf Lesen » avec la liste ouverte. null = « nicht gemessen ».
 */
export function uebergangPruefen(stand = {}) {
  const s = stand && typeof stand === "object" ? stand : {};
  const punkte = UEBERGANG.map((u) => ({ ...u, wert: s[u.key] === true ? true : s[u.key] === false ? false : null }));
  const offen = punkte.filter((p) => p.wert !== true).map((p) => p.key);
  return { entscheidung: offen.length ? "Pilot bleibt auf Lesen" : "Vorbereitung", offen, punkte };
}

/**
 * concept 17.4 — ce qu'il manque pour que la population du pilote voie ce que la phase « pilot » allume : pour chaque
 * rôle du périmètre, les clés de la phase qu'il ne voit pas (le droit de l'hôte ne le laisse pas passer).
 */
export function pilotLuecken() {
  const ks = schluesselDerPhase("pilot").concat(schluesselDerPhase("vergleich"));
  return UMFANG.kreis.map((k) => ({ rolle: k.rolle, profil: k.profil, siehtNicht: ks.filter((s) => !s.sieht.includes(k.profil)).map((s) => s.key) }));
}

/** Aujourd'hui à Berlin, « YYYY-MM-DD » (seule horloge, injectable). */
export function heuteBerlin(jetzt = new Date()) {
  try { return new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" }).format(jetzt); }
  catch { return null; }
}

const WT = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
const plusTage = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

/**
 * concept 17.4 — le déroulé daté : la semaine commence au prochain lundi (date de Berlin), valeur par défaut posée.
 * `heute` absent ou invalide → les jours sans date (« Tag 1 … Tag 7 »), rien d'inventé.
 */
export function tagesplan(heute, datumFmt = null) {   // I163e : `datumFmt` = anzeigeDatum sous fix:datum_anzeige_1219 (passé par V2Pilot) ; null = comme avant
  const ok = typeof heute === "string" && /^\d{4}-\d{2}-\d{2}$/.test(heute) && !Number.isNaN(Date.parse(`${heute}T12:00:00Z`));
  let start = null;
  if (ok) { const wt = new Date(`${heute}T12:00:00Z`).getUTCDay(); start = plusTage(heute, ((8 - wt) % 7) || 7); }
  return TAGE.map((t) => {
    const datum = start ? plusTage(start, t.tag - 1) : null;
    const wt = datum ? WT[new Date(`${datum}T12:00:00Z`).getUTCDay()] : null;
    return { ...t, datum, text: datum ? (typeof datumFmt === "function" ? `${wt} ${datumFmt(datum)}` : `${wt} ${datum.slice(8, 10)}.${datum.slice(5, 7)}.`) : `Tag ${t.tag}`, anhalten: ANHALTEN.map((a) => a.key) };
  });
}
