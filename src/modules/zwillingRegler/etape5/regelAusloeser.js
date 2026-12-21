// FICHIER ENGENDRÉ par scripts/zwilling/regel-ausloeser.mjs depuis docs/ZWILLING-1213/KATALOG-1213.json — ne pas éditer.
// Pour chaque règle de la file : sa ligne du catalogue (libellé « eintrag », déclencheur « ausloeser », module, écran).
export const REGEL_AUSLOESER = Object.freeze({
 "abwesenheit_offen": {
  "id": "335a0459fe",
  "eintrag": "Abwesenheit ungeklärt",
  "ausloeser": "Regel abwesenheit_offen",
  "modul": "lib/entscheidungen.js",
  "bildschirm": "Kompass / Entscheidungen",
  "eig": true
 },
 "anforderung_ueberfaellig_anschlaege": {
  "id": "9f00b5cd46",
  "eintrag": "Anforderung überfällig (anforderung_ueberfaellig_<fluss>, 6 Flüsse)",
  "ausloeser": "Frist verstrichen (Schalter entscheidungen:anforderung_ueberfaellig)",
  "modul": "lib/entscheidungen.js",
  "bildschirm": "Entscheidungsfeld / Wochenvorrat",
  "eig": true
 },
 "anforderung_ueberfaellig_bestaetigung": {
  "id": "9f00b5cd46",
  "eintrag": "Anforderung überfällig (anforderung_ueberfaellig_<fluss>, 6 Flüsse)",
  "ausloeser": "Frist verstrichen (Schalter entscheidungen:anforderung_ueberfaellig)",
  "modul": "lib/entscheidungen.js",
  "bildschirm": "Entscheidungsfeld / Wochenvorrat",
  "eig": true
 },
 "anforderung_ueberfaellig_checkliste": {
  "id": "9f00b5cd46",
  "eintrag": "Anforderung überfällig (anforderung_ueberfaellig_<fluss>, 6 Flüsse)",
  "ausloeser": "Frist verstrichen (Schalter entscheidungen:anforderung_ueberfaellig)",
  "modul": "lib/entscheidungen.js",
  "bildschirm": "Entscheidungsfeld / Wochenvorrat",
  "eig": true
 },
 "anforderung_ueberfaellig_kraftstoff": {
  "id": "9f00b5cd46",
  "eintrag": "Anforderung überfällig (anforderung_ueberfaellig_<fluss>, 6 Flüsse)",
  "ausloeser": "Frist verstrichen (Schalter entscheidungen:anforderung_ueberfaellig)",
  "modul": "lib/entscheidungen.js",
  "bildschirm": "Entscheidungsfeld / Wochenvorrat",
  "eig": true
 },
 "anforderung_ueberfaellig_ln": {
  "id": "9f00b5cd46",
  "eintrag": "Anforderung überfällig (anforderung_ueberfaellig_<fluss>, 6 Flüsse)",
  "ausloeser": "Frist verstrichen (Schalter entscheidungen:anforderung_ueberfaellig)",
  "modul": "lib/entscheidungen.js",
  "bildschirm": "Entscheidungsfeld / Wochenvorrat",
  "eig": true
 },
 "anforderung_ueberfaellig_verfuegbarkeit": {
  "id": "9f00b5cd46",
  "eintrag": "Anforderung überfällig (anforderung_ueberfaellig_<fluss>, 6 Flüsse)",
  "ausloeser": "Frist verstrichen (Schalter entscheidungen:anforderung_ueberfaellig)",
  "modul": "lib/entscheidungen.js",
  "bildschirm": "Entscheidungsfeld / Wochenvorrat",
  "eig": true
 },
 "aufgabe_blockiert": {
  "id": "b2111964c6",
  "eintrag": "Aufgabe blockiert",
  "ausloeser": "Die Aufgabe ist blockiert — der Grund wartet auf eine Entscheidung.",
  "modul": "lib/entscheidungen.js",
  "bildschirm": "Entscheidungen / Kompass → Alle Aufgaben",
  "eig": false
 },
 "aufgabe_ueberfaellig": {
  "id": "d7cfba763f",
  "eintrag": "Aufgabe überfällig",
  "ausloeser": "Die maßgebliche Frist der Aufgabe ist verstrichen.",
  "modul": "lib/entscheidungen.js",
  "bildschirm": "Entscheidungen / Kompass → Alle Aufgaben",
  "eig": false
 },
 "beleg_fehlt": {
  "id": "9899055b69",
  "eintrag": "Tankbeleg fehlt (beleg_fehlt)",
  "ausloeser": "Quelle belegeFehlen",
  "modul": "lib/entscheidungen.js",
  "bildschirm": "Entscheidungsfeld / Kompass",
  "eig": false
 },
 "bericht_kritisch": {
  "id": "27a269011e",
  "eintrag": "Kritischer Bericht",
  "ausloeser": "Ein als kritisch gemeldeter Bericht ist nicht bearbeitet.",
  "modul": "lib/entscheidungen.js",
  "bildschirm": "Entscheidungen / Kompass → Berichte",
  "eig": false
 },
 "bestand_niedrig": {
  "id": "5bef0563d6",
  "eintrag": "Bestand unter Mindestmenge — nachbestellen",
  "ausloeser": "Der Lagerbestand eines Artikels liegt unter seiner Mindestmenge.",
  "modul": "lib/entscheidungen.js",
  "bildschirm": "Entscheidungen / Kompass → Material",
  "eig": false
 },
 "dokument_auffaelligkeit": {
  "id": "a41fe51345",
  "eintrag": "Auffälligkeit in den Dokumenten des Datencenters",
  "ausloeser": "Befund der Datencenter-Prüfung",
  "modul": "lib/entscheidungen",
  "bildschirm": "Entscheidungen (File)",
  "eig": false
 },
 "einweisung_fehlt": {
  "id": "e37c792ac2",
  "eintrag": "Einweisung fehlt vor Schicht (einweisung_fehlt)",
  "ausloeser": "Quelle einweisungFehlt",
  "modul": "lib/entscheidungen.js",
  "bildschirm": "Entscheidungsfeld / Kompass",
  "eig": true
 },
 "fahrt_nach_planaenderung": {
  "id": "f9afe582d7",
  "eintrag": "Fahrgemeinschaft nach Planänderung prüfen / ohne Fahrer (fahrt_nach_planaenderung)",
  "ausloeser": "Quelle fahrtNachPlanaenderung",
  "modul": "lib/entscheidungen.js",
  "bildschirm": "Entscheidungsfeld / Kompass",
  "eig": true
 },
 "fahrzeug_bedarf": {
  "id": "0aa9c4414f",
  "eintrag": "Fahrzeug benötigt",
  "ausloeser": "Plan: Auto-Bedarf ohne passendes Fahrzeug (Regel fahrzeug_bedarf, Glocke fz_bedarf)",
  "modul": "fuhrpark",
  "bildschirm": "Glocke / Kompass",
  "eig": false
 },
 "fahrzeug_tuev_laeuft_ab": {
  "id": "088b69fe90",
  "eintrag": "TÜV eines Fahrzeugs läuft ab",
  "ausloeser": "Der TÜV eines Fahrzeugs im Einsatz ist abgelaufen oder läuft in den nächsten 30 Tagen ab.",
  "modul": "lib/entscheidungen.js",
  "bildschirm": "Entscheidungen / Kompass → Fuhrpark · Wartung",
  "eig": false
 },
 "fuehrerschein_laeuft_ab": {
  "id": "4c7447bbd6",
  "eintrag": "Führerschein eines eingeplanten Fahrers ist nicht gültig",
  "ausloeser": "Ein Mitarbeiter fährt an einem geplanten Schichttag ein Fahrzeug, und sein Führerschein ist an diesem Tag abgelaufen.",
  "modul": "lib/entscheidungen.js",
  "bildschirm": "Entscheidungen / Kompass → Fuhrpark · Führerscheine",
  "eig": false
 },
 "kette_schritt_wartet": {
  "id": "dbe1536584",
  "eintrag": "Kette wartet auf dich / auf dein Ja / auf deine Antwort (kette_schritt_wartet)",
  "ausloeser": "Quelle ketteSchritteWartend (Schalter smart.kette_kompass)",
  "modul": "lib/entscheidungen.js",
  "bildschirm": "Entscheidungsfeld / Kompass",
  "eig": false
 },
 "kontrolle_offen": {
  "id": "e7d22331bf",
  "eintrag": "Kontrolle zu vervollständigen",
  "ausloeser": "Regel kontrolle_offen",
  "modul": "lib/entscheidungen.js",
  "bildschirm": "Kompass / Entscheidungen",
  "eig": true
 },
 "kraftstoff_offen": {
  "id": "4a1d1b18d8",
  "eintrag": "Kraftstoff-Anfrage offen (kraftstoff_offen)",
  "ausloeser": "Quelle kraftstoffOffen",
  "modul": "lib/entscheidungen.js",
  "bildschirm": "Entscheidungsfeld / Kompass",
  "eig": false
 },
 "ln_abgelehnt": {
  "id": "7ed277c4b4",
  "eintrag": "LN abgelehnt — Eskalation (Sakra nachfassen) (ln_abgelehnt)",
  "ausloeser": "Quelle lnAbgelehnt2x",
  "modul": "lib/entscheidungen.js",
  "bildschirm": "Entscheidungsfeld / Kompass",
  "eig": false
 },
 "ln_fehlt": {
  "id": "e1653ac7cc",
  "eintrag": "LN fehlt (ln_fehlt)",
  "ausloeser": "Quelle lnLeistungOhneNachweis / lnFehlt",
  "modul": "lib/entscheidungen.js",
  "bildschirm": "Entscheidungsfeld / Kompass",
  "eig": false
 },
 "ln_freigabe_ohne_empfaenger": {
  "id": "333c9f59bb",
  "eintrag": "Freigegebene Fassung ohne Empfänger",
  "ausloeser": "Freigabe ohne Empfänger",
  "modul": "lib/entscheidungen.js",
  "bildschirm": "Entscheidungen / Kompass",
  "eig": false
 },
 "ln_korrektur_angefordert": {
  "id": "5a4d53d80b",
  "eintrag": "Korrektur am Leistungsnachweis angefordert (ln_korrektur_angefordert)",
  "ausloeser": "Quelle lnKorrekturAngefordert",
  "modul": "lib/entscheidungen.js",
  "bildschirm": "Entscheidungsfeld / Kompass",
  "eig": false
 },
 "ln_ruecklauf_zu_pruefen": {
  "id": "cca94a92ae",
  "eintrag": "Rücklauf liegt vor — Prüfung durch den Manager steht aus",
  "ausloeser": "Rücklauf ohne Entscheidung",
  "modul": "lib/entscheidungen.js",
  "bildschirm": "Entscheidungen / Kompass",
  "eig": false
 },
 "ln_scan_ohne_zuordnung": {
  "id": "421772a1a3",
  "eintrag": "Leistungsnachweis ohne Zuordnung",
  "ausloeser": "Scan ohne Zuordnung",
  "modul": "lib/entscheidungen.js",
  "bildschirm": "Entscheidungen / Kompass",
  "eig": false
 },
 "ln_unterschrift_fehlt": {
  "id": "ea05a5b655",
  "eintrag": "Unterschrift oder Seite fehlt",
  "ausloeser": "Rücklauf unvollständig",
  "modul": "lib/entscheidungen.js",
  "bildschirm": "Entscheidungen / Kompass",
  "eig": false
 },
 "ln_zuordnung_abweichung": {
  "id": "4dad2aaefd",
  "eintrag": "Abweichende Baustelle oder Fassung — Zuordnung prüfen",
  "ausloeser": "Abweichung Blatt ↔ Ablage",
  "modul": "lib/entscheidungen.js",
  "bildschirm": "Entscheidungen / Kompass",
  "eig": false
 },
 "lohn_abrechnung_ungesehen": {
  "id": "282b535520",
  "eintrag": "Stunden vom Lohn-Manager abgerechnet — noch nicht angesehen",
  "ausloeser": "Regel lohn_abrechnung_ungesehen",
  "modul": "lib/entscheidungen.js",
  "bildschirm": "Kompass / Entscheidungen",
  "eig": false
 },
 "lohn_ist_abweichung": {
  "id": "be375f100b",
  "eintrag": "Ist-Stunden weichen vom Plan ab (lohn_ist_abweichung)",
  "ausloeser": "Quelle lohnIstAbweichung",
  "modul": "lib/entscheidungen.js",
  "bildschirm": "Entscheidungsfeld / Kompass",
  "eig": false
 },
 "lv_alarm": {
  "id": "fc586ddb5c",
  "eintrag": "LV-Budget fast ausgeschöpft — Nachtrag prüfen",
  "ausloeser": "Los ≤ 25 % Rest",
  "modul": "lib/entscheidungen.js",
  "bildschirm": "Entscheidungen / Kompass",
  "eig": false
 },
 "ma_nicht_planbar": {
  "id": "de31dc5d62",
  "eintrag": "Mitarbeiter nicht planbar — Nachweis fehlt, abgelaufen oder nicht kontrolliert (ma_nicht_planbar)",
  "ausloeser": "Quelle maNichtPlanbar",
  "modul": "lib/entscheidungen.js",
  "bildschirm": "Entscheidungsfeld / Kompass",
  "eig": true
 },
 "material_nicht_bereit": {
  "id": "79427f6b08",
  "eintrag": "Material nicht bereit / Material nicht erhalten (material_nicht_bereit)",
  "ausloeser": "Quelle nichtErhaltenGemeldet / materialNichtBereit",
  "modul": "lib/entscheidungen.js",
  "bildschirm": "Entscheidungsfeld / Kompass",
  "eig": false
 },
 "material_rueckgabe_ueberfaellig": {
  "id": "89210278cb",
  "eintrag": "Material-Rückgabe ist überfällig",
  "ausloeser": "Ausgegebenes Material ist noch draußen, obwohl der Einsatz vorbei ist, es zu lange draußen ist oder die Baustelle entfallen ist.",
  "modul": "lib/entscheidungen.js",
  "bildschirm": "Entscheidungen / Kompass → Material · Verfolgung",
  "eig": false
 },
 "monat_nicht_abschliessbar": {
  "id": "7dbabe5b6f",
  "eintrag": "Monat lässt sich so nicht abschließen",
  "ausloeser": "ab dem 25., offene Abschlusspunkte",
  "modul": "lib/entscheidungen.js",
  "bildschirm": "Entscheidungen / Kompass",
  "eig": false
 },
 "nachweis_laeuft_ab": {
  "id": "32071d350b",
  "eintrag": "Nachweis läuft vor einer geplanten Schicht ab (nachweis_laeuft_ab)",
  "ausloeser": "Quelle nachweisLaeuftAb",
  "modul": "lib/entscheidungen.js",
  "bildschirm": "Entscheidungsfeld / Kompass",
  "eig": true
 },
 "nk_bewertung_offen": {
  "id": "3b3b572fe5",
  "eintrag": "Neue Abweichung — bewerten (nk_bewertung_offen)",
  "ausloeser": "Quelle nkBewertungOffen (Schalter qm:nk_bewertung_offen)",
  "modul": "lib/entscheidungen.js",
  "bildschirm": "Entscheidungsfeld / Kompass",
  "eig": false
 },
 "nk_frist_ueberschritten": {
  "id": "db73d7e2e7",
  "eintrag": "Maßnahme zu einem Mangel ist überfällig",
  "ausloeser": "Frist der Maßnahme überschritten",
  "modul": "lib/entscheidungen",
  "bildschirm": "Entscheidungen (File)",
  "eig": false
 },
 "nk_wirksamkeit_offen": {
  "id": "38c7db424f",
  "eintrag": "Korrektur gemeldet — Wirksamkeit prüfen",
  "ausloeser": "Maßnahmen erledigt, Wirksamkeit offen",
  "modul": "lib/entscheidungen",
  "bildschirm": "Entscheidungen (File)",
  "eig": false
 },
 "pflicht_vor_einsatz": {
  "id": "2452583a25",
  "eintrag": "Pflicht nicht gedeckt vor dem Einsatz",
  "ausloeser": "geplante Schicht mit ungedeckter Pflicht",
  "modul": "lib/entscheidungen",
  "bildschirm": "Entscheidungen (File)",
  "eig": false
 },
 "rechnung_fehlt": {
  "id": "8e2257e6bd",
  "eintrag": "Rechnung fehlt (aktive Baustelle der Woche)",
  "ausloeser": "Regel rechnung_fehlt (C2-Schalter)",
  "modul": "lib/entscheidungen.js",
  "bildschirm": "Kompass / Entscheidungen",
  "eig": false
 },
 "schicht_problem": {
  "id": "0dba20a081",
  "eintrag": "Schicht auf Problem-Status — Ursache klären (schicht_problem)",
  "ausloeser": "Quelle problemSchichten",
  "modul": "lib/entscheidungen.js",
  "bildschirm": "Entscheidungsfeld / Kompass",
  "eig": false
 },
 "schicht_unbestaetigt": {
  "id": "c86873d2fb",
  "eintrag": "Schicht nicht bestätigt (schicht_unbestaetigt)",
  "ausloeser": "Quelle schichtUnbestaetigt / bestaetigungOffen",
  "modul": "lib/entscheidungen.js",
  "bildschirm": "Entscheidungsfeld / Kompass",
  "eig": false
 },
 "tausch_offen": {
  "id": "4b1e0f68cf",
  "eintrag": "Schichttausch wartet auf Entscheidung (tausch_offen)",
  "ausloeser": "Tauschantrag offen (Schalter entscheidungen:tausch_offen)",
  "modul": "lib/entscheidungen.js",
  "bildschirm": "Entscheidungsfeld / Wochenvorrat",
  "eig": false
 },
 "unterkunft_fehlt": {
  "id": "1481e579d5",
  "eintrag": "Unterkunft nicht gebucht",
  "ausloeser": "Für die geplante Schicht ist keine Unterkunft reserviert.",
  "modul": "lib/entscheidungen.js",
  "bildschirm": "Entscheidungen / Kompass → Unterkunft",
  "eig": false
 }
});
